/**
 * system-design — Chapter 2 — From one server to a million users / Chương 2 — Từ một máy chủ tới một triệu người dùng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T05:27. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G02_3 from './giang/sysd-02-3.mjs';

import G02_1 from './giang/sysd-02-1.mjs';
import G02_2 from './giang/sysd-02-2.mjs';
import G02_4 from './giang/sysd-02-4.mjs';
import G02_5 from './giang/sysd-02-5.mjs';
import G02_6 from './giang/sysd-02-6.mjs';

export default {
  title: "Chapter 2 — From one server to a million users|||Chương 2 — Từ một máy chủ tới một triệu người dùng",
  description: "Mỗi bước nâng cấp: khi nào cần, làm gì, trả giá gì.",
  lessons: [
    {
      title: "2.1 — Stage 1: everything on one VPS|||2.1 — Giai đoạn 1: mọi thứ trên một VPS",
      slug: "sysd-2-1-mot-may",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích kiến trúc một VPS của cuongthai.com bằng số liệu: ngân sách RAM/đĩa, giới hạn chịu tải, ma trận điểm hỏng đơn (SPOF) và dựng thật quy trình sao lưu – kiểm chứng phục hồi.",
      content: `
${G02_1}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Stage 1 — Single-VPS Architecture</span>
<h2>Stage 1: everything on one VPS — how far one machine really goes, where it breaks, and why backups come first</h2>
<p class="lead">Before you ever touch load balancers, read replicas, or Kubernetes, almost every real product starts on a single Virtual Private Server (VPS). Running everything on one machine is not a beginner mistake — it is an intentional engineering choice that keeps latency under a millisecond between processes and monthly bills around $10–$30. In this lesson you will dissect the real production architecture of <code>cuongthai.com</code>, compute exact RAM, SSD, and QPS ceilings for one VPS, map every Single Point of Failure (SPOF) against your error budget, and build a real, runnable backup, checksum, corruption-detection, and Point-in-Time Recovery (PITR) drill in <code>node:sqlite</code>.</p>

<p>Think of Stage 1 like opening a small <strong>family restaurant with one kitchen, one stove, and one cashier desk</strong> under the same roof. Everyone hears each other instantly without walkie-talkies (Docker's internal <code>bridge</code> network inside the same Linux kernel takes fractions of a millisecond), rent is tiny, and one person can check the entire place in two minutes. The downside is equally obvious: if a fuse blows or the kitchen floods, the whole restaurant shuts down at once. And before you ever dream of renting a second branch (Stages 2 and 3), there is one non-negotiable survival rule: <strong>photocopy your recipe book and ledger and store them in a safe at a different building</strong> — because a fire can destroy a stove you can re-buy tomorrow, but once your ledger burns, the business is gone forever.</p>

<div class="callout ok"><p><strong>Where we are in Chapter 2:</strong> Chapter 1 gave you the four measurement lenses — capacity estimation (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1</a>), Little's Law &amp; bottlenecks (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>), cost modelling (<a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>), and SLOs &amp; Shared Fate (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4</a>). Now Chapter 2 applies all four lenses to the five real-world scaling stages — starting right here at <strong>Stage 1 (one VPS)</strong> so you know with numbers both <em>how to harden one server properly</em> and <em>the exact signals that justify graduating to Stage 2</em>.</p></div>

<h3>1. Dissecting a real Stage 1 architecture: cuongthai.com</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy to VPS — 13.1 Compose on a VPS</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep — 7.3 System design for juniors</a>: you have seen how a single <code>docker-compose.yml</code> describes containers on a Linux host and how to walk an interviewer through a personal web app at a whiteboard level. Here we go deeper as a <strong>system designer</strong>: exact RAM/SSD budgets, why two pieces (media storage and image builds) were already pulled off the VPS even at Stage 1, and what breaks first under real load.</p></div>

<p>On paper, a textbook "single server" puts DNS, web server, app, database, and uploaded files all on one box. In practice, a smart modern Stage 1 architecture — like the live production setup of <code>cuongthai.com</code> — keeps the <strong>compute and database on one VPS (6 GB RAM)</strong> while offloading the two heaviest, cheapest-to-separate jobs right from day one: <strong>edge proxy/DNS + media files</strong> (Cloudflare + Cloudflare R2) and <strong>Docker image building</strong> (built on a 12-core / 31 GB home machine, pushed to a registry, so the VPS only pulls and swaps containers).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Media</span><span class="lz-v"><strong>Cloudflare (DNS + Reverse Proxy + TLS) &amp; Cloudflare R2</strong>: absorbs TLS/HTTP edge traffic, serves static images and videos straight from R2 with zero egress fees so large media bytes never touch the VPS disk or NIC.</span></div>
  <div class="lz-layer"><span class="lz-k">Reverse Proxy</span><span class="lz-v"><strong>nginx (on the VPS)</strong>: receives proxied HTTPS traffic, enforces request body limits and timeouts, routes web pages to Next.js and <code>/api/*</code> to Express, and serves clean error pages when a container restarts.</span></div>
  <div class="lz-layer"><span class="lz-k">App Containers</span><span class="lz-v"><strong>Next.js (Frontend SSR) + Express &amp; TypeScript (API via Prisma)</strong>: run inside an internal Docker Compose network on the same VPS; communicate over fast local bridge networking (&lt; 1 ms).</span></div>
  <div class="lz-layer"><span class="lz-k">Data Containers</span><span class="lz-v"><strong>PostgreSQL + Redis</strong>: PostgreSQL is the durable source of truth (mounted on a host SSD volume); Redis holds hot cache, sessions, and rate-limit counters. Both stay strictly on the private Docker network — never exposed to <code>0.0.0.0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared Host OS</span><span class="lz-v"><strong>One Linux Kernel, 6 GB RAM, One SSD</strong>: every container above competes for the same CPU cores, memory pool, and disk IOPS — a classic <em>Shared Fate</em> boundary.</span></div>
  <div class="lz-layer"><span class="lz-k">Off-Box Build</span><span class="lz-v"><strong>Home Machine (12 cores / 31 GB RAM) &rarr; Container Registry &rarr; VPS Pull</strong>: compiles Next.js/TypeScript and runs pre-push startup checks off-box so the 6 GB VPS never compiles code in production.</span></div>
</div>

<p>Follow two real requests side by side to see why this hybrid Stage 1 layout punches far above its weight class:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Path A · API</span><span class="lz-t">Browser &rarr; Cloudflare &rarr; nginx</span><span class="lz-d">User opens a LabFlow schedule or submits a booking. Cloudflare terminates edge TLS and forwards to nginx on the VPS.</span></div>
  <div class="lz-step"><span class="lz-k">Internal Hop</span><span class="lz-t">nginx &rarr; Next.js / Express</span><span class="lz-d">nginx routes <code>/api/*</code> to Express via service DNS (such as <code>http://api:4000</code>) over Docker's internal <code>bridge</code> network inside the same Linux kernel (<code>veth</code> pairs, not container loopback <code>127.0.0.1</code>). Zero cross-datacenter latency.</span></div>
  <div class="lz-step"><span class="lz-k">Data Layer</span><span class="lz-t">Express &rarr; Redis &rarr; PostgreSQL</span><span class="lz-d">Express checks Redis first; on cache miss or write, queries PostgreSQL via Prisma connection pool on the same host (&lt; 1 ms RTT).</span></div>
  <div class="lz-step"><span class="lz-k">Path B · Media</span><span class="lz-t">Browser &rarr; Cloudflare &rarr; R2</span><span class="lz-d">Course thumbnails and videos load directly from Cloudflare R2. The VPS CPU, RAM, and SSD never see a single megabyte of video traffic.</span></div>
</div>

<div class="note-ct"><p><strong>Why cuongthai.com stopped building Docker images on the VPS:</strong> early on, building Next.js and backend images directly on the 6 GB VPS caused two real production failures. First, parallel builds exhausted RAM and triggered the Linux OOM Killer (<code>Exited (137)</code>), abruptly killing running processes. Second, Docker's build cache grew to <strong>7.6 GB</strong> on the exact same SSD holding PostgreSQL — and on <strong>18/08/2026</strong> a Next.js build dropped free disk space to <strong>1.8 GB</strong>, failing mid-deploy with <code>no space left on device</code>. Moving image builds to a 12-core / 31 GB home machine, adding a weekly GitHub Actions disk-cleanup cron, and running a post-deploy GET smoke-test (after a stale build missed <code>/api/v1/gifs</code> with 404 on <strong>02/07/2026</strong>) hardened Stage 1 without paying for a second server. (You can study the container-level mechanics in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy to VPS — 8.5 Building on a small live server</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">13.2 Registry and off-box builds</a>, and later inspect the full live codebase in <a href="/courses/inside-cuongthai">Inside cuongthai.com</a> once published.)</p></div>

<h4>Hardening your single-VPS Compose file (illustrative config)</h4>
<p>Notice what separates a fragile student <code>docker-compose.yml</code> from a production-hardened Stage 1 file: explicit memory caps (<code>mem_limit</code>) so one leaky container cannot OOM-kill PostgreSQL, bounded JSON log rotation so logs cannot fill the SSD, healthchecks, and keeping PostgreSQL/Redis off public host ports:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative hardened single-VPS docker-compose.yml (6 GB RAM host)</span>
<span class="tok-comment"># (Not executed here — requires Docker on a Linux VPS; RAM &amp; disk budgets are modelled in Demo 1 below.)</span>
services:
  nginx:
    image: nginx:1.27-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    mem_limit: 192m
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    networks: [internal]

  api:
    image: registry.example.com/labflow-api:sha-a1b2c3d
    restart: unless-stopped
    mem_limit: 1024m
    environment:
      NODE_ENV: production
      DATABASE_URL: "postgresql://app:secret@postgres:5432/labflow?connection_limit=12&amp;pool_timeout=5"
      REDIS_URL: "redis://redis:6379"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:4000/health').then(r=&gt;process.exit(r.ok?0:1)).catch(()=&gt;process.exit(1))"]
      interval: 15s
      timeout: 3s
      retries: 3
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "5"
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    networks: [internal]

  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    mem_limit: 2300m
    shm_size: 256m
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: labflow
    <span class="tok-comment"># CRITICAL: NO "ports: 5432:5432" here — reachable ONLY inside the private Docker network!</span>
    <span class="tok-comment"># In production, load POSTGRES_PASSWORD from a secret .env file instead of hardcoding.</span>
    command: ["postgres", "-c", "shared_buffers=1536MB", "-c", "max_connections=40", "-c", "effective_cache_size=3GB"]
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d labflow"]
      interval: 10s
      timeout: 3s
      retries: 5
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "3"
    networks: [internal]

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    mem_limit: 640m
    <span class="tok-comment"># CRITICAL: NO public port 6379 + explicit maxmemory cap</span>
    command: ["redis-server", "--maxmemory", "512mb", "--maxmemory-policy", "allkeys-lru"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks: [internal]

networks:
  internal:
    driver: bridge

volumes:
  pg_data:</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — publishing <code>ports: "5432:5432"</code> or <code>"6379:6379"</code> in Docker Compose and assuming <code>ufw</code> protects you.</strong> On Linux, Docker writes directly to <code>iptables</code> (<code>DOCKER</code> chain) <em>before</em> <code>ufw</code>'s rules run. A single line <code>ports: ["5432:5432"]</code> exposes your PostgreSQL or unauthenticated Redis directly to the public internet even when <code>ufw status</code> looks locked down! Keep databases strictly on a private Docker network (no <code>ports:</code> mapping) or bind exclusively to <code>127.0.0.1:5432:5432</code> for SSH-tunnel admin access. See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy to VPS — 12.3 Only opening the right ports</a>.</p></div>

<h3>2. How far can one VPS really go? (Budget &amp; Ceiling with Numbers)</h3>

<p>Junior engineers swing between two opposite mistakes. One group puts everything on a $5 VPS without limits and gets surprised by OOM kills on launch day. The other group watches big-tech conference talks and spins up a 3-node Kubernetes cluster + Kafka + managed multi-region database for an app with 200 students — paying $300/month and spending 80% of their time debugging YAML instead of shipping features.</p>

<p>System design replaces guessing with <strong>resource accounting</strong>. On a single VPS, four finite buckets determine your ceiling: <strong>RAM</strong> (including OS page cache so PostgreSQL reads indexes from memory), <strong>SSD space &amp; IOPS</strong> (shared by OS, images, logs, and PostgreSQL WAL), <strong>CPU cores</strong> (shared between Next.js/Express and PostgreSQL), and <strong>DB connection pool capacity</strong> (from Little's Law in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>).</p>

<h4>Demo 1 — Single-VPS RAM, SSD &amp; QPS/DAU Ceiling Calculator (runnable on Node 22+)</h4>
<p>Run <code>chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> (zero external packages). Every assumption is printed explicitly and can be overridden via environment variables (<code>VPS_RAM_MB</code>, <code>VPS_DISK_GB</code>, <code>PG_DATA_GB</code>, <code>W_DB_MS</code>, <code>BUILD_ON_VPS</code>) so you can model your own VPS or LabFlow deployment:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</span>
<span class="tok-comment">// Models RAM budget, SSD budget, and Little's-Law QPS/DAU ceiling on a single VPS.</span>
<span class="tok-comment">// Override assumptions: W_DB_MS=120 VPS_RAM_MB=8192 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</span>

const VPS_RAM_MB = Number(process.env.VPS_RAM_MB ?? 6144);
const VPS_DISK_GB = Number(process.env.VPS_DISK_GB ?? 40);
const PG_DATA_GB = Number(process.env.PG_DATA_GB ?? 6);
const W_DB_MS = Number(process.env.W_DB_MS ?? 45);
const BUILD_ON_VPS = process.env.BUILD_ON_VPS === '1';

const ramItems = [
  { name: 'Linux kernel + systemd + Docker daemon', mb: 520, note: 'Co dinh cho HDH' },
  { name: 'nginx (reverse proxy + TLS)', mb: 80, note: 'Nhe, I/O event-driven' },
  { name: 'Next.js container (SSR + static)', mb: 750, note: 'Gioi han mem_limit ~1 GB' },
  { name: 'Express + Prisma API container', mb: 650, note: 'Node heap + Prisma engine' },
  { name: 'PostgreSQL (shared_buffers 1.5 GB + 20 conn)', mb: 1900, note: 'shared_buffers + work_mem + OS overhead' },
  { name: 'Redis (maxmemory 512 MB + overhead)', mb: 600, note: 'Cache + session + rate limit' },
  { name: 'OS Page Cache du phong (doc dia PG nhanh)', mb: 900, note: 'Giu chi muc nong trong RAM' },
];
<span class="tok-comment">// ... Part B checks SSD with +7.6 GB Docker cache bloat (cuongthai.com incident);</span>
<span class="tok-comment">// ... Part C loops over 4 VPS tiers using Little's Law at 70% safe utilization.</span>
<span class="tok-comment">// Sample tier from tiers (4 vCPU / 6 GB): 60% vCPU for App (2.4 cores) * 200 req/s/core * 70% = 336 req/s</span>
const t = { label: 'VPS hien tai (4 vCPU / 6 GB)', vcpu: 4, ramGb: 6, poolC: 12, appRpsPerCore: 200, monthlyUsd: 20 };
const REQ_PER_DAU_DAY = 50, PEAK_FACTOR = 5, SAFE_UTIL = 0.70, DB_TOUCH_RATIO = 0.70;
const wDbSec = W_DB_MS / 1000;
const appCores = t.vcpu * 0.6;
const cpuSafeRps = appCores * t.appRpsPerCore * SAFE_UTIL;
const dbSafeRps = ((SAFE_UTIL * t.poolC) / wDbSec) / DB_TOUCH_RATIO;
const safePeakQps = Math.min(cpuSafeRps, dbSafeRps);
const estDau = Math.floor((safePeakQps * 86400) / (REQ_PER_DAU_DAY * PEAK_FACTOR));</code></pre>

<p>Real output from the authoring machine (macOS arm64, Node v26.8.1 — pure deterministic calculation; change env vars to test your own assumptions):</p>

<div class="out">=== DEMO 1: NGAN SACH TAI NGUYEN &amp; TRAN CHIU TAI CUA MOT VPS ===
Gia dinh VPS tham chieu: 6144 MB RAM (6.0 GB), 40 GB SSD, PG_DATA=6 GB, W_DB_MS=45 ms

--- PHAN A: PHAN BO RAM TREN MOT VPS 6 GB (GIA DINH THAM CHIEU) ---
Thanh phan                                     |    RAM (MB) | Ghi chu
-----------------------------------------------+-------------+-----------------------------------------
Linux kernel + systemd + Docker daemon         |         520 | Co dinh cho HDH
nginx (reverse proxy + TLS)                    |          80 | Nhe, I/O event-driven
Next.js container (SSR + static)               |         750 | Gioi han mem_limit ~1 GB
Express + Prisma API container                 |         650 | Node heap + Prisma engine
PostgreSQL (shared_buffers 1.5 GB + 20 conn)   |        1900 | shared_buffers + work_mem + OS overhead
Redis (maxmemory 512 MB + overhead)            |         600 | Cache + session + rate limit
OS Page Cache du phong (doc dia PG nhanh)      |         900 | Giu chi muc nong trong RAM
-----------------------------------------------+-------------+-----------------------------------------
Tong on dinh (steady-state)                    |        5400 | Con du (headroom): 744 MB (12.1%)
+ Build Docker TRUC TIEP tren VPS (+2200 MB)   |        7600 | VUOT 1456 MB -&gt; OOM KILLER (Exit 137)!
+ Build may nha, VPS chi pull &amp; trao (+320 MB) |        5720 | AN TOAN (con du 424 MB)

--- PHAN B: NGAN SACH DIA SSD &amp; KICH BAN DAY DIA (ENOSPC) ---
  - HDH Linux + goi he thong                  :   4.5 GB
  - Anh Docker (ban chay + 2 ban rollback)    :   4.2 GB
  - PostgreSQL du lieu + chi muc + WAL        :   8.4 GB
  - Log container (co max-size) + nginx log   :   2.0 GB
  - Temp + swapfile nho (2 GB)                :   3.0 GB
  =&gt; Dang dung on dinh : 22.1 GB / 40.0 GB (trong 17.9 GB = 44.8%)
  =&gt; Neu +7.6 GB cache build Docker (nhu su co that cuongthai.com) + 8.5 GB log/anh cu:
     Dia trong tut con : 1.8 GB -&gt; NGUY CO ENOSPC (PostgreSQL tu choi ghi / deploy chet)!

--- PHAN C: MOT MAY DI DUOC BAO XA? (CHIA TAI CHUNG 1 VPS, AN TOAN 70%) ---
Gia dinh: 50 API req/DAU/ngay, cao diem = 5x TB, 70% req cham DB (W_db = 45 ms), media tren R2.
Cau hinh VPS                 | Gia/th | Pool C | Tran DB rps | Tran CPU rps | QPS an toan | Uoc luong DAU | Nut that dau tien
-----------------------------+--------+--------+-------------+--------------+-------------+---------------+-------------------
VPS nho (2 vCPU / 4 GB)      | $  12  |      8 |         178 |          168 |         168 |        58,060 | CPU dung chung
VPS hien tai (4 vCPU / 6 GB) | $  20  |     12 |         267 |          336 |         267 |        92,159 | PG pool/I/O
Scale doc 1 (4 vCPU / 8 GB)  | $  28  |     16 |         356 |          336 |         336 |       116,121 | CPU dung chung
Scale doc 2 (8 vCPU / 16 GB) | $  55  |     28 |         622 |          672 |         622 |       215,040 | PG pool/I/O

Ket luan thuc chien: 1 VPS 4 vCPU / 6 GB duoc cau hinh sach (media R2 + build ngoai may) co the phuc vu
hang chuc nghin DAU (~92k DAU voi W_db=45 ms) voi chi phi ~$20/thang — TRUOC KHI dung tran CPU/DB,
thu ep ban roi Giai doan 1 thuong la YEU CAU SLO (khong chiu duoc 10-60p chet host) hoac tranh chap I/O voi PG.</div>

<p>Read those three sections like an architect:</p>
<ul>
  <li><strong>RAM headroom explains OOM Exit 137 instantly:</strong> at steady state a 6 GB VPS uses <code>5,400 MB</code> (leaving <code>744 MB</code> headroom). Pulling a pre-built image adds ~<code>320 MB</code> transiently (safe!). Compiling Next.js + TypeScript on-box adds ~<code>2,200 MB</code>, blowing past <code>6,144 MB</code> by <code>1,456 MB</code> and waking the Linux OOM Killer (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy to VPS — 8.1 Exit code 137</a>).</li>
  <li><strong>One well-tuned VPS goes much further than hype claims:</strong> here <code>W_db = 45 ms</code> is the <em>total DB connection hold time per API request</em> across 2–3 read/write queries (including virtualized SSD <code>fsync</code> wait on writes — a single indexed <code>SELECT</code> hitting RAM takes only a few milliseconds). Take the <code>4 vCPU / 6 GB</code> tier (<code>poolC = 12</code>): allocating 60% of vCPU to the app gives a CPU ceiling of <code>4 &times; 0.6 &times; 200 &times; 0.70 = 336 req/s</code>, while Little's Law on the DB pool gives <code>(0.70 &times; 12) / 0.045 = 186.7 DB-req/s</code> — divided by the <code>70%</code> DB-touch ratio (30% hit Redis/static cache) equals <strong><code>267 req/s</code></strong>. Taking the tighter ceiling (<code>min(336, 267) = 267 req/s</code>) at <code>50 req/DAU/day</code> and a <code>5&times;</code> peak factor gives <code>(266.67 &times; 86,400) / (50 &times; 5) = 92,159 DAU</code> on a ~$20/month VPS. Simple <strong>Vertical Scaling (Scale Up)</strong> to <code>8 vCPU / 16 GB</code> (~$55/month) more than doubles safe throughput to <strong>~622 peak req/s</strong> without rewriting code — though remember its trade-off: resizing vCPU/RAM on a VPS requires stopping and rebooting the VM (causing a few minutes of downtime) and cannot auto-scale instantaneously for sudden spikes. (Conversely, if missing indexes let <code>W_db</code> drift to <code>120 ms</code>, that same <code>4 vCPU / 6 GB</code> VPS drops to <code>100 req/s</code> — proving you fix slow queries <em>before</em> buying servers, matching <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design — 8.2 Measuring your API</a>.)</li>
  <li><strong>Why you eventually leave Stage 1 anyway:</strong> notice the bottleneck seesaw between CPU and PG pool/I/O — and more importantly, vertical scaling <em>cannot</em> solve the Single Point of Failure! When your business can no longer tolerate a 10–60 minute host outage, or when PostgreSQL and Next.js fight for the same disk IOPS, it is time to graduate.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trigger 1 — Sustained Resource Saturation (&gt; 70% CPU or Disk I/O Wait)</div><div class="lz-nsub">Even after fixing N+1 queries and adding indexes (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>), peak CPU or disk IOPS stays above 70% during normal hours and PostgreSQL latency spikes whenever Next.js/API is busy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trigger 2 — Tight Availability SLO (&ge; 99.9% Monthly with Real SLA Impact)</div><div class="lz-nsub">One 45-minute VPS host reboot or kernel upgrade burns 104% of a 99.9% monthly budget (43.2 min). If downtime costs real revenue or contract penalties, you must split compute and DB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trigger 3 — Working Set Exceeds Shared RAM</div><div class="lz-nsub">Your PostgreSQL hot tables and indexes grow beyond what fits comfortably alongside Next.js + Express + Redis, causing constant disk reads and erratic p99 latency.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trigger 4 — Zero-Downtime Deploys &amp; Heavy Background Jobs</div><div class="lz-nsub">Swapping one container briefly drops in-flight connections or heavy PDF/video/AI workers starve live API requests on the same CPU cores.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Trigger 5 — Team Size &amp; Security/Compliance Isolation</div><div class="lz-nsub">Multiple developers deploy independently or enterprise customers require network-isolated managed databases, automated failover, and strict audit separation.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — premature microservices and Kubernetes at Stage 1 ("Resume-Driven Development").</strong> Running 5 microservices + Kubernetes + managed RDS + NAT Gateway for a university capstone (LabFlow at 500 students) or an early SaaS raises monthly bills by 7&times;–10&times; (as you calculated in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>), turns sub-millisecond function calls into flaky network hops, and multiplies operational surface area. Stay on a clean, hardened Stage 1 VPS until at least one of the 5 measurable triggers above fires — then move step by step to <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Stage 2</a>.</p></div>

<h3>3. Single Point of Failure (SPOF): mapping what actually breaks on one VPS</h3>

<p>Saying "one VPS is a Single Point of Failure" is true — and way too vague for real engineering. Not all failures on a single VPS are equal. A Node.js crash recovers in 5 seconds; a bad Dockerfile costs 7 minutes; a provider host failure costs 45 minutes; an unbacked-up disk failure or accidental <code>DROP TABLE</code> ends your project permanently.</p>

<p>Senior engineers rank SPOFs by <strong>blast radius</strong>, <strong>MTTR (Mean Time To Recovery)</strong>, and <strong>RPO (Recovery Point Objective — how much data you lose)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Recoverable in Seconds</span><span class="lz-v"><strong>Single process crash</strong> (unhandled promise rejection in Express or Next.js). Docker <code>restart: unless-stopped</code> brings it back automatically; zero data loss.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Minutes (Self-Inflicted Ops)</span><span class="lz-v"><strong>Bad deploy, racing CI, OOM 137, disk full (ENOSPC)</strong>. Notice: these are <em>avoidable even on 1 VPS</em> via off-box builds, pre-push startup checks, single sequential deploy script, smoke-tests, and disk alerts.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Hard Physical SPOF</span><span class="lz-v"><strong>Host server hardware failure, hypervisor reboot, datacenter power/network cut</strong>. Every container on the VPS shares fate (100% outage for 10–60+ minutes). <em>Only</em> moving to Stage 2–3 removes this.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Existential (Data Loss)</span><span class="lz-v"><strong>Dead SSD, ransomware, or accidental <code>DROP TABLE</code> / <code>DELETE</code> without WHERE</strong> when backups live on the same disk or were never restore-tested. Hardware is replaceable; lost customer data is fatal.</span></div>
</div>

<h4>Demo 2 — SPOF Matrix &amp; 12-Month Architecture Comparison</h4>
<p>Run <code>chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</code> to see how each failure mode hits a <code>99.9%</code> error budget (<code>43.20 min/month</code>) and why hardening Stage 1 first gives the highest ROI per dollar in all of system design:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</span>
<span class="tok-comment">// Maps 7 single-VPS failure modes against a 30-day error budget and compares 3 architecture levels over 12 months.</span>
<span class="tok-comment">// Override SLO: TARGET_SLO=99.95 node chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</span>

const TARGET_SLO = Number(process.env.TARGET_SLO ?? 99.9);
const MONTH_MIN = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes</span>
const BUDGET_MIN = MONTH_MIN * (1 - TARGET_SLO / 100);
<span class="tok-comment">// Part A prints F1..F7 with MTTR, % error budget burned, RPO, and blast radius.</span>
<span class="tok-comment">// Part B compares Level 0 (bare VPS), Level 1 (hardened VPS + off-box backup), and Level 2 (Stage 2-3 Multi-AZ).</span></code></pre>

<div class="out">=== DEMO 2: MA TRAN DIEM HONG DON (SPOF) &amp; SO SANH 3 CAP DO GIAI DOAN 1 ===
SLO muc tieu: 99.9% -&gt; Ngan sach loi 30 ngay: 43.20 phut

--- PHAN A: MA TRAN 7 KICH BAN HONG TREN MOT VPS ---
Ma | Su co                                       | MTTR(p) | % Ngan sach | RPO                      | Vung anh huong
---+---------------------------------------------+---------+-------------+--------------------------+---------------------------------------
F1 | Express crash 1 lan (unhandled exception)   |     0.1 |        0.2% | 0 giao dich              | Chi API (Docker tu khoi dong lai)
F2 | Nham Dockerfile (Alpine/glibc - 18/08/2026) |     7.0 |       16.2% | 0 giao dich              | Toan bo API tra 502
F3 | OOM Killer (Exit 137) khi build tren VPS    |     2.5 |        5.8% | 0 (neu WAL lanh)         | PG hoac API bi giet bat ngo
F4 | Day dia SSD (ENOSPC, nhu moc 1.8 GB)        |    30.0 |       69.4% | 0 (nhung kich hoat 500)  | PG tu choi ghi, deploy chet giua chung
F5 | Cloudflare 524 (request &gt; 100-125s)         |     0.0 |        0.0% | 0 giao dich              | Chi route AI nang bi cat ket noi
F6 | Phan cung VPS chet / nha cung cap bao tri   |    45.0 |      104.2% | &lt;=24h (dump) / &lt;=5p WAL  | TOAN BO he thong (Shared Fate 100%)
F7 | DROP TABLE / dia hong + backup cung dia     |  VO HAN |     MAT HET | VO CUC (mat het!)        | MAT DU LIEU VINH VIEN (diet vong)

--- PHAN B: MO PHONG 12 THANG (SO SANH CHI PHI VS DO SAN SANG VS RUI RO MAT DU LIEU) ---
Kien truc                                            | Chi phi/th | Chet/nam | San sang/nam | Song sot mat dia? | RPO xau nhat
-----------------------------------------------------+------------+----------+--------------+-------------------+------------------------------
Cap 0: 1 VPS "tran" (build tai cho, backup cung dia) | $      20  |  209.0 p |     99.9602% | KHONG             | VO CUC (neu hong dia/xoa nham)
Cap 1: 1 VPS gia co (kieu cuongthai.com + backup R2) | $      22  |   97.0 p |     99.9815% | CO (RTO ~30-60p)  | 24 gio (dump) / 5 phut (WAL)
Cap 2: Giai doan 2-3 (2 App + Managed PG Multi-AZ)   | $     165  |   22.2 p |     99.9958% | CO (RTO ~2p)      | &lt;= 1 phut (PITR)

Nhan xet quan trong:
1. Tu Cap 0 -&gt; Cap 1 chi ton them ~$2/thang nhung cat &gt;53% thoi gian chet (209.0p -&gt; 97.0p/nam)
   va BIEN RUI RO MAT DU LIEU TU "VO CUC" THANH "CO THE PHUC HOI".
2. Cap 1 dat 99.9815%/nam (TB ~8.1p/thang) — van vuot ngan sach 43.2p trong THANG co host chet 45p,
   nhung du tot cho do an, MVP va san pham vua voi chi phi re hon 7.5x so voi Cap 2 ($22 vs $165/thang).</div>

<p>Look closely at that trade-off table — it is the single clearest justification for engineering discipline at Stage 1:</p>
<ul>
  <li>Moving from <strong>Level 0 (bare VPS)</strong> to <strong>Level 1 (hardened VPS + off-box backup)</strong> costs roughly <strong>+$2/month</strong> (off-box backup storage on R2), cuts modelled annual downtime by <strong>&gt; 53%</strong> (<code>209 min &rarr; 97 min</code>), and most importantly converts an <em>existential</em> risk (infinite data loss) into a bounded, recoverable event.</li>
  <li>Moving from <strong>Level 1</strong> to <strong>Level 2 (2 app servers + Managed Multi-AZ PostgreSQL)</strong> multiplies hosting bills by <strong>7.5&times;</strong> (<code>$22 &rarr; $165/month</code>) to cut downtime from ~<code>97 min/year</code> to ~<code>22 min/year</code> (remembering Shared Fate from <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>: bad migrations and deploy bugs still affect Multi-AZ!). That is worth every penny once downtime costs more than $150/month — and completely wasteful before then.</li>
</ul>

<div class="note-ct"><p><strong>Real deploy SPOFs caught on cuongthai.com:</strong> on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two push-triggered CI deploy workflows raced on the same VPS — one pushed a new image while the schema migration lagged (causing 500 errors on the feed), and the second raced recreating the backend container (causing <code>Exited (137)</code> and orphaned containers). On <strong>18/08/2026</strong>, building with an Alpine/musl Dockerfile while Prisma expected glibc passed build/push/swap and left the API returning <strong>502 for ~7 minutes</strong>. Notice that <em>none</em> of those outages were caused by having only one VPS — they were deploy-pipeline flaws fixed by a single sequential deploy script, a pre-push startup check, and a post-deploy smoke-test. (See also <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability — 11.3 Reading four real incidents</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy to VPS — 8.4 ENOSPC, disk full</a>.)</p></div>

<h3>4. Backup is the mandatory first step (RPO, RTO, 3-2-1, and PITR)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy to VPS — 10.4 The only proof is a restore</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL — 15.1 Logical backups with pg_dump</a>: you have learned the concrete CLI flags for <code>pg_dump</code>, <code>pg_restore</code>, and off-host encryption with <code>age</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a>). Here we frame backups as a <strong>system design contract</strong>: choosing RPO and RTO targets, understanding what a database dump misses, preventing silent corruption, and proving Point-in-Time Recovery (PITR) with running code.</p></div>

<p>Why is backup the <strong>very first</strong> reliability step — even before a second server or a read replica? Because <strong>replication does NOT protect you from human error or application bugs!</strong> If you have a Primary PostgreSQL and a Streaming Read Replica (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Stage 4</a>) and someone runs <code>DELETE FROM bookings;</code> without a <code>WHERE</code> clause, the replica faithfully copies that <code>DELETE</code> in milliseconds — now <em>both</em> servers are empty! Only an <strong>isolated, point-in-time backup</strong> outside the live server saves you.</p>

<p>In real industry history, the <strong>January 2017 GitLab production database incident</strong> (documented in GitLab's official postmortem) became the textbook lesson for every backend engineer: an engineer accidentally deleted the wrong production PostgreSQL directory, and when the team went to restore, they discovered that multiple backup mechanisms had quietly failed or mismatched versions for weeks. The lesson is now an iron law of SRE: <strong>an untested backup is not a backup — it is a hope.</strong></p>

<p>Every Stage 1 design doc must answer four concrete backup questions with numbers:</p>

<table>
  <thead>
    <tr>
      <th>Design Question</th>
      <th>Plain Meaning</th>
      <th>Stage 1 Baseline (e.g. LabFlow / cuongthai.com)</th>
      <th>Higher-Tier Upgrade (WAL / PITR)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>RPO</strong> (Recovery Point Objective)</td>
      <td>Maximum data age you can afford to lose</td>
      <td><code>24 hours</code> (nightly <code>pg_dump -Fc</code> at 02:00) or <code>6 hours</code> (4&times;/day)</td>
      <td><code>1–5 minutes</code> (continuous WAL archiving to R2/S3 via <code>pgBackRest</code> / <code>WAL-G</code>; see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>)</td>
    </tr>
    <tr>
      <td><strong>RTO</strong> (Recovery Time Objective)</td>
      <td>Maximum time from disaster to live service again</td>
      <td><code>30–60 minutes</code> (provision fresh VPS, pull images, restore dump, flip DNS)</td>
      <td><code>2–5 minutes</code> (Managed DB Multi-AZ failover in <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Stage 2</a>)</td>
    </tr>
    <tr>
      <td><strong>3-2-1 Rule</strong></td>
      <td>3 copies, 2 media types, 1 off-site</td>
      <td>1 live SSD + 1 encrypted archive in R2/S3 (different provider from VPS!) + 1 local/cold copy</td>
      <td>Add <strong>R2 Bucket Lock</strong> / <strong>S3 Object Lock</strong> (configured from a separate admin account not stored on the VPS) or have an external host pull backups so a compromised VPS cannot delete or overwrite history</td>
    </tr>
    <tr>
      <td><strong>What <code>pg_dump</code> misses</strong></td>
      <td>Everything outside PostgreSQL tables</td>
      <td><code>.env</code> secrets, <code>nginx</code> configs, SSL/DNS records, Docker Compose files, any local uploads</td>
      <td>Store configs in Git, secrets in a password manager / vault, media in R2 protected by <strong>R2 Bucket Lock</strong> (retention against deletion/overwrite) or synced to a secondary backup bucket (use Object Versioning if on AWS S3)</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Consistent Snapshot</span><span class="lz-d">Use <code>pg_dump -Fc</code> or <code>VACUUM INTO</code> (SQLite) — never raw <code>cp</code> on live DB files, which creates torn, corrupt pages.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compress, Hash &amp; Encrypt</span><span class="lz-d">Compress, compute <code>SHA-256</code> + manifest (row counts &amp; invariant sums), and encrypt before leaving the host.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Ship Off-Box (Immutable Retention)</span><span class="lz-d">On R2, upload with an <code>Object Read &amp; Write</code> token scoped strictly to the backup bucket + <strong>R2 Bucket Lock</strong> enabled from a separate admin account (VPS holds no admin token) to block both deletion and overwrite during retention — or pull backups from an external host. (On AWS S3, IAM <code>s3:PutObject</code>-only still requires S3 Object Lock/Versioning + unique timestamped keys.)</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Automated Restore Drill</span><span class="lz-d">Weekly/monthly: download into an ephemeral container, verify SHA-256, restore, run integrity &amp; row-count checks, and log actual RTO.</span></div>
</div>

<h4>Demo 3 — Build &amp; Run a Real Backup, Corruption Detection, Restore Drill &amp; Mini-PITR in <code>node:sqlite</code></h4>
<p>Run <code>chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</code> on Node 22.13+ (on Node 22.5–22.12 pass <code>--experimental-sqlite</code>; zero npm packages). It creates a real 2,500-row LabFlow database in a temp directory, takes an atomic snapshot via <code>VACUUM INTO</code>, gzips and SHA-256 hashes it into an off-box folder, records 40 post-backup bookings plus an accidental <code>DELETE ALL</code> in a simulated WAL, catches a 1-byte corrupted backup immediately, deletes the live database directory (<code>rm -rf</code>), times a full restore with <code>PRAGMA integrity_check</code>, and replays the WAL right up to <em>one sequence before</em> the disaster (0 lost bookings!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</span>
<span class="tok-comment">// Real node:sqlite backup (VACUUM INTO), gzip + SHA-256, 1-byte corruption trap, timed restore, and mini-PITR.</span>
import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Step 2: Atomic consistent snapshot (safe while DB is live, unlike naive file copy)</span>
db.exec(&#96;VACUUM INTO '&#36;{snapRawPath.replace(/'/g, "''")}'&#96;);
const rawBytes = fs.readFileSync(snapRawPath);
const gzBytes = zlib.gzipSync(rawBytes, { level: 6 });
fs.writeFileSync(backupFilePath, gzBytes);
const backupSha256 = sha256File(backupFilePath);

<span class="tok-comment">// Step 4: Flip 1 byte in the middle of the archive -&gt; SHA-256 &amp; gzip CRC catch it immediately</span>
const mutated = Buffer.from(gzBytes);
mutated[Math.floor(mutated.length / 2)] ^= 0xff;

<span class="tok-comment">// Step 5-6: rm -rf liveDir -&gt; verify SHA-256 -&gt; gunzip -&gt; PRAGMA integrity_check -&gt; replay WAL up to disasterSeq - 1</span>
for (const line of walLines) {
  const ev = JSON.parse(line);
  if (ev.created_seq &gt;= disasterSeq) { stoppedAt = ev.op; break; }
  if (ev.op === 'INSERT_BOOKING') replayInsert.run(ev.room_code, ev.student_id, ev.slot_hour, ev.fee_vnd, ev.created_seq);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; millisecond timings will vary on your machine, and SQLite's <code>VACUUM INTO</code> + JSONL WAL replay models PostgreSQL's physical base backup via <code>pg_basebackup</code> / <code>pgBackRest</code> + WAL archiving; note that <code>pg_dump</code> is a logical backup that does not preserve 8 KB physical pages or LSNs, so it only restores to its exact snapshot point and cannot replay WAL for PITR):</p>

<div class="out">=== DEMO 3: SAO LUU NHAT QUAN, BAT BAN HONG &amp; DIEN TAP PHUC HOI (NODE:SQLITE) ===
Tham so: ROW_COUNT=2500, POST_BACKUP_WRITES=40

[1] Khoi tao CSDL production: 2500 dat phong, tong phi=68,750,000 VND
[2] Sao luu ngoai may (Base Backup):
    - Co goc: 136.0 KB -&gt; Nen gzip: 32.2 KB (ty le 4.23x)
    - Thoi gian tao + nen + bam: 4.6 ms
    - SHA-256 (16 ky tu dau)   : 5706affeb74cd4bb...

[3] Sau moc backup, he thong nhan them 40 don dat phong moi (tong=2540, phi=69,950,000 VND).
    -&gt; Neu chi co Base Backup 02:00 sang: cua so RPO = 40 giao dich bi mat.
    -&gt; Co luu tru WAL ngoai may (tuong duong PostgreSQL WAL archiving): giu duoc tung lenh cho toi truoc seq=2541.

[4] Kiem chung phat hien "Ban sao luu noi doi" (lat bit 1 byte):
    - SHA-256 khop manifest? KHONG -&gt; CHAN NGAY!
    - Giai nen gzip thanh cong? KHONG (loi CRC/inflate)

[5] THAM HOA: Da xoa sach thu muc CSDL chinh (vps-live-pg-data ton tai? KHONG).
    -&gt; Phuc hoi Base Backup xong trong 1.9 ms (PRAGMA integrity_check=ok)
    -&gt; Khop manifest (2500 dong, 68,750,000 VND)? DAT
    -&gt; RPO neu dung tai Base Backup: mat 40 giao dich.

[6] Choi lai WAL (Mo phong PITR - Point-in-Time Recovery):
    - Da phat lai 40 giao dich, dung dung truoc su kien: ACCIDENTAL_DELETE_ALL (seq=2541)
    - Ket qua sau PITR: 2540 dong, tong phi=69,950,000 VND (thoi gian 1.0 ms)
    - RPO dat duoc    : 0 giao dich bi mat | Tong RTO demo: 2.9 ms</div>

<h4>Real PostgreSQL off-box backup &amp; restore verification skeleton (illustrative bash)</h4>
<p>On a real VPS running PostgreSQL inside Docker, the exact same 4 steps look like this (illustrative — not executed here because the authoring environment has no Docker/PostgreSQL daemon; the snapshot, hashing, corruption-check, and restore-drill mechanics ran live in Demo 3 above):</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># scripts/backup-pg-to-r2.sh — Stage 1 off-box PostgreSQL backup + restore check skeleton</span>
<span class="tok-comment"># (Not executed here — requires VPS with Docker &amp; PostgreSQL; equivalent flow ran in Demo 3 above.)</span>
set -euo pipefail

STAMP=$(date -u +%Y%m%dT%H%M%SZ)
OUT="/tmp/labflow-$STAMP.dump"
<span class="tok-comment"># Always clean up temp files even if pg_dump, age, or upload fails mid-run (prevents filling VPS SSD)</span>
trap 'rm -f "$OUT" "$OUT.sha256" "$OUT.age" "$OUT.age.sha256"' EXIT

<span class="tok-comment"># 1. Consistent logical snapshot in PostgreSQL custom compressed format (-Fc) via Compose service name</span>
docker compose exec -T postgres pg_dump -U app -d labflow -Fc --no-owner --no-acl &gt; "$OUT"

<span class="tok-comment"># 2. Verify archive structure and hash the raw dump before encryption</span>
sha256sum "$OUT" &gt; "$OUT.sha256"
pg_restore --list "$OUT" &gt; /dev/null

<span class="tok-comment"># 3. Encrypt, hash the encrypted artifact (for Step 4 pre-decryption check), &amp; upload to R2</span>
<span class="tok-comment"># On R2: use an Object Read &amp; Write token scoped ONLY to this backup bucket + R2 Bucket Lock</span>
<span class="tok-comment"># enabled from a separate admin account (VPS never holds admin token) to block delete &amp; overwrite.</span>
<span class="tok-comment"># (On AWS S3, IAM s3:PutObject-only still requires S3 Object Lock/Versioning + unique timestamped keys.)</span>
age -r "$BACKUP_AGE_PUBKEY" -o "$OUT.age" "$OUT"
sha256sum "$OUT.age" &gt; "$OUT.age.sha256"
aws s3 cp "$OUT.age" "s3://labflow-backups-prod/pg/" --endpoint-url "$R2_ENDPOINT"
aws s3 cp "$OUT.age.sha256" "s3://labflow-backups-prod/pg/" --endpoint-url "$R2_ENDPOINT"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — storing backups in <code>/var/backups</code> on the same VPS, or leaving off-box backups unprotected against deletion/overwrite by a compromised VPS.</strong> Two disasters waiting to happen: first, when your VPS disk dies (or fills up — remember <code>1.8 GB</code> free on <code>cuongthai.com</code>!), your backups die right next to PostgreSQL. Second, Cloudflare R2 S3 tokens only offer bucket-level <code>Object Read Only</code> or <code>Object Read &amp; Write</code> (which always includes delete — R2 cannot split out <code>PutObject</code> alone), and even on AWS S3 a bare <code>s3:PutObject</code> permission still lets an attacker overwrite an existing key with a 0-byte file unless immutability is enforced. On R2, pair a bucket-scoped <code>Object Read &amp; Write</code> token with <strong>R2 Bucket Lock</strong> configured from a separate admin account (never stored on the VPS) to block both deletion and overwrite during retention, or have an external host pull backups over SSH; on AWS S3, combine <code>s3:PutObject</code>-only IAM with <strong>S3 Object Lock / Versioning</strong> and unique timestamped filenames.</p></div>

<h3>5. What if…? And the attacker's angle on a single VPS</h3>

<p>Before locking in a Stage 1 design, stress-test it with three realistic "what if" questions and four real attacks targeting single-VPS apps:</p>

<ul>
  <li><strong>What if a 10&times; traffic spike hits tomorrow (e.g., LabFlow semester registration morning or a viral link)?</strong> On 1 VPS, Cloudflare caches static assets and R2 absorbs media, so your bottleneck will be <code>Express + PostgreSQL</code>. First line of defense without buying servers: add Redis caching for hot read endpoints, set strict <code>pool_timeout</code> + <code>statement_timeout</code>, enable Cloudflare rate limiting / load shedding, and queue slow work. If sustained load stays &gt; 70% after tuning, scale up vertically (10-minute resize) while planning <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Stage 2</a>.</li>
  <li><strong>What if a developer runs local tests using production R2/SMTP credentials?</strong> This actually happened on <code>cuongthai.com</code> on <strong>10/10/2026</strong>: dev/test runs wrote 98 junk files into the production R2 bucket and sent real emails that bounced to fake addresses. Fix: enforce an explicit environment allowlist / sandbox guard that automatically swaps storage and email to local mocks whenever <code>NODE_ENV !== 'production'</code>.</li>
  <li><strong>What if an AI or report endpoint takes 150 seconds?</strong> Cloudflare drops proxied HTTP requests after roughly <strong>100–125 seconds</strong> with HTTP <code>524</code> (observed on <code>cuongthai.com</code>). Never hold an HTTP request open for slow work — stream progress via SSE or offload to a background job and poll status.</li>
</ul>

<p><strong>The attacker's angle (how hackers break Stage 1 VPS deployments):</strong></p>
<ol>
  <li><strong>Exposed Docker database ports (bypassing <code>ufw</code>):</strong> internet scanners sweep every cloud IP range continuously for open ports <code>5432</code> (PostgreSQL) and <code>6379</code> (Redis). An unauthenticated Redis exposed on <code>0.0.0.0:6379</code> can be hijacked in minutes to write SSH keys or mine crypto. <em>Defense:</em> never publish DB/Redis ports in Compose; verify from outside with <code>ss -tulpn</code> and port scans.</li>
  <li><strong>Origin IP bypass (ports <code>80</code>/<code>443</code> open to <code>0.0.0.0/0</code>):</strong> publishing <code>80:80</code> and <code>443:443</code> to the whole internet lets attackers discover the VPS origin IP (via DNS/TLS certificate history) and hit <code>nginx</code> directly — bypassing Cloudflare's CDN, WAF, and rate limiting completely. <em>Defense:</em> restrict firewall rules on ports 80/443 to Cloudflare IP ranges with Authenticated Origin Pulls (mTLS), or eliminate public ingress ports altogether using Cloudflare Tunnel.</li>
  <li><strong>Disk-fill Denial of Service (triggering <code>ENOSPC</code>):</strong> if your API logs full request bodies on every 400 error without log rotation, or accepts 50 MB uploads to <code>/tmp</code> before checking auth, an attacker can fill a 40 GB SSD in minutes — crashing PostgreSQL across the entire site. <em>Defense:</em> enforce nginx <code>client_max_body_size</code>, upload media directly to R2 via presigned URLs, cap Docker JSON logs (<code>max-size</code> + <code>max-file</code>), and alert at 75%/85% disk usage.</li>
  <li><strong>Backup destruction during ransomware:</strong> attackers search <code>.env</code> and cron scripts for S3/R2 keys to delete or overwrite backups before encrypting PostgreSQL. <em>Defense:</em> on R2, use a bucket-scoped <code>Object Read &amp; Write</code> token paired with <strong>R2 Bucket Lock</strong> managed from a separate admin account (not stored on the VPS) to block delete and overwrite during retention, or pull backups from an isolated external host; on AWS S3, combine <code>s3:PutObject</code>-only IAM with <strong>S3 Object Lock / Versioning</strong> and unique timestamped keys.</li>
</ol>

<h3>6. How companies do it in practice</h3>

<p>Even inside mature tech companies and software outsourcing firms (like FPT Software), internal tools, pilot products, and early B2B portals routinely start at Stage 1 — they just wrap that single server in strict operational guardrails:</p>

<ul>
  <li><strong>Write a 1-page Stage 1 ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>):</strong> explicitly record <em>why</em> the team chose one VPS now (budget, team size, target SLO 99.5%–99.9% best-effort) and write down the exact quantitative thresholds (e.g. peak QPS &gt; 200, DB &gt; 50 GB, or contractual 99.95% SLA) that will trigger the Stage 2 migration. This stops endless architecture debates in meetings.</li>
  <li><strong>Stage 1 Production Readiness Checklist before launch:</strong> (1) automated nightly off-box encrypted backup + one verified restore timed and screenshot-logged; (2) <code>mem_limit</code> and log rotation on every container; (3) no DB/Redis ports exposed publicly; (4) external uptime probe (checking a real HTTP route, not just ping) + disk &gt; 80% alert — monitoring and alerting <em>must</em> live outside the VPS, because if they run on the same host, a server crash or full disk (<code>ENOSPC</code>) kills your alerts alongside the app (Shared Fate) and leaves you blind; (5) one-command rollback tag kept locally.</li>
  <li><strong>Monthly or quarterly Restore Drill:</strong> teams schedule a recurring ticket to restore the latest production backup into a disposable staging DB, run automated row-count/invariant checks, and record actual RTO. On the day a real incident hits, nobody is reading <code>pg_restore --help</code> for the first time at 2 AM. (Full incident runbooks and postmortems will be covered in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> once published.)</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "Walk me through the architecture of your own project on one VPS. What happens if the server reboots?"</strong><br>
  <em>Strong answer:</em> Trace one API request and one media request end-to-end (Cloudflare &rarr; nginx &rarr; Next.js / Express &rarr; Redis / PostgreSQL on private Docker network; images/videos directly from R2). Be honest: a host reboot takes the whole app down (Shared Fate), Docker <code>restart: unless-stopped</code> brings containers back when the OS boots, and off-box backups protect against disk loss.<br>
  <em>Follow-up "why":</em> "Why do you build Docker images off the VPS instead of running <code>docker compose up --build</code> on production?" (Answer: build spikes RAM causing OOM Exit 137 and bloats build cache on the DB disk.)<br>
  <em>Common mistake:</em> Listing buzzwords ("I used Docker, Redis, Postgres") without tracing a request or admitting the single-host SPOF.</li>

  <li><strong>[Junior / 1–2 years] "Your startup has 5,000 DAU on one 4 vCPU / 8 GB VPS. A teammate suggests migrating to Kubernetes and 6 microservices next sprint. How do you respond?"</strong><br>
  <em>Strong answer:</em> Ask for numbers first. Under typical web workloads (50 req/DAU/day, 5&times; peak), 5,000 DAU is ~15 peak req/s — well below 10% of one hardened VPS's capacity. Migrating now adds 7&times;+ infra/ops overhead without solving a real bottleneck. Propose hardening Stage 1 first (off-box backups + restore drill, query indexing, monitoring, R2 for media) and agreeing on measurable triggers (CPU/IO &gt; 70% sustained, strict SLA, or team-scaling friction) to move to Stage 2 (managed DB) first — not straight to microservices.<br>
  <em>Follow-up "why":</em> "What is the very first component you WOULD split off that VPS when growth arrives, and why?" (Answer: static media/CDN first, then the database — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>.)<br>
  <em>Common mistake:</em> Agreeing blindly that "Kubernetes is best practice" or rejecting it purely on gut feeling without QPS/cost numbers.</li>

  <li><strong>[Mid / 2–3 years] "We already set up a PostgreSQL Streaming Read Replica on a second server. Do we still need nightly backups?"</strong><br>
  <em>Strong answer:</em> Absolutely yes! Replication protects against <em>hardware availability failure</em> (host dies), NOT <em>logical corruption or human error</em>. An accidental <code>DELETE</code> without <code>WHERE</code> or a bad migration replicates to the standby in milliseconds and destroys both copies. Backups (plus WAL archiving for PITR) give you a time machine to recover to the second right before the mistake.<br>
  <em>Follow-up "why":</em> "How do you prove your backups actually work without touching production?" (Answer: automated scheduled restore into an ephemeral DB + checksum verification + integrity/invariant query check + tracking RTO.)<br>
  <em>Common mistake:</em> Confusing High Availability (HA / replicas) with Disaster Recovery (DR / immutable backups).</li>

  <li><strong>[Senior / 3+ years] "Design the backup strategy for a single-VPS SaaS holding financial or booking records with RPO &le; 5 minutes and ransomware resilience."</strong><br>
  <em>Strong answer:</em> Combine periodic physical base backups (<code>pg_basebackup</code> / <code>pgBackRest</code>) with continuous WAL archiving (every 1–5 minutes or 16 MB segment) pushed to an off-provider object store (R2/S3). Encrypt client-side (e.g., <code>age</code>/KMS). On R2, pair a bucket-scoped <code>Object Read &amp; Write</code> token with <strong>R2 Bucket Lock</strong> enabled from a separate admin account (never stored on the VPS) so even root compromise on the VPS cannot delete or overwrite retained files — or pull backups from an external machine; on AWS S3, combine <code>s3:PutObject</code>-only IAM with <strong>S3 Object Lock / Versioning</strong> and unique timestamped keys (since bare <code>PutObject</code> can still overwrite existing keys with 0 bytes). Separate secret/config backups and run automated weekly PITR drills measuring actual RTO.<br>
  <em>Follow-up "why":</em> "What fails if you back up PostgreSQL by running <code>tar -czf</code> directly on <code>/var/lib/postgresql/data</code> while the database is running?" (Answer: non-atomic torn pages across data files and WAL — the restored cluster may fail to start or suffer silent corruption.)<br>
  <em>Common mistake:</em> Mentioning only nightly <code>pg_dump</code> (which violates RPO &le; 5 min) or forgetting that a compromised VPS can delete backups if it holds admin object-storage keys.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three scripts on your own machine (Node 22.13+, or add <code>--experimental-sqlite</code> on Node 22.5–22.12) and test real architecture trade-offs with numbers:</p>
  <ol>
    <li><strong>Measure the cost of slow queries on 1 VPS:</strong> run <code>node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> with default <code>W_DB_MS=45</code>, then re-run with <code>W_DB_MS=120 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code>. Compare how the safe QPS and estimated DAU of the <code>4 vCPU / 6 GB</code> VPS collapse when missing indexes slow DB queries down — and notice which bottleneck wins!</li>
    <li><strong>Simulate an on-box build OOM vs larger VPS:</strong> run <code>VPS_RAM_MB=8192 BUILD_ON_VPS=1 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> and check whether 8 GB RAM survives a <code>+2200 MB</code> build spike.</li>
    <li><strong>Tighten your SLO target:</strong> run <code>TARGET_SLO=99.95 node chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</code>. Look at how many percentage points of the monthly error budget a single 7-minute bad Dockerfile (<code>F2</code>) and a 45-minute host reboot (<code>F6</code>) consume now.</li>
    <li><strong>Run a bigger backup &amp; PITR drill:</strong> run <code>ROW_COUNT=10000 POST_BACKUP_WRITES=250 node chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</code>. Record the raw vs gzipped size, compression ratio, base restore time, and verify that PITR ends with <code>RPO dat duoc : 0 giao dich bi mat</code> and <code>10,250</code> restored rows.</li>
  </ol>
  <p><strong>Done when:</strong> you can state the exact safe QPS drop between <code>W_DB_MS=45</code> (<code>267 req/s</code>) and <code>W_DB_MS=120</code> (<code>100 req/s</code>), explain why a <code>99.95%</code> SLO fails on a single VPS during a 45-minute host reboot (<code>208.3%</code> of budget), and observe <code>PRAGMA integrity_check=ok</code> plus <code>0 giao dich bi mat</code> in your 10,000-row restore drill.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">VPS (Virtual Private Server)</span><span class="v">A dedicated slice of a physical server with fixed vCPU, RAM, and SSD where you control the OS and Docker stack.</span></div>
  <div class="kv"><span class="k">SPOF (Single Point of Failure)</span><span class="v">Any single component whose failure brings down the entire system because no independent backup path exists.</span></div>
  <div class="kv"><span class="k">Shared Fate</span><span class="v">When seemingly separate components (like Next.js, Express, and PostgreSQL containers) fail together because they share one host, OS, or SSD.</span></div>
  <div class="kv"><span class="k">Vertical Scaling (Scale Up)</span><span class="v">Upgrading one machine to more vCPU, RAM, and SSD — simple and code-free, but bounded by hardware limits and does not remove host SPOF.</span></div>
  <div class="kv"><span class="k">OOM Killer (Exit 137)</span><span class="v">Linux kernel mechanism that forcibly terminates (SIGKILL = 128 + 9) a process when the host runs out of memory.</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">The maximum age of data (e.g., 24 hours vs 5 minutes) a system can afford to lose in a disaster.</span></div>
  <div class="kv"><span class="k">RTO (Recovery Time Objective)</span><span class="v">The maximum elapsed time from disaster until the service is restored and serving users again.</span></div>
  <div class="kv"><span class="k">PITR (Point-in-Time Recovery)</span><span class="v">Restoring a base backup and replaying Write-Ahead Logs (WAL) up to the exact second before an accidental deletion or corruption.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Stage 1 (one VPS) is the right starting point, not an embarrassment:</strong> keeping nginx, Next.js, Express, PostgreSQL, and Redis on one 6 GB VPS gives sub-millisecond local hops and ~$20/month bills — while offloading media to Cloudflare R2 and Docker builds to a separate machine removes the worst RAM/SSD landmines early.</li>
  <li><strong>Know your resource ceilings with numbers:</strong> a clean <code>4 vCPU / 6 GB</code> VPS can serve hundreds of req/s (tens of thousands of DAU) as long as queries stay indexed and containers have <code>mem_limit</code> + log rotation; slow queries shrink that ceiling far faster than traffic growth does.</li>
  <li><strong>Separate avoidable ops failures from hard physical SPOFs:</strong> OOM Exit 137, disk full (<code>ENOSPC</code>), and broken deploys are fixed by process discipline on 1 VPS; only host hardware reboots (~10–60 min Shared Fate outage) require moving to multi-server stages.</li>
  <li><strong>Backup + tested restore is mandatory Step 0:</strong> replication copies accidental <code>DELETE</code>s immediately — only isolated, checksum-verified, off-box backups (3-2-1, bucket-scoped credentials + R2 Bucket Lock / S3 Object Lock immutability or external pull, regular restore drills, plus physical base backups + WAL/PITR when RPO must be minutes) prevent permanent data loss.</li>
  <li><strong>Graduate on measurable triggers, not hype:</strong> stay on Stage 1 until sustained CPU/I/O &gt; 70%, strict SLA requirements, working-set RAM growth, or deployment/team isolation justify paying 7&times;+ more.</li>
  <li><strong>Next step:</strong> once one of those 5 triggers fires, <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2 (Stage 2)</a> shows how to split PostgreSQL off the VPS, decide between Managed DB vs self-hosted, and push CDN + object storage further.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Backup and Restore</span><span class="lc-sub">Authoritative reference on SQL dumps (pg_dump), physical base backups, Continuous Archiving, and Point-in-Time Recovery (PITR).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Managing Risk &amp; Data Integrity</span><span class="lc-sub">Free official book covering error budgets, recovery drills, and why untested backups fail when you need them most.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">S3-compatible object storage with zero egress fees — ideal for offloading media and storing off-box Stage 1 backups.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Open-source architectural reference showing the step-by-step progression from a single server to distributed scale.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:sqlite, node:zlib, and node:crypto modules used in Demo 3's backup and PITR drill.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Giai đoạn 1 — Kiến trúc một VPS</span>
<h2>Giai đoạn 1: mọi thứ trên một VPS — một máy đi được bao xa, hỏng ở đâu, và vì sao sao lưu là bước bắt buộc đầu tiên</h2>
<p class="lead">Trước khi đụng tới bộ cân bằng tải (load balancer), bản sao đọc (read replica) hay Kubernetes, gần như mọi sản phẩm thật đều bắt đầu trên một <strong>VPS (Virtual Private Server — máy chủ ảo riêng)</strong> duy nhất. Chạy mọi thứ trên một máy KHÔNG phải là lỗi của người mới — đó là một quyết định kỹ thuật có chủ đích giúp độ trễ gọi nhau giữa các dịch vụ dưới 1 mili-giây và hoá đơn mỗi tháng chỉ quanh mức $10–$30. Trong bài này, bạn sẽ mổ xẻ kiến trúc đang chạy thật của <code>cuongthai.com</code>, tự tính ngân sách RAM/SSD và trần chịu tải QPS của một VPS bằng số liệu, lập ma trận Điểm hỏng đơn (SPOF — Single Point of Failure) đối chiếu với ngân sách lỗi, rồi tự tay chạy một quy trình sao lưu, kiểm tra mã băm SHA-256, bắt bản sao hỏng và diễn tập phục hồi về đúng thời điểm (PITR — Point-in-Time Recovery) trên <code>node:sqlite</code>.</p>

<p>Hãy hình dung Giai đoạn 1 như việc mở một <strong>quán ăn gia đình có một gian bếp, một bếp lửa và một quầy thu ngân</strong> nằm chung dưới một mái nhà. Mọi người gọi nhau nghe ngay không cần bộ đàm (mạng cầu nối nội bộ <code>bridge</code> của Docker trong cùng nhân Linux tốn chưa tới một phần nghìn giây), tiền thuê mặt bằng rất rẻ, và một người có thể kiểm tra cả quán trong hai phút. Mặt trái cũng rõ ràng không kém: chỉ cần nhảy cầu dao tổng hay bếp bị ngập nước là cả quán phải đóng cửa cùng lúc. Và trước khi mơ tới chuyện mở chi nhánh thứ hai (Giai đoạn 2 và 3), có một luật sinh tồn bắt buộc phải làm ngay từ ngày đầu: <strong>photo sổ công thức nấu ăn và sổ nợ rồi cất vào két ở một ngôi nhà khác</strong> — bởi cháy bếp thì ngày mai mua bếp mới được, nhưng cháy mất sổ sách là mất trắng cả sự nghiệp.</p>

<div class="callout ok"><p><strong>Chúng ta đang ở đâu trong Chương 2:</strong> Chương 1 đã trang bị cho bạn bốn thấu kính đo đạc — ước lượng năng lực (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a>), Định luật Little và nút thắt (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), mô hình chi phí (<a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>), cùng SLO và cùng chung số phận Shared Fate (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>). Bây giờ Chương 2 đem cả bốn thấu kính đó áp vào năm giai đoạn mở rộng ngoài đời thật — khởi đầu ngay tại <strong>Giai đoạn 1 (một VPS)</strong> để bạn biết bằng con số cụ thể <em>cách gia cố một máy chủ cho thật chắc</em> và <em>đúng những tín hiệu nào mới đáng để nâng lên Giai đoạn 2</em>.</p></div>

<h3>1. Mổ xẻ một kiến trúc Giai đoạn 1 đang chạy thật: cuongthai.com</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy lên VPS — 13.1 Compose trên VPS</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Luyện phỏng vấn IT — 7.3 System design cho junior</a>: bạn đã biết cách một tệp <code>docker-compose.yml</code> mô tả toàn bộ container trên một máy Linux và cách vẽ sơ đồ dự án cá nhân trên bảng trắng khi phỏng vấn. Ở bài này ta đi sâu hơn dưới góc nhìn <strong>người thiết kế hệ thống (system designer)</strong>: ngân sách RAM/SSD từng megabyte, vì sao hai phần nặng nhất (ảnh/video và dựng ảnh Docker) đã được tách khỏi VPS ngay từ Giai đoạn 1, và thứ gì vỡ trước khi tải tăng.</p></div>

<p>Trên sách giáo khoa cũ, mô hình "một máy chủ" nhét tất cả DNS, web server, ứng dụng, cơ sở dữ liệu và tệp ảnh/video vào chung một cái hộp. Ngoài đời thật, một kiến trúc Giai đoạn 1 khôn ngoan thời nay — như chính <code>cuongthai.com</code> đang chạy — giữ phần <strong>xử lý ứng dụng và cơ sở dữ liệu trên MỘT VPS (6 GB RAM)</strong>, nhưng ngay từ ngày đầu đã tách sẵn hai việc vừa nặng vừa cực rẻ để tách: <strong>lớp biên + kho ảnh/video</strong> (Cloudflare + Cloudflare R2) và <strong>việc dựng ảnh Docker (build image)</strong> (dựng ở máy nhà 12 nhân / 31 GB RAM, đẩy lên registry, còn VPS chỉ việc kéo ảnh về và tráo container).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp biên &amp; Media</span><span class="lz-v"><strong>Cloudflare (DNS + Reverse Proxy — máy chủ trung gian + TLS) &amp; Cloudflare R2 (lưu trữ đối tượng)</strong>: gánh kết nối HTTPS ở biên mạng, phát ảnh và video thẳng từ R2 với phí băng thông ra (egress) bằng 0 để tệp media nặng không bao giờ chạm đĩa hay card mạng của VPS.</span></div>
  <div class="lz-layer"><span class="lz-k">Reverse Proxy</span><span class="lz-v"><strong>nginx (nằm trên VPS)</strong>: nhận lưu lượng HTTPS từ Cloudflare, chặn kích thước body và đặt thời gian chờ (timeout), chia đường trang web vào Next.js và <code>/api/*</code> vào Express, đồng thời trả trang lỗi gọn gàng khi container khởi động lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Container ứng dụng</span><span class="lz-v"><strong>Next.js (giao diện SSR — render phía máy chủ) + Express &amp; TypeScript (API dùng Prisma)</strong>: chạy chung trong mạng nội bộ Docker Compose trên cùng VPS; gọi nhau qua cầu nối mạng cục bộ rất nhanh (&lt; 1 ms).</span></div>
  <div class="lz-layer"><span class="lz-k">Container dữ liệu</span><span class="lz-v"><strong>PostgreSQL + Redis</strong>: PostgreSQL là nguồn sự thật bền vững (gắn volume trên SSD của máy chủ); Redis giữ bộ đệm (cache), phiên đăng nhập (session) và bộ đếm giới hạn tần suất (rate limit). Cả hai chỉ nằm trong mạng riêng Docker — tuyệt đối không mở ra <code>0.0.0.0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">HĐH &amp; Phần cứng chung</span><span class="lz-v"><strong>Một nhân Linux, 6 GB RAM, một ổ SSD</strong>: mọi container phía trên cùng chia nhau một cụm nhân CPU, một bể RAM và cùng một ổ đĩa — đây là ranh giới <em>Shared Fate (cùng chung số phận)</em> kinh điển.</span></div>
  <div class="lz-layer"><span class="lz-k">Dựng ảnh ngoài máy</span><span class="lz-v"><strong>Máy nhà (12 nhân / 31 GB RAM) &rarr; Container Registry (kho chứa ảnh) &rarr; VPS kéo về (pull)</strong>: biên dịch Next.js/TypeScript và chạy chốt kiểm khởi động trước khi đẩy để VPS 6 GB không bao giờ phải gồng mình biên dịch mã trên production.</span></div>
</div>

<p>Hãy lần theo hai request thật đi song song để thấy vì sao kiểu Giai đoạn 1 lai này gánh được tải vượt xa vẻ ngoài khiêm tốn của nó:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đường A · API</span><span class="lz-t">Trình duyệt &rarr; Cloudflare &rarr; nginx</span><span class="lz-d">Sinh viên mở lịch phòng LabFlow hoặc bấm đặt chỗ. Cloudflare kết thúc mã hoá TLS ở biên và chuyển tiếp tới nginx trên VPS.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng nội bộ</span><span class="lz-t">nginx &rarr; Next.js / Express</span><span class="lz-d">nginx chuyển <code>/api/*</code> sang container Express qua DNS tên service (như <code>http://api:4000</code>) trên mạng cầu nối nội bộ <code>bridge</code> của Docker trong cùng nhân Linux (qua cặp <code>veth</code>, không phải <code>127.0.0.1</code> vì loopback mỗi container bị cô lập riêng). Không tốn độ trễ nhảy qua trung tâm dữ liệu khác.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng dữ liệu</span><span class="lz-t">Express &rarr; Redis &rarr; PostgreSQL</span><span class="lz-d">Express kiểm tra Redis trước; nếu trượt cache hoặc cần ghi dữ liệu thì gọi PostgreSQL qua connection pool (bể kết nối) của Prisma ngay trên cùng máy (&lt; 1 ms RTT).</span></div>
  <div class="lz-step"><span class="lz-k">Đường B · Media</span><span class="lz-t">Trình duyệt &rarr; Cloudflare &rarr; R2</span><span class="lz-d">Ảnh bìa bài học và video đi thẳng từ Cloudflare R2 về trình duyệt. CPU, RAM và ổ SSD của VPS không phải chạm tới một megabyte video nào.</span></div>
</div>

<div class="note-ct"><p><strong>Vì sao cuongthai.com bỏ hẳn việc build ảnh Docker trên VPS:</strong> thời gian đầu, việc build ảnh Next.js và backend ngay trên VPS 6 GB RAM đã gây ra hai sự cố thật trên production. Thứ nhất, build song song ăn cạn RAM khiến bộ diệt tiến trình hết bộ nhớ của Linux (<strong>OOM Killer — Out of Memory Killer</strong>) xả mã thoát <code>Exited (137)</code>, giết ngang tiến trình đang chạy. Thứ hai, bộ đệm build (build cache) của Docker từng phình tới <strong>7,6 GB</strong> trên ĐÚNG ổ đĩa chứa PostgreSQL — và ngày <strong>18/08/2026</strong>, một lần build Next.js làm đĩa trống tụt còn <strong>1,8 GB</strong>, chết giữa chừng với lỗi <code>no space left on device</code> (hết dung lượng đĩa). Đưa việc build sang máy nhà 12 nhân / 31 GB, thêm lịch dọn đĩa hằng tuần bằng GitHub Actions cron, và gắn cổng kiểm khói GET sau deploy (smoke-test — sau sự cố ngày <strong>02/07/2026</strong> khi bản build cũ thiếu route <code>/api/v1/gifs</code> trả 404) đã gia cố Giai đoạn 1 cực chắc mà không tốn thêm đồng tiền thuê máy thứ hai nào. (Bạn có thể xem kỹ cơ chế ở mức container tại <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy lên VPS — 8.5 Dựng bản trên cái máy ĐANG phục vụ khách</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">13.2 Registry và dựng ở máy khác</a>; phần mổ xẻ toàn bộ mã nguồn thực tế bạn sẽ học kỹ thêm ở khoá <a href="/courses/inside-cuongthai">Inside cuongthai.com</a> khi khoá mở đầy đủ.)</p></div>

<h4>Gia cố tệp Compose cho một VPS (cấu hình minh hoạ)</h4>
<p>Điểm khác biệt giữa một tệp <code>docker-compose.yml</code> đồ án mong manh và một tệp Giai đoạn 1 chịu đòn được trên production nằm ở bốn chi tiết: đặt trần RAM (<code>mem_limit</code>) để một container rò rỉ bộ nhớ không kéo chết PostgreSQL, giới hạn xoay vòng log JSON (log rotation) để log không ăn đầy đĩa SSD, khai báo <code>healthcheck</code> (kiểm tra sức khoẻ), và tuyệt đối không mở cổng PostgreSQL/Redis ra ngoài Internet:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Cấu hình minh hoạ docker-compose.yml đã gia cố cho 1 VPS 6 GB RAM</span>
<span class="tok-comment"># (Đoạn này không chạy trong bài — cần VPS Linux có Docker; ngân sách RAM &amp; đĩa được tính ở Demo 1 bên dưới.)</span>
services:
  nginx:
    image: nginx:1.27-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    mem_limit: 192m
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    networks: [internal]

  api:
    image: registry.example.com/labflow-api:sha-a1b2c3d
    restart: unless-stopped
    mem_limit: 1024m
    environment:
      NODE_ENV: production
      DATABASE_URL: "postgresql://app:secret@postgres:5432/labflow?connection_limit=12&amp;pool_timeout=5"
      REDIS_URL: "redis://redis:6379"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:4000/health').then(r=&gt;process.exit(r.ok?0:1)).catch(()=&gt;process.exit(1))"]
      interval: 15s
      timeout: 3s
      retries: 3
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "5"
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    networks: [internal]

  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    mem_limit: 2300m
    shm_size: 256m
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: labflow
    <span class="tok-comment"># QUAN TRỌNG: KHÔNG ghi "ports: 5432:5432" — chỉ gọi được trong mạng riêng Docker!</span>
    <span class="tok-comment"># Trên production, đọc POSTGRES_PASSWORD từ tệp .env bí mật thay vì viết cứng.</span>
    command: ["postgres", "-c", "shared_buffers=1536MB", "-c", "max_connections=40", "-c", "effective_cache_size=3GB"]
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d labflow"]
      interval: 10s
      timeout: 3s
      retries: 5
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "3"
    networks: [internal]

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    mem_limit: 640m
    <span class="tok-comment"># QUAN TRỌNG: KHÔNG mở cổng 6379 ra ngoài + đặt trần bộ nhớ maxmemory</span>
    command: ["redis-server", "--maxmemory", "512mb", "--maxmemory-policy", "allkeys-lru"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks: [internal]

networks:
  internal:
    driver: bridge

volumes:
  pg_data:</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi <code>ports: "5432:5432"</code> hoặc <code>"6379:6379"</code> trong Docker Compose rồi đinh ninh tường lửa <code>ufw</code> đã chặn hộ.</strong> Trên Linux, Docker ghi thẳng luật vào <code>iptables</code> (chuỗi <code>DOCKER</code>) chạy <em>TRƯỚC</em> luật của <code>ufw</code>. Chỉ một dòng <code>ports: ["5432:5432"]</code> là đủ để phơi toàn bộ PostgreSQL hoặc Redis không mật khẩu ra thẳng Internet dù lệnh <code>ufw status</code> trông rất kín! Hãy giữ CSDL thuần trong mạng nội bộ Docker (bỏ hẳn mục <code>ports:</code>) hoặc chỉ gắn vào <code>127.0.0.1:5432:5432</code> để nối qua đường hầm SSH khi cần quản trị. Xem thêm ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy lên VPS — 12.3 Chỉ mở đúng cổng</a>.</p></div>

<h3>2. Một máy đi được bao xa? (Ngân sách &amp; Trần chịu tải có con số)</h3>

<p>Lập trình viên mới thường rơi vào một trong hai thái cực ngược nhau. Một nhóm nhét mọi thứ lên VPS $5 không đặt giới hạn RAM hay xoay vòng log rồi sập ngay ngày ra mắt vì hết bộ nhớ. Nhóm còn lại xem hội thảo của các hãng lớn rồi dựng hẳn cụm Kubernetes 3 máy + Kafka + CSDL phân vùng cho một ứng dụng chỉ có 200 sinh viên — trả $300/tháng và dành 80% thời gian sửa tệp YAML thay vì làm tính năng.</p>

<p>Thiết kế hệ thống thay việc đoán mò bằng <strong>kế toán tài nguyên</strong>. Trên một VPS duy nhất, có bốn thùng chứa hữu hạn quyết định trần chịu tải của bạn: <strong>RAM</strong> (bao gồm cả OS Page Cache — bộ đệm trang của hệ điều hành giúp PostgreSQL đọc chỉ mục ngay trong RAM), <strong>dung lượng &amp; tốc độ đĩa SSD (IOPS)</strong> (dùng chung cho HĐH, ảnh Docker, log và WAL của PostgreSQL), <strong>số nhân CPU</strong> (chia nhau giữa Next.js/Express và PostgreSQL), và <strong>sức chứa bể kết nối CSDL</strong> (tính bằng Định luật Little ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>).</p>

<h4>Demo 1 — Bảng tính ngân sách RAM, SSD và Trần QPS/DAU của một VPS (chạy thật trên Node 22+)</h4>
<p>Chạy tệp <code>chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> (không cần cài gói ngoài). Mọi giả định đều được in rõ từng dòng và cho phép bạn đổi ngay qua biến môi trường (<code>VPS_RAM_MB</code>, <code>VPS_DISK_GB</code>, <code>PG_DATA_GB</code>, <code>W_DB_MS</code>, <code>BUILD_ON_VPS</code>) để tự tính cho VPS thật hoặc đồ án LabFlow của mình:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</span>
<span class="tok-comment">// Mô hình hoá ngân sách RAM, đĩa SSD và trần QPS/DAU theo Định luật Little trên một VPS.</span>
<span class="tok-comment">// Đổi giả định: W_DB_MS=120 VPS_RAM_MB=8192 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</span>

const VPS_RAM_MB = Number(process.env.VPS_RAM_MB ?? 6144);
const VPS_DISK_GB = Number(process.env.VPS_DISK_GB ?? 40);
const PG_DATA_GB = Number(process.env.PG_DATA_GB ?? 6);
const W_DB_MS = Number(process.env.W_DB_MS ?? 45);
const BUILD_ON_VPS = process.env.BUILD_ON_VPS === '1';

const ramItems = [
  { name: 'Linux kernel + systemd + Docker daemon', mb: 520, note: 'Co dinh cho HDH' },
  { name: 'nginx (reverse proxy + TLS)', mb: 80, note: 'Nhe, I/O event-driven' },
  { name: 'Next.js container (SSR + static)', mb: 750, note: 'Gioi han mem_limit ~1 GB' },
  { name: 'Express + Prisma API container', mb: 650, note: 'Node heap + Prisma engine' },
  { name: 'PostgreSQL (shared_buffers 1.5 GB + 20 conn)', mb: 1900, note: 'shared_buffers + work_mem + OS overhead' },
  { name: 'Redis (maxmemory 512 MB + overhead)', mb: 600, note: 'Cache + session + rate limit' },
  { name: 'OS Page Cache du phong (doc dia PG nhanh)', mb: 900, note: 'Giu chi muc nong trong RAM' },
];
<span class="tok-comment">// ... Phần B kiểm tra đĩa SSD khi phình +7,6 GB cache build Docker (sự cố thật cuongthai.com);</span>
<span class="tok-comment">// ... Phần C duyệt qua 4 cấu hình VPS áp Định luật Little ở ngưỡng an toàn 70%.</span>
<span class="tok-comment">// Mẫu 1 phần tử t trong mảng tiers (4 vCPU / 6 GB): chia 60% vCPU cho App (2,4 nhân) * 200 req/s/nhân * 70% = 336 req/s</span>
const t = { label: 'VPS hien tai (4 vCPU / 6 GB)', vcpu: 4, ramGb: 6, poolC: 12, appRpsPerCore: 200, monthlyUsd: 20 };
const REQ_PER_DAU_DAY = 50, PEAK_FACTOR = 5, SAFE_UTIL = 0.70, DB_TOUCH_RATIO = 0.70;
const wDbSec = W_DB_MS / 1000;
const appCores = t.vcpu * 0.6;
const cpuSafeRps = appCores * t.appRpsPerCore * SAFE_UTIL;
const dbSafeRps = ((SAFE_UTIL * t.poolC) / wDbSec) / DB_TOUCH_RATIO;
const safePeakQps = Math.min(cpuSafeRps, dbSafeRps);
const estDau = Math.floor((safePeakQps * 86400) / (REQ_PER_DAU_DAY * PEAK_FACTOR));</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định từ các giả định in ở đầu bảng; hãy đổi biến môi trường để kiểm chứng cấu hình của riêng bạn):</p>

<div class="out">=== DEMO 1: NGAN SACH TAI NGUYEN &amp; TRAN CHIU TAI CUA MOT VPS ===
Gia dinh VPS tham chieu: 6144 MB RAM (6.0 GB), 40 GB SSD, PG_DATA=6 GB, W_DB_MS=45 ms

--- PHAN A: PHAN BO RAM TREN MOT VPS 6 GB (GIA DINH THAM CHIEU) ---
Thanh phan                                     |    RAM (MB) | Ghi chu
-----------------------------------------------+-------------+-----------------------------------------
Linux kernel + systemd + Docker daemon         |         520 | Co dinh cho HDH
nginx (reverse proxy + TLS)                    |          80 | Nhe, I/O event-driven
Next.js container (SSR + static)               |         750 | Gioi han mem_limit ~1 GB
Express + Prisma API container                 |         650 | Node heap + Prisma engine
PostgreSQL (shared_buffers 1.5 GB + 20 conn)   |        1900 | shared_buffers + work_mem + OS overhead
Redis (maxmemory 512 MB + overhead)            |         600 | Cache + session + rate limit
OS Page Cache du phong (doc dia PG nhanh)      |         900 | Giu chi muc nong trong RAM
-----------------------------------------------+-------------+-----------------------------------------
Tong on dinh (steady-state)                    |        5400 | Con du (headroom): 744 MB (12.1%)
+ Build Docker TRUC TIEP tren VPS (+2200 MB)   |        7600 | VUOT 1456 MB -&gt; OOM KILLER (Exit 137)!
+ Build may nha, VPS chi pull &amp; trao (+320 MB) |        5720 | AN TOAN (con du 424 MB)

--- PHAN B: NGAN SACH DIA SSD &amp; KICH BAN DAY DIA (ENOSPC) ---
  - HDH Linux + goi he thong                  :   4.5 GB
  - Anh Docker (ban chay + 2 ban rollback)    :   4.2 GB
  - PostgreSQL du lieu + chi muc + WAL        :   8.4 GB
  - Log container (co max-size) + nginx log   :   2.0 GB
  - Temp + swapfile nho (2 GB)                :   3.0 GB
  =&gt; Dang dung on dinh : 22.1 GB / 40.0 GB (trong 17.9 GB = 44.8%)
  =&gt; Neu +7.6 GB cache build Docker (nhu su co that cuongthai.com) + 8.5 GB log/anh cu:
     Dia trong tut con : 1.8 GB -&gt; NGUY CO ENOSPC (PostgreSQL tu choi ghi / deploy chet)!

--- PHAN C: MOT MAY DI DUOC BAO XA? (CHIA TAI CHUNG 1 VPS, AN TOAN 70%) ---
Gia dinh: 50 API req/DAU/ngay, cao diem = 5x TB, 70% req cham DB (W_db = 45 ms), media tren R2.
Cau hinh VPS                 | Gia/th | Pool C | Tran DB rps | Tran CPU rps | QPS an toan | Uoc luong DAU | Nut that dau tien
-----------------------------+--------+--------+-------------+--------------+-------------+---------------+-------------------
VPS nho (2 vCPU / 4 GB)      | $  12  |      8 |         178 |          168 |         168 |        58,060 | CPU dung chung
VPS hien tai (4 vCPU / 6 GB) | $  20  |     12 |         267 |          336 |         267 |        92,159 | PG pool/I/O
Scale doc 1 (4 vCPU / 8 GB)  | $  28  |     16 |         356 |          336 |         336 |       116,121 | CPU dung chung
Scale doc 2 (8 vCPU / 16 GB) | $  55  |     28 |         622 |          672 |         622 |       215,040 | PG pool/I/O

Ket luan thuc chien: 1 VPS 4 vCPU / 6 GB duoc cau hinh sach (media R2 + build ngoai may) co the phuc vu
hang chuc nghin DAU (~92k DAU voi W_db=45 ms) voi chi phi ~$20/thang — TRUOC KHI dung tran CPU/DB,
thu ep ban roi Giai doan 1 thuong la YEU CAU SLO (khong chiu duoc 10-60p chet host) hoac tranh chap I/O voi PG.</div>

<p>Hãy đọc ba phần kết quả này bằng con mắt người thiết kế:</p>
<ul>
  <li><strong>Khoảng dư RAM (headroom) giải thích ngay lỗi OOM Exit 137:</strong> lúc chạy ổn định, VPS 6 GB dùng khoảng <code>5.400 MB</code> (còn dư <code>744 MB</code>). Kéo ảnh dựng sẵn về chỉ tăng tạm ~<code>320 MB</code> (rất an toàn!). Nhưng nếu biên dịch Next.js + TypeScript ngay trên VPS thì nhảy vọt thêm ~<code>2.200 MB</code>, vượt trần <code>6.144 MB</code> tới <code>1.456 MB</code> và đánh thức Linux OOM Killer (xem sâu ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy lên VPS — 8.1 Mã thoát 137</a>).</li>
  <li><strong>Một VPS được chỉnh sạch đi xa hơn rất nhiều so với lời đồn:</strong> ở đây <code>W_db = 45 ms</code> là <em>tổng thời gian giữ kết nối CSDL cho mỗi API request</em> gộp 2–3 truy vấn đọc/ghi kèm thời gian chờ <code>fsync</code> trên đĩa ảo hoá (chứ một câu <code>SELECT</code> trúng chỉ mục nằm trong RAM chỉ tốn vài mili-giây). Thử nhẩm nhanh với gói <code>4 vCPU / 6 GB</code> (<code>poolC = 12</code>): chia 60% vCPU cho App cho trần CPU là <code>4 &times; 0,6 &times; 200 &times; 0,70 = 336 req/s</code>; còn theo Định luật Little cho bể kết nối DB, <code>(0,70 &times; 12) / 0,045 = 186,7 DB-req/s</code> — chia cho tỷ lệ <code>70%</code> request chạm DB (30% trúng Redis/tĩnh) ra trần DB <strong><code>267 req/s</code></strong>. Lấy ngưỡng nhỏ hơn (<code>min(336, 267) = 267 req/s</code>) và quy đổi với <code>50 req/DAU/ngày</code>, hệ số cao điểm <code>5&times;</code> cho <code>(266,67 &times; 86.400) / (50 &times; 5) = 92.159 DAU</code> trên một VPS ~$20/tháng. Chỉ cần <strong>Mở rộng dọc (Vertical Scaling / Scale Up — nâng cấu hình chính máy đó)</strong> lên <code>8 vCPU / 16 GB</code> (~$55/tháng), thông lượng an toàn tăng hơn gấp đôi lên <strong>~622 req/giây</strong> mà không phải sửa một dòng mã ứng dụng nào — tuy nhiên nhớ mặt trái của Scale Up: nâng vCPU/RAM trên VPS bắt buộc tắt/khởi động lại máy ảo gây downtime vài phút và không thể tự co giãn tức thời theo đỉnh tải đột ngột. (Ngược lại, nếu thiếu chỉ mục khiến <code>W_db</code> phình lên <code>120 ms</code>, chính chiếc VPS <code>4 vCPU / 6 GB</code> đó tụt còn <code>100 req/giây</code> — chứng minh phải sửa truy vấn chậm <em>trước khi</em> mua thêm máy, khớp bài học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design — 8.2 Đo API của bạn</a>.)</li>
  <li><strong>Vì sao đến lúc nào đó bạn VẪN phải rời Giai đoạn 1:</strong> hãy nhìn bập bênh nút thắt giữa CPU và PG pool/I/O — và quan trọng hơn, mở rộng dọc <em>không bao giờ</em> xoá được Điểm hỏng đơn! Khi sản phẩm không thể chấp nhận 10–60 phút chết toàn trang do bảo trì máy chủ, hoặc PostgreSQL và Next.js giằng xé cùng một ổ SSD, đó mới là lúc lên đời.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu 1 — Bão hoà tài nguyên kéo dài (&gt; 70% CPU hoặc Disk I/O Wait)</div><div class="lz-nsub">Dù đã sửa truy vấn N+1 và thêm chỉ mục (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), CPU hoặc hàng đợi đĩa SSD vẫn vượt 70% vào giờ cao điểm và độ trễ PostgreSQL giật mạnh mỗi khi Next.js/API bận.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu 2 — Cam kết SLO chặt (&ge; 99,9%/tháng gắn với doanh thu/SLA)</div><div class="lz-nsub">Chỉ một lần máy chủ VPS khởi động lại 45 phút đã đốt 104% ngân sách lỗi tháng của mức 99,9% (43,2 phút). Khi mất kết nối gây mất tiền thật hoặc phạt hợp đồng, bạn buộc phải tách ứng dụng và CSDL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu 3 — Tập dữ liệu nóng (Working Set) vượt quá phần RAM được chia</div><div class="lz-nsub">Bảng và chỉ mục hay đọc của PostgreSQL phình lớn hơn phần RAM nhường được bên cạnh Next.js + Express + Redis, khiến CSDL liên tục phải đọc đĩa và độ trễ p99 trồi sụt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu 4 — Cần deploy không rớt request &amp; có job chạy nền nặng</div><div class="lz-nsub">Tráo một container duy nhất làm rớt nhẹ kết nối đang bay, hoặc worker xử lý PDF/video/AI ăn hết CPU làm nghẽn API người dùng đang bấm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu 5 — Quy mô đội ngũ &amp; yêu cầu cô lập bảo mật / tuân thủ</div><div class="lz-nsub">Nhiều lập trình viên deploy độc lập hoặc khách hàng doanh nghiệp yêu cầu CSDL managed nằm trong mạng riêng cô lập, tự động chuyển dự phòng (failover) và tách quyền kiểm toán.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhảy cóc sang Microservices và Kubernetes ngay ở Giai đoạn 1 ("Thiết kế để làm đẹp CV").</strong> Dựng 5 microservice + Kubernetes + RDS + NAT Gateway cho một đồ án trường (LabFlow 500 sinh viên) hay một SaaS mới mở làm hoá đơn đội lên 7&times;–10&times; (như bạn đã tính ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>), biến lời gọi hàm dưới 1 ms thành chuỗi gọi mạng chập chờn, và nhân gấp nhiều lần bề mặt hỏng hóc. Hãy ở yên trên một VPS Giai đoạn 1 sạch sẽ cho tới khi có ít nhất một trong 5 tín hiệu đo được ở trên nổ ra — rồi mới đi từng bước sang <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Giai đoạn 2</a>.</p></div>

<h3>3. Điểm hỏng đơn (SPOF): lập bản đồ những thứ thật sự hỏng trên một VPS</h3>

<p>Nói chung chung "một VPS là Điểm hỏng đơn (Single Point of Failure — SPOF)" thì đúng nhưng quá mờ nhạt để ra quyết định kỹ thuật. Không phải mọi cú hỏng trên một VPS đều nguy hiểm như nhau: một tiến trình Node.js văng lỗi hồi lại trong 5 giây; một Dockerfile sai tốn 7 phút; một lần máy chủ vật lý bảo trì tốn 45 phút; còn một cú chết ổ đĩa hay gõ nhầm <code>DROP TABLE</code> khi không có bản sao lưu ngoài máy sẽ kết liễu dự án vĩnh viễn.</p>

<p>Kỹ sư nhiều kinh nghiệm phân bậc SPOF theo ba thước đo: <strong>vùng ảnh hưởng (blast radius)</strong>, <strong>MTTR (Mean Time To Recovery — thời gian trung bình để khôi phục dịch vụ)</strong>, và <strong>RPO (Recovery Point Objective — lượng dữ liệu tối đa bị mất tính theo thời gian)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hồi trong vài giây</span><span class="lz-v"><strong>Một tiến trình đơn bị sập (crash)</strong> (lỗi chưa bắt được trong Express hay Next.js). Cờ <code>restart: unless-stopped</code> của Docker tự bật lại gần như tức thì; mất 0 giao dịch.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Tốn vài phút (lỗi vận hành tự gây ra)</span><span class="lz-v"><strong>Deploy hỏng, hai CI đua nhau, OOM 137, đĩa đầy (ENOSPC)</strong>. Điểm mấu chốt: toàn bộ bậc này <em>TRÁNH ĐƯỢC ngay trên 1 VPS</em> nhờ build ngoài máy, chốt kiểm khởi động ảnh, một script deploy tuần tự, smoke-test và cảnh báo đầy đĩa.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · SPOF vật lý cứng</span><span class="lz-v"><strong>Hỏng phần cứng máy chủ vật lý, hypervisor khởi động lại, mất điện/mạng trung tâm dữ liệu</strong>. Mọi container trên VPS dính Shared Fate (chết đồng loạt 100% trong 10–60+ phút). <em>Chỉ có</em> nâng lên Giai đoạn 2–3 mới gỡ được bậc này.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4 · Diệt vong (mất dữ liệu vĩnh viễn)</span><span class="lz-v"><strong>Hỏng ổ SSD, mã độc tống tiền (ransomware), hoặc gõ nhầm <code>DROP TABLE</code> / <code>DELETE</code> quên <code>WHERE</code></strong> trong khi bản sao lưu nằm chung ổ đĩa hoặc chưa bao giờ phục hồi thử. Máy chủ hỏng thì thuê máy mới trong 15 phút; dữ liệu khách mất là hết đường cứu.</span></div>
</div>

<h4>Demo 2 — Ma trận SPOF &amp; So sánh 3 cấp độ kiến trúc trên 12 tháng</h4>
<p>Chạy tệp <code>chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</code> để nhìn thẳng từng kịch bản hỏng đốt bao nhiêu phần trăm ngân sách lỗi <code>99,9%</code> (<code>43,20 phút/tháng</code>) và vì sao gia cố Giai đoạn 1 trước mang lại hiệu quả trên mỗi đô-la cao nhất trong toàn bộ system design:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</span>
<span class="tok-comment">// Lập ma trận 7 kịch bản hỏng trên 1 VPS theo ngân sách lỗi 30 ngày và so sánh 3 cấp độ trong 12 tháng.</span>
<span class="tok-comment">// Đổi SLO: TARGET_SLO=99.95 node chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</span>

const TARGET_SLO = Number(process.env.TARGET_SLO ?? 99.9);
const MONTH_MIN = 30 * 24 * 60; <span class="tok-comment">// 43.200 phút</span>
const BUDGET_MIN = MONTH_MIN * (1 - TARGET_SLO / 100);
<span class="tok-comment">// Phần A in bảng F1..F7 gồm MTTR, % ngân sách lỗi bị đốt, RPO và vùng ảnh hưởng.</span>
<span class="tok-comment">// Phần B so sánh Cấp 0 (VPS trần), Cấp 1 (VPS gia cố + backup ngoài máy), và Cấp 2 (Giai đoạn 2-3 Multi-AZ).</span></code></pre>

<div class="out">=== DEMO 2: MA TRAN DIEM HONG DON (SPOF) &amp; SO SANH 3 CAP DO GIAI DOAN 1 ===
SLO muc tieu: 99.9% -&gt; Ngan sach loi 30 ngay: 43.20 phut

--- PHAN A: MA TRAN 7 KICH BAN HONG TREN MOT VPS ---
Ma | Su co                                       | MTTR(p) | % Ngan sach | RPO                      | Vung anh huong
---+---------------------------------------------+---------+-------------+--------------------------+---------------------------------------
F1 | Express crash 1 lan (unhandled exception)   |     0.1 |        0.2% | 0 giao dich              | Chi API (Docker tu khoi dong lai)
F2 | Nham Dockerfile (Alpine/glibc - 18/08/2026) |     7.0 |       16.2% | 0 giao dich              | Toan bo API tra 502
F3 | OOM Killer (Exit 137) khi build tren VPS    |     2.5 |        5.8% | 0 (neu WAL lanh)         | PG hoac API bi giet bat ngo
F4 | Day dia SSD (ENOSPC, nhu moc 1.8 GB)        |    30.0 |       69.4% | 0 (nhung kich hoat 500)  | PG tu choi ghi, deploy chet giua chung
F5 | Cloudflare 524 (request &gt; 100-125s)         |     0.0 |        0.0% | 0 giao dich              | Chi route AI nang bi cat ket noi
F6 | Phan cung VPS chet / nha cung cap bao tri   |    45.0 |      104.2% | &lt;=24h (dump) / &lt;=5p WAL  | TOAN BO he thong (Shared Fate 100%)
F7 | DROP TABLE / dia hong + backup cung dia     |  VO HAN |     MAT HET | VO CUC (mat het!)        | MAT DU LIEU VINH VIEN (diet vong)

--- PHAN B: MO PHONG 12 THANG (SO SANH CHI PHI VS DO SAN SANG VS RUI RO MAT DU LIEU) ---
Kien truc                                            | Chi phi/th | Chet/nam | San sang/nam | Song sot mat dia? | RPO xau nhat
-----------------------------------------------------+------------+----------+--------------+-------------------+------------------------------
Cap 0: 1 VPS "tran" (build tai cho, backup cung dia) | $      20  |  209.0 p |     99.9602% | KHONG             | VO CUC (neu hong dia/xoa nham)
Cap 1: 1 VPS gia co (kieu cuongthai.com + backup R2) | $      22  |   97.0 p |     99.9815% | CO (RTO ~30-60p)  | 24 gio (dump) / 5 phut (WAL)
Cap 2: Giai doan 2-3 (2 App + Managed PG Multi-AZ)   | $     165  |   22.2 p |     99.9958% | CO (RTO ~2p)      | &lt;= 1 phut (PITR)

Nhan xet quan trong:
1. Tu Cap 0 -&gt; Cap 1 chi ton them ~$2/thang nhung cat &gt;53% thoi gian chet (209.0p -&gt; 97.0p/nam)
   va BIEN RUI RO MAT DU LIEU TU "VO CUC" THANH "CO THE PHUC HOI".
2. Cap 1 dat 99.9815%/nam (TB ~8.1p/thang) — van vuot ngan sach 43.2p trong THANG co host chet 45p,
   nhung du tot cho do an, MVP va san pham vua voi chi phi re hon 7.5x so voi Cap 2 ($22 vs $165/thang).</div>

<p>Hãy nhìn thật kỹ bảng đánh đổi ở Phần B — đó là minh chứng sắc nét nhất cho kỷ luật kỹ thuật ở Giai đoạn 1:</p>
<ul>
  <li>Đi từ <strong>Cấp 0 (1 VPS "trần")</strong> lên <strong>Cấp 1 (1 VPS gia cố + sao lưu ngoài máy)</strong> chỉ tốn thêm khoảng <strong>+$2/tháng</strong> (tiền lưu bản sao trên R2), cắt được hơn <strong>53% thời gian chết trong năm</strong> (<code>209 phút &rarr; 97 phút</code>), và quan trọng nhất là biến rủi ro <em>diệt vong</em> (mất sạch dữ liệu) thành một sự cố có trần thiệt hại rõ ràng và khôi phục được.</li>
  <li>Đi từ <strong>Cấp 1</strong> lên <strong>Cấp 2 (2 máy chủ ứng dụng + Managed PostgreSQL Multi-AZ)</strong> làm hoá đơn hạ tầng nhảy vọt <strong>7,5&times;</strong> (<code>$22 &rarr; $165/tháng</code>) để kéo thời gian chết từ ~<code>97 phút/năm</code> xuống ~<code>22 phút/năm</code> (nhớ bài học Shared Fate ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>: lỗi migration hay lỗi deploy vẫn có thể làm sập cả cụm Multi-AZ!). Khoản đầu tư đó rất xứng đáng khi một giờ sập web làm bạn mất nhiều hơn $150 — nhưng hoàn toàn lãng phí khi sản phẩm chưa tới tầm đó.</li>
</ul>

<div class="note-ct"><p><strong>Những SPOF từ quy trình deploy từng xảy ra thật trên cuongthai.com:</strong> ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình CI tự deploy khi push lên <code>main</code> đua nhau chạy cùng lúc trên VPS — lần đầu làm feed trả lỗi 500 vì schema CSDL đi sau ảnh mới, lần hai đua tạo lại container backend gây <code>Exited (137)</code> và để lại container mồ côi. Ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc) vẫn build xanh, đẩy xanh, tráo xanh rồi khởi động lại vô tận, khiến <strong>API chết 502 khoảng 7 phút</strong>. Hãy để ý: <em>KHÔNG</em> sự cố nào trong số đó do "chỉ có một VPS" gây ra — tất cả là lỗ hổng quy trình deploy, được giải quyết triệt để bằng một script deploy chạy tay tuần tự, chốt kiểm ảnh trước khi đẩy và smoke-test sau deploy. (Xem thêm ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability — 11.3 Đọc bốn sự cố THẬT của chính kho này</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy lên VPS — 8.4 ENOSPC, đĩa đầy</a>.)</p></div>

<h3>4. Sao lưu (Backup) là bước bắt buộc đầu tiên (RPO, RTO, 3-2-1 và PITR)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy lên VPS — 10.4 Bằng chứng DUY NHẤT là một cú phục hồi</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL — 15.1 Sao lưu logic bằng pg_dump</a>: bạn đã biết các cờ dòng lệnh chi tiết của <code>pg_dump</code>, <code>pg_restore</code> và mã hoá ngoài máy bằng <code>age</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7</a>). Ở đây ta nhìn sao lưu như một <strong>bản hợp đồng thiết kế hệ thống</strong>: chốt con số RPO và RTO, biết rõ bản dump CSDL bỏ sót thứ gì, chặn bản sao hỏng âm thầm, và chạy thật cơ chế phục hồi theo thời điểm (PITR).</p></div>

<p>Vì sao sao lưu phải là bước an toàn <strong>ĐẦU TIÊN</strong> — làm trước cả khi thuê máy chủ thứ hai hay dựng bản sao đọc? Bởi vì <strong>nhân bản (replication) KHÔNG cứu được bạn khỏi lỗi con người hay bug ứng dụng!</strong> Giả sử bạn đã có PostgreSQL chính (Primary) và một bản sao đọc thời gian thực (Streaming Read Replica — sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a>). Nếu ai đó lỡ tay chạy <code>DELETE FROM bookings;</code> quên mệnh đề <code>WHERE</code>, bản sao đọc sẽ ngoan ngoãn chép lệnh <code>DELETE</code> đó trong vài mili-giây — thế là <em>CẢ HAI</em> máy đều trống trơn! Chỉ có một <strong>bản sao lưu cô lập, nằm ngoài máy chủ chính</strong> mới kéo bạn ngược thời gian trở lại được.</p>

<p>Trong lịch sử ngành phần mềm, <strong>sự cố xoá nhầm CSDL production của GitLab (tháng 1/2017)</strong> (được chính GitLab công bố trong báo cáo postmortem chính thức) đã trở thành bài học nằm lòng cho mọi kỹ sư backend: một kỹ sư gõ nhầm lệnh xoá thư mục PostgreSQL trên máy chính, và đến lúc mang bản sao lưu ra cứu mới phát hiện nhiều cơ chế sao lưu đã âm thầm hỏng hoặc lệch phiên bản suốt nhiều tuần trước đó. Từ vụ ấy, cộng đồng SRE chốt thành luật sắt: <strong>một bản sao lưu chưa từng được phục hồi thử thì KHÔNG phải bản sao lưu — nó chỉ là một niềm hy vọng.</strong></p>

<p>Mọi tài liệu thiết kế Giai đoạn 1 đều phải trả lời bốn câu hỏi sao lưu bằng con số rõ ràng:</p>

<table>
  <thead>
    <tr>
      <th>Câu hỏi thiết kế</th>
      <th>Nghĩa đời thường</th>
      <th>Mức chuẩn Giai đoạn 1 (vd LabFlow / cuongthai.com)</th>
      <th>Bậc nâng cao (WAL / PITR)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>RPO</strong> (Recovery Point Objective — Mục tiêu điểm khôi phục)</td>
      <td>Chấp nhận mất tối đa bao nhiêu thời gian dữ liệu?</td>
      <td><code>24 giờ</code> (chạy <code>pg_dump -Fc</code> lúc 02:00 mỗi đêm) hoặc <code>6 giờ</code> (4 lần/ngày)</td>
      <td><code>1–5 phút</code> (lưu trữ liên tục nhật ký WAL lên R2/S3 bằng <code>pgBackRest</code> / <code>WAL-G</code>; xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>)</td>
    </tr>
    <tr>
      <td><strong>RTO</strong> (Recovery Time Objective — Mục tiêu thời gian khôi phục)</td>
      <td>Từ lúc gặp thảm hoạ tới lúc web sống lại tối đa bao lâu?</td>
      <td><code>30–60 phút</code> (thuê VPS mới, kéo ảnh Docker, phục hồi bản dump, đổi DNS)</td>
      <td><code>2–5 phút</code> (tự chuyển dự phòng Multi-AZ trên Managed DB ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>)</td>
    </tr>
    <tr>
      <td><strong>Quy tắc 3-2-1</strong></td>
      <td>3 bản, 2 loại phương tiện, 1 bản nằm khác nơi</td>
      <td>1 bản chạy trên SSD VPS + 1 bản nén mã hoá trên R2/S3 (KHÁC nhà cung cấp VPS!) + 1 bản lưu lạnh/máy khác</td>
      <td>Bật <strong>R2 Bucket Lock</strong> / <strong>S3 Object Lock</strong> (cấu hình từ tài khoản quản trị riêng, VPS không giữ admin token) hoặc cho máy ngoài chủ động kéo bản sao về để VPS bị chiếm quyền cũng không xoá hay ghi đè được lịch sử</td>
    </tr>
    <tr>
      <td><strong>Thứ <code>pg_dump</code> KHÔNG chứa</strong></td>
      <td>Mọi thứ sống ngoài các bảng PostgreSQL</td>
      <td>Tệp bí mật <code>.env</code>, cấu hình <code>nginx</code>, bản ghi DNS/TLS, tệp Docker Compose, tệp upload cục bộ (nếu có)</td>
      <td>Cấu hình lưu trong Git, bí mật giữ trong kho mật khẩu (vault), ảnh/video trên R2 được bảo vệ bằng <strong>R2 Bucket Lock</strong> (giữ đối tượng theo thời hạn retention chống xoá/ghi đè) hoặc đồng bộ sang bucket dự phòng (chỉ dùng Object Versioning nếu đặt trên AWS S3)</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chụp ảnh nhất quán</span><span class="lz-d">Dùng <code>pg_dump -Fc</code> hoặc <code>VACUUM INTO</code> (SQLite) — tuyệt đối không dùng lệnh <code>cp</code> chép thẳng tệp CSDL đang chạy vì dễ sinh trang dữ liệu rách (torn page).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nén, băm &amp; mã hoá</span><span class="lz-d">Nén tệp, tính mã băm <code>SHA-256</code> kèm tệp manifest (ghi số dòng &amp; tổng kiểm chứng), và mã hoá trước khi rời khỏi máy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đẩy ra ngoài máy (khoá bất biến)</span><span class="lz-d">Trên R2, đẩy bằng token <code>Object Read &amp; Write</code> giới hạn đúng bucket sao lưu kết hợp bật <strong>R2 Bucket Lock</strong> từ tài khoản quản trị riêng (VPS không giữ admin token) để chặn cả xoá lẫn ghi đè trong thời hạn giữ — hoặc cho máy ngoài chủ động kéo bản sao về. (Nếu dùng AWS S3, IAM chỉ <code>s3:PutObject</code> vẫn cần kèm S3 Object Lock/Versioning + tên tệp gắn timestamp duy nhất.)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Diễn tập phục hồi tự động</span><span class="lz-d">Hằng tuần/tháng: tải về một container tạm, kiểm SHA-256, bung dữ liệu, chạy truy vấn kiểm toàn vẹn &amp; đếm dòng, và ghi lại RTO thực tế.</span></div>
</div>

<h4>Demo 3 — Tự tay dựng quy trình Sao lưu, Bắt bản hỏng, Phục hồi có bấm giờ &amp; Mini-PITR trên <code>node:sqlite</code></h4>
<p>Chạy tệp <code>chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</code> trên Node 22.13+ (bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>; không cần cài gói ngoài). Chương trình tạo một CSDL LabFlow thật gồm 2.500 lượt đặt phòng trong thư mục tạm, chụp ảnh nguyên tử bằng <code>VACUUM INTO</code>, nén gzip và tính SHA-256 sang thư mục "ngoài máy", ghi tiếp 40 lượt đặt phòng sau mốc sao lưu kèm một lệnh xoá nhầm <code>DELETE ALL</code> vào nhật ký WAL giả lập, cố tình làm hỏng 1 byte để kiểm tra bẫy bắt lỗi, xoá sạch thư mục CSDL chính (<code>rm -rf</code>), bấm giờ phục hồi kèm <code>PRAGMA integrity_check</code>, rồi phát lại WAL dừng đúng <em>1 bước trước thảm hoạ</em> (0 đơn bị mất!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</span>
<span class="tok-comment">// Sao lưu thật trên node:sqlite (VACUUM INTO), nén gzip + SHA-256, bẫy hỏng 1 byte, bấm giờ phục hồi và mini-PITR.</span>
import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Bước 2: Chụp ảnh nhất quán nguyên tử (an toàn khi DB đang chạy, khác với chép tệp thô)</span>
db.exec(&#96;VACUUM INTO '&#36;{snapRawPath.replace(/'/g, "''")}'&#96;);
const rawBytes = fs.readFileSync(snapRawPath);
const gzBytes = zlib.gzipSync(rawBytes, { level: 6 });
fs.writeFileSync(backupFilePath, gzBytes);
const backupSha256 = sha256File(backupFilePath);

<span class="tok-comment">// Bước 4: Lật bit đúng 1 byte giữa file nén -&gt; SHA-256 và gzip CRC bắt ngay lập tức</span>
const mutated = Buffer.from(gzBytes);
mutated[Math.floor(mutated.length / 2)] ^= 0xff;

<span class="tok-comment">// Bước 5-6: rm -rf liveDir -&gt; kiểm SHA-256 -&gt; gunzip -&gt; PRAGMA integrity_check -&gt; phát lại WAL tới trước disasterSeq</span>
for (const line of walLines) {
  const ev = JSON.parse(line);
  if (ev.created_seq &gt;= disasterSeq) { stoppedAt = ev.op; break; }
  if (ev.op === 'INSERT_BOOKING') replayInsert.run(ev.room_code, ev.student_id, ev.slot_hour, ev.fee_vnd, ev.created_seq);
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian mili-giây trên máy bạn sẽ khác nhẹ; lưu ý SQLite dùng <code>VACUUM INTO</code> + nhật ký JSONL để minh hoạ nguyên lý tương đương sao lưu nền vật lý bằng <code>pg_basebackup</code> / <code>pgBackRest</code> + WAL archiving của PostgreSQL; riêng <code>pg_dump</code> là sao lưu logic không giữ bố cục trang vật lý 8 KB và LSN nên chỉ khôi phục đúng mốc chụp logic chứ không thể ghép phát lại WAL để làm PITR):</p>

<div class="out">=== DEMO 3: SAO LUU NHAT QUAN, BAT BAN HONG &amp; DIEN TAP PHUC HOI (NODE:SQLITE) ===
Tham so: ROW_COUNT=2500, POST_BACKUP_WRITES=40

[1] Khoi tao CSDL production: 2500 dat phong, tong phi=68,750,000 VND
[2] Sao luu ngoai may (Base Backup):
    - Co goc: 136.0 KB -&gt; Nen gzip: 32.2 KB (ty le 4.23x)
    - Thoi gian tao + nen + bam: 4.6 ms
    - SHA-256 (16 ky tu dau)   : 5706affeb74cd4bb...

[3] Sau moc backup, he thong nhan them 40 don dat phong moi (tong=2540, phi=69,950,000 VND).
    -&gt; Neu chi co Base Backup 02:00 sang: cua so RPO = 40 giao dich bi mat.
    -&gt; Co luu tru WAL ngoai may (tuong duong PostgreSQL WAL archiving): giu duoc tung lenh cho toi truoc seq=2541.

[4] Kiem chung phat hien "Ban sao luu noi doi" (lat bit 1 byte):
    - SHA-256 khop manifest? KHONG -&gt; CHAN NGAY!
    - Giai nen gzip thanh cong? KHONG (loi CRC/inflate)

[5] THAM HOA: Da xoa sach thu muc CSDL chinh (vps-live-pg-data ton tai? KHONG).
    -&gt; Phuc hoi Base Backup xong trong 1.9 ms (PRAGMA integrity_check=ok)
    -&gt; Khop manifest (2500 dong, 68,750,000 VND)? DAT
    -&gt; RPO neu dung tai Base Backup: mat 40 giao dich.

[6] Choi lai WAL (Mo phong PITR - Point-in-Time Recovery):
    - Da phat lai 40 giao dich, dung dung truoc su kien: ACCIDENTAL_DELETE_ALL (seq=2541)
    - Ket qua sau PITR: 2540 dong, tong phi=69,950,000 VND (thoi gian 1.0 ms)
    - RPO dat duoc    : 0 giao dich bi mat | Tong RTO demo: 2.9 ms</div>

<h4>Khung script sao lưu PostgreSQL ra ngoài máy trên VPS thật (bash minh hoạ)</h4>
<p>Trên một VPS thật đang chạy PostgreSQL trong Docker, đúng bốn bước trên trông như sau (đoạn này không chạy trong bài — cần VPS có Docker &amp; PostgreSQL; hành vi tương đương với nén, băm SHA-256, bắt bản sao hỏng và diễn tập phục hồi đã chạy thật ở Demo 3 phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># scripts/backup-pg-to-r2.sh — Khung sao lưu PostgreSQL ngoài máy + kiểm chứng cho Giai đoạn 1</span>
<span class="tok-comment"># (Đoạn này không chạy trong bài — cần VPS có Docker &amp; PostgreSQL; luồng tương đương đã chạy ở Demo 3.)</span>
set -euo pipefail

STAMP=$(date -u +%Y%m%dT%H%M%SZ)
OUT="/tmp/labflow-$STAMP.dump"
<span class="tok-comment"># Luôn dọn tệp tạm kể cả khi pg_dump, age hay upload lỗi giữa chừng (tránh đầy SSD VPS)</span>
trap 'rm -f "$OUT" "$OUT.sha256" "$OUT.age" "$OUT.age.sha256"' EXIT

<span class="tok-comment"># 1. Chụp ảnh logic nhất quán bằng định dạng nén tuỳ chỉnh (-Fc) qua tên service của Compose</span>
docker compose exec -T postgres pg_dump -U app -d labflow -Fc --no-owner --no-acl &gt; "$OUT"

<span class="tok-comment"># 2. Kiểm cấu trúc tệp dump và tính mã băm SHA-256 trước khi mã hoá</span>
sha256sum "$OUT" &gt; "$OUT.sha256"
pg_restore --list "$OUT" &gt; /dev/null

<span class="tok-comment"># 3. Mã hoá, băm bản đã mã hoá (để Bước 4 kiểm SHA-256 trước giải mã) &amp; đẩy lên bucket R2</span>
<span class="tok-comment"># Trên R2: dùng token Object Read &amp; Write giới hạn ĐÚNG bucket sao lưu + bật R2 Bucket Lock</span>
<span class="tok-comment"># từ tài khoản quản trị riêng (VPS không giữ admin token) để chặn cả xoá lẫn ghi đè.</span>
<span class="tok-comment"># (Trên AWS S3, IAM chỉ s3:PutObject vẫn cần kèm S3 Object Lock/Versioning + tên tệp gắn timestamp duy nhất.)</span>
age -r "$BACKUP_AGE_PUBKEY" -o "$OUT.age" "$OUT"
sha256sum "$OUT.age" &gt; "$OUT.age.sha256"
aws s3 cp "$OUT.age" "s3://labflow-backups-prod/pg/" --endpoint-url "$R2_ENDPOINT"
aws s3 cp "$OUT.age.sha256" "s3://labflow-backups-prod/pg/" --endpoint-url "$R2_ENDPOINT"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cất bản sao lưu trong <code>/var/backups</code> ngay trên CÙNG ổ đĩa VPS, hoặc để kho sao lưu ngoài máy có thể bị xoá/ghi đè khi VPS bị chiếm quyền.</strong> Hai thảm hoạ trực chờ sẵn: thứ nhất, khi ổ đĩa VPS hỏng (hoặc đầy — nhớ mốc trống <code>1,8 GB</code> trên <code>cuongthai.com</code>!), bản sao lưu chết chung ngay cạnh PostgreSQL. Thứ hai, token S3 của Cloudflare R2 chỉ phân quyền mức bucket (<code>Object Read Only</code> hoặc <code>Object Read &amp; Write</code>, luôn kèm quyền xoá chứ không tách lẻ được chỉ <code>PutObject</code>), và ngay cả trên AWS S3 quyền <code>s3:PutObject</code> đơn lẻ vẫn cho phép kẻ tấn công ghi đè tệp 0 byte lên key cũ nếu không khoá bất biến. Trên R2, hãy dùng token <code>Object Read &amp; Write</code> giới hạn đúng bucket sao lưu kết hợp bật <strong>R2 Bucket Lock</strong> từ tài khoản quản trị riêng (VPS không giữ admin token) để chặn cả xoá lẫn ghi đè trong thời hạn giữ, hoặc cho một máy ngoài chủ động kéo bản sao về qua SSH; nếu dùng AWS S3, hãy kết hợp IAM chỉ <code>s3:PutObject</code> với <strong>S3 Object Lock / Versioning</strong> và tên tệp gắn timestamp duy nhất.</p></div>

<h3>5. Nếu… thì sao? Và góc kẻ xấu trên một VPS</h3>

<p>Trước khi chốt kiến trúc Giai đoạn 1, hãy thử kiểm tra độ bền bằng ba câu hỏi "nếu… thì sao" và bốn đòn tấn công hay gặp nhất nhắm vào web chạy một VPS:</p>

<ul>
  <li><strong>Nếu ngày mai lượng truy cập tăng đột biến 10&times; (ví dụ sáng mở đăng ký phòng lab LabFlow hay một bài viết lên xu hướng)?</strong> Trên 1 VPS, Cloudflare giữ phần tĩnh và R2 gánh toàn bộ ảnh/video, nên nút thắt sẽ rơi vào <code>Express + PostgreSQL</code>. Tuyến phòng thủ đầu tiên chưa cần thuê máy mới: bật bộ đệm Redis cho các endpoint đọc nóng, đặt <code>pool_timeout</code> + <code>statement_timeout</code> rõ ràng, bật giới hạn tần suất / bỏ bớt tải ở Cloudflare, và đẩy việc chậm sang hàng đợi. Nếu sau khi tối ưu mà tải bền vững vẫn vượt 70%, hãy mở rộng dọc (nâng gói VPS trong 10 phút) để mua thời gian chuyển sang <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Giai đoạn 2</a>.</li>
  <li><strong>Nếu một thành viên chạy test ở máy cá nhân nhưng quên đổi khoá R2/SMTP thật?</strong> Chuyện này đã xảy ra thật trên <code>cuongthai.com</code> ngày <strong>10/10/2026</strong>: lượt chạy dev/test đẩy 98 tệp rác lên thẳng bucket R2 production và gửi email báo cáo thật ra ngoài khiến hàng chục thư bị trả về địa chỉ giả. Cách phòng: viết chốt "hộp cát" (sandbox guard) tự động chuyển kho lưu trữ và email sang bản giả cục bộ bất cứ khi nào <code>NODE_ENV !== 'production'</code>.</li>
  <li><strong>Nếu một endpoint AI hoặc xuất báo cáo chạy mất 150 giây?</strong> Cloudflare cắt kết nối HTTP đi qua proxy sau khoảng <strong>100–125 giây</strong> với mã lỗi <code>524</code> (đo thật trên <code>cuongthai.com</code>). Tuyệt đối không giữ một request HTTP chờ việc dài — hãy trả dữ liệu dần theo luồng (stream SSE) hoặc chạy nền rồi cho trình duyệt hỏi trạng thái.</li>
</ul>

<p><strong>Góc kẻ xấu (hacker phá hệ thống Giai đoạn 1 trên một VPS bằng cách nào?):</strong></p>
<ol>
  <li><strong>Quét cổng CSDL Docker bị mở (lách tường lửa <code>ufw</code>):</strong> các máy quét tự động rà liên tục mọi dải IP cloud để tìm cổng <code>5432</code> (PostgreSQL) và <code>6379</code> (Redis) mở trần. Một Redis không mật khẩu mở ở <code>0.0.0.0:6379</code> có thể bị chiếm chỉ sau vài phút để chèn khoá SSH hoặc chạy đào tiền ảo. <em>Cách phòng:</em> không bao giờ mở cổng DB/Redis trong Compose; tự kiểm từ bên ngoài bằng <code>ss -tulpn</code> và quét cổng.</li>
  <li><strong>Đi vòng qua Cloudflare bằng IP gốc (mở cổng <code>80</code>/<code>443</code> cho <code>0.0.0.0/0</code>):</strong> mở công khai <code>80:80</code> và <code>443:443</code> cho toàn Internet khiến kẻ tấn công có thể dò IP gốc của VPS (qua lịch sử DNS/chứng chỉ TLS) rồi bắn thẳng vào <code>nginx</code>, đi vòng qua toàn bộ CDN, WAF và rate limit của Cloudflare. <em>Cách phòng:</em> khoá tường lửa cổng 80/443 chỉ nhận dải IP Cloudflare kèm Authenticated Origin Pulls (mTLS), hoặc dùng Cloudflare Tunnel để bỏ hẳn cổng mở công khai.</li>
  <li><strong>Tấn công làm đầy đĩa (Disk-fill DoS kích hoạt <code>ENOSPC</code>):</strong> nếu API ghi toàn bộ request body vào log mỗi lần lỗi 400 mà không giới hạn cỡ log, hoặc cho phép tải tệp 50 MB vào <code>/tmp</code> trước khi kiểm đăng nhập, kẻ xấu có thể làm đầy ổ SSD 40 GB chỉ trong vài phút — kéo PostgreSQL chết theo cả trang web. <em>Cách phòng:</em> đặt <code>client_max_body_size</code> ở nginx, cho tải media thẳng lên R2 bằng presigned URL, đặt <code>max-size</code> + <code>max-file</code> cho Docker log, và đặt cảnh báo đĩa ở mức 75%/85%.</li>
  <li><strong>Phá sạch bản sao lưu khi tống tiền (Ransomware):</strong> kẻ tấn công khi chiếm được VPS sẽ lục ngay tệp <code>.env</code> và cron script để tìm khoá S3/R2 nhằm xoá hoặc ghi đè bản sao lưu trước khi mã hoá PostgreSQL. <em>Cách phòng:</em> trên R2 dùng token <code>Object Read &amp; Write</code> giới hạn đúng bucket sao lưu kết hợp bật <strong>R2 Bucket Lock</strong> từ tài khoản quản trị riêng (VPS không giữ admin token) để chặn cả xoá lẫn ghi đè trong thời hạn giữ, hoặc cho máy ngoài chủ động kéo bản sao về; trên AWS S3 kết hợp IAM chỉ <code>s3:PutObject</code> với <strong>S3 Object Lock / Versioning</strong> và tên tệp gắn timestamp duy nhất.</li>
</ol>

<h3>6. Ở công ty làm thế nào</h3>

<p>Ngay cả trong các công ty công nghệ lớn hay công ty outsourcing như FPT Software, các công cụ nội bộ, sản phẩm thí điểm (pilot) và cổng B2B giai đoạn đầu vẫn thường xuyên chạy Giai đoạn 1 trên một máy chủ — điểm khác biệt là họ bọc quanh máy chủ đó những rào chắn vận hành rất chặt:</p>

<ul>
  <li><strong>Viết một bản ADR 1 trang cho Giai đoạn 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>):</strong> ghi rõ <em>vì sao</em> đội chọn chạy một VPS ở thời điểm này (ngân sách, quy mô đội, SLO mục tiêu 99,5%–99,9%) và chốt trước các ngưỡng định lượng (ví dụ QPS cao điểm &gt; 200, CSDL &gt; 50 GB, hoặc hợp đồng khách hàng đòi SLA 99,95%) sẽ kích hoạt việc chuyển lên Giai đoạn 2. Làm vậy dứt điểm ngay các cuộc tranh luận cảm tính trong phòng họp.</li>
  <li><strong>Checklist nghiệm thu Giai đoạn 1 trước khi ra mắt:</strong> (1) có lịch sao lưu ngoài máy đã mã hoá hằng đêm + một lần diễn tập phục hồi đã bấm giờ và chụp log kết quả; (2) mọi container đều có <code>mem_limit</code> và giới hạn cỡ log; (3) không mở cổng CSDL/Redis ra Internet; (4) có bộ thăm dò uptime từ bên ngoài (gọi thẳng route HTTP thật, không chỉ ping) + cảnh báo đĩa &gt; 80% — bộ giám sát và cảnh báo <em>bắt buộc</em> phải đặt ngoài VPS, bởi nếu đặt chung trên chính VPS đó thì khi máy chủ sập hoặc đầy đĩa (<code>ENOSPC</code>), cảnh báo cũng chết chung (Shared Fate) khiến bạn không hề biết web đang sập; (5) giữ sẵn thẻ ảnh Docker bản cũ để lùi bản (rollback) trong một lệnh.</li>
  <li><strong>Diễn tập phục hồi (Restore Drill) hằng tháng hoặc hằng quý:</strong> đội tạo một ticket lặp định kỳ để kéo bản sao lưu production mới nhất về một CSDL staging tạm, chạy script kiểm số dòng/tổng tiền và ghi nhận RTO thực tế. Đến ngày có sự cố thật lúc 2 giờ sáng, không ai phải ngồi đọc <code>pg_restore --help</code> lần đầu tiên. (Quy trình sổ tay ứng phó runbook và postmortem đầy đủ bạn sẽ học sâu hơn ở khoá <a href="/courses/incident-response">Ứng phó sự cố &amp; SRE On-call</a> khi khoá mở đầy đủ.)</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] "Em dẫn anh đi qua kiến trúc dự án em đang chạy trên một VPS. Chuyện gì xảy ra nếu máy chủ đó khởi động lại?"</strong><br>
  <em>Câu trả lời mẫu:</em> Vừa nói vừa lần theo một request API và một request media từ đầu đến cuối (Cloudflare &rarr; nginx &rarr; Next.js / Express &rarr; Redis / PostgreSQL trong mạng riêng Docker; ảnh/video đi thẳng từ R2). Trung thực nhận diện điểm yếu: VPS khởi động lại thì toàn bộ trang web gián đoạn (Shared Fate), Docker với <code>restart: unless-stopped</code> tự dựng lại các container khi HĐH lên, còn bản sao lưu ngoài máy bảo vệ dữ liệu nếu hỏng ổ đĩa.<br>
  <em>Câu đào sâu "vì sao":</em> "Vì sao em dựng ảnh Docker ở máy khác rồi mới đẩy lên VPS thay vì chạy <code>docker compose up --build</code> ngay trên production?" (Đáp: build trên VPS làm RAM vọt trần gây OOM Exit 137 và phình bộ đệm build trên cùng đĩa PostgreSQL.)<br>
  <em>Lỗi hay gặp:</em> Chỉ đọc tên công nghệ ("em dùng Docker, Redis, Postgres") mà không lần theo đường đi request và không dám thừa nhận SPOF.</li>

  <li><strong>[Junior / 1–2 năm] "Startup của mình đang có 5.000 DAU trên một VPS 4 vCPU / 8 GB. Một đồng nghiệp đề xuất sprint tới chuyển hết sang Kubernetes và tách 6 microservice. Em phản hồi thế nào?"</strong><br>
  <em>Câu trả lời mẫu:</em> Xin con số trước. Với mẫu web thông thường (50 req/DAU/ngày, cao điểm 5&times;), 5.000 DAU chỉ tầm ~15 req/giây lúc cao điểm — chưa tới 10% sức chịu của một VPS được gia cố tốt. Chuyển sang Kubernetes lúc này làm chi phí và công sức vận hành tăng 7&times;+ mà không giải quyết nút thắt thật nào. Đề xuất gia cố Giai đoạn 1 trước (backup ngoài máy + diễn tập restore, tối ưu chỉ mục, giám sát, R2 cho media) và thống nhất trước các ngưỡng đo được (CPU/I/O &gt; 70% kéo dài, SLA chặt, hoặc đội mở rộng) để bước lên Giai đoạn 2 (tách CSDL managed) trước — chứ không nhảy thẳng lên microservice.<br>
  <em>Câu đào sâu "vì sao":</em> "Khi tải thật sự tăng, thành phần ĐẦU TIÊN em sẽ tách khỏi VPS đó là gì và vì sao?" (Đáp: tệp tĩnh/media ra CDN + R2 trước, tiếp theo là tách cơ sở dữ liệu — sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>.)<br>
  <em>Lỗi hay gặp:</em> Hùa theo rằng "Kubernetes là chuẩn công nghiệp nên phải dùng" hoặc phản đối chỉ bằng cảm tính mà không đưa nổi phép tính QPS và chi phí.</li>

  <li><strong>[Mid / 2–3 năm] "Bên anh đã dựng thêm một bản sao đọc PostgreSQL (Streaming Read Replica) ở máy thứ hai rồi. Vậy có cần chạy sao lưu hằng đêm nữa không?"</strong><br>
  <em>Câu trả lời mẫu:</em> Bắt buộc vẫn phải có! Nhân bản (replication) chỉ bảo vệ bạn trước <em>lỗi sẵn sàng phần cứng</em> (máy chính chết), KHÔNG bảo vệ trước <em>lỗi logic hay gõ nhầm của con người</em>. Một lệnh <code>DELETE</code> quên <code>WHERE</code> hoặc migration lỗi sẽ được nhân bản sang máy phụ trong vài mili-giây và phá sạch cả hai nơi. Chỉ có bản sao lưu cô lập (kèm lưu trữ WAL cho PITR) mới là cỗ máy thời gian đưa bạn quay lại đúng một giây trước khi lỗi xảy ra.<br>
  <em>Câu đào sâu "vì sao":</em> "Làm sao em chứng minh bản sao lưu dùng được thật mà không đụng vào production?" (Đáp: tự động định kỳ kéo bản sao về container tạm, kiểm SHA-256, phục hồi, chạy truy vấn kiểm toàn vẹn/số dòng và ghi nhận RTO thực tế.)<br>
  <em>Lỗi hay gặp:</em> Đánh đồng Tính sẵn sàng cao (High Availability — replica) với Khôi phục sau thảm hoạ (Disaster Recovery — backup bất biến).</li>

  <li><strong>[Senior / 3+ năm] "Thiết kế chiến lược sao lưu cho một SaaS chạy trên một VPS giữ dữ liệu đặt chỗ/tài chính với yêu cầu RPO &le; 5 phút và chống được mã độc tống tiền (ransomware)."</strong><br>
  <em>Câu trả lời mẫu:</em> Kết hợp sao lưu nền vật lý định kỳ (<code>pg_basebackup</code> / <code>pgBackRest</code>) với lưu trữ WAL liên tục (mỗi 1–5 phút hoặc mỗi đoạn 16 MB) đẩy sang kho đối tượng khác nhà cung cấp (R2/S3). Mã hoá phía client (<code>age</code>/KMS). Trên R2, dùng token <code>Object Read &amp; Write</code> giới hạn đúng bucket sao lưu kết hợp bật <strong>R2 Bucket Lock</strong> từ tài khoản quản trị riêng (VPS không giữ admin token) để kể cả khi VPS bị chiếm quyền root cũng không xoá hay ghi đè được tệp trong thời hạn giữ — hoặc cho máy ngoài chủ động kéo bản sao về; trên AWS S3, kết hợp IAM chỉ <code>s3:PutObject</code> với <strong>S3 Object Lock / Versioning</strong> và tên tệp gắn timestamp duy nhất (vì <code>PutObject</code> đơn lẻ vẫn ghi đè tệp 0 byte lên key cũ được). Tách kho sao lưu cấu hình/bí mật và chạy diễn tập PITR tự động hằng tuần đo RTO thật.<br>
  <em>Câu đào sâu "vì sao":</em> "Chuyện gì hỏng nếu em chạy <code>tar -czf</code> thẳng vào thư mục <code>/var/lib/postgresql/data</code> trong lúc PostgreSQL đang chạy?" (Đáp: sao chép không nguyên tử tạo ra trang dữ liệu bị rách lệch pha với WAL — cụm phục hồi có thể không khởi động được hoặc hỏng âm thầm dữ liệu.)<br>
  <em>Lỗi hay gặp:</em> Chỉ nhắc <code>pg_dump</code> mỗi đêm (vi phạm thẳng RPO &le; 5 phút) hoặc quên rằng VPS bị hack sẽ dùng chính khoá S3/R2 lưu trong máy để xoá luôn bản sao lưu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự chạy cả ba chương trình trên máy của bạn (Node 22.13+, bản Node 22.5–22.12 thêm <code>--experimental-sqlite</code>) và kiểm chứng các đánh đổi kiến trúc bằng số thật:</p>
  <ol>
    <li><strong>Đo cái giá của truy vấn chậm trên 1 VPS:</strong> chạy <code>node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> với mặc định <code>W_DB_MS=45</code>, sau đó chạy lại với <code>W_DB_MS=120 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code>. So sánh mức sụt giảm QPS an toàn và DAU ước lượng của VPS <code>4 vCPU / 6 GB</code> khi thiếu chỉ mục làm truy vấn chậm đi — và xem nút thắt nào trở thành kẻ thắng!</li>
    <li><strong>Thử bài toán RAM khi build trên VPS:</strong> chạy <code>VPS_RAM_MB=8192 BUILD_ON_VPS=1 node chay/sysd-2-1-mot-may/01-ngan-sach-mot-vps.mjs</code> để kiểm tra xem gói 8 GB RAM có gánh nổi cú vọt <code>+2200 MB</code> khi build tại chỗ hay không.</li>
    <li><strong>Siết chặt mục tiêu SLO:</strong> chạy <code>TARGET_SLO=99.95 node chay/sysd-2-1-mot-may/02-ma-tran-spof-va-ngan-sach-loi.mjs</code>. Quan sát xem một lần nhầm Dockerfile 7 phút (<code>F2</code>) và một lần bảo trì host 45 phút (<code>F6</code>) đốt tới bao nhiêu phần trăm ngân sách lỗi tháng.</li>
    <li><strong>Diễn tập sao lưu &amp; PITR cỡ lớn hơn:</strong> chạy <code>ROW_COUNT=10000 POST_BACKUP_WRITES=250 node chay/sysd-2-1-mot-may/03-sao-luu-phuc-hoi-that-sqlite.mjs</code>. Ghi lại dung lượng gốc so với bản nén gzip, tỉ lệ nén, thời gian phục hồi bản nền, và xác nhận PITR kết thúc với dòng <code>RPO dat duoc : 0 giao dich bi mat</code> cùng đủ <code>10.250</code> dòng dữ liệu.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đọc vanh vách được mức tụt QPS an toàn giữa <code>W_DB_MS=45</code> (<code>267 req/s</code>) và <code>W_DB_MS=120</code> (<code>100 req/s</code>), giải thích được vì sao SLO <code>99,95%</code> bị phá vỡ trên 1 VPS khi host bảo trì 45 phút (đốt <code>208,3%</code> ngân sách tháng), và thấy tận mắt <code>PRAGMA integrity_check=ok</code> kèm <code>0 giao dich bi mat</code> trong bài diễn tập 10.000 dòng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">VPS (Virtual Private Server — Máy chủ ảo riêng)</span><span class="v">Một phần tài nguyên vCPU, RAM, SSD tách riêng từ máy chủ vật lý, nơi bạn toàn quyền cài HĐH và chạy Docker Compose.</span></div>
  <div class="kv"><span class="k">SPOF (Single Point of Failure — Điểm hỏng đơn)</span><span class="v">Bất kỳ thành phần đơn lẻ nào mà chỉ cần nó hỏng là cả hệ thống dừng hoạt động vì không có đường dự phòng độc lập.</span></div>
  <div class="kv"><span class="k">Shared Fate (Cùng chung số phận)</span><span class="v">Tình huống nhiều thành phần tưởng tách biệt (Next.js, Express, PostgreSQL) vẫn chết cùng một lúc vì nằm chung một máy chủ, HĐH hoặc ổ SSD.</span></div>
  <div class="kv"><span class="k">Vertical Scaling / Scale Up (Mở rộng dọc)</span><span class="v">Nâng cấu hình vCPU, RAM, SSD của chính máy chủ hiện tại — đơn giản, không phải sửa mã nhưng bị giới hạn phần cứng và không gỡ được SPOF máy chủ.</span></div>
  <div class="kv"><span class="k">OOM Killer / Exit 137 (Bộ diệt tiến trình hết bộ nhớ)</span><span class="v">Cơ chế nhân Linux buộc dừng tiến trình bằng tín hiệu SIGKILL (128 + 9 = 137) khi máy chủ cạn RAM.</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective — Mục tiêu điểm khôi phục)</span><span class="v">Khoảng thời gian dữ liệu tối đa (vd 24 giờ hay 5 phút) hệ thống chấp nhận bị mất khi xảy ra thảm hoạ.</span></div>
  <div class="kv"><span class="k">RTO (Recovery Time Objective — Mục tiêu thời gian khôi phục)</span><span class="v">Thời gian tối đa từ lúc sự cố xảy ra cho tới khi dịch vụ được phục hồi và phục vụ lại người dùng.</span></div>
  <div class="kv"><span class="k">PITR (Point-in-Time Recovery — Phục hồi theo thời điểm)</span><span class="v">Phục hồi từ bản sao nền rồi phát lại nhật ký WAL cho tới đúng giây trước khi xảy ra lệnh xoá nhầm hoặc hỏng dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Giai đoạn 1 (một VPS) là điểm khởi đầu đúng đắn, không phải điều đáng ngại:</strong> đặt nginx, Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB cho độ trễ nội bộ dưới 1 ms với chi phí ~$20/tháng — miễn là tách sớm media sang Cloudflare R2 và dựng ảnh Docker ở máy khác để tránh mìn RAM/SSD.</li>
  <li><strong>Nắm chắc trần chịu tải bằng con số:</strong> một VPS <code>4 vCPU / 6 GB</code> chỉnh sạch gánh được hàng trăm req/giây (hàng chục nghìn DAU) nếu truy vấn có chỉ mục tốt và container có <code>mem_limit</code> + xoay vòng log; truy vấn chậm kéo tụt trần chịu tải nhanh hơn nhiều so với tăng lượng người dùng.</li>
  <li><strong>Tách bạch lỗi vận hành tránh được với SPOF vật lý cứng:</strong> OOM Exit 137, đầy đĩa (<code>ENOSPC</code>) và deploy hỏng xử lý dứt điểm ngay trên 1 VPS bằng kỷ luật quy trình; chỉ lỗi phần cứng/bảo trì máy chủ (chết toàn bộ 10–60 phút) mới đòi hỏi nâng lên nhiều máy.</li>
  <li><strong>Sao lưu + phục hồi thử là Bước 0 bắt buộc:</strong> bản sao đọc (replica) sẽ nhân bản ngay cả lệnh <code>DELETE</code> nhầm — chỉ bản sao lưu cô lập ngoài máy có kiểm SHA-256 (quy tắc 3-2-1, token giới hạn bucket kèm R2 Bucket Lock / S3 Object Lock chống xoá-ghi đè hoặc máy ngoài kéo về, diễn tập restore định kỳ, và sao lưu nền vật lý + WAL/PITR khi cần RPO vài phút) mới chặn được thảm hoạ mất trắng dữ liệu.</li>
  <li><strong>Chỉ nâng cấp khi chạm ngưỡng đo được, không theo phong trào:</strong> giữ yên Giai đoạn 1 cho tới khi CPU/I/O vượt 70% kéo dài, SLA chặt hơn khả năng một máy, tập dữ liệu nóng tràn RAM, hoặc cần cô lập deploy/đội ngũ mới đáng trả gấp 7&times;+ chi phí.</li>
  <li><strong>Bước tiếp theo:</strong> khi một trong 5 tín hiệu nâng cấp nổ ra, <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2 (Giai đoạn 2)</a> sẽ chỉ bạn cách tách PostgreSQL ra khỏi VPS, cân đo Managed DB với tự vận hành, và đẩy CDN + lưu trữ đối tượng đi xa hơn.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Backup and Restore</span><span class="lc-sub">Tài liệu gốc về sao lưu logic (pg_dump), sao lưu vật lý, lưu trữ WAL liên tục và phục hồi theo thời điểm (PITR).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Quản trị rủi ro &amp; Toàn vẹn dữ liệu</span><span class="lc-sub">Sách chính thức miễn phí của Google về ngân sách lỗi, diễn tập khôi phục và lý do bản sao chưa test hay hỏng lúc cần nhất.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Kho lưu trữ đối tượng tương thích S3 không tính phí băng thông ra — lý tưởng để tách media và chứa bản sao lưu ngoài máy ở Giai đoạn 1.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mã nguồn mở tổng hợp lộ trình tiến hoá từng bước từ một máy chủ lên hệ thống phân tán lớn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu chi tiết các module tích hợp sẵn node:sqlite, node:zlib và node:crypto dùng trong bài diễn tập sao lưu &amp; PITR ở Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Stage 2: split the database, add CDN and object storage|||2.2 — Giai đoạn 2: tách CSDL, thêm CDN và lưu trữ đối tượng",
      slug: "sysd-2-2-tach-cdn",
      type: "LESSON",
      isFreePreview: true,
      description: "Quyết định tách PostgreSQL (Managed hay tự vận hành bằng TCO & độ trễ mạng), đẩy ảnh/video lên R2 + CDN bằng số đo giảm tải origin, và tách hẳn máy build ảnh Docker khỏi VPS chạy production.",
      content: `
${G02_2}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Stage 2 — Split DB, CDN &amp; Off-Box Build</span>
<h2>Stage 2: split the database, add CDN and object storage — and keep builds off your production server</h2>
<p class="lead">When a single VPS starts hitting its RAM, SSD, or bandwidth ceiling, the rookie reflex is to spin up a second app server behind a load balancer. That breaks immediately because both servers still fight over an embedded PostgreSQL database and local upload folders on box #1. Stage 2 solves the real prerequisites first: move <strong>media and static assets</strong> to object storage + CDN, move <strong>Docker image builds</strong> off-box so the server only runs, and split <strong>PostgreSQL</strong> onto its own dedicated or managed tier — each decision backed by Total Cost of Ownership (TCO), network latency math, and runnable simulations.</p>

<p>Go back to our restaurant analogy from <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1</a>. Stage 1 was a small family restaurant where the hot stove, the cold-storage pantry, the takeaway drinks counter, and the carpentry workshop all sat inside one cramped room. Before you ever rent a second branch (Stage 3), Stage 2 separates the four jobs that interfere with each other: you put chilled drinks and printed menus in <strong>street-corner kiosks stocked from a cheap warehouse</strong> (CDN + Cloudflare R2) so people stop queuing inside the kitchen; you move carpentry and dish-kit prep to a <strong>dedicated off-site workshop</strong> (off-box build machine) so sawdust never falls into the soup; and you move the pantry and master ledger into a <strong>separate temperature-controlled vault</strong> (dedicated or Managed PostgreSQL) so stove heat never spoils the food. The catch? Walking across the corridor to the vault takes extra seconds per trip — if your cook walks back and forth 26 times for one dish (an N+1 query bug), splitting the pantry actually makes dinner <em>slower</em> until you fix how the cook fetches ingredients.</p>

<div class="callout ok"><p><strong>Where we are in Chapter 2:</strong> In <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1 (Stage 1)</a> you learned how far one hardened VPS goes and why off-box backups come before everything else. Here in <strong>Stage 2</strong> you separate the three heaviest workloads off that single VPS — laying the exact foundation required before <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3 (Stage 3)</a> puts multiple stateless app servers behind a load balancer.</p></div>

<h3>1. Why separate these three workloads BEFORE adding a second app server?</h3>

<p>A single VPS in Stage 1 combines four completely different resource profiles on one motherboard: <strong>stateless request handling</strong> (Next.js + Express, CPU-bursty), <strong>stateful relational storage</strong> (PostgreSQL, RAM + SSD IOPS hungry), <strong>large static byte delivery</strong> (images/videos, bandwidth hungry), and <strong>compilation/bundling</strong> (Docker builds, sudden RAM + disk spikes). When they share one machine, one workload's spike murders another: a Next.js build triggers Linux OOM Killer (<code>Exited (137)</code>) on Express, a viral video saturates the network card, or PostgreSQL checkpoints stall web responses.</p>

<p>Stage 2 splits the system into four specialized planes — and notice that your application tier is STILL just one clean, lightweight VPS until Stage 3:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Media Plane</span><span class="lz-v"><strong>Cloudflare CDN (Edge PoPs) &rarr; Cloudflare R2 (Object Storage)</strong>: serves all course images, PDFs, LabFlow diagrams, and videos directly from edge caches near users, backed by zero-egress R2. Zero media bytes touch the App VPS on the read path (<code>GET</code>) — and the upload path (<code>POST</code>/<code>PUT</code>) also reaches 0 bytes through the VPS once you switch to direct presigned uploads to R2 (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Build Plane (Off-Box)</span><span class="lz-v"><strong>Dedicated Builder (12-core / 31 GB Home Machine or CI Runner) &rarr; Container Registry</strong>: compiles TypeScript/Next.js, verifies the built image actually boots, and pushes an immutable <code>image@sha256:…</code> artifact. The production VPS never runs <code>npm run build</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">App Runtime Plane</span><span class="lz-v"><strong>App VPS (nginx + Next.js + Express/Prisma + Redis)</strong>: freed from media bytes, Docker build cache, and PostgreSQL RAM/IOPS contention. Runs strictly pulled container images and handles only dynamic HTML/JSON API traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Database Plane</span><span class="lz-v"><strong>Dedicated or Managed PostgreSQL (Same-Region Private Network / VPC)</strong>: isolated RAM for <code>shared_buffers</code> and OS page cache, dedicated NVMe IOPS, automated WAL archiving &amp; PITR, connected over TLS + private allowlist (never public <code>0.0.0.0/0</code>).</span></div>
</div>

<p>Look at the trade-off matrix for each separation — remember our Chapter 1 rule: every architectural split removes one bottleneck and introduces a <em>new</em> operational tax that you must budget for:</p>

<table>
  <thead>
    <tr>
      <th>Separation in Stage 2</th>
      <th>What leaves the App VPS</th>
      <th>Primary gain (measured)</th>
      <th>New trade-off / failure mode introduced</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Media &amp; static &rarr; R2 + CDN</strong></td>
      <td>Images, PDFs, videos, immutable JS/CSS bundles</td>
      <td>100% media read bandwidth &amp; disk offloaded from VPS; edge latency drops to ~20–30 ms</td>
      <td>Cache invalidation discipline (immutable keys), private vs public separation, cache-busting risk</td>
    </tr>
    <tr>
      <td><strong>2. Build &rarr; Off-Box + Registry</strong></td>
      <td>TypeScript/Next.js compiler, Docker build cache (7.6 GB on <code>cuongthai.com</code>)</td>
      <td>Eliminates build OOM (<code>Exit 137</code>) and build-induced disk full (<code>ENOSPC</code>); repeatable SHA artifacts</td>
      <td>Registry dependency, libc/architecture mismatch risk (macOS arm64 vs Linux amd64, musl vs glibc)</td>
    </tr>
    <tr>
      <td><strong>3. PostgreSQL &rarr; Separate / Managed DB</strong></td>
      <td>DB RAM (<code>shared_buffers</code>), WAL disk writes, backup I/O</td>
      <td>Independent vertical scaling, higher durability/Multi-AZ option, unlocks multi-server Stage 3</td>
      <td>Network RTT per query (amplifies N+1 bugs!), TLS + private networking setup, higher monthly bill</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Do these three splits in order!</strong> Moving media to R2 + CDN and moving builds off-box are cheap (often $0–$5/month) and carry almost zero latency penalty — which is why <code>cuongthai.com</code> already did both even while still on one 6 GB VPS. Splitting PostgreSQL onto a separate machine is the most expensive and latency-sensitive step, so you do it <em>only</em> when DB RAM/IOPS contention, SLA requirements, or preparation for Stage 3 genuinely demands it.</p></div>

<h3>2. Splitting the database: Managed PostgreSQL vs self-hosted on a second VPS</h3>

<p>Once PostgreSQL starts fighting Express and Next.js for RAM or SSD IOPS — or once your team needs automatic failover and Point-in-Time Recovery (PITR) without spending weekends maintaining Linux packages — you move PostgreSQL off the App VPS. Immediately you face two concrete engineering questions: <strong>(1) Managed PostgreSQL or self-hosted PostgreSQL on a second VPS?</strong> and <strong>(2) What happens to API latency the moment SQL queries cross a network cable?</strong></p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud Fundamentals — 6.1 RDS for PostgreSQL</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2 Backups, Multi-AZ and read replicas</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Pools: in the app, and in front of the app</a>: you already know how AWS RDS provisions managed instances and how PgBouncer multiplexes client connections. Here we focus on the <strong>System Design decision model</strong>: Total Cost of Ownership (TCO) including engineering hours, the exact break-even hourly rate, and the network latency math that catches teams off guard after a split.</p></div>

<h4>Managed PostgreSQL vs Self-Hosted PostgreSQL — honest trade-offs</h4>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Self-hosted PostgreSQL on VPS #2</th>
      <th>Managed PostgreSQL (RDS, DigitalOcean, Neon, Supabase)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Raw monthly infra bill</strong></td>
      <td>Lowest (~$20–$40/month for 4 vCPU / 8 GB + R2 backup storage)</td>
      <td>2&times;–5&times; higher (~$65–$140+/month for equivalent RAM, especially Multi-AZ)</td>
    </tr>
    <tr>
      <td><strong>Backups &amp; PITR</strong></td>
      <td>You configure, monitor, encrypt, and drill <code>pgBackRest</code>/WAL archiving yourself</td>
      <td>Built-in automated snapshots + continuous WAL PITR down to the second</td>
    </tr>
    <tr>
      <td><strong>High Availability (Multi-AZ)</strong></td>
      <td>Complex to run safely (Patroni + etcd + fencing — easy to cause split-brain!)</td>
      <td>One checkbox: synchronous standby in another Availability Zone, automatic ~1–2 min failover</td>
    </tr>
    <tr>
      <td><strong>Security patches &amp; upgrades</strong></td>
      <td>You patch Ubuntu/Debian, OpenSSL, and PostgreSQL minor releases on schedule</td>
      <td>Provider handles OS and minor DB security patches inside a maintenance window</td>
    </tr>
    <tr>
      <td><strong>Tuning &amp; extensions</strong></td>
      <td>Full superuser &amp; filesystem access; install any custom extension or kernel tweak</td>
      <td>Restricted superuser; limited to provider-approved extensions and parameter groups</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Solo projects, student labs, cash-strapped startups with strong Linux/DB ops skills, or huge scale with dedicated Database Reliability Engineers (DBREs)</td>
      <td>Teams of 2–50 engineers shipping product features where 1 hour of engineer time costs more than the managed markup</td>
    </tr>
  </tbody>
</table>

<h4>The hidden tax of splitting the database: Network RTT &times; N+1 Query Amplification</h4>

<p>In Stage 1, PostgreSQL sat inside the same Linux kernel as Express — a round-trip over Docker's <code>bridge</code> network took roughly <strong>0.25 ms</strong>. In Stage 2, every single SQL query leaves the App VPS NIC, crosses switches, enters the DB host, executes, and returns. Even inside the same Availability Zone (AZ) over a private VPC, that round-trip time (RTT) jumps to <strong>~1.0–1.5 ms</strong>; across AZs it is <strong>~2–3 ms</strong>; and if someone accidentally creates the Managed DB in a different cloud region (say, App VPS in Singapore and Managed DB in Tokyo or US-East), RTT explodes to <strong>~70 ms–230 ms</strong>.</p>

<p>For a well-written endpoint executing 2 queries (using <code>JOIN</code> or <code>WHERE id IN (...)</code>), +1 ms per query barely registers. For a sloppy Prisma/ORM endpoint with an <strong>N+1 query bug</strong> (1 query to fetch 25 LabFlow rooms + 25 loop queries to fetch each room's active bookings = 26 sequential round-trips), splitting the database multiplies that network RTT by 26!</p>

<h4>Demo 1 — Split-DB TCO &amp; Network RTT &times; N+1 Calculator (runnable on Node 22+)</h4>
<p>Run <code>chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code> (zero dependencies). Override any assumption via environment variables (<code>ENG_HOURLY_USD</code>, <code>OPS_HOURS_SELF</code>, <code>OPS_HOURS_MGD</code>, <code>N_QUERIES</code>, <code>SQL_EXEC_MS</code>) to match your own company or student project:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</span>
<span class="tok-comment">// Part A: Total Cost of Ownership (Self-hosted VPS #2 vs Managed Single-AZ vs Managed Multi-AZ)</span>
<span class="tok-comment">// Part B: Network RTT x N+1 query amplification across 5 network topologies</span>
<span class="tok-comment">// Override: ENG_HOURLY_USD=45 N_QUERIES=50 node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</span>

const ENG_HOURLY_USD = Number(process.env.ENG_HOURLY_USD ?? 25);
const OPS_HOURS_SELF = Number(process.env.OPS_HOURS_SELF ?? 5);
const OPS_HOURS_MGD = Number(process.env.OPS_HOURS_MGD ?? 1);
const N_QUERIES = Number(process.env.N_QUERIES ?? 25);
const SQL_EXEC_MS = Number(process.env.SQL_EXEC_MS ?? 1.5);

const dbOptions = [
  { name: 'A. Tu cai PG tren VPS #2 (4 vCPU/8 GB)', infraUsd: 28, backupUsd: 3, opsHours: OPS_HOURS_SELF, haNote: 'Single-AZ, failover tay (RTO 15-45 phut)' },
  { name: 'B. Managed PG Single-AZ (2 vCPU/4 GB)', infraUsd: 65, backupUsd: 5, opsHours: OPS_HOURS_MGD, haNote: 'Single-AZ, PITR tu dong (RTO 5-15 phut)' },
  { name: 'C. Managed PG Multi-AZ (2 vCPU/4 GB x2)', infraUsd: 130, backupUsd: 8, opsHours: OPS_HOURS_MGD, haNote: 'Multi-AZ standby, failover tu dong (~1-2 phut)' },
];
<span class="tok-comment">// Part A prints infra bill, ops hours, monthly/12-month TCO, and break-even engineer hourly rate.</span>
<span class="tok-comment">// Part B compares JOIN (2 SQL) vs N+1 (1 + N_QUERIES SQL) across Same VPS -> Cross-Region topologies.</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation, same output on your machine with default assumptions):</p>
<div class="out">=== DEMO 1: TACH POSTGRESQL — TCO (TU VAN HANH VS MANAGED) &amp; THUE DO TRE MANG ===
Gia dinh tham chieu: ENG_HOURLY_USD=$25/h | OPS_HOURS_SELF=5h/th | OPS_HOURS_MGD=1h/th
                     N_QUERIES=25 truy van con | SQL_EXEC_MS=1.5 ms/truy van
(Don gia ha tang la muc tham chieu de mo hinh hoa — thay bang bang gia nha cung cap cua ban)

--- PHAN A: SO SANH HOA DON HA TANG VS TONG CHI PHI SO HUU (TCO) ---
Phuong an                                | Ha tang/th | Gio ops | TCO/thang | TCO 12 thang | San sang &amp; Failover
-----------------------------------------+------------+---------+-----------+--------------+-----------------------------------------------
A. Tu cai PG tren VPS #2 (4 vCPU/8 GB)   | $       31 |     5 h | $     156 | $       1872 | Single-AZ, failover tay (RTO 15-45 phut)
B. Managed PG Single-AZ (2 vCPU/4 GB)    | $       70 |     1 h | $      95 | $       1140 | Single-AZ, PITR tu dong (RTO 5-15 phut)
C. Managed PG Multi-AZ (2 vCPU/4 GB x2)  | $      138 |     1 h | $     163 | $       1956 | Multi-AZ standby, failover tu dong (~1-2 phut)

Diem hoa von TCO (khi giam duoc 4 gio ops/thang):
  - Managed Single-AZ re hon tu van hanh khi 1 gio ky su &gt; $9.75/h
  - Managed Multi-AZ  re hon tu van hanh khi 1 gio ky su &gt; $26.75/h
  -&gt; Voi sinh vien/du an ca nhan (gio cong = $0/h): Tu van hanh ($31/th) re hon Managed Single-AZ ($70/th) 2.26x.
  -&gt; Voi doi cong ty ($25/h): Tu van hanh ton $156/th vs Managed Single-AZ $95/th.

--- PHAN B: THUE DO TRE MANG KHI TACH CSDL (SO SANH TOI UU (2 SQL) VS N+1) ---
Gia su endpoint /api/v1/rooms tra 25 phong:
  - Toi uu (JOIN / WHERE id IN): 2 truy van SQL
  - Dinh loi N+1 (1 + 25 vong lap): 26 truy van SQL

Mo hinh mang                           | RTT (ms) | JOIN (2 SQL) | N+1 (26 SQL) | Tang do tre | Danh gia
---------------------------------------+----------+--------------+--------------+-------------+-------------------------
1. Cung 1 VPS (Docker bridge)          |     0.25 |       7.5 ms |      49.5 ms |        x6.6 | OK (trong ngan sach p95)
2. Tach CSDL cung AZ (VPC rieng)       |     1.20 |       9.4 ms |      74.2 ms |        x7.9 | OK (trong ngan sach p95)
3. Tach CSDL khac AZ (cung region)     |     2.80 |      12.6 ms |     115.8 ms |        x9.2 | CHAM — can sua N+1 ngay
4. Dat nham region gan (SG &lt;-&gt; Tokyo)  |    70.00 |     147.0 ms |    1863.0 ms |       x12.7 | VO NGAN SACH (&gt;250 ms)
5. Dat nham region xa (SG &lt;-&gt; US-East) |   230.00 |     467.0 ms |    6023.0 ms |       x12.9 | VO NGAN SACH (&gt;250 ms)</div>

<p>Read those two tables carefully — they explain two real-world patterns that confuse almost every junior engineer:</p>
<ul>
  <li><strong>Why students and companies reach opposite (both correct!) answers:</strong> When your own time is billed at $0/h on a personal project like a university capstone, self-hosting PostgreSQL ($31/mo) is <strong>2.26&times; cheaper</strong> than Managed Single-AZ ($70/mo). The moment you work at a company where engineering time costs $25/h–$45/h, Managed Single-AZ wins as soon as engineer time exceeds <strong>$9.75/h</strong> — and at $45/h even <strong>Multi-AZ with automatic failover ($183/mo TCO)</strong> beats self-hosting ($256/mo TCO)!</li>
  <li><strong>Why "upgrading to a bigger dedicated DB" can make an endpoint 2&times;–20&times; slower:</strong> On a single VPS, an N+1 query over 25 rooms hides at <code>49.5 ms</code>. Move PostgreSQL across AZs (<code>2.8 ms</code> RTT) and that exact same code slows to <code>115.8 ms</code>. Put the Managed DB in Tokyo while your VPS sits in Singapore (<code>70 ms</code> RTT) and the page collapses to <strong>1,863.0 ms</strong> — or <strong>6.0 seconds</strong> across Singapore &harr; US-East (<code>230 ms</code> RTT)!</li>
</ul>

<h4>Hardening the App &rarr; Remote PostgreSQL connection (illustrative config)</h4>
<p>When PostgreSQL leaves your Docker bridge network, your connection string, database role defaults, and firewall rules MUST change — enforce strict TLS certificate verification, explicit pool caps, fail-fast connect/pool timeouts, and a role-level <code>statement_timeout</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Illustrative Stage 2 DATABASE_URL, role timeout &amp; private-network rules for Express + Prisma</span>
<span class="tok-comment"># (Not executed here — requires a live remote PostgreSQL / PgBouncer instance; latency impact is modelled in Demo 1.)</span>

<span class="tok-comment"># 1. Connect via a PRIVATE VPC DNS hostname (matching the DB cert's SAN), NEVER a public IP or bare IP for hostname-checked TLS</span>
<span class="tok-comment"># 2. Prisma's Rust engine uses sslmode=require&amp;sslaccept=strict&amp;sslcert=&lt;path relative to ./prisma/&gt;</span>
<span class="tok-comment">#    (Prisma defaults to accept_invalid_certs and does NOT parse libpq's sslrootcert;</span>
<span class="tok-comment">#     if using @prisma/adapter-pg / node-postgres, pass ssl: { rejectUnauthorized: true, ca } in code.</span>
<span class="tok-comment">#     Note: sslmode=verify-full&amp;sslrootcert=/etc/certs/pg-ca.crt is psql/libpq syntax.)</span>
<span class="tok-comment"># 3. connection_limit=12 caps connections per app instance; connect_timeout &amp; pool_timeout fail fast on pool/network stalls</span>
DATABASE_URL="postgresql://labflow_app:STRONG_SECRET@pg-internal.labflow.vpc:6432/labflow?sslmode=require&amp;sslaccept=strict&amp;sslcert=../certs/pg-ca.crt&amp;pgbouncer=true&amp;connection_limit=12&amp;connect_timeout=5&amp;pool_timeout=5"

<span class="tok-comment"># Direct migration URL on port 5432 (bypasses PgBouncer transaction pooling when running prisma migrate deploy)</span>
DIRECT_URL="postgresql://labflow_migrator:MIGRATOR_SECRET@pg-internal.labflow.vpc:5432/labflow?sslmode=require&amp;sslaccept=strict&amp;sslcert=../certs/pg-ca.crt&amp;connect_timeout=10"

<span class="tok-comment"># 4. Cap runaway SQL queries at the DB role level (connect_timeout/pool_timeout do NOT cancel slow SQL; matches Lesson 1.2):</span>
<span class="tok-comment"># ALTER ROLE labflow_app SET statement_timeout = '5s';</span>

<span class="tok-comment"># 5. DB host firewall rules (allow ONLY App VPS private IP 10.20.0.10 on 6432 for PgBouncer &amp; 5432 for DIRECT_URL migrations; drop 0.0.0.0/0):</span>
<span class="tok-comment"># ufw allow from 10.20.0.10 to any port 6432 proto tcp</span>
<span class="tok-comment"># ufw allow from 10.20.0.10 to any port 5432 proto tcp</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting your App VPS on Provider A (Singapore) and your free/cheap Managed DB on Provider B (US-East), then blaming Prisma for being slow.</strong> Cross-region networking adds ~70–230 ms to <em>every</em> SQL round-trip, multiplies any N+1 loop into multi-second stalls, and can even incur cross-cloud egress fees. Always colocate your App VPS and PostgreSQL in the <strong>same region</strong> (ideally same private VPC / AZ), audit your top endpoints for N+1 queries <em>before</em> cutover, and keep a separate <code>DIRECT_URL</code> for schema migrations if you place PgBouncer in transaction-pooling mode.</p></div>

<h3>3. Images, videos, and static assets onto R2 + CDN: offloading bandwidth with numbers</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">Object Storage — 3.1 Three URL types: API, CDN, signed</a> (plus <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">2.1 Zero egress: R2 pricing</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy to VPS — 12.4 CDN and static files</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking — 8.1 How CDNs work</a>): you already know the difference between API endpoint, CDN custom domain, and signed URLs, why the database stores an object <code>key</code> instead of a full URL, and R2's Class A/B pricing vs S3 egress. We will NOT repeat those URL mechanics here. Instead, we focus on the <strong>system-level architecture</strong>: how moving the media origin to R2 frees 100% of VPS media read bandwidth, how much origin traffic the CDN edge absorbs from R2 (<em>Origin Offload</em>), how <strong>immutable content-addressed keys</strong> raise hit rates without risky cache purges, and how to survive a cache-busting attack.</p></div>

<p>Why is offloading media the highest-ROI move in all of System Design? Because media files are <strong>10&times; to 1,000&times; larger</strong> than JSON API responses (a room-list JSON payload is ~4 KB; a LabFlow equipment photo is ~350 KB; a 3-minute tutorial clip is 30+ MB) and are <strong>read-heavy and shared across thousands of users</strong>. Serving them from your App VPS wastes three scarce resources simultaneously: SSD space (competing with PostgreSQL WAL), outgoing network bandwidth (egress caps and NIC saturation), and nginx/Node open sockets kept busy streaming bytes to slow mobile connections.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Before (VPS)</span><span class="lz-t">Browser &rarr; nginx/Express &rarr; VPS SSD</span><span class="lz-d">Every student downloading a 350 KB LabFlow diagram ties up your VPS NIC, burns VPS disk/egress, and travels all the way to one datacenter (~145 ms p95).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · HIT</span><span class="lz-t">Browser &rarr; CDN Edge PoP (HIT)</span><span class="lz-d">Nearest edge server (e.g. Hanoi/HCMC/Singapore PoP) returns the cached image in ~24 ms. Neither R2 nor your App VPS receives a single packet.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · MISS</span><span class="lz-t">CDN Edge &rarr; Cloudflare R2 Origin</span><span class="lz-d">Only on a cache MISS does the edge fetch once from R2 (zero egress fee!), caches it for 1 year, and serves it. Your App VPS still sees <strong>0 requests and 0 bytes</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Dynamic API</span><span class="lz-t">Browser &rarr; CDN (Bypass) &rarr; App VPS</span><span class="lz-d">Authenticated JSON routes carry <code>Cache-Control: private, no-store</code> and pass straight to Express, which now has 100% of its CPU/RAM/NIC free for business logic.</span></div>
</div>

<h4>Two caching rules that separate reliable CDNs from cache disasters</h4>
<ol>
  <li><strong>Immutable content-addressed keys for public assets:</strong> Never overwrite <code>/diagrams/iot-room.webp</code> in place and pray CDN caches expire quickly. Instead, include a short SHA-256 content hash in the object key (<code>labflow/diagrams/iot-room.1b7de603aba4.webp</code>) and serve it with <code>Cache-Control: public, max-age=31536000, immutable</code>. When you upload a new version, the hash changes, you update the key reference in PostgreSQL/HTML, and every browser fetches the new asset immediately — zero stale files, zero manual CDN purges, maximum hit rate!</li>
  <li><strong>Strict separation of public vs private traffic:</strong> Put public assets on a dedicated cookie-less hostname (such as <code>media.yourdomain.com</code> backed directly by R2). Keep authenticated APIs and user dashboards on <code>api.yourdomain.com</code> with <code>Cache-Control: private, no-store</code>. For paid/private files (like private LabFlow reports), never expose them on the public CDN bucket — issue short-lived presigned URLs after checking permissions in Express (deep-dived in <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>).</li>
</ol>

<h4>Demo 2 — Real Zipf CDN Edge LRU Simulator, SHA-256 Content-Addressing &amp; Cache-Busting Defense</h4>
<p>Run <code>chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</code> (uses Node's built-in <code>node:crypto</code>, deterministic seed so results are 100% reproducible). It replays 20,000 peak-hour requests across 2,000 LabFlow media files (350 KB average) following a <strong>Zipf hot/cold distribution</strong> (where a small ~10–20% slice of popular intro images/lessons accounts for most downloads while the long tail is rarely opened) through an actual bounded <strong>LRU</strong> (<em>Least Recently Used</em> — fixed at 600 slots, evicting whichever cached file has gone longest without being requested when full) edge cache, proves SHA-256 content-addressing, and simulates an 80% random query-string cache-busting attack on S3 vs R2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span>
<span class="tok-comment">// Part A: Bounded LRU Edge Cache over 20,000 Zipf-distributed media requests (No CDN vs TTL 60s vs Immutable 1yr)</span>
<span class="tok-comment">// Part B: Real SHA-256 content-addressed keys via node:crypto</span>
<span class="tok-comment">// Part C: Cache-busting (?cb=random) attack comparing S3 egress vs R2 + query-string stripping</span>
<span class="tok-comment">// Override: EDGE_CAPACITY=1000 CACHE_BUST_RATIO=0.9 node chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span>

import crypto from 'node:crypto';
const TOTAL_REQUESTS = Number(process.env.TOTAL_REQUESTS ?? 20000);
const CATALOG_SIZE = Number(process.env.CATALOG_SIZE ?? 2000);
const EDGE_CAPACITY = Number(process.env.EDGE_CAPACITY ?? 600);
const AVG_OBJECT_KB = Number(process.env.AVG_OBJECT_KB ?? 350);
const CACHE_BUST_RATIO = Number(process.env.CACHE_BUST_RATIO ?? 0.8);

function buildImmutableKey(prefix, ext, buf) {
  const hash12 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
  return &#96;&#36;{prefix}.&#36;{hash12}.&#36;{ext}&#96;;
}
<span class="tok-comment">// Full LRU Map simulation + Zipf CDF + S3/R2 cost comparison live in chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 2: MO PHONG CDN EDGE CACHE, GIAM TAI VPS &amp; CHONG PHA CACHE ===
Tham so: 20000 request/gio cao diem | 2000 tep media (350 KB/tep) | Edge LRU = 600 tep
Quy doi luu luong thang: 3,000,000 luot/thang (~1001.4 GB/thang)

--- PHAN A: SO SANH TY LE TRUNG CACHE &amp; LUU LUONG GIAM TAI CHO VPS ---
Kich ban                          | Hit Rate | Ve Origin | VPS ganh (Mbps) | Giam tai VPS | Mo hinh p95
----------------------------------+----------+-----------+-----------------+--------------+------------
1. Khong CDN (VPS tu phuc vu)     |     0.0% |     20000 |           15.93 |         0.0% |     145 ms
2. CDN + URL cu (TTL 60 giay)     |    56.2% |      8757 |            0.00 |       100.0% |      68 ms
3. CDN + Key bat bien (TTL 1 nam) |    81.4% |      3718 |            0.00 |       100.0% |      24 ms

--- PHAN B: DAT TEN BAT BIEN BANG MA BAM SHA-256 (KHONG CAN PURGE CDN) ---
Ban 1 (64 B) -&gt; labflow/diagrams/iot-room.1b7de603aba4.webp
Ban 2 (64 B) -&gt; labflow/diagrams/iot-room.e2350efd58e5.webp
Trung ten tep? false -&gt; Gan duoc header: Cache-Control: public, max-age=31536000, immutable
Cap nhat trang: chi can doi DB/HTML tro sang key Ban 2 — trinh duyet lay ngay ban moi, khong cho het TTL.

--- PHAN C: TAN CONG PHA CACHE (CACHE-BUSTING ?cb=ngau-nhien, 80% LUONG XAU) ---
Binh thuong (0% pha cache)  : Hit 81.4% | Origin 186.2 GB/th | Egress S3 ~$7.75 | R2 ~$0.00
Bi pha cache (80% ?cb=...) : Hit 10.4% | Origin 897.7 GB/th | Egress S3 ~$71.79 | R2 ~$0.00
Cach phong kep: (1) Dung R2 xoa phi egress + (2) Bat luat CDN bo qua query string la tren ten mien media.</div>

<p>Look at three concrete lessons from those numbers:</p>
<ol>
  <li><strong>Moving the media origin from VPS to R2 cuts VPS media read load by 100%:</strong> Even before optimizing cache TTL, your App VPS drops from streaming <strong>15.93 Mbps</strong> of sustained peak media traffic down to <strong>0.00 Mbps</strong> — freeing CPU, sockets, and SSD I/O entirely for Express and Next.js.</li>
  <li><strong>Immutable keys beat short TTLs by more than 2&times; on origin requests:</strong> Because a 60-second TTL repeatedly evicts warm objects before the next student requests them, origin misses stay high (<code>8,757</code> vs <code>3,718</code>, hit rate <code>56.2%</code> vs <code>81.4%</code>). Immutable SHA-256 keys keep hot objects pinned in edge RAM for months with zero stale-content bugs. (See <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">Object Storage — 3.2 Cache-Control by content type</a> for exact header choices.)</li>
  <li><strong>Why R2 + query-string normalization is a double shield:</strong> Under an 80% random <code>?cb=…</code> attack, hit rate collapses from <code>81.4%</code> to <code>10.4%</code> and origin egress jumps from <code>186.2 GB/mo</code> to <code>897.7 GB/mo</code> — multiplying an S3 egress bill more than <strong>9&times;</strong> ($7.75 &rarr; $71.79 on just 3M req/mo; at 100M req/mo that becomes thousands of dollars!). R2 neutralizes the egress spike ($0), and a CDN Cache Rule stripping unknown query strings on your media hostname restores the 81.4% hit rate! (Also remember <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking — 8.4 CDN limits</a>: Cloudflare proxies time out dynamic requests after ~100–125 seconds with <code>524</code>, as experienced on <code>cuongthai.com</code>, so long AI/video jobs must stream or run asynchronously — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>.)</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning on aggressive "Cache Everything" at the CDN edge across your main domain, or setting <code>immutable</code> on a mutable filename.</strong> Two classic disasters: (1) If a wildcard CDN rule caches <code>/api/me</code> or an authenticated SSR page that contains User A's session/profile, User B hits the same edge node and sees <strong>User A's private data</strong> — a severe security breach. Always send <code>Cache-Control: private, no-store</code> on authenticated responses and keep public media on a separate cookie-less subdomain. (2) If you serve <code>/docs/lab-manual.pdf</code> (no hash in the filename) with <code>max-age=31536000, immutable</code>, then fix a typo five minutes later, browsers that already downloaded it will ignore your server for up to <strong>an entire year</strong> — even if you purge Cloudflare!</p></div>

<h3>4. Build off-box so the production server only runs (Separating Build from Runtime)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy to VPS — 8.5 Building on a small live server</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">13.2 Registry and off-box builds</a>: you have seen the Docker/registry mechanics of building on another machine. Here we zoom out to the <strong>System Design architecture of the Build Plane vs Runtime Plane</strong>: how to choose between a home workstation and a CI runner, why "<code>docker build</code> exited 0" is NOT proof the image works, and how atomic deploy locks + pinned SHA digests eliminate an entire class of real production outages.</p></div>

<p>In Stage 1, many developers SSH into their VPS, run <code>git pull</code>, and execute <code>docker compose up --build</code> right next to live users. That mixes two completely incompatible workloads: <strong>compiling</strong> (bursts of 100% CPU, +2 GB RAM spikes, gigabytes of layer cache on SSD) and <strong>serving traffic</strong> (predictable low latency, steady RAM). Separating the Build Plane from the Runtime Plane means your production VPS is treated as a <strong>dumb, clean runner</strong>: it holds no compiler, no <code>node_modules</code> source tree, and no build cache — it only pulls a verified, immutable container image by digest and swaps it in.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Pin</span><span class="lz-t">Pin exact Git commit SHA</span><span class="lz-d">Capture <code>SHA=$(git rev-parse --short HEAD)</code> once at the start. Tag and push ONLY that SHA — never <code>HEAD</code> at push time and never <code>:latest</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Build</span><span class="lz-t">Build on dedicated machine</span><span class="lz-d">Compile Next.js / TypeScript on a fast off-box builder (12-core/31 GB home box or CI runner) targeting the VPS's exact OS &amp; CPU arch (<code>linux/amd64</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Gate</span><span class="lz-t">Pre-push runtime boot gate</span><span class="lz-d">Boot the freshly built container locally on the build box and hit <code>/health</code>. Catches broken Prisma engines, missing env schemas, and libc mismatches BEFORE touching prod.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Push &amp; Lock</span><span class="lz-t">Push immutable image &amp; Acquire VPS lock</span><span class="lz-d">Push immutable <code>image:sha-&lt;SHA&gt;</code> to the registry outside the lock. Then acquire a single serialized deploy lock (<code>flock</code>) on the VPS and run <code>prisma migrate deploy</code> over <code>DIRECT_URL</code> BEFORE swapping containers so DB schema never lags behind the new image.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Verify</span><span class="lz-t">Pull, Swap, Smoke-Test / Rollback</span><span class="lz-d">Inside the lock, the VPS pulls compressed layers, swaps the container, and runs GET smoke-tests on core routes. Any 404/500 triggers immediate image rollback to the previous immutable SHA — which stays safe ONLY when every migration is <strong>backward-compatible (expand-and-contract</strong>: add nullable columns first, drop/rename columns in a later release) so the old container never crashes with 500 on the migrated schema.</span></div>
</div>

<div class="note-ct"><p><strong>Four real production incidents on <code>cuongthai.com</code> that forged this exact 5-step pipeline:</strong></p>
<ul>
  <li><strong>Build-on-VPS OOM &amp; Disk Full (18/08/2026):</strong> Parallel builds on the 6 GB VPS triggered OOM Killer (<code>Exited (137)</code>), Docker build cache ballooned to <strong>7.6 GB</strong> on the PostgreSQL SSD, and on 18/08/2026 free disk dropped to <strong>1.8 GB</strong> (<code>no space left on device</code>) mid-Next.js build. Moving builds to a <strong>12-core / 31 GB home machine</strong> completely removed build load from the VPS.</li>
  <li><strong>"Build green" does NOT mean "runs in production" (18/08/2026):</strong> Building the backend with the wrong Dockerfile (Alpine/<code>musl</code> base paired with a Prisma engine compiled for <code>glibc</code>) produced a green build, green push, and green swap — followed by an infinite crash loop and <strong>~7 minutes of API 502 downtime</strong>. Why did <code>docker build</code> still succeed? Because <code>musl</code> (Alpine) and <code>glibc</code> (Debian/Ubuntu) are binary-incompatible C standard libraries, and the OS dynamic linker only resolves and fails on that mismatch when the container actually boots and loads the Prisma binary — not during image assembly. That is why Step 3 (pre-push boot gate) is mandatory!</li>
  <li><strong>Concurrent deploy race (03/07 &amp; 06/07/2026):</strong> Two push-triggered auto-deploys raced each other, leaving DB schema behind the new image (500 on feed) and causing <code>Exited (137)</code> + orphan containers. Fix: abandon push-to-deploy in favor of a single serialized deploy script with a lock (Step 4).</li>
  <li><strong>Pushing <code>HEAD</code> instead of pinned SHA (23/09/2026) &amp; missing route 404 (02/07/2026):</strong> Pushing <code>HEAD</code> at push time accidentally pushed <strong>26 undeployed commits</strong> to GitHub; an earlier stale build omitted <code>/api/v1/gifs</code> (404). Fix: pin commit SHA at Step 1 and run a mandatory post-deploy GET smoke-test blocking 404s at Step 5. (You will see the ADR behind these choices in <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a> and the live setup in <a href="/courses/inside-cuongthai">Inside cuongthai.com</a> once published.)</li>
</ul></div>

<h4>Comparing the 3 Build Topologies</h4>

<table>
  <thead>
    <tr>
      <th>Build topology</th>
      <th>VPS RAM/SSD blast radius</th>
      <th>Build speed</th>
      <th>Cost</th>
      <th>Main trade-off / when to switch</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Build on Production VPS</strong></td>
      <td>High (OOM 137 &amp; disk full risk)</td>
      <td>Slow (2–4 shared vCPUs)</td>
      <td>$0 extra</td>
      <td>Never recommended once real users or PostgreSQL share the VPS</td>
    </tr>
    <tr>
      <td><strong>2. Home / Dev Workstation (like <code>cuongthai.com</code>)</strong></td>
      <td>Zero on VPS (pull-only)</td>
      <td>Very fast (e.g. 12 cores / 31 GB, warm local cache)</td>
      <td>$0 extra (existing machine)</td>
      <td>Tied to one person's machine &amp; upload speed; keep a CI fallback for emergencies or when team grows to 2+ devs</td>
    </tr>
    <tr>
      <td><strong>3. Managed CI Runner (GitHub Actions / self-hosted CI)</strong></td>
      <td>Zero on VPS (pull-only)</td>
      <td>Moderate (cold cache unless cached; fast on paid runners)</td>
      <td>Free tier &rarr; $10–$50+/mo</td>
      <td>Standard at companies: clean reproducible environment, auditable logs, any teammate can trigger a release</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Runnable Off-Box Build Pipeline, Pre-Push Gate, Atomic Deploy Lock &amp; Auto-Rollback (<code>node:sqlite</code>)</h4>
<p>Run <code>chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</code> (uses Node's built-in <code>node:sqlite</code> and <code>node:crypto</code> — works with no flags on Node 22.13+ / 23.4+; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). It implements an atomic SQLite deploy lock (<code>BEGIN IMMEDIATE</code>) and replays all four real production scenarios from <code>cuongthai.com</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</span>
<span class="tok-comment">// State machine for Off-Box Build -&gt; Pre-Push Gate -&gt; Atomic SQLite Deploy Lock -&gt; Smoke-Test &amp; Rollback</span>
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

const db = new DatabaseSync(':memory:');

<span class="tok-comment">// Atomic deploy lock prevents two concurrent deploys from racing (03/07 &amp; 06/07/2026 pattern)</span>
function acquireDeployLock(sha) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const row = db.prepare('SELECT holder_sha FROM deploy_lock WHERE id = 1').get();
    if (row.holder_sha !== null) {
      db.exec('ROLLBACK');
      return { ok: false, holder: row.holder_sha };
    }
    db.prepare('UPDATE deploy_lock SET holder_sha = ?, acquired_at = ? WHERE id = 1').run(sha, new Date().toISOString());
    db.exec('COMMIT');
    return { ok: true };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
<span class="tok-comment">// Replays 4 scenarios: (1) Clean deploy, (2) Alpine/musl vs Prisma glibc mismatch caught pre-push,</span>
<span class="tok-comment">// (3) Concurrent deploy rejected by lock, (4) Missing /api/v1/gifs 404 caught by smoke-test -&gt; auto-rollback.</span></code></pre>

<p><em>Implementation note:</em> Demo 3 groups the simulated push and VPS swap under step 3 to keep the in-memory state machine compact. In real production (see Step 4 above and the shell script below), you push the immutable SHA-tagged image to the registry <strong>before</strong> and <strong>outside</strong> the deploy lock — pushing immutable tags is safe to run concurrently — and hold the VPS <code>flock</code> lock strictly around the critical VPS sequence: <code>pull</code> &rarr; <code>prisma migrate deploy</code> &rarr; container swap &rarr; smoke-test.</p>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: DUONG ONG BUILD OFF-BOX, CHOT KIEM, KHOA DEPLOY &amp; ROLLBACK ===
Trang thai production ban dau: SHA=a100001 (sha256:1111aaaa0001)

[Kich ban 1 — Deploy chuan] Chot SHA=b200002 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:4ca95d782091
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...
  4. Smoke-test -&gt; XANH (3/3 route tra 200 OK)
  -&gt; Production cap nhat thanh cong: b200002 (sha256:4ca95d782091)

[Kich ban 2 — Nham Dockerfile Alpine/musl] Chot SHA=c300003 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (alpine/musl) -&gt; XANH | anh: labflow-api@sha256:b8f5d9864121
  2. Pre-push boot gate -&gt; THAT BAI (CHOT KIEM CHAN: nen alpine/musl lech engine Prisma glibc (tranh 7 phut 502 nhu 18/08/2026))
  -&gt; DUNG NGAY! Khong day len registry. Production van chay on dinh: b200002 (sha256:4ca95d782091)

[Kich ban 3A — Luot deploy dang chay] Chot SHA=d400004 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:34f9769ed196
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...

[Kich ban 3B — Luot deploy nhay vao giua chung] Chot SHA=e500005 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:6497d45c0de3
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; THAT BAI (BI TU CHOI: khoa dang thuoc ve deploy SHA=d400004 (chan dua deploy nhu 03/07 &amp; 06/07/2026))
  4. Smoke-test -&gt; XANH (3/3 route tra 200 OK)
  -&gt; Production cap nhat thanh cong: d400004 (sha256:34f9769ed196)

[Kich ban 4 — Ban build thieu route /api/v1/gifs] Chot SHA=f600006 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:31f5e6a90cd3
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...
  4. Smoke-test -&gt; THAT BAI (SMOKE-TEST 404 thieu /api/v1/gifs -&gt; ROLLBACK tuc thi ve d400004)
  -&gt; Production da quay ve an toan: d400004 (sha256:34f9769ed196)

--- NHAT KY KIEM TOAN (RELEASE AUDIT LOG TRONG SQLITE) ---
  #1 | SHA=b200002 | DEPLOYED         | Smoke-test 3/3 route 200 OK
  #2 | SHA=c300003 | BLOCKED_PRE_PUSH | CHOT KIEM CHAN: nen alpine/musl lech engine Prisma glibc (tranh 7 phut 502 nhu 18/08/2026)
  #3 | SHA=e500005 | REJECTED_LOCKED  | BI TU CHOI: khoa dang thuoc ve deploy SHA=d400004 (chan dua deploy nhu 03/07 &amp; 06/07/2026)
  #4 | SHA=d400004 | DEPLOYED         | Smoke-test 3/3 route 200 OK
  #5 | SHA=f600006 | ROLLED_BACK      | SMOKE-TEST 404 thieu /api/v1/gifs -&gt; ROLLBACK tuc thi ve d400004
Trang thai production cuoi cung: SHA=d400004 (sha256:34f9769ed196)</div>

<h4>Illustrative Off-Box Build, Pre-Push Boot Gate &amp; VPS Pull Script</h4>
<p>Here is how the exact 5-step pipeline looks in shell when deploying from your build machine to a production VPS:</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># Illustrative off-box build + pre-push gate + immutable SHA deploy script</span>
<span class="tok-comment"># (Not executed here — requires Docker Buildx, a registry, and SSH access to a live VPS;</span>
<span class="tok-comment">#  equivalent gate, atomic lock, and rollback logic ran in Demo 3 above.)</span>
set -euo pipefail

<span class="tok-comment"># 1. Pin exact commit SHA at step 0 (never push HEAD later!)</span>
SHA=$(git rev-parse --short HEAD)
IMAGE="ghcr.io/labflow/api:sha-&#36;{SHA}"

<span class="tok-comment"># 2. Build for exact VPS CPU architecture (critical when building on Apple Silicon macOS arm64 for linux/amd64 VPS)</span>
docker buildx build --platform linux/amd64 -t "&#36;{IMAGE}" --load .

<span class="tok-comment"># 3. Pre-push runtime boot gate: verify Prisma engine &amp; Node actually start inside the built image</span>
docker run --rm --name "gate-&#36;{SHA}" -e NODE_ENV=production -e SMOKE_BOOT_ONLY=1 "&#36;{IMAGE}" node dist/boot-check.js

<span class="tok-comment"># 4. Push immutable SHA image OUTSIDE the deploy lock (immutable tags never overwrite each other; NEVER use :latest)</span>
docker push "&#36;{IMAGE}"

<span class="tok-comment"># 5. On the VPS: acquire flock (single deploy at a time), then inside the lock:</span>
<span class="tok-comment">#    (a) docker pull "&#36;{IMAGE}"</span>
<span class="tok-comment">#    (b) run prisma migrate deploy over DIRECT_URL (MUST be backward-compatible expand-and-contract:</span>
<span class="tok-comment">#        add nullable columns first; never DROP/RENAME a column still read by the previous SHA,</span>
<span class="tok-comment">#        or rolling back the container image on a failed smoke-test will crash with 500!)</span>
<span class="tok-comment">#    (c) swap container and run GET smoke-tests -&gt; auto-rollback to previous SHA on 404/500</span>
ssh deploy@vps-prod "flock -n /tmp/labflow-deploy.lock /opt/labflow/swap-and-verify.sh '&#36;{IMAGE}'"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — tagging every release as <code>:latest</code> and assuming <code>docker build</code> returning exit code 0 means the container will run.</strong> Two mistakes that hurt in production: first, if every push overwrites <code>:latest</code>, you cannot roll back cleanly when a release breaks — you no longer know which image was running ten minutes ago. Always tag with an immutable Git commit <code>sha-&lt;commit&gt;</code> (or digest). Second, Dockerfile errors like wrong base OS (Alpine/musl vs glibc) or missing runtime files often pass <code>docker build</code> cleanly and only crash when the container starts — always run a pre-push boot gate on the build machine first.</p></div>

<h3>5. Zero/Low-downtime migration from Stage 1 to Stage 2 — plus "What if…" and the attacker's view</h3>

<p>Never rip apart all three components in one giant risky weekend. Migrate incrementally so every step is reversible in minutes:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Offload static &amp; media to R2 + CDN first (zero downtime)</div><div class="lz-nsub">Sync existing files to R2, point new uploads to immutable SHA-hashed keys, switch frontend/DB URLs to <code>media.yourdomain.com</code>, verify <code>cf-cache-status: HIT</code>, and only delete old VPS copies after 7 days.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Move Docker builds off-box + add pre-push gate (zero downtime)</div><div class="lz-nsub">Build <code>linux/amd64</code> images tagged with pinned Git SHA on your build box or CI runner, verify startup before push, switch VPS to pull-only, and reclaim gigabytes of Docker build cache with a weekly cleanup cron.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fix N+1 queries &amp; provision same-region PostgreSQL</div><div class="lz-nsub">Before touching production traffic, profile slow endpoints, remove N+1 loops, provision your target PostgreSQL in the <strong>same region</strong>, and verify private VPC/TLS connectivity + latency (&lt; 2 ms RTT).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cut over the database with a tested rollback path</div><div class="lz-nsub">For small DBs (&lt; 20 GB), schedule a brief 5–10 min maintenance window: stop writes &rarr; <code>pg_dump</code>/<code>pg_restore</code> &rarr; verify row counts &rarr; update <code>DATABASE_URL</code> &rarr; smoke-test. For larger DBs, use PostgreSQL logical replication to sync live before a ~30-second write freeze — and during that freeze, sync every <code>SERIAL</code>/<code>IDENTITY</code> sequence via <code>setval()</code> (PostgreSQL logical replication does not replicate sequence states automatically, so skipping this causes duplicate-key <code>23505</code> errors on new inserts).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Keep old PostgreSQL read-only for 48–72 hours (for verification, not post-write point-back)</div><div class="lz-nsub">Do NOT delete the old Stage 1 PostgreSQL volume immediately. Keep it stopped/read-only for reconciliation and accidental-deletion protection until p95 latency, connection pools, and automated PITR backups on the new DB are verified under real traffic. Note: pointing <code>DATABASE_URL</code> straight back to the old DB is lossless ONLY <em>before</em> real writes open on the new DB — once the new DB has accepted live bookings/transactions, rolling back without data loss requires reverse replication or dumping from the new DB back.</div></div></div>
</div>

<p><strong>Three "What if…" scenarios to test your Stage 2 design:</strong></p>
<ul>
  <li><strong>What if you finish moving PostgreSQL to a faster Managed DB, and your API p95 jumps from 50 ms to 400 ms?</strong> Do NOT blindly buy a bigger DB tier! Check three things in order: (1) measure TCP/ping RTT between App VPS and DB (did you accidentally pick a different region?); (2) count SQL queries per HTTP request (did you expose a hidden N+1 bug like Demo 1 Part B?); (3) verify connection pooling is enabled (if every request opens a fresh TLS + PostgreSQL handshake over the network, handshake overhead alone adds 20–50 ms per request).</li>
  <li><strong>What if Cloudflare R2 or your CDN suffers a regional outage, or an engineer deletes a bucket?</strong> Separate availability from durability: turn on <strong>R2 Bucket Lock</strong> (or S3 Object Lock) so even compromised credentials cannot purge critical user documents, keep periodic cross-provider backups of irreplaceable uploads, and design your frontend to degrade gracefully (show placeholder avatars/thumbnails instead of crashing the whole LabFlow page when an image fails to load).</li>
  <li><strong>What if your home build machine dies right when a critical zero-day security patch must ship?</strong> That is the exact operational risk of building on a single personal workstation (like <code>cuongthai.com</code>'s 12-core home PC). Keep a tested GitHub Actions workflow in the repo as a cold-standby builder so you can still build, pass the pre-push gate, and deploy from any laptop or phone if your home PC is offline.</li>
</ul>

<p><strong>The attacker's view (4 Stage 2 vulnerabilities and how to shut them down):</strong></p>
<ol>
  <li><strong>CDN Web Cache Deception / Cache Poisoning:</strong> An attacker tricks a misconfigured CDN into caching a logged-in user's sensitive page (for example requesting <code>/api/account/profile/fake.css</code> where the backend ignores the suffix but the CDN sees <code>.css</code> and caches User A's private JSON for everyone!). <em>Defense:</em> never cache authenticated hostnames/paths by file extension alone; emit <code>Cache-Control: private, no-store</code> on every authenticated response; serve public static media from a completely separate cookie-less subdomain (<code>media.*</code>).</li>
  <li><strong>Cache-Busting Egress Flood (Denial of Wallet):</strong> Attackers fire automated GET requests with random query strings (<code>?cb=1</code>, <code>?cb=2</code>…) to bypass the CDN cache and drain your S3 egress budget (as measured in Demo 2 Part C: hit rate crashes from <code>81.4%</code> to <code>10.4%</code>). <em>Defense:</em> combine zero-egress R2 with a CDN Cache Rule that ignores/strips unknown query strings on immutable media assets, plus rate limiting on origin MISSes.</li>
  <li><strong>Publicly Accessible Managed Database (<code>0.0.0.0/0</code>):</strong> Many cloud consoles offer a convenient "Make publicly accessible" toggle so devs can connect from their laptop. If a single password or <code>.env</code> leaks, attackers connect directly from anywhere on earth. <em>Defense:</em> lock Managed DB to Private VPC / Trusted Sources (ONLY your App VPS IP), enforce strict TLS certificate verification (<code>sslmode=require&amp;sslaccept=strict</code> in Prisma or <code>sslmode=verify-full</code> in <code>libpq</code>/<code>psql</code>), use separate least-privilege DB roles for runtime vs migrations, and use an SSH bastion/tunnel for admin queries.</li>
  <li><strong>Compromised Container Registry / Leaked Build Secrets:</strong> If you copy <code>.env</code> into a Docker image layer or give the VPS a read-write registry token, anyone who compromises the VPS can push a backdoored image back into your registry! <em>Defense:</em> pass secrets ONLY at runtime via environment variables (never <code>COPY .env</code> in Dockerfile), give the build machine a <strong>push-only</strong> token and the VPS a <strong>pull-only</strong> token, and pin deployments by immutable SHA/digest.</li>
</ol>

<h3>6. How companies do this in production</h3>

<p>When you start your OJT or junior backend job at a software company (such as FPT Software or a product SaaS startup), Stage 2 is the <em>default baseline architecture</em> for almost every real client application — even before multi-server scaling:</p>

<ul>
  <li><strong>Split-DB Readiness &amp; Query Budget Review:</strong> Before migrating a pilot app from single-VPS to Managed RDS/Cloud SQL, tech leads require a quick query-count audit on the top 10 endpoints (ensuring no endpoint exceeds ~5–8 SQL round-trips) and a real RTT ping test between the app subnet and DB subnet inside the same VPC.</li>
  <li><strong>TCO-driven Managed vs Self-Hosted ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>):</strong> Managers rarely pick self-hosted PostgreSQL on a client project just to save $40/month on AWS bills — because one missed security patch or a 3-hour midnight recovery costs far more in SLA penalties and engineer time (just like Demo 1 Part A's $9.75/h break-even). Self-hosting returns only at very large scale where managed database markups run into tens of thousands of dollars per month and justify a dedicated Database Reliability Engineering (DBRE) team.</li>
  <li><strong>Build Once, Promote Everywhere (CI/CD Artifacts):</strong> Companies never rebuild a separate image for staging vs production. CI builds ONE immutable image tagged with the Git commit SHA, runs automated tests + startup checks, deploys that exact digest to Staging, and — once QA signs off — promotes the <em>exact same digest</em> to Production (only swapping runtime env vars).</li>
  <li><strong>CDN &amp; Cache Rules as Code:</strong> Cache headers, query-string normalization rules, and R2/S3 bucket policies live in Git (Terraform / Cloudflare config / app middleware) and go through pull-request review — preventing a stray dashboard click from caching private user pages.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "Your app on one VPS is getting slow because of heavy traffic and large course images. Would you add a second app server behind a load balancer first, or move images to CDN + object storage and split the database first? Why?"</strong><br>
  <em>Sample answer:</em> Move media to CDN + object storage (like R2) and move Docker builds off-box first, then split the database — <em>before</em> adding a second app server. Moving media offloads bandwidth and disk immediately at near-zero cost with no latency penalty. Splitting the database and removing local disk uploads are hard prerequisites for Stage 3: if you add a second app server while PostgreSQL and uploaded files still live inside VPS #1, both app servers cannot stay stateless or scale cleanly.<br>
  <em>Follow-up "why":</em> "Why move media before splitting the database?" (Because media offload is cheaper, zero-downtime, removes massive bandwidth/socket load instantly, and adds zero network RTT to SQL queries.)<br>
  <em>Common mistake:</em> Jumping straight to "put Nginx Load Balancer + 3 servers + Kubernetes" without noticing that local files and embedded DB make the app stateful.</li>

  <li><strong>[Junior / 1–2 years] "We just migrated PostgreSQL from Docker on our App VPS to a shiny new Managed PostgreSQL server with twice the CPU and RAM. Suddenly our <code>GET /api/v1/rooms</code> endpoint became 4&times; slower! What do you investigate first?"</strong><br>
  <em>Sample answer:</em> First, check network RTT between the App VPS and Managed DB (making sure both are in the same cloud region and VPC/AZ — cross-region adds ~70–230 ms per query). Second, enable query logging / APM to count how many SQL queries that endpoint fires: an N+1 query bug (e.g., 1 + 25 queries) is invisible over 0.25 ms local Docker bridge, but explodes when multiplied by remote network RTT. Third, check connection pooling (Prisma pool / PgBouncer) so requests reuse warm TLS connections instead of opening new TCP+TLS handshakes every call.<br>
  <em>Follow-up "why":</em> "If we put PgBouncer in transaction-pooling mode, what PostgreSQL feature might break?" (Prepared statements / session-level variables or advisory locks — which is why Prisma needs <code>?pgbouncer=true</code> and a separate <code>DIRECT_URL</code> for migrations.)<br>
  <em>Common mistake:</em> Saying "upgrade the Managed DB to an even larger instance" without measuring network RTT or SQL query count.</li>

  <li><strong>[Mid / 2–3 years] "Our finance lead asks: self-hosting PostgreSQL on a VPS costs $31/month, while Managed PostgreSQL Multi-AZ costs $138/month. Why shouldn't we self-host to save $107/month?"</strong><br>
  <em>Sample answer:</em> Compare Total Cost of Ownership (TCO) and failure RTO, not just the raw infra invoice. Self-hosting requires ongoing engineering hours for OS/DB patching, WAL/PITR backup verification, monitoring, and manual failover (easily 4–6 hours/month). At a realistic company engineering rate ($25–$45/h), 4 saved hours alone equal $100–$180/month — making Managed Single-AZ or even Multi-AZ cheaper in real TCO, while cutting hardware-failure RTO from 15–45 minutes of manual recovery down to ~1–2 minutes of automatic Multi-AZ failover.<br>
  <em>Follow-up "why":</em> "When WOULD you actually recommend self-hosting PostgreSQL?" (For solo/student projects where your cash budget is tight and learning ops is the goal, when you need unsupported custom extensions/kernel tuning, or at large scale where managed markups exceed the cost of hiring dedicated DBREs.)<br>
  <em>Common mistake:</em> Answering "Managed is always better because it's modern" without quantifying engineering hours, break-even rate, or RTO/RPO.</li>

  <li><strong>[Senior / 3+ years] "Design the CDN and object storage architecture for a learning platform with public course thumbnails, paid downloadable PDFs, and authenticated user profiles — targeting &gt;85% origin offload, instant updates without stale files, zero private data leaks, and defense against cache-busting bills."</strong><br>
  <em>Sample answer:</em> Split hostnames cleanly: put public assets on a cookie-less CDN domain (<code>media.platform.com</code>) backed by zero-egress R2, using SHA-256 content-addressed immutable keys with <code>Cache-Control: public, max-age=31536000, immutable</code> so updates simply point to a new hash without purges. Keep authenticated pages/APIs on <code>api.platform.com</code> with <code>Cache-Control: private, no-store</code> so edge nodes never cache user data. Store paid PDFs in a private R2 bucket and mint short-lived presigned URLs only after server-side entitlement checks. Defend against cache-busting Denial-of-Wallet by using R2 ($0 egress) plus a CDN Cache Rule that strips unknown query strings on <code>media.platform.com</code> and rate-limits origin MISSes.<br>
  <em>Follow-up "why":</em> "What happens if an attacker shares a valid signed URL for a paid PDF in a public Telegram group?" (Anyone with the link can download until expiry — so keep signed URL TTL short, e.g. 2–5 minutes, bind or watermark PDFs per user if piracy is critical, and never cache signed URLs publicly.)<br>
  <em>Common mistake:</em> Putting everything under one domain with "Cache Everything" or relying on manual Cloudflare purges for mutable URLs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three scripts on your machine (Node 22.13+; on Node 22.5–22.12 pass <code>--experimental-sqlite</code> for Demo 3) and test how changing real parameters flips your architectural decisions:</p>
  <ol>
    <li><strong>Find the TCO flip and N+1 explosion in Demo 1:</strong> run <code>node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code> with defaults (<code>$25/h</code>, 25 rooms), then re-run at a company outsourcing rate with a heavier N+1 loop: <code>ENG_HOURLY_USD=45 N_QUERIES=50 node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code>. Compare the monthly TCO of Self-Hosted ($256) vs Managed Multi-AZ ($183), and watch how Same-AZ N+1 jumps to <code>141.7 ms</code> while SG &harr; Tokyo explodes to <code>3,650.5 ms</code>!</li>
    <li><strong>Tune edge capacity &amp; test a 90% cache-busting flood in Demo 2:</strong> run <code>EDGE_CAPACITY=1000 CACHE_BUST_RATIO=0.9 node chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</code>. Record how raising edge capacity lifts immutable hit rate from <code>81.4%</code> to <code>87.7%</code> (cutting origin misses from <code>3,718</code> to <code>2,464</code>), and see how a 90% <code>?cb=…</code> attack collapses hit rate to <code>4.9%</code> while driving S3 egress from <code>$2.10</code> to <code>$76.71</code> versus <code>$0.00</code> on R2.</li>
    <li><strong>Inspect the SQLite release audit trail in Demo 3:</strong> run <code>node chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</code>. Trace all 5 audit rows (<code>DEPLOYED</code>, <code>BLOCKED_PRE_PUSH</code>, <code>REJECTED_LOCKED</code>, <code>DEPLOYED</code>, <code>ROLLED_BACK</code>) and verify that production ends safely on immutable SHA <code>d400004</code> despite three consecutive failure scenarios.</li>
    <li><strong>Write a 1-paragraph Stage 2 decision note for LabFlow:</strong> pick your team's realistic <code>ENG_HOURLY_USD</code> (student $0/h vs company $25–$45/h), state whether LabFlow uses Self-Hosted VPS #2 or Managed PostgreSQL, name the exact region for both App and DB, and list the 3 routes your post-deploy smoke-test must check.</li>
  </ol>
  <p><strong>Done when:</strong> you can quote the exact TCO break-even hourly rates from Demo 1 (<code>&gt;$9.75/h</code> Single-AZ, <code>&gt;$26.75/h</code> Multi-AZ), explain why immutable SHA-256 keys outperform 60-second TTLs in Demo 2 (<code>81.4%</code> vs <code>56.2%</code> hit rate), and confirm Demo 3 finishes with <code>Trang thai production cuoi cung: SHA=d400004</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Database</span><span class="v">A cloud-hosted database service (RDS, Cloud SQL, Neon) where the provider automates backups, PITR, OS patching, and Multi-AZ failover for a monthly markup.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">The true cost of an infrastructure choice: raw cloud/VPS bill PLUS ongoing engineering hours spent patching, monitoring, backing up, and recovering it.</span></div>
  <div class="kv"><span class="k">N+1 Query Amplification</span><span class="v">The latency explosion that occurs when moving a database across a network multiplies every extra SQL round-trip inside a loop by network RTT.</span></div>
  <div class="kv"><span class="k">Origin Offload</span><span class="v">The percentage of requests or bytes served directly by the CDN edge without hitting the origin store (e.g. <code>81.4%</code> offloaded from R2 in Demo 2 Scenario 3 — distinct from the <code>100%</code> VPS media read-bandwidth relief gained by making R2 the origin instead of the App VPS).</span></div>
  <div class="kv"><span class="k">Content-Addressed / Immutable Key</span><span class="v">An object key containing a hash of the file's bytes (e.g. SHA-256), enabling 1-year <code>immutable</code> caching with zero stale-file bugs or CDN purges.</span></div>
  <div class="kv"><span class="k">Cache-Busting</span><span class="v">Appending random query strings (<code>?cb=123</code>) to force CDN cache misses, driving up origin load and S3 egress charges.</span></div>
  <div class="kv"><span class="k">Build Plane vs Runtime Plane</span><span class="v">Keeping compilation and Docker image building completely off the production VPS so live servers only pull verified immutable artifacts.</span></div>
  <div class="kv"><span class="k">Pre-Push Boot Gate</span><span class="v">Starting the freshly built container on the build machine and verifying its health check BEFORE pushing to the registry — catching runtime mismatches (like musl vs glibc) at zero prod downtime.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate before you replicate:</strong> Stage 2 moves media to R2 + CDN, builds off-box, and splits PostgreSQL onto its own tier — removing resource contention today and unlocking stateless multi-server scaling in Stage 3.</li>
  <li><strong>Choose Managed vs Self-Hosted PostgreSQL with TCO, not gut feeling:</strong> Raw infra favors self-hosting ($31 vs $70–$138/mo), which makes sense for student/solo budgets ($0/h). Once engineer time exceeds ~$10–$27/h, Managed PostgreSQL wins on TCO while giving automated PITR and ~1–2 min Multi-AZ failover.</li>
  <li><strong>Respect the network hop when splitting DB:</strong> Always colocate App and DB in the same region/VPC, enforce TLS + private allowlists, enable connection pooling, and squash N+1 loops before cutover — otherwise splitting the DB can make endpoints slower.</li>
  <li><strong>Pair R2 with immutable SHA-256 keys and query-string rules:</strong> Offloading media frees 100% of VPS media read bandwidth; immutable keys raise CDN origin offload without purges; zero-egress R2 + query-string stripping blocks cache-busting bills; and <code>Cache-Control: private, no-store</code> stops private data leaks.</li>
  <li><strong>Treat your production VPS as a pull-only runner:</strong> Build off-box, pin exact Git SHA (never <code>:latest</code> or push-time <code>HEAD</code>), enforce a pre-push boot gate, serialize deploys with an atomic lock, and run post-deploy GET smoke-tests with automatic rollback.</li>
  <li><strong>Next step:</strong> Now that your database, media, and builds live cleanly outside the App VPS, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3 (Stage 3)</a> shows how to make your app truly stateless and scale horizontally behind a load balancer.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Official reference on zero-egress object storage, custom domains with CDN caching, Bucket Lock, and S3-compatible APIs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative docs on TLS client connections (sslmode=verify-full), logical replication for low-downtime migrations, and WAL archiving.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering articles on safe deployments, automated rollback gates, static stability, and isolating failure domains in production.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Classic open-source reference covering CDNs (push vs pull), object storage offloading, and step-by-step scaling architectures.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Release Engineering</span><span class="lc-sub">Free official book explaining hermetic off-box builds, immutable artifacts, and automated release verification gates.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Giai đoạn 2 — Tách CSDL, thêm CDN và Build ngoài máy chủ</span>
<h2>Giai đoạn 2: tách CSDL, thêm CDN và lưu trữ đối tượng — và đẩy việc build khỏi máy chủ chạy production</h2>
<p class="lead">Khi một VPS bắt đầu chạm trần RAM, ổ cứng SSD hay băng thông, phản xạ quen thuộc của người mới là thuê thêm máy chủ ứng dụng thứ hai đặt sau bộ cân bằng tải (load balancer). Cách đó vỡ ngay lập tức vì cả hai máy vẫn giành giật chung một PostgreSQL nằm trong VPS số 1 và thư mục tải tệp cục bộ. Giai đoạn 2 giải đúng điều kiện tiên quyết trước: đẩy <strong>ảnh/video và tệp tĩnh</strong> lên lưu trữ đối tượng (object storage) + mạng phân phối nội dung (CDN), đẩy việc <strong>dựng ảnh (build) Docker</strong> sang máy khác để máy chủ chỉ chạy, và tách <strong>PostgreSQL</strong> sang tầng riêng hoặc dịch vụ quản lý sẵn (Managed Database) — mọi quyết định đều có con số Tổng chi phí sở hữu (TCO), độ trễ mạng và chương trình chạy thử.</p>

<p>Quay lại hình ảnh quán ăn gia đình ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1</a>. Giai đoạn 1 là căn bếp nhỏ nơi bếp nấu, kho lạnh giữ nguyên liệu, quầy nước đóng chai và xưởng mộc sửa bàn ghế đều chen chúc trong một phòng. Trước khi mơ mở chi nhánh thứ hai (Giai đoạn 3), Giai đoạn 2 tách riêng những việc đang cản chân nhau: bạn đặt nước lạnh và thực đơn in sẵn ra các <strong>quầy nhỏ ngay đầu ngõ, tiếp hàng từ kho lớn giá rẻ</strong> (CDN + Cloudflare R2) để khách không phải chen vào bếp chỉ để lấy chai nước; bạn dời xưởng mộc và khâu sơ chế sang <strong>nhà xưởng riêng bên ngoài</strong> (máy build riêng) để mạt cưa không bao giờ rơi vào nồi nước dùng; và bạn dời kho lạnh cùng cuốn sổ cái sang <strong>phòng lạnh riêng</strong> (PostgreSQL tách riêng / Managed) để hơi nóng bếp nấu không làm hỏng thực phẩm. Cái giá phải trả? Đi bộ qua hành lang sang phòng lạnh mất thêm vài giây mỗi chuyến — nếu đầu bếp chạy đi chạy lại 26 lần chỉ để nấu một món (lỗi truy vấn <code>N+1</code>), tách phòng lạnh lại khiến món ăn ra <em>chậm hơn</em> cho tới khi bạn sửa cách lấy nguyên liệu.</p>

<div class="callout ok"><p><strong>Bạn đang ở đâu trong Chương 2:</strong> Ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1 (Giai đoạn 1)</a> bạn đã biết một VPS gia cố tốt đi được bao xa và vì sao sao lưu ngoài máy là bước số 0. Ở <strong>Giai đoạn 2</strong> này, bạn tách ba phần nặng nhất ra khỏi VPS đó — tạo đúng nền móng bắt buộc trước khi <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3 (Giai đoạn 3)</a> đặt nhiều máy chủ ứng dụng không trạng thái sau load balancer.</p></div>

<h3>1. Vì sao phải tách ba thứ này TRƯỚC khi thêm máy chủ ứng dụng thứ hai?</h3>

<p>Một VPS ở Giai đoạn 1 gộp bốn kiểu tải hoàn toàn trái ngược trên cùng một bo mạch chủ: <strong>xử lý request động</strong> (Next.js + Express, CPU giật theo đợt), <strong>lưu trữ dữ liệu có trạng thái</strong> (PostgreSQL, đói RAM và tốc độ đọc/ghi đĩa SSD IOPS), <strong>truyền tệp tĩnh dung lượng lớn</strong> (ảnh/video, ăn băng thông mạng), và <strong>biên dịch/đóng gói</strong> (Docker build, vọt RAM và phình đĩa đột ngột). Khi bốn thứ ở chung một nhà, một cơn sốt của bên này sẽ giết chết bên kia: build Next.js kích hoạt bộ diệt tiến trình hết bộ nhớ OOM Killer (<code>Exited (137)</code>) giết luôn Express, một video lên xu hướng làm nghẽn card mạng, hay nhịp ghi đĩa của PostgreSQL kéo đơ phản hồi web.</p>

<p>Giai đoạn 2 chia hệ thống thành bốn mặt phẳng (plane — tầng chức năng tách biệt) chuyên môn hoá — để ý là tầng ứng dụng lúc này VẪN chỉ cần một VPS gọn nhẹ cho tới Giai đoạn 3:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng Biên &amp; Media</span><span class="lz-v"><strong>Cloudflare CDN (Edge PoP — điểm đặt máy chủ biên gần người dùng) &rarr; Cloudflare R2 (Object Storage — kho lưu trữ đối tượng)</strong>: phục vụ toàn bộ ảnh khoá học, PDF, sơ đồ LabFlow và video ngay từ biên gần khách, kéo gốc từ R2 không tính phí băng thông ra. Không một byte media nào chạm vào App VPS ở chiều đọc (<code>GET</code>) — còn chiều tải lên (<code>POST</code>/<code>PUT</code>) cũng đạt 0 byte qua VPS khi chuyển sang presigned upload thẳng lên R2 (học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Build (Ngoài VPS)</span><span class="lz-v"><strong>Máy Build riêng (máy nhà 12 nhân / 31 GB hoặc CI Runner — máy chạy quy trình tự động) &rarr; Container Registry (kho chứa ảnh Docker)</strong>: biên dịch TypeScript/Next.js, chạy chốt kiểm khởi động ảnh, rồi đẩy tạo tác bất biến <code>image@sha256:…</code>. VPS chạy thật không bao giờ chạy <code>npm run build</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Chạy Ứng dụng</span><span class="lz-v"><strong>App VPS (nginx + Next.js + Express/Prisma + Redis)</strong>: được giải phóng khỏi lưu lượng media, bộ đệm build Docker và sự tranh chấp RAM/IOPS của PostgreSQL. Chỉ kéo ảnh Docker đã kiểm về tráo và chuyên tâm xử lý HTML/JSON động.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Cơ sở dữ liệu</span><span class="lz-v"><strong>PostgreSQL tách riêng hoặc Managed PostgreSQL (mạng riêng VPC — Virtual Private Cloud trong cùng vùng)</strong>: toàn bộ RAM dành riêng cho <code>shared_buffers</code> và bộ đệm đĩa hệ điều hành, SSD IOPS độc lập, sao lưu WAL &amp; PITR tự động, kết nối qua mã hoá TLS và danh sách IP cho phép (không bao giờ mở <code>0.0.0.0/0</code>).</span></div>
</div>

<p>Nhìn bảng đánh đổi của từng bước tách — luôn nhớ nguyên tắc Chương 1: mỗi lần tách gỡ được một nút thắt cũ nhưng sẽ sinh ra một <em>khoản thuế vận hành mới</em> bạn phải tính trước:</p>

<table>
  <thead>
    <tr>
      <th>Bước tách ở Giai đoạn 2</th>
      <th>Thứ rời khỏi App VPS</th>
      <th>Lợi ích chính (đo được)</th>
      <th>Đánh đổi / kiểu hỏng mới sinh ra</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Ảnh/video &amp; tệp tĩnh &rarr; R2 + CDN</strong></td>
      <td>Ảnh, PDF, video, gói JS/CSS bất biến</td>
      <td>Gỡ 100% băng thông đọc và dung lượng đĩa media khỏi VPS; độ trễ biên giảm còn ~20–30 ms</td>
      <td>Kỷ luật vô hiệu hoá cache (khoá bất biến), tách rõ dữ liệu công khai và riêng tư, rủi ro bị phá cache</td>
    </tr>
    <tr>
      <td><strong>2. Build &rarr; Máy khác + Registry</strong></td>
      <td>Trình biên dịch TypeScript/Next.js, cache build Docker (từng phình 7,6 GB trên <code>cuongthai.com</code>)</td>
      <td>Xoá sổ lỗi OOM (<code>Exit 137</code>) và đầy đĩa (<code>ENOSPC</code>) lúc build; tạo tác theo mã SHA tái lập được</td>
      <td>Phụ thuộc registry, rủi ro lệch kiến trúc CPU hoặc thư viện C (macOS arm64 vs Linux amd64, musl vs glibc)</td>
    </tr>
    <tr>
      <td><strong>3. PostgreSQL &rarr; Máy riêng / Managed DB</strong></td>
      <td>RAM CSDL (<code>shared_buffers</code>), ghi nhật ký WAL, I/O sao lưu</td>
      <td>Nâng cấp dọc App và DB độc lập, có tuỳ chọn Multi-AZ sẵn sàng cao, mở khoá Giai đoạn 3 nhiều app server</td>
      <td>Độ trễ mạng khứ hồi (RTT) cho mọi câu SQL (khuếch đại lỗi N+1!), cấu hình mạng riêng + TLS, hoá đơn tháng cao hơn</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Hãy làm đúng thứ tự ba bước này!</strong> Đẩy media lên R2 + CDN và chuyển việc build ra máy khác cực kỳ rẻ (thường $0–$5/tháng) và gần như không trả giá độ trễ — đó là lý do <code>cuongthai.com</code> đã tách luôn hai thứ này ngay từ khi vẫn chạy trên một VPS 6 GB. Tách PostgreSQL sang máy riêng là bước đắt tiền nhất và nhạy cảm độ trễ nhất, nên bạn chỉ làm <em>khi</em> RAM/IOPS CSDL thật sự tranh chấp, hợp đồng đòi độ sẵn sàng cao, hoặc bạn chuẩn bị bước sang Giai đoạn 3.</p></div>

<h3>2. Tách CSDL: Managed PostgreSQL hay tự vận hành trên VPS thứ hai?</h3>

<p>Khi PostgreSQL bắt đầu đánh nhau với Express và Next.js để tranh RAM hoặc IOPS đĩa SSD — hoặc đội cần chuyển dự phòng tự động (automatic failover) và Phục hồi theo thời điểm (PITR — Point-in-Time Recovery) mà không muốn cuối tuần nào cũng ngồi vá Linux — bạn tách PostgreSQL ra khỏi App VPS. Ngay lập tức bạn đụng hai câu hỏi thực chiến: <strong>(1) Thuê Managed PostgreSQL hay tự cài PostgreSQL trên VPS thứ hai?</strong> và <strong>(2) Độ trễ API đổi ra sao ngay giây phút câu SQL phải chạy qua dây mạng?</strong></p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud Fundamentals — 6.1 RDS cho PostgreSQL</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2 Sao lưu, Multi-AZ và bản đọc</a>, và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Pool: trong app, và đứng trước app</a>: bạn đã biết cách khởi tạo máy chủ RDS và cách PgBouncer gộp kết nối đứng trước PostgreSQL. Bài này không lặp lại thao tác bấm bảng điều khiển đó — mà đi thẳng vào <strong>mô hình ra quyết định System Design</strong>: Tổng chi phí sở hữu (TCO) có tính giờ công kỹ sư, điểm hoà vốn theo mức lương giờ, và phép toán độ trễ mạng khiến nhiều đội bất ngờ ngay sau khi tách CSDL.</p></div>

<h4>Managed PostgreSQL so với Tự vận hành PostgreSQL — bảng đánh đổi thẳng thắn</h4>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Tự cài PostgreSQL trên VPS #2</th>
      <th>Managed PostgreSQL (RDS, DigitalOcean, Neon, Supabase)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Hoá đơn hạ tầng hằng tháng</strong></td>
      <td>Thấp nhất (~$20–$40/tháng cho 4 vCPU / 8 GB + kho R2 sao lưu)</td>
      <td>Cao hơn 2&times;–5&times; (~$65–$140+/tháng cùng cỡ RAM, đặc biệt khi bật Multi-AZ)</td>
    </tr>
    <tr>
      <td><strong>Sao lưu &amp; PITR</strong></td>
      <td>Bạn tự cài, giám sát, mã hoá và diễn tập <code>pgBackRest</code>/lưu WAL</td>
      <td>Tích hợp sẵn chụp định kỳ + lưu WAL liên tục khôi phục tới từng giây</td>
    </tr>
    <tr>
      <td><strong>Sẵn sàng cao (Multi-AZ — đa vùng sẵn sàng)</strong></td>
      <td>Rất phức tạp để chạy an toàn (Patroni + etcd + cơ chế cô lập chống tách não split-brain)</td>
      <td>Một ô tích chọn: máy dự phòng đồng bộ ở trung tâm dữ liệu khác, tự chuyển mạch ~1–2 phút</td>
    </tr>
    <tr>
      <td><strong>Vá bảo mật &amp; nâng cấp</strong></td>
      <td>Bạn tự vá Ubuntu/Debian, OpenSSL và bản vá nhỏ PostgreSQL định kỳ</td>
      <td>Nhà cung cấp tự vá HĐH và bản vá nhỏ CSDL trong khung giờ bảo trì</td>
    </tr>
    <tr>
      <td><strong>Tinh chỉnh &amp; phần mở rộng (extension)</strong></td>
      <td>Toàn quyền superuser và hệ tệp; cài được mọi extension lạ hoặc chỉnh nhân Linux</td>
      <td>Giới hạn quyền superuser; chỉ dùng các extension và tham số nhà cung cấp hỗ trợ</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất khi nào</strong></td>
      <td>Đồ án sinh viên, dự án cá nhân ít ngân sách nhưng vững Linux/DB, hoặc quy mô cực lớn có đội chuyên trách DBRE (Database Reliability Engineering — kỹ sư độ tin cậy CSDL)</td>
      <td>Đội 2–50 kỹ sư đang làm sản phẩm/OJT, nơi 1 giờ công kỹ sư đắt hơn phần chênh lệch phí managed</td>
    </tr>
  </tbody>
</table>

<h4>"Thuế ẩn" của việc tách CSDL: Độ trễ khứ hồi mạng (RTT) &times; Khuếch đại lỗi N+1</h4>

<p>Ở Giai đoạn 1, PostgreSQL nằm chung nhân Linux với Express — một vòng đi-về qua mạng <code>bridge</code> của Docker chỉ tốn khoảng <strong>0,25 ms</strong>. Sang Giai đoạn 2, mỗi câu SQL phải rời card mạng App VPS, đi qua bộ chuyển mạch, tới máy chủ DB, thực thi rồi quay lại. Dù đặt trong cùng một vùng sẵn sàng (AZ — Availability Zone) qua mạng riêng VPC, thời gian khứ hồi mạng (RTT — Round-Trip Time) đã tăng lên <strong>~1,0–1,5 ms</strong>; sang AZ kế bên là <strong>~2–3 ms</strong>; còn nếu lỡ tay đặt Managed DB ở vùng địa lý khác (ví dụ App VPS ở Singapore nhưng DB ở Tokyo hoặc US-East), RTT vọt lên <strong>~70 ms–230 ms</strong>.</p>

<p>Với một endpoint viết gọn chỉ chạy 2 câu SQL (dùng <code>JOIN</code> hoặc <code>WHERE id IN (...)</code>), thêm 1 ms mỗi câu gần như không ai thấy. Nhưng với một endpoint Prisma/ORM dính <strong>lỗi truy vấn N+1</strong> (1 câu lấy 25 phòng lab LabFlow + vòng lặp chạy thêm 25 câu lấy lịch đặt của từng phòng = 26 chuyến đi-về nối tiếp), tách CSDL sẽ nhân độ trễ mạng đó lên <strong>26 lần</strong>!</p>

<h4>Demo 1 — Bộ tính TCO tách CSDL &amp; Khuếch đại độ trễ N+1 (chạy thật trên Node 22+)</h4>
<p>Chạy tệp <code>chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code> (không cần cài gói ngoài). Bạn có thể thay mọi giả định qua biến môi trường (<code>ENG_HOURLY_USD</code>, <code>OPS_HOURS_SELF</code>, <code>OPS_HOURS_MGD</code>, <code>N_QUERIES</code>, <code>SQL_EXEC_MS</code>) để thử cho đúng công ty hoặc đồ án của mình:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</span>
<span class="tok-comment">// Phan A: Tong chi phi so huu TCO (Tu cai VPS #2 vs Managed Single-AZ vs Managed Multi-AZ)</span>
<span class="tok-comment">// Phan B: Thue do tre mang (RTT) nhan voi loi N+1 qua 5 mo hinh mang</span>
<span class="tok-comment">// Thu doi gia dinh: ENG_HOURLY_USD=45 N_QUERIES=50 node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</span>

const ENG_HOURLY_USD = Number(process.env.ENG_HOURLY_USD ?? 25);
const OPS_HOURS_SELF = Number(process.env.OPS_HOURS_SELF ?? 5);
const OPS_HOURS_MGD = Number(process.env.OPS_HOURS_MGD ?? 1);
const N_QUERIES = Number(process.env.N_QUERIES ?? 25);
const SQL_EXEC_MS = Number(process.env.SQL_EXEC_MS ?? 1.5);

const dbOptions = [
  { name: 'A. Tu cai PG tren VPS #2 (4 vCPU/8 GB)', infraUsd: 28, backupUsd: 3, opsHours: OPS_HOURS_SELF, haNote: 'Single-AZ, failover tay (RTO 15-45 phut)' },
  { name: 'B. Managed PG Single-AZ (2 vCPU/4 GB)', infraUsd: 65, backupUsd: 5, opsHours: OPS_HOURS_MGD, haNote: 'Single-AZ, PITR tu dong (RTO 5-15 phut)' },
  { name: 'C. Managed PG Multi-AZ (2 vCPU/4 GB x2)', infraUsd: 130, backupUsd: 8, opsHours: OPS_HOURS_MGD, haNote: 'Multi-AZ standby, failover tu dong (~1-2 phut)' },
];
<span class="tok-comment">// Phan A in hoa don ha tang, gio ops, TCO thang/nam va diem hoa von gia gio cong ky su.</span>
<span class="tok-comment">// Phan B so sanh JOIN (2 SQL) vs N+1 (1 + N_QUERIES SQL) tu Cung 1 VPS toi Dat nham region.</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — phép tính xác định, máy bạn ra đúng y hệt với bộ giả định mặc định):</p>
<div class="out">=== DEMO 1: TACH POSTGRESQL — TCO (TU VAN HANH VS MANAGED) &amp; THUE DO TRE MANG ===
Gia dinh tham chieu: ENG_HOURLY_USD=$25/h | OPS_HOURS_SELF=5h/th | OPS_HOURS_MGD=1h/th
                     N_QUERIES=25 truy van con | SQL_EXEC_MS=1.5 ms/truy van
(Don gia ha tang la muc tham chieu de mo hinh hoa — thay bang bang gia nha cung cap cua ban)

--- PHAN A: SO SANH HOA DON HA TANG VS TONG CHI PHI SO HUU (TCO) ---
Phuong an                                | Ha tang/th | Gio ops | TCO/thang | TCO 12 thang | San sang &amp; Failover
-----------------------------------------+------------+---------+-----------+--------------+-----------------------------------------------
A. Tu cai PG tren VPS #2 (4 vCPU/8 GB)   | $       31 |     5 h | $     156 | $       1872 | Single-AZ, failover tay (RTO 15-45 phut)
B. Managed PG Single-AZ (2 vCPU/4 GB)    | $       70 |     1 h | $      95 | $       1140 | Single-AZ, PITR tu dong (RTO 5-15 phut)
C. Managed PG Multi-AZ (2 vCPU/4 GB x2)  | $      138 |     1 h | $     163 | $       1956 | Multi-AZ standby, failover tu dong (~1-2 phut)

Diem hoa von TCO (khi giam duoc 4 gio ops/thang):
  - Managed Single-AZ re hon tu van hanh khi 1 gio ky su &gt; $9.75/h
  - Managed Multi-AZ  re hon tu van hanh khi 1 gio ky su &gt; $26.75/h
  -&gt; Voi sinh vien/du an ca nhan (gio cong = $0/h): Tu van hanh ($31/th) re hon Managed Single-AZ ($70/th) 2.26x.
  -&gt; Voi doi cong ty ($25/h): Tu van hanh ton $156/th vs Managed Single-AZ $95/th.

--- PHAN B: THUE DO TRE MANG KHI TACH CSDL (SO SANH TOI UU (2 SQL) VS N+1) ---
Gia su endpoint /api/v1/rooms tra 25 phong:
  - Toi uu (JOIN / WHERE id IN): 2 truy van SQL
  - Dinh loi N+1 (1 + 25 vong lap): 26 truy van SQL

Mo hinh mang                           | RTT (ms) | JOIN (2 SQL) | N+1 (26 SQL) | Tang do tre | Danh gia
---------------------------------------+----------+--------------+--------------+-------------+-------------------------
1. Cung 1 VPS (Docker bridge)          |     0.25 |       7.5 ms |      49.5 ms |        x6.6 | OK (trong ngan sach p95)
2. Tach CSDL cung AZ (VPC rieng)       |     1.20 |       9.4 ms |      74.2 ms |        x7.9 | OK (trong ngan sach p95)
3. Tach CSDL khac AZ (cung region)     |     2.80 |      12.6 ms |     115.8 ms |        x9.2 | CHAM — can sua N+1 ngay
4. Dat nham region gan (SG &lt;-&gt; Tokyo)  |    70.00 |     147.0 ms |    1863.0 ms |       x12.7 | VO NGAN SACH (&gt;250 ms)
5. Dat nham region xa (SG &lt;-&gt; US-East) |   230.00 |     467.0 ms |    6023.0 ms |       x12.9 | VO NGAN SACH (&gt;250 ms)</div>

<p>Đọc kỹ hai bảng số liệu đó — chúng giải đáp ngay hai câu chuyện đời thực khiến rất nhiều dev junior bối rối:</p>
<ul>
  <li><strong>Vì sao sinh viên và công ty chọn ngược nhau mà CẢ HAI ĐỀU ĐÚNG:</strong> Với đồ án cá nhân hay sinh viên (giờ công tự làm tính $0/h), tự cài PostgreSQL trên VPS ($31/tháng) rẻ hơn Managed Single-AZ ($70/tháng) tới <strong>2,26 lần</strong>. Nhưng khi vào công ty nơi giờ công kỹ sư tính $25–$45/h, Managed Single-AZ thắng ngay khi giá giờ công vượt <strong>$9,75/h</strong> — và ở mức $45/h thì ngay cả <strong>Managed Multi-AZ tự chuyển dự phòng ($183/tháng TCO)</strong> cũng rẻ hơn tự vận hành ($256/tháng TCO)!</li>
  <li><strong>Vì sao "nâng lên máy DB riêng mạnh gấp đôi" mà API lại chậm đi 2&times;–20&times;:</strong> Khi còn trên 1 VPS, lỗi N+1 trên 25 phòng ẩn mình ở mức <code>49,5 ms</code>. Chỉ cần tách DB sang AZ khác (<code>2,8 ms</code> RTT), đúng dòng code đó tụt xuống <code>115,8 ms</code>. Còn nếu đặt nhầm Managed DB ở Tokyo trong khi VPS ở Singapore (<code>70 ms</code> RTT), trang web sập xuống <strong>1.863,0 ms</strong> — và <strong>6,0 giây</strong> nếu lệch sang tận bờ Đông nước Mỹ (US-East, <code>230 ms</code> RTT)!</li>
</ul>

<h4>Gia cố chuỗi kết nối App &rarr; PostgreSQL từ xa (cấu hình minh hoạ)</h4>
<p>Ngay khi PostgreSQL rời mạng nội bộ Docker, chuỗi kết nối, tham số role CSDL và tường lửa BẮT BUỘC phải đổi: xác thực nghiêm chứng chỉ TLS, đặt trần kích thước pool, thời gian chờ kết nối/pool báo lỗi nhanh (fail-fast) và giới hạn thời gian chạy câu SQL (<code>statement_timeout</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Cau hinh minh hoa DATABASE_URL, statement_timeout va mang rieng Giai doan 2 cho Express + Prisma</span>
<span class="tok-comment"># (Doan nay khong chay trong bai — can may chu PostgreSQL/PgBouncer tu xa that; tac dong do tre da mo phong o Demo 1.)</span>

<span class="tok-comment"># 1. Ket noi qua ten mien noi bo VPC (khop SAN chung chi DB), TUYET DOI KHONG dung IP cong khai hay IP tran khi kiem hostname TLS</span>
<span class="tok-comment"># 2. Engine Rust cua Prisma dung sslmode=require&amp;sslaccept=strict&amp;sslcert=&lt;duong dan tinh tu ./prisma/&gt;</span>
<span class="tok-comment">#    (Mac dinh Prisma la accept_invalid_certs va KHONG ho tro sslrootcert cua libpq;</span>
<span class="tok-comment">#     neu dung @prisma/adapter-pg / node-postgres thi truyen ssl: { rejectUnauthorized: true, ca } trong ma.</span>
<span class="tok-comment">#     Luu y: sslmode=verify-full&amp;sslrootcert=/etc/certs/pg-ca.crt la cu phap cua psql/libpq.)</span>
<span class="tok-comment"># 3. connection_limit=12 gioi han so ket noi moi app; connect_timeout va pool_timeout bao loi nhanh khi ket noi/pool tac</span>
DATABASE_URL="postgresql://labflow_app:STRONG_SECRET@pg-internal.labflow.vpc:6432/labflow?sslmode=require&amp;sslaccept=strict&amp;sslcert=../certs/pg-ca.crt&amp;pgbouncer=true&amp;connection_limit=12&amp;connect_timeout=5&amp;pool_timeout=5"

<span class="tok-comment"># Chuoi ket noi truc tiep cong 5432 (bo qua transaction pooling cua PgBouncer khi chay prisma migrate deploy)</span>
DIRECT_URL="postgresql://labflow_migrator:MIGRATOR_SECRET@pg-internal.labflow.vpc:5432/labflow?sslmode=require&amp;sslaccept=strict&amp;sslcert=../certs/pg-ca.crt&amp;connect_timeout=10"

<span class="tok-comment"># 4. Cat cau SQL chay lau o cap role DB (connect_timeout/pool_timeout KHONG cat cau SQL; nhat quan voi Bai 1.2):</span>
<span class="tok-comment"># ALTER ROLE labflow_app SET statement_timeout = '5s';</span>

<span class="tok-comment"># 5. Luat tuong lua tren may DB (CHI cho IP rieng 10.20.0.10 cua App VPS vao cong 6432 cho PgBouncer &amp; 5432 cho DIRECT_URL; chan 0.0.0.0/0):</span>
<span class="tok-comment"># ufw allow from 10.20.0.10 to any port 6432 proto tcp</span>
<span class="tok-comment"># ufw allow from 10.20.0.10 to any port 5432 proto tcp</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt App VPS ở nhà cung cấp A (Singapore) rồi thuê gói Managed DB miễn phí/giá rẻ ở nhà cung cấp B (US-East), xong lại đổ lỗi cho Prisma chậm.</strong> Gọi SQL xuyên vùng (cross-region) cộng thêm ~70–230 ms vào <em>mọi</em> chuyến đi-về, nhân lỗi N+1 thành độ trễ hàng giây, và còn có nguy cơ mất thêm phí băng thông xuyên cloud. Luôn đặt App VPS và PostgreSQL ở <strong>cùng một vùng địa lý (same region)</strong> — tốt nhất cùng VPC/AZ, rà soát xoá lỗi N+1 <em>trước</em> ngày chuyển đổi, và giữ một <code>DIRECT_URL</code> riêng để chạy migration nếu đứng sau PgBouncer ở chế độ transaction pooling.</p></div>

<h3>3. Ảnh, video và tệp tĩnh lên R2 + CDN: tách băng thông bằng con số</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">Object Storage — 3.1 Ba loại URL: API, CDN, signed</a> (cùng <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">2.1 Zero egress: giá của R2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy lên VPS — 12.4 CDN và tệp tĩnh</a>, và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-1-cdn">Networking cho developer — 8.1 CDN hoạt động thế nào</a>): bạn đã nắm rõ khác biệt giữa ba loại URL (API endpoint, tên miền riêng qua CDN, signed URL), lý do CSDL lưu <code>key</code> thay vì URL đầy đủ, và bảng giá Class A/B cùng ưu thế miễn phí băng thông ra của R2. Bài này KHÔNG giảng lại phần URL hay bảng giá lẻ đó — mà đi sâu ở tầm <strong>kiến trúc hệ thống</strong>: chuyển kho gốc media sang R2 giải phóng 100% băng thông đọc media khỏi VPS ra sao, biên CDN gánh được bao nhiêu tải thay kho gốc R2 (<em>Origin Offload — giảm tải kho gốc</em>), cách <strong>khoá bất biến theo nội dung (content-addressed immutable key)</strong> đẩy tỉ lệ trúng cache mà không cần purge rủi ro, và cách chống đòn phá cache đốt ví.</p></div>

<p>Vì sao tách media là bước có tỉ suất lợi nhuận trên chi phí cao nhất trong toàn bộ System Design? Bởi tệp media lớn gấp <strong>10&times; tới 1.000&times;</strong> phản hồi JSON của API (danh sách phòng JSON chỉ ~4 KB; một ảnh thiết bị LabFlow ~350 KB; một đoạn video hướng dẫn 3 phút đã trên 30 MB) lại có đặc tính <strong>đọc cực nhiều và dùng chung cho hàng nghìn người</strong>. Để App VPS phục vụ media sẽ đốt cùng lúc ba tài nguyên quý: ổ cứng SSD (giành chỗ với WAL của PostgreSQL), băng thông ra (egress cap và nghẽn card mạng), và các kết nối socket mở của nginx/Node bị giữ chặt để nhỏ giọt byte tới máy di động mạng yếu.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trước (VPS)</span><span class="lz-t">Trình duyệt &rarr; nginx/Express &rarr; SSD VPS</span><span class="lz-d">Mỗi sinh viên tải sơ đồ LabFlow 350 KB lại chiếm card mạng VPS, ăn dung lượng/egress VPS và phải đi tận về một trung tâm dữ liệu (~145 ms p95).</span></div>
  <div class="lz-step"><span class="lz-k">GĐ 2 · HIT</span><span class="lz-t">Trình duyệt &rarr; Điểm biên CDN (HIT)</span><span class="lz-d">Máy chủ biên gần nhất (PoP tại Hà Nội/TP.HCM/Singapore) trả ngay ảnh đã đệm trong ~24 ms. Cả R2 lẫn App VPS đều không nhận một gói tin nào.</span></div>
  <div class="lz-step"><span class="lz-k">GĐ 2 · MISS</span><span class="lz-t">Điểm biên CDN &rarr; Kho gốc Cloudflare R2</span><span class="lz-d">Chỉ khi trượt cache (MISS), điểm biên mới kéo đúng một lần từ R2 (0 đồng egress!), lưu đệm suốt 1 năm rồi trả khách. App VPS vẫn gánh <strong>0 request và 0 byte</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">API Động</span><span class="lz-t">Trình duyệt &rarr; CDN (Đi qua) &rarr; App VPS</span><span class="lz-d">Các route JSON cần đăng nhập gắn <code>Cache-Control: private, no-store</code> đi thẳng về Express — lúc này 100% CPU/RAM/card mạng của VPS chỉ phục vụ nghiệp vụ.</span></div>
</div>

<h4>Hai nguyên tắc thiết kế bộ đệm phân biệt hệ CDN vững với thảm hoạ cache</h4>
<ol>
  <li><strong>Khoá bất biến theo nội dung (Content-Addressed Immutable Key) cho tài sản công khai:</strong> Đừng bao giờ ghi đè tệp <code>/diagrams/iot-room.webp</code> tại chỗ rồi cầu mong CDN sớm hết hạn. Hãy gắn một đoạn mã băm SHA-256 ngắn của nội dung tệp vào tên khoá (<code>labflow/diagrams/iot-room.1b7de603aba4.webp</code>) kèm header <code>Cache-Control: public, max-age=31536000, immutable</code>. Khi tải bản vẽ mới, mã băm đổi sang tên mới, bạn chỉ đổi chuỗi key trong PostgreSQL/HTML — mọi trình duyệt tải bản mới ngay lập tức, không bao giờ kẹt tệp cũ, không cần gọi lệnh xoá cache (purge) thủ công, và tỉ lệ trúng cache đạt tối đa!</li>
  <li><strong>Tách rạch ròi tên miền công khai và lưu lượng đăng nhập:</strong> Đặt tài sản công khai trên một tên miền phụ không mang cookie (ví dụ <code>media.tenmiencuaban.com</code> nối thẳng R2). Giữ API cần xác thực và trang cá nhân ở <code>api.tenmiencuaban.com</code> với <code>Cache-Control: private, no-store</code>. Với tệp trả phí/riêng tư (như báo cáo riêng của LabFlow), tuyệt đối không bỏ vào bucket công khai — hãy cấp URL có chữ ký ngắn hạn (presigned URL) sau khi Express kiểm quyền (học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>).</li>
</ol>

<h4>Demo 2 — Mô phỏng thật LRU CDN Edge Cache theo phân bố Zipf, băm SHA-256 &amp; chống phá cache</h4>
<p>Chạy tệp <code>chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</code> (dùng <code>node:crypto</code> tích hợp sẵn, bộ sinh ngẫu nhiên cố định để tái lập 100%). Chương trình phát lại 20.000 lượt tải trong giờ cao điểm trên 2.000 tệp media LabFlow (trung bình 350 KB) theo <strong>phân bố nóng-lạnh Zipf</strong> (đặc trưng ngoài đời thực khi một nhóm nhỏ ~10–20% ảnh/bài mở đầu khoá chiếm phần lớn tổng lượt tải, còn phần đuôi dài ít ai mở) đi qua bộ đệm biên <strong>LRU</strong> (<em>Least Recently Used</em> — bộ đệm có sức chứa cố định 600 tệp, đầy chỗ thì đẩy tệp lâu nhất chưa ai xem ra để nhường chỗ cho tệp mới), chứng minh đặt tên bất biến bằng SHA-256, và mô phỏng đòn tấn công phá cache 80% <code>?cb=ngẫu-nhiên</code> giữa S3 và R2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span>
<span class="tok-comment">// Phan A: Bo dem LRU Edge Cache chay tren 20.000 luot Zipf (Khong CDN vs TTL 60s vs Key bat bien 1 nam)</span>
<span class="tok-comment">// Phan B: Content-addressing bang SHA-256 that (node:crypto)</span>
<span class="tok-comment">// Phan C: Tan cong pha cache (?cb=ngau-nhien) so sanh egress S3 vs R2 + bo loc query string</span>
<span class="tok-comment">// Thu doi gia dinh: EDGE_CAPACITY=1000 CACHE_BUST_RATIO=0.9 node chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span>

import crypto from 'node:crypto';
const TOTAL_REQUESTS = Number(process.env.TOTAL_REQUESTS ?? 20000);
const CATALOG_SIZE = Number(process.env.CATALOG_SIZE ?? 2000);
const EDGE_CAPACITY = Number(process.env.EDGE_CAPACITY ?? 600);
const AVG_OBJECT_KB = Number(process.env.AVG_OBJECT_KB ?? 350);
const CACHE_BUST_RATIO = Number(process.env.CACHE_BUST_RATIO ?? 0.8);

function buildImmutableKey(prefix, ext, buf) {
  const hash12 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
  return &#96;&#36;{prefix}.&#36;{hash12}.&#36;{ext}&#96;;
}
<span class="tok-comment">// Toan bo mo phong LRU Map + phan bo Zipf + tinh phi S3/R2 nam trong chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 2: MO PHONG CDN EDGE CACHE, GIAM TAI VPS &amp; CHONG PHA CACHE ===
Tham so: 20000 request/gio cao diem | 2000 tep media (350 KB/tep) | Edge LRU = 600 tep
Quy doi luu luong thang: 3,000,000 luot/thang (~1001.4 GB/thang)

--- PHAN A: SO SANH TY LE TRUNG CACHE &amp; LUU LUONG GIAM TAI CHO VPS ---
Kich ban                          | Hit Rate | Ve Origin | VPS ganh (Mbps) | Giam tai VPS | Mo hinh p95
----------------------------------+----------+-----------+-----------------+--------------+------------
1. Khong CDN (VPS tu phuc vu)     |     0.0% |     20000 |           15.93 |         0.0% |     145 ms
2. CDN + URL cu (TTL 60 giay)     |    56.2% |      8757 |            0.00 |       100.0% |      68 ms
3. CDN + Key bat bien (TTL 1 nam) |    81.4% |      3718 |            0.00 |       100.0% |      24 ms

--- PHAN B: DAT TEN BAT BIEN BANG MA BAM SHA-256 (KHONG CAN PURGE CDN) ---
Ban 1 (64 B) -&gt; labflow/diagrams/iot-room.1b7de603aba4.webp
Ban 2 (64 B) -&gt; labflow/diagrams/iot-room.e2350efd58e5.webp
Trung ten tep? false -&gt; Gan duoc header: Cache-Control: public, max-age=31536000, immutable
Cap nhat trang: chi can doi DB/HTML tro sang key Ban 2 — trinh duyet lay ngay ban moi, khong cho het TTL.

--- PHAN C: TAN CONG PHA CACHE (CACHE-BUSTING ?cb=ngau-nhien, 80% LUONG XAU) ---
Binh thuong (0% pha cache)  : Hit 81.4% | Origin 186.2 GB/th | Egress S3 ~$7.75 | R2 ~$0.00
Bi pha cache (80% ?cb=...) : Hit 10.4% | Origin 897.7 GB/th | Egress S3 ~$71.79 | R2 ~$0.00
Cach phong kep: (1) Dung R2 xoa phi egress + (2) Bat luat CDN bo qua query string la tren ten mien media.</div>

<p>Rút ra ba bài học định lượng ngay từ kết quả đo đó:</p>
<ol>
  <li><strong>Chuyển kho gốc (origin) media từ VPS sang R2 giảm 100% tải đọc media trên VPS:</strong> Ngay cả trước khi tối ưu TTL, App VPS giảm từ mức phải phát liên tục <strong>15,93 Mbps</strong> media giờ cao điểm về tròn <strong>0,00 Mbps</strong> — giải phóng hoàn toàn CPU, socket và SSD I/O cho Express và Next.js.</li>
  <li><strong>Khoá bất biến đánh bại TTL ngắn hơn gấp đôi về số lượt đánh về kho gốc:</strong> Vì TTL 60 giây liên tục làm hết hạn các tệp nóng trước khi sinh viên tiếp theo mở lại, số lượt trượt về gốc vẫn cao (<code>8.757</code> so với <code>3.718</code>, tỉ lệ trúng cache <code>56,2%</code> so với <code>81,4%</code>). Khoá băm SHA-256 bất biến giữ tệp nóng nằm yên trên RAM máy chủ biên nhiều tháng mà không bao giờ bị lỗi tệp cũ. (Xem chi tiết từng loại header theo định dạng tệp ở <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">Object Storage — 3.2 Cache-Control theo content type</a>.)</li>
  <li><strong>Vì sao R2 + luật chuẩn hoá chuỗi truy vấn (query string) là khiên hai lớp:</strong> Khi kẻ xấu gắn 80% chuỗi ngẫu nhiên <code>?cb=…</code>, tỉ lệ trúng cache sập từ <code>81,4%</code> xuống <code>10,4%</code> và dữ liệu kéo từ gốc vọt từ <code>186,2 GB/tháng</code> lên <code>897,7 GB/tháng</code> — làm tiền egress S3 tăng hơn <strong>9 lần</strong> ($7,75 &rarr; $71,79 chỉ với 3 triệu lượt/tháng; ở mức 100 triệu lượt/tháng sẽ là hàng nghìn đô!). R2 triệt tiêu hoá đơn egress ($0), còn luật CDN bỏ qua query string lạ trên tên miền media sẽ kéo tỉ lệ trúng cache về lại 81,4%! (Cũng nhớ giới hạn CDN ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn">Networking — 8.4 Giới hạn của CDN</a>: proxy Cloudflare cắt request động quá ~100–125 giây bằng mã <code>524</code> như trên <code>cuongthai.com</code>, nên tác vụ AI hoặc xử lý video dài phải stream hoặc chạy nền — xem thêm <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>.)</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật luật "Cache Everything" (đệm mọi thứ) tràn lan trên tên miền chính, hoặc gắn <code>immutable</code> lên tên tệp có thể bị sửa.</strong> Hai thảm hoạ kinh điển: (1) Nếu luật CDN lỡ đệm nhầm <code>/api/me</code> hay trang SSR đã đăng nhập có chứa phiên/hồ sơ của người dùng A, người dùng B truy cập cùng điểm biên sẽ thấy ngay <strong>dữ liệu riêng tư của người A</strong> — lỗ hổng bảo mật nghiêm trọng. Luôn trả <code>Cache-Control: private, no-store</code> cho mọi phản hồi cần đăng nhập và tách media công khai sang tên miền phụ không cookie. (2) Nếu bạn phục vụ <code>/docs/lab-manual.pdf</code> (không có mã băm trong tên tệp) kèm <code>max-age=31536000, immutable</code> rồi 5 phút sau sửa lỗi chính tả và ghi đè lên đúng tên đó, trình duyệt nào đã tải bản cũ sẽ lờ đi máy chủ suốt <strong>cả một năm</strong> — kể cả khi bạn đã bấm xoá cache trên Cloudflare!</p></div>

<h3>4. Build ở máy khác để máy chủ chỉ chạy (Tách tầng Build khỏi tầng Runtime)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy lên VPS — 8.5 Dựng bản trên cái máy ĐANG phục vụ khách</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">13.2 Registry và dựng ở máy khác</a>: bạn đã biết các thao tác Docker và registry khi build ngoài VPS. Ở đây ta đứng cao hơn ở góc nhìn <strong>kiến trúc Tầng Build (Build Plane) tách biệt Tầng Chạy (Runtime Plane)</strong>: chọn máy nhà hay CI runner theo đánh đổi nào, vì sao "<code>docker build</code> báo xanh" KHÔNG chứng minh ảnh sẽ chạy được, và cách khoá deploy nguyên tử + mã băm SHA bất biến xoá sổ cả một nhóm sự cố production có thật.</p></div>

<p>Ở Giai đoạn 1, nhiều người có thói quen SSH vào VPS, gõ <code>git pull</code> rồi chạy <code>docker compose up --build</code> ngay cạnh khách đang dùng web. Làm vậy là nhốt chung hai công việc kỵ nhau: <strong>biên dịch</strong> (ăn 100% CPU, RAM vọt +2 GB, cache build phình hàng GB trên SSD) và <strong>phục vụ khách</strong> (cần độ trễ thấp, RAM ổn định). Tách Tầng Build khỏi Tầng Chạy biến VPS production thành một <strong>máy chạy sạch và gọn</strong>: không có trình biên dịch, không có mã nguồn <code>node_modules</code>, không có bộ đệm build — chỉ kéo đúng ảnh container bất biến đã qua kiểm định theo mã digest rồi tráo vào.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Chốt</span><span class="lz-t">Chốt đúng mã commit SHA</span><span class="lz-d">Lấy <code>SHA=$(git rev-parse --short HEAD)</code> đúng một lần ở đầu script. Chỉ gắn thẻ và đẩy đúng SHA đó — không dùng <code>HEAD</code> lúc đẩy và không dùng <code>:latest</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Build</span><span class="lz-t">Build ở máy riêng ngoài VPS</span><span class="lz-d">Biên dịch Next.js / TypeScript trên máy khoẻ (máy nhà 12 nhân / 31 GB hoặc CI runner) nhắm đúng HĐH &amp; kiến trúc CPU của VPS (<code>linux/amd64</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chốt kiểm</span><span class="lz-t">Chốt kiểm khởi động trước khi đẩy</span><span class="lz-d">Chạy thử chính container vừa build ngay trên máy build và gọi <code>/health</code>. Bắt tại chỗ lỗi lệch engine Prisma, thiếu biến môi trường, lệch libc TRƯỚC khi chạm production.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Đẩy &amp; Khoá</span><span class="lz-t">Đẩy ảnh bất biến &amp; Xin khoá deploy trên VPS</span><span class="lz-d">Đẩy ảnh bất biến <code>image:sha-&lt;SHA&gt;</code> lên kho ảnh ngoài phạm vi khoá. Sau đó xin khoá deploy tuần tự (<code>flock</code>) trên VPS và chạy <code>prisma migrate deploy</code> qua <code>DIRECT_URL</code> TRƯỚC khi tráo container để schema CSDL không bao giờ tụt sau ảnh mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Kiểm</span><span class="lz-t">Pull, Tráo, Smoke-Test / Rollback</span><span class="lz-d">Bên trong khoá, VPS kéo các lớp ảnh đã nén, tráo container rồi chạy smoke-test (kiểm khói) gọi GET các route cốt lõi. Gặp 404/500 thì lùi ảnh container ngay về mã SHA bất biến trước đó — việc lùi ảnh chỉ an toàn khi mọi migration đều <strong>tương thích ngược (mẫu expand-and-contract</strong>: thêm cột cho phép <code>NULL</code> trước, chỉ <code>DROP</code>/<code>RENAME</code> cột ở đợt phát hành sau) để container cũ không sập 500 trên schema mới.</span></div>
</div>

<div class="note-ct"><p><strong>Bốn sự cố thật trên <code>cuongthai.com</code> đã rèn nên đúng đường ống 5 bước này:</strong></p>
<ul>
  <li><strong>Build trên VPS gây OOM và đầy đĩa (18/08/2026):</strong> Build song song ngay trên VPS 6 GB khiến nhân Linux giết tiến trình vì hết RAM (<code>Exited (137)</code>), bộ đệm build phình <strong>7,6 GB</strong> trên cùng ổ đĩa chứa PostgreSQL, và ngày 18/08/2026 đĩa trống tụt còn <strong>1,8 GB</strong> gây chết deploy giữa chừng (<code>no space left on device</code>) lúc build Next.js. Chuyển sang build trên <strong>máy nhà 12 nhân / 31 GB</strong> gỡ sạch gánh nặng build khỏi VPS.</li>
  <li><strong>"Build xanh" KHÔNG có nghĩa là "chạy được trên production" (18/08/2026):</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/<code>musl</code> trong khi engine Prisma là bản biên dịch cho <code>glibc</code>) cho ra build xanh, đẩy xanh, tráo xanh — rồi backend khởi động lại vô tận, <strong>API chết 502 khoảng 7 phút</strong>. Sở dĩ <code>docker build</code> vẫn báo xanh là vì <code>musl</code> (trên Alpine) và <code>glibc</code> (trên Debian/Ubuntu) là hai thư viện chuẩn C không tương thích nhị phân, lỗi lệch liên kết động này chỉ bị hệ điều hành phát hiện lúc container khởi động và nạp engine Prisma chứ không được kiểm lúc <code>docker build</code>. Đó là lý do Bước 3 (chốt kiểm khởi động trước khi đẩy) là bắt buộc!</li>
  <li><strong>Hai lượt deploy đua nhau (03/07 &amp; 06/07/2026):</strong> Hai quy trình tự deploy khi push lên <code>main</code> chạy chồng nhau làm schema CSDL tụt sau ảnh mới (feed trả 500) và gây <code>Exited (137)</code> + container mồ côi. Cách sửa: bỏ deploy-khi-push, chỉ deploy bằng một script tuần tự có khoá (Bước 4).</li>
  <li><strong>Đẩy nhầm <code>HEAD</code> lúc đẩy (23/09/2026) &amp; thiếu route 404 (02/07/2026):</strong> Script đẩy <code>HEAD</code> ở thời điểm cuối làm <strong>26 commit chưa deploy</strong> lọt lên GitHub; còn bản build cũ dựng dở không gắn <code>/api/v1/gifs</code> gây 404. Cách sửa: chốt SHA từ Bước 1 và bắt buộc smoke-test GET chặn 404 ở Bước 5. (Bạn sẽ học cách ghi chép ADR cho quyết định này ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a> và xem toàn cảnh hệ thống thật ở <a href="/courses/inside-cuongthai">Inside cuongthai.com</a> khi khoá mở đầy đủ.)</li>
</ul></div>

<h4>So sánh 3 mô hình đặt máy Build</h4>

<table>
  <thead>
    <tr>
      <th>Mô hình build</th>
      <th>Tác động RAM/SSD lên VPS</th>
      <th>Tốc độ build</th>
      <th>Chi phí</th>
      <th>Đánh đổi chính / khi nào đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Build ngay trên VPS chạy thật</strong></td>
      <td>Cao (rủi ro OOM 137 và đầy đĩa)</td>
      <td>Chậm (2–4 vCPU dùng chung)</td>
      <td>$0 thêm</td>
      <td>Không khuyến nghị ngay khi đã có người dùng thật hoặc PostgreSQL nằm cùng máy</td>
    </tr>
    <tr>
      <td><strong>2. Máy nhà / máy cá nhân (như <code>cuongthai.com</code>)</strong></td>
      <td>Bằng 0 trên VPS (chỉ pull)</td>
      <td>Rất nhanh (vd 12 nhân / 31 GB, cache nóng tại chỗ)</td>
      <td>$0 thêm (dùng máy có sẵn)</td>
      <td>Phụ thuộc máy một người và mạng tải lên; nên giữ sẵn 1 workflow CI dự phòng khi khẩn cấp hoặc khi đội có 2+ người</td>
    </tr>
    <tr>
      <td><strong>3. CI Runner quản lý sẵn (GitHub Actions / CI riêng)</strong></td>
      <td>Bằng 0 trên VPS (chỉ pull)</td>
      <td>Trung bình (cache nguội nếu chưa cấu hình; nhanh ở runner trả phí)</td>
      <td>Gói miễn phí &rarr; $10–$50+/tháng</td>
      <td>Chuẩn ở công ty: môi trường sạch tái lập được, lưu đầy đủ nhật ký kiểm toán, ai trong đội cũng phát hành được</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Dựng thật đường ống Build ngoài VPS, Chốt kiểm trước khi đẩy, Khoá deploy nguyên tử &amp; Tự động Rollback (<code>node:sqlite</code>)</h4>
<p>Chạy tệp <code>chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</code> (dùng <code>node:sqlite</code> và <code>node:crypto</code> có sẵn — chạy không cần cờ từ Node 22.13+ / 23.4+; bản Node 22.5–22.12 thêm <code>--experimental-sqlite</code>). Chương trình cài khoá deploy nguyên tử bằng <code>BEGIN IMMEDIATE</code> trong SQLite và tái hiện trọn vẹn 4 tình huống production thật của <code>cuongthai.com</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</span>
<span class="tok-comment">// May trang thai Build off-box -&gt; Chot kiem truoc khi day -&gt; Khoa deploy SQLite nguyen tu -&gt; Smoke-test &amp; Rollback</span>
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

const db = new DatabaseSync(':memory:');

<span class="tok-comment">// Khoa deploy nguyen tu chan hai luot deploy chay dua nhau (su co 03/07 &amp; 06/07/2026)</span>
function acquireDeployLock(sha) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const row = db.prepare('SELECT holder_sha FROM deploy_lock WHERE id = 1').get();
    if (row.holder_sha !== null) {
      db.exec('ROLLBACK');
      return { ok: false, holder: row.holder_sha };
    }
    db.prepare('UPDATE deploy_lock SET holder_sha = ?, acquired_at = ? WHERE id = 1').run(sha, new Date().toISOString());
    db.exec('COMMIT');
    return { ok: true };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
<span class="tok-comment">// Tai hien 4 kich ban: (1) Deploy sach, (2) Nham Alpine/musl vs Prisma glibc bi chan truoc khi day,</span>
<span class="tok-comment">// (3) Luot deploy thu 2 bi khoa tu choi, (4) Thieu route /api/v1/gifs 404 bi smoke-test bat -&gt; tu rollback.</span></code></pre>

<p><em>Lưu ý triển khai:</em> Demo 3 gom mô phỏng đẩy ảnh và tráo trên VPS vào bước 3 cho máy trạng thái gọn trong bộ nhớ. Ngoài production thật (xem Bước 4 ở trên và script bash bên dưới), việc đẩy ảnh gắn SHA bất biến lên registry được làm <strong>trước và ngoài</strong> phạm vi khoá — vì các thẻ SHA bất biến không ghi đè nhau — chỉ giữ khoá deploy <code>flock</code> trên VPS bọc quanh đoạn tới hạn: <code>pull</code> &rarr; <code>prisma migrate deploy</code> &rarr; tráo container &rarr; smoke-test.</p>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: DUONG ONG BUILD OFF-BOX, CHOT KIEM, KHOA DEPLOY &amp; ROLLBACK ===
Trang thai production ban dau: SHA=a100001 (sha256:1111aaaa0001)

[Kich ban 1 — Deploy chuan] Chot SHA=b200002 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:4ca95d782091
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...
  4. Smoke-test -&gt; XANH (3/3 route tra 200 OK)
  -&gt; Production cap nhat thanh cong: b200002 (sha256:4ca95d782091)

[Kich ban 2 — Nham Dockerfile Alpine/musl] Chot SHA=c300003 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (alpine/musl) -&gt; XANH | anh: labflow-api@sha256:b8f5d9864121
  2. Pre-push boot gate -&gt; THAT BAI (CHOT KIEM CHAN: nen alpine/musl lech engine Prisma glibc (tranh 7 phut 502 nhu 18/08/2026))
  -&gt; DUNG NGAY! Khong day len registry. Production van chay on dinh: b200002 (sha256:4ca95d782091)

[Kich ban 3A — Luot deploy dang chay] Chot SHA=d400004 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:34f9769ed196
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...

[Kich ban 3B — Luot deploy nhay vao giua chung] Chot SHA=e500005 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:6497d45c0de3
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; THAT BAI (BI TU CHOI: khoa dang thuoc ve deploy SHA=d400004 (chan dua deploy nhu 03/07 &amp; 06/07/2026))
  4. Smoke-test -&gt; XANH (3/3 route tra 200 OK)
  -&gt; Production cap nhat thanh cong: d400004 (sha256:34f9769ed196)

[Kich ban 4 — Ban build thieu route /api/v1/gifs] Chot SHA=f600006 (chi dung &amp; day dung commit nay, KHONG dung HEAD luc day)
  1. Build off-box (debian-slim/glibc) -&gt; XANH | anh: labflow-api@sha256:31f5e6a90cd3
  2. Pre-push boot gate -&gt; XANH (container khoi dong OK, /health = 200)
  3. Deploy lock -&gt; DA GIU KHOA. Day anh len registry &amp; VPS pull + trao container...
  4. Smoke-test -&gt; THAT BAI (SMOKE-TEST 404 thieu /api/v1/gifs -&gt; ROLLBACK tuc thi ve d400004)
  -&gt; Production da quay ve an toan: d400004 (sha256:34f9769ed196)

--- NHAT KY KIEM TOAN (RELEASE AUDIT LOG TRONG SQLITE) ---
  #1 | SHA=b200002 | DEPLOYED         | Smoke-test 3/3 route 200 OK
  #2 | SHA=c300003 | BLOCKED_PRE_PUSH | CHOT KIEM CHAN: nen alpine/musl lech engine Prisma glibc (tranh 7 phut 502 nhu 18/08/2026)
  #3 | SHA=e500005 | REJECTED_LOCKED  | BI TU CHOI: khoa dang thuoc ve deploy SHA=d400004 (chan dua deploy nhu 03/07 &amp; 06/07/2026)
  #4 | SHA=d400004 | DEPLOYED         | Smoke-test 3/3 route 200 OK
  #5 | SHA=f600006 | ROLLED_BACK      | SMOKE-TEST 404 thieu /api/v1/gifs -&gt; ROLLBACK tuc thi ve d400004
Trang thai production cuoi cung: SHA=d400004 (sha256:34f9769ed196)</div>

<h4>Khung script Build ngoài VPS, Chốt kiểm trước khi đẩy &amp; VPS kéo về (minh hoạ)</h4>
<p>Đây là hình dáng của đúng 5 bước trên bằng shell khi triển khai từ máy build lên VPS thật:</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># Script minh hoa build ngoai VPS + chot kiem truoc khi day + deploy SHA bat bien</span>
<span class="tok-comment"># (Doan nay khong chay trong bai — can Docker Buildx, registry va SSH toi VPS that;</span>
<span class="tok-comment">#  hanh vi chot kiem, khoa nguyen tu va rollback tuong duong da chay o Demo 3 phia tren.)</span>
set -euo pipefail

<span class="tok-comment"># 1. Chot dung commit SHA ngay buoc 0 (khong bao gio day HEAD o cuoi script!)</span>
SHA=$(git rev-parse --short HEAD)
IMAGE="ghcr.io/labflow/api:sha-&#36;{SHA}"

<span class="tok-comment"># 2. Build dung kien truc CPU cua VPS (rat quan trong khi build tu Mac Apple Silicon arm64 len VPS linux/amd64)</span>
docker buildx build --platform linux/amd64 -t "&#36;{IMAGE}" --load .

<span class="tok-comment"># 3. Chot kiem khoi dong truoc khi day: xac minh engine Prisma &amp; Node khoi dong thanh cong trong anh</span>
docker run --rm --name "gate-&#36;{SHA}" -e NODE_ENV=production -e SMOKE_BOOT_ONLY=1 "&#36;{IMAGE}" node dist/boot-check.js

<span class="tok-comment"># 4. Day anh gan SHA bat bien NGOAI pham vi khoa (the bat bien khong ghi de nhau; KHONG dung :latest)</span>
docker push "&#36;{IMAGE}"

<span class="tok-comment"># 5. Tren VPS: xin khoa flock (moi luc chi 1 deploy), ben trong khoa chay tuan tu:</span>
<span class="tok-comment">#    (a) docker pull "&#36;{IMAGE}"</span>
<span class="tok-comment">#    (b) prisma migrate deploy qua DIRECT_URL (BAT BUOC tuong thich nguoc theo mau expand-and-contract:</span>
<span class="tok-comment">#        them cot nullable truoc; khong DROP/RENAME cot ma SHA cu con dang doc,</span>
<span class="tok-comment">#        neu khong luc smoke-test truot va lui container ve SHA cu se sap 500!)</span>
<span class="tok-comment">#    (c) trao container va chay smoke-test GET -&gt; tu dong rollback ve SHA cu neu gap 404/500</span>
ssh deploy@vps-prod "flock -n /tmp/labflow-deploy.lock /opt/labflow/swap-and-verify.sh '&#36;{IMAGE}'"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn thẻ mọi bản phát hành là <code>:latest</code> và tin rằng <code>docker build</code> trả mã 0 đồng nghĩa container chạy được.</strong> Hai sai lầm rất đau trên production: thứ nhất, nếu mỗi lần đẩy đều ghi đè <code>:latest</code>, lúc bản mới hỏng bạn không biết 10 phút trước mình đang chạy ảnh nào để lùi lại. Luôn gắn thẻ bằng mã commit Git bất biến <code>sha-&lt;commit&gt;</code> (hoặc digest). Thứ hai, các lỗi Dockerfile như lệch hệ điều hành nền (Alpine/musl vs glibc) hay thiếu tệp lúc chạy vẫn qua <code>docker build</code> xanh mượt và chỉ nổ khi khởi động — luôn chạy chốt kiểm khởi động ngay trên máy build trước khi đẩy.</p></div>

<h3>5. Kế hoạch di chuyển ít/không gián đoạn từ Giai đoạn 1 sang Giai đoạn 2 — kèm "Nếu… thì sao" và góc kẻ xấu</h3>

<p>Đừng bao giờ xé cả ba thành phần trong một cuối tuần đầy rủi ro. Hãy di chuyển từng bước nhỏ để bước nào sai cũng quay đầu được trong vài phút:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đẩy ảnh/video &amp; tệp tĩnh sang R2 + CDN trước (không gián đoạn)</div><div class="lz-nsub">Đồng bộ tệp cũ lên R2, hướng lượt tải mới sang khoá băm SHA bất biến, đổi URL frontend/DB sang <code>media.tenmiencuaban.com</code>, kiểm chứng <code>cf-cache-status: HIT</code>, và chỉ xoá bản cũ trên VPS sau 7 ngày.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách Build Docker sang máy khác + thêm chốt kiểm (không gián đoạn)</div><div class="lz-nsub">Build ảnh <code>linux/amd64</code> gắn mã SHA trên máy nhà hoặc CI runner, chạy chốt kiểm khởi động trước khi đẩy, chuyển VPS sang chỉ pull, rồi bật cron hằng tuần dọn sạch hàng GB cache build cũ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa lỗi N+1 &amp; dựng PostgreSQL mới ở CÙNG vùng địa lý</div><div class="lz-nsub">Trước khi đụng lưu lượng thật, đo số câu SQL trên các route chính để dẹp vòng lặp N+1, dựng PostgreSQL đích trong <strong>cùng region</strong>, và kiểm thông mạng riêng VPC/TLS cùng độ trễ (&lt; 2 ms RTT).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển mạch CSDL có sẵn đường lùi đã kiểm thử</div><div class="lz-nsub">Với CSDL nhỏ (&lt; 20 GB), hẹn cửa sổ bảo trì 5–10 phút: tạm chặn ghi &rarr; <code>pg_dump</code>/<code>pg_restore</code> &rarr; đối chiếu số dòng &rarr; đổi <code>DATABASE_URL</code> &rarr; smoke-test. Với CSDL lớn hơn, dùng nhân bản logic (logical replication) của PostgreSQL để đồng bộ sống trước khi chặn ghi ~30 giây — và ngay trong lúc chặn ghi đó, chạy <code>setval()</code> đồng bộ toàn bộ sequence (<code>SERIAL</code>/<code>IDENTITY</code> không được logical replication của PostgreSQL tự nhân bản, bỏ qua sẽ gây lỗi trùng khoá <code>23505</code> khi chèn bản ghi mới).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Giữ PostgreSQL cũ chỉ đọc suốt 48–72 giờ (để đối soát, không trỏ ngược sau khi đã ghi mới)</div><div class="lz-nsub">Tuyệt đối KHÔNG xoá ổ đĩa PostgreSQL Giai đoạn 1 ngay lập tức. Hãy tắt hoặc để chỉ đọc để đối soát dữ liệu và phòng xoá nhầm cho tới khi độ trễ p95, connection pool và sao lưu PITR tự động trên DB mới chạy ổn dưới tải thật. Lưu ý: trỏ ngược <code>DATABASE_URL</code> trực tiếp về DB cũ chỉ không mất dữ liệu <em>trước khi</em> mở ghi thật trên DB mới — một khi DB mới đã nhận giao dịch/đặt phòng mới, muốn lùi mà không mất dữ liệu phải nhân bản ngược hoặc dump từ DB mới về.</div></div></div>
</div>

<p><strong>Ba tình huống giả định "Nếu… thì sao?" để kiểm độ vững của Giai đoạn 2:</strong></p>
<ul>
  <li><strong>Nếu vừa chuyển PostgreSQL sang máy Managed mạnh hơn mà độ trễ API p95 lại nhảy vọt từ 50 ms lên 400 ms?</strong> Đừng vội nâng gói DB đắt hơn! Kiểm ngay ba thứ theo thứ tự: (1) đo RTT mạng giữa App VPS và DB (có đặt nhầm khác vùng địa lý không?); (2) đếm số câu SQL trên mỗi request HTTP (có lộ lỗi N+1 ẩn như Demo 1 Phần B không?); (3) kiểm tra xem connection pool đã bật chưa (nếu mỗi request phải bắt tay TCP + TLS mới qua mạng thì riêng phần bắt tay đã ngốn 20–50 ms).</li>
  <li><strong>Nếu Cloudflare R2 hoặc CDN gặp sự cố vùng, hoặc có ai xoá nhầm bucket?</strong> Tách bạch tính sẵn sàng và tính bền dữ liệu: bật <strong>R2 Bucket Lock</strong> (hoặc S3 Object Lock) để kể cả lộ khoá cũng không xoá được tài liệu quan trọng, định kỳ sao lưu tệp người dùng không thể thay thế sang nhà cung cấp thứ hai, và viết frontend suy giảm có chủ đích (hiện ảnh thay thế nếu ảnh tải lỗi thay vì sập trắng cả trang LabFlow).</li>
  <li><strong>Nếu máy build ở nhà hỏng nguồn đúng lúc cần vá lỗ hổng bảo mật khẩn cấp?</strong> Đó chính là đánh đổi khi phụ thuộc một máy cá nhân (như máy nhà 12 nhân của <code>cuongthai.com</code>). Hãy giữ sẵn một workflow GitHub Actions đã chạy thử trong repo làm máy build dự phòng nguội để dù máy nhà mất điện bạn vẫn build, chạy chốt kiểm và deploy được từ bất kỳ chiếc laptop nào.</li>
</ul>

<p><strong>Góc kẻ xấu (4 đòn tấn công nhắm vào Giai đoạn 2 và cách bịt kín):</strong></p>
<ol>
  <li><strong>Đánh lừa / Đầu độc bộ đệm CDN (Web Cache Deception / Cache Poisoning):</strong> Kẻ xấu lừa CDN cấu hình ẩu đệm luôn trang chứa dữ liệu đăng nhập (ví dụ gửi <code>/api/account/profile/fake.css</code> — backend bỏ qua đuôi <code>.css</code> nhưng CDN nhìn đuôi <code>.css</code> tưởng tệp tĩnh nên lưu JSON riêng tư của người A cho cả thế giới xem!). <em>Cách phòng:</em> không bao giờ cấu hình cache theo đuôi tệp trên tên miền có đăng nhập; luôn trả <code>Cache-Control: private, no-store</code> cho mọi route cần xác thực; tách media công khai sang tên miền phụ không cookie (<code>media.*</code>).</li>
  <li><strong>Tấn công phá cache đốt ví (Cache-Busting Denial of Wallet):</strong> Kẻ xấu bắn hàng loạt GET gắn chuỗi truy vấn ngẫu nhiên (<code>?cb=1</code>, <code>?cb=2</code>…) để ép trượt cache CDN và đốt hoá đơn egress S3 (như Demo 2 Phần C: tỉ lệ trúng cache sập từ <code>81,4%</code> còn <code>10,4%</code>). <em>Cách phòng:</em> kết hợp R2 ($0 egress) với luật CDN bỏ qua/cắt bỏ chuỗi truy vấn lạ trên tên miền media bất biến, kèm giới hạn tần suất (rate limit) cho các lượt trượt về gốc.</li>
  <li><strong>Cổng Managed DB mở công khai (<code>0.0.0.0/0</code> Publicly Accessible):</strong> Nhiều bảng điều khiển cloud có nút "Cho phép truy cập công khai" để dev nối thử từ laptop. Chỉ cần lộ một mật khẩu hay tệp <code>.env</code>, kẻ xấu kết nối SQL thẳng từ bất kỳ đâu. <em>Cách phòng:</em> khoá Managed DB vào mạng riêng VPC / Trusted Sources (CHỈ nhận IP của App VPS), ép xác thực nghiêm chứng chỉ TLS (<code>sslmode=require&amp;sslaccept=strict</code> trong Prisma hoặc <code>sslmode=verify-full</code> trong <code>libpq</code>/<code>psql</code>), tách tài khoản DB quyền tối thiểu giữa runtime và migration, và dùng đường hầm SSH (bastion/tunnel) khi cần tra cứu quản trị.</li>
  <li><strong>Đầu độc kho ảnh Container Registry / Lộ bí mật trong tầng ảnh Docker:</strong> Nếu bạn lỡ <code>COPY .env</code> vào ảnh Docker hoặc đưa cho VPS một token registry có cả quyền ghi (push), kẻ tấn công chiếm được VPS có thể đẩy ngược ảnh chứa mã độc lên kho ảnh của bạn! <em>Cách phòng:</em> chỉ truyền bí mật lúc chạy qua biến môi trường (tuyệt đối không <code>COPY .env</code> trong Dockerfile), cấp cho máy build token <strong>chỉ đẩy (push-only)</strong> và cho VPS token <strong>chỉ kéo (pull-only)</strong>, đồng thời chốt deploy theo mã SHA/digest bất biến.</li>
</ol>

<h3>6. Ở công ty làm thế nào</h3>

<p>Khi bạn vào thực tập OJT hoặc làm backend junior ở công ty (như FPT Software hay các startup SaaS sản phẩm), Giai đoạn 2 chính là <em>kiến trúc nền mặc định</em> cho phần lớn ứng dụng khách hàng thật — ngay cả trước khi mở rộng nhiều máy chủ:</p>

<ul>
  <li><strong>Kiểm toán sẵn sàng tách CSDL &amp; ngân sách truy vấn:</strong> Trước khi chuyển sản phẩm thí điểm từ 1 VPS lên Managed RDS/Cloud SQL, tech lead yêu cầu đo số câu SQL trên 10 endpoint nóng nhất (bảo đảm không endpoint nào vượt ~5–8 chuyến SQL) và đo ping RTT thật giữa mạng con app và mạng con DB trong cùng VPC.</li>
  <li><strong>Viết ADR Chọn Managed hay Tự vận hành theo TCO (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>):</strong> Quản lý dự án rất ít khi chọn tự cài PostgreSQL cho khách hàng chỉ để tiết kiệm $40/tháng tiền cloud — vì chỉ một lần quên vá bảo mật hoặc 3 tiếng khôi phục lúc nửa đêm đã tốn gấp nhiều lần khoản tiết kiệm đó (đúng như mốc hoà vốn $9,75/h ở Demo 1 Phần A). Tự vận hành chỉ quay lại ở quy mô rất lớn khi phần chênh lệch phí managed lên tới hàng chục nghìn đô/tháng, đủ để thuê riêng đội ngũ DBRE chuyên trách.</li>
  <li><strong>Build một lần, thăng cấp qua mọi môi trường (Build Once, Promote Everywhere):</strong> Công ty không bao giờ build lại một ảnh khác cho production. CI build ĐÚNG MỘT ảnh bất biến gắn mã commit Git SHA, chạy kiểm thử tự động + chốt kiểm khởi động, đẩy đúng digest đó lên Staging; sau khi QA ký duyệt, hệ thống đưa <em>chính xác digest đó</em> lên Production (chỉ đổi biến môi trường lúc chạy).</li>
  <li><strong>Cấu hình CDN và luật cache dạng mã (Configuration as Code):</strong> Header cache, luật bỏ qua query string và chính sách bucket R2/S3 đều nằm trong Git (Terraform / cấu hình Cloudflare / middleware ứng dụng) và phải qua pull-request review — tránh việc ai đó bấm nhầm trên giao diện web làm đệm luôn trang cá nhân của khách.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] "Ứng dụng chạy trên một VPS của em bắt đầu chậm vì đông khách và nhiều ảnh khoá học lớn. Em sẽ thêm máy chủ app thứ hai sau load balancer trước, hay đẩy ảnh lên CDN + lưu trữ đối tượng và tách CSDL trước? Vì sao?"</strong><br>
  <em>Câu trả lời mẫu:</em> Em sẽ đẩy ảnh/video lên CDN + object storage (như R2) và tách việc build Docker ra máy khác trước, rồi tách CSDL — <em>trước khi</em> thêm máy chủ app thứ hai. Tách media giải phóng ngay băng thông và đĩa với chi phí gần như bằng 0 mà không thêm độ trễ. Còn tách CSDL và bỏ lưu tệp cục bộ là điều kiện tiên quyết của Giai đoạn 3: nếu thêm máy app số 2 khi PostgreSQL và tệp tải lên vẫn nằm trong ổ đĩa VPS số 1, hai máy app sẽ không thể không trạng thái (stateless) hay mở rộng sạch được.<br>
  <em>Câu đào sâu "vì sao":</em> "Vì sao tách media trước khi tách CSDL?" (Vì tách media rẻ hơn, không gián đoạn, gỡ ngay tải băng thông/socket lớn, và không cộng thêm độ trễ mạng vào các câu SQL.)<br>
  <em>Lỗi hay gặp:</em> Nhảy ngay sang "lắp Nginx Load Balancer + 3 server + Kubernetes" mà quên mất dữ liệu cục bộ và DB nhúng đang trói chặt vào VPS số 1.</li>

  <li><strong>[Junior / 1–2 năm] "Đội anh vừa chuyển PostgreSQL từ Docker trên App VPS sang một máy Managed PostgreSQL mới có CPU và RAM mạnh gấp đôi. Tự nhiên endpoint <code>GET /api/v1/rooms</code> lại chậm đi 4 lần! Em kiểm tra gì đầu tiên?"</strong><br>
  <em>Câu trả lời mẫu:</em> Thứ nhất, đo độ trễ mạng RTT giữa App VPS và Managed DB (xem hai bên có nằm cùng vùng địa lý và cùng VPC/AZ không — lệch vùng cộng thêm ~70–230 ms mỗi truy vấn). Thứ hai, bật log truy vấn / APM để đếm số câu SQL trên một request: lỗi N+1 (vd 1 + 25 câu) gần như vô hình ở mạng Docker 0,25 ms nhưng sẽ bùng nổ khi nhân với RTT mạng từ xa. Thứ ba, kiểm tra connection pooling (Prisma pool / PgBouncer) để chắc chắn request tái sử dụng kết nối TLS nóng thay vì mở mới TCP + TLS ở mỗi lượt gọi.<br>
  <em>Câu đào sâu "vì sao":</em> "Nếu đặt PgBouncer ở chế độ transaction pooling thì tính năng nào của PostgreSQL dễ hỏng?" (Prepared statement / biến cấp phiên hoặc advisory lock — đó là lý do Prisma cần cờ <code>?pgbouncer=true</code> và một <code>DIRECT_URL</code> riêng khi chạy migration.)<br>
  <em>Lỗi hay gặp:</em> Đề xuất "nâng gói Managed DB mạnh hơn nữa" mà chưa từng đo RTT mạng hay đếm số câu SQL.</li>

  <li><strong>[Mid / 2–3 năm] "Phía tài chính hỏi: tự cài PostgreSQL trên VPS hết $31/tháng, Managed PostgreSQL Multi-AZ hết $138/tháng — sao không tự cài để tiết kiệm $107/tháng?"</strong><br>
  <em>Câu trả lời mẫu:</em> Em sẽ trình bày Tổng chi phí sở hữu (TCO) và thời gian khôi phục RTO thay vì chỉ nhìn hoá đơn máy chủ. Tự vận hành tốn giờ công kỹ sư đều đặn mỗi tháng cho vá HĐH/DB, kiểm tra sao lưu WAL/PITR, giám sát và xử lý chuyển dự phòng thủ công (dễ tốn 4–6 giờ/tháng). Với đơn giá kỹ sư ở công ty ($25–$45/h), chỉ riêng 4 giờ tiết kiệm được đã tương đương $100–$180/tháng — khiến Managed Single-AZ thậm chí Multi-AZ rẻ hơn về TCO thật, lại giảm RTO khi hỏng phần cứng từ 15–45 phút làm tay xuống ~1–2 phút tự động chuyển mạch Multi-AZ.<br>
  <em>Câu đào sâu "vì sao":</em> "Vậy trường hợp nào em SẼ khuyên tự vận hành PostgreSQL?" (Dự án cá nhân/sinh viên ngân sách tiền mặt hẹp và muốn luyện kỹ năng vận hành, nhu cầu cài extension/tinh chỉnh nhân không được managed hỗ trợ, hoặc quy mô cực lớn nơi chênh lệch phí managed đủ nuôi hẳn đội DBRE riêng.)<br>
  <em>Lỗi hay gặp:</em> Trả lời chung chung "Managed hiện đại hơn nên phải dùng" mà không lượng hoá được giờ công, mốc hoà vốn hay RTO/RPO.</li>

  <li><strong>[Senior / 3+ năm] "Thiết kế kiến trúc CDN và object storage cho một nền tảng học tập có ảnh khoá học công khai, PDF bài giảng trả phí, và trang hồ sơ đăng nhập — mục tiêu giảm &gt;85% tải gốc, cập nhật tức thì không kẹt tệp cũ, tuyệt đối không rò rỉ dữ liệu riêng tư, và chống được tấn công phá cache đốt ví."</strong><br>
  <em>Câu trả lời mẫu:</em> Tách sạch tên miền: tài sản công khai đặt trên tên miền phụ không cookie (<code>media.platform.com</code>) trỏ vào R2 ($0 egress), dùng khoá bất biến có mã băm SHA-256 kèm <code>Cache-Control: public, max-age=31536000, immutable</code> để cập nhật chỉ cần trỏ sang mã băm mới mà không phải purge. Trang/API đăng nhập đặt ở <code>api.platform.com</code> với <code>Cache-Control: private, no-store</code> để biên không bao giờ đệm dữ liệu cá nhân. PDF trả phí cất ở bucket R2 riêng tư, chỉ cấp presigned URL ngắn hạn sau khi backend kiểm quyền sở hữu. Chống tấn công phá cache đốt ví bằng hai lớp: zero egress của R2 kết hợp luật CDN bỏ qua query string lạ trên <code>media.platform.com</code> và rate limit lượt trượt về gốc.<br>
  <em>Câu đào sâu "vì sao":</em> "Nếu ai đó chia sẻ một signed URL hợp lệ của PDF trả phí vào nhóm chat công khai thì sao?" (Ai cầm link cũng tải được tới lúc hết hạn — nên giữ TTL ngắn cỡ 2–5 phút, đóng dấu watermark theo người dùng nếu cần chống lậu, và không bao giờ đệm công khai signed URL.)<br>
  <em>Lỗi hay gặp:</em> Dồn chung một tên miền rồi bật "Cache Everything", hoặc dùng tên tệp cố định rồi phụ thuộc vào bấm tay purge cache trên Cloudflare.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự tay chạy cả ba chương trình trên máy của bạn (Node 22.13+; bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code> cho Demo 3) và quan sát cách thay đổi tham số làm đảo chiều quyết định thiết kế:</p>
  <ol>
    <li><strong>Tìm điểm đảo chiều TCO và cú nổ N+1 ở Demo 1:</strong> chạy <code>node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code> với giá trị mặc định (<code>$25/h</code>, 25 phòng), rồi chạy lại ở mức giờ công công ty outsourcing kèm vòng lặp N+1 lớn hơn: <code>ENG_HOURLY_USD=45 N_QUERIES=50 node chay/sysd-2-2-tach-cdn/01-so-sanh-db-va-do-tre-mang.mjs</code>. Đối chiếu TCO tháng của Tự vận hành ($256) với Managed Multi-AZ ($183), và xem N+1 cùng AZ nhảy lên <code>141,7 ms</code> còn SG &harr; Tokyo vọt tới <code>3.650,5 ms</code>!</li>
    <li><strong>Chỉnh sức chứa biên &amp; thử đòn phá cache 90% ở Demo 2:</strong> chạy <code>EDGE_CAPACITY=1000 CACHE_BUST_RATIO=0.9 node chay/sysd-2-2-tach-cdn/02-mo-phong-cdn-va-giam-tai-vps.mjs</code>. Ghi lại mức tăng tỉ lệ trúng cache của khoá bất biến từ <code>81,4%</code> lên <code>87,7%</code> (cắt số lượt về gốc từ <code>3.718</code> còn <code>2.464</code>), và xem đòn 90% <code>?cb=…</code> đánh sập hit rate xuống <code>4,9%</code> làm egress S3 vọt từ <code>$2,10</code> lên <code>$76,71</code> trong khi R2 giữ nguyên <code>$0,00</code>.</li>
    <li><strong>Đọc nhật ký kiểm toán phát hành trong SQLite ở Demo 3:</strong> chạy <code>node chay/sysd-2-2-tach-cdn/03-pipeline-build-va-chot-kiem.mjs</code>. Dò theo đủ 5 dòng kiểm toán (<code>DEPLOYED</code>, <code>BLOCKED_PRE_PUSH</code>, <code>REJECTED_LOCKED</code>, <code>DEPLOYED</code>, <code>ROLLED_BACK</code>) và xác nhận production kết thúc an toàn tại mã SHA bất biến <code>d400004</code> dù liên tiếp gặp ba sự cố.</li>
    <li><strong>Viết ghi chú quyết định Giai đoạn 2 dài 1 đoạn cho LabFlow:</strong> chọn mức <code>ENG_HOURLY_USD</code> thật của nhóm bạn (sinh viên $0/h hay công ty $25–$45/h), chốt LabFlow chọn Tự cài VPS #2 hay Managed PostgreSQL, ghi rõ vùng địa lý (region) đặt chung cho cả App và DB, và liệt kê 3 route bắt buộc phải có trong smoke-test sau deploy.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đọc chính xác được hai mốc hoà vốn TCO từ Demo 1 (<code>&gt;$9,75/h</code> cho Single-AZ, <code>&gt;$26,75/h</code> cho Multi-AZ), giải thích được vì sao khoá SHA-256 bất biến thắng TTL 60 giây ở Demo 2 (<code>81,4%</code> so với <code>56,2%</code> hit rate), và xác nhận Demo 3 kết thúc với dòng <code>Trang thai production cuoi cung: SHA=d400004</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Database (CSDL được quản lý)</span><span class="v">Dịch vụ CSDL trên cloud (RDS, Cloud SQL, Neon) nơi nhà cung cấp lo tự động hoá sao lưu, PITR, vá bảo mật HĐH và chuyển dự phòng Multi-AZ đổi lấy mức phí cao hơn.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership — Tổng chi phí sở hữu)</span><span class="v">Chi phí thật của một lựa chọn hạ tầng: hoá đơn cloud/VPS CỘNG thêm số giờ công kỹ sư bỏ ra hằng tháng để vá lỗi, giám sát, sao lưu và xử lý sự cố.</span></div>
  <div class="kv"><span class="k">N+1 Query Amplification (Khuếch đại lỗi N+1)</span><span class="v">Hiện tượng độ trễ API tăng vọt khi tách CSDL qua mạng khiến mỗi câu SQL thừa trong vòng lặp bị nhân với thời gian khứ hồi mạng (RTT).</span></div>
  <div class="kv"><span class="k">Origin Offload (Giảm tải kho gốc)</span><span class="v">Tỉ lệ phần trăm request hoặc dung lượng byte được máy chủ biên CDN phục vụ ngay mà không chạm tới kho gốc (ví dụ <code>81,4%</code> khỏi R2 ở Demo 2 kịch bản 3 — tách bạch với mức giải phóng <code>100%</code> băng thông đọc media khỏi App VPS khi chuyển kho gốc từ VPS sang R2).</span></div>
  <div class="kv"><span class="k">Content-Addressed / Immutable Key (Khoá bất biến theo nội dung)</span><span class="v">Tên tệp chứa mã băm nội dung (như SHA-256), cho phép đệm <code>immutable</code> suốt 1 năm mà không bao giờ bị lỗi tệp cũ hay phải xoá cache thủ công.</span></div>
  <div class="kv"><span class="k">Cache-Busting (Tấn công phá bộ đệm)</span><span class="v">Gắn chuỗi truy vấn ngẫu nhiên (<code>?cb=123</code>) vào URL để ép trượt cache CDN, đẩy tải về máy gốc và đốt hoá đơn egress trên S3.</span></div>
  <div class="kv"><span class="k">Build Plane vs Runtime Plane (Tầng dựng tách tầng chạy)</span><span class="v">Tách hoàn toàn việc biên dịch và dựng ảnh Docker khỏi VPS production để máy chủ chạy thật chỉ kéo ảnh bất biến đã kiểm định.</span></div>
  <div class="kv"><span class="k">Pre-Push Boot Gate (Chốt kiểm khởi động trước khi đẩy)</span><span class="v">Khởi động thử container vừa build ngay trên máy build và kiểm tra <code>/health</code> TRƯỚC khi đẩy lên registry — chặn lỗi lệch môi trường (như musl vs glibc) ở mức 0 phút downtime.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách sạch trước khi nhân bản:</strong> Giai đoạn 2 đẩy media lên R2 + CDN, đưa việc build ra máy khác, và tách PostgreSQL sang tầng riêng — gỡ ngay tranh chấp tài nguyên hôm nay và mở khoá khả năng mở rộng ngang không trạng thái ở Giai đoạn 3.</li>
  <li><strong>Chọn Managed hay Tự vận hành PostgreSQL bằng TCO, không bằng cảm tính:</strong> Hoá đơn thuần nghiêng về tự cài ($31 vs $70–$138/tháng), hợp với sinh viên/dự án cá nhân ($0/h). Khi giờ công kỹ sư vượt ~$10–$27/h, Managed PostgreSQL thắng về TCO lại kèm sẵn PITR tự động và failover Multi-AZ ~1–2 phút.</li>
  <li><strong>Tôn trọng bước nhảy mạng khi tách CSDL:</strong> Luôn đặt App và DB cùng vùng địa lý/VPC, bật TLS + tường lửa theo IP riêng, dùng connection pool, và dọn sạch vòng lặp N+1 trước khi chuyển mạch — nếu không tách CSDL còn làm API chậm hơn.</li>
  <li><strong>Ghép R2 với khoá SHA-256 bất biến và luật chuẩn hoá query string:</strong> Tách media giải phóng 100% băng thông đọc media của VPS; khoá bất biến nâng mức Origin Offload của CDN mà không cần purge; R2 ($0 egress) + cắt query string lạ chặn đòn phá cache đốt ví; còn <code>Cache-Control: private, no-store</code> ngăn rò rỉ dữ liệu riêng tư.</li>
  <li><strong>Coi VPS production là máy chỉ kéo ảnh để chạy:</strong> Build ngoài VPS, chốt đúng Git SHA (không dùng <code>:latest</code> hay <code>HEAD</code> lúc đẩy), chạy chốt kiểm khởi động trước khi đẩy, xếp hàng tuần tự bằng khoá deploy nguyên tử, và kiểm smoke-test GET có tự động rollback.</li>
  <li><strong>Bước tiếp theo:</strong> Khi CSDL, media và quy trình build đã tách gọn khỏi App VPS, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3 (Giai đoạn 3)</a> sẽ hướng dẫn bạn làm app thật sự không trạng thái (stateless) và mở rộng nhiều máy chủ sau bộ cân bằng tải.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Tài liệu gốc về kho lưu trữ đối tượng không tính phí egress, tên miền riêng qua CDN, Bucket Lock và API tương thích S3.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về kết nối khách mã hoá TLS (sslmode=verify-full), nhân bản logic cho di chuyển ít gián đoạn và lưu trữ WAL.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật chuyên sâu của kỹ sư AWS về triển khai an toàn, chốt kiểm rollback tự động và cô lập vùng lỗi trong production.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mã nguồn mở kinh điển tổng hợp kiến trúc CDN (push vs pull), tách lưu trữ đối tượng và lộ trình mở rộng từng bước.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Kỹ thuật Phát hành (Release Engineering)</span><span class="lc-sub">Sách chính thức miễn phí của Google về build cô lập ngoài máy chủ chạy thật, tạo tác bất biến và các chốt kiểm phát hành tự động.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Stage 3: stateless app servers behind a load balancer|||2.3 — Giai đoạn 3: app server không trạng thái sau load balancer",
      slug: "sysd-2-3-stateless-lb",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở rộng ngang tầng ứng dụng từ một máy chủ lên nhiều app server không trạng thái sau load balancer: phiên ra Redis/JWT, upload thẳng lên object storage, rolling deploy không rơi request và cron chỉ chạy một nơi.",
      content: `
${G02_3}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Horizontal scaling &amp; stateless app tier</span>
<h2>Stage 3: stateless app servers behind a load balancer</h2>
<p class="lead">At the end of Stage 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>), your database sits on its own node, media flows straight from R2 + CDN, and builds happen off-box — yet your <strong>application server is still a single machine</strong>. When one app VPS hits CPU limits or crashes during a deploy, the whole site drops. This lesson takes you to Stage 3: running <em>N</em> identical, stateless app servers behind a load balancer with real capacity and connection-pool numbers, externalized sessions (Redis/JWT), direct-to-object-storage uploads, zero-drop rolling deploys, and single-runner cron jobs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design — 8.4 Designing APIs for horizontal scale</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4 Two instances, one truth</a>: you already saw how two API instances break in-RAM data, ID counters, rate-limit buckets, idempotency keys, and ETags, and how PostgreSQL/Redis unify those API contracts. This lesson does <strong>not</strong> repeat those API-contract demos — instead, it goes deeper at the <strong>system architecture and operations level</strong>: load-balancer routing algorithms under skewed latency, database connection-pool ceilings, session sizing vs revocation trade-offs, local-disk upload bottlenecks, zero-drop rolling deploy timing math, and distributed cron leases with fencing tokens.</p></div>

<h3>1. The Stage 3 architecture: Load Balancer, N+1 capacity, and the connection-pool trap</h3>

<p>Think of scaling a restaurant kitchen from Stage 2 to Stage 3. In Stage 2, you moved the cold storage (PostgreSQL) and the drink kiosk (R2 + CDN) out of the main kitchen, and stopped building furniture inside the kitchen (off-box builds). Now the line cooks (your Express / Spring Boot app servers) are the bottleneck. Adding three identical cooking stations behind a <strong>host at the front door (Load Balancer)</strong> only works if <em>any</em> cook can finish <em>any</em> customer's next course without checking notes scribbled on another cook's apron (RAM) or ingredients hidden in another cook's private drawer (local disk). That discipline is what <strong>stateless</strong> means.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; DNS</span><span class="lz-v">Cloudflare DNS + CDN serves static assets from R2 directly (0 bytes through the app tier) and forwards dynamic API/SSR traffic to the Load Balancer.</span></div>
  <div class="lz-layer"><span class="lz-k">Load Balancer (L7)</span><span class="lz-v">Terminates TLS, preserves real client IP (<code>X-Forwarded-For</code>), runs active <code>/ready</code> health checks, and routes traffic across healthy app nodes using Least-Connections or Power-of-Two-Choices.</span></div>
  <div class="lz-layer"><span class="lz-k">Stateless App Tier (N nodes)</span><span class="lz-v"><em>N</em> identical containers/VMs (Express/NestJS or Spring Boot). Zero user sessions in RAM, zero user files on local disk, zero uncoordinated cron loops inside app processes.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared State Plane</span><span class="lz-v">Redis (shared sessions / token versions / ephemeral leases), PgBouncer + PostgreSQL (source of truth + connection multiplexing), and Cloudflare R2 / S3 (uploaded blobs).</span></div>
  <div class="lz-layer"><span class="lz-k">Control &amp; Cron Plane</span><span class="lz-v">Off-box build pipeline (immutable SHA images) + dedicated single-runner cron worker or external scheduler protected by atomic leases and fencing tokens.</span></div>
</div>

<h4>L4 vs L7 Load Balancer — and why the routing algorithm matters</h4>
<p>Before picking a tool (nginx, HAProxy, AWS ALB/NLB, Cloudflare Load Balancing), separate two fundamentally different layers (see <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx — 9.1 Upstream blocks and four routing methods</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">AWS — 5.1 Application Load Balancer</a> for hands-on config):</p>

<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>Inspects</th>
      <th>Typical use &amp; trade-offs</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>L4 (Transport — TCP/UDP)</strong></td>
      <td>IP address + TCP/UDP port only (e.g., AWS NLB, HAProxy TCP mode)</td>
      <td>Ultra-low overhead, handles millions of packets/s, preserves TCP connections end-to-end. Cannot inspect HTTP path/headers, cannot route <code>/api</code> vs <code>/admin</code>, and cannot rebalance HTTP/1.1 keep-alive or HTTP/2 multiplexed requests once a TCP connection is pinned.</td>
    </tr>
    <tr>
      <td><strong>L7 (Application — HTTP/HTTPS)</strong></td>
      <td>URL path, HTTP method, host, headers, cookies (e.g., AWS ALB, HAProxy, Envoy, nginx)</td>
      <td>Default for web/API Stage 3: terminates TLS once, runs HTTP <code>GET /ready</code> active health checks (on ALB/HAProxy/Envoy/Caddy; open-source nginx uses passive checks plus <code>down</code> + reload), retries safe requests on upstream 502, strips untrusted client headers, and routes per-request even over keep-alive connections. Slightly higher CPU cost, which is negligible until tens of thousands of RPS.</td>
    </tr>
  </tbody>
</table>

<h4>Numbers first: N+1 redundancy, PostgreSQL connection limits, and skewed latency</h4>
<p>Adding a second app server does <strong>not</strong> automatically give you high availability or linear throughput. Two hidden mathematical walls hit almost every team moving from Stage 2 to Stage 3:</p>
<ol>
  <li><strong>The N+1 rule (surviving a dead node or rolling deploy):</strong> If peak traffic is <code>360 req/s</code> and each 2 vCPU / 4 GB app instance safely serves <code>140 req/s</code> at 70% CPU, then <code>N = 3</code> gives <code>420 req/s</code> — enough on a sunny day, <em>not</em> enough during a deploy or crash! The moment one instance goes down, the remaining two only hold <code>280 req/s &lt; 360 req/s</code> and collapse together (cascading failure). You need at least <strong><code>N = 4</code></strong> so that <code>(N - 1) &times; 140 = 420 &ge; 360 req/s</code>.</li>
  <li><strong>The PostgreSQL connection-pool wall:</strong> Every app instance opens its own database pool (say Prisma <code>connection_limit = 15</code>). If your Managed PostgreSQL allows <code>max_connections = 100</code> (with 15 reserved for superuser, backups, and migrations &rarr; <code>85</code> usable), then scaling to <code>N = 6</code> instances demands <code>6 &times; 15 = 90 &gt; 85</code> connections and triggers <code>FATAL: sorry, too many clients already</code>. Putting <strong>PgBouncer</strong> in transaction-pooling mode in front of PostgreSQL caps real backend connections at 40 regardless of whether you run 4 or 12 app instances (recall <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Connection pools and PgBouncer</a>).</li>
</ol>

<h4>Demo 1 — Scale-out capacity, DB connection budget &amp; 4 Load Balancer algorithms under skew</h4>
<p>Run <code>chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code> (zero dependencies, deterministic PRNG so every run matches 100%). Part A calculates N+1 survival capacity, direct pool vs PgBouncer usage, and reference monthly costs across every <code>N = 1..8</code>. Part B replays 12,000 mixed requests (85% normal ~26 ms, 15% heavy report/AI ~250 ms &rarr; weighted mean <code>0.85 &times; 26 + 0.15 &times; 250 = 59.6 ms</code>; 35% of students sharing a single FPTU campus NAT IP) across 4 instances where Instance 4 suffers a 3&times; slowdown (noisy neighbor or GC pressure). Each simulated node models <code>SLOTS_PER_NODE = 8</code> concurrent worker slots, so a healthy node sustains <code>8 / 0.0596 &approx; 134 req/s</code>, slow Node 4 drops to <code>~45 req/s</code>, and the whole 4-node cluster still holds <code>3 &times; 134 + 45 &approx; 447 req/s</code> (&gt; 360 req/s peak):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span>
<span class="tok-comment">// Part A: N+1 capacity, PostgreSQL max_connections ceiling (direct vs PgBouncer), reference monthly cost</span>
<span class="tok-comment">// Part B: 12,000 requests across 4 app nodes (Node 4 slow 3x, 35% campus NAT IP) comparing 4 LB algorithms</span>
<span class="tok-comment">// Override assumptions: PEAK_RPS=480 POOL_PER_APP=20 SLOW_NODE_FACTOR=4 node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span>

const PEAK_RPS = Number(process.env.PEAK_RPS ?? 360);
const SAFE_RPS_PER_APP = Number(process.env.SAFE_RPS_PER_APP ?? 140);
const PG_MAX_CONN = Number(process.env.PG_MAX_CONN ?? 100);
const PG_RESERVED = Number(process.env.PG_RESERVED ?? 15);
const POOL_PER_APP = Number(process.env.POOL_PER_APP ?? 15);
const PGBOUNCER_SERVER_POOL = Number(process.env.PGBOUNCER_SERVER_POOL ?? 40);

<span class="tok-comment">// Power-of-Two-Choices (P2C): pick 2 random nodes, route to the one with fewer in-flight requests</span>
function pickPowerOfTwo(nodes, rng) {
  const a = Math.floor(rng() * nodes.length);
  let b = Math.floor(rng() * (nodes.length - 1));
  if (b &gt;= a) b++;
  return nodes[a].activeFinishTimes.length &lt;= nodes[b].activeFinishTimes.length ? a : b;
}
<span class="tok-comment">// Full discrete-event simulator lives in chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation):</p>
<div class="out">=== DEMO 1: MO RONG NGANG, NGAN SACH KET NOI DB &amp; MO PHONG LOAD BALANCER ===
Gia dinh tham chieu: Peak=360 req/s | 1 app an toan=140 req/s | PG max_connections=100 (du phong 15 -&gt; dung duoc 85)
Moi app mo Prisma pool=15 ket noi | PgBouncer gioi han toi da 40 ket noi that toi PG

--- PHAN A: NANG LUC CHIU TAI, DU PHONG N+1 &amp; TRAN KET NOI POSTGRESQL ---
So App (N) |  Tong RPS | Con lai khi 1 chet | N+1 Dat? |  Pool truc tiep | Qua PgBouncer | Chi phi/th
-----------+-----------+--------------------+----------+-----------------+---------------+-----------
N = 1      |       140 |            0 req/s | KHONG    |        15/85 OK |      15/85 OK |       $119
N = 2      |       280 |          140 req/s | KHONG    |        30/85 OK |      30/85 OK |       $161
N = 3      |       420 |          280 req/s | KHONG    |        45/85 OK |      40/85 OK |       $185
N = 4      |       560 |          420 req/s | CO       |        60/85 OK |      40/85 OK |       $209
N = 5      |       700 |          560 req/s | CO       |        75/85 OK |      40/85 OK |       $233
N = 6      |       840 |          700 req/s | CO       |     90/85 TRAN! |      40/85 OK |       $257
N = 7      |       980 |          840 req/s | CO       |    105/85 TRAN! |      40/85 OK |       $281
N = 8      |      1120 |          980 req/s | CO       |    120/85 TRAN! |      40/85 OK |       $305

--- PHAN B: MO PHONG 12000 REQUEST QUA 4 APP SERVER (NODE 4 CHAM 3x, 35% CHUNG 1 IP NAT) ---
Thuat toan LB           |      p50 |       p95 |        p99 | Max inflight | Ty le chia (N1 / N2 / N3 / N4-cham)
------------------------+----------+-----------+------------+--------------+------------------------------------
1. Round-Robin          |  31.5 ms | 26301.2 ms | 30913.9 ms |         1461 | 25.0% / 25.0% / 25.0% / 25.0%
2. IP Hash (sticky IP)  | 3146.3 ms | 10076.6 ms | 13037.9 ms |         1519 | 16.2% / 15.7% / 51.3% / 16.8%
3. Least-Connections    |  29.1 ms |  283.3 ms |   691.8 ms |           15 | 31.3% / 30.3% / 28.4% / 10.1%
4. Power-of-Two (P2C)   |  29.9 ms |  287.4 ms |   688.4 ms |           16 | 29.2% / 29.0% / 30.0% / 11.7%

Ket luan so lieu:
- De chiu peak 360 req/s KHI 1 MAY CHET (N+1), toi thieu can N = 4 app server (420 req/s &gt;= 360 req/s).
- Tu N = 6 app server, ket noi truc tiep (90) vuot tran 85 ket noi PostgreSQL -&gt; BAT BUOC them PgBouncer.
- IP Hash don cuc bo luu luong tu IP NAT truong hoc vao 1 node duy nhat; Round-Robin chia deu mu quang nen de node cham bi un hang doi.
- Least-Connections va P2C tu dong giam tai cho Node 4 cham, giu p99 thap hon nhieu lan.</div>

<p>Read Part B carefully — the numbers explain why experienced teams rarely stop at Round-Robin or IP Hash:</p>
<ul>
  <li><strong>Round-Robin blindly sends 25.0% of all requests to the slow Node 4:</strong> Even though the cluster as a whole has spare capacity (<code>3 &times; 134 + 45 &approx; 447 req/s &gt; 360 req/s</code>), Round-Robin keeps pushing <code>90 req/s</code> into Node 4 (which can only drain <code>~45 req/s</code>) until its queue balloons to <strong>1,461 in-flight requests</strong> and tail latency explodes to <strong>30,913.9 ms p99</strong>!</li>
  <li><strong>IP Hash (sticky IP) collapses on campus/corporate Wi-Fi:</strong> On SWP391 demo day at FPTU — or inside an office NAT — dozens or hundreds of users share a single public IP. Hashing that IP pins <strong>51.3%</strong> of all traffic onto Node 3 alone, wrecking even median latency (<strong>3,146.3 ms p50</strong>).</li>
  <li><strong>Least-Connections and Power-of-Two-Choices (P2C) self-heal automatically:</strong> Because slow Node 4 finishes requests slower, its active connection count rises, so Least-Connections and P2C naturally shift load down to <strong>10.1%–11.7%</strong> on Node 4 and ~30% on each healthy node. Result: max queue stays at <strong>15–16</strong> and p99 drops from <strong>30.9 seconds</strong> down to <strong>~688 ms</strong> (over 44&times; better!). Note that <strong>P2C</strong> (nginx's <code>random two least_conn</code>, and what Envoy's <code>LEAST_REQUEST</code> policy does when all weights are equal; Envoy's default policy is still <code>ROUND_ROBIN</code>) avoids scanning every node on huge clusters and prevents "herd" bursts when multiple LB processes run in parallel.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning on Sticky Sessions (session affinity) to "fix" broken logins after adding a second server.</strong> Sticky sessions pin each user to one backend via a cookie or IP hash. It hides stateful bugs for a week — until a rolling deploy restarts that node and logs out one-third of your users, or a university Wi-Fi NAT floods one server while two others sit idle, or an autoscaler scales down and destroys pinned carts. Sticky sessions are only justified for legacy stateful protocols or short-lived WebSocket handshakes (see <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>), never to avoid moving HTTP sessions out of RAM.</p></div>

<h3>2. Moving sessions out of app RAM: Redis vs JWT vs Hybrid</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-3-5-phien-song-o-dau">Authentication — 3.5 Three places to keep a session</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js — 8.2 JWT, refresh tokens, and rotation</a>: you already know cookie attributes, opaque session IDs, JWT signing, and refresh-token rotation mechanics. Here we focus on the <strong>Stage 3 architectural trade-off with concrete memory, latency, and revocation numbers</strong> across multiple app instances.</p></div>

<p>When a user logs in on <code>app-1</code>, their very next API call will likely land on <code>app-2</code> or <code>app-3</code>. Where should the authentication state live? There are three valid stateless-app architectures — and choosing the wrong one creates either an un-revocable security hole or unnecessary Redis load:</p>

<table>
  <thead>
    <tr>
      <th>Architecture</th>
      <th>How any app node verifies</th>
      <th>RAM &amp; latency cost</th>
      <th>Instant logout / ban?</th>
      <th>Best fit / when to switch</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>A. Opaque Session ID in Redis</strong> (cookie holds random 128-bit ID)</td>
      <td><code>GET sess:&lt;id&gt;</code> on shared Redis cluster (~0.3–1 ms inside same VPC)</td>
      <td>~380 B/session &rarr; 50k active users = <strong>~18.1 MB RAM</strong>; 1M users = ~362 MB</td>
      <td><strong>Yes — instant.</strong> <code>DEL sess:&lt;id&gt;</code> takes effect on the next request across all nodes.</td>
      <td>Default choice for web apps (Next.js/Express SaaS, admin dashboards, LabFlow, cuongthai.com) where security and instant revocation matter most.</td>
    </tr>
    <tr>
      <td><strong>B. Pure Stateless JWT</strong> (long TTL, e.g., 24h)</td>
      <td>Verify HMAC-SHA256 / Ed25519 signature locally in CPU (~3 &mu;s, 0 network hop)</td>
      <td><strong>0 MB</strong> Redis; ~180–500 B carried in every HTTP header</td>
      <td><strong>No.</strong> Once issued, a stolen token stays valid on all nodes until <code>exp</code> expires.</td>
      <td>Short-lived service-to-service calls (internal microservices) or 1–5 minute tokens where revocation window is acceptable.</td>
    </tr>
    <tr>
      <td><strong>C. Hybrid: Short Access JWT (5–15 min) + Redis Refresh / <code>tokenVersion</code></strong></td>
      <td>Normal reads verify JWT locally (~3 &mu;s); sensitive writes or refresh calls check Redis/DB</td>
      <td>~120 B/user in Redis &rarr; 50k users = <strong>~5.7 MB RAM</strong>; near-zero network hop on hot reads</td>
      <td><strong>Yes (within TTL)</strong>, or instant if you check a compact <code>jti</code> denylist / <code>tokenVersion</code> cache in Redis.</td>
      <td>High-QPS mobile + web APIs (React Native + Next.js) that want fast edge/gateway verification plus safe session revocation and multi-device logout.</td>
    </tr>
  </tbody>
</table>

<p>Notice a critical Stage 3 nuance: <strong>Redis is cheap for sessions</strong>. Many juniors avoid Redis sessions out of fear that "Redis will run out of RAM", then adopt 7-day un-revocable JWTs. Do the math first (verified in Demo 2 Part A below): 50,000 simultaneous logged-in users in Redis occupy roughly <strong>18.1 MB</strong> — less than 0.3% of a 6 GB server! Even 1,000,000 concurrent sessions fit comfortably inside a 1 GB Redis instance. Choose JWT vs Redis based on <strong>revocation semantics and network hop budget</strong>, not imagined RAM panic.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running Redis sessions with <code>maxmemory-policy allkeys-lru</code> on the same Redis instance as your page cache.</strong> If a cache spike fills Redis memory, Redis starts evicting keys — including active user sessions! Suddenly thousands of users get logged out at random in the middle of a form. Run a <strong>separate Redis instance</strong> for sessions/leases with <code>noeviction</code> and persistence (AOF/replica), kept strictly isolated from your cache Redis.</p></div>

<h3>3. File uploads that never touch local disk</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-storage/learn?lessonSlug=os-4-1-vi-sao">Object Storage — 4.1 Why direct upload from the browser bypasses server limits</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Node.js — 10.2 Object storage and presigned URLs</a>: you already learned S3/R2 SDK mechanics and why direct browser uploads avoid server bottlenecks. In Stage 3, we quantify what breaks across <strong>N app servers and a Load Balancer</strong> — and design the complete four-step commit and sweep flow cleanly.</p></div>

<p>On a single VPS (Stage 1), calling <code>multer({ dest: './uploads' })</code> seems harmless because the same container that wrote <code>./uploads/report.pdf</code> also reads it back (multipart resumable uploads and orphan-file sweeps at larger scale will be covered in <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>). The second you add <code>app-2</code> and <code>app-3</code> behind a Load Balancer, three failures happen simultaneously:</p>
<ol>
  <li><strong>Cross-node 404 failures — mathematically <code>(N - 1) / N</code>:</strong> Student uploads a lab photo to <code>app-1</code>'s local container filesystem. When the browser immediately renders <code>&lt;img src="/uploads/photo.jpg"&gt;</code>, the Load Balancer routes that GET to <code>app-2</code> or <code>app-3</code> &rarr; <strong>66.7% 404 Not Found</strong> on a 3-node cluster! Worse, the next rolling deploy destroys <code>app-1</code>'s ephemeral container disk and wipes the file forever.</li>
  <li><strong>Memory, disk, and Load Balancer choking (even if you proxy to R2):</strong> Some teams fix local disk by receiving the 25 MB file in Express (memory/temp buffer) and streaming it onward to R2. That avoids 404s, but 40 concurrent students uploading 25 MB lab videos still shove <strong>1,000 MB</strong> through your Load Balancer and Node event loop — saturating bandwidth, blowing LB request timeouts (remember Cloudflare's ~100–125 s <code>524</code> timeout!), and starving normal JSON API requests.</li>
  <li><strong>Why NFS / shared network disk (EFS) is rarely the right answer for user media:</strong> Mounting a shared POSIX filesystem across app servers hides the 404 bug, yet every upload still passes through your app tier, NFS adds latency and becomes a single bottleneck/SPOF, and you still pay app-server egress to serve files back.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Authorize</span><span class="lz-t">Browser &rarr; App (1 KB JSON)</span><span class="lz-d">Browser asks <code>POST /api/uploads/presign</code> with filename, MIME type, and exact byte <code>size</code>. Any stateless app node verifies auth/quota and checks <code>size &le; 25 MB</code>, inserts a <code>PENDING</code> row in PostgreSQL, and signs a 5-minute AWS SigV4 presigned <code>PutObject</code> URL locking exact <code>Content-Length</code> + <code>Content-Type</code> in <code>X-Amz-SignedHeaders</code> (note: range limits like <code>content-length-range</code> only exist in S3 Presigned <code>POST</code> policies, which R2 does not support).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Upload</span><span class="lz-t">Browser &rarr; Cloudflare R2 / S3 (25 MB)</span><span class="lz-d">Browser uploads binary bytes <strong>directly</strong> to R2/S3. Zero media bytes touch your Load Balancer, Express RAM, or local SSD. Even 500 parallel uploads barely move app CPU.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Confirm</span><span class="lz-t">Browser &rarr; App &rarr; Verify &rarr; DB</span><span class="lz-d">Browser calls <code>POST /api/uploads/:id/complete</code>. Any app node runs a lightweight <code>HeadObject</code> on R2 to confirm the object exists and check its <code>Content-Length</code>; to verify real file magic bytes without downloading the whole 25 MB blob (since client-supplied <code>Content-Type</code> is easily spoofed), read only the first few hundred bytes via <code>GetObject</code> with <code>Range: bytes=0-511</code> (or offload scanning to an async worker), then flip the DB row from <code>PENDING</code> to <code>ACTIVE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Sweep</span><span class="lz-t">Single-runner Cron / R2 Lifecycle</span><span class="lz-d">If a user closes their tab mid-upload, the row stays <code>PENDING</code>. A lifecycle rule (or single-runner cron job from Section 5) deletes unconfirmed objects older than 24 hours so orphan blobs never inflate your bill.</span></div>
</div>

<h3>4. Rolling deploy with zero dropped requests</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx — 9.5 Zero-drop deploys</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS — 13.4 Swapping containers without dropping requests</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">14.2 Two servers behind a load balancer</a>: you already saw nginx reload and container swap commands. Here we examine the <strong>exact millisecond race condition</strong> between the Load Balancer's health-check loop and Node's <code>SIGTERM</code> shutdown — and prove by simulation why even "rolling restarts" still drop hundreds of requests when one wait step is missing.</p></div>

<p>Many developers assume that running 3 stateless instances behind a Load Balancer automatically gives zero-downtime deploys. In practice, a naive rolling deploy ("send <code>SIGTERM</code> to <code>app-1</code>, call <code>server.close()</code> immediately, boot <code>v2</code>") <strong>still drops hundreds of requests with 502 Bad Gateway</strong>! Why? Because shutting down a process and removing it from the Load Balancer happen <em>asynchronously</em> on two different machines:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Flip <code>/ready</code> &rarr; 503 (Keep serving!)</span><span class="lz-d">On <code>SIGTERM</code>, set <code>isShuttingDown = true</code> so <code>GET /ready</code> immediately returns <code>503</code>. <strong>Do NOT close the HTTP port yet!</strong> Keep accepting and finishing requests normally.</span></div>
  <div class="lz-step"><span class="lz-k">t = 0..5000 ms</span><span class="lz-t"><code>preStop</code> wait &gt; LB detect window</span><span class="lz-d">If LB checks <code>/ready</code> every 2 s and removes a node after 2 failures (4 s worst case), wait <strong>5 s</strong> (<code>preStop &gt; interval &times; threshold</code>). Every lingering request the LB still routes during those 4 s succeeds with 200 OK instead of 502!</span></div>
  <div class="lz-step"><span class="lz-k">t = 5000 ms</span><span class="lz-t">Stop accepting &amp; drain in-flight</span><span class="lz-d">Now that LB traffic to this node is truly 0, call <code>server.close()</code>, send <code>Connection: close</code> on keep-alive sockets, and wait up to <code>drainTimeout</code> (e.g., 10–30 s) for active requests to finish, then close Prisma/Redis pools cleanly and <code>process.exit(0)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Next node</span><span class="lz-t">Verify v2 <code>/ready = 200</code> + smoke-test</span><span class="lz-d">Only after <code>app-1 (v2)</code> passes <code>/ready = 200</code> and smoke-test does the orchestrator move to <code>app-2</code>. If <code>v2</code> crashes on boot (like an Alpine/glibc mismatch), rollout halts automatically while <code>app-2</code> &amp; <code>app-3 (v1)</code> keep serving 100% of users!</span></div>
</div>

<div class="note-ct"><p><strong>Connecting directly to <code>cuongthai.com</code>'s real incident (18/08/2026):</strong> On a single VPS (Stage 1), building the backend with the wrong Dockerfile (Alpine/<code>musl</code> vs Prisma's <code>glibc</code> engine) caused the lone backend container to crash-loop, leaving <strong>the entire API returning 502 for ~7 minutes</strong>. In Stage 3 with 3 instances + rolling deploy + readiness probe, <code>app-1 (v2)</code> never passes <code>GET /ready = 200</code>, the Load Balancer never sends it a single user request, the rollout aborts automatically, and <code>app-2</code> + <code>app-3 (v1)</code> absorb all traffic with <strong>0 seconds of downtime</strong>! Combined with expand-and-contract backward-compatible DB migrations from <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>, deploys become boring.</p></div>

<h4>Separate <code>/live</code> (Liveness) from <code>/ready</code> (Readiness)</h4>
<p>Never use one <code>/health</code> endpoint for everything:</p>
<ul>
  <li><strong><code>GET /live</code> (Liveness probe):</strong> Answers "is this Node process wedged/deadlocked?" Returns <code>200</code> immediately without touching PostgreSQL or Redis. If <code>/live</code> fails, the orchestrator restarts the container.</li>
  <li><strong><code>GET /ready</code> (Readiness probe):</strong> Answers "should the Load Balancer send traffic here?" Returns <code>503</code> immediately when <code>isShuttingDown</code> is true or when the DB pool is unreachable — telling the Load Balancer to stop routing here <em>without</em> needlessly restarting a healthy process. (Recall <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js — 15.6 Health checks and alerts</a>.)</li>
</ul>

<h4>Demo 2 — Session sizing &amp; JWT verification, Upload comparison &amp; Zero-Drop Rolling Deploy simulator</h4>
<p>Run <code>chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code>. Part A benchmarks real <code>node:crypto</code> HMAC-SHA256 JWT verification (including <code>alg</code> and <code>exp</code> checks) across 20,000 iterations and computes exact Redis RAM budgets. Part B quantifies 40 concurrent 25 MB uploads across 3 app servers and signs a real AWS SigV4 presigned <code>PutObject</code> URL locking exact <code>Content-Length</code> + <code>Content-Type</code>. Part C simulates 4,200 requests (120 req/s, 5% slow 1.5 s requests) across three deploy strategies:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span>
<span class="tok-comment">// Part A: Real node:crypto HS256 JWT verify benchmark + Redis session RAM budget (50,000 active sessions)</span>
<span class="tok-comment">// Part B: Local disk ./uploads vs Node proxy vs Direct Presigned URL (40 x 25 MB on 3 app nodes)</span>
<span class="tok-comment">// Part C: Rolling deploy millisecond simulation (Stop-all vs Naive rolling vs Graceful preStop + drain)</span>
<span class="tok-comment">// Try breaking preStop: PRESTOP_WAIT_MS=2000 node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span>

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function verifyJwtHs256(token, secret, nowMs = Date.now()) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sig] = parts;
  let header;
  try { header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')); } catch { return null; }
  if (header.alg !== 'HS256') return null;
  const expected = crypto.createHmac('sha256', secret).update(&#96;&#36;{headerB64}.&#36;{bodyB64}&#96;).digest('base64url');
  const sigBuf = Buffer.from(sig), expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  let payload;
  try { payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8')); } catch { return null; }
  if (typeof payload.exp !== 'number' || payload.exp * 1000 &lt;= nowMs) return null;
  return payload;
}
<span class="tok-comment">// Full benchmark + presigned URL generator + rolling deploy simulator in chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; CPU timings like <code>65.2 ms</code> will vary slightly on your machine):</p>
<div class="out">=== DEMO 2: PHIEN REDIS/JWT, UPLOAD KHONG GHI DIA &amp; ROLLING DEPLOY KHONG ROI REQUEST ===

--- PHAN A: SO SANH 4 MO HINH PHIEN (50,000 NGUOI DUNG DONG THOI, 3 APP SERVER) ---
Do that node:crypto HS256: xac minh 20,000 JWT het 65.2 ms (~3.26 us/luot, kich thuoc token=188 byte)

Mo hinh phien                |  RAM Redis | Mat khi deploy | Thu hoi tuc thi? | Ghi chu kien truc
-----------------------------+------------+----------------+------------------+-------------------------------
1. RAM cuc bo (Stateful)     |     0.0 MB | ~33% user      | Co (1 node)      | HONG khi scale ngang
2. Redis Opaque Session      |    18.1 MB | 0% user        | Co (DEL 1 key)   | +1 hop Redis (~0.3-1 ms)
3. JWT thuan (TTL 24h)       |     0.0 MB | 0% user        | KHONG (cho 24h)  | 0 hop mang; rui ro mat token
4. Lai: JWT 15p + Redis      |     5.7 MB | 0% user        | Co (refresh/tv)  | Can bang: nhanh + khoa ngay

--- PHAN B: FILE UPLOAD (40 LUONG DONG THOI x 25 MB TREN 3 APP SERVER) ---
Cach upload                    | Byte qua App/LB | Dia cuc bo/App | Ty le 404 cheo
-------------------------------+-----------------+----------------+---------------
1. Multer ghi ./uploads        |         1000 MB |         333 MB |  66.7% (HONG!)
2. Proxy qua Node -&gt; R2        |         1000 MB |           0 MB | 0.0% (nghen LB)
3. Presigned URL -&gt; R2 thang   |         48.0 KB |           0 MB |  0.0% (TOI UU)
Vi du URL ky san SigV4 PutObject (han 300s, khoa Content-Length=26214400 &amp; Content-Type=video/mp4):
  https://r2-upload.labflow.example/labflow/submissions/2026-12/bk_8841/oscilloscope-capture.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&amp;X-Amz-Credential=R2DEMOACCESSKEY001%2F20261202%2Fauto%2Fs3%2Faws4_request&amp;X-Amz-Date=20261202T070000Z&amp;X-Amz-Expires=300&amp;X-Amz-SignedHeaders=content-length%3Bcontent-type%3Bhost&amp;X-Amz-Signature=1e4a281313d925e20ecad11dda3709163abafb40361b9639e72e6b01f8ef5cd1

--- PHAN C: MO PHONG ROLLING DEPLOY (3 APP SERVER, 120 req/s, LB health check moi 2000 ms x 2) ---
Cua so LB phat hien node ngung san sang (/ready=503): 4000 ms | preStop wait: 5000 ms | drain timeout: 10000 ms

Chien luoc deploy                | Tong req |   200 OK | 502 (LB cham) | Cat in-flight | 503 het node |  Tong roi
---------------------------------+----------+----------+---------------+---------------+--------------+----------
1. Tat het roi bat lai           |     4200 |     3452 |           480 |            28 |          240 |       748
2. Rolling ngay tho (tat ngay)   |     4200 |     3692 |           480 |            28 |            0 |       508
3. Rolling chuan (drain+preStop) |     4200 |     4200 |             0 |             0 |            0 |         0

Quy tac vang: preStop (5000 ms) PHAI lon hon (healthInterval x unhealthyThreshold = 4000 ms).
Xac nhan: 0 request roi khi preStop &gt; cua so LB va drainTimeout &gt; thoi gian request cham nhat (1500 ms).</div>

<p>Compare the three rows in Part C side by side (<code>3,452 + 480 + 28 + 240 = 4,200</code>):</p>
<ol>
  <li><strong>Stop-all (Stage 1 swap):</strong> Drops <strong>748 requests</strong> (480 hitting closed ports while LB hasn't noticed + 28 active requests severed mid-flight + 240 getting 503 because zero healthy backends remain).</li>
  <li><strong>Naive rolling restart:</strong> Still drops <strong>508 requests</strong>! Even though two other nodes stayed healthy (0 of 503), each node closed its port immediately on <code>SIGTERM</code> while the LB took 4 seconds (<code>2,000 ms &times; 2</code>) to notice — causing 480 requests to slam into dead sockets (502) and 28 active requests to reset mid-flight.</li>
  <li><strong>Graceful rolling deploy (<code>preStop = 5,000 ms &gt; 4,000 ms</code> + drain):</strong> <strong>4,200 / 4,200 requests return 200 OK — 0 dropped!</strong> (Try running Practice step 2 with <code>PRESTOP_WAIT_MS=2000</code> and watch 240 errors immediately return.)</li>
</ol>

<h4>Illustrative production code: Node.js/Express Graceful Shutdown &amp; nginx Upstream</h4>
<p>Below is the Node/Express shutdown handler and an open-source nginx upstream block (illustrative snippets — not executed inside the sandbox because nginx/Docker are not running here; the timing mechanics ran in Demo 2 Part C above). <strong>Important distinction:</strong> automatic deregistration via <code>GET /ready = 503</code> during the 5 s <code>preStop</code> wait works with Load Balancers that run <strong>active HTTP health checks</strong> (such as <strong>AWS ALB</strong>, <strong>HAProxy</strong> with <code>option httpchk GET /ready</code>, <strong>Envoy</strong>, or <strong>Caddy</strong>). Open-source <strong>nginx</strong> (<code>max_fails=2 fail_timeout=10s</code>) only performs <em>passive</em> health checks on real client traffic and never proactively polls <code>/ready</code> (active <code>health_check</code> requires commercial NGINX Plus) — meaning during a 5 s sleep, open-source nginx would still forward new requests (including <code>POST</code>) to the shutting-down node. Behind open-source nginx, mark the node <code>down</code> in the <code>upstream</code> block and run <code>nginx -s reload</code> <em>before</em> sending <code>SIGTERM</code> to Node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Node.js / Express graceful shutdown handler (not executed in sandbox; mechanics verified in Demo 2 Part C)</span>
let isShuttingDown = false;

app.get('/live', (_req, res) =&gt; res.status(200).json({ status: 'alive' }));

app.get('/ready', async (_req, res) =&gt; {
  if (isShuttingDown) return res.status(503).json({ status: 'draining' });
  try {
    await prisma.&#36;queryRaw&#96;SELECT 1&#96;;
    return res.status(200).json({ status: 'ready' });
  } catch {
    return res.status(503).json({ status: 'db_unavailable' });
  }
});

const server = app.listen(3000);
<span class="tok-comment">// CRITICAL: keepAliveTimeout MUST exceed the Load Balancer's idle keep-alive timeout (e.g., AWS ALB default 60s -&gt; set 65s)</span>
<span class="tok-comment">// Otherwise Node closes an idle socket at the exact millisecond LB reuses it -&gt; random 502 errors!</span>
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true; <span class="tok-comment">// 1. /ready immediately flips to 503</span>
  console.log(&#96;[&#36;{signal}] /ready=503; waiting 5s for LB deregistration...&#96;);

  setTimeout(() =&gt; {     <span class="tok-comment">// 2. preStop &gt; (healthInterval * unhealthyThreshold)</span>
    server.close(async () =&gt; { <span class="tok-comment">// 3. Stop new connections, drain in-flight</span>
      await prisma.&#36;disconnect();
      await redis.quit();
      process.exit(0);
    });
    setTimeout(() =&gt; process.exit(1), 15_000).unref(); <span class="tok-comment">// 4. Hard safety cap</span>
  }, 5_000);
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>

<pre><code class="language-text"><span class="tok-comment"># Illustrative open-source nginx L7 Load Balancer upstream (not executed in sandbox; LB routing &amp; health mechanics verified in Demos 1 &amp; 2)</span>
upstream labflow_api {
    least_conn;                          <span class="tok-comment"># Drains load away from slow/GC-paused nodes</span>
    <span class="tok-comment"># Note: open-source nginx only does passive checks (max_fails); it does NOT actively poll /ready.</span>
    <span class="tok-comment"># Before sending SIGTERM to a node during rolling deploy, mark it "down" here and run: nginx -s reload</span>
    server 10.20.0.11:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.12:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.13:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.14:3000 max_fails=2 fail_timeout=10s;
    keepalive 64;                        <span class="tok-comment"># Reuse upstream TCP sockets to avoid ephemeral port exhaustion</span>
}

server {
    listen 443 ssl http2;
    server_name api.labflow.example;

    location / {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";  <span class="tok-comment"># Required for upstream keepalive</span>
        proxy_set_header Host &#36;host;
        proxy_set_header X-Real-IP &#36;remote_addr;
        proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto &#36;scheme;
        proxy_next_upstream error timeout http_502 http_503; <span class="tok-comment"># Without non_idempotent: skips retrying sent POST/LOCK/PATCH; still retries GET/HEAD/PUT/DELETE (and POST on TCP connect failure)</span>
        proxy_next_upstream_tries 2;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting Node's default <code>server.keepAliveTimeout</code> (5 seconds) behind an L7 Load Balancer (60 seconds).</strong> Node.js closes idle HTTP keep-alive connections after 5 seconds by default, whereas AWS ALB / Cloudflare / nginx keep upstream connections pooled for 60 seconds. If the LB sends a fresh request down a socket at millisecond 5,001 — right as Node sends a TCP FIN — users see mysterious, intermittent <strong>502 Bad Gateway</strong> errors even when CPU is at 5%! Always set <code>server.keepAliveTimeout</code> <strong>higher</strong> than the LB's idle timeout (e.g., 65 s vs 60 s) and <code>headersTimeout</code> slightly above that (66 s).</p></div>

<h3>5. Cron runs in exactly one place (and the fencing-token trap)</h3>

<p>Everything we fixed so far handles <em>incoming HTTP requests</em>. Now imagine you deploy your Express app (which contains a <code>node-cron</code> job sending daily lab-fee invoices at 07:00) onto 4 stateless instances. At 07:00:00 sharp, <strong>all 4 containers wake up and fire the same job simultaneously</strong>. Every student gets 4 duplicate emails — or worse, gets billed 4 times! Think of the restaurant analogy: you can hire 4 cooks to serve 4&times; more tables, but you must have <em>exactly one</em> manager holding the key to close the cash register at 22:00.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis — 7.5 Distributed locks, and what they cannot promise</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js — 12.4 Atomicity: rate limits and distributed locks done right</a>: you already saw Redis <code>SET key token NX PX ttl</code> and Lua compare-and-delete. You will also explore multi-machine cron workers further in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> and leader leases in <a href="/courses/distributed-systems">Distributed Systems</a> once those courses open in full. Here we compare the <strong>three Stage 3 architectural patterns</strong> and prove with real SQLite code why a lease alone fails without a <strong>fencing token</strong> (as analyzed by Martin Kleppmann in <em>Designing Data-Intensive Applications</em>, 2017).</p></div>

<h4>Three production patterns to guarantee single-runner cron</h4>

<table>
  <thead>
    <tr>
      <th>Pattern</th>
      <th>How it works</th>
      <th>Pros</th>
      <th>Cons / when it breaks</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. External Scheduler (Cron &rarr; Queue / HTTP)</strong></td>
      <td>GitHub Actions cron, Kubernetes <code>CronJob</code>, or AWS EventBridge triggers <em>one</em> job message into a queue (BullMQ) or calls an internal idempotent endpoint.</td>
      <td>App servers stay 100% pure HTTP; clean audit trail; zero duplicate scheduling from app scale-out. (This is how <code>cuongthai.com</code> runs its weekly VPS disk-cleanup cron on GitHub Actions!)</td>
      <td>External schedulers can drift by minutes under load (see <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">GitHub Actions — 1.3 schedule lag</a>) and may fire at-least-once &rarr; the handler MUST still be idempotent!</td>
    </tr>
    <tr>
      <td><strong>2. Dedicated Singleton Scheduler / Worker</strong></td>
      <td>Run a separate <code>worker-cron</code> container with <code>replicas = 1</code> (or Spring <code>@Scheduled</code> + ShedLock) that enqueues work onto Redis/BullMQ.</td>
      <td>Full control over exact second-level timing and VPC database access; scaling web pods never multiplies cron jobs.</td>
      <td>If that single container crashes, cron pauses until restarted; during rolling deploy of the scheduler itself, two instances can briefly overlap &rarr; still needs a DB/Redis lock!</td>
    </tr>
    <tr>
      <td><strong>3. Atomic Lease + Fencing Token + Idempotent Run Window</strong></td>
      <td>Any node may compete to acquire a time-bounded lease (<code>SET NX PX</code> or SQL <code>BEGIN IMMEDIATE</code> / <code>INSERT ... ON CONFLICT</code>), incrementing a monotonic <code>fencing_token</code>. The target store rejects stale tokens and enforces <code>UNIQUE(job_name, run_window)</code>.</td>
      <td>High availability (if leader dies mid-job, another node takes over once lease expires) + mathematically prevents split-brain overwrites after GC pauses.</td>
      <td>Slightly more code; requires heartbeat renewal for jobs longer than the lease TTL (just like CT Work's agent lease + 60 s expiry scanner on <code>cuongthai.com</code>!).</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Two real lessons from <code>cuongthai.com</code>:</strong> (1) During the <strong>19–20/08/2026 desktop-app release incident</strong>, multiple concurrent sessions triggered releases, proving that GitHub Actions' <code>concurrency:</code> setting merely <em>queues</em> duplicate runs rather than <em>blocking</em> them — causing 11 version bumps in 4.5 hours and overlapping builds on the same release! The fix was an explicit atomic check before running plus an idempotent guard blocking overwrite of an already-published version. (2) Inside <code>cuongthai.com</code>'s CT Work module, AI agents claim tasks using a <strong>time-bounded lease + heartbeat</strong> with a 60-second scanner marking expired leases as <code>Blocked</code> — the exact same lease pattern used for resilient distributed cron jobs.</p></div>

<h4>Demo 3 — Single-runner Cron with Atomic Lease, Fencing Token &amp; Idempotent Run Window (<code>node:sqlite</code>)</h4>
<p>Run <code>chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</code> (uses built-in <code>node:sqlite</code> — no flags required from Node 22.13+ / 23.4+; on Node 22.5–22.12 add <code>--experimental-sqlite</code>). Note that SQLite's <code>BEGIN IMMEDIATE</code> serializes writers on a single file/memory DB; in Stage 3 production across multiple app servers, you run the exact same SQL inside shared PostgreSQL (with <code>INSERT ... ON CONFLICT DO UPDATE WHERE expires_at &lt; now()</code> or <code>SELECT ... FOR UPDATE</code>) or Redis Lua. Watch all three scenarios run for real:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span>
<span class="tok-comment">// Real node:sqlite (DatabaseSync): atomic lease + monotonic fencing_token + UNIQUE(job_name, run_window)</span>
<span class="tok-comment">// Try changing replicas: APP_REPLICAS=6 node chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span>

import { DatabaseSync } from 'node:sqlite';

function writeWithFencing(resourceId, writer, token, payload) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const cur = db.prepare('SELECT last_fencing_token, last_writer FROM storage_guard WHERE resource_id = ?').get(resourceId);
    if (cur &amp;&amp; token &lt;= cur.last_fencing_token) {
      db.exec('ROLLBACK');
      return { ok: false, msg: &#96;TU CHOI FENCING_REJECTED: token cu=&#36;{token} &lt;= token hien tai=&#36;{cur.last_fencing_token} (cua &#36;{cur.last_writer})&#96; };
    }
    <span class="tok-comment">// Insert or update only when token strictly increases</span>
    db.exec('COMMIT');
    return { ok: true };
  } catch (err) { db.exec('ROLLBACK'); throw err; }
}
<span class="tok-comment">// Full 3-scenario demo (Naive 4x duplicate, GC pause stale overwrite, Fencing + UNIQUE protection) in chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: CRON CHI CHAY MOT NOI — LEASE NGUYEN TU &amp; FENCING TOKEN (4 APP SERVER) ===

[Kich ban 1 — node-cron dat ben trong moi app container (KHONG khoa)]
  07:00:00 | app-1 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-2 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-3 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-4 kich hoat job daily_lab_billing -&gt; gui 120 email
  -&gt; HAU QUA: Tong cong 480 email bi gui (TRUNG 4x — moi sinh vien nhan 4 thu!)

[Kich ban 2 — Co khoa lease TTL 5000 ms NHUNG kho dich khong kiem fencing token]
  t=0 ms    | app-1 gianh lease (token=1, han +5000 ms) -&gt; dung hinh do GC pause 7000 ms!
  t=7000 ms | Lease het han -&gt; app-2 gianh lease (token=2) -&gt; ghi ket qua SACH len kho dich.
  t=7200 ms | app-1 tinh day tu GC pause, TUONG minh van cam khoa -&gt; ghi de du lieu cu len kho dich!
  -&gt; HAU QUA: Du lieu bi ghi de im lang vi kho dich khong co chot chan theo fencing token.

[Kich ban 3 — Chuan production: Atomic Lease + Fencing Token + UNIQUE(job_name, run_window)]
  t=0 ms    | app-1 -&gt; THANG LEASE (NEW_LEASE, fencing_token=1)
  t=0 ms    | app-2 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=0 ms    | app-3 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=0 ms    | app-4 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=7000 ms | app-1 treo qua han 5000 ms -&gt; app-2 tiep quan (EXPIRED_TAKEOVER, fencing_token=2)
  t=7100 ms | app-2 ghi kho dich: GHI THANH CONG (token=2) | chot cua so 2026-12-02T07:00Z: DA GHI (120 hoa don)
  t=7300 ms | app-1 tinh day cam token cu (1) co ghi: TU CHOI FENCING_REJECTED: token cu=1 &lt;= token hien tai=2 (cua app-2)
  t=7301 ms | app-1 co chot cua so 2026-12-02T07:00Z: BI CHAN BOI UNIQUE(job_name, run_window)

--- KIEM CHUNG TRONG SQLITE ---
Kho dich cuoi cung : writer=app-2 | last_fencing_token=2 | payload="120 invoices finalized"
So luot billing_runs da chot cho 2026-12-02T07:00Z: 1 (executed_by=app-2, invoices=120)
Ket luan: Dung 1 luot chay thanh cong; node treo tu phuc hoi; node tinh day muon bi fencing token + UNIQUE chan 100%.</div>

<p>Here is the exact PostgreSQL single-statement lease query used in production across multiple app servers (illustrative SQL — not executed in sandbox; equivalent atomic lease logic ran on SQLite in Demo 3 above):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL atomic lease with monotonic fencing_token (not executed in sandbox; verified in Demo 3)</span>
<span class="tok-comment">-- Succeeds (returns 1 row with new fencing_token) ONLY if no row exists OR the previous lease expired.</span>
<span class="tok-keyword">INSERT INTO</span> cron_leases (job_name, owner_id, expires_at, fencing_token)
<span class="tok-keyword">VALUES</span> (<span class="tok-string">'daily_lab_billing'</span>, &#36;1, now() + interval <span class="tok-string">'60 seconds'</span>, 1)
<span class="tok-keyword">ON CONFLICT</span> (job_name) <span class="tok-keyword">DO UPDATE</span>
  <span class="tok-keyword">SET</span> owner_id = <span class="tok-keyword">EXCLUDED</span>.owner_id,
      expires_at = <span class="tok-keyword">EXCLUDED</span>.expires_at,
      fencing_token = cron_leases.fencing_token + 1
  <span class="tok-keyword">WHERE</span> cron_leases.expires_at &lt; now()
<span class="tok-keyword">RETURNING</span> fencing_token;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting a Redis lock with TTL alone for financial/billing cron jobs without idempotency or a fencing token.</strong> A distributed lock is a <em>coordination hint</em> to avoid wasted work, never a 100% safety guarantee by itself. A 7-second JVM/V8 GC pause, a kernel swap stall, or a temporary network blip can let the lock expire while the first process still believes it holds the lock. Always combine the lease with a database-enforced guard: either a <strong>monotonic fencing token</strong> check or an <strong>idempotency unique constraint</strong> (<code>UNIQUE(job_name, run_window)</code> / <code>UNIQUE(invoice_id)</code>) on the target table.</p></div>

<h3>6. What if…? And the attacker's view of Stage 3</h3>

<h4>Three "What if…" architectural scenarios</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Load Balancer itself dies?</div><div class="lz-nsub">You removed app-server SPOF only to create a new single point of failure in front of them! In production, never rely on one bare nginx VPS without failover: either use a <strong>cloud managed Load Balancer</strong> (multi-AZ redundant automatically, e.g., AWS ALB / Cloudflare Load Balancing) or run <strong>two nginx/HAProxy nodes in Active-Passive</strong> with a floating virtual IP (Keepalived / VRRP) so failover happens in seconds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the Redis holding user sessions crashes?</div><div class="lz-nsub">If you use opaque Redis sessions on a single un-replicated node, a Redis crash logs everyone out (users must re-login — bad UX, though PostgreSQL data is safe). Mitigation: enable Redis replication + Sentinel (or managed HA Redis) and AOF persistence for the session store, OR use the <strong>Hybrid short-lived JWT (10–15 min) + Redis refresh</strong> pattern so active readers survive a brief Redis restart uninterrupted.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if you scale to 10 app servers and the site STILL slows down (or crashes)?</div><div class="lz-nsub">Classic launch failure pattern (seen qualitatively in high-profile collapses like <strong>HealthCare.gov in October 2013</strong> and the <strong>Ticketmaster Taylor Swift presale in November 2022</strong>, where traffic spikes overwhelmed shared downstream tiers): scaling stateless app servers linearly multiplies database queries and connections. If PostgreSQL CPU is at 95% or lock contention spikes, adding more app servers just hits the database harder! That is the exact signal to advance to <strong>Stage 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4</a>): caching, read replicas, and async queues</strong>.</div></div></div>
</div>

<h4>Four attacker angles at Stage 3 — and how to close them</h4>
<ol>
  <li><strong>Spoofing <code>X-Forwarded-For</code> to bypass rate limits or IP allowlists:</strong> Behind Cloudflare + nginx, Express sees <code>req.ip</code> as the proxy's private IP (<code>10.20.0.5</code>) unless you configure <code>app.set('trust proxy', N)</code> with the <em>exact</em> number of trusted proxy hops. If you mistakenly set <code>trust proxy: true</code> (trust everyone), an attacker sends a forged header <code>X-Forwarded-For: 1.2.3.4</code> on every request, appearing as a brand-new IP each time to bypass per-IP rate limits — or spoofs <code>127.0.0.1</code> to bypass IP-based admin checks! Always strip/overwrite untrusted headers at the edge/LB and configure the exact hop count (covered deeply in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>).</li>
  <li><strong>Slowloris &amp; oversized upload DoS:</strong> If uploads flow through your app tier instead of presigned R2 URLs, an attacker opens 200 slow connections trickling 1 byte/sec of a 500 MB body, exhausting every LB worker and Node connection slot. Fix: enforce strict LB body/header timeouts, validate <code>size &le; 25 MB</code> at <code>/presign</code> and issue SigV4 presigned <code>PUT</code> URLs locking exact <code>Content-Length</code> + <code>Content-Type</code> in <code>X-Amz-SignedHeaders</code> (or S3 Presigned <code>POST</code> policy with <code>content-length-range</code> if on AWS S3), and rate-limit the <code>/presign</code> endpoint per user.</li>
  <li><strong>Stolen long-lived JWT replay:</strong> If an attacker steals a 30-day pure stateless JWT via XSS or a leaked log, clicking "Log out all devices" does nothing because no app server checks a central store. Fix: keep access JWTs short (5–15 min) in <code>HttpOnly; Secure; SameSite</code> cookies (or short bearer tokens), store refresh tokens + <code>tokenVersion</code> in Redis, and immediately revoke on password reset or breach.</li>
  <li><strong>Exposed internal endpoints (<code>/ready</code>, <code>/metrics</code>, <code>/internal/cron/*</code>):</strong> Teams using external HTTP schedulers often mount <code>POST /internal/cron/run-billing</code> on the same Express port exposed via the public Load Balancer. An attacker scanning paths triggers your billing cron 50 times in a minute! Fix: block <code>/internal/*</code> and <code>/metrics</code> at the public LB, bind internal routes to a private network port, AND require HMAC/shared-secret auth + idempotency keys even on internal calls.</li>
</ol>

<h3>7. How companies do this in practice</h3>

<ul>
  <li><strong>Rolling vs Blue-Green vs Canary:</strong> <em>Rolling deploy</em> (replace 1 node at a time) needs zero extra standby fleet cost — great default for Stage 3. <em>Blue-Green</em> boots a full parallel fleet (<code>v2</code>), verifies it, and flips the LB target group in 1 second (instant rollback by flipping back, costs 2&times; compute briefly). <em>Canary</em> shifts 5% &rarr; 25% &rarr; 100% of traffic to <code>v2</code> while watching p99 latency and 5xx error budgets before rolling out fully.</li>
  <li><strong>Kubernetes &amp; AWS ECS termination lifecycle:</strong> On <strong>Kubernetes</strong>, Pod termination starts at <code>t = 0</code> in parallel: the control plane immediately removes the <code>Terminating</code> Pod from <code>EndpointSlices</code> (asynchronously propagated to <code>kube-proxy</code>, Ingress, and ALB controllers), while <code>kubelet</code> runs the <code>lifecycle.preStop</code> hook (e.g., <code>sleep 15</code>) <strong>before</strong> sending <code>SIGTERM</code> — giving networking controllers time to finish syncing endpoints while the app still serves lingering requests. Only after <code>preStop</code> finishes does <code>kubelet</code> send <code>SIGTERM</code> so Node drains in-flight work within <code>terminationGracePeriodSeconds</code> (e.g., 45 s &gt; 15 s + max request duration). Separately, <code>readinessProbe</code> guards startup/runtime health and <code>PodDisruptionBudget</code> (<code>minAvailable: 2</code>) prevents node maintenance from draining all pods at once. On <strong>AWS ECS</strong>, the equivalent controls are the ALB Target Group's <code>deregistration_delay</code> paired with the container's <code>stopTimeout</code>.</li>
  <li><strong>Connection Pool Budget formula in every Design Review:</strong> Before approving an autoscaler's <code>maxReplicas</code>, reviewers check <code>(maxReplicas + surgeReplicas) &times; poolPerApp &lt; usableConnections</code> (notice the extra <code>+ surgeReplicas</code> during rolling deploys — when 4 old pods and 1–2 new pods overlap briefly, connection count temporarily spikes!).</li>
  <li><strong>Dead-Man's Switch for Cron Jobs:</strong> Knowing a cron didn't run twice is only half the battle — what if it silently stops running at all? Production cron runners ping a heartbeat monitor (Dead-Man's Switch) upon <em>successful completion</em>; if no ping arrives by 07:15, on-call gets paged automatically.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — calculating PostgreSQL connections for steady-state <code>N</code> replicas and forgetting rolling-deploy surge!</strong> If you run <code>N = 5</code> apps with <code>pool = 15</code> (75 connections &lt; 85 usable) and configure a rolling deploy with <code>maxSurge = 2</code>, during the 60-second deploy window <strong>7 instances run simultaneously</strong> (<code>7 &times; 15 = 105 &gt; 85</code>) — crashing your database right in the middle of every production deploy! Always include <code>maxSurge</code> in your connection budget, or put PgBouncer in front.</p></div>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher: "We added a second Express server behind nginx and now users randomly get logged out and uploaded avatars show 404. What happened and how do you fix it?"</strong>
    <br><em>Model answer:</em> Both bugs share one root cause — state was left inside a single app process. Sessions in RAM are only visible on the server that handled login, and files in local <code>./uploads</code> only exist on that machine's disk (giving 50% 404 on 2 nodes). Move sessions to shared Redis (or short JWT + Redis refresh), move uploads directly to object storage (R2/S3) via presigned URLs, and avoid hiding the bug with sticky sessions.
    <br><em>Follow-up "why":</em> "Why not just stream the uploaded file through Express to R2 instead of presigned URLs?" &rarr; Streaming still pushes 100% of upload bandwidth through your Load Balancer and Node memory/event loop, risking timeouts and starving normal API traffic; presigned URLs reduce app traffic from megabytes to ~1 KB of JSON.
    <br><em>Common mistake:</em> Suggesting Sticky Sessions + copying files between servers with <code>rsync</code>.</li>
  <li><strong>Junior (~1 year): "How do you deploy a new version across 4 Node.js servers behind a Load Balancer with zero dropped requests?"</strong>
    <br><em>Model answer:</em> Use rolling deploy with strict shutdown ordering: on <code>SIGTERM</code>, flip <code>GET /ready</code> to <code>503</code> while keeping the HTTP port open for a <code>preStop</code> wait strictly longer than <code>healthCheckInterval &times; unhealthyThreshold</code> so the LB stops routing new traffic; then call <code>server.close()</code> to drain in-flight requests, close DB/Redis pools, and exit. Also set <code>server.keepAliveTimeout</code> higher than the LB's idle timeout, keep DB migrations backward-compatible (expand-and-contract), and verify <code>v2</code> passes <code>/ready</code> before moving to the next server.
    <br><em>Follow-up "why":</em> "Why isn't calling <code>server.close()</code> immediately on <code>SIGTERM</code> enough?" &rarr; Because LB deregistration is asynchronous; during the health-check detection gap (e.g., 4 seconds), the LB still forwards new requests to the closed port, producing 502 errors.
    <br><em>Common mistake:</em> Only mentioning "run <code>pm2 reload</code>" or "put nginx in front" without explaining readiness draining and the LB detection gap.</li>
  <li><strong>Mid-level (1–2 years): "Why might Round-Robin or IP Hash degrade p99 latency on 4 identical app servers, and what do you use instead?"</strong>
    <br><em>Model answer:</em> Even identical servers have transient slowdowns (GC pauses, noisy cloud neighbors, mixed fast/heavy endpoints). Round-Robin keeps sending 25% of traffic to a struggling node until its queue explodes; IP Hash pins everyone behind a corporate or campus NAT IP onto a single node. Least-Connections or Power-of-Two-Choices (P2C) inspect active in-flight counts and automatically divert traffic away from slow nodes, keeping queues shallow and p99 low.
    <br><em>Follow-up "why":</em> "Why does Envoy's <code>LEAST_REQUEST</code> policy pick two random hosts instead of scanning all of them?" &rarr; When multiple LB instances run in parallel, global Least-Connections can cause herd effects (every LB sees the same "emptiest" node and floods it simultaneously) and scans O(N) nodes; sampling 2 random nodes and picking the lighter one is O(1) and breaks synchronization herds.
    <br><em>Common mistake:</em> Saying "Round-Robin is always balanced because every server gets equal request counts" — equal count &ne; equal work or equal speed.</li>
  <li><strong>Senior (3+ years): "You have 6 stateless API replicas and a daily billing cron job. How do you ensure it runs once even if a node crashes or freezes mid-run?"</strong>
    <br><em>Model answer:</em> First, decouple scheduling from web replicas (external scheduler or dedicated singleton worker pushing to a queue). Second, enforce single active execution with an atomic lease in PostgreSQL/Redis that issues a strictly increasing <strong>fencing token</strong> (with heartbeat renewal if the job runs long). Third — most importantly — make the target write <strong>idempotent</strong> and fencing-aware (<code>WHERE last_fencing_token &lt; :token</code> plus <code>UNIQUE(job_name, run_window)</code>), because a TTL lock alone cannot stop a GC-paused node from waking up late and overwriting clean data. Add a Dead-Man's Switch alert so silent failures page on-call.
    <br><em>Follow-up "why":</em> "What happens if your billing job calls an external payment gateway that doesn't know about your fencing token?" &rarr; Pass a deterministic <strong>idempotency key</strong> derived from <code>(job_name, run_window, invoice_id)</code> to the external provider (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>) so duplicate network calls never double-charge.
    <br><em>Common mistake:</em> Thinking <code>SET lock 1 NX EX 60</code> in Redis alone guarantees exactly-once execution.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Break the PostgreSQL connection ceiling &amp; test Load Balancer skew:</strong> Run <code>node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code> with defaults, then re-run with higher peak load and heavier NAT skew: <code>PEAK_RPS=480 POOL_PER_APP=20 CAMPUS_NAT_SHARE=0.5 node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code>. Record the minimum <code>N</code> needed for N+1 survival, the first <code>N</code> where direct PostgreSQL pooling overflows <code>85</code> connections, and the p99 ratio between Round-Robin and Power-of-Two (P2C).</li>
    <li><strong>Trigger the rolling-deploy 502 race on purpose:</strong> Run <code>node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code> (confirm <code>0</code> dropped requests in strategy 3), then violate the golden rule by setting <code>preStop</code> shorter than the 4,000 ms LB detection window: <code>PRESTOP_WAIT_MS=2000 node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code>. Observe how many <code>502</code> errors reappear and explain in one sentence why <code>preStop</code> must exceed <code>HEALTH_INTERVAL_MS &times; UNHEALTHY_THRESHOLD</code>.</li>
    <li><strong>Scale uploads &amp; sessions:</strong> Re-run Demo 2 with <code>ACTIVE_SESSIONS=250000 CONCURRENT_UPLOADS=80 APP_NODES=5</code> and write down (a) exact Redis RAM for opaque sessions vs Hybrid JWT+Redis, and (b) how cross-node local-disk 404 rate jumps when moving from 3 to 5 app servers.</li>
    <li><strong>Verify single-runner cron &amp; fencing token across 6 replicas:</strong> Run <code>APP_REPLICAS=6 node chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</code>. Trace the exact <code>fencing_token</code> progression (<code>1 &rarr; 2</code>) and verify that both <code>FENCING_REJECTED</code> and <code>UNIQUE(job_name, run_window)</code> block the late-waking stale node.</li>
  </ol>
  <p><strong>Done when:</strong> You have verified all three scripts locally, observed <code>0</code> vs <code>240</code> dropped requests when changing <code>PRESTOP_WAIT_MS</code> from <code>5000</code> to <code>2000</code>, identified the exact <code>N</code> where direct DB pooling overflows, and confirmed <code>billing_runs</code> holds strictly <code>1</code> completed row despite 6 competing replicas and a simulated GC pause.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stateless app server</span><span class="v">An app instance holding no durable or shared user state in local RAM or local disk, so any instance can serve any request identically.</span></div>
  <div class="kv"><span class="k">L4 vs L7 Load Balancer</span><span class="v">L4 routes by IP/port (TCP/UDP); L7 inspects HTTP path, headers, and cookies, terminates TLS, and performs HTTP health checks.</span></div>
  <div class="kv"><span class="k">Power-of-Two-Choices (P2C)</span><span class="v">Routing algorithm that samples two random backends and picks the one with fewer active connections — near-optimal p99 without global herd effects.</span></div>
  <div class="kv"><span class="k">N+1 redundancy</span><span class="v">Provisioning enough instances that <code>N - 1</code> surviving nodes still handle full peak load during a crash or rolling deploy.</span></div>
  <div class="kv"><span class="k">Readiness vs Liveness probe</span><span class="v"><code>/ready</code> controls whether the Load Balancer sends traffic to a node; <code>/live</code> tells the orchestrator whether a wedged process must be restarted.</span></div>
  <div class="kv"><span class="k">Graceful drain &amp; <code>preStop</code></span><span class="v">Flipping <code>/ready</code> to 503 and waiting longer than the LB detection window before closing the listening socket and finishing in-flight requests.</span></div>
  <div class="kv"><span class="k">Distributed lease</span><span class="v">A time-bounded lock (with TTL and optional heartbeat renewal) ensuring a crashed holder releases ownership automatically.</span></div>
  <div class="kv"><span class="k">Fencing token</span><span class="v">A strictly increasing number issued with every lease acquisition so the target storage layer rejects delayed writes from stale lock holders.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Stateless app tier = zero shared state in RAM or local disk:</strong> Externalize sessions to Redis or Hybrid short-lived JWT + Redis refresh, and never rely on Sticky Sessions to hide stateful code.</li>
  <li><strong>Scale-out math comes before adding boxes:</strong> Size for <strong>N+1</strong> peak survival, pick <strong>Least-Connections</strong> or <strong>Power-of-Two-Choices</strong> to protect p99 against slow nodes and campus NAT IPs, and budget PostgreSQL connections including rolling-deploy surge (use PgBouncer before hitting <code>max_connections</code>).</li>
  <li><strong>Uploads go straight from browser to R2/S3 via presigned URLs:</strong> Eliminates cross-node 404s (<code>(N-1)/N</code>) and reduces app/LB upload payload from gigabytes to ~1 KB JSON, paired with a <code>PENDING &rarr; ACTIVE</code> confirm check and orphan cleanup.</li>
  <li><strong>Zero-drop rolling deploy requires the <code>preStop</code> wait:</strong> Flip <code>/ready &rarr; 503</code>, wait strictly longer than <code>healthInterval &times; unhealthyThreshold</code>, then call <code>server.close()</code> to drain in-flight requests — and keep <code>server.keepAliveTimeout</code> above the LB idle timeout.</li>
  <li><strong>Cron runs in exactly one place:</strong> Decouple cron from web replicas (external scheduler or singleton worker) and protect execution with an atomic lease + monotonic <strong>fencing token</strong> + <code>UNIQUE(job_name, run_window)</code> idempotency guard.</li>
  <li><strong>Next bottleneck &rarr; Stage 4:</strong> Once stateless app servers scale cleanly, the shared PostgreSQL database becomes the next wall. In <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4 — Stage 4: caching, read replicas and queues</a>, we offload read load and slow background work off the primary database.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering articles on load balancing, health checks, avoiding overload, and timeouts in production distributed systems.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Official chapters on load balancing at the frontend/datacenter, handling overload, and safe release rollouts.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for session storage, memory eviction policies (<code>noeviction</code> vs <code>allkeys-lru</code>), persistence, and distributed lock patterns.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official guide to S3-compatible presigned URLs, CORS for browser uploads, and lifecycle rules to sweep orphan objects.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>http.Server.close()</code>, <code>keepAliveTimeout</code>, <code>headersTimeout</code>, <code>node:crypto</code>, and <code>node:sqlite</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Mở rộng ngang &amp; tầng ứng dụng không trạng thái</span>
<h2>Giai đoạn 3: app server không trạng thái sau load balancer</h2>
<p class="lead">Kết thúc Giai đoạn 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>), cơ sở dữ liệu đã sang máy riêng, ảnh/video đi thẳng từ R2 + CDN và việc build đã rời khỏi VPS — nhưng <strong>máy chủ ứng dụng (app server) vẫn chỉ là một máy duy nhất</strong>. Hễ chiếc VPS chạy Express đó chạm trần CPU hoặc khởi động lại khi deploy, cả trang web sập theo. Bài này đưa hệ thống lên Giai đoạn 3: chạy <em>N</em> app server giống hệt nhau, <strong>không trạng thái (stateless)</strong> đứng sau một <strong>bộ cân bằng tải (load balancer)</strong> với con số năng lực và ngân sách kết nối CSDL thật, đưa phiên đăng nhập ra Redis/JWT, upload thẳng lên lưu trữ đối tượng không chạm đĩa cục bộ, deploy cuốn chiếu không rơi một request nào, và khoá cron chỉ chạy đúng một nơi.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design — 8.4 Thiết kế API để mở rộng ngang: không trạng thái và gửi lại an toàn</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4 Hai instance, một sự thật: dùng chung rate limit, idempotency, ETag và vé</a>: bạn đã thấy tận mắt hai bản API chạy song song làm hỏng dữ liệu trong RAM, bộ đếm ID, xô giới hạn tần suất (rate limit), khoá chống lặp (idempotency) và ETag như thế nào, cùng cách đưa các hợp đồng API đó về PostgreSQL và Redis. Bài này <strong>KHÔNG</strong> lặp lại những demo hợp đồng API đó — mà đi sâu hơn ở tầm <strong>kiến trúc hệ thống và vận hành</strong>: thuật toán chia tải của load balancer khi có máy chậm, trần kết nối cơ sở dữ liệu (connection pool), bài toán dung lượng RAM so với khả năng thu hồi phiên, nghẽn băng thông khi upload qua đĩa cục bộ, toán thời gian để deploy cuốn chiếu không rơi request, và khoá thuê (lease) kèm thẻ rào chắn (fencing token) cho cron chạy đúng một nơi.</p></div>

<h3>1. Kiến trúc Giai đoạn 3: Load Balancer, năng lực N+1 và cái bẫy trần kết nối CSDL</h3>

<p>Hãy tưởng tượng bạn đang mở rộng một nhà hàng từ Giai đoạn 2 lên Giai đoạn 3. Ở Giai đoạn 2, bạn đã chuyển kho lạnh (PostgreSQL) ra phòng riêng, đưa quầy nước giải khát (R2 + CDN) ra đầu ngõ và không còn đóng bàn ghế trong bếp (build ngoài VPS). Giờ nút thắt là khu đầu bếp đứng chảo (app server Express / Spring Boot). Việc mở thêm 3 bếp nấu giống hệt nhau sau một <strong>nhân viên dẫn khách chia bàn ở cửa (Load Balancer — bộ cân bằng tải)</strong> chỉ chạy trơn tru nếu <em>bất kỳ</em> đầu bếp nào cũng nấu tiếp được món cho <em>bất kỳ</em> bàn nào mà không phải nhìn tờ giấy ghi nháp trong túi áo người khác (RAM cục bộ) hay lục nguyên liệu giấu dưới ngăn kéo riêng của một bếp (đĩa cục bộ). Kỷ luật đó chính là <strong>không trạng thái (stateless)</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng Biên &amp; DNS</span><span class="lz-v">Cloudflare DNS + CDN phục vụ trực tiếp ảnh/video từ R2 (0 byte đi qua tầng ứng dụng) và chuyển lưu lượng API/SSR động về Load Balancer.</span></div>
  <div class="lz-layer"><span class="lz-k">Load Balancer (L7)</span><span class="lz-v">Chấm dứt mã hoá TLS (HTTPS), giữ lại IP thật của người dùng (<code>X-Forwarded-For</code>), chủ động gọi <code>/ready</code> kiểm tra sức khoẻ, và chia request sang các app server còn sống bằng thuật toán Ít kết nối nhất (Least-Connections) hoặc Chọn 2 lấy 1 (Power-of-Two-Choices).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng App Stateless (N máy)</span><span class="lz-v"><em>N</em> container/VM giống hệt nhau (Express/NestJS hoặc Spring Boot). Không giữ phiên người dùng trong RAM, không lưu file upload lên đĩa cục bộ, không để vòng lặp cron tự chạy lung tung bên trong từng tiến trình web.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Trạng thái dùng chung</span><span class="lz-v">Redis (phiên dùng chung / số phiên bản token / khoá lease ngắn hạn), PgBouncer + PostgreSQL (nguồn sự thật duy nhất + gom kết nối), và Cloudflare R2 / S3 (kho lưu tệp upload).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Điều phối &amp; Cron</span><span class="lz-v">Đường ống build ngoài VPS (ảnh Docker gắn mã SHA bất biến từ Bài 2.2) + worker cron đơn lẻ hoặc bộ lập lịch ngoài (external scheduler) được bảo vệ bằng khoá thuê nguyên tử và thẻ rào chắn (fencing token).</span></div>
</div>

<h4>Load Balancer Tầng 4 (L4) và Tầng 7 (L7) — và vì sao thuật toán chia tải rất quan trọng</h4>
<p>Trước khi chọn công cụ (nginx, HAProxy, AWS ALB/NLB, Cloudflare Load Balancing), hãy phân biệt rạch ròi hai tầng mạng (xem cấu hình tay chi tiết ở <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx — 9.1 Khối upstream và bốn cách chọn máy</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">Cloud AWS — 5.1 Application Load Balancer</a>):</p>

<table>
  <thead>
    <tr>
      <th>Tầng hoạt động</th>
      <th>Đọc được gì trong gói tin</th>
      <th>Khi nào dùng &amp; đánh đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>L4 (Tầng Giao vận — TCP/UDP)</strong></td>
      <td>Chỉ thấy địa chỉ IP + số cổng TCP/UDP (vd AWS NLB, HAProxy chế độ TCP)</td>
      <td>Siêu nhẹ, chịu hàng triệu gói tin/giây, giữ nguyên kết nối TCP xuyên suốt. Nhưng KHÔNG đọc được đường dẫn URL hay HTTP header, không định tuyến được <code>/api</code> khác <code>/admin</code>, và không chia lại được các request HTTP/1.1 keep-alive hay HTTP/2 ghép kênh một khi kết nối TCP đã ghim vào một máy.</td>
    </tr>
    <tr>
      <td><strong>L7 (Tầng Ứng dụng — HTTP/HTTPS)</strong></td>
      <td>Đọc đủ đường dẫn URL, phương thức HTTP, tên miền, header, cookie (vd AWS ALB, HAProxy, Envoy, nginx)</td>
      <td>Mặc định cho web/API Giai đoạn 3: giải mã TLS một lần ở cửa, chủ động kiểm tra sức khoẻ HTTP <code>GET /ready</code> (trên ALB/HAProxy/Envoy/Caddy; riêng nginx bản mở kiểm thụ động kết hợp đánh dấu <code>down</code> + reload), tự thử lại (retry) an toàn khi upstream báo 502, xoá header giả mạo từ khách, và chia tải chuẩn theo từng request kể cả trên kết nối keep-alive. Tốn thêm chút CPU nhưng không đáng kể tới tận mức hàng chục nghìn req/s.</td>
    </tr>
  </tbody>
</table>

<h4>Con số trước, sơ đồ sau: dự phòng N+1, trần kết nối PostgreSQL và độ trễ lệch</h4>
<p>Thêm app server thứ hai <strong>KHÔNG</strong> tự động đem lại độ sẵn sàng cao hay tăng tải tuyến tính. Có hai bức tường toán học ẩn mà gần như mọi đội lên Giai đoạn 3 đều đụng phải:</p>
<ol>
  <li><strong>Quy tắc dự phòng N+1 (sống sót khi 1 máy chết hoặc đang deploy):</strong> Giả sử tải đỉnh (peak) là <code>360 req/s</code> và mỗi app server 2 vCPU / 4 GB chịu an toàn <code>140 req/s</code> ở mức 70% CPU. Nếu bạn chạy <code>N = 3</code> máy, tổng sức chịu là <code>420 req/s</code> — ngày thường thì ổn, nhưng <em>sẽ sập ngay khi deploy hoặc 1 máy chết</em>! Bởi lúc đó 2 máy còn lại chỉ gánh nổi <code>280 req/s &lt; 360 req/s</code> và kéo nhau sập dây chuyền (cascading failure). Bạn bắt buộc cần tối thiểu <strong><code>N = 4</code></strong> để <code>(N - 1) &times; 140 = 420 &ge; 360 req/s</code>.</li>
  <li><strong>Bức tường trần kết nối PostgreSQL (Connection Pool Wall):</strong> Mỗi app server mở một bể kết nối (connection pool) riêng — ví dụ Prisma đặt <code>connection_limit = 15</code>. Nếu gói Managed PostgreSQL có <code>max_connections = 100</code> (chừa 15 cho quản trị, sao lưu và migration &rarr; còn <code>85</code> kết nối dùng được), thì khi bạn mở rộng tới <code>N = 6</code> app server, tổng kết nối đòi hỏi là <code>6 &times; 15 = 90 &gt; 85</code> và PostgreSQL lập tức báo lỗi <code>FATAL: sorry, too many clients already</code>. Đặt <strong>PgBouncer</strong> ở chế độ <em>transaction pooling</em> (gom kết nối theo giao dịch) trước PostgreSQL sẽ khoá cứng số kết nối thật vào CSDL ở mức 40 bất kể phía trên có 4 hay 12 app server (nhớ lại <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Pool: trong app, và đứng trước app</a>).</li>
</ol>

<h4>Demo 1 — Tính năng lực N+1, ngân sách kết nối CSDL &amp; mô phỏng 4 thuật toán Load Balancer khi lệch tải</h4>
<p>Chạy tệp <code>chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code> (thuần Node.js, bộ sinh ngẫu nhiên cố định để tái lập 100%). Phần A tính năng lực sống sót N+1, so sánh kết nối trực tiếp với PgBouncer và chi phí tham chiếu hàng tháng qua đầy đủ <code>N = 1..8</code> máy. Phần B phát lại 12.000 request hỗn hợp (85% request thường ~26 ms, 15% endpoint báo cáo/AI nặng ~250 ms &rarr; thời gian xử lý trung bình có trọng số <code>0,85 &times; 26 + 0,15 &times; 250 = 59,6 ms</code>; 35% lưu lượng là sinh viên cùng ngồi Wi-Fi FPTU chia chung 1 IP NAT) qua 4 app server trong đó Node 4 đang chậm gấp 3 lần (do dọn rác bộ nhớ GC hoặc hàng xóm cùng máy ảo ăn CPU — <em>noisy neighbor</em>). Mỗi node mô phỏng có <code>SLOTS_PER_NODE = 8</code> khe xử lý song song, nên một máy khoẻ chịu được khoảng <code>8 / 0,0596 &approx; 134 req/s</code>, Node 4 chậm 3&times; chỉ còn <code>~45 req/s</code>, và tổng sức chịu của cả cụm 4 máy vẫn đạt <code>3 &times; 134 + 45 &approx; 447 req/s</code> (&gt; tải đỉnh 360 req/s):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span>
<span class="tok-comment">// Phan A: Nang luc N+1, tran max_connections cua PostgreSQL (truc tiep vs PgBouncer) va chi phi tham chieu</span>
<span class="tok-comment">// Phan B: 12.000 request qua 4 app server (Node 4 cham 3x, 35% chung 1 IP NAT truong) so 4 thuat toan LB</span>
<span class="tok-comment">// Thu doi gia dinh: PEAK_RPS=480 POOL_PER_APP=20 SLOW_NODE_FACTOR=4 node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span>

const PEAK_RPS = Number(process.env.PEAK_RPS ?? 360);
const SAFE_RPS_PER_APP = Number(process.env.SAFE_RPS_PER_APP ?? 140);
const PG_MAX_CONN = Number(process.env.PG_MAX_CONN ?? 100);
const PG_RESERVED = Number(process.env.PG_RESERVED ?? 15);
const POOL_PER_APP = Number(process.env.POOL_PER_APP ?? 15);
const PGBOUNCER_SERVER_POOL = Number(process.env.PGBOUNCER_SERVER_POOL ?? 40);

<span class="tok-comment">// Power-of-Two-Choices (P2C): boc ngau nhien 2 node, dua request vao node it ket noi dang chay hon</span>
function pickPowerOfTwo(nodes, rng) {
  const a = Math.floor(rng() * nodes.length);
  let b = Math.floor(rng() * (nodes.length - 1));
  if (b &gt;= a) b++;
  return nodes[a].activeFinishTimes.length &lt;= nodes[b].activeFinishTimes.length ? a : b;
}
<span class="tok-comment">// Toan bo bo mo phong su kien roi rac nam trong chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định tái lập 100%):</p>
<div class="out">=== DEMO 1: MO RONG NGANG, NGAN SACH KET NOI DB &amp; MO PHONG LOAD BALANCER ===
Gia dinh tham chieu: Peak=360 req/s | 1 app an toan=140 req/s | PG max_connections=100 (du phong 15 -&gt; dung duoc 85)
Moi app mo Prisma pool=15 ket noi | PgBouncer gioi han toi da 40 ket noi that toi PG

--- PHAN A: NANG LUC CHIU TAI, DU PHONG N+1 &amp; TRAN KET NOI POSTGRESQL ---
So App (N) |  Tong RPS | Con lai khi 1 chet | N+1 Dat? |  Pool truc tiep | Qua PgBouncer | Chi phi/th
-----------+-----------+--------------------+----------+-----------------+---------------+-----------
N = 1      |       140 |            0 req/s | KHONG    |        15/85 OK |      15/85 OK |       $119
N = 2      |       280 |          140 req/s | KHONG    |        30/85 OK |      30/85 OK |       $161
N = 3      |       420 |          280 req/s | KHONG    |        45/85 OK |      40/85 OK |       $185
N = 4      |       560 |          420 req/s | CO       |        60/85 OK |      40/85 OK |       $209
N = 5      |       700 |          560 req/s | CO       |        75/85 OK |      40/85 OK |       $233
N = 6      |       840 |          700 req/s | CO       |     90/85 TRAN! |      40/85 OK |       $257
N = 7      |       980 |          840 req/s | CO       |    105/85 TRAN! |      40/85 OK |       $281
N = 8      |      1120 |          980 req/s | CO       |    120/85 TRAN! |      40/85 OK |       $305

--- PHAN B: MO PHONG 12000 REQUEST QUA 4 APP SERVER (NODE 4 CHAM 3x, 35% CHUNG 1 IP NAT) ---
Thuat toan LB           |      p50 |       p95 |        p99 | Max inflight | Ty le chia (N1 / N2 / N3 / N4-cham)
------------------------+----------+-----------+------------+--------------+------------------------------------
1. Round-Robin          |  31.5 ms | 26301.2 ms | 30913.9 ms |         1461 | 25.0% / 25.0% / 25.0% / 25.0%
2. IP Hash (sticky IP)  | 3146.3 ms | 10076.6 ms | 13037.9 ms |         1519 | 16.2% / 15.7% / 51.3% / 16.8%
3. Least-Connections    |  29.1 ms |  283.3 ms |   691.8 ms |           15 | 31.3% / 30.3% / 28.4% / 10.1%
4. Power-of-Two (P2C)   |  29.9 ms |  287.4 ms |   688.4 ms |           16 | 29.2% / 29.0% / 30.0% / 11.7%

Ket luan so lieu:
- De chiu peak 360 req/s KHI 1 MAY CHET (N+1), toi thieu can N = 4 app server (420 req/s &gt;= 360 req/s).
- Tu N = 6 app server, ket noi truc tiep (90) vuot tran 85 ket noi PostgreSQL -&gt; BAT BUOC them PgBouncer.
- IP Hash don cuc bo luu luong tu IP NAT truong hoc vao 1 node duy nhat; Round-Robin chia deu mu quang nen de node cham bi un hang doi.
- Least-Connections va P2C tu dong giam tai cho Node 4 cham, giu p99 thap hon nhieu lan.</div>

<p>Đọc kỹ Phần B — con số trả lời thẳng vì sao đội ngũ đi làm ít khi dừng ở Round-Robin hay IP Hash:</p>
<ul>
  <li><strong>Round-Robin (xoay vòng đều) nhồi mù quáng đúng 25,0% lưu lượng vào Node 4 đang chậm:</strong> Dù tổng sức chịu của cả cụm dư sức gánh 360 req/s (<code>3 &times; 134 + 45 &approx; 447 req/s</code>), Round-Robin vẫn đều đặn đẩy <code>90 req/s</code> vào Node 4 đang chỉ xử lý được <code>~45 req/s</code>. Kết quả là hàng đợi trên Node 4 phình lên <strong>1.461 request tồn đọng</strong> và độ trễ đuôi vọt tới <strong>30.913,9 ms (gần 31 giây) ở p99</strong>!</li>
  <li><strong>IP Hash (băm theo IP — dính theo IP) vỡ trận ngay trong phòng thi / Wi-Fi trường:</strong> Ngày bảo vệ đồ án SWP391 tại FPTU — hay trong một văn phòng FPT Software — hàng chục, hàng trăm người đi ra internet qua <strong>chung một IP NAT công cộng</strong>. Băm IP đó sẽ ghim <strong>51,3%</strong> toàn bộ lưu lượng vào duy nhất Node 3, làm vỡ luôn cả trung vị p50 (<strong>3.146,3 ms</strong>).</li>
  <li><strong>Least-Connections (ít kết nối nhất) và Power-of-Two-Choices (P2C — chọn ngẫu nhiên 2 máy lấy máy nhẹ hơn) tự chữa lành:</strong> Vì Node 4 chậm nên số kết nối đang xử lý (<em>in-flight</em>) trên nó tăng lên; cả hai thuật toán tự động rút tỉ lệ chia của Node 4 xuống chỉ còn <strong>10,1%–11,7%</strong> và đẩy sang 3 máy khoẻ (~30% mỗi máy). Hàng đợi tối đa giữ gọn ở <strong>15–16</strong> và p99 rơi từ <strong>30,9 giây</strong> xuống còn <strong>~688 ms</strong> (nhanh hơn 44 lần!). Đáng chú ý, <strong>P2C</strong> (cấu hình <code>random two least_conn</code> của nginx, cũng là cách chính sách <code>LEAST_REQUEST</code> của Envoy làm khi các máy có trọng số bằng nhau; mặc định của Envoy thì vẫn là xoay vòng <code>ROUND_ROBIN</code>) không phải quét toàn bộ danh sách máy chủ ở cụm lớn và tránh được hiện tượng "đàn cừu" khi nhiều tiến trình Load Balancer cùng đổ dồn vào một máy rảnh nhất cùng lúc.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật Sticky Session (phiên dính) để "chữa cháy" lỗi văng đăng nhập khi thêm máy chủ thứ hai.</strong> Sticky session ép Load Balancer ghim một người dùng vào đúng một app server theo cookie hoặc IP. Nó chỉ che giấu lỗi lập trình có trạng thái (stateful) được vài ngày — cho tới khi bạn deploy cuốn chiếu khởi động lại máy đó làm 1/3 người dùng mất sạch giỏ hàng/đăng nhập, hoặc cả lớp 40 sinh viên chung Wi-Fi trường ghim chặt một máy trong khi hai máy kia ngồi chơi. Sticky session chỉ hợp lý cho giao thức cũ không sửa được hoặc bước bắt tay WebSocket ngắn (xem <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>), tuyệt đối không dùng để né việc đưa phiên HTTP ra khỏi RAM.</p></div>

<h3>2. Đưa phiên đăng nhập ra khỏi RAM app: Redis hay JWT hay mô hình Lai?</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-3-5-phien-song-o-dau">Authentication — 3.5 Ba chỗ để giữ một phiên</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js — 8.2 JWT, refresh token và xoay vòng</a>: bạn đã nắm thuộc tính cookie, mã phiên đục (opaque session ID), cơ chế ký JWT và xoay vòng refresh token. Ở đây ta tập trung vào <strong>quyết định kiến trúc ở Giai đoạn 3 bằng con số dung lượng RAM, độ trễ và khả năng thu hồi (revocation)</strong> khi chạy nhiều app server song song.</p></div>

<p>Khi người dùng đăng nhập ở <code>app-1</code>, ngay mili-giây sau đó request tải trang hồ sơ của họ rất có thể sẽ rơi vào <code>app-2</code> hoặc <code>app-3</code>. Trạng thái đăng nhập nên nằm ở đâu? Có ba kiến trúc hợp lệ cho tầng app không trạng thái — chọn nhầm sẽ dẫn tới lỗ hổng không thể khoá tài khoản bị hack hoặc tốn thêm một chặng mạng không cần thiết:</p>

<table>
  <thead>
    <tr>
      <th>Kiến trúc phiên</th>
      <th>Cách bất kỳ app server nào kiểm tra</th>
      <th>Chi phí RAM &amp; độ trễ</th>
      <th>Thu hồi / đá đăng xuất tức thì?</th>
      <th>Hợp với hệ nào / khi nào đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>A. Phiên đục (Opaque Session ID) trong Redis</strong> (cookie chỉ giữ chuỗi ngẫu nhiên 128-bit)</td>
      <td>Gọi <code>GET sess:&lt;id&gt;</code> tới Redis dùng chung (~0,3–1 ms trong cùng mạng VPC)</td>
      <td>~380 byte/phiên &rarr; 50.000 người dùng đồng thời chỉ hết <strong>~18,1 MB RAM</strong>; 1 triệu phiên ~362 MB</td>
      <td><strong>Có — tức thì.</strong> Xoá <code>DEL sess:&lt;id&gt;</code> là mọi app server chặn ngay từ request kế tiếp.</td>
      <td>Lựa chọn mặc định cho web app (Next.js/Express SaaS, trang quản trị, LabFlow, cuongthai.com) nơi bảo mật và thu hồi phiên ngay lập tức là ưu tiên số 1.</td>
    </tr>
    <tr>
      <td><strong>B. JWT thuần không trạng thái</strong> (hạn dài, vd 24 giờ)</td>
      <td>Kiểm chữ ký HMAC-SHA256 / Ed25519 ngay trên CPU (~3 &mu;s, 0 chặng mạng)</td>
      <td><strong>0 MB</strong> Redis; nhưng mỗi request phải gửi kèm ~180–500 byte trong header</td>
      <td><strong>KHÔNG.</strong> Một khi đã phát hành, token bị đánh cắp vẫn hợp lệ trên mọi app server tới khi hết <code>exp</code>.</td>
      <td>Chỉ hợp cho lời gọi nội bộ giữa các microservice hoặc token sống rất ngắn (1–5 phút) chấp nhận được cửa sổ rủi ro.</td>
    </tr>
    <tr>
      <td><strong>C. Lai (Hybrid): Access JWT ngắn (5–15 phút) + Refresh / <code>tokenVersion</code> trên Redis</strong></td>
      <td>Lượt đọc thường kiểm JWT tại chỗ (~3 &mu;s); thao tác nhạy cảm hoặc cấp lại token kiểm Redis/CSDL</td>
      <td>~120 byte/user trong Redis &rarr; 50.000 user chỉ hết <strong>~5,7 MB RAM</strong>; gần như 0 chặng mạng ở đường nóng</td>
      <td><strong>Có (trong vòng TTL)</strong>, hoặc tức thì nếu kiểm kèm danh sách đen <code>jti</code> / bộ đệm <code>tokenVersion</code> gọn trên Redis.</td>
      <td>API QPS cao cho cả mobile + web (React Native + Next.js) cần xác minh nhanh ở tầng biên/gateway mà vẫn thu hồi và đăng xuất mọi thiết bị an toàn.</td>
    </tr>
  </tbody>
</table>

<p>Một sự thật quan trọng ở Giai đoạn 3: <strong>giữ phiên trong Redis tốn RẤT ÍT RAM</strong>. Rất nhiều bạn junior né phiên Redis vì sợ "Redis đầy RAM", rồi chuyển sang dùng JWT sống 7 ngày không thu hồi được. Hãy bấm máy tính trước (đo trong Demo 2 Phần A ngay bên dưới): 50.000 người dùng đang đăng nhập <em>cùng một lúc</em> trên Redis chỉ chiếm khoảng <strong>18,1 MB</strong> — chưa tới 0,3% một VPS 6 GB! Thậm chí 1 triệu phiên đồng thời vẫn nằm gọn trong một gói Redis 1 GB. Vì vậy, hãy chọn giữa Redis Session và JWT dựa trên <strong>nhu cầu thu hồi phiên và ngân sách chặng mạng</strong>, đừng chọn vì nỗi sợ hết RAM tưởng tượng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng chung một Redis cài chính sách <code>maxmemory-policy allkeys-lru</code> cho cả cache trang web lẫn phiên đăng nhập.</strong> Khi một đợt tải cao làm cache phình chạm trần RAM, Redis bắt đầu tự động đẩy bớt khoá cũ ra — trong đó có cả khoá <code>sess:*</code> của người dùng đang hoạt động! Tự nhiên hàng nghìn khách bị đá văng đăng nhập giữa lúc đang điền đơn. Hãy chạy <strong>một instance Redis riêng</strong> cho phiên/lease với chính sách <code>noeviction</code> (không tự xoá khoá) và bật lưu bền vững (AOF / bản sao replica), tách hẳn khỏi Redis làm cache.</p></div>

<h3>3. File upload không bao giờ ghi lên đĩa cục bộ</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-storage/learn?lessonSlug=os-4-1-vi-sao">Object Storage — 4.1 Vì sao upload trực tiếp từ browser: bypass giới hạn server</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Node.js — 10.2 Object storage và URL ký sẵn</a>: bạn đã biết thao tác SDK S3/R2 và vì sao upload thẳng từ trình duyệt tránh quá tải server. Ở Giai đoạn 3, ta định lượng chính xác những gì vỡ ra khi có <strong>N app server đứng sau Load Balancer</strong> — và chốt luồng xác nhận cùng dọn rác 4 bước an toàn.</p></div>

<p>Trên một VPS đơn (Giai đoạn 1), viết <code>multer({ dest: './uploads' })</code> trông có vẻ vô hại vì đúng container vừa ghi <code>./uploads/report.pdf</code> cũng sẽ là container đọc lại nó (phần upload nhiều mảnh nối tiếp được và dọn tệp mồ côi quy mô lớn sẽ học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>). Nhưng ngay giây bạn thêm <code>app-2</code> và <code>app-3</code> sau Load Balancer, ba lỗi sẽ nổ ra cùng lúc:</p>
<ol>
  <li><strong>Lỗi 404 chéo máy — đúng bằng công thức <code>(N - 1) / N</code>:</strong> Sinh viên nộp ảnh mạch IoT lên ổ đĩa cục bộ của <code>app-1</code>. Ngay sau đó trình duyệt tải lại ảnh qua <code>&lt;img src="/uploads/photo.jpg"&gt;</code>, Load Balancer chuyển request GET này sang <code>app-2</code> hoặc <code>app-3</code> &rarr; <strong>66,7% trả 404 Not Found</strong> trên cụm 3 máy! Tệ hơn, lần deploy cuốn chiếu tiếp theo sẽ xoá container cũ của <code>app-1</code> và cuốn trôi toàn bộ tệp người dùng vĩnh viễn.</li>
  <li><strong>Nghẽn RAM, băng thông và Load Balancer (kể cả khi proxy qua Node lên R2):</strong> Có đội sửa lỗi đĩa cục bộ bằng cách cho Express nhận tệp 25 MB vào RAM/đệm tạm rồi tự đẩy tiếp lên R2. Cách đó hết 404, nhưng khi 40 sinh viên cùng nộp video bài lab 25 MB, có tới <strong>1.000 MB</strong> dữ liệu nhị phân phải chui qua Load Balancer và event loop của Node — làm nghẽn card mạng, chạm ngưỡng timeout của proxy (nhớ Cloudflare cắt request quá ~100–125 giây bằng mã <code>524</code>!), và làm chậm lây toàn bộ các API JSON bình thường.</li>
  <li><strong>Vì sao ổ mạng dùng chung (NFS / AWS EFS) hiếm khi là đáp án tốt cho media người dùng:</strong> Gắn chung một ổ đĩa mạng cho các app server tuy giấu được lỗi 404, nhưng toàn bộ byte upload vẫn phải chui qua tầng App và Load Balancer, NFS lại tăng độ trễ đọc/ghi, trở thành điểm nghẽn/SPOF mới, và bạn vẫn tốn băng thông app server mỗi lần phục vụ tệp ra ngoài.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Xin vé</span><span class="lz-t">Trình duyệt &rarr; App (1 KB JSON)</span><span class="lz-d">Trình duyệt gọi <code>POST /api/uploads/presign</code> gửi tên tệp, loại MIME và dung lượng chính xác (<code>size</code>). Bất kỳ app server nào cũng kiểm tra quyền/hạn mức và xác nhận <code>size &le; 25 MB</code>, chèn một dòng <code>PENDING</code> vào PostgreSQL, rồi ký trả một <strong>URL ký sẵn AWS SigV4 <code>PutObject</code></strong> sống 5 phút khoá chặt đúng tên khoá cùng cặp header <code>Content-Length</code> + <code>Content-Type</code> trong <code>X-Amz-SignedHeaders</code> (lưu ý: giới hạn theo khoảng <code>content-length-range</code> chỉ có ở S3 Presigned <code>POST</code> policy, còn Cloudflare R2 không hỗ trợ <code>POST</code> object).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đẩy thẳng</span><span class="lz-t">Trình duyệt &rarr; Cloudflare R2 / S3 (25 MB)</span><span class="lz-d">Trình duyệt đẩy toàn bộ byte nhị phân <strong>thẳng</strong> lên R2/S3. Đúng 0 byte media chạm vào Load Balancer, RAM của Express hay SSD cục bộ. Kể cả 500 lượt upload song song cũng gần như không làm CPU app nhúc nhích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Xác nhận</span><span class="lz-t">Trình duyệt &rarr; App &rarr; Kiểm chứng &rarr; CSDL</span><span class="lz-d">Trình duyệt báo <code>POST /api/uploads/:id/complete</code>. Bất kỳ app server nào cũng gọi lệnh <code>HeadObject</code> nhẹ lên R2 để xác nhận tệp tồn tại và kiểm <code>Content-Length</code>; muốn kiểm chữ ký định dạng thật (<em>magic bytes</em>) mà không tải cả tệp 25 MB (vì <code>Content-Type</code> do client tự khai lúc <code>PUT</code> rất dễ giả mạo), chỉ đọc vài trăm byte đầu bằng <code>GetObject</code> kèm <code>Range: bytes=0-511</code> (hoặc đẩy sang worker quét bất đồng bộ), rồi chuyển dòng trong CSDL từ <code>PENDING</code> sang <code>ACTIVE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Dọn rác</span><span class="lz-t">Cron một nơi / Luật vòng đời R2</span><span class="lz-d">Nếu người dùng tắt tab giữa chừng, dòng vẫn là <code>PENDING</code>. Một luật vòng đời (lifecycle rule) trên R2 hoặc job cron chạy một nơi (Mục 5) sẽ xoá các tệp mồ côi chưa xác nhận quá 24 giờ để khỏi tốn tiền lưu trữ.</span></div>
</div>

<h3>4. Deploy cuốn chiếu (Rolling Deploy) không rơi một request nào</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx — 9.5 Deploy mà không rớt một request nào</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy lên VPS — 13.4 Tráo container mà không rơi request</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">14.2 Hai máy sau bộ cân bằng tải</a>: bạn đã thực hành lệnh nạp lại nginx và tráo container. Ở đây ta mổ xẻ <strong>cuộc đua mili-giây (race condition)</strong> giữa vòng lặp kiểm tra sức khoẻ của Load Balancer với tín hiệu tắt <code>SIGTERM</code> của Node.js — và chứng minh bằng mô phỏng vì sao kiểu "deploy cuốn chiếu ngây thơ" vẫn làm rơi hàng trăm request nếu thiếu đúng một bước chờ.</p></div>

<p>Nhiều lập trình viên tưởng rằng cứ chạy 3 app server không trạng thái sau Load Balancer là deploy sẽ tự động không gián đoạn (zero-downtime). Sự thật là kiểu deploy cuốn chiếu ngây thơ ("gửi <code>SIGTERM</code> cho <code>app-1</code>, gọi ngay <code>server.close()</code>, rồi bật bản <code>v2</code>") <strong>vẫn làm rơi hàng trăm request với lỗi 502 Bad Gateway</strong>! Lý do: tắt tiến trình ứng dụng và gỡ máy đó khỏi danh sách Load Balancer diễn ra <em>bất đồng bộ trên hai máy khác nhau</em>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Lật <code>/ready</code> &rarr; 503 (VẪN phục vụ!)</span><span class="lz-d">Khi nhận <code>SIGTERM</code>, bật cờ <code>isShuttingDown = true</code> để <code>GET /ready</code> lập tức trả <code>503</code>. <strong>TUYỆT ĐỐI CHƯA đóng cổng HTTP!</strong> Vẫn nhận và xử lý bình thường các request đang tới.</span></div>
  <div class="lz-step"><span class="lz-k">t = 0..5000 ms</span><span class="lz-t">Chờ <code>preStop</code> &gt; cửa sổ phát hiện của LB</span><span class="lz-d">Nếu LB kiểm <code>/ready</code> mỗi 2 giây và gỡ máy sau 2 lần trượt (tối đa 4 giây), hãy chờ <strong>5 giây</strong> (<code>preStop &gt; chu kỳ &times; ngưỡng trượt</code>). Mọi request lọt sang do LB chưa kịp cập nhật trong 4 giây đó vẫn được phục vụ 200 OK thay vì ăn 502!</span></div>
  <div class="lz-step"><span class="lz-k">t = 5000 ms</span><span class="lz-t">Ngưng nhận mới &amp; rút cạn (drain)</span><span class="lz-d">Lúc này lưu lượng từ LB về máy này đã thật sự bằng 0. Gọi <code>server.close()</code>, gửi <code>Connection: close</code> với các kết nối giữ sống, chờ tối đa <code>drainTimeout</code> (vd 10–30 giây) cho các request đang chạy dở (<em>in-flight</em>) hoàn tất, rồi đóng pool Prisma/Redis và <code>process.exit(0)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Máy kế tiếp</span><span class="lz-t">Đợi v2 qua <code>/ready = 200</code> + smoke-test</span><span class="lz-d">Chỉ sau khi <code>app-1 (v2)</code> trả <code>/ready = 200</code> và vượt qua kiểm khói (smoke-test), bộ điều phối mới chuyển sang <code>app-2</code>. Nếu bản <code>v2</code> bị crash lúc khởi động (như lệch Alpine/glibc), đợt deploy tự dừng ngay trong khi <code>app-2</code> và <code>app-3 (v1)</code> vẫn gánh 100% khách!</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ trực tiếp sự cố thật của <code>cuongthai.com</code> (18/08/2026):</strong> Ở Giai đoạn 1 một VPS, lần dựng nhầm Dockerfile nền Alpine/<code>musl</code> với engine Prisma bản <code>glibc</code> làm container backend duy nhất khởi động lại vô tận, khiến <strong>toàn bộ API chết 502 khoảng 7 phút</strong>. Khi lên Giai đoạn 3 với 3 instance + rolling deploy + cổng kiểm <code>/ready</code>, bản <code>app-1 (v2)</code> không bao giờ vượt qua <code>GET /ready = 200</code>, Load Balancer không đẩy bất kỳ người dùng nào sang đó, quy trình deploy tự phanh lại và <code>app-2</code> + <code>app-3 (v1)</code> tiếp tục phục vụ với <strong>0 giây gián đoạn</strong>! Kết hợp với kỷ luật migration CSDL tương thích ngược (expand-and-contract) từ <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>, việc deploy trở nên cực kỳ nhẹ đầu.</p></div>

<h4>Tách rạch ròi <code>/live</code> (Còn sống) và <code>/ready</code> (Sẵn sàng nhận khách)</h4>
<p>Đừng bao giờ gộp chung một đường dẫn <code>/health</code> cho mọi mục đích:</p>
<ul>
  <li><strong><code>GET /live</code> (Liveness probe — kiểm còn sống):</strong> Trả lời câu hỏi "tiến trình Node này có bị treo cứng/deadlock không?" Trả <code>200</code> ngay lập tức mà <em>không</em> chạm vào PostgreSQL hay Redis. Nếu <code>/live</code> chết, bộ điều phối sẽ khởi động lại container.</li>
  <li><strong><code>GET /ready</code> (Readiness probe — kiểm sẵn sàng):</strong> Trả lời câu hỏi "Load Balancer có nên đẩy khách vào máy này không?" Trả <code>503</code> ngay khi <code>isShuttingDown</code> bật hoặc khi mất kết nối CSDL — báo Load Balancer tạm rút máy này khỏi vòng chia tải mà <em>không</em> khởi động lại vô ích một tiến trình vẫn đang chạy bình thường. (Nhắc lại <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js — 15.6 Health check, cảnh báo, và chuyện bị gọi dậy lúc 3 giờ sáng</a>.)</li>
</ul>

<h4>Demo 2 — Đo dung lượng phiên &amp; tốc độ JWT, đối chiếu Upload &amp; mô phỏng Rolling Deploy từng mili-giây</h4>
<p>Chạy tệp <code>chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code>. Phần A đo thật tốc độ xác minh 20.000 JWT bằng <code>node:crypto</code> (HMAC-SHA256 kèm kiểm <code>alg</code> và hạn dùng <code>exp</code>) và tính chính xác RAM Redis cần dùng. Phần B định lượng 40 lượt upload 25 MB đồng thời trên 3 app server và ký một URL AWS SigV4 <code>PutObject</code> chuẩn khoá chính xác <code>Content-Length</code> + <code>Content-Type</code>. Phần C mô phỏng 4.200 request (120 req/s, 5% request nặng 1,5 giây) qua ba chiến lược deploy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span>
<span class="tok-comment">// Phan A: Do that node:crypto HS256 JWT + tinh RAM phien Redis (50.000 phien dong thoi)</span>
<span class="tok-comment">// Phan B: Multer dia cuc bo vs Proxy qua Node vs Presigned URL thang R2 (40 x 25 MB tren 3 app)</span>
<span class="tok-comment">// Phan C: Mo phong rolling deploy tung mili-giay (Tat het vs Rolling ngay tho vs Rolling chuan preStop+drain)</span>
<span class="tok-comment">// Thu pha quy tac preStop: PRESTOP_WAIT_MS=2000 node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span>

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function verifyJwtHs256(token, secret, nowMs = Date.now()) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sig] = parts;
  let header;
  try { header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')); } catch { return null; }
  if (header.alg !== 'HS256') return null;
  const expected = crypto.createHmac('sha256', secret).update(&#96;&#36;{headerB64}.&#36;{bodyB64}&#96;).digest('base64url');
  const sigBuf = Buffer.from(sig), expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  let payload;
  try { payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8')); } catch { return null; }
  if (typeof payload.exp !== 'number' || payload.exp * 1000 &lt;= nowMs) return null;
  return payload;
}
<span class="tok-comment">// Toan bo ma do JWT, tao URL ky san va mo phong rolling deploy nam trong chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; số thời gian CPU như <code>65,2 ms</code> trên máy bạn sẽ khác nhẹ):</p>
<div class="out">=== DEMO 2: PHIEN REDIS/JWT, UPLOAD KHONG GHI DIA &amp; ROLLING DEPLOY KHONG ROI REQUEST ===

--- PHAN A: SO SANH 4 MO HINH PHIEN (50,000 NGUOI DUNG DONG THOI, 3 APP SERVER) ---
Do that node:crypto HS256: xac minh 20,000 JWT het 65.2 ms (~3.26 us/luot, kich thuoc token=188 byte)

Mo hinh phien                |  RAM Redis | Mat khi deploy | Thu hoi tuc thi? | Ghi chu kien truc
-----------------------------+------------+----------------+------------------+-------------------------------
1. RAM cuc bo (Stateful)     |     0.0 MB | ~33% user      | Co (1 node)      | HONG khi scale ngang
2. Redis Opaque Session      |    18.1 MB | 0% user        | Co (DEL 1 key)   | +1 hop Redis (~0.3-1 ms)
3. JWT thuan (TTL 24h)       |     0.0 MB | 0% user        | KHONG (cho 24h)  | 0 hop mang; rui ro mat token
4. Lai: JWT 15p + Redis      |     5.7 MB | 0% user        | Co (refresh/tv)  | Can bang: nhanh + khoa ngay

--- PHAN B: FILE UPLOAD (40 LUONG DONG THOI x 25 MB TREN 3 APP SERVER) ---
Cach upload                    | Byte qua App/LB | Dia cuc bo/App | Ty le 404 cheo
-------------------------------+-----------------+----------------+---------------
1. Multer ghi ./uploads        |         1000 MB |         333 MB |  66.7% (HONG!)
2. Proxy qua Node -&gt; R2        |         1000 MB |           0 MB | 0.0% (nghen LB)
3. Presigned URL -&gt; R2 thang   |         48.0 KB |           0 MB |  0.0% (TOI UU)
Vi du URL ky san SigV4 PutObject (han 300s, khoa Content-Length=26214400 &amp; Content-Type=video/mp4):
  https://r2-upload.labflow.example/labflow/submissions/2026-12/bk_8841/oscilloscope-capture.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&amp;X-Amz-Credential=R2DEMOACCESSKEY001%2F20261202%2Fauto%2Fs3%2Faws4_request&amp;X-Amz-Date=20261202T070000Z&amp;X-Amz-Expires=300&amp;X-Amz-SignedHeaders=content-length%3Bcontent-type%3Bhost&amp;X-Amz-Signature=1e4a281313d925e20ecad11dda3709163abafb40361b9639e72e6b01f8ef5cd1

--- PHAN C: MO PHONG ROLLING DEPLOY (3 APP SERVER, 120 req/s, LB health check moi 2000 ms x 2) ---
Cua so LB phat hien node ngung san sang (/ready=503): 4000 ms | preStop wait: 5000 ms | drain timeout: 10000 ms

Chien luoc deploy                | Tong req |   200 OK | 502 (LB cham) | Cat in-flight | 503 het node |  Tong roi
---------------------------------+----------+----------+---------------+---------------+--------------+----------
1. Tat het roi bat lai           |     4200 |     3452 |           480 |            28 |          240 |       748
2. Rolling ngay tho (tat ngay)   |     4200 |     3692 |           480 |            28 |            0 |       508
3. Rolling chuan (drain+preStop) |     4200 |     4200 |             0 |             0 |            0 |         0

Quy tac vang: preStop (5000 ms) PHAI lon hon (healthInterval x unhealthyThreshold = 4000 ms).
Xac nhan: 0 request roi khi preStop &gt; cua so LB va drainTimeout &gt; thoi gian request cham nhat (1500 ms).</div>

<p>So ba dòng ở Phần C đặt cạnh nhau (<code>3.452 + 480 + 28 + 240 = 4.200</code>):</p>
<ol>
  <li><strong>Tắt hết rồi bật lại (tráo container Giai đoạn 1):</strong> Rơi tới <strong>748 request</strong> (480 request đập vào cổng đã đóng lúc LB chưa kịp gỡ + 28 request đang chạy dở bị cắt ngang + 240 request nhận 503 vì không còn máy nào sống).</li>
  <li><strong>Rolling ngây thơ (nhận <code>SIGTERM</code> là tắt cổng ngay):</strong> Vẫn rơi <strong>508 request</strong>! Dù hai máy còn lại vẫn sống (0 lỗi 503), mỗi máy đóng cổng quá sớm trong khi LB cần tới 4 giây (<code>2.000 ms &times; 2</code>) mới phát hiện ra — khiến 480 request đâm đầu vào socket chết (502) và 28 request đang xử lý bị cắt ngang.</li>
  <li><strong>Rolling chuẩn (<code>preStop = 5.000 ms &gt; 4.000 ms</code> + rút cạn drain):</strong> Đạt <strong>4.200 / 4.200 request 200 OK — đúng 0 request rơi!</strong> (Ở phần Thực hành bước 2, bạn sẽ thử hạ <code>PRESTOP_WAIT_MS=2000</code> và thấy ngay 240 lỗi 502 lập tức xuất hiện trở lại.)</li>
</ol>

<h4>Mã minh hoạ ngoài production: Tắt êm (Graceful Shutdown) trên Node.js/Express &amp; khối upstream nginx</h4>
<p>Dưới đây là đoạn mã Express xử lý tắt êm và cấu hình <code>upstream</code> cho nginx bản mở (đoạn minh hoạ không chạy trong sandbox vì không bật nginx/Docker thật; hành vi chia tải và thời gian rút cạn đã chạy ở Demo 1 và Demo 2 Phần C phía trên). <strong>Lưu ý phân biệt quan trọng:</strong> cơ chế tự gỡ node qua <code>GET /ready = 503</code> trong 5 giây <code>preStop</code> áp dụng cho các Load Balancer có <strong>kiểm tra sức khoẻ chủ động (active health check)</strong> như <strong>AWS ALB</strong>, <strong>HAProxy</strong> (<code>option httpchk GET /ready</code>), <strong>Envoy</strong> hay <strong>Caddy</strong>. Riêng <strong>nginx bản mở</strong> (<code>max_fails=2 fail_timeout=10s</code>) chỉ kiểm <em>thụ động</em> trên request người dùng thật chứ không chủ động gọi <code>GET /ready</code> (<code>health_check</code> chủ động chỉ có ở NGINX Plus thương mại) — nên suốt 5 giây chờ đó nginx vẫn sẽ đẩy cả request mới (gồm cả <code>POST</code>) vào node sắp đóng cổng. Vì vậy khi đứng sau nginx bản mở, bạn cần đánh dấu node đó là <code>down</code> trong khối <code>upstream</code> và chạy <code>nginx -s reload</code> <em>trước</em> khi gửi <code>SIGTERM</code> cho Node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ma minh hoa Node.js / Express tat em (khong chay trong sandbox; co che da kiem chung o Demo 2 Phan C)</span>
let isShuttingDown = false;

app.get('/live', (_req, res) =&gt; res.status(200).json({ status: 'alive' }));

app.get('/ready', async (_req, res) =&gt; {
  if (isShuttingDown) return res.status(503).json({ status: 'draining' });
  try {
    await prisma.&#36;queryRaw&#96;SELECT 1&#96;;
    return res.status(200).json({ status: 'ready' });
  } catch {
    return res.status(503).json({ status: 'db_unavailable' });
  }
});

const server = app.listen(3000);
<span class="tok-comment">// QUAN TRONG: keepAliveTimeout PHAI lon hon idle timeout cua Load Balancer (vd AWS ALB mac dinh 60s -&gt; dat 65s)</span>
<span class="tok-comment">// Neu khong, Node tu dong socket ranh dung mili-giay LB vua tai su dung -&gt; phat sinh 502 ngau nhien!</span>
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true; <span class="tok-comment">// 1. Lat /ready sang 503 ngay lap tuc</span>
  console.log(&#96;[&#36;{signal}] /ready=503; cho 5s de LB go may khoi vong chia tai...&#96;);

  setTimeout(() =&gt; {     <span class="tok-comment">// 2. preStop &gt; (healthInterval * unhealthyThreshold)</span>
    server.close(async () =&gt; { <span class="tok-comment">// 3. Ngung nhan ket noi moi, cho in-flight chay xong</span>
      await prisma.&#36;disconnect();
      await redis.quit();
      process.exit(0);
    });
    setTimeout(() =&gt; process.exit(1), 15_000).unref(); <span class="tok-comment">// 4. Tran cung tranh treo vo han</span>
  }, 5_000);
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>

<pre><code class="language-text"><span class="tok-comment"># Cau hinh minh hoa nginx ban mo L7 Load Balancer (khong chay trong sandbox; hanh vi da kiem chung o Demo 1 &amp; 2)</span>
upstream labflow_api {
    least_conn;                          <span class="tok-comment"># Tu dong giam tai cho node dang cham/GC</span>
    <span class="tok-comment"># Luu y: nginx ban mo chi kiem thu dong (max_fails), KHONG chu dong goi /ready.</span>
    <span class="tok-comment"># Truoc khi gui SIGTERM cho 1 node luc deploy, hay danh dau "down" o day va chay: nginx -s reload</span>
    server 10.20.0.11:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.12:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.13:3000 max_fails=2 fail_timeout=10s;
    server 10.20.0.14:3000 max_fails=2 fail_timeout=10s;
    keepalive 64;                        <span class="tok-comment"># Tai su dung ket noi TCP upstream, tranh can cong tam (ephemeral port)</span>
}

server {
    listen 443 ssl http2;
    server_name api.labflow.example;

    location / {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";  <span class="tok-comment"># Bat buoc de bat keepalive upstream</span>
        proxy_set_header Host &#36;host;
        proxy_set_header X-Real-IP &#36;remote_addr;
        proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto &#36;scheme;
        proxy_next_upstream error timeout http_502 http_503; <span class="tok-comment"># Khong bat non_idempotent: khong thu lai POST/LOCK/PATCH sau khi da gui; van thu lai GET/HEAD/PUT/DELETE (va ca POST neu loi ngay buoc ket noi TCP)</span>
        proxy_next_upstream_tries 2;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên chỉnh <code>server.keepAliveTimeout</code> mặc định của Node.js (5 giây) khi đứng sau Load Balancer L7 (60 giây).</strong> Node.js mặc định tự đóng các kết nối HTTP keep-alive nhàn rỗi sau đúng 5 giây, trong khi AWS ALB / Cloudflare / nginx giữ kết nối mở tới tận 60 giây. Nếu ở giây 5,001, Load Balancer vừa gửi một request mới vào đúng đường ống mà Node vừa gửi gói TCP FIN để đóng, người dùng sẽ gặp những lỗi <strong>502 Bad Gateway lác đác cực kỳ khó hiểu</strong> ngay cả khi CPU chỉ chạy 5%! Luôn đặt <code>server.keepAliveTimeout</code> <strong>cao hơn</strong> idle timeout của LB (vd 65 s so với 60 s) và <code>headersTimeout</code> nhỉnh hơn một chút (66 s).</p></div>

<h3>5. Cron chỉ chạy đúng một nơi (và cái bẫy thiếu thẻ rào chắn fencing token)</h3>

<p>Mọi thứ ta vừa sửa chỉ mới lo cho <em>request HTTP đi vào</em>. Giờ hãy hình dung bạn triển khai ứng dụng Express (bên trong có cài sẵn một job <code>node-cron</code> gửi hoá đơn phí phòng lab lúc 07:00 mỗi sáng) lên 4 app server không trạng thái. Đúng 07:00:00, <strong>cả 4 container cùng thức dậy và chạy đúng job đó cùng lúc</strong>. Mỗi sinh viên nhận 4 email trùng nhau — hoặc tệ hơn, bị trừ ví tiền 4 lần! Giống như nhà hàng: bạn có thể thuê 4 đầu bếp để nấu nhanh gấp 4 lần, nhưng cuối ngày 22:00 chỉ được phép có <em>đúng một</em> quản lý cầm chìa khoá chốt sổ doanh thu.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis — 7.5 Khoá phân tán, và điều nó không thể hứa</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js — 12.4 Tính nguyên tử: giới hạn tần suất và khoá phân tán làm cho đúng</a>: bạn đã biết lệnh <code>SET key token NX PX ttl</code> và script Lua so-rồi-xoá trên Redis. Bạn cũng sẽ học sâu thêm về worker cron nhiều máy ở <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> và bầu leader/lease ở <a href="/courses/distributed-systems">Distributed Systems</a> khi hai khoá đó mở đầy đủ. Ở đây ta đặt lên bàn cân <strong>ba mô hình kiến trúc cron ở Giai đoạn 3</strong> và chứng minh bằng mã SQLite chạy thật vì sao khoá thuê (lease) có TTL đứng một mình vẫn hỏng nếu thiếu <strong>thẻ rào chắn (fencing token)</strong> (vấn đề kinh điển mà Martin Kleppmann phân tích trong <em>Designing Data-Intensive Applications</em>, 2017).</p></div>

<h4>So sánh 3 mô hình chạy cron đúng một nơi ngoài production</h4>

<table>
  <thead>
    <tr>
      <th>Mô hình</th>
      <th>Cách hoạt động</th>
      <th>Ưu điểm</th>
      <th>Nhược điểm / điểm dễ hỏng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Bộ lập lịch ngoài (External Scheduler &rarr; Hàng đợi / HTTP)</strong></td>
      <td>GitHub Actions cron, Kubernetes <code>CronJob</code> hoặc AWS EventBridge chỉ bắn <em>một</em> thông điệp vào hàng đợi (BullMQ) hoặc gọi một endpoint nội bộ có chống lặp.</td>
      <td>App server giữ sạch 100% chỉ làm HTTP; có sẵn lịch sử chạy; mở rộng app lên 10 máy cũng không bao giờ nhân bản cron. (Chính <code>cuongthai.com</code> đang dùng GitHub Actions cron cho job dọn đĩa VPS hằng tuần!)</td>
      <td>Lịch cron ngoài có thể bị trễ vài phút khi hệ thống bận (xem <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">GitHub Actions — 1.3 schedule, và nó THẬT SỰ trễ tới đâu</a>) và có thể gọi lại (at-least-once) &rarr; hàm xử lý VẪN phải chống lặp (idempotent)!</td>
    </tr>
    <tr>
      <td><strong>2. Worker Cron đơn lẻ tách riêng (Singleton Scheduler)</strong></td>
      <td>Chạy một container <code>worker-cron</code> riêng biệt đặt cứng <code>replicas = 1</code> (hoặc Spring <code>@Scheduled</code> kèm ShedLock) chỉ làm nhiệm vụ đẩy việc vào hàng đợi Redis/BullMQ.</td>
      <td>Chủ động giờ giấc tới từng giây, nằm ngay trong VPC cạnh CSDL; tăng số container web không làm nhân bản cron.</td>
      <td>Container đơn lẻ đó chết thì cron tạm ngừng tới khi bật lại; lúc deploy chính container cron có thể xảy ra vài giây bản cũ và bản mới chạy chồng nhau &rarr; vẫn nên có khoá DB/Redis!</td>
    </tr>
    <tr>
      <td><strong>3. Khoá thuê nguyên tử (Atomic Lease) + Thẻ rào chắn (Fencing Token) + Cửa sổ chống lặp</strong></td>
      <td>Các node cùng tranh một khoá thuê có hạn (<code>SET NX PX</code> hoặc SQL <code>BEGIN IMMEDIATE</code> / <code>INSERT ... ON CONFLICT</code>) kèm một số nguyên <code>fencing_token</code> tăng đơn điệu. Kho đích từ chối mọi lượt ghi cầm token cũ và đặt ràng buộc <code>UNIQUE(job_name, run_window)</code>.</td>
      <td>Sẵn sàng cao (node đang chạy bị sập thì hết TTL node khác tự tiếp quản) + chặn 100% lỗi ghi đè khi một node bị đứng hình GC rồi tỉnh dậy muộn.</td>
      <td>Nhiều mã hơn một chút; job chạy lâu hơn TTL cần gửi nhịp tim (heartbeat) gia hạn khoá (giống hệt cơ chế agent thuê việc của CT Work trên <code>cuongthai.com</code>!).</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Hai bài học thật từ <code>cuongthai.com</code>:</strong> (1) Trong sự cố <strong>phát hành app desktop ngày 19–20/08/2026</strong>, nhiều phiên làm việc cùng bấm phát hành và cho thấy cấu hình <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng chờ</em> chứ KHÔNG <em>chặn trùng</em> — gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè hai lượt lên cùng một bản phát hành! Cách sửa là kiểm khoá nguyên tử trước khi chạy kèm chốt chặn chống ghi đè bản đã công bố. (2) Trong phân hệ CT Work của <code>cuongthai.com</code>, các agent AI nhận việc bằng <strong>khoá thuê có hạn (lease) + gửi nhịp tim (heartbeat)</strong> cùng bộ quét chạy mỗi 60 giây đánh dấu <code>Blocked</code> nếu lease hết hạn — chính là cùng mô hình lease của cron phân tán bền vững.</p></div>

<h4>Demo 3 — Chạy thật Cron một nơi với Lease nguyên tử, Fencing Token &amp; Cửa sổ chống lặp (<code>node:sqlite</code>)</h4>
<p>Chạy tệp <code>chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</code> (dùng <code>node:sqlite</code> có sẵn — chạy không cần cờ từ Node 22.13+ / 23.4+; bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Lưu ý: <code>BEGIN IMMEDIATE</code> trong SQLite xếp tuần tự lượt ghi trên một tệp/bộ nhớ; ngoài production Giai đoạn 3 với nhiều app server, bạn chạy đúng câu SQL tương đương trên PostgreSQL dùng chung (bên dưới) hoặc Redis Lua. Xem cả 3 kịch bản chạy thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span>
<span class="tok-comment">// node:sqlite (DatabaseSync) that: lease nguyen tu + fencing_token tang don dieu + UNIQUE(job_name, run_window)</span>
<span class="tok-comment">// Thu doi so app server: APP_REPLICAS=6 node chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span>

import { DatabaseSync } from 'node:sqlite';

function writeWithFencing(resourceId, writer, token, payload) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const cur = db.prepare('SELECT last_fencing_token, last_writer FROM storage_guard WHERE resource_id = ?').get(resourceId);
    if (cur &amp;&amp; token &lt;= cur.last_fencing_token) {
      db.exec('ROLLBACK');
      return { ok: false, msg: &#96;TU CHOI FENCING_REJECTED: token cu=&#36;{token} &lt;= token hien tai=&#36;{cur.last_fencing_token} (cua &#36;{cur.last_writer})&#96; };
    }
    <span class="tok-comment">// Chi cho phep chen hoac cap nhat khi fencing_token tang nghiem ngat</span>
    db.exec('COMMIT');
    return { ok: true };
  } catch (err) { db.exec('ROLLBACK'); throw err; }
}
<span class="tok-comment">// Toan bo 3 kich ban (Trung 4x, Dung GC ghi de, Bao ve bang Fencing + UNIQUE) nam trong chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: CRON CHI CHAY MOT NOI — LEASE NGUYEN TU &amp; FENCING TOKEN (4 APP SERVER) ===

[Kich ban 1 — node-cron dat ben trong moi app container (KHONG khoa)]
  07:00:00 | app-1 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-2 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-3 kich hoat job daily_lab_billing -&gt; gui 120 email
  07:00:00 | app-4 kich hoat job daily_lab_billing -&gt; gui 120 email
  -&gt; HAU QUA: Tong cong 480 email bi gui (TRUNG 4x — moi sinh vien nhan 4 thu!)

[Kich ban 2 — Co khoa lease TTL 5000 ms NHUNG kho dich khong kiem fencing token]
  t=0 ms    | app-1 gianh lease (token=1, han +5000 ms) -&gt; dung hinh do GC pause 7000 ms!
  t=7000 ms | Lease het han -&gt; app-2 gianh lease (token=2) -&gt; ghi ket qua SACH len kho dich.
  t=7200 ms | app-1 tinh day tu GC pause, TUONG minh van cam khoa -&gt; ghi de du lieu cu len kho dich!
  -&gt; HAU QUA: Du lieu bi ghi de im lang vi kho dich khong co chot chan theo fencing token.

[Kich ban 3 — Chuan production: Atomic Lease + Fencing Token + UNIQUE(job_name, run_window)]
  t=0 ms    | app-1 -&gt; THANG LEASE (NEW_LEASE, fencing_token=1)
  t=0 ms    | app-2 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=0 ms    | app-3 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=0 ms    | app-4 -&gt; BO QUA (LOCKED_BY_OTHER, dang giu boi app-1)
  t=7000 ms | app-1 treo qua han 5000 ms -&gt; app-2 tiep quan (EXPIRED_TAKEOVER, fencing_token=2)
  t=7100 ms | app-2 ghi kho dich: GHI THANH CONG (token=2) | chot cua so 2026-12-02T07:00Z: DA GHI (120 hoa don)
  t=7300 ms | app-1 tinh day cam token cu (1) co ghi: TU CHOI FENCING_REJECTED: token cu=1 &lt;= token hien tai=2 (cua app-2)
  t=7301 ms | app-1 co chot cua so 2026-12-02T07:00Z: BI CHAN BOI UNIQUE(job_name, run_window)

--- KIEM CHUNG TRONG SQLITE ---
Kho dich cuoi cung : writer=app-2 | last_fencing_token=2 | payload="120 invoices finalized"
So luot billing_runs da chot cho 2026-12-02T07:00Z: 1 (executed_by=app-2, invoices=120)
Ket luan: Dung 1 luot chay thanh cong; node treo tu phuc hoi; node tinh day muon bi fencing token + UNIQUE chan 100%.</div>

<p>Và đây là đúng một câu SQL PostgreSQL dùng ngoài production để giành lease nguyên tử kèm <code>fencing_token</code> (đoạn này không chạy trong bài — cần máy chủ PostgreSQL thật; cơ chế lease nguyên tử tương đương đã chạy ở Demo 3 phía trên):</p>

<pre><code class="language-sql"><span class="tok-comment">-- SQL minh hoa tren PostgreSQL: gianh lease nguyen tu kem fencing_token tang don dieu (hanh vi da chay o Demo 3)</span>
<span class="tok-comment">-- Chi thanh cong (tra ve 1 dong kem fencing_token moi) khi chua co khoa HOAC khoa cu da het han.</span>
<span class="tok-keyword">INSERT INTO</span> cron_leases (job_name, owner_id, expires_at, fencing_token)
<span class="tok-keyword">VALUES</span> (<span class="tok-string">'daily_lab_billing'</span>, &#36;1, now() + interval <span class="tok-string">'60 seconds'</span>, 1)
<span class="tok-keyword">ON CONFLICT</span> (job_name) <span class="tok-keyword">DO UPDATE</span>
  <span class="tok-keyword">SET</span> owner_id = <span class="tok-keyword">EXCLUDED</span>.owner_id,
      expires_at = <span class="tok-keyword">EXCLUDED</span>.expires_at,
      fencing_token = cron_leases.fencing_token + 1
  <span class="tok-keyword">WHERE</span> cron_leases.expires_at &lt; now()
<span class="tok-keyword">RETURNING</span> fencing_token;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ tin vào một lệnh khoá Redis có TTL cho các job tính tiền / chốt sổ mà không có chống lặp (idempotency) hay thẻ rào chắn (fencing token).</strong> Khoá phân tán chỉ là <em>tín hiệu điều phối</em> để tránh làm việc thừa, không bao giờ tự nó đảm bảo an toàn 100%. Một cú dừng dọn rác bộ nhớ (GC pause) 7 giây, một lần swap đĩa hay gián đoạn mạng ngắn có thể làm khoá hết hạn trong khi máy đầu tiên vẫn đinh ninh mình đang cầm khoá. Luôn kẹp thêm một chốt bảo vệ ngay tại tầng lưu trữ đích: kiểm <strong>fencing token tăng đơn điệu</strong> hoặc ràng buộc duy nhất <strong><code>UNIQUE(job_name, run_window)</code></strong> / <code>UNIQUE(invoice_id)</code>.</p></div>

<h3>6. Nếu… thì sao? Và góc kẻ xấu ở Giai đoạn 3</h3>

<h4>Ba tình huống giả định "Nếu… thì sao?"</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chính chiếc Load Balancer bị chết thì sao?</div><div class="lz-nsub">Bạn vừa bỏ được điểm hỏng đơn (SPOF) ở app server lại vô tình tạo ra một điểm hỏng đơn mới ngay trước cửa! Ngoài production, đừng dựa vào một VPS nginx trơ trọi không dự phòng: hoặc dùng <strong>Managed Load Balancer của nhà cung cấp cloud</strong> (tự nhân bản nhiều vùng AZ như AWS ALB / Cloudflare Load Balancing), hoặc chạy <strong>hai máy nginx/HAProxy kiểu Chủ–Dự phòng (Active–Passive)</strong> dùng chung một IP ảo nổi (Keepalived / VRRP) để chuyển mạch trong vài giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Redis chứa phiên đăng nhập bỗng sập ở Giai đoạn 3 thì sao?</div><div class="lz-nsub">Nếu bạn dùng phiên đục (opaque session) trên một node Redis đơn không nhân bản, Redis sập sẽ làm toàn bộ người dùng bị văng đăng nhập (trải nghiệm rất tệ dù dữ liệu PostgreSQL không mất). Cách phòng: bật nhân bản Redis + Sentinel (hoặc Managed HA Redis) kèm AOF cho kho phiên, HOẶC chọn kiến trúc <strong>Lai: Access JWT ngắn (10–15 phút) + Redis refresh</strong> để người dùng đang đọc không hề bị ngắt quãng trong lúc Redis khởi động lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu đã mở lên 10 app server mà trang web VẪN chậm (hoặc sập) thì sao?</div><div class="lz-nsub">Đây là kịch bản sập kinh điển lúc mở bán/ra mắt (như các sự cố nổi tiếng về mặt hệ thống của <strong>HealthCare.gov tháng 10/2013</strong> hay đợt bán trước vé <strong>Ticketmaster tour Taylor Swift tháng 11/2022</strong> khi lưu lượng dồn đè bẹp tầng phía sau): thêm app server không trạng thái chỉ nhân số truy vấn và kết nối dội vào CSDL lên nhiều lần. Khi CPU PostgreSQL đã chạm 95% hoặc tranh chấp khoá tăng vọt, thêm app server chỉ làm CSDL chết nhanh hơn! Đó chính là tín hiệu rõ ràng để lên <strong>Giai đoạn 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a>): cache nhiều tầng, bản sao đọc (read replica) và hàng đợi (queue)</strong>.</div></div></div>
</div>

<h4>Bốn góc tấn công của kẻ xấu ở Giai đoạn 3 — và cách bịt kín</h4>
<ol>
  <li><strong>Giả mạo header <code>X-Forwarded-For</code> để qua mặt rate limit hoặc danh sách IP quản trị:</strong> Đứng sau Cloudflare + nginx, Express sẽ thấy <code>req.ip</code> là IP nội bộ của proxy (<code>10.20.0.5</code>) nếu bạn quên cài <code>app.set('trust proxy', N)</code> đúng bằng <em>số chặng proxy tin cậy</em>. Ngược lại, nếu bạn cẩu thả đặt <code>trust proxy: true</code> (tin tất cả mọi nguồn), kẻ xấu chỉ việc gửi header giả <code>X-Forwarded-For: 1.2.3.4</code> đổi liên tục mỗi request để biến thành hàng nghìn IP khác nhau vượt rate limit — hoặc giả <code>127.0.0.1</code> để lách bộ lọc IP trang admin! Luôn ghi đè header ở tầng biên/LB và đặt chính xác số chặng proxy (sẽ mổ xẻ sâu hơn ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>).</li>
  <li><strong>Tấn công giữ kết nối chậm (Slowloris) &amp; upload tệp khổng lồ:</strong> Nếu upload đi qua tầng app thay vì URL ký sẵn lên R2, kẻ xấu chỉ cần mở 200 kết nối nhỏ giọt 1 byte/giây cho một thân gói 500 MB là đủ làm cạn sạch khe xử lý của LB và Node. Cách phòng: đặt timeout nhận header/body chặt trên LB, kiểm <code>size &le; 25 MB</code> ngay tại <code>/presign</code> rồi cấp URL ký sẵn SigV4 <code>PUT</code> khoá chính xác <code>Content-Length</code> + <code>Content-Type</code> trong <code>X-Amz-SignedHeaders</code> (hoặc dùng S3 Presigned <code>POST</code> policy có <code>content-length-range</code> nếu chạy trên AWS S3), và giới hạn tần suất gọi endpoint <code>/presign</code> theo từng tài khoản.</li>
  <li><strong>Phát lại (replay) JWT sống lâu bị đánh cắp:</strong> Nếu kẻ xấu chôm được một JWT thuần sống 30 ngày qua lỗi XSS hoặc tệp log bị lộ, nút "Đăng xuất mọi thiết bị" hoàn toàn vô dụng vì không app server nào kiểm lại kho trung tâm. Cách phòng: giữ Access JWT thật ngắn (5–15 phút) trong cookie <code>HttpOnly; Secure; SameSite</code>, lưu Refresh Token + <code>tokenVersion</code> trong Redis, và thu hồi ngay khi người dùng đổi mật khẩu hoặc báo mất máy.</li>
  <li><strong>Lộ đường dẫn nội bộ (<code>/ready</code>, <code>/metrics</code>, <code>/internal/cron/*</code>) ra internet:</strong> Nhiều đội dùng bộ lập lịch HTTP ngoài rồi gắn luôn <code>POST /internal/cron/run-billing</code> lên cùng cổng Express đang mở sau Load Balancer công khai. Kẻ xấu quét đường dẫn thấy được liền gọi 50 lần trong một phút! Cách phòng: chặn sạch <code>/internal/*</code> và <code>/metrics</code> ngay tại LB công khai, gắn route nội bộ lên cổng mạng riêng, ĐỒNG THỜI bắt buộc ký HMAC + khoá chống lặp ngay cả với lời gọi nội bộ.</li>
</ol>

<h3>7. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Rolling vs Blue-Green vs Canary:</strong> <em>Rolling deploy</em> (thay cuốn chiếu từng máy một) không tốn thêm tiền thuê nguyên cụm dự phòng — lựa chọn mặc định tốt nhất ở Giai đoạn 3. <em>Blue-Green</em> dựng sẵn nguyên một cụm <code>v2</code> song song, kiểm xong thì gạt Load Balancer trong 1 giây (lùi bản tức thì chỉ bằng 1 cú gạt ngược, nhưng tốn tạm 2&times; tiền máy). <em>Canary</em> (chim hoàng yến) đẩy 5% &rarr; 25% &rarr; 100% lưu lượng sang <code>v2</code> trong lúc theo dõi p99 và tỉ lệ lỗi 5xx trước khi mở toàn bộ.</li>
  <li><strong>Vòng đời tắt êm trên Kubernetes và AWS ECS:</strong> Trên <strong>Kubernetes</strong>, khi một Pod bước vào trạng thái <code>Terminating</code> tại <code>t = 0</code>, hai việc diễn ra song song: mặt phẳng điều khiển lập tức rút Pod ra khỏi <code>EndpointSlices</code> (rồi đồng bộ bất đồng bộ tới <code>kube-proxy</code>, Ingress và ALB controller), đồng thời <code>kubelet</code> chạy móc <code>lifecycle.preStop</code> (vd <code>sleep 15</code>) <strong>TRƯỚC</strong> khi gửi <code>SIGTERM</code> — khoảng ngủ này giúp <code>kube-proxy</code>/Ingress/ALB đồng bộ xong danh sách endpoint trong lúc ứng dụng vẫn phục vụ bình thường các request còn sót. Chạy xong <code>preStop</code> thì <code>kubelet</code> mới gửi <code>SIGTERM</code> để Node rút cạn request đang chạy trong hạn <code>terminationGracePeriodSeconds</code> (vd 45 s &gt; 15 s + thời gian request chậm nhất). Riêng <code>readinessProbe</code> kiểm tra sẵn sàng lúc khởi động/vận hành và <code>PodDisruptionBudget</code> (<code>minAvailable: 2</code>) chặn việc bảo trì rút sạch toàn bộ pod cùng lúc. Trên <strong>AWS ECS</strong>, cơ chế tương đương là <code>deregistration_delay</code> trên ALB Target Group kết hợp với <code>stopTimeout</code> của container.</li>
  <li><strong>Công thức Ngân sách Kết nối CSDL trong mọi buổi Design Review:</strong> Trước khi duyệt thông số tự co giãn <code>maxReplicas</code>, reviewer luôn bấm công thức <code>(maxReplicas + surgeReplicas) &times; poolPerApp &lt; usableConnections</code> (chú ý phần cộng thêm <code>surgeReplicas</code> lúc đang deploy cuốn chiếu — khi 4 máy cũ và 1–2 máy mới cùng chạy song song trong 60 giây, số kết nối CSDL sẽ vọt tạm thời!).</li>
  <li><strong>Công tắc người chết (Dead-Man's Switch) cho Cron:</strong> Chặn cron chạy 2 lần mới chỉ là một nửa; nếu cron im lặng chết hẳn không chạy thì sao? Ngoài thực tế, cuối mỗi lần cron chạy <em>thành công</em> nó sẽ bắn một tín hiệu nhịp tim tới hệ giám sát; quá 07:15 không thấy nhịp tim về là hệ thống tự động gọi người trực sự cố (on-call).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính kết nối PostgreSQL vừa khít cho <code>N</code> máy lúc bình thường mà quên mất độ dôi tạm thời (<code>maxSurge</code>) khi deploy cuốn chiếu!</strong> Giả sử bạn chạy <code>N = 5</code> app với <code>pool = 15</code> (75 kết nối &lt; 85 dùng được) và đặt rolling deploy <code>maxSurge = 2</code>. Trong 60 giây chuyển giao, có tới <strong>7 app server chạy đồng thời</strong> (<code>7 &times; 15 = 105 &gt; 85</code>) — làm sập CSDL ngay giữa MỌI lần deploy lên production! Luôn cộng cả <code>maxSurge</code> vào ngân sách kết nối, hoặc đặt PgBouncer chắn phía trước.</p></div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher: "Bọn anh vừa thêm máy chủ Express thứ hai sau nginx thì người dùng bị văng đăng nhập ngẫu nhiên còn ảnh đại diện vừa upload thì báo 404. Lỗi do đâu và em sửa thế nào?"</strong>
    <br><em>Trả lời mẫu:</em> Cả hai lỗi đều chung một gốc — trạng thái vẫn còn nằm kẹt bên trong tiến trình của từng máy. Phiên lưu trong RAM chỉ máy nhận đăng nhập biết, còn tệp lưu ở <code>./uploads</code> chỉ nằm trên đĩa máy nhận upload (tạo ra 50% lỗi 404 trên 2 máy). Cách sửa: chuyển phiên ra Redis dùng chung (hoặc JWT ngắn + refresh trên Redis), chuyển upload thẳng từ trình duyệt lên object storage (R2/S3) bằng presigned URL, và tuyệt đối không dùng sticky session để che giấu lỗi.
    <br><em>Câu đào sâu "vì sao":</em> "Sao không nhận tệp qua Express rồi đẩy tiếp lên R2 thay vì dùng presigned URL?" &rarr; Đẩy trung chuyển vẫn dồn 100% băng thông upload đi qua Load Balancer và RAM/event loop của Node, dễ gây timeout và làm chậm lây toàn bộ API khác; presigned URL kéo lưu lượng qua app từ hàng chục MB xuống còn ~1 KB JSON.
    <br><em>Lỗi hay gặp:</em> Đề xuất bật Sticky Session và dùng <code>rsync</code> chép tệp qua lại giữa hai server.</li>
  <li><strong>Junior (~1 năm): "Em triển khai bản mới lên 4 máy chủ Node.js sau Load Balancer thế nào để không rơi bất kỳ request nào?"</strong>
    <br><em>Trả lời mẫu:</em> Dùng rolling deploy kèm đúng thứ tự tắt êm: nhận <code>SIGTERM</code> thì lập tức cho <code>GET /ready</code> trả <code>503</code> nhưng VẪN giữ cổng mở chờ một khoảng <code>preStop</code> lớn hơn hẳn <code>healthCheckInterval &times; unhealthyThreshold</code> để LB kịp gỡ máy; sau đó mới gọi <code>server.close()</code> rút cạn các request đang chạy dở, đóng pool CSDL/Redis rồi thoát. Kèm thêm: đặt <code>server.keepAliveTimeout</code> cao hơn idle timeout của LB, giữ migration CSDL tương thích ngược (expand-and-contract), và chỉ sang máy tiếp theo khi máy <code>v2</code> đã qua <code>/ready = 200</code>.
    <br><em>Câu đào sâu "vì sao":</em> "Vì sao gọi ngay <code>server.close()</code> lúc nhận <code>SIGTERM</code> vẫn bị lỗi 502?" &rarr; Vì việc LB phát hiện máy dừng diễn ra bất đồng bộ; suốt cửa sổ phát hiện (vd 4 giây), LB vẫn chuyển request mới vào cổng vừa đóng nên phát sinh 502.
    <br><em>Lỗi hay gặp:</em> Chỉ trả lời "chạy <code>pm2 reload</code>" hoặc "có nginx ở trước là tự mượt" mà không giải thích readiness drain và khoảng trễ của LB.</li>
  <li><strong>Mid-level (1–2 năm): "Vì sao Round-Robin hay IP Hash có thể làm p99 tăng vọt trên 4 app server cấu hình giống hệt nhau, và em đổi sang thuật toán nào?"</strong>
    <br><em>Trả lời mẫu:</em> Ngay cả 4 máy cấu hình giống hệt nhau vẫn có lúc một máy bị chậm cục bộ (GC pause, hàng xóm cloud ăn CPU, hoặc lỡ gánh nhiều request nặng hơn). Round-Robin vẫn nhồi đều 25% lưu lượng vào máy đang hụt hơi khiến hàng đợi phình to; còn IP Hash ghim cả một văn phòng/trường học dùng chung IP NAT vào một máy duy nhất. Least-Connections hoặc Power-of-Two-Choices (P2C) nhìn vào số kết nối đang xử lý để tự động rút tải khỏi máy chậm, giữ hàng đợi nông và p99 ổn định.
    <br><em>Câu đào sâu "vì sao":</em> "Vì sao chính sách <code>LEAST_REQUEST</code> của Envoy chỉ bốc hai máy mà không duyệt hết danh sách?" &rarr; Khi nhiều LB chạy song song, Least-Connections toàn cục tốn O(N) duyệt danh sách và dễ gây hiệu ứng đàn cừu (mọi LB cùng nhìn thấy 1 máy rảnh nhất rồi đổ dồn vào đó cùng lúc); bốc ngẫu nhiên 2 máy lấy máy nhẹ hơn vừa O(1) vừa phá được hiệu ứng dồn tải.
    <br><em>Lỗi hay gặp:</em> Khẳng định "Round-Robin chia đều nhất vì mỗi máy nhận số request bằng nhau" — số request bằng nhau không có nghĩa là khối lượng việc hay tốc độ xử lý bằng nhau.</li>
  <li><strong>Senior (3+ năm): "Hệ thống có 6 bản sao API không trạng thái và một job cron chốt hoá đơn mỗi sáng. Thiết kế sao để job chạy đúng 1 lần ngay cả khi một máy sập hoặc bị treo giữa chừng?"</strong>
    <br><em>Trả lời mẫu:</em> Thứ nhất, tách lịch cron khỏi các container web (dùng bộ lập lịch ngoài hoặc worker đơn lẻ đẩy việc vào hàng đợi). Thứ hai, điều phối quyền chạy bằng khoá thuê nguyên tử (atomic lease) trong PostgreSQL/Redis có cấp <strong>fencing token</strong> tăng đơn điệu (và gia hạn bằng heartbeat nếu job chạy lâu). Thứ ba — quan trọng nhất — bảo vệ chính kho đích bằng cơ chế chống lặp và kiểm fencing token (<code>WHERE last_fencing_token &lt; :token</code> cùng <code>UNIQUE(job_name, run_window)</code>), vì một khoá TTL đơn thuần không chặn được máy bị đứng hình GC tỉnh dậy muộn ghi đè dữ liệu sạch. Cuối cùng gắn Dead-Man's Switch để báo động nếu job âm thầm không chạy.
    <br><em>Câu đào sâu "vì sao":</em> "Nếu job hoá đơn gọi ra một cổng thanh toán bên ngoài không hề biết fencing token của mình thì sao?" &rarr; Truyền một <strong>idempotency key</strong> tất định tạo từ <code>(job_name, run_window, invoice_id)</code> sang cổng thanh toán (học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>) để dù mạng gửi lặp cũng không bao giờ trừ tiền 2 lần.
    <br><em>Lỗi hay gặp:</em> Tưởng rằng một lệnh <code>SET lock 1 NX EX 60</code> trong Redis là đã đủ đảm bảo thực thi đúng một lần (exactly-once).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Đạp vỡ trần kết nối PostgreSQL &amp; đo lệch tải Load Balancer:</strong> Chạy <code>node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code> bản mặc định, sau đó nâng tải đỉnh và tăng tỉ lệ IP NAT trường học: <code>PEAK_RPS=480 POOL_PER_APP=20 CAMPUS_NAT_SHARE=0.5 node chay/sysd-2-3-stateless-lb/01-can-bang-tai-va-ngan-sach-ket-noi.mjs</code>. Ghi lại: cần tối thiểu mấy máy để đạt N+1, từ mốc <code>N</code> nào thì kết nối trực tiếp tràn quá <code>85</code> kết nối PostgreSQL, và p99 của Round-Robin cao gấp bao nhiêu lần Power-of-Two (P2C).</li>
    <li><strong>Cố tình tái hiện lỗi 502 khi deploy cuốn chiếu:</strong> Chạy <code>node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code> (xác nhận chiến lược 3 rơi đúng <code>0</code> request), rồi cố tình vi phạm quy tắc vàng bằng cách đặt <code>preStop</code> ngắn hơn cửa sổ 4.000 ms của LB: <code>PRESTOP_WAIT_MS=2000 node chay/sysd-2-3-stateless-lb/02-phien-upload-va-rolling-deploy.mjs</code>. Quan sát xem bao nhiêu lỗi <code>502</code> lập tức quay lại và tự giải thích bằng một câu vì sao <code>preStop</code> phải lớn hơn <code>HEALTH_INTERVAL_MS &times; UNHEALTHY_THRESHOLD</code>.</li>
    <li><strong>Tăng quy mô phiên &amp; upload:</strong> Chạy lại Demo 2 với <code>ACTIVE_SESSIONS=250000 CONCURRENT_UPLOADS=80 APP_NODES=5</code> rồi ghi ra: (a) dung lượng RAM Redis chính xác cho Opaque Session so với mô hình Lai JWT+Redis, và (b) tỉ lệ lỗi 404 chéo máy của đĩa cục bộ nhảy lên bao nhiêu phần trăm khi tăng từ 3 lên 5 app server.</li>
    <li><strong>Kiểm chứng cron chạy một nơi &amp; fencing token trên 6 bản sao:</strong> Chạy <code>APP_REPLICAS=6 node chay/sysd-2-3-stateless-lb/03-cron-mot-noi-va-fencing.mjs</code>. Theo dõi chuỗi tăng của <code>fencing_token</code> (<code>1 &rarr; 2</code>) và xác nhận cả hai chốt <code>FENCING_REJECTED</code> lẫn <code>UNIQUE(job_name, run_window)</code> đều chặn đứng máy bị đứng GC tỉnh dậy muộn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn tự chạy thành công cả 3 tệp script trên máy, thấy tận mắt số request rơi đổi từ <code>0</code> sang <code>240</code> khi hạ <code>PRESTOP_WAIT_MS</code> từ <code>5000</code> xuống <code>2000</code>, chỉ ra đúng mốc <code>N</code> làm tràn pool kết nối CSDL, và thấy bảng <code>billing_runs</code> chỉ có đúng <code>1</code> dòng hoàn tất bất chấp 6 bản sao tranh nhau cùng một cú dừng GC mô phỏng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stateless app server (app server không trạng thái)</span><span class="v">Máy chủ ứng dụng không giữ trạng thái người dùng dùng chung hay lâu dài trong RAM hoặc đĩa cục bộ, để máy nào cũng xử lý được mọi request như nhau.</span></div>
  <div class="kv"><span class="k">L4 vs L7 Load Balancer (bộ cân bằng tải tầng 4 và tầng 7)</span><span class="v">L4 chỉ chia tải theo IP/cổng (TCP/UDP); L7 đọc được URL, header, cookie HTTP, giải mã TLS và chạy kiểm tra sức khoẻ HTTP.</span></div>
  <div class="kv"><span class="k">Power-of-Two-Choices / P2C (chọn 2 lấy 1)</span><span class="v">Thuật toán chia tải bốc ngẫu nhiên 2 máy chủ rồi chọn máy đang ít kết nối hơn — giữ p99 gần tối ưu mà tránh hiệu ứng đàn cừu.</span></div>
  <div class="kv"><span class="k">N+1 redundancy (dự phòng N+1)</span><span class="v">Chạy đủ số máy sao cho khi 1 máy chết hoặc đang deploy, <code>N - 1</code> máy còn lại vẫn gánh trọn tải đỉnh.</span></div>
  <div class="kv"><span class="k">Readiness vs Liveness probe (kiểm sẵn sàng và kiểm còn sống)</span><span class="v"><code>/ready</code> quyết định LB có đẩy khách vào máy này không; <code>/live</code> báo bộ điều phối biết tiến trình có bị treo cứng cần khởi động lại không.</span></div>
  <div class="kv"><span class="k">Graceful drain &amp; <code>preStop</code> (rút cạn êm &amp; bước chờ trước khi dừng)</span><span class="v">Lật <code>/ready</code> sang 503 và chờ lâu hơn cửa sổ phát hiện của LB trước khi đóng cổng lắng nghe và đợi các request đang chạy hoàn tất.</span></div>
  <div class="kv"><span class="k">Distributed lease (khoá thuê phân tán có hạn)</span><span class="v">Khoá có thời hạn TTL (kèm gia hạn nhịp tim nếu cần) để nếu máy đang giữ khoá bị sập thì quyền chạy tự động được nhả ra.</span></div>
  <div class="kv"><span class="k">Fencing token (thẻ rào chắn)</span><span class="v">Số nguyên tăng đơn điệu cấp kèm mỗi lần giành lease, giúp kho lưu trữ đích từ chối mọi lượt ghi trễ từ máy từng giữ khoá cũ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>App server không trạng thái = không giữ trạng thái chung trong RAM hay đĩa cục bộ:</strong> Đưa phiên ra Redis hoặc mô hình Lai (Access JWT ngắn + Refresh trên Redis), và đừng bao giờ dùng Sticky Session để giấu code có trạng thái.</li>
  <li><strong>Bấm con số trước khi thêm máy:</strong> Tính sức chịu theo quy tắc <strong>N+1</strong>, chọn <strong>Least-Connections</strong> hoặc <strong>Power-of-Two-Choices</strong> để bảo vệ p99 khỏi máy chậm và IP NAT trường học, và cộng cả độ dôi <code>maxSurge</code> lúc deploy vào ngân sách kết nối PostgreSQL (đặt PgBouncer trước khi chạm <code>max_connections</code>).</li>
  <li><strong>Upload đi thẳng từ trình duyệt lên R2/S3 qua URL ký sẵn:</strong> Triệt tiêu lỗi 404 chéo máy (<code>(N-1)/N</code>) và giảm lưu lượng qua tầng App/LB từ hàng GB xuống ~1 KB JSON, đi kèm bước xác nhận <code>PENDING &rarr; ACTIVE</code> và dọn tệp mồ côi.</li>
  <li><strong>Rolling deploy không rơi request bắt buộc có bước chờ <code>preStop</code>:</strong> Lật <code>/ready &rarr; 503</code>, chờ lâu hơn hẳn <code>healthInterval &times; unhealthyThreshold</code>, rồi mới gọi <code>server.close()</code> rút cạn request đang chạy — đồng thời đặt <code>server.keepAliveTimeout</code> cao hơn idle timeout của LB.</li>
  <li><strong>Cron chỉ chạy đúng một nơi:</strong> Tách cron khỏi các bản sao web (bộ lập lịch ngoài hoặc worker đơn lẻ) và bọc bằng khoá lease nguyên tử + <strong>fencing token</strong> tăng đơn điệu + ràng buộc <code>UNIQUE(job_name, run_window)</code>.</li>
  <li><strong>Nút thắt kế tiếp &rarr; Giai đoạn 4:</strong> Khi tầng app không trạng thái đã mở rộng êm ái, chiếc CSDL PostgreSQL dùng chung sẽ trở thành bức tường tiếp theo. Sang <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4 — Giai đoạn 4: cache, bản sao đọc và hàng đợi</a>, ta sẽ gỡ tải đọc và việc nặng ra khỏi CSDL chính.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật chuyên sâu từ đội ngũ AWS về cân bằng tải, kiểm tra sức khoẻ, chống quá tải và timeout trong hệ phân tán chạy thật.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE chính thức)</span><span class="lc-sub">Các chương kinh điển về cân bằng tải ở frontend và trung tâm dữ liệu, xử lý quá tải và triển khai phát hành an toàn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham chiếu chính thức về lưu trữ phiên, chính sách đẩy khoá bộ nhớ (<code>noeviction</code> vs <code>allkeys-lru</code>), lưu bền vững và mô hình khoá phân tán.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Hướng dẫn URL ký sẵn tương thích S3, cấu hình CORS cho trình duyệt upload thẳng và luật vòng đời dọn tệp mồ côi.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham chiếu chuẩn cho <code>http.Server.close()</code>, <code>keepAliveTimeout</code>, <code>headersTimeout</code>, <code>node:crypto</code> và <code>node:sqlite</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Stage 4: caching, read replicas and queues|||2.4 — Giai đoạn 4: cache, bản sao đọc và hàng đợi",
      slug: "sysd-2-4-cache-replica-queue",
      type: "LESSON",
      isFreePreview: true,
      description: "Gỡ nút thắt cơ sở dữ liệu chính ở Giai đoạn 4 bằng cache nhiều tầng có số đo hit rate, bản sao đọc kèm định tuyến đọc-sau-ghi, hàng đợi san phẳng đỉnh tải và xử lý cái giá nhất quán cuối cùng.",
      content: `
${G02_4}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Relieving the primary database</span>
<h2>Stage 4: caching, read replicas and queues</h2>
<p class="lead">At the end of Stage 3 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>), your app tier scales horizontally behind a load balancer — 4 stateless servers comfortably handle hundreds of requests per second — yet <strong>all reads, writes, and slow tasks still funnel into a single primary PostgreSQL database</strong>. Stage 4 breaks that ceiling along three levers at once: <strong>multi-tier caching</strong> for hot reads, <strong>read replicas</strong> for uncacheable and analytical reads, and <strong>queues</strong> to move slow and bursty work off synchronous HTTP. Every lever buys massive scale — and charges the exact same hidden bill: <strong>eventual consistency</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design — 9.2 Server-side cache with Redis</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">9.3 Read-after-write with a read replica</a>, and <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2 Queues and workers</a>: you already saw single-tier Redis cache-aside with single-flight, a PostgreSQL streaming replica with an API consistency header, and a BullMQ worker surviving process restarts. This lesson does <strong>not</strong> repeat those API-contract demos — instead, it goes deeper at the <strong>system architecture level</strong>: multi-tier cache hit-rate math and miss-rate amplification, read-replica write ceilings and cross-node read-your-writes routing, queue load-leveling with priority lanes and backpressure, and the full system cost of eventual consistency (dual-write drift vs Transactional Outbox).</p></div>

<h3>1. Stage 4 architecture: when 4 app servers sit idle while 1 primary DB chokes</h3>

<p>Continue the restaurant-kitchen analogy from Stage 3. You already hired a front-door host (Load Balancer) and built 4 identical stateless cooking stations (app servers). Traffic doubles again, and suddenly service slows to a crawl — even though the 4 line cooks are only at 35% CPU! Look inside the kitchen and you see why: all 4 cooks are lined up at the <strong>single pantry and head chef's ledger (Primary PostgreSQL)</strong>, and two of them are stuck waiting 30 seconds at the stove simmering long stews (PDF export, AI summary, SMTP email) while customers queue out the door.</p>

<p>Stage 4 adds three specialized helpers around that single primary database, in a deliberate order based on cost and complexity:</p>
<ol>
  <li><strong>Multi-tier prepped counter (Multi-tier Cache — L0 CDN, L1 in-process RAM, L2 Redis):</strong> Bottled drinks sit right outside the door (L0 CDN), the top hot items sit within arm's reach of each cook (L1 RAM), and warm prepped dishes wait in the shared kitchen warmer (L2 Redis). 85–98% of repeated read orders never touch the primary pantry.</li>
  <li><strong>Lookup copies of the menu &amp; inventory book (Read Replicas):</strong> Customers browsing filtered catalogs, teachers viewing dashboards, and weekly reporting jobs read from continuously synced copies of the ledger instead of crowding the primary writer.</li>
  <li><strong>Order ticket rail + prep kitchen (Message Queue + Workers):</strong> Slow or bursty jobs (generating certificates, sending emails, running AI summaries) no longer block the front counter. The cashier pins a ticket to the rail, replies <code>202 Accepted</code> in a few milliseconds, and prep cooks drain the rail at a steady, safe pace.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 — CDN Edge Cache</span><span class="lz-v">Serves public cacheable GET pages/JSON (catalog, course landing pages, public assets) directly from nearby PoPs — 0 load on Load Balancer, App, Redis, or DB.</span></div>
  <div class="lz-layer"><span class="lz-k">Load Balancer (L7)</span><span class="lz-v">Routes dynamic &amp; authenticated requests across <em>N</em> stateless app servers using Least-Connections or Power-of-Two-Choices (Stage 3).</span></div>
  <div class="lz-layer"><span class="lz-k">App Tier + L1 RAM Cache</span><span class="lz-v"><em>N</em> stateless Node.js / Spring Boot servers, each holding a tiny bounded in-process LRU (L1, short TTL 5–15s) to absorb ultra-hot keys and shield Redis from hot-key bursts.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 Cache &amp; Queue Plane (Isolated!)</span><span class="lz-v"><strong>Redis Cache</strong> (<code>allkeys-lru</code>, volatile) strictly separated from <strong>Redis Queue / Sessions</strong> (<code>noeviction</code> + AOF/replica) + dedicated worker pool draining priority lanes.</span></div>
  <div class="lz-layer"><span class="lz-k">Data Plane (Primary + Read Replicas)</span><span class="lz-v"><strong>Primary PostgreSQL</strong> handles all writes, ACID invariants, and Read-Your-Writes reads; <strong>Read Replicas</strong> (via PgBouncer) absorb uncacheable reads, long-tail filters, and isolated BI/analytics queries.</span></div>
</div>

<h4>Which lever solves which bottleneck? (Deploy in the right order)</h4>
<table>
  <thead>
    <tr>
      <th>Bottleneck symptom (measured first)</th>
      <th>Right Stage 4 lever</th>
      <th>What it actually relieves</th>
      <th>What it does NOT fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Same hot rows queried thousands of times/sec (course details, top listings, feature flags)</td>
      <td><strong>Multi-tier Cache</strong> (L0 + L1 + L2 Redis)</td>
      <td>Cuts DB read QPS by 5&times;–50&times; and drops end-to-end latency. Cheapest first move.</td>
      <td>Write spikes, uncacheable ad-hoc search/filter queries, or long-tail unique keys.</td>
    </tr>
    <tr>
      <td>DB CPU &gt; 70% from diverse reads, complex JOINs, dashboards, or reporting queries</td>
      <td><strong>Read Replicas</strong> (1–3 streaming standbys)</td>
      <td>Multiplies read IOPS/CPU and isolates heavy BI queries from user traffic.</td>
      <td>High write rates (every replica must replay 100% of Primary's WAL writes!).</td>
    </tr>
    <tr>
      <td>Slow endpoints (&gt; 1–5s), Cloudflare 524 timeouts (~100–125s), or bursty write/email/AI spikes</td>
      <td><strong>Queues + Workers</strong> (priority lanes + backpressure)</td>
      <td>Decouples HTTP latency from job duration; levels 10&times; spikes into steady worker drain.</td>
      <td>Synchronous reads that the user needs immediately on screen (use Cache/Replica for those).</td>
    </tr>
  </tbody>
</table>

<h3>2. Multi-tier caching with real hit-rate math</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis — 6.1 Four cache patterns</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 Cache stampede</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js — 12.2 Cache-aside</a>: in short, <strong>cache-aside</strong> reads the cache first and only queries the DB and populates the cache on a miss; <strong>TTL jitter</strong> adds random variance to expiration times so keys do not expire in a synchronized wave; and <strong>single-flight</strong> coalesces concurrent misses for the same key so they share a single DB query. Here we focus on <strong>multi-tier hit-rate equations, L0 + L1 + L2 sizing, and the miss-rate amplification trap</strong>.</p></div>

<p>In Stage 4, "add Redis" is rarely the full story (deep cluster-wide coalescing, write-behind, and hot-key sharding are covered later in <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>). When peak read traffic climbs past 1,000–2,000 req/s, a single L2 Redis layer still forces every request to cross the Load Balancer, wake an app server, serialize JSON, and make a VPC round-trip to Redis. Stacking three layers solves three different problems:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tier L0 · CDN Edge</span><span class="lz-t">Public GET hits near user (~12 ms)</span><span class="lz-d">Absorbs public catalog/course pages before they ever reach your VPS or Load Balancer. Authenticated or personalized routes bypass L0.</span></div>
  <div class="lz-step"><span class="lz-k">Tier L1 · App RAM LRU</span><span class="lz-t">Ultra-hot keys inside each app node (~0.2 ms lookup)</span><span class="lz-d">Tiny bounded LRU (e.g., 300 keys &approx; 0.8 MB per Node process) with short TTL (5–15s). Shields Redis from hot-key network saturation.</span></div>
  <div class="lz-step"><span class="lz-k">Tier L2 · Shared Redis</span><span class="lz-t">Warm working set across all nodes (~2 ms VPC RTT)</span><span class="lz-d">Shared across all 4 app servers so a miss filled by Node 1 serves Nodes 2, 3, and 4 immediately. Holds thousands to millions of keys.</span></div>
  <div class="lz-step"><span class="lz-k">Origin · DB / Replica</span><span class="lz-t">Cold tail &amp; cache misses (~26 ms query)</span><span class="lz-d">Only sees traffic that missed ALL three layers above: <code>QPS_db = QPS_total &times; (1 - H_total)</code>.</span></div>
</div>

<h4>Two equations every backend engineer must do on paper before sizing</h4>
<ol>
  <li><strong>Multiplicative miss rate (why tiers compound):</strong> If L0 absorbs <code>H_0</code> of traffic, L1 absorbs <code>H_1</code> of what reaches the app tier, and L2 absorbs <code>H_2</code> of what reaches Redis, then the fraction that hits the database is <code>(1 - H_0) &times; (1 - H_1) &times; (1 - H_2)</code>. Notice an important subtlety when all layers use LRU on the same Zipf traffic: L0 and L1 intercept the hottest keys <em>before</em> Redis sees them, so L2's local hit rate looks lower than in a Redis-only setup — yet <strong>Redis ops/s drops dramatically</strong> while DB QPS stays protected!</li>
  <li><strong>Miss-rate amplification law (the hidden production killer):</strong> Always calculate in terms of <strong>miss rate <code>(1 - H)</code></strong>, never hit rate <code>H</code>! If your system normally runs at <code>98%</code> hit rate (<code>2%</code> miss) and drops to <code>90%</code> hit rate (<code>10%</code> miss), beginners say "hit rate only fell by 8%." Wrong! Database traffic just jumped from <code>2%</code> to <code>10%</code> — a <strong>5&times; traffic spike on Primary PostgreSQL</strong>. If Redis restarts empty (<code>0%</code> hit, <code>100%</code> miss), DB traffic multiplies by <strong>50&times;</strong> instantly.</li>
</ol>

<h4>Demo 1 — Multi-tier LRU simulation (L0 + L1 + L2), miss-rate amplification &amp; RAM sizing</h4>
<p>Run <code>chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</code> (pure Node 22+, zero dependencies, deterministic Zipf <code>s = 1.05</code> across 10,000 keys, 45% public cacheable at CDN edge, 4 app nodes, 15,000 warmup + 60,000 measured steady-state requests). Note the difference between the internal lookup times in the diagram above (<code>~0.2 ms</code> L1, <code>~2 ms</code> L2, <code>~26 ms</code> DB) and the <strong>end-to-end user latencies</strong> below: L0 hits terminate at a nearby CDN PoP (<code>12 ms</code>), whereas any request that misses L0 pays <code>~35 ms</code> of WAN round-trip time to the origin VPS plus <code>~3–4 ms</code> of HTTP/app overhead on top of the server-side lookup — yielding <code>38 ms</code> (L1), <code>41 ms</code> (L2), and <code>65 ms</code> (DB):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</span>
<span class="tok-comment">// Part A: Compare 4 topologies (Direct DB, L2 Redis, L0+L2, L0+L1+L2) under Zipf traffic</span>
<span class="tok-comment">// Part B: Miss-rate amplification table from 99% hit down to 0% cold start</span>
<span class="tok-comment">// Part C: Working-set RAM sizing for L1 per node and L2 Redis</span>
<span class="tok-comment">// Override: PEAK_READ_RPS=3000 L1_SLOTS=500 L2_SLOTS=5000 node chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</span>

const PEAK_READ_RPS = Number(process.env.PEAK_READ_RPS ?? 2000);
const TOTAL_KEYS = Number(process.env.TOTAL_KEYS ?? 10000);
const PUBLIC_SHARE = Number(process.env.PUBLIC_SHARE ?? 0.45);
const L0_SLOTS = Number(process.env.L0_SLOTS ?? 1200);
const L1_SLOTS = Number(process.env.L1_SLOTS ?? 300);
const L2_SLOTS = Number(process.env.L2_SLOTS ?? 3500);
const PRIMARY_DB_SAFE_RPS = Number(process.env.PRIMARY_DB_SAFE_RPS ?? 400);

<span class="tok-comment">// Reference end-to-end latencies (ms, user in VN -&gt; nearby CDN PoP vs origin VPS in SG)</span>
const LAT_L0_MS = 12.0;  <span class="tok-comment">// CDN edge PoP near user (0 load on App/Redis/DB)</span>
const LAT_L1_MS = 38.0;  <span class="tok-comment">// WAN to origin (35ms) + App local RAM lookup (~0.2ms + HTTP overhead)</span>
const LAT_L2_MS = 41.0;  <span class="tok-comment">// WAN to origin (35ms) + App -&gt; Redis in same VPC (~2ms + HTTP overhead)</span>
const LAT_DB_MS = 65.0;  <span class="tok-comment">// WAN to origin (35ms) + Primary PostgreSQL query (~26ms + HTTP overhead)</span>

<span class="tok-comment">// Lookup order per request: L0 CDN (if public) -&gt; L1 node LRU -&gt; L2 shared Redis -&gt; DB</span>
if (useL0 &amp;&amp; isPub &amp;&amp; l0.get(key)) {
  if (measure) l0Hits++;
  lat = LAT_L0_MS;
} else if (useL1 &amp;&amp; l1s[nodeIdx].get(key)) {
  if (measure) l1Hits++;
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_L1_MS;
} else if (useL2 &amp;&amp; l2.get(key)) {
  if (measure) { l2Hits++; redisOps++; }
  if (useL1) l1s[nodeIdx].set(key);
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_L2_MS;
} else {
  if (measure) { dbHits++; if (useL2) redisOps += 2; } <span class="tok-comment">// 1 GET miss + 1 SET fill</span>
  if (useL2) l2.set(key);
  if (useL1) l1s[nodeIdx].set(key);
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_DB_MS;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation):</p>
<div class="out">=== DEMO 1: CACHE NHIEU TANG, TY LE TRUNG (HIT RATE) VA KICH THUOC RAM ===
Gia dinh: Peak doc=2000 req/s | 10000 khoa (Zipf s=1.05) | 45% cong khai qua CDN | 4 app node
Dung luong: L0 CDN=1200 | L1 RAM=300/node | L2 Redis=3500 | Tran doc an toan Primary DB=400 req/s
Do tre dau-cuoi tham chieu: L0=12ms | L1=38ms | L2=41ms | DB=65ms
Mau do: 15000 request lam am + 60000 request do o trang thai on dinh

--- PHAN A: SO SANH 4 KIEN TRUC CACHE ---
Kien truc                  |   L0% |   L1% |   L2% |  Hit% | App rps | Redis/s |  DB/s | Avg ms | DB
---------------------------+-------+-------+-------+-------+---------+---------+-------+--------+---------
1. Khong cache (thang DB)  |   0.0 |   0.0 |   0.0 |   0.0 |    2000 |       0 |  2000 |   65.0 | QUA TAI!
2. Chi L2 Redis            |   0.0 |   0.0 |  87.7 |  87.7 |    2000 |    2245 |   245 |   43.9 | AN TOAN
3. L0 CDN + L2 Redis       |  33.4 |   0.0 |  54.2 |  87.6 |    1332 |    1580 |   249 |   34.3 | AN TOAN
4. L0 + L1 (4 node) + L2   |  33.4 |  31.2 |  22.9 |  87.6 |    1332 |     956 |   249 |   33.4 | AN TOAN

--- PHAN B: HIEU UNG KHUECH DAI TY LE TRUOT (MISS-RATE AMPLIFICATION) ---
Baseline: Hit 98.0% -&gt; Miss 2.0% -&gt; DB nhan 40 req/s (Tran DB: 400 req/s)
Hit rate tong              |  Miss % |   DB QPS | So voi 98% | Trang thai Primary DB
---------------------------+---------+----------+------------+----------------------
99.0% (ly tuong)           |    1.0% |   20 rps |       0.5x | AN TOAN
98.0% (baseline)           |    2.0% |   40 rps |       1.0x | AN TOAN
95.0% (giam nhe)           |    5.0% |  100 rps |       2.5x | AN TOAN
90.0% (day khoa LRU)       |   10.0% |  200 rps |       5.0x | AN TOAN
80.0% (TTL qua ngan)       |   20.0% |  400 rps |      10.0x | CANH BAO (sat tran)
50.0% (lech working set)   |   50.0% | 1000 rps |      25.0x | SAP DB (vuot tran!)
0.0% (Redis restart!)      |  100.0% | 2000 rps |      50.0x | SAP DB (vuot tran!)

--- PHAN C: UOC LUONG RAM CHO WORKING SET (he so overhead 1.35x, du phong 1.5x) ---
L1 RAM moi app node (300 khoa x 2048 B): ~0.79 MB (qua nho so voi heap Node 512-1024 MB)
L2 Redis (3500 khoa x 2048 B): du lieu ~9.2 MB -&gt; khuyen nghi cap ~13.8 MB
Quy mo lon hon (100.000 khoa nong x 2048 B): khuyen nghi Redis ~396 MB (goi 512 MB - 1 GB du dung)

Ket luan so lieu:
- Chi dung L2 Redis ha DB tu 2000 xuong 245 rps, nhung App van ganh 2000 rps va Redis ganh 2245 ops/s.
- Them L0 CDN + L1 RAM noi bo (300 khoa/node) cat App xuong 1332 rps, cat Redis 57.4% (con 956 ops/s), ha do tre TB tu 65.0 ms xuong 33.4 ms.
- Giam hit rate tu 98% xuong 90% KHONG phai tang 8% tai DB — ma NHAN 5.0x tai DB; mat sach cache (0%) nhan 50.0x va danh sap Primary.</div>

<p><strong>Reconciling Part A with Equation 1:</strong> In row #4, the columns <code>L0% = 33.4</code>, <code>L1% = 31.2</code>, and <code>L2% = 22.9</code> sum to <code>&approx; 87.6%</code> (0.1% rounding difference) because they are <em>shares of total system traffic</em> (2,000 req/s) — do <strong>not</strong> plug those three global shares directly into <code>(1 - H_0)(1 - H_1)(1 - H_2)</code>! Converting them to each tier's <em>conditional local hit rate</em> on the traffic that actually reaches that tier gives <code>H_0 = 33.4%</code>, <code>H_1 = 31.2 / 66.6 &approx; 46.8%</code> (unrounded: <code>46.9%</code>), and <code>H_2 = 22.9 / 35.4 &approx; 64.7%</code> (unrounded: <code>64.8%</code>) &rarr; <code>(1 - 0.334) &times; (1 - 0.469) &times; (1 - 0.648) &approx; 12.4%</code> miss (<code>87.6%</code> total hit, matching <code>249 / 2,000 req/s</code> reaching DB).</p>

<p>Read four sharp engineering insights right out of that output:</p>
<ul>
  <li><strong>Why L0 + L1 RAM is absurdly high leverage:</strong> Comparing rows #2, #3, and #4, <strong>L0 CDN alone cuts Redis load by 29.6%</strong> (from 2,245 down to 1,580 ops/s), and spending just <strong>0.79 MB</strong> of L1 RAM per Node.js process (300 hot keys) cuts the remaining Redis load by <strong>another 39.5%</strong> (from 1,580 down to 956 ops/s) — a combined <strong>57.4%</strong> reduction across both tiers! That means your single Redis instance survives more than twice the traffic before needing Redis Cluster (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>) — at the price of a short 5–15 second staleness window across nodes unless you broadcast invalidations over Redis Pub/Sub.</li>
  <li><strong>Look closely at DB QPS: 245 rps (#2) vs 249 rps (#3/#4):</strong> Why did adding L0 and L1 cause DB QPS to tick up by 4 rps? Because L0 and L1 absorb hot lookups <em>before</em> they touch L2 Redis, so L2's LRU stops seeing recency refreshes for keys sitting in L0/L1 (the classic <strong>recency shadow effect</strong> in multi-tier LRU caches). Total DB load is still safely 8&times; below direct DB, while App RPS dropped 33.4% and Redis RPS dropped 57.4%.</li>
  <li><strong>L2 Redis RAM sizing is concrete math, not guesswork:</strong> Multiply <code>workingSetKeys &times; avgEntryBytes &times; 1.35</code> (Redis key/metadata/allocator overhead) &times; <code>1.5</code> safety headroom. Even 100,000 hot 2 KB objects fit inside ~396 MB (a 512 MB–1 GB Redis tier).</li>
  <li><strong>The cold-start cliff in Part B:</strong> At 98% hit rate, Primary PostgreSQL cruises at 40 rps (10% of its 400 rps ceiling). If someone runs <code>FLUSHALL</code> or Redis restarts without persistence during peak hour, DB QPS jumps <strong>50&times;</strong> to 2,000 rps and kills PostgreSQL before Redis has time to warm up.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Cold-cache death spiral &amp; sharing one Redis for Cache and Queue.</strong> Two mistakes hit teams every month in Stage 4: (1) sizing Primary DB assuming 98% cache hit rate with no load-shedding plan when Redis restarts — causing a 20&times;–50&times; cold-start flood that crashes DB; and (2) pointing both your cache and your BullMQ queue at the <em>same</em> Redis instance with <code>maxmemory-policy allkeys-lru</code>. When cache grows, Redis silently evicts queued job hashes and locks, destroying background tasks with no error log (see <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Redis — 6.2 Eviction policies</a>). Always run <strong>two separate Redis instances</strong>: one volatile cache (<code>allkeys-lru</code>, no disk) and one durable queue/session store (<code>noeviction</code> + AOF/replica).</p></div>

<h3>3. Read replicas at system scale: write ceilings, lag, and cross-node Read-Your-Writes</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">API Design — 9.3 Read-after-write with a read replica</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL — 15.3 Streaming replication</a>: you already saw how PostgreSQL streams WAL to a standby and how a single endpoint uses an <strong>LSN (Log Sequence Number — byte position in the WAL stream)</strong> consistency header. Here we zoom out to <strong>system-level replica architecture</strong>: the write-amplification ceiling (when replicas stop helping), async vs sync trade-offs, workload isolation, and routing Read-Your-Writes across <em>N</em> stateless app servers.</p></div>

<p>Cache handles repeated hot reads brilliantly — but what about <em>uncacheable</em> reads? Filtered tables with 20 query combinations, per-user order histories, lecturer grading dashboards, and heavy monthly analytics queries have terrible cache hit rates. Putting 1 to 3 <strong>Read Replicas (streaming standbys)</strong> behind your Primary PostgreSQL multiplies read throughput and lets you isolate slow analytical queries onto a dedicated reporting replica so they never blow out the buffer cache of your user-facing database.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Write</span><span class="lz-t">App writes to Primary PG</span><span class="lz-d"><code>INSERT/UPDATE</code> commits on Primary, appends WAL records at <code>LSN = k</code>, and stamps either Redis <code>ryw:user:&lt;id&gt;</code> (TTL) or returns <code>LSN = k</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Stream WAL</span><span class="lz-t">Async replication to Replicas</span><span class="lz-d">Primary ships WAL bytes over TCP to Replica 1, Replica 2, and Analytics Replica. Normal lag is 10–80 ms; spikes hit 1–10+ seconds during heavy batch writes or long queries.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Route Read</span><span class="lz-t">Stateless router decides target</span><span class="lz-d">Critical reads (balance, booking lock) &rarr; Primary. Recent writer (within RYW window or LSN &gt; replica LSN) &rarr; wait briefly or fallback to Primary. Everyone else &rarr; Read Replica.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Guard Lag</span><span class="lz-t">Monitor <code>pg_wal_lsn_diff</code></span><span class="lz-d">Health monitor tracks lag bytes &amp; replay seconds. If a replica lags past budget, pull it out gently — without dumping 100% of public traffic onto Primary!</span></div>
</div>

<h4>Async vs Semi-Sync vs Sync replication — choosing your trade-off</h4>
<table>
  <thead>
    <tr>
      <th>Replication mode</th>
      <th>When Primary confirms <code>COMMIT</code></th>
      <th>Write latency &amp; availability</th>
      <th>Data loss (RPO) if Primary dies</th>
      <th>Where used in Stage 4</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Asynchronous (default)</strong></td>
      <td>Immediately after Primary flushes its own WAL to disk</td>
      <td>Fastest writes; Primary stays 100% available even if all replicas die</td>
      <td>Small window (ms to seconds of unshipped WAL)</td>
      <td>Standard for Read Replicas serving catalogs, feeds, dashboards, and analytics.</td>
    </tr>
    <tr>
      <td><strong>Semi-Synchronous (1 sync standby + N async)</strong></td>
      <td>After Primary + <em>at least one</em> standby flush WAL to disk via <code>synchronous_standby_names = 'ANY 1 (s1, s2)'</code> paired with <code>synchronous_commit = on</code> (note: <code>synchronous_commit = on</code> alone is already the async default; to make reads on that standby reflect the commit immediately with zero replay lag, use <code>remote_apply</code>)</td>
      <td>Adds 1 intra-region RTT (~1–3 ms) per commit; because <code>ANY 1</code> lists &ge; 2 candidates (<code>s1, s2</code>), one stalled standby does <strong>not</strong> freeze writes</td>
      <td>Near-zero (RPO &approx; 0) for failover to the sync standby</td>
      <td>High-availability Multi-AZ failover pair (for payments/bookings), paired with extra async replicas for read scaling.</td>
    </tr>
    <tr>
      <td><strong>Full Synchronous (all replicas)</strong></td>
      <td>Only after <em>every</em> replica applies the commit</td>
      <td>Worst latency + terrible availability (1 slow replica freezes all writes globally)</td>
      <td>0</td>
      <td>Almost never used for web read-scaling clusters.</td>
    </tr>
  </tbody>
</table>

<h4>The hidden ceiling of Read Replicas: write amplification</h4>
<p>Every Read Replica must replay <strong>100% of the WAL writes</strong> generated by Primary. If your workload is 95% reads and 5% writes, adding 3 replicas nearly triples read capacity. If your workload shifts to 35%–50% writes (IoT telemetry ingestion, chat messages, frequent progress saves), two walls slam shut at once: Primary hits its single-node write ceiling, AND every replica burns 60%–90% of its IOPS just replaying WAL — leaving almost no headroom for reads and driving replication lag through the roof. That is the exact mathematical boundary where Stage 4 ends and <strong>Sharding (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>)</strong> begins.</p>

<h4>Demo 2 — Write-ratio ceiling &amp; Real <code>node:sqlite</code> Primary + Async WAL Replica routing</h4>
<p>Run <code>chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</code> (Node 22.13+ uses <code>node:sqlite</code> built-in without flags; Node 22.5–22.12 pass <code>--experimental-sqlite</code>). Part A models write amplification across 1 Primary + 3 Replicas from 5% to 50% writes. Part B spins up <strong>two real SQLite databases</strong> (<code>primary.db</code> and <code>replica.db</code>) connected by an async WAL queue with normal lag 35–80 ms plus a ~1,200 ms burst lag spike (ops 400..650), and replays 1,000 mixed operations across 3 cross-node routing policies:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</span>
<span class="tok-comment">// Part A: Write-ratio ceiling on 1 Primary + 3 Read Replicas</span>
<span class="tok-comment">// Part B: Real node:sqlite Primary + Async WAL Replica comparing 3 routing policies</span>
<span class="tok-comment">// Override: TOTAL_RPS=1600 STICKY_TTL_MS=1500 WAIT_BUDGET_MS=50 node chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</span>

import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// On every write: commit to primary.db, increment LSN, enqueue async WAL apply onto replica.db</span>
primaryLsn++;
pUpsert.run(op.sid, newProgress, primaryLsn);
const applyAtMs = Math.max(prevApply, op.nowMs + op.lagMs);
walQueue.push({ lsn: primaryLsn, sid: op.sid, progress: newProgress, applyAtMs });
stickyUntil.set(op.sid, op.nowMs + STICKY_TTL_MS); <span class="tok-comment">// simulates Redis SET ryw:user:&lt;id&gt; 1 PX 600</span>
userWatermark.set(op.sid, primaryLsn);             <span class="tok-comment">// LSN watermark stored in session/token</span>

<span class="tok-comment">// On self-refresh read (RYW required): compare Blind vs Sticky TTL vs LSN Watermark</span>
if (op.isSelfRefresh &amp;&amp; mode === 'lsn') {
  const wantLsn = userWatermark.get(op.sid) ?? 0;
  if (wantLsn &gt; replicaLsn) {
    const remain = entry ? Math.max(0, entry.applyAtMs - op.nowMs) : 0;
    if (remain &lt;= WAIT_BUDGET_MS) { flushWalUpTo(op.nowMs + remain); target = 'replica'; }
    else { target = 'primary'; } <span class="tok-comment">// lag exceeded 150ms budget -&gt; safe fallback to Primary</span>
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; SQLite wall-clock ms will vary slightly on your machine):</p>
<div class="out">=== DEMO 2: TRAN GHI CUA READ REPLICA &amp; DINH TUYEN DOC-SAU-GHI (NODE:SQLITE THAT) ===

--- PHAN A: VI SAO THEM READ REPLICA KHONG GIAI QUYET DUOC TAI GHI CAO ---
Gia dinh: Tong tai=1200 req/s | 1 Primary + 3 Replica | Suc moi may=1000 don vi/s (Doc=1, Ghi Primary=3, Replay WAL/Replica=1.5)
Ty le Ghi:Doc  | Write rps | Read rps |  Primary ghi |  WAL/Replica |  Doc duoc/Cum | Ket qua
---------------+-----------+----------+--------------+--------------+---------------+----------------------
5% : 95%       |        60 |     1140 |     180/1000 |      90/1000 |      2730 rps | DU SUC
15% : 85%      |       180 |     1020 |     540/1000 |     270/1000 |      2190 rps | DU SUC
25% : 75%      |       300 |      900 |     900/1000 |     450/1000 |      1650 rps | DU SUC
35% : 65%      |       420 |      780 |    1260/1000 |     630/1000 |      1110 rps | PRIMARY VO TRAN GHI!
50% : 50%      |       600 |      600 |    1800/1000 |     900/1000 |       300 rps | PRIMARY VO TRAN GHI!

--- PHAN B: SO SANH 3 CHINH SACH DINH TUYEN TREN PRIMARY + REPLICA SQLITE THAT ---
Workload: 1000 thao tac (35% luot doc la tu tai lai RYW, 65% nguoi khac doc) | Lag thuong 35-80ms, dot nghen ~1200ms
Tham so: Sticky TTL=600 ms | LSN wait budget=150 ms
Chinh sach dinh tuyen          | Replica% | Primary% |  Loi RYW | Khac cu |  Cho TB | Thoi gian
-------------------------------+----------+----------+----------+---------+---------+----------
1. Mu (tat ca doc -&gt; Replica)  |   100.0% |     0.0% |   97/305 |      25 |   0.0ms | 140.6 ms
2. Sticky Redis (TTL 600ms)    |    78.0% |    22.0% |   28/305 |      25 |   0.0ms | 131.1 ms
3. LSN Watermark (cho 150ms)   |    89.0% |    11.0% |    0/305 |      24 |  17.1ms | 151.3 ms

Ket luan so lieu:
- Khi ty le ghi dat 35% (420 write/s), chi rieng Primary da vuot tran ghi (1260/1000) -&gt; them bao nhieu Read Replica cung vo ich, phai chia manh (Bai 2.5).
- Dinh tuyen mu sang Replica gay 97/305 loi RYW (sinh vien vua luu xong bam F5 thay du lieu cu).
- Sticky Window (600 ms) giu 78.0% luot doc tren Replica, ha loi RYW xuong 28 (chi lot khi dot lag ~1200 ms vuot qua TTL 600 ms).
- LSN Watermark dat 0/305 loi RYW ngay ca trong dot lag ~1200 ms va van giu 89.0% luot doc tren Replica.</div>

<p>Compare Policies 2 and 3 carefully — this is a textbook production trade-off:</p>
<ul>
  <li><strong>Policy 2 — Cross-node Sticky Window in Redis (<code>SET ryw:user:&lt;id&gt; 1 PX 600</code>):</strong> Super simple to add to any Express/NestJS/Spring Boot middleware and works across all 4 stateless app servers. During normal 35–80 ms lag it guarantees Read-Your-Writes cleanly with 0 ms wait. <strong>Its weakness:</strong> fixed TTL is blind to real lag! If you set TTL too short (600 ms), a 1,200 ms lag spike leaks <strong>28/305</strong> stale self-reads; if you crank TTL up to 5,000 ms to be safe, you needlessly bounce half of all reads back onto Primary even on calm days.</li>
  <li><strong>Policy 3 — LSN Watermark:</strong> Stores the exact Primary WAL position (<code>pg_current_wal_lsn()</code>) after each write. Because it checks <em>actual</em> replica progress (<code>pg_last_wal_replay_lsn() &gt;= watermark</code>), it achieves <strong>0/305 RYW failures</strong> even during a 1,200 ms lag spike while keeping <strong>89.0% of reads off Primary</strong> (better than Sticky's 78.0%!), for an average wait of just <strong>17.1 ms</strong>.</li>
</ul>

<p>In a real Node.js + Prisma / <code>pg</code> backend, you wire that cross-node sticky router cleanly using two connection pools (illustrative production snippet — not executed here because sandbox has no live PostgreSQL/Redis daemon; equivalent routing behavior ran on real SQLite in Demo 2 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Node.js + pg + ioredis cross-node Read-Your-Writes router (not executed in sandbox)</span>
import { Pool } from 'pg';
import Redis from 'ioredis';

const primaryPool = new Pool({ connectionString: process.env.PG_PRIMARY_PGBOUNCER_URL, max: 12 });
const replicaPool = new Pool({ connectionString: process.env.PG_REPLICA_PGBOUNCER_URL, max: 18 });
const stateRedis  = new Redis(process.env.REDIS_STATE_URL!); <span class="tok-comment">// isolated from volatile cache Redis!</span>

export async function markUserWrote(userId: string, ttlMs = 2000): Promise&lt;void&gt; {
  await stateRedis.set('ryw:user:' + userId, '1', 'PX', ttlMs);
}

export async function pickReadPool(userId: string | null, opts: { critical?: boolean } = {}): Promise&lt;Pool&gt; {
  if (opts.critical) return primaryPool; <span class="tok-comment">// wallet balance, seat hold, auth revocation -&gt; ALWAYS Primary</span>
  if (userId &amp;&amp; (await stateRedis.exists('ryw:user:' + userId)) === 1) {
    return primaryPool; <span class="tok-comment">// recent writer sees own changes across ANY of the N stateless app nodes</span>
  }
  return replicaPool;   <span class="tok-comment">// catalog, dashboards, browsing -&gt; Read Replica</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Replica failover stampede (dumping 100% of reads onto Primary when a replica lags).</strong> Many teams write a naive circuit breaker: "if replica lag &gt; 2 seconds, route ALL reads to Primary." Think about what happens next: Primary was already busy (that's why WAL lagged!), and suddenly you throw 1,000+ req/s of public replica reads onto Primary. Primary hits 100% CPU, writes slow down, lag grows worse, and the whole site crashes. When a replica falls behind: route <em>only</em> RYW/critical reads to Primary, serve cached or slightly stale data for public reads, or shed heavy analytics queries first.</p></div>

<h3>4. Moving slow work to queues: load leveling, Little's Law, and backpressure</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design — 10.2 Queues and workers</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — 13.1 Why requests shouldn't do heavy work</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">13.2 BullMQ basics</a>: you already know how BullMQ stores jobs in Redis, handles <code>lockDuration</code>, retries with backoff, and drains on <code>SIGTERM</code>. Here we focus on <strong>Stage 4 system design math: load leveling, priority lanes against Head-of-Line blocking, backpressure, and queue sizing</strong>.</p></div>

<p>Deep comparison of BullMQ vs Kafka vs Redis Streams comes in <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a> (and you will also explore workers in depth when <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> opens fully). Recall <strong>Little's Law</strong> from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>: <code>L = &lambda; &times; W</code>. If an endpoint calls an external SMTP server, renders a PDF lab certificate, or runs an AI grading prompt taking <code>W = 5 seconds</code>, then even at a modest <code>&lambda; = 30 req/s</code> you need <code>L = 150</code> concurrent in-flight slots held open simultaneously — exhausting DB pools, Node memory, and load-balancer sockets.</p>

<div class="note-ct"><p><strong>Real production constraint on cuongthai.com:</strong> Cloudflare cuts any HTTP request lasting longer than roughly <strong>100–125 seconds</strong> with a <code>524 A Timeout Occurred</code> error. Any long-running AI task (generating daily digests, processing large inputs, batch grading) <em>cannot</em> sit inside a synchronous HTTP request — it must either stream tokens or be decoupled onto a background queue. In addition, cuongthai.com's daily AI cost guard uses a two-level cap: a <strong>soft cap</strong> that sheds background queue work first while keeping interactive user requests alive, and a <strong>hard cap</strong> that stops everything — and background AI jobs default to <strong>OFF</strong> so a missing env var never burns budget silently.</p></div>

<h4>Three system-design rules for Stage 4 queues</h4>
<ol>
  <li><strong>Queue-based Load Leveling:</strong> Suppose LabFlow averages <code>6 jobs/s</code> all day, but right before a Friday lab deadline ~780 students hit "Export PDF Report" in 15 seconds (<code>52 Bulk PDF/s</code> plus <code>8 OTP/s</code> = <code>60 jobs/s</code> burst). Sizing your database and PDF renderer for 60 jobs/s wastes 90% of hardware the other 23 hours a day. Instead, size your worker pool for <code>&mu; = 15 jobs/s</code> (safely above the <code>6 jobs/s</code> average, below the <code>60 jobs/s</code> spike): the queue absorbs the 15-second spike in <code>~6 ms</code> per HTTP <code>202 Accepted</code> (peaking around ~650 queued jobs) and drains it smoothly over ~45 seconds with zero timeouts! (Warning: if <em>sustained</em> arrival <code>&lambda;_avg &gt; &mu;</code>, no queue can save you — queue depth grows to infinity until Redis runs out of RAM.)</li>
  <li><strong>Separate Priority Lanes (Defeat Head-of-Line Blocking):</strong> Never mix <strong>latency-sensitive</strong> jobs (OTP verification email, password reset, payment confirmation) into the same FIFO queue as <strong>bulk/slow</strong> jobs (exporting 800 PDFs, sending a 10,000-user newsletter, transcoding videos — see <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>). Otherwise, one bulk spike traps a student's password-reset OTP behind 600 PDF jobs for 40+ seconds — or 40 minutes!</li>
  <li><strong>Backpressure &amp; Dead-Letter Queue (DLQ):</strong> Put an explicit ceiling on bulk queue depth (e.g., max 500 pending bulk jobs). Beyond that cap, return <code>429 Too Many Requests</code> with <code>Retry-After</code> immediately rather than letting Redis memory explode and crash your entire queue broker. Any job that fails after <code>maxAttempts</code> moves to a <strong>Dead-Letter Queue (DLQ)</strong> with an alert — never infinite retries!</li>
</ol>

<h4>Isolated Redis configs: Cache vs Queue (illustrative production setup)</h4>
<p>In Stage 4 production, separate your two Redis instances at the config level (illustrative config — not executed in sandbox; queue isolation principles apply to any managed Redis or self-hosted Docker Compose setup):</p>

<pre><code class="language-text"><span class="tok-comment"># redis-cache.conf — volatile L2 cache: ok to evict old keys, zero disk I/O</span>
maxmemory 512mb
maxmemory-policy allkeys-lru
save ""
appendonly no

<span class="tok-comment"># redis-queue.conf — BullMQ queues + RYW/session state: NEVER evict, persist to disk</span>
maxmemory 512mb
maxmemory-policy noeviction
appendonly yes
appendfsync everysec</code></pre>

<h3>5. The true price of Stage 4: Eventual Consistency (and how to tame it)</h3>

<p>Zoom out and look at all three tools you just added in Stage 4 — <strong>Cache</strong>, <strong>Read Replicas</strong>, and <strong>Queues</strong>. They look like three different technologies, yet every single one makes the <strong>exact same architectural trade-off</strong>: it buys speed, availability, and cost efficiency by introducing a <strong>time gap</strong> between "Primary accepted the write" and "every component shows the new truth." That gap is <strong>Eventual Consistency</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Window 1 · Cache TTL / Invalidation</span><span class="lz-t">Seconds to minutes</span><span class="lz-d">L0 CDN, L1 RAM, or L2 Redis still serve old JSON after Primary updated, until TTL expires or invalidation finishes across all nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Window 2 · Replication Lag</span><span class="lz-t">10 ms to several seconds</span><span class="lz-d">Primary committed WAL at <code>LSN = k</code>, but Read Replica is still replaying <code>LSN = k - 50</code>. Read-your-writes breaks without sticky/LSN routing.</span></div>
  <div class="lz-step"><span class="lz-k">Window 3 · Async Queue Delay</span><span class="lz-t">100 ms to minutes</span><span class="lz-d">API returned <code>202 Accepted</code>, but worker has not yet emailed receipt, updated search index, or built the projection table.</span></div>
</div>

<h4>Four concrete eventual-consistency bugs that bite Stage 4 teams</h4>
<table>
  <thead>
    <tr>
      <th>Anomaly / Bug</th>
      <th>How it happens in production</th>
      <th>Everyday analogy</th>
      <th>Proven engineering fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Read-after-write vanishes</strong></td>
      <td>User updates profile or submits assignment &rarr; browser reloads &rarr; hits Read Replica or stale cache &rarr; old value appears.</td>
      <td>Updating your address at Desk A, walking to Desk B 5 seconds later, and Desk B still reads yesterday's binder.</td>
      <td>Return mutated resource in write response; use short Redis RYW sticky flag or LSN watermark; invalidate L2 cache on write.</td>
    </tr>
    <tr>
      <td><strong>2. Cache-DB race condition</strong></td>
      <td>Req A misses cache and reads old <code>v1</code> from DB, pauses; Req B updates DB to <code>v2</code> and deletes cache; Req A resumes and writes stale <code>v1</code> into cache until TTL expires!</td>
      <td>Waiter A copies an old price off the blackboard, gets delayed; Manager updates blackboard and wipes the counter sign; Waiter A puts the old price back on the counter.</td>
      <td>Short TTLs (bounded staleness), versioned keys/Lua compare-and-set on version, or event-driven invalidation via <strong>CDC (Change Data Capture — streaming row changes directly from the DB WAL)</strong> or Outbox — see <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis — 6.4 Consistency</a>.</td>
    </tr>
    <tr>
      <td><strong>3. Dual-write drift (lost event)</strong></td>
      <td>App runs <code>UPDATE orders SET status='PAID'</code>, commits DB, then crashes (OOM/SIGKILL) 1 ms before <code>queue.add()</code>. Order is paid in DB, zero job ever runs!</td>
      <td>Cashier pockets the payment and writes it in the ledger, then faints before pinning the ticket to the kitchen rail.</td>
      <td><strong>Transactional Outbox</strong>: write domain row + <code>outbox_events</code> row in the <em>same</em> ACID DB transaction; relay polls/streams outbox into queue.</td>
    </tr>
    <tr>
      <td><strong>4. Duplicate &amp; out-of-order queue events</strong></td>
      <td>Worker crashes before ack &rarr; queue delivers same event twice (at-least-once), OR delayed <code>v1=PENDING</code> arrives <em>after</em> <code>v2=PAID</code> and overwrites status backwards!</td>
      <td>Two copies of an earlier sticky note arrive after the final revision; blindly pasting the latest-arriving note erases the final order.</td>
      <td><strong>Idempotent consumer</strong> (<code>processed_events</code> unique key, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js — 13.3 Idempotency</a>) + <strong>monotonic version guard</strong> (<code>WHERE version &lt; excluded.version</code>).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Load-leveling priority queues + Real <code>node:sqlite</code> Dual-Write bug vs Transactional Outbox</h4>
<p>Run <code>chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</code>. Part A replays a 120-second timeline with a 15-second flash spike (<code>8 OTP/s + 52 Bulk PDF/s</code>) into 12 worker slots (<code>~15 bulk/s</code>), comparing Synchronous HTTP vs 1 Shared FIFO Queue vs 2 Priority Lanes + Backpressure cap 500. Part B runs a <strong>real <code>node:sqlite</code> database</strong> comparing naive dual-write (5 crashes between DB commit and <code>queue.add()</code>) against <strong>Transactional Outbox + Relay + Idempotent &amp; Monotonic Consumer</strong> under 10 duplicate deliveries and 4 out-of-order stale events:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</span>
<span class="tok-comment">// Part A: Sync HTTP vs 1 Shared FIFO Queue vs 2 Priority Lanes + Backpressure (cap 500)</span>
<span class="tok-comment">// Part B: Naive Dual-Write vs Transactional Outbox + Idempotent/Monotonic Consumer (real node:sqlite)</span>
<span class="tok-comment">// Override: WORKER_SLOTS=18 BULK_CAP=300 node chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</span>

<span class="tok-comment">// Atomic Outbox write: domain mutation + event row commit together in ONE transaction</span>
db.exec('BEGIN IMMEDIATE');
insOrder.run(id, 'PAID', 2);
insOutbox.run('ev_outbox_' + i, id, 'PAID', 2);
db.exec('COMMIT'); <span class="tok-comment">// Even if app dies 1 ms later, Relay will publish ev_outbox_i!</span>

<span class="tok-comment">// Consumer guard: target table update + processed_events MUST commit in ONE ACID transaction!</span>
db.exec('BEGIN IMMEDIATE');
if (checkProcessed.get(msg.event_id)) {
  idempotentSkipped++;
  db.exec('COMMIT');
  continue;
}
const cur = getProj.get(msg.order_id);
if (cur &amp;&amp; cur.version &gt;= msg.version) {
  staleVersionSkipped++;
  markProcessed.run(msg.event_id);
  db.exec('COMMIT');
  continue;
}
upsertProj.run(msg.order_id, msg.status, msg.version);
markProcessed.run(msg.event_id);
db.exec('COMMIT');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; SQLite elapsed ms varies slightly by hardware):</p>
<div class="out">=== DEMO 3: SAN PHANG DINH TAI BANG HANG DOI &amp; TRANSACTIONAL OUTBOX (SQLITE THAT) ===

--- PHAN A: MO PHONG DOT CAO DIEM 15 GIAY (OTP + BULK PDF, 120 GIAY) ---
Tong su kien: 1530 (OTP + Bulk) | Dinh 15s: 8 OTP/s + 52 Bulk/s | Worker: 12 slot (~15.0 bulk/s) | HTTP timeout=3000ms
Kien truc                      | HTTP OK | 504 Fail | 429 Shed |  Max Q |  API p99 | OTP xong p99
-------------------------------+---------+----------+----------+--------+----------+-------------
1. Dong bo HTTP (khong queue)  |     684 |      846 |        0 |      0 |  3000 ms |      3000 ms
2. 1 hang doi FIFO chung       |    1530 |        0 |        0 |    651 |     6 ms |     38903 ms
3. 2 lan uu tien (cap 500)     |    1440 |        0 |       90 |    506 |     6 ms |       696 ms

--- PHAN B: LOI DUAL-WRITE VS TRANSACTIONAL OUTBOX (CHAY THAT NODE:SQLITE) ---
Kich ban 1 (Dual-Write ngay tho, 5 lan crash giua DB va Queue):
  DB da ghi PAID=50 | Queue nhan duoc=45 | SU KIEN BI MAT=5 (lech vinh vien!)
Kich ban 2 (Transactional Outbox + Relay + Idempotent/Monotonic Consumer, 88.5 ms):
  App crash sau COMMIT=5 | Relay phat hien=50/50 | Tong goi tin den Consumer=64
  Ap dung thanh cong=50 | Bo qua trung (IDEMPOTENT_SKIP)=10 | Chan cu sai thu tu (STALE_VERSION_SKIP)=4
  Ket qua cuoi tren read_projection: PAID (version=2)=50/50 (0 mat su kien, 0 ghi de cu!)

Ket luan so lieu:
- Khong hang doi: 846 request chet timeout 504; 1 hang doi FIFO chung het 504 nhung OTP bi chan sau Bulk (p99=38903 ms).
- Tach 2 lan uu tien + Backpressure (cap 500): OTP xong p99=696 ms, cat 90 Bulk du bang 429 thay vi tran RAM Redis.
- Transactional Outbox + Idempotency + Version Guard xoa sach ca 3 loi nhat quan cuoi cung: mat su kien (5 -&gt; 0), gui trung (10 bi chan), va tin cu den sau (4 bi chan).</div>

<p>Look at those numbers side by side: synchronous HTTP suffered <strong>846 HTTP 504 timeouts</strong> (with OTP itself hitting the <code>3,000 ms</code> timeout wall because already-started bulk PDF requests held worker slots). Putting everything in a single FIFO queue eliminated all <strong>846 HTTP 504 timeouts</strong>, yet silently broke user experience by trapping password-reset OTPs behind bulk PDF exports for <strong>38.9 seconds p99</strong>! Splitting into 2 priority lanes cut OTP p99 by <strong>55.9&times;</strong> down to <strong>696 ms</strong>, while backpressure cleanly shed 90 excess bulk jobs with <code>429</code> instead of letting Redis run out of memory. In Part B, notice how the Consumer wraps both the projection update and <code>processed_events</code> insert inside a single <code>BEGIN IMMEDIATE ... COMMIT</code> transaction (so a crash between them can never let a retried message double-apply a non-idempotent side effect such as crediting balance or points), driving lost events from <code>5 &rarr; 0</code> while neutralizing all 10 duplicate retries and 4 out-of-order stale messages.</p>

<p>In PostgreSQL production, multiple relay workers poll the outbox safely in parallel without claiming the same row using <code>FOR UPDATE SKIP LOCKED</code> — and critically, they <strong>never</strong> mark <code>published_at = now()</code> before the queue broker confirms receipt (doing so outside a transaction re-creates the exact Dual-Write bug if the relay crashes right before <code>queue.add()</code>!). Either wrap lock-claim &rarr; broker publish &rarr; mark-published in one explicit transaction (below), or claim rows with a short lease column (<code>locked_until = now() + interval '30 seconds'</code>) and only set <code>published_at = now()</code> after broker ack (illustrative PostgreSQL SQL — not executed in SQLite because SQLite lacks row-level <code>SKIP LOCKED</code>; equivalent atomic outbox logic ran in Demo 3 Part B above; see also <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — 12.5 Outbox &amp; notification queue</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL Transactional Outbox relay flow (not executed in sandbox)</span>
<span class="tok-comment">-- Step 1: Begin tx and lock up to 50 unpublished rows without blocking other relay workers</span>
<span class="tok-keyword">BEGIN</span>;

<span class="tok-keyword">SELECT</span> event_id, aggregate_id, event_type, payload, version
<span class="tok-keyword">FROM</span> outbox_events
<span class="tok-keyword">WHERE</span> published_at <span class="tok-keyword">IS NULL</span>
<span class="tok-keyword">ORDER BY</span> created_at
<span class="tok-keyword">LIMIT</span> 50
<span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>;

<span class="tok-comment">-- Step 2 (in Relay app code): push the claimed batch to Redis/BullMQ and await broker ack.</span>
<span class="tok-comment">-- If broker push fails or Relay crashes here -&gt; ROLLBACK releases locks, zero events lost!</span>
<span class="tok-comment">-- (For slow brokers, use a lease column locked_until = now() + interval '30 seconds' instead of holding the DB tx open.)</span>

<span class="tok-comment">-- Step 3: Mark published ONLY after broker confirms receipt, then commit</span>
<span class="tok-keyword">UPDATE</span> outbox_events
<span class="tok-keyword">SET</span> published_at = now()
<span class="tok-keyword">WHERE</span> event_id = <span class="tok-keyword">ANY</span>($1::text[]);

<span class="tok-keyword">COMMIT</span>;</code></pre>

<h4>Drawing the boundary: Strong Consistency vs Eventual Consistency</h4>
<p>Good system design is never "make everything strongly consistent" or "make everything eventually consistent." Draw a sharp line per feature in your design doc:</p>
<ul>
  <li><strong>MUST be Strongly Consistent (Primary DB + ACID constraints):</strong> Wallet debits and ledger entries (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>), lab room / concert seat holds against double-booking (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>), user password changes &amp; session revocations.</li>
  <li><strong>SAFELY Eventually Consistent (Cache / Replica / Queue + clear UX):</strong> Course catalog pages (L0/L1/L2 cache, 10–60s TTL), view counts &amp; leaderboards, lecturer analytics dashboards (Read Replica), PDF exports, email receipts, search index updates (Queue + "Processing..." UI badge).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Applying eventual consistency to money/inventory, OR forcing distributed strong consistency on everything.</strong> Using a read replica or stale cache to check "does user have enough balance?" or "is lab room A101 still free?" leads directly to overdrafts and double-bookings! Conversely, wrapping a course view counter or catalog page in distributed locks destroys every speed gain you built in Stage 4. Put <em>invariants</em> on Primary ACID transactions and push <em>projections, reads, and side effects</em> into eventual consistency.</p></div>

<h3>6. What if…? And the attacker's angle in Stage 4</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis Cache dies completely at peak traffic?</div><div class="lz-nsub">Demo 1 Part B proved 98% &rarr; 0% hit rate sends 50&times; load to Primary DB. Defense: keep L0 CDN + L1 RAM alive (they keep absorbing ~65% of hot reads even while Redis is down!), enable single-flight + circuit breaker on Redis errors, and shed non-critical reads (<code>503</code> or degraded UI) so Primary stays below its safe ceiling until Redis recovers and warms up gradually.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a batch <code>UPDATE</code> makes Read Replica lag jump to 30 seconds?</div><div class="lz-nsub">A single giant <code>UPDATE enrollments SET ...</code> touching 500,000 rows floods WAL in one transaction and blocks replica replay. Defense: always chunk migrations/backfills into batches of 1,000–5,000 rows with 50–100 ms pauses between transactions, monitor <code>pg_wal_lsn_diff</code>, and keep long BI queries on a separate analytics replica.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if an external SMTP or LLM provider goes down for 20 minutes?</div><div class="lz-nsub">Without backoff and circuit breakers, workers retry 100% of jobs immediately, burning Redis CPU and DDoS-ing the provider as it recovers. Use exponential backoff with jitter + a provider circuit breaker (just like cuongthai.com's LLM gateway: on <code>401/403</code> auth errors it rests that gateway for 10 minutes and sends a probe every 30 seconds, while other gateway failures fail over directly from gateway 1 &rarr; 2 &rarr; 3 in the same request), and move dead jobs to the DLQ.</div></div></div>
</div>

<h4>Four attacker angles targeting Stage 4 infrastructure</h4>
<ul>
  <li><strong>1. Cache Penetration:</strong> An attacker scripts requests for millions of random nonexistent IDs (e.g., random valid-format UUIDs on <code>GET /api/courses/&lt;uuid&gt;</code>). Neither L0, L1, nor L2 has those keys &rarr; 0% hit rate &rarr; 100% of attack traffic slams Primary/Replica DB! <em>Defense:</em> validate ID format strictly at the edge/app, and separate two cases clearly: <strong>negative caching</strong> (storing <code>NOT_FOUND</code> with a short 30–60s TTL) only stops repeated hits for the <em>same</em> missing ID — against millions of <em>unique</em> random IDs every key still misses once (100% DB hit) and floods <code>allkeys-lru</code> Redis with junk entries that evict real users' hot data! To block millions of unique random nonexistent IDs, place a <strong>Bloom filter</strong> holding the set of existing IDs in front of Cache/DB, combine it with per-IP/per-account rate limiting (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Lesson 4.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4</a>), and keep negative-cache entries out of the main data LRU quota.</li>
  <li><strong>2. Queue Flooding &amp; Poison-Pill DoS:</strong> An attacker triggers expensive async endpoints (PDF export, AI summary, password-reset email) thousands of times, filling Redis Queue RAM until <code>OOM command not allowed</code> stops legitimate jobs — or submits malformed payloads that crash worker processes repeatedly. <em>Defense:</em> strict per-user &amp; per-IP rate limits <em>before</em> <code>queue.add()</code> (like cuongthai.com's AI limits: questions/min, questions/day, per-IP daily cap), Zod payload validation before enqueueing, backpressure queue caps (Demo 3), and strict <code>maxAttempts</code> &rarr; DLQ isolation.</li>
  <li><strong>3. Cross-Tenant Cache Leak:</strong> Caching an authenticated endpoint under key <code>profile:latest</code> or enabling CDN caching on routes carrying <code>Cookie</code>/<code>Authorization</code> leaks User A's private data directly to User B! <em>Defense:</em> every private cache key MUST include <code>tenantId</code> and <code>userId</code> plus schema version, and authenticated API routes MUST return <code>Cache-Control: private, no-store</code>.</li>
  <li><strong>4. Read-Replica Slow-Query DoS:</strong> Attackers abuse public search/filter endpoints with leading-wildcard <code>LIKE '%abc%'</code> or deep <code>OFFSET 500000</code> queries routed to Read Replicas. On PostgreSQL, long queries on a standby conflict with incoming WAL replay and either stall replication or trigger query cancellations! <em>Defense:</em> enforce <code>statement_timeout</code> on the replica DB role, replace <code>OFFSET</code> with cursor pagination, and move full-text search to a dedicated search layer (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>).</li>
</ul>

<h3>7. How companies do this in production</h3>

<p>In production engineering teams (FPT Software enterprise projects, product SaaS companies, and large-scale cloud teams), Stage 4 is never bolted on blindly without operational guardrails:</p>
<ul>
  <li><strong>The "0% Cache" Stress Question in Design Reviews:</strong> Before approving a Stage 4 design doc, senior reviewers always ask: <em>"If Redis restarts empty during Friday peak, does Primary PostgreSQL survive?"</em> If the answer is no, you must document either warm-up scripts, L0/L1 shielding, or explicit load-shedding rules (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>). High-profile public launches such as HealthCare.gov (October 2013) and Ticketmaster's Taylor Swift presale (November 2022) showed qualitatively what happens when synchronous web paths face extreme spikes without decoupled admission/queuing and capacity guardrails.</li>
  <li><strong>Four Golden Stage 4 Alerts (Observability):</strong> Teams wire alerts across all boundaries (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability — 3.3 Crossing boundaries</a>): (1) <em>Cache hit rate drop &amp; eviction spike</em> (early warning of working-set overflow); (2) <em>Replication lag in bytes AND seconds</em> (<code>pg_wal_lsn_diff</code> + replay timestamp); (3) <em>Oldest job age in queue + DLQ count</em> (queue depth alone misleads — 500 fast jobs drain in 10s, while 50 stuck jobs with age 20 minutes mean an outage!); and (4) <em>Outbox unpublished row age</em> (detects a crashed relay immediately).</li>
  <li><strong>Synthetic Lag Drills in Staging:</strong> Before launching Read Replicas to production, teams inject artificial lag in staging (e.g., 500 ms–2 s delay) and run automated E2E tests for every create/update screen — catching broken Read-Your-Writes flows before real users ever complain "I clicked Save and my data disappeared." (Martin Kleppmann's <em>Designing Data-Intensive Applications</em>, 2017, documents the three classic replication-lag anomalies — Read-Your-Writes, <strong>Monotonic Reads</strong> (a user never sees data jump backward to an older version than one they already read), and <strong>Consistent Prefix Reads</strong> (causally ordered writes are never seen out of order, e.g., seeing a reply before the question) — that every staging checklist tests; you will also study them formally when <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> open fully.)</li>
  <li><strong>Worker Deployment &amp; Lease Hygiene:</strong> Workers deploy separately from API servers with graceful shutdown (<code>SIGTERM</code> timeout longer than max job duration, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — 13.5 Worker crashes &amp; ops</a>) and heartbeat/lease scanners (just like CT Work's 60-second lease scanner on cuongthai.com) so silent hangs are flagged instead of vanishing forever.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<p>Stage 4 is the #1 favorite topic in backend and system design interviews from internship through senior levels. Practice answering with numbers and trade-offs:</p>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Your Redis cache hit rate drops from 98% to 90%. How much more traffic hits PostgreSQL?"</em>
    <ul>
      <li><strong>Model answer:</strong> Not 8% more — <strong>5&times; more!</strong> At 98% hit rate, miss rate is 2%. At 90% hit rate, miss rate is 10%, and <code>10% / 2% = 5&times;</code>. That is why even a small hit-rate drop can push Primary DB over its CPU ceiling.</li>
      <li><strong>Follow-up "why":</strong> "What causes hit rate to suddenly drop from 98% to 90%?" (TTL too short, Redis <code>maxmemory</code> reached causing LRU thrashing, a bad deploy changing cache key format, or a cache-penetration bot querying nonexistent IDs.)</li>
      <li><strong>Common mistake:</strong> Answering "about 8% more database load" — immediately signals you have never calculated miss-rate amplification.</li>
    </ul>
  </li>
  <li><strong>Junior:</strong> <em>"A user edits their profile, clicks Save, refreshes the page, and sees their old name. What are the two most likely Stage 4 causes and how do you fix them?"</em>
    <ul>
      <li><strong>Model answer:</strong> Either (a) stale cache (write updated DB without invalidating L2 Redis / L1 RAM) or (b) Read Replica lag (write went to Primary, refresh read hit a lagging Replica). Fix by returning the updated object in the write response, invalidating cache on write, and routing that user's reads to Primary briefly via a cross-node Redis RYW sticky key or an LSN watermark token.</li>
      <li><strong>Follow-up "why":</strong> "Why not just route <em>all</em> reads to Primary whenever lag exceeds 1 second?" (Failover stampede: dumping all replica reads onto an already-busy Primary causes cascading collapse.)</li>
      <li><strong>Common mistake:</strong> Suggesting "use Sticky Sessions on the Load Balancer" — that pins the user to one app server, NOT to the Primary database!</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>"We have 1 Primary + 3 Read Replicas and our write share just grew from 10% to 45%. Should we add 2 more Read Replicas?"</em>
    <ul>
      <li><strong>Model answer:</strong> No. Every Read Replica must replay 100% of Primary's WAL writes, so write amplification consumes replica CPU/IOPS and increases lag — while Primary itself hits its single-node write ceiling (as proven in Demo 2 Part A at 35%–50% writes). Instead, buffer non-urgent writes via a queue/batching, optimize indexes/queries, or move toward horizontal Sharding (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>).</li>
      <li><strong>Follow-up "why":</strong> "What if reads are still slow on one of the 3 replicas because finance runs a 60-second report every hour?" (Isolate heavy BI/reporting onto a dedicated analytics replica so it doesn't evict hot buffers or delay user-facing replicas.)</li>
      <li><strong>Common mistake:</strong> Claiming "Read Replicas scale overall database throughput linearly regardless of read/write ratio."</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"After a payment succeeds, we update PostgreSQL and enqueue a BullMQ job to send the receipt and unlock the course. How do you guarantee those two actions never get out of sync if the app crashes mid-request?"</em>
    <ul>
      <li><strong>Model answer:</strong> Avoid naive dual-writes. Use the <strong>Transactional Outbox</strong> pattern: write the payment status update and an <code>outbox_events</code> row inside the <em>same</em> PostgreSQL ACID transaction. A relay (polling with <code>FOR UPDATE SKIP LOCKED</code> or CDC) publishes rows into the queue with at-least-once delivery, and the consumer enforces idempotency (<code>processed_events</code> unique key) plus monotonic version checks to handle duplicates and out-of-order delivery.</li>
      <li><strong>Follow-up "why":</strong> "What is the trade-off of Transactional Outbox?" (Adds one extra table, extra write IOPS on Primary, relay latency of tens to hundreds of milliseconds, and an operational relay component to monitor and prune old outbox rows.)</li>
      <li><strong>Common mistake:</strong> Answering "wrap PostgreSQL and Redis in a single try/catch" — a <code>try/catch</code> cannot survive <code>SIGKILL</code>, OOM, or network timeout after DB commit!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test multi-tier caching at 3,000 req/s:</strong> Run <code>PEAK_READ_RPS=3000 L1_SLOTS=500 L2_SLOTS=5000 node chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</code>. Compare how much Redis ops/s drops with L0 + L1 + L2 vs L2-only, and verify whether Primary DB stays below its <code>400 req/s</code> ceiling.</li>
    <li><strong>Compare Sticky TTL vs LSN Watermark under a 1,200 ms lag spike:</strong> Run <code>STICKY_TTL_MS=1500 WAIT_BUDGET_MS=50 node chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</code>. Explain why Sticky TTL 1,500 ms achieves <code>0/305</code> RYW errors yet pushes far more reads back to Primary (<code>37.9%</code>) than LSN Watermark (<code>11.6%</code>).</li>
    <li><strong>Tune worker capacity and backpressure cap:</strong> Run <code>WORKER_SLOTS=18 BULK_CAP=300 node chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</code>. Record the new <code>504 Fail</code> count for Sync HTTP, the new <code>OTP xong p99</code> for 1 FIFO queue vs 2 priority lanes, and how many bulk jobs are shed via <code>429</code>.</li>
    <li><strong>Mini Stage 4 Design Note for LabFlow:</strong> Pick 4 endpoints in LabFlow (e.g., <code>GET /labs</code>, <code>POST /bookings</code>, <code>GET /me/bookings</code>, <code>POST /reports/export</code>) and write a 4-row table specifying: Cache tier (L0/L1/L2/None), DB target (Primary/Replica/RYW), Sync vs Queue lane, and acceptable staleness window.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 override commands complete cleanly on your machine (Node 22.13+, or <code>--experimental-sqlite</code> on 22.5–22.12), you can explain why 98% &rarr; 90% hit rate multiplies DB load by 5&times;, and your 4-row LabFlow table keeps booking writes/checks strongly consistent on Primary while offloading catalog reads and PDF exports.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-tier caching</span><span class="v">Stacking L0 CDN, L1 in-process RAM LRU, and L2 shared Redis so each tier shields the slower layer below it.</span></div>
  <div class="kv"><span class="k">Miss-rate amplification</span><span class="v">Because DB sees <code>(1 - H)</code>, a small hit-rate drop (98% &rarr; 90%) multiplies DB load dramatically (5&times;).</span></div>
  <div class="kv"><span class="k">Write amplification (on replicas)</span><span class="v">Every Read Replica must replay 100% of Primary's WAL writes, limiting replica scaling under write-heavy workloads.</span></div>
  <div class="kv"><span class="k">Read-Your-Writes (RYW)</span><span class="v">Guarantee that a user immediately sees their own latest write via sticky Primary window or LSN watermark routing.</span></div>
  <div class="kv"><span class="k">Load leveling</span><span class="v">Using a queue to absorb short traffic bursts quickly (HTTP 202) and let workers drain them at a steady, safe rate.</span></div>
  <div class="kv"><span class="k">Head-of-Line blocking</span><span class="v">Fast/critical jobs (OTP emails) getting trapped behind thousands of slow bulk jobs inside one shared FIFO queue.</span></div>
  <div class="kv"><span class="k">Backpressure &amp; DLQ</span><span class="v">Capping queue depth with <code>429</code> shedding to protect broker RAM, and isolating repeatedly failing jobs in a Dead-Letter Queue.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing domain data and its event record in one ACID DB transaction so crashes between DB and Queue never lose events.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Stage 4 relieves the single Primary PostgreSQL along three axes: <strong>Multi-tier Cache</strong> (hot reads), <strong>Read Replicas</strong> (uncacheable/analytics reads), and <strong>Queues</strong> (slow &amp; bursty work).</li>
  <li>Adding L0 CDN + a tiny 0.79 MB L1 RAM LRU per app node cut Redis traffic by <strong>57.4%</strong> and average latency from 65.0 ms to 33.4 ms in Demo 1 — but always size for miss-rate amplification (98% &rarr; 90% = 5&times; DB load; 0% restart = 50&times;!).</li>
  <li>Read Replicas scale read-heavy workloads, NOT write-heavy workloads (every replica replays 100% of WAL). For cross-node Read-Your-Writes, LSN watermarks beat fixed-TTL sticky windows during lag spikes (0/305 RYW errors with 89.0% replica offload in Demo 2).</li>
  <li>Always isolate volatile Cache Redis (<code>allkeys-lru</code>) from durable Queue/Session Redis (<code>noeviction</code> + AOF), split fast OTP queues from bulk PDF queues to eliminate Head-of-Line blocking (38.9 s &rarr; 696 ms in Demo 3), and enforce backpressure caps.</li>
  <li>Every Stage 4 optimization introduces <strong>eventual consistency</strong>: keep money and booking invariants strongly consistent on Primary, and eliminate dual-write drift with Transactional Outbox + idempotent &amp; monotonic consumers.</li>
  <li>When even Primary's single-node write ceiling or single-region latency becomes the limit (as seen at 35%+ writes in Demo 2 Part A), you are ready for Stage 5: <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5 — Sharding, multi-region and cells</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for memory eviction policies (<code>allkeys-lru</code> vs <code>noeviction</code>), persistence (AOF/RDB), and sizing cache vs queue instances.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Streaming replication, WAL LSN functions (<code>pg_current_wal_lsn</code>, <code>pg_last_wal_replay_lsn</code>), synchronous commit modes, and <code>SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Production deep dives on caching challenges, avoiding overload with queues and load shedding, and resilience patterns under spikes.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Handling overload, cascading failures, and why queueing limits and graceful degradation keep systems alive when dependencies lag.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Visual reference comparing cache strategies, master-slave replication, asynchronous task queues, and eventual consistency trade-offs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Giải tải cho cơ sở dữ liệu chính</span>
<h2>Giai đoạn 4: cache, bản sao đọc và hàng đợi</h2>
<p class="lead">Kết thúc Giai đoạn 3 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>), tầng ứng dụng của bạn đã mở rộng ngang sau bộ cân bằng tải — 4 app server không trạng thái gánh ngon hàng trăm request mỗi giây — nhưng <strong>mọi lượt đọc, lượt ghi và tác vụ chậm vẫn dồn hết vào MỘT cơ sở dữ liệu PostgreSQL chính (primary)</strong>. Giai đoạn 4 phá trần đó bằng ba đòn bẩy cùng lúc: <strong>cache nhiều tầng</strong> cho lượt đọc nóng, <strong>bản sao đọc (read replica)</strong> cho lượt đọc khó cache và báo cáo, và <strong>hàng đợi (queue)</strong> để đẩy việc chậm ra khỏi luồng HTTP đồng bộ. Cả ba đều mua lại quy mô lớn — và đều tính chung một hoá đơn ẩn: <strong>nhất quán cuối cùng (eventual consistency)</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design — 9.2 Cache phía server bằng Redis</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">9.3 Đọc-sau-ghi với bản sao đọc</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2 Hàng đợi và worker</a>: bạn đã biết cache-aside một tầng kèm single-flight, replica streaming với header nhất quán trên một endpoint, và worker BullMQ sống sót qua khởi động lại. Bài này <strong>không</strong> lặp lại các demo hợp đồng API đó — thay vào đó, ta đi sâu ở <strong>mức kiến trúc toàn hệ thống</strong>: toán tỉ lệ trúng (hit rate) nhiều tầng và hiệu ứng khuếch đại tỉ lệ trượt, trần ghi của read replica và định tuyến đọc-sau-ghi xuyên nhiều app server, san phẳng đỉnh tải bằng hàng đợi phân làn + áp suất ngược (backpressure), và cái giá thật sự của nhất quán cuối cùng (lệch ghi kép so với Transactional Outbox).</p></div>

<h3>1. Kiến trúc Giai đoạn 4: khi 4 app server rảnh rỗi mà 1 CSDL chính sắp sập</h3>

<p>Tiếp nối hình ảnh mở rộng bếp ăn từ Giai đoạn 3. Bạn đã có nhân viên dẫn khách chia bàn (Load Balancer) và 4 bếp nấu giống hệt nhau không giữ đồ riêng (app server không trạng thái). Lưu lượng khách lại tăng gấp đôi, bỗng nhiên cả quán chậm rì — dù 4 đầu bếp chỉ bận 35% CPU! Nhìn vào trong bếp sẽ thấy ngay nguyên nhân: cả 4 đầu bếp đang xếp hàng chen chúc trước <strong>một kho nguyên liệu và cuốn sổ ghi đơn duy nhất (PostgreSQL Primary)</strong>, lại thêm hai đầu bếp bị kẹt đứng canh nồi hầm 30 giây (xuất báo cáo PDF, tóm tắt bằng AI, gửi email SMTP) trong khi khách bên ngoài chờ dài cổ.</p>

<p>Giai đoạn 4 đặt thêm ba trợ thủ chuyên biệt quanh CSDL chính, theo đúng thứ tự chi phí và độ phức tạp:</p>
<ol>
  <li><strong>Tủ đồ ăn làm sẵn nhiều tầng (Multi-tier Cache — L0 CDN, L1 RAM nội bộ, L2 Redis):</strong> Nước đóng chai đặt ngay ngoài cửa (L0 CDN), vài món bán chạy nhất để trong tầm tay từng đầu bếp (L1 RAM), và nồi nước dùng giữ nóng đặt ở tủ chung của bếp (L2 Redis). 85–98% đơn đọc lặp lại không hề chạm vào kho chính.</li>
  <li><strong>Bản sao sổ thực đơn và kho tra cứu (Read Replicas — bản sao đọc):</strong> Khách lọc danh mục món ăn, giảng viên xem bảng thống kê, và báo cáo cuối tuần đọc từ các bản chép đồng bộ liên tục thay vì chen vào bàn ghi đơn chính.</li>
  <li><strong>Thanh treo phiếu order + bếp phụ (Message Queue + Workers — hàng đợi và tiến trình nền):</strong> Việc chậm hoặc tăng vọt đột biến (xuất chứng chỉ PDF, gửi mail, gọi AI tóm tắt) không giữ chân thu ngân ở quầy nữa. Thu ngân ghim phiếu lên thanh treo, trả <code>202 Accepted</code> trong vài mili-giây, còn bếp phụ lấy phiếu xuống làm dần theo nhịp an toàn.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 — CDN Edge Cache</span><span class="lz-v">Phục vụ các trang/JSON GET công khai có thể cache (danh mục khoá học, trang giới thiệu, tài nguyên tĩnh) ngay tại điểm biên gần người dùng — 0 tải lên Load Balancer, App, Redis hay CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Load Balancer (L7)</span><span class="lz-v">Điều phối request động và request có đăng nhập qua <em>N</em> app server không trạng thái bằng Least-Connections hoặc Power-of-Two-Choices (Giai đoạn 3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng App + L1 RAM Cache</span><span class="lz-v"><em>N</em> máy chủ Node.js / Spring Boot không trạng thái, mỗi máy giữ một bộ đệm LRU (Least Recently Used — đẩy mục ít dùng nhất gần đây) siêu nhỏ trong RAM (L1, TTL ngắn 5–15 giây) để chặn khoá siêu nóng trước khi đánh vào Redis.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng L2 Cache &amp; Hàng đợi (Tách riêng!)</span><span class="lz-v"><strong>Redis Cache</strong> (<code>allkeys-lru</code>, không ghi đĩa) tách biệt hoàn toàn khỏi <strong>Redis Queue / Phiên</strong> (<code>noeviction</code> + AOF/replica) + cụm worker chuyên trách rút việc theo làn ưu tiên.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Dữ liệu (Primary + Read Replicas)</span><span class="lz-v"><strong>PostgreSQL Primary</strong> lo toàn bộ lệnh ghi, luật bất biến ACID và lượt đọc-sau-ghi; <strong>Read Replicas</strong> (qua PgBouncer) gánh lượt đọc khó cache, bộ lọc đa dạng và tách riêng cụm báo cáo phân tích.</span></div>
</div>

<h4>Nút thắt nào dùng đòn bẩy nào? (Triển khai đúng thứ tự)</h4>
<table>
  <thead>
    <tr>
      <th>Triệu chứng nút thắt (đo được trước)</th>
      <th>Đòn bẩy Giai đoạn 4 phù hợp</th>
      <th>Nó thật sự giải cứu điều gì</th>
      <th>Điều nó KHÔNG giải quyết</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Cùng các dòng nóng bị hỏi hàng nghìn lần/giây (chi tiết khoá học, trang chủ, cấu hình hệ thống)</td>
      <td><strong>Cache nhiều tầng</strong> (L0 + L1 + L2 Redis)</td>
      <td>Cắt giảm QPS đọc vào CSDL 5&times;–50&times; và hạ độ trễ đầu-cuối. Bước rẻ và lời nhất để làm trước.</td>
      <td>Đỉnh ghi (write spike), truy vấn tìm kiếm/lọc tuỳ biến khó cache, hoặc dữ liệu đuôi dài mỗi người hỏi một khoá khác nhau.</td>
    </tr>
    <tr>
      <td>CPU CSDL &gt; 70% do lượt đọc đa dạng, nhiều phép JOIN phức tạp, bảng điều khiển hoặc truy vấn báo cáo</td>
      <td><strong>Read Replicas</strong> (1–3 bản sao streaming)</td>
      <td>Nhân năng lực CPU/IOPS đọc và cách ly truy vấn báo cáo nặng khỏi người dùng thật.</td>
      <td>Tải ghi cao (vì mọi bản sao đều phải phát lại 100% nhật ký WAL ghi từ Primary!).</td>
    </tr>
    <tr>
      <td>Endpoint chậm (&gt; 1–5 giây), lỗi 524 Cloudflare (~100–125 giây), hoặc đỉnh ghi/gửi mail/AI tăng vọt</td>
      <td><strong>Hàng đợi + Worker</strong> (phân làn ưu tiên + backpressure)</td>
      <td>Tách độ trễ HTTP khỏi thời gian chạy việc; san phẳng đỉnh 10&times; thành dòng rút đều đặn.</td>
      <td>Lượt đọc đồng bộ người dùng cần thấy ngay lập tức trên màn hình (dùng Cache/Replica cho việc đó).</td>
    </tr>
  </tbody>
</table>

<h3>2. Cache nhiều tầng có con số tỉ lệ trúng (hit rate)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis — 6.1 Bốn khuôn làm bộ đệm</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 Giẫm đạp cache</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js — 12.2 Cache-aside</a>: nhắc nhanh ba cơ chế nền — <strong>cache-aside</strong> đọc cache trước, trượt mới hỏi DB rồi nạp lại vào cache; <strong>TTL jitter</strong> cộng độ lệch ngẫu nhiên vào thời gian hết hạn để tránh hàng loạt khoá hết hạn đồng loạt; và <strong>single-flight</strong> gộp các request cùng trượt một khoá chờ chung một lần đọc DB. Ở đây ta đi sâu vào <strong>toán hit rate nhiều tầng, định cỡ L0 + L1 + L2, và cái bẫy khuếch đại tỉ lệ trượt</strong>.</p></div>

<p>Ở Giai đoạn 4, "thêm một con Redis" thường chưa đủ (phần gom request xuyên cụm, write-behind và chia khoá nóng chuyên sâu sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>). Khi tải đọc đỉnh vượt 1.000–2.000 req/s, một tầng L2 Redis duy nhất vẫn buộc mọi request phải đi qua Load Balancer, đánh thức app server, giải mã JSON và tốn một vòng mạng nội bộ (VPC RTT) sang Redis. Xếp chồng ba tầng cache giải quyết ba bài toán khác nhau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng L0 · CDN Edge</span><span class="lz-t">GET công khai ngay gần người dùng (~12 ms)</span><span class="lz-d">Chặn các trang danh mục/khoá học công khai trước khi chúng chạm tới VPS hay Load Balancer. Route có đăng nhập hoặc cá nhân hoá bỏ qua L0.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng L1 · RAM App LRU</span><span class="lz-t">Khoá siêu nóng ngay trong tiến trình App (~0,2 ms tra cứu)</span><span class="lz-d">Bộ đệm LRU giới hạn kích thước nhỏ (vd 300 khoá &approx; 0,8 MB mỗi tiến trình Node) với TTL ngắn (5–15 giây). Che chắn cho Redis khỏi cơn bão hot key.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng L2 · Redis dùng chung</span><span class="lz-t">Tập dữ liệu nóng (working set) chung cả cụm (~2 ms RTT VPC)</span><span class="lz-d">Dùng chung giữa cả 4 app server: Node 1 nạp xong là Node 2, 3, 4 trúng ngay. Chứa hàng nghìn tới hàng triệu khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Gốc · DB / Replica</span><span class="lz-t">Đuôi lạnh và lượt trượt cache (~26 ms truy vấn)</span><span class="lz-d">Chỉ hứng phần lưu lượng trượt QUA CẢ BA TẦNG trên: <code>QPS_db = QPS_tong &times; (1 - H_tong)</code>.</span></div>
</div>

<h4>Hai phép tính phải bấm máy trên giấy trước khi chọn cấu hình</h4>
<ol>
  <li><strong>Tỉ lệ trượt nhân nối tiếp (Multiplicative miss rate):</strong> Nếu L0 chặn được <code>H_0</code> lưu lượng, L1 chặn được <code>H_1</code> phần lọt vào app, và L2 chặn được <code>H_2</code> phần lọt vào Redis, thì tỉ lệ cuối cùng chạm CSDL là <code>(1 - H_0) &times; (1 - H_1) &times; (1 - H_2)</code>. Có một điểm tinh tế khi cả ba tầng đều chạy LRU trên cùng dòng lưu lượng Zipf (phân bố lệch: ít khoá rất nóng, nhiều khoá ít hỏi): vì L0 và L1 đã "hớt" các khoá nóng nhất <em>trước</em> khi tới Redis, tỉ lệ trúng cục bộ của L2 trông sẽ thấp hơn khi chỉ có Redis — nhưng <strong>số lệnh/giây đánh vào Redis giảm mạnh</strong> trong khi CSDL vẫn được bảo vệ an toàn!</li>
  <li><strong>Định luật khuếch đại tỉ lệ trượt (Miss-rate amplification — sát thủ ẩn trên production):</strong> Luôn tính theo <strong>tỉ lệ trượt <code>(1 - H)</code></strong>, đừng bao giờ chỉ nhìn tỉ lệ trúng <code>H</code>! Khi hệ thống đang chạy ở <code>98%</code> hit rate (<code>2%</code> trượt) rồi tụt xuống <code>90%</code> hit rate (<code>10%</code> trượt), người mới hay nói "hit rate chỉ giảm 8% thôi mà". Sai hoàn toàn! Tải đập xuống PostgreSQL vừa nhảy từ <code>2%</code> lên <code>10%</code> — tức là <strong>NHÂN 5&times; tải vào CSDL chính</strong>. Còn nếu Redis khởi động lại bị rỗng (<code>0%</code> hit, <code>100%</code> trượt), tải vào CSDL lập tức <strong>NHÂN 50&times;</strong>.</li>
</ol>

<h4>Demo 1 — Mô phỏng LRU nhiều tầng (L0 + L1 + L2), khuếch đại tỉ lệ trượt và định cỡ RAM</h4>
<p>Chạy <code>chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</code> (thuần Node 22+, không cài gói ngoài, phân bố Zipf cố định <code>s = 1,05</code> trên 10.000 khoá, 45% lượt đọc công khai qua CDN, 4 app node, 15.000 request làm ấm + 60.000 request đo ở trạng thái ổn định). Lưu ý sự khác nhau giữa thời gian tra cứu nội bộ trong sơ đồ trên (<code>~0,2 ms</code> L1, <code>~2 ms</code> L2, <code>~26 ms</code> DB) với <strong>độ trễ đầu-cuối từ máy người dùng</strong> trong bảng dưới: L0 dừng ngay tại điểm biên CDN gần người dùng (<code>12 ms</code>), còn mọi request trượt L0 phải đi thêm <code>~35 ms</code> mạng WAN tới origin VPS cộng <code>~3–4 ms</code> xử lý HTTP/App trước khi cộng thời gian tra cứu — nên thành <code>38 ms</code> (L1), <code>41 ms</code> (L2) và <code>65 ms</code> (DB):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</span>
<span class="tok-comment">// Phan A: So sanh 4 kien truc (Thang DB, Chi L2 Redis, L0+L2, L0+L1+L2) duoi tai Zipf</span>
<span class="tok-comment">// Phan B: Bang khuech dai ty le truot tu 99% hit xuong 0% khoi dong nguoi</span>
<span class="tok-comment">// Phan C: Uoc luong RAM Working Set cho L1 moi node va L2 Redis</span>
<span class="tok-comment">// Doi gia dinh: PEAK_READ_RPS=3000 L1_SLOTS=500 L2_SLOTS=5000 node chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</span>

const PEAK_READ_RPS = Number(process.env.PEAK_READ_RPS ?? 2000);
const TOTAL_KEYS = Number(process.env.TOTAL_KEYS ?? 10000);
const PUBLIC_SHARE = Number(process.env.PUBLIC_SHARE ?? 0.45);
const L0_SLOTS = Number(process.env.L0_SLOTS ?? 1200);
const L1_SLOTS = Number(process.env.L1_SLOTS ?? 300);
const L2_SLOTS = Number(process.env.L2_SLOTS ?? 3500);
const PRIMARY_DB_SAFE_RPS = Number(process.env.PRIMARY_DB_SAFE_RPS ?? 400);

<span class="tok-comment">// Do tre dau-cuoi tham chieu (ms, tinh tu may nguoi dung VN -&gt; Edge VN / Origin SG)</span>
const LAT_L0_MS = 12.0;  <span class="tok-comment">// CDN edge PoP gan nguoi dung (0 tai len App/Redis/DB)</span>
const LAT_L1_MS = 38.0;  <span class="tok-comment">// Mang toi origin (35ms) + App doc RAM noi bo (~0.2ms + xu ly HTTP)</span>
const LAT_L2_MS = 41.0;  <span class="tok-comment">// Mang toi origin (35ms) + App goi Redis cung VPC (~2ms + xu ly HTTP)</span>
const LAT_DB_MS = 65.0;  <span class="tok-comment">// Mang toi origin (35ms) + truy van PostgreSQL Primary (~26ms + xu ly HTTP)</span>

<span class="tok-comment">// Thu tu tra cuu moi request: L0 CDN (neu cong khai) -&gt; L1 RAM node -&gt; L2 Redis chung -&gt; DB</span>
if (useL0 &amp;&amp; isPub &amp;&amp; l0.get(key)) {
  if (measure) l0Hits++;
  lat = LAT_L0_MS;
} else if (useL1 &amp;&amp; l1s[nodeIdx].get(key)) {
  if (measure) l1Hits++;
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_L1_MS;
} else if (useL2 &amp;&amp; l2.get(key)) {
  if (measure) { l2Hits++; redisOps++; }
  if (useL1) l1s[nodeIdx].set(key);
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_L2_MS;
} else {
  if (measure) { dbHits++; if (useL2) redisOps += 2; } <span class="tok-comment">// 1 lenh GET truot + 1 lenh SET nap lai</span>
  if (useL2) l2.set(key);
  if (useL1) l1s[nodeIdx].set(key);
  if (useL0 &amp;&amp; isPub) l0.set(key);
  lat = LAT_DB_MS;
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định nên máy bạn sẽ ra đúng con số này):</p>
<div class="out">=== DEMO 1: CACHE NHIEU TANG, TY LE TRUNG (HIT RATE) VA KICH THUOC RAM ===
Gia dinh: Peak doc=2000 req/s | 10000 khoa (Zipf s=1.05) | 45% cong khai qua CDN | 4 app node
Dung luong: L0 CDN=1200 | L1 RAM=300/node | L2 Redis=3500 | Tran doc an toan Primary DB=400 req/s
Do tre dau-cuoi tham chieu: L0=12ms | L1=38ms | L2=41ms | DB=65ms
Mau do: 15000 request lam am + 60000 request do o trang thai on dinh

--- PHAN A: SO SANH 4 KIEN TRUC CACHE ---
Kien truc                  |   L0% |   L1% |   L2% |  Hit% | App rps | Redis/s |  DB/s | Avg ms | DB
---------------------------+-------+-------+-------+-------+---------+---------+-------+--------+---------
1. Khong cache (thang DB)  |   0.0 |   0.0 |   0.0 |   0.0 |    2000 |       0 |  2000 |   65.0 | QUA TAI!
2. Chi L2 Redis            |   0.0 |   0.0 |  87.7 |  87.7 |    2000 |    2245 |   245 |   43.9 | AN TOAN
3. L0 CDN + L2 Redis       |  33.4 |   0.0 |  54.2 |  87.6 |    1332 |    1580 |   249 |   34.3 | AN TOAN
4. L0 + L1 (4 node) + L2   |  33.4 |  31.2 |  22.9 |  87.6 |    1332 |     956 |   249 |   33.4 | AN TOAN

--- PHAN B: HIEU UNG KHUECH DAI TY LE TRUOT (MISS-RATE AMPLIFICATION) ---
Baseline: Hit 98.0% -&gt; Miss 2.0% -&gt; DB nhan 40 req/s (Tran DB: 400 req/s)
Hit rate tong              |  Miss % |   DB QPS | So voi 98% | Trang thai Primary DB
---------------------------+---------+----------+------------+----------------------
99.0% (ly tuong)           |    1.0% |   20 rps |       0.5x | AN TOAN
98.0% (baseline)           |    2.0% |   40 rps |       1.0x | AN TOAN
95.0% (giam nhe)           |    5.0% |  100 rps |       2.5x | AN TOAN
90.0% (day khoa LRU)       |   10.0% |  200 rps |       5.0x | AN TOAN
80.0% (TTL qua ngan)       |   20.0% |  400 rps |      10.0x | CANH BAO (sat tran)
50.0% (lech working set)   |   50.0% | 1000 rps |      25.0x | SAP DB (vuot tran!)
0.0% (Redis restart!)      |  100.0% | 2000 rps |      50.0x | SAP DB (vuot tran!)

--- PHAN C: UOC LUONG RAM CHO WORKING SET (he so overhead 1.35x, du phong 1.5x) ---
L1 RAM moi app node (300 khoa x 2048 B): ~0.79 MB (qua nho so voi heap Node 512-1024 MB)
L2 Redis (3500 khoa x 2048 B): du lieu ~9.2 MB -&gt; khuyen nghi cap ~13.8 MB
Quy mo lon hon (100.000 khoa nong x 2048 B): khuyen nghi Redis ~396 MB (goi 512 MB - 1 GB du dung)

Ket luan so lieu:
- Chi dung L2 Redis ha DB tu 2000 xuong 245 rps, nhung App van ganh 2000 rps va Redis ganh 2245 ops/s.
- Them L0 CDN + L1 RAM noi bo (300 khoa/node) cat App xuong 1332 rps, cat Redis 57.4% (con 956 ops/s), ha do tre TB tu 65.0 ms xuong 33.4 ms.
- Giam hit rate tu 98% xuong 90% KHONG phai tang 8% tai DB — ma NHAN 5.0x tai DB; mat sach cache (0%) nhan 50.0x va danh sap Primary.</div>

<p><strong>Đối chiếu bảng Phần A với Công thức 1:</strong> Ở dòng #4, ba cột <code>L0% = 33,4</code>, <code>L1% = 31,2</code> và <code>L2% = 22,9</code> cộng lại ra <code>&approx; 87,6%</code> (chênh 0,1% do làm tròn 1 chữ số thập phân) vì đó là <em>tỉ trọng trên tổng 2.000 req/s toàn hệ</em> — <strong>đừng</strong> thay thẳng 3 số đó vào công thức nhân <code>(1 - H_0)(1 - H_1)(1 - H_2)</code>! Quy đổi sang <em>tỉ lệ trúng cục bộ có điều kiện</em> trên lượng request lọt tới từng tầng sẽ được <code>H_0 = 33,4%</code>, <code>H_1 = 31,2 / 66,6 &approx; 46,8%</code> (chưa làm tròn: <code>46,9%</code>), <code>H_2 = 22,9 / 35,4 &approx; 64,7%</code> (chưa làm tròn: <code>64,8%</code>) &rarr; <code>(1 - 0,334) &times; (1 - 0,469) &times; (1 - 0,648) &approx; 12,4%</code> trượt (<code>87,6%</code> trúng, khớp đúng <code>249 / 2.000 req/s</code> lọt xuống DB).</p>

<p>Đọc kỹ bốn bài học đắt giá ngay từ bảng số liệu trên:</p>
<ul>
  <li><strong>L0 + L1 RAM có tỉ lệ "lời trên chi phí" cực cao:</strong> So đối chiếu các dòng #2, #3 và #4, riêng <strong>L0 CDN cắt 29,6%</strong> tải Redis (2.245 &rarr; 1.580 lệnh/giây), rồi chỉ tốn vỏn vẹn <strong>0,79 MB</strong> RAM L1 trong mỗi tiến trình Node.js (300 khoá nóng) cắt tiếp <strong>39,5%</strong> phần còn lại (1.580 &rarr; 956 lệnh/giây) — tổng cộng hai tầng giảm tới <strong>57,4%</strong> lưu lượng đánh vào Redis! Một con Redis đơn có thể trụ hơn gấp đôi lưu lượng trước khi phải nghĩ tới Redis Cluster (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>) — cái giá phải trả là độ cũ tối đa 5–15 giây giữa 4 app node trừ khi bạn phát tin xoá khoá qua Redis Pub/Sub.</li>
  <li><strong>Soi kỹ cột DB/s: 245 rps (#2) so với 249 rps (#3/#4):</strong> Vì sao thêm L0 và L1 lại làm DB nhích lên 4 rps? Vì L0 và L1 đã chặn lượt hỏi khoá nóng <em>trước</em> khi tới L2 Redis, nên bộ đếm LRU của L2 không nhận được tín hiệu "vừa dùng gần đây" cho các khoá đó (hiệu ứng <strong>bóng khuất độ tươi — recency shadow effect</strong> kinh điển của cache nhiều tầng). Tổng tải DB vẫn thấp hơn 8&times; so với gọi thẳng, trong khi App giảm 33,4% và Redis giảm 57,4%.</li>
  <li><strong>Định cỡ RAM L2 Redis bằng công thức, không đoán mò:</strong> Lấy <code>soKhoaNong &times; kichThuocTrungBinh &times; 1,35</code> (phần tiêu tốn siêu dữ liệu/cấp phát của Redis) &times; <code>1,5</code> dự phòng. Ngay cả 100.000 khoá nóng 2 KB cũng chỉ cần ~396 MB (gói Redis 512 MB–1 GB là dư sức).</li>
  <li><strong>Vực thẳm khởi động nguội (Cold-start cliff) ở Phần B:</strong> Ở mức 98% hit rate, PostgreSQL Primary chạy nhàn ở 40 rps (10% trần 400 rps). Nếu ai đó lỡ gõ <code>FLUSHALL</code> hoặc Redis khởi động lại bị trống vào giờ cao điểm, tải DB lập tức vọt <strong>50&times;</strong> lên 2.000 rps và đánh sập PostgreSQL trước khi Redis kịp nạp lại.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vòng xoáy chết khi cache trống (Cold-cache death spiral) và dùng chung một Redis cho cả Cache lẫn Hàng đợi.</strong> Hai lỗi này làm sập production hằng tháng ở Giai đoạn 4: (1) chọn cấu hình Primary DB chỉ đủ chịu mức 98% hit rate mà không có phương án cắt tải khi Redis khởi động lại — gây cơn lũ 20&times;–50&times; đánh chết DB; và (2) trỏ cả cache lẫn hàng đợi BullMQ vào <em>cùng một</em> tiến trình Redis bật <code>maxmemory-policy allkeys-lru</code>. Khi cache phình to, Redis âm thầm đẩy mất các hash công việc và khoá của hàng đợi mà không báo một dòng lỗi nào (xem <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Redis — 6.2 Đẩy khoá cũ</a>). Luôn tách <strong>hai Redis riêng</strong>: một con làm cache dễ mất (<code>allkeys-lru</code>, không ghi đĩa) và một con bền vững cho hàng đợi/phiên (<code>noeviction</code> + AOF/replica).</p></div>

<h3>3. Read Replica ở mức hệ thống: trần ghi, độ trễ nhân bản và đọc-sau-ghi xuyên nhiều máy</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">API Design — 9.3 Đọc-sau-ghi với bản sao đọc</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL — 15.3 Nhân bản streaming</a>: bạn đã biết cách PostgreSQL gửi dòng WAL sang standby và cách một endpoint gắn header <strong>LSN (Log Sequence Number — vị trí byte trong nhật ký WAL)</strong>. Ở đây ta đứng ở góc nhìn <strong>kiến trúc toàn hệ thống</strong>: trần khuếch đại ghi (khi nào thêm replica trở nên vô ích), đánh đổi bất đồng bộ với đồng bộ, cách ly tải báo cáo, và định tuyến đọc-sau-ghi qua <em>N</em> app server không trạng thái.</p></div>

<p>Cache giải quyết cực tốt lượt đọc nóng lặp lại — nhưng còn những lượt đọc <em>không cache nổi</em> thì sao? Bảng lọc 20 tiêu chí kết hợp, lịch sử đặt phòng riêng của từng sinh viên, bảng điểm cho giảng viên và truy vấn báo cáo tháng có hit rate rất thấp. Đặt 1 đến 3 <strong>bản sao đọc (Read Replicas — streaming standby)</strong> sau PostgreSQL Primary giúp nhân sức mạnh đọc và tách hẳn các truy vấn báo cáo nặng sang một bản sao phân tích riêng (analytics replica) để chúng không phá sạch bộ đệm RAM của CSDL phục vụ người dùng.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Ghi</span><span class="lz-t">App ghi vào Primary PG</span><span class="lz-d"><code>INSERT/UPDATE</code> commit trên Primary, ghi thêm nhật ký WAL (Write-Ahead Log — nhật ký ghi trước) ở mốc <code>LSN = k</code>, rồi đánh dấu Redis <code>ryw:user:&lt;id&gt;</code> (có TTL) hoặc trả về <code>LSN = k</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Truyền WAL</span><span class="lz-t">Nhân bản bất đồng bộ sang Replica</span><span class="lz-d">Primary bơm luồng WAL qua TCP tới Replica 1, Replica 2 và Analytics Replica. Độ trễ nhân bản (replication lag) lúc bình thường là 10–80 ms; khi có lệnh ghi lô lớn hoặc truy vấn dài có thể vọt 1–10+ giây.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Định tuyến đọc</span><span class="lz-t">Bộ định tuyến không trạng thái chọn đích</span><span class="lz-d">Đọc sống còn (số dư ví, giữ ghế) &rarr; Primary. Người vừa ghi (còn trong cửa sổ RYW hoặc LSN &gt; LSN của replica) &rarr; chờ ngắn hoặc lùi về Primary. Mọi người còn lại &rarr; Read Replica.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Canh độ trễ</span><span class="lz-t">Giám sát <code>pg_wal_lsn_diff</code></span><span class="lz-d">Bộ kiểm sức khoẻ theo dõi số byte trễ và số giây phát lại. Nếu một replica tụt quá ngưỡng, rút dần nó khỏi bể đọc — tuyệt đối không dồn 100% lượt đọc công khai về Primary!</span></div>
</div>

<h4>Bất đồng bộ (Async) vs Bán đồng bộ (Semi-Sync) vs Đồng bộ toàn phần (Sync)</h4>
<table>
  <thead>
    <tr>
      <th>Chế độ nhân bản</th>
      <th>Khi nào Primary xác nhận <code>COMMIT</code></th>
      <th>Độ trễ ghi và tính sẵn sàng</th>
      <th>Mất dữ liệu (RPO) nếu Primary chết đột ngột</th>
      <th>Dùng ở đâu trong Giai đoạn 4</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bất đồng bộ (Async — mặc định)</strong></td>
      <td>Ngay khi Primary ghi WAL xuống đĩa của chính nó xong</td>
      <td>Ghi nhanh nhất; Primary vẫn chạy 100% kể cả khi toàn bộ replica chết</td>
      <td>Một cửa sổ nhỏ (vài ms tới vài giây WAL chưa kịp truyền)</td>
      <td>Tiêu chuẩn cho Read Replicas phục vụ danh mục, bảng tin, thống kê và báo cáo.</td>
    </tr>
    <tr>
      <td><strong>Bán đồng bộ (Semi-Sync: 1 standby đồng bộ + N async)</strong></td>
      <td>Sau khi Primary + <em>ít nhất một</em> standby ghi WAL xuống đĩa nhờ <code>synchronous_standby_names = 'ANY 1 (s1, s2)'</code> đi kèm <code>synchronous_commit = on</code> (lưu ý: riêng <code>synchronous_commit = on</code> vốn đã là mặc định ở chế độ async; muốn đọc trên standby thấy ngay không trễ phát lại thì cần <code>remote_apply</code>)</td>
      <td>Cộng thêm 1 vòng mạng trong vùng (~1–3 ms) mỗi lần commit; nhờ <code>ANY 1</code> với &ge; 2 ứng viên (<code>s1, s2</code>) nên 1 standby treo <strong>không</strong> làm đóng băng lệnh ghi</td>
      <td>Gần như bằng 0 (RPO &approx; 0) khi chuyển sang standby đồng bộ</td>
      <td>Cặp dự phòng Multi-AZ cho hệ thống ví/đặt chỗ, ghép thêm các replica async riêng để mở rộng đọc.</td>
    </tr>
    <tr>
      <td><strong>Đồng bộ toàn phần (Full Sync — mọi replica)</strong></td>
      <td>Chỉ khi <em>TẤT CẢ</em> replica đã áp dụng commit xong</td>
      <td>Độ trễ tệ nhất + tính sẵn sàng rất kém (chỉ 1 replica chậm là đóng băng mọi lệnh ghi toàn hệ)</td>
      <td>0</td>
      <td>Hầu như không bao giờ dùng cho cụm mở rộng đọc web.</td>
    </tr>
  </tbody>
</table>

<h4>Trần ẩn của Read Replica: khuếch đại ghi (Write Amplification)</h4>
<p>Mọi Read Replica đều buộc phải phát lại <strong>100% luồng WAL ghi</strong> từ Primary. Nếu tải hệ thống là 95% đọc và 5% ghi, thêm 3 replica giúp tăng gần gấp 3 năng lực đọc. Nhưng nếu tỉ lệ ghi leo lên 35%–50% (thu thập cảm biến IoT, tin nhắn chat, lưu tiến độ liên tục), hai bức tường sập xuống cùng lúc: bản thân Primary vỡ trần ghi của một máy đơn, VÀ mỗi replica đốt 60%–90% IOPS chỉ để phát lại WAL — không còn chỗ cho lượt đọc, khiến độ trễ nhân bản phình không phanh. Đó chính là ranh giới toán học nơi Giai đoạn 4 kết thúc và <strong>Phân mảnh — Sharding (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>)</strong> bắt đầu.</p>

<h4>Demo 2 — Trần tỉ lệ ghi và mô phỏng Primary + Async WAL Replica chạy thật trên <code>node:sqlite</code></h4>
<p>Chạy <code>chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</code> (Node 22.13+ chạy <code>node:sqlite</code> trực tiếp không cần cờ; Node 22.5–22.12 thêm <code>--experimental-sqlite</code>). Phần A tính trần khuếch đại ghi trên 1 Primary + 3 Replica từ 5% tới 50% ghi. Phần B dựng <strong>hai tệp SQLite thật</strong> (<code>primary.db</code> và <code>replica.db</code>) nối qua hàng đợi WAL bất đồng bộ với độ trễ bình thường 35–80 ms cộng một đợt nghẽn lag ~1.200 ms (từ thao tác 400..650), rồi chạy lại 1.000 thao tác hỗn hợp qua 3 chính sách định tuyến xuyên nhiều máy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</span>
<span class="tok-comment">// Phan A: Tran ty le ghi tren 1 Primary + 3 Read Replica</span>
<span class="tok-comment">// Phan B: Primary + Async WAL Replica that bang node:sqlite so sanh 3 chinh sach dinh tuyen</span>
<span class="tok-comment">// Doi gia dinh: TOTAL_RPS=1600 STICKY_TTL_MS=1500 WAIT_BUDGET_MS=50 node chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</span>

import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Moi lenh ghi: commit vao primary.db, tang LSN, xep WAL cho ap dung len replica.db</span>
primaryLsn++;
pUpsert.run(op.sid, newProgress, primaryLsn);
const applyAtMs = Math.max(prevApply, op.nowMs + op.lagMs);
walQueue.push({ lsn: primaryLsn, sid: op.sid, progress: newProgress, applyAtMs });
stickyUntil.set(op.sid, op.nowMs + STICKY_TTL_MS); <span class="tok-comment">// mo phong Redis SET ryw:user:&lt;id&gt; 1 PX 600</span>
userWatermark.set(op.sid, primaryLsn);             <span class="tok-comment">// moc LSN luu trong phien/token</span>

<span class="tok-comment">// Khi chinh sinh vien vua luu bam tai lai (can RYW): so sanh Mu vs Sticky TTL vs LSN Watermark</span>
if (op.isSelfRefresh &amp;&amp; mode === 'lsn') {
  const wantLsn = userWatermark.get(op.sid) ?? 0;
  if (wantLsn &gt; replicaLsn) {
    const remain = entry ? Math.max(0, entry.applyAtMs - op.nowMs) : 0;
    if (remain &lt;= WAIT_BUDGET_MS) { flushWalUpTo(op.nowMs + remain); target = 'replica'; }
    else { target = 'primary'; } <span class="tok-comment">// lag vuot ngan sach 150ms -&gt; lui an toan ve Primary</span>
  }
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian thực thi SQLite sẽ khác nhẹ theo phần cứng máy bạn):</p>
<div class="out">=== DEMO 2: TRAN GHI CUA READ REPLICA &amp; DINH TUYEN DOC-SAU-GHI (NODE:SQLITE THAT) ===

--- PHAN A: VI SAO THEM READ REPLICA KHONG GIAI QUYET DUOC TAI GHI CAO ---
Gia dinh: Tong tai=1200 req/s | 1 Primary + 3 Replica | Suc moi may=1000 don vi/s (Doc=1, Ghi Primary=3, Replay WAL/Replica=1.5)
Ty le Ghi:Doc  | Write rps | Read rps |  Primary ghi |  WAL/Replica |  Doc duoc/Cum | Ket qua
---------------+-----------+----------+--------------+--------------+---------------+----------------------
5% : 95%       |        60 |     1140 |     180/1000 |      90/1000 |      2730 rps | DU SUC
15% : 85%      |       180 |     1020 |     540/1000 |     270/1000 |      2190 rps | DU SUC
25% : 75%      |       300 |      900 |     900/1000 |     450/1000 |      1650 rps | DU SUC
35% : 65%      |       420 |      780 |    1260/1000 |     630/1000 |      1110 rps | PRIMARY VO TRAN GHI!
50% : 50%      |       600 |      600 |    1800/1000 |     900/1000 |       300 rps | PRIMARY VO TRAN GHI!

--- PHAN B: SO SANH 3 CHINH SACH DINH TUYEN TREN PRIMARY + REPLICA SQLITE THAT ---
Workload: 1000 thao tac (35% luot doc la tu tai lai RYW, 65% nguoi khac doc) | Lag thuong 35-80ms, dot nghen ~1200ms
Tham so: Sticky TTL=600 ms | LSN wait budget=150 ms
Chinh sach dinh tuyen          | Replica% | Primary% |  Loi RYW | Khac cu |  Cho TB | Thoi gian
-------------------------------+----------+----------+----------+---------+---------+----------
1. Mu (tat ca doc -&gt; Replica)  |   100.0% |     0.0% |   97/305 |      25 |   0.0ms | 140.6 ms
2. Sticky Redis (TTL 600ms)    |    78.0% |    22.0% |   28/305 |      25 |   0.0ms | 131.1 ms
3. LSN Watermark (cho 150ms)   |    89.0% |    11.0% |    0/305 |      24 |  17.1ms | 151.3 ms

Ket luan so lieu:
- Khi ty le ghi dat 35% (420 write/s), chi rieng Primary da vuot tran ghi (1260/1000) -&gt; them bao nhieu Read Replica cung vo ich, phai chia manh (Bai 2.5).
- Dinh tuyen mu sang Replica gay 97/305 loi RYW (sinh vien vua luu xong bam F5 thay du lieu cu).
- Sticky Window (600 ms) giu 78.0% luot doc tren Replica, ha loi RYW xuong 28 (chi lot khi dot lag ~1200 ms vuot qua TTL 600 ms).
- LSN Watermark dat 0/305 loi RYW ngay ca trong dot lag ~1200 ms va van giu 89.0% luot doc tren Replica.</div>

<p>Hãy đặt Chính sách 2 và Chính sách 3 cạnh nhau — đây là đánh đổi kinh điển khi vận hành thật:</p>
<ul>
  <li><strong>Chính sách 2 — Cửa sổ ghim xuyên máy trên Redis (Sticky Window <code>SET ryw:user:&lt;id&gt; 1 PX 600</code>):</strong> Cực dễ gắn vào middleware của Express/NestJS/Spring Boot và chạy đúng trên cả 4 app server không trạng thái. Lúc lag bình thường 35–80 ms, nó đảm bảo Đọc-sau-ghi (Read-Your-Writes — RYW) với 0 ms chờ. <strong>Điểm yếu:</strong> TTL cố định bị "mù" trước độ trễ thật! Đặt TTL quá ngắn (600 ms) thì gặp đợt lag 1.200 ms vẫn lọt <strong>28/305</strong> lượt đọc cũ; còn kéo TTL lên 5.000 ms cho chắc ăn thì ngày thường lại đẩy oan nửa số lượt đọc về Primary.</li>
  <li><strong>Chính sách 3 — Mốc vị trí WAL (LSN Watermark):</strong> Lưu chính xác vị trí WAL của Primary (<code>pg_current_wal_lsn()</code>) sau mỗi lệnh ghi. Vì nó đối chiếu tiến độ <em>thật</em> của replica (<code>pg_last_wal_replay_lsn() &gt;= watermark</code>), nó đạt <strong>0/305 lỗi RYW</strong> ngay cả giữa đợt lag 1.200 ms mà vẫn giải phóng được <strong>89,0% lượt đọc sang Replica</strong> (tốt hơn cả mức 78,0% của Sticky!), chỉ đổi lấy thời gian chờ trung bình <strong>17,1 ms</strong>.</li>
</ul>

<p>Trong dự án Node.js + <code>pg</code> / Prisma thật, bạn lắp bộ định tuyến Sticky xuyên máy bằng hai pool kết nối (đoạn này chỉ minh hoạ — không chạy trong bài vì môi trường soạn không mở daemon PostgreSQL/Redis thật; hành vi định tuyến tương đương đã chạy thật trên <code>node:sqlite</code> ở Demo 2 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoa bo dinh tuyen Read-Your-Writes xuyen nhieu app node (khong chay trong sandbox)</span>
import { Pool } from 'pg';
import Redis from 'ioredis';

const primaryPool = new Pool({ connectionString: process.env.PG_PRIMARY_PGBOUNCER_URL, max: 12 });
const replicaPool = new Pool({ connectionString: process.env.PG_REPLICA_PGBOUNCER_URL, max: 18 });
const stateRedis  = new Redis(process.env.REDIS_STATE_URL!); <span class="tok-comment">// tach rieng khoi Redis cache!</span>

export async function markUserWrote(userId: string, ttlMs = 2000): Promise&lt;void&gt; {
  await stateRedis.set('ryw:user:' + userId, '1', 'PX', ttlMs);
}

export async function pickReadPool(userId: string | null, opts: { critical?: boolean } = {}): Promise&lt;Pool&gt; {
  if (opts.critical) return primaryPool; <span class="tok-comment">// so du vi, giu phong lab, thu hoi phien -&gt; LUON Primary</span>
  if (userId &amp;&amp; (await stateRedis.exists('ryw:user:' + userId)) === 1) {
    return primaryPool; <span class="tok-comment">// nguoi vua ghi thay dung du lieu cua minh du roi vao bat ky app node nao</span>
  }
  return replicaPool;   <span class="tok-comment">// danh muc, bang dieu khien, duyet noi dung -&gt; Read Replica</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cú giẫm đạp khi chuyển dự phòng bản sao (Replica failover stampede).</strong> Rất nhiều đội viết một cầu dao ngây thơ: "nếu replica lag &gt; 2 giây, chuyển TẤT CẢ lượt đọc về Primary". Hãy nghĩ xem điều gì xảy ra tiếp theo: Primary đang bận sẵn (nên WAL mới bị trễ!), bỗng nhiên bạn ném thêm 1.000+ req/s lượt đọc công khai từ các replica lên đầu Primary. Primary chạm 100% CPU, tốc độ ghi càng chậm, lag càng phình to, và toàn bộ website sập theo dây chuyền. Khi replica tụt lag: chỉ chuyển lượt đọc <em>cần RYW hoặc sống còn</em> về Primary; lượt đọc công khai thì phục vụ từ cache/hơi cũ hoặc cắt giảm truy vấn báo cáo trước.</p></div>

<h3>4. Đẩy việc chậm ra hàng đợi: san phẳng đỉnh tải, Định luật Little và áp suất ngược</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design — 10.2 Hàng đợi và worker</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — 13.1 Request không phải chỗ làm việc nặng</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">13.2 BullMQ cơ bản</a>: bạn đã biết BullMQ lưu job trong Redis thế nào, cách giữ khoá <code>lockDuration</code>, thử lại với backoff và tắt êm khi nhận <code>SIGTERM</code>. Ở đây ta tập trung vào <strong>toán kiến trúc Giai đoạn 4: san phẳng đỉnh tải, tách làn ưu tiên chống chặn đầu hàng, và backpressure</strong>.</p></div>

<p>Phần so sánh sâu BullMQ vs Kafka vs Redis Streams sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a> (và bạn sẽ học sâu thêm ở khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> khi khoá mở đầy đủ). Nhớ lại <strong>Định luật Little</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>: <code>L = &lambda; &times; W</code>. Nếu một endpoint gọi máy chủ gửi mail SMTP, kết xuất chứng chỉ PDF hoặc chạy lời gọi AI mất <code>W = 5 giây</code>, thì chỉ cần tải nhẹ <code>&lambda; = 30 req/s</code> là đã có <code>L = 150</code> khe xử lý bị ghim cứng đồng thời — làm cạn bể kết nối DB, RAM của Node và ổ cắm của Load Balancer.</p>

<div class="note-ct"><p><strong>Ràng buộc thật trên cuongthai.com:</strong> Cloudflare tự cắt mọi HTTP request kéo dài quá khoảng <strong>100–125 giây</strong> bằng lỗi <code>524 A Timeout Occurred</code>. Mọi việc AI chạy lâu (tự sinh bản tin sáng, xử lý tài liệu lớn, chấm bài hàng loạt) <em>không thể</em> nằm trong một HTTP request đồng bộ — bắt buộc phải truyền dòng (stream) hoặc đẩy ra hàng đợi chạy nền. Ngoài ra, chốt chi phí AI hằng ngày của cuongthai.com chia hai mức: <strong>mức mềm</strong> cắt việc chạy nền trước để giữ người dùng tương tác trực tiếp vẫn dùng được, còn <strong>mức cứng</strong> mới cắt toàn bộ — và các tác vụ AI chạy nền <strong>mặc định TẮT</strong> để tránh quên biến môi trường làm đốt tiền âm thầm.</p></div>

<h4>Ba quy tắc thiết kế hệ thống cho hàng đợi ở Giai đoạn 4</h4>
<ol>
  <li><strong>San phẳng đỉnh tải bằng hàng đợi (Queue-based Load Leveling):</strong> Giả sử LabFlow bình thường chỉ có <code>6 việc/giây</code>, nhưng trước hạn nộp báo cáo lab thứ Sáu có ~780 sinh viên bấm "Xuất báo cáo PDF" trong 15 giây (<code>52 Bulk PDF/giây</code> cộng <code>8 OTP/giây</code> = đỉnh <code>60 việc/giây</code>). Mua máy chủ DB và bộ kết xuất PDF đủ gánh 60 việc/giây sẽ lãng phí 90% tiền phần cứng suốt 23 giờ còn lại. Thay vào đó, chọn cụm worker xử lý <code>&mu; = 15 việc/giây</code> (vượt thoải mái mức trung bình <code>6 việc/giây</code>, thấp hơn đỉnh <code>60 việc/giây</code>): hàng đợi hút gọn cú sốc 15 giây trong <code>~6 ms</code> mỗi lệnh HTTP <code>202 Accepted</code> (tích tụ tối đa ~650 việc) rồi rút cạn êm ái trong ~45 giây mà không rớt một request nào! (Cảnh báo: nếu tốc độ đến <em>kéo dài</em> <code>&lambda;_tb &gt; &mu;</code>, hàng đợi không cứu nổi — độ sâu hàng đợi phình vô tận tới khi tràn RAM Redis.)</li>
  <li><strong>Tách làn ưu tiên (Chống chặn đầu hàng — Head-of-Line Blocking):</strong> Đừng bao giờ trộn việc <strong>nhạy độ trễ</strong> (email mã OTP, đặt lại mật khẩu, biên lai thanh toán) vào cùng một hàng đợi FIFO (vào trước ra trước) với việc <strong>lô nặng/chậm</strong> (xuất 800 PDF, gửi bản tin cho 10.000 người, chuyển mã video — xem <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>). Nếu trộn chung, chỉ một đợt xuất báo cáo là mã OTP của sinh viên bị nhốt sau 600 phiếu PDF suốt 40 giây — thậm chí 40 phút!</li>
  <li><strong>Áp suất ngược (Backpressure) &amp; Hàng đợi thư chết (Dead-Letter Queue — DLQ):</strong> Đặt trần độ sâu rõ ràng cho làn việc nặng (vd tối đa 500 việc đang chờ). Vượt trần đó thì trả ngay <code>429 Too Many Requests</code> kèm <code>Retry-After</code> thay vì để RAM Redis nổ tung làm chết cả bộ điều phối. Mọi việc thất bại quá số lần <code>maxAttempts</code> phải chuyển vào <strong>DLQ</strong> kèm cảnh báo — tuyệt đối không thử lại vô hạn!</li>
</ol>

<h4>Cấu hình tách đôi hai Redis: Cache vs Hàng đợi (minh hoạ production)</h4>
<p>Trên production Giai đoạn 4, tách biệt hai máy chủ Redis ngay từ tệp cấu hình (cấu hình minh hoạ — không chạy trong sandbox; áp dụng tương đương cho Redis managed hoặc Docker Compose tự vận hành):</p>

<pre><code class="language-text"><span class="tok-comment"># redis-cache.conf — L2 cache de mat: duoc phep day khoa cu, khong ton I/O dia</span>
maxmemory 512mb
maxmemory-policy allkeys-lru
save ""
appendonly no

<span class="tok-comment"># redis-queue.conf — hang doi BullMQ + co RYW/phien: CAM day khoa, ghi ben xuong dia</span>
maxmemory 512mb
maxmemory-policy noeviction
appendonly yes
appendfsync everysec</code></pre>

<h3>5. Cái giá thật sự của Giai đoạn 4: Nhất quán cuối cùng (Eventual Consistency)</h3>

<p>Lùi lại một bước và nhìn cả ba vũ khí bạn vừa thêm ở Giai đoạn 4 — <strong>Cache</strong>, <strong>Read Replicas</strong> và <strong>Hàng đợi</strong>. Trông như ba công nghệ khác nhau, nhưng cả ba đều thực hiện <strong>cùng một cuộc đánh đổi kiến trúc</strong>: đổi lấy tốc độ, sức chịu tải và chi phí thấp bằng cách tạo ra một <strong>khoảng hở thời gian</strong> giữa lúc "Primary đã ghi nhận" và lúc "mọi thành phần đều thấy sự thật mới". Khoảng hở đó chính là <strong>Nhất quán cuối cùng (Eventual Consistency)</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa sổ 1 · Cache TTL / Xoá khoá</span><span class="lz-t">Vài giây tới vài phút</span><span class="lz-d">L0 CDN, L1 RAM hoặc L2 Redis vẫn trả JSON cũ sau khi Primary đã sửa, cho tới khi hết TTL hoặc lệnh xoá khoá kịp lan tới mọi node.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa sổ 2 · Độ trễ nhân bản (Lag)</span><span class="lz-t">10 ms tới vài giây</span><span class="lz-d">Primary đã commit WAL tại <code>LSN = k</code>, nhưng Read Replica mới áp dụng tới <code>LSN = k - 50</code>. Đọc-sau-ghi bị vỡ nếu thiếu định tuyến Sticky/LSN.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa sổ 3 · Độ trễ hàng đợi nền</span><span class="lz-t">100 ms tới vài phút</span><span class="lz-d">API đã trả <code>202 Accepted</code>, nhưng worker chưa kịp gửi email biên lai, chưa cập nhật chỉ mục tìm kiếm hoặc bảng hiển thị đọc.</span></div>
</div>

<h4>Bốn lỗi nhất quán cuối cùng hay cắn nhất ở Giai đoạn 4</h4>
<table>
  <thead>
    <tr>
      <th>Hiện tượng / Lỗi</th>
      <th>Xảy ra thế nào trên production</th>
      <th>Liên tưởng đời thường</th>
      <th>Cách chặn đã kiểm chứng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Đọc-sau-ghi biến mất</strong></td>
      <td>Người dùng sửa hồ sơ hoặc nộp bài &rarr; trình duyệt tải lại &rarr; rơi vào Read Replica hoặc cache cũ &rarr; dữ liệu cũ hiện ra lại.</td>
      <td>Đổi địa chỉ ở Quầy A, 5 giây sau đi sang Quầy B hỏi thì Quầy B vẫn mở cuốn sổ sao chép hôm qua.</td>
      <td>Trả luôn bản ghi mới trong body lệnh ghi; dùng cờ Redis RYW ngắn hạn hoặc LSN watermark; xoá khoá L2 ngay khi ghi.</td>
    </tr>
    <tr>
      <td><strong>2. Đua ghi DB vs nạp Cache (Cache-DB race)</strong></td>
      <td>Request A trượt cache và đọc bản cũ <code>v1</code> từ DB rồi bị khựng; Request B cập nhật DB lên <code>v2</code> và xoá cache; Request A tỉnh dậy ghi ngược bản cũ <code>v1</code> vào cache tới tận khi hết TTL!</td>
      <td>Phục vụ A chép giá cũ từ bảng đen rồi đứng nói chuyện; Quản lý sửa giá mới và lau bảng quầy; Phục vụ A đi ra ghi lại giá cũ lên quầy.</td>
      <td>TTL ngắn (giới hạn độ cũ), khoá kèm số phiên bản / Lua so sánh phiên bản trước khi ghi, hoặc vô hiệu hoá theo sự kiện qua <strong>CDC (Change Data Capture — bắt luồng thay đổi trực tiếp từ nhật ký WAL)</strong> hoặc Outbox — xem <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis — 6.4 Nhất quán</a>.</td>
    </tr>
    <tr>
      <td><strong>3. Lệch ghi kép (Dual-write drift — mất sự kiện)</strong></td>
      <td>App chạy <code>UPDATE orders SET status='PAID'</code>, commit DB xong rồi chết (OOM/SIGKILL) đúng 1 ms trước khi gọi <code>queue.add()</code>. Đơn đã thu tiền trong DB, nhưng không một job nào chạy!</td>
      <td>Thu ngân nhận tiền, ghi sổ cái xong thì ngất xỉu trước khi kịp ghim phiếu lên thanh treo cho bếp.</td>
      <td><strong>Transactional Outbox (hộp thư đi cùng giao dịch)</strong>: ghi bảng nghiệp vụ + dòng <code>outbox_events</code> trong <em>cùng một</em> giao dịch ACID; Relay quét/đẩy sang hàng đợi.</td>
    </tr>
    <tr>
      <td><strong>4. Tin nhắn gửi trùng &amp; đến sai thứ tự</strong></td>
      <td>Worker chết trước khi báo xong &rarr; hàng đợi phát lại cùng một tin lần 2 (at-least-once), HOẶC tin cũ <code>v1=PENDING</code> đi chậm đến <em>sau</em> <code>v2=PAID</code> rồi ghi đè lùi trạng thái!</td>
      <td>Hai bản sao của tờ ghi chú cũ đến sau bản sửa cuối cùng; cứ thấy tờ nào tới sau là dán đè lên thì xoá mất đơn chốt.</td>
      <td><strong>Consumer bất biến khi lặp (Idempotent)</strong> (bảng <code>processed_events</code> khoá duy nhất, xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js — 13.3 Idempotency</a>) + <strong>chốt phiên bản tăng dần</strong> (<code>WHERE version &lt; excluded.version</code>).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Hàng đợi san tải phân làn + Chạy thật <code>node:sqlite</code>: Lỗi Dual-Write vs Transactional Outbox</h4>
<p>Chạy <code>chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</code>. Phần A mô phỏng 120 giây có đỉnh cao điểm 15 giây (<code>8 OTP/s + 52 Bulk PDF/s</code>) vào 12 khe worker (<code>~15 bulk/s</code>), so sánh HTTP đồng bộ vs 1 hàng đợi FIFO chung vs 2 làn ưu tiên + Backpressure trần 500. Phần B chạy trên <strong>tệp <code>node:sqlite</code> thật</strong> so sánh ghi kép ngây thơ (5 lần app chết giữa commit DB và <code>queue.add()</code>) với <strong>Transactional Outbox + Relay + Consumer Idempotent &amp; kiểm phiên bản</strong> dưới 10 gói tin gửi trùng và 4 gói tin cũ đến sai thứ tự:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</span>
<span class="tok-comment">// Phan A: HTTP dong bo vs 1 hang doi FIFO chung vs 2 lan uu tien + Backpressure (cap 500)</span>
<span class="tok-comment">// Phan B: Dual-Write ngay tho vs Transactional Outbox + Idempotent/Monotonic Consumer (node:sqlite that)</span>
<span class="tok-comment">// Doi gia dinh: WORKER_SLOTS=18 BULK_CAP=300 node chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</span>

<span class="tok-comment">// Ghi Outbox nguyen tu: sua nghiep vu + ghi dong su kien trong CUNG MOT giao dich</span>
db.exec('BEGIN IMMEDIATE');
insOrder.run(id, 'PAID', 2);
insOutbox.run('ev_outbox_' + i, id, 'PAID', 2);
db.exec('COMMIT'); <span class="tok-comment">// Du app chet 1 ms sau do, Relay van phat hien va gui ev_outbox_i!</span>

<span class="tok-comment">// La chan Consumer: cap nhat bang dich + ghi processed_events PHAI nam trong CUNG MOT giao dich ACID!</span>
db.exec('BEGIN IMMEDIATE');
if (checkProcessed.get(msg.event_id)) {
  idempotentSkipped++;
  db.exec('COMMIT');
  continue;
}
const cur = getProj.get(msg.order_id);
if (cur &amp;&amp; cur.version &gt;= msg.version) {
  staleVersionSkipped++;
  markProcessed.run(msg.event_id);
  db.exec('COMMIT');
  continue;
}
upsertProj.run(msg.order_id, msg.status, msg.version);
markProcessed.run(msg.event_id);
db.exec('COMMIT');</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian SQLite thay đổi nhẹ tuỳ phần cứng):</p>
<div class="out">=== DEMO 3: SAN PHANG DINH TAI BANG HANG DOI &amp; TRANSACTIONAL OUTBOX (SQLITE THAT) ===

--- PHAN A: MO PHONG DOT CAO DIEM 15 GIAY (OTP + BULK PDF, 120 GIAY) ---
Tong su kien: 1530 (OTP + Bulk) | Dinh 15s: 8 OTP/s + 52 Bulk/s | Worker: 12 slot (~15.0 bulk/s) | HTTP timeout=3000ms
Kien truc                      | HTTP OK | 504 Fail | 429 Shed |  Max Q |  API p99 | OTP xong p99
-------------------------------+---------+----------+----------+--------+----------+-------------
1. Dong bo HTTP (khong queue)  |     684 |      846 |        0 |      0 |  3000 ms |      3000 ms
2. 1 hang doi FIFO chung       |    1530 |        0 |        0 |    651 |     6 ms |     38903 ms
3. 2 lan uu tien (cap 500)     |    1440 |        0 |       90 |    506 |     6 ms |       696 ms

--- PHAN B: LOI DUAL-WRITE VS TRANSACTIONAL OUTBOX (CHAY THAT NODE:SQLITE) ---
Kich ban 1 (Dual-Write ngay tho, 5 lan crash giua DB va Queue):
  DB da ghi PAID=50 | Queue nhan duoc=45 | SU KIEN BI MAT=5 (lech vinh vien!)
Kich ban 2 (Transactional Outbox + Relay + Idempotent/Monotonic Consumer, 88.5 ms):
  App crash sau COMMIT=5 | Relay phat hien=50/50 | Tong goi tin den Consumer=64
  Ap dung thanh cong=50 | Bo qua trung (IDEMPOTENT_SKIP)=10 | Chan cu sai thu tu (STALE_VERSION_SKIP)=4
  Ket qua cuoi tren read_projection: PAID (version=2)=50/50 (0 mat su kien, 0 ghi de cu!)

Ket luan so lieu:
- Khong hang doi: 846 request chet timeout 504; 1 hang doi FIFO chung het 504 nhung OTP bi chan sau Bulk (p99=38903 ms).
- Tach 2 lan uu tien + Backpressure (cap 500): OTP xong p99=696 ms, cat 90 Bulk du bang 429 thay vi tran RAM Redis.
- Transactional Outbox + Idempotency + Version Guard xoa sach ca 3 loi nhat quan cuoi cung: mat su kien (5 -&gt; 0), gui trung (10 bi chan), va tin cu den sau (4 bi chan).</div>

<p>Nhìn những con số biết nói đó: HTTP đồng bộ gãy tới <strong>846 lỗi timeout 504</strong> (chính mã OTP cũng chạm trần timeout <code>3.000 ms</code> vì các việc xuất PDF đã vào khe vẫn giữ chặt worker). Nhét mọi thứ vào một hàng đợi FIFO chung xoá sạch <strong>846 lỗi timeout 504</strong>, nhưng lại âm thầm làm hỏng trải nghiệm vì nhốt mã OTP đặt lại mật khẩu sau đống xuất PDF suốt <strong>38,9 giây p99</strong>! Tách 2 làn ưu tiên cắt độ trễ hoàn tất OTP xuống <strong>55,9&times;</strong> còn <strong>696 ms</strong>, còn Backpressure cắt gọn 90 việc nặng dư thừa bằng mã <code>429</code> thay vì để tràn RAM Redis. Ở Phần B, hãy chú ý Consumer bọc cả cập nhật bảng đích lẫn chèn vào <code>processed_events</code> trong cùng một giao dịch <code>BEGIN IMMEDIATE ... COMMIT</code> (nhờ đó nếu worker sập giữa hai lệnh này, gói tin phát lại sẽ không bao giờ nhân đôi tác dụng với các tác vụ cộng tiền/điểm), kéo số sự kiện bị mất từ <code>5 &rarr; 0</code> đồng thời vô hiệu hoá gọn cả 10 gói gửi trùng lẫn 4 gói cũ đến sai thứ tự.</p>

<p>Trên PostgreSQL thật, nhiều tiến trình Relay có thể cùng quét bảng outbox song song mà không tranh nhau cùng một dòng nhờ <code>FOR UPDATE SKIP LOCKED</code> — và tối quan trọng là <strong>không bao giờ</strong> ghi <code>published_at = now()</code> trước khi broker hàng đợi xác nhận đã nhận (làm vậy ngoài giao dịch sẽ tái phạm đúng lỗi Dual-Write nếu Relay sập ngay trước <code>queue.add()</code>!). Hãy bọc bước khoá lấy lô &rarr; đẩy sang broker &rarr; đánh dấu <code>published_at</code> trong cùng một giao dịch rõ ràng (bên dưới), hoặc dùng cột thuê chỗ ngắn hạn (<code>locked_until = now() + interval '30 seconds'</code>) khi lấy lô rồi chỉ cập nhật <code>published_at = now()</code> sau khi broker xác nhận (câu SQL PostgreSQL minh hoạ — không chạy trên SQLite vì SQLite không hỗ trợ khoá dòng <code>SKIP LOCKED</code>; logic outbox nguyên tử tương đương đã chạy thật ở Demo 3 Phần B phía trên; xem thêm <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — 12.5 Outbox và hàng đợi thông báo</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoa luong PostgreSQL Transactional Outbox Relay (khong chay trong sandbox)</span>
<span class="tok-comment">-- Buoc 1: Mo giao dich va khoa toi da 50 dong chua phat ma khong chan Relay khac</span>
<span class="tok-keyword">BEGIN</span>;

<span class="tok-keyword">SELECT</span> event_id, aggregate_id, event_type, payload, version
<span class="tok-keyword">FROM</span> outbox_events
<span class="tok-keyword">WHERE</span> published_at <span class="tok-keyword">IS NULL</span>
<span class="tok-keyword">ORDER BY</span> created_at
<span class="tok-keyword">LIMIT</span> 50
<span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>;

<span class="tok-comment">-- Buoc 2 (trong ma app Relay): day lo vua lay sang Redis/BullMQ va cho broker xac nhan.</span>
<span class="tok-comment">-- Neu day loi hoac Relay sap tai day -&gt; ROLLBACK tra lai khoa dong, 0 su kien bi mat!</span>
<span class="tok-comment">-- (Neu broker cham, dung cot thue cho locked_until = now() + interval '30 seconds' thay vi giu giao dich DB mo.)</span>

<span class="tok-comment">-- Buoc 3: Chi danh dau da phat SAU KHI broker xac nhan da nhan, roi COMMIT</span>
<span class="tok-keyword">UPDATE</span> outbox_events
<span class="tok-keyword">SET</span> published_at = now()
<span class="tok-keyword">WHERE</span> event_id = <span class="tok-keyword">ANY</span>($1::text[]);

<span class="tok-keyword">COMMIT</span>;</code></pre>

<h4>Kẻ vạch rõ ràng: Nhất quán mạnh (Strong) vs Nhất quán cuối cùng (Eventual)</h4>
<p>Thiết kế hệ thống giỏi không bao giờ là "cái gì cũng phải nhất quán mạnh" hay "cái gì cũng thả nhất quán cuối cùng". Hãy kẻ ranh giới rõ cho từng tính năng ngay trong tài liệu thiết kế:</p>
<ul>
  <li><strong>BẮT BUỘC Nhất quán mạnh (Primary DB + ràng buộc ACID):</strong> Trừ tiền ví và ghi bút toán sổ cái (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>), giữ phòng lab / giữ ghế vé chống bán trùng (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>), đổi mật khẩu và thu hồi phiên đăng nhập.</li>
  <li><strong>AN TOÀN với Nhất quán cuối cùng (Cache / Replica / Hàng đợi + giao diện rõ ràng):</strong> Trang danh mục khoá học (cache L0/L1/L2, TTL 10–60 giây), lượt xem và bảng xếp hạng, bảng thống kê giảng viên (Read Replica), xuất PDF, email biên lai, cập nhật chỉ mục tìm kiếm (Hàng đợi + nhãn UI "Đang xử lý...").</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng nhất quán cuối cùng cho tiền/tồn kho, HOẶC ép nhất quán mạnh phân tán cho mọi thứ.</strong> Đọc từ read replica hoặc cache cũ để kiểm tra "người này còn đủ số dư không?" hay "phòng lab A101 còn trống không?" sẽ dẫn thẳng tới âm ví và đặt trùng lịch! Ngược lại, bọc bộ đếm lượt xem hay trang danh mục bằng khoá phân tán sẽ phá sạch toàn bộ tốc độ bạn vừa xây ở Giai đoạn 4. Hãy giữ <em>luật bất biến (invariants)</em> trong giao dịch ACID trên Primary và đẩy <em>bản chiếu đọc (projections), lượt đọc và tác vụ phụ</em> sang nhất quán cuối cùng.</p></div>

<h3>6. Nếu… thì sao? Và góc kẻ xấu ở Giai đoạn 4</h3>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Redis Cache chết hẳn ngay giờ cao điểm thì sao?</div><div class="lz-nsub">Demo 1 Phần B đã chứng minh tụt từ 98% &rarr; 0% hit rate sẽ nhân 50&times; tải vào Primary DB. Cách phòng: giữ L0 CDN + L1 RAM vẫn chạy (chúng vẫn gánh ~65% lượt đọc nóng ngay cả khi Redis chết!), bật single-flight + cầu dao ngắt lỗi Redis, và cắt giảm (shed) các lượt đọc phụ (<code>503</code> hoặc giao diện rút gọn) để giữ Primary dưới ngưỡng an toàn tới khi Redis sống lại và ấm dần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một lệnh <code>UPDATE</code> lô lớn làm độ trễ Read Replica vọt lên 30 giây thì sao?</div><div class="lz-nsub">Một câu <code>UPDATE enrollments SET ...</code> chạm 500.000 dòng trong một giao dịch sẽ đổ ngập WAL và làm replica treo phát lại. Cách phòng: luôn chia nhỏ lệnh sửa dữ liệu nền thành từng lô 1.000–5.000 dòng kèm nghỉ 50–100 ms giữa các giao dịch, canh <code>pg_wal_lsn_diff</code>, và tách báo cáo BI sang một analytics replica riêng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nhà cung cấp gửi email SMTP hoặc cổng LLM chết suốt 20 phút thì sao?</div><div class="lz-nsub">Nếu không có backoff và cầu dao (circuit breaker), worker sẽ thử lại liên tục 100% job, đốt sạch CPU Redis và dội bom nhà cung cấp lúc họ đang khởi động lại. Hãy dùng exponential backoff có jitter + cầu dao theo nhà cung cấp (giống cổng LLM của cuongthai.com: gặp lỗi xác thực <code>401/403</code> thì nghỉ cổng đó 10 phút và cứ 30 giây gửi một lệnh dò, còn các lỗi cổng khác thì chuyển thẳng sang cổng dự phòng 1 &rarr; 2 &rarr; 3 ngay trong cùng lượt), và đẩy job hỏng quá hạn vào DLQ.</div></div></div>
</div>

<h4>Bốn góc tấn công kẻ xấu nhắm vào hạ tầng Giai đoạn 4</h4>
<ul>
  <li><strong>1. Xuyên thủng cache (Cache Penetration):</strong> Kẻ xấu viết script bắn hàng triệu ID ngẫu nhiên không tồn tại (vd các UUID hợp lệ về định dạng trên <code>GET /api/courses/&lt;uuid&gt;</code>). Cả L0, L1 lẫn L2 đều không có khoá đó &rarr; 0% hit rate &rarr; 100% lưu lượng tấn công đâm thẳng vào DB! <em>Cách phòng:</em> kiểm tra định dạng ID chặt ngay ở tầng biên/app, và tách rõ hai tình huống: <strong>cache âm (negative cache)</strong> lưu <code>NOT_FOUND</code> với TTL ngắn (30–60 giây) chỉ chống hỏi lặp lại <em>cùng một</em> ID thiếu — còn với hàng triệu ID ngẫu nhiên <em>khác nhau</em>, mỗi khoá chỉ hỏi một lần nên vẫn trượt 100% xuống DB, đồng thời nhồi hàng triệu khoá rác vào Redis <code>allkeys-lru</code> đẩy văng khoá nóng của người dùng thật! Để chặn hàng triệu ID ngẫu nhiên khác nhau, phải đặt <strong>Bloom filter</strong> chứa tập ID tồn tại trước Cache/DB, kết hợp rate limit theo IP/tài khoản (<a href="/courses/system-design/learn?lessonSlug=sysd-4-3-doc-nhanh">Bài 4.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4</a>), và không để khoá âm chiếm chung hạn ngạch LRU của dữ liệu thật.</li>
  <li><strong>2. Bơm ngập hàng đợi &amp; Gói độc làm chết worker (Queue Flooding &amp; Poison-Pill DoS):</strong> Kẻ xấu gọi dồn dập các endpoint đẩy việc nặng (xuất PDF, AI tóm tắt, gửi mail đặt lại mật khẩu) hàng nghìn lần để nhồi đầy RAM Redis Queue tới khi nổ lỗi <code>OOM command not allowed</code> — hoặc gửi payload méo làm worker crash liên tục. <em>Cách phòng:</em> rate limit chặt theo tài khoản và IP <em>trước khi</em> gọi <code>queue.add()</code> (giống cơ chế chống spam AI của cuongthai.com: giới hạn câu/phút, câu/ngày và theo IP), kiểm tra lược đồ Zod trước khi xếp hàng, đặt trần Backpressure (Demo 3), và giới hạn <code>maxAttempts</code> &rarr; cô lập vào DLQ.</li>
  <li><strong>3. Lộ dữ liệu chéo người dùng qua cache (Cross-Tenant Cache Leak):</strong> Cache endpoint cần đăng nhập dưới khoá chung <code>profile:latest</code> hoặc lỡ bật CDN cache lên route có <code>Cookie</code>/<code>Authorization</code> sẽ trả dữ liệu riêng của Người A thẳng cho Người B! <em>Cách phòng:</em> mọi khoá cache dữ liệu riêng BẮT BUỘC chứa <code>tenantId</code>, <code>userId</code> và phiên bản cấu trúc, còn API có đăng nhập phải trả <code>Cache-Control: private, no-store</code>.</li>
  <li><strong>4. Đánh sập Read Replica bằng truy vấn lọc nặng:</strong> Kẻ xấu lợi dụng bộ lọc công khai để gửi <code>LIKE '%abc%'</code> hoặc phân trang sâu <code>OFFSET 500000</code> đánh thẳng vào Read Replica. Trên PostgreSQL, truy vấn chạy quá lâu trên standby sẽ xung đột với luồng phát lại WAL và gây tắc nhân bản hoặc huỷ truy vấn! <em>Cách phòng:</em> đặt <code>statement_timeout</code> cho tài khoản đọc replica, thay <code>OFFSET</code> bằng phân trang con trỏ (cursor), và tách tìm kiếm toàn văn sang hệ tìm kiếm chuyên dụng (<a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>).</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>

<p>Ở các đội kỹ thuật đi làm thật (dự án doanh nghiệp ở FPT Software, công ty làm sản phẩm SaaS hay đội hạ tầng cloud), không ai gắn cache, replica và hàng đợi mà thiếu các chốt kiểm vận hành sau:</p>
<ul>
  <li><strong>Câu hỏi "0% Cache" trong buổi duyệt Design Doc:</strong> Trước khi ký duyệt tài liệu thiết kế Giai đoạn 4, kiến trúc sư luôn hỏi: <em>"Nếu Redis khởi động lại trống trơn đúng tối thứ Sáu cao điểm, PostgreSQL Primary có sống nổi không?"</em> Nếu câu trả lời là không, bạn bắt buộc phải viết rõ kịch bản làm ấm cache (warm-up), tầng chắn L0/L1, hoặc luật cắt tải có chủ đích (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>). Các sự cố lớn ngoài đời như đợt ra mắt HealthCare.gov (tháng 10/2013) hay đợt mở bán trước vé tour Taylor Swift của Ticketmaster (tháng 11/2022) đều cho thấy ở mức định tính hậu quả khi luồng web đồng bộ hứng cú sốc tải cực lớn mà thiếu kiểm soát lượt vào và tách hàng đợi.</li>
  <li><strong>Bốn cảnh báo vàng của Giai đoạn 4 (Observability):</strong> Đội vận hành gắn chỉ số xuyên qua mọi ranh giới (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability — 3.3 Đi qua ranh giới</a>): (1) <em>Tỉ lệ trúng cache tụt &amp; số lượt đẩy khoá (eviction) tăng vọt</em> (báo sớm RAM working set đã chật); (2) <em>Độ trễ nhân bản theo cả byte lẫn giây</em> (<code>pg_wal_lsn_diff</code> + mốc thời gian áp dụng cuối); (3) <em>Tuổi của job cũ nhất trong hàng đợi + số job trong DLQ</em> (chỉ nhìn độ dài hàng đợi rất dễ bị lừa — 500 job nhẹ rút xong trong 10 giây, nhưng 50 job kẹt tuổi 20 phút nghĩa là hệ thống đang tắc thật!); và (4) <em>Tuổi dòng chưa phát trong bảng Outbox</em> (phát hiện ngay khi Relay chết).</li>
  <li><strong>Diễn tập độ trễ nhân tạo trên Staging:</strong> Trước khi bật Read Replica cho production, đội sẽ cố tình tiêm độ trễ giả 500 ms–2 giây trên môi trường staging rồi chạy kiểm thử đầu-cuối (E2E) trên mọi màn hình tạo/sửa — bắt hết lỗi mất dữ liệu sau khi lưu trước khi người dùng thật kêu "tôi bấm Lưu rồi mà nó biến mất". (Cuốn <em>Designing Data-Intensive Applications</em> của Martin Kleppmann, xuất bản 2017, hệ thống hoá ba dị thường độ trễ nhân bản kinh điển — Read-Your-Writes (đọc-sau-ghi), <strong>Monotonic Reads</strong> (đọc đơn điệu — không bao giờ lùi về bản cũ hơn dữ liệu vừa thấy) và <strong>Consistent Prefix Reads</strong> (đọc giữ đúng trật tự nhân quả — vd không thấy câu trả lời trước câu hỏi) — mà checklist staging luôn kiểm; bạn sẽ học sâu phần lý thuyết ở <a href="/courses/distributed-systems">Distributed Systems</a> và phần đo tải ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> khi hai khoá đó mở đầy đủ.)</li>
  <li><strong>Kỷ luật deploy Worker &amp; giám sát Lease:</strong> Worker được deploy tách biệt với API, có thời gian tắt êm <code>SIGTERM</code> dài hơn thời lượng job lâu nhất (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — 13.5 Khi worker chết</a>), và có bộ quét lease/heartbeat định kỳ (giống bộ quét 60 giây cho agent AI của CT Work trên cuongthai.com) để đánh dấu việc bị treo thay vì để nó im lặng biến mất.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<p>Giai đoạn 4 là cụm chủ đề được hỏi nhiều bậc nhất trong phỏng vấn backend và system design từ thực tập tới senior. Hãy luyện trả lời có con số và đánh đổi rõ ràng:</p>
<ol>
  <li><strong>Thực tập sinh / Fresher:</strong> <em>"Tỉ lệ trúng (hit rate) của Redis giảm từ 98% xuống 90%. Tải đánh xuống PostgreSQL tăng thêm bao nhiêu phần trăm?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Không phải tăng 8% — mà <strong>NHÂN 5 lần (tăng 400%)!</strong> Ở 98% hit rate, tỉ lệ trượt là 2%. Ở 90% hit rate, tỉ lệ trượt là 10%, và <code>10% / 2% = 5&times;</code>. Đó là lý do hit rate chỉ cần tụt nhẹ cũng đủ đẩy Primary DB vượt trần CPU.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nguyên nhân gì khiến hit rate đột ngột rơi từ 98% xuống 90%?" (TTL đặt quá ngắn, Redis chạm <code>maxmemory</code> gây đẩy khoá LRU liên tục, đợt deploy đổi định dạng khoá cache, hoặc bot tấn công xuyên thủng cache bằng ID giả.)</li>
      <li><strong>Lỗi hay gặp:</strong> Trả lời nhanh "tăng khoảng 8% tải DB" — lộ ngay chưa từng tính hiệu ứng khuếch đại tỉ lệ trượt.</li>
    </ul>
  </li>
  <li><strong>Junior:</strong> <em>"Người dùng sửa hồ sơ, bấm Lưu, bấm F5 tải lại trang thì lại thấy tên cũ. Hai nguyên nhân phổ biến nhất ở Giai đoạn 4 là gì và bạn sửa sao?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Hoặc (a) cache cũ (lệnh ghi sửa DB mà chưa xoá khoá L2 Redis / L1 RAM), hoặc (b) độ trễ Read Replica (ghi vào Primary, F5 đọc nhầm Replica chưa kịp nhận WAL). Cách sửa: trả luôn đối tượng mới trong response ghi, vô hiệu hoá cache ngay khi ghi, và định tuyến lượt đọc của chính người đó về Primary trong cửa sổ ngắn bằng cờ Redis RYW xuyên máy hoặc mốc LSN watermark.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Sao không cứ hễ replica lag &gt; 1 giây là chuyển TẤT CẢ lượt đọc về Primary cho khoẻ?" (Gây failover stampede: dồn hàng nghìn lượt đọc công khai vào Primary đang bận sẽ làm sập cả cụm.)</li>
      <li><strong>Lỗi hay gặp:</strong> Đề xuất "bật Sticky Session trên Load Balancer" — sticky session chỉ ghim người dùng vào cùng một app server, KHÔNG ghim vào Primary DB!</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm):</strong> <em>"Hệ thống có 1 Primary + 3 Read Replicas, tỉ lệ ghi vừa tăng từ 10% lên 45%. Thêm 2 Read Replica nữa có giải quyết được không?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Không. Mọi Read Replica đều phải phát lại 100% WAL ghi của Primary, nên khuếch đại ghi ăn cạn CPU/IOPS của replica và làm lag tăng vọt — trong khi chính Primary đã vỡ trần ghi một máy (như đã đo ở Demo 2 Phần A tại mốc 35%–50% ghi). Thay vào đó, gom lô/đệm lệnh ghi không gấp qua hàng đợi, tối ưu chỉ mục, hoặc chuyển sang phân mảnh ngang — Sharding (<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>).</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu chỉ có 1 trong 3 replica bị chậm mỗi giờ vì phòng kế toán chạy báo cáo 60 giây thì xử lý sao?" (Tách các truy vấn BI/báo cáo sang một analytics replica riêng để không đẩy bộ đệm và không ảnh hưởng replica phục vụ người dùng.)</li>
      <li><strong>Lỗi hay gặp:</strong> Phán "cứ thêm Read Replica là tổng thông lượng CSDL tăng tuyến tính bất kể tỉ lệ đọc/ghi".</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>"Sau khi thanh toán thành công, app cập nhật PostgreSQL rồi đẩy job BullMQ để gửi biên lai và mở khoá học. Làm sao đảm bảo hai việc đó không bao giờ lệch nhau nếu app sập giữa hai dòng code?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Tránh ghi kép ngây thơ (dual-write). Dùng mẫu <strong>Transactional Outbox</strong>: ghi cập nhật trạng thái đơn và thêm một dòng <code>outbox_events</code> trong <em>cùng một</em> giao dịch ACID PostgreSQL. Một Relay (quét bằng <code>FOR UPDATE SKIP LOCKED</code> hoặc dùng CDC) phát sự kiện sang hàng đợi theo kiểu giao ít nhất một lần (at-least-once), còn Consumer đảm bảo idempotent (bảng <code>processed_events</code> khoá duy nhất) kèm kiểm phiên bản tăng dần để chặn gói trùng và gói cũ đến sai thứ tự.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Đánh đổi của Transactional Outbox là gì?" (Thêm một bảng và thêm IOPS ghi trên Primary, cộng thêm độ trễ quét Relay vài chục tới vài trăm mili-giây, và thêm thành phần Relay cần giám sát + dọn dòng outbox cũ định kỳ.)</li>
      <li><strong>Lỗi hay gặp:</strong> Trả lời "bọc lệnh ghi PostgreSQL và lệnh gọi Redis vào chung một khối <code>try/catch</code>" — <code>try/catch</code> vô tác dụng khi tiến trình bị <code>SIGKILL</code>, hết RAM OOM, hoặc đứt mạng ngay sau khi DB đã commit!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử tải cache nhiều tầng ở mức 3.000 req/s:</strong> Chạy <code>PEAK_READ_RPS=3000 L1_SLOTS=500 L2_SLOTS=5000 node chay/sysd-2-4-cache-replica-queue/01-cache-nhieu-tang-va-hit-rate.mjs</code>. So sánh Redis ops/s giảm bao nhiêu phần trăm khi có L0 + L1 + L2 so với chỉ L2, và kiểm tra Primary DB có giữ được dưới trần <code>400 req/s</code> không.</li>
    <li><strong>So sánh Sticky TTL và LSN Watermark khi gặp đợt lag 1.200 ms:</strong> Chạy <code>STICKY_TTL_MS=1500 WAIT_BUDGET_MS=50 node chay/sysd-2-4-cache-replica-queue/02-replica-lag-va-dinh-tuyen.mjs</code>. Giải thích vì sao Sticky TTL 1.500 ms đạt <code>0/305</code> lỗi RYW nhưng lại đẩy nhiều lượt đọc về Primary (<code>37,9%</code>) gấp hơn 3 lần so với LSN Watermark (<code>11,6%</code>).</li>
    <li><strong>Điều chỉnh số khe worker và trần Backpressure:</strong> Chạy <code>WORKER_SLOTS=18 BULK_CAP=300 node chay/sysd-2-4-cache-replica-queue/03-hang-doi-san-tai-va-nhat-quan.mjs</code>. Ghi lại số lỗi <code>504 Fail</code> mới của HTTP đồng bộ, độ trễ <code>OTP xong p99</code> của 1 hàng FIFO so với 2 làn ưu tiên, và số việc nặng bị cắt bằng <code>429</code>.</li>
    <li><strong>Viết bảng thiết kế Giai đoạn 4 cho LabFlow:</strong> Chọn 4 endpoint của LabFlow (vd <code>GET /labs</code>, <code>POST /bookings</code>, <code>GET /me/bookings</code>, <code>POST /reports/export</code>) và lập bảng 4 dòng ghi rõ: tầng Cache (L0/L1/L2/Không), đích DB (Primary/Replica/RYW), đồng bộ hay làn hàng đợi nào, và ngưỡng độ cũ chấp nhận được.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 lệnh chạy lại với biến môi trường đều hoàn thành sạch trên máy bạn (Node 22.13+, hoặc thêm <code>--experimental-sqlite</code> với Node 22.5–22.12), bạn giải thích trôi chảy vì sao hit rate 98% &rarr; 90% nhân 5&times; tải DB, và bảng 4 dòng LabFlow giữ toàn bộ thao tác đặt phòng/kiểm tồn kho nhất quán mạnh trên Primary trong khi giải tải danh mục và xuất PDF.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-tier caching (Cache nhiều tầng)</span><span class="v">Xếp chồng L0 CDN, L1 RAM nội bộ (LRU) và L2 Redis dùng chung để mỗi tầng che chắn cho tầng chậm hơn bên dưới.</span></div>
  <div class="kv"><span class="k">Miss-rate amplification (Khuếch đại tỉ lệ trượt)</span><span class="v">Vì DB hứng phần trượt <code>(1 - H)</code>, hit rate giảm nhẹ (98% &rarr; 90%) sẽ nhân gấp nhiều lần tải xuống DB (5&times;).</span></div>
  <div class="kv"><span class="k">Write amplification on replicas (Khuếch đại ghi trên bản sao)</span><span class="v">Mọi Read Replica đều phải phát lại 100% WAL ghi của Primary, khiến việc thêm replica hết tác dụng khi tỉ lệ ghi cao.</span></div>
  <div class="kv"><span class="k">Read-Your-Writes — RYW (Đọc-sau-ghi)</span><span class="v">Cam kết người dùng thấy ngay thứ mình vừa lưu thông qua cờ Sticky Primary trên Redis hoặc mốc LSN watermark.</span></div>
  <div class="kv"><span class="k">Load leveling (San phẳng đỉnh tải)</span><span class="v">Dùng hàng đợi hút nhanh cơn sốt lưu lượng ngắn hạn (trả HTTP 202) rồi để worker rút dần ở tốc độ ổn định.</span></div>
  <div class="kv"><span class="k">Head-of-Line blocking (Chặn đầu hàng)</span><span class="v">Việc nhanh/khẩn (mã OTP) bị kẹt phía sau hàng trăm việc lô nặng (xuất PDF) do dùng chung một hàng đợi FIFO.</span></div>
  <div class="kv"><span class="k">Backpressure &amp; DLQ (Áp suất ngược &amp; Hàng đợi thư chết)</span><span class="v">Giới hạn độ sâu hàng đợi bằng mã <code>429</code> để bảo vệ RAM broker, và cô lập các việc lỗi lặp lại vào DLQ để kiểm tra.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi cùng giao dịch)</span><span class="v">Ghi dữ liệu nghiệp vụ và bản ghi sự kiện trong cùng một giao dịch ACID để app chết giữa DB và Queue không bao giờ làm mất sự kiện.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giai đoạn 4 giải tải cho PostgreSQL Primary duy nhất theo ba hướng: <strong>Cache nhiều tầng</strong> (lượt đọc nóng), <strong>Read Replicas</strong> (lượt đọc khó cache và báo cáo), và <strong>Hàng đợi</strong> (việc chậm và đỉnh tải đột biến).</li>
  <li>Thêm L0 CDN và một bộ đệm L1 RAM chỉ 0,79 MB mỗi app node giúp cắt giảm <strong>57,4%</strong> lưu lượng Redis và hạ độ trễ trung bình từ 65,0 ms xuống 33,4 ms trong Demo 1 — nhưng luôn nhớ tính hiệu ứng khuếch đại tỉ lệ trượt (98% &rarr; 90% = 5&times; tải DB; mất trắng 0% = 50&times;!).</li>
  <li>Read Replicas chỉ mở rộng được tải nhiều đọc, KHÔNG cứu được tải nhiều ghi (mọi replica đều phải phát lại 100% WAL). Với đọc-sau-ghi xuyên nhiều app server, mốc LSN thắng cửa sổ Sticky TTL cố định trong đợt nghẽn lag (0/305 lỗi RYW và vẫn đẩy 89,0% lượt đọc sang Replica ở Demo 2).</li>
  <li>Luôn tách Redis Cache (<code>allkeys-lru</code>) khỏi Redis Queue/Phiên (<code>noeviction</code> + AOF), tách làn OTP khỏi làn việc nặng để xoá Head-of-Line blocking (38,9 giây &rarr; 696 ms ở Demo 3), và đặt trần Backpressure.</li>
  <li>Mọi tối ưu ở Giai đoạn 4 đều mang theo <strong>nhất quán cuối cùng</strong>: giữ tiền và đặt chỗ nhất quán mạnh trên Primary, và triệt tiêu lỗi lệch ghi kép bằng Transactional Outbox + Consumer idempotent &amp; kiểm phiên bản tăng dần.</li>
  <li>Khi ngay cả trần ghi một máy của Primary hoặc độ trễ xuyên vùng địa lý trở thành giới hạn (như mốc &ge; 35% ghi ở Demo 2 Phần A), bạn đã sẵn sàng sang Giai đoạn 5: <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5 — Phân mảnh, nhiều vùng và kiến trúc cell</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu chính sách đẩy khoá bộ nhớ (<code>allkeys-lru</code> vs <code>noeviction</code>), lưu bền (AOF/RDB) và tách cụm cache với hàng đợi.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Chi tiết streaming replication, các hàm LSN (<code>pg_current_wal_lsn</code>, <code>pg_last_wal_replay_lsn</code>), chế độ <code>synchronous_commit</code> và <code>SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Các bài viết chuyên sâu từ hệ thống thật về thách thức cache, tránh quá tải bằng hàng đợi và cắt tải có chủ đích.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Xử lý quá tải, sập dây chuyền và vì sao giới hạn hàng đợi cùng suy giảm có chủ đích giữ hệ thống sống khi phụ thuộc bị trễ.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu trực quan đối chiếu chiến lược cache, nhân bản primary-replica, hàng đợi bất đồng bộ và đánh đổi nhất quán cuối cùng.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Stage 5: sharding, multi-region and cells|||2.5 — Giai đoạn 5: phân mảnh, nhiều vùng và kiến trúc cell",
      slug: "sysd-2-5-shard-multiregion",
      type: "LESSON",
      isFreePreview: true,
      description: "Biết chính xác khi nào thật sự cần phân mảnh (sharding), cân bằng lại mảnh và tránh hot shard; so sánh Active-Passive với Active-Active bằng số đo; dùng kiến trúc cell để giới hạn vùng ảnh hưởng; và hiểu vì sao đa số sản phẩm không bao giờ nên bước lên Giai đoạn 5.",
      content: `
${G02_5}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Breaking the single-primary &amp; single-region ceiling</span>
<h2>Stage 5: sharding, multi-region and cells</h2>
<p class="lead">At the end of Stage 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4</a>), caching, read replicas, and queues push a single primary database surprisingly far — until you hit one of three hard physical walls: <strong>a single primary can no longer absorb your writes or disk size</strong>, <strong>the speed of light makes one region too slow or too risky for global users</strong>, or <strong>a single bug/bad deploy can take down 100% of your customers at once</strong>. Stage 5 answers those three walls with <strong>sharding</strong>, <strong>multi-region topologies</strong>, and <strong>cell-based architecture</strong> — and teaches the most valuable senior-engineer lesson of all: <em>why most products never reach this stage, and why jumping here early quietly kills small teams</em>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design — 9.4 IDs, pagination and filters that survive sharding</a> and <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster: 16,384 slots and their price</a>: you already saw why auto-increment IDs and offset pagination break across shards, why APIs should carry the shard key in the path and paginate with cursors, and how Redis Cluster maps keys into 16,384 hash slots. This lesson does <strong>not</strong> repeat those ID/pagination benchmarks — instead, it focuses on <strong>system-level decisions</strong>: the 5-step gate before you ever shard, rebalancing math and hot-shard mitigation, Active-Passive vs Active-Active measured on real SQLite region files, cell-based blast-radius containment, and the real operational price tag of Stage 5.</p></div>

<h3>1. When do you ACTUALLY need sharding? (The 5-step gate before you split)</h3>

<p>Continue the restaurant-kitchen analogy from Stages 1–4. You already built a multi-tier prepped counter (Cache), lookup copies of the menu (Read Replicas), and a prep rail (Queues). Yet your single head ledger (Primary PostgreSQL) is finally choking — not on reads, but on <strong>writes and total storage</strong> (remember <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4</a> Demo 2 Part A: once writes reach 35%–50%, adding more Read Replicas no longer helps because every replica must replay 100% of the primary's WAL!). In the kitchen analogy, <strong>horizontal sharding</strong> is splitting one giant warehouse into separate A–F, G–M, N–S, T–Z warehouses, each with its own manager and ledger, located in different buildings.</p>

<p>Sounds powerful — so why do experienced architects treat horizontal sharding as a <strong>last resort</strong>? Because the instant you split one database into <em>N</em> independent databases, you give up cross-shard SQL <code>JOIN</code>s, cross-shard ACID transactions, simple foreign keys, single-command backups, and painless schema migrations. Before paying that permanent tax, pass through <strong>four much cheaper gates</strong> first:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Fix queries, indexes &amp; pooling</span><span class="lz-d">Eliminate N+1 queries, missing composite indexes, bloated tables, and raw connection storms with PgBouncer (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>). Often buys 5&times;–20&times; headroom for $0 in extra servers.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Scale up vertically (bigger box)</span><span class="lz-d">A modern single PostgreSQL box (32–64 vCPU, 128–256 GB RAM, fast NVMe) handles thousands of writes/s and multi-terabyte tables while keeping full ACID and JOINs. Buying a bigger machine costs far less than 2 senior engineers maintaining shards.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Table partitioning + cold archive</span><span class="lz-d">Split huge time-series/log tables into monthly partitions on the <em>same</em> PostgreSQL node (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) so hot indexes stay in RAM, and archive old partitions to cheap object storage like Cloudflare R2.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Vertical / functional split</span><span class="lz-d">Move one noisy subsystem onto its own database — e.g., put LabFlow's IoT sensor readings or click analytics into a separate store, keeping core users/bookings/wallets on one clean primary.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">Horizontal sharding (last resort)</span><span class="lz-d">Only when a <strong>single table's write QPS, working-set RAM, or total disk</strong> still exceeds the largest practical single node after Gates 1–4 — e.g., Discord storing billions then trillions of chat messages (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>).</span></div>
</div>

<p>Notice Gate 3 (<strong>table partitioning</strong>) is frequently confused with Gate 5 (<strong>sharding</strong>). Partitioning splits one logical table into smaller physical tables <em>inside the same PostgreSQL server</em> so queries prune old partitions and <code>DROP TABLE</code> replaces slow <code>DELETE</code>. Here is the PostgreSQL syntax you would run at Gate 3 before ever touching sharding <em>(illustrative SQL — not executed in this lesson because the authoring sandbox has no live PostgreSQL daemon; the storage-threshold calculation it solves is verified live in Demo 1 Part A below)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Gate 3: Native PostgreSQL monthly partitioning on ONE server (keep ACID &amp; JOINs!)</span>
<span class="tok-keyword">CREATE TABLE</span> iot_readings (
  tenant_id   uuid        <span class="tok-keyword">NOT NULL</span>,
  device_id   text        <span class="tok-keyword">NOT NULL</span>,
  recorded_at timestamptz <span class="tok-keyword">NOT NULL</span>,
  value_num   double precision <span class="tok-keyword">NOT NULL</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (tenant_id, recorded_at, device_id)
) <span class="tok-keyword">PARTITION BY RANGE</span> (recorded_at);

<span class="tok-keyword">CREATE TABLE</span> iot_readings_2026_11 <span class="tok-keyword">PARTITION OF</span> iot_readings
  <span class="tok-keyword">FOR VALUES FROM</span> (<span class="tok-string">'2026-11-01'</span>) <span class="tok-keyword">TO</span> (<span class="tok-string">'2026-12-01'</span>);
<span class="tok-keyword">CREATE TABLE</span> iot_readings_2026_12 <span class="tok-keyword">PARTITION OF</span> iot_readings
  <span class="tok-keyword">FOR VALUES FROM</span> (<span class="tok-string">'2026-12-01'</span>) <span class="tok-keyword">TO</span> (<span class="tok-string">'2027-01-01'</span>);

<span class="tok-comment">-- Cold data older than 12 months (3-step archive &amp; reclaim without VACUUM bloat):</span>
<span class="tok-comment">-- 1) Detach old partition online without locking parent writes (table still sits on disk)</span>
<span class="tok-keyword">ALTER TABLE</span> iot_readings <span class="tok-keyword">DETACH PARTITION</span> iot_readings_2025_11 <span class="tok-keyword">CONCURRENTLY</span>;
<span class="tok-comment">-- 2) Export standalone table iot_readings_2025_11 to Parquet on R2 &amp; verify row count/checksum</span>
<span class="tok-comment">-- 3) Drop the detached table to reclaim disk space instantly (no slow DELETE / VACUUM bloat!)</span>
<span class="tok-keyword">DROP TABLE</span> iot_readings_2025_11;</code></pre>

<h3>2. Once you DO shard: routing, rebalancing, and the hot-shard trap</h3>

<p>Suppose you legitimately passed Gates 1–4 and must split a giant table across multiple database nodes (you can also see how MongoDB implements chunks, shard keys, and a balancer in <a href="/courses/mongodb/learn?lessonSlug=mgo-7-4-sharding">MongoDB 7.4</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">7.5</a>). At the system level, three hard engineering problems immediately appear:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">App / Shard Router</span><span class="lz-v">Reads the <code>shard_key</code> from the request (e.g., <code>tenant_id</code>, <code>user_id</code>, or <code>channel_id</code>), maps it to a logical bucket, and forwards the query to the owning physical shard.</span></div>
  <div class="lz-layer"><span class="lz-k">Routing Table (Logical Buckets / Ring)</span><span class="lz-v">A small, heavily cached map separating <strong>logical partitions</strong> (e.g., 1,024 virtual buckets or 16,384 slots) from <strong>physical servers</strong> (e.g., 4 shards) so adding shard #5 only moves ~1/5 of keys.</span></div>
  <div class="lz-layer"><span class="lz-k">Physical Shards (Shard 0 .. N-1)</span><span class="lz-v">Each shard is its own full Primary + Read Replica + backup pipeline. A failure in Shard 2 must NOT bring down Shards 0, 1, or 3.</span></div>
</div>

<h4>Three routing strategies compared when growing from 4 shards to 5</h4>
<table>
  <thead>
    <tr>
      <th>Routing strategy</th>
      <th>How it maps <code>key &rarr; shard</code></th>
      <th>Keys moved when scaling 4 &rarr; 5</th>
      <th>Trade-off</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Naive Modulo</strong> (<code>hash(k) % N</code>)</td>
      <td>Direct remainder by server count <code>N</code>.</td>
      <td><strong>~80%</strong> of all data must be copied across the network!</td>
      <td>Trivial to code, catastrophic to scale. Never use raw <code>% N</code> for persistent DB shards.</td>
    </tr>
    <tr>
      <td><strong>Consistent Hashing + Virtual Nodes</strong></td>
      <td>Both keys and shards (with 100–200 virtual positions each) sit on a 32-bit ring; walk clockwise to the first node. (Deep dive later in <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Distributed Systems 4.2</a>.)</td>
      <td><strong>~20%</strong> (close to theoretical minimum <code>1/5</code>).</td>
      <td>Minimal movement, zero central map; slight load variance (+5–10%) depending on vnode count.</td>
    </tr>
    <tr>
      <td><strong>Fixed Logical Buckets / Directory</strong></td>
      <td>Hash key into a fixed large number of logical buckets (e.g., 1,024 buckets or Redis's 16,384 slots), then store a small lookup table <code>bucket &rarr; physical_shard</code>.</td>
      <td><strong>~20%</strong> (exact minimal slice reassigned).</td>
      <td>Very even balance (~1% skew) and lets you manually move one noisy bucket to a dedicated box — at the cost of keeping the tiny routing table synced.</td>
    </tr>
  </tbody>
</table>

<h4>The Hot-Shard (Celebrity Tenant) trap</h4>
<p>Even with a perfect hash function, sharding by <code>tenant_id</code> fails when <strong>one giant customer generates 40%+ of all traffic</strong> (think a mega-university on LabFlow during exam registration, or a celebrity with millions of followers). Because every write for that tenant hashes to the exact same shard, that single shard explodes past 100% CPU while the other three shards sit mostly idle. Two standard fixes exist: (a) give the whale tenant its own <strong>dedicated shard</strong> (easy with a Logical Bucket / Directory table), or (b) apply <strong>key salting / composite sharding</strong>: append a sub-key suffix (<code>tenant-0#0..3</code>) on write and <strong>explicitly map each sub-key in the Logical Bucket / Directory table onto a distinct shard <code>0..3</code></strong> (note: hashing only <em>N</em> sub-keys blindly into <em>N</em> shards has &gt;90% collision probability, so pure hashing without directory pinning needs far more sub-buckets — e.g., 32–64 — to avoid re-creating a hot shard). The trade-off is on reads: listing <code>tenant-0</code>'s data must now scatter-gather across those 4 sub-buckets.</p>

<h4>Demo 1 — Scale gate calculator, 4 &rarr; 5 rebalancing benchmark &amp; hot-shard mitigation</h4>
<p>Run <code>chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</code> (pure Node 22+, zero external packages). Part A calculates peak write QPS and 5-year storage across four product sizes against a strong single PostgreSQL primary ceiling (assumed 8,000 writes/s and 4.0 TB including 1.8&times; index/MVCC bloat overhead — note that local <code>pg_wal</code> rotates at checkpoints and stays a few GB, while B-tree indexes, tuple headers, and MVCC bloat grow with table size). Part B hashes 100,000 keys to compare Modulo vs Consistent Hashing (150 vnodes) vs 1,024 Logical Buckets when adding a 5th shard. Part C simulates a whale tenant sending 42% of 2,800 writes/s across 4 shards (ceiling 1,000 writes/s each) before and after explicit directory-pinned key salting:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs (core excerpt)</span>
<span class="tok-comment">// Override: SHARDS_BEFORE=8 SHARDS_AFTER=9 VNODES=200 HOT_SHARE=0.55 node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</span>

const SHARDS_BEFORE = Number(process.env.SHARDS_BEFORE ?? 4);
const SHARDS_AFTER = Number(process.env.SHARDS_AFTER ?? 5);
const VNODES = Number(process.env.VNODES ?? 150);
const HOT_SHARE = Number(process.env.HOT_SHARE ?? 0.42);
const NUM_KEYS = 100000;
const LOGICAL_BUCKETS = 1024;

<span class="tok-comment">// Consistent hashing ring with VNODES virtual positions per physical shard</span>
function buildRing(numShards, vnodes) {
  const ring = [];
  for (let s = 0; s &lt; numShards; s++) {
    for (let v = 0; v &lt; vnodes; v++) {
      ring.push({ hash: sha256U32(&#96;shard-&#36;{s}#vnode-&#36;{v}&#96;), shard: s });
    }
  }
  ring.sort((a, b) =&gt; a.hash - b.hash);
  return ring;
}

<span class="tok-comment">// Hot-shard fix: explicitly map tenant-0#0..(N-1) via directory onto distinct shards 0..(N-1)</span>
<span class="tok-comment">// (avoids &gt;90% hash collision when hashing N keys into N shards; raw hashing needs 32-64 sub-buckets)</span>
const SUB_BUCKETS = SHARDS_BEFORE;
const hotSubKeyDirectory = new Map();
for (let b = 0; b &lt; SUB_BUCKETS; b++) hotSubKeyDirectory.set(&#96;tenant-0#&#36;{b}&#96;, b);
for (let b = 0; b &lt; SUB_BUCKETS; b++) {
  const targetShard = hotSubKeyDirectory.get(&#96;tenant-0#&#36;{b}&#96;);
  saltingLoad[targetShard] += hotTenantRate / SUB_BUCKETS;
}</code></pre>

<div class="out">=== PHAN A: THANG KIEM QUY MO — KHI NAO THAT SU CAN SHARD? ===
Gia dinh tran 1 Primary PG manh (scale-up + partitioning): &lt;= 8000 write/s va &lt;= 4.0 TB (5 nam, gom 1.8x index/MVCC bloat overhead)
Cong thuc: avg_write_qps = DAU * writes_per_user / 86400; peak_write_qps = avg * peak_factor
           storage_5y_TB = DAU * writes_per_user * 365 * 5 * row_bytes * 1.8 / 1e12

Kich ban                                  Write TB/s  Write Dinh/s  5 nam (TB)  Ket luan
------------------------------------------------------------------------------------------------------
cuongthai.com (1 VPS / Stage 1-2)                0.5             2       0.079  KHONG CAN SHARD (giu 1 Primary + Stage 4)
LabFlow AI (50 truong DH / Stage 4)             17.4           104       2.464  KHONG CAN SHARD (giu 1 Primary + Stage 4)
San pham tuy bien (DAU=250,000)                 57.9           347       9.855  PHAN VUNG + ARCHIVE truoc, sau do moi shard
Mang xa hoi / Chat lon (Stage 5)              4629.6         23148     525.600  CAN SHARD (vuot ca ghi lan dung luong)

=== PHAN B: CHI PHI CHIA LAI MANH (REBALANCING) KHI THEM SHARD 4 -&gt; 5 ===
Tap thu: 100,000 khoa tenant/user | Consistent Hashing: 150 virtual nodes/shard | Logical Buckets: 1024 o

Chien luoc dinh tuyen               Khoa phai di chuyen  Min..Max/shard   Lech dinh
----------------------------------------------------------------------------------
Modulo hash(k) % N                      79,769 (79.8%)    19788..20215       +1.1%
Consistent Hashing (150 vnodes)         20,237 (20.2%)    18387..21491       +7.5%
Logical Buckets (1024 slots)            19,714 (19.7%)    19714..20231       +1.2%
Muc di chuyen ly thuyet toi thieu (1 - 4/5): 20.0%

=== PHAN C: HIEU UNG HOT SHARD (1 TENANT CHIEU 42% LUU LUONG GHI) ===
Tong tai ghi: 2800 write/s tren 4 shard (tran moi shard: 1000 write/s -&gt; tong nang luc 4000 write/s)

1) Chia theo tenant_id thuan (khong xu ly tenant nong):
   shard-0:   310 write/s ( 31.0% tran)
   shard-1:   416 write/s ( 41.6% tran)
   shard-2:  1657 write/s (165.7% tran)  &lt;-- VO TRAN! (Hot Shard)
   shard-3:   416 write/s ( 41.6% tran)

2) Giai phap: Composite key tenant-0#0..3 anh xa tuong minh qua bang thu muc vao 4 shard:
   shard-0:   604 write/s ( 60.4% tran)  OK
   shard-1:   710 write/s ( 71.0% tran)  OK
   shard-2:   775 write/s ( 77.5% tran)  OK
   shard-3:   710 write/s ( 71.0% tran)  OK
Danh doi cua salting: ghi deu tren 4 shard, nhung doc danh sach cua tenant-0 phai gop (scatter-gather) 4 sub-bucket.</div>

<p><em>(Measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic hash counts match across machines.)</em> Read those three tables together — they tell the entire story of sharding:</p>
<ul>
  <li><strong>Part A proves how rare true sharding really is:</strong> even <strong>LabFlow AI serving 50 universities (100,000 DAU)</strong> averages just <code>17.4 writes/s</code> (<code>104 writes/s</code> peak) and <code>2.46 TB</code> over 5 years — well inside one strong PostgreSQL primary with monthly partitioning! At <code>250,000 DAU</code>, peak writes are still only <code>347 writes/s</code>; only 5-year storage (<code>9.86 TB</code>) crosses 4 TB, which you fix cheaply with cold archiving to R2, NOT sharding. Only at <code>10,000,000 DAU</code> (<code>23,148 writes/s</code> peak, <code>525.6 TB</code>) does one primary truly break.</li>
  <li><strong>Part B proves why raw <code>hash(k) % N</code> is a landmine:</strong> growing from 4 to 5 shards forces <strong>79.8%</strong> of your keys (79,769 / 100,000) to relocate! Consistent Hashing (<code>20.2%</code> moved) and Logical Buckets (<code>19.7%</code> moved, only <code>+1.2%</code> peak skew) both hug the theoretical <code>20.0%</code> minimum.</li>
  <li><strong>Part C proves aggregate capacity lies:</strong> the 4-shard cluster has <code>4,000 writes/s</code> total capacity against <code>2,800 writes/s</code> load (70% average) — yet <code>shard-2</code> explodes to <code>1,657 writes/s</code> (<strong>165.7%</strong> of its ceiling!) because one whale tenant lands there. Explicitly mapping composite keys <code>tenant-0#0..3</code> via the directory table onto shards <code>0..3</code> brings all four shards safely back into <code>60.4%–77.5%</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Premature Sharding (Resume-Driven Development).</strong> A 4-person team reads a tech blog from a company with 50 million users and decides to shard PostgreSQL on day one for a 5,000-DAU product. Result: every new feature that needs a <code>JOIN</code> across two entities turns into application-level scatter-gather code, every Prisma migration must run safely across 4–8 clusters, and debugging a single bug takes 3&times; longer. Never shard before your measured peak write QPS or hot working-set RAM actually nears a scaled-up single primary's ceiling — and always design your API to be <em>shard-ready</em> (UUIDv7/snowflake IDs, cursor pagination, tenant ID in path) without paying the sharding operational bill until you have to.</p></div>

<h3>3. Multi-region: Active-Passive vs Active-Active (physics beats wishful thinking)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud Fundamentals (AWS) — 0.3 Global infrastructure: Region, Availability Zone, Edge Location</a>: an <strong>Availability Zone (AZ)</strong> is an isolated datacenter cluster inside the <em>same</em> metro region (1–2 ms apart), whereas a <strong>Region</strong> is a separate geographic area hundreds or thousands of kilometers away. Multi-AZ gives you high availability inside one region; <strong>Multi-Region</strong> spans continents — and forces you to fight the speed of light.</p></div>

<p>Why would any company accept the headache of running full backend stacks in two or more regions (say, Singapore and Frankfurt)? (Cloud-specific DR drills and multi-region failover mechanics will be covered deeper when <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-7-2-bon-chien-luoc">Cloud Architecture 7.2</a> and <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-7-4-active-active">7.4</a> open.) Only three valid reasons:</p>
<ol>
  <li><strong>Geographic latency (physics of fiber optics):</strong> Light in optical fiber travels roughly 200,000 km/s. A user in Vietnam calling Singapore pays ~30–40 ms round-trip time (RTT); a user in Europe calling Singapore pays ~180–220 ms RTT. If a single page makes 3 sequential API calls (chatty flow), that European user stares at a 600+ ms network wait before your backend even finishes computing!</li>
  <li><strong>Regional disaster recovery (DR):</strong> Surviving an entire region outage (power grid, undersea cable cut, regional cloud control-plane failure) within strict <strong>RPO</strong> (Recovery Point Objective — maximum acceptable data loss measured in time) and <strong>RTO</strong> (Recovery Time Objective — maximum acceptable downtime).</li>
  <li><strong>Data residency laws:</strong> Regulations requiring EU citizens' personal records to stay physically inside EU datacenters, or local data laws requiring in-country storage.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Model 1</span><span class="lz-t">Active-Passive (SG Primary &rarr; EU Standby)</span><span class="lz-d">All writes go to SG; EU stays warm (or serves local reads) via async WAL replication. Simple, zero write conflicts — but EU writes still cross the ocean, and sudden failover risks RPO &gt; 0 (unreplicated tail transactions).</span></div>
  <div class="lz-step"><span class="lz-k">Model 2</span><span class="lz-t">Active-Active Multi-Leader (Both Write Same Row)</span><span class="lz-d">Both SG and EU accept local writes to the same table. Fast locally — until two users update the same seat or wallet within 180 ms, causing silent <strong>write conflicts</strong>, oversells, or lost money unless you pay cross-ocean consensus on every write (CAP theorem: Brewer 2000; Gilbert &amp; Lynch 2002 — deep dive later in <a href="/courses/distributed-systems/learn?lessonSlug=dist-5-1-cap">Distributed Systems 5.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Model 3</span><span class="lz-t">Geo-Pinned Active-Active (Home Region)</span><span class="lz-d">Both regions are live and take writes — but every user, event, or tenant has <strong>exactly one Home Region</strong> that owns its writes! VN/SG users write locally to SG; EU users write locally to EU; cross-region requests forward to the owner. Fast AND conflict-free!</span></div>
</div>

<h4>Active-Passive vs Active-Active trade-off matrix</h4>
<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Active-Passive (Warm Standby)</th>
      <th>Active-Active Multi-Leader (Async LWW)</th>
      <th>Active-Active Synchronous Quorum (3+ regions)</th>
      <th>Geo-Pinned Active-Active (Home Region)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Local read latency</strong></td>
      <td>Fast if EU has Read Replica</td>
      <td>Fast in both regions</td>
      <td>Fast at leader/leaseholder region (non-leader regions pay +1 WAN RTT for linearizable reads unless using bounded-staleness follower reads)</td>
      <td>Fast in Home Region</td>
    </tr>
    <tr>
      <td><strong>Local write latency</strong></td>
      <td>Slow for EU (+1 WAN RTT to SG)</td>
      <td>Fast locally (10–45 ms)</td>
      <td><strong>Slow everywhere</strong> (+1 WAN RTT for consensus! Note: 2 regions only give 2/2 Write-All — any outage halts writes)</td>
      <td>Fast when writing data owned by the user's Home Region (28 ms in EU); cross-region writes to SG-owned entities still pay +1 WAN RTT (208 ms)</td>
    </tr>
    <tr>
      <td><strong>Write conflicts / oversell</strong></td>
      <td>None (single writer)</td>
      <td><strong>Severe!</strong> LWW silently drops writes &amp; oversells</td>
      <td>None (strongly consistent)</td>
      <td>None (single owner per entity/tenant)</td>
    </tr>
    <tr>
      <td><strong>Typical RPO / RTO on region loss</strong></td>
      <td>RPO: seconds (async lag); RTO: minutes (promote + DNS)</td>
      <td>RPO: seconds; RTO: seconds (traffic drains to live region)</td>
      <td>RPO: ~0 (needs 3+ regions for fault-tolerant quorum); RTO: seconds</td>
      <td>RPO: seconds for pinned tenants of dead region; unaffected regions stay 100% live</td>
    </tr>
    <tr>
      <td><strong>Best suited for</strong></td>
      <td>Most SaaS &amp; e-commerce needing regional DR without multi-leader bugs</td>
      <td>Only non-financial data or CRDTs (Conflict-free Replicated Data Types — data structures that mathematically auto-merge without conflicts, like additive counters or sets: preferences, carts, likes)</td>
      <td>Global metadata / financial ledgers with 3+ regions and large budgets</td>
      <td>Global SaaS, multi-country platforms, data-residency products (most pragmatic choice)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 — Measuring regional latency, Active-Passive RPO loss &amp; Active-Active oversell on two real SQLite files</h4>
<p>Run <code>chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</code> (Node 22.13+ built-in <code>node:sqlite</code>; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). Part A computes read/write latency for VN and EU users across 4 two-region topologies (explicitly labeling 2-region synchronous replication as 2/2 <code>Sync Write-All</code> because fault-tolerant Quorum requires 3+ regions, and noting when reads/writes still cross the WAN). Part B opens <strong>two real SQLite databases</strong> (<code>region-sg.db</code> and <code>region-eu.db</code>): Experiment B1 commits 200 payment rows in SG at 40 tx/s while async WAL lags by <code>180 ms</code>, then kills SG to measure real RPO loss. Experiment B2 puts <code>10</code> concert seats in both regions, runs 14 concurrent buyers (7 SG, 7 EU) inside the <code>180 ms</code> WAN window with <code>+35 ms</code> NTP clock skew, merges with Last-Write-Wins (LWW), and contrasts the disaster with Geo-Pinned Home-Region writes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs (core excerpt)</span>
<span class="tok-comment">// Override: REPL_LAG_MS=400 INIT_STOCK=12 node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</span>

const WAN_RTT_MS = Number(process.env.WAN_RTT_MS ?? 180);
const REPL_LAG_MS = Number(process.env.REPL_LAG_MS ?? 180);
const CLOCK_SKEW_MS = Number(process.env.CLOCK_SKEW_MS ?? 35);
const INIT_STOCK = Number(process.env.INIT_STOCK ?? 10);

<span class="tok-comment">// Experiment B1: Active-Passive — only WAL records arriving at EU before SG crashes survive</span>
for (const w of walQueue) {
  if (w.arriveAt &lt;= CRASH_TIME_MS) {
    insEu.run(w.txId, w.userId, w.amount, w.committedAt);
  }
}

<span class="tok-comment">// Experiment B2: Active-Active LWW conflict resolution using skewed wall clocks</span>
const sgFinal = sgDb.prepare(&#39;SELECT * FROM seats WHERE event_id = ?&#39;).get(&#39;evt_concert&#39;);
const euFinal = euDb.prepare(&#39;SELECT * FROM seats WHERE event_id = ?&#39;).get(&#39;evt_concert&#39;);
const winner = euFinal.updated_at_ms &gt;= sgFinal.updated_at_ms ? euFinal : sgFinal;

<span class="tok-comment">// Geo-Pinned Home-Region: single conditional UPDATE at owning region SG -&gt; 0 oversell</span>
const decStmt = sgDb.prepare(
  &#39;UPDATE seats SET remaining = remaining - 1, updated_at_ms = ?, updated_by = ? WHERE event_id = ? AND remaining &gt; 0&#39;
);</code></pre>

<div class="out">=== PHAN A: DO TRE DIA LY (1 LUOT API = 1 DOC/GHI, 3 VONG CHATTY = 3 RTT) ===
Gia dinh mang tham chieu: User VN -&gt; SG = 35 ms | User EU -&gt; EU = 18 ms | SG &lt;-&gt; EU = 180 ms | Xu ly DB cuc bo = 10 ms

Mo hinh                                         VN Doc  VN Ghi  EU Doc  EU Ghi  EU 3-vong
-----------------------------------------------------------------------------------------
1 vung duy nhat (SG)                              45ms    45ms   208ms   208ms      624ms
Active-Passive (SG Primary, EU Read Replica)      45ms    45ms    28ms   208ms       84ms
Dong bo 2/2 (Sync Write-All SG+EU)*               45ms   225ms    28ms   208ms       84ms
Active-Active Geo-Pinned (Home Region)**          45ms    45ms    28ms    28ms       84ms
*  2 vung khong tao duoc quorum chiu loi (dut cap/sap 1 vung la ngung ghi); Quorum can &gt;= 3 vung. EU Doc 28ms gia dinh follower read (doc tuyen tinh tu vung khong giu leader ton +1 WAN RTT = 208ms).
** EU Ghi = 28ms chi cho du lieu thuoc vung chu EU; ghi cham thuc the ghim tai SG (nhu evt_concert o Phan B2) phai chuyen tiep ve SG va ton 208ms (+1 WAN RTT).

=== PHAN B1: ACTIVE-PASSIVE FAILOVER TREN 2 TEP SQLITE (REPL_LAG = 180 ms) ===
SG da commit truoc khi sap   : 200 giao dich
EU nhan kip WAL (lag 180ms) : 192 giao dich
RPO thuc te (du lieu mat)    : 8 giao dich (1,200,000 VND) da bao 200 OK cho khach nhung BIEN MAT sau failover!
Canh bao Split-Brain: neu SG song lai truoc khi bi co lap (fencing) va nhan ghi moi dong thoi voi EU, hai vung sinh ra 2 lich su xung dot cung tx_id!

=== PHAN B2: ACTIVE-ACTIVE (LWW) VS GEO-PINNED TREN 2 TEP SQLITE (TON KHO = 10) ===
1) Active-Active Multi-Leader + LWW (dong ho EU lech +35 ms):
   SG chot don cuc bo : 7 ve (ton kho SG con 3, ts=2105)
   EU chot don cuc bo : 7 ve (ton kho EU con 3, ts=2140)
   Sau dong bo LWW    : ban ghi thang la eu_buyer_7 -&gt; DB ghi con 3 ghe!
   HAU QUA THAT       : da ban 14/10 ghe -&gt; BAN VUOT (oversell) 4 ghe, va mat sach 7 lenh tru cua SG!

2) Geo-Pinned Home-Region (evt_concert ghim tai SG -&gt; khach EU chuyen tiep ve SG ton 208 ms de doi lay 0 ban vuot):
   Chot thanh cong    : 10/10 ve | Tu choi het ve (409): 4 | Ton kho cuoi: 0 | Oversell: 0

Thoi gian chay 2 tep SQLite that: 250.9 ms (mot lan chay tren may soan).</div>

<p><em>(Measured on the authoring machine — macOS arm64, Node v26.8.1, one run; execution time varies by SSD while the transaction counts are exact.)</em> Look closely at Part A's footnotes and Experiment B2 — they explain why senior engineers grimace whenever a candidate casually says "let's make the payment/booking database Active-Active across regions":</p>
<ul>
  <li><strong>2-region synchronous writes are NOT fault-tolerant Quorum:</strong> with only SG + EU, a majority is <code>2/2</code> (<code>Sync Write-All</code>) — cutting the cable or losing one region halts writes everywhere. True consensus quorum requires <strong>3+ regions</strong>, and even then linearizable reads are only fast (<code>28 ms</code>) at the leader/leaseholder region (non-leader regions pay <code>+1 WAN RTT = 208 ms</code> unless accepting bounded-staleness follower reads).</li>
  <li><strong>LWW oversells and loses updates:</strong> in Part B2, both SG and EU honestly checked <code>remaining &gt; 0</code> locally and approved <code>7</code> orders each — confirming <strong>14 tickets for a 10-seat concert</strong> (4 oversold!). When LWW synchronized the two rows, EU's clock was <code>+35 ms</code> ahead, so EU's row (<code>remaining = 3</code>) completely overwrote SG's 7 decrements — leaving the database claiming <strong>3 seats are still available</strong> when 14 people already hold paid tickets!</li>
  <li><strong>Geo-Pinned Home-Region makes the trade-off explicit:</strong> Part A's <code>28 ms</code> EU write applies <em>only</em> when an EU user writes to an entity owned by EU (such as an EU event or EU tenant). In Part B2, because <code>evt_concert</code> is pinned to SG, EU buyers forward their writes to SG and pay <code>208 ms</code> (+1 WAN RTT) — confirming exactly <code>10/10</code> seats, cleanly rejecting <code>4</code> with HTTP <code>409</code>, and achieving <strong>0 oversells</strong>. (For deep wallet ledgers and ticket anti-double-booking locks, see <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Active-Active Multi-Leader + Last-Write-Wins as "free high availability" for money or inventory.</strong> Wall-clock timestamps across datacenters are never perfectly synchronized (NTP drift of tens of milliseconds is routine). Under async multi-leader replication, LWW silently discards valid writes and violates uniqueness/balance invariants — and under Active-Passive failover, failing to <strong>fence</strong> (isolate/shut down) the old primary before promoting standby causes <strong>split-brain</strong>, where two primaries accept conflicting writes for the same IDs. Use Active-Passive with strict fencing for regional DR, or <strong>Geo-Pinned Home-Region</strong> when you genuinely need local writes on multiple continents.</p></div>

<h3>4. Cell-Based Architecture: watertight bulkheads to limit Blast Radius</h3>

<p>Even if you shard your database and deploy in multiple regions, one terrifying problem remains: <strong>what happens when a bad code deploy, a bad config push, a noisy neighbor, or a database bug hits your shared cluster?</strong> Think of a modern ocean ship divided into <strong>watertight bulkheads (sealed compartments)</strong>. If a reef tears a hole in Compartment #2, the steel doors seal it off so the ship stays afloat. Without bulkheads, one small hole floods the entire hull.</p>

<p>In system design, those watertight compartments are called <strong>Cells</strong> — formalized in AWS's official Well-Architected whitepaper, <em>"Reducing the Scope of Impact with Cell-Based Architecture"</em>. A <strong>Cell</strong> is a complete, independent, self-contained copy of the entire application stack (App servers + Cache + Queue + Primary/Replica DB) serving a fixed subset of tenants or users. Crucially, <strong>Cell 0 and Cell 1 share NOTHING on the data path</strong> — no shared Redis, no shared database, no shared message broker.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">DNS / CDN Edge</span><span class="lz-v">Terminates TLS near the user and routes traffic to the regional entry point.</span></div>
  <div class="lz-layer"><span class="lz-k">Thin Cell Router (Data Plane Entry)</span><span class="lz-v">Ultra-thin, stateless, rarely changed proxy. Extracts the <strong>partition key</strong> (e.g., <code>tenant_id</code> / subdomain), looks up a static/cached map, and forwards directly to one Cell. Zero business logic!</span></div>
  <div class="lz-layer"><span class="lz-k">Control Plane (Strictly Decoupled)</span><span class="lz-v">Handles onboarding new tenants, billing, wave deployments, and config rollout. If the Control Plane goes down, <strong>all existing Cells keep serving users uninterrupted</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cell 0 (Canary / Internal) · Cell 1 · … · Cell N-1</span><span class="lz-v">Each Cell owns its own LB + App + Redis + Queue + PostgreSQL. Each Cell has a <strong>hard maximum size</strong> (fixed ceiling on tenants/QPS) — when full, you never make the Cell bigger; you stamp out a new Cell!</span></div>
</div>

<div class="note-ct"><strong>Real incident lesson from cuongthai.com (18/08/2026):</strong> One backend deploy accidentally built the Docker image using the wrong Dockerfile (Alpine/musl base paired with a glibc Prisma engine). Build passed, push passed, container swap passed — and the backend entered an infinite crash loop, causing <strong>502 errors across the entire API for roughly seven minutes</strong>. On a single shared deployment, blast radius is <strong>100%</strong>. With Cell-Based Architecture + <strong>Wave Deployments</strong> (roll out to Cell 0 first, run smoke-tests and watch 5xx rates for 10 minutes before touching Cell 1..N), that exact broken image stops at Cell 0 — protecting ~90% of users completely!</div>

<h4>What makes a Cell Router safe? Keep it boring and tiny</h4>
<p>Every Cell shares one unavoidable dependency: the <strong>Cell Router</strong> standing in front of them. If the router crashes or runs heavy business logic, all <em>N</em> cells disappear together. Therefore, production Cell Routers contain almost zero code — only a deterministic mapping from partition key to Cell origin <em>(illustrative TypeScript edge router — not executed here because the sandbox blocks local HTTP sockets; its blast-radius math is measured live in Demo 3 below)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative ultra-thin Cell Router (e.g., Cloudflare Worker / Envoy / minimal proxy)</span>
<span class="tok-comment">// Rule: NO database queries, NO complex business logic, rarely deployed.</span>
<span class="tok-comment">// Never use raw hash % CELL_ORIGINS.length for stateful Cells — route through fixed Logical Buckets!</span>
const LOGICAL_BUCKETS = 1024;
const CELL_ORIGINS: readonly string[] = [
  <span class="tok-string">'https://cell-0.internal.example'</span>,
  <span class="tok-string">'https://cell-1.internal.example'</span>,
  <span class="tok-string">'https://cell-2.internal.example'</span>,
  <span class="tok-string">'https://cell-3.internal.example'</span>,
];

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i &lt; input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) &gt;&gt;&gt; 0;
  }
  return hash;
}

export function routeToCell(
  tenantId: string,
  bucketToCell: readonly number[],          <span class="tok-comment">// Fixed 1,024-slot table: adding cell-4 only reassigns migrated buckets</span>
  overrideMap: ReadonlyMap&lt;string, number&gt;, <span class="tok-comment">// Map.get() avoids prototype collisions like tenantId = "constructor"</span>
): { cellId: number; origin: string } {
  const bucket = fnv1a32(tenantId) % LOGICAL_BUCKETS;
  const cellId = overrideMap.get(tenantId) ?? bucketToCell[bucket];
  return { cellId, origin: CELL_ORIGINS[cellId] };
}</code></pre>

<h4>Bonus weapon: Shuffle Sharding (combinatorial isolation against noisy neighbors)</h4>
<p>With 8 plain cells, if a noisy or malicious tenant (<code>tenant-0</code>) saturates its cell's worker pool, API gateway, or queue, roughly <code>1/8 = 12.5%</code> of innocent tenants sharing that cell go down with it. What if instead of assigning each tenant to 1 cell, you assign each tenant to a <strong>unique subset of 2 cells out of 8</strong> — specifically for <strong>stateless workers, API gateways, queues, or multi-copy data</strong> (not independent un-replicated Primary DBs, which cannot transparently take over each other's state)? There are <code>C(8, 2) = 28</code> distinct pairs! Now even if <code>tenant-0</code> saturates both of its assigned cells, an innocent tenant loses total availability <em>only if</em> it happens to share the <strong>exact same pair</strong> — dropping total-outage probability from <code>1/8 (12.5%)</code> down to <code>1/28 (3.6%)</code>, while tenants sharing just 1 cell keep serving via their remaining healthy cell! (You will study shuffle sharding in full detail when <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-6-3-cell-shuffle">Cloud Architecture 6.3</a> opens.)</p>

<h4>Demo 3 — Blast radius comparison (Shared vs Cell vs Shuffle Sharding) &amp; 5-Stage TCO reality check</h4>
<p>Run <code>chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code> (pure Node 22+). Part A models 400 tenants (100,000 users) across 8 cells under three real failures: a broken Docker image caught in Wave 1 (Cell 0), a noisy neighbor saturating its assigned stateless worker/gateway/queue tier, and a Cell Router bug. Part B prints a transparent reference table comparing infrastructure cost and minimum team size from Stage 1 all the way to Stage 5:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs (core excerpt)</span>
<span class="tok-comment">// Override: CELL_COUNT=16 TENANT_COUNT=400 CELLS_PER_TENANT=2 node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</span>

const CELL_COUNT = Number(process.env.CELL_COUNT ?? 8);
const TENANT_COUNT = Number(process.env.TENANT_COUNT ?? 400);
const CELLS_PER_TENANT = Number(process.env.CELLS_PER_TENANT ?? 2);

<span class="tok-comment">// Incident 1 (Wave 1 = Cell 0) on Shuffle Sharding: 0 total outage when k &gt; 1, only degraded if Cell 0 is in tenant's pair</span>
for (let t = 0; t &lt; TENANT_COUNT; t++) {
  const hit = shuffleCellsOf[t].includes(0) ? 1 : 0;
  if (hit === shuffleCellsOf[t].length) shuffleWave1Total++;
  else if (hit &gt; 0) shuffleWave1Degraded++;
}

<span class="tok-comment">// Incident 2 (noisy neighbor on stateless worker/queue tier): count innocent tenants sharing ALL k cells vs 1 cell</span>
const noisyShuffleSet = new Set(shuffleCellsOf[noisyTenant]);
for (let t = 1; t &lt; TENANT_COUNT; t++) {
  const overlap = shuffleCellsOf[t].filter((c) =&gt; noisyShuffleSet.has(c)).length;
  if (overlap === shuffleCellsOf[t].length) affectedShuffleTotal++;
  else if (overlap &gt; 0) affectedShuffleDegraded++;
}</code></pre>

<div class="out">=== PHAN A: SO SANH VUNG ANH HUONG (BLAST RADIUS) KHI CO SU CO ===
He thong: 400 to chuc (tenant) = 100,000 nguoi dung | 8 Cell doc lap | Shuffle Sharding: 2 cell/tenant (C(8,2) = 28 to hop)

Su co thuc chien                            Shared (Stage 4)        Cell (8 o)     Shuffle (2/8)
------------------------------------------------------------------------------------------------
1. Deploy anh loi (Wave 1 = Cell 0)           100.0% (400 T)      12.3% (49 T)        0.0% (0 T)
   (trong do Shuffle giam hieu nang)                       -                 -      22.5% (90 T)
2. Hang xom on ao (nghen worker/queue)        100.0% (399 T)       9.3% (37 T)       4.0% (16 T)
   (trong do Shuffle giam hieu nang)                       -                 -     45.1% (180 T)
3. Cell Router sap / bug toan cuc             100.0% (400 T)    100.0% (400 T)    100.0% (400 T)

Giai thich Su co 1: Wave deploy chan anh loi ngay tai Cell 0: Cell thuong chi cham 12.3% (49 T = 12,250 user, bao ve 87,750 user); Shuffle (2/8) co 0.0% (0 T) sap hoan toan va 22.5% (90 T) giam hieu nang do mat 1/2 cell nhung van chay bang cell con lai.
Giai thich Su co 2: Khi tenant-0 lam nghen tang worker/gateway/queue khong trang thai cua rieng no, Shuffle (2/8) chi co 16 tenant vo toi trung CA 2 cell (xac suat ly thuyet 1/28 = 3.6%) bi mat ket noi hoan toan; 180 tenant chi mat 1 cell va van phuc vu qua cell con lai.
Giai thich Su co 3: Cell Router la tang dung chung duy nhat -&gt; phai SIEU MONG, tinh va it thay doi nhat co the.

=== PHAN B: TONG CHI PHI &amp; DO PHUC TAP TU GIAI DOAN 1 -&gt; GIAI DOAN 5 (GIA DINH THAM CHIEU) ===
Luu y: Day la chi phi ha tang uoc tinh theo quy mo tuong ung de thay BUOC NHAY do phuc tap, khong phai bang gia co dinh.

Giai doan                                           Ha tang uoc tinh       Doi toi thieu  Phu hop khi
----------------------------------------------------------------------------------------------------------------------------------
Giai doan 1 (1 VPS)                                  $15 - $40/thang               1 dev  cuongthai.com, MVP, do an, &lt; 10k DAU
Giai doan 2 (Tach DB + R2 + CDN)                    $50 - $200/thang           1 - 2 dev  San pham dang tang truong, 10k - 50k DAU
Giai doan 3 (Stateless + LB)                       $200 - $800/thang           2 - 5 dev  Zero-downtime deploy, 50k - 200k DAU
Giai doan 4 (Cache + Replica + Queue)            $800 - $5.000/thang          5 - 15 dev  LabFlow 50 truong, 200k - 2M+ DAU
Giai doan 5 (Shard + Multi-Region + Cell)  $15.000 - $100.000+/thang  20+ dev + SRE 24/7  Mang xa hoi/chat/cloud toan cau, &gt; 5M DAU hoac luat cu tru</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Fake Cells" (hidden shared dependencies).</strong> A team proudly draws 8 independent cells on a slide — yet all 8 cells call the same shared Redis cluster for feature flags, or the same central authentication database, or depend synchronously on the Control Plane on every request. The day that shared dependency hiccups, all 8 cells fail together in lockstep! Real cell isolation requires a brutal audit: <em>if I unplug Cell 0 and the Control Plane right now, do Cells 1–7 still serve 100% of their traffic?</em></p></div>

<h3>5. Most products NEVER get here — and that is good news</h3>

<p>Step back and look at Demo 3 Part B alongside Demo 1 Part A. Notice the massive cliff between Stage 4 and Stage 5:</p>
<ul>
  <li><strong>Infrastructure cost jumps an order of magnitude</strong> — running multiple shards across multiple regions (with HA replicas, cross-region egress fees, isolated cells, and 24/7 observability) pushes monthly bills from a few thousand dollars into tens of thousands of dollars, plus the far bigger hidden bill: <strong>a dedicated team of 20+ engineers and 24/7 SRE on-call</strong>.</li>
  <li><strong>Most real products live comfortably in Stages 1–4 for their entire lifetime:</strong> <code>cuongthai.com</code> runs on 1 VPS (6 GB RAM) + Cloudflare R2 + Cloudflare CDN (Stage 1–2) and handles daily student traffic effortlessly. Even our capstone project, <strong>LabFlow AI scaled to 50 universities</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Lesson 13.1</a>), peaks around ~104 writes/s in Demo 1 Part A — Stage 4 (CDN + Redis + Read Replica + Queue + monthly PostgreSQL partitioning for IoT readings) covers it cleanly with full ACID transactions!</li>
  <li><strong>Who genuinely needs Stage 5?</strong> Global-scale messaging/social platforms — for example, <strong>Discord</strong> publicly documented moving from MongoDB to Cassandra in 2017 to store billions of messages and later to ScyllaDB in 2023 to store trillions of messages (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>) — cloud providers, global payment processors, and multi-continent SaaS products bound by strict data residency laws or 99.99%+ SLOs (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>).</li>
</ul>

<p>The mark of a junior engineer is wanting to shard and go Active-Active on every whiteboard. The mark of a senior engineer is <strong>knowing exactly how Stage 5 works, designing today's APIs so they don't block Stage 5 later, and having the discipline to stay at Stage 2–4 until real measurements force the jump</strong>.</p>

<h3>6. What if…? And the attacker's view at Stage 5</h3>

<p>Stage 5 protects you from single-machine ceilings — yet opens brand-new failure modes and attack surfaces:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a whale tenant grows 10&times; overnight and overloads Shard 2?</div><div class="lz-nsub">With Logical Buckets, you spin up a dedicated shard, start <strong>dual-write &rarr; backfill &rarr; verify &rarr; atomic bucket cutover</strong> (zero-downtime migration covered in <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>), or split that tenant's hot table using composite key salting.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the undersea cable between SG and EU drops for 15 minutes?</div><div class="lz-nsub">In Active-Passive, EU detects timeout — <strong>do NOT auto-promote blindly</strong> without strict fencing / lease revocation, otherwise SG keeps accepting writes and creates split-brain. In Geo-Pinned Active-Active, SG users keep working in SG and EU users keep working in EU; only cross-region actions degrade gracefully.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a bad config flag rolls out via the Control Plane to all Cells at once?</div><div class="lz-nsub">If every Cell polls the same global feature-flag file simultaneously, one broken regex crashes all 8 Cells in the same minute! Defense: <strong>wave-gated config rollouts</strong> — Cell 0 pulls new config first and bakes before Cell 1..N ever see it.</div></div></div>
</div>

<h4>How attackers exploit Stage 5 architectures — and how to defend</h4>
<ul>
  <li><strong>Algorithmic Hash-Flooding / Hot-Shard DoS:</strong> If your sharding function uses a predictable non-secret hash (like plain CRC32 or known modulo) on a user-controlled key, an attacker crafts thousands of fake accounts or keys that all land on <strong>Shard 0</strong>, knocking out 1/<em>N</em> of your users with tiny bandwidth. <em>Defense:</em> hash with a keyed/salted function (e.g., HMAC-SHA256 with a server-side secret) or map tenants via an explicit directory table, plus per-tenant rate limits at the edge.</li>
  <li><strong>Cross-Region Double-Spend Race (Active-Active Arbitrage):</strong> On a naive async multi-leader wallet or coupon system, an attacker sends two simultaneous <code>POST /withdraw</code> or <code>POST /redeem</code> requests — one routed to Singapore, one to Frankfurt — inside the 180 ms replication window to spend the same balance twice (the exact bug you saw in Demo 2 Part B2!). <em>Defense:</em> never allow concurrent multi-region writes to the same monetary/inventory balance; enforce Geo-Pinned Home-Region ownership plus strict database constraints (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>).</li>
  <li><strong>Noisy-Neighbor Poison Pill:</strong> One tenant uploads a malformed query or triggers a burst that saturates shared database connections or worker threads. <em>Defense:</em> strict per-tenant quotas, statement timeouts, Cell isolation, and Shuffle Sharding so one abusive tenant cannot drag down the whole platform.</li>
  <li><strong>Cell Router Enumeration &amp; Bypass:</strong> If internal Cell endpoints (<code>cell-0.internal…</code>) are accidentally exposed to the public internet without mTLS/firewall rules, attackers bypass edge WAF and rate limits to hit a Cell directly. <em>Defense:</em> cells live strictly on private networks and only accept authenticated traffic from the Cell Router / Edge.</li>
</ul>

<h3>7. How companies actually do this in production</h3>

<ul>
  <li><strong>Write a Cost + Trigger ADR before touching Stage 5:</strong> Before approving sharding or multi-region, engineering leaders require a Design Doc / ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>) answering: <em>"Have we exhausted vertical scale-up, query tuning, partitioning, and functional splits? What exact metric (write QPS, disk TB, p99 latency, legal mandate) forces Stage 5 right now, and how much extra infra + headcount does it cost?"</em></li>
  <li><strong>Use managed / battle-tested engines instead of hand-rolling sharding:</strong> Few teams write custom shard routers from scratch anymore. They reach for proven layers like Citus (PostgreSQL extension), Vitess (MySQL sharding), CockroachDB/Spanner (distributed SQL), or DynamoDB/Cassandra/ScyllaDB (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a>) — and follow the dual-write &rarr; backfill &rarr; shadow-read &rarr; cutover migration playbook (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</li>
  <li><strong>Game Days (failover drills) on schedule:</strong> An Active-Passive DR region that has never been failed over is a myth — on the day the primary actually dies, stale DNS TTLs, missing secrets, or forgotten migrations block recovery. Mature SRE teams run scheduled regional evacuation drills (Game Days) and verify real RTO/RPO against targets.</li>
  <li><strong>Hard Cell Sizing + Wave Rollouts:</strong> Teams define a strict ceiling per Cell (e.g., max 50 tenants or 2,000 QPS), run automated canary checks on Cell 0, and enforce automatic rollback if error rate or p99 crosses threshold before Wave 2 begins.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Our startup has 10,000 daily active users on one PostgreSQL server and queries are getting slow. Should we shard the database into 4 shards?"</em>
    <ul>
      <li><strong>Model answer:</strong> No! 10,000 DAU is tiny for one PostgreSQL server. First profile slow queries, add missing indexes, verify connection pooling (PgBouncer), add caching/read replicas (Stage 4), or scale up vertically. Sharding destroys cross-shard JOINs and adds huge operational cost without fixing bad queries.</li>
      <li><strong>Follow-up "why":</strong> "Then what metric would actually convince you to shard?" (Sustained peak write QPS or hot working-set size exceeding the largest practical single primary even after query tuning, partitioning, and functional splits.)</li>
      <li><strong>Common mistake:</strong> Jumping straight to "Yes, let's shard by <code>user_id</code>" — signals you have never measured real database load.</li>
    </ul>
  </li>
  <li><strong>Junior:</strong> <em>"We currently have 4 database shards using <code>hash(user_id) % 4</code> and need to add a 5th shard. What goes wrong, and how should we design routing instead?"</em>
    <ul>
      <li><strong>Model answer:</strong> With <code>% N</code>, changing <code>N</code> from 4 to 5 changes the destination of roughly 80% of all keys (79.8% in our Demo 1), triggering a massive data migration storm. Instead, use <strong>Consistent Hashing with virtual nodes</strong> or a <strong>fixed Logical Bucket / Directory table</strong> (e.g., 1,024 buckets or 16,384 slots) so adding shard #5 moves only ~20% (<code>1/5</code>) of keys.</li>
      <li><strong>Follow-up "why":</strong> "Why do we need virtual nodes in Consistent Hashing?" (Without virtual nodes, 4–5 physical points on the hash ring land unevenly, creating huge load skew across shards; 100–200 virtual nodes per shard smooths distribution.)</li>
      <li><strong>Common mistake:</strong> Answering "Consistent Hashing moves 0 keys when adding a shard" — wrong; it moves the theoretical minimum <code>1/N_new</code> of keys, not zero!</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>"We are expanding our booking/wallet app from Singapore to Europe. Should we deploy Active-Active Multi-Leader PostgreSQL across both regions so writes are fast everywhere?"</em>
    <ul>
      <li><strong>Model answer:</strong> Not for the same booking or wallet row! Async multi-leader with Last-Write-Wins causes silent oversells and lost balance updates when concurrent writes arrive within the ~180 ms ocean RTT (as proven in Demo 2 Part B2), while synchronous cross-ocean quorum slows <em>every</em> write by +180 ms. The pragmatic design is <strong>Geo-Pinned Active-Active (Home Region)</strong>: EU tenants/events own writes in EU, Asia tenants/events own writes in SG, and cross-region requests forward to the entity's Home Region.</li>
      <li><strong>Follow-up "why":</strong> "What if an Active-Passive primary in Singapore crashes — why can't we just promote Frankfurt immediately without worrying?" (Two risks: async replication lag means RPO &gt; 0 lost tail commits, and if Singapore wakes back up without fencing, both regions accept writes and create split-brain.)</li>
      <li><strong>Common mistake:</strong> Claiming "Active-Active gives zero latency AND strong global consistency at the same time" — violates the speed of light and CAP theorem.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"How is Cell-Based Architecture different from just sharding the database, and what is the single biggest mistake teams make when adopting Cells?"</em>
    <ul>
      <li><strong>Model answer:</strong> Database sharding isolates only the data tier; a broken app deploy, shared Redis outage, or noisy queue still takes down 100% of users. A Cell isolates the <strong>entire stack</strong> (App + Cache + Queue + DB) per fixed subset of tenants, capping blast radius to <code>1/N</code> during bad deploys (via Wave rollouts) and noisy-neighbor incidents. The biggest mistake is building "Fake Cells" — leaving hidden shared dependencies (shared Redis, synchronous Control Plane calls, or business logic inside the Cell Router) that re-create a 100% single point of failure.</li>
      <li><strong>Follow-up "why":</strong> "How does Shuffle Sharding improve further on plain Cells?" (Assigning each tenant <em>k</em> of <em>N</em> cells gives <code>C(N, k)</code> combinations, reducing the chance two tenants share all cells — e.g., from 12.5% to 3.6% for 2-of-8 — so a noisy neighbor rarely causes total outage for innocent tenants.)</li>
      <li><strong>Common mistake:</strong> Treating Cells as "just microservices" — microservices split by <em>feature</em> (horizontally coupled), whereas Cells stamp out complete vertical copies split by <em>customer subset</em>.</li>
    </ul>
  </li>
</ol>

<h3>Running all 3 demos step by step on your machine</h3>
<p>Every number in this lesson was produced locally with zero external packages (Node 22.13+ runs <code>node:sqlite</code> out of the box; on Node 22.5–22.12 add <code>--experimental-sqlite</code> before Demo 2):</p>
<pre><code class="language-bash"><span class="tok-comment"># Run all three Stage 5 demos from the workspace root</span>
node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs
node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs
node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Scale from 8 to 9 shards with a 55% whale tenant:</strong> Run <code>SHARDS_BEFORE=8 SHARDS_AFTER=9 VNODES=200 HOT_SHARE=0.55 node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</code>. Compare how many keys Modulo moves (<code>88.9%</code>!) vs Consistent Hashing (<code>9.4%</code>) and Logical Buckets (<code>11.0%</code>), and check how key salting drops <code>shard-2</code> from <code>171.1%</code> overload down to <code>36.3%</code>.</li>
    <li><strong>Double replication lag and change stock size:</strong> Run <code>REPL_LAG_MS=400 INIT_STOCK=12 node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</code>. Record how RPO data loss jumps from <code>8</code> to <code>16</code> transactions (<code>2,400,000 VND</code>), and verify that Active-Active LWW still oversells <code>2</code> seats while Geo-Pinned stays at <code>0</code> oversells.</li>
    <li><strong>Double the Cell count to 16:</strong> Run <code>CELL_COUNT=16 TENANT_COUNT=400 CELLS_PER_TENANT=2 node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code>. Observe how plain Cell Wave 1 blast radius drops to <code>5.3%</code> (<code>21</code> tenants), while Shuffle Sharding (<code>2/16</code>) has <code>0.0%</code> total outage and <code>11.3%</code> (<code>45</code> tenants) degraded on Wave 1, and noisy-neighbor total outage drops to just <code>1.0%</code> (4 innocent tenants out of 399, matching <code>1/C(16,2) = 1/120</code>).</li>
    <li><strong>Stage 5 Readiness Memo for LabFlow (50 universities):</strong> Write a short 6-line ADR answering: (a) Based on Demo 1 Part A, should LabFlow shard its core PostgreSQL database today? Why or why not? (b) Which single table in LabFlow should use Gate 3 monthly partitioning + R2 archive first? (c) If LabFlow expands to partner universities in Europe with EU data residency rules, which multi-region model from Section 3 should you pick?</li>
  </ol>
  <p><strong>Done when:</strong> All 3 override commands complete cleanly on your machine with matching percentages, you can explain to a teammate why LWW oversold tickets in Demo 2, and your LabFlow ADR chooses Stage 4 + partitioning for 50 universities and Geo-Pinned Home-Region if EU residency becomes mandatory.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Horizontal sharding</span><span class="v">Splitting one large database into multiple independent database servers, each holding a subset of rows chosen by a shard key.</span></div>
  <div class="kv"><span class="k">Table partitioning</span><span class="v">Splitting a large table into smaller sub-tables (e.g., by month) inside the <em>same</em> database server to keep indexes in RAM and drop old data fast.</span></div>
  <div class="kv"><span class="k">Consistent hashing &amp; virtual nodes</span><span class="v">Ring-based key routing with multiple virtual points per shard so adding a shard moves only ~<code>1/N</code> of keys with low skew.</span></div>
  <div class="kv"><span class="k">Hot shard</span><span class="v">A single overloaded shard caused by a skewed shard key or whale tenant, crashing performance even when other shards are idle.</span></div>
  <div class="kv"><span class="k">RPO &amp; RTO</span><span class="v">Recovery Point Objective (max tolerable data loss in time) and Recovery Time Objective (max tolerable outage duration) during disaster failover.</span></div>
  <div class="kv"><span class="k">Split-brain</span><span class="v">Two regions or nodes both believing they are the active primary at the same time, creating conflicting divergent write histories.</span></div>
  <div class="kv"><span class="k">Geo-Pinned Active-Active</span><span class="v">Multi-region model where every region is live, but each user/tenant writes to exactly one owning Home Region to avoid write conflicts.</span></div>
  <div class="kv"><span class="k">Cell-based architecture &amp; Blast Radius</span><span class="v">Isolating full independent copies of the stack behind a thin Cell Router so deploys or noisy neighbors only affect <code>1/N</code> of users.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Exhaust Gates 1–4 before sharding:</strong> query/index tuning, vertical scale-up, native table partitioning + R2 cold archiving, and functional splits carry almost all products far past hundreds of thousands of users while preserving ACID and JOINs.</li>
  <li><strong>Never route persistent shards with raw <code>hash(k) % N</code>:</strong> scaling 4 &rarr; 5 relocated <code>79.8%</code> of keys in Demo 1, whereas Consistent Hashing (<code>20.2%</code>) and Logical Buckets (<code>19.7%</code>) stayed near the <code>20.0%</code> minimum — and watch out for Hot Shards via dedicated buckets or composite key salting.</li>
  <li><strong>Multi-region is governed by the speed of light and CAP:</strong> Active-Passive keeps writes conflict-free but risks async RPO loss (<code>8/200</code> payments lost at 180 ms lag in Demo 2) and split-brain without fencing; Active-Active LWW silently oversold <code>4/10</code> concert seats under 35 ms clock skew; <strong>Geo-Pinned Home-Region</strong> gives both local speed and zero write conflicts.</li>
  <li><strong>Cell-Based Architecture caps Blast Radius like watertight ship bulkheads:</strong> Wave deploys stopped a broken image at <code>12.3%</code> (Cell 0) on plain Cells — and <code>0.0%</code> total outage (<code>22.5%</code> degraded) on Shuffle <code>2/8</code> — instead of <code>100%</code> in Demo 3, while Shuffle Sharding cut total-outage collateral damage from a noisy neighbor on stateless workers/queues down to <code>4.0%</code> — provided the Cell Router stays ultra-thin and Cells share nothing on the data path.</li>
  <li><strong>Most products never reach Stage 5:</strong> design your APIs to stay shard-ready early, but only pay Stage 5's massive infrastructure and 24/7 SRE bill when measured write ceilings, global latency, or legal residency truly demand it.</li>
  <li>Next up — put all five stages together in <a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">Lesson 2.6 — Chapter 2 Lab &amp; Project Milestone 2</a>, where you design the complete scaling roadmap for LabFlow AI.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Official whitepaper defining Cells, thin Cell Routers, Control Plane decoupling, sizing limits, and wave deployments.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Production engineering articles on shuffle sharding, workload isolation, multi-region resilience, and avoiding fallback/failover traps.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real-world case study of a system that genuinely reached Stage 5 sharding, hot partitions, and migrating from Cassandra to ScyllaDB.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Declarative table partitioning (<code>PARTITION BY RANGE/LIST/HASH</code>), <code>DETACH PARTITION CONCURRENTLY</code>, and replication internals.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Managing critical state, disaster recovery drills, progressive rollouts, and why complexity is the enemy of reliability.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Phá trần một CSDL chính và một vùng địa lý</span>
<h2>Giai đoạn 5: phân mảnh, nhiều vùng và kiến trúc cell</h2>
<p class="lead">Kết thúc Giai đoạn 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a>), cache nhiều tầng, bản sao đọc và hàng đợi đẩy MỘT cơ sở dữ liệu chính đi xa đến kinh ngạc — cho tới khi bạn đụng một trong ba bức tường vật lý cứng: <strong>một máy chủ CSDL chính không còn gánh nổi tốc độ ghi hoặc dung lượng đĩa</strong>, <strong>tốc độ ánh sáng khiến một vùng địa lý quá chậm hoặc quá rủi ro cho người dùng toàn cầu</strong>, hoặc <strong>một lỗi code/deploy hỏng có thể kéo sập 100% khách hàng cùng lúc</strong>. Giai đoạn 5 giải ba bức tường đó bằng <strong>phân mảnh (sharding)</strong>, <strong>kiến trúc nhiều vùng (multi-region)</strong> và <strong>kiến trúc cell (cell-based architecture)</strong> — đồng thời dạy bài học đắt giá nhất của kỹ sư senior: <em>vì sao đa số sản phẩm không bao giờ chạm tới đây, và nhảy lên quá sớm sẽ âm thầm giết chết đội nhỏ</em>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design — 9.4 Định danh, phân trang và bộ lọc sống sót qua sharding</a> và <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster: 16384 ô và cái giá của chúng</a>: bạn đã biết vì sao bộ đếm tự tăng và phân trang offset vỡ khi qua nhiều mảnh, vì sao API nên đặt khoá phân mảnh trong đường dẫn và phân trang bằng cursor, và cách Redis Cluster chia khoá vào 16.384 ô băm (hash slot). Bài này <strong>không</strong> lặp lại các bài đo ID/cursor đó — thay vào đó, ta đi sâu ở <strong>tầm quyết định kiến trúc hệ thống</strong>: thang kiểm 5 bước trước khi dám shard, toán chia lại mảnh và xử lý mảnh nóng (hot shard), so sánh Active-Passive với Active-Active chạy thật trên 2 tệp SQLite, giới hạn vùng ảnh hưởng bằng kiến trúc cell, và bảng giá vận hành thật sự của Giai đoạn 5.</p></div>

<h3>1. Khi nào THẬT SỰ cần phân mảnh (sharding)? (Thang kiểm 5 cửa trước khi chia)</h3>

<p>Tiếp nối hình ảnh bếp ăn từ Giai đoạn 1–4. Bạn đã có tủ đồ làm sẵn nhiều tầng (Cache), bản sao sổ thực đơn (Read Replica) và thanh treo phiếu order (Queue). Thế nhưng cuốn sổ ghi đơn chính (Primary PostgreSQL) cuối cùng cũng nghẽn — không phải vì đọc, mà vì <strong>tốc độ ghi và tổng dung lượng lưu trữ</strong> (nhớ <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a> Demo 2 Phần A: khi tỉ lệ ghi lên 35%–50%, thêm Read Replica không còn tác dụng vì mọi bản sao đều phải chạy lại 100% nhật ký ghi WAL của máy chính!). Trong liên tưởng nhà kho, <strong>phân mảnh ngang (horizontal sharding)</strong> giống như việc chia một nhà kho khổng lồ thành 4 nhà kho riêng biệt theo chữ cái đầu tên khách hàng (A–F, G–M, N–S, T–Z), mỗi kho có thủ kho và cuốn sổ cái riêng nằm ở bốn toà nhà khác nhau.</p>

<p>Nghe rất oai — vậy sao các kiến trúc sư dày dạn luôn coi phân mảnh ngang là <strong>lựa chọn cuối cùng</strong>? Bởi ngay khoảnh khắc bạn tách một cơ sở dữ liệu thành <em>N</em> cơ sở dữ liệu độc lập, bạn mất ngay phép nối bảng <code>JOIN</code> xuyên mảnh, mất giao dịch ACID xuyên mảnh, mất khoá ngoại đơn giản, mất sao lưu một lệnh và mất việc chạy migration schema gọn gàng. Trước khi chấp nhận đóng "thuế phức tạp" vĩnh viễn đó, hãy đi qua <strong>bốn cửa rẻ hơn rất nhiều</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Sửa truy vấn, chỉ mục &amp; pool kết nối</span><span class="lz-d">Diệt truy vấn N+1, thêm chỉ mục ghép còn thiếu, dọn phình bảng và đặt PgBouncer (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>). Thường giải phóng gấp 5&times;–20&times; sức tải mà tốn 0 đồng tiền máy.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Nâng cấp dọc (vertical scaling — mua máy to hơn)</span><span class="lz-d">Một máy PostgreSQL đời mới (32–64 vCPU, 128–256 GB RAM, ổ NVMe nhanh) gánh hàng nghìn lệnh ghi/giây và bảng vài terabyte mà vẫn giữ nguyên ACID và <code>JOIN</code>. Thuê máy to rẻ hơn nhiều so với trả lương 2 kỹ sư senior ngồi bảo trì cụm shard.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Phân vùng bảng (table partitioning) + lưu kho lạnh</span><span class="lz-d">Chia bảng log/cảm biến khổng lồ thành các phân vùng theo tháng ngay trên <em>cùng một</em> máy PostgreSQL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) để chỉ mục nóng nằm gọn trong RAM, rồi xuất phân vùng cũ sang kho rẻ như Cloudflare R2.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">Tách dọc theo nghiệp vụ (functional partitioning)</span><span class="lz-d">Tách riêng một phân hệ ghi nhiều nhất sang một CSDL khác — ví dụ đưa luồng dữ liệu cảm biến IoT hoặc sự kiện thống kê click của LabFlow sang kho riêng, giữ bảng người dùng/đặt lịch/ví gọn gàng trên một máy chính.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 5</span><span class="lz-t">Phân mảnh ngang (horizontal sharding — đường cùng)</span><span class="lz-d">Chỉ làm khi <strong>tốc độ ghi, bộ nhớ làm việc nóng hoặc dung lượng đĩa của MỘT bảng duy nhất</strong> vẫn vượt trần một máy lớn nhất sau khi đã qua Cửa 1–4 — ví dụ Discord lưu hàng tỉ rồi hàng nghìn tỉ tin nhắn (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>).</span></div>
</div>

<p>Chú ý Cửa 3 (<strong>phân vùng bảng — table partitioning</strong>) rất hay bị nhầm với Cửa 5 (<strong>phân mảnh ngang — sharding</strong>). Phân vùng bảng chia một bảng lớn thành nhiều bảng con vật lý <em>bên trong cùng một máy chủ PostgreSQL</em> để truy vấn bỏ qua tháng cũ và xoá dữ liệu cũ bằng lệnh <code>DROP TABLE</code> tức thì thay vì <code>DELETE</code> gây rác <code>VACUUM</code>. Đây là đoạn SQL PostgreSQL bạn dùng ở Cửa 3 trước khi nghĩ tới sharding <em>(đoạn này không chạy trong bài — cần tiến trình PostgreSQL đang chạy; bài toán ngưỡng dung lượng mà nó giải đã chạy thật ở Demo 1 Phần A ngay dưới)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Cửa 3: Phân vùng bảng theo tháng ngay trên MỘT máy PostgreSQL (giữ nguyên ACID &amp; JOIN!)</span>
<span class="tok-keyword">CREATE TABLE</span> iot_readings (
  tenant_id   uuid        <span class="tok-keyword">NOT NULL</span>,
  device_id   text        <span class="tok-keyword">NOT NULL</span>,
  recorded_at timestamptz <span class="tok-keyword">NOT NULL</span>,
  value_num   double precision <span class="tok-keyword">NOT NULL</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (tenant_id, recorded_at, device_id)
) <span class="tok-keyword">PARTITION BY RANGE</span> (recorded_at);

<span class="tok-keyword">CREATE TABLE</span> iot_readings_2026_11 <span class="tok-keyword">PARTITION OF</span> iot_readings
  <span class="tok-keyword">FOR VALUES FROM</span> (<span class="tok-string">'2026-11-01'</span>) <span class="tok-keyword">TO</span> (<span class="tok-string">'2026-12-01'</span>);
<span class="tok-keyword">CREATE TABLE</span> iot_readings_2026_12 <span class="tok-keyword">PARTITION OF</span> iot_readings
  <span class="tok-keyword">FOR VALUES FROM</span> (<span class="tok-string">'2026-12-01'</span>) <span class="tok-keyword">TO</span> (<span class="tok-string">'2027-01-01'</span>);

<span class="tok-comment">-- Dữ liệu lạnh quá 12 tháng (quy trình 3 bước lưu kho lạnh &amp; thu hồi đĩa không gây rác VACUUM):</span>
<span class="tok-comment">-- 1) Tách phân vùng cũ trực tuyến không khoá ghi bảng mẹ (lúc này bảng con vẫn nằm nguyên trên đĩa)</span>
<span class="tok-keyword">ALTER TABLE</span> iot_readings <span class="tok-keyword">DETACH PARTITION</span> iot_readings_2025_11 <span class="tok-keyword">CONCURRENTLY</span>;
<span class="tok-comment">-- 2) Xuất bảng độc lập iot_readings_2025_11 ra tệp Parquet lên R2 rồi kiểm đối chiếu số dòng/checksum</span>
<span class="tok-comment">-- 3) Xoá hẳn bảng đã tách để thu hồi dung lượng đĩa tức thì (không gây rác DELETE / VACUUM!)</span>
<span class="tok-keyword">DROP TABLE</span> iot_readings_2025_11;</code></pre>

<h3>2. Khi THẬT SỰ phải shard: định tuyến, chia lại mảnh và bẫy mảnh nóng</h3>

<p>Giả sử bạn đã đi qua sạch Cửa 1–4 mà bảng vẫn vượt trần một máy (bạn cũng có thể xem cách MongoDB chia chunk, chọn shard key và cân bằng bằng balancer ở <a href="/courses/mongodb/learn?lessonSlug=mgo-7-4-sharding">MongoDB 7.4</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">7.5</a>). Ở tầm kiến trúc hệ thống, ba bài toán hóc búa sẽ lập tức xuất hiện:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ứng dụng / Bộ định tuyến mảnh (Shard Router)</span><span class="lz-v">Đọc <code>shard_key</code> (khoá phân mảnh, vd <code>tenant_id</code>, <code>user_id</code> hoặc <code>channel_id</code>) từ request, tra ra ô logic tương ứng và đẩy truy vấn tới đúng máy mảnh sở hữu.</span></div>
  <div class="lz-layer"><span class="lz-k">Bảng định tuyến (Logical Buckets / Vòng băm)</span><span class="lz-v">Một bảng ánh xạ siêu nhỏ (cache trong RAM) tách rời <strong>ô phân vùng logic</strong> (vd 1.024 ô hoặc 16.384 slot) khỏi <strong>máy chủ vật lý</strong> (vd 4 mảnh) để khi thêm mảnh thứ 5 chỉ phải di chuyển ~1/5 dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k">Các mảnh vật lý (Shard 0 .. N-1)</span><span class="lz-v">Mỗi mảnh là một cụm đầy đủ gồm Primary + Read Replica + lịch sao lưu riêng. Mảnh 2 hỏng không được phép làm chết Mảnh 0, 1 hay 3.</span></div>
</div>

<h4>So sánh 3 chiến lược định tuyến khi mở rộng từ 4 mảnh lên 5 mảnh</h4>
<table>
  <thead>
    <tr>
      <th>Chiến lược định tuyến</th>
      <th>Cách ánh xạ <code>khoá &rarr; mảnh</code></th>
      <th>Tỉ lệ khoá phải di chuyển (4 &rarr; 5)</th>
      <th>Đánh đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chia lấy dư ngây thơ (Modulo)</strong> (<code>hash(k) % N</code>)</td>
      <td>Lấy số dư trực tiếp cho số máy <code>N</code>.</td>
      <td><strong>~80%</strong> toàn bộ dữ liệu phải chép qua mạng sang máy khác!</td>
      <td>Code 1 dòng, mở rộng thành thảm hoạ. Không bao giờ dùng <code>% N</code> trần cho CSDL lưu bền vững.</td>
    </tr>
    <tr>
      <td><strong>Băm nhất quán + Nút ảo (Consistent Hashing + Virtual Nodes)</strong></td>
      <td>Đặt cả khoá lẫn mỗi mảnh (nhân bản 100–200 điểm ảo) lên một vòng tròn 32-bit; đi theo chiều kim đồng hồ gặp điểm nào thì vào mảnh đó. (Sẽ học sâu hơn ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Hệ thống phân tán 4.2</a>.)</td>
      <td><strong>~20%</strong> (sát mức tối thiểu lý thuyết <code>1/5</code>).</td>
      <td>Di chuyển ít nhất, không cần bảng trung tâm; tải có thể lệch nhẹ (+5–10%) tuỳ số nút ảo.</td>
    </tr>
    <tr>
      <td><strong>Ô logic cố định / Thư mục (Logical Buckets / Directory)</strong></td>
      <td>Băm khoá vào số lượng lớn ô logic cố định (vd 1.024 ô hoặc 16.384 slot như Redis Cluster), rồi giữ một bảng tra nhỏ <code>ô &rarr; máy vật lý</code>.</td>
      <td><strong>~20%</strong> (cắt chuyển đúng số ô tối thiểu).</td>
      <td>Phân tải cực đều (~1% lệch) và dễ bốc riêng 1 ô ồn ào sang máy riêng — đổi lại phải đồng bộ bảng ánh xạ nhỏ này.</td>
    </tr>
  </tbody>
</table>

<h4>Bẫy mảnh nóng (Hot Shard / Celebrity Tenant)</h4>
<p>Ngay cả khi hàm băm phân bố đều hoàn hảo, việc chia mảnh theo <code>tenant_id</code> vẫn sập nếu <strong>một khách hàng khổng lồ sinh ra hơn 40% tổng lưu lượng</strong> (ví dụ một trường đại học lớn nhất hệ thống LabFlow mở đăng ký phòng lab cùng lúc, hoặc tài khoản người nổi tiếng có hàng triệu người theo dõi). Mọi lệnh ghi của khách hàng đó đều băm rơi vào ĐÚNG một mảnh, làm mảnh đó vượt 100% CPU trong khi ba mảnh kia ngồi chơi! Có hai cách gỡ chuẩn: (a) tách khách hàng khổng lồ đó sang một <strong>mảnh riêng (dedicated shard)</strong> nhờ bảng thư mục ô logic, hoặc (b) <strong>muối khoá / khoá ghép (key salting / composite key)</strong>: gắn thêm hậu tố <code>tenant-0#0..3</code> khi ghi và <strong>ánh xạ tường minh từng khoá con trong bảng thư mục Logical Buckets vào đúng 4 mảnh riêng biệt <code>0..3</code></strong> (lưu ý: nếu chỉ băm thẳng <em>N</em> khoá con vào <em>N</em> mảnh mà không ghim thư mục thì xác suất đụng độ &gt;90% khiến vẫn có mảnh vỡ trần — muốn băm thuần phải dùng nhiều sub-bucket hơn hẳn, vd 32–64). Đánh đổi là khi đọc danh sách của riêng <code>tenant-0</code>, ứng dụng phải gom (scatter-gather) từ 4 ô con đó.</p>

<h4>Demo 1 — Thang kiểm quy mô, đo chi phí chia lại mảnh 4 &rarr; 5 và xử lý mảnh nóng</h4>
<p>Chạy <code>chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</code> (thuần Node 22+, không cài gói ngoài). Phần A tính QPS ghi đỉnh và dung lượng 5 năm cho 4 cỡ sản phẩm so với trần một máy PostgreSQL chính mạnh (giả định 8.000 ghi/giây và 4,0 TB đã tính hệ số 1,8&times; chỉ mục/phình MVCC — lưu ý <code>pg_wal</code> cục bộ được xoay vòng theo checkpoint ở mức vài GB cố định, còn thứ phình theo dung lượng bảng trên SSD là chỉ mục B-tree, tuple header và phình MVCC). Phần B băm 100.000 khoá để đo lượng dữ liệu phải chép khi thêm mảnh 4 &rarr; 5 giữa Modulo, Consistent Hashing (150 nút ảo) và Logical Buckets (1.024 ô). Phần C mô phỏng 1 tổ chức chiếm 42% trong 2.800 lệnh ghi/giây trên 4 mảnh (trần 1.000 ghi/giây mỗi mảnh) trước và sau khi dùng khoá ghép ghim thư mục tường minh:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Đổi tham số: SHARDS_BEFORE=8 SHARDS_AFTER=9 VNODES=200 HOT_SHARE=0.55 node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</span>

const SHARDS_BEFORE = Number(process.env.SHARDS_BEFORE ?? 4);
const SHARDS_AFTER = Number(process.env.SHARDS_AFTER ?? 5);
const VNODES = Number(process.env.VNODES ?? 150);
const HOT_SHARE = Number(process.env.HOT_SHARE ?? 0.42);
const NUM_KEYS = 100000;
const LOGICAL_BUCKETS = 1024;

<span class="tok-comment">// Vòng băm nhất quán với VNODES nút ảo cho mỗi mảnh vật lý</span>
function buildRing(numShards, vnodes) {
  const ring = [];
  for (let s = 0; s &lt; numShards; s++) {
    for (let v = 0; v &lt; vnodes; v++) {
      ring.push({ hash: sha256U32(&#96;shard-&#36;{s}#vnode-&#36;{v}&#96;), shard: s });
    }
  }
  ring.sort((a, b) =&gt; a.hash - b.hash);
  return ring;
}

<span class="tok-comment">// Gỡ mảnh nóng: ánh xạ tường minh tenant-0#0..(N-1) qua bảng thư mục vào đúng N mảnh 0..(N-1)</span>
<span class="tok-comment">// (tránh đụng độ &gt;90% khi băm N khoá vào N mảnh; băm thuần không ghim thư mục cần 32-64 sub-bucket)</span>
const SUB_BUCKETS = SHARDS_BEFORE;
const hotSubKeyDirectory = new Map();
for (let b = 0; b &lt; SUB_BUCKETS; b++) hotSubKeyDirectory.set(&#96;tenant-0#&#36;{b}&#96;, b);
for (let b = 0; b &lt; SUB_BUCKETS; b++) {
  const targetShard = hotSubKeyDirectory.get(&#96;tenant-0#&#36;{b}&#96;);
  saltingLoad[targetShard] += hotTenantRate / SUB_BUCKETS;
}</code></pre>

<div class="out">=== PHAN A: THANG KIEM QUY MO — KHI NAO THAT SU CAN SHARD? ===
Gia dinh tran 1 Primary PG manh (scale-up + partitioning): &lt;= 8000 write/s va &lt;= 4.0 TB (5 nam, gom 1.8x index/MVCC bloat overhead)
Cong thuc: avg_write_qps = DAU * writes_per_user / 86400; peak_write_qps = avg * peak_factor
           storage_5y_TB = DAU * writes_per_user * 365 * 5 * row_bytes * 1.8 / 1e12

Kich ban                                  Write TB/s  Write Dinh/s  5 nam (TB)  Ket luan
------------------------------------------------------------------------------------------------------
cuongthai.com (1 VPS / Stage 1-2)                0.5             2       0.079  KHONG CAN SHARD (giu 1 Primary + Stage 4)
LabFlow AI (50 truong DH / Stage 4)             17.4           104       2.464  KHONG CAN SHARD (giu 1 Primary + Stage 4)
San pham tuy bien (DAU=250,000)                 57.9           347       9.855  PHAN VUNG + ARCHIVE truoc, sau do moi shard
Mang xa hoi / Chat lon (Stage 5)              4629.6         23148     525.600  CAN SHARD (vuot ca ghi lan dung luong)

=== PHAN B: CHI PHI CHIA LAI MANH (REBALANCING) KHI THEM SHARD 4 -&gt; 5 ===
Tap thu: 100,000 khoa tenant/user | Consistent Hashing: 150 virtual nodes/shard | Logical Buckets: 1024 o

Chien luoc dinh tuyen               Khoa phai di chuyen  Min..Max/shard   Lech dinh
----------------------------------------------------------------------------------
Modulo hash(k) % N                      79,769 (79.8%)    19788..20215       +1.1%
Consistent Hashing (150 vnodes)         20,237 (20.2%)    18387..21491       +7.5%
Logical Buckets (1024 slots)            19,714 (19.7%)    19714..20231       +1.2%
Muc di chuyen ly thuyet toi thieu (1 - 4/5): 20.0%

=== PHAN C: HIEU UNG HOT SHARD (1 TENANT CHIEU 42% LUU LUONG GHI) ===
Tong tai ghi: 2800 write/s tren 4 shard (tran moi shard: 1000 write/s -&gt; tong nang luc 4000 write/s)

1) Chia theo tenant_id thuan (khong xu ly tenant nong):
   shard-0:   310 write/s ( 31.0% tran)
   shard-1:   416 write/s ( 41.6% tran)
   shard-2:  1657 write/s (165.7% tran)  &lt;-- VO TRAN! (Hot Shard)
   shard-3:   416 write/s ( 41.6% tran)

2) Giai phap: Composite key tenant-0#0..3 anh xa tuong minh qua bang thu muc vao 4 shard:
   shard-0:   604 write/s ( 60.4% tran)  OK
   shard-1:   710 write/s ( 71.0% tran)  OK
   shard-2:   775 write/s ( 77.5% tran)  OK
   shard-3:   710 write/s ( 71.0% tran)  OK
Danh doi cua salting: ghi deu tren 4 shard, nhung doc danh sach cua tenant-0 phai gop (scatter-gather) 4 sub-bucket.</div>

<p><em>(Đo trên máy soạn — macOS arm64, Node v26.8.1; các phép băm tất định sẽ cho đúng các con số này trên máy bạn.)</em> Đọc liền ba bảng trên, bạn thấy ngay bản chất của sharding:</p>
<ul>
  <li><strong>Phần A cho thấy hiếm sản phẩm nào thật sự cần shard:</strong> ngay cả <strong>LabFlow AI phục vụ 50 trường đại học (100.000 DAU)</strong> cũng chỉ đạt trung bình <code>17,4 ghi/giây</code> (đỉnh <code>104 ghi/giây</code>) và <code>2,46 TB</code> sau 5 năm — nằm gọn trong sức một máy PostgreSQL chính có phân vùng theo tháng! Lên tới <code>250.000 DAU</code>, ghi đỉnh mới chỉ <code>347 ghi/giây</code>; thứ vượt ngưỡng 4 TB duy nhất là dung lượng 5 năm (<code>9,86 TB</code>), và ta giải nó cực rẻ bằng xuất kho lạnh lên R2, KHÔNG cần shard. Chỉ tới cỡ mạng xã hội/chat <code>10.000.000 DAU</code> (đỉnh <code>23.148 ghi/giây</code>, <code>525,6 TB</code>) một máy chính mới thật sự vỡ trần.</li>
  <li><strong>Phần B cho thấy <code>hash(k) % N</code> là quả mìn hẹn giờ:</strong> thêm từ 4 lên 5 mảnh buộc <strong>79,8%</strong> tổng số khoá (79.769 / 100.000) phải dọn nhà sang mảnh khác! Trong khi Consistent Hashing (<code>20,2%</code>) và Logical Buckets (<code>19,7%</code>, lệch đỉnh chỉ <code>+1,2%</code>) bám sát mức tối thiểu lý thuyết <code>20,0%</code>.</li>
  <li><strong>Phần C chứng minh tổng năng lực cụm hay đánh lừa ta:</strong> cả cụm 4 mảnh gánh được <code>4.000 ghi/giây</code>, tổng tải mới <code>2.800 ghi/giây</code> (70% trung bình) — nhưng <code>shard-2</code> vẫn nổ tung ở <code>1.657 ghi/giây</code> (<strong>165,7%</strong> trần!) vì chứa đúng khách hàng siêu nóng. Ánh xạ tường minh khoá ghép <code>tenant-0#0..3</code> qua bảng thư mục vào 4 mảnh <code>0..3</code> kéo cả 4 mảnh về ngưỡng an toàn <code>60,4%–77,5%</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phân mảnh sớm cho đẹp CV (Premature Sharding / Resume-Driven Development).</strong> Một nhóm 4 người đọc blog kỹ thuật của công ty có 50 triệu người dùng rồi quyết định shard PostgreSQL ngay ngày đầu cho sản phẩm mới có 5.000 DAU. Hậu quả: mọi tính năng cần <code>JOIN</code> hai bảng biến thành code gom dữ liệu thủ công ở tầng app, mỗi lần chạy migration Prisma phải điều phối qua 4–8 cụm, và thời gian sửa một lỗi tăng gấp 3 lần. Đừng bao giờ shard khi số đo ghi đỉnh hoặc RAM làm việc nóng chưa chạm sát trần một máy chủ lớn — thay vào đó, chỉ cần thiết kế API ở mức <em>sẵn sàng shard</em> (ID kiểu UUIDv7/Snowflake, phân trang cursor, có <code>tenant_id</code> trong đường dẫn) mà không phải trả hoá đơn vận hành sharding sớm.</p></div>

<h3>3. Kiến trúc nhiều vùng (Multi-Region): Active-Passive vs Active-Active</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud Fundamentals (AWS) — 0.3 Hạ tầng toàn cầu: region, Availability Zone, edge location</a>: <strong>Availability Zone (AZ — vùng sẵn sàng)</strong> là các cụm trung tâm dữ liệu tách biệt trong <em>cùng</em> một khu vực đô thị (cách nhau 1–2 ms), còn <strong>Region (vùng địa lý)</strong> là các khu vực cách nhau hàng trăm tới hàng nghìn kilômét. Multi-AZ cho bạn tính sẵn sàng cao trong một vùng; <strong>Multi-Region</strong> trải qua nhiều lục địa — và buộc bạn đối mặt trực tiếp với tốc độ ánh sáng.</p></div>

<p>Vì sao một công ty phải tự chuốc lấy gánh nặng vận hành toàn bộ backend ở hai vùng trở lên (ví dụ Singapore và Đức)? (Các chiến lược phục hồi thảm hoạ trên cloud và bẫy active-active sâu hơn sẽ học ở <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-7-2-bon-chien-luoc">Cloud Architecture 7.2</a> và <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-7-4-active-active">7.4</a> khi khoá đó mở đầy đủ.) Chỉ có ba lý do chính đáng:</p>
<ol>
  <li><strong>Độ trễ địa lý (vật lý của cáp quang):</strong> Ánh sáng trong sợi quang đi khoảng 200.000 km/giây. Người dùng ở Việt Nam gọi tới Singapore tốn ~30–40 ms khứ hồi (RTT); người dùng ở châu Âu gọi sang Singapore tốn ~180–220 ms RTT. Nếu một màn hình gọi nối tiếp 3 API (luồng "nói nhiều" — chatty flow), người dùng châu Âu mất hơn 600 ms chỉ để gói tin đi-về trên biển trước khi backend kịp xử lý!</li>
  <li><strong>Phục hồi thảm hoạ vùng (Disaster Recovery — DR):</strong> Sống sót khi cả một vùng mất điện diện rộng, đứt cáp biển hoặc lỗi mặt phẳng điều khiển nhà cung cấp cloud, trong giới hạn chặt chẽ của <strong>RPO</strong> (Recovery Point Objective — mục tiêu điểm khôi phục: chấp nhận mất tối đa bao nhiêu dữ liệu theo thời gian) và <strong>RTO</strong> (Recovery Time Objective — mục tiêu thời gian khôi phục: chấp nhận gián đoạn tối đa bao lâu).</li>
  <li><strong>Luật cư trú dữ liệu (Data Residency):</strong> Quy định pháp lý yêu cầu dữ liệu cá nhân công dân EU phải lưu vật lý trong trung tâm dữ liệu tại EU, hoặc dữ liệu người dùng trong nước phải đặt máy chủ nội địa.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mô hình 1</span><span class="lz-t">Active-Passive (SG chính &rarr; EU dự phòng)</span><span class="lz-d">Mọi lệnh ghi đi về SG; EU giữ bản sao nóng (hoặc phục vụ đọc cục bộ) qua nhân bản WAL bất đồng bộ. Đơn giản, không xung đột ghi — nhưng ghi từ EU vẫn phải vượt biển, và chuyển mạch đột ngột khi SG chết có RPO &gt; 0 (mất vài giây giao dịch cuối chưa chép kịp).</span></div>
  <div class="lz-step"><span class="lz-k">Mô hình 2</span><span class="lz-t">Active-Active Đa chủ (cả hai cùng ghi 1 dòng)</span><span class="lz-d">Cả SG và EU đều nhận lệnh ghi tại chỗ vào cùng bảng. Nhanh cục bộ — nhưng khi hai người cùng đặt 1 ghế hoặc trừ 1 ví trong cửa sổ 180 ms, sẽ nổ ra <strong>xung đột ghi (write conflict)</strong>, bán vượt ghế hoặc mất tiền âm thầm trừ phi bạn trả giá đồng thuận xuyên biển ở mỗi lệnh ghi (định lý CAP: Brewer 2000; Gilbert &amp; Lynch 2002 — sẽ học sâu ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-5-1-cap">Hệ thống phân tán 5.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Mô hình 3</span><span class="lz-t">Active-Active ghim vùng chủ (Geo-Pinned / Home Region)</span><span class="lz-d">Cả hai vùng cùng chạy sống và cùng nhận ghi — nhưng mỗi người dùng, sự kiện hoặc tổ chức chỉ có <strong>đúng MỘT vùng chủ (Home Region)</strong> được quyền ghi! Người dùng VN/SG ghi tại SG; người dùng EU ghi tại EU; request xuyên vùng được chuyển tiếp về đúng vùng chủ. Vừa nhanh vừa sạch xung đột!</span></div>
</div>

<h4>Bảng đánh đổi Active-Passive so với các biến thể Active-Active</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Active-Passive (Warm Standby)</th>
      <th>Active-Active Đa chủ (Bất đồng bộ LWW)</th>
      <th>Active-Active Đồng bộ (Quorum &ge; 3 vùng)</th>
      <th>Active-Active Ghim vùng chủ (Geo-Pinned)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Độ trễ đọc cục bộ</strong></td>
      <td>Nhanh nếu EU có Read Replica</td>
      <td>Nhanh ở cả hai vùng</td>
      <td>Nhanh tại vùng giữ leader/leaseholder (vùng khác tốn +1 WAN RTT nếu đọc nhất quán tuyến tính, trừ khi chấp nhận follower read có độ trễ giới hạn)</td>
      <td>Nhanh tại vùng chủ</td>
    </tr>
    <tr>
      <td><strong>Độ trễ ghi cục bộ</strong></td>
      <td>Chậm cho EU (+1 WAN RTT về SG)</td>
      <td>Nhanh cục bộ (10–45 ms)</td>
      <td><strong>Chậm ở mọi nơi</strong> (+1 WAN RTT chờ đồng thuận! Lưu ý: 2 vùng chỉ là đồng bộ 2/2 Write-All — mất 1 vùng hoặc đứt cáp là ngừng ghi)</td>
      <td>Nhanh khi ghi dữ liệu thuộc đúng vùng chủ (vd 28 ms cho người dùng EU ghi dữ liệu EU); ghi chạm thực thể ghim ở SG vẫn tốn +1 WAN RTT (208 ms)</td>
    </tr>
    <tr>
      <td><strong>Xung đột ghi / bán vượt</strong></td>
      <td>Không (chỉ 1 nơi ghi)</td>
      <td><strong>Nghiêm trọng!</strong> LWW âm thầm ghi đè &amp; bán vượt</td>
      <td>Không (nhất quán mạnh)</td>
      <td>Không (1 chủ sở hữu duy nhất cho mỗi thực thể)</td>
    </tr>
    <tr>
      <td><strong>RPO / RTO điển hình khi sập vùng</strong></td>
      <td>RPO: vài giây (độ trễ WAL); RTO: vài phút (promote + DNS)</td>
      <td>RPO: vài giây; RTO: vài giây (đẩy tải sang vùng sống)</td>
      <td>RPO: ~0 (cần &ge; 3 vùng để có đa số quorum chịu lỗi); RTO: vài giây</td>
      <td>RPO: vài giây với riêng khách ở vùng chết; vùng khác vẫn sống 100%</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất cho</strong></td>
      <td>Đa số SaaS &amp; TMĐT cần dự phòng thảm hoạ mà không muốn dính lỗi đa chủ</td>
      <td>Chỉ dữ liệu phi tài chính hoặc CRDT (Conflict-free Replicated Data Types — kiểu dữ liệu tự gộp toán học không xung đột như bộ đếm cộng dồn/tập hợp: tuỳ chọn cá nhân, giỏ hàng, lượt thích)</td>
      <td>Sổ cái toàn cầu / siêu dữ liệu quan trọng có &ge; 3 vùng và ngân sách lớn</td>
      <td>SaaS toàn cầu, hệ đa quốc gia, sản phẩm chịu luật cư trú dữ liệu (thực dụng nhất)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 — Đo độ trễ địa lý, mất dữ liệu RPO khi failover và bán vượt ghế Active-Active trên 2 tệp SQLite thật</h4>
<p>Chạy <code>chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</code> (dùng sẵn <code>node:sqlite</code> từ Node 22.13+; nếu bạn dùng Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>). Phần A tính độ trễ đọc/ghi cho người dùng VN và EU qua 4 cấu hình 2 vùng (ghi rõ nhân bản đồng bộ 2 vùng là <code>Sync Write-All 2/2</code> vì đa số Quorum chịu lỗi đòi hỏi &ge; 3 vùng, đồng thời nêu rõ khi nào đọc/ghi vẫn phải vượt WAN). Phần B mở <strong>hai tệp SQLite thật</strong> (<code>region-sg.db</code> và <code>region-eu.db</code>): Thí nghiệm B1 ghi 200 giao dịch thanh toán vào SG (40 giao dịch/giây) với độ trễ nhân bản WAL <code>180 ms</code> rồi cắt đột ngột SG để đếm số giao dịch bốc hơi thật sự (RPO). Thí nghiệm B2 đặt <code>10</code> ghế hoà nhạc ở cả hai vùng, cho 14 khách mua song song (7 ở SG, 7 ở EU) trong cửa sổ mạng <code>180 ms</code> với đồng hồ EU lệch nhanh <code>+35 ms</code>, rồi đồng bộ bằng quy tắc <strong>Ai ghi sau thì thắng (Last-Write-Wins — LWW)</strong> và đối chiếu với mô hình ghim vùng chủ Geo-Pinned:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Đổi tham số: REPL_LAG_MS=400 INIT_STOCK=12 node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</span>

const WAN_RTT_MS = Number(process.env.WAN_RTT_MS ?? 180);
const REPL_LAG_MS = Number(process.env.REPL_LAG_MS ?? 180);
const CLOCK_SKEW_MS = Number(process.env.CLOCK_SKEW_MS ?? 35);
const INIT_STOCK = Number(process.env.INIT_STOCK ?? 10);

<span class="tok-comment">// Thí nghiệm B1: Active-Passive — chỉ dòng WAL tới EU trước lúc SG sập mới sống sót</span>
for (const w of walQueue) {
  if (w.arriveAt &lt;= CRASH_TIME_MS) {
    insEu.run(w.txId, w.userId, w.amount, w.committedAt);
  }
}

<span class="tok-comment">// Thí nghiệm B2: Active-Active LWW chọn người thắng bằng đồng hồ bị lệch giữa 2 vùng</span>
const sgFinal = sgDb.prepare(&#39;SELECT * FROM seats WHERE event_id = ?&#39;).get(&#39;evt_concert&#39;);
const euFinal = euDb.prepare(&#39;SELECT * FROM seats WHERE event_id = ?&#39;).get(&#39;evt_concert&#39;);
const winner = euFinal.updated_at_ms &gt;= sgFinal.updated_at_ms ? euFinal : sgFinal;

<span class="tok-comment">// Geo-Pinned Home-Region: một lệnh UPDATE có điều kiện duy nhất tại vùng chủ SG -&gt; 0 bán vượt</span>
const decStmt = sgDb.prepare(
  &#39;UPDATE seats SET remaining = remaining - 1, updated_at_ms = ?, updated_by = ? WHERE event_id = ? AND remaining &gt; 0&#39;
);</code></pre>

<div class="out">=== PHAN A: DO TRE DIA LY (1 LUOT API = 1 DOC/GHI, 3 VONG CHATTY = 3 RTT) ===
Gia dinh mang tham chieu: User VN -&gt; SG = 35 ms | User EU -&gt; EU = 18 ms | SG &lt;-&gt; EU = 180 ms | Xu ly DB cuc bo = 10 ms

Mo hinh                                         VN Doc  VN Ghi  EU Doc  EU Ghi  EU 3-vong
-----------------------------------------------------------------------------------------
1 vung duy nhat (SG)                              45ms    45ms   208ms   208ms      624ms
Active-Passive (SG Primary, EU Read Replica)      45ms    45ms    28ms   208ms       84ms
Dong bo 2/2 (Sync Write-All SG+EU)*               45ms   225ms    28ms   208ms       84ms
Active-Active Geo-Pinned (Home Region)**          45ms    45ms    28ms    28ms       84ms
*  2 vung khong tao duoc quorum chiu loi (dut cap/sap 1 vung la ngung ghi); Quorum can &gt;= 3 vung. EU Doc 28ms gia dinh follower read (doc tuyen tinh tu vung khong giu leader ton +1 WAN RTT = 208ms).
** EU Ghi = 28ms chi cho du lieu thuoc vung chu EU; ghi cham thuc the ghim tai SG (nhu evt_concert o Phan B2) phai chuyen tiep ve SG va ton 208ms (+1 WAN RTT).

=== PHAN B1: ACTIVE-PASSIVE FAILOVER TREN 2 TEP SQLITE (REPL_LAG = 180 ms) ===
SG da commit truoc khi sap   : 200 giao dich
EU nhan kip WAL (lag 180ms) : 192 giao dich
RPO thuc te (du lieu mat)    : 8 giao dich (1,200,000 VND) da bao 200 OK cho khach nhung BIEN MAT sau failover!
Canh bao Split-Brain: neu SG song lai truoc khi bi co lap (fencing) va nhan ghi moi dong thoi voi EU, hai vung sinh ra 2 lich su xung dot cung tx_id!

=== PHAN B2: ACTIVE-ACTIVE (LWW) VS GEO-PINNED TREN 2 TEP SQLITE (TON KHO = 10) ===
1) Active-Active Multi-Leader + LWW (dong ho EU lech +35 ms):
   SG chot don cuc bo : 7 ve (ton kho SG con 3, ts=2105)
   EU chot don cuc bo : 7 ve (ton kho EU con 3, ts=2140)
   Sau dong bo LWW    : ban ghi thang la eu_buyer_7 -&gt; DB ghi con 3 ghe!
   HAU QUA THAT       : da ban 14/10 ghe -&gt; BAN VUOT (oversell) 4 ghe, va mat sach 7 lenh tru cua SG!

2) Geo-Pinned Home-Region (evt_concert ghim tai SG -&gt; khach EU chuyen tiep ve SG ton 208 ms de doi lay 0 ban vuot):
   Chot thanh cong    : 10/10 ve | Tu choi het ve (409): 4 | Ton kho cuoi: 0 | Oversell: 0

Thoi gian chay 2 tep SQLite that: 250.9 ms (mot lan chay tren may soan).</div>

<p><em>(Đo trên máy soạn — macOS arm64, Node v26.8.1, một lần chạy; thời gian thực thi khác nhẹ theo SSD nhưng số lượng giao dịch là chính xác tuyệt đối.)</em> Hãy nhìn kỹ các chú thích Phần A và Thí nghiệm B2 — đó là lý do mọi kỹ sư senior đều nhăn mặt khi ứng viên buột miệng nói "ta chạy Active-Active đa chủ cho ví tiền/đặt vé đi":</p>
<ul>
  <li><strong>Ghi đồng bộ 2 vùng KHÔNG phải Quorum chịu lỗi:</strong> chỉ có SG + EU thì đa số bắt buộc là <code>2/2</code> (<code>Sync Write-All</code>) — đứt cáp hay sập 1 vùng là ngừng ghi cả hai nơi. Đồng thuận Quorum chịu lỗi thật sự cần <strong>&ge; 3 vùng</strong>, và kể cả khi có 3 vùng thì đọc nhất quán tuyến tính (linearizable) chỉ nhanh (<code>28 ms</code>) tại vùng giữ leader/leaseholder (vùng khác tốn <code>+1 WAN RTT = 208 ms</code> trừ khi chấp nhận follower read có độ trễ giới hạn).</li>
  <li><strong>LWW gây bán vượt và nuốt giao dịch:</strong> ở Phần B2, cả SG lẫn EU đều kiểm tra rất đàng hoàng <code>remaining &gt; 0</code> trên CSDL cục bộ của mình rồi chốt mỗi bên <code>7</code> vé — bán <strong>14 vé cho một buổi diễn chỉ có 10 ghế</strong> (bán vượt 4 ghế!). Khi đồng bộ LWW diễn ra, vì đồng hồ EU nhanh hơn <code>+35 ms</code> nên bản ghi EU (<code>remaining = 3</code>) đè sạch 7 lệnh trừ của SG — khiến CSDL cuối cùng vẫn hiển thị <strong>còn 3 ghế trống</strong> trong khi 14 người đã cầm vé thanh toán xong!</li>
  <li><strong>Geo-Pinned Home-Region minh bạch đánh đổi độ trễ:</strong> con số <code>EU Ghi = 28 ms</code> ở Phần A <em>chỉ áp dụng</em> khi người dùng EU ghi vào dữ liệu thuộc vùng chủ EU (vd sự kiện hay tổ chức EU). Sang Phần B2, vì <code>evt_concert</code> ghim vùng chủ ở SG nên khách EU phải chuyển tiếp lệnh ghi về SG với độ trễ <code>208 ms</code> (+1 WAN RTT) — đổi lại chốt vừa khít <code>10/10</code> ghế, từ chối gọn <code>4</code> lượt bằng HTTP <code>409</code> và <strong>0 bán vượt</strong>. (Về sổ cái bút toán kép và khoá chống đặt trùng sâu hơn, xem <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi Active-Active Đa chủ + Last-Write-Wins là "tính sẵn sàng cao miễn phí" cho tiền hoặc tồn kho.</strong> Đồng hồ vật lý giữa các trung tâm dữ liệu không bao giờ khớp tuyệt đối (sai lệch NTP vài chục mili-giây là chuyện hằng ngày). Dưới cơ chế đa chủ bất đồng bộ, LWW âm thầm nuốt mất giao dịch hợp lệ và phá vỡ bất biến số dư/ghế trống — còn với Active-Passive, nếu bạn không <strong>cô lập cứng (fencing)</strong> vùng chính cũ trước khi nâng cấp vùng phụ lên làm chính sẽ dính <strong>chia não (split-brain)</strong>, hai vùng cùng nhận ghi tạo ra hai lịch sử xung đột không gộp nổi. Hãy dùng Active-Passive có fencing chặt cho phục hồi thảm hoạ, hoặc dùng <strong>Geo-Pinned Home-Region</strong> khi thật sự cần ghi nhanh trên nhiều châu lục.</p></div>

<h3>4. Kiến trúc Cell (Cell-Based Architecture): khoang kín nước giới hạn vùng ảnh hưởng</h3>

<p>Kể cả khi bạn đã chia mảnh CSDL và đặt ở nhiều vùng, vẫn còn một nỗi ác mộng: <strong>chuyện gì xảy ra khi một bản deploy lỗi, một cấu hình sai, một "hàng xóm ồn ào" hay một lỗi CSDL đập vào cụm dùng chung?</strong> Hãy hình dung một con tàu biển hiện đại chia thân tàu thành nhiều <strong>khoang kín nước (watertight bulkheads)</strong>. Nếu đá ngầm chọc thủng Khoang số 2, cửa thép đóng kín khoang đó lại để nước không tràn sang Khoang 1 và 3 — con tàu vẫn nổi. Nếu cả thân tàu là một khoang thông suốt, chỉ một lỗ thủng nhỏ cũng đánh chìm cả tàu.</p>

<p>Trong thiết kế hệ thống, các khoang kín nước đó gọi là <strong>Cell (ô độc lập)</strong> — được AWS chuẩn hoá trong tài liệu chính thức <em>"Reducing the Scope of Impact with Cell-Based Architecture"</em>. Một <strong>Cell</strong> là bản sao đầy đủ, tự khép kín của toàn bộ ngăn xếp ứng dụng (App server + Cache + Queue + CSDL Primary/Replica) phục vụ một tập con cố định người dùng hoặc tổ chức (tenant). Điểm sống còn: <strong>Cell 0 và Cell 1 KHÔNG chia sẻ bất kỳ tài nguyên nào trên đường dữ liệu (data plane)</strong> — không chung Redis, không chung CSDL, không chung hàng đợi.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">DNS / CDN biên (Edge)</span><span class="lz-v">Kết thúc TLS gần người dùng và đưa lưu lượng vào cổng khu vực.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ định tuyến Cell siêu mỏng (Thin Cell Router)</span><span class="lz-v">Tầng proxy không trạng thái, siêu mỏng, cực ít khi sửa code. Trích <strong>khoá phân vùng</strong> (vd <code>tenant_id</code> / tên miền phụ), tra bảng tĩnh/cache và đẩy thẳng vào đúng 1 Cell. Tuyệt đối không chứa logic nghiệp vụ!</span></div>
  <div class="lz-layer"><span class="lz-k">Mặt phẳng điều khiển (Control Plane — tách rời hẳn)</span><span class="lz-v">Lo việc tạo khách hàng mới, tính cước, triển khai theo sóng và đẩy cấu hình. Nếu Control Plane sập, <strong>tất cả các Cell hiện có vẫn phục vụ người dùng bình thường</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cell 0 (Thử nghiệm nội bộ) · Cell 1 · … · Cell N-1</span><span class="lz-v">Mỗi Cell sở hữu riêng LB + App + Redis + Queue + PostgreSQL. Mỗi Cell có <strong>trần kích thước cứng</strong> (giới hạn số tenant/QPS tối đa) — khi đầy không bao giờ phình Cell to ra nữa, mà đúc thêm một Cell mới!</span></div>
</div>

<div class="note-ct"><strong>Bài học từ sự cố thật của cuongthai.com (18/08/2026):</strong> Một lần deploy backend đã dựng ảnh Docker nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Build xanh, đẩy xanh, tráo container xanh — rồi backend rơi vào vòng lặp khởi động lại vô tận, khiến <strong>toàn bộ API chết 502 khoảng bảy phút</strong>. Với mô hình triển khai chung một khối, <strong>vùng ảnh hưởng (blast radius) là 100%</strong>. Với Kiến trúc Cell + <strong>Triển khai theo sóng (Wave Deployment)</strong> — đẩy vào Cell 0 trước, chạy smoke-test và theo dõi tỉ lệ lỗi 5xx 10 phút rồi mới chạm Cell 1..N — đúng bản ảnh hỏng đó bị chặn đứng ở Cell 0, bảo vệ nguyên vẹn ~90% người dùng còn lại!</div>

<h4>Điều gì làm Cell Router an toàn? Giữ nó siêu mỏng và nhàm chán</h4>
<p>Mọi Cell đều đi qua một điểm chung duy nhất không thể tránh: tầng <strong>Cell Router</strong>. Nếu Router treo hoặc chứa nhiều logic dễ sinh lỗi, cả <em>N</em> Cell sập sạch cùng một giây. Vì thế Cell Router ngoài đời thực chỉ chứa vài chục dòng code thuần ánh xạ khoá sang địa chỉ Cell <em>(đoạn TypeScript minh hoạ — không chạy trong bài vì sandbox không mở socket HTTP; hiệu quả thu hẹp vùng ảnh hưởng của nó đã chạy thật ở Demo 3 ngay dưới)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ Cell Router siêu mỏng (vd Cloudflare Worker / Envoy / proxy tối giản)</span>
<span class="tok-comment">// Luật thép: KHÔNG truy vấn CSDL, KHÔNG chứa nghiệp vụ phức tạp, cực ít khi deploy.</span>
<span class="tok-comment">// Không bao giờ dùng hash % CELL_ORIGINS.length cho Cell có CSDL trạng thái — hãy đi qua bảng Logical Buckets cố định!</span>
const LOGICAL_BUCKETS = 1024;
const CELL_ORIGINS: readonly string[] = [
  <span class="tok-string">'https://cell-0.internal.example'</span>,
  <span class="tok-string">'https://cell-1.internal.example'</span>,
  <span class="tok-string">'https://cell-2.internal.example'</span>,
  <span class="tok-string">'https://cell-3.internal.example'</span>,
];

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i &lt; input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) &gt;&gt;&gt; 0;
  }
  return hash;
}

export function routeToCell(
  tenantId: string,
  bucketToCell: readonly number[],          <span class="tok-comment">// Bảng 1.024 ô cố định: thêm cell-4 chỉ đổi các ô được di chuyển</span>
  overrideMap: ReadonlyMap&lt;string, number&gt;, <span class="tok-comment">// Dùng Map.get() tránh va chạm thuộc tính prototype như "constructor"</span>
): { cellId: number; origin: string } {
  const bucket = fnv1a32(tenantId) % LOGICAL_BUCKETS;
  const cellId = overrideMap.get(tenantId) ?? bucketToCell[bucket];
  return { cellId, origin: CELL_ORIGINS[cellId] };
}</code></pre>

<h4>Vũ khí nâng cấp: Phân mảnh xáo trộn (Shuffle Sharding) chống hàng xóm ồn ào</h4>
<p>Với 8 Cell thường, nếu một khách hàng ồn ào hoặc độc hại (<code>tenant-0</code>) làm nghẽn cụm worker, API gateway hoặc hàng đợi trong Cell của nó, khoảng <code>1/8 = 12,5%</code> khách hàng vô tội chung Cell sẽ chết lây. Thế nếu thay vì gán mỗi khách hàng vào 1 Cell, ta gán mỗi khách hàng một <strong>tập con 2 Cell trong 8 Cell</strong> — áp dụng cho <strong>tầng worker không trạng thái, API gateway, hàng đợi hoặc dữ liệu có nhiều bản sao</strong> (không phải hai CSDL Primary độc lập không nhân bản chéo, vì chúng không thể tự gánh thay dữ liệu trạng thái của nhau)? Toán tổ hợp cho ta <code>C(8, 2) = 28</code> cặp khác nhau! Lúc này kể cả khi <code>tenant-0</code> làm nghẽn CẢ 2 Cell của nó, một khách hàng vô tội chỉ bị mất kết nối hoàn toàn nếu xui xẻo trùng <strong>đúng cả 2 Cell đó</strong> — xác suất giảm từ <code>1/8 (12,5%)</code> xuống chỉ còn <code>1/28 (3,6%)</code>, còn các khách chỉ trùng 1 Cell vẫn phục vụ bình thường qua Cell khoẻ còn lại! (Bạn sẽ học sâu kỹ thuật này khi <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-6-3-cell-shuffle">Cloud Architecture 6.3</a> mở đầy đủ.)</p>

<h4>Demo 3 — Đo vùng ảnh hưởng (Shared vs Cell vs Shuffle Sharding) và bảng chi phí thực tế 5 giai đoạn</h4>
<p>Chạy <code>chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code> (thuần Node 22+). Phần A mô phỏng 400 tổ chức (100.000 người dùng) chia trên 8 Cell dưới 3 sự cố thật: deploy ảnh lỗi bị chặn ở Sóng 1 (Cell 0), hàng xóm ồn ào làm nghẽn tầng worker/gateway/hàng đợi không trạng thái của nó, và lỗi ngay tại Cell Router. Phần B in bảng đối chiếu chi phí hạ tầng ước tính và quy mô đội tối thiểu xuyên suốt từ Giai đoạn 1 tới Giai đoạn 5:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Đổi tham số: CELL_COUNT=16 TENANT_COUNT=400 CELLS_PER_TENANT=2 node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</span>

const CELL_COUNT = Number(process.env.CELL_COUNT ?? 8);
const TENANT_COUNT = Number(process.env.TENANT_COUNT ?? 400);
const CELLS_PER_TENANT = Number(process.env.CELLS_PER_TENANT ?? 2);

<span class="tok-comment">// Sự cố 1 (Wave 1 = Cell 0) với Shuffle Sharding: 0 sập hẳn khi k &gt; 1, chỉ giảm tải nếu cặp cell chứa Cell 0</span>
for (let t = 0; t &lt; TENANT_COUNT; t++) {
  const hit = shuffleCellsOf[t].includes(0) ? 1 : 0;
  if (hit === shuffleCellsOf[t].length) shuffleWave1Total++;
  else if (hit &gt; 0) shuffleWave1Degraded++;
}

<span class="tok-comment">// Sự cố 2 (hàng xóm ồn ào ở tầng worker/queue không trạng thái): đếm tenant trùng CẢ k cell vs trùng 1 cell</span>
const noisyShuffleSet = new Set(shuffleCellsOf[noisyTenant]);
for (let t = 1; t &lt; TENANT_COUNT; t++) {
  const overlap = shuffleCellsOf[t].filter((c) =&gt; noisyShuffleSet.has(c)).length;
  if (overlap === shuffleCellsOf[t].length) affectedShuffleTotal++;
  else if (overlap &gt; 0) affectedShuffleDegraded++;
}</code></pre>

<div class="out">=== PHAN A: SO SANH VUNG ANH HUONG (BLAST RADIUS) KHI CO SU CO ===
He thong: 400 to chuc (tenant) = 100,000 nguoi dung | 8 Cell doc lap | Shuffle Sharding: 2 cell/tenant (C(8,2) = 28 to hop)

Su co thuc chien                            Shared (Stage 4)        Cell (8 o)     Shuffle (2/8)
------------------------------------------------------------------------------------------------
1. Deploy anh loi (Wave 1 = Cell 0)           100.0% (400 T)      12.3% (49 T)        0.0% (0 T)
   (trong do Shuffle giam hieu nang)                       -                 -      22.5% (90 T)
2. Hang xom on ao (nghen worker/queue)        100.0% (399 T)       9.3% (37 T)       4.0% (16 T)
   (trong do Shuffle giam hieu nang)                       -                 -     45.1% (180 T)
3. Cell Router sap / bug toan cuc             100.0% (400 T)    100.0% (400 T)    100.0% (400 T)

Giai thich Su co 1: Wave deploy chan anh loi ngay tai Cell 0: Cell thuong chi cham 12.3% (49 T = 12,250 user, bao ve 87,750 user); Shuffle (2/8) co 0.0% (0 T) sap hoan toan va 22.5% (90 T) giam hieu nang do mat 1/2 cell nhung van chay bang cell con lai.
Giai thich Su co 2: Khi tenant-0 lam nghen tang worker/gateway/queue khong trang thai cua rieng no, Shuffle (2/8) chi co 16 tenant vo toi trung CA 2 cell (xac suat ly thuyet 1/28 = 3.6%) bi mat ket noi hoan toan; 180 tenant chi mat 1 cell va van phuc vu qua cell con lai.
Giai thich Su co 3: Cell Router la tang dung chung duy nhat -&gt; phai SIEU MONG, tinh va it thay doi nhat co the.

=== PHAN B: TONG CHI PHI &amp; DO PHUC TAP TU GIAI DOAN 1 -&gt; GIAI DOAN 5 (GIA DINH THAM CHIEU) ===
Luu y: Day la chi phi ha tang uoc tinh theo quy mo tuong ung de thay BUOC NHAY do phuc tap, khong phai bang gia co dinh.

Giai doan                                           Ha tang uoc tinh       Doi toi thieu  Phu hop khi
----------------------------------------------------------------------------------------------------------------------------------
Giai doan 1 (1 VPS)                                  $15 - $40/thang               1 dev  cuongthai.com, MVP, do an, &lt; 10k DAU
Giai doan 2 (Tach DB + R2 + CDN)                    $50 - $200/thang           1 - 2 dev  San pham dang tang truong, 10k - 50k DAU
Giai doan 3 (Stateless + LB)                       $200 - $800/thang           2 - 5 dev  Zero-downtime deploy, 50k - 200k DAU
Giai doan 4 (Cache + Replica + Queue)            $800 - $5.000/thang          5 - 15 dev  LabFlow 50 truong, 200k - 2M+ DAU
Giai doan 5 (Shard + Multi-Region + Cell)  $15.000 - $100.000+/thang  20+ dev + SRE 24/7  Mang xa hoi/chat/cloud toan cau, &gt; 5M DAU hoac luat cu tru</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cell giả" (Fake Cells — vẫn ẩn phụ thuộc dùng chung).</strong> Một đội tự hào vẽ 8 Cell độc lập trên slide — nhưng cả 8 Cell lại gọi chung một cụm Redis đọc feature flag, hoặc gọi chung một CSDL xác thực trung tâm, hoặc gọi đồng bộ sang Control Plane ở mỗi request. Ngày thứ dùng chung đó trục trặc, cả 8 Cell rủ nhau chết sạch cùng lúc! Cô lập Cell thật sự phải vượt qua bài kiểm tàn nhẫn: <em>nếu ngay lúc này tôi rút dây mạng của Cell 0 và tắt luôn Control Plane, liệu Cell 1–7 có vẫn phục vụ 100% lưu lượng bình thường không?</em></p></div>

<h3>5. Đa số sản phẩm KHÔNG BAO GIỜ tới đây — và đó là tin vui</h3>

<p>Lùi lại một bước, đặt Demo 3 Phần B cạnh Demo 1 Phần A. Bạn sẽ thấy một vách đá khổng lồ giữa Giai đoạn 4 và Giai đoạn 5:</p>
<ul>
  <li><strong>Chi phí hạ tầng nhảy vọt một bậc độ lớn:</strong> chạy nhiều mảnh trên nhiều vùng địa lý (kèm bản sao dự phòng, phí băng thông xuyên vùng, các Cell tách biệt và giám sát 24/7) đẩy hoá đơn hàng tháng từ vài nghìn USD lên hàng chục nghìn USD — chưa kể hoá đơn ẩn còn đắt hơn gấp bội là <strong>đội ngũ 20+ kỹ sư và lịch trực sự cố SRE 24/7</strong>.</li>
  <li><strong>Phần lớn sản phẩm thật sống khoẻ suốt vòng đời ở Giai đoạn 1–4:</strong> chính <code>cuongthai.com</code> chạy trên 1 VPS (6 GB RAM) + Cloudflare R2 + Cloudflare CDN (Giai đoạn 1–2) và gánh mượt lưu lượng học viên mỗi ngày. Ngay cả dự án cuối khoá của chúng ta, <strong>LabFlow AI mở rộng ra 50 trường đại học</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Bài 13.1</a>), ở Demo 1 Phần A cũng chỉ đạt đỉnh ~104 ghi/giây — Giai đoạn 4 (CDN + Redis + Read Replica + Hàng đợi + phân vùng PostgreSQL theo tháng cho dữ liệu cảm biến IoT) giải quyết quá đẹp mà vẫn giữ trọn vẹn giao dịch ACID!</li>
  <li><strong>Ai mới thật sự cần bước lên Giai đoạn 5?</strong> Các nền tảng nhắn tin/mạng xã hội toàn cầu — điển hình như <strong>Discord</strong> đã công bố trên blog kỹ thuật chính thức hành trình chuyển từ MongoDB sang Cassandra năm 2017 để lưu hàng tỉ tin nhắn rồi sang ScyllaDB năm 2023 để lưu hàng nghìn tỉ tin nhắn (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>) — nhà cung cấp hạ tầng cloud, cổng thanh toán quốc tế, và các sản phẩm SaaS đa châu lục chịu luật cư trú dữ liệu bắt buộc hoặc cam kết SLO 99,99%+ (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>).</li>
</ul>

<p>Dấu hiệu của kỹ sư mới vào nghề là gặp bảng trắng nào cũng đòi sharding và Active-Active. Dấu hiệu của kỹ sư senior là <strong>hiểu thấu cơ chế Giai đoạn 5, thiết kế API hôm nay sao cho không tự chặn đường lên Giai đoạn 5 về sau, và đủ kỷ luật để ở yên tại Giai đoạn 2–4 cho tới khi số đo thực tế buộc phải nhảy</strong>.</p>

<h3>6. Nếu… thì sao? Và góc kẻ xấu ở Giai đoạn 5</h3>

<p>Giai đoạn 5 giải thoát bạn khỏi trần một máy — nhưng đồng thời mở ra những kiểu hỏng hóc và bề mặt tấn công hoàn toàn mới:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một tổ chức lớn tăng tải gấp 10 lần sau một đêm làm quá tải Shard 2 thì sao?</div><div class="lz-nsub">Nhờ bảng Logical Buckets, bạn dựng thêm một mảnh riêng, chạy quy trình <strong>ghi kép (dual-write) &rarr; chép bù dữ liệu cũ (backfill) &rarr; đối chiếu &rarr; đổi con trỏ ô nguyên tử</strong> (di chuyển không gián đoạn sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>), hoặc muối khoá ghép riêng cho bảng nóng của tổ chức đó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu tuyến cáp quang biển giữa Singapore và châu Âu đứt 15 phút thì sao?</div><div class="lz-nsub">Ở Active-Passive, EU thấy mất tín hiệu — <strong>TUYỆT ĐỐI không tự động nâng cấp EU mù quáng</strong> khi chưa cô lập cứng (fencing / thu hồi lease) vùng SG, nếu không SG vẫn tiếp tục nhận ghi và sinh ra chia não (split-brain). Ở Geo-Pinned Active-Active, người dùng SG vẫn chạy bình thường ở SG, người dùng EU vẫn chạy ở EU; chỉ các thao tác gọi chéo hai vùng mới tạm suy giảm có chủ đích.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một cờ tính năng (feature flag) cấu hình lỗi bị Control Plane đẩy xuống mọi Cell cùng lúc?</div><div class="lz-nsub">Nếu cả 8 Cell đồng loạt tải cùng một tệp cấu hình toàn cục trong cùng một phút, một biểu thức regex sai sẽ đánh sập 100% hệ thống! Cách phòng: <strong>đẩy cấu hình cũng phải theo sóng (wave rollout)</strong> — chỉ Cell 0 nhận cấu hình mới trước và chạy thử an toàn rồi mới mở sang Cell 1..N.</div></div></div>
</div>

<h4>Kẻ xấu lợi dụng kiến trúc Giai đoạn 5 thế nào — và cách phòng</h4>
<ul>
  <li><strong>Tấn công băm tụ vào một mảnh (Algorithmic Hash-Flooding / Hot-Shard DoS):</strong> Nếu hàm định tuyến mảnh dùng hàm băm công khai không có khoá bí mật (như CRC32 trần hoặc chia dư đơn giản) trên chuỗi người dùng tự chọn, kẻ tấn công chỉ cần tạo hàng nghìn tài khoản có mã băm cố tình rơi hết vào <strong>Shard 0</strong> để đánh sập 1/<em>N</em> người dùng bằng lượng băng thông rất nhỏ. <em>Cách phòng:</em> băm có khoá bí mật phía server (HMAC-SHA256) hoặc ánh xạ qua bảng thư mục tường minh, kết hợp giới hạn tần suất (rate limit) theo từng tenant ở tầng biên.</li>
  <li><strong>Đánh đua tiêu tiền hai lần xuyên vùng (Cross-Region Double-Spend):</strong> Trên hệ ví hoặc mã giảm giá dùng Active-Active đa chủ bất đồng bộ, kẻ xấu gửi đồng thời hai lệnh <code>POST /withdraw</code> hoặc <code>POST /redeem</code> — một gói đi qua proxy Singapore, một gói đi qua proxy Đức — trong cửa sổ trễ 180 ms để rút cùng một số dư hai lần (đúng lỗi bạn vừa thấy tận mắt ở Demo 2 Phần B2!). <em>Cách phòng:</em> cấm tuyệt đối ghi đồng thời đa vùng lên cùng số dư/tồn kho; ép buộc ghi tại đúng một vùng chủ (Geo-Pinned Home-Region) kèm ràng buộc cứng ở CSDL (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>).</li>
  <li><strong>Hàng xóm độc hại (Noisy-Neighbor Poison Pill):</strong> Một tài khoản cố tình gửi truy vấn nặng làm nghẹt toàn bộ kết nối CSDL hoặc luồng xử lý dùng chung. <em>Cách phòng:</em> hạn mức riêng từng tenant, giới hạn thời gian câu lệnh (<code>statement_timeout</code>), cô lập bằng Cell và Shuffle Sharding để một kẻ phá rối không kéo chết cả nền tảng.</li>
  <li><strong>Dò địa chỉ và đi vòng qua Cell Router:</strong> Nếu địa chỉ nội bộ của từng Cell (<code>cell-0.internal…</code>) vô tình mở ra internet công khai mà thiếu tường lửa/mTLS, kẻ xấu bỏ qua WAF và rate limit ở tầng biên để đánh thẳng vào từng Cell. <em>Cách phòng:</em> mọi Cell nằm hoàn toàn trong mạng riêng (private subnet) và chỉ nhận lưu lượng có xác thực từ Cell Router / Edge.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Viết Design Doc + ADR chốt điều kiện kích hoạt và chi phí trước khi đụng Giai đoạn 5:</strong> Trước khi duyệt dự án sharding hay multi-region, tech lead và ban kiến trúc luôn yêu cầu tài liệu thiết kế (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>) trả lời bằng số: <em>"Ta đã đi hết Cửa 1–4 chưa? Chỉ số thật nào (QPS ghi, dung lượng TB, p99 địa lý, yêu cầu pháp lý) bắt buộc phải lên Giai đoạn 5 ngay bây giờ, và hoá đơn hạ tầng + nhân sự cộng thêm là bao nhiêu?"</em></li>
  <li><strong>Dùng công cụ đã kiểm chứng thay vì tự viết tay bộ sharding:</strong> Rất ít đội tự code lại tầng định tuyến shard từ con số 0. Họ chọn các nền tảng có sẵn như Citus (phần mở rộng PostgreSQL), Vitess (sharding cho MySQL), CockroachDB/Spanner (SQL phân tán) hoặc DynamoDB/Cassandra/ScyllaDB (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a>) — và di chuyển dữ liệu theo quy trình ghi kép &rarr; chép bù &rarr; đọc bóng &rarr; cắt chuyển (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</li>
  <li><strong>Diễn tập chuyển vùng định kỳ (Game Days):</strong> Một vùng dự phòng Active-Passive chưa từng chạy thử failover ngoài thực tế chỉ là lời hứa trên giấy — tới ngày vùng chính sập thật, DNS TTL dài, thiếu biến môi trường hoặc schema lệch phiên bản sẽ làm kẹt chuyển mạch. Các đội SRE chuyên nghiệp tổ chức diễn tập rút tải vùng (Game Day) theo lịch để đo RTO/RPO thật.</li>
  <li><strong>Khống chế trần kích thước Cell + triển khai sóng tự động:</strong> Mỗi Cell được chốt giới hạn cứng (vd tối đa 50 tổ chức hoặc 2.000 QPS), bản phát hành mới bắt buộc qua Cell 0 với cửa kiểm tự động (smoke-test + ngưỡng lỗi 5xx/p99) và tự lùi bản (rollback) trước khi chạm tới Sóng 2.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher:</strong> <em>"Startup của mình đang có 10.000 người dùng hoạt động mỗi ngày trên một máy PostgreSQL và truy vấn bắt đầu chậm. Mình có nên chia thành 4 shard không?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Không! 10.000 DAU là quá nhỏ so với sức một máy PostgreSQL. Việc cần làm trước là đo truy vấn chậm, bổ sung chỉ mục, kiểm tra connection pool (PgBouncer), thêm cache/read replica (Giai đoạn 4) hoặc nâng cấu hình máy. Sharding làm mất <code>JOIN</code> xuyên mảnh và đội chi phí vận hành mà không hề sửa được truy vấn viết dở.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Vậy chỉ số nào mới thật sự thuyết phục bạn phải shard?" (Khi tốc độ ghi đỉnh liên tục hoặc tập dữ liệu nóng vượt trần một máy chủ đơn lớn nhất có thể thuê, ngay cả sau khi đã tối ưu truy vấn, phân vùng bảng và tách dọc theo nghiệp vụ.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nhảy thẳng vào trả lời "Có, mình shard theo <code>user_id</code>" — lộ ngay chưa từng đo tải thực tế của CSDL.</li>
    </ul>
  </li>
  <li><strong>Junior:</strong> <em>"Hệ thống đang chia 4 mảnh bằng <code>hash(user_id) % 4</code> và cần thêm mảnh thứ 5. Chuyện gì xảy ra, và nên thiết kế định tuyến thế nào thay thế?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Với <code>% N</code>, đổi <code>N</code> từ 4 lên 5 làm đổi đích của khoảng 80% toàn bộ khoá (79,8% trong Demo 1), kéo theo cơn bão di chuyển dữ liệu. Thay vào đó dùng <strong>Consistent Hashing kèm nút ảo (virtual nodes)</strong> hoặc <strong>bảng Logical Buckets / Directory cố định</strong> (vd 1.024 ô hoặc 16.384 slot) để khi thêm mảnh thứ 5 chỉ di chuyển ~20% (<code>1/5</code>) khoá.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Vì sao Consistent Hashing cần nút ảo?" (Nếu mỗi mảnh chỉ có 1 điểm trên vòng băm thì 4–5 điểm phân bố rất không đều gây lệch tải lớn; đặt 100–200 nút ảo mỗi mảnh giúp phân tải mượt hơn hẳn.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nói "Consistent Hashing không phải di chuyển khoá nào khi thêm mảnh" — sai; nó giảm lượng di chuyển về mức tối thiểu lý thuyết <code>1/N_mới</code> chứ không phải bằng 0!</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm):</strong> <em>"Ứng dụng đặt vé/ví của ta mở rộng từ Singapore sang châu Âu. Có nên dựng PostgreSQL Active-Active Đa chủ ở cả hai vùng để ai ghi cũng nhanh không?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Không dùng đa chủ bất đồng bộ cho cùng một dòng ví hoặc ghế! Với LWW và độ trễ xuyên biển ~180 ms, hai người ở hai châu lục cùng đặt ghế sẽ gây bán vượt và mất lệnh trừ tiền (như Demo 2 Phần B2 đã chứng minh), còn đồng thuận đồng bộ xuyên biển lại làm <em>mọi</em> lệnh ghi chậm thêm +180 ms. Phương án thực dụng là <strong>Geo-Pinned Active-Active (ghim vùng chủ)</strong>: sự kiện/tổ chức châu Âu ghi tại EU, sự kiện/tổ chức châu Á ghi tại SG, request xuyên vùng chuyển tiếp về đúng vùng chủ.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu vùng chính Singapore trong Active-Passive bị sập, sao không nâng vùng Đức lên làm chính ngay tức thì?" (Hai rủi ro: độ trễ nhân bản bất đồng bộ tạo ra RPO &gt; 0 mất các giao dịch cuối, và nếu Singapore sống lại khi chưa bị cô lập cứng (fencing) sẽ xảy ra chia não split-brain.)</li>
      <li><strong>Lỗi hay gặp:</strong> Khẳng định "Active-Active cho cả độ trễ bằng 0 lẫn nhất quán mạnh toàn cầu cùng lúc" — vi phạm tốc độ ánh sáng và định lý CAP.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>"Kiến trúc Cell khác gì với việc chỉ sharding CSDL, và sai lầm lớn nhất khi triển khai Cell là gì?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Sharding CSDL chỉ cô lập tầng dữ liệu; một bản deploy app lỗi, một cụm Redis chung chết hoặc một hàng đợi nghẽn vẫn đánh sập 100% người dùng. Một Cell cô lập <strong>trọn bộ ngăn xếp</strong> (App + Cache + Queue + DB) cho từng nhóm khách hàng cố định, khoanh vùng ảnh hưởng tối đa ở <code>1/N</code> khi deploy lỗi (nhờ triển khai sóng) hoặc gặp hàng xóm ồn ào. Sai lầm lớn nhất là dựng "Cell giả" — để sót phụ thuộc dùng chung (Redis chung, gọi đồng bộ Control Plane, hoặc nhét logic nghiệp vụ vào Cell Router) khiến 100% hệ thống vẫn chết chung một điểm.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Shuffle Sharding cải thiện thêm gì so với Cell thường?" (Gán mỗi khách hàng <em>k</em> trong <em>N</em> cell tạo ra <code>C(N, k)</code> tổ hợp, hạ mạnh xác suất hai khách hàng trùng toàn bộ cell — vd từ 12,5% xuống 3,6% với 2/8 — nên hàng xóm ồn ào rất hiếm khi làm mất kết nối hoàn toàn khách vô tội.)</li>
      <li><strong>Lỗi hay gặp:</strong> Đánh đồng Cell với microservices — microservices tách ngang theo <em>tính năng</em> (vẫn gọi chéo nhau), còn Cell nhân bản dọc trọn bộ hệ thống tách theo <em>tập khách hàng</em>.</li>
    </ul>
  </li>
</ol>

<h3>Chạy thử từng bước cả 3 demo trên máy của bạn</h3>
<p>Toàn bộ con số trong bài đều chạy trực tiếp bằng Node thuần, không cần cài gói ngoài (Node 22.13+ chạy thẳng <code>node:sqlite</code>; với Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code> cho Demo 2):</p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy lần lượt cả 3 demo Giai đoạn 5 từ thư mục gốc dự án</span>
node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs
node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs
node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử mở rộng 8 &rarr; 9 mảnh với khách hàng nóng 55%:</strong> Chạy <code>SHARDS_BEFORE=8 SHARDS_AFTER=9 VNODES=200 HOT_SHARE=0.55 node chay/sysd-2-5-shard-multiregion/01-khi-nao-shard-va-chia-lai-manh.mjs</code>. Đối chiếu tỉ lệ khoá phải dọn nhà của Modulo (<code>88,9%</code>!) so với Consistent Hashing (<code>9,4%</code>) và Logical Buckets (<code>11,0%</code>), và xem muối khoá kéo <code>shard-2</code> từ <code>171,1%</code> quá tải xuống <code>36,3%</code> như thế nào.</li>
    <li><strong>Tăng gấp đôi độ trễ nhân bản và đổi tồn kho ghế:</strong> Chạy <code>REPL_LAG_MS=400 INIT_STOCK=12 node chay/sysd-2-5-shard-multiregion/02-active-passive-vs-active-active.mjs</code>. Ghi lại lượng mất dữ liệu RPO tăng từ <code>8</code> lên <code>16</code> giao dịch (<code>2.400.000 VND</code>), và kiểm tra rằng Active-Active LWW vẫn bán vượt <code>2</code> ghế trong khi Geo-Pinned giữ nguyên <code>0</code> bán vượt.</li>
    <li><strong>Tăng lên 16 Cell độc lập:</strong> Chạy <code>CELL_COUNT=16 TENANT_COUNT=400 CELLS_PER_TENANT=2 node chay/sysd-2-5-shard-multiregion/03-kien-truc-cell-va-vung-anh-huong.mjs</code>. Quan sát vùng ảnh hưởng Sóng 1 của Cell thường giảm còn <code>5,3%</code> (<code>21</code> tổ chức), còn Shuffle Sharding (<code>2/16</code>) có <code>0,0%</code> sập hoàn toàn và <code>11,3%</code> (<code>45</code> tổ chức) giảm hiệu năng ở Sóng 1, trong khi tỉ lệ mất kết nối hoàn toàn vì hàng xóm ồn ào giảm chỉ còn <code>1,0%</code> (4/399 tổ chức, khớp xác suất <code>1/C(16,2) = 1/120</code>).</li>
    <li><strong>Ghi chú quyết định (ADR ngắn) Giai đoạn 5 cho LabFlow (50 trường đại học):</strong> Viết một đoạn 6 dòng trả lời: (a) Dựa vào Demo 1 Phần A, LabFlow hiện có nên shard CSDL PostgreSQL lõi không? Vì sao? (b) Bảng nào trong LabFlow nên áp dụng Cửa 3 (phân vùng theo tháng + lưu kho lạnh R2) đầu tiên? (c) Nếu LabFlow mở rộng sang các trường đối tác ở châu Âu có yêu cầu lưu dữ liệu tại EU, bạn chọn mô hình nhiều vùng nào ở Mục 3?</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 lệnh đổi tham số chạy trơn tru trên máy bạn với đúng các tỉ lệ đã kiểm, bạn giải thích được cho đồng đội vì sao LWW gây bán vượt ghế ở Demo 2, và ghi chú ADR cho LabFlow chọn Giai đoạn 4 + phân vùng bảng cho 50 trường (và chỉ chuyển sang Geo-Pinned Home-Region khi có luật cư trú dữ liệu EU).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Horizontal sharding (Phân mảnh ngang)</span><span class="v">Tách một CSDL lớn thành nhiều máy chủ CSDL độc lập, mỗi máy giữ một tập con dòng dữ liệu theo khoá phân mảnh.</span></div>
  <div class="kv"><span class="k">Table partitioning (Phân vùng bảng)</span><span class="v">Chia một bảng lớn thành nhiều bảng con (vd theo tháng) trong <em>cùng một</em> máy chủ CSDL để giữ chỉ mục nóng trong RAM và xoá dữ liệu cũ nhanh.</span></div>
  <div class="kv"><span class="k">Consistent hashing &amp; Virtual nodes (Băm nhất quán &amp; nút ảo)</span><span class="v">Định tuyến theo vòng tròn có nhiều điểm ảo cho mỗi mảnh để khi thêm mảnh mới chỉ di chuyển ~<code>1/N</code> khoá và ít lệch tải.</span></div>
  <div class="kv"><span class="k">Hot shard (Mảnh nóng)</span><span class="v">Một mảnh duy nhất quá tải do khoá phân mảnh lệch hoặc có khách hàng khổng lồ, làm sập hiệu năng dù các mảnh khác còn rảnh.</span></div>
  <div class="kv"><span class="k">RPO &amp; RTO (Mục tiêu điểm &amp; thời gian khôi phục)</span><span class="v">Mức mất dữ liệu tối đa chấp nhận được tính bằng thời gian (RPO) và thời gian gián đoạn tối đa chấp nhận được (RTO) khi chuyển mạch thảm hoạ.</span></div>
  <div class="kv"><span class="k">Split-brain (Chia não)</span><span class="v">Hai vùng hoặc hai nút cùng tin mình là Primary đang hoạt động, cùng nhận ghi tạo ra hai lịch sử dữ liệu xung đột.</span></div>
  <div class="kv"><span class="k">Geo-Pinned Active-Active (Đa vùng ghim vùng chủ)</span><span class="v">Cả hai vùng đều hoạt động và nhận ghi, nhưng mỗi người dùng/tổ chức chỉ ghi tại đúng một vùng chủ duy nhất để không sinh xung đột.</span></div>
  <div class="kv"><span class="k">Cell-based architecture &amp; Blast Radius (Kiến trúc cell &amp; vùng ảnh hưởng)</span><span class="v">Cô lập trọn bộ ngăn xếp độc lập sau một Cell Router siêu mỏng để bản deploy lỗi hoặc hàng xóm ồn ào chỉ ảnh hưởng tối đa <code>1/N</code> người dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đi hết Cửa 1–4 trước khi nghĩ tới sharding:</strong> tối ưu truy vấn/chỉ mục, nâng cấp dọc, phân vùng bảng + xuất kho lạnh R2 và tách dọc theo nghiệp vụ giúp đa số sản phẩm đi qua mốc hàng trăm nghìn người dùng mà vẫn giữ trọn ACID và <code>JOIN</code>.</li>
  <li><strong>Không dùng <code>hash(k) % N</code> cho shard lưu bền vững:</strong> thêm từ 4 lên 5 mảnh khiến <code>79,8%</code> khoá phải di chuyển trong Demo 1, còn Consistent Hashing (<code>20,2%</code>) và Logical Buckets (<code>19,7%</code>) bám sát đáy lý thuyết <code>20,0%</code> — đồng thời xử lý Hot Shard bằng mảnh riêng hoặc muối khoá ghép.</li>
  <li><strong>Multi-region bị chi phối bởi tốc độ ánh sáng và định lý CAP:</strong> Active-Passive sạch xung đột ghi nhưng đối mặt RPO &gt; 0 (mất <code>8/200</code> giao dịch ở độ trễ 180 ms trong Demo 2) và chia não nếu thiếu fencing; Active-Active LWW bán vượt âm thầm <code>4/10</code> ghế dưới sai lệch đồng hồ 35 ms; <strong>Geo-Pinned Home-Region</strong> cân bằng tốt nhất giữa tốc độ cục bộ và không xung đột.</li>
  <li><strong>Kiến trúc Cell khoanh vùng ảnh hưởng như khoang kín nước tàu biển:</strong> triển khai theo sóng chặn ảnh lỗi ngay ở Cell 0 (<code>12,3%</code> trên Cell thường và <code>0,0%</code> sập hẳn / <code>22,5%</code> giảm hiệu năng trên Shuffle <code>2/8</code> thay vì <code>100%</code> trong Demo 3), còn Shuffle Sharding hạ tỉ lệ sập hoàn toàn vì hàng xóm ồn ào trên tầng worker/queue không trạng thái xuống <code>4,0%</code> — với điều kiện Cell Router siêu mỏng và các Cell không dùng chung gì trên đường dữ liệu.</li>
  <li><strong>Đa số sản phẩm không bao giờ chạm Giai đoạn 5:</strong> hãy giữ API sẵn sàng shard ngay từ sớm, nhưng chỉ trả hoá đơn hạ tầng và SRE 24/7 của Giai đoạn 5 khi số đo ghi đỉnh, độ trễ toàn cầu hoặc luật cư trú dữ liệu thật sự ép buộc.</li>
  <li>Tiếp theo — ghép trọn 5 giai đoạn trong <a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">Bài 2.6 — Lab chương 2 &amp; Mốc dự án 2</a>, nơi bạn lập lộ trình mở rộng hoàn chỉnh cho LabFlow AI.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Tài liệu chính thức định nghĩa Cell, Cell Router siêu mỏng, tách Control Plane, giới hạn kích thước Cell và triển khai theo sóng.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Chuỗi bài kỹ thuật thực chiến về shuffle sharding, cô lập tải, kiến trúc chịu lỗi nhiều vùng và tránh bẫy chuyển mạch.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Câu chuyện thật của một hệ thống thật sự bước vào Giai đoạn 5: phân mảnh tin nhắn, hot partition và di chuyển từ Cassandra sang ScyllaDB.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Phân vùng bảng khai báo (<code>PARTITION BY RANGE/LIST/HASH</code>), <code>DETACH PARTITION CONCURRENTLY</code> và cơ chế nhân bản.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Quản trị trạng thái quan trọng, diễn tập phục hồi thảm hoạ, triển khai từng bước và vì sao độ phức tạp là kẻ thù của độ tin cậy.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: 5-Stage Scaling Audit (StudySpot) & 🛠 Milestone 2|||2.6 — 🧪 Lab 2: Kiểm toán Mở rộng 5 Giai đoạn (StudySpot) & 🛠 Mốc dự án 2",
      slug: "sysd-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 2 qua bài lab thực chiến kiểm toán lộ trình 5 giai đoạn của StudySpot (1 VPS & PITR, TCO tách DB + R2/CDN, Stateless + Rolling Deploy + Cron Fencing, Multi-tier Cache + Replica LSN + 2-lane Queue/Outbox, Thang kiểm 5 cửa Sharding + Geo-Pinned + Cell) và hoàn thành Mốc dự án 2.",
      content: `
${G02_6}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Lab &amp; Project Milestone 2</span>
<h2>Lab 2 &amp; Milestone 2: Audit a 5-stage scaling roadmap from one VPS to one million users</h2>
<p class="lead">Every scaling upgrade solves one bottleneck and introduces a new failure mode: moving the database adds network round-trip latency, adding app servers breaks rolling deploys and cron jobs, adding caches and replicas brings stale reads and lost events, and sharding too early burns months of engineering time for nothing. In this lab you audit a flawed 5-stage scaling plan for a campus study-hub network (<strong>StudySpot</strong>), repair five Chapter 2 engineering defects in runnable Node.js + SQLite code, and ship <strong>Project Milestone 2</strong> for your own course-long project.</p>

<div class="callout ok"><p><strong>Synthesis of Chapter 2:</strong> This lab unites all five stages from <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1 (Stage 1: One VPS, budgets, SPOFs &amp; backups)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2 (Stage 2: Split DB, CDN/R2 &amp; off-VPS build)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3 (Stage 3: Stateless apps, LB N+1, rolling deploy &amp; cron fencing)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4 (Stage 4: Multi-tier cache, read replicas &amp; queues)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5 (Stage 5: Sharding, multi-region &amp; cell-based architecture)</a>. If you already studied foundational building blocks in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">Object Storage 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design 8.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">9.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">9.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">9.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2</a>, or <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>, this lab connects all five stages into one quantitative upgrade audit. The sample scenario (<strong>StudySpot</strong>) is deliberately <em>not</em> one of the five suggested course topics and differs from UniPrint (<a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>) and DormShuttle (<a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>) so you practice every architectural move without getting pre-baked answers for your own Milestone 2.</p></div>

<h3>1. Real-world brief &amp; Lab 2 assignment: Rescue StudySpot's 5-stage scaling proposal</h3>
<p>Think of Chapter 2 like expanding a neighborhood study cafe into a 40-branch chain: first you stop baking bread in the same cramped kitchen where you store cash and back up your ledger off-site (Stage 1), then you move the cold room and warehouse off the storefront (Stage 2), hire a host to seat guests across identical waitstaff who do not keep orders in their pockets (Stage 3), place pre-made grab-and-go shelves, extra lookup binders, and an order ticket rail between the cashier and kitchen (Stage 4), and only split into separate regional kitchens or watertight branches when one central kitchen physically hits its ceiling (Stage 5). Imagine your team runs <strong>StudySpot — a group-study room booking, lecture-slide vault, and exam-prep hub</strong> expanding across 40 university campuses (<code>120,000 DAU</code>). A junior architect just submitted a flashy scaling pitch proposing "jump straight to 8 database shards + Active-Active multi-region LWW" while missing five concrete defects across Stages 1 to 5:</p>
<ul>
  <li><strong>Stage 1 blind spot (Lesson 2.1):</strong> StudySpot currently runs on a single <code>6,144 MB RAM / 40 GB SSD</code> VPS (just like <code>cuongthai.com</code>: Cloudflare → nginx → Docker Compose with Next.js, Express/TypeScript, PostgreSQL, Redis). Steady-state RAM sits at <code>5,400 MB</code>, leaving <code>744 MB</code> free — so the pitch claims RAM is safe, ignoring that running <code>docker build</code> directly on the VPS spikes another <code>+2,200 MB</code> (<code>7,600 MB</code> → OOM kill <code>Exited 137</code>) while <code>7.6 GB</code> of build cache + <code>8.5 GB</code> of unrotated logs crush the <code>40 GB</code> disk down to <code>1.8 GB</code> (<code>ENOSPC</code>). Worse, database backups sit on the <em>same VPS disk</em> and have never been restore-tested.</li>
  <li><strong>Stage 2 blind spot (Lesson 2.2):</strong> To split out PostgreSQL, the pitch picks self-hosted PG on a second VPS (<code>$30/month</code>) over Managed Single-AZ (<code>$72/month</code>) and Managed Multi-AZ (<code>$140/month</code>) because "$30 is cheaper" — ignoring <code>6h vs 1h</code> monthly ops labor at <code>$35/h</code>, ignoring how an <code>N+1</code> room-list endpoint (<code>1 + 24 = 25 SQL</code> queries) explodes across higher network RTT (<code>0.25 ms → 70 ms</code>), and leaving <code>1,800 GB/month</code> (<code>22.4 Mbps</code> peak) of lecture PDFs/videos on the App VPS or S3 without analyzing R2 zero-egress under cache-busting attacks (<code>?cb=...</code>).</li>
  <li><strong>Stage 3 blind spot (Lesson 2.3):</strong> For <code>450 req/s</code> peak load (<code>140 req/s</code> safe per app), the pitch provisions <code>N = ceil(450 / 140) = 4</code> app servers — which <em>fails</em> <code>N+1</code> redundancy (3 remaining servers only handle <code>420 &lt; 450 req/s</code>). Once you scale to <code>N = 5</code> at <code>16</code> DB connections per app, steady state is <code>80/85</code> usable connections (<code>100 - 15</code> reserved), but a rolling deploy with <code>maxSurge = +1</code> hits <strong><code>96/85</code> connections and crashes PostgreSQL</strong> without PgBouncer! Meanwhile, <code>preStopWaitMs = 0</code> drops hundreds of <code>502</code> requests during the LB's <code>4,000 ms</code> health-check window, and the nightly settlement cron runs on all 4 nodes with no lease or <code>fencing_token</code>.</li>
  <li><strong>Stage 4 blind spot (Lesson 2.4):</strong> At <code>2,400 req/s</code> peak reads (<code>450 req/s</code> DB read ceiling), the pitch celebrates a <code>98%</code> cache hit rate (<code>48 req/s</code> to DB) without testing what happens when cache hit drops to <code>90%</code> (<code>5×</code>), <code>50%</code> (<code>25×</code>), or <code>0%</code> cold restart (<code>50× → 2,400 req/s</code> instant collapse). It routes reads blindly to a Read Replica during a <code>1,000 ms</code> lag spike (causing massive Read-Your-Writes bugs), dumps login OTP emails and bulk PDF exports into one shared FIFO queue (stalling OTP by &gt;30 seconds), and uses naive Dual-Write (losing events on app crash).</li>
  <li><strong>Stage 5 blind spot (Lesson 2.5):</strong> Even though <code>120,000 DAU</code> generates only <code>25.0 avg / 150.0 peak writes/s</code> and <code>2.52 TB</code> over 5 years (well within 1 PostgreSQL Primary + table partitioning), the pitch demands 8 horizontal shards immediately, hashes keys with <code>hash % N</code> (moving <code>~80%</code> of keys on 4→5 expansion), ignores a single mega-university causing <code>45%</code> hot-shard traffic, proposes Active-Active Last-Write-Wins (LWW) for seat booking across SG + EU with <code>+35 ms</code> clock skew (causing oversells), and deploys all 320 tenants into one Shared cluster (<code>100%</code> blast radius).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (2.1)</span><span class="lz-t">1 VPS budgets &amp; PITR</span><span class="lz-d">Prove OOM 137 &amp; 1.8 GB disk crash on 1 VPS, then run a real SQLite <code>VACUUM INTO</code> + SHA-256 bit-flip check + <code>rm -rf</code> + WAL PITR drill (<code>RPO = 0</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (2.2)</span><span class="lz-t">Split DB TCO &amp; R2/CDN</span><span class="lz-d">Compute TCO &amp; hourly break-even (<code>$8.40/h</code> / <code>$22.00/h</code>), measure <code>RTT × 25 SQL</code> N+1 explosion, and compare S3 vs R2 under <code>?cb=...</code> attack.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (2.3)</span><span class="lz-t">N+1, Rolling &amp; Fencing</span><span class="lz-d">Size <code>N = 5</code> + catch <code>maxSurge 96/85</code> → PgBouncer, prove <code>preStop 5000ms</code> drops <code>0</code> requests, and block a 7s GC pause with SQLite <code>fencing_token</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (2.4)</span><span class="lz-t">Cache, LSN &amp; Outbox</span><span class="lz-d">Quantify miss-rate amplification, prove <code>0</code> RYW errors with 2-file SQLite LSN Watermark, separate 2 queue lanes, and prove Outbox vs Dual-Write.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (2.5)</span><span class="lz-t">5-Gate Shard &amp; Cells</span><span class="lz-d">Reject premature sharding at 120k DAU, compare Modulo vs Logical Buckets, cure Hot Shard, prove Geo-Pinned 0 oversell in SQLite, and measure 8-cell blast radius.</span></div>
</div>

<p><strong>Your 5 numbered deliverables for Lab 2:</strong></p>
<ol>
  <li><strong>Fix Gate 1 (Stage 1 budgets &amp; real PITR drill):</strong> Prove RAM exhaustion (<code>5,400 + 2,200 = 7,600 &gt; 6,144 MB</code>) vs off-VPS build (<code>5,720 MB</code>) and disk crunch (<code>1.8 GB</code> left). Execute a real <code>node:sqlite</code> backup drill into a separate vault directory: <code>VACUUM INTO</code> → <code>gzipSync</code> → SHA-256 → flip 1 bit to verify corruption detection → log 25 WAL transactions → simulate accidental <code>DELETE FROM bookings</code> + <code>rm -rf</code> → restore, check <code>PRAGMA integrity_check = ok</code>, and replay WAL stopping right before the accidental delete (<code>RPO = 0</code> lost transactions).</li>
  <li><strong>Fix Gate 2 (Split DB TCO, RTT×N+1 &amp; R2/CDN offload):</strong> Compute monthly TCO (<code>infraUsd + opsHours × $35/h</code>) and exact engineer hourly break-even rates for Single-AZ and Multi-AZ. Calculate 2-query vs 25-query (<code>N+1</code>) response times across 4 RTT tiers (<code>0.25 / 1.2 / 2.8 / 70 ms</code>). Show media read offload (<code>22.4 → 0.0 Mbps</code> on App VPS) and compare S3 vs R2 egress costs at <code>84%</code> normal hit rate vs <code>12%</code> under cache-busting attack.</li>
  <li><strong>Fix Gate 3 (Stateless N+1, <code>maxSurge</code>, Rolling Deploy &amp; Cron Fencing):</strong> Compute <code>N = 5</code> for <code>N+1</code> redundancy and expose the <code>maxSurge (+1)</code> connection overflow (<code>96 &gt; 85</code> → mandatory PgBouncer <code>40/85</code>). Simulate Rolling Deploy (LB detect <code>4,000 ms</code>) comparing <code>preStop = 0 ms</code> (502 + in-flight drops) vs <code>preStop = 5,000 ms + drain</code> (<code>0</code> drops). Build a real SQLite <code>cron_leases</code> + <code>fencing_token</code> + <code>UNIQUE(job_name, run_window)</code> guard blocking a stale <code>app-1</code> waking from a 7s GC pause.</li>
  <li><strong>Fix Gate 4 (Cache amplification, 2-DB SQLite LSN Watermark, 2-lane queue &amp; Outbox):</strong> Quantify DB load at <code>98% / 90% / 50% / 0%</code> cache hit rates. Run two real SQLite files (<code>primary.db</code> + <code>replica.db</code>) across a <code>~1,000 ms</code> lag spike comparing Blind Replica vs Sticky TTL (<code>500 ms</code>) vs LSN Watermark (<code>150 ms</code> wait budget → <code>0</code> RYW errors). Compare 1 shared FIFO queue vs 2 priority lanes with Backpressure cap (<code>429</code>), and prove in SQLite that Transactional Outbox + Idempotent/Versioned Consumer eliminates Dual-Write event loss, duplicates, and stale out-of-order messages.</li>
  <li><strong>Fix Gate 5 (5-Gate Sharding check, Rebalancing, Hot Shard, Geo-Pinned &amp; Cell blast radius + stress test):</strong> Evaluate StudySpot at <code>120k DAU</code> (confirming <em>no premature sharding</em>) vs a <code>10,000,000 DAU</code> stress run via environment variables. Measure 4→5 shard rebalancing (Modulo vs 1,024 Logical Buckets), resolve a <code>45%</code> Hot Shard via explicit <code>hotSubKeyDirectory</code>, prove Active-Active LWW oversells seats on 2 SQLite region DBs while Geo-Pinned Home-Region achieves <code>0</code> oversells, and quantify Wave-1 blast radius on Shared (<code>100%</code>) vs 8 Cells and 16 Cells.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — jumping straight to Stage 5 ("Resume-Driven Development") while Stage 1–3 fundamentals are broken.</strong> Proposing 8 database shards and Active-Active multi-region for a <code>120,000 DAU</code> app (<code>150 peak writes/s</code>, <code>2.52 TB</code> in 5 years) is classic over-engineering. Even worse, if you still build Docker images on the production VPS, store backups on the same disk, ignore <code>maxSurge</code> connection limits, or skip <code>preStop</code> draining, your fancy sharded cluster will still crash with OOM 137, <code>ENOSPC</code>, or 502 deploy outages — just at 20× the monthly cloud bill.</p></div>

<h3>2. Starter code (real run) — watch all 5 Chapter 2 blind spots slip through</h3>
<p>Save the starter script below as <code>chay/sysd-2-6-lab/01-khung-bat-dau.mjs</code> and run it with Node 22.13+ or 23.4+ (add <code>--experimental-sqlite</code> on Node 22.5–22.12). Every assumption is already packed inside <code>brief</code> so you can implement all five <code>TODO</code> gates yourself without peeking at the solution. Watch how the script exits cleanly while passing five production disasters:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-6-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Starter code (INTENTIONALLY CONTAINS 5 CHAPTER-2 DEFECTS) for StudySpot Lab.</span>
<span class="tok-comment">// Run: node chay/sysd-2-6-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Requires: Node 22.13+ (or 23.4+) for built-in node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// (Node 22.5-22.12 add flag: node --experimental-sqlite chay/sysd-2-6-lab/01-khung-bat-dau.mjs)</span>

import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// --- STUDYSPOT BRIEF (ALL ASSUMPTIONS INCLUDED SO YOU CAN FIX ALL 5 TODOS) ---</span>
const brief = {
  <span class="tok-comment">// Gate 1 (Lesson 2.1): 1 VPS resource budget &amp; Backup</span>
  vpsRamMb: 6144,
  ramSteadyMb: 5400,           <span class="tok-comment">// OS + nginx + Next.js + Express + PG + Redis</span>
  ramBuildOnVpsMb: 2200,       <span class="tok-comment">// Docker + Next.js build directly on VPS</span>
  ramPullSwapMb: 320,          <span class="tok-comment">// Off-VPS build; VPS only pulls &amp; swaps</span>
  vpsDiskGb: 40.0,
  diskSteadyGb: 22.1,          <span class="tok-comment">// OS + PG data + Redis + images</span>
  diskBuildCacheGb: 7.6,       <span class="tok-comment">// Build cache bloat on VPS disk</span>
  diskUnrotatedLogsGb: 8.5,    <span class="tok-comment">// Unrotated container/nginx logs</span>
  backupOnSameDisk: true,      <span class="tok-comment">// DEFECT: backup stored on the same VPS disk!</span>
  sampleBackupRows: 1200,
  sampleWalTx: 25,

  <span class="tok-comment">// Gate 2 (Lesson 2.2): Split DB (TCO + RTT*N+1) &amp; R2/CDN</span>
  engHourlyUsd: 35,            <span class="tok-comment">// $35/h ops rate (illustrative assumption)</span>
  dbOptions: {
    selfHosted: { infraUsd: 30, opsHours: 6 },
    managedSingleAz: { infraUsd: 72, opsHours: 1 },
    managedMultiAz: { infraUsd: 140, opsHours: 1 },
  },
  nPlusOneRooms: 24,           <span class="tok-comment">// 1 list query + 24 room-status queries = 25 SQL</span>
  dbExecMsPerQuery: 2.0,
  rttScenariosMs: {
    sameVps: 0.25,
    sameAz: 1.2,
    crossAz: 2.8,
    crossRegionSgTokyo: 70.0,
  },
  mediaMonthlyGb: 1800,        <span class="tok-comment">// 1,800 GB/month lecture PDFs + guide videos</span>
  mediaPeakMbps: 22.4,         <span class="tok-comment">// Peak media read bandwidth on VPS</span>
  cdnHitRateImmutable: 0.84,   <span class="tok-comment">// 84% Edge hit with SHA-256 immutable keys</span>
  cdnHitRateUnderAttack: 0.12, <span class="tok-comment">// Drops to 12% under ?cb=... cache-bust attack</span>
  s3EgressFreeGb: 100,
  s3EgressUsdPerGb: 0.09,      <span class="tok-comment">// Illustrative S3 egress rate; R2 egress = $0</span>

  <span class="tok-comment">// Gate 3 (Lesson 2.3): Stateless + LB N+1, Connection ceiling, Rolling Deploy &amp; Cron</span>
  peakRps: 450,
  safeRpsPerApp: 140,
  pgMaxConn: 100,
  pgReservedConn: 15,          <span class="tok-comment">// Reserved for migration, superuser, monitoring -&gt; 85 usable</span>
  poolPerApp: 16,
  maxSurgeApps: 1,             <span class="tok-comment">// Rolling deploy starts +1 extra app before stopping old one</span>
  pgBouncerServerPool: 40,
  deployRps: 120,
  deployDurationSec: 30,
  lbHealthIntervalMs: 2000,
  lbUnhealthyThreshold: 2,     <span class="tok-comment">// LB needs 4000ms to mark a dead node unhealthy</span>
  avgInFlightMs: 180,
  cronNodes: 4,
  cronLeaseTtlMs: 5000,
  cronGcPauseMs: 7000,         <span class="tok-comment">// app-1 stalls in GC for 7s &gt; 5s TTL!</span>

  <span class="tok-comment">// Gate 4 (Lesson 2.4): Multi-tier Cache, Read Replica LSN &amp; 2-lane Queue + Outbox</span>
  peakReadRps: 2400,
  dbReadCeilingRps: 450,
  cacheHitBaseline: 0.98,      <span class="tok-comment">// 98% hit -&gt; 48 req/s to DB</span>
  cacheHitDrop: 0.90,          <span class="tok-comment">// Drop to 90% -&gt; 5x DB load (240 req/s)</span>
  cacheHitCold: 0.00,          <span class="tok-comment">// Cold cache 0% -&gt; 2400 req/s (collapse!)</span>
  replicaSimSteps: 480,        <span class="tok-comment">// 480 steps x 15ms = 7200ms across 12 rotating users</span>
  replicaStepMs: 15,
  replicaBaseLagMs: 60,        <span class="tok-comment">// Normal baseline lag 60ms</span>
  replicaSpikeStartMs: 1500,   <span class="tok-comment">// 1000ms lag spike window: 1500ms..4500ms</span>
  replicaSpikeEndMs: 4500,
  replicaUsers: 12,
  replicaLagSpikeMs: 1000,
  stickyTtlMs: 500,            <span class="tok-comment">// Shorter than the 1000ms lag spike!</span>
  lsnWaitBudgetMs: 150,
  queueTotalSec: 60,           <span class="tok-comment">// 15s burst + 45s background load (2 OTP/s + 4 Bulk/s)</span>
  queueBurstSec: 15,
  otpRps: 8,
  bulkRps: 48,
  otpBgRps: 2,
  bulkBgRps: 4,
  workerSlots: 12,
  otpJobMs: 220,
  bulkJobMs: 750,
  bulkQueueCap: 450,
  outboxTotalEvents: 40,

  <span class="tok-comment">// Gate 5 (Lesson 2.5): 5-Gate Sharding check, Hot Shard, Active-Active vs Geo-Pinned &amp; Cell</span>
  dau: 120000,                 <span class="tok-comment">// StudySpot current 120k DAU (40 campuses)</span>
  writesPerUserDay: 18,
  writePeakFactor: 6,
  bytesPerWriteLogical: 320,
  physicalOverhead: 2.2,       <span class="tok-comment">// Index + MVCC bloat</span>
  singlePrimaryWriteCeiling: 6000,
  singlePrimaryDiskCeilingTb: 4.0,
  shardsBefore: 4,
  shardsAfter: 5,
  logicalBuckets: 1024,
  hotTenantShare: 0.45,        <span class="tok-comment">// 1 mega-university drives 45% of all writes</span>
  shardClusterWriteRps: 2600,
  shardSingleCeilingRps: 1000,
  seatStock: 10,
  clockSkewMs: 35,
  cellCount: 8,
  tenantCount: 320,
};

<span class="tok-comment">// BUG 1 (Lesson 2.1): Ignores on-VPS build OOM 137, disk bloat &amp; same-disk backup</span>
function kiemGiaiDoan1ChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 1):</span>
  <span class="tok-comment">// - Compare on-VPS build RAM vs off-VPS pull/swap; compute free disk after +7.6GB cache + 8.5GB logs</span>
  <span class="tok-comment">// - Run real node:sqlite VACUUM INTO off-site vault + SHA-256 + bit-flip test + rm -rf + WAL PITR (RPO=0)</span>
  return {
    ramUsedSteadyMb: b.ramSteadyMb,
    ramLeftSteadyMb: b.vpsRamMb - b.ramSteadyMb,
    buildOomChecked: false,
    diskFreeAfterBloatGb: null,
    backupOnSameDisk: b.backupOnSameDisk,
    restoreDrillPassed: false,
    verdict: 'NHIN CO VE DU RAM (QUEN OOM 137, ENOSPC &amp; BACKUP CUNG DIA)',
  };
}

<span class="tok-comment">// BUG 2 (Lesson 2.2): Compares raw infra only (misses TCO), misses RTT*N+1 &amp; S3 attack egress</span>
function kiemGiaiDoan2ChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 2):</span>
  <span class="tok-comment">// - Compute TCO = infraUsd + opsHours * engHourlyUsd &amp; hourly break-even vs Managed Single/Multi-AZ</span>
  <span class="tok-comment">// - Compute Optimized (2 SQL) vs N+1 (25 SQL) latency across all 4 RTT tiers</span>
  <span class="tok-comment">// - Separate App VPS offload by moving media to R2 (22.4 -&gt; 0 Mbps on VPS) from CDN Origin Offload off R2/S3 (84% normal vs 12% under ?cb=... attack) &amp; compare S3 vs R2 egress</span>
  return {
    cheapestRawInfra: 'selfHosted ($30/th)',
    tcoChecked: false,
    crossRegionNPlusOneMs: null,
    s3UnderAttackUsd: null,
    verdict: 'CHON TU CAI VI RE $30 (BO QUEN TCO, RTT*N+1 &amp; S3 EGRESS)',
  };
}

<span class="tok-comment">// BUG 3 (Lesson 2.3): Misses N+1, misses maxSurge overflow, preStop=0 drops 502 &amp; 4x duplicate cron</span>
function kiemGiaiDoan3ChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 3):</span>
  <span class="tok-comment">// - Compute minN for N+1 and check (N + maxSurgeApps) * poolPerApp against (pgMaxConn - pgReservedConn)</span>
  <span class="tok-comment">// - Simulate Rolling Deploy (preStop=0ms vs preStop=5000ms &gt; lbHealthIntervalMs * lbUnhealthyThreshold)</span>
  <span class="tok-comment">// - Run real node:sqlite Atomic Lease + settlement_guard (last_fencing_token) + UNIQUE(job_name, run_window) blocking 7s GC pause</span>
  const naiveN = Math.ceil(b.peakRps / b.safeRpsPerApp);
  return {
    appCountNaive: naiveN,
    survivesOneNodeDown: (naiveN - 1) * b.safeRpsPerApp &gt;= b.peakRps,
    surgeConnections: (naiveN + b.maxSurgeApps) * b.poolPerApp,
    preStopWaitMs: 0,
    cronRunsWithoutLock: b.cronNodes,
    verdict: 'VO N+1, ROI 502 KHI DEPLOY &amp; CRON CHAY TRUNG 4 LAN',
  };
}

<span class="tok-comment">// BUG 4 (Lesson 2.4): Ignores miss-rate shock, blind replica RYW bugs, shared FIFO OTP stall &amp; Dual-Write loss</span>
function kiemGiaiDoan4ChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 4):</span>
  <span class="tok-comment">// - Compute DB load at 98% / 90% / 50% / 0% hit rates vs dbReadCeilingRps</span>
  <span class="tok-comment">// - Run 2 real node:sqlite files (primary + replica) comparing Blind vs Sticky 500ms vs LSN Watermark (0 RYW errors)</span>
  <span class="tok-comment">// - Simulate 1 FIFO queue vs 2 priority lanes (OTP + Bulk cap 429) &amp; Dual-Write vs Transactional Outbox SQLite</span>
  return {
    dbRpsAt98Pct: Number((b.peakReadRps * (1 - b.cacheHitBaseline)).toFixed(1)),
    coldCacheChecked: false,
    rywErrorsBlindReplica: 'CHUA DO',
    otpQueueSeparated: false,
    outboxAtomic: false,
    verdict: 'AO TUONG 48 REQ/S (SAP KHI CACHE TRONG, MAT RYW &amp; NGHEN OTP)',
  };
}

<span class="tok-comment">// BUG 5 (Lesson 2.5): Premature 8-shard pitch at 120k DAU, modulo hashing, LWW oversell &amp; 100% blast radius</span>
function kiemGiaiDoan5ChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 5):</span>
  <span class="tok-comment">// - Run 5-Gate Sharding check for DAU=120k (peak write/s &amp; 5-year TB -&gt; reject premature sharding!)</span>
  <span class="tok-comment">// - Compare 4-&gt;5 rebalancing (Modulo vs 1024 Logical Buckets) &amp; cure Hot Shard via hotSubKeyDirectory</span>
  <span class="tok-comment">// - Run 2 real node:sqlite files (sg.db + eu.db): prove LWW oversell vs Geo-Pinned Home-Region (oversell=0)</span>
  <span class="tok-comment">// - Compute Wave-1 blast radius on Shared (100%) vs 8 Cells (~12.5%)</span>
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY)');
  db.close();
  return {
    juniorProposal: 'Shard 8 manh + Active-Active LWW + Cum dung chung',
    fiveGateCheckDone: false,
    moduloMoveRatioPct: null,
    lwwOversellSeats: null,
    sharedBlastRadiusPct: 100,
    verdict: 'SHARD SOM LANG PHI, LWW BAN VUOT GHE &amp; 100% VUNG ANH HUONG',
  };
}

console.log('=== STUDYSPOT LAB 2 — CHAY MA KHOI DAU (CHUA SUA 5 LOI CHUONG 2) ===');
console.log('1. Giai doan 1 (2.1):', JSON.stringify(kiemGiaiDoan1ChuaSua(brief)));
console.log('2. Giai doan 2 (2.2):', JSON.stringify(kiemGiaiDoan2ChuaSua(brief)));
console.log('3. Giai doan 3 (2.3):', JSON.stringify(kiemGiaiDoan3ChuaSua(brief)));
console.log('4. Giai doan 4 (2.4):', JSON.stringify(kiemGiaiDoan4ChuaSua(brief)));
console.log('5. Giai doan 5 (2.5):', JSON.stringify(kiemGiaiDoan5ChuaSua(brief)));
console.log('Ket luan: Ca 5 giai doan deu con lo hong nghiem trong — hay sua 5 ham TODO!');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run):</p>
<div class="out">=== STUDYSPOT LAB 2 — CHAY MA KHOI DAU (CHUA SUA 5 LOI CHUONG 2) ===
1. Giai doan 1 (2.1): {"ramUsedSteadyMb":5400,"ramLeftSteadyMb":744,"buildOomChecked":false,"diskFreeAfterBloatGb":null,"backupOnSameDisk":true,"restoreDrillPassed":false,"verdict":"NHIN CO VE DU RAM (QUEN OOM 137, ENOSPC &amp; BACKUP CUNG DIA)"}
2. Giai doan 2 (2.2): {"cheapestRawInfra":"selfHosted ($30/th)","tcoChecked":false,"crossRegionNPlusOneMs":null,"s3UnderAttackUsd":null,"verdict":"CHON TU CAI VI RE $30 (BO QUEN TCO, RTT*N+1 &amp; S3 EGRESS)"}
3. Giai doan 3 (2.3): {"appCountNaive":4,"survivesOneNodeDown":false,"surgeConnections":80,"preStopWaitMs":0,"cronRunsWithoutLock":4,"verdict":"VO N+1, ROI 502 KHI DEPLOY &amp; CRON CHAY TRUNG 4 LAN"}
4. Giai doan 4 (2.4): {"dbRpsAt98Pct":48,"coldCacheChecked":false,"rywErrorsBlindReplica":"CHUA DO","otpQueueSeparated":false,"outboxAtomic":false,"verdict":"AO TUONG 48 REQ/S (SAP KHI CACHE TRONG, MAT RYW &amp; NGHEN OTP)"}
5. Giai doan 5 (2.5): {"juniorProposal":"Shard 8 manh + Active-Active LWW + Cum dung chung","fiveGateCheckDone":false,"moduloMoveRatioPct":null,"lwwOversellSeats":null,"sharedBlastRadiusPct":100,"verdict":"SHARD SOM LANG PHI, LWW BAN VUOT GHE &amp; 100% VUNG ANH HUONG"}
Ket luan: Ca 5 giai doan deu con lo hong nghiem trong — hay sua 5 ham TODO!</div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your working copy and solve the five <code>TODO</code> functions step by step. Move from Tier 1 to Tier 3 only when you hit a real blocker:</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Architectural direction:</strong></p>
<ul>
  <li><strong>Gate 1 (2.1):</strong> Always budget peak transient events (build spikes, unrotated logs), never just quiet steady-state RAM. And remember the golden rule of backups: a backup sitting on the same disk or never restore-tested is <em>not</em> a backup — put it in a separate vault directory, hash it with SHA-256, destroy the live DB, and replay WAL up to the exact transaction before the accidental delete.</li>
  <li><strong>Gate 2 (2.2):</strong> Compare DB options by <strong>TCO = Infra + Ops Hours × Engineer Rate</strong>, and check network latency before splitting DB away from App (an <code>N+1</code> loop amplifies RTT 25×). Push static lecture PDFs/videos to R2 + CDN with content-hashed keys so App VPS media bandwidth drops to zero and cache-busting attacks cannot create an egress bill.</li>
  <li><strong>Gate 3 (2.3):</strong> Provision <code>N + 1</code> app servers so losing one node during traffic or deploy never breaches capacity, and always include <code>+maxSurgeApps</code> in your PostgreSQL connection budget! Make <code>preStopWaitMs &gt; lbHealthIntervalMs × lbUnhealthyThreshold</code> so zero requests hit a dying container, and protect cron jobs with an atomic lease + monotonically increasing <code>fencing_token</code>.</li>
  <li><strong>Gate 4 (2.4):</strong> Never celebrate a <code>98%</code> cache hit rate until you verify what happens at <code>90%</code> and <code>0%</code>. For Read Replicas under lag spikes, a fixed Sticky TTL fails whenever <code>lag &gt; TTL</code> — track the writer's exact LSN watermark instead. Separate high-priority OTP jobs from Bulk exports (with a Backpressure cap), and write business rows + outbox rows in one atomic transaction.</li>
  <li><strong>Gate 5 (2.5):</strong> Run the 5-Gate Sharding check first: at <code>120k DAU</code> you do <em>not</em> need horizontal sharding! If you later hit true sharding scale, route via 1,024 Logical Buckets (not <code>hash % N</code>), spread hot tenants via an explicit sub-key directory, pin seat inventory to a Home Region (never LWW!), and isolate tenants into independent Cells.</li>
</ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact formulas &amp; core SQL patterns:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> <code>ramOnVps = 5400 + 2200 = 7600 MB</code> (<code>+1456 MB</code> over <code>6144 MB</code> → OOM 137) vs <code>ramPull = 5400 + 320 = 5720 MB</code>; <code>diskFree = 40.0 - (22.1 + 7.6 + 8.5) = 1.8 GB</code>. SQLite off-site snapshot: <code>db.exec("VACUUM INTO 'path'")</code> → <code>gzipSync</code> → <code>createHash('sha256')</code> → flip 1 byte (<code>buf[i] ^= 0x01</code>) → <code>fs.rmSync(liveDir)</code> → <code>gunzipSync</code> → <code>PRAGMA integrity_check</code> → replay WAL until <code>ev.op === 'ACCIDENTAL_DELETE_ALL'</code>.</li>
  <li><strong>Gate 2:</strong> Hourly break-even rate = <code>(managedInfra - selfInfra) / (selfOpsHours - managedOpsHours)</code> → Single-AZ <code>(72 - 30) / 5 = $8.40/h</code>, Multi-AZ <code>(140 - 30) / 5 = $22.00/h</code>. Query latency = <code>queryCount × (rttMs + 2.0)</code> (<code>25 × 72 = 1,800 ms</code> cross-region!). S3 egress = <code>max(0, originGb - 100) × $0.09</code>.</li>
  <li><strong>Gate 3:</strong> <code>minNPlus1 = ceil(450 / 140) + 1 = 5</code>; usable PG connections = <code>100 - 15 = 85</code>; steady = <code>5 × 16 = 80</code>, rolling surge = <code>(5 + 1) × 16 = 96 &gt; 85</code> → PgBouncer <code>40/85</code>. Rolling deploy blind window = <code>max(0, 4000 - preStopMs)</code>; <code>dropped502 = round(120 × blindWindow / 1000)</code>.</li>
  <li><strong>Gate 4:</strong> <code>dbRps = peakReadRps × (1 - hitRate)</code>. For the 2-DB SQLite replica workload in <code>brief</code>, run <code>480</code> steps × <code>15 ms</code> (<code>7,200 ms</code> total) across <code>12</code> rotating users with baseline lag <code>60 ms</code> and a <code>1,000 ms</code> lag spike from <code>1,500 ms</code> to <code>4,500 ms</code> (each 4-step cycle: 1 write for user <code>cycle % 12</code> + 3 reads covering immediate read-after-write, a ~600 ms delayed read past the <code>500 ms</code> Sticky TTL, and another user's read). Keep WAL replay strictly FIFO (<code>applyAtMs = Math.max(lastApplyAtMs, nowMs + lagMs)</code>); for LSN Watermark, if <code>replicaLsn &lt; state.lsn</code> and the matching WAL entry arrives within <code>150 ms</code>, wait and read Replica — otherwise fall back to Primary (<code>0</code> RYW errors). For the queue workload, simulate <code>60 s</code> total = <code>15 s</code> burst (<code>8 OTP/s + 48 Bulk/s</code>) followed by <code>45 s</code> background load (<code>2 OTP/s + 4 Bulk/s</code>) on <code>12</code> worker slots.</li>
  <li><strong>Gate 5:</strong> <code>avgWriteRps = (dau × 18) / 86400</code>; <code>peakWriteRps = avgWriteRps × 6</code>; <code>disk5yTb = (dau × 18 × 365 × 5 × 320 × 2.2) / 1024^4</code>. For Hot Shard salting, map <code>univ-hot-0#0..3</code> explicitly to shards <code>0..3</code> via a <code>Map</code> so keys never collide onto the same shard.</li>
</ul></div>

<div class="callout danger"><p><strong>Hint Tier 3 — SQLite state machines &amp; concurrency guards (almost the solution):</strong></p>
<ul>
  <li><strong>Gate 3 Cron Fencing (SQLite):</strong> Create <code>cron_leases(job_name PRIMARY KEY, owner_id, fencing_token, expires_at_ms)</code>, a target storage guard table <code>settlement_guard(job_name PRIMARY KEY, last_fencing_token, last_owner)</code>, and <code>settlement_runs(..., UNIQUE(job_name, run_window))</code>. Inside <code>BEGIN IMMEDIATE</code>, acquire or take over an expired lease by incrementing <code>fencing_token = row.fencing_token + 1</code>. When committing a settlement, <em>never</em> query <code>cron_leases</code> back — instead let the target storage atomically guard itself via <code>UPDATE settlement_guard SET last_fencing_token = ?, last_owner = ? WHERE job_name = ? AND last_fencing_token &lt; ?</code> inside <code>BEGIN IMMEDIATE</code>; if <code>changes === 0</code>, rollback and return <code>FENCING_REJECTED</code> (with <code>UNIQUE</code> as a second safety net).</li>
  <li><strong>Gate 4 Outbox &amp; Idempotent Consumer (SQLite):</strong> Write <code>bookings</code> and <code>outbox(event_id, booking_id, version, published)</code> in the <em>same</em> <code>BEGIN IMMEDIATE ... COMMIT</code>. Next, the <strong>Relay</strong> polls <code>outbox WHERE published = 0</code>, pushes each event to the broker stream, and marks <code>outbox.published = 1</code> right upon broker acknowledgement. In the <strong>Consumer</strong> (which never writes back to Producer's <code>outbox</code>), check <code>processed_events(event_id)</code> first (skip duplicates), then compare <code>msg.version &lt;= read_projection.version</code> (skip stale out-of-order updates), then upsert <code>read_projection</code> and record <code>event_id</code> atomically.</li>
  <li><strong>Gate 5 Active-Active LWW vs Geo-Pinned (2 SQLite files):</strong> In LWW, both <code>sg.db</code> and <code>eu.db</code> decrement locally from <code>10</code> seats (7 SG + 7 EU = <code>14/10</code> booked, <code>oversell = 4</code>), and EU's <code>+35 ms</code> clock skew makes <code>eu_user_7</code> overwrite SG's decrements so the merged DB falsely shows <code>3</code> seats left! In Geo-Pinned, forward all 14 requests to <code>sg.db</code> executing <code>UPDATE seat_pool SET available = available - 1 ... WHERE room_id = 'room_hn_01' AND available &gt; 0</code> inside <code>BEGIN IMMEDIATE</code> → <code>10</code> confirmed, <code>4</code> rejected, <code>0</code> oversells.</li>
</ul></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Stage 1 · 1 VPS (2.1)</span><span class="lz-v">Off-VPS build + log rotation + off-site 3-2-1 backup &amp; tested PITR drill before touching scale.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 2 · Split &amp; CDN (2.2)</span><span class="lz-v">R2 + CDN immutable keys (0 Mbps media on VPS), Managed PG by TCO, same-region VPC, fix N+1 SQL.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 3 · Stateless &amp; LB (2.3)</span><span class="lz-v"><code>N+1</code> app nodes + PgBouncer for <code>maxSurge</code>, <code>preStop &gt; LB detect</code>, atomic cron lease + <code>fencing_token</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 4 · Cache/Replica/Queue (2.4)</span><span class="lz-v">Miss-rate sizing, LSN Watermark read routing (0 RYW errors), 2-lane priority queue + Transactional Outbox.</span></div>
  <div class="lz-layer"><span class="lz-k">Stage 5 · Shard/Geo/Cell (2.5)</span><span class="lz-v">Only after passing the 5-Gate check: Logical Buckets, explicit Hot-Shard salting, Geo-Pinned writes, and watertight Cells.</span></div>
</div>

<h3>4. Grading rubric for Lab 2 (10 points total)</h3>
<p>Grade your solution strictly (passing bar: <strong>8.0 / 10</strong> with zero broken concurrency or data-loss guards):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full-credit standard</th><th>Heavy deduction (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Stage 1 VPS &amp; PITR drill (2.1)</strong></td><td>2.0</td><td>Exposes <code>7,600 MB</code> OOM 137 &amp; <code>1.8 GB</code> disk crunch; runs real SQLite <code>VACUUM INTO</code> + SHA-256 bit-flip detection + <code>rm -rf</code> + WAL PITR restoring <code>1,225/1,225</code> rows (<code>RPO = 0</code>).</td><td>Checks steady-state RAM only, leaves backup on the same folder/disk, or skips corruption and restore verification.</td></tr>
    <tr><td><strong>2. Stage 2 Split DB &amp; R2/CDN (2.2)</strong></td><td>2.0</td><td>Computes TCO &amp; break-even rates (<code>$8.40/h</code>, <code>$22.00/h</code>), proves <code>N+1</code> RTT amplification (<code>1,800 ms</code> cross-region), and compares S3 (<code>$133.56</code>) vs R2 (<code>$0</code>) under cache-busting attack.</td><td>Picks self-hosted purely by raw <code>$30</code> bill, omits <code>RTT × N+1</code>, or ignores cache-busting egress risk.</td></tr>
    <tr><td><strong>3. Stage 3 N+1, Rolling &amp; Fencing (2.3)</strong></td><td>2.0</td><td>Sizes <code>N = 5</code>, catches <code>maxSurge</code> connection overflow (<code>96/85</code> → PgBouncer), proves <code>preStop = 5000ms</code> drops <code>0</code> requests, and blocks 7s GC pause via SQLite <code>fencing_token</code>.</td><td>Uses <code>N = 4</code> (fails <code>N+1</code>), forgets <code>+maxSurge</code> in DB pool budget, leaves <code>preStop = 0</code>, or uses TTL lock without fencing.</td></tr>
    <tr><td><strong>4. Stage 4 Cache, LSN &amp; Outbox (2.4)</strong></td><td>2.0</td><td>Quantifies <code>98% → 0%</code> miss shock, proves in 2-DB SQLite that Blind &amp; short Sticky TTL still leak RYW errors while LSN Watermark hits <code>0</code> RYW errors, separates 2 lanes so OTP p99 drops below <code>&lt; 1 s</code> with <code>429</code> bulk shedding, and proves Outbox delivers <code>40/40</code> (matching the reference's exact <code>0/344</code> RYW and <code>31,940 ms → 704 ms</code> when using the <code>brief</code> workload generator).</td><td>Relies on Sticky TTL shorter than lag, mixes OTP &amp; Bulk in 1 FIFO queue, or skips Outbox idempotency/version guards.</td></tr>
    <tr><td><strong>5. Stage 5 Sharding, Geo &amp; Cell + Stress (2.5)</strong></td><td>2.0</td><td>Rejects premature sharding at <code>120k DAU</code> (and proves <code>10M DAU</code> trigger via env vars), compares Modulo vs Logical Buckets, cures Hot Shard, proves Geo-Pinned <code>0</code> oversell in SQLite, and measures Cell blast radius.</td><td>Shards prematurely at <code>120k DAU</code>, allows LWW on seat inventory, or hardcodes assumptions instead of supporting stress env vars.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>maxSurge</code> during rolling deploy or trusting Sticky TTL shorter than replica lag.</strong> Two subtle Stage 3–4 bugs bite even mid-level engineers: (1) At <code>N = 5</code> apps × <code>16</code> connections = <code>80/85</code> usable PostgreSQL connections, everything looks green until your first rolling deploy spins up a 6th container (<code>maxSurge = +1</code>) before stopping the old one, spiking connections to <strong><code>96/85</code></strong> and throwing <code>too many clients already</code> across production! (2) Routing reads with a <code>500 ms</code> Redis Sticky TTL looks safe on quiet days, yet during a <code>1,000 ms</code> replica lag spike it still leaks <strong><code>57/344</code> Read-Your-Writes violations</strong> — while LSN Watermark drops violations to <code>0/344</code> and actually offloads <em>more</em> reads to the Replica (<code>51.1%</code> vs <code>35.0%</code>).</p></div>

<div class="callout warn"><p><strong>What if…? &amp; Attacker's angle across Chapter 2:</strong> (1) <em>What if a bad Docker image sneaks past build (like the real 18/08/2026 Alpine/musl vs Prisma glibc incident on <code>cuongthai.com</code> that caused ~7 minutes of 502s across 100% of users)?</em> At Stage 1 (1 VPS), blast radius is <code>100%</code>; at Stage 3 (Stateless + <code>/ready</code> gate), the broken container never receives live traffic (<code>0s</code> outage); at Stage 5 (8 Cells + Wave 1 rollout), even a subtle runtime bug that passes <code>/ready</code> is capped at Cell 0 (<code>12.2%</code> of tenants, or <code>6.3%</code> with 16 Cells). (2) <em>What if a single exam-night rush spikes traffic like the qualitative overload patterns seen at HealthCare.gov (Oct 1, 2013) or Ticketmaster's Taylor Swift presale (Nov 15, 2022)?</em> Without a 2-lane queue + Backpressure cap (<code>429</code>), bulk PDF exports starve login OTPs by 30+ seconds and exhaust Redis RAM. (3) <em>Attacker's angle across all 5 stages:</em> Attackers chain weaknesses — scanning exposed Docker DB ports bypassing <code>ufw</code> (Stage 1), firing random <code>?cb=...</code> queries to trigger S3 Denial-of-Wallet (Stage 2, neutralized by R2 zero-egress + query stripping), spoofing <code>X-Forwarded-For</code> or flooding internal cron endpoints (Stage 3), sending nonexistent IDs for Cache Penetration or poisoning shared queues (Stage 4), and targeting one tenant with Hash-Flooding to trigger Hot-Shard / Noisy-Neighbor DoS or exploiting cross-region lag for Double-Spend (Stage 5, stopped by explicit Hot-Shard salting, Geo-Pinned Home-Region writes, and Cell isolation).</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Save and run the complete reference audit script <code>chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>. Every key lever is overrideable via environment variables (<code>DAU</code>, <code>PEAK_RPS</code>, <code>ENG_HOURLY_USD</code>, <code>PRESTOP_WAIT_MS</code>, <code>REPL_LAG_MS</code>, <code>CELL_COUNT</code>). All dollar figures, RTT presets, and single-primary ceilings are <strong>illustrative reference assumptions</strong> for teaching the exact upgrade thresholds — plug in your own measured numbers when auditing a real production system:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Reference solution for Chapter 2 Lab — 5-Stage Scaling Roadmap for StudySpot.</span>
<span class="tok-comment">// Default run:</span>
<span class="tok-comment">//   node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Stress scale-up scenario via env vars:</span>
<span class="tok-comment">//   DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Requires: Node 22.13+ (or 23.4+) for built-in node:sqlite (DatabaseSync).</span>

import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cfg = {
  <span class="tok-comment">// Gate 1 (Lesson 2.1)</span>
  vpsRamMb: 6144,
  ramSteadyMb: 5400,
  ramBuildOnVpsMb: 2200,
  ramPullSwapMb: 320,
  vpsDiskGb: 40.0,
  diskSteadyGb: 22.1,
  diskBuildCacheGb: 7.6,
  diskUnrotatedLogsGb: 8.5,
  sampleBackupRows: 1200,
  sampleWalTx: 25,

  <span class="tok-comment">// Gate 2 (Lesson 2.2)</span>
  engHourlyUsd: Number(process.env.ENG_HOURLY_USD ?? 35),
  dbOptions: {
    selfHosted: { name: 'Tu cai PG tren VPS #2', infraUsd: 30, opsHours: 6 },
    managedSingleAz: { name: 'Managed PG Single-AZ', infraUsd: 72, opsHours: 1 },
    managedMultiAz: { name: 'Managed PG Multi-AZ ', infraUsd: 140, opsHours: 1 },
  },
  nPlusOneRooms: 24,
  dbExecMsPerQuery: 2.0,
  rttScenariosMs: [
    ['Cung VPS (127.0.0.1)', 0.25],
    ['Cung AZ (Private VPC)', 1.2],
    ['Khac AZ (Cung Region)', 2.8],
    ['Khac Vung (SG &lt;-&gt; Tokyo)', 70.0],
  ],
  mediaMonthlyGb: 1800,
  mediaPeakMbps: 22.4,
  cdnHitRateImmutable: 0.84,
  cdnHitRateUnderAttack: 0.12,
  s3EgressFreeGb: 100,
  s3EgressUsdPerGb: 0.09,

  <span class="tok-comment">// Gate 3 (Lesson 2.3)</span>
  peakRps: Number(process.env.PEAK_RPS ?? 450),
  safeRpsPerApp: 140,
  pgMaxConn: 100,
  pgReservedConn: 15,
  poolPerApp: Number(process.env.POOL_PER_APP ?? 16),
  maxSurgeApps: 1,
  pgBouncerServerPool: 40,
  deployRps: 120,
  deployDurationSec: 30,
  lbHealthIntervalMs: 2000,
  lbUnhealthyThreshold: 2,
  preStopWaitMs: Number(process.env.PRESTOP_WAIT_MS ?? 5000),
  avgInFlightMs: 180,
  cronNodes: 4,
  cronLeaseTtlMs: 5000,
  cronGcPauseMs: 7000,

  <span class="tok-comment">// Gate 4 (Lesson 2.4)</span>
  peakReadRps: Number(process.env.PEAK_READ_RPS ?? 2400),
  dbReadCeilingRps: 450,
  replicaSimSteps: 480,
  replicaStepMs: 15,
  replicaBaseLagMs: 60,
  replicaSpikeStartMs: 1500,
  replicaSpikeEndMs: 4500,
  replicaUsers: 12,
  replicaLagSpikeMs: Number(process.env.REPL_LAG_MS ?? 1000),
  stickyTtlMs: Number(process.env.STICKY_TTL_MS ?? 500),
  lsnWaitBudgetMs: Number(process.env.LSN_WAIT_BUDGET_MS ?? 150),
  queueTotalSec: 60,
  queueBurstSec: 15,
  otpRps: 8,
  bulkRps: 48,
  otpBgRps: 2,
  bulkBgRps: 4,
  workerSlots: 12,
  otpJobMs: 220,
  bulkJobMs: 750,
  bulkQueueCap: Number(process.env.BULK_CAP ?? 450),
  outboxTotalEvents: 40,

  <span class="tok-comment">// Gate 5 (Lesson 2.5)</span>
  dau: Number(process.env.DAU ?? 120000),
  writesPerUserDay: 18,
  writePeakFactor: 6,
  bytesPerWriteLogical: 320,
  physicalOverhead: 2.2,
  singlePrimaryWriteCeiling: 6000,
  singlePrimaryDiskCeilingTb: 4.0,
  shardsBefore: 4,
  shardsAfter: 5,
  logicalBuckets: 1024,
  hotTenantShare: Number(process.env.HOT_SHARE ?? 0.45),
  shardClusterWriteRps: 2600,
  shardSingleCeilingRps: 1000,
  seatStock: 10,
  clockSkewMs: 35,
  cellCount: Number(process.env.CELL_COUNT ?? 8),
  tenantCount: 320,
};

const sha256Hex = (buf) =&gt; createHash('sha256').update(buf).digest('hex');

<span class="tok-comment">// GATE 1 (Lesson 2.1): 1 VPS resource budget &amp; real SQLite PITR backup drill</span>
function runGate1Stage1VpsAndBackup(c, workDir) {
  const ramOnVpsTotal = c.ramSteadyMb + c.ramBuildOnVpsMb;
  const ramPullTotal = c.ramSteadyMb + c.ramPullSwapMb;
  const diskFreeAfterBloat = c.vpsDiskGb - (c.diskSteadyGb + c.diskBuildCacheGb + c.diskUnrotatedLogsGb);

  const liveDir = path.join(workDir, 'live-pg-sim');
  const offSiteDir = path.join(workDir, 'r2-backup-vault');
  fs.mkdirSync(liveDir, { recursive: true });
  fs.mkdirSync(offSiteDir, { recursive: true });
  const livePath = path.join(liveDir, 'studyspot.db');
  const baseSnapPath = path.join(offSiteDir, 'base-2026-12-06.sqlite');
  const gzPath = &#96;&#36;{baseSnapPath}.gz&#96;;

  const db = new DatabaseSync(livePath);
  db.exec(&#96;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_code TEXT NOT NULL,
      room_code TEXT NOT NULL,
      fee_vnd INTEGER NOT NULL
    );
  &#96;);
  const ins = db.prepare('INSERT INTO bookings (id, student_code, room_code, fee_vnd) VALUES (?, ?, ?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= c.sampleBackupRows; i++) {
    ins.run(i, &#96;SV&#36;{String(i).padStart(5, '0')}&#96;, &#96;R-&#36;{(i % 40) + 1}&#96;, 25000);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// 1) Consistent base backup via VACUUM INTO -&gt; gzip -&gt; SHA-256</span>
  const tBackup0 = performance.now();
  db.exec(&#96;VACUUM INTO '&#36;{baseSnapPath.replaceAll("'", "''")}'&#96;);
  const rawBaseBuf = fs.readFileSync(baseSnapPath);
  const gzBuf = gzipSync(rawBaseBuf, { level: 6 });
  fs.writeFileSync(gzPath, gzBuf);
  const expectedSha = sha256Hex(gzBuf);
  const backupMs = performance.now() - tBackup0;

  <span class="tok-comment">// 2) Corruption check: flip 1 bit and verify SHA-256 catches it</span>
  const corruptedBuf = Buffer.from(gzBuf);
  corruptedBuf[Math.floor(corruptedBuf.length / 2)] ^= 0x01;
  const bitFlipDetected = sha256Hex(corruptedBuf) !== expectedSha;

  <span class="tok-comment">// 3) Log 25 post-backup WAL transactions, then simulate accidental DELETE + disk loss</span>
  const walArchive = [];
  for (let k = 1; k &lt;= c.sampleWalTx; k++) {
    const id = c.sampleBackupRows + k;
    ins.run(id, &#96;SV&#36;{String(id).padStart(5, '0')}&#96;, &#96;R-&#36;{(id % 40) + 1}&#96;, 30000);
    walArchive.push({ lsn: k, op: 'INSERT', id, student: &#96;SV&#36;{String(id).padStart(5, '0')}&#96;, room: &#96;R-&#36;{(id % 40) + 1}&#96;, fee: 30000 });
  }
  const expectedTotalRows = c.sampleBackupRows + c.sampleWalTx;
  const expectedFeeSum = db.prepare('SELECT SUM(fee_vnd) AS s FROM bookings').get().s;

  walArchive.push({ lsn: c.sampleWalTx + 1, op: 'ACCIDENTAL_DELETE_ALL' });
  db.exec('DELETE FROM bookings');
  db.close();
  fs.rmSync(liveDir, { recursive: true, force: true });

  <span class="tok-comment">// 4) Restore from off-site vault + integrity check + PITR WAL replay</span>
  const tRestore0 = performance.now();
  const downloadedGz = fs.readFileSync(gzPath);
  if (sha256Hex(downloadedGz) !== expectedSha) throw new Error('SHA-256 mismatch!');
  const restoredDir = path.join(workDir, 'restored-db');
  fs.mkdirSync(restoredDir, { recursive: true });
  const restoredPath = path.join(restoredDir, 'studyspot.db');
  fs.writeFileSync(restoredPath, gunzipSync(downloadedGz));

  const rdb = new DatabaseSync(restoredPath);
  const integrity = rdb.prepare('PRAGMA integrity_check').get().integrity_check;
  const rIns = rdb.prepare('INSERT INTO bookings (id, student_code, room_code, fee_vnd) VALUES (?, ?, ?, ?)');
  let replayed = 0;
  let stoppedAt = null;
  rdb.exec('BEGIN');
  for (const ev of walArchive) {
    if (ev.op === 'ACCIDENTAL_DELETE_ALL') { stoppedAt = ev.lsn; break; }
    rIns.run(ev.id, ev.student, ev.room, ev.fee);
    replayed++;
  }
  rdb.exec('COMMIT');
  const restoredCount = rdb.prepare('SELECT COUNT(*) AS n FROM bookings').get().n;
  const restoredFeeSum = rdb.prepare('SELECT SUM(fee_vnd) AS s FROM bookings').get().s;
  rdb.close();
  const restoreMs = performance.now() - tRestore0;

  return {
    ramOnVpsTotal, ramPullTotal, diskFreeAfterBloat,
    rawKb: rawBaseBuf.length / 1024, gzKb: gzBuf.length / 1024,
    backupMs, bitFlipDetected, integrity, replayed, stoppedAt,
    restoredCount, expectedTotalRows, restoredFeeSum, expectedFeeSum,
    rpoLostTx: expectedTotalRows - restoredCount, restoreMs,
  };
}

<span class="tok-comment">// GATE 2 (Lesson 2.2): Split DB TCO, RTT*N+1 &amp; R2/CDN Origin Offload</span>
function runGate2Stage2SplitDbAndCdn(c) {
  const plans = Object.values(c.dbOptions).map((p) =&gt; ({
    ...p, opsUsd: p.opsHours * c.engHourlyUsd, tcoUsd: p.infraUsd + p.opsHours * c.engHourlyUsd,
  }));
  const self = c.dbOptions.selfHosted;
  const single = c.dbOptions.managedSingleAz;
  const multi = c.dbOptions.managedMultiAz;
  const breakEvenSingle = (single.infraUsd - self.infraUsd) / (self.opsHours - single.opsHours);
  const breakEvenMulti = (multi.infraUsd - self.infraUsd) / (self.opsHours - multi.opsHours);
  const rttRows = c.rttScenariosMs.map(([label, rtt]) =&gt; ({
    label, rtt,
    optMs: 2 * (rtt + c.dbExecMsPerQuery),
    badMs: (1 + c.nPlusOneRooms) * (rtt + c.dbExecMsPerQuery),
  }));
  const originGbNormal = c.mediaMonthlyGb * (1 - c.cdnHitRateImmutable);
  const originGbAttack = c.mediaMonthlyGb * (1 - c.cdnHitRateUnderAttack);
  const s3NormalUsd = Math.max(0, originGbNormal - c.s3EgressFreeGb) * c.s3EgressUsdPerGb;
  const s3AttackUsd = Math.max(0, originGbAttack - c.s3EgressFreeGb) * c.s3EgressUsdPerGb;
  return { plans, breakEvenSingle, breakEvenMulti, rttRows, originGbNormal, originGbAttack, s3NormalUsd, s3AttackUsd };
}

<span class="tok-comment">// GATE 3 (Lesson 2.3): N+1 sizing, maxSurge connections, Rolling Deploy &amp; Cron Fencing (SQLite)</span>
function runGate3Stage3StatelessLbAndCron(c) {
  const usableConn = c.pgMaxConn - c.pgReservedConn;
  const minNWithoutRedundancy = Math.ceil(c.peakRps / c.safeRpsPerApp);
  const minNPlus1 = minNWithoutRedundancy + 1;
  const steadyConn = minNPlus1 * c.poolPerApp;
  const surgeConn = (minNPlus1 + c.maxSurgeApps) * c.poolPerApp;
  const needsPgBouncer = surgeConn &gt; usableConn;

  const lbDetectMs = c.lbHealthIntervalMs * c.lbUnhealthyThreshold;
  const simDeploy = (preStopMs, drainInFlight) =&gt; {
    const blindWindowMs = Math.max(0, lbDetectMs - preStopMs);
    const dropped502 = Math.round((c.deployRps * blindWindowMs) / 1000);
    const droppedInFlight = drainInFlight ? 0 : Math.round((c.deployRps * c.avgInFlightMs) / 1000);
    const totalReq = c.deployRps * c.deployDurationSec;
    return { preStopMs, dropped502, droppedInFlight, totalDropped: dropped502 + droppedInFlight, okReq: totalReq - (dropped502 + droppedInFlight), totalReq };
  };
  const deployNaive = simDeploy(0, false);
  const deployConfigured = simDeploy(c.preStopWaitMs, true);

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE cron_leases (job_name TEXT PRIMARY KEY, owner_id TEXT NOT NULL, fencing_token INTEGER NOT NULL, expires_at_ms INTEGER NOT NULL);
    CREATE TABLE settlement_guard (job_name TEXT PRIMARY KEY, last_fencing_token INTEGER NOT NULL DEFAULT 0, last_owner TEXT NOT NULL DEFAULT 'init');
    CREATE TABLE settlement_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, job_name TEXT NOT NULL, run_window TEXT NOT NULL, owner_id TEXT NOT NULL, fencing_token INTEGER NOT NULL, invoices_sent INTEGER NOT NULL, UNIQUE(job_name, run_window));
  &#96;);
  const acquireLease = (jobName, ownerId, nowMs, ttlMs) =&gt; {
    db.exec('BEGIN IMMEDIATE');
    try {
      const row = db.prepare('SELECT owner_id, fencing_token, expires_at_ms FROM cron_leases WHERE job_name = ?').get(jobName);
      if (!row) {
        db.prepare('INSERT INTO cron_leases (job_name, owner_id, fencing_token, expires_at_ms) VALUES (?, ?, 1, ?)').run(jobName, ownerId, nowMs + ttlMs);
        db.exec('COMMIT'); return { acquired: true, token: 1 };
      }
      if (row.expires_at_ms &lt;= nowMs) {
        const nextToken = row.fencing_token + 1;
        db.prepare('UPDATE cron_leases SET owner_id = ?, fencing_token = ?, expires_at_ms = ? WHERE job_name = ?').run(ownerId, nextToken, nowMs + ttlMs, jobName);
        db.exec('COMMIT'); return { acquired: true, token: nextToken };
      }
      db.exec('COMMIT'); return { acquired: false, token: row.fencing_token };
    } catch (err) { db.exec('ROLLBACK'); throw err; }
  };
  <span class="tok-comment">// Target storage atomically enforces last_fencing_token (never reads back cron_leases)</span>
  const commitSettlement = (jobName, runWindow, ownerId, token, invoices) =&gt; {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare("INSERT OR IGNORE INTO settlement_guard (job_name, last_fencing_token, last_owner) VALUES (?, 0, 'init')").run(jobName);
      const guard = db.prepare('UPDATE settlement_guard SET last_fencing_token = ?, last_owner = ? WHERE job_name = ? AND last_fencing_token &lt; ?').run(token, ownerId, jobName, token);
      if (guard.changes === 0) { db.exec('ROLLBACK'); return { ok: false, reason: 'FENCING_REJECTED' }; }
      db.prepare('INSERT INTO settlement_runs (job_name, run_window, owner_id, fencing_token, invoices_sent) VALUES (?, ?, ?, ?, ?)').run(jobName, runWindow, ownerId, token, invoices);
      db.exec('COMMIT'); return { ok: true, reason: 'COMMITTED' };
    } catch (err) {
      db.exec('ROLLBACK');
      if (String(err.message).includes('UNIQUE')) return { ok: false, reason: 'UNIQUE_WINDOW_BLOCKED' };
      throw err;
    }
  };
  const job = 'nightly_room_settlement';
  const win = '2026-12-06';
  const l1 = acquireLease(job, 'app-1', 0, c.cronLeaseTtlMs);
  const l2Early = acquireLease(job, 'app-2', 1000, c.cronLeaseTtlMs);
  const l2Takeover = acquireLease(job, 'app-2', c.cronLeaseTtlMs + 500, c.cronLeaseTtlMs);
  const app2Commit = commitSettlement(job, win, 'app-2', l2Takeover.token, 180);
  const app1LateWrite = commitSettlement(job, win, 'app-1', l1.token, 180);
  const finalRuns = db.prepare('SELECT COUNT(*) AS n, SUM(invoices_sent) AS total FROM settlement_runs').get();
  db.close();

  return {
    usableConn, minNWithoutRedundancy, minNPlus1, steadyConn, surgeConn, needsPgBouncer, lbDetectMs, deployNaive, deployConfigured,
    cronTrace: { app1Token: l1.token, app2EarlyAcquired: l2Early.acquired, app2TakeoverToken: l2Takeover.token, app2Result: app2Commit.reason, app1LateResult: app1LateWrite.reason, finalRunsCount: finalRuns.n, finalInvoices: finalRuns.total },
  };
}

<span class="tok-comment">// GATE 4 (Lesson 2.4): Cache miss amplification, 2-DB SQLite LSN Watermark, 2-lane queue &amp; Outbox</span>
function runGate4Stage4CacheReplicaQueue(c, workDir) {
  const baselineDbRps = c.peakReadRps * (1 - 0.98);
  const cacheRows = [0.98, 0.90, 0.50, 0.00].map((hr) =&gt; {
    const dbRps = c.peakReadRps * (1 - hr);
    return { hrPct: Math.round(hr * 100), dbRps, mult: dbRps / baselineDbRps, status: dbRps &gt; c.dbReadCeilingRps ? 'SAP DB!' : 'AN TOAN' };
  });

  const simReplicaPolicy = (policyName) =&gt; {
    const pdb = new DatabaseSync(path.join(workDir, &#96;primary-&#36;{policyName}.db&#96;));
    const rdb = new DatabaseSync(path.join(workDir, &#96;replica-&#36;{policyName}.db&#96;));
    const schema = 'CREATE TABLE room_notes (id INTEGER PRIMARY KEY, version INTEGER NOT NULL);';
    pdb.exec(schema); rdb.exec(schema);
    const pUpsert = pdb.prepare('INSERT INTO room_notes (id, version) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET version = excluded.version');
    const rUpsert = rdb.prepare('INSERT INTO room_notes (id, version) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET version = excluded.version');
    const pGet = pdb.prepare('SELECT version FROM room_notes WHERE id = ?');
    const rGet = rdb.prepare('SELECT version FROM room_notes WHERE id = ?');

    const walQueue = [];
    let primaryLsn = 0, replicaLsn = 0, lastApplyAtMs = 0;
    const userLastWrite = new Map();
    let totalReads = 0, replicaReads = 0, rywChecks = 0, rywViolations = 0, waitTotalMs = 0, waitCount = 0;

    const flushWal = (nowMs) =&gt; {
      while (walQueue.length &gt; 0 &amp;&amp; walQueue[0].applyAtMs &lt;= nowMs) {
        const ev = walQueue.shift();
        rUpsert.run(ev.roomId, ev.version);
        replicaLsn = ev.lsn;
      }
    };

    for (let step = 0; step &lt; c.replicaSimSteps; step++) {
      const nowMs = step * c.replicaStepMs;
      const lagMs = (nowMs &gt;= c.replicaSpikeStartMs &amp;&amp; nowMs &lt;= c.replicaSpikeEndMs) ? c.replicaLagSpikeMs : c.replicaBaseLagMs;
      flushWal(nowMs);
      const cycle = Math.floor(step / 4);
      const posInCycle = step % 4;
      if (posInCycle === 0) {
        const uIdx = cycle % c.replicaUsers;
        const userId = &#96;u&#36;{uIdx}&#96;;
        const roomId = uIdx + 1;
        const nextVer = (userLastWrite.get(userId)?.expectedVer ?? 0) + 1;
        primaryLsn++;
        pUpsert.run(roomId, nextVer);
        const applyAtMs = Math.max(lastApplyAtMs, nowMs + lagMs);
        lastApplyAtMs = applyAtMs;
        walQueue.push({ lsn: primaryLsn, roomId, version: nextVer, applyAtMs });
        userLastWrite.set(userId, { lsn: primaryLsn, writtenAtMs: nowMs, expectedVer: nextVer });
      } else {
        const uIdx = posInCycle === 1 ? (cycle % c.replicaUsers) : posInCycle === 2 ? ((cycle + 2) % c.replicaUsers) : ((cycle + 6) % c.replicaUsers);
        const userId = &#96;u&#36;{uIdx}&#96;;
        const roomId = uIdx + 1;
        totalReads++;
        const state = userLastWrite.get(userId);
        let usePrimary = false;
        if (policyName === 'sticky' &amp;&amp; state &amp;&amp; (nowMs - state.writtenAtMs) &lt;= c.stickyTtlMs) {
          usePrimary = true;
        } else if (policyName === 'lsn' &amp;&amp; state &amp;&amp; replicaLsn &lt; state.lsn) {
          const nextMatching = walQueue.find((e) =&gt; e.lsn === state.lsn);
          if (nextMatching &amp;&amp; (nextMatching.applyAtMs - nowMs) &lt;= c.lsnWaitBudgetMs) {
            waitTotalMs += (nextMatching.applyAtMs - nowMs);
            waitCount++;
            flushWal(nextMatching.applyAtMs);
          } else { usePrimary = true; }
        }
        const row = usePrimary ? pGet.get(roomId) : rGet.get(roomId);
        if (!usePrimary) replicaReads++;
        if (state) { rywChecks++; if ((row?.version ?? 0) &lt; state.expectedVer) rywViolations++; }
      }
    }
    pdb.close(); rdb.close();
    return { replicaSharePct: (replicaReads / totalReads) * 100, rywViolations, rywChecks, avgWaitMs: waitCount ? waitTotalMs / waitCount : 0 };
  };

  const simQueue = (twoLanes) =&gt; {
    const jobs = [];
    for (let sec = 0; sec &lt; c.queueTotalSec; sec++) {
      const nOtp = sec &lt; c.queueBurstSec ? c.otpRps : c.otpBgRps;
      const nBulk = sec &lt; c.queueBurstSec ? c.bulkRps : c.bulkBgRps;
      for (let i = 0; i &lt; nBulk; i++) jobs.push({ arrivalMs: sec * 1000 + Math.floor((i * 1000) / nBulk), kind: 'bulk', durMs: c.bulkJobMs });
      for (let i = 0; i &lt; nOtp; i++) jobs.push({ arrivalMs: sec * 1000 + Math.floor((i * 1000) / nOtp), kind: 'otp', durMs: c.otpJobMs });
    }
    jobs.sort((a, b) =&gt; a.arrivalMs - b.arrivalMs);
    const slotFreeAt = new Array(c.workerSlots).fill(0);
    const qOtp = [], qBulk = [], qFifo = [], otpLatencies = [];
    let rejected429 = 0;
    const dispatchUntil = (limitMs) =&gt; {
      for (;;) {
        let minSlot = 0;
        for (let s = 1; s &lt; slotFreeAt.length; s++) if (slotFreeAt[s] &lt; slotFreeAt[minSlot]) minSlot = s;
        if (slotFreeAt[minSlot] &gt; limitMs) break;
        const nextJob = twoLanes ? (qOtp.shift() ?? qBulk.shift()) : qFifo.shift();
        if (!nextJob) break;
        const finish = Math.max(slotFreeAt[minSlot], nextJob.arrivalMs) + nextJob.durMs;
        slotFreeAt[minSlot] = finish;
        if (nextJob.kind === 'otp') otpLatencies.push(finish - nextJob.arrivalMs);
      }
    };
    for (const j of jobs) {
      dispatchUntil(j.arrivalMs);
      if (twoLanes) {
        if (j.kind === 'otp') qOtp.push(j);
        else if (qBulk.length &gt;= c.bulkQueueCap) rejected429++;
        else qBulk.push(j);
      } else { qFifo.push(j); }
      dispatchUntil(j.arrivalMs);
    }
    dispatchUntil(Number.MAX_SAFE_INTEGER);
    otpLatencies.sort((a, b) =&gt; a - b);
    return { otpP99Ms: otpLatencies[Math.floor(otpLatencies.length * 0.99)] ?? 0, rejected429 };
  };

  <span class="tok-comment">// Dual-Write vs Transactional Outbox + Idempotent &amp; Monotonic Consumer in SQLite</span>
  const odb = new DatabaseSync(':memory:');
  odb.exec(&#96;
    CREATE TABLE bookings (id INTEGER PRIMARY KEY, version INTEGER NOT NULL);
    CREATE TABLE outbox (event_id TEXT PRIMARY KEY, booking_id INTEGER NOT NULL, version INTEGER NOT NULL, published INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE processed_events (event_id TEXT PRIMARY KEY);
    CREATE TABLE read_projection (booking_id INTEGER PRIMARY KEY, version INTEGER NOT NULL);
  &#96;);
  let dualCommitted = 0, dualDelivered = 0;
  for (let i = 1; i &lt;= c.outboxTotalEvents; i++) { dualCommitted++; if (i % 8 !== 0) dualDelivered++; }
  const insBook = odb.prepare('INSERT INTO bookings (id, version) VALUES (?, 1)');
  const insOut = odb.prepare('INSERT INTO outbox (event_id, booking_id, version, published) VALUES (?, ?, 1, 0)');
  for (let i = 1; i &lt;= c.outboxTotalEvents; i++) {
    odb.exec('BEGIN IMMEDIATE'); insBook.run(i); insOut.run(&#96;ev-&#36;{i}-v1&#96;, i); odb.exec('COMMIT');
  }
  <span class="tok-comment">// Relay polls outbox -&gt; pushes to broker stream &amp; marks published = 1 on broker ack</span>
  const pending = odb.prepare('SELECT event_id, booking_id, version FROM outbox WHERE published = 0').all();
  const markPub = odb.prepare('UPDATE outbox SET published = 1 WHERE event_id = ?');
  const stream = [];
  for (const row of pending) { stream.push({ ...row }); markPub.run(row.event_id); }
  stream.push(...pending.slice(0, 6), { event_id: 'ev-1-v0-stale', booking_id: 1, version: 0 }, { event_id: 'ev-2-v0-stale', booking_id: 2, version: 0 }, { event_id: 'ev-3-v0-stale', booking_id: 3, version: 0 });
  <span class="tok-comment">// Consumer updates only its own tables (processed_events + read_projection)</span>
  let idempotentSkips = 0, staleVersionSkips = 0;
  const chkProc = odb.prepare('SELECT 1 FROM processed_events WHERE event_id = ?');
  const markProc = odb.prepare('INSERT INTO processed_events (event_id) VALUES (?)');
  const getProj = odb.prepare('SELECT version FROM read_projection WHERE booking_id = ?');
  const upsertProj = odb.prepare('INSERT INTO read_projection (booking_id, version) VALUES (?, ?) ON CONFLICT(booking_id) DO UPDATE SET version = excluded.version');
  for (const msg of stream) {
    odb.exec('BEGIN IMMEDIATE');
    if (chkProc.get(msg.event_id)) { idempotentSkips++; odb.exec('COMMIT'); continue; }
    const cur = getProj.get(msg.booking_id);
    if (cur &amp;&amp; msg.version &lt;= cur.version) { staleVersionSkips++; markProc.run(msg.event_id); odb.exec('COMMIT'); continue; }
    upsertProj.run(msg.booking_id, msg.version); markProc.run(msg.event_id);
    odb.exec('COMMIT');
  }
  const projCount = odb.prepare('SELECT COUNT(*) AS n FROM read_projection').get().n;
  odb.close();

  return { cacheRows, rBlind: simReplicaPolicy('blind'), rSticky: simReplicaPolicy('sticky'), rLsn: simReplicaPolicy('lsn'), qFifoRes: simQueue(false), qTwoLaneRes: simQueue(true), dualCommitted, dualLost: dualCommitted - dualDelivered, projCount, idempotentSkips, staleVersionSkips };
}

<span class="tok-comment">// GATE 5 (Lesson 2.5): 5-Gate Sharding check, Logical Buckets, Hot Shard, Geo-Pinned &amp; Cells</span>
function runGate5Stage5ShardGeoCell(c, workDir) {
  const avgWriteRps = (c.dau * c.writesPerUserDay) / 86400;
  const peakWriteRps = avgWriteRps * c.writePeakFactor;
  const disk5yTb = (c.dau * c.writesPerUserDay * 365 * 5 * c.bytesPerWriteLogical * c.physicalOverhead) / (1024 ** 4);
  let shardDecision = 'KHONG CAN SHARD (GIU GIAI DOAN 4 + PHAN VUNG BANG)';
  if (peakWriteRps &gt; c.singlePrimaryWriteCeiling || disk5yTb &gt; c.singlePrimaryDiskCeilingTb * 5) shardDecision = 'CAN SHARD NGANG (VUOT TRAN 1 PRIMARY)';
  else if (disk5yTb &gt; c.singlePrimaryDiskCeilingTb) shardDecision = 'CHUA SHARD — PHAN VUNG BANG + ARCHIVE LANH SANG R2 TRUOC';

  const keyCount = 50000;
  const hashInt = (s) =&gt; createHash('sha256').update(s).digest().readUInt32BE(0);
  const bucketBefore = Array.from({ length: c.logicalBuckets }, (_, b) =&gt; b % c.shardsBefore);
  const bucketAfter = [...bucketBefore];
  const targetPerShard = Math.floor(c.logicalBuckets / c.shardsAfter);
  const movedFromShard = new Array(c.shardsBefore).fill(0);
  const quotaPerOld = Math.ceil(targetPerShard / c.shardsBefore);
  for (let b = 0, reassigned = 0; b &lt; c.logicalBuckets &amp;&amp; reassigned &lt; targetPerShard; b++) {
    const oldS = bucketBefore[b];
    if (movedFromShard[oldS] &lt; quotaPerOld) { bucketAfter[b] = c.shardsAfter - 1; movedFromShard[oldS]++; reassigned++; }
  }
  let movedMod = 0, movedBuckets = 0;
  for (let k = 0; k &lt; keyCount; k++) {
    const h = hashInt(&#96;booking:&#36;{k}&#96;);
    if ((h % c.shardsBefore) !== (h % c.shardsAfter)) movedMod++;
    if (bucketBefore[h % c.logicalBuckets] !== bucketAfter[h % c.logicalBuckets]) movedBuckets++;
  }

  const normalRps = c.shardClusterWriteRps * (1 - c.hotTenantShare);
  const hotRps = c.shardClusterWriteRps * c.hotTenantShare;
  const hotShardBefore = new Array(c.shardsBefore).fill(normalRps / c.shardsBefore);
  const hotHome = hashInt('univ-hot-0') % c.shardsBefore;
  hotShardBefore[hotHome] += hotRps;
  const maxBeforePct = (Math.max(...hotShardBefore) / c.shardSingleCeilingRps) * 100;

  const hotSubKeyDirectory = new Map();
  for (let s = 0; s &lt; c.shardsBefore; s++) hotSubKeyDirectory.set(&#96;univ-hot-0#&#36;{s}&#96;, s);
  const hotShardAfter = new Array(c.shardsBefore).fill(normalRps / c.shardsBefore);
  for (const [, targetShard] of hotSubKeyDirectory) hotShardAfter[targetShard] += hotRps / c.shardsBefore;
  const maxAfterPct = (Math.max(...hotShardAfter) / c.shardSingleCeilingRps) * 100;

  const sgDb = new DatabaseSync(path.join(workDir, 'region-sg.db'));
  const euDb = new DatabaseSync(path.join(workDir, 'region-eu.db'));
  const initRegion = (d) =&gt; d.exec(&#96;CREATE TABLE seat_pool (room_id TEXT PRIMARY KEY, available INTEGER NOT NULL, updated_ts INTEGER NOT NULL, last_writer TEXT NOT NULL); INSERT INTO seat_pool VALUES ('room_hn_01', &#36;{c.seatStock}, 1000, 'init');&#96;);
  initRegion(sgDb); initRegion(euDb);
  let lwwSgConfirmed = 0, lwwEuConfirmed = 0;
  for (let i = 1; i &lt;= 7; i++) {
    if (sgDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available &gt; 0) {
      sgDb.prepare("UPDATE seat_pool SET available = available - 1, updated_ts = ?, last_writer = ? WHERE room_id = 'room_hn_01'").run(2000 + i * 10, &#96;sg_user_&#36;{i}&#96;);
      lwwSgConfirmed++;
    }
    if (euDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available &gt; 0) {
      euDb.prepare("UPDATE seat_pool SET available = available - 1, updated_ts = ?, last_writer = ? WHERE room_id = 'room_hn_01'").run(2000 + i * 10 + c.clockSkewMs, &#96;eu_user_&#36;{i}&#96;);
      lwwEuConfirmed++;
    }
  }
  const sgFinalLww = sgDb.prepare("SELECT * FROM seat_pool WHERE room_id = 'room_hn_01'").get();
  const euFinalLww = euDb.prepare("SELECT * FROM seat_pool WHERE room_id = 'room_hn_01'").get();
  const lwwWinner = euFinalLww.updated_ts &gt;= sgFinalLww.updated_ts ? euFinalLww : sgFinalLww;
  const lwwTotalConfirmed = lwwSgConfirmed + lwwEuConfirmed;
  const lwwOversell = Math.max(0, lwwTotalConfirmed - c.seatStock);

  sgDb.prepare("UPDATE seat_pool SET available = ?, updated_ts = 3000, last_writer = 'reset' WHERE room_id = 'room_hn_01'").run(c.seatStock);
  let geoConfirmed = 0, geoRejected = 0;
  const decStmt = sgDb.prepare("UPDATE seat_pool SET available = available - 1, last_writer = ? WHERE room_id = 'room_hn_01' AND available &gt; 0");
  for (let i = 1; i &lt;= 7; i++) {
    for (const who of [&#96;sg_user_&#36;{i}&#96;, &#96;eu_user_&#36;{i}&#96;]) {
      sgDb.exec('BEGIN IMMEDIATE');
      const info = decStmt.run(who);
      sgDb.exec('COMMIT');
      if (info.changes === 1) geoConfirmed++; else geoRejected++;
    }
  }
  const geoLeft = sgDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available;
  sgDb.close(); euDb.close();

  const cellCounts = new Array(c.cellCount).fill(0);
  for (let t = 0; t &lt; c.tenantCount; t++) cellCounts[hashInt(&#96;tenant-&#36;{t}&#96;) % c.cellCount]++;
  return {
    avgWriteRps, peakWriteRps, disk5yTb, shardDecision,
    movedModPct: (movedMod / keyCount) * 100, movedBucketsPct: (movedBuckets / keyCount) * 100,
    hotHome, maxBeforePct, maxAfterPct, lwwTotalConfirmed, lwwOversell,
    lwwWinnerWriter: lwwWinner.last_writer, lwwWinnerAvailable: lwwWinner.available,
    geoConfirmed, geoRejected, geoLeft, cell0Tenants: cellCounts[0], cell0BlastPct: (cellCounts[0] / c.tenantCount) * 100,
  };
}

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-2-6-lab-'));
try {
  const g1 = runGate1Stage1VpsAndBackup(cfg, workDir);
  const g2 = runGate2Stage2SplitDbAndCdn(cfg);
  const g3 = runGate3Stage3StatelessLbAndCron(cfg);
  const g4 = runGate4Stage4CacheReplicaQueue(cfg, workDir);
  const g5 = runGate5Stage5ShardGeoCell(cfg, workDir);

  console.log('=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===');
  console.log(&#96;Tham so: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | PEAK_RPS=&#36;{cfg.peakRps} | ENG_USD=$&#36;{cfg.engHourlyUsd}/h | PRESTOP=&#36;{cfg.preStopWaitMs}ms | CELL=&#36;{cfg.cellCount}&#96;);
  console.log('&#92;n[1] GIAI DOAN 1 — NGAN SACH 1 VPS &amp; DIEN TAP SAO LUU PITR (BAI 2.1)');
  console.log(&#96;  RAM 6144 MB: On dinh=&#36;{cfg.ramSteadyMb} MB | Build tren VPS=&#36;{g1.ramOnVpsTotal} MB (VUOT +&#36;{g1.ramOnVpsTotal - cfg.vpsRamMb} MB -&gt; OOM 137!) | Build ngoai &amp; pull=&#36;{g1.ramPullTotal} MB (DU &#36;{cfg.vpsRamMb - g1.ramPullTotal} MB OK)&#96;);
  console.log(&#96;  SSD 40.0 GB: Sau +7.6 GB cache + 8.5 GB log -&gt; chi con &#36;{g1.diskFreeAfterBloat.toFixed(1)} GB (NGUY CO ENOSPC!)&#96;);
  console.log(&#96;  SQLite VACUUM INTO + Gzip: &#36;{g1.rawKb.toFixed(1)} KB -&gt; &#36;{g1.gzKb.toFixed(1)} KB trong &#36;{g1.backupMs.toFixed(1)}ms | Bat lat 1 bit bang SHA-256=&#36;{g1.bitFlipDetected}&#96;);
  console.log(&#96;  Phuc hoi sau rm -rf: integrity=&#36;{g1.integrity} | Phat lai WAL=&#36;{g1.replayed} tx (dung truoc LSN=&#36;{g1.stoppedAt} DELETE nham) -&gt; &#36;{g1.restoredCount}/&#36;{g1.expectedTotalRows} dong, tong phi=&#36;{g1.restoredFeeSum.toLocaleString('en-US')} VND | RPO mat=&#36;{g1.rpoLostTx} tx | RTO demo=&#36;{g1.restoreMs.toFixed(1)}ms&#96;);
  console.log('&#92;n[2] GIAI DOAN 2 — TACH DB (TCO + RTT*N+1) &amp; R2/CDN OFFLOAD (BAI 2.2 - DON GIA GIA DINH)');
  for (const p of g2.plans) {
    console.log(&#96;  - &#36;{p.name} | Ha tang=$&#36;{String(p.infraUsd).padStart(3)} | Ops(&#36;{p.opsHours}h)=$&#36;{String(p.opsUsd).padStart(3)} | TCO=$&#36;{String(p.tcoUsd).padStart(3)}/thang&#96;);
  }
  console.log(&#96;  =&gt; Diem hoa von gio cong ky su: Single-AZ thang khi &gt;$&#36;{g2.breakEvenSingle.toFixed(2)}/h | Multi-AZ thang khi &gt;$&#36;{g2.breakEvenMulti.toFixed(2)}/h&#96;);
  for (const r of g2.rttRows) {
    console.log(&#96;  - RTT &#36;{r.label.padEnd(24)} (&#36;{String(r.rtt).padStart(5)}ms): Toi uu (2 SQL)=&#36;{r.optMs.toFixed(1).padStart(6)}ms | N+1 (25 SQL)=&#36;{r.badMs.toFixed(1).padStart(7)}ms&#96;);
  }
  console.log(&#96;  - Media &#36;{cfg.mediaMonthlyGb} GB/th (&#36;{cfg.mediaPeakMbps} Mbps VPS -&gt; 0.0 Mbps VPS qua R2+CDN):&#96;);
  console.log(&#96;    Binh thuong (84% hit -&gt; &#36;{g2.originGbNormal.toFixed(1)} GB origin): S3=$&#36;{g2.s3NormalUsd.toFixed(2)} vs R2=$0.00&#96;);
  console.log(&#96;    Bi pha cache ?cb=... (12% hit -&gt; &#36;{g2.originGbAttack.toFixed(1)} GB origin): S3=$&#36;{g2.s3AttackUsd.toFixed(2)} vs R2=$0.00&#96;);

  console.log('&#92;n[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)');
  console.log(&#96;  N toi thieu khong du phong=&#36;{g3.minNWithoutRedundancy} (KHONG dat N+1) -&gt; Can N=&#36;{g3.minNPlus1} app dat N+1 (&#36;{(g3.minNPlus1 - 1) * cfg.safeRpsPerApp} &gt;= &#36;{cfg.peakRps} req/s)&#96;);
  console.log(&#96;  Ket noi DB (tran kha dung=&#36;{g3.usableConn}): On dinh=&#36;{g3.steadyConn} | Luc Rolling maxSurge(+1)=&#36;{g3.surgeConn}/&#36;{g3.usableConn} -&gt; &#36;{g3.needsPgBouncer ? &#96;TRAN! BAT BUOC PgBouncer (&#36;{cfg.pgBouncerServerPool}/&#36;{g3.usableConn})&#96; : 'DU SUC'}&#96;);
  console.log(&#96;  Rolling Deploy (LB phat hien sau &#36;{g3.lbDetectMs}ms):&#96;);
  console.log(&#96;    - Ngay tho (preStop=0ms, khong drain)  : roi &#36;{g3.deployNaive.totalDropped} req (&#36;{g3.deployNaive.dropped502} loi 502 + &#36;{g3.deployNaive.droppedInFlight} cat in-flight)&#96;);
  console.log(&#96;    - Cau hinh (preStop=&#36;{g3.deployConfigured.preStopMs}ms + drain) : roi &#36;{g3.deployConfigured.totalDropped} req (&#36;{g3.deployConfigured.dropped502} loi 502 + &#36;{g3.deployConfigured.droppedInFlight} cat in-flight) | OK=&#36;{g3.deployConfigured.okReq}/&#36;{g3.deployConfigured.totalReq}&#96;);
  console.log(&#96;  Cron Fencing SQLite: app-1 thang token=&#36;{g3.cronTrace.app1Token} (app-2 thu som=&#36;{g3.cronTrace.app2EarlyAcquired}) -&gt; app-1 GC pause 7s -&gt; app-2 chiem token=&#36;{g3.cronTrace.app2TakeoverToken} (&#36;{g3.cronTrace.app2Result}) -&gt; app-1 tinh day ghi de=&#36;{g3.cronTrace.app1LateResult} | Chot: &#36;{g3.cronTrace.finalRunsCount} dot (&#36;{g3.cronTrace.finalInvoices} hoa don)&#96;);

  console.log('&#92;n[4] GIAI DOAN 4 — CACHE MISS AMPLIFICATION, REPLICA LSN &amp; 2-LANE QUEUE/OUTBOX (BAI 2.4)');
  console.log(&#96;  Khuech dai miss rate (doc dinh=&#36;{cfg.peakReadRps} req/s, tran DB=&#36;{cfg.dbReadCeilingRps} req/s):&#96;);
  for (const r of g4.cacheRows) {
    console.log(&#96;    - Hit &#36;{String(r.hrPct).padStart(2)}% -&gt; DB chiu &#36;{String(r.dbRps.toFixed(0)).padStart(4)} req/s (&#36;{r.mult.toFixed(1).padStart(4)}x so voi 98%) -&gt; &#36;{r.status}&#96;);
  }
  console.log(&#96;  Replica lag ~&#36;{cfg.replicaLagSpikeMs}ms (2 tep SQLite that):&#96;);
  console.log(&#96;    - Doc mu Replica      : Replica=&#36;{g4.rBlind.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rBlind.rywViolations}/&#36;{g4.rBlind.rywChecks}&#96;);
  console.log(&#96;    - Sticky TTL &#36;{cfg.stickyTtlMs}ms    : Replica=&#36;{g4.rSticky.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rSticky.rywViolations}/&#36;{g4.rSticky.rywChecks}&#96;);
  console.log(&#96;    - LSN Watermark &#36;{cfg.lsnWaitBudgetMs}ms : Replica=&#36;{g4.rLsn.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rLsn.rywViolations}/&#36;{g4.rLsn.rywChecks} | Cho TB=&#36;{g4.rLsn.avgWaitMs.toFixed(1)}ms&#96;);
  console.log(&#96;  Hang doi 15s dinh: 1 hang FIFO chung -&gt; OTP p99=&#36;{g4.qFifoRes.otpP99Ms}ms | 2 lan uu tien (cap=&#36;{cfg.bulkQueueCap}) -&gt; OTP p99=&#36;{g4.qTwoLaneRes.otpP99Ms}ms (cat &#36;{g4.qTwoLaneRes.rejected429} Bulk 429)&#96;);
  console.log(&#96;  Outbox SQLite: Dual-Write ngay tho mat &#36;{g4.dualLost}/&#36;{g4.dualCommitted} su kien | Outbox + Consumer Idempotent/Version: giao du &#36;{g4.projCount}/&#36;{cfg.outboxTotalEvents}, bo qua &#36;{g4.idempotentSkips} trung + &#36;{g4.staleVersionSkips} cu sai thu tu&#96;);

  console.log('&#92;n[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)');
  console.log(&#96;  Thang kiem (DAU=&#36;{cfg.dau.toLocaleString('en-US')}): Ghi TB=&#36;{g5.avgWriteRps.toFixed(1)}/s | Ghi dinh=&#36;{g5.peakWriteRps.toFixed(1)}/s | Dia 5 nam=&#36;{g5.disk5yTb.toFixed(2)} TB =&gt; &#36;{g5.shardDecision}&#96;);
  console.log(&#96;  Chia lai 4-&gt;5 manh (50k khoa): Modulo dich chuyen=&#36;{g5.movedModPct.toFixed(1)}% vs Logical Buckets (1024 slots)=&#36;{g5.movedBucketsPct.toFixed(1)}%&#96;);
  console.log(&#96;  Hot Shard (1 truong chiem &#36;{(cfg.hotTenantShare * 100).toFixed(0)}%): shard-&#36;{g5.hotHome} dinh &#36;{g5.maxBeforePct.toFixed(1)}% tran -&gt; Sau hotSubKeyDirectory (#0..3): dinh &#36;{g5.maxAfterPct.toFixed(1)}% tran (AN TOAN)&#96;);
  console.log(&#96;  2 vung SG+EU SQLite (&#36;{cfg.seatStock} ghe, lech dong ho +&#36;{cfg.clockSkewMs}ms):&#96;);
  console.log(&#96;    - Active-Active LWW      : chot &#36;{g5.lwwTotalConfirmed}/&#36;{cfg.seatStock} ghe (OVERSELL &#36;{g5.lwwOversell}!) | Dong thang=&#36;{g5.lwwWinnerWriter} ghi con &#36;{g5.lwwWinnerAvailable} ghe (mat sach lenh tru SG)&#96;);
  console.log(&#96;    - Geo-Pinned Home-Region : chot &#36;{g5.geoConfirmed}/&#36;{cfg.seatStock} ghe (tu choi &#36;{g5.geoRejected}, con &#36;{g5.geoLeft}, OVERSELL 0)&#96;);
  console.log(&#96;  Kien truc Cell (&#36;{cfg.cellCount} cell, &#36;{cfg.tenantCount} tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell &#36;{g5.cell0BlastPct.toFixed(1)}% (&#36;{g5.cell0Tenants}/&#36;{cfg.tenantCount} tenant)&#96;);
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}</code></pre>

<p>Real output of the complete script <code>chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code> measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; SQLite millisecond timings vary slightly by CPU/SSD):</p>
<div class="out">=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===
Tham so: DAU=120,000 | PEAK_RPS=450 | ENG_USD=$35/h | PRESTOP=5000ms | CELL=8

[1] GIAI DOAN 1 — NGAN SACH 1 VPS &amp; DIEN TAP SAO LUU PITR (BAI 2.1)
  RAM 6144 MB: On dinh=5400 MB | Build tren VPS=7600 MB (VUOT +1456 MB -&gt; OOM 137!) | Build ngoai &amp; pull=5720 MB (DU 424 MB OK)
  SSD 40.0 GB: Sau +7.6 GB cache + 8.5 GB log -&gt; chi con 1.8 GB (NGUY CO ENOSPC!)
  SQLite VACUUM INTO + Gzip: 36.0 KB -&gt; 7.6 KB trong 2.7ms | Bat lat 1 bit bang SHA-256=true
  Phuc hoi sau rm -rf: integrity=ok | Phat lai WAL=25 tx (dung truoc LSN=26 DELETE nham) -&gt; 1225/1225 dong, tong phi=30,750,000 VND | RPO mat=0 tx | RTO demo=1.3ms

[2] GIAI DOAN 2 — TACH DB (TCO + RTT*N+1) &amp; R2/CDN OFFLOAD (BAI 2.2 - DON GIA GIA DINH)
  - Tu cai PG tren VPS #2 | Ha tang=$ 30 | Ops(6h)=$210 | TCO=$240/thang
  - Managed PG Single-AZ | Ha tang=$ 72 | Ops(1h)=$ 35 | TCO=$107/thang
  - Managed PG Multi-AZ  | Ha tang=$140 | Ops(1h)=$ 35 | TCO=$175/thang
  =&gt; Diem hoa von gio cong ky su: Single-AZ thang khi &gt;$8.40/h | Multi-AZ thang khi &gt;$22.00/h
  - RTT Cung VPS (127.0.0.1)     ( 0.25ms): Toi uu (2 SQL)=   4.5ms | N+1 (25 SQL)=   56.3ms
  - RTT Cung AZ (Private VPC)    (  1.2ms): Toi uu (2 SQL)=   6.4ms | N+1 (25 SQL)=   80.0ms
  - RTT Khac AZ (Cung Region)    (  2.8ms): Toi uu (2 SQL)=   9.6ms | N+1 (25 SQL)=  120.0ms
  - RTT Khac Vung (SG &lt;-&gt; Tokyo) (   70ms): Toi uu (2 SQL)= 144.0ms | N+1 (25 SQL)= 1800.0ms
  - Media 1800 GB/th (22.4 Mbps VPS -&gt; 0.0 Mbps VPS qua R2+CDN):
    Binh thuong (84% hit -&gt; 288.0 GB origin): S3=$16.92 vs R2=$0.00
    Bi pha cache ?cb=... (12% hit -&gt; 1584.0 GB origin): S3=$133.56 vs R2=$0.00

[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)
  N toi thieu khong du phong=4 (KHONG dat N+1) -&gt; Can N=5 app dat N+1 (560 &gt;= 450 req/s)
  Ket noi DB (tran kha dung=85): On dinh=80 | Luc Rolling maxSurge(+1)=96/85 -&gt; TRAN! BAT BUOC PgBouncer (40/85)
  Rolling Deploy (LB phat hien sau 4000ms):
    - Ngay tho (preStop=0ms, khong drain)  : roi 502 req (480 loi 502 + 22 cat in-flight)
    - Cau hinh (preStop=5000ms + drain) : roi 0 req (0 loi 502 + 0 cat in-flight) | OK=3600/3600
  Cron Fencing SQLite: app-1 thang token=1 (app-2 thu som=false) -&gt; app-1 GC pause 7s -&gt; app-2 chiem token=2 (COMMITTED) -&gt; app-1 tinh day ghi de=FENCING_REJECTED | Chot: 1 dot (180 hoa don)

[4] GIAI DOAN 4 — CACHE MISS AMPLIFICATION, REPLICA LSN &amp; 2-LANE QUEUE/OUTBOX (BAI 2.4)
  Khuech dai miss rate (doc dinh=2400 req/s, tran DB=450 req/s):
    - Hit 98% -&gt; DB chiu   48 req/s ( 1.0x so voi 98%) -&gt; AN TOAN
    - Hit 90% -&gt; DB chiu  240 req/s ( 5.0x so voi 98%) -&gt; AN TOAN
    - Hit 50% -&gt; DB chiu 1200 req/s (25.0x so voi 98%) -&gt; SAP DB!
    - Hit  0% -&gt; DB chiu 2400 req/s (50.0x so voi 98%) -&gt; SAP DB!
  Replica lag ~1000ms (2 tep SQLite that):
    - Doc mu Replica      : Replica=100.0% | Loi RYW=237/344
    - Sticky TTL 500ms    : Replica=35.0% | Loi RYW=57/344
    - LSN Watermark 150ms : Replica=51.1% | Loi RYW=0/344 | Cho TB=47.5ms
  Hang doi 15s dinh: 1 hang FIFO chung -&gt; OTP p99=31940ms | 2 lan uu tien (cap=450) -&gt; OTP p99=704ms (cat 63 Bulk 429)
  Outbox SQLite: Dual-Write ngay tho mat 5/40 su kien | Outbox + Consumer Idempotent/Version: giao du 40/40, bo qua 6 trung + 3 cu sai thu tu

[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)
  Thang kiem (DAU=120,000): Ghi TB=25.0/s | Ghi dinh=150.0/s | Dia 5 nam=2.52 TB =&gt; KHONG CAN SHARD (GIU GIAI DOAN 4 + PHAN VUNG BANG)
  Chia lai 4-&gt;5 manh (50k khoa): Modulo dich chuyen=80.0% vs Logical Buckets (1024 slots)=20.2%
  Hot Shard (1 truong chiem 45%): shard-3 dinh 152.8% tran -&gt; Sau hotSubKeyDirectory (#0..3): dinh 65.0% tran (AN TOAN)
  2 vung SG+EU SQLite (10 ghe, lech dong ho +35ms):
    - Active-Active LWW      : chot 14/10 ghe (OVERSELL 4!) | Dong thang=eu_user_7 ghi con 3 ghe (mat sach lenh tru SG)
    - Geo-Pinned Home-Region : chot 10/10 ghe (tu choi 4, con 0, OVERSELL 0)
  Kien truc Cell (8 cell, 320 tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell 12.2% (39/320 tenant)</div>

<p>Now run the hyper-scale &amp; misconfigured-deploy stress test (<code>DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>) and observe exactly which numbers cross the threshold:</p>
<div class="out">=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===
Tham so: DAU=10,000,000 | PEAK_RPS=1400 | ENG_USD=$45/h | PRESTOP=2000ms | CELL=16
…
[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)
  N toi thieu khong du phong=10 (KHONG dat N+1) -&gt; Can N=11 app dat N+1 (1400 &gt;= 1400 req/s)
  Ket noi DB (tran kha dung=85): On dinh=176 | Luc Rolling maxSurge(+1)=192/85 -&gt; TRAN! BAT BUOC PgBouncer (40/85)
  Rolling Deploy (LB phat hien sau 4000ms):
    - Ngay tho (preStop=0ms, khong drain)  : roi 502 req (480 loi 502 + 22 cat in-flight)
    - Cau hinh (preStop=2000ms + drain) : roi 240 req (240 loi 502 + 0 cat in-flight) | OK=3360/3600
…
[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)
  Thang kiem (DAU=10,000,000): Ghi TB=2083.3/s | Ghi dinh=12500.0/s | Dia 5 nam=210.33 TB =&gt; CAN SHARD NGANG (VUOT TRAN 1 PRIMARY)
…
  Kien truc Cell (16 cell, 320 tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell 6.3% (20/320 tenant)</div>

<p>Read those numbers like a staff engineer: at <code>120,000 DAU</code>, StudySpot stops cleanly at <strong>Stage 4 + PostgreSQL Table Partitioning</strong> (<code>150.0 peak writes/s</code> and <code>2.52 TB</code> over 5 years — zero reason to pay the sharding tax!). Only when you push the stress test to <code>10,000,000 DAU</code> (<code>12,500 peak writes/s</code>, <code>210.33 TB</code>) does Gate 5 flip to <code>CAN SHARD NGANG</code> — and dropping <code>PRESTOP_WAIT_MS</code> from <code>5000 ms</code> to <code>2000 ms</code> immediately brings back <code>240</code> HTTP <code>502</code> errors because <code>2000 ms &lt; 4000 ms</code> LB detection! Also remember the PostgreSQL porting note: SQLite's <code>BEGIN IMMEDIATE</code> serializes writers inside one file; on PostgreSQL in production (default <code>READ COMMITTED</code>), acquire/take over leases with <code>INSERT INTO cron_leases ... ON CONFLICT (job_name) DO UPDATE SET ... WHERE cron_leases.expires_at &lt; now() RETURNING fencing_token</code>, and enforce fencing atomically right in the target storage guard via <code>UPDATE settlement_guard SET last_fencing_token = $1, last_owner = $2 WHERE job_name = $3 AND last_fencing_token &lt; $1</code> (<code>0</code> rows updated ⇒ reject stale worker, taking PostgreSQL's row lock with zero TOCTOU race even when leases live in Redis/etcd; if lease and target share one PostgreSQL DB and you cross-check <code>cron_leases</code>, lock the lease row with <code>SELECT fencing_token FROM cron_leases WHERE job_name = $1 FOR SHARE</code> inside the same transaction). Likewise, poll Outbox in the <strong>Relay</strong> using <code>SELECT ... FROM outbox WHERE published_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED</code> and mark <code>published_at</code> right when the broker acknowledges receipt (never from the Consumer).</p>

<h3>🚀 Stretch challenges (for going further)</h3>
<ul>
  <li><strong>Challenge 1 — Write-Amplification Ceiling on Read Replicas:</strong> Extend Gate 4 in <code>02-loi-giai-tham-khao.mjs</code> to sweep write share from <code>5%</code> to <code>50%</code> across 1 Primary + 3 Replicas (like <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Lesson 2.4</a>) and print the exact write percentage where WAL replay saturates the Replicas and forces a move toward Stage 5.</li>
  <li><strong>Challenge 2 — Shuffle Sharding <code>2/8</code> vs <code>2/16</code> Cells:</strong> Extend Gate 5 to assign each of the 320 StudySpot tenants a pair of worker cells (<code>C(8,2) = 28</code> pairs vs <code>C(16,2) = 120</code> pairs) and compare how many innocent tenants suffer full outage vs degraded performance when one noisy university floods its worker pool.</li>
  <li><strong>Challenge 3 — Real Sticky TTL Sweep (<code>STICKY_TTL_MS</code> vs <code>REPL_LAG_MS</code>):</strong> Re-run the script with <code>REPL_LAG_MS=1000 STICKY_TTL_MS=1200 LSN_WAIT_BUDGET_MS=50</code> and measure the trade-off: Sticky TTL reaches <code>0</code> RYW errors only by dumping a large share of reads back onto the Primary, whereas LSN Watermark keeps <code>0</code> RYW errors with far higher Replica utilization.</li>
</ul>

<h3>🛠 Project Milestone 2: 5-Stage Scaling Evolution Dossier &amp; ADR-003 for your course topic</h3>
<p>Now extend the <code>my-system-design-portfolio/</code> Git repository you tagged <code>milestone-1</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a> with your Chapter 2 scaling evolution plan for <strong>your own registered topic from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/02-scaling-evolution.md</span><span class="lz-v">Complete Stage 1→5 upgrade roadmap for your topic: 1 VPS RAM/disk &amp; RPO/RTO backup policy, Split DB TCO &amp; R2/CDN offload, <code>N+1</code> + PgBouncer + <code>preStop</code> + Cron Fencing, Multi-tier Cache + LSN Watermark + 2-lane Queue/Outbox, and 5-Gate Sharding verdict showing your exact current stopping stage.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/02-chapter2-evolution.mjs</span><span class="lz-v">Runnable Node.js + SQLite script tailored to your topic (supporting env-var stress overrides) proving PITR restore, Cron Fencing, LSN Watermark, Outbox idempotency, and Geo-Pinned booking/writes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/02-chapter2-evolution.txt</span><span class="lz-v">Unedited stdout captured from both baseline scale (your realistic Year 1–3 DAU) and a 10×–50× stress run triggering Stage 5.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/003-scaling-stage-no-premature-sharding.md</span><span class="lz-v">One-page ADR locking which stage your project stops at today, why you reject premature sharding/multi-region, and the exact numerical thresholds that trigger each future stage.</span></div>
</div>

<p><strong>What Milestone 2 means for each registered course topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Stage 1–2 Focus (VPS/Backup, DB/R2)</th><th>Stage 3–4 Focus (LB/Cron, Cache/Replica/Queue)</th><th>Stage 5 5-Gate Verdict &amp; Geo/Cell</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Off-VPS build + R2 backup vault PITR; Managed PG (same region) + R2 for lab diagrams/videos</td><td><code>N+1</code> + PgBouncer for <code>maxSurge</code>; Cron fencing for IoT billing; L1/L2 cache for lab catalog + LSN Watermark + 2-lane queue (OTP vs AI reports) + Outbox</td><td>50 universities (~100k DAU) stays at <strong>Stage 4 + Range Partitioning</strong> on IoT telemetry; shard/Cell by <code>university_id</code> only above 1M+ DAU</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Move all HLS lecture videos &amp; PDFs to R2 + CDN (0 Mbps media on VPS); off-site PITR for enrollments</td><td>Hybrid JWT + Redis session; presigned uploads; multi-tier cache for course pages + Outbox for enrollment emails</td><td>Stays at <strong>Stage 3–4</strong>; Geo-Pin user accounts only if expanding across continents with data-residency rules</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Immutable R2 backups + strict RPO; Managed Multi-AZ PG + fix N+1 seat-map queries</td><td><code>N+1</code> + <code>preStop</code> zero-drop deploys; LSN Watermark after checkout; 2-lane queue separating ticket confirmation from analytics</td><td><strong>Never use LWW</strong> for seats/slots — strictly Geo-Pinned Home-Region per event/clinic; Cell isolation per venue/hospital group</td></tr>
    <tr><td><strong>4. Food delivery &amp; table booking</strong></td><td>R2 + CDN for menu photos; Managed PG same-AZ to keep order-flow RTT low</td><td>Cron fencing for merchant payouts; L1/L2 cache for restaurant menus; 2-lane queue (live order dispatch vs invoice PDFs)</td><td>Naturally Geo-Pinned by city/region; Cell per metro area limits blast radius during lunch/dinner peaks</td></tr>
    <tr><td><strong>5. URL shortener &amp; multi-user file share</strong></td><td>R2 zero-egress (critical for file share) + SHA-256 immutable CDN keys + anti-<code>?cb=</code> protection</td><td>Presigned browser-to-R2 uploads (0 MB through Node); high hit-rate L0/L1/L2 redirect cache + async click-log queue</td><td>URL shortener read-heavy → stays long on Stage 4 + edge cache; shard click events by Logical Buckets only at massive scale</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Prove 1 VPS budget + PITR restore; justify Managed vs Self-hosted PG by TCO + move media to R2</td><td>Prove <code>N+1</code> + PgBouncer + <code>preStop</code> + Cron fencing; pick Strong vs Eventual consistency boundaries for each feature</td><td>Run the 5-Gate Sharding check honestly with your topic's numbers and write ADR-003 locking your current stage</td></tr>
  </tbody>
</table>

<p>Add these files alongside your <code>milestone-0</code> and <code>milestone-1</code> artifacts in <code>my-system-design-portfolio/</code> <em>(documentation tree template — do not copy StudySpot's numbers)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                  # Update milestone table with Milestone 2 status
  docs/
    00-overview.md                                           # From Milestone 0
    01-capacity-cost-slo.md                                  # From Milestone 1
    02-scaling-evolution.md                                  # NEW: Stage 1-&gt;5 roadmap, numbers, trade-offs &amp; stopping stage
    diagrams/
      c4-container.mmd                                       # Update container diagram to match your chosen Stage (e.g., Stage 3 or 4)
    12-adrs/
      001-stage1-single-vps-r2.md                            # From Milestone 0
      002-chapter1-slo-cost-budget.md                        # From Milestone 1
      003-scaling-stage-no-premature-sharding.md             # NEW: Current stopping stage &amp; exact revisit triggers
  prototypes/
    00-chapter0-audit.mjs                                    # From Milestone 0
    01-chapter1-audit.mjs                                    # From Milestone 1
    02-chapter2-evolution.mjs                                # NEW: Runnable 5-gate Chapter 2 verification script
    02-chapter2-evolution.txt                                # NEW: Real stdout (baseline + 10x/50x stress run)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Audit Stage 1–2 foundations</div><div class="lz-nsub">Verify 1 VPS RAM/disk limits, PITR restore drill, Managed vs Self-hosted DB TCO, RTT×N+1, and R2/CDN offload for your topic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Harden Stage 3 statelessness</div><div class="lz-nsub">Size <code>N+1</code> + <code>maxSurge</code> with PgBouncer, enforce <code>preStop &gt; LB detect</code>, and guard cron jobs with atomic <code>fencing_token</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Design Stage 4 consistency</div><div class="lz-nsub">Check cold-cache survival, pick LSN Watermark vs Primary reads, split OTP/Bulk queues with Backpressure, and prove Outbox delivery.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run the 5-Gate Sharding check</div><div class="lz-nsub">Prove honestly whether your topic stops at Stage 2, 3, or 4 today — and document exact Stage 5 triggers (Geo-Pinned, Cells).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Write ADR-003 &amp; tag <code>milestone-2</code></div><div class="lz-nsub">Commit <code>docs/02-scaling-evolution.md</code>, <code>ADR-003</code>, script + <code>.txt</code> evidence, and run <code>git tag milestone-2</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 2):</strong></p>
<ul>
  <li>Your repo contains <code>docs/02-scaling-evolution.md</code>, <code>docs/12-adrs/003-scaling-stage-no-premature-sharding.md</code>, and <code>prototypes/02-chapter2-evolution.mjs</code> + <code>.txt</code>.</li>
  <li>Your script runs cleanly on Node 22.13+ (or with <code>--experimental-sqlite</code> on 22.5–22.12), proves PITR restore (<code>RPO = 0</code>), Cron <code>FENCING_REJECTED</code>, LSN Watermark <code>0</code> RYW errors, Outbox <code>100%</code> delivery, and Geo-Pinned <code>0</code> oversells.</li>
  <li>Your ADR-003 names the exact stage where your project stops today with numeric revisit triggers, and <code>git tag milestone-2</code> is created.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>In real engineering teams, Chapter 2 is executed as a <strong>phased Scaling &amp; Evolution Review</strong>, never a big-bang rewrite. Senior engineers defend <em>not</em> building Stage 5 yet just as fiercely as they defend adding PgBouncer or off-site backups today: every extra tier (Read Replicas, Queues, Shards, Cells) permanently adds on-call complexity and consistency bugs. Teams attach concrete telemetry triggers to every ADR — for example, "stay on Stage 1 until CPU &gt; 70% sustained or disk &gt; 65%; add PgBouncer before <code>(N + maxSurge) × pool</code> crosses 75% of usable <code>max_connections</code>; stay off horizontal sharding until 1 Primary crosses ~60% sustained write ceiling even after query tuning and range partitioning." You will dive deeper into the internals of distributed consensus, queues, and cloud multi-region architecture in the upcoming <em>Distributed Systems</em>, <em>Queues &amp; Background Jobs</em>, and <em>Cloud Architecture</em> courses. Next, lock in Chapter 2 with <a href="/courses/system-design/learn?lessonSlug=sysd-2-7-quiz">Lesson 2.7 — Chapter 2 Quiz</a>, then enter Chapter 3 starting with <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1 — Choosing a Database</a> (and track your journey on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run the flawed starter script <code>node chay/sysd-2-6-lab/01-khung-bat-dau.mjs</code> and record all five hidden defects across Stages 1 to 5 (including <code>backupOnSameDisk: true</code>, <code>appCountNaive: 4</code> failing <code>N+1</code>, <code>preStopWaitMs: 0</code>, <code>dbRpsAt98Pct: 48</code> hiding cold-cache collapse, and premature 8-shard LWW).</li>
  <li>Copy it to your own file, fix all five <code>TODO</code> gates using the 3-tier hints, and verify every metric against <code>node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Run the hyper-scale &amp; broken-deploy stress command: <code>DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code> and observe three flips at once: <code>preStop=2000ms</code> reintroduces <code>240</code> HTTP <code>502</code> drops, <code>10M DAU</code> flips Gate 5 to <code>CAN SHARD NGANG</code> (<code>12,500 writes/s</code>, <code>210.33 TB</code>), and <code>16</code> Cells cut Wave-1 blast radius in half from <code>12.2%</code> to <code>6.3%</code>.</li>
  <li>Adapt the script into <code>my-system-design-portfolio/prototypes/02-chapter2-evolution.mjs</code> for your Milestone 2 topic, capture <code>02-chapter2-evolution.txt</code>, finish <code>docs/02-scaling-evolution.md</code> + <code>ADR-003</code>, and create <code>git tag milestone-2</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> exposes all 5 blind spots; <code>02-loi-giai-tham-khao.mjs</code> prints <code>RPO mat=0 tx</code> after <code>rm -rf</code>, TCO break-evens <code>$8.40/h</code> &amp; <code>$22.00/h</code>, <code>maxSurge(+1)=96/85 -&gt; TRAN!</code>, <code>roi 0 req</code> at <code>preStop=5000ms</code>, <code>FENCING_REJECTED</code>, LSN Watermark <code>Loi RYW=0/344</code>, 2-lane OTP p99 <code>704ms</code>, Outbox <code>40/40</code>, <code>KHONG CAN SHARD</code> at 120k DAU (and <code>CAN SHARD NGANG</code> at 10M DAU), Geo-Pinned <code>OVERSELL 0</code>, and Cell blast radius <code>12.2%</code> (<code>6.3%</code> at 16 cells) — plus your <code>milestone-2</code> tag is pushed/saved locally.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Point-in-Time Recovery (PITR)</span><span class="v">Restoring a consistent base backup and replaying WAL logs up to the exact transaction right before an accidental <code>DELETE</code>/<code>DROP</code> (achieving near-zero RPO).</span></div>
  <div class="kv"><span class="k">Origin Offload</span><span class="v">Percentage of static/media requests or bytes served directly from CDN edge nodes without hitting the R2/S3 origin (e.g., <code>84%</code> normal vs <code>12%</code> under <code>?cb=...</code> attack — distinct from moving media off the App VPS to R2, which frees 100% of VPS media bandwidth <code>22.4 → 0 Mbps</code> regardless of cache hit rate).</span></div>
  <div class="kv"><span class="k">maxSurge connection spike</span><span class="v">Extra DB connections opened temporarily during a rolling deploy when new containers start before old containers finish draining.</span></div>
  <div class="kv"><span class="k">Fencing Token</span><span class="v">A strictly increasing number issued with every distributed lease; storage rejects any stale worker presenting an older token after a GC pause.</span></div>
  <div class="kv"><span class="k">LSN Watermark</span><span class="v">Tracking the primary WAL log sequence number of a user's last write so read routers only query replicas that have caught up (0 RYW errors).</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing business data and outgoing event rows inside one atomic DB transaction so crashes between DB and message broker never lose events.</span></div>
  <div class="kv"><span class="k">Logical Buckets (Virtual Slots)</span><span class="v">An indirection table (e.g., 1,024 slots) between keys and physical shards so expanding 4→5 shards moves ~20% of data instead of ~80% with Modulo.</span></div>
  <div class="kv"><span class="k">Cell-Based Architecture</span><span class="v">Partitioning tenants into fully independent, share-nothing cells behind a thin router so bad deploys or noisy neighbors stay contained inside one cell.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Stage 1 (2.1) comes first:</strong> Move Docker builds off your 6 GB VPS (avoiding OOM 137 &amp; <code>1.8 GB</code> disk crashes), rotate logs, and prove off-site 3-2-1 + PITR restore drills before scaling horizontally.</li>
  <li><strong>Stage 2 (2.2) separates data &amp; media by numbers:</strong> Price Managed DB by TCO (breaking even at <code>$8.40/h</code> / <code>$22.00/h</code>), fix <code>N+1</code> queries before crossing network hops, and offload media to R2 + CDN so VPS media traffic drops to <code>0 Mbps</code> with zero cache-busting egress bills.</li>
  <li><strong>Stage 3 (2.3) demands operational discipline:</strong> Size <code>N+1</code> app nodes, include <code>+maxSurge</code> in DB pool budgets (introducing PgBouncer), set <code>preStop &gt; LB detect</code> for zero-drop rolling deploys, and guard every cron job with atomic leases + <code>fencing_token</code>.</li>
  <li><strong>Stage 4 (2.4) trades simplicity for scale:</strong> Always test cold-cache survival (<code>50×</code> DB shock), use LSN Watermark instead of short Sticky TTLs for <code>0</code> RYW errors, separate OTP from Bulk queues with Backpressure, and replace Dual-Write with Transactional Outbox.</li>
  <li><strong>Stage 5 (2.5) is earned, not assumed:</strong> Pass the 5-Gate Sharding check first (most apps — like StudySpot at <code>120k DAU</code> — never need horizontal sharding); when you truly reach 10M-DAU scale, use Logical Buckets, explicit Hot-Shard directories, Geo-Pinned writes (never LWW for inventory), and Cells.</li>
  <li>Complete <strong>Milestone 2</strong> (<code>docs/02-scaling-evolution.md</code>, <code>ADR-003</code>, script + <code>.txt</code>, <code>git tag milestone-2</code>), then test your judgment in <a href="/courses/system-design/learn?lessonSlug=sysd-2-7-quiz">Lesson 2.7 (Chapter 2 Quiz)</a> before starting <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Chapter 3</a>.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Official reference on watertight cells, thin cell routers, wave rollouts, and limiting blast radius.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders' Library</span><span class="lc-sub">Production engineering deep dives on graceful deploys, load shedding, backpressure, shuffle sharding, and multi-region resilience.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative docs for WAL/PITR backups, streaming replication LSNs, declarative partitioning, and <code>FOR UPDATE SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official reference for zero-egress object storage, immutable off-site backups, and CDN media offload.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Google SRE Book</span><span class="lc-sub">Free official reference on capacity planning, N+1 redundancy, overload handling, and safe progressive rollouts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab &amp; Mốc dự án 2</span>
<h2>Lab 2 &amp; Mốc dự án 2: Kiểm toán lộ trình mở rộng 5 giai đoạn từ một VPS tới một triệu người dùng</h2>
<p class="lead">Mỗi bước nâng cấp kiến trúc đều giải xong một nút thắt cũ rồi mở ra một kiểu hỏng hoàn toàn mới: tách CSDL thêm độ trễ mạng khứ hồi, thêm máy chủ app làm vỡ deploy cuốn chiếu và cron job, thêm cache và bản sao đọc mang theo dữ liệu cũ và mất sự kiện, còn phân mảnh quá sớm thì đốt hàng tháng công sức kỹ sư vô ích. Trong bài lab này, bạn sẽ kiểm toán bản đề xuất mở rộng 5 giai đoạn đầy lỗ hổng của một mạng lưới không gian học tập đại học (<strong>StudySpot</strong>), tự sửa 5 khiếm khuyết xuyên suốt Chương 2 bằng mã Node.js + SQLite chạy thật, rồi hoàn thiện <strong>Mốc dự án 2</strong> cho chính đề tài xuyên khoá của bạn.</p>

<div class="callout ok"><p><strong>Tổng hợp toàn bộ Chương 2:</strong> Bài lab này gộp trọn cả năm giai đoạn bạn vừa học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1 (Giai đoạn 1: 1 VPS, ngân sách tài nguyên, SPOF &amp; sao lưu)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2 (Giai đoạn 2: Tách CSDL, CDN/R2 &amp; build ngoài VPS)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3 (Giai đoạn 3: App không trạng thái, LB N+1, deploy cuốn chiếu &amp; cron fencing)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4 (Giai đoạn 4: Cache nhiều tầng, bản sao đọc &amp; hàng đợi)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5 (Giai đoạn 5: Phân mảnh, nhiều vùng &amp; kiến trúc cell)</a>. Nếu bạn đã học các mảnh ghép nền tảng ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">Object Storage 3.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design 8.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">9.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-2-db-doc">9.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">9.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2</a> hay <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>, bài lab này nối cả năm giai đoạn thành một bài kiểm toán nâng cấp có con số đo thật. Đề tài mẫu (<strong>StudySpot</strong>) cố ý <em>không</em> nằm trong 5 đề tài gợi ý cuối khoá và khác hẳn UniPrint (<a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>) lẫn DormShuttle (<a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>) để bạn luyện đủ mọi nước đi mà không bị lộ sẵn đáp án cho Mốc dự án 2 của riêng mình.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 2: Cứu bản đề xuất mở rộng 5 giai đoạn của StudySpot</h3>
<p>Hãy hình dung Chương 2 giống như mở rộng một quán cà phê học bài đầu ngõ thành chuỗi 40 cơ sở quanh các trường đại học: trước hết bạn phải ngừng nướng bánh ngay trong căn bếp chật nơi cất két tiền và sao chép sổ sách ra ngoài (Giai đoạn 1); sau đó tách kho lạnh và kho chứa đồ ra khỏi mặt bằng tiếp khách (Giai đoạn 2); thuê người dẫn khách chia bàn (Load Balancer — bộ cân bằng tải) cho đội phục vụ giống hệt nhau và không ghi nháp vào túi áo riêng (Giai đoạn 3); dựng thêm tủ đồ ăn làm sẵn nhiều tầng (cache), cuốn sổ tra cứu bản sao (read replica — bản sao đọc) và thanh treo phiếu order ngăn thu ngân với bếp (hàng đợi — queue) (Giai đoạn 4); và chỉ khi một bếp trung tâm chạm trần vật lý thật sự mới chia sang nhiều bếp vùng hoặc các khoang kín nước độc lập (Giai đoạn 5). Giả sử đội bạn đang vận hành <strong>StudySpot — Nền tảng đặt phòng học nhóm, kho slide bài giảng và không gian ôn thi</strong> mở rộng ra 40 trường đại học (<code>120.000 DAU</code> — người dùng hoạt động hằng ngày). Một bạn kiến trúc sư trẻ vừa nộp bản đề xuất cực kỳ hoành tráng đòi "nhảy thẳng lên phân mảnh 8 mảnh CSDL + chạy đa vùng Active-Active LWW" nhưng lại bỏ lọt 5 lỗ hổng chết người từ Giai đoạn 1 tới Giai đoạn 5:</p>
<ul>
  <li><strong>Điểm mù Giai đoạn 1 (Bài 2.1):</strong> StudySpot hiện chạy trên một VPS <code>6.144 MB RAM / 40 GB SSD</code> duy nhất (giống kiến trúc thật của <code>cuongthai.com</code>: Cloudflare → nginx → Docker Compose gồm Next.js, Express/TypeScript, PostgreSQL, Redis). RAM lúc vận hành ổn định là <code>5.400 MB</code>, còn dư <code>744 MB</code> — nên bản đề xuất kết luận "đủ RAM", quên mất việc chạy <code>docker build</code> ngay trên VPS làm RAM vọt thêm <code>+2.200 MB</code> (tổng <code>7.600 MB</code> → hệ điều hành giết tiến trình hết RAM OOM <code>Exited 137</code>), còn <code>7,6 GB</code> cache build cộng <code>8,5 GB</code> log không xoay vòng ép đĩa <code>40 GB</code> tụt còn <code>1,8 GB</code> (<code>ENOSPC</code> — hết dung lượng đĩa). Tệ hơn, bản sao lưu (backup) lại nằm trên <em>chính ổ đĩa VPS</em> và chưa từng diễn tập phục hồi.</li>
  <li><strong>Điểm mù Giai đoạn 2 (Bài 2.2):</strong> Khi tách PostgreSQL ra máy riêng, bản đề xuất chọn tự cài PG trên VPS thứ hai (<code>$30/tháng</code>) thay vì Managed Single-AZ (<code>$72/tháng</code> — dịch vụ CSDL có nhà cung cấp vận hành trên 1 vùng sẵn sàng) hay Managed Multi-AZ (<code>$140/tháng</code> — đa vùng sẵn sàng) chỉ vì "$30 rẻ hơn" — bỏ quên <code>6 giờ so với 1 giờ</code> công vận hành (ops) mỗi tháng tính <code>$35/giờ</code>, bỏ quên lỗi truy vấn <code>N+1</code> của màn hình danh sách phòng (<code>1 + 24 = 25 SQL</code>) bị nhân bội khi độ trễ khứ hồi mạng (RTT — <em>Round-Trip Time</em>) tăng từ <code>0,25 ms</code> lên <code>70 ms</code>, và để <code>1.800 GB/tháng</code> (đỉnh <code>22,4 Mbps</code>) tài liệu PDF/video đi qua VPS hoặc S3 mà không tính kịch bản bị tấn công phá cache (<code>?cb=...</code>) so với R2 miễn phí băng thông ra (zero-egress).</li>
  <li><strong>Điểm mù Giai đoạn 3 (Bài 2.3):</strong> Với tải đỉnh <code>450 req/s</code> (mỗi app server chịu an toàn <code>140 req/s</code>), bản đề xuất tính <code>N = ceil(450 / 140) = 4</code> máy app — hoàn toàn <em>trượt</em> chuẩn dự phòng <code>N+1</code> (mất 1 máy chỉ còn 3 máy chịu <code>420 &lt; 450 req/s</code>). Khi nâng lên <code>N = 5</code> với pool <code>16</code> kết nối/app, lúc ổn định hết <code>80/85</code> kết nối khả dụng (<code>100 - 15</code> dự trữ), nhưng lúc deploy cuốn chiếu (rolling deploy) có <code>maxSurge = +1</code> (bật thêm 1 container mới trước khi tắt cái cũ), kết nối vọt lên <strong><code>96/85</code> làm sập PostgreSQL</strong> nếu không có PgBouncer! Đồng thời, đặt <code>preStopWaitMs = 0</code> làm rơi hàng trăm request <code>502</code> trong cửa sổ kiểm tra sức khoẻ <code>4.000 ms</code> của Load Balancer, còn cron job đối soát ban đêm chạy trùng trên cả 4 máy mà không có hợp đồng thuê (lease) hay thẻ rào chắn (<code>fencing_token</code>).</li>
  <li><strong>Điểm mù Giai đoạn 4 (Bài 2.4):</strong> Ở tải đọc đỉnh <code>2.400 req/s</code> (trần đọc CSDL <code>450 req/s</code>), bản đề xuất ăn mừng tỉ lệ trúng cache (hit rate) <code>98%</code> (CSDL chỉ chịu <code>48 req/s</code>) mà không kiểm kịch bản tụt xuống <code>90%</code> (tăng <code>5×</code>), <code>50%</code> (<code>25×</code>) hay <code>0%</code> khi Redis khởi động lại (<code>50× → 2.400 req/s</code> đánh sập CSDL tức thì). Hệ thống còn đẩy mù 100% lượt đọc sang Read Replica giữa đợt trễ nhân bản (replication lag) <code>1.000 ms</code> gây hàng loạt lỗi đọc-sau-ghi (RYW — <em>Read-Your-Writes</em>), nhét chung email OTP đăng nhập với việc xuất PDF hàng loạt vào 1 hàng đợi FIFO làm OTP kẹt hơn 30 giây, và dùng ghi kép ngây thơ (Dual-Write) làm mất sự kiện mỗi khi app sập giữa chừng.</li>
  <li><strong>Điểm mù Giai đoạn 5 (Bài 2.5):</strong> Dù <code>120.000 DAU</code> chỉ tạo ra trung bình <code>25,0</code> / đỉnh <code>150,0 lượt ghi/giây</code> và <code>2,52 TB</code> trong 5 năm (nằm gọn trong 1 máy PostgreSQL Primary kèm phân vùng bảng — table partitioning), bản đề xuất vẫn đòi phân mảnh ngang (sharding) 8 mảnh ngay lập tức, dùng công thức chia dư <code>hash % N</code> làm di chuyển <code>~80%</code> khoá khi thêm mảnh 4→5, quên bài toán mảnh nóng (Hot Shard) khi 1 đại học lớn chiếm <code>45%</code> lượt ghi, đề xuất Active-Active ghi đè theo mốc thời gian mới nhất (LWW — <em>Last-Write-Wins</em>) xuyên vùng SG + EU bị lệch đồng hồ <code>+35 ms</code> gây bán vượt ghế, và gom cả 320 khách hàng thuê (tenant) vào chung 1 cụm (<code>100%</code> vùng ảnh hưởng — blast radius).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 (2.1)</span><span class="lz-t">Ngân sách 1 VPS &amp; PITR</span><span class="lz-d">Chứng minh OOM 137 &amp; đĩa tụt 1,8 GB trên 1 VPS, rồi diễn tập thật SQLite <code>VACUUM INTO</code> + SHA-256 bắt lật 1 bit + <code>rm -rf</code> + phục hồi theo thời điểm PITR (<code>RPO = 0</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 (2.2)</span><span class="lz-t">TCO tách DB &amp; R2/CDN</span><span class="lz-d">Tính tổng chi phí sở hữu (TCO) &amp; điểm hoà vốn giờ công (<code>$8,40/h</code> / <code>$22,00/h</code>), đo <code>RTT × 25 SQL</code> N+1 và so S3 vs R2 khi bị phá cache <code>?cb=...</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 (2.3)</span><span class="lz-t">N+1, Rolling &amp; Fencing</span><span class="lz-d">Chốt <code>N = 5</code> + bắt tràn <code>maxSurge 96/85</code> → PgBouncer, chứng minh <code>preStop 5000ms</code> rơi <code>0</code> request và chặn GC pause 7 giây bằng <code>fencing_token</code> SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 (2.4)</span><span class="lz-t">Cache, LSN &amp; Outbox</span><span class="lz-d">Đo khuếch đại tỉ lệ trượt cache, đạt <code>0</code> lỗi RYW với LSN Watermark trên 2 tệp SQLite, tách 2 làn hàng đợi và chứng minh Transactional Outbox thắng Dual-Write.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 5 (2.5)</span><span class="lz-t">Thang 5 cửa &amp; Cell</span><span class="lz-d">Từ chối shard sớm ở 120k DAU, so Modulo vs Logical Buckets, giải Hot Shard, chứng minh Geo-Pinned 0 bán vượt trên SQLite và đo vùng ảnh hưởng 8 Cell.</span></div>
</div>

<p><strong>5 yêu cầu đánh số bạn cần hoàn thành cho Lab 2:</strong></p>
<ol>
  <li><strong>Sửa Cửa 1 (Ngân sách Giai đoạn 1 &amp; diễn tập PITR thật):</strong> Chứng minh vượt RAM (<code>5.400 + 2.200 = 7.600 &gt; 6.144 MB</code>) so với build ngoài máy (<code>5.720 MB</code>) và đĩa tụt còn <code>1,8 GB</code>. Chạy thật diễn tập sao lưu <code>node:sqlite</code> sang thư mục kho riêng ngoài máy: <code>VACUUM INTO</code> → <code>gzipSync</code> → SHA-256 → lật 1 bit kiểm bắt hỏng → ghi 25 giao dịch WAL → giả lập <code>DELETE FROM bookings</code> nhầm + <code>rm -rf</code> → phục hồi, kiểm <code>PRAGMA integrity_check = ok</code> và phát lại WAL dừng ngay trước lệnh xoá nhầm (<code>RPO = 0</code> giao dịch mất).</li>
  <li><strong>Sửa Cửa 2 (TCO tách DB, RTT×N+1 &amp; giảm tải R2/CDN):</strong> Tính TCO hằng tháng (<code>infraUsd + opsHours × $35/h</code>) và điểm hoà vốn giờ công kỹ sư cho Single-AZ và Multi-AZ. Tính thời gian phản hồi của 2 truy vấn tối ưu so với 25 truy vấn (<code>N+1</code>) qua 4 bậc RTT (<code>0,25 / 1,2 / 2,8 / 70 ms</code>). Chứng minh giảm tải băng thông đọc media (<code>22,4 → 0,0 Mbps</code> trên App VPS) và so sánh chi phí egress S3 với R2 ở mức hit <code>84%</code> bình thường so với <code>12%</code> khi bị tấn công phá cache.</li>
  <li><strong>Sửa Cửa 3 (Stateless N+1, <code>maxSurge</code>, Deploy cuốn chiếu &amp; Cron Fencing):</strong> Tính <code>N = 5</code> để đạt dự phòng <code>N+1</code> và phát hiện trần kết nối <code>maxSurge (+1)</code> bị tràn (<code>96 &gt; 85</code> → bắt buộc PgBouncer <code>40/85</code>). Mô phỏng Rolling Deploy (LB phát hiện lỗi sau <code>4.000 ms</code>) so sánh <code>preStop = 0 ms</code> (rơi lỗi 502 + cắt request đang chạy) với <code>preStop = 5.000 ms + drain</code> (rơi đúng <code>0</code>). Dựng thật bảng <code>cron_leases</code> + <code>fencing_token</code> + <code>UNIQUE(job_name, run_window)</code> trên SQLite chặn <code>app-1</code> tỉnh dậy sau 7 giây dừng dọn rác (GC pause).</li>
  <li><strong>Sửa Cửa 4 (Khuếch đại trượt cache, LSN Watermark 2 tệp SQLite, Hàng đợi 2 làn &amp; Outbox):</strong> Đo tải CSDL ở các mức hit <code>98% / 90% / 50% / 0%</code>. Chạy thật 2 tệp SQLite (<code>primary.db</code> + <code>replica.db</code>) xuyên đợt lag <code>~1.000 ms</code> so sánh Đọc mù Replica với Sticky TTL (<code>500 ms</code>) và LSN Watermark (ngân sách chờ <code>150 ms</code> → <code>0</code> lỗi RYW). So sánh 1 hàng đợi FIFO chung với 2 làn ưu tiên có trần áp suất ngược (Backpressure <code>429</code>), rồi chứng minh trên SQLite rằng Transactional Outbox + Consumer lũy đẳng (idempotent) &amp; kiểm phiên bản chặn sạch mất sự kiện, trùng lặp và gói cũ sai thứ tự.</li>
  <li><strong>Sửa Cửa 5 (Thang kiểm 5 cửa Sharding, Chia lại mảnh, Hot Shard, Geo-Pinned &amp; Cell + Stress test):</strong> Đánh giá StudySpot ở <code>120k DAU</code> (khẳng định <em>không shard sớm</em>) so với kịch bản stress <code>10.000.000 DAU</code> qua biến môi trường. Đo tỷ lệ di chuyển khi mở rộng 4→5 mảnh (Modulo so với 1.024 Logical Buckets), giải Hot Shard <code>45%</code> bằng thư mục tường minh <code>hotSubKeyDirectory</code>, chứng minh Active-Active LWW bán vượt ghế trên 2 tệp SQLite vùng SG+EU trong khi Geo-Pinned Home-Region đạt <code>0</code> bán vượt, và đo vùng ảnh hưởng Wave 1 trên cụm dùng chung (<code>100%</code>) so với 8 Cell và 16 Cell.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhảy cóc lên Giai đoạn 5 ("thiết kế để ghi vào CV" — Resume-Driven Development) khi nền móng Giai đoạn 1–3 còn hỏng.</strong> Đề xuất 8 shard CSDL và Active-Active đa vùng cho một app <code>120.000 DAU</code> (đỉnh chỉ <code>150 ghi/giây</code>, 5 năm hết <code>2,52 TB</code>) là kiểu thiết kế thừa thãi kinh điển. Tệ hơn nữa: nếu bạn vẫn build ảnh Docker ngay trên VPS production, để backup cùng ổ đĩa, quên tính <code>maxSurge</code> vào trần kết nối hay để <code>preStop = 0</code>, cụm shard hoành tráng kia vẫn sẽ chết vì OOM 137, <code>ENOSPC</code> hay 502 lúc deploy — chỉ khác là bạn phải trả hoá đơn cloud đắt gấp 20 lần!</p></div>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 5 điểm mù Chương 2 lọt qua êm ru</h3>
<p>Lưu đoạn mã khởi đầu dưới đây thành <code>chay/sysd-2-6-lab/01-khung-bat-dau.mjs</code> và chạy bằng Node 22.13+ hoặc 23.4+ (nếu dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code>). Mọi tham số giả định đã đóng gói sẵn trong <code>brief</code> để bạn tự tay sửa 5 hàm <code>TODO</code> mà không cần mở lời giải xem số. Hãy nhìn cách script chạy thoát bình thường (mã thoát 0) trong khi duyệt cho qua 5 thảm hoạ thật sự:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-6-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Ma khoi dau (CO Y CHUA 5 LOI XUYEN SUOT CHUONG 2) cho Lab 2 — Nen tang StudySpot.</span>
<span class="tok-comment">// Chay: node chay/sysd-2-6-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Yeu cau: Node 22.13+ (hoac 23.4+) co san node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// (Node 22.5-22.12 them co: node --experimental-sqlite chay/sysd-2-6-lab/01-khung-bat-dau.mjs)</span>

import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// --- HO SO STUDYSPOT (DAY DU THAM SO GIA DINH DE BAN SUA DU 5 HAM TODO) ---</span>
const brief = {
  <span class="tok-comment">// Cua 1 (Bai 2.1): Ngan sach 1 VPS &amp; Sao luu</span>
  vpsRamMb: 6144,
  ramSteadyMb: 5400,           <span class="tok-comment">// OS + nginx + Next.js + Express + PG + Redis</span>
  ramBuildOnVpsMb: 2200,       <span class="tok-comment">// Build Next.js + Docker ngay tren VPS</span>
  ramPullSwapMb: 320,          <span class="tok-comment">// Build o may ngoai, VPS chi pull &amp; trao</span>
  vpsDiskGb: 40.0,
  diskSteadyGb: 22.1,          <span class="tok-comment">// OS + PG data + Redis + images</span>
  diskBuildCacheGb: 7.6,       <span class="tok-comment">// Cache build phinh tren dia VPS</span>
  diskUnrotatedLogsGb: 8.5,    <span class="tok-comment">// Log chua xoay vong</span>
  backupOnSameDisk: true,      <span class="tok-comment">// LOI: luu backup tren chinh dia VPS!</span>
  sampleBackupRows: 1200,
  sampleWalTx: 25,

  <span class="tok-comment">// Cua 2 (Bai 2.2): Tach DB (TCO + RTT*N+1) &amp; R2/CDN</span>
  engHourlyUsd: 35,            <span class="tok-comment">// $35/gio cong van hanh (gia dinh tham chieu)</span>
  dbOptions: {
    selfHosted: { infraUsd: 30, opsHours: 6 },
    managedSingleAz: { infraUsd: 72, opsHours: 1 },
    managedMultiAz: { infraUsd: 140, opsHours: 1 },
  },
  nPlusOneRooms: 24,           <span class="tok-comment">// 1 query danh sach + 24 query lay tinh trang phong = 25 SQL</span>
  dbExecMsPerQuery: 2.0,
  rttScenariosMs: {
    sameVps: 0.25,
    sameAz: 1.2,
    crossAz: 2.8,
    crossRegionSgTokyo: 70.0,
  },
  mediaMonthlyGb: 1800,        <span class="tok-comment">// 1.800 GB/thang slide PDF + video huong dan</span>
  mediaPeakMbps: 22.4,         <span class="tok-comment">// Bang thong doc media cao diem qua VPS</span>
  cdnHitRateImmutable: 0.84,   <span class="tok-comment">// 84% Edge hit voi khoa bam SHA-256 bat bien</span>
  cdnHitRateUnderAttack: 0.12, <span class="tok-comment">// Con 12% hit khi bi tan cong pha cache ?cb=...</span>
  s3EgressFreeGb: 100,
  s3EgressUsdPerGb: 0.09,      <span class="tok-comment">// Don gia S3 tham chieu; R2 egress = $0</span>

  <span class="tok-comment">// Cua 3 (Bai 2.3): Stateless + LB N+1, Tran ket noi, Rolling Deploy &amp; Cron Fencing</span>
  peakRps: 450,
  safeRpsPerApp: 140,
  pgMaxConn: 100,
  pgReservedConn: 15,          <span class="tok-comment">// Danh cho migration, superuser, monitoring -&gt; con 85</span>
  poolPerApp: 16,
  maxSurgeApps: 1,             <span class="tok-comment">// Rolling deploy bat them +1 app truoc khi tat app cu</span>
  pgBouncerServerPool: 40,
  deployRps: 120,
  deployDurationSec: 30,
  lbHealthIntervalMs: 2000,
  lbUnhealthyThreshold: 2,     <span class="tok-comment">// LB mat 4000ms moi phat hien node chet</span>
  avgInFlightMs: 180,
  cronNodes: 4,
  cronLeaseTtlMs: 5000,
  cronGcPauseMs: 7000,         <span class="tok-comment">// app-1 dung GC 7s &gt; TTL 5s!</span>

  <span class="tok-comment">// Cua 4 (Bai 2.4): Cache nhieu tang, Read Replica LSN &amp; Hang doi 2 lan + Outbox</span>
  peakReadRps: 2400,
  dbReadCeilingRps: 450,
  cacheHitBaseline: 0.98,      <span class="tok-comment">// 98% hit -&gt; DB chiu 48 req/s</span>
  cacheHitDrop: 0.90,          <span class="tok-comment">// Tut 90% -&gt; DB tang 5x (240 req/s)</span>
  cacheHitCold: 0.00,          <span class="tok-comment">// Cache trong 0% -&gt; DB chiu 2400 req/s (sap!)</span>
  replicaSimSteps: 480,        <span class="tok-comment">// 480 buoc x 15ms = 7200ms qua 12 user xoay vong</span>
  replicaStepMs: 15,
  replicaBaseLagMs: 60,        <span class="tok-comment">// Lag binh thuong 60ms</span>
  replicaSpikeStartMs: 1500,   <span class="tok-comment">// Dot lag 1000ms tu 1500ms den 4500ms</span>
  replicaSpikeEndMs: 4500,
  replicaUsers: 12,
  replicaLagSpikeMs: 1000,
  stickyTtlMs: 500,            <span class="tok-comment">// Ngan hon dot lag 1000ms!</span>
  lsnWaitBudgetMs: 150,
  queueTotalSec: 60,           <span class="tok-comment">// 15s dinh + 45s tai nen (2 OTP/s + 4 Bulk/s)</span>
  queueBurstSec: 15,
  otpRps: 8,
  bulkRps: 48,
  otpBgRps: 2,
  bulkBgRps: 4,
  workerSlots: 12,
  otpJobMs: 220,
  bulkJobMs: 750,
  bulkQueueCap: 450,
  outboxTotalEvents: 40,

  <span class="tok-comment">// Cua 5 (Bai 2.5): Thang kiem 5 cua Sharding, Hot Shard, Active-Active vs Geo-Pinned &amp; Cell</span>
  dau: 120000,                 <span class="tok-comment">// 120k DAU cua StudySpot hien tai (40 co so)</span>
  writesPerUserDay: 18,
  writePeakFactor: 6,
  bytesPerWriteLogical: 320,
  physicalOverhead: 2.2,       <span class="tok-comment">// Index + MVCC bloat</span>
  singlePrimaryWriteCeiling: 6000,
  singlePrimaryDiskCeilingTb: 4.0,
  shardsBefore: 4,
  shardsAfter: 5,
  logicalBuckets: 1024,
  hotTenantShare: 0.45,        <span class="tok-comment">// 1 dai hoc lon chiem 45% luot ghi</span>
  shardClusterWriteRps: 2600,
  shardSingleCeilingRps: 1000,
  seatStock: 10,
  clockSkewMs: 35,
  cellCount: 8,
  tenantCount: 320,
};

<span class="tok-comment">// LOI 1 (Bai 2.1): Quen RAM build tren VPS (OOM 137), quen dia log/cache va backup cung dia khong dien tap</span>
function kiemGiaiDoan1ChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 1):</span>
  <span class="tok-comment">// - Tinh RAM khi build ngay tren VPS vs build may ngoai &amp; pull/trao; tinh SSD con lai khi +7.6GB cache + 8.5GB log</span>
  <span class="tok-comment">// - Chay that node:sqlite VACUUM INTO ra thu muc ngoai + SHA-256 + bat bit bi lat + xoa DB chinh + phuc hoi + phat lai WAL dung truoc DELETE nham (RPO=0)</span>
  return {
    ramUsedSteadyMb: b.ramSteadyMb,
    ramLeftSteadyMb: b.vpsRamMb - b.ramSteadyMb,
    buildOomChecked: false,
    diskFreeAfterBloatGb: null,
    backupOnSameDisk: b.backupOnSameDisk,
    restoreDrillPassed: false,
    verdict: 'NHIN CO VE DU RAM (QUEN OOM 137, ENOSPC &amp; BACKUP CUNG DIA)',
  };
}

<span class="tok-comment">// LOI 2 (Bai 2.2): Chi so gia ha tang tran (quen gio ops TCO), quen RTT*N+1 va quen S3 egress khi bi pha cache</span>
function kiemGiaiDoan2ChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 2):</span>
  <span class="tok-comment">// - Tinh TCO = infraUsd + opsHours * engHourlyUsd va moc hoa von $/gio giua Self-hosted vs Managed Single-AZ / Multi-AZ</span>
  <span class="tok-comment">// - Tinh tong do tre cho Toi uu (2 SQL) vs N+1 (1 + nPlusOneRooms SQL) qua 4 muc RTT</span>
  <span class="tok-comment">// - Tach bach giam tai App VPS khi chuyen media sang R2 (22.4 -&gt; 0 Mbps tren VPS) voi CDN Origin Offload khoi R2/S3 (84% binh thuong vs 12% bi pha cache ?cb=...) va so chi phi egress S3 vs R2</span>
  return {
    cheapestRawInfra: 'selfHosted ($30/th)',
    tcoChecked: false,
    crossRegionNPlusOneMs: null,
    s3UnderAttackUsd: null,
    verdict: 'CHON TU CAI VI RE $30 (BO QUEN TCO, RTT*N+1 &amp; S3 EGRESS)',
  };
}

<span class="tok-comment">// LOI 3 (Bai 2.3): Quen N+1, quen maxSurge tran max_connections, preStop=0 roi 502 va cron trung 4x</span>
function kiemGiaiDoan3ChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 3):</span>
  <span class="tok-comment">// - Tinh minN dat N+1 va tong ket noi (N + maxSurgeApps) * poolPerApp so voi (pgMaxConn - pgReservedConn)</span>
  <span class="tok-comment">// - Mo phong Rolling Deploy (preStop=0ms vs preStop=5000ms &gt; lbHealthIntervalMs*lbUnhealthyThreshold)</span>
  <span class="tok-comment">// - Chay that node:sqlite Atomic Lease + settlement_guard (last_fencing_token) + UNIQUE(job_name, run_window) chan GC pause 7s</span>
  const naiveN = Math.ceil(b.peakRps / b.safeRpsPerApp);
  return {
    appCountNaive: naiveN,
    survivesOneNodeDown: (naiveN - 1) * b.safeRpsPerApp &gt;= b.peakRps,
    surgeConnections: (naiveN + b.maxSurgeApps) * b.poolPerApp,
    preStopWaitMs: 0,
    cronRunsWithoutLock: b.cronNodes,
    verdict: 'VO N+1, ROI 502 KHI DEPLOY &amp; CRON CHAY TRUNG 4 LAN',
  };
}

<span class="tok-comment">// LOI 4 (Bai 2.4): Quen khuech dai miss rate, doc mu Replica dinh loi RYW, 1 hang FIFO lam nghen OTP va Dual-Write mat su kien</span>
function kiemGiaiDoan4ChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 4):</span>
  <span class="tok-comment">// - Tinh tai DB khi hit rate 98% / 90% / 50% / 0% so voi tran dbReadCeilingRps</span>
  <span class="tok-comment">// - Chay that 2 tep node:sqlite (primary + replica) so sanh Doc Mu vs Sticky 500ms vs LSN Watermark (0 loi RYW)</span>
  <span class="tok-comment">// - Mo phong 1 hang FIFO vs 2 lan uu tien (OTP + Bulk cap 429) va chay that Dual-Write vs Transactional Outbox SQLite</span>
  return {
    dbRpsAt98Pct: Number((b.peakReadRps * (1 - b.cacheHitBaseline)).toFixed(1)),
    coldCacheChecked: false,
    rywErrorsBlindReplica: 'CHUA DO',
    otpQueueSeparated: false,
    outboxAtomic: false,
    verdict: 'AO TUONG 48 REQ/S (SAP KHI CACHE TRONG, MAT RYW &amp; NGHEN OTP)',
  };
}

<span class="tok-comment">// LOI 5 (Bai 2.5): Shard som 8 manh tu 120k DAU, dung hash % N, Active-Active LWW ban vuot ghe &amp; 100% blast radius</span>
function kiemGiaiDoan5ChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 5):</span>
  <span class="tok-comment">// - Ap Thang kiem 5 cua cho DAU=120k (tinh peak write/s va TB 5 nam -&gt; khong shard som!)</span>
  <span class="tok-comment">// - So sanh % khoa di chuyen 4-&gt;5 manh: Modulo vs Logical Buckets (1024 slots) &amp; giai Hot Shard bang hotSubKeyDirectory</span>
  <span class="tok-comment">// - Chay that 2 tep node:sqlite (sg.db + eu.db): chung minh LWW oversell vs Geo-Pinned Home-Region (oversell=0)</span>
  <span class="tok-comment">// - Tinh blast radius Wave 1 / noisy neighbor tren Shared (100%) vs 8 Cell (~12.5%)</span>
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY)');
  db.close();
  return {
    juniorProposal: 'Shard 8 manh + Active-Active LWW + Cum dung chung',
    fiveGateCheckDone: false,
    moduloMoveRatioPct: null,
    lwwOversellSeats: null,
    sharedBlastRadiusPct: 100,
    verdict: 'SHARD SOM LANG PHI, LWW BAN VUOT GHE &amp; 100% VUNG ANH HUONG',
  };
}

console.log('=== STUDYSPOT LAB 2 — CHAY MA KHOI DAU (CHUA SUA 5 LOI CHUONG 2) ===');
console.log('1. Giai doan 1 (2.1):', JSON.stringify(kiemGiaiDoan1ChuaSua(brief)));
console.log('2. Giai doan 2 (2.2):', JSON.stringify(kiemGiaiDoan2ChuaSua(brief)));
console.log('3. Giai doan 3 (2.3):', JSON.stringify(kiemGiaiDoan3ChuaSua(brief)));
console.log('4. Giai doan 4 (2.4):', JSON.stringify(kiemGiaiDoan4ChuaSua(brief)));
console.log('5. Giai doan 5 (2.5):', JSON.stringify(kiemGiaiDoan5ChuaSua(brief)));
console.log('Ket luan: Ca 5 giai doan deu con lo hong nghiem trong — hay sua 5 ham TODO!');</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy):</p>
<div class="out">=== STUDYSPOT LAB 2 — CHAY MA KHOI DAU (CHUA SUA 5 LOI CHUONG 2) ===
1. Giai doan 1 (2.1): {"ramUsedSteadyMb":5400,"ramLeftSteadyMb":744,"buildOomChecked":false,"diskFreeAfterBloatGb":null,"backupOnSameDisk":true,"restoreDrillPassed":false,"verdict":"NHIN CO VE DU RAM (QUEN OOM 137, ENOSPC &amp; BACKUP CUNG DIA)"}
2. Giai doan 2 (2.2): {"cheapestRawInfra":"selfHosted ($30/th)","tcoChecked":false,"crossRegionNPlusOneMs":null,"s3UnderAttackUsd":null,"verdict":"CHON TU CAI VI RE $30 (BO QUEN TCO, RTT*N+1 &amp; S3 EGRESS)"}
3. Giai doan 3 (2.3): {"appCountNaive":4,"survivesOneNodeDown":false,"surgeConnections":80,"preStopWaitMs":0,"cronRunsWithoutLock":4,"verdict":"VO N+1, ROI 502 KHI DEPLOY &amp; CRON CHAY TRUNG 4 LAN"}
4. Giai doan 4 (2.4): {"dbRpsAt98Pct":48,"coldCacheChecked":false,"rywErrorsBlindReplica":"CHUA DO","otpQueueSeparated":false,"outboxAtomic":false,"verdict":"AO TUONG 48 REQ/S (SAP KHI CACHE TRONG, MAT RYW &amp; NGHEN OTP)"}
5. Giai doan 5 (2.5): {"juniorProposal":"Shard 8 manh + Active-Active LWW + Cum dung chung","fiveGateCheckDone":false,"moduloMoveRatioPct":null,"lwwOversellSeats":null,"sharedBlastRadiusPct":100,"verdict":"SHARD SOM LANG PHI, LWW BAN VUOT GHE &amp; 100% VUNG ANH HUONG"}
Ket luan: Ca 5 giai doan deu con lo hong nghiem trong — hay sua 5 ham TODO!</div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc bậc tiếp theo)</h3>
<p>Hãy sao chép <code>01-khung-bat-dau.mjs</code> ra bản làm việc riêng và tự sửa từng hàm <code>TODO</code>. Chỉ đọc sang bậc gợi ý kế tiếp khi bạn thật sự bí:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng tư duy kiến trúc:</strong></p>
<ul>
  <li><strong>Cửa 1 (2.1):</strong> Luôn tính ngân sách cho các cú sốc tạm thời (lúc build Docker, log chưa xoay vòng), đừng chỉ nhìn RAM lúc hệ thống rảnh. Và nhớ quy tắc vàng sao lưu: bản sao lưu nằm trên cùng ổ đĩa hay chưa từng thử phục hồi thì <em>không phải</em> sao lưu — hãy đẩy sang thư mục kho riêng, băm SHA-256, xoá hẳn CSDL chính rồi phát lại WAL tới đúng giao dịch trước lệnh xoá nhầm.</li>
  <li><strong>Cửa 2 (2.2):</strong> Đánh giá phương án CSDL bằng <strong>TCO = Tiền hạ tầng + Giờ công ops × Đơn giá giờ kỹ sư</strong>, và đo độ trễ mạng trước khi tách CSDL ra khỏi App (vòng lặp <code>N+1</code> sẽ nhân RTT lên 25 lần). Đẩy toàn bộ PDF/video bài giảng sang R2 + CDN kèm khoá băm nội dung để băng thông đọc media qua VPS về 0 và tấn công phá cache không tạo hoá đơn egress.</li>
  <li><strong>Cửa 3 (2.3):</strong> Cấp phát <code>N + 1</code> máy chủ app để mất 1 máy lúc cao điểm hay lúc deploy vẫn không vượt tải, và luôn cộng thêm <code>+maxSurgeApps</code> vào ngân sách kết nối PostgreSQL! Đặt <code>preStopWaitMs &gt; lbHealthIntervalMs × lbUnhealthyThreshold</code> để không rơi một request nào khi tráo container, và bảo vệ cron job bằng hợp đồng thuê nguyên tử kèm <code>fencing_token</code> tăng đơn điệu.</li>
  <li><strong>Cửa 4 (2.4):</strong> Đừng vội mừng tỉ lệ trúng cache <code>98%</code> khi chưa kiểm tra lúc tụt xuống <code>90%</code> và <code>0%</code>. Với Read Replica lúc có đợt lag, Sticky TTL cố định sẽ vỡ ngay khi <code>lag &gt; TTL</code> — hãy bám mốc LSN Watermark (mốc nhật ký WAL) của chính lượt ghi. Tách hàng đợi OTP ưu tiên khỏi làn Bulk (kèm trần Backpressure), và ghi dữ liệu nghiệp vụ cùng dòng outbox trong một giao dịch nguyên tử.</li>
  <li><strong>Cửa 5 (2.5):</strong> Luôn đi qua Thang kiểm 5 cửa trước: ở <code>120k DAU</code> bạn <em>chưa hề</em> cần shard ngang! Chỉ khi thật sự chạm quy mô shard mới định tuyến bằng 1.024 Logical Buckets (không dùng <code>hash % N</code>), tách Hot Shard bằng bảng thư mục tường minh, ghim vùng chủ (Geo-Pinned) cho tồn kho ghế (cấm dùng LWW!), và chia khách thuê vào các Cell kín nước.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức chính xác &amp; mẫu SQL cốt lõi:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> <code>ramOnVps = 5400 + 2200 = 7600 MB</code> (vượt <code>+1456 MB</code> so với <code>6144 MB</code> → OOM 137) so với <code>ramPull = 5400 + 320 = 5720 MB</code>; <code>diskFree = 40,0 - (22,1 + 7,6 + 8,5) = 1,8 GB</code>. Ảnh chụp SQLite ngoài máy: <code>db.exec("VACUUM INTO 'duong_dan'")</code> → <code>gzipSync</code> → <code>createHash('sha256')</code> → lật 1 bit (<code>buf[i] ^= 0x01</code>) → <code>fs.rmSync(liveDir)</code> → <code>gunzipSync</code> → <code>PRAGMA integrity_check</code> → phát lại WAL dừng ngay khi <code>ev.op === 'ACCIDENTAL_DELETE_ALL'</code>.</li>
  <li><strong>Cửa 2:</strong> Điểm hoà vốn giờ công = <code>(managedInfra - selfInfra) / (selfOpsHours - managedOpsHours)</code> → Single-AZ <code>(72 - 30) / 5 = $8,40/h</code>, Multi-AZ <code>(140 - 30) / 5 = $22,00/h</code>. Tổng độ trễ truy vấn = <code>soTruyVan × (rttMs + 2,0)</code> (<code>25 × 72 = 1.800 ms</code> khi đặt khác vùng!). Tiền egress S3 = <code>max(0, originGb - 100) × $0,09</code>.</li>
  <li><strong>Cửa 3:</strong> <code>minNPlus1 = ceil(450 / 140) + 1 = 5</code>; kết nối PG khả dụng = <code>100 - 15 = 85</code>; lúc ổn định = <code>5 × 16 = 80</code>, lúc rolling surge = <code>(5 + 1) × 16 = 96 &gt; 85</code> → bắt buộc PgBouncer <code>40/85</code>. Cửa sổ mù khi deploy = <code>max(0, 4000 - preStopMs)</code>; <code>dropped502 = round(120 × cuaSoMu / 1000)</code>.</li>
  <li><strong>Cửa 4:</strong> <code>dbRps = peakReadRps × (1 - hitRate)</code>. Với bộ sinh tải Read Replica trong <code>brief</code>, chạy <code>480</code> bước × <code>15 ms</code> (tổng <code>7.200 ms</code>) qua <code>12</code> user xoay vòng, lag thường <code>60 ms</code> và đợt lag <code>1.000 ms</code> trong khoảng <code>1.500–4.500 ms</code> (mỗi chu kỳ 4 bước gồm 1 lượt ghi của user <code>cycle % 12</code> + 3 lượt đọc: đọc lại ngay sau 15 ms, lượt đọc trễ ~600 ms vượt Sticky TTL <code>500 ms</code>, và lượt đọc của user khác). Giữ thứ tự áp dụng WAL đúng FIFO (<code>applyAtMs = Math.max(lastApplyAtMs, nowMs + lagMs)</code>); với LSN Watermark, nếu <code>replicaLsn &lt; state.lsn</code> mà dòng WAL cần đọc sẽ tới trong vòng <code>150 ms</code> thì chờ rồi đọc Replica — quá <code>150 ms</code> thì chuyển về Primary (đạt đúng <code>0</code> lỗi RYW). Với bộ sinh tải hàng đợi, mô phỏng tổng <code>60 giây</code> = <code>15 giây</code> cao điểm (<code>8 OTP/s + 48 Bulk/s</code>) rồi <code>45 giây</code> tải nền (<code>2 OTP/s + 4 Bulk/s</code>) trên <code>12</code> slot worker.</li>
  <li><strong>Cửa 5:</strong> <code>avgWriteRps = (dau × 18) / 86400</code>; <code>peakWriteRps = avgWriteRps × 6</code>; <code>disk5yTb = (dau × 18 × 365 × 5 × 320 × 2,2) / 1024^4</code>. Khi tách Hot Shard, ánh xạ tường minh <code>univ-hot-0#0..3</code> vào đúng mảnh <code>0..3</code> bằng một bảng <code>Map</code> để tránh băm đụng độ vào chung một mảnh.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Máy trạng thái SQLite &amp; chốt đồng thời (gần lời giải):</strong></p>
<ul>
  <li><strong>Cửa 3 Cron Fencing (SQLite):</strong> Tạo bảng <code>cron_leases(job_name PRIMARY KEY, owner_id, fencing_token, expires_at_ms)</code>, bảng rào chắn tại kho đích <code>settlement_guard(job_name PRIMARY KEY, last_fencing_token, last_owner)</code> và <code>settlement_runs(..., UNIQUE(job_name, run_window))</code>. Trong <code>BEGIN IMMEDIATE</code>, khi chiếm hoặc tiếp quản lease đã hết hạn thì tăng <code>fencing_token = row.fencing_token + 1</code>. Lúc ghi kết quả đối soát, <em>tuyệt đối không</em> đọc ngược bảng <code>cron_leases</code> — thay vào đó để chính kho đích kiểm nguyên tử bằng <code>UPDATE settlement_guard SET last_fencing_token = ?, last_owner = ? WHERE job_name = ? AND last_fencing_token &lt; ?</code> trong <code>BEGIN IMMEDIATE</code>; nếu <code>changes === 0</code> thì rollback và trả <code>FENCING_REJECTED</code> (kèm ràng buộc <code>UNIQUE</code> làm chốt chặn thứ hai).</li>
  <li><strong>Cửa 4 Outbox &amp; Consumer lũy đẳng (SQLite):</strong> Ghi cả <code>bookings</code> và <code>outbox(event_id, booking_id, version, published)</code> trong <em>cùng một</em> <code>BEGIN IMMEDIATE ... COMMIT</code>. Sau đó, <strong>Relay</strong> quét <code>outbox WHERE published = 0</code>, đẩy từng sự kiện vào luồng broker rồi đánh dấu <code>outbox.published = 1</code> ngay khi broker xác nhận đã nhận. Ở phía <strong>Consumer</strong> (không bao giờ ghi ngược vào bảng <code>outbox</code> của Producer), kiểm bảng <code>processed_events(event_id)</code> trước (bỏ qua gói trùng), rồi so <code>msg.version &lt;= read_projection.version</code> (bỏ qua gói cũ đến muộn sai thứ tự), sau đó mới upsert <code>read_projection</code> và ghi nhận <code>event_id</code> nguyên tử.</li>
  <li><strong>Cửa 5 Active-Active LWW vs Geo-Pinned (2 tệp SQLite):</strong> Ở LWW, cả <code>sg.db</code> và <code>eu.db</code> cùng trừ cục bộ từ <code>10</code> ghế (7 khách SG + 7 khách EU = <code>14/10</code> ghế được chốt, <code>oversell = 4</code>), rồi đồng hồ EU chạy nhanh <code>+35 ms</code> giúp <code>eu_user_7</code> ghi đè mất sạch 7 lệnh trừ của SG khiến CSDL hợp nhất báo sai là còn <code>3</code> ghế! Ở Geo-Pinned, mọi yêu cầu của <code>room_hn_01</code> đều chuyển về vùng chủ <code>sg.db</code> chạy <code>UPDATE seat_pool SET available = available - 1 ... WHERE room_id = 'room_hn_01' AND available &gt; 0</code> trong <code>BEGIN IMMEDIATE</code> → chốt đúng <code>10</code>, từ chối <code>4</code>, bán vượt <code>0</code>.</li>
</ul></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Giai đoạn 1 · 1 VPS (2.1)</span><span class="lz-v">Build ngoài VPS + xoay vòng log + sao lưu 3-2-1 ngoài máy &amp; diễn tập PITR thật trước khi nghĩ tới mở rộng.</span></div>
  <div class="lz-layer"><span class="lz-k">Giai đoạn 2 · Tách &amp; CDN (2.2)</span><span class="lz-v">R2 + CDN khoá bất biến (0 Mbps media qua VPS), Managed PG theo TCO, VPC cùng vùng, diệt truy vấn N+1.</span></div>
  <div class="lz-layer"><span class="lz-k">Giai đoạn 3 · Stateless &amp; LB (2.3)</span><span class="lz-v"><code>N+1</code> máy app + PgBouncer cho <code>maxSurge</code>, <code>preStop &gt; LB detect</code>, lease cron nguyên tử + <code>fencing_token</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Giai đoạn 4 · Cache/Replica/Queue (2.4)</span><span class="lz-v">Tính sốc trượt cache, định tuyến LSN Watermark (0 lỗi RYW), hàng đợi 2 làn ưu tiên + Transactional Outbox.</span></div>
  <div class="lz-layer"><span class="lz-k">Giai đoạn 5 · Shard/Geo/Cell (2.5)</span><span class="lz-v">Chỉ lên khi vượt Thang kiểm 5 cửa: Logical Buckets, thư mục Hot-Shard tường minh, ghi Geo-Pinned và khoang Cell kín nước.</span></div>
</div>

<h3>4. Thang chấm Lab 2 (tổng 10 điểm)</h3>
<p>Tự chấm nghiêm khắc (mức đạt: <strong>8,0 / 10</strong> và không mắc lỗi nghiêm trọng nào về đồng thời hay mất dữ liệu):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Mức đạt tối đa</th><th>Trừ nặng (-1 đến -2 điểm)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Giai đoạn 1 VPS &amp; diễn tập PITR (2.1)</strong></td><td>2,0</td><td>Bóc trần OOM 137 (<code>7.600 MB</code>) &amp; đĩa tụt <code>1,8 GB</code>; chạy thật SQLite <code>VACUUM INTO</code> + SHA-256 bắt lật bit + <code>rm -rf</code> + PITR phục hồi đủ <code>1.225/1.225</code> dòng (<code>RPO = 0</code>).</td><td>Chỉ kiểm RAM lúc nghỉ, để backup cùng thư mục/đĩa hoặc bỏ qua kiểm băm và diễn tập phục hồi.</td></tr>
    <tr><td><strong>2. Giai đoạn 2 Tách DB &amp; R2/CDN (2.2)</strong></td><td>2,0</td><td>Tính đúng TCO &amp; điểm hoà vốn (<code>$8,40/h</code>, <code>$22,00/h</code>), chứng minh khuếch đại <code>RTT × N+1</code> (<code>1.800 ms</code> khác vùng) và so S3 (<code>$133,56</code>) với R2 (<code>$0</code>) khi bị phá cache.</td><td>Chọn tự cài chỉ vì tiền thuê <code>$30</code> rẻ hơn, bỏ quên <code>RTT × N+1</code> hoặc quên rủi ro egress phá cache.</td></tr>
    <tr><td><strong>3. Giai đoạn 3 N+1, Rolling &amp; Fencing (2.3)</strong></td><td>2,0</td><td>Chốt <code>N = 5</code>, phát hiện tràn <code>maxSurge</code> (<code>96/85</code> → PgBouncer), chứng minh <code>preStop = 5000ms</code> rơi <code>0</code> request và chặn GC pause 7 giây bằng <code>fencing_token</code> SQLite.</td><td>Dùng <code>N = 4</code> (trượt <code>N+1</code>), quên <code>+maxSurge</code> trong ngân sách pool, để <code>preStop = 0</code> hoặc khoá TTL không fencing.</td></tr>
    <tr><td><strong>4. Giai đoạn 4 Cache, LSN &amp; Outbox (2.4)</strong></td><td>2,0</td><td>Đo sốc miss rate <code>98% → 0%</code>, chứng minh trên 2 tệp SQLite rằng Đọc mù &amp; Sticky TTL ngắn vẫn lọt lỗi RYW còn LSN Watermark đạt <code>0</code> lỗi RYW, tách 2 làn kéo OTP p99 xuống <code>&lt; 1 giây</code> kèm cắt Bulk <code>429</code>, và chứng minh Outbox giao đủ <code>40/40</code> (khớp đúng <code>0/344</code> RYW và <code>31.940 ms → 704 ms</code> của lời giải nếu dùng bộ sinh tải trong <code>brief</code>).</td><td>Tin Sticky TTL ngắn hơn lag, gộp chung OTP &amp; Bulk vào 1 hàng FIFO hoặc bỏ chốt lũy đẳng/phiên bản Outbox.</td></tr>
    <tr><td><strong>5. Giai đoạn 5 Sharding, Geo &amp; Cell + Stress (2.5)</strong></td><td>2,0</td><td>Từ chối shard sớm ở <code>120k DAU</code> (và kích hoạt đúng ở <code>10M DAU</code> qua biến môi trường), so Modulo vs Logical Buckets, giải Hot Shard, chứng minh Geo-Pinned <code>0</code> bán vượt và đo blast radius Cell.</td><td>Shard sớm ở <code>120k DAU</code>, cho phép LWW với tồn kho ghế hoặc viết cứng tham số không chạy được kịch bản stress.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>maxSurge</code> lúc deploy cuốn chiếu hoặc tin Sticky TTL ngắn hơn độ trễ nhân bản.</strong> Hai lỗi cực kỳ tinh vi ở Giai đoạn 3–4 khiến cả kỹ sư đã đi làm 1–2 năm cũng sập bẫy: (1) Với <code>N = 5</code> app × <code>16</code> kết nối = <code>80/85</code> kết nối PostgreSQL khả dụng, bình thường hệ thống xanh rì cho tới khi bạn chạy rolling deploy bật container thứ 6 (<code>maxSurge = +1</code>) trước khi tắt cái cũ — tổng kết nối vọt lên <strong><code>96/85</code></strong> và ném lỗi <code>too many clients already</code> khắp production! (2) Định tuyến đọc bằng Sticky TTL <code>500 ms</code> trên Redis nhìn rất êm ngày thường, nhưng gặp đợt lag <code>1.000 ms</code> vẫn lọt tới <strong><code>57/344</code> lỗi đọc-sau-ghi</strong> — trong khi LSN Watermark giảm lỗi về <code>0/344</code> mà còn xả được <em>nhiều lượt đọc hơn</em> sang Replica (<code>51,1%</code> so với <code>35,0%</code>).</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu xuyên suốt Chương 2:</strong> (1) <em>Nếu một ảnh Docker lỗi lọt qua khâu build (giống đúng sự cố thật ngày 18/08/2026 trên <code>cuongthai.com</code> khi nhầm nền Alpine/musl với engine Prisma bản glibc làm API chết 502 khoảng 7 phút trên 100% người dùng)?</em> Ở Giai đoạn 1 (1 VPS), vùng ảnh hưởng là <code>100%</code>; ở Giai đoạn 3 (Stateless + chốt <code>/ready</code>), container lỗi không bao giờ nhận được traffic thật (<code>0 giây</code> chết); ở Giai đoạn 5 (8 Cell + triển khai cuốn sóng Wave 1), ngay cả một lỗi logic tinh vi vượt qua được <code>/ready</code> cũng bị khoá gọn trong Cell 0 (<code>12,2%</code> khách thuê, hoặc <code>6,3%</code> với 16 Cell). (2) <em>Nếu đêm trước kỳ thi có cơn sóng đăng nhập giống các vụ quá tải đồng loạt như HealthCare.gov (1/10/2013) hay đợt mở bán trước vé tour Taylor Swift của Ticketmaster (15/11/2022)?</em> Nếu thiếu hàng đợi 2 làn + trần Backpressure (<code>429</code>), loạt xuất PDF hàng loạt sẽ làm nghẽn mã OTP đăng nhập hơn 30 giây và tràn RAM Redis. (3) <em>Góc kẻ xấu qua cả 5 giai đoạn:</em> Kẻ tấn công luôn dò điểm yếu từng tầng — quét cổng Docker CSDL lách <code>ufw</code> (GĐ1), spam chuỗi truy vấn ngẫu nhiên <code>?cb=...</code> đánh cạn ví tiền S3 (GĐ2 — bị vô hiệu hoá nhờ R2 zero-egress + gọt query string), giả mạo header <code>X-Forwarded-For</code> hoặc gọi chui route cron nội bộ (GĐ3), gửi hàng loạt ID không tồn tại để xuyên thủng cache (Cache Penetration) hoặc nhét gói tin độc làm kẹt hàng đợi chung (GĐ4), và dồn tải vào 1 khách thuê gây sập mảnh nóng (Hot-Shard DoS) hoặc lợi dụng độ trễ giữa 2 châu lục để đặt trùng/chi tiêu kép (Double-Spend) (GĐ5 — chặn bằng thư mục Hot-Shard tường minh, ghi Geo-Pinned vùng chủ và khoang kín nước Cell).</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu và chạy tệp lời giải tham khảo hoàn chỉnh <code>chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>. Mọi đòn bẩy quan trọng đều truyền được bằng biến môi trường (<code>DAU</code>, <code>PEAK_RPS</code>, <code>ENG_HOURLY_USD</code>, <code>PRESTOP_WAIT_MS</code>, <code>REPL_LAG_MS</code>, <code>CELL_COUNT</code>). Lưu ý: toàn bộ đơn giá USD, mốc RTT và trần chịu tải một Primary là <strong>tham số giả định tham chiếu</strong> nhằm làm rõ cấu trúc toán học của từng ngưỡng nâng cấp — khi áp cho hệ thống công ty thật, hãy thay bằng báo giá và số đo thật của chính bạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Loi giai tham khao Lab Chuong 2 — Lo trinh 5 giai doan cho StudySpot.</span>
<span class="tok-comment">// Chay mac dinh:</span>
<span class="tok-comment">//   node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Chay kich ban stress quy mo lon (bang bien moi truong):</span>
<span class="tok-comment">//   DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Yeu cau: Node 22.13+ (hoac 23.4+) co san node:sqlite (DatabaseSync).</span>

import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cfg = {
  <span class="tok-comment">// Cua 1 (Bai 2.1)</span>
  vpsRamMb: 6144,
  ramSteadyMb: 5400,
  ramBuildOnVpsMb: 2200,
  ramPullSwapMb: 320,
  vpsDiskGb: 40.0,
  diskSteadyGb: 22.1,
  diskBuildCacheGb: 7.6,
  diskUnrotatedLogsGb: 8.5,
  sampleBackupRows: 1200,
  sampleWalTx: 25,

  <span class="tok-comment">// Cua 2 (Bai 2.2)</span>
  engHourlyUsd: Number(process.env.ENG_HOURLY_USD ?? 35),
  dbOptions: {
    selfHosted: { name: 'Tu cai PG tren VPS #2', infraUsd: 30, opsHours: 6 },
    managedSingleAz: { name: 'Managed PG Single-AZ', infraUsd: 72, opsHours: 1 },
    managedMultiAz: { name: 'Managed PG Multi-AZ ', infraUsd: 140, opsHours: 1 },
  },
  nPlusOneRooms: 24,
  dbExecMsPerQuery: 2.0,
  rttScenariosMs: [
    ['Cung VPS (127.0.0.1)', 0.25],
    ['Cung AZ (Private VPC)', 1.2],
    ['Khac AZ (Cung Region)', 2.8],
    ['Khac Vung (SG &lt;-&gt; Tokyo)', 70.0],
  ],
  mediaMonthlyGb: 1800,
  mediaPeakMbps: 22.4,
  cdnHitRateImmutable: 0.84,
  cdnHitRateUnderAttack: 0.12,
  s3EgressFreeGb: 100,
  s3EgressUsdPerGb: 0.09,

  <span class="tok-comment">// Cua 3 (Bai 2.3)</span>
  peakRps: Number(process.env.PEAK_RPS ?? 450),
  safeRpsPerApp: 140,
  pgMaxConn: 100,
  pgReservedConn: 15,
  poolPerApp: Number(process.env.POOL_PER_APP ?? 16),
  maxSurgeApps: 1,
  pgBouncerServerPool: 40,
  deployRps: 120,
  deployDurationSec: 30,
  lbHealthIntervalMs: 2000,
  lbUnhealthyThreshold: 2,
  preStopWaitMs: Number(process.env.PRESTOP_WAIT_MS ?? 5000),
  avgInFlightMs: 180,
  cronNodes: 4,
  cronLeaseTtlMs: 5000,
  cronGcPauseMs: 7000,

  <span class="tok-comment">// Cua 4 (Bai 2.4)</span>
  peakReadRps: Number(process.env.PEAK_READ_RPS ?? 2400),
  dbReadCeilingRps: 450,
  replicaSimSteps: 480,
  replicaStepMs: 15,
  replicaBaseLagMs: 60,
  replicaSpikeStartMs: 1500,
  replicaSpikeEndMs: 4500,
  replicaUsers: 12,
  replicaLagSpikeMs: Number(process.env.REPL_LAG_MS ?? 1000),
  stickyTtlMs: Number(process.env.STICKY_TTL_MS ?? 500),
  lsnWaitBudgetMs: Number(process.env.LSN_WAIT_BUDGET_MS ?? 150),
  queueTotalSec: 60,
  queueBurstSec: 15,
  otpRps: 8,
  bulkRps: 48,
  otpBgRps: 2,
  bulkBgRps: 4,
  workerSlots: 12,
  otpJobMs: 220,
  bulkJobMs: 750,
  bulkQueueCap: Number(process.env.BULK_CAP ?? 450),
  outboxTotalEvents: 40,

  <span class="tok-comment">// Cua 5 (Bai 2.5)</span>
  dau: Number(process.env.DAU ?? 120000),
  writesPerUserDay: 18,
  writePeakFactor: 6,
  bytesPerWriteLogical: 320,
  physicalOverhead: 2.2,
  singlePrimaryWriteCeiling: 6000,
  singlePrimaryDiskCeilingTb: 4.0,
  shardsBefore: 4,
  shardsAfter: 5,
  logicalBuckets: 1024,
  hotTenantShare: Number(process.env.HOT_SHARE ?? 0.45),
  shardClusterWriteRps: 2600,
  shardSingleCeilingRps: 1000,
  seatStock: 10,
  clockSkewMs: 35,
  cellCount: Number(process.env.CELL_COUNT ?? 8),
  tenantCount: 320,
};

const sha256Hex = (buf) =&gt; createHash('sha256').update(buf).digest('hex');

<span class="tok-comment">// CUA 1 (Bai 2.1): Ngan sach 1 VPS &amp; Dien tap sao luu/phuc hoi PITR that tren SQLite</span>
function runGate1Stage1VpsAndBackup(c, workDir) {
  const ramOnVpsTotal = c.ramSteadyMb + c.ramBuildOnVpsMb;
  const ramPullTotal = c.ramSteadyMb + c.ramPullSwapMb;
  const diskFreeAfterBloat = c.vpsDiskGb - (c.diskSteadyGb + c.diskBuildCacheGb + c.diskUnrotatedLogsGb);

  const liveDir = path.join(workDir, 'live-pg-sim');
  const offSiteDir = path.join(workDir, 'r2-backup-vault');
  fs.mkdirSync(liveDir, { recursive: true });
  fs.mkdirSync(offSiteDir, { recursive: true });
  const livePath = path.join(liveDir, 'studyspot.db');
  const baseSnapPath = path.join(offSiteDir, 'base-2026-12-06.sqlite');
  const gzPath = &#96;&#36;{baseSnapPath}.gz&#96;;

  const db = new DatabaseSync(livePath);
  db.exec(&#96;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_code TEXT NOT NULL,
      room_code TEXT NOT NULL,
      fee_vnd INTEGER NOT NULL
    );
  &#96;);
  const ins = db.prepare('INSERT INTO bookings (id, student_code, room_code, fee_vnd) VALUES (?, ?, ?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= c.sampleBackupRows; i++) {
    ins.run(i, &#96;SV&#36;{String(i).padStart(5, '0')}&#96;, &#96;R-&#36;{(i % 40) + 1}&#96;, 25000);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// 1) Tao ban sao luu nen nhat quan bang VACUUM INTO -&gt; nen gzip -&gt; bam SHA-256</span>
  const tBackup0 = performance.now();
  db.exec(&#96;VACUUM INTO '&#36;{baseSnapPath.replaceAll("'", "''")}'&#96;);
  const rawBaseBuf = fs.readFileSync(baseSnapPath);
  const gzBuf = gzipSync(rawBaseBuf, { level: 6 });
  fs.writeFileSync(gzPath, gzBuf);
  const expectedSha = sha256Hex(gzBuf);
  const backupMs = performance.now() - tBackup0;

  <span class="tok-comment">// 2) Kiem tra phat hien ban sao hong (lat 1 bit)</span>
  const corruptedBuf = Buffer.from(gzBuf);
  corruptedBuf[Math.floor(corruptedBuf.length / 2)] ^= 0x01;
  const bitFlipDetected = sha256Hex(corruptedBuf) !== expectedSha;

  <span class="tok-comment">// 3) Ghi 25 giao dich WAL sau backup, roi gia lap DELETE nham + mat thu muc DB chinh</span>
  const walArchive = [];
  for (let k = 1; k &lt;= c.sampleWalTx; k++) {
    const id = c.sampleBackupRows + k;
    ins.run(id, &#96;SV&#36;{String(id).padStart(5, '0')}&#96;, &#96;R-&#36;{(id % 40) + 1}&#96;, 30000);
    walArchive.push({ lsn: k, op: 'INSERT', id, student: &#96;SV&#36;{String(id).padStart(5, '0')}&#96;, room: &#96;R-&#36;{(id % 40) + 1}&#96;, fee: 30000 });
  }
  const expectedTotalRows = c.sampleBackupRows + c.sampleWalTx;
  const expectedFeeSum = db.prepare('SELECT SUM(fee_vnd) AS s FROM bookings').get().s;

  walArchive.push({ lsn: c.sampleWalTx + 1, op: 'ACCIDENTAL_DELETE_ALL' });
  db.exec('DELETE FROM bookings');
  db.close();
  fs.rmSync(liveDir, { recursive: true, force: true });

  <span class="tok-comment">// 4) Phuc hoi tu kho ngoai may + kiem toan ven + phat lai WAL dung truoc DELETE nham</span>
  const tRestore0 = performance.now();
  const downloadedGz = fs.readFileSync(gzPath);
  if (sha256Hex(downloadedGz) !== expectedSha) throw new Error('SHA-256 khong khop!');
  const restoredDir = path.join(workDir, 'restored-db');
  fs.mkdirSync(restoredDir, { recursive: true });
  const restoredPath = path.join(restoredDir, 'studyspot.db');
  fs.writeFileSync(restoredPath, gunzipSync(downloadedGz));

  const rdb = new DatabaseSync(restoredPath);
  const integrity = rdb.prepare('PRAGMA integrity_check').get().integrity_check;
  const rIns = rdb.prepare('INSERT INTO bookings (id, student_code, room_code, fee_vnd) VALUES (?, ?, ?, ?)');
  let replayed = 0;
  let stoppedAt = null;
  rdb.exec('BEGIN');
  for (const ev of walArchive) {
    if (ev.op === 'ACCIDENTAL_DELETE_ALL') { stoppedAt = ev.lsn; break; }
    rIns.run(ev.id, ev.student, ev.room, ev.fee);
    replayed++;
  }
  rdb.exec('COMMIT');
  const restoredCount = rdb.prepare('SELECT COUNT(*) AS n FROM bookings').get().n;
  const restoredFeeSum = rdb.prepare('SELECT SUM(fee_vnd) AS s FROM bookings').get().s;
  rdb.close();
  const restoreMs = performance.now() - tRestore0;

  return {
    ramOnVpsTotal, ramPullTotal, diskFreeAfterBloat,
    rawKb: rawBaseBuf.length / 1024, gzKb: gzBuf.length / 1024,
    backupMs, bitFlipDetected, integrity, replayed, stoppedAt,
    restoredCount, expectedTotalRows, restoredFeeSum, expectedFeeSum,
    rpoLostTx: expectedTotalRows - restoredCount, restoreMs,
  };
}

<span class="tok-comment">// CUA 2 (Bai 2.2): Tach DB theo TCO, RTT*N+1 &amp; Giam tai R2/CDN</span>
function runGate2Stage2SplitDbAndCdn(c) {
  const plans = Object.values(c.dbOptions).map((p) =&gt; ({
    ...p, opsUsd: p.opsHours * c.engHourlyUsd, tcoUsd: p.infraUsd + p.opsHours * c.engHourlyUsd,
  }));
  const self = c.dbOptions.selfHosted;
  const single = c.dbOptions.managedSingleAz;
  const multi = c.dbOptions.managedMultiAz;
  const breakEvenSingle = (single.infraUsd - self.infraUsd) / (self.opsHours - single.opsHours);
  const breakEvenMulti = (multi.infraUsd - self.infraUsd) / (self.opsHours - multi.opsHours);
  const rttRows = c.rttScenariosMs.map(([label, rtt]) =&gt; ({
    label, rtt,
    optMs: 2 * (rtt + c.dbExecMsPerQuery),
    badMs: (1 + c.nPlusOneRooms) * (rtt + c.dbExecMsPerQuery),
  }));
  const originGbNormal = c.mediaMonthlyGb * (1 - c.cdnHitRateImmutable);
  const originGbAttack = c.mediaMonthlyGb * (1 - c.cdnHitRateUnderAttack);
  const s3NormalUsd = Math.max(0, originGbNormal - c.s3EgressFreeGb) * c.s3EgressUsdPerGb;
  const s3AttackUsd = Math.max(0, originGbAttack - c.s3EgressFreeGb) * c.s3EgressUsdPerGb;
  return { plans, breakEvenSingle, breakEvenMulti, rttRows, originGbNormal, originGbAttack, s3NormalUsd, s3AttackUsd };
}

<span class="tok-comment">// CUA 3 (Bai 2.3): Dinh co N+1, maxSurge ket noi, Rolling Deploy &amp; Cron Fencing (SQLite)</span>
function runGate3Stage3StatelessLbAndCron(c) {
  const usableConn = c.pgMaxConn - c.pgReservedConn;
  const minNWithoutRedundancy = Math.ceil(c.peakRps / c.safeRpsPerApp);
  const minNPlus1 = minNWithoutRedundancy + 1;
  const steadyConn = minNPlus1 * c.poolPerApp;
  const surgeConn = (minNPlus1 + c.maxSurgeApps) * c.poolPerApp;
  const needsPgBouncer = surgeConn &gt; usableConn;

  const lbDetectMs = c.lbHealthIntervalMs * c.lbUnhealthyThreshold;
  const simDeploy = (preStopMs, drainInFlight) =&gt; {
    const blindWindowMs = Math.max(0, lbDetectMs - preStopMs);
    const dropped502 = Math.round((c.deployRps * blindWindowMs) / 1000);
    const droppedInFlight = drainInFlight ? 0 : Math.round((c.deployRps * c.avgInFlightMs) / 1000);
    const totalReq = c.deployRps * c.deployDurationSec;
    return { preStopMs, dropped502, droppedInFlight, totalDropped: dropped502 + droppedInFlight, okReq: totalReq - (dropped502 + droppedInFlight), totalReq };
  };
  const deployNaive = simDeploy(0, false);
  const deployConfigured = simDeploy(c.preStopWaitMs, true);

  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE cron_leases (job_name TEXT PRIMARY KEY, owner_id TEXT NOT NULL, fencing_token INTEGER NOT NULL, expires_at_ms INTEGER NOT NULL);
    CREATE TABLE settlement_guard (job_name TEXT PRIMARY KEY, last_fencing_token INTEGER NOT NULL DEFAULT 0, last_owner TEXT NOT NULL DEFAULT 'init');
    CREATE TABLE settlement_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, job_name TEXT NOT NULL, run_window TEXT NOT NULL, owner_id TEXT NOT NULL, fencing_token INTEGER NOT NULL, invoices_sent INTEGER NOT NULL, UNIQUE(job_name, run_window));
  &#96;);
  const acquireLease = (jobName, ownerId, nowMs, ttlMs) =&gt; {
    db.exec('BEGIN IMMEDIATE');
    try {
      const row = db.prepare('SELECT owner_id, fencing_token, expires_at_ms FROM cron_leases WHERE job_name = ?').get(jobName);
      if (!row) {
        db.prepare('INSERT INTO cron_leases (job_name, owner_id, fencing_token, expires_at_ms) VALUES (?, ?, 1, ?)').run(jobName, ownerId, nowMs + ttlMs);
        db.exec('COMMIT'); return { acquired: true, token: 1 };
      }
      if (row.expires_at_ms &lt;= nowMs) {
        const nextToken = row.fencing_token + 1;
        db.prepare('UPDATE cron_leases SET owner_id = ?, fencing_token = ?, expires_at_ms = ? WHERE job_name = ?').run(ownerId, nextToken, nowMs + ttlMs, jobName);
        db.exec('COMMIT'); return { acquired: true, token: nextToken };
      }
      db.exec('COMMIT'); return { acquired: false, token: row.fencing_token };
    } catch (err) { db.exec('ROLLBACK'); throw err; }
  };
  <span class="tok-comment">// Kho luu tru dich tu kiem nguyen tu last_fencing_token (khong doc nguoc cron_leases)</span>
  const commitSettlement = (jobName, runWindow, ownerId, token, invoices) =&gt; {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare("INSERT OR IGNORE INTO settlement_guard (job_name, last_fencing_token, last_owner) VALUES (?, 0, 'init')").run(jobName);
      const guard = db.prepare('UPDATE settlement_guard SET last_fencing_token = ?, last_owner = ? WHERE job_name = ? AND last_fencing_token &lt; ?').run(token, ownerId, jobName, token);
      if (guard.changes === 0) { db.exec('ROLLBACK'); return { ok: false, reason: 'FENCING_REJECTED' }; }
      db.prepare('INSERT INTO settlement_runs (job_name, run_window, owner_id, fencing_token, invoices_sent) VALUES (?, ?, ?, ?, ?)').run(jobName, runWindow, ownerId, token, invoices);
      db.exec('COMMIT'); return { ok: true, reason: 'COMMITTED' };
    } catch (err) {
      db.exec('ROLLBACK');
      if (String(err.message).includes('UNIQUE')) return { ok: false, reason: 'UNIQUE_WINDOW_BLOCKED' };
      throw err;
    }
  };
  const job = 'nightly_room_settlement';
  const win = '2026-12-06';
  const l1 = acquireLease(job, 'app-1', 0, c.cronLeaseTtlMs);
  const l2Early = acquireLease(job, 'app-2', 1000, c.cronLeaseTtlMs);
  const l2Takeover = acquireLease(job, 'app-2', c.cronLeaseTtlMs + 500, c.cronLeaseTtlMs);
  const app2Commit = commitSettlement(job, win, 'app-2', l2Takeover.token, 180);
  const app1LateWrite = commitSettlement(job, win, 'app-1', l1.token, 180);
  const finalRuns = db.prepare('SELECT COUNT(*) AS n, SUM(invoices_sent) AS total FROM settlement_runs').get();
  db.close();

  return {
    usableConn, minNWithoutRedundancy, minNPlus1, steadyConn, surgeConn, needsPgBouncer, lbDetectMs, deployNaive, deployConfigured,
    cronTrace: { app1Token: l1.token, app2EarlyAcquired: l2Early.acquired, app2TakeoverToken: l2Takeover.token, app2Result: app2Commit.reason, app1LateResult: app1LateWrite.reason, finalRunsCount: finalRuns.n, finalInvoices: finalRuns.total },
  };
}

<span class="tok-comment">// CUA 4 (Bai 2.4): Khuech dai truot cache, 2 tep SQLite LSN Watermark, Hang doi 2 lan &amp; Outbox</span>
function runGate4Stage4CacheReplicaQueue(c, workDir) {
  const baselineDbRps = c.peakReadRps * (1 - 0.98);
  const cacheRows = [0.98, 0.90, 0.50, 0.00].map((hr) =&gt; {
    const dbRps = c.peakReadRps * (1 - hr);
    return { hrPct: Math.round(hr * 100), dbRps, mult: dbRps / baselineDbRps, status: dbRps &gt; c.dbReadCeilingRps ? 'SAP DB!' : 'AN TOAN' };
  });

  const simReplicaPolicy = (policyName) =&gt; {
    const pdb = new DatabaseSync(path.join(workDir, &#96;primary-&#36;{policyName}.db&#96;));
    const rdb = new DatabaseSync(path.join(workDir, &#96;replica-&#36;{policyName}.db&#96;));
    const schema = 'CREATE TABLE room_notes (id INTEGER PRIMARY KEY, version INTEGER NOT NULL);';
    pdb.exec(schema); rdb.exec(schema);
    const pUpsert = pdb.prepare('INSERT INTO room_notes (id, version) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET version = excluded.version');
    const rUpsert = rdb.prepare('INSERT INTO room_notes (id, version) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET version = excluded.version');
    const pGet = pdb.prepare('SELECT version FROM room_notes WHERE id = ?');
    const rGet = rdb.prepare('SELECT version FROM room_notes WHERE id = ?');

    const walQueue = [];
    let primaryLsn = 0, replicaLsn = 0, lastApplyAtMs = 0;
    const userLastWrite = new Map();
    let totalReads = 0, replicaReads = 0, rywChecks = 0, rywViolations = 0, waitTotalMs = 0, waitCount = 0;

    const flushWal = (nowMs) =&gt; {
      while (walQueue.length &gt; 0 &amp;&amp; walQueue[0].applyAtMs &lt;= nowMs) {
        const ev = walQueue.shift();
        rUpsert.run(ev.roomId, ev.version);
        replicaLsn = ev.lsn;
      }
    };

    for (let step = 0; step &lt; c.replicaSimSteps; step++) {
      const nowMs = step * c.replicaStepMs;
      const lagMs = (nowMs &gt;= c.replicaSpikeStartMs &amp;&amp; nowMs &lt;= c.replicaSpikeEndMs) ? c.replicaLagSpikeMs : c.replicaBaseLagMs;
      flushWal(nowMs);
      const cycle = Math.floor(step / 4);
      const posInCycle = step % 4;
      if (posInCycle === 0) {
        const uIdx = cycle % c.replicaUsers;
        const userId = &#96;u&#36;{uIdx}&#96;;
        const roomId = uIdx + 1;
        const nextVer = (userLastWrite.get(userId)?.expectedVer ?? 0) + 1;
        primaryLsn++;
        pUpsert.run(roomId, nextVer);
        const applyAtMs = Math.max(lastApplyAtMs, nowMs + lagMs);
        lastApplyAtMs = applyAtMs;
        walQueue.push({ lsn: primaryLsn, roomId, version: nextVer, applyAtMs });
        userLastWrite.set(userId, { lsn: primaryLsn, writtenAtMs: nowMs, expectedVer: nextVer });
      } else {
        const uIdx = posInCycle === 1 ? (cycle % c.replicaUsers) : posInCycle === 2 ? ((cycle + 2) % c.replicaUsers) : ((cycle + 6) % c.replicaUsers);
        const userId = &#96;u&#36;{uIdx}&#96;;
        const roomId = uIdx + 1;
        totalReads++;
        const state = userLastWrite.get(userId);
        let usePrimary = false;
        if (policyName === 'sticky' &amp;&amp; state &amp;&amp; (nowMs - state.writtenAtMs) &lt;= c.stickyTtlMs) {
          usePrimary = true;
        } else if (policyName === 'lsn' &amp;&amp; state &amp;&amp; replicaLsn &lt; state.lsn) {
          const nextMatching = walQueue.find((e) =&gt; e.lsn === state.lsn);
          if (nextMatching &amp;&amp; (nextMatching.applyAtMs - nowMs) &lt;= c.lsnWaitBudgetMs) {
            waitTotalMs += (nextMatching.applyAtMs - nowMs);
            waitCount++;
            flushWal(nextMatching.applyAtMs);
          } else { usePrimary = true; }
        }
        const row = usePrimary ? pGet.get(roomId) : rGet.get(roomId);
        if (!usePrimary) replicaReads++;
        if (state) { rywChecks++; if ((row?.version ?? 0) &lt; state.expectedVer) rywViolations++; }
      }
    }
    pdb.close(); rdb.close();
    return { replicaSharePct: (replicaReads / totalReads) * 100, rywViolations, rywChecks, avgWaitMs: waitCount ? waitTotalMs / waitCount : 0 };
  };

  const simQueue = (twoLanes) =&gt; {
    const jobs = [];
    for (let sec = 0; sec &lt; c.queueTotalSec; sec++) {
      const nOtp = sec &lt; c.queueBurstSec ? c.otpRps : c.otpBgRps;
      const nBulk = sec &lt; c.queueBurstSec ? c.bulkRps : c.bulkBgRps;
      for (let i = 0; i &lt; nBulk; i++) jobs.push({ arrivalMs: sec * 1000 + Math.floor((i * 1000) / nBulk), kind: 'bulk', durMs: c.bulkJobMs });
      for (let i = 0; i &lt; nOtp; i++) jobs.push({ arrivalMs: sec * 1000 + Math.floor((i * 1000) / nOtp), kind: 'otp', durMs: c.otpJobMs });
    }
    jobs.sort((a, b) =&gt; a.arrivalMs - b.arrivalMs);
    const slotFreeAt = new Array(c.workerSlots).fill(0);
    const qOtp = [], qBulk = [], qFifo = [], otpLatencies = [];
    let rejected429 = 0;
    const dispatchUntil = (limitMs) =&gt; {
      for (;;) {
        let minSlot = 0;
        for (let s = 1; s &lt; slotFreeAt.length; s++) if (slotFreeAt[s] &lt; slotFreeAt[minSlot]) minSlot = s;
        if (slotFreeAt[minSlot] &gt; limitMs) break;
        const nextJob = twoLanes ? (qOtp.shift() ?? qBulk.shift()) : qFifo.shift();
        if (!nextJob) break;
        const finish = Math.max(slotFreeAt[minSlot], nextJob.arrivalMs) + nextJob.durMs;
        slotFreeAt[minSlot] = finish;
        if (nextJob.kind === 'otp') otpLatencies.push(finish - nextJob.arrivalMs);
      }
    };
    for (const j of jobs) {
      dispatchUntil(j.arrivalMs);
      if (twoLanes) {
        if (j.kind === 'otp') qOtp.push(j);
        else if (qBulk.length &gt;= c.bulkQueueCap) rejected429++;
        else qBulk.push(j);
      } else { qFifo.push(j); }
      dispatchUntil(j.arrivalMs);
    }
    dispatchUntil(Number.MAX_SAFE_INTEGER);
    otpLatencies.sort((a, b) =&gt; a - b);
    return { otpP99Ms: otpLatencies[Math.floor(otpLatencies.length * 0.99)] ?? 0, rejected429 };
  };

  <span class="tok-comment">// Dual-Write ngay tho vs Transactional Outbox + Consumer luy dang &amp; kiem phien ban tren SQLite</span>
  const odb = new DatabaseSync(':memory:');
  odb.exec(&#96;
    CREATE TABLE bookings (id INTEGER PRIMARY KEY, version INTEGER NOT NULL);
    CREATE TABLE outbox (event_id TEXT PRIMARY KEY, booking_id INTEGER NOT NULL, version INTEGER NOT NULL, published INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE processed_events (event_id TEXT PRIMARY KEY);
    CREATE TABLE read_projection (booking_id INTEGER PRIMARY KEY, version INTEGER NOT NULL);
  &#96;);
  let dualCommitted = 0, dualDelivered = 0;
  for (let i = 1; i &lt;= c.outboxTotalEvents; i++) { dualCommitted++; if (i % 8 !== 0) dualDelivered++; }
  const insBook = odb.prepare('INSERT INTO bookings (id, version) VALUES (?, 1)');
  const insOut = odb.prepare('INSERT INTO outbox (event_id, booking_id, version, published) VALUES (?, ?, 1, 0)');
  for (let i = 1; i &lt;= c.outboxTotalEvents; i++) {
    odb.exec('BEGIN IMMEDIATE'); insBook.run(i); insOut.run(&#96;ev-&#36;{i}-v1&#96;, i); odb.exec('COMMIT');
  }
  <span class="tok-comment">// Relay quet outbox -&gt; day vao luong broker va danh dau published = 1 ngay khi broker nhan</span>
  const pending = odb.prepare('SELECT event_id, booking_id, version FROM outbox WHERE published = 0').all();
  const markPub = odb.prepare('UPDATE outbox SET published = 1 WHERE event_id = ?');
  const stream = [];
  for (const row of pending) { stream.push({ ...row }); markPub.run(row.event_id); }
  stream.push(...pending.slice(0, 6), { event_id: 'ev-1-v0-stale', booking_id: 1, version: 0 }, { event_id: 'ev-2-v0-stale', booking_id: 2, version: 0 }, { event_id: 'ev-3-v0-stale', booking_id: 3, version: 0 });
  <span class="tok-comment">// Consumer chi cap nhat bang cua minh (processed_events + read_projection), khong cham outbox</span>
  let idempotentSkips = 0, staleVersionSkips = 0;
  const chkProc = odb.prepare('SELECT 1 FROM processed_events WHERE event_id = ?');
  const markProc = odb.prepare('INSERT INTO processed_events (event_id) VALUES (?)');
  const getProj = odb.prepare('SELECT version FROM read_projection WHERE booking_id = ?');
  const upsertProj = odb.prepare('INSERT INTO read_projection (booking_id, version) VALUES (?, ?) ON CONFLICT(booking_id) DO UPDATE SET version = excluded.version');
  for (const msg of stream) {
    odb.exec('BEGIN IMMEDIATE');
    if (chkProc.get(msg.event_id)) { idempotentSkips++; odb.exec('COMMIT'); continue; }
    const cur = getProj.get(msg.booking_id);
    if (cur &amp;&amp; msg.version &lt;= cur.version) { staleVersionSkips++; markProc.run(msg.event_id); odb.exec('COMMIT'); continue; }
    upsertProj.run(msg.booking_id, msg.version); markProc.run(msg.event_id);
    odb.exec('COMMIT');
  }
  const projCount = odb.prepare('SELECT COUNT(*) AS n FROM read_projection').get().n;
  odb.close();

  return { cacheRows, rBlind: simReplicaPolicy('blind'), rSticky: simReplicaPolicy('sticky'), rLsn: simReplicaPolicy('lsn'), qFifoRes: simQueue(false), qTwoLaneRes: simQueue(true), dualCommitted, dualLost: dualCommitted - dualDelivered, projCount, idempotentSkips, staleVersionSkips };
}

<span class="tok-comment">// CUA 5 (Bai 2.5): Thang kiem 5 cua Sharding, Logical Buckets, Hot Shard, Geo-Pinned &amp; Cell</span>
function runGate5Stage5ShardGeoCell(c, workDir) {
  const avgWriteRps = (c.dau * c.writesPerUserDay) / 86400;
  const peakWriteRps = avgWriteRps * c.writePeakFactor;
  const disk5yTb = (c.dau * c.writesPerUserDay * 365 * 5 * c.bytesPerWriteLogical * c.physicalOverhead) / (1024 ** 4);
  let shardDecision = 'KHONG CAN SHARD (GIU GIAI DOAN 4 + PHAN VUNG BANG)';
  if (peakWriteRps &gt; c.singlePrimaryWriteCeiling || disk5yTb &gt; c.singlePrimaryDiskCeilingTb * 5) shardDecision = 'CAN SHARD NGANG (VUOT TRAN 1 PRIMARY)';
  else if (disk5yTb &gt; c.singlePrimaryDiskCeilingTb) shardDecision = 'CHUA SHARD — PHAN VUNG BANG + ARCHIVE LANH SANG R2 TRUOC';

  const keyCount = 50000;
  const hashInt = (s) =&gt; createHash('sha256').update(s).digest().readUInt32BE(0);
  const bucketBefore = Array.from({ length: c.logicalBuckets }, (_, b) =&gt; b % c.shardsBefore);
  const bucketAfter = [...bucketBefore];
  const targetPerShard = Math.floor(c.logicalBuckets / c.shardsAfter);
  const movedFromShard = new Array(c.shardsBefore).fill(0);
  const quotaPerOld = Math.ceil(targetPerShard / c.shardsBefore);
  for (let b = 0, reassigned = 0; b &lt; c.logicalBuckets &amp;&amp; reassigned &lt; targetPerShard; b++) {
    const oldS = bucketBefore[b];
    if (movedFromShard[oldS] &lt; quotaPerOld) { bucketAfter[b] = c.shardsAfter - 1; movedFromShard[oldS]++; reassigned++; }
  }
  let movedMod = 0, movedBuckets = 0;
  for (let k = 0; k &lt; keyCount; k++) {
    const h = hashInt(&#96;booking:&#36;{k}&#96;);
    if ((h % c.shardsBefore) !== (h % c.shardsAfter)) movedMod++;
    if (bucketBefore[h % c.logicalBuckets] !== bucketAfter[h % c.logicalBuckets]) movedBuckets++;
  }

  const normalRps = c.shardClusterWriteRps * (1 - c.hotTenantShare);
  const hotRps = c.shardClusterWriteRps * c.hotTenantShare;
  const hotShardBefore = new Array(c.shardsBefore).fill(normalRps / c.shardsBefore);
  const hotHome = hashInt('univ-hot-0') % c.shardsBefore;
  hotShardBefore[hotHome] += hotRps;
  const maxBeforePct = (Math.max(...hotShardBefore) / c.shardSingleCeilingRps) * 100;

  const hotSubKeyDirectory = new Map();
  for (let s = 0; s &lt; c.shardsBefore; s++) hotSubKeyDirectory.set(&#96;univ-hot-0#&#36;{s}&#96;, s);
  const hotShardAfter = new Array(c.shardsBefore).fill(normalRps / c.shardsBefore);
  for (const [, targetShard] of hotSubKeyDirectory) hotShardAfter[targetShard] += hotRps / c.shardsBefore;
  const maxAfterPct = (Math.max(...hotShardAfter) / c.shardSingleCeilingRps) * 100;

  const sgDb = new DatabaseSync(path.join(workDir, 'region-sg.db'));
  const euDb = new DatabaseSync(path.join(workDir, 'region-eu.db'));
  const initRegion = (d) =&gt; d.exec(&#96;CREATE TABLE seat_pool (room_id TEXT PRIMARY KEY, available INTEGER NOT NULL, updated_ts INTEGER NOT NULL, last_writer TEXT NOT NULL); INSERT INTO seat_pool VALUES ('room_hn_01', &#36;{c.seatStock}, 1000, 'init');&#96;);
  initRegion(sgDb); initRegion(euDb);
  let lwwSgConfirmed = 0, lwwEuConfirmed = 0;
  for (let i = 1; i &lt;= 7; i++) {
    if (sgDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available &gt; 0) {
      sgDb.prepare("UPDATE seat_pool SET available = available - 1, updated_ts = ?, last_writer = ? WHERE room_id = 'room_hn_01'").run(2000 + i * 10, &#96;sg_user_&#36;{i}&#96;);
      lwwSgConfirmed++;
    }
    if (euDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available &gt; 0) {
      euDb.prepare("UPDATE seat_pool SET available = available - 1, updated_ts = ?, last_writer = ? WHERE room_id = 'room_hn_01'").run(2000 + i * 10 + c.clockSkewMs, &#96;eu_user_&#36;{i}&#96;);
      lwwEuConfirmed++;
    }
  }
  const sgFinalLww = sgDb.prepare("SELECT * FROM seat_pool WHERE room_id = 'room_hn_01'").get();
  const euFinalLww = euDb.prepare("SELECT * FROM seat_pool WHERE room_id = 'room_hn_01'").get();
  const lwwWinner = euFinalLww.updated_ts &gt;= sgFinalLww.updated_ts ? euFinalLww : sgFinalLww;
  const lwwTotalConfirmed = lwwSgConfirmed + lwwEuConfirmed;
  const lwwOversell = Math.max(0, lwwTotalConfirmed - c.seatStock);

  sgDb.prepare("UPDATE seat_pool SET available = ?, updated_ts = 3000, last_writer = 'reset' WHERE room_id = 'room_hn_01'").run(c.seatStock);
  let geoConfirmed = 0, geoRejected = 0;
  const decStmt = sgDb.prepare("UPDATE seat_pool SET available = available - 1, last_writer = ? WHERE room_id = 'room_hn_01' AND available &gt; 0");
  for (let i = 1; i &lt;= 7; i++) {
    for (const who of [&#96;sg_user_&#36;{i}&#96;, &#96;eu_user_&#36;{i}&#96;]) {
      sgDb.exec('BEGIN IMMEDIATE');
      const info = decStmt.run(who);
      sgDb.exec('COMMIT');
      if (info.changes === 1) geoConfirmed++; else geoRejected++;
    }
  }
  const geoLeft = sgDb.prepare("SELECT available FROM seat_pool WHERE room_id = 'room_hn_01'").get().available;
  sgDb.close(); euDb.close();

  const cellCounts = new Array(c.cellCount).fill(0);
  for (let t = 0; t &lt; c.tenantCount; t++) cellCounts[hashInt(&#96;tenant-&#36;{t}&#96;) % c.cellCount]++;
  return {
    avgWriteRps, peakWriteRps, disk5yTb, shardDecision,
    movedModPct: (movedMod / keyCount) * 100, movedBucketsPct: (movedBuckets / keyCount) * 100,
    hotHome, maxBeforePct, maxAfterPct, lwwTotalConfirmed, lwwOversell,
    lwwWinnerWriter: lwwWinner.last_writer, lwwWinnerAvailable: lwwWinner.available,
    geoConfirmed, geoRejected, geoLeft, cell0Tenants: cellCounts[0], cell0BlastPct: (cellCounts[0] / c.tenantCount) * 100,
  };
}

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-2-6-lab-'));
try {
  const g1 = runGate1Stage1VpsAndBackup(cfg, workDir);
  const g2 = runGate2Stage2SplitDbAndCdn(cfg);
  const g3 = runGate3Stage3StatelessLbAndCron(cfg);
  const g4 = runGate4Stage4CacheReplicaQueue(cfg, workDir);
  const g5 = runGate5Stage5ShardGeoCell(cfg, workDir);

  console.log('=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===');
  console.log(&#96;Tham so: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | PEAK_RPS=&#36;{cfg.peakRps} | ENG_USD=$&#36;{cfg.engHourlyUsd}/h | PRESTOP=&#36;{cfg.preStopWaitMs}ms | CELL=&#36;{cfg.cellCount}&#96;);
  console.log('&#92;n[1] GIAI DOAN 1 — NGAN SACH 1 VPS &amp; DIEN TAP SAO LUU PITR (BAI 2.1)');
  console.log(&#96;  RAM 6144 MB: On dinh=&#36;{cfg.ramSteadyMb} MB | Build tren VPS=&#36;{g1.ramOnVpsTotal} MB (VUOT +&#36;{g1.ramOnVpsTotal - cfg.vpsRamMb} MB -&gt; OOM 137!) | Build ngoai &amp; pull=&#36;{g1.ramPullTotal} MB (DU &#36;{cfg.vpsRamMb - g1.ramPullTotal} MB OK)&#96;);
  console.log(&#96;  SSD 40.0 GB: Sau +7.6 GB cache + 8.5 GB log -&gt; chi con &#36;{g1.diskFreeAfterBloat.toFixed(1)} GB (NGUY CO ENOSPC!)&#96;);
  console.log(&#96;  SQLite VACUUM INTO + Gzip: &#36;{g1.rawKb.toFixed(1)} KB -&gt; &#36;{g1.gzKb.toFixed(1)} KB trong &#36;{g1.backupMs.toFixed(1)}ms | Bat lat 1 bit bang SHA-256=&#36;{g1.bitFlipDetected}&#96;);
  console.log(&#96;  Phuc hoi sau rm -rf: integrity=&#36;{g1.integrity} | Phat lai WAL=&#36;{g1.replayed} tx (dung truoc LSN=&#36;{g1.stoppedAt} DELETE nham) -&gt; &#36;{g1.restoredCount}/&#36;{g1.expectedTotalRows} dong, tong phi=&#36;{g1.restoredFeeSum.toLocaleString('en-US')} VND | RPO mat=&#36;{g1.rpoLostTx} tx | RTO demo=&#36;{g1.restoreMs.toFixed(1)}ms&#96;);
  console.log('&#92;n[2] GIAI DOAN 2 — TACH DB (TCO + RTT*N+1) &amp; R2/CDN OFFLOAD (BAI 2.2 - DON GIA GIA DINH)');
  for (const p of g2.plans) {
    console.log(&#96;  - &#36;{p.name} | Ha tang=$&#36;{String(p.infraUsd).padStart(3)} | Ops(&#36;{p.opsHours}h)=$&#36;{String(p.opsUsd).padStart(3)} | TCO=$&#36;{String(p.tcoUsd).padStart(3)}/thang&#96;);
  }
  console.log(&#96;  =&gt; Diem hoa von gio cong ky su: Single-AZ thang khi &gt;$&#36;{g2.breakEvenSingle.toFixed(2)}/h | Multi-AZ thang khi &gt;$&#36;{g2.breakEvenMulti.toFixed(2)}/h&#96;);
  for (const r of g2.rttRows) {
    console.log(&#96;  - RTT &#36;{r.label.padEnd(24)} (&#36;{String(r.rtt).padStart(5)}ms): Toi uu (2 SQL)=&#36;{r.optMs.toFixed(1).padStart(6)}ms | N+1 (25 SQL)=&#36;{r.badMs.toFixed(1).padStart(7)}ms&#96;);
  }
  console.log(&#96;  - Media &#36;{cfg.mediaMonthlyGb} GB/th (&#36;{cfg.mediaPeakMbps} Mbps VPS -&gt; 0.0 Mbps VPS qua R2+CDN):&#96;);
  console.log(&#96;    Binh thuong (84% hit -&gt; &#36;{g2.originGbNormal.toFixed(1)} GB origin): S3=$&#36;{g2.s3NormalUsd.toFixed(2)} vs R2=$0.00&#96;);
  console.log(&#96;    Bi pha cache ?cb=... (12% hit -&gt; &#36;{g2.originGbAttack.toFixed(1)} GB origin): S3=$&#36;{g2.s3AttackUsd.toFixed(2)} vs R2=$0.00&#96;);

  console.log('&#92;n[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)');
  console.log(&#96;  N toi thieu khong du phong=&#36;{g3.minNWithoutRedundancy} (KHONG dat N+1) -&gt; Can N=&#36;{g3.minNPlus1} app dat N+1 (&#36;{(g3.minNPlus1 - 1) * cfg.safeRpsPerApp} &gt;= &#36;{cfg.peakRps} req/s)&#96;);
  console.log(&#96;  Ket noi DB (tran kha dung=&#36;{g3.usableConn}): On dinh=&#36;{g3.steadyConn} | Luc Rolling maxSurge(+1)=&#36;{g3.surgeConn}/&#36;{g3.usableConn} -&gt; &#36;{g3.needsPgBouncer ? &#96;TRAN! BAT BUOC PgBouncer (&#36;{cfg.pgBouncerServerPool}/&#36;{g3.usableConn})&#96; : 'DU SUC'}&#96;);
  console.log(&#96;  Rolling Deploy (LB phat hien sau &#36;{g3.lbDetectMs}ms):&#96;);
  console.log(&#96;    - Ngay tho (preStop=0ms, khong drain)  : roi &#36;{g3.deployNaive.totalDropped} req (&#36;{g3.deployNaive.dropped502} loi 502 + &#36;{g3.deployNaive.droppedInFlight} cat in-flight)&#96;);
  console.log(&#96;    - Cau hinh (preStop=&#36;{g3.deployConfigured.preStopMs}ms + drain) : roi &#36;{g3.deployConfigured.totalDropped} req (&#36;{g3.deployConfigured.dropped502} loi 502 + &#36;{g3.deployConfigured.droppedInFlight} cat in-flight) | OK=&#36;{g3.deployConfigured.okReq}/&#36;{g3.deployConfigured.totalReq}&#96;);
  console.log(&#96;  Cron Fencing SQLite: app-1 thang token=&#36;{g3.cronTrace.app1Token} (app-2 thu som=&#36;{g3.cronTrace.app2EarlyAcquired}) -&gt; app-1 GC pause 7s -&gt; app-2 chiem token=&#36;{g3.cronTrace.app2TakeoverToken} (&#36;{g3.cronTrace.app2Result}) -&gt; app-1 tinh day ghi de=&#36;{g3.cronTrace.app1LateResult} | Chot: &#36;{g3.cronTrace.finalRunsCount} dot (&#36;{g3.cronTrace.finalInvoices} hoa don)&#96;);

  console.log('&#92;n[4] GIAI DOAN 4 — CACHE MISS AMPLIFICATION, REPLICA LSN &amp; 2-LANE QUEUE/OUTBOX (BAI 2.4)');
  console.log(&#96;  Khuech dai miss rate (doc dinh=&#36;{cfg.peakReadRps} req/s, tran DB=&#36;{cfg.dbReadCeilingRps} req/s):&#96;);
  for (const r of g4.cacheRows) {
    console.log(&#96;    - Hit &#36;{String(r.hrPct).padStart(2)}% -&gt; DB chiu &#36;{String(r.dbRps.toFixed(0)).padStart(4)} req/s (&#36;{r.mult.toFixed(1).padStart(4)}x so voi 98%) -&gt; &#36;{r.status}&#96;);
  }
  console.log(&#96;  Replica lag ~&#36;{cfg.replicaLagSpikeMs}ms (2 tep SQLite that):&#96;);
  console.log(&#96;    - Doc mu Replica      : Replica=&#36;{g4.rBlind.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rBlind.rywViolations}/&#36;{g4.rBlind.rywChecks}&#96;);
  console.log(&#96;    - Sticky TTL &#36;{cfg.stickyTtlMs}ms    : Replica=&#36;{g4.rSticky.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rSticky.rywViolations}/&#36;{g4.rSticky.rywChecks}&#96;);
  console.log(&#96;    - LSN Watermark &#36;{cfg.lsnWaitBudgetMs}ms : Replica=&#36;{g4.rLsn.replicaSharePct.toFixed(1)}% | Loi RYW=&#36;{g4.rLsn.rywViolations}/&#36;{g4.rLsn.rywChecks} | Cho TB=&#36;{g4.rLsn.avgWaitMs.toFixed(1)}ms&#96;);
  console.log(&#96;  Hang doi 15s dinh: 1 hang FIFO chung -&gt; OTP p99=&#36;{g4.qFifoRes.otpP99Ms}ms | 2 lan uu tien (cap=&#36;{cfg.bulkQueueCap}) -&gt; OTP p99=&#36;{g4.qTwoLaneRes.otpP99Ms}ms (cat &#36;{g4.qTwoLaneRes.rejected429} Bulk 429)&#96;);
  console.log(&#96;  Outbox SQLite: Dual-Write ngay tho mat &#36;{g4.dualLost}/&#36;{g4.dualCommitted} su kien | Outbox + Consumer Idempotent/Version: giao du &#36;{g4.projCount}/&#36;{cfg.outboxTotalEvents}, bo qua &#36;{g4.idempotentSkips} trung + &#36;{g4.staleVersionSkips} cu sai thu tu&#96;);

  console.log('&#92;n[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)');
  console.log(&#96;  Thang kiem (DAU=&#36;{cfg.dau.toLocaleString('en-US')}): Ghi TB=&#36;{g5.avgWriteRps.toFixed(1)}/s | Ghi dinh=&#36;{g5.peakWriteRps.toFixed(1)}/s | Dia 5 nam=&#36;{g5.disk5yTb.toFixed(2)} TB =&gt; &#36;{g5.shardDecision}&#96;);
  console.log(&#96;  Chia lai 4-&gt;5 manh (50k khoa): Modulo dich chuyen=&#36;{g5.movedModPct.toFixed(1)}% vs Logical Buckets (1024 slots)=&#36;{g5.movedBucketsPct.toFixed(1)}%&#96;);
  console.log(&#96;  Hot Shard (1 truong chiem &#36;{(cfg.hotTenantShare * 100).toFixed(0)}%): shard-&#36;{g5.hotHome} dinh &#36;{g5.maxBeforePct.toFixed(1)}% tran -&gt; Sau hotSubKeyDirectory (#0..3): dinh &#36;{g5.maxAfterPct.toFixed(1)}% tran (AN TOAN)&#96;);
  console.log(&#96;  2 vung SG+EU SQLite (&#36;{cfg.seatStock} ghe, lech dong ho +&#36;{cfg.clockSkewMs}ms):&#96;);
  console.log(&#96;    - Active-Active LWW      : chot &#36;{g5.lwwTotalConfirmed}/&#36;{cfg.seatStock} ghe (OVERSELL &#36;{g5.lwwOversell}!) | Dong thang=&#36;{g5.lwwWinnerWriter} ghi con &#36;{g5.lwwWinnerAvailable} ghe (mat sach lenh tru SG)&#96;);
  console.log(&#96;    - Geo-Pinned Home-Region : chot &#36;{g5.geoConfirmed}/&#36;{cfg.seatStock} ghe (tu choi &#36;{g5.geoRejected}, con &#36;{g5.geoLeft}, OVERSELL 0)&#96;);
  console.log(&#96;  Kien truc Cell (&#36;{cfg.cellCount} cell, &#36;{cfg.tenantCount} tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell &#36;{g5.cell0BlastPct.toFixed(1)}% (&#36;{g5.cell0Tenants}/&#36;{cfg.tenantCount} tenant)&#96;);
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả chạy thật của tệp đầy đủ <code>chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code> đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây SQLite sẽ lệch nhẹ tuỳ CPU/SSD máy bạn):</p>
<div class="out">=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===
Tham so: DAU=120,000 | PEAK_RPS=450 | ENG_USD=$35/h | PRESTOP=5000ms | CELL=8

[1] GIAI DOAN 1 — NGAN SACH 1 VPS &amp; DIEN TAP SAO LUU PITR (BAI 2.1)
  RAM 6144 MB: On dinh=5400 MB | Build tren VPS=7600 MB (VUOT +1456 MB -&gt; OOM 137!) | Build ngoai &amp; pull=5720 MB (DU 424 MB OK)
  SSD 40.0 GB: Sau +7.6 GB cache + 8.5 GB log -&gt; chi con 1.8 GB (NGUY CO ENOSPC!)
  SQLite VACUUM INTO + Gzip: 36.0 KB -&gt; 7.6 KB trong 2.7ms | Bat lat 1 bit bang SHA-256=true
  Phuc hoi sau rm -rf: integrity=ok | Phat lai WAL=25 tx (dung truoc LSN=26 DELETE nham) -&gt; 1225/1225 dong, tong phi=30,750,000 VND | RPO mat=0 tx | RTO demo=1.3ms

[2] GIAI DOAN 2 — TACH DB (TCO + RTT*N+1) &amp; R2/CDN OFFLOAD (BAI 2.2 - DON GIA GIA DINH)
  - Tu cai PG tren VPS #2 | Ha tang=$ 30 | Ops(6h)=$210 | TCO=$240/thang
  - Managed PG Single-AZ | Ha tang=$ 72 | Ops(1h)=$ 35 | TCO=$107/thang
  - Managed PG Multi-AZ  | Ha tang=$140 | Ops(1h)=$ 35 | TCO=$175/thang
  =&gt; Diem hoa von gio cong ky su: Single-AZ thang khi &gt;$8.40/h | Multi-AZ thang khi &gt;$22.00/h
  - RTT Cung VPS (127.0.0.1)     ( 0.25ms): Toi uu (2 SQL)=   4.5ms | N+1 (25 SQL)=   56.3ms
  - RTT Cung AZ (Private VPC)    (  1.2ms): Toi uu (2 SQL)=   6.4ms | N+1 (25 SQL)=   80.0ms
  - RTT Khac AZ (Cung Region)    (  2.8ms): Toi uu (2 SQL)=   9.6ms | N+1 (25 SQL)=  120.0ms
  - RTT Khac Vung (SG &lt;-&gt; Tokyo) (   70ms): Toi uu (2 SQL)= 144.0ms | N+1 (25 SQL)= 1800.0ms
  - Media 1800 GB/th (22.4 Mbps VPS -&gt; 0.0 Mbps VPS qua R2+CDN):
    Binh thuong (84% hit -&gt; 288.0 GB origin): S3=$16.92 vs R2=$0.00
    Bi pha cache ?cb=... (12% hit -&gt; 1584.0 GB origin): S3=$133.56 vs R2=$0.00

[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)
  N toi thieu khong du phong=4 (KHONG dat N+1) -&gt; Can N=5 app dat N+1 (560 &gt;= 450 req/s)
  Ket noi DB (tran kha dung=85): On dinh=80 | Luc Rolling maxSurge(+1)=96/85 -&gt; TRAN! BAT BUOC PgBouncer (40/85)
  Rolling Deploy (LB phat hien sau 4000ms):
    - Ngay tho (preStop=0ms, khong drain)  : roi 502 req (480 loi 502 + 22 cat in-flight)
    - Cau hinh (preStop=5000ms + drain) : roi 0 req (0 loi 502 + 0 cat in-flight) | OK=3600/3600
  Cron Fencing SQLite: app-1 thang token=1 (app-2 thu som=false) -&gt; app-1 GC pause 7s -&gt; app-2 chiem token=2 (COMMITTED) -&gt; app-1 tinh day ghi de=FENCING_REJECTED | Chot: 1 dot (180 hoa don)

[4] GIAI DOAN 4 — CACHE MISS AMPLIFICATION, REPLICA LSN &amp; 2-LANE QUEUE/OUTBOX (BAI 2.4)
  Khuech dai miss rate (doc dinh=2400 req/s, tran DB=450 req/s):
    - Hit 98% -&gt; DB chiu   48 req/s ( 1.0x so voi 98%) -&gt; AN TOAN
    - Hit 90% -&gt; DB chiu  240 req/s ( 5.0x so voi 98%) -&gt; AN TOAN
    - Hit 50% -&gt; DB chiu 1200 req/s (25.0x so voi 98%) -&gt; SAP DB!
    - Hit  0% -&gt; DB chiu 2400 req/s (50.0x so voi 98%) -&gt; SAP DB!
  Replica lag ~1000ms (2 tep SQLite that):
    - Doc mu Replica      : Replica=100.0% | Loi RYW=237/344
    - Sticky TTL 500ms    : Replica=35.0% | Loi RYW=57/344
    - LSN Watermark 150ms : Replica=51.1% | Loi RYW=0/344 | Cho TB=47.5ms
  Hang doi 15s dinh: 1 hang FIFO chung -&gt; OTP p99=31940ms | 2 lan uu tien (cap=450) -&gt; OTP p99=704ms (cat 63 Bulk 429)
  Outbox SQLite: Dual-Write ngay tho mat 5/40 su kien | Outbox + Consumer Idempotent/Version: giao du 40/40, bo qua 6 trung + 3 cu sai thu tu

[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)
  Thang kiem (DAU=120,000): Ghi TB=25.0/s | Ghi dinh=150.0/s | Dia 5 nam=2.52 TB =&gt; KHONG CAN SHARD (GIU GIAI DOAN 4 + PHAN VUNG BANG)
  Chia lai 4-&gt;5 manh (50k khoa): Modulo dich chuyen=80.0% vs Logical Buckets (1024 slots)=20.2%
  Hot Shard (1 truong chiem 45%): shard-3 dinh 152.8% tran -&gt; Sau hotSubKeyDirectory (#0..3): dinh 65.0% tran (AN TOAN)
  2 vung SG+EU SQLite (10 ghe, lech dong ho +35ms):
    - Active-Active LWW      : chot 14/10 ghe (OVERSELL 4!) | Dong thang=eu_user_7 ghi con 3 ghe (mat sach lenh tru SG)
    - Geo-Pinned Home-Region : chot 10/10 ghe (tu choi 4, con 0, OVERSELL 0)
  Kien truc Cell (8 cell, 320 tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell 12.2% (39/320 tenant)</div>

<p>Bây giờ hãy chạy kịch bản stress quy mô siêu lớn kèm lỗi cấu hình deploy (<code>DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>) và xem chính xác con số nào đổi trạng thái:</p>
<div class="out">=== LOI GIAI LAB CHUONG 2 — STUDYSPOT (LO TRINH 5 GIAI DOAN) ===
Tham so: DAU=10,000,000 | PEAK_RPS=1400 | ENG_USD=$45/h | PRESTOP=2000ms | CELL=16
…
[3] GIAI DOAN 3 — STATELESS + LB N+1, ROLLING DEPLOY &amp; CRON FENCING (BAI 2.3)
  N toi thieu khong du phong=10 (KHONG dat N+1) -&gt; Can N=11 app dat N+1 (1400 &gt;= 1400 req/s)
  Ket noi DB (tran kha dung=85): On dinh=176 | Luc Rolling maxSurge(+1)=192/85 -&gt; TRAN! BAT BUOC PgBouncer (40/85)
  Rolling Deploy (LB phat hien sau 4000ms):
    - Ngay tho (preStop=0ms, khong drain)  : roi 502 req (480 loi 502 + 22 cat in-flight)
    - Cau hinh (preStop=2000ms + drain) : roi 240 req (240 loi 502 + 0 cat in-flight) | OK=3360/3600
…
[5] GIAI DOAN 5 — THANG KIEM 5 CUA SHARD, HOT SHARD, GEO-PINNED &amp; CELL (BAI 2.5)
  Thang kiem (DAU=10,000,000): Ghi TB=2083.3/s | Ghi dinh=12500.0/s | Dia 5 nam=210.33 TB =&gt; CAN SHARD NGANG (VUOT TRAN 1 PRIMARY)
…
  Kien truc Cell (16 cell, 320 tenant): Loi anh Wave 1 o Cell 0 -&gt; Shared 100.0% vs Cell 6.3% (20/320 tenant)</div>

<p>Đọc những con số đó như một kỹ sư chính (staff engineer): ở <code>120.000 DAU</code>, StudySpot dừng gọn gàng tại <strong>Giai đoạn 4 + Phân vùng bảng PostgreSQL</strong> (đỉnh chỉ <code>150,0 ghi/giây</code> và <code>2,52 TB</code> sau 5 năm — không có lý do gì phải gánh chi phí phức tạp của sharding!). Chỉ khi đẩy bài test stress lên <code>10.000.000 DAU</code> (<code>12.500 ghi/giây</code>, <code>210,33 TB</code>) thì Cửa 5 mới lật sang <code>CAN SHARD NGANG</code> — còn hạ <code>PRESTOP_WAIT_MS</code> từ <code>5000 ms</code> xuống <code>2000 ms</code> lập tức làm <code>240</code> lỗi HTTP <code>502</code> quay trở lại vì <code>2000 ms &lt; 4000 ms</code> cửa sổ phát hiện của LB! Cũng nhớ điểm khác biệt khi đưa lên PostgreSQL thật: <code>BEGIN IMMEDIATE</code> của SQLite tuần tự hoá các giao dịch ghi trong một tệp; trên PostgreSQL production (mặc định cô lập <code>READ COMMITTED</code>), bạn chiếm/tiếp quản lease bằng <code>INSERT INTO cron_leases ... ON CONFLICT (job_name) DO UPDATE SET ... WHERE cron_leases.expires_at &lt; now() RETURNING fencing_token</code>, rồi kiểm rào chắn nguyên tử ngay tại bảng đích bằng <code>UPDATE settlement_guard SET last_fencing_token = $1, last_owner = $2 WHERE job_name = $3 AND last_fencing_token &lt; $1</code> (<code>0</code> dòng cập nhật ⇒ từ chối worker cũ, lấy khoá dòng nguyên tử không dính lỗ hổng TOCTOU ngay cả khi dịch vụ khoá nằm riêng ở Redis/etcd; còn nếu bảng khoá và bảng đích ở chung một PostgreSQL và bạn kiểm chéo <code>cron_leases</code> thì phải giữ khoá dòng bằng <code>SELECT fencing_token FROM cron_leases WHERE job_name = $1 FOR SHARE</code> trong cùng giao dịch). Tương tự, <strong>Relay</strong> quét Outbox bằng <code>SELECT ... FROM outbox WHERE published_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED</code> và đánh dấu <code>published_at</code> ngay khi broker xác nhận đã nhận (Consumer không bao giờ cập nhật ngược bảng <code>outbox</code>).</p>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Trần khuếch đại ghi (Write Amplification) trên Read Replica:</strong> Mở rộng Cửa 4 trong <code>02-loi-giai-tham-khao.mjs</code> quét tỷ lệ ghi từ <code>5%</code> tới <code>50%</code> trên 1 Primary + 3 Replica (như <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">Bài 2.4</a>) để in ra đúng mốc phần trăm ghi khiến việc phát lại WAL làm nghẽn cả dàn Replica và buộc chuyển sang Giai đoạn 5.</li>
  <li><strong>Thử thách 2 — Shuffle Sharding <code>2/8</code> so với <code>2/16</code> Cell:</strong> Mở rộng Cửa 5 để gán mỗi khách thuê trong 320 khách thuê của StudySpot một cặp cell worker (<code>C(8,2) = 28</code> cặp so với <code>C(16,2) = 120</code> cặp) rồi so số khách thuê vô tội bị sập hẳn và số khách thuê chỉ bị chậm đi khi một trường "hàng xóm ồn ào" làm nghẽn pool worker của mình.</li>
  <li><strong>Thử thách 3 — Quét tham số Sticky TTL (<code>STICKY_TTL_MS</code> so với <code>REPL_LAG_MS</code>):</strong> Chạy lại script với <code>REPL_LAG_MS=1000 STICKY_TTL_MS=1200 LSN_WAIT_BUDGET_MS=50</code> để thấy rõ sự đánh đổi: Sticky TTL chỉ đạt <code>0</code> lỗi RYW bằng cách đẩy phần lớn lượt đọc ngược về Primary, còn LSN Watermark giữ <code>0</code> lỗi RYW trong khi vẫn xả được tỷ lệ đọc lớn sang Replica.</li>
</ul>

<h3>🛠 Mốc dự án 2: Hồ sơ Lộ trình Mở rộng 5 Giai đoạn &amp; ADR-003 cho đề tài của bạn</h3>
<p>Bây giờ hãy mở rộng tiếp kho Git <code>my-system-design-portfolio/</code> bạn đã gắn tag <code>milestone-1</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a> bằng hồ sơ lộ trình nâng cấp Chương 2 cho <strong>chính đề tài bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/02-scaling-evolution.md</span><span class="lz-v">Lộ trình Giai đoạn 1→5 trọn vẹn cho đề tài: ngân sách RAM/đĩa 1 VPS &amp; chính sách sao lưu RPO/RTO, TCO tách DB &amp; giảm tải R2/CDN, <code>N+1</code> + PgBouncer + <code>preStop</code> + Cron Fencing, Cache nhiều tầng + LSN Watermark + Hàng đợi 2 làn/Outbox, và phán quyết Thang kiểm 5 cửa chỉ rõ đề tài hiện dừng ở Giai đoạn mấy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/02-chapter2-evolution.mjs</span><span class="lz-v">Script Node.js + SQLite chạy thật theo đúng số liệu đề tài (hỗ trợ biến môi trường stress test), chứng minh phục hồi PITR, Cron Fencing, LSN Watermark, Outbox lũy đẳng và ghi Geo-Pinned.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/02-chapter2-evolution.txt</span><span class="lz-v">Output chạy thật nguyên văn của cả quy mô hiện tại (Năm 1–3) và kịch bản stress tăng 10×–50× chạm ngưỡng Giai đoạn 5.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/003-scaling-stage-no-premature-sharding.md</span><span class="lz-v">ADR 1 trang chốt giai đoạn dừng hiện tại, giải thích vì sao từ chối shard/đa vùng sớm, và ghi rõ ngưỡng số liệu kích hoạt từng bước nâng cấp về sau.</span></div>
</div>

<p><strong>Mốc dự án 2 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký (từ Bài 0.8)</th><th>Trọng tâm GĐ 1–2 (VPS/Backup, DB/R2)</th><th>Trọng tâm GĐ 3–4 (LB/Cron, Cache/Replica/Queue)</th><th>Phán quyết Thang 5 cửa &amp; Geo/Cell (GĐ 5)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Build ngoài VPS + kho backup R2 PITR; Managed PG cùng vùng + R2 cho sơ đồ/video bài lab</td><td><code>N+1</code> + PgBouncer cho <code>maxSurge</code>; Cron fencing chốt phí IoT; Cache L1/L2 danh mục lab + LSN Watermark + Hàng đợi 2 làn (OTP vs báo cáo AI) + Outbox</td><td>50 trường (~100k DAU) dừng đẹp ở <strong>Giai đoạn 4 + Phân vùng theo ngày</strong> cho bảng IoT; chỉ shard/Cell theo <code>university_id</code> khi vượt 1M+ DAU</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Đẩy toàn bộ video HLS &amp; PDF bài giảng lên R2 + CDN (0 Mbps media qua VPS); PITR cho bảng ghi danh</td><td>Phiên Lai JWT + Redis; presigned upload; cache nhiều tầng trang khoá học + Outbox gửi email xác nhận ghi danh</td><td>Dừng ở <strong>Giai đoạn 3–4</strong>; chỉ Geo-Pin tài khoản nếu mở rộng xuyên châu lục có luật cư trú dữ liệu</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; đặt lịch phòng khám</strong></td><td>Backup R2 bất biến + RPO chặt; Managed Multi-AZ PG + diệt N+1 ở API sơ đồ ghế</td><td><code>N+1</code> + <code>preStop</code> không rơi request; LSN Watermark sau khi chốt vé; Hàng đợi 2 làn tách gửi vé khỏi thống kê</td><td><strong>Tuyệt đối không dùng LWW</strong> cho ghế/khung giờ — bắt buộc Geo-Pinned vùng chủ theo sự kiện/phòng khám; chia Cell theo chuỗi rạp/bệnh viện</td></tr>
    <tr><td><strong>4. Đặt đồ ăn &amp; giữ bàn nhà hàng</strong></td><td>R2 + CDN cho ảnh thực đơn; Managed PG cùng AZ giữ độ trễ luồng đặt đơn thấp</td><td>Cron fencing đối soát nhà hàng; Cache L1/L2 cho thực đơn; Hàng đợi 2 làn (điều phối đơn nóng vs xuất hoá đơn PDF)</td><td>Ghim vùng tự nhiên theo thành phố/khu vực; chia Cell theo đô thị để khoanh vùng sự cố giờ trưa/tối</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp nhiều người dùng</strong></td><td>R2 miễn phí egress (sống còn với chia sẻ tệp) + khoá CDN SHA-256 bất biến + chặn <code>?cb=</code></td><td>Presigned upload thẳng từ trình duyệt lên R2 (0 MB qua Node); cache chuyển hướng L0/L1/L2 hit rate cao + hàng đợi ghi log click</td><td>Rút gọn link thiên đọc → sống rất lâu ở Giai đoạn 4 + cache biên; chỉ shard bảng click bằng Logical Buckets ở quy mô khổng lồ</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Chứng minh ngân sách 1 VPS + diễn tập PITR; biện luận Managed vs tự cài bằng TCO + đẩy media sang R2</td><td>Chứng minh <code>N+1</code> + PgBouncer + <code>preStop</code> + Cron fencing; vẽ rõ ranh giới nhất quán mạnh và nhất quán cuối cùng</td><td>Chạy trung thực Thang kiểm 5 cửa với số liệu thật của đề tài và viết ADR-003 chốt giai đoạn hiện tại</td></tr>
  </tbody>
</table>

<p>Thêm các tệp mới này ngay bên cạnh hồ sơ <code>milestone-0</code> và <code>milestone-1</code> trong <code>my-system-design-portfolio/</code> <em>(cây thư mục mẫu — tự điền số liệu đề tài của bạn, không chép số StudySpot)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                  # Cap nhat bang moc du an: danh dau xong Milestone 2
  docs/
    00-overview.md                                           # Tu Moc 0
    01-capacity-cost-slo.md                                  # Tu Moc 1
    02-scaling-evolution.md                                  # MOI: Lo trinh GD 1-&gt;5, con so, danh doi &amp; giai doan dung
    diagrams/
      c4-container.mmd                                       # Cap nhat so do container theo dung Giai doan ban chon (vd GD 3/4)
    12-adrs/
      001-stage1-single-vps-r2.md                            # Tu Moc 0
      002-chapter1-slo-cost-budget.md                        # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md             # MOI: Chot giai doan hien tai &amp; nguong kich hoat nang cap
  prototypes/
    00-chapter0-audit.mjs                                    # Tu Moc 0
    01-chapter1-audit.mjs                                    # Tu Moc 1
    02-chapter2-evolution.mjs                                # MOI: Script kiem chung 5 cua Chuong 2 chay that
    02-chapter2-evolution.txt                                # MOI: Output that (quy mo hien tai + kich ban stress 10x/50x)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm toán nền móng GĐ 1–2</div><div class="lz-nsub">Chốt ngân sách RAM/đĩa 1 VPS, diễn tập phục hồi PITR, TCO tách DB, độ trễ RTT×N+1 và giảm tải R2/CDN cho đề tài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gia cố GĐ 3 không trạng thái</div><div class="lz-nsub">Định cỡ <code>N+1</code> + <code>maxSurge</code> với PgBouncer, chốt <code>preStop &gt; LB detect</code> và bảo vệ cron bằng <code>fencing_token</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế nhất quán GĐ 4</div><div class="lz-nsub">Kiểm sức chịu cache trống, chọn LSN Watermark hay Primary, tách hàng đợi OTP/Bulk có Backpressure và chứng minh Outbox.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy Thang kiểm 5 cửa GĐ 5</div><div class="lz-nsub">Chứng minh trung thực đề tài đang dừng ở GĐ 2, 3 hay 4 — và ghi rõ ngưỡng kích hoạt GĐ 5 (Geo-Pinned, Cell).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Viết ADR-003 &amp; gắn tag <code>milestone-2</code></div><div class="lz-nsub">Commit <code>docs/02-scaling-evolution.md</code>, <code>ADR-003</code>, script + <code>.txt</code> bằng chứng rồi chạy <code>git tag milestone-2</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 2):</strong></p>
<ul>
  <li>Kho dự án có đủ <code>docs/02-scaling-evolution.md</code>, <code>docs/12-adrs/003-scaling-stage-no-premature-sharding.md</code> và <code>prototypes/02-chapter2-evolution.mjs</code> + <code>.txt</code>.</li>
  <li>Script chạy trơn tru trên Node 22.13+ (hoặc thêm <code>--experimental-sqlite</code> với 22.5–22.12), chứng minh phục hồi PITR (<code>RPO = 0</code>), Cron <code>FENCING_REJECTED</code>, LSN Watermark <code>0</code> lỗi RYW, Outbox giao đủ <code>100%</code> và Geo-Pinned <code>0</code> bán vượt.</li>
  <li>ADR-003 gọi tên chính xác giai đoạn dừng hiện tại kèm ngưỡng số liệu để xem xét nâng cấp về sau, và đã tạo <code>git tag milestone-2</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chuyên nghiệp, Chương 2 được vận hành theo đúng tinh thần <strong>Đánh giá Tiến hoá Quy mô theo từng pha (Phased Scaling &amp; Evolution Review)</strong> chứ tuyệt đối không "đập đi xây lại" một lần. Kỹ sư cấp cao bảo vệ quyết định <em>chưa làm Giai đoạn 5</em> quyết liệt không kém việc bắt buộc thêm PgBouncer hay backup ngoài máy ngay hôm nay: bởi mỗi tầng kiến trúc thêm vào (Read Replica, Hàng đợi, Shard, Cell) đều cộng thêm gánh nặng trực sự cố và lỗi nhất quán vĩnh viễn. Trong mọi ADR, đội luôn gắn sẵn ngưỡng cảm biến giám sát cụ thể — ví dụ: "giữ Giai đoạn 1 tới khi CPU duy trì &gt; 70% hoặc đĩa &gt; 65%; gắn PgBouncer trước khi <code>(N + maxSurge) × pool</code> vượt 75% trần <code>max_connections</code> khả dụng; chỉ bàn chuyện phân mảnh ngang khi 1 Primary vượt ~60% trần ghi dù đã tối ưu truy vấn và phân vùng bảng." Sau này bạn sẽ đi sâu thêm vào cơ chế đồng thuận phân tán, broker hàng đợi và kiến trúc cloud đa vùng ở các khoá <em>Distributed Systems</em>, <em>Queues &amp; Background Jobs</em> và <em>Cloud Architecture</em> khi các khoá này mở đầy đủ. Ngay bây giờ, hãy chốt chắc Chương 2 qua <a href="/courses/system-design/learn?lessonSlug=sysd-2-7-quiz">Bài 2.7 — Kiểm tra Chương 2</a>, rồi bước sang Chương 3 bắt đầu từ <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1 — Chọn cơ sở dữ liệu</a> (và theo dõi tiến độ tổng thể trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy script khởi đầu đầy lỗi <code>node chay/sysd-2-6-lab/01-khung-bat-dau.mjs</code> và ghi lại đủ 5 điểm mù từ Giai đoạn 1 tới Giai đoạn 5 (gồm <code>backupOnSameDisk: true</code>, <code>appCountNaive: 4</code> trượt <code>N+1</code>, <code>preStopWaitMs: 0</code>, <code>dbRpsAt98Pct: 48</code> che giấu sập cache trống và đề xuất shard sớm 8 mảnh LWW).</li>
  <li>Sao chép ra tệp riêng, tự sửa cả 5 hàm <code>TODO</code> theo gợi ý 3 bậc rồi đối chiếu từng con số với <code>node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Chạy lệnh stress quy mô siêu lớn kèm lỗi deploy: <code>DAU=10000000 PEAK_RPS=1400 ENG_HOURLY_USD=45 PRESTOP_WAIT_MS=2000 CELL_COUNT=16 node chay/sysd-2-6-lab/02-loi-giai-tham-khao.mjs</code> và quan sát 3 điểm lật cùng lúc: <code>preStop=2000ms</code> làm <code>240</code> lỗi HTTP <code>502</code> xuất hiện lại, <code>10M DAU</code> lật Cửa 5 sang <code>CAN SHARD NGANG</code> (<code>12.500 ghi/giây</code>, <code>210,33 TB</code>), và <code>16</code> Cell giảm một nửa vùng ảnh hưởng Wave 1 từ <code>12,2%</code> xuống <code>6,3%</code>.</li>
  <li>Chuyển thể script thành <code>my-system-design-portfolio/prototypes/02-chapter2-evolution.mjs</code> cho đề tài Mốc dự án 2 của bạn, lưu <code>02-chapter2-evolution.txt</code>, hoàn thiện <code>docs/02-scaling-evolution.md</code> + <code>ADR-003</code> và gắn <code>git tag milestone-2</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> lộ đủ 5 điểm mù; <code>02-loi-giai-tham-khao.mjs</code> in ra <code>RPO mat=0 tx</code> sau <code>rm -rf</code>, điểm hoà vốn TCO <code>$8.40/h</code> &amp; <code>$22.00/h</code>, <code>maxSurge(+1)=96/85 -&gt; TRAN!</code>, <code>roi 0 req</code> với <code>preStop=5000ms</code>, <code>FENCING_REJECTED</code>, LSN Watermark <code>Loi RYW=0/344</code>, hàng đợi 2 làn OTP p99 <code>704ms</code>, Outbox <code>40/40</code>, <code>KHONG CAN SHARD</code> ở 120k DAU (và <code>CAN SHARD NGANG</code> ở 10M DAU), Geo-Pinned <code>OVERSELL 0</code> và vùng ảnh hưởng Cell <code>12,2%</code> (<code>6,3%</code> với 16 cell) — kèm tag <code>milestone-2</code> đã tạo trong kho dự án của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Point-in-Time Recovery — PITR (Phục hồi theo thời điểm)</span><span class="v">Khôi phục bản sao lưu nền nhất quán rồi phát lại nhật ký WAL dừng ngay trước lệnh <code>DELETE</code>/<code>DROP</code> nhầm (đạt RPO gần bằng 0).</span></div>
  <div class="kv"><span class="k">Origin Offload (Giảm tải kho gốc)</span><span class="v">Tỷ lệ phần trăm lượt tải hoặc dung lượng byte tệp tĩnh/media được nút biên CDN phục vụ thẳng mà không chạm tới kho gốc R2/S3 (ví dụ <code>84%</code> bình thường so với <code>12%</code> khi bị phá cache <code>?cb=...</code> — tách bạch với việc chuyển media khỏi App VPS sang R2 vốn giải phóng 100% băng thông đọc <code>22,4 → 0 Mbps</code> trên VPS bất kể hit rate).</span></div>
  <div class="kv"><span class="k">maxSurge connection spike (Đỉnh kết nối khi cuốn chiếu)</span><span class="v">Lượng kết nối CSDL tăng vọt tạm thời khi deploy cuốn chiếu bật thêm container mới trước khi container cũ rút cạn và tắt.</span></div>
  <div class="kv"><span class="k">Fencing Token (Thẻ rào chắn)</span><span class="v">Số thứ tự tăng nghiêm ngặt cấp kèm mỗi lượt thuê khoá phân tán; tầng lưu trữ từ chối mọi worker cũ cầm thẻ lỗi thời sau khi bị dừng GC.</span></div>
  <div class="kv"><span class="k">LSN Watermark (Mốc nhật ký WAL)</span><span class="v">Ghi nhận vị trí WAL của lượt ghi gần nhất để bộ định tuyến chỉ đọc từ Read Replica đã đuổi kịp mốc đó (0 lỗi đọc-sau-ghi).</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi trong giao dịch)</span><span class="v">Ghi dữ liệu nghiệp vụ và dòng sự kiện vào cùng một giao dịch CSDL nguyên tử để app sập giữa đường không bao giờ làm mất sự kiện.</span></div>
  <div class="kv"><span class="k">Logical Buckets (Ô định tuyến logic)</span><span class="v">Lớp bảng ánh xạ trung gian (vd 1.024 ô) giữa khoá và mảnh vật lý giúp mở rộng 4→5 mảnh chỉ dời ~20% dữ liệu thay vì ~80% như chia dư Modulo.</span></div>
  <div class="kv"><span class="k">Cell-Based Architecture (Kiến trúc khoang kín nước)</span><span class="v">Chia khách thuê vào các khoang độc lập không dùng chung tài nguyên phía sau bộ định tuyến mỏng để lỗi deploy hay hàng xóm ồn ào chỉ gọn trong 1 khoang.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Giai đoạn 1 (2.1) là nền bắt buộc:</strong> Tách build Docker khỏi VPS 6 GB (tránh OOM 137 và đĩa tụt <code>1,8 GB</code>), xoay vòng log và diễn tập thành công sao lưu 3-2-1 + PITR ngoài máy trước khi mở rộng ngang.</li>
  <li><strong>Giai đoạn 2 (2.2) tách dữ liệu và media bằng con số:</strong> Định giá Managed DB theo TCO (hoà vốn ở <code>$8,40/h</code> / <code>$22,00/h</code>), diệt truy vấn <code>N+1</code> trước khi đi qua mạng và đẩy media sang R2 + CDN để VPS giảm về <code>0 Mbps</code> không sợ hoá đơn phá cache.</li>
  <li><strong>Giai đoạn 3 (2.3) đòi kỷ luật vận hành:</strong> Định cỡ <code>N+1</code> máy app, tính cả <code>+maxSurge</code> vào trần kết nối (dùng PgBouncer), đặt <code>preStop &gt; LB detect</code> để deploy không rơi request và bọc mọi cron bằng lease nguyên tử + <code>fencing_token</code>.</li>
  <li><strong>Giai đoạn 4 (2.4) đánh đổi đơn giản lấy quy mô:</strong> Luôn kiểm sức chịu khi cache trống (<code>50×</code> tải DB), dùng LSN Watermark thay Sticky TTL ngắn để đạt <code>0</code> lỗi RYW, tách làn OTP khỏi Bulk kèm Backpressure và thay Dual-Write bằng Transactional Outbox.</li>
  <li><strong>Giai đoạn 5 (2.5) phải có số mới được lên:</strong> Đi qua Thang kiểm 5 cửa trước (đa số sản phẩm — như StudySpot <code>120k DAU</code> — chưa cần shard ngang); khi thật sự chạm 10M DAU mới dùng Logical Buckets, thư mục Hot-Shard tường minh, ghi Geo-Pinned (cấm LWW cho tồn kho) và Cell.</li>
  <li>Hoàn thiện <strong>Mốc dự án 2</strong> (<code>docs/02-scaling-evolution.md</code>, <code>ADR-003</code>, script + <code>.txt</code>, <code>git tag milestone-2</code>), rồi kiểm tra độ chắc tay ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-7-quiz">Bài 2.7 (Kiểm tra Chương 2)</a> trước khi sang <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Chương 3</a>.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Tài liệu chính thức của AWS về khoang kín nước Cell, bộ định tuyến mỏng, triển khai cuốn sóng và khoanh vùng ảnh hưởng sự cố.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders' Library</span><span class="lc-sub">Tuyển tập bài kỹ thuật production về deploy êm, cắt tải, áp suất ngược, shuffle sharding và kiến trúc chịu lỗi đa vùng.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về sao lưu WAL/PITR, chỉ số LSN nhân bản streaming, phân vùng bảng khai báo và <code>FOR UPDATE SKIP LOCKED</code>.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Tài liệu chính thức về lưu trữ đối tượng không tính phí egress, kho sao lưu bất biến ngoài máy và giảm tải media qua CDN.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Google SRE Book</span><span class="lc-sub">Sách SRE chính thức miễn phí của Google về hoạch định năng lực, dự phòng N+1, xử lý quá tải và phát hành an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "sysd-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: ngân sách 1 VPS và sao lưu PITR, tách CSDL Managed/R2+CDN, app không trạng thái sau LB và deploy cuốn chiếu/cron có fencing token, cache nhiều tầng/Read Replica/hàng đợi Outbox, và phân mảnh/đa vùng/kiến trúc Cell.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Chapter 2 Quiz</span>
<h2>Verify your Chapter 2 instincts: scaling cleanly from one VPS to a million users</h2>
<p class="lead">Eight scenario-based questions covering every stage of Chapter 2 — from single-VPS RAM/SSD budgets, off-host builds, and immutable PITR backups to Managed DB TCO and RTT&times;N+1, R2 + CDN cache-busting defense, N+1 stateless clusters with PgBouncer, zero-downtime rolling deploys, fenced single-runner cron, multi-tier cache miss amplification, LSN-watermark read replicas, priority queues + Transactional Outbox, 5-gate sharding checks, Geo-Pinned multi-region, and Cell-Based Architecture. You have 12 minutes; reason from the numbers and failure modes rather than buzzwords.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">2.1 Stage 1: One VPS</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">2.2 Stage 2: Split DB, CDN &amp; Build</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">2.3 Stage 3: Stateless Apps &amp; LB</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4 Stage 4: Cache, Replicas &amp; Queues</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5 Stage 5: Sharding, Multi-Region &amp; Cells</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">2.6 Lab 2 &amp; Milestone 2</a>). If you miss a question, read the full explanation carefully — every trap reflects a real scaling mistake before you move on to choosing building blocks by trade-off in <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Chapter 3</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can audit a Stage 1 single VPS (RAM/SSD headroom, off-VPS image builds to prevent OOM Exit 137 and <code>ENOSPC</code>, container memory limits, and log rotation) and explain why streaming replication NEVER replaces off-host encrypted backups with WAL/PITR and immutable storage locks.</li>
  <li>I can decide between self-hosted and Managed PostgreSQL using engineer-hour TCO (not just raw server bills), diagnose cross-region <code>RTT &times; N+1</code> latency explosions after splitting the DB, and defend public media using R2 (<code>$0</code> egress), SHA-256 content-addressed <code>immutable</code> keys, and query-string normalization.</li>
  <li>I can size a stateless app tier for <strong>N+1 redundancy</strong>, account for <code>maxSurge</code> in PostgreSQL's <code>max_connections</code> budget (adding PgBouncer before overflow), pick Least-Connections or Power-of-Two-Choices (P2C) over IP Hash under shared NAT IPs, keep sessions out of app RAM (on <code>noeviction</code> Redis), and move uploads straight to R2/S3 via presigned URLs.</li>
  <li>I can design a zero-downtime rolling deploy (flipping <code>/ready &rarr; 503</code> and sleeping <code>preStop &gt; healthInterval &times; unhealthyThreshold</code> before <code>server.close()</code>, with <code>server.keepAliveTimeout</code> above the LB idle timeout) and run cron safely once across replicas using an atomic lease + monotonically increasing <code>fencing_token</code> + <code>UNIQUE(job_name, run_window)</code>.</li>
  <li>I can calculate <strong>miss-rate amplification</strong> (<code>98% &rarr; 90%</code> hit rate multiplies DB load 5&times;), explain why Read Replicas hit a write-amplification wall on write-heavy workloads, route Read-Your-Writes cleanly via LSN watermarks instead of LB sticky sessions, eliminate Head-of-Line blocking with priority queues + <code>429</code> backpressure, and replace naive dual-write with the Transactional Outbox pattern.</li>
  <li>I can run the 5-Gate check before sharding (preferring monthly table partitioning + R2 archival first), explain why <code>hash(k) % N</code> moves ~80% of keys on 4&rarr;5 scaling versus ~20% for Logical Buckets/Consistent Hashing, isolate hot shards, choose Geo-Pinned Home-Region over async LWW for money/seats, and spot "Fake Cells" that leak a 100% blast radius.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five scaling reflexes that cost the most points in Chapter 2.</strong> First, assuming a streaming Read Replica replaces backups (it replays accidental <code>DELETE</code>/<code>DROP</code> in milliseconds) or assuming adding more Read Replicas scales a 45%-write workload. Second, comparing Managed DB vs VPS #2 by raw invoice alone while ignoring engineer ops hours, or blaming DB CPU when cross-region <code>RTT &times; N+1</code> is the real culprit. Third, calling <code>server.close()</code> immediately on <code>SIGTERM</code> (dropping 502s throughout the LB health-check window) or trusting a bare Redis <code>SET NX EX</code> lock without a <code>fencing_token</code> and idempotency key. Fourth, thinking a cache hit-rate drop from 98% to 90% only adds 8% DB load (it multiplies DB load 5&times;!), or trying to fix Read-Your-Writes with Load Balancer sticky sessions. Fifth, sharding prematurely with <code>hash(k) % N</code>, using async Active-Active LWW on seats or wallets, or building "Fake Cells" that still share one Redis cluster or synchronous Control Plane.</p></div>

<h3>Chapter 2 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">2.1 · Stage 1</span><span class="lz-t">One VPS &amp; Step-0 Backup</span><span class="lz-d">Harden one 6 GB VPS (build off-host, cap RAM/logs), map SPOFs against SLO error budgets, and prove immutable off-host backup + WAL/PITR with restore drills.</span></div>
  <div class="lz-step"><span class="lz-k">2.2 · Stage 2</span><span class="lz-t">Split DB, R2+CDN &amp; Build</span><span class="lz-d">Pick Managed vs self-hosted DB via TCO, co-locate App &amp; DB to prevent <code>RTT &times; N+1</code>, offload media to R2 + SHA-256 immutable CDN keys, and gate deploys before pushing images.</span></div>
  <div class="lz-step"><span class="lz-k">2.3 · Stage 3</span><span class="lz-t">Stateless Apps, LB &amp; Cron</span><span class="lz-d">Size N+1 nodes + PgBouncer (counting <code>maxSurge</code>), route with Least-Conn/P2C, externalize sessions &amp; presigned uploads, drain with <code>preStop</code>, and guard cron via fencing tokens.</span></div>
  <div class="lz-step"><span class="lz-k">2.4 · Stage 4</span><span class="lz-t">Cache, Replicas &amp; Queues</span><span class="lz-d">Stack L0/L1/L2 caches respecting miss amplification, protect Read-Your-Writes via LSN watermarks, split priority queue lanes + backpressure, and enforce Transactional Outbox.</span></div>
  <div class="lz-step"><span class="lz-k">2.5 · Stage 5</span><span class="lz-t">Shards, Regions &amp; Cells</span><span class="lz-d">Clear 5 gates before sharding, rebalance with Logical Buckets/vnodes, salt hot shards, pick Geo-Pinned over async LWW, and isolate blast radius with true Cells.</span></div>
  <div class="lz-step"><span class="lz-k">2.6 &rarr; 3.1</span><span class="lz-t">Lab 2, Milestone 2 &amp; Ch. 3</span><span class="lz-d">Pass all 5 StudySpot gates and tag <code>milestone-2</code>, complete this 8-question quiz, then enter Chapter 3 to compare databases, caches, queues, storage, and IDs by trade-off.</span></div>
</div>

<h3>Review references</h3>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative guide to WAL archiving, PITR backups, streaming replication, table partitioning, and connection limits.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Zero-egress object storage, custom CDN domains, presigned uploads, and Bucket Lock immutability rules.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Memory eviction policies (<code>allkeys-lru</code> vs <code>noeviction</code>), AOF durability, caching patterns, and hash-slot clustering.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Production engineering deep dives on load balancing, health checks, shuffle sharding, and multi-region resilience.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper: Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Official reference on thin cell routers, independent data planes, wave rollouts, and avoiding shared-fate fake cells.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra Chương 2</span>
<h2>Kiểm tra phản xạ Chương 2: nâng hệ thống gọn ghẽ từ một VPS lên một triệu người dùng</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến phủ trọn 5 giai đoạn của Chương 2 — từ ngân sách RAM/SSD một VPS, build ảnh ngoài máy chủ và sao lưu PITR (phục hồi theo thời điểm) bất biến, tới TCO (tổng chi phí sở hữu) Managed DB và cú nổ độ trễ RTT&times;N+1, phòng thủ phá cache R2 + CDN, cụm app không trạng thái (stateless) chuẩn N+1 có PgBouncer, deploy cuốn chiếu không rơi request, cron một nơi kèm thẻ rào chắn (fencing token), khuếch đại tỉ lệ trượt cache, bản sao đọc (Read Replica) theo mốc LSN, hàng đợi ưu tiên + Transactional Outbox, thang kiểm 5 cửa trước khi phân mảnh (sharding), đa vùng Geo-Pinned và Kiến trúc Cell (Cell-Based Architecture). Bạn có 12 phút; hãy suy luận bằng con số và cơ chế hỏng thay vì chọn theo từ khoá thời thượng.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo mạch bài của Chương 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">2.1 Giai đoạn 1: Một VPS</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">2.2 Giai đoạn 2: Tách CSDL, CDN &amp; Build</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">2.3 Giai đoạn 3: App không trạng thái &amp; LB</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4 Giai đoạn 4: Cache, Replica &amp; Hàng đợi</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5 Giai đoạn 5: Sharding, Đa vùng &amp; Cell</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">2.6 Lab 2 &amp; Mốc dự án 2</a>). Nếu sai câu nào, hãy đọc kỹ phần giải thích — mỗi cái bẫy đều là lỗi thật hay gặp khi mở rộng hệ thống trước khi bước sang chọn từng khối xây dựng theo đánh đổi ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Chương 3</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi kiểm toán được Giai đoạn 1 trên một VPS (biên RAM/SSD, build ảnh ngoài VPS để chặn OOM Exit 137 và lỗi đầy đĩa <code>ENOSPC</code>, đặt <code>mem_limit</code> + xoay vòng log) và giải thích được vì sao nhân bản trực tuyến (streaming replication) KHÔNG BAO GIỜ thay thế sao lưu mã hoá ngoài máy kèm WAL/PITR và kho lưu trữ bất biến.</li>
  <li>Tôi chọn được giữa tự vận hành và Managed PostgreSQL bằng TCO có tính giờ công kỹ sư (không chỉ nhìn hoá đơn máy trần), bắt bệnh cú nổ độ trễ <code>RTT &times; N+1</code> khi tách CSDL lệch vùng, và bảo vệ media công khai bằng R2 (<code>$0</code> băng thông ra — egress), khoá bất biến SHA-256 <code>immutable</code> cùng luật cắt query string lạ.</li>
  <li>Tôi tính được cỡ cụm app không trạng thái theo quy tắc <strong>dự phòng N+1</strong>, cộng cả độ dôi <code>maxSurge</code> lúc deploy vào ngân sách <code>max_connections</code> của PostgreSQL (chèn PgBouncer trước khi tràn), chọn Least-Connections hay Power-of-Two-Choices (P2C) thay IP Hash khi nhiều người chung IP NAT, đẩy phiên ra khỏi RAM app (trên Redis <code>noeviction</code>), và upload thẳng lên R2/S3 qua URL ký sẵn (presigned URL).</li>
  <li>Tôi thiết kế được deploy cuốn chiếu (rolling deploy) 0 request rơi (lật <code>/ready &rarr; 503</code> và chờ <code>preStop &gt; healthInterval &times; unhealthyThreshold</code> trước khi gọi <code>server.close()</code>, nâng <code>server.keepAliveTimeout</code> cao hơn idle timeout của LB) và cho cron chạy đúng một nơi bằng khoá thuê nguyên tử (atomic lease) + <code>fencing_token</code> tăng đơn điệu + <code>UNIQUE(job_name, run_window)</code>.</li>
  <li>Tôi tính đúng <strong>khuếch đại tỉ lệ trượt cache</strong> (hit rate tụt <code>98% &rarr; 90%</code> làm tải DB nhân 5&times;), giải thích được vì sao Read Replica chạm tường khuếch đại ghi khi tải nhiều ghi, giữ Đọc-sau-ghi (Read-Your-Writes — RYW) bằng mốc LSN watermark thay cho Sticky Session của LB, diệt Chặn đầu hàng (Head-of-Line blocking) bằng làn hàng đợi ưu tiên + áp suất ngược <code>429</code>, và thay ghi kép ngây thơ (dual-write) bằng Transactional Outbox.</li>
  <li>Tôi đi đủ Thang kiểm 5 cửa trước khi sharding (ưu tiên phân vùng bảng theo tháng + đẩy kho lạnh R2 trước), giải thích vì sao <code>hash(k) % N</code> làm di chuyển ~80% khoá khi lên 4&rarr;5 mảnh so với ~20% của Logical Buckets/Consistent Hashing, xử lý mảnh nóng (hot shard), chọn Geo-Pinned Home-Region thay vì đa chủ LWW cho tiền/ghế, và vạch trần "Cell giả" vẫn còn vùng ảnh hưởng (blast radius) 100%.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ mở rộng hệ thống gây mất điểm nhiều nhất ở Chương 2.</strong> Thứ nhất, tưởng rằng có Read Replica là khỏi cần sao lưu (replica phát lại lệnh <code>DELETE</code>/<code>DROP</code> nhầm trong vài mili-giây) hoặc tưởng gắn thêm Read Replica sẽ gánh được tải có 45% lệnh ghi. Thứ hai, so Managed DB với tự cài trên VPS #2 chỉ bằng tiền thuê máy mà bỏ quên giờ công kỹ sư, hoặc đổ lỗi CPU DB khi thủ phạm là <code>RTT &times; N+1</code> do đặt lệch vùng. Thứ ba, gọi ngay <code>server.close()</code> khi nhận <code>SIGTERM</code> (rơi hàng trăm lỗi 502 suốt cửa sổ phát hiện của LB) hoặc tin lệnh Redis <code>SET NX EX</code> trần là đủ mà quên <code>fencing_token</code> và ràng buộc idempotency. Thứ tư, tưởng tỉ lệ trúng cache tụt 98% &rarr; 90% chỉ tăng 8% tải DB (thật ra nhân 5&times;!), hoặc bật Sticky Session của Load Balancer để chữa lỗi Đọc-sau-ghi. Thứ năm, sharding quá sớm bằng <code>hash(k) % N</code>, dùng Active-Active LWW bất đồng bộ cho vé/ví, hoặc dựng "Cell giả" vẫn dùng chung một cụm Redis hay gọi đồng bộ Control Plane.</p></div>

<h3>Ôn nhanh mạch Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">2.1 · GĐ 1</span><span class="lz-t">Một VPS &amp; Sao lưu Bước 0</span><span class="lz-d">Gia cố một VPS 6 GB (build ngoài máy, giới hạn RAM/log), lập bản đồ SPOF theo ngân sách lỗi SLO, và kiểm chứng sao lưu ngoài máy bất biến + WAL/PITR bằng diễn tập phục hồi.</span></div>
  <div class="lz-step"><span class="lz-k">2.2 · GĐ 2</span><span class="lz-t">Tách DB, R2+CDN &amp; Build</span><span class="lz-d">Chọn Managed hay tự cài DB bằng TCO, đặt App &amp; DB cùng vùng để tránh <code>RTT &times; N+1</code>, đẩy media sang R2 + khoá SHA-256 bất biến, và chặn ảnh lỗi trước khi đẩy lên registry.</span></div>
  <div class="lz-step"><span class="lz-k">2.3 · GĐ 3</span><span class="lz-t">App Stateless, LB &amp; Cron</span><span class="lz-d">Tính N+1 máy + PgBouncer (có <code>maxSurge</code>), chia tải bằng Least-Conn/P2C, tách phiên &amp; presigned upload, rút cạn bằng <code>preStop</code>, và khoá cron bằng fencing token.</span></div>
  <div class="lz-step"><span class="lz-k">2.4 · GĐ 4</span><span class="lz-t">Cache, Replica &amp; Hàng đợi</span><span class="lz-d">Xếp tầng L0/L1/L2 theo toán khuếch đại miss rate, bảo vệ RYW bằng LSN watermark, tách làn hàng đợi ưu tiên + backpressure, và đảm bảo Transactional Outbox.</span></div>
  <div class="lz-step"><span class="lz-k">2.5 · GĐ 5</span><span class="lz-t">Shard, Đa vùng &amp; Cell</span><span class="lz-d">Đi hết 5 cửa trước khi shard, chia lại mảnh bằng Logical Buckets/vnodes, xử lý hot shard, chọn Geo-Pinned thay vì LWW bất đồng bộ, và khoanh vùng ảnh hưởng bằng Cell thật.</span></div>
  <div class="lz-step"><span class="lz-k">2.6 &rarr; 3.1</span><span class="lz-t">Lab 2, Mốc 2 &amp; Chương 3</span><span class="lz-d">Vượt trọn 5 cửa StudySpot và gắn nhãn <code>milestone-2</code>, hoàn thành bài kiểm tra 8 câu này, rồi bước sang Chương 3 chọn CSDL, cache, hàng đợi, lưu trữ và ID theo đánh đổi.</span></div>
</div>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn chuẩn về lưu trữ WAL, sao lưu PITR, nhân bản trực tuyến (streaming replication), phân vùng bảng và giới hạn kết nối.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Lưu trữ đối tượng miễn phí băng thông ra (zero egress), tên miền CDN riêng, presigned upload và khoá bất biến Bucket Lock.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Chính sách đẩy khoá bộ nhớ (<code>allkeys-lru</code> so với <code>noeviction</code>), độ bền AOF, khuôn mẫu cache và phân cụm 16.384 hash slot.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật thực chiến về cân bằng tải, kiểm tra sức khoẻ, shuffle sharding và vận hành đa vùng chịu lỗi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper: Kiến trúc Cell giới hạn vùng ảnh hưởng</span><span class="lc-sub">Tài liệu gốc về Thin Cell Router, mặt phẳng dữ liệu độc lập, triển khai theo sóng (wave rollout) và cách tránh "Cell giả".</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A small team runs Next.js, Express, PostgreSQL, and Redis via Docker Compose on one 6 GB (6,144 MB) RAM / 40 GB SSD VPS (5,400 MB steady RAM, 22.1 GB steady disk). Running 'docker compose up --build' directly on the VPS spikes RAM by +2,200 MB (7,600 MB > 6,144 MB) causing OOM Exited (137), while 7.6 GB of build cache plus 8.5 GB of unrotated logs drop free SSD space to 1.8 GB (ENOSPC). A teammate proposes: 'Add a PostgreSQL streaming read replica on VPS #2 so we no longer need backups, keep nightly pg_dump files in /var/backups on VPS #1, and add a 4 GB swap file so we can keep building on VPS #1.' Which fix addresses EVERY flaw accurately?|||Một nhóm nhỏ chạy Next.js, Express, PostgreSQL và Redis bằng Docker Compose trên một VPS 6 GB (6.144 MB) RAM / 40 GB SSD (ổn định 5.400 MB RAM và 22,1 GB đĩa). Chạy 'docker compose up --build' ngay trên VPS làm RAM vọt thêm +2.200 MB (7.600 MB > 6.144 MB) gây OOM Exited (137), còn 7,6 GB cache build cộng 8,5 GB log chưa xoay vòng kéo đĩa trống tụt còn 1,8 GB (ENOSPC). Đồng đội đề xuất: 'Dựng thêm một bản sao đọc (streaming read replica) PostgreSQL ở VPS #2 để khỏi cần sao lưu, cất tệp pg_dump hằng đêm ở /var/backups trên VPS #1, và tạo thêm 4 GB swap để vẫn build ngay trên VPS #1.' Cách xử lý nào sửa đúng TOÀN BỘ lỗ hổng?",
            "options": [
              "Migrate immediately to Kubernetes with 6 microservices across 3 cloud regions because a single 4 vCPU / 6 GB VPS cannot safely handle more than ~500 DAU, and store encrypted pg_dump files inside the Docker container layer on VPS #1 so they travel automatically with every container restart.|||Chuyển ngay sang Kubernetes với 6 microservice trải rộng 3 vùng cloud vì một VPS 4 vCPU / 6 GB không chịu nổi quá ~500 DAU, đồng thời cất tệp pg_dump mã hoá ngay trong lớp container Docker trên VPS #1 để nó tự đi theo mỗi lần khởi động lại container.",
              "Build images off-VPS (home machine/CI), pull+swap with mem_limit + log rotation + pre-push boot gate; never use a replica as backup (it replays accidental DELETE/DROP in ms) — push encrypted off-host base backups + WAL (PITR) to an immutable store (R2 Bucket Lock / S3 Object Lock) with restore drills.|||Build ảnh ngoài VPS (máy nhà/CI), kéo về tráo kèm mem_limit + xoay log + chốt kiểm trước khi đẩy; không coi replica là sao lưu (nó phát lại DELETE/DROP nhầm trong vài ms) — đẩy sao lưu nền mã hoá + WAL (PITR) ra kho bất biến ngoài máy (R2 Bucket Lock / S3 Object Lock) kèm diễn tập phục hồi.",
              "Keep building on VPS #1 once the 4 GB swap file absorbs the +2,200 MB RAM spike, rely on the streaming read replica on VPS #2 to roll back accidental DELETE statements cleanly with zero data loss, and store nightly pg_dump tarballs in /var/backups on VPS #1 for fast local restores.|||Cứ tiếp tục build trên VPS #1 sau khi tạo 4 GB swap để hấp thụ cú vọt +2.200 MB RAM, dùng streaming read replica trên VPS #2 để hoàn tác sạch lệnh DELETE nhầm với 0 mất mát dữ liệu, và lưu tệp pg_dump hằng đêm ngay tại /var/backups trên VPS #1 cho phục hồi nhanh tại chỗ.",
              "Run 'tar -czf' directly against /var/lib/postgresql/data while PostgreSQL serves live traffic, upload the archive to R2 using an admin token stored in VPS #1's .env file, and publish PostgreSQL 'ports: 5432:5432' in Docker Compose relying on ufw firewall rules to block external scanners.|||Chạy 'tar -czf' thẳng vào thư mục /var/lib/postgresql/data khi PostgreSQL đang phục vụ lưu lượng thật, đẩy lên R2 bằng token quản trị lưu trong tệp .env của VPS #1, và mở 'ports: 5432:5432' trong Docker Compose rồi trông cậy vào tường lửa ufw để chặn máy quét bên ngoài."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 2.1 (and cuongthai.com's real on-VPS OOM 137 incident plus its 18/08/2026 1.8 GB ENOSPC incident) proved that separating the Build Plane from the Runtime Plane eliminates both the +2,200 MB RAM build spike and the 7.6 GB build cache on the DB disk (pairing it with mem_limit, log rotation, and a pre-push boot check). Even more critical, streaming replication protects hardware availability (HA), NOT human error — an accidental DELETE without WHERE replicates in milliseconds to VPS #2. Only off-host encrypted base backups + continuous WAL (PITR) protected against deletion/overwrite (R2 Bucket Lock / S3 Object Lock) and verified by regular restore drills protect against data loss (a lesson underscored by GitLab's 01/2017 postmortem, where multiple untested backups proved unusable when needed). The most tempting wrong option is C: swap thrashes the shared SSD without fixing the 7.6 GB build cache (ENOSPC), same-disk /var/backups dies with the VPS or ransomware, and a replica cannot undo accidental DELETEs. (Note also that in D, live tar creates torn pages, admin tokens on the VPS let ransomware wipe backups, and Docker's iptables rules bypass ufw!).|||B đúng: Bài 2.1 (cùng sự cố thật OOM 137 khi build trên VPS và sự cố đĩa tụt 1,8 GB ngày 18/08/2026 trên cuongthai.com) chứng minh tách Tầng Build khỏi Tầng Chạy loại bỏ đồng thời cú vọt +2.200 MB RAM lúc build và 7,6 GB cache build nằm chung đĩa DB (kèm mem_limit, xoay vòng log và chốt kiểm khởi động trước khi đẩy). Quan trọng hơn nữa, streaming replication chỉ bảo vệ tính sẵn sàng phần cứng (HA), KHÔNG bảo vệ lỗi con người — một lệnh DELETE quên WHERE được nhân bản sang VPS #2 chỉ trong vài mili-giây. Chỉ sao lưu nền mã hoá ngoài máy + lưu trữ WAL liên tục (PITR) có khoá chống xoá/ghi đè (R2 Bucket Lock / S3 Object Lock) và diễn tập phục hồi định kỳ mới bảo vệ dữ liệu (bài học về sao lưu chưa từng được kiểm chứng bằng diễn tập phục hồi, như postmortem GitLab 01/2017 khi các bản sao lưu không dùng được lúc sự cố). Phương án dễ chọn nhầm nhất là C: swap làm nghẽn ổ SSD chung mà không xoá được 7,6 GB cache build (vẫn ENOSPC), /var/backups trên cùng đĩa chết chung khi hỏng đĩa/ransomware, còn replica không hoàn tác được lệnh DELETE nhầm. (Ở D, chạy tar sống tạo trang dữ liệu rách, token quản trị trên VPS để ransomware xoá sạch backup, và Docker ports tự lách tường lửa ufw!)."
          },
          {
            "question": "A startup (engineer ops cost = $40/hour) splits PostgreSQL off its Singapore App VPS onto a Managed PostgreSQL Multi-AZ instance ($138/mo + 1 hr ops vs $31/mo + 5 hrs ops for self-hosted VPS #2), but accidentally provisions the DB in Tokyo (70 ms network RTT from Singapore). Instantly, GET /api/rooms — which hides an N+1 loop running 26 sequential SQL queries instead of 2 — jumps from 49.5 ms to ~1,863 ms! Meanwhile, on their 1,000 GB/mo public media bucket, a bot floods media.app.com/slide.webp?cb=<random> (80% cache-busting), multiplying their S3 egress bill over 9x. Which action fixes BOTH problems and makes the right DB cost call?|||Một startup (giờ công kỹ sư vận hành = $40/giờ) tách PostgreSQL khỏi App VPS đặt ở Singapore sang Managed PostgreSQL Multi-AZ ($138/tháng + 1 giờ vận hành so với $31/tháng + 5 giờ vận hành nếu tự cài trên VPS #2), nhưng chọn nhầm vùng Tokyo (độ trễ khứ hồi mạng RTT 70 ms từ Singapore). Lập tức, GET /api/rooms — vốn ẩn lỗi N+1 chạy 26 câu SQL tuần tự thay vì 2 câu — vọt từ 49,5 ms lên ~1.863 ms! Cùng lúc đó, trên kho media công khai 1.000 GB/tháng, một bot xả request dạng media.app.com/slide.webp?cb=<ngẫu-nhiên> (80% phá cache), làm hoá đơn egress S3 tăng hơn 9 lần. Hành động nào sửa đúng CẢ HAI sự cố và chốt đúng quyết định chi phí DB?",
            "options": [
              "Upgrade the Tokyo Managed DB to 4x more vCPUs and NVMe storage so GET /api/rooms drops back from 1,863 ms to ~50 ms, and enable Cloudflare 'Cache Everything' across the main app domain so ?cb=<random> requests stop hitting S3.|||Nâng gói Managed DB ở Tokyo lên gấp 4 lần vCPU và ổ NVMe để kéo GET /api/rooms từ 1.863 ms về ~50 ms, đồng thời bật luật 'Cache Everything' của Cloudflare lên toàn bộ tên miền chính để request ?cb=<ngẫu-nhiên> không chạm tới S3 nữa.",
              "Move back to self-hosted PostgreSQL on VPS #2 because its $31/mo invoice is $107 cheaper than $138/mo regardless of engineer ops hours, and lower CDN TTL on S3 media from 1 year to 60 seconds with fixed filenames to curb bot traffic.|||Quay về tự cài PostgreSQL trên VPS #2 vì hoá đơn $31/tháng rẻ hơn $107 so với $138/tháng bất kể giờ công kỹ sư, đồng thời hạ TTL của CDN trên kho S3 từ 1 năm xuống 60 giây kèm tên tệp cố định để chặn lưu lượng phá cache của bot.",
              "Leave PostgreSQL in Tokyo with the N+1 loop untouched because Prisma automatically merges 26 sequential await queries into one TCP round trip over TLS, and strip all query strings on /api/* routes while keeping S3 media behind fixed URLs.|||Cứ để nguyên PostgreSQL ở Tokyo và giữ vòng lặp N+1 vì Prisma tự động gộp 26 lệnh await tuần tự thành đúng 1 vòng mạng TCP qua TLS, rồi cắt sạch mọi query string trên các tuyến /api/* trong khi vẫn giữ media trên S3 bằng URL cố định.",
              "Keep Managed Multi-AZ (TCO $178 beats $231 at $40/h), co-locate DB in Singapore + fix N+1 (26 -> 2 SQL + PgBouncer); put public media on R2 ($0 egress) with cookie-free CDN, SHA-256 immutable keys + query stripping, keeping private/no-store on auth APIs.|||Giữ Managed Multi-AZ (TCO $178 thắng $231 ở $40/h), dời DB về Singapore + sửa N+1 (26 -> 2 SQL + PgBouncer); chuyển media công khai sang R2 ($0 egress) qua CDN không cookie, khoá SHA-256 immutable + cắt query lạ, giữ private/no-store cho API đăng nhập."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: at $40/h, Managed Multi-AZ TCO is $138 + 1 x $40 = $178/mo versus Self-hosted VPS #2 TCO of $31 + 5 x $40 = $231/mo (saving $53/mo plus ~1-2 min automatic failover). In Demo 1 of Lesson 2.2, 26 sequential SQL queries across SG <-> Tokyo (70 ms RTT) burn 26 x 70 = 1,820 ms in pure network travel time alone (~1,863 ms total) — co-locating App & DB in Singapore AND fixing N+1 (26 -> 2 queries) with PgBouncer solves it cleanly. On media (Demo 2 of Lesson 2.2), R2 ($0 egress) + a cookie-free subdomain + SHA-256 content-addressed immutable keys + CDN rule ignoring unknown query strings kills cache-busting bills while keeping private authenticated APIs uncached (Cache-Control: private, no-store). The most tempting wrong option is A: 4x more DB CPU cannot beat the speed of light across 26 x 70 ms round trips, and enabling 'Cache Everything' on the main app domain causes Web Cache Deception / leaks logged-in users' private responses!|||D đúng: ở mức $40/h, TCO Managed Multi-AZ là $138 + 1 x $40 = $178/tháng so với tự cài VPS #2 là $31 + 5 x $40 = $231/tháng (tiết kiệm $53/tháng lại có tự động failover ~1-2 phút). Ở Demo 1 Bài 2.2, 26 câu SQL tuần tự qua SG <-> Tokyo (70 ms RTT) đốt riêng 26 x 70 = 1.820 ms chỉ để đi lại trên cáp mạng (tổng ~1.863 ms) — đặt App & DB chung vùng Singapore VÀ sửa lỗi N+1 (26 -> 2 câu) kèm PgBouncer mới trị tận gốc. Ở tầng media (Demo 2 Bài 2.2), R2 ($0 egress) + tên miền phụ không cookie + khoá băm nội dung SHA-256 immutable + luật CDN bỏ qua query string lạ triệt tiêu đòn phá cache đốt ví mà vẫn giữ an toàn API đăng nhập (Cache-Control: private, no-store). Phương án dễ chọn nhầm nhất là A: tăng 4x CPU DB không thắng nổi tốc độ ánh sáng qua 26 x 70 ms khứ hồi, còn bật 'Cache Everything' trên tên miền chính gây rò rỉ dữ liệu riêng tư của người đang đăng nhập!"
          },
          {
            "question": "Your Stage 3 stateless Express cluster targets 360 req/s peak; each app server safely handles 140 req/s with a Prisma pool of 15 connections (PostgreSQL max_connections = 100, with 15 reserved for admin/replication -> 85 usable). Suppose 35% of students share one campus NAT IP and one app node occasionally runs 3x slower. A teammate proposes: 'Run N = 3 nodes (3 x 140 = 420 >= 360), turn on IP Hash sticky sessions on the LB so sessions stay in Node RAM and uploads stay on local disk, and later scale to N = 6 direct connections to PostgreSQL.' Which review catches EVERY flaw?|||Cụm Express không trạng thái (Giai đoạn 3) cần chịu đỉnh 360 req/s; mỗi máy chủ app gánh an toàn 140 req/s với pool Prisma 15 kết nối (PostgreSQL có max_connections = 100, chừa 15 cho quản trị/nhân bản -> còn 85 suất dùng được). Giả sử 35% sinh viên dùng chung 1 IP NAT của trường và có lúc 1 máy app chậm hơn 3 lần. Đồng đội đề xuất: 'Chạy N = 3 máy (3 x 140 = 420 >= 360), bật IP Hash sticky session trên LB để giữ phiên trong RAM Node và lưu tệp upload lên đĩa cục bộ, sau này đông hơn thì nâng lên N = 6 nối thẳng PostgreSQL.' Nhận xét nào bắt đúng TOÀN BỘ lỗi?",
            "options": [
              "N = 3 fails N+1 (280 < 360 -> need N = 4); 6 live nodes (or N = 5 + maxSurge 1) need 90 > 85 slots (add PgBouncer); IP Hash piles 35% NAT onto 1 node — use Least-Conn/P2C, external noeviction Redis/Hybrid JWT sessions, and presigned R2 uploads.|||N = 3 trượt N+1 (280 < 360 -> cần N = 4); 6 máy sống cùng lúc (hoặc N = 5 + maxSurge 1) tốn 90 > 85 suất (cần PgBouncer); IP Hash dồn 35% NAT vào 1 máy — dùng Least-Conn/P2C, phiên Redis noeviction/Lai JWT, và upload presigned thẳng R2.",
              "N = 3 passes N+1 cleanly since 420 > 360, so keep N = 3, switch IP Hash to plain Round-Robin (which keeps p99 flat even when one node is 3x slower), and proxy all 25 MB uploads through Express into R2 so local app disks stay empty.|||N = 3 đạt gọn chuẩn N+1 vì 420 > 360, nên giữ N = 3, đổi IP Hash sang Round-Robin thuần (giữ p99 phẳng ngay cả khi một máy chậm gấp 3 lần), và nhận toàn bộ tệp 25 MB qua Express rồi đẩy trung chuyển sang R2 để đĩa cục bộ luôn trống.",
              "Run N = 4 with IP Hash sticky sessions enabled, place login sessions inside the same Redis cache instance using maxmemory-policy allkeys-lru so idle logins clean up automatically, and sync ./uploads across all 4 servers with periodic rsync jobs.|||Chạy N = 4 kèm IP Hash sticky session, đặt phiên đăng nhập chung trong máy chủ Redis cache dùng chính sách maxmemory-policy allkeys-lru để phiên cũ tự dọn gọn, và đồng bộ thư mục ./uploads giữa cả 4 máy bằng các tác vụ rsync định kỳ.",
              "Scale straight to N = 6 directly into PostgreSQL without PgBouncer by raising each app's Prisma connection_limit from 15 to 25 for extra headroom, and switch to 30-day pure stateless JWTs so stolen accounts can be revoked instantly with zero Redis lookups.|||Mở thẳng lên N = 6 nối trực tiếp PostgreSQL không cần PgBouncer bằng cách nâng connection_limit mỗi app từ 15 lên 25 cho rộng chỗ, và chuyển sang JWT thuần không trạng thái hạn 30 ngày để thu hồi tức thì tài khoản bị lộ mà không tốn tra Redis."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 2.3 Demo 1 showed (1) N+1 requires (N - 1) x 140 >= 360, so N = 3 fails (280 < 360) and N = 4 is the minimum (420 >= 360); (2) at 6 simultaneous app instances (whether N = 6 steady or N = 5 + maxSurge 1 during a rolling deploy), 6 x 15 = 90 exceeds 85 usable PostgreSQL slots, requiring PgBouncer transaction pooling; (3) IP Hash concentrates the 35% shared campus NAT IP onto a single server (51.3% traffic share and >13s p99 in Demo 1) — Least-Connections or Power-of-Two-Choices (P2C) avoids both NAT skew and slow-node pileups (~690 ms p99 vs ~30.9s for Round-Robin); (4) local RAM sessions and local-disk uploads break statelessness ((N-1)/N cross-node 404s) — move sessions to a dedicated noeviction Redis (or short Access JWT + Redis refresh) and send uploads straight to R2/S3 via presigned URLs. The most tempting wrong option is B: N = 3 fails N+1 during deploys/crashes, Round-Robin still feeds an equal 1/N share (33.3% at N = 3, or 25% at N = 4 in Demo 1) to a 3x slower node causing huge p99 queues, and proxying 25 MB uploads through Express clogs LB/app bandwidth and risks Cloudflare 524 timeouts.|||A đúng: Demo 1 Bài 2.3 chứng minh (1) dự phòng N+1 đòi (N - 1) x 140 >= 360 nên N = 3 trượt (280 < 360) và tối thiểu phải là N = 4 (420 >= 360); (2) khi có 6 bản sao chạy đồng thời (dù là N = 6 ổn định hay N = 5 + maxSurge 1 lúc deploy cuốn chiếu), 6 x 15 = 90 vượt quá 85 suất PostgreSQL nên bắt buộc đặt PgBouncer; (3) IP Hash gom cả 35% IP NAT trường học vào đúng 1 máy (51,3% tải và p99 >13 giây ở Demo 1) — Least-Connections hoặc Power-of-Two-Choices (P2C) tránh được cả lệch NAT lẫn máy chậm (~690 ms p99 so với ~30,9 giây của Round-Robin); (4) phiên trong RAM và tệp trên đĩa cục bộ phá vỡ tính không trạng thái (lỗi 404 chéo máy tỉ lệ (N-1)/N) — phải đưa phiên ra Redis noeviction riêng (hoặc JWT ngắn + refresh Redis) và upload thẳng R2/S3 qua presigned URL. Phương án dễ chọn nhầm nhất là B: N = 3 trượt N+1 khi deploy/sập 1 máy, Round-Robin vẫn chia đều 1/N lưu lượng (33,3% ở N = 3, hoặc 25% ở N = 4 trong Demo 1) vào máy chậm 3x làm hàng đợi p99 phình lớn, còn đẩy tệp 25 MB qua Express làm nghẽn băng thông LB/Node và dễ dính lỗi 524 Cloudflare."
          },
          {
            "question": "A 4-node stateless Express cluster sits behind an L7 Load Balancer (health check every 2s, unhealthy after 2 consecutive failures -> 4s detection window; LB idle keep-alive timeout = 60s). During every rolling deploy, hundreds of HTTP 502 errors occur because Express calls server.close() immediately on SIGTERM (and leaves Node's default 5s keepAliveTimeout). Meanwhile, the morning billing cron runs on all 4 app containers coordinated only by Redis 'SET lock 1 NX EX 5'; when app-1 hits a 7s GC pause mid-job, app-2 takes the lock and completes billing, then app-1 wakes up and overwrites the finalized records! What fixes BOTH failures?|||Một cụm 4 máy Express không trạng thái đứng sau L7 Load Balancer (kiểm tra sức khoẻ mỗi 2 giây, đánh dấu hỏng sau 2 lần trượt liên tiếp -> cửa sổ phát hiện 4 giây; idle keep-alive timeout của LB = 60 giây). Mỗi lần deploy cuốn chiếu đều phát sinh hàng trăm lỗi HTTP 502 vì Express gọi ngay server.close() khi nhận SIGTERM (và để mặc định keepAliveTimeout = 5 giây của Node). Cùng lúc đó, cron chốt hoá đơn buổi sáng chạy trên cả 4 container app và chỉ điều phối bằng lệnh Redis 'SET lock 1 NX EX 5'; khi app-1 bị dừng GC 7 giây giữa chừng, app-2 giành khoá chạy xong hoá đơn, rồi app-1 tỉnh dậy ghi đè lên dữ liệu đã chốt! Cách nào sửa dứt điểm CẢ HAI sự cố?",
            "options": [
              "Wire PostgreSQL SELECT 1 into /live (liveness) instead of /ready, keep calling server.close() immediately on SIGTERM to free RAM promptly, and rely on GitHub Actions 'concurrency:' plus a shared lock file to guarantee two billing runs never overlap.|||Gắn kiểm tra SELECT 1 PostgreSQL vào /live (liveness) thay vì /ready, giữ nguyên gọi server.close() ngay lúc nhận SIGTERM cho nhanh giải phóng RAM, và trông cậy vào 'concurrency:' của GitHub Actions kèm tệp khoá chung để không chạy trùng hoá đơn.",
              "Keep preStop at 0s and configure proxy_next_upstream on the LB to automatically retry every POST /api/payments request that hits a 502, while letting all 4 Express containers run node-cron inside a try/catch block with PostgreSQL auto-commit.|||Giữ preStop bằng 0 giây và bật proxy_next_upstream trên LB để tự động thử lại mọi lệnh POST /api/payments dính 502, đồng thời để cả 4 container Express chạy node-cron bọc trong khối try/catch dùng chế độ auto-commit của PostgreSQL.",
              "On SIGTERM, flip /ready -> 503 and wait preStop > 4s (e.g., 5s) before server.close() drains in-flight requests, plus set keepAliveTimeout = 65s (headersTimeout = 66s); decouple cron and pair an atomic lease + monotonic fencing_token checked by storage + UNIQUE(job_name, run_window).|||Khi SIGTERM, lật /ready -> 503 và chờ preStop > 4 giây (vd 5 giây) trước khi server.close() rút cạn request dở, đặt keepAliveTimeout = 65 giây (headersTimeout = 66 giây); tách cron và ghép atomic lease + fencing_token tăng đơn điệu kiểm tại kho đích + UNIQUE(job_name, run_window).",
              "Shorten preStop to 2s so deploys finish twice as fast and call process.exit(0) right after server.close(), lower Node's keepAliveTimeout to 1s so idle sockets close promptly, and extend Redis 'SET lock 1 NX EX' TTL from 5s to 60s so no GC pause outlives the lock.|||Đặt preStop còn 2 giây để deploy xong nhanh gấp đôi rồi gọi process.exit(0) ngay sau server.close(), hạ keepAliveTimeout của Node xuống 1 giây cho gọn socket rảnh, và tăng TTL của Redis 'SET lock 1 NX EX' từ 5 giây lên 60 giây để không cú dừng GC nào vượt quá khoá."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 2.3 Demo 2 & Demo 3 proved both mechanisms. First, LB health-check deregistration is asynchronous — during the 2s x 2 = 4s window, the LB still sends new requests to the old instance. Flipping /ready -> 503 and waiting preStop (5s > 4s) before server.close() dropped 508 failed requests to exactly 0; raising server.keepAliveTimeout to 65s (> LB's 60s, with headersTimeout = 66s) eliminates random 502s caused by Node closing an idle keep-alive socket right as the LB reuses it. Second, a bare TTL lock (SET NX EX) cannot prevent a GC-paused zombie worker from writing stale data after waking up (Kleppmann, DDIA 2017): the storage layer itself must atomically enforce a monotonically increasing fencing_token (WHERE last_fencing_token < :token) plus UNIQUE(job_name, run_window), while decoupling cron into an external scheduler or singleton worker. The most tempting wrong option is D: preStop = 2s is STILL shorter than the 4s LB window (bringing back 240 HTTP 502s in Demo 2 / Lab 2!), lowering keepAliveTimeout to 1s worsens keep-alive 502 races, and raising TTL to 60s only delays crash failover without ever eliminating zombie writes. (In A, cuongthai.com's 19-20/08/2026 release incident also proved GitHub Actions 'concurrency:' queues rather than blocking duplicate runs!).|||C đúng: Demo 2 và Demo 3 Bài 2.3 chứng minh rõ cả hai cơ chế. Thứ nhất, việc LB gỡ máy dừng diễn ra bất đồng bộ — suốt cửa sổ 2 giây x 2 = 4 giây, LB vẫn đẩy request mới vào máy cũ. Lật /ready -> 503 và chờ preStop (5 giây > 4 giây) trước khi gọi server.close() đã kéo 508 request rơi xuống đúng 0; nâng server.keepAliveTimeout lên 65 giây (> 60 giây của LB, headersTimeout = 66 giây) xoá lỗi 502 ngẫu nhiên khi Node tự đóng socket keep-alive rảnh đúng lúc LB vừa tái dùng. Thứ hai, khoá TTL trần (SET NX EX) không thể chặn máy bị đứng GC tỉnh dậy muộn ghi đè dữ liệu sạch (Kleppmann, DDIA 2017): chính kho lưu trữ đích phải kiểm nguyên tử thẻ rào chắn fencing_token tăng đơn điệu (WHERE last_fencing_token < :token) kết hợp UNIQUE(job_name, run_window), đồng thời tách cron ra bộ lập lịch ngoài hoặc worker đơn lẻ. Phương án dễ chọn nhầm nhất là D: preStop = 2 giây VẪN ngắn hơn cửa sổ 4 giây của LB (làm 240 lỗi 502 quay lại ngay ở Demo 2 / Lab 2!), hạ keepAliveTimeout còn 1 giây làm lỗi 502 nặng thêm, còn nâng TTL lên 60 giây chỉ làm chậm khôi phục khi máy sập mà không bao giờ loại bỏ được ghi đè zombie. (Ở A, sự cố phát hành 19-20/08/2026 của cuongthai.com cũng chứng minh 'concurrency:' của GitHub Actions chỉ xếp hàng chứ không chặn chạy trùng!)."
          },
          {
            "question": "A read-heavy catalog API handles 2,000 read req/s behind Redis at a 98% hit rate (40 req/s hitting PostgreSQL, whose safe ceiling is 400 req/s). A deploy changes cache key prefixes and drops hit rate to 90%; a junior claims 'DB load only grew by 8%, totally fine!' On a second service with 1 Primary + 3 Read Replicas, write share climbs from 10% to 45% and replica lag spikes to 1.2 seconds: users who edit their profile hit F5 and see stale data (Read-Your-Writes bug). A teammate proposes: 'Add 2 more Read Replicas to share the 45% writes, turn on Load Balancer Sticky Sessions to fix F5 stale reads, and route 100% of reads to Primary whenever lag exceeds 1s.' Which diagnosis is completely accurate?|||Một API danh mục nhiều đọc chịu 2.000 read req/s đứng sau Redis có tỉ lệ trúng (hit rate) 98% (40 req/s chạm xuống PostgreSQL có trần an toàn 400 req/s). Một bản deploy đổi tiền tố khoá cache làm hit rate tụt xuống 90%; một bạn junior bảo 'tải DB chỉ tăng thêm 8%, quá an toàn!' Ở dịch vụ thứ hai chạy 1 Primary + 3 Read Replica, tỉ lệ ghi tăng từ 10% lên 45% và độ trễ nhân bản (replica lag) vọt lên 1,2 giây: người dùng sửa hồ sơ rồi bấm F5 thấy dữ liệu cũ (lỗi Đọc-sau-ghi — RYW). Đồng đội đề xuất: 'Thêm 2 Read Replica nữa để gánh bớt 45% lệnh ghi, bật Sticky Session trên Load Balancer để chữa lỗi F5, và đẩy 100% lượt đọc về Primary mỗi khi lag vượt 1 giây.' Chẩn đoán nào chính xác hoàn toàn?",
            "options": [
              "Dropping hit rate from 98% to 90% adds only 8% DB load (40 -> 43.2 req/s), adding 2 more Read Replicas splits the 45% write workload evenly across 5 database nodes, and enabling Load Balancer Sticky Sessions guarantees Read-Your-Writes after F5 refreshes.|||Tụt hit rate từ 98% xuống 90% chỉ cộng thêm 8% tải DB (40 -> 43,2 req/s), thêm 2 Read Replica nữa sẽ chia đều 45% tải ghi ra 5 máy chủ CSDL, và bật Sticky Session trên Load Balancer đảm bảo Đọc-sau-ghi ngay sau khi bấm F5.",
              "98% -> 90% hit rate multiplies DB load 5x (40 -> 200 req/s; 0% = 50x collapse); more replicas cannot fix 45% writes (each replays 100% WAL); LB Sticky Sessions pin app nodes not Primary, and 100% failover stampedes — route recent writers via LSN watermark/Redis RYW.|||Hit rate 98% -> 90% nhân 5x tải DB (40 -> 200 req/s; 0% = 50x sập DB); thêm replica không cứu 45% ghi (mọi replica phát lại 100% WAL); Sticky Session chỉ ghim app chứ không Primary, còn dồn 100% đọc về Primary gây bão — định tuyến người vừa ghi qua LSN watermark/cờ RYW.",
              "Adding an uncoordinated L1 RAM cache inside each of the 4 Express nodes eliminates Read-Your-Writes staleness automatically across servers, and switching all 3 Read Replicas to Full Synchronous replication lifts the 45% write ceiling with zero latency overhead.|||Thêm bộ đệm L1 RAM không đồng bộ bên trong từng máy trong 4 máy Express sẽ tự động xoá sạch lỗi Đọc-sau-ghi xuyên nhiều máy chủ, còn chuyển cả 3 Read Replica sang nhân bản đồng bộ hoàn toàn (Full Synchronous) sẽ phá trần 45% ghi với độ trễ tăng bằng 0.",
              "Combine Redis Cache (allkeys-lru) and Redis Queue on one large instance so cache hit rate stays locked above 98%, and raise PostgreSQL recovery_min_apply_delay on all 3 replicas so they batch WAL replay faster during 45% write bursts.|||Gộp chung Redis Cache (allkeys-lru) và Redis Queue vào một máy lớn để giữ hit rate luôn trên 98%, đồng thời tăng tham số recovery_min_apply_delay của PostgreSQL trên cả 3 replica để chúng gom lô phát lại WAL nhanh hơn lúc cao điểm 45% ghi."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 2.4 Demo 1 & Demo 2 demonstrated all three traps with real numbers. First, DB traffic equals total reads x (1 - hit_rate): going from 98% (2% miss = 40 req/s) to 90% (10% miss = 200 req/s) multiplies DB load by 10%/2% = 5x (+400%), and a cold/dead cache (0% hit) multiplies load 50x (2,000 req/s), crashing the 400 req/s DB! Second, Read Replicas only scale reads — every replica must replay 100% of Primary's WAL writes (write amplification), so at 35-50% writes both Primary and replicas choke; you must batch/buffer writes or shard (Stage 5). Third, LB Sticky Sessions only pin a user to the same Express node, NOT to Primary DB; and failing 100% of public reads back to Primary causes a failover stampede. Routing only the writer's own reads via an LSN watermark (waiting briefly up to e.g. 150 ms or reading Primary if behind) achieved 0/305 RYW errors while still offloading 89.0% of reads to the replica in Demo 2. The most tempting wrong option is A: treating hit-rate drops linearly (+8%), thinking replicas split write load, and confusing LB Sticky Sessions with DB read routing are the three most common Stage 4 interview mistakes.|||B đúng: Demo 1 và Demo 2 Bài 2.4 chứng minh cả ba cái bẫy bằng số đo thật. Thứ nhất, tải xuống DB bằng tổng lượt đọc x (1 - hit_rate): tụt từ 98% (trượt 2% = 40 req/s) xuống 90% (trượt 10% = 200 req/s) nhân tải DB lên 10%/2% = 5 lần (+400%), còn mất trắng cache (0%) nhân 50 lần (2.000 req/s) đánh sập ngay DB trần 400 req/s! Thứ hai, Read Replica chỉ mở rộng tải đọc — mọi replica đều phải phát lại 100% WAL ghi từ Primary (khuếch đại ghi), nên ở mức 35-50% ghi cả Primary lẫn replica đều ngộp; phải gom lô ghi hoặc phân mảnh (Giai đoạn 5). Thứ ba, Sticky Session của LB chỉ ghim khách vào cùng một máy Express chứ KHÔNG ghim vào Primary DB; còn đẩy 100% lượt đọc công khai về Primary gây bão sập failover stampede. Định tuyến riêng lượt đọc của người vừa ghi bằng mốc LSN watermark (chờ tối đa vd 150 ms hoặc đọc Primary nếu replica trễ) đạt 0/305 lỗi RYW mà vẫn đẩy được 89,0% lượt đọc sang Replica ở Demo 2. Phương án dễ chọn nhầm nhất là A: tính tuyến tính +8% cho tỉ lệ trượt, tưởng replica chia đôi tải ghi, và nhầm Sticky Session của LB với định tuyến CSDL là ba lỗi hay gặp nhất ở Giai đoạn 4."
          },
          {
            "question": "During a 15-second flash spike (8 urgent OTP emails/s + 52 heavy PDF export jobs/s, while workers process ~15 bulk jobs/s), putting all jobs into ONE shared FIFO queue eliminates HTTP 504 timeouts on the API, but OTP delivery p99 balloons to ~39 seconds so users abandon login. Meanwhile, the checkout API commits an order in PostgreSQL and then calls 'queue.add(orderEvent)' inside a separate try/catch block (naive dual-write); across 5 container OOM crashes between those two lines, 5/50 paid orders never trigger fulfillment! Which architecture resolves BOTH failures?|||Trong cú sốc tải 15 giây (8 email OTP khẩn/giây + 52 tác vụ xuất PDF nặng/giây, trong khi worker xử lý ~15 tác vụ nặng/giây), dồn toàn bộ vào MỘT hàng đợi FIFO chung giúp API hết lỗi HTTP 504, nhưng độ trễ hoàn tất OTP p99 vọt lên ~39 giây khiến người dùng bỏ ngang đăng nhập. Cùng lúc đó, API thanh toán commit đơn hàng vào PostgreSQL rồi gọi 'queue.add(orderEvent)' ở khối try/catch riêng (ghi kép ngây thơ — naive dual-write); qua 5 lần container chết OOM đúng giữa hai dòng code đó, 5/50 đơn đã trả tiền không bao giờ kích hoạt giao hàng! Kiến trúc nào giải quyết triệt để CẢ HAI lỗi?",
            "options": [
              "Split priority lanes (fast OTP vs capped Bulk with 429 backpressure + DLQ on dedicated noeviction+AOF Redis) to kill Head-of-Line blocking, and use Transactional Outbox (one ACID tx) + FOR UPDATE SKIP LOCKED Relay + idempotent versioned Consumer.|||Tách làn ưu tiên (OTP nhanh vs Bulk có trần 429 + DLQ trên Redis riêng noeviction+AOF) để diệt Chặn đầu hàng, và thay dual-write bằng Transactional Outbox (cùng 1 giao dịch ACID) + Relay FOR UPDATE SKIP LOCKED + Consumer idempotent kiểm phiên bản.",
              "Move both PDF generation and SMTP OTP sending back into synchronous Express HTTP handlers with a 120-second timeout so a single PostgreSQL transaction cleanly wraps the order commit, PDF rendering, and email delivery without any broker queue.|||Đưa cả xuất PDF và gửi email OTP quay lại chạy đồng bộ trong handler HTTP Express với timeout 120 giây để một giao dịch PostgreSQL bọc trọn commit đơn hàng, kết xuất PDF và gửi email mà không cần bất kỳ hàng đợi broker nào.",
              "Keep one unbounded FIFO queue in Redis so no PDF user ever receives HTTP 429, and simply swap the order to call 'queue.add(orderEvent)' BEFORE 'db.commit()' inside try/catch so OOM crashes never drop paid fulfillment events.|||Giữ nguyên một hàng đợi FIFO không giới hạn độ sâu trong Redis để không người dùng xuất PDF nào gặp lỗi 429, và chỉ cần đảo thứ tự gọi 'queue.add(orderEvent)' TRƯỚC 'db.commit()' trong try/catch để lỗi OOM không bao giờ rớt sự kiện giao hàng.",
              "Configure the Redis Queue with maxmemory-policy allkeys-lru so Redis silently drops excess PDF jobs before running out of RAM, and switch from an Outbox table to fire-and-forget Redis Pub/Sub so consumers never process duplicate messages.|||Cấu hình Redis Queue dùng maxmemory-policy allkeys-lru để Redis tự âm thầm đẩy bớt tác vụ PDF dư trước khi cạn RAM, và bỏ bảng Outbox sang dùng Redis Pub/Sub bắn-rồi-quên để consumer không bao giờ nhận trùng tin nhắn."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 2.4 Demo 3 measured both effects directly. Putting fast OTP jobs behind hundreds of slow PDF jobs in one FIFO queue causes severe Head-of-Line blocking (OTP p99 = 38.9s in Demo 3 / 31.9s in Lab 2); separating into a dedicated high-priority OTP lane and a capped Bulk lane with HTTP 429 backpressure + DLQ (on a separate noeviction + AOF Redis, never sharing allkeys-lru cache) slashed OTP p99 to ~696 ms while protecting broker memory. For crash safety, try/catch cannot run after SIGKILL/OOM — only Transactional Outbox writes the order and outbox_events row atomically in one PostgreSQL ACID transaction, followed by a FOR UPDATE SKIP LOCKED Relay (marking published only after broker ACK) and an idempotent + monotonic-version Consumer (delivering 50/50 events while skipping duplicates and stale out-of-order deliveries). The most tempting wrong option is C: calling queue.add() BEFORE db.commit() just flips the dual-write bug into phantom fulfillments whenever db.commit() fails or rolls back, while an unbounded FIFO queue still starves OTPs and risks Redis OOM!|||A đúng: Demo 3 Bài 2.4 đo trực tiếp cả hai hiện tượng. Xếp OTP nhanh sau hàng trăm việc PDF nặng trong 1 hàng FIFO gây Chặn đầu hàng (Head-of-Line blocking) nghiêm trọng (OTP p99 = 38,9 giây ở Demo 3 / 31,9 giây ở Lab 2); tách thành làn OTP ưu tiên riêng và làn Bulk có trần áp suất ngược HTTP 429 + DLQ (trên Redis riêng chạy noeviction + AOF, không dùng chung với cache allkeys-lru) kéo OTP p99 xuống còn ~696 ms mà vẫn bảo vệ RAM broker. Về an toàn khi crash, try/catch không chạy được sau khi tiến trình dính SIGKILL/OOM — chỉ Transactional Outbox mới ghi đơn hàng và dòng outbox_events nguyên tử trong cùng 1 giao dịch ACID PostgreSQL, theo sau bởi Relay quét FOR UPDATE SKIP LOCKED (chỉ đánh dấu đã phát sau khi broker xác nhận) và Consumer idempotent có kiểm phiên bản tăng dần (giao đủ 50/50 sự kiện, chặn gọn gói trùng và gói cũ đến sai thứ tự). Phương án dễ chọn nhầm nhất là C: đảo gọi queue.add() TRƯỚC db.commit() chỉ biến lỗi mất sự kiện thành lỗi giao hàng ảo mỗi khi db.commit() lỗi hoặc rollback, còn hàng FIFO không giới hạn vẫn làm chết đói OTP và dễ làm Redis cạn RAM OOM!"
          },
          {
            "question": "A platform reaches 100k DAU (104 peak writes/s, 2.5 TB 5-year PostgreSQL footprint) and expands from Singapore to Europe. An architect proposes: (1) Shard PostgreSQL immediately into 4 shards using 'hash(tenant_id) % 4', even though tenant-0 generates 42% of all writes; (2) Run asynchronous Multi-Master Active-Active PostgreSQL between SG and EU (180 ms RTT, +35 ms clock skew) with Last-Write-Wins (LWW) on a shared 10-seat workshop table so EU users enjoy 28 ms local writes. Which critique is completely accurate?|||Một nền tảng đạt 100k DAU (104 ghi đỉnh/giây, dung lượng PostgreSQL 5 năm 2,5 TB) và mở rộng từ Singapore sang châu Âu. Một kiến trúc sư đề xuất: (1) Phân mảnh ngang (shard) PostgreSQL ngay thành 4 mảnh bằng 'hash(tenant_id) % 4', dù riêng tenant-0 chiếm tới 42% tổng lượt ghi; (2) Chạy PostgreSQL Active-Active Đa chủ bất đồng bộ giữa SG và EU (RTT 180 ms, lệch đồng hồ +35 ms) dùng quy tắc Ai-ghi-sau-thắng (LWW) trên bảng đặt 10 ghế dùng chung để khách EU hưởng độ trễ ghi cục bộ 28 ms. Nhận xét phản biện nào chính xác hoàn toàn?",
            "options": [
              "Keep one unpartitioned Singapore database and enable Synchronous 2-Region Write-All (SG + EU) so both Singapore and Europe achieve 28 ms local write latency plus automatic fault-tolerant quorum failover whenever the subsea cable breaks.|||Giữ nguyên một CSDL Singapore không cần phân vùng bảng và bật ghi đồng bộ 2 vùng (Sync Write-All SG + EU) để cả Singapore lẫn châu Âu đều đạt độ trễ ghi cục bộ 28 ms kèm tự động chuyển mạch quorum chịu lỗi mỗi khi đứt cáp biển.",
              "Shard immediately into 4 servers with 'hash(tenant_id) % 4' because 2.5 TB exceeds PostgreSQL's hard single-node limit, sync NTP hourly so async LWW can never oversell seats across 180 ms RTT, and add a 5th shard later moving only ~20% of keys.|||Chia ngay thành 4 mảnh bằng 'hash(tenant_id) % 4' vì 2,5 TB vượt trần cứng của một máy PostgreSQL, đồng bộ NTP hằng giờ để LWW bất đồng bộ không bao giờ bán vượt ghế qua RTT 180 ms, và sau này thêm mảnh thứ 5 chỉ phải dời ~20% khoá.",
              "Use Consistent Hashing with 1 ring point per shard (zero virtual nodes) so scaling 4 -> 5 shards moves 0% of keys with perfectly even load, and resolve async Active-Active seat conflicts by summing both regions' remaining_seats values.|||Dùng Consistent Hashing với đúng 1 điểm trên vòng cho mỗi mảnh (không cần nút ảo) để mở rộng 4 -> 5 mảnh dời 0% khoá mà vẫn cân tải đều tuyệt đối, đồng thời giải xung đột ghế Active-Active bất đồng bộ bằng cách cộng dồn remaining_seats hai vùng.",
              "At 104 writes/s and 2.5 TB, stay on Stage 4 + monthly partitioning (DETACH -> R2 -> DROP) without sharding yet; when sharding, avoid '% N' (~80% move on 4 -> 5 vs ~20% Logical Buckets/vnodes) and salt the 42% hot tenant; replace async LWW with Geo-Pinned Home-Region.|||Ở 104 ghi/s và 2,5 TB, giữ Giai đoạn 4 + phân vùng tháng (DETACH -> R2 -> DROP) chứ chưa shard vội; khi cần shard thì tránh '% N' (dời ~80% khi 4 -> 5 vs ~20% Logical Buckets/nút ảo) và muối tenant nóng 42%; thay LWW bất đồng bộ bằng Geo-Pinned ghi vùng chủ."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 2.5 Demo 1 & Demo 2 proved all three points. First, by the 5-Gate Sharding Check, 104 peak writes/s and 2.5 TB over 5 years sit far below a single strong PostgreSQL primary's ceiling — monthly table partitioning (PARTITION BY RANGE + DETACH PARTITION CONCURRENTLY -> Parquet on R2 -> DROP TABLE) keeps hot indexes in RAM without losing JOINs or ACID. Second, when sharding IS genuinely required, 'hash(k) % 4 -> % 5' forces ~80% (79.8% in Demo 1) of all keys to migrate (versus ~20% with 1,024 Logical Buckets or Consistent Hashing + 150 vnodes), and putting a 42% hot tenant under one key overloads its shard to 165.7% (solved by dedicated shard or salted sub-keys mapped explicitly across shards). Third, Demo 2 Part B2 on two SQLite region files proved async Active-Active LWW across 180 ms RTT + 35 ms clock skew oversells 14/10 seats and silently wipes all 7 SG decrements; Geo-Pinned Home-Region pins each event/tenant to one home region and forwards cross-region writes there (0 oversells, trading ~208 ms cross-region RTT for correctness). The most tempting wrong option is B: PostgreSQL handles multi-TB via partitioning, '% 4 -> % 5' moves ~80% (not 20%) of keys, and even with zero clock skew, 180 ms speed-of-light replication lag still lets both regions sell the last seat concurrently under async LWW!|||D đúng: Demo 1 và Demo 2 Bài 2.5 chứng minh đủ cả ba ý. Thứ nhất, theo Thang kiểm 5 cửa, 104 ghi đỉnh/giây và 2,5 TB 5 năm còn cách rất xa trần một máy PostgreSQL mạnh — phân vùng bảng theo tháng (PARTITION BY RANGE + DETACH PARTITION CONCURRENTLY -> xuất Parquet lên R2 -> DROP TABLE) giữ chỉ mục nóng trong RAM mà vẫn còn trọn JOIN và ACID. Thứ hai, khi thật sự phải shard, 'hash(k) % 4 -> % 5' bắt dọn nhà tới ~80% (79,8% ở Demo 1) tổng số khoá (so với ~20% của 1.024 Logical Buckets hoặc Consistent Hashing + 150 nút ảo), còn dồn tenant nóng 42% vào một khoá làm mảnh đó vọt 165,7% trần (phải tách mảnh riêng hoặc muối khoá ghép ánh xạ tường minh ra các mảnh). Thứ ba, Demo 2 Phần B2 chạy thật trên 2 tệp SQLite chứng minh Active-Active LWW bất đồng bộ qua RTT 180 ms + lệch đồng hồ 35 ms bán vượt 14/10 ghế và ghi đè mất sạch 7 lệnh trừ của SG; Geo-Pinned ghim mỗi sự kiện/tổ chức vào đúng 1 vùng chủ và chuyển tiếp lệnh ghi xuyên vùng về đó (0 bán vượt, chấp nhận ~208 ms RTT xuyên vùng để giữ đúng dữ liệu). Phương án dễ chọn nhầm nhất là B: PostgreSQL dư sức giữ nhiều TB nhờ phân vùng bảng, '% 4 -> % 5' phải dời ~80% (chứ không phải 20%) khoá, và kể cả đồng hồ lệch bằng 0 thì độ trễ ánh sáng 180 ms vẫn khiến hai vùng cùng bán chiếc ghế cuối song song dưới LWW bất đồng bộ!"
          },
          {
            "question": "After a bad Dockerfile build (like cuongthai.com's 18/08/2026 Alpine/musl vs Prisma glibc incident that caused a 7-minute 502 outage) took down 100% of 400 enterprise tenants (100k users), a company builds an '8-Cell Architecture' with Wave 1 deploying to Cell 0 first. However, all 8 cells still share ONE central Redis cluster, the Cell Router runs complex billing SQL queries on every request, and a shared worker pool serves all cells. Separately, a 2-student team launching StudySpot (120k DAU, 150 peak writes/s, 2.52 TB 5-year) wants to copy this 8-Cell setup before day one. Which architectural verdict is accurate?|||Sau khi một bản build nhầm Dockerfile (giống sự cố ngày 18/08/2026 của cuongthai.com dùng nền Alpine/musl cho engine Prisma glibc gây chết API 502 khoảng 7 phút) đánh sập 100% của 400 tổ chức khách hàng (100k người dùng), một công ty dựng 'Kiến trúc 8 Cell' với Sóng 1 (Wave 1) deploy vào Cell 0 trước. Tuy nhiên, cả 8 cell vẫn dùng chung MỘT cụm Redis trung tâm, Cell Router chạy câu SQL kiểm tra thanh toán phức tạp trên mỗi request, và một cụm worker dùng chung phục vụ mọi cell. Ở một dự án khác, nhóm 2 sinh viên sắp ra mắt StudySpot (120k DAU, 150 ghi đỉnh/giây, 2,52 TB 5 năm) muốn sao chép ngay mô hình 8 Cell này từ ngày đầu. Kết luận kiến trúc nào chính xác?",
            "options": [
              "Database sharding alone (8 DB shards behind 1 shared App and Redis tier) already guarantees a 12.5% blast radius against bad Dockerfile deploys, and the 2-student StudySpot team should launch on 8 Cells from day one to avoid ever migrating later.|||Chỉ cần phân mảnh CSDL (8 mảnh DB phía sau 1 tầng App và Redis dùng chung) là đã đảm bảo vùng ảnh hưởng 12,5% trước lỗi build nhầm Dockerfile, và nhóm 2 sinh viên làm StudySpot nên khởi chạy bằng 8 Cell từ ngày đầu để sau này không bao giờ phải di chuyển.",
              "Moving the Cell Router's billing SQL lookups into a synchronous call to the Control Plane on every request makes the 8 cells fully independent, and Shuffle Sharding (2/8) guarantees 0% latency or capacity degradation for every tenant during a bad Wave 1 deploy.|||Chuyển câu SQL kiểm thanh toán của Cell Router thành lời gọi đồng bộ lên Control Plane trên mỗi request sẽ giúp 8 cell hoàn toàn độc lập, và Shuffle Sharding (2/8) đảm bảo 0% khách hàng bị suy giảm hiệu năng hay năng lực khi Sóng 1 deploy lỗi.",
              "The enterprise built 'Fake Cells' (shared Redis/workers + heavy SQL router keep a 100% blast radius — true Cells isolate the full stack behind a thin stateless router, Wave 1 <= ~1/8); and StudySpot (2 students, 150 writes/s) should stop at Stage 4 + partitioning + boot gate + /ready.|||Công ty dựng 'Cell giả' (Redis/worker chung + router nặng SQL giữ vùng ảnh hưởng 100% — Cell thật cô lập trọn ngăn xếp sau Thin Router không trạng thái, Sóng 1 <= ~1/8); còn StudySpot (2 sinh viên, 150 ghi/s) nên dừng ở Giai đoạn 4 + phân vùng + boot gate + /ready.",
              "Cell-Based Architecture is simply another industry term for splitting a monolith into 8 feature microservices (Auth, Billing, Booking, Search, Media, Notify, Analytics, Admin), so StudySpot should pack those 8 microservices onto one VPS to cap bad-deploy blast radius at 12.5%.|||Kiến trúc Cell chỉ là tên gọi khác trong ngành cho việc tách monolith thành 8 microservice theo tính năng (Auth, Billing, Booking, Search, Media, Notify, Analytics, Admin), nên StudySpot chỉ cần đóng gói 8 microservice đó lên 1 VPS là khoanh vùng ảnh hưởng lỗi deploy còn 12,5%."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: per the AWS Cell-Based Architecture whitepaper, Lesson 2.5 Demo 3, and Lab 2 (StudySpot), a true Cell isolates the ENTIRE data-plane stack (App + Cache + Queue + DB) per tenant slice behind a thin, stateless Cell Router (e.g., 1,024 logical buckets + override map) with zero synchronous Control Plane calls. Leaving a shared Redis cluster, shared workers, or a heavy SQL router creates 'Fake Cells' where one bad change or noisy tenant still hits 100% of users (instead of ~12.3% — theoretical 1/8 = 12.5% — in Wave 1 on 8 true Cells, or 0% full outage on Wave 1 and ~3.6%-4.0% noisy-neighbor full collision with 2/8 Shuffle Sharding on stateless/replicated tiers). Equally important (Lesson 2.5 Section 5 & Lab 2 Gate 5): most products never need Stage 5 — for a 2-student team at 120k DAU / 150 peak writes/s / 2.52 TB, Stage 4 + monthly partitioning + a pre-push boot gate + /ready rolling deploys already stops bad Dockerfiles at 0 seconds downtime without paying Stage 5's $15k-$100k+/mo and dedicated SRE team overhead. The most tempting wrong option is B: calling the Control Plane synchronously on every request turns the Control Plane into a 100% Fake-Cell SPOF, and Shuffle Sharding (2/8) prevents full outage on Wave 1 (0% down) but 22.5% of tenants still lose half their capacity while Cell 0 is unhealthy.|||C đúng: theo whitepaper Cell-Based Architecture của AWS, Demo 3 Bài 2.5 và Lab 2 (StudySpot), một Cell thật phải cô lập TRỌN BỘ ngăn xếp mặt phẳng dữ liệu (App + Cache + Queue + DB) cho từng nhóm khách hàng phía sau một Thin Cell Router siêu mỏng không trạng thái (vd 1.024 logical bucket + bảng override) và không gọi đồng bộ Control Plane. Để sót cụm Redis chung, worker chung hay router nặng chạy SQL tạo ra 'Cell giả' khiến một lỗi nhỏ hoặc hàng xóm ồn ào vẫn đánh sập 100% khách (thay vì ~12,3% — lý thuyết 1/8 = 12,5% — ở Sóng 1 trên 8 Cell thật, hay 0% sập hẳn ở Sóng 1 và ~3,6%-4,0% trùng toàn bộ với hàng xóm ồn ào nhờ Shuffle Sharding 2/8 ở tầng không trạng thái/đa bản sao). Quan trọng không kém (Mục 5 Bài 2.5 & Cửa 5 Lab 2): đa số sản phẩm không bao giờ tới Giai đoạn 5 — với đội 2 sinh viên ở mức 120k DAU / 150 ghi đỉnh/giây / 2,52 TB, Giai đoạn 4 + phân vùng bảng theo tháng + chốt kiểm khởi động trước khi đẩy + rolling deploy có /ready đã chặn lỗi Dockerfile ở mức 0 giây downtime mà không phải gánh chi phí $15k-$100k+/tháng và đội SRE riêng của Giai đoạn 5. Phương án dễ chọn nhầm nhất là B: gọi đồng bộ Control Plane trên mỗi request biến chính Control Plane thành SPOF 100% kiểu Cell giả, còn Shuffle Sharding (2/8) chỉ tránh sập hoàn toàn ở Sóng 1 (0% sập hẳn) chứ 22,5% tổ chức vẫn bị suy giảm một nửa năng lực khi Cell 0 gặp sự cố."
          }
        ]
      },
    },
  ],
};
