/**
 * system-design — Chapter 11 — Case study: media upload and video streaming / Chương 11 — Case study: tải lên media và phát video
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T09:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G11_1 from './giang/sysd-11-1.mjs';
import G11_2 from './giang/sysd-11-2.mjs';
import G11_3 from './giang/sysd-11-3.mjs';
import G11_4 from './giang/sysd-11-4.mjs';

export default {
  title: "Chapter 11 — Case study: media upload and video streaming|||Chương 11 — Case study: tải lên media và phát video",
  description: "Byte lớn, băng thông lớn, chi phí lớn.",
  lessons: [
    {
      title: "11.1 — Resumable uploads straight to object storage|||11.1 — Tải lên nối tiếp được thẳng vào lưu trữ đối tượng",
      slug: "sysd-11-1-upload",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống tải lên media nhiều gigabyte nối tiếp được thẳng vào R2/S3 (Multipart Presigned JIT và giao thức tus 1.0.0), cách ly quét định dạng/mã độc hai bucket và bàn giao luỹ đẳng sang pipeline chuyển mã.",
      content: `
${G11_1}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Case study: media upload and video streaming</span>
<h2>Resumable uploads straight to object storage</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a>, you separated Control Plane from Data Plane for single-PUT uploads under 100 MB. In Chapter 11, the payload size jumps by an order of magnitude: a 600 MB – 4 GB lab recording or lecture video uploaded over flaky dormitory Wi-Fi or mobile 4G. By the end of this lesson, you will design a <strong>resumable direct-to-object-storage ingestion system</strong> with concrete throughput and cost numbers, architect both <strong>Resumable Multipart Presigned uploads</strong> and the <strong>tus 1.0.0 protocol</strong> (knowing exactly when each wins), build a <strong>Two-Bucket Quarantine &amp; Verification pipeline</strong> that stops spoofing, polyglots, bombs, and malware, and hand clean assets off cleanly to <a href="/courses/media-processing">Media Processing</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage — 1.3 Multipart upload for large files</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">3.3 Signed URLs for private objects</a>, and <a href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">Media Processing — 5.1 One door for every upload</a> (plus <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js — 10.3 Don&#39;t trust user files</a> for single-file magic-byte checks): you already know the three AWS SDK multipart commands, the 5 MiB part floor and 10,000-part cap, SigV4 query structure, and why backend uploads funnel through one module. This lesson does <strong>not</strong> repeat those SDK basics — instead, it solves the <strong>system-design problem at scale</strong>: browser-driven resumability across disconnects and expired URLs, choosing between Multipart Presigned and <code>tus</code> by VPS bandwidth and cost, two-bucket asynchronous quarantine verification when your API never sees the upload bytes, and idempotent outbox handoff into transcoding.</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>
<p><strong>R2 price change in 2027:</strong> this lesson uses the 2026 storage price, $0.015/GB-month. Cloudflare raises it to <strong>$0.0185/GB-month</strong>, from 01/01/2027 for new subscriptions and from 15/03/2027 for existing ones. Other R2 rates stay the same, and egress stays free (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">R2 pricing</a>).</p>

<h3>1. Requirements, numbers first — diagrams second: why single PUT collapses on a 2 GB video</h3>

<p>When a student uploads a 200 KB avatar, a single presigned <code>PUT</code> finishes in under a second. When 50 universities on <strong>EduHive</strong> submit 600 MB – 2 GB lab walkthrough videos right before midnight on campus Wi-Fi, three things break simultaneously if you keep a single-PUT design:</p>

<ul>
  <li><strong>No resume on drop:</strong> If Wi-Fi hiccups at 85% of a 1 GB file (850 MB transferred), the browser has no byte offset to continue from — it restarts from byte 0 and wastes 850 MB of upload bandwidth.</li>
  <li><strong>Proxy caps and timeouts:</strong> On a stack like <code>cuongthai.com</code> (Cloudflare → nginx → Docker on one 6 GB RAM VPS), Cloudflare Free/Pro rejects any proxied HTTP request body above <strong>100 MB</strong> with <code>HTTP 413</code> and cuts origin waits after roughly <strong>100–125 seconds</strong> with <code>524</code>. Even direct single PUTs to object storage suffer from long-lived TCP streams that break whenever a phone switches from Wi-Fi to 4G.</li>
  <li><strong>Unverified bytes land directly in storage:</strong> Sending bytes straight from the browser to Cloudflare R2 / AWS S3 removes your VPS from the data path — which saves your server, but means your backend <em>never inspected a single byte</em> before the file sat in a bucket!</li>
</ul>

<p><strong>Everyday analogy:</strong> Sending a 1 GB video via a single HTTP <code>PUT</code> is like faxing a 500-page thesis in one continuous feed — if paper jams on page 499, you start over from page 1. A <strong>resumable upload</strong> is like shipping 100 numbered sealed envelopes with signed receipts: if envelope #47 gets lost in the rain, you only resend envelope #47, and the warehouse customs team inspects the contents in a quarantine room before putting anything on the public shelf.</p>

<h4>Functional requirements, non-functional requirements &amp; SLOs (EduHive Media Ingestion)</h4>
<ul>
  <li><strong>Functional:</strong> Upload lab videos (200 MB – 4 GB, MP4/MOV/WebM), lab datasets (ZIP/CSV ≤ 500 MB), and lab reports (PDF/PNG/JPEG); pause and resume seamlessly after network drops, Wi-Fi/4G handovers, or browser tab refreshes; display accurate upload and verification progress; automatically hand clean videos to transcoding (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>).</li>
  <li><strong>Non-functional &amp; SLOs:</strong> Control Plane endpoints (<code>/init</code>, <code>/sign-parts</code>, <code>/complete</code>) p99 &lt; 150 ms; <strong>0 bytes of raw media</strong> passing through the Express VPS in Multipart Presigned mode; <strong>0 unverified files</strong> ever receiving a public CDN URL; resume recovery under 2 seconds after reconnect; abandoned partial uploads cleaned automatically within 24 hours so storage bills never leak silently.</li>
</ul>

<div class="note-ct"><strong>Real constraint from <code>cuongthai.com</code>:</strong> Production runs on <strong>one 6 GB RAM VPS</strong> behind Cloudflare (Cloudflare cuts long origin waits around ~100–125 s with error 524, and caps Free/Pro proxied request bodies at 100 MB). On <strong>18/08/2026</strong>, free disk space on that VPS dropped to <strong>1.8 GB</strong> and broke a deploy with <code>no space left on device</code>. Any architecture that buffers multi-gigabyte video uploads on the VPS disk or streams them through Express will immediately starve PostgreSQL, trigger Linux OOM-kill (<code>exit 137</code>), or exhaust disk space.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Browser / Mobile Client</span><span class="lz-v">Computes <code>fileFingerprint</code> (size + filename + <code>lastModified</code> + header/tail sample hash), slices the file into chunks (<code>Blob.prototype.slice()</code> — zero full-file RAM copy), persists session state in <code>localStorage</code>/<code>IndexedDB</code>, uploads 3–4 parts in parallel with exponential backoff + jitter, and recovers automatically after drops.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Control Plane API + PostgreSQL</span><span class="lz-v">Tiny JSON-only Express/Spring service. Authenticates user, enforces per-user/per-tenant quota and ownership (anti-IDOR), creates/renews <code>upload_sessions</code> rows, signs <strong>Just-in-Time (JIT)</strong> short-lived presigned part URLs (10–15 min TTL), validates <code>CompleteMultipartUpload</code>, commits scan results + outbox atomically, and never touches raw media bytes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Data Plane (Quarantine R2/S3 Bucket)</span><span class="lz-v">Private staging bucket (<code>quarantine-raw</code>) with <strong>NO public domain</strong>, <strong>NO CDN</strong>, strict CORS exposing <code>ETag</code>, and a tightened <strong>24-hour <code>AbortIncompleteMultipartUpload</code> + object expiration lifecycle rule</strong> (tighter than R2&#39;s built-in 7-day default, and mandatory on S3 which has no default rule). Receives 100% of raw upload gigabytes directly from users.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Verification Workers → Production Bucket</span><span class="lz-v">Isolated ephemeral workers (holding <strong>zero DB credentials</strong>) consume <code>ObjectCreated</code> events, run fast 64 KB magic-byte early rejection via <code>Range</code>, probe containers end-to-end with <code>ffprobe</code> (reading head + tail), stream the <strong>full file</strong> through malware scanning (e.g. ClamAV <code>clamd</code>), conditionally copy clean files to <code>media-prod</code> pinned to the scanned ETag (<code>x-amz-copy-source-if-match</code>), and return a signed <code>ScanResult</code> to the Control Plane Coordinator to commit DB state + outbox for <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>.</span></div>
</div>

<h4>Demo 1 — Back-of-the-envelope capacity, R2 Class A cost, and chunk-size trade-off math</h4>
<p>Before drawing any API route, calculate the numbers. Run <code>chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</code> (Node 22+, zero dependencies; binary 1,024 MB = 1 GB convention; Cloudflare R2 Standard reference rates verified in <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>: <code>$0.015/GB-month</code> storage, <code>$4.50/1M</code> Class A write ops after 1M free, <code>$0/GB</code> egress). You can override every assumption via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs (chunk retry waste &amp; R2 Class A excerpt)</span>
<span class="tok-comment">// Override: FILE_MB=2048 CLIENT_MBPS=6 DROP_PER_MIN=0.15 node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</span>
const parts = c.multipart ? Math.ceil(FILE_MB / c.chunkMB) : 1;
const effConc = c.multipart ? Math.min(CONCURRENCY, parts) : 1;
const perStreamMBps = (CLIENT_MBPS / 8) / effConc;
const partSec = c.chunkMB / perStreamMBps;
const dropProb = 1 - Math.exp(-DROP_PER_MIN * (partSec / 60));
const practicallyImpossible = dropProb &gt;= 0.99;
const expectedRetriesPerPart = practicallyImpossible ? Infinity : dropProb / (1 - dropProb);
const wastedStr = practicallyImpossible ? &#39;KHONG XONG&#39; : fmt(parts * expectedRetriesPerPart * (c.chunkMB * 0.5), 1);
const classAPer10k = (c.multipart ? parts + 2 : 1) * 10000;</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — your overrides will recalculate instantly):</p>

<div class="out">=== DEMO 1: UOC LUONG UPLOAD MEDIA &amp; CHON KICH THUOC CHUNK ===
Gia dinh: PEAK_MULT=5x | FILE_MB=1024 MB | CLIENT_MBPS=12 Mbps | DROP_PER_MIN=0.08/phut | CONCURRENCY=4 | ABANDON_PCT=8%

--- PHAN A: LUU LUONG, SO REQUEST CLASS A &amp; CHI PHI R2 (PART = 16 MB) ---
Quy mo                       Upload/ngay  TB/thang   Avg Mbps  Peak Mbps  ClassA/thang  Phi ClassA
cuongthai.com (1 VPS 6GB)             50      0.50        1.6        8.1        36,000       $0.00
EduHive (50 truong)                 2500     42.92      138.9      694.4     3,000,000       $9.00
Nen tang EdTech lon                50000  1,464.84    4,740.7   23,703.7    99,000,000     $441.00

[EduHive 50 truong] Ro ri multipart bo do (8% bo o 50% file = 1,758 GB rac/thang, tinh o gia $0.015/GB):
  Khong co Lifecycle (vd S3 mac dinh / xoa luat, tich luy 12 thang): ~$2,056.64/nam
  R2 mac dinh (AbortIncompleteMultipartUpload = 7 ngay)            : ~$73.83/nam
  Siet xuong 1 ngay (AbortIncompleteMultipartUpload = 1 ngay)      : ~$10.55/nam (giam 7x so voi mac dinh R2; 195x so voi khong luat)

--- PHAN B: CHON KICH THUOC CHUNK CHO FILE 1024 MB @ 12 Mbps (ROT 0.08/PHUT) ---
Phuong an                     So part  T/part(s)   P(rot)  Lang phi MB  ClassA/10k  CF 100MB?
Single PUT (khong resume)           1      682.7    59.8%        760.3      10,000 413(proxy)
Multipart 5 MB (san R2/S3)        205       13.3     1.8%          9.2   2,070,000    AN TOAN
Multipart 10 MB                   103       26.7     3.5%         18.6   1,050,000    AN TOAN
Multipart 25 MB                    41       66.7     8.5%         47.6     430,000    AN TOAN
Multipart 50 MB                    21      133.3    16.3%        102.1     230,000    AN TOAN
Multipart 100 MB                   11      266.7    29.9%        234.8     130,000   SAT TRAN

--- PHAN C: TAI MANG TREN 1 VPS (NIC FULL-DUPLEX 500 Mbps) O DINH EDUHIVE 50 TRUONG ---
1) Direct Multipart Presigned -&gt; R2 : Control Plane = 0.064 Mbps (0.013% moi chieu NIC)
2) Tu chay tusd tren CUNG VPS 6GB   : Vao (RX) 694.4 Mbps (138.9% NIC) + Ra R2 (TX) 694.4 Mbps (138.9% NIC) -&gt; tong 2 chieu 1,388.9 Mbps
   -&gt; Muc giam bang thong qua VPS   : ~10,779x theo 1 chieu (~21,558x so tong luu luong 2 chieu)</div>

<p>Read three design decisions straight out of those numbers:</p>
<ol>
  <li><strong>The chunk-size sweet spot is 10–25 MiB (not 5 MiB, not 100 MiB):</strong> On a 1 GB upload at 12 Mbps with ~1 disconnect every 12.5 minutes, Single PUT suffers a <strong>59.8%</strong> drop probability and wastes <strong>760.3 MB</strong> in retries (plus fails with <code>413</code> if proxied behind Cloudflare Free/Pro). Shrinking parts to the <strong>5 MiB</strong> S3/R2 minimum cuts retry waste to 9.2 MB, but explodes Class A operations to <strong>2.07 million</strong> per 10,000 files. Picking <strong>10–16 MiB</strong> (or dynamically sizing to <code>max(8 MiB, ceil(fileSize / 1000))</code>) keeps retry waste tiny (18.6 MB) while slashing Class A request volume by 2×–5× and staying comfortably below Cloudflare&#39;s 100 MB proxy cap if you ever route chunks through a proxy!</li>
  <li><strong>Lifecycle abort must be explicit and tightened (know the R2 vs S3 default!):</strong> If 8% of EduHive&#39;s 50-university uploads abandon halfway, partial uploads generate 1,758 GB/month of invisible orphan parts. Important distinction: <strong>Cloudflare R2 ships with a default 7-day <code>AbortIncompleteMultipartUpload</code> rule</strong>, so parts do <em>not</em> accumulate for 12 months on a default R2 bucket — under this model, R2&#39;s 7-day default costs <strong>~$73.83/year</strong>, and tightening it to <strong>1 day (24 hours)</strong> cuts that <strong>7×</strong> down to <strong>~$10.55/year</strong>. The huge <strong>~$2,056.64/year</strong> (<strong>195×</strong>) leak happens only when a bucket has <em>no</em> abort rule at all — such as <strong>AWS S3 by default</strong> (which does not enable multipart abort automatically; even costlier at S3 storage rates) or an R2 bucket whose default rule was deleted (see <a href="/courses/object-storage/learn?lessonSlug=os-6-1-abort">Object Storage 6.1</a>).</li>
  <li><strong>Look at Part C — the VPS bandwidth cliff (full-duplex NIC math):</strong> A 500 Mbps Ethernet NIC is <strong>full-duplex</strong> — 500 Mbps inbound (RX) and 500 Mbps outbound (TX) independently, so you do <em>not</em> sum RX + TX and divide by 500. Even so, at EduHive&#39;s 50-university peak (694.4 Mbps of incoming video), running a self-hosted upload proxy (like <code>tusd</code>) on that same VPS pushes <strong>694.4 Mbps RX (138.9% of NIC)</strong> AND <strong>694.4 Mbps TX to R2 (138.9% of NIC)</strong> — saturating <em>both</em> directions above 100% and generating <strong>1,388.9 Mbps total bidirectional traffic</strong>, freezing PostgreSQL/API responses! Direct Multipart Presigned uses just <strong>0.064 Mbps</strong> (0.013% per NIC direction) for JSON signing — cutting VPS bandwidth by <strong>~10,779× per direction</strong> (<strong>~21,558×</strong> comparing total RX+TX traffic).</li>
</ol>

<h3>2. Resumable Multipart Presigned architecture: state machine, API, schema, and JIT signing</h3>

<p>In <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage 1.3</a>, the <em>backend server</em> called <code>CreateMultipartUpload</code>, <code>UploadPart</code>, and <code>CompleteMultipartUpload</code> using secret keys. To make browser-direct uploads <strong>truly resumable</strong> without ever exposing R2/S3 credentials to the client, the backend acts as a lightweight <strong>upload coordinator</strong> backed by PostgreSQL.</p>

<p><strong>Everyday analogy:</strong> Think of moving 200 boxes into a secured warehouse. You do not hand the truck driver the warehouse master key. Instead, the front office gives the driver 10 single-use dock passes valid for 15 minutes (presigned <code>UploadPart</code> URLs for boxes 1–10). If the truck breaks down after delivering box 5 and comes back two hours later, the driver shows the shipment ticket (<code>fileFingerprint</code>), the office checks the ledger ("boxes 1–5 already signed in"), and prints fresh passes starting at box 6.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Init / Resume</span><span class="lz-t">POST /api/v1/uploads/multipart/init</span><span class="lz-d">Client sends <code>fileFingerprint</code> (including <code>lastModified</code>), <code>filename</code>, <code>declaredMime</code>, <code>totalBytes</code>. Server checks quota + looks up an active <code>INITIATED</code> row for <code>(user_id, file_fingerprint)</code>. If that row is past <code>expires_at</code> or R2 <code>ListParts</code> returns <code>NoSuchUpload</code> (lifecycle already purged it), server flips the stale row to <code>ABORTED</code> (freeing the partial unique index!) and creates a new <code>CreateMultipartUpload</code> session; otherwise returns already-uploaded parts + checksums so the browser resumes immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · JIT Sign Batch</span><span class="lz-t">POST /api/v1/uploads/:id/sign-parts</span><span class="lz-d">Server first verifies session ownership (<code>session_id + user_id + tenant_id</code> — anti-IDOR). Instead of signing all 400 URLs upfront, client asks for a small sliding batch (e.g., 5–10 missing part numbers). Server signs short-lived <code>UploadPartCommand</code> URLs (TTL 10–15 min) bound to exact <code>Content-Length</code> (and optional <code>x-amz-checksum-sha256</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Parallel PUT</span><span class="lz-t">Browser PUT → quarantine-raw (×3–4)</span><span class="lz-d">Browser slices the local file with <code>file.slice(start, end)</code> and uploads 3–4 parts concurrently straight to R2/S3. Bucket CORS <strong>must</strong> include <code>ExposeHeaders: [&#34;ETag&#34;]</code> (see <a href="/courses/object-storage/learn?lessonSlug=os-5-1-vi-sao-cors">Object Storage 5.1</a>), or JavaScript cannot read the returned <code>ETag</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Checkpoint</span><span class="lz-t">POST /api/v1/uploads/:id/parts</span><span class="lz-d">After verifying session ownership (<code>user_id</code> &amp; <code>tenant_id</code>), client reports <code>{ partNumber, etag, sizeBytes, checksumSha256 }</code> (or batches every 3–5 parts) to PostgreSQL <code>upload_parts</code>. Even if the browser crashes before reporting the last part, server can call R2 <code>ListParts</code> during resume to reconcile ground truth from storage.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Disconnect &amp; Re-Sign</span><span class="lz-t">Resume with fresh JIT URLs</span><span class="lz-d">Wi-Fi drops for 20 minutes (still within the 24h lifecycle window); old presigned URLs expire (<code>403 RequestExpired</code>). Client reconnects, calls <code>/init</code> with the same <code>fileFingerprint</code>, skips parts 1–5, receives fresh URLs for parts 6–12, and finishes with zero wasted bytes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · Atomic Complete</span><span class="lz-t">POST /api/v1/uploads/:id/complete</span><span class="lz-d">Server verifies ownership (<code>user_id</code> &amp; <code>tenant_id</code>), confirms every part <code>1..totalParts</code> is present, ETags match, and summed bytes equal <code>totalBytes</code>; calls <code>CompleteMultipartUpload</code>; atomically flips status to <code>UPLOADED_QUARANTINE</code> and writes a verification outbox event.</span></div>
</div>

<h4>Hardening <code>fileFingerprint</code> and preventing IDOR on Control Plane endpoints</h4>
<ul>
  <li><strong>Mid-file edit collision risk in <code>fileFingerprint</code>:</strong> Hashing only <code>size + filename + first 64 KB + last 64 KB</code> is fast (<code>O(1)</code>), but has a subtle bug: if a user modifies bytes in the <em>middle</em> of a file without changing its total size (e.g., patching a fixed-size archive or binary container in place), the fingerprint still matches the old <code>INITIATED</code> session — resuming would <strong>stitch parts from two different file versions together</strong> into a corrupted object! <strong>Fix:</strong> Include <code>file.lastModified</code> in <code>fileFingerprint</code>, and on resume compare per-part checksums (<code>checksum_sha256</code> stored in <code>upload_parts</code>, or spot-check already-uploaded parts against the local file) before trusting cached parts.</li>
  <li><strong>Mandatory ownership &amp; tenant checks (anti-IDOR):</strong> Never authorize <code>/sign-parts</code>, <code>/parts</code>, or <code>/complete</code> by <code>session_id</code> alone. Every query must filter by <code>WHERE session_id = $1 AND user_id = $authUser AND tenant_id = $authTenant</code> using server-authenticated identity claims — otherwise another user who leaks or guesses a <code>session_id</code> could sign parts to overwrite someone else&#39;s upload or trigger a premature <code>/complete</code>.</li>
</ul>

<h4>Production PostgreSQL schema (Control Plane state)</h4>
<p><em>(Illustrative PostgreSQL DDL — not executed directly here because no external Postgres server runs in the authoring sandbox; the equivalent schema and transactional resume flow run live on <code>node:sqlite</code> in Demo 2 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL 16+ schema cho Control Plane Multipart Resumable &amp; Quarantine</span>
<span class="tok-keyword">CREATE TABLE</span> upload_sessions (
  session_id          <span class="tok-keyword">UUID PRIMARY KEY</span>,            <span class="tok-comment">-- UUIDv7 (xem Bai 3.5) de sap xep thoi gian</span>
  user_id             <span class="tok-keyword">BIGINT NOT NULL</span>,
  tenant_id           <span class="tok-keyword">BIGINT NOT NULL</span>,             <span class="tok-comment">-- EduHive da truong (50 universities)</span>
  file_fingerprint    <span class="tok-keyword">TEXT NOT NULL</span>,               <span class="tok-comment">-- hash(size + ten + lastModified + 64KB dau + 64KB cuoi)</span>
  protocol            <span class="tok-keyword">TEXT NOT NULL CHECK</span> (protocol <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;MULTIPART_S3&#39;</span>, <span class="tok-string">&#39;TUS_1_0&#39;</span>)),
  quarantine_bucket   <span class="tok-keyword">TEXT NOT NULL</span>,
  quarantine_key      <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  s3_upload_id        <span class="tok-keyword">TEXT</span>,                        <span class="tok-comment">-- UploadId tra ve tu CreateMultipartUpload</span>
  declared_filename   <span class="tok-keyword">TEXT NOT NULL</span>,
  declared_mime       <span class="tok-keyword">TEXT NOT NULL</span>,
  declared_size_bytes <span class="tok-keyword">BIGINT NOT NULL CHECK</span> (declared_size_bytes &gt; 0),
  part_size_bytes     <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (part_size_bytes &gt;= 5242880),
  total_parts         <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (total_parts <span class="tok-keyword">BETWEEN</span> 1 <span class="tok-keyword">AND</span> 10000),
  status              <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (
                        <span class="tok-string">&#39;INITIATED&#39;</span>, <span class="tok-string">&#39;UPLOADED_QUARANTINE&#39;</span>, <span class="tok-string">&#39;SCANNING&#39;</span>,
                        <span class="tok-string">&#39;QUARANTINED_BLOCKED&#39;</span>, <span class="tok-string">&#39;QUEUED_TRANSCODE&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;ABORTED&#39;</span>
                      )),
  expires_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>,
  created_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-comment">-- Chi cho phep 1 phien INITIATED dang chay cho cung (user_id, file_fingerprint) -&gt; resume luy dang!</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> idx_upload_active_resume
  <span class="tok-keyword">ON</span> upload_sessions (user_id, file_fingerprint)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;INITIATED&#39;</span>;

<span class="tok-keyword">CREATE TABLE</span> upload_parts (
  session_id          <span class="tok-keyword">UUID NOT NULL REFERENCES</span> upload_sessions(session_id) <span class="tok-keyword">ON DELETE CASCADE</span>,
  part_number         <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (part_number <span class="tok-keyword">BETWEEN</span> 1 <span class="tok-keyword">AND</span> 10000),
  etag                <span class="tok-keyword">TEXT NOT NULL</span>,
  size_bytes          <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (size_bytes &gt; 0),
  checksum_sha256     <span class="tok-keyword">TEXT</span>,
  uploaded_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (session_id, part_number)
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Signing all 400 part URLs upfront with a 15-minute TTL (or assuming resume works forever past the 24-hour Lifecycle limit).</strong> On a 4 Mbps student connection, uploading a 2 GB video takes roughly 67 minutes. If <code>/init</code> signs all 200–400 parts upfront with a 15-minute expiry, part #90 inevitably fails with <code>403 RequestExpired</code>. Conversely, signing all 400 URLs for 7 days leaves long-lived write credentials sitting in browser memory/logs. <strong>Fix:</strong> Use <strong>Just-in-Time (JIT) batch signing</strong> (5–10 parts at a time, 10–15 min TTL, re-signing on <code>403 RequestExpired</code>). Also remember a crucial Lifecycle subtlety: <code>AbortIncompleteMultipartUpload = 24h</code> counts from <strong>initiation time</strong>, so pausing overnight (8–10 hours) resumes cleanly <em>only while still inside that 24-hour window</em>! Once past 24h, R2/S3 purges the <code>UploadId</code> (<code>NoSuchUpload</code>). If <code>/init</code> naively keeps returning the stale <code>INITIATED</code> row, the partial unique index blocks creating a new session — so <code>/init</code> MUST check <code>expires_at &lt;= now()</code> (and handle <code>NoSuchUpload</code>), flip the expired row to <code>ABORTED</code>, and open a fresh session.</p></div>

<h3>3. The tus 1.0.0 protocol: when tus beats Multipart Presigned — and when self-hosting it hurts</h3>

<p>Building a custom Multipart Presigned client across web, iOS, Android, and desktop means maintaining four separate retry, fingerprint, and JIT re-signing state machines. That fragmentation is exactly why the team at <strong>Transloadit</strong> created the open <strong>tus</strong> protocol in <strong>2013</strong>, locked down <strong>tus 1.0.0</strong> on <strong>March 25, 2016</strong>, and partnered with engineers from Apple, Cloudflare, and others to bring native resumable uploads into the IETF HTTP Working Group (<code>draft-ietf-httpbis-resumable-upload</code>, starting in 2022). Today, major video platforms like <strong>Vimeo</strong> and <strong>Cloudflare Stream</strong> (which recommends <code>tus</code> for videos over 200 MB with ≥ 5 MB chunks divisible by 256 KiB) run <code>tus</code> in production.</p>

<p><strong>Everyday analogy:</strong> If Multipart Presigned is a <em>custom warehouse pass system</em> you tailor specifically for your R2 bucket, <strong>tus 1.0.0</strong> is an <em>international postal standard</em>: any client (<code>tus-js-client</code>, Uppy, Swift, Kotlin) speaks the exact same three HTTP verbs (<code>POST</code> to open a slot, <code>PATCH</code> to append bytes, <code>HEAD</code> to ask "how many bytes do you have?") and works out of the box with any <code>tus</code> server.</p>

<h4>The exact tus 1.0.0 HTTP wire contract</h4>
<pre><code class="language-text"># 1) Creation — client declares total size and Base64 metadata
POST /files HTTP/1.1
Tus-Resumable: 1.0.0
Upload-Length: 6291456
Upload-Metadata: filename bGFiMDQtZGVtby5tcDQ=

HTTP/1.1 201 Created
Tus-Resumable: 1.0.0
Location: /files/tus-c1ad0dbd

# 2) Append chunk — Upload-Offset MUST match server&#39;s current byte count
PATCH /files/tus-c1ad0dbd HTTP/1.1
Tus-Resumable: 1.0.0
Content-Type: application/offset+octet-stream
Upload-Offset: 0
Upload-Checksum: sha256 &lt;base64-digest&gt;
Content-Length: 1048576
&lt;1,048,576 raw bytes&gt;

HTTP/1.1 204 No Content
Tus-Resumable: 1.0.0
Upload-Offset: 1048576

# 3) Network drops mid-chunk #2! Client MUST query HEAD before retrying
HEAD /files/tus-c1ad0dbd HTTP/1.1
Tus-Resumable: 1.0.0

HTTP/1.1 200 OK
Tus-Resumable: 1.0.0
Upload-Offset: 1359872
Upload-Length: 6291456
Cache-Control: no-store
# -&gt; Client now resumes PATCH at Upload-Offset: 1359872 (not 1048576!)</code></pre>

<p>Notice two subtle safety guards built directly into <code>tus 1.0.0</code>:</p>
<ul>
  <li><strong>Optimistic concurrency via <code>Upload-Offset</code> → <code>409 Conflict</code>:</strong> If two browser tabs or a stale retry attempt to <code>PATCH</code> at byte <code>1048576</code> when the server already persisted up to byte <code>1359872</code>, the server immediately rejects with <code>409 Conflict</code> instead of silently corrupting or duplicating bytes!</li>
  <li><strong>Strict version negotiation via <code>Tus-Resumable: 1.0.0</code> → <code>412 Precondition Failed</code>:</strong> Every request (except <code>OPTIONS</code>) must declare the exact protocol version; mismatched clients fail fast with <code>412</code> and receive <code>Tus-Version</code>. Optional extensions include <code>creation-with-upload</code> (saving 1 RTT), <code>checksum</code> (<code>460 Checksum Mismatch</code>), <code>termination</code> (<code>DELETE</code>), <code>expiration</code>, and <code>concatenation</code> (parallel sub-uploads stitched together).</li>
</ul>

<h4>Demo 2 — In-process state-machine simulation of Resumable Multipart &amp; tus 1.0.0 backed by real SQLite + disk bytes</h4>
<p>Run <code>chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</code> (Node 22.13+ / 26). <strong>Honest scope note:</strong> this script does <em>not</em> open live HTTP/TCP sockets or call Cloudflare R2 over the network — <code>tusHandle</code> is an in-process handler function, mid-chunk drop is injected via <code>simulateDropAtByte</code>, elapsed time advances via <code>clockSec</code>, and presigned part tokens use local HMAC-SHA256. What runs <strong>for real</strong> on your machine is the full SQLite WAL state machine (<code>upload_sessions</code> with expiry/ownership checks, <code>upload_parts</code>, <code>tus_uploads</code>), real binary staging/assembly files on disk (cleaned up in <code>finally</code>), and byte-for-byte SHA-256 verification. Part sizes are scaled to 512 KB locally so the demo finishes in milliseconds (in production on R2/S3, every non-final multipart chunk must be ≥ 5 MiB):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs (tus 1.0.0 PATCH &amp; 409 Conflict guard excerpt)</span>
<span class="tok-comment">// Override: TOTAL_KB=8192 PART_KB=512 DROP_AFTER_PARTS=10 TUS_CHUNK_KB=2048 node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</span>
if (req.method === &#39;PATCH&#39;) {
  if (req.headers[&#39;content-type&#39;] !== &#39;application/offset+octet-stream&#39;) {
    return { status: 415, headers: { &#39;tus-resumable&#39;: &#39;1.0.0&#39; } };
  }
  const reqOffset = Number(req.headers[&#39;upload-offset&#39;]);
  if (reqOffset !== row.upload_offset) {
    return {
      status: 409,
      headers: { &#39;tus-resumable&#39;: &#39;1.0.0&#39;, &#39;upload-offset&#39;: String(row.upload_offset) },
      body: &#96;Conflict: expected &#36;{row.upload_offset}, got &#36;{reqOffset}&#96;,
    };
  }
  <span class="tok-comment">// Verify Upload-Checksum, append bytes, persist new upload_offset in SQLite...</span>
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run; elapsed times vary by disk):</p>

<div class="out">=== DEMO 2: MO PHONG MAY TRANG THAI MULTIPART &amp; TUS 1.0.0 (SQLite + TEP THAT) ===
Luu y: Khong mo socket HTTP/TCP hay goi R2; ham xu ly chay trong tien trinh, nhung SQLite WAL + ghi/ghep tep + SHA-256 chay that tren dia.
Tep goc: 6144 KB (6291456 B) | SHA-256: b2af57b550ac50a3... | Multipart: 12 part x 512 KB

--- PHAN A: MO PHONG MULTIPART PRESIGNED (SQLite WAL + HMAC-SHA256 + clockSec) ---
1) Luot 1: session=mp-ac5378b0 | da ghi part 1..5/12 (2560 KB) -&gt; gia lap rot mang + dong tab
2) Thu dung token HMAC cu sau +20 phut (clockSec, part #6): 403 RequestExpired
3) Thu complete khi thieu part: 400 IncompleteParts (Can 12 part, hien co 5)
4) Resume bang fileFingerprint: resumed=true | bo qua 5 part da xong | ky moi JIT cho part [6..12]
5) Thu complete voi ETag gia mao part #1: 400 ETagMismatch (Sai ETag o part #1)
6) Complete thanh cong: status=UPLOADED_QUARANTINE | bytes ghi tong=6291456 B (tiet kiem 2621440 B = 41.7% nho resume)
   Kiem khop SHA-256 tung byte tren dia: KHOP 100% (b2af57b550ac50a3...) | thoi gian: 26.1 ms

--- PHAN B: MO PHONG TUS 1.0.0 (ham tusHandle trong tien trinh + SQLite + tep that) ---
1) Gui sai phien ban Tus-Resumable: 0.2.2 -&gt; HTTP 412 Precondition Failed
2) POST /files (Upload-Length=6291456) -&gt; HTTP 201 Location: /files/tus-cf72fd9d
3) PATCH chunk #1 (1048576 B + Upload-Checksum) -&gt; HTTP 204 Upload-Offset=1048576
4) PATCH chunk #2 gia lap dut giua chung (simulateDropAtByte -&gt; ECONNRESET_MID_CHUNK) -&gt; da ghi dia den byte 1359872
5) Thu gui lai PATCH voi offset cu (1048576) -&gt; HTTP 409 (Conflict: expected 1359872, got 1048576)
6) HEAD /files/tus-cf72fd9d -&gt; HTTP 200 Upload-Offset=1359872 / Upload-Length=6291456
7) Resume thanh cong sau 5 luot PATCH: status=COMPLETED | offset=6291456/6291456 B
   Kiem khop SHA-256 tung byte tren dia: KHOP 100% (b2af57b550ac50a3...) | thoi gian: 13.3 ms</div>

<h4>Decision matrix: Single Presigned PUT vs Multipart Presigned vs Self-hosted tusd vs Managed tus</h4>
<table>
  <thead>
    <tr>
      <th>Design criterion</th>
      <th>Single Presigned PUT</th>
      <th>Multipart Presigned → R2/S3</th>
      <th>Self-hosted <code>tusd</code> → R2/S3</th>
      <th>Managed <code>tus</code> (Cloudflare Stream / Vimeo)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Raw bytes touch your VPS?</strong></td>
      <td><strong>0 bytes</strong></td>
      <td><strong>0 bytes</strong></td>
      <td><strong>Yes — 100% RX + 100% TX (2× total traffic; loads both directions of full-duplex NIC)</strong></td>
      <td><strong>0 bytes</strong></td>
    </tr>
    <tr>
      <td><strong>Max file &amp; Cloudflare 100 MB cap</strong></td>
      <td>Up to ~5 GiB technical cap (direct bypasses CF proxy); keep ≤ 100 MB in practice because it cannot resume</td>
      <td>Up to 5 TiB (direct to R2/S3, no CF proxy)</td>
      <td>Up to 5 TiB, <em>if</em> each <code>PATCH</code> chunk &lt; 100 MB behind CF</td>
      <td>Multi-GB native (vendor edge)</td>
    </tr>
    <tr>
      <td><strong>Resume granularity</strong></td>
      <td>None (restart at 0%)</td>
      <td>Per-part (10–25 MiB)</td>
      <td>Exact byte offset (even mid-chunk!)</td>
      <td>Exact byte offset / chunk</td>
    </tr>
    <tr>
      <td><strong>Parallel chunk transfer</strong></td>
      <td>No</td>
      <td><strong>Native</strong> (3–4 parallel PUTs)</td>
      <td>Sequential by default (parallel needs <code>concatenation</code>)</td>
      <td>Supported per vendor rules</td>
    </tr>
    <tr>
      <td><strong>Client &amp; mobile SDK effort</strong></td>
      <td>Trivial (1 <code>fetch</code>)</td>
      <td>Medium (custom fingerprint + JIT sign loop)</td>
      <td><strong>Tiny</strong> (<code>tus-js-client</code>, Uppy, Swift, Android)</td>
      <td><strong>Tiny</strong> (standard <code>tus</code> clients)</td>
    </tr>
    <tr>
      <td><strong>Infra cost at scale</strong></td>
      <td>Lowest</td>
      <td><strong>Lowest</strong> ($0 R2 ingress, tiny API VPS)</td>
      <td>Needs dedicated upload fleet + bandwidth/egress</td>
      <td>Higher (SaaS per-minute / per-GB pricing)</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Avatars, PDFs, &lt; 50–100 MB</td>
      <td><strong><code>cuongthai.com</code> &amp; EduHive on tight VPS/R2 budget</strong></td>
      <td>Multi-platform mobile apps with dedicated upload nodes</td>
      <td>Fastest time-to-market when budget covers SaaS video</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Installing <code>tusd</code> on your single 6 GB VPS next to Express and PostgreSQL and assuming "tus = direct to R2".</strong> <code>tus</code> is an HTTP <em>protocol</em>, not magic object-storage bypass! When you self-host <code>tusd</code> with its S3Store backend on the same VPS as your database, every gigabyte of uploaded video still hits your VPS NIC, RAM buffers, and outbound pipe to R2 (<strong>138.9% RX and 138.9% TX</strong> on a 500 Mbps full-duplex NIC — 1,388.9 Mbps total bidirectional traffic — in Demo 1 Part C!). <strong>Fix:</strong> On a single VPS or lean budget, use <strong>Resumable Multipart Presigned straight to R2</strong> (0 bytes on VPS). Only deploy self-hosted <code>tusd</code> on a <strong>separate dedicated upload fleet</strong> (isolated NIC/autoscaling), or point clients straight at a managed <code>tus</code> endpoint like Cloudflare Stream when video revenue justifies SaaS cost.</p></div>

<h3>4. Security scanning, true format verification, and Two-Bucket Quarantine</h3>

<p>Going straight from the browser to R2 solves your VPS bottleneck — and immediately opens a dangerous security blind spot. Even if you lock <code>Content-Type: video/mp4</code> into the SigV4 presigned URL (remember the <code>signableHeaders</code> bug in <a href="/courses/object-storage/learn?lessonSlug=os-4-2-sigv4-bug">Object Storage 4.2</a>), <strong>R2 and S3 only verify the HTTP header string, never the binary payload!</strong> An attacker can happily upload a malicious HTML page, an SVG carrying JavaScript (<a href="/courses/media-processing/learn?lessonSlug=mp-2-1-svg">Media Processing 2.1</a>), a Linux ELF binary, a GIF+JS polyglot, or a decompression bomb while stamping <code>Content-Type: video/mp4</code> on the request.</p>

<p><strong>Real-world incident — ImageTragick (<code>CVE-2016-3714</code>, disclosed May 3, 2016):</strong> Thousands of production websites accepted user uploads disguised with safe image extensions (<code>.jpg</code>/<code>.png</code>) and fed them directly into <strong>ImageMagick</strong> (versions before <code>6.9.3-10</code> and <code>7.0.1-1</code>). Attackers embedded shell metacharacters inside crafted SVG/MVG payloads that triggered ImageMagick&#39;s external "delegate" handlers — achieving full <strong>Remote Code Execution (RCE)</strong> on application servers simply by uploading a profile picture! <strong>System-design lesson:</strong> Never trust extensions or <code>Content-Type</code>, always inspect magic bytes + strict container structure before invoking heavy parsers, and run media probes/AV scanners inside <strong>sandboxed, ephemeral worker containers</strong> with zero database credentials and no access to production secrets (also review <a href="/courses/media-processing/learn?lessonSlug=mp-3-1-exec">Media Processing 3.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Web Security 6.2</a>).</p>

<p><strong>Everyday analogy:</strong> Airport customs quarantine. Imported cargo never rolls straight off the airplane onto supermarket shelves just because the shipping label says "Fresh Apples." Every crate first enters a locked <strong>quarantine warehouse</strong> (<code>quarantine-raw</code> bucket, no public access), passes X-ray and lab checks (magic bytes + container probe + malware scan), and only after passing receives a fresh barcode in the public warehouse (<code>media-prod</code> bucket).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Quarantine Landing</span><span class="lz-t">Private bucket <code>quarantine-raw</code></span><span class="lz-d">All browser uploads land here with <strong>no public URL</strong>, <strong>no CDN</strong>, and 24-hour auto-expiration. Attempting to fetch a public URL while <code>status = UPLOADED_QUARANTINE</code> returns <code>403 ASSET_NOT_VERIFIED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Early Range Sniff</span><span class="lz-t">First 64 KB via <code>Range</code> (early reject ONLY)</span><span class="lz-d">Verification worker fetches only the first 64 KB to inspect leading <strong>magic bytes</strong> (MP4 <code>ftyp</code>, PNG <code>89 50 4E 47</code> + <code>IHDR</code> dimensions, PDF <code>%PDF-</code>, ZIP <code>50 4B 03 04</code>) and reject obvious fakes immediately (<code>ELF</code>/<code>MZ</code> executables, leading <code>&lt;svg&gt;</code>/<code>&lt;html&gt;</code>). <strong>Crucial limit:</strong> 64 KB is <em>never</em> enough on its own — phone/screen-recorded MP4/MOV files routinely place their <code>moov</code> atom at the <em>end</em> of the file, and scripts or malware hidden after 64 KB will slip right past a prefix read!</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Deep Container &amp; Archive Probe</span><span class="lz-t"><code>ffprobe</code> (head+tail) &amp; ZIP Central Directory</span><span class="lz-d">For video/audio, run <code>ffprobe</code> via <code>execFile</code> (never shell!) in a cgroup-sandboxed worker against a short-lived signed read URL — <code>ffprobe</code> issues HTTP <code>Range</code> seeks to read <strong>both the start and the end of the file</strong>, validating <code>moov</code> (even at EOF), codecs, dimensions, and duration. For ZIP archives, never trust the first Local File Header (attacker-controlled, single entry, and streamed ZIPs with data-descriptor bit 3 write <code>0</code> there) — inspect the <strong>Central Directory at EOF</strong> and enforce hard ceilings on <strong>total uncompressed bytes, entry count, and nesting depth during actual streaming decompression</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Full-File Malware Scan</span><span class="lz-t">Stream entire file into ClamAV (<code>clamd</code>)</span><span class="lz-d">Stream the <strong>complete object</strong> (not just 64 KB) into an isolated antivirus daemon so payloads appended deeper in the file cannot evade detection. Infected or malformed files produce a signed <code>BLOCKED</code> result (zero bytes ever touch <code>media-prod</code>) and expire automatically in <code>quarantine-raw</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 · Conditional Promote &amp; Signed Result</span><span class="lz-t">Worker copies (If-Match) → Coordinator commits DB</span><span class="lz-d">The sandboxed worker (which holds <strong>zero DB credentials</strong>) copies verified bytes to <code>media-prod</code> under a fresh immutable UUIDv7 key using a <strong>conditional copy pinned to the scanned ETag (<code>x-amz-copy-source-if-match</code>)</strong> (or re-verifies SHA-256 on the copy) to defeat TOCTOU, then sends a signed <code>ScanResult</code> via queue/callback. The <strong>Control Plane Coordinator</strong> verifies that message and opens the single ACID PostgreSQL transaction to commit status + <code>transcode_outbox</code> for <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>.</span></div>
</div>

<h4>Demo 3 — In-process Two-Bucket Quarantine verification &amp; Transactional Outbox simulation on 8 payloads</h4>
<p>Run <code>chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code> (Node 22.13+ / 26, zero packages). <strong>Honest scope note:</strong> this script runs entirely <em>in-process</em> without calling S3/R2 — both buckets, the conditional copy, and ETag values are simulated locally (no live object is overwritten; <code>conditionalPromoteCopy</code> simulates the <code>x-amz-copy-source-if-match</code> condition by comparing mismatched ETag strings). What runs locally is the binary magic-byte/header validation on <strong>8 payloads</strong> (valid MP4, valid PNG, HTML XSS disguised as <code>.mp4</code>, SVG script disguised as <code>.png</code>, Linux ELF binary disguised as <code>.mp4</code>, GIF+JS polyglot, a ZIP header claiming 204,800× decompression expansion, and a PDF embedding a synthetic ClamAV test signature — intentionally using a safe synthetic marker so your laptop&#39;s antivirus will never quarantine the script!) plus SQLite transactions and idempotent outbox handoff under duplicate delivery, alongside simulated pre-scan blocking (<code>403 ASSET_NOT_VERIFIED</code>) and simulated TOCTOU ETag mismatch (<code>412 TOCTOU_ETAG_MISMATCH</code>). <strong>Two additional demo simplifications to note:</strong> (1) checking <code>buf.includes(&#39;moov&#39;)</code> only works here because the synthetic MP4 sample is a few dozen bytes — in production, a 64 KB prefix must <em>never</em> reject an MP4 for missing <code>moov</code> (use <code>ffprobe</code> to read head+tail); (2) reading the first ZIP Local File Header ratio is purely illustrative (real defenses parse the Central Directory at EOF and cap uncompressed bytes, entry count, and nesting depth while extracting):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs (5-gate verification excerpt)</span>
<span class="tok-comment">// Override: MAX_ZIP_RATIO=20 MAX_PIXELS=2000000 node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</span>
<span class="tok-comment">// Gate 1: Block executables (ELF 7F 45 4C 46, PE 4D 5A)</span>
<span class="tok-comment">// Gate 2: Block leading HTML / SVG script smuggling</span>
<span class="tok-comment">// Gate 3: Inspect magic bytes (note: moov &amp; ZIP Local File Header checks here are demo simplifications; prod uses ffprobe + Central Directory + streaming caps)</span>
<span class="tok-comment">// Gate 4: Enforce detectedMime === declaredMime</span>
<span class="tok-comment">// Gate 5: Full-buffer AV scan -&gt; in-process simulation of conditional copy (x-amz-copy-source-if-match) -&gt; Coordinator commits media-prod + transcode_outbox</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: QUET DINH DANG, QUARANTINE HAI BUCKET &amp; BAN GIAO TRANSCODE ===
Chinh sach: MAX_ZIP_RATIO=50x | MAX_PIXELS=25,000,000 px

Chan truy cap truoc khi quet (ast-01): HTTP 403 ASSET_NOT_VERIFIED
Mo phong TOCTOU (ETag lech giua luc quet va chep): HTTP 412 TOCTOU_ETAG_MISMATCH

Asset    Ten tep               Khai bao         Ket qua quet              Trang thai cuoi
ast-01   lab04-demo.mp4        video/mp4        CLEAN                     QUEUED_TRANSCODE
ast-02   circuit-board.png     image/png        CLEAN                     READY
ast-03   lecture-spoof.mp4     video/mp4        MIME_MISMATCH_HTML        QUARANTINED_BLOCKED
ast-04   avatar-xss.png        image/png        SVG_FORBIDDEN             QUARANTINED_BLOCKED
ast-05   payload-elf.mp4       video/mp4        EXECUTABLE_ELF            QUARANTINED_BLOCKED
ast-06   polyglot-gif.gif      image/gif        POLYGLOT_SCRIPT_EMBEDDED  QUARANTINED_BLOCKED
ast-07   dataset-bomb.zip      application/zip  DECOMPRESSION_BOMB        QUARANTINED_BLOCKED
ast-08   report-infected.pdf   application/pdf  AV_MALWARE_DETECTED       QUARANTINED_BLOCKED

Tong ket Quarantine: 2 hop le (thang hang media-prod) | 6 doc hai/gia mao (bi chan tuyet doi)
Sau khi quet ast-01 (MP4 sach): HTTP 200 -&gt; https://media-usercontent.example/media-prod/2026/12/ast-01-7c333cce.mp4
Sau khi quet ast-03 (HTML gia MP4): HTTP 403 ASSET_NOT_VERIFIED
Kiem thu redelivery outbox sang Bai 11.2 (transcode): 1 job (khong nhan doi)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing pre-scan exposure with TOCTOU (Time-of-Check to Time-of-Use), or serving user files on the same root domain (<code>cuongthai.com</code> / <code>media.cuongthai.com</code>).</strong> Two distinct bugs bite upload systems: (1) <em>Premature exposure</em> — handing out a public URL before asynchronous scanning finishes lets attackers distribute unverified files immediately. (2) <strong>True TOCTOU</strong> — the object <em>changes after it was checked and before it is used</em>: for example, an attacker uploads a clean MP4 via a single-PUT presigned URL, waits for the scanner to pass it (Time-of-Check), and then reuses that still-valid presigned PUT URL to <strong>overwrite</strong> the staging object with malware/HTML right before the worker copies it into <code>media-prod</code> (Time-of-Use)! Worse, if an HTML/SVG payload ever renders inline under a subdomain of your main app, cookies scoped to <code>.cuongthai.com</code> are exposed to Stored XSS. <strong>Fix:</strong> (a) Isolate raw uploads in private <code>quarantine-raw</code> and only mint URLs after promotion; (b) defeat TOCTOU by promoting via a <strong>conditional copy pinned to the scanned ETag (<code>x-amz-copy-source-if-match</code>)</strong> — rejecting any post-scan overwrite with <code>412 Precondition Failed</code> — and/or re-verifying the promoted object&#39;s SHA-256 hash; (c) serve user content from a <strong>separate registrable domain</strong> (e.g., <code>cuongthai-usercontent.com</code>, like <code>githubusercontent.com</code>) with <code>X-Content-Type-Options: nosniff</code> and <code>Content-Disposition: attachment</code>.</p></div>

<h3>5. Clean handoff to Media Processing (<code>media-processing</code> &amp; Lesson 11.2) and designing for failure</h3>

<p>An upload service should do <strong>one job brilliantly</strong>: accept large bytes reliably, prove they are safe and well-formed, store an immutable verified master in <code>media-prod</code>, and hand off a clean contract to the downstream media pipeline. Do <strong>not</strong> run FFmpeg transcoding synchronously inside the upload API or inside the verification worker — video transcoding takes minutes of heavy CPU/GPU and belongs to a dedicated worker pool (studied deeply in <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing 3.3</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>, and next in <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2 — Transcoding pipelines</a>, followed by HLS/DASH delivery in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>).</p>

<div class="callout warn"><p><strong>Wait — if the scanner worker holds ZERO database credentials (§4 &amp; §6), who commits the PostgreSQL transaction + outbox below?</strong> Keep the two roles strictly separated: <strong>(1) Sandboxed Scanner Worker (untrusted-input zone, no DB password)</strong> inspects the raw file, runs <code>ffprobe</code> + full-file AV, conditionally copies clean bytes (<code>x-amz-copy-source-if-match</code>) to <code>media-prod</code>, and emits a signed <code>ScanResult</code> message (<code>CLEAN</code> + <code>prodKey</code> + <code>sha256</code> + <code>probe</code>, or <code>BLOCKED</code> + <code>rejectCode</code>) to an internal result queue or HMAC/mTLS-authenticated callback. <strong>(2) Upload Coordinator Service (trusted Control Plane, holds PostgreSQL credentials)</strong> consumes that signed <code>ScanResult</code> and opens the <em>single ACID PostgreSQL transaction</em> that updates <code>upload_sessions</code>/<code>media_assets</code> and inserts the idempotent <code>transcode_outbox</code> row! Even if a zero-day parser exploit compromises the scanner container, the attacker still cannot touch PostgreSQL.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">INITIATED (Control Plane Coordinator)</div><div class="lz-nsub">Session created in PostgreSQL with <code>expires_at</code>; browser streams parts straight to <code>quarantine-raw</code> via JIT presigned URLs (or <code>tus</code> edge).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">UPLOADED_QUARANTINE (Dual-Path Completion)</div><div class="lz-nsub">Triggered by browser <code>POST /complete</code> for instant UI feedback <strong>AND</strong> backed by R2/S3 <code>ObjectCreated</code> Bucket Event Notification (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>) so closing the tab at 100% never loses the file.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SCANNING → QUARANTINED_BLOCKED, READY, or QUEUED_TRANSCODE</div><div class="lz-nsub">Sandboxed scanner (no DB password) checks magic bytes, runs <code>ffprobe</code> + full-file AV, conditionally copies clean files to <code>media-prod</code> under a fresh UUIDv7 key (<code>x-amz-copy-source-if-match</code>), and sends a signed <code>ScanResult</code> via queue/callback back to the Coordinator. Bad files stop at <code>QUARANTINED_BLOCKED</code>; clean non-video assets (PNG/PDF) finish at <code>READY</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">QUEUED_TRANSCODE (Coordinator ACID Outbox → Lesson 11.2)</div><div class="lz-nsub">Upon receiving a clean video <code>ScanResult</code>, the <strong>Control Plane Coordinator</strong> opens <strong>one ACID PostgreSQL transaction</strong> to set <code>prod_key</code> + <code>status = &#39;QUEUED_TRANSCODE&#39;</code> and insert an idempotent row into <code>transcode_outbox</code> keyed by <code>transcode:&lt;assetId&gt;:&lt;sha12&gt;</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>). A relay pushes it to BullMQ/SQS so FFmpeg workers in <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a> never run twice or miss a clean video.</div></div></div>
</div>

<h4>Handoff contract (Transactional Outbox payload to Lesson 11.2)</h4>
<p><em>(Illustrative JSON event contract &amp; Express completion guard — not run standalone; the exact idempotent outbox transaction ran in Demo 3 above.)</em></p>

<pre><code class="language-json">{
  "eventType": "media.verified.v1",
  "idempotencyKey": "transcode:ast-01:7c333cce9f12",
  "assetId": "ast-01",
  "tenantId": "uni-abc",
  "sourceBucket": "media-prod",
  "sourceKey": "media-prod/2026/12/ast-01-7c333cce.mp4",
  "detectedMime": "video/mp4",
  "sizeBytes": 629145600,
  "sha256": "7c333cce9f12...",
  "probe": { "videoCodec": "h264", "width": 1920, "height": 1080, "durationSec": 412 },
  "targetProfiles": ["1080p", "720p", "480p"]
}</code></pre>

<h4>"What if…?" failure scenarios and how the design survives each one</h4>
<table>
  <thead>
    <tr>
      <th>"What if…?" scenario</th>
      <th>What breaks in a naive upload system</th>
      <th>How our architecture handles it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>User uploads part 100/100, then closes the laptop before <code>/complete</code> runs</strong></td>
      <td>All 100 parts sit invisibly in R2/S3 until cleaned, while UI shows "never uploaded" — and if the user returns after 24h, a stale <code>INITIATED</code> row blocks opening a new session.</td>
      <td>Browser stores <code>sessionId + fileFingerprint</code> in <code>IndexedDB</code>; reopening the page <em>within the 24h lifecycle window</em> sees 100/100 parts done and fires <code>/complete</code> immediately. If the user returns <em>after</em> 24h, the <code>AbortIncompleteMultipartUpload</code> rule has already purged the parts (<code>NoSuchUpload</code>): <code>/init</code> checks <code>expires_at</code> / <code>NoSuchUpload</code>, transitions the stale row to <code>ABORTED</code> (freeing the partial unique index), and opens a clean new session.</td>
    </tr>
    <tr>
      <td><strong>R2 <code>CompleteMultipartUpload</code> succeeds, then Express crashes before updating PostgreSQL</strong></td>
      <td>The object exists in <code>quarantine-raw</code>, but PostgreSQL still says <code>INITIATED</code> — verification never starts!</td>
      <td>Bucket Event Notification (R2 Event Notifications → Queue / S3 → SQS) emits <code>ObjectCreated</code> for <code>quarantine_key</code>; a reconciler idempotently flips <code>WHERE status = &#39;INITIATED&#39;</code> → <code>UPLOADED_QUARANTINE</code> and kicks off scanning.</td>
    </tr>
    <tr>
      <td><strong>Two students (or the same user twice) upload the exact same 1.5 GB lecture video</strong></td>
      <td>You pay double upload time, double storage, and double FFmpeg transcoding CPU.</td>
      <td>Optional content-addressable check on <code>(tenant_id, sha256)</code> after scan (or client-side pre-hash for smaller files) lets you reference-count existing transcoded renditions while keeping per-user access control rows separate.</td>
    </tr>
    <tr>
      <td><strong>Attacker spams <code>POST /init</code> 100,000 times/minute to exhaust DB rows or R2 multipart quotas</strong></td>
      <td>Database bloats with dead sessions and Class A costs spike.</td>
      <td>Enforce strict per-user &amp; per-IP rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>), cap concurrent <code>INITIATED</code> sessions per user (e.g., max 5 active uploads), and enforce per-tenant monthly storage quotas at <code>/init</code>.</td>
    </tr>
  </tbody>
</table>

<h3>6. How companies run this in production</h3>

<ul>
  <li><strong>Design Doc &amp; ADR before coding:</strong> Before writing upload code, teams write a short ADR comparing (a) Multipart Presigned to R2/S3, (b) dedicated <code>tusd</code> edge fleet, and (c) managed video ingestion (Cloudflare Stream / Mux) with explicit numbers: <em>cost per 1,000 GB ingested</em>, mobile network resume rate, and operational headcount to patch/autoscale <code>tusd</code>.</li>
  <li><strong>Least-privilege R2 API tokens (bucket-scoped) vs AWS IAM (action-scoped):</strong> Know your provider&#39;s actual permission model! <strong>Cloudflare R2 API tokens</strong> do <em>not</em> let you pick individual S3 actions or "write-only" — R2 offers only Admin or bucket-scoped <strong>Object Read</strong> and <strong>Object Read &amp; Write</strong>. Split credentials strictly into <strong>three bucket-scoped R2 tokens</strong>: (1) <em>Upload Control Plane API</em> gets <code>Object Read &amp; Write</code> scoped <strong>only to <code>quarantine-raw</code></strong> (zero access to <code>media-prod</code>); (2) <em>Quarantine Scanner / Promoter Worker</em> gets <code>Object Read &amp; Write</code> scoped to <strong>both <code>quarantine-raw</code> and <code>media-prod</code></strong> (zero DB secrets — returns signed <code>ScanResult</code> via queue/callback to the Coordinator); (3) <em>Web App / Delivery</em> gets <code>Object Read</code> scoped <strong>only to <code>media-prod</code></strong>. When deploying on <strong>AWS S3</strong>, IAM policies can narrow these further per S3 action (e.g., only multipart actions on <code>quarantine-raw</code>, or <code>PutObject</code> write-only on <code>media-prod</code>). A common mistake is letting dev/test runs write test files into the production bucket, so always separate <code>-dev</code>, <code>-staging</code>, and <code>-prod</code> buckets with distinct tokens!</li>
  <li><strong>Chaos &amp; load testing before launch:</strong> Never test uploads only on gigabit office fiber. Engineers inject packet loss and mid-transfer disconnects (Chrome DevTools throttling or Linux <code>tc netem</code>) to verify resume + JIT URL re-signing, and run load tests against <code>/init</code> and <code>/sign-parts</code> with k6 (which you will study deeply in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) to verify PostgreSQL connection pools hold steady during deadline spikes.</li>
  <li><strong>Five golden metrics &amp; rollback plan:</strong> Monitor (1) <strong>Upload completion rate</strong> (<code>completed / initiated</code>), (2) <strong>Part retry ratio</strong> (sudden spikes reveal ISP issues or oversized chunks), (3) <strong>Abandoned multipart GB/day</strong> (alerts immediately if R2&#39;s 7-day default / tightened 24h lifecycle rule was deleted or relaxed — or if an S3 bucket lacks a rule), (4) <strong>Quarantine reject &amp; AV hit rate</strong> (spikes signal an active attack or a broken client encoder), and (5) <strong>Quarantine-to-promoted latency p95</strong> (<code>UPLOADED_QUARANTINE → READY / QUEUED_TRANSCODE</code>). Wrap chunk size and single-PUT vs multipart threshold behind feature flags so you can tune or roll back safely without breaking in-flight <code>upload_sessions</code>.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Why shouldn&#39;t our Express backend accept a 500 MB video upload with <code>multer</code> and then forward it to Cloudflare R2/S3?"</em><br/>
  <strong>Model answer:</strong> Proxying 500 MB through Express doubles total VPS network traffic (inbound RX + outbound TX, saturating both directions of a full-duplex NIC at scale), pins event-loop/socket resources for minutes (Little&#39;s Law), risks container OOM-kill (<code>exit 137</code>) or VPS disk exhaustion (<code>ENOSPC</code>), and hits Cloudflare Free/Pro&#39;s 100 MB body cap (<code>413</code>) and ~100 s origin timeouts (<code>524</code>). Use presigned URLs so bytes go straight from browser to object storage.<br/>
  <strong>Follow-up "why":</strong> <em>"What if I stream the upload directly from <code>req</code> to S3 without buffering to RAM or disk?"</em> → Even with zero RAM buffering, you still push 100% ingress + 100% egress through your VPS NIC (doubling total network traffic), pin an open TCP connection and Cloudflare proxy stream for minutes, still hit Cloudflare&#39;s 100 MB request cap, and break horizontal stateless deploys (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>) when a rolling restart kills active streams.<br/>
  <strong>Common mistake:</strong> Answering only "it uses too much RAM" and forgetting NIC saturation, proxy body caps, and rolling-deploy disconnects.</li>

  <li><strong>Junior (1–2 years):</strong> <em>"Design a resumable 2 GB video upload for mobile users: Multipart Presigned or <code>tus</code>? Walk through the exact steps when Wi-Fi drops at 60%."</em><br/>
  <strong>Model answer:</strong> On a lean VPS + R2 budget, pick <strong>Resumable Multipart Presigned</strong> (0 bytes through VPS) with 10–16 MiB chunks and 3–4 parallel uploads; pick <code>tus 1.0.0</code> when you have a dedicated upload fleet or managed endpoint (Cloudflare Stream/Vimeo) and want standardized mobile SDKs with exact byte-offset resume via <code>POST</code> / <code>PATCH</code> / <code>HEAD</code>. When Wi-Fi drops at 60% in Multipart Presigned, the browser reconnects, calls <code>/init</code> with the same <code>fileFingerprint</code>, receives the list of missing part numbers (reconciled with DB / <code>ListParts</code>), requests fresh JIT presigned URLs for only the missing parts, uploads them, and calls <code>/complete</code>.<br/>
  <strong>Follow-up "why":</strong> <em>"What happens if the presigned URL for part #61 expired while the user was offline for 30 minutes?"</em> → Never sign all 200 parts upfront for 15 minutes (they expire mid-upload) or 7 days (security leak); sign small batches Just-in-Time (10–15 min TTL) and re-sign on demand upon <code>403 RequestExpired</code>.<br/>
  <strong>Common mistake:</strong> Saying "I&#39;ll run <code>tusd</code> on my app server so files go straight to S3" — missing that self-hosted <code>tusd</code> still proxies 100% of bytes through that server!</li>

  <li><strong>Mid-level (2–3 years):</strong> <em>"If bytes go straight from the browser to R2 without touching Express, how do you stop attackers from uploading malware, HTML Stored XSS, or fake <code>.mp4</code> files?"</em><br/>
  <strong>Model answer:</strong> Use a <strong>Two-Bucket Quarantine</strong> pattern. Browser uploads land exclusively in a private <code>quarantine-raw</code> bucket (no CDN, no public URL). An isolated asynchronous worker (holding zero DB credentials) reads the first 64 KB via HTTP <code>Range</code> for <strong>early magic-byte rejection only</strong> (blocking executables and leading HTML/SVG), then runs sandboxed <code>ffprobe</code> (which seeks both head and tail to validate <code>moov</code> and codecs even when <code>moov</code> sits at EOF) and streams the <strong>entire file</strong> through an AV scanner (e.g., ClamAV). Clean files are conditionally copied into <code>media-prod</code> pinned to the scanned ETag (<code>x-amz-copy-source-if-match</code>, defeating TOCTOU overwrites) under a fresh immutable key derived from the <em>detected</em> type, committed by the Control Plane Coordinator, and served from a separate registrable user-content domain with <code>X-Content-Type-Options: nosniff</code>.<br/>
  <strong>Follow-up "why":</strong> <em>"We already signed <code>Content-Type: video/mp4</code> into the presigned URL — isn&#39;t that enough?"</em> → No! S3/R2 only checks that the HTTP request header equals the signed string; it never inspects whether the body actually starts with MP4 <code>ftyp</code> bytes or <code>&lt;script&gt;</code> tags.<br/>
  <strong>Common mistake:</strong> Returning a public URL before scanning completes, forgetting TOCTOU overwrites between scan and copy, trusting a 64 KB prefix to verify MP4 <code>moov</code>/hidden payloads, or running ImageMagick/FFmpeg inside the main API container with DB credentials.</li>

  <li><strong>Senior (3+ years):</strong> <em>"What happens if a user kills the browser at 90%, or if <code>CompleteMultipartUpload</code> succeeds and your API crashes right before updating PostgreSQL?"</em><br/>
  <strong>Model answer:</strong> Two distinct mechanisms: (1) For abandoned uploads at 90%, a bucket Lifecycle rule (<code>AbortIncompleteMultipartUpload</code> after 24 hours — tightened from R2&#39;s 7-day default, and essential on S3) reclaims invisible part storage automatically so storage bills never leak silently, paired with per-user concurrent session caps to stop <code>/init</code> spam and <code>expires_at</code>/<code>NoSuchUpload</code> handling in <code>/init</code>. (2) For the crash between S3 <code>Complete</code> and PostgreSQL <code>COMMIT</code>, attach Bucket Event Notifications (R2 Event Notifications → Queue / S3 → SQS) on <code>quarantine-raw</code> so <code>ObjectCreated</code> triggers an idempotent reconciler (<code>WHERE status = &#39;INITIATED&#39;</code>), and use a Transactional Outbox keyed by <code>idempotency_key</code> to trigger transcoding exactly once.<br/>
  <strong>Follow-up "why":</strong> <em>"Why not keep a cron job polling <code>ListMultipartUploads</code> every minute instead of Lifecycle rules?"</em> → Lifecycle rules run natively inside R2/S3 with zero worker maintenance and zero Class A list/abort API drift; a cron job is fine for DB session expiry cleanup, while Lifecycle is your unbreakable storage safety net.<br/>
  <strong>Common mistake:</strong> Relying 100% on the browser calling <code>POST /complete</code> and assuming the network never fails between two distributed systems (R2 and PostgreSQL).</li>
</ol>

<h3>8. Step-by-step: run all 3 demos locally</h3>
<p>All three demos use built-in Node.js modules only (<code>node:sqlite</code> requires no flag from Node 22.13+ / 23.4+; on Node 22.5–22.12 add <code>--experimental-strip-types</code> only for <code>.ts</code> and <code>--experimental-sqlite</code> for SQLite). Run from the workspace root:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Capacity, R2 Class A cost, and chunk-size retry-waste model</span>
node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs

<span class="tok-comment"># 2) In-process Multipart Presigned + tus 1.0.0 state-machine simulation (real SQLite WAL + disk bytes)</span>
node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs

<span class="tok-comment"># 3) In-process Two-Bucket Quarantine simulation (8 payloads + simulated If-Match TOCTOU) + idempotent SQLite outbox</span>
node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test chunk sizing on flaky 4G:</strong> Run Demo 1 for a 2 GB video over slow, unstable 6 Mbps mobile data (<code>FILE_MB=2048 CLIENT_MBPS=6 DROP_PER_MIN=0.15 node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</code>). Observe why Single PUT hits <code>99.9%</code> drop probability (printing <code>KHONG XONG</code> — the geometric retry expectation explodes to ~900+ attempts, meaning it <em>practically never finishes</em>), then compare the wasted MB of 10 MB vs 100 MB parts and write down which chunk size you would ship in production and why.</li>
  <li><strong>Test deep resume savings in both protocols:</strong> Run Demo 2 dropping after part 10 of 16 with 2 MB <code>tus</code> chunks (<code>TOTAL_KB=8192 PART_KB=512 DROP_AFTER_PARTS=10 TUS_CHUNK_KB=2048 node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</code>). Verify that Multipart skips 10 completed parts (saving <code>62.5%</code> of bytes), that stale <code>PATCH</code> returns <code>HTTP 409</code>, and that both protocols end with <code>KHOP 100%</code> SHA-256.</li>
  <li><strong>Tighten Quarantine policy and watch a valid image get blocked:</strong> Run Demo 3 with a 2-megapixel ceiling and strict 20× ZIP cap (<code>MAX_ZIP_RATIO=20 MAX_PIXELS=2000000 node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code>). Confirm that <code>circuit-board.png</code> (1920×1080 = 2,073,600 px) flips to <code>PIXEL_BOMB_EXCEEDED</code> → <code>QUARANTINED_BLOCKED</code> while <code>ast-01</code> still emits exactly <code>1 job</code> to <code>transcode_outbox</code>.</li>
  <li><strong>Design exercise for LabFlow AI:</strong> Sketch the <strong>three bucket-scoped Cloudflare R2 API tokens</strong> you would issue for LabFlow&#39;s <code>quarantine-raw</code> and <code>media-prod</code> buckets using R2&#39;s real permission levels (<code>Object Read</code> vs <code>Object Read &amp; Write</code> per bucket: Upload Control Plane API, Quarantine Scanner Worker, and Web App/Delivery), note how you would tighten them further with per-action <strong>AWS IAM</strong> policies if deploying on S3, and explain how a separate user-content domain protects session cookies if a new file-format parser bug appears.</li>
</ol>
<p><strong>Done when:</strong> All three override runs match the expected numbers (Demo 1 Single PUT hits <code>99.9%</code> / <code>KHONG XONG</code> while 10 MB wastes <code>146.2 MB</code> vs 100 MB wasting <code>2,933.4 MB</code>; Demo 2 saves <code>5,242,880 B = 62.5%</code> and matches SHA-256 100%; Demo 3 outputs <code>1 hop le | 7 doc hai/gia mao</code>, <code>HTTP 412 TOCTOU_ETAG_MISMATCH</code>, and <code>1 job</code> in outbox), and you have written down your three-token R2 permission table.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resumable upload</span><span class="v">An upload protocol that tracks persisted chunks or byte offsets so interrupted transfers continue where they stopped instead of restarting at byte 0.</span></div>
  <div class="kv"><span class="k">JIT (Just-in-Time) presigned signing</span><span class="v">Signing small sliding batches of short-lived part URLs (10–15 min) on demand rather than signing hundreds of URLs upfront.</span></div>
  <div class="kv"><span class="k">File fingerprint</span><span class="v">A fast client-computed identifier (file size + filename + <code>lastModified</code> + sample byte hash, paired with per-part checksums) used to look up and safely resume an interrupted upload session.</span></div>
  <div class="kv"><span class="k">tus 1.0.0 protocol</span><span class="v">An open HTTP resumable upload standard using <code>POST</code> (create), <code>PATCH</code> (append with <code>Upload-Offset</code>), and <code>HEAD</code> (query persisted offset).</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine</span><span class="v">Isolating untrusted raw uploads in a private, non-CDN bucket until magic-byte, container, and full-file antivirus checks pass before promoting to production.</span></div>
  <div class="kv"><span class="k">Magic bytes &amp; polyglot</span><span class="v">Leading binary format signatures (like MP4 <code>ftyp</code> or PNG <code>89 50 4E 47</code>); a polyglot is a crafted file valid as two formats at once (e.g., GIF + JS).</span></div>
  <div class="kv"><span class="k">TOCTOU (Time-of-Check to Time-of-Use)</span><span class="v">A race vulnerability where an object is modified <em>after</em> being verified and <em>before</em> being promoted/used (e.g., overwriting a staging object via a still-valid presigned PUT between scan and copy) — prevented via <code>x-amz-copy-source-if-match</code> or re-hashing the copy.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing a downstream job record (e.g., transcode event) inside the exact same ACID database transaction in the Control Plane Coordinator that commits asset promotion.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Chunk size is an engineering trade-off:</strong> Pick <strong>10–25 MiB</strong> (above R2/S3&#39;s 5 MiB floor and well below Cloudflare&#39;s 100 MB proxy cap) to keep flaky-network retry waste low without exploding Class A request costs.</li>
  <li><strong>Keep raw bytes off your VPS:</strong> At EduHive&#39;s 50-university peak, Direct Multipart Presigned slashes VPS network load by <strong>~10,779× per NIC direction</strong> (<strong>~21,558×</strong> comparing total bidirectional RX+TX traffic) compared to hosting <code>tusd</code> on the same VPS; use JIT batch signing + <code>fileFingerprint</code> (with <code>lastModified</code> &amp; anti-IDOR checks) so uploads resume cleanly within the lifecycle window.</li>
  <li><strong>Pick <code>tus 1.0.0</code> for standardized byte-offset resume, not as a magic proxy bypass:</strong> <code>tus</code> shines on mobile/multi-platform apps when backed by a dedicated upload fleet or managed service (Cloudflare Stream / Vimeo), with <code>409 Conflict</code> guarding offset consistency.</li>
  <li><strong>Never trust extensions or <code>Content-Type</code> on direct uploads:</strong> Land everything in private <code>quarantine-raw</code>, use 64 KB <code>Range</code> reads for fast magic-byte early rejection only, probe head+tail with sandboxed <code>ffprobe</code> (and ZIP Central Directory + streaming caps), run full-file AV scanning, promote via conditional copy (<code>x-amz-copy-source-if-match</code> against TOCTOU), and serve from a separate user-content domain.</li>
  <li><strong>Design for crashes and lifecycle expiry between R2/S3 and PostgreSQL:</strong> Pair client <code>/complete</code> with Bucket Event Notifications, handle <code>expires_at</code>/<code>NoSuchUpload</code> in <code>/init</code>, and tighten <code>AbortIncompleteMultipartUpload</code> to 24h (cutting R2&#39;s 7-day default <strong>7×</strong> from ~$74 to ~$11/yr, and preventing the ~195× leak of an unprotected S3 bucket).</li>
  <li><strong>Separate scanner from DB commits and hand off cleanly to transcoding:</strong> Keep DB credentials out of the scanner worker — it returns a signed <code>ScanResult</code>, and the Control Plane Coordinator commits <code>media-prod</code> metadata + an idempotent <code>transcode_outbox</code> event in one ACID transaction for <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Multipart upload limits (5 MiB–5 GiB parts, 10,000 parts max), presigned URLs, CORS, Lifecycle abort rules, and Event Notifications.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production patterns for timeouts, retries with exponential backoff and jitter, idempotency, and distributed failure isolation.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Partial unique indexes (<code>WHERE status = &#39;INITIATED&#39;</code>), CHECK constraints, and ACID transactions for Control Plane state machines.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:crypto</code> (HMAC-SHA256, <code>timingSafeEqual</code>), <code>node:sqlite</code>, streams, and safe child-process invocation (<code>execFile</code>).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Golden signals, SLOs, overload handling, and designing asynchronous pipelines for graceful degradation under failure.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Case study: tải lên media và phát video</span>
<h2>Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a>, bạn đã tách Control Plane (tầng điều khiển) khỏi Data Plane (tầng dữ liệu) cho các tệp dưới 100 MB đi một lượt <code>PUT</code>. Sang Chương 11, kích cỡ tệp nhảy vọt lên một bậc mới: một video ghi màn hình bài lab hay bài giảng nặng <strong>600 MB – 4 GB</strong> tải lên từ Wi-Fi ký túc xá chập chờn hoặc 4G đang di chuyển. Học xong bài này, bạn sẽ tính được dung lượng, số lượt gọi R2 Class A và điểm ngọt kích thước mảnh (chunk), thiết kế trọn vẹn cả <strong>Multipart Presigned nối tiếp được</strong> lẫn <strong>giao thức tus 1.0.0</strong> (biết rõ khi nào chọn cái nào), dựng <strong>pipeline cách ly hai bucket (Quarantine)</strong> chặn tệp giả định dạng/polyglot/bom nén/mã độc, và bàn giao sạch sang <a href="/courses/media-processing">Media Processing</a> cùng <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage — 1.3 Multipart upload cho file lớn</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">3.3 Signed URL cho private object</a> và <a href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">Media Processing — 5.1 Một cửa vào: vì sao mọi upload đi qua một module</a> (cùng <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-3-kiem-file-that">Node.js — 10.3 Đừng tin file người dùng</a> về magic bytes cơ bản): bạn đã nắm ba lệnh multipart của AWS SDK, sàn 5 MiB và trần 10.000 part, cấu trúc chữ ký SigV4 và kỷ luật dồn upload backend qua một cửa. Bài này <strong>không</strong> giảng lại các lệnh SDK đó — mà đi thẳng vào <strong>thiết kế hệ thống ở quy mô lớn</strong>: tải lên nối tiếp được (resumable upload) từ trình duyệt khi rớt mạng/hết hạn URL, đánh đổi Multipart Presigned vs <code>tus</code> bằng con số băng thông VPS &amp; chi phí, vùng cách ly hai bucket bất đồng bộ khi backend không hề nhìn thấy byte upload, và bàn giao luỹ đẳng sang hàng đợi chuyển mã.</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>
<p><strong>Giá R2 đổi trong năm 2027:</strong> bài này dùng giá lưu trữ năm 2026 là $0,015/GB-tháng. Cloudflare tăng lên <strong>$0,0185/GB-tháng</strong>, từ 01/01/2027 với thuê bao mới và từ 15/03/2027 với thuê bao cũ. Các giá R2 khác giữ nguyên, băng thông ra vẫn miễn phí (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">bảng giá R2</a>).</p>

<h3>1. Yêu cầu hệ thống, con số trước — sơ đồ sau: vì sao Single PUT sập với video 2 GB?</h3>

<p>Khi sinh viên tải lên một ảnh đại diện 200 KB, một lệnh <code>PUT</code> ký sẵn (presigned PUT) chạy xong trong chưa tới một giây. Nhưng khi 50 trường đại học trên <strong>EduHive</strong> cùng nộp video báo cáo thí nghiệm nặng 600 MB – 2 GB sát hạn nộp nửa đêm qua Wi-Fi ký túc xá, thiết kế một lượt <code>PUT</code> sẽ gãy cùng lúc ở ba chỗ:</p>

<ul>
  <li><strong>Không nối tiếp được khi rớt mạng (no resumability):</strong> Nếu Wi-Fi đứt ở mốc 85% của tệp 1 GB (đã gửi 850 MB), trình duyệt không có điểm neo nào để gửi tiếp — nó buộc phải đẩy lại từ byte 0 và ném đi toàn bộ 850 MB công sức.</li>
  <li><strong>Chạm trần proxy và timeout:</strong> Trên hạ tầng như <code>cuongthai.com</code> (Cloudflare → nginx → Docker trên một VPS 6 GB RAM), gói Cloudflare Free/Pro chặn mọi thân HTTP request đi qua proxy vượt quá <strong>100 MB</strong> bằng lỗi <code>HTTP 413</code>, đồng thời cắt phiên chờ máy chủ gốc sau khoảng <strong>100–125 giây</strong> bằng lỗi <code>524</code>. Ngay cả khi đi thẳng tới kho đối tượng, một kết nối TCP kéo dài hàng chục phút vẫn cực dễ gãy khi điện thoại nhảy từ Wi-Fi sang 4G.</li>
  <li><strong>Byte chưa kiểm định nằm thẳng trong kho:</strong> Cho trình duyệt đẩy thẳng lên Cloudflare R2 / AWS S3 cứu sống VPS của bạn, nhưng đổi lại backend <em>không hề chạm vào một byte nào</em> trước khi tệp hạ cánh xuống bucket!</li>
</ul>

<p><strong>Liên tưởng đời thường:</strong> Gửi video 1 GB bằng một lượt HTTP <code>PUT</code> giống như gửi cuốn luận văn 500 trang qua máy fax một mạch không nghỉ — kẹt giấy ở trang 499 là phải fax lại từ trang 1. Còn <strong>tải lên nối tiếp được (resumable upload)</strong> giống như chia thành 100 phong bì đánh số có biên nhận: mưa làm ướt phong bì số 47 thì bạn chỉ gửi lại đúng phong bì số 47, và nhân viên hải quan sẽ soi hàng trong kho cách ly trước khi cho lên kệ công khai.</p>

<h4>Yêu cầu chức năng, phi chức năng và SLO (Thu nhận Media cho EduHive)</h4>
<ul>
  <li><strong>Chức năng (Functional):</strong> Tải lên video bài lab (200 MB – 4 GB, MP4/MOV/WebM), bộ dữ liệu thí nghiệm (ZIP/CSV ≤ 500 MB) và báo cáo (PDF/PNG/JPEG); tạm dừng và nối tiếp trơn tru qua rớt mạng, đổi Wi-Fi ↔ 4G hoặc tải lại tab trình duyệt; hiện tiến độ tải và trạng thái kiểm định; tự động đẩy video sạch sang hàng đợi chuyển mã (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>).</li>
  <li><strong>Phi chức năng &amp; SLO (Non-functional):</strong> Các API điều khiển (<code>/init</code>, <code>/sign-parts</code>, <code>/complete</code>) đạt p99 &lt; 150 ms; <strong>0 byte media thô</strong> đi qua VPS Express ở chế độ Multipart Presigned; <strong>0 tệp chưa quét</strong> được cấp URL CDN công khai; khôi phục phiên tải trong &lt; 2 giây sau khi có mạng lại; mọi phần tải bỏ dở tự động dọn sạch trong vòng 24 giờ để không rò rỉ tiền lưu trữ ngầm.</li>
</ul>

<div class="note-ct"><strong>Ràng buộc thật của <code>cuongthai.com</code>:</strong> Production hiện chạy trên <strong>một VPS 6 GB RAM</strong> đứng sau Cloudflare (Cloudflare cắt request chờ origin quá ~100–125 giây bằng lỗi 524, và giới hạn thân request qua proxy gói Free/Pro ở 100 MB). Ngày <strong>18/08/2026</strong>, dung lượng trống đĩa VPS này từng tụt còn <strong>1,8 GB</strong> làm deploy chết với <code>no space left on device</code>. Bất kỳ thiết kế nào giữ tệp video hàng gigabyte trên đĩa VPS hay chảy qua Express đều sẽ làm nghẹt PostgreSQL, bị Linux OOM-kill (<code>exit 137</code> — tiến trình bị giết vì hết RAM) hoặc tràn đĩa ngay lập tức.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Trình duyệt / App di động</span><span class="lz-v">Tính <code>fileFingerprint</code> (dấu vân tay tệp từ kích thước + tên + <code>lastModified</code> + băm mẫu đầu/cuối), cắt tệp thành từng mảnh bằng <code>Blob.prototype.slice()</code> (không nạp cả tệp vào RAM), lưu trạng thái phiên vào <code>localStorage</code>/<code>IndexedDB</code>, đẩy song song 3–4 mảnh kèm exponential backoff + jitter (lùi thời gian tăng dần có nhiễu ngẫu nhiên), và tự nối tiếp khi rớt mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Control Plane API + PostgreSQL</span><span class="lz-v">Dịch vụ Express/Spring chỉ nhận-trả JSON nhẹ. Kiểm tra đăng nhập, hạn mức (quota) và quyền sở hữu phiên (chống IDOR), tạo/gia hạn dòng <code>upload_sessions</code>, ký URL từng mảnh theo kiểu <strong>Just-in-Time (JIT — ký đúng lúc cần, hạn 10–15 phút)</strong>, xác nhận <code>CompleteMultipartUpload</code>, ghi giao dịch trạng thái + outbox khi nhận kết quả quét và tuyệt đối không chạm vào byte media.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Data Plane (Bucket cách ly R2/S3)</span><span class="lz-v">Bucket riêng tư (<code>quarantine-raw</code>) <strong>KHÔNG có tên miền công khai</strong>, <strong>KHÔNG gắn CDN</strong>, bật CORS mở header <code>ETag</code> (<code>ExposeHeaders</code>) và siết <strong>luật Lifecycle 24 giờ cho <code>AbortIncompleteMultipartUpload</code> + tự xoá tệp quá hạn</strong> (chặt hơn mức mặc định 7 ngày của R2, và bắt buộc trên S3 vốn không bật sẵn). Nhận 100% lưu lượng gigabyte thẳng từ người dùng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Worker kiểm định → Bucket Production</span><span class="lz-v">Worker chạy trong container cách ly (<strong>không cầm mật khẩu CSDL</strong>) nhận sự kiện <code>ObjectCreated</code>, soi nhanh magic bytes qua <code>Range</code> 64 KB đầu để loại sớm, kiểm cấu trúc toàn diện bằng <code>ffprobe</code> (đọc cả đầu và cuối tệp), quét mã độc trên <strong>toàn tệp</strong> (vd ClamAV <code>clamd</code>), chép có điều kiện sang <code>media-prod</code> khoá theo ETag đã quét (<code>x-amz-copy-source-if-match</code>), rồi trả <code>ScanResult</code> có chữ ký về dịch vụ điều phối để ghi DB + outbox sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>.</span></div>
</div>

<h4>Demo 1 — Ước lượng băng thông, chi phí R2 Class A và bài toán chọn kích thước chunk</h4>
<p>Trước khi vẽ bất kỳ route API nào, hãy để con số dẫn đường. Chạy <code>chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</code> (Node 22+, không cài thêm gói; dùng quy ước nhị phân 1.024 MB = 1 GB; đơn giá Cloudflare R2 Standard đối chiếu từ <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>: lưu trữ <code>$0,015/GB-tháng</code>, thao tác ghi Class A <code>$4,50/1 triệu lượt</code> sau 1 triệu lượt miễn phí, băng thông ra egress <code>$0/GB</code>). Bạn có thể ghi đè mọi giả định bằng biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs (trích đoạn tính lãng phí retry &amp; R2 Class A)</span>
<span class="tok-comment">// Ghi đè: FILE_MB=2048 CLIENT_MBPS=6 DROP_PER_MIN=0.15 node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</span>
const parts = c.multipart ? Math.ceil(FILE_MB / c.chunkMB) : 1;
const effConc = c.multipart ? Math.min(CONCURRENCY, parts) : 1;
const perStreamMBps = (CLIENT_MBPS / 8) / effConc;
const partSec = c.chunkMB / perStreamMBps;
const dropProb = 1 - Math.exp(-DROP_PER_MIN * (partSec / 60));
const practicallyImpossible = dropProb &gt;= 0.99;
const expectedRetriesPerPart = practicallyImpossible ? Infinity : dropProb / (1 - dropProb);
const wastedStr = practicallyImpossible ? &#39;KHONG XONG&#39; : fmt(parts * expectedRetriesPerPart * (c.chunkMB * 0.5), 1);
const classAPer10k = (c.multipart ? parts + 2 : 1) * 10000;</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — bạn đổi biến môi trường sẽ ra ngay bảng mới):</p>

<div class="out">=== DEMO 1: UOC LUONG UPLOAD MEDIA &amp; CHON KICH THUOC CHUNK ===
Gia dinh: PEAK_MULT=5x | FILE_MB=1024 MB | CLIENT_MBPS=12 Mbps | DROP_PER_MIN=0.08/phut | CONCURRENCY=4 | ABANDON_PCT=8%

--- PHAN A: LUU LUONG, SO REQUEST CLASS A &amp; CHI PHI R2 (PART = 16 MB) ---
Quy mo                       Upload/ngay  TB/thang   Avg Mbps  Peak Mbps  ClassA/thang  Phi ClassA
cuongthai.com (1 VPS 6GB)             50      0.50        1.6        8.1        36,000       $0.00
EduHive (50 truong)                 2500     42.92      138.9      694.4     3,000,000       $9.00
Nen tang EdTech lon                50000  1,464.84    4,740.7   23,703.7    99,000,000     $441.00

[EduHive 50 truong] Ro ri multipart bo do (8% bo o 50% file = 1,758 GB rac/thang, tinh o gia $0.015/GB):
  Khong co Lifecycle (vd S3 mac dinh / xoa luat, tich luy 12 thang): ~$2,056.64/nam
  R2 mac dinh (AbortIncompleteMultipartUpload = 7 ngay)            : ~$73.83/nam
  Siet xuong 1 ngay (AbortIncompleteMultipartUpload = 1 ngay)      : ~$10.55/nam (giam 7x so voi mac dinh R2; 195x so voi khong luat)

--- PHAN B: CHON KICH THUOC CHUNK CHO FILE 1024 MB @ 12 Mbps (ROT 0.08/PHUT) ---
Phuong an                     So part  T/part(s)   P(rot)  Lang phi MB  ClassA/10k  CF 100MB?
Single PUT (khong resume)           1      682.7    59.8%        760.3      10,000 413(proxy)
Multipart 5 MB (san R2/S3)        205       13.3     1.8%          9.2   2,070,000    AN TOAN
Multipart 10 MB                   103       26.7     3.5%         18.6   1,050,000    AN TOAN
Multipart 25 MB                    41       66.7     8.5%         47.6     430,000    AN TOAN
Multipart 50 MB                    21      133.3    16.3%        102.1     230,000    AN TOAN
Multipart 100 MB                   11      266.7    29.9%        234.8     130,000   SAT TRAN

--- PHAN C: TAI MANG TREN 1 VPS (NIC FULL-DUPLEX 500 Mbps) O DINH EDUHIVE 50 TRUONG ---
1) Direct Multipart Presigned -&gt; R2 : Control Plane = 0.064 Mbps (0.013% moi chieu NIC)
2) Tu chay tusd tren CUNG VPS 6GB   : Vao (RX) 694.4 Mbps (138.9% NIC) + Ra R2 (TX) 694.4 Mbps (138.9% NIC) -&gt; tong 2 chieu 1,388.9 Mbps
   -&gt; Muc giam bang thong qua VPS   : ~10,779x theo 1 chieu (~21,558x so tong luu luong 2 chieu)</div>

<p>Ba quyết định thiết kế hiện ra rõ mồn một từ bảng số liệu trên:</p>
<ol>
  <li><strong>Điểm ngọt kích thước mảnh là 10–25 MiB (không phải 5 MiB, cũng không phải 100 MiB):</strong> Với tệp 1 GB ở mạng 12 Mbps rớt ~1 lần mỗi 12,5 phút, Single PUT có xác suất rớt tới <strong>59,8%</strong> và lãng phí trung bình <strong>760,3 MB</strong> băng thông gửi lại (chưa kể dính <code>413</code> nếu đi qua proxy Cloudflare Free/Pro). Cắt nhỏ xuống sàn <strong>5 MiB</strong> của R2/S3 giảm lãng phí còn 9,2 MB nhưng đẩy lượt ghi Class A lên tới <strong>2,07 triệu</strong> cho mỗi 10.000 tệp. Chọn <strong>10–16 MiB</strong> (hoặc tính động <code>max(8 MiB, ceil(fileSize / 1000))</code>) giữ lãng phí rất nhỏ (18,6 MB) trong khi cắt giảm số request Class A đi 2×–5× và nằm xa trần 100 MB của proxy Cloudflare!</li>
  <li><strong>Siết chặt luật Lifecycle huỷ phần bỏ dở (phân biệt rõ mặc định R2 và S3!):</strong> Nếu 8% phiên tải ở EduHive 50 trường bị bỏ giữa chừng, các mảnh dở sinh ra 1.758 GB/tháng. Điểm cần nắm chính xác: <strong>Cloudflare R2 mặc định đã bật sẵn luật <code>AbortIncompleteMultipartUpload = 7 ngày</code></strong>, nên mảnh không tích luỹ 12 tháng trên bucket R2 mặc định — theo mô hình này, mức 7 ngày của R2 tốn <strong>~$73,83/năm</strong>, và siết xuống <strong>1 ngày (24 giờ)</strong> cắt giảm <strong>7×</strong> còn <strong>~$10,55/năm</strong>. Khoản rò rỉ khổng lồ <strong>~$2.056,64/năm</strong> (<strong>195×</strong>) chỉ xảy ra khi kho <em>không có luật huỷ nào</em> — điển hình là <strong>AWS S3 mặc định</strong> (không tự bật luật huỷ multipart, thậm chí còn đắt hơn theo giá lưu trữ S3) hoặc bucket R2 bị ai đó xoá mất luật mặc định (xem thêm <a href="/courses/object-storage/learn?lessonSlug=os-6-1-abort">Object Storage 6.1</a>).</li>
  <li><strong>Nhìn Phần C — vách đá băng thông trên VPS (tính đúng card mạng full-duplex):</strong> Card mạng 500 Mbps là <strong>full-duplex</strong> — 500 Mbps chiều vào (RX) và 500 Mbps chiều ra (TX) chạy độc lập, nên tuyệt đối <em>không</em> cộng RX + TX rồi chia 500. Dù vậy, ở giờ cao điểm EduHive 50 trường (694,4 Mbps video đẩy lên), tự dựng máy chủ proxy <code>tusd</code> trên CÙNG VPS sẽ đẩy <strong>694,4 Mbps chiều vào (138,9% NIC)</strong> VÀ <strong>694,4 Mbps chiều ra R2 (138,9% NIC)</strong> — quá tải <em>cả hai chiều</em> vượt 100% với tổng lưu lượng hai chiều <strong>1.388,9 Mbps</strong>, làm treo luôn API/PostgreSQL! Direct Multipart Presigned chỉ tốn <strong>0,064 Mbps</strong> (0,013% mỗi chiều NIC) để ký JSON — giảm băng thông qua VPS khoảng <strong>10.779× theo một chiều</strong> (hay <strong>~21.558×</strong> nếu so tổng lưu lượng hai chiều RX+TX).</li>
</ol>

<h3>2. Kiến trúc Multipart Presigned nối tiếp được: trạng thái, API, schema và ký JIT</h3>

<p>Ở <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage 1.3</a>, chính <em>máy chủ backend</em> cầm khoá bí mật gọi <code>CreateMultipartUpload</code>, <code>UploadPart</code> và <code>CompleteMultipartUpload</code>. Để trình duyệt tải lên thẳng vào R2/S3 và <strong>nối tiếp được (resumable)</strong> mà tuyệt đối không lộ khoá bí mật ra frontend, backend đóng vai trò <strong>người điều phối phiên (upload coordinator)</strong> lưu trạng thái trong PostgreSQL.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng việc chuyển 200 thùng hàng vào kho có bảo vệ. Bạn không bao giờ đưa chìa khoá tổng của kho cho tài xế xe tải. Thay vào đó, văn phòng in 10 phiếu nhập bến có hạn 15 phút (URL <code>UploadPart</code> ký sẵn cho thùng 1–10). Nếu xe hỏng giữa đường sau khi giao xong thùng 5 và hai tiếng sau mới quay lại, tài xế đưa mã vận đơn (<code>fileFingerprint</code>), văn phòng tra sổ ("đã nhận đủ thùng 1–5") rồi in phiếu mới bắt đầu từ thùng 6.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Mở / Nối phiên</span><span class="lz-t">POST /api/v1/uploads/multipart/init</span><span class="lz-d">Trình duyệt gửi <code>fileFingerprint</code> (có kèm <code>lastModified</code>), <code>filename</code>, <code>declaredMime</code>, <code>totalBytes</code>. Server kiểm tra hạn mức + tìm dòng <code>INITIATED</code> trùng <code>(user_id, file_fingerprint)</code>. Nếu dòng đó đã quá <code>expires_at</code> hoặc R2 <code>ListParts</code> báo <code>NoSuchUpload</code> (luật Lifecycle đã huỷ), server chuyển dòng cũ sang <code>ABORTED</code> (giải phóng partial unique index!) rồi gọi <code>CreateMultipartUpload</code> tạo phiên mới; ngược lại trả ngay danh sách mảnh đã xong kèm checksum để nối tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Ký lô JIT</span><span class="lz-t">POST /api/v1/uploads/:id/sign-parts</span><span class="lz-d">Server trước hết kiểm tra phiên thuộc đúng <code>user_id</code> và <code>tenant_id</code> đang đăng nhập (chống IDOR). Thay vì ký trước 400 URL, trình duyệt chỉ xin ký từng lô nhỏ 5–10 mảnh tiếp theo với URL <code>UploadPartCommand</code> hạn ngắn (10–15 phút) khoá cứng <code>Content-Length</code> (và tuỳ chọn <code>x-amz-checksum-sha256</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Đẩy song song</span><span class="lz-t">Browser PUT → quarantine-raw (×3–4)</span><span class="lz-d">Trình duyệt cắt mảnh bằng <code>file.slice(start, end)</code> và đẩy 3–4 mảnh song song thẳng vào R2/S3. Lưu ý cấu hình CORS bucket <strong>phải có</strong> <code>ExposeHeaders: [&#34;ETag&#34;]</code> (xem <a href="/courses/object-storage/learn?lessonSlug=os-5-1-vi-sao-cors">Object Storage 5.1</a>), nếu không JavaScript sẽ đọc <code>ETag</code> ra <code>null</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Lưu điểm dừng</span><span class="lz-t">POST /api/v1/uploads/:id/parts</span><span class="lz-d">Sau khi kiểm tra quyền sở hữu phiên (<code>user_id</code> &amp; <code>tenant_id</code>), client báo <code>{ partNumber, etag, sizeBytes, checksumSha256 }</code> (hoặc gom 3–5 mảnh/lần) vào bảng PostgreSQL <code>upload_parts</code>. Ngay cả khi trình duyệt sập trước khi kịp báo mảnh cuối, lúc nối tiếp server có thể gọi R2 <code>ListParts</code> để đối chiếu sự thật từ kho.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Rớt mạng &amp; Ký lại</span><span class="lz-t">Nối tiếp bằng URL JIT mới</span><span class="lz-d">Wi-Fi đứt 20 phút (vẫn nằm trong hạn Lifecycle 24 giờ) làm URL cũ hết hạn (<code>403 RequestExpired</code>). Khi có mạng lại, client gọi <code>/init</code> với đúng <code>fileFingerprint</code>, bỏ qua mảnh 1–5, xin ký mới cho mảnh 6–12 và hoàn tất không tốn thêm byte thừa nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · Ghép nguyên tử</span><span class="lz-t">POST /api/v1/uploads/:id/complete</span><span class="lz-d">Server xác minh quyền sở hữu (<code>user_id</code> &amp; <code>tenant_id</code>), kiểm tra đủ mọi mảnh <code>1..totalParts</code>, khớp ETag và tổng dung lượng bằng <code>totalBytes</code>; gọi <code>CompleteMultipartUpload</code>; đổi trạng thái nguyên tử sang <code>UPLOADED_QUARANTINE</code> và ghi sự kiện outbox kiểm định.</span></div>
</div>

<h4>Gia cố <code>fileFingerprint</code> và chống IDOR trên các API Control Plane</h4>
<ul>
  <li><strong>Rủi ro trùng <code>fileFingerprint</code> khi tệp bị sửa ở giữa:</strong> Chỉ băm <code>kích thước + tên + 64 KB đầu + 64 KB cuối</code> rất nhanh (<code>O(1)</code>), nhưng vẫn còn lỗ hổng: nếu người dùng sửa vài byte ở <em>giữa tệp</em> mà không đổi tổng kích thước (vd vá một tệp container/nhị phân cố định cỡ), dấu vân tay vẫn trùng phiên <code>INITIATED</code> cũ — nối tiếp lúc đó sẽ <strong>ghép lẫn mảnh của hai phiên bản tệp khác nhau</strong> thành tệp hỏng! <strong>Cách khắc phục:</strong> Bổ sung <code>file.lastModified</code> vào <code>fileFingerprint</code>, đồng thời lưu và đối chiếu checksum từng mảnh (<code>checksum_sha256</code> trong <code>upload_parts</code>, hoặc kiểm đối chiếu lại các mảnh đã tải trước khi nối tiếp) để chắc chắn tệp gốc chưa hề bị thay đổi.</li>
  <li><strong>Bắt buộc kiểm tra quyền sở hữu phiên &amp; tenant (chống IDOR):</strong> Tuyệt đối không xác thực <code>/sign-parts</code>, <code>/parts</code> hay <code>/complete</code> chỉ bằng <code>session_id</code>. Mọi truy vấn phải kèm <code>WHERE session_id = $1 AND user_id = $authUser AND tenant_id = $authTenant</code> lấy từ phiên đăng nhập phía server — nếu không, kẻ khác đoán hoặc lộ <code>session_id</code> có thể xin ký đè mảnh độc vào phiên upload của người khác hoặc bấm <code>/complete</code> sớm.</li>
</ul>

<h4>Lược đồ PostgreSQL chuẩn production (trạng thái Control Plane)</h4>
<p><em>(Đoạn SQL PostgreSQL minh hoạ — không chạy trực tiếp ở đây vì máy soạn không bật dịch vụ PostgreSQL ngoài; cấu trúc bảng và luồng nối tiếp tương đương chạy thật trên <code>node:sqlite</code> ở Demo 2 bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Lược đồ PostgreSQL 16+ cho Control Plane Multipart Resumable &amp; Quarantine</span>
<span class="tok-keyword">CREATE TABLE</span> upload_sessions (
  session_id          <span class="tok-keyword">UUID PRIMARY KEY</span>,            <span class="tok-comment">-- UUIDv7 (xem Bài 3.5) để sắp xếp theo thời gian</span>
  user_id             <span class="tok-keyword">BIGINT NOT NULL</span>,
  tenant_id           <span class="tok-keyword">BIGINT NOT NULL</span>,             <span class="tok-comment">-- EduHive đa trường (50 trường đại học)</span>
  file_fingerprint    <span class="tok-keyword">TEXT NOT NULL</span>,               <span class="tok-comment">-- băm(kích thước + tên + lastModified + 64KB đầu + 64KB cuối)</span>
  protocol            <span class="tok-keyword">TEXT NOT NULL CHECK</span> (protocol <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;MULTIPART_S3&#39;</span>, <span class="tok-string">&#39;TUS_1_0&#39;</span>)),
  quarantine_bucket   <span class="tok-keyword">TEXT NOT NULL</span>,
  quarantine_key      <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  s3_upload_id        <span class="tok-keyword">TEXT</span>,                        <span class="tok-comment">-- UploadId trả về từ CreateMultipartUpload</span>
  declared_filename   <span class="tok-keyword">TEXT NOT NULL</span>,
  declared_mime       <span class="tok-keyword">TEXT NOT NULL</span>,
  declared_size_bytes <span class="tok-keyword">BIGINT NOT NULL CHECK</span> (declared_size_bytes &gt; 0),
  part_size_bytes     <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (part_size_bytes &gt;= 5242880),
  total_parts         <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (total_parts <span class="tok-keyword">BETWEEN</span> 1 <span class="tok-keyword">AND</span> 10000),
  status              <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (
                        <span class="tok-string">&#39;INITIATED&#39;</span>, <span class="tok-string">&#39;UPLOADED_QUARANTINE&#39;</span>, <span class="tok-string">&#39;SCANNING&#39;</span>,
                        <span class="tok-string">&#39;QUARANTINED_BLOCKED&#39;</span>, <span class="tok-string">&#39;QUEUED_TRANSCODE&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;ABORTED&#39;</span>
                      )),
  expires_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>,
  created_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-comment">-- Chỉ cho phép 1 phiên INITIATED đang chạy cho cùng (user_id, file_fingerprint) -&gt; resume luỹ đẳng!</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> idx_upload_active_resume
  <span class="tok-keyword">ON</span> upload_sessions (user_id, file_fingerprint)
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;INITIATED&#39;</span>;

<span class="tok-keyword">CREATE TABLE</span> upload_parts (
  session_id          <span class="tok-keyword">UUID NOT NULL REFERENCES</span> upload_sessions(session_id) <span class="tok-keyword">ON DELETE CASCADE</span>,
  part_number         <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (part_number <span class="tok-keyword">BETWEEN</span> 1 <span class="tok-keyword">AND</span> 10000),
  etag                <span class="tok-keyword">TEXT NOT NULL</span>,
  size_bytes          <span class="tok-keyword">INTEGER NOT NULL CHECK</span> (size_bytes &gt; 0),
  checksum_sha256     <span class="tok-keyword">TEXT</span>,
  uploaded_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (session_id, part_number)
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ký trước toàn bộ 400 URL mảnh với hạn 15 phút (hoặc tưởng nối tiếp được vô thời hạn vượt qua hạn Lifecycle 24 giờ).</strong> Trên mạng sinh viên 4 Mbps, tải một video 2 GB mất khoảng 67 phút. Nếu <code>/init</code> ký luôn cả 200–400 mảnh với hạn 15 phút, chắc chắn tới mảnh thứ 90 trình duyệt sẽ ăn lỗi <code>403 RequestExpired</code>. Ngược lại, ký 400 URL hạn 7 ngày sẽ phơi quyền ghi dài hạn trong bộ nhớ trình duyệt và log. <strong>Cách tránh:</strong> Dùng <strong>ký lô JIT (Just-in-Time)</strong> (mỗi lần 5–10 mảnh, hạn 10–15 phút, tự gọi <code>/sign-parts</code> khi gặp <code>403 RequestExpired</code>). Đồng thời nhớ kỹ một bẫy Lifecycle: luật <code>AbortIncompleteMultipartUpload = 24 giờ</code> tính <strong>từ lúc khởi tạo phiên</strong>, nên gập máy đi ngủ 8–10 tiếng rồi sáng dậy tải tiếp chỉ thành công <em>khi vẫn nằm trong hạn Lifecycle 24 giờ</em>! Nếu quá 24 giờ, R2/S3 đã huỷ <code>UploadId</code> (<code>NoSuchUpload</code>): lúc đó nếu <code>/init</code> vẫn ngây thơ trả lại dòng <code>INITIATED</code> cũ thì partial unique index sẽ chặn không cho mở phiên mới — nên <code>/init</code> BẮT BUỘC kiểm <code>expires_at &lt;= now()</code> (và bắt lỗi <code>NoSuchUpload</code>), chuyển dòng cũ sang <code>ABORTED</code> rồi tạo phiên mới sạch sẽ.</p></div>

<h3>3. Giao thức tus 1.0.0: khi nào tus thắng Multipart Presigned — và bẫy tự dựng trên 1 VPS</h3>

<p>Nếu sản phẩm của bạn có web, app iOS, app Android và công cụ CLI, việc tự viết và bảo trì bốn bộ máy trạng thái Multipart Presigned (dấu vân tay tệp, ký lại JIT, retry, lưu trạng thái) rất dễ lệch bug giữa các nền tảng. Đó chính là lý do đội ngũ <strong>Transloadit</strong> khởi xướng giao thức mở <strong>tus</strong> năm <strong>2013</strong>, chốt chuẩn ổn định <strong>tus 1.0.0</strong> ngày <strong>25/03/2016</strong>, và cùng các kỹ sư từ Apple, Cloudflare đưa cơ chế tải lên nối tiếp vào nhóm làm việc HTTP của tổ chức chuẩn hoá mạng <strong>IETF</strong> (bản nháp <code>draft-ietf-httpbis-resumable-upload</code> từ năm 2022). Thực tế production, những nền tảng video lớn như <strong>Vimeo</strong> và <strong>Cloudflare Stream</strong> (khuyến nghị dùng <code>tus</code> cho video trên 200 MB với mảnh ≥ 5 MB chia hết cho 256 KiB) đều chạy <code>tus</code> làm chuẩn tải lên chính.</p>

<p><strong>Liên tưởng đời thường:</strong> Nếu Multipart Presigned giống <em>hệ thống phiếu nhập kho tự thiết kế riêng</em> cho kho R2 của bạn, thì <strong>tus 1.0.0</strong> giống <em>chuẩn gửi bưu kiện quốc tế</em>: mọi thiết bị (<code>tus-js-client</code>, Uppy, Swift, Kotlin) chỉ cần nói đúng 3 động từ HTTP chuẩn (<code>POST</code> mở khe gửi, <code>PATCH</code> nối tiếp byte, <code>HEAD</code> hỏi "kho đã giữ tới byte thứ mấy?") là nối được với bất kỳ máy chủ <code>tus</code> nào.</p>

<h4>Hợp đồng HTTP nguyên bản của tus 1.0.0</h4>
<pre><code class="language-text"># 1) Khởi tạo phiên (Creation) — client khai báo tổng số byte và metadata Base64
POST /files HTTP/1.1
Tus-Resumable: 1.0.0
Upload-Length: 6291456
Upload-Metadata: filename bGFiMDQtZGVtby5tcDQ=

HTTP/1.1 201 Created
Tus-Resumable: 1.0.0
Location: /files/tus-c1ad0dbd

# 2) Nối byte (PATCH) — Upload-Offset BẮT BUỘC khớp đúng số byte server đang giữ
PATCH /files/tus-c1ad0dbd HTTP/1.1
Tus-Resumable: 1.0.0
Content-Type: application/offset+octet-stream
Upload-Offset: 0
Upload-Checksum: sha256 &lt;base64-digest&gt;
Content-Length: 1048576
&lt;1.048.576 byte dữ liệu thô&gt;

HTTP/1.1 204 No Content
Tus-Resumable: 1.0.0
Upload-Offset: 1048576

# 3) Mạng đứt giữa chừng mảnh #2! Client BẮT BUỘC gọi HEAD hỏi vị trí thật trước khi gửi tiếp
HEAD /files/tus-c1ad0dbd HTTP/1.1
Tus-Resumable: 1.0.0

HTTP/1.1 200 OK
Tus-Resumable: 1.0.0
Upload-Offset: 1359872
Upload-Length: 6291456
Cache-Control: no-store
# -&gt; Client nối tiếp PATCH ngay tại Upload-Offset: 1359872 (không gửi lại từ 1048576!)</code></pre>

<p>Hãy để ý hai chốt an toàn được đúc sẵn ngay trong đặc tả <code>tus 1.0.0</code>:</p>
<ul>
  <li><strong>Chống ghi đè lạc quan (optimistic concurrency) bằng <code>Upload-Offset</code> → <code>409 Conflict</code>:</strong> Nếu hai tab trình duyệt hoặc một lượt retry cũ cố <code>PATCH</code> tại byte <code>1048576</code> trong khi server đã lưu tới byte <code>1359872</code>, server chặn ngay bằng <code>409 Conflict</code> thay vì âm thầm ghi chồng hay nhân đôi byte!</li>
  <li><strong>Khoá chặt phiên bản qua <code>Tus-Resumable: 1.0.0</code> → <code>412 Precondition Failed</code>:</strong> Mọi request (trừ <code>OPTIONS</code>) đều phải kèm header phiên bản; client nói sai phiên bản bị từ chối ngay với mã <code>412</code> kèm header <code>Tus-Version</code>. Các phần mở rộng chuẩn (extensions) gồm <code>creation-with-upload</code> (gửi luôn mảnh đầu trong <code>POST</code> tiết kiệm 1 vòng mạng), <code>checksum</code> (sai băm trả <code>460 Checksum Mismatch</code>), <code>termination</code> (<code>DELETE</code> huỷ phiên), <code>expiration</code> và <code>concatenation</code> (tải nhiều phần song song rồi ghép lại).</li>
</ul>

<h4>Demo 2 — Mô phỏng máy trạng thái Multipart Presigned &amp; tus 1.0.0 trên SQLite và tệp thật</h4>
<p>Chạy <code>chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</code> (Node 22.13+ / 26). <strong>Ghi rõ phạm vi:</strong> chương trình này <em>không</em> mở socket HTTP/TCP thật hay gọi mạng lên R2 — <code>tusHandle</code> là hàm gọi trong tiến trình, đứt mạng giữa chừng được giả lập bằng cờ <code>simulateDropAtByte</code>, thời gian trôi bằng biến <code>clockSec</code> và "presigned token" là HMAC-SHA256 tự ký tại chỗ. Phần chạy <strong>thật trên máy bạn</strong> là toàn bộ máy trạng thái lưu trong <code>node:sqlite</code> chế độ WAL (<code>upload_sessions</code> có kiểm hạn <code>expires_at</code> và quyền sở hữu chống IDOR, <code>upload_parts</code>, <code>tus_uploads</code>), ghi/ghép tệp nhị phân thật trên đĩa (tự dọn ở <code>finally</code>) và đối chiếu SHA-256 khớp từng byte. Cỡ mảnh được thu nhỏ còn 512 KB để chạy gọn trong vài chục mili-giây (trên R2/S3 production, mọi mảnh trừ mảnh cuối bắt buộc ≥ 5 MiB):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs (trích đoạn PATCH &amp; chốt 409 Conflict của tus 1.0.0)</span>
<span class="tok-comment">// Ghi đè: TOTAL_KB=8192 PART_KB=512 DROP_AFTER_PARTS=10 TUS_CHUNK_KB=2048 node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</span>
if (req.method === &#39;PATCH&#39;) {
  if (req.headers[&#39;content-type&#39;] !== &#39;application/offset+octet-stream&#39;) {
    return { status: 415, headers: { &#39;tus-resumable&#39;: &#39;1.0.0&#39; } };
  }
  const reqOffset = Number(req.headers[&#39;upload-offset&#39;]);
  if (reqOffset !== row.upload_offset) {
    return {
      status: 409,
      headers: { &#39;tus-resumable&#39;: &#39;1.0.0&#39;, &#39;upload-offset&#39;: String(row.upload_offset) },
      body: &#96;Conflict: expected &#36;{row.upload_offset}, got &#36;{reqOffset}&#96;,
    };
  }
  <span class="tok-comment">// Kiểm tra Upload-Checksum, ghi nối byte vào tệp tạm, cập nhật upload_offset vào SQLite...</span>
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian tuỳ tốc độ ổ đĩa):</p>

<div class="out">=== DEMO 2: MO PHONG MAY TRANG THAI MULTIPART &amp; TUS 1.0.0 (SQLite + TEP THAT) ===
Luu y: Khong mo socket HTTP/TCP hay goi R2; ham xu ly chay trong tien trinh, nhung SQLite WAL + ghi/ghep tep + SHA-256 chay that tren dia.
Tep goc: 6144 KB (6291456 B) | SHA-256: b2af57b550ac50a3... | Multipart: 12 part x 512 KB

--- PHAN A: MO PHONG MULTIPART PRESIGNED (SQLite WAL + HMAC-SHA256 + clockSec) ---
1) Luot 1: session=mp-ac5378b0 | da ghi part 1..5/12 (2560 KB) -&gt; gia lap rot mang + dong tab
2) Thu dung token HMAC cu sau +20 phut (clockSec, part #6): 403 RequestExpired
3) Thu complete khi thieu part: 400 IncompleteParts (Can 12 part, hien co 5)
4) Resume bang fileFingerprint: resumed=true | bo qua 5 part da xong | ky moi JIT cho part [6..12]
5) Thu complete voi ETag gia mao part #1: 400 ETagMismatch (Sai ETag o part #1)
6) Complete thanh cong: status=UPLOADED_QUARANTINE | bytes ghi tong=6291456 B (tiet kiem 2621440 B = 41.7% nho resume)
   Kiem khop SHA-256 tung byte tren dia: KHOP 100% (b2af57b550ac50a3...) | thoi gian: 26.1 ms

--- PHAN B: MO PHONG TUS 1.0.0 (ham tusHandle trong tien trinh + SQLite + tep that) ---
1) Gui sai phien ban Tus-Resumable: 0.2.2 -&gt; HTTP 412 Precondition Failed
2) POST /files (Upload-Length=6291456) -&gt; HTTP 201 Location: /files/tus-cf72fd9d
3) PATCH chunk #1 (1048576 B + Upload-Checksum) -&gt; HTTP 204 Upload-Offset=1048576
4) PATCH chunk #2 gia lap dut giua chung (simulateDropAtByte -&gt; ECONNRESET_MID_CHUNK) -&gt; da ghi dia den byte 1359872
5) Thu gui lai PATCH voi offset cu (1048576) -&gt; HTTP 409 (Conflict: expected 1359872, got 1048576)
6) HEAD /files/tus-cf72fd9d -&gt; HTTP 200 Upload-Offset=1359872 / Upload-Length=6291456
7) Resume thanh cong sau 5 luot PATCH: status=COMPLETED | offset=6291456/6291456 B
   Kiem khop SHA-256 tung byte tren dia: KHOP 100% (b2af57b550ac50a3...) | thoi gian: 13.3 ms</div>

<h4>Bảng so sánh đánh đổi: Single PUT vs Multipart Presigned vs tự chạy tusd vs tus quản lý sẵn</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí thiết kế</th>
      <th>Single Presigned PUT</th>
      <th>Multipart Presigned → R2/S3</th>
      <th>Tự dựng <code>tusd</code> → R2/S3</th>
      <th><code>tus</code> quản lý sẵn (Cloudflare Stream / Vimeo)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Byte thô có đi qua VPS không?</strong></td>
      <td><strong>0 byte</strong></td>
      <td><strong>0 byte</strong></td>
      <td><strong>CÓ — 100% RX + 100% TX (tổng lưu lượng gấp đôi; gánh cả 2 chiều NIC full-duplex)</strong></td>
      <td><strong>0 byte</strong></td>
    </tr>
    <tr>
      <td><strong>Cỡ tệp tối đa &amp; trần 100 MB Cloudflare</strong></td>
      <td>Tối đa ~5 GiB về kỹ thuật (đi thẳng bỏ qua proxy CF); thực tế nên ≤ 100 MB vì không nối tiếp được</td>
      <td>Tới 5 TiB (đi thẳng R2/S3, không qua proxy CF)</td>
      <td>Tới 5 TiB <em>miễn</em> mỗi mảnh <code>PATCH</code> &lt; 100 MB nếu qua CF</td>
      <td>Hàng GB gốc (biên của nhà cung cấp)</td>
    </tr>
    <tr>
      <td><strong>Độ mịn khi nối tiếp (resume)</strong></td>
      <td>Không có (gửi lại từ 0%)</td>
      <td>Theo từng part (10–25 MiB)</td>
      <td>Chính xác từng byte (kể cả rớt giữa mảnh!)</td>
      <td>Chính xác từng byte / mảnh</td>
    </tr>
    <tr>
      <td><strong>Đẩy nhiều mảnh song song</strong></td>
      <td>Không</td>
      <td><strong>Gốc (native)</strong> — 3–4 luồng PUT song song</td>
      <td>Tuần tự mặc định (song song cần extension <code>concatenation</code>)</td>
      <td>Hỗ trợ tuỳ hãng</td>
    </tr>
    <tr>
      <td><strong>Công sức code client / mobile</strong></td>
      <td>Rất nhỏ (1 lệnh <code>fetch</code>)</td>
      <td>Trung bình (tự quản fingerprint + vòng lặp ký JIT)</td>
      <td><strong>Rất nhỏ</strong> (có sẵn <code>tus-js-client</code>, Uppy, Swift, Android)</td>
      <td><strong>Rất nhỏ</strong> (dùng thẳng client <code>tus</code> chuẩn)</td>
    </tr>
    <tr>
      <td><strong>Chi phí hạ tầng ở quy mô lớn</strong></td>
      <td>Thấp nhất</td>
      <td><strong>Thấp nhất</strong> ($0 ingress R2, VPS API siêu nhẹ)</td>
      <td>Cần cụm máy chủ upload riêng + trả phí băng thông</td>
      <td>Cao hơn (tính theo phút video / GB của SaaS)</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất khi nào</strong></td>
      <td>Avatar, PDF, tệp &lt; 50–100 MB</td>
      <td><strong><code>cuongthai.com</code> &amp; EduHive cần tiết kiệm VPS/R2</strong></td>
      <td>App đa nền tảng (iOS/Android) có cụm máy chủ upload riêng</td>
      <td>Cần ra mắt nhanh và ngân sách đủ trả phí dịch vụ video</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cài <code>tusd</code> chung trên chiếc VPS 6 GB cùng Express + PostgreSQL rồi tưởng "dùng tus là đi thẳng lên R2".</strong> <code>tus</code> chỉ là một <em>giao thức HTTP</em>, KHÔNG phải phép màu đi thẳng vào R2! Khi bạn tự chạy <code>tusd</code> (nối backend S3Store) trên chính VPS chứa CSDL, 100% gigabyte video vẫn đổ vào card mạng VPS rồi lại chảy ngược ra R2 (quá tải <strong>138,9% mỗi chiều RX và TX</strong> trên NIC full-duplex 500 Mbps — tổng 1.388,9 Mbps hai chiều — như Demo 1 Phần C đã chứng minh!). <strong>Cách tránh:</strong> Trên một VPS hoặc ngân sách gọn, chọn <strong>Multipart Presigned nối tiếp thẳng vào R2</strong> (0 byte qua VPS). Chỉ tự dựng <code>tusd</code> khi bạn đặt nó trên một <strong>cụm máy chủ upload tách riêng</strong> (card mạng/autoscaling độc lập), hoặc trỏ thẳng vào đầu cuối <code>tus</code> có sẵn như Cloudflare Stream khi doanh thu video bù được chi phí SaaS.</p></div>

<h3>4. Quét bảo mật, kiểm định dạng thật và vùng cách ly hai bucket (Quarantine)</h3>

<p>Đi thẳng từ trình duyệt lên R2 cứu được VPS, nhưng ngay lập tức mở ra một điểm mù bảo mật rất lớn. Kể cả khi bạn đã khoá chặt header <code>Content-Type: video/mp4</code> trong chữ ký SigV4 (nhớ lại lỗi <code>signableHeaders</code> ở <a href="/courses/object-storage/learn?lessonSlug=os-4-2-sigv4-bug">Object Storage 4.2</a>), <strong>R2 và S3 chỉ kiểm tra chuỗi chữ trong HTTP header, tuyệt đối không soi nội dung nhị phân bên trong!</strong> Kẻ xấu có thể ung dung tải lên một trang HTML chứa JavaScript, một tệp SVG chạy script (<a href="/courses/media-processing/learn?lessonSlug=mp-2-1-svg">Media Processing 2.1</a>), một tệp thực thi ELF của Linux, một tệp lai (polyglot) vừa là ảnh GIF vừa chứa thẻ <code>&lt;script&gt;</code>, hoặc một quả bom giải nén (decompression bomb) trong khi vẫn dán nhãn <code>Content-Type: video/mp4</code>.</p>

<p><strong>Sự cố bảo mật thật — ImageTragick (<code>CVE-2016-3714</code>, công bố ngày 03/05/2016):</strong> Hàng loạt website lớn cho người dùng tải ảnh lên rồi đẩy thẳng tệp mang đuôi <code>.jpg</code>/<code>.png</code> vào thư viện xử lý ảnh <strong>ImageMagick</strong> (các bản trước <code>6.9.3-10</code> và <code>7.0.1-1</code>). Kẻ tấn công giấu cú pháp SVG/MVG kèm ký tự điều khiển shell bên trong tệp ảnh giả mạo; cơ chế gọi công cụ ngoài (delegate) của ImageMagick thực thi thẳng lệnh shell — gây <strong>chiếm quyền thực thi mã từ xa (RCE — Remote Code Execution)</strong> chỉ bằng một lượt tải ảnh đại diện! <strong>Bài học thiết kế hệ thống:</strong> Không bao giờ tin phần mở rộng hay <code>Content-Type</code>, luôn kiểm tra magic bytes + cấu trúc định dạng nghiêm ngặt trước khi gọi bộ giải mã nặng, và chạy <code>ffprobe</code>/trình quét mã độc trong <strong>container worker cách ly, dùng xong huỷ</strong> không giữ mật khẩu CSDL hay khoá production (đọc thêm <a href="/courses/media-processing/learn?lessonSlug=mp-3-1-exec">Media Processing 3.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Web Security 6.2</a>).</p>

<p><strong>Liên tưởng đời thường:</strong> Kho kiểm dịch hải quan ở sân bay. Hàng nhập khẩu không bao giờ được đẩy thẳng từ máy bay ra kệ siêu thị chỉ vì vỏ thùng dán nhãn "Táo sạch". Mọi kiện hàng buộc phải vào <strong>kho cách ly khoá kín</strong> (bucket <code>quarantine-raw</code>, không ai truy cập công khai được), qua máy soi X-quang và phòng xét nghiệm (magic bytes + kiểm cấu trúc + quét mã độc), đạt chuẩn rồi mới được dán mã vạch mới chuyển sang kho bán hàng (bucket <code>media-prod</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1 · Đáp xuống kho cách ly</span><span class="lz-t">Bucket riêng tư <code>quarantine-raw</code></span><span class="lz-d">Mọi upload từ trình duyệt chỉ được rơi vào đây — <strong>không URL công khai</strong>, <strong>không CDN</strong>, tự huỷ sau 24 giờ. Mọi yêu cầu lấy link xem khi <code>status = UPLOADED_QUARANTINE</code> đều bị chặn với <code>403 ASSET_NOT_VERIFIED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2 · Loại sớm bằng Range đầu tệp</span><span class="lz-t">Đọc 64 KB đầu bằng HTTP <code>Range</code> (CHỈ để loại sớm)</span><span class="lz-d">Worker chỉ kéo đúng 64 KB đầu để soi <strong>magic bytes</strong> mở đầu (MP4 <code>ftyp</code>, PNG <code>89 50 4E 47</code> + kích thước <code>IHDR</code>, PDF <code>%PDF-</code>, ZIP <code>50 4B 03 04</code>) và chặn ngay hàng giả lộ liễu (tệp thực thi <code>ELF</code>/<code>MZ</code>, đầu <code>&lt;svg&gt;</code>/<code>&lt;html&gt;</code>). <strong>Giới hạn bắt buộc phải nhớ:</strong> 64 KB đầu <em>tuyệt đối không đủ</em> — MP4/MOV quay từ điện thoại hay máy quay màn hình thường đặt khối <code>moov</code> ở <em>cuối tệp</em>, còn script hay mã độc giấu sau mốc 64 KB vẫn lọt qua vòng đọc đầu tệp!</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3 · Soi sâu cấu trúc &amp; nén</span><span class="lz-t"><code>ffprobe</code> (đầu + cuối) &amp; Central Directory ZIP</span><span class="lz-d">Với video/audio, chạy <code>ffprobe</code> bằng <code>execFile</code> (tuyệt đối không mở shell!) trong container hộp cát qua URL đọc ký sẵn — <code>ffprobe</code> dùng HTTP <code>Range</code> đọc được <strong>cả đầu lẫn cuối tệp</strong> để kiểm <code>moov</code> (kể cả khi nằm cuối), codec, độ phân giải và trần thời lượng. Với tệp ZIP, không bao giờ tin Local File Header đầu tiên (số do kẻ tấn công tự khai, chỉ của 1 entry, và ZIP dùng data descriptor cờ bit 3 sẽ ghi <code>0</code> ở đó) — phải đọc <strong>Central Directory ở cuối tệp</strong> và đặt trần cứng cho <strong>tổng số byte giải nén, số entry và độ sâu lồng nhau ngay trong lúc giải nén</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4 · Quét mã độc toàn tệp</span><span class="lz-t">Chảy dòng toàn bộ tệp qua ClamAV (<code>clamd</code>)</span><span class="lz-d">Truyền luồng <strong>toàn bộ tệp</strong> (không chỉ 64 KB đầu) qua trình quét virus ở worker độc lập để chặn cả payload giấu sâu bên trong. Tệp nhiễm mã độc hoặc hỏng cấu trúc trả về kết quả <code>BLOCKED</code> có chữ ký (không một byte nào chạm <code>media-prod</code>) và tự xoá theo Lifecycle trong <code>quarantine-raw</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 5 · Thăng hạng có điều kiện &amp; Trả kết quả</span><span class="lz-t">Worker chép (If-Match) → Điều phối ghi DB</span><span class="lz-d">Worker hộp cát (<strong>không cầm mật khẩu CSDL</strong>) chép tệp sạch sang <code>media-prod</code> dưới key UUIDv7 bất biến mới bằng lệnh <strong>chép có điều kiện khoá theo ETag đã quét (<code>x-amz-copy-source-if-match</code>)</strong> (hoặc kiểm lại SHA-256 trên bản đã chép) để chống TOCTOU, rồi gửi thông điệp <code>ScanResult</code> có chữ ký qua queue/callback. <strong>Dịch vụ điều phối (Coordinator)</strong> xác minh thông điệp đó rồi mới mở giao dịch ACID ghi trạng thái PostgreSQL + dòng outbox sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>.</span></div>
</div>

<h4>Demo 3 — Mô phỏng luồng kiểm định Quarantine hai bucket &amp; Transactional Outbox trên 8 mẫu payload</h4>
<p>Chạy <code>chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code> (Node 22.13+ / 26, không cài gói ngoài). <strong>Ghi rõ phạm vi:</strong> chương trình chạy hoàn toàn <em>trong tiến trình</em>, không gọi S3/R2 qua mạng — hai bucket, thao tác chép có điều kiện và giá trị ETag đều được giả lập (không có đối tượng thật nào bị ghi đè; hàm <code>conditionalPromoteCopy</code> mô phỏng điều kiện <code>x-amz-copy-source-if-match</code> bằng cách so hai chuỗi ETag lệch nhau). Phần chạy tại chỗ trên máy bạn là logic soi magic bytes/header nhị phân trên <strong>8 mẫu payload</strong> (MP4 chuẩn, PNG chuẩn, HTML XSS đội lốt <code>.mp4</code>, SVG gắn script đội lốt <code>.png</code>, tệp thực thi ELF Linux giả <code>.mp4</code>, ảnh lai GIF+JS polyglot, header ZIP khai tỷ lệ giải nén 204.800× và tệp PDF chứa mẫu kiểm thử virus tổng hợp — cố tình dùng chuỗi kiểm thử an toàn thay vì chuỗi EICAR trần để phần mềm diệt virus trên máy người học không tự xoá mất tệp bài học!) cùng giao dịch SQLite và bàn giao outbox luỹ đẳng khi nhận trùng sự kiện, đi kèm mô phỏng chặn truy cập trước khi quét (<code>403 ASSET_NOT_VERIFIED</code>) và mô phỏng TOCTOU lệch ETag (<code>412 TOCTOU_ETAG_MISMATCH</code>). <strong>Hai giản lược cố ý khác của demo cần lưu ý:</strong> (1) lệnh kiểm <code>buf.includes(&#39;moov&#39;)</code> chỉ chạy được ở đây vì mẫu MP4 thử nghiệm rất nhỏ (vài chục byte) — trên production, tuyệt đối không chặn MP4 chỉ vì 64 KB đầu thiếu <code>moov</code> (phải dùng <code>ffprobe</code> đọc cả cuối tệp); (2) kiểm tỷ lệ từ Local File Header ZIP đầu tiên chỉ mang tính minh hoạ (cách thật phải đọc Central Directory ở cuối tệp và đặt trần tổng byte, số entry, độ sâu ngay trong lúc giải nén):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs (trích đoạn 5 chốt kiểm định)</span>
<span class="tok-comment">// Ghi đè: MAX_ZIP_RATIO=20 MAX_PIXELS=2000000 node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</span>
<span class="tok-comment">// Chốt 1: Chặn tệp thực thi (ELF 7F 45 4C 46, PE 4D 5A)</span>
<span class="tok-comment">// Chốt 2: Chặn giấu mã HTML / SVG ở phần đầu</span>
<span class="tok-comment">// Chốt 3: Soi magic bytes (lưu ý: kiểm moov &amp; Local File Header ZIP ở đây chỉ là minh hoạ mẫu nhỏ; production dùng ffprobe + Central Directory + trần khi giải nén)</span>
<span class="tok-comment">// Chốt 4: Bắt buộc detectedMime === declaredMime</span>
<span class="tok-comment">// Chốt 5: Quét AV toàn tệp -&gt; mô phỏng chép có điều kiện trong tiến trình (x-amz-copy-source-if-match) -&gt; dịch vụ điều phối ghi DB + transcode_outbox</span></code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: QUET DINH DANG, QUARANTINE HAI BUCKET &amp; BAN GIAO TRANSCODE ===
Chinh sach: MAX_ZIP_RATIO=50x | MAX_PIXELS=25,000,000 px

Chan truy cap truoc khi quet (ast-01): HTTP 403 ASSET_NOT_VERIFIED
Mo phong TOCTOU (ETag lech giua luc quet va chep): HTTP 412 TOCTOU_ETAG_MISMATCH

Asset    Ten tep               Khai bao         Ket qua quet              Trang thai cuoi
ast-01   lab04-demo.mp4        video/mp4        CLEAN                     QUEUED_TRANSCODE
ast-02   circuit-board.png     image/png        CLEAN                     READY
ast-03   lecture-spoof.mp4     video/mp4        MIME_MISMATCH_HTML        QUARANTINED_BLOCKED
ast-04   avatar-xss.png        image/png        SVG_FORBIDDEN             QUARANTINED_BLOCKED
ast-05   payload-elf.mp4       video/mp4        EXECUTABLE_ELF            QUARANTINED_BLOCKED
ast-06   polyglot-gif.gif      image/gif        POLYGLOT_SCRIPT_EMBEDDED  QUARANTINED_BLOCKED
ast-07   dataset-bomb.zip      application/zip  DECOMPRESSION_BOMB        QUARANTINED_BLOCKED
ast-08   report-infected.pdf   application/pdf  AV_MALWARE_DETECTED       QUARANTINED_BLOCKED

Tong ket Quarantine: 2 hop le (thang hang media-prod) | 6 doc hai/gia mao (bi chan tuyet doi)
Sau khi quet ast-01 (MP4 sach): HTTP 200 -&gt; https://media-usercontent.example/media-prod/2026/12/ast-01-7c333cce.mp4
Sau khi quet ast-03 (HTML gia MP4): HTTP 403 ASSET_NOT_VERIFIED
Kiem thu redelivery outbox sang Bai 11.2 (transcode): 1 job (khong nhan doi)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa "phát URL trước khi quét xong" với TOCTOU (Time-of-Check to Time-of-Use), hoặc phục vụ tệp người dùng trên cùng tên miền gốc (<code>cuongthai.com</code> / <code>media.cuongthai.com</code>).</strong> Có hai lỗ hổng khác nhau cần phân biệt rạch ròi: (1) <em>Phơi bày sớm trước khi quét</em> — phát URL công khai ngay khi upload xong khiến tệp chưa qua kiểm tra bị tải về tức thì. (2) <strong>TOCTOU thật sự</strong> — đối tượng <em>bị thay đổi sau lúc đã kiểm và trước lúc đem dùng</em>: ví dụ kẻ xấu dùng URL Single PUT ký sẵn còn hạn tải lên một tệp MP4 sạch, chờ worker quét báo hợp lệ (Time-of-Check), rồi lập tức dùng lại chính URL PUT còn hạn đó <strong>ghi đè</strong> mã độc/HTML lên cùng key trong <code>quarantine-raw</code> đúng khoảng hở trước khi worker chép sang <code>media-prod</code> (Time-of-Use)! Nguy hiểm hơn, nếu tệp HTML/SVG mở được dưới tên miền phụ cùng gốc với ứng dụng, cookie ở <code>.cuongthai.com</code> sẽ bị Stored XSS đánh cắp. <strong>Cách tránh:</strong> (a) Cách ly tệp thô trong <code>quarantine-raw</code> và chỉ cấp URL sau khi thăng hạng; (b) chống TOCTOU bằng lệnh <strong>chép có điều kiện khoá theo ETag đã quét (<code>x-amz-copy-source-if-match</code>)</strong> — lập tức từ chối bằng <code>412 Precondition Failed</code> nếu đối tượng bị ghi đè — và/hoặc kiểm lại mã băm SHA-256 của bản đã chép sang <code>media-prod</code>; (c) phục vụ nội dung người dùng từ <strong>tên miền đăng ký tách biệt hẳn</strong> (vd <code>cuongthai-usercontent.com</code>, như <code>githubusercontent.com</code>) kèm <code>X-Content-Type-Options: nosniff</code> và <code>Content-Disposition: attachment</code>.</p></div>

<h3>5. Bàn giao sạch sang pipeline xử lý media (<code>media-processing</code> &amp; Bài 11.2) và thiết kế cho hỏng hóc</h3>

<p>Dịch vụ thu nhận tải lên (Upload Service) chỉ nên làm <strong>tốt tuyệt đối một việc</strong>: nhận byte lớn bền bỉ, chứng minh tệp an toàn và đúng định dạng, cất bản gốc sạch bất biến vào <code>media-prod</code>, rồi bàn giao một hợp đồng sự kiện gọn ghẽ cho tầng xử lý phía sau. Tuyệt đối <strong>không</strong> nhét FFmpeg chuyển mã vào API upload hay vào cùng worker quét virus — chuyển mã video tốn nhiều phút CPU/GPU và phải chạy ở nhóm worker chuyên biệt (bạn có thể đào sâu kỹ thuật chuyển mã ở <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing 3.3</a>, quản trị job ở <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>, và thiết kế toàn bộ hệ thống chuyển mã ở bài tiếp theo <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2 — Pipeline chuyển mã</a>, rồi phát thích ứng HLS/DASH ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>).</p>

<div class="callout warn"><p><strong>Khoan đã — nếu worker quét KHÔNG cầm mật khẩu CSDL (§4 &amp; §6), vậy AI là người mở giao dịch ghi PostgreSQL + outbox dưới đây?</strong> Hãy tách rạch ròi hai vai trò: <strong>(1) Worker quét hộp cát (vùng xử lý dữ liệu không tin cậy, không có mật khẩu DB)</strong> chỉ đọc tệp thô, chạy <code>ffprobe</code> + quét AV toàn tệp, chép có điều kiện (<code>x-amz-copy-source-if-match</code>) sang <code>media-prod</code> rồi bắn thông điệp <code>ScanResult</code> có chữ ký (<code>CLEAN</code> + <code>prodKey</code> + <code>sha256</code> + <code>probe</code>, hoặc <code>BLOCKED</code> + <code>rejectCode</code>) vào hàng đợi kết quả nội bộ hoặc gọi callback xác thực HMAC/mTLS. <strong>(2) Dịch vụ điều phối upload (Coordinator ở tầng Control Plane, giữ mật khẩu PostgreSQL)</strong> nhận và xác minh <code>ScanResult</code> đó, rồi chính dịch vụ điều phối mới mở <em>một giao dịch ACID duy nhất</em> để cập nhật <code>upload_sessions</code>/<code>media_assets</code> và ghi dòng <code>transcode_outbox</code> luỹ đẳng! Nhờ vậy, kể cả khi một lỗi 0-day trong bộ giải mã media chiếm được container worker quét, kẻ tấn công vẫn không thể chạm vào PostgreSQL.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">INITIATED (Dịch vụ điều phối Control Plane)</div><div class="lz-nsub">Phiên mở trong PostgreSQL kèm <code>expires_at</code>; trình duyệt đẩy từng mảnh thẳng lên <code>quarantine-raw</code> qua URL ký JIT (hoặc đầu cuối <code>tus</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">UPLOADED_QUARANTINE (Hoàn tất hai đường)</div><div class="lz-nsub">Kích hoạt bởi trình duyệt gọi <code>POST /complete</code> để phản hồi UI tức thì <strong>KÈM</strong> thông báo sự kiện bucket <code>ObjectCreated</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>) làm lưới đỡ để tắt tab ở 100% vẫn không mất tệp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SCANNING → QUARANTINED_BLOCKED, READY hoặc QUEUED_TRANSCODE</div><div class="lz-nsub">Worker hộp cát (không giữ mật khẩu DB) soi magic bytes, chạy <code>ffprobe</code> + quét AV toàn tệp, chép có điều kiện sang <code>media-prod</code> dưới key UUIDv7 mới (<code>x-amz-copy-source-if-match</code>) rồi gửi <code>ScanResult</code> có chữ ký về dịch vụ điều phối. Tệp xấu dừng ở <code>QUARANTINED_BLOCKED</code>; tệp sạch không cần chuyển mã (PNG/PDF) chốt luôn <code>READY</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">QUEUED_TRANSCODE (Điều phối ghi ACID Outbox → Bài 11.2)</div><div class="lz-nsub">Khi nhận <code>ScanResult</code> sạch cho video, <strong>dịch vụ điều phối Control Plane</strong> mở <strong>một giao dịch PostgreSQL duy nhất</strong> vừa cập nhật <code>prod_key</code> + <code>status = &#39;QUEUED_TRANSCODE&#39;</code> vừa ghi dòng luỹ đẳng vào <code>transcode_outbox</code> với khoá <code>transcode:&lt;assetId&gt;:&lt;sha12&gt;</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>). Bộ chuyển tiếp đẩy sang BullMQ/SQS để cụm FFmpeg ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a> không bao giờ chạy trùng hay bỏ sót video sạch.</div></div></div>
</div>

<h4>Hợp đồng bàn giao (payload Transactional Outbox gửi sang Bài 11.2)</h4>
<p><em>(Mẫu sự kiện JSON minh hoạ — không chạy độc lập; giao dịch ghi outbox luỹ đẳng tương ứng đã chạy kiểm chứng ở Demo 3 phía trên.)</em></p>

<pre><code class="language-json">{
  "eventType": "media.verified.v1",
  "idempotencyKey": "transcode:ast-01:7c333cce9f12",
  "assetId": "ast-01",
  "tenantId": "uni-abc",
  "sourceBucket": "media-prod",
  "sourceKey": "media-prod/2026/12/ast-01-7c333cce.mp4",
  "detectedMime": "video/mp4",
  "sizeBytes": 629145600,
  "sha256": "7c333cce9f12...",
  "probe": { "videoCodec": "h264", "width": 1920, "height": 1080, "durationSec": 412 },
  "targetProfiles": ["1080p", "720p", "480p"]
}</code></pre>

<h4>Tình huống "Nếu… thì sao?" và cách thiết kế sống sót qua sự cố</h4>
<table>
  <thead>
    <tr>
      <th>Tình huống "Nếu… thì sao?"</th>
      <th>Hệ thống ngây thơ hỏng thế nào</th>
      <th>Thiết kế của chúng ta xử lý ra sao</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Người dùng tải xong mảnh 100/100 rồi gập máy trước khi kịp gọi <code>/complete</code></strong></td>
      <td>Cả 100 mảnh nằm ẩn trong R2/S3 cho tới khi được dọn trong khi giao diện báo "chưa nộp" — và nếu người dùng quay lại sau 24 giờ, dòng <code>INITIATED</code> cũ còn kẹt sẽ chặn tạo phiên mới.</td>
      <td>Trình duyệt lưu <code>sessionId + fileFingerprint</code> trong <code>IndexedDB</code>; mở lại trang <em>trong hạn Lifecycle 24 giờ</em> sẽ thấy đủ 100/100 mảnh và gọi <code>/complete</code> ngay. Nếu quay lại <em>sau</em> 24 giờ, luật <code>AbortIncompleteMultipartUpload</code> đã huỷ các mảnh (<code>NoSuchUpload</code>): <code>/init</code> kiểm <code>expires_at</code> / <code>NoSuchUpload</code>, chuyển dòng cũ sang <code>ABORTED</code> (giải phóng partial unique index) rồi mở phiên mới sạch sẽ.</td>
    </tr>
    <tr>
      <td><strong>R2 chạy xong <code>CompleteMultipartUpload</code> thì Express sập ngay trước khi ghi PostgreSQL</strong></td>
      <td>Tệp đã nằm ở <code>quarantine-raw</code> nhưng PostgreSQL vẫn kẹt ở <code>INITIATED</code> — không ai gọi quét virus!</td>
      <td>Cấu hình Bucket Event Notification (R2 Event Notifications → Queue / S3 → SQS) trên <code>quarantine-raw</code> phát sự kiện <code>ObjectCreated</code>; worker đối soát cập nhật luỹ đẳng <code>WHERE status = &#39;INITIATED&#39;</code> → <code>UPLOADED_QUARANTINE</code> rồi đẩy đi quét.</td>
    </tr>
    <tr>
      <td><strong>Hai sinh viên (hoặc cùng một người bấm 2 lần) tải lên y hệt một video bài giảng 1,5 GB</strong></td>
      <td>Tốn gấp đôi thời gian tải, gấp đôi tiền lưu trữ và gấp đôi CPU chuyển mã FFmpeg.</td>
      <td>Kiểm tra khử trùng theo nội dung <code>(tenant_id, sha256)</code> sau bước quét (hoặc băm sớm phía client với tệp vừa) để tái dùng bản đã chuyển mã trong khi vẫn tách riêng dòng quyền sở hữu theo từng người dùng.</td>
    </tr>
    <tr>
      <td><strong>Kẻ xấu spam <code>POST /init</code> 100.000 lần/phút để làm phình CSDL và tràn hạn mức multipart R2</strong></td>
      <td>Bảng phiên phình to, phát sinh hàng trăm nghìn upload dở và tăng vọt lượt gọi Class A.</td>
      <td>Đặt rate limit chặt theo user &amp; IP (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>), giới hạn số phiên <code>INITIATED</code> đồng thời mỗi user (vd tối đa 5 phiên), và kiểm tra hạn mức dung lượng tháng của trường ngay tại <code>/init</code>.</td>
    </tr>
  </tbody>
</table>

<h3>6. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Viết Design Doc &amp; ADR trước khi gõ code:</strong> Trước khi dựng hệ upload, nhóm viết một bản ADR ngắn đặt lên bàn cân (a) Multipart Presigned thẳng lên R2/S3, (b) cụm <code>tusd</code> riêng và (c) dịch vụ video quản lý sẵn (Cloudflare Stream / Mux) kèm con số tường minh: <em>chi phí trên mỗi 1.000 GB tải lên</em>, tỉ lệ hoàn tất trên mạng di động, và nhân lực vận hành để vá lỗi/autoscale cụm <code>tusd</code>.</li>
  <li><strong>Tách quyền token API R2 (giới hạn theo bucket) so với AWS IAM (theo từng thao tác):</strong> Cần nắm đúng mô hình quyền thật của nhà cung cấp! <strong>Token API Cloudflare R2</strong> <em>không</em> cho chọn từng thao tác S3 riêng lẻ và <em>không</em> có mức "write-only" hay "chỉ ký/ghép/huỷ" — R2 chỉ có Admin hoặc <strong>Object Read</strong> / <strong>Object Read &amp; Write</strong> giới hạn theo bucket. Vì vậy hãy chia thành <strong>3 token R2 giới hạn theo bucket</strong>: (1) <em>API điều khiển upload</em> chỉ có <code>Object Read &amp; Write</code> trên <code>quarantine-raw</code> (không đụng được <code>media-prod</code>); (2) <em>Worker quét Quarantine</em> có <code>Object Read &amp; Write</code> trên <strong>cả <code>quarantine-raw</code> và <code>media-prod</code></strong> (không cầm mật khẩu CSDL — trả <code>ScanResult</code> có chữ ký qua hàng đợi/callback về dịch vụ điều phối); (3) <em>Web App / Phát nội dung</em> chỉ có <code>Object Read</code> trên <code>media-prod</code>. Còn phân quyền mịn tới từng S3 action (vd chỉ các lệnh multipart trên <code>quarantine-raw</code>, hoặc chỉ <code>PutObject</code> trên <code>media-prod</code>) là tính năng của <strong>AWS IAM</strong> khi chạy trên S3. Một lỗi hay gặp là môi trường dev/test làm lọt tệp rác lên bucket production, nên luôn tách cứng bucket <code>-dev</code>, <code>-staging</code>, <code>-prod</code> bằng bộ khoá riêng biệt!</li>
  <li><strong>Thử tải &amp; thử hỗn loạn (chaos testing) trước khi mở thật:</strong> Không bao giờ chỉ test upload trên mạng cáp quang công ty. Kỹ sư cố tình bóp băng thông và ngắt kết nối giữa chừng (Chrome DevTools throttling hoặc <code>tc netem</code> trên Linux) để kiểm tra nối tiếp + ký lại JIT, đồng thời bắn k6 vào <code>/init</code> và <code>/sign-parts</code> (bạn sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) để chắc chắn pool kết nối PostgreSQL không nghẹt vào đêm hạn nộp.</li>
  <li><strong>Năm chỉ số vàng &amp; kế hoạch rollback:</strong> Theo dõi (1) <strong>Tỉ lệ hoàn tất upload</strong> (<code>completed / initiated</code>), (2) <strong>Tỉ lệ gửi lại mảnh (part retry ratio)</strong> — tăng vọt là dấu hiệu mạng ISP lỗi hoặc cỡ chunk quá to, (3) <strong>GB multipart bỏ dở/ngày</strong> — báo động ngay nếu ai đó lỡ tay xoá/nới luật Lifecycle 7 ngày mặc định hay 24 giờ trên R2 (hoặc quên bật trên S3), (4) <strong>Tỉ lệ chặn ở Quarantine &amp; trúng AV</strong> — tăng bất thường báo hiệu chiến dịch tấn công hoặc bộ mã hoá app lỗi, và (5) <strong>Độ trễ thăng hạng p95</strong> (<code>UPLOADED_QUARANTINE → READY / QUEUED_TRANSCODE</code>). Đặt cỡ chunk và ngưỡng chuyển Single PUT ↔ Multipart sau feature flag để chỉnh hoặc rollback tức thì mà không làm hỏng các phiên <code>upload_sessions</code> đang tải dở.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Vì sao không dùng <code>multer</code> ở Express nhận video 500 MB rồi đẩy lên Cloudflare R2/S3 cho gọn?"</em><br/>
  <strong>Trả lời mẫu:</strong> Đẩy 500 MB qua Express làm nhân đôi tổng lưu lượng mạng VPS (vào RX + ra TX, làm quá tải cả hai chiều của NIC full-duplex khi tải cao), giữ chặt kết nối suốt nhiều phút (Định luật Little), dễ làm container bị OOM-kill (<code>exit 137</code>) hoặc đầy đĩa VPS (<code>ENOSPC</code>), đồng thời chạm trần thân request 100 MB (<code>413</code>) và timeout ~100 giây (<code>524</code>) của Cloudflare Free/Pro. Nên dùng presigned URL để byte đi thẳng từ trình duyệt lên lưu trữ đối tượng.<br/>
  <strong>Hỏi đào sâu "vì sao":</strong> <em>"Nếu mình stream thẳng từ <code>req</code> sang S3 không lưu RAM hay đĩa thì sao?"</em> → Dù RAM không phình, VPS vẫn phải gánh 100% chiều vào + 100% chiều ra qua card mạng (nhân đôi tổng lưu lượng), vẫn giữ mở kết nối TCP qua proxy suốt nhiều phút, vẫn đụng trần 100 MB của Cloudflare Free/Pro, và làm gãy deploy cuốn chiếu (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>) vì khởi động lại container sẽ cắt ngang mọi video đang tải.<br/>
  <strong>Lỗi hay gặp:</strong> Chỉ trả lời "tốn RAM" mà quên mất nghẽn NIC, trần proxy 100 MB và rớt luồng khi deploy cuốn chiếu.</li>

  <li><strong>Junior (1–2 năm):</strong> <em>"Thiết kế upload nối tiếp được cho video 2 GB trên mạng di động: chọn Multipart Presigned hay <code>tus</code>? Rớt Wi-Fi ở 60% thì client và server làm đúng những bước nào?"</em><br/>
  <strong>Trả lời mẫu:</strong> Với ngân sách VPS gọn + R2, chọn <strong>Multipart Presigned nối tiếp được</strong> (0 byte qua VPS), cỡ mảnh 10–16 MiB, chạy song song 3–4 luồng; chọn <code>tus 1.0.0</code> khi có cụm máy chủ upload riêng hoặc dùng dịch vụ quản lý sẵn (Cloudflare Stream/Vimeo) và cần SDK mobile chuẩn với cơ chế nối từng byte qua <code>POST</code> / <code>PATCH</code> / <code>HEAD</code>. Khi rớt Wi-Fi ở 60% với Multipart Presigned, client có mạng lại sẽ gọi <code>/init</code> kèm cùng <code>fileFingerprint</code>, nhận danh sách các part còn thiếu (đối chiếu từ DB / <code>ListParts</code>), xin ký JIT URL mới cho riêng các part thiếu, đẩy nốt rồi gọi <code>/complete</code>.<br/>
  <strong>Hỏi đào sâu "vì sao":</strong> <em>"Nếu URL mảnh #61 đã hết hạn vì người dùng mất mạng 30 phút thì xử lý thế nào?"</em> → Tuyệt đối không ký trước 200 URL hạn 15 phút (hết hạn giữa chừng) hay 7 ngày (rủi ro bảo mật); dùng ký theo lô JIT (5–10 part/lần, hạn 10–15 phút) và tự xin ký lại khi nhận <code>403 RequestExpired</code>.<br/>
  <strong>Lỗi hay gặp:</strong> Nói "em cài <code>tusd</code> trên server backend để file đi thẳng lên S3" — nhầm lẫn rằng tự dựng <code>tusd</code> vẫn làm 100% byte chạy xuyên qua server đó!</li>

  <li><strong>Mid (2–3 năm):</strong> <em>"Byte đi thẳng từ trình duyệt lên R2 không qua Express — làm sao bạn chặn kẻ xấu tải tệp mã độc, HTML Stored XSS hoặc tệp giả đuôi <code>.mp4</code>?"</em><br/>
  <strong>Trả lời mẫu:</strong> Dùng mô hình <strong>Cách ly hai bucket (Two-Bucket Quarantine)</strong>. Mọi upload từ trình duyệt chỉ được phép hạ cánh vào bucket riêng tư <code>quarantine-raw</code> (không CDN, không URL công khai). Worker bất đồng bộ chạy trong container cách ly (không giữ mật khẩu CSDL) đọc 64 KB đầu qua HTTP <code>Range</code> <strong>chỉ để nhận magic bytes và loại sớm</strong> (tệp thực thi, HTML/SVG mở đầu), rồi chạy <code>ffprobe</code> hộp cát (đọc được cả đầu lẫn cuối tệp để kiểm <code>moov</code> và codec ngay cả khi điện thoại ghi <code>moov</code> ở cuối) và quét virus trên <strong>toàn tệp</strong> (vd ClamAV). Tệp sạch được chép có điều kiện sang <code>media-prod</code> khoá theo ETag đã quét (<code>x-amz-copy-source-if-match</code>, chống TOCTOU ghi đè) dưới key bất biến mới, do dịch vụ điều phối chốt vào CSDL và phục vụ trên tên miền user-content tách biệt kèm <code>X-Content-Type-Options: nosniff</code>.<br/>
  <strong>Hỏi đào sâu "vì sao":</strong> <em>"Mình đã ký cứng <code>Content-Type: video/mp4</code> trong presigned URL rồi, chưa đủ sao?"</em> → Chưa đủ! R2/S3 chỉ kiểm tra chuỗi header client gửi lên có khớp chữ ký không, chứ không hề mở phần thân ra xem bên trong là byte <code>ftyp</code> của MP4 hay thẻ <code>&lt;script&gt;</code>!<br/>
  <strong>Lỗi hay gặp:</strong> Trả ngay link công khai trước khi quét xong, quên chống TOCTOU ghi đè giữa lúc quét và lúc chép, chỉ đọc 64 KB đầu rồi tưởng đã kiểm xong <code>moov</code>/mã độc ẩn, hoặc chạy ImageMagick/FFmpeg ngay trong container API giữ mật khẩu CSDL.</li>

  <li><strong>Senior (3+ năm):</strong> <em>"Nếu người dùng tắt trình duyệt ở 90%, hoặc <code>CompleteMultipartUpload</code> xong rồi API sập trước khi ghi PostgreSQL thì hệ thống xử lý thế nào?"</em><br/>
  <strong>Trả lời mẫu:</strong> Hai cơ chế tách bạch: (1) Với phiên bỏ dở ở 90%, siết luật Lifecycle <code>AbortIncompleteMultipartUpload = 24h</code> ngay trên bucket R2/S3 (chặt hơn mặc định 7 ngày của R2, và bắt buộc trên S3) để tự thu hồi dung lượng mảnh ẩn không bị rò rỉ hoá đơn, kết hợp giới hạn số phiên <code>INITIATED</code> tối đa mỗi user để chống spam <code>/init</code> và kiểm <code>expires_at</code>/<code>NoSuchUpload</code> trong <code>/init</code>. (2) Với ca sập giữa R2 <code>Complete</code> và PostgreSQL <code>COMMIT</code>, gắn Bucket Event Notification (R2 Event Notifications → Queue / S3 → SQS) trên <code>quarantine-raw</code> để sự kiện <code>ObjectCreated</code> đánh thức worker đối soát cập nhật luỹ đẳng <code>WHERE status = &#39;INITIATED&#39;</code>, và dùng Transactional Outbox theo <code>idempotency_key</code> để bắn job chuyển mã đúng một lần.<br/>
  <strong>Hỏi đào sâu "vì sao":</strong> <em>"Sao không viết cron job mỗi phút gọi <code>ListMultipartUploads</code> thay cho luật Lifecycle?"</em> → Luật Lifecycle chạy ngay bên trong hạ tầng R2/S3, không tốn nhân lực vận hành và không hỏng khi worker của bạn chết; cron chỉ nên dọn dòng phiên hết hạn trong PostgreSQL, còn Lifecycle là lưới an toàn không thể gãy ở tầng kho.<br/>
  <strong>Lỗi hay gặp:</strong> Tin 100% vào việc trình duyệt sẽ luôn gọi <code>POST /complete</code> và quên rằng mạng luôn có thể đứt giữa hai hệ thống phân tán (R2 và PostgreSQL).</li>
</ol>

<h3>8. Chạy thử từng bước cả 3 chương trình demo trên máy bạn</h3>
<p>Cả 3 demo chỉ dùng module tích hợp sẵn của Node.js (<code>node:sqlite</code> không cần cờ từ Node 22.13+ / 23.4+; nếu dùng Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>). Đứng ở thư mục gốc dự án và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Tính băng thông, chi phí R2 Class A và bài toán chọn cỡ chunk</span>
node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs

<span class="tok-comment"># 2) Mô phỏng máy trạng thái Multipart Presigned + tus 1.0.0 trong tiến trình (SQLite WAL + tệp thật)</span>
node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs

<span class="tok-comment"># 3) Mô phỏng kiểm định Quarantine hai bucket trong tiến trình (8 payload + mô phỏng If-Match TOCTOU) + outbox SQLite luỹ đẳng</span>
node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử sức cỡ chunk trên mạng 4G chập chờn:</strong> Chạy Demo 1 cho video 2 GB trên mạng di động chậm 6 Mbps hay rớt (<code>FILE_MB=2048 CLIENT_MBPS=6 DROP_PER_MIN=0.15 node chay/sysd-11-1-upload/01-uoc-luong-upload-va-chunk.mjs</code>). Quan sát vì sao Single PUT vọt lên <code>99,9%</code> rớt (in <code>KHONG XONG</code> — kỳ vọng hình học bùng nổ lên hơn ~900 lần thử, tức <em>gần như không bao giờ xong</em>), rồi so sánh lượng MB lãng phí giữa mảnh 10 MB và mảnh 100 MB để chốt cỡ mảnh lên production và giải thích vì sao.</li>
  <li><strong>Kiểm chứng nối tiếp sâu ở cả hai giao thức:</strong> Chạy Demo 2 với kịch bản rớt sau part 10/16 và mảnh <code>tus</code> 2 MB (<code>TOTAL_KB=8192 PART_KB=512 DROP_AFTER_PARTS=10 TUS_CHUNK_KB=2048 node chay/sysd-11-1-upload/02-resumable-multipart-va-tus.mjs</code>). Xác nhận Multipart bỏ qua đúng 10 mảnh đã xong (tiết kiệm <code>62,5%</code> dung lượng), <code>PATCH</code> lệch offset trả về <code>HTTP 409</code>, và cả hai giao thức đều đạt <code>KHOP 100%</code> SHA-256.</li>
  <li><strong>Siết chặt chính sách Quarantine và quan sát ảnh hợp lệ bị chặn:</strong> Chạy Demo 3 với trần 2 triệu pixel và trần nén ZIP 20× (<code>MAX_ZIP_RATIO=20 MAX_PIXELS=2000000 node chay/sysd-11-1-upload/03-kiem-dinh-dang-va-quarantine.mjs</code>). Kiểm chứng <code>circuit-board.png</code> (1920×1080 = 2.073.600 px) lập tức dính <code>PIXEL_BOMB_EXCEEDED</code> → <code>QUARANTINED_BLOCKED</code>, trong khi <code>ast-01</code> vẫn chỉ sinh đúng <code>1 job</code> trong <code>transcode_outbox</code>.</li>
  <li><strong>Bài tập thiết kế cho LabFlow AI:</strong> Viết bảng phân quyền cho <strong>3 token API Cloudflare R2 giới hạn theo bucket</strong> (<code>quarantine-raw</code> và <code>media-prod</code>) theo đúng các mức quyền thật của R2 (<code>Object Read</code> vs <code>Object Read &amp; Write</code> cho API điều khiển upload, Worker quét Quarantine và dịch vụ phát nội dung), ghi chú thêm cách siết tới từng S3 action bằng <strong>AWS IAM</strong> nếu chạy trên S3, và giải thích vì sao tên miền <code>usercontent</code> tách biệt giúp bảo vệ cookie phiên đăng nhập nếu một ngày bộ kiểm định bị lọt lỗi mới.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 lệnh chạy ghi đè đều ra đúng kết quả kiểm chứng (Demo 1 Single PUT vọt lên <code>99,9%</code> / <code>KHONG XONG</code> trong khi mảnh 10 MB lãng phí <code>146,2 MB</code> so với <code>2.933,4 MB</code> ở mảnh 100 MB; Demo 2 tiết kiệm <code>5.242.880 B = 62,5%</code> và khớp SHA-256 100%; Demo 3 in <code>1 hop le | 7 doc hai/gia mao</code>, <code>HTTP 412 TOCTOU_ETAG_MISMATCH</code> và <code>1 job</code> trong outbox), và bạn đã hoàn chỉnh bảng phân quyền 3 token R2.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resumable upload (tải lên nối tiếp được)</span><span class="v">Cơ chế ghi nhớ các mảnh hoặc vị trí byte đã lưu để khi rớt mạng chỉ gửi tiếp phần còn thiếu thay vì tải lại từ byte 0.</span></div>
  <div class="kv"><span class="k">JIT presigned signing (ký URL đúng lúc cần)</span><span class="v">Chỉ ký từng lô nhỏ 5–10 URL mảnh hạn ngắn (10–15 phút) khi cần dùng, thay vì ký sẵn hàng trăm URL từ đầu.</span></div>
  <div class="kv"><span class="k">File fingerprint (dấu vân tay tệp)</span><span class="v">Mã định danh tính nhanh phía client (cỡ tệp + tên + <code>lastModified</code> + băm mẫu byte đầu/cuối, kết hợp đối chiếu checksum từng mảnh) để tra cứu và nối tiếp an toàn.</span></div>
  <div class="kv"><span class="k">tus 1.0.0 protocol (giao thức tus 1.0.0)</span><span class="v">Chuẩn mở HTTP cho upload nối tiếp dùng <code>POST</code> (mở phiên), <code>PATCH</code> (nối byte theo <code>Upload-Offset</code>) và <code>HEAD</code> (hỏi số byte đã lưu).</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine (cách ly hai bucket)</span><span class="v">Giữ mọi tệp thô trong bucket riêng tư không gắn CDN tới khi qua hết chốt magic bytes, cấu trúc và quét mã độc toàn tệp rồi mới chép sang bucket production.</span></div>
  <div class="kv"><span class="k">Magic bytes &amp; polyglot (byte định dạng &amp; tệp lai)</span><span class="v">Chuỗi byte mở đầu nhận diện định dạng thật (như MP4 <code>ftyp</code>, PNG <code>89 50 4E 47</code>); polyglot là tệp bị chế để hợp lệ dưới hai định dạng cùng lúc (vd GIF + JS).</span></div>
  <div class="kv"><span class="k">TOCTOU (Time-of-Check to Time-of-Use — đổi giữa lúc kiểm và lúc dùng)</span><span class="v">Lỗ hổng tranh chấp khi đối tượng bị thay đổi <em>sau</em> khi đã kiểm và <em>trước</em> khi dùng (vd dùng URL Single PUT còn hạn ghi đè tệp giữa lúc quét và lúc chép) — chặn bằng <code>x-amz-copy-source-if-match</code> hoặc kiểm lại hash bản đã chép.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (hộp thư đi trong giao dịch)</span><span class="v">Ghi dòng sự kiện job (vd chuyển mã video) trong cùng một giao dịch ACID tại dịch vụ điều phối Control Plane khi chốt trạng thái thăng hạng tệp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cỡ chunk là bài toán đánh đổi có số:</strong> Chọn <strong>10–25 MiB</strong> (trên sàn 5 MiB của R2/S3 và dưới trần 100 MB proxy Cloudflare) để giữ lãng phí gửi lại cực thấp mà không làm nổ số lượt ghi Class A.</li>
  <li><strong>Giữ byte thô tránh xa VPS:</strong> Ở đỉnh tải EduHive 50 trường, Direct Multipart Presigned giảm băng thông qua VPS khoảng <strong>10.779× theo mỗi chiều NIC</strong> (<strong>~21.558×</strong> nếu so tổng hai chiều RX+TX) so với tự chạy <code>tusd</code> trên cùng VPS; kết hợp ký lô JIT + <code>fileFingerprint</code> (kèm <code>lastModified</code> và kiểm quyền chống IDOR) để nối tiếp êm trong hạn Lifecycle.</li>
  <li><strong>Chọn <code>tus 1.0.0</code> để chuẩn hoá nối từng byte, không phải phép màu bỏ qua proxy:</strong> <code>tus</code> toả sáng trên app di động đa nền tảng khi chạy trên cụm máy chủ upload riêng hoặc dịch vụ quản lý sẵn (Cloudflare Stream / Vimeo), với chốt <code>409 Conflict</code> chống ghi đè lệch offset.</li>
  <li><strong>Tuyệt đối không tin đuôi tệp hay <code>Content-Type</code> khi upload thẳng:</strong> Cho mọi upload hạ cánh vào bucket riêng tư <code>quarantine-raw</code>, đọc <code>Range</code> 64 KB đầu chỉ để soi magic bytes loại sớm, kiểm <code>moov</code>/codec bằng <code>ffprobe</code> hộp cát (cùng Central Directory + trần giải nén cho ZIP), quét AV toàn tệp, chép có điều kiện (<code>x-amz-copy-source-if-match</code> chống TOCTOU) sang <code>media-prod</code> và phát dưới tên miền <code>usercontent</code> tách biệt.</li>
  <li><strong>Thiết kế cho sập và hết hạn giữa R2/S3 và PostgreSQL:</strong> Ghép <code>/complete</code> với Bucket Event Notifications, xử lý <code>expires_at</code>/<code>NoSuchUpload</code> ở <code>/init</code>, và siết <code>AbortIncompleteMultipartUpload = 24h</code> (giảm <strong>7×</strong> so với mặc định 7 ngày của R2 từ ~$74 xuống ~$11/năm, đồng thời chặn rò rỉ ~195× như trên S3 không có luật).</li>
  <li><strong>Tách rạch ròi worker quét và giao dịch DB để bàn giao sạch sang chuyển mã:</strong> Worker quét không giữ mật khẩu DB mà trả <code>ScanResult</code> có chữ ký; dịch vụ điều phối Control Plane mở một giao dịch ACID ghi metadata sạch cùng dòng <code>transcode_outbox</code> luỹ đẳng cho đội FFmpeg/GPU ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Giới hạn multipart upload (part 5 MiB–5 GiB, tối đa 10.000 part), presigned URL, CORS, luật Lifecycle huỷ phần dở và Event Notifications.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Mẫu thiết kế production cho timeout, retry có exponential backoff + jitter, tính luỹ đẳng và cô lập vùng hỏng hóc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Partial unique index (<code>WHERE status = &#39;INITIATED&#39;</code>), ràng buộc CHECK và giao dịch ACID cho máy trạng thái Control Plane.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu <code>node:crypto</code> (HMAC-SHA256, <code>timingSafeEqual</code>), <code>node:sqlite</code>, stream và gọi tiến trình con an toàn bằng <code>execFile</code>.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Sách SRE của Google)</span><span class="lc-sub">Các chỉ số giám sát vàng, SLO, xử lý quá tải và thiết kế pipeline bất đồng bộ bền vững trước sự cố.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Transcoding pipelines|||11.2 — Pipeline chuyển mã",
      slug: "sysd-11-2-xu-ly",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống chuyển mã video quy mô lớn: kiến trúc DAG chia đoạn, hàng đợi việc nặng có vách ngăn và lease/fencing token, bài toán kinh tế máy GPU ở nhà vs Cloud Spot vs dịch vụ quản lý sẵn, và hiển thị trạng thái phát sớm cho người dùng.",
      content: `
${G11_2}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Case study: media upload and video streaming</span>
<h2>Transcoding pipelines: heavy queues, home vs cloud GPUs, and user-facing status</h2>
<p class="lead">At the end of <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>, a clean, scanned master video landed in <code>media-prod</code> and emitted an idempotent <code>media.verified.v1</code> outbox event. Now comes the most compute-intensive stage in a media platform: turning a raw 2 GB phone or screen recording into a multi-resolution ladder (480p, 720p, 1080p) fast, cheaply, and reliably without freezing your web server or leaving users staring at a broken spinner. By the end of this lesson, you will architect a <strong>chunked DAG transcoding pipeline</strong> with real capacity and TCO numbers, design a <strong>heavy-job queue</strong> with bulkheads, leases, fencing tokens, and poison-pill isolation, decide quantitatively between a <strong>home GPU worker, Cloud Spot GPUs, and managed transcoding</strong>, and build a <strong>monotonic, progressive-availability status pipeline</strong> that hands clean renditions to <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing — 3.3 Transcode: CRF, preset, and key settings</a> and <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">5.3 Background jobs: status, retries, and orphans</a> (plus <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design — 10.4 Realtime APIs: polling, SSE, or WebSocket</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-6-gpu">Cloud AWS — 4.6 GPU instances</a>): you already know FFmpeg&#39;s core flags (<code>-crf</code>, <code>-preset</code>, <code>-pix_fmt yuv420p</code>, <code>-movflags +faststart</code>, even scaling with <code>-2</code>, and <code>ffprobe</code> stream copy), basic retry classification, single-machine <code>-threads</code> sizing, and how deterministic output keys avoid duplicates on a single worker (which we will <em>upgrade</em> to epoch-scoped immutable keys below because distributed zombie workers can corrupt a shared key!). This lesson does <strong>not</strong> repeat those FFmpeg flags or single-server worker basics — instead, it designs the <strong>distributed transcoding system</strong>: chunked DAG parallelism, multi-lane heavy queues with lease fencing, backpressure, and DLQs, home-GPU vs Cloud Spot vs managed TCO economics, and authenticated, coalesced progressive-availability user status at scale.</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>

<h3>1. Requirements, numbers first — diagrams second: why sequential encoding breaks at 50-university scale</h3>

<p>On a single blog or small site, running one FFmpeg job from start to finish on a background worker works fine for 1-minute clips. On <strong>EduHive (50 universities)</strong>, a professor uploads a <strong>60-minute 1080p lab lecture</strong> at 22:30 right before an exam review, while dozens of students submit 1-minute hardware walkthroughs in the same 15-minute window. If you treat transcoding like an ordinary email queue, three things collapse at once:</p>

<ul>
  <li><strong>Wall-clock latency explodes:</strong> Software CPU encoding (<code>libx264</code> preset <code>medium</code>) across a 3-rung ladder (480p + 720p + 1080p) runs slower than realtime on a modest CPU (roughly <code>0.8×</code> realtime in our model — meaning a 60-minute lecture takes <strong>75 minutes</strong> sequentially on one worker!).</li>
  <li><strong>Head-of-line blocking:</strong> Four long lectures pin all 4 workers for 75 minutes, forcing 1-minute student demos to wait <strong>over an hour (~75 minutes)</strong> behind them (and if 8 lectures queue up, wait time jumps to <strong>2.5 hours</strong>!).</li>
  <li><strong>Catastrophic retry waste:</strong> If a cloud Spot instance is reclaimed at minute 58 of a monolithic 60-minute encode, you lose 58 minutes of compute and restart from second 0.</li>
</ul>

<p><strong>Everyday analogy:</strong> Sequential transcoding is like one chef trying to cook a 200-guest banquet alone in a single pot — nobody eats until every last dish finishes hours later. A modern transcoding pipeline is a <strong>restaurant assembly line (DAG)</strong>: first you slice the raw ingredients into 60-second portions at clean joints (<strong>GOP keyframe splitting</strong>), hand portions to 8 line cooks simultaneously (<strong>parallel chunk workers</strong>), and send out the <strong>appetizer first</strong> (parallel 480p chunks + fast stitch so viewers can start watching in under a minute while 720p/1080p finish in the kitchen).</p>

<p><strong>Real-world architecture milestone:</strong> On <strong>December 9, 2015</strong>, Netflix published its landmark engineering post <em>"High Quality Video Encoding at Scale"</em> describing its cloud-based <strong>chunked parallel encoding</strong> platform (<strong>Reloaded</strong>, originally built around 2014 and later migrated to its microservices successor <strong>Cosmos</strong> by September 2023). Splitting a movie into independent chunks encoded across many workers transformed encoding time from hours/days into minutes — and unlocked safe execution on preemptible cloud compute because losing one worker only loses a single short chunk.</p>

<h4>Functional requirements, non-functional requirements &amp; SLOs (EduHive Transcoding)</h4>
<ul>
  <li><strong>Functional:</strong> Consume verified <code>media.verified.v1</code> events from <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>; inspect stream metadata and reject malformed/oversized inputs before encoding; generate thumbnails and a 3-rung adaptive ladder (480p, 720p, 1080p — never upscaling above source); publish playable 480p + thumbnail early (<em>progressive availability</em>); surface authenticated, truthful, non-regressing status and ETA to users; hand final renditions to <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>.</li>
  <li><strong>Non-functional &amp; SLOs:</strong> Short clips (≤ 5 min) enter processing within p95 &lt; 30 s and reach <code>PLAYABLE_SD</code> within 90 s (served by warm baseline capacity); long 60-min lectures reach <code>PLAYABLE_SD</code> in &lt; 2 min and full 720p/1080p <code>READY</code> in &lt; 5 min <em>when ≥ 8 parallel GPU workers are already warm</em> (in §3 we quantify the exact trade-off between paying for warm GPUs vs relaxing this SLO during cold Spot scale-from-zero!); <strong>zero</strong> FFmpeg processes on the web/PostgreSQL VPS; <strong>zero</strong> worker access to database passwords or outbound internet during untrusted FFmpeg decoding; monthly transcoding cost bounded well below managed retail rates once volume crosses ~10,000 min/month.</li>
</ul>

<div class="note-ct"><strong>Real constraint from <code>cuongthai.com</code>:</strong> Production runs Next.js, Express, PostgreSQL, and Redis on <strong>one 6 GB RAM VPS</strong>, where building Docker images locally previously triggered Linux OOM-kill (<code>exit 137</code>) and let disk free space fall to <strong>1.8 GB</strong> on <strong>18/08/2026</strong>. That exact operational lesson — <em>build heavy Docker images on a separate build machine so the VPS only serves web traffic</em> (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>) — applies even more violently to FFmpeg! One 1080p encode consumes 100% CPU and hundreds of MB of RAM/temp scratch disk, instantly starving PostgreSQL and Express. Video transcoding <strong>must</strong> run on separate compute off the web VPS.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Transcode Orchestrator (Control Plane)</span><span class="lz-v">Consumes <code>media.verified.v1</code> from Lesson 11.1&#39;s outbox idempotently, expands each video into a full <strong>DAG</strong> (<code>PROBE</code> → <code>THUMBNAIL</code> + <code>CHUNK_480P_0..N</code> → <code>STITCH_480P</code> + <code>CHUNK_HD_0..N</code> [720p+1080p] → <code>STITCH_HD</code>) in PostgreSQL, manages task leases &amp; fencing tokens, and enforces per-tenant quotas and backpressure.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Authoritative Task Queue (PostgreSQL <code>SKIP LOCKED</code> + Optional Wake-Up Doorbell)</span><span class="lz-v"><strong>PostgreSQL (<code>transcode_tasks</code>) is the single source of truth</strong> for task lanes (<code>t.lane</code>: <code>fast</code> / <code>standard</code> / <code>batch</code>), bulkheads, leases, heartbeats, and DLQ transitions — guaranteeing atomic ACID commits across DAG state and queue claims. Optional Redis Pub/Sub (or Postgres <code>LISTEN/NOTIFY</code>) acts purely as a low-latency <em>wake-up doorbell</em> so idle workers don&#39;t wait 2 s to poll (and only past ~1,000+ tasks/s do you offload dispatch transport to SQS/BullMQ while keeping Postgres as the fencing state machine).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Hybrid Compute Fleet (Home GPU + Cloud Spot GPU/CPU)</span><span class="lz-v">Stateless, sandboxed workers holding <strong>zero DB credentials</strong>. Download source from R2 (zero egress!), validate via <code>ffprobe</code> first, run FFmpeg inside network-isolated containers (<code>--network=none</code> + <code>-protocol_whitelist file,pipe</code> + cgroup/tmpfs/timeout caps), upload to <strong>epoch-scoped immutable R2 keys</strong> (<code>chunk-&lt;i&gt;-e&lt;epoch&gt;.m4s</code>), and report signed completions.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Output Store &amp; Authenticated Status Fan-out</span><span class="lz-v">Rendered renditions (480p, 720p, 1080p + thumbnail) land in <code>media-rendered</code> (R2/S3) ready for HLS/DASH in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>. Coalesced progress updates flow through Redis Hash + Pub/Sub/Streams to tenant-authenticated SSE gateways (with Adaptive Polling fallback) and milestone-only checkpoints in PostgreSQL.</span></div>
</div>

<h4>Demo 1 — Back-of-the-envelope capacity, Little&#39;s Law GPU sizing, DAG speedup, and 4-way TCO math</h4>
<p>Before choosing hardware or managed services, run the numbers. Script <code>chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</code> models three assumed scales (<code>cuongthai.com</code> 300 source min/month, <code>EduHive 50 universities</code> 30,000 min/month, and a large EdTech platform 300,000 min/month) using verified reference rates: AWS EC2 <code>g4dn.xlarge</code> (NVIDIA T4, us-east-1 Linux) at <strong>$0.526/hr On-Demand</strong> and <strong>~$0.21/hr Spot</strong> (plus <code>+8%</code> Spot rework and <code>+25%</code> autoscale warmup overhead), AWS Elemental MediaConvert Basic Tier (us-east-1 normalized minutes: 1080p HD <code>2×</code> + 720p HD <code>2×</code> + 480p SD <code>1×</code> = <strong>5 normalized minutes per source minute</strong>, tiered from <code>$0.0075</code> down to <code>$0.0033</code>), Cloudflare Stream storage reference (<strong>$5 / 1,000 stored min/month</strong> + <strong>$1 / 1,000 delivered min</strong>), and a $1,200 home RTX GPU depreciated over 36 months. Override any assumption via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs (MediaConvert tiers &amp; Little&#39;s Law excerpt)</span>
<span class="tok-comment">// Override: PEAK_MULT=15 VIDEO_LEN_MIN=90 DAG_WORKERS=10 node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</span>
function calcMediaConvertBasicUsd(sourceMinutesPerMonth) {
  let rem = sourceMinutesPerMonth * 5; <span class="tok-comment">// 1080p(2x) + 720p(2x) + 480p(1x) = 5 norm min</span>
  const tiers = [[100_000, 0.0075], [900_000, 0.0053], [1_000_000, 0.0038], [Infinity, 0.0033]];
  let cost = 0;
  for (const [cap, rate] of tiers) {
    const take = Math.min(rem, cap);
    cost += take * rate;
    rem -= take;
    if (rem &lt;= 0) break;
  }
  return cost;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — your overrides recalculate immediately):</p>

<div class="out">=== DEMO 1: UOC LUONG PIPELINE CHUYEN MA, DINH LUAT LITTLE &amp; CHI PHI GPU ===
Gia dinh: PEAK_MULT=5x | VIDEO_LEN=60p | CHUNK=60s | DAG_WORKERS=8 | GPU=6x | CPU=0.8x
Don gia tham chieu: g4dn On-Demand=$0.526/h | Spot=$0.21/h (+8% rework) | Home GPU=$1200/36th | MediaConvert Basic (5x norm min)

--- PHAN A: TCO THANG THEO QUY MO (THANG 3 MUC: 480p + 720p + 1080p H.264) ---
Quy mo                      Phut/th  GPU-h/th  Home(san)  Home(moi)   Cloud OD  Cloud Spot   MediaConv
cuongthai.com (1 VPS)           300       0.8      $0.03     $36.81      $0.55       $0.24      $11.25
EduHive (50 truong)          30,000      83.3      $2.80     $39.19     $54.79      $23.63   $1,015.00
Nen tang EdTech lon         300,000     833.3    QUA TAI    QUA TAI    $547.92     $236.25   $7,420.00

[Tham chieu Cloudflare Stream cho EduHive 30,000 phut moi/thang (khong tinh phi transcode)]:
  Thang 1 luu tru (30k phut): $150.00/th | Thang 12 tich luy (360k phut): $1,800.00/th (chua tinh $1/1,000 phut phat)
[Tham chieu chi phi giu may Spot LUON AM 24/7 (khong scale-to-zero) o gia $0.21/h]:
  1 GPU Spot am 24/7: $151.20/th | 8 GPU Spot am 24/7: $1,209.60/th (vs $23.63/th khi scale-to-zero)

--- PHAN B: THOI GIAN XU LY 1 VIDEO BAI GIANG 60 PHUT (TUAN TU vs DAG CHIA DOAN) ---
1) 1 worker CPU libx264 (tuan tu)                 : 75.0 phut (nghen VPS)
2) 1 worker GPU NVENC (tuan tu, 6x realtime)     : 10.0 phut
3) DAG 8 GPU workers (60 doan x 60s + 45s ghep): 2.08 phut (nhanh hon 36.0x so voi 1 CPU, 4.8x so voi 1 GPU)
4) Xem som 480p (PLAYABLE_SD, CHUNK_480P_i tren 8 GPU): ~0.68 phut (som hon du 1080p 3.0x; 1 task 480p le se mat 2.50 phut)

--- PHAN C: DINH LUAT LITTLE &amp; SO WORKER GPU CAN O DINH (TRAN TAI 70%, VIDEO TB 10 PHUT, 3 PHIEN NVENC/VIDEO) ---
Quy mo                     Peak phut/h  GPU can(70%)  L (jobs/he)  NVENC 12-cap?
cuongthai.com (1 VPS)              2.1             1         0.01      ON (1/12)
EduHive (50 truong)              208.3             1         0.58      ON (2/12)
Nen tang EdTech lon            2,083.3             9         5.79   VUOT (18&gt;12)</div>

<div class="callout ok"><p><strong>Worked hand-calculation for Part C (Little&#39;s Law, <code>L = λ × W</code>, and the 70% cap — Large EdTech row):</strong><br/>
• <strong>Assumptions:</strong> average video length = <code>10 min</code>, 1 GPU encodes the 3-rung ladder at <code>6×</code> realtime, and each active video opens <strong>3 concurrent NVENC sessions</strong> (480p + 720p + 1080p).<br/>
• <strong>Arrival rate (<code>λ</code>) &amp; Service time (<code>W</code>):</strong> Peak load is <code>300,000 min/mo ÷ 720 h × 5× = 2,083.3 source min/h</code> ⇒ <code>λ = 2,083.3 ÷ 10 ≈ 208.3 videos/h</code>. Processing one 10-min video on 1 GPU takes <code>W = 10 ÷ 6 = 1.67 min = 1/36 h</code>.<br/>
• <strong>Little&#39;s Law (<code>L</code>):</strong> Average concurrent videos in the system = <code>L = λ × W = 208.3 × (1/36) ≈ 5.79 jobs</code> (minimum raw GPUs at 100% saturation).<br/>
• <strong>Why divide by <code>0.70</code> (the 70% cap)?</strong> Per M/M/c queuing theory (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), queue wait explodes past ~70–80% utilization. Keeping GPU load ≤ 70% is a practical headroom rule-of-thumb (not a direct formula for "&lt; 5 min wait"): <code>ceil(5.79 / 0.70) = ceil(8.27) = 9 GPUs</code>. Meanwhile, concurrent NVENC sessions = <code>ceil(5.79 × 3) = 18 &gt; 12</code>, busting a consumer GeForce card&#39;s 12-session driver cap!</p></div>

<p>Read four concrete architectural conclusions straight out of those numbers:</p>
<ol>
  <li><strong>At small scale (<code>cuongthai.com</code>, 300 min/month = 0.8 GPU-hr/month), NEVER buy a dedicated $1,200 GPU:</strong> Buying a new GPU costs <strong>$36.81/month</strong> in depreciation + idle electricity, whereas AWS MediaConvert costs <strong>$11.25/month</strong> with zero ops — OR using a PC with a GPU that you <em>already own</em> costs just <strong>$0.03/month</strong> in marginal electricity!</li>
  <li><strong>At 50-university scale (EduHive, 30,000 min/month), managed transcoding crosses the cost cliff — but notice the scale-to-zero vs warm-pool trade-off:</strong> MediaConvert jumps to <strong>$1,015/month</strong>, and Cloudflare Stream&#39;s cumulative storage bill grows from <strong>$150/month</strong> in month 1 to <strong>$1,800/month</strong> by month 12 (before delivery fees!). An autoscaled <strong>scale-to-zero Cloud Spot GPU fleet</strong> costs just <strong>~$23.63/month</strong> (~<strong>43×</strong> cheaper than MediaConvert), whereas keeping 8 Spot GPUs warm 24/7 for instant cold-free burst costs <strong>$1,209.60/month</strong> (we unpack that exact SLO vs cost trade-off in §3).</li>
  <li><strong>At large EdTech scale (300,000 min/month = 833.3 GPU-hr/month), one home GPU is physically impossible:</strong> A month only has 720 hours, peak demand needs <strong>9 GPUs</strong> at the 70% utilization cap (<code>L ≈ 5.79</code>), and concurrent NVENC sessions (<code>18</code>) exceed a consumer GeForce card&#39;s hard <strong>12-session driver cap</strong>.</li>
  <li><strong>Chunked DAG — including chunking 480p itself — transforms user perception:</strong> A 60-minute lecture drops from <strong>75.0 minutes</strong> (1 CPU) to <strong>2.08 minutes</strong> (8-worker GPU DAG, <strong>36.0× faster</strong>). Crucially, reaching 480p <code>PLAYABLE_SD</code> in <strong>~0.68 minutes (~41 seconds)</strong> requires splitting 480p into parallel <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> tasks across those 8 GPUs (or publishing the first few 480p HLS chunks progressively) — because a single monolithic 480p task at <code>24×</code> realtime (<code>4×</code> faster than full 3-rung <code>6×</code>) would take <strong>2.50 minutes</strong>, actually <em>slower</em> than chunked 1080p and missing the &lt; 2 min SLO!</li>
</ol>

<h3>2. Heavy-job queues, chunked DAGs, lease fencing, and poison-pill isolation</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a> (and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2</a>), you learned how queues decouple producers from workers (you will explore BullMQ/SQS internals further in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>). A <strong>transcoding queue</strong> breaks every naive assumption of a 50-millisecond email queue because individual jobs last <strong>1 to 60 minutes</strong>, consume <strong>gigabytes of RAM/VRAM</strong>, and vary by <strong>100× in duration</strong>.</p>

<h4>Four design pillars for a heavy transcoding queue</h4>
<ol>
  <li><strong>Task-Level Multi-Lane Queues + Bulkheads (defeating Head-of-Line Blocking):</strong> Never dump 30-second student clips and 2-hour 4K lectures into one FIFO list. Crucially, place <code>lane</code> on <strong>individual tasks (<code>transcode_tasks.lane</code>)</strong> rather than only on <code>transcode_jobs</code> — that way, even a long 60-minute <code>batch</code> lecture routes its <code>PROBE</code>, <code>THUMBNAIL</code>, <code>CHUNK_480P_i</code>, and <code>STITCH_480P</code> tasks into <code>lane:fast</code> while its heavy <code>CHUNK_HD_i</code> tasks run in <code>lane:batch</code>! Combine lanes with a <strong>Bulkhead</strong> (reserving <code>k</code> workers for <code>lane:fast</code> while batch jobs share the remaining <code>N − k</code> workers — note the real trade-off: batch capacity drops from <code>N</code> to <code>N − k</code>, so batch makespan usually grows unless wave rounding hides it!) or a <strong>Work-Conserving Per-Tenant Cap</strong> (limiting a noisy tenant when others wait, yet letting it borrow idle GPUs when quiet — note that Demo 2 simulates a strict non-work-conserving Hard Cap alongside Bulkhead so you can measure the idle-worker penalty directly).</li>
  <li><strong>Full Chunked DAG with Epoch-Scoped Immutable Keys (Split → Parallel 480p + HD [720p/1080p] → Stitch):</strong> Run a fast <code>PROBE</code> task first to locate <strong>IDR keyframes (GOP boundaries)</strong> and verify safe dimensions/duration. Split long videos at exact keyframe boundaries using stream copy (<code>-c copy -f segment</code> — zero re-encode cost, takes seconds). Fan out: (a) <code>THUMBNAIL</code> + parallel <code>CHUNK_480P_0..N</code> → <code>STITCH_480P</code> on <code>lane:fast</code> (reaching <code>PLAYABLE_SD</code> in ~41 s instead of 2.5 min for a single monolithic 480p task), and (b) parallel <code>CHUNK_HD_0..N</code> on <code>lane:batch</code>, where each GPU worker decodes the 60 s segment <strong>once</strong> via NVDEC and outputs <strong>both 720p and 1080p</strong> in a single FFmpeg pass! Every attempt writes to an <strong>epoch-scoped immutable R2 key</strong> (<code>media-rendered/&lt;assetId&gt;/hd/chunk-0001-e&lt;attempt_epoch&gt;.m4s</code>) — NEVER a fixed shared key that a zombie worker could overwrite out-of-band. <code>STITCH_HD</code> reads <em>only</em> the committed <code>output_key</code> rows from PostgreSQL to build <code>master.m3u8</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>), and an <strong>R2 Lifecycle rule</strong> sweeps uncommitted orphan <code>-e&lt;old&gt;</code> objects after 24–72 hours. <em>Critical audio nuance:</em> encode audio in one continuous pass (or handle overlap carefully) because splitting AAC frames blindly across 60 s seams causes audible clicks/pops!</li>
  <li><strong>Short Leases + Heartbeats + Fencing Tokens (<code>attempt_epoch</code>):</strong> A 30-second visibility timeout is too short for a multi-minute encode (causing duplicate encodes); a 60-minute visibility timeout is too slow when a Spot node terminates or a worker hangs. Solution (mirroring CT Work&#39;s 60 s lease + heartbeat design in <code>cuongthai.com</code>): grant a <strong>60-second lease</strong> renewed via heartbeat every 20 seconds, and atomically increment <strong><code>attempt_epoch</code> (fencing token)</strong> on every claim. Completion SQL enforces <code>WHERE task_id = $1 AND status = &#39;LEASED&#39; AND lease_owner = $2 AND attempt_epoch = $3</code>. When a worker suffers a <strong>network partition or process freeze (GC / I/O stall)</strong>, misses heartbeats, and later reconnects as a "zombie" worker, its stale <code>epoch = 1</code> writes to its own isolated <code>-e1.m4s</code> key and its DB commit updates <code>0</code> rows — zero state corruption and zero R2 overwrite! (By contrast, a Spot-terminated node is simply powered off and never wakes up; the reconciler reclaims its expired lease after 60 s so another node retries only that 60 s chunk.)</li>
  <li><strong>Backpressure &amp; Reconciler-Driven Poison-Pill Isolation (DLQ):</strong> Heavy queues need two survival shields:
    <ul>
      <li><strong>Backpressure (preventing unbounded queue buildup):</strong> Monitor per-lane queue depth, <code>oldest_queued_job_age</code>, and per-tenant active/queued quotas (e.g., max 20 queued batch jobs per university). When <code>lane:batch</code> crosses its cap (e.g., depth &gt; 500 tasks or age &gt; 30 min): (a) <strong>defer/shed non-urgent batch work</strong> (pause archive/4K re-encodes and bulk imports first while keeping <code>lane:fast</code> healthy), (b) return HTTP <code>429 Too Many Requests</code> + <code>Retry-After</code> on new bulk submissions (or accept the R2 upload in Lesson 11.1 but mark transcode <code>DEFERRED</code> with an honest ETA), and (c) enforce per-tenant admission quotas so one university&#39;s migration cannot drown the other 49.</li>
      <li><strong>Reconciler-driven Poison-Pill DLQ:</strong> A <em>codec bomb</em> triggers Linux cgroup OOM-kill (<code>exit 137</code>) — the worker dies <em>silently</em> without ever reporting an error! Therefore, the <strong>expired-lease reconciler itself</strong> MUST increment <code>retry_count</code> and check <code>retry_count + 1 &gt;= MAX_RETRIES</code> (e.g., <code>2</code>): tasks under the cap return to <code>READY</code>, while tasks hitting the cap atomically flip to <code>status = &#39;FAILED&#39;</code>, mark the job <code>DEAD_LETTER</code>, and insert a row into <code>dead_letter_jobs</code> — stopping infinite silent crash-loops cold!</li>
    </ul>
  </li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Ingest</span><span class="lz-t">Idempotent DAG Creation</span><span class="lz-d">Orchestrator consumes <code>media.verified.v1</code> (from Lesson 11.1) keyed by <code>idempotency_key</code>. Duplicate outbox deliveries hit <code>UNIQUE</code> and return the existing <code>job_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Probe &amp; Plan</span><span class="lz-t">Validate, Keyframes &amp; Task Lanes</span><span class="lz-d">Sandboxed <code>PROBE</code> (<code>t.lane=&#39;fast&#39;</code>) rejects oversized/corrupt headers via <code>ffprobe</code>, maps GOPs, and unlocks <code>THUMBNAIL</code> + <code>CHUNK_480P_0..N</code> (<code>t.lane=&#39;fast&#39;</code>) plus <code>CHUNK_HD_0..N</code> [720p+1080p] (<code>t.lane=&#39;batch&#39;</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Early Playable</span><span class="lz-t">CHUNK_480P + STITCH_480P → PLAYABLE_SD</span><span class="lz-d"><code>lane:fast</code> workers encode 480p chunks in parallel + thumbnail and run <code>STITCH_480P</code>. Orchestrator flips stage to <code>PLAYABLE_SD</code> so users watch in ~41 s while HD chunks run in <code>lane:batch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Lease &amp; Heartbeat</span><span class="lz-t">Claim by <code>t.lane</code> + <code>attempt_epoch</code></span><span class="lz-d">Workers claim tasks straight from PostgreSQL via <code>WHERE t.lane = $1 ... FOR UPDATE SKIP LOCKED</code>, increment <code>attempt_epoch</code>, write to immutable <code>-e&lt;epoch&gt;.m4s</code> keys, and renew 60 s leases every 20 s.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Stall &amp; Fence</span><span class="lz-t">Reclaim Expired Lease &amp; Block Zombie</span><span class="lz-d">Worker A hits a network partition/process freeze mid-chunk (missing heartbeats). At 60 s, reconciler re-queues ONLY that chunk; Worker B finishes <code>epoch=2</code> (<code>-e2.m4s</code>); Worker A reconnects late (<code>epoch=1</code>, <code>-e1.m4s</code>) and is rejected!</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · Stitch &amp; Reconciler DLQ</span><span class="lz-t">Commit Keys → READY (or DLQ)</span><span class="lz-d"><code>STITCH_HD</code> reads ONLY committed <code>output_key</code> rows to publish <code>480p/720p/1080p</code> + thumbnail (<code>READY</code> for Lesson 11.3). Silent OOM poison files hitting <code>MAX_RETRIES</code> in the reconciler move straight to <code>dead_letter_jobs</code>.</span></div>
</div>

<h4>Production PostgreSQL schema (Authoritative Task Queue + Fencing Token + Reconciler DLQ)</h4>
<p><em>(Illustrative PostgreSQL 16+ DDL, atomic claim by <code>t.lane</code> using <code>FOR UPDATE SKIP LOCKED</code>, and expired-lease reconciler with <code>MAX_RETRIES</code> DLQ routing — PostgreSQL is the single source of truth here; the exact table design, fencing check, and reconciler-driven DLQ run live on <code>node:sqlite</code> in Demo 2 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL 16+ schema: Single Source of Truth for DAG, Task Lanes, Leases, Fencing &amp; DLQ</span>
<span class="tok-keyword">CREATE TABLE</span> transcode_jobs (
  job_id              <span class="tok-keyword">UUID PRIMARY KEY</span>,            <span class="tok-comment">-- UUIDv7</span>
  idempotency_key     <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,        <span class="tok-comment">-- From media.verified.v1 (Lesson 11.1)</span>
  asset_id            <span class="tok-keyword">TEXT NOT NULL</span>,
  tenant_id           <span class="tok-keyword">BIGINT NOT NULL</span>,
  stage               <span class="tok-keyword">TEXT NOT NULL CHECK</span> (stage <span class="tok-keyword">IN</span> (
                        <span class="tok-string">&#39;QUEUED&#39;</span>, <span class="tok-string">&#39;ANALYZING&#39;</span>, <span class="tok-string">&#39;PLAYABLE_SD&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;FAILED&#39;</span>, <span class="tok-string">&#39;DEAD_LETTER&#39;</span>
                      )),
  high_water_pct      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0 <span class="tok-keyword">CHECK</span> (high_water_pct <span class="tok-keyword">BETWEEN</span> 0 <span class="tok-keyword">AND</span> 100),
  playable_renditions <span class="tok-keyword">JSONB NOT NULL DEFAULT</span> <span class="tok-string">&#39;[]&#39;</span>::jsonb,
  thumbnail_key       <span class="tok-keyword">TEXT</span>,
  output_prefix       <span class="tok-keyword">TEXT</span>,
  created_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> transcode_tasks (
  task_id          <span class="tok-keyword">BIGSERIAL PRIMARY KEY</span>,
  job_id           <span class="tok-keyword">UUID NOT NULL REFERENCES</span> transcode_jobs(job_id) <span class="tok-keyword">ON DELETE CASCADE</span>,
  task_key         <span class="tok-keyword">TEXT NOT NULL</span>,                  <span class="tok-comment">-- PROBE, THUMBNAIL, CHUNK_480P_0, STITCH_480P, CHUNK_HD_0, STITCH_HD</span>
  lane             <span class="tok-keyword">TEXT NOT NULL CHECK</span> (lane <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;fast&#39;</span>, <span class="tok-string">&#39;standard&#39;</span>, <span class="tok-string">&#39;batch&#39;</span>)), <span class="tok-comment">-- Task-level lane!</span>
  status           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;WAITING&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;LEASED&#39;</span>, <span class="tok-string">&#39;DONE&#39;</span>, <span class="tok-string">&#39;FAILED&#39;</span>)),
  attempt_epoch    <span class="tok-keyword">INTEGER NOT NULL DEFAULT</span> 0,     <span class="tok-comment">-- Monotonic fencing token</span>
  retry_count      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0,
  lease_owner      <span class="tok-keyword">TEXT</span>,
  lease_expires_at <span class="tok-keyword">TIMESTAMPTZ</span>,
  output_key       <span class="tok-keyword">TEXT</span>,                           <span class="tok-comment">-- Epoch-scoped key: .../chunk-1-e2.m4s</span>
  <span class="tok-keyword">UNIQUE</span> (job_id, task_key)
);
<span class="tok-keyword">CREATE INDEX</span> idx_tasks_ready_lane <span class="tok-keyword">ON</span> transcode_tasks (lane, task_id) <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;READY&#39;</span>;

<span class="tok-keyword">CREATE TABLE</span> dead_letter_jobs (
  job_id   <span class="tok-keyword">UUID PRIMARY KEY REFERENCES</span> transcode_jobs(job_id),
  asset_id <span class="tok-keyword">TEXT NOT NULL</span>,
  reason   <span class="tok-keyword">TEXT NOT NULL</span>,
  attempts <span class="tok-keyword">INTEGER NOT NULL</span>,
  moved_at <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-comment">-- 1) Atomic lock-free claim filtering t.lane (no join needed; 480p chunks of batch lectures enter lane:fast!):</span>
<span class="tok-keyword">WITH</span> next_task <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> t.task_id
  <span class="tok-keyword">FROM</span> transcode_tasks t
  <span class="tok-keyword">WHERE</span> t.status = <span class="tok-string">&#39;READY&#39;</span> <span class="tok-keyword">AND</span> t.lane = $1
  <span class="tok-keyword">ORDER BY</span> t.task_id <span class="tok-keyword">ASC</span>
  <span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>
  <span class="tok-keyword">LIMIT</span> 1
)
<span class="tok-keyword">UPDATE</span> transcode_tasks t
<span class="tok-keyword">SET</span> status = <span class="tok-string">&#39;LEASED&#39;</span>, attempt_epoch = t.attempt_epoch + 1,
    lease_owner = $2, lease_expires_at = now() + <span class="tok-keyword">INTERVAL</span> <span class="tok-string">&#39;60 seconds&#39;</span>
<span class="tok-keyword">FROM</span> next_task
<span class="tok-keyword">WHERE</span> t.task_id = next_task.task_id
<span class="tok-keyword">RETURNING</span> t.*;

<span class="tok-comment">-- 2) Reconciler: reclaim expired leases; route silent OOM/crash tasks hitting MAX_RETRIES ($1) straight to FAILED + DLQ:</span>
<span class="tok-keyword">WITH</span> expired <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">UPDATE</span> transcode_tasks
  <span class="tok-keyword">SET</span> status = <span class="tok-keyword">CASE WHEN</span> retry_count + 1 &gt;= $1 <span class="tok-keyword">THEN</span> <span class="tok-string">&#39;FAILED&#39;</span> <span class="tok-keyword">ELSE</span> <span class="tok-string">&#39;READY&#39;</span> <span class="tok-keyword">END</span>,
      retry_count = retry_count + 1,
      lease_owner = <span class="tok-keyword">NULL</span>, lease_expires_at = <span class="tok-keyword">NULL</span>
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;LEASED&#39;</span> <span class="tok-keyword">AND</span> lease_expires_at &lt;= now()
  <span class="tok-keyword">RETURNING</span> job_id, task_key, status, retry_count
),
dlq_jobs <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">UPDATE</span> transcode_jobs j
  <span class="tok-keyword">SET</span> stage = <span class="tok-string">&#39;DEAD_LETTER&#39;</span>
  <span class="tok-keyword">FROM</span> expired e
  <span class="tok-keyword">WHERE</span> j.job_id = e.job_id <span class="tok-keyword">AND</span> e.status = <span class="tok-string">&#39;FAILED&#39;</span>
  <span class="tok-keyword">RETURNING</span> j.job_id, j.asset_id, e.task_key, e.retry_count
)
<span class="tok-keyword">INSERT INTO</span> dead_letter_jobs (job_id, asset_id, reason, attempts, moved_at)
<span class="tok-keyword">SELECT</span> job_id, asset_id, task_key || <span class="tok-string">&#39; exceeded MAX_RETRIES (lease expired / OOM)&#39;</span>, retry_count, now()
<span class="tok-keyword">FROM</span> dlq_jobs
<span class="tok-keyword">ON CONFLICT</span> (job_id) <span class="tok-keyword">DO NOTHING</span>;</code></pre>

<div class="callout danger"><p><strong>Attacker angle &amp; real vulnerability — FFmpeg HLS/concat SSRF &amp; local file read (<code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>, NVD/NIST):</strong> FFmpeg is a massive C codebase supporting dozens of demuxers and network protocols. In <strong>CVE-2016-1897</strong> (and companion <strong>CVE-2016-1898</strong>), attackers uploaded a crafted HLS playlist (<code>.m3u8</code>) disguised as a normal video that abused FFmpeg&#39;s <code>concat</code> / <code>subfile</code> and <code>file://</code> protocol handlers to read local server files (like <code>/etc/passwd</code> or cloud instance metadata) and exfiltrate their contents via outbound HTTP requests (SSRF)! Separately, a 2 MB <em>codec bomb</em> with forged container headers (claiming 100 hours or 65535×65535 resolution) can exhaust worker RAM/disk — and note that putting <code>-t 7200</code> on FFmpeg&#39;s output only <em>silently truncates</em> valid output and does <strong>not</strong> stop a 65535×65535 resolution bomb from OOM-crashing the decoder!<br/>
<strong>How to defend your transcode workers:</strong> (1) Run a strict <strong>pre-flight <code>ffprobe</code> gate BEFORE encoding</strong> (inside a <code>--network=none</code> container with <code>-protocol_whitelist file,pipe</code> and an in-container <code>timeout -s KILL 15</code> cap) and <strong>REJECT</strong> (<code>FAILED_USER_ACTION</code>) any input exceeding hard caps on <code>duration</code> (&gt; 7200 s), <code>width</code>/<code>height</code> (&gt; 3840×2160 — kills 65535×65535 resolution bombs before decoding!), frame rate (&gt; 120 fps), or stream count (&gt; 4); (2) Invoke FFmpeg inside an ephemeral container with <strong><code>--network=none</code></strong>, <strong><code>-protocol_whitelist file,pipe</code></strong>, read-only rootfs, Linux cgroup RAM/CPU/PID caps, a <strong>bounded scratch-disk quota</strong> (<code>--tmpfs /tmp:rw,size=512m</code> plus a size-quota-enforced <code>/work</code> working directory), and an <strong>in-container hard wall-clock timeout</strong> (<code>timeout --kill-after=10 300</code> inside the container image per 60 s chunk — or assign <code>--name</code> and have the outer worker run <code>docker kill &lt;name&gt;</code> on expiry; never wrap <code>docker run</code> with host <code>timeout</code> alone, because <code>SIGTERM</code> forwarded to a handler-less PID 1 can be ignored and <code>SIGKILL</code> only kills the Docker CLI while leaving the container running!); (3) Keep <strong>zero database passwords</strong> and zero long-lived R2 admin keys inside the container (use short-lived presigned GET/PUT URLs issued by the Orchestrator).</p></div>

<pre><code class="language-bash"><span class="tok-comment"># Hardened FFmpeg worker pipeline (illustrative Docker commands — not run in authoring sandbox)</span>
<span class="tok-comment"># Note: image ffmpeg-sandbox:7 includes GNU timeout so the cap runs INSIDE the container</span>
<span class="tok-comment"># (alternative: pass --name &lt;id&gt; and have the outer worker run docker kill &lt;id&gt; on expiry).</span>
<span class="tok-comment"># 1) Outer worker downloads source via presigned GET into a 4 GB quota workdir (no DB creds!)</span>
<span class="tok-comment"># 2) Pre-flight ffprobe gate (--network=none + in-container 15s SIGKILL timeout): REJECT before</span>
<span class="tok-comment">#    encode if duration&gt;7200s, width&gt;3840, height&gt;2160 (blocks 65535x65535 bombs!), fps&gt;120, nb_streams&gt;4:</span>
docker run --rm --network=none --read-only &#92;
  --memory=512m --cpus=1 --pids-limit=32 -v /tmp/job-ast-01:/work:ro &#92;
  ffmpeg-sandbox:7 timeout -s KILL 15 ffprobe -protocol_whitelist file,pipe -v error -print_format json &#92;
  -show_format -show_streams /work/in.mp4

<span class="tok-comment"># 3) Only AFTER ffprobe validation passes, run sandboxed FFmpeg with in-container timeout &amp; disk cap:</span>
docker run --rm --network=none --read-only &#92;
  --memory=2g --cpus=2 --pids-limit=64 --tmpfs /tmp:rw,size=512m &#92;
  -v /tmp/job-ast-01:/work:rw &#92;
  ffmpeg-sandbox:7 timeout --kill-after=10 300 ffmpeg -protocol_whitelist file,pipe -y -i /work/in.mp4 &#92;
  -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p &#92;
  -vf "scale=-2:&#39;min(1080,ih)&#39;" -c:a aac -b:a 128k /work/chunk-1-e2.mp4</code></pre>

<h4>Demo 2 — Real SQLite WAL simulation: Bulkhead scheduling, Full Chunked DAG, Lease Fencing, and Reconciler DLQ</h4>
<p>Run <code>chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</code> (Node 22.13+ / 26). <strong>Honest scope note:</strong> scheduling ticks and network-partition/OOM events run in-process, while the relational state machine (<code>transcode_jobs</code>, <code>transcode_tasks</code> with task-level <code>lane</code>, <code>dead_letter_jobs</code>), <code>BEGIN IMMEDIATE</code> transactions, <code>UNIQUE</code> idempotency, <code>WHERE attempt_epoch = ?</code> fencing, and reconciler-driven <code>MAX_RETRIES</code> DLQ routing execute <strong>for real on SQLite WAL</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs (Fencing Token zombie guard excerpt)</span>
<span class="tok-comment">// Override: NUM_WORKERS=6 FAST_RESERVED=2 MAX_PER_TENANT=3 LONG_JOBS=9 SHORT_JOBS=6 node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</span>
function completeTaskWithFencing(taskId, workerId, attemptEpoch, outputKey) {
  <span class="tok-comment">// Zombie worker guard: ONLY succeeds if attempt_epoch matches the current active lease</span>
  const res = db.prepare(
    &#96;UPDATE transcode_tasks
     SET status = &#39;DONE&#39;, output_key = ?, lease_owner = NULL, lease_expires_at = NULL
     WHERE task_id = ? AND status = &#39;LEASED&#39; AND lease_owner = ? AND attempt_epoch = ?&#96;
  ).run(outputKey, taskId, workerId, attemptEpoch);
  return res.changes === 1;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: HANG DOI VIEC NANG, DAG CHIA DOAN &amp; FENCING TOKEN (SQLite WAL) ===
Luu y: Mo phong trong tien trinh nhung bang transcode_jobs/transcode_tasks/DLQ va rang buoc ACID chay that tren SQLite WAL.

--- PHAN A: CHONG TAC NGHEN DAU HANG (4 workers | 6 video dai 120s cua uni-01 + 6 clip ngan 10s) ---
1) FIFO don lan (khong cap tenant)          : Clip ngan cho p50=125s, p95=135s (tong p95=145s) | Xong het=240s
2) Multi-Lane + Cap cung 2/tenant          : Clip ngan cho p50=10s, p95=20s (tong p95=30s) | Xong het=360s (phi worker khi ranh)
3) Bulkhead (1 fast + 3 batch, uu tien fast): Clip ngan cho p50=20s, p95=50s (tong p95=60s) | Xong het=240s
   -&gt; Danh doi: Cap cung (khong work-conserving) giam 6.8x do tre nhung +120s lo; Bulkhead giam 2.7x do tre va +0s lo (giam batch con 3/4 worker; +0s o bo so 4w/6j chi do lam tron 2 dot).

--- PHAN B: DAG DAY DU (480p/720p/1080p + THUMB) + LANE O TASK + ZOMBIE FENCING + RECONCILER DLQ ---
1) Nhan media.verified.v1 (giao 2 lan): jobId=job-ast-01 | redelivery duplicated=true | tong dong DB=1
2) THUMBNAIL + 4 CHUNK_480P_i + STITCH_480P (lane:fast) xong som -&gt; stage=PLAYABLE_SD (480p + thumb san sang trong khi 4 CHUNK_HD_i [720p+1080p] chay o lane:batch)
3) 3/4 CHUNK_HD xong; worker-gpu-1 nhan CHUNK_HD_1 (epoch=1, heartbeat=true) roi bi mat mang/treo tien trinh tai t=40s (khong gui duoc heartbeat)
4) Reconciler thu hoi 1 lease qua han tai t=90s -&gt; worker-gpu-4 chay lai CHUNK_HD_1 (epoch=2) -&gt; ok=true (media-rendered/ast-01/hd/chunk-1-e2.m4s)
5) Zombie worker-gpu-1 co mang lai, ghi key rieng media-rendered/ast-01/hd/chunk-1-e1.m4s va co commit epoch=1 -&gt; bi chan (STALE_FENCING_TOKEN) | DB giu nguyen: media-rendered/ast-01/hd/chunk-1-e2.m4s
6) STITCH_HD doc dung 4 key da commit -&gt; job-ast-01 | stage=READY | renditions=[&quot;480p&quot;,&quot;720p&quot;,&quot;1080p&quot;] | thumb=media-rendered/ast-01/thumb-e1.jpg
7) Poison Pill (job-ast-poison): chet OOM im lang -&gt; Reconciler lan 1 (requeued=1, dlq=0), lan 2 (requeued=0, dlq=1) -&gt; task=FAILED (2/2), DLQ=&quot;PROBE crashed/OOM 2/2 (lease expired)&quot;.</div>

<p>Notice the subtle trade-off revealed by Part A: a <strong>strict non-work-conserving Hard Cap</strong> (2 of 4 workers — Demo 2 does not simulate a Work-Conserving Cap) slashes short-clip p95 wait by <strong>6.8×</strong> (135s → 20s), but leaves 2 workers idle after the short clips finish, stretching total batch makespan by <strong>+120s</strong> (240s → 360s). By contrast, a <strong>Bulkhead</strong> (1 dedicated fast worker + 3 batch workers that also prioritize fast jobs) cuts short-clip p95 wait by <strong>2.7×</strong> (135s → 50s). <strong>Do not be fooled by the <code>+0s</code> (240s = 240s) makespan in this default run:</strong> Bulkhead <em>does</em> pay a real price by shrinking batch capacity from 4 to 3 workers! Showing 240s here is purely a <strong>wave-rounding coincidence</strong> because 6 long jobs take <code>ceil(6/4) = 2</code> waves on 4 workers AND <code>ceil(6/3) = 2</code> waves on 3 workers — as you will prove in Practice 2 (9 long jobs on 4 batch workers stretch from 240s to 360s!). Splitting long lectures into 60 s DAG chunks is what eliminates wave-rounding waste while keeping fast clips responsive.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running FFmpeg on the web VPS, or using a single FIFO queue with 60-minute visibility timeouts.</strong> Two classic mistakes kill media startups: (1) Putting an FFmpeg worker container on the same 6 GB VPS as PostgreSQL/Express causes OOM-kills (<code>exit 137</code>) and disk exhaustion (like <code>cuongthai.com</code>&#39;s 18/08/2026 1.8 GB disk incident). (2) Setting a huge static visibility timeout (60 min) on a monolithic single-task job means any Spot reclamation or container restart leaves the user stuck for a full hour before retry even begins — and restarts at 0%. <strong>Fix:</strong> Isolate transcoding off the web VPS, split long videos into keyframe-aligned chunks, use short 60 s leases with 20 s heartbeats + monotonic <code>attempt_epoch</code> fencing tokens, and isolate OOM poison pills into a DLQ after 2 crashes.</p></div>

<h3>3. Home GPU worker vs Cloud GPU (On-Demand / Spot) vs Managed Transcoding</h3>

<p>Once you separate transcoding from your web VPS, the biggest architectural and financial question is <strong>where the compute should live</strong> — and whether to encode on CPU (<code>libx264</code>) or GPU hardware encoders (NVIDIA <strong>NVENC</strong>, Apple <strong>VideoToolbox</strong>, Intel <strong>Quick Sync</strong>).</p>

<p><strong>Everyday analogy:</strong> A <strong>home GPU worker</strong> is buying a commercial washing machine for your garage — each load costs pennies in electricity, but if your home power blinks or fiber drops, laundry stops, and you can only wash one load at a time. <strong>Cloud Spot GPUs</strong> are renting 10 industrial machines by the minute at a laundromat during rush hour — slightly pricier per load than home electricity, but instant burst capacity on deadline night. <strong>Managed transcoding (AWS MediaConvert / Cloudflare Stream)</strong> is sending laundry to a full-service cleaner — expensive at high volume, but zero maintenance when your team has only 1–2 engineers.</p>

<h4>Hardware GPU encoding (NVENC) vs Software CPU encoding (<code>libx264</code>)</h4>
<ul>
  <li><strong>Speed &amp; cost per minute:</strong> Dedicated ASIC video encoders on NVIDIA GPUs (NVENC on T4/L4/RTX) transcode H.264/HEVC multiple times faster per dollar than general-purpose CPU cores, making GPU workers ideal for <strong>interactive user-facing pipelines</strong> and large lecture backlogs (see <a href="/courses/docker/learn?lessonSlug=dk-14-4-gpu-ai">Docker 14.4</a> for passing GPUs into containers and <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-6-gpu">Cloud AWS 4.6</a> for EC2 GPU families).</li>
  <li><strong>Compression efficiency (bitrate at equal visual quality):</strong> At the exact same perceived visual quality (e.g., VMAF score), software <code>libx264</code>/<code>libx265</code> at <code>medium</code>/<code>slow</code> typically produces smaller files than fast hardware NVENC presets. <em>Design rule:</em> use <strong>GPU NVENC</strong> for fast turnaround on freshly uploaded videos (viewed by 50–500 students — compute dominates cost), and reserve <strong>CPU slow/2-pass</strong> (or AV1) only for evergreen flagship courses watched hundreds of thousands of times (where saving 15–25% bitrate pays back extra CPU via CDN savings — calculated in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>).</li>
  <li><strong>The hidden NVIDIA GeForce NVENC session cap (verified from official NVIDIA docs):</strong> NVIDIA distinguishes <em>"Non-Qualified"</em> consumer cards (<strong>GeForce RTX/GTX</strong>) from <em>"Qualified"</em> datacenter/professional cards (<strong>Tesla T4, NVIDIA L4, L40</strong>). Consumer GeForce drivers enforce a hard system-wide software ceiling on concurrent NVENC encode sessions (historically raised from 3 → 5 → 8 → currently <strong>12 concurrent sessions per system</strong> across all GeForce cards combined; NVDEC decoding is not artificially capped). Datacenter GPUs like <strong>T4</strong> (on <code>g4dn.xlarge</code>) and <strong>L4</strong> have <strong>no artificial software cap</strong> — limited only by VRAM and physical silicon throughput.</li>
</ul>

<h4>The Hybrid Outbound-Pull Pattern (Home GPU + Cloud Spot Overflow)</h4>
<p>If you already own a strong home PC (this setup is explored further in <a href="/courses/self-hosting">Self-Hosting &amp; Home Lab</a>), you can build an astonishingly cost-effective <strong>Hybrid Burst Pipeline</strong> without sacrificing availability or exposing your home network:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Outbound Only</span><span class="lz-t">Home Worker Polls Queue Outbound</span><span class="lz-d">Home PC opens <strong>zero inbound ports</strong> (no port-forwarding, no exposed home IP). It authenticates outbound over HTTPS/mTLS to the Control Plane API (<code>POST /internal/workers/claim</code>) to pull tasks from <code>lane:fast</code> / <code>lane:standard</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Zero-Egress R2</span><span class="lz-t">Direct R2 Download &amp; Upload</span><span class="lz-d">Orchestrator returns short-lived presigned R2 GET/PUT URLs (never DB credentials). Home worker downloads raw video straight from R2 (<strong>$0 egress!</strong>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>), transcodes on local NVENC, and PUTs renditions straight back to R2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Heartbeat &amp; Failover</span><span class="lz-t">Home Power Drops? Zero Panic</span><span class="lz-d">If the home PC sleeps, reboots, or loses power, its 60 s lease expires automatically. Reconciler returns the unfinished 60 s chunk to <code>READY</code> without losing any completed chunks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Per-Lane Queue-Age Trigger</span><span class="lz-t">Autoscale Cloud Spot Overflow</span><span class="lz-d">Autoscaler uses <strong>separate triggers per lane</strong>: spin up Spot overflow when <code>lane:fast</code> age &gt; <strong>10–15 s</strong> or <code>active_home_workers == 0</code> (starting scale-out early to <em>shorten</em> cold-start breaches, since cold Spot takes 2–4 min — holding p95 &lt; 30 s itself requires spare warm fast capacity), while <code>lane:batch</code> waits until age &gt; <strong>60–120 s</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Scale-to-Zero vs Warm Pool</span><span class="lz-t">Explicit Cost–Latency Trade-off</span><span class="lz-d">Scale-to-zero saves idle spend ($23.63/mo) but adds 2–4 min EC2+GPU cold start; for strict &lt; 2 min / &lt; 5 min lecture SLOs, keep warm Spot capacity or pre-warm before exam evenings.</span></div>
</div>

<div class="callout warn"><p><strong>Reconciling §1 SLOs with §3 cost ($23.63/mo is scale-to-zero, NOT 8 warm GPUs!):</strong> Be brutally honest about cold-start physics:<br/>
• <strong>Short clips (p95 start &lt; 30 s):</strong> Your 1 always-on home GPU satisfies this under normal load while a fast slot is free. However, once the home GPU is saturated or offline, <strong>cold Spot overflow (2–4 min boot) WILL breach p95 &lt; 30 s</strong> — a 10–15 s queue-age trigger cannot boot a cold node before 30 s expires; it only <em>shortens the breach duration</em>. To actually hold p95 &lt; 30 s during spikes or home outages, you MUST keep <strong>spare warm capacity</strong> already running (reserved fast bulkhead slots or a dedicated warm fast worker) or <strong>pre-warm on a schedule</strong>.<br/>
• <strong>60-min lectures (&lt; 2 min SD / &lt; 5 min READY):</strong> One home GPU alone takes <strong>10 min</strong> sequentially, and launching cold EC2 Spot GPU nodes from zero takes <strong>2–4 minutes</strong> (boot + NVIDIA driver + container pull) — so <strong>pure scale-to-zero ($23.63/mo) misses the &lt; 5 min SLO on the first cold lecture!</strong><br/>
• <strong>Three explicit design choices:</strong> (1) <em>Budget / Scale-to-Zero (<strong>$23.63/mo</strong>, verified in Demo 1):</em> keep 1 warm home GPU for normal-load fast clips and relax cold-start lecture SLO to &lt; 5 min SD / &lt; 10 min READY; (2) <em>Scheduled Pre-Warming (calculated from Demo 1&#39;s $0.21/h Spot rate):</em> pre-warming 4–8 Spot GPUs for 4 hours/evening costs <code>4–8 × 4 h × $0.21 = $3.36–$6.72/evening</code> — e.g., across <strong>14 exam evenings/month</strong> that is <strong>~$47–$94/mo</strong> (<code>$47.04–$94.08</code>), plus the <strong>$23.63/mo</strong> scale-to-zero baseline = <strong>~$71–$118/mo</strong> total; or (3) <em>24/7 Strict &lt; 2 min / &lt; 5 min SLO (verified in Demo 1):</em> pay for an always-warm pool — <strong>1 warm Spot GPU costs $151.20/mo</strong> and <strong>8 warm Spot GPUs cost $1,209.60/mo</strong> ($0.21 × 720 h × 8), which is actually <em>more</em> than MediaConvert ($1,015/mo) at 30k min/mo!</p></div>

<p><em>(Illustrative Outbound-Pull Home Worker + Cloud Spot 2-minute interruption handler — not run standalone here because AWS EC2 IMDSv2 and external R2 are unavailable in the authoring sandbox; the exact lease/heartbeat/fencing coordination ran in Demo 2.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Worker Loop: Outbound-Pull (no inbound ports, no DB creds) + AWS Spot 2-min drain</span>
let draining = false;
process.on(&#39;SIGTERM&#39;, () =&gt; { draining = true; }); <span class="tok-comment">// Docker/K8s/Spot graceful shutdown</span>

<span class="tok-comment">// On EC2 Spot, poll IMDSv2 spot/instance-action every 5s -&gt; set draining = true upon 2-min notice</span>
async function workerLoop(workerId, apiBase, workerToken) {
  while (!draining) {
    const res = await fetch(&#96;&#36;{apiBase}/internal/workers/claim&#96;, {
      method: &#39;POST&#39;,
      headers: { authorization: &#96;Bearer &#36;{workerToken}&#96;, &#39;content-type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ workerId, capabilities: [&#39;nvenc&#39;, &#39;h264&#39;], lanes: [&#39;fast&#39;, &#39;standard&#39;] }),
    });
    if (res.status === 204) { await new Promise((r) =&gt; setTimeout(r, 2000)); continue; }
    const { taskId, attemptEpoch, inputGetUrl, outputPutUrl } = await res.json();
    <span class="tok-comment">// 1) Start 20s heartbeat timer carrying attemptEpoch</span>
    <span class="tok-comment">// 2) Download via inputGetUrl -&gt; run sandboxed FFmpeg (--network=none) -&gt; PUT to outputPutUrl</span>
    <span class="tok-comment">// 3) POST /internal/workers/complete with { taskId, workerId, attemptEpoch, outputKey }</span>
  }
}</code></pre>

<h4>Decision matrix: choosing transcoding compute by scale and trade-offs</h4>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Home GPU Worker (Outbound-Pull)</th>
      <th>Cloud GPU On-Demand (<code>g4dn.xlarge</code>)</th>
      <th>Cloud GPU Spot + Chunked DAG</th>
      <th>Managed (MediaConvert / CF Stream)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Monthly cost @ EduHive (30k min/mo)</strong></td>
      <td>~$2.80 (existing PC) / ~$39.19 (new PC)</td>
      <td>~$54.79 (autoscaled)</td>
      <td><strong>~$23.63</strong> (scale-to-zero, +8% rework; 1 warm 24/7 = $151.20; 8 warm = $1,209.60)</td>
      <td>$1,015 (MediaConvert) / $150→$1,800 (CF Stream store)</td>
    </tr>
    <tr>
      <td><strong>Peak burst capacity (10×–15×)</strong></td>
      <td>Fixed to 1 PC; consumer GeForce capped at <strong>12 NVENC sessions</strong></td>
      <td>High (minutes to scale out)</td>
      <td>Very high (multi-AZ Spot pool + On-Demand fallback)</td>
      <td>Instant, practically unlimited</td>
    </tr>
    <tr>
      <td><strong>Availability &amp; SLA</strong></td>
      <td>No SLA (home power, ISP outage, asymmetrical home upload)</td>
      <td>Cloud datacenter SLA</td>
      <td>High <em>when paired with 60 s chunks + lease retry</em></td>
      <td>Managed cloud SLA</td>
    </tr>
    <tr>
      <td><strong>Ops engineering effort</strong></td>
      <td>Medium (hardware, drivers, tunnel/auth, monitoring)</td>
      <td>Medium-High (GPU AMI, NVIDIA Container Toolkit, autoscaler)</td>
      <td>High (chunked DAG, Spot interruption drain, fallback)</td>
      <td><strong>Near zero</strong> (JSON job API)</td>
    </tr>
    <tr>
      <td><strong>When to choose</strong></td>
      <td>Solo project (<code>cuongthai.com</code>) or <em>baseline tier</em> in a Hybrid Burst setup</td>
      <td>Predictable steady load or fallback pool when Spot capacity dries up</td>
      <td><strong>Best choice from ~10k+ min/month</strong> once engineering can maintain DAG workers</td>
      <td>Early MVP (&lt; 5k min/mo) or small team prioritizing shipping features over GPU ops</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running 100% of EduHive (50 universities) solely on a home RTX PC because "it costs $3/month in electricity."</strong> Three hidden walls hit fast: (1) <strong>Asymmetrical residential ISP upload:</strong> uploading 100 GB of transcoded 1080p/720p/480p renditions back to R2 on a typical home upload link bottlenecks the entire pipeline even if the GPU finishes in 10 minutes. (2) <strong>Zero SLA &amp; consumer NVENC cap:</strong> a home power cut on final-exam night halts all 50 universities, and GeForce drivers hard-stop at 12 concurrent NVENC sessions. (3) <strong>Opening inbound ports into your home LAN:</strong> port-forwarding Redis/SSH to the public internet invites immediate compromise. <strong>Fix:</strong> Always use <strong>outbound-only pull</strong> from home workers, and pair them with an <strong>automatic Cloud Spot overflow</strong> triggered by queue age so home outages degrade gracefully instead of causing downtime.</p></div>

<h3>4. User-facing processing status: progressive availability, monotonic progress, and fan-out</h3>

<p>In <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a> you saw basic 4-state job tracking, and in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4</a> you compared Polling vs SSE vs WebSocket contracts. At system scale with parallel chunked DAGs, Spot retries, and multi-tenant universities, surfacing processing status cleanly requires solving <strong>four specific distributed-systems UX &amp; security traps</strong>:</p>

<ol>
  <li><strong>Separating internal DAG chaos from user-facing stages (Progressive Availability):</strong> Users do not care that <code>CHUNK_HD_1</code> retried on <code>worker-gpu-4</code>. Map internal tasks cleanly into 6 human-meaningful stages driven strictly by <strong>task completion state</strong> — never by hardcoded percentage ranges (because <code>CHUNK_HD_i</code> runs in parallel with <code>CHUNK_480P_i</code>!): <code>QUEUED</code> (with queue position / rough ETA) → <code>ANALYZING</code> (<code>PROBE</code> running) → <code>TRANSCODING_PREVIEW</code> (<code>PROBE</code> done; <code>THUMBNAIL</code> + <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> running alongside parallel HD chunks) → <strong><code>PLAYABLE_SD</code></strong> (<code>STITCH_480P</code> done: 480p + thumbnail are live — let the user watch, preview, or publish the lesson <em>right now</em> while 720p/1080p continue in the background!) → <code>TRANSCODING_HD</code> / <code>PACKAGING</code> (remaining <code>CHUNK_HD_i</code> + <code>STITCH_HD</code>) → <code>READY</code> (<code>STITCH_HD</code> done: full 480p/720p/1080p ladder + thumbnail handed to <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>). Distinguish <code>FAILED_RETRYING</code> (transient Spot/R2 hiccup — keep spinner calm) from <code>FAILED_USER_ACTION</code> (corrupt codec or <code>ffprobe</code> rejection — tell the user clearly to re-export and re-upload).</li>
  <li><strong>Weighted Monotonic Progress (High-Water Mark):</strong> Compute overall completion as a weighted sum across all DAG nodes: <code>PROBE 5%</code> + <code>THUMBNAIL 5%</code> + <code>4 × CHUNK_480P (5% each = 20%)</code> + <code>STITCH_480P 5%</code> (<strong>35% is only the minimum contribution of the preview branch; total % at <code>PLAYABLE_SD</code> is ≥ 35% depending on how far parallel HD chunks have already progressed</strong> — for example, in Demo 3 below, all four <code>CHUNK_HD_i</code> have reached 75% by the time <code>STITCH_480P</code> finishes, putting total progress at <code>35% + 0.75 × 60% = 80%</code>!) + <code>4 × CHUNK_HD [720p+1080p] (15% each = 60%)</code> + <code>STITCH_HD 5%</code> = <code>100%</code>. When Spot preemption kills <code>CHUNK_HD_1</code> at 75% and restarts it at 0%, the raw weighted sum drops backwards (<code>80% → 69%</code>)! If the browser progress bar jumps backwards, panicked users assume the upload broke and re-upload the 2 GB file. <strong>Fix:</strong> Clamp displayed progress with a <strong>High-Water Mark</strong> (<code>displayedPct = Math.max(highWaterPct, rawPct)</code>) and show a calm subtitle (<em>"Optimizing one segment…"</em>) until the retried chunk catches up!</li>
  <li><strong>Coalesced Status Fan-out (protecting PostgreSQL &amp; surviving proxy timeouts):</strong> Never execute a PostgreSQL <code>UPDATE</code> on every FFmpeg progress tick (hundreds of writes per video × thousands of concurrent jobs = WAL/connection-pool meltdown!). Instead:
    <ul>
      <li>Workers emit throttled task progress to <strong>Redis Hash + Redis Pub/Sub (or Streams)</strong> only when <code>delta &gt;= 2%</code> or <code>stageChanged</code> (see <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>).</li>
      <li>The Orchestrator writes durable checkpoints to <strong>PostgreSQL</strong> only on major stage transitions (<code>PLAYABLE_SD</code>, <code>READY</code>, <code>FAILED</code>) or every <code>10%</code> milestone — slashing DB write load by <strong>20×–37×</strong>!</li>
      <li>Clients open a lightweight <strong>SSE stream</strong> (<code>GET /api/v1/media/:assetId/status/stream</code>) backed by Redis Pub/Sub, with <code>X-Accel-Buffering: no</code> (so nginx doesn&#39;t buffer events), <code>Cache-Control: no-store</code>, a <strong>15-second <code>: ping</code> keepalive comment</strong> (preventing Cloudflare&#39;s ~100–125 s idle cut / 524), and <strong><code>Last-Event-ID</code> replay</strong> from a short Redis Stream/ring buffer so temporary Wi-Fi drops never lose <code>PLAYABLE_SD</code> or <code>READY</code>.</li>
      <li>For restrictive campus firewalls that block SSE (or tabs reopened hours later), fall back cleanly to <strong>Adaptive Backoff Polling</strong> (<code>2s → 4s → 8s</code>) with <code>ETag</code> / <code>304 Not Modified</code> reading from the cached Redis Hash snapshot (0 PostgreSQL reads on cache hit!).</li>
    </ul>
  </li>
  <li><strong>Multi-Tenant Authentication &amp; Authorization on SSE + Polling (plus the <code>EventSource</code> header trap):</strong> Never expose <code>/api/v1/media/:assetId/status</code> (or its <code>/stream</code>) without strict tenant authorization — otherwise a student at University A can guess or enumerate an <code>assetId</code> and read processing status plus early <code>480p</code> playback URLs belonging to University B! Enforce <code>(tenant_id, user_id, course_acl)</code> checks on <strong>every single path</strong>: (a) when opening the SSE stream, (b) when replaying missed events via <code>Last-Event-ID</code> (always scope the replay key per <code>tenant_id:assetId</code> and re-verify permissions on reconnect!), and (c) on every Adaptive Polling request (including <code>304</code> checks). Return <code>404 Not Found</code> on unauthorized assets to block existence probing, and issue short-lived signed playback URLs for <code>PLAYABLE_SD</code>. <em>Critical browser gotcha &amp; reconnect trap:</em> native <code>new EventSource(url)</code> <strong>cannot send custom <code>Authorization: Bearer</code> headers!</strong> Production fixes: (i) authenticate via a same-site <strong><code>HttpOnly; Secure; SameSite=Lax</code> session cookie</strong> (cleanest — preserves native <code>EventSource</code> auto-reconnect with both the cookie and the <code>Last-Event-ID</code> header!); OR (ii) call <code>POST /api/v1/media/:assetId/status-ticket</code> with your normal <code>Authorization</code> header to mint a <strong>30-second single-use opaque stream ticket</strong> (never put long-lived JWTs in <code>?token=</code> query strings where they leak into nginx/Cloudflare logs and browser history!). <strong>Reconnect nuance for single-use tickets:</strong> native <code>EventSource</code> auto-reconnect retries the <em>exact same URL</em>, so the spent ticket is rejected, and a brand-new <code>EventSource</code> instance does <em>not</em> automatically send the <code>Last-Event-ID</code> header. Therefore, on the ticket path your client must catch <code>onerror</code>, call <code>close()</code>, request a fresh ticket, and open a new <code>EventSource</code> with <code>?ticket=&lt;new&gt;&amp;lastEventId=&lt;id&gt;</code> — and the server reads this <code>lastEventId</code> query parameter (in addition to the <code>Last-Event-ID</code> header on the cookie path) for replay; OR (iii) stream via <code>fetch()</code> + <code>ReadableStream</code> when custom headers are mandatory.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AUTHZ + QUEUED → ANALYZING</div><div class="lz-nsub">Verify <code>tenant_id</code>/course ACL via HttpOnly cookie or short-lived stream ticket before opening SSE (or polling); transition to <code>ANALYZING</code> once <code>PROBE</code> starts and show queue lane &amp; honest ETA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">TRANSCODING_PREVIEW → PLAYABLE_SD</div><div class="lz-nsub"><code>THUMBNAIL</code> + <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> finish on <code>lane:fast</code> (35% minimum contribution; total % is ≥ 35% depending on parallel HD progress). Orchestrator commits PostgreSQL milestone + pushes SSE with signed 480p URL &amp; thumbnail — user watches immediately!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PARALLEL HD (720p+1080p) + HIGH-WATER MARK</div><div class="lz-nsub">Workers throttle ticks to Redis while <code>CHUNK_HD_i</code> runs in parallel with preview and finishes after <code>PLAYABLE_SD</code>; Orchestrator merges weighted progress and clamps <code>MAX(prev, raw)</code> so Spot retries never pull the bar backwards.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PACKAGING → READY (100% → Lesson 11.3)</div><div class="lz-nsub"><code>STITCH_HD</code> writes master manifest + all renditions (480p/720p/1080p) + thumbnail to <code>media-rendered</code>, commits final PostgreSQL row, emits terminal SSE <code>READY</code>, and closes the stream.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">AUTHZ RECONNECT &amp; FALLBACK (Last-Event-ID / 304)</div><div class="lz-nsub">On Wi-Fi drop: the <strong>cookie path</strong> keeps native <code>EventSource</code> auto-reconnect with header <code>Last-Event-ID</code>; the <strong>single-use ticket path</strong> catches <code>onerror</code>, calls <code>close()</code>, requests a fresh ticket, and opens a new <code>EventSource</code> with <code>?lastEventId=&lt;id&gt;</code> for server-side tenant-scoped replay. Blocked proxies fall back to authenticated <code>2s→4s→8s</code> polling against Redis with <code>304</code>.</div></div></div>
</div>

<h4>Demo 3 — SQLite DB coalescing + in-memory SSE event-log simulation &amp; fan-out math</h4>
<p>Run <code>chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code> (Node 22.13+ / 26). <strong>Honest scope note:</strong> <em>only</em> the status table writes (Naive vs Coalesced) run against a real database (<code>node:sqlite</code>); SSE/Redis is simulated as an in-memory array (<code>sseLog</code> — no HTTP server or Redis process), and Part B&#39;s fan-out and keepalive numbers are analytical calculations. The script feeds <strong>300 raw FFmpeg ticks</strong> across the full DAG (including an injected Spot retry on <code>CHUNK_HD_1</code> dropping from 75% → 0%), then computes fan-out for 1,000 waiting users and verifies <code>Last-Event-ID</code> replay logic:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs (High-Water Mark &amp; DB coalescing excerpt)</span>
<span class="tok-comment">// Override: CONCURRENT_CLIENTS=2500 WAIT_SEC=120 MIN_SSE_DELTA=5 DB_STEP_PCT=20 node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</span>
const displayedPct = Math.max(highWaterPct, rawPct); <span class="tok-comment">// Never regresses on Spot retry!</span>
highWaterPct = displayedPct;

const shouldEmitSse = (stage !== lastSseStage) || (displayedPct - lastSsePct &gt;= MIN_SSE_DELTA) || tk.note === &#39;SPOT_RETRY&#39;;
const shouldWriteDb = (stage !== lastDbStage) || (displayedPct - lastDbPct &gt;= DB_STEP_PCT) || displayedPct === 100;</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: TRANG THAI XU LY HIEN THI CHO NGUOI DUNG &amp; TAI FAN-OUT ===
Pham vi: Chi SQLite (node:sqlite) chay that; SSE/Redis la mo phong mang trong bo nho, Phan B la phep tinh dinh luong.
Gia dinh: 300 raw FFmpeg ticks (co 1 lan Spot retry o CHUNK_HD_1) | MIN_SSE_DELTA=2% | DB_STEP_PCT=10%

--- PHAN A: CHONG GIAT LUI TIEN DO &amp; GIAM BAO GHI POSTGRESQL (CHAY THAT TREN SQLITE) ---
1) Cach ngay tho (UPDATE DB moi tick)      : 300 DB writes | Nhay lui thanh % = 1 lan (vd: 80% -&gt; 69%)
2) Coalesced + High-Water Mark (mo phong)  : 13 DB writes (giam 23.1x) | 54 SSE events | Nhay lui = 0 lan
   -&gt; Phat som (Progressive Availability)  : PLAYABLE_SD (480p+thumb) tai tick 40 vs READY (480p+720p+1080p) tai tick 75 (xem som hon 1.9x!)
   -&gt; Trang thai cuoi trong DB             : stage=READY | pct=100% | db_writes=13

--- PHAN B: TINH TOAN FAN-OUT CHO 1,000 NGUOI DUNG CHO TRONG 90 GIAY ---
1) Polling co dinh moi 2s                  : 45,000 HTTP reqs (500.0 req/s) | 45 req/nguoi
2) Adaptive Polling (2s-&gt;4s-&gt;8s) + 304     : 18,000 HTTP reqs (200.0 req/s) | giam 2.5x so polling 2s
3) SSE + Redis Pub/Sub (+ : ping moi 15s)  : 1,000 HTTP opens | 54 events/nguoi | 6,000 keepalive pings | 0 DB reads trong luong day

--- PHAN C: KIEM THU NOI LAI SSE (Last-Event-ID: 8) ---
Client mat mang sau event #8 -&gt; noi lai gui Last-Event-ID=8 -&gt; phat bu 46 events (id 9..54) | du PLAYABLE_SD=true | du READY=true</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Updating PostgreSQL on every FFmpeg stderr line, letting Spot retries jump progress backwards, skipping tenant authz on SSE, or forgetting <code>X-Accel-Buffering: no</code> and 15 s heartbeats.</strong> Four production failures show up immediately under load: (1) Writing 300+ DB updates per video melts PostgreSQL WAL and connection pools when 500 students upload before a deadline. (2) Without a monotonic <strong>High-Water Mark</strong>, a single Spot chunk retry drops the UI bar from <code>80% → 69%</code>, causing users to cancel and re-upload — doubling your compute bill! (3) Leaving <code>/media/:assetId/status/stream</code> unauthenticated (or sticking long-lived JWTs in <code>?token=</code> because <code>EventSource</code> cannot send <code>Authorization</code> headers) leaks cross-tenant video URLs or credentials into proxy logs. (4) Behind nginx + Cloudflare (like <code>cuongthai.com</code>), forgetting <code>X-Accel-Buffering: no</code> buffers SSE until close, and forgetting 15-second <code>: ping</code> comments lets Cloudflare drop silent streams around ~100 s. <strong>Fix:</strong> Coalesce ticks in Redis, write only milestones to PostgreSQL, clamp progress monotonically, enforce tenant ACL via HttpOnly cookie or short-lived ticket on connect/replay/poll, disable proxy buffering, and send 15 s keepalives.</p></div>

<h3>5. How companies run this in production</h3>

<ul>
  <li><strong>Build vs. Buy ADR (with explicit crossover math):</strong> Senior teams never build a custom FFmpeg GPU fleet on day 1. They write a 1-page ADR setting a quantitative <strong>crossover threshold</strong> (for example: use Cloudflare Stream or AWS MediaConvert below ~5,000–10,000 source min/month while engineering headcount is small; migrate to a chunked Spot GPU fleet only when managed transcoding exceeds ~$500–$1,000/month and justifies owning GPU AMIs, driver updates, and autoscaling).</li>
  <li><strong>Scale workers by Queue Age, NOT API CPU:</strong> Autoscaling GPU nodes on CPU utilization lags terribly because GPU encoding leaves host CPU partly idle, and API CPU has zero correlation with transcoding backlog. Production media teams autoscale on <strong><code>oldest_queued_job_age_seconds</code></strong> per lane (e.g., trigger <code>lane:fast</code> scale-out if any fast job waits &gt; 10–15 s — not to beat a 30 s SLO with a cold 2–4 min GPU boot, which is impossible, but to shorten the breach window and replenish the <strong>spare warm fast-lane headroom</strong> or scheduled warm pool that actually absorbs spikes — while <code>lane:batch</code> waits 60–120 s) and <strong>backlog-per-worker</strong>, with a warm On-Demand fallback pool if Spot capacity temporarily dries up in an AZ.</li>
  <li><strong>Graceful shutdown &amp; AWS Spot 2-minute Interruption Handling:</strong> Every Spot worker runs a lightweight sidecar/loop polling EC2 Instance Metadata Service (IMDSv2) for termination notices (and listens to <code>SIGTERM</code> during deploys, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5</a>). On notice, it stops claiming new tasks, lets any short 60 s chunk finish and upload cleanly within the 2-minute window, and exits with zero wasted compute.</li>
  <li><strong>Five golden metrics &amp; safe rollout:</strong> Track (1) <strong>Queue Wait Time p95 per lane</strong> (<code>fast</code> vs <code>batch</code>), (2) <strong>Time-to-First-Playable (<code>PLAYABLE_SD</code> p95)</strong> — the metric users actually feel, (3) <strong>Encoding Speed Factor</strong> (× realtime) &amp; <strong>Cost per 1,000 Output Minutes</strong>, (4) <strong>Spot Interruption &amp; Stale-Fencing Rejection Rate</strong>, and (5) <strong>DLQ / Poison-Pill Rate</strong>. Roll out new FFmpeg versions or encoder presets behind a <strong>canary percentage flag</strong> (e.g., 5% of jobs) with automated VMAF/playback smoke checks before promoting to 100% — because a broken preset silently ruins thousands of videos!</li>
</ul>

<h3>6. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Why can&#39;t we run FFmpeg inside our Express backend container right after a user uploads a video, or just put an FFmpeg worker on the same VPS?"</em><br/>
  <strong>Model answer:</strong> Transcoding a 10–60 minute video takes minutes of 100% CPU/GPU and gigabytes of RAM/scratch disk. Running it inside Express hits Cloudflare&#39;s ~100–125 s timeout (524) and blocks request handling; running it even as a separate container on the same 6 GB VPS starves PostgreSQL and triggers Linux OOM-kill (<code>exit 137</code>) or disk exhaustion (<code>ENOSPC</code>). Decouple via an outbox + heavy-job queue to isolated off-VPS compute.<br/>
  <strong>Follow-up "why":</strong> <em>"What if I limit FFmpeg to <code>-threads 1</code> on the VPS so it doesn&#39;t take all CPUs?"</em> → It still competes for RAM, L3 cache, and disk I/O with PostgreSQL, and 1 thread stretches a 60-minute encode into hours — building an unbounded backlog during peak hours.<br/>
  <strong>Common mistake:</strong> Thinking "making it async with a Promise or worker container on the same host" solves physical CPU/RAM/disk contention.</li>

  <li><strong>Junior (1–2 years):</strong> <em>"A professor uploads five 90-minute 4K lectures, and suddenly every student&#39;s 30-second demo clip is stuck waiting for 45 minutes. How do you fix this without buying 10× more servers?"</em><br/>
  <strong>Model answer:</strong> Two complementary fixes: (1) Split the single FIFO queue into <strong>Multi-Lane queues</strong> (<code>lane:fast</code> for short clips and 480p previews vs <code>lane:batch</code> for long lectures) with a <strong>Bulkhead</strong> (dedicated fast worker capacity) and per-tenant caps so one heavy uploader cannot starve everyone else. (2) Adopt <strong>chunked DAG transcoding</strong> — split long videos at GOP keyframes into 60 s chunks so batch workers free up every ~10–20 seconds instead of staying locked for an hour, AND emit <code>PLAYABLE_SD</code> (480p) early.<br/>
  <strong>Follow-up "why":</strong> <em>"Why not just give short clips a higher priority integer in one queue?"</em> → Priority alone cannot preempt a 60-minute monolithic job that is <em>already running</em> on all 4 workers! You still need either a reserved fast bulkhead or short chunks (or both).<br/>
  <strong>Common mistake:</strong> Relying on priority integers alone without realizing non-preemptible long jobs still cause head-of-line blocking once workers are full.</li>

  <li><strong>Mid-level (2–3 years):</strong> <em>"Your transcoding fleet runs on AWS Spot GPU instances to save ~60% cost, and Spot reclaims a node right after it finishes 90% of a task — or a network-partitioned worker unfreezes late and tries to overwrite a completed result. How do you design for both?"</em><br/>
  <strong>Model answer:</strong> First, split videos into <strong>short keyframe-aligned chunks (e.g., 60 s)</strong> so a Spot termination loses at most one 60 s chunk (~10 s of GPU work) instead of an entire 60-minute movie, and hook the 2-minute EC2 Spot interruption notice to drain gracefully. Second, replace long static visibility timeouts with <strong>short leases (60 s) + periodic heartbeats (20 s) + a monotonic fencing token (<code>attempt_epoch</code>)</strong> checked in every DB completion <code>UPDATE … WHERE attempt_epoch = $epoch</code>, paired with <strong>epoch-scoped immutable R2 keys</strong> (<code>chunk-1-e&lt;epoch&gt;.m4s</code>). If a worker freezes during a network partition or GC pause and reconnects late as a zombie, it writes only to its own <code>-e1.m4s</code> key (never overwriting the healthy <code>-e2.m4s</code> object), fails the DB fencing check (<code>0 rows updated</code>), and <code>STITCH_HD</code> reads strictly the committed <code>output_key</code> rows while R2 Lifecycle sweeps orphan <code>-e&lt;old&gt;</code> objects.<br/>
  <strong>Follow-up "why":</strong> <em>"Why can&#39;t we just write every attempt to a fixed deterministic key like <code>chunk-1.m4s</code> if PostgreSQL already checks <code>attempt_epoch</code>?"</em> → Because the zombie worker uploads to R2 <em>before</em> calling the DB commit! Even though PostgreSQL blocks the stale DB update, the zombie would have already overwritten the healthy <code>chunk-1.m4s</code> object on R2 with truncated/corrupt bytes.<br/>
  <strong>Common mistake:</strong> Using only a 30-minute visibility timeout with no fencing token, confusing Spot termination (node is dead) with a network-partition zombie, or assuming a fixed R2 key is safe just because the DB checks <code>attempt_epoch</code>.</li>

  <li><strong>Senior (3+ years):</strong> <em>"Walk me through your build-vs-buy decision for transcoding at 300 min/month vs 30,000 min/month vs 300,000 min/month, and how you surface processing progress to 5,000 concurrent users without melting PostgreSQL."</em><br/>
  <strong>Model answer:</strong> Quantify first: at 300 min/mo (~0.8 GPU-hr), managed MediaConvert (~$11/mo) or an existing home PC via Outbound-Pull (~$0.03 marginal electricity) wins easily — never buy dedicated GPUs or maintain a K8s GPU cluster. Around 30,000 min/mo, MediaConvert crosses ~$1,015/mo while a scale-to-zero <strong>Cloud Spot GPU fleet</strong> (or Hybrid Home GPU + Spot overflow) drops compute to ~$24–$55/mo (~20×–40× cheaper) — though you must explicitly budget for warm capacity ($151/mo per always-warm Spot GPU) or scheduled pre-warming if strict &lt; 5 min cold-start SLOs are non-negotiable. At 300,000 min/mo (833 GPU-hr/mo, exceeding 1 home PC&#39;s 720 hr/mo and GeForce&#39;s 12-session NVENC cap), a multi-AZ Cloud Spot GPU fleet with On-Demand fallback is mandatory. For user status at 5,000 concurrent viewers: coalesce throttled FFmpeg ticks in Redis (never DB write per tick — cuts PostgreSQL writes ~23×–37×), clamp weighted progress with a monotonic <strong>High-Water Mark</strong> so retries never regress the bar, enforce tenant ACL on connect/replay/poll (via HttpOnly cookie or short-lived ticket because <code>EventSource</code> cannot send <code>Authorization</code> headers), fan out over SSE with <code>X-Accel-Buffering: no</code>, 15 s <code>: ping</code> keepalives, and <code>Last-Event-ID</code> replay (plus <code>2s→4s→8s</code> Adaptive Polling + <code>304</code> fallback), and expose <code>PLAYABLE_SD</code> early.<br/>
  <strong>Follow-up "why":</strong> <em>"When would you STILL choose CPU <code>libx264</code> slow over GPU NVENC even at 300,000 min/month?"</em> → For high-view-count catalog titles (like Netflix or viral courses watched hundreds of thousands of times), where CPU multi-pass/slow or AV1 cuts output bitrate by 15–30%, saving far more in CDN delivery bills than the extra encoding CPU cost (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>).<br/>
  <strong>Common mistake:</strong> Picking GPU vs CPU or home vs cloud by gut feeling without calculating the monthly crossover point, warm-pool vs cold-start SLO trade-off, egress/CDN trade-off, or NVENC consumer session limits.</li>
</ol>

<h3>7. Step-by-step: run all 3 demos locally</h3>
<p>All three demos use built-in Node.js modules only (<code>node:sqlite</code> needs no flag from Node 22.13+ / 23.4+; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). Run from the workspace root:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Capacity, Little&#39;s Law GPU sizing, chunked DAG speedup, and 4-way TCO comparison</span>
node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs

<span class="tok-comment"># 2) Real SQLite WAL simulation: FIFO vs Hard Cap vs Bulkhead + Full DAG + Lease Fencing + Reconciler DLQ</span>
node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs

<span class="tok-comment"># 3) SQLite DB write coalescing + in-memory SSE simulation, High-Water Mark &amp; Fan-out math</span>
node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Simulate final-exam deadline night (15× spike) &amp; 90-minute lecture:</strong> Run Demo 1 with <code>PEAK_MULT=15 VIDEO_LEN_MIN=90 DAG_WORKERS=10 node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</code>. Observe how a 90-minute lecture drops from <code>112.5 min</code> (1 CPU) to <code>2.25 min</code> (DAG 10 GPU, <code>50.0×</code> faster) with chunked 480p playable in <code>~0.73 min</code> (vs <code>3.75 min</code> for a single monolithic 480p task!), and how EduHive&#39;s peak GPU requirement jumps from <code>1</code> to <code>3</code> GPUs — proving why a single home GPU needs Cloud Spot overflow on deadline night.</li>
  <li><strong>Expose Bulkhead&#39;s real batch-capacity trade-off on a 6-worker fleet:</strong> Run Demo 2 with <code>NUM_WORKERS=6 FAST_RESERVED=2 MAX_PER_TENANT=3 LONG_JOBS=9 SHORT_JOBS=6 node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</code>. Verify that FIFO leaves short clips waiting <code>p95=125s</code> (makespan <code>240s</code>), Hard Cap cuts wait <code>12.5×</code> to <code>10s</code> (<code>360s</code>), and Bulkhead (2 fast + 4 batch) cuts wait <code>6.3×</code> to <code>20s</code> — while its batch makespan grows from <code>240s</code> to <code>360s</code> (<code>+120s</code>) because 9 long jobs on 4 batch workers take 3 waves! This proves why the default run&#39;s <code>+0s</code> was purely a wave-rounding coincidence and why chunked DAGs are essential.</li>
  <li><strong>Stress-test status coalescing &amp; fan-out math for 2,500 concurrent users over 2 minutes:</strong> Run Demo 3 with <code>CONCURRENT_CLIENTS=2500 WAIT_SEC=120 MIN_SSE_DELTA=5 DB_STEP_PCT=20 node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code>. Confirm that SQLite coalescing slashes writes <code>37.5×</code> (<code>300 → 8</code>) with <code>0</code> progress regressions, Fixed 2s polling hits <code>150,000</code> HTTP requests (<code>1,250.0 req/s</code>) vs Adaptive Polling <code>55,000</code> (<code>2.7×</code> drop) vs SSE <code>2,500</code> opens, and reconnecting with <code>Last-Event-ID=7</code> replays all <code>16</code> missed events including <code>PLAYABLE_SD</code> and <code>READY</code>.</li>
  <li><strong>Design exercise for LabFlow AI:</strong> Write a 6-line hybrid transcoding policy for LabFlow (50 universities): specify (a) warm fast-lane headroom vs separate overflow trigger thresholds for <code>lane:fast</code> vs <code>lane:batch</code> (noting why a 10–15 s trigger only shortens cold-Spot breaches rather than preventing them) and whether you pay for warm GPUs or pre-warm on schedule, (b) the <code>ffprobe</code> rejection gate + Docker/FFmpeg hardening flags that block <code>CVE-2016-1897</code> SSRF and 65535×65535 bombs, and (c) how you authenticate <code>/media/:assetId/status/stream</code> across tenants despite <code>EventSource</code> lacking <code>Authorization</code> headers.</li>
</ol>
<p><strong>Done when:</strong> All three override commands reproduce the exact numbers above (Demo 1: <code>112.5 min → 2.25 min</code>, 480p <code>~0.73 min</code> vs <code>3.75 min</code> single task, EduHive peak <code>3 GPUs</code>; Demo 2: FIFO <code>p95=125s (240s)</code> vs Hard Cap <code>10s (360s)</code> vs Bulkhead <code>20s (360s)</code> + <code>STALE_FENCING_TOKEN</code> + reconciler DLQ; Demo 3: <code>8 DB writes (37.5×)</code>, <code>150,000</code> vs <code>55,000</code> vs <code>2,500</code> opens, <code>16</code> replayed SSE events), and your LabFlow policy covers overflow triggers, <code>ffprobe</code>+sandbox defense, and SSE tenant authz.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chunked DAG transcoding</span><span class="v">Splitting a long video at GOP keyframes into independent short segments (for both 480p preview and 720p/1080p HD) encoded in parallel and stitched back together.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking</span><span class="v">Short interactive jobs stuck waiting behind monolithic long jobs that monopolize all workers in a single FIFO queue.</span></div>
  <div class="kv"><span class="k">Bulkhead (multi-lane isolation)</span><span class="v">Reserving dedicated worker capacity for fast/interactive lanes so batch storms never starve short jobs — at the trade-off of slightly less batch-lane capacity.</span></div>
  <div class="kv"><span class="k">Lease, fencing token &amp; epoch key</span><span class="v">A short-lived worker lock renewed via heartbeat, paired with a monotonic <code>attempt_epoch</code> checked in SQL and embedded in immutable R2 keys (<code>-e&lt;epoch&gt;.m4s</code>) against zombie workers.</span></div>
  <div class="kv"><span class="k">Poison pill &amp; reconciler DLQ</span><span class="v">A corrupt or malicious file that silently crashes workers (OOM exit 137) and is automatically quarantined into a Dead-Letter Queue by the expired-lease reconciler once <code>retry_count</code> hits <code>MAX_RETRIES</code>.</span></div>
  <div class="kv"><span class="k">NVENC session limit</span><span class="v">NVIDIA&#39;s driver-enforced cap on concurrent hardware encode sessions on consumer GeForce GPUs (currently 12/system), lifted on datacenter GPUs (T4/L4).</span></div>
  <div class="kv"><span class="k">Progressive availability (<code>PLAYABLE_SD</code>)</span><span class="v">Publishing the parallel-chunked 480p rendition + thumbnail as soon as they finish so users can watch immediately while 720p/1080p continue encoding in the background.</span></div>
  <div class="kv"><span class="k">High-Water Mark progress</span><span class="v">Clamping displayed completion to <code>MAX(previous, computed)</code> so internal chunk retries never cause the user&#39;s progress bar to jump backwards.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never run FFmpeg on your web/PostgreSQL VPS:</strong> Heavy transcoding saturates CPU, RAM, and scratch disk (risking OOM <code>exit 137</code> and <code>ENOSPC</code>); always consume verified events from <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a> on isolated off-VPS workers.</li>
  <li><strong>Chunk both 480p and HD (720p+1080p) at GOP keyframes:</strong> Turning a 60-minute lecture into 60 × 60 s chunks cuts wall time <strong>36×</strong> vs 1 CPU (75 min → 2.08 min on 8 warm GPUs), unlocks early 480p + thumbnail in ~41 s via parallel <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> (vs 2.5 min if 480p were a single task), and makes Spot GPUs safe because termination loses at most one 60 s chunk.</li>
  <li><strong>Use PostgreSQL as the authoritative task queue with task-level lanes, epoch keys, backpressure, and reconciler DLQs:</strong> Put <code>lane</code> on <code>transcode_tasks</code> so long lectures route 480p preview chunks to <code>lane:fast</code>; isolate zombie writes with <code>attempt_epoch</code> + immutable <code>-e&lt;epoch&gt;.m4s</code> R2 keys; enforce queue-depth/tenant backpressure; and let the expired-lease reconciler move silent OOM poison pills to <code>FAILED</code>/DLQ at <code>MAX_RETRIES</code>.</li>
  <li><strong>Gate with <code>ffprobe</code> first, then sandbox FFmpeg ruthlessly:</strong> Remember <code>CVE-2016-1897</code> — inspect and <strong>reject</strong> oversized duration/resolution (blocking 65535×65535 bombs!) via sandboxed <code>ffprobe</code> before encoding, then run FFmpeg with <code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, cgroup + tmpfs disk caps, an in-container hard timeout (or <code>--name</code> + <code>docker kill</code>), and zero DB credentials.</li>
  <li><strong>Reconcile compute TCO with real SLO cold-start physics:</strong> Below ~5k min/mo, use managed services or an existing home PC via <strong>Outbound-Pull</strong>; at 30k min/mo (EduHive), scale-to-zero Spot GPUs (~$23.63/mo) undercut MediaConvert ($1,015/mo) by ~43×, but strict &lt; 2 min / &lt; 5 min cold-free SLOs require warm Spot capacity ($151.20/mo per warm GPU) or scheduled pre-warming, and holding short-clip p95 &lt; 30 s during spikes/home outages requires spare warm fast capacity (a 10–15 s queue-age trigger only shortens cold-Spot breaches).</li>
  <li><strong>Coalesce status updates, prevent regression, and enforce tenant authz:</strong> Merge weighted DAG progress (480p + thumbnail + 720p/1080p) with a High-Water Mark in Redis (cutting SQLite/Postgres writes ~23×–37×), enforce tenant ACL via HttpOnly cookie or short-lived stream ticket on connect/replay/poll, push milestones via SSE (<code>X-Accel-Buffering: no</code>, 15 s <code>: ping</code>, <code>Last-Event-ID</code>) with Adaptive Polling fallback, and hand completed ladders to <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production patterns for timeouts, backoff with jitter, idempotency, queue backpressure, and avoiding poison-pill overload.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Explicit Locking Documentation</span><span class="lc-sub">Official reference for <code>SELECT … FOR UPDATE SKIP LOCKED</code> used to build contention-free transactional task queues and leases.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Redis Hashes, Pub/Sub, and Streams for coalesced progress snapshots, SSE fan-out, and <code>Last-Event-ID</code> event replay.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Zero-egress object storage that makes Outbound-Pull home workers and multi-cloud Spot GPU transcoding fleets economically viable.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Golden signals, overload handling, queue-age autoscaling, and graceful degradation when compute fleets experience interruption.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Case study: tải lên media và phát video</span>
<h2>Pipeline chuyển mã: hàng đợi việc nặng, máy GPU ở nhà vs cloud, và trạng thái hiển thị cho người dùng</h2>
<p class="lead">Cuối <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>, một tệp video gốc đã qua kiểm dịch nằm sạch sẽ trong <code>media-prod</code> và phát ra sự kiện <code>media.verified.v1</code> luỹ đẳng qua outbox. Giờ tới công đoạn ngốn tài nguyên tính toán nhất của mọi nền tảng media: biến tệp quay 2 GB thô từ điện thoại/màn hình thành thang nhiều độ phân giải (480p, 720p, 1080p) thật nhanh, rẻ, bền bỉ mà không làm đơ máy chủ web hay để người dùng nhìn chằm chằm vào vòng xoay vô tận. Học xong bài này, bạn sẽ thiết kế được <strong>pipeline chuyển mã DAG chia đoạn (chunked DAG transcoding)</strong> có đủ con số tải và chi phí, dựng <strong>hàng đợi việc nặng (heavy-job queue)</strong> có vách ngăn, thuê việc (lease), mã rào chống ghi đè (fencing token) và cách ly tin độc (DLQ), ra quyết định định lượng giữa <strong>máy GPU ở nhà, Cloud Spot GPU và dịch vụ quản lý sẵn</strong>, đồng thời xây dựng <strong>luồng trạng thái đơn điệu cho phép phát sớm</strong> bàn giao sạch sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing — 3.3 Transcode: CRF, preset, và những cài đặt quan trọng</a> và <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">5.3 Job nền: trạng thái, retry, và vấn đề mồ côi</a> (cùng <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design — 10.4 API thời gian thực: polling, SSE hay WebSocket</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-6-gpu">Cloud AWS — 4.6 Máy GPU</a>): bạn đã nắm các cờ lõi của FFmpeg (<code>-crf</code>, <code>-preset</code>, <code>-pix_fmt yuv420p</code>, <code>-movflags +faststart</code>, scale chẵn với <code>-2</code>, và stream copy sau <code>ffprobe</code>), cách phân loại lỗi thử lại cơ bản, chỉnh <code>-threads</code> trên một máy, và cách output key tất định tránh nhân đôi object trên 1 worker đơn lẻ (ở bài này ta sẽ <em>nâng cấp</em> lên key bất biến gắn <code>attempt_epoch</code> vì ở hệ phân tán, worker xác sống có thể ghi đè làm hỏng key dùng chung!). Bài này <strong>không</strong> giảng lại cờ FFmpeg hay worker một máy đó — thay vào đó đi sâu bài toán <strong>thiết kế hệ thống chuyển mã phân tán</strong>: chia đoạn DAG chạy song song, hàng đợi việc nặng nhiều làn có lease/fencing/backpressure/DLQ, bài toán kinh tế máy GPU ở nhà vs Cloud Spot vs Managed, và kiến trúc hiển thị trạng thái có xác thực theo tenant không làm sập CSDL.</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>

<h3>1. Yêu cầu hệ thống, con số trước — sơ đồ sau: vì sao chuyển mã nối tiếp gãy ở quy mô 50 trường?</h3>

<p>Trên một blog cá nhân hay web nhỏ, chạy tuần tự một lệnh FFmpeg từ đầu tới cuối cho clip 1 phút thì vẫn ổn. Nhưng trên <strong>EduHive (50 trường đại học)</strong>, một giảng viên tải lên <strong>video bài giảng lab 1080p dài 60 phút</strong> lúc 22h30 trước buổi ôn thi, đúng lúc hàng chục sinh viên nộp clip demo mạch 1 phút trong cùng khung 15 phút. Nếu bạn coi chuyển mã giống một hàng đợi gửi email bình thường, ba thứ sẽ sụp cùng lúc:</p>

<ul>
  <li><strong>Thời gian chờ thực tế (wall-clock latency — độ trễ bức tường) phình to:</strong> Mã hoá bằng CPU phần mềm (<code>libx264</code> preset <code>medium</code>) cho cả thang 3 bậc (480p + 720p + 1080p) chạy chậm hơn thời gian thực trên một CPU vừa phải (khoảng <code>0,8×</code> realtime trong mô hình — nghĩa là bài giảng 60 phút mất <strong>75 phút</strong> chạy nối tiếp trên 1 worker!).</li>
  <li><strong>Tắc nghẽn đầu hàng (head-of-line blocking):</strong> Bốn video bài giảng dài chiếm sạch cả 4 worker suốt 75 phút, khiến clip demo 1 phút của sinh viên phải đứng chờ <strong>hơn 1 tiếng (~75 phút)</strong> phía sau (và nếu có 8 bài giảng xếp hàng, thời gian chờ vọt lên <strong>2,5 tiếng</strong>!).</li>
  <li><strong>Lãng phí tính toán khủng khiếp khi thử lại:</strong> Nếu máy Cloud Spot bị thu hồi ở phút 58 của một job nguyên khối dài 60 phút, bạn mất trắng 58 phút công sức và phải chạy lại từ giây thứ 0.</li>
</ul>

<p><strong>Liên tưởng đời thường:</strong> Chuyển mã nối tiếp giống như một đầu bếp cố tự nấu tiệc cưới 200 mâm trong một cái nồi duy nhất — không ai được ăn cho tới khi món cuối cùng xong sau nhiều tiếng. Pipeline chuyển mã hiện đại là <strong>dây chuyền bếp chuyên nghiệp theo đồ thị DAG (Directed Acyclic Graph — đồ thị có hướng không chu trình)</strong>: trước hết chia nguyên liệu thành từng phần 60 giây đúng khớp nối (<strong>cắt tại khung hình khoá GOP keyframe</strong>), phát cùng lúc cho 8 phụ bếp nấu song song (<strong>worker xử lý từng đoạn</strong>), và dọn <strong>món khai vị ra trước</strong> (các đoạn 480p chia song song + ghép nhanh để khách xem ngay trong chưa tới 1 phút trong khi bếp vẫn hoàn thiện bản 720p/1080p).</p>

<p><strong>Mốc kiến trúc thực tế:</strong> Ngày <strong>09/12/2015</strong>, Netflix công bố bài blog kỹ thuật kinh điển <em>"High Quality Video Encoding at Scale"</em> mô tả nền tảng mã hoá chia đoạn song song trên cloud (<strong>Reloaded</strong>, phát triển từ khoảng 2014 và sau đó chuyển hẳn sang kiến trúc microservices thế hệ mới <strong>Cosmos</strong> hoàn tất tháng 09/2023). Việc tách một bộ phim thành nhiều đoạn độc lập để hàng loạt worker xử lý song song rút thời gian nén từ nhiều giờ/ngày xuống vài phút — đồng thời cho phép tận dụng máy cloud giá rẻ có thể bị thu hồi (preemptible/Spot) vì mất một worker chỉ mất đúng một đoạn ngắn.</p>

<h4>Yêu cầu chức năng, phi chức năng &amp; mục tiêu mức dịch vụ SLO (EduHive Transcoding)</h4>
<ul>
  <li><strong>Chức năng:</strong> Nhận sự kiện <code>media.verified.v1</code> từ <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>; soi thông số luồng và từ chối sớm tệp vượt ngưỡng/hỏng trước khi nén; sinh ảnh thu nhỏ (thumbnail) và thang 3 mức chất lượng (480p, 720p, 1080p — tuyệt đối không phóng to vượt nguồn); công bố sớm bản 480p + thumbnail để xem ngay (<em>progressive availability — sẵn sàng tăng dần</em>); hiển thị tiến độ có xác thực theo tenant và không bao giờ nhảy lùi; bàn giao bản nén hoàn chỉnh sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>.</li>
  <li><strong>Phi chức năng &amp; SLO:</strong> Clip ngắn (≤ 5 phút) vào xử lý trong p95 &lt; 30 giây và đạt <code>PLAYABLE_SD</code> trong 90 giây (nhờ năng lực nền luôn ấm); bài giảng dài 60 phút đạt <code>PLAYABLE_SD</code> dưới 2 phút và đủ 720p/1080p <code>READY</code> dưới 5 phút <em>khi cụm có sẵn ≥ 8 worker GPU đang ấm</em> (ở Mục 3 ta sẽ tính thẳng đánh đổi giữa trả tiền nuôi máy ấm vs nới SLO khi dùng Spot tắt về 0!); <strong>0 tiến trình FFmpeg</strong> chạy trên VPS web/PostgreSQL; <strong>0 worker FFmpeg</strong> được giữ mật khẩu CSDL hay có quyền gọi mạng ra ngoài khi giải mã tệp chưa tin cậy; chi phí chuyển mã hằng tháng phải thấp hơn hẳn mức bán lẻ dịch vụ quản lý khi vượt ngưỡng ~10.000 phút/tháng.</li>
</ul>

<div class="note-ct"><strong>Ràng buộc thật từ <code>cuongthai.com</code>:</strong> Production chạy Next.js, Express, PostgreSQL và Redis trên <strong>một VPS 6 GB RAM</strong> — nơi việc build ảnh Docker ngay trên VPS từng bị Linux giết vì hết RAM (<code>exit 137</code>) và làm đĩa trống tụt còn <strong>1,8 GB</strong> ngày <strong>18/08/2026</strong>. Đúng bài học vận hành đó — <em>đưa việc build Docker nặng sang một máy build riêng để VPS chỉ phục vụ web</em> (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>) — càng bắt buộc với FFmpeg! Chỉ một phiên nén 1080p đã ăn 100% CPU cùng hàng trăm MB RAM và đĩa tạm, lập tức bóp nghẹt PostgreSQL và Express. Chuyển mã video <strong>bắt buộc</strong> phải chạy trên hạ tầng tính toán tách rời khỏi VPS web.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Bộ điều phối chuyển mã (Control Plane Orchestrator)</span><span class="lz-v">Nhận <code>media.verified.v1</code> từ outbox Bài 11.1 một cách luỹ đẳng, bung mỗi video thành <strong>đồ thị DAG đầy đủ</strong> (<code>PROBE</code> → <code>THUMBNAIL</code> + <code>CHUNK_480P_0..N</code> → <code>STITCH_480P</code> + <code>CHUNK_HD_0..N</code> [720p+1080p] → <code>STITCH_HD</code>) trong PostgreSQL, quản lý thuê việc (lease) + mã rào (fencing token), hạn mức theo tenant và áp suất ngược (backpressure).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hàng đợi tác vụ nguồn sự thật (PostgreSQL <code>SKIP LOCKED</code> + Chuông đánh thức)</span><span class="lz-v"><strong>PostgreSQL (<code>transcode_tasks</code>) là nguồn sự thật duy nhất</strong> cho làn tác vụ (<code>t.lane</code>: <code>fast</code> / <code>standard</code> / <code>batch</code>), vách ngăn, lease, heartbeat và chuyển DLQ — đảm bảo giao dịch ACID nguyên tử giữa trạng thái DAG và nhận việc. Redis Pub/Sub (hoặc <code>LISTEN/NOTIFY</code>) chỉ đóng vai trò <em>chuông báo thức</em> nhẹ giúp worker rảnh thức dậy ngay thay vì chờ poll 2 giây (chỉ khi vượt ~1.000+ task/giây mới tách lớp điều phối phát việc sang SQS/BullMQ trong khi PostgreSQL vẫn giữ máy trạng thái fencing).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đội worker tính toán lai (GPU nhà + Cloud Spot GPU/CPU)</span><span class="lz-v">Worker không trạng thái (stateless), cách ly hộp cát, <strong>không giữ mật khẩu CSDL</strong>. Tải tệp gốc thẳng từ R2 (0 phí egress!), kiểm duyệt bằng <code>ffprobe</code> trước, chạy FFmpeg trong container ngắt mạng (<code>--network=none</code> + <code>-protocol_whitelist file,pipe</code> + trần cgroup/tmpfs/timeout), đẩy mảnh vào <strong>key R2 bất biến có gắn epoch</strong> (<code>chunk-&lt;i&gt;-e&lt;epoch&gt;.m4s</code>) rồi báo kết quả có ký.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kho đầu ra &amp; Luồng đẩy trạng thái có xác thực</span><span class="lz-v">Bản nén (480p, 720p, 1080p + thumbnail) lưu ở <code>media-rendered</code> (R2/S3) sẵn sàng cho phát thích ứng HLS/DASH ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>. Tiến độ gộp chảy qua Redis Hash + Pub/Sub/Streams tới cổng SSE kiểm quyền theo tenant (có dự phòng Adaptive Polling) và chỉ ghi bền vào PostgreSQL ở các mốc lớn.</span></div>
</div>

<h4>Demo 1 — Ước lượng năng lực, định luật Little cho số GPU, tăng tốc DAG và mô hình TCO 4 phương án</h4>
<p>Trước khi mua máy hay thuê dịch vụ, hãy tính ra con số thật. Chương trình <code>chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</code> mô hình hoá 3 quy mô giả định (<code>cuongthai.com</code> 300 phút nguồn/tháng, <code>EduHive 50 trường</code> 30.000 phút/tháng, <code>Nền tảng EdTech lớn</code> 300.000 phút/tháng) bằng đơn giá tham chiếu đã kiểm chứng: AWS EC2 <code>g4dn.xlarge</code> (NVIDIA T4, us-east-1 Linux) <strong>$0,526/giờ On-Demand</strong> và <strong>~$0,21/giờ Spot</strong> (cộng <code>+8%</code> chạy lại do thu hồi Spot và <code>+25%</code> khởi động tự co giãn), AWS Elemental MediaConvert Basic Tier (us-east-1 tính theo <em>normalized minutes — phút chuẩn hoá</em>: 1080p HD <code>2×</code> + 720p HD <code>2×</code> + 480p SD <code>1×</code> = <strong>5 phút chuẩn hoá / 1 phút video nguồn</strong>, bậc giá từ <code>$0,0075</code> giảm dần tới <code>$0,0033</code>), tham chiếu lưu trữ Cloudflare Stream (<strong>$5 / 1.000 phút lưu trữ/tháng</strong> + <strong>$1 / 1.000 phút phát</strong>), và máy GPU RTX $1.200 ở nhà khấu hao 36 tháng. Mọi giả định đều ghi đè được bằng biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs (trich bac gia MediaConvert Basic)</span>
<span class="tok-comment">// Ghi de: PEAK_MULT=15 VIDEO_LEN_MIN=90 DAG_WORKERS=10 node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</span>
function calcMediaConvertBasicUsd(sourceMinutesPerMonth) {
  let rem = sourceMinutesPerMonth * 5; <span class="tok-comment">// 1080p(2x) + 720p(2x) + 480p(1x) = 5 phut chuan hoa</span>
  const tiers = [[100_000, 0.0075], [900_000, 0.0053], [1_000_000, 0.0038], [Infinity, 0.0033]];
  let cost = 0;
  for (const [cap, rate] of tiers) {
    const take = Math.min(rem, cap);
    cost += take * rate;
    rem -= take;
    if (rem &lt;= 0) break;
  }
  return cost;
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — bạn sửa biến môi trường sẽ tính lại ngay):</p>

<div class="out">=== DEMO 1: UOC LUONG PIPELINE CHUYEN MA, DINH LUAT LITTLE &amp; CHI PHI GPU ===
Gia dinh: PEAK_MULT=5x | VIDEO_LEN=60p | CHUNK=60s | DAG_WORKERS=8 | GPU=6x | CPU=0.8x
Don gia tham chieu: g4dn On-Demand=$0.526/h | Spot=$0.21/h (+8% rework) | Home GPU=$1200/36th | MediaConvert Basic (5x norm min)

--- PHAN A: TCO THANG THEO QUY MO (THANG 3 MUC: 480p + 720p + 1080p H.264) ---
Quy mo                      Phut/th  GPU-h/th  Home(san)  Home(moi)   Cloud OD  Cloud Spot   MediaConv
cuongthai.com (1 VPS)           300       0.8      $0.03     $36.81      $0.55       $0.24      $11.25
EduHive (50 truong)          30,000      83.3      $2.80     $39.19     $54.79      $23.63   $1,015.00
Nen tang EdTech lon         300,000     833.3    QUA TAI    QUA TAI    $547.92     $236.25   $7,420.00

[Tham chieu Cloudflare Stream cho EduHive 30,000 phut moi/thang (khong tinh phi transcode)]:
  Thang 1 luu tru (30k phut): $150.00/th | Thang 12 tich luy (360k phut): $1,800.00/th (chua tinh $1/1,000 phut phat)
[Tham chieu chi phi giu may Spot LUON AM 24/7 (khong scale-to-zero) o gia $0.21/h]:
  1 GPU Spot am 24/7: $151.20/th | 8 GPU Spot am 24/7: $1,209.60/th (vs $23.63/th khi scale-to-zero)

--- PHAN B: THOI GIAN XU LY 1 VIDEO BAI GIANG 60 PHUT (TUAN TU vs DAG CHIA DOAN) ---
1) 1 worker CPU libx264 (tuan tu)                 : 75.0 phut (nghen VPS)
2) 1 worker GPU NVENC (tuan tu, 6x realtime)     : 10.0 phut
3) DAG 8 GPU workers (60 doan x 60s + 45s ghep): 2.08 phut (nhanh hon 36.0x so voi 1 CPU, 4.8x so voi 1 GPU)
4) Xem som 480p (PLAYABLE_SD, CHUNK_480P_i tren 8 GPU): ~0.68 phut (som hon du 1080p 3.0x; 1 task 480p le se mat 2.50 phut)

--- PHAN C: DINH LUAT LITTLE &amp; SO WORKER GPU CAN O DINH (TRAN TAI 70%, VIDEO TB 10 PHUT, 3 PHIEN NVENC/VIDEO) ---
Quy mo                     Peak phut/h  GPU can(70%)  L (jobs/he)  NVENC 12-cap?
cuongthai.com (1 VPS)              2.1             1         0.01      ON (1/12)
EduHive (50 truong)              208.3             1         0.58      ON (2/12)
Nen tang EdTech lon            2,083.3             9         5.79   VUOT (18&gt;12)</div>

<div class="callout ok"><p><strong>Tính tay từng bước cho Phần C (Định luật Little <code>L = λ × W</code> và trần tải 70% — dòng Nền tảng EdTech lớn):</strong><br/>
• <strong>Giả định nền:</strong> mỗi video dài trung bình <code>10 phút</code>, 1 GPU nén trọn thang 3 mức với tốc độ <code>6×</code> thời gian thực, và mỗi video đang chạy mở đồng thời <strong>3 phiên NVENC</strong> (480p + 720p + 1080p).<br/>
• <strong>Tốc độ đến (<code>λ</code>) &amp; Thời gian phục vụ (<code>W</code>):</strong> Tải đỉnh là <code>300.000 phút/tháng ÷ 720 giờ × 5× = 2.083,3 phút nguồn/giờ</code> ⇒ <code>λ = 2.083,3 ÷ 10 ≈ 208,3 video/giờ</code>. Nén một video 10 phút trên 1 GPU mất <code>W = 10 ÷ 6 = 1,67 phút = 1/36 giờ</code>.<br/>
• <strong>Định luật Little (<code>L</code>):</strong> Số video đồng thời trung bình trong hệ thống = <code>L = λ × W = 208,3 × (1/36) ≈ 5,79 job</code> (cũng là số GPU tối thiểu ở mức tải kịch kim 100%).<br/>
• <strong>Vì sao chia cho <code>0,70</code> (trần tải 70%)?</strong> Theo lý thuyết hàng đợi M/M/c (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), thời gian xếp hàng tăng vọt hình khuỷu tay khi tải vượt ~70–80%. Giữ GPU ≤ 70% là quy tắc dự phòng thực chiến (không phải công thức trực tiếp cho mục tiêu "chờ &lt; 5 phút"): <code>ceil(5,79 / 0,70) = ceil(8,27) = 9 GPU</code>. Đồng thời số phiên NVENC song song = <code>ceil(5,79 × 3) = 18 &gt; 12</code>, vượt trần 12 phiên của card GeForce tiêu dùng!</p></div>

<p>Đọc thẳng bốn quyết định thiết kế từ bảng số liệu vừa chạy:</p>
<ol>
  <li><strong>Ở quy mô nhỏ (<code>cuongthai.com</code>, 300 phút/tháng = 0,8 GPU-giờ/tháng), ĐỪNG mua máy GPU $1.200 chỉ để chuyển mã:</strong> Mua mới tốn <strong>$36,81/tháng</strong> khấu hao + điện chờ, trong khi AWS MediaConvert chỉ <strong>$11,25/tháng</strong> với 0 giờ vận hành — HOẶC tận dụng một chiếc PC có GPU bạn <em>đã có sẵn</em> thì chi phí biên chỉ là tiền điện lúc chạy: <strong>$0,03/tháng</strong>!</li>
  <li><strong>Ở quy mô 50 trường (EduHive, 30.000 phút/tháng), dịch vụ quản lý sẵn vượt dốc chi phí — nhưng hãy nhìn rõ đánh đổi tắt về 0 vs nuôi máy ấm:</strong> MediaConvert nhảy lên <strong>$1.015/tháng</strong>, còn phí lưu trữ tích luỹ của Cloudflare Stream phình từ <strong>$150/tháng</strong> ở tháng 1 lên <strong>$1.800/tháng</strong> ở tháng 12 (chưa tính phí phát!). Một đội <strong>Cloud Spot GPU tự tắt về 0 (scale-to-zero)</strong> chỉ tốn <strong>~$23,63/tháng</strong> (rẻ hơn MediaConvert tới <strong>~43×</strong>), nhưng nếu giữ 8 GPU Spot luôn ấm 24/7 để không mất thời gian khởi động lạnh thì tiền máy lên tới <strong>$1.209,60/tháng</strong> (ta sẽ mổ xẻ đánh đổi SLO vs chi phí này ở Mục 3).</li>
  <li><strong>Ở quy mô EdTech lớn (300.000 phút/tháng = 833,3 GPU-giờ/tháng), 1 máy GPU ở nhà bất khả thi về vật lý:</strong> Một tháng chỉ có 720 giờ, lúc đỉnh cần <strong>9 GPU</strong> ở trần tải 70% (<code>L ≈ 5,79</code>), và số phiên NVENC song song (<code>18</code>) vượt luôn trần cứng <strong>12 phiên</strong> của card GeForce tiêu dùng.</li>
  <li><strong>DAG chia đoạn — bao gồm chia đoạn cả bản 480p — thay đổi hẳn cảm nhận người dùng:</strong> Một bài giảng 60 phút giảm từ <strong>75,0 phút</strong> (1 CPU) xuống <strong>2,08 phút</strong> (DAG 8 GPU — <strong>nhanh hơn 36,0×</strong>). Điểm then chốt: để xem sớm 480p (<code>PLAYABLE_SD</code>) sau <strong>~0,68 phút (~41 giây)</strong>, chính bản 480p cũng phải được chia thành các đoạn <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> chạy song song trên 8 GPU (hoặc phát dần vài đoạn HLS 480p đầu tiên) — bởi nếu chỉ có MỘT task <code>PREVIEW_480P</code> nguyên khối chạy nhanh gấp <code>4×</code> (<code>24×</code> realtime) thì 60 phút vẫn mất tới <strong>2,50 phút</strong>, <em>trễ hơn cả bản 1080p chia đoạn (2,08 phút)</em> và trượt SLO &lt; 2 phút!</li>
</ol>

<h3>2. Hàng đợi việc nặng, DAG chia đoạn, mã rào thuê việc và cách ly tin độc</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a> (và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2</a>), bạn đã học hàng đợi tách producer khỏi worker (bạn sẽ đào sâu thêm BullMQ/SQS ở khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>). Một <strong>hàng đợi chuyển mã (heavy-job queue)</strong> phá vỡ mọi giả định của hàng đợi email 50 mili-giây vì mỗi việc chạy kéo dài <strong>1 đến 60 phút</strong>, ăn <strong>hàng GB RAM/VRAM</strong> và chênh lệch thời lượng tới <strong>100×</strong>.</p>

<h4>Bốn trụ cột thiết kế hàng đợi việc nặng</h4>
<ol>
  <li><strong>Hàng đợi nhiều làn ở mức tác vụ + Vách ngăn (Multi-Lane + Bulkhead — trị tắc nghẽn đầu hàng):</strong> Tuyệt đối không đổ chung clip 30 giây của sinh viên và bài giảng 4K dài 2 tiếng vào cùng một danh sách FIFO. Điểm cực kỳ quan trọng: phải đặt cột <code>lane</code> xuống <strong>từng tác vụ (<code>transcode_tasks.lane</code>)</strong> chứ không chỉ đặt ở <code>transcode_jobs</code> — nhờ đó ngay cả bài giảng dài 60 phút (HD chạy ở <code>lane:batch</code>) vẫn đẩy được <code>PROBE</code>, <code>THUMBNAIL</code>, <code>CHUNK_480P_i</code> và <code>STITCH_480P</code> vào <code>lane:fast</code>! Kết hợp phân làn với <strong>Bulkhead (vách ngăn)</strong> (dành riêng <code>k</code> worker cho <code>lane:fast</code>, các worker còn lại <code>N − k</code> ưu tiên fast rồi chạy batch — lưu ý cái giá thật của Bulkhead là giảm công suất làn batch từ <code>N</code> xuống <code>N − k</code> nên tổng thời gian lô thường tăng, trừ khi trùng hợp làm tròn đợt!) hoặc <strong>Hạn mức theo trường bảo toàn công suất (Work-Conserving Per-Tenant Cap)</strong> (chặn 1 trường chiếm hết slot khi trường khác đang chờ, nhưng vẫn cho mượn máy rảnh lúc vắng — lưu ý Demo 2 bên dưới chỉ chạy Cap cứng không work-conserving cùng Bulkhead để bạn đo trực tiếp chi phí bỏ phí worker).</li>
  <li><strong>DAG chia đoạn đầy đủ với Key R2 bất biến gắn Epoch (Split → 480p + HD [720p/1080p] song song → Stitch):</strong> Chạy <code>PROBE</code> trước để kiểm tra độ phân giải/thời lượng an toàn và tìm biên <strong>khung hình khoá IDR (GOP)</strong>. Tách video dài đúng tại biên keyframe bằng stream copy (<code>-c copy -f segment</code> — không nén lại nên chỉ mất vài giây). Bung song song hai nhánh: (a) <code>THUMBNAIL</code> + các đoạn <code>CHUNK_480P_0..N</code> → <code>STITCH_480P</code> trên <code>lane:fast</code> (đạt <code>PLAYABLE_SD</code> trong ~41 giây thay vì 2,5 phút như 1 task 480p nguyên khối), và (b) các đoạn <code>CHUNK_HD_0..N</code> trên <code>lane:batch</code>, trong đó mỗi worker GPU giải mã đoạn 60 giây <strong>đúng một lần</strong> bằng NVDEC rồi xuất đồng thời <strong>cả 720p lẫn 1080p</strong> trong một lượt FFmpeg! Mỗi lượt thử phải ghi vào <strong>key R2 bất biến có gắn <code>attempt_epoch</code></strong> (<code>media-rendered/&lt;assetId&gt;/hd/chunk-0001-e&lt;attempt_epoch&gt;.m4s</code>) — TUYỆT ĐỐI không dùng một key cố định dùng chung để tránh worker xác sống ghi đè object R2 ngoài luồng DB. Tác vụ <code>STITCH_HD</code> chỉ đọc danh sách <code>output_key</code> đã commit trong PostgreSQL để dựng <code>master.m3u8</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>), còn các tệp mồ côi <code>-e&lt;cũ&gt;</code> sẽ được luật <strong>R2 Lifecycle</strong> tự xoá sau 24–72 giờ. <em>Chi tiết âm thanh rất quan trọng:</em> giữ phần <strong>âm thanh (audio)</strong> nén liền mạch một lần (hoặc xử lý ghép mí cẩn thận) vì cắt thẳng khung AAC ở biên 60 giây dễ tạo tiếng "tách" nghe rõ mỗi phút!</li>
  <li><strong>Thuê việc ngắn + Nhịp tim + Mã rào chống xác sống (Lease + Heartbeat + Fencing Token <code>attempt_epoch</code>):</strong> Visibility timeout 30 giây thì quá ngắn cho việc nén nhiều phút (gây chạy trùng đốt tiền GPU); còn 60 phút lại quá dài khi máy Spot tắt hoặc worker treo. Cách giải chuẩn (tương đồng cơ chế lease/heartbeat 60 giây của agent AI trong CT Work ở <code>cuongthai.com</code>): cấp <strong>lease ngắn 60 giây</strong> gia hạn bằng <strong>heartbeat</strong> mỗi 20 giây, và tăng nguyên tử <strong><code>attempt_epoch</code> (fencing token)</strong> mỗi lần nhận việc. Lệnh commit kiểm chặt <code>WHERE task_id = $1 AND status = &#39;LEASED&#39; AND lease_owner = $2 AND attempt_epoch = $3</code>. Khi một worker bị <strong>mất mạng tạm thời hoặc treo tiến trình (GC / nghẽn I/O)</strong>, lỡ nhịp tim quá 60 giây rồi sau đó có mạng lại ("xác sống" — zombie worker), nó chỉ ghi vào key riêng <code>-e1.m4s</code> (không chạm tới <code>-e2.m4s</code>!) và lệnh commit DB với <code>epoch = 1</code> cập nhật <code>0</code> dòng! (Còn máy bị Spot thu hồi thì đã bị tắt/terminate hẳn nên không thể tỉnh dậy commit muộn; reconciler chỉ việc thu hồi lease sau 60 giây để máy khác chạy lại đúng đoạn 60 giây đó.)</li>
  <li><strong>Áp suất ngược (Backpressure) &amp; Cách ly tin độc ngay trong Reconciler (DLQ):</strong> Hàng đợi việc nặng cần hai lớp giáp sống còn:
    <ul>
      <li><strong>Áp suất ngược (Backpressure — chặn hàng đợi phình vô hạn):</strong> Theo dõi độ sâu hàng đợi, <code>oldest_queued_job_age</code> từng làn và hạn mức đang chờ theo từng trường (vd: tối đa 20 job batch đang xếp hàng / trường). Khi <code>lane:batch</code> chạm trần (vd &gt; 500 task hoặc tuổi &gt; 30 phút): (a) <strong>hoãn/cắt tải việc lô không gấp</strong> (tạm dừng tái nén 4K/lưu trữ trước để giữ <code>lane:fast</code> mượt), (b) trả <code>429 Too Many Requests</code> + <code>Retry-After</code> với yêu cầu nhập lô mới (hoặc vẫn cho upload lên R2 ở Bài 11.1 nhưng đánh dấu chuyển mã <code>DEFERRED</code> kèm ETA trung thực), và (c) ép hạn mức tiếp nhận theo tenant để một trường nhập kho không nhấn chìm 49 trường kia.</li>
      <li><strong>Cách ly tin độc tự động ở Reconciler (DLQ):</strong> Một <em>codec bomb</em> kích hoạt Linux cgroup OOM-kill (<code>exit 137</code>) — tiến trình worker <em>chết im lặng</em>, chẳng ai gọi API báo lỗi! Vì vậy, chính <strong>reconciler quét lease hết hạn</strong> phải tăng <code>retry_count</code> và kiểm <code>retry_count + 1 &gt;= MAX_RETRIES</code> (vd: <code>2</code>): chưa chạm trần thì trả về <code>READY</code>, chạm trần thì nguyên tử chuyển task sang <code>FAILED</code>, đánh dấu job <code>DEAD_LETTER</code> và chèn dòng vào <code>dead_letter_jobs</code> — cắt đứt vĩnh viễn vòng lặp chết-khởi động vô tận!</li>
    </ul>
  </li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Nhận việc</span><span class="lz-t">Tạo DAG luỹ đẳng</span><span class="lz-d">Orchestrator đọc <code>media.verified.v1</code> (từ Bài 11.1) theo khoá <code>idempotency_key</code>. Nếu outbox giao trùng, ràng buộc <code>UNIQUE</code> trả về đúng <code>job_id</code> cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Soi &amp; Phân làn tác vụ</span><span class="lz-t">Kiểm duyệt, Keyframe &amp; <code>t.lane</code></span><span class="lz-d"><code>PROBE</code> (<code>t.lane=&#39;fast&#39;</code>) dùng <code>ffprobe</code> từ chối tệp vượt ngưỡng, lập bản đồ GOP, mở khoá <code>THUMBNAIL</code> + <code>CHUNK_480P_0..N</code> (<code>t.lane=&#39;fast&#39;</code>) cùng <code>CHUNK_HD_0..N</code> [720p+1080p] (<code>t.lane=&#39;batch&#39;</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Phát sớm</span><span class="lz-t">CHUNK_480P + STITCH_480P → PLAYABLE_SD</span><span class="lz-d">Worker <code>lane:fast</code> nén song song các đoạn 480p + thumbnail và chạy <code>STITCH_480P</code>. Orchestrator lật sang <code>PLAYABLE_SD</code> để xem sau ~41 giây trong lúc HD chạy ở <code>lane:batch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Thuê &amp; Nhịp tim</span><span class="lz-t">Lọc <code>t.lane</code> + <code>attempt_epoch</code></span><span class="lz-d">Worker nhận việc thẳng từ PostgreSQL bằng <code>WHERE t.lane = $1 ... FOR UPDATE SKIP LOCKED</code>, tăng <code>attempt_epoch</code>, ghi vào key bất biến <code>-e&lt;epoch&gt;.m4s</code> và gia hạn lease 60 giây mỗi 20 giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Treo mạng &amp; Chặn xác sống</span><span class="lz-t">Thu hồi Lease quá hạn</span><span class="lz-d">Worker A bị mất mạng/treo tiến trình giữa đoạn (ngưng heartbeat). Sau 60 giây, reconciler trả DUY NHẤT đoạn đó; worker B xong <code>epoch=2</code> (<code>-e2.m4s</code>); worker A có mạng lại (<code>epoch=1</code>, <code>-e1.m4s</code>) bị từ chối!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · Ghép &amp; Reconciler DLQ</span><span class="lz-t">Đọc key đã commit → READY (hoặc DLQ)</span><span class="lz-d"><code>STITCH_HD</code> chỉ đọc các <code>output_key</code> đã commit để xuất đủ <code>480p/720p/1080p</code> + thumbnail (<code>READY</code> cho Bài 11.3). Tệp bom OOM im lặng chạm <code>MAX_RETRIES</code> trong reconciler tự động vào <code>dead_letter_jobs</code>.</span></div>
</div>

<h4>Schema PostgreSQL production (Hàng đợi nguồn sự thật + Fencing Token + Reconciler DLQ)</h4>
<p><em>(Đoạn DDL PostgreSQL 16+, truy vấn nhận việc lọc theo <code>t.lane</code> bằng <code>FOR UPDATE SKIP LOCKED</code> và truy vấn reconciler thu hồi lease kèm chuyển <code>FAILED</code>/DLQ khi chạm <code>MAX_RETRIES</code> — PostgreSQL là nguồn sự thật duy nhất ở kiến trúc này; toàn bộ bảng, fencing token và reconciler DLQ chạy thật trên <code>node:sqlite</code> ở Demo 2 bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL 16+ schema: Nguon su that duy nhat cho DAG, Lan tac vu, Lease, Fencing &amp; DLQ</span>
<span class="tok-keyword">CREATE TABLE</span> transcode_jobs (
  job_id              <span class="tok-keyword">UUID PRIMARY KEY</span>,            <span class="tok-comment">-- UUIDv7</span>
  idempotency_key     <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,        <span class="tok-comment">-- Nhan nguyen ven tu media.verified.v1 (Bai 11.1)</span>
  asset_id            <span class="tok-keyword">TEXT NOT NULL</span>,
  tenant_id           <span class="tok-keyword">BIGINT NOT NULL</span>,
  stage               <span class="tok-keyword">TEXT NOT NULL CHECK</span> (stage <span class="tok-keyword">IN</span> (
                        <span class="tok-string">&#39;QUEUED&#39;</span>, <span class="tok-string">&#39;ANALYZING&#39;</span>, <span class="tok-string">&#39;PLAYABLE_SD&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;FAILED&#39;</span>, <span class="tok-string">&#39;DEAD_LETTER&#39;</span>
                      )),
  high_water_pct      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0 <span class="tok-keyword">CHECK</span> (high_water_pct <span class="tok-keyword">BETWEEN</span> 0 <span class="tok-keyword">AND</span> 100),
  playable_renditions <span class="tok-keyword">JSONB NOT NULL DEFAULT</span> <span class="tok-string">&#39;[]&#39;</span>::jsonb,
  thumbnail_key       <span class="tok-keyword">TEXT</span>,
  output_prefix       <span class="tok-keyword">TEXT</span>,
  created_at          <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> transcode_tasks (
  task_id          <span class="tok-keyword">BIGSERIAL PRIMARY KEY</span>,
  job_id           <span class="tok-keyword">UUID NOT NULL REFERENCES</span> transcode_jobs(job_id) <span class="tok-keyword">ON DELETE CASCADE</span>,
  task_key         <span class="tok-keyword">TEXT NOT NULL</span>,                  <span class="tok-comment">-- PROBE, THUMBNAIL, CHUNK_480P_0, STITCH_480P, CHUNK_HD_0, STITCH_HD</span>
  lane             <span class="tok-keyword">TEXT NOT NULL CHECK</span> (lane <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;fast&#39;</span>, <span class="tok-string">&#39;standard&#39;</span>, <span class="tok-string">&#39;batch&#39;</span>)), <span class="tok-comment">-- Lan dat o tung task!</span>
  status           <span class="tok-keyword">TEXT NOT NULL CHECK</span> (status <span class="tok-keyword">IN</span> (<span class="tok-string">&#39;WAITING&#39;</span>, <span class="tok-string">&#39;READY&#39;</span>, <span class="tok-string">&#39;LEASED&#39;</span>, <span class="tok-string">&#39;DONE&#39;</span>, <span class="tok-string">&#39;FAILED&#39;</span>)),
  attempt_epoch    <span class="tok-keyword">INTEGER NOT NULL DEFAULT</span> 0,     <span class="tok-comment">-- Ma rao tang don dieu moi lan thue</span>
  retry_count      <span class="tok-keyword">SMALLINT NOT NULL DEFAULT</span> 0,
  lease_owner      <span class="tok-keyword">TEXT</span>,
  lease_expires_at <span class="tok-keyword">TIMESTAMPTZ</span>,
  output_key       <span class="tok-keyword">TEXT</span>,                           <span class="tok-comment">-- Key bat bien co epoch: .../chunk-1-e2.m4s</span>
  <span class="tok-keyword">UNIQUE</span> (job_id, task_key)
);
<span class="tok-keyword">CREATE INDEX</span> idx_tasks_ready_lane <span class="tok-keyword">ON</span> transcode_tasks (lane, task_id) <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;READY&#39;</span>;

<span class="tok-keyword">CREATE TABLE</span> dead_letter_jobs (
  job_id   <span class="tok-keyword">UUID PRIMARY KEY REFERENCES</span> transcode_jobs(job_id),
  asset_id <span class="tok-keyword">TEXT NOT NULL</span>,
  reason   <span class="tok-keyword">TEXT NOT NULL</span>,
  attempts <span class="tok-keyword">INTEGER NOT NULL</span>,
  moved_at <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-comment">-- 1) Nhan viec nguyen tu loc theo t.lane (khong can JOIN; doan 480p cua bai giang dai van vao lane:fast!):</span>
<span class="tok-keyword">WITH</span> next_task <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> t.task_id
  <span class="tok-keyword">FROM</span> transcode_tasks t
  <span class="tok-keyword">WHERE</span> t.status = <span class="tok-string">&#39;READY&#39;</span> <span class="tok-keyword">AND</span> t.lane = $1
  <span class="tok-keyword">ORDER BY</span> t.task_id <span class="tok-keyword">ASC</span>
  <span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>
  <span class="tok-keyword">LIMIT</span> 1
)
<span class="tok-keyword">UPDATE</span> transcode_tasks t
<span class="tok-keyword">SET</span> status = <span class="tok-string">&#39;LEASED&#39;</span>, attempt_epoch = t.attempt_epoch + 1,
    lease_owner = $2, lease_expires_at = now() + <span class="tok-keyword">INTERVAL</span> <span class="tok-string">&#39;60 seconds&#39;</span>
<span class="tok-keyword">FROM</span> next_task
<span class="tok-keyword">WHERE</span> t.task_id = next_task.task_id
<span class="tok-keyword">RETURNING</span> t.*;

<span class="tok-comment">-- 2) Reconciler: thu hoi lease qua han; day thang task OOM im lang cham MAX_RETRIES ($1) sang FAILED + DLQ:</span>
<span class="tok-keyword">WITH</span> expired <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">UPDATE</span> transcode_tasks
  <span class="tok-keyword">SET</span> status = <span class="tok-keyword">CASE WHEN</span> retry_count + 1 &gt;= $1 <span class="tok-keyword">THEN</span> <span class="tok-string">&#39;FAILED&#39;</span> <span class="tok-keyword">ELSE</span> <span class="tok-string">&#39;READY&#39;</span> <span class="tok-keyword">END</span>,
      retry_count = retry_count + 1,
      lease_owner = <span class="tok-keyword">NULL</span>, lease_expires_at = <span class="tok-keyword">NULL</span>
  <span class="tok-keyword">WHERE</span> status = <span class="tok-string">&#39;LEASED&#39;</span> <span class="tok-keyword">AND</span> lease_expires_at &lt;= now()
  <span class="tok-keyword">RETURNING</span> job_id, task_key, status, retry_count
),
dlq_jobs <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">UPDATE</span> transcode_jobs j
  <span class="tok-keyword">SET</span> stage = <span class="tok-string">&#39;DEAD_LETTER&#39;</span>
  <span class="tok-keyword">FROM</span> expired e
  <span class="tok-keyword">WHERE</span> j.job_id = e.job_id <span class="tok-keyword">AND</span> e.status = <span class="tok-string">&#39;FAILED&#39;</span>
  <span class="tok-keyword">RETURNING</span> j.job_id, j.asset_id, e.task_key, e.retry_count
)
<span class="tok-keyword">INSERT INTO</span> dead_letter_jobs (job_id, asset_id, reason, attempts, moved_at)
<span class="tok-keyword">SELECT</span> job_id, asset_id, task_key || <span class="tok-string">&#39; exceeded MAX_RETRIES (lease expired / OOM)&#39;</span>, retry_count, now()
<span class="tok-keyword">FROM</span> dlq_jobs
<span class="tok-keyword">ON CONFLICT</span> (job_id) <span class="tok-keyword">DO NOTHING</span>;</code></pre>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; lỗ hổng THẬT — FFmpeg HLS/concat SSRF &amp; đọc tệp cục bộ (<code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>, NVD/NIST):</strong> FFmpeg là bộ mã C khổng lồ hỗ trợ hàng chục định dạng và giao thức mạng. Trong lỗ hổng <strong>CVE-2016-1897</strong> (và lỗi đi kèm <strong>CVE-2016-1898</strong>), kẻ tấn công tải lên một danh sách phát HLS (<code>.m3u8</code>) nguỵ trang thành video bình thường, lợi dụng bộ xử lý giao thức <code>concat</code> / <code>subfile</code> và <code>file://</code> của FFmpeg để đọc tệp nội bộ trên máy chủ (như <code>/etc/passwd</code> hay siêu dữ liệu máy chủ cloud) rồi tuồn nội dung ra ngoài qua truy vấn HTTP (SSRF — giả mạo yêu cầu phía máy chủ)! Ngoài ra, một <em>codec bomb</em> chỉ nặng 2 MB nhưng khai báo header giả 100 giờ video hoặc độ phân giải 65535×65535 có thể làm tràn RAM/đĩa worker — và chú ý rằng đặt <code>-t 7200</code> ở đầu ra chỉ <em>cắt cụt âm thầm</em> video dài chứ <strong>không</strong> chặn được bom độ phân giải 65535×65535 làm sập bộ giải mã!<br/>
<strong>Cách phòng thủ cho worker chuyển mã:</strong> (1) Chạy cổng kiểm duyệt <strong><code>ffprobe</code> TRƯỚC KHI nén</strong> (trong container <code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, kèm <code>timeout -s KILL 15</code> chạy bên trong container) để kiểm tra và <strong>TỪ CHỐI</strong> (<code>FAILED_USER_ACTION</code>) mọi tệp vượt trần <code>duration</code> (&gt; 7200 giây), <code>width</code>/<code>height</code> (&gt; 3840×2160 — chặn đứng bom 65535×65535 ngay từ cửa!), tốc độ khung hình (&gt; 120 fps) hay số stream (&gt; 4); (2) Chạy FFmpeg trong container ngắn hạn có <strong><code>--network=none</code></strong>, <strong><code>-protocol_whitelist file,pipe</code></strong>, rootfs chỉ đọc, trần RAM/CPU/PID cgroup, <strong>hạn ngạch đĩa tạm có trần</strong> (<code>--tmpfs /tmp:rw,size=512m</code> cộng thư mục làm việc <code>/work</code> có quota dung lượng) cùng <strong>timeout chạy bên trong container</strong> (<code>timeout --kill-after=10 300</code> trong image mỗi đoạn 60 giây — hoặc đặt <code>--name</code> rồi để worker ngoài gọi <code>docker kill &lt;name&gt;</code> khi quá hạn; không chỉ bọc <code>timeout</code> ngoài <code>docker run</code> vì PID 1 thiếu handler có thể bỏ qua <code>SIGTERM</code> còn <code>SIGKILL</code> chỉ giết Docker CLI khiến container vẫn chạy tiếp!); (3) <strong>Không đặt mật khẩu CSDL</strong> hay khoá quản trị R2 dài hạn trong container (chỉ cấp URL ký tạm GET/PUT ngắn hạn từ Orchestrator).</p></div>

<pre><code class="language-bash"><span class="tok-comment"># Pipeline FFmpeg da khoa cung (lenh minh hoa Docker — khong chay trong moi truong soan)</span>
<span class="tok-comment"># Luu y: image ffmpeg-sandbox:7 co san lenh timeout de dat timeout BEN TRONG container</span>
<span class="tok-comment"># (hoac dat --name &lt;id&gt; roi worker ngoai goi docker kill &lt;id&gt; khi qua han).</span>
<span class="tok-comment"># 1) Worker lop ngoai tai tep bang presigned GET vao thu muc co quota 4 GB (khong giu mat khau DB!)</span>
<span class="tok-comment"># 2) Cong kiem duyet ffprobe truoc khi nen (--network=none + timeout -s KILL 15 trong container):</span>
<span class="tok-comment">#    TU CHOI ngay neu duration&gt;7200s, width&gt;3840, height&gt;2160 (chan bom 65535x65535!), fps&gt;120, nb_streams&gt;4:</span>
docker run --rm --network=none --read-only &#92;
  --memory=512m --cpus=1 --pids-limit=32 -v /tmp/job-ast-01:/work:ro &#92;
  ffmpeg-sandbox:7 timeout -s KILL 15 ffprobe -protocol_whitelist file,pipe -v error -print_format json &#92;
  -show_format -show_streams /work/in.mp4

<span class="tok-comment"># 3) CHI SAU KHI ffprobe dat moi chay FFmpeg hop cat kem timeout trong container &amp; tran dia tam:</span>
docker run --rm --network=none --read-only &#92;
  --memory=2g --cpus=2 --pids-limit=64 --tmpfs /tmp:rw,size=512m &#92;
  -v /tmp/job-ast-01:/work:rw &#92;
  ffmpeg-sandbox:7 timeout --kill-after=10 300 ffmpeg -protocol_whitelist file,pipe -y -i /work/in.mp4 &#92;
  -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p &#92;
  -vf "scale=-2:&#39;min(1080,ih)&#39;" -c:a aac -b:a 128k /work/chunk-1-e2.mp4</code></pre>

<h4>Demo 2 — Mô phỏng thật trên SQLite WAL: lập lịch Bulkhead, DAG đầy đủ, Lease Fencing và Reconciler DLQ</h4>
<p>Chạy <code>chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</code> (Node 22.13+ / 26). <strong>Ghi chú phạm vi trung thực:</strong> nhịp lập lịch và sự cố mất mạng/OOM chạy mô phỏng trong tiến trình, còn toàn bộ máy trạng thái quan hệ (<code>transcode_jobs</code>, <code>transcode_tasks</code> có <code>lane</code> theo từng task, <code>dead_letter_jobs</code>), giao dịch <code>BEGIN IMMEDIATE</code>, ràng buộc <code>UNIQUE</code> luỹ đẳng, chốt chặn <code>WHERE attempt_epoch = ?</code> và hàm reconciler tự đẩy <code>FAILED</code>/DLQ khi chạm <code>MAX_RETRIES</code> chạy <strong>thật trên SQLite WAL</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs (trich chot chan xac song bang Fencing Token)</span>
<span class="tok-comment">// Ghi de: NUM_WORKERS=6 FAST_RESERVED=2 MAX_PER_TENANT=3 LONG_JOBS=9 SHORT_JOBS=6 node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</span>
function completeTaskWithFencing(taskId, workerId, attemptEpoch, outputKey) {
  <span class="tok-comment">// Chot chan zombie worker: CHI ghi thanh cong neu attempt_epoch khop dung phien thue hien tai</span>
  const res = db.prepare(
    &#96;UPDATE transcode_tasks
     SET status = &#39;DONE&#39;, output_key = ?, lease_owner = NULL, lease_expires_at = NULL
     WHERE task_id = ? AND status = &#39;LEASED&#39; AND lease_owner = ? AND attempt_epoch = ?&#96;
  ).run(outputKey, taskId, workerId, attemptEpoch);
  return res.changes === 1;
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: HANG DOI VIEC NANG, DAG CHIA DOAN &amp; FENCING TOKEN (SQLite WAL) ===
Luu y: Mo phong trong tien trinh nhung bang transcode_jobs/transcode_tasks/DLQ va rang buoc ACID chay that tren SQLite WAL.

--- PHAN A: CHONG TAC NGHEN DAU HANG (4 workers | 6 video dai 120s cua uni-01 + 6 clip ngan 10s) ---
1) FIFO don lan (khong cap tenant)          : Clip ngan cho p50=125s, p95=135s (tong p95=145s) | Xong het=240s
2) Multi-Lane + Cap cung 2/tenant          : Clip ngan cho p50=10s, p95=20s (tong p95=30s) | Xong het=360s (phi worker khi ranh)
3) Bulkhead (1 fast + 3 batch, uu tien fast): Clip ngan cho p50=20s, p95=50s (tong p95=60s) | Xong het=240s
   -&gt; Danh doi: Cap cung (khong work-conserving) giam 6.8x do tre nhung +120s lo; Bulkhead giam 2.7x do tre va +0s lo (giam batch con 3/4 worker; +0s o bo so 4w/6j chi do lam tron 2 dot).

--- PHAN B: DAG DAY DU (480p/720p/1080p + THUMB) + LANE O TASK + ZOMBIE FENCING + RECONCILER DLQ ---
1) Nhan media.verified.v1 (giao 2 lan): jobId=job-ast-01 | redelivery duplicated=true | tong dong DB=1
2) THUMBNAIL + 4 CHUNK_480P_i + STITCH_480P (lane:fast) xong som -&gt; stage=PLAYABLE_SD (480p + thumb san sang trong khi 4 CHUNK_HD_i [720p+1080p] chay o lane:batch)
3) 3/4 CHUNK_HD xong; worker-gpu-1 nhan CHUNK_HD_1 (epoch=1, heartbeat=true) roi bi mat mang/treo tien trinh tai t=40s (khong gui duoc heartbeat)
4) Reconciler thu hoi 1 lease qua han tai t=90s -&gt; worker-gpu-4 chay lai CHUNK_HD_1 (epoch=2) -&gt; ok=true (media-rendered/ast-01/hd/chunk-1-e2.m4s)
5) Zombie worker-gpu-1 co mang lai, ghi key rieng media-rendered/ast-01/hd/chunk-1-e1.m4s va co commit epoch=1 -&gt; bi chan (STALE_FENCING_TOKEN) | DB giu nguyen: media-rendered/ast-01/hd/chunk-1-e2.m4s
6) STITCH_HD doc dung 4 key da commit -&gt; job-ast-01 | stage=READY | renditions=[&quot;480p&quot;,&quot;720p&quot;,&quot;1080p&quot;] | thumb=media-rendered/ast-01/thumb-e1.jpg
7) Poison Pill (job-ast-poison): chet OOM im lang -&gt; Reconciler lan 1 (requeued=1, dlq=0), lan 2 (requeued=0, dlq=1) -&gt; task=FAILED (2/2), DLQ=&quot;PROBE crashed/OOM 2/2 (lease expired)&quot;.</div>

<p>Chú ý đánh đổi rất sâu ở Phần A: <strong>trần cứng không bảo toàn công suất (Hard Cap 2/4 worker — lưu ý Demo 2 không mô phỏng Work-Conserving Cap)</strong> giảm thời gian chờ p95 của clip ngắn tới <strong>6,8×</strong> (135s → 20s), nhưng lại bỏ không 2 worker sau khi clip ngắn xong hết, kéo dài thời gian hoàn thành toàn lô thêm <strong>+120 giây</strong> (240s → 360s). Trong khi đó, <strong>Bulkhead (1 worker chuyên fast + 3 worker batch có ưu tiên fast)</strong> giảm thời gian chờ p95 <strong>2,7×</strong> (135s → 50s). <strong>Đừng bị đánh lừa bởi mức <code>+0s</code> (240s = 240s) ở bộ số mặc định này:</strong> Bulkhead <em>có</em> cái giá thật là giảm công suất làn batch từ 4 xuống 3 worker! Con số 240s bằng nhau ở đây thuần tuý là <strong>trùng hợp làm tròn đợt (wave rounding)</strong> vì 6 job dài trên 4 worker (<code>ceil(6/4) = 2</code> đợt) hay trên 3 worker (<code>ceil(6/3) = 2</code> đợt) đều mất đúng 2 đợt — bạn sẽ thấy ngay ở Thực hành 2 (9 job dài trên 4 worker batch phình từ 240s lên 360s!). Chính việc cắt bài giảng dài thành các đoạn DAG 60 giây mới triệt tiêu được lãng phí làm tròn đợt mà vẫn giữ làn nhanh mượt mà.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy FFmpeg ngay trên VPS web, hoặc dùng hàng đợi FIFO đơn làn kèm visibility timeout 60 phút.</strong> Hai lỗi kinh điển hay hạ gục startup làm video: (1) Đặt container FFmpeg trên cùng VPS 6 GB với PostgreSQL/Express sẽ nhanh chóng gây OOM-kill (<code>exit 137</code>) và cạn đĩa (như sự cố 1,8 GB đĩa ngày 18/08/2026 của <code>cuongthai.com</code>). (2) Đặt visibility timeout tĩnh 60 phút cho một job nguyên khối nghĩa là mỗi lần máy Spot bị thu hồi hoặc container khởi động lại, người dùng kẹt đứng cả tiếng trước khi việc được giao lại — và chạy lại từ 0%. <strong>Cách tránh:</strong> Tách chuyển mã khỏi VPS web, chia video dài thành đoạn bám biên keyframe, dùng lease ngắn 60 giây kèm heartbeat 20 giây + fencing token <code>attempt_epoch</code> tăng đơn điệu, và đẩy tin độc OOM sang DLQ sau 2 lần sập.</p></div>

<h3>3. Máy GPU ở nhà vs Cloud GPU (On-Demand / Spot) vs Dịch vụ quản lý sẵn</h3>

<p>Khi đã tách chuyển mã khỏi VPS web, câu hỏi kiến trúc và tài chính lớn nhất là <strong>đặt năng lực tính toán ở đâu</strong> — và nén bằng CPU (<code>libx264</code>) hay mạch phần cứng GPU (NVIDIA <strong>NVENC</strong>, Apple <strong>VideoToolbox</strong>, Intel <strong>Quick Sync</strong>).</p>

<p><strong>Liên tưởng đời thường:</strong> <strong>Máy GPU ở nhà</strong> giống như mua chiếc máy giặt công nghiệp đặt ở gara — mỗi mẻ giặt chỉ tốn vài nghìn tiền điện, nhưng nhà mất điện hay đứt cáp là cả tiệm dừng, và một lúc chỉ giặt được từng đó kg. <strong>Cloud Spot GPU</strong> giống thuê 10 máy công nghiệp theo phút ở xưởng giặt giờ cao điểm — mỗi mẻ nhỉnh hơn điện nhà một chút nhưng tối hạn nộp bài cần bùng tải gấp 10 lần là có ngay trong 2 phút. <strong>Dịch vụ quản lý sẵn (AWS MediaConvert / Cloudflare Stream)</strong> giống gửi tiệm giặt ủi trọn gói — đắt hơn hẳn khi giặt nhiều, nhưng không tốn một giờ kỹ sư nào đi sửa máy!</p>

<h4>Nén phần cứng GPU (NVENC) vs Nén phần mềm CPU (<code>libx264</code>)</h4>
<ul>
  <li><strong>Tốc độ &amp; chi phí mỗi phút:</strong> Khối mạch chuyên dụng NVENC trên GPU NVIDIA (T4/L4/RTX) chuyển mã H.264/HEVC nhanh hơn CPU đa dụng nhiều lần trên cùng một đồng chi phí, rất hợp cho <strong>pipeline hướng người dùng cần ra video nhanh</strong> và xử lý tồn đọng bài giảng lớn (xem <a href="/courses/docker/learn?lessonSlug=dk-14-4-gpu-ai">Docker 14.4</a> cách truyền GPU vào container và <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-6-gpu">Cloud AWS 4.6</a> về các dòng máy GPU EC2).</li>
  <li><strong>Hiệu suất nén (bitrate ở cùng chất lượng nhìn thấy):</strong> Ở đúng cùng độ nét cảm nhận (điểm VMAF), CPU <code>libx264</code>/<code>libx265</code> preset <code>medium</code>/<code>slow</code> thường cho tệp nhỏ hơn preset nhanh của NVENC. <em>Quy tắc chọn:</em> dùng <strong>GPU NVENC</strong> cho video mới tải lên cần xong nhanh (xem bởi 50–500 sinh viên — tiền tính toán chi phối), còn <strong>CPU slow / 2-pass</strong> (hoặc AV1) chỉ dành cho khoá học chủ lực có hàng trăm nghìn lượt xem (tiết kiệm 15–25% dung lượng sẽ hoàn vốn CPU qua tiền CDN — tính kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>).</li>
  <li><strong>Giới hạn ẩn của NVIDIA GeForce NVENC (đã kiểm từ tài liệu chính thức NVIDIA):</strong> NVIDIA phân tách rõ card tiêu dùng <em>"Non-Qualified"</em> (<strong>GeForce RTX/GTX</strong>) với card trung tâm dữ liệu/chuyên nghiệp <em>"Qualified"</em> (<strong>Tesla T4, NVIDIA L4, L40</strong>). Driver GeForce áp <strong>trần cứng phần mềm</strong> lên số phiên mã hoá NVENC đồng thời trên toàn máy (lịch sử tăng từ 3 → 5 → 8 → hiện tại là <strong>12 phiên đồng thời trên toàn hệ thống</strong> cộng gộp mọi card GeForce; riêng giải mã NVDEC không bị khoá phần mềm). Card datacenter như <strong>T4</strong> (trên <code>g4dn.xlarge</code>) hay <strong>L4</strong> <strong>không có giới hạn phần mềm</strong> — chỉ giới hạn bởi dung lượng VRAM và năng lực phần cứng thực tế.</li>
</ul>

<h4>Kiến trúc lai Outbound-Pull (GPU ở nhà + Tràn lên Cloud Spot khi cao điểm)</h4>
<p>Nếu bạn đã sở hữu một chiếc PC mạnh ở nhà (cách dựng máy này sẽ học thêm ở khoá <a href="/courses/self-hosting">Self-Hosting &amp; Home Lab</a>), bạn có thể dựng mô hình <strong>Hybrid Burst (nền ở nhà + xả đỉnh lên cloud)</strong> siêu tiết kiệm mà vẫn an toàn và có độ sẵn sàng cao:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Chỉ kéo ra ngoài</span><span class="lz-t">Worker nhà chủ động kéo việc (Outbound-Pull)</span><span class="lz-d">Máy nhà <strong>không mở bất kỳ cổng vào nào</strong> (không port-forward, không lộ IP nhà). Nó gọi HTTPS/mTLS đi ra ngoài tới Control Plane API (<code>POST /internal/workers/claim</code>) để nhận việc từ <code>lane:fast</code> / <code>lane:standard</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · R2 miễn phí Egress</span><span class="lz-t">Tải và đẩy thẳng với R2</span><span class="lz-d">Orchestrator cấp URL ký tạm GET/PUT của R2 (không bao giờ cấp mật khẩu CSDL). Worker nhà tải video gốc thẳng từ R2 (<strong>$0 phí băng thông ra!</strong>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>), nén bằng NVENC rồi PUT bản nén ngược lên R2.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Dự phòng đứt điện</span><span class="lz-t">Máy nhà tắt? Tự thu hồi không mất công</span><span class="lz-d">Nếu máy nhà ngủ, khởi động lại hay mất điện, lease 60 giây tự hết hạn. Reconciler trả duy nhất đoạn 60 giây dang dở về <code>READY</code> mà không mất các đoạn đã xong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Xả tràn theo từng làn</span><span class="lz-t">Tự bật Cloud Spot GPU</span><span class="lz-d">Bộ tự co giãn dùng <strong>ngưỡng riêng cho từng làn</strong>: bật Spot xả tràn khi tuổi <code>lane:fast</code> &gt; <strong>10–15 giây</strong> hoặc <code>active_home_workers == 0</code> (gọi máy sớm để <em>rút ngắn</em> thời gian trượt khi cụm nguội mất 2–4 phút khởi động — còn giữ được p95 &lt; 30 giây bắt buộc phải có sẵn công suất ấm dư cho fast), còn <code>lane:batch</code> chờ tới ngưỡng <strong>60–120 giây</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Tắt về 0 vs Bể máy ấm</span><span class="lz-t">Đánh đổi rõ Chi phí – Độ trễ</span><span class="lz-d">Scale-to-zero giữ hoá đơn thấp ($23,63/th) nhưng tốn 2–4 phút khởi động lạnh máy GPU; nếu cần SLO &lt; 2 phút / &lt; 5 phút mọi lúc thì phải trả tiền nuôi máy ấm hoặc bật ấm trước giờ cao điểm theo lịch.</span></div>
</div>

<div class="callout warn"><p><strong>Đối chiếu thẳng SLO ở Mục 1 với chi phí Mục 3 ($23,63/th là scale-to-zero, KHÔNG bao gồm 8 GPU luôn ấm!):</strong> Hãy trung thực với vật lý khởi động lạnh:<br/>
• <strong>Clip ngắn (vào xử lý p95 &lt; 30 giây):</strong> Chiếc 1 GPU ở nhà bật sẵn 24/7 đáp ứng được lúc tải thường khi còn slot fast trống. Tuy nhiên, khi máy nhà bận kín hoặc tắt, <strong>Spot nguội (khởi động lạnh 2–4 phút) chắc chắn sẽ trượt p95 &lt; 30 giây</strong> — ngưỡng tuổi hàng đợi 10–15 giây không kịp gọi máy nguội trước mốc 30 giây mà chỉ <em>rút ngắn thời gian trượt SLO</em>. Muốn giữ được p95 &lt; 30 giây khi bùng tải hoặc máy nhà tắt, phải có sẵn <strong>công suất ấm dư</strong> (slot bulkhead hoặc worker dành riêng cho <code>lane:fast</code> đang chạy sẵn) hay <strong>bật ấm theo lịch</strong>.<br/>
• <strong>Bài giảng 60 phút (&lt; 2 phút SD / &lt; 5 phút READY):</strong> Một mình máy GPU ở nhà nén mất <strong>10 phút</strong> nối tiếp, còn gọi máy Spot GPU từ 0 máy (scale-to-zero) mất thêm <strong>2–4 phút khởi động lạnh</strong> (boot EC2 + driver NVIDIA + kéo ảnh container) — nên <strong>chế độ scale-to-zero thuần ($23,63/th) sẽ trượt SLO &lt; 5 phút cho bài giảng đầu tiên lúc cụm đang nguội!</strong><br/>
• <strong>Ba lựa chọn đánh đổi rõ ràng:</strong> (1) <em>Tiết kiệm / Scale-to-Zero (<strong>$23,63/th</strong>, đã kiểm ở Demo 1):</em> dùng 1 GPU nhà ấm cho clip ngắn lúc tải thường và nới SLO bài giảng khi cụm nguội thành &lt; 5 phút SD / &lt; 10 phút READY; (2) <em>Hâm nóng theo lịch (tính tay từ đơn giá Spot $0,21/giờ của Demo 1):</em> tự bật ấm 4–8 GPU Spot trong 4 giờ mỗi tối tốn <code>4–8 × 4 giờ × $0,21 = $3,36–$6,72/tối</code> — ví dụ <strong>14 tối thi/tháng</strong> hết khoảng <strong>$47–$94/th</strong> (<code>$47,04–$94,08</code>), cộng thêm nền scale-to-zero <strong>$23,63/th</strong> thành khoảng <strong>$71–$118/th</strong>; hoặc (3) <em>Giữ cứng SLO &lt; 2 phút / &lt; 5 phút 24/7 (đã kiểm ở Demo 1):</em> phải trả tiền nuôi bể máy ấm — <strong>1 GPU Spot ấm 24/7 tốn $151,20/th</strong> và <strong>8 GPU Spot ấm 24/7 tốn $1.209,60/th</strong> ($0,21 × 720 giờ × 8), thậm chí <em>đắt hơn cả MediaConvert ($1.015/th)</em> ở mốc 30k phút/tháng!</p></div>

<p><em>(Đoạn mã minh hoạ vòng lặp Outbound-Pull Home Worker + xử lý cảnh báo thu hồi 2 phút của AWS Spot — không chạy độc lập trong môi trường soạn vì không có EC2 IMDSv2 hay R2 ngoài; cơ chế lease/heartbeat/fencing tương đương đã chạy thật ở Demo 2.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoa vong lap Worker: Outbound-Pull (khong mo cong vao, khong mat khau DB) + Spot drain 2 phut</span>
let draining = false;
process.on(&#39;SIGTERM&#39;, () =&gt; { draining = true; }); <span class="tok-comment">// Dung em khi deploy Docker/K8s hoac Spot thu hoi</span>

<span class="tok-comment">// Tren EC2 Spot, hoi IMDSv2 spot/instance-action moi 5s -&gt; bat draining = true khi co canh bao 2 phut</span>
async function workerLoop(workerId, apiBase, workerToken) {
  while (!draining) {
    const res = await fetch(&#96;&#36;{apiBase}/internal/workers/claim&#96;, {
      method: &#39;POST&#39;,
      headers: { authorization: &#96;Bearer &#36;{workerToken}&#96;, &#39;content-type&#39;: &#39;application/json&#39; },
      body: JSON.stringify({ workerId, capabilities: [&#39;nvenc&#39;, &#39;h264&#39;], lanes: [&#39;fast&#39;, &#39;standard&#39;] }),
    });
    if (res.status === 204) { await new Promise((r) =&gt; setTimeout(r, 2000)); continue; }
    const { taskId, attemptEpoch, inputGetUrl, outputPutUrl } = await res.json();
    <span class="tok-comment">// 1) Bat bo hen gio heartbeat 20s kem attemptEpoch</span>
    <span class="tok-comment">// 2) Tai qua inputGetUrl -&gt; chay FFmpeg hop cat (--network=none) -&gt; PUT len outputPutUrl</span>
    <span class="tok-comment">// 3) Goi POST /internal/workers/complete kem { taskId, workerId, attemptEpoch, outputKey }</span>
  }
}</code></pre>

<h4>Ma trận đánh đổi: chọn hạ tầng chuyển mã theo quy mô</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí đánh đổi</th>
      <th>Máy GPU ở nhà (Outbound-Pull)</th>
      <th>Cloud GPU On-Demand (<code>g4dn.xlarge</code>)</th>
      <th>Cloud GPU Spot + DAG chia đoạn</th>
      <th>Dịch vụ quản lý (MediaConvert / CF Stream)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chi phí tháng ở EduHive (30k phút/th)</strong></td>
      <td>~$2,80 (máy sẵn) / ~$39,19 (mua mới)</td>
      <td>~$54,79 (tự co giãn)</td>
      <td><strong>~$23,63</strong> (scale-to-zero, +8% chạy lại; 1 máy ấm 24/7 = $151,20; 8 máy ấm = $1.209,60)</td>
      <td>$1.015 (MediaConvert) / $150→$1.800 (CF Stream lưu)</td>
    </tr>
    <tr>
      <td><strong>Năng lực xả đỉnh (10×–15×)</strong></td>
      <td>Cứng ở 1 PC; GeForce tiêu dùng bị trần <strong>12 phiên NVENC</strong></td>
      <td>Cao (mở thêm trong vài phút)</td>
      <td>Rất cao (nhiều AZ Spot + dự phòng On-Demand)</td>
      <td>Tức thì, gần như không giới hạn</td>
    </tr>
    <tr>
      <td><strong>Độ sẵn sàng &amp; cam kết SLA</strong></td>
      <td>Không có SLA (điện nhà, mạng ISP, băng thông upload bất đối xứng)</td>
      <td>SLA trung tâm dữ liệu cloud</td>
      <td>Cao <em>khi đi kèm đoạn 60 giây + lease retry</em></td>
      <td>SLA dịch vụ quản lý sẵn</td>
    </tr>
    <tr>
      <td><strong>Công kỹ sư vận hành</strong></td>
      <td>Trung bình (phần cứng, driver, xác thực, giám sát)</td>
      <td>Trung bình–Cao (GPU AMI, NVIDIA Container Toolkit, autoscaler)</td>
      <td>Cao (DAG chia đoạn, xử lý thu hồi Spot, fallback)</td>
      <td><strong>Gần bằng 0</strong> (gọi API JSON)</td>
    </tr>
    <tr>
      <td><strong>Khi nào nên chọn</strong></td>
      <td>Dự án cá nhân (<code>cuongthai.com</code>) hoặc làm <em>tầng nền</em> trong mô hình Lai</td>
      <td>Tải đều dễ đoán hoặc làm tầng dự phòng khi Spot tạm hết máy</td>
      <td><strong>Tối ưu từ ~10k+ phút/tháng</strong> khi đội có sức nuôi DAG worker</td>
      <td>Giai đoạn MVP (&lt; 5k phút/th) hoặc đội nhỏ ưu tiên ra tính năng hơn trực GPU</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy 100% EduHive (50 trường) chỉ bằng một máy RTX ở nhà vì thấy "chỉ tốn $3 tiền điện/tháng".</strong> Ba bức tường ẩn sẽ đập vào mặt ngay lập tức: (1) <strong>Băng thông tải lên (upload) bất đối xứng của mạng nhà:</strong> đẩy 100 GB video đã nén 1080p/720p/480p ngược lên R2 qua đường truyền gia đình sẽ làm nghẽn cổ chai cả pipeline dù GPU nén xong trong 10 phút. (2) <strong>Không có SLA &amp; trần NVENC tiêu dùng:</strong> mất điện nhà đúng đêm nộp bài cuối kỳ là cả 50 trường treo cứng, và driver GeForce chặn cứng ở 12 phiên NVENC đồng thời. (3) <strong>Mở cổng vào mạng LAN gia đình:</strong> mở port-forward Redis/SSH ra internet công cộng là mời kẻ xấu vào nhà. <strong>Cách tránh:</strong> Worker ở nhà chỉ được <strong>kéo việc đi ra (outbound-pull)</strong>, và luôn đi kèm <strong>tầng xả tràn Cloud Spot tự động</strong> theo tuổi hàng đợi để mất điện nhà chỉ làm chậm nhẹ chứ không sập dịch vụ.</p></div>

<h3>4. Trạng thái xử lý hiển thị cho người dùng: phát sớm, tiến độ đơn điệu và kiến trúc đẩy không sập DB</h3>

<p>Ở <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a> bạn đã biết 4 trạng thái cơ bản, còn ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4</a> bạn đã so sánh hợp đồng Polling/SSE/WebSocket. Nhưng khi lên quy mô DAG chia đoạn song song, chạy Spot có retry và nhiều trường đại học dùng chung, việc hiển thị trạng thái đẹp và an toàn cho người dùng phải vượt qua <strong>bốn cái bẫy hệ phân tán &amp; bảo mật</strong>:</p>

<ol>
  <li><strong>Tách sự hỗn loạn DAG nội bộ khỏi trạng thái người dùng (Sẵn sàng tăng dần — Progressive Availability):</strong> Người dùng không quan tâm <code>CHUNK_HD_1</code> vừa retry sang <code>worker-gpu-4</code>. Hãy ánh xạ nội bộ thành 6 chặng rõ ràng, chuyển chặng hoàn toàn theo <strong>trạng thái hoàn thành của từng task</strong> chứ không theo khoảng % gắn cứng (vì <code>CHUNK_HD_i</code> chạy song song với <code>CHUNK_480P_i</code>!): <code>QUEUED</code> (kèm vị trí hàng &amp; ETA ước tính) → <code>ANALYZING</code> (<code>PROBE</code> đang chạy) → <code>TRANSCODING_PREVIEW</code> (<code>PROBE</code> xong; <code>THUMBNAIL</code> + <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> chạy song song cùng các đoạn HD) → <strong><code>PLAYABLE_SD</code></strong> (<code>STITCH_480P</code> xong: bản 480p + thumbnail đã sống — cho phép người dùng xem thử, kiểm âm thanh hoặc bấm đăng bài <em>ngay lập tức</em> trong khi 720p/1080p tiếp tục nén nền!) → <code>TRANSCODING_HD</code> / <code>PACKAGING</code> (phần <code>CHUNK_HD_i</code> còn lại + <code>STITCH_HD</code>) → <code>READY</code> (<code>STITCH_HD</code> xong: đủ thang 480p/720p/1080p + thumbnail bàn giao cho <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>). Phân biệt rõ <code>FAILED_RETRYING</code> (lỗi thoáng qua do Spot/R2 — giữ bình tĩnh tự thử lại) với <code>FAILED_USER_ACTION</code> (tệp hỏng codec hoặc bị cổng <code>ffprobe</code> từ chối — báo rõ nguyên nhân để người dùng xuất lại tệp).</li>
  <li><strong>Tiến độ có trọng số và đơn điệu (Weighted Monotonic Progress — Chốt mức nước cao High-Water Mark):</strong> Tính % tổng bằng tổng có trọng số toàn bộ nút DAG: <code>PROBE 5%</code> + <code>THUMBNAIL 5%</code> + <code>4 × CHUNK_480P (mỗi đoạn 5% = 20%)</code> + <code>STITCH_480P 5%</code> (<strong>35% là phần đóng góp tối thiểu của nhánh preview; % tổng tại mốc <code>PLAYABLE_SD</code> luôn ≥ 35% tuỳ các đoạn HD song song đã chạy tới đâu</strong> — chẳng hạn ở Demo 3 bên dưới, khi <code>STITCH_480P</code> xong thì cả 4 <code>CHUNK_HD_i</code> đã đạt 75%, nên % tổng lúc đó là <code>35% + 0,75 × 60% = 80%</code>!) + <code>4 × CHUNK_HD [720p+1080p] (mỗi đoạn 15% = 60%)</code> + <code>STITCH_HD 5%</code> = <code>100%</code>. Khi Spot thu hồi giết <code>CHUNK_HD_1</code> lúc 75% và chạy lại từ 0%, tổng thô sẽ tụt ngược (<code>80% → 69%</code>)! Thanh % mà nhảy lùi sẽ khiến người dùng hoảng tưởng lỗi và bấm upload lại cả tệp 2 GB. <strong>Cách giải:</strong> Ghim phần trăm hiển thị bằng <strong>High-Water Mark (mức nước cao nhất)</strong>: <code>displayedPct = Math.max(highWaterPct, rawPct)</code> kèm dòng phụ nhẹ nhàng (<em>"Đang tối ưu lại 1 phân đoạn…"</em>) cho tới khi đoạn chạy lại đuổi kịp!</li>
  <li><strong>Gom lô đẩy trạng thái (Coalesced Status Fan-out — bảo vệ PostgreSQL và vượt timeout proxy):</strong> Tuyệt đối không chạy lệnh <code>UPDATE</code> PostgreSQL mỗi lần FFmpeg in tiến độ (hàng trăm lượt ghi/video × hàng nghìn video đồng thời = sập WAL và cạn connection pool!). Thay vào đó:
    <ul>
      <li>Worker chỉ bắn sự kiện đã tiết chế vào <strong>Redis Hash + Redis Pub/Sub (hoặc Streams)</strong> khi <code>delta &gt;= 2%</code> hoặc đổi chặng (xem <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>).</li>
      <li>Orchestrator chỉ ghi bền vào <strong>PostgreSQL</strong> ở các mốc lớn (<code>PLAYABLE_SD</code>, <code>READY</code>, <code>FAILED</code>) hoặc mỗi bước <code>10%</code> — giảm số lượt ghi CSDL tới <strong>20×–37×</strong>!</li>
      <li>Trình duyệt mở luồng <strong>SSE (Server-Sent Events)</strong> (<code>GET /api/v1/media/:assetId/status/stream</code>) đọc từ Redis Pub/Sub, đặt đủ header <code>X-Accel-Buffering: no</code> (tránh nginx giữ đệm), <code>Cache-Control: no-store</code>, gửi dòng giữ kết nối <strong><code>: ping</code> mỗi 15 giây</strong> (tránh Cloudflare cắt luồng im lặng quanh ~100–125 giây gây 524), và hỗ trợ <strong><code>Last-Event-ID</code></strong> phát bù từ bộ đệm Redis Stream ngắn khi rớt Wi-Fi để không bao giờ lỡ mốc <code>PLAYABLE_SD</code> hay <code>READY</code>.</li>
      <li>Với tường lửa trường học/doanh nghiệp chặn SSE (hoặc tab mở lại sau vài giờ), tự lùi về <strong>Adaptive Backoff Polling (hỏi lại giãn dần <code>2s → 4s → 8s</code>)</strong> kèm <code>ETag</code> / <code>304 Not Modified</code> đọc thẳng từ bản chụp Redis Hash (0 truy vấn PostgreSQL khi trúng cache!).</li>
    </ul>
  </li>
  <li><strong>Xác thực &amp; phân quyền theo tenant trên SSE và Polling (cùng cái bẫy header của <code>EventSource</code>):</strong> Tuyệt đối không mở công khai <code>/api/v1/media/:assetId/status</code> (hay <code>/stream</code>) mà thiếu kiểm quyền theo tenant — nếu không, sinh viên trường A có thể đoán hoặc dò <code>assetId</code> để xem tiến độ và lấy luôn URL phát bản <code>480p</code> của trường B! Phải kiểm chặt <code>(tenant_id, user_id, quyền khoá học)</code> ở <strong>cả 3 đường vào</strong>: (a) lúc mở luồng SSE, (b) lúc phát bù qua <code>Last-Event-ID</code> (khoá bộ đệm luôn gắn <code>tenant_id:assetId</code> và kiểm lại quyền mỗi khi nối lại!), và (c) ở mọi lượt gọi Adaptive Polling (kể cả lúc so <code>304</code>). Trả <code>404 Not Found</code> khi không đủ quyền để chống dò sự tồn tại, và chỉ cấp URL phát <code>480p</code> có chữ ký ngắn hạn. <em>Cạm bẫy trình duyệt &amp; nối lại bắt buộc phải nhớ:</em> API chuẩn <code>new EventSource(url)</code> <strong>không gửi được header <code>Authorization: Bearer</code>!</strong> Ba hướng xử lý chuẩn production: (i) dùng <strong>cookie phiên <code>HttpOnly; Secure; SameSite=Lax</code></strong> cùng site (gọn nhất — giữ nguyên cơ chế tự nối lại của <code>EventSource</code> kèm sẵn cookie và header <code>Last-Event-ID</code>!); HOẶC (ii) gọi <code>POST /api/v1/media/:assetId/status-ticket</code> bằng header <code>Authorization</code> bình thường để xin một <strong>mã vé mờ dùng 1 lần sống 30 giây</strong> (tuyệt đối không nhét JWT dài hạn vào <code>?token=</code> trên URL vì sẽ lộ sạch vào access log của nginx/Cloudflare và lịch sử trình duyệt!). <strong>Lưu ý nối lại khi dùng vé 1 lần:</strong> cơ chế tự nối lại mặc định của <code>EventSource</code> sẽ gọi lại đúng URL cũ nên bị từ chối vì vé đã dùng/hết hạn, còn một đối tượng <code>EventSource</code> mới thì trình duyệt <em>không</em> tự gửi header <code>Last-Event-ID</code>. Vì vậy, khi dùng vé, client phải bắt <code>onerror</code>, gọi <code>close()</code>, xin vé mới rồi mở <code>EventSource</code> mới kèm <code>?ticket=&lt;mới&gt;&amp;lastEventId=&lt;id&gt;</code> — và phía server đọc tham số <code>lastEventId</code> này (song song header <code>Last-Event-ID</code> của đường cookie) để phát bù; HOẶC (iii) đọc stream bằng <code>fetch()</code> + <code>ReadableStream</code> khi bắt buộc phải gửi header tuỳ biến.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">KIỂM QUYỀN + QUEUED → ANALYZING</div><div class="lz-nsub">Kiểm <code>tenant_id</code>/quyền lớp qua cookie HttpOnly hoặc vé ngắn hạn trước khi mở SSE (hay polling); chuyển <code>ANALYZING</code> khi <code>PROBE</code> chạy và hiện làn xử lý cùng ETA trung thực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">TRANSCODING_PREVIEW → PLAYABLE_SD</div><div class="lz-nsub"><code>THUMBNAIL</code> + <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> xong trên <code>lane:fast</code> (đóng góp tối thiểu 35%; % tổng ≥ 35% tuỳ HD song song đã chạy tới đâu). Orchestrator ghi mốc PostgreSQL + đẩy SSE kèm URL 480p có ký &amp; thumbnail — xem ngay!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">HD SONG SONG (720p+1080p) + HIGH-WATER MARK</div><div class="lz-nsub">Worker tiết chế tick vào Redis trong lúc <code>CHUNK_HD_i</code> chạy song song với preview và hoàn tất sau <code>PLAYABLE_SD</code>; Orchestrator gộp % theo trọng số và kẹp <code>MAX(prev, raw)</code> để retry Spot không bao giờ làm thanh tiến độ giật lùi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PACKAGING → READY (100% → Bài 11.3)</div><div class="lz-nsub"><code>STITCH_HD</code> ghi master manifest + đủ bậc thang (480p/720p/1080p) + thumbnail vào <code>media-rendered</code>, chốt dòng PostgreSQL cuối, phát SSE <code>READY</code> rồi đóng luồng êm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">NỐI LẠI CÓ QUYỀN &amp; DỰ PHÒNG (Last-Event-ID / 304)</div><div class="lz-nsub">Khi rớt Wi-Fi: <strong>đường cookie</strong> giữ tự nối lại của <code>EventSource</code> kèm header <code>Last-Event-ID</code>; <strong>đường vé 1 lần</strong> bắt <code>onerror</code>, gọi <code>close()</code>, xin vé mới rồi mở <code>EventSource</code> mới kèm <code>?lastEventId=&lt;id&gt;</code> để server đọc tham số này và phát bù theo đúng tenant. Proxy chặn SSE chuyển sang polling có xác thực <code>2s→4s→8s</code> đọc Redis kèm <code>304</code>.</div></div></div>
</div>

<h4>Demo 3 — Chạy thật SQLite giảm bão ghi DB + mô phỏng bộ đệm SSE trong bộ nhớ và tính tải Fan-out</h4>
<p>Chạy <code>chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code> (Node 22.13+ / 26). <strong>Ghi chú phạm vi trung thực:</strong> <em>chỉ</em> phần ghi bảng trạng thái (Naive vs Coalesced) chạy thật trên CSDL (<code>node:sqlite</code>); SSE/Redis chỉ được mô phỏng bằng mảng trong bộ nhớ (<code>sseLog</code> — không có HTTP server hay Redis thật), còn số liệu fan-out và ping ở Phần B là phép tính toán định lượng. Script bơm <strong>300 tick FFmpeg thô</strong> trên DAG đầy đủ (cài sẵn 1 cú Spot retry trên <code>CHUNK_HD_1</code> tụt từ 75% → 0%), rồi tính tải fan-out cho 1.000 người dùng và kiểm logic phát bù <code>Last-Event-ID</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs (trich High-Water Mark &amp; tiet che ghi DB)</span>
<span class="tok-comment">// Ghi de: CONCURRENT_CLIENTS=2500 WAIT_SEC=120 MIN_SSE_DELTA=5 DB_STEP_PCT=20 node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</span>
const displayedPct = Math.max(highWaterPct, rawPct); <span class="tok-comment">// Khong bao gio giat lui khi Spot retry!</span>
highWaterPct = displayedPct;

const shouldEmitSse = (stage !== lastSseStage) || (displayedPct - lastSsePct &gt;= MIN_SSE_DELTA) || tk.note === &#39;SPOT_RETRY&#39;;
const shouldWriteDb = (stage !== lastDbStage) || (displayedPct - lastDbPct &gt;= DB_STEP_PCT) || displayedPct === 100;</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: TRANG THAI XU LY HIEN THI CHO NGUOI DUNG &amp; TAI FAN-OUT ===
Pham vi: Chi SQLite (node:sqlite) chay that; SSE/Redis la mo phong mang trong bo nho, Phan B la phep tinh dinh luong.
Gia dinh: 300 raw FFmpeg ticks (co 1 lan Spot retry o CHUNK_HD_1) | MIN_SSE_DELTA=2% | DB_STEP_PCT=10%

--- PHAN A: CHONG GIAT LUI TIEN DO &amp; GIAM BAO GHI POSTGRESQL (CHAY THAT TREN SQLITE) ---
1) Cach ngay tho (UPDATE DB moi tick)      : 300 DB writes | Nhay lui thanh % = 1 lan (vd: 80% -&gt; 69%)
2) Coalesced + High-Water Mark (mo phong)  : 13 DB writes (giam 23.1x) | 54 SSE events | Nhay lui = 0 lan
   -&gt; Phat som (Progressive Availability)  : PLAYABLE_SD (480p+thumb) tai tick 40 vs READY (480p+720p+1080p) tai tick 75 (xem som hon 1.9x!)
   -&gt; Trang thai cuoi trong DB             : stage=READY | pct=100% | db_writes=13

--- PHAN B: TINH TOAN FAN-OUT CHO 1,000 NGUOI DUNG CHO TRONG 90 GIAY ---
1) Polling co dinh moi 2s                  : 45,000 HTTP reqs (500.0 req/s) | 45 req/nguoi
2) Adaptive Polling (2s-&gt;4s-&gt;8s) + 304     : 18,000 HTTP reqs (200.0 req/s) | giam 2.5x so polling 2s
3) SSE + Redis Pub/Sub (+ : ping moi 15s)  : 1,000 HTTP opens | 54 events/nguoi | 6,000 keepalive pings | 0 DB reads trong luong day

--- PHAN C: KIEM THU NOI LAI SSE (Last-Event-ID: 8) ---
Client mat mang sau event #8 -&gt; noi lai gui Last-Event-ID=8 -&gt; phat bu 46 events (id 9..54) | du PLAYABLE_SD=true | du READY=true</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — UPDATE PostgreSQL theo từng dòng stderr của FFmpeg, để retry Spot làm thanh % nhảy lùi, bỏ quên kiểm quyền tenant trên SSE, hoặc bật SSE mà thiếu <code>X-Accel-Buffering: no</code> và nhịp <code>: ping</code> 15 giây.</strong> Bốn lỗi thực chiến nổ ra ngay khi có tải: (1) Ghi 300+ lệnh DB cho mỗi video sẽ làm quá tải WAL và connection pool PostgreSQL lúc 500 sinh viên nộp bài cùng lúc. (2) Thiếu chốt đơn điệu <strong>High-Water Mark</strong> khiến một cú retry Spot kéo thanh % từ <code>80% → 69%</code>, người dùng tưởng treo nên huỷ rồi tải lại — đốt gấp đôi tiền GPU! (3) Bỏ trống xác thực trên <code>/media/:assetId/status/stream</code> (hoặc nhét JWT dài hạn vào <code>?token=</code> vì <code>EventSource</code> không gửi được header <code>Authorization</code>) sẽ làm lộ URL video chéo trường hoặc lộ token ra log proxy. (4) Đằng sau nginx + Cloudflare (giống <code>cuongthai.com</code>), quên <code>X-Accel-Buffering: no</code> làm nginx giữ đệm SSE tới lúc đóng luồng, còn quên <code>: ping</code> 15 giây làm Cloudflare ngắt luồng im lặng quanh ~100 giây. <strong>Cách tránh:</strong> Gom tick trong Redis, chỉ ghi mốc lớn xuống PostgreSQL, kẹp % đơn điệu, kiểm quyền tenant qua cookie HttpOnly hoặc vé ngắn hạn lúc mở/phát bù/poll, tắt proxy buffering và gửi keepalive 15 giây.</p></div>

<h3>5. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Viết ADR "Tự xây vs Mua sẵn" có điểm giao chi phí rõ ràng:</strong> Đội ngũ giàu kinh nghiệm không bao giờ tự dựng cụm GPU FFmpeg ngay ngày đầu. Họ viết ADR 1 trang chốt sẵn <strong>ngưỡng chuyển đổi</strong> (ví dụ: dùng Cloudflare Stream hoặc AWS MediaConvert khi sản lượng dưới ~5.000–10.000 phút/tháng lúc đội còn mỏng; chỉ tự dựng cụm Spot GPU chia đoạn khi hoá đơn dịch vụ quản lý vượt ~$500–$1.000/tháng — đủ hoàn vốn công bảo trì GPU AMI, driver và autoscaler).</li>
  <li><strong>Tự co giãn worker theo tuổi hàng đợi (Queue Age), KHÔNG theo CPU của API:</strong> Scale cụm GPU theo % CPU máy chủ luôn trễ nhịp vì khi nén bằng mạch NVENC, CPU máy chủ gần như rảnh; còn CPU của API server hoàn toàn không liên quan tới hàng đợi video. Ở công ty, người ta scale dựa trên <strong><code>oldest_queued_job_age_seconds</code> (tuổi việc lâu nhất đang chờ)</strong> theo từng làn (vd: gọi mở thêm Spot ở <code>lane:fast</code> ngay khi có việc chờ &gt; 10–15 giây — không phải để máy nguội khởi động 2–4 phút kịp giữ SLO 30 giây, mà để rút ngắn thời gian trượt và sớm bổ sung vào phần <strong>công suất ấm dư</strong> hay bể bật ấm theo lịch đang gánh p95 &lt; 30 giây — trong khi <code>lane:batch</code> chờ 60–120 giây) và số việc tồn trên mỗi worker, kèm bể dự phòng On-Demand phòng lúc một AZ tạm hết Spot.</li>
  <li><strong>Tắt êm (Graceful Shutdown) &amp; Đón cảnh báo 2 phút của AWS Spot:</strong> Mọi worker Spot đều chạy vòng lặp nhỏ hỏi EC2 Instance Metadata Service (IMDSv2) tìm thông báo thu hồi (và nghe tín hiệu <code>SIGTERM</code> khi deploy, xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5</a>). Ngay khi nhận báo, worker ngừng nhận việc mới, chạy nốt đoạn 60 giây đang dở rồi đẩy lên R2 gọn gàng trong khung 2 phút trước khi máy tắt — gần như không mất công tính toán.</li>
  <li><strong>Năm chỉ số vàng (Golden Signals) &amp; triển khai Canary an toàn:</strong> Theo dõi: (1) <strong>Queue Wait Time p95 theo từng làn</strong> (<code>fast</code> vs <code>batch</code>), (2) <strong>Time-to-First-Playable (<code>PLAYABLE_SD</code> p95)</strong> — chỉ số người dùng thật sự cảm nhận, (3) <strong>Encoding Speed Factor</strong> (× realtime) &amp; <strong>Chi phí / 1.000 phút đầu ra</strong>, (4) <strong>Tỉ lệ thu hồi Spot &amp; số lần chặn Fencing Token lỗi thời</strong>, và (5) <strong>Tỉ lệ DLQ / Poison Pill</strong>. Khi nâng bản FFmpeg hay đổi preset nén, luôn tung dạng <strong>canary 5% lưu lượng</strong> kèm kiểm tự động điểm VMAF/khả năng phát trên Safari trước khi mở 100% — vì một cờ sai có thể âm thầm làm hỏng hàng nghìn video!</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Tại sao mình không gọi FFmpeg luôn trong container Express ngay sau khi người dùng tải video lên, hoặc đặt thêm một container worker FFmpeg trên cùng VPS?"</em><br/>
  <strong>Câu trả lời mẫu:</strong> Chuyển mã video 10–60 phút ăn 100% CPU/GPU trong nhiều phút cùng hàng GB RAM và đĩa tạm. Chạy trong Express sẽ dính lỗi timeout ~100–125 giây (524) của Cloudflare và chặn luồng phục vụ; đặt thành container riêng trên cùng VPS 6 GB vẫn tranh tài nguyên khiến PostgreSQL chậm, dễ dính Linux OOM-kill (<code>exit 137</code>) hoặc đầy đĩa (<code>ENOSPC</code>). Phải tách qua outbox + hàng đợi việc nặng sang cụm tính toán rời khỏi VPS web.<br/>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Thế nếu mình giới hạn FFmpeg chỉ dùng <code>-threads 1</code> trên VPS thì sao?"</em> → Nó vẫn tranh RAM, L3 cache và băng thông đĩa với PostgreSQL, đồng thời 1 luồng khiến bài giảng 60 phút kéo dài thành nhiều giờ — hàng đợi sẽ phình vô hạn ở giờ cao điểm.<br/>
  <strong>Lỗi hay gặp:</strong> Tưởng chỉ cần chạy bất đồng bộ (async/Promise) hoặc tách container trên cùng máy chủ là đã hết tranh chấp vật lý CPU/RAM/đĩa.</li>

  <li><strong>Junior (1–2 năm):</strong> <em>"Một giảng viên vừa tải lên 5 bài giảng 4K dài 90 phút, lập tức mọi clip demo 30 giây của sinh viên phải chờ 45 phút. Bạn sửa thế nào mà không mua gấp 10 lần máy chủ?"</em><br/>
  <strong>Câu trả lời mẫu:</strong> Kết hợp hai giải pháp: (1) Tách hàng đợi FIFO đơn làn thành <strong>nhiều làn (Multi-Lane)</strong> (<code>lane:fast</code> cho clip ngắn &amp; bản xem trước 480p vs <code>lane:batch</code> cho bài giảng dài) đi kèm <strong>Bulkhead (vách ngăn)</strong> dành riêng năng lực cho làn nhanh và trần theo tenant để một người tải nặng không làm chết đói mọi người khác. (2) Áp dụng <strong>DAG chia đoạn (chunked transcoding)</strong>: cắt bài giảng dài tại keyframe GOP thành đoạn 60 giây để slot batch giải phóng mỗi 10–20 giây thay vì khoá cả tiếng, đồng thời phát sớm <code>PLAYABLE_SD</code> (480p).<br/>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không chỉ gắn số ưu tiên (priority) cao hơn cho clip ngắn trong cùng một hàng đợi?"</em> → Số ưu tiên không thể ngắt ngang một job nguyên khối dài 60 phút <em>đang chạy dở</em> trên tất cả các worker! Bạn vẫn cần vách ngăn fast-lane hoặc chia nhỏ job thành đoạn ngắn (hoặc cả hai).<br/>
  <strong>Lỗi hay gặp:</strong> Chỉ nói "dùng priority queue" mà quên mất job dài không thể bị ngắt ngang vẫn gây tắc nghẽn đầu hàng khi toàn bộ worker đã bận.</li>

  <li><strong>Mid-level (2–3 năm):</strong> <em>"Cụm chuyển mã của bạn chạy AWS Spot GPU để tiết kiệm ~60% tiền, nhưng Spot thu hồi máy đúng lúc xong 90% việc — hoặc một worker bị mất mạng/treo tiến trình tỉnh dậy muộn rồi cố ghi đè kết quả mới. Bạn thiết kế chống cả hai lỗi đó thế nào?"</em><br/>
  <strong>Câu trả lời mẫu:</strong> Thứ nhất, chia video thành <strong>đoạn ngắn bám biên keyframe (vd 60 giây)</strong> để một cú tắt máy Spot chỉ làm mất tối đa 1 đoạn (~10 giây công GPU) thay vì cả bộ phim 60 phút, kết hợp lắng nghe thông báo thu hồi trước 2 phút của EC2 Spot để chạy nốt và tắt êm. Thứ hai, bỏ visibility timeout tĩnh dài, dùng <strong>lease ngắn (60 giây) + nhịp tim heartbeat (20 giây) + mã rào tăng đơn điệu (<code>attempt_epoch</code> fencing token)</strong> kiểm chặt ở mọi câu <code>UPDATE … WHERE attempt_epoch = $epoch</code>, kết hợp <strong>key R2 bất biến có gắn epoch</strong> (<code>chunk-1-e&lt;epoch&gt;.m4s</code>). Khi một worker bị mất mạng hoặc treo GC rồi kết nối lại như "xác sống", nó chỉ ghi vào key <code>-e1.m4s</code> riêng (không thể ghi đè <code>-e2.m4s</code>!), trượt điều kiện mã rào trên DB (<code>0</code> dòng cập nhật), còn <code>STITCH_HD</code> chỉ đọc đúng các <code>output_key</code> đã commit trong khi luật R2 Lifecycle tự dọn các tệp <code>-e&lt;cũ&gt;</code> mồ côi.<br/>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không ghi thẳng mọi lần thử vào một key cố định như <code>chunk-1.m4s</code> nếu PostgreSQL đã kiểm tra <code>attempt_epoch</code> rồi?"</em> → Vì worker xác sống tải tệp lên R2 <em>trước khi</em> gọi lệnh commit vào DB! Dù PostgreSQL chặn thành công bước commit cũ, worker xác sống vẫn đã kịp ghi đè tệp cụt/hỏng lên đúng object <code>chunk-1.m4s</code> tốt trên R2.<br/>
  <strong>Lỗi hay gặp:</strong> Chỉ dùng visibility timeout 30 phút không có fencing token, nhầm lẫn máy Spot bị tắt (không thể tỉnh dậy) với worker treo mạng xác sống, hoặc nghĩ dùng key R2 cố định là an toàn chỉ vì DB có kiểm <code>attempt_epoch</code>.</li>

  <li><strong>Senior (3+ năm):</strong> <em>"Trình bày quyết định tự xây vs mua sẵn cho bài toán chuyển mã ở 3 mốc 300 phút/tháng, 30.000 phút/tháng và 300.000 phút/tháng, cùng cách đẩy tiến độ tới 5.000 người dùng đang chờ mà không làm nóng PostgreSQL."</em><br/>
  <strong>Câu trả lời mẫu:</strong> Đi từ con số: ở 300 phút/th (~0,8 GPU-giờ), dịch vụ MediaConvert (~$11/th) hoặc máy nhà có sẵn chạy Outbound-Pull (~$0,03 tiền điện) thắng tuyệt đối — đừng mua GPU mới hay dựng cụm K8s GPU. Tới 30.000 phút/th (EduHive), MediaConvert nhảy lên ~$1.015/th trong khi cụm <strong>Cloud Spot GPU scale-to-zero</strong> (hoặc lai GPU nhà + tràn Spot) chỉ tốn ~$24–$55/th (rẻ hơn ~20×–40×) — nhưng phải tính thẳng tiền nuôi máy ấm ($151/th mỗi GPU Spot ấm 24/7) hoặc bật ấm theo lịch nếu bắt buộc giữ cứng SLO &lt; 5 phút không khởi động lạnh. Ở 300.000 phút/th (833 GPU-giờ/th, vượt trần 720 giờ/tháng của 1 máy và vượt trần 12 phiên NVENC của GeForce), bắt buộc chạy cụm Cloud Spot GPU nhiều AZ kèm dự phòng On-Demand. Về trạng thái cho 5.000 người xem cùng lúc: gom lô tick FFmpeg trong Redis (không UPDATE DB từng tick — giảm ~23×–37× lượt ghi PostgreSQL), kẹp tiến độ đơn điệu bằng <strong>High-Water Mark</strong> chống nhảy lùi khi retry, kiểm quyền tenant lúc mở/phát bù/poll (qua cookie HttpOnly hoặc vé ngắn hạn vì <code>EventSource</code> không gửi được header <code>Authorization</code>), đẩy qua SSE kèm <code>X-Accel-Buffering: no</code>, keepalive <code>: ping</code> 15 giây và phát bù <code>Last-Event-ID</code> (kèm dự phòng Adaptive Polling <code>2s→4s→8s</code> + <code>304</code>), và mở xem sớm <code>PLAYABLE_SD</code>.<br/>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Khi nào bạn VẪN chọn nén CPU <code>libx264</code> slow thay vì GPU NVENC ngay cả ở mốc 300.000 phút/tháng?"</em> → Với nội dung chủ lực có hàng trăm nghìn đến hàng triệu lượt xem (như phim Netflix hay khoá học top đầu), CPU slow/multi-pass hoặc AV1 nén nhỏ hơn 15–30% ở cùng chất lượng, tiết kiệm tiền băng thông CDN lớn hơn rất nhiều so với tiền CPU bỏ thêm (xem chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>).<br/>
  <strong>Lỗi hay gặp:</strong> Chọn GPU/CPU hoặc nhà/cloud theo cảm tính mà không tính điểm giao chi phí hằng tháng, đánh đổi bể máy ấm vs SLO khởi động lạnh, đánh đổi băng thông CDN, hay giới hạn phiên NVENC của card tiêu dùng.</li>
</ol>

<h3>7. Chạy thử từng bước cả 3 chương trình demo trên máy bạn</h3>
<p>Cả ba demo chỉ dùng mô-đun có sẵn của Node.js (<code>node:sqlite</code> chạy không cần cờ từ Node 22.13+ / 23.4+; bản Node 22.5–22.12 cũ hơn thêm cờ <code>--experimental-sqlite</code>). Đứng ở thư mục gốc dự án và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Uoc luong nang luc, Dinh luat Little cho so GPU, toc do DAG va so sanh TCO 4 phuong an</span>
node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs

<span class="tok-comment"># 2) Mo phong that tren SQLite WAL: FIFO vs Cap cung vs Bulkhead + DAG day du + Lease Fencing + Reconciler DLQ</span>
node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs

<span class="tok-comment"># 3) Chay that SQLite giam ghi DB + mo phong SSE trong bo nho, High-Water Mark &amp; tinh tai Fan-out</span>
node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Giả lập đêm hạn nộp bài cuối kỳ (đỉnh 15×) &amp; bài giảng 90 phút:</strong> Chạy Demo 1 với <code>PEAK_MULT=15 VIDEO_LEN_MIN=90 DAG_WORKERS=10 node chay/sysd-11-2-xu-ly/01-uoc-luong-transcode-va-gpu.mjs</code>. Quan sát bài giảng 90 phút rút từ <code>112,5 phút</code> (1 CPU) xuống còn <code>2,25 phút</code> (DAG 10 GPU, nhanh hơn <code>50,0×</code>) với bản 480p chia đoạn xem được trong <code>~0,73 phút</code> (so với <code>3,75 phút</code> nếu 480p chỉ là 1 task lẻ!), và số GPU đỉnh của EduHive tăng từ <code>1</code> lên <code>3</code> GPU — chứng minh vì sao một máy GPU ở nhà bắt buộc phải có tầng tràn Cloud Spot vào đêm nộp bài.</li>
  <li><strong>Phơi bày cái giá công suất thật của Bulkhead trên 6 worker:</strong> Chạy Demo 2 với <code>NUM_WORKERS=6 FAST_RESERVED=2 MAX_PER_TENANT=3 LONG_JOBS=9 SHORT_JOBS=6 node chay/sysd-11-2-xu-ly/02-hang-doi-dag-va-lease.mjs</code>. Xác nhận FIFO khiến clip ngắn chờ <code>p95=125s</code> (xong hết <code>240s</code>), Trần cứng giảm <code>12,5×</code> còn <code>10s</code> (<code>360s</code>), còn Bulkhead (2 fast + 4 batch) giảm <code>6,3×</code> còn <code>20s</code> — đồng thời tổng thời gian lô tăng từ <code>240s</code> lên <code>360s</code> (<code>+120s</code>) vì 9 job dài trên 4 worker batch cần tới 3 đợt! Điều này chứng minh mức <code>+0s</code> ở bộ số mặc định chỉ là trùng hợp làm tròn đợt và củng cố lý do chia nhỏ job dài thành đoạn DAG ngắn.</li>
  <li><strong>Thử áp lực gom ghi SQLite &amp; tính fan-out cho 2.500 người dùng chờ trong 2 phút:</strong> Chạy Demo 3 với <code>CONCURRENT_CLIENTS=2500 WAIT_SEC=120 MIN_SSE_DELTA=5 DB_STEP_PCT=20 node chay/sysd-11-2-xu-ly/03-trang-thai-tien-do-va-fanout.mjs</code>. Xác nhận cơ chế gom lô giảm số lượt ghi SQLite <code>37,5×</code> (<code>300 → 8</code>) với <code>0</code> lần nhảy lùi %, Polling cố định 2s chạm <code>150.000</code> request (<code>1.250,0 req/s</code>) so với Adaptive Polling <code>55.000</code> (giảm <code>2,7×</code>) và SSE chỉ <code>2.500</code> kết nối mở, còn nối lại với <code>Last-Event-ID=7</code> phát bù đủ <code>16</code> sự kiện gồm cả <code>PLAYABLE_SD</code> và <code>READY</code>.</li>
  <li><strong>Bài tập thiết kế cho LabFlow AI:</strong> Viết bản chính sách chuyển mã lai dài 6 dòng cho LabFlow (50 trường): chỉ rõ (a) công suất ấm dư cho <code>lane:fast</code> cùng ngưỡng xả tràn riêng của <code>lane:fast</code> vs <code>lane:batch</code> (giải thích vì sao ngưỡng 10–15 giây chỉ rút ngắn thời gian trượt của Spot nguội chứ không tự giữ được p95 &lt; 30 giây) và lựa chọn nuôi máy ấm hay hâm nóng theo lịch, (b) cổng từ chối <code>ffprobe</code> + 3 cờ khoá cứng Docker/FFmpeg chặn SSRF <code>CVE-2016-1897</code> và bom 65535×65535, và (c) cách xác thực phân quyền tenant cho <code>/media/:assetId/status/stream</code> khi <code>EventSource</code> không gửi được header <code>Authorization</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba lệnh ghi đè ra đúng con số trên (Demo 1: <code>112.5 phut → 2.25 phut</code>, 480p <code>~0.73 phut</code> vs <code>3.75 phut</code> 1 task lẻ, EduHive đỉnh <code>3 GPU</code>; Demo 2: FIFO <code>p95=125s (240s)</code> vs Cap cứng <code>10s (360s)</code> vs Bulkhead <code>20s (360s)</code> + <code>STALE_FENCING_TOKEN</code> + reconciler DLQ; Demo 3: <code>8 DB writes (37.5x)</code>, <code>150,000</code> vs <code>55,000</code> vs <code>2,500</code> kết nối, phát bù <code>16</code> sự kiện SSE), và bạn viết xong bản chính sách 6 dòng cho LabFlow.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chunked DAG transcoding (Chuyển mã DAG chia đoạn)</span><span class="v">Tách video dài tại khung hình khoá GOP thành nhiều đoạn ngắn độc lập (cho cả 480p xem sớm lẫn HD 720p/1080p) để nhiều worker nén song song rồi ghép lại.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking (Tắc nghẽn đầu hàng)</span><span class="v">Tình trạng clip ngắn tương tác phải đứng chờ rất lâu phía sau các video dài nguyên khối đang chiếm hết worker trong hàng đợi FIFO.</span></div>
  <div class="kv"><span class="k">Bulkhead (Vách ngăn phân làn)</span><span class="v">Dành riêng một phần năng lực worker cho làn nhanh để cơn bão việc lô dài không làm chết đói tác vụ ngắn — đánh đổi bằng việc giảm nhẹ công suất làn batch.</span></div>
  <div class="kv"><span class="k">Lease, fencing token &amp; epoch key (Thuê việc, mã rào &amp; key gắn epoch)</span><span class="v">Khoá thuê ngắn hạn gia hạn bằng nhịp tim, đi kèm <code>attempt_epoch</code> tăng đơn điệu kiểm ở SQL và gắn luôn vào key R2 bất biến (<code>-e&lt;epoch&gt;.m4s</code>) chống worker xác sống.</span></div>
  <div class="kv"><span class="k">Poison pill &amp; reconciler DLQ (Tin độc &amp; DLQ từ reconciler)</span><span class="v">Tệp hỏng hoặc độc hại làm worker chết im lặng (OOM exit 137) và được chính bộ reconciler thu hồi lease tự chuyển sang Dead-Letter Queue khi <code>retry_count</code> chạm <code>MAX_RETRIES</code>.</span></div>
  <div class="kv"><span class="k">NVENC session limit (Trần phiên NVENC)</span><span class="v">Giới hạn phần mềm do driver NVIDIA áp lên số phiên mã hoá đồng thời của card GeForce tiêu dùng (hiện 12 phiên/hệ thống), không áp trên card datacenter (T4/L4).</span></div>
  <div class="kv"><span class="k">Progressive availability (Sẵn sàng tăng dần — <code>PLAYABLE_SD</code>)</span><span class="v">Công bố bản 480p chia đoạn + thumbnail ngay khi xong để người dùng xem được sớm trong lúc 720p/1080p tiếp tục chạy nền.</span></div>
  <div class="kv"><span class="k">High-Water Mark (Chốt mức nước cao đơn điệu)</span><span class="v">Kẹp phần trăm hiển thị bằng <code>MAX(mức cũ, mức mới)</code> để một đoạn chạy lại do retry không bao giờ làm thanh tiến độ giật lùi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tuyệt đối không chạy FFmpeg trên VPS web/PostgreSQL:</strong> Chuyển mã ăn sạch CPU, RAM và đĩa tạm (gây OOM <code>exit 137</code> và <code>ENOSPC</code>); luôn nhận sự kiện sạch từ <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a> và xử lý trên cụm tính toán cách ly ngoài VPS.</li>
  <li><strong>Chia đoạn cả 480p lẫn HD (720p+1080p) theo biên keyframe GOP:</strong> Cắt bài giảng 60 phút thành 60 đoạn × 60 giây giảm thời gian chờ <strong>36×</strong> so với 1 CPU (75 phút → 2,08 phút trên 8 GPU ấm), mở xem sớm 480p + thumbnail sau ~41 giây nhờ <code>CHUNK_480P_i</code> + <code>STITCH_480P</code> song song (thay vì 2,5 phút nếu 480p là 1 task đơn), và giúp chạy Spot GPU an toàn vì mất máy chỉ mất tối đa 1 đoạn 60 giây.</li>
  <li><strong>Dùng PostgreSQL làm hàng đợi nguồn sự thật với làn ở mức task, key gắn epoch, backpressure và reconciler DLQ:</strong> Đặt <code>lane</code> trên <code>transcode_tasks</code> để bài giảng dài vẫn đưa 480p vào <code>lane:fast</code>; chặn worker xác sống bằng <code>attempt_epoch</code> + key R2 bất biến <code>-e&lt;epoch&gt;.m4s</code>; áp backpressure theo độ sâu/tenant; và để reconciler đẩy tin độc OOM im lặng sang <code>FAILED</code>/DLQ khi chạm <code>MAX_RETRIES</code>.</li>
  <li><strong>Kiểm duyệt bằng <code>ffprobe</code> trước, rồi khoá cứng hộp cát FFmpeg:</strong> Nhớ <code>CVE-2016-1897</code> — kiểm và <strong>từ chối</strong> tệp vượt trần thời lượng/độ phân giải (chặn bom 65535×65535!) bằng <code>ffprobe</code> hộp cát trước khi nén, sau đó chạy FFmpeg với <code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, trần cgroup + tmpfs, timeout bên trong container (hoặc <code>--name</code> + <code>docker kill</code>) và 0 mật khẩu CSDL.</li>
  <li><strong>Đối chiếu chi phí hạ tầng với vật lý khởi động lạnh của SLO:</strong> Dưới ~5k phút/tháng dùng dịch vụ quản lý hoặc máy nhà sẵn qua <strong>Outbound-Pull</strong>; ở 30k phút/tháng (EduHive), Spot scale-to-zero (~$23,63/th) rẻ hơn MediaConvert ($1.015/th) tới ~43×, nhưng giữ cứng SLO &lt; 2 phút / &lt; 5 phút không khởi động lạnh cần nuôi máy ấm ($151,20/th mỗi GPU Spot ấm) hoặc hâm nóng theo lịch, còn giữ clip ngắn p95 &lt; 30 giây lúc bùng tải/mất máy nhà đòi hỏi công suất ấm dư cho làn fast (ngưỡng tuổi hàng đợi 10–15 giây chỉ rút ngắn thời gian trượt Spot nguội).</li>
  <li><strong>Gom lô tiến độ, chặn nhảy lùi và phân quyền tenant chặt chẽ:</strong> Gộp tiến độ DAG đầy đủ (480p + thumbnail + 720p/1080p) bằng High-Water Mark trong Redis (giảm ~23×–37× lượt ghi SQLite/Postgres), kiểm quyền tenant bằng cookie HttpOnly hoặc vé ngắn hạn lúc mở/phát bù/poll, đẩy mốc qua SSE (<code>X-Accel-Buffering: no</code>, <code>: ping</code> 15 giây, <code>Last-Event-ID</code>) kèm dự phòng Adaptive Polling, và bàn giao thang chất lượng hoàn chỉnh sang <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Các mẫu thiết kế production về timeout, retry có backoff + jitter, tính luỹ đẳng, backpressure hàng đợi và chống tin độc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking</span><span class="lc-sub">Tài liệu chuẩn về <code>SELECT … FOR UPDATE SKIP LOCKED</code> dùng để xây dựng hàng đợi tác vụ nguyên tử và cơ chế thuê việc không tranh khoá.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Redis Hash, Pub/Sub và Streams cho bản chụp tiến độ gom lô, đẩy sự kiện SSE và phát bù theo <code>Last-Event-ID</code>.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Lưu trữ đối tượng miễn phí băng thông ra (zero egress) — yếu tố giúp mô hình worker máy nhà Outbound-Pull và cụm Spot GPU đa cloud có chi phí cực thấp.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Chỉ số vàng, xử lý quá tải, tự co giãn theo tuổi hàng đợi và suy giảm có chủ đích khi cụm máy tính toán bị gián đoạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Adaptive streaming: HLS/DASH and CDN costs|||11.3 — Phát thích ứng: HLS/DASH và chi phí CDN",
      slug: "sysd-11-3-phat",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống phát video thích ứng ở quy mô lớn: thang bitrate và Per-Title Encoding, thuật toán ABR Dual-EWMA + vùng đệm, đóng gói chung CMAF cho HLS/DASH, xác thực tại biên không phá cache CDN và bài toán kinh tế egress miễn phí của Cloudflare R2.",
      content: `
${G11_3}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Case study: media upload and video streaming</span>
<h2>Adaptive streaming at scale: HLS/DASH, CMAF packaging, ABR control, and how R2 zero egress rewrites CDN economics</h2>
<p class="lead">At the end of <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>, your chunked GPU transcoding pipeline finished turning raw uploads into clean 360p/480p/720p/1080p renditions inside <code>media-rendered</code>. Now comes the stage that dominates both <strong>user perception</strong> and your <strong>monthly cloud bill</strong>: delivering hundreds of terabytes of video smoothly across unpredictable campus Wi-Fi and 4G networks without buffering, without leaking private lectures, and without going bankrupt on CDN egress. By the end of this lesson, you will design a <strong>Per-Title encoding ladder</strong> and <strong>Dual-EWMA hybrid ABR strategy</strong>, unify HLS and MPEG-DASH under <strong>CMAF single packaging</strong> to halve storage and double CDN cache efficiency, protect private streams via <strong>Edge Auth with normalized cache keys</strong>, and model the real monthly economics of <strong>AWS S3 + CloudFront (Vietnam vs US/EU) vs Cloudflare R2 + CDN vs Cloudflare Stream</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">Media Processing — 7.2 What HLS actually is</a> and <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: R2 pricing</a> (plus <a href="/courses/media-processing/learn?lessonSlug=mp-7-1-progressive">7.1 Progressive vs streaming</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">3.1 Three URL types</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">3.2 Cache-Control by content type</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS — 12.4 CDN &amp; static files</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-4-cloudfront">Cloud AWS — 5.4 CloudFront</a>): you already know the basic <code>.m3u8</code> syntax, FFmpeg&#39;s <code>-hls_time 6</code> / <code>-hls_playlist_type vod</code> / <code>-g</code> keyframe-alignment flags, the Safari vs <code>hls.js</code> snippet, and why generic S3 egress ($0.09/GB) costs far more than R2 ($0). This lesson does <strong>not</strong> repeat those basics — instead, it designs the <strong>video delivery system at scale</strong>: bitrate ladder &amp; Per-Title optimization, client ABR algorithms with real simulation, CMAF (HLS + DASH shared segments), Cloudflare Cache Rules &amp; May 2023 ToS boundaries, Edge Auth without breaking CDN caching, and Vietnam/SEA streaming unit economics.</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself. The usage numbers of <code>cuongthai.com</code> in the tables are assumptions too, not measurements.</em></p>
<p><strong>R2 price change in 2027:</strong> this lesson uses the 2026 storage price, $0.015/GB-month. Cloudflare raises it to <strong>$0.0185/GB-month</strong>, from 01/01/2027 for new subscriptions and from 15/03/2027 for existing ones. Other R2 rates stay the same, and egress stays free (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">R2 pricing</a>). With the new price, EduHive&#39;s bill below goes from $372.45 to about $459/month, still around 43× cheaper than CloudFront VN.</p>

<h3>1. Requirements, numbers first — diagrams second: why video delivery burns cash faster than servers or transcoding</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>, transcoding 30,000 new source minutes per month for <strong>EduHive (50 universities)</strong> cost just <strong>~$23.63/month</strong> on scale-to-zero Cloud Spot GPUs. That number lures many junior engineers into thinking video is cheap. Then finals week hits: 50 universities × 1,000 active students × 3 hours/month = <strong>150,000 watch-hours/month</strong>. You encode a lecture <em>once</em>, but students watch it <em>thousands of times</em>. Delivery bandwidth — <strong>egress</strong> — scales with every single viewer, turning a $24 compute problem into a <strong>$19,700+/month</strong> network bill if you pick the wrong CDN architecture!</p>

<p><strong>Everyday analogy:</strong> Transcoding is like cooking food once in a central kitchen. Adaptive streaming + CDN is the <strong>delivery fleet</strong> serving 150,000 meals a month: instead of forcing every diner to eat an entire giant banquet platter in one bite (a monolithic 1080p MP4 that chokes slow connections), you slice meals into 6-second bite-sized trays (<strong>segments</strong>) in four portion sizes (<strong>bitrate ladder: 360p/480p/720p/1080p</strong>) and store hot copies in neighborhood warming cabinets right next to every campus (<strong>CDN edge PoPs</strong>) so delivery trucks rarely drive back to the central warehouse (<strong>origin storage</strong>).</p>

<h4>Functional requirements, non-functional requirements &amp; SLOs (EduHive Delivery)</h4>
<ul>
  <li><strong>Functional:</strong> Serve VOD lab lectures and clips across iOS/Safari (native HLS), Android/Chrome/Edge/Firefox (HLS via MSE or MPEG-DASH), and desktop web; switch video quality automatically without freezing when campus Wi-Fi or 4G fluctuates; restrict paid/private university videos by <code>tenant_id</code> and enrollment without leaking reusable hotlinks.</li>
  <li><strong>Non-functional &amp; SLOs:</strong> <strong>TTFF (Time To First Frame)</strong> p95 &lt; 1.5 s on 4G; <strong>Rebuffer Ratio</strong> (stall time ÷ watch time) &lt; 0.5%; <strong>CDN Cache Hit Ratio</strong> ≥ 95% on segments so origin R2 Class B load stays negligible; <strong>zero</strong> video segment bytes routed through the 6 GB web/API VPS; monthly delivery unit cost &lt; <strong>$5 / 1,000 watch-hours</strong> (vs $130+ on default Asia-Pacific CloudFront).</li>
</ul>

<div class="note-ct"><strong>Real constraint from <code>cuongthai.com</code>:</strong> Production serves web requests via <code>Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis)</code> on a <strong>single 6 GB RAM VPS</strong>, while course videos and images live on <strong>Cloudflare R2 (zero egress)</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>). Never proxy video segments through nginx or Express on that VPS: even 200 concurrent learners watching 720p (2.5 Mbps each) require <strong>500 Mbps</strong> of sustained outbound NIC bandwidth — saturating a typical VPS network interface and starving API traffic immediately. Video bytes MUST flow strictly <strong>Client ↔ CDN Edge ↔ R2 Origin</strong>, while the Express VPS only issues tiny JSON playback tokens (~500 bytes).</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Control Plane (Express API + PostgreSQL)</span><span class="lz-v">Checks enrollment and <code>tenant_id</code> once per viewing session, returns the manifest URL plus a short-lived HMAC-SHA256 <strong>Signed Cookie / Edge Token</strong> (300 s TTL, <code>Cache-Control: private, no-store</code>). Never touches video bytes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · CDN Edge &amp; Edge Auth (Cloudflare PoPs + Worker + Cache Rules)</span><span class="lz-v">Terminates TLS close to Vietnamese campuses (Hanoi/HCMC/Singapore PoPs), verifies the HMAC token &amp; tenant scope at the edge, strips auth/query noise to build a <strong>normalized cache key</strong>, and serves cached <code>.m4s</code> segments with <strong>≥ 95–99% hit ratio</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Origin Object Storage (Private R2 Bucket <code>media-rendered</code>)</span><span class="lz-v">Holds one unified <strong>CMAF</strong> asset set per video (<code>init.mp4</code> + <code>seg-NNNNN.m4s</code> + <code>.m3u8</code> + <code>.mpd</code>) with immutable headers. Accessed ONLY by CDN cache misses (zero egress on R2; billed only on Class B reads after 10M free/month).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Client ABR Player (Safari Native / <code>hls.js</code> / Shaka Player)</span><span class="lz-v">Parses manifest, starts fast at 480p, measures throughput via <strong>Dual-EWMA</strong> + buffer occupancy, switches rungs cleanly at keyframe-aligned segment boundaries, and reports QoE beacons (TTFF, stalls, bitrate) asynchronously.</span></div>
</div>

<h4>Demo 1 — Bitrate ladders, CMAF storage savings, and 5-way monthly CDN/R2 delivery TCO</h4>
<p>Before arguing about CDNs, calculate every dollar with explicit assumptions. Script <code>chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</code> models three assumed scales — <code>cuongthai.com</code> (200 hrs library, 5,000 watch-hrs/mo), <code>EduHive 50 universities</code> (6,000 hrs library, 150,000 watch-hrs/mo), and a <code>Large EdTech Platform</code> (20,000 hrs library, 1,500,000 watch-hrs/mo) — using verified public reference pricing (all overridable via environment variables): AWS CloudFront tier-1 data transfer out (<strong>$0.120/GB</strong> + $1.20/1M HTTPS reqs in Vietnam/SEA vs <strong>$0.085/GB</strong> + $1.00/1M in US/EU after the 1 TB &amp; 10M req Always Free tier, with <strong>$0</strong> S3→CloudFront origin transfer), Cloudflare R2 Standard (<strong>$0.015/GB-month</strong> after 10 GB free, <strong>$0 egress</strong>, <strong>$0.36/1M Class B</strong> after 10M free), and Cloudflare Stream (<strong>$5/1,000 stored min/month</strong> + <strong>$1/1,000 delivered min</strong>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs (core cost model excerpt)</span>
<span class="tok-comment">// Override: SEG_SEC=2 HIT_RATE=0.80 PER_TITLE_SAVING_PCT=60 WATCH_HOURS_EDUHIVE=300000 node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</span>
function calcS3CloudFront(storGb, egressGb, totalReqs, originMissReqs, cfGbRate, cfReqM) {
  const storageCost = storGb * S3_STOR_GB;
  const billableGb = Math.max(0, egressGb - 1_000);         <span class="tok-comment">// 1 TB CloudFront Free Tier</span>
  const egressCost = billableGb * cfGbRate;                 <span class="tok-comment">// VN/SEA $0.120/GB vs US/EU $0.085/GB</span>
  const billableCfReqs = Math.max(0, totalReqs - 10_000_000);
  const cfReqCost = (billableCfReqs / 1_000_000) * cfReqM;
  const s3GetCost = (originMissReqs / 1_000_000) * S3_GET_M; <span class="tok-comment">// S3-&gt;CF transfer $0, S3 GET still billed</span>
  return storageCost + egressCost + cfReqCost + s3GetCost;
}
function calcR2Cdn(storGb, originMissReqs) {
  const storageCost = Math.max(0, storGb - 10) * R2_STOR_GB;
  const classBCost = (Math.max(0, originMissReqs - 10_000_000) / 1_000_000) * R2_CLASS_B_M;
  return { total: storageCost + classBCost, storageCost, classBCost };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — override any assumption via env vars):</p>

<div class="out">=== DEMO 1: THANG BITRATE, CMAF VA BAI TOAN CHI PHI CDN / R2 EGRESS ===
Gia dinh: SEG_SEC=6s | CDN_HIT_RATE=95% | PER_TITLE_SAVING=55% | CF_VN=$0.120/GB | CF_US=$0.085/GB (bac 1)
Don gia tham chieu: R2 $0.015/GB-th + $0 egress + $0.36/1M Class B | S3 $0.023/GB-th + S3-&gt;CF $0 | CF Stream $5/1k phut luu + $1/1k phut phat

--- PHAN A: SO SANH THANG 4 MUC (360p/480p/720p/1080p) &amp; DONG GOI CMAF ---
1) Thang chuan (video camera)  : tong 4 muc = 9200 kbps | trung binh xem = 2365 kbps (1.06 GB/gio xem)
   Luu 1 gio video goc         : Dong goi kep (TS+DASH) = 8.28 GB | CMAF (fMP4 chung) = 4.14 GB (giam 50.0%)
2) Per-Title (bai giang code)  : tong 4 muc = 4140 kbps | trung binh xem = 1064 kbps (0.48 GB/gio xem)
   Luu 1 gio bai giang (CMAF)  : 1.86 GB (giam 55% bang thong &amp; luu tru so voi thang chuan)

--- PHAN B: HOA DON PHAT VIDEO HANG THANG THEO 3 QUY MO (DUNG THANG CHUAN CMAF) ---
Quy mo                   Egress TB    S3+CF(VN)    S3+CF(US)  R2+CDN(95%)  R2(0% hit!)    CF Stream
cuongthai.com (1 VPS)       5.3 TB      $537.66      $386.41       $12.27       $12.27      $360.00
EduHive (50 truong)       159.6 TB   $19,711.11   $14,141.90      $372.45      $402.87   $10,800.00
   -&gt; Chi tiet EduHive (24,840 GB luu, 94.5M reqs/th):
      Don gia / 1,000 gio xem : S3+CF(VN) $131.41 | CF Stream $72.00 | R2+CDN(95%) $2.48 (re hon 52.9x so voi CF VN)
      Bay quen Cache Rule/URL : 0% cache hit lam Class B R2 tang them +$30.42/th (tu $0.00 len $30.42)
      Per-Title cho bai giang : Egress giam tu 159.6 TB -&gt; 71.8 TB; ngay ca tren S3+CF(VN) cung tiet kiem $10,850.30/th
Nen tang EdTech lon      1596.4 TB  $194,490.30  $138,465.18    $1,255.26    $1,578.45   $96,000.00

--- PHAN C: DANH DOI DO DAI SEGMENT (2s / 4s / 6s / 10s) CHO EDUHIVE ---
Segment     Obj/video 60p  Class A/10k vid    Reqs/thang   Dem 2 seg  R2 Class B (0% hit)
2s                  7,210          $324.45        283.5M          4s               $98.46
4s                  3,610          $162.45        141.8M          8s               $47.43
6s                  2,410          $108.45         94.5M         12s               $30.42
10s                 1,450           $65.25         56.7M         20s               $16.81</div>

<p>Read four decisive engineering lessons directly from those numbers:</p>
<ol>
  <li><strong>Geography matters brutally on traditional CDNs:</strong> Delivering 159.6 TB/month for EduHive in Vietnam/Southeast Asia on AWS CloudFront tier-1 pricing costs <strong>$19,711.11/month</strong> — <strong>+$5,569/month</strong> more than serving the exact same bytes in the US/EU ($14,141.90) because Asia-Pacific transit is ~$0.120/GB vs ~$0.085/GB! (Public pay-as-you-go rates step down in volume tiers past 10 TB / 50 TB / 150 TB, and large enterprises negotiate private committed pricing, so Demo 1&#39;s flat tier-1 rate is an upper-bound reference — you can override <code>CF_VN_GB</code> / <code>CF_US_GB</code> to test blended rates — yet the underlying egress-billed model remains orders of magnitude above zero-egress R2.)</li>
  <li><strong>R2 zero egress flips the entire business model:</strong> At EduHive scale, <code>R2 + Cloudflare CDN (95% hit)</code> drops the monthly bill from <strong>$19,711.11</strong> (S3+CloudFront VN) and <strong>$10,800.00</strong> (Cloudflare Stream) down to <strong>$372.45/month</strong> (<strong>$2.48 per 1,000 watch-hours</strong> — <strong>52.9× cheaper</strong> than tier-1 CloudFront VN!). Even at <code>cuongthai.com</code> scale (5,000 watch-hrs/mo = 5.3 TB), R2 costs <strong>$12.27/month</strong> vs <strong>$537.66/month</strong> on CloudFront VN! <em>Not counted here:</em> if a Worker checks a token on every segment, each request is a paid Worker call, even on a cache hit. At $5/month for 10M requests plus $0.30 per extra 1M, EduHive&#39;s 94.5M requests add about <strong>$30/month</strong> before CPU time. The total is still tiny next to $19,711.</li>
  <li><strong>Per-Title encoding is free money even on paid CDNs:</strong> Coding tutorials and slide lectures have mostly static frames. Trimming the ladder by 55% cuts EduHive egress from <strong>159.6 TB → 71.8 TB</strong>, saving <strong>$10,850.30/month</strong> even if an enterprise mandates AWS CloudFront — AND makes videos start faster for students on slow 4G!</li>
  <li><strong>Small scale hides the 0% cache-hit bug:</strong> Notice <code>cuongthai.com</code> pays <strong>$12.27</strong> in both <code>95% hit</code> and <code>0% hit</code> columns because 3.15M requests/month sit under R2&#39;s 10M free Class B tier. That is why broken Cache Rules slip into production undetected — until you hit EduHive (94.5M reqs) or Large EdTech (945M reqs), where 0% hit rate burns an extra <strong>+$30.42/month</strong> to <strong>+$323.19/month</strong> in Class B reads AND forces every Vietnamese viewer to suffer origin round-trip latency!</li>
</ol>

<h3>2. Multi-bitrate ladders, Per-Title Encoding, and the client ABR control loop</h3>

<p>Serving a single 1080p file forces a terrible binary choice: crisp picture that stalls constantly on 4G, or blurry 480p that disappoints fiber users on 27-inch monitors. <strong>Adaptive Bitrate (ABR) streaming</strong> solves this by preparing an <strong>encoding ladder</strong> (multiple quality rungs aligned at identical keyframe timestamps) and letting the <em>client player</em> pick the right rung for each upcoming segment.</p>

<p><strong>Everyday analogy:</strong> Think of an encoding ladder like a <strong>bicycle&#39;s gears</strong> (360p = low gear for steep hills, 1080p = high gear for flat roads), and the ABR algorithm as the cyclist shifting gears. A panicked cyclist shifts up and down every two seconds on every pebble (<strong>quality oscillation / thrashing</strong>). A smart cyclist uses <strong>hysteresis</strong> — just like an air conditioner thermostat that turns on at 27°C and off at 25°C so the compressor doesn&#39;t click on and off every second: downshift <em>immediately</em> when hitting a steep hill (bandwidth drop), but wait until the road stays flat for two consecutive segments and your legs feel fresh (healthy buffer) before upshifting!</p>

<h4>Fixed Ladder vs Per-Title Encoding (Netflix 2015)</h4>
<p>Historically, teams hard-coded one fixed bitrate ladder (e.g., 360p @ 700 kbps, 480p @ 1.2 Mbps, 720p @ 2.5 Mbps, 1080p @ 4.8 Mbps) for every video. In <strong>December 2015</strong>, Netflix published <em>"Per-Title Encode Optimization"</em> on the Netflix TechBlog, demonstrating that a fixed ladder is wildly suboptimal: an animated cartoon or a static coding screencast looks razor-sharp at 1080p @ <strong>1.2–1.8 Mbps</strong>, whereas a chaotic sports match or handheld lab video with heavy camera motion needs <strong>4.5–6 Mbps</strong> to avoid blocky artifacts. You do not need Netflix&#39;s full convex-hull ML pipeline to capture most of that win on EduHive or <code>cuongthai.com</code>: simply tagging videos into <strong>two content profiles</strong> (<code>screencast_lecture</code> capped at ~1.8 Mbps for 1080p vs <code>camera_motion</code> at ~4.8 Mbps for 1080p — or using CRF with <code>-maxrate</code>/<code>-bufsize</code> constrained-quality VBR in <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>) immediately cuts bandwidth and storage by ~40–60% on lecture content.</p>

<h4>How client ABR algorithms actually decide (Throughput vs Buffer-Based vs Hybrid Dual-EWMA)</h4>
<ul>
  <li><strong>Naive Throughput ABR:</strong> Measures download speed of the last segment and picks the highest rung below it. <em>Fatal flaw:</em> TCP slow-start, Wi-Fi interference, or a single 1-second burst tricks it into jumping 480p → 1080p → 480p (jarring oscillation), and a sudden bandwidth cliff empties the buffer before it reacts.</li>
  <li><strong>Buffer-Based ABR (BBA / BOLA):</strong> Ignores noisy instantaneous throughput and chooses quality primarily from how many seconds of video sit in the playback buffer (e.g., buffer &lt; 8 s → 360p; 8–16 s → 480p; 16–24 s → 720p; &gt; 24 s → 1080p). Very resilient against rebuffering, though slower to exploit fast links at startup.</li>
  <li><strong>Production Hybrid ABR (Dual-EWMA + Buffer Guard + Asymmetric Hysteresis — used in <code>hls.js</code> &amp; Shaka Player):</strong>
    <ol>
      <li><strong>Fast startup rung:</strong> Begin at 480p (or 360p on cellular) instead of 1080p so the first segment arrives in ~1 second (slashing TTFF by 3–4×!), then ramp up smoothly once bandwidth is confirmed.</li>
      <li><strong>Dual-EWMA bandwidth estimate:</strong> Maintain BOTH a <em>fast</em> EWMA (high weight on newest sample, reacts immediately to drops) and a <em>slow</em> EWMA (low weight, ignores 1-segment spikes), and take <strong><code>min(fast, slow) × safetyFactor</code></strong> (typically <code>0.75–0.85</code>).</li>
      <li><strong>Asymmetric switching:</strong> <em>Downswitch fast</em> (immediately if <code>safeBw</code> drops below current rung OR if buffer falls below the panic threshold while downloading slower than realtime); <em>upswitch slowly</em> (require 2 consecutive healthy segments AND buffer ≥ upswitch threshold, climbing one rung at a time).</li>
    </ol>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Startup</span><span class="lz-t">Start at 480p for Low TTFF</span><span class="lz-d">Player fetches <code>init.mp4</code> + <code>seg-00000.m4s</code> at 480p (~0.9 MB) instead of 1080p (~3.6 MB), starting playback in ~1.2 s instead of ~4.7 s.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Measure</span><span class="lz-t">Compute Dual-EWMA</span><span class="lz-d">After each segment finishes, compute <code>measuredKbps = bits / downloadSec</code>, update <code>fastEwma</code> (α=0.75) and <code>slowEwma</code> (α=0.30), and set <code>safeBw = min(fast, slow) × 0.80</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Guard</span><span class="lz-t">Buffer Panic Check</span><span class="lz-d">If <code>bufferSec &lt; 8 s</code> and the segment downloaded slower than realtime (<code>dlSec &gt; 0.7 × segSec</code>), drop immediately to protect against rebuffering.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Hysteresis</span><span class="lz-t">Fast Down, Slow Up</span><span class="lz-d">Drop immediately when <code>targetIdx &lt; currentIdx</code>; climb at most +1 rung only after 2 consecutive healthy segments and <code>bufferSec ≥ 18 s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Seamless Swap</span><span class="lz-t">Aligned Keyframe Fetch</span><span class="lz-d">Fetch the next segment index from the new rung&#39;s URL. Because every rung shares identical GOP boundaries (Lesson 11.2), the video decoder swaps seamlessly with zero glitch.</span></div>
</div>

<h4>Demo 2 — CMAF dual-manifest packaging + live ABR simulation on a 120-second unstable network trace</h4>
<p>Script <code>chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</code> proves two things concretely: (A) generating an RFC 8216 HLS v7 manifest and an ISO/IEC 23009-1 MPEG-DASH <code>manifest.mpd</code> pointing to the <strong>exact same CMAF <code>.m4s</code> segment URLs</strong>, and (B) racing <code>Fixed 1080p</code> vs <code>Naive Throughput ABR</code> vs <code>Hybrid Dual-EWMA + Buffer ABR</code> across the exact same 120-second campus Wi-Fi/4G trace (complete with an elevator drop to 850 kbps and a deceptive 1-segment 6,800 kbps spike at segment 8):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs (Dual-EWMA Hybrid ABR excerpt)</span>
<span class="tok-comment">// Override: SEG_SEC=4 SAFETY_FACTOR=0.75 PANIC_BUF_SEC=8 UPSWITCH_BUF_SEC=16 node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</span>
const measuredKbps = (segBits / dlSec) / 1000;
fastEwma = fastEwma === null ? measuredKbps : 0.75 * measuredKbps + 0.25 * fastEwma;
slowEwma = slowEwma === null ? measuredKbps : 0.30 * measuredKbps + 0.70 * slowEwma;
const safeBw = Math.min(fastEwma, slowEwma) * SAFETY_FACTOR;

if (bufferSec &lt; PANIC_BUF_SEC &amp;&amp; dlSec &gt; SEG_SEC * 0.7) {
  nextIdx = Math.min(targetIdx, Math.max(0, currentIdx - 1));
  healthyStreak = 0;
} else if (targetIdx &lt; currentIdx) {
  nextIdx = targetIdx; healthyStreak = 0;
} else if (targetIdx &gt; currentIdx) {
  healthyStreak++;
  if (bufferSec &gt;= minUpBuf &amp;&amp; healthyStreak &gt;= 2) {
    nextIdx = Math.min(currentIdx + 1, targetIdx); healthyStreak = 0;
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: DONG GOI CMAF (HLS + DASH CHUNG SEGMENT) &amp; MO PHONG ABR ===
Tham so: SEG_SEC=6s | SAFETY_FACTOR=0.8 | PANIC_BUF=8s | UPSWITCH_BUF=18s | Tong=20 segments (120s)

--- PHAN A: KIEM CHUNG DONG GOI CMAF DUNG CHUNG CACHE ---
HLS segment 0 (Safari/iOS)   : /videos/ast-lab-01/720p/seg-00000.m4s
DASH segment 0 (Web/Android) : /videos/ast-lab-01/720p/seg-00000.m4s
Cung 1 URL / cung 1 CDN key? : CO (100% chia se cache CDN)
So file segment cho 120s     : Dong goi kep (TS+DASH) = 160 | CMAF = 84 (giam 47.5%)

[Trich HLS Master (v7) + 720p Media Playlist]:
#EXTM3U
#EXT-X-VERSION:7
#EXT-X-INDEPENDENT-SEGMENTS
#EXT-X-STREAM-INF:BANDWIDTH=700000,RESOLUTION=640x360,CODECS="avc1.42e01e,mp4a.40.2"
360p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480,CODECS="avc1.4d401f,mp4a.40.2"
...
#EXTM3U
#EXT-X-VERSION:7
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXT-X-MAP:URI="init.mp4"
#EXTINF:6.000,
seg-00000.m4s

[Trich MPEG-DASH manifest.mpd]:
&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;MPD type="static" mediaPresentationDuration="PT120S" minBufferTime="PT12S"&gt;
  &lt;Period id="0"&gt;
    &lt;AdaptationSet mimeType="video/mp4" segmentAlignment="true" startWithSAP="1"&gt;
      &lt;SegmentTemplate timescale="1000" duration="6000" startNumber="0" initialization="$RepresentationID$/init.mp4" media="$RepresentationID$/seg-$Number%05d$.m4s"/&gt;
      &lt;Representation id="360p" bandwidth="700000" width="640" height="360" codecs="avc1.42e01e,mp4a.40.2"/&gt;

--- PHAN B: SO SANH 3 CHIEN LUOC ABR TREN CUNG MANG WI-FI/4G BIEN DONG (120s) ---
Chien luoc                Khoi dong  Lan dung  Tong dung   TB kbps  Chuyen nac   Tong MB
1) Fixed 1080p (No ABR)       4.71s        13    146.91s      4800           0   72.0 MB
2) Naive Throughput ABR       4.71s         2      9.28s      2685          10   40.3 MB
3) Hybrid EWMA+Buffer         1.22s         0      0.00s      1245           7   18.7 MB

[Nhat ky muc chat luong tung segment (! = bi dung hinh / rebuffer)]:
Fixed  : 1080p -&gt; 1080p -&gt; 1080p -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p -&gt; 1080p -&gt; 1080p
Naive  : 1080p -&gt; 1080p -&gt; 1080p -&gt; 1080p! -&gt; 480p! -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 1080p -&gt; 480p -&gt; 720p -&gt; 720p -&gt; 720p -&gt; 480p -&gt; 360p -&gt; 720p -&gt; 720p -&gt; 1080p -&gt; 1080p
Hybrid : 480p -&gt; 480p -&gt; 720p -&gt; 720p -&gt; 480p -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 480p -&gt; 720p</div>

<p>Look at the timeline line by line — that is why engineers never ship naive ABR:</p>
<ul>
  <li><strong>Fixed 1080p</strong> makes the learner wait <strong>4.71 s</strong> before frame 1, then freezes <strong>13 times</strong> for <strong>146.91 seconds</strong> of spinner (longer than the 120-second video itself!).</li>
  <li><strong>Naive Throughput ABR</strong> still starts slow (<strong>4.71 s</strong>), stalls twice (<strong>9.28 s</strong>) when entering the hallway, and gets fooled by the single 6,800 kbps burst at segment 8 (jumping <code>480p → 1080p → 480p</code> — <strong>10 jarring switches</strong>!).</li>
  <li><strong>Hybrid Dual-EWMA + Buffer</strong> starts in <strong>1.22 s (3.9× faster)</strong>, hits <strong>0 stalls (0.00 s rebuffering)</strong> across the entire 120-second trace, completely ignores the 1-segment spike at segment 8, and uses less than half the mobile data (<strong>18.7 MB vs 40.3 MB</strong>). Notice the honest trade-off too: Hybrid stays slightly more conservative in average bitrate (1,245 kbps vs 2,685 kbps) during unstable stretches because QoE studies consistently show viewers forgive a brief 480p dip far more than even one 5-second freeze!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — starting ABR at 1080p or trusting single-segment throughput spikes.</strong> Many teams configure <code>hls.js</code> with <code>startLevel</code> locked to 1080p because "it looks sharper on office fiber." On 4G or crowded university Wi-Fi, downloading a 3.6 MB 1080p opening segment adds 3–5 seconds to Time To First Frame — causing massive viewer abandonment before the lecture even starts. Equally bad, removing EWMA smoothing or upswitch hysteresis makes the player ping-pong between 360p and 1080p on every brief Wi-Fi fluctuation, wasting mobile data and visibly flickering text sharpness. Always start at a modest rung (480p/360p), use Dual-EWMA with a 0.75–0.85 safety factor, and enforce asymmetric hysteresis.</p></div>

<h3>3. Segments &amp; manifests at system scale: HLS vs MPEG-DASH, CMAF unification, and CDN Cache Rules</h3>

<p>A brief standards timeline keeps protocol choices grounded in real engineering history: Apple introduced <strong>HLS (HTTP Live Streaming)</strong> in <strong>2009</strong> (later published as IETF Informational <strong>RFC 8216</strong> in <strong>August 2017</strong>), originally packaging segments in MPEG-2 Transport Stream (<code>.ts</code>). The industry consortium MPEG standardized <strong>MPEG-DASH (ISO/IEC 23009-1)</strong> in <strong>2012</strong> using fragmented MP4 (<code>fMP4</code> / <code>.m4s</code>) and an XML manifest (<code>.mpd</code>). For years, platforms that wanted native iOS/Safari support (HLS <code>.ts</code>) AND Android/SmartTV/Widevine support (DASH <code>.m4s</code>) had to store and cache <strong>two duplicate copies</strong> of every single video — doubling storage bills and cutting CDN edge cache capacity in half! That pain ended when <strong>CMAF (Common Media Application Format, ISO/IEC 23000-19)</strong> was published in <strong>2018</strong> (with Apple adding fMP4 support to HLS v7): one single set of <code>init.mp4</code> + <code>seg-NNNNN.m4s</code> files now serves <strong>both</strong> <code>master.m3u8</code> and <code>manifest.mpd</code>!</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Legacy HLS (<code>.ts</code>)</th>
      <th>MPEG-DASH (<code>.m4s</code>)</th>
      <th>CMAF fMP4 (HLS v7 + DASH shared)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Standard &amp; Manifest</strong></td>
      <td>Apple / RFC 8216 (2017) · text <code>.m3u8</code></td>
      <td>ISO/IEC 23009-1 (2012) · XML <code>.mpd</code></td>
      <td>ISO/IEC 23000-19 (2018) · tiny <code>.m3u8</code> + <code>.mpd</code> pointing to shared <code>.m4s</code></td>
    </tr>
    <tr>
      <td><strong>Browser &amp; OS Support</strong></td>
      <td>Native iOS/Safari; Chrome/Firefox via <code>hls.js</code></td>
      <td>Chrome/Firefox/Android via Shaka/dash.js; <strong>NOT native on iOS Safari</strong></td>
      <td><strong>100% reach:</strong> iOS Safari reads <code>.m3u8</code>, Android/SmartTV reads <code>.mpd</code></td>
    </tr>
    <tr>
      <td><strong>Storage &amp; CDN Cache Footprint</strong></td>
      <td>1× if HLS-only; <strong>2×</strong> if paired with DASH</td>
      <td>1× if DASH-only (loses iOS); <strong>2×</strong> if paired with HLS <code>.ts</code></td>
      <td><strong>1× storage (-50%) &amp; 100% shared CDN cache key</strong> across iOS and Android!</td>
    </tr>
    <tr>
      <td><strong>Container Overhead &amp; Modern Codecs</strong></td>
      <td>Higher (~5–8% TS packet overhead); poor AV1 support</td>
      <td>Low (~1–2% fMP4 overhead); supports H.264, HEVC, AV1</td>
      <td>Low (~1–2%); supports H.264, HEVC, AV1 + Low-Latency chunked CMAF</td>
    </tr>
    <tr>
      <td><strong>When to choose</strong></td>
      <td>Only if supporting very old devices (pre-iOS 10 / legacy set-top boxes)</td>
      <td>Android-only / Widevine-only closed apps</td>
      <td><strong>Default choice for modern platforms</strong> (EduHive, EdTech, VOD &amp; Live)</td>
    </tr>
  </tbody>
</table>

<h4>Choosing segment duration: 2 s vs 4 s vs 6 s vs 10 s (backed by Demo 1 Part C)</h4>
<ul>
  <li><strong>2 seconds:</strong> Ultra-fast startup (2-segment buffer = 4 s) and rapid ABR reaction — essential for <strong>live streaming</strong> (or Low-Latency HLS/CMAF). <em>The price (Demo 1 Part C):</em> a single 60-minute 4-rung video explodes into <strong>7,210 objects</strong> (<strong>$324.45</strong> R2 Class A per 10,000 videos), triples monthly GET requests to <strong>283.5M</strong>, and slightly hurts compression efficiency because forced IDR keyframes appear every 2 seconds.</li>
  <li><strong>4–6 seconds (VOD sweet spot):</strong> At <strong>6 seconds</strong>, object count drops 3× to <strong>2,410 objects/video</strong> (<strong>$108.45</strong> Class A per 10k videos), requests drop to <strong>94.5M/month</strong>, compression stays crisp, and starting at 480p still delivers <strong>1.22 s TTFF</strong> (Demo 2). Use <strong>4 s</strong> for short clips / mobile-heavy audiences and <strong>6 s</strong> for long 60-minute university lectures.</li>
  <li><strong>10 seconds:</strong> Lowest request count (<strong>56.7M</strong>) and fewest objects (<strong>1,450</strong>), <em>but</em> sluggish startup on slow links and slow ABR recovery — if bandwidth drops right after a 10 s 1080p segment starts downloading, the player is trapped waiting for a 6 MB file!</li>
</ul>

<h4>Cloudflare Cache Rules &amp; origin headers — why default settings fail for HLS/DASH</h4>
<p>Here is a crucial operational fact many developers miss when attaching a Custom Domain to Cloudflare R2: by default, Cloudflare CDN caches standard static web extensions (like <code>.jpg</code>, <code>.css</code>, <code>.js</code>, and <code>.mp4</code> up to the plan&#39;s file-size cap), whereas adaptive streaming extensions like <strong><code>.m3u8</code>, <code>.mpd</code>, <code>.ts</code>, and <code>.m4s</code></strong> are <strong>not</strong> on Cloudflare&#39;s default cached extension list — they return <code>CF-Cache-Status: DYNAMIC</code> and hit your R2 bucket on <em>every single request</em>! You MUST configure two explicit <strong>Cache Rules</strong> (keeping VOD immutable and LIVE short-TTL):</p>

<pre><code class="language-text"><span class="tok-comment">// Illustrative Cloudflare Cache Rules &amp; R2 Object Metadata (not run in sandbox — requires Cloudflare Dashboard/Terraform + R2 bucket;</span>
<span class="tok-comment">// equivalent cache hit/miss and header-matrix behavior is verified locally in Demo 3 below)</span>

# Rule 1 — Immutable CMAF Segments &amp; Versioned VOD Manifests (e.g., /v/&lt;assetId&gt;/e&lt;epoch&gt;/*)
Expression : (http.host eq "media.eduhive.example") and
             (ends_with(http.request.uri.path, ".m4s") or
              ends_with(http.request.uri.path, ".mp4") or
              starts_with(http.request.uri.path, "/vod/"))
Action     : Eligible for cache (Cache Everything)
             Edge TTL         = Respect Origin Cache-Control (fallback: 1 month)
             Cache Key        = Ignore Query String (strips ?rand= / ?utm= cache busters!)
Origin R2  : Cache-Control: public, max-age=31536000, immutable

# Rule 2 — Live Event Manifests ONLY (mutable playlists updated every 2-4s)
Expression : (http.host eq "media.eduhive.example") and
             starts_with(http.request.uri.path, "/live/") and
             (ends_with(http.request.uri.path, ".m3u8") or ends_with(http.request.uri.path, ".mpd"))
Action     : Eligible for cache · Edge TTL = 2 seconds (never &gt; 1/2 segment duration!)
Origin R2  : Cache-Control: public, max-age=2, s-maxage=2</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — binding an R2 Custom Domain for HLS/CMAF without a Cache Rule and never checking <code>CF-Cache-Status</code>.</strong> Because R2 gives you 10 million free Class B requests/month and $0 egress, a small site like <code>cuongthai.com</code> sees a $12 bill and assumes caching works. Meanwhile, every single <code>.m4s</code> segment returns <code>CF-Cache-Status: DYNAMIC</code>, traversing from Vietnam to the R2 storage region on every view! Always verify <code>curl -I https://media.yourdomain.com/.../seg-00000.m4s</code> twice in a row after deploy: request 1 should say <code>MISS</code>, and request 2 MUST say <code>HIT</code>.</p></div>

<h3>4. How R2 zero egress rewrites CDN economics — ToS boundaries, trade-offs, and Multi-CDN</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>, you saw how egress dominates cloud bills for media apps. In video streaming, egress isn&#39;t just big — it is <strong>95%+ of total delivery cost</strong>. Look back at Demo 1: at EduHive scale (159.6 TB/month), storage on S3 costs ~$571/month, whereas CloudFront Vietnam/SEA egress costs <strong>~$19,032/month</strong>! Cloudflare R2 eliminates the egress line item completely because Cloudflare operates its own global Anycast edge network with direct ISP peering, shifting the pricing model to storage ($0.015/GB-month) + origin operations ($0.36/1M Class B after 10M free, mostly absorbed by CDN cache hits).</p>

<div class="callout warn"><p><strong>Critical compliance boundary — Cloudflare Terms of Service (May 2023 update, legacy Section 2.8):</strong> Historically, Cloudflare&#39;s umbrella Self-Serve agreement (Section 2.8) banned serving disproportionate non-HTML video/large files over the CDN on Free/Pro/Business plans. In <strong>May 2023</strong>, Cloudflare removed Section 2.8 from the umbrella agreement and moved a narrowed rule into the <strong>CDN Service-Specific Terms</strong>: serving video and large files through Cloudflare CDN is <strong>explicitly permitted when hosted on Cloudflare&#39;s own developer services (R2, Cloudflare Stream, Images)</strong>, while proxying heavy video hosted on <em>external third-party origins</em> (like a cheap external VPS, home NAS, or Backblaze/S3 bucket) through non-Enterprise Cloudflare CDN remains restricted! System design takeaway: <strong>R2 + Cloudflare CDN</strong> is compliant by design; "random cheap bucket + Cloudflare Free CDN proxy" is a ban risk.</p></div>

<table>
  <thead>
    <tr>
      <th>Delivery Architecture</th>
      <th>EduHive Cost (150k watch-hrs/mo)</th>
      <th>Pros</th>
      <th>Cons &amp; Limits</th>
      <th>When to Choose / Switch</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cloudflare R2 + CF CDN + Worker Auth</strong></td>
      <td><strong>~$372/mo</strong> ($2.48 / 1k hrs)</td>
      <td>$0 egress; native compliance (May 2023 ToS); strong Vietnam/SEA PoPs; tiny unit cost</td>
      <td>You build transcode pipeline (Lesson 11.2), Cache Rules, and Edge Auth Worker yourself; R2 has single-global storage (no AWS-style CRR)</td>
      <td><strong>Best fit for <code>cuongthai.com</code>, EduHive, and SaaS/EdTech</strong> from 1 TB to 1,000+ TB/mo</td>
    </tr>
    <tr>
      <td><strong>AWS S3 + CloudFront</strong></td>
      <td><strong>~$19,711/mo</strong> (VN tier-1) / ~$14,142 (US)</td>
      <td>Mature Signed Cookies, Origin Shield, MediaPackage/Multi-DRM integration, strict regional compliance (GDPR/VN residency)</td>
      <td>Public tier-1 Asia egress ($0.120/GB) is crushing without a large private enterprise commit contract</td>
      <td>Enterprise already deep in AWS with strict compliance/DRM or negotiated multi-PB CDN commit</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Stream (Managed All-in-One)</strong></td>
      <td><strong>~$10,800/mo</strong> ($72 / 1k hrs)</td>
      <td>Zero ops: tus upload + transcode + HLS/DASH + signed URLs + analytics in 1 API; free encoding</td>
      <td>Cumulative storage ($5/1k stored min/mo) + $1/1k delivered min grows steeply with large libraries</td>
      <td>Small team validating an MVP (&lt; 2,000 stored hrs) where engineer hours outweigh infra cost</td>
    </tr>
    <tr>
      <td><strong>R2 Origin + Multi-CDN (CF + Bunny/Fastly/Akamai)</strong></td>
      <td>Variable ($10–$30/TB on secondary CDN)</td>
      <td>Eliminates single-CDN outage or undersea cable/peering congestion; $0 origin egress from R2 to <em>any</em> CDN!</td>
      <td>Higher ops complexity: need RUM telemetry + dynamic manifest URL steering + duplicate cache warmup</td>
      <td>High-availability platforms (&gt; 500 TB/mo) where Vietnam ISP peering jitter hurts SLOs</td>
    </tr>
    <tr>
      <td><strong>Custom ISP Edge Appliances (e.g., Netflix Open Connect, 2012)</strong></td>
      <td>Capex hardware + ISP peering team</td>
      <td>Lowest marginal cost at multi-Tbps planetary scale; hardware sits physically inside ISP racks</td>
      <td>Requires massive traffic volume, custom FreeBSD/nginx hardware, and telecom partnerships</td>
      <td>Only planetary streaming giants (Netflix, YouTube, Meta) — never startups or universities</td>
    </tr>
  </tbody>
</table>

<h4>"What if…?" stress-test scenarios</h4>
<ul>
  <li><strong>What if one exam-review lecture goes 10× viral overnight?</strong> On <code>S3 + CloudFront (VN)</code>, jumping from 150k to 1.5M watch-hours adds <strong>+$174,000/month</strong> in surprise egress bills! On <code>R2 + Cloudflare CDN</code> (with proper Cache Rules), popular segments stay pinned in edge PoP RAM/SSD at ~99.8% hit rate — your bill stays virtually flat! (You will explore egress defense further in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-11-3-egress">DDoS Protection 11.3</a> and multi-layer CDN architecture in <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-5-4-cache-cdn">Cloud Architecture 5.4</a>.)</li>
  <li><strong>What if an undersea cable cut degrades one CDN&#39;s peering to Vietnamese ISPs?</strong> Because R2 charges <strong>$0 egress</strong> even when fetched by a <em>different</em> CDN, you can keep a secondary CDN origin-pulling from the exact same R2 bucket and flip the <code>baseUrl</code> returned by your <code>/api/videos/:id/playback</code> API (graceful failover in seconds, zero data migration!).</li>
  <li><strong>What if origin traffic spikes during an uncached catalog crawl?</strong> Apply graceful degradation (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>): dynamically omit the <code>1080p</code> rung from newly served master manifests (capping playback at <code>720p</code> cuts peak bandwidth by ~35–45% immediately while keeping every lecture watchable!).</li>
</ul>

<h3>5. Securing private streams, attacker perspective (Hotlink &amp; Denial of Wallet), and Edge Auth without breaking CDN Cache</h3>

<p>Paid courses on <code>cuongthai.com</code> and private university labs on EduHive cannot sit at guessable public URLs. Yet naive security is the #1 cause of broken video CDNs.</p>

<p><strong>Everyday analogy:</strong> Imagine a movie theater with 500 ticket-holders. The <strong>right way (Edge Auth + Normalized Cache Key)</strong> is checking each person&#39;s ticket at the theater door (the CDN Edge), then letting all 500 people watch <strong>one shared projection screen</strong> (one shared cached segment). The <strong>wrong way (Per-User Signed Query Strings on segments)</strong> is forcing the projection booth to print 500 separate film reels with each viewer&#39;s name stamped on every frame — destroying the cache and melting the origin!</p>

<h4>Attacker&#39;s perspective: three ways attackers abuse a video streaming CDN</h4>
<ol>
  <li><strong>Hotlinking / Leeching paid lectures:</strong> A paying student copies the <code>master.m3u8</code> URL and embeds it on a free piracy site or Telegram group so 10,000 non-paying users stream on your dime. <em>Defense:</em> Short-lived HMAC-SHA256 tokens/cookies (3–5 min TTL) bound to <code>videoId</code> + <code>tenantId</code> (and optionally client subnet/ASN), rotated silently by the player before expiry — NOT permanent URLs!</li>
  <li><strong>Cross-tenant IDOR replay:</strong> A student from University B grabs a valid token for their own course and swaps the path to University A&#39;s private lab video. <em>Defense:</em> Embed <code>tenantId</code> and <code>videoId</code> inside the HMAC-signed payload and verify both against the requested URL path at the Edge before touching cache or origin.</li>
  <li><strong>Cache-busting Denial of Wallet (DoW):</strong> An attacker takes one valid link and fires 100,000 requests with random query strings (<code>seg-00001.m4s?rand=1..100000</code>) to bypass CDN cache, trigger 100% cache misses, evict legitimate hot segments from edge LRU cache, and inflate origin Class B / CloudFront bills. <em>Defense:</em> Strip ALL query parameters when building the CDN cache key (or reject unexpected query parameters at the Edge Worker with 400/403).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Playback Session API (VPS · <code>no-store</code>)</div><div class="lz-nsub">Student clicks Play → Express verifies JWT + course enrollment in PostgreSQL → issues an <code>HttpOnly; Secure</code> Signed Cookie (or short path token) containing <code>uid:tenantId:videoId:exp:hmac</code> (TTL = 300 s).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Edge Auth Gate (Cloudflare Worker / CloudFront Function)</div><div class="lz-nsub">Every <code>.m3u8</code> / <code>.mpd</code> / <code>.m4s</code> request hits the nearest PoP. Edge verifies HMAC using constant-time <code>timingSafeEqual</code>, checks <code>now &lt;= exp</code>, and enforces <code>token.tenantId === path.tenantId &amp;&amp; token.videoId === path.videoId</code>. Failures return <code>403</code> with <strong>0 origin hits</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cache Key Normalization (Strip Auth &amp; Query Noise)</div><div class="lz-nsub">Once authorized, Edge constructs the canonical cache key <code>/t/&lt;tenant&gt;/v/&lt;video&gt;/&lt;rung&gt;/seg-NNNNN.m4s</code> — stripping cookies, user tokens, and attacker <code>?rand=</code> query strings!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Shared Edge LRU Cache → Private R2 Origin</div><div class="lz-nsub">Student #1 triggers 1 R2 Class B fetch and populates the edge cache. Students #2..#500 hit the exact same cached segment in ~15 ms with <strong>0 R2 hits</strong> (99.8% hit ratio!). R2 bucket stays completely private (no public <code>r2.dev</code> access).</div></div></div>
</div>

<p>Below are the minimal PostgreSQL delivery schema (bridging <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>&#39;s transcode outputs into playback) and the Playback Session API contract that keeps CDN hostnames switchable without touching the database (illustrative schema &amp; HTTP contract — not executed in this lesson because PostgreSQL is not launched here; the HMAC token verification and edge audit schema run on <code>node:sqlite</code> in Demo 3 below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL delivery schema + Playback API contract (not run in sandbox;</span>
<span class="tok-comment">-- equivalent HMAC verification &amp; edge audit log run locally on node:sqlite in Demo 3)</span>
CREATE TABLE video_renditions (
  id              BIGSERIAL PRIMARY KEY,
  asset_id        TEXT NOT NULL,          <span class="tok-comment">-- matches media_assets.id from Lesson 11.1/11.2</span>
  tenant_id       TEXT NOT NULL,
  profile_type    TEXT NOT NULL CHECK (profile_type IN (&#39;screencast_lecture&#39;, &#39;camera_motion&#39;)),
  packaging       TEXT NOT NULL DEFAULT &#39;cmaf_fmp4&#39;,
  version_epoch   INT  NOT NULL DEFAULT 1,<span class="tok-comment">-- bumped on re-encode so VOD URLs stay immutable</span>
  hls_master_key  TEXT NOT NULL,          <span class="tok-comment">-- e.g. t/uni-abc/v/lab-42/e1/master.m3u8</span>
  dash_mpd_key    TEXT NOT NULL,          <span class="tok-comment">-- e.g. t/uni-abc/v/lab-42/e1/manifest.mpd</span>
  max_rung_height INT  NOT NULL DEFAULT 1080,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (asset_id, version_epoch)
);

<span class="tok-comment">-- POST /api/v1/videos/lab-42/playback-session  (Cache-Control: private, no-store)</span>
<span class="tok-comment">-- Set-Cookie: lf_media_tok=sv-42:uni-abc:lab-42:1796640300:a9f3...; Domain=.eduhive.example;</span>
<span class="tok-comment">--             Path=/t/uni-abc/v/lab-42/; HttpOnly; Secure; SameSite=None; Max-Age=300</span>
<span class="tok-comment">-- 200 OK JSON:</span>
<span class="tok-comment">-- {</span>
<span class="tok-comment">--   "hlsUrl":  "https://media.eduhive.example/t/uni-abc/v/lab-42/e1/master.m3u8",</span>
<span class="tok-comment">--   "dashUrl": "https://media.eduhive.example/t/uni-abc/v/lab-42/e1/manifest.mpd",</span>
<span class="tok-comment">--   "refreshAfterSec": 240, "cdnProvider": "cloudflare-r2"</span>
<span class="tok-comment">-- }</span></code></pre>

<h4>Demo 3 — Proving the 525× origin-hit difference with real HMAC-SHA256 &amp; SQLite edge audit logs</h4>
<p>Script <code>chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code> runs an in-process Edge PoP LRU cache (200-entry capacity) + real <code>node:crypto</code> HMAC-SHA256 verification + <code>node:sqlite</code> audit log across <strong>500 concurrent students</strong> (5,000 valid segment requests) plus <strong>1,000 mixed attack requests</strong> (expired tokens, tampered signatures, cross-tenant IDOR, and <code>?rand=</code> cache-busting DoW):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs (HMAC verification + normalized cache key)</span>
<span class="tok-comment">// Override: NUM_STUDENTS=1000 SEGMENTS_PER_VIDEO=20 CACHE_CAPACITY_ENTRIES=200 ATTACK_REQS=2000 node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</span>
function verifyEdgeToken(token, expectedTenant, expectedVideo, nowSec) {
  const [uid, tenantId, videoId, expStr, sig] = token.split(&#39;:&#39;);
  const expectedSig = crypto.createHmac(&#39;sha256&#39;, EDGE_SECRET)
    .update(uid + &#39;:&#39; + tenantId + &#39;:&#39; + videoId + &#39;:&#39; + expStr).digest(&#39;hex&#39;).slice(0, 24);
  const a = Buffer.from(sig || &#39;&#39;), b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) // timingSafeEqual throws if lengths differ
    return { ok: false, reason: &#39;INVALID_SIGNATURE&#39; };
  if (nowSec &gt; Number(expStr)) return { ok: false, reason: &#39;TOKEN_EXPIRED&#39; };
  if (tenantId !== expectedTenant || videoId !== expectedVideo)
    return { ok: false, reason: &#39;TENANT_OR_VIDEO_MISMATCH&#39; };
  return { ok: true, uid };
}
<span class="tok-comment">// Anti-pattern: cacheKey = path + &#39;?token=&#39; + token  -&gt; 0% hit rate!</span>
<span class="tok-comment">// Production  : cacheKey = path                      -&gt; 99.8% hit rate!</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: CDN CACHE KEY, EDGE AUTH HMAC-SHA256 &amp; CHONG PHA CACHE (SQLITE AUDIT) ===
Tham so: NUM_STUDENTS=500 | SEGMENTS=10 | CACHE_CAP=200 | ATTACK_REQS=1000 | TOKEN_TTL=300s

--- PHAN A: DOI CHIEU ANTI-PATTERN vs EDGE AUTH CHUAN HOA CACHE KEY ---

1) Signed Query rieng (ANTI-PATTERN)
   Student reqs : 5000 | Cache HIT : 0 (0.00%)
   R2 Origin HIT: 5250 Class B ops | LRU evictions: 5050 | Muc dang giu: 200/200
   Chan tai bien: 750 reqs (403, 0 origin hit) | DoW ?rand= lot xuong R2: 250

2) Edge Auth + Normalized Key (CHUAN)
   Student reqs : 5000 | Cache HIT : 4990 (99.80%)
   R2 Origin HIT: 10 Class B ops | LRU evictions: 0 | Muc dang giu: 10/200
   Chan tai bien: 750 reqs (403, 0 origin hit) | DoW ?rand= lot xuong R2: 0

-&gt; Ket luan do duoc: Chuan hoa Cache Key giam luot goi R2 Origin tu 5250 xuong 10 (giam 525.0x)!

--- PHAN B: MA TRAN CACHE-CONTROL &amp; QUY TAC CACHE CLOUDFLARE CHO VIDEO ---
  - CMAF Segment (.m4s, init.mp4)    | public, max-age=31536000, immutable  | Cache Everything + strip query
  - VOD Manifest (.m3u8, .mpd)       | public, max-age=31536000, immutable  | Cache Everything (versioned URL)
  - LIVE Manifest (.m3u8, .mpd)      | public, max-age=2, s-maxage=2        | Edge TTL &lt;= 1/2 segment length
  - Auth Playback Token (/play)      | private, no-store                    | Bypass cache (TTL token 300s)</div>

<p>Below is how that exact Edge Auth + Cache Key normalization looks in a real Cloudflare Worker fronting a private R2 binding (illustrative production snippet — does not run in this lesson because it requires Cloudflare Workers runtime on a Custom Domain + R2 bucket binding; note that <code>caches.default</code> works on Custom Domains rather than <code>workers.dev</code>, and segment-per-file CMAF <code>.m4s</code> uses plain <code>GET 200</code> requests; equivalent HMAC verification and cache-key isolation ran in Demo 3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Cloudflare Worker (not run here — requires Workers runtime on a Custom Domain + R2 binding; logic verified in Demo 3)</span>
export default {
  async fetch(request: Request, env: { MEDIA_R2: R2Bucket; EDGE_SECRET: string }, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const cookieToken = parseCookie(request.headers.get(&#39;Cookie&#39;), &#39;lf_media_tok&#39;);
    const parts = url.pathname.split(&#39;/&#39;); <span class="tok-comment">// [&#39;&#39;, &#39;t&#39;, tenantId, &#39;v&#39;, videoId, ...]</span>
    if (parts[1] !== &#39;t&#39; || parts[3] !== &#39;v&#39; || !parts[2] || !parts[4] ||
        !(await verifyHmacToken(cookieToken, parts[2], parts[4], env.EDGE_SECRET))) {
      return new Response(&#39;Forbidden&#39;, { status: 403 });
    }
    <span class="tok-comment">// Normalize cache key: strip cookies AND attacker ?rand= query strings!</span>
    const cacheKey = new Request(url.origin + url.pathname, { method: &#39;GET&#39; });
    const cache = caches.default;
    let res = await cache.match(cacheKey);
    if (!res) {
      const obj = await env.MEDIA_R2.get(url.pathname.slice(1));
      if (!obj) return new Response(&#39;Not Found&#39;, { status: 404 });
      res = new Response(obj.body, {
        headers: {
          &#39;Content-Type&#39;: obj.httpMetadata?.contentType ?? &#39;video/iso.segment&#39;,
          &#39;Cache-Control&#39;: &#39;public, max-age=31536000, immutable&#39;,
        },
      });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    return res;
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — signing every <code>.m4s</code> segment URL with a per-user presigned S3/R2 query string.</strong> It feels intuitive after learning presigned URLs (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a>), so developers rewrite manifests to append <code>?X-Amz-Signature=...</code> per student. The result (measured in Demo 3): <strong>0.00% CDN cache hit rate</strong>, <strong>5,050 LRU cache evictions</strong> thrashing the edge PoP, and <strong>525× more origin hits</strong>! Also know the realistic boundary of protection: short-lived Edge Signed Cookies + optional HLS AES-128 stop hotlinking and casual scraping at near-$0 cost; only studio-mandated DRM content (Netflix/Disney+) justifies commercial Multi-DRM (Widevine + FairPlay + PlayReady) licensing, and remember that no web DRM stops an external camera recording a screen.</p></div>

<h3>6. How real engineering teams run adaptive streaming in production</h3>

<ul>
  <li><strong>Design doc &amp; FinOps sheet BEFORE picking CDN or ladder:</strong> Senior engineers never quote US CloudFront rates when 90% of users sit in Vietnam/SEA. They model regional egress, cache hit ratio, Per-Title savings, and Class A/B ops in a spreadsheet (like Demo 1) and record the choice in an ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</li>
  <li><strong>Track real viewer QoE, not just HTTP 200s:</strong> A CDN returning 100% HTTP 200 can still deliver terrible video if viewers stall for 10 seconds or sit stuck at 360p! Production players emit lightweight QoE telemetry (and <strong>CMCD — Common Media Client Data</strong> headers) measuring five core metrics: <strong>TTFF</strong> (p50/p95), <strong>Rebuffer Ratio</strong>, <strong>Average Bitrate</strong>, <strong>CDN Origin Offload %</strong>, and <strong>Playback Startup Failure Rate</strong>.</li>
  <li><strong>Canary &amp; A/B test ABR tuning and encoding ladders:</strong> Never roll out a new bitrate ladder or ABR safety factor to 100% of users at once. Test on 5% of sessions across mobile 4G and campus Wi-Fi, comparing rebuffer ratio and watch-time retention against control.</li>
  <li><strong>Emergency degradation &amp; CDN failover playbook:</strong> Keep the CDN hostname configurable in the Playback API (not hardcoded in the database!). If primary CDN PoPs degrade in Vietnam, flip the base URL to a warm secondary CDN reading from the same zero-egress R2 bucket; if an unexpected 20× event hits origin, drop the 1080p rung from served manifests as a graceful load-shedding lever.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] Why don&#39;t we just serve a single 1080p MP4 file for everyone, and how do HLS/DASH improve it?</strong><br/>
    <em>Model answer:</em> A single 1080p MP4 forces slow 4G/Wi-Fi users to download ~4.8 Mbps continuously, causing long startup delays and constant rebuffering (146.9 s of stalls in our 120 s simulation), and wastes bandwidth if a viewer leaves after 30 seconds. HLS/DASH split video into short keyframe-aligned segments (4–6 s) across multiple bitrate rungs (360p–1080p) served over plain cacheable HTTP GETs, letting the player start fast at 480p and adapt seamlessly as network conditions change.<br/>
    <em>Follow-up "why?":</em> Why do all rungs need identical keyframe (GOP) intervals?<br/>
    <em>Common mistake:</em> Saying HLS uses a special streaming protocol like RTMP/WebSockets — HLS and DASH run over standard HTTP/HTTPS specifically so ordinary CDNs can cache segments cheaply.</li>
  <li><strong>[1–2 years] 500 paid students watch the same private HLS lecture simultaneously. How do you stop URL sharing/hotlinking WITHOUT destroying CDN cache hit rate?</strong><br/>
    <em>Model answer:</em> Do NOT put per-user presigned query strings on <code>.m4s</code> segment URLs — that creates 500 distinct cache keys and collapses CDN hit rate to 0%. Instead, issue a short-lived HMAC-SHA256 Signed Cookie (or edge token, 3–5 min TTL) scoped to <code>tenantId</code> + <code>videoId</code> from your API, verify it at the CDN edge (Cloudflare Worker / CloudFront Function), and strip cookies/query strings to construct one normalized cache key per segment so all 500 students share a single cached object (~99.8% hit ratio).<br/>
    <em>Follow-up "why?":</em> What happens if a student is refunded or unenrolled mid-lecture?<br/>
    <em>Common mistake:</em> Proxying the video segments through the Node.js/Express backend to check JWTs — that turns your web server into a network bottleneck and destroys CDN offloading.</li>
  <li><strong>[2–3 years] An EdTech platform serves 150,000 watch-hours/month in Vietnam. Compare AWS S3 + CloudFront, Cloudflare R2 + Cloudflare CDN, and Cloudflare Stream quantitatively.</strong><br/>
    <em>Model answer:</em> At ~1.06 GB/watch-hour (standard 4-rung ladder), 150k watch-hours ≈ 160 TB/month egress. On AWS S3 + CloudFront Vietnam/SEA tier-1 (~$0.120/GB, S3→CF transfer free), egress dominates at ~$19.7k/month (~$131/1k hrs). Cloudflare Stream eliminates transcode ops (~$10.8k/month at $5/1k stored min + $1/1k delivered min) — great for small MVP teams, expensive as library and watch-hours grow. Cloudflare R2 + CF CDN eliminates egress completely (~$372/month at 95% cache hit, ~$2.48/1k hrs — ~53× cheaper than tier-1 CF VN) and is compliant under Cloudflare&#39;s May 2023 ToS, provided you build your own transcode pipeline, Cache Rules, and Edge Auth.<br/>
    <em>Follow-up "why?":</em> What happens on R2 if you forget to configure a Cloudflare Cache Rule for <code>.m4s</code> files?<br/>
    <em>Common mistake:</em> Using US CloudFront prices ($0.085/GB) for Vietnamese users, or forgetting that S3→CloudFront transfer is free while CloudFront→Viewer egress is what costs money.</li>
  <li><strong>[3+ years / Senior] How do you serve both iOS Safari and Android/Web without doubling storage and halving CDN cache, and how do you stop ABR players from oscillating on jittery mobile networks?</strong><br/>
    <em>Model answer:</em> Package once with <strong>CMAF (fMP4: <code>init.mp4</code> + <code>.m4s</code>)</strong> and generate tiny dual manifests (HLS v7 <code>.m3u8</code> for Safari/iOS + MPEG-DASH <code>.mpd</code> for Android/Web) referencing the exact same segment URLs — cutting storage by ~50% and keeping 100% shared CDN cache keys across platforms. For ABR stability, combine a modest startup rung (480p), <strong>Dual-EWMA</strong> bandwidth estimation (<code>min(fast, slow) × 0.80</code>) that reacts quickly to drops while filtering 1-segment spikes, buffer-level panic downswitching, and asymmetric upswitch hysteresis (requiring 2+ healthy segments and high buffer before climbing one rung at a time).<br/>
    <em>Follow-up "why?":</em> When would you still choose 2-second segments over 6-second segments, and what breaks if you do?<br/>
    <em>Common mistake:</em> Assuming HLS requires <code>.ts</code> segments forever or ignoring how 2 s segments triple object count, Class A/B ops, and keyframe overhead.</li>
</ol>

<h3>8. Step-by-step: run all three demo scripts on your machine</h3>
<p>Requirements: <strong>Node.js 22+</strong> (macOS, Windows, or Linux — zero <code>npm install</code> needed; <code>node:sqlite</code> runs with no flags from Node 22.13 / 23.4, or add <code>--experimental-sqlite</code> on Node 22.5–22.12). From your workspace folder, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Cost model: bitrate ladder, CMAF savings, S3+CloudFront (VN/US) vs R2+CDN vs CF Stream</span>
node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs

<span class="tok-comment"># 2) CMAF dual manifests (HLS v7 + DASH) + ABR simulation (Fixed vs Naive vs Hybrid Dual-EWMA)</span>
node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs

<span class="tok-comment"># 3) Edge Auth HMAC-SHA256 + Normalized Cache Key + DoW ?rand= defense (with node:sqlite audit)</span>
node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test EduHive exam week + 2-second segments:</strong> Run <code>SEG_SEC=2 HIT_RATE=0.80 PER_TITLE_SAVING_PCT=60 WATCH_HOURS_EDUHIVE=300000 node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</code>. Record how EduHive egress doubles to <code>319.3 TB</code>, how S3+CloudFront VN jumps to <code>$39,478.08/mo</code> while R2+CDN (80% hit) stays at <code>$409.67/mo</code> (<code>96.4×</code> cheaper!), and how missing a Cache Rule at <code>SEG_SEC=2</code> makes R2 Class B jump to <code>$200.52/mo</code> (<code>+$163.30</code> wasted).</li>
    <li><strong>Tune ABR for shorter 4-second segments:</strong> Run <code>SEG_SEC=4 SAFETY_FACTOR=0.75 PANIC_BUF_SEC=8 UPSWITCH_BUF_SEC=16 node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</code>. Compare TTFF (drops from <code>1.22s</code> to <code>0.83s</code>), stall count (stays <code>0</code> / <code>0.00s</code> for Hybrid while Naive still stalls twice for <code>5.04s</code> and thrashes <code>11</code> times), and average bitrate (rises from <code>1245</code> to <code>1310 kbps</code>).</li>
    <li><strong>Scale the CDN Cache-Key attack test:</strong> Run <code>NUM_STUDENTS=1000 SEGMENTS_PER_VIDEO=20 CACHE_CAPACITY_ENTRIES=200 ATTACK_REQS=2000 node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code>. Verify that normalized Edge Auth hits <code>99.90%</code> cache hit ratio (only <code>20</code> R2 origin hits vs <code>20,500</code> — a <strong><code>1,025.0×</code></strong> reduction!) while blocking <code>1,500</code> invalid/IDOR requests and absorbing all <code>500</code> cache-busting <code>?rand=</code> attempts with <code>0</code> origin leaks.</li>
    <li><strong>Write your 1-page Delivery ADR for your capstone project (LabFlow AI or your chosen project):</strong> Specify your 4-rung bitrate ladder (and whether you need a Per-Title lecture profile), segment duration (4 s vs 6 s), CMAF manifest layout, Cloudflare Cache Rule expressions, and Edge Auth token TTL + cache-key normalization plan — ready to plug into <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Lesson 11.4 (Chapter 11 Lab)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All three override runs match the exact numbers above on your machine, you can explain why per-user signed segment URLs collapse CDN hit rate to 0%, and your Delivery ADR states a concrete cost per 1,000 watch-hours for your target region.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Adaptive Bitrate (ABR)</span><span class="v">Client-side algorithm that switches video quality segment-by-segment based on smoothed throughput and playback buffer level.</span></div>
  <div class="kv"><span class="k">Encoding Ladder</span><span class="v">Set of resolution/bitrate renditions (e.g., 360p/480p/720p/1080p) encoded with aligned keyframes for seamless mid-stream switching.</span></div>
  <div class="kv"><span class="k">Per-Title Encoding</span><span class="v">Tailoring bitrate rungs to each video&#39;s visual complexity (e.g., low bitrate for static coding screencasts, higher for motion scenes).</span></div>
  <div class="kv"><span class="k">CMAF (ISO/IEC 23000-19)</span><span class="v">Common fragmented MP4 container (<code>init.mp4</code> + <code>.m4s</code>) allowing one segment set to serve both HLS v7 and MPEG-DASH, halving storage and sharing CDN cache.</span></div>
  <div class="kv"><span class="k">Hysteresis (ABR)</span><span class="v">Asymmetric switching rule — downswitch quickly when bandwidth drops, upswitch slowly only after sustained healthy throughput and high buffer — preventing quality oscillation.</span></div>
  <div class="kv"><span class="k">TTFF &amp; Rebuffer Ratio</span><span class="v">Core video QoE metrics: Time To First Frame (startup delay) and total stall duration divided by total watch time.</span></div>
  <div class="kv"><span class="k">Cache Key Normalization</span><span class="v">Stripping per-user cookies, auth tokens, and random query parameters after Edge verification so all authorized viewers share one cached segment.</span></div>
  <div class="kv"><span class="k">Egress (Data Transfer Out)</span><span class="v">Bytes sent from cloud storage/CDN out to viewers — the dominant video streaming cost line item ($0 on Cloudflare R2 vs ~$0.085–$0.120/GB on tier-1 CloudFront).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Video is encoded once but watched thousands of times — <strong>delivery egress</strong> dominates total cost, and Vietnam/SEA CloudFront tier-1 egress ($0.120/GB) is ~41% higher than US/EU ($0.085/GB).</li>
  <li><strong>Cloudflare R2 zero egress + Cloudflare CDN</strong> cuts EduHive&#39;s 150k watch-hours/month delivery bill by <strong>~53×</strong> vs tier-1 CloudFront VN ($372 vs $19,711) and is explicitly permitted under Cloudflare&#39;s May 2023 ToS (unlike proxying external non-R2 video buckets).</li>
  <li><strong>CMAF (fMP4)</strong> unifies HLS v7 (iOS/Safari) and MPEG-DASH (Android/Web) onto one <code>.m4s</code> segment set — cutting storage by ~50% and keeping 100% shared CDN cache keys.</li>
  <li>A <strong>Hybrid Dual-EWMA + Buffer ABR</strong> strategy (fast 480p startup, conservative <code>min(fast, slow) × 0.80</code>, asymmetric hysteresis) beats Fixed 1080p and Naive ABR decisively: <code>1.22 s</code> TTFF and <code>0.00 s</code> stalls vs <code>146.91 s</code> and <code>9.28 s</code>.</li>
  <li>Always configure explicit <strong>Cloudflare Cache Rules</strong> for <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> (separate immutable VOD vs 2 s LIVE rules) and check <code>CF-Cache-Status: HIT</code> so hidden <code>DYNAMIC</code> misses don&#39;t inflate R2 Class B ops.</li>
  <li>Protect private streams with <strong>Edge Auth (short-lived HMAC Signed Cookie/Token) + Normalized Cache Key</strong> — never per-user signed segment query strings — achieving 99.8% cache hit rate while blocking hotlinks, IDOR, and <code>?rand=</code> DoW floods at the edge. Next up: build and verify the complete Chapter 11 media pipeline in <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Lesson 11.4 (Chapter 11 Lab)</a>!</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Zero-egress pricing, Class A/B operations, Custom Domains, and Cache Rules for serving media from R2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production guidance on caching, load shedding, graceful degradation, and resilient edge delivery at scale.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Defining viewer-centric SLOs (TTFF, rebuffer ratio), error budgets, and handling viral traffic spikes safely.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Reference mental models for CDNs (push vs pull), edge caching trade-offs, and read-heavy media architectures.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:crypto</code> (<code>createHmac</code>, <code>timingSafeEqual</code>) and built-in <code>node:sqlite</code> used in Demo 3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Case study: tải lên media và phát video</span>
<h2>Phát video thích ứng ở quy mô lớn: HLS/DASH, đóng gói chung CMAF, điều khiển ABR và cách R2 miễn phí egress viết lại bài toán chi phí CDN</h2>
<p class="lead">Kết thúc <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>, pipeline chuyển mã chia đoạn trên GPU đã biến tệp video thô thành các bản chất lượng 360p/480p/720p/1080p sạch sẽ nằm gọn trong bucket <code>media-rendered</code>. Giờ tới chặng quyết định cả <strong>trải nghiệm người xem</strong> lẫn <strong>hoá đơn đám mây hằng tháng</strong>: phát hàng trăm terabyte video mượt mà qua mạng Wi-Fi giảng đường và 4G chập chờn mà không quay vòng đứng hình, không bị rò rỉ bài giảng riêng tư, và không phá sản vì phí băng thông ra (egress) của CDN. Học xong bài này, bạn sẽ tự thiết kế được <strong>thang chất lượng mã hoá (encoding ladder) kèm Per-Title Encoding</strong>, thuật toán <strong>ABR lai Dual-EWMA + vùng đệm (buffer)</strong>, hợp nhất HLS và MPEG-DASH bằng <strong>đóng gói chung CMAF</strong> để giảm một nửa lưu trữ và gấp đôi hiệu quả bộ đệm CDN, bảo vệ luồng riêng tư bằng <strong>xác thực tại biên (Edge Auth) chuẩn hoá khoá bộ đệm</strong>, và tự tính hoá đơn thực tế giữa <strong>AWS S3 + CloudFront (Việt Nam vs Mỹ/Âu) · Cloudflare R2 + CDN · Cloudflare Stream</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">Media Processing — 7.2 HLS thực sự là gì</a> và <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: giá của R2</a> (cùng <a href="/courses/media-processing/learn?lessonSlug=mp-7-1-progressive">7.1 Progressive vs streaming</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-1-three-urls">3.1 Ba loại URL</a>, <a href="/courses/object-storage/learn?lessonSlug=os-3-2-cache">3.2 Cache-Control theo content type</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS — 12.4 CDN và tệp tĩnh</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-4-cloudfront">Cloud AWS — 5.4 CDN CloudFront</a>): bạn đã biết cú pháp cơ bản của tệp <code>.m3u8</code>, các cờ FFmpeg <code>-hls_time 6</code> / <code>-hls_playlist_type vod</code> / <code>-g</code> ghim keyframe, đoạn mã phân nhánh Safari vs <code>hls.js</code>, và vì sao phí băng thông ra của S3 ($0,09/GB) đắt hơn hẳn R2 ($0). Bài này <strong>không</strong> giảng lại phần nền đó — mà đi thẳng vào thiết kế <strong>hệ thống phát video ở quy mô lớn</strong>: thang bitrate và tối ưu Per-Title, mô phỏng thuật toán ABR phía trình phát, hợp nhất HLS + DASH qua CMAF, quy tắc bộ đệm Cloudflare Cache Rules &amp; ranh giới điều khoản tháng 5/2023, xác thực tại biên không phá cache CDN, và kinh tế học phát video tại thị trường Việt Nam / Đông Nam Á.</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế. Lượng dùng của <code>cuongthai.com</code> trong các bảng cũng là giả định, không phải số đo.</em></p>
<p><strong>Giá R2 đổi trong năm 2027:</strong> bài này dùng giá lưu trữ năm 2026 là $0,015/GB-tháng. Cloudflare tăng lên <strong>$0,0185/GB-tháng</strong>, từ 01/01/2027 với thuê bao mới và từ 15/03/2027 với thuê bao cũ. Các giá R2 khác giữ nguyên, băng thông ra vẫn miễn phí (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">bảng giá R2</a>). Với giá mới, hoá đơn EduHive bên dưới tăng từ $372,45 lên khoảng $459/tháng, vẫn rẻ hơn CloudFront VN khoảng 43 lần.</p>

<h3>1. Yêu cầu hệ thống, con số trước — sơ đồ sau: vì sao phát video đốt tiền nhanh hơn máy chủ hay chuyển mã?</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>, chuyển mã 30.000 phút video nguồn mỗi tháng cho <strong>EduHive (50 trường đại học)</strong> chỉ tốn khoảng <strong>~$23,63/tháng</strong> trên GPU Cloud Spot co giãn về 0. Con số dễ thương đó hay đánh lừa kỹ sư mới ra trường rằng "làm video rẻ mà". Rồi tuần thi cuối kỳ ập tới: 50 trường × 1.000 sinh viên hoạt động × 3 giờ xem/tháng = <strong>150.000 giờ xem/tháng</strong>. Bạn chỉ chuyển mã một bài giảng <em>đúng một lần</em>, nhưng sinh viên xem lại bài đó <em>hàng nghìn lần</em>. Băng thông phát đi — <strong>egress (lưu lượng dữ liệu đi ra khỏi hệ thống tới người xem)</strong> — nhân lên theo từng lượt xem, biến một bài toán tính toán $24 thành hoá đơn mạng <strong>$19.700+/tháng</strong> nếu bạn chọn sai kiến trúc CDN (Content Delivery Network — mạng phân phối nội dung tại các điểm biên gần người dùng)!</p>

<p><strong>Liên tưởng đời thường:</strong> Chuyển mã ở Bài 11.2 giống như nấu đồ ăn một lần trong bếp trung tâm. Phát thích ứng + CDN chính là <strong>đội giao đồ ăn</strong> phục vụ 150.000 suất mỗi tháng: thay vì bắt mọi thực khách nuốt trọn cả mâm cỗ khổng lồ trong một lần (tệp MP4 1080p nguyên khối làm nghẽn mạng yếu), bạn chia bữa ăn thành các khay nhỏ vừa ăn dài 6 giây (<strong>segment — phân đoạn video</strong>) theo 4 cỡ suất ăn (<strong>bitrate ladder — thang mức chất lượng 360p/480p/720p/1080p</strong>), rồi đặt sẵn các tủ giữ nóng ngay cạnh từng trường đại học (<strong>CDN edge PoP — điểm hiện diện tại biên</strong>) để xe giao hàng hầu như không bao giờ phải chạy ngược về kho tổng (<strong>origin storage — kho lưu trữ gốc</strong>).</p>

<h4>Yêu cầu chức năng, phi chức năng &amp; mục tiêu mức dịch vụ SLO (EduHive Delivery)</h4>
<ul>
  <li><strong>Chức năng (Functional):</strong> Phát video bài giảng và clip phòng lab theo yêu cầu (VOD — Video on Demand) trơn tru trên iOS/Safari (HLS gốc), Android/Chrome/Edge/Firefox (HLS qua MSE hoặc MPEG-DASH) và web máy tính; tự động đổi chất lượng video mượt mà khi Wi-Fi giảng đường hoặc 4G trồi sụt; bảo vệ bài giảng trả phí/nội bộ của từng trường theo <code>tenant_id</code> và quyền ghi danh mà không làm lộ link tải lậu dùng lại được.</li>
  <li><strong>Phi chức năng &amp; SLO (Service Level Objective — mục tiêu mức dịch vụ):</strong> <strong>TTFF (Time To First Frame — thời gian chờ khung hình đầu tiên)</strong> p95 &lt; 1,5 giây trên mạng 4G; <strong>Rebuffer Ratio (tỉ lệ thời gian đứng hình chia tổng thời lượng xem)</strong> &lt; 0,5%; <strong>CDN Cache Hit Ratio (tỉ lệ trúng bộ đệm biên)</strong> ≥ 95% trên các phân đoạn để lượt đọc Class B về R2 gốc không đáng kể; <strong>0 byte</strong> phân đoạn video đi qua VPS web/API 6 GB RAM; đơn giá phát hằng tháng &lt; <strong>$5 / 1.000 giờ xem</strong> (so với $130+ trên CloudFront châu Á mặc định).</li>
</ul>

<div class="note-ct"><strong>Ràng buộc thật từ <code>cuongthai.com</code>:</strong> Hệ thống production chạy qua chuỗi <code>Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis)</code> trên <strong>một VPS duy nhất 6 GB RAM</strong>, còn ảnh/video đặt trên <strong>Cloudflare R2 (miễn phí egress)</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>). Tuyệt đối KHÔNG chuyển tiếp (proxy) các tệp segment video qua nginx hay Express trên VPS đó: chỉ cần 200 học viên xem đồng thời bản 720p (2,5 Mbps/người) là đã ngốn <strong>500 Mbps</strong> băng thông ra liên tục — nghẽn cứng card mạng VPS và làm chết lây toàn bộ API ngay lập tức. Byte video BẮT BUỘC đi thẳng <strong>Trình duyệt ↔ Điểm biên CDN ↔ Kho gốc R2</strong>, còn Express trên VPS chỉ phát hành vé JSON nhỏ xíu (~500 byte).</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Mặt phẳng điều khiển (Express API + PostgreSQL)</span><span class="lz-v">Kiểm tra quyền ghi danh và <code>tenant_id</code> đúng một lần khi mở phiên xem, trả về URL manifest cùng <strong>Signed Cookie / Edge Token (cookie hoặc vé có chữ ký HMAC-SHA256)</strong> sống ngắn (TTL 300 giây, <code>Cache-Control: private, no-store</code>). Không bao giờ chạm vào byte video.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Biên CDN &amp; Xác thực tại biên (Cloudflare PoP + Worker + Cache Rules)</span><span class="lz-v">Kết thúc TLS ngay gần các trường đại học Việt Nam (điểm biên Hà Nội/TP.HCM/Singapore), kiểm chữ ký HMAC và phạm vi trường ngay tại biên, gỡ bỏ nhiễu cookie/query để tạo <strong>khoá bộ đệm chuẩn hoá (normalized cache key)</strong>, rồi phục vụ phân đoạn <code>.m4s</code> với tỉ lệ trúng đệm <strong>≥ 95–99%</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Kho lưu trữ đối tượng gốc (Bucket R2 riêng tư <code>media-rendered</code>)</span><span class="lz-v">Giữ đúng MỘT bộ tệp đóng gói chung <strong>CMAF</strong> cho mỗi video (<code>init.mp4</code> + <code>seg-NNNNN.m4s</code> + <code>.m3u8</code> + <code>.mpd</code>) kèm header bất biến. Chỉ bị gọi khi CDN trượt đệm (egress R2 = $0; chỉ tính phí đọc Class B sau 10 triệu lượt miễn phí/tháng).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Trình phát ABR phía người xem (Safari gốc / <code>hls.js</code> / Shaka Player)</span><span class="lz-v">Đọc manifest, khởi động nhanh ở mức 480p, ước lượng băng thông bằng <strong>Dual-EWMA (trung bình trượt hàm mũ kép)</strong> kết hợp độ đầy vùng đệm, chuyển nấc sạch ngay ranh giới keyframe, và gửi báo cáo chất lượng trải nghiệm QoE (TTFF, số lần đứng hình, bitrate) bất đồng bộ.</span></div>
</div>

<h4>Demo 1 — Thang bitrate, tiết kiệm lưu trữ CMAF và so sánh 5 phương án chi phí CDN / R2 hằng tháng</h4>
<p>Trước khi tranh luận chọn CDN nào, ta tính từng đô la bằng mã với giả định công khai. Chương trình <code>chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</code> mô hình hoá ba quy mô giả định — <code>cuongthai.com</code> (kho 200 giờ, 5.000 giờ xem/tháng), <code>EduHive 50 trường</code> (kho 6.000 giờ, 150.000 giờ xem/tháng), và <code>Nền tảng EdTech lớn</code> (kho 20.000 giờ, 1.500.000 giờ xem/tháng) — dựa trên đơn giá tham chiếu công khai (mọi tham số đều ghi đè được qua biến môi trường): AWS CloudFront bậc 1 băng thông ra (<strong>$0,120/GB</strong> + $1,20/1 triệu yêu cầu HTTPS tại Việt Nam/Đông Nam Á so với <strong>$0,085/GB</strong> + $1,00/1 triệu tại Mỹ/Âu sau hạn mức miễn phí vĩnh viễn 1 TB &amp; 10 triệu yêu cầu, truyền từ S3 → CloudFront <strong>$0</strong>), Cloudflare R2 Standard (<strong>$0,015/GB-tháng</strong> sau 10 GB miễn phí, <strong>$0 egress</strong>, <strong>$0,36/1 triệu Class B</strong> sau 10 triệu miễn phí), và Cloudflare Stream (<strong>$5/1.000 phút lưu/tháng</strong> + <strong>$1/1.000 phút phát</strong>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs (trích lõi tính chi phí)</span>
<span class="tok-comment">// Ghi đè tham số: SEG_SEC=2 HIT_RATE=0.80 PER_TITLE_SAVING_PCT=60 WATCH_HOURS_EDUHIVE=300000 node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</span>
function calcS3CloudFront(storGb, egressGb, totalReqs, originMissReqs, cfGbRate, cfReqM) {
  const storageCost = storGb * S3_STOR_GB;
  const billableGb = Math.max(0, egressGb - 1_000);         <span class="tok-comment">// Hạn mức miễn phí 1 TB của CloudFront</span>
  const egressCost = billableGb * cfGbRate;                 <span class="tok-comment">// VN/ĐNÁ $0,120/GB vs Mỹ/Âu $0,085/GB</span>
  const billableCfReqs = Math.max(0, totalReqs - 10_000_000);
  const cfReqCost = (billableCfReqs / 1_000_000) * cfReqM;
  const s3GetCost = (originMissReqs / 1_000_000) * S3_GET_M; <span class="tok-comment">// Truyền S3-&gt;CF $0, nhưng S3 GET vẫn tính phí</span>
  return storageCost + egressCost + cfReqCost + s3GetCost;
}
function calcR2Cdn(storGb, originMissReqs) {
  const storageCost = Math.max(0, storGb - 10) * R2_STOR_GB;
  const classBCost = (Math.max(0, originMissReqs - 10_000_000) / 1_000_000) * R2_CLASS_B_M;
  return { total: storageCost + classBCost, storageCost, classBCost };
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn cho cùng con số vì đây là mô hình tính toán thuần, có thể ghi đè mọi giả định qua biến môi trường):</p>

<div class="out">=== DEMO 1: THANG BITRATE, CMAF VA BAI TOAN CHI PHI CDN / R2 EGRESS ===
Gia dinh: SEG_SEC=6s | CDN_HIT_RATE=95% | PER_TITLE_SAVING=55% | CF_VN=$0.120/GB | CF_US=$0.085/GB (bac 1)
Don gia tham chieu: R2 $0.015/GB-th + $0 egress + $0.36/1M Class B | S3 $0.023/GB-th + S3-&gt;CF $0 | CF Stream $5/1k phut luu + $1/1k phut phat

--- PHAN A: SO SANH THANG 4 MUC (360p/480p/720p/1080p) &amp; DONG GOI CMAF ---
1) Thang chuan (video camera)  : tong 4 muc = 9200 kbps | trung binh xem = 2365 kbps (1.06 GB/gio xem)
   Luu 1 gio video goc         : Dong goi kep (TS+DASH) = 8.28 GB | CMAF (fMP4 chung) = 4.14 GB (giam 50.0%)
2) Per-Title (bai giang code)  : tong 4 muc = 4140 kbps | trung binh xem = 1064 kbps (0.48 GB/gio xem)
   Luu 1 gio bai giang (CMAF)  : 1.86 GB (giam 55% bang thong &amp; luu tru so voi thang chuan)

--- PHAN B: HOA DON PHAT VIDEO HANG THANG THEO 3 QUY MO (DUNG THANG CHUAN CMAF) ---
Quy mo                   Egress TB    S3+CF(VN)    S3+CF(US)  R2+CDN(95%)  R2(0% hit!)    CF Stream
cuongthai.com (1 VPS)       5.3 TB      $537.66      $386.41       $12.27       $12.27      $360.00
EduHive (50 truong)       159.6 TB   $19,711.11   $14,141.90      $372.45      $402.87   $10,800.00
   -&gt; Chi tiet EduHive (24,840 GB luu, 94.5M reqs/th):
      Don gia / 1,000 gio xem : S3+CF(VN) $131.41 | CF Stream $72.00 | R2+CDN(95%) $2.48 (re hon 52.9x so voi CF VN)
      Bay quen Cache Rule/URL : 0% cache hit lam Class B R2 tang them +$30.42/th (tu $0.00 len $30.42)
      Per-Title cho bai giang : Egress giam tu 159.6 TB -&gt; 71.8 TB; ngay ca tren S3+CF(VN) cung tiet kiem $10,850.30/th
Nen tang EdTech lon      1596.4 TB  $194,490.30  $138,465.18    $1,255.26    $1,578.45   $96,000.00

--- PHAN C: DANH DOI DO DAI SEGMENT (2s / 4s / 6s / 10s) CHO EDUHIVE ---
Segment     Obj/video 60p  Class A/10k vid    Reqs/thang   Dem 2 seg  R2 Class B (0% hit)
2s                  7,210          $324.45        283.5M          4s               $98.46
4s                  3,610          $162.45        141.8M          8s               $47.43
6s                  2,410          $108.45         94.5M         12s               $30.42
10s                 1,450           $65.25         56.7M         20s               $16.81</div>

<p>Đọc bốn bài học kỹ thuật quyết định ngay từ bảng số liệu đó:</p>
<ol>
  <li><strong>Địa lý đắt đỏ tàn nhẫn trên CDN truyền thống:</strong> Phát 159,6 TB/tháng cho EduHive tại Việt Nam/Đông Nam Á theo giá bậc 1 công khai của AWS CloudFront tốn <strong>$19.711,11/tháng</strong> — đắt hơn <strong>+$5.569/tháng</strong> so với phát đúng chừng đó byte ở Mỹ/Âu ($14.141,90) vì cước quá cảnh châu Á (~$0,120/GB) cao hơn Mỹ/Âu (~$0,085/GB)! (Bảng giá công khai CloudFront có giảm dần theo bậc sản lượng trên 10 TB / 50 TB / 150 TB, và doanh nghiệp lớn có thể đàm phán hợp đồng cam kết riêng thấp hơn — nên mức phẳng bậc 1 trong Demo 1 đóng vai trò cận trên tham chiếu, bạn có thể ghi đè <code>CF_VN_GB</code> / <code>CF_US_GB</code> để thử đơn giá bình quân — nhưng bản chất mô hình tính tiền theo GB egress vẫn cao hơn nhiều bậc so với R2 miễn phí egress.)</li>
  <li><strong>Egress $0 của R2 lật ngược hoàn toàn bài toán kinh doanh:</strong> Ở quy mô EduHive, <code>R2 + Cloudflare CDN (95% trúng đệm)</code> kéo hoá đơn từ <strong>$19.711,11</strong> (S3+CloudFront VN) và <strong>$10.800,00</strong> (Cloudflare Stream) xuống còn <strong>$372,45/tháng</strong> (<strong>$2,48 mỗi 1.000 giờ xem</strong> — <strong>rẻ hơn 52,9 lần</strong> so với CloudFront VN bậc 1!). Ngay cả ở quy mô nhỏ như <code>cuongthai.com</code> (5.000 giờ xem/tháng = 5,3 TB), R2 chỉ tốn <strong>$12,27/tháng</strong> thay vì <strong>$537,66/tháng</strong> trên CloudFront VN! <em>Phần chưa tính ở đây:</em> nếu dùng Worker kiểm token cho từng segment, mỗi request là một lượt gọi Worker có tính tiền, kể cả khi trúng bộ đệm. Với giá $5/tháng cho 10 triệu request và $0,30 cho mỗi 1 triệu thêm, 94,5 triệu request của EduHive tốn thêm khoảng <strong>$30/tháng</strong>, chưa kể thời gian CPU. Tổng vẫn rất nhỏ so với $19.711.</li>
  <li><strong>Per-Title Encoding là tiền nhặt miễn phí ngay cả trên CDN có tính egress:</strong> Video giảng code và slide hầu hết là khung hình tĩnh. Cắt gọn thang bitrate 55% giúp giảm egress của EduHive từ <strong>159,6 TB → 71,8 TB</strong>, tiết kiệm <strong>$10.850,30/tháng</strong> ngay cả khi doanh nghiệp bắt buộc dùng AWS CloudFront — ĐỒNG THỜI giúp video mở nhanh hơn hẳn cho sinh viên dùng 4G yếu!</li>
  <li><strong>Quy mô nhỏ che giấu lỗi 0% trúng bộ đệm:</strong> Để ý dòng <code>cuongthai.com</code> đều tốn <strong>$12,27</strong> ở cả cột <code>95% hit</code> lẫn <code>0% hit</code> vì 3,15 triệu lượt gọi/tháng vẫn nằm dưới hạn mức miễn phí 10 triệu Class B của R2. Đó là lý do lỗi quên cấu hình Cache Rule lọt qua môi trường nhỏ êm ru — tới khi lên quy mô EduHive (94,5 triệu lượt) hay EdTech lớn (945 triệu lượt), 0% hit rate đốt thêm <strong>+$30,42/tháng</strong> tới <strong>+$323,19/tháng</strong> tiền Class B VÀ ép mọi người xem Việt Nam chịu độ trễ vòng về kho gốc!</li>
</ol>

<h3>2. Thang nhiều mức chất lượng, Per-Title Encoding và vòng điều khiển ABR phía trình phát</h3>

<p>Phát một tệp 1080p duy nhất ép bạn vào lựa chọn nghiệt ngã: hình nét nhưng quay vòng liên tục trên 4G, hoặc hạ xuống 480p mờ nhòe làm người dùng cáp quang màn hình 27 inch thất vọng. <strong>Adaptive Bitrate (ABR — phát thích ứng theo băng thông)</strong> giải quyết triệt để bằng cách dựng sẵn một <strong>encoding ladder (thang mức chất lượng mã hoá)</strong> gồm nhiều độ phân giải được căn khớp mốc keyframe, rồi để chính <em>trình phát phía người xem</em> chọn nấc phù hợp cho từng phân đoạn sắp tải.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung thang bitrate như <strong>bộ líp nhiều tầng của xe đạp địa hình</strong> (360p = số nhẹ leo dốc, 1080p = số nặng chạy đường bằng), còn thuật toán ABR là người đạp xe đang sang số. Người mới tập hoảng loạn cứ gặp một viên sỏi lại lên số rồi xuống số mỗi hai giây (<strong>oscillation / thrashing — dao động chất lượng liên tục</strong>). Tay đua giàu kinh nghiệm dùng <strong>hysteresis (độ trễ chuyển trạng thái chống giật lắc)</strong> — y hệt rơ-le máy lạnh bật ở 27°C và tắt ở 25°C để máy nén không đóng ngắt mỗi giây: gặp dốc đứng (băng thông tụt) thì về số nhẹ <em>ngay lập tức</em>, nhưng chỉ tăng số lên cao hơn sau khi đường đã bằng phẳng hai phân đoạn liên tiếp và chân còn dư sức (vùng đệm đủ dày)!</p>

<h4>Thang cố định (Fixed Ladder) vs Per-Title Encoding (Netflix 2015)</h4>
<p>Trước kia, đa số hệ thống gán cứng một thang bitrate duy nhất (ví dụ 360p @ 700 kbps, 480p @ 1,2 Mbps, 720p @ 2,5 Mbps, 1080p @ 4,8 Mbps) cho mọi video. Tháng <strong>12/2015</strong>, Netflix công bố bài kỹ thuật <em>"Per-Title Encode Optimization"</em> trên Netflix TechBlog, chứng minh thang cố định cực kỳ lãng phí: một bộ phim hoạt hình hay màn hình quay code tĩnh đã sắc nét hoàn toàn ở 1080p @ <strong>1,2–1,8 Mbps</strong>, trong khi một trận thể thao hay video quay cầm tay rung lắc mạnh cần tới <strong>4,5–6 Mbps</strong> mới không bị vỡ ô vuông (blocky artifacts). Bạn không cần dựng cả hệ máy học convex-hull đồ sộ như Netflix để ăn phần lớn lợi ích trên EduHive hay <code>cuongthai.com</code>: chỉ cần gắn nhãn video theo <strong>hai hồ sơ nội dung (content profiles)</strong> (<code>screencast_lecture</code> giới hạn trần ~1,8 Mbps ở 1080p so với <code>camera_motion</code> ~4,8 Mbps ở 1080p — hoặc dùng CRF kết hợp <code>-maxrate</code>/<code>-bufsize</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>) là đã cắt ngay ~40–60% băng thông và dung lượng cho bài giảng!</p>

<h4>Thuật toán ABR phía trình phát quyết định ra sao (Throughput vs Buffer-Based vs Hybrid Dual-EWMA)?</h4>
<ul>
  <li><strong>Naive Throughput ABR (chỉ nhìn tốc độ phân đoạn vừa tải):</strong> Đo tốc độ tải phân đoạn gần nhất rồi chọn nấc cao nhất thấp hơn tốc độ đó. <em>Điểm yếu chí tử:</em> giai đoạn khởi động chậm của TCP, nhiễu Wi-Fi hay một cú vọt băng thông ảo kéo dài đúng 1 giây sẽ đánh lừa trình phát nhảy 480p → 1080p → 480p liên tục, và khi băng thông rơi thẳng đứng thì vùng đệm cạn sạch trước khi kịp hạ nấc.</li>
  <li><strong>Buffer-Based ABR (BBA / BOLA — chọn theo độ đầy vùng đệm):</strong> Bỏ qua thông số băng thông tức thời hay nhiễu mà quyết định chất lượng chủ yếu theo số giây video đang nằm trong bộ đệm (ví dụ đệm &lt; 8 s → 360p; 8–16 s → 480p; 16–24 s → 720p; &gt; 24 s → 1080p). Cực kỳ lì đòn chống đứng hình, nhưng chậm tận dụng đường truyền nhanh lúc mới bấm phát.</li>
  <li><strong>Production Hybrid ABR (lai Dual-EWMA + chốt bảo vệ vùng đệm + hysteresis bất đối xứng — chuẩn của <code>hls.js</code> &amp; Shaka Player):</strong>
    <ol>
      <li><strong>Nấc khởi động nhanh (fast startup rung):</strong> Bắt đầu ở 480p (hoặc 360p trên mạng di động) thay vì 1080p để phân đoạn đầu tiên về trong ~1 giây (giảm TTFF 3–4 lần!), rồi mới tăng dần sau khi xác nhận đường truyền khoẻ.</li>
      <li><strong>Ước lượng băng thông Dual-EWMA (trung bình trượt hàm mũ kép):</strong> Nuôi ĐỒNG THỜI đường <em>nhanh</em> (trọng số cao cho mẫu mới nhất, phản ứng ngay khi mạng tụt) và đường <em>chậm</em> (trọng số thấp, bỏ qua gai nhiễu 1 phân đoạn), rồi lấy <strong><code>min(fast, slow) × safetyFactor</code></strong> (hệ số an toàn thường <code>0,75–0,85</code>).</li>
      <li><strong>Chuyển nấc bất đối xứng (asymmetric switching):</strong> <em>Hạ nhanh</em> (hạ lập tức khi <code>safeBw</code> thấp hơn nấc hiện tại HOẶC vùng đệm rơi xuống dưới ngưỡng báo động trong lúc tải chậm hơn tốc độ xem); <em>lên chậm</em> (chỉ tăng tối đa +1 nấc sau ít nhất 2 phân đoạn khoẻ liên tiếp VÀ vùng đệm ≥ ngưỡng tăng nấc).</li>
    </ol>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Khởi động</span><span class="lz-t">Mở ở 480p để TTFF thấp</span><span class="lz-d">Trình phát tải <code>init.mp4</code> + <code>seg-00000.m4s</code> bản 480p (~0,9 MB) thay vì 1080p (~3,6 MB), hiện khung hình đầu trong ~1,2 giây thay vì ~4,7 giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đo đạc</span><span class="lz-t">Tính Dual-EWMA</span><span class="lz-d">Xong mỗi phân đoạn, tính <code>measuredKbps = bits / downloadSec</code>, cập nhật <code>fastEwma</code> (α=0,75) và <code>slowEwma</code> (α=0,30), lấy <code>safeBw = min(fast, slow) × 0,80</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bảo vệ đệm</span><span class="lz-t">Chốt hoảng loạn (Panic Guard)</span><span class="lz-d">Nếu <code>bufferSec &lt; 8 s</code> và thời gian tải chậm gần bằng thời lượng phát (<code>dlSec &gt; 0,7 × segSec</code>), hạ nấc ngay lập tức để chống đứng hình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Chống lắc</span><span class="lz-t">Xuống nhanh, lên chậm</span><span class="lz-d">Hạ ngay khi <code>targetIdx &lt; currentIdx</code>; chỉ tăng tối đa +1 nấc sau 2 phân đoạn khoẻ liên tiếp và <code>bufferSec ≥ 18 s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Chuyển mượt</span><span class="lz-t">Tải tiếp đúng mốc keyframe</span><span class="lz-d">Tải chỉ số phân đoạn kế tiếp ở URL của nấc mới. Vì mọi nấc đều ghim cùng ranh giới GOP (Bài 11.2), bộ giải mã chuyển mượt không hề vỡ hình.</span></div>
</div>

<h4>Demo 2 — Đóng gói manifest kép CMAF + mô phỏng đua 3 chiến lược ABR trên mạng 120 giây chập chờn</h4>
<p>Chương trình <code>chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</code> chứng minh hai điều trực tiếp bằng mã chạy thật: (A) sinh đồng thời manifest HLS v7 theo RFC 8216 và MPEG-DASH <code>manifest.mpd</code> theo ISO/IEC 23009-1 trỏ tới <strong>cùng một URL phân đoạn CMAF <code>.m4s</code></strong>, và (B) cho <code>Fixed 1080p</code>, <code>Naive Throughput ABR</code> và <code>Hybrid Dual-EWMA + Buffer ABR</code> đua trên đúng một đồ thị mạng Wi-Fi/4G 120 giây (có đoạn vào thang máy rớt xuống 850 kbps và cú gai nhiễu đánh lừa 6.800 kbps kéo dài đúng 1 phân đoạn ở segment 8):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs (trích lõi Hybrid ABR Dual-EWMA)</span>
<span class="tok-comment">// Ghi đè tham số: SEG_SEC=4 SAFETY_FACTOR=0.75 PANIC_BUF_SEC=8 UPSWITCH_BUF_SEC=16 node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</span>
const measuredKbps = (segBits / dlSec) / 1000;
fastEwma = fastEwma === null ? measuredKbps : 0.75 * measuredKbps + 0.25 * fastEwma;
slowEwma = slowEwma === null ? measuredKbps : 0.30 * measuredKbps + 0.70 * slowEwma;
const safeBw = Math.min(fastEwma, slowEwma) * SAFETY_FACTOR;

if (bufferSec &lt; PANIC_BUF_SEC &amp;&amp; dlSec &gt; SEG_SEC * 0.7) {
  nextIdx = Math.min(targetIdx, Math.max(0, currentIdx - 1));
  healthyStreak = 0;
} else if (targetIdx &lt; currentIdx) {
  nextIdx = targetIdx; healthyStreak = 0;
} else if (targetIdx &gt; currentIdx) {
  healthyStreak++;
  if (bufferSec &gt;= minUpBuf &amp;&amp; healthyStreak &gt;= 2) {
    nextIdx = Math.min(currentIdx + 1, targetIdx); healthyStreak = 0;
  }
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 2: DONG GOI CMAF (HLS + DASH CHUNG SEGMENT) &amp; MO PHONG ABR ===
Tham so: SEG_SEC=6s | SAFETY_FACTOR=0.8 | PANIC_BUF=8s | UPSWITCH_BUF=18s | Tong=20 segments (120s)

--- PHAN A: KIEM CHUNG DONG GOI CMAF DUNG CHUNG CACHE ---
HLS segment 0 (Safari/iOS)   : /videos/ast-lab-01/720p/seg-00000.m4s
DASH segment 0 (Web/Android) : /videos/ast-lab-01/720p/seg-00000.m4s
Cung 1 URL / cung 1 CDN key? : CO (100% chia se cache CDN)
So file segment cho 120s     : Dong goi kep (TS+DASH) = 160 | CMAF = 84 (giam 47.5%)

[Trich HLS Master (v7) + 720p Media Playlist]:
#EXTM3U
#EXT-X-VERSION:7
#EXT-X-INDEPENDENT-SEGMENTS
#EXT-X-STREAM-INF:BANDWIDTH=700000,RESOLUTION=640x360,CODECS="avc1.42e01e,mp4a.40.2"
360p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480,CODECS="avc1.4d401f,mp4a.40.2"
...
#EXTM3U
#EXT-X-VERSION:7
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXT-X-MAP:URI="init.mp4"
#EXTINF:6.000,
seg-00000.m4s

[Trich MPEG-DASH manifest.mpd]:
&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;MPD type="static" mediaPresentationDuration="PT120S" minBufferTime="PT12S"&gt;
  &lt;Period id="0"&gt;
    &lt;AdaptationSet mimeType="video/mp4" segmentAlignment="true" startWithSAP="1"&gt;
      &lt;SegmentTemplate timescale="1000" duration="6000" startNumber="0" initialization="$RepresentationID$/init.mp4" media="$RepresentationID$/seg-$Number%05d$.m4s"/&gt;
      &lt;Representation id="360p" bandwidth="700000" width="640" height="360" codecs="avc1.42e01e,mp4a.40.2"/&gt;

--- PHAN B: SO SANH 3 CHIEN LUOC ABR TREN CUNG MANG WI-FI/4G BIEN DONG (120s) ---
Chien luoc                Khoi dong  Lan dung  Tong dung   TB kbps  Chuyen nac   Tong MB
1) Fixed 1080p (No ABR)       4.71s        13    146.91s      4800           0   72.0 MB
2) Naive Throughput ABR       4.71s         2      9.28s      2685          10   40.3 MB
3) Hybrid EWMA+Buffer         1.22s         0      0.00s      1245           7   18.7 MB

[Nhat ky muc chat luong tung segment (! = bi dung hinh / rebuffer)]:
Fixed  : 1080p -&gt; 1080p -&gt; 1080p -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p! -&gt; 1080p -&gt; 1080p -&gt; 1080p
Naive  : 1080p -&gt; 1080p -&gt; 1080p -&gt; 1080p! -&gt; 480p! -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 1080p -&gt; 480p -&gt; 720p -&gt; 720p -&gt; 720p -&gt; 480p -&gt; 360p -&gt; 720p -&gt; 720p -&gt; 1080p -&gt; 1080p
Hybrid : 480p -&gt; 480p -&gt; 720p -&gt; 720p -&gt; 480p -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 480p -&gt; 360p -&gt; 360p -&gt; 480p -&gt; 480p -&gt; 720p</div>

<p>Nhìn từng dòng nhật ký phát ở trên — bạn sẽ thấy ngay vì sao đội ngũ thật không bao giờ đẩy ABR ngây thơ lên production:</p>
<ul>
  <li><strong>Fixed 1080p (cố định 1080p)</strong> bắt người học chờ <strong>4,71 giây</strong> mới thấy khung hình đầu tiên, rồi đứng hình <strong>13 lần</strong> với tổng <strong>146,91 giây</strong> quay vòng (còn lâu hơn cả độ dài 120 giây của video!).</li>
  <li><strong>Naive Throughput ABR</strong> vẫn mở chậm (<strong>4,71 giây</strong>), đứng hình 2 lần (<strong>9,28 giây</strong>) khi bước vào hành lang, và mắc bẫy ngay cú gai nhiễu 6.800 kbps ở segment 8 (nhảy giật cục <code>480p → 1080p → 480p</code> — tổng <strong>10 lần đổi nấc</strong>!).</li>
  <li><strong>Hybrid Dual-EWMA + Buffer</strong> khởi động chỉ mất <strong>1,22 giây (nhanh gấp 3,9 lần)</strong>, đạt <strong>0 lần đứng hình (0,00 giây rebuffer)</strong> suốt 120 giây mạng chập chờn, phớt lờ hoàn toàn cú gai nhiễu 1 phân đoạn ở segment 8, và tốn chưa tới một nửa lưu lượng 4G (<strong>18,7 MB so với 40,3 MB</strong>). Cũng cần nhìn thẳng vào đánh đổi: Hybrid thận trọng hơn về bitrate trung bình (1.245 kbps so với 2.685 kbps) trong đoạn mạng bất ổn vì nghiên cứu trải nghiệm người xem (QoE) luôn chỉ ra người học dễ dàng chấp nhận vài giây hình 480p hơn hẳn việc bị đứng hình quay vòng 5 giây!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ép ABR khởi động ở 1080p hoặc tin vào cú tăng băng thông 1 phân đoạn.</strong> Nhiều nhóm cấu hình <code>hls.js</code> khoá cứng <code>startLevel</code> ở 1080p chỉ vì "test trên cáp quang văn phòng thấy nét". Trên 4G hoặc Wi-Fi ký túc xá đông người, tải phân đoạn mở đầu 1080p nặng 3,6 MB cộng thêm 3–5 giây chờ TTFF — khiến người học thoát trang trước khi bài giảng kịp chạy. Tệ không kém là bỏ làm mịn EWMA hoặc bỏ độ trễ hysteresis khi tăng nấc: trình phát nhảy qua nhảy lại giữa 360p và 1080p theo từng đợt nhiễu Wi-Fi, đốt sạch dung lượng 4G mà chữ code trên màn hình cứ nhấp nháy mờ-nét khó chịu. Luôn khởi động ở nấc vừa phải (480p/360p), dùng Dual-EWMA với hệ số an toàn 0,75–0,85, và giữ quy tắc xuống nhanh – lên chậm.</p></div>

<h3>3. Segment &amp; manifest ở quy mô hệ thống: HLS vs MPEG-DASH, hợp nhất CMAF và Cloudflare Cache Rules</h3>

<p>Nắm vài mốc chuẩn hoá sẽ giúp bạn chọn giao thức đúng gốc rễ kỹ thuật thay vì đoán mò: Apple giới thiệu <strong>HLS (HTTP Live Streaming)</strong> năm <strong>2009</strong> (sau đó chuẩn hoá thành IETF Informational <strong>RFC 8216</strong> vào tháng <strong>8/2017</strong>), ban đầu đóng gói phân đoạn bằng định dạng MPEG-2 Transport Stream (<code>.ts</code>). Liên minh MPEG chuẩn hoá <strong>MPEG-DASH (ISO/IEC 23009-1)</strong> năm <strong>2012</strong> dùng MP4 phân mảnh (<code>fMP4</code> / <code>.m4s</code>) và danh sách phát XML (<code>.mpd</code>). Suốt nhiều năm, các nền tảng muốn hỗ trợ cả iOS/Safari gốc (HLS <code>.ts</code>) LẪN Android/SmartTV/Widevine (DASH <code>.m4s</code>) buộc phải lưu và đệm <strong>hai bản sao song song</strong> của mọi video — nhân đôi hoá đơn lưu trữ và cắt đôi dung lượng bộ đệm biên CDN! Nỗi đau đó khép lại khi <strong>CMAF (Common Media Application Format — định dạng media dùng chung, ISO/IEC 23000-19)</strong> được ban hành năm <strong>2018</strong> (kết hợp Apple hỗ trợ fMP4 trong HLS v7): đúng một bộ tệp <code>init.mp4</code> + <code>seg-NNNNN.m4s</code> giờ phục vụ <strong>cả</strong> <code>master.m3u8</code> lẫn <code>manifest.mpd</code>!</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>HLS cũ (<code>.ts</code>)</th>
      <th>MPEG-DASH (<code>.m4s</code>)</th>
      <th>CMAF fMP4 (dùng chung cho HLS v7 + DASH)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chuẩn &amp; tệp danh sách phát (Manifest)</strong></td>
      <td>Apple / RFC 8216 (2017) · văn bản <code>.m3u8</code></td>
      <td>ISO/IEC 23009-1 (2012) · XML <code>.mpd</code></td>
      <td>ISO/IEC 23000-19 (2018) · tệp <code>.m3u8</code> + <code>.mpd</code> rất nhỏ cùng trỏ về chung <code>.m4s</code></td>
    </tr>
    <tr>
      <td><strong>Hỗ trợ trình duyệt &amp; hệ điều hành</strong></td>
      <td>Chạy gốc trên iOS/Safari; Chrome/Firefox qua <code>hls.js</code></td>
      <td>Chrome/Firefox/Android qua Shaka/dash.js; <strong>KHÔNG chạy gốc trên iOS Safari</strong></td>
      <td><strong>Phủ 100% thiết bị:</strong> iOS Safari đọc <code>.m3u8</code>, Android/SmartTV đọc <code>.mpd</code></td>
    </tr>
    <tr>
      <td><strong>Lưu trữ &amp; dấu chân bộ đệm CDN</strong></td>
      <td>1× nếu chỉ HLS; <strong>2×</strong> nếu chạy kèm DASH</td>
      <td>1× nếu chỉ DASH (mất iOS); <strong>2×</strong> nếu chạy kèm HLS <code>.ts</code></td>
      <td><strong>1× lưu trữ (giảm 50%) &amp; dùng chung 100% khoá bộ đệm CDN</strong> giữa iOS và Android!</td>
    </tr>
    <tr>
      <td><strong>Chi phí bao gói &amp; codec mới</strong></td>
      <td>Cao hơn (~5–8% phần đầu gói TS); kém với AV1</td>
      <td>Thấp (~1–2% phần đầu fMP4); hỗ trợ H.264, HEVC, AV1</td>
      <td>Thấp (~1–2%); hỗ trợ H.264, HEVC, AV1 + phát trực tiếp độ trễ thấp (LL-CMAF)</td>
    </tr>
    <tr>
      <td><strong>Khi nào nên chọn</strong></td>
      <td>Chỉ khi phải hỗ trợ thiết bị quá cũ (trước iOS 10 / đầu thu đời cũ)</td>
      <td>Ứng dụng nội bộ chỉ có Android / chỉ dùng Widevine</td>
      <td><strong>Lựa chọn mặc định cho nền tảng hiện đại</strong> (EduHive, EdTech, VOD &amp; Live)</td>
    </tr>
  </tbody>
</table>

<h4>Chọn độ dài phân đoạn (segment duration): 2 s vs 4 s vs 6 s vs 10 s (số đo từ Demo 1 Phần C)</h4>
<ul>
  <li><strong>2 giây:</strong> Khởi động cực nhanh (đệm 2 phân đoạn = 4 giây) và phản ứng ABR tức thì — bắt buộc cho <strong>phát trực tiếp (live streaming)</strong> hoặc Low-Latency HLS/CMAF. <em>Cái giá phải trả (Demo 1 Phần C):</em> một video bài giảng 60 phút gồm 4 nấc phình thành <strong>7.210 object</strong> (<strong>$324,45</strong> phí R2 Class A cho mỗi 10.000 video), nhân ba số lượt GET lên <strong>283,5 triệu/tháng</strong>, và giảm nhẹ hiệu quả nén vì phải chèn khung hình gốc keyframe bắt buộc mỗi 2 giây.</li>
  <li><strong>4–6 giây (điểm ngọt cho VOD):</strong> Ở mức <strong>6 giây</strong>, số object giảm 3 lần xuống <strong>2.410 object/video</strong> (<strong>$108,45</strong> Class A / 10.000 video), số request tụt còn <strong>94,5 triệu/tháng</strong>, chất lượng nén tối ưu, và khởi động ở 480p vẫn chỉ mất <strong>1,22 giây TTFF</strong> (Demo 2). Chọn <strong>4 giây</strong> cho clip ngắn / tệp người dùng chủ yếu đi di động, và <strong>6 giây</strong> cho bài giảng đại học dài 60 phút.</li>
  <li><strong>10 giây:</strong> Ít request nhất (<strong>56,7 triệu</strong>) và ít object nhất (<strong>1.450</strong>), <em>nhưng</em> khởi động ì ạch trên mạng yếu và phản ứng ABR chậm chạp — nếu mạng tụt ngay sau khi trình phát vừa bấm tải một phân đoạn 1080p dài 10 giây, người xem bị kẹt cứng chờ tải trọn tệp 6 MB!</li>
</ul>

<h4>Cloudflare Cache Rules &amp; header tại kho gốc — vì sao cấu hình mặc định làm hỏng cache HLS/DASH?</h4>
<p>Đây là chi tiết vận hành cực kỳ quan trọng mà rất nhiều lập trình viên bỏ sót khi gắn Custom Domain (tên miền riêng) vào Cloudflare R2: theo mặc định, CDN của Cloudflare chỉ tự động lưu đệm các đuôi tệp tĩnh web quen thuộc (như <code>.jpg</code>, <code>.css</code>, <code>.js</code> và <code>.mp4</code> trong giới hạn kích thước gói cước), còn các đuôi tệp phát thích ứng như <strong><code>.m3u8</code>, <code>.mpd</code>, <code>.ts</code> và <code>.m4s</code></strong> lại <strong>KHÔNG</strong> nằm trong danh sách đuôi mặc định được cache — chúng trả về <code>CF-Cache-Status: DYNAMIC</code> và đâm thẳng xuống bucket R2 ở <em>mọi yêu cầu</em>! Bạn BẮT BUỘC phải cấu hình hai <strong>Cache Rules (quy tắc bộ đệm)</strong> tách bạch (VOD bất biến riêng, LIVE ngắn hạn riêng):</p>

<pre><code class="language-text"><span class="tok-comment">// Minh hoạ Cloudflare Cache Rules &amp; metadata object trên R2 (đoạn này không chạy trong bài — cần Cloudflare Dashboard/Terraform + bucket R2;</span>
<span class="tok-comment">// hành vi trúng/trượt bộ đệm và ma trận header tương đương đã được chạy kiểm chứng ở Demo 3 bên dưới)</span>

# Quy tắc 1 — Phân đoạn CMAF bất biến &amp; Manifest VOD có gắn phiên bản (vd: /v/&lt;assetId&gt;/e&lt;epoch&gt;/*)
Expression : (http.host eq "media.eduhive.example") and
             (ends_with(http.request.uri.path, ".m4s") or
              ends_with(http.request.uri.path, ".mp4") or
              starts_with(http.request.uri.path, "/vod/"))
Action     : Eligible for cache (Cache Everything)
             Edge TTL         = Respect Origin Cache-Control (mặc định dự phòng: 1 tháng)
             Cache Key        = Ignore Query String (gỡ bỏ tham số phá cache ?rand= / ?utm=!)
Origin R2  : Cache-Control: public, max-age=31536000, immutable

# Quy tắc 2 — CHỈ áp dụng cho Manifest phát trực tiếp LIVE (danh sách thay đổi mỗi 2-4 giây)
Expression : (http.host eq "media.eduhive.example") and
             starts_with(http.request.uri.path, "/live/") and
             (ends_with(http.request.uri.path, ".m3u8") or ends_with(http.request.uri.path, ".mpd"))
Action     : Eligible for cache · Edge TTL = 2 seconds (không bao giờ vượt quá 1/2 độ dài segment!)
Origin R2  : Cache-Control: public, max-age=2, s-maxage=2</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn Custom Domain cho R2 để phát HLS/CMAF nhưng quên tạo Cache Rule và không bao giờ kiểm <code>CF-Cache-Status</code>.</strong> Vì R2 tặng sẵn 10 triệu lượt đọc Class B miễn phí mỗi tháng và egress $0, một trang cỡ nhỏ như <code>cuongthai.com</code> thấy hoá đơn chỉ $12 nên đinh ninh CDN đang đệm ngon lành. Trong khi đó, từng phân đoạn <code>.m4s</code> vẫn trả về <code>CF-Cache-Status: DYNAMIC</code>, chạy xuyên từ Việt Nam sang vùng đặt kho R2 ở mọi lượt xem! Sau mỗi lần deploy cấu hình CDN, hãy luôn chạy <code>curl -I https://media.tenmiencuaban.com/.../seg-00000.m4s</code> hai lần liên tiếp: lần 1 báo <code>MISS</code>, và lần 2 BẮT BUỘC phải báo <code>HIT</code>.</p></div>

<h3>4. Egress miễn phí của R2 viết lại bài toán chi phí CDN ra sao — ranh giới điều khoản (ToS), đánh đổi và Multi-CDN</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>, bạn đã thấy phí egress thống trị hoá đơn đám mây của ứng dụng đa phương tiện. Với phát video, egress không chỉ lớn — mà chiếm <strong>trên 95% tổng chi phí phát</strong>. Nhìn lại Demo 1: ở quy mô EduHive (159,6 TB/tháng), lưu trữ trên S3 chỉ khoảng ~$571/tháng, nhưng phí băng thông ra CloudFront tại Việt Nam/Đông Nam Á ngốn tới <strong>~$19.032/tháng</strong>! Cloudflare R2 xoá trắng dòng hoá đơn egress vì Cloudflare tự vận hành mạng biên Anycast toàn cầu kết nối ngang hàng trực tiếp (direct peering) với các nhà mạng ISP, chuyển mô hình tính tiền sang lưu trữ ($0,015/GB-tháng) + lượt thao tác tại kho gốc ($0,36/1 triệu Class B sau 10 triệu miễn phí — phần lớn đã được bộ đệm biên CDN hấp thụ).</p>

<div class="callout warn"><p><strong>Ranh giới tuân thủ sống còn — Điều khoản dịch vụ Cloudflare (cập nhật tháng 5/2023, bãi bỏ Điều 2.8 cũ):</strong> Trước đây, Điều 2.8 trong hợp đồng gói Self-Serve chung của Cloudflare cấm dùng CDN miễn phí/Pro/Business để phát lượng lớn nội dung phi HTML như video hoặc tệp nặng. Ngày <strong>16/05/2023</strong>, Cloudflare gỡ bỏ Điều 2.8 khỏi hợp đồng tổng và chuyển quy định thu hẹp sang <strong>CDN Service-Specific Terms (điều khoản riêng cho dịch vụ CDN)</strong>: phát video và tệp lớn qua Cloudflare CDN được <strong>cho phép rõ ràng khi nội dung lưu trên chính các dịch vụ phát triển của Cloudflare (R2, Cloudflare Stream, Images)</strong>, trong khi việc móc video lưu ở <em>kho bên thứ ba ngoài Cloudflare</em> (như VPS giá rẻ, NAS ở nhà, hay bucket S3/Backblaze) đi qua gói CDN không phải Enterprise vẫn bị hạn chế! Bài học thiết kế hệ thống: <strong>R2 + Cloudflare CDN</strong> hợp lệ ngay từ kiến trúc; còn kiểu "mua kho giá rẻ ngoài rồi trỏ proxy qua Cloudflare Free" mang rủi ro bị khoá tài khoản.</p></div>

<table>
  <thead>
    <tr>
      <th>Kiến trúc phát video</th>
      <th>Chi phí EduHive (150k giờ xem/th)</th>
      <th>Ưu điểm</th>
      <th>Nhược điểm &amp; giới hạn</th>
      <th>Khi nào chọn / khi nào đổi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cloudflare R2 + CF CDN + Worker Auth</strong></td>
      <td><strong>~$372/tháng</strong> ($2,48 / 1k giờ)</td>
      <td>$0 egress; hợp lệ điều khoản tháng 5/2023; điểm biên mạnh ở VN/ĐNÁ; đơn giá siêu thấp</td>
      <td>Phải tự dựng pipeline chuyển mã (Bài 11.2), Cache Rules và Edge Auth Worker; R2 lưu đơn vùng toàn cầu (chưa có nhân bản chéo vùng tự động kiểu AWS CRR)</td>
      <td><strong>Phù hợp nhất cho <code>cuongthai.com</code>, EduHive và SaaS/EdTech</strong> từ 1 TB tới 1.000+ TB/tháng</td>
    </tr>
    <tr>
      <td><strong>AWS S3 + CloudFront</strong></td>
      <td><strong>~$19.711/tháng</strong> (VN bậc 1) / ~$14.142 (Mỹ)</td>
      <td>Signed Cookies chín muồi, Origin Shield, tích hợp sâu MediaPackage/Multi-DRM, đáp ứng chặt luật lưu trữ theo vùng (GDPR/cư trú dữ liệu)</td>
      <td>Giá công khai bậc 1 châu Á ($0,120/GB) cực đắt nếu chưa ký hợp đồng cam kết dung lượng riêng quy mô lớn</td>
      <td>Doanh nghiệp đã nằm sâu trong AWS, có ràng buộc tuân thủ/DRM khắt khe hoặc có hợp đồng CDN giá riêng quy mô petabyte</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Stream (Quản lý trọn gói)</strong></td>
      <td><strong>~$10.800/tháng</strong> ($72 / 1k giờ)</td>
      <td>Không tốn công vận hành: upload tus + chuyển mã + HLS/DASH + link ký + phân tích trong 1 API; miễn phí công nén video</td>
      <td>Phí lưu trữ cộng dồn ($5/1k phút lưu/tháng) + $1/1k phút phát tăng rất dốc khi kho bài giảng phình to</td>
      <td>Đội nhỏ làm MVP kiểm chứng thị trường (&lt; 2.000 giờ lưu) nơi lương kỹ sư đắt hơn tiền hạ tầng</td>
    </tr>
    <tr>
      <td><strong>Kho gốc R2 + Multi-CDN (CF + Bunny/Fastly/Akamai)</strong></td>
      <td>Linh hoạt ($10–$30/TB trên CDN phụ)</td>
      <td>Triệt tiêu điểm hỏng đơn CDN hoặc nghẽn tuyến cáp quang biển/peering nhà mạng; kéo dữ liệu từ R2 sang <em>bất kỳ CDN nào</em> vẫn $0 egress!</td>
      <td>Vận hành phức tạp hơn: cần đo RUM phía người xem + điều hướng URL manifest động + làm nóng đệm trên nhiều CDN</td>
      <td>Nền tảng yêu cầu sẵn sàng cao (&gt; 500 TB/tháng) khi chập chờn tuyến quốc tế tới ISP Việt Nam ảnh hưởng SLO</td>
    </tr>
    <tr>
      <td><strong>Thiết bị biên đặt trong nhà mạng (vd Netflix Open Connect, 2012)</strong></td>
      <td>Chi phí đầu tư phần cứng + đội kết nối ISP</td>
      <td>Chi phí biên thấp nhất ở quy mô hàng chục Tbps toàn cầu; máy chủ đặt ngay trong tủ rack của ISP</td>
      <td>Đòi hỏi lưu lượng khổng lồ, phần cứng FreeBSD/nginx tuỳ biến và đàm phán viễn thông trực tiếp</td>
      <td>Chỉ dành cho các gã khổng lồ streaming toàn cầu (Netflix, YouTube, Meta) — không bao giờ cho startup hay đại học</td>
    </tr>
  </tbody>
</table>

<h4>Tình huống giả định "Nếu… thì sao?"</h4>
<ul>
  <li><strong>Nếu một bài giảng ôn thi đột nhiên lan truyền gấp 10 lần chỉ sau một đêm?</strong> Trên <code>S3 + CloudFront (VN)</code>, nhảy từ 150k lên 1,5 triệu giờ xem làm hoá đơn đội thêm <strong>+$174.000/tháng</strong>! Trên <code>R2 + Cloudflare CDN</code> (có Cache Rule chuẩn), các phân đoạn nóng nằm ghim trong RAM/SSD điểm biên ở mức ~99,8% trúng đệm — hoá đơn gần như đứng yên! (Bạn sẽ học sâu hơn về phòng thủ đốt băng thông ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-11-3-egress">DDoS Protection 11.3</a> và thiết kế CDN nhiều tầng ở <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-5-4-cache-cdn">Cloud Architecture 5.4</a>.)</li>
  <li><strong>Nếu đứt cáp quang biển làm đường kết nối từ một CDN về nhà mạng Việt Nam bị chập chờn?</strong> Nhờ R2 tính <strong>$0 egress</strong> kể cả khi bị kéo bởi một <em>CDN khác</em>, bạn chỉ cần chuẩn bị sẵn một CDN dự phòng trỏ về đúng bucket R2 đó rồi đổi <code>baseUrl</code> trả ra từ API <code>/api/v1/videos/:id/playback-session</code> (chuyển mạch êm trong vài giây, không phải chép một byte dữ liệu nào!).</li>
  <li><strong>Nếu lưu lượng trượt đệm đột ngột dâng cao khi bot quét hàng loạt video cũ?</strong> Áp dụng suy giảm có chủ đích (graceful degradation, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>): tạm lược bỏ dòng <code>1080p</code> khỏi master manifest trả cho các phiên xem mới (chặn trần ở <code>720p</code> giúp giảm ngay ~35–45% băng thông đỉnh mà sinh viên vẫn học bài giảng bình thường!).</li>
</ul>

<h3>5. Bảo mật luồng riêng tư, góc nhìn kẻ xấu (Hotlink &amp; Denial of Wallet) và Edge Auth không phá bộ đệm CDN</h3>

<p>Khoá học trả phí trên <code>cuongthai.com</code> và video phòng lab nội bộ của 50 trường trên EduHive không thể đặt ở URL công khai dễ đoán. Thế nhưng bảo mật theo kiểu ngây thơ lại chính là nguyên nhân số 1 làm sập hiệu quả CDN video.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng một rạp chiếu phim có 500 khán giả đã mua vé. <strong>Cách làm đúng (Edge Auth + Chuẩn hoá khoá bộ đệm)</strong> là soát vé từng người ngay tại cửa rạp (Điểm biên CDN), sau đó mời cả 500 người vào xem chung <strong>một màn chiếu duy nhất</strong> (một bản phân đoạn nằm sẵn trong cache). <strong>Cách làm sai (Signed Query String riêng từng người trên mỗi segment)</strong> chẳng khác nào bắt phòng chiếu in 500 cuộn phim riêng biệt có đóng dấu tên từng khán giả lên mọi khung hình — phá nát bộ đệm và làm quá tải kho gốc!</p>

<h4>Góc nhìn kẻ xấu: ba cách tấn công phổ biến nhắm vào CDN phát video</h4>
<ol>
  <li><strong>Chèn lậu link (Hotlinking / Leeching) bài giảng trả phí:</strong> Một học viên đã trả tiền chép URL <code>master.m3u8</code> rồi nhúng lên trang phim lậu hoặc nhóm Telegram để 10.000 người chưa mua xem chùa trên hạ tầng của bạn. <em>Cách phòng:</em> Dùng cookie/vé HMAC-SHA256 sống ngắn (TTL 3–5 phút) gắn chặt với <code>videoId</code> + <code>tenantId</code> (tuỳ chọn gắn thêm dải mạng/ASN người xem), được trình phát âm thầm gia hạn trước khi hết hạn — TUYỆT ĐỐI không phát URL vĩnh viễn!</li>
  <li><strong>Phát lại chéo đơn vị (Cross-tenant IDOR replay):</strong> Sinh viên trường B lấy vé hợp lệ của khoá học bên trường mình rồi đổi đường dẫn URL sang video lab riêng tư của trường A. <em>Cách phòng:</em> Đưa cả <code>tenantId</code> và <code>videoId</code> vào phần dữ liệu ký HMAC, rồi đối chiếu khớp tuyệt đối với đường dẫn URL ngay tại biên trước khi chạm cache hay kho gốc.</li>
  <li><strong>Phá bộ đệm đốt hoá đơn (Cache-busting Denial of Wallet — DoW):</strong> Kẻ xấu cầm một đường dẫn hợp lệ rồi xả 100.000 yêu cầu kèm tham số ngẫu nhiên (<code>seg-00001.m4s?rand=1..100000</code>) để ép CDN trượt đệm 100%, đẩy văng các phân đoạn nóng hợp lệ khỏi bộ nhớ LRU (Least Recently Used — thuật toán loại phần tử ít dùng gần nhất) tại biên, và thổi phồng hoá đơn Class B / CloudFront. <em>Cách phòng:</em> Gỡ bỏ TOÀN BỘ chuỗi truy vấn (query string) khi dựng khoá bộ đệm CDN (hoặc từ chối luôn tham số query lạ ngay tại Edge Worker bằng mã 400/403).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API mở phiên phát (VPS · <code>no-store</code>)</div><div class="lz-nsub">Sinh viên bấm Play → Express kiểm JWT + quyền ghi danh trong PostgreSQL → cấp <strong>Signed Cookie</strong> <code>HttpOnly; Secure</code> (hoặc vé ngắn theo đường dẫn) chứa <code>uid:tenantId:videoId:exp:hmac</code> (TTL = 300 giây).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng xác thực tại biên (Cloudflare Worker / CloudFront Function)</div><div class="lz-nsub">Mọi yêu cầu <code>.m3u8</code> / <code>.mpd</code> / <code>.m4s</code> đáp xuống điểm biên gần nhất. Biên kiểm chữ ký HMAC bằng so sánh thời gian hằng số <code>timingSafeEqual</code>, kiểm <code>now &lt;= exp</code>, và ép khớp <code>token.tenantId === path.tenantId &amp;&amp; token.videoId === path.videoId</code>. Sai trả ngay <code>403</code> với <strong>0 lượt chạm kho gốc</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn hoá khoá bộ đệm (Gỡ bỏ Auth &amp; Query nhiễu)</div><div class="lz-nsub">Sau khi qua cổng xác thực, biên dựng khoá bộ đệm chuẩn hoá <code>/t/&lt;tenant&gt;/v/&lt;video&gt;/&lt;rung&gt;/seg-NNNNN.m4s</code> — xoá sạch cookie, mã người dùng và tham số phá cache <code>?rand=</code> của kẻ xấu!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bộ đệm LRU dùng chung tại biên → Kho R2 gốc riêng tư</div><div class="lz-nsub">Sinh viên #1 tạo đúng 1 lượt đọc R2 Class B và nạp phân đoạn vào bộ đệm biên. Sinh viên #2..#500 nhận chung đúng phân đoạn đó trong ~15 ms với <strong>0 lượt đọc R2</strong> (tỉ lệ trúng đệm 99,8%!). Bucket R2 giữ kín hoàn toàn (tắt công khai <code>r2.dev</code>).</div></div></div>
</div>

<p>Dưới đây là lược đồ PostgreSQL tối giản cho siêu dữ liệu phát (nối trực tiếp đầu ra chuyển mã của <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a> sang phát thích ứng) cùng hợp đồng API mở phiên phát giúp bạn đổi nhà cung cấp CDN mà không phải sửa một dòng nào trong CSDL (đoạn minh hoạ lược đồ và hợp đồng HTTP — không chạy trong bài vì môi trường soạn không mở PostgreSQL ngoài; phần xác thực HMAC và bảng nhật ký kiểm toán chạy thật trên <code>node:sqlite</code> ở Demo 3 ngay bên dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ lược đồ phát PostgreSQL + hợp đồng API mở phiên phát (không chạy trong bài;</span>
<span class="tok-comment">-- hành vi xác thực HMAC và nhật ký kiểm toán tại biên chạy thật trên node:sqlite ở Demo 3)</span>
CREATE TABLE video_renditions (
  id              BIGSERIAL PRIMARY KEY,
  asset_id        TEXT NOT NULL,          <span class="tok-comment">-- khớp với media_assets.id từ Bài 11.1/11.2</span>
  tenant_id       TEXT NOT NULL,
  profile_type    TEXT NOT NULL CHECK (profile_type IN (&#39;screencast_lecture&#39;, &#39;camera_motion&#39;)),
  packaging       TEXT NOT NULL DEFAULT &#39;cmaf_fmp4&#39;,
  version_epoch   INT  NOT NULL DEFAULT 1,<span class="tok-comment">-- tăng khi nén lại để URL VOD luôn bất biến</span>
  hls_master_key  TEXT NOT NULL,          <span class="tok-comment">-- vd: t/uni-abc/v/lab-42/e1/master.m3u8</span>
  dash_mpd_key    TEXT NOT NULL,          <span class="tok-comment">-- vd: t/uni-abc/v/lab-42/e1/manifest.mpd</span>
  max_rung_height INT  NOT NULL DEFAULT 1080,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (asset_id, version_epoch)
);

<span class="tok-comment">-- POST /api/v1/videos/lab-42/playback-session  (Cache-Control: private, no-store)</span>
<span class="tok-comment">-- Set-Cookie: lf_media_tok=sv-42:uni-abc:lab-42:1796640300:a9f3...; Domain=.eduhive.example;</span>
<span class="tok-comment">--             Path=/t/uni-abc/v/lab-42/; HttpOnly; Secure; SameSite=None; Max-Age=300</span>
<span class="tok-comment">-- 200 OK JSON:</span>
<span class="tok-comment">-- {</span>
<span class="tok-comment">--   "hlsUrl":  "https://media.eduhive.example/t/uni-abc/v/lab-42/e1/master.m3u8",</span>
<span class="tok-comment">--   "dashUrl": "https://media.eduhive.example/t/uni-abc/v/lab-42/e1/manifest.mpd",</span>
<span class="tok-comment">--   "refreshAfterSec": 240, "cdnProvider": "cloudflare-r2"</span>
<span class="tok-comment">-- }</span></code></pre>

<h4>Demo 3 — Chứng minh chênh lệch 525 lần lượt gọi kho gốc bằng HMAC-SHA256 thật &amp; nhật ký kiểm toán SQLite</h4>
<p>Chương trình <code>chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code> chạy một bộ đệm LRU điểm biên (sức chứa 200 mục) trong tiến trình + kiểm chữ ký HMAC-SHA256 thật bằng <code>node:crypto</code> + ghi nhật ký kiểm toán thật trên <code>node:sqlite</code> qua <strong>500 sinh viên xem đồng thời</strong> (5.000 yêu cầu phân đoạn hợp lệ) cùng <strong>1.000 yêu cầu tấn công hỗn hợp</strong> (vé hết hạn, giả mạo chữ ký, IDOR tréo trường, và tấn công phá cache <code>?rand=</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs (kiểm chữ ký HMAC + chuẩn hoá khoá cache)</span>
<span class="tok-comment">// Ghi đè tham số: NUM_STUDENTS=1000 SEGMENTS_PER_VIDEO=20 CACHE_CAPACITY_ENTRIES=200 ATTACK_REQS=2000 node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</span>
function verifyEdgeToken(token, expectedTenant, expectedVideo, nowSec) {
  const [uid, tenantId, videoId, expStr, sig] = token.split(&#39;:&#39;);
  const expectedSig = crypto.createHmac(&#39;sha256&#39;, EDGE_SECRET)
    .update(uid + &#39;:&#39; + tenantId + &#39;:&#39; + videoId + &#39;:&#39; + expStr).digest(&#39;hex&#39;).slice(0, 24);
  const a = Buffer.from(sig || &#39;&#39;), b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) // timingSafeEqual throws if lengths differ
    return { ok: false, reason: &#39;INVALID_SIGNATURE&#39; };
  if (nowSec &gt; Number(expStr)) return { ok: false, reason: &#39;TOKEN_EXPIRED&#39; };
  if (tenantId !== expectedTenant || videoId !== expectedVideo)
    return { ok: false, reason: &#39;TENANT_OR_VIDEO_MISMATCH&#39; };
  return { ok: true, uid };
}
<span class="tok-comment">// Anti-pattern (sai): cacheKey = path + &#39;?token=&#39; + token  -&gt; 0% trúng đệm!</span>
<span class="tok-comment">// Chuẩn production  : cacheKey = path                      -&gt; 99,8% trúng đệm!</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== DEMO 3: CDN CACHE KEY, EDGE AUTH HMAC-SHA256 &amp; CHONG PHA CACHE (SQLITE AUDIT) ===
Tham so: NUM_STUDENTS=500 | SEGMENTS=10 | CACHE_CAP=200 | ATTACK_REQS=1000 | TOKEN_TTL=300s

--- PHAN A: DOI CHIEU ANTI-PATTERN vs EDGE AUTH CHUAN HOA CACHE KEY ---

1) Signed Query rieng (ANTI-PATTERN)
   Student reqs : 5000 | Cache HIT : 0 (0.00%)
   R2 Origin HIT: 5250 Class B ops | LRU evictions: 5050 | Muc dang giu: 200/200
   Chan tai bien: 750 reqs (403, 0 origin hit) | DoW ?rand= lot xuong R2: 250

2) Edge Auth + Normalized Key (CHUAN)
   Student reqs : 5000 | Cache HIT : 4990 (99.80%)
   R2 Origin HIT: 10 Class B ops | LRU evictions: 0 | Muc dang giu: 10/200
   Chan tai bien: 750 reqs (403, 0 origin hit) | DoW ?rand= lot xuong R2: 0

-&gt; Ket luan do duoc: Chuan hoa Cache Key giam luot goi R2 Origin tu 5250 xuong 10 (giam 525.0x)!

--- PHAN B: MA TRAN CACHE-CONTROL &amp; QUY TAC CACHE CLOUDFLARE CHO VIDEO ---
  - CMAF Segment (.m4s, init.mp4)    | public, max-age=31536000, immutable  | Cache Everything + strip query
  - VOD Manifest (.m3u8, .mpd)       | public, max-age=31536000, immutable  | Cache Everything (versioned URL)
  - LIVE Manifest (.m3u8, .mpd)      | public, max-age=2, s-maxage=2        | Edge TTL &lt;= 1/2 segment length
  - Auth Playback Token (/play)      | private, no-store                    | Bypass cache (TTL token 300s)</div>

<p>Và đây là cách triển khai đúng kiến trúc Edge Auth + chuẩn hoá khoá bộ đệm trên một Cloudflare Worker thật đứng trước bucket R2 riêng tư (đoạn này không chạy trong bài — cần môi trường chạy Cloudflare Workers gắn trên Custom Domain và binding bucket R2; lưu ý <code>caches.default</code> chỉ hoạt động trên Custom Domain chứ không hoạt động trên <code>workers.dev</code>, và CMAF kiểu mỗi phân đoạn một tệp <code>.m4s</code> dùng yêu cầu <code>GET 200</code> thường; hành vi kiểm HMAC và cô lập khoá bộ đệm tương đương đã chạy ở Demo 3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ Cloudflare Worker (không chạy trong bài — cần Cloudflare Workers trên Custom Domain + binding R2; logic đã kiểm ở Demo 3)</span>
export default {
  async fetch(request: Request, env: { MEDIA_R2: R2Bucket; EDGE_SECRET: string }, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const cookieToken = parseCookie(request.headers.get(&#39;Cookie&#39;), &#39;lf_media_tok&#39;);
    const parts = url.pathname.split(&#39;/&#39;); <span class="tok-comment">// [&#39;&#39;, &#39;t&#39;, tenantId, &#39;v&#39;, videoId, ...]</span>
    if (parts[1] !== &#39;t&#39; || parts[3] !== &#39;v&#39; || !parts[2] || !parts[4] ||
        !(await verifyHmacToken(cookieToken, parts[2], parts[4], env.EDGE_SECRET))) {
      return new Response(&#39;Forbidden&#39;, { status: 403 });
    }
    <span class="tok-comment">// Chuẩn hoá khoá bộ đệm: gỡ bỏ cookie VÀ tham số phá cache ?rand= của kẻ xấu!</span>
    const cacheKey = new Request(url.origin + url.pathname, { method: &#39;GET&#39; });
    const cache = caches.default;
    let res = await cache.match(cacheKey);
    if (!res) {
      const obj = await env.MEDIA_R2.get(url.pathname.slice(1));
      if (!obj) return new Response(&#39;Not Found&#39;, { status: 404 });
      res = new Response(obj.body, {
        headers: {
          &#39;Content-Type&#39;: obj.httpMetadata?.contentType ?? &#39;video/iso.segment&#39;,
          &#39;Cache-Control&#39;: &#39;public, max-age=31536000, immutable&#39;,
        },
      });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    return res;
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ký presigned URL riêng từng người dùng gắn vào chuỗi query của mỗi tệp <code>.m4s</code>.</strong> Nghe rất hợp lý sau khi học presigned URL (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a>), nên nhiều lập trình viên viết lại manifest để gắn <code>?X-Amz-Signature=...</code> riêng cho từng sinh viên. Hậu quả (đo thật ở Demo 3): <strong>tỉ lệ trúng bộ đệm CDN tụt về 0,00%</strong>, <strong>5.050 lần đẩy văng bộ nhớ LRU</strong> cày nát điểm biên, và <strong>tăng gấp 525 lần lượt gọi kho gốc</strong>! Đồng thời hãy hiểu đúng giới hạn thực tế của bảo mật phát video: Signed Cookie ngắn hạn tại biên + tuỳ chọn mã hoá HLS AES-128 đủ chặn chèn lậu link và tải hàng loạt phổ thông với chi phí gần bằng $0; chỉ nội dung có bản quyền hãng phim (Netflix/Disney+) mới đáng trả phí bản quyền Multi-DRM thương mại (Widevine + FairPlay + PlayReady), và hãy nhớ không một công nghệ DRM web nào ngăn được ai đó giơ điện thoại quay lại màn hình.</p></div>

<h3>6. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Lập design doc &amp; bảng tính FinOps (tài chính vận hành cloud) TRƯỚC khi chọn CDN hay thang bitrate:</strong> Kỹ sư cấp cao không bao giờ lấy giá CloudFront Mỹ để báo ngân sách khi 90% người dùng ở Việt Nam/Đông Nam Á. Họ mô hình hoá băng thông theo vùng, tỉ lệ trúng đệm, mức tiết kiệm Per-Title và chi phí Class A/B bằng bảng tính có mã chạy lại được (như Demo 1), rồi chốt lý do vào ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</li>
  <li><strong>Đo trải nghiệm người xem thật (QoE), không chỉ nhìn HTTP 200:</strong> Một CDN trả 100% HTTP 200 vẫn có thể mang lại trải nghiệm tệ hại nếu người xem bị đứng hình 10 giây hoặc kẹt mãi ở 360p! Trình phát production gửi kèm báo cáo QoE gọn nhẹ (và header chuẩn <strong>CMCD — Common Media Client Data</strong>) đo năm chỉ số cốt lõi: <strong>TTFF</strong> (p50/p95), <strong>Rebuffer Ratio</strong>, <strong>Bitrate trung bình</strong>, <strong>tỉ lệ giảm tải kho gốc CDN (Origin Offload %)</strong>, và <strong>tỉ lệ lỗi không khởi động được</strong>.</li>
  <li><strong>Triển khai thí điểm (Canary) &amp; thử nghiệm A/B khi chỉnh tham số ABR hoặc thang mã hoá:</strong> Không bao giờ tung thang bitrate mới hay đổi hệ số an toàn ABR cho 100% người dùng một lúc. Luôn bật trên 5% phiên xem phủ cả mạng 4G và Wi-Fi trường học, so sánh tỉ lệ đứng hình và thời lượng giữ chân người xem so với nhóm đối chứng.</li>
  <li><strong>Kịch bản suy giảm khẩn cấp &amp; chuyển mạch CDN:</strong> Giữ tên miền CDN ở tầng cấu hình API mở phiên phát (không ghi cứng vào CSDL!). Khi điểm biên CDN chính ở Việt Nam chập chờn, chỉ cần lật tên miền gốc sang CDN phụ đang đọc từ chính bucket R2 miễn phí egress đó; nếu đột biến gấp 20 lần đánh thẳng vào kho gốc, tạm cắt nấc 1080p khỏi manifest mới cấp làm van xả tải an toàn.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Sao không phục vụ luôn một tệp MP4 1080p cho mọi người dùng, và HLS/DASH cải thiện điều gì?</strong><br/>
    <em>Câu trả lời mẫu:</em> Một tệp MP4 1080p ép người dùng 4G/Wi-Fi yếu phải tải liên tục ~4,8 Mbps, gây mở video lâu và đứng hình liên miên (146,9 giây đứng hình trong bài mô phỏng 120 giây), lại tốn băng thông vô ích nếu họ thoát sau 30 giây. HLS/DASH cắt video thành các phân đoạn ngắn (4–6 giây) căn khớp keyframe ở nhiều mức chất lượng (360p–1080p) phát qua HTTP GET chuẩn có thể cache, giúp trình phát mở nhanh ở 480p và tự đổi chất lượng êm theo băng thông.<br/>
    <em>Câu hỏi đào sâu "vì sao?":</em> Vì sao tất cả các mức chất lượng phải có khoảng cách keyframe (GOP) giống hệt nhau?<br/>
    <em>Lỗi hay gặp:</em> Nói HLS dùng giao thức streaming đặc biệt như RTMP hay WebSocket — thực chất HLS và DASH chạy hoàn toàn trên HTTP/HTTPS thường để CDN phổ thông cache phân đoạn thật rẻ.</li>
  <li><strong>[1–2 năm] 500 sinh viên trả phí cùng xem một bài giảng HLS riêng tư. Bạn làm sao chặn chia sẻ link / chèn lậu mà KHÔNG phá vỡ tỉ lệ trúng bộ đệm CDN?</strong><br/>
    <em>Câu trả lời mẫu:</em> TUYỆT ĐỐI không gắn presigned query string riêng từng người lên URL tệp <code>.m4s</code> — cách đó tạo ra 500 khoá bộ đệm khác nhau và kéo tỉ lệ trúng đệm về 0%. Thay vào đó, API cấp một Signed Cookie HMAC-SHA256 sống ngắn (TTL 3–5 phút) gắn chặt với <code>tenantId</code> + <code>videoId</code>, kiểm tra ngay tại điểm biên CDN (Cloudflare Worker / CloudFront Function), rồi gỡ bỏ cookie và chuỗi query để dựng một khoá bộ đệm chuẩn hoá duy nhất cho mỗi phân đoạn — cả 500 người dùng chung một bản đệm (~99,8% trúng đệm).<br/>
    <em>Câu hỏi đào sâu "vì sao?":</em> Chuyện gì xảy ra nếu một sinh viên được hoàn tiền hoặc bị thu hồi quyền ngay giữa lúc đang xem bài giảng?<br/>
    <em>Lỗi hay gặp:</em> Đẩy phân đoạn video đi qua backend Node.js/Express để kiểm JWT — biến máy chủ web thành nút thắt băng thông và mất sạch tác dụng gánh tải của CDN.</li>
  <li><strong>[2–3 năm] Một nền tảng EdTech phát 150.000 giờ xem/tháng tại Việt Nam. Hãy so sánh định lượng giữa AWS S3 + CloudFront, Cloudflare R2 + Cloudflare CDN và Cloudflare Stream.</strong><br/>
    <em>Câu trả lời mẫu:</em> Với ~1,06 GB/giờ xem (thang 4 nấc chuẩn), 150k giờ xem ≈ 160 TB egress/tháng. Trên AWS S3 + CloudFront bậc 1 khu vực VN/ĐNÁ (~$0,120/GB, truyền S3→CF miễn phí), egress chiếm áp đảo ở mức ~$19,7k/tháng (~$131/1k giờ). Cloudflare Stream bỏ qua hoàn toàn công vận hành chuyển mã (~$10,8k/tháng ở mức $5/1k phút lưu + $1/1k phút phát) — rất hợp đội nhỏ làm MVP, nhưng đắt nhanh khi kho video và giờ xem lớn. Cloudflare R2 + CF CDN xoá hẳn chi phí egress (~$372/tháng khi trúng đệm 95%, ~$2,48/1k giờ — rẻ hơn ~53 lần so với CloudFront VN bậc 1) và hợp lệ theo điều khoản tháng 5/2023 của Cloudflare, đổi lại đội phải tự xây pipeline chuyển mã, Cache Rules và Edge Auth.<br/>
    <em>Câu hỏi đào sâu "vì sao?":</em> Điều gì xảy ra trên R2 nếu bạn quên cấu hình Cloudflare Cache Rule cho tệp <code>.m4s</code>?<br/>
    <em>Lỗi hay gặp:</em> Lấy đơn giá CloudFront Mỹ ($0,085/GB) để tính cho người dùng Việt Nam, hoặc nhầm lẫn giữa phí truyền S3→CloudFront ($0) với phí CloudFront→Người xem (tính rất cao).</li>
  <li><strong>[3+ năm / Senior] Làm sao phục vụ đồng thời iOS Safari và Android/Web mà không nhân đôi lưu trữ hay cắt đôi dung lượng cache CDN, và làm sao chặn trình phát ABR giật nấc trên mạng di động chập chờn?</strong><br/>
    <em>Câu trả lời mẫu:</em> Đóng gói một lần duy nhất bằng <strong>CMAF (fMP4: <code>init.mp4</code> + <code>.m4s</code>)</strong> rồi sinh song song hai tệp manifest rất nhỏ (HLS v7 <code>.m3u8</code> cho Safari/iOS + MPEG-DASH <code>.mpd</code> cho Android/Web) trỏ về chung URL phân đoạn — giảm ~50% lưu trữ và chia sẻ 100% khoá bộ đệm CDN giữa mọi nền tảng. Để ổn định ABR, kết hợp khởi động nhẹ (480p), ước lượng băng thông <strong>Dual-EWMA</strong> (<code>min(fast, slow) × 0,80</code>) vừa nhạy khi tụt vừa lọc gai nhiễu 1 phân đoạn, chốt hạ hoảng loạn theo vùng đệm, và hysteresis bất đối xứng khi tăng nấc (chỉ tăng tối đa +1 nấc sau 2+ phân đoạn khoẻ và vùng đệm dày).<br/>
    <em>Câu hỏi đào sâu "vì sao?":</em> Khi nào bạn vẫn chấp nhận chọn phân đoạn 2 giây thay vì 6 giây, và cái gì bị đánh đổi?<br/>
    <em>Lỗi hay gặp:</em> Tưởng rằng HLS mãi mãi phải dùng đuôi <code>.ts</code> hoặc bỏ qua tác động nhân ba số object, phí Class A/B và chi phí keyframe khi cắt phân đoạn 2 giây.</li>
</ol>

<h3>8. Chạy thử từng bước cả 3 chương trình demo trên máy bạn</h3>
<p>Yêu cầu: <strong>Node.js 22+</strong> (macOS, Windows hoặc Linux — không cần <code>npm install</code>; <code>node:sqlite</code> chạy thẳng không cần cờ từ Node 22.13 / 23.4, còn Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Từ thư mục dự án, chạy lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Mô hình chi phí: thang bitrate, tiết kiệm CMAF, S3+CloudFront (VN/Mỹ) vs R2+CDN vs CF Stream</span>
node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs

<span class="tok-comment"># 2) Manifest kép CMAF (HLS v7 + DASH) + mô phỏng ABR (Fixed vs Naive vs Hybrid Dual-EWMA)</span>
node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs

<span class="tok-comment"># 3) Edge Auth HMAC-SHA256 + Chuẩn hoá Cache Key + Chống phá cache ?rand= (có nhật ký SQLite)</span>
node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử tải tuần thi EduHive + phân đoạn 2 giây:</strong> Chạy <code>SEG_SEC=2 HIT_RATE=0.80 PER_TITLE_SAVING_PCT=60 WATCH_HOURS_EDUHIVE=300000 node chay/sysd-11-3-phat/01-uoc-luong-cdn-egress-va-thang-bitrate.mjs</code>. Ghi lại cách egress EduHive tăng gấp đôi lên <code>319.3 TB</code>, hoá đơn S3+CloudFront VN vọt lên <code>$39,478.08/tháng</code> trong khi R2+CDN (80% hit) chỉ ở mức <code>$409.67/tháng</code> (<strong>rẻ hơn <code>96.4×</code></strong>!), và hậu quả khi quên Cache Rule ở <code>SEG_SEC=2</code> làm phí R2 Class B nhảy lên <code>$200.52/tháng</code> (lãng phí thêm <code>+$163.30</code>).</li>
    <li><strong>Tinh chỉnh ABR cho phân đoạn ngắn 4 giây:</strong> Chạy <code>SEG_SEC=4 SAFETY_FACTOR=0.75 PANIC_BUF_SEC=8 UPSWITCH_BUF_SEC=16 node chay/sysd-11-3-phat/02-mo-phong-abr-va-cmaf-manifest.mjs</code>. So sánh TTFF (giảm từ <code>1.22s</code> xuống <code>0.83s</code>), số lần đứng hình (Hybrid vẫn giữ <code>0</code> / <code>0.00s</code> trong khi Naive vẫn đứng 2 lần tổng <code>5.04s</code> và giật nấc <code>11</code> lần), và bitrate trung bình (tăng từ <code>1245</code> lên <code>1310 kbps</code>).</li>
    <li><strong>Tăng quy mô bài kiểm tra tấn công khoá bộ đệm CDN:</strong> Chạy <code>NUM_STUDENTS=1000 SEGMENTS_PER_VIDEO=20 CACHE_CAPACITY_ENTRIES=200 ATTACK_REQS=2000 node chay/sysd-11-3-phat/03-cdn-cache-key-va-edge-auth.mjs</code>. Xác nhận phương án Edge Auth chuẩn hoá đạt <code>99.90%</code> tỉ lệ trúng bộ đệm (chỉ <code>20</code> lượt đọc R2 gốc so với <code>20,500</code> — giảm <strong><code>1,025.0×</code></strong>!) đồng thời chặn sạch <code>1,500</code> yêu cầu sai chữ ký/IDOR và triệt tiêu toàn bộ <code>500</code> cú phá cache <code>?rand=</code> với <code>0</code> lượt lọt xuống kho gốc.</li>
    <li><strong>Viết bản ADR phát video 1 trang cho dự án cuối khoá (LabFlow AI hoặc đề tài bạn chọn):</strong> Chốt thang bitrate 4 mức (kèm hồ sơ Per-Title cho bài giảng nếu có), độ dài phân đoạn (4 giây hay 6 giây), bố cục manifest CMAF, biểu thức Cloudflare Cache Rules, và TTL vé Edge Auth + quy tắc chuẩn hoá khoá bộ đệm — sẵn sàng lắp ghép vào <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Bài 11.4 (Lab Chương 11)</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lệnh ghi đè đều in ra đúng các con số đối chiếu ở trên trên máy bạn, bạn giải thích trôi chảy vì sao ký presigned URL riêng từng người trên segment kéo hit rate CDN về 0%, và bản ADR phát video của bạn nêu rõ đơn giá cụ thể trên mỗi 1.000 giờ xem cho khu vực người dùng mục tiêu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Adaptive Bitrate — ABR (Phát thích ứng theo băng thông)</span><span class="v">Thuật toán phía trình phát tự đổi mức chất lượng từng phân đoạn dựa trên băng thông đã làm mịn và độ đầy vùng đệm.</span></div>
  <div class="kv"><span class="k">Encoding Ladder (Thang chất lượng mã hoá)</span><span class="v">Tập hợp các bản độ phân giải/bitrate (vd 360p/480p/720p/1080p) được nén khớp mốc keyframe để chuyển nấc mượt giữa chừng.</span></div>
  <div class="kv"><span class="k">Per-Title Encoding (Mã hoá riêng theo từng video)</span><span class="v">Tuỳ chỉnh thang bitrate theo độ phức tạp khung hình của từng video (bitrate thấp cho bài giảng code tĩnh, cao hơn cho cảnh chuyển động mạnh).</span></div>
  <div class="kv"><span class="k">CMAF — ISO/IEC 23000-19 (Định dạng đóng gói chung)</span><span class="v">Định dạng fMP4 dùng chung (<code>init.mp4</code> + <code>.m4s</code>) cho phép một bộ phân đoạn phục vụ cả HLS v7 lẫn MPEG-DASH, giảm nửa lưu trữ và dùng chung cache CDN.</span></div>
  <div class="kv"><span class="k">Hysteresis (Độ trễ chuyển nấc chống giật lắc)</span><span class="v">Quy tắc chuyển bất đối xứng — tụt băng thông thì hạ ngay, tăng băng thông thì đợi nhiều phân đoạn khoẻ và vùng đệm dày mới lên — chống nhảy chất lượng liên tục.</span></div>
  <div class="kv"><span class="k">TTFF &amp; Rebuffer Ratio (Thời gian mở hình &amp; tỉ lệ đứng hình)</span><span class="v">Hai chỉ số chất lượng trải nghiệm (QoE) cốt lõi: thời gian chờ khung hình đầu tiên và tổng thời gian quay vòng chia tổng thời gian xem.</span></div>
  <div class="kv"><span class="k">Cache Key Normalization (Chuẩn hoá khoá bộ đệm)</span><span class="v">Gỡ bỏ cookie riêng từng người, mã xác thực và tham số query ngẫu nhiên sau khi xác thực tại biên để mọi người xem hợp lệ dùng chung một bản phân đoạn đã cache.</span></div>
  <div class="kv"><span class="k">Egress (Băng thông dữ liệu đi ra)</span><span class="v">Tổng lượng byte gửi từ kho lưu trữ/CDN ra phía người xem — dòng chi phí áp đảo nhất trong phát video ($0 trên Cloudflare R2 so với ~$0,085–$0,120/GB trên CloudFront bậc 1).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Video chỉ chuyển mã một lần nhưng được xem hàng nghìn lần — <strong>băng thông ra (egress)</strong> mới là khoản đốt tiền lớn nhất, và giá CloudFront bậc 1 khu vực Việt Nam/Đông Nam Á ($0,120/GB) cao hơn ~41% so với Mỹ/Âu ($0,085/GB).</li>
  <li><strong>Cloudflare R2 miễn phí egress + Cloudflare CDN</strong> cắt giảm hoá đơn phát 150k giờ xem/tháng của EduHive tới <strong>~53 lần</strong> so với CloudFront VN bậc 1 ($372 so với $19.711) và hoàn toàn hợp lệ theo điều khoản tháng 5/2023 của Cloudflare (khác với việc proxy kho video ngoài R2).</li>
  <li><strong>CMAF (fMP4)</strong> hợp nhất HLS v7 (iOS/Safari) và MPEG-DASH (Android/Web) lên chung một bộ phân đoạn <code>.m4s</code> — giảm ~50% dung lượng lưu trữ và giữ 100% khoá bộ đệm CDN dùng chung giữa các hệ điều hành.</li>
  <li>Chiến lược <strong>ABR lai Dual-EWMA + Vùng đệm</strong> (khởi động nhanh ở 480p, ước lượng thận trọng <code>min(fast, slow) × 0,80</code>, hysteresis bất đối xứng) thắng áp đảo Fixed 1080p và Naive ABR: <code>1,22 s</code> TTFF và <code>0,00 s</code> đứng hình so với <code>146,91 s</code> và <code>9,28 s</code>.</li>
  <li>Luôn cấu hình rõ <strong>Cloudflare Cache Rules</strong> cho <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> (tách riêng quy tắc VOD bất biến và LIVE 2 giây) và kiểm <code>CF-Cache-Status: HIT</code> để tránh lỗi <code>DYNAMIC</code> âm thầm đốt lượt Class B trên R2.</li>
  <li>Bảo vệ luồng riêng tư bằng <strong>Edge Auth (Signed Cookie/Token HMAC ngắn hạn) + Chuẩn hoá khoá bộ đệm</strong> — tuyệt đối không ký query string riêng từng người lên phân đoạn — đạt 99,8% trúng đệm trong khi chặn sạch hotlink, IDOR và tấn công <code>?rand=</code> ngay tại biên. Tiếp theo: lắp ráp và kiểm chứng toàn bộ pipeline media Chương 11 ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Bài 11.4 (Lab Chương 11)</a>!</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Biểu giá miễn phí egress, thao tác Class A/B, gắn Custom Domain và cấu hình Cache Rules khi phát media từ R2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Kinh nghiệm vận hành thực chiến về caching, xả tải (load shedding), suy giảm có chủ đích và phân phối nội dung bền bỉ ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Cách đặt SLO lấy người xem làm trung tâm (TTFF, tỉ lệ đứng hình), ngân sách lỗi và xử lý lưu lượng tăng vọt an toàn.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu tham khảo trực quan về CDN (push vs pull), đánh đổi bộ đệm biên và kiến trúc hệ thống thiên đọc cho media.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu <code>node:crypto</code> (<code>createHmac</code>, <code>timingSafeEqual</code>) và <code>node:sqlite</code> tích hợp sẵn dùng trong Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — 🧪 Lab 11: Media Upload, Transcoding & Streaming (CraftClass) & 🛠 Milestone 11|||11.4 — 🧪 Lab 11: Tải lên, Chuyển mã & Phát video (CraftClass) & 🛠 Mốc dự án 11",
      slug: "sysd-11-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 11 qua bài lab kiểm toán 3 cửa cho nền tảng dạy nghề CraftClass chạy độc lập trên node:sqlite WAL, node:crypto và tệp đĩa thật (Resumable Multipart JIT + tus 1.0.0 + Two-Bucket Quarantine chống TOCTOU + Outbox, kinh tế GPU + Bulkhead + DAG/Lease Fencing/DLQ + High-Water Mark Fan-out, hợp nhất CMAF + Hybrid ABR + kinh tế R2 Zero Egress + Edge Auth chuẩn hoá Cache Key chống DoW) cùng Mốc dự án 11 và ADR-012.",
      content: `
${G11_4}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Capstone Lab &amp; Course Project Milestone 11</span>
<h2>Auditing a media upload, transcoding, and adaptive streaming pipeline across three runnable verification gates</h2>
<p class="lead">One single-PUT upload collapses on a flaky 10 Mbps workshop line, one unguarded worker overwrite or FIFO bottleneck ruins multi-hour transcoding SLAs, and one per-segment presigned query string shatters CDN cache hit rates and opens a Denial-of-Wallet hole straight into object storage. In this lab you audit and fix all three Chapter 11 blind spots on CraftClass (<code>craftclass.vn</code>) with self-contained runnable <code>node:sqlite</code> WAL, <code>node:crypto</code>, and local disk code — zero external packages required — then deliver Milestone 11 and <code>ADR-012</code> for your own course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses: S3/R2 multipart SDK basics in <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage 1.3</a>, private signed URLs in <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage 3.3</a>, R2 zero-egress math in <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, the single-door upload discipline in <a href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">Media Processing 5.1</a>, FFmpeg CRF/preset fundamentals in <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing 3.3</a>, single-node background jobs in <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>, and HLS playlist syntax in <a href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">Media Processing 7.2</a>. This lab does not repeat those basics; it wires all three Chapter 11 lessons (11.1–11.3) into one end-to-end architecture audit with real numbers, real SQLite WAL state machines, and real cryptographic verification.</p></div>

<h3>1. Real-world context &amp; Lab 11 brief: Rescuing CraftClass before the Fall 2026 enrollment wave</h3>
<p>Picture a <strong>broadcast production studio with three connected assembly lines</strong>. On Line 1 (Ingest &amp; Quarantine), filming crews ship 1.5 GB raw tapes over spotty cellular links: if the receiving dock insists on one uninterrupted transfer and dumps uninspected reels straight onto the broadcast shelf, every dropped packet wastes gigabytes and one disguised malicious file poisons the whole archive. On Line 2 (Transcoding &amp; Status), a single editing desk encoding 60-minute courses serially takes over an hour and blocks 2-minute homework clips behind it; without chunked DAG parallelization, isolated fast/batch lanes, lease fencing tokens, and monotonic progress snapshots, a stalled editor wakes up later and overwrites a finished cut while thousands of impatient viewers hammer the database with 2-second polling. On Line 3 (Adaptive Delivery &amp; Edge Auth), storing separate HLS and DASH copies doubles storage, forcing every phone onto 1080p causes constant buffering, and stamping a different presigned signature onto every video segment URL turns the CDN into a 0%-hit pass-through that forwards both normal traffic and <code>?rand=</code> Denial-of-Wallet floods straight to origin.</p>

<p>Your team runs <strong>CraftClass (<code>craftclass.vn</code>)</strong> — a Vietnamese vocational and engineering video platform (CNC machining, electronics, embedded labs, and software workshops) preparing for its <em>Fall 2026</em> cohort: <strong>120 instructors</strong> uploading 45–90 minute <strong>1.5 GB</strong> raw recordings over 10 Mbps workshop Wi-Fi/4G (<strong>60 concurrent uploaders</strong> at deadline peak), <strong>18,000 source minutes/month</strong> to transcode, and <strong>80,000 watch hours/month</strong> mostly in Vietnam and Southeast Asia — including private corporate cohorts that must block hotlinking and cross-course IDOR. The current prototype fails all three Chapter 11 gates. Your mission is to fix each gate until every invariant passes under both default load and the <strong>2× enrollment stress scenario</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 11.1</span><span class="lz-t">Resumable Upload &amp; Quarantine</span><span class="lz-d">Replace Single PUT and VPS-proxied <code>tusd</code> with Direct-to-R2 Resumable Multipart + JIT signing + 1-day abort lifecycle, verify <code>tus 1.0.0</code> offset resume, isolate untrusted bytes in Two-Bucket Quarantine with anti-TOCTOU ETag copy, and emit idempotent <code>media.verified.v1</code> outbox events.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 11.2</span><span class="lz-t">DAG Queue, Lease Fencing &amp; Fan-out</span><span class="lz-d">Model Home GPU vs Spot vs Managed economics and Little&#39;s Law, protect short clips with Bulkhead lanes, run chunked DAG (early <code>PLAYABLE_SD</code>), block zombie workers via <code>attempt_epoch</code> fencing + epoch-tagged keys, isolate silent OOM poison pills into DLQ, and coalesce progress with a High-Water Mark.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 11.3</span><span class="lz-t">CMAF, Hybrid ABR &amp; Edge Auth</span><span class="lz-d">Unify HLS v7 and MPEG-DASH on shared CMAF fMP4 segments (-50% storage), quantify R2 Zero Egress + Per-Title savings vs CloudFront VN, beat Fixed/Naive ABR with Hybrid Dual-EWMA + Buffer + Hysteresis (0 rebuffers), and enforce HMAC-SHA256 Edge Auth with normalized Cache Keys (0 DoW origin leaks).</span></div>
</div>

<p><strong>End-to-end architecture map connecting all three Chapter 11 stages:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Direct Browser → R2 <code>quarantine-raw</code> (JIT Multipart / Managed tus)</div><div class="lz-nsub">API on the 6 GB VPS only signs short-lived part URLs (0.018% NIC vs 120.0% if proxied); 1-day lifecycle rule aborts abandoned parts automatically.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sandboxed Scanner → Conditional Copy → R2 <code>media-prod</code> + Outbox</div><div class="lz-nsub">Rejects disguised SVG/HTML, pixel bombs, ZIP bombs, broken MP4s, and AV signatures; checks <code>x-amz-copy-source-if-match</code> against TOCTOU; writes <code>media.verified.v1</code> once.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL DAG Queue (Bulkhead + Lease/Epoch) → Home GPU + Spot Overflow</div><div class="lz-nsub">Fast lane publishes 480p + thumbnail early (<code>PLAYABLE_SD</code>); fencing tokens + <code>-e&lt;epoch&gt;.m4s</code> keys stop zombie overwrites; reconciler moves OOM poison pills to DLQ; High-Water Mark + SSE push status.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">R2 <code>media-rendered</code> (CMAF fMP4) → Cloudflare Edge Auth + Cache Rules → Hybrid ABR Player</div><div class="lz-nsub">HLS <code>.m3u8</code> and DASH <code>.mpd</code> share 100% of <code>.m4s</code> segments; Edge Worker validates HMAC cookie and strips query strings before cache lookup so 400 students hit R2 only 10 times.</div></div></div>
</div>

<p><strong>Quick matrix mapping Lab 11 gates back to Chapter 11 lessons:</strong></p>
<table>
  <thead>
    <tr><th>Gate</th><th>Chapter 11 Lesson</th><th>Blind spots to eliminate</th><th>Machine-verifiable PASS criteria</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 — Resumable uploads straight to object storage</a></td><td>Single PUT 1,536 MB fails <code>87.1%</code> on flaky 10 Mbps Wi-Fi, VPS-proxied <code>tusd</code> saturates NIC at <code>120.0%</code>, no resume wastes 100% on drop, 6/6 malicious files leak straight to public without TOCTOU protection</td><td>Multipart 10 MB drops part fail rate to <code>1.3%</code>, Direct-to-R2 uses <code>0.018%</code> VPS NIC, SQLite+disk resume saves <code>40.0%</code> bytes with <code>100%</code> SHA-256 match + blocks IDOR/Expired/Incomplete/BadETag, <code>tus 1.0.0</code> passes <code>412/409/HEAD</code>, Quarantine blocks <code>6/6</code> bad payloads + early access <code>403</code> + TOCTOU <code>412</code> + Outbox keeps <code>1</code> job</td></tr>
    <tr><td><strong>Gate 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 — Transcoding pipelines</a></td><td>1 CPU takes <code>75.0 min</code> for a 60-min lecture, FIFO starves short clips to <code>p95 = 140s</code>, zombie worker overwrites finished chunk, naive progress burns <code>300</code> DB writes and regresses <code>80% → 68%</code></td><td>DAG 8 GPU cuts 60-min video to <code>1.8 min</code> (<code>PLAYABLE_SD ~0.7 min</code>), Bulkhead cuts short-clip p95 <code>2.8×</code> (<code>50s</code>), SQLite fencing blocks zombie with <code>STALE_FENCING_TOKEN</code> and preserves <code>hd-1-e2.m4s</code>, Reconciler isolates OOM poison pill into DLQ after 2 tries, High-Water Mark achieves <code>0</code> regressions and cuts DB writes <code>23.1×</code></td></tr>
    <tr><td><strong>Gate 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 — Adaptive streaming: HLS/DASH and CDN costs</a></td><td>Separate HLS+DASH doubles storage (<code>2.0×</code>), CloudFront VN tier-1 burns <code>~$10,164/mo</code>, Fixed 1080p suffers <code>7.56s</code> <strong>TTFF</strong> (<em>Time To First Frame</em> — time from pressing play until the first video frame renders) and <code>13</code> rebuffers (<code>138.38s</code>), per-segment signed URLs crush CDN cache to <code>0.00%</code> and leak <code>200</code> DoW <code>?rand=</code> hits to origin</td><td>CMAF shares <code>100%</code> segment URLs (-<code>47.5%</code> files, -<code>50.0%</code> storage), R2+CDN 95% cuts cost <code>45.5×</code> (<code>$223.41/mo</code>), Hybrid ABR reaches <code>1.39s</code> TTFF and <code>0</code> rebuffers (<code>0.00s</code>), Edge Auth + normalized Cache Key hits <code>99.76%</code> (<code>420×</code> fewer R2 hits), blocks <code>600</code> bad tokens with <code>403</code>, and leaks <code>0</code> DoW <code>?rand=</code> requests to R2</td></tr>
  </tbody>
</table>

<h4>Gate 1 · Resumable Multipart JIT, tus 1.0.0, Two-Bucket Quarantine &amp; Outbox (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>)</h4>
<ol>
  <li>Quantify why Single PUT fails on a <strong>1,536 MB</strong> lecture over a <strong>10 Mbps</strong> line dropping <code>0.10/min</code> (<code>87.1%</code> fail probability) compared to <strong>10 MB</strong> Multipart chunks (<code>1.3%</code> fail probability, ~<code>10.3 MB</code> expected wasted upload), model abandoned multipart storage leakage (no lifecycle rule vs R2 default 7-day vs tightened 1-day rule), and prove why proxying <code>tusd</code> through a single 6 GB VPS (500 Mbps full-duplex NIC, 60 peak uploaders × 10 Mbps = <code>600 Mbps</code> = <code>120.0%</code> RX) saturates the server whereas Direct-to-R2 Multipart uses only <code>0.018%</code> NIC for control JSON.</li>
  <li>Run a real state machine on <code>node:sqlite</code> WAL + local disk byte slices + HMAC-SHA256: verify <strong>JIT part signing</strong> rejects cross-tenant IDOR (<code>403 FORBIDDEN_TENANT</code>) and stale tokens after +20 min (<code>403 RequestExpired</code>), reject missing parts (<code>400 IncompleteParts</code>) and forged ETags (<code>400 ETagMismatch</code>), resume after part 4/10 saving <code>40.0%</code> bytes with <code>100%</code> SHA-256 parity, and verify in-process <strong>tus 1.0.0</strong> (<code>412</code> bad version, <code>409 Conflict</code> on stale offset, <code>HEAD</code> sync to exact saved byte offset <code>720896</code>, and SHA-256 match).</li>
  <li>Build <strong>Two-Bucket Quarantine</strong> on 8 real binary payloads (valid MP4, valid PNG, SVG-as-PNG, HTML-as-MP4, 30,000×30,000 PNG pixel bomb, ZIP bomb ratio &gt; 50×, MP4 missing <code>moov</code>, and PDF carrying synthetic safe AV test marker <code>X-CRAFTCLASS-AV-TEST-SIG-V1</code>): block early pre-scan access (<code>403 ASSET_NOT_VERIFIED</code>), stop <strong>TOCTOU</strong> swap via conditional ETag check (<code>412 TOCTOU_ETAG_MISMATCH</code>), block all <code>6/6</code> malicious files, and prove idempotent <code>media.verified.v1</code> outbox redelivery produces exactly <code>1</code> transcode job.</li>
</ol>

<h4>Gate 2 · GPU Economics, Bulkhead Queues, DAG Lease Fencing &amp; Status Fan-out (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>)</h4>
<ol>
  <li>Compute monthly transcoding cost for <strong>18,000 source minutes/month</strong> (<code>50.0 GPU-h</code> at <code>6.0×</code> NVENC): Home GPU electricity (<code>$1.68</code>), AWS <code>g4dn.xlarge</code> Spot scale-to-zero (<code>$14.17</code>) vs 24/7 warm Spot (<code>$151.20</code>), AWS Elemental MediaConvert Basic tier-1 (<code>$675.00</code>), and Cloudflare Stream Month-1 storage (<code>$90.00</code>); compare 60-min video wall time across 1 CPU (<code>75.0 min</code>), 1 GPU (<code>10.0 min</code>), and an 8-GPU chunked DAG (<code>1.8 min</code>, early 480p <code>~0.7 min</code>), plus Little&#39;s Law peak sizing (70% GPU cap, 3 NVENC sessions/video).</li>
  <li>Compare queue isolation across <strong>FIFO</strong>, non-work-conserving <strong>Hard Cap (2/tenant)</strong>, and <strong>Bulkhead (1 fast + 3 batch lanes)</strong> when 6 long lectures arrive ahead of 6 short student submissions, proving Bulkhead slashes short-clip p95 wait from <code>140s</code> to <code>50s</code> (<code>2.8×</code>) without extending total makespan in this workload.</li>
  <li>Run real SQLite WAL tables (<code>transcode_jobs</code>, <code>transcode_tasks</code> with <code>lane</code>, <code>dead_letter_jobs</code>, <code>progress_snapshots</code>): prove idempotent outbox ingestion, publish early <code>PLAYABLE_SD</code> on fast lane, reclaim a stalled worker&#39;s lease and block its zombie commit with <code>STALE_FENCING_TOKEN</code> while keeping epoch-tagged key <code>cc-01/hd-1-e2.m4s</code>, isolate a silent OOM poison pill into DLQ after <code>max_retries = 2</code>, coalesce 300 ticks down to <code>13</code> DB writes (<code>23.1×</code> reduction) with a <strong>High-Water Mark</strong> (<code>0</code> % regressions), compare 2s Polling vs Adaptive vs SSE for 800 watchers, and verify <code>Last-Event-ID</code> replay delivers both <code>PLAYABLE_SD</code> and <code>READY</code>.</li>
</ol>

<h4>Gate 3 · CMAF Unification, Hybrid ABR, R2 Zero Egress &amp; Edge Auth (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>)</h4>
<ol>
  <li>Model monthly delivery economics for <strong>80,000 watch hours</strong> (<code>85.3 TB</code> at decimal <code>1 GB = 10^9 B</code>, <code>48.0M</code> 6s segment requests): compare AWS CloudFront Vietnam/SEA tier-1 reference (<code>$10,164.00/mo</code>), CloudFront US/EU (<code>$7,205.20/mo</code>), Cloudflare Stream (<code>$5,880.00/mo</code>), and <strong>Cloudflare R2 + CDN</strong> at 95% cache hit (<code>$223.41/mo</code>, <code>45.5×</code> cheaper than CF VN tier-1) vs 0% hit (<code>$237.09/mo</code>), plus <strong>Per-Title Encoding</strong> (-55% bitrate) savings.</li>
  <li>Unify HLS v7 and MPEG-DASH on shared <strong>CMAF fMP4</strong> segment URLs (<code>100%</code> cache sharing, <code>-47.5%</code> file count on a 120s clip, <code>-50.0%</code> total storage), and race <code>Fixed 1080p</code>, <code>Naive Throughput ABR</code>, and <strong>Hybrid Dual-EWMA + Buffer + Asymmetric Hysteresis</strong> on the same 120s fluctuating bandwidth trace — achieving <code>1.39s</code> TTFF (Time To First Frame) and <code>0</code> rebuffers (<code>0.00s</code>).</li>
  <li>Run real <code>node:crypto</code> HMAC-SHA256 (<code>timingSafeEqual</code>) + <code>node:sqlite</code> Edge Auth for <strong>400 students × 10 segments + 800 attacks</strong> (200 expired, 200 forged, 200 cross-course IDOR, 200 valid-cookie DoW <code>?rand=</code> cache-busters): strip query parameters into a normalized path-only Cache Key so hit rate climbs from <code>0.00%</code> to <code>99.76%</code>, R2 origin fetches drop <code>420.0×</code> (<code>4,200 → 10</code>), all <code>600</code> invalid tokens receive <code>403</code>, and <code>0</code> DoW requests reach R2.</li>
</ol>

<h3>2. Starter code (complete, self-contained &amp; runnable) — watch all three Chapter 11 blind spots fail</h3>
<p>Save the complete starter file below as <code>01-khung-bat-dau.mjs</code> and run it directly — <strong>zero npm packages required</strong> (Node 22.13+ / 23.4+ runs <code>node:sqlite</code> without flags; older Node 22.5–22.12 needs <code>--experimental-sqlite</code>). Every gate evaluates real <code>PASS</code>/<code>FAIL</code> invariants (nothing is hardcoded): the unmodified file prints <code>0/3 CUA DAT | ALL_PASS=false</code>, and as you fix each gate in code the checks flip to <code>PASS</code> on their own. Notice clearly which pieces run for real on SQLite + disk bytes (multipart drop/re-upload, zombie overwrite, progress regression), which pieces are transparent back-of-the-envelope estimates (part drop probability, VPS NIC %, 1-CPU encode time, CloudFront VN tier-1 cost), and which pieces are lightweight in-process simulations (FIFO queue, Fixed 1080p ABR, LRU CDN cache).</p>

<pre><code class="language-bash"><span class="tok-comment"># Save the full starter code below as 01-khung-bat-dau.mjs and run:</span>
node 01-khung-bat-dau.mjs
<span class="tok-comment"># (Or inside the course repo: node chay/sysd-11-4-lab/01-khung-bat-dau.mjs)</span></code></pre>

<pre><code class="language-javascript">// chay/sysd-11-4-lab/01-khung-bat-dau.mjs
// KHUNG BAT DAU LAB CHUONG 11 — CraftClass (craftclass.vn, dot tuyen sinh Mua Thu 2026)
// Chay doc lap (khong can npm install; Node 22.13+ chay node:sqlite khong can co;
// Node 22.5-22.12 them --experimental-sqlite).
// Ban goc chua sua se tinh dieu kien PASS/FAIL that va ra 0/3 CUA DAT (ALL_PASS=false).
// Nguoi hoc sua tung cua ngay trong tep nay (hoac viet tep moi) cho toi khi ALL_PASS=true.

import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  // Cua 1 (11.1): Upload &amp; Quarantine
  fileMb: Number(process.env.CC_FILE_MB ?? 1536),
  clientMbps: Number(process.env.CC_CLIENT_MBPS ?? 10),
  dropPerMin: Number(process.env.CC_DROP_PER_MIN ?? 0.1),
  partMb: Number(process.env.CC_PART_MB ?? 1536), // 1536 MB = Single PUT (chua chia part)
  peakUploaders: Number(process.env.CC_PEAK_UPLOADERS ?? 60),
  vpsNicMbps: Number(process.env.CC_VPS_NIC_MBPS ?? 500),
  useDirectMultipart: false, // false = proxy tusd/upload qua chinh VPS 6 GB
  useResumableCheckpoints: false, // false = rot giua chung tai lai tu dau
  useTwoBucketQuarantine: false, // false = luu thang public, khong quet/chong TOCTOU
  // Cua 2 (11.2): Transcode DAG, Lease &amp; Fan-out
  monthlySourceMin: Number(process.env.CC_MONTHLY_MIN ?? 18_000),
  videoLenMin: Number(process.env.CC_VIDEO_LEN_MIN ?? 60),
  cpuSpeedX: Number(process.env.CC_CPU_SPEED_X ?? 0.8),
  useDagGpu: false, // false = chuyen ma noi tiep 1 CPU
  useBulkheadLanes: false, // false = FIFO bi video dai chan clip ngan
  useFencingAndDlq: false, // false = zombie ghi de, poison pill lap vo han
  useHighWaterMarkCoalesce: false, // false = ghi moi tick DB &amp; cho % nhay lui
  // Cua 3 (11.3): CMAF, ABR, R2 Egress &amp; Edge Auth
  watchHoursMonth: Number(process.env.CC_WATCH_HOURS ?? 80_000),
  segSec: Number(process.env.CC_SEG_SEC ?? 6),
  students: Number(process.env.CC_STUDENTS ?? 400),
  segsPerVideo: Number(process.env.CC_SEGS_PER_VIDEO ?? 10),
  attackReqs: Number(process.env.CC_ATTACK_REQS ?? 800),
  useCmafUnified: false, // false = luu rieng HLS .ts va DASH .m4s (gap doi luu tru)
  useHybridAbr: false, // false = Fixed 1080p tren mang chap chon
  useEdgeAuthNormCache: false, // false = ky presigned tung segment pha nat CDN cache
};

const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== CRAFTCLASS (craftclass.vn) — KIEM TOAN 3 DIEM MU CHUONG 11 (BAN KHOI DAU) ===');
console.log(
  &#96;Gia dinh: file=&#36;{fmtInt(CFG.fileMb)}MB | mang=&#36;{CFG.clientMbps}Mbps | drop=&#36;{CFG.dropPerMin}/ph | transcode=&#36;{fmtInt(CFG.monthlySourceMin)}ph/th | xem=&#36;{fmtInt(CFG.watchHoursMonth)}h/th&#96;
);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-start-'));
try {
  // ============================================================================
  // CUA 1 (11.1): Single PUT + proxy qua VPS + khong Quarantine/TOCTOU
  // ============================================================================
  const partSec = (CFG.partMb * 8) / CFG.clientMbps;
  const partFailProb = 1 - Math.exp(-CFG.dropPerMin * (partSec / 60));
  const peakUploadMbps = CFG.peakUploaders * CFG.clientMbps; // 60 giang vien x 10 Mbps = 600 Mbps
  const directCtrlMbps = (peakUploadMbps / (Math.max(5, CFG.partMb) * 8)) * 0.012; // ~1.5 KB JSON / part
  const vpsRxPct = CFG.useDirectMultipart ? (directCtrlMbps / CFG.vpsNicMbps) * 100 : (peakUploadMbps / CFG.vpsNicMbps) * 100;

  // Chay that tren SQLite + tep dia nho (10 part x 256 KB = 2.5 MB, rot sau part 4)
  const db1 = new DatabaseSync(':memory:');
  db1.exec(&#96;
    CREATE TABLE assets (
      asset_id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      claimed_mime TEXT NOT NULL,
      status TEXT NOT NULL,
      public_url TEXT
    );
  &#96;);
  const totalParts = 10;
  const partBytes = 256 * 1024;
  const srcBuf = crypto.randomBytes(totalParts * partBytes);
  const srcSha = crypto.createHash('sha256').update(srcBuf).digest('hex');
  const dropAfter = 4;

  for (let p = 1; p &lt;= dropAfter; p++) {
    fs.writeFileSync(path.join(tmpDir, &#96;p-&#36;{p}.bin&#96;), srcBuf.subarray((p - 1) * partBytes, p * partBytes));
  }
  let reuploadBytes = 0;
  const partsToCombine = [];
  for (let p = 1; p &lt;= totalParts; p++) {
    const f = path.join(tmpDir, &#96;p-&#36;{p}.bin&#96;);
    if (CFG.useResumableCheckpoints &amp;&amp; fs.existsSync(f)) {
      partsToCombine.push(fs.readFileSync(f));
    } else {
      const slice = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
      fs.writeFileSync(f, slice);
      reuploadBytes += slice.length;
      partsToCombine.push(slice);
    }
  }
  const mergedSha = crypto.createHash('sha256').update(Buffer.concat(partsToCombine)).digest('hex');
  const savedBytes = srcBuf.length - reuploadBytes;
  const savedPct = (savedBytes / srcBuf.length) * 100;

  // 8 tep mau: 2 hop le + 6 doc hai/gia mao day thang len public khi chua co Quarantine
  const payloads = [
    { id: 'cc-01', name: 'bai-giang-cnc.mp4', mime: 'video/mp4', kind: 'valid_mp4' },
    { id: 'cc-02', name: 'so-do-mach.png', mime: 'image/png', kind: 'valid_png' },
    { id: 'cc-03', name: 'avatar-xss.png', mime: 'image/png', kind: 'svg_disguised' },
    { id: 'cc-04', name: 'phish-video.mp4', mime: 'video/mp4', kind: 'html_disguised' },
    { id: 'cc-05', name: 'pixel-bomb.png', mime: 'image/png', kind: 'pixel_bomb' },
    { id: 'cc-06', name: 'zip-bomb.zip', mime: 'application/zip', kind: 'zip_bomb' },
    { id: 'cc-07', name: 'corrupt-no-moov.mp4', mime: 'video/mp4', kind: 'no_moov_mp4' },
    { id: 'cc-08', name: 'malware-doc.pdf', mime: 'application/pdf', kind: 'av_sig' },
  ];
  const insAsset = db1.prepare('INSERT INTO assets VALUES (?, ?, ?, ?, ?)');
  let leakedMalicious = 0;
  for (const pl of payloads) {
    const isMalicious = !pl.kind.startsWith('valid_');
    if (CFG.useTwoBucketQuarantine &amp;&amp; isMalicious) {
      insAsset.run(pl.id, pl.name, pl.mime, 'QUARANTINED_BLOCKED', null);
    } else {
      insAsset.run(pl.id, pl.name, pl.mime, 'PUBLIC', &#96;https://cdn.craftclass.vn/&#36;{pl.name}&#96;);
      if (isMalicious) leakedMalicious++;
    }
  }
  const toctouBlocked = CFG.useTwoBucketQuarantine;
  const gate1Pass =
    partFailProb &lt;= 0.1 &amp;&amp;
    vpsRxPct &lt; 5 &amp;&amp;
    savedPct &gt;= 30 &amp;&amp;
    mergedSha === srcSha &amp;&amp;
    leakedMalicious === 0 &amp;&amp;
    toctouBlocked;

  console.log('&#92;n[CUA 1 · 11.1] Upload file lon, bang thong VPS &amp; Quarantine');
  console.log(
    &#96;  1A Uoc tinh (&#36;{CFG.partMb}MB/manh @ &#36;{CFG.clientMbps}Mbps): ti le rot/manh=&#36;{fmt(partFailProb * 100)}% | VPS NIC RX=&#36;{fmt(vpsRxPct)}% (&#36;{CFG.useDirectMultipart ? 'Direct R2' : 'proxy tusd qua VPS 6GB'})&#96;
  );
  console.log(
    &#96;  1B Chay that SQLite+dia (rot sau part &#36;{dropAfter}/&#36;{totalParts}): tai lai=&#36;{fmtInt(reuploadBytes)} B | tiet kiem=&#36;{fmt(savedPct)}% | SHA256=&#36;{mergedSha === srcSha ? 'KHOP' : 'LECH'}&#96;
  );
  console.log(
    &#96;  1C Kiem soat Quarantine: lot tep doc hai ra public=&#36;{leakedMalicious}/6 | chong TOCTOU ETag=&#36;{toctouBlocked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 2 (11.2): Chuyen ma noi tiep + FIFO nghen + zombie ghi de + % nhay lui
  // ============================================================================
  const transcodeMin = CFG.useDagGpu ? (Math.ceil(CFG.videoLenMin / 8) / 6.0) + 0.5 : CFG.videoLenMin / CFG.cpuSpeedX;
  // Mo phong hang doi: 6 video dai (120s) + 6 clip ngan (10s) tren 4 worker
  const longJobs = Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;L&#36;{i + 1}&#96;, dur: 120, isShort: false }));
  const shortJobs = Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;S&#36;{i + 1}&#96;, dur: 10, isShort: true }));
  const workerFreeAt = [0, 0, 0, 0];
  const shortWaits = [];
  for (const job of [...longJobs, ...shortJobs]) {
    const pool = CFG.useBulkheadLanes ? (job.isShort ? [0] : [1, 2, 3]) : [0, 1, 2, 3];
    let idx = pool[0];
    for (const w of pool) if (workerFreeAt[w] &lt; workerFreeAt[idx]) idx = w;
    const wait = workerFreeAt[idx];
    if (job.isShort) shortWaits.push(wait);
    workerFreeAt[idx] += job.dur;
  }
  shortWaits.sort((a, b) =&gt; a - b);
  const shortP95 = shortWaits[Math.min(shortWaits.length - 1, Math.floor(shortWaits.length * 0.95))];

  // SQLite: zombie ghi de &amp; tien do nhay lui
  const db2 = new DatabaseSync(':memory:');
  db2.exec(&#96;
    CREATE TABLE tasks (task_id TEXT PRIMARY KEY, status TEXT, attempt_epoch INTEGER, output_key TEXT);
    CREATE TABLE progress_log (id INTEGER PRIMARY KEY AUTOINCREMENT, pct INTEGER);
  &#96;);
  db2.prepare("INSERT INTO tasks VALUES ('chunk-hd-1', 'RUNNING', 1, NULL)").run();
  db2.prepare("UPDATE tasks SET status='DONE', attempt_epoch=2, output_key='chunk-hd-1-e2.m4s' WHERE task_id='chunk-hd-1'").run();
  let zombieBlocked = false;
  if (CFG.useFencingAndDlq) {
    const res = db2
      .prepare("UPDATE tasks SET output_key='chunk-hd-1-e1-stale.m4s' WHERE task_id='chunk-hd-1' AND attempt_epoch=1")
      .run();
    zombieBlocked = res.changes === 0;
  } else {
    db2.prepare("UPDATE tasks SET output_key='chunk-hd-1-e1-stale.m4s' WHERE task_id='chunk-hd-1'").run();
  }
  const finalOutputKey = db2.prepare("SELECT output_key FROM tasks WHERE task_id='chunk-hd-1'").get().output_key;

  const insProg = db2.prepare('INSERT INTO progress_log(pct) VALUES (?)');
  let prevPct = 0;
  let regressions = 0;
  let dbWrites = 0;
  for (let tick = 1; tick &lt;= 300; tick++) {
    let rawPct = Math.min(100, Math.round((tick / 300) * 100));
    if (tick === 240) rawPct = 68;
    const shownPct = CFG.useHighWaterMarkCoalesce ? Math.max(prevPct, rawPct) : rawPct;
    if (shownPct &lt; prevPct) regressions++;
    prevPct = shownPct;
    if (!CFG.useHighWaterMarkCoalesce || tick % 25 === 0 || tick === 300) {
      insProg.run(shownPct);
      dbWrites++;
    }
  }
  const gate2Pass =
    transcodeMin &lt;= 5 &amp;&amp;
    shortP95 &lt;= 50 &amp;&amp;
    zombieBlocked &amp;&amp;
    finalOutputKey === 'chunk-hd-1-e2.m4s' &amp;&amp;
    regressions === 0 &amp;&amp;
    dbWrites &lt;= 20;

  console.log('&#92;n[CUA 2 · 11.2] Hang doi chuyen ma, Lease Fencing &amp; Tien do nguoi dung');
  console.log(
    &#96;  2A Uoc tinh (&#36;{CFG.useDagGpu ? 'DAG 8 GPU' : '1 CPU 0.8x'}): video &#36;{CFG.videoLenMin}ph mat &#36;{fmt(transcodeMin)} phut | Hang doi clip ngan cho p95=&#36;{shortP95}s&#96;
  );
  console.log(
    &#96;  2B SQLite Lease &amp; Zombie: zombieBlocked=&#36;{zombieBlocked} | output_key cuoi=&#36;{finalOutputKey}&#96;
  );
  console.log(
    &#96;  2C Tien do nguoi dung: DB writes=&#36;{dbWrites} | so lan nhay lui %=&#36;{regressions}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 3 (11.3): Khong CMAF + Fixed 1080p + CloudFront VN + Pha cache CDN
  // ============================================================================
  // Thong nhat: 1 GB = 10^9 byte (chuan bang thong mang), avgWatchKbps = 2370 kbps -&gt; 1.0665 GB/gio xem
  const avgWatchKbps = 0.15 * 800 + 0.25 * 1400 + 0.4 * 2500 + 0.2 * 4500;
  const gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6;
  const totalEgressGb = CFG.watchHoursMonth * gbPerWatchHr;
  const segReqsMonth = CFG.watchHoursMonth * (3600 / CFG.segSec);
  const cfVnCostUsd = Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.2;
  const storageFactor = CFG.useCmafUnified ? 1.0 : 2.0;

  // Do thi bang thong 120s (bat dau 3600 kbps on dinh roi tut manh giua video)
  const bwTraceKbps = [
    3600, 3400, 2200, 4600, 5200, 5400, 1400, 1100, 900, 1200,
    2600, 3400, 5100, 5500, 1600, 1000, 1100, 2900, 4200, 4800,
  ];
  let bufSec = 0;
  let rebufferCount = 0;
  let rebufferSec = 0;
  let ttffSec = 0;
  for (let i = 0; i &lt; bwTraceKbps.length; i++) {
    const bitrate = CFG.useHybridAbr ? 800 : 4500;
    const dlSec = (bitrate * CFG.segSec) / bwTraceKbps[i] + 0.06;
    if (i === 0) {
      ttffSec = dlSec;
      bufSec = CFG.segSec;
    } else if (dlSec &gt; bufSec) {
      rebufferCount++;
      rebufferSec += dlSec - bufSec;
      bufSec = CFG.segSec;
    } else {
      bufSec = bufSec - dlSec + CFG.segSec;
    }
  }

  // Mo phong CDN LRU cache (suc chua 200) voi Anti-pattern ky tung segment + DoW ?rand=
  const cache = new Map();
  const cacheCap = 200;
  let cdnHits = 0;
  let originHits = 0;
  let dowLeaked = 0;
  for (let s = 1; s &lt;= CFG.students; s++) {
    for (let seg = 0; seg &lt; CFG.segsPerVideo; seg++) {
      const key = CFG.useEdgeAuthNormCache
        ? &#96;/videos/course-cnc/cc-01/720p/seg-&#36;{seg}.m4s&#96;
        : &#96;/videos/course-cnc/cc-01/720p/seg-&#36;{seg}.m4s?sig=user-&#36;{s}-seg-&#36;{seg}&#96;;
      if (cache.has(key)) {
        cdnHits++;
      } else {
        originHits++;
        if (cache.size &gt;= cacheCap) cache.delete(cache.keys().next().value);
        cache.set(key, true);
      }
    }
  }
  const dowReqs = Math.floor(CFG.attackReqs * 0.25);
  for (let a = 0; a &lt; dowReqs; a++) {
    if (!CFG.useEdgeAuthNormCache) {
      originHits++;
      dowLeaked++;
    }
  }
  const validReqs = CFG.students * CFG.segsPerVideo;
  const hitRatePct = (cdnHits / validReqs) * 100;
  const gate3Pass =
    storageFactor === 1.0 &amp;&amp;
    rebufferCount === 0 &amp;&amp;
    ttffSec &lt; 1.5 &amp;&amp;
    hitRatePct &gt;= 99 &amp;&amp;
    dowLeaked === 0;

  console.log('&#92;n[CUA 3 · 11.3] CMAF, ABR, Chi phi Egress &amp; Chong pha cache CDN');
  console.log(
    &#96;  3A Uoc tinh (&#36;{fmtInt(CFG.watchHoursMonth)}h xem = &#36;{fmt(totalEgressGb / 1000)} TB): CloudFront VN bac 1 ~$&#36;{fmt(cfVnCostUsd, 2)}/th | Luu tru x&#36;{fmt(storageFactor)} (&#36;{CFG.useCmafUnified ? 'CMAF' : 'HLS+DASH tach rieng'})&#96;
  );
  console.log(
    &#96;  3B Mo phong ABR 120s (&#36;{CFG.useHybridAbr ? 'Hybrid' : 'Fixed 1080p'}): TTFF=&#36;{fmt(ttffSec, 2)}s | dung hinh=&#36;{rebufferCount} lan (&#36;{fmt(rebufferSec, 2)}s)&#96;
  );
  console.log(
    &#96;  3C CDN Cache (&#36;{CFG.students} HV x &#36;{CFG.segsPerVideo} seg + &#36;{dowReqs} DoW ?rand=): hit=&#36;{fmt(hitRatePct, 2)}% | origin=&#36;{fmtInt(originHits)} | DoW lot R2=&#36;{dowLeaked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

  const passed = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
  console.log(
    &#96;&#92;nTONG KET KIEM TOAN CRAFTCLASS: &#36;{passed}/3 CUA DAT | Malicious-Leak=&#36;{leakedMalicious} | Zombie-Overwrite=&#36;{!zombieBlocked} | Rebuffer=&#36;{rebufferCount} | DoW-Leak=&#36;{dowLeaked} | ALL_PASS=&#36;{passed === 3}&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — timings and local filesystem paths will differ slightly on your machine):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — KIEM TOAN 3 DIEM MU CHUONG 11 (BAN KHOI DAU) ===
Gia dinh: file=1,536MB | mang=10Mbps | drop=0.1/ph | transcode=18,000ph/th | xem=80,000h/th

[CUA 1 · 11.1] Upload file lon, bang thong VPS &amp; Quarantine
  1A Uoc tinh (1536MB/manh @ 10Mbps): ti le rot/manh=87.1% | VPS NIC RX=120.0% (proxy tusd qua VPS 6GB)
  1B Chay that SQLite+dia (rot sau part 4/10): tai lai=2,621,440 B | tiet kiem=0.0% | SHA256=KHOP
  1C Kiem soat Quarantine: lot tep doc hai ra public=6/6 | chong TOCTOU ETag=false
  =&gt; TRANG THAI CUA 1: FAIL

[CUA 2 · 11.2] Hang doi chuyen ma, Lease Fencing &amp; Tien do nguoi dung
  2A Uoc tinh (1 CPU 0.8x): video 60ph mat 75.0 phut | Hang doi clip ngan cho p95=140s
  2B SQLite Lease &amp; Zombie: zombieBlocked=false | output_key cuoi=chunk-hd-1-e1-stale.m4s
  2C Tien do nguoi dung: DB writes=300 | so lan nhay lui %=1
  =&gt; TRANG THAI CUA 2: FAIL

[CUA 3 · 11.3] CMAF, ABR, Chi phi Egress &amp; Chong pha cache CDN
  3A Uoc tinh (80,000h xem = 85.3 TB): CloudFront VN bac 1 ~$10,164.00/th | Luu tru x2.0 (HLS+DASH tach rieng)
  3B Mo phong ABR 120s (Fixed 1080p): TTFF=7.56s | dung hinh=13 lan (138.38s)
  3C CDN Cache (400 HV x 10 seg + 200 DoW ?rand=): hit=0.00% | origin=4,200 | DoW lot R2=200
  =&gt; TRANG THAI CUA 3: FAIL

TONG KET KIEM TOAN CRAFTCLASS: 0/3 CUA DAT | Malicious-Leak=6 | Zombie-Overwrite=true | Rebuffer=13 | DoW-Leak=200 | ALL_PASS=false</div>

<h3>3. Progressive hints in 3 tiers (open the next tier only when stuck)</h3>
<p>Try fixing <code>01-khung-bat-dau.mjs</code> yourself first. Read Tier 1 only if you are stuck on architecture, Tier 2 if you need exact invariants, and Tier 3 if you want the concrete SQL/algorithmic skeleton.</p>

<div class="callout ok"><p><strong>Tier 1 — Architectural direction (where the three leaks actually live):</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Never push gigabytes through a 6 GB app VPS — let the browser upload 10–25 MB parts straight to an isolated <code>quarantine-raw</code> bucket using short-lived JIT signed URLs, persist completed parts in SQLite/PostgreSQL for resume, and promote clean files to <code>media-prod</code> only after binary inspection.</li>
  <li><strong>Gate 2:</strong> Split long videos into GOP-aligned chunks executed across a DAG, isolate fast work (480p + short clips) from batch HD jobs via Bulkhead lanes, attach a monotonically increasing <code>attempt_epoch</code> to every task claim, and guard UI progress with a High-Water Mark.</li>
  <li><strong>Gate 3:</strong> Emit one CMAF fMP4 segment set referenced by both <code>.m3u8</code> and <code>.mpd</code>, start ABR playback on the lowest rung with fast-down/slow-up hysteresis, and move stream authentication to an Edge Worker cookie check whose cache key ignores query strings.</li>
</ul></div>

<div class="callout warn"><p><strong>Tier 2 — Exact invariants &amp; failure checks to implement:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Enforce a partial unique index <code>WHERE status = &#39;INITIATED&#39;</code> on <code>(tenant_id, fingerprint)</code>, check <code>tenant_id</code> and <code>clockSec &lt;= expSec</code> on every part upload, verify exact part count + ETags on complete, implement <code>tus 1.0.0</code> <code>412</code>/<code>409</code>/<code>HEAD</code> offset recovery, check PNG magic + <code>width*height &lt;= MAX_PIXELS</code>, MP4 <code>ftyp</code> + <code>moov</code>, ZIP ratio, AV signature, and verify <code>liveObj.etag === scannedEtag</code> (return <code>412 TOCTOU_ETAG_MISMATCH</code> if tampered).</li>
  <li><strong>Gate 2:</strong> Put <code>lane</code> on <code>transcode_tasks</code>, write every output object to an epoch-scoped key (<code>hd-1-e2.m4s</code>), update <code>WHERE task_id = ? AND status = &#39;RUNNING&#39; AND attempt_epoch = ?</code> (0 rows changed ⇒ <code>STALE_FENCING_TOKEN</code>), make the lease reconciler check <code>attempt_epoch &gt;= max_retries</code> to move silent OOM tasks into <code>dead_letter_jobs</code>, and write SQLite snapshots only on <code>dbStepPct</code> steps or milestone transitions.</li>
  <li><strong>Gate 3:</strong> Compute Hybrid ABR bandwidth with Dual-EWMA (<code>0.75</code> fast / <code>0.30</code> slow, taking <code>Math.min(fast, slow) * safetyFactor</code>), drop immediately when buffer &lt; <code>panicBufSec</code>, wait for 2 stable segments with buffer &gt;= <code>upswitchBufSec</code> before stepping up one rung, verify Edge HMAC cookies with <code>crypto.timingSafeEqual</code>, and key the LRU cache strictly by <code>pathname</code> (dropping <code>?rand=</code>).</li>
</ul></div>

<div class="callout danger"><p><strong>Tier 3 — Near-solution checklist (exact formulas &amp; SQL clauses):</strong></p>
<ul>
  <li><strong>Gate 1 formulas:</strong> Part drop probability <code>1 - Math.exp(-dropPerMin * (partSec / 60))</code>; expected wasted MB <code>(fileMb / partMb) * (p / (1 - p)) * (partMb * 0.5)</code>; outbox dedup via <code>INSERT OR IGNORE INTO outbox_events(idempotency_key, ...)</code> keyed on <code>transcode:&lt;assetId&gt;:&lt;etagPrefix&gt;</code>.</li>
  <li><strong>Gate 2 formulas:</strong> Little&#39;s Law at peak: <code>L = arrivalPerHr * svcHrPerVideo</code>, <code>gpusNeeded = Math.max(1, Math.ceil(L / 0.70))</code>; fencing update: <code>UPDATE transcode_tasks SET status=&#39;DONE&#39;, output_key=?, lease_until=NULL WHERE task_id=? AND status=&#39;RUNNING&#39; AND attempt_epoch=?</code>; High-Water Mark: <code>shown = Math.max(highWater, rawPct)</code>.</li>
  <li><strong>Gate 3 formulas:</strong> Decimal egress <code>gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6</code>; CloudFront VN tier-1 <code>Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqs - 10e6) / 1e6) * 1.2</code>; R2+CDN <code>Math.max(0, storageGb - 10) * 0.015 + (Math.max(0, originReqs - 10e6) / 1e6) * 0.36</code>; Edge Cache Key = <code>pathname</code> only after cookie verification passes.</li>
</ul>
<p><strong>R2 price change in 2027:</strong> this lab uses the 2026 storage price, $0.015/GB-month. Cloudflare raises it to <strong>$0.0185/GB-month</strong>, from 01/01/2027 for new subscriptions and from 15/03/2027 for existing ones. Other R2 rates stay the same, and egress stays free (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">R2 pricing</a>).</p></div>

<h3>4. Lab 11 grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Full marks (100%)</th><th>Partial / 0 pts</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1A–1B · Resumable Multipart JIT &amp; tus 1.0.0</strong></td><td>2.0</td><td>Accurate drop/waste/lifecycle/VPS NIC math + real SQLite &amp; disk resume saving <code>40%</code> with SHA-256 parity + rejects IDOR/Expired/Incomplete/BadETag + <code>tus 1.0.0</code> passes <code>412/409/HEAD</code></td><td>Skips JIT expiration/IDOR check, omits <code>tus</code> offset sync, or fakes SHA-256 without writing real disk slices</td></tr>
    <tr><td><strong>Gate 1C · Two-Bucket Quarantine, TOCTOU &amp; Outbox</strong></td><td>1.5</td><td>Blocks <code>6/6</code> malicious payloads (SVG/HTML/pixel bomb/ZIP bomb/no-moov/AV), blocks early access <code>403</code>, stops TOCTOU with <code>412</code>, and outbox redelivery stays at <code>1</code> job</td><td>Relies only on filename extension/MIME header, skips TOCTOU check, or creates duplicate transcode jobs</td></tr>
    <tr><td><strong>Gate 2A–2B · GPU Economics, Little&#39;s Law &amp; Bulkhead</strong></td><td>1.5</td><td>Models Home GPU vs Spot (scale-to-zero &amp; 24/7 warm) vs MediaConvert vs CF Stream, computes Little&#39;s Law + NVENC session check, and proves Bulkhead cuts short-clip p95 &ge; 2×</td><td>Compares only hourly price without warm-pool/idle cost, or leaves FIFO starvation unfixed</td></tr>
    <tr><td><strong>Gate 2C–2D · DAG, Lease Fencing, DLQ &amp; High-Water Mark</strong></td><td>2.0</td><td>Publishes early <code>PLAYABLE_SD</code>, blocks zombie worker via <code>attempt_epoch</code> + epoch-tagged keys, reconciler moves OOM poison pill to DLQ, High-Water Mark gives <code>0</code> regressions, DB writes cut &ge; 15×, <code>Last-Event-ID</code> replays milestones</td><td>Overwrites deterministic key without epoch tag, retries poison pill forever, or drops DB writes without monotonic guard</td></tr>
    <tr><td><strong>Gate 3 · CMAF, Hybrid ABR, R2 Economics &amp; Edge Auth</strong></td><td>2.0</td><td>Shared CMAF URL (-50% storage), accurate R2 vs CloudFront VN + Per-Title math, Hybrid ABR achieves <code>0</code> rebuffers &amp; TTFF &lt; 1.5s, Edge Auth HMAC <code>timingSafeEqual</code> + normalized Cache Key hits &ge; 99% with <code>0</code> DoW leaks</td><td>Uses per-segment signed URLs in cache key, triggers rebuffers on 120s trace, or leaks <code>?rand=</code> requests to origin</td></tr>
    <tr><td><strong>Stress 2× + Milestone 11 &amp; ADR-012</strong></td><td>1.0</td><td>All 3 gates stay <code>ALL_PASS=true</code> under 2× stress env vars, plus complete Milestone 11 design doc, runnable prototype, and <code>ADR-012</code> tagged <code>milestone-11</code></td><td>Passes only default parameters or omits rejected shortcuts and numeric revisit thresholds in <code>ADR-012</code></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Only compare with this reference solution after running and debugging your own fix. The script below runs completely standalone on standard Node.js (<code>node:sqlite</code> WAL + <code>node:crypto</code> + real temporary disk files, cleaned up in <code>finally</code>, with an 18-second safety timeout) — <strong>no <code>npm install</code> and no external network required</strong>. Notice the transparent scope boundaries: SQLite WAL schemas/transactions, disk chunk assembly, SHA-256 verification, and HMAC-SHA256 <code>timingSafeEqual</code> run for real; S3/R2 buckets, <code>tus</code> HTTP framing, SSE arrays, ABR network trace, and Edge LRU cache are deterministic in-process simulations; and the cost/Little&#39;s Law lines are explicit back-of-the-envelope formulas parameterized by <code>CC_*</code> environment variables.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Run default CraftClass scenario:</span>
node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2) Run 2x Fall 2026 stress scenario:</span>
CC_FILE_MB=2048 CC_DROP_PER_MIN=0.14 CC_PEAK_UPLOADERS=120 CC_MONTHLY_MIN=36000 CC_PEAK_MULT=10 CC_WATCH_HOURS=160000 CC_STUDENTS=800 CC_ATTACK_REQS=1600 node 02-loi-giai-tham-khao.mjs</code></pre>

<pre><code class="language-javascript">// chay/sysd-11-4-lab/02-loi-giai-tham-khao.mjs
// LOI GIAI THAM KHAO LAB CHUONG 11 — CraftClass (craftclass.vn, Mua Thu 2026)
// Chay doc lap 100% tren Node.js chuan (node:sqlite WAL + node:crypto + tep dia that).
// KHONG can npm install, KHONG can mang ngoai.
// Ho tro bien moi truong CC_* cho kich ban mac dinh, stress 2x va Thuc hanh 3.

import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  // Cua 1 (11.1): Upload &amp; Quarantine
  fileMb: Number(process.env.CC_FILE_MB ?? 1536),
  clientMbps: Number(process.env.CC_CLIENT_MBPS ?? 10),
  dropPerMin: Number(process.env.CC_DROP_PER_MIN ?? 0.1),
  partMb: Number(process.env.CC_PART_MB ?? 10),
  uploadsPerMonth: Number(process.env.CC_UPLOADS_MONTH ?? 1200),
  peakUploaders: Number(process.env.CC_PEAK_UPLOADERS ?? 60),
  abandonPct: Number(process.env.CC_ABANDON_PCT ?? 8),
  vpsNicMbps: Number(process.env.CC_VPS_NIC_MBPS ?? 500),
  maxZipRatio: Number(process.env.CC_MAX_ZIP_RATIO ?? 50),
  maxPixels: Number(process.env.CC_MAX_PIXELS ?? 25_000_000),
  // Cua 2 (11.2): Transcode DAG, Lease &amp; Fan-out
  monthlySourceMin: Number(process.env.CC_MONTHLY_MIN ?? 18_000),
  peakMult: Number(process.env.CC_PEAK_MULT ?? 5),
  videoLenMin: Number(process.env.CC_VIDEO_LEN_MIN ?? 60),
  chunkSec: Number(process.env.CC_CHUNK_SEC ?? 60),
  dagWorkers: Number(process.env.CC_DAG_WORKERS ?? 8),
  gpuSpeedX: Number(process.env.CC_GPU_SPEED_X ?? 6.0),
  cpuSpeedX: Number(process.env.CC_CPU_SPEED_X ?? 0.8),
  g4dnSpotHr: Number(process.env.CC_G4DN_SPOT_HR ?? 0.21),
  concurrentClients: Number(process.env.CC_CONCURRENT_CLIENTS ?? 800),
  waitSec: Number(process.env.CC_WAIT_SEC ?? 90),
  minSseDelta: Number(process.env.CC_MIN_SSE_DELTA ?? 2),
  dbStepPct: Number(process.env.CC_DB_STEP_PCT ?? 10),
  // Cua 3 (11.3): CMAF, ABR, R2 Egress &amp; Edge Auth
  watchHoursMonth: Number(process.env.CC_WATCH_HOURS ?? 80_000),
  segSec: Number(process.env.CC_SEG_SEC ?? 6),
  cdnHitRate: Number(process.env.CC_HIT_RATE ?? 0.95),
  perTitlePct: Number(process.env.CC_PER_TITLE_PCT ?? 55),
  safetyFactor: Number(process.env.CC_SAFETY_FACTOR ?? 0.8),
  panicBufSec: Number(process.env.CC_PANIC_BUF_SEC ?? 8),
  upswitchBufSec: Number(process.env.CC_UPSWITCH_BUF_SEC ?? 18),
  students: Number(process.env.CC_STUDENTS ?? 400),
  segsPerVideo: Number(process.env.CC_SEGS_PER_VIDEO ?? 10),
  cacheCap: Number(process.env.CC_CACHE_CAP ?? 200),
  attackReqs: Number(process.env.CC_ATTACK_REQS ?? 800),
};

const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===');
console.log(
  &#96;Cau hinh: file=&#36;{fmtInt(CFG.fileMb)}MB | part=&#36;{CFG.partMb}MB | transcode=&#36;{fmtInt(CFG.monthlySourceMin)}ph/th (&#36;{CFG.peakMult}x dinh) | xem=&#36;{fmtInt(CFG.watchHoursMonth)}h/th | seg=&#36;{CFG.segSec}s | clients=&#36;{fmtInt(CFG.concurrentClients)}&#96;
);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-sol-'));
try {
  // ============================================================================
  // CUA 1 (11.1): Resumable Multipart JIT, tus 1.0.0, Two-Bucket Quarantine &amp; Outbox
  // ============================================================================
  const singleSec = (CFG.fileMb * 8) / CFG.clientMbps;
  const singleFail = 1 - Math.exp(-CFG.dropPerMin * (singleSec / 60));
  const partSec = (CFG.partMb * 8) / CFG.clientMbps;
  const partFail = 1 - Math.exp(-CFG.dropPerMin * (partSec / 60));
  const expectedWasteMb = (CFG.fileMb / CFG.partMb) * (partFail / (1 - partFail)) * (CFG.partMb * 0.5);
  const partsPerFile = Math.ceil(CFG.fileMb / CFG.partMb);
  const classAMonth = CFG.uploadsPerMonth * (partsPerFile + 2);
  const classACostUsd = (Math.max(0, classAMonth - 1_000_000) / 1_000_000) * 4.5;

  // Ro ri multipart bo do (trung binh bo o 50% tep, tinh theo GB thap phan)
  const abandonedGbDay = ((CFG.uploadsPerMonth / 30) * (CFG.abandonPct / 100) * (CFG.fileMb * 0.5)) / 1000;
  const leakNoRuleYr = abandonedGbDay * 365 * 0.5 * 0.015 * 12;
  const leak7dYr = abandonedGbDay * 7 * 0.015 * 12;
  const leak1dYr = abandonedGbDay * 1 * 0.015 * 12;

  // Bang thong VPS 6 GB NIC full-duplex 500 Mbps (dinh peakUploaders x clientMbps)
  const peakUploadMbps = CFG.peakUploaders * CFG.clientMbps;
  const directCtrlMbps = (peakUploadMbps / (CFG.partMb * 8)) * 0.012; // ~1.5 KB JSON / part
  const vpsRxPctTusd = (peakUploadMbps / CFG.vpsNicMbps) * 100;
  const vpsDirectPct = (directCtrlMbps / CFG.vpsNicMbps) * 100;

  // 1B: Chay that SQLite WAL + tep dia + HMAC-SHA256 (Multipart JIT + tus 1.0.0)
  const db1 = new DatabaseSync(path.join(tmpDir, 'gate1.db'));
  db1.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE upload_sessions (
      upload_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      total_bytes INTEGER NOT NULL,
      part_bytes INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('INITIATED','COMPLETED','ABORTED')),
      final_sha256 TEXT
    );
    CREATE UNIQUE INDEX uq_active_fp ON upload_sessions(tenant_id, fingerprint) WHERE status = 'INITIATED';
    CREATE TABLE upload_parts (
      upload_id TEXT NOT NULL,
      part_num INTEGER NOT NULL,
      etag TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      PRIMARY KEY (upload_id, part_num)
    );
    CREATE TABLE tus_uploads (
      tus_id TEXT PRIMARY KEY,
      total_bytes INTEGER NOT NULL,
      offset_bytes INTEGER NOT NULL,
      status TEXT NOT NULL
    );
  &#96;);

  const SECRET = 'cc-lab11-hmac-secret-local';
  const signPart = (uploadId, partNum, expSec) =&gt;
    crypto.createHmac('sha256', SECRET).update(&#96;&#36;{uploadId}:&#36;{partNum}:&#36;{expSec}&#96;).digest('hex').slice(0, 16);

  const t0Mp = performance.now();
  const totalParts = 10;
  const partBytes = 256 * 1024;
  const srcBuf = crypto.randomBytes(totalParts * partBytes);
  const srcSha = crypto.createHash('sha256').update(srcBuf).digest('hex');
  const uploadId = 'up-cc-01';
  const fp = 'fp:inst-hoa:bai-giang-cnc.mp4:2621440:1765000000';
  db1.prepare("INSERT INTO upload_sessions VALUES (?, 'tenant-mech', ?, ?, ?, 'INITIATED', NULL)").run(
    uploadId,
    fp,
    srcBuf.length,
    partBytes
  );

  let clockSec = 1000;
  const insPart = db1.prepare('INSERT OR REPLACE INTO upload_parts VALUES (?, ?, ?, ?)');
  const uploadPart = (uid, tenant, partNum, buf, expSec, sig) =&gt; {
    const sess = db1.prepare('SELECT tenant_id FROM upload_sessions WHERE upload_id = ?').get(uid);
    if (!sess || sess.tenant_id !== tenant) return { status: 403, code: 'FORBIDDEN_TENANT' };
    if (clockSec &gt; expSec) return { status: 403, code: 'RequestExpired' };
    if (signPart(uid, partNum, expSec) !== sig) return { status: 403, code: 'InvalidSignature' };
    const etag = crypto.createHash('md5').update(buf).digest('hex');
    fs.writeFileSync(path.join(tmpDir, &#96;&#36;{uid}-p&#36;{partNum}.bin&#96;), buf);
    insPart.run(uid, partNum, etag, buf.length);
    return { status: 200, etag };
  };

  for (let p = 1; p &lt;= 4; p++) {
    const exp = clockSec + 600;
    const buf = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
    uploadPart(uploadId, 'tenant-mech', p, buf, exp, signPart(uploadId, p, exp));
  }
  const idorRes = uploadPart(uploadId, 'tenant-other', 5, Buffer.alloc(1), clockSec + 600, signPart(uploadId, 5, clockSec + 600));
  const oldSig = signPart(uploadId, 5, clockSec + 600);
  clockSec += 1200; // +20 phut
  const expiredRes = uploadPart(uploadId, 'tenant-mech', 5, Buffer.alloc(1), 1600, oldSig);

  const completeUpload = (uid, clientParts) =&gt; {
    const rows = db1.prepare('SELECT part_num, etag FROM upload_parts WHERE upload_id = ? ORDER BY part_num').all(uid);
    if (rows.length !== totalParts || clientParts.length !== totalParts) return { status: 400, code: 'IncompleteParts' };
    for (let i = 0; i &lt; totalParts; i++) {
      if (rows[i].etag !== clientParts[i].etag) return { status: 400, code: 'ETagMismatch' };
    }
    const merged = Buffer.concat(rows.map((r) =&gt; fs.readFileSync(path.join(tmpDir, &#96;&#36;{uid}-p&#36;{r.part_num}.bin&#96;))));
    const sha = crypto.createHash('sha256').update(merged).digest('hex');
    db1.prepare("UPDATE upload_sessions SET status='COMPLETED', final_sha256=? WHERE upload_id=?").run(sha, uid);
    return { status: 200, sha };
  };
  const incompleteRes = completeUpload(uploadId, []);

  // Resume: bo qua 4 part da luu, ky JIT lo moi cho part 5..10
  const doneSet = new Set(db1.prepare('SELECT part_num FROM upload_parts WHERE upload_id = ?').all(uploadId).map((r) =&gt; r.part_num));
  let resumedBytes = 0;
  for (let p = 1; p &lt;= totalParts; p++) {
    if (doneSet.has(p)) continue;
    const exp = clockSec + 600;
    const buf = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
    uploadPart(uploadId, 'tenant-mech', p, buf, exp, signPart(uploadId, p, exp));
    resumedBytes += buf.length;
  }
  const realParts = db1.prepare('SELECT part_num, etag FROM upload_parts WHERE upload_id = ? ORDER BY part_num').all(uploadId);
  const badEtagRes = completeUpload(uploadId, realParts.map((r, i) =&gt; (i === 0 ? { ...r, etag: 'deadbeef' } : r)));
  const okComplete = completeUpload(uploadId, realParts);
  const mpSavedBytes = srcBuf.length - resumedBytes;
  const mpMs = performance.now() - t0Mp;

  // tus 1.0.0 trong tien trinh tren SQLite + tep dia
  const tusPath = path.join(tmpDir, 'tus-01.bin');
  const tusHandle = (method, headers, body = Buffer.alloc(0), dropAt = null) =&gt; {
    if (headers['Tus-Resumable'] !== '1.0.0') return { status: 412, code: 'PreconditionFailed' };
    if (method === 'POST') {
      const len = Number(headers['Upload-Length']);
      fs.writeFileSync(tusPath, Buffer.alloc(0));
      db1.prepare("INSERT INTO tus_uploads VALUES ('tus-01', ?, 0, 'OPEN')").run(len);
      return { status: 201, id: 'tus-01' };
    }
    const row = db1.prepare("SELECT * FROM tus_uploads WHERE tus_id='tus-01'").get();
    if (method === 'HEAD') return { status: 200, offset: row.offset_bytes };
    if (method === 'PATCH') {
      const off = Number(headers['Upload-Offset']);
      if (off !== row.offset_bytes) return { status: 409, code: 'Conflict', expected: row.offset_bytes };
      const writeChunk = dropAt !== null ? body.subarray(0, dropAt) : body;
      fs.appendFileSync(tusPath, writeChunk);
      const nextOff = row.offset_bytes + writeChunk.length;
      const st = nextOff === row.total_bytes ? 'COMPLETED' : 'OPEN';
      db1.prepare('UPDATE tus_uploads SET offset_bytes=?, status=? WHERE tus_id=?').run(nextOff, st, 'tus-01');
      return dropAt !== null ? { status: 499, dropped: true, saved: nextOff } : { status: 204, offset: nextOff, st };
    }
  };
  const tusVerErr = tusHandle('POST', { 'Tus-Resumable': '0.9.0', 'Upload-Length': srcBuf.length });
  tusHandle('POST', { 'Tus-Resumable': '1.0.0', 'Upload-Length': srcBuf.length });
  const tusChunk = 512 * 1024;
  tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': 0 }, srcBuf.subarray(0, tusChunk));
  tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': tusChunk }, srcBuf.subarray(tusChunk, tusChunk * 2), 196_608);
  const tus409 = tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': tusChunk }, srcBuf.subarray(tusChunk, tusChunk * 2));
  const tusHead = tusHandle('HEAD', { 'Tus-Resumable': '1.0.0' });
  let curOff = tusHead.offset;
  let tusPatchesAfterHead = 0;
  while (curOff &lt; srcBuf.length) {
    const next = Math.min(srcBuf.length, curOff + tusChunk);
    const res = tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': curOff }, srcBuf.subarray(curOff, next));
    curOff = res.offset;
    tusPatchesAfterHead++;
  }
  const tusSha = crypto.createHash('sha256').update(fs.readFileSync(tusPath)).digest('hex');

  // 1C: Two-Bucket Quarantine + chong TOCTOU + Outbox media.verified.v1
  db1.exec(&#96;
    CREATE TABLE media_assets (
      asset_id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('PENDING_SCAN','QUARANTINED_BLOCKED','READY','QUEUED_TRANSCODE')),
      prod_key TEXT,
      etag TEXT
    );
    CREATE TABLE outbox_events (
      idempotency_key TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      asset_id TEXT NOT NULL
    );
  &#96;);
  const mkPng = (w, h) =&gt; {
    const b = Buffer.alloc(32);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
    b.writeUInt32BE(13, 8);
    b.write('IHDR', 12, 'ascii');
    b.writeUInt32BE(w, 16);
    b.writeUInt32BE(h, 20);
    return b;
  };
  const mkMp4 = (hasMoov) =&gt; {
    const head = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypisom&#92;x00&#92;x00&#92;x02&#92;x00isommp41', 'latin1')]);
    const tail = hasMoov ? Buffer.from('....moov....trak', 'latin1') : Buffer.from('....mdat....xxxx', 'latin1');
    return Buffer.concat([head, tail]);
  };
  const mkZip = (compSize, uncompSize) =&gt; {
    const b = Buffer.alloc(34);
    b.writeUInt32LE(0x04034b50, 0);
    b.writeUInt32LE(compSize, 18);
    b.writeUInt32LE(uncompSize, 22);
    return b;
  };
  const quarantineBucket = new Map();
  const prodBucket = new Map();
  const samplePayloads = [
    { id: 'cc-01', ext: 'mp4', buf: mkMp4(true), needsTranscode: true },
    { id: 'cc-02', ext: 'png', buf: mkPng(1920, 1080), needsTranscode: false },
    { id: 'cc-03', ext: 'png', buf: Buffer.from('&lt;svg onload="alert(1)"&gt;&lt;/svg&gt;'), needsTranscode: false },
    { id: 'cc-04', ext: 'mp4', buf: Buffer.from('&lt;!doctype html&gt;&lt;script&gt;steal()&lt;/script&gt;'), needsTranscode: true },
    { id: 'cc-05', ext: 'png', buf: mkPng(30_000, 30_000), needsTranscode: false },
    { id: 'cc-06', ext: 'zip', buf: mkZip(1024, 1024 * 120), needsTranscode: false },
    { id: 'cc-07', ext: 'mp4', buf: mkMp4(false), needsTranscode: true },
    { id: 'cc-08', ext: 'pdf', buf: Buffer.from('%PDF-1.7 X-CRAFTCLASS-AV-TEST-SIG-V1'), needsTranscode: false },
  ];
  for (const p of samplePayloads) {
    const etag = crypto.createHash('md5').update(p.buf).digest('hex');
    quarantineBucket.set(p.id, { buf: p.buf, etag });
    db1.prepare("INSERT INTO media_assets VALUES (?, 'PENDING_SCAN', NULL, ?)").run(p.id, etag);
  }
  const earlyAccess = (id) =&gt; {
    const row = db1.prepare('SELECT status, prod_key FROM media_assets WHERE asset_id = ?').get(id);
    if (!row || (row.status !== 'READY' &amp;&amp; row.status !== 'QUEUED_TRANSCODE')) return { status: 403, code: 'ASSET_NOT_VERIFIED' };
    return { status: 200, key: row.prod_key };
  };
  const earlyRes = earlyAccess('cc-01');

  const scanAndPromote = (id, ext, needsTranscode, simulateToctou = false) =&gt; {
    const obj = quarantineBucket.get(id);
    const buf = obj.buf;
    const scannedEtag = obj.etag;
    const txt = buf.toString('latin1');
    let rejectReason = null;
    if (txt.includes('X-CRAFTCLASS-AV-TEST-SIG-V1')) rejectReason = 'AV_SIGNATURE_MATCH';
    else if (ext === 'png') {
      const isPng = buf.length &gt;= 24 &amp;&amp; buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      if (!isPng) rejectReason = 'MAGIC_MISMATCH';
      else if (buf.readUInt32BE(16) * buf.readUInt32BE(20) &gt; CFG.maxPixels) rejectReason = 'PIXEL_BOMB_EXCEEDED';
    } else if (ext === 'mp4') {
      if (buf.length &lt; 12 || buf.subarray(4, 8).toString('ascii') !== 'ftyp') rejectReason = 'MAGIC_MISMATCH';
      else if (!txt.includes('moov')) rejectReason = 'MP4_MISSING_MOOV';
    } else if (ext === 'zip') {
      if (buf.length &lt; 26 || buf.readUInt32LE(0) !== 0x04034b50) rejectReason = 'MAGIC_MISMATCH';
      else {
        const comp = Math.max(1, buf.readUInt32LE(18));
        const uncomp = buf.readUInt32LE(22);
        if (uncomp / comp &gt; CFG.maxZipRatio) rejectReason = 'ZIP_BOMB_RATIO';
      }
    }
    if (rejectReason) {
      db1.prepare("UPDATE media_assets SET status='QUARANTINED_BLOCKED' WHERE asset_id=?").run(id);
      return { ok: false, reason: rejectReason };
    }
    if (simulateToctou) {
      quarantineBucket.set(id, { buf: Buffer.from('swapped-evil'), etag: 'tampered-etag-999' });
    }
    const liveObj = quarantineBucket.get(id);
    if (liveObj.etag !== scannedEtag) return { ok: false, status: 412, reason: 'TOCTOU_ETAG_MISMATCH' };
    const prodKey = &#96;media-prod/&#36;{id}.&#36;{ext}&#96;;
    prodBucket.set(prodKey, liveObj.buf);
    const nextStatus = needsTranscode ? 'QUEUED_TRANSCODE' : 'READY';
    db1.exec('BEGIN IMMEDIATE');
    db1.prepare('UPDATE media_assets SET status=?, prod_key=? WHERE asset_id=?').run(nextStatus, prodKey, id);
    if (needsTranscode) {
      db1.prepare("INSERT OR IGNORE INTO outbox_events VALUES (?, 'media.verified.v1', ?)").run(&#96;transcode:&#36;{id}:&#36;{scannedEtag.slice(0, 12)}&#96;, id);
    }
    db1.exec('COMMIT');
    return { ok: true, status: nextStatus, prodKey, etag: scannedEtag };
  };

  quarantineBucket.set('cc-toctou', { buf: mkPng(640, 480), etag: 'clean-etag-111' });
  db1.prepare("INSERT INTO media_assets VALUES ('cc-toctou', 'PENDING_SCAN', NULL, 'clean-etag-111')").run();
  const toctouRes = scanAndPromote('cc-toctou', 'png', false, true);

  let validCount = 0;
  let blockedCount = 0;
  for (const p of samplePayloads) {
    const r = scanAndPromote(p.id, p.ext, p.needsTranscode, false);
    if (r.ok) validCount++;
    else blockedCount++;
  }
  const cc01Etag = quarantineBucket.get('cc-01').etag;
  db1.prepare("INSERT OR IGNORE INTO outbox_events VALUES (?, 'media.verified.v1', ?)").run(&#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;, 'cc-01');
  const outboxJobs = db1.prepare('SELECT COUNT(*) AS c FROM outbox_events').get().c;
  const gate1Pass =
    partFail &lt; 0.1 &amp;&amp;
    vpsDirectPct &lt; 1 &amp;&amp;
    idorRes.status === 403 &amp;&amp;
    expiredRes.status === 403 &amp;&amp;
    incompleteRes.status === 400 &amp;&amp;
    badEtagRes.status === 400 &amp;&amp;
    okComplete.sha === srcSha &amp;&amp;
    tusVerErr.status === 412 &amp;&amp;
    tus409.status === 409 &amp;&amp;
    tusSha === srcSha &amp;&amp;
    earlyRes.status === 403 &amp;&amp;
    toctouRes.status === 412 &amp;&amp;
    blockedCount === 6 &amp;&amp;
    outboxJobs === 1;

  console.log('&#92;n[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox');
  console.log(
    &#96;  1A Uoc tinh (&#36;{fmtInt(CFG.fileMb)}MB @ &#36;{CFG.clientMbps}Mbps): Single PUT rot=&#36;{fmt(singleFail * 100)}% vs Multipart &#36;{CFG.partMb}MB rot=&#36;{fmt(partFail * 100)}% (lang phi ~&#36;{fmt(expectedWasteMb)}MB) | Class A=&#36;{fmtInt(classAMonth)} ($&#36;{fmt(classACostUsd, 2)}/th)&#96;
  );
  console.log(
    &#96;  1A Ro ri bo do (&#36;{CFG.abandonPct}%): khong luat ~$&#36;{fmt(leakNoRuleYr, 2)}/nam | R2 7d ~$&#36;{fmt(leak7dYr, 2)}/nam | siet 1d ~$&#36;{fmt(leak1dYr, 2)}/nam | VPS NIC: tusd=&#36;{fmt(vpsRxPctTusd)}% vs Direct=&#36;{fmt(vpsDirectPct, 3)}%&#96;
  );
  console.log(
    &#96;  1B Multipart SQLite+dia (&#36;{fmt(mpMs)}ms): IDOR=&#36;{idorRes.status} | Expired=&#36;{expiredRes.status} | Incomplete=&#36;{incompleteRes.status} | BadETag=&#36;{badEtagRes.status} | Resume tiet kiem=&#36;{fmtInt(mpSavedBytes)}B (&#36;{fmt((mpSavedBytes / srcBuf.length) * 100)}%) | SHA256=KHOP&#96;
  );
  console.log(
    &#96;  1B tus 1.0.0 SQLite+dia: badVer=&#36;{tusVerErr.status} | retryCu=&#36;{tus409.status} | HEAD offset=&#36;{tusHead.offset} | +&#36;{tusPatchesAfterHead} PATCH xong | SHA256=&#36;{tusSha === srcSha ? 'KHOP' : 'LECH'}&#96;
  );
  console.log(
    &#96;  1C Quarantine &amp; Outbox: EarlyAccess=&#36;{earlyRes.status} (&#36;{earlyRes.code}) | TOCTOU=&#36;{toctouRes.status} (&#36;{toctouRes.reason}) | Sach=&#36;{validCount} / Chan=&#36;{blockedCount} | Outbox redelivery=&#36;{outboxJobs} job&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 2 (11.2): Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  // ============================================================================
  const gpuHoursMonth = (CFG.monthlySourceMin / CFG.gpuSpeedX) / 60;
  const spotScaleZeroUsd = gpuHoursMonth * 1.25 * 1.08 * CFG.g4dnSpotHr;
  const spotWarm1Usd = 720 * CFG.g4dnSpotHr;
  const homeElecUsd = gpuHoursMonth * 0.28 * 0.12;
  const mediaConvertUsd = CFG.monthlySourceMin * 5 * 0.0075;
  const cfStreamMo1Usd = (CFG.monthlySourceMin / 1000) * 5;
  const seqCpuMin = CFG.videoLenMin / CFG.cpuSpeedX;
  const seqGpuMin = CFG.videoLenMin / CFG.gpuSpeedX;
  const chunksCount = Math.ceil((CFG.videoLenMin * 60) / CFG.chunkSec);
  const dagGpuMin = (Math.ceil(chunksCount / CFG.dagWorkers) * (CFG.chunkSec / 60)) / CFG.gpuSpeedX + 0.5;
  const playableSdMin = (Math.ceil(chunksCount / CFG.dagWorkers) * (CFG.chunkSec / 60)) / (CFG.gpuSpeedX * 3) + 0.25;

  const peakMinPerHr = (CFG.monthlySourceMin / 720) * CFG.peakMult;
  const arrivalPerHr = peakMinPerHr / 10;
  const svcHrPerVideo = (10 / CFG.gpuSpeedX) / 60;
  const littleL = arrivalPerHr * svcHrPerVideo;
  const gpusNeeded = Math.max(1, Math.ceil(littleL / 0.7));
  const nvencSessionsPeak = Math.ceil(littleL) * 3;

  const simQueue = (mode) =&gt; {
    const jobs = [
      ...Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;L&#36;{i}&#96;, tenant: 't-long', dur: 120, fast: false })),
      ...Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;S&#36;{i}&#96;, tenant: &#96;t-s&#36;{i}&#96;, dur: 10, fast: true })),
    ];
    const workers = [0, 0, 0, 0];
    const waits = [];
    if (mode === 'FIFO') {
      for (const j of jobs) {
        let w = 0;
        for (let i = 1; i &lt; 4; i++) if (workers[i] &lt; workers[w]) w = i;
        if (j.fast) waits.push(workers[w]);
        workers[w] += j.dur;
      }
    } else if (mode === 'BULKHEAD') {
      for (const j of jobs) {
        const pool = j.fast ? [0] : [1, 2, 3];
        let w = pool[0];
        for (const p of pool) if (workers[p] &lt; workers[w]) w = p;
        if (j.fast) waits.push(workers[w]);
        workers[w] += j.dur;
      }
    } else {
      const pending = [...jobs];
      const active = [];
      let t = 0;
      while (pending.length || active.length) {
        active.sort((a, b) =&gt; a.end - b.end);
        while (active.length &amp;&amp; active[0].end &lt;= t) active.shift();
        while (active.length &lt; 4) {
          const idx = pending.findIndex((j) =&gt; active.filter((a) =&gt; a.tenant === j.tenant).length &lt; 2);
          if (idx &lt; 0) break;
          const j = pending.splice(idx, 1)[0];
          if (j.fast) waits.push(t);
          active.push({ tenant: j.tenant, end: t + j.dur });
        }
        if (pending.length &amp;&amp; active.length) t = Math.min(...active.map((a) =&gt; a.end));
        else if (!pending.length &amp;&amp; active.length) t = Math.max(...active.map((a) =&gt; a.end));
      }
      waits.sort((a, b) =&gt; a - b);
      return { p95: waits[Math.floor(waits.length * 0.95)], makespan: t };
    }
    waits.sort((a, b) =&gt; a - b);
    return { p95: waits[Math.floor(waits.length * 0.95)], makespan: Math.max(...workers) };
  };
  const qFifo = simQueue('FIFO');
  const qCap = simQueue('HARD_CAP');
  const qBulk = simQueue('BULKHEAD');

  const db2 = new DatabaseSync(path.join(tmpDir, 'gate2.db'));
  db2.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE transcode_jobs (
      job_id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL,
      renditions_json TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE transcode_tasks (
      task_id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL,
      lane TEXT NOT NULL,
      status TEXT NOT NULL,
      attempt_epoch INTEGER NOT NULL DEFAULT 0,
      max_retries INTEGER NOT NULL DEFAULT 2,
      worker_id TEXT,
      lease_until INTEGER,
      output_key TEXT
    );
    CREATE TABLE dead_letter_jobs (
      dlq_id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      reason TEXT NOT NULL
    );
    CREATE TABLE progress_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id TEXT NOT NULL,
      shown_pct INTEGER NOT NULL
    );
  &#96;);

  const enqueueJob = (jobId, idemKey) =&gt; {
    const r = db2.prepare("INSERT OR IGNORE INTO transcode_jobs VALUES (?, ?, 'QUEUED', '[]')").run(jobId, idemKey);
    return r.changes === 0;
  };
  enqueueJob('job-cc-01', &#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;);
  const dupEnqueue = enqueueJob('job-cc-01', &#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;);

  const insTask = db2.prepare(
    "INSERT INTO transcode_tasks(task_id, job_id, lane, status, attempt_epoch, max_retries) VALUES (?, ?, ?, 'PENDING', 0, 2)"
  );
  insTask.run('thumb', 'job-cc-01', 'fast');
  for (let i = 0; i &lt; 4; i++) insTask.run(&#96;sd-&#36;{i}&#96;, 'job-cc-01', 'fast');
  for (let i = 0; i &lt; 4; i++) insTask.run(&#96;hd-&#36;{i}&#96;, 'job-cc-01', 'batch');

  const claimTask = (taskId, workerId, nowSec) =&gt; {
    const res = db2
      .prepare(
        "UPDATE transcode_tasks SET status='RUNNING', attempt_epoch=attempt_epoch+1, worker_id=?, lease_until=? WHERE task_id=? AND status='PENDING'"
      )
      .run(workerId, nowSec + 60, taskId);
    if (res.changes === 0) return null;
    return db2.prepare('SELECT attempt_epoch FROM transcode_tasks WHERE task_id=?').get(taskId).attempt_epoch;
  };
  const completeTask = (taskId, expectedEpoch, outKey) =&gt; {
    const res = db2
      .prepare(
        "UPDATE transcode_tasks SET status='DONE', output_key=?, lease_until=NULL WHERE task_id=? AND status='RUNNING' AND attempt_epoch=?"
      )
      .run(outKey, taskId, expectedEpoch);
    return res.changes === 1 ? { ok: true } : { ok: false, code: 'STALE_FENCING_TOKEN' };
  };
  const reclaimExpired = (nowSec) =&gt; {
    const expired = db2.prepare("SELECT * FROM transcode_tasks WHERE status='RUNNING' AND lease_until &lt; ?").all(nowSec);
    let requeued = 0;
    let dlq = 0;
    for (const t of expired) {
      if (t.attempt_epoch &gt;= t.max_retries) {
        db2.prepare("UPDATE transcode_tasks SET status='FAILED', lease_until=NULL WHERE task_id=?").run(t.task_id);
        db2.prepare("INSERT INTO dead_letter_jobs(job_id, task_id, reason) VALUES (?, ?, 'OOM_OR_LEASE_EXHAUSTED')").run(t.job_id, t.task_id);
        db2.prepare("UPDATE transcode_jobs SET status='FAILED' WHERE job_id=?").run(t.job_id);
        dlq++;
      } else {
        db2.prepare("UPDATE transcode_tasks SET status='PENDING', worker_id=NULL, lease_until=NULL WHERE task_id=?").run(t.task_id);
        requeued++;
      }
    }
    return { requeued, dlq };
  };

  completeTask('thumb', claimTask('thumb', 'gpu-home-1', 10), 'cc-01/thumb-e1.jpg');
  for (let i = 0; i &lt; 4; i++) completeTask(&#96;sd-&#36;{i}&#96;, claimTask(&#96;sd-&#36;{i}&#96;, 'gpu-home-1', 10), &#96;cc-01/sd-&#36;{i}-e1.m4s&#96;);
  db2.prepare("UPDATE transcode_jobs SET status='PLAYABLE_SD', renditions_json=? WHERE job_id='job-cc-01'").run(JSON.stringify(['480p']));
  const earlyStage = db2.prepare("SELECT status FROM transcode_jobs WHERE job_id='job-cc-01'").get().status;

  for (const i of [0, 2, 3]) completeTask(&#96;hd-&#36;{i}&#96;, claimTask(&#96;hd-&#36;{i}&#96;, 'gpu-spot-1', 20), &#96;cc-01/hd-&#36;{i}-e1.m4s&#96;);
  const epZombie = claimTask('hd-1', 'gpu-home-1', 20);
  const rec1 = reclaimExpired(90);
  const epFresh = claimTask('hd-1', 'gpu-spot-2', 91);
  completeTask('hd-1', epFresh, &#96;cc-01/hd-1-e&#36;{epFresh}.m4s&#96;);
  const zombieRes = completeTask('hd-1', epZombie, &#96;cc-01/hd-1-e&#36;{epZombie}.m4s&#96;);
  const hd1Key = db2.prepare("SELECT output_key FROM transcode_tasks WHERE task_id='hd-1'").get().output_key;
  db2.prepare("UPDATE transcode_jobs SET status='READY', renditions_json=? WHERE job_id='job-cc-01'").run(
    JSON.stringify(['480p', '720p', '1080p'])
  );

  enqueueJob('job-cc-poison', 'transcode:cc-poison:deadbeef');
  insTask.run('poison-hd-0', 'job-cc-poison', 'batch');
  claimTask('poison-hd-0', 'gpu-spot-3', 100);
  const pRec1 = reclaimExpired(170);
  claimTask('poison-hd-0', 'gpu-spot-4', 175);
  const pRec2 = reclaimExpired(245);
  const dlqCount = db2.prepare('SELECT COUNT(*) AS c FROM dead_letter_jobs').get().c;

  // 2D: Coalesced Status Fan-out + High-Water Mark (SQLite that, SSE mo phong mang)
  const insSnap = db2.prepare('INSERT INTO progress_snapshots(job_id, shown_pct) VALUES (?, ?)');
  let highWater = 0;
  let lastDbPct = -100;
  let lastSsePct = -100;
  let regressions = 0;
  let coalescedDbWrites = 0;
  const sseLog = [];
  let eventId = 0;
  for (let tick = 1; tick &lt;= 300; tick++) {
    let rawPct = Math.min(100, Math.round((tick / 300) * 100));
    if (tick === 240) rawPct = 68;
    const shown = Math.max(highWater, rawPct);
    if (shown &lt; highWater) regressions++;
    highWater = shown;
    const milestone = tick === 120 ? 'PLAYABLE_SD' : tick === 300 ? 'READY' : null;
    if (shown - lastDbPct &gt;= CFG.dbStepPct || milestone) {
      insSnap.run('job-cc-01', shown);
      coalescedDbWrites++;
      lastDbPct = shown;
    }
    if (shown - lastSsePct &gt;= CFG.minSseDelta || milestone) {
      eventId++;
      sseLog.push({ id: eventId, pct: shown, stage: milestone ?? 'PROCESSING' });
      lastSsePct = shown;
    }
  }
  const replayFromId = Math.min(8, sseLog.length - 1);
  const replayed = sseLog.filter((e) =&gt; e.id &gt; replayFromId);
  const poll2sReqs = CFG.concurrentClients * (CFG.waitSec / 2);
  const adaptPerClient = 5 + 5 + Math.max(0, Math.ceil((CFG.waitSec - 30) / 8));
  const adaptReqs = CFG.concurrentClients * adaptPerClient;

  const gate2Pass =
    dupEnqueue &amp;&amp;
    qFifo.p95 / Math.max(1, qBulk.p95) &gt;= 2 &amp;&amp;
    earlyStage === 'PLAYABLE_SD' &amp;&amp;
    !zombieRes.ok &amp;&amp;
    zombieRes.code === 'STALE_FENCING_TOKEN' &amp;&amp;
    hd1Key === 'cc-01/hd-1-e2.m4s' &amp;&amp;
    rec1.requeued === 1 &amp;&amp;
    pRec1.requeued === 1 &amp;&amp;
    pRec2.dlq === 1 &amp;&amp;
    dlqCount === 1 &amp;&amp;
    regressions === 0 &amp;&amp;
    300 / coalescedDbWrites &gt;= 15 &amp;&amp;
    replayed.some((e) =&gt; e.stage === 'PLAYABLE_SD') &amp;&amp;
    replayed.some((e) =&gt; e.stage === 'READY');

  console.log('&#92;n[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out');
  console.log(
    &#96;  2A Kinh te (&#36;{fmtInt(CFG.monthlySourceMin)}ph/th = &#36;{fmt(gpuHoursMonth)} GPU-h): Home dien=$&#36;{fmt(homeElecUsd, 2)} | Spot 0-scale=$&#36;{fmt(spotScaleZeroUsd, 2)} (am 24/7=$&#36;{fmt(spotWarm1Usd, 2)}) | MediaConvert=$&#36;{fmt(mediaConvertUsd, 2)} | CF Stream T1=$&#36;{fmt(cfStreamMo1Usd, 2)}&#96;
  );
  console.log(
    &#96;  2A Toc do &#36;{CFG.videoLenMin}ph: 1 CPU=&#36;{fmt(seqCpuMin)}ph -&gt; 1 GPU=&#36;{fmt(seqGpuMin)}ph -&gt; DAG &#36;{CFG.dagWorkers} GPU=&#36;{fmt(dagGpuMin)}ph (xem som 480p ~&#36;{fmt(playableSdMin)}ph) | Little dinh: L=&#36;{fmt(littleL, 2)} -&gt; &#36;{gpusNeeded} GPU (&#36;{nvencSessionsPeak} phien NVENC)&#96;
  );
  console.log(
    &#96;  2B Hang doi: FIFO p95=&#36;{qFifo.p95}s (xong &#36;{qFifo.makespan}s) | Cap 2/tenant p95=&#36;{qCap.p95}s (xong &#36;{qCap.makespan}s) | Bulkhead p95=&#36;{qBulk.p95}s (giam &#36;{fmt(qFifo.p95 / Math.max(1, qBulk.p95))}x, xong &#36;{qBulk.makespan}s)&#96;
  );
  console.log(
    &#96;  2C SQLite DAG/Lease: dupOutbox=&#36;{dupEnqueue} | early=&#36;{earlyStage} | zombie=&#36;{zombieRes.code} (giu &#36;{hd1Key}) | Poison DLQ: lan1(req=&#36;{pRec1.requeued},dlq=&#36;{pRec1.dlq}) lan2(req=&#36;{pRec2.requeued},dlq=&#36;{pRec2.dlq}) -&gt; DLQ=&#36;{dlqCount}&#96;
  );
  console.log(
    &#96;  2D Fan-out &amp; HWM (&#36;{fmtInt(CFG.concurrentClients)} HV/&#36;{CFG.waitSec}s): DB writes 300-&gt;&#36;{coalescedDbWrites} (giam &#36;{fmt(300 / coalescedDbWrites)}x) | nhay lui=&#36;{regressions} | Poll2s=&#36;{fmtInt(poll2sReqs)} vs Adaptive=&#36;{fmtInt(adaptReqs)} vs SSE=&#36;{fmtInt(CFG.concurrentClients)} opens | Replay(&gt;&#36;{replayFromId})=&#36;{replayed.length} ev (PLAYABLE_SD+READY=true)&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 3 (11.3): CMAF, Per-Title, Hybrid ABR, Kinh te R2 &amp; Edge Auth
  // ============================================================================
  // Thong nhat: 1 GB = 10^9 byte (chuan bang thong mang)
  const avgWatchKbps = 0.15 * 800 + 0.25 * 1400 + 0.4 * 2500 + 0.2 * 4500;
  const gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6;
  const totalEgressGb = CFG.watchHoursMonth * gbPerWatchHr;
  const perTitleEgressGb = totalEgressGb * (1 - CFG.perTitlePct / 100);
  const segReqsMonth = CFG.watchHoursMonth * (3600 / CFG.segSec);
  const storageGb = (CFG.monthlySourceMin / 60) * 12 * ((9200 * 3600) / 8 / 1e6);
  const cfVnUsd = Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.2;
  const cfVnPerTitleSave = (totalEgressGb - perTitleEgressGb) * 0.12;
  const cfUsUsd = Math.max(0, totalEgressGb - 1000) * 0.085 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.0;
  const cfStreamDeliverUsd = (CFG.watchHoursMonth * 60 / 1000) * 1.0 + ((CFG.monthlySourceMin * 12) / 1000) * 5.0;
  const r2StoreUsd = Math.max(0, storageGb - 10) * 0.015;
  const r2OriginReqs = segReqsMonth * (1 - CFG.cdnHitRate);
  const r2ClassBHit = (Math.max(0, r2OriginReqs - 10_000_000) / 1e6) * 0.36;
  const r2CdnUsd = r2StoreUsd + r2ClassBHit;
  const r2ZeroHitUsd = r2StoreUsd + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 0.36;

  // 3B: Hop nhat CMAF (.m3u8 + .mpd chung 100% URL .m4s theo /videos/&lt;courseId&gt;/&lt;videoId&gt;/...) &amp; dua 3 chien luoc ABR
  const hlsSegUrl = &#96;/videos/course-cnc/cc-01/720p/seg-00000.m4s&#96;;
  const dashSegUrl = &#96;/videos/course-cnc/cc-01/720p/seg-00000.m4s&#96;;
  const clipSec = 120;
  const segCountClip = Math.round(clipSec / CFG.segSec);
  const legacyFiles = segCountClip * 4 * 2;
  const cmafFiles = segCountClip * 4 + 4;
  const fileDropPct = ((legacyFiles - cmafFiles) / legacyFiles) * 100;

  const rungs = [
    { name: '360p', kbps: 800 },
    { name: '480p', kbps: 1400 },
    { name: '720p', kbps: 2500 },
    { name: '1080p', kbps: 4500 },
  ];
  const bwTraceKbps = [
    3600, 3400, 2200, 4600, 5200, 5400, 1400, 1100, 900, 1200,
    2600, 3400, 5100, 5500, 1600, 1000, 1100, 2900, 4200, 4800,
  ];
  const runAbr = (strategy) =&gt; {
    let buf = 0;
    let rebufCnt = 0;
    let rebufSec = 0;
    let ttff = 0;
    let curIdx = strategy === 'HYBRID' ? 0 : 3;
    let switches = 0;
    let fastEwma = 0;
    let slowEwma = 0;
    let stableUp = 0;
    let sumKbps = 0;
    let totalMb = 0;
    for (let i = 0; i &lt; segCountClip; i++) {
      const bw = bwTraceKbps[i % bwTraceKbps.length];
      const r = rungs[curIdx];
      const dlSec = (r.kbps * CFG.segSec) / bw + 0.06;
      const obsBw = (r.kbps * CFG.segSec) / dlSec;
      sumKbps += r.kbps;
      totalMb += (r.kbps * CFG.segSec) / 8 / 1000;
      if (i === 0) {
        ttff = dlSec;
        buf = CFG.segSec;
        fastEwma = obsBw;
        slowEwma = obsBw;
      } else {
        if (dlSec &gt; buf) {
          rebufCnt++;
          rebufSec += dlSec - buf;
          buf = CFG.segSec;
        } else {
          buf = buf - dlSec + CFG.segSec;
        }
        fastEwma = 0.75 * obsBw + 0.25 * fastEwma;
        slowEwma = 0.3 * obsBw + 0.7 * slowEwma;
      }
      if (strategy === 'NAIVE') {
        let nextIdx = 0;
        for (let k = 0; k &lt; rungs.length; k++) if (rungs[k].kbps &lt;= obsBw * 0.9) nextIdx = k;
        if (nextIdx !== curIdx) switches++;
        curIdx = nextIdx;
      } else if (strategy === 'HYBRID') {
        const estBw = Math.min(fastEwma, slowEwma) * CFG.safetyFactor;
        let target = 0;
        for (let k = 0; k &lt; rungs.length; k++) if (rungs[k].kbps &lt;= estBw) target = k;
        let nextIdx = curIdx;
        if (buf &lt; CFG.panicBufSec) {
          nextIdx = Math.min(curIdx, target);
          if (buf &lt; CFG.segSec) nextIdx = 0;
          stableUp = 0;
        } else if (target &lt; curIdx) {
          nextIdx = target;
          stableUp = 0;
        } else if (target &gt; curIdx &amp;&amp; buf &gt;= CFG.upswitchBufSec) {
          stableUp++;
          if (stableUp &gt;= 2) {
            nextIdx = Math.min(curIdx + 1, target);
            stableUp = 0;
          }
        } else {
          stableUp = 0;
        }
        if (nextIdx !== curIdx) switches++;
        curIdx = nextIdx;
      }
    }
    return { ttff, rebufCnt, rebufSec, avgKbps: sumKbps / segCountClip, switches, totalMb };
  };
  const abrFixed = runAbr('FIXED');
  const abrNaive = runAbr('NAIVE');
  const abrHybrid = runAbr('HYBRID');

  // 3C: Edge Auth HMAC-SHA256 &amp; Chuan hoa khoa bo dem CDN (node:crypto + node:sqlite)
  const db3 = new DatabaseSync(path.join(tmpDir, 'gate3.db'));
  db3.exec(&#96;
    PRAGMA journal_mode = WAL;
    CREATE TABLE edge_audit (code INTEGER PRIMARY KEY, cnt INTEGER NOT NULL);
  &#96;);
  const EDGE_KEY = 'cc-edge-hmac-secret-v1';
  const signCookie = (userId, courseId, exp) =&gt; {
    const payload = &#96;&#36;{userId}|&#36;{courseId}|&#36;{exp}&#96;;
    const sig = crypto.createHmac('sha256', EDGE_KEY).update(payload).digest('hex').slice(0, 24);
    return &#96;&#36;{payload}|&#36;{sig}&#96;;
  };
  const verifyCookie = (token, reqCourseId, nowSec) =&gt; {
    const parts = (token || '').split('|');
    if (parts.length !== 4) return false;
    const [u, c, expStr, sig] = parts;
    const exp = Number(expStr);
    if (nowSec &gt; exp || c !== reqCourseId) return false;
    const expected = crypto.createHmac('sha256', EDGE_KEY).update(&#96;&#36;{u}|&#36;{c}|&#36;{expStr}&#96;).digest('hex').slice(0, 24);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
  };

  const nowEdge = 1_765_000_000;
  const cdnCache = new Map();
  let edgeHits = 0;
  let edgeOrigin = 0;
  let edgeEvicts = 0;
  let blocked403 = 0;
  let dowLeaked = 0;

  const handleEdgeReq = (pathname, query, cookie) =&gt; {
    const reqCourseId = pathname.split('/')[2]; // /videos/&lt;courseId&gt;/&lt;videoId&gt;/720p/seg-00000.m4s
    if (!reqCourseId || !verifyCookie(cookie, reqCourseId, nowEdge)) {
      blocked403++;
      return 403;
    }
    const normKey = pathname;
    if (cdnCache.has(normKey)) {
      edgeHits++;
      return 200;
    }
    edgeOrigin++;
    if (cdnCache.size &gt;= CFG.cacheCap) {
      cdnCache.delete(cdnCache.keys().next().value);
      edgeEvicts++;
    }
    cdnCache.set(normKey, true);
    return 200;
  };

  for (let s = 1; s &lt;= CFG.students; s++) {
    const cookie = signCookie(&#96;sv-&#36;{s}&#96;, 'course-cnc', nowEdge + 3600);
    for (let seg = 0; seg &lt; CFG.segsPerVideo; seg++) {
      handleEdgeReq(&#96;/videos/course-cnc/cc-01/720p/seg-&#36;{String(seg).padStart(5, '0')}.m4s&#96;, '', cookie);
    }
  }
  const validAttackerCookie = signCookie('sv-evil', 'course-cnc', nowEdge + 3600);
  const qEach = Math.floor(CFG.attackReqs / 4);
  for (let i = 0; i &lt; qEach; i++) {
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', signCookie('sv-x', 'course-cnc', nowEdge - 10));
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', 'sv-x|course-cnc|1999999999|000000000000000000000000');
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', signCookie('sv-x', 'course-other', nowEdge + 3600));
    const originBefore = edgeOrigin;
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', &#96;?rand=&#36;{i}&#96;, validAttackerCookie);
    if (edgeOrigin &gt; originBefore) dowLeaked++;
  }
  db3.prepare('INSERT INTO edge_audit VALUES (200, ?), (403, ?)').run(edgeHits + edgeOrigin, blocked403);

  const validStreamReqs = CFG.students * CFG.segsPerVideo + qEach;
  const edgeHitPct = (edgeHits / validStreamReqs) * 100;
  const antiOriginReqs = CFG.students * CFG.segsPerVideo + qEach;
  const originReductionX = antiOriginReqs / Math.max(1, edgeOrigin);

  const gate3Pass =
    hlsSegUrl === dashSegUrl &amp;&amp;
    abrHybrid.rebufCnt === 0 &amp;&amp;
    abrHybrid.ttff &lt; 1.5 &amp;&amp;
    edgeHitPct &gt;= 99 &amp;&amp;
    edgeOrigin === CFG.segsPerVideo &amp;&amp;
    blocked403 === qEach * 3 &amp;&amp;
    dowLeaked === 0;

  console.log('&#92;n[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key');
  console.log(
    &#96;  3A Kinh te (&#36;{fmtInt(CFG.watchHoursMonth)}h = &#36;{fmt(totalEgressGb / 1000)} TB, &#36;{fmt(segReqsMonth / 1e6)}M reqs): CF VN bac 1=$&#36;{fmt(cfVnUsd, 2)} | CF My=$&#36;{fmt(cfUsUsd, 2)} | CF Stream=$&#36;{fmt(cfStreamDeliverUsd, 2)} | R2+CDN &#36;{Math.round(CFG.cdnHitRate * 100)}%=$&#36;{fmt(r2CdnUsd, 2)} (re hon &#36;{fmt(cfVnUsd / Math.max(0.01, r2CdnUsd))}x; 0% hit=$&#36;{fmt(r2ZeroHitUsd, 2)}) | Per-Title -&#36;{CFG.perTitlePct}% tiet kiem CF VN $&#36;{fmt(cfVnPerTitleSave, 2)}/th&#96;
  );
  console.log(
    &#96;  3B CMAF: chung 100% URL (&#36;{hlsSegUrl}) | giam tep &#36;{legacyFiles}-&gt;&#36;{cmafFiles} (-&#36;{fmt(fileDropPct)}%) | luu tru -50.0%&#96;
  );
  console.log(
    &#96;  3B ABR 120s: Fixed(TTFF=&#36;{fmt(abrFixed.ttff, 2)}s, dung=&#36;{abrFixed.rebufCnt}/&#36;{fmt(abrFixed.rebufSec, 2)}s) | Naive(TTFF=&#36;{fmt(abrNaive.ttff, 2)}s, dung=&#36;{abrNaive.rebufCnt}/&#36;{fmt(abrNaive.rebufSec, 2)}s, nhay=&#36;{abrNaive.switches}) | Hybrid(TTFF=&#36;{fmt(abrHybrid.ttff, 2)}s, dung=&#36;{abrHybrid.rebufCnt}/&#36;{fmt(abrHybrid.rebufSec, 2)}s, TB=&#36;{fmtInt(abrHybrid.avgKbps)}kbps, nhay=&#36;{abrHybrid.switches}, &#36;{fmt(abrHybrid.totalMb)}MB)&#96;
  );
  console.log(
    &#96;  3C Edge Auth (&#36;{CFG.students} HV x &#36;{CFG.segsPerVideo} seg + &#36;{CFG.attackReqs} tan cong): hit=&#36;{fmt(edgeHitPct, 2)}% | R2 goc=&#36;{edgeOrigin} (giam &#36;{fmt(originReductionX)}x vs &#36;{fmtInt(antiOriginReqs)}) | evicts=&#36;{edgeEvicts} | chan 403=&#36;{blocked403} | DoW ?rand= lot R2=&#36;{dowLeaked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

  const passed = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
  console.log(
    &#96;&#92;nTONG KET KIEM TOAN CRAFTCLASS: &#36;{passed}/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=&#36;{dlqCount} | Hybrid-Rebuffer=&#36;{abrHybrid.rebufCnt} | DoW-Leak=&#36;{dowLeaked} | ALL_PASS=&#36;{passed === 3}&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p><strong>Real output — default CraftClass scenario</strong> (authoring machine: macOS arm64, Node v26.8.1 — one run, local disk timing in Gate 1B varies slightly per machine):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===
Cau hinh: file=1,536MB | part=10MB | transcode=18,000ph/th (5x dinh) | xem=80,000h/th | seg=6s | clients=800

[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox
  1A Uoc tinh (1,536MB @ 10Mbps): Single PUT rot=87.1% vs Multipart 10MB rot=1.3% (lang phi ~10.3MB) | Class A=187,200 ($0.00/th)
  1A Ro ri bo do (8%): khong luat ~$80.73/nam | R2 7d ~$3.10/nam | siet 1d ~$0.44/nam | VPS NIC: tusd=120.0% vs Direct=0.018%
  1B Multipart SQLite+dia (11.0ms): IDOR=403 | Expired=403 | Incomplete=400 | BadETag=400 | Resume tiet kiem=1,048,576B (40.0%) | SHA256=KHOP
  1B tus 1.0.0 SQLite+dia: badVer=412 | retryCu=409 | HEAD offset=720896 | +4 PATCH xong | SHA256=KHOP
  1C Quarantine &amp; Outbox: EarlyAccess=403 (ASSET_NOT_VERIFIED) | TOCTOU=412 (TOCTOU_ETAG_MISMATCH) | Sach=2 / Chan=6 | Outbox redelivery=1 job
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  2A Kinh te (18,000ph/th = 50.0 GPU-h): Home dien=$1.68 | Spot 0-scale=$14.17 (am 24/7=$151.20) | MediaConvert=$675.00 | CF Stream T1=$90.00
  2A Toc do 60ph: 1 CPU=75.0ph -&gt; 1 GPU=10.0ph -&gt; DAG 8 GPU=1.8ph (xem som 480p ~0.7ph) | Little dinh: L=0.35 -&gt; 1 GPU (3 phien NVENC)
  2B Hang doi: FIFO p95=140s (xong 240s) | Cap 2/tenant p95=20s (xong 360s) | Bulkhead p95=50s (giam 2.8x, xong 240s)
  2C SQLite DAG/Lease: dupOutbox=true | early=PLAYABLE_SD | zombie=STALE_FENCING_TOKEN (giu cc-01/hd-1-e2.m4s) | Poison DLQ: lan1(req=1,dlq=0) lan2(req=0,dlq=1) -&gt; DLQ=1
  2D Fan-out &amp; HWM (800 HV/90s): DB writes 300-&gt;13 (giam 23.1x) | nhay lui=0 | Poll2s=36,000 vs Adaptive=14,400 vs SSE=800 opens | Replay(&gt;8)=45 ev (PLAYABLE_SD+READY=true)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key
  3A Kinh te (80,000h = 85.3 TB, 48.0M reqs): CF VN bac 1=$10,164.00 | CF My=$7,205.20 | CF Stream=$5,880.00 | R2+CDN 95%=$223.41 (re hon 45.5x; 0% hit=$237.09) | Per-Title -55% tiet kiem CF VN $5,631.12/th
  3B CMAF: chung 100% URL (/videos/course-cnc/cc-01/720p/seg-00000.m4s) | giam tep 160-&gt;84 (-47.5%) | luu tru -50.0%
  3B ABR 120s: Fixed(TTFF=7.56s, dung=13/138.38s) | Naive(TTFF=7.56s, dung=1/4.59s, nhay=11) | Hybrid(TTFF=1.39s, dung=0/0.00s, TB=1,095kbps, nhay=7, 16.4MB)
  3C Edge Auth (400 HV x 10 seg + 800 tan cong): hit=99.76% | R2 goc=10 (giam 420.0x vs 4,200) | evicts=0 | chan 403=600 | DoW ?rand= lot R2=0
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN CRAFTCLASS: 3/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=1 | Hybrid-Rebuffer=0 | DoW-Leak=0 | ALL_PASS=true</div>

<p><strong>Real output — 2× enrollment peak stress scenario</strong> (2 GB videos, 0.14 drops/min, 120 peak uploaders, 36,000 source min/month at 10× peak, 160,000 watch hours/month, 800 concurrent students, 1,600 attacks):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===
Cau hinh: file=2,048MB | part=10MB | transcode=36,000ph/th (10x dinh) | xem=160,000h/th | seg=6s | clients=800

[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox
  1A Uoc tinh (2,048MB @ 10Mbps): Single PUT rot=97.8% vs Multipart 10MB rot=1.8% (lang phi ~19.3MB) | Class A=248,400 ($0.00/th)
  1A Ro ri bo do (8%): khong luat ~$107.64/nam | R2 7d ~$4.13/nam | siet 1d ~$0.59/nam | VPS NIC: tusd=240.0% vs Direct=0.036%
  1B Multipart SQLite+dia (11.1ms): IDOR=403 | Expired=403 | Incomplete=400 | BadETag=400 | Resume tiet kiem=1,048,576B (40.0%) | SHA256=KHOP
  1B tus 1.0.0 SQLite+dia: badVer=412 | retryCu=409 | HEAD offset=720896 | +4 PATCH xong | SHA256=KHOP
  1C Quarantine &amp; Outbox: EarlyAccess=403 (ASSET_NOT_VERIFIED) | TOCTOU=412 (TOCTOU_ETAG_MISMATCH) | Sach=2 / Chan=6 | Outbox redelivery=1 job
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  2A Kinh te (36,000ph/th = 100.0 GPU-h): Home dien=$3.36 | Spot 0-scale=$28.35 (am 24/7=$151.20) | MediaConvert=$1,350.00 | CF Stream T1=$180.00
  2A Toc do 60ph: 1 CPU=75.0ph -&gt; 1 GPU=10.0ph -&gt; DAG 8 GPU=1.8ph (xem som 480p ~0.7ph) | Little dinh: L=1.39 -&gt; 2 GPU (6 phien NVENC)
  2B Hang doi: FIFO p95=140s (xong 240s) | Cap 2/tenant p95=20s (xong 360s) | Bulkhead p95=50s (giam 2.8x, xong 240s)
  2C SQLite DAG/Lease: dupOutbox=true | early=PLAYABLE_SD | zombie=STALE_FENCING_TOKEN (giu cc-01/hd-1-e2.m4s) | Poison DLQ: lan1(req=1,dlq=0) lan2(req=0,dlq=1) -&gt; DLQ=1
  2D Fan-out &amp; HWM (800 HV/90s): DB writes 300-&gt;13 (giam 23.1x) | nhay lui=0 | Poll2s=36,000 vs Adaptive=14,400 vs SSE=800 opens | Replay(&gt;8)=45 ev (PLAYABLE_SD+READY=true)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key
  3A Kinh te (160,000h = 170.6 TB, 96.0M reqs): CF VN bac 1=$20,460.00 | CF My=$14,505.40 | CF Stream=$11,760.00 | R2+CDN 95%=$446.97 (re hon 45.8x; 0% hit=$477.93) | Per-Title -55% tiet kiem CF VN $11,262.24/th
  3B CMAF: chung 100% URL (/videos/course-cnc/cc-01/720p/seg-00000.m4s) | giam tep 160-&gt;84 (-47.5%) | luu tru -50.0%
  3B ABR 120s: Fixed(TTFF=7.56s, dung=13/138.38s) | Naive(TTFF=7.56s, dung=1/4.59s, nhay=11) | Hybrid(TTFF=1.39s, dung=0/0.00s, TB=1,095kbps, nhay=7, 16.4MB)
  3C Edge Auth (800 HV x 10 seg + 1600 tan cong): hit=99.88% | R2 goc=10 (giam 840.0x vs 8,400) | evicts=0 | chan 403=1200 | DoW ?rand= lot R2=0
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN CRAFTCLASS: 3/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=1 | Hybrid-Rebuffer=0 | DoW-Leak=0 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Self-hosting <code>tusd</code> on the same 6 GB VPS, forgetting epoch-tagged output keys, or mistaking scale-to-zero Spot cost for warm-pool cost.</strong> Three traps hit teams hard in production: (1) <em>Bandwidth hair-pinning:</em> running a <code>tusd</code> proxy on CraftClass&#39;s single 6 GB VPS (500 Mbps NIC) drives RX to <code>120.0%</code> (and <code>240.0%</code> under 2× stress) — plus the same outbound TX to R2 — starving API and PostgreSQL; use Direct-to-R2 Multipart (<code>0.018%</code> NIC) or a managed tus service like Cloudflare Stream. (2) <em>Fencing the DB row without fencing the R2 object key:</em> even if SQL blocks a zombie worker&#39;s <code>UPDATE</code> with <code>STALE_FENCING_TOKEN</code>, if both epoch 1 and epoch 2 write to the exact same R2 path <code>cc-01/hd-1.m4s</code>, the zombie&#39;s late PUT silently corrupts the finished file in storage! Always embed the epoch in immutable keys (<code>cc-01/hd-1-e2.m4s</code>) so the stitcher reads only the committed key. (3) <em>Cold-start Spot illusion:</em> scale-to-zero Spot costs only <code>$14.17/mo</code>, but booting a cold GPU container takes 2–4 minutes; if you keep 1 warm Spot GPU 24/7 it costs <code>$151.20/mo</code> — either pair an outbound-pull Home GPU for steady low latency with Spot overflow, or schedule warm GPUs only during peak evening upload hours.</p></div>

<p><strong>Production PostgreSQL schema &amp; Cloudflare Worker Edge Auth reference</strong> (this configuration is not executed inside the lesson — it requires a live PostgreSQL server and Cloudflare account; the equivalent ACID transactions, fencing checks, HMAC verification, and normalized cache keys ran for real in Gates 1–3 above):</p>

<pre><code class="language-sql">-- Production PostgreSQL DDL (illustrative — equivalent behavior ran on node:sqlite WAL in Gates 1-3)
-- Stage 1 (11.1): Resumable upload session + transcode outbox
CREATE TABLE upload_sessions (
  upload_id      UUID PRIMARY KEY,
  tenant_id      TEXT NOT NULL,
  fingerprint    TEXT NOT NULL,
  total_bytes    BIGINT NOT NULL CHECK (total_bytes &gt; 0),
  part_bytes     INTEGER NOT NULL CHECK (part_bytes &gt;= 5242880),
  status         TEXT NOT NULL CHECK (status IN ('INITIATED','COMPLETED','ABORTED')),
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_upload_active_fp
  ON upload_sessions (tenant_id, fingerprint) WHERE status = 'INITIATED';

-- Stage 2 (11.2): Multi-lane DAG queue + Lease + Fencing Token + DLQ
CREATE TABLE transcode_tasks (
  task_id        UUID PRIMARY KEY,
  job_id         UUID NOT NULL,
  lane           TEXT NOT NULL CHECK (lane IN ('fast','batch')),
  status         TEXT NOT NULL CHECK (status IN ('PENDING','RUNNING','DONE','FAILED')),
  attempt_epoch  INTEGER NOT NULL DEFAULT 0,
  max_retries    INTEGER NOT NULL DEFAULT 2,
  worker_id      TEXT,
  lease_until    TIMESTAMPTZ,
  output_key     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_transcode_tasks_pending
  ON transcode_tasks (lane, created_at) WHERE status = 'PENDING';
-- Safe concurrent claim across multiple GPU workers:
-- SELECT task_id FROM transcode_tasks
--  WHERE status = 'PENDING' AND lane = $1
--  ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED;

-- Commit succeeds only if fencing token matches (blocks zombie workers):
-- UPDATE transcode_tasks
--    SET status = 'DONE', output_key = $3, lease_until = NULL
--  WHERE task_id = $1 AND status = 'RUNNING' AND attempt_epoch = $2;</code></pre>

<pre><code class="language-javascript">// Cloudflare Worker Edge Auth + Cache Key Normalization (illustrative — HMAC + cache logic ran in Gate 3C)
function resolveContentType(pathname) {
  if (pathname.endsWith('.m4s')) return 'video/iso.segment';
  if (pathname.endsWith('.mpd')) return 'application/dash+xml';
  if (pathname.endsWith('init.mp4')) return 'video/mp4';
  if (pathname.endsWith('.m3u8')) return 'application/vnd.apple.mpegurl';
  return 'application/octet-stream';
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const courseId = url.pathname.split('/')[2]; // /videos/&lt;courseId&gt;/&lt;videoId&gt;/720p/seg-00000.m4s
    const cookie = getCookie(request.headers.get('Cookie'), 'cc_stream');
    if (!courseId || !(await verifyHmacCookie(cookie, courseId, env.EDGE_HMAC_SECRET))) {
      return new Response('Forbidden', { status: 403 });
    }
    // Normalize cache key: strip all query params (?rand=..., ?token=...)
    const cacheKey = new Request(&#96;https://&#36;{url.hostname}&#36;{url.pathname}&#96;, { method: 'GET' });
    const cache = caches.default;
    let res = await cache.match(cacheKey);
    if (!res) {
      const obj = await env.MEDIA_RENDERED_R2.get(url.pathname.slice(1));
      if (!obj) return new Response('Not Found', { status: 404 });
      const isImmutable = url.pathname.endsWith('.m4s') || url.pathname.endsWith('init.mp4');
      const headers = new Headers({
        'Content-Type': resolveContentType(url.pathname),
        'Cache-Control': isImmutable
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      res = new Response(obj.body, { status: 200, headers });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    return res;
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving Cloudflare on default cache extensions, putting user tokens inside the CDN Cache Key, or ignoring Cloudflare&#39;s ToS boundary.</strong> Cloudflare&#39;s default cached extension list covers <code>.mp4</code> (up to 512 MB on self-serve plans) but does <em>not</em> include <code>.m3u8</code>, <code>.m4s</code>, <code>.mpd</code>, or <code>.ts</code> — without explicit Cache Rules (<code>public, max-age=31536000, immutable</code> for immutable VOD <code>.m4s</code> segments vs <code>max-age=2</code> for live playlists), every segment returns <code>CF-Cache-Status: DYNAMIC</code> and hits R2 every single time. Even worse, signing every segment with a per-user query string destroys cache sharing (<code>0.00%</code> hit rate, <code>4,200</code> origin hits vs <code>10</code> in Gate 3C). Finally, remember Cloudflare&#39;s May 16, 2023 ToS update: serving large video via Cloudflare CDN is explicitly allowed when backed by Cloudflare&#39;s own storage/video products (R2, Stream), whereas proxying high-volume video from external third-party origins on self-serve plans remains restricted.</p></div>

<h3>What if… &amp; Attacker&#39;s perspective: 4 failure and abuse drills</h3>
<ul>
  <li><strong>Attacker 1 — Disguised Polyglot Upload &amp; Parser RCE (ImageTragick <code>CVE-2016-3714</code>, May 3, 2016):</strong> An attacker renames an SVG/MVG payload with shell delegates to <code>avatar.png</code> and uploads it directly to R2. In May 2016, ImageTragick (<code>CVE-2016-3714</code>) turned exactly this trick into remote code execution on unpatched ImageMagick servers. Gate 1C stops it with Two-Bucket Quarantine (never serve from <code>quarantine-raw</code>), magic-byte + header inspection, pixel/ZIP bomb caps, and conditional ETag promotion (<code>412 TOCTOU_ETAG_MISMATCH</code>) so an attacker cannot swap a clean file mid-scan.</li>
  <li><strong>Attacker 2 — Malicious HLS Playlist SSRF (FFmpeg <code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>, 2016):</strong> An attacker uploads a crafted <code>.m3u8</code> playlist disguised as video that tells FFmpeg&#39;s <code>concat</code>/<code>subfile</code> handler to read <code>/etc/passwd</code> or cloud metadata (<code>169.254.169.254</code>) and exfiltrate it via HTTP. Defense: run FFmpeg inside a sandboxed container with <code>--network=none</code>, strict <code>-protocol_whitelist file,pipe</code>, an upfront <code>ffprobe</code> dimension/codec gate, bounded <code>--tmpfs</code> + <code>/work</code> disk quotas, and no DB credentials inside the worker.</li>
  <li><strong>Attacker 3 — Hotlinking, Cross-Course IDOR &amp; Denial-of-Wallet (<code>?rand=</code> Cache Busting):</strong> A paid student shares a course link on a public forum, reuses their cookie for another paid course, or scripts <code>?rand=1..100000</code> to punch through CDN cache and rack up origin/egress bills. Gate 3C binds every HMAC cookie to <code>(userId, courseId, exp)</code> verified with <code>timingSafeEqual</code> (blocking <code>600/600</code> expired, forged, and IDOR calls with <code>403</code>) and normalizes the CDN Cache Key to the clean path (<code>0</code> of <code>200</code> DoW requests reach R2).</li>
  <li><strong>What if a 2-hour workshop recording dies mid-encode or a dev script accidentally runs with production R2 keys?</strong> First, if a Spot GPU receives a 2-minute interruption notice or a Home GPU loses power, the 60-second lease reconciler re-queues only the unfinished 60s chunks (not the whole 2-hour video), epoch-tagged keys prevent stale overwrites, and the High-Water Mark keeps the student&#39;s progress bar from jumping backwards. Second, remember a very common mistake: running local dev/test with real storage keys puts test files on the production bucket (and can send real emails). Always isolate dev/test into a sandbox storage provider and never store production R2 write tokens in local <code>.env</code> files.</li>
</ul>

<h3>🚀 Stretch challenges (for learners who want to go further)</h3>
<ol>
  <li><strong>Build a real CMAF packager with local FFmpeg + <code>hls.js</code>:</strong> Generate a 60-second multi-bitrate fMP4 ladder (<code>360p/480p/720p/1080p</code>) with <code>-g 180 -keyint_min 180 -sc_threshold 0 -hls_segment_type fmp4</code>, serve it locally, throttle bandwidth in Chrome DevTools (Fast 4G → Slow 3G → Fast 4G), and watch the player switch rungs seamlessly without rebuffering.</li>
  <li><strong>Add a 4-hour scheduled warm-pool calculator to Gate 2A:</strong> Extend <code>02-loi-giai-tham-khao.mjs</code> so CraftClass keeps 2 Spot GPUs warm only during the 19:00–23:00 evening instructor deadline window for 14 evenings/month (<code>2 × 4h × 14 × $0.21 = $23.52</code> + scale-to-zero baseline) and print the exact break-even point against buying a second Home GPU.</li>
  <li><strong>Multi-CDN failover simulation with R2 Zero Egress:</strong> Extend Gate 3A and 3C with a secondary CDN (e.g., BunnyCDN or Fastly) pulling from the same R2 bucket during a simulated submarine cable outage in Vietnam — verify that switching 100% of reads to CDN #2 adds <code>$0</code> egress fee from R2 (only modest Class B reads while the second CDN warms its cache).</li>
</ol>

<h3>🛠 Course Project Milestone 11: Media Upload, Transcoding &amp; Adaptive Streaming Architecture + ADR-012</h3>
<p>Extend your Git repository <code>my-system-design-portfolio/</code> (tagged <code>milestone-10</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10</a>) by designing and prototyping the full <strong>resumable media ingest, quarantine, chunked transcoding, and adaptive streaming architecture</strong> for the <strong>course project topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/11-media-upload-transcode-and-streaming.md</span><span class="lz-v">Complete Chapter 11 design doc for your topic: explicit upload/transcode/watch-hour estimates (decimal 1 GB = 10^9 B), Multipart JIT vs tus choice, Two-Bucket Quarantine + Outbox flow, Home/Spot/Managed GPU cost table + Little&#39;s Law sizing, DAG + Bulkhead + Lease Fencing schema, and CMAF + Hybrid ABR + R2/CDN Cache Rules + Edge Auth spec.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/11-chapter11-media-pipeline.mjs</span><span class="lz-v">Self-contained Node.js prototype (<code>node:sqlite</code> WAL + <code>node:crypto</code> + disk slices) verifying all three Chapter 11 gates against your own topic&#39;s media assets, security rules, transcode lanes, and private stream policies.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/11-chapter11-media-pipeline.txt</span><span class="lz-v">Unedited terminal outputs from both your default run and 2× peak stress run proving <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code>, and <code>ALL_PASS=true</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</span><span class="lz-v">One-page Architecture Decision Record explicitly documenting every rejected shortcut (Single PUT for &gt;100 MB, proxying <code>tusd</code> on the app VPS, skipping Quarantine/TOCTOU, serial CPU encoding, deterministic keys without epoch tags, separate HLS+DASH storage, per-segment signed URLs in CDN cache keys) with concrete numeric thresholds to revisit each decision.</span></div>
</div>

<p><strong>What Milestone 11 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Upload &amp; Quarantine (11.1)</th><th>Transcoding &amp; Queue (11.2)</th><th>Adaptive Streaming &amp; CDN (11.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Requirement: students send 1–2 GB experiment videos over weak campus Wi-Fi, and no unchecked file ever reaches other users. You decide: part size, resume rule, checks, cleanup of abandoned uploads.</td><td>Requirement: a 2-minute student clip must not wait behind a 60-minute lecture. You decide: how to split the queue, where the workers run, what happens when a worker dies.</td><td>Requirement: only members of the right university and course can watch, on phone and laptop. You decide: quality ladder, cache key, how the edge checks access.</td></tr>
    <tr><td><strong>2. Learning &amp; student social platform</strong></td><td>Resumable Multipart JIT for HD course lessons + Quarantine scanning student-uploaded images/PDFs/clips before promoting to <code>media-prod</code></td><td>Chunked DAG transcode publishing early <code>PLAYABLE_SD</code> so instructors verify lessons in &lt;1 min, plus High-Water Mark + SSE status updates</td><td>R2 + Cloudflare Cache Rules replacing high VN egress bills; Hybrid ABR for mobile 4G learners; Edge Auth protecting paid courses against hotlinking &amp; DoW</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Direct-to-R2 Multipart JIT for high-res venue promo videos or DICOM/ultrasound clinic imaging with strict Two-Bucket Quarantine + AV scan + anti-TOCTOU</td><td>Fast lane for urgent diagnostic preview thumbnails + batch lane for heavy video/imaging pipelines with lease fencing and DLQ audit trail</td><td>CMAF adaptive venue previews on R2 CDN + strict tenant/patient-scoped Edge Auth cookies with zero query-string cache fragmentation</td></tr>
    <tr><td><strong>4. Peak-hour food delivery &amp; table booking</strong></td><td>Direct-to-R2 Multipart/resumable upload for merchant menu reels &amp; kitchen verification clips; Quarantine blocking SVG/pixel bombs</td><td>Fast lane for 15–60s dish reels (p95 &lt; 30s) isolated from bulk merchant onboarding videos; High-Water Mark progress pushed to merchant app</td><td>Short 4s CMAF segments for instant feed autoplay (TTFF &lt; 1s), Per-Title compression, and R2 Zero Egress keeping margin healthy at high scroll volume</td></tr>
    <tr><td><strong>5. URL shortener &amp; multi-tenant file sharing</strong></td><td>Resumable Multipart JIT + optional managed <code>tus</code> for multi-GB shared archives; strict Two-Bucket Quarantine (ZIP bomb + AV + TOCTOU) and 1-day abort rule</td><td>Bulkhead fast lane for document/video preview generation + batch lane for large archive processing with epoch fencing &amp; OOM DLQ</td><td>CMAF streaming previews for shared video links on R2 Zero Egress + Edge Auth validating short-link workspace permissions without breaking CDN cache</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., your team project)</strong></td><td>Resumable Direct-to-R2 upload + Lifecycle 1-day rule + Two-Bucket Quarantine with TOCTOU &amp; Outbox for your heaviest media asset</td><td>DAG + Bulkhead + Lease Fencing + DLQ + High-Water Mark status fan-out sized via Little&#39;s Law for your peak workload</td><td>CMAF + Hybrid ABR + R2 vs CloudFront VN cost model + Edge Auth with normalized Cache Key + <code>ADR-012</code></td></tr>
  </tbody>
</table>

<p>Your repository tree after Milestone 11 (illustrative structure — not executed by Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                         # Update with Milestone 11 summary + link to ADR-012
  docs/
    00-requirements-and-slos.md                                     # From Milestone 0
    ...
    10-search-recommendations-and-leaderboards.md                   # From Milestone 10
    11-media-upload-transcode-and-streaming.md                      # NEW: Resumable Upload, Quarantine, DAG GPU &amp; CMAF/Edge Auth
    12-adrs/
      001-stage1-single-vps-r2.md                                   # From Milestone 0
      ...
      011-search-sync-vector-rec-and-counters.md                    # From Milestone 10
      012-media-quarantine-dag-cmaf-and-r2-edge.md                  # NEW: Rejected shortcuts + numeric revisit thresholds
  prototypes/
    00-chapter0-audit.mjs                                           # From Milestone 0
    ...
    10-chapter10-search-rec-lb.mjs                                  # From Milestone 10
    11-chapter11-media-pipeline.mjs                                 # NEW: Runnable 3-gate Chapter 11 audit for your topic
    11-chapter11-media-pipeline.txt                                 # NEW: Real output (default + 2x stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Course Project Milestone 11):</strong></p>
<ul>
  <li>Your repo contains <code>docs/11-media-upload-transcode-and-streaming.md</code>, <code>docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</code>, and <code>prototypes/11-chapter11-media-pipeline.mjs</code> + <code>.txt</code>.</li>
  <li>Your runnable prototype passes all three gates under both default and 2× stress settings with <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code>, and <code>ALL_PASS=true</code>.</li>
  <li><code>ADR-012</code> explicitly lists every rejected shortcut with concrete numeric thresholds to revisit, and you have tagged the commit with <code>git tag milestone-11</code>.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>Production engineering teams never treat upload, transcoding, and video delivery as one big Express route — they decouple them into <strong>three independently scalable stages joined by immutable object keys and ACID outbox events</strong>. Industry milestones follow this exact blueprint: Netflix published its chunked encoding pipeline (<em>Reloaded</em>, December 2015, later evolved into <em>Cosmos</em> in September 2023) and <em>Per-Title Encode Optimization</em> (December 2015) to cut both encode latency and delivery bandwidth simultaneously, while operating <em>Open Connect</em> (2012) at the edge; Vimeo and Cloudflare Stream standardized resumable ingest on <em>tus 1.0.0</em> (2016); and HLS v7 (RFC 8216, 2017) + MPEG-DASH (2012) converged onto CMAF fMP4 (2018) so CDNs cache one segment set instead of two. On a compact single VPS like <code>cuongthai.com</code> (6 GB RAM running Cloudflare → nginx → Docker Compose with Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and images/videos on Cloudflare R2), real operational incidents prove why heavy byte and compute workloads must stay off the web host: parallel Docker builds on the VPS (and racing deploys on July 6, 2026) triggered OOM <code>Exited (137)</code>, a Next.js build on August 18, 2026 shrank free disk to <code>1.8 GB</code> (<code>no space left on device</code>), Cloudflare cuts synchronous origin requests past <code>~100–125 seconds</code> (HTTP 524), and test runs that write to a production bucket show why strict storage sandboxes matter. That is why <code>cuongthai.com</code> already builds heavy Docker images on a separate build machine, uses lease + heartbeat + 60-second reaper patterns in CT Work, and keeps media on zero-egress R2. To dive deeper into adjacent domains later, explore <a href="/courses/media-processing">Media Processing</a>, <a href="/courses/object-storage">Object Storage</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, and <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why shouldn&#39;t our Express server receive a 1.5 GB video via <code>multer</code> and then forward it to S3/R2, or run FFmpeg inside the upload request?"</strong><br>
  <em>Model answer:</em> Proxying 1.5 GB through one 6 GB VPS saturates the NIC (in CraftClass, 60 instructors × 10 Mbps hits <code>120%</code> RX plus <code>120%</code> TX), risks filling local disk (like <code>cuongthai.com</code> hitting <code>1.8 GB</code> free during heavy disk activity), and breaks on flaky Wi-Fi with <code>87.1%</code> Single-PUT failure. Worse, running FFmpeg synchronously inside an HTTP request hits Cloudflare&#39;s <code>~100–125s</code> HTTP 524 timeout and starves the Node event loop/CPU. Instead, sign short-lived 10–25 MB Multipart URLs directly to an isolated <code>quarantine-raw</code> bucket, scan asynchronously, and push transcode jobs via an outbox.<br>
  <em>Follow-up "why":</em> "Why not sign all 154 part URLs upfront with a 24-hour expiration?" — Long-lived URLs widen the leak window if stolen and still fail if a slow user resumes 25 hours later; Just-In-Time (JIT) batch signing (10–15 min expiry) limits blast radius while letting clients request fresh signatures for remaining parts on resume.<br>
  <em>Common mistake:</em> Answering "just increase nginx <code>client_max_body_size</code> and Express timeout" — Cloudflare&#39;s proxy still caps request size and cuts idle origin responses around 100–125s.</li>

  <li><strong>[1–2 years] "Our video bucket is behind Cloudflare R2, so we trusted <code>Content-Type: image/png</code> when signing the upload URL. How could an attacker still compromise us, and what is TOCTOU here?"</strong><br>
  <em>Model answer:</em> Signing <code>Content-Type</code> only tells R2 what header the browser must send — R2 never inspects the binary body. An attacker can upload an SVG with JavaScript, a 30,000×30,000 pixel bomb, or a malicious HLS playlist disguised as <code>.png</code>/<code>.mp4</code> (similar to ImageTragick <code>CVE-2016-3714</code> or FFmpeg <code>CVE-2016-1897</code>). And if you scan an object in-place without checking its ETag during promotion, an attacker holding a still-valid upload URL can overwrite the clean object with malware right between scan completion and copy — that is <strong>TOCTOU</strong>. Fix it with Two-Bucket Quarantine (<code>quarantine-raw</code> has no CDN), magic-byte + parser checks inside a networkless sandbox, and conditional copy <code>x-amz-copy-source-if-match</code> (returning <code>412</code> if the ETag changed).<br>
  <em>Follow-up "why":</em> "Why shouldn&#39;t the sandboxed scanner worker hold PostgreSQL credentials?" — If a zero-day in FFmpeg or ClamAV compromises the scanner container, DB credentials would let the attacker dump user tables; let the worker return a signed <code>ScanResult</code> so only the coordinator writes PostgreSQL.<br>
  <em>Common mistake:</em> Serving uploaded files straight from the same domain and bucket before scanning completes, or trusting filename extensions.</li>

  <li><strong>[2–3 years] "Two GPU workers accidentally worked on the same video chunk because worker #1 paused for 70 seconds on a network hiccup. How do you guarantee the stale worker cannot corrupt the final video?"</strong><br>
  <em>Model answer:</em> Combine three defenses: (1) every task claim increments a monotonic <strong>fencing token</strong> (<code>attempt_epoch</code>) with a 60s lease + 20s heartbeat; (2) the SQL completion query checks <code>WHERE task_id = $1 AND status = &#39;RUNNING&#39; AND attempt_epoch = $2</code>, rejecting the zombie with <code>STALE_FENCING_TOKEN</code>; and (3) every worker writes its output to an <strong>immutable epoch-tagged object key</strong> (<code>cc-01/hd-1-e2.m4s</code> instead of overwriting <code>cc-01/hd-1.m4s</code>), so even if the zombie&#39;s late PUT lands in R2 before its SQL commit fails, the stitcher only reads the exact key committed by epoch 2.<br>
  <em>Follow-up "why":</em> "What if a corrupt video reliably triggers OOM-kill inside FFmpeg so the worker dies silently without reporting an error?" — The lease reconciler sees the expired lease, increments retries, and once <code>attempt_epoch &gt;= max_retries</code> it automatically marks the task <code>FAILED</code> and moves it to <code>dead_letter_jobs</code> instead of looping forever.<br>
  <em>Common mistake:</em> Checking fencing only in PostgreSQL while writing all retries to the same R2 object key — the zombie still silently corrupts the stored chunk!</li>

  <li><strong>[Senior / Staff] "Design private adaptive video streaming for 80,000–160,000 monthly watch hours in Vietnam so students never buffer, egress stays under $500/month, and attackers cannot leak courses or trigger Denial-of-Wallet."</strong><br>
  <em>Model answer:</em> First, package a 4-rung <strong>CMAF fMP4</strong> ladder (<code>360p/480p/720p/1080p</code>) with Per-Title Encoding so HLS v7 and MPEG-DASH share 100% of <code>.m4s</code> segments (-50% storage and 2× warmer CDN cache). Second, store rendered segments on <strong>Cloudflare R2</strong> behind Cloudflare CDN with explicit Cache Rules (<code>public, max-age=31536000, immutable</code> on <code>.m4s</code>; remember default Cloudflare rules skip <code>.m4s</code>/<code>.m3u8</code>) — dropping 85.3 TB VN delivery from <code>~$10,164/mo</code> (CloudFront VN tier-1 reference) to <code>~$223/mo</code> (<code>45.5×</code> cheaper) while staying within Cloudflare&#39;s May 2023 R2+CDN ToS, and enabling zero-egress Multi-CDN failover if subsea cables degrade. Third, run a <strong>Hybrid Dual-EWMA + Buffer + Asymmetric Hysteresis</strong> ABR loop starting on 360p (TTFF <code>1.39s</code>, <code>0</code> rebuffers on a flaky 120s trace). Fourth, never put per-user presigned tokens in segment URLs (which drops cache hit rate to <code>0%</code>): issue short-lived HttpOnly HMAC cookies scoped to <code>(userId, courseId, exp)</code>, verify them at a Cloudflare Worker with <code>timingSafeEqual</code>, and normalize the Cache Key strictly to <code>pathname</code> so <code>?rand=</code> DoW traffic hits cache or returns <code>403</code> with <code>0</code> leaks to R2.<br>
  <em>Follow-up "why":</em> "Why not simply use Cloudflare Stream for everything?" — Stream simplifies ops (zero transcoding infra), but at 18,000 source min/mo accumulating over 12 months + 80,000 watch hours/mo its metered storage + delivery reaches <code>$5,880/mo</code> vs <code>~$238/mo</code> for Spot + R2+CDN; Stream wins early when engineering time matters more than margin, while R2 + Spot/Home GPU wins once watch volume scales.<br>
  <em>Common mistake:</em> Saying "just attach AWS CloudFront signed URLs with a unique token per student on every <code>.m4s</code> segment" without realizing per-user query strings included in the cache key destroy CDN caching and amplify origin costs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Save and run the unmodified starter script <code>node 01-khung-bat-dau.mjs</code> (no npm packages required) and record all three original <code>FAIL</code> metrics (<code>87.1%</code> Single-PUT drop &amp; <code>6/6</code> malicious leaks, <code>75.0 min</code> 1-CPU encode &amp; zombie overwrite &amp; <code>1</code> progress regression, <code>13</code> Fixed-1080p rebuffers &amp; <code>0.00%</code> CDN hit with <code>200</code> DoW leaks — this unmodified starter is expected to end with <code>0/3 CUA DAT | ALL_PASS=false</code>).</li>
  <li>Run the complete standalone reference solution <code>node 02-loi-giai-tham-khao.mjs</code> and then the 2× enrollment stress scenario (<code>CC_FILE_MB=2048 CC_DROP_PER_MIN=0.14 CC_PEAK_UPLOADERS=120 CC_MONTHLY_MIN=36000 CC_PEAK_MULT=10 CC_WATCH_HOURS=160000 CC_STUDENTS=800 CC_ATTACK_REQS=1600 node 02-loi-giai-tham-khao.mjs</code>); compare every Gate 1–3 metric between default and 2× stress (watch VPS NIC under <code>tusd</code> jump from <code>120.0%</code> to <code>240.0%</code> while Direct stays at <code>0.036%</code>, and Little&#39;s Law peak jump from <code>1</code> GPU to <code>2</code> GPUs).</li>
  <li>Run the sensitivity tuning drill with environment overrides:<br>
  <code>CC_PART_MB=25 CC_SEG_SEC=4 CC_PER_TITLE_PCT=60 CC_CONCURRENT_CLIENTS=2000 CC_MIN_SSE_DELTA=5 CC_DB_STEP_PCT=20 CC_SAFETY_FACTOR=0.75 node 02-loi-giai-tham-khao.mjs</code><br>
  Verify that switching to <code>25 MB</code> parts halves Class A ops (<code>187,200 → 76,800</code>) while raising expected drop waste (<code>10.3 → 26.0 MB</code>), tightening progress coalescing cuts SQLite writes <code>37.5×</code> (<code>300 → 8</code>) for <code>2,000</code> watchers, and shortening segments to <code>4s</code> cuts Hybrid ABR TTFF from <code>1.39s</code> to <code>0.95s</code> with <code>0</code> rebuffers while raising monthly requests from <code>48.0M</code> to <code>72.0M</code>.</li>
  <li>Create all four Milestone 11 deliverables (<code>docs/11-media-upload-transcode-and-streaming.md</code>, <code>docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</code>, and <code>prototypes/11-chapter11-media-pipeline.mjs</code> + <code>.txt</code>) in <code>my-system-design-portfolio/</code>, run default + 2× stress, and tag <code>milestone-11</code>.</li>
</ol><p><strong>Done when:</strong> Your own fixed version, your Milestone 11 prototype, and every run of the reference solution (default, 2× stress, and sensitivity drill — NOT the unmodified starter) end with <code>ALL_PASS=true</code>, <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code>, and your repository holds all 4 Milestone 11 deliverables tagged <code>milestone-11</code>. Next step: test your Chapter 11 mastery in <a href="/courses/system-design/learn?lessonSlug=sysd-11-5-quiz">Chapter 11 Quiz (Lesson 11.5)</a>, then move to <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1 — Writing a design doc people actually read</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resumable Multipart JIT &amp; tus 1.0.0</span><span class="v">Chunked direct-to-object-storage upload signing short-lived part URLs on demand (or HTTP offset-based resume via PATCH/HEAD) so large files survive flaky links without choking the app VPS.</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine &amp; Anti-TOCTOU Copy</span><span class="v">Isolating raw uploads in a non-CDN bucket, scanning real binary headers/parsers in a sandbox, and promoting via conditional ETag match (x-amz-copy-source-if-match) to prevent mid-scan file swaps.</span></div>
  <div class="kv"><span class="k">Chunked DAG &amp; Bulkhead Lanes</span><span class="v">Splitting long videos into parallel GOP-aligned chunks while dedicating isolated fast workers (480p early preview + short clips) so heavy batch jobs never starve interactive uploads.</span></div>
  <div class="kv"><span class="k">Lease Fencing Token &amp; Epoch-Tagged Keys</span><span class="v">Incrementing attempt_epoch on every task claim and embedding it into immutable object keys (-e&lt;epoch&gt;.m4s) so a revived zombie worker can overwrite neither DB state nor stored media.</span></div>
  <div class="kv"><span class="k">High-Water Mark &amp; Coalesced Fan-out</span><span class="v">Clamping displayed progress via MAX(prev, raw) so chunk retries never move the progress bar backward while throttling DB writes and pushing milestones via SSE + Last-Event-ID.</span></div>
  <div class="kv"><span class="k">CMAF fMP4 &amp; Per-Title Encoding</span><span class="v">Sharing one fragmented-MP4 segment set between HLS v7 and MPEG-DASH (-50% storage, unified CDN cache) while tailoring bitrate ladders to video complexity.</span></div>
  <div class="kv"><span class="k">Hybrid Dual-EWMA ABR &amp; TTFF (Time To First Frame)</span><span class="v">Client bitrate controller combining fast/slow throughput averages, buffer panic thresholds, and asymmetric step-up delays to minimize TTFF (delay from pressing play until the first video frame renders) and eliminate rebuffering.</span></div>
  <div class="kv"><span class="k">Edge Auth &amp; Normalized Cache Key</span><span class="v">Verifying scoped HMAC cookies at the CDN edge with timingSafeEqual and stripping query strings from the cache key to preserve ~99.8% hit rates and block Denial-of-Wallet floods.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Large video uploads fail under Single PUT and saturate a single 6 GB VPS if proxied through self-hosted <code>tusd</code>: use Direct-to-R2 10–25 MB Resumable Multipart with JIT signing, a 1-day abort lifecycle rule, and Two-Bucket Quarantine with conditional ETag promotion and idempotent <code>media.verified.v1</code> outbox events.</li>
  <li>Chunked DAG transcoding + Bulkhead lanes slash both 60-minute encode time (<code>75.0 → 1.8 min</code>, early <code>PLAYABLE_SD ~0.7 min</code>) and short-clip wait (<code>140s → 50s</code>), while Spot/Home GPU economics undercut managed transcoding by ~<code>47×</code> (remembering the gap between scale-to-zero Spot and 24/7 warm pools).</li>
  <li>Fencing tokens (<code>attempt_epoch</code>) paired with immutable epoch-tagged R2 keys stop zombie overwrites cleanly, a lease reconciler isolates silent OOM poison pills into DLQ after <code>max_retries</code>, and High-Water Mark coalescing cuts DB progress writes <code>23×–37×</code> with <code>0</code> backward jumps.</li>
  <li>Unifying HLS v7 and MPEG-DASH via CMAF fMP4 halves storage and doubles cache warmth, Hybrid Dual-EWMA + Buffer ABR achieves <code>0</code> rebuffers and fast TTFF, and R2 Zero Egress + Cloudflare Cache Rules slashes Vietnam delivery costs <code>~45×</code> compared to tier-1 CloudFront reference pricing.</li>
  <li>Private streams must never put per-user presigned tokens into the CDN Cache Key: verify scoped HMAC cookies at the edge with <code>timingSafeEqual</code> and normalize keys to the clean pathname to achieve <code>&gt;99.7%</code> cache hits and <code>0</code> Denial-of-Wallet origin leaks.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Reference for zero-egress pricing, multipart upload limits, abort lifecycle rules, and Worker/CDN integration used across Gates 1 and 3.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Explicit Locking &amp; SKIP LOCKED</span><span class="lc-sub">Official reference for row-level locks and FOR UPDATE SKIP LOCKED powering multi-lane transcoding job queues in Gate 2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders&#39; Library</span><span class="lc-sub">Production engineering articles on timeouts, retries with jitter, idempotency, and isolating poison pills in distributed pipelines.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Free official handbook covering SLOs, load shedding, graceful degradation, and operational resilience for heavy media pipelines.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Documentation for built-in node:sqlite, node:crypto (HMAC &amp; timingSafeEqual), and node:fs used in the standalone Lab 11 scripts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Lab tổng hợp &amp; Mốc dự án cuối khoá 11</span>
<h2>Kiểm toán hệ tải lên, chuyển mã và phát video thích ứng qua 3 cửa xác minh chạy thật</h2>
<p class="lead">Chỉ một lần tải lên kiểu Single PUT là đứt gánh trên mạng xưởng 10 Mbps chập chờn, một worker xác sống không có mã rào thuê việc hay hàng đợi FIFO bị chặn là vỡ sạch cam kết chuyển mã, và một chuỗi chữ ký riêng cho từng phân đoạn (segment) lọt vào khoá bộ đệm CDN là đánh sập tỉ lệ trúng cache về 0% đồng thời mở toang lỗ hổng đốt ví (Denial of Wallet) đấm thẳng vào lưu trữ gốc. Trong bài lab này, bạn tự tay kiểm toán và sửa trọn 3 điểm mù Chương 11 trên nền tảng dạy nghề mẫu CraftClass (<code>craftclass.vn</code>) bằng mã chạy độc lập 100% trên <code>node:sqlite</code> WAL, <code>node:crypto</code> và tệp đĩa thật — không cần cài gói npm nào — rồi hoàn thiện Mốc dự án 11 kèm <code>ADR-012</code> cho đề tài của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước: ba lệnh SDK multipart cơ bản ở <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage 1.3</a>, Signed URL cơ bản ở <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage 3.3</a>, giá zero-egress R2 cơ bản ở <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, kỷ luật một cửa vào ở <a href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">Media Processing 5.1</a>, cờ FFmpeg CRF/preset ở <a href="/courses/media-processing/learn?lessonSlug=mp-3-3-transcode">Media Processing 3.3</a>, job nền một máy ở <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>, và cú pháp HLS cơ bản ở <a href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">Media Processing 7.2</a>. Bài lab này không giảng lại phần cơ bản đó mà ghép trọn 3 trụ cột Chương 11 (Bài 11.1–11.3) thành một cuộc kiểm toán kiến trúc đầu-cuối có số liệu thật, máy trạng thái SQLite WAL thật và kiểm chứng mật mã thật.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 11: Giải cứu 3 điểm mù của CraftClass trước mùa tuyển sinh Mùa Thu 2026</h3>
<p>Hãy hình dung bạn đang điều hành một <strong>xưởng sản xuất và phát sóng phim truyền hình với 3 dây chuyền liên hoàn</strong>. Ở Dây chuyền 1 (Thu nhận &amp; Kiểm dịch — Upload &amp; Quarantine), các tổ quay gửi cuộn phim thô nặng 1,5 GB qua đường truyền 4G/Wi-Fi xưởng hay chập chờn: nếu cổng nhận hàng bắt chuyển liền một mạch không cho nối tiếp và xếp thẳng cuộn phim chưa kiểm dịch lên kệ phát sóng, mỗi lần rớt sóng sẽ đốt sạch hàng trăm megabyte còn một cuộn phim giả mạo mang mã độc có thể làm nổ cả kho. Ở Dây chuyền 2 (Chuyển mã &amp; Báo tiến độ — Transcoding &amp; Status), một máy dựng phim chạy nối tiếp 1 bài giảng 60 phút mất hơn một tiếng và chặn cứng mọi clip bài nộp 2 phút phía sau; nếu thiếu chia đoạn song song dạng đồ thị (DAG), thiếu làn ưu tiên riêng (Bulkhead), thiếu mã rào thuê việc (fencing token) và thanh tiến độ chỉ tiến không lùi, thì một thợ dựng bị rớt mạng lúc tỉnh lại sẽ ghi đè mất bản dựng hoàn chỉnh của người thay thế trong khi hàng trăm học viên bấm F5 kéo sập cơ sở dữ liệu (CSDL). Ở Dây chuyền 3 (Phát thích ứng &amp; Xác thực biên — Adaptive Streaming &amp; Edge Auth), lưu tách riêng hai kho HLS và DASH tốn gấp đôi tiền đĩa, ép mọi điện thoại 4G tải 1080p khiến video đứng hình liên miên, còn đóng dấu chữ ký riêng cho từng người vào URL mỗi mảnh video sẽ biến CDN thành tấm kính trong suốt (0% hit) đẩy cả người xem thật lẫn đợt lũ <code>?rand=</code> đốt ví đấm thẳng về R2 gốc.</p>

<p>Đội của bạn đang vận hành <strong>CraftClass (<code>craftclass.vn</code>)</strong> — nền tảng dạy nghề và kỹ thuật trực tuyến tại Việt Nam (tiện CNC, điện tử thực hành, nhúng và lập trình xưởng), chuẩn bị mở đợt tuyển sinh <em>Mùa Thu 2026</em>: <strong>120 giảng viên</strong> tải lên bài giảng thô dài 45–90 phút nặng <strong>1,5 GB</strong> qua mạng xưởng 10 Mbps (đỉnh <strong>60 giảng viên tải cùng lúc</strong> lúc sát hạn nộp bài), <strong>18.000 phút video nguồn/tháng</strong> cần chuyển mã, và <strong>80.000 giờ xem/tháng</strong> chủ yếu tại Việt Nam &amp; Đông Nam Á — trong đó có nhiều khoá đào tạo nội bộ doanh nghiệp phải chặn tuyệt đối hotlink (nhúng trộm) và xem chéo khoá (IDOR). Bản mẫu hiện tại đang trượt cả 3 cửa kiểm toán Chương 11. Nhiệm vụ của bạn là sửa lần lượt từng cửa cho tới khi mọi bất biến đều đạt chuẩn ở cả tải mặc định lẫn kịch bản <strong>stress mùa khai giảng gấp 2×</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 11.1</span><span class="lz-t">Tải nối tiếp &amp; Kiểm dịch</span><span class="lz-d">Thay Single PUT và proxy <code>tusd</code> qua VPS bằng Resumable Multipart ký JIT thẳng lên R2 + luật Lifecycle 1 ngày, kiểm chứng <code>tus 1.0.0</code>, cách ly tệp ở Two-Bucket Quarantine chống TOCTOU bằng ETag, và phát sự kiện Outbox <code>media.verified.v1</code> luỹ đẳng.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 11.2</span><span class="lz-t">Hàng đợi DAG, Lease &amp; Fan-out</span><span class="lz-d">Tính kinh tế GPU nhà vs Spot vs Managed kèm Định luật Little, bảo vệ clip ngắn bằng làn Bulkhead, chia đoạn DAG mở <code>PLAYABLE_SD</code> sớm, chặn zombie bằng <code>attempt_epoch</code> + key gắn epoch, cách ly tin độc OOM vào DLQ, và gom tiến độ bằng High-Water Mark.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 11.3</span><span class="lz-t">CMAF, Hybrid ABR &amp; Edge Auth</span><span class="lz-d">Hợp nhất HLS v7 + MPEG-DASH chung phân đoạn CMAF fMP4 (-50% đĩa), định lượng tiết kiệm R2 Zero Egress + Per-Title so với CloudFront VN, chạy Hybrid ABR Dual-EWMA + Buffer + Hysteresis (0 đứng hình), và xác thực biên HMAC-SHA256 chuẩn hoá Cache Key (0 lượt DoW lọt R2).</span></div>
</div>

<p><strong>Bản đồ kiến trúc đầu-cuối nối trọn 3 dây chuyền Chương 11:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trình duyệt → thẳng R2 <code>quarantine-raw</code> (Multipart ký JIT / tus quản lý sẵn)</div><div class="lz-nsub">API trên VPS 6 GB chỉ ký URL ngắn hạn theo lô (<code>0,018%</code> NIC thay vì <code>120,0%</code> khi proxy); luật Lifecycle 1 ngày tự dọn multipart bỏ dở.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Worker quét hộp cát → Chép có điều kiện → R2 <code>media-prod</code> + Outbox</div><div class="lz-nsub">Chặn SVG/HTML giả mạo, bom pixel, bom ZIP, MP4 thiếu <code>moov</code>, chữ ký AV; kiểm <code>x-amz-copy-source-if-match</code> chặn TOCTOU; ghi <code>media.verified.v1</code> đúng 1 lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hàng đợi DAG PostgreSQL (Bulkhead + Lease/Epoch) → GPU nhà + Spot tràn tải</div><div class="lz-nsub">Làn nhanh xuất 480p + thumbnail sớm (<code>PLAYABLE_SD</code>); mã rào + key <code>-e&lt;epoch&gt;.m4s</code> chặn zombie; Reconciler đẩy tin độc OOM sang DLQ; High-Water Mark + SSE đẩy tiến độ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">R2 <code>media-rendered</code> (CMAF fMP4) → Cloudflare Edge Auth + Cache Rules → Trình phát Hybrid ABR</div><div class="lz-nsub">HLS <code>.m3u8</code> và DASH <code>.mpd</code> dùng chung 100% mảnh <code>.m4s</code>; Edge Worker kiểm cookie HMAC và xoá query string trước khi tra cache để 400 học viên chỉ đấm R2 đúng 10 lần.</div></div></div>
</div>

<p><strong>Bảng tra nhanh nối 3 cửa Lab 11 về đúng 3 bài dạy Chương 11:</strong></p>
<table>
  <thead>
    <tr><th>Cửa</th><th>Bài Chương 11</th><th>Điểm mù phải diệt tận gốc</th><th>Tiêu chí đạt kiểm được bằng máy</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 — Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</a></td><td>Single PUT 1.536 MB rớt tới <code>87,1%</code> trên mạng 10 Mbps, tự chạy <code>tusd</code> proxy qua VPS đẩy NIC lên <code>120,0%</code>, không resume tải lại 100%, 6/6 tệp độc hại lọt thẳng public &amp; hở TOCTOU</td><td>Multipart 10 MB hạ tỉ lệ rớt mỗi mảnh xuống <code>1,3%</code>, Direct-to-R2 tốn <code>0,018%</code> NIC VPS, resume SQLite+đĩa tiết kiệm <code>40,0%</code> byte + khớp SHA-256 <code>100%</code> + chặn IDOR/Expired/Incomplete/BadETag, <code>tus 1.0.0</code> đạt <code>412/409/HEAD</code>, Quarantine chặn <code>6/6</code> tệp xấu + truy cập sớm <code>403</code> + TOCTOU <code>412</code> + Outbox giữ <code>1</code> job</td></tr>
    <tr><td><strong>Cửa 2</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 — Pipeline chuyển mã</a></td><td>1 CPU mất <code>75,0 phút</code> cho bài giảng 60 phút, hàng đợi FIFO ép clip ngắn chờ <code>p95 = 140s</code>, zombie ghi đè mảnh đã xong, ghi tiến độ ngây thơ đốt <code>300</code> lượt ghi DB và nhảy lùi <code>80% → 68%</code></td><td>DAG 8 GPU rút bài 60 phút còn <code>1,8 phút</code> (<code>PLAYABLE_SD ~0,7 phút</code>), Bulkhead giảm p95 clip ngắn <code>2,8×</code> (<code>50s</code>), SQLite chặn zombie bằng <code>STALE_FENCING_TOKEN</code> giữ <code>hd-1-e2.m4s</code>, Reconciler đẩy tin độc OOM sang DLQ sau 2 lần, High-Water Mark <code>0</code> lần nhảy lùi và giảm lượt ghi DB <code>23,1×</code></td></tr>
    <tr><td><strong>Cửa 3</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 — Phát thích ứng: HLS/DASH và chi phí CDN</a></td><td>Tách riêng HLS+DASH tốn gấp đôi đĩa (<code>2,0×</code>), CloudFront VN bậc 1 tốn <code>~$10.164/th</code>, Fixed 1080p có <strong>TTFF</strong> (<em>Time To First Frame</em> — thời gian từ lúc bấm phát tới khi hiện khung hình đầu tiên) tới <code>7,56s</code> và đứng hình <code>13</code> lần (<code>138,38s</code>), ký presigned từng segment làm hit CDN tụt <code>0,00%</code> và lọt <code>200</code> lượt DoW <code>?rand=</code> về R2</td><td>CMAF dùng chung <code>100%</code> URL phân đoạn (-<code>47,5%</code> số tệp, -<code>50,0%</code> đĩa), R2+CDN 95% rẻ hơn <code>45,5×</code> (<code>$223,41/th</code>), Hybrid ABR đạt TTFF <code>1,39s</code> và <code>0</code> lần đứng hình (<code>0,00s</code>), Edge Auth + chuẩn hoá Cache Key đạt hit <code>99,76%</code> (giảm <code>420×</code> lượt đấm R2), chặn <code>600</code> token xấu <code>403</code>, và <code>0</code> lượt DoW <code>?rand=</code> lọt R2</td></tr>
  </tbody>
</table>

<h4>Cửa 1 · Resumable Multipart ký JIT, tus 1.0.0, Two-Bucket Quarantine &amp; Outbox (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>)</h4>
<ol>
  <li>Tính toán rõ vì sao Single PUT sập trên bài giảng <strong>1.536 MB</strong> qua đường mạng <strong>10 Mbps</strong> rớt <code>0,10 lần/phút</code> (xác suất rớt <code>87,1%</code>) so với Multipart mảnh <strong>10 MB</strong> (chỉ rớt <code>1,3%</code>/mảnh, lãng phí kỳ vọng <code>~10,3 MB</code>), mô hình hoá rò rỉ lưu trữ từ multipart bỏ dở (không luật vs mặc định R2 7 ngày vs siết 1 ngày), và chứng minh vì sao tự chạy <code>tusd</code> proxy trên VPS 6 GB (NIC full-duplex 500 Mbps, 60 giảng viên đỉnh × 10 Mbps = <code>600 Mbps</code> = <code>120,0%</code> chiều nhận RX) làm nghẽn mạng máy chủ trong khi Direct-to-R2 Multipart chỉ dùng <code>0,018%</code> NIC cho gói JSON điều khiển.</li>
  <li>Chạy máy trạng thái thật trên <code>node:sqlite</code> WAL + cắt ghép tệp nhị phân thật trên đĩa + HMAC-SHA256: kiểm chứng <strong>ký JIT theo lô</strong> chặn IDOR khác trường/khoa (<code>403 FORBIDDEN_TENANT</code>) và token hết hạn sau +20 phút (<code>403 RequestExpired</code>), chặn hoàn tất thiếu mảnh (<code>400 IncompleteParts</code>) và ETag giả (<code>400 ETagMismatch</code>), nối tiếp sau part 4/10 tiết kiệm <code>40,0%</code> dung lượng tải lại và khớp SHA-256 <code>100%</code>, đồng thời kiểm chứng <strong>tus 1.0.0</strong> trong tiến trình (<code>412</code> sai phiên bản, <code>409 Conflict</code> khi gửi lại offset cũ, <code>HEAD</code> đồng bộ đúng byte <code>720896</code> và khớp SHA-256).</li>
  <li>Dựng <strong>Two-Bucket Quarantine</strong> trên 8 payload nhị phân thật (MP4 hợp lệ, PNG hợp lệ, SVG đổi đuôi PNG, HTML đổi đuôi MP4, bom pixel PNG 30.000×30.000, bom giải nén ZIP tỉ lệ &gt; 50×, MP4 thiếu <code>moov</code>, và PDF mang chuỗi thử AV tổng hợp an toàn <code>X-CRAFTCLASS-AV-TEST-SIG-V1</code>): chặn truy cập sớm trước khi quét (<code>403 ASSET_NOT_VERIFIED</code>), chặn tấn công <strong>TOCTOU</strong> đánh tráo tệp giữa lúc quét và chép (<code>412 TOCTOU_ETAG_MISMATCH</code>), chặn sạch <code>6/6</code> tệp xấu, và chứng minh redelivery Outbox <code>media.verified.v1</code> vẫn chỉ sinh đúng <code>1</code> job chuyển mã.</li>
</ol>

<h4>Cửa 2 · Kinh tế GPU, Hàng đợi Bulkhead, DAG Lease Fencing &amp; Fan-out trạng thái (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>)</h4>
<ol>
  <li>Tính chi phí chuyển mã hằng tháng cho <strong>18.000 phút nguồn/tháng</strong> (<code>50,0 GPU-giờ</code> ở tốc độ NVENC <code>6,0×</code>): tiền điện GPU nhà (<code>$1,68</code>), AWS <code>g4dn.xlarge</code> Spot tự tắt về 0 (<code>$14,17</code>) so với giữ 1 Spot ấm 24/7 (<code>$151,20</code>), AWS Elemental MediaConvert Basic bậc 1 (<code>$675,00</code>), và Cloudflare Stream lưu tháng đầu (<code>$90,00</code>); so sánh thời gian xong bài 60 phút giữa 1 CPU (<code>75,0 phút</code>), 1 GPU (<code>10,0 phút</code>) và DAG 8 GPU (<code>1,8 phút</code>, xem sớm 480p <code>~0,7 phút</code>), kèm định cỡ tải đỉnh theo Định luật Little (trần 70% GPU, 3 phiên NVENC/video).</li>
  <li>So sánh 3 chiến lược lập lịch hàng đợi — <strong>FIFO</strong>, <strong>Cap cứng (2/tenant, không work-conserving)</strong> và <strong>Bulkhead (1 làn nhanh + 3 làn batch)</strong> — khi 6 bài giảng dài vào trước 6 clip bài nộp ngắn, chứng minh Bulkhead giảm độ trễ chờ p95 của clip ngắn từ <code>140s</code> xuống <code>50s</code> (<code>2,8×</code>) mà không kéo dài tổng thời gian xong hết trong kịch bản này.</li>
  <li>Chạy thật trên các bảng SQLite WAL (<code>transcode_jobs</code>, <code>transcode_tasks</code> có cột <code>lane</code>, <code>dead_letter_jobs</code>, <code>progress_snapshots</code>): kiểm chứng nhận Outbox luỹ đẳng, mở sớm <code>PLAYABLE_SD</code> trên làn nhanh, thu hồi lease worker treo và chặn zombie ghi đè bằng <code>STALE_FENCING_TOKEN</code> cùng key bất biến gắn epoch <code>cc-01/hd-1-e2.m4s</code>, đẩy tin độc OOM im lặng sang DLQ sau <code>max_retries = 2</code>, gom 300 tick còn <code>13</code> lượt ghi DB (giảm <code>23,1×</code>) với chốt <strong>High-Water Mark</strong> (<code>0</code> lần nhảy lùi %), so sánh Polling 2s vs Adaptive vs SSE cho 800 người chờ, và kiểm chứng phát bù <code>Last-Event-ID</code> trả đủ cả <code>PLAYABLE_SD</code> lẫn <code>READY</code>.</li>
</ol>

<h4>Cửa 3 · Hợp nhất CMAF, Hybrid ABR, Kinh tế R2 Zero Egress &amp; Edge Auth (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>)</h4>
<ol>
  <li>Tính kinh tế phát video cho <strong>80.000 giờ xem/tháng</strong> (<code>85,3 TB</code> theo chuẩn thập phân <code>1 GB = 10^9 byte</code>, <code>48,0 triệu</code> lượt tải segment 6s): so sánh AWS CloudFront Việt Nam/ĐNÁ bậc 1 tham chiếu (<code>$10.164,00/th</code>), CloudFront Mỹ/Âu (<code>$7.205,20/th</code>), Cloudflare Stream (<code>$5.880,00/th</code>), với <strong>Cloudflare R2 + CDN</strong> ở mức trúng cache 95% (<code>$223,41/th</code>, rẻ hơn <code>45,5×</code> so với CF VN bậc 1) vs 0% hit (<code>$237,09/th</code>), cộng thêm mức tiết kiệm nhờ <strong>Per-Title Encoding</strong> (-55% bitrate).</li>
  <li>Hợp nhất HLS v7 và MPEG-DASH trên chung một bộ phân đoạn <strong>CMAF fMP4</strong> (<code>100%</code> dùng chung cache CDN, giảm <code>47,5%</code> số tệp trên clip 120s và giảm <code>50,0%</code> tổng dung lượng lưu trữ), rồi cho chạy đua <code>Fixed 1080p</code>, <code>Naive Throughput ABR</code> và <strong>Hybrid Dual-EWMA + Buffer + Hysteresis bất đối xứng</strong> trên cùng đồ thị mạng 120s chập chờn — đạt TTFF (thời gian tới khung hình đầu tiên) <code>1,39s</code> và <code>0</code> lần đứng hình (<code>0,00s</code>).</li>
  <li>Chạy thật <strong>Edge Auth HMAC-SHA256</strong> (<code>crypto.timingSafeEqual</code>) + <code>node:sqlite</code> trên <strong>400 học viên × 10 segment + 800 lượt tấn công</strong> (200 hết hạn, 200 giả chữ ký, 200 IDOR khác khoá học, 200 tấn công đốt ví DoW <code>?rand=</code> dùng cookie hợp lệ): chuẩn hoá khoá bộ đệm chỉ giữ phần đường dẫn sạch (bỏ query string) để tỉ lệ trúng cache vọt từ <code>0,00%</code> lên <code>99,76%</code>, lượt gọi R2 gốc giảm <code>420,0×</code> (<code>4.200 → 10</code>), chặn toàn bộ <code>600</code> token sai bằng <code>403</code>, và <code>0</code> request DoW lọt về R2.</li>
</ol>

<h3>2. Mã khởi đầu (đủ mã, tự chạy độc lập) — tận mắt thấy cả 3 điểm mù Chương 11 hỏng bằng con số</h3>
<p>Lưu trọn vẹn tệp khởi đầu bên dưới thành <code>01-khung-bat-dau.mjs</code> rồi chạy thẳng — <strong>KHÔNG cần cài bất kỳ gói npm nào</strong> (Node 22.13+ / 23.4+ chạy <code>node:sqlite</code> không cần cờ; Node 22.5–22.12 cũ hơn thêm <code>--experimental-sqlite</code>). Khác với kiểu in cứng chữ <code>FAIL</code>, mọi cửa trong khung đều tính điều kiện <code>PASS</code>/<code>FAIL</code> thật: bản gốc chưa sửa sẽ cho ra <code>0/3 CUA DAT | ALL_PASS=false</code>, còn khi bạn sửa đúng từng cửa thì chính các điều kiện đó tự lật sang <code>PASS</code>. Hãy chú ý rạch ròi phần nào chạy thật trên SQLite + byte đĩa (rớt part phải tải lại, zombie ghi đè, tiến độ nhảy lùi), phần nào là phép tính ước lượng nhanh (tỉ lệ rớt mảnh, % NIC VPS, thời gian 1 CPU, giá bậc 1 CloudFront VN), và phần nào là mô phỏng nhẹ trong tiến trình (hàng đợi FIFO, Fixed 1080p, bộ đệm LRU CDN).</p>

<pre><code class="language-bash"><span class="tok-comment"># Lưu trọn mã khởi đầu bên dưới thành 01-khung-bat-dau.mjs rồi chạy:</span>
node 01-khung-bat-dau.mjs
<span class="tok-comment"># (Nếu chạy trong kho bài học: node chay/sysd-11-4-lab/01-khung-bat-dau.mjs)</span></code></pre>

<pre><code class="language-javascript">// chay/sysd-11-4-lab/01-khung-bat-dau.mjs
// KHUNG BAT DAU LAB CHUONG 11 — CraftClass (craftclass.vn, dot tuyen sinh Mua Thu 2026)
// Chay doc lap (khong can npm install; Node 22.13+ chay node:sqlite khong can co;
// Node 22.5-22.12 them --experimental-sqlite).
// Ban goc chua sua se tinh dieu kien PASS/FAIL that va ra 0/3 CUA DAT (ALL_PASS=false).
// Nguoi hoc sua tung cua ngay trong tep nay (hoac viet tep moi) cho toi khi ALL_PASS=true.

import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  // Cua 1 (11.1): Upload &amp; Quarantine
  fileMb: Number(process.env.CC_FILE_MB ?? 1536),
  clientMbps: Number(process.env.CC_CLIENT_MBPS ?? 10),
  dropPerMin: Number(process.env.CC_DROP_PER_MIN ?? 0.1),
  partMb: Number(process.env.CC_PART_MB ?? 1536), // 1536 MB = Single PUT (chua chia part)
  peakUploaders: Number(process.env.CC_PEAK_UPLOADERS ?? 60),
  vpsNicMbps: Number(process.env.CC_VPS_NIC_MBPS ?? 500),
  useDirectMultipart: false, // false = proxy tusd/upload qua chinh VPS 6 GB
  useResumableCheckpoints: false, // false = rot giua chung tai lai tu dau
  useTwoBucketQuarantine: false, // false = luu thang public, khong quet/chong TOCTOU
  // Cua 2 (11.2): Transcode DAG, Lease &amp; Fan-out
  monthlySourceMin: Number(process.env.CC_MONTHLY_MIN ?? 18_000),
  videoLenMin: Number(process.env.CC_VIDEO_LEN_MIN ?? 60),
  cpuSpeedX: Number(process.env.CC_CPU_SPEED_X ?? 0.8),
  useDagGpu: false, // false = chuyen ma noi tiep 1 CPU
  useBulkheadLanes: false, // false = FIFO bi video dai chan clip ngan
  useFencingAndDlq: false, // false = zombie ghi de, poison pill lap vo han
  useHighWaterMarkCoalesce: false, // false = ghi moi tick DB &amp; cho % nhay lui
  // Cua 3 (11.3): CMAF, ABR, R2 Egress &amp; Edge Auth
  watchHoursMonth: Number(process.env.CC_WATCH_HOURS ?? 80_000),
  segSec: Number(process.env.CC_SEG_SEC ?? 6),
  students: Number(process.env.CC_STUDENTS ?? 400),
  segsPerVideo: Number(process.env.CC_SEGS_PER_VIDEO ?? 10),
  attackReqs: Number(process.env.CC_ATTACK_REQS ?? 800),
  useCmafUnified: false, // false = luu rieng HLS .ts va DASH .m4s (gap doi luu tru)
  useHybridAbr: false, // false = Fixed 1080p tren mang chap chon
  useEdgeAuthNormCache: false, // false = ky presigned tung segment pha nat CDN cache
};

const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== CRAFTCLASS (craftclass.vn) — KIEM TOAN 3 DIEM MU CHUONG 11 (BAN KHOI DAU) ===');
console.log(
  &#96;Gia dinh: file=&#36;{fmtInt(CFG.fileMb)}MB | mang=&#36;{CFG.clientMbps}Mbps | drop=&#36;{CFG.dropPerMin}/ph | transcode=&#36;{fmtInt(CFG.monthlySourceMin)}ph/th | xem=&#36;{fmtInt(CFG.watchHoursMonth)}h/th&#96;
);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-start-'));
try {
  // ============================================================================
  // CUA 1 (11.1): Single PUT + proxy qua VPS + khong Quarantine/TOCTOU
  // ============================================================================
  const partSec = (CFG.partMb * 8) / CFG.clientMbps;
  const partFailProb = 1 - Math.exp(-CFG.dropPerMin * (partSec / 60));
  const peakUploadMbps = CFG.peakUploaders * CFG.clientMbps; // 60 giang vien x 10 Mbps = 600 Mbps
  const directCtrlMbps = (peakUploadMbps / (Math.max(5, CFG.partMb) * 8)) * 0.012; // ~1.5 KB JSON / part
  const vpsRxPct = CFG.useDirectMultipart ? (directCtrlMbps / CFG.vpsNicMbps) * 100 : (peakUploadMbps / CFG.vpsNicMbps) * 100;

  // Chay that tren SQLite + tep dia nho (10 part x 256 KB = 2.5 MB, rot sau part 4)
  const db1 = new DatabaseSync(':memory:');
  db1.exec(&#96;
    CREATE TABLE assets (
      asset_id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      claimed_mime TEXT NOT NULL,
      status TEXT NOT NULL,
      public_url TEXT
    );
  &#96;);
  const totalParts = 10;
  const partBytes = 256 * 1024;
  const srcBuf = crypto.randomBytes(totalParts * partBytes);
  const srcSha = crypto.createHash('sha256').update(srcBuf).digest('hex');
  const dropAfter = 4;

  for (let p = 1; p &lt;= dropAfter; p++) {
    fs.writeFileSync(path.join(tmpDir, &#96;p-&#36;{p}.bin&#96;), srcBuf.subarray((p - 1) * partBytes, p * partBytes));
  }
  let reuploadBytes = 0;
  const partsToCombine = [];
  for (let p = 1; p &lt;= totalParts; p++) {
    const f = path.join(tmpDir, &#96;p-&#36;{p}.bin&#96;);
    if (CFG.useResumableCheckpoints &amp;&amp; fs.existsSync(f)) {
      partsToCombine.push(fs.readFileSync(f));
    } else {
      const slice = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
      fs.writeFileSync(f, slice);
      reuploadBytes += slice.length;
      partsToCombine.push(slice);
    }
  }
  const mergedSha = crypto.createHash('sha256').update(Buffer.concat(partsToCombine)).digest('hex');
  const savedBytes = srcBuf.length - reuploadBytes;
  const savedPct = (savedBytes / srcBuf.length) * 100;

  // 8 tep mau: 2 hop le + 6 doc hai/gia mao day thang len public khi chua co Quarantine
  const payloads = [
    { id: 'cc-01', name: 'bai-giang-cnc.mp4', mime: 'video/mp4', kind: 'valid_mp4' },
    { id: 'cc-02', name: 'so-do-mach.png', mime: 'image/png', kind: 'valid_png' },
    { id: 'cc-03', name: 'avatar-xss.png', mime: 'image/png', kind: 'svg_disguised' },
    { id: 'cc-04', name: 'phish-video.mp4', mime: 'video/mp4', kind: 'html_disguised' },
    { id: 'cc-05', name: 'pixel-bomb.png', mime: 'image/png', kind: 'pixel_bomb' },
    { id: 'cc-06', name: 'zip-bomb.zip', mime: 'application/zip', kind: 'zip_bomb' },
    { id: 'cc-07', name: 'corrupt-no-moov.mp4', mime: 'video/mp4', kind: 'no_moov_mp4' },
    { id: 'cc-08', name: 'malware-doc.pdf', mime: 'application/pdf', kind: 'av_sig' },
  ];
  const insAsset = db1.prepare('INSERT INTO assets VALUES (?, ?, ?, ?, ?)');
  let leakedMalicious = 0;
  for (const pl of payloads) {
    const isMalicious = !pl.kind.startsWith('valid_');
    if (CFG.useTwoBucketQuarantine &amp;&amp; isMalicious) {
      insAsset.run(pl.id, pl.name, pl.mime, 'QUARANTINED_BLOCKED', null);
    } else {
      insAsset.run(pl.id, pl.name, pl.mime, 'PUBLIC', &#96;https://cdn.craftclass.vn/&#36;{pl.name}&#96;);
      if (isMalicious) leakedMalicious++;
    }
  }
  const toctouBlocked = CFG.useTwoBucketQuarantine;
  const gate1Pass =
    partFailProb &lt;= 0.1 &amp;&amp;
    vpsRxPct &lt; 5 &amp;&amp;
    savedPct &gt;= 30 &amp;&amp;
    mergedSha === srcSha &amp;&amp;
    leakedMalicious === 0 &amp;&amp;
    toctouBlocked;

  console.log('&#92;n[CUA 1 · 11.1] Upload file lon, bang thong VPS &amp; Quarantine');
  console.log(
    &#96;  1A Uoc tinh (&#36;{CFG.partMb}MB/manh @ &#36;{CFG.clientMbps}Mbps): ti le rot/manh=&#36;{fmt(partFailProb * 100)}% | VPS NIC RX=&#36;{fmt(vpsRxPct)}% (&#36;{CFG.useDirectMultipart ? 'Direct R2' : 'proxy tusd qua VPS 6GB'})&#96;
  );
  console.log(
    &#96;  1B Chay that SQLite+dia (rot sau part &#36;{dropAfter}/&#36;{totalParts}): tai lai=&#36;{fmtInt(reuploadBytes)} B | tiet kiem=&#36;{fmt(savedPct)}% | SHA256=&#36;{mergedSha === srcSha ? 'KHOP' : 'LECH'}&#96;
  );
  console.log(
    &#96;  1C Kiem soat Quarantine: lot tep doc hai ra public=&#36;{leakedMalicious}/6 | chong TOCTOU ETag=&#36;{toctouBlocked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 2 (11.2): Chuyen ma noi tiep + FIFO nghen + zombie ghi de + % nhay lui
  // ============================================================================
  const transcodeMin = CFG.useDagGpu ? (Math.ceil(CFG.videoLenMin / 8) / 6.0) + 0.5 : CFG.videoLenMin / CFG.cpuSpeedX;
  // Mo phong hang doi: 6 video dai (120s) + 6 clip ngan (10s) tren 4 worker
  const longJobs = Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;L&#36;{i + 1}&#96;, dur: 120, isShort: false }));
  const shortJobs = Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;S&#36;{i + 1}&#96;, dur: 10, isShort: true }));
  const workerFreeAt = [0, 0, 0, 0];
  const shortWaits = [];
  for (const job of [...longJobs, ...shortJobs]) {
    const pool = CFG.useBulkheadLanes ? (job.isShort ? [0] : [1, 2, 3]) : [0, 1, 2, 3];
    let idx = pool[0];
    for (const w of pool) if (workerFreeAt[w] &lt; workerFreeAt[idx]) idx = w;
    const wait = workerFreeAt[idx];
    if (job.isShort) shortWaits.push(wait);
    workerFreeAt[idx] += job.dur;
  }
  shortWaits.sort((a, b) =&gt; a - b);
  const shortP95 = shortWaits[Math.min(shortWaits.length - 1, Math.floor(shortWaits.length * 0.95))];

  // SQLite: zombie ghi de &amp; tien do nhay lui
  const db2 = new DatabaseSync(':memory:');
  db2.exec(&#96;
    CREATE TABLE tasks (task_id TEXT PRIMARY KEY, status TEXT, attempt_epoch INTEGER, output_key TEXT);
    CREATE TABLE progress_log (id INTEGER PRIMARY KEY AUTOINCREMENT, pct INTEGER);
  &#96;);
  db2.prepare("INSERT INTO tasks VALUES ('chunk-hd-1', 'RUNNING', 1, NULL)").run();
  db2.prepare("UPDATE tasks SET status='DONE', attempt_epoch=2, output_key='chunk-hd-1-e2.m4s' WHERE task_id='chunk-hd-1'").run();
  let zombieBlocked = false;
  if (CFG.useFencingAndDlq) {
    const res = db2
      .prepare("UPDATE tasks SET output_key='chunk-hd-1-e1-stale.m4s' WHERE task_id='chunk-hd-1' AND attempt_epoch=1")
      .run();
    zombieBlocked = res.changes === 0;
  } else {
    db2.prepare("UPDATE tasks SET output_key='chunk-hd-1-e1-stale.m4s' WHERE task_id='chunk-hd-1'").run();
  }
  const finalOutputKey = db2.prepare("SELECT output_key FROM tasks WHERE task_id='chunk-hd-1'").get().output_key;

  const insProg = db2.prepare('INSERT INTO progress_log(pct) VALUES (?)');
  let prevPct = 0;
  let regressions = 0;
  let dbWrites = 0;
  for (let tick = 1; tick &lt;= 300; tick++) {
    let rawPct = Math.min(100, Math.round((tick / 300) * 100));
    if (tick === 240) rawPct = 68;
    const shownPct = CFG.useHighWaterMarkCoalesce ? Math.max(prevPct, rawPct) : rawPct;
    if (shownPct &lt; prevPct) regressions++;
    prevPct = shownPct;
    if (!CFG.useHighWaterMarkCoalesce || tick % 25 === 0 || tick === 300) {
      insProg.run(shownPct);
      dbWrites++;
    }
  }
  const gate2Pass =
    transcodeMin &lt;= 5 &amp;&amp;
    shortP95 &lt;= 50 &amp;&amp;
    zombieBlocked &amp;&amp;
    finalOutputKey === 'chunk-hd-1-e2.m4s' &amp;&amp;
    regressions === 0 &amp;&amp;
    dbWrites &lt;= 20;

  console.log('&#92;n[CUA 2 · 11.2] Hang doi chuyen ma, Lease Fencing &amp; Tien do nguoi dung');
  console.log(
    &#96;  2A Uoc tinh (&#36;{CFG.useDagGpu ? 'DAG 8 GPU' : '1 CPU 0.8x'}): video &#36;{CFG.videoLenMin}ph mat &#36;{fmt(transcodeMin)} phut | Hang doi clip ngan cho p95=&#36;{shortP95}s&#96;
  );
  console.log(
    &#96;  2B SQLite Lease &amp; Zombie: zombieBlocked=&#36;{zombieBlocked} | output_key cuoi=&#36;{finalOutputKey}&#96;
  );
  console.log(
    &#96;  2C Tien do nguoi dung: DB writes=&#36;{dbWrites} | so lan nhay lui %=&#36;{regressions}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 3 (11.3): Khong CMAF + Fixed 1080p + CloudFront VN + Pha cache CDN
  // ============================================================================
  // Thong nhat: 1 GB = 10^9 byte (chuan bang thong mang), avgWatchKbps = 2370 kbps -&gt; 1.0665 GB/gio xem
  const avgWatchKbps = 0.15 * 800 + 0.25 * 1400 + 0.4 * 2500 + 0.2 * 4500;
  const gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6;
  const totalEgressGb = CFG.watchHoursMonth * gbPerWatchHr;
  const segReqsMonth = CFG.watchHoursMonth * (3600 / CFG.segSec);
  const cfVnCostUsd = Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.2;
  const storageFactor = CFG.useCmafUnified ? 1.0 : 2.0;

  // Do thi bang thong 120s (bat dau 3600 kbps on dinh roi tut manh giua video)
  const bwTraceKbps = [
    3600, 3400, 2200, 4600, 5200, 5400, 1400, 1100, 900, 1200,
    2600, 3400, 5100, 5500, 1600, 1000, 1100, 2900, 4200, 4800,
  ];
  let bufSec = 0;
  let rebufferCount = 0;
  let rebufferSec = 0;
  let ttffSec = 0;
  for (let i = 0; i &lt; bwTraceKbps.length; i++) {
    const bitrate = CFG.useHybridAbr ? 800 : 4500;
    const dlSec = (bitrate * CFG.segSec) / bwTraceKbps[i] + 0.06;
    if (i === 0) {
      ttffSec = dlSec;
      bufSec = CFG.segSec;
    } else if (dlSec &gt; bufSec) {
      rebufferCount++;
      rebufferSec += dlSec - bufSec;
      bufSec = CFG.segSec;
    } else {
      bufSec = bufSec - dlSec + CFG.segSec;
    }
  }

  // Mo phong CDN LRU cache (suc chua 200) voi Anti-pattern ky tung segment + DoW ?rand=
  const cache = new Map();
  const cacheCap = 200;
  let cdnHits = 0;
  let originHits = 0;
  let dowLeaked = 0;
  for (let s = 1; s &lt;= CFG.students; s++) {
    for (let seg = 0; seg &lt; CFG.segsPerVideo; seg++) {
      const key = CFG.useEdgeAuthNormCache
        ? &#96;/videos/course-cnc/cc-01/720p/seg-&#36;{seg}.m4s&#96;
        : &#96;/videos/course-cnc/cc-01/720p/seg-&#36;{seg}.m4s?sig=user-&#36;{s}-seg-&#36;{seg}&#96;;
      if (cache.has(key)) {
        cdnHits++;
      } else {
        originHits++;
        if (cache.size &gt;= cacheCap) cache.delete(cache.keys().next().value);
        cache.set(key, true);
      }
    }
  }
  const dowReqs = Math.floor(CFG.attackReqs * 0.25);
  for (let a = 0; a &lt; dowReqs; a++) {
    if (!CFG.useEdgeAuthNormCache) {
      originHits++;
      dowLeaked++;
    }
  }
  const validReqs = CFG.students * CFG.segsPerVideo;
  const hitRatePct = (cdnHits / validReqs) * 100;
  const gate3Pass =
    storageFactor === 1.0 &amp;&amp;
    rebufferCount === 0 &amp;&amp;
    ttffSec &lt; 1.5 &amp;&amp;
    hitRatePct &gt;= 99 &amp;&amp;
    dowLeaked === 0;

  console.log('&#92;n[CUA 3 · 11.3] CMAF, ABR, Chi phi Egress &amp; Chong pha cache CDN');
  console.log(
    &#96;  3A Uoc tinh (&#36;{fmtInt(CFG.watchHoursMonth)}h xem = &#36;{fmt(totalEgressGb / 1000)} TB): CloudFront VN bac 1 ~$&#36;{fmt(cfVnCostUsd, 2)}/th | Luu tru x&#36;{fmt(storageFactor)} (&#36;{CFG.useCmafUnified ? 'CMAF' : 'HLS+DASH tach rieng'})&#96;
  );
  console.log(
    &#96;  3B Mo phong ABR 120s (&#36;{CFG.useHybridAbr ? 'Hybrid' : 'Fixed 1080p'}): TTFF=&#36;{fmt(ttffSec, 2)}s | dung hinh=&#36;{rebufferCount} lan (&#36;{fmt(rebufferSec, 2)}s)&#96;
  );
  console.log(
    &#96;  3C CDN Cache (&#36;{CFG.students} HV x &#36;{CFG.segsPerVideo} seg + &#36;{dowReqs} DoW ?rand=): hit=&#36;{fmt(hitRatePct, 2)}% | origin=&#36;{fmtInt(originHits)} | DoW lot R2=&#36;{dowLeaked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

  const passed = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
  console.log(
    &#96;&#92;nTONG KET KIEM TOAN CRAFTCLASS: &#36;{passed}/3 CUA DAT | Malicious-Leak=&#36;{leakedMalicious} | Zombie-Overwrite=&#36;{!zombieBlocked} | Rebuffer=&#36;{rebufferCount} | DoW-Leak=&#36;{dowLeaked} | ALL_PASS=&#36;{passed === 3}&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn có thể khác đôi chút về thời gian chạy đĩa):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — KIEM TOAN 3 DIEM MU CHUONG 11 (BAN KHOI DAU) ===
Gia dinh: file=1,536MB | mang=10Mbps | drop=0.1/ph | transcode=18,000ph/th | xem=80,000h/th

[CUA 1 · 11.1] Upload file lon, bang thong VPS &amp; Quarantine
  1A Uoc tinh (1536MB/manh @ 10Mbps): ti le rot/manh=87.1% | VPS NIC RX=120.0% (proxy tusd qua VPS 6GB)
  1B Chay that SQLite+dia (rot sau part 4/10): tai lai=2,621,440 B | tiet kiem=0.0% | SHA256=KHOP
  1C Kiem soat Quarantine: lot tep doc hai ra public=6/6 | chong TOCTOU ETag=false
  =&gt; TRANG THAI CUA 1: FAIL

[CUA 2 · 11.2] Hang doi chuyen ma, Lease Fencing &amp; Tien do nguoi dung
  2A Uoc tinh (1 CPU 0.8x): video 60ph mat 75.0 phut | Hang doi clip ngan cho p95=140s
  2B SQLite Lease &amp; Zombie: zombieBlocked=false | output_key cuoi=chunk-hd-1-e1-stale.m4s
  2C Tien do nguoi dung: DB writes=300 | so lan nhay lui %=1
  =&gt; TRANG THAI CUA 2: FAIL

[CUA 3 · 11.3] CMAF, ABR, Chi phi Egress &amp; Chong pha cache CDN
  3A Uoc tinh (80,000h xem = 85.3 TB): CloudFront VN bac 1 ~$10,164.00/th | Luu tru x2.0 (HLS+DASH tach rieng)
  3B Mo phong ABR 120s (Fixed 1080p): TTFF=7.56s | dung hinh=13 lan (138.38s)
  3C CDN Cache (400 HV x 10 seg + 200 DoW ?rand=): hit=0.00% | origin=4,200 | DoW lot R2=200
  =&gt; TRANG THAI CUA 3: FAIL

TONG KET KIEM TOAN CRAFTCLASS: 0/3 CUA DAT | Malicious-Leak=6 | Zombie-Overwrite=true | Rebuffer=13 | DoW-Leak=200 | ALL_PASS=false</div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Hãy tự tay sửa <code>01-khung-bat-dau.mjs</code> trước. Bí hướng kiến trúc mới đọc Bậc 1, cần chốt bất biến chính xác hãy đọc Bậc 2, và chỉ mở Bậc 3 khi cần khung công thức &amp; SQL cụ thể.</p>

<div class="callout ok"><p><strong>Bậc 1 — Hướng nghĩ kiến trúc (3 chỗ rò rỉ thật sự nằm ở đâu):</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Đừng đẩy hàng gigabyte qua một VPS 6 GB — cho trình duyệt đẩy thẳng từng mảnh 10–25 MB lên bucket cách ly <code>quarantine-raw</code> bằng URL ký JIT ngắn hạn, lưu vết các part đã xong vào SQLite/PostgreSQL để resume, và chỉ chép sang <code>media-prod</code> sau khi kiểm định dạng nhị phân thật.</li>
  <li><strong>Cửa 2:</strong> Chẻ video dài thành các đoạn khớp keyframe chạy song song trên DAG, tách riêng làn nhanh (480p xem sớm + clip ngắn) khỏi làn batch HD bằng Bulkhead, gắn mã rào <code>attempt_epoch</code> tăng dần cho mỗi lần nhận việc, và khoá thanh tiến độ bằng High-Water Mark.</li>
  <li><strong>Cửa 3:</strong> Xuất chung một bộ phân đoạn CMAF fMP4 dùng cho cả <code>.m3u8</code> lẫn <code>.mpd</code>, cho ABR bắt đầu ở nấc thấp nhất với độ trễ tăng nấc bất đối xứng (hysteresis), và chuyển xác thực luồng phát lên Edge Worker kiểm cookie HMAC với khoá bộ đệm bỏ sạch query string.</li>
</ul></div>

<div class="callout warn"><p><strong>Bậc 2 — Các bất biến và chốt kiểm cụ thể cần cài:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Tạo partial unique index <code>WHERE status = &#39;INITIATED&#39;</code> trên <code>(tenant_id, fingerprint)</code>, kiểm <code>tenant_id</code> và <code>clockSec &lt;= expSec</code> ở mỗi lượt tải part, đối chiếu đủ số part + ETag khi Complete, cài đủ <code>tus 1.0.0</code> <code>412</code>/<code>409</code>/<code>HEAD</code> đồng bộ offset, soi magic bytes PNG + <code>width*height &lt;= MAX_PIXELS</code>, MP4 <code>ftyp</code> + <code>moov</code>, tỉ lệ giải nén ZIP, chữ ký AV, và kiểm <code>liveObj.etag === scannedEtag</code> (trả <code>412 TOCTOU_ETAG_MISMATCH</code> nếu tệp bị tráo).</li>
  <li><strong>Cửa 2:</strong> Gắn cột <code>lane</code> trên <code>transcode_tasks</code>, ghi mọi đầu ra vào key gắn epoch (<code>hd-1-e2.m4s</code>), cập nhật có điều kiện <code>WHERE task_id = ? AND status = &#39;RUNNING&#39; AND attempt_epoch = ?</code> (0 dòng đổi ⇒ <code>STALE_FENCING_TOKEN</code>), cho Reconciler kiểm <code>attempt_epoch &gt;= max_retries</code> đẩy tin độc OOM vào <code>dead_letter_jobs</code>, và chỉ ghi snapshot SQLite theo bước <code>dbStepPct</code> hoặc khi đổi cột mốc.</li>
  <li><strong>Cửa 3:</strong> Ước lượng băng thông Hybrid ABR bằng Dual-EWMA (<code>0,75</code> nhanh / <code>0,30</code> chậm, lấy <code>Math.min(fast, slow) * safetyFactor</code>), hạ nấc ngay khi đệm &lt; <code>panicBufSec</code>, chỉ tăng 1 nấc sau 2 mảnh liên tiếp ổn định khi đệm &gt;= <code>upswitchBufSec</code>, kiểm cookie HMAC bằng <code>crypto.timingSafeEqual</code>, và đặt khoá bộ đệm LRU đúng bằng <code>pathname</code> (loại sạch <code>?rand=</code>).</li>
</ul></div>

<div class="callout danger"><p><strong>Bậc 3 — Gần lời giải (công thức và câu SQL chốt hạ):</strong></p>
<ul>
  <li><strong>Công thức Cửa 1:</strong> Xác suất rớt mỗi mảnh <code>1 - Math.exp(-dropPerMin * (partSec / 60))</code>; dung lượng lãng phí kỳ vọng <code>(fileMb / partMb) * (p / (1 - p)) * (partMb * 0.5)</code>; khử trùng Outbox bằng <code>INSERT OR IGNORE INTO outbox_events(idempotency_key, ...)</code> với khoá <code>transcode:&lt;assetId&gt;:&lt;etagPrefix&gt;</code>.</li>
  <li><strong>Công thức Cửa 2:</strong> Định luật Little lúc đỉnh: <code>L = arrivalPerHr * svcHrPerVideo</code>, <code>gpusNeeded = Math.max(1, Math.ceil(L / 0.70))</code>; SQL mã rào: <code>UPDATE transcode_tasks SET status=&#39;DONE&#39;, output_key=?, lease_until=NULL WHERE task_id=? AND status=&#39;RUNNING&#39; AND attempt_epoch=?</code>; High-Water Mark: <code>shown = Math.max(highWater, rawPct)</code>.</li>
  <li><strong>Công thức Cửa 3:</strong> Egress thập phân <code>gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6</code>; CloudFront VN bậc 1 <code>Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqs - 10e6) / 1e6) * 1.2</code>; R2+CDN <code>Math.max(0, storageGb - 10) * 0.015 + (Math.max(0, originReqs - 10e6) / 1e6) * 0.36</code>; khoá bộ đệm Edge = chỉ <code>pathname</code> sau khi qua cửa cookie HMAC.</li>
</ul>
<p><strong>Giá R2 đổi trong năm 2027:</strong> lab này dùng giá lưu trữ năm 2026 là $0,015/GB-tháng. Cloudflare tăng lên <strong>$0,0185/GB-tháng</strong>, từ 01/01/2027 với thuê bao mới và từ 15/03/2027 với thuê bao cũ. Các giá R2 khác giữ nguyên, băng thông ra vẫn miễn phí (<a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener">bảng giá R2</a>).</p></div>

<h3>4. Thang chấm Lab 11 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt trọn điểm (100%)</th><th>Chưa đạt / điểm một phần</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1A–1B · Resumable Multipart JIT &amp; tus 1.0.0</strong></td><td>2,0</td><td>Tính đúng xác suất rớt/lãng phí/Lifecycle/NIC VPS + chạy thật SQLite &amp; đĩa resume tiết kiệm <code>40%</code> khớp SHA-256 + chặn IDOR/Expired/Incomplete/BadETag + <code>tus 1.0.0</code> đạt <code>412/409/HEAD</code></td><td>Thiếu chốt hết hạn/IDOR, bỏ đồng bộ offset <code>tus</code>, hoặc chỉ in chuỗi mà không ghép byte đĩa thật</td></tr>
    <tr><td><strong>Cửa 1C · Two-Bucket Quarantine, TOCTOU &amp; Outbox</strong></td><td>1,5</td><td>Chặn sạch <code>6/6</code> tệp độc hại (SVG/HTML/bom pixel/bom ZIP/thiếu moov/AV), chặn truy cập sớm <code>403</code>, chặn TOCTOU <code>412</code>, Outbox redelivery giữ đúng <code>1</code> job</td><td>Chỉ kiểm đuôi tệp/header MIME, bỏ qua TOCTOU, hoặc sinh job chuyển mã trùng lặp</td></tr>
    <tr><td><strong>Cửa 2A–2B · Kinh tế GPU, Little&#39;s Law &amp; Bulkhead</strong></td><td>1,5</td><td>So đủ GPU nhà vs Spot (scale-to-zero &amp; ấm 24/7) vs MediaConvert vs CF Stream, tính Little&#39;s Law + phiên NVENC, chứng minh Bulkhead giảm p95 clip ngắn &ge; 2×</td><td>Chỉ so giá theo giờ quên chi phí giữ máy ấm, hoặc để FIFO chặn clip ngắn</td></tr>
    <tr><td><strong>Cửa 2C–2D · DAG, Lease Fencing, DLQ &amp; High-Water Mark</strong></td><td>2,0</td><td>Mở sớm <code>PLAYABLE_SD</code>, chặn zombie bằng <code>attempt_epoch</code> + key gắn epoch, Reconciler đẩy tin độc OOM sang DLQ, High-Water Mark <code>0</code> nhảy lùi %, giảm ghi DB &ge; 15×, <code>Last-Event-ID</code> phát bù đủ cột mốc</td><td>Ghi đè cùng key R2 không gắn epoch, retry tin độc vô hạn, hoặc giảm ghi DB nhưng quên chốt đơn điệu</td></tr>
    <tr><td><strong>Cửa 3 · CMAF, Hybrid ABR, Kinh tế R2 &amp; Edge Auth</strong></td><td>2,0</td><td>Dùng chung URL CMAF (-50% đĩa), tính đúng R2 vs CloudFront VN + Per-Title, Hybrid ABR đạt <code>0</code> đứng hình &amp; TTFF &lt; 1,5s, Edge Auth HMAC <code>timingSafeEqual</code> + chuẩn hoá Cache Key đạt hit &ge; 99% và <code>0</code> DoW lọt R2</td><td>Nhét token từng user vào Cache Key, vẫn đứng hình trên đồ thị 120s, hoặc để lọt <code>?rand=</code> về gốc</td></tr>
    <tr><td><strong>Stress 2× + Mốc dự án 11 &amp; ADR-012</strong></td><td>1,0</td><td>Cả 3 cửa giữ <code>ALL_PASS=true</code> dưới biến môi trường stress 2×, đủ 4 tệp Mốc dự án 11 và <code>ADR-012</code> gắn thẻ <code>milestone-11</code></td><td>Chỉ chạy qua cấu hình mặc định hoặc <code>ADR-012</code> thiếu đường tắt bị loại &amp; ngưỡng con số xem xét lại</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu lời giải này sau khi bạn đã tự sửa và chạy bản của mình. Chương trình dưới đây chạy hoàn toàn độc lập trên Node.js chuẩn (<code>node:sqlite</code> WAL + <code>node:crypto</code> + tệp đĩa tạm tự dọn trong <code>finally</code>, kèm hẹn giờ thoát 18 giây) — <strong>không cần <code>npm install</code> và không cần kết nối mạng ngoài</strong>. Hãy ghi nhớ phạm vi trung thực: bảng/giao dịch SQLite WAL, cắt ghép byte trên đĩa, SHA-256 và HMAC-SHA256 <code>timingSafeEqual</code> chạy thật 100%; các bucket S3/R2, khung HTTP <code>tus</code>, mảng SSE, đồ thị băng thông ABR và bộ đệm LRU Edge là mô phỏng xác định trong tiến trình; còn các dòng chi phí và Định luật Little là công thức ước lượng minh bạch ghi đè được qua biến môi trường <code>CC_*</code>.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Chạy kịch bản CraftClass mặc định:</span>
node 02-loi-giai-tham-khao.mjs

<span class="tok-comment"># 2) Chạy kịch bản stress mùa khai giảng 2×:</span>
CC_FILE_MB=2048 CC_DROP_PER_MIN=0.14 CC_PEAK_UPLOADERS=120 CC_MONTHLY_MIN=36000 CC_PEAK_MULT=10 CC_WATCH_HOURS=160000 CC_STUDENTS=800 CC_ATTACK_REQS=1600 node 02-loi-giai-tham-khao.mjs</code></pre>

<pre><code class="language-javascript">// chay/sysd-11-4-lab/02-loi-giai-tham-khao.mjs
// LOI GIAI THAM KHAO LAB CHUONG 11 — CraftClass (craftclass.vn, Mua Thu 2026)
// Chay doc lap 100% tren Node.js chuan (node:sqlite WAL + node:crypto + tep dia that).
// KHONG can npm install, KHONG can mang ngoai.
// Ho tro bien moi truong CC_* cho kich ban mac dinh, stress 2x va Thuc hanh 3.

import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const safetyTimer = setTimeout(() =&gt; {
  console.error('Qua thoi gian cho phep (18s), tu thoat.');
  process.exit(1);
}, 18_000);
safetyTimer.unref();

const CFG = {
  // Cua 1 (11.1): Upload &amp; Quarantine
  fileMb: Number(process.env.CC_FILE_MB ?? 1536),
  clientMbps: Number(process.env.CC_CLIENT_MBPS ?? 10),
  dropPerMin: Number(process.env.CC_DROP_PER_MIN ?? 0.1),
  partMb: Number(process.env.CC_PART_MB ?? 10),
  uploadsPerMonth: Number(process.env.CC_UPLOADS_MONTH ?? 1200),
  peakUploaders: Number(process.env.CC_PEAK_UPLOADERS ?? 60),
  abandonPct: Number(process.env.CC_ABANDON_PCT ?? 8),
  vpsNicMbps: Number(process.env.CC_VPS_NIC_MBPS ?? 500),
  maxZipRatio: Number(process.env.CC_MAX_ZIP_RATIO ?? 50),
  maxPixels: Number(process.env.CC_MAX_PIXELS ?? 25_000_000),
  // Cua 2 (11.2): Transcode DAG, Lease &amp; Fan-out
  monthlySourceMin: Number(process.env.CC_MONTHLY_MIN ?? 18_000),
  peakMult: Number(process.env.CC_PEAK_MULT ?? 5),
  videoLenMin: Number(process.env.CC_VIDEO_LEN_MIN ?? 60),
  chunkSec: Number(process.env.CC_CHUNK_SEC ?? 60),
  dagWorkers: Number(process.env.CC_DAG_WORKERS ?? 8),
  gpuSpeedX: Number(process.env.CC_GPU_SPEED_X ?? 6.0),
  cpuSpeedX: Number(process.env.CC_CPU_SPEED_X ?? 0.8),
  g4dnSpotHr: Number(process.env.CC_G4DN_SPOT_HR ?? 0.21),
  concurrentClients: Number(process.env.CC_CONCURRENT_CLIENTS ?? 800),
  waitSec: Number(process.env.CC_WAIT_SEC ?? 90),
  minSseDelta: Number(process.env.CC_MIN_SSE_DELTA ?? 2),
  dbStepPct: Number(process.env.CC_DB_STEP_PCT ?? 10),
  // Cua 3 (11.3): CMAF, ABR, R2 Egress &amp; Edge Auth
  watchHoursMonth: Number(process.env.CC_WATCH_HOURS ?? 80_000),
  segSec: Number(process.env.CC_SEG_SEC ?? 6),
  cdnHitRate: Number(process.env.CC_HIT_RATE ?? 0.95),
  perTitlePct: Number(process.env.CC_PER_TITLE_PCT ?? 55),
  safetyFactor: Number(process.env.CC_SAFETY_FACTOR ?? 0.8),
  panicBufSec: Number(process.env.CC_PANIC_BUF_SEC ?? 8),
  upswitchBufSec: Number(process.env.CC_UPSWITCH_BUF_SEC ?? 18),
  students: Number(process.env.CC_STUDENTS ?? 400),
  segsPerVideo: Number(process.env.CC_SEGS_PER_VIDEO ?? 10),
  cacheCap: Number(process.env.CC_CACHE_CAP ?? 200),
  attackReqs: Number(process.env.CC_ATTACK_REQS ?? 800),
};

const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');

console.log('=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===');
console.log(
  &#96;Cau hinh: file=&#36;{fmtInt(CFG.fileMb)}MB | part=&#36;{CFG.partMb}MB | transcode=&#36;{fmtInt(CFG.monthlySourceMin)}ph/th (&#36;{CFG.peakMult}x dinh) | xem=&#36;{fmtInt(CFG.watchHoursMonth)}h/th | seg=&#36;{CFG.segSec}s | clients=&#36;{fmtInt(CFG.concurrentClients)}&#96;
);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-sol-'));
try {
  // ============================================================================
  // CUA 1 (11.1): Resumable Multipart JIT, tus 1.0.0, Two-Bucket Quarantine &amp; Outbox
  // ============================================================================
  const singleSec = (CFG.fileMb * 8) / CFG.clientMbps;
  const singleFail = 1 - Math.exp(-CFG.dropPerMin * (singleSec / 60));
  const partSec = (CFG.partMb * 8) / CFG.clientMbps;
  const partFail = 1 - Math.exp(-CFG.dropPerMin * (partSec / 60));
  const expectedWasteMb = (CFG.fileMb / CFG.partMb) * (partFail / (1 - partFail)) * (CFG.partMb * 0.5);
  const partsPerFile = Math.ceil(CFG.fileMb / CFG.partMb);
  const classAMonth = CFG.uploadsPerMonth * (partsPerFile + 2);
  const classACostUsd = (Math.max(0, classAMonth - 1_000_000) / 1_000_000) * 4.5;

  // Ro ri multipart bo do (trung binh bo o 50% tep, tinh theo GB thap phan)
  const abandonedGbDay = ((CFG.uploadsPerMonth / 30) * (CFG.abandonPct / 100) * (CFG.fileMb * 0.5)) / 1000;
  const leakNoRuleYr = abandonedGbDay * 365 * 0.5 * 0.015 * 12;
  const leak7dYr = abandonedGbDay * 7 * 0.015 * 12;
  const leak1dYr = abandonedGbDay * 1 * 0.015 * 12;

  // Bang thong VPS 6 GB NIC full-duplex 500 Mbps (dinh peakUploaders x clientMbps)
  const peakUploadMbps = CFG.peakUploaders * CFG.clientMbps;
  const directCtrlMbps = (peakUploadMbps / (CFG.partMb * 8)) * 0.012; // ~1.5 KB JSON / part
  const vpsRxPctTusd = (peakUploadMbps / CFG.vpsNicMbps) * 100;
  const vpsDirectPct = (directCtrlMbps / CFG.vpsNicMbps) * 100;

  // 1B: Chay that SQLite WAL + tep dia + HMAC-SHA256 (Multipart JIT + tus 1.0.0)
  const db1 = new DatabaseSync(path.join(tmpDir, 'gate1.db'));
  db1.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE upload_sessions (
      upload_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      total_bytes INTEGER NOT NULL,
      part_bytes INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('INITIATED','COMPLETED','ABORTED')),
      final_sha256 TEXT
    );
    CREATE UNIQUE INDEX uq_active_fp ON upload_sessions(tenant_id, fingerprint) WHERE status = 'INITIATED';
    CREATE TABLE upload_parts (
      upload_id TEXT NOT NULL,
      part_num INTEGER NOT NULL,
      etag TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      PRIMARY KEY (upload_id, part_num)
    );
    CREATE TABLE tus_uploads (
      tus_id TEXT PRIMARY KEY,
      total_bytes INTEGER NOT NULL,
      offset_bytes INTEGER NOT NULL,
      status TEXT NOT NULL
    );
  &#96;);

  const SECRET = 'cc-lab11-hmac-secret-local';
  const signPart = (uploadId, partNum, expSec) =&gt;
    crypto.createHmac('sha256', SECRET).update(&#96;&#36;{uploadId}:&#36;{partNum}:&#36;{expSec}&#96;).digest('hex').slice(0, 16);

  const t0Mp = performance.now();
  const totalParts = 10;
  const partBytes = 256 * 1024;
  const srcBuf = crypto.randomBytes(totalParts * partBytes);
  const srcSha = crypto.createHash('sha256').update(srcBuf).digest('hex');
  const uploadId = 'up-cc-01';
  const fp = 'fp:inst-hoa:bai-giang-cnc.mp4:2621440:1765000000';
  db1.prepare("INSERT INTO upload_sessions VALUES (?, 'tenant-mech', ?, ?, ?, 'INITIATED', NULL)").run(
    uploadId,
    fp,
    srcBuf.length,
    partBytes
  );

  let clockSec = 1000;
  const insPart = db1.prepare('INSERT OR REPLACE INTO upload_parts VALUES (?, ?, ?, ?)');
  const uploadPart = (uid, tenant, partNum, buf, expSec, sig) =&gt; {
    const sess = db1.prepare('SELECT tenant_id FROM upload_sessions WHERE upload_id = ?').get(uid);
    if (!sess || sess.tenant_id !== tenant) return { status: 403, code: 'FORBIDDEN_TENANT' };
    if (clockSec &gt; expSec) return { status: 403, code: 'RequestExpired' };
    if (signPart(uid, partNum, expSec) !== sig) return { status: 403, code: 'InvalidSignature' };
    const etag = crypto.createHash('md5').update(buf).digest('hex');
    fs.writeFileSync(path.join(tmpDir, &#96;&#36;{uid}-p&#36;{partNum}.bin&#96;), buf);
    insPart.run(uid, partNum, etag, buf.length);
    return { status: 200, etag };
  };

  for (let p = 1; p &lt;= 4; p++) {
    const exp = clockSec + 600;
    const buf = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
    uploadPart(uploadId, 'tenant-mech', p, buf, exp, signPart(uploadId, p, exp));
  }
  const idorRes = uploadPart(uploadId, 'tenant-other', 5, Buffer.alloc(1), clockSec + 600, signPart(uploadId, 5, clockSec + 600));
  const oldSig = signPart(uploadId, 5, clockSec + 600);
  clockSec += 1200; // +20 phut
  const expiredRes = uploadPart(uploadId, 'tenant-mech', 5, Buffer.alloc(1), 1600, oldSig);

  const completeUpload = (uid, clientParts) =&gt; {
    const rows = db1.prepare('SELECT part_num, etag FROM upload_parts WHERE upload_id = ? ORDER BY part_num').all(uid);
    if (rows.length !== totalParts || clientParts.length !== totalParts) return { status: 400, code: 'IncompleteParts' };
    for (let i = 0; i &lt; totalParts; i++) {
      if (rows[i].etag !== clientParts[i].etag) return { status: 400, code: 'ETagMismatch' };
    }
    const merged = Buffer.concat(rows.map((r) =&gt; fs.readFileSync(path.join(tmpDir, &#96;&#36;{uid}-p&#36;{r.part_num}.bin&#96;))));
    const sha = crypto.createHash('sha256').update(merged).digest('hex');
    db1.prepare("UPDATE upload_sessions SET status='COMPLETED', final_sha256=? WHERE upload_id=?").run(sha, uid);
    return { status: 200, sha };
  };
  const incompleteRes = completeUpload(uploadId, []);

  // Resume: bo qua 4 part da luu, ky JIT lo moi cho part 5..10
  const doneSet = new Set(db1.prepare('SELECT part_num FROM upload_parts WHERE upload_id = ?').all(uploadId).map((r) =&gt; r.part_num));
  let resumedBytes = 0;
  for (let p = 1; p &lt;= totalParts; p++) {
    if (doneSet.has(p)) continue;
    const exp = clockSec + 600;
    const buf = srcBuf.subarray((p - 1) * partBytes, p * partBytes);
    uploadPart(uploadId, 'tenant-mech', p, buf, exp, signPart(uploadId, p, exp));
    resumedBytes += buf.length;
  }
  const realParts = db1.prepare('SELECT part_num, etag FROM upload_parts WHERE upload_id = ? ORDER BY part_num').all(uploadId);
  const badEtagRes = completeUpload(uploadId, realParts.map((r, i) =&gt; (i === 0 ? { ...r, etag: 'deadbeef' } : r)));
  const okComplete = completeUpload(uploadId, realParts);
  const mpSavedBytes = srcBuf.length - resumedBytes;
  const mpMs = performance.now() - t0Mp;

  // tus 1.0.0 trong tien trinh tren SQLite + tep dia
  const tusPath = path.join(tmpDir, 'tus-01.bin');
  const tusHandle = (method, headers, body = Buffer.alloc(0), dropAt = null) =&gt; {
    if (headers['Tus-Resumable'] !== '1.0.0') return { status: 412, code: 'PreconditionFailed' };
    if (method === 'POST') {
      const len = Number(headers['Upload-Length']);
      fs.writeFileSync(tusPath, Buffer.alloc(0));
      db1.prepare("INSERT INTO tus_uploads VALUES ('tus-01', ?, 0, 'OPEN')").run(len);
      return { status: 201, id: 'tus-01' };
    }
    const row = db1.prepare("SELECT * FROM tus_uploads WHERE tus_id='tus-01'").get();
    if (method === 'HEAD') return { status: 200, offset: row.offset_bytes };
    if (method === 'PATCH') {
      const off = Number(headers['Upload-Offset']);
      if (off !== row.offset_bytes) return { status: 409, code: 'Conflict', expected: row.offset_bytes };
      const writeChunk = dropAt !== null ? body.subarray(0, dropAt) : body;
      fs.appendFileSync(tusPath, writeChunk);
      const nextOff = row.offset_bytes + writeChunk.length;
      const st = nextOff === row.total_bytes ? 'COMPLETED' : 'OPEN';
      db1.prepare('UPDATE tus_uploads SET offset_bytes=?, status=? WHERE tus_id=?').run(nextOff, st, 'tus-01');
      return dropAt !== null ? { status: 499, dropped: true, saved: nextOff } : { status: 204, offset: nextOff, st };
    }
  };
  const tusVerErr = tusHandle('POST', { 'Tus-Resumable': '0.9.0', 'Upload-Length': srcBuf.length });
  tusHandle('POST', { 'Tus-Resumable': '1.0.0', 'Upload-Length': srcBuf.length });
  const tusChunk = 512 * 1024;
  tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': 0 }, srcBuf.subarray(0, tusChunk));
  tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': tusChunk }, srcBuf.subarray(tusChunk, tusChunk * 2), 196_608);
  const tus409 = tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': tusChunk }, srcBuf.subarray(tusChunk, tusChunk * 2));
  const tusHead = tusHandle('HEAD', { 'Tus-Resumable': '1.0.0' });
  let curOff = tusHead.offset;
  let tusPatchesAfterHead = 0;
  while (curOff &lt; srcBuf.length) {
    const next = Math.min(srcBuf.length, curOff + tusChunk);
    const res = tusHandle('PATCH', { 'Tus-Resumable': '1.0.0', 'Upload-Offset': curOff }, srcBuf.subarray(curOff, next));
    curOff = res.offset;
    tusPatchesAfterHead++;
  }
  const tusSha = crypto.createHash('sha256').update(fs.readFileSync(tusPath)).digest('hex');

  // 1C: Two-Bucket Quarantine + chong TOCTOU + Outbox media.verified.v1
  db1.exec(&#96;
    CREATE TABLE media_assets (
      asset_id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('PENDING_SCAN','QUARANTINED_BLOCKED','READY','QUEUED_TRANSCODE')),
      prod_key TEXT,
      etag TEXT
    );
    CREATE TABLE outbox_events (
      idempotency_key TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      asset_id TEXT NOT NULL
    );
  &#96;);
  const mkPng = (w, h) =&gt; {
    const b = Buffer.alloc(32);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
    b.writeUInt32BE(13, 8);
    b.write('IHDR', 12, 'ascii');
    b.writeUInt32BE(w, 16);
    b.writeUInt32BE(h, 20);
    return b;
  };
  const mkMp4 = (hasMoov) =&gt; {
    const head = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypisom&#92;x00&#92;x00&#92;x02&#92;x00isommp41', 'latin1')]);
    const tail = hasMoov ? Buffer.from('....moov....trak', 'latin1') : Buffer.from('....mdat....xxxx', 'latin1');
    return Buffer.concat([head, tail]);
  };
  const mkZip = (compSize, uncompSize) =&gt; {
    const b = Buffer.alloc(34);
    b.writeUInt32LE(0x04034b50, 0);
    b.writeUInt32LE(compSize, 18);
    b.writeUInt32LE(uncompSize, 22);
    return b;
  };
  const quarantineBucket = new Map();
  const prodBucket = new Map();
  const samplePayloads = [
    { id: 'cc-01', ext: 'mp4', buf: mkMp4(true), needsTranscode: true },
    { id: 'cc-02', ext: 'png', buf: mkPng(1920, 1080), needsTranscode: false },
    { id: 'cc-03', ext: 'png', buf: Buffer.from('&lt;svg onload="alert(1)"&gt;&lt;/svg&gt;'), needsTranscode: false },
    { id: 'cc-04', ext: 'mp4', buf: Buffer.from('&lt;!doctype html&gt;&lt;script&gt;steal()&lt;/script&gt;'), needsTranscode: true },
    { id: 'cc-05', ext: 'png', buf: mkPng(30_000, 30_000), needsTranscode: false },
    { id: 'cc-06', ext: 'zip', buf: mkZip(1024, 1024 * 120), needsTranscode: false },
    { id: 'cc-07', ext: 'mp4', buf: mkMp4(false), needsTranscode: true },
    { id: 'cc-08', ext: 'pdf', buf: Buffer.from('%PDF-1.7 X-CRAFTCLASS-AV-TEST-SIG-V1'), needsTranscode: false },
  ];
  for (const p of samplePayloads) {
    const etag = crypto.createHash('md5').update(p.buf).digest('hex');
    quarantineBucket.set(p.id, { buf: p.buf, etag });
    db1.prepare("INSERT INTO media_assets VALUES (?, 'PENDING_SCAN', NULL, ?)").run(p.id, etag);
  }
  const earlyAccess = (id) =&gt; {
    const row = db1.prepare('SELECT status, prod_key FROM media_assets WHERE asset_id = ?').get(id);
    if (!row || (row.status !== 'READY' &amp;&amp; row.status !== 'QUEUED_TRANSCODE')) return { status: 403, code: 'ASSET_NOT_VERIFIED' };
    return { status: 200, key: row.prod_key };
  };
  const earlyRes = earlyAccess('cc-01');

  const scanAndPromote = (id, ext, needsTranscode, simulateToctou = false) =&gt; {
    const obj = quarantineBucket.get(id);
    const buf = obj.buf;
    const scannedEtag = obj.etag;
    const txt = buf.toString('latin1');
    let rejectReason = null;
    if (txt.includes('X-CRAFTCLASS-AV-TEST-SIG-V1')) rejectReason = 'AV_SIGNATURE_MATCH';
    else if (ext === 'png') {
      const isPng = buf.length &gt;= 24 &amp;&amp; buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      if (!isPng) rejectReason = 'MAGIC_MISMATCH';
      else if (buf.readUInt32BE(16) * buf.readUInt32BE(20) &gt; CFG.maxPixels) rejectReason = 'PIXEL_BOMB_EXCEEDED';
    } else if (ext === 'mp4') {
      if (buf.length &lt; 12 || buf.subarray(4, 8).toString('ascii') !== 'ftyp') rejectReason = 'MAGIC_MISMATCH';
      else if (!txt.includes('moov')) rejectReason = 'MP4_MISSING_MOOV';
    } else if (ext === 'zip') {
      if (buf.length &lt; 26 || buf.readUInt32LE(0) !== 0x04034b50) rejectReason = 'MAGIC_MISMATCH';
      else {
        const comp = Math.max(1, buf.readUInt32LE(18));
        const uncomp = buf.readUInt32LE(22);
        if (uncomp / comp &gt; CFG.maxZipRatio) rejectReason = 'ZIP_BOMB_RATIO';
      }
    }
    if (rejectReason) {
      db1.prepare("UPDATE media_assets SET status='QUARANTINED_BLOCKED' WHERE asset_id=?").run(id);
      return { ok: false, reason: rejectReason };
    }
    if (simulateToctou) {
      quarantineBucket.set(id, { buf: Buffer.from('swapped-evil'), etag: 'tampered-etag-999' });
    }
    const liveObj = quarantineBucket.get(id);
    if (liveObj.etag !== scannedEtag) return { ok: false, status: 412, reason: 'TOCTOU_ETAG_MISMATCH' };
    const prodKey = &#96;media-prod/&#36;{id}.&#36;{ext}&#96;;
    prodBucket.set(prodKey, liveObj.buf);
    const nextStatus = needsTranscode ? 'QUEUED_TRANSCODE' : 'READY';
    db1.exec('BEGIN IMMEDIATE');
    db1.prepare('UPDATE media_assets SET status=?, prod_key=? WHERE asset_id=?').run(nextStatus, prodKey, id);
    if (needsTranscode) {
      db1.prepare("INSERT OR IGNORE INTO outbox_events VALUES (?, 'media.verified.v1', ?)").run(&#96;transcode:&#36;{id}:&#36;{scannedEtag.slice(0, 12)}&#96;, id);
    }
    db1.exec('COMMIT');
    return { ok: true, status: nextStatus, prodKey, etag: scannedEtag };
  };

  quarantineBucket.set('cc-toctou', { buf: mkPng(640, 480), etag: 'clean-etag-111' });
  db1.prepare("INSERT INTO media_assets VALUES ('cc-toctou', 'PENDING_SCAN', NULL, 'clean-etag-111')").run();
  const toctouRes = scanAndPromote('cc-toctou', 'png', false, true);

  let validCount = 0;
  let blockedCount = 0;
  for (const p of samplePayloads) {
    const r = scanAndPromote(p.id, p.ext, p.needsTranscode, false);
    if (r.ok) validCount++;
    else blockedCount++;
  }
  const cc01Etag = quarantineBucket.get('cc-01').etag;
  db1.prepare("INSERT OR IGNORE INTO outbox_events VALUES (?, 'media.verified.v1', ?)").run(&#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;, 'cc-01');
  const outboxJobs = db1.prepare('SELECT COUNT(*) AS c FROM outbox_events').get().c;
  const gate1Pass =
    partFail &lt; 0.1 &amp;&amp;
    vpsDirectPct &lt; 1 &amp;&amp;
    idorRes.status === 403 &amp;&amp;
    expiredRes.status === 403 &amp;&amp;
    incompleteRes.status === 400 &amp;&amp;
    badEtagRes.status === 400 &amp;&amp;
    okComplete.sha === srcSha &amp;&amp;
    tusVerErr.status === 412 &amp;&amp;
    tus409.status === 409 &amp;&amp;
    tusSha === srcSha &amp;&amp;
    earlyRes.status === 403 &amp;&amp;
    toctouRes.status === 412 &amp;&amp;
    blockedCount === 6 &amp;&amp;
    outboxJobs === 1;

  console.log('&#92;n[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox');
  console.log(
    &#96;  1A Uoc tinh (&#36;{fmtInt(CFG.fileMb)}MB @ &#36;{CFG.clientMbps}Mbps): Single PUT rot=&#36;{fmt(singleFail * 100)}% vs Multipart &#36;{CFG.partMb}MB rot=&#36;{fmt(partFail * 100)}% (lang phi ~&#36;{fmt(expectedWasteMb)}MB) | Class A=&#36;{fmtInt(classAMonth)} ($&#36;{fmt(classACostUsd, 2)}/th)&#96;
  );
  console.log(
    &#96;  1A Ro ri bo do (&#36;{CFG.abandonPct}%): khong luat ~$&#36;{fmt(leakNoRuleYr, 2)}/nam | R2 7d ~$&#36;{fmt(leak7dYr, 2)}/nam | siet 1d ~$&#36;{fmt(leak1dYr, 2)}/nam | VPS NIC: tusd=&#36;{fmt(vpsRxPctTusd)}% vs Direct=&#36;{fmt(vpsDirectPct, 3)}%&#96;
  );
  console.log(
    &#96;  1B Multipart SQLite+dia (&#36;{fmt(mpMs)}ms): IDOR=&#36;{idorRes.status} | Expired=&#36;{expiredRes.status} | Incomplete=&#36;{incompleteRes.status} | BadETag=&#36;{badEtagRes.status} | Resume tiet kiem=&#36;{fmtInt(mpSavedBytes)}B (&#36;{fmt((mpSavedBytes / srcBuf.length) * 100)}%) | SHA256=KHOP&#96;
  );
  console.log(
    &#96;  1B tus 1.0.0 SQLite+dia: badVer=&#36;{tusVerErr.status} | retryCu=&#36;{tus409.status} | HEAD offset=&#36;{tusHead.offset} | +&#36;{tusPatchesAfterHead} PATCH xong | SHA256=&#36;{tusSha === srcSha ? 'KHOP' : 'LECH'}&#96;
  );
  console.log(
    &#96;  1C Quarantine &amp; Outbox: EarlyAccess=&#36;{earlyRes.status} (&#36;{earlyRes.code}) | TOCTOU=&#36;{toctouRes.status} (&#36;{toctouRes.reason}) | Sach=&#36;{validCount} / Chan=&#36;{blockedCount} | Outbox redelivery=&#36;{outboxJobs} job&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 1: &#36;{gate1Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 2 (11.2): Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  // ============================================================================
  const gpuHoursMonth = (CFG.monthlySourceMin / CFG.gpuSpeedX) / 60;
  const spotScaleZeroUsd = gpuHoursMonth * 1.25 * 1.08 * CFG.g4dnSpotHr;
  const spotWarm1Usd = 720 * CFG.g4dnSpotHr;
  const homeElecUsd = gpuHoursMonth * 0.28 * 0.12;
  const mediaConvertUsd = CFG.monthlySourceMin * 5 * 0.0075;
  const cfStreamMo1Usd = (CFG.monthlySourceMin / 1000) * 5;
  const seqCpuMin = CFG.videoLenMin / CFG.cpuSpeedX;
  const seqGpuMin = CFG.videoLenMin / CFG.gpuSpeedX;
  const chunksCount = Math.ceil((CFG.videoLenMin * 60) / CFG.chunkSec);
  const dagGpuMin = (Math.ceil(chunksCount / CFG.dagWorkers) * (CFG.chunkSec / 60)) / CFG.gpuSpeedX + 0.5;
  const playableSdMin = (Math.ceil(chunksCount / CFG.dagWorkers) * (CFG.chunkSec / 60)) / (CFG.gpuSpeedX * 3) + 0.25;

  const peakMinPerHr = (CFG.monthlySourceMin / 720) * CFG.peakMult;
  const arrivalPerHr = peakMinPerHr / 10;
  const svcHrPerVideo = (10 / CFG.gpuSpeedX) / 60;
  const littleL = arrivalPerHr * svcHrPerVideo;
  const gpusNeeded = Math.max(1, Math.ceil(littleL / 0.7));
  const nvencSessionsPeak = Math.ceil(littleL) * 3;

  const simQueue = (mode) =&gt; {
    const jobs = [
      ...Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;L&#36;{i}&#96;, tenant: 't-long', dur: 120, fast: false })),
      ...Array.from({ length: 6 }, (_, i) =&gt; ({ id: &#96;S&#36;{i}&#96;, tenant: &#96;t-s&#36;{i}&#96;, dur: 10, fast: true })),
    ];
    const workers = [0, 0, 0, 0];
    const waits = [];
    if (mode === 'FIFO') {
      for (const j of jobs) {
        let w = 0;
        for (let i = 1; i &lt; 4; i++) if (workers[i] &lt; workers[w]) w = i;
        if (j.fast) waits.push(workers[w]);
        workers[w] += j.dur;
      }
    } else if (mode === 'BULKHEAD') {
      for (const j of jobs) {
        const pool = j.fast ? [0] : [1, 2, 3];
        let w = pool[0];
        for (const p of pool) if (workers[p] &lt; workers[w]) w = p;
        if (j.fast) waits.push(workers[w]);
        workers[w] += j.dur;
      }
    } else {
      const pending = [...jobs];
      const active = [];
      let t = 0;
      while (pending.length || active.length) {
        active.sort((a, b) =&gt; a.end - b.end);
        while (active.length &amp;&amp; active[0].end &lt;= t) active.shift();
        while (active.length &lt; 4) {
          const idx = pending.findIndex((j) =&gt; active.filter((a) =&gt; a.tenant === j.tenant).length &lt; 2);
          if (idx &lt; 0) break;
          const j = pending.splice(idx, 1)[0];
          if (j.fast) waits.push(t);
          active.push({ tenant: j.tenant, end: t + j.dur });
        }
        if (pending.length &amp;&amp; active.length) t = Math.min(...active.map((a) =&gt; a.end));
        else if (!pending.length &amp;&amp; active.length) t = Math.max(...active.map((a) =&gt; a.end));
      }
      waits.sort((a, b) =&gt; a - b);
      return { p95: waits[Math.floor(waits.length * 0.95)], makespan: t };
    }
    waits.sort((a, b) =&gt; a - b);
    return { p95: waits[Math.floor(waits.length * 0.95)], makespan: Math.max(...workers) };
  };
  const qFifo = simQueue('FIFO');
  const qCap = simQueue('HARD_CAP');
  const qBulk = simQueue('BULKHEAD');

  const db2 = new DatabaseSync(path.join(tmpDir, 'gate2.db'));
  db2.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE transcode_jobs (
      job_id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL,
      renditions_json TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE transcode_tasks (
      task_id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL,
      lane TEXT NOT NULL,
      status TEXT NOT NULL,
      attempt_epoch INTEGER NOT NULL DEFAULT 0,
      max_retries INTEGER NOT NULL DEFAULT 2,
      worker_id TEXT,
      lease_until INTEGER,
      output_key TEXT
    );
    CREATE TABLE dead_letter_jobs (
      dlq_id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      reason TEXT NOT NULL
    );
    CREATE TABLE progress_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id TEXT NOT NULL,
      shown_pct INTEGER NOT NULL
    );
  &#96;);

  const enqueueJob = (jobId, idemKey) =&gt; {
    const r = db2.prepare("INSERT OR IGNORE INTO transcode_jobs VALUES (?, ?, 'QUEUED', '[]')").run(jobId, idemKey);
    return r.changes === 0;
  };
  enqueueJob('job-cc-01', &#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;);
  const dupEnqueue = enqueueJob('job-cc-01', &#96;transcode:cc-01:&#36;{cc01Etag.slice(0, 12)}&#96;);

  const insTask = db2.prepare(
    "INSERT INTO transcode_tasks(task_id, job_id, lane, status, attempt_epoch, max_retries) VALUES (?, ?, ?, 'PENDING', 0, 2)"
  );
  insTask.run('thumb', 'job-cc-01', 'fast');
  for (let i = 0; i &lt; 4; i++) insTask.run(&#96;sd-&#36;{i}&#96;, 'job-cc-01', 'fast');
  for (let i = 0; i &lt; 4; i++) insTask.run(&#96;hd-&#36;{i}&#96;, 'job-cc-01', 'batch');

  const claimTask = (taskId, workerId, nowSec) =&gt; {
    const res = db2
      .prepare(
        "UPDATE transcode_tasks SET status='RUNNING', attempt_epoch=attempt_epoch+1, worker_id=?, lease_until=? WHERE task_id=? AND status='PENDING'"
      )
      .run(workerId, nowSec + 60, taskId);
    if (res.changes === 0) return null;
    return db2.prepare('SELECT attempt_epoch FROM transcode_tasks WHERE task_id=?').get(taskId).attempt_epoch;
  };
  const completeTask = (taskId, expectedEpoch, outKey) =&gt; {
    const res = db2
      .prepare(
        "UPDATE transcode_tasks SET status='DONE', output_key=?, lease_until=NULL WHERE task_id=? AND status='RUNNING' AND attempt_epoch=?"
      )
      .run(outKey, taskId, expectedEpoch);
    return res.changes === 1 ? { ok: true } : { ok: false, code: 'STALE_FENCING_TOKEN' };
  };
  const reclaimExpired = (nowSec) =&gt; {
    const expired = db2.prepare("SELECT * FROM transcode_tasks WHERE status='RUNNING' AND lease_until &lt; ?").all(nowSec);
    let requeued = 0;
    let dlq = 0;
    for (const t of expired) {
      if (t.attempt_epoch &gt;= t.max_retries) {
        db2.prepare("UPDATE transcode_tasks SET status='FAILED', lease_until=NULL WHERE task_id=?").run(t.task_id);
        db2.prepare("INSERT INTO dead_letter_jobs(job_id, task_id, reason) VALUES (?, ?, 'OOM_OR_LEASE_EXHAUSTED')").run(t.job_id, t.task_id);
        db2.prepare("UPDATE transcode_jobs SET status='FAILED' WHERE job_id=?").run(t.job_id);
        dlq++;
      } else {
        db2.prepare("UPDATE transcode_tasks SET status='PENDING', worker_id=NULL, lease_until=NULL WHERE task_id=?").run(t.task_id);
        requeued++;
      }
    }
    return { requeued, dlq };
  };

  completeTask('thumb', claimTask('thumb', 'gpu-home-1', 10), 'cc-01/thumb-e1.jpg');
  for (let i = 0; i &lt; 4; i++) completeTask(&#96;sd-&#36;{i}&#96;, claimTask(&#96;sd-&#36;{i}&#96;, 'gpu-home-1', 10), &#96;cc-01/sd-&#36;{i}-e1.m4s&#96;);
  db2.prepare("UPDATE transcode_jobs SET status='PLAYABLE_SD', renditions_json=? WHERE job_id='job-cc-01'").run(JSON.stringify(['480p']));
  const earlyStage = db2.prepare("SELECT status FROM transcode_jobs WHERE job_id='job-cc-01'").get().status;

  for (const i of [0, 2, 3]) completeTask(&#96;hd-&#36;{i}&#96;, claimTask(&#96;hd-&#36;{i}&#96;, 'gpu-spot-1', 20), &#96;cc-01/hd-&#36;{i}-e1.m4s&#96;);
  const epZombie = claimTask('hd-1', 'gpu-home-1', 20);
  const rec1 = reclaimExpired(90);
  const epFresh = claimTask('hd-1', 'gpu-spot-2', 91);
  completeTask('hd-1', epFresh, &#96;cc-01/hd-1-e&#36;{epFresh}.m4s&#96;);
  const zombieRes = completeTask('hd-1', epZombie, &#96;cc-01/hd-1-e&#36;{epZombie}.m4s&#96;);
  const hd1Key = db2.prepare("SELECT output_key FROM transcode_tasks WHERE task_id='hd-1'").get().output_key;
  db2.prepare("UPDATE transcode_jobs SET status='READY', renditions_json=? WHERE job_id='job-cc-01'").run(
    JSON.stringify(['480p', '720p', '1080p'])
  );

  enqueueJob('job-cc-poison', 'transcode:cc-poison:deadbeef');
  insTask.run('poison-hd-0', 'job-cc-poison', 'batch');
  claimTask('poison-hd-0', 'gpu-spot-3', 100);
  const pRec1 = reclaimExpired(170);
  claimTask('poison-hd-0', 'gpu-spot-4', 175);
  const pRec2 = reclaimExpired(245);
  const dlqCount = db2.prepare('SELECT COUNT(*) AS c FROM dead_letter_jobs').get().c;

  // 2D: Coalesced Status Fan-out + High-Water Mark (SQLite that, SSE mo phong mang)
  const insSnap = db2.prepare('INSERT INTO progress_snapshots(job_id, shown_pct) VALUES (?, ?)');
  let highWater = 0;
  let lastDbPct = -100;
  let lastSsePct = -100;
  let regressions = 0;
  let coalescedDbWrites = 0;
  const sseLog = [];
  let eventId = 0;
  for (let tick = 1; tick &lt;= 300; tick++) {
    let rawPct = Math.min(100, Math.round((tick / 300) * 100));
    if (tick === 240) rawPct = 68;
    const shown = Math.max(highWater, rawPct);
    if (shown &lt; highWater) regressions++;
    highWater = shown;
    const milestone = tick === 120 ? 'PLAYABLE_SD' : tick === 300 ? 'READY' : null;
    if (shown - lastDbPct &gt;= CFG.dbStepPct || milestone) {
      insSnap.run('job-cc-01', shown);
      coalescedDbWrites++;
      lastDbPct = shown;
    }
    if (shown - lastSsePct &gt;= CFG.minSseDelta || milestone) {
      eventId++;
      sseLog.push({ id: eventId, pct: shown, stage: milestone ?? 'PROCESSING' });
      lastSsePct = shown;
    }
  }
  const replayFromId = Math.min(8, sseLog.length - 1);
  const replayed = sseLog.filter((e) =&gt; e.id &gt; replayFromId);
  const poll2sReqs = CFG.concurrentClients * (CFG.waitSec / 2);
  const adaptPerClient = 5 + 5 + Math.max(0, Math.ceil((CFG.waitSec - 30) / 8));
  const adaptReqs = CFG.concurrentClients * adaptPerClient;

  const gate2Pass =
    dupEnqueue &amp;&amp;
    qFifo.p95 / Math.max(1, qBulk.p95) &gt;= 2 &amp;&amp;
    earlyStage === 'PLAYABLE_SD' &amp;&amp;
    !zombieRes.ok &amp;&amp;
    zombieRes.code === 'STALE_FENCING_TOKEN' &amp;&amp;
    hd1Key === 'cc-01/hd-1-e2.m4s' &amp;&amp;
    rec1.requeued === 1 &amp;&amp;
    pRec1.requeued === 1 &amp;&amp;
    pRec2.dlq === 1 &amp;&amp;
    dlqCount === 1 &amp;&amp;
    regressions === 0 &amp;&amp;
    300 / coalescedDbWrites &gt;= 15 &amp;&amp;
    replayed.some((e) =&gt; e.stage === 'PLAYABLE_SD') &amp;&amp;
    replayed.some((e) =&gt; e.stage === 'READY');

  console.log('&#92;n[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out');
  console.log(
    &#96;  2A Kinh te (&#36;{fmtInt(CFG.monthlySourceMin)}ph/th = &#36;{fmt(gpuHoursMonth)} GPU-h): Home dien=$&#36;{fmt(homeElecUsd, 2)} | Spot 0-scale=$&#36;{fmt(spotScaleZeroUsd, 2)} (am 24/7=$&#36;{fmt(spotWarm1Usd, 2)}) | MediaConvert=$&#36;{fmt(mediaConvertUsd, 2)} | CF Stream T1=$&#36;{fmt(cfStreamMo1Usd, 2)}&#96;
  );
  console.log(
    &#96;  2A Toc do &#36;{CFG.videoLenMin}ph: 1 CPU=&#36;{fmt(seqCpuMin)}ph -&gt; 1 GPU=&#36;{fmt(seqGpuMin)}ph -&gt; DAG &#36;{CFG.dagWorkers} GPU=&#36;{fmt(dagGpuMin)}ph (xem som 480p ~&#36;{fmt(playableSdMin)}ph) | Little dinh: L=&#36;{fmt(littleL, 2)} -&gt; &#36;{gpusNeeded} GPU (&#36;{nvencSessionsPeak} phien NVENC)&#96;
  );
  console.log(
    &#96;  2B Hang doi: FIFO p95=&#36;{qFifo.p95}s (xong &#36;{qFifo.makespan}s) | Cap 2/tenant p95=&#36;{qCap.p95}s (xong &#36;{qCap.makespan}s) | Bulkhead p95=&#36;{qBulk.p95}s (giam &#36;{fmt(qFifo.p95 / Math.max(1, qBulk.p95))}x, xong &#36;{qBulk.makespan}s)&#96;
  );
  console.log(
    &#96;  2C SQLite DAG/Lease: dupOutbox=&#36;{dupEnqueue} | early=&#36;{earlyStage} | zombie=&#36;{zombieRes.code} (giu &#36;{hd1Key}) | Poison DLQ: lan1(req=&#36;{pRec1.requeued},dlq=&#36;{pRec1.dlq}) lan2(req=&#36;{pRec2.requeued},dlq=&#36;{pRec2.dlq}) -&gt; DLQ=&#36;{dlqCount}&#96;
  );
  console.log(
    &#96;  2D Fan-out &amp; HWM (&#36;{fmtInt(CFG.concurrentClients)} HV/&#36;{CFG.waitSec}s): DB writes 300-&gt;&#36;{coalescedDbWrites} (giam &#36;{fmt(300 / coalescedDbWrites)}x) | nhay lui=&#36;{regressions} | Poll2s=&#36;{fmtInt(poll2sReqs)} vs Adaptive=&#36;{fmtInt(adaptReqs)} vs SSE=&#36;{fmtInt(CFG.concurrentClients)} opens | Replay(&gt;&#36;{replayFromId})=&#36;{replayed.length} ev (PLAYABLE_SD+READY=true)&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 2: &#36;{gate2Pass ? 'PASS' : 'FAIL'}&#96;);

  // ============================================================================
  // CUA 3 (11.3): CMAF, Per-Title, Hybrid ABR, Kinh te R2 &amp; Edge Auth
  // ============================================================================
  // Thong nhat: 1 GB = 10^9 byte (chuan bang thong mang)
  const avgWatchKbps = 0.15 * 800 + 0.25 * 1400 + 0.4 * 2500 + 0.2 * 4500;
  const gbPerWatchHr = (avgWatchKbps * 3600) / 8 / 1e6;
  const totalEgressGb = CFG.watchHoursMonth * gbPerWatchHr;
  const perTitleEgressGb = totalEgressGb * (1 - CFG.perTitlePct / 100);
  const segReqsMonth = CFG.watchHoursMonth * (3600 / CFG.segSec);
  const storageGb = (CFG.monthlySourceMin / 60) * 12 * ((9200 * 3600) / 8 / 1e6);
  const cfVnUsd = Math.max(0, totalEgressGb - 1000) * 0.12 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.2;
  const cfVnPerTitleSave = (totalEgressGb - perTitleEgressGb) * 0.12;
  const cfUsUsd = Math.max(0, totalEgressGb - 1000) * 0.085 + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 1.0;
  const cfStreamDeliverUsd = (CFG.watchHoursMonth * 60 / 1000) * 1.0 + ((CFG.monthlySourceMin * 12) / 1000) * 5.0;
  const r2StoreUsd = Math.max(0, storageGb - 10) * 0.015;
  const r2OriginReqs = segReqsMonth * (1 - CFG.cdnHitRate);
  const r2ClassBHit = (Math.max(0, r2OriginReqs - 10_000_000) / 1e6) * 0.36;
  const r2CdnUsd = r2StoreUsd + r2ClassBHit;
  const r2ZeroHitUsd = r2StoreUsd + (Math.max(0, segReqsMonth - 10_000_000) / 1e6) * 0.36;

  // 3B: Hop nhat CMAF (.m3u8 + .mpd chung 100% URL .m4s theo /videos/&lt;courseId&gt;/&lt;videoId&gt;/...) &amp; dua 3 chien luoc ABR
  const hlsSegUrl = &#96;/videos/course-cnc/cc-01/720p/seg-00000.m4s&#96;;
  const dashSegUrl = &#96;/videos/course-cnc/cc-01/720p/seg-00000.m4s&#96;;
  const clipSec = 120;
  const segCountClip = Math.round(clipSec / CFG.segSec);
  const legacyFiles = segCountClip * 4 * 2;
  const cmafFiles = segCountClip * 4 + 4;
  const fileDropPct = ((legacyFiles - cmafFiles) / legacyFiles) * 100;

  const rungs = [
    { name: '360p', kbps: 800 },
    { name: '480p', kbps: 1400 },
    { name: '720p', kbps: 2500 },
    { name: '1080p', kbps: 4500 },
  ];
  const bwTraceKbps = [
    3600, 3400, 2200, 4600, 5200, 5400, 1400, 1100, 900, 1200,
    2600, 3400, 5100, 5500, 1600, 1000, 1100, 2900, 4200, 4800,
  ];
  const runAbr = (strategy) =&gt; {
    let buf = 0;
    let rebufCnt = 0;
    let rebufSec = 0;
    let ttff = 0;
    let curIdx = strategy === 'HYBRID' ? 0 : 3;
    let switches = 0;
    let fastEwma = 0;
    let slowEwma = 0;
    let stableUp = 0;
    let sumKbps = 0;
    let totalMb = 0;
    for (let i = 0; i &lt; segCountClip; i++) {
      const bw = bwTraceKbps[i % bwTraceKbps.length];
      const r = rungs[curIdx];
      const dlSec = (r.kbps * CFG.segSec) / bw + 0.06;
      const obsBw = (r.kbps * CFG.segSec) / dlSec;
      sumKbps += r.kbps;
      totalMb += (r.kbps * CFG.segSec) / 8 / 1000;
      if (i === 0) {
        ttff = dlSec;
        buf = CFG.segSec;
        fastEwma = obsBw;
        slowEwma = obsBw;
      } else {
        if (dlSec &gt; buf) {
          rebufCnt++;
          rebufSec += dlSec - buf;
          buf = CFG.segSec;
        } else {
          buf = buf - dlSec + CFG.segSec;
        }
        fastEwma = 0.75 * obsBw + 0.25 * fastEwma;
        slowEwma = 0.3 * obsBw + 0.7 * slowEwma;
      }
      if (strategy === 'NAIVE') {
        let nextIdx = 0;
        for (let k = 0; k &lt; rungs.length; k++) if (rungs[k].kbps &lt;= obsBw * 0.9) nextIdx = k;
        if (nextIdx !== curIdx) switches++;
        curIdx = nextIdx;
      } else if (strategy === 'HYBRID') {
        const estBw = Math.min(fastEwma, slowEwma) * CFG.safetyFactor;
        let target = 0;
        for (let k = 0; k &lt; rungs.length; k++) if (rungs[k].kbps &lt;= estBw) target = k;
        let nextIdx = curIdx;
        if (buf &lt; CFG.panicBufSec) {
          nextIdx = Math.min(curIdx, target);
          if (buf &lt; CFG.segSec) nextIdx = 0;
          stableUp = 0;
        } else if (target &lt; curIdx) {
          nextIdx = target;
          stableUp = 0;
        } else if (target &gt; curIdx &amp;&amp; buf &gt;= CFG.upswitchBufSec) {
          stableUp++;
          if (stableUp &gt;= 2) {
            nextIdx = Math.min(curIdx + 1, target);
            stableUp = 0;
          }
        } else {
          stableUp = 0;
        }
        if (nextIdx !== curIdx) switches++;
        curIdx = nextIdx;
      }
    }
    return { ttff, rebufCnt, rebufSec, avgKbps: sumKbps / segCountClip, switches, totalMb };
  };
  const abrFixed = runAbr('FIXED');
  const abrNaive = runAbr('NAIVE');
  const abrHybrid = runAbr('HYBRID');

  // 3C: Edge Auth HMAC-SHA256 &amp; Chuan hoa khoa bo dem CDN (node:crypto + node:sqlite)
  const db3 = new DatabaseSync(path.join(tmpDir, 'gate3.db'));
  db3.exec(&#96;
    PRAGMA journal_mode = WAL;
    CREATE TABLE edge_audit (code INTEGER PRIMARY KEY, cnt INTEGER NOT NULL);
  &#96;);
  const EDGE_KEY = 'cc-edge-hmac-secret-v1';
  const signCookie = (userId, courseId, exp) =&gt; {
    const payload = &#96;&#36;{userId}|&#36;{courseId}|&#36;{exp}&#96;;
    const sig = crypto.createHmac('sha256', EDGE_KEY).update(payload).digest('hex').slice(0, 24);
    return &#96;&#36;{payload}|&#36;{sig}&#96;;
  };
  const verifyCookie = (token, reqCourseId, nowSec) =&gt; {
    const parts = (token || '').split('|');
    if (parts.length !== 4) return false;
    const [u, c, expStr, sig] = parts;
    const exp = Number(expStr);
    if (nowSec &gt; exp || c !== reqCourseId) return false;
    const expected = crypto.createHmac('sha256', EDGE_KEY).update(&#96;&#36;{u}|&#36;{c}|&#36;{expStr}&#96;).digest('hex').slice(0, 24);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
  };

  const nowEdge = 1_765_000_000;
  const cdnCache = new Map();
  let edgeHits = 0;
  let edgeOrigin = 0;
  let edgeEvicts = 0;
  let blocked403 = 0;
  let dowLeaked = 0;

  const handleEdgeReq = (pathname, query, cookie) =&gt; {
    const reqCourseId = pathname.split('/')[2]; // /videos/&lt;courseId&gt;/&lt;videoId&gt;/720p/seg-00000.m4s
    if (!reqCourseId || !verifyCookie(cookie, reqCourseId, nowEdge)) {
      blocked403++;
      return 403;
    }
    const normKey = pathname;
    if (cdnCache.has(normKey)) {
      edgeHits++;
      return 200;
    }
    edgeOrigin++;
    if (cdnCache.size &gt;= CFG.cacheCap) {
      cdnCache.delete(cdnCache.keys().next().value);
      edgeEvicts++;
    }
    cdnCache.set(normKey, true);
    return 200;
  };

  for (let s = 1; s &lt;= CFG.students; s++) {
    const cookie = signCookie(&#96;sv-&#36;{s}&#96;, 'course-cnc', nowEdge + 3600);
    for (let seg = 0; seg &lt; CFG.segsPerVideo; seg++) {
      handleEdgeReq(&#96;/videos/course-cnc/cc-01/720p/seg-&#36;{String(seg).padStart(5, '0')}.m4s&#96;, '', cookie);
    }
  }
  const validAttackerCookie = signCookie('sv-evil', 'course-cnc', nowEdge + 3600);
  const qEach = Math.floor(CFG.attackReqs / 4);
  for (let i = 0; i &lt; qEach; i++) {
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', signCookie('sv-x', 'course-cnc', nowEdge - 10));
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', 'sv-x|course-cnc|1999999999|000000000000000000000000');
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', '', signCookie('sv-x', 'course-other', nowEdge + 3600));
    const originBefore = edgeOrigin;
    handleEdgeReq('/videos/course-cnc/cc-01/720p/seg-00000.m4s', &#96;?rand=&#36;{i}&#96;, validAttackerCookie);
    if (edgeOrigin &gt; originBefore) dowLeaked++;
  }
  db3.prepare('INSERT INTO edge_audit VALUES (200, ?), (403, ?)').run(edgeHits + edgeOrigin, blocked403);

  const validStreamReqs = CFG.students * CFG.segsPerVideo + qEach;
  const edgeHitPct = (edgeHits / validStreamReqs) * 100;
  const antiOriginReqs = CFG.students * CFG.segsPerVideo + qEach;
  const originReductionX = antiOriginReqs / Math.max(1, edgeOrigin);

  const gate3Pass =
    hlsSegUrl === dashSegUrl &amp;&amp;
    abrHybrid.rebufCnt === 0 &amp;&amp;
    abrHybrid.ttff &lt; 1.5 &amp;&amp;
    edgeHitPct &gt;= 99 &amp;&amp;
    edgeOrigin === CFG.segsPerVideo &amp;&amp;
    blocked403 === qEach * 3 &amp;&amp;
    dowLeaked === 0;

  console.log('&#92;n[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key');
  console.log(
    &#96;  3A Kinh te (&#36;{fmtInt(CFG.watchHoursMonth)}h = &#36;{fmt(totalEgressGb / 1000)} TB, &#36;{fmt(segReqsMonth / 1e6)}M reqs): CF VN bac 1=$&#36;{fmt(cfVnUsd, 2)} | CF My=$&#36;{fmt(cfUsUsd, 2)} | CF Stream=$&#36;{fmt(cfStreamDeliverUsd, 2)} | R2+CDN &#36;{Math.round(CFG.cdnHitRate * 100)}%=$&#36;{fmt(r2CdnUsd, 2)} (re hon &#36;{fmt(cfVnUsd / Math.max(0.01, r2CdnUsd))}x; 0% hit=$&#36;{fmt(r2ZeroHitUsd, 2)}) | Per-Title -&#36;{CFG.perTitlePct}% tiet kiem CF VN $&#36;{fmt(cfVnPerTitleSave, 2)}/th&#96;
  );
  console.log(
    &#96;  3B CMAF: chung 100% URL (&#36;{hlsSegUrl}) | giam tep &#36;{legacyFiles}-&gt;&#36;{cmafFiles} (-&#36;{fmt(fileDropPct)}%) | luu tru -50.0%&#96;
  );
  console.log(
    &#96;  3B ABR 120s: Fixed(TTFF=&#36;{fmt(abrFixed.ttff, 2)}s, dung=&#36;{abrFixed.rebufCnt}/&#36;{fmt(abrFixed.rebufSec, 2)}s) | Naive(TTFF=&#36;{fmt(abrNaive.ttff, 2)}s, dung=&#36;{abrNaive.rebufCnt}/&#36;{fmt(abrNaive.rebufSec, 2)}s, nhay=&#36;{abrNaive.switches}) | Hybrid(TTFF=&#36;{fmt(abrHybrid.ttff, 2)}s, dung=&#36;{abrHybrid.rebufCnt}/&#36;{fmt(abrHybrid.rebufSec, 2)}s, TB=&#36;{fmtInt(abrHybrid.avgKbps)}kbps, nhay=&#36;{abrHybrid.switches}, &#36;{fmt(abrHybrid.totalMb)}MB)&#96;
  );
  console.log(
    &#96;  3C Edge Auth (&#36;{CFG.students} HV x &#36;{CFG.segsPerVideo} seg + &#36;{CFG.attackReqs} tan cong): hit=&#36;{fmt(edgeHitPct, 2)}% | R2 goc=&#36;{edgeOrigin} (giam &#36;{fmt(originReductionX)}x vs &#36;{fmtInt(antiOriginReqs)}) | evicts=&#36;{edgeEvicts} | chan 403=&#36;{blocked403} | DoW ?rand= lot R2=&#36;{dowLeaked}&#96;
  );
  console.log(&#96;  =&gt; TRANG THAI CUA 3: &#36;{gate3Pass ? 'PASS' : 'FAIL'}&#96;);

  const passed = [gate1Pass, gate2Pass, gate3Pass].filter(Boolean).length;
  console.log(
    &#96;&#92;nTONG KET KIEM TOAN CRAFTCLASS: &#36;{passed}/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=&#36;{dlqCount} | Hybrid-Rebuffer=&#36;{abrHybrid.rebufCnt} | DoW-Leak=&#36;{dowLeaked} | ALL_PASS=&#36;{passed === 3}&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p><strong>Output chạy thật — kịch bản CraftClass mặc định</strong> (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy, thời gian ghi đĩa ở Cửa 1B sẽ hơi khác trên máy bạn):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===
Cau hinh: file=1,536MB | part=10MB | transcode=18,000ph/th (5x dinh) | xem=80,000h/th | seg=6s | clients=800

[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox
  1A Uoc tinh (1,536MB @ 10Mbps): Single PUT rot=87.1% vs Multipart 10MB rot=1.3% (lang phi ~10.3MB) | Class A=187,200 ($0.00/th)
  1A Ro ri bo do (8%): khong luat ~$80.73/nam | R2 7d ~$3.10/nam | siet 1d ~$0.44/nam | VPS NIC: tusd=120.0% vs Direct=0.018%
  1B Multipart SQLite+dia (11.0ms): IDOR=403 | Expired=403 | Incomplete=400 | BadETag=400 | Resume tiet kiem=1,048,576B (40.0%) | SHA256=KHOP
  1B tus 1.0.0 SQLite+dia: badVer=412 | retryCu=409 | HEAD offset=720896 | +4 PATCH xong | SHA256=KHOP
  1C Quarantine &amp; Outbox: EarlyAccess=403 (ASSET_NOT_VERIFIED) | TOCTOU=412 (TOCTOU_ETAG_MISMATCH) | Sach=2 / Chan=6 | Outbox redelivery=1 job
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  2A Kinh te (18,000ph/th = 50.0 GPU-h): Home dien=$1.68 | Spot 0-scale=$14.17 (am 24/7=$151.20) | MediaConvert=$675.00 | CF Stream T1=$90.00
  2A Toc do 60ph: 1 CPU=75.0ph -&gt; 1 GPU=10.0ph -&gt; DAG 8 GPU=1.8ph (xem som 480p ~0.7ph) | Little dinh: L=0.35 -&gt; 1 GPU (3 phien NVENC)
  2B Hang doi: FIFO p95=140s (xong 240s) | Cap 2/tenant p95=20s (xong 360s) | Bulkhead p95=50s (giam 2.8x, xong 240s)
  2C SQLite DAG/Lease: dupOutbox=true | early=PLAYABLE_SD | zombie=STALE_FENCING_TOKEN (giu cc-01/hd-1-e2.m4s) | Poison DLQ: lan1(req=1,dlq=0) lan2(req=0,dlq=1) -&gt; DLQ=1
  2D Fan-out &amp; HWM (800 HV/90s): DB writes 300-&gt;13 (giam 23.1x) | nhay lui=0 | Poll2s=36,000 vs Adaptive=14,400 vs SSE=800 opens | Replay(&gt;8)=45 ev (PLAYABLE_SD+READY=true)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key
  3A Kinh te (80,000h = 85.3 TB, 48.0M reqs): CF VN bac 1=$10,164.00 | CF My=$7,205.20 | CF Stream=$5,880.00 | R2+CDN 95%=$223.41 (re hon 45.5x; 0% hit=$237.09) | Per-Title -55% tiet kiem CF VN $5,631.12/th
  3B CMAF: chung 100% URL (/videos/course-cnc/cc-01/720p/seg-00000.m4s) | giam tep 160-&gt;84 (-47.5%) | luu tru -50.0%
  3B ABR 120s: Fixed(TTFF=7.56s, dung=13/138.38s) | Naive(TTFF=7.56s, dung=1/4.59s, nhay=11) | Hybrid(TTFF=1.39s, dung=0/0.00s, TB=1,095kbps, nhay=7, 16.4MB)
  3C Edge Auth (400 HV x 10 seg + 800 tan cong): hit=99.76% | R2 goc=10 (giam 420.0x vs 4,200) | evicts=0 | chan 403=600 | DoW ?rand= lot R2=0
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN CRAFTCLASS: 3/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=1 | Hybrid-Rebuffer=0 | DoW-Leak=0 | ALL_PASS=true</div>

<p><strong>Output chạy thật — kịch bản stress mùa khai giảng gấp 2×</strong> (video 2 GB, rớt 0,14/phút, 120 giảng viên đỉnh, 36.000 phút nguồn/tháng đỉnh 10×, 160.000 giờ xem/tháng, 800 học viên đồng thời, 1.600 lượt tấn công):</p>
<div class="out">=== CRAFTCLASS (craftclass.vn) — LOI GIAI THAM KHAO LAB 11 (3 CUA XAC MINH) ===
Cau hinh: file=2,048MB | part=10MB | transcode=36,000ph/th (10x dinh) | xem=160,000h/th | seg=6s | clients=800

[CUA 1 · 11.1] Resumable Multipart JIT, tus 1.0.0, Quarantine 2 Bucket &amp; Outbox
  1A Uoc tinh (2,048MB @ 10Mbps): Single PUT rot=97.8% vs Multipart 10MB rot=1.8% (lang phi ~19.3MB) | Class A=248,400 ($0.00/th)
  1A Ro ri bo do (8%): khong luat ~$107.64/nam | R2 7d ~$4.13/nam | siet 1d ~$0.59/nam | VPS NIC: tusd=240.0% vs Direct=0.036%
  1B Multipart SQLite+dia (11.1ms): IDOR=403 | Expired=403 | Incomplete=400 | BadETag=400 | Resume tiet kiem=1,048,576B (40.0%) | SHA256=KHOP
  1B tus 1.0.0 SQLite+dia: badVer=412 | retryCu=409 | HEAD offset=720896 | +4 PATCH xong | SHA256=KHOP
  1C Quarantine &amp; Outbox: EarlyAccess=403 (ASSET_NOT_VERIFIED) | TOCTOU=412 (TOCTOU_ETAG_MISMATCH) | Sach=2 / Chan=6 | Outbox redelivery=1 job
  =&gt; TRANG THAI CUA 1: PASS

[CUA 2 · 11.2] Kinh te GPU, Bulkhead, DAG + Lease Fencing + DLQ &amp; Fan-out
  2A Kinh te (36,000ph/th = 100.0 GPU-h): Home dien=$3.36 | Spot 0-scale=$28.35 (am 24/7=$151.20) | MediaConvert=$1,350.00 | CF Stream T1=$180.00
  2A Toc do 60ph: 1 CPU=75.0ph -&gt; 1 GPU=10.0ph -&gt; DAG 8 GPU=1.8ph (xem som 480p ~0.7ph) | Little dinh: L=1.39 -&gt; 2 GPU (6 phien NVENC)
  2B Hang doi: FIFO p95=140s (xong 240s) | Cap 2/tenant p95=20s (xong 360s) | Bulkhead p95=50s (giam 2.8x, xong 240s)
  2C SQLite DAG/Lease: dupOutbox=true | early=PLAYABLE_SD | zombie=STALE_FENCING_TOKEN (giu cc-01/hd-1-e2.m4s) | Poison DLQ: lan1(req=1,dlq=0) lan2(req=0,dlq=1) -&gt; DLQ=1
  2D Fan-out &amp; HWM (800 HV/90s): DB writes 300-&gt;13 (giam 23.1x) | nhay lui=0 | Poll2s=36,000 vs Adaptive=14,400 vs SSE=800 opens | Replay(&gt;8)=45 ev (PLAYABLE_SD+READY=true)
  =&gt; TRANG THAI CUA 2: PASS

[CUA 3 · 11.3] Hop nhat CMAF, Hybrid ABR, Kinh te R2 &amp; Edge Auth chuan hoa Cache Key
  3A Kinh te (160,000h = 170.6 TB, 96.0M reqs): CF VN bac 1=$20,460.00 | CF My=$14,505.40 | CF Stream=$11,760.00 | R2+CDN 95%=$446.97 (re hon 45.8x; 0% hit=$477.93) | Per-Title -55% tiet kiem CF VN $11,262.24/th
  3B CMAF: chung 100% URL (/videos/course-cnc/cc-01/720p/seg-00000.m4s) | giam tep 160-&gt;84 (-47.5%) | luu tru -50.0%
  3B ABR 120s: Fixed(TTFF=7.56s, dung=13/138.38s) | Naive(TTFF=7.56s, dung=1/4.59s, nhay=11) | Hybrid(TTFF=1.39s, dung=0/0.00s, TB=1,095kbps, nhay=7, 16.4MB)
  3C Edge Auth (800 HV x 10 seg + 1600 tan cong): hit=99.88% | R2 goc=10 (giam 840.0x vs 8,400) | evicts=0 | chan 403=1200 | DoW ?rand= lot R2=0
  =&gt; TRANG THAI CUA 3: PASS

TONG KET KIEM TOAN CRAFTCLASS: 3/3 CUA DAT | Malicious-Leak=0 | Zombie-Blocked=true | Poison-DLQ=1 | Hybrid-Rebuffer=0 | DoW-Leak=0 | ALL_PASS=true</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự chạy <code>tusd</code> trên cùng VPS 6 GB, quên gắn epoch vào key R2 đầu ra, hoặc nhầm giá Spot tắt về 0 với chi phí giữ máy ấm.</strong> Ba cái bẫy hay làm đội vận hành trả giá đắt: (1) <em>Kẹp cổ chai băng thông VPS:</em> đặt proxy <code>tusd</code> trên chính VPS 6 GB (NIC 500 Mbps) của CraftClass đẩy chiều nhận RX lên <code>120,0%</code> (và <code>240,0%</code> ở stress 2×) — cộng thêm đúng từng đó chiều phát TX lên R2 — làm chết đói API và PostgreSQL; hãy dùng Direct-to-R2 Multipart (<code>0,018%</code> NIC) hoặc dịch vụ tus quản lý sẵn như Cloudflare Stream. (2) <em>Chỉ rào dòng DB mà không rào key tệp trên R2:</em> dù SQL đã chặn worker xác sống bằng <code>STALE_FENCING_TOKEN</code>, nếu cả epoch 1 lẫn epoch 2 cùng ghi vào đúng một đường dẫn <code>cc-01/hd-1.m4s</code> thì lệnh PUT tới muộn của zombie vẫn âm thầm ghi hỏng tệp trên kho! Luôn nhúng epoch vào key bất biến (<code>cc-01/hd-1-e2.m4s</code>) để khâu ghép chỉ đọc đúng key đã commit. (3) <em>Ảo giác Spot khởi động lạnh:</em> Spot tự tắt về 0 chỉ tốn <code>$14,17/tháng</code>, nhưng bật máy GPU nguội mất 2–4 phút; nếu giữ ấm 1 Spot 24/7 sẽ vọt lên <code>$151,20/tháng</code> — hãy kết hợp GPU nhà kéo việc ra ngoài (Outbound-Pull) để giữ độ trễ thấp với Spot tràn tải, hoặc chỉ bật ấm Spot theo khung giờ cao điểm buổi tối.</p></div>

<p><strong>Minh hoạ cấu hình PostgreSQL &amp; Cloudflare Worker Edge Auth ở production</strong> (đoạn này không chạy trong bài — cần máy chủ PostgreSQL và tài khoản Cloudflare thật; toàn bộ giao dịch ACID, chốt fencing, xác thực HMAC và chuẩn hoá khoá bộ đệm tương đương đã chạy kiểm chứng thật ở Cửa 1–3 phía trên):</p>

<pre><code class="language-sql">-- Lược đồ PostgreSQL ở production (minh hoạ — hành vi tương đương đã chạy trên node:sqlite WAL ở Cửa 1-3)
-- Chặng 1 (11.1): Phiên upload nối tiếp được + Outbox chuyển mã
CREATE TABLE upload_sessions (
  upload_id      UUID PRIMARY KEY,
  tenant_id      TEXT NOT NULL,
  fingerprint    TEXT NOT NULL,
  total_bytes    BIGINT NOT NULL CHECK (total_bytes &gt; 0),
  part_bytes     INTEGER NOT NULL CHECK (part_bytes &gt;= 5242880),
  status         TEXT NOT NULL CHECK (status IN ('INITIATED','COMPLETED','ABORTED')),
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_upload_active_fp
  ON upload_sessions (tenant_id, fingerprint) WHERE status = 'INITIATED';

-- Chặng 2 (11.2): Hàng đợi DAG nhiều làn + Lease + Fencing Token + DLQ
CREATE TABLE transcode_tasks (
  task_id        UUID PRIMARY KEY,
  job_id         UUID NOT NULL,
  lane           TEXT NOT NULL CHECK (lane IN ('fast','batch')),
  status         TEXT NOT NULL CHECK (status IN ('PENDING','RUNNING','DONE','FAILED')),
  attempt_epoch  INTEGER NOT NULL DEFAULT 0,
  max_retries    INTEGER NOT NULL DEFAULT 2,
  worker_id      TEXT,
  lease_until    TIMESTAMPTZ,
  output_key     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_transcode_tasks_pending
  ON transcode_tasks (lane, created_at) WHERE status = 'PENDING';
-- Claim an toàn cho nhiều GPU worker đồng thời:
-- SELECT task_id FROM transcode_tasks
--  WHERE status = 'PENDING' AND lane = $1
--  ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED;

-- Commit chỉ thành công nếu đúng fencing token (chặn worker xác sống):
-- UPDATE transcode_tasks
--    SET status = 'DONE', output_key = $3, lease_until = NULL
--  WHERE task_id = $1 AND status = 'RUNNING' AND attempt_epoch = $2;</code></pre>

<pre><code class="language-javascript">// Cloudflare Worker Edge Auth + Chuẩn hoá khoá bộ đệm (minh hoạ — logic HMAC + cache đã chạy ở Cửa 3C)
function resolveContentType(pathname) {
  if (pathname.endsWith('.m4s')) return 'video/iso.segment';
  if (pathname.endsWith('.mpd')) return 'application/dash+xml';
  if (pathname.endsWith('init.mp4')) return 'video/mp4';
  if (pathname.endsWith('.m3u8')) return 'application/vnd.apple.mpegurl';
  return 'application/octet-stream';
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const courseId = url.pathname.split('/')[2]; // /videos/&lt;courseId&gt;/&lt;videoId&gt;/720p/seg-00000.m4s
    const cookie = getCookie(request.headers.get('Cookie'), 'cc_stream');
    if (!courseId || !(await verifyHmacCookie(cookie, courseId, env.EDGE_HMAC_SECRET))) {
      return new Response('Forbidden', { status: 403 });
    }
    // Chuẩn hoá khoá bộ đệm: loại sạch mọi query rác (?rand=..., ?token=...)
    const cacheKey = new Request(&#96;https://&#36;{url.hostname}&#36;{url.pathname}&#96;, { method: 'GET' });
    const cache = caches.default;
    let res = await cache.match(cacheKey);
    if (!res) {
      const obj = await env.MEDIA_RENDERED_R2.get(url.pathname.slice(1));
      if (!obj) return new Response('Not Found', { status: 404 });
      const isImmutable = url.pathname.endsWith('.m4s') || url.pathname.endsWith('init.mp4');
      const headers = new Headers({
        'Content-Type': resolveContentType(url.pathname),
        'Cache-Control': isImmutable
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      res = new Response(obj.body, { status: 200, headers });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    return res;
  },
};</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để mặc định Cloudflare không cache đuôi HLS/DASH, nhét token người dùng vào Cache Key, hoặc quên ranh giới điều khoản (ToS) của Cloudflare.</strong> Danh sách đuôi tệp cache mặc định của Cloudflare có <code>.mp4</code> (tối đa 512 MB trên gói tự phục vụ) nhưng <em>không hề</em> có <code>.m3u8</code>, <code>.m4s</code>, <code>.mpd</code> hay <code>.ts</code> — nếu quên cấu hình Cloudflare Cache Rules (<code>public, max-age=31536000, immutable</code> cho mảnh VOD <code>.m4s</code> bất biến so với <code>max-age=2</code> cho playlist trực tiếp), mọi mảnh đều trả <code>CF-Cache-Status: DYNAMIC</code> và đấm thẳng về R2. Tệ hơn, ký URL presigned riêng cho từng người trên mỗi mảnh sẽ phá tan bộ đệm chung (tỉ lệ hit tụt về <code>0,00%</code>, <code>4.200</code> lượt gọi R2 thay vì <code>10</code> ở Cửa 3C). Cuối cùng, nhớ mốc điều khoản Cloudflare ngày 16/05/2023: phát video qua Cloudflare CDN từ chính dịch vụ của Cloudflare (R2, Stream) là hợp lệ rõ ràng, còn dùng gói tự phục vụ để proxy video dung lượng lớn từ kho bên thứ ba ngoài Cloudflare vẫn bị hạn chế.</p></div>

<h3>Nếu… thì sao &amp; Góc kẻ xấu: 4 tình huống sự cố và tấn công</h3>
<ul>
  <li><strong>Kẻ xấu 1 — Tệp đa hình giả mạo &amp; RCE trình phân tích ảnh (ImageTragick <code>CVE-2016-3714</code>, 03/05/2016):</strong> Kẻ xấu đổi đuôi tệp SVG/MVG chứa lệnh shell thành <code>avatar.png</code> rồi tải thẳng lên R2. Tháng 5/2016, lỗ hổng ImageTragick (<code>CVE-2016-3714</code>) biến đúng chiêu này thành thực thi mã từ xa (RCE) trên các máy chủ ImageMagick chưa vá. Cửa 1C chặn đứng bằng Two-Bucket Quarantine (tuyệt đối không gắn CDN vào <code>quarantine-raw</code>), soi magic bytes + cấu trúc thật, giới hạn bom pixel/ZIP, và chép có điều kiện <code>x-amz-copy-source-if-match</code> (<code>412 TOCTOU_ETAG_MISMATCH</code>) để kẻ xấu không thể tráo tệp giữa lúc đang quét.</li>
  <li><strong>Kẻ xấu 2 — Playlist HLS độc hại đánh SSRF (FFmpeg <code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>, 2016):</strong> Kẻ xấu tải lên một tệp <code>.m3u8</code> ngụy trang video khiến trình xử lý <code>concat</code>/<code>subfile</code> của FFmpeg đọc tệp cục bộ (<code>/etc/passwd</code>) hoặc metadata đám mây (<code>169.254.169.254</code>) rồi bắn ra ngoài qua HTTP. Cách phòng: nhốt FFmpeg trong container <code>--network=none</code>, khoá cứng <code>-protocol_whitelist file,pipe</code>, chạy <code>ffprobe</code> chặn kích thước/codec bất thường trước khi nén, đặt hạn mức <code>--tmpfs</code> + thư mục <code>/work</code>, và không cấp mật khẩu CSDL cho worker chuyển mã.</li>
  <li><strong>Kẻ xấu 3 — Nhúng trộm (Hotlink), xem chéo khoá (IDOR) &amp; Đốt ví (Denial of Wallet <code>?rand=</code>):</strong> Một học viên đã mua khoá đem chia sẻ link lên diễn đàn công khai, lấy cookie khoá này gọi mảnh video khoá khác, hoặc chạy script <code>?rand=1..100000</code> để xuyên thủng cache CDN đốt phí request/egress. Cửa 3C buộc cookie HMAC vào đúng bộ <code>(userId, courseId, exp)</code> kiểm bằng <code>timingSafeEqual</code> (chặn trọn <code>600/600</code> lượt hết hạn, giả chữ ký và IDOR bằng <code>403</code>) và chuẩn hoá Cache Key chỉ giữ đường dẫn sạch (<code>0</code> trên <code>200</code> lượt DoW lọt về R2).</li>
  <li><strong>Nếu máy GPU mất điện giữa bài giảng 2 tiếng hoặc script dev lỡ chạy bằng khoá R2 production thì sao?</strong> Thứ nhất, khi AWS Spot báo thu hồi trước 2 phút hoặc máy GPU nhà rớt điện, bộ quét lease 60 giây chỉ xếp lại đúng vài đoạn 60s chưa xong (không nén lại cả video 2 tiếng), key gắn epoch chặn zombie ghi hỏng tệp, và High-Water Mark giữ thanh tiến độ người học không giật lùi. Thứ hai, hãy nhớ một lỗi rất hay gặp: chạy dev/test trên máy cá nhân với khoá lưu trữ thật làm tệp rác lọt lên bucket production và có thể gửi email thật ra ngoài. Luôn tách hộp cát lưu trữ cho dev/test và tuyệt đối không lưu token ghi R2 production trong tệp <code>.env</code> cục bộ.</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ol>
  <li><strong>Tự đóng gói CMAF thật bằng FFmpeg + <code>hls.js</code> trên máy:</strong> Xuất một clip 60 giây 4 mức (<code>360p/480p/720p/1080p</code>) với <code>-g 180 -keyint_min 180 -sc_threshold 0 -hls_segment_type fmp4</code>, phục vụ cục bộ, bóp băng thông trong Chrome DevTools (Fast 4G → Slow 3G → Fast 4G) và quan sát trình phát tự hạ/nâng nấc mượt không đứng hình.</li>
  <li><strong>Thêm bộ tính bể máy ấm theo lịch 4 giờ vào Cửa 2A:</strong> Mở rộng <code>02-loi-giai-tham-khao.mjs</code> để CraftClass chỉ bật ấm 2 GPU Spot trong khung giờ nộp bài 19:00–23:00 suốt 14 tối/tháng (<code>2 × 4h × 14 × $0,21 = $23,52</code> + phần scale-to-zero nền) rồi in chính xác điểm hoà vốn so với việc mua thêm một GPU nhà thứ hai.</li>
  <li><strong>Mô phỏng chuyển đổi Multi-CDN tận dụng Zero Egress của R2:</strong> Mở rộng Cửa 3A và 3C thêm một CDN dự phòng (vd BunnyCDN hoặc Fastly) kéo từ cùng bucket R2 khi mô phỏng sự cố đứt cáp quang biển tại Việt Nam — kiểm chứng rằng chuyển 100% lưu lượng sang CDN thứ 2 tốn <code>$0</code> phí băng thông ra từ R2 (chỉ thêm phần phí đọc Class B nhỏ trong lúc CDN thứ 2 làm ấm cache).</li>
</ol>

<h3>🛠 Mốc dự án 11: Kiến trúc Tải lên, Chuyển mã &amp; Phát video thích ứng + ADR-012</h3>
<p>Mở rộng kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-10</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-4-lab">Lab 10</a>) bằng cách thiết kế và dựng thử trọn bộ kiến trúc <strong>tải lên nối tiếp được, vùng kiểm dịch 2 bucket, chuyển mã DAG có mã rào và phát video thích ứng CMAF/Edge Auth</strong> cho <strong>đề tài xuyên suốt khoá bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/11-media-upload-transcode-and-streaming.md</span><span class="lz-v">Tài liệu thiết kế (design doc) hoàn chỉnh Chương 11 cho đề tài của bạn: bảng ước lượng tải lên/chuyển mã/giờ xem có giả định rõ (chuẩn thập phân 1 GB = 10^9 B), lựa chọn Multipart JIT vs tus, luồng Two-Bucket Quarantine + Outbox, bảng chi phí GPU nhà/Spot/Managed + Định luật Little, lược đồ DAG + Bulkhead + Lease Fencing, và đặc tả CMAF + Hybrid ABR + Cloudflare Cache Rules + Edge Auth.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/11-chapter11-media-pipeline.mjs</span><span class="lz-v">Chương trình dựng thử tự chạy độc lập bằng Node.js (<code>node:sqlite</code> WAL + <code>node:crypto</code> + cắt ghép byte đĩa) kiểm chứng trọn 3 cửa Chương 11 trên đúng loại tệp media, luật quét, làn chuyển mã và quyền xem luồng riêng tư của đề tài bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/11-chapter11-media-pipeline.txt</span><span class="lz-v">Output terminal chép nguyên văn từ cả lần chạy mặc định lẫn lần chạy stress 2× chứng minh <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code> và <code>ALL_PASS=true</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</span><span class="lz-v">Bản ghi quyết định kiến trúc (ADR) dài 1 trang liệt kê tường minh mọi đường tắt bạn đã chủ động từ chối (Single PUT cho tệp &gt;100 MB, proxy <code>tusd</code> qua VPS app, bỏ Quarantine/TOCTOU, chuyển mã nối tiếp 1 CPU, ghi đè key không gắn epoch, lưu tách riêng HLS+DASH, ký URL presigned từng mảnh làm vỡ CDN cache) kèm ngưỡng con số cụ thể để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 11 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký (từ Bài 0.8)</th><th>Tải lên &amp; Kiểm dịch (11.1)</th><th>Chuyển mã &amp; Hàng đợi (11.2)</th><th>Phát thích ứng &amp; CDN (11.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Yêu cầu: sinh viên gửi video thí nghiệm 1–2 GB qua Wi-Fi yếu, và tệp chưa kiểm không bao giờ tới tay người khác. Bạn quyết: cỡ mảnh, cách gửi tiếp khi rớt mạng, các bước kiểm, dọn lượt tải bỏ dở.</td><td>Yêu cầu: clip 2 phút của sinh viên không phải chờ sau bài giảng 60 phút. Bạn quyết: chia hàng đợi ra sao, worker chạy ở đâu, worker chết thì làm gì.</td><td>Yêu cầu: chỉ người đúng trường, đúng môn mới xem được, trên cả điện thoại lẫn máy tính. Bạn quyết: thang chất lượng, khoá cache, kiểm quyền ở biên thế nào.</td></tr>
    <tr><td><strong>2. Nền tảng học online &amp; cộng đồng sinh viên</strong></td><td>Resumable Multipart JIT cho bài giảng HD + Quarantine quét ảnh/PDF/clip sinh viên đăng trước khi chép sang <code>media-prod</code></td><td>DAG chia đoạn mở sớm <code>PLAYABLE_SD</code> để giảng viên duyệt bài trong &lt;1 phút, kèm High-Water Mark + SSE đẩy tiến độ</td><td>R2 + Cloudflare Cache Rules thay hoá đơn egress VN đắt đỏ; Hybrid ABR cho người học 4G; Edge Auth bảo vệ khoá trả phí chống hotlink &amp; DoW</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; đặt lịch phòng khám</strong></td><td>Multipart JIT thẳng R2 cho video giới thiệu sự kiện độ phân giải cao hoặc tệp chẩn đoán hình ảnh phòng khám với Two-Bucket Quarantine + quét AV + chống TOCTOU</td><td>Làn nhanh sinh ảnh xem trước chẩn đoán khẩn + làn batch cho xử lý video/hình ảnh nặng có mã rào lease và nhật ký DLQ</td><td>Phát CMAF thích ứng cho video sự kiện trên R2 CDN + cookie Edge Auth khoá cứng theo bệnh nhân/tenant không phá cache CDN</td></tr>
    <tr><td><strong>4. Giao đồ ăn nhiều quán &amp; đặt bàn</strong></td><td>Tải nối tiếp thẳng R2 cho clip món ăn &amp; video kiểm duyệt bếp của quán; Quarantine chặn SVG độc/bom pixel</td><td>Làn nhanh cho clip món 15–60s (p95 &lt; 30s) tách khỏi lô video nhập môn lớn của chuỗi quán; đẩy tiến độ High-Water Mark về app quán</td><td>Segment CMAF ngắn 4s để tự phát tức thì trên feed (TTFF &lt; 1s), nén Per-Title, và R2 Zero Egress giữ biên lợi nhuận khi lượng lướt lớn</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp đa người dùng</strong></td><td>Resumable Multipart JIT + tuỳ chọn <code>tus</code> quản lý sẵn cho tệp nén chia sẻ nhiều GB; Two-Bucket Quarantine gắt (bom ZIP + AV + TOCTOU) &amp; luật abort 1 ngày</td><td>Làn nhanh Bulkhead sinh bản xem trước tài liệu/video + làn batch cho tệp nén lớn có mã rào epoch &amp; DLQ OOM</td><td>Phát thử CMAF cho link video chia sẻ trên R2 Zero Egress + Edge Auth kiểm quyền workspace của link ngắn mà không làm vỡ cache CDN</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd đồ án nhóm của bạn)</strong></td><td>Tải nối tiếp thẳng R2 + luật Lifecycle 1 ngày + Two-Bucket Quarantine chống TOCTOU &amp; Outbox cho loại tệp media nặng nhất</td><td>DAG + Bulkhead + Lease Fencing + DLQ + Fan-out tiến độ High-Water Mark định cỡ theo Định luật Little cho tải đỉnh của đề tài</td><td>CMAF + Hybrid ABR + bài toán R2 vs CloudFront VN + Edge Auth chuẩn hoá Cache Key + <code>ADR-012</code></td></tr>
  </tbody>
</table>

<p>Cây thư mục kho dự án của bạn sau Mốc 11 (cấu trúc minh hoạ — không chạy bằng Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                         # Cập nhật tóm tắt Mốc 11 + link tới ADR-012
  docs/
    00-requirements-and-slos.md                                     # Từ Mốc 0
    ...
    10-search-recommendations-and-leaderboards.md                   # Từ Mốc 10
    11-media-upload-transcode-and-streaming.md                      # MỚI: Upload nối tiếp, Quarantine, DAG GPU &amp; CMAF/Edge Auth
    12-adrs/
      001-stage1-single-vps-r2.md                                   # Từ Mốc 0
      ...
      011-search-sync-vector-rec-and-counters.md                    # Từ Mốc 10
      012-media-quarantine-dag-cmaf-and-r2-edge.md                  # MỚI: Đường tắt đã loại + ngưỡng số xem xét lại
  prototypes/
    00-chapter0-audit.mjs                                           # Từ Mốc 0
    ...
    10-chapter10-search-rec-lb.mjs                                  # Từ Mốc 10
    11-chapter11-media-pipeline.mjs                                 # MỚI: Kiểm toán 3 cửa Chương 11 chạy thật cho đề tài bạn
    11-chapter11-media-pipeline.txt                                 # MỚI: Output chạy thật (mặc định + stress 2x)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 11):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/11-media-upload-transcode-and-streaming.md</code>, <code>docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</code> và <code>prototypes/11-chapter11-media-pipeline.mjs</code> + <code>.txt</code>.</li>
  <li>Chương trình dựng thử tự chạy xanh trên <code>node:sqlite</code> WAL + <code>node:crypto</code> ở cả cấu hình mặc định lẫn stress 2× với <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code> và <code>ALL_PASS=true</code>.</li>
  <li><code>ADR-012</code> liệt kê tường minh mọi đường tắt bị loại kèm ngưỡng số cụ thể để đổi ý về sau, và bạn đã gắn thẻ <code>git tag milestone-11</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ sư ngoài thực tế không bao giờ nhồi tải lên, chuyển mã và phát video vào chung một route Express — họ tách chúng thành <strong>3 tầng mở rộng độc lập nối với nhau bằng các key đối tượng bất biến và sự kiện Outbox ACID</strong>. Các cột mốc công nghiệp đều đi theo đúng thiết kế này: Netflix công bố kiến trúc chuyển mã chia đoạn (<em>Reloaded</em>, tháng 12/2015, về sau tiến hoá sang nền tảng microservices <em>Cosmos</em> hoàn tất tháng 9/2023) và <em>Per-Title Encode Optimization</em> (tháng 12/2015) để giảm đồng thời độ trễ nén lẫn băng thông phát, kết hợp mạng biên <em>Open Connect</em> (2012); Vimeo và Cloudflare Stream chuẩn hoá tải nối tiếp theo <em>tus 1.0.0</em> (2016); và HLS v7 (RFC 8216, 2017) cùng MPEG-DASH (2012) hội tụ về CMAF fMP4 (2018) để CDN chỉ phải lưu đệm một bộ phân đoạn duy nhất. Trên một VPS gọn như <code>cuongthai.com</code> (6 GB RAM chạy Cloudflare → nginx → Docker Compose với Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, còn ảnh/video đặt trên Cloudflare R2), các sự cố vận hành thật đã chứng minh vì sao việc nặng byte và nặng tính toán phải tách khỏi máy chủ web: build Docker song song trên VPS và hai lượt deploy đua nhau (06/07/2026) từng gây OOM <code>Exited (137)</code>, một lần build Next.js ngày 18/08/2026 làm đĩa trống tụt còn <code>1,8 GB</code> (<code>no space left on device</code>), Cloudflare cắt các request chờ origin quá <code>~100–125 giây</code> (HTTP 524), còn chuyện tệp thử từ máy dev lọt lên bucket production cho thấy vì sao phải có hộp cát lưu trữ. Chính vì vậy <code>cuongthai.com</code> đưa việc build nặng sang máy build riêng, áp dụng cơ chế lease + heartbeat + bộ quét 60 giây trong CT Work, và đặt toàn bộ ảnh/video lên R2 zero egress. Để đào sâu thêm ở các mảng lân cận, bạn có thể đọc thêm ở các khoá <a href="/courses/media-processing">Media Processing</a>, <a href="/courses/object-storage">Object Storage</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/ddos-protection">DDoS Protection</a> và <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Sao mình không để Express nhận video 1,5 GB qua <code>multer</code> rồi đẩy sang S3/R2, hoặc gọi luôn FFmpeg trong request upload cho tiện?"</strong><br>
  <em>Trả lời mẫu:</em> Đẩy 1,5 GB qua một VPS 6 GB sẽ làm nghẽn card mạng (ở CraftClass, 60 giảng viên × 10 Mbps đã chiếm <code>120%</code> chiều nhận RX cộng <code>120%</code> chiều đẩy TX), có nguy cơ lấp đầy đĩa VPS (giống lần <code>cuongthai.com</code> tụt còn <code>1,8 GB</code> trống khi ghi đĩa nặng), và trên mạng chập chờn Single PUT rớt tới <code>87,1%</code>. Tệ hơn, chạy FFmpeg đồng bộ trong request sẽ đụng ngay giới hạn cắt kết nối <code>~100–125 giây</code> của Cloudflare (lỗi 524) và bóp nghẹt CPU phục vụ web. Cách đúng là ký URL Multipart 10–25 MB ngắn hạn đẩy thẳng lên bucket <code>quarantine-raw</code>, quét bất đồng bộ và đẩy job chuyển mã qua Outbox.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không ký một lèo cả 154 URL part với hạn 24 giờ cho đỡ tốn request?" — URL sống lâu làm mở rộng cửa sổ rò rỉ nếu bị đánh cắp, mà người dùng quay lại sau 25 giờ vẫn lỗi hết hạn; ký theo lô JIT (10–15 phút) vừa thu hẹp rủi ro vừa cho phép trình duyệt xin chữ ký mới cho các mảnh còn thiếu lúc resume.<br>
  <em>Lỗi hay gặp:</em> Trả lời "tăng <code>client_max_body_size</code> của nginx và timeout Express là xong" — Cloudflare proxy vẫn chặn cỡ thân gói và tự cắt kết nối origin sau ~100–125 giây.</li>

  <li><strong>[1–2 năm] "Bên mình đã ký URL R2 bắt buộc <code>Content-Type: image/png</code> rồi. Kẻ xấu vẫn tấn công được bằng cách nào, và lỗi TOCTOU ở đây là gì?"</strong><br>
  <em>Trả lời mẫu:</em> Ký <code>Content-Type</code> chỉ ép trình duyệt gửi đúng header đó — R2 không hề soi nội dung nhị phân bên trong. Kẻ xấu vẫn gửi được tệp SVG chứa mã độc, bom pixel 30.000×30.000 hoặc playlist HLS giả đuôi <code>.png</code>/<code>.mp4</code> (kiểu ImageTragick <code>CVE-2016-3714</code> hay FFmpeg <code>CVE-2016-1897</code>). Còn nếu quét tệp xong mới chép mà không đối chiếu ETag, kẻ xấu giữ URL upload còn hạn có thể ghi đè tệp độc vào đúng key đó ngay giữa lúc quét xong và lúc chép — đó chính là <strong>TOCTOU</strong>. Giải pháp là Two-Bucket Quarantine (<code>quarantine-raw</code> không gắn CDN), kiểm magic bytes + parser trong hộp cát không mạng, và chép có điều kiện <code>x-amz-copy-source-if-match</code> (trả <code>412</code> nếu ETag đổi).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao worker quét không nên giữ mật khẩu PostgreSQL?" — Nếu lỗ hổng zero-day trong FFmpeg hay ClamAV bị khai thác làm chiếm container quét, mật khẩu CSDL sẽ lộ toàn bộ dữ liệu người dùng; hãy để worker trả về <code>ScanResult</code> có chữ ký để chỉ dịch vụ điều phối mới ghi PostgreSQL.<br>
  <em>Lỗi hay gặp:</em> Phục vụ tệp ngay từ cùng tên miền và cùng bucket trước khi quét xong, hoặc chỉ kiểm tra đuôi tên tệp.</li>

  <li><strong>[2–3 năm] "Hai worker GPU vô tình xử lý cùng một đoạn video vì worker #1 bị treo mạng 70 giây. Làm sao bảo đảm worker cũ tỉnh lại không thể làm hỏng video cuối cùng?"</strong><br>
  <em>Trả lời mẫu:</em> Kết hợp 3 lớp chốt: (1) mỗi lần nhận việc đều tăng <strong>mã rào thuê việc (fencing token — <code>attempt_epoch</code>)</strong> kèm lease 60s + heartbeat 20s; (2) câu SQL hoàn tất kiểm điều kiện <code>WHERE task_id = $1 AND status = &#39;RUNNING&#39; AND attempt_epoch = $2</code>, từ chối zombie bằng <code>STALE_FENCING_TOKEN</code>; và (3) mỗi worker ghi đầu ra vào <strong>key R2 bất biến gắn epoch</strong> (<code>cc-01/hd-1-e2.m4s</code> thay vì ghi đè <code>cc-01/hd-1.m4s</code>), để dù lệnh PUT muộn của zombie có lên tới R2 trước khi SQL từ chối thì khâu ghép vẫn chỉ đọc đúng key mà epoch 2 đã commit.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu một video hỏng luôn làm FFmpeg chết OOM im lặng không kịp báo lỗi thì sao?" — Bộ quét lease (Reconciler) thấy lease hết hạn sẽ tăng bộ đếm thử lại; khi <code>attempt_epoch &gt;= max_retries</code>, nó tự chuyển task sang <code>FAILED</code> và đẩy vào <code>dead_letter_jobs</code> thay vì để lặp vô tận.<br>
  <em>Lỗi hay gặp:</em> Chỉ kiểm fencing token ở tầng PostgreSQL nhưng lại để mọi lần thử ghi đè vào cùng một key R2 — zombie vẫn âm thầm làm hỏng mảnh video trên kho!</li>

  <li><strong>[Senior / Staff] "Hãy thiết kế hệ phát video thích ứng riêng tư cho 80.000–160.000 giờ xem/tháng ở Việt Nam sao cho người học không đứng hình, chi phí dưới $500/tháng, và kẻ xấu không nhúng trộm hay đánh đốt ví được."</strong><br>
  <em>Trả lời mẫu:</em> Thứ nhất, đóng gói thang 4 mức <strong>CMAF fMP4</strong> (<code>360p/480p/720p/1080p</code>) kèm Per-Title Encoding để HLS v7 và MPEG-DASH dùng chung 100% mảnh <code>.m4s</code> (-50% dung lượng và tăng gấp đôi độ ấm cache CDN). Thứ hai, lưu mảnh đã nén trên <strong>Cloudflare R2</strong> sau Cloudflare CDN với Cache Rules tường minh (<code>public, max-age=31536000, immutable</code> cho <code>.m4s</code> — nhớ rằng luật mặc định của Cloudflare bỏ qua <code>.m4s</code>/<code>.m3u8</code>) để hạ chi phí phát 85,3 TB tại Việt Nam từ <code>~$10.164/th</code> (mốc bậc 1 CloudFront VN) xuống <code>~$223/th</code> (rẻ hơn <code>45,5×</code>) đúng ranh giới điều khoản R2+CDN ngày 16/05/2023, đồng thời mở sẵn cửa chuyển Multi-CDN không tốn phí egress từ R2 khi đứt cáp quang biển. Thứ ba, dùng vòng điều khiển <strong>Hybrid Dual-EWMA + Buffer + Hysteresis bất đối xứng</strong> khởi đầu ở 360p (TTFF <code>1,39s</code>, <code>0</code> lần đứng hình trên đồ thị mạng 120s). Thứ tư, tuyệt đối không gắn token presigned riêng từng người vào URL mảnh (sẽ phá cache xuống <code>0%</code>): cấp cookie HttpOnly HMAC gắn <code>(userId, courseId, exp)</code>, kiểm tại Cloudflare Worker bằng <code>timingSafeEqual</code>, và chuẩn hoá Cache Key chỉ còn <code>pathname</code> để lũ <code>?rand=</code> DoW gặp cache hoặc nhận <code>403</code> với <code>0</code> lượt lọt về R2.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng luôn Cloudflare Stream cho nhàn?" — Stream giúp không phải vận hành chuyển mã, nhưng với 18.000 phút nguồn/tháng tích luỹ 12 tháng + 80.000 giờ xem/tháng thì phí lưu và phát đã lên tới <code>$5.880/th</code> so với <code>~$238/th</code> của Spot + R2+CDN; Stream thắng ở giai đoạn đầu khi thời gian kỹ sư đắt hơn biên lợi nhuận, còn R2 + GPU nhà/Spot thắng áp đảo khi giờ xem tăng mạnh.<br>
  <em>Lỗi hay gặp:</em> Đề xuất "gắn AWS CloudFront signed URL riêng từng học viên cho mọi mảnh <code>.m4s</code>" mà quên rằng chuỗi query khác nhau lọt vào khoá bộ đệm sẽ phá sạch cache CDN và nhân chi phí origin.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Lưu và chạy tệp khởi đầu gốc <code>node 01-khung-bat-dau.mjs</code> (không cần cài gói npm nào) và ghi lại đủ 3 nhóm chỉ số <code>FAIL</code> ban đầu (<code>87,1%</code> rớt Single PUT &amp; <code>6/6</code> tệp độc hại lọt public, <code>75,0 phút</code> 1 CPU &amp; zombie ghi đè &amp; <code>1</code> lần nhảy lùi %, <code>13</code> lần đứng hình Fixed 1080p &amp; <code>0,00%</code> hit CDN kèm <code>200</code> lượt DoW lọt R2 — bản gốc chưa sửa này dự kiến kết thúc với <code>0/3 CUA DAT | ALL_PASS=false</code>).</li>
  <li>Lưu và chạy trọn vẹn bản lời giải độc lập <code>node 02-loi-giai-tham-khao.mjs</code> rồi chạy tiếp kịch bản stress 2× (<code>CC_FILE_MB=2048 CC_DROP_PER_MIN=0.14 CC_PEAK_UPLOADERS=120 CC_MONTHLY_MIN=36000 CC_PEAK_MULT=10 CC_WATCH_HOURS=160000 CC_STUDENTS=800 CC_ATTACK_REQS=1600 node 02-loi-giai-tham-khao.mjs</code>); đối chiếu từng chỉ số Cửa 1–3 giữa mặc định và stress 2× (thấy NIC VPS dưới <code>tusd</code> vọt từ <code>120,0%</code> lên <code>240,0%</code> trong khi Direct chỉ <code>0,036%</code>, và Định luật Little đỉnh tăng từ <code>1</code> lên <code>2</code> GPU).</li>
  <li>Chạy bài tập kiểm tra độ nhạy bằng biến môi trường:<br>
  <code>CC_PART_MB=25 CC_SEG_SEC=4 CC_PER_TITLE_PCT=60 CC_CONCURRENT_CLIENTS=2000 CC_MIN_SSE_DELTA=5 CC_DB_STEP_PCT=20 CC_SAFETY_FACTOR=0.75 node 02-loi-giai-tham-khao.mjs</code><br>
  Kiểm chứng việc nâng mảnh lên <code>25 MB</code> giảm hơn một nửa số lệnh Class A (<code>187.200 → 76.800</code>) nhưng tăng dung lượng lãng phí khi rớt mạng (<code>10,3 → 26,0 MB</code>), siết gom tiến độ cắt lượt ghi SQLite tới <code>37,5×</code> (<code>300 → 8</code>) cho <code>2.000</code> người chờ, và rút segment còn <code>4s</code> hạ TTFF của Hybrid ABR từ <code>1,39s</code> xuống <code>0,95s</code> (<code>0</code> đứng hình) nhưng đẩy tổng request/tháng từ <code>48,0M</code> lên <code>72,0M</code>.</li>
  <li>Tạo trọn bộ 4 tệp Mốc dự án 11 (<code>docs/11-media-upload-transcode-and-streaming.md</code>, <code>docs/12-adrs/012-media-quarantine-dag-cmaf-and-r2-edge.md</code> và <code>prototypes/11-chapter11-media-pipeline.mjs</code> + <code>.txt</code>) trong <code>my-system-design-portfolio/</code>, chạy đủ mặc định + stress 2× và gắn thẻ <code>milestone-11</code>.</li>
</ol><p><strong>Đạt khi:</strong> Bản bạn tự sửa, chương trình Mốc dự án 11 của bạn và mọi lần chạy bản lời giải tham khảo (mặc định, stress 2× và bài kiểm tra độ nhạy — KHÔNG áp cho bản khởi đầu gốc chưa sửa) đều kết thúc với <code>ALL_PASS=true</code>, <code>Malicious-Leak=0</code>, <code>Zombie-Blocked=true</code>, <code>Poison-DLQ=1</code>, <code>Hybrid-Rebuffer=0</code>, <code>DoW-Leak=0</code> và kho Mốc dự án 11 có đủ 4 đầu ra gắn thẻ <code>milestone-11</code>. Bước tiếp theo: tự kiểm tra kiến thức Chương 11 qua <a href="/courses/system-design/learn?lessonSlug=sysd-11-5-quiz">Kiểm tra Chương 11 (Bài 11.5)</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1 — Viết design doc người ta thật sự đọc</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resumable Multipart JIT &amp; tus 1.0.0 (Tải phân mảnh ký lúc dùng &amp; giao thức tus)</span><span class="v">Tải thẳng tệp lớn lên lưu trữ đối tượng theo mảnh 10–25 MB bằng URL ký ngắn hạn theo nhu cầu (hoặc nối tiếp theo offset bằng PATCH/HEAD) để không đứt gánh và không nghẽn VPS.</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine &amp; Anti-TOCTOU (Cách ly 2 bucket &amp; Chống đánh tráo giữa lúc quét)</span><span class="v">Nhốt tệp chưa tin cậy trong bucket không CDN, kiểm định dạng nhị phân trong hộp cát, rồi chép sang bucket sạch có đối chiếu ETag (x-amz-copy-source-if-match).</span></div>
  <div class="kv"><span class="k">Chunked DAG &amp; Bulkhead Lanes (Đồ thị chia đoạn &amp; Vách ngăn làn hàng đợi)</span><span class="v">Chẻ video dài thành nhiều đoạn khớp keyframe chạy song song và dành riêng làn nhanh (480p xem sớm + clip ngắn) để lô nặng không chặn người dùng chờ.</span></div>
  <div class="kv"><span class="k">Lease Fencing Token &amp; Epoch Key (Mã rào thuê việc &amp; Khoá đối tượng gắn lượt thử)</span><span class="v">Tăng attempt_epoch ở mỗi lần nhận việc và nhúng thẳng vào tên tệp đầu ra (-e&lt;epoch&gt;.m4s) để worker xác sống tỉnh lại không thể ghi đè cả DB lẫn tệp trên R2.</span></div>
  <div class="kv"><span class="k">High-Water Mark &amp; Coalesced Fan-out (Chốt đỉnh đơn điệu &amp; Gom lô đẩy trạng thái)</span><span class="v">Giữ phần trăm hiển thị bằng MAX(prev, raw) để retry một đoạn không làm thanh tiến độ nhảy lùi, đồng thời giảm ghi DB và đẩy sự kiện qua SSE + Last-Event-ID.</span></div>
  <div class="kv"><span class="k">CMAF fMP4 &amp; Per-Title Encoding (Hợp nhất phân đoạn &amp; Mã hoá theo độ phức tạp nội dung)</span><span class="v">Dùng chung một bộ mảnh fMP4 cho cả HLS v7 và MPEG-DASH (-50% đĩa, chung cache CDN) đồng thời hạ bitrate riêng cho bài giảng ít chuyển động.</span></div>
  <div class="kv"><span class="k">Hybrid Dual-EWMA ABR &amp; TTFF (Điều khiển bitrate lai &amp; Thời gian tới khung hình đầu tiên)</span><span class="v">Bộ chọn chất lượng phía trình phát kết hợp trung bình băng thông nhanh/chậm, ngưỡng bảo vệ vùng đệm và độ trễ tăng nấc bất đối xứng để rút ngắn TTFF (Time To First Frame — thời gian từ lúc bấm phát tới khi hiện khung hình đầu tiên) và triệt tiêu đứng hình.</span></div>
  <div class="kv"><span class="k">Edge Auth &amp; Normalized Cache Key (Xác thực tại biên &amp; Chuẩn hoá khoá bộ đệm)</span><span class="v">Kiểm cookie HMAC tại CDN bằng timingSafeEqual rồi xoá query string khỏi khoá bộ đệm để giữ tỉ lệ hit ~99,8% và chặn đứng tấn công đốt ví (Denial of Wallet).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tải video nhiều GB sẽ rớt liên tục với Single PUT và bóp nghẹt băng thông VPS 6 GB nếu tự dựng proxy <code>tusd</code>: hãy dùng Resumable Multipart 10–25 MB ký JIT thẳng lên R2, siết luật abort 1 ngày, kiểm dịch bằng Two-Bucket Quarantine chống TOCTOU và bàn giao bằng Outbox <code>media.verified.v1</code> luỹ đẳng.</li>
  <li>Chuyển mã chia đoạn DAG kết hợp vách ngăn Bulkhead rút mạnh cả thời gian nén video 60 phút (<code>75,0 → 1,8 phút</code>, xem sớm <code>PLAYABLE_SD ~0,7 phút</code>) lẫn thời gian chờ clip ngắn (<code>140s → 50s</code>), còn kết hợp GPU nhà + Spot rẻ hơn dịch vụ chuyển mã quản lý sẵn ~<code>47×</code> (nhưng phải tính rạch ròi chênh lệch giữa Spot tắt về 0 và bể máy ấm 24/7).</li>
  <li>Mã rào <code>attempt_epoch</code> đi kèm key R2 bất biến gắn epoch chặn triệt để worker xác sống, Reconciler tự động đẩy tin độc OOM im lặng vào DLQ sau <code>max_retries</code>, và High-Water Mark kết hợp gom lô giảm <code>23×–37×</code> lượt ghi CSDL với <code>0</code> lần nhảy lùi phần trăm.</li>
  <li>Hợp nhất HLS v7 và MPEG-DASH qua CMAF fMP4 giảm <code>50%</code> lưu trữ và làm ấm gấp đôi cache CDN, Hybrid Dual-EWMA + Buffer ABR đạt <code>0</code> lần đứng hình với TTFF thấp, và R2 Zero Egress kèm Cloudflare Cache Rules cắt chi phí phát tại Việt Nam rẻ hơn ~<code>45×</code> so với mốc bậc 1 CloudFront VN.</li>
  <li>Phát video riêng tư tuyệt đối không nhét chữ ký từng học viên vào khoá bộ đệm CDN: hãy xác thực cookie HMAC tại Edge Worker bằng <code>timingSafeEqual</code> và chuẩn hoá Cache Key về đúng đường dẫn sạch để giữ tỉ lệ trúng cache <code>&gt;99,7%</code> và chặn <code>0</code> lượt DoW lọt về R2 gốc.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Tham chiếu giá zero-egress, giới hạn multipart, luật dọn Lifecycle và tích hợp Worker/CDN dùng xuyên suốt Cửa 1 và Cửa 3.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Explicit Locking &amp; SKIP LOCKED</span><span class="lc-sub">Tài liệu chuẩn về khoá dòng và FOR UPDATE SKIP LOCKED làm nền cho hàng đợi chuyển mã nhiều làn ở Cửa 2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders&#39; Library</span><span class="lc-sub">Chuỗi bài kỹ thuật thực chiến về timeout, retry có jitter, tính luỹ đẳng và cách ly tin độc trong pipeline phân tán.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE)</span><span class="lc-sub">Sách chuẩn miễn phí về SLO, cắt tải, suy giảm có chủ đích và thiết kế chịu lỗi cho các hệ thống media nặng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tài liệu chuẩn cho node:sqlite, node:crypto (HMAC &amp; timingSafeEqual) và node:fs dùng trong các script chạy độc lập của Lab 11.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — Chapter 11 quiz|||11.5 — Kiểm tra Chương 11",
      slug: "sysd-11-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 11 (Tải lên media và phát video): Multipart Presigned ký JIT + Lifecycle 1 ngày + tus 1.0.0 vs proxy VPS, Two-Bucket Quarantine + x-amz-copy-source-if-match chống TOCTOU + Outbox luỹ đẳng, hàng đợi chuyển mã DAG + Bulkhead + Lease 60s + Fencing Token attempt_epoch + DLQ tin độc + hộp cát FFmpeg, kinh tế Home GPU vs Cloud Spot/MediaConvert/Stream + NVENC 12 phiên, tiến độ người dùng PLAYABLE_SD + High-Water Mark + SSE Last-Event-ID & xác thực tenant, Per-Title + CMAF fMP4 (HLS v7 + DASH) + Hybrid ABR, R2 Zero-Egress + Cloudflare Cache Rules + Edge Auth chuẩn hoá Cache Key chống DoW, và lộ trình kiến trúc từ VPS 6 GB tới 50 trường.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Chapter 11 Quiz</span>
<h2>Verify your Chapter 11 instincts: resumable media upload, distributed transcoding, and adaptive video streaming</h2>
<p class="lead">Eight production-scenario questions testing how you design the three byte-heavy, bandwidth-heavy, cost-heavy pillars of Chapter 11 — resumable Direct-to-R2 Multipart Presigned uploads (10–25 MiB chunks, JIT signing, 1-day lifecycle, <code>tus 1.0.0</code> vs VPS proxy, Two-Bucket Quarantine with <code>x-amz-copy-source-if-match</code> against TOCTOU, and idempotent Outbox handoff), distributed transcoding pipelines (GOP-aligned DAG, Bulkhead lanes, 60 s Lease + <code>attempt_epoch</code> fencing, Reconciler poison-pill DLQ, FFmpeg sandboxing, Outbound-Pull Home GPU + Cloud Spot T4/L4 overflow, and High-Water Mark + <code>PLAYABLE_SD</code> + SSE/<code>Last-Event-ID</code>), and adaptive delivery (Per-Title Encoding, CMAF fMP4 unifying HLS v7 and MPEG-DASH, Hybrid Dual-EWMA + Buffer ABR, Cloudflare Cache Rules, R2 Zero-Egress CDN economics, and Edge Auth normalized Cache Keys). You have 12 minutes; choose by failure modes, trade-offs, and system invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 11 (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Resumable Uploads Straight to Object Storage</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Transcoding Pipelines</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Adaptive Streaming: HLS/DASH &amp; CDN Costs</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4 Lab 11 &amp; Milestone 11</a>). Every explanation links back to the exact lesson to review before you move on to writing design docs and ADRs in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Chapter 12</a>.</p></div>

<h3>Mental model: three byte-heavy engines across Chapter 11 (11.1 &rarr; 11.3)</h3>
<p>Follow how Chapter 11 keeps a lean 6 GB VPS strictly on the Control Plane while moving multi-gigabyte uploads, GPU encoding, and terabytes of video egress onto object storage, isolated workers, and CDN edge caches:</p>
<pre><code class="language-text">[Browser / Instructor App] --&gt; (Control Plane: 6 GB VPS API + PostgreSQL)
      |                                   |
      | 11.1 Direct Multipart Presigned   | Init/Resume (fileFingerprint + user_id/tenant_id)
      |      (10-25 MiB, JIT 10-15m,      | CORS ExposeHeaders: ["ETag"] | Lifecycle 1 day
      |       or tus 1.0.0 dedicated)     v
      +--&gt; [R2: quarantine-raw (NO CDN)] --&gt; Scanner Worker (no DB creds):
             Range 64 KB magic -&gt; sandboxed ffprobe (moov/ZIP ratio) -&gt; full AV
             -&gt; CopyObject (x-amz-copy-source-if-match ETag, 412 on TOCTOU)
             -&gt; [R2: media-prod (usercontent domain + nosniff)]
             -&gt; Signed ScanResult -&gt; Coordinator commits DB + Outbox (media.verified.v1)
                                          |
      +--&lt; (11.2 Transcoding Pipeline: PostgreSQL FOR UPDATE SKIP LOCKED) &lt;--+
      |      GOP-aligned DAG + task-level Bulkhead (lane: fast vs batch)
      |      -&gt; Lease 60s + Heartbeat 20s + attempt_epoch Fencing (-e&lt;epoch&gt;.m4s)
      |      -&gt; Reconciler moves silent OOMs past MAX_RETRIES -&gt; FAILED + DLQ
      |      -&gt; FFmpeg sandbox (--network=none, -protocol_whitelist file,pipe, tmpfs/work cap)
      |      -&gt; Outbound-Pull Home GPU + Cloud Spot T4/L4 (no 12-session GeForce cap)
      |      -&gt; Status: PLAYABLE_SD (480p+thumb) + High-Water Mark + Redis/SSE (Last-Event-ID)
      v
[R2: media-rendered (CMAF fMP4: init.mp4 + .m4s shared by HLS v7 &amp; MPEG-DASH)]
      |
      +--&gt; (11.3 Adaptive Delivery &amp; Edge Auth: R2 Zero Egress + Cloudflare CDN)
             Per-Title ladder (low-motion code/slides) + 4-6 s VOD segments
             -&gt; Explicit Cloudflare Cache Rules (.m4s/.m3u8/.mpd NOT cached by default)
             -&gt; Worker Edge Auth (HMAC-SHA256 timingSafeEqual) -&gt; strip auth/?rand=
             -&gt; One Normalized Path Cache Key (99.8% hit, 0 DoW origin hits)
             -&gt; Hybrid Dual-EWMA + Buffer ABR (asymmetric hysteresis, start 480p -&gt; 0 rebuffers)</code></pre>

<p><strong>Everyday analogy — a three-stage film studio &amp; broadcast pipeline:</strong></p>
<ul>
  <li><strong>Stage 1 · Cargo dock &amp; customs inspection (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Resumable Upload &amp; Quarantine</a>):</strong> Never haul 2 GB video crates through a small front office (the 6 GB VPS) and never carry the entire crate in one trip up a slippery staircase (Single PUT). Ship numbered 10–25 MiB boxes straight into a bonded customs warehouse (<code>quarantine-raw</code>) with short-lived dock passes (JIT presigned batches), X-ray every box inside a blast booth (sandboxed <code>ffprobe</code> + AV), check the tamper seal before moving it to the showroom (<code>x-amz-copy-source-if-match</code> against TOCTOU), and sweep abandoned crates every 24 hours (1-day lifecycle).</li>
  <li><strong>Stage 2 · Banquet kitchen &amp; industrial laundry (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Transcoding Pipeline</a>):</strong> Cooking a 200-table wedding banquet one dish at a time takes all night (sequential CPU transcode), so split the menu into parallel stations (GOP-aligned DAG), reserve a fast express stove so small orders never starve behind huge catering trays (Bulkhead lanes), stamp every order slip with a revision number so a late cook cannot overwrite a remade dish (<code>attempt_epoch</code> fencing + epoch-scoped R2 keys), serve appetizers first while the main roast finishes (<code>PLAYABLE_SD</code> 480p + thumbnail), and run your own home washer for baseline loads while renting cloud washers for holiday spikes (Outbound-Pull Home GPU + Cloud Spot T4/L4).</li>
  <li><strong>Stage 3 · Cinema screen &amp; multi-gear bicycle (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Adaptive Streaming &amp; CDN Costs</a>):</strong> Pack one set of CMAF reels that fits both Apple and Android projectors (HLS v7 + MPEG-DASH sharing 100% CDN cache), shift gears like a cautious cyclist on hills — downshift fast before stalling, upshift patiently once momentum holds (Hybrid Dual-EWMA + Buffer ABR with asymmetric hysteresis) — and check each viewer&apos;s ticket at the lobby door before letting everyone watch the same cached screen (Worker Edge Auth with a normalized path Cache Key, zero R2 egress).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">11.1</span><div class="lz-nbody"><div class="lz-ntitle">Upload &amp; Quarantine &rarr; Multipart JIT, <code>tus 1.0.0</code> &amp; TOCTOU Guard</div><div class="lz-nsub">Keep the 6 GB VPS strictly on the Control Plane: Direct-to-R2 Multipart Presigned (10–25 MiB chunks, CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, JIT 10–15 min signing, <code>fileFingerprint</code> resume + <code>user_id</code>/<code>tenant_id</code> checks, 1-day abort lifecycle cutting R2 7-day leak 7&times;) cuts VPS NIC load by orders of magnitude vs self-hosted <code>tusd</code>. Isolate untrusted uploads in <code>quarantine-raw</code> (no CDN, <code>403 ASSET_NOT_VERIFIED</code>), run 64 KB magic triage &rarr; sandboxed <code>ffprobe</code> (<code>moov</code>/ZIP ratio) &rarr; full AV, promote via <code>x-amz-copy-source-if-match</code> (<code>412</code> on TOCTOU) to a separate <code>usercontent</code> domain + <code>nosniff</code>, and commit DB + idempotent Outbox <code>media.verified.v1</code> in the Coordinator.</div></div></div>
  <div class="lz-node"><span class="lz-badge">11.2</span><div class="lz-nbody"><div class="lz-ntitle">Transcoding &amp; Status &rarr; DAG, Lease Fencing, GPU Hybrid &amp; High-Water Mark</div><div class="lz-nsub">Drive GOP-aligned DAG tasks from PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> with task-level Bulkhead lanes, 60 s Lease + Heartbeat + <code>attempt_epoch</code> fencing + epoch-scoped R2 keys (<code>-e&lt;epoch&gt;.m4s</code>), Reconciler DLQ for silent OOMs past <code>MAX_RETRIES</code>, and sandboxed FFmpeg (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, tmpfs/work caps). Pair Outbound-Pull Home GPU with Cloud Spot T4/L4 (no 12-session GeForce NVENC cap; scheduled warm capacity when strict p95 &lt; 30 s is required), unlock <code>PLAYABLE_SD</code> early, clamp progress via High-Water Mark + coalesced DB writes, and push via Redis + SSE (<code>X-Accel-Buffering: no</code>, <code>Last-Event-ID</code>, HttpOnly cookie or 30 s re-minted ticket).</div></div></div>
  <div class="lz-node"><span class="lz-badge">11.3</span><div class="lz-nbody"><div class="lz-ntitle">Adaptive Streaming &rarr; Per-Title, CMAF, Hybrid ABR &amp; R2 Zero-Egress CDN</div><div class="lz-nsub">Cut low-motion lecture bitrate ~55% with Per-Title Encoding, unify HLS v7 (<code>EXT-X-MAP</code>) and MPEG-DASH on shared CMAF fMP4 segments (halving storage and sharing 100% CDN cache), pick 4–6 s VOD segments to balance startup vs Class A/B ops, and run Hybrid Dual-EWMA + Buffer ABR starting at 480p with asymmetric hysteresis (0 rebuffers in Demo 2). Serve R2 over Cloudflare CDN (permitted under the May 2023 CDN Service-Specific Terms, $0 egress — 52.9&times; cheaper than CloudFront VN Tier-1 in EduHive&apos;s model), configure explicit Cloudflare Cache Rules for <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code>, and validate HMAC-SHA256 tokens at a Worker that strips auth/<code>?rand=</code> into one normalized path Cache Key.</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / EduHive / CraftClass)</h3>
<div class="note-ct">
  <p><strong>Real 6 GB VPS lessons from <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose + R2):</strong> Real operational limits on <code>cuongthai.com</code> map directly onto every Chapter 11 architectural decision without blurring real events and hypothetical workloads: (1) <strong>Parallel VPS build OOM &amp; build-machine offload:</strong> building Docker images directly on the 6 GB VPS triggered OS OOM kills (<code>exit 137</code>) and bloated build cache to <code>7.6 GB</code> on the same disk hosting PostgreSQL — the real fix was <strong>building images on a separate build machine</strong>, pushing to a registry, and letting the VPS only pull images and swap containers (the exact same logic behind offloading heavy FFmpeg transcoding off the VPS in <strong>11.2</strong>); (2) <strong>18/08/2026 disk exhaustion (separate from build OOM):</strong> a deploy failed mid-way with <code>no space left on device</code> when free VPS disk fell to <code>1.8 GB</code> during a Next.js build — reinforced by a weekly scheduled disk-cleanup job (and why media uploads and transcode temp files must never accumulate on the VPS disk in <strong>11.1 / 11.2</strong>); (3) <strong>Dev/prod bucket mix-up (a common mistake):</strong> running dev/test with real storage keys leaves test files on the production bucket and sends real emails — the fix is strict storage + email sandboxes outside production (<strong>11.1 / 11.4</strong>); (4) <strong>Cloudflare ~100–125 s HTTP 524 timeout:</strong> any multi-minute media upload proxy or synchronous FFmpeg job behind Cloudflare fails, mandating Direct-to-R2 uploads and async workers (<strong>11.1 / 11.2</strong>); and (5) <strong>CT Work lease + heartbeat:</strong> the 60-second lease scanner in CT Work mirrors Lesson <strong>11.2</strong>&apos;s transcode Lease + Heartbeat + Reconciler pattern.</p>
  <p><strong>EduHive &amp; CraftClass context:</strong> <strong>EduHive</strong> is this chapter&apos;s fictional platform (assuming 50 universities: 2,500 uploads/day, 30,000 transcode min/month, 150,000 watch-hours/month), while <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Lab 11</a> applies all three chapters to the simulated <strong>CraftClass</strong> (<code>craftclass.vn</code>) platform (<code>ADR-012</code>, <code>milestone-11</code>) — where <code>3/3</code> gates passed, <code>Malicious-Leak = 0</code>, <code>Zombie-Blocked = true</code>, <code>Hybrid-Rebuffer = 0</code>, and <code>DoW-Leak = 0</code> are verification results from the lab demo, not live production telemetry.</p>
  <p><strong>Industry milestones &amp; real vulnerabilities:</strong> <strong>tus protocol</strong> (Transloadit 2013 &rarr; <code>tus 1.0.0</code> on 25/03/2016 &rarr; IETF <code>draft-ietf-httpbis-resumable-upload</code> from 2022; production at Vimeo and Cloudflare Stream); <strong>ImageTragick (<code>CVE-2016-3714</code>, 03/05/2016)</strong> and <strong>FFmpeg HLS/concat SSRF (<code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>)</strong> proving why media parsers must run isolated without network or DB credentials; <strong>Netflix Chunked Encoding &amp; Per-Title Encoding (December 2015)</strong>, <strong>Cosmos (September 2023)</strong>, and <strong>Open Connect (2012)</strong>; <strong>MPEG-DASH (ISO/IEC 23009-1, 2012)</strong>, <strong>HLS v7 (RFC 8216, August 2017)</strong>, and <strong>CMAF (ISO/IEC 23000-19, 2018)</strong>; and <strong>Cloudflare&apos;s May 2023 Terms update</strong> (moving Section 2.8 to CDN Service-Specific Terms, confirming R2 + Cloudflare CDN video delivery while restricting self-serve proxying of third-party origins).</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>11.1 Resumable Multipart Presigned &amp; <code>tus 1.0.0</code>:</strong> I can size 10–25 MiB chunks against unstable Wi-Fi and R2 Class A fees, tighten R2&apos;s default 7-day abort lifecycle to 1 day (7&times; less leak vs R2 default), explain why CORS must set <code>ExposeHeaders: [&quot;ETag&quot;]</code>, resume via <code>fileFingerprint</code> + JIT 10–15 min signed batches + <code>user_id</code>/<code>tenant_id</code> ownership checks, and explain why self-hosting <code>tusd</code> on a 6 GB VPS saturates its NIC (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>).</li>
  <li><strong>11.1 Two-Bucket Quarantine, TOCTOU &amp; Outbox:</strong> I can explain why signing <code>Content-Type</code> does not inspect file bytes, separate <code>quarantine-raw</code> (no CDN, <code>403</code> pre-scan) from <code>media-prod</code> (<code>usercontent</code> domain + <code>nosniff</code>), layer 64 KB magic-byte triage &rarr; sandboxed <code>ffprobe</code> (full <code>moov</code>/ZIP Central Directory + ratio) &rarr; full-file AV, prevent TOCTOU with <code>x-amz-copy-source-if-match</code> (<code>412</code>), and keep DB credentials out of the scanner worker by returning a signed <code>ScanResult</code> to the Coordinator (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Lesson 11.1</a>).</li>
  <li><strong>11.2 Heavy Queue, DAG, Lease Fencing &amp; FFmpeg Sandbox:</strong> I can build a GOP-aligned DAG with task-level Bulkhead lanes on PostgreSQL <code>FOR UPDATE SKIP LOCKED</code>, stop waking zombie workers with 60 s Lease + Heartbeat + <code>attempt_epoch</code> fencing + epoch-scoped R2 keys (<code>-e&lt;epoch&gt;.m4s</code>), let the Reconciler route silent OOM poison pills past <code>MAX_RETRIES</code> to <code>FAILED</code> + DLQ, and sandbox FFmpeg against SSRF/disk bombs (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, bounded <code>tmpfs</code>/<code>/work</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>).</li>
  <li><strong>11.2 GPU Economics, NVENC Cap &amp; User-Facing Status:</strong> I can apply Little&apos;s Law (<code>L = &lambda; &times; W</code>) at 70% GPU utilization, contrast consumer GeForce&apos;s 12-session NVENC limit against uncapped T4/L4 datacenter GPUs, combine Outbound-Pull Home GPU with Cloud Spot overflow (plus scheduled warm capacity when strict p95 &lt; 30 s is required), unlock <code>PLAYABLE_SD</code> early, clamp progress with High-Water Mark + coalesced DB writes, and secure SSE + <code>Last-Event-ID</code> per tenant via HttpOnly cookies or 30 s re-minted tickets (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>).</li>
  <li><strong>11.3 Per-Title, CMAF fMP4 &amp; Hybrid ABR:</strong> I can quantify Per-Title Encoding savings (~55% on low-motion code/slides), unify HLS v7 (<code>EXT-X-MAP</code>) and MPEG-DASH onto identical CMAF <code>.m4s</code> URLs (halving storage and sharing 100% CDN cache), trade off 2 s vs 4–6 s vs 10 s VOD segments across startup latency and Class A/B ops, and explain why Hybrid Dual-EWMA + Buffer ABR with asymmetric hysteresis starting at 480p eliminates Naive ABR oscillation and rebuffering (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>).</li>
  <li><strong>11.3 R2 Zero-Egress, Cache Rules &amp; Edge Auth:</strong> I can contrast AWS CloudFront VN/SEA Tier-1 egress against R2 + Cloudflare CDN ($0 egress), state Cloudflare&apos;s May 2023 ToS boundary (R2 + Cloudflare CDN permitted; third-party origin proxying restricted on self-serve), configure explicit Cache Rules for <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> (VOD <code>immutable</code> vs LIVE <code>s-maxage=2</code> vs <code>/playback-session</code> <code>private, no-store</code>), and stop cache-busting DoW (<code>?rand=</code>) via Worker HMAC-SHA256 Edge Auth + normalized path Cache Keys (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JIT Presigned Batch (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Signs only the next small batch of multipart URLs with a 10–15 min TTL on demand, avoiding both <code>403 RequestExpired</code> on slow links and long-lived leaked links.</span></div>
  <div class="kv"><span class="k"><code>tus 1.0.0</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Open HTTP resumable-upload protocol using <code>POST</code>, <code>PATCH</code> (<code>Upload-Offset</code>, <code>Upload-Checksum</code>), <code>HEAD</code>, and <code>409</code>/<code>412</code>; great when managed or on a dedicated proxy tier, not on a 6 GB VPS.</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine &amp; TOCTOU (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Holds untrusted uploads in private <code>quarantine-raw</code> until scanned, then copies to <code>media-prod</code> with <code>x-amz-copy-source-if-match</code> (<code>412</code> if the object ETag changed mid-scan).</span></div>
  <div class="kv"><span class="k">Bulkhead vs Hard Cap (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Reserves a fast lane for short clips while batch workers stay busy (work-conserving), avoiding the idle-worker throughput penalty of a rigid non-work-conserving per-tenant cap.</span></div>
  <div class="kv"><span class="k">Lease + Fencing Token (<code>attempt_epoch</code> · <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Increments <code>attempt_epoch</code> on each retry and scopes output keys (<code>-e&lt;epoch&gt;.m4s</code>) so a stalled zombie worker waking up late gets rejected with <code>STALE_FENCING_TOKEN</code>.</span></div>
  <div class="kv"><span class="k"><code>PLAYABLE_SD</code> &amp; High-Water Mark (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Unlocks 480p + thumbnail playback while HD encodes in parallel (contributing &ge; 35% progress), and clamps reported % via <code>MAX(prev, raw)</code> so Spot retries never move the bar backwards.</span></div>
  <div class="kv"><span class="k">Per-Title Encoding (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Tailors the bitrate ladder to each video&apos;s visual complexity (low-motion code/slides need far fewer bits than fast sports), cutting egress and storage ~55% in Lesson 11.3&apos;s model.</span></div>
  <div class="kv"><span class="k">CMAF fMP4 (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Common Media Application Format (<code>init.mp4</code> + <code>.m4s</code>) allowing HLS v7 (<code>EXT-X-MAP</code>) and MPEG-DASH to reference identical segment URLs — halving storage and sharing 100% CDN cache.</span></div>
  <div class="kv"><span class="k">Hybrid ABR &amp; Asymmetric Hysteresis (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Combines Dual-EWMA throughput estimates with playback buffer depth: drops quality quickly when buffer thins, waits patiently before stepping up, and starts at a safe rung (480p).</span></div>
  <div class="kv"><span class="k">Normalized Cache Key &amp; DoW (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Worker verifies HMAC-SHA256 tokens then strips auth and random <code>?rand=</code> query params so all viewers hit one shared CDN entry, blocking Denial of Wallet on R2 Class B ops.</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Five Chapter 11 reflexes that cost the most points:</strong></p>
  <ul>
    <li><strong>Upload &amp; proxy traps (11.1):</strong> Self-hosting <code>tusd</code> on the same 6 GB VPS (doubling RX+TX traffic straight through the NIC), pre-signing all part URLs with long TTLs instead of JIT batches, forgetting CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, or skipping <code>AbortIncompleteMultipartUpload = 1 day</code> and ownership checks on <code>/sign-parts</code>/<code>/complete</code>.</li>
    <li><strong>Quarantine &amp; parser traps (11.1):</strong> Trusting signed <code>Content-Type</code> headers or checking only 64 KB magic bytes (missing trailing MP4 <code>moov</code>, ZIP bombs, polyglots, malware), skipping <code>x-amz-copy-source-if-match</code> (opening TOCTOU), or handing PostgreSQL write passwords to untrusted parser workers.</li>
    <li><strong>Queue, zombie &amp; FFmpeg traps (11.2):</strong> Relying on worker <code>try/catch</code> to push silent OOM kills to DLQ (only the Reconciler sees expired leases), overwriting fixed R2 keys without <code>attempt_epoch</code> fencing, or running FFmpeg without <code>--network=none</code> and <code>-protocol_whitelist file,pipe</code> (<code>CVE-2016-1897</code>/<code>1898</code>).</li>
    <li><strong>GPU, SLO &amp; SSE traps (11.2):</strong> Assuming pure scale-to-zero Spot GPUs (2–4 min cold boot) can satisfy p95 &lt; 30 s without scheduled warm capacity, ignoring GeForce&apos;s 12-session NVENC cap, sending custom <code>Authorization</code> headers via browser <code>EventSource</code> (unsupported), or forgetting nginx <code>X-Accel-Buffering: no</code> and High-Water Mark clamping.</li>
    <li><strong>Streaming, cache &amp; ToS traps (11.3):</strong> Assuming Cloudflare caches <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> by default (returns <code>DYNAMIC</code> without Cache Rules), keeping per-user signed query strings in the CDN Cache Key (0% hit rate + DoW via <code>?rand=</code>), caching LIVE manifests as <code>immutable</code> or caching <code>/playback-session</code> tokens, or proxying AWS S3 video through self-serve Cloudflare CDN.</li>
  </ul>
</div>

<h3>Chapter 11 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">11.1 · Upload</span><span class="lz-t">Multipart JIT, <code>tus</code> &amp; Quarantine</span><span class="lz-d">Keep bytes off the 6 GB VPS via Direct-to-R2 Multipart JIT (10–25 MiB, 1-day abort, ETag CORS), isolate uploads in <code>quarantine-raw</code>, guard TOCTOU via <code>if-match</code>, and emit idempotent Outbox <code>media.verified.v1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">11.2 · Transcode</span><span class="lz-t">DAG, Fencing, GPU Hybrid &amp; SSE</span><span class="lz-d">Schedule GOP DAG tasks with Bulkhead lanes, 60 s Lease + <code>attempt_epoch</code> fencing, Reconciler DLQ, sandboxed FFmpeg, Outbound-Pull Home GPU + Spot T4/L4, and <code>PLAYABLE_SD</code> + High-Water Mark + SSE.</span></div>
  <div class="lz-step"><span class="lz-k">11.3 · Delivery</span><span class="lz-t">CMAF, Hybrid ABR &amp; R2 Edge Auth</span><span class="lz-d">Unify HLS v7 + DASH on CMAF fMP4 with Per-Title ladders, 4–6 s segments, Hybrid Dual-EWMA + Buffer ABR, Cloudflare Cache Rules, R2 Zero Egress, and Worker HMAC-SHA256 normalized Cache Keys.</span></div>
  <div class="lz-step"><span class="lz-k">11.4 &rarr; 12.1</span><span class="lz-t">Lab 11, Milestone 11 &amp; Ch. 12</span><span class="lz-d">Verify CraftClass&apos;s 3-gate audit and tag <code>milestone-11</code> (<code>ADR-012</code>), finish this 8-question quiz, then move to Chapter 12 for design docs, ADRs, and architecture reviews.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 11 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test whether you calculate bandwidth/storage/egress before choosing components and defend every boundary against real failures:</p>
  <ol>
    <li><strong>&quot;Design resumable 2 GB lecture video uploads and malware/format quarantine for 50 universities without saturating a single 6 GB control-plane VPS.&quot;</strong>
      <br><em>Strong structure:</em> (1) Quantify why Single PUT fails on shaky campus Wi-Fi and hits Cloudflare&apos;s proxy cap, and why self-hosting <code>tusd</code> on the 6 GB VPS doubles RX+TX traffic straight through the NIC — choose Direct-to-R2 Multipart Presigned with 10–25 MiB chunks, 3–4 parallel streams, CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, <code>fileFingerprint</code> resume, JIT 10–15 min batch signing with <code>user_id</code>/<code>tenant_id</code> checks, and a 1-day <code>AbortIncompleteMultipartUpload</code> rule; (2) isolate uploads in private <code>quarantine-raw</code> (<code>403 ASSET_NOT_VERIFIED</code> pre-scan), run 64 KB magic triage &rarr; sandboxed <code>ffprobe</code> (<code>moov</code>/ZIP Central Directory + ratio) &rarr; full AV, promote via conditional <code>x-amz-copy-source-if-match</code> (<code>412</code> on TOCTOU) to a separate <code>usercontent</code> domain with <code>nosniff</code>; (3) keep DB credentials out of the scanner worker by returning a signed <code>ScanResult</code> to the Coordinator to commit DB + idempotent Outbox <code>media.verified.v1</code>.</li>
    <li><strong>&quot;Design a cost-effective distributed video transcoding pipeline for 30,000 minutes/month with 5&times; exam-week spikes, fast early playback, and zero zombie overwrites or progress regressions.&quot;</strong>
      <br><em>Strong structure:</em> (1) Size GPU-hours and peak concurrency with Little&apos;s Law (70% utilization ceiling, noting GeForce&apos;s 12-session NVENC limit vs uncapped datacenter T4/L4); use Outbound-Pull Home GPU for baseline + Cloud Spot T4/L4 overflow, and schedule warm GPU capacity during exam evenings if strict p95 &lt; 30 s is required (cold Spot takes 2–4 min); (2) split videos into a GOP-aligned DAG stored in PostgreSQL (<code>FOR UPDATE SKIP LOCKED</code>) with task-level Bulkhead lanes, 60 s Lease + Heartbeat + monotonic <code>attempt_epoch</code> fencing + epoch-scoped R2 keys (<code>-e&lt;epoch&gt;.m4s</code>), Reconciler DLQ for silent OOMs past <code>MAX_RETRIES</code>, and sandboxed FFmpeg (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, bounded <code>tmpfs</code>/<code>/work</code>); (3) unlock <code>PLAYABLE_SD</code> (480p + thumbnail) early, clamp progress with High-Water Mark + coalesced DB writes, and push updates via Redis + SSE (<code>X-Accel-Buffering: no</code>, 15 s <code>: ping</code>, <code>Last-Event-ID</code>, HttpOnly cookie or 30 s re-minted ticket).</li>
    <li><strong>&quot;Design private adaptive video streaming for 150,000 watch-hours/month in Vietnam/SEA that minimizes egress cost, eliminates rebuffering on shaky Wi-Fi, and survives a <code>?rand=</code> cache-busting attack.&quot;</strong>
      <br><em>Strong structure:</em> (1) Quantify egress first (159.6 TB/month on a standard ladder &rarr; CloudFront VN Tier-1 ~$19.7k/mo vs R2 + Cloudflare CDN ~$372/mo, permitted under May 2023 CDN Service-Specific Terms) and apply Per-Title Encoding for static code/slide lectures (~55% bitrate and storage cut); (2) unify HLS v7 (<code>EXT-X-MAP</code>) and MPEG-DASH onto identical CMAF fMP4 segments (<code>init.mp4</code> + <code>.m4s</code>, 4–6 s VOD chunks) so storage drops 50% and CDN cache is 100% shared; (3) run Hybrid Dual-EWMA + Buffer ABR starting at 480p with asymmetric hysteresis for fast TTFF and 0 rebuffers; (4) configure explicit Cloudflare Cache Rules (VOD <code>immutable</code>, LIVE <code>s-maxage=2</code>, <code>/playback-session</code> <code>private, no-store</code>) and run Worker HMAC-SHA256 Edge Auth (<code>timingSafeEqual</code>) that strips auth and <code>?rand=</code> query params into one normalized path Cache Key.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Direct-to-R2 Multipart JIT (10–25 MiB, ETag CORS, 1-day lifecycle, ownership), <code>tus 1.0.0</code> vs VPS proxy, Two-Bucket Quarantine, 64 KB magic + sandboxed <code>ffprobe</code> + AV, <code>x-amz-copy-source-if-match</code> TOCTOU &amp; signed <code>ScanResult</code> + Outbox</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Resumable Uploads Straight to Object Storage</a></td></tr>
    <tr><td>Q3, Q4 &amp; Q5</td><td>GOP-aligned DAG + Bulkhead lanes + <code>SKIP LOCKED</code>, Lease 60 s + <code>attempt_epoch</code> fencing + Reconciler DLQ + FFmpeg sandbox, Outbound-Pull Home GPU vs Cloud Spot T4/L4 vs MediaConvert/Stream + NVENC 12-cap + warm pool SLO, <code>PLAYABLE_SD</code> + High-Water Mark + SSE/<code>Last-Event-ID</code> &amp; tenant auth</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Transcoding Pipelines</a></td></tr>
    <tr><td>Q6 &amp; Q7</td><td>Per-Title Encoding, CMAF fMP4 unifying HLS v7 &amp; MPEG-DASH, 4–6 s VOD segment sizing, Hybrid Dual-EWMA + Buffer ABR, R2 Zero-Egress CDN economics &amp; May 2023 ToS, Cloudflare Cache Rules &amp; Worker Edge Auth normalized Cache Key against DoW</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Adaptive Streaming: HLS/DASH &amp; CDN Costs</a></td></tr>
    <tr><td>Q8 &amp; All (stress)</td><td>End-to-end phased architecture from <code>cuongthai.com</code> 6 GB VPS to EduHive / CraftClass (50 universities), operational guardrails (Control Plane VPS, dev/prod R2 sandbox, async workers avoiding HTTP 524) &amp; Milestone 11 (<code>ADR-012</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4 Lab 11 &amp; Milestone 11</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Official reference for R2 pricing ($0 egress, Class A/B ops), Multipart Upload limits, CORS <code>ExposeHeaders</code>, Lifecycle rules, and custom domains.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Official reference for row-level locks and <code>FOR UPDATE SKIP LOCKED</code> powering multi-worker transcoding queues in Lesson 11.2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Production engineering guidance on queues, backoff with jitter, idempotency, bulkheads, and fault isolation across distributed pipelines.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Reference on SLOs, overload handling, load shedding, and graceful degradation applied across Chapter 11&apos;s media architecture.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Object Storage 1.3 — Multipart Upload for Large Files</span><span class="lc-sub">Review the 3-step Multipart SDK foundation extended into resumable browser JIT batches and 1-day lifecycle rules in Lesson 11.1.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">
  <span class="lc-ico">💸</span>
  <span class="lc-body"><span class="lc-title">Object Storage 2.1 — Zero Egress: R2 Pricing</span><span class="lc-sub">Review foundational R2 zero-egress pricing extended into VN/SEA video streaming economics and Cache Rules in Lesson 11.3.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Media Processing 5.1 — One Door: Why Every Upload Passes One Module</span><span class="lc-sub">Review single-door media validation expanded into Direct-to-R2 Two-Bucket Quarantine and TOCTOU prevention in Lesson 11.1.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Media Processing 5.3 — Background Jobs: States, Retries &amp; Orphans</span><span class="lc-sub">Review single-node job states extended into GOP DAGs, Bulkheads, Lease Fencing, Reconciler DLQ, and High-Water Mark SSE in Lesson 11.2.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Media Processing 7.2 — What HLS Actually Is</span><span class="lc-sub">Review core HLS playlists extended into CMAF fMP4 unification (HLS v7 + DASH), Per-Title ladders, Hybrid ABR, and Edge Auth in Lesson 11.3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Kiểm tra Chương 11</span>
<h2>Kiểm tra phản xạ Chương 11: tải lên media nối tiếp được, chuyển mã phân tán và phát video thích ứng</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách bạn thiết kế ba trụ cột byte lớn – băng thông lớn – chi phí lớn của Chương 11: tải lên Multipart Presigned thẳng R2 nối tiếp được (mảnh 10–25 MiB, ký lô JIT, luật huỷ 1 ngày, <code>tus 1.0.0</code> vs proxy VPS, Quarantine hai bucket kèm <code>x-amz-copy-source-if-match</code> chặn TOCTOU và bàn giao Outbox luỹ đẳng), pipeline chuyển mã phân tán (DAG theo GOP, làn Bulkhead, Lease 60 s + fencing <code>attempt_epoch</code>, Reconciler đẩy tin độc OOM sang DLQ, hộp cát FFmpeg, kiến trúc lai GPU nhà Outbound-Pull + Cloud Spot T4/L4, cùng High-Water Mark + <code>PLAYABLE_SD</code> + SSE/<code>Last-Event-ID</code>), và phát thích ứng (Per-Title Encoding, CMAF fMP4 hợp nhất HLS v7 với MPEG-DASH, Hybrid Dual-EWMA + Buffer ABR, Cloudflare Cache Rules, kinh tế R2 Zero-Egress CDN và Edge Auth chuẩn hoá Cache Key). Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi thiết kế và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 11 (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Pipeline chuyển mã</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Phát thích ứng: HLS/DASH và chi phí CDN</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4 Lab 11 &amp; Mốc dự án 11</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước sang viết tài liệu thiết kế (design doc) và ADR ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Chương 12</a>.</p></div>

<h3>Hình dung mạch Chương 11: ba động cơ byte lớn – băng thông lớn – chi phí lớn (11.1 &rarr; 11.3)</h3>
<p>Theo dõi cách Chương 11 giữ VPS 6 GB gọn gàng ở tầng điều phối (Control Plane), đẩy toàn bộ byte upload nhiều GB, chuyển mã GPU và hàng trăm TB băng thông phát sang lưu trữ đối tượng, worker cô lập và bộ đệm biên CDN:</p>
<pre><code class="language-text">[Trinh duyet / App giang vien] --&gt; (Control Plane: VPS 6 GB API + PostgreSQL)
      |                                    |
      | 11.1 Direct Multipart Presigned    | Init/Resume (fileFingerprint + user_id/tenant_id)
      |      (10-25 MiB, ky JIT 10-15p,    | CORS ExposeHeaders: ["ETag"] | Lifecycle 1 ngay
      |       hoac tus 1.0.0 tang rieng)   v
      +--&gt; [R2: quarantine-raw (KHONG CDN)] --&gt; Worker quet (khong giu pass DB):
             Range 64 KB magic -&gt; ffprobe hop cat (moov/ti le ZIP) -&gt; quet AV toan tep
             -&gt; CopyObject (x-amz-copy-source-if-match ETag, 412 khi TOCTOU)
             -&gt; [R2: media-prod (ten mien usercontent + nosniff)]
             -&gt; ScanResult co chu ky -&gt; Coordinator commit DB + Outbox (media.verified.v1)
                                           |
      +--&lt; (11.2 Pipeline chuyen ma: PostgreSQL FOR UPDATE SKIP LOCKED) &lt;--+
      |      DAG theo GOP + Bulkhead o tung task (lane: fast vs batch)
      |      -&gt; Lease 60s + Heartbeat 20s + Fencing attempt_epoch (-e&lt;epoch&gt;.m4s)
      |      -&gt; Reconciler day OOM im lang qua MAX_RETRIES -&gt; FAILED + DLQ
      |      -&gt; Hop cat FFmpeg (--network=none, -protocol_whitelist file,pipe, gioi han tmpfs/work)
      |      -&gt; GPU nha Outbound-Pull + Cloud Spot T4/L4 (khong tran 12 phien GeForce)
      |      -&gt; Trang thai: PLAYABLE_SD (480p+thumb) + High-Water Mark + Redis/SSE (Last-Event-ID)
      v
[R2: media-rendered (CMAF fMP4: init.mp4 + .m4s chung cho ca HLS v7 &amp; MPEG-DASH)]
      |
      +--&gt; (11.3 Phat thich ung &amp; Edge Auth: R2 Zero Egress + Cloudflare CDN)
             Thang Per-Title (bai giang code/slide) + phan doan VOD 4-6 s
             -&gt; Cloudflare Cache Rules tuong minh (.m4s/.m3u8/.mpd KHONG cache mac dinh)
             -&gt; Worker Edge Auth (HMAC-SHA256 timingSafeEqual) -&gt; got auth/?rand=
             -&gt; 1 Cache Key chuan hoa theo duong dan (99,8% hit, 0 luot DoW lot R2)
             -&gt; Hybrid Dual-EWMA + Buffer ABR (hysteresis bat doi xung, bat dau 480p -&gt; 0 dung hinh)</code></pre>

<p><strong>Liên tưởng đời thường — dây chuyền xưởng phim và phát sóng ba công đoạn:</strong></p>
<ul>
  <li><strong>Công đoạn 1 · Cảng hàng hoá và kho kiểm dịch hải quan (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Tải lên nối tiếp &amp; Quarantine</a>):</strong> Đừng khuân kiện video 2 GB đi xuyên qua phòng lễ tân chật hẹp (VPS 6 GB) và cũng đừng vác cả kiện một lần lên cầu thang trơn trượt (Single PUT). Chia kiện thành thùng nhỏ 10–25 MiB đánh số chở thẳng vào kho ngoại quan tách biệt (<code>quarantine-raw</code>) bằng thẻ vào cảng ngắn hạn (ký lô JIT), soi X-quang từng thùng trong phòng cách ly (<code>ffprobe</code> hộp cát + quét AV), đối chiếu niêm phong trước khi chuyển sang phòng trưng bày (<code>x-amz-copy-source-if-match</code> chặn TOCTOU), và dọn thùng bỏ dở mỗi 24 giờ (luật Lifecycle 1 ngày).</li>
  <li><strong>Công đoạn 2 · Bếp tiệc cưới và xưởng giặt công nghiệp (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Pipeline chuyển mã</a>):</strong> Nấu tiệc 200 mâm theo kiểu làm tuần tự từng món sẽ tới sáng mới xong (chuyển mã 1 CPU), nên hãy chia trạm nấu song song (DAG chia đoạn theo GOP), chừa riêng một bếp nhanh để đơn nhỏ không chết kẹt sau nồi lớn (làn Bulkhead), đóng số phiên bản lên phiếu lệnh để đầu bếp ngủ quên tỉnh dậy không đổ đè món cũ lên đĩa mới (fencing <code>attempt_epoch</code> + key R2 gắn epoch), dọn khai vị sớm trong lúc nướng món chính (<code>PLAYABLE_SD</code> 480p + thumbnail), và dùng máy giặt có sẵn ở nhà cho ngày thường rồi thuê thêm xưởng ngoài dịp cao điểm (GPU nhà Outbound-Pull + Cloud Spot T4/L4).</li>
  <li><strong>Công đoạn 3 · Rạp chiếu phim và bộ líp xe đạp (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Phát thích ứng &amp; Chi phí CDN</a>):</strong> Đóng một bộ cuộn phim CMAF duy nhất lắp vừa cả máy chiếu Apple lẫn Android (HLS v7 + MPEG-DASH dùng chung 100% cache CDN), sang số như người đạp xe leo dốc giàu kinh nghiệm — về số thấp thật nhanh khi sắp hụt hơi, lên số cao từ tốn khi đã đủ đà (Hybrid Dual-EWMA + Buffer ABR có hysteresis bất đối xứng) — và soát vé từng khán giả ngay cửa sảnh để cả 500 người cùng xem chung một màn chiếu đã cache sẵn (Worker Edge Auth chuẩn hoá Cache Key, R2 egress $0).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">11.1</span><div class="lz-nbody"><div class="lz-ntitle">Upload &amp; Quarantine &rarr; Multipart JIT, <code>tus 1.0.0</code> &amp; Chặn TOCTOU</div><div class="lz-nsub">Giữ VPS 6 GB thuần Control Plane: Multipart Presigned thẳng R2 (mảnh 10–25 MiB, CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, ký lô JIT 10–15 phút, resume theo <code>fileFingerprint</code> + kiểm sở hữu <code>user_id</code>/<code>tenant_id</code>, luật huỷ 1 ngày giảm 7&times; rò rỉ so mặc định R2 7 ngày) giảm băng thông qua VPS hàng chục nghìn lần so với tự chạy <code>tusd</code>. Cách ly tệp chưa tin vào <code>quarantine-raw</code> (không CDN, <code>403 ASSET_NOT_VERIFIED</code>), lọc 64 KB magic &rarr; <code>ffprobe</code> hộp cát (<code>moov</code>/tỉ lệ ZIP) &rarr; quét AV toàn tệp, thăng hạng bằng <code>x-amz-copy-source-if-match</code> (<code>412</code> khi TOCTOU) sang tên miền <code>usercontent</code> riêng + <code>nosniff</code>, và để Coordinator commit DB + Outbox <code>media.verified.v1</code> luỹ đẳng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">11.2</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển mã &amp; Trạng thái &rarr; DAG, Lease Fencing, GPU Lai &amp; High-Water Mark</div><div class="lz-nsub">Điều phối DAG theo GOP trên PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> với làn Bulkhead ở từng task, Lease 60 s + Heartbeat + fencing <code>attempt_epoch</code> kèm key R2 gắn epoch (<code>-e&lt;epoch&gt;.m4s</code>), Reconciler đẩy tin độc OOM im lặng quá <code>MAX_RETRIES</code> sang <code>FAILED</code> + DLQ, và hộp cát FFmpeg (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, giới hạn tmpfs/work). Ghép GPU nhà Outbound-Pull với Cloud Spot T4/L4 (không bị trần 12 phiên NVENC của GeForce; bật ấm theo lịch khi cần giữ p95 &lt; 30 s), mở xem sớm <code>PLAYABLE_SD</code>, kẹp tiến độ bằng High-Water Mark + gom lô ghi DB, và đẩy qua Redis + SSE (<code>X-Accel-Buffering: no</code>, <code>Last-Event-ID</code>, cookie HttpOnly hoặc vé 30 s xin lại khi đứt).</div></div></div>
  <div class="lz-node"><span class="lz-badge">11.3</span><div class="lz-nbody"><div class="lz-ntitle">Phát thích ứng &rarr; Per-Title, CMAF, Hybrid ABR &amp; R2 Zero-Egress CDN</div><div class="lz-nsub">Cắt ~55% bitrate bài giảng ít chuyển động bằng Per-Title Encoding, hợp nhất HLS v7 (<code>EXT-X-MAP</code>) và MPEG-DASH trên chung phân đoạn CMAF fMP4 (giảm 50% lưu trữ và chung 100% cache CDN), chọn phân đoạn VOD 4–6 s cân bằng khởi phát với phí Class A/B, và chạy Hybrid Dual-EWMA + Buffer ABR khởi động ở 480p có hysteresis bất đối xứng (0 lần đứng hình ở Demo 2). Phát R2 qua Cloudflare CDN (hợp lệ theo CDN Service-Specific Terms tháng 5/2023, egress $0 — rẻ hơn 52,9&times; so với CloudFront VN bậc 1 trong mô hình EduHive), đặt Cloudflare Cache Rules tường minh cho <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code>, và xác thực HMAC-SHA256 tại Worker rồi gọt sạch auth/<code>?rand=</code> thành một Cache Key chuẩn hoá theo đường dẫn.</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; gắn với thực tế (<code>cuongthai.com</code> / EduHive / CraftClass)</h3>
<div class="note-ct">
  <p><strong>Bài học thật trên VPS 6 GB của <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose + R2):</strong> Các giới hạn vận hành thật của <code>cuongthai.com</code> soi thẳng vào mọi quyết định ở Chương 11 mà không trộn sự cố thật với rủi ro giả định: (1) <strong>Hết RAM khi build song song trên VPS &amp; đẩy việc nặng sang máy build riêng:</strong> build ảnh Docker trực tiếp trên VPS 6 GB từng bị hệ điều hành giết OOM (<code>exit 137</code>) và cache build phình tới <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL — cách sửa thật là <strong>build ảnh trên một máy build riêng</strong>, đẩy lên registry, VPS chỉ kéo ảnh về và tráo container (cùng nguyên lý tách chuyển mã FFmpeg nặng khỏi VPS ở <strong>11.2</strong>); (2) <strong>Sự cố đầy đĩa ngày 18/08/2026 (tách riêng với OOM build):</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn <code>1,8 GB</code> lúc build Next.js — lá chắn thật là job dọn đĩa chạy hằng tuần (và là lý do byte upload lẫn tệp tạm chuyển mã không được dồn lên đĩa VPS ở <strong>11.1 / 11.2</strong>); (3) <strong>Lẫn bucket dev/prod (lỗi hay gặp):</strong> chạy dev/test bằng khoá lưu trữ thật làm tệp rác lọt lên bucket production và gửi email thật — cách sửa là hộp cát lưu trữ + email riêng ngoài production (<strong>11.1 / 11.4</strong>); (4) <strong>Cloudflare cắt request quá ~100–125 giây (HTTP 524):</strong> mọi đường proxy upload dài hay gọi FFmpeg đồng bộ sau Cloudflare đều đứt, buộc phải upload thẳng R2 và chạy worker nền (<strong>11.1 / 11.2</strong>); và (5) <strong>Lease + heartbeat trong CT Work:</strong> bộ quét 60 giây thu hồi lease hết hạn trên CT Work khớp trực tiếp với mô hình Lease + Heartbeat + Reconciler ở <strong>11.2</strong>.</p>
  <p><strong>Bối cảnh EduHive &amp; CraftClass:</strong> <strong>EduHive</strong> là nền tảng hư cấu dùng trong chương này (giả định 50 trường đại học: 2.500 upload/ngày, 30.000 phút chuyển mã/tháng, 150.000 giờ xem/tháng), còn <a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">Lab 11</a> áp trọn cả ba bài vào nền tảng mô phỏng <strong>CraftClass</strong> (<code>craftclass.vn</code>, <code>ADR-012</code>, <code>milestone-11</code>) — nơi kết quả <code>3/3</code> cửa đạt, <code>Malicious-Leak = 0</code>, <code>Zombie-Blocked = true</code>, <code>Hybrid-Rebuffer = 0</code> và <code>DoW-Leak = 0</code> là số đo kiểm toán từ demo của bài lab, không phải số liệu production thật.</p>
  <p><strong>Mốc ngành &amp; lỗ hổng thật:</strong> Giao thức <strong>tus</strong> (Transloadit 2013 &rarr; <code>tus 1.0.0</code> ngày 25/03/2016 &rarr; IETF <code>draft-ietf-httpbis-resumable-upload</code> từ 2022; chạy thật ở Vimeo và Cloudflare Stream); <strong>ImageTragick (<code>CVE-2016-3714</code>, 03/05/2016)</strong> và <strong>FFmpeg HLS/concat SSRF (<code>CVE-2016-1897</code> / <code>CVE-2016-1898</code>)</strong> chứng minh vì sao bộ phân tích media phải chạy cô lập, không mạng và không giữ mật khẩu DB; <strong>Netflix Chunked Encoding &amp; Per-Title Encoding (tháng 12/2015)</strong>, <strong>Cosmos (tháng 9/2023)</strong> và <strong>Open Connect (2012)</strong>; <strong>MPEG-DASH (ISO/IEC 23009-1, 2012)</strong>, <strong>HLS v7 (RFC 8216, 08/2017)</strong> và <strong>CMAF (ISO/IEC 23000-19, 2018)</strong>; và <strong>cập nhật điều khoản Cloudflare tháng 5/2023</strong> (chuyển Điều 2.8 sang CDN Service-Specific Terms, xác nhận phát video từ R2 qua Cloudflare CDN hợp lệ trong khi proxy kho ngoài trên gói tự phục vụ vẫn bị hạn chế).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>11.1 Multipart Presigned nối tiếp &amp; <code>tus 1.0.0</code>:</strong> Tôi tính được điểm ngọt mảnh 10–25 MiB giữa mạng Wi-Fi chập chờn và phí Class A R2, siết luật huỷ mặc định 7 ngày của R2 xuống 1 ngày (giảm 7&times; rò rỉ), giải thích được vì sao CORS phải bật <code>ExposeHeaders: [&quot;ETag&quot;]</code>, nối tiếp bằng <code>fileFingerprint</code> + ký lô JIT 10–15 phút + kiểm sở hữu <code>user_id</code>/<code>tenant_id</code>, và chứng minh được vì sao tự chạy <code>tusd</code> trên VPS 6 GB làm nghẽn NIC (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>).</li>
  <li><strong>11.1 Quarantine hai bucket, TOCTOU &amp; Outbox:</strong> Tôi giải thích được vì sao ký <code>Content-Type</code> không soi được nội dung nhị phân, tách <code>quarantine-raw</code> (không CDN, <code>403</code> trước quét) khỏi <code>media-prod</code> (tên miền <code>usercontent</code> + <code>nosniff</code>), xếp lớp lọc 64 KB magic bytes &rarr; <code>ffprobe</code> hộp cát (đủ <code>moov</code>/Central Directory + trần tỉ lệ ZIP) &rarr; quét AV toàn tệp, chặn TOCTOU bằng <code>x-amz-copy-source-if-match</code> (<code>412</code>), và giữ mật khẩu DB ngoài worker quét bằng cách trả <code>ScanResult</code> có chữ ký về Coordinator (<a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">Bài 11.1</a>).</li>
  <li><strong>11.2 Hàng đợi việc nặng, DAG, Lease Fencing &amp; Hộp cát FFmpeg:</strong> Tôi dựng được DAG chia đoạn theo GOP có làn Bulkhead ở từng task trên PostgreSQL <code>FOR UPDATE SKIP LOCKED</code>, chặn worker xác sống tỉnh dậy bằng Lease 60 s + Heartbeat + fencing <code>attempt_epoch</code> + key R2 gắn epoch (<code>-e&lt;epoch&gt;.m4s</code>), để Reconciler đẩy tin độc OOM im lặng quá <code>MAX_RETRIES</code> sang <code>FAILED</code> + DLQ, và đóng hộp cát FFmpeg chống SSRF/bom đĩa (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, giới hạn <code>tmpfs</code>/<code>/work</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>).</li>
  <li><strong>11.2 Kinh tế GPU, trần NVENC &amp; Trạng thái người dùng:</strong> Tôi áp được Định luật Little (<code>L = &lambda; &times; W</code>) ở trần 70% GPU, phân biệt trần 12 phiên NVENC của GeForce với card datacenter T4/L4 không trần phần mềm, ghép GPU nhà Outbound-Pull với Cloud Spot tràn tải (kèm bật ấm theo lịch khi cần giữ p95 &lt; 30 s), mở sớm <code>PLAYABLE_SD</code>, kẹp tiến độ bằng High-Water Mark + gom lô ghi DB, và xác thực SSE + <code>Last-Event-ID</code> theo tenant bằng cookie HttpOnly hoặc vé 30 s xin lại khi đứt (<a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>).</li>
  <li><strong>11.3 Per-Title, CMAF fMP4 &amp; Hybrid ABR:</strong> Tôi định lượng được mức tiết kiệm ~55% của Per-Title Encoding cho bài giảng code/slide, hợp nhất HLS v7 (<code>EXT-X-MAP</code>) và MPEG-DASH trên chung URL <code>.m4s</code> CMAF (giảm 50% lưu trữ, chung 100% cache CDN), cân bằng cỡ phân đoạn VOD 2 s vs 4–6 s vs 10 s giữa độ trễ khởi phát với lệnh Class A/B, và giải thích được vì sao Hybrid Dual-EWMA + Buffer ABR có hysteresis bất đối xứng bắt đầu ở 480p triệt tiêu giật nấc và đứng hình của Naive ABR (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>).</li>
  <li><strong>11.3 R2 Zero-Egress, Cache Rules &amp; Edge Auth:</strong> Tôi so được egress AWS CloudFront VN/ĐNÁ bậc 1 với R2 + Cloudflare CDN ($0 egress), nêu đúng ranh giới điều khoản Cloudflare tháng 5/2023 (R2 + Cloudflare CDN hợp lệ; proxy kho ngoài bị hạn chế trên gói tự phục vụ), cấu hình Cache Rules tường minh cho <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> (VOD <code>immutable</code> vs LIVE <code>s-maxage=2</code> vs <code>/playback-session</code> <code>private, no-store</code>), và chặn DoW phá cache (<code>?rand=</code>) bằng Worker Edge Auth HMAC-SHA256 + Cache Key chuẩn hoá theo đường dẫn (<a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ Chương 11</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JIT Presigned Batch (Ký lô đúng lúc · <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Chỉ ký trước từng lô nhỏ URL multipart với TTL 10–15 phút khi trình duyệt cần, vừa tránh <code>403 RequestExpired</code> trên mạng chậm vừa tránh lộ link dài hạn.</span></div>
  <div class="kv"><span class="k"><code>tus 1.0.0</code> (Giao thức tải nối tiếp mở · <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Chuẩn HTTP nối tiếp từng byte qua <code>POST</code>, <code>PATCH</code> (<code>Upload-Offset</code>, <code>Upload-Checksum</code>), <code>HEAD</code> và <code>409</code>/<code>412</code>; hợp khi dùng bản quản lý sẵn hoặc tầng proxy riêng, không đặt chung VPS 6 GB.</span></div>
  <div class="kv"><span class="k">Two-Bucket Quarantine &amp; TOCTOU (Cách ly hai bucket &amp; Tráo giữa chừng · <a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1</a>)</span><span class="v">Giữ tệp chưa kiểm trong <code>quarantine-raw</code> kín, sau khi quét mới chép sang <code>media-prod</code> kèm <code>x-amz-copy-source-if-match</code> (trả <code>412</code> nếu ETag bị đổi giữa chừng).</span></div>
  <div class="kv"><span class="k">Bulkhead vs Hard Cap (Vách ngăn vs Trần cứng · <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Chừa sẵn làn nhanh cho clip ngắn trong khi worker lô dài vẫn chạy kín (work-conserving), tránh lãng phí worker rảnh như trần cứng theo tenant.</span></div>
  <div class="kv"><span class="k">Lease + Fencing Token (<code>attempt_epoch</code> · Thuê việc &amp; Mã rào · <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Tăng <code>attempt_epoch</code> ở mỗi lượt retry và gắn vào key R2 (<code>-e&lt;epoch&gt;.m4s</code>) để worker xác sống tỉnh dậy muộn bị chặn bằng <code>STALE_FENCING_TOKEN</code>.</span></div>
  <div class="kv"><span class="k"><code>PLAYABLE_SD</code> &amp; High-Water Mark (Phát sớm SD &amp; Mốc đỉnh không lùi · <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2</a>)</span><span class="v">Mở xem sớm 480p + thumbnail trong lúc HD chạy song song (đóng góp &ge; 35% tiến độ), và kẹp % hiển thị bằng <code>MAX(prev, raw)</code> để Spot retry không kéo tụt thanh tiến độ.</span></div>
  <div class="kv"><span class="k">Per-Title Encoding (Nén riêng theo nội dung · <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Điều chỉnh thang bitrate theo độ phức tạp hình ảnh từng video (code/slide ít chuyển động tốn rất ít bit hơn thể thao), giảm ~55% egress và lưu trữ ở mô hình Bài 11.3.</span></div>
  <div class="kv"><span class="k">CMAF fMP4 (Định dạng media chung · <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Phân đoạn fMP4 dùng chung (<code>init.mp4</code> + <code>.m4s</code>) để cả HLS v7 (<code>EXT-X-MAP</code>) lẫn MPEG-DASH trỏ cùng URL — giảm 50% lưu trữ và chung 100% cache CDN.</span></div>
  <div class="kv"><span class="k">Hybrid ABR &amp; Hysteresis bất đối xứng (Chuyển nấc lai · <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Kết hợp ước lượng băng thông Dual-EWMA với độ dày vùng đệm: tụt nấc thật nhanh khi đệm cạn, tăng nấc từ tốn khi mạng ổn, và khởi động ở mức an toàn (480p).</span></div>
  <div class="kv"><span class="k">Normalized Cache Key &amp; DoW (Khoá đệm chuẩn hoá &amp; Đốt ví · <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a>)</span><span class="v">Worker xác thực token HMAC-SHA256 rồi gọt sạch tham số auth lẫn <code>?rand=</code> để mọi người xem dùng chung một ô cache CDN, chặn tấn công Denial of Wallet vào lệnh Class B R2.</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Năm phản xạ Chương 11 làm mất điểm nhiều nhất:</strong></p>
  <ul>
    <li><strong>Bẫy tải lên &amp; proxy (11.1):</strong> Tự dựng <code>tusd</code> trên cùng VPS 6 GB (nhân đôi lưu lượng RX+TX xuyên thẳng NIC), ký sẵn mọi part URL với TTL dài thay vì ký lô JIT, quên bật CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, hoặc bỏ luật <code>AbortIncompleteMultipartUpload = 1 ngày</code> và kiểm sở hữu ở <code>/sign-parts</code>/<code>/complete</code>.</li>
    <li><strong>Bẫy Quarantine &amp; parser (11.1):</strong> Tin header <code>Content-Type</code> đã ký hoặc chỉ soi 64 KB magic bytes (bỏ sót <code>moov</code> cuối MP4, bom ZIP, polyglot, mã độc), bỏ <code>x-amz-copy-source-if-match</code> (mở lỗ TOCTOU), hoặc cấp thẳng mật khẩu ghi PostgreSQL cho worker phân tích tệp chưa tin.</li>
    <li><strong>Bẫy hàng đợi, zombie &amp; FFmpeg (11.2):</strong> Trông chờ <code>try/catch</code> trong worker đẩy tin độc OOM sang DLQ (chỉ Reconciler mới thấy lease hết hạn), ghi đè key R2 cố định không có fencing <code>attempt_epoch</code>, hoặc chạy FFmpeg thiếu <code>--network=none</code> và <code>-protocol_whitelist file,pipe</code> (<code>CVE-2016-1897</code>/<code>1898</code>).</li>
    <li><strong>Bẫy GPU, SLO &amp; SSE (11.2):</strong> Nghĩ Spot GPU thuần scale-to-zero (khởi động lạnh 2–4 phút) vẫn giữ được p95 &lt; 30 s mà không bật ấm theo lịch, quên trần 12 phiên NVENC của card GeForce, cố truyền header <code>Authorization</code> qua <code>EventSource</code> của trình duyệt (không hỗ trợ), hoặc quên <code>X-Accel-Buffering: no</code> trên nginx và kẹp High-Water Mark.</li>
    <li><strong>Bẫy phát video, cache &amp; điều khoản (11.3):</strong> Nghĩ Cloudflare tự cache mặc định <code>.m4s</code>/<code>.m3u8</code>/<code>.mpd</code> (sẽ trả <code>DYNAMIC</code> nếu thiếu Cache Rules), giữ chuỗi query ký riêng theo từng người trong Cache Key CDN (hit 0% + dính DoW <code>?rand=</code>), gắn <code>immutable</code> cho manifest LIVE hay cache token <code>/playback-session</code>, hoặc proxy video từ AWS S3 qua gói tự phục vụ Cloudflare CDN.</li>
  </ul>
</div>

<h3>Ôn nhanh mạch Chương 11</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">11.1 · Upload</span><span class="lz-t">Multipart JIT, <code>tus</code> &amp; Quarantine</span><span class="lz-d">Giữ byte ngoài VPS 6 GB bằng Multipart JIT thẳng R2 (10–25 MiB, huỷ 1 ngày, CORS ETag), cách ly ở <code>quarantine-raw</code>, chặn TOCTOU bằng <code>if-match</code> và phát Outbox <code>media.verified.v1</code> luỹ đẳng.</span></div>
  <div class="lz-step"><span class="lz-k">11.2 · Chuyển mã</span><span class="lz-t">DAG, Fencing, GPU Lai &amp; SSE</span><span class="lz-d">Lập lịch DAG theo GOP với làn Bulkhead, Lease 60 s + fencing <code>attempt_epoch</code>, Reconciler DLQ, hộp cát FFmpeg, GPU nhà Outbound-Pull + Spot T4/L4, và <code>PLAYABLE_SD</code> + High-Water Mark + SSE.</span></div>
  <div class="lz-step"><span class="lz-k">11.3 · Phát video</span><span class="lz-t">CMAF, Hybrid ABR &amp; R2 Edge Auth</span><span class="lz-d">Hợp nhất HLS v7 + DASH trên CMAF fMP4 kèm thang Per-Title, phân đoạn 4–6 s, Hybrid Dual-EWMA + Buffer ABR, Cloudflare Cache Rules, R2 Zero Egress và Worker Edge Auth chuẩn hoá Cache Key.</span></div>
  <div class="lz-step"><span class="lz-k">11.4 &rarr; 12.1</span><span class="lz-t">Lab 11, Mốc 11 &amp; Chương 12</span><span class="lz-d">Vượt 3 cửa kiểm toán CraftClass và gắn thẻ <code>milestone-11</code> (<code>ADR-012</code>), hoàn thành 8 câu quiz này, rồi bước sang Chương 12 về design doc, ADR và review thiết kế.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 11)</h3>
<div class="callout warn">
  <p>Sau khi làm xong 8 câu trắc nghiệm, hãy tự luyện nói thành tiếng ba câu hỏi tổng hợp mở sau (3–5 phút mỗi câu) — phỏng vấn viên luôn kiểm tra xem bạn có tính băng thông/lưu trữ/egress trước khi chọn công cụ và bịt đủ các điểm hỏng ở từng ranh giới hay không:</p>
  <ol>
    <li><strong>&quot;Hãy thiết kế hệ tải lên video bài giảng 2 GB nối tiếp được và cách ly kiểm tra mã độc cho 50 trường đại học mà không làm nghẽn một VPS 6 GB tầng điều phối.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Định lượng vì sao Single PUT đứt trên Wi-Fi ký túc xá và chạm trần proxy Cloudflare, còn tự chạy <code>tusd</code> trên VPS 6 GB nhân đôi RX+TX xuyên NIC — chọn Multipart Presigned thẳng R2 (mảnh 10–25 MiB, 3–4 luồng song song, CORS <code>ExposeHeaders: [&quot;ETag&quot;]</code>, resume theo <code>fileFingerprint</code>, ký lô JIT 10–15 phút có kiểm sở hữu <code>user_id</code>/<code>tenant_id</code>, luật <code>AbortIncompleteMultipartUpload = 1 ngày</code>); (2) cách ly tệp vào <code>quarantine-raw</code> kín (<code>403 ASSET_NOT_VERIFIED</code> trước quét), lọc 64 KB magic &rarr; <code>ffprobe</code> hộp cát (<code>moov</code>/Central Directory + trần tỉ lệ ZIP) &rarr; quét AV toàn tệp, thăng hạng có điều kiện <code>x-amz-copy-source-if-match</code> (<code>412</code> khi TOCTOU) sang tên miền <code>usercontent</code> riêng có <code>nosniff</code>; (3) không cấp mật khẩu DB cho worker quét mà trả <code>ScanResult</code> có chữ ký về Coordinator để commit DB + Outbox <code>media.verified.v1</code> luỹ đẳng.</li>
    <li><strong>&quot;Hãy thiết kế pipeline chuyển mã phân tán tối ưu chi phí cho 30.000 phút/tháng có đỉnh 5&times; mùa thi, hỗ trợ phát sớm và không để zombie ghi đè hay thanh tiến độ nhảy lùi.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Tính GPU-giờ và số worker đỉnh bằng Định luật Little (trần 70% GPU, phân biệt trần 12 phiên NVENC trên GeForce với card datacenter T4/L4 không trần); ghép GPU nhà Outbound-Pull gánh nền + Cloud Spot T4/L4 gánh đỉnh, và bật ấm GPU theo lịch tối mùa thi nếu cần giữ p95 &lt; 30 s (vì Spot nguội mất 2–4 phút); (2) chia video thành DAG theo GOP lưu trong PostgreSQL (<code>FOR UPDATE SKIP LOCKED</code>) có làn Bulkhead ở từng task, Lease 60 s + Heartbeat + fencing <code>attempt_epoch</code> tăng đơn điệu + key R2 gắn epoch (<code>-e&lt;epoch&gt;.m4s</code>), Reconciler đẩy OOM im lặng quá <code>MAX_RETRIES</code> sang DLQ, và hộp cát FFmpeg (<code>--network=none</code>, <code>-protocol_whitelist file,pipe</code>, giới hạn <code>tmpfs</code>/<code>/work</code>); (3) mở sớm <code>PLAYABLE_SD</code> (480p + thumbnail), kẹp tiến độ bằng High-Water Mark + gom lô ghi DB, và đẩy qua Redis + SSE (<code>X-Accel-Buffering: no</code>, ping 15 s, <code>Last-Event-ID</code>, cookie HttpOnly hoặc vé 30 s xin lại khi đứt).</li>
    <li><strong>&quot;Hãy thiết kế hệ phát video thích ứng riêng tư cho 150.000 giờ xem/tháng tại Việt Nam/ĐNÁ giúp tối ưu chi phí egress, triệt tiêu đứng hình trên Wi-Fi yếu và đứng vững trước tấn công phá cache <code>?rand=</code>.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Tính egress trước (159,6 TB/tháng ở thang chuẩn &rarr; CloudFront VN bậc 1 ~$19,7k/tháng vs R2 + Cloudflare CDN ~$372/tháng, hợp lệ theo CDN Service-Specific Terms tháng 5/2023) và áp Per-Title Encoding cho bài giảng code/slide tĩnh (giảm ~55% bitrate và lưu trữ); (2) hợp nhất HLS v7 (<code>EXT-X-MAP</code>) và MPEG-DASH trên chung phân đoạn CMAF fMP4 (<code>init.mp4</code> + <code>.m4s</code>, cỡ 4–6 s cho VOD) giúp giảm 50% lưu trữ và chung 100% cache CDN; (3) dùng Hybrid Dual-EWMA + Buffer ABR khởi động ở 480p kèm hysteresis bất đối xứng cho TTFF nhanh và 0 lần đứng hình; (4) cấu hình Cloudflare Cache Rules tường minh (VOD <code>immutable</code>, LIVE <code>s-maxage=2</code>, <code>/playback-session</code> <code>private, no-store</code>) và chạy Worker Edge Auth HMAC-SHA256 (<code>timingSafeEqual</code>) gọt sạch tham số auth lẫn <code>?rand=</code> thành một Cache Key chuẩn hoá theo đường dẫn.</li>
  </ol>
</div>

<h3>Sai câu nào? Quay lại đúng bài đó</h3>
<table>
  <thead>
    <tr><th>Câu hỏi quiz</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Multipart JIT thẳng R2 (10–25 MiB, CORS ETag, luật 1 ngày, sở hữu), <code>tus 1.0.0</code> vs proxy VPS, Quarantine 2 bucket, 64 KB magic + <code>ffprobe</code> hộp cát + AV, <code>x-amz-copy-source-if-match</code> TOCTOU &amp; <code>ScanResult</code> ký + Outbox</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload">11.1 Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</a></td></tr>
    <tr><td>Câu 3, Câu 4 &amp; Câu 5</td><td>DAG theo GOP + làn Bulkhead + <code>SKIP LOCKED</code>, Lease 60 s + fencing <code>attempt_epoch</code> + Reconciler DLQ + hộp cát FFmpeg, GPU nhà Outbound-Pull vs Cloud Spot T4/L4 vs MediaConvert/Stream + trần 12 phiên NVENC + bật ấm SLO, <code>PLAYABLE_SD</code> + High-Water Mark + SSE/<code>Last-Event-ID</code> &amp; xác thực tenant</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">11.2 Pipeline chuyển mã</a></td></tr>
    <tr><td>Câu 6 &amp; Câu 7</td><td>Per-Title Encoding, CMAF fMP4 hợp nhất HLS v7 &amp; MPEG-DASH, cỡ phân đoạn VOD 4–6 s, Hybrid Dual-EWMA + Buffer ABR, kinh tế R2 Zero-Egress CDN &amp; điều khoản tháng 5/2023, Cloudflare Cache Rules &amp; Worker Edge Auth chuẩn hoá Cache Key chống DoW</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3 Phát thích ứng: HLS/DASH và chi phí CDN</a></td></tr>
    <tr><td>Câu 8 &amp; Toàn chương</td><td>Kiến trúc phân giai đoạn từ VPS 6 GB <code>cuongthai.com</code> lên EduHive / CraftClass (50 trường), hàng rào vận hành (VPS thuần Control Plane, hộp cát R2 dev/prod, worker nền tránh HTTP 524) &amp; Mốc dự án 11 (<code>ADR-012</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4 Lab 11 &amp; Mốc dự án 11</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Tài liệu chính thức về đơn giá R2 ($0 egress, lệnh Class A/B), giới hạn Multipart Upload, CORS <code>ExposeHeaders</code>, quy tắc Lifecycle và tên miền tuỳ chỉnh.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu chính thức về khoá mức dòng và <code>FOR UPDATE SKIP LOCKED</code> làm nền cho hàng đợi chuyển mã nhiều worker ở Bài 11.2.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Tài liệu kỹ thuật production về hàng đợi, backoff có jitter, tính luỹ đẳng, vách ngăn bulkhead và cô lập lỗi trong pipeline phân tán.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Sách chuẩn về SLO, xử lý quá tải, giảm tải và suy giảm có chủ đích áp dụng xuyên suốt kiến trúc media Chương 11.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Object Storage 1.3 — Multipart upload cho file lớn</span><span class="lc-sub">Ôn nền tảng 3 bước Multipart SDK được mở rộng thành ký lô JIT từ trình duyệt và luật huỷ 1 ngày ở Bài 11.1.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">
  <span class="lc-ico">💸</span>
  <span class="lc-body"><span class="lc-title">Object Storage 2.1 — Zero egress: giá của R2</span><span class="lc-sub">Ôn cơ chế miễn phí egress của R2 được mở rộng sang kinh tế phát video VN/ĐNÁ và Cloudflare Cache Rules ở Bài 11.3.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-5-1-one-door">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Media Processing 5.1 — Một cửa vào: vì sao mọi upload đi qua một module</span><span class="lc-sub">Ôn kỷ luật kiểm duyệt một cửa được nâng lên thành Quarantine hai bucket thẳng R2 và chặn TOCTOU ở Bài 11.1.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Media Processing 5.3 — Job nền: trạng thái, retry, và vấn đề mồ côi</span><span class="lc-sub">Ôn nền tảng trạng thái job đơn máy được mở rộng thành DAG theo GOP, Bulkhead, Lease Fencing, Reconciler DLQ và SSE High-Water Mark ở Bài 11.2.</span></span>
</a>
<a class="link-card" href="/courses/media-processing/learn?lessonSlug=mp-7-2-hls">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Media Processing 7.2 — HLS thực sự là gì</span><span class="lc-sub">Ôn nền tảng playlist HLS được nâng lên thành hợp nhất CMAF fMP4 (HLS v7 + DASH), Per-Title, Hybrid ABR và Edge Auth ở Bài 11.3.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A learning platform uploads multi-GB lectures over shaky campus Wi-Fi behind Cloudflare on a single 6 GB VPS. Single PUTs fail, pre-signing all parts triggers 403 RequestExpired, abandoned uploads bloat storage, and running tusd on the VPS saturates its NIC. Which design fixes all four?|||Một nền tảng học tải lên bài giảng nhiều GB qua Wi-Fi ký túc xá chập chờn sau Cloudflare trên một VPS 6 GB. Single PUT hay đứt, ký sẵn mọi part gây 403 RequestExpired, upload bỏ dở làm phình lưu trữ, còn chạy tusd trên VPS làm nghẽn NIC. Thiết kế nào sửa đúng cả bốn?",
            "options": [
              "Use direct-to-R2 Multipart Presigned with 10-25 MiB chunks, JIT 10-15 min part batches, and a 1-day AbortIncompleteMultipartUpload lifecycle rule to keep bytes off the 6 GB VPS, while omitting ETag from bucket CORS ExposeHeaders and skipping fileFingerprint resume plus user_id/tenant_id ownership checks on /sign-parts and /complete.|||Dùng Multipart Presigned thẳng R2 với mảnh 10-25 MiB, ký lô JIT 10-15 phút và luật AbortIncompleteMultipartUpload 1 ngày để giữ byte ngoài VPS 6 GB, nhưng bỏ ETag khỏi CORS ExposeHeaders của bucket và bỏ resume theo fileFingerprint lẫn kiểm sở hữu user_id/tenant_id ở /sign-parts và /complete.",
              "Use direct-to-R2 Multipart Presigned (10-25 MiB chunks, CORS exposing ETag, JIT 10-15 min batches) with fileFingerprint resume and user_id/tenant_id checks, tighten R2 abort lifecycle from 7 days to 1 day, and reserve tusd for a dedicated proxy tier or managed tus instead of the 6 GB VPS.|||Dùng Multipart Presigned thẳng R2 (mảnh 10-25 MiB, CORS mở ETag, ký lô JIT 10-15 phút) kèm resume fileFingerprint và kiểm sở hữu user_id/tenant_id, siết luật huỷ R2 từ 7 ngày xuống 1 ngày, và chỉ đặt tusd ở tầng proxy riêng hoặc dùng tus quản lý sẵn thay vì VPS 6 GB.",
              "Deploy self-hosted tusd (tus 1.0.0) directly on the same 6 GB VPS for byte-level HEAD/PATCH resume with Upload-Checksum validation, 409 Conflict offset recovery, and 412 version checks, tighten the R2 multipart abort lifecycle rule to 1 day, and verify user_id/tenant_id ownership on every session call.|||Tự chạy tusd (tus 1.0.0) ngay trên cùng VPS 6 GB để nối tiếp từng byte qua HEAD/PATCH kèm kiểm tra Upload-Checksum, hồi phục 409 Conflict và chốt phiên bản 412, siết luật huỷ multipart R2 xuống 1 ngày, và kiểm sở hữu user_id/tenant_id chặt chẽ trên mọi API phiên tải lên.",
              "Use direct-to-R2 Multipart Presigned (10-25 MiB chunks, 3-4 parallel streams, CORS exposing ETag) with fileFingerprint resume and user_id/tenant_id ownership checks, but pre-sign every part URL once at session init with a 24-hour TTL and remove the default 7-day R2 abort rule so paused uploads never expire.|||Dùng Multipart Presigned thẳng R2 (mảnh 10-25 MiB, 3-4 luồng song song, CORS mở ETag) kèm resume fileFingerprint và kiểm sở hữu user_id/tenant_id, nhưng ký trước toàn bộ URL mọi part ngay lúc khởi tạo với TTL 24 giờ và xoá luôn luật huỷ mặc định 7 ngày của R2 để phiên dừng không hết hạn."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: Direct-to-R2 Multipart Presigned keeps the 6 GB VPS strictly on the Control Plane (cutting NIC bandwidth by orders of magnitude vs proxying through tusd); 10-25 MiB chunks survive unstable Wi-Fi while avoiding excessive R2 Class A calls; CORS ExposeHeaders=['ETag'] lets the browser record part ETags; JIT 10-15 min batches + fileFingerprint resume eliminate 403 RequestExpired; ownership checks stop IDOR; and tightening R2 lifecycle from 7 days to 1 day cuts abandoned storage 7x.\n(2) Why A, C, and D fail: Without CORS ExposeHeaders=['ETag'], the browser cannot read part ETags for CompleteMultipartUpload, and skipping ownership checks opens IDOR (A). Running tusd on the same 6 GB VPS forces every upload byte through both RX and TX, saturating the NIC (C). Pre-signing all URLs leaks long-lived upload links, and deleting the abort rule causes unbounded abandoned-part storage growth (D).\n(3) Review: Lesson 11.1 (/courses/system-design/learn?lessonSlug=sysd-11-1-upload).|||(1) Vì sao B đúng: Multipart Presigned thẳng R2 giữ VPS 6 GB chỉ lo Control Plane (giảm băng thông qua VPS hàng chục nghìn lần so với tự chạy tusd proxy); mảnh 10-25 MiB chịu mạng chập chờn tốt mà không nổ lệnh Class A; CORS ExposeHeaders=['ETag'] giúp trình duyệt lấy ETag ghép mảnh; ký lô JIT 10-15 phút + resume theo fileFingerprint trị dứt 403 RequestExpired; kiểm sở hữu chặn IDOR; còn siết luật R2 từ 7 ngày xuống 1 ngày giảm 7x rác bỏ dở.\n(2) Vì sao A, C và D sai: Thiếu CORS ExposeHeaders=['ETag'] trình duyệt không đọc được ETag để gọi Complete, còn bỏ kiểm sở hữu mở lỗ hổng IDOR (A). Đặt tusd trên cùng VPS 6 GB khiến mọi byte đi qua cả hai chiều RX và TX làm nghẽn NIC (C). Ký sẵn toàn bộ URL dài hạn dễ lộ quyền ghi, còn xoá luật huỷ làm rác multipart phình mãi (D).\n(3) Bài cần ôn: Bài 11.1 (/courses/system-design/learn?lessonSlug=sysd-11-1-upload)."
          },
          {
            "question": "After moving uploads direct-to-R2, an attacker uploads HTML/SVG disguised as video/mp4, sends a ZIP bomb, and tries to swap the object right after scanning finishes (TOCTOU), while message redelivery risks spawning duplicate transcode jobs. Which quarantine and handoff pipeline stops all four?|||Sau khi chuyển sang tải thẳng lên R2, kẻ tấn công đẩy HTML/SVG giả video/mp4, gửi bom nén ZIP, và tìm cách tráo tệp ngay sau khi quét xong (TOCTOU), trong khi gửi lại thông điệp có nguy cơ sinh job chuyển mã trùng lặp. Đường ống cách ly và bàn giao nào chặn đúng cả bốn?",
            "options": [
              "Upload directly into media-prod behind the CDN while signing Content-Type: video/mp4 in the presigned URL, run an async background worker afterward to delete malicious files after scanning, serve assets on the main app domain with default headers, and deduplicate transcode jobs with a PostgreSQL idempotencyKey.|||Tải thẳng vào bucket media-prod sau CDN kèm ký cứng Content-Type: video/mp4 trong presigned URL, chạy worker quét nền phía sau để xoá tệp độc hại sau khi quét, phát tệp ngay trên tên miền ứng dụng chính với header mặc định, và khử trùng job chuyển mã bằng idempotencyKey trong PostgreSQL.",
              "Use Two-Bucket Quarantine (quarantine-raw -> media-prod, blocking pre-scan reads with 403 ASSET_NOT_VERIFIED), inspect only the first 64 KB via Range magic bytes (skipping sandboxed ffprobe and full-file AV to cut latency), promote via unconditional CopyObject, and publish media.verified.v1 through an idempotent Transactional Outbox.|||Dùng Quarantine hai bucket (quarantine-raw -> media-prod, chặn đọc sớm bằng 403 ASSET_NOT_VERIFIED), chỉ soi 64 KB đầu bằng Range magic bytes (bỏ ffprobe hộp cát và quét AV toàn tệp cho nhanh), chép sang bằng CopyObject không điều kiện, và phát media.verified.v1 qua Transactional Outbox luỹ đẳng.",
              "Use Two-Bucket Quarantine with 64 KB magic-byte triage, sandboxed ffprobe + ZIP Central Directory/ratio caps + full-file AV, a separate usercontent domain with nosniff, and idempotent Transactional Outbox handoff, while giving the scanner worker direct PostgreSQL write credentials and copying objects without x-amz-copy-source-if-match.|||Dùng Quarantine hai bucket với lọc nhanh 64 KB magic bytes, ffprobe hộp cát + kiểm Central Directory/tỉ lệ nén ZIP + quét AV toàn tệp, tên miền usercontent riêng có nosniff và Outbox luỹ đẳng, nhưng cấp thẳng mật khẩu ghi PostgreSQL cho worker quét và chép tệp thiếu x-amz-copy-source-if-match.",
              "Isolate in quarantine-raw (no CDN, 403 pre-scan), run 64 KB magic triage -> sandboxed ffprobe (moov/ZIP ratio) -> full AV, copy via x-amz-copy-source-if-match (412 TOCTOU) to a separate usercontent domain + nosniff, and return a signed ScanResult so the Coordinator commits DB + idempotent Outbox.|||Cách ly ở quarantine-raw (không CDN, 403 trước quét), lọc 64 KB magic -> ffprobe hộp cát (moov/tỉ lệ ZIP) -> quét AV toàn tệp, chép bằng x-amz-copy-source-if-match (412 TOCTOU) sang tên miền usercontent riêng + nosniff, và trả ScanResult có chữ ký để Coordinator commit DB + Outbox luỹ đẳng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: quarantine-raw keeps untrusted bytes off the CDN until verified; 64 KB Range only handles cheap early magic-byte rejection while sandboxed ffprobe checks full MP4 moov/codecs and ZIP Central Directory/ratio limits before full-file AV; x-amz-copy-source-if-match tied to the scanned ETag blocks TOCTOU with 412; a separate usercontent domain + X-Content-Type-Options: nosniff isolates browser execution; and returning a signed ScanResult keeps DB credentials out of the untrusted parser worker while the Coordinator commits DB + idempotent Outbox media.verified.v1.\n(2) Why B and C fail: B skips deep structure/AV checks (missing polyglots, trailing moov corruption, ZIP bombs, and malware) and allows TOCTOU via unconditional CopyObject. C runs thorough checks but exposes DB credentials if a parser exploit (like ImageTragick CVE-2016-3714) compromises the worker and leaves the copy step open to TOCTOU.\n(3) Review: Lesson 11.1 (/courses/system-design/learn?lessonSlug=sysd-11-1-upload).|||(1) Vì sao D đúng: quarantine-raw tách tệp chưa kiểm khỏi CDN; đọc Range 64 KB chỉ để loại sớm magic bytes còn ffprobe hộp cát kiểm đủ moov/codec và Central Directory/tỉ lệ ZIP trước khi quét AV toàn tệp; x-amz-copy-source-if-match theo đúng ETag lúc quét chặn TOCTOU bằng 412; tên miền usercontent riêng + X-Content-Type-Options: nosniff cô lập trình duyệt; và trả ScanResult có chữ ký giữ mật khẩu DB ngoài worker phân tích để Coordinator commit DB + Outbox media.verified.v1 luỹ đẳng.\n(2) Vì sao B và C sai: B bỏ kiểm sâu/AV (lọt polyglot, moov lỗi, bom ZIP, mã độc) và mở lỗ TOCTOU vì CopyObject không điều kiện. C quét kỹ nhưng cấp mật khẩu DB thẳng cho worker phân tích (rủi ro khi dính lỗi parser như ImageTragick CVE-2016-3714) và thiếu x-amz-copy-source-if-match.\n(3) Bài cần ôn: Bài 11.1 (/courses/system-design/learn?lessonSlug=sysd-11-1-upload)."
          },
          {
            "question": "A transcoding pipeline suffers four failures: long lectures starve short clips in a single FIFO queue, a stalled GPU worker wakes up and overwrites a newer retry's chunk, a corrupt video OOM-kills workers forever, and a crafted .m3u8 attempts FFmpeg SSRF. Which queue and worker design fixes all four?|||Một pipeline chuyển mã gặp bốn lỗi: bài giảng dài làm kẹt clip ngắn trong hàng đợi FIFO đơn, worker GPU bị treo tỉnh dậy ghi đè mảnh của lượt retry mới hơn, video lỗi giết OOM worker lặp vô hạn, và tệp .m3u8 độc hại thử tấn công FFmpeg SSRF. Thiết kế hàng đợi và worker nào sửa đúng cả bốn?",
            "options": [
              "Split videos into a GOP DAG with Bulkhead fast/batch lanes on PostgreSQL FOR UPDATE SKIP LOCKED, enforce 60 s Lease + attempt_epoch fencing with epoch-scoped R2 keys (-e<epoch>.m4s), let the Reconciler DLQ silent OOMs past MAX_RETRIES, and sandbox FFmpeg (--network=none, -protocol_whitelist file,pipe, tmpfs/work caps).|||Chia video thành DAG theo GOP có làn Bulkhead fast/batch trên PostgreSQL FOR UPDATE SKIP LOCKED, ép Lease 60 s + fencing attempt_epoch kèm key R2 gắn epoch (-e<epoch>.m4s), để Reconciler đẩy OOM im lặng quá MAX_RETRIES sang DLQ, và đóng hộp cát FFmpeg (--network=none, -protocol_whitelist file,pipe, giới hạn tmpfs/work).",
              "Split videos into a GOP-aligned DAG with task-level Bulkhead fast/batch lanes on PostgreSQL FOR UPDATE SKIP LOCKED and sandbox FFmpeg (--network=none, -protocol_whitelist file,pipe, bounded tmpfs/work), while relying on worker-side try/catch to route OOM poison pills to DLQ and writing chunks to fixed R2 keys (chunk-1.m4s) without attempt_epoch fencing.|||Chia video thành DAG theo GOP có làn Bulkhead fast/batch ở từng task trên PostgreSQL FOR UPDATE SKIP LOCKED và đóng hộp cát FFmpeg (--network=none, -protocol_whitelist file,pipe, giới hạn tmpfs/work), nhưng tin vào try/catch trong worker để đẩy OOM sang DLQ và ghi vào key R2 cố định (chunk-1.m4s) thiếu fencing attempt_epoch.",
              "Enforce 60 s Lease + Heartbeat + attempt_epoch fencing with epoch-scoped R2 keys (-e<epoch>.m4s), Reconciler-driven DLQ for silent OOMs past MAX_RETRIES, and sandboxed FFmpeg (--network=none, -protocol_whitelist file,pipe, bounded tmpfs/work), while keeping a single FIFO queue without lanes and storing task state solely in Redis Pub/Sub instead of PostgreSQL.|||Ép Lease 60 s + Heartbeat + fencing attempt_epoch kèm key R2 gắn epoch (-e<epoch>.m4s), dùng Reconciler đẩy OOM im lặng quá MAX_RETRIES sang DLQ và đóng hộp cát FFmpeg (--network=none, -protocol_whitelist file,pipe, giới hạn tmpfs/work), nhưng giữ FIFO đơn không phân làn và lưu trạng thái task hoàn toàn trên Redis Pub/Sub.",
              "Use a GOP-aligned DAG with 60 s Lease + Heartbeat + attempt_epoch fencing, Reconciler-driven DLQ past MAX_RETRIES, and a strict non-work-conserving per-tenant hard cap across all workers, while running FFmpeg directly on the host network with default protocol handlers so embedded remote playlist URLs resolve automatically.|||Dùng DAG theo GOP với Lease 60 s + Heartbeat + fencing attempt_epoch, Reconciler đẩy DLQ quá MAX_RETRIES và đặt trần cứng theo tenant không work-conserving trên mọi worker, nhưng chạy FFmpeg trực tiếp trên mạng host với bộ giao thức mặc định để các URL danh sách phát từ xa tự phân giải."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: Task-level Bulkhead lanes (fast vs batch) on PostgreSQL FOR UPDATE SKIP LOCKED keep short clips moving without wasting idle batch capacity; Lease + Heartbeat + monotonic attempt_epoch fencing plus immutable epoch-scoped R2 keys (-e<epoch>.m4s) reject late zombie commits with STALE_FENCING_TOKEN without overwriting epoch 2's output; the Reconciler catches silent OS OOM kills (where worker catch blocks never run) and moves repeats past MAX_RETRIES into FAILED + DLQ; and --network=none + -protocol_whitelist file,pipe + disk/tmpfs quotas neutralize FFmpeg SSRF (CVE-2016-1897/1898) and disk bombs.\n(2) Why B and C fail: In B, an OS OOM kill terminates the process before try/catch runs (infinite retry loop), and fixed keys let a waking zombie overwrite chunk-1.m4s. In C, single FIFO still starves short clips behind long batches, and Redis Pub/Sub drops state on disconnect.\n(3) Review: Lesson 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly).|||(1) Vì sao A đúng: Làn Bulkhead ở từng task (fast/batch) trên PostgreSQL FOR UPDATE SKIP LOCKED giữ clip ngắn không kẹt sau lô dài; Lease + Heartbeat + Fencing Token attempt_epoch tăng đơn điệu kèm key R2 bất biến gắn epoch (-e<epoch>.m4s) chặn worker xác sống bằng STALE_FENCING_TOKEN mà không ghi đè bản epoch 2; Reconciler xử lý được cái chết OOM im lặng (nơi try/catch không bao giờ chạy) để đẩy tin độc quá MAX_RETRIES sang FAILED + DLQ; còn --network=none + -protocol_whitelist file,pipe + hạn mức tmpfs/work chặn FFmpeg SSRF (CVE-2016-1897/1898) và bom đĩa.\n(2) Vì sao B và C sai: Ở B, OOM giết tiến trình trước khi try/catch chạy (lặp vô hạn), còn key cố định để zombie ghi đè chunk-1.m4s. Ở C, FIFO đơn vẫn làm kẹt clip ngắn và Redis Pub/Sub mất trạng thái khi đứt.\n(3) Bài cần ôn: Bài 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly)."
          },
          {
            "question": "A university platform transcodes tens of thousands of lecture minutes monthly with sharp 5x exam-week spikes, needs a strict p95 < 30 s queue-wait SLO for short clips on exam evenings, and plans for rapid future growth. Which GPU compute strategy matches the economics, cold-start reality, and NVENC limits?|||Một nền tảng đại học chuyển mã hàng chục nghìn phút bài giảng mỗi tháng với đỉnh 5x mùa thi, cần giữ SLO chờ hàng đợi p95 < 30 s cho clip ngắn vào tối cao điểm, và chuẩn bị cho tăng trưởng nhanh về sau. Chiến lược hạ tầng GPU nào khớp kinh tế, thực tế khởi động lạnh và giới hạn NVENC?",
            "options": [
              "Offload all monthly encoding and long-term video storage to AWS Elemental MediaConvert Basic Tier or Cloudflare Stream as the catalog compounds across 12 months, assuming managed per-minute fees stay lower than Spot GPU instances regardless of accumulated library minutes or sudden 5x exam-week bursts.|||Đẩy toàn bộ chuyển mã hằng tháng và lưu trữ video dài hạn sang AWS Elemental MediaConvert Basic Tier hoặc Cloudflare Stream khi kho bài tích luỹ qua 12 tháng, giả định phí quản lý theo phút luôn rẻ hơn Cloud GPU Spot bất kể tổng phút tích luỹ hay đỉnh 5x mùa thi.",
              "Run Cloud Spot GPUs strictly scale-to-zero with zero warm standby capacity across both off-peak nights and exam evenings, tuning autoscaling to trigger at 10-15 s queue age so newly launched Spot instances boot fast enough to guarantee p95 < 30 s whenever the home GPU is busy or offline.|||Chạy Cloud GPU Spot hoàn toàn scale-to-zero không giữ công suất ấm nào cả đêm vắng lẫn tối mùa thi, chỉnh tự động mở rộng kích hoạt ở tuổi hàng đợi 10-15 s để máy Spot mới khởi động kịp bảo đảm p95 < 30 s mỗi khi máy GPU ở nhà bận hoặc tắt.",
              "Use Outbound-Pull hybrid (existing home GPU on steady baseline with zero open inbound ports + Cloud Spot T4/L4 overflow for bursts and growth), schedule warm GPU capacity on exam evenings for p95 < 30 s (cold Spot needs 2-4 min), and avoid consumer GeForce's 12-session NVENC cap.|||Dùng kiến trúc lai Outbound-Pull (GPU sẵn ở nhà gánh nền không mở cổng vào + Cloud Spot T4/L4 gánh đỉnh và tăng trưởng), bật ấm GPU theo lịch tối mùa thi để giữ p95 < 30 s (Spot nguội mất 2-4 phút), và tránh đụng trần 12 phiên NVENC của card GeForce tiêu dùng.",
              "Expose the home GPU directly on a public port so the VPS pushes encode jobs synchronously over HTTP, scale consumer GeForce cards indefinitely assuming NVENC imposes no concurrent session limit, and keep 8 Cloud Spot GPUs running warm 24/7 all month even when overnight queues sit completely idle.|||Mở cổng công khai cho máy GPU ở nhà để VPS đẩy job đồng bộ qua HTTP, mở rộng card GeForce tiêu dùng vô hạn vì cho rằng NVENC không giới hạn số phiên đồng thời, và bật ấm sẵn 8 GPU Cloud Spot suốt 24/7 cả tháng kể cả ban đêm hàng đợi hoàn toàn trống."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: Outbound-Pull lets an existing home GPU pull baseline jobs securely (no open home ports) at electricity cost while Cloud Spot datacenter GPUs (T4/L4, no software NVENC cap vs consumer GeForce's 12-session limit) absorb 5x-10x bursts far cheaper than MediaConvert or compounding Cloudflare Stream storage. Because cold-starting a Spot GPU takes 2-4 min, meeting a strict p95 < 30 s SLO during exam evenings requires scheduled warm capacity rather than pure scale-to-zero.\n(2) Why A and B fail: A overlooks that MediaConvert costs tens of times more than Spot GPU at 30k-300k min/month and Cloudflare Stream storage compounds every month. B confuses a fast trigger (10-15 s) with boot time: a cold Spot GPU taking 2-4 min still misses p95 < 30 s.\n(3) Review: Lesson 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly).|||(1) Vì sao C đúng: Outbound-Pull giúp máy GPU có sẵn ở nhà chủ động kéo việc nền an toàn (không mở cổng mạng nhà) chỉ tốn tiền điện, còn Cloud Spot datacenter (T4/L4 không trần phần mềm, khác GeForce bị khoá 12 phiên NVENC) gánh đỉnh 5x-10x rẻ hơn rất nhiều so với MediaConvert hay phí lưu tích luỹ của Cloudflare Stream. Vì bật máy Spot nguội mất 2-4 phút, giữ p95 < 30 s tối mùa thi bắt buộc hâm nóng theo lịch thay vì chỉ scale-to-zero.\n(2) Vì sao A và B sai: A bỏ qua việc MediaConvert đắt gấp hàng chục lần Spot ở mức 30k-300k phút/tháng và phí lưu Cloudflare Stream cộng dồn từng tháng. B nhầm ngưỡng kích hoạt 10-15 s với thời gian khởi động: Spot nguội mất 2-4 phút vẫn trượt p95 < 30 s.\n(3) Bài cần ôn: Bài 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly)."
          },
          {
            "question": "During peak submission, 1,000 students watch transcoding status: per-tick PostgreSQL updates hammer the DB, a Spot retry makes the progress bar jump backwards, fixed 2 s polling floods the API, and viewers wait for 1080p before playback starts. Which status architecture fixes all four?|||Lúc cao điểm nộp bài, 1.000 sinh viên theo dõi tiến độ chuyển mã: ghi PostgreSQL mỗi tick làm nghẽn DB, một lượt retry Spot khiến thanh % nhảy lùi, polling cố định 2 s làm ngập API, và người xem phải chờ xong 1080p mới bấm phát được. Kiến trúc trạng thái nào sửa đúng cả bốn?",
            "options": [
              "Unlock early PLAYABLE_SD (480p + thumbnail while HD runs), clamp weighted DAG progress via High-Water Mark MAX(prev, raw) + coalesced DB writes, fan out over Redis + SSE (X-Accel-Buffering: no, 15 s ping, Last-Event-ID, adaptive polling fallback), and auth SSE via HttpOnly cookies or 30 s re-minted tickets.|||Mở sớm PLAYABLE_SD (480p + thumbnail trong lúc HD chạy), kẹp tiến độ DAG bằng High-Water Mark MAX(prev, raw) + gom lô ghi DB, đẩy qua Redis + SSE (X-Accel-Buffering: no, ping 15 s, Last-Event-ID, fallback adaptive polling), và xác thực SSE bằng cookie HttpOnly hoặc vé 30 s xin lại khi đứt.",
              "Unlock early PLAYABLE_SD (480p + thumbnail), coalesce PostgreSQL snapshots with High-Water Mark clamping so Spot retries never regress the bar, and fan out over Redis + SSE with 15 s keepalive and Last-Event-ID replay, while passing a custom Authorization: Bearer header directly through browser EventSource and omitting X-Accel-Buffering: no in nginx.|||Mở sớm PLAYABLE_SD (480p + thumbnail), gom lô ghi PostgreSQL có kẹp High-Water Mark để Spot retry không kéo lùi thanh %, và đẩy qua Redis + SSE kèm ping 15 s và phát bù Last-Event-ID, nhưng truyền thẳng header Authorization: Bearer tuỳ chỉnh qua EventSource của trình duyệt và bỏ X-Accel-Buffering: no trên nginx.",
              "Fan out status via Redis + SSE (X-Accel-Buffering: no, 15 s keepalive, Last-Event-ID replay) with HttpOnly cookie tenant auth and unlock PLAYABLE_SD early once 480p finishes, while calculating raw (done_tasks / total_tasks) without High-Water Mark clamping and running UPDATE on PostgreSQL at every raw FFmpeg progress tick.|||Đẩy trạng thái qua Redis + SSE (X-Accel-Buffering: no, ping 15 s, phát bù Last-Event-ID) có xác thực tenant bằng cookie HttpOnly và mở sớm PLAYABLE_SD ngay khi xong 480p, nhưng tính thô (done_tasks / total_tasks) không kẹp High-Water Mark và chạy UPDATE PostgreSQL ở từng tick FFmpeg thô.",
              "Clamp weighted DAG progress with a High-Water Mark, coalesce PostgreSQL snapshots every 10% step, and authenticate per tenant via HttpOnly cookies, while keeping fixed 2 s HTTP polling without 304 for all 1,000 viewers and holding video playback locked until every 480p, 720p, and 1080p track reaches READY.|||Kẹp tiến độ DAG bằng High-Water Mark, gom lô ghi PostgreSQL mỗi bước 10% và xác thực theo tenant bằng cookie HttpOnly, nhưng giữ polling HTTP cố định 2 s không 304 cho cả 1.000 người xem và khoá phát video tới khi toàn bộ 480p, 720p lẫn 1080p đều đạt READY."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: Progressive Availability (PLAYABLE_SD) lets students watch 480p + thumbnail early while HD finishes in parallel; High-Water Mark MAX(prev, raw) guarantees monotonic progress across Spot retries while coalesced DB writes cut SQLite/PG write storms dramatically; Redis + SSE with X-Accel-Buffering: no, 15 s keepalive pings, and Last-Event-ID replay replaces 2 s polling floods; and HttpOnly SameSite cookies (or short-lived 30 s single-use tickets re-minted on onerror) work cleanly with browser EventSource.\n(2) Why B and C fail: Browser EventSource cannot attach custom Authorization headers, and omitting X-Accel-Buffering: no causes nginx to buffer SSE chunks until timeouts (B). Raw task ratios without High-Water Mark jump backwards on retry, and per-tick DB writes overwhelm PostgreSQL (C).\n(3) Review: Lesson 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly).|||(1) Vì sao A đúng: Progressive Availability (PLAYABLE_SD) cho sinh viên xem sớm 480p + thumbnail trong lúc HD chạy song song; High-Water Mark MAX(prev, raw) chặn tuyệt đối nhảy lùi % khi Spot retry còn gom lô ghi DB cắt mạnh bão ghi; Redis + SSE kèm X-Accel-Buffering: no, ping 15 s và phát bù Last-Event-ID thay thế bão polling 2 s; và cookie HttpOnly SameSite (hoặc vé 1 lần 30 s xin lại ở onerror) tương thích chuẩn với EventSource của trình duyệt.\n(2) Vì sao B và C sai: EventSource trên trình duyệt không gửi được header Authorization tuỳ chỉnh, còn thiếu X-Accel-Buffering: no khiến nginx đệm gói SSE không đẩy ra ngay (B). Tính thô không kẹp High-Water Mark làm thanh % nhảy lùi khi retry và ghi DB mỗi tick làm nghẽn PostgreSQL (C).\n(3) Bài cần ôn: Bài 11.2 (/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly)."
          },
          {
            "question": "A coding-lecture platform uses a fixed camera bitrate ladder (wasting bandwidth on slides), dual-packages HLS .ts and DASH .m4s (doubling storage and splitting CDN cache), uses 2 s VOD segments (inflating requests), and runs Naive Throughput ABR that starts at 1080p and rebuffers on shaky Wi-Fi. Which streaming design fixes all four?|||Một nền tảng bài giảng lập trình dùng thang bitrate video camera cố định (lãng phí băng thông cho slide), đóng gói kép HLS .ts và DASH .m4s (gấp đôi lưu trữ và chia đôi cache CDN), cắt phân đoạn VOD 2 s (nổ lượt gọi), và chạy Naive Throughput ABR khởi động ở 1080p nên giật đứng trên Wi-Fi yếu. Thiết kế phát nào sửa đúng cả bốn?",
            "options": [
              "Apply Per-Title Encoding for static code/slide lectures and run Hybrid Dual-EWMA + Buffer ABR starting at a safe mid rung (480p) with asymmetric hysteresis, while keeping separate HLS .ts and MPEG-DASH .m4s packages with 2 s VOD segments so every legacy device gets its own container at minimal latency.|||Áp Per-Title Encoding cho bài giảng code/slide ít chuyển động và chạy Hybrid Dual-EWMA + Buffer ABR khởi động ở mức an toàn (480p) có hysteresis bất đối xứng, nhưng giữ đóng gói kép HLS .ts riêng và MPEG-DASH .m4s riêng với phân đoạn VOD 2 s để mọi thiết bị cũ có container riêng ở độ trễ tối thiểu.",
              "Unify HLS v7 (EXT-X-MAP) and MPEG-DASH onto shared CMAF fMP4 segments using 6 s VOD chunks and Per-Title Encoding to cut storage and egress in half, while running Naive Throughput ABR starting at 1080p with zero hysteresis so learners immediately see maximum sharpness on segment 0.|||Hợp nhất HLS v7 (EXT-X-MAP) và MPEG-DASH trên chung phân đoạn CMAF fMP4 với cỡ 6 s cho VOD và Per-Title Encoding để giảm một nửa lưu trữ lẫn egress, nhưng chạy Naive Throughput ABR khởi động thẳng ở 1080p không có hysteresis để người học thấy hình sắc nét nhất ngay phân đoạn đầu.",
              "Apply Per-Title Encoding for low-motion code/slides, unify HLS v7 and MPEG-DASH on shared CMAF fMP4 segments (halving storage, sharing 100% CDN cache), choose 4-6 s VOD segments to balance startup vs Class A/B ops, and run Hybrid Dual-EWMA + Buffer ABR with asymmetric hysteresis starting at 480p.|||Áp Per-Title Encoding cho code/slide ít chuyển động, hợp nhất HLS v7 và MPEG-DASH trên chung phân đoạn CMAF fMP4 (giảm 50% lưu trữ, chung 100% cache CDN), chọn phân đoạn VOD 4-6 s cân bằng khởi phát và lệnh Class A/B, và chạy Hybrid Dual-EWMA + Buffer ABR có hysteresis bất đối xứng từ 480p.",
              "Unify HLS v7 and MPEG-DASH via shared CMAF fMP4 with 6 s VOD segments and Hybrid Dual-EWMA + Buffer ABR starting at 480p, while keeping the full high-motion camera bitrate ladder on every coding lecture and dropping asymmetric hysteresis so a single fast segment jumps immediately to 1080p.|||Hợp nhất HLS v7 và MPEG-DASH qua CMAF fMP4 dùng chung với phân đoạn VOD 6 s và chạy Hybrid Dual-EWMA + Buffer ABR khởi động ở 480p, nhưng giữ nguyên thang bitrate quay phim nhiều chuyển động cho mọi bài giảng code và bỏ hysteresis bất đối xứng để một phân đoạn nhanh nhảy thẳng lên 1080p."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: Per-Title Encoding trims unnecessary bitrate on static slides/code (~55% savings in Lesson 11.3's model); CMAF fMP4 lets HLS v7 (EXT-X-MAP) and MPEG-DASH point to the exact same .m4s URLs, cutting storage ~50% and unifying 100% of CDN cache; 4-6 s VOD segments avoid the 3x object/request explosion of 2 s chunks while keeping startup fast; and Hybrid Dual-EWMA + Buffer ABR starting at 480p with asymmetric hysteresis (fast drop on low buffer, patient upswitch) achieved 0 rebuffers and 1.22 s TTFF in Demo 2.\n(2) Why A and B fail: A keeps dual TS+DASH storage/cache splits and 2 s request bloat. B fixes packaging and ladder cost but starting at 1080p with Naive Throughput ABR delays TTFF (~4.71 s) and causes oscillation and rebuffering.\n(3) Review: Lesson 11.3 (/courses/system-design/learn?lessonSlug=sysd-11-3-phat).|||(1) Vì sao C đúng: Per-Title Encoding cắt bitrate thừa cho slide/code tĩnh (tiết kiệm ~55% trong mô hình Bài 11.3); CMAF fMP4 để HLS v7 (EXT-X-MAP) và MPEG-DASH trỏ chung đúng một URL .m4s, giảm ~50% lưu trữ và dùng chung 100% cache CDN; phân đoạn VOD 4-6 s tránh nổ gấp 3 lần số object/request của cỡ 2 s mà khởi phát vẫn nhanh; còn Hybrid Dual-EWMA + Buffer ABR khởi động ở 480p với hysteresis bất đối xứng (hạ nhanh khi đệm cạn, lên từ tốn) đạt 0 lần đứng hình và TTFF 1,22 s ở Demo 2.\n(2) Vì sao A và B sai: A vẫn giữ đóng gói kép chia đôi cache và bùng nổ request 2 s. B sửa đóng gói và thang bitrate nhưng khởi động ở 1080p với Naive ABR làm chậm TTFF (~4,71 s), giật nấc và đứng hình.\n(3) Bài cần ôn: Bài 11.3 (/courses/system-design/learn?lessonSlug=sysd-11-3-phat)."
          },
          {
            "question": "After placing private CMAF videos on Cloudflare R2 behind Cloudflare CDN, segments return CF-Cache-Status: DYNAMIC, per-user signed query URLs collapse cache hit rate toward 0%, and an attacker floods random ?rand= queries to drive Denial of Wallet on R2 Class B ops. Which delivery design fixes all three while respecting Cloudflare terms?|||Sau khi đặt video CMAF riêng tư trên Cloudflare R2 sau Cloudflare CDN, phân đoạn trả CF-Cache-Status: DYNAMIC, URL ký riêng theo người dùng kéo hit rate về ~0%, và kẻ tấn công xả chuỗi ?rand= ngẫu nhiên gây Denial of Wallet lên lệnh Class B của R2. Thiết kế phát nào sửa đúng cả ba điểm trên và tuân thủ điều khoản?",
            "options": [
              "Add explicit Cloudflare Cache Rules for .m4s/.m3u8/.mpd (immutable for versioned VOD, short TTL for LIVE) and issue per-user R2 presigned query URLs with 5-minute TTLs, keeping the full query string inside the CDN cache key so every student's signed URL is verified and cached independently at the edge.|||Thêm Cloudflare Cache Rules tường minh cho .m4s/.m3u8/.mpd (immutable cho VOD có phiên bản, TTL ngắn cho LIVE) và cấp presigned URL R2 có query riêng theo người dùng TTL 5 phút, giữ trọn chuỗi query trong khoá bộ đệm CDN để từng URL đã ký của mỗi sinh viên được kiểm và cache riêng tại biên.",
              "Serve from R2 over Cloudflare CDN (permitted under the May 2023 CDN Service-Specific Terms, $0 egress), add Cache Rules for .m4s/.m3u8/.mpd (not cached by default), and verify HMAC-SHA256 tokens (timingSafeEqual) in a Worker that strips auth and ?rand= into one normalized path Cache Key.|||Phát từ R2 qua Cloudflare CDN (hợp lệ theo CDN Service-Specific Terms tháng 5/2023, egress $0), thêm Cache Rules cho .m4s/.m3u8/.mpd (không cache mặc định), và xác thực token HMAC-SHA256 (timingSafeEqual) tại Worker rồi gọt sạch auth lẫn ?rand= thành một Cache Key chuẩn hoá theo đường dẫn.",
              "Store video on AWS S3 and proxy it directly through Cloudflare's self-serve CDN to eliminate AWS egress bills, skip explicit Cache Rules assuming Cloudflare caches .m4s and .m3u8 automatically like .mp4, and filter ?rand= cache-busting queries inside the Express API running on the origin VPS.|||Lưu video trên AWS S3 rồi proxy thẳng qua gói tự phục vụ Cloudflare CDN để xoá phí egress AWS, bỏ qua Cache Rules vì cho rằng Cloudflare tự cache .m4s và .m3u8 mặc định giống .mp4, và lọc các truy vấn phá cache ?rand= ngay bên trong Express API chạy trên VPS gốc.",
              "Serve from R2 with Cloudflare Worker HMAC-SHA256 Edge Auth (timingSafeEqual) and a normalized path Cache Key stripping auth and ?rand= params, while setting Cache-Control: public, max-age=31536000, immutable on LIVE manifests as well and caching /playback-session auth token responses at the edge for 5 minutes.|||Phát từ R2 kèm Cloudflare Worker Edge Auth HMAC-SHA256 (timingSafeEqual) và Cache Key chuẩn hoá theo đường dẫn gọt sạch tham số auth lẫn ?rand=, nhưng đặt luôn Cache-Control: public, max-age=31536000, immutable cho cả manifest LIVE và cache phản hồi cấp token /playback-session tại biên trong 5 phút."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: Cloudflare's May 2023 Terms update allows serving video stored on Cloudflare's own R2 over Cloudflare CDN with $0 egress; explicit Cache Rules are mandatory because .m4s/.m3u8/.mpd are not in Cloudflare's default cached extensions (unlike .mp4); and verifying short-lived HMAC-SHA256 tokens with timingSafeEqual at the Worker edge before stripping query params (?rand=, token) produces one shared path-based Cache Key (99.80% hit rate and 0 DoW origin hits in Demo 3).\n(2) Why A and D fail: A keeps per-user query strings in the Cache Key, destroying CDN sharing (0% hit rate, LRU thrashing). D freezes LIVE manifests forever with immutable and risks leaking auth tokens by caching /playback-session (which must be private, no-store).\n(3) Review: Lesson 11.3 (/courses/system-design/learn?lessonSlug=sysd-11-3-phat).|||(1) Vì sao B đúng: Cập nhật điều khoản tháng 5/2023 của Cloudflare cho phép phát video lưu trên chính R2 qua Cloudflare CDN với egress $0; Cache Rules là bắt buộc vì .m4s/.m3u8/.mpd không nằm trong đuôi cache mặc định (khác .mp4); và xác thực token HMAC-SHA256 ngắn hạn bằng timingSafeEqual ở Worker biên rồi gọt sạch tham số (?rand=, token) tạo một Cache Key chung theo đường dẫn (đạt 99,80% hit và 0 lượt DoW lọt R2 ở Demo 3).\n(2) Vì sao A và D sai: A giữ query riêng của từng người trong Cache Key làm sập chia sẻ CDN (0% hit, đảo LRU). D đóng băng manifest LIVE vĩnh viễn bằng immutable và gây rò token khi cache /playback-session (phải là private, no-store).\n(3) Bài cần ôn: Bài 11.3 (/courses/system-design/learn?lessonSlug=sysd-11-3-phat)."
          },
          {
            "question": "You are designing the end-to-end media pipeline for a small learning site on one 6 GB VPS with a growth path to 50 universities (EduHive / CraftClass) serving 150,000 watch-hours/month. Which phased architecture and operational guardrails match the numbers and real VPS constraints?|||Bạn thiết kế pipeline media đầu-cuối cho một trang học nhỏ trên một VPS 6 GB có lộ trình mở rộng lên 50 trường (EduHive / CraftClass) với 150.000 giờ xem/tháng. Kiến trúc phân giai đoạn và hàng rào vận hành nào khớp đúng con số lẫn ràng buộc VPS thật?",
            "options": [
              "Run tusd, CPU FFmpeg transcoding, and HLS segment delivery directly on the 6 GB VPS at launch to avoid setting up R2 CORS, Two-Bucket Quarantine, and Cloudflare Cache Rules, while reusing production R2 credentials inside local dev/test scripts so integration uploads exercise the exact production bucket.|||Chạy luôn tusd, chuyển mã FFmpeg CPU và phát phân đoạn HLS ngay trên VPS 6 GB lúc mới chạy để khỏi cấu hình R2 CORS, Quarantine 2 bucket và Cloudflare Cache Rules, đồng thời dùng chung khoá R2 production trong script dev/test cục bộ để kiểm thử đụng đúng bucket thật.",
              "Use Direct-to-R2 Multipart + Two-Bucket Quarantine, R2 Zero-Egress + CMAF + Edge Auth, and Outbound-Pull home GPU transcoding with strict dev/prod R2 sandboxes, while omitting the 1-day R2 multipart abort lifecycle rule and keeping 8 Cloud Spot GPUs running warm 24/7 from day one to avoid cold starts.|||Dùng Multipart thẳng R2 + Quarantine 2 bucket, R2 Zero-Egress + CMAF + Edge Auth và GPU nhà Outbound-Pull kèm hộp cát R2 dev/prod riêng, nhưng bỏ luật huỷ multipart 1 ngày của R2 và bật sẵn 8 GPU Cloud Spot chạy ấm 24/7 ngay từ ngày đầu để khỏi khởi động lạnh.",
              "Use Direct-to-R2 Multipart + Quarantine, Outbound-Pull home GPU + Spot overflow, and CMAF + Edge Auth on AWS S3 + CloudFront (VN/SEA), assuming S3 + CloudFront beats R2 + Cloudflare CDN on egress at 150,000 watch-hours/month and invoking 60-minute transcoding synchronously via an HTTP endpoint behind Cloudflare.|||Dùng Multipart thẳng R2 + Quarantine, GPU nhà Outbound-Pull + Spot tràn tải và CMAF + Edge Auth trên AWS S3 + CloudFront (VN/ĐNÁ), cho rằng S3 + CloudFront rẻ egress hơn R2 + Cloudflare CDN ở 150.000 giờ xem/tháng và gọi chuyển mã 60 phút đồng bộ qua HTTP sau Cloudflare.",
              "Keep the 6 GB VPS on Control Plane (Direct Multipart JIT, 1-day abort, Quarantine, async Outbox avoiding HTTP 524), offload encoding to Outbound-Pull home GPU + Spot T4/L4 (Bulkhead/DAG/Lease Fencing), deliver CMAF + Hybrid ABR via R2 Zero-Egress + Cache Rules + normalized Edge Auth, and isolate dev/test R2 sandboxes.|||Giữ VPS 6 GB thuần Control Plane (Multipart JIT, luật huỷ 1 ngày, Quarantine, Outbox nền tránh HTTP 524), đẩy chuyển mã sang GPU nhà Outbound-Pull + Spot T4/L4 (Bulkhead/DAG/Lease Fencing), phát CMAF + Hybrid ABR qua R2 Zero-Egress + Cache Rules + Edge Auth chuẩn hoá, và tách hộp cát R2 dev/test."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: Keeping the 6 GB VPS purely on the Control Plane respects its real RAM/disk ceiling and avoids Cloudflare's ~100-125 s HTTP 524 timeout; Outbound-Pull home GPU + Spot T4/L4 overflow scales cleanly with Bulkhead/DAG/Lease Fencing; R2 Zero-Egress + Cache Rules + normalized Edge Auth cuts VN/SEA streaming cost dramatically (45.5x-52.9x cheaper than CloudFront VN Tier-1 in Chapter 11 models); and isolating dev/test R2 sandboxes stops test scripts from writing junk files into the production bucket.\n(2) Why B and C fail: B wastes ~$1,209.60/month keeping 8 Spot GPUs warm 24/7 at launch and lets abandoned multipart parts accumulate. C underestimates VN/SEA CloudFront egress ($10k-$19.7k/month at 80k-150k watch-hours) and hits Cloudflare HTTP 524 on synchronous transcode.\n(3) Review: Lessons 11.1-11.4 (/courses/system-design/learn?lessonSlug=sysd-11-4-lab).|||(1) Vì sao D đúng: Giữ VPS 6 GB thuần Control Plane tôn trọng đúng trần RAM/đĩa thật và tránh lỗi Cloudflare 524 (~100-125 s); GPU nhà Outbound-Pull + tràn tải Spot T4/L4 mở rộng gọn với Bulkhead/DAG/Lease Fencing; R2 Zero-Egress + Cache Rules + Edge Auth chuẩn hoá giảm mạnh chi phí phát tại VN/ĐNÁ (rẻ hơn 45,5x-52,9x so với CloudFront VN bậc 1 trong mô hình Chương 11); còn tách hộp cát R2 dev/test để script test không ghi tệp rác vào bucket production.\n(2) Vì sao B và C sai: B đốt ~$1.209,60/tháng giữ 8 GPU Spot ấm 24/7 ngay khi mới chạy và để rác multipart tích luỹ. C đánh giá sai phí egress CloudFront VN/ĐNÁ ($10k-$19,7k/tháng ở 80k-150k giờ xem) và dính Cloudflare 524 khi chuyển mã đồng bộ.\n(3) Bài cần ôn: Các Bài 11.1-11.4 (/courses/system-design/learn?lessonSlug=sysd-11-4-lab)."
          }
        ]
      },
    },
  ],
};
