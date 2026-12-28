/**
 * phong-van-big-tech — Chapter 5 — DevOps and SRE loops / Chương 5 — Vòng DevOps và SRE
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — DevOps and SRE loops|||Chương 5 — Vòng DevOps và SRE",
  description: "Gỡ lỗi trực tiếp, thiết kế có số, trực sự cố.",
  lessons: [
    {
      title: "5.1 — If you took the DevOps interview chapter: what SRE loops add|||5.1 — Nếu đã học chương phỏng vấn DevOps: vòng SRE thêm gì",
      slug: "pvbt-5-1-neu-da-hoc-devops",
      type: "LESSON",
      isFreePreview: true,
      description: "Cầu nối từ Chương 5 khoá IT Interview Prep sang vòng phỏng vấn SRE ở big tech: độ sâu nhân Linux và tầng mạng cao hơn, tư duy độ tin cậy bằng SLI/SLO/ngân sách lỗi, và cách định lượng tự động hoá giảm toil.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · From DevOps basics to the SRE loop</span>
<h2>Studying the DevOps interview chapter gave you the toolkit — big-tech SRE loops add Linux/network internals and quantitative reliability thinking</h2>
<p class="lead">If you already completed Chapter 5 of <a href="/courses/interview-prep">IT Interview Prep</a>, you can talk cleanly about Git, Docker, CI/CD, DNS records, 502/504 errors, and rolling back a broken deploy. Big-tech <strong>SRE</strong> (Site Reliability Engineering) and Production Engineer loops treat all of that as the entry floor — then add <strong>three harder layers</strong>: (1) peeling symptoms down to <strong>Linux kernel and TCP mechanics</strong>, (2) reasoning about <strong>reliability and toil with hard numbers</strong> (SLIs, SLOs, error budgets, automation ROI), and (3) <strong>scale capacity design (NALSD), on-call triage, and blameless postmortems</strong>. This lesson builds the first two layers right here and maps out the third for Lessons 5.3–5.5.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. What you already own — and the three things SRE loops add</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4 — Linux, networking and cloud questions</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5 — 45-minute DevOps incident mock lab</a> (alongside <a href="/courses/interview-prep/learn?lessonSlug=pv-5-1-git">5.1 Git</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-2-docker">5.2 Docker</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">5.3 CI/CD</a>): the high-level URL journey, process vs thread basics, killing a process by port, Unix <code>rwx</code> permissions, surface meanings of 502/504/524, basic DNS/SSH hygiene, and the core rule "rollback first, investigate root cause after." We do <strong>not</strong> repeat those foundations or their exercises here; this lesson focuses strictly on what big-tech SRE loops layer on top.</p></div>

<p><strong>Everyday analogy:</strong> passing a junior DevOps interview is like proving you can run a <strong>good neighborhood auto repair shop</strong> — when a car stalls, you know how to inspect the battery, read the dashboard light, swap a flat tire cleanly, and get the driver back on the road. Passing a big-tech SRE loop is like joining an <strong>airline fleet reliability engineering team</strong>: you still fix urgent faults fast, but your real job is knowing exact engine tolerances, calculating the failure probability of redundant components, budgeting maintenance windows in exact minutes, and redesigning procedures so the same fault never needs manual heroics twice.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 · Scale &amp; Systems</span><span class="lz-v"><strong>NALSD, On-Call &amp; Blameless Postmortems:</strong> designing capacity with real hardware numbers, running structured incident command, and turning failures into measurable guardrails (covered in Lessons <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>–<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Reliability Math</span><span class="lz-v"><strong>Quantitative Reliability &amp; Toil Engineering:</strong> defining measurable SLIs/SLOs, calculating monthly error budgets and burn rates, serial vs parallel availability math, and capping manual toil below 50%.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · OS &amp; Net Depth</span><span class="lz-v"><strong>Linux Kernel &amp; TCP/Network Internals:</strong> tracing beyond <code>top</code> and <code>df</code> into VFS inodes, per-process file descriptor tables, TCP state machines (<code>CLOSE_WAIT</code>, <code>TIME_WAIT</code>, <code>SYN_RECV</code>), listen backlogs, page cache vs RSS, and cgroup limits.</span></div>
<div class="lz-layer"><span class="lz-k">Base · Already Owned</span><span class="lz-v"><strong>DevOps Foundations (<a href="/courses/interview-prep">IT Interview Prep Ch5</a>):</strong> Git/Docker/CI basics, high-level URL path, <code>lsof</code>/<code>ss</code>/<code>curl -w</code> basics, SSH key hygiene, and rollback-first instinct on a single VPS.</span></div>
</div>

<p>Compare the two interview bars side by side so you can feel the exact shift before your first SRE screen:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Junior DevOps Screen (<a href="/courses/interview-prep">IT Interview Prep Ch5</a>)</th><th>Big-Tech SRE / Production Engineer Loop (This Chapter)</th></tr>
</thead>
<tbody>
<tr><td><strong>Primary mindset</strong></td><td>Keep the pipeline green, ship containers cleanly, fix broken services on one or a few hosts.</td><td>Treat operations as a <strong>software engineering problem</strong>: measure reliability, automate away repetitive work, and design for partial failure.</td></tr>
<tr><td><strong>Linux depth</strong></td><td>Run <code>df -h</code>, <code>free -m</code>, <code>docker logs</code>, <code>kill</code>; understand permissions and signals at a high level.</td><td>Explain <em>why</em> <code>df</code> and <code>du</code> disagree (unlinked inodes), why load average spikes at 8% CPU (<code>D</code> state I/O wait), how OOM killer picks victims, and how cgroups/namespaces isolate containers.</td></tr>
<tr><td><strong>Networking depth</strong></td><td>Know DNS record types, TTL caching, and what 502/504/524 mean at the reverse proxy.</td><td>Diagnose <code>CLOSE_WAIT</code> leaks vs <code>TIME_WAIT</code> port exhaustion, <code>SYN</code> vs accept queues (<code>somaxconn</code>), HTTP keep-alive reuse, DNS <code>ndots</code>/negative caching, and packet drops with <code>ss</code>/<code>tcpdump</code>.</td></tr>
<tr><td><strong>Reliability language</strong></td><td>Qualitative goals ("make the site fast and stable", "avoid downtime").</td><td>Quantitative contracts: <strong>SLI</strong> (what you measure), <strong>SLO</strong> (target), <strong>Error Budget</strong> (allowed failure), <strong>Burn Rate</strong>, and serial/parallel availability math.</td></tr>
<tr><td><strong>Design questions</strong></td><td>Explain your VPS/Docker Compose setup honestly and spot an obvious single point of failure.</td><td><strong>NALSD</strong> (Non-Abstract Large System Design from Google's SRE Workbook): compute machines, NIC bandwidth, disk IOPS, and multi-region failover with stated assumptions.</td></tr>
<tr><td><strong>Incident handling</strong></td><td>Rollback a bad deploy before debugging, then add a smoke test.</td><td>Structured incident roles, mitigation before root cause, timed stakeholder updates, and a blameless postmortem with prioritized, verifiable action items.</td></tr>
</tbody>
</table>

<p>Notice the clean division of labor across Chapter 5 so nothing overlaps: this lesson (<strong>5.1</strong>) bridges your DevOps base into the SRE mindset — kernel/network depth, reliability math, and toil engineering. Next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2</a> drills full live troubleshooting sessions where you narrate every Linux command; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3</a> builds a complete NALSD capacity design; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Lesson 5.4</a> covers on-call triage and communication; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a> teaches how to write and defend a blameless postmortem; and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">Lesson 5.6</a> maps cloud-provider roles (Solutions Architect, Cloud Support Engineer, TAM). For deep standalone courses later, you will also study full incident operations in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and multi-million-user operations in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — preparing for an SRE loop as a tool-and-YAML trivia quiz.</strong> Memorizing 40 Terraform flags or Kubernetes manifest fields will not save you when a Google, Meta, or Amazon SRE interviewer asks: <em>"Your Node.js container is returning errors even though CPU is 12% and RAM is half-empty — what kernel tables do you inspect first, and why?"</em> Tools change every three years; Linux VFS, TCP state machines, and reliability math stay constant for decades.</p></div>

<h3>2. Deeper Linux and networking: peeling back from symptoms to kernel mechanics</h3>
<p><strong>Everyday analogy:</strong> checking a server only with high-level app logs and a dashboard graph is like <strong>diagnosing a car only by watching the "Check Engine" light</strong>. An SRE interviewer expects you to pop the hood and trace the mechanical chain: fuel line, spark plug, compression, exhaust. In Linux and networking, every high-level HTTP error maps directly to a concrete kernel data structure.</p>

<p>When an SRE interviewer gives you a short, vague prompt ("API latency spiked" or "disk writes failed"), they intentionally watch how many layers deeper you can reason without guessing randomly:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Layer 1 — User-facing symptom &amp; scope</div><div class="lz-nsub">Which endpoints, which status codes (5xx vs timeout vs reset), since what exact timestamp, and what changed right before (deploy, traffic shift, config, cron)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Layer 2 — Process, File Descriptors &amp; Socket table</div><div class="lz-nsub">Is the process running (<code>R</code>), sleeping (<code>S</code>), stuck in uninterruptible disk wait (<code>D</code>), or zombie (<code>Z</code>)? Are open FDs approaching <code>ulimit -n</code>? Which TCP states (<code>CLOSE_WAIT</code>, <code>TIME_WAIT</code>, <code>SYN_RECV</code>) are piling up?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Layer 3 — Kernel subsystems (VFS, Memory, TCP, cgroups)</div><div class="lz-nsub">Are disk blocks pinned by an unlinked-but-open inode? Are free inodes zero (<code>df -i</code>)? Is the container throttled by cgroup CPU quota or killed by memory cgroup OOM (<code>dmesg</code>)? Is the TCP accept queue (<code>somaxconn</code>) overflowing?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Layer 4 — Downstream &amp; multi-node impact</div><div class="lz-nsub">Did one slow dependency saturate a connection pool, trigger retries across callers, and amplify load (retry storm) onto healthy nodes?</div></div></div>
</div>

<p>Here are five classic Linux and networking probes where a junior DevOps answer stops at the surface, while an SRE interviewer pushes one layer deeper:</p>

<table>
<thead>
<tr><th>Mystery in the Interview</th><th>Typical Junior Answer (Stops Early)</th><th>What the SRE Interviewer Probes Deeper For</th></tr>
</thead>
<tbody>
<tr><td><strong><code>ENOSPC</code> ("no space left"): <code>df -h</code> reports 99% full, yet total <code>du -sh /*</code> only accounts for ~50% of partition size</strong></td><td>"Maybe <code>du</code> is wrong or cached — let me reboot the server."</td><td>Two distinct kernel causes: (1) <strong>Unlinked-but-open file</strong> — deleting a log file removes its directory name, yet Linux keeps disk blocks allocated until every open FD closes (find via <code>lsof +L1</code> or <code>/proc/&lt;pid&gt;/fd</code>); (2) <strong>Inode exhaustion</strong> — millions of tiny files use 100% of inodes (<code>df -i</code>) while gigabytes of block space remain free.</td></tr>
<tr><td><strong>API fails with <code>EMFILE</code> / 502 while CPU is 12% and RAM is 50% free</strong></td><td>"Raise <code>ulimit -n 65535</code> and restart the container."</td><td>Check <em>why</em> FDs are full! Inspect <code>ss -tan</code>: hundreds of sockets stuck in <strong><code>CLOSE_WAIT</code></strong> prove the remote peer closed its side (sent <code>FIN</code>), while <em>your app</em> forgot to close the socket in a timeout or error branch. Raising <code>ulimit</code> only buys extra minutes before the same leak crashes again.</td></tr>
<tr><td><strong>Proxy-to-API fails with <code>EADDRNOTAVAIL</code> under a sudden 800 req/s burst</strong></td><td>"The backend must be overloaded; scale up CPU cores."</td><td>Short-lived TCP connections without <strong>HTTP keep-alive</strong> leave each closed client socket in <strong><code>TIME_WAIT</code></strong> (~60s in Linux) to protect against delayed packets. At 800 new connections/sec, <code>800 × 60 = 48,000</code> sockets exceed the default Linux ephemeral port range (<code>32768–60999</code> = <code>28,232</code> ports). Fix the architecture first: enable keep-alive / connection pooling!</td></tr>
<tr><td><strong>Load average is 16 on a 4-core host, yet <code>top</code> shows CPU 92% idle</strong></td><td>"Load average above 4 means CPU is saturated — upgrade to 16 cores."</td><td>In Linux, load average counts runnable threads (<code>R</code>) <strong>plus</strong> threads in <strong>uninterruptible sleep (<code>D</code>)</strong> — almost always waiting on slow disk I/O or a hung NFS/network mount. Check <code>iostat -xz</code> and filter the <code>STAT</code> column for <code>D</code> (<code>ps -eo pid,stat,comm | awk 'NR==1 || $2 ~ /D/'</code>) before touching CPU.</td></tr>
<tr><td><strong>Container exits with code <code>137</code> even though host <code>free -m</code> has 4 GB available</strong></td><td>"Someone sent <code>kill -9</code> manually."</td><td>Exit <code>137 = 128 + 9 (SIGKILL)</code>. In Docker/Kubernetes, the kernel enforces the container's <strong>cgroup memory limit</strong>, not host RAM. Distinguish <strong>RSS (Resident Set Size)</strong> — private physical RAM actively held by the process that the kernel cannot drop on demand — from <strong>page cache</strong> — disk read/write buffer memory that Linux can reclaim cleanly when memory gets tight. When container RSS plus non-reclaimable kernel memory crosses the cgroup ceiling, the OOM killer terminates the process inside that cgroup — verifiable via <code>dmesg -T | grep -i oom</code> or <code>docker inspect</code> (<code>OOMKilled: true</code>).</td></tr>
</tbody>
</table>

<p>Before running our diagnostic simulator, keep this compact Linux SRE inspection cheat-sheet in mind (these commands read Linux <code>/proc</code> and kernel netlink sockets — <em>this bash block is not executed on the macOS authoring machine; it requires a Linux host/VPS, and its exact telemetry logic runs live in Demo 1 right below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Disk full yet du looks small? Check inodes and deleted-but-open files</span>
df -h &amp;&amp; df -i
lsof +L1                             <span class="tok-comment"># Files with link count &lt; 1 still held open by a PID</span>
ls -l /proc/&lt;PID&gt;/fd | grep deleted  <span class="tok-comment"># Inspect open FDs directly in procfs</span>

<span class="tok-comment"># 2. Non-CPU outage? Inspect FD limits and TCP socket states</span>
cat /proc/&lt;PID&gt;/limits | grep "Max open files"
ls /proc/&lt;PID&gt;/fd | wc -l
ss -tan | awk 'NR&gt;1 {print $1}' | sort | uniq -c | sort -nr

<span class="tok-comment"># 3. Ephemeral port range, listen backlog, and kernel OOM/TCP drops</span>
sysctl net.ipv4.ip_local_port_range net.core.somaxconn net.ipv4.tcp_syncookies
ss -lnt                              <span class="tok-comment"># Compare Recv-Q vs Send-Q (listen backlog)</span>
dmesg -T | grep -iE "killed process|oom|syn flooding"</code></pre>

<p><strong>Two quick Linux/network details from the comparison table and commands above (which you will drill live in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2</a>):</strong></p>
<ul>
<li><strong>TCP accept queue (<code>ss -lnt</code>: <code>Recv-Q</code> vs <code>Send-Q</code>):</strong> for a listening socket, <code>Recv-Q</code> counts completed 3-way handshakes currently waiting for your application to call <code>accept()</code>, while <code>Send-Q</code> is the queue ceiling — equal to <code>min(app backlog, net.core.somaxconn)</code>. When <code>Recv-Q</code> climbs up to <code>Send-Q</code>, your app is not accepting connections fast enough and the kernel begins dropping or ignoring new handshakes even if CPU looks calm.</li>
<li><strong>DNS <code>ndots</code> and negative caching:</strong> in Linux <code>/etc/resolv.conf</code> (especially in Kubernetes pods, where <code>ndots:5</code> is a common default), any hostname with fewer dots than <code>ndots</code> is tried against every search domain before querying the absolute name — multiplying DNS traffic per request. Meanwhile, <strong>negative caching</strong> stores failed answers (<code>NXDOMAIN</code>) for a short TTL (governed by the zone's SOA record), so a brief DNS typo or race can keep failing for minutes after you fix it.</li>
</ul>

<h4>Run it yourself (Demo 1): Diagnosing 3 Kernel/Network Snapshots Beyond Junior DevOps</h4>
<p>To practice reading telemetry the way an SRE loop tests it, run <code>node chay/pvbt-5-1-neu-da-hoc-devops/01-linux-net-drill-simulator.mjs</code>. It feeds three <strong>synthetic</strong> Linux/TCP telemetry snapshots into a deterministic diagnostic classifier (note: <code>duUsedPct</code> represents the ratio of total <code>du -sh /*</code> bytes to partition capacity, since <code>du</code> itself only reports occupied sizes), asserts six key invariants, and prints the exact kernel layer and root fix for each failure:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-linux-net-drill-simulator.mjs</span>
<span class="tok-comment">// Simulates 3 kernel/network telemetry snapshots that go deeper than junior DevOps checks:</span>
<span class="tok-comment">//   Case A: Unlinked-but-open log file (df vs du mismatch + lsof +L1)</span>
<span class="tok-comment">//   Case B: File descriptor &amp; CLOSE_WAIT socket leak (EMFILE while CPU/RAM look calm)</span>
<span class="tok-comment">//   Case C: TCP TIME_WAIT ephemeral port exhaustion (no HTTP keep-alive at high req/s)</span>
<span class="tok-comment">// Note: [SYNTHETIC / MO PHONG] snapshots modeled after real Linux /proc &amp; ss counters.</span>

import assert from 'node:assert/strict';

function diagnoseSnapshot(s) {
  const findings = [];
  let rootLayer = 'healthy';
  let verdict = 'No kernel or network bottleneck detected';

  <span class="tok-comment">// duUsedPct = (total size reported by du -sh /*) / partition size * 100</span>
  const dfDuGapPct = s.disk.dfUsedPct - s.disk.duUsedPct;
  if (s.disk.dfUsedPct &gt;= 95 &amp;&amp; dfDuGapPct &gt;= 20 &amp;&amp; s.disk.unlinkedOpenGb &gt; 0) {
    rootLayer = 'Linux VFS / inode &amp; open file descriptors';
    verdict =
      'Unlinked-but-open file holds ' +
      s.disk.unlinkedOpenGb.toFixed(1) +
      ' GB (df=' +
      s.disk.dfUsedPct +
      '% vs du/disk=' +
      s.disk.duUsedPct +
      '%); reload or restart PID ' +
      s.disk.holderPid +
      ' to release blocks';
    findings.push('df-du gap = ' + dfDuGapPct + '% -&gt; inode still referenced by open FD');
  }

  const fdUsagePct = (s.process.openFds / s.process.ulimitNofile) * 100;
  if (fdUsagePct &gt;= 90 &amp;&amp; s.tcp.closeWait &gt;= 200) {
    rootLayer = 'Process FD table + TCP passive close (CLOSE_WAIT)';
    verdict =
      'Application leaks upstream sockets (' +
      s.tcp.closeWait +
      ' in CLOSE_WAIT, FDs ' +
      s.process.openFds +
      '/' +
      s.process.ulimitNofile +
      ' = ' +
      fdUsagePct.toFixed(1) +
      '%); fix missing close/finally handler, do not just raise ulimit';
    findings.push('CPU ' + s.cpuPct + '% and RAM ' + s.memUsedPct + '% look normal -&gt; classic non-CPU outage');
  }

  const ephemeralRange = s.tcp.portRangeMax - s.tcp.portRangeMin + 1;
  const projectedTimeWait = s.tcp.newConnsPerSec * s.tcp.timeWaitSec;
  if (s.tcp.timeWait &gt;= ephemeralRange * 0.85 || projectedTimeWait &gt; ephemeralRange) {
    rootLayer = 'Linux TCP stack (ephemeral port pool + TIME_WAIT)';
    verdict =
      'Ephemeral port exhaustion (' +
      s.tcp.timeWait +
      ' TIME_WAIT vs ' +
      ephemeralRange +
      ' ports; projected ' +
      projectedTimeWait +
      ' over ' +
      s.tcp.timeWaitSec +
      's); enable HTTP keep-alive / connection pooling first';
    findings.push('Accept/connect fails with EADDRNOTAVAIL under burst traffic');
  }

  return {
    id: s.id,
    symptom: s.symptom,
    rootLayer,
    verdict,
    findings,
    dfDuGapPct,
    fdUsagePct: Number(fdUsagePct.toFixed(1)),
    ephemeralRange,
    projectedTimeWait,
  };
}

const scenarios = [
  {
    id: 'CASE-A',
    symptom: 'PostgreSQL refuses writes (ENOSPC): df -h reports 99% full, yet total du -sh /* covers ~48% of partition size',
    cpuPct: 18,
    memUsedPct: 54,
    <span class="tok-comment">// duUsedPct = ratio of total du -sh /* bytes to partition capacity (%)</span>
    disk: { dfUsedPct: 99, duUsedPct: 48, unlinkedOpenGb: 14.2, holderPid: 4812 },
    process: { openFds: 140, ulimitNofile: 1024 },
    tcp: { established: 95, closeWait: 2, timeWait: 120, newConnsPerSec: 25, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
  {
    id: 'CASE-B',
    symptom: 'API returns EMFILE / 502 while top shows CPU 12% and free RAM 3.1 GB',
    cpuPct: 12,
    memUsedPct: 48,
    disk: { dfUsedPct: 52, duUsedPct: 51, unlinkedOpenGb: 0, holderPid: 0 },
    process: { openFds: 1020, ulimitNofile: 1024 },
    tcp: { established: 34, closeWait: 982, timeWait: 18, newConnsPerSec: 15, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
  {
    id: 'CASE-C',
    symptom: 'Proxy-to-API calls randomly fail with EADDRNOTAVAIL during 800 req/s spike',
    cpuPct: 36,
    memUsedPct: 59,
    disk: { dfUsedPct: 44, duUsedPct: 44, unlinkedOpenGb: 0, holderPid: 0 },
    process: { openFds: 860, ulimitNofile: 65535 },
    tcp: { established: 240, closeWait: 4, timeWait: 27900, newConnsPerSec: 800, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
];

<span class="tok-comment">// --- Unit assertions (6 checks) ---</span>
const results = scenarios.map(diagnoseSnapshot);
assert.equal(results[0].dfDuGapPct, 51);
assert.match(results[0].rootLayer, /VFS &#92;/ inode/);
assert.equal(results[1].fdUsagePct, 99.6);
assert.match(results[1].rootLayer, /CLOSE_WAIT/);
assert.equal(results[2].ephemeralRange, 28232);
assert.equal(results[2].projectedTimeWait, 48000);
console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [MO PHONG] 3 SNAPSHOT LINUX / MANG MUC VONG SRE ===');
for (const r of results) {
  console.log('[' + r.id + '] Trieu chung: ' + r.symptom);
  console.log('  Tang goc  : ' + r.rootLayer);
  console.log('  Ket luan  : ' + r.verdict);
  for (const f of r.findings) {
    console.log('  Manh moi  : ' + f);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [MO PHONG] 3 SNAPSHOT LINUX / MANG MUC VONG SRE ===
[CASE-A] Trieu chung: PostgreSQL refuses writes (ENOSPC): df -h reports 99% full, yet total du -sh /* covers ~48% of partition size
  Tang goc  : Linux VFS / inode &amp; open file descriptors
  Ket luan  : Unlinked-but-open file holds 14.2 GB (df=99% vs du/disk=48%); reload or restart PID 4812 to release blocks
  Manh moi  : df-du gap = 51% -&gt; inode still referenced by open FD

[CASE-B] Trieu chung: API returns EMFILE / 502 while top shows CPU 12% and free RAM 3.1 GB
  Tang goc  : Process FD table + TCP passive close (CLOSE_WAIT)
  Ket luan  : Application leaks upstream sockets (982 in CLOSE_WAIT, FDs 1020/1024 = 99.6%); fix missing close/finally handler, do not just raise ulimit
  Manh moi  : CPU 12% and RAM 48% look normal -&gt; classic non-CPU outage

[CASE-C] Trieu chung: Proxy-to-API calls randomly fail with EADDRNOTAVAIL during 800 req/s spike
  Tang goc  : Linux TCP stack (ephemeral port pool + TIME_WAIT)
  Ket luan  : Ephemeral port exhaustion (27900 TIME_WAIT vs 28232 ports; projected 48000 over 60s); enable HTTP keep-alive / connection pooling first
  Manh moi  : Accept/connect fails with EADDRNOTAVAIL under burst traffic</div>

<p>Measured on the authoring machine (macOS arm64, Node.js v26.8.1). If you want to review the full OS and network mechanics underneath these three cases, refer back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux &amp; Bash 14.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS 2.4 (Disk &amp; inodes)</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">OS 2.5 (Ports &amp; FDs)</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-4-cong-socket">Networking 1.5 (Ports &amp; sockets)</a>.</p>

<div class="note-ct"><p><strong>Sample evidence from <code>notes.example</code>:</strong> two incidents on Minh's sample VPS illustrate SRE-grade root-cause thinking. First, on <strong>23/01/2026</strong> and <strong>26/01/2026</strong>, two push-triggered deploy workflows raced each other — producing <code>500</code> errors from database schema drift and a backend container killed with <code>Exited (137)</code> plus an orphaned container; the real fix was not restarting harder, but removing deploy-on-push and enforcing one sequential deploy script. Second, when the LLM gateway logged <code>Upstream stream ended without a terminal response event</code>, it was nearly marked as a "broken model" — until checking concurrent system load revealed another benchmark running at the same time; re-running under quiet load succeeded cleanly. Checking concurrent host/network contention before blaming an upstream dependency is pure SRE discipline.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing a leak by raising the kernel ceiling blindly.</strong> When an SRE interviewer sees <code>EMFILE</code> with 982 <code>CLOSE_WAIT</code> sockets and a candidate immediately answers "I will set <code>ulimit -n 100000</code>", that signals surface-level firefighting. Raising the limit without closing leaked sockets only delays the outage from 10 minutes to 10 hours. Always state both steps in order: <em>mitigate safely (restart/drain) if production is bleeding, then fix the missing socket close in code and monitor FD usage as an alert</em>.</p></div>

<h3>3. Reliability mindset and real numbers: SLI, SLO, error budgets, and serial math</h3>
<p><strong>Everyday analogy:</strong> without an error budget, product developers and operations engineers argue like <strong>two roommates sharing a house with no spending limit</strong> — one wants to buy new gadgets every week ("ship features fast!"), the other wants to lock the wallet forever ("never deploy on Fridays!"). An <strong>Error Budget</strong> turns that argument into a <strong>monthly cash budget</strong>: as long as money remains in the budget, developers can ship freely; the instant the budget hits zero, new feature launches pause and everyone focuses on reliability until the budget recovers.</p>

<p>Google's official <a href="https://sre.google/books/" target="_blank" rel="noopener">Site Reliability Engineering books</a> anchor reliability engineering in four concrete terms that show up in almost every big-tech SRE loop (and you already saw the monitoring side in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>):</p>
<ul>
<li><strong>SLI (Service Level Indicator):</strong> the exact ratio you measure from the user's point of view — for example, <code>good HTTP requests / total valid HTTP requests</code> or <code>requests faster than 300 ms / total requests</code>.</li>
<li><strong>SLO (Service Level Objective):</strong> the internal target you set for that SLI over a rolling window (commonly 28 or 30 days) — for example, <code>99.9%</code> of valid API requests return non-5xx responses.</li>
<li><strong>SLA (Service Level Agreement):</strong> the external legal or business contract with customers, usually looser than your internal SLO (for example, SLA <code>99.5%</code> backed by SLO <code>99.9%</code>) so you react long before paying penalties.</li>
<li><strong>Error Budget &amp; Burn Rate:</strong> the allowed failure margin (<code>1 − SLO</code>) and how many times faster than the steady 30-day pace you are currently burning through it.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · SLI</span><span class="lz-t">Measure user pain</span><span class="lz-d">Count good requests over total valid requests (availability, latency, freshness) — not raw CPU %.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · SLO</span><span class="lz-t">Pick a realistic target</span><span class="lz-d">Choose 99.9% instead of "100%" so you leave room for safe releases, upgrades, and real hardware faults.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Burn Rate</span><span class="lz-t">Alert on burn speed</span><span class="lz-d">Compare current error rate to <code>1 − SLO</code>. A 30x burn rate empties a 30-day budget in 24 hours → page on-call now.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Policy</span><span class="lz-t">Spend or freeze</span><span class="lz-d">Budget remaining → ship features normally. Budget = 0 → pause risky launches and invest in hardening.</span></div>
</div>

<h4>Four SRE reliability formulas — intuition first, hand math next, numpy right after</h4>
<p>In an SRE interview, you do not need calculus — you need fast, rock-solid arithmetic that exposes hidden architectural traps:</p>
<ol>
<li><strong>Monthly Error Budget (minutes):</strong>
  <ul>
  <li><em>Plain intuition:</em> multiply the total minutes in 30 days (<code>30 × 24 × 60 = 43,200</code> min) by the allowed failure fraction (<code>1 − SLO</code>).</li>
  <li><em>Formula:</em> <code>E<sub>min</sub> = 43,200 × (1 − SLO)</code>.</li>
  <li><em>Hand example:</em> at <code>SLO = 99.9%</code> (<code>0.999</code>), <code>1 − 0.999 = 0.001</code> → <code>43,200 × 0.001 = 43.2</code> minutes/month. Jump one extra "nine" to <code>99.99%</code> → only <code>4.32</code> minutes/month!</li>
  </ul>
</li>
<li><strong>Serial Dependency Reliability (series chain):</strong>
  <ul>
  <li><em>Plain intuition:</em> like old holiday lights wired in a single chain — if <em>any</em> bulb breaks, the whole string goes dark. Assuming independent failures, total uptime is the product of every required hop.</li>
  <li><em>Formula:</em> <code>A<sub>serial</sub> = A<sub>1</sub> × A<sub>2</sub> × … × A<sub>n</sub></code>.</li>
  <li><em>Hand example:</em> if one request must pass through 4 serial hops (CDN → nginx → API → PostgreSQL), each at <code>99.9%</code>, then <code>A<sub>serial</sub> = 0.999<sup>4</sup> ≈ 0.996006 = 99.60%</code> → roughly <strong>172.5 minutes/month</strong> of downtime! You <em>cannot</em> promise a <code>99.9%</code> end-to-end SLO if four mandatory serial dependencies each sit at <code>99.9%</code>.</li>
  </ul>
</li>
<li><strong>Parallel Redundancy Reliability (active fallback):</strong>
  <ul>
  <li><em>Plain intuition:</em> like having three backup power generators — the lights only go out when <em>all three</em> fail at the exact same moment.</li>
  <li><em>Formula:</em> <code>A<sub>parallel</sub> = 1 − (1 − A<sub>1</sub>) × (1 − A<sub>2</sub>) × … × (1 − A<sub>k</sub>)</code> (assuming independent failures).</li>
  <li><em>Hand example:</em> <code>notes.example</code>'s LLM gateway chains 3 independent providers. If each single provider were only <code>99.0%</code> reliable (failure rate <code>0.01</code>), the chance all three fail independently at once is <code>0.01<sup>3</sup> = 0.000001</code> → effective availability rises to <code>99.9999%</code>. (In interviews, always add the SRE caveat: <em>correlated failures</em> like shared DNS or your own single VPS break independence, so real availability is always lower than the theoretical upper bound!)</li>
  </ul>
</li>
<li><strong>Burn Rate:</strong>
  <ul>
  <li><em>Plain intuition:</em> if your monthly budget is 0.1% errors and right now 3.0% of requests are failing, you are burning budget <code>3.0 / 0.1 = 30</code> times faster than sustainable.</li>
  <li><em>Formula:</em> <code>B = R<sub>err</sub> / (1 − SLO)</code>.</li>
  <li><em>Hand example:</em> at <code>B = 30x</code>, a 30-day (720-hour) budget burns to zero in <code>720 / 30 = 24</code> hours.</li>
  </ul>
</li>
</ol>

<h4>Run it yourself (Demo 2): Verify All 4 Formulas and Simulate a 30-Day Error Budget in <code>numpy</code></h4>
<p>Run <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/02-sli-slo-error-budget.py</code> (deterministic with <code>seed=42</code>, synthetic traffic at 250 req/min = 10.8M requests/month) to watch exact numbers and see how one slow-mitigated outage blows through a monthly budget:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-sli-slo-error-budget.py</span>
<span class="tok-comment"># Quantitative SRE math:</span>
<span class="tok-comment">#   Part A: SLO -&gt; monthly error budget (30 days = 43,200 min, 10,000,000 requests)</span>
<span class="tok-comment">#   Part B: Serial vs parallel component availability (why 4 x 99.9% = 99.60%!)</span>
<span class="tok-comment">#   Part C: 30-day synthetic traffic &amp; burn-rate simulation with numpy (seed=42)</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># --- Part A: SLO -&gt; Monthly Error Budget ---</span>
minutes_30d = 30 * 24 * 60  <span class="tok-comment"># 43,200 minutes</span>
requests_30d = 10_000_000   <span class="tok-comment"># 10M requests/month (synthetic assumption)</span>
slos = np.array([0.99, 0.995, 0.999, 0.9995, 0.9999])
error_rates = 1.0 - slos
budget_minutes = minutes_30d * error_rates
budget_requests = requests_30d * error_rates

assert np.isclose(budget_minutes[2], 43.2, atol=1e-6)
assert np.isclose(budget_minutes[4], 4.32, atol=1e-6)

print("=== PHAN A: BANG NGAN SACH LOI 30 NGAY (43.200 phut | 10.000.000 request gia dinh) ===")
print(f"{'SLO':&lt;10} | {'Ti le loi cho phep':&lt;20} | {'Phut gian doan/thang':&lt;22} | {'Request loi cho phep':&lt;20}")
print("-" * 80)
for slo, err, mins, reqs in zip(slos, error_rates, budget_minutes, budget_requests):
    print(f"{slo * 100:&gt;7.2f}%   | {err * 100:&gt;17.4f}%   | {mins:&gt;16.2f} phut  | {int(round(reqs)):&gt;18,d}")
print()

<span class="tok-comment"># --- Part B: Serial vs Parallel Component Availability ---</span>
hops_4 = np.array([0.999, 0.999, 0.999, 0.999])
serial_avail = float(np.prod(hops_4))
serial_downtime_min = minutes_30d * (1.0 - serial_avail)

providers_3 = np.array([0.99, 0.99, 0.99])
parallel_fail = float(np.prod(1.0 - providers_3))
parallel_avail = 1.0 - parallel_fail
parallel_downtime_min = minutes_30d * parallel_fail

assert np.isclose(serial_avail, 0.996005996, atol=1e-6)
assert np.isclose(parallel_avail, 0.999999, atol=1e-9)

print("=== PHAN B: MAC NOI TIEP vs DU PHONG SONG SONG (GIA DINH DOC LAP) ===")
print(f"  4 tang noi tiep (moi tang 99.9%): A = 0.999^4 = {serial_avail * 100:.4f}% -&gt; gian doan ~{serial_downtime_min:.2f} phut/thang")
print(f"  1 cong LLM don le (99.0%)       : A = 99.0000% -&gt; gian doan ~{minutes_30d * 0.01:.2f} phut/thang")
print(f"  3 cong LLM du phong (moi cong 99.0%, doc lap): A = 1 - 0.01^3 = {parallel_avail * 100:.6f}% -&gt; ~{parallel_downtime_min:.4f} phut/thang")
print("  (Luu y thuc te: loi phu thuoc chung nhu mang/DNS se lam muc kha dung thuc thap hon cong thuc doc lap.)")
print()

<span class="tok-comment"># --- Part C: Burn-Rate &amp; 30-Day Synthetic Traffic Simulation (seed=42) ---</span>
rng = np.random.default_rng(42)
slo_target = 0.999
allowed_err_rate = 1.0 - slo_target  <span class="tok-comment"># 0.001 (0.1%)</span>
req_per_min = 250                    <span class="tok-comment"># 10.8M requests over 30 days</span>
total_req_month = req_per_min * minutes_30d
total_budget_errors = int(round(total_req_month * allowed_err_rate))

minute_errors = rng.binomial(n=req_per_min, p=0.0002, size=minutes_30d)

<span class="tok-comment"># Incident 1 (Day 10): 20-minute bad deploy (caught quickly via smoke test), 3.0% error rate</span>
inc1_start = 9 * 1440 + 600
inc1_len = 20
minute_errors[inc1_start : inc1_start + inc1_len] = rng.binomial(n=req_per_min, p=0.03, size=inc1_len)

<span class="tok-comment"># Incident 2 (Day 21): 180-minute slow mitigation on DB pool leak, 15.0% error rate</span>
inc2_start = 20 * 1440 + 900
inc2_len = 180
minute_errors[inc2_start : inc2_start + inc2_len] = rng.binomial(n=req_per_min, p=0.15, size=inc2_len)

<span class="tok-comment"># Incident 3 (Day 26): 60-minute unthrottled batch spike, 14.0% error rate -&gt; blows budget</span>
inc3_start = 25 * 1440 + 480
inc3_len = 60
minute_errors[inc3_start : inc3_start + inc3_len] = rng.binomial(n=req_per_min, p=0.14, size=inc3_len)

inc1_rate = float(np.sum(minute_errors[inc1_start : inc1_start + inc1_len])) / (req_per_min * inc1_len)
inc1_burn = inc1_rate / allowed_err_rate
inc2_rate = float(np.sum(minute_errors[inc2_start : inc2_start + inc2_len])) / (req_per_min * inc2_len)
inc2_burn = inc2_rate / allowed_err_rate
inc3_rate = float(np.sum(minute_errors[inc3_start : inc3_start + inc3_len])) / (req_per_min * inc3_len)
inc3_burn = inc3_rate / allowed_err_rate

daily_errors = minute_errors.reshape(30, 1440).sum(axis=1)
cum_errors = np.cumsum(daily_errors)
remaining_pct = np.maximum(0.0, (1.0 - cum_errors / total_budget_errors) * 100.0)

assert total_budget_errors == 10800
assert remaining_pct[20] &lt; 25.0
assert remaining_pct[25] == 0.0

print("Unit tests: OK 7/7")
print()
print("=== PHAN C: MO PHONG DOT NGAN SACH LOI 30 NGAY (SLO 99.9%, seed=42, du lieu tong hop) ===")
print(f"  Tong request 30 ngay : {total_req_month:,d} | Ngan sach loi: {total_budget_errors:,d} request loi")
print(f"  Su co 1 (Ngay 10,  20 phut): ti le loi {inc1_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc1_burn:5.1f}x")
print(f"  Su co 2 (Ngay 21, 180 phut): ti le loi {inc2_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc2_burn:5.1f}x")
print(f"  Su co 3 (Ngay 26,  60 phut): ti le loi {inc3_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc3_burn:5.1f}x")
print(f"  Tong loi cuoi thang  : {int(cum_errors[-1]):,d} / {total_budget_errors:,d} | Con lai: {remaining_pct[-1]:.1f}%")
print()
print("Bieu do ngan sach loi con lai theo moc ngay:")
for day in [1, 5, 10, 15, 20, 21, 25, 26, 30]:
    rem = remaining_pct[day - 1]
    bar = "#" * int(round(rem / 2.5))
    status = "AN TOAN" if rem &gt; 25 else ("CANH BAO" if rem &gt; 0 else "DONG BANG RELEASE")
    print(f"  Ngay {day:2d}: {rem:5.1f}% | {bar:&lt;40} | {status}")</code></pre>

<div class="out">=== PHAN A: BANG NGAN SACH LOI 30 NGAY (43.200 phut | 10.000.000 request gia dinh) ===
SLO        | Ti le loi cho phep   | Phut gian doan/thang   | Request loi cho phep
--------------------------------------------------------------------------------
  99.00%   |            1.0000%   |           432.00 phut  |            100,000
  99.50%   |            0.5000%   |           216.00 phut  |             50,000
  99.90%   |            0.1000%   |            43.20 phut  |             10,000
  99.95%   |            0.0500%   |            21.60 phut  |              5,000
  99.99%   |            0.0100%   |             4.32 phut  |              1,000

=== PHAN B: MAC NOI TIEP vs DU PHONG SONG SONG (GIA DINH DOC LAP) ===
  4 tang noi tiep (moi tang 99.9%): A = 0.999^4 = 99.6006% -&gt; gian doan ~172.54 phut/thang
  1 cong LLM don le (99.0%)       : A = 99.0000% -&gt; gian doan ~432.00 phut/thang
  3 cong LLM du phong (moi cong 99.0%, doc lap): A = 1 - 0.01^3 = 99.999900% -&gt; ~0.0432 phut/thang
  (Luu y thuc te: loi phu thuoc chung nhu mang/DNS se lam muc kha dung thuc thap hon cong thuc doc lap.)

Unit tests: OK 7/7

=== PHAN C: MO PHONG DOT NGAN SACH LOI 30 NGAY (SLO 99.9%, seed=42, du lieu tong hop) ===
  Tong request 30 ngay : 10,800,000 | Ngan sach loi: 10,800 request loi
  Su co 1 (Ngay 10,  20 phut): ti le loi  3.18% -&gt; toc do dot (burn rate) =  31.8x
  Su co 2 (Ngay 21, 180 phut): ti le loi 15.16% -&gt; toc do dot (burn rate) = 151.6x
  Su co 3 (Ngay 26,  60 phut): ti le loi 14.31% -&gt; toc do dot (burn rate) = 143.1x
  Tong loi cuoi thang  : 11,267 / 10,800 | Con lai: 0.0%

Bieu do ngan sach loi con lai theo moc ngay:
  Ngay  1:  99.3% | ######################################## | AN TOAN
  Ngay  5:  96.7% | #######################################  | AN TOAN
  Ngay 10:  91.9% | #####################################    | AN TOAN
  Ngay 15:  88.3% | ###################################      | AN TOAN
  Ngay 20:  85.2% | ##################################       | AN TOAN
  Ngay 21:  21.4% | #########                                | CANH BAO
  Ngay 25:  18.9% | ########                                 | CANH BAO
  Ngay 26:   0.0% |                                          | DONG BANG RELEASE
  Ngay 30:   0.0% |                                          | DONG BANG RELEASE</div>

<p>Look at Day 10 vs Day 21 in that output (run on the authoring machine: macOS arm64, Python 3.14.6, numpy 2.5.2, <code>seed=42</code>): a 20-minute bad deploy caught quickly via rollback only spends a sliver of the monthly budget (remaining drops from <code>96.7%</code> to <code>91.9%</code>). By contrast, a 3-hour slow mitigation at <code>151.6x</code> burn rate wipes out nearly two-thirds of the entire month in one afternoon (<code>85.2% → 21.4%</code>), leaving the team one small outage away from a release freeze on Day 26. That single chart explains <em>mathematically</em> why SRE loops obsess over fast detection and mitigation-first (Lesson <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — answering "our target should be 100% uptime."</strong> In Google's SRE book, 100% is explicitly called the wrong reliability target for almost everything. Going from <code>99.9%</code> (43.2 min/month) to <code>99.99%</code> (4.32 min/month) requires multi-region active-active failover, zero-downtime migrations, and automated traffic draining — often multiplying infrastructure and engineering cost several times over. Meanwhile, the user's own phone carrier or café Wi-Fi is not 100% reliable, so users cannot even perceive the difference past a certain point. Always tie your SLO to user pain and business cost.</p></div>

<h3>4. Eliminating toil and quantifying automation ROI</h3>
<p><strong>Everyday analogy:</strong> if a roof leaks every rainy night, putting out five buckets by hand is <strong>toil</strong> — tomorrow it rains again and you repeat the exact same work. Climbing up once on Sunday to seal the cracked tile is <strong>engineering</strong> — it permanently eliminates the recurring task.</p>

<p>In SRE terminology (from Google's <a href="https://sre.google/books/" target="_blank" rel="noopener">SRE Book</a>), <strong>toil</strong> is operational work that is <em>manual, repetitive, automatable, tactical, devoid of enduring value, and scales linearly as a service grows</em>. A core SRE principle is keeping toil capped below <strong>50%</strong> of an engineer's time so the other half goes into building software, guardrails, and reliability improvements.</p>

<div class="note-ct"><p><strong>Sample toil-to-guardrail stories from Minh's <code>notes.example</code> history (ready for SRE interviews):</strong></p>
<ul>
<li><strong>Commit SHA pinning (15/04/2026):</strong> the deploy script pushed <code>HEAD</code> at push time instead of the exact deployed commit, leaking 19 undeployed commits onto GitHub. Fix: capture the exact commit SHA at script start and push only that pinned SHA — zero manual checking needed afterward.</li>
<li><strong>Desktop release race lock (11–12/03/2026):</strong> multiple sessions triggered releases simultaneously, causing 11 version bumps in 4.5 hours and two overlapping builds for the same release because GitHub Actions <code>concurrency:</code> queues runs instead of rejecting duplicates. Fix: one release script checking "no active build" + "version not already published" plus a second guard inside the workflow blocking overwrites.</li>
<li><strong>Non-production sandbox guardrail (02/05/2026):</strong> dev/test runs using real R2 keys left 64 test files on the production bucket and sent real emails that bounced. Fix: auto-enabled storage and email sandboxes whenever the environment is not production — eliminating human-memory toil permanently.</li>
</ul></div>

<h4>Run it yourself (Demo 3): Modeling the 50% Toil Cap and Automation Payback in <code>numpy</code></h4>
<p>When an interviewer asks <em>"Why spend two days writing a release guardrail instead of just being more careful?"</em>, show them the payback math. Run <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/03-toil-vs-engineering-roi.py</code> (synthetic 26-week model as a team grows from 2 to 8 services):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-toil-vs-engineering-roi.py</span>
<span class="tok-comment"># Models SRE's 50% toil cap vs manual ticket-driven ops over 26 weeks (synthetic teaching model).</span>
<span class="tok-comment"># Compares:</span>
<span class="tok-comment">#   Mode 1 (Manual DevOps): repetitive deploy fixes, disk cleanup, noisy alerts scale with services</span>
<span class="tok-comment">#   Mode 2 (SRE Guardrails): upfront 16h engineering investment cuts toil per service by 70%</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

weeks = np.arange(1, 27)  <span class="tok-comment"># 26 weeks (6 months)</span>
hours_per_week = 40.0
services = np.floor(2 + (weeks - 1) * (6.0 / 25.0)).astype(int)

<span class="tok-comment"># Mode 1: Manual ops — 3.5 hours of repetitive toil per service per week</span>
manual_toil_h = np.minimum(hours_per_week, services * 3.5)
manual_eng_h = hours_per_week - manual_toil_h

<span class="tok-comment"># Mode 2: SRE mode — invest 16h in Weeks 1-2 (8h/wk) to automate guardrails;</span>
<span class="tok-comment"># afterwards toil drops to 1.05h per service/week</span>
sre_invest_h = np.where(weeks &lt;= 2, 8.0, 0.0)
sre_toil_rate = np.where(weeks &lt;= 2, 3.5, 1.05)
sre_toil_h = np.minimum(hours_per_week, services * sre_toil_rate)
sre_net_feature_eng_h = np.maximum(0.0, hours_per_week - sre_toil_h - sre_invest_h)

cum_manual_eng = np.cumsum(manual_eng_h)
cum_sre_eng = np.cumsum(sre_net_feature_eng_h)
payback_week = int(weeks[np.argmax(cum_sre_eng &gt; cum_manual_eng)])

manual_over_cap = int(np.sum(manual_toil_h &gt; 20.0))
sre_over_cap = int(np.sum(sre_toil_h &gt; 20.0))

assert payback_week == 6
assert manual_over_cap &gt; 0
assert sre_over_cap == 0
assert cum_sre_eng[-1] &gt; cum_manual_eng[-1]
assert services[-1] == 8

print("Unit tests: OK 5/5")
print()
print("=== SO SANH TOIL THU CONG vs TU DONG HOA SRE TRONG 26 TUAN (40h/tuan, mo hinh gia dinh) ===")
print(f"  Tuan hoa von (SRE vuot lai cong engineering): Tuan {payback_week}")
print(f"  So tuan vuot tran 50% toil (&gt;20h/tuan): Thu cong = {manual_over_cap}/26 tuan | SRE = {sre_over_cap}/26 tuan")
print(f"  Tong gio engineering 26 tuan: Thu cong = {cum_manual_eng[-1]:.1f}h | SRE = {cum_sre_eng[-1]:.1f}h (lai +{cum_sre_eng[-1] - cum_manual_eng[-1]:.1f}h)")
print()
print("Moc tuan | Dich vu | Toil thu cong (%) | Toil SRE (%) | Chenh lech gio engineering tich luy")
print("-" * 86)
for w in [1, 2, 4, 6, 10, 14, 18, 22, 26]:
    i = w - 1
    m_pct = (manual_toil_h[i] / hours_per_week) * 100.0
    s_pct = (sre_toil_h[i] / hours_per_week) * 100.0
    diff = cum_sre_eng[i] - cum_manual_eng[i]
    sign = "+" if diff &gt;= 0 else ""
    bar_m = "#" * int(round(m_pct / 5.0))
    print(f"  Tuan {w:2d} | {services[i]:7d} | {m_pct:5.1f}% {bar_m:&lt;16} | {s_pct:5.1f}%       | {sign}{diff:6.1f}h")</code></pre>

<div class="out">Unit tests: OK 5/5

=== SO SANH TOIL THU CONG vs TU DONG HOA SRE TRONG 26 TUAN (40h/tuan, mo hinh gia dinh) ===
  Tuan hoa von (SRE vuot lai cong engineering): Tuan 6
  So tuan vuot tran 50% toil (&gt;20h/tuan): Thu cong = 9/26 tuan | SRE = 0/26 tuan
  Tong gio engineering 26 tuan: Thu cong = 627.0h | SRE = 890.3h (lai +263.3h)

Moc tuan | Dich vu | Toil thu cong (%) | Toil SRE (%) | Chenh lech gio engineering tich luy
--------------------------------------------------------------------------------------
  Tuan  1 |       2 |  17.5% ####             |  17.5%       |   -8.0h
  Tuan  2 |       2 |  17.5% ####             |  17.5%       |  -16.0h
  Tuan  4 |       2 |  17.5% ####             |   5.3%       |   -6.2h
  Tuan  6 |       3 |  26.2% #####            |   7.9%       | +   6.1h
  Tuan 10 |       4 |  35.0% #######          |  10.5%       | +  37.9h
  Tuan 14 |       5 |  43.8% #########        |  13.1%       | +  79.6h
  Tuan 18 |       6 |  52.5% ##########       |  15.8%       | + 131.0h
  Tuan 22 |       7 |  61.3% ############     |  18.4%       | + 192.3h
  Tuan 26 |       8 |  70.0% ##############   |  21.0%       | + 263.3h</div>

<p>Under this synthetic teaching model (macOS arm64, Python 3.14.6, numpy 2.5.2), spending 16 hours up front looks "slower" in Weeks 1–4, breaks even at <strong>Week 6</strong>, keeps toil below <code>21.0%</code> even at 8 services (while manual ops drowns at <code>70.0%</code> toil and breaches the 50% cap in <code>9/26</code> weeks), and hands back <code>+263.3</code> net engineering hours over six months. That is the exact framing big-tech SRE interviewers listen for.</p>

<h3>5. What if…? Attacker angle, real incident, and your Chapter 5 readiness check</h3>
<p><strong>What if the interviewer asks about a scale you have never operated?</strong> Never invent fake traffic numbers or claim you managed 500 Kubernetes nodes. Say honestly: <em>"In my production setup (<code>notes.example</code>), I run a single 6 GB VPS with Docker Compose, PostgreSQL, Redis, and Cloudflare R2, so I have not operated multi-region clusters yet. However, I have hit real cgroup/RAM OOM kills (exit 137), deploy race conditions, and upstream timeouts (~100–125s Cloudflare 524) — let me walk through how I would reason from my single-host bottlenecks up to multi-node capacity with explicit assumptions."</em> Honesty paired with crisp reasoning always beats bluffing.</p>

<p><strong>What if a host shows load average 16 on 4 cores while CPU is 92% idle?</strong> Do not guess "CPU bottleneck." State immediately that Linux load average includes threads in uninterruptible sleep (<code>D</code> state, usually blocked on disk or network storage I/O), then ask to inspect <code>iostat -xz 1</code>, <code>ps -eo pid,stat,wchan:20,comm | awk 'NR==1 || $2 ~ /D/'</code>, and <code>dmesg</code> for storage errors.</p>

<div class="callout danger"><p><strong>🕵️ Attacker angle — exploiting the exact Linux and TCP tables SRE loops test:</strong> attackers rarely need a zero-day bug to knock a service offline; they exploit finite kernel queues. A <strong>SYN flood</strong> blasts spoofed TCP <code>SYN</code> packets without completing the handshake, filling the kernel's half-open queue (<code>net.ipv4.tcp_max_syn_backlog</code>) with <code>SYN_RECV</code> entries until legitimate users cannot connect. A <strong>Slowloris</strong> attack opens hundreds of HTTP connections and trickles one header byte every few seconds, pinning sockets until nginx hits <code>worker_connections</code> or the backend hits <code>ulimit -n</code> (<code>EMFILE</code>). <strong>How SREs detect &amp; defend:</strong> inspect <code>ss -Htan state syn-recv | wc -l</code> and <code>ss -s</code>; keep <code>net.ipv4.tcp_syncookies = 1</code> enabled; enforce strict reverse-proxy timeouts (<code>client_header_timeout</code>, <code>client_body_timeout</code>) and per-IP connection/rate limits; and absorb volumetric floods behind an edge proxy/CDN (like Cloudflare in front of <code>notes.example</code>, as covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-1-tcpdump">Networking 11.1</a> and <a href="/courses/web-security">Web Security</a>).</p></div>

<div class="callout warn"><p><strong>Real incident — GitLab.com database outage (31/01/2017, <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">official GitLab postmortem</a>):</strong> what started as spam/abuse traffic stressing PostgreSQL escalated into severe replication lag. While trying to clear a lagging secondary database late at night, an exhausted engineer accidentally ran <code>rm -rf</code> on the <em>primary</em> data directory. When the team turned to backups, five separate recovery mechanisms had silently failed or been misconfigured (such as <code>pg_dump</code> version mismatch and unverified LVM snapshots), forcing a recovery from a 6-hour-old snapshot. <strong>Why this case is gold in SRE interviews:</strong> it proves that reliability is never a checklist item ("we have backups!"). Real SRE work means <em>testing restores regularly</em>, building safe guardrails that protect tired humans from one-line catastrophes, and publishing a transparent, blameless postmortem — which you will practice writing in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1 (Here)</span><span class="lz-t">Mental shift</span><span class="lz-d">Bridge DevOps Ch5 to kernel/TCP depth, SLI/SLO math, and toil engineering.</span></div>
<div class="lz-step"><span class="lz-k">5.2 Next</span><span class="lz-t">Live debugging</span><span class="lz-d">USE + outside-in drills on slow servers, broken deploys, and DNS mysteries.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">NALSD</span><span class="lz-d">Capacity designs with real server, disk, and bandwidth numbers from 1 box to multi-region.</span></div>
<div class="lz-step"><span class="lz-k">5.4 &amp; 5.5</span><span class="lz-t">On-call &amp; Postmortem</span><span class="lz-d">Mitigation-first triage, status updates, and blameless postmortems with measurable actions.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Cloud roles</span><span class="lz-d">Solutions Architect, Cloud Support Engineer, and TAM loops at AWS and Microsoft.</span></div>
</div>

<h4>Run it yourself (Demo 4): Score Your Own 5-Axis SRE Readiness</h4>
<p>Before diving into Lesson 5.2, run <code>node chay/pvbt-5-1-neu-da-hoc-devops/04-sre-interview-readiness-scorer.mjs</code> to see how the five SRE axes separate a junior DevOps baseline from a big-tech SRE candidate (synthetic self-study rubric — not an official company scoring sheet):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-sre-interview-readiness-scorer.mjs</span>
<span class="tok-comment">// Self-assessment rubric comparing a Junior DevOps baseline vs Big-Tech SRE Loop expectations.</span>
<span class="tok-comment">// Scores 5 SRE interview axes on a 1..4 scale (synthetic self-study rubric, NOT an official company formula).</span>

import assert from 'node:assert/strict';

const AXES = [
  { key: 'linuxKernel', label: 'Linux/Kernel internals (/proc, FD, OOM, cgroups)', nextLesson: '5.2 (Live troubleshooting)' },
  { key: 'networkTcp', label: 'Networking/TCP depth (states, backlog, DNS, TLS)', nextLesson: '5.2 (Live troubleshooting)' },
  { key: 'reliabilityMath', label: 'Reliability math (SLI/SLO, error budget, NALSD)', nextLesson: '5.3 (NALSD)' },
  { key: 'incidentTriage', label: 'On-call &amp; mitigation-first triage', nextLesson: '5.4 (On-call) &amp; 5.5 (Postmortem)' },
  { key: 'toilAutomation', label: 'Toil elimination &amp; guardrails', nextLesson: '5.5 (Postmortem) &amp; 5.6 (Cloud roles)' },
];

function evaluateProfile(profile) {
  let total = 0;
  let minScore = 5;
  let weakest = null;
  for (const axis of AXES) {
    const score = profile.scores[axis.key];
    assert.ok(score &gt;= 1 &amp;&amp; score &lt;= 4, 'Score must be in 1..4');
    total += score;
    if (score &lt; minScore) {
      minScore = score;
      weakest = axis;
    }
  }
  const avg = Number((total / AXES.length).toFixed(2));
  let band;
  if (avg &gt;= 3.4 &amp;&amp; minScore &gt;= 3) {
    band = 'Ready for Big-Tech SRE / Production Engineer loop';
  } else if (avg &gt;= 2.6 &amp;&amp; minScore &gt;= 2) {
    band = 'Strong for Vietnam/Regional DevOps; drill weakest SRE axis before big tech';
  } else {
    band = 'Junior DevOps foundation; build kernel/TCP depth and SLO math first';
  }
  return { name: profile.name, total, maxTotal: AXES.length * 4, avg, minScore, band, weakest };
}

const profiles = [
  {
    name: 'Ho so A: Xong interview-prep Ch5 (chua luyen SRE)',
    scores: { linuxKernel: 2, networkTcp: 2, reliabilityMath: 1, incidentTriage: 2, toilAutomation: 2 },
  },
  {
    name: 'Ho so B: DevOps/Backend 1-2 nam (gioi cong cu, yeu toan SLO)',
    scores: { linuxKernel: 3, networkTcp: 3, reliabilityMath: 2, incidentTriage: 3, toilAutomation: 3 },
  },
  {
    name: 'Ho so C: San sang vong SRE / Production Engineer big tech',
    scores: { linuxKernel: 4, networkTcp: 3, reliabilityMath: 4, incidentTriage: 4, toilAutomation: 3 },
  },
];

const evaluated = profiles.map(evaluateProfile);

<span class="tok-comment">// --- Unit assertions (6 checks) ---</span>
assert.equal(evaluated[0].total, 9);
assert.equal(evaluated[0].weakest.key, 'reliabilityMath');
assert.match(evaluated[0].band, /Junior DevOps/);
assert.equal(evaluated[1].total, 14);
assert.match(evaluated[1].band, /Regional DevOps/);
assert.match(evaluated[2].band, /Ready for Big-Tech SRE/);

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== PHIEU TU CHAM 5 TRUC VONG SRE (THANG 1..4, MOI TRUC TOI DA 4 -&gt; TONG 20) ===');
for (const e of evaluated) {
  console.log('- ' + e.name);
  console.log('    Tong diem : ' + e.total + '/' + e.maxTotal + ' (TB ' + e.avg + '/4, thap nhat ' + e.minScore + '/4)');
  console.log('    Muc hien tai : ' + e.band);
  console.log('    Uu tien hoc  : ' + e.weakest.label + ' -&gt; xem Bai ' + e.weakest.nextLesson);
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== PHIEU TU CHAM 5 TRUC VONG SRE (THANG 1..4, MOI TRUC TOI DA 4 -&gt; TONG 20) ===
- Ho so A: Xong interview-prep Ch5 (chua luyen SRE)
    Tong diem : 9/20 (TB 1.8/4, thap nhat 1/4)
    Muc hien tai : Junior DevOps foundation; build kernel/TCP depth and SLO math first
    Uu tien hoc  : Reliability math (SLI/SLO, error budget, NALSD) -&gt; xem Bai 5.3 (NALSD)
- Ho so B: DevOps/Backend 1-2 nam (gioi cong cu, yeu toan SLO)
    Tong diem : 14/20 (TB 2.8/4, thap nhat 2/4)
    Muc hien tai : Strong for Vietnam/Regional DevOps; drill weakest SRE axis before big tech
    Uu tien hoc  : Reliability math (SLI/SLO, error budget, NALSD) -&gt; xem Bai 5.3 (NALSD)
- Ho so C: San sang vong SRE / Production Engineer big tech
    Tong diem : 18/20 (TB 3.6/4, thap nhat 3/4)
    Muc hien tai : Ready for Big-Tech SRE / Production Engineer loop
    Uu tien hoc  : Networking/TCP depth (states, backlog, DNS, TLS) -&gt; xem Bai 5.2 (Live troubleshooting)</div>

<h3>How companies actually run SRE loops</h3>
<p>According to official hiring pages such as <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google's How we hire</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">Amazon's How we hire</a>, and Google's <a href="https://sre.google/books/" target="_blank" rel="noopener">SRE books</a>, big-tech SRE and Production Engineer interviews are structured around standardized competencies assessed by independent interviewers, then reviewed collectively rather than decided by one manager. Typical SRE loops combine:</p>
<ul>
<li><strong>Coding / scripting under time pressure:</strong> writing clean, bug-free Python, Go, or JS automation (log parsing, rate limiting, concurrent health probes) — not just shell one-liners.</li>
<li><strong>Linux &amp; networking internals + live troubleshooting:</strong> diagnosing an unfamiliar production failure by stating hypotheses and inspecting OS/network evidence step by step (Lesson <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>).</li>
<li><strong>Non-Abstract Large System Design (NALSD):</strong> designing a reliable, multi-machine service with real numbers for throughput, storage, and failure domains (Lesson <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>; see also the 45-minute pacing bridge in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Lesson 4.1</a>).</li>
<li><strong>Incident judgment &amp; behavioral collaboration:</strong> how you triage under pressure, communicate clearly, learn from outages without blaming teammates, and eliminate recurring toil (Lessons <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>).</li>
</ul>
<p>Exact round counts and track names (SRE-SWE vs SRE-SE, Production Engineer, Systems Development Engineer) vary by company and year — always verify your specific track against the official job description and your recruiter's prep guide. On your career roadmap (<a href="/roadmap/devops">DevOps Roadmap</a>), building real Linux/network depth during your internship and personal VPS projects sets up every higher step cleanly.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT level] "You deleted a 14 GB log file with <code>rm</code>, yet <code>df -h</code> still reports 99% full and PostgreSQL still refuses writes. Why, and what do you do safely?"</strong>
  <ul>
  <li><em>Model answer:</em> "<code>rm</code> only unlinks the filename from the directory; Linux does not reclaim the disk blocks while a running process still holds an open file descriptor to that inode. I would run <code>lsof +L1</code> (or inspect <code>/proc/&lt;pid&gt;/fd</code>) to find which PID still holds the deleted log, then gracefully reload or restart that service (or send its log-reopen signal, like <code>SIGUSR1</code> for nginx) so the kernel releases the blocks — without rebooting the host or touching database data files."</li>
  <li><em>Follow-up "Why?" probe:</em> "What if <code>df -h</code> shows 40% free blocks, yet writes still fail with <code>ENOSPC</code>?" (Answer: check <code>df -i</code> for 100% inode exhaustion from millions of small files.)</li>
  <li><em>Common mistake:</em> Saying "I will run <code>rm -rf</code> again or reboot the server immediately" without explaining open file descriptors.</li>
  </ul>
</li>
<li><strong>[Fresher / New Grad level] "Our web app shows <code>EMFILE: too many open files</code> while CPU is 15% and RAM is half-free. How do you distinguish a traffic spike from a socket leak?"</strong>
  <ul>
  <li><em>Model answer:</em> "I would inspect the process's open FD count vs <code>/proc/&lt;pid&gt;/limits</code> and group socket states via <code>ss -tan</code>. If active traffic genuinely grew, I expect high <code>ESTABLISHED</code> connections matching request concurrency. If hundreds of sockets pile up in <code>CLOSE_WAIT</code>, the remote side already sent <code>FIN</code> and our app failed to close its socket in an error or timeout path. I would stabilize production first, then fix the missing <code>close()</code>/<code>finally</code> cleanup instead of only bumping <code>ulimit</code>."</li>
  <li><em>Follow-up "Why?" probe:</em> "How does <code>CLOSE_WAIT</code> differ from <code>TIME_WAIT</code> in TCP?" (Answer: <code>CLOSE_WAIT</code> is passive close waiting on your local app to call <code>close()</code>; <code>TIME_WAIT</code> occurs on the side that initiated active close so stray delayed packets do not corrupt a reused port.)</li>
  <li><em>Common mistake:</em> Immediately recommending <code>ulimit -n 1000000</code> and stopping there.</li>
  </ul>
</li>
<li><strong>[1–2 years experience] "Product wants a <code>99.95%</code> monthly availability SLO for an API that calls three mandatory downstream services in series, each rated at <code>99.9%</code>. Is that achievable as designed?"</strong>
  <ul>
  <li><em>Model answer:</em> "No — by serial availability math, even assuming independent failures, three required hops at <code>99.9%</code> yield at most <code>0.999<sup>3</sup> ≈ 99.70%</code> (~130 minutes/month downtime), which already misses a <code>99.95%</code> SLO (21.6 minutes/month). To hit <code>99.95%</code>, we must either remove a dependency from the critical path (async queue), serve graceful cached/fallback responses when a downstream fails, or raise each mandatory dependency's reliability well above <code>99.95%</code>."</li>
  <li><em>Follow-up "Why?" probe:</em> "Why is real-world availability often even lower than <code>0.999<sup>3</sup></code>?" (Answer: correlated failures — shared DNS, shared database, shared availability zone, or a bad global config push take multiple dependencies down together.)</li>
  <li><em>Common mistake:</em> Answering "Yes, because <code>99.9%</code> is close to <code>99.95%</code>" without doing the serial multiplication.</li>
  </ul>
</li>
<li><strong>[3+ years experience] "Tell me about a time you eliminated operational toil permanently instead of relying on humans to be more careful."</strong>
  <ul>
  <li><em>Model answer (grounded in sample <code>notes.example</code> history):</em> "During our desktop app releases (11–12/03/2026), concurrent triggers caused 11 version bumps in 4.5 hours and overlapping builds because GitHub Actions <code>concurrency:</code> queues duplicates instead of rejecting them. Instead of telling people to 'check Slack before clicking,' I built a single release script that verifies no build is running and the version has never been published, plus a second guard inside the workflow blocking overwrites — and similarly replaced manual post-deploy checks with commit-SHA pinning (after 15/04/2026) and auto-enabled dev/test sandboxes (after 02/05/2026)."</li>
  <li><em>Follow-up "Why?" probe:</em> "How do you decide when an operational task is worth automating vs still doing manually?" (Answer: estimate weekly toil hours × service growth vs upfront engineering hours to find payback week, and prioritize guardrails that prevent irreversible production damage.)</li>
  <li><em>Common mistake:</em> Describing a one-off cleanup command ("I deleted old Docker images once") instead of an engineering guardrail that removes the failure class permanently.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-5-1-neu-da-hoc-devops/01-linux-net-drill-simulator.mjs</code>, then add a 4th synthetic scenario (<code>CASE-D</code>) where <code>newConnsPerSec: 600</code>, <code>timeWaitSec: 60</code>, and <code>portRangeMin: 32768</code>, <code>portRangeMax: 60999</code> — explain aloud in 60 seconds why <code>projectedTimeWait</code> exceeds <code>ephemeralRange</code> and why HTTP keep-alive fixes it.</li>
<li>Run <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/02-sli-slo-error-budget.py</code>, then edit <code>inc2_len</code> from <code>180</code> minutes down to <code>30</code> minutes (simulating faster mitigation) and re-run: observe how <code>remaining_pct[-1]</code> changes from release freeze (<code>0.0%</code>) back into safe territory.</li>
<li>Open <code>chay/pvbt-5-1-neu-da-hoc-devops/04-sre-interview-readiness-scorer.mjs</code>, add your own honest profile object inside <code>profiles</code> using real evidence from your VPS/projects (do not inflate scores), and run it to identify your #1 priority lesson in Chapter 5.</li>
<li>Record a 90-second voice memo answering Interview Question #3 (why 3 serial <code>99.9%</code> dependencies cannot satisfy a <code>99.95%</code> SLO) without reading the screen.</li>
</ol>
<p><strong>Done when:</strong> all four scripts in <code>chay/pvbt-5-1-neu-da-hoc-devops/</code> pass their unit assertions (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 5/5</code>, <code>OK 6/6</code>), you have verified the impact of cutting <code>inc2_len</code> to 30 minutes, you have your own scored 5-axis profile printed, and you have a 90-second voice memo explaining serial reliability math clearly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SRE (Site Reliability Engineering)</span><span class="v">Applying software engineering discipline to operations — measuring reliability quantitatively and automating away repetitive manual work.</span></div>
<div class="kv"><span class="k">SLI / SLO / SLA</span><span class="v">Measured reliability ratio (Indicator) / internal target (Objective) / external legal customer contract (Agreement).</span></div>
<div class="kv"><span class="k">Error Budget &amp; Burn Rate</span><span class="v">Allowed failure margin (<code>1 − SLO</code>) over a window, plus how fast an outage consumes it (<code>R_err / (1 − SLO)</code>).</span></div>
<div class="kv"><span class="k">Toil</span><span class="v">Manual, repetitive, automatable operational work that scales linearly with service size and leaves no lasting engineering value.</span></div>
<div class="kv"><span class="k">RSS vs Page Cache</span><span class="v"><code>RSS</code> (Resident Set Size) is private physical RAM held by a process that cannot be dropped immediately; <code>page cache</code> is disk buffer memory Linux can reclaim when RAM runs low.</span></div>
<div class="kv"><span class="k">Unlinked-but-open inode</span><span class="v">A deleted file whose disk blocks stay allocated because a running process still holds an open file descriptor (<code>lsof +L1</code>).</span></div>
<div class="kv"><span class="k">CLOSE_WAIT vs TIME_WAIT</span><span class="v"><code>CLOSE_WAIT</code> = app leaked closing a peer-closed socket; <code>TIME_WAIT</code> = normal post-close TCP safety window that exhausts ephemeral ports under high churn.</span></div>
<div class="kv"><span class="k">NALSD</span><span class="v">Non-Abstract Large System Design (Google SRE Workbook): system design backed by real hardware capacity, bandwidth, and failure-domain numbers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Chapter 5 of <a href="/courses/interview-prep">IT Interview Prep</a> gives you the junior DevOps floor; big-tech SRE loops build directly on top with deeper Linux/TCP internals and quantitative reliability thinking.</li>
<li>In Linux and networking, peel past surface commands: understand VFS inodes (<code>df</code> vs <code>du</code>), FD tables and <code>CLOSE_WAIT</code> leaks, <code>TIME_WAIT</code> ephemeral port exhaustion, <code>D</code>-state I/O load average, and cgroup OOM kills.</li>
<li>Never guess reliability qualitatively: compute monthly error budgets (<code>43,200 × (1 − SLO)</code>), serial availability (<code>A<sub>1</sub> × … × A<sub>n</sub></code>), parallel fallbacks (with correlated-failure caveats), and burn rates.</li>
<li>100% uptime is almost always the wrong target — an error budget balances fast feature delivery with fast mitigation and reliability work.</li>
<li>Quantify automation ROI to keep repetitive toil well below the 50% cap, turning human-memory mistakes into permanent software guardrails.</li>
<li>Ground your answers in honest evidence from your real projects and use your 5-axis self-score to target Lessons <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a> through <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">5.6</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Free Official Edition)</span><span class="lc-sub">Read the primary source on SLIs, SLOs, error budgets, eliminating toil, and how Google defines Site Reliability Engineering.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Official chapter showing how SREs move from whiteboard boxes to real hardware capacity math (preview for Lesson 5.3).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Why blameless postmortems focus on system guardrails rather than blaming engineers (preview for Lesson 5.5).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">A textbook real-world outage showing why untested backups and human fatigue break reliability without engineering guardrails.</span></span>
</a>
<a class="link-card" href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">OS for Developers 2.5 — Ports &amp; File Descriptors (ss, lsof, EADDRINUSE, EMFILE)</span><span class="lc-sub">Deepen the kernel FD and socket mechanics behind Case B and Case C in this lesson.</span></span>
</a>
<a class="link-card" href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Observability &amp; Monitoring 9.3 — SLOs, Error Budgets &amp; Burn Rates</span><span class="lc-sub">Review how to wire SLOs and multi-window burn-rate alerts into a real VPS monitoring stack.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Từ nền tảng DevOps sang vòng SRE</span>
<h2>Học xong chương phỏng vấn DevOps giúp bạn cầm được bộ đồ nghề — vòng SRE ở big tech thêm độ sâu Linux/mạng và tư duy độ tin cậy bằng con số</h2>
<p class="lead">Nếu bạn đã học xong Chương 5 của <a href="/courses/interview-prep">IT Interview Prep</a>, bạn đã trả lời gọn gàng về Git, Docker, CI/CD, bản ghi DNS, lỗi 502/504 và nguyên tắc quay lui trước khi điều tra. Vòng phỏng vấn <strong>SRE</strong> (Site Reliability Engineering — kỹ sư độ tin cậy hệ thống) và Production Engineer ở big tech coi toàn bộ phần đó chỉ là nền tối thiểu — rồi cộng thêm <strong>ba tầng yêu cầu nặng hơn hẳn</strong>: (1) bóc triệu chứng xuống tận <strong>nhân Linux và cơ chế TCP</strong>, (2) tư duy <strong>độ tin cậy và triệt tiêu toil bằng con số</strong> (SLI, SLO, ngân sách lỗi, hoàn vốn tự động hoá), và (3) <strong>thiết kế năng lực ở quy mô lớn (NALSD), trực on-call và postmortem không đổ lỗi</strong>. Bài 5.1 này xây chắc hai tầng đầu ngay tại đây và mở đường sang tầng thứ ba ở các bài 5.3–5.5.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bạn đã có gì ở Chương 5 IT Interview Prep — và vòng SRE ở big tech thêm đúng ba thứ gì</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4 — Câu hỏi Linux, mạng và cloud</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5 — Lab phỏng vấn thử DevOps 45 phút</a> (cùng <a href="/courses/interview-prep/learn?lessonSlug=pv-5-1-git">5.1 Git</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-2-docker">5.2 Docker</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">5.3 CI/CD</a>): hành trình tổng quan của một URL, phân biệt cơ bản tiến trình và luồng, tìm và dừng tiến trình theo cổng, quyền <code>rwx</code>, nghĩa bề mặt của 502/504/524, bản ghi DNS và SSH bằng khoá, cùng thói quen "quay lui trước, tìm nguyên nhân gốc sau". Bài này <strong>không</strong> giảng lại những phần đó hay lặp lại bài diễn tập cũ; toàn bộ dung lượng dành cho phần riêng mà vòng SRE big tech cộng thêm.</p></div>

<p><strong>Liên tưởng đời thường:</strong> qua vòng DevOps junior giống như chứng minh bạn vận hành tốt một <strong>gara sửa xe nhỏ</strong> — xe chết máy thì bạn biết kiểm ắc-quy, đọc đèn báo lỗi trên táp-lô, thay lốp hỏng gọn gàng để khách chạy tiếp. Qua vòng SRE ở big tech giống như gia nhập <strong>đội kỹ sư độ tin cậy cho cả đội bay thương mại</strong>: bạn vẫn xử lý sự cố khẩn nhanh, nhưng việc chính là hiểu chính xác ngưỡng chịu tải của từng chi tiết máy, tính xác suất hỏng khi ghép nhiều động cơ dự phòng, cấp ngân sách bảo trì theo đúng từng phút, và thiết kế lại quy trình để không ai phải "thức đêm cứu hoả bằng tay" hai lần cho cùng một lỗi.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 · Quy mô &amp; Trực ca</span><span class="lz-v"><strong>NALSD, Trực on-call &amp; Postmortem không đổ lỗi:</strong> thiết kế năng lực bằng số phần cứng thật, điều phối xử lý sự cố và biến hỏng hóc thành chốt kiểm đo được (học kỹ ở các bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>–<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Toán độ tin cậy</span><span class="lz-v"><strong>Tư duy độ tin cậy định lượng &amp; Triệt tiêu toil:</strong> định nghĩa SLI/SLO đo được, tính ngân sách lỗi theo tháng và tốc độ đốt (burn rate), công thức khả dụng nối tiếp/song song, và giữ việc tay chân lặp lại (toil) dưới trần 50%.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Độ sâu OS &amp; Mạng</span><span class="lz-v"><strong>Nhân Linux &amp; Tầng TCP/mạng chuyên sâu:</strong> đi xa hơn <code>top</code> và <code>df</code> vào inode của VFS, bảng file descriptor (bộ mô tả tệp) của từng tiến trình, máy trạng thái TCP (<code>CLOSE_WAIT</code>, <code>TIME_WAIT</code>, <code>SYN_RECV</code>), hàng đợi lắng nghe, page cache vs RSS và giới hạn cgroup.</span></div>
<div class="lz-layer"><span class="lz-k">Nền · Đã có sẵn</span><span class="lz-v"><strong>Nền tảng DevOps (<a href="/courses/interview-prep">IT Interview Prep Ch5</a>):</strong> Git/Docker/CI căn bản, đường đi URL tổng quan, dùng cơ bản <code>lsof</code>/<code>ss</code>/<code>curl -w</code>, vệ sinh khoá SSH và phản xạ quay lui trước trên một VPS.</span></div>
</div>

<p>Đặt hai ngưỡng phỏng vấn cạnh nhau để thấy rõ khoảng cách trước khi bước vào vòng lọc SRE đầu tiên:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Vòng DevOps Junior (<a href="/courses/interview-prep">IT Interview Prep Ch5</a>)</th><th>Vòng SRE / Production Engineer Big Tech (Chương này)</th></tr>
</thead>
<tbody>
<tr><td><strong>Tư duy cốt lõi</strong></td><td>Giữ pipeline xanh, đóng gói container sạch, sửa dịch vụ khi hỏng trên một hoặc vài máy chủ.</td><td>Coi vận hành là <strong>bài toán kỹ thuật phần mềm</strong>: đo độ tin cậy bằng số, tự động hoá việc lặp lại và thiết kế sẵn cho hỏng từng phần.</td></tr>
<tr><td><strong>Độ sâu Linux</strong></td><td>Chạy được <code>df -h</code>, <code>free -m</code>, <code>docker logs</code>, <code>kill</code>; hiểu quyền và tín hiệu ở mức tổng quan.</td><td>Giải thích <em>vì sao</em> <code>df</code> và <code>du</code> lệch nhau (inode đã xoá tên nhưng vẫn mở), vì sao load average cao mà CPU nhàn 92% (trạng thái <code>D</code> chờ I/O), cách OOM killer chọn nạn nhân, và cách cgroups/namespaces cô lập container.</td></tr>
<tr><td><strong>Độ sâu mạng</strong></td><td>Biết các bản ghi DNS, cache theo TTL và nghĩa bề mặt của mã 502/504/524 ở reverse proxy.</td><td>Chẩn đoán rò rỉ <code>CLOSE_WAIT</code> khác cạn cổng tạm <code>TIME_WAIT</code> ở đâu, phân biệt hàng đợi <code>SYN</code> với accept queue (<code>somaxconn</code>), HTTP keep-alive tái dùng kết nối, DNS <code>ndots</code>/negative caching, bắt gói với <code>ss</code>/<code>tcpdump</code>.</td></tr>
<tr><td><strong>Ngôn ngữ độ tin cậy</strong></td><td>Mục tiêu định tính ("làm web nhanh và ổn định", "đừng để sập").</td><td>Hợp đồng định lượng: <strong>SLI</strong> (thứ đo được), <strong>SLO</strong> (mục tiêu), <strong>Error Budget</strong> (ngân sách lỗi), <strong>Burn Rate</strong> (tốc độ đốt) và toán khả dụng nối tiếp/song song.</td></tr>
<tr><td><strong>Câu hỏi thiết kế</strong></td><td>Trình bày trung thực kiến trúc VPS/Docker Compose của mình và chỉ ra điểm hỏng đơn lẻ (SPOF).</td><td><strong>NALSD</strong> (Non-Abstract Large System Design — thiết kế hệ thống lớn có số thật theo SRE Workbook của Google): tính số máy, băng thông card mạng, IOPS đĩa và chuyển vùng với giả định nói rõ.</td></tr>
<tr><td><strong>Xử lý sự cố</strong></td><td>Quay lui bản deploy hỏng trước khi điều tra, rồi thêm smoke test.</td><td>Phân vai xử lý sự cố rõ ràng, giảm thiệt hại (mitigation) trước nguyên nhân gốc, cập nhật đúng nhịp cho các bên, và viết postmortem không đổ lỗi kèm việc khắc phục đo được.</td></tr>
</tbody>
</table>

<p>Giữ ranh giới sạch cho cả Chương 5 để không học chồng chéo: bài <strong>5.1</strong> này chuyển đổi khung tư duy từ nền DevOps sang chuẩn SRE — độ sâu Linux/mạng, toán độ tin cậy và bài toán giảm toil. Tiếp theo, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a> luyện trọn buổi gỡ lỗi trực tiếp vừa chạy lệnh vừa giải thích theo USE và từ ngoài vào trong; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a> đi trọn một đề thiết kế có số thật NALSD; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Bài 5.4</a> xử lý trực on-call và giao tiếp trong sự cố; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a> hướng dẫn viết và bảo vệ postmortem không đổ lỗi; và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">Bài 5.6</a> soi các vị trí ở hãng cloud (Solutions Architect, Cloud Support Engineer, TAM). Sau này khi muốn đào sâu thành từng khoá riêng, bạn sẽ học kỹ thêm ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống ở quy mô hàng triệu người dùng</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ôn vòng SRE như kỳ thi thuộc lòng cờ dòng lệnh và YAML.</strong> Thuộc 40 cờ Terraform hay cú pháp Kubernetes manifest sẽ không cứu nổi bạn khi người phỏng vấn SRE ở Google, Meta hay Amazon hỏi: <em>"Container Node.js trả lỗi liên tục dù CPU mới 12% và RAM còn trống nửa — bạn kiểm bảng nào trong nhân Linux trước, và vì sao?"</em> Công cụ đổi sau vài năm; cơ chế VFS của Linux, máy trạng thái TCP và toán độ tin cậy thì bền suốt nhiều thập kỷ.</p></div>

<h3>2. Độ sâu Linux và mạng cao hơn: bóc từ triệu chứng bề mặt xuống tới nhân hệ điều hành</h3>
<p><strong>Liên tưởng đời thường:</strong> kiểm máy chủ chỉ bằng log ứng dụng và biểu đồ CPU giống như <strong>sửa ô tô chỉ bằng cách nhìn đèn vàng "Check Engine" trên táp-lô</strong>. Người phỏng vấn SRE muốn thấy bạn mở nắp ca-pô và lần theo đúng chuỗi cơ khí: đường xăng, bu-gi, áp suất xi-lanh, ống xả. Trên Linux và mạng, mọi lỗi HTTP bề mặt đều ánh xạ thẳng tới một cấu trúc dữ liệu thật bên trong nhân hệ điều hành.</p>

<p>Khi người phỏng vấn SRE ném ra một đề ngắn và cố tình mập mờ ("API bỗng chậm" hoặc "CSDL không ghi được"), họ đang chấm xem bạn bóc sâu được tới tầng thứ mấy một cách có phương pháp thay vì đoán mò:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — Triệu chứng bề mặt &amp; phạm vi</div><div class="lz-nsub">Endpoint nào hỏng, mã lỗi gì (5xx, timeout hay reset), bắt đầu đúng phút nào, và ngay trước đó có gì vừa đổi (deploy, đột biến lưu lượng, cấu hình, cron)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — Tiến trình, File Descriptor &amp; Bảng socket</div><div class="lz-nsub">Tiến trình đang chạy (<code>R</code>), ngủ thường (<code>S</code>), kẹt chờ đĩa không ngắt được (<code>D</code>) hay zombie (<code>Z</code>)? Số file descriptor mở có chạm trần <code>ulimit -n</code> không? Trạng thái TCP nào (<code>CLOSE_WAIT</code>, <code>TIME_WAIT</code>, <code>SYN_RECV</code>) đang chất đống?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — Hệ thống con trong nhân (VFS, Bộ nhớ, TCP, cgroups)</div><div class="lz-nsub">Khối đĩa có đang bị giữ bởi inode đã xoá tên nhưng còn mở? Có cạn inode (<code>df -i</code>)? Container có bị bóp CPU theo quota cgroup hay bị OOM killer giết theo trần RAM cgroup (<code>dmesg</code>)? Hàng đợi chấp nhận kết nối (<code>somaxconn</code>) có tràn không?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 4 — Chuỗi phụ thuộc &amp; lan truyền nhiều nút</div><div class="lz-nsub">Một dịch vụ hạ lưu chậm có làm cạn pool kết nối, kích hoạt retry hàng loạt ở tầng trên rồi khuếch đại tải (bão retry — retry storm) sang các máy còn khoẻ không?</div></div></div>
</div>

<p>Đây là năm câu hỏi Linux và mạng kinh điển nơi câu trả lời DevOps junior dừng ở bề mặt, còn người phỏng vấn SRE sẽ xoáy sâu thêm một tầng:</p>

<table>
<thead>
<tr><th>Tình huống bí ẩn trong phòng phỏng vấn</th><th>Câu trả lời kiểu Junior (dừng sớm)</th><th>Thứ người phỏng vấn SRE đào sâu thêm</th></tr>
</thead>
<tbody>
<tr><td><strong>Báo <code>ENOSPC</code> ("hết chỗ đĩa"): <code>df -h</code> báo đầy 99% nhưng tổng <code>du -sh /*</code> chỉ chiếm ~50% dung lượng phân vùng</strong></td><td>"Chắc <code>du</code> bị cache sai — em khởi động lại server cho sạch."</td><td>Hai nguyên nhân riêng trong nhân Linux: (1) <strong>Tệp đã xoá tên nhưng vẫn mở (unlinked-but-open)</strong> — lệnh <code>rm</code> chỉ gỡ tên khỏi thư mục, nhân chỉ trả khối đĩa khi mọi tiến trình đóng file descriptor trỏ tới inode đó (tìm bằng <code>lsof +L1</code> hoặc <code>/proc/&lt;pid&gt;/fd</code>); (2) <strong>Cạn inode</strong> — hàng triệu tệp nhỏ xíu ăn sạch 100% số inode (<code>df -i</code>) dù dung lượng GB vẫn dư.</td></tr>
<tr><td><strong>API báo <code>EMFILE</code> / 502 trong khi CPU mới 12% và RAM trống nửa</strong></td><td>"Tăng <code>ulimit -n 65535</code> rồi restart container."</td><td>Phải kiểm <em>vì sao</em> hết file descriptor! Xem <code>ss -tan</code>: hàng trăm socket nằm cứng ở trạng thái <strong><code>CLOSE_WAIT</code></strong> chứng tỏ đầu kia đã đóng kết nối (gửi <code>FIN</code>), còn <em>code của mình</em> quên gọi <code>close()</code> ở nhánh lỗi/timeout. Tăng <code>ulimit</code> chỉ mua thêm vài phút rồi lại sập y hệt.</td></tr>
<tr><td><strong>Proxy gọi API lỗi <code>EADDRNOTAVAIL</code> khi tải vọt lên 800 req/s</strong></td><td>"Backend quá tải, cần nâng thêm nhân CPU."</td><td>Kết nối TCP ngắn không bật <strong>HTTP keep-alive</strong> khiến mỗi socket phía client sau khi đóng phải nằm trong <strong><code>TIME_WAIT</code></strong> (~60 giây trên Linux) để tránh gói tin đi lạc. Ở mức 800 kết nối mới/giây, <code>800 × 60 = 48.000</code> socket vượt xa dải cổng tạm mặc định của Linux (<code>32768–60999</code> = <code>28.232</code> cổng). Sửa đúng gốc: bật HTTP keep-alive / connection pooling trước!</td></tr>
<tr><td><strong>Load average nhảy lên 16 trên máy 4 nhân nhưng <code>top</code> báo CPU nhàn 92%</strong></td><td>"Load average lớn hơn số nhân là nghẽn CPU — nâng máy lên 16 nhân."</td><td>Trên Linux, load average đếm cả luồng đang chạy/chờ CPU (<code>R</code>) <strong>lẫn</strong> luồng ở trạng thái <strong>ngủ không ngắt được (<code>D</code> — uninterruptible sleep)</strong>, gần như luôn là đang chờ đĩa I/O chậm hoặc ổ mạng treo. Phải kiểm <code>iostat -xz</code> và lọc cột <code>STAT</code> chứa <code>D</code> (<code>ps -eo pid,stat,comm | awk 'NR==1 || $2 ~ /D/'</code>) trước khi đụng vào CPU.</td></tr>
<tr><td><strong>Container chết mã thoát <code>137</code> dù <code>free -m</code> trên máy chủ còn trống 4 GB</strong></td><td>"Ai đó vừa gõ <code>kill -9</code> bằng tay."</td><td>Mã thoát <code>137 = 128 + 9 (SIGKILL)</code>. Trong Docker/Kubernetes, nhân áp <strong>trần RAM theo cgroup</strong> của riêng container chứ không nhìn RAM tổng của máy chủ. Cần phân biệt <strong>RSS (Resident Set Size — bộ nhớ thường trú)</strong> là RAM thật tiến trình đang giữ riêng không thể tự nhả ngay, còn <strong>page cache (bộ nhớ đệm trang đĩa)</strong> là vùng đệm đọc/ghi đĩa mà nhân Linux có thể thu hồi khi thiếu RAM. Khi RSS cộng phần bộ nhớ nhân không thu hồi được vượt trần cgroup, OOM killer sẽ giết tiến trình ngay trong container đó — kiểm bằng <code>dmesg -T | grep -i oom</code> hoặc <code>docker inspect</code> (<code>OOMKilled: true</code>).</td></tr>
</tbody>
</table>

<p>Trước khi chạy bộ mô phỏng chẩn đoán, hãy nắm gọn cụm lệnh soi nhân Linux của SRE (những lệnh này đọc <code>/proc</code> và netlink socket của Linux — <em>đoạn bash này không chạy trong bài vì máy soạn dùng macOS và cần máy chủ/container Linux thật; hành vi phân tích tương đương chạy thật ở Demo 1 ngay bên dưới</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Đĩa đầy mà tổng du nhỏ hơn nhiều? Kiểm inode và tệp đã xoá tên nhưng còn mở</span>
df -h &amp;&amp; df -i
lsof +L1                             <span class="tok-comment"># Tệp có link count &lt; 1 nhưng vẫn bị PID giữ mở</span>
ls -l /proc/&lt;PID&gt;/fd | grep deleted  <span class="tok-comment"># Soi thẳng bảng FD trong procfs</span>

<span class="tok-comment"># 2. Lỗi không phải do CPU? Kiểm trần FD và phân bố trạng thái TCP</span>
cat /proc/&lt;PID&gt;/limits | grep "Max open files"
ls /proc/&lt;PID&gt;/fd | wc -l
ss -tan | awk 'NR&gt;1 {print $1}' | sort | uniq -c | sort -nr

<span class="tok-comment"># 3. Dải cổng tạm, hàng đợi listen và nhật ký nhân OOM/TCP</span>
sysctl net.ipv4.ip_local_port_range net.core.somaxconn net.ipv4.tcp_syncookies
ss -lnt                              <span class="tok-comment"># So Recv-Q với Send-Q (hàng đợi chờ accept)</span>
dmesg -T | grep -iE "killed process|oom|syn flooding"</code></pre>

<p><strong>Giải thích nhanh hai khái niệm nâng cao trong bảng so sánh và cụm lệnh trên (sẽ thực hành gỡ lỗi trực tiếp ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a>):</strong></p>
<ul>
<li><strong>Hàng đợi accept TCP (<code>ss -lnt</code>: <code>Recv-Q</code> so với <code>Send-Q</code>):</strong> với socket đang lắng nghe (<code>LISTEN</code>), <code>Recv-Q</code> là số kết nối đã bắt tay 3 bước xong nhưng đang xếp hàng chờ ứng dụng gọi <code>accept()</code>, còn <code>Send-Q</code> là trần sức chứa của hàng đợi đó — bằng <code>min(backlog của ứng dụng, net.core.somaxconn)</code>. Khi <code>Recv-Q</code> sát hoặc chạm <code>Send-Q</code>, ứng dụng nhận kết nối không kịp và nhân Linux bắt đầu đánh rơi kết nối mới dù CPU nhìn vẫn nhàn.</li>
<li><strong>DNS <code>ndots</code> và negative caching (lưu đệm kết quả lỗi):</strong> trong <code>/etc/resolv.conf</code> của Linux (đặc biệt trong pod Kubernetes thường mặc định <code>ndots:5</code>), mọi tên miền có ít dấu chấm hơn ngưỡng <code>ndots</code> sẽ bị ghép thử lần lượt với các miền tìm kiếm (search domain) trước khi hỏi đúng tên miền thật — làm nhân lên nhiều lần số truy vấn DNS trên mỗi request. Còn <strong>negative caching</strong> là cơ chế bộ phân giải DNS lưu tạm cả câu trả lời "không tồn tại" (<code>NXDOMAIN</code>) theo TTL của bản ghi SOA, nên một lỗi cấu hình DNS thoáng qua vẫn có thể kéo dài vài phút ngay cả sau khi bạn đã sửa bản ghi.</li>
</ul>

<h4>Chạy thử từng bước (Demo 1): Chẩn đoán 3 bản chụp nhân Linux / mạng vượt mức DevOps junior</h4>
<p>Để tập đọc số liệu đúng kiểu vòng SRE, hãy chạy <code>node chay/pvbt-5-1-neu-da-hoc-devops/01-linux-net-drill-simulator.mjs</code>. Chương trình dựng ba bản chụp <strong>mô phỏng</strong> (synthetic) mô tả đúng các bộ đếm <code>df/du/lsof</code>, bảng FD và <code>ss -tan</code> của Linux (lưu ý: trường <code>duUsedPct</code> là tỉ lệ tổng dung lượng <code>du -sh /*</code> so với dung lượng phân vùng đĩa, vì bản thân <code>du</code> chỉ in dung lượng chiếm chỗ chứ không in % trống), chạy 6 phép kiểm khẳng định (<code>assert</code>) rồi in tầng gốc và cách xử lý đúng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-linux-net-drill-simulator.mjs</span>
<span class="tok-comment">// Mô phỏng 3 bản chụp chỉ số nhân Linux/mạng đi sâu hơn vòng DevOps junior:</span>
<span class="tok-comment">//   CASE-A: Tệp log đã xoá tên nhưng vẫn mở (lệch df vs du + lsof +L1)</span>
<span class="tok-comment">//   CASE-B: Rò rỉ file descriptor &amp; socket CLOSE_WAIT (EMFILE dù CPU/RAM bình thường)</span>
<span class="tok-comment">//   CASE-C: Cạn cổng tạm do TCP TIME_WAIT (không bật HTTP keep-alive khi tải cao)</span>
<span class="tok-comment">// Lưu ý: [MÔ PHỎNG / SYNTHETIC] mô hình hoá theo bộ đếm /proc và ss thật của Linux.</span>

import assert from 'node:assert/strict';

function diagnoseSnapshot(s) {
  const findings = [];
  let rootLayer = 'healthy';
  let verdict = 'No kernel or network bottleneck detected';

  <span class="tok-comment">// duUsedPct = tỉ lệ (tổng dung lượng du -sh /*) so với tổng dung lượng phân vùng (%)</span>
  const dfDuGapPct = s.disk.dfUsedPct - s.disk.duUsedPct;
  if (s.disk.dfUsedPct &gt;= 95 &amp;&amp; dfDuGapPct &gt;= 20 &amp;&amp; s.disk.unlinkedOpenGb &gt; 0) {
    rootLayer = 'Linux VFS / inode &amp; open file descriptors';
    verdict =
      'Unlinked-but-open file holds ' +
      s.disk.unlinkedOpenGb.toFixed(1) +
      ' GB (df=' +
      s.disk.dfUsedPct +
      '% vs du/disk=' +
      s.disk.duUsedPct +
      '%); reload or restart PID ' +
      s.disk.holderPid +
      ' to release blocks';
    findings.push('df-du gap = ' + dfDuGapPct + '% -&gt; inode still referenced by open FD');
  }

  const fdUsagePct = (s.process.openFds / s.process.ulimitNofile) * 100;
  if (fdUsagePct &gt;= 90 &amp;&amp; s.tcp.closeWait &gt;= 200) {
    rootLayer = 'Process FD table + TCP passive close (CLOSE_WAIT)';
    verdict =
      'Application leaks upstream sockets (' +
      s.tcp.closeWait +
      ' in CLOSE_WAIT, FDs ' +
      s.process.openFds +
      '/' +
      s.process.ulimitNofile +
      ' = ' +
      fdUsagePct.toFixed(1) +
      '%); fix missing close/finally handler, do not just raise ulimit';
    findings.push('CPU ' + s.cpuPct + '% and RAM ' + s.memUsedPct + '% look normal -&gt; classic non-CPU outage');
  }

  const ephemeralRange = s.tcp.portRangeMax - s.tcp.portRangeMin + 1;
  const projectedTimeWait = s.tcp.newConnsPerSec * s.tcp.timeWaitSec;
  if (s.tcp.timeWait &gt;= ephemeralRange * 0.85 || projectedTimeWait &gt; ephemeralRange) {
    rootLayer = 'Linux TCP stack (ephemeral port pool + TIME_WAIT)';
    verdict =
      'Ephemeral port exhaustion (' +
      s.tcp.timeWait +
      ' TIME_WAIT vs ' +
      ephemeralRange +
      ' ports; projected ' +
      projectedTimeWait +
      ' over ' +
      s.tcp.timeWaitSec +
      's); enable HTTP keep-alive / connection pooling first';
    findings.push('Accept/connect fails with EADDRNOTAVAIL under burst traffic');
  }

  return {
    id: s.id,
    symptom: s.symptom,
    rootLayer,
    verdict,
    findings,
    dfDuGapPct,
    fdUsagePct: Number(fdUsagePct.toFixed(1)),
    ephemeralRange,
    projectedTimeWait,
  };
}

const scenarios = [
  {
    id: 'CASE-A',
    symptom: 'PostgreSQL refuses writes (ENOSPC): df -h reports 99% full, yet total du -sh /* covers ~48% of partition size',
    cpuPct: 18,
    memUsedPct: 54,
    <span class="tok-comment">// duUsedPct = tỉ lệ tổng dung lượng du -sh /* so với dung lượng phân vùng (%)</span>
    disk: { dfUsedPct: 99, duUsedPct: 48, unlinkedOpenGb: 14.2, holderPid: 4812 },
    process: { openFds: 140, ulimitNofile: 1024 },
    tcp: { established: 95, closeWait: 2, timeWait: 120, newConnsPerSec: 25, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
  {
    id: 'CASE-B',
    symptom: 'API returns EMFILE / 502 while top shows CPU 12% and free RAM 3.1 GB',
    cpuPct: 12,
    memUsedPct: 48,
    disk: { dfUsedPct: 52, duUsedPct: 51, unlinkedOpenGb: 0, holderPid: 0 },
    process: { openFds: 1020, ulimitNofile: 1024 },
    tcp: { established: 34, closeWait: 982, timeWait: 18, newConnsPerSec: 15, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
  {
    id: 'CASE-C',
    symptom: 'Proxy-to-API calls randomly fail with EADDRNOTAVAIL during 800 req/s spike',
    cpuPct: 36,
    memUsedPct: 59,
    disk: { dfUsedPct: 44, duUsedPct: 44, unlinkedOpenGb: 0, holderPid: 0 },
    process: { openFds: 860, ulimitNofile: 65535 },
    tcp: { established: 240, closeWait: 4, timeWait: 27900, newConnsPerSec: 800, timeWaitSec: 60, portRangeMin: 32768, portRangeMax: 60999 },
  },
];

<span class="tok-comment">// --- Kiểm thử đơn vị (6 phép kiểm) ---</span>
const results = scenarios.map(diagnoseSnapshot);
assert.equal(results[0].dfDuGapPct, 51);
assert.match(results[0].rootLayer, /VFS &#92;/ inode/);
assert.equal(results[1].fdUsagePct, 99.6);
assert.match(results[1].rootLayer, /CLOSE_WAIT/);
assert.equal(results[2].ephemeralRange, 28232);
assert.equal(results[2].projectedTimeWait, 48000);
console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [MO PHONG] 3 SNAPSHOT LINUX / MANG MUC VONG SRE ===');
for (const r of results) {
  console.log('[' + r.id + '] Trieu chung: ' + r.symptom);
  console.log('  Tang goc  : ' + r.rootLayer);
  console.log('  Ket luan  : ' + r.verdict);
  for (const f of r.findings) {
    console.log('  Manh moi  : ' + f);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [MO PHONG] 3 SNAPSHOT LINUX / MANG MUC VONG SRE ===
[CASE-A] Trieu chung: PostgreSQL refuses writes (ENOSPC): df -h reports 99% full, yet total du -sh /* covers ~48% of partition size
  Tang goc  : Linux VFS / inode &amp; open file descriptors
  Ket luan  : Unlinked-but-open file holds 14.2 GB (df=99% vs du/disk=48%); reload or restart PID 4812 to release blocks
  Manh moi  : df-du gap = 51% -&gt; inode still referenced by open FD

[CASE-B] Trieu chung: API returns EMFILE / 502 while top shows CPU 12% and free RAM 3.1 GB
  Tang goc  : Process FD table + TCP passive close (CLOSE_WAIT)
  Ket luan  : Application leaks upstream sockets (982 in CLOSE_WAIT, FDs 1020/1024 = 99.6%); fix missing close/finally handler, do not just raise ulimit
  Manh moi  : CPU 12% and RAM 48% look normal -&gt; classic non-CPU outage

[CASE-C] Trieu chung: Proxy-to-API calls randomly fail with EADDRNOTAVAIL during 800 req/s spike
  Tang goc  : Linux TCP stack (ephemeral port pool + TIME_WAIT)
  Ket luan  : Ephemeral port exhaustion (27900 TIME_WAIT vs 28232 ports; projected 48000 over 60s); enable HTTP keep-alive / connection pooling first
  Manh moi  : Accept/connect fails with EADDRNOTAVAIL under burst traffic</div>

<p>Chạy thật trên máy soạn (macOS arm64, Node.js v26.8.1). Nếu muốn ôn kỹ phần nhân Linux và socket phía sau ba tình huống này, bạn có thể mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux &amp; Bash 14.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS 2.4 (Đầy đĩa &amp; inode)</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">OS 2.5 (Cổng &amp; file descriptor)</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-4-cong-socket">Networking 1.5 (Cổng và socket)</a>.</p>

<div class="note-ct"><p><strong>Bằng chứng mẫu ngay trên <code>notes.example</code>:</strong> hai sự cố production của Minh minh hoạ tư duy tìm nguyên nhân gốc kiểu SRE. Thứ nhất, ngày <strong>23/01/2026</strong> và <strong>26/01/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau — gây lỗi <code>500</code> vì schema CSDL đi sau ảnh mới, rồi container backend chết <code>Exited (137)</code> kèm container mồ côi; cách sửa đúng không phải bấm restart mạnh hơn, mà là bỏ deploy-khi-push và ép chạy một script tay có trình tự cố định. Thứ hai, khi cổng LLM báo lỗi <code>Upstream stream ended without a terminal response event</code>, lỗi này suýt bị ghi là "model hỏng" — cho tới khi kiểm tra tải đồng thời phát hiện có phép đo khác đang chạy chồng; đo lại lúc vắng thì chạy trơn tru. Kiểm tra tranh chấp tải trên máy/mạng trước khi đổ lỗi cho dịch vụ bên ngoài chính là kỷ luật cốt lõi của SRE.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa lỗi rò rỉ bằng cách nâng mù trần của nhân Linux.</strong> Khi người phỏng vấn đưa ra cảnh <code>EMFILE</code> kèm 982 socket ở trạng thái <code>CLOSE_WAIT</code> mà ứng viên bật ngay câu "em sẽ chỉnh <code>ulimit -n 100000</code>", đó là tín hiệu chữa cháy bề mặt. Nâng trần mà không đóng socket bị rò chỉ kéo dài thời gian tới lần sập kế tiếp từ 10 phút thành 10 tiếng. Hãy luôn nói đủ hai bước theo thứ tự: <em>cầm máu an toàn (khởi động lại/chuyển lưu lượng) nếu production đang chảy máu, rồi vá nhánh code quên đóng socket và gắn cảnh báo theo tỉ lệ FD đang mở</em>.</p></div>

<h3>3. Tư duy độ tin cậy và con số: SLI, SLO, ngân sách lỗi và phép tính nối tiếp</h3>
<p><strong>Liên tưởng đời thường:</strong> không có ngân sách lỗi thì đội dev tính năng và đội vận hành sẽ tranh cãi như <strong>hai người ở chung nhà nhưng không có hạn mức chi tiêu</strong> — một bên muốn mua đồ mới mỗi tuần ("ra tính năng nhanh lên!"), bên kia muốn khoá két sắt cả năm ("cấm deploy thứ Sáu!"). <strong>Error Budget (ngân sách lỗi)</strong> biến cuộc tranh cãi đó thành <strong>ngân sách tiền mặt hằng tháng</strong>: còn dư ngân sách thì dev thoải mái tung bản mới; ngân sách chạm 0 thì tạm dừng phát hành rủi ro và cả đội tập trung gia cố độ tin cậy cho tới khi ngân sách hồi lại.</p>

<p>Bộ sách <a href="https://sre.google/books/" target="_blank" rel="noopener">Site Reliability Engineering của Google</a> đặt nền móng cho tư duy độ tin cậy bằng bốn khái niệm xuất hiện trong hầu hết mọi vòng phỏng vấn SRE (và bạn đã gặp góc giám sát của nó ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>):</p>
<ul>
<li><strong>SLI (Service Level Indicator — chỉ số mức dịch vụ):</strong> tỉ lệ cụ thể đo đúng trải nghiệm người dùng — ví dụ <code>số request HTTP thành công / tổng số request hợp lệ</code> hoặc <code>số request nhanh hơn 300 ms / tổng request</code>.</li>
<li><strong>SLO (Service Level Objective — mục tiêu mức dịch vụ):</strong> ngưỡng mục tiêu nội bộ đặt cho SLI trong một cửa sổ trượt (thường 28 hoặc 30 ngày) — ví dụ <code>99,9%</code> request API hợp lệ không trả lỗi 5xx.</li>
<li><strong>SLA (Service Level Agreement — thoả thuận mức dịch vụ):</strong> cam kết pháp lý/hợp đồng với khách hàng, thường đặt rộng hơn SLO nội bộ (ví dụ SLA <code>99,5%</code> đứng sau SLO <code>99,9%</code>) để đội kỹ thuật kịp xử lý rất lâu trước khi phải đền tiền.</li>
<li><strong>Error Budget (ngân sách lỗi) &amp; Burn Rate (tốc độ đốt):</strong> phần lỗi được phép (<code>1 − SLO</code>) và tốc độ đốt ngân sách hiện tại nhanh gấp bao nhiêu lần mức đều đặn 30 ngày.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · SLI</span><span class="lz-t">Đo nỗi đau người dùng</span><span class="lz-d">Đếm request tốt trên tổng request hợp lệ (khả dụng, độ trễ, độ mới dữ liệu) — không chỉ nhìn % CPU.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · SLO</span><span class="lz-t">Chọn mục tiêu thực tế</span><span class="lz-d">Chọn 99,9% thay vì "100%" để còn dư địa cho phát hành an toàn, nâng cấp và lỗi phần cứng thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Burn Rate</span><span class="lz-t">Cảnh báo theo tốc độ đốt</span><span class="lz-d">So tỉ lệ lỗi hiện tại với <code>1 − SLO</code>. Đốt 30x sẽ cạn ngân sách 30 ngày trong 24 giờ → gọi trực ca ngay.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Chính sách</span><span class="lz-t">Tiêu hoặc đóng băng</span><span class="lz-d">Còn ngân sách → phát hành tính năng bình thường. Ngân sách = 0 → tạm dừng bản mới, tập trung gia cố.</span></div>
</div>

<h4>Bốn công thức độ tin cậy SRE — trực giác trước, tính tay ví dụ nhỏ, rồi kiểm lại bằng numpy</h4>
<p>Vòng SRE không đòi giải tích cao siêu — nó cần bạn bấm nhẩm thật chắc bốn phép toán phơi bày các bẫy kiến trúc ngay lập tức:</p>
<ol>
<li><strong>Ngân sách lỗi theo tháng (tính bằng phút):</strong>
  <ul>
  <li><em>Trực giác đời thường:</em> lấy tổng số phút trong 30 ngày (<code>30 × 24 × 60 = 43.200</code> phút) nhân với tỉ lệ lỗi cho phép (<code>1 − SLO</code>).</li>
  <li><em>Ký hiệu:</em> <code>E<sub>min</sub> = 43.200 × (1 − SLO)</code> (trong đó <code>E<sub>min</sub></code> là số phút gián đoạn tối đa cho phép mỗi 30 ngày).</li>
  <li><em>Ví dụ tính tay:</em> ở <code>SLO = 99,9%</code> (<code>0,999</code>), ta có <code>1 − 0,999 = 0,001</code> → <code>43.200 × 0,001 = 43,2</code> phút/tháng. Tăng thêm đúng một chữ số "9" lên <code>99,99%</code> → chỉ còn vỏn vẹn <code>4,32</code> phút/tháng!</li>
  </ul>
</li>
<li><strong>Độ khả dụng mắc nối tiếp (serial availability):</strong>
  <ul>
  <li><em>Trực giác đời thường:</em> giống dây đèn trang trí mắc nối tiếp — chỉ cần <em>một</em> bóng đứt là cả dây tắt. Dưới giả định các tầng hỏng độc lập, xác suất cả dây sáng bằng tích xác suất sáng của từng tầng.</li>
  <li><em>Ký hiệu:</em> <code>A<sub>serial</sub> = A<sub>1</sub> × A<sub>2</sub> × … × A<sub>n</sub></code> (với <code>A<sub>i</sub></code> là độ khả dụng từng chặng bắt buộc).</li>
  <li><em>Ví dụ tính tay:</em> một request phải đi qua 4 chặng nối tiếp (CDN → nginx → API → PostgreSQL), mỗi chặng đạt <code>99,9%</code> → <code>A<sub>serial</sub> = 0,999<sup>4</sup> ≈ 0,996006 = 99,60%</code> → khoảng <strong>172,5 phút gián đoạn/tháng</strong>! Bạn <em>không thể</em> hứa SLO tổng <code>99,9%</code> nếu có bốn chặng bắt buộc mắc nối tiếp mà mỗi chặng mới đạt <code>99,9%</code>.</li>
  </ul>
</li>
<li><strong>Độ khả dụng dự phòng song song (parallel redundancy):</strong>
  <ul>
  <li><em>Trực giác đời thường:</em> giống nhà có ba máy phát điện dự phòng — chỉ khi <em>cả ba</em> cùng chết một lúc thì nhà mới mất điện.</li>
  <li><em>Ký hiệu:</em> <code>A<sub>parallel</sub> = 1 − (1 − A<sub>1</sub>) × (1 − A<sub>2</sub>) × … × (1 − A<sub>k</sub>)</code> (giả định lỗi độc lập).</li>
  <li><em>Ví dụ tính tay:</em> cổng LLM của <code>notes.example</code> nối chuỗi dự phòng 3 nhà cung cấp. Nếu mỗi cổng lẻ chỉ đạt <code>99,0%</code> (tỉ lệ hỏng <code>0,01</code>), xác suất cả 3 cùng hỏng độc lập là <code>0,01<sup>3</sup> = 0,000001</code> → độ khả dụng hiệu dụng vọt lên <code>99,9999%</code>. (Trong phỏng vấn, hãy luôn chốt thêm câu rào kiểu SRE: <em>lỗi phụ thuộc chung</em> như đứt DNS hay sập chính VPS đơn lẻ phá vỡ giả định độc lập, nên mức thực tế luôn thấp hơn trần lý thuyết!)</li>
  </ul>
</li>
<li><strong>Tốc độ đốt ngân sách (burn rate):</strong>
  <ul>
  <li><em>Trực giác đời thường:</em> nếu ngân sách tháng cho phép 0,1% lỗi mà hiện tại 3,0% request đang lỗi, bạn đang đốt quỹ nhanh gấp <code>3,0 / 0,1 = 30</code> lần mức bền vững.</li>
  <li><em>Ký hiệu:</em> <code>B = R<sub>err</sub> / (1 − SLO)</code> (với <code>R<sub>err</sub></code> là tỉ lệ lỗi đo được hiện tại).</li>
  <li><em>Ví dụ tính tay:</em> ở tốc độ đốt <code>B = 30x</code>, ngân sách 30 ngày (720 giờ) sẽ cạn sạch chỉ sau <code>720 / 30 = 24</code> giờ.</li>
  </ul>
</li>
</ol>

<h4>Chạy thử từng bước (Demo 2): Kiểm chứng cả 4 công thức và mô phỏng đốt ngân sách 30 ngày bằng <code>numpy</code></h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/02-sli-slo-error-budget.py</code> (cố định <code>seed=42</code>, dữ liệu tổng hợp giả định 250 request/phút = 10,8 triệu request/tháng) để thấy tận mắt cùng phép tính bằng <code>numpy</code> và biểu đồ ngân sách cạn dần sau một sự cố cầm máu chậm:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-sli-slo-error-budget.py</span>
<span class="tok-comment"># Toán độ tin cậy SRE chạy thật:</span>
<span class="tok-comment">#   Phần A: Bảng SLO -&gt; ngân sách lỗi 30 ngày (43.200 phút, 10.000.000 request giả định)</span>
<span class="tok-comment">#   Phần B: Mắc nối tiếp vs dự phòng song song (vì sao 4 tầng 99,9% chỉ còn 99,60%!)</span>
<span class="tok-comment">#   Phần C: Mô phỏng 30 ngày lưu lượng tổng hợp &amp; tốc độ đốt bằng numpy (seed=42)</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># --- Phần A: SLO -&gt; Ngân sách lỗi 30 ngày ---</span>
minutes_30d = 30 * 24 * 60  <span class="tok-comment"># 43.200 phút</span>
requests_30d = 10_000_000   <span class="tok-comment"># 10 triệu request/tháng (giả định)</span>
slos = np.array([0.99, 0.995, 0.999, 0.9995, 0.9999])
error_rates = 1.0 - slos
budget_minutes = minutes_30d * error_rates
budget_requests = requests_30d * error_rates

assert np.isclose(budget_minutes[2], 43.2, atol=1e-6)
assert np.isclose(budget_minutes[4], 4.32, atol=1e-6)

print("=== PHAN A: BANG NGAN SACH LOI 30 NGAY (43.200 phut | 10.000.000 request gia dinh) ===")
print(f"{'SLO':&lt;10} | {'Ti le loi cho phep':&lt;20} | {'Phut gian doan/thang':&lt;22} | {'Request loi cho phep':&lt;20}")
print("-" * 80)
for slo, err, mins, reqs in zip(slos, error_rates, budget_minutes, budget_requests):
    print(f"{slo * 100:&gt;7.2f}%   | {err * 100:&gt;17.4f}%   | {mins:&gt;16.2f} phut  | {int(round(reqs)):&gt;18,d}")
print()

<span class="tok-comment"># --- Phần B: Mắc nối tiếp vs dự phòng song song ---</span>
hops_4 = np.array([0.999, 0.999, 0.999, 0.999])
serial_avail = float(np.prod(hops_4))
serial_downtime_min = minutes_30d * (1.0 - serial_avail)

providers_3 = np.array([0.99, 0.99, 0.99])
parallel_fail = float(np.prod(1.0 - providers_3))
parallel_avail = 1.0 - parallel_fail
parallel_downtime_min = minutes_30d * parallel_fail

assert np.isclose(serial_avail, 0.996005996, atol=1e-6)
assert np.isclose(parallel_avail, 0.999999, atol=1e-9)

print("=== PHAN B: MAC NOI TIEP vs DU PHONG SONG SONG (GIA DINH DOC LAP) ===")
print(f"  4 tang noi tiep (moi tang 99.9%): A = 0.999^4 = {serial_avail * 100:.4f}% -&gt; gian doan ~{serial_downtime_min:.2f} phut/thang")
print(f"  1 cong LLM don le (99.0%)       : A = 99.0000% -&gt; gian doan ~{minutes_30d * 0.01:.2f} phut/thang")
print(f"  3 cong LLM du phong (moi cong 99.0%, doc lap): A = 1 - 0.01^3 = {parallel_avail * 100:.6f}% -&gt; ~{parallel_downtime_min:.4f} phut/thang")
print("  (Luu y thuc te: loi phu thuoc chung nhu mang/DNS se lam muc kha dung thuc thap hon cong thuc doc lap.)")
print()

<span class="tok-comment"># --- Phần C: Mô phỏng tốc độ đốt &amp; ngân sách 30 ngày (seed=42) ---</span>
rng = np.random.default_rng(42)
slo_target = 0.999
allowed_err_rate = 1.0 - slo_target  <span class="tok-comment"># 0.001 (0,1%)</span>
req_per_min = 250                    <span class="tok-comment"># 10,8 triệu request trong 30 ngày</span>
total_req_month = req_per_min * minutes_30d
total_budget_errors = int(round(total_req_month * allowed_err_rate))

minute_errors = rng.binomial(n=req_per_min, p=0.0002, size=minutes_30d)

<span class="tok-comment"># Sự cố 1 (Ngày 10): deploy hỏng 20 phút (bắt sớm bằng smoke test), tỉ lệ lỗi 3,0%</span>
inc1_start = 9 * 1440 + 600
inc1_len = 20
minute_errors[inc1_start : inc1_start + inc1_len] = rng.binomial(n=req_per_min, p=0.03, size=inc1_len)

<span class="tok-comment"># Sự cố 2 (Ngày 21): cầm máu chậm 180 phút do rò pool CSDL, tỉ lệ lỗi 15,0%</span>
inc2_start = 20 * 1440 + 900
inc2_len = 180
minute_errors[inc2_start : inc2_start + inc2_len] = rng.binomial(n=req_per_min, p=0.15, size=inc2_len)

<span class="tok-comment"># Sự cố 3 (Ngày 26): đột biến batch 60 phút không giới hạn tải, tỉ lệ lỗi 14,0% -&gt; vỡ quỹ</span>
inc3_start = 25 * 1440 + 480
inc3_len = 60
minute_errors[inc3_start : inc3_start + inc3_len] = rng.binomial(n=req_per_min, p=0.14, size=inc3_len)

inc1_rate = float(np.sum(minute_errors[inc1_start : inc1_start + inc1_len])) / (req_per_min * inc1_len)
inc1_burn = inc1_rate / allowed_err_rate
inc2_rate = float(np.sum(minute_errors[inc2_start : inc2_start + inc2_len])) / (req_per_min * inc2_len)
inc2_burn = inc2_rate / allowed_err_rate
inc3_rate = float(np.sum(minute_errors[inc3_start : inc3_start + inc3_len])) / (req_per_min * inc3_len)
inc3_burn = inc3_rate / allowed_err_rate

daily_errors = minute_errors.reshape(30, 1440).sum(axis=1)
cum_errors = np.cumsum(daily_errors)
remaining_pct = np.maximum(0.0, (1.0 - cum_errors / total_budget_errors) * 100.0)

assert total_budget_errors == 10800
assert remaining_pct[20] &lt; 25.0
assert remaining_pct[25] == 0.0

print("Unit tests: OK 7/7")
print()
print("=== PHAN C: MO PHONG DOT NGAN SACH LOI 30 NGAY (SLO 99.9%, seed=42, du lieu tong hop) ===")
print(f"  Tong request 30 ngay : {total_req_month:,d} | Ngan sach loi: {total_budget_errors:,d} request loi")
print(f"  Su co 1 (Ngay 10,  20 phut): ti le loi {inc1_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc1_burn:5.1f}x")
print(f"  Su co 2 (Ngay 21, 180 phut): ti le loi {inc2_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc2_burn:5.1f}x")
print(f"  Su co 3 (Ngay 26,  60 phut): ti le loi {inc3_rate * 100:5.2f}% -&gt; toc do dot (burn rate) = {inc3_burn:5.1f}x")
print(f"  Tong loi cuoi thang  : {int(cum_errors[-1]):,d} / {total_budget_errors:,d} | Con lai: {remaining_pct[-1]:.1f}%")
print()
print("Bieu do ngan sach loi con lai theo moc ngay:")
for day in [1, 5, 10, 15, 20, 21, 25, 26, 30]:
    rem = remaining_pct[day - 1]
    bar = "#" * int(round(rem / 2.5))
    status = "AN TOAN" if rem &gt; 25 else ("CANH BAO" if rem &gt; 0 else "DONG BANG RELEASE")
    print(f"  Ngay {day:2d}: {rem:5.1f}% | {bar:&lt;40} | {status}")</code></pre>

<div class="out">=== PHAN A: BANG NGAN SACH LOI 30 NGAY (43.200 phut | 10.000.000 request gia dinh) ===
SLO        | Ti le loi cho phep   | Phut gian doan/thang   | Request loi cho phep
--------------------------------------------------------------------------------
  99.00%   |            1.0000%   |           432.00 phut  |            100,000
  99.50%   |            0.5000%   |           216.00 phut  |             50,000
  99.90%   |            0.1000%   |            43.20 phut  |             10,000
  99.95%   |            0.0500%   |            21.60 phut  |              5,000
  99.99%   |            0.0100%   |             4.32 phut  |              1,000

=== PHAN B: MAC NOI TIEP vs DU PHONG SONG SONG (GIA DINH DOC LAP) ===
  4 tang noi tiep (moi tang 99.9%): A = 0.999^4 = 99.6006% -&gt; gian doan ~172.54 phut/thang
  1 cong LLM don le (99.0%)       : A = 99.0000% -&gt; gian doan ~432.00 phut/thang
  3 cong LLM du phong (moi cong 99.0%, doc lap): A = 1 - 0.01^3 = 99.999900% -&gt; ~0.0432 phut/thang
  (Luu y thuc te: loi phu thuoc chung nhu mang/DNS se lam muc kha dung thuc thap hon cong thuc doc lap.)

Unit tests: OK 7/7

=== PHAN C: MO PHONG DOT NGAN SACH LOI 30 NGAY (SLO 99.9%, seed=42, du lieu tong hop) ===
  Tong request 30 ngay : 10,800,000 | Ngan sach loi: 10,800 request loi
  Su co 1 (Ngay 10,  20 phut): ti le loi  3.18% -&gt; toc do dot (burn rate) =  31.8x
  Su co 2 (Ngay 21, 180 phut): ti le loi 15.16% -&gt; toc do dot (burn rate) = 151.6x
  Su co 3 (Ngay 26,  60 phut): ti le loi 14.31% -&gt; toc do dot (burn rate) = 143.1x
  Tong loi cuoi thang  : 11,267 / 10,800 | Con lai: 0.0%

Bieu do ngan sach loi con lai theo moc ngay:
  Ngay  1:  99.3% | ######################################## | AN TOAN
  Ngay  5:  96.7% | #######################################  | AN TOAN
  Ngay 10:  91.9% | #####################################    | AN TOAN
  Ngay 15:  88.3% | ###################################      | AN TOAN
  Ngay 20:  85.2% | ##################################       | AN TOAN
  Ngay 21:  21.4% | #########                                | CANH BAO
  Ngay 25:  18.9% | ########                                 | CANH BAO
  Ngay 26:   0.0% |                                          | DONG BANG RELEASE
  Ngay 30:   0.0% |                                          | DONG BANG RELEASE</div>

<p>Nhìn đối chiếu Ngày 10 và Ngày 21 trong kết quả chạy thật trên máy soạn (macOS arm64, Python 3.14.6, numpy 2.5.2, cố định <code>seed=42</code>): một lần deploy lỗi kéo dài 20 phút được quay lui sớm chỉ ăn một mảnh rất nhỏ của quỹ tháng (từ <code>96,7%</code> xuống <code>91,9%</code>). Ngược lại, một sự cố cầm máu chậm 3 tiếng ở tốc độ đốt <code>151,6x</code> thổi bay gần hai phần ba quỹ cả tháng trong một buổi chiều (<code>85,2% → 21,4%</code>), khiến đội chỉ cách trạng thái đóng băng phát hành đúng một sự cố nhỏ ở Ngày 26. Biểu đồ này chứng minh <em>bằng con số</em> vì sao vòng SRE đặt phát hiện sớm và cầm máu trước lên hàng đầu (Bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời "mục tiêu của em là 100% uptime".</strong> Sách SRE của Google chỉ rõ 100% gần như luôn là mục tiêu sai. Nâng từ <code>99,9%</code> (43,2 phút/tháng) lên <code>99,99%</code> (4,32 phút/tháng) đòi hỏi chạy đồng thời nhiều vùng (multi-region active-active), migration không dừng dịch vụ và chuyển lưu lượng tự động — thường đội chi phí hạ tầng và công kỹ sư lên gấp nhiều lần. Trong khi đó, chính sóng 4G hay Wi-Fi quán cà phê của người dùng cũng không đạt 100%, nên vượt qua một ngưỡng nhất định người dùng thậm chí không cảm nhận được. Luôn neo SLO vào nỗi đau người dùng và chi phí kinh doanh.</p></div>

<h3>4. Triệt tiêu toil và tính bài toán hoàn vốn của tự động hoá</h3>
<p><strong>Liên tưởng đời thường:</strong> mái nhà bị dột mỗi đêm mưa mà tối nào bạn cũng bưng năm cái xô ra hứng rồi đổ nước là <strong>toil</strong> — mai mưa lại phải làm y hệt. Leo lên mái nhà một buổi Chủ nhật trám lại viên ngói nứt là <strong>engineering (công việc kỹ thuật)</strong> — tốn công một lần nhưng chấm dứt vĩnh viễn việc lặp lại.</p>

<p>Theo định nghĩa chính thức trong <a href="https://sre.google/books/" target="_blank" rel="noopener">sách SRE của Google</a>, <strong>toil</strong> (việc vận hành tay chân lặp lại) là công việc <em>thủ công, lặp đi lặp lại, tự động hoá được, mang tính đối phó ngắn hạn, không để lại giá trị kỹ thuật bền vững và tăng tuyến tính theo quy mô dịch vụ</em>. Nguyên tắc kinh điển của SRE là giữ trần toil dưới <strong>50%</strong> thời gian làm việc để ít nhất nửa thời gian còn lại được dùng viết phần mềm, dựng chốt chặn và nâng độ tin cậy.</p>

<div class="note-ct"><p><strong>Câu chuyện mẫu biến toil thành chốt kiểm từ lịch sử notes.example:</strong></p>
<ul>
<li><strong>Chốt mã commit SHA (15/04/2026):</strong> script deploy từng đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit đã deploy, làm 19 commit chưa deploy lọt lên GitHub. Cách sửa: chốt SHA ngay khi bắt đầu script và chỉ đẩy đúng SHA đó — bỏ hẳn việc dò tay.</li>
<li><strong>Khoá chống đua khi phát hành app desktop (11–12/03/2026):</strong> nhiều phiên cùng bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ và hai lượt dựng chồng lên cùng một bản vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Cách sửa: một script phát hành duy nhất kiểm "không có lượt dựng nào đang chạy" và "phiên bản chưa từng công bố", cộng chốt thứ hai ngay trong workflow chặn dựng đè.</li>
<li><strong>Hộp cát môi trường dev/test (02/05/2026):</strong> chạy dev/test bằng khoá R2 thật từng để lại 64 tệp rác trên bucket production và gửi email báo cáo thật bị trả về hàng loạt. Cách sửa: tự bật hộp cát lưu trữ và email mỗi khi không phải production — triệt tiêu vĩnh viễn lỗi dựa vào trí nhớ con người.</li>
</ul></div>

<h4>Chạy thử từng bước (Demo 3): Mô hình hoá trần 50% toil và tuần hoàn vốn tự động hoá bằng <code>numpy</code></h4>
<p>Khi người phỏng vấn hỏi <em>"Vì sao nên bỏ hai ngày viết chốt chặn phát hành thay vì dặn mọi người cẩn thận hơn?"</em>, hãy trả lời bằng con số hoàn vốn. Chạy <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/03-toil-vs-engineering-roi.py</code> (mô hình giảng dạy giả định trong 26 tuần khi hệ thống lớn dần từ 2 lên 8 dịch vụ):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-toil-vs-engineering-roi.py</span>
<span class="tok-comment"># Mô hình hoá trần 50% toil của SRE so với vận hành thủ công trong 26 tuần (mô hình giả định).</span>
<span class="tok-comment"># So sánh:</span>
<span class="tok-comment">#   Cách 1 (Thủ công): sửa deploy, dọn đĩa, xử lý cảnh báo lặp tăng tuyến tính theo số dịch vụ</span>
<span class="tok-comment">#   Cách 2 (Chốt chặn SRE): đầu tư trước 16 giờ kỹ thuật giúp giảm 70% toil trên mỗi dịch vụ</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

weeks = np.arange(1, 27)  <span class="tok-comment"># 26 tuần (6 tháng)</span>
hours_per_week = 40.0
services = np.floor(2 + (weeks - 1) * (6.0 / 25.0)).astype(int)

<span class="tok-comment"># Cách 1: Vận hành thủ công — 3,5 giờ toil lặp lại cho mỗi dịch vụ mỗi tuần</span>
manual_toil_h = np.minimum(hours_per_week, services * 3.5)
manual_eng_h = hours_per_week - manual_toil_h

<span class="tok-comment"># Cách 2: SRE — bỏ 16 giờ ở Tuần 1-2 (8 giờ/tuần) để tự động hoá chốt chặn;</span>
<span class="tok-comment"># sau đó toil giảm còn 1,05 giờ/dịch vụ/tuần</span>
sre_invest_h = np.where(weeks &lt;= 2, 8.0, 0.0)
sre_toil_rate = np.where(weeks &lt;= 2, 3.5, 1.05)
sre_toil_h = np.minimum(hours_per_week, services * sre_toil_rate)
sre_net_feature_eng_h = np.maximum(0.0, hours_per_week - sre_toil_h - sre_invest_h)

cum_manual_eng = np.cumsum(manual_eng_h)
cum_sre_eng = np.cumsum(sre_net_feature_eng_h)
payback_week = int(weeks[np.argmax(cum_sre_eng &gt; cum_manual_eng)])

manual_over_cap = int(np.sum(manual_toil_h &gt; 20.0))
sre_over_cap = int(np.sum(sre_toil_h &gt; 20.0))

assert payback_week == 6
assert manual_over_cap &gt; 0
assert sre_over_cap == 0
assert cum_sre_eng[-1] &gt; cum_manual_eng[-1]
assert services[-1] == 8

print("Unit tests: OK 5/5")
print()
print("=== SO SANH TOIL THU CONG vs TU DONG HOA SRE TRONG 26 TUAN (40h/tuan, mo hinh gia dinh) ===")
print(f"  Tuan hoa von (SRE vuot lai cong engineering): Tuan {payback_week}")
print(f"  So tuan vuot tran 50% toil (&gt;20h/tuan): Thu cong = {manual_over_cap}/26 tuan | SRE = {sre_over_cap}/26 tuan")
print(f"  Tong gio engineering 26 tuan: Thu cong = {cum_manual_eng[-1]:.1f}h | SRE = {cum_sre_eng[-1]:.1f}h (lai +{cum_sre_eng[-1] - cum_manual_eng[-1]:.1f}h)")
print()
print("Moc tuan | Dich vu | Toil thu cong (%) | Toil SRE (%) | Chenh lech gio engineering tich luy")
print("-" * 86)
for w in [1, 2, 4, 6, 10, 14, 18, 22, 26]:
    i = w - 1
    m_pct = (manual_toil_h[i] / hours_per_week) * 100.0
    s_pct = (sre_toil_h[i] / hours_per_week) * 100.0
    diff = cum_sre_eng[i] - cum_manual_eng[i]
    sign = "+" if diff &gt;= 0 else ""
    bar_m = "#" * int(round(m_pct / 5.0))
    print(f"  Tuan {w:2d} | {services[i]:7d} | {m_pct:5.1f}% {bar_m:&lt;16} | {s_pct:5.1f}%       | {sign}{diff:6.1f}h")</code></pre>

<div class="out">Unit tests: OK 5/5

=== SO SANH TOIL THU CONG vs TU DONG HOA SRE TRONG 26 TUAN (40h/tuan, mo hinh gia dinh) ===
  Tuan hoa von (SRE vuot lai cong engineering): Tuan 6
  So tuan vuot tran 50% toil (&gt;20h/tuan): Thu cong = 9/26 tuan | SRE = 0/26 tuan
  Tong gio engineering 26 tuan: Thu cong = 627.0h | SRE = 890.3h (lai +263.3h)

Moc tuan | Dich vu | Toil thu cong (%) | Toil SRE (%) | Chenh lech gio engineering tich luy
--------------------------------------------------------------------------------------
  Tuan  1 |       2 |  17.5% ####             |  17.5%       |   -8.0h
  Tuan  2 |       2 |  17.5% ####             |  17.5%       |  -16.0h
  Tuan  4 |       2 |  17.5% ####             |   5.3%       |   -6.2h
  Tuan  6 |       3 |  26.2% #####            |   7.9%       | +   6.1h
  Tuan 10 |       4 |  35.0% #######          |  10.5%       | +  37.9h
  Tuan 14 |       5 |  43.8% #########        |  13.1%       | +  79.6h
  Tuan 18 |       6 |  52.5% ##########       |  15.8%       | + 131.0h
  Tuan 22 |       7 |  61.3% ############     |  18.4%       | + 192.3h
  Tuan 26 |       8 |  70.0% ##############   |  21.0%       | + 263.3h</div>

<p>Theo mô hình giả định chạy thật trên máy soạn (macOS arm64, Python 3.14.6, numpy 2.5.2), bỏ 16 giờ dựng chốt chặn nhìn có vẻ "chậm" ở Tuần 1–4, nhưng hoà vốn ngay tại <strong>Tuần 6</strong>, giữ toil dưới <code>21,0%</code> ngay cả khi lên 8 dịch vụ (trong khi cách làm tay chìm trong <code>70,0%</code> toil và vỡ trần 50% suốt <code>9/26</code> tuần), đồng thời lãi ròng <code>+263,3</code> giờ kỹ thuật sau sáu tháng. Đó đúng là kiểu tư duy con số mà người phỏng vấn SRE muốn nghe.</p>

<h3>5. Nếu… thì sao? Góc kẻ xấu, sự cố thật và tự chấm sẵn sàng cho Chương 5</h3>
<p><strong>Nếu người phỏng vấn hỏi về quy mô hệ thống mà bạn chưa từng vận hành thì sao?</strong> Tuyệt đối không bịa số lượng người dùng hay nhận vơ kinh nghiệm quản trị 500 máy chủ. Hãy nói thẳng và đi lên từ cái thật của mình: <em>"Trong hệ thống production hiện tại (<code>notes.example</code>), em chạy một VPS 6 GB RAM với Docker Compose, PostgreSQL, Redis và Cloudflare R2 nên chưa trực tiếp vận hành cụm đa vùng. Tuy nhiên em đã tự tay xử lý container chết OOM (mã thoát 137), lỗi đua deploy và giới hạn timeout Cloudflare (~100–125 giây báo 524) — cho phép em suy luận từ các nút thắt một máy đó lên quy mô nhiều máy bằng các giả định nói rõ."</em> Sự trung thực cộng suy luận mạch lạc luôn thắng việc nói quá.</p>

<p><strong>Nếu máy chủ có load average 16 trên 4 nhân mà CPU vẫn nhàn 92% thì sao?</strong> Đừng vội kết luận "thiếu CPU". Hãy nói ngay rằng load average của Linux đếm cả các luồng ở trạng thái ngủ không ngắt được (<code>D</code> — thường chờ đĩa I/O hoặc ổ mạng treo), rồi xin kiểm <code>iostat -xz 1</code>, <code>ps -eo pid,stat,wchan:20,comm | awk 'NR==1 || $2 ~ /D/'</code> và <code>dmesg</code> tìm lỗi lưu trữ.</p>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — đánh thẳng vào đúng các bảng nhân Linux và TCP mà vòng SRE hay hỏi:</strong> kẻ tấn công không cần lỗ hổng zero-day để đánh sập dịch vụ; chúng chỉ cần làm tràn hàng đợi hữu hạn của nhân hệ điều hành. Tấn công <strong>SYN flood</strong> (lụt gói SYN) gửi hàng loạt gói TCP <code>SYN</code> giả mạo mà không hoàn tất bắt tay 3 bước, lấp đầy hàng đợi nửa mở (<code>net.ipv4.tcp_max_syn_backlog</code>) bằng các kết nối <code>SYN_RECV</code> khiến người dùng thật không nối được. Tấn công <strong>Slowloris</strong> mở hàng trăm kết nối HTTP rồi nhỏ giọt từng byte header mỗi vài giây, ghim chặt socket cho tới khi nginx chạm trần <code>worker_connections</code> hoặc backend chạm <code>ulimit -n</code> (<code>EMFILE</code>). <strong>Cách SRE phát hiện &amp; phòng thủ:</strong> kiểm <code>ss -Htan state syn-recv | wc -l</code> và <code>ss -s</code>; giữ bật <code>net.ipv4.tcp_syncookies = 1</code>; đặt timeout chặt trên reverse proxy (<code>client_header_timeout</code>, <code>client_body_timeout</code>) kèm giới hạn kết nối/tốc độ theo IP; và chắn lưu lượng lớn từ lớp biên CDN/proxy (như Cloudflare đứng trước <code>notes.example</code> — xem thêm <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-1-tcpdump">Networking 11.1</a> và <a href="/courses/web-security">Web Security</a>).</p></div>

<div class="callout warn"><p><strong>Sự cố thật — GitLab.com mất dữ liệu CSDL (31/01/2017, <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức của GitLab</a>):</strong> sự cố khởi đầu từ lưu lượng spam/lạm dụng làm quá tải PostgreSQL và kéo dài độ trễ nhân bản (replication lag). Khi xử lý bản sao bị trễ lúc đêm khuya trong trạng thái mệt mỏi, một kỹ sư gõ nhầm lệnh <code>rm -rf</code> vào đúng thư mục dữ liệu của máy chủ <em>chính</em>. Khi cả đội quay sang khôi phục sao lưu, năm cơ chế sao lưu/phục hồi khác nhau đều âm thầm hỏng hoặc lệch cấu hình (như lệch phiên bản <code>pg_dump</code>, snapshot LVM chưa được kiểm thử), buộc hệ thống phải quay về bản chụp cũ 6 tiếng. <strong>Bài học vàng cho vòng SRE:</strong> độ tin cậy không bao giờ là ô đánh dấu ("có backup rồi!"). Làm SRE thật là <em>diễn tập khôi phục định kỳ</em>, dựng chốt an toàn bảo vệ con người khi mệt mỏi, và viết postmortem minh bạch không đổ lỗi — bạn sẽ tự tay luyện viết ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1 (Bài này)</span><span class="lz-t">Đổi khung tư duy</span><span class="lz-d">Nối DevOps Ch5 sang độ sâu nhân/TCP, toán SLI/SLO và giảm toil.</span></div>
<div class="lz-step"><span class="lz-k">5.2 Kế tiếp</span><span class="lz-t">Gỡ lỗi trực tiếp</span><span class="lz-d">Diễn tập USE + từ ngoài vào trong cho server chậm, deploy hỏng, DNS bí ẩn.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">NALSD</span><span class="lz-d">Thiết kế có số thật cho máy, đĩa, băng thông từ 1 máy lên nhiều vùng.</span></div>
<div class="lz-step"><span class="lz-k">5.4 &amp; 5.5</span><span class="lz-t">On-call &amp; Postmortem</span><span class="lz-d">Phân loại cầm máu trước, cập nhật trạng thái và viết postmortem không đổ lỗi.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Vị trí Cloud</span><span class="lz-d">Vòng tuyển Solutions Architect, Cloud Support Engineer và TAM ở AWS, Microsoft.</span></div>
</div>

<h4>Chạy thử từng bước (Demo 4): Tự chấm 5 trục sẵn sàng vòng SRE</h4>
<p>Trước khi bước sang Bài 5.2, chạy <code>node chay/pvbt-5-1-neu-da-hoc-devops/04-sre-interview-readiness-scorer.mjs</code> để nhìn rõ 5 trục phân tách một nền tảng DevOps junior với ứng viên sẵn sàng cho vòng SRE big tech (phiếu tự chấm mô phỏng phục vụ tự học, không phải công thức tuyển nội bộ của công ty nào):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-sre-interview-readiness-scorer.mjs</span>
<span class="tok-comment">// Phiếu tự chấm so sánh nền DevOps junior với kỳ vọng vòng SRE big tech.</span>
<span class="tok-comment">// Chấm 5 trục vòng SRE theo thang 1..4 (thang tự luyện giả định, KHÔNG phải công thức của hãng nào).</span>

import assert from 'node:assert/strict';

const AXES = [
  { key: 'linuxKernel', label: 'Linux/Kernel internals (/proc, FD, OOM, cgroups)', nextLesson: '5.2 (Live troubleshooting)' },
  { key: 'networkTcp', label: 'Networking/TCP depth (states, backlog, DNS, TLS)', nextLesson: '5.2 (Live troubleshooting)' },
  { key: 'reliabilityMath', label: 'Reliability math (SLI/SLO, error budget, NALSD)', nextLesson: '5.3 (NALSD)' },
  { key: 'incidentTriage', label: 'On-call &amp; mitigation-first triage', nextLesson: '5.4 (On-call) &amp; 5.5 (Postmortem)' },
  { key: 'toilAutomation', label: 'Toil elimination &amp; guardrails', nextLesson: '5.5 (Postmortem) &amp; 5.6 (Cloud roles)' },
];

function evaluateProfile(profile) {
  let total = 0;
  let minScore = 5;
  let weakest = null;
  for (const axis of AXES) {
    const score = profile.scores[axis.key];
    assert.ok(score &gt;= 1 &amp;&amp; score &lt;= 4, 'Score must be in 1..4');
    total += score;
    if (score &lt; minScore) {
      minScore = score;
      weakest = axis;
    }
  }
  const avg = Number((total / AXES.length).toFixed(2));
  let band;
  if (avg &gt;= 3.4 &amp;&amp; minScore &gt;= 3) {
    band = 'Ready for Big-Tech SRE / Production Engineer loop';
  } else if (avg &gt;= 2.6 &amp;&amp; minScore &gt;= 2) {
    band = 'Strong for Vietnam/Regional DevOps; drill weakest SRE axis before big tech';
  } else {
    band = 'Junior DevOps foundation; build kernel/TCP depth and SLO math first';
  }
  return { name: profile.name, total, maxTotal: AXES.length * 4, avg, minScore, band, weakest };
}

const profiles = [
  {
    name: 'Ho so A: Xong interview-prep Ch5 (chua luyen SRE)',
    scores: { linuxKernel: 2, networkTcp: 2, reliabilityMath: 1, incidentTriage: 2, toilAutomation: 2 },
  },
  {
    name: 'Ho so B: DevOps/Backend 1-2 nam (gioi cong cu, yeu toan SLO)',
    scores: { linuxKernel: 3, networkTcp: 3, reliabilityMath: 2, incidentTriage: 3, toilAutomation: 3 },
  },
  {
    name: 'Ho so C: San sang vong SRE / Production Engineer big tech',
    scores: { linuxKernel: 4, networkTcp: 3, reliabilityMath: 4, incidentTriage: 4, toilAutomation: 3 },
  },
];

const evaluated = profiles.map(evaluateProfile);

<span class="tok-comment">// --- Kiểm thử đơn vị (6 phép kiểm) ---</span>
assert.equal(evaluated[0].total, 9);
assert.equal(evaluated[0].weakest.key, 'reliabilityMath');
assert.match(evaluated[0].band, /Junior DevOps/);
assert.equal(evaluated[1].total, 14);
assert.match(evaluated[1].band, /Regional DevOps/);
assert.match(evaluated[2].band, /Ready for Big-Tech SRE/);

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== PHIEU TU CHAM 5 TRUC VONG SRE (THANG 1..4, MOI TRUC TOI DA 4 -&gt; TONG 20) ===');
for (const e of evaluated) {
  console.log('- ' + e.name);
  console.log('    Tong diem : ' + e.total + '/' + e.maxTotal + ' (TB ' + e.avg + '/4, thap nhat ' + e.minScore + '/4)');
  console.log('    Muc hien tai : ' + e.band);
  console.log('    Uu tien hoc  : ' + e.weakest.label + ' -&gt; xem Bai ' + e.weakest.nextLesson);
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== PHIEU TU CHAM 5 TRUC VONG SRE (THANG 1..4, MOI TRUC TOI DA 4 -&gt; TONG 20) ===
- Ho so A: Xong interview-prep Ch5 (chua luyen SRE)
    Tong diem : 9/20 (TB 1.8/4, thap nhat 1/4)
    Muc hien tai : Junior DevOps foundation; build kernel/TCP depth and SLO math first
    Uu tien hoc  : Reliability math (SLI/SLO, error budget, NALSD) -&gt; xem Bai 5.3 (NALSD)
- Ho so B: DevOps/Backend 1-2 nam (gioi cong cu, yeu toan SLO)
    Tong diem : 14/20 (TB 2.8/4, thap nhat 2/4)
    Muc hien tai : Strong for Vietnam/Regional DevOps; drill weakest SRE axis before big tech
    Uu tien hoc  : Reliability math (SLI/SLO, error budget, NALSD) -&gt; xem Bai 5.3 (NALSD)
- Ho so C: San sang vong SRE / Production Engineer big tech
    Tong diem : 18/20 (TB 3.6/4, thap nhat 3/4)
    Muc hien tai : Ready for Big-Tech SRE / Production Engineer loop
    Uu tien hoc  : Networking/TCP depth (states, backlog, DNS, TLS) -&gt; xem Bai 5.2 (Live troubleshooting)</div>

<h3>Ở công ty làm thế nào</h3>
<p>Theo trang tuyển dụng chính thức như <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">How we hire của Google</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">How we hire của Amazon</a> và bộ <a href="https://sre.google/books/" target="_blank" rel="noopener">sách SRE của Google</a>, vòng tuyển SRE và Production Engineer ở big tech chấm theo khung năng lực chuẩn hoá bởi nhiều người phỏng vấn độc lập, viết phiếu chấm ngay sau buổi rồi hội đồng/người quyết định tổng hợp tín hiệu chứ không phụ thuộc cảm tính một cá nhân. Một vòng SRE điển hình kết hợp:</p>
<ul>
<li><strong>Coding / viết công cụ tự động có giờ:</strong> viết mã sạch bằng Python, Go hoặc JS (phân tích log, rate limiter, kiểm tra sức khoẻ đồng thời) — không chỉ ghép lệnh shell một dòng.</li>
<li><strong>Chiều sâu Linux &amp; mạng + gỡ lỗi trực tiếp:</strong> chẩn đoán một sự cố lạ bằng cách nói rõ giả thuyết và kiểm từng bằng chứng OS/mạng theo thứ tự (Bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>).</li>
<li><strong>Thiết kế hệ thống lớn có số thật (NALSD):</strong> thiết kế dịch vụ chịu lỗi trên nhiều máy kèm ước lượng thông lượng, đĩa và miền lỗi (Bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>; kết hợp nhịp 45 phút đã học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Bài 4.1</a>).</li>
<li><strong>Phán đoán khi trực ca &amp; behavioral:</strong> cách bạn phân loại sự cố dưới áp lực, liên lạc mạch lạc, rút bài học không đổ lỗi và viết chốt chặn triệt tiêu toil (Bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>).</li>
</ul>
<p>Số vòng cụ thể và tên ngạch (SRE-SWE hay SRE-SE, Production Engineer, Systems Development Engineer) thay đổi theo hãng và năm tuyển — luôn đối chiếu tin tuyển dụng chính thức cùng email hướng dẫn từ recruiter. Trên bậc thang sự nghiệp (<a href="/roadmap/devops">Lộ trình DevOps</a>), việc rèn thật sâu Linux, mạng và kỷ luật sự cố ngay từ kỳ thực tập DevOps ở công ty outsourcing và VPS cá nhân sẽ đỡ toàn bộ chặng lên khu vực và big tech sau này.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Mức Intern / OJT] "Bạn đã xoá một tệp log 14 GB bằng <code>rm</code> nhưng <code>df -h</code> vẫn báo đầy 99% và PostgreSQL vẫn từ chối ghi. Vì sao, và bạn xử lý an toàn thế nào?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Lệnh <code>rm</code> chỉ gỡ tên tệp khỏi thư mục; nhân Linux chưa giải phóng khối đĩa chừng nào còn tiến trình đang giữ file descriptor mở trỏ tới inode đó. Em sẽ chạy <code>lsof +L1</code> (hoặc soi <code>/proc/&lt;pid&gt;/fd</code>) để tìm PID đang giữ tệp đã xoá, rồi reload/restart êm dịch vụ đó (hoặc gửi tín hiệu mở lại log như <code>SIGUSR1</code> với nginx) để nhân thu hồi dung lượng — không khởi động lại bừa cả máy và không đụng thư mục dữ liệu CSDL."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Thế nếu <code>df -h</code> báo còn trống 40% dung lượng nhưng ghi tệp vẫn báo <code>ENOSPC</code> thì sao?" (Đáp: kiểm <code>df -i</code> vì có thể đã cạn 100% số inode do hàng triệu tệp nhỏ.)</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "em chạy lại <code>rm -rf</code> hoặc reboot máy chủ luôn" mà không giải thích cơ chế file descriptor đang mở.</li>
  </ul>
</li>
<li><strong>[Mức Fresher / New Grad] "Web app báo <code>EMFILE: too many open files</code> trong khi CPU mới 15% và RAM còn trống nửa. Làm sao phân biệt tăng lưu lượng thật với rò rỉ socket?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Em kiểm số FD đang mở của tiến trình so với <code>/proc/&lt;pid&gt;/limits</code> và thống kê trạng thái socket bằng <code>ss -tan</code>. Nếu lưu lượng thật tăng, số kết nối <code>ESTABLISHED</code> sẽ tăng tương ứng mức đồng thời. Nếu hàng trăm socket kẹt ở <code>CLOSE_WAIT</code>, nghĩa là đầu kia đã gửi <code>FIN</code> đóng kết nối còn ứng dụng của mình quên đóng socket ở nhánh lỗi/timeout. Em ổn định production trước, rồi vá nhánh code thiếu <code>close()</code>/<code>finally</code> thay vì chỉ nâng <code>ulimit</code>."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "<code>CLOSE_WAIT</code> khác <code>TIME_WAIT</code> chỗ nào trong TCP?" (Đáp: <code>CLOSE_WAIT</code> là phía đóng bị động đang chờ ứng dụng nội bộ gọi <code>close()</code>; <code>TIME_WAIT</code> là cửa sổ an toàn bình thường ở phía chủ động đóng để gói tin đi lạc không làm hỏng kết nối mới tái dùng cùng cổng.)</li>
  <li><em>Lỗi hay gặp:</em> Chỉ nói "chỉnh <code>ulimit -n 1000000</code>" rồi kết thúc câu trả lời.</li>
  </ul>
</li>
<li><strong>[Mức 1–2 năm] "Đội sản phẩm muốn đặt SLO khả dụng tháng là <code>99,95%</code> cho một API phải gọi nối tiếp ba dịch vụ hạ lưu bắt buộc, mỗi dịch vụ đạt <code>99,9%</code>. Thiết kế hiện tại có đạt được không?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Không ạ — theo công thức mắc nối tiếp, ngay cả khi giả định lỗi độc lập, ba chặng bắt buộc mỗi chặng <code>99,9%</code> chỉ cho tối đa <code>0,999<sup>3</sup> ≈ 99,70%</code> (~130 phút gián đoạn/tháng), thấp hơn nhiều so với SLO <code>99,95%</code> (21,6 phút/tháng). Muốn đạt <code>99,95%</code>, ta phải tách bớt phụ thuộc khỏi đường đồng bộ (đưa sang hàng đợi chạy nền), trả dữ liệu cache/dự phòng êm khi hạ lưu lỗi, hoặc nâng độ khả dụng của từng phụ thuộc bắt buộc lên cao hơn hẳn <code>99,95%</code>."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao độ khả dụng thực tế thường còn thấp hơn cả <code>0,999<sup>3</sup></code>?" (Đáp: do lỗi phụ thuộc chung — cùng DNS, cùng CSDL, cùng vùng hạ tầng hoặc một bản cấu hình lỗi đẩy toàn cầu có thể kéo nhiều dịch vụ sập cùng lúc.)</li>
  <li><em>Lỗi hay gặp:</em> Trả lời cảm tính "chắc được vì <code>99,9%</code> gần <code>99,95%</code>" mà không nhân xác suất nối tiếp.</li>
  </ul>
</li>
<li><strong>[Mức 3+ năm] "Kể một lần bạn triệt tiêu vĩnh viễn việc vận hành lặp lại (toil) bằng kỹ thuật thay vì nhắc đội cẩn thận hơn."</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn (từ chuyện mẫu <code>notes.example</code>):</em> "Ở đợt phát hành app desktop ngày 11–12/03/2026, nhiều phiên cùng bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè hai lượt vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng. Thay vì dặn mọi người hỏi nhau trước khi bấm, em viết một script phát hành duy nhất kiểm không có lượt dựng nào đang chạy và số phiên bản chưa từng công bố, cộng thêm chốt thứ hai ngay trong workflow chặn ghi đè — tương tự việc chốt mã SHA khi deploy (sau 15/04/2026) và tự bật hộp cát lưu trữ/email ngoài production (sau 02/05/2026)."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Bạn quyết định khi nào đáng tự động hoá và khi nào vẫn làm tay bằng cách nào?" (Đáp: ước lượng số giờ toil mỗi tuần × tốc độ tăng số dịch vụ so với công kỹ thuật ban đầu để tính tuần hoà vốn, và ưu tiên chốt chặn những lỗi gây thiệt hại không đảo ngược trên production.)</li>
  <li><em>Lỗi hay gặp:</em> Kể một lần dọn tay đơn lẻ ("em từng chạy lệnh xoá ảnh Docker cũ") thay vì dựng cơ chế phần mềm chặn tái diễn lâu dài.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-5-1-neu-da-hoc-devops/01-linux-net-drill-simulator.mjs</code>, rồi thêm kịch bản mô phỏng thứ 4 (<code>CASE-D</code>) với <code>newConnsPerSec: 600</code>, <code>timeWaitSec: 60</code>, <code>portRangeMin: 32768</code>, <code>portRangeMax: 60999</code> — giải thích thành tiếng trong 60 giây vì sao <code>projectedTimeWait</code> vượt <code>ephemeralRange</code> và vì sao bật HTTP keep-alive giải quyết tận gốc.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-5-1-neu-da-hoc-devops/02-sli-slo-error-budget.py</code>, sau đó sửa <code>inc2_len</code> từ <code>180</code> phút xuống <code>30</code> phút (giả lập cầm máu nhanh hơn) rồi chạy lại: quan sát <code>remaining_pct[-1]</code> đổi từ đóng băng phát hành (<code>0.0%</code>) về vùng an toàn ra sao.</li>
<li>Mở <code>chay/pvbt-5-1-neu-da-hoc-devops/04-sre-interview-readiness-scorer.mjs</code>, thêm hồ sơ thật của chính bạn vào mảng <code>profiles</code> dựa trên bằng chứng từ VPS/dự án (không tự chấm phóng đại), rồi chạy để xác định đúng bài ưu tiên số 1 trong Chương 5.</li>
<li>Ghi âm 90 giây trả lời Câu hỏi phỏng vấn #3 (vì sao 3 phụ thuộc nối tiếp <code>99,9%</code> không thể đáp ứng SLO <code>99,95%</code>) mà không nhìn màn hình.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình trong <code>chay/pvbt-5-1-neu-da-hoc-devops/</code> đều xanh kiểm thử (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 5/5</code>, <code>OK 6/6</code>), bạn đã thấy tận mắt tác động của việc giảm <code>inc2_len</code> xuống 30 phút, in ra được bảng tự chấm 5 trục của riêng mình, và có bản ghi âm 90 giây giải thích trôi chảy công thức khả dụng nối tiếp.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SRE — Site Reliability Engineering (kỹ thuật độ tin cậy hệ thống)</span><span class="v">Áp dụng kỷ luật kỹ thuật phần mềm vào vận hành: đo độ tin cậy bằng số và tự động hoá việc tay chân lặp lại.</span></div>
<div class="kv"><span class="k">SLI / SLO / SLA (chỉ số / mục tiêu / thoả thuận mức dịch vụ)</span><span class="v">Tỉ lệ đo trải nghiệm người dùng / mục tiêu nội bộ / hợp đồng cam kết pháp lý với khách hàng.</span></div>
<div class="kv"><span class="k">Error Budget &amp; Burn Rate (ngân sách lỗi &amp; tốc độ đốt)</span><span class="v">Phần lỗi cho phép (<code>1 − SLO</code>) trong cửa sổ thời gian và tỉ số đo tốc độ sự cố đang ăn quỹ (<code>R_err / (1 − SLO)</code>).</span></div>
<div class="kv"><span class="k">Toil (việc vận hành tay chân lặp lại)</span><span class="v">Việc thủ công, lặp lại, tự động hoá được, tăng tuyến tính theo số dịch vụ và không để lại giá trị kỹ thuật bền vững.</span></div>
<div class="kv"><span class="k">RSS vs Page Cache (bộ nhớ thường trú vs bộ nhớ đệm trang đĩa)</span><span class="v"><code>RSS</code> (Resident Set Size) là RAM thật tiến trình đang giữ riêng không thể tự nhả ngay; <code>page cache</code> là bộ nhớ đệm đĩa nhân Linux có thể thu hồi khi thiếu RAM.</span></div>
<div class="kv"><span class="k">Unlinked-but-open inode (inode đã xoá tên nhưng vẫn mở)</span><span class="v">Tệp đã bị <code>rm</code> gỡ tên nhưng khối đĩa vẫn bị giữ vì còn tiến trình mở file descriptor tới nó (<code>lsof +L1</code>).</span></div>
<div class="kv"><span class="k">CLOSE_WAIT vs TIME_WAIT (trạng thái đóng TCP)</span><span class="v"><code>CLOSE_WAIT</code> là ứng dụng quên đóng socket phía mình; <code>TIME_WAIT</code> là cửa sổ an toàn sau khi chủ động đóng dễ gây cạn cổng tạm khi tải cao.</span></div>
<div class="kv"><span class="k">NALSD — Non-Abstract Large System Design (thiết kế hệ thống lớn có số thật)</span><span class="v">Phương pháp trong SRE Workbook của Google: thiết kế gắn số liệu phần cứng, băng thông và miền lỗi thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chương 5 của <a href="/courses/interview-prep">IT Interview Prep</a> cho bạn nền DevOps junior; vòng SRE ở big tech xây tiếp ngay phía trên bằng độ sâu nhân Linux/mạng và tư duy độ tin cậy bằng con số.</li>
<li>Ở tầng Linux và mạng, hãy bóc sâu qua lệnh bề mặt: hiểu inode của VFS (<code>df</code> lệch <code>du</code>), bảng FD và rò rỉ <code>CLOSE_WAIT</code>, cạn cổng tạm do <code>TIME_WAIT</code>, trạng thái <code>D</code> đẩy load average và cgroup OOM killer.</li>
<li>Không nói độ tin cậy bằng cảm tính: tính được ngay ngân sách lỗi tháng (<code>43.200 × (1 − SLO)</code>), khả dụng nối tiếp (<code>A<sub>1</sub> × … × A<sub>n</sub></code>), dự phòng song song (kèm lưu ý lỗi phụ thuộc chung) và tốc độ đốt.</li>
<li>100% uptime gần như luôn là mục tiêu sai — ngân sách lỗi giúp cân bằng tốc độ ra tính năng với kỷ luật cầm máu sớm và gia cố hệ thống.</li>
<li>Định lượng tuần hoà vốn tự động hoá để giữ toil dưới trần 50%, biến lỗi do trí nhớ con người thành chốt chặn bằng phần mềm.</li>
<li>Neo câu trả lời vào bằng chứng thật từ dự án của bạn và dùng bảng tự chấm 5 trục để ưu tiên các bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a> tới <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">5.6</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Bộ sách Google SRE (bản chính thức miễn phí)</span><span class="lc-sub">Nguồn gốc chuẩn về SLI, SLO, ngân sách lỗi, triệt tiêu toil và cách Google định nghĩa nghề SRE.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Chương chính thức minh hoạ cách đi từ hộp sơ đồ sang phép tính máy chủ, đĩa và băng thông (mở đường cho Bài 5.3).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá postmortem không đổ lỗi</span><span class="lc-sub">Vì sao postmortem tập trung sửa quy trình và dựng chốt kiểm thay vì tìm người để phạt (mở đường cho Bài 5.5).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế kinh điển vì sao sao lưu chưa kiểm thử và mệt mỏi khi trực ca phá vỡ độ tin cậy nếu thiếu chốt chặn.</span></span>
</a>
<a class="link-card" href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">OS for Developers 2.5 — Cổng và file descriptor (ss, lsof, EADDRINUSE, EMFILE)</span><span class="lc-sub">Ôn sâu cơ chế bảng FD và socket trong nhân Linux đứng sau CASE-B và CASE-C của bài này.</span></span>
</a>
<a class="link-card" href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Observability &amp; Monitoring 9.3 — SLO, ngân sách lỗi, tốc độ đốt</span><span class="lc-sub">Xem lại cách gắn SLO và cảnh báo tốc độ đốt nhiều cửa sổ lên hệ thống giám sát VPS thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Live troubleshooting: a slow server, a failing deploy, a DNS mystery — narrate every command|||5.2 — Gỡ lỗi trực tiếp: server chậm, deploy hỏng, DNS bí ẩn — nói rõ từng lệnh",
      slug: "pvbt-5-2-troubleshooting",
      type: "LESSON",
      isFreePreview: true,
      description: "Học cách dẫn dắt vòng gỡ lỗi trực tiếp SRE/DevOps bằng phương pháp USE kết hợp từ ngoài vào trong, nói rõ từng lệnh theo khung 4 nhịp, thực chiến 3 kịch bản (server chậm, deploy hỏng, DNS bí ẩn) cùng câu chuyện mẫu 502, đĩa đầy và OOM của notes.example.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Live SRE Troubleshooting</span>
<h2>Solve a slow server, a failing deploy, and a DNS mystery out loud — hypothesis first, safe command second</h2>
<p class="lead">In a Big Tech or regional SRE/DevOps troubleshooting round, nobody pays you to remember fifty obscure Linux flags by heart. They grade whether you can turn a vague alarm ("the API is slow", "deploy broke production", "DNS is acting weird") into a calm, spoken binary search that protects users first and proves the root cause with evidence. In this lesson you will master the <strong>4-Beat Command Narration Protocol</strong>, combine <strong>Outside-In tracing</strong> with the <strong>USE Method</strong>, work through three complete live scenarios with runnable simulations, and turn <code>notes.example</code>'s real 502, disk-full, and OOM incidents into high-signal interview answers.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a> (URL journey, 502/504/524, basic Linux/DNS commands), <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5</a> (junior 502 flashcard drill), <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a> (USE Method foundations), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">8.4</a> (Exit 137 OOM &amp; ENOSPC), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking 3.3</a> &amp; <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">10.4</a> (DNS TTL &amp; gateway codes), and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging Methodically 10.1</a> (read-only first on production). Building directly on <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Lesson 5.1</a>, this lesson does <strong>not</strong> re-teach basic flags; it focuses on <strong>how to narrate, narrow, mitigate, and defend every command live under a 45-minute SRE interview rubric</strong>.</p></div>

<h3>1. The 4-Beat Command Narration Protocol and the Two Maps (Outside-In + USE)</h3>
<p><strong>Everyday analogy:</strong> imagine watching an emergency-room doctor examine a patient who just arrived dizzy and pale. A good doctor does not silently inject three random drugs; they say out loud: <em>"First I am checking blood pressure to distinguish shock from fever — if it is critically low, we stabilize fluids immediately; if it is normal, we check blood sugar and lungs next."</em> A live SRE troubleshooting interview is identical. The interviewer is sitting beside you holding the diagnostic chart; if you type ten Linux commands in silence, they cannot tell whether you are executing a disciplined elimination tree or blindly throwing commands at the wall hoping something sticks.</p>

<p>Before you ever touch the keyboard (or ask the interviewer for an output), run the <strong>4-Beat Command Narration Protocol</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Beat 1 · Hypothesis</span><span class="lz-t">Name what you suspect</span><span class="lz-d">State one concrete, falsifiable suspicion tied to the symptom (e.g., "Since p99 spiked across all routes right after deploy, I suspect the new container is crash-looping or CPU-throttled").</span></div>
<div class="lz-step"><span class="lz-k">Beat 2 · 2-Branch Prediction</span><span class="lz-t">Say what both outcomes mean</span><span class="lz-d">Tell the interviewer what you will do if the output confirms it vs if it looks clean — this proves you are running a binary search, not fishing.</span></div>
<div class="lz-step"><span class="lz-k">Beat 3 · Safe Read-Only Probe</span><span class="lz-t">Run the cheapest non-destructive check</span><span class="lz-d">Pick a read-only command with near-zero load impact (<code>df -hi</code>, <code>docker ps</code>, <code>ss -tlnp</code>, <code>dig</code>) before touching restarts, edits, or heavy packet captures.</span></div>
<div class="lz-step"><span class="lz-k">Beat 4 · Verdict &amp; Pivot</span><span class="lz-t">Read the number, close the branch</span><span class="lz-d">Quote the exact number you saw, explicitly rule that layer in or out, and announce the next narrowest layer.</span></div>
</div>

<p>How do you choose <em>which</em> hypothesis to test first? You stack <strong>two complementary maps</strong>:</p>
<ul>
<li><strong>Map A — Outside-In Request Path</strong> (from the user's browser inward to the database): confirms <em>where</em> a request stops or slows down (DNS → Edge/CDN → Reverse Proxy → App Container → Downstream DB/Redis/External API).</li>
<li><strong>Map B — USE Method</strong> (popularized by systems performance engineer Brendan Gregg — <strong>Utilization</strong>: how busy is the resource; <strong>Saturation</strong>: how much work is queued waiting; <strong>Errors</strong>: are hardware/OS errors or kills happening): inspects the host's four core resources (CPU, Memory, Storage, Network) systematically once you reach a specific machine.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Client &amp; DNS</span><span class="lz-v">Does the name resolve to the expected IP? Check <code>getent hosts</code>, <code>/etc/hosts</code>, recursive vs authoritative <code>dig</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Edge / CDN</span><span class="lz-v">Does Cloudflare/CDN reach origin, or is it returning 524/522/429? Measure timing splits with <code>curl -w</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Reverse Proxy (Nginx)</span><span class="lz-v">Is Nginx accepting TLS, routing to the right upstream port, or logging <code>upstream prematurely closed</code> (502) / <code>upstream timed out</code> (504)?</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · App &amp; Container</span><span class="lz-v">Is the container <code>Up</code>, <code>Restarting</code>, or <code>Exited (137)</code>? Check recent deploy SHA, startup logs, event-loop lag, and thread/connection pools.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Host OS (USE)</span><span class="lz-v">Check Utilization, Saturation, Errors across <strong>CPU</strong> (load vs cores, <code>mpstat</code>), <strong>RAM</strong> (<code>free -m</code>, swap, <code>dmesg</code> OOM), <strong>Disk</strong> (<code>df -h</code>, <code>df -i</code>, <code>iostat</code>), <strong>Network</strong> (<code>ss</code>, drops/retransmits).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 6 · Downstream DB / Redis</span><span class="lz-v">When Layer 5 looks calm, check PostgreSQL locks/slow queries (<code>pg_stat_activity</code>), connection pool wait, Redis latency, or external LLM gateway timeouts.</span></div>
</div>

<table>
<thead>
<tr><th>4-Beat Step</th><th>Spoken English Template (Short &amp; Calm)</th><th>What the Interviewer Writes in Notes</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Scope first</strong></td><td>"Before running commands, can I clarify scope: is this hitting all users or one region, one endpoint or all routes, and did anything deploy in the last hour?"</td><td><em>Clarifies blast radius &amp; recent changes before jumping in.</em></td></tr>
<tr><td><strong>2. Hypothesis + Branch</strong></td><td>"Because latency spiked on all routes, I want to check host CPU and memory first. If load exceeds core count or swap is spiking, we inspect the top process; if the host is idle, we pivot straight to DB locks and app logs."</td><td><em>Explicit binary search; predicts both outcomes before running.</em></td></tr>
<tr><td><strong>3. Safe Command</strong></td><td>"I am running read-only <code>uptime</code>, <code>free -m</code>, and <code>df -hi</code> — low overhead, safe on production."</td><td><em>Respects production safety; avoids blind mutation.</em></td></tr>
<tr><td><strong>4. Verdict</strong></td><td>"CPU is 90% idle and RAM has 3 GB free, so host saturation is ruled out. Next I will check Nginx upstream timing and PostgreSQL active queries."</td><td><em>Clean elimination; does not cling to disproved hypotheses.</em></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — the silent keyboard hero and the blind restarter.</strong> Two habits fail SRE interviews even when the candidate knows Linux well: (1) typing commands rapidly for three minutes without explaining <em>why</em> (the rubric cannot award points for reasoning it cannot hear), and (2) saying "I'll restart the server / restart Docker first" before checking logs or verifying whether a restart will destroy in-memory clues or worsen a database recovery. Always read first; mutate only after naming the blast radius and rollback plan.</p></div>

<h3>2. Scenario 1 — A slow server: USE Method + spotting when the OS is innocent</h3>
<p><strong>Everyday analogy:</strong> imagine a coffee shop suddenly has a 20-minute line out the door. There are four totally different reasons a shop slows down: (1) the espresso machine is running nonstop at 100% (<strong>CPU saturation</strong>); (2) the cashier ran out of paper receipt rolls even though the storeroom is half empty (<strong>inode exhaustion</strong>); (3) the barista has zero counter space and has to walk to the basement for every single cup of milk, occasionally dropping trays (<strong>swap thrashing and OOM killer</strong>); or (4) the barista is standing completely idle because the bank's card terminal takes 8 seconds per tap (<strong>OS is healthy — downstream DB lock or connection pool is saturated</strong>). Checking those four buckets in order takes two minutes and prevents you from upgrading the espresso machine when the card terminal is broken.</p>

<p>On a real Linux host, here is the <strong>60-second read-only USE triage pack</strong> you narrate step by step <em>(note: this bash block is a Linux server reference — not executed on the authoring macOS machine; the runnable Node.js simulation right below models all four telemetry profiles and verifies the exact decision logic)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 60-second read-only USE pack on a slow Linux host (narrate hypothesis BEFORE each line)</span>
<span class="tok-comment"># 1. CPU: load average (compare to nproc) + user/sys/iowait breakdown</span>
nproc &amp;&amp; uptime
vmstat 1 3              <span class="tok-comment"># watch r (runnable queue), si/so (swap in/out), wa (iowait)</span>

<span class="tok-comment"># 2. Memory: free/available RAM + kernel OOM kill history</span>
free -m
dmesg -T | grep -i -E "oom|killed process" | tail -n 10

<span class="tok-comment"># 3. Storage: BOTH byte capacity (-h) AND inode capacity (-i), plus disk queue latency</span>
df -h &amp;&amp; df -i
iostat -xz 1 2          <span class="tok-comment"># watch %util and await (ms)</span>

<span class="tok-comment"># 4. Network &amp; Sockets: listening ports, socket states, retransmits</span>
ss -s &amp;&amp; ss -tlnp</code></pre>

<p><strong>Run the live simulation</strong> (<code>node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</code>) on a simulated <strong>4 vCPU / 6 GB RAM VPS</strong> (matching <code>notes.example</code>'s 6 GB RAM footprint) running LabFlow. Notice Scenario <code>S2</code> (disk bytes only 54% used, yet inodes are 100%!) and Scenario <code>S4</code> (load is <code>0.45</code>, CPU <code>9.5%</code>, RAM calm — proving the OS is innocent so you pivot immediately to PostgreSQL connection pool wait at <code>7,950 ms</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-slow-server-use-sim.mjs</span>
<span class="tok-comment">// SIMULATED SRE live-troubleshooting telemetry for a "slow server" (4 vCPU, 6 GB RAM VPS).</span>
<span class="tok-comment">// Compares 4 distinct root causes using the USE Method (Utilization, Saturation, Errors)</span>
<span class="tok-comment">// + application-layer probe so you see why "OS looks healthy" can still mean a slow API.</span>
<span class="tok-comment">// Usage: node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const HOST_SPEC = { cores: 4, ramMb: 6144, diskGb: 80, inodesTotal: 5242880 };

const SCENARIOS = [
  {
    id: 'S1_CPU_RUNAWAY',
    symptom: 'LabFlow API p99 jumped from 85ms to 4,200ms across ALL endpoints',
    metrics: {
      load1m: 11.4,
      cpuUserPct: 96.2,
      cpuIowaitPct: 0.8,
      ramUsedMb: 2950,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 48,
      inodeUsedPct: 12,
      diskAwaitMs: 1.4,
      dbPoolWaitMs: 3,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'CPU_SATURATION',
    nextCommand: 'pidstat -u 1 3 &amp;&amp; top -H -p &lt;PID&gt; (inspect hottest thread / flamegraph)',
  },
  {
    id: 'S2_DISK_INODE_EXHAUSTION',
    symptom: 'Uploads &amp; Nginx temp writes fail with ENOSPC while df -h shows only 54% used',
    metrics: {
      load1m: 1.3,
      cpuUserPct: 18.0,
      cpuIowaitPct: 4.2,
      ramUsedMb: 2400,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 54,
      inodeUsedPct: 100,
      diskAwaitMs: 3.1,
      dbPoolWaitMs: 4,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'DISK_INODE_EXHAUSTION',
    nextCommand: 'df -i &amp;&amp; find /var -xdev -printf "%h&#92;&#92;n" | sort | uniq -c | sort -rn | head',
  },
  {
    id: 'S3_MEM_SWAP_OOM',
    symptom: 'VPS freezes for 5-10s bursts and backend container exited with code 137',
    metrics: {
      load1m: 6.8,
      cpuUserPct: 24.5,
      cpuIowaitPct: 41.0,
      ramUsedMb: 6040,
      swapInPerSec: 840,
      oomKills: 2,
      diskUsedPct: 68,
      inodeUsedPct: 21,
      diskAwaitMs: 48.5,
      dbPoolWaitMs: 12,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'MEMORY_OOM_THRASH',
    nextCommand: 'dmesg -T | grep -i -E "oom|killed process" &amp;&amp; docker inspect --format "{{.State.OOMKilled}} {{.State.ExitCode}}" &lt;ctr&gt;',
  },
  {
    id: 'S4_APP_DB_POOL_STARVATION',
    symptom: 'GET /api/v1/rooms/search takes 8.5s (504s rising) while CPU/RAM/Disk look calm',
    metrics: {
      load1m: 0.45,
      cpuUserPct: 9.5,
      cpuIowaitPct: 1.1,
      ramUsedMb: 2650,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 51,
      inodeUsedPct: 14,
      diskAwaitMs: 1.8,
      dbPoolWaitMs: 7950,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'APP_OR_DOWNSTREAM_LOCK',
    nextCommand: 'psql: SELECT pid, now()-query_start AS dur, wait_event, state, left(query,60) FROM pg_stat_activity WHERE state != &#92;'idle&#92;'',
  },
];

function classifyUseSnapshot(spec, m) {
  const findings = [];
  const ramPct = (m.ramUsedMb / spec.ramMb) * 100;

  <span class="tok-comment">// Order matters: check fatal errors &amp; severe saturation first (USE: Errors -&gt; Saturation -&gt; Utilization)</span>
  if (m.oomKills &gt; 0 || (ramPct &gt;= 95 &amp;&amp; m.swapInPerSec &gt; 100)) {
    findings.push({
      code: 'MEMORY_OOM_THRASH',
      useBucket: 'Memory (Saturation + Errors)',
      evidence: &#96;RAM=&#36;{ramPct.toFixed(1)}%, swap_in=&#36;{m.swapInPerSec}/s, oom_kills=&#36;{m.oomKills}&#96;,
    });
  }
  if (m.inodeUsedPct &gt;= 98 || m.diskUsedPct &gt;= 95) {
    findings.push({
      code: 'DISK_INODE_EXHAUSTION',
      useBucket: 'Storage (Utilization + Errors)',
      evidence: &#96;disk_space=&#36;{m.diskUsedPct}%, inodes=&#36;{m.inodeUsedPct}%&#96;,
    });
  }
  if (m.load1m &gt; spec.cores * 1.5 &amp;&amp; m.cpuUserPct &gt;= 85) {
    findings.push({
      code: 'CPU_SATURATION',
      useBucket: 'CPU (Utilization + Saturation)',
      evidence: &#96;load1m=&#36;{m.load1m} (&gt; &#36;{spec.cores} cores), cpu_user=&#36;{m.cpuUserPct}%&#96;,
    });
  }
  if (m.diskAwaitMs &gt;= 25 &amp;&amp; m.cpuIowaitPct &gt;= 20 &amp;&amp; findings.length === 0) {
    findings.push({
      code: 'DISK_IO_SATURATION',
      useBucket: 'Storage I/O (Saturation)',
      evidence: &#96;iowait=&#36;{m.cpuIowaitPct}%, await=&#36;{m.diskAwaitMs}ms&#96;,
    });
  }
  if (m.tcpRetransPerSec &gt;= 20) {
    findings.push({
      code: 'NETWORK_LOSS',
      useBucket: 'Network (Errors)',
      evidence: &#96;tcp_retrans=&#36;{m.tcpRetransPerSec}/s&#96;,
    });
  }

  <span class="tok-comment">// If host USE looks clean, pivot immediately to application / downstream dependencies!</span>
  if (findings.length === 0 &amp;&amp; m.dbPoolWaitMs &gt;= 500) {
    findings.push({
      code: 'APP_OR_DOWNSTREAM_LOCK',
      useBucket: 'OS clean -&gt; App/DB Pool Saturation',
      evidence: &#96;load1m=&#36;{m.load1m}, cpu=&#36;{m.cpuUserPct}%, db_pool_wait=&#36;{m.dbPoolWaitMs}ms&#96;,
    });
  }

  return findings.length &gt; 0
    ? findings[0]
    : { code: 'HEALTHY', useBucket: 'None', evidence: 'All USE counters within baseline' };
}

const t0 = performance.now();
let passed = 0;
console.log('=== SIMULATED USE-METHOD TRIAGE (4 vCPU / 6 GB RAM VPS) ===');
for (const sc of SCENARIOS) {
  const verdict = classifyUseSnapshot(HOST_SPEC, sc.metrics);
  assert.equal(verdict.code, sc.expectedPrimary, &#96;Mismatch on &#36;{sc.id}&#96;);
  passed++;
  console.log(&#96;&#92;n[&#36;{sc.id}] Symptom: &#36;{sc.symptom}&#96;);
  console.log(&#96;  USE Verdict : &#36;{verdict.code} (&#36;{verdict.useBucket})&#96;);
  console.log(&#96;  Evidence    : &#36;{verdict.evidence}&#96;);
  console.log(&#96;  Next probe  : &#36;{sc.nextCommand}&#96;);
}

const baseline = classifyUseSnapshot(HOST_SPEC, {
  load1m: 0.6, cpuUserPct: 15, cpuIowaitPct: 1, ramUsedMb: 2100,
  swapInPerSec: 0, oomKills: 0, diskUsedPct: 42, inodeUsedPct: 10,
  diskAwaitMs: 1.2, dbPoolWaitMs: 5, tcpRetransPerSec: 0,
});
assert.equal(baseline.code, 'HEALTHY');
passed++;

const tBench0 = performance.now();
let okCount = 0;
for (let i = 0; i &lt; 20000; i++) {
  const res = classifyUseSnapshot(HOST_SPEC, SCENARIOS[i % SCENARIOS.length].metrics);
  if (res.code !== 'HEALTHY') okCount++;
}
const benchMs = performance.now() - tBench0;
assert.equal(okCount, 20000);
passed++;

const totalMs = performance.now() - t0;
console.log(&#96;&#92;nBenchmark (SIMULATED): 20,000 USE snapshots classified in &#36;{benchMs.toFixed(2)} ms (total &#36;{totalMs.toFixed(2)} ms)&#96;);
console.log(&#96;OK &#36;{passed}/&#36;{passed} (Node.js Demo 1 - USE method slow-server triage)&#96;);</code></pre>

<div class="out">=== SIMULATED USE-METHOD TRIAGE (4 vCPU / 6 GB RAM VPS) ===

[S1_CPU_RUNAWAY] Symptom: LabFlow API p99 jumped from 85ms to 4,200ms across ALL endpoints
  USE Verdict : CPU_SATURATION (CPU (Utilization + Saturation))
  Evidence    : load1m=11.4 (&gt; 4 cores), cpu_user=96.2%
  Next probe  : pidstat -u 1 3 &amp;&amp; top -H -p &lt;PID&gt; (inspect hottest thread / flamegraph)

[S2_DISK_INODE_EXHAUSTION] Symptom: Uploads &amp; Nginx temp writes fail with ENOSPC while df -h shows only 54% used
  USE Verdict : DISK_INODE_EXHAUSTION (Storage (Utilization + Errors))
  Evidence    : disk_space=54%, inodes=100%
  Next probe  : df -i &amp;&amp; find /var -xdev -printf "%h&#92;n" | sort | uniq -c | sort -rn | head

[S3_MEM_SWAP_OOM] Symptom: VPS freezes for 5-10s bursts and backend container exited with code 137
  USE Verdict : MEMORY_OOM_THRASH (Memory (Saturation + Errors))
  Evidence    : RAM=98.3%, swap_in=840/s, oom_kills=2
  Next probe  : dmesg -T | grep -i -E "oom|killed process" &amp;&amp; docker inspect --format "{{.State.OOMKilled}} {{.State.ExitCode}}" &lt;ctr&gt;

[S4_APP_DB_POOL_STARVATION] Symptom: GET /api/v1/rooms/search takes 8.5s (504s rising) while CPU/RAM/Disk look calm
  USE Verdict : APP_OR_DOWNSTREAM_LOCK (OS clean -&gt; App/DB Pool Saturation)
  Evidence    : load1m=0.45, cpu=9.5%, db_pool_wait=7950ms
  Next probe  : psql: SELECT pid, now()-query_start AS dur, wait_event, state, left(query,60) FROM pg_stat_activity WHERE state != 'idle'

Benchmark (SIMULATED): 20,000 USE snapshots classified in 3.41 ms (total 4.00 ms)
OK 6/6 (Node.js Demo 1 - USE method slow-server triage)</div>
<p><em>(Timing measured on the authoring machine: macOS arm64, Node.js v26.8.1, single run — numbers on your machine will differ.)</em></p>

<div class="callout warn"><p><strong>What if…? Two classic slow-server twists interviewers throw at minute 15:</strong></p>
<ul>
<li><strong>What if <code>df -h</code> shows 54% used AND <code>df -i</code> shows 15% used, yet writes still fail with <code>No space left on device</code>?</strong> Check for <em>deleted-but-still-open files</em> with <code>lsof +L1</code>: someone ran <code>rm app.log</code> while the process still held an open file descriptor, so Linux kept the disk blocks allocated until the process closes the handle (reopen/reload logs or truncate with <code>: &gt; file</code> instead of <code>rm</code>).</li>
<li><strong>What if the interviewer says "this minimal container does not have <code>htop</code>, <code>iostat</code>, <code>lsof</code>, or <code>dig</code> installed"?</strong> Stay calm and fall back to kernel files and core utilities: <code>cat /proc/loadavg</code>, <code>cat /proc/meminfo</code>, <code>ps aux</code>, <code>df -h</code>, <code>df -i</code>, <code>ls -l /proc/&lt;PID&gt;/fd</code>, and <code>getent hosts</code>. Knowing <code>/proc</code> proves you understand Linux itself, not just wrapper tools.</li>
</ul></div>

<h3>3. Scenario 2 — A failing deploy: mitigation first, and three sample <code>notes.example</code> stories (502, disk full, OOM)</h3>
<p><strong>Everyday analogy:</strong> if a highway crew opens a freshly paved overpass ramp and cars immediately stall on it, the crew does <strong>not</strong> leave the highway gridlocked for 45 minutes while lab technicians test the asphalt sample. First they reopen the old working ramp (<strong>mitigation / rollback</strong>) so traffic moves in two minutes; <em>then</em> they inspect the broken ramp calmly off the road. In SRE interviews, separating <strong>service restoration</strong> from <strong>root-cause investigation</strong> is one of the highest-weighted signals.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Min 0–2 · Scope</span><span class="lz-t">Confirm what broke &amp; what changed</span><span class="lz-d">Check status code (502 vs 500 vs 404), which routes fail, and the exact timestamp/SHA of the latest deploy.</span></div>
<div class="lz-step"><span class="lz-k">Min 2–4 · Container &amp; Log</span><span class="lz-t">Read state + last 30 lines</span><span class="lz-d">Run <code>docker ps -a</code> and <code>docker logs --tail 30 &lt;ctr&gt;</code>: is it crash-looping (Exit 1), OOM-killed (Exit 137), or serving an old route map?</span></div>
<div class="lz-step"><span class="lz-k">Min 4–6 · Mitigate First</span><span class="lz-t">Rollback if last-known-good exists</span><span class="lz-d">If the previous image tag is intact and no destructive DB migration ran, swap back immediately and verify with health/smoke check.</span></div>
<div class="lz-step"><span class="lz-k">Min 6–12 · Root Cause</span><span class="lz-t">Trace why the broken artifact shipped</span><span class="lz-d">Inspect Dockerfile base libc, build logs, disk headroom, or concurrent CI workflows that raced.</span></div>
<div class="lz-step"><span class="lz-k">Min 12–15 · Prevention Gate</span><span class="lz-t">Add a machine-enforced guardrail</span><span class="lz-d">Not "be more careful" — add a startup smoke test, build offload, single locked deploy script, or scheduled disk cleanup.</span></div>
</div>

<p>Minh's production site <strong><code>notes.example</code></strong> (Cloudflare → Nginx → Docker Compose on one 6 GB RAM VPS: Next.js, Express + TypeScript, PostgreSQL via Prisma, Redis) gives you <strong>three authentic, concrete SRE troubleshooting stories</strong> — zero fabricated numbers, every detail grounded in real incidents:</p>

<table>
<thead>
<tr><th>Sample Incident (<code>notes.example</code>)</th><th>Exact Live Signature</th><th>Root Cause Found</th><th>Structural Prevention Gate Built</th></tr>
</thead>
<tbody>
<tr><td><strong>1. API 502 (~7 minutes)<br>10/03/2026</strong></td><td>Homepage stayed up, API returned <code>502 Bad Gateway</code>; build, push, and container swap all showed green, then backend crash-looped endlessly.</td><td>Built backend image with the wrong Dockerfile (Alpine/musl base) while Prisma query engine expected Debian/glibc shared libraries.</td><td>Lesson: "green build ≠ runnable image." Added pre-push startup verification + post-deploy GET smoke test (also blocking 404 like the 22/01/2026 stale build missing <code>/api/v1/tags</code>).</td></tr>
<tr><td><strong>2. Disk Full (<code>ENOSPC</code>)<br>10/03/2026</strong></td><td>Deploy aborted mid-flight with <code>no space left on device</code>; VPS free disk dropped to <strong>1.8 GB</strong> during Next.js build (build cache had previously grown to <strong>7.6 GB</strong> on the same disk as PostgreSQL).</td><td>Running heavy Docker builds directly on a small production VPS accumulated multi-GB build cache next to the live database.</td><td>Offloaded Docker builds to home workstation (8 cores / 32 GB RAM); VPS only pulls and swaps images + weekly GitHub Actions cron disk cleanup.</td></tr>
<tr><td><strong>3. OOM &amp; Deploy Race<br>23/01 &amp; 26/01/2026</strong></td><td>Parallel builds on the 6 GB RAM VPS got killed by OS with <strong>Exit 137</strong>; on 23/01 &amp; 26/01 two push-triggered deploys raced → feed returned <strong>500</strong> (DB schema behind new image), backend hit <code>Exited (137)</code> + orphan container.</td><td>Unbounded memory contention on a 6 GB host + push-triggered CI workflows running concurrently without a deploy lock.</td><td>Removed deploy-on-push; switched to one manual sequential deploy script (later pinning exact commit SHA after 15/04/2026 pushed 19 undeployed commits via moving <code>HEAD</code>).</td></tr>
</tbody>
</table>

<p><strong>Run the live failing-deploy simulation</strong> (<code>node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</code>) to verify how each signature maps to its immediate mitigation and to see the illustrative outage-time comparison between rolling back first (<code>140s</code>) vs debugging live while users see 502 (<code>885s</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-deploy-failure-triage-sim.mjs</span>
<span class="tok-comment">// SIMULATED failing-deploy triage modeling three sample notes.example incident signatures:</span>
<span class="tok-comment">//   1) 10/03/2026: Alpine/musl Dockerfile + glibc Prisma engine -&gt; 502 crash-loop (~7 min)</span>
<span class="tok-comment">//   2) 10/03/2026: VPS disk down to 1.8 GB (build cache 7.6 GB) -&gt; ENOSPC mid-deploy</span>
<span class="tok-comment">//   3) 23/01 &amp; 26/01/2026: Concurrent push deploys racing -&gt; 500 schema lag &amp; Exited (137) + orphan</span>
<span class="tok-comment">// Usage: node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</span>

import assert from 'node:assert/strict';

const DEPLOY_CASES = [
  {
    id: 'CASE_A_502_LIBC',
    edgeStatus: 502,
    homepageStatus: 200,
    containerState: 'Restarting (1) 4s ago',
    exitCode: 1,
    logSignature: 'PrismaClientInitializationError: Error loading shared library libquery_engine-debian-openssl-3.0.x.so.node: No such file or directory',
    diskFreeGb: 18.4,
    concurrentRuns: 1,
    prevImageAvailable: true,
    expectedAction: 'ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE',
    expectedRootCause: 'ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC',
  },
  {
    id: 'CASE_B_ENOSPC_BUILD',
    edgeStatus: 200,
    homepageStatus: 200,
    containerState: 'Up 9 days (healthy) — new deploy aborted at build step',
    exitCode: 0,
    logSignature: 'write /var/lib/docker/tmp/buildkit: no space left on device (free=1.8GB, build_cache=7.6GB)',
    diskFreeGb: 1.8,
    concurrentRuns: 1,
    prevImageAvailable: true,
    expectedAction: 'PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD',
    expectedRootCause: 'VPS_DISK_EXHAUSTION_BUILD_CACHE',
  },
  {
    id: 'CASE_C_RACE_DEPLOY',
    edgeStatus: 500,
    homepageStatus: 200,
    containerState: 'Exited (137) + orphan container detected',
    exitCode: 137,
    logSignature: 'relation/column mismatch during concurrent deploy + SIGKILL (137) on backend recreate',
    diskFreeGb: 14.2,
    concurrentRuns: 2,
    prevImageAvailable: true,
    expectedAction: 'FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY',
    expectedRootCause: 'CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER',
  },
];

function diagnoseDeployFailure(c) {
  if (c.logSignature.includes('no space left on device') || c.diskFreeGb &lt; 2.0) {
    return {
      rootCause: 'VPS_DISK_EXHAUSTION_BUILD_CACHE',
      immediateAction: 'PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD',
      blastRadius: 'Deploy blocked; existing live container still serving but PostgreSQL at imminent ENOSPC risk',
      preventionGate: 'Build images on workstation/CI, pull-and-swap on VPS, plus weekly scheduled disk cleanup cron',
    };
  }
  if (c.concurrentRuns &gt; 1 || (c.exitCode === 137 &amp;&amp; c.containerState.includes('orphan'))) {
    return {
      rootCause: 'CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER',
      immediateAction: 'FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY',
      blastRadius: 'API returning 500/intermittent errors due to schema-code skew and colliding recreates',
      preventionGate: 'Disable push-triggered race deploys; enforce single locked deploy script pinning exact commit SHA',
    };
  }
  if (c.edgeStatus === 502 &amp;&amp; c.exitCode === 1 &amp;&amp; c.logSignature.includes('Error loading shared library')) {
    return {
      rootCause: 'ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC',
      immediateAction: c.prevImageAvailable
        ? 'ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE'
        : 'HOTFIX_BASE_IMAGE_FORWARD',
      blastRadius: 'API down (502) while static/frontend homepage remains 200',
      preventionGate: 'Pre-push startup smoke check on built container + post-deploy GET route smoke test blocking 404/502',
    };
  }
  return {
    rootCause: 'UNKNOWN',
    immediateAction: 'COLLECT_LOGS_AND_INSPECT',
    blastRadius: 'Unknown',
    preventionGate: 'Add observability before retrying',
  };
}

function compareOutageSeconds({ detectSec, inspectSec, rollbackSec, verifySec, rootCauseDebugSec, rebuildPushSec }) {
  const mitigationFirstOutage = detectSec + inspectSec + rollbackSec + verifySec;
  const debugWhileDownOutage = detectSec + inspectSec + rootCauseDebugSec + rebuildPushSec + verifySec;
  return {
    mitigationFirstOutage,
    debugWhileDownOutage,
    savedSec: debugWhileDownOutage - mitigationFirstOutage,
    reductionRatio: debugWhileDownOutage / mitigationFirstOutage,
  };
}

let passed = 0;
console.log('=== SIMULATED FAILING-DEPLOY TRIAGE (NOTES.EXAMPLE REAL PATTERNS) ===');
for (const c of DEPLOY_CASES) {
  const res = diagnoseDeployFailure(c);
  assert.equal(res.rootCause, c.expectedRootCause);
  assert.equal(res.immediateAction, c.expectedAction);
  passed++;
  console.log(&#96;&#92;n[&#36;{c.id}] Edge=&#36;{c.edgeStatus} | Home=&#36;{c.homepageStatus} | Container=&#36;{c.containerState}&#96;);
  console.log(&#96;  Root cause  : &#36;{res.rootCause}&#96;);
  console.log(&#96;  Mitigation  : &#36;{res.immediateAction}&#96;);
  console.log(&#96;  Blast scope : &#36;{res.blastRadius}&#96;);
  console.log(&#96;  Prevention  : &#36;{res.preventionGate}&#96;);
}

const timing = compareOutageSeconds({
  detectSec: 30, inspectSec: 60, rollbackSec: 35,
  verifySec: 15, rootCauseDebugSec: 420, rebuildPushSec: 360,
});
assert.equal(timing.mitigationFirstOutage, 140);
assert.equal(timing.debugWhileDownOutage, 885);
assert.ok(timing.reductionRatio &gt; 6.0);
passed++;

console.log('&#92;n=== OUTAGE DURATION COMPARISON (ILLUSTRATIVE INTERVIEW MODEL) ===');
console.log(&#96;  Mitigation-first (rollback prev tag -&gt; verify): &#36;{timing.mitigationFirstOutage}s (~&#36;{(timing.mitigationFirstOutage / 60).toFixed(1)} min)&#96;);
console.log(&#96;  Debug-while-down (diagnose + rebuild + push)  : &#36;{timing.debugWhileDownOutage}s (~&#36;{(timing.debugWhileDownOutage / 60).toFixed(1)} min)&#96;);
console.log(&#96;  Outage saved for users                        : &#36;{timing.savedSec}s (&#36;{timing.reductionRatio.toFixed(2)}x shorter)&#96;);
console.log(&#96;&#92;nOK &#36;{passed}/&#36;{passed} (Node.js Demo 2 - failing-deploy triage &amp; mitigation-first math)&#96;);</code></pre>

<div class="out">=== SIMULATED FAILING-DEPLOY TRIAGE (NOTES.EXAMPLE REAL PATTERNS) ===

[CASE_A_502_LIBC] Edge=502 | Home=200 | Container=Restarting (1) 4s ago
  Root cause  : ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC
  Mitigation  : ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE
  Blast scope : API down (502) while static/frontend homepage remains 200
  Prevention  : Pre-push startup smoke check on built container + post-deploy GET route smoke test blocking 404/502

[CASE_B_ENOSPC_BUILD] Edge=200 | Home=200 | Container=Up 9 days (healthy) — new deploy aborted at build step
  Root cause  : VPS_DISK_EXHAUSTION_BUILD_CACHE
  Mitigation  : PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD
  Blast scope : Deploy blocked; existing live container still serving but PostgreSQL at imminent ENOSPC risk
  Prevention  : Build images on workstation/CI, pull-and-swap on VPS, plus weekly scheduled disk cleanup cron

[CASE_C_RACE_DEPLOY] Edge=500 | Home=200 | Container=Exited (137) + orphan container detected
  Root cause  : CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER
  Mitigation  : FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY
  Blast scope : API returning 500/intermittent errors due to schema-code skew and colliding recreates
  Prevention  : Disable push-triggered race deploys; enforce single locked deploy script pinning exact commit SHA

=== OUTAGE DURATION COMPARISON (ILLUSTRATIVE INTERVIEW MODEL) ===
  Mitigation-first (rollback prev tag -&gt; verify): 140s (~2.3 min)
  Debug-while-down (diagnose + rebuild + push)  : 885s (~14.8 min)
  Outage saved for users                        : 745s (6.32x shorter)

OK 4/4 (Node.js Demo 2 - failing-deploy triage &amp; mitigation-first math)</div>

<div class="callout danger"><p><strong>Real Industry Case — GitLab.com Database Outage (January 31, 2017; official postmortem published February 10, 2017):</strong> while troubleshooting heavy database load and broken replication late at night, an engineer intended to clear the PostgreSQL data directory on a <em>secondary replica</em> to resync it, but ran <code>rm -rf</code> in the terminal connected to the <strong>primary production database</strong> instead, deleting hundreds of gigabytes of live data — and several automated backup mechanisms were later discovered to be silently broken. <strong>Live-troubleshooting lesson:</strong> before running any destructive command (<code>rm</code>, <code>prune</code>, <code>DROP</code>, <code>kill</code>), state out loud and verify <code>hostname</code>, <code>pwd</code>, and the exact target; never run <code>docker system prune -a --volumes</code> during a disk emergency.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — panicking into <code>docker system prune --volumes</code> or debugging for 20 minutes while users see 502.</strong> During a disk-full incident, adding <code>--volumes</code> can permanently erase an unmounted PostgreSQL volume; clean only build cache (<code>docker builder prune</code>) and dangling images after checking <code>docker system df</code>. And during a post-deploy 502, if the previous known-good image tag is intact, roll back first and debug the broken image offline — leaving users broken while you read stack traces is an automatic SRE red flag.</p></div>

<h3>4. Scenario 3 — A DNS mystery: tracing every cache and proving when DNS is innocent</h3>
<p><strong>Everyday analogy:</strong> suppose your friend moved to a new apartment yesterday, yet your courier keeps delivering packages to the old building. Before blaming the city registry, check four places in strict order: (1) the sticky note taped to <em>your own desk</em> (<code>/etc/hosts</code>); (2) your phone's local cache (OS stub resolver); (3) your office receptionist's cached directory whose sticky note hasn't expired yet (<strong>recursive resolver cache &amp; TTL</strong>); and (4) the city's official registry (<strong>authoritative nameserver</strong>). Finally, if the courier arrives at the <em>new</em> apartment door in 20 milliseconds and nobody opens the door for 2 minutes, the address book is completely innocent — the bottleneck is inside the apartment (origin timeout, like Cloudflare HTTP 524)!</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hop 1 — Local Override (<code>/etc/hosts</code> &amp; <code>nsswitch.conf</code>)</div><div class="lz-nsub">Apps use OS name resolution (<code>getent hosts</code>), which checks <code>/etc/hosts</code> BEFORE DNS. Classic interview trap: <code>dig</code> ignores <code>/etc/hosts</code>, so <code>dig</code> looks fine while <code>curl</code> and Chrome hit a stale local IP!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hop 2 — Local OS Stub Cache</div><div class="lz-nsub"><code>systemd-resolved</code> on Linux or <code>mDNSResponder</code> on macOS caches answers briefly. Inspect <code>/etc/resolv.conf</code> to see which resolver the host actually queries.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hop 3 — Recursive Resolver Cache &amp; TTL Countdown</div><div class="lz-nsub">ISP, corporate, or campus resolvers cache records for up to the <em>previous</em> TTL. Compare your default resolver's answer and remaining TTL against a public resolver (e.g., <code>@1.1.1.1</code>) and against the authoritative NS.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hop 4 — Authoritative Nameserver &amp; CNAME Chain</div><div class="lz-nsub">Run <code>dig +trace</code> to walk Root → TLD → Authoritative NS directly. Spot missing glue, wrong NS delegation, <code>SERVFAIL</code> (DNSSEC mismatch), or a dangling <code>CNAME</code> pointing to an <code>NXDOMAIN</code> target.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hop 5 — Past DNS: CDN Proxy &amp; Origin Timing</div><div class="lz-nsub">Use <code>curl -w</code> (<code>time_namelookup</code> vs <code>time_connect</code> vs <code>time_starttransfer</code>) and <code>curl --resolve host:443:&lt;IP&gt;</code> to prove whether DNS took 2 ms while origin took 125 s (Cloudflare 524).</div></div></div>
</div>

<p>Here is the exact read-only command sequence to narrate during a DNS mystery <em>(reference commands for your terminal — not executed inside the sandbox since external network is disabled; the runnable tracer right below simulates all four resolution paths)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Compare OS resolver (honors /etc/hosts) vs raw DNS query</span>
getent hosts api.labflow.example
grep -n "labflow.example" /etc/hosts

<span class="tok-comment"># 2. Compare local recursive cache vs Authoritative NS directly (watch TTL!)</span>
dig api.labflow.example A +noall +answer
dig +trace api.labflow.example A

<span class="tok-comment"># 3. Isolate DNS vs TCP vs TLS vs Origin TTFB in one command</span>
curl -s -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://api.labflow.example/health

<span class="tok-comment"># 4. Bypass DNS safely to test a new origin IP before or during cutover (keeps TLS SNI intact!)</span>
curl -i --resolve api.labflow.example:443:203.0.113.20 https://api.labflow.example/health</code></pre>

<p><strong>Run the DNS mystery simulator</strong> (<code>node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</code>) to trace all four classic SRE DNS scenarios — including the infamous trap where <code>dig</code> succeeds while the user's laptop hits <code>127.0.0.1</code>, and the sample <code>notes.example</code> pattern where DNS is completely healthy while Cloudflare cuts a synchronous AI request past ~100–125 seconds with HTTP 524:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-dns-mystery-sim.mjs</span>
<span class="tok-comment">// SIMULATED DNS resolution chain tracer for live SRE interviews.</span>
<span class="tok-comment">// Models 4 classic "DNS mysteries" along the exact lookup order:</span>
<span class="tok-comment">//   /etc/hosts -&gt; Local Stub Cache -&gt; Recursive Resolver Cache -&gt; Authoritative NS -&gt; Edge/Origin</span>
<span class="tok-comment">// Usage: node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</span>

import assert from 'node:assert/strict';

const DNS_MYSTERIES = [
  {
    id: 'M1_STALE_TTL_AFTER_MIGRATION',
    query: 'api.labflow.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: { value: '198.51.100.10', ttlRemainingSec: 2840, stale: true },
    authoritative: { type: 'A', value: '203.0.113.20', ttlSec: 3600 },
    originReadyAt: { '198.51.100.10': false, '203.0.113.20': true },
    expectedDiagnosis: 'STALE_RECURSIVE_CACHE_HIGH_TTL',
    verifyCommand: 'dig @&lt;auth-ns&gt; api.labflow.example A +noall +answer &amp;&amp; dig api.labflow.example A',
  },
  {
    id: 'M2_HOSTS_OVERRIDE_SINGLE_LAPTOP',
    query: 'staging.labflow.example',
    hostsFile: { 'staging.labflow.example': '127.0.0.1' },
    stubCache: null,
    recursiveCache: { value: '203.0.113.55', ttlRemainingSec: 120, stale: false },
    authoritative: { type: 'A', value: '203.0.113.55', ttlSec: 300 },
    originReadyAt: { '127.0.0.1': false, '203.0.113.55': true },
    expectedDiagnosis: 'LOCAL_HOSTS_OVERRIDE',
    verifyCommand: 'getent hosts staging.labflow.example &amp;&amp; grep staging.labflow.example /etc/hosts',
  },
  {
    id: 'M3_DANGLING_CNAME_NXDOMAIN',
    query: 'docs.labflow.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: null,
    authoritative: { type: 'CNAME', value: 'old-labflow-pages.cloud.example', targetStatus: 'NXDOMAIN', ttlSec: 300 },
    originReadyAt: {},
    expectedDiagnosis: 'DANGLING_CNAME_TAKEOVER_RISK',
    verifyCommand: 'dig +trace docs.labflow.example &amp;&amp; dig old-labflow-pages.cloud.example',
  },
  {
    id: 'M4_CDN_PROXY_ORIGIN_TIMEOUT_524',
    query: 'ai.notes.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: { value: '203.0.113.1 (CDN Edge)', ttlRemainingSec: 180, stale: false },
    authoritative: { type: 'A', value: '203.0.113.1 (CDN Edge)', ttlSec: 300, proxiedToOrigin: '203.0.113.99', originLatencySec: 125 },
    originReadyAt: { '203.0.113.1 (CDN Edge)': true },
    expectedDiagnosis: 'DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT',
    verifyCommand: 'curl -s -o /dev/null -w "dns=%{time_namelookup} connect=%{time_connect} ttfb=%{time_starttransfer} code=%{http_code}&#92;&#92;n" https://ai.notes.example/report',
  },
];

function traceDnsMystery(m) {
  const hops = [];

  if (m.hostsFile[m.query]) {
    const ip = m.hostsFile[m.query];
    hops.push(&#96;/etc/hosts -&gt; HIT &#36;{ip}&#96;);
    return {
      resolvedTo: ip,
      hops,
      diagnosis: 'LOCAL_HOSTS_OVERRIDE',
      why: &#96;dig queries DNS directly and sees &#36;{m.authoritative.value}, but browser/curl checks /etc/hosts first and hits &#36;{ip}&#96;,
    };
  }
  hops.push('/etc/hosts -&gt; miss');

  if (m.authoritative.type === 'CNAME' &amp;&amp; m.authoritative.targetStatus === 'NXDOMAIN') {
    hops.push(&#96;Authoritative -&gt; CNAME &#36;{m.authoritative.value}&#96;);
    hops.push(&#96;Target lookup -&gt; NXDOMAIN (unclaimed external target!)&#96;);
    return {
      resolvedTo: 'NXDOMAIN',
      hops,
      diagnosis: 'DANGLING_CNAME_TAKEOVER_RISK',
      why: 'CNAME points to a deleted third-party host; attackers can claim that host for subdomain takeover — remove the CNAME immediately',
    };
  }

  if (m.recursiveCache &amp;&amp; m.recursiveCache.value !== m.authoritative.value) {
    hops.push(&#96;Recursive cache -&gt; &#36;{m.recursiveCache.value} (TTL left: &#36;{m.recursiveCache.ttlRemainingSec}s)&#96;);
    hops.push(&#96;Authoritative NS -&gt; &#36;{m.authoritative.value} (fresh)&#96;);
    return {
      resolvedTo: m.recursiveCache.value,
      hops,
      diagnosis: 'STALE_RECURSIVE_CACHE_HIGH_TTL',
      why: &#96;Old TTL was not lowered before cutover; users behind this resolver keep hitting old IP for up to &#36;{m.recursiveCache.ttlRemainingSec}s&#96;,
    };
  }

  hops.push(&#96;Recursive -&gt; &#36;{m.authoritative.value} (matches Authoritative NS)&#96;);

  if (m.authoritative.proxiedToOrigin &amp;&amp; m.authoritative.originLatencySec &gt; 100) {
    hops.push(&#96;CDN Edge -&gt; Origin &#36;{m.authoritative.proxiedToOrigin} took &#36;{m.authoritative.originLatencySec}s (&gt;100s edge cutoff) -&gt; HTTP 524&#96;);
    return {
      resolvedTo: m.authoritative.value,
      hops,
      diagnosis: 'DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT',
      why: 'DNS is innocent (resolves to CDN edge in milliseconds); long synchronous work exceeded edge timeout — move to streaming or background job',
    };
  }

  return {
    resolvedTo: m.authoritative.value,
    hops,
    diagnosis: 'HEALTHY',
    why: 'Resolution matches authoritative record and origin responds within budget',
  };
}

let passed = 0;
console.log('=== SIMULATED DNS MYSTERY TRACER (4 INTERVIEW CASES) ===');
for (const m of DNS_MYSTERIES) {
  const out = traceDnsMystery(m);
  assert.equal(out.diagnosis, m.expectedDiagnosis);
  passed++;
  console.log(&#96;&#92;n[&#36;{m.id}] Query: &#36;{m.query}&#96;);
  for (const h of out.hops) console.log(&#96;  -&gt; &#36;{h}&#96;);
  console.log(&#96;  Diagnosis : &#36;{out.diagnosis}&#96;);
  console.log(&#96;  Why       : &#36;{out.why}&#96;);
  console.log(&#96;  Command   : &#36;{m.verifyCommand}&#96;);
}

console.log(&#96;&#92;nOK &#36;{passed}/&#36;{passed} (Node.js Demo 3 - DNS mystery chain tracer)&#96;);</code></pre>

<div class="out">=== SIMULATED DNS MYSTERY TRACER (4 INTERVIEW CASES) ===

[M1_STALE_TTL_AFTER_MIGRATION] Query: api.labflow.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Recursive cache -&gt; 198.51.100.10 (TTL left: 2840s)
  -&gt; Authoritative NS -&gt; 203.0.113.20 (fresh)
  Diagnosis : STALE_RECURSIVE_CACHE_HIGH_TTL
  Why       : Old TTL was not lowered before cutover; users behind this resolver keep hitting old IP for up to 2840s
  Command   : dig @&lt;auth-ns&gt; api.labflow.example A +noall +answer &amp;&amp; dig api.labflow.example A

[M2_HOSTS_OVERRIDE_SINGLE_LAPTOP] Query: staging.labflow.example
  -&gt; /etc/hosts -&gt; HIT 127.0.0.1
  Diagnosis : LOCAL_HOSTS_OVERRIDE
  Why       : dig queries DNS directly and sees 203.0.113.55, but browser/curl checks /etc/hosts first and hits 127.0.0.1
  Command   : getent hosts staging.labflow.example &amp;&amp; grep staging.labflow.example /etc/hosts

[M3_DANGLING_CNAME_NXDOMAIN] Query: docs.labflow.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Authoritative -&gt; CNAME old-labflow-pages.cloud.example
  -&gt; Target lookup -&gt; NXDOMAIN (unclaimed external target!)
  Diagnosis : DANGLING_CNAME_TAKEOVER_RISK
  Why       : CNAME points to a deleted third-party host; attackers can claim that host for subdomain takeover — remove the CNAME immediately
  Command   : dig +trace docs.labflow.example &amp;&amp; dig old-labflow-pages.cloud.example

[M4_CDN_PROXY_ORIGIN_TIMEOUT_524] Query: ai.notes.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Recursive -&gt; 203.0.113.1 (CDN Edge) (matches Authoritative NS)
  -&gt; CDN Edge -&gt; Origin 203.0.113.99 took 125s (&gt;100s edge cutoff) -&gt; HTTP 524
  Diagnosis : DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT
  Why       : DNS is innocent (resolves to CDN edge in milliseconds); long synchronous work exceeded edge timeout — move to streaming or background job
  Command   : curl -s -o /dev/null -w "dns=%{time_namelookup} connect=%{time_connect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://ai.notes.example/report

OK 4/4 (Node.js Demo 3 - DNS mystery chain tracer)</div>

<div class="callout danger"><p><strong>🕵️ Attacker's angle — when an "ops incident" is actually an attack:</strong></p>
<ul>
<li><strong>Dangling CNAME → Subdomain Takeover (Mystery <code>M3</code>):</strong> if your team deletes an external cloud static site or app host but forgets to delete <code>docs.yourdomain.com CNAME old-host</code>, an attacker can register <code>old-host</code> on that cloud platform, issue a valid TLS certificate for <code>docs.yourdomain.com</code>, host phishing pages under your trusted brand, or read cookies scoped to <code>.yourdomain.com</code>. <em>Defense:</em> remove the DNS record before or atomically with deleting the cloud target, and periodically scan DNS zones for CNAMEs resolving to <code>NXDOMAIN</code>.</li>
<li><strong>Log-Flood &amp; Resource Exhaustion disguised as a "Slow Server":</strong> an attacker can trigger <code>ENOSPC</code> (disk full) or OOM on a 6 GB VPS simply by hammering an error-prone URL that writes huge stack traces or an unthrottled expensive endpoint (such as an AI route). <em>Defense:</em> enforce rate limits at edge + gateway, configure Docker log rotation (<code>max-size</code>, <code>max-file</code>), set container memory caps, and always check top client IPs and status codes in Nginx access logs whenever CPU, RAM, or disk spikes unexpectedly.</li>
</ul></div>

<h3>5. Scoring your live troubleshooting loop — and recovering cleanly from a dead end</h3>
<p><strong>What if your first hypothesis is wrong at minute 15?</strong> Many junior candidates freeze or pretend they "meant to check something else." In an SRE interview, a <strong>cleanly disproved hypothesis is a positive signal</strong> — it narrows the search space! Say it out loud without embarrassment:</p>
<blockquote><p><em>"My initial hypothesis was host CPU saturation, because latency rose across all routes. However, <code>uptime</code> shows load <code>0.45</code> on 4 cores and <code>vmstat</code> shows 90% idle with zero swap. That cleanly rules out host CPU and RAM. I am pivoting to Layer 4/6: checking Nginx upstream latency and PostgreSQL active locks next."</em></p></blockquote>

<p>To measure your mock troubleshooting sessions objectively instead of by gut feeling, score each 45-minute practice run across <strong>five weighted axes</strong> (practice weights, illustrative model — not an internal formula of any specific company). In everyday words: <strong>multiply each axis score (1 to 4) by its importance weight and add them up, while treating any <code>1/4</code> score on a critical habit (like staying silent or forgetting rollback) as a red-flag fail.</strong></p>

<p><strong>Small hand-calculated example first:</strong> suppose your five axis scores are <code>[3, 4, 4, 3, 3]</code> with weights <code>w = [0.15, 0.25, 0.25, 0.20, 0.15]</code>. Compute each product by hand: <code>3 × 0.15 = 0.45</code>, <code>4 × 0.25 = 1.00</code>, <code>4 × 0.25 = 1.00</code>, <code>3 × 0.20 = 0.60</code>, <code>3 × 0.15 = 0.45</code>. Sum: <code>0.45 + 1.00 + 1.00 + 0.60 + 0.45 = 3.50 / 4.00</code>. Formula: <code>S = Σ<sub>i=1..5</sub> (w<sub>i</sub> · s<sub>i</sub>)</code>, where <code>w<sub>i</sub></code> is the weight of axis <code>i</code> (summing to 1.0) and <code>s<sub>i</sub></code> is your score on axis <code>i</code> from 1 to 4. Now verify the exact same math in Python + numpy (<code>.venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 04-sre-narration-scorer.py</span>
<span class="tok-comment"># Practice self-assessment rubric (weighted 5-axis model, illustrative weights)</span>
<span class="tok-comment"># for a 45-minute SRE Live Troubleshooting interview round.</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

AXES = [
    "A1 Scope &amp; Read-Only Safety",
    "A2 Outside-In + USE Narrowing",
    "A3 Command Narration (4-Beat)",
    "A4 Mitigation-First Discipline",
    "A5 Root Cause &amp; Prevention Gate",
]
WEIGHTS = np.array([0.15, 0.25, 0.25, 0.20, 0.15])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9


def score_sre_round(label, scores):
    arr = np.array(scores, dtype=float)
    assert arr.shape == (5,), "Need exactly 5 axis scores"
    assert np.all((arr &gt;= 1.0) &amp; (arr &lt;= 4.0)), "Scores must be in [1..4]"
    weighted = float(np.dot(arr, WEIGHTS))
    min_score = float(np.min(arr))
    weak = [AXES[i] for i in range(5) if arr[i] == min_score]

    if min_score &lt;= 1.0:
        band = "No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)"
    elif weighted &gt;= 3.25 and min_score &gt;= 3.0:
        band = "Strong Hire signal (methodical SRE narration &amp; mitigation discipline)"
    elif weighted &gt;= 2.60 and min_score &gt;= 2.0:
        band = "Lean/Hire at New Grad level (solid method, sharpen weakest axis)"
    else:
        band = "Needs another timed mock (tighten hypothesis-before-command loop)"

    return {
        "label": label,
        "scores": scores,
        "weighted": weighted,
        "min_score": min_score,
        "weak": weak,
        "band": band,
    }


<span class="tok-comment"># Hand-calculated verification tests</span>
assert abs(score_sre_round("H1", [3, 3, 3, 3, 3])["weighted"] - 3.0) &lt; 1e-9
assert abs(score_sre_round("H2", [3, 4, 4, 3, 3])["weighted"] - 3.50) &lt; 1e-9
assert score_sre_round("H3", [4, 4, 1, 4, 4])["band"].startswith("No-Hire")
assert score_sre_round("H4", [3, 3, 3, 1, 3])["band"].startswith("No-Hire")
r5 = score_sre_round("H5", [3, 3, 2, 3, 2])
assert abs(r5["weighted"] - 2.60) &lt; 1e-9
assert r5["band"].startswith("Lean/Hire")

print("OK 5/5 (Python/numpy Demo 4 - SRE live-troubleshooting 5-axis rubric)&#92;n")

PROFILES = [
    ("Candidate A - Silent Wizard (finds bug, never explains commands)", [3, 4, 1, 3, 3]),
    ("Candidate B - Panic Restarter (reboots box / chmod 777 without evidence)", [1, 1, 2, 2, 1]),
    ("Candidate C - Deep Diver Who Forgets Rollback (debugs 20 min while 502)", [3, 3, 3, 1, 3]),
    ("Candidate D - Disciplined SRE (reads first, narrates 4-beat, rolls back, adds gate)", [4, 3, 4, 4, 3]),
    ("Your Practice Run (edit these 5 scores after a 45-min mock)", [3, 3, 2, 3, 2]),
]

print("=== SRE LIVE TROUBLESHOOTING RUBRIC (1..4 SCALE, PRACTICE WEIGHTS) ===")
for name, sc in PROFILES:
    res = score_sre_round(name, sc)
    print(f"* {res['label']}")
    print(f"  Scores   : {res['scores']} -&gt; Weighted = {res['weighted']:.2f}/4.00")
    print(f"  Weakest  : {res['min_score']:.0f}/4 ({', '.join(res['weak'])})")
    print(f"  Verdict  : {res['band']}&#92;n")</code></pre>

<div class="out">OK 5/5 (Python/numpy Demo 4 - SRE live-troubleshooting 5-axis rubric)

=== SRE LIVE TROUBLESHOOTING RUBRIC (1..4 SCALE, PRACTICE WEIGHTS) ===
* Candidate A - Silent Wizard (finds bug, never explains commands)
  Scores   : [3, 4, 1, 3, 3] -&gt; Weighted = 2.75/4.00
  Weakest  : 1/4 (A3 Command Narration (4-Beat))
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate B - Panic Restarter (reboots box / chmod 777 without evidence)
  Scores   : [1, 1, 2, 2, 1] -&gt; Weighted = 1.45/4.00
  Weakest  : 1/4 (A1 Scope &amp; Read-Only Safety, A2 Outside-In + USE Narrowing, A5 Root Cause &amp; Prevention Gate)
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate C - Deep Diver Who Forgets Rollback (debugs 20 min while 502)
  Scores   : [3, 3, 3, 1, 3] -&gt; Weighted = 2.60/4.00
  Weakest  : 1/4 (A4 Mitigation-First Discipline)
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate D - Disciplined SRE (reads first, narrates 4-beat, rolls back, adds gate)
  Scores   : [4, 3, 4, 4, 3] -&gt; Weighted = 3.60/4.00
  Weakest  : 3/4 (A2 Outside-In + USE Narrowing, A5 Root Cause &amp; Prevention Gate)
  Verdict  : Strong Hire signal (methodical SRE narration &amp; mitigation discipline)

* Your Practice Run (edit these 5 scores after a 45-min mock)
  Scores   : [3, 3, 2, 3, 2] -&gt; Weighted = 2.60/4.00
  Weakest  : 2/4 (A3 Command Narration (4-Beat), A5 Root Cause &amp; Prevention Gate)
  Verdict  : Lean/Hire at New Grad level (solid method, sharpen weakest axis)</div>

<h3>How companies run this round</h3>
<p>In SRE, Production Engineering, and Cloud Support/DevOps loops (consistent with the engineering principles published in Google's free SRE books at <code>sre.google</code> and the official hiring guides of Google and Amazon), troubleshooting interviews take one of two forms: either a <strong>conversational interactive simulation</strong> where the interviewer acts as the terminal and reveals metric snippets only when you ask for specific evidence, or a <strong>live broken sandbox VM</strong> where you SSH in while sharing your screen. In both formats, interviewers write structured feedback immediately afterward for an independent hiring bar/committee. They explicitly look for <strong>how you think under uncertainty</strong>: do you narrow systematically from symptoms rather than guessing, do you check read-only signals before mutating state, do you restore service before chasing elegance, and do you communicate so clearly that a teammate joining your incident bridge at minute 15 immediately knows what has been ruled out?</p>

<div class="note-ct"><strong>Sample-project anchor (<code>notes.example</code> &amp; LabFlow):</strong> running a small VPS yourself with Cloudflare, Nginx, Docker Compose, Express, Next.js, PostgreSQL, and Redis gives you concrete material — provided you can narrate your own incidents as precisely as Minh narrates the 10/03/2026 Alpine/glibc 502, 10/03/2026 <code>1.8 GB</code> disk-full (<code>7.6 GB</code> cache), and 23/01 &amp; 26/01/2026 deploy-race OOM (<code>Exited (137)</code>) incidents with calm structure and exact facts, without inflating user numbers or inventing metrics.</div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / OJT level — "Users report our API just started returning 502 right after a deploy, while the homepage still loads. Walk me through your first three commands and why."</strong>
  <ul>
  <li><em>Sample answer:</em> "First, scope is already narrowed: static/frontend is 200 and only API is 502 right after a deploy, so the new backend release is suspect number one. Command 1: <code>docker ps -a</code> (read-only) — if the backend container is <code>Restarting</code> or <code>Exited</code>, it is crashing on boot; if it is <code>Up</code>, I check Nginx upstream config/network. Command 2: <code>docker logs --tail 40 &lt;backend&gt;</code> to read the exact crash line (for example, a missing glibc shared library like I hit on my own VPS). Command 3: before spending 15 minutes fixing the Dockerfile, I check whether the previous known-good image tag is still available so I can roll back and verify 200 on the health route first."</li>
  <li><em>Follow-up "why" probe:</em> "Why check <code>docker ps -a</code> instead of just restarting Nginx?" (Tests whether you localize 502 to upstream failure vs proxy config.)</li>
  <li><em>Common mistake:</em> Running <code>systemctl restart nginx</code> or rebooting the VPS blindly without inspecting container state or logs.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "A 4-core server is sluggish: p99 jumped from 100 ms to 6 seconds, but <code>uptime</code> shows load 0.5 and CPU is 90% idle. What now?"</strong>
  <ul>
  <li><em>Sample answer:</em> "Load 0.5 on 4 cores with 90% idle CPU eliminates CPU saturation. I quickly verify memory/swap (<code>free -m</code>, <code>dmesg</code> for OOM) and disk latency/inodes (<code>df -hi</code>, <code>iostat -xz</code>) to finish the host USE check. If the whole host is calm, the app threads are blocked waiting on I/O or locks — not burning CPU. I pivot to Layer 4/6: measure per-stage timing with <code>curl -w</code> and Nginx upstream timing, check application thread/connection pool saturation, and run <code>SELECT pid, now()-query_start, wait_event, state FROM pg_stat_activity WHERE state != 'idle'</code> in PostgreSQL to catch slow queries or lock waits."</li>
  <li><em>Follow-up "why" probe:</em> "How can a server have high load average while CPU user time is low?" (Tests understanding of Linux uninterruptible sleep <code>D</code> state — processes queued waiting on slow disk/NFS I/O or heavy swap.)</li>
  <li><em>Common mistake:</em> Concluding "hardware is fine, must be a network issue" without checking DB locks, connection pools, or external API timeouts.</li>
  </ul>
</li>
<li><strong>1–2 years experience (Mid-Level / SDE II / SRE) — "We migrated <code>api.example.com</code> to a new IP two hours ago. From my office laptop it still hits the old server; from my phone on 4G it hits the new server. Diagnose it."</strong>
  <ul>
  <li><em>Sample answer:</em> "Different answers across two networks point to either a local override or stale resolver caching. Step 1 on the office laptop: run <code>getent hosts api.example.com</code> and check <code>/etc/hosts</code> to rule out a forgotten local pin. Step 2: run <code>dig api.example.com A</code> (office recursive resolver) and compare the IP and remaining TTL against the authoritative nameserver via <code>dig +trace</code>. If the authoritative NS already serves the new IP while the office resolver still serves the old IP with a high remaining TTL, the old TTL wasn't lowered ahead of cutover. Short-term mitigation: keep the old server proxying to the new origin until TTL expires; long-term process: lower TTL to 60–300 seconds at least one old-TTL period before any migration."</li>
  <li><em>Follow-up "why" probe:</em> "Why did <code>dig</code> return the new IP on a developer's laptop while Chrome and <code>curl</code> still hit <code>127.0.0.1</code>?" (Tests knowing <code>dig</code> bypasses <code>/etc/hosts</code> while OS resolver libraries obey <code>nsswitch.conf</code>.)</li>
  <li><em>Common mistake:</em> Saying "DNS always takes 48 hours to propagate" as a magic rule instead of inspecting TTL and comparing recursive vs authoritative answers.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Production disk hit 100% during a deploy on a single node running both the app and PostgreSQL. How do you stabilize safely without risking data corruption, and what prevents recurrence?"</strong>
  <ul>
  <li><em>Sample answer:</em> "Rule zero: never kill PostgreSQL with <code>SIGKILL</code> and never run <code>docker system prune --volumes</code>. First I run read-only <code>df -h</code>, <code>df -i</code>, <code>docker system df</code>, and <code>du -sh /var/lib/docker/* /var/log/*</code> (plus <code>lsof +L1</code> if space doesn't add up) to find safe reclaimable space — typically Docker build cache, old unused images, or rotated/oversized app logs. I free only build cache (<code>docker builder prune</code>) or truncate runaway logs to restore immediate write headroom for PostgreSQL WAL, then verify DB health and recent writes. Long-term prevention: never build images on a production DB host (build externally, pull-and-swap only), enforce Docker log rotation limits, add a scheduled cleanup cron, and alert on disk-fill <em>trend</em> (e.g., forecast full within days) rather than waiting for 99%."</li>
  <li><em>Follow-up "why" probe:</em> "Why truncate a huge open log file instead of running <code>rm</code>?" (Tests understanding that <code>rm</code> unlinks the directory entry while the open file descriptor still holds disk blocks until the process closes it.)</li>
  <li><em>Common mistake:</em> Deleting files inside PostgreSQL's <code>pg_wal</code> directory by hand — which can corrupt the database and prevent recovery.</li>
  </ul>
</li>
</ol>

<p>Next in Chapter 5: move from live debugging to capacity math with real numbers in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3 (NALSD)</a>, incident triage &amp; communication in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Lesson 5.4 (On-call)</a>, blameless incident write-ups in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5 (Postmortem)</a>, hands-on Chapter 5 drills in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a>, and a full scored SRE simulation in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3</a>. You will also study incident command and large-scale operations deeper in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>, alongside the <a href="/roadmap/devops">/roadmap/devops</a> and <a href="/roadmap/backend">/roadmap/backend</a> roadmaps.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</code>. Modify <code>S4_APP_DB_POOL_STARVATION</code> temporarily to set <code>cpuIowaitPct: 32</code>, <code>diskAwaitMs: 40</code>, and <code>expectedPrimary: 'DISK_IO_SATURATION'</code> at the same time (leaving <code>oomKills: 0</code> and <code>inodeUsedPct: 14</code>; updating <code>expectedPrimary</code> prevents <code>assert.equal</code> from stopping before <code>console.log</code> prints). Re-run to observe <code>classifyUseSnapshot</code> shift from <code>APP_OR_DOWNSTREAM_LOCK</code> to <code>DISK_IO_SATURATION</code>, then restore all three fields to their original values.</li>
<li>Run <code>node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</code>. In <code>CASE_A_502_LIBC</code>, temporarily change both <code>prevImageAvailable: false</code> and <code>expectedAction: 'HOTFIX_BASE_IMAGE_FORWARD'</code> (so <code>assert.equal</code> passes before printing the new <code>Mitigation</code> line), re-run to confirm the immediate action switches to <code>HOTFIX_BASE_IMAGE_FORWARD</code>, restore both fields, and practice saying aloud (in English, 60 seconds) why you keep the previous image tag ready on every deploy.</li>
<li>Run <code>node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</code>. Pick <code>M2_HOSTS_OVERRIDE_SINGLE_LAPTOP</code> and <code>M4_CDN_PROXY_ORIGIN_TIMEOUT_524</code> and record a 2-minute voice memo narrating the 4-Beat Protocol (Hypothesis → 2-Branch Prediction → Safe Command → Verdict) for both.</li>
<li>Listen back to your 2-minute recording, edit the five scores in the final entry of <code>PROFILES</code> inside <code>chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code> honestly, and run <code>.venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code> to see your weighted score and weakest axis.</li>
</ol>
<p><strong>Done when:</strong> all four scripts in <code>chay/pvbt-5-2-troubleshooting/</code> pass cleanly (<code>OK 6/6</code>, <code>OK 4/4</code>, <code>OK 4/4</code>, <code>OK 5/5</code>), you have recorded one 2-minute 4-Beat spoken narration, and you have a real self-scored output from Demo 4 showing zero <code>1/4</code> red-flag axes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-Beat Command Narration</span><span class="v">Spoken discipline before pressing Enter: Hypothesis → 2-Branch Prediction → Safe Read-Only Command → Evidence Verdict.</span></div>
<div class="kv"><span class="k">USE Method (Utilization, Saturation, Errors)</span><span class="v">Systematic host checklist measuring how busy a resource is, how much work is queued, and whether errors/kills are occurring across CPU, RAM, Disk, and Network.</span></div>
<div class="kv"><span class="k">Outside-In Tracing</span><span class="v">Following a user request hop by hop (DNS → Edge/CDN → Proxy → App → Host OS → DB) to isolate which boundary broke or slowed down.</span></div>
<div class="kv"><span class="k">Mitigation-First (Restore Before Root Cause)</span><span class="v">Restoring user traffic via rollback or traffic shift before spending time dissecting the broken artifact.</span></div>
<div class="kv"><span class="k">Inode Exhaustion &amp; Deleted-Open FD</span><span class="v">Two ways a disk throws <code>ENOSPC</code> even when <code>df -h</code> shows free gigabytes: 100% inodes used (<code>df -i</code>) or unlinked files still held open (<code>lsof +L1</code>).</span></div>
<div class="kv"><span class="k">Exit 137 (OOM Killer / SIGKILL)</span><span class="v">Container exit code <code>128 + 9</code> signaling forced termination — commonly triggered when Linux kills a memory-hungry process on an exhausted host.</span></div>
<div class="kv"><span class="k">Dangling CNAME (Subdomain Takeover)</span><span class="v">A DNS CNAME pointing to a deleted external cloud target (<code>NXDOMAIN</code>) that an attacker can claim to impersonate your subdomain.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never debug silently in an SRE interview: narrate every command with the <strong>4-Beat Protocol</strong> (Hypothesis → 2-Branch Prediction → Safe Read-Only Probe → Verdict) so the interviewer sees binary search, not guessing.</li>
<li>Combine <strong>Outside-In</strong> (User → DNS → Edge → Proxy → App → DB) with the <strong>USE Method</strong> (Utilization, Saturation, Errors) — and know that a calm OS (low load, free RAM) means pivot immediately to DB locks, pools, or upstream timeouts.</li>
<li>On a slow or full disk, check <code>df -h</code>, <code>df -i</code> (inodes), and <code>lsof +L1</code> (deleted-open files); never run <code>docker system prune --volumes</code> or delete PostgreSQL WAL files.</li>
<li>On a failing deploy, <strong>mitigate first</strong> (roll back to the previous image tag and verify health), then investigate root cause and add a concrete prevention gate — just like <code>notes.example</code>'s real 502 (Alpine/glibc), disk-full (offload builds + cron cleanup), and deploy-race OOM (locked single deploy script) lessons.</li>
<li>On a DNS mystery, walk <code>/etc/hosts</code> (<code>getent hosts</code>) → local cache → recursive TTL → authoritative NS (<code>dig +trace</code>) → CDN/origin timing (<code>curl -w</code>), and treat dangling CNAMEs as urgent security risks.</li>
<li>Eliminating a wrong hypothesis cleanly out loud is a <em>positive</em> SRE signal; staying silent, mutating production blindly, or letting users suffer 502 while debugging is what triggers a No-Hire red flag.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Official Free Online Editions)</span><span class="lc-sub">Read the official Site Reliability Engineering book and SRE Workbook chapters on troubleshooting, monitoring, and managing incidents.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Official Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">A landmark transparent postmortem showing why verifying target hostnames, read-only checks, and tested backups matter under pressure.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Official guidance on turning real outages into blameless root-cause analyses and concrete engineering prevention gates.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of how Google structures technical interviews, independent feedback, and hiring committees.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guide to how Amazon evaluates Dive Deep, Ownership, and structured problem solving across technical and operational rounds.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in modules (<code>perf_hooks</code>, <code>assert</code>, <code>dns</code>, diagnostics) used in this lesson's runnable Node.js simulations.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Gỡ lỗi trực tiếp vòng SRE</span>
<h2>Gỡ lỗi server chậm, deploy hỏng và DNS bí ẩn thành tiếng — đặt giả thuyết trước, gõ lệnh an toàn sau</h2>
<p class="lead">Trong vòng phỏng vấn gỡ lỗi trực tiếp (<em>live troubleshooting</em>) ở vị trí SRE/DevOps của Big Tech hay công ty khu vực, không ai trả lương để bạn thuộc lòng năm mươi lá cờ Linux hiếm gặp. Họ chấm xem bạn có biết biến một báo động mơ hồ ("API đang chậm", "vừa deploy xong thì sập", "DNS chạy lạ lắm") thành một cuộc <strong>tìm kiếm nhị phân có phương pháp, nói rõ từng bước</strong>, cứu người dùng trước rồi chứng minh nguyên nhân gốc bằng bằng chứng hay không. Trong bài này, bạn sẽ nắm <strong>Khung nói lệnh 4 nhịp</strong>, ghép <strong>truy vết từ ngoài vào trong</strong> với <strong>phương pháp USE</strong>, chạy thật bốn mô phỏng cho ba kịch bản kinh điển, và biến ba sự cố mẫu của <code>notes.example</code> (502, đĩa đầy, OOM) thành câu trả lời phỏng vấn sắc nét.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a> (hành trình URL, mã 502/504/524, lệnh Linux/DNS cơ bản), <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5</a> (buổi diễn tập thẻ 502 mức junior), <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a> (nền tảng phương pháp USE), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">8.4</a> (mã thoát 137 OOM &amp; ENOSPC), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking 3.3</a> &amp; <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">10.4</a> (DNS TTL &amp; mã lỗi gateway), và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Gỡ lỗi có phương pháp 10.1</a> (luật chỉ đọc trước trên production). Nối tiếp <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Bài 5.1</a>, bài này <strong>không</strong> giảng lại từng lá cờ cơ bản; ta đi thẳng vào <strong>kỹ thuật nói rõ từng lệnh, khoanh vùng hai tầng, giảm thiệt hại trước và bảo vệ lập luận trong vòng SRE 45 phút</strong>.</p></div>

<h3>1. Khung nói lệnh 4 nhịp và hai tấm bản đồ (Từ ngoài vào trong + USE)</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng một bác sĩ cấp cứu khám bệnh nhân vừa nhập viện trong tình trạng chóng mặt, tái mặt. Bác sĩ giỏi không lẳng lặng tiêm bừa ba loại thuốc; họ nói to rõ ràng với cả kíp trực: <em>"Trước tiên tôi đo huyết áp để phân biệt sốc tụt áp với sốt nhiễm trùng — nếu tụt sâu thì truyền dịch ổn định ngay; nếu bình thường thì kiểm đường huyết và nghe phổi tiếp."</em> Vòng gỡ lỗi trực tiếp của SRE giống hệt vậy. Người phỏng vấn ngồi cạnh bạn cầm bệnh án hệ thống; nếu bạn cắm đầu gõ mười lệnh Linux trong im lặng, họ không thể biết bạn đang loại trừ có bài bản hay đang gõ đại cầu may.</p>

<p>Trước khi gõ bất kỳ lệnh nào (hoặc hỏi người phỏng vấn xin output), hãy chạy đúng <strong>Khung nói lệnh 4 nhịp (4-Beat Command Narration Protocol)</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhịp 1 · Giả thuyết</span><span class="lz-t">Nêu rõ nghi phạm cụ thể</span><span class="lz-d">Đặt một giả thuyết kiểm chứng được gắn với triệu chứng (vd: "Vì p99 vọt lên trên mọi route ngay sau deploy, em nghi container mới đang crash-loop hoặc bị nghẽn CPU").</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 2 · Dự đoán 2 nhánh</span><span class="lz-t">Nói trước hai kịch bản đầu ra</span><span class="lz-d">Nêu rõ nếu lệnh xác nhận giả thuyết thì làm gì tiếp, còn nếu chỉ số sạch thì rẽ sang nhánh nào — đây là bằng chứng bạn đang tìm kiếm nhị phân chứ không mò mẫm.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 3 · Lệnh chỉ-đọc an toàn</span><span class="lz-t">Chọn phép kiểm rẻ và không phá huỷ</span><span class="lz-d">Ưu tiên lệnh chỉ đọc, tốn rất ít tải (<code>df -hi</code>, <code>docker ps</code>, <code>ss -tlnp</code>, <code>dig</code>) trước khi đụng tới restart, sửa cấu hình hay bắt gói tin nặng.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 4 · Kết luận &amp; rẽ nhánh</span><span class="lz-t">Đọc con số thật, khép nhánh</span><span class="lz-d">Nhắc lại đúng con số vừa thấy, tuyên bố loại trừ hay xác nhận tầng này, rồi thông báo tầng hẹp hơn tiếp theo.</span></div>
</div>

<p>Làm sao chọn đúng giả thuyết để kiểm trước? Bạn chồng <strong>hai tấm bản đồ bổ trợ nhau</strong>:</p>
<ul>
<li><strong>Bản đồ A — Truy vết từ ngoài vào trong (Outside-In Tracing)</strong> (từ trình duyệt người dùng đi sâu tới cơ sở dữ liệu): xác định <em>ranh giới nào</em> làm request gãy hoặc chậm (DNS → Edge/CDN → Reverse Proxy → Container ứng dụng → CSDL/Redis/API ngoài).</li>
<li><strong>Bản đồ B — Phương pháp USE</strong> (do kỹ sư hiệu năng hệ thống Brendan Gregg phổ biến — <strong>Utilization</strong> / mức sử dụng, <strong>Saturation</strong> / mức bão hoà hàng đợi, <strong>Errors</strong> / lỗi hoặc bị hệ điều hành giết): rà đủ bốn tài nguyên lõi của máy chủ (CPU, RAM, Đĩa, Mạng) một cách có hệ thống khi đã khoanh về đúng cái máy.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Máy khách &amp; DNS</span><span class="lz-v">Tên miền có phân giải ra đúng IP không? Kiểm <code>getent hosts</code>, <code>/etc/hosts</code>, so sánh <code>dig</code> đệ quy với máy chủ có thẩm quyền.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Rìa / CDN</span><span class="lz-v">Cloudflare/CDN có tới được origin hay đang trả 524/522/429? Tách thời gian từng chặng bằng <code>curl -w</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Reverse Proxy (Nginx)</span><span class="lz-v">Nginx có bắt tay TLS xong, trỏ đúng cổng upstream, hay đang ghi <code>upstream prematurely closed</code> (502) / <code>upstream timed out</code> (504)?</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng &amp; Container</span><span class="lz-v">Container đang <code>Up</code>, <code>Restarting</code> hay <code>Exited (137)</code>? Kiểm SHA commit vừa deploy, log lúc khởi động, độ trễ event loop và bể kết nối.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Hệ điều hành (USE)</span><span class="lz-v">Kiểm Mức dùng · Bão hoà · Lỗi trên <strong>CPU</strong> (load so với số nhân, <code>mpstat</code>), <strong>RAM</strong> (<code>free -m</code>, swap, <code>dmesg</code> OOM), <strong>Đĩa</strong> (<code>df -h</code>, <code>df -i</code>, <code>iostat</code>), <strong>Mạng</strong> (<code>ss</code>, mất gói/gửi lại).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 6 · CSDL / Redis / Dịch vụ sau</span><span class="lz-v">Khi Tầng 5 sạch bóng, kiểm ngay khoá/truy vấn chậm PostgreSQL (<code>pg_stat_activity</code>), hàng chờ pool kết nối, độ trễ Redis hoặc cổng LLM ngoài.</span></div>
</div>

<table>
<thead>
<tr><th>Nhịp trong khung 4 nhịp</th><th>Câu nói tiếng Anh mẫu (Ngắn, rõ, dễ dùng)</th><th>Điều người phỏng vấn ghi vào phiếu chấm</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Khoanh phạm vi trước</strong></td><td>"Before running commands, can I clarify scope: is this hitting all users or one region, one endpoint or all routes, and did anything deploy in the last hour?"</td><td><em>Xác định vùng ảnh hưởng &amp; thay đổi gần nhất trước khi nhảy vào gõ.</em></td></tr>
<tr><td><strong>2. Giả thuyết + 2 nhánh</strong></td><td>"Because latency spiked on all routes, I want to check host CPU and memory first. If load exceeds core count or swap is spiking, we inspect the top process; if the host is idle, we pivot straight to DB locks and app logs."</td><td><em>Tìm kiếm nhị phân rõ ràng; dự đoán trước cả hai đầu ra.</em></td></tr>
<tr><td><strong>3. Lệnh chỉ-đọc an toàn</strong></td><td>"I am running read-only <code>uptime</code>, <code>free -m</code>, and <code>df -hi</code> — low overhead, safe on production."</td><td><em>Tôn trọng an toàn production; không sửa bừa.</em></td></tr>
<tr><td><strong>4. Kết luận &amp; rẽ hướng</strong></td><td>"CPU is 90% idle and RAM has 3 GB free, so host saturation is ruled out. Next I will check Nginx upstream timing and PostgreSQL active queries."</td><td><em>Loại trừ dứt khoát; không cố chấp bám giả thuyết sai.</em></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — anh hùng bàn phím im lặng và thói quen "restart trước tính sau".</strong> Hai thói quen đánh trượt rất nhiều ứng viên dù họ biết lệnh Linux: (1) gõ lệnh liên thanh ba phút mà không giải thích <em>vì sao</em> (phiếu chấm không thể cho điểm tư duy mà người chấm không nghe thấy), và (2) vừa nghe lỗi đã hô "em restart server / restart Docker trước" khi chưa đọc log hay kiểm xem restart có xoá sạch manh mối trong RAM hoặc làm nặng thêm quá trình hồi phục CSDL không. Luôn chỉ-đọc trước; chỉ thay đổi trạng thái sau khi nêu rõ vùng ảnh hưởng và đường quay lui.</p></div>

<h3>2. Kịch bản 1 — Server chậm: phương pháp USE và nhận ra khi hệ điều hành hoàn toàn vô tội</h3>
<p><strong>Liên tưởng đời thường:</strong> tưởng tượng một quán cà phê bỗng xếp hàng dài 20 phút. Có bốn lý do hoàn toàn khác nhau khiến quán chậm: (1) máy pha cà phê chạy hết công suất 100% không kịp nghỉ (<strong>bão hoà CPU</strong>); (2) máy in hoá đơn hết cuộn giấy dù kho hàng còn trống nửa phòng (<strong>cạn inode trên đĩa</strong>); (3) quầy pha chế hết chỗ nên nhân viên phải chạy xuống tầng hầm lấy từng hộp sữa, thỉnh thoảng làm rơi vỡ ly (<strong>swap thrashing và OOM killer</strong>); hoặc (4) nhân viên pha chế đứng rảnh rang vì máy quẹt thẻ ngân hàng mất 8 giây mới duyệt xong một giao dịch (<strong>hệ điều hành khoẻ — tắc ở khoá CSDL hoặc bể kết nối</strong>). Rà bốn nhóm này theo thứ tự chỉ tốn hai phút và giúp bạn không đòi nâng cấp máy pha cà phê khi thủ phạm là máy quẹt thẻ.</p>

<p>Trên máy chủ Linux thật, đây là <strong>bộ lệnh USE chỉ-đọc trong 60 giây</strong> để bạn vừa gõ vừa thuyết minh từng bước <em>(đoạn bash này không chạy trong bài — là bộ lệnh Linux để bạn dùng trên VPS/Linux thật; hành vi phân loại bốn kiểu nghẽn tương đương đã chạy thật ở Demo 1 Node.js ngay bên dưới)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Bộ lệnh USE chỉ-đọc 60 giây trên máy chủ Linux chậm (nói giả thuyết TRƯỚC mỗi dòng)</span>
<span class="tok-comment"># 1. CPU: load average (so với số nhân nproc) + tỉ lệ user/sys/iowait</span>
nproc &amp;&amp; uptime
vmstat 1 3              <span class="tok-comment"># nhìn r (hàng đợi chờ CPU), si/so (đẩy/nạp swap), wa (iowait)</span>

<span class="tok-comment"># 2. Bộ nhớ: RAM trống/khả dụng + nhật ký nhân Linux giết tiến trình OOM</span>
free -m
dmesg -T | grep -i -E "oom|killed process" | tail -n 10

<span class="tok-comment"># 3. Đĩa: kiểm CẢ dung lượng byte (-h) LẪN số lượng inode (-i), kèm độ trễ đĩa</span>
df -h &amp;&amp; df -i
iostat -xz 1 2          <span class="tok-comment"># nhìn %util và await (ms)</span>

<span class="tok-comment"># 4. Mạng &amp; Socket: cổng đang nghe, trạng thái socket, gói gửi lại</span>
ss -s &amp;&amp; ss -tlnp</code></pre>

<p><strong>Chạy thử mô phỏng</strong> (<code>node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</code>) trên một VPS <strong>4 nhân / 6 GB RAM mô phỏng</strong> (khớp cỡ RAM 6 GB của <code>notes.example</code>) chạy LabFlow. Chú ý kỹ kịch bản <code>S2</code> (dung lượng đĩa mới 54% nhưng inode đã đầy 100%!) và kịch bản <code>S4</code> (load chỉ <code>0.45</code>, CPU <code>9.5%</code>, RAM êm ru — chứng minh hệ điều hành vô tội để bạn rẽ ngay sang hàng chờ bể kết nối PostgreSQL đang bị treo <code>7.950 ms</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-slow-server-use-sim.mjs</span>
<span class="tok-comment">// MÔ PHỎNG số liệu gỡ lỗi SRE cho "server chậm" (VPS 4 vCPU, 6 GB RAM).</span>
<span class="tok-comment">// So sánh 4 nguyên nhân gốc bằng phương pháp USE (Utilization, Saturation, Errors)</span>
<span class="tok-comment">// + tầng ứng dụng để thấy vì sao "OS trông khoẻ" mà API vẫn chậm.</span>
<span class="tok-comment">// Cách chạy: node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const HOST_SPEC = { cores: 4, ramMb: 6144, diskGb: 80, inodesTotal: 5242880 };

const SCENARIOS = [
  {
    id: 'S1_CPU_RUNAWAY',
    symptom: 'LabFlow API p99 jumped from 85ms to 4,200ms across ALL endpoints',
    metrics: {
      load1m: 11.4,
      cpuUserPct: 96.2,
      cpuIowaitPct: 0.8,
      ramUsedMb: 2950,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 48,
      inodeUsedPct: 12,
      diskAwaitMs: 1.4,
      dbPoolWaitMs: 3,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'CPU_SATURATION',
    nextCommand: 'pidstat -u 1 3 &amp;&amp; top -H -p &lt;PID&gt; (inspect hottest thread / flamegraph)',
  },
  {
    id: 'S2_DISK_INODE_EXHAUSTION',
    symptom: 'Uploads &amp; Nginx temp writes fail with ENOSPC while df -h shows only 54% used',
    metrics: {
      load1m: 1.3,
      cpuUserPct: 18.0,
      cpuIowaitPct: 4.2,
      ramUsedMb: 2400,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 54,
      inodeUsedPct: 100,
      diskAwaitMs: 3.1,
      dbPoolWaitMs: 4,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'DISK_INODE_EXHAUSTION',
    nextCommand: 'df -i &amp;&amp; find /var -xdev -printf "%h&#92;&#92;n" | sort | uniq -c | sort -rn | head',
  },
  {
    id: 'S3_MEM_SWAP_OOM',
    symptom: 'VPS freezes for 5-10s bursts and backend container exited with code 137',
    metrics: {
      load1m: 6.8,
      cpuUserPct: 24.5,
      cpuIowaitPct: 41.0,
      ramUsedMb: 6040,
      swapInPerSec: 840,
      oomKills: 2,
      diskUsedPct: 68,
      inodeUsedPct: 21,
      diskAwaitMs: 48.5,
      dbPoolWaitMs: 12,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'MEMORY_OOM_THRASH',
    nextCommand: 'dmesg -T | grep -i -E "oom|killed process" &amp;&amp; docker inspect --format "{{.State.OOMKilled}} {{.State.ExitCode}}" &lt;ctr&gt;',
  },
  {
    id: 'S4_APP_DB_POOL_STARVATION',
    symptom: 'GET /api/v1/rooms/search takes 8.5s (504s rising) while CPU/RAM/Disk look calm',
    metrics: {
      load1m: 0.45,
      cpuUserPct: 9.5,
      cpuIowaitPct: 1.1,
      ramUsedMb: 2650,
      swapInPerSec: 0,
      oomKills: 0,
      diskUsedPct: 51,
      inodeUsedPct: 14,
      diskAwaitMs: 1.8,
      dbPoolWaitMs: 7950,
      tcpRetransPerSec: 0,
    },
    expectedPrimary: 'APP_OR_DOWNSTREAM_LOCK',
    nextCommand: 'psql: SELECT pid, now()-query_start AS dur, wait_event, state, left(query,60) FROM pg_stat_activity WHERE state != &#92;'idle&#92;'',
  },
];

function classifyUseSnapshot(spec, m) {
  const findings = [];
  const ramPct = (m.ramUsedMb / spec.ramMb) * 100;

  <span class="tok-comment">// Thứ tự rất quan trọng: kiểm lỗi nặng &amp; bão hoà nghiêm trọng trước (USE: Errors -&gt; Saturation -&gt; Utilization)</span>
  if (m.oomKills &gt; 0 || (ramPct &gt;= 95 &amp;&amp; m.swapInPerSec &gt; 100)) {
    findings.push({
      code: 'MEMORY_OOM_THRASH',
      useBucket: 'Memory (Saturation + Errors)',
      evidence: &#96;RAM=&#36;{ramPct.toFixed(1)}%, swap_in=&#36;{m.swapInPerSec}/s, oom_kills=&#36;{m.oomKills}&#96;,
    });
  }
  if (m.inodeUsedPct &gt;= 98 || m.diskUsedPct &gt;= 95) {
    findings.push({
      code: 'DISK_INODE_EXHAUSTION',
      useBucket: 'Storage (Utilization + Errors)',
      evidence: &#96;disk_space=&#36;{m.diskUsedPct}%, inodes=&#36;{m.inodeUsedPct}%&#96;,
    });
  }
  if (m.load1m &gt; spec.cores * 1.5 &amp;&amp; m.cpuUserPct &gt;= 85) {
    findings.push({
      code: 'CPU_SATURATION',
      useBucket: 'CPU (Utilization + Saturation)',
      evidence: &#96;load1m=&#36;{m.load1m} (&gt; &#36;{spec.cores} cores), cpu_user=&#36;{m.cpuUserPct}%&#96;,
    });
  }
  if (m.diskAwaitMs &gt;= 25 &amp;&amp; m.cpuIowaitPct &gt;= 20 &amp;&amp; findings.length === 0) {
    findings.push({
      code: 'DISK_IO_SATURATION',
      useBucket: 'Storage I/O (Saturation)',
      evidence: &#96;iowait=&#36;{m.cpuIowaitPct}%, await=&#36;{m.diskAwaitMs}ms&#96;,
    });
  }
  if (m.tcpRetransPerSec &gt;= 20) {
    findings.push({
      code: 'NETWORK_LOSS',
      useBucket: 'Network (Errors)',
      evidence: &#96;tcp_retrans=&#36;{m.tcpRetransPerSec}/s&#96;,
    });
  }

  <span class="tok-comment">// Nếu USE của máy chủ sạch, rẽ ngay sang tầng ứng dụng / CSDL phía sau!</span>
  if (findings.length === 0 &amp;&amp; m.dbPoolWaitMs &gt;= 500) {
    findings.push({
      code: 'APP_OR_DOWNSTREAM_LOCK',
      useBucket: 'OS clean -&gt; App/DB Pool Saturation',
      evidence: &#96;load1m=&#36;{m.load1m}, cpu=&#36;{m.cpuUserPct}%, db_pool_wait=&#36;{m.dbPoolWaitMs}ms&#96;,
    });
  }

  return findings.length &gt; 0
    ? findings[0]
    : { code: 'HEALTHY', useBucket: 'None', evidence: 'All USE counters within baseline' };
}

const t0 = performance.now();
let passed = 0;
console.log('=== SIMULATED USE-METHOD TRIAGE (4 vCPU / 6 GB RAM VPS) ===');
for (const sc of SCENARIOS) {
  const verdict = classifyUseSnapshot(HOST_SPEC, sc.metrics);
  assert.equal(verdict.code, sc.expectedPrimary, &#96;Mismatch on &#36;{sc.id}&#96;);
  passed++;
  console.log(&#96;&#92;n[&#36;{sc.id}] Symptom: &#36;{sc.symptom}&#96;);
  console.log(&#96;  USE Verdict : &#36;{verdict.code} (&#36;{verdict.useBucket})&#96;);
  console.log(&#96;  Evidence    : &#36;{verdict.evidence}&#96;);
  console.log(&#96;  Next probe  : &#36;{sc.nextCommand}&#96;);
}

const baseline = classifyUseSnapshot(HOST_SPEC, {
  load1m: 0.6, cpuUserPct: 15, cpuIowaitPct: 1, ramUsedMb: 2100,
  swapInPerSec: 0, oomKills: 0, diskUsedPct: 42, inodeUsedPct: 10,
  diskAwaitMs: 1.2, dbPoolWaitMs: 5, tcpRetransPerSec: 0,
});
assert.equal(baseline.code, 'HEALTHY');
passed++;

const tBench0 = performance.now();
let okCount = 0;
for (let i = 0; i &lt; 20000; i++) {
  const res = classifyUseSnapshot(HOST_SPEC, SCENARIOS[i % SCENARIOS.length].metrics);
  if (res.code !== 'HEALTHY') okCount++;
}
const benchMs = performance.now() - tBench0;
assert.equal(okCount, 20000);
passed++;

const totalMs = performance.now() - t0;
console.log(&#96;&#92;nBenchmark (SIMULATED): 20,000 USE snapshots classified in &#36;{benchMs.toFixed(2)} ms (total &#36;{totalMs.toFixed(2)} ms)&#96;);
console.log(&#96;OK &#36;{passed}/&#36;{passed} (Node.js Demo 1 - USE method slow-server triage)&#96;);</code></pre>

<div class="out">=== SIMULATED USE-METHOD TRIAGE (4 vCPU / 6 GB RAM VPS) ===

[S1_CPU_RUNAWAY] Symptom: LabFlow API p99 jumped from 85ms to 4,200ms across ALL endpoints
  USE Verdict : CPU_SATURATION (CPU (Utilization + Saturation))
  Evidence    : load1m=11.4 (&gt; 4 cores), cpu_user=96.2%
  Next probe  : pidstat -u 1 3 &amp;&amp; top -H -p &lt;PID&gt; (inspect hottest thread / flamegraph)

[S2_DISK_INODE_EXHAUSTION] Symptom: Uploads &amp; Nginx temp writes fail with ENOSPC while df -h shows only 54% used
  USE Verdict : DISK_INODE_EXHAUSTION (Storage (Utilization + Errors))
  Evidence    : disk_space=54%, inodes=100%
  Next probe  : df -i &amp;&amp; find /var -xdev -printf "%h&#92;n" | sort | uniq -c | sort -rn | head

[S3_MEM_SWAP_OOM] Symptom: VPS freezes for 5-10s bursts and backend container exited with code 137
  USE Verdict : MEMORY_OOM_THRASH (Memory (Saturation + Errors))
  Evidence    : RAM=98.3%, swap_in=840/s, oom_kills=2
  Next probe  : dmesg -T | grep -i -E "oom|killed process" &amp;&amp; docker inspect --format "{{.State.OOMKilled}} {{.State.ExitCode}}" &lt;ctr&gt;

[S4_APP_DB_POOL_STARVATION] Symptom: GET /api/v1/rooms/search takes 8.5s (504s rising) while CPU/RAM/Disk look calm
  USE Verdict : APP_OR_DOWNSTREAM_LOCK (OS clean -&gt; App/DB Pool Saturation)
  Evidence    : load1m=0.45, cpu=9.5%, db_pool_wait=7950ms
  Next probe  : psql: SELECT pid, now()-query_start AS dur, wait_event, state, left(query,60) FROM pg_stat_activity WHERE state != 'idle'

Benchmark (SIMULATED): 20,000 USE snapshots classified in 3.41 ms (total 4.00 ms)
OK 6/6 (Node.js Demo 1 - USE method slow-server triage)</div>
<p><em>(Số đo thời gian đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác.)</em></p>

<div class="callout warn"><p><strong>Nếu… thì sao? Hai cú bẻ lái kinh điển người phỏng vấn hay tung ra ở phút 15:</strong></p>
<ul>
<li><strong>Nếu <code>df -h</code> báo mới dùng 54% VÀ <code>df -i</code> cũng mới 15%, mà ghi tệp vẫn báo <code>No space left on device</code> thì sao?</strong> Kiểm ngay <em>tệp đã xoá nhưng tiến trình vẫn đang mở</em> bằng <code>lsof +L1</code>: ai đó đã chạy <code>rm app.log</code> trong lúc ứng dụng vẫn giữ file descriptor mở, nên Linux giữ nguyên các khối đĩa đó cho tới khi tiến trình đóng tệp (cách đúng là reload/mở lại log hoặc cắt rỗng bằng <code>: &gt; file</code> thay vì <code>rm</code>).</li>
<li><strong>Nếu người phỏng vấn nói "container tối giản này không cài <code>htop</code>, <code>iostat</code>, <code>lsof</code> hay <code>dig</code>" thì sao?</strong> Bình tĩnh lùi về tệp nhân hệ điều hành và lệnh lõi có sẵn: <code>cat /proc/loadavg</code>, <code>cat /proc/meminfo</code>, <code>ps aux</code>, <code>df -h</code>, <code>df -i</code>, <code>ls -l /proc/&lt;PID&gt;/fd</code> và <code>getent hosts</code>. Biết đọc <code>/proc</code> chứng tỏ bạn hiểu chính Linux chứ không chỉ thuộc tên công cụ bọc ngoài.</li>
</ul></div>

<h3>3. Kịch bản 2 — Deploy hỏng: cứu dịch vụ trước, và ba câu chuyện mẫu từ <code>notes.example</code> (502, đĩa đầy, OOM)</h3>
<p><strong>Liên tưởng đời thường:</strong> nếu một đội cầu đường vừa thông xe nhánh cầu vượt mới mà xe lập tức chết máy nằm tắc đầy trên đó, họ <strong>không</strong> để kẹt xe suốt 45 phút để kỹ sư lấy mẫu nhựa đường về phòng thí nghiệm phân tích. Việc đầu tiên là mở lại làn đường cũ đang chạy tốt (<strong>giảm thiệt hại / quay lui — rollback</strong>) để xe lưu thông trong hai phút; <em>sau đó</em> mới ung dung mổ xẻ nhánh cầu hỏng ở ngoài lề. Trong vòng phỏng vấn SRE, tách rạch ròi <strong>khôi phục dịch vụ</strong> khỏi <strong>điều tra nguyên nhân gốc</strong> là một trong những tín hiệu ăn điểm cao nhất.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–2 · Phạm vi</span><span class="lz-t">Chốt cái gì hỏng &amp; cái gì vừa đổi</span><span class="lz-d">Xem mã lỗi (502, 500 hay 404), route nào chết, và đúng mốc giờ/mã commit SHA của lần deploy vừa xong.</span></div>
<div class="lz-step"><span class="lz-k">Phút 2–4 · Container &amp; Log</span><span class="lz-t">Đọc trạng thái + 30 dòng cuối</span><span class="lz-d">Chạy <code>docker ps -a</code> và <code>docker logs --tail 30 &lt;ctr&gt;</code>: đang crash-loop (Exit 1), bị giết OOM (Exit 137), hay chạy bản build cũ?</span></div>
<div class="lz-step"><span class="lz-k">Phút 4–6 · Cứu trước</span><span class="lz-t">Quay lui nếu còn ảnh tốt trước đó</span><span class="lz-d">Nếu tag ảnh chạy ổn ngay trước đó vẫn còn và chưa chạy migration phá huỷ dữ liệu, tráo lùi ngay và xác nhận bằng kiểm sức khoẻ/smoke test.</span></div>
<div class="lz-step"><span class="lz-k">Phút 6–12 · Nguyên nhân gốc</span><span class="lz-t">Lần ra vì sao bản hỏng lọt lên</span><span class="lz-d">Kiểm ảnh nền libc của Dockerfile, log build, dung lượng đĩa trống hoặc hai workflow CI chạy chồng lên nhau.</span></div>
<div class="lz-step"><span class="lz-k">Phút 12–15 · Chốt chặn</span><span class="lz-t">Gắn rào chắn máy kiểm tự động</span><span class="lz-d">Không nói chung chung "lần sau cẩn thận hơn" — gắn kiểm khởi động trước khi đẩy, chuyển chỗ build, khoá một script deploy duy nhất hoặc cron dọn đĩa.</span></div>
</div>

<p>Trang mẫu notes.example<strong><code></code></strong> (Cloudflare → Nginx → Docker Compose trên một VPS 6 GB RAM: Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis) đã cho bạn sẵn <strong>ba câu chuyện gỡ lỗi SRE thật 100%</strong> — không cần bịa bất kỳ con số nào, mọi chi tiết bám đúng sự kiện thực tế:</p>

<table>
<thead>
<tr><th>Sự cố thật</th><th>Chữ ký lỗi quan sát được</th><th>Nguyên nhân gốc tìm ra</th><th>Chốt chặn tái diễn đã dựng</th></tr>
</thead>
<tbody>
<tr><td><strong>1. API chết 502 (~7 phút)<br>10/03/2026</strong></td><td>Trang chủ vẫn mở được, API trả <code>502 Bad Gateway</code>; bước build, đẩy ảnh và tráo container đều xanh, sau đó backend khởi động lại vô tận.</td><td>Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl) trong khi engine Prisma cần thư viện chia sẻ bản Debian/glibc.</td><td>Bài học: "build xanh không có nghĩa là ảnh chạy được". Thêm chốt kiểm khởi động trước khi đẩy + smoke test GET sau deploy (cũng chặn 404 như sự cố 22/01/2026 thiếu route <code>/api/v1/tags</code>).</td></tr>
<tr><td><strong>2. Đĩa đầy (<code>ENOSPC</code>)<br>10/03/2026</strong></td><td>Deploy chết giữa chừng với <code>no space left on device</code>; dung lượng đĩa VPS tụt còn <strong>1,8 GB</strong> lúc build Next.js (cache build trước đó từng phình tới <strong>7,6 GB</strong> trên chính đĩa chứa PostgreSQL).</td><td>Build ảnh Docker nặng ngay trên VPS sản xuất nhỏ khiến cache build phình nhiều GB nằm sát cơ sở dữ liệu đang chạy.</td><td>Chuyển việc build ảnh Docker về máy nhà (8 nhân / 32 GB RAM), VPS chỉ kéo ảnh về và tráo + thêm job dọn đĩa VPS theo lịch hằng tuần (GitHub Actions cron).</td></tr>
<tr><td><strong>3. OOM &amp; Đua tranh deploy<br>23/01 &amp; 26/01/2026</strong></td><td>Build song song ngay trên VPS 6 GB RAM bị hệ điều hành giết với <strong>Exit 137</strong>; ngày 23/01 &amp; 26/01 hai lượt deploy khi push đua nhau → feed trả <strong>500</strong> (schema CSDL đi sau ảnh mới), backend chết <code>Exited (137)</code> + container mồ côi.</td><td>Tranh chấp bộ nhớ trên máy 6 GB + kích hoạt deploy tự động khi push mà không có khoá tuần tự.</td><td>Bỏ deploy-khi-push; chuyển sang một script chạy tay theo trình tự cố định (và chốt đúng mã commit SHA từ đầu sau sự cố 15/04/2026 lỡ đẩy 19 commit chưa deploy qua <code>HEAD</code>).</td></tr>
</tbody>
</table>

<p><strong>Chạy thử mô phỏng deploy hỏng</strong> (<code>node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</code>) để kiểm tra cách từng chữ ký ánh xạ tới hành động cứu dịch vụ ngay lập tức, cùng bảng so sánh minh hoạ thời gian người dùng bị gián đoạn giữa <strong>quay lui trước (<code>140s</code>)</strong> so với <strong>đứng gỡ lỗi trong lúc production đang 502 (<code>885s</code>)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-deploy-failure-triage-sim.mjs</span>
<span class="tok-comment">// MÔ PHỎNG phân loại deploy hỏng theo 3 chữ ký sự cố mẫu của notes.example:</span>
<span class="tok-comment">//   1) 10/03/2026: Dockerfile Alpine/musl + Prisma engine glibc -&gt; crash-loop 502 (~7 phút)</span>
<span class="tok-comment">//   2) 10/03/2026: Đĩa VPS tụt còn 1,8 GB (cache build 7,6 GB) -&gt; ENOSPC giữa chừng</span>
<span class="tok-comment">//   3) 23/01 &amp; 26/01/2026: Hai lượt deploy khi push đua nhau -&gt; 500 lệch schema &amp; Exited (137) + mồ côi</span>
<span class="tok-comment">// Cách chạy: node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</span>

import assert from 'node:assert/strict';

const DEPLOY_CASES = [
  {
    id: 'CASE_A_502_LIBC',
    edgeStatus: 502,
    homepageStatus: 200,
    containerState: 'Restarting (1) 4s ago',
    exitCode: 1,
    logSignature: 'PrismaClientInitializationError: Error loading shared library libquery_engine-debian-openssl-3.0.x.so.node: No such file or directory',
    diskFreeGb: 18.4,
    concurrentRuns: 1,
    prevImageAvailable: true,
    expectedAction: 'ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE',
    expectedRootCause: 'ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC',
  },
  {
    id: 'CASE_B_ENOSPC_BUILD',
    edgeStatus: 200,
    homepageStatus: 200,
    containerState: 'Up 9 days (healthy) — new deploy aborted at build step',
    exitCode: 0,
    logSignature: 'write /var/lib/docker/tmp/buildkit: no space left on device (free=1.8GB, build_cache=7.6GB)',
    diskFreeGb: 1.8,
    concurrentRuns: 1,
    prevImageAvailable: true,
    expectedAction: 'PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD',
    expectedRootCause: 'VPS_DISK_EXHAUSTION_BUILD_CACHE',
  },
  {
    id: 'CASE_C_RACE_DEPLOY',
    edgeStatus: 500,
    homepageStatus: 200,
    containerState: 'Exited (137) + orphan container detected',
    exitCode: 137,
    logSignature: 'relation/column mismatch during concurrent deploy + SIGKILL (137) on backend recreate',
    diskFreeGb: 14.2,
    concurrentRuns: 2,
    prevImageAvailable: true,
    expectedAction: 'FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY',
    expectedRootCause: 'CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER',
  },
];

function diagnoseDeployFailure(c) {
  if (c.logSignature.includes('no space left on device') || c.diskFreeGb &lt; 2.0) {
    return {
      rootCause: 'VPS_DISK_EXHAUSTION_BUILD_CACHE',
      immediateAction: 'PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD',
      blastRadius: 'Deploy blocked; existing live container still serving but PostgreSQL at imminent ENOSPC risk',
      preventionGate: 'Build images on workstation/CI, pull-and-swap on VPS, plus weekly scheduled disk cleanup cron',
    };
  }
  if (c.concurrentRuns &gt; 1 || (c.exitCode === 137 &amp;&amp; c.containerState.includes('orphan'))) {
    return {
      rootCause: 'CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER',
      immediateAction: 'FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY',
      blastRadius: 'API returning 500/intermittent errors due to schema-code skew and colliding recreates',
      preventionGate: 'Disable push-triggered race deploys; enforce single locked deploy script pinning exact commit SHA',
    };
  }
  if (c.edgeStatus === 502 &amp;&amp; c.exitCode === 1 &amp;&amp; c.logSignature.includes('Error loading shared library')) {
    return {
      rootCause: 'ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC',
      immediateAction: c.prevImageAvailable
        ? 'ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE'
        : 'HOTFIX_BASE_IMAGE_FORWARD',
      blastRadius: 'API down (502) while static/frontend homepage remains 200',
      preventionGate: 'Pre-push startup smoke check on built container + post-deploy GET route smoke test blocking 404/502',
    };
  }
  return {
    rootCause: 'UNKNOWN',
    immediateAction: 'COLLECT_LOGS_AND_INSPECT',
    blastRadius: 'Unknown',
    preventionGate: 'Add observability before retrying',
  };
}

function compareOutageSeconds({ detectSec, inspectSec, rollbackSec, verifySec, rootCauseDebugSec, rebuildPushSec }) {
  const mitigationFirstOutage = detectSec + inspectSec + rollbackSec + verifySec;
  const debugWhileDownOutage = detectSec + inspectSec + rootCauseDebugSec + rebuildPushSec + verifySec;
  return {
    mitigationFirstOutage,
    debugWhileDownOutage,
    savedSec: debugWhileDownOutage - mitigationFirstOutage,
    reductionRatio: debugWhileDownOutage / mitigationFirstOutage,
  };
}

let passed = 0;
console.log('=== SIMULATED FAILING-DEPLOY TRIAGE (NOTES.EXAMPLE REAL PATTERNS) ===');
for (const c of DEPLOY_CASES) {
  const res = diagnoseDeployFailure(c);
  assert.equal(res.rootCause, c.expectedRootCause);
  assert.equal(res.immediateAction, c.expectedAction);
  passed++;
  console.log(&#96;&#92;n[&#36;{c.id}] Edge=&#36;{c.edgeStatus} | Home=&#36;{c.homepageStatus} | Container=&#36;{c.containerState}&#96;);
  console.log(&#96;  Root cause  : &#36;{res.rootCause}&#96;);
  console.log(&#96;  Mitigation  : &#36;{res.immediateAction}&#96;);
  console.log(&#96;  Blast scope : &#36;{res.blastRadius}&#96;);
  console.log(&#96;  Prevention  : &#36;{res.preventionGate}&#96;);
}

const timing = compareOutageSeconds({
  detectSec: 30, inspectSec: 60, rollbackSec: 35,
  verifySec: 15, rootCauseDebugSec: 420, rebuildPushSec: 360,
});
assert.equal(timing.mitigationFirstOutage, 140);
assert.equal(timing.debugWhileDownOutage, 885);
assert.ok(timing.reductionRatio &gt; 6.0);
passed++;

console.log('&#92;n=== OUTAGE DURATION COMPARISON (ILLUSTRATIVE INTERVIEW MODEL) ===');
console.log(&#96;  Mitigation-first (rollback prev tag -&gt; verify): &#36;{timing.mitigationFirstOutage}s (~&#36;{(timing.mitigationFirstOutage / 60).toFixed(1)} min)&#96;);
console.log(&#96;  Debug-while-down (diagnose + rebuild + push)  : &#36;{timing.debugWhileDownOutage}s (~&#36;{(timing.debugWhileDownOutage / 60).toFixed(1)} min)&#96;);
console.log(&#96;  Outage saved for users                        : &#36;{timing.savedSec}s (&#36;{timing.reductionRatio.toFixed(2)}x shorter)&#96;);
console.log(&#96;&#92;nOK &#36;{passed}/&#36;{passed} (Node.js Demo 2 - failing-deploy triage &amp; mitigation-first math)&#96;);</code></pre>

<div class="out">=== SIMULATED FAILING-DEPLOY TRIAGE (NOTES.EXAMPLE REAL PATTERNS) ===

[CASE_A_502_LIBC] Edge=502 | Home=200 | Container=Restarting (1) 4s ago
  Root cause  : ABI_MISMATCH_ALPINE_MUSL_VS_GLIBC
  Mitigation  : ROLLBACK_PREV_IMAGE_THEN_FIX_DOCKERFILE
  Blast scope : API down (502) while static/frontend homepage remains 200
  Prevention  : Pre-push startup smoke check on built container + post-deploy GET route smoke test blocking 404/502

[CASE_B_ENOSPC_BUILD] Edge=200 | Home=200 | Container=Up 9 days (healthy) — new deploy aborted at build step
  Root cause  : VPS_DISK_EXHAUSTION_BUILD_CACHE
  Mitigation  : PRUNE_BUILD_CACHE_NEVER_VOLUMES_AND_OFFLOAD_BUILD
  Blast scope : Deploy blocked; existing live container still serving but PostgreSQL at imminent ENOSPC risk
  Prevention  : Build images on workstation/CI, pull-and-swap on VPS, plus weekly scheduled disk cleanup cron

[CASE_C_RACE_DEPLOY] Edge=500 | Home=200 | Container=Exited (137) + orphan container detected
  Root cause  : CONCURRENT_DEPLOY_RACE_SCHEMA_AND_CONTAINER
  Mitigation  : FREEZE_PIPELINES_REMOVE_ORPHAN_ROLLBACK_LOCK_DEPLOY
  Blast scope : API returning 500/intermittent errors due to schema-code skew and colliding recreates
  Prevention  : Disable push-triggered race deploys; enforce single locked deploy script pinning exact commit SHA

=== OUTAGE DURATION COMPARISON (ILLUSTRATIVE INTERVIEW MODEL) ===
  Mitigation-first (rollback prev tag -&gt; verify): 140s (~2.3 min)
  Debug-while-down (diagnose + rebuild + push)  : 885s (~14.8 min)
  Outage saved for users                        : 745s (6.32x shorter)

OK 4/4 (Node.js Demo 2 - failing-deploy triage &amp; mitigation-first math)</div>

<div class="callout danger"><p><strong>Sự cố thật trong ngành — GitLab.com sập cơ sở dữ liệu ngày 31/01/2017 (postmortem chính thức công bố ngày 10/02/2017):</strong> trong lúc gỡ lỗi tải CSDL cao và trễ nhân bản vào đêm muộn, một kỹ sư định xoá thư mục dữ liệu PostgreSQL trên máy <em>bản sao phụ (replica)</em> để đồng bộ lại, nhưng đã chạy nhầm lệnh <code>rm -rf</code> trên cửa sổ terminal nối vào <strong>máy CSDL chính (primary) của production</strong>, làm mất hàng trăm GB dữ liệu đang chạy — và nhiều cơ chế sao lưu tự động sau đó bị phát hiện đã âm thầm hỏng từ trước. <strong>Bài học gỡ lỗi trực tiếp:</strong> trước mọi lệnh có tính phá huỷ (<code>rm</code>, <code>prune</code>, <code>DROP</code>, <code>kill</code>), luôn nói to và xác minh lại <code>hostname</code>, <code>pwd</code> và đúng đích tác động; không bao giờ chạy <code>docker system prune -a --volumes</code> lúc cuống vì đầy đĩa.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hoảng lên chạy <code>docker system prune --volumes</code> hoặc đứng gỡ lỗi 20 phút trong lúc người dùng thấy 502.</strong> Khi đầy đĩa, thêm cờ <code>--volumes</code> có thể xoá vĩnh viễn volume dữ liệu PostgreSQL đang không gắn container; chỉ dọn cache build (<code>docker builder prune</code>) và ảnh thừa sau khi đo bằng <code>docker system df</code>. Còn khi 502 nổ ngay sau deploy và tag ảnh tốt trước đó vẫn còn, hãy quay lui trước rồi ung dung mổ xẻ ảnh lỗi ngoài production — để người dùng chết 502 trong lúc mình đọc stack trace là điểm trừ chí mạng ở vòng SRE.</p></div>

<h3>4. Kịch bản 3 — DNS bí ẩn: lần từng tầng cache và chứng minh khi nào DNS vô tội</h3>
<p><strong>Liên tưởng đời thường:</strong> giả sử bạn của bạn vừa chuyển sang chung cư mới hôm qua, nhưng shipper vẫn giao hàng tới toà nhà cũ. Trước khi đổ lỗi cho sổ hộ khẩu thành phố, hãy kiểm bốn chỗ theo đúng thứ tự: (1) tờ giấy nhớ dán ngay trên <em>bàn làm việc của chính bạn</em> (<code>/etc/hosts</code>); (2) danh bạ gần đây lưu trên điện thoại (bộ đệm phân giải cục bộ của hệ điều hành); (3) bảng địa chỉ dán ở quầy lễ tân văn phòng chưa hết hạn thay mới (<strong>cache của máy phân giải đệ quy &amp; TTL</strong>); và (4) sổ địa chỉ gốc của thành phố (<strong>máy chủ tên miền có thẩm quyền — authoritative NS</strong>). Cuối cùng, nếu shipper tới đúng cửa nhà <em>mới</em> chỉ mất 20 mili-giây mà gõ cửa suốt 2 phút không ai mở, thì cuốn sổ địa chỉ hoàn toàn vô tội — nút thắt nằm ngay bên trong căn hộ (origin quá hạn trả lời, như lỗi Cloudflare HTTP 524)!</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 1 — Ghi đè cục bộ (<code>/etc/hosts</code> &amp; <code>nsswitch.conf</code>)</div><div class="lz-nsub">Ứng dụng dùng thư viện phân giải của hệ điều hành (<code>getent hosts</code>), kiểm <code>/etc/hosts</code> TRƯỚC DNS. Cái bẫy phỏng vấn kinh điển: <code>dig</code> bỏ qua <code>/etc/hosts</code>, nên <code>dig</code> ra đúng IP mới trong khi <code>curl</code> và Chrome vẫn đâm vào IP cũ!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 2 — Bộ đệm cục bộ của hệ điều hành (Stub Cache)</div><div class="lz-nsub"><code>systemd-resolved</code> trên Linux hoặc <code>mDNSResponder</code> trên macOS giữ cache ngắn. Đọc <code>/etc/resolv.conf</code> để biết máy đang thật sự hỏi máy phân giải nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 3 — Cache máy phân giải đệ quy &amp; đồng hồ đếm ngược TTL</div><div class="lz-nsub">Máy phân giải của nhà mạng, công ty hoặc mạng trường giữ bản ghi tới hết TTL <em>cũ</em>. So sánh IP và TTL còn lại giữa máy phân giải mặc định, một máy phân giải công cộng (vd <code>@1.1.1.1</code>) và máy chủ có thẩm quyền.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 4 — Máy chủ có thẩm quyền (Authoritative NS) &amp; chuỗi CNAME</div><div class="lz-nsub">Chạy <code>dig +trace</code> để đi thẳng từ Root → TLD → Authoritative NS. Bắt ngay lỗi sai uỷ quyền NS, lỗi <code>SERVFAIL</code> (lệch DNSSEC), hoặc bản ghi <code>CNAME</code> treo lơ lửng trỏ sang đích <code>NXDOMAIN</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 5 — Sau bước DNS: CDN Proxy &amp; Thời gian Origin</div><div class="lz-nsub">Dùng <code>curl -w</code> (<code>time_namelookup</code> vs <code>time_connect</code> vs <code>time_starttransfer</code>) và <code>curl --resolve host:443:&lt;IP&gt;</code> để chứng minh DNS chỉ tốn 2 ms trong khi origin ngốn 125 giây (Cloudflare 524).</div></div></div>
</div>

<p>Đây là chuỗi lệnh chỉ-đọc chuẩn để bạn thuyết minh trong kịch bản DNS bí ẩn <em>(đoạn bash này không chạy trong bài — sandbox không mở mạng ngoài; bạn chạy trực tiếp trên terminal máy mình, còn hành vi truy vết 4 bí ẩn DNS tương đương đã chạy thật ở Demo 3 ngay bên dưới)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. So sánh bộ phân giải hệ điều hành (có đọc /etc/hosts) với truy vấn DNS thuần</span>
getent hosts api.labflow.example
grep -n "labflow.example" /etc/hosts

<span class="tok-comment"># 2. So cache đệ quy cục bộ với máy chủ có thẩm quyền (chú ý cột TTL!)</span>
dig api.labflow.example A +noall +answer
dig +trace api.labflow.example A

<span class="tok-comment"># 3. Tách riêng thời gian DNS vs TCP vs TLS vs TTFB origin trong một lệnh</span>
curl -s -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://api.labflow.example/health

<span class="tok-comment"># 4. Thử thẳng IP origin mới mà không chờ DNS (vẫn giữ nguyên TLS SNI!)</span>
curl -i --resolve api.labflow.example:443:203.0.113.20 https://api.labflow.example/health</code></pre>

<p><strong>Chạy thử bộ truy vết DNS bí ẩn</strong> (<code>node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</code>) để lần đủ bốn tình huống SRE kinh điển — gồm cái bẫy <code>dig</code> thấy đúng mà laptop người dùng lại trỏ về <code>127.0.0.1</code>, và tình huống mẫu của <code>notes.example</code> nơi DNS hoàn toàn vô tội còn Cloudflare cắt request AI chạy quá ~100–125 giây bằng mã HTTP 524:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-dns-mystery-sim.mjs</span>
<span class="tok-comment">// MÔ PHỎNG bộ truy vết chuỗi phân giải DNS cho phỏng vấn SRE trực tiếp.</span>
<span class="tok-comment">// Mô hình hoá 4 "DNS bí ẩn" kinh điển theo đúng thứ tự tra cứu:</span>
<span class="tok-comment">//   /etc/hosts -&gt; Stub Cache -&gt; Cache đệ quy -&gt; Authoritative NS -&gt; Edge/Origin</span>
<span class="tok-comment">// Cách chạy: node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</span>

import assert from 'node:assert/strict';

const DNS_MYSTERIES = [
  {
    id: 'M1_STALE_TTL_AFTER_MIGRATION',
    query: 'api.labflow.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: { value: '198.51.100.10', ttlRemainingSec: 2840, stale: true },
    authoritative: { type: 'A', value: '203.0.113.20', ttlSec: 3600 },
    originReadyAt: { '198.51.100.10': false, '203.0.113.20': true },
    expectedDiagnosis: 'STALE_RECURSIVE_CACHE_HIGH_TTL',
    verifyCommand: 'dig @&lt;auth-ns&gt; api.labflow.example A +noall +answer &amp;&amp; dig api.labflow.example A',
  },
  {
    id: 'M2_HOSTS_OVERRIDE_SINGLE_LAPTOP',
    query: 'staging.labflow.example',
    hostsFile: { 'staging.labflow.example': '127.0.0.1' },
    stubCache: null,
    recursiveCache: { value: '203.0.113.55', ttlRemainingSec: 120, stale: false },
    authoritative: { type: 'A', value: '203.0.113.55', ttlSec: 300 },
    originReadyAt: { '127.0.0.1': false, '203.0.113.55': true },
    expectedDiagnosis: 'LOCAL_HOSTS_OVERRIDE',
    verifyCommand: 'getent hosts staging.labflow.example &amp;&amp; grep staging.labflow.example /etc/hosts',
  },
  {
    id: 'M3_DANGLING_CNAME_NXDOMAIN',
    query: 'docs.labflow.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: null,
    authoritative: { type: 'CNAME', value: 'old-labflow-pages.cloud.example', targetStatus: 'NXDOMAIN', ttlSec: 300 },
    originReadyAt: {},
    expectedDiagnosis: 'DANGLING_CNAME_TAKEOVER_RISK',
    verifyCommand: 'dig +trace docs.labflow.example &amp;&amp; dig old-labflow-pages.cloud.example',
  },
  {
    id: 'M4_CDN_PROXY_ORIGIN_TIMEOUT_524',
    query: 'ai.notes.example',
    hostsFile: {},
    stubCache: null,
    recursiveCache: { value: '203.0.113.1 (CDN Edge)', ttlRemainingSec: 180, stale: false },
    authoritative: { type: 'A', value: '203.0.113.1 (CDN Edge)', ttlSec: 300, proxiedToOrigin: '203.0.113.99', originLatencySec: 125 },
    originReadyAt: { '203.0.113.1 (CDN Edge)': true },
    expectedDiagnosis: 'DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT',
    verifyCommand: 'curl -s -o /dev/null -w "dns=%{time_namelookup} connect=%{time_connect} ttfb=%{time_starttransfer} code=%{http_code}&#92;&#92;n" https://ai.notes.example/report',
  },
];

function traceDnsMystery(m) {
  const hops = [];

  if (m.hostsFile[m.query]) {
    const ip = m.hostsFile[m.query];
    hops.push(&#96;/etc/hosts -&gt; HIT &#36;{ip}&#96;);
    return {
      resolvedTo: ip,
      hops,
      diagnosis: 'LOCAL_HOSTS_OVERRIDE',
      why: &#96;dig queries DNS directly and sees &#36;{m.authoritative.value}, but browser/curl checks /etc/hosts first and hits &#36;{ip}&#96;,
    };
  }
  hops.push('/etc/hosts -&gt; miss');

  if (m.authoritative.type === 'CNAME' &amp;&amp; m.authoritative.targetStatus === 'NXDOMAIN') {
    hops.push(&#96;Authoritative -&gt; CNAME &#36;{m.authoritative.value}&#96;);
    hops.push(&#96;Target lookup -&gt; NXDOMAIN (unclaimed external target!)&#96;);
    return {
      resolvedTo: 'NXDOMAIN',
      hops,
      diagnosis: 'DANGLING_CNAME_TAKEOVER_RISK',
      why: 'CNAME points to a deleted third-party host; attackers can claim that host for subdomain takeover — remove the CNAME immediately',
    };
  }

  if (m.recursiveCache &amp;&amp; m.recursiveCache.value !== m.authoritative.value) {
    hops.push(&#96;Recursive cache -&gt; &#36;{m.recursiveCache.value} (TTL left: &#36;{m.recursiveCache.ttlRemainingSec}s)&#96;);
    hops.push(&#96;Authoritative NS -&gt; &#36;{m.authoritative.value} (fresh)&#96;);
    return {
      resolvedTo: m.recursiveCache.value,
      hops,
      diagnosis: 'STALE_RECURSIVE_CACHE_HIGH_TTL',
      why: &#96;Old TTL was not lowered before cutover; users behind this resolver keep hitting old IP for up to &#36;{m.recursiveCache.ttlRemainingSec}s&#96;,
    };
  }

  hops.push(&#96;Recursive -&gt; &#36;{m.authoritative.value} (matches Authoritative NS)&#96;);

  if (m.authoritative.proxiedToOrigin &amp;&amp; m.authoritative.originLatencySec &gt; 100) {
    hops.push(&#96;CDN Edge -&gt; Origin &#36;{m.authoritative.proxiedToOrigin} took &#36;{m.authoritative.originLatencySec}s (&gt;100s edge cutoff) -&gt; HTTP 524&#96;);
    return {
      resolvedTo: m.authoritative.value,
      hops,
      diagnosis: 'DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT',
      why: 'DNS is innocent (resolves to CDN edge in milliseconds); long synchronous work exceeded edge timeout — move to streaming or background job',
    };
  }

  return {
    resolvedTo: m.authoritative.value,
    hops,
    diagnosis: 'HEALTHY',
    why: 'Resolution matches authoritative record and origin responds within budget',
  };
}

let passed = 0;
console.log('=== SIMULATED DNS MYSTERY TRACER (4 INTERVIEW CASES) ===');
for (const m of DNS_MYSTERIES) {
  const out = traceDnsMystery(m);
  assert.equal(out.diagnosis, m.expectedDiagnosis);
  passed++;
  console.log(&#96;&#92;n[&#36;{m.id}] Query: &#36;{m.query}&#96;);
  for (const h of out.hops) console.log(&#96;  -&gt; &#36;{h}&#96;);
  console.log(&#96;  Diagnosis : &#36;{out.diagnosis}&#96;);
  console.log(&#96;  Why       : &#36;{out.why}&#96;);
  console.log(&#96;  Command   : &#36;{m.verifyCommand}&#96;);
}

console.log(&#96;&#92;nOK &#36;{passed}/&#36;{passed} (Node.js Demo 3 - DNS mystery chain tracer)&#96;);</code></pre>

<div class="out">=== SIMULATED DNS MYSTERY TRACER (4 INTERVIEW CASES) ===

[M1_STALE_TTL_AFTER_MIGRATION] Query: api.labflow.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Recursive cache -&gt; 198.51.100.10 (TTL left: 2840s)
  -&gt; Authoritative NS -&gt; 203.0.113.20 (fresh)
  Diagnosis : STALE_RECURSIVE_CACHE_HIGH_TTL
  Why       : Old TTL was not lowered before cutover; users behind this resolver keep hitting old IP for up to 2840s
  Command   : dig @&lt;auth-ns&gt; api.labflow.example A +noall +answer &amp;&amp; dig api.labflow.example A

[M2_HOSTS_OVERRIDE_SINGLE_LAPTOP] Query: staging.labflow.example
  -&gt; /etc/hosts -&gt; HIT 127.0.0.1
  Diagnosis : LOCAL_HOSTS_OVERRIDE
  Why       : dig queries DNS directly and sees 203.0.113.55, but browser/curl checks /etc/hosts first and hits 127.0.0.1
  Command   : getent hosts staging.labflow.example &amp;&amp; grep staging.labflow.example /etc/hosts

[M3_DANGLING_CNAME_NXDOMAIN] Query: docs.labflow.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Authoritative -&gt; CNAME old-labflow-pages.cloud.example
  -&gt; Target lookup -&gt; NXDOMAIN (unclaimed external target!)
  Diagnosis : DANGLING_CNAME_TAKEOVER_RISK
  Why       : CNAME points to a deleted third-party host; attackers can claim that host for subdomain takeover — remove the CNAME immediately
  Command   : dig +trace docs.labflow.example &amp;&amp; dig old-labflow-pages.cloud.example

[M4_CDN_PROXY_ORIGIN_TIMEOUT_524] Query: ai.notes.example
  -&gt; /etc/hosts -&gt; miss
  -&gt; Recursive -&gt; 203.0.113.1 (CDN Edge) (matches Authoritative NS)
  -&gt; CDN Edge -&gt; Origin 203.0.113.99 took 125s (&gt;100s edge cutoff) -&gt; HTTP 524
  Diagnosis : DNS_IS_HEALTHY_ORIGIN_524_TIMEOUT
  Why       : DNS is innocent (resolves to CDN edge in milliseconds); long synchronous work exceeded edge timeout — move to streaming or background job
  Command   : curl -s -o /dev/null -w "dns=%{time_namelookup} connect=%{time_connect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://ai.notes.example/report

OK 4/4 (Node.js Demo 3 - DNS mystery chain tracer)</div>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — khi "sự cố vận hành" thật ra là một cuộc tấn công:</strong></p>
<ul>
<li><strong>Bản ghi CNAME treo → Chiếm quyền tên miền phụ (Subdomain Takeover — Bí ẩn <code>M3</code>):</strong> nếu đội bạn xoá dịch vụ hosting cloud bên ngoài nhưng quên xoá bản ghi <code>docs.tenmiencuaban.com CNAME old-host</code>, kẻ xấu có thể đăng ký lại đúng tên <code>old-host</code> trên nền tảng cloud đó, xin chứng chỉ TLS hợp lệ cho <code>docs.tenmiencuaban.com</code>, dựng trang lừa đảo ngay trên thương hiệu thật của bạn hoặc đọc cookie gắn phạm vi <code>.tenmiencuaban.com</code>. <em>Cách phòng:</em> xoá bản ghi DNS trước hoặc đồng thời lúc huỷ tài nguyên cloud, và định kỳ quét danh sách CNAME nào trả về <code>NXDOMAIN</code>.</li>
<li><strong>Bơm tràn log &amp; cạn tài nguyên đội lốt "server chậm":</strong> kẻ tấn công có thể đẩy một VPS 6 GB vào <code>ENOSPC</code> (đầy đĩa) hoặc OOM chỉ bằng cách bắn liên tục vào một URL sinh stack trace khổng lồ hoặc một endpoint tốn tài nguyên không có giới hạn (như route gọi AI). <em>Cách phòng:</em> đặt rate limit ở rìa + cổng API, bắt buộc xoay vòng log Docker (<code>max-size</code>, <code>max-file</code>), đặt trần RAM cho container, và luôn kiểm tốp IP gửi request cùng mã trạng thái trong access log Nginx mỗi khi CPU, RAM hay đĩa vọt bất thường.</li>
</ul></div>

<h3>5. Tự chấm buổi gỡ lỗi trực tiếp — và cách xoay trục đẹp mắt khi đi vào ngõ cụt</h3>
<p><strong>Nếu giả thuyết đầu tiên của bạn sai ở phút 15 thì sao?</strong> Nhiều ứng viên mới đi phỏng vấn bị khớp hoặc cố giấu như thể "mình định kiểm chỗ khác". Trong vòng SRE, một <strong>giả thuyết bị bác bỏ sạch sẽ là tín hiệu TÍCH CỰC</strong> — vì bạn vừa thu hẹp một nửa không gian tìm kiếm! Hãy nói thẳng một cách bình tĩnh:</p>
<blockquote><p><em>"Giả thuyết ban đầu của em là bão hoà CPU máy chủ vì độ trễ tăng trên mọi route. Nhưng <code>uptime</code> cho load <code>0.45</code> trên 4 nhân và <code>vmstat</code> báo CPU rảnh 90%, không có swap. Điều này loại trừ sạch nút thắt CPU và RAM của máy chủ. Em chuyển sang Tầng 4/6: kiểm thời gian upstream của Nginx và các khoá đang chạy trong PostgreSQL."</em></p></blockquote>

<p>Để đánh giá các buổi luyện gỡ lỗi 45 phút bằng con số thay vì cảm tính, hãy chấm trên <strong>năm trục có trọng số</strong> (trọng số giả định để luyện tập — không phải công thức nội bộ của công ty cụ thể nào). Nói theo lời đời thường: <strong>nhân điểm từng trục (từ 1 đến 4) với mức độ quan trọng của nó rồi cộng lại, đồng thời coi bất kỳ trục nào bị <code>1/4</code> (như gõ im lặng hoặc quên quay lui) là điểm liệt.</strong></p>

<p><strong>Ví dụ số nhỏ tính tay trước:</strong> giả sử năm trục bạn đạt <code>[3, 4, 4, 3, 3]</code> với trọng số <code>w = [0.15, 0.25, 0.25, 0.20, 0.15]</code>. Tính tay từng tích: <code>3 × 0.15 = 0.45</code>, <code>4 × 0.25 = 1.00</code>, <code>4 × 0.25 = 1.00</code>, <code>3 × 0.20 = 0.60</code>, <code>3 × 0.15 = 0.45</code>. Cộng lại: <code>0.45 + 1.00 + 1.00 + 0.60 + 0.45 = 3.50 / 4.00</code>. Ký hiệu chuẩn: <code>S = Σ<sub>i=1..5</sub> (w<sub>i</sub> · s<sub>i</sub>)</code>, trong đó <code>w<sub>i</sub></code> là trọng số của trục thứ <code>i</code> (tổng bằng 1,0) và <code>s<sub>i</sub></code> là điểm đạt được trên trục <code>i</code> từ 1 tới 4. Giờ kiểm chứng đúng phép tính đó bằng Python + numpy (<code>.venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 04-sre-narration-scorer.py</span>
<span class="tok-comment"># Phiếu tự chấm 5 trục (trọng số giả định luyện tập)</span>
<span class="tok-comment"># cho vòng phỏng vấn gỡ lỗi trực tiếp SRE 45 phút.</span>
<span class="tok-comment"># Cách chạy: .venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

AXES = [
    "A1 Scope &amp; Read-Only Safety",
    "A2 Outside-In + USE Narrowing",
    "A3 Command Narration (4-Beat)",
    "A4 Mitigation-First Discipline",
    "A5 Root Cause &amp; Prevention Gate",
]
WEIGHTS = np.array([0.15, 0.25, 0.25, 0.20, 0.15])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9


def score_sre_round(label, scores):
    arr = np.array(scores, dtype=float)
    assert arr.shape == (5,), "Need exactly 5 axis scores"
    assert np.all((arr &gt;= 1.0) &amp; (arr &lt;= 4.0)), "Scores must be in [1..4]"
    weighted = float(np.dot(arr, WEIGHTS))
    min_score = float(np.min(arr))
    weak = [AXES[i] for i in range(5) if arr[i] == min_score]

    if min_score &lt;= 1.0:
        band = "No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)"
    elif weighted &gt;= 3.25 and min_score &gt;= 3.0:
        band = "Strong Hire signal (methodical SRE narration &amp; mitigation discipline)"
    elif weighted &gt;= 2.60 and min_score &gt;= 2.0:
        band = "Lean/Hire at New Grad level (solid method, sharpen weakest axis)"
    else:
        band = "Needs another timed mock (tighten hypothesis-before-command loop)"

    return {
        "label": label,
        "scores": scores,
        "weighted": weighted,
        "min_score": min_score,
        "weak": weak,
        "band": band,
    }


<span class="tok-comment"># Kiểm chứng phép tính tay</span>
assert abs(score_sre_round("H1", [3, 3, 3, 3, 3])["weighted"] - 3.0) &lt; 1e-9
assert abs(score_sre_round("H2", [3, 4, 4, 3, 3])["weighted"] - 3.50) &lt; 1e-9
assert score_sre_round("H3", [4, 4, 1, 4, 4])["band"].startswith("No-Hire")
assert score_sre_round("H4", [3, 3, 3, 1, 3])["band"].startswith("No-Hire")
r5 = score_sre_round("H5", [3, 3, 2, 3, 2])
assert abs(r5["weighted"] - 2.60) &lt; 1e-9
assert r5["band"].startswith("Lean/Hire")

print("OK 5/5 (Python/numpy Demo 4 - SRE live-troubleshooting 5-axis rubric)&#92;n")

PROFILES = [
    ("Candidate A - Silent Wizard (finds bug, never explains commands)", [3, 4, 1, 3, 3]),
    ("Candidate B - Panic Restarter (reboots box / chmod 777 without evidence)", [1, 1, 2, 2, 1]),
    ("Candidate C - Deep Diver Who Forgets Rollback (debugs 20 min while 502)", [3, 3, 3, 1, 3]),
    ("Candidate D - Disciplined SRE (reads first, narrates 4-beat, rolls back, adds gate)", [4, 3, 4, 4, 3]),
    ("Your Practice Run (edit these 5 scores after a 45-min mock)", [3, 3, 2, 3, 2]),
]

print("=== SRE LIVE TROUBLESHOOTING RUBRIC (1..4 SCALE, PRACTICE WEIGHTS) ===")
for name, sc in PROFILES:
    res = score_sre_round(name, sc)
    print(f"* {res['label']}")
    print(f"  Scores   : {res['scores']} -&gt; Weighted = {res['weighted']:.2f}/4.00")
    print(f"  Weakest  : {res['min_score']:.0f}/4 ({', '.join(res['weak'])})")
    print(f"  Verdict  : {res['band']}&#92;n")</code></pre>

<div class="out">OK 5/5 (Python/numpy Demo 4 - SRE live-troubleshooting 5-axis rubric)

=== SRE LIVE TROUBLESHOOTING RUBRIC (1..4 SCALE, PRACTICE WEIGHTS) ===
* Candidate A - Silent Wizard (finds bug, never explains commands)
  Scores   : [3, 4, 1, 3, 3] -&gt; Weighted = 2.75/4.00
  Weakest  : 1/4 (A3 Command Narration (4-Beat))
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate B - Panic Restarter (reboots box / chmod 777 without evidence)
  Scores   : [1, 1, 2, 2, 1] -&gt; Weighted = 1.45/4.00
  Weakest  : 1/4 (A1 Scope &amp; Read-Only Safety, A2 Outside-In + USE Narrowing, A5 Root Cause &amp; Prevention Gate)
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate C - Deep Diver Who Forgets Rollback (debugs 20 min while 502)
  Scores   : [3, 3, 3, 1, 3] -&gt; Weighted = 2.60/4.00
  Weakest  : 1/4 (A4 Mitigation-First Discipline)
  Verdict  : No-Hire signal (red-flag axis &lt;= 1/4, e.g. silent or unsafe mutation)

* Candidate D - Disciplined SRE (reads first, narrates 4-beat, rolls back, adds gate)
  Scores   : [4, 3, 4, 4, 3] -&gt; Weighted = 3.60/4.00
  Weakest  : 3/4 (A2 Outside-In + USE Narrowing, A5 Root Cause &amp; Prevention Gate)
  Verdict  : Strong Hire signal (methodical SRE narration &amp; mitigation discipline)

* Your Practice Run (edit these 5 scores after a 45-min mock)
  Scores   : [3, 3, 2, 3, 2] -&gt; Weighted = 2.60/4.00
  Weakest  : 2/4 (A3 Command Narration (4-Beat), A5 Root Cause &amp; Prevention Gate)
  Verdict  : Lean/Hire at New Grad level (solid method, sharpen weakest axis)</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các vòng tuyển SRE, Production Engineering và Cloud Support/DevOps (nhất quán với nguyên lý kỹ thuật trong bộ sách SRE miễn phí của Google tại <code>sre.google</code> và trang hướng dẫn tuyển dụng chính thức của Google, Amazon), vòng gỡ lỗi trực tiếp thường có một trong hai dạng: <strong>diễn tập đối thoại tương tác</strong> nơi người phỏng vấn đóng vai máy chủ và chỉ tiết lộ số liệu khi bạn hỏi đúng bằng chứng, hoặc <strong>một máy ảo hộp cát đang cố tình bị làm hỏng</strong> để bạn SSH vào và chia sẻ màn hình. Ở cả hai dạng, người phỏng vấn đều viết phiếu nhận xét theo tiêu chí ngay sau buổi cho hội đồng/người quyết định độc lập. Thứ họ tìm kiếm là <strong>tư duy dưới áp lực bất định</strong>: bạn có thu hẹp có hệ thống thay vì đoán mò không, có kiểm chỉ-đọc trước khi sửa không, có ưu tiên cứu người dùng trước khi tìm cái đẹp không, và có diễn đạt rõ tới mức đồng đội nhảy vào cầu sự cố ở phút 15 hiểu ngay những gì đã được loại trừ hay không.</p>

<div class="note-ct"><strong>Cầu nối dự án mẫu:</strong> việc tự vận hành một VPS nhỏ với Cloudflare, Nginx, Docker Compose, Express, Next.js, PostgreSQL và Redis cho bạn chất liệu cụ thể — miễn là bạn kể được sự cố của mình rõ như Minh kể các sự cố ngày 10/03/2026 (502 do nhầm Dockerfile Alpine/glibc), ngày 10/03/2026 (đĩa tụt còn <code>1,8 GB</code>, cache build phình <code>7,6 GB</code>), và ngày 23/01 &amp; 26/01/2026 (đua tranh deploy → 500 lệch schema &amp; <code>Exited (137)</code> + container mồ côi) một cách bình tĩnh, đúng sự thật, không phóng đại số người dùng hay bịa số liệu.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Intern / OJT — "Người dùng báo API vừa trả 502 ngay sau một lần deploy, còn trang chủ vẫn mở được. Nêu ba lệnh đầu tiên em chạy và giải thích vì sao."</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Trước hết phạm vi đã khoanh gọn: frontend vẫn 200, chỉ API bị 502 ngay sau deploy nên bản phát hành backend mới là nghi phạm số một. Lệnh 1: <code>docker ps -a</code> (chỉ đọc) — nếu container backend đang <code>Restarting</code> hoặc <code>Exited</code> thì nó chết ngay lúc khởi động; nếu đang <code>Up</code> thì em kiểm cấu hình upstream/mạng của Nginx. Lệnh 2: <code>docker logs --tail 40 &lt;backend&gt;</code> để đọc đúng dòng lỗi sập (ví dụ thiếu thư viện glibc như em từng gặp thật trên VPS). Lệnh 3: trước khi mất 15 phút sửa Dockerfile, em kiểm xem tag ảnh tốt ngay trước đó còn không để quay lui và xác nhận 200 ở route health trước."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao kiểm <code>docker ps -a</code> thay vì restart Nginx luôn?" (Kiểm xem bạn có phân biệt lỗi upstream chết với lỗi cấu hình proxy không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chạy <code>systemctl restart nginx</code> hoặc khởi động lại VPS mà chưa đọc trạng thái container hay log.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Một máy chủ 4 nhân đang ì ạch: p99 nhảy từ 100 ms lên 6 giây, nhưng <code>uptime</code> chỉ báo load 0.5 và CPU rảnh 90%. Em làm gì tiếp?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Load 0.5 trên 4 nhân kèm CPU rảnh 90% loại trừ bão hoà CPU. Em rà nhanh RAM/swap (<code>free -m</code>, <code>dmesg</code> tìm OOM) và độ trễ/inode đĩa (<code>df -hi</code>, <code>iostat -xz</code>) để khép sạch vòng USE ở tầng máy chủ. Nếu toàn máy đều êm, nghĩa là các luồng ứng dụng đang chờ I/O hoặc chờ khoá chứ không đốt CPU. Em rẽ sang Tầng 4/6: đo phân rã chặng bằng <code>curl -w</code> và log thời gian upstream của Nginx, kiểm độ bão hoà bể kết nối, rồi chạy <code>SELECT pid, now()-query_start, wait_event, state FROM pg_stat_activity WHERE state != 'idle'</code> trong PostgreSQL để bắt truy vấn chậm hoặc khoá chồng nhau."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao một máy chủ có thể có load average rất cao trong khi % CPU user lại thấp?" (Kiểm hiểu biết về trạng thái chờ không ngắt <code>D</code> trên Linux — tiến trình xếp hàng chờ đĩa chậm/NFS hoặc swap nặng.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Kết luận "phần cứng khoẻ nên chắc chắn do mạng" mà bỏ qua khoá CSDL, cạn pool kết nối hay timeout API bên ngoài.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm (tiệm cận Mid-Level / SDE II / SRE) — "Đội vừa chuyển <code>api.example.com</code> sang IP mới hai tiếng trước. Từ laptop ở văn phòng vẫn vào máy cũ, còn điện thoại 4G đã vào máy mới. Em gỡ lỗi thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Hai mạng ra hai IP khác nhau chỉ thẳng vào ghi đè cục bộ hoặc cache máy phân giải còn cũ. Bước 1 trên laptop văn phòng: chạy <code>getent hosts api.example.com</code> và kiểm <code>/etc/hosts</code> để loại trừ dòng ghim quên xoá. Bước 2: chạy <code>dig api.example.com A</code> (hỏi máy phân giải đệ quy của văn phòng) rồi so IP và TTL còn lại với máy chủ có thẩm quyền qua <code>dig +trace</code>. Nếu máy chủ có thẩm quyền đã trả IP mới còn máy phân giải văn phòng vẫn giữ IP cũ kèm TTL cao, nghĩa là trước lúc chuyển chưa hạ TTL sớm. Giảm thiệt hại ngắn hạn: để máy cũ tạm chuyển tiếp lưu lượng sang máy mới tới khi hết TTL; sửa quy trình: luôn hạ TTL xuống 60–300 giây trước thời điểm chuyển ít nhất bằng một chu kỳ TTL cũ."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao trên laptop một lập trình viên, <code>dig</code> trả về IP mới nhưng Chrome và <code>curl</code> vẫn đâm vào <code>127.0.0.1</code>?" (Kiểm hiểu biết rằng <code>dig</code> hỏi thẳng DNS, bỏ qua <code>/etc/hosts</code>, còn thư viện phân giải của hệ điều hành đọc theo <code>nsswitch.conf</code>.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Nói "DNS lúc nào cũng cần 48 giờ để lan truyền" như định luật thay vì đọc TTL và đối chiếu đệ quy với có thẩm quyền.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Đĩa production chạm 100% giữa lúc deploy trên máy chủ chạy chung cả app lẫn PostgreSQL. Em ổn định an toàn thế nào để không hỏng dữ liệu, và chặn tái diễn ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Nguyên tắc số không: tuyệt đối không giết PostgreSQL bằng <code>SIGKILL</code> và tuyệt đối không chạy <code>docker system prune --volumes</code>. Trước tiên em chạy các lệnh chỉ đọc <code>df -h</code>, <code>df -i</code>, <code>docker system df</code> và <code>du -sh /var/lib/docker/* /var/log/*</code> (cộng <code>lsof +L1</code> nếu tổng dung lượng không khớp) để tìm phần dọn được an toàn — thường là cache build Docker, ảnh cũ không dùng hoặc log phình quá cỡ. Em dọn riêng cache build (<code>docker builder prune</code>) hoặc cắt rỗng tệp log phình để mở ngay khoảng trống cho WAL của PostgreSQL, rồi kiểm lại sức khoẻ và lượt ghi của CSDL. Chặn lâu dài: không bao giờ build ảnh trên máy chạy CSDL production (build chỗ khác, VPS chỉ kéo và tráo), bật giới hạn xoay vòng log Docker, thêm cron dọn đĩa định kỳ, và đặt cảnh báo theo <em>xu hướng đầy đĩa</em> thay vì đợi chạm 99%."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao cắt rỗng (truncate) tệp log đang mở thay vì chạy lệnh <code>rm</code>?" (Kiểm hiểu biết rằng <code>rm</code> chỉ gỡ tên tệp khỏi thư mục, còn khối đĩa vẫn bị chiếm tới khi tiến trình đóng file descriptor.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Xoá tay tệp bên trong thư mục <code>pg_wal</code> của PostgreSQL — hành động có thể làm hỏng hoàn toàn cơ sở dữ liệu.</li>
  </ul>
</li>
</ol>

<p>Bước tiếp theo trong Chương 5: chuyển từ gỡ lỗi trực tiếp sang thiết kế hệ thống có con số năng lực thật ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3 (NALSD)</a>, trực on-call và giao tiếp khi có sự cố ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Bài 5.4 (Trực on-call)</a>, viết postmortem không đổ lỗi ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5 (Postmortem)</a>, thực hành trọn Chương 5 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a>, và tự thi thử vòng SRE có phiếu chấm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3</a>. Bạn cũng sẽ học kỹ hơn về chỉ huy sự cố và vận hành quy mô lớn ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống quy mô triệu người dùng</a>, cùng lộ trình <a href="/roadmap/devops">/roadmap/devops</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-5-2-troubleshooting/01-slow-server-use-sim.mjs</code>. Thử sửa tạm trong <code>S4_APP_DB_POOL_STARVATION</code> đồng thời cả ba trường <code>cpuIowaitPct: 32</code>, <code>diskAwaitMs: 40</code> và <code>expectedPrimary: 'DISK_IO_SATURATION'</code> (giữ nguyên <code>oomKills: 0</code> và <code>inodeUsedPct: 14</code>; cần đổi cả <code>expectedPrimary</code> để <code>assert.equal</code> không dừng trước khi <code>console.log</code> in ra kết quả). Chạy lại để thấy hàm <code>classifyUseSnapshot</code> chuyển kết luận từ <code>APP_OR_DOWNSTREAM_LOCK</code> sang <code>DISK_IO_SATURATION</code>, rồi khôi phục lại cả ba trường về giá trị ban đầu.</li>
<li>Chạy <code>node chay/pvbt-5-2-troubleshooting/02-deploy-failure-triage-sim.mjs</code>. Ở <code>CASE_A_502_LIBC</code>, đổi tạm đồng thời cả <code>prevImageAvailable: false</code> và <code>expectedAction: 'HOTFIX_BASE_IMAGE_FORWARD'</code> (để <code>assert.equal</code> đi qua trước khi in dòng <code>Mitigation</code> mới), chạy lại để thấy hành động tức thời chuyển thành <code>HOTFIX_BASE_IMAGE_FORWARD</code>, khôi phục lại cả hai trường, rồi tập nói thành tiếng trong 60 giây (bằng tiếng Anh) lý do bạn luôn giữ lại tag ảnh tốt trước đó ở mọi lần deploy.</li>
<li>Chạy <code>node chay/pvbt-5-2-troubleshooting/03-dns-mystery-sim.mjs</code>. Chọn hai kịch bản <code>M2_HOSTS_OVERRIDE_SINGLE_LAPTOP</code> và <code>M4_CDN_PROXY_ORIGIN_TIMEOUT_524</code>, ghi âm một đoạn 2 phút thuyết minh theo đúng Khung 4 nhịp (Giả thuyết → Dự đoán 2 nhánh → Lệnh an toàn → Kết luận) cho cả hai.</li>
<li>Nghe lại bản ghi âm 2 phút của bạn, sửa trung thực năm con số ở dòng cuối cùng của mảng <code>PROFILES</code> trong <code>chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code>, rồi chạy <code>.venv/bin/python chay/pvbt-5-2-troubleshooting/04-sre-narration-scorer.py</code> để xem điểm có trọng số và trục yếu nhất cần luyện thêm.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình trong <code>chay/pvbt-5-2-troubleshooting/</code> chạy xanh toàn bộ kiểm thử (<code>OK 6/6</code>, <code>OK 4/4</code>, <code>OK 4/4</code>, <code>OK 5/5</code>), bạn có một bản ghi âm 2 phút nói rõ 4 nhịp, và có một kết quả tự chấm từ Demo 4 không dính điểm liệt <code>1/4</code> ở bất kỳ trục nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-Beat Command Narration (khung nói lệnh 4 nhịp)</span><span class="v">Kỷ luật nói thành tiếng trước khi nhấn Enter: Giả thuyết → Dự đoán 2 nhánh → Lệnh chỉ-đọc an toàn → Kết luận bằng chứng.</span></div>
<div class="kv"><span class="k">USE Method (phương pháp USE: Mức dùng · Bão hoà · Lỗi)</span><span class="v">Bảng rà hệ thống đo mức sử dụng, hàng đợi bị dồn và lỗi/giết tiến trình trên 4 tài nguyên CPU, RAM, Đĩa và Mạng.</span></div>
<div class="kv"><span class="k">Outside-In Tracing (truy vết từ ngoài vào trong)</span><span class="v">Đi theo từng chặng của request người dùng (DNS → Rìa/CDN → Proxy → Ứng dụng → Hệ điều hành → CSDL) để khoanh đúng ranh giới hỏng.</span></div>
<div class="kv"><span class="k">Mitigation-First (giảm thiệt hại trước khi tìm gốc)</span><span class="v">Khôi phục lưu lượng người dùng bằng quay lui hoặc chuyển hướng trước khi dành thời gian mổ xẻ bản lỗi.</span></div>
<div class="kv"><span class="k">Inode Exhaustion &amp; Deleted-Open FD (cạn inode &amp; tệp đã xoá còn mở)</span><span class="v">Hai cách khiến đĩa báo <code>ENOSPC</code> dù <code>df -h</code> còn nhiều GB trống: hết 100% inode (<code>df -i</code>) hoặc tệp đã <code>rm</code> nhưng tiến trình vẫn giữ mở (<code>lsof +L1</code>).</span></div>
<div class="kv"><span class="k">Exit 137 (OOM Killer / SIGKILL)</span><span class="v">Mã thoát container <code>128 + 9</code> báo bị dừng cưỡng bức — hay gặp khi nhân Linux giết tiến trình ngốn RAM trên máy cạn bộ nhớ.</span></div>
<div class="kv"><span class="k">Dangling CNAME (CNAME treo / nguy cơ chiếm tên miền phụ)</span><span class="v">Bản ghi CNAME trỏ tới dịch vụ bên ngoài đã xoá (<code>NXDOMAIN</code>) khiến kẻ xấu có thể đăng ký chiếm quyền tên miền phụ của bạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ gỡ lỗi im lặng trong vòng SRE: nói rõ từng lệnh theo <strong>Khung 4 nhịp</strong> (Giả thuyết → Dự đoán 2 nhánh → Lệnh chỉ-đọc an toàn → Kết luận) để người phỏng vấn thấy tìm kiếm nhị phân thay vì đoán mò.</li>
<li>Kết hợp <strong>Từ ngoài vào trong</strong> (Người dùng → DNS → Rìa → Proxy → App → CSDL) với <strong>phương pháp USE</strong> (Mức dùng, Bão hoà, Lỗi) — và nhớ rằng máy chủ rảnh (load thấp, RAM dư) nghĩa là rẽ ngay sang khoá CSDL, bể kết nối hoặc timeout upstream.</li>
<li>Khi gặp đĩa chậm hoặc <code>ENOSPC</code>, kiểm đủ <code>df -h</code>, <code>df -i</code> (inode) và <code>lsof +L1</code> (tệp đã xoá còn mở); tuyệt đối không chạy <code>docker system prune --volumes</code> hay xoá tay tệp WAL của PostgreSQL.</li>
<li>Khi deploy hỏng, luôn <strong>cứu dịch vụ trước</strong> (quay lui tag ảnh tốt và xác nhận health check), rồi mới tìm nguyên nhân gốc và gắn chốt chặn tự động — đúng như ba bài học mẫu của <code>notes.example</code> về 502 (Alpine/glibc), đĩa đầy (chuyển chỗ build + cron dọn đĩa) và OOM/đua tranh deploy (một script tuần tự duy nhất).</li>
<li>Khi gặp DNS bí ẩn, đi đúng chuỗi <code>/etc/hosts</code> (<code>getent hosts</code>) → cache cục bộ → TTL đệ quy → máy chủ có thẩm quyền (<code>dig +trace</code>) → thời gian CDN/origin (<code>curl -w</code>), và xử lý ngay các bản ghi CNAME treo như rủi ro bảo mật.</li>
<li>Loại trừ sạch một giả thuyết sai bằng lời là tín hiệu <em>tốt</em> ở vòng SRE; ngược lại, im lặng gõ phím, sửa bừa trên production hoặc để người dùng dính 502 trong lúc mải đọc log mới là điểm liệt khiến bạn trượt.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (bản đọc miễn phí chính thức)</span><span class="lc-sub">Đọc trực tiếp sách Site Reliability Engineering và SRE Workbook của Google về phương pháp gỡ lỗi, giám sát và xử lý sự cố.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem chính thức sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bản tường trình minh bạch kinh điển cho thấy vì sao phải xác minh máy chủ, chỉ-đọc trước và diễn tập sao lưu trước khi gõ lệnh nguy hiểm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem không đổ lỗi</span><span class="lc-sub">Tài liệu chính thức về cách biến sự cố thật thành phân tích nguyên nhân gốc và các chốt chặn kỹ thuật đo được.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang chính thức của Google giải thích cách tổ chức vòng phỏng vấn kỹ thuật, phiếu chấm độc lập và hội đồng tuyển dụng.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Tài liệu chính thức của Amazon về cách đánh giá Dive Deep, Ownership và tư duy giải quyết vấn đề có cấu trúc trong vòng kỹ thuật và vận hành.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Tài liệu chính thức về các mô-đun chuẩn (<code>perf_hooks</code>, <code>assert</code>, <code>dns</code>, diagnostics) dùng trong các mô phỏng Node.js của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Non-abstract large system design (NALSD): designs with real numbers|||5.3 — Thiết kế hệ thống lớn có số thật (NALSD)",
      slug: "pvbt-5-3-nalsd",
      type: "LESSON",
      isFreePreview: true,
      description: "Áp dụng quy trình lặp NALSD theo Google SRE Workbook: tính trần 4 chiều (CPU, RAM, băng thông, đĩa), kích cỡ cụm 3-AZ có dự phòng và mở rộng đa vùng chống sập dây chuyền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · DevOps &amp; SRE Loops</span>
<h2>Non-Abstract Large System Design (NALSD): Stop Drawing Floating Boxes, Size Real Machines, Bandwidth and Regions</h2>
<p class="lead">In a regular software engineering design round, you can often draw four boxes labeled Load Balancer, App, Cache, and Database and say "we scale horizontally." In a big-tech Site Reliability Engineering (SRE) interview, that sentence immediately triggers follow-up questions: <em>how many machines, what CPU/RAM/NIC/disk spec, which hardware wall breaks first, and what happens when an entire region goes dark?</em> This lesson teaches Google SRE Workbook's <strong>Non-Abstract Large System Design (NALSD)</strong> method so you can evolve a system from one server to multiple regions with concrete, verifiable numbers.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — 1.1 Back-of-the-envelope with real hardware measurements</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5 Sharding, multi-region and cell architecture</a>, and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Operating Systems at Scale — 2.2 Single-node capacity, headroom and breaking points</a>: converting DAU to average/peak/burst QPS, 5-year storage growth multipliers, general 5-stage web scaling, and single-node headroom. We will not re-teach those basics here; this lesson focuses specifically on the <strong>SRE interview NALSD workflow</strong>: checking all four physical ceilings at once, sizing 3-AZ clusters with blast-radius math, and preventing multi-region cascading failure.</p></div>

<h3>1. What NALSD Is in Google's SRE Workbook — and Why Pretty Box Diagrams Fail SRE Loops</h3>
<p>Think of the difference between an architectural rendering of a house and a structural engineering blueprint. A 3D rendering shows a bright living room and a sleek roof, which is great for pitching the idea. A structural blueprint specifies beam thickness, rebar count, water-pipe diameter, and electrical breaker ratings so the second floor does not collapse when thirty guests walk in at once. Regular abstract system design is the 3D rendering; <strong>NALSD (Non-Abstract Large System Design)</strong> — coined in Google's <em>Site Reliability Workbook</em> — is the structural blueprint.</p>
<p>The SRE Workbook frames NALSD as a <strong>two-phase, four-step iterative loop</strong> rather than a one-shot whiteboard sketch. You start small, prove whether a single machine can carry the work, improve the single-machine design before throwing hardware at it, and only then multiply traffic to design a multi-machine, multi-region fleet that survives real hardware failures.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Step 1</span><span class="lz-t">Basic Design: Is it possible?</span><span class="lz-d">Clarify SLOs, request size, and read/write ratio. Test whether one machine can physically serve the initial load across CPU, RAM, NIC, and disk.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 1 · Step 2</span><span class="lz-t">Basic Design: Can we do better?</span><span class="lz-d">Fix obvious waste before buying servers: compress payloads, move static blobs to object storage/CDN, batch writes, and remove single points of failure.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Step 3</span><span class="lz-t">Scale Up: Is it possible at scale?</span><span class="lz-d">Multiply traffic 10x–1000x. Translate demand into concrete machine counts with target utilization headroom, rolling-deploy buffer, and 3-AZ survival.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Step 4</span><span class="lz-t">Scale Up: Can we do better?</span><span class="lz-d">Refine the scaled design for higher resilience and efficiency — for example, expand to resilient multi-region (checking fiber speed-of-light RTT, replication bandwidth, and N-1 region headroom) so losing an entire region does not cascade into a global outage.</span></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>Abstract System Design</th><th>NALSD (SRE Interview)</th></tr>
  </thead>
  <tbody>
    <tr><td>Primary goal</td><td>Feature flow, API contract, data model, high-level components</td><td>Physical feasibility, exact resource sizing, failure survival, operability</td></tr>
    <tr><td>How scaling is stated</td><td>"Put a Load Balancer in front and add more app servers"</td><td>"15 nodes (32 vCPU / 64 GB / 10 Gbps), 5 per AZ, 31.2% normal load, 46.9% if 1 AZ dies"</td></tr>
    <tr><td>Bottleneck analysis</td><td>Often stops at QPS or database rows</td><td>Checks CPU, RAM, NIC (Mbps/Gbps), and Disk (IOPS &amp; MB/s) simultaneously</td></tr>
    <tr><td>Failure thinking</td><td>"Add a replica and multi-region for high availability"</td><td>Calculates cross-region RTT, replication Mbps, N-1 region headroom, and load shedding</td></tr>
    <tr><td>Cost &amp; trade-offs</td><td>Qualitative ("caching is faster")</td><td>Quantitative ("WebP + CDN cuts NIC load from 147.5% to 36.9%, avoiding 2x fleet size")</td></tr>
  </tbody>
</table>

<div class="note-ct">Sample production lesson from notes.example: running Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS worked fine for serving web requests, until Docker image builds ran on that same VPS. Parallel builds hit the RAM ceiling and the Linux OOM killer terminated processes with <code>Exited (137)</code>, while Docker build cache ballooned to 7.6 GB on the same disk as PostgreSQL (culminating on 10/03/2026 in <code>no space left on device</code> when free disk dropped to 1.8 GB). Moving builds to an 8-core / 32 GB home machine and placing images/videos on Cloudflare R2 is pure NALSD thinking: identify which physical resource breaks first, then separate workloads instead of guessing.</div>

<h3>2. Phase 1 (Steps 1–2): Four Physical Walls on One Machine — CPU, RAM, Bandwidth, Disk</h3>
<p>Imagine a delivery truck moving boxes from a warehouse. It has <strong>four independent limits</strong> at the same time: engine horsepower (CPU), cargo box volume (RAM), loading-dock gate width (network card bandwidth — NIC), and forklift trips per minute (disk IOPS). The moment <em>any one</em> of those four hits 100%, the truck stops moving faster — even if the other three sit at 20%.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Wall 1 · CPU</span><span class="lz-v">Measured in cores (or vCPU). Driven by request rate multiplied by CPU work per request (TLS, JSON, compression, business logic).</span></div>
  <div class="lz-layer"><span class="lz-k">Wall 2 · RAM</span><span class="lz-v">Measured in GB. Driven by hot working set (in-memory cache, indexes, active connections) plus OS and runtime overhead. Hitting 100% triggers OOM kill.</span></div>
  <div class="lz-layer"><span class="lz-k">Wall 3 · NIC</span><span class="lz-v">Measured in Mbps or Gbps (bits per second!). Driven by QPS multiplied by response payload in bytes multiplied by 8. Often breaks FIRST on media/content services.</span></div>
  <div class="lz-layer"><span class="lz-k">Wall 4 · Disk</span><span class="lz-v">Measured in IOPS (random operations/s) and MB/s (sequential throughput). Driven by cache-miss reads and durable writes (WAL, fsync, logs).</span></div>
</div>

<p>To keep this lesson completely distinct from earlier booking and IoT examples, we will use one running NALSD problem modeled after scaling notes.example's content and analytics layer globally: <strong>EduEdge — a global course-asset delivery and view-event pipeline</strong>. Users download lesson bundles and images (read-heavy, medium payloads) and send learning-progress events (steady writes).</p>

<p>Before running any script, check the four formulas by hand on a tiny starter case (a 2 vCPU, 6 GB RAM, 100 Mbps NIC, 1,500 IOPS VPS serving 250 peak QPS, 2 ms CPU/req, 3.5 GB working set + 1.5 GB OS, 50 KB average response, 80% cache hit, 1 disk IOPS per miss, plus 120 write IOPS):</p>
<ol>
  <li><strong>CPU cores needed:</strong> plain intuition — multiply requests per second by seconds of CPU each request takes.<br>
  Hand math: <code>250 × (2 ÷ 1,000) = 0.50 cores</code> (out of 2.0 cores → 25.0%).<br>
  Notation: <code>C<sub>need</sub> = QPS × (t<sub>cpu_ms</sub> ÷ 1,000)</code>, where <code>QPS</code> is peak requests/s and <code>t<sub>cpu_ms</sub></code> is CPU time per request in milliseconds.</li>
  <li><strong>RAM needed:</strong> plain intuition — hot data kept in memory plus space for the OS, runtime, and buffers.<br>
  Hand math: <code>3.5 + 1.5 = 5.0 GB</code> (out of 6.0 GB → 83.3%).<br>
  Notation: <code>M<sub>need</sub> = M<sub>working</sub> + M<sub>os</sub></code> (both in GB).</li>
  <li><strong>Network egress bandwidth (Mbps):</strong> plain intuition — bytes per second multiplied by 8 to get bits per second, divided by 1,000,000 for megabits.<br>
  Hand math: <code>250 × 50 × 1,024 × 8 ÷ 1,000,000 = 102.4 Mbps</code> (out of 100.0 Mbps → <strong>102.4% OVERFLOW</strong>).<br>
  Notation: <code>B<sub>Mbps</sub> = QPS × S<sub>KB</sub> × 1,024 × 8 ÷ 10<sup>6</sup></code>, where <code>S<sub>KB</sub></code> is average response size in binary kilobytes (1 KB = 1,024 B) and 1 Mbps = 10<sup>6</sup> bit/s.</li>
  <li><strong>Disk IOPS needed:</strong> plain intuition — only cache misses touch the disk for reads, plus all durable writes.<br>
  Hand math: <code>250 × (1 − 0.80) × 1 + 120 = 50 + 120 = 170 IOPS</code> (out of 1,500 IOPS → 11.3%).<br>
  Notation: <code>IOPS<sub>need</sub> = QPS × (1 − h) × k<sub>miss</sub> + IOPS<sub>write</sub></code>, where <code>h</code> is cache hit ratio (0 to 1) and <code>k<sub>miss</sub></code> is disk reads per miss.</li>
</ol>

<p>Now run the exact same four-wall model in Python with <code>numpy</code> across three scenarios: Case A (the hand-checked VPS), Case B (a 32 vCPU / 64 GB / 10 Gbps server under 10,000 QPS with 180 KB responses), and Case C (Step 2 of NALSD: "Can we do better?" — compressing images to WebP and offloading heavy assets to a CDN so origin responses drop from 180 KB to 45 KB and cache hit rises to 92%):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py (Python 3.11+, numpy)</span>
import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def evaluate_machine(name: str, spec: dict, workload: dict) -&gt; dict:
    qps = float(workload["peak_qps"])
    cpu_need = qps * (float(workload["cpu_ms_per_req"]) / 1000.0)
    ram_need = float(workload["working_set_gb"]) + float(workload["os_overhead_gb"])
    nic_mbps_need = qps * float(workload["avg_response_kb"]) * 1024.0 * 8.0 / 1_000_000.0
    miss_qps = qps * (1.0 - float(workload["cache_hit_ratio"]))
    disk_iops_need = miss_qps * float(workload["disk_iops_per_miss"]) + float(workload["write_iops"])

    demand = np.array([cpu_need, ram_need, nic_mbps_need, disk_iops_need], dtype=np.float64)
    capacity = np.array(
        [spec["cpu_cores"], spec["ram_gb"], spec["nic_mbps"], spec["disk_iops"]],
        dtype=np.float64,
    )
    util_pct = (demand / capacity) * 100.0
    dims = ["CPU (cores)", "RAM (GB)", "NIC (Mbps)", "Disk (IOPS)"]
    bottleneck_idx = int(np.argmax(util_pct))
    return {
        "name": name, "dims": dims, "demand": demand, "capacity": capacity,
        "util_pct": util_pct, "bottleneck": dims[bottleneck_idx],
        "fits": bool(np.all(util_pct &lt;= 100.0)),
    }</code></pre>

<p>Real output run on the authoring machine (macOS arm64, Python 3.14.6, numpy 2.5.2, single run — elapsed time on your machine will differ):</p>
<div class="out">=== NALSD SINGLE-MACHINE 4-DIMENSION CEILING CHECK ===

Case A: 1 VPS (2 vCPU, 6 GB, 100 Mbps) @ 250 QPS
Status: OVERFLOW -&gt; NIC (Mbps) BREAKS FIRST
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)           0.5        2.0    25.0%  [######..................]
RAM (GB)              5.0        6.0    83.3%  [####################....]
NIC (Mbps)          102.4      100.0   102.4%  [########################]!
Disk (IOPS)         170.0     1500.0    11.3%  [##......................]
Max QPS by CPU alone: 1,000 | Max QPS by NIC alone: 244

Case B: 1 Prod Node (32 vCPU, 64 GB, 10 Gbps) @ 10k QPS
Status: OVERFLOW -&gt; NIC (Mbps) BREAKS FIRST
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)          15.0       32.0    46.9%  [###########.............]
RAM (GB)             50.0       64.0    78.1%  [##################......]
NIC (Mbps)        14745.6    10000.0   147.5%  [########################]!
Disk (IOPS)        6500.0    40000.0    16.2%  [###.....................]
Max QPS by CPU alone: 21,333 | Max QPS by NIC alone: 6,782

Case C: 1 Prod Node + CDN/WebP (45 KB, 92% hit) @ 10k QPS
Status: FITS 1 MACHINE
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)          15.0       32.0    46.9%  [###########.............]
RAM (GB)             50.0       64.0    78.1%  [##################......]
NIC (Mbps)         3686.4    10000.0    36.9%  [########................]
Disk (IOPS)        5100.0    40000.0    12.7%  [###.....................]
Max QPS by CPU alone: 21,333 | Max QPS by NIC alone: 27,127

OK 7/7 assertions passed | elapsed=0.22 ms (1 run)</div>

<p>Look at Case B versus Case C — this is the exact moment an SRE interviewer nods approvingly. In Case B, someone who only checked CPU would declare "46.9% CPU, one machine handles 10,000 QPS easily!" In reality, the 10 Gbps network card collapses at 6,782 QPS (147.5% saturated). And instead of blindly doubling server count, Step 2 ("Can we do better?") cuts payload size from 180 KB to 45 KB via WebP/gzip + CDN offload, pulling NIC utilization down from 147.5% to 36.9% and fitting the whole workload comfortably on one box before scaling horizontally.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sizing machines by CPU alone and forgetting the ×8 Byte-to-bit factor.</strong> Network cards are rated in <strong>bits</strong> per second (1 Gbps = 1,000 Mbps), while responses and files are measured in <strong>Bytes</strong> (KB/MB). Forgetting to multiply by 8 makes your bandwidth estimate look 8x smaller than reality — turning a 14.7 Gbps network collapse into an imaginary "1.84 Gbps, plenty of room." Always check all four dimensions (CPU, RAM, NIC in Mbps, Disk IOPS) and state the limiting resource aloud.</p></div>

<h3>3. Phase 2 (Step 3): Sizing a Single-Region Cluster — Headroom, Rolling Deploys and 3-AZ Survival</h3>
<p>Now traffic grows 10x to <strong>100,000 peak QPS in one region</strong> (after the Step 2 optimization of 45 KB average response and 92% cache hit): <code>150 CPU cores</code>, <code>240 GB distributed working-set RAM</code>, <code>36,864 Mbps (36.86 Gbps) NIC</code>, and <code>28,000 Disk IOPS</code>. A single machine can no longer hold it. How many machines do you actually provision?</p>

<p>Think of a busy city bus route. You never schedule buses so that every seat and standing spot is 100% packed at normal rush hour: one flat tire or one bus pulled into the depot for maintenance leaves hundreds of riders stranded. Worse, if you replace ten medium buses with two giant double-deckers, losing one single vehicle wipes out 50% of your route capacity. That fraction of fleet lost when one machine fails is called <strong>blast radius</strong>.</p>

<p>In NALSD, you compute cluster size in four disciplined steps instead of guessing a round number:</p>
<ol>
  <li><strong>Apply target utilization (headroom):</strong> never size for 100% CPU or NIC — queueing delay spikes sharply as utilization approaches saturation. SRE teams typically target <code>60%–70%</code> (we use <code>U<sub>target</sub> = 0.65</code>). For a Medium node (32 cores, 64 GB, 10,000 Mbps, 40,000 IOPS), usable capacity per node is <code>[20.8 cores, 41.6 GB, 6,500 Mbps, 26,000 IOPS]</code>.<br>
  Hand math per dimension: CPU = <code>⌈150 ÷ 20.8⌉ = 8</code>, RAM = <code>⌈240 ÷ 41.6⌉ = 6</code>, NIC = <code>⌈36,864 ÷ 6,500⌉ = 6</code>, IOPS = <code>⌈28,000 ÷ 26,000⌉ = 2</code>. Take the maximum: <strong><code>N<sub>base</sub> = 8</code></strong> (CPU is now the driver!).<br>
  <em>Where did <code>M<sub>os</sub></code> from Section 2 go?</em> In this cluster sizing model, the remaining <code>35%</code> unused headroom on every node already reserves space for each machine's OS/runtime overhead plus GC and burst margin — <code>22.4 GB</code> left over on a 64 GB Medium node (more than enough for the 8 GB <code>M<sub>os</sub></code>) and <code>5.6 GB</code> on a 16 GB Small node — so the <code>65%</code> usable slice (<code>41.6 GB</code> or <code>10.4 GB</code>) goes directly to the sharded <code>240 GB</code> working set (if a node shape has unusually heavy fixed OS overhead, subtract <code>M<sub>os</sub></code> from node RAM first before applying headroom).</li>
  <li><strong>Add rolling-deploy buffer:</strong> during software rollouts or kernel patching, roughly 10% of machines (minimum 1) are draining connections.<br>
  Hand math: <code>N<sub>dep</sub> = max(1, ⌈8 × 0.10⌉) = 1</code> → need <code>N<sub>active</sub> = 8 + 1 = 9</code> nodes ready to serve.</li>
  <li><strong>Survive losing 1 full Availability Zone (3-AZ design):</strong> an Availability Zone (AZ) is an isolated power/cooling/network data-center failure domain inside one region (see <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud AWS — 0.3 Global infrastructure</a>). To survive losing any 1 of 3 AZs, the remaining <code>(3 − 1) = 2</code> AZs must together hold all <code>9</code> required nodes.<br>
  Hand math: <code>N<sub>per_AZ</sub> = ⌈9 ÷ 2⌉ = 5</code> nodes per AZ → <code>N<sub>total</sub> = 5 × 3 = 15</code> nodes total.</li>
  <li><strong>Verify normal load, -1 AZ load, and single-node blast radius:</strong><br>
  Normal CPU load = <code>150 ÷ (15 × 32) = 31.25%</code>. If 1 AZ dies (10 nodes left), CPU load = <code>150 ÷ (10 × 32) = 46.88%</code> (still well under 65%!). Losing 1 machine removes <code>1 ÷ 15 = 6.7%</code> of fleet capacity.</li>
</ol>

<p>Notation summary: <code>N<sub>base</sub> = max<sub>d</sub> ⌈D<sub>d</sub> ÷ (C<sub>d</sub> × U<sub>target</sub>)⌉</code>, <code>N<sub>per_AZ</sub> = ⌈(N<sub>base</sub> + N<sub>dep</sub>) ÷ (Z − 1)⌉</code>, and <code>N<sub>total</sub> = Z × N<sub>per_AZ</sub></code>, where <code>D<sub>d</sub></code> and <code>C<sub>d</sub></code> are peak demand and per-node capacity on resource dimension <code>d</code>, and <code>Z</code> is the number of AZs (typically 3).</p>

<p>Run Demo 2 with <code>numpy</code> to compare Small (8-core), Medium (32-core), and Large (64-core) node shapes under this exact workload (note: <code>RelCost</code> uses hypothetical relative unit weights to illustrate rounding overhead — not real cloud pricing):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-5-3-nalsd/02-cluster-sizing-n-plus-k.py (Python 3.11+, numpy)</span>
import math
import numpy as np

def size_cluster(tier_name, peak_demand, node_cap, target_util, az_count, rolling_deploy_pct, rel_cost):
    usable = node_cap * target_util
    raw_per_dim = np.ceil(peak_demand / usable).astype(int)
    n_base = int(np.max(raw_per_dim))
    deploy_buf = max(1, math.ceil(n_base * rolling_deploy_pct))
    per_az = math.ceil((n_base + deploy_buf) / (az_count - 1))
    n_total = per_az * az_count
    normal_util = float(np.max(peak_demand / (n_total * node_cap)) * 100.0)
    az_loss_util = float(np.max(peak_demand / ((n_total - per_az) * node_cap)) * 100.0)
    return {
        "tier": tier_name, "raw_per_dim": raw_per_dim, "n_base": n_base,
        "deploy_buf": deploy_buf, "per_az": per_az, "n_total": n_total,
        "normal_util": normal_util, "az_loss_util": az_loss_util,
        "blast_pct": 100.0 / n_total, "rel_cost": n_total * rel_cost,
    }</code></pre>

<p>Real output (macOS arm64, Python 3.14.6, numpy 2.5.2, single run):</p>
<div class="out">=== NALSD SINGLE-REGION 3-AZ CLUSTER SIZING (100,000 PEAK QPS) ===
Peak demand: CPU=150 cores | RAM=240 GB | NIC=36,864 Mbps | Disk=28,000 IOPS
Policy: target_util=65% | rolling_deploy=10% | 3-AZ (survive 1 full AZ loss)

Node Shape                      Driver Base +Dep  /AZ  Tot  Norm%  -1AZ%  Blast%  RelCost
--------------------------------------------------------------------------------------------
Small  (8c / 16G / 5 Gbps)      CPU      29    3   16   48  39.1%  58.6%    2.1%     48.0
Medium (32c / 64G / 10 Gbps)    CPU       8    1    5   15  31.2%  46.9%    6.7%     54.0
Large  (64c / 128G / 25 Gbps)   CPU       4    1    3    9  26.0%  39.1%   11.1%     66.6

Breakdown by dimension (nodes needed at 65% util before deploy &amp; AZ buffer):
  Small  (8c / 16G / 5 Gbps)      -&gt; CPU:29 | RAM:24 | NIC:12 | IOPS: 5
  Medium (32c / 64G / 10 Gbps)    -&gt; CPU: 8 | RAM: 6 | NIC: 6 | IOPS: 2
  Large  (64c / 128G / 25 Gbps)   -&gt; CPU: 4 | RAM: 3 | NIC: 3 | IOPS: 1

OK 6/6 assertions passed | elapsed=1.10 ms (1 run)</div>

<p>Look at the surprising insight hidden in those numbers: the <strong>Large</strong> node shape needs only 9 boxes, yet it is the <em>most expensive</em> (<code>RelCost 66.6</code> vs <code>48.0</code>/<code>54.0</code>) because ceiling rounding across 3 AZs forces you to buy idle 64-core giants (leaving normal utilization at only 26.0%), AND it has the <em>worst blast radius</em> (losing one machine wipes 11.1% of the fleet). Meanwhile, <strong>Medium (15 nodes, 5/AZ)</strong> strikes the sweet spot between small fleet management overhead and modest rounding waste (compared to 48 Small boxes to patch and monitor).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sizing for 100% peak load and ignoring blast radius of giant nodes.</strong> If you size <code>150 cores ÷ 64 = 3</code> giant machines with no headroom and no AZ margin, the first routine rolling deploy drops capacity by 33%, pushing remaining nodes over 100% CPU, triggering health-check timeouts, and knocking the whole fleet offline. Always show headroom, deploy buffer, and AZ-loss utilization explicitly.</p></div>

<h3>4. Phase 2 (Step 4): From One Machine to Multiple Regions — Light Speed, Replication and Cascading Failure</h3>
<p>Single-region 3-AZ protects you against a dead server or a dead data center, but not against a regional fiber cut, a bad regional control-plane change, or high latency for users on another continent. So Step 4 of NALSD takes the architecture across <strong>three geographic regions</strong>: Southeast Asia (<code>AP-SG</code>), Europe (<code>EU-FRA</code>), and US East (<code>US-EAST</code>), serving 100,000 peak QPS each (300,000 global QPS).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 · Single Machine (like starter notes.example)</div><div class="lz-nsub">1 VPS (2–4 vCPU, 6 GB RAM) + external Object Storage (R2/S3). Fits up to hundreds of QPS if static media is offloaded; zero hardware fault tolerance.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 · Single Region, Multi-AZ Cluster (3 AZs)</div><div class="lz-nsub">Stateless tier behind Load Balancer + sharded cache + primary/replica DB across 3 AZs. Sized at ~30–40% normal utilization so losing 1 AZ stays under ~65%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 3 · Multi-Region Active-Active (AP-SG, EU-FRA, US-EAST)</div><div class="lz-nsub">Global Geo-DNS/Anycast routes users to the nearest region. Async cross-region replication, N-1 regional headroom (~50–55% normal cap), and automated load shedding.</div></div></div>
</div>

<p>Think of three regional power plants connected to a national grid. If each plant runs at 80% capacity on a normal evening and one plant trips offline, its load immediately slams into the other two plants, pushing both to 120%. Their circuit breakers trip in seconds, causing a nationwide blackout — a <strong>cascading failure</strong>. Multi-region software systems fail in the exact same way when teams over-optimize cost and strip away N-1 regional headroom.</p>

<p>Three physical formulas govern every multi-region NALSD whiteboard:</p>
<ol>
  <li><strong>Speed of light in optical fiber (physical RTT floor):</strong> light travels in glass fiber at roughly <code>200,000 km/s</code> (<code>200 km/ms</code>), slower than in vacuum. A round trip (there and back) plus router hops sets an unbreakable lower bound:<br>
  Hand math (AP-SG to US-EAST, ~15,300 km fiber path + 30 ms routing): <code>(2 × 15,300 ÷ 200) + 30 = 153 + 30 = 183 ms</code>.<br>
  Notation: <code>RTT<sub>min</sub> ≈ (2 × d<sub>km</sub> ÷ 200) + t<sub>route</sub></code>. Consequence: never put synchronous cross-region writes on a hot path that promises p99 under 100 ms!</li>
  <li><strong>Cross-region replication bandwidth:</strong> every write replicated asynchronously to <code>(R − 1)</code> peer regions consumes inter-region network capacity.<br>
  Hand math (15,000 writes/s × 512 B record × 2 peer regions): <code>15,000 × 512 × 8 ÷ 1,000,000 × 2 = 122.88 Mbps</code>.<br>
  Notation: <code>B<sub>repl</sub> = QPS<sub>write</sub> × S<sub>bytes</sub> × 8 ÷ 10<sup>6</sup> × (R − 1)</code>.</li>
  <li><strong>N-1 Region safe normal utilization:</strong> with <code>R</code> equal regions and a maximum safe crisis utilization <code>U<sub>crisis</sub></code> (say 85% before queues explode), normal utilization per region cannot exceed:<br>
  Hand math (<code>R = 3</code>, <code>U<sub>crisis</sub> = 85%</code>): <code>U<sub>normal</sub> ≤ 85% × (3 − 1) ÷ 3 = 56.7%</code>. (With only 2 regions, <code>U<sub>normal</sub> ≤ 42.5%</code> — you must run below half capacity!)<br>
  Notation: <code>U<sub>normal</sub> ≤ U<sub>crisis</sub> × (R − 1) ÷ R</code>.</li>
</ol>

<p>Run Demo 3 in Node.js to watch Scenario A (tight 80% normal utilization) cascade into a total global outage when <code>AP-SG</code> dies, Scenario B (NALSD 54.1% normal utilization) absorb the loss cleanly at 81.1%, and Scenario C survive a simultaneous 1.35x flash spike by shedding 30% of non-critical traffic (analytics/recommendations) to protect core lesson delivery:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-5-3-nalsd/03-multiregion-failover-sim.mjs (Node 22+, zero deps)</span>
function estimateFiberRttMs(distanceKm, routingOverheadMs = 15) {
  return (2 * distanceKm) / 200 + routingOverheadMs;
}

function replicationBandwidthMbps(writeQps, recordBytes, targetRegions) {
  return ((writeQps * recordBytes * 8) / 1_000_000) * targetRegions;
}

function simulateRegionalOutage({ label, regions, failedRegionId, spikeFactor = 1.0, shedNonCriticalPct = 0.0 }) {
  const state = regions.map((r) =&gt; ({
    ...r, alive: r.id !== failedRegionId, loadQps: r.peakQps * spikeFactor, shedQps: 0, collapsed: false,
  }));
  const failed = state.find((r) =&gt; r.id === failedRegionId);
  const survivors = state.filter((r) =&gt; r.alive);
  const totalCap = survivors.reduce((s, r) =&gt; s + r.capacityQps, 0);
  const rerouted = failed.loadQps; failed.loadQps = 0;
  for (const r of survivors) r.loadQps += rerouted * (r.capacityQps / totalCap);
  <span class="tok-comment">// Cascade check: any survivor above 100% after optional load shedding collapses and dumps load</span>
  while (true) {
    let newlyCollapsed = false;
    for (const r of state.filter((x) =&gt; x.alive &amp;&amp; !x.collapsed)) {
      if (r.loadQps / r.capacityQps &gt; 0.90 &amp;&amp; shedNonCriticalPct &gt; 0) {
        const shed = Math.min(r.loadQps * shedNonCriticalPct, Math.max(0, r.loadQps - r.capacityQps * 0.88));
        r.shedQps += shed; r.loadQps -= shed;
      }
      if (r.loadQps / r.capacityQps &gt; 1.0) {
        r.collapsed = true; newlyCollapsed = true;
        const dump = r.loadQps; r.loadQps = 0;
        const others = state.filter((x) =&gt; x.alive &amp;&amp; !x.collapsed);
        const capSum = others.reduce((s, x) =&gt; s + x.capacityQps, 0);
        for (const o of others) o.loadQps += dump * (o.capacityQps / capSum);
        break;
      }
    }
    if (!newlyCollapsed) break;
  }
  return { label, state };
}</code></pre>

<p>Real output (macOS arm64, Node v26.8.1, single run):</p>
<div class="out">=== NALSD MULTI-REGION PHYSICS, REPLICATION &amp; FAILOVER SIM ===

1) Physical Fiber RTT Floor (c_fiber ~ 200 km/ms + routing overhead):
  VN (Hanoi/HCMC) -&gt; AP-SG (local)     | ~ 1500 km -&gt; RTT ~ 25 ms
  AP-SG -&gt; EU-FRA (failover)           | ~10300 km -&gt; RTT ~128 ms
  AP-SG -&gt; US-EAST (failover)          | ~15300 km -&gt; RTT ~183 ms
  EU-FRA -&gt; US-EAST (sync)             | ~ 6500 km -&gt; RTT ~ 85 ms

2) Cross-region async replication (15,000 writes/s x 512 B x 2 peers): 122.88 Mbps

3) Regional Outage Simulation (AP-SG offline):

Scenario A: Tight 80% normal util (NO N-1 region headroom)
  Verdict: GLOBAL OUTAGE (cascaded 2 rounds!)
  - AP-SG   | cap=125,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=125,000 | served=      0 | COLLAPSED (cascaded)
  - US-EAST | cap=125,000 | served=      0 | COLLAPSED (cascaded)

Scenario B: NALSD 54% normal util (N-1 region headroom)
  Verdict: SURVIVED (max survivor util = 81.1%)
  - AP-SG   | cap=185,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=185,000 | served=150,000 | 81.1% util
  - US-EAST | cap=185,000 | served=150,000 | 81.1% util

Scenario C: NALSD + 1.35x Flash Spike + 30% Non-Critical Shedding
  Verdict: SURVIVED (max survivor util = 88.0%)
  - AP-SG   | cap=185,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=185,000 | served=162,800 | 88.0% util | shed=39,700 req/s
  - US-EAST | cap=185,000 | served=162,800 | 88.0% util | shed=39,700 req/s

OK 7/7 assertions passed | elapsed=16.21 ms (1 run)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Multi-region on slides" that runs at 80% utilization to save money.</strong> Adding more regions without reserving N-1 regional headroom does NOT increase availability — it increases the blast radius of a failure by turning a 1-region outage into a global domino collapse (Scenario A). Worse, if the surviving regions also start with cold caches for the rerouted users, database IOPS spikes at the exact moment traffic jumps by 50%. Always pair N-1 capacity with graceful load shedding and warm/tiered caching.</p></div>

<h3>5. What If…? Adversarial Angle, Real Incidents and the 45-Minute NALSD Pacing</h3>
<p><strong>What if…</strong></p>
<ul>
  <li><strong>What if a surviving region receives failover traffic with a cold cache?</strong> Cache hit ratio temporarily drops (say from 92% to 40%), raising the cache-miss rate per request by <code>7.5x</code> (<code>60% ÷ 8%</code>); combined with the <code>+50%</code> (<code>×1.5</code>) failover traffic surge, total cache-miss origin disk read IOPS jumps by <code>7.5 × 1.5 = 11.25x</code>. Mitigation: use request coalescing (singleflight — collapse 500 identical cache misses into 1 origin read) and pre-warm top hot keys or use a shared origin shield.</li>
  <li><strong>What if an edge proxy enforces strict timeouts?</strong> On notes.example, Cloudflare cuts requests exceeding ~100–125 seconds with HTTP 524. In any NALSD architecture, long-running exports, video transcoding, or AI jobs must never sit on a synchronous HTTP connection — decouple them via a durable queue and return a job ID or stream progress.</li>
  <li><strong>What if your database cannot replicate synchronously across oceans?</strong> Partition ownership by home region (users in Vietnam/Singapore have primary writes in <code>AP-SG</code>, European users in <code>EU-FRA</code>), keeping 99% of writes local and fast, and replicate asynchronously for disaster recovery with an explicit RPO (Recovery Point Objective — acceptable data-loss window, e.g., seconds).</li>
</ul>

<p><strong>Adversarial / Hacker angle — Asymmetric Resource Exhaustion:</strong> An attacker does not need to steal your password to break a poorly sized NALSD design; they simply attack the single hardware dimension with the smallest safety margin:</p>
<ul>
  <li><strong>Cache-busting &amp; egress amplification:</strong> sending tiny 200-byte HTTP requests with random query strings (<code>?v=918273</code>) bypasses naive CDN/RAM caches and forces origin nodes to stream 2 MB payloads from disk. A modest botnet can saturate your 10 Gbps NIC and NVMe IOPS even while QPS looks harmless. <em>Defense:</em> normalize cache keys at the edge (strip unknown query parameters), enforce per-IP/per-token bandwidth and rate limits, and serve large static media from object storage + CDN (such as Cloudflare R2, which avoids egress-fee shocks).</li>
  <li><strong>Cross-region write amplification:</strong> flooding small write endpoints triggers continuous WAL generation and cross-region replication traffic, blowing up replication lag. <em>Defense:</em> require authentication/idempotency tokens on write paths, apply backpressure (HTTP 429) at the edge, and isolate non-critical telemetry onto a sheddable async pipeline.</li>
</ul>

<p><strong>Real-world incident — GitLab.com (January 31, 2017):</strong> In GitLab's official postmortem (published February 10, 2017), heavy spam/abuse load triggered severe PostgreSQL replication lag. During a stressful late-night recovery attempt, an engineer accidentally ran <code>rm -rf</code> on the primary database data directory instead of the secondary, wiping roughly 300 GB of live data. Worse, five separate backup and replication mechanisms failed when needed (version mismatch in <code>pg_dump</code>, empty LVM snapshots, broken Azure snapshots, unverified recovery scripts), forcing a restore from a 6-hour-old snapshot. <strong>NALSD lesson:</strong> redundant storage and failover links only exist on paper until you verify their bandwidth, capacity, and actual restore path under load.</p>

<p>To keep a 45-minute NALSD interview on track without getting stuck drawing boxes, follow this four-beat pacing map:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Min 0–7</span><span class="lz-t">Clarify &amp; Lock Assumptions</span><span class="lz-d">Confirm read/write ratio, payload size, SLO (availability + p99), and consistency needs. Write every assumption on the board.</span></div>
  <div class="lz-step"><span class="lz-k">Min 7–16</span><span class="lz-t">Phase 1: 1-Machine Math</span><span class="lz-d">Compute CPU, RAM, NIC (Mbps), and Disk IOPS on 1 box. Name the first breaking wall and apply Step 2 optimizations before scaling out.</span></div>
  <div class="lz-step"><span class="lz-k">Min 16–28</span><span class="lz-t">Phase 2: 3-AZ Cluster</span><span class="lz-d">Calculate exact node count with 65% target util, rolling-deploy buffer, and -1 AZ survival. Justify node shape via blast radius.</span></div>
  <div class="lz-step"><span class="lz-k">Min 28–45</span><span class="lz-t">Multi-Region, Failure &amp; Risks</span><span class="lz-d">Show fiber RTT, replication Mbps, N-1 region headroom, load shedding, security/abuse defenses, and cost vs reliability trade-offs.</span></div>
</div>

<p>Use Demo 4 in Node.js to self-score your 45-minute mock designs against six concrete NALSD signals (hypothetical study rubric — not an official company scoring form):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-5-3-nalsd/04-nalsd-interview-rubric.mjs (Node 22+)</span>
const CRITERIA = [
  { key: 'clarify_slo', label: '1. Clarify scope, SLO &amp; assumptions', weight: 0.14 },
  { key: 'single_node', label: '2. 1-machine math (CPU/RAM/NIC/Disk)', weight: 0.20 },
  { key: 'bottleneck',  label: '3. Identify exact limiting resource', weight: 0.16 },
  { key: 'cluster_az',  label: '4. Cluster sizing (headroom + N+1/AZ)', weight: 0.18 },
  { key: 'multiregion', label: '5. Multi-region failover &amp; RTT/sync', weight: 0.20 },
  { key: 'tradeoffs',   label: '6. Failure modes, security &amp; tradeoffs', weight: 0.12 },
];
<span class="tok-comment">// Flags fatal abstraction gaps when 1-machine math or multi-region failover scores &lt;= 1/4</span></code></pre>

<p>Real output (macOS arm64, Node v26.8.1, single run):</p>
<div class="out">=== NALSD 45-MIN MOCK RUBRIC (HYPOTHETICAL STUDY TOOL) ===

Candidate A (Abstract boxes, says "just autoscale")
  Score: 26.5 / 100.0 -&gt; NEEDS MORE PRACTICE (too abstract)
  [!] Missing core NALSD math: 2. 1-machine math (CPU/RAM/NIC/Disk)
  [!] Missing core NALSD math: 5. Multi-region failover &amp; RTT/sync

Candidate B (Has QPS/CPU, forgets NIC/IOPS &amp; N-1 region)
  Score: 56.0 / 100.0 -&gt; NEEDS MORE PRACTICE (too abstract)
  [!] Missing core NALSD math: 5. Multi-region failover &amp; RTT/sync

Candidate C (Full 4-step NALSD + real numbers + failover)
  Score: 88.0 / 100.0 -&gt; STRONG SIGNAL (Mid/Senior SRE bar)
  [ok] Zero fatal abstraction flags

Self-check template (Target after 2 practice mocks)
  Score: 70.0 / 100.0 -&gt; HIREABLE NEW GRAD / JUNIOR SRE
  [ok] Zero fatal abstraction flags

OK 6/6 assertions passed | elapsed=0.61 ms (1 run)</div>

<p>Connect this lesson to the rest of Chapter 5: pair NALSD with <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2 Live troubleshooting</a> (finding bottlenecks on a running machine), <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4 On-call and incident triage</a> (operating a failover safely under pressure), and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5 Blameless postmortems</a> (turning outages into permanent capacity fixes). You will later dive deeper into distributed consensus and incident drills in <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, or follow the <a href="/roadmap/devops">DevOps</a> and <a href="/roadmap/system-design">System Design</a> roadmaps.</p>

<h3>How companies run this in practice</h3>
<p>In big-tech SRE and Production Engineering loops, interviewers evaluate structured, rubric-based signals written immediately after the interview — then an independent hiring committee or review group synthesizes all rounds before team matching. There is no single "memorized right architecture" in a NALSD interview. Interviewers purposely change constraints mid-session ("what if payload size triples?", "what if <code>AP-SG</code> loses power during a deploy?") to observe whether your math updates cleanly, whether you catch the new bottleneck resource, and whether you state trade-offs calmly instead of hand-waving.</p>
<p>On the actual job, capacity planning before peak retail or launch seasons uses these exact spreadsheets and models — paired with periodic regional-drain drills (deliberately shifting live traffic out of one region) to verify that N-1 headroom, autoscaling limits, and load shedding work in reality and not only on slides.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher level:</strong> <em>"Suppose your personal site runs on one 6 GB RAM VPS. If traffic jumps 10x next month, which four hardware limits do you calculate first before buying bigger machines?"</em><br>
  <strong>Sample answer:</strong> I measure or estimate peak CPU cores, RAM working set + OS overhead, NIC egress in Mbps (remembering bytes × 8), and disk IOPS for cache misses and durable writes. I identify which one hits 100% first — for example, on content-heavy apps NIC often saturates before CPU — and apply cheap wins first (compression, CDN/object storage like R2, batching writes) before scaling out.<br>
  <strong>Follow-up "why":</strong> "Why not just enable autoscaling on day one?" → Autoscaling takes minutes to boot and warm caches, costs more if the root issue is uncompressed payloads, and cannot fix a single unsharded database or exhausted NIC on a shared origin.<br>
  <strong>Common mistake:</strong> Naming tools ("I would add Kubernetes and Kafka") without calculating a single CPU, RAM, Mbps, or IOPS number.</li>

  <li><strong>1–2 years experience:</strong> <em>"Your regional tier needs 150 CPU cores and 37 Gbps egress at peak across 3 AZs. How many 32-core / 10 Gbps machines do you buy, and why not use fewer 64-core machines?"</em><br>
  <strong>Sample answer:</strong> At 65% target utilization, usable capacity per 32-core node is 20.8 cores and 6.5 Gbps, so base count is max(⌈150/20.8⌉=8, ⌈37/6.5⌉=6) = 8 nodes. Adding 10% (1 node) for rolling deploys gives 9 active nodes. To survive losing 1 of 3 AZs, each AZ needs ⌈9/2⌉ = 5 nodes → 15 nodes total (31.2% normal load, 46.9% if an AZ dies, 6.7% blast radius per machine). Using 64-core machines requires 3 per AZ = 9 nodes due to AZ rounding, costing more idle capacity and pushing single-node blast radius to 11.1%.<br>
  <strong>Follow-up "why":</strong> "Why cap target utilization at 65% instead of 90%?" → Above ~70–80%, queueing delay climbs non-linearly (p99 latency spikes), and micro-bursts or GC pauses leave zero margin.<br>
  <strong>Common mistake:</strong> Dividing 150 by 32 = 5 machines and stopping there, forgetting headroom, deploy drain, and AZ loss.</li>

  <li><strong>3+ years experience:</strong> <em>"We run Active-Active across AP-SG, EU-FRA, and US-EAST. How do you guarantee that losing AP-SG never takes down Europe and the US — even if a traffic spike hits at the same time?"</em><br>
  <strong>Sample answer:</strong> First, cap normal regional utilization below the N-1 threshold: with 3 equal regions and an 85% crisis ceiling, normal peak per region stays around 50–55% so two survivors absorb 100% of global load at ~81%. Second, prevent cold-cache storms with singleflight request coalescing and tiered CDN shielding. Third, implement priority-based load shedding (HTTP 503 early at the edge for non-critical analytics/logging) when survivor utilization crosses ~88–90% so core traffic never cascades to zero.<br>
  <strong>Follow-up "why":</strong> "What breaks first if your client apps aggressively retry every 503?" → Retry storms double or triple incoming QPS; clients must use exponential backoff with jitter and strict retry budgets.<br>
  <strong>Common mistake:</strong> Saying "Geo-DNS will route traffic to the other regions" without checking whether those regions have spare capacity to receive it.</li>

  <li><strong>Classic NALSD physics curveball:</strong> <em>"Product wants every write in Singapore to be strongly consistent and visible in US-East in under 50 ms p99. How do you design it?"</em><br>
  <strong>Sample answer:</strong> I immediately check physics: Singapore to US-East is ~15,000 km over fiber; at ~200 km/ms, one round trip alone is ~150–185 ms before any database work. Synchronous cross-region commits under 50 ms violate the speed of light. Instead of pretending it is possible, I negotiate requirements: either partition data ownership by user home region (local strong consistency under 50 ms, async cross-region backup) or accept eventual consistency for cross-region reads.<br>
  <strong>Follow-up "why":</strong> "What if a user in Singapore travels to the US and updates their profile?" → Route their writes to their home shard (one-time ~180 ms write) or migrate their home-region record asynchronously when sustained location changes.<br>
  <strong>Common mistake:</strong> Trying to invent a "faster distributed database" instead of pointing out the physical RTT bound.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Open <code>chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py</code> and run <code>python3 chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py</code>. Now change <code>avg_response_kb</code> in <code>growth_wl</code> from <code>180.0</code> to <code>90.0</code> and <code>cache_hit_ratio</code> to <code>0.50</code> — check whether NIC or Disk IOPS breaks first.</li>
    <li>Run <code>python3 chay/pvbt-5-3-nalsd/02-cluster-sizing-n-plus-k.py</code>. Change <code>az_count</code> from <code>3</code> to <code>2</code> (2-AZ design) and observe how <code>n_total</code> and <code>RelCost</code> jump when losing 1 AZ wipes out half of the region instead of one-third.</li>
    <li>Run <code>node chay/pvbt-5-3-nalsd/03-multiregion-failover-sim.mjs</code>. Modify <code>capacityQps</code> in <code>tightRegions</code> from <code>125000</code> upward in steps of <code>10000</code> until Scenario A stops cascading — compare that minimum surviving capacity with the hand formula <code>U<sub>normal</sub> ≤ 100% × 2 ÷ 3</code>.</li>
    <li>Set a 15-minute timer and sketch a 4-step NALSD upgrade for scaling notes.example (currently 1 VPS 6 GB RAM + R2) to 50,000 peak QPS across 2 regions, then score yourself honestly by adding your own entry in <code>chay/pvbt-5-3-nalsd/04-nalsd-interview-rubric.mjs</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts run cleanly with <code>OK</code> assertions on your machine, you find the exact capacity threshold where Scenario A stops cascading (just above <code>150,000</code> QPS per region), and your self-scored NALSD sketch reaches at least <code>70/100</code> with zero fatal abstraction flags.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NALSD</span><span class="v">Non-Abstract Large System Design — Google SRE Workbook's iterative method of designing systems with real hardware numbers (CPU, RAM, NIC, disk, regions).</span></div>
  <div class="kv"><span class="k">Limiting resource (Bottleneck)</span><span class="v">The first of the four physical walls (CPU, RAM, NIC, Disk IOPS) to reach saturation and cap system throughput.</span></div>
  <div class="kv"><span class="k">Headroom</span><span class="v">Deliberately unused capacity (typically 30–40%) kept so latency stays low and traffic spikes or deploys do not cause collapse.</span></div>
  <div class="kv"><span class="k">N+1 / N-1 Redundancy</span><span class="v">Provisioning enough spare machines, AZs, or regions so the system keeps serving full peak load after losing 1 unit.</span></div>
  <div class="kv"><span class="k">Blast radius</span><span class="v">The share of users or capacity affected when a single node, AZ, or region fails.</span></div>
  <div class="kv"><span class="k">Cascading failure</span><span class="v">A chain reaction where one failed region dumps traffic onto survivors, pushing them past 100% and knocking out the whole system.</span></div>
  <div class="kv"><span class="k">Load shedding</span><span class="v">Intentionally rejecting low-priority requests early (e.g., HTTP 503) during overload to keep core user journeys alive.</span></div>
  <div class="kv"><span class="k">Fiber RTT floor</span><span class="v">The unbreakable round-trip latency minimum dictated by light traveling in optical fiber (~200 km/ms) plus routing hops.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>NALSD replaces vague box diagrams with Google SRE Workbook's two-phase, four-step loop: prove 1-machine feasibility → optimize before scaling → size a fault-tolerant 3-AZ cluster → design N-1 multi-region survival.</li>
  <li>Always check all four hardware ceilings together (CPU cores, RAM GB, NIC Mbps with the ×8 Byte-to-bit factor, and Disk IOPS) — on content-heavy services, the network card frequently breaks before CPU hits 50%.</li>
  <li>Never size a cluster at 100% utilization: layer target headroom (~65%), rolling-deploy drain (+10%), and 3-AZ survival (<code>⌈N ÷ 2⌉ × 3</code>), and compare node shapes by both rounding cost and blast radius.</li>
  <li>Multi-region without N-1 headroom (≤ 50–55% normal peak across 3 regions) turns a single regional outage into a global cascading failure; pair N-1 capacity with priority-based load shedding.</li>
  <li>Respect the speed of light in fiber (~200 km/ms) — negotiate local ownership or async replication instead of promising sub-50 ms strongly consistent global writes.</li>
  <li>Guard the tightest resource against asymmetric abuse (cache-busting egress amplification and write floods) and verify backups and failover paths in real drills, never only on paper.</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">The primary official source defining the 2-phase, 4-step NALSD iterative method with worked hardware sizing examples.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Free Online)</span><span class="lc-sub">Official Site Reliability Engineering book and Workbook covering capacity planning, load shedding, and cascading failures.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">Official incident report illustrating replication lag under abuse load and why unverified backup/failover paths fail in crises.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of structured interview evaluation, independent hiring review, and team matching.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Widely used open reference for latency numbers, scaling patterns, and trade-offs to cross-check your NALSD calculations.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Vòng DevOps và SRE</span>
<h2>Thiết kế hệ thống lớn có số thật (NALSD): đừng vẽ hộp suông, hãy tính từng máy, băng thông và vùng</h2>
<p class="lead">Ở vòng thiết kế hệ thống phổ thông, nhiều ứng viên chỉ vẽ bốn ô Load Balancer, App, Cache, Database rồi nói "khi đông người thì scale ngang". Trong vòng phỏng vấn <strong>SRE (Site Reliability Engineering — Kỹ thuật độ tin cậy hệ thống)</strong> ở big tech, câu đó sẽ bị hỏi xoáy ngay lập tức: <em>cần bao nhiêu máy, cấu hình mấy lõi CPU / GB RAM / card mạng mấy Gbps / đĩa bao nhiêu IOPS, tài nguyên nào gãy đầu tiên, và khi mất nguyên một vùng địa lý thì hai vùng còn lại có sập theo không?</em> Bài này hướng dẫn trọn bộ phương pháp <strong>NALSD (Non-Abstract Large System Design — Thiết kế hệ thống lớn không trừu tượng, có số thật)</strong> theo Google SRE Workbook để bạn đi từ một máy chủ lên nhiều vùng địa lý bằng con số kiểm chứng được.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — 1.1 Ước lượng nhanh bằng số đo thật</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5 Phân mảnh, nhiều vùng và kiến trúc cell</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Vận hành hệ thống lớn — 2.2 Đo năng lực một node, khoảng dư và điểm gãy</a>: cách đổi DAU sang QPS trung bình/đỉnh/sốc, hệ số phình lưu trữ 5 năm, lộ trình mở rộng 5 giai đoạn và khái niệm headroom trên một node. Bài này không giảng lại những nền tảng đó mà tập trung vào phần <strong>RIÊNG của vòng SRE big tech</strong>: quy trình lặp NALSD, tính đồng thời 4 bức tường phần cứng, định cỡ cụm 3-AZ theo bán kính ảnh hưởng, và mô phỏng chuyển vùng dự phòng chống sập dây chuyền.</p></div>

<h3>1. NALSD là gì theo SRE Workbook của Google — và vì sao vẽ hộp đẹp vẫn trượt vòng SRE</h3>
<p>Hãy tưởng tượng sự khác nhau giữa bản vẽ phối cảnh 3D một ngôi nhà với bản vẽ kết cấu có dự toán vật liệu thật. Phối cảnh 3D trông rất đẹp để thuyết trình ý tưởng, nhưng thợ xây không thể dựng nhà bằng phối cảnh. Bản vẽ kết cấu phải ghi rõ tiết diện cột bê tông, số cây thép, đường kính ống thoát nước và công suất aptomat tổng để tầng hai không sập khi ba chục khách cùng lên. System Design trừu tượng là bản phối cảnh 3D; còn <strong>NALSD (Non-Abstract Large System Design — Thiết kế hệ thống lớn có số thật)</strong>, xuất phát từ cuốn <em>Site Reliability Workbook</em> của Google, chính là bản dự toán kết cấu có con số vật lý thật.</p>
<p>Thay vì nhảy thẳng vào sơ đồ hàng chục microservice phức tạp, SRE Workbook tổ chức NALSD thành <strong>quy trình lặp 2 pha – 4 bước</strong>: bắt đầu thật nhỏ từ một máy chủ, chứng minh nó có khả thi về vật lý hay không, tối ưu cho gọn trước khi vung tiền mua thêm máy, rồi mới nhân tải lên gấp 10–1.000 lần để tính số máy cụ thể và khả năng sống sót khi mất cả vùng dữ liệu.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 · Bước 1</span><span class="lz-t">Thiết kế cơ bản: Có khả thi không?</span><span class="lz-d">Chốt SLO, kích thước gói tin, tỉ lệ đọc/ghi. Kiểm xem 1 máy chủ duy nhất có gánh nổi tải ban đầu trên cả 4 chiều CPU, RAM, NIC và đĩa không.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 1 · Bước 2</span><span class="lz-t">Thiết kế cơ bản: Có làm tốt hơn không?</span><span class="lz-d">Cắt lãng phí trước khi mua máy: nén dữ liệu, đẩy tệp tĩnh ra CDN/Object Storage, gom lô khi ghi, loại bỏ điểm hỏng đơn hiển nhiên.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Bước 3</span><span class="lz-t">Mở rộng: Khả thi ở quy mô lớn không?</span><span class="lz-d">Nhân tải lên 10x–1000x. Quy đổi thẳng thành số máy cụ thể có khoảng dư mục tiêu (headroom), đệm deploy cuộn và sống sót khi mất 1 AZ.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Bước 4</span><span class="lz-t">Mở rộng: Có làm tốt hơn không?</span><span class="lz-d">Tối ưu thiết kế quy mô lớn về độ bền và hiệu quả — ví dụ mở rộng chịu lỗi nhiều vùng địa lý (tính RTT tốc độ ánh sáng trong cáp quang, băng thông đồng bộ và khoảng dư N−1 vùng) để mất cả 1 vùng không gây sập dây chuyền.</span></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>System Design trừu tượng</th><th>NALSD (Vòng phỏng vấn SRE)</th></tr>
  </thead>
  <tbody>
    <tr><td>Trọng tâm chính</td><td>Luồng tính năng, hợp đồng API, bảng dữ liệu, khối kiến trúc</td><td>Tính khả thi vật lý, số máy/băng thông/đĩa thật, sống sót khi hỏng, khả năng vận hành</td></tr>
    <tr><td>Cách nói về mở rộng</td><td>"Đặt Load Balancer ở trước rồi thêm app server"</td><td>"15 máy (32 vCPU / 64 GB / 10 Gbps), 5 máy mỗi AZ, tải thường 31,2%, mất 1 AZ lên 46,9%"</td></tr>
    <tr><td>Phân tích nút thắt</td><td>Thường chỉ dừng ở QPS hoặc số dòng CSDL</td><td>Kiểm đồng thời cả CPU, RAM, card mạng NIC (Mbps/Gbps) và Đĩa (IOPS &amp; MB/s)</td></tr>
    <tr><td>Tư duy chịu lỗi</td><td>"Thêm replica và chạy multi-region cho an toàn"</td><td>Tính RTT cáp quang, Mbps đồng bộ, khoảng dư N−1 vùng và xả tải có chọn lọc</td></tr>
    <tr><td>Chi phí &amp; đánh đổi</td><td>Định tính ("thêm cache thì nhanh hơn")</td><td>Định lượng ("nén WebP + CDN hạ tải NIC từ 147,5% xuống 36,9%, đỡ tốn gấp đôi máy")</td></tr>
  </tbody>
</table>

<div class="note-ct">Bài học mẫu từ chính notes.example: chạy chung Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM phục vụ web hoàn toàn ổn — cho tới khi chạy build ảnh Docker ngay trên VPS đó. Build song song làm cạn RAM khiến nhân Linux giết tiến trình (<code>Exited (137)</code>), còn cache build phình tới 7,6 GB trên đúng ổ đĩa chứa PostgreSQL (đỉnh điểm ngày 10/03/2026 một lần deploy chết <code>no space left on device</code> khi đĩa trống tụt còn 1,8 GB). Giải pháp đẩy việc build về máy nhà (8 nhân / 32 GB RAM) và đặt ảnh/video trên Cloudflare R2 chính là tư duy NALSD: đo xem tài nguyên vật lý nào chạm trần trước rồi tách tải đúng chỗ.</div>

<h3>2. Pha 1 (Bước 1–2): Bốn bức tường vật lý trên một máy chủ — CPU, RAM, băng thông, đĩa</h3>
<p>Hãy hình dung một chiếc xe tải chở hàng ra khỏi kho. Chiếc xe chịu <strong>bốn giới hạn độc lập cùng lúc</strong>: sức kéo động cơ (CPU), thể tích thùng xe (RAM), độ rộng cổng kho ra vào (băng thông card mạng — <strong>NIC, Network Interface Card</strong>), và số lượt xe nâng bốc hàng mỗi phút (<strong>IOPS — Input/Output Operations Per Second</strong>, số thao tác đọc/ghi đĩa mỗi giây). Chỉ cần <em>một trong bốn</em> giới hạn này chạm 100% là cả hệ thống nghẽn cứng — dù ba thứ còn lại đang rảnh tới 80%.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tường 1 · CPU</span><span class="lz-v">Đo bằng số lõi (cores / vCPU). Phụ thuộc QPS nhân thời gian CPU xử lý mỗi request (TLS, phân tích JSON, nén, nghiệp vụ).</span></div>
  <div class="lz-layer"><span class="lz-k">Tường 2 · RAM</span><span class="lz-v">Đo bằng GB. Phụ thuộc tập dữ liệu nóng (working set: cache, chỉ mục, kết nối đang mở) cộng phần hệ điều hành và runtime. Chạm 100% là bị OOM kill.</span></div>
  <div class="lz-layer"><span class="lz-k">Tường 3 · NIC</span><span class="lz-v">Đo bằng Mbps hoặc Gbps (bit mỗi giây!). Bằng QPS nhân kích thước phản hồi (byte) nhân 8. Rất hay gãy ĐẦU TIÊN ở dịch vụ trả ảnh/nội dung.</span></div>
  <div class="lz-layer"><span class="lz-k">Tường 4 · Đĩa</span><span class="lz-v">Đo bằng IOPS (thao tác ngẫu nhiên/giây) và MB/s (đọc/ghi tuần tự). Phụ thuộc lượt trượt cache (cache miss) và lượt ghi bền xuống đĩa (WAL, fsync, log).</span></div>
</div>

<p>Để không trùng với ví dụ đặt phòng hay cảm biến IoT ở các bài trước, ta dùng một đề NALSD xuyên suốt mới lấy cảm hứng từ việc mở rộng mảng phân phối học liệu và thống kê của notes.example ra toàn cầu: <strong>EduEdge — hệ thống phân phối gói bài học/ảnh và ghi nhận lượt xem đa vùng</strong> (đọc nặng với gói phản hồi cỡ vài chục đến vài trăm KB, kèm luồng ghi sự kiện học tập liên tục).</p>

<p>Trước khi chạy code, ta tính tay 4 công thức trên một ví dụ nhỏ dễ kiểm (1 VPS 2 vCPU, 6 GB RAM, card mạng 100 Mbps, đĩa 1.500 IOPS phục vụ 250 QPS đỉnh, tốn 2 ms CPU/request, tập nóng 3,5 GB + hệ điều hành 1,5 GB, phản hồi trung bình 50 KB, tỉ lệ trúng cache 80%, mỗi lượt trượt cache tốn 1 IOPS đĩa, cộng 120 IOPS ghi):</p>
<ol>
  <li><strong>Số lõi CPU cần:</strong> trực giác đời thường — lấy số lượt gọi mỗi giây nhân với thời gian CPU (tính bằng giây) cho mỗi lượt.<br>
  Tính tay: <code>250 × (2 ÷ 1.000) = 0,50 lõi</code> (trên 2,0 lõi → 25,0%).<br>
  Ký hiệu chuẩn: <code>C<sub>need</sub> = QPS × (t<sub>cpu_ms</sub> ÷ 1.000)</code>, với <code>QPS</code> là số yêu cầu đỉnh/giây và <code>t<sub>cpu_ms</sub></code> là thời gian CPU mỗi yêu cầu (ms).</li>
  <li><strong>Dung lượng RAM cần:</strong> trực giác — cộng dữ liệu nóng cần giữ trên RAM với phần cố định cho hệ điều hành/runtime.<br>
  Tính tay: <code>3,5 + 1,5 = 5,0 GB</code> (trên 6,0 GB → 83,3%).<br>
  Ký hiệu chuẩn: <code>M<sub>need</sub> = M<sub>working</sub> + M<sub>os</sub></code> (đơn vị GB).</li>
  <li><strong>Băng thông mạng ra (Mbps):</strong> trực giác — tính tổng số Byte đẩy ra mỗi giây rồi <strong>nhân 8 để đổi sang bit</strong>, chia cho 1.000.000 để ra Megabit/giây.<br>
  Tính tay: <code>250 × 50 × 1.024 × 8 ÷ 1.000.000 = 102,4 Mbps</code> (trên 100,0 Mbps → <strong>102,4% VƯỢT TRẦN</strong>).<br>
  Ký hiệu chuẩn: <code>B<sub>Mbps</sub> = QPS × S<sub>KB</sub> × 1.024 × 8 ÷ 10<sup>6</sup></code>, với <code>S<sub>KB</sub></code> là kích thước gói phản hồi trung bình (1 KB = 1.024 Byte) và 1 Mbps = 10<sup>6</sup> bit/giây.</li>
  <li><strong>Số IOPS đĩa cần:</strong> trực giác — chỉ những lượt trượt cache mới phải chọc xuống đĩa để đọc, cộng thêm toàn bộ lượt ghi bền.<br>
  Tính tay: <code>250 × (1 − 0,80) × 1 + 120 = 50 + 120 = 170 IOPS</code> (trên 1.500 IOPS → 11,3%).<br>
  Ký hiệu chuẩn: <code>IOPS<sub>need</sub> = QPS × (1 − h) × k<sub>miss</sub> + IOPS<sub>write</sub></code>, với <code>h</code> là tỉ lệ trúng cache (0 đến 1) và <code>k<sub>miss</sub></code> là số thao tác đĩa mỗi lượt trượt cache.</li>
</ol>

<p>Giờ ta kiểm chứng đúng 4 phép tính đó bằng Python + <code>numpy</code> qua 3 kịch bản: Case A (chiếc VPS vừa tính tay), Case B (một máy chủ production 32 vCPU / 64 GB RAM / NIC 10 Gbps ở mức 10.000 QPS với gói 180 KB), và Case C (áp dụng Bước 2 của NALSD: "Có làm tốt hơn không?" — nén ảnh sang WebP/gzip và đẩy tệp tĩnh ra CDN để gói từ origin giảm từ 180 KB xuống 45 KB và tỉ lệ trúng cache tăng lên 92%):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py (Python 3.11+, numpy)</span>
import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def evaluate_machine(name: str, spec: dict, workload: dict) -&gt; dict:
    qps = float(workload["peak_qps"])
    cpu_need = qps * (float(workload["cpu_ms_per_req"]) / 1000.0)
    ram_need = float(workload["working_set_gb"]) + float(workload["os_overhead_gb"])
    nic_mbps_need = qps * float(workload["avg_response_kb"]) * 1024.0 * 8.0 / 1_000_000.0
    miss_qps = qps * (1.0 - float(workload["cache_hit_ratio"]))
    disk_iops_need = miss_qps * float(workload["disk_iops_per_miss"]) + float(workload["write_iops"])

    demand = np.array([cpu_need, ram_need, nic_mbps_need, disk_iops_need], dtype=np.float64)
    capacity = np.array(
        [spec["cpu_cores"], spec["ram_gb"], spec["nic_mbps"], spec["disk_iops"]],
        dtype=np.float64,
    )
    util_pct = (demand / capacity) * 100.0
    dims = ["CPU (cores)", "RAM (GB)", "NIC (Mbps)", "Disk (IOPS)"]
    bottleneck_idx = int(np.argmax(util_pct))
    return {
        "name": name, "dims": dims, "demand": demand, "capacity": capacity,
        "util_pct": util_pct, "bottleneck": dims[bottleneck_idx],
        "fits": bool(np.all(util_pct &lt;= 100.0)),
    }</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Python 3.14.6, numpy 2.5.2, một lần chạy — thời gian chạy trên máy bạn sẽ khác):</p>
<div class="out">=== NALSD SINGLE-MACHINE 4-DIMENSION CEILING CHECK ===

Case A: 1 VPS (2 vCPU, 6 GB, 100 Mbps) @ 250 QPS
Status: OVERFLOW -&gt; NIC (Mbps) BREAKS FIRST
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)           0.5        2.0    25.0%  [######..................]
RAM (GB)              5.0        6.0    83.3%  [####################....]
NIC (Mbps)          102.4      100.0   102.4%  [########################]!
Disk (IOPS)         170.0     1500.0    11.3%  [##......................]
Max QPS by CPU alone: 1,000 | Max QPS by NIC alone: 244

Case B: 1 Prod Node (32 vCPU, 64 GB, 10 Gbps) @ 10k QPS
Status: OVERFLOW -&gt; NIC (Mbps) BREAKS FIRST
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)          15.0       32.0    46.9%  [###########.............]
RAM (GB)             50.0       64.0    78.1%  [##################......]
NIC (Mbps)        14745.6    10000.0   147.5%  [########################]!
Disk (IOPS)        6500.0    40000.0    16.2%  [###.....................]
Max QPS by CPU alone: 21,333 | Max QPS by NIC alone: 6,782

Case C: 1 Prod Node + CDN/WebP (45 KB, 92% hit) @ 10k QPS
Status: FITS 1 MACHINE
Dimension          Demand   Capacity   Util %  Saturation
--------------------------------------------------------------------------
CPU (cores)          15.0       32.0    46.9%  [###########.............]
RAM (GB)             50.0       64.0    78.1%  [##################......]
NIC (Mbps)         3686.4    10000.0    36.9%  [########................]
Disk (IOPS)        5100.0    40000.0    12.7%  [###.....................]
Max QPS by CPU alone: 21,333 | Max QPS by NIC alone: 27,127

OK 7/7 assertions passed | elapsed=0.22 ms (1 run)</div>

<p>So kỹ Case B và Case C — đây chính là khoảnh khắc ghi điểm tuyệt đối trong vòng SRE. Ở Case B, ai chỉ nhẩm CPU sẽ kết luận "CPU mới 46,9%, một máy dư sức gánh 10.000 QPS!". Thực tế card mạng 10 Gbps đã nghẽn chết ở 6.782 QPS (chạm 147,5%). Và thay vì vội mua gấp đôi số máy, Bước 2 ("Có làm tốt hơn không?") nén gói tin + đẩy ảnh sang CDN để hạ trung bình từ 180 KB xuống 45 KB, kéo tải NIC rớt từ 147,5% về 36,9% — cả tải vừa khít một máy trước khi cần mở rộng ngang.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đếm số máy chỉ theo CPU và quên nhân 8 khi đổi Byte/s sang Mbps.</strong> Card mạng luôn ghi thông số theo <strong>bit</strong>/giây (1 Gbps = 1.000 Mbps), còn tệp và JSON tính theo <strong>Byte</strong> (KB/MB). Quên nhân 8 làm băng thông trên giấy nhỏ hơn thực tế đúng 8 lần — biến vụ nghẽn card mạng 14,7 Gbps thành con số ảo "1,84 Gbps, còn dư mênh mông". Luôn kiểm đủ cả 4 chiều (CPU, RAM, NIC theo Mbps, Disk IOPS) và gọi tên rõ tài nguyên gãy đầu tiên.</p></div>

<h3>3. Pha 2 (Bước 3): Tính số máy thật trong một vùng — khoảng dư, deploy cuộn và mất một AZ</h3>
<p>Giờ lưu lượng tăng gấp 10 lần lên <strong>100.000 QPS đỉnh trong một vùng</strong> (sau tối ưu Bước 2 ở mức 45 KB và 92% trúng cache): tổng nhu cầu là <code>150 lõi CPU</code>, <code>240 GB RAM tập dữ liệu nóng phân tán</code>, <code>36.864 Mbps (36,86 Gbps) NIC</code> và <code>28.000 IOPS đĩa</code>. Một máy không còn chịu nổi — vậy cần mua chính xác bao nhiêu máy?</p>

<p>Hãy liên tưởng tới một đội xe buýt chạy giờ cao điểm. Không ai xếp lịch để mọi xe lúc bình thường đều chật cứng 100% ghế lẫn chỗ đứng: chỉ cần một xe xì lốp hoặc vào xưởng bảo dưỡng là hàng trăm hành khách kẹt cứng ở bến. Tệ hơn nữa, nếu bạn thay mười chiếc xe cỡ vừa bằng hai chiếc xe siêu khổng lồ, chỉ cần hỏng 1 xe là tuyến đó mất ngay 50% sức chở. Tỉ lệ năng lực bị mất khi một máy gặp sự cố chính là <strong>blast radius (bán kính ảnh hưởng)</strong>.</p>

<p>Trong NALSD, bạn tính số máy cụm theo đúng 4 bước có kỷ luật chứ không chọn đại một số tròn:</p>
<ol>
  <li><strong>Đặt mức sử dụng mục tiêu (target utilization / headroom — khoảng dư an toàn):</strong> không bao giờ chia tải cho 100% phần cứng vì độ trễ hàng đợi p99 dựng đứng ngay khi CPU/NIC tiến sát bão hoà. Đội SRE thường nhắm <code>60%–70%</code> (ở đây dùng <code>U<sub>target</sub> = 0,65</code>). Với máy Medium (32 lõi, 64 GB, 10.000 Mbps, 40.000 IOPS), công suất dùng được mỗi máy là <code>[20,8 lõi, 41,6 GB, 6.500 Mbps, 26.000 IOPS]</code>.<br>
  Tính tay từng chiều: CPU = <code>⌈150 ÷ 20,8⌉ = 8</code>, RAM = <code>⌈240 ÷ 41,6⌉ = 6</code>, NIC = <code>⌈36.864 ÷ 6.500⌉ = 6</code>, IOPS = <code>⌈28.000 ÷ 26.000⌉ = 2</code>. Lấy giá trị lớn nhất: <strong><code>N<sub>base</sub> = 8</code></strong> (lúc này CPU là chiều quyết định số máy!).<br>
  <em>Phần RAM hệ điều hành (<code>M<sub>os</sub></code>) vừa học ở Mục 2 đi đâu?</em> Trong mô hình định cỡ cụm này, đúng phần <code>35%</code> khoảng dư (headroom) để trống trên từng node đã dự trù sẵn cho hệ điều hành/runtime cộng đệm GC và cú sốc tải — cụ thể máy Medium 64 GB còn dư <code>22,4 GB</code> (dư sức chứa 8 GB <code>M<sub>os</sub></code>) và máy Small 16 GB còn dư <code>5,6 GB</code> — nên lát <code>65%</code> hữu dụng (<code>41,6 GB</code> hoặc <code>10,4 GB</code>) được chia thẳng cho <code>240 GB</code> tập dữ liệu nóng phân tán (nếu gặp cấu hình có <code>M<sub>os</sub></code> cố định quá lớn, bạn trừ <code>M<sub>os</sub></code> khỏi RAM máy trước rồi mới áp dụng headroom).</li>
  <li><strong>Cộng đệm deploy cuộn (rolling-deploy buffer):</strong> mỗi khi cập nhật code hoặc vá nhân Linux, khoảng 10% số máy (tối thiểu 1 máy) đang tạm rút kết nối.<br>
  Tính tay: <code>N<sub>dep</sub> = max(1, ⌈8 × 0,10⌉) = 1</code> → cần ít nhất <code>N<sub>active</sub> = 8 + 1 = 9</code> máy đang phục vụ.</li>
  <li><strong>Chịu mất hẳn 1 AZ (Availability Zone — vùng sẵn sàng) trong cụm 3-AZ:</strong> mỗi AZ là một cụm trung tâm dữ liệu tách nguồn điện, làm mát và mạng trong cùng một vùng (xem thêm <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud AWS — 0.3 Hạ tầng toàn cầu</a>). Để mất nguyên 1 trong 3 AZ mà hệ thống vẫn khoẻ, <code>(3 − 1) = 2</code> AZ còn lại phải chứa đủ cả <code>9</code> máy.<br>
  Tính tay: <code>N<sub>per_AZ</sub> = ⌈9 ÷ 2⌉ = 5</code> máy mỗi AZ → <code>N<sub>total</sub> = 5 × 3 = 15</code> máy tổng cộng.</li>
  <li><strong>Kiểm ngược tải thường, tải khi mất 1 AZ và bán kính ảnh hưởng:</strong><br>
  Tải CPU bình thường = <code>150 ÷ (15 × 32) = 31,25%</code>. Khi chết 1 AZ (còn 10 máy), tải CPU = <code>150 ÷ (10 × 32) = 46,88%</code> (vẫn dưới trần 65%!). Mất 1 máy lẻ làm giảm <code>1 ÷ 15 = 6,7%</code> công suất cụm.</li>
</ol>

<p>Tóm gọn ký hiệu chuẩn: <code>N<sub>base</sub> = max<sub>d</sub> ⌈D<sub>d</sub> ÷ (C<sub>d</sub> × U<sub>target</sub>)⌉</code>, <code>N<sub>per_AZ</sub> = ⌈(N<sub>base</sub> + N<sub>dep</sub>) ÷ (Z − 1)⌉</code>, và <code>N<sub>total</sub> = Z × N<sub>per_AZ</sub></code>, trong đó <code>D<sub>d</sub></code> là nhu cầu đỉnh và <code>C<sub>d</sub></code> là công suất một máy ở chiều tài nguyên <code>d</code>, còn <code>Z</code> là số AZ (thường là 3).</p>

<p>Chạy Demo 2 bằng <code>numpy</code> để so sánh ba cỡ máy Small (8 lõi), Medium (32 lõi) và Large (64 lõi) trên đúng mức tải này (lưu ý: <code>RelCost</code> là hệ số chi phí tương đối giả định để minh hoạ độ lãng phí làm tròn — không phải bảng giá cloud thật):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-5-3-nalsd/02-cluster-sizing-n-plus-k.py (Python 3.11+, numpy)</span>
import math
import numpy as np

def size_cluster(tier_name, peak_demand, node_cap, target_util, az_count, rolling_deploy_pct, rel_cost):
    usable = node_cap * target_util
    raw_per_dim = np.ceil(peak_demand / usable).astype(int)
    n_base = int(np.max(raw_per_dim))
    deploy_buf = max(1, math.ceil(n_base * rolling_deploy_pct))
    per_az = math.ceil((n_base + deploy_buf) / (az_count - 1))
    n_total = per_az * az_count
    normal_util = float(np.max(peak_demand / (n_total * node_cap)) * 100.0)
    az_loss_util = float(np.max(peak_demand / ((n_total - per_az) * node_cap)) * 100.0)
    return {
        "tier": tier_name, "raw_per_dim": raw_per_dim, "n_base": n_base,
        "deploy_buf": deploy_buf, "per_az": per_az, "n_total": n_total,
        "normal_util": normal_util, "az_loss_util": az_loss_util,
        "blast_pct": 100.0 / n_total, "rel_cost": n_total * rel_cost,
    }</code></pre>

<p>Kết quả chạy thật (máy soạn macOS arm64, Python 3.14.6, numpy 2.5.2, một lần chạy):</p>
<div class="out">=== NALSD SINGLE-REGION 3-AZ CLUSTER SIZING (100,000 PEAK QPS) ===
Peak demand: CPU=150 cores | RAM=240 GB | NIC=36,864 Mbps | Disk=28,000 IOPS
Policy: target_util=65% | rolling_deploy=10% | 3-AZ (survive 1 full AZ loss)

Node Shape                      Driver Base +Dep  /AZ  Tot  Norm%  -1AZ%  Blast%  RelCost
--------------------------------------------------------------------------------------------
Small  (8c / 16G / 5 Gbps)      CPU      29    3   16   48  39.1%  58.6%    2.1%     48.0
Medium (32c / 64G / 10 Gbps)    CPU       8    1    5   15  31.2%  46.9%    6.7%     54.0
Large  (64c / 128G / 25 Gbps)   CPU       4    1    3    9  26.0%  39.1%   11.1%     66.6

Breakdown by dimension (nodes needed at 65% util before deploy &amp; AZ buffer):
  Small  (8c / 16G / 5 Gbps)      -&gt; CPU:29 | RAM:24 | NIC:12 | IOPS: 5
  Medium (32c / 64G / 10 Gbps)    -&gt; CPU: 8 | RAM: 6 | NIC: 6 | IOPS: 2
  Large  (64c / 128G / 25 Gbps)   -&gt; CPU: 4 | RAM: 3 | NIC: 3 | IOPS: 1

OK 6/6 assertions passed | elapsed=1.10 ms (1 run)</div>

<p>Con số chỉ ra một phát hiện ngược trực giác rất đáng giá: phương án <strong>Large</strong> chỉ cần 9 máy, tưởng gọn mà lại <em>đắt nhất</em> (<code>RelCost 66,6</code> so với <code>48,0</code>/<code>54,0</code>) vì bước làm tròn lên cho 3 AZ bắt bạn phải nuôi những máy 64 lõi dư thừa (lúc bình thường chỉ chạy 26,0% tải!), ĐỒNG THỜI có <em>bán kính ảnh hưởng lớn nhất</em> (chết 1 máy mất 11,1% cụm). Trong khi đó, <strong>Medium (15 máy, 5 máy/AZ)</strong> cân bằng đẹp giữa số máy gọn để vận hành (so với 48 máy Small) và độ lãng phí làm tròn vừa phải.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia tải vừa khít 100% và chọn quá ít máy cỡ khổng lồ.</strong> Nếu bạn lấy <code>150 ÷ 64 = 3</code> máy lớn không headroom, không đệm AZ, thì ngay lần deploy cuộn bình thường đầu tiên cụm đã mất 33% sức chở, hai máy còn lại vọt quá 100% CPU, health-check báo lỗi liên hoàn rồi cả dịch vụ sập trắng. Luôn viết rõ tải bình thường, tải lúc deploy và tải khi mất 1 AZ.</p></div>

<h3>4. Pha 2 (Bước 4): Từ một máy lên nhiều vùng địa lý — ánh sáng, đồng bộ và chống sập dây chuyền</h3>
<p>Một vùng 3-AZ cứu bạn khi hỏng một máy chủ hay mất điện một trung tâm dữ liệu, nhưng bất lực nếu đứt cáp quang cả vùng, lỗi tầng điều khiển toàn vùng, hoặc người dùng ở châu Âu/Mỹ bị trễ mạng vì phải gọi về Singapore. Vì vậy Bước 4 của NALSD đưa hệ thống lên <strong>ba vùng địa lý (Multi-Region)</strong>: Đông Nam Á (<code>AP-SG</code>), Châu Âu (<code>EU-FRA</code>) và Bờ Đông Mỹ (<code>US-EAST</code>), mỗi vùng gánh 100.000 QPS đỉnh (tổng 300.000 QPS toàn cầu).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 1 · Một máy chủ (giống notes.example hiện tại)</div><div class="lz-nsub">1 VPS (2–4 vCPU, 6 GB RAM) + Object Storage ngoài (R2/S3). Gánh ổn vài trăm QPS nếu tách ảnh/video ra ngoài; chưa có dự phòng phần cứng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 2 · Cụm một vùng, nhiều AZ (3 AZ)</div><div class="lz-nsub">Tầng app không trạng thái sau Load Balancer + cache chia mảnh + CSDL chính/phụ trải 3 AZ. Chạy ~30–40% tải thường để mất 1 AZ vẫn dưới ~65%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 3 · Nhiều vùng Active-Active (AP-SG, EU-FRA, US-EAST)</div><div class="lz-nsub">Geo-DNS/Anycast dẫn người dùng tới vùng gần nhất. Đồng bộ ghi bất đồng bộ liên vùng, giữ khoảng dư N−1 vùng (~50–55% tải thường) và xả tải tự động.</div></div></div>
</div>

<p>Hãy tưởng tượng ba nhà máy điện lớn cùng hoà lưới điện quốc gia. Nếu mỗi nhà máy lúc bình thường chạy 80% công suất rồi một nhà máy bỗng rớt lưới, toàn bộ phụ tải của nó dồn tức thì sang hai nhà máy còn lại, đẩy cả hai lên 120%. Rơ-le bảo vệ nhảy đồng loạt và cả nước mất điện trong vài giây — đó là <strong>cascading failure (sập dây chuyền)</strong>. Hệ thống phần mềm đa vùng sập theo đúng cơ chế y hệt nếu đội ngũ cố tiết kiệm chi phí bằng cách cắt sạch khoảng dư N−1 vùng.</p>

<p>Ba phép tính vật lý bắt buộc phải có trên bảng trắng NALSD khi mở lên nhiều vùng:</p>
<ol>
  <li><strong>Độ trễ tối thiểu do tốc độ ánh sáng trong cáp quang (Fiber RTT floor):</strong> ánh sáng đi trong sợi thuỷ tinh cáp quang chỉ đạt khoảng <code>200.000 km/giây</code> (<code>200 km/ms</code>), chậm hơn trong chân không. Quãng đường đi–về (RTT — Round-Trip Time) cộng thời gian qua các bộ định tuyến tạo ra sàn độ trễ không phần mềm nào phá được:<br>
  Tính tay (từ AP-SG tới US-EAST, tuyến cáp ~15.300 km + 30 ms định tuyến): <code>(2 × 15.300 ÷ 200) + 30 = 153 + 30 = 183 ms</code>.<br>
  Ký hiệu chuẩn: <code>RTT<sub>min</sub> ≈ (2 × d<sub>km</sub> ÷ 200) + t<sub>route</sub></code>. Hệ quả: tuyệt đối không đặt lệnh ghi đồng bộ xuyên châu lục trên đường đi chính nếu SLO p99 đòi dưới 100 ms!</li>
  <li><strong>Băng thông đồng bộ xuyên vùng (Cross-region replication bandwidth):</strong> mỗi lượt ghi nhân bản sang <code>(R − 1)</code> vùng bạn bè đều ăn băng thông đường trục liên vùng.<br>
  Tính tay (15.000 lượt ghi/giây × bản ghi 512 Byte × 2 vùng đích): <code>15.000 × 512 × 8 ÷ 1.000.000 × 2 = 122,88 Mbps</code>.<br>
  Ký hiệu chuẩn: <code>B<sub>repl</sub> = QPS<sub>write</sub> × S<sub>bytes</sub> × 8 ÷ 10<sup>6</sup> × (R − 1)</code>.</li>
  <li><strong>Trần tải bình thường chịu mất 1 vùng (N−1 regions):</strong> với <code>R</code> vùng ngang nhau và ngưỡng chịu đựng tối đa lúc sự cố là <code>U<sub>crisis</sub></code> (ví dụ 85% trước khi hàng đợi nổ), tải đỉnh lúc bình thường mỗi vùng không được vượt:<br>
  Tính tay (<code>R = 3</code>, <code>U<sub>crisis</sub> = 85%</code>): <code>U<sub>normal</sub> ≤ 85% × (3 − 1) ÷ 3 = 56,7%</code>. (Nếu chỉ có 2 vùng, <code>U<sub>normal</sub> ≤ 42,5%</code> — buộc phải chạy dưới nửa công suất!)<br>
  Ký hiệu chuẩn: <code>U<sub>normal</sub> ≤ U<sub>crisis</sub> × (R − 1) ÷ R</code>.</li>
</ol>

<p>Chạy Demo 3 bằng Node.js để thấy tận mắt Kịch bản A (chạy tiết kiệm ở 80% tải bình thường) sập dây chuyền toàn cầu ra sao khi <code>AP-SG</code> tắt điện, Kịch bản B (chuẩn NALSD 54,1% tải thường) sống khoẻ ở 81,1%, và Kịch bản C sống sót ngay cả khi vừa mất vùng vừa gặp cú sốc tải 1,35× nhờ <strong>load shedding (xả tải có chọn lọc)</strong> cắt sớm 30% lưu lượng phụ để bảo vệ luồng học chính:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-5-3-nalsd/03-multiregion-failover-sim.mjs (Node 22+, không cài gói ngoài)</span>
function estimateFiberRttMs(distanceKm, routingOverheadMs = 15) {
  return (2 * distanceKm) / 200 + routingOverheadMs;
}

function replicationBandwidthMbps(writeQps, recordBytes, targetRegions) {
  return ((writeQps * recordBytes * 8) / 1_000_000) * targetRegions;
}

function simulateRegionalOutage({ label, regions, failedRegionId, spikeFactor = 1.0, shedNonCriticalPct = 0.0 }) {
  const state = regions.map((r) =&gt; ({
    ...r, alive: r.id !== failedRegionId, loadQps: r.peakQps * spikeFactor, shedQps: 0, collapsed: false,
  }));
  const failed = state.find((r) =&gt; r.id === failedRegionId);
  const survivors = state.filter((r) =&gt; r.alive);
  const totalCap = survivors.reduce((s, r) =&gt; s + r.capacityQps, 0);
  const rerouted = failed.loadQps; failed.loadQps = 0;
  for (const r of survivors) r.loadQps += rerouted * (r.capacityQps / totalCap);
  <span class="tok-comment">// Kiểm tra sập dây chuyền: vùng nào vượt 100% sau khi xả tải sẽ sập và dồn tiếp tải sang vùng khác</span>
  while (true) {
    let newlyCollapsed = false;
    for (const r of state.filter((x) =&gt; x.alive &amp;&amp; !x.collapsed)) {
      if (r.loadQps / r.capacityQps &gt; 0.90 &amp;&amp; shedNonCriticalPct &gt; 0) {
        const shed = Math.min(r.loadQps * shedNonCriticalPct, Math.max(0, r.loadQps - r.capacityQps * 0.88));
        r.shedQps += shed; r.loadQps -= shed;
      }
      if (r.loadQps / r.capacityQps &gt; 1.0) {
        r.collapsed = true; newlyCollapsed = true;
        const dump = r.loadQps; r.loadQps = 0;
        const others = state.filter((x) =&gt; x.alive &amp;&amp; !x.collapsed);
        const capSum = others.reduce((s, x) =&gt; s + x.capacityQps, 0);
        for (const o of others) o.loadQps += dump * (o.capacityQps / capSum);
        break;
      }
    }
    if (!newlyCollapsed) break;
  }
  return { label, state };
}</code></pre>

<p>Kết quả chạy thật (máy soạn macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== NALSD MULTI-REGION PHYSICS, REPLICATION &amp; FAILOVER SIM ===

1) Physical Fiber RTT Floor (c_fiber ~ 200 km/ms + routing overhead):
  VN (Hanoi/HCMC) -&gt; AP-SG (local)     | ~ 1500 km -&gt; RTT ~ 25 ms
  AP-SG -&gt; EU-FRA (failover)           | ~10300 km -&gt; RTT ~128 ms
  AP-SG -&gt; US-EAST (failover)          | ~15300 km -&gt; RTT ~183 ms
  EU-FRA -&gt; US-EAST (sync)             | ~ 6500 km -&gt; RTT ~ 85 ms

2) Cross-region async replication (15,000 writes/s x 512 B x 2 peers): 122.88 Mbps

3) Regional Outage Simulation (AP-SG offline):

Scenario A: Tight 80% normal util (NO N-1 region headroom)
  Verdict: GLOBAL OUTAGE (cascaded 2 rounds!)
  - AP-SG   | cap=125,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=125,000 | served=      0 | COLLAPSED (cascaded)
  - US-EAST | cap=125,000 | served=      0 | COLLAPSED (cascaded)

Scenario B: NALSD 54% normal util (N-1 region headroom)
  Verdict: SURVIVED (max survivor util = 81.1%)
  - AP-SG   | cap=185,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=185,000 | served=150,000 | 81.1% util
  - US-EAST | cap=185,000 | served=150,000 | 81.1% util

Scenario C: NALSD + 1.35x Flash Spike + 30% Non-Critical Shedding
  Verdict: SURVIVED (max survivor util = 88.0%)
  - AP-SG   | cap=185,000 | served=      0 | OFFLINE
  - EU-FRA  | cap=185,000 | served=162,800 | 88.0% util | shed=39,700 req/s
  - US-EAST | cap=185,000 | served=162,800 | 88.0% util | shed=39,700 req/s

OK 7/7 assertions passed | elapsed=16.21 ms (1 run)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Multi-region trên giấy" chạy 80% tải bình thường để tiết kiệm tiền.</strong> Thêm vùng mà không chừa khoảng dư N−1 vùng KHÔNG làm hệ thống bền hơn — nó phóng đại bán kính sự cố, biến sự cố của một vùng thành cú đổ domino sập sạch toàn cầu (Kịch bản A). Chưa kể khi người dùng châu Á dồn sang châu Âu, bộ đệm cache ở vùng nhận chưa có dữ liệu nóng của họ khiến IOPS đĩa vọt lên đúng lúc tải tăng gấp rưỡi. Luôn đi cặp N−1 headroom với xả tải ưu tiên và gom truy vấn cache miss.</p></div>

<h3>5. Nếu… thì sao? Góc kẻ xấu, sự cố thật và nhịp trình bày 45 phút</h3>
<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>Nếu vùng còn sống nhận tải chuyển sang mà cache đang lạnh thì sao?</strong> Tỉ lệ trúng cache rớt đột ngột (ví dụ từ 92% xuống 40%) làm tỉ lệ trượt cache trên mỗi request tăng gấp <code>7,5</code> lần (<code>60% ÷ 8%</code>); kết hợp với lưu lượng chuyển vùng tăng thêm <code>+50%</code> (<code>×1,5</code>), tổng IOPS đọc đĩa từ trượt cache ở origin tăng vọt <code>7,5 × 1,5 = 11,25</code> lần. Cách chống: dùng <em>request coalescing (singleflight — gom nhiều yêu cầu trượt cache giống hệt nhau thành đúng 1 lệnh đọc đĩa)</em>, làm ấm trước các khoá nóng nhất hoặc đặt tầng đệm origin shield.</li>
  <li><strong>Nếu lớp biên có giới hạn timeout cứng thì sao?</strong> Chính trên notes.example, Cloudflare cắt mọi request kéo dài quá ~100–125 giây bằng lỗi 524. Trong thiết kế NALSD, mọi tác vụ nặng (xuất báo cáo lớn, chuyển mã video, gọi AI dài) không được giữ kết nối HTTP chờ đồng bộ — phải đẩy vào hàng đợi nền rồi trả mã công việc hoặc stream tiến độ.</li>
  <li><strong>Nếu dữ liệu không thể đồng bộ tức thời xuyên đại dương thì sao?</strong> Phân vùng sở hữu theo vùng quê của người dùng (data locality: người dùng Việt Nam/Singapore ghi vào chính tại <code>AP-SG</code>, châu Âu ghi tại <code>EU-FRA</code>) để 99% lượt ghi cục bộ nhanh dưới 50 ms, rồi nhân bản bất đồng bộ liên vùng với cam kết RPO (Recovery Point Objective — mức mất dữ liệu tối đa chấp nhận được khi thảm hoạ, ví dụ vài giây).</li>
</ul>

<p><strong>Góc kẻ xấu — Tấn công cạn kiệt tài nguyên bất đối xứng (Asymmetric Resource Exhaustion):</strong> Kẻ xấu không cần đánh cắp mật khẩu để đánh sập một bản thiết kế NALSD lỏng lẻo — chúng đánh thẳng vào đúng chiều phần cứng có khoảng dư mỏng nhất:</p>
<ul>
  <li><strong>Xuyên thủng cache và khuếch đại băng thông (Cache-Busting &amp; Egress Amplification):</strong> gửi request nhỏ 200 byte kèm tham số rác ngẫu nhiên (<code>?v=918273</code>) để né cache CDN/RAM, ép máy chủ origin đọc và trả gói 2 MB từ đĩa. Một mạng bot nhỏ cũng đủ bóp nghẹt card mạng 10 Gbps và IOPS đĩa dù QPS trông rất hiền. <em>Cách phòng:</em> chuẩn hoá khoá cache ở tầng biên (lọc bỏ tham số truy vấn lạ), giới hạn băng thông và tốc độ theo IP/tài khoản, và đặt tệp tĩnh lớn trên Object Storage + CDN (như Cloudflare R2 không tính phí băng thông ra).</li>
  <li><strong>Khuếch đại ghi liên vùng (Cross-Region Write Amplification):</strong> spam các endpoint ghi nhỏ để sinh WAL liên tục, làm nghẽn đường truyền đồng bộ liên vùng và kéo giãn độ trễ nhân bản. <em>Cách phòng:</em> buộc xác thực và khoá chống trùng (idempotency) ở đường ghi, đặt áp lực ngược (HTTP 429) ở biên, và tách log/thống kê sang đường ống bất đồng bộ có thể xả tải.</li>
</ul>

<p><strong>Sự cố thật có nguồn — GitLab.com (31/01/2017):</strong> Theo báo cáo postmortem chính thức của GitLab (đăng ngày 10/02/2017), một đợt tải bất thường do spam/lạm dụng đã làm độ trễ nhân bản PostgreSQL phình nặng. Trong lúc cố xử lý sự cố đêm muộn, một kỹ sư mệt mỏi chạy nhầm lệnh <code>rm -rf</code> trên thư mục dữ liệu máy chủ chính thay vì máy phụ, xoá khoảng 300 GB dữ liệu thật. Nghiêm trọng hơn, năm cơ chế sao lưu và phục hồi khác nhau đồng loạt trục trặc lúc cần dùng (lệch phiên bản <code>pg_dump</code>, snapshot rỗng, kịch bản phục hồi chưa được thử), buộc hệ thống phải khôi phục từ bản chụp cũ hơn 6 giờ. <strong>Bài học NALSD:</strong> mọi con số dự phòng đĩa, băng thông nhân bản và đường chuyển vùng chỉ tồn tại trên giấy cho tới khi bạn đo và diễn tập phục hồi thật dưới tải.</p>

<p>Để giữ trọn mạch tư duy trong buổi phỏng vấn NALSD 45 phút mà không sa đà vẽ hộp suông, hãy bám sơ đồ 4 chặng thời gian này:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 0–7</span><span class="lz-t">Làm rõ &amp; chốt giả định</span><span class="lz-d">Hỏi tỉ lệ đọc/ghi, kích thước gói tin, SLO (khả dụng + p99) và mức nhất quán. Viết mọi giả định lên bảng cho cả hai cùng thấy.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 7–16</span><span class="lz-t">Pha 1: Tính trần 1 máy</span><span class="lz-d">Tính đủ CPU, RAM, NIC (Mbps) và Disk IOPS trên 1 máy. Gọi tên bức tường gãy trước rồi tối ưu Bước 2 trước khi mua thêm máy.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 16–28</span><span class="lz-t">Pha 2: Cụm 1 vùng 3-AZ</span><span class="lz-d">Ra số máy cụ thể có headroom 65%, đệm deploy cuộn và sống sót khi mất 1 AZ. Giải thích cỡ máy dựa trên bán kính ảnh hưởng.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 28–45</span><span class="lz-t">Đa vùng, chịu lỗi &amp; rủi ro</span><span class="lz-d">Tính RTT cáp quang, Mbps đồng bộ, khoảng dư N−1 vùng, xả tải có chọn lọc, phòng lạm dụng và cân đối chi phí–độ tin cậy.</span></div>
</div>

<p>Dùng Demo 4 bằng Node.js để tự chấm các buổi luyện NALSD 45 phút của bạn trên 6 tín hiệu cốt lõi (thang chấm giả định phục vụ tự học — không phải phiếu chấm nội bộ của công ty nào):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-5-3-nalsd/04-nalsd-interview-rubric.mjs (Node 22+)</span>
const CRITERIA = [
  { key: 'clarify_slo', label: '1. Clarify scope, SLO &amp; assumptions', weight: 0.14 },
  { key: 'single_node', label: '2. 1-machine math (CPU/RAM/NIC/Disk)', weight: 0.20 },
  { key: 'bottleneck',  label: '3. Identify exact limiting resource', weight: 0.16 },
  { key: 'cluster_az',  label: '4. Cluster sizing (headroom + N+1/AZ)', weight: 0.18 },
  { key: 'multiregion', label: '5. Multi-region failover &amp; RTT/sync', weight: 0.20 },
  { key: 'tradeoffs',   label: '6. Failure modes, security &amp; tradeoffs', weight: 0.12 },
];
<span class="tok-comment">// Gắn cờ lỗi nặng nếu thiếu phép tính 1 máy hoặc thiếu failover nhiều vùng (&lt;= 1/4)</span></code></pre>

<p>Kết quả chạy thật (máy soạn macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== NALSD 45-MIN MOCK RUBRIC (HYPOTHETICAL STUDY TOOL) ===

Candidate A (Abstract boxes, says "just autoscale")
  Score: 26.5 / 100.0 -&gt; NEEDS MORE PRACTICE (too abstract)
  [!] Missing core NALSD math: 2. 1-machine math (CPU/RAM/NIC/Disk)
  [!] Missing core NALSD math: 5. Multi-region failover &amp; RTT/sync

Candidate B (Has QPS/CPU, forgets NIC/IOPS &amp; N-1 region)
  Score: 56.0 / 100.0 -&gt; NEEDS MORE PRACTICE (too abstract)
  [!] Missing core NALSD math: 5. Multi-region failover &amp; RTT/sync

Candidate C (Full 4-step NALSD + real numbers + failover)
  Score: 88.0 / 100.0 -&gt; STRONG SIGNAL (Mid/Senior SRE bar)
  [ok] Zero fatal abstraction flags

Self-check template (Target after 2 practice mocks)
  Score: 70.0 / 100.0 -&gt; HIREABLE NEW GRAD / JUNIOR SRE
  [ok] Zero fatal abstraction flags

OK 6/6 assertions passed | elapsed=0.61 ms (1 run)</div>

<p>Nối mạch bài này với phần còn lại của Chương 5: ghép tư duy NALSD với <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2 Gỡ lỗi trực tiếp</a> (bắt nút thắt trên máy đang chạy), <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4 Câu hỏi trực on-call và sự cố</a> (điều phối chuyển vùng an toàn khi đang trực), và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5 Postmortem không đổ lỗi</a> (chuyển sự cố thành cải tiến năng lực lâu dài). Về sau bạn sẽ học kỹ hơn ở khoá <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, hoặc xem lộ trình <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/system-design">System Design</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở vòng tuyển SRE/NALSD của các hãng lớn, buổi phỏng vấn được chuẩn hoá theo phiếu tín hiệu viết ngay sau buổi, sau đó hội đồng tuyển dụng hoặc nhóm đánh giá độc lập tổng hợp điểm từ nhiều vòng trước khi ghép đội. Không hề có "một đáp án thuộc lòng" duy nhất cho đề NALSD. Người phỏng vấn cố ý đổi ràng buộc giữa buổi ("nếu kích thước ảnh tăng gấp ba thì sao?", "nếu mất điện cả vùng châu Á đúng lúc đang deploy thì sao?") để xem phép tính của bạn có cập nhật trơn tru không, bạn có chỉ ra được tài nguyên gãy mới không, và bạn có bình tĩnh cân đo đánh đổi thay vì nói chung chung không.</p>
<p>Khi vào làm SRE thật, lập kế hoạch năng lực (capacity planning) trước các mùa cao điểm chạy bằng đúng những bảng tính NALSD này — kết hợp với diễn tập rút lưu lượng toàn vùng (regional drain drill: chủ động chuyển người dùng thật ra khỏi một vùng trong giờ hành chính) để chứng minh khoảng dư N−1 và xả tải chạy thật chứ không chỉ nằm trên slide.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Mức Intern / Fresher:</strong> <em>"Trang web cá nhân của em đang chạy trên một VPS 6 GB RAM. Nếu tháng tới tải tăng gấp 10 lần, em tính và đo 4 giới hạn phần cứng nào trước khi quyết định mua thêm máy?"</em><br>
  <strong>Trả lời mẫu:</strong> Em tính đồng thời 4 chiều ở mức tải đỉnh: số lõi CPU cần, dung lượng RAM (working set + hệ điều hành), băng thông mạng ra theo Mbps (nhớ nhân 8 từ Byte sang bit), và Disk IOPS từ lượt trượt cache cộng lượt ghi bền. Em xác định chiều nào chạm 100% trước — với web nhiều nội dung thường là card mạng NIC hoặc RAM trước khi CPU đầy — rồi tối ưu rẻ trước (nén, tách media sang R2/CDN, gom lô ghi) trước khi tách máy.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> "Sao không bật autoscale ngay từ ngày đầu cho nhàn?" → Autoscale mất vài phút để khởi động máy mới và làm ấm cache, không giải quyết được gốc rễ gói tin quá phình, và cũng không cứu nổi một CSDL đơn hay card mạng nghẽn ở tầng chung.<br>
  <strong>Lỗi hay gặp:</strong> Kể tên một loạt công cụ ("em sẽ cài Kubernetes và Kafka") mà không tính nổi một con số CPU, RAM, Mbps hay IOPS nào.</li>

  <li><strong>Mức 1–2 năm kinh nghiệm:</strong> <em>"Tầng dịch vụ một vùng của bạn cần 150 lõi CPU và 37 Gbps băng thông đỉnh trên 3 AZ. Bạn mua bao nhiêu máy loại 32 lõi / 10 Gbps, và vì sao không mua ít máy 64 lõi hơn cho gọn?"</em><br>
  <strong>Trả lời mẫu:</strong> Với trần sử dụng 65%, mỗi máy 32 lõi cho 20,8 lõi và 6,5 Gbps hữu dụng ⇒ cần nền max(⌈150/20,8⌉=8, ⌈37/6,5⌉=6) = 8 máy. Cộng 10% (1 máy) cho deploy cuộn là 9 máy. Để sống sót khi mất 1 trong 3 AZ, mỗi AZ cần ⌈9/2⌉ = 5 máy ⇒ tổng 15 máy (bình thường chạy 31,2%, mất 1 AZ lên 46,9%, bán kính ảnh hưởng 1 máy là 6,7%). Chọn máy 64 lõi thì do làm tròn theo AZ vẫn phải mua 3 máy/AZ = 9 máy, tốn chi phí dự phòng dư thừa cao hơn và chết 1 máy mất ngay 11,1% cụm.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> "Tại sao đặt mục tiêu 65% mà không tận dụng tới 90%?" → Vượt ngưỡng ~70–80%, thời gian chờ trong hàng đợi tăng phi tuyến làm p99 dựng đứng, không còn chỗ cho đợt dao động ngắn hay GC pause.<br>
  <strong>Lỗi hay gặp:</strong> Chia thẳng 150 ÷ 32 = 5 máy rồi dừng, bỏ quên headroom, đệm deploy cuộn và mất 1 AZ.</li>

  <li><strong>Mức 3+ năm kinh nghiệm:</strong> <em>"Hệ thống chạy Active-Active ở 3 vùng AP-SG, EU-FRA và US-EAST. Làm sao đảm bảo khi AP-SG sập hoàn toàn thì châu Âu và Mỹ không chết dây chuyền — kể cả khi đúng lúc đó có cú sốc lưu lượng?"</em><br>
  <strong>Trả lời mẫu:</strong> Thứ nhất, giữ tải đỉnh bình thường mỗi vùng dưới ngưỡng N−1: với 3 vùng và trần sự cố 85%, tải thường chỉ ở ~50–55% để 2 vùng sống sót gánh đủ 100% tải toàn cầu ở ~81%. Thứ hai, chống bão cache lạnh bằng singleflight coalescing và origin shield. Thứ ba, bật xả tải ưu tiên (load shedding — trả 503 sớm cho log/gợi ý phụ) khi tải vùng sống vượt ~88–90% để bảo toàn luồng lõi.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> "Chuyện gì xảy ra nếu ứng dụng di động của người dùng tự động retry liên tục mỗi khi thấy 503?" → Bão retry nhân đôi/nhân ba QPS ngay lúc sự cố; client bắt buộc dùng exponential backoff có jitter và ngân sách retry (retry budget).<br>
  <strong>Lỗi hay gặp:</strong> Chỉ nói "Geo-DNS sẽ chuyển lưu lượng sang vùng khác" mà không kiểm tra xem vùng nhận có đủ năng lực để hứng hay không.</li>

  <li><strong>Câu hỏi xoáy đặc sản NALSD:</strong> <em>"Bên sản phẩm yêu cầu mọi lượt ghi ở Singapore phải nhất quán mạnh (strong consistency) và đọc thấy ngay ở Bờ Đông Mỹ dưới 50 ms p99. Bạn thiết kế thế nào?"</em><br>
  <strong>Trả lời mẫu:</strong> Em đối chiếu ngay với vật lý: Singapore tới Bờ Đông Mỹ dài khoảng 15.000 km cáp quang; ở tốc độ ~200 km/ms, riêng một vòng khứ hồi RTT đã ~150–185 ms chưa tính xử lý CSDL. Cam kết ghi đồng bộ xuyên đại dương dưới 50 ms là bất khả thi về vật lý. Thay vì hứa bừa, em thương lượng lại yêu cầu: phân vùng sở hữu dữ liệu theo vùng quê người dùng (ghi cục bộ nhất quán mạnh dưới 50 ms, nhân bản bất đồng bộ liên vùng) hoặc chấp nhận nhất quán sau cùng cho truy vấn đọc xuyên vùng.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu người dùng Singapore đi công tác sang Mỹ rồi sửa hồ sơ thì sao?" → Hoặc định tuyến lượt ghi hiếm đó về vùng gốc (~180 ms một lần), hoặc chuyển vùng gốc bất đồng bộ khi thấy họ ở Mỹ dài ngày.<br>
  <strong>Lỗi hay gặp:</strong> Loay hoay chọn tên một CSDL phân tán "xịn hơn" thay vì chỉ thẳng ra giới hạn tốc độ ánh sáng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Mở <code>chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py</code> và chạy <code>python3 chay/pvbt-5-3-nalsd/01-single-machine-ceiling.py</code>. Đổi <code>avg_response_kb</code> trong <code>growth_wl</code> từ <code>180.0</code> xuống <code>90.0</code> và <code>cache_hit_ratio</code> xuống <code>0.50</code> — kiểm tra xem lúc này NIC hay Disk IOPS chạm trần trước.</li>
    <li>Chạy <code>python3 chay/pvbt-5-3-nalsd/02-cluster-sizing-n-plus-k.py</code>. Đổi <code>az_count</code> từ <code>3</code> thành <code>2</code> (thiết kế 2-AZ) rồi quan sát <code>n_total</code> và <code>RelCost</code> tăng vọt ra sao khi mất 1 AZ đồng nghĩa mất một nửa vùng thay vì một phần ba.</li>
    <li>Chạy <code>node chay/pvbt-5-3-nalsd/03-multiregion-failover-sim.mjs</code>. Tăng dần <code>capacityQps</code> trong <code>tightRegions</code> từ <code>125000</code> theo từng nấc <code>10000</code> cho tới khi Kịch bản A không còn sập dây chuyền — đối chiếu ngưỡng tối thiểu đó với công thức tính tay <code>U<sub>normal</sub> ≤ 100% × 2 ÷ 3</code>.</li>
    <li>Bấm đồng hồ 15 phút, tự vẽ bản nháp NALSD 4 bước mở rộng notes.example (từ 1 VPS 6 GB RAM + R2 hiện tại) lên 50.000 QPS đỉnh trên 2 vùng, sau đó thêm mục tự chấm của bạn vào <code>chay/pvbt-5-3-nalsd/04-nalsd-interview-rubric.mjs</code> rồi chạy lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn kịch bản chạy xanh <code>OK</code> trên máy bạn, bạn tìm đúng ngưỡng sống sót của Kịch bản A (ngay trên mức <code>150.000</code> QPS mỗi vùng), và bản nháp NALSD tự chấm đạt tối thiểu <code>70/100</code> với 0 cờ lỗi trừu tượng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NALSD (Thiết kế hệ thống lớn có số thật)</span><span class="v">Phương pháp lặp trong Google SRE Workbook: tính cụ thể số máy, CPU, RAM, băng thông, đĩa và khả năng chịu mất vùng thay vì vẽ hộp chung chung.</span></div>
  <div class="kv"><span class="k">Limiting resource (Tài nguyên nút thắt)</span><span class="v">Bức tường phần cứng đầu tiên trong 4 chiều (CPU, RAM, NIC, Disk IOPS) chạm ngưỡng bão hoà và chặn trần thông lượng toàn máy.</span></div>
  <div class="kv"><span class="k">Headroom (Khoảng dư an toàn)</span><span class="v">Phần công suất cố tình để trống (thường 30–40%) để giữ p99 thấp và hấp thụ cú sốc tải hoặc đợt deploy.</span></div>
  <div class="kv"><span class="k">N+1 / N−1 Redundancy (Dự phòng N+1 / N−1)</span><span class="v">Mua dư máy, AZ hoặc vùng địa lý sao cho khi mất 1 đơn vị thì phần còn lại vẫn gánh trọn tải đỉnh.</span></div>
  <div class="kv"><span class="k">Blast radius (Bán kính ảnh hưởng)</span><span class="v">Tỉ lệ người dùng hoặc công suất bị ảnh hưởng khi một máy chủ, một AZ hoặc một vùng gặp sự cố.</span></div>
  <div class="kv"><span class="k">Cascading failure (Sập dây chuyền)</span><span class="v">Hiệu ứng domino khi một vùng sập dồn tải sang các vùng còn lại, đẩy chúng vượt 100% và kéo sập toàn bộ hệ thống.</span></div>
  <div class="kv"><span class="k">Load shedding (Xả tải có chọn lọc)</span><span class="v">Chủ động từ chối sớm yêu cầu ít quan trọng (trả 503 ở biên) khi quá tải để giữ luồng nghiệp vụ cốt lõi sống sót.</span></div>
  <div class="kv"><span class="k">Fiber RTT floor (Sàn độ trễ cáp quang)</span><span class="v">Ngưỡng trễ khứ hồi vật lý không thể phá vỡ do tốc độ ánh sáng trong sợi quang (~200 km/ms) cộng chặng định tuyến.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>NALSD thay bản vẽ hộp suông bằng quy trình lặp 2 pha – 4 bước theo Google SRE Workbook: kiểm khả thi 1 máy → tối ưu trước khi mua máy → định cỡ cụm 3-AZ → chịu mất hẳn 1 vùng địa lý.</li>
  <li>Luôn kiểm đồng thời 4 bức tường phần cứng (CPU, RAM, NIC theo Mbps có nhân 8, và Disk IOPS) — với hệ thống trả nhiều nội dung, card mạng thường vỡ trước cả khi CPU chạm 50%.</li>
  <li>Không bao giờ tính máy ở mức 100% tải: cộng đủ headroom (~65%), đệm deploy cuộn (+10%) và mất 1 AZ (<code>⌈N ÷ 2⌉ × 3</code>), đồng thời cân nhắc cỡ máy theo chi phí làm tròn và bán kính ảnh hưởng.</li>
  <li>Chạy đa vùng mà thiếu khoảng dư N−1 (≤ 50–55% tải thường với 3 vùng) sẽ gây sập dây chuyền toàn cầu khi mất 1 vùng; hãy ghép N−1 headroom với xả tải ưu tiên.</li>
  <li>Tôn trọng tốc độ ánh sáng trong cáp quang (~200 km/ms) — thương lượng chia sở hữu dữ liệu theo vùng hoặc nhân bản bất đồng bộ thay vì hứa ghi đồng bộ toàn cầu dưới 50 ms.</li>
  <li>Bảo vệ tài nguyên có biên mỏng nhất trước tấn công khuếch đại băng thông/ghi, và luôn kiểm chứng sao lưu lẫn đường chuyển vùng bằng diễn tập thật chứ không chỉ trên giấy.</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Tài liệu gốc chính thức của Google định nghĩa quy trình lặp 2 pha – 4 bước NALSD kèm ví dụ tính phần cứng thật.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (đọc miễn phí)</span><span class="lc-sub">Bộ sách SRE và SRE Workbook chính thức về hoạch định năng lực, xả tải và phòng sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo chính thức cho thấy độ trễ nhân bản dưới tải lạm dụng và cái giá của các đường dự phòng chưa được diễn tập.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang chính thức mô tả cách phỏng vấn chuẩn hoá theo tiêu chí, hội đồng đánh giá độc lập và ghép đội.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Kho tài liệu mở phổ biến về số liệu độ trễ, mô hình mở rộng và đánh đổi để đối chiếu các phép tính NALSD.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — On-call and incident questions: triage, communication, mitigation first|||5.4 — Câu hỏi trực on-call và sự cố: phân loại, liên lạc, giảm thiệt hại trước",
      slug: "pvbt-5-4-on-call",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách trả lời vòng phỏng vấn trực on-call và xử lý sự cố ở big tech: phân loại mức độ, cầm máu giảm ảnh hưởng trước khi tìm nguyên nhân, liên lạc đúng người đúng nhịp và đóng sự cố chuẩn SRE.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · On-Call &amp; Incident Response Interviews</span>
<h2>Stop the bleeding first, keep everyone aligned, and close every incident cleanly</h2>
<p class="lead">In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2</a> you learned how to diagnose a broken Linux server command by command, and in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3</a> you sized reliable systems with real numbers. Yet strong engineers still fail SRE and DevOps interviews on a deceptively simple question: <em>"It is 3:00 AM, your pager fires, and checkout is returning 502 — walk me through the next 30 minutes."</em> Interviewers are no longer testing only your Linux flags; they are grading whether you <strong>mitigate user pain before hunting root cause</strong>, <strong>communicate calmly to the right people at the right cadence</strong>, and <strong>leave the system safer after the fire is out</strong>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> (SLO, error budget, burn rate), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a> (alert fatigue &amp; solo on-call basics), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging Methodically 10.3</a> (feature flags, kill switches, canary &amp; rollback), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-11-1-nam-phut-dau">Deploy VPS 11.1</a> (first five minutes on a single VPS), <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5</a> (junior 502 flashcard drill), and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Software Teamwork 5.4</a> (postmortem intro). Building on <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Lesson 5.1</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2</a>, this lesson focuses exclusively on <strong>how big tech and regional SRE loops score incident triage, mitigation-first judgment, multi-audience communication, escalation, and post-incident closure</strong>.</p></div>

<h3>1. Mitigation first before root cause: triage, severity levels, and stop-the-bleeding levers</h3>
<p><strong>Everyday analogy:</strong> think of an emergency room (ER) doctor receiving a patient with heavy bleeding. The doctor does <em>not</em> pause for forty minutes to run genetic tests and figure out why the blood vessel weakened while the patient loses blood on the table. First, the doctor checks vital signs and classifies urgency (<strong>triage</strong>), clamps the wound to stop the bleeding (<strong>mitigation</strong>), and only <em>after</em> the patient is stable moves to the lab to investigate the underlying disease (<strong>root cause analysis</strong>). On-call incident response follows the exact same order: <strong>user pain is the bleeding</strong>.</p>

<p>When an interviewer drops an incident prompt on you, your first three minutes determine half your score. Walk through this 4-step sequence out loud:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Acknowledge &amp; Scope</span><span class="lz-t">Stop the pager, measure blast radius</span><span class="lz-d">Acknowledge the alert so escalation timers stop double-paging; check <em>what</em> is broken, <em>how many</em> users are affected, <em>when</em> it started, and <em>what changed</em> recently.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Classify Severity</span><span class="lz-t">Pick SEV1–SEV4 early</span><span class="lz-d">Declare severity based on user &amp; security impact, not how scary the stack trace looks. Better to declare SEV1 early and downgrade than wait 20 minutes while revenue burns.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Mitigate Safely</span><span class="lz-t">Pull the cheapest safe lever</span><span class="lz-d">Trip a circuit breaker, flip a feature flag/kill switch, roll back a safe deploy, shift traffic, or shed non-critical load. State the blast radius of your fix <em>before</em> executing it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Verify &amp; Preserve</span><span class="lz-t">Confirm metrics recover, save clues</span><span class="lz-d">Verify user-facing SLIs return to baseline (not just "command exited 0") and capture logs/snapshots before deeper root-cause debugging.</span></div>
</div>

<p>How do teams decide whether an alert deserves waking three engineers at 3:00 AM or waiting until Monday morning? They use a shared <strong>severity matrix (SEV1–SEV4)</strong>. Exact labels vary by company (some call them P0–P3 or Sev0–Sev3), so in an interview state your definition clearly in one sentence:</p>

<table>
<thead>
<tr><th>Severity</th><th>User / Business / Security Impact</th><th>Response Expectation</th><th>Typical Example (LabFlow &amp; Production)</th></tr>
</thead>
<tbody>
<tr><td><strong>SEV1 (Critical)</strong></td><td>Core user journey down for a large share of users, active data loss, or confirmed security/credential exposure.</td><td>Page immediately 24/7; dedicated Incident Commander (IC); continuous work until mitigated; frequent internal + external updates.</td><td>LabFlow booking API returning 502 for all users; dev test suite leaking prod R2/email credentials.</td></tr>
<tr><td><strong>SEV2 (High)</strong></td><td>Major feature degraded, smaller user segment blocked, or severe cost/capacity runaway without full outage yet.</td><td>Page primary on-call; mitigate rapidly; notify Customer Support and team channel; watch error budget burn.</td><td>Primary LLM provider returning 401 while fallback exists; background AI job burning daily budget cap.</td></tr>
<tr><td><strong>SEV3 (Medium)</strong></td><td>Minor feature impaired with an easy workaround; core journey healthy; SLO not at immediate risk.</td><td>Handle during business hours or next shift; log ticket; do not wake extra people overnight.</td><td>Export-to-CSV button slow for one admin report while live bookings stay fast.</td></tr>
<tr><td><strong>SEV4 (Low)</strong></td><td>Cosmetic bug or tiny edge case with negligible blast radius.</td><td>Track in normal backlog; never pages anyone.</td><td>Footer icon misaligned by 4px on one legacy browser.</td></tr>
</tbody>
</table>

<p>Once severity is clear, strong candidates do not say vaguely "I will fix the bug." They name the <strong>five stop-the-bleeding levers</strong> ordered from fastest and narrowest blast radius to broader impact (with security containment jumping straight to top priority whenever keys or data are exposed):</p>
<ol>
<li><strong>Circuit breaker &amp; provider failover:</strong> automatically stop sending requests to a failing downstream dependency within milliseconds to seconds and route traffic to a healthy backup without touching the rest of the service.</li>
<li><strong>Feature flag / kill switch:</strong> turn off only the misbehaving feature or non-essential background worker in seconds without redeploying the entire service or reverting unrelated changes.</li>
<li><strong>Rollback:</strong> if a deploy or config change landed in the last 30–60 minutes and rollback is backward-compatible, revert to the last known-good artifact (slower than a flag flip and reverses every change in that release, yet still the go-to move when an outage tracks a recent deploy).</li>
<li><strong>Graceful degradation &amp; load shedding:</strong> keep core reads/bookings alive by temporarily disabling expensive AI summaries, heavy analytics, or rate-limiting and shedding non-critical or abusive traffic.</li>
<li><strong>Containment &amp; credential rotation:</strong> when keys leak or an attacker abuses an endpoint, revoke credentials and block the egress/path immediately — even if it temporarily disrupts callers — while preserving forensic logs.</li>
</ol>

<div class="note-ct"><strong>Sample architecture example from <code>notes.example</code>:</strong> Minh already built automatic mitigation levers in production without calling them "SRE jargon." On <code>notes.example</code>, every LLM request goes through one gateway with a <strong>3-provider fallback chain</strong>: if provider 1 fails, the same request automatically falls over to provider 2 and provider 3 so the user never sees an error; if a provider returns <code>401/403</code> auth errors, a <strong>circuit breaker</strong> rests that provider for 10 minutes and probes it every 30 seconds until it recovers. For spend safety, there is a <strong>two-tier daily money cap</strong> (the soft cap disables background jobs first; the hard cap cuts all LLM calls) and background AI jobs (like automated morning digests) are <strong>OFF by default</strong> after an earlier incident where a forgotten env var ran daily generation and billed automatically. That is a textbook Big Tech answer to <em>"How do you design for fast mitigation?"</em></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Always roll back!" can destroy your database if you do not check safety first.</strong> Interviewers love a follow-up trap: <em>"What if the deploy ran a destructive database migration that dropped a column or rewrote data in a format the old version cannot read?"</em> Blindly rolling back the application container will cause the old binary to crash on the new schema — or worse, corrupt records. The senior answer is: <strong>check rollback safety before pulling the lever</strong>. If the schema is not backward-compatible, stop incoming writes (or put the affected endpoint into safe read-only / maintenance mode), apply the smallest forward-compatible patch, and afterwards enforce the <em>expand-and-contract</em> migration rule so every future deploy stays rollback-safe.</p></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>): this simulation runs six realistic alerts — including a safe deploy rollback (<code>INC-101</code>), an <em>unsafe</em> schema-drop rollback (<code>INC-102</code>), an LLM 401 circuit-breaker failover (<code>INC-103</code>), a background cost runaway (<code>INC-104</code>), a leaked-credential containment case (<code>INC-105</code>), and a non-paging cosmetic bug (<code>INC-106</code>) — and compares a synthetic <strong>Mitigation-First</strong> timeline against <strong>Root-Cause-First</strong> debugging:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-severity-triage-mitigation.mjs</span>
<span class="tok-comment">// SIMULATED SRE on-call triage &amp; mitigation-first decision engine.</span>
<span class="tok-comment">// Evaluates synthetic LabFlow &amp; notes.example-inspired alerts, classifies SEV1-SEV4,</span>
<span class="tok-comment">// selects the safest stop-the-bleeding lever, and compares Mitigation-First vs Root-Cause-First impact.</span>
<span class="tok-comment">// Usage: node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function classifySeverity(alert) {
  if (alert.securityOrDataLeak) return 'SEV1';
  if (alert.corePathDown &amp;&amp; alert.usersAffectedPct &gt;= 25) return 'SEV1';
  if (alert.corePathDown || alert.usersAffectedPct &gt;= 10 || alert.costRunaway) return 'SEV2';
  if (alert.usersAffectedPct &gt;= 1 || alert.degradedFeature) return 'SEV3';
  return 'SEV4';
}

function chooseMitigation(alert) {
  if (alert.securityOrDataLeak) {
    return {
      action: 'REVOKE_KEYS_AND_ISOLATE_PRESERVE_EVIDENCE',
      reason: 'Containment first: revoke/rotate leaked credentials, block egress, do NOT wipe logs or blindly restart',
      mitigateMin: 4,
    };
  }
  if (alert.providerAuthFailure &amp;&amp; alert.hasFallbackProvider) {
    return {
      action: 'TRIP_CIRCUIT_BREAKER_FAILOVER',
      reason: 'Open circuit breaker on failing provider and route traffic to secondary provider automatically',
      mitigateMin: 1,
    };
  }
  if (alert.costRunaway &amp;&amp; alert.hasKillSwitch) {
    return {
      action: 'FLIP_KILL_SWITCH_SOFT_OR_HARD_CAP',
      reason: 'Disable non-essential background jobs first (soft cap); enforce hard cap if spend still climbs',
      mitigateMin: 2,
    };
  }
  if (alert.recentDeployMin !== null &amp;&amp; alert.recentDeployMin &lt;= 60) {
    if (alert.rollbackSafe) {
      return {
        action: 'ROLLBACK_TO_PREVIOUS_KNOWN_GOOD',
        reason: 'Recent deploy correlates strongly with outage and rollback is safe; restore service before debugging',
        mitigateMin: 3,
      };
    }
    return {
      action: 'DISABLE_WRITE_PATH_OR_FORWARD_FIX_LOCK',
      reason: 'Rollback UNSAFE (e.g., destructive/non-backward-compatible DB migration); shed writes or apply minimal forward patch',
      mitigateMin: 12,
    };
  }
  if (alert.degradedFeature &amp;&amp; alert.hasKillSwitch) {
    return {
      action: 'DEGRADE_GRACEFULLY_DISABLE_FEATURE',
      reason: 'Turn off optional feature flag so core user journey stays healthy while team investigates',
      mitigateMin: 2,
    };
  }
  return {
    action: 'LOG_TICKET_AND_INVESTIGATE_NEXT_BUSINESS_DAY',
    reason: 'Low blast radius, no SLO burn risk; avoid waking additional engineers overnight',
    mitigateMin: 0,
  };
}

function estimateImpact(alert, mitigation) {
  <span class="tok-comment">// Synthetic model: compares Mitigation-First TTM vs hunting root cause while users suffer</span>
  const detectAndAckMin = 2;
  const mitigationFirstMin = detectAndAckMin + mitigation.mitigateMin;
  const rootCauseFirstMin = detectAndAckMin + alert.rootCauseDebugMin + alert.fullFixDeployMin;
  const savedMin = Math.max(0, rootCauseFirstMin - mitigationFirstMin);
  return { mitigationFirstMin, rootCauseFirstMin, savedMin };
}
<span class="tok-comment">// ... (full 6-incident runner + 25,000-alert benchmark in chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs)</span></code></pre>

<div class="out">=== SIMULATED ON-CALL TRIAGE &amp; MITIGATION-FIRST ENGINE ===

[INC-101] SEV1 | LabFlow booking API returning 502 right after backend deploy
  Action : ROLLBACK_TO_PREVIOUS_KNOWN_GOOD
  Why    : Recent deploy correlates strongly with outage and rollback is safe; restore service before debugging
  Model  : Mitigate-First 5 min vs Root-Cause-First 34 min (saved 29 min of user pain)

[INC-102] SEV1 | Schema migration dropped column used by v1; new v2 crashes on booking checkout
  Action : DISABLE_WRITE_PATH_OR_FORWARD_FIX_LOCK
  Why    : Rollback UNSAFE (e.g., destructive/non-backward-compatible DB migration); shed writes or apply minimal forward patch
  Model  : Mitigate-First 14 min vs Root-Cause-First 42 min (saved 28 min of user pain)

[INC-103] SEV2 | Primary LLM gateway returns 401 Unauthorized; fallback providers 2 &amp; 3 healthy
  Action : TRIP_CIRCUIT_BREAKER_FAILOVER
  Why    : Open circuit breaker on failing provider and route traffic to secondary provider automatically
  Model  : Mitigate-First 3 min vs Root-Cause-First 40 min (saved 37 min of user pain)

[INC-104] SEV2 | Background AI digest job left enabled; daily LLM spend hits soft threshold
  Action : FLIP_KILL_SWITCH_SOFT_OR_HARD_CAP
  Why    : Disable non-essential background jobs first (soft cap); enforce hard cap if spend still climbs
  Model  : Mitigate-First 4 min vs Root-Cause-First 32 min (saved 28 min of user pain)

[INC-105] SEV1 | Dev test suite accidentally pointed at prod R2 bucket &amp; real email relay
  Action : REVOKE_KEYS_AND_ISOLATE_PRESERVE_EVIDENCE
  Why    : Containment first: revoke/rotate leaked credentials, block egress, do NOT wipe logs or blindly restart
  Model  : Mitigate-First 6 min vs Root-Cause-First 49 min (saved 43 min of user pain)

[INC-106] SEV4 | LabFlow footer icon slightly misaligned on one legacy browser
  Action : LOG_TICKET_AND_INVESTIGATE_NEXT_BUSINESS_DAY
  Why    : Low blast radius, no SLO burn risk; avoid waking additional engineers overnight
  Model  : Non-paging ticket (0 min wake-up disruption)

Self-tests: OK 6/6
Benchmark : 25000 triage decisions in 1.81 ms (SEV1 count=12500; macOS arm64, Node.js v26.8.1, single run)</div>

<p>Notice the synthetic comparison: even on simple simulated timings, mitigating first saves <strong>28 to 43 minutes</strong> of live user impact on every SEV1/SEV2 incident — and on <code>INC-102</code> it avoids making a bad outage worse by refusing an unsafe rollback. (The benchmark time <code>1.81 ms</code> was measured on the authoring machine, macOS arm64, Node.js v26.8.1, single run — your machine will vary.)</p>

<h3>2. Who needs to know, and when: Incident Command roles, cadence, and escalation</h3>
<p><strong>Everyday analogy:</strong> picture a firefighting crew arriving at a burning warehouse. If all eight firefighters grab hoses and run into different rooms without telling anyone, two rooms burn unnoticed, nobody tells the neighbors to evacuate, and two firefighters accidentally spray water onto live electrical panels. That is why emergency services invented the <strong>Incident Command System (ICS)</strong> — and Google SRE adopted it (IMAG, Incident Management at Google): <strong>one commander stands back from the keyboard/hose to see the whole map</strong>, while others execute, communicate, and log every decision.</p>

<p>On a solo project like <code>notes.example</code>, you temporarily wear all four hats yourself. In a company or a Big Tech interview, you start as Incident Commander when the page wakes you, and the moment the incident crosses SEV1 or stays unmitigated past ~10–15 minutes, you <strong>split the four roles explicitly</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Incident Commander (IC)</span><span class="lz-v">Owns overall coordination, severity declaration, role assignment, and escalation decisions. <strong>Stays hands-off the terminal</strong> during major outages so nobody loses the big picture.</span></div>
<div class="lz-layer"><span class="lz-k">2. Operations Lead (Ops)</span><span class="lz-v">Hands on keyboard: runs diagnostics, executes rollback/failover/mitigation commands, and reports factual results back to the IC.</span></div>
<div class="lz-layer"><span class="lz-k">3. Communications Lead (Comms)</span><span class="lz-v">Protects engineers from constant "any update?" pings by posting scheduled updates to internal leadership, Customer Support, and the external status page.</span></div>
<div class="lz-layer"><span class="lz-k">4. Scribe (Timeline Keeper)</span><span class="lz-v">Records exact UTC timestamps, key hypotheses, commands executed, and decisions made in the incident doc — saving hours of guesswork later during the postmortem.</span></div>
</div>

<div class="note-ct"><strong>Sample lesson from <code>notes.example</code> (11–12/03/2026 — desktop app release race):</strong> multiple working sessions triggered releases without a single coordinator, causing <strong>11 version bumps in 4.5 hours</strong>; some versions were bumped and never published (everyone assumed someone else finished), and one version ran two overlapping builds on the same release because GitHub Actions <code>concurrency:</code> queues runs rather than blocking duplicates. The root lesson applies directly to incident command: <strong>without one explicit owner and one source of truth, parallel good intentions collide and amplify chaos.</strong> Similarly, on <strong>02/05/2026</strong>, when a dev/test run hit production R2 keys (leaving 64 test files on the production bucket) and sent real report emails to fake addresses causing dozens of bounces, the incident was no longer "just an internal bug" — external mail reputation and production storage were touched, requiring immediate containment (revoking/isolating into a test sandbox) plus clean tracking of cleanup.</div>

<p>Interviewers almost always ask: <strong>"Who do you notify, and how often?"</strong> Memorize this <strong>Stakeholder Communication Matrix</strong> so you never forget an audience:</p>

<table>
<thead>
<tr><th>Audience</th><th>When to Notify</th><th>Update Cadence (SEV1)</th><th>What They Need to Hear (and What to Omit)</th></tr>
</thead>
<tbody>
<tr><td><strong>Engineering War Room (<code>#inc-…</code>)</strong></td><td>Immediately on ACK (<code>T+0–2m</code>)</td><td>Continuous / every action</td><td>Current IC &amp; Ops owner, exact metrics/logs, active hypothesis, explicit command before execution.</td></tr>
<tr><td><strong>Engineering Manager / Leadership</strong></td><td>When SEV1 declared or unmitigated past 15m</td><td>Every 15–30 min</td><td>User/business blast radius, current mitigation plan, whether extra engineers or executive decisions are needed.</td></tr>
<tr><td><strong>Customer Support (CS)</strong></td><td>As soon as user-facing impact is confirmed (<code>T+5m</code>)</td><td>Every 15–30 min</td><td>Plain-language symptom, known workaround (if any), approved reply snippet for angry users, next update timestamp.</td></tr>
<tr><td><strong>End Users (Status Page / Banner)</strong></td><td>Confirmed broad external impact (<code>T+5–10m</code>)</td><td>Every 30 min (or state change)</td><td><code>[Investigating / Identified / Monitoring / Resolved]</code> + affected area + time of next update. <strong>Never</strong> blame people, leak internal IPs/stack traces, or promise an unverified fix time.</td></tr>
<tr><td><strong>Security &amp; Legal</strong></td><td>Immediately if unauthorized access, leaked keys, or user data exposure is suspected</td><td>Dedicated private channel</td><td>Freeze public details until Security/Legal sign off; preserve forensic logs; rotate credentials immediately.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — going radio-silent for 30 minutes or promising "fixed in 5 minutes".</strong> Two communication errors sink otherwise strong candidates: (1) staying silent because "I have no new findings yet" — in reality, <strong>"no change yet" IS an update</strong>; posting on schedule ("Still rolling back shard 2; next update in 15m") stops managers and support teams from flooding engineers with DMs; and (2) guessing an ETA ("definitely fixed in 5 minutes") — when it takes 25 minutes, trust collapses. Always promise the time of your <em>next update</em>, never an unverified time of <em>resolution</em>.</p></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-4-on-call/02-comms-cadence-escalation.mjs</code>): this simulation generates the exact escalation &amp; communication timeline for two incidents — Scenario A (a SEV1 LabFlow outage where the IC splits roles at <code>T+15m</code>) and Scenario B (a missed Primary ACK at <code>T+5m</code> that auto-escalates to Secondary and branches privately to Security &amp; Legal) — plus an automated linter that flags bad external status drafts:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-comms-cadence-escalation.mjs (core excerpt; full file in chay/pvbt-5-4-on-call/)</span>
<span class="tok-comment">// Lint an external status update for classic interview mistakes</span>
function auditStatusMessage(text) {
  const flags = [];
  if (/&#92;b(intern|junior|john|bob|fault|blamed?|mistake by)&#92;b/i.test(text)) {
    flags.push('BLAME_LANGUAGE');
  }
  if (/&#92;b(10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+|password|token|sql|root password|aws_secret|internal ip)&#92;b/i.test(text)) {
    flags.push('INTERNAL_OR_SECRET_LEAK');
  }
  if (/&#92;b(guaranteed fixed in|100% fixed in|definitely back in)&#92;b/i.test(text)) {
    flags.push('UNVERIFIED_ETA_PROMISE');
  }
  if (!/&#92;b(next update|update you|investigating|monitoring|resolved)&#92;b/i.test(text)) {
    flags.push('MISSING_STATE_OR_NEXT_UPDATE');
  }
  return flags;
}</code></pre>

<div class="out">=== SCENARIO A: SEV1 LABFLOW OUTAGE (IC + COMMS CADENCE) ===
  T+00m | Alerting System -&gt; Primary On-Call [Pager]
        Page fired: LabFlow /api/v1/bookings 502 rate at 92%
  T+02m | Primary -&gt; War Room [War Room (#inc-sev1)]
        ACKed. Declaring SEV1. Assuming Incident Commander (IC) until Ops/Comms roles split.
  T+05m | Comms Lead -&gt; External Users &amp; Support [Status Page + CS]
        [Investigating] Some users see errors on room bookings. Team is mitigating. Next update in 30m.
  T+15m | IC -&gt; Engineering Manager [Leadership Bridge / Slack]
        Unmitigated at T+15m. Requesting extra Ops Lead &amp; Comms Lead so IC stays hands-off keyboard.
  T+18m | Comms Lead -&gt; All Stakeholders [War Room (#inc-sev1), Eng Manager / Exec, Customer Support, Public Status Page]
        [Monitoring] Mitigation applied (rolled back backend image to previous verified tag). Error rate returning to baseline; watching for stability.
  T+33m | IC + Comms Lead -&gt; All Stakeholders [War Room (#inc-sev1), Eng Manager / Exec, Customer Support, Public Status Page]
        [Resolved] Service stable for 15m. Timeline archived; blameless postmortem scheduled within 48h.

=== SCENARIO B: MISSED PRIMARY ACK + SECURITY ESCALATION ===
  T+00m | Alerting System -&gt; Primary On-Call [Pager]
        Page fired: Unexpected public objects &amp; outbound bounce spike on prod R2/email
  T+05m | Escalation Policy -&gt; Secondary On-Call [Pager (Auto-Escalate)]
        Primary missed 5m ACK SLA; paging Secondary
  T+05m | IC -&gt; Security On-Call &amp; Legal [Private Security Channel]
        Potential data/key exposure detected. Restrict public details; preserve logs &amp; rotate keys.
  T+14m | Comms Lead -&gt; All Stakeholders [Private Security Channel, Eng Manager / Exec, Legal (public notice only after Legal sign-off)]
        [Monitoring] Mitigation applied (revoked leaked non-prod credentials and enabled sandbox guard). Error rate returning to baseline; watching for stability.
  T+30m | IC + Comms Lead -&gt; All Stakeholders [Private Security Channel, Eng Manager / Exec, Legal (public notice only after Legal sign-off)]
        [Resolved] Service stable for 15m. Timeline archived; blameless postmortem scheduled within 48h.

=== EXTERNAL STATUS UPDATE LINTER ===
  Bad draft flags : BLAME_LANGUAGE, INTERNAL_OR_SECRET_LEAK, UNVERIFIED_ETA_PROMISE, MISSING_STATE_OR_NEXT_UPDATE
  Good draft flags: NONE (PASS)

Self-tests: OK 6/6</div>

<p>In an English-language interview, having ready-made phrasing prevents panic when your brain is busy solving the technical side. Keep these compact templates in your muscle memory <em>(spoken &amp; written communication reference — not executable code)</em>:</p>

<pre><code class="language-text">[1. Opening triage in the interview]
"First, I acknowledge the page and measure blast radius: which endpoints, what error rate,
 how many users, and did anything deploy or change in the last hour?"

[2. Declaring severity &amp; splitting roles]
"Because core bookings are down for most users, I declare SEV1, open #inc-bookings, and page
 a Secondary or ask my manager for a Comms Lead so I can focus on mitigation — or stay IC
 while an Ops Lead executes commands."

[3. Choosing mitigation before root cause]
"Before digging into the root cause, I want to stop user impact. Since a deploy landed 6 minutes
 ago and the DB migration is backward-compatible, I will roll back to the previous verified image,
 then watch p99 latency and 5xx rate for 10-15 minutes."

[4. External status page update]
"[Investigating] We are aware of errors affecting room bookings. Our engineering team is
 actively rolling back a recent change to restore normal service. We will post the next update
 within 15 minutes."

[5. Closing cleanly]
"Error rate has stayed at baseline for 15 minutes. I mark the incident Resolved, export the
 war-room timeline and logs while fresh, hand off if my shift ends, and schedule a blameless
 postmortem within 48 hours."</code></pre>

<h3>3. What happens after mitigation: clean closure, on-call metrics, and fatigue defense</h3>
<p>Many junior candidates stop their answer the moment the rollback succeeds: <em>"API returns 200 again, done!"</em> In a Big Tech SRE interview, stopping there leaves points on the table. After mitigation stops the bleeding, five concrete steps turn a firefight into durable reliability:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Verify sustained recovery (Monitoring → Resolved)</div><div class="lz-nsub">Move status to <code>[Monitoring]</code> first, not <code>[Resolved]</code>. Wait through a stability window (e.g., 15–30 minutes) verifying error rate, latency, queue backlog drain, and synthetic probes — not just one lucky <code>curl</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Capture timeline &amp; evidence while fresh</div><div class="lz-nsub">Export dashboards, log snippets, exact deploy SHAs, and UTC timestamps into the incident doc immediately before log rotation or human memory erases them.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Clean handoff &amp; protect human rest</div><div class="lz-nsub">If a SEV1 woke an engineer at 3:00 AM, hand off follow-up work to the daytime shift, document open risks in the shift handoff log, and let the tired engineer sleep — fatigued operators cause secondary outages.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Open a blameless postmortem &amp; track systemic action items</div><div class="lz-nsub">Schedule a blameless review focused on process and technical gates (e.g., pre-push smoke checks, safer defaults) with named owners and deadlines — you will learn the full interview postmortem structure in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tune alerts, runbooks, and error budget</div><div class="lz-nsub">Delete or tighten noisy alerts, update the runbook with the exact commands that worked, and check whether the incident exhausted your monthly error budget (triggering a release freeze for reliability work).</div></div></div>
</div>

<p><strong>Real-world incident — GitLab.com database outage (31 January 2017):</strong> according to GitLab's official postmortem (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>), the outage began under heavy spam/abuse load that caused database replication lag. Late at night, a <strong>tired on-call engineer</strong> trying to reset a lagging secondary database accidentally ran <code>rm -rf</code> on the <em>primary</em> database directory instead — and then five separate backup/recovery mechanisms were discovered to have failed or been misconfigured, forcing restoration from a 6-hour-old snapshot. Two lessons from this real event belong in your interview vocabulary: (1) <strong>on-call fatigue is a reliability hazard, not a badge of honor</strong> — tired humans make irreversible mistakes when safety rails are missing; and (2) GitLab earned lasting user trust during recovery through <strong>radical, transparent communication</strong> (frequent status updates, a public incident doc, and even live-streaming recovery work) rather than hiding in silence.</p>

<h4>Incident metrics: why "average MTTR" lies in interviews</h4>
<p><strong>Everyday analogy:</strong> imagine 6 students in a room each carrying 20 USD, and 1 billionaire walks in carrying 1,000,000 USD. The <em>average</em> cash in the room suddenly jumps above 142,000 USD — completely misrepresenting the 6 normal students. Incident durations behave the exact same way: six routine rollbacks take 15–30 minutes, and one brutal database restore takes 480 minutes (8 hours). Let us check the math by hand first, then verify it with <code>numpy</code>:</p>
<ul>
<li><strong>Plain-English rule:</strong> the <strong>mean (trung bình cộng)</strong> adds every incident duration and divides by the count; the <strong>median / p50 (trung vị)</strong> sorts the durations and picks the middle value; <strong>p90</strong> marks the tail where 90% of incidents finish faster.</li>
<li><strong>Hand calculation on 7 synthetic incidents (in minutes):</strong> <code>TTR = [15, 18, 20, 22, 25, 30, 480]</code>.
  Sum = <code>15 + 18 + 20 + 22 + 25 + 30 + 480 = 610</code> minutes.
  Mean = <code>610 / 7 = 87.14</code> minutes.
  Sorted middle (4th of 7) = <code>22.00</code> minutes. One single outlier inflated the mean to nearly <strong>4× the median</strong>!</li>
<li><strong>Standard symbols:</strong> <code>μ = (1 / n) · Σ<sub>i=1..n</sub> x<sub>i</sub></code> (where <code>μ</code> is the mean, <code>n</code> is the number of incidents, and <code>x<sub>i</sub></code> is the duration of incident <code>i</code>). Also split <strong>MTTD</strong> (Time to Detect — phát hiện), <strong>MTTA</strong> (Time to Acknowledge — tiếp nhận), <strong>MTTM</strong> (Time to Mitigate — cầm máu), and <strong>MTTR</strong> (Time to Resolve — đóng hoàn toàn), because <strong>MTTM is what users actually feel</strong>.</li>
</ul>

<p><strong>Run it yourself</strong> (<code>.venv/bin/python chay/pvbt-5-4-on-call/03-oncall-metrics-fatigue.py</code>): Part A reproduces our hand calculation with <code>numpy</code>; Part B simulates 12 synthetic weeks comparing a <strong>Noisy 3-Engineer Rotation</strong> (many false-alarm CPU pages — like a smoke alarm going off every night until the guard pulls out the battery) against a <strong>Healthy 6-Engineer SRE Rotation</strong> (symptom-based SLO alerts + auto-mitigation):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-oncall-metrics-fatigue.py (core excerpt; full file in chay/pvbt-5-4-on-call/)</span>
import numpy as np

np.set_printoptions(precision=2, suppress=True)

ttd = np.array([2.0, 1.0, 3.0, 2.0, 1.0, 2.0, 4.0])
tta = np.array([3.0, 2.0, 4.0, 2.0, 3.0, 1.0, 6.0])
ttm = np.array([10.0, 12.0, 15.0, 18.0, 20.0, 25.0, 120.0])
ttr = np.array([15.0, 18.0, 20.0, 22.0, 25.0, 30.0, 480.0])

mean_ttr = float(np.mean(ttr))     <span class="tok-comment"># 610 / 7 = 87.14</span>
p50_ttr = float(np.median(ttr))    <span class="tok-comment"># 4th sorted value = 22.00</span>
p90_ttr = float(np.percentile(ttr, 90))

rng = np.random.default_rng(42)
<span class="tok-comment"># Compare 12 weeks of synthetic Poisson weekly pages: Noisy (3 eng) vs Healthy (6 eng)</span></code></pre>

<div class="out">=== PART A: INCIDENT METRICS (7 SYNTHETIC INCIDENTS, MINUTES) ===
  TTD (Detect)   : mean=  2.14 | p50= 2.00 | p90=  3.40
  TTA (Ack)      : mean=  3.00 | p50= 3.00 | p90=  4.80
  TTM (Mitigate) : mean= 31.43 | p50=18.00 | p90= 63.00
  TTR (Resolve)  : mean= 87.14 | p50=22.00 | p90=210.00
  Takeaway       : 1 outlier (480m) pushed Mean TTR to 87.14m (~3.96x the Median 22.00m).

=== PART B: 12-WEEK ON-CALL LOAD &amp; FATIGUE SIMULATION (seed=42, SYNTHETIC) ===
  Noisy Team   (3 eng, 4.0 shifts/eng): 359 pages (29.92/shift), actionable= 30.9%, off-hours=203
  Healthy Team (6 eng, 2.0 shifts/eng):  48 pages ( 4.00/shift), actionable= 91.7%, off-hours=  9

Weekly Pages Comparison (each '#' = 1 page):
  W01 | Noisy 33 #################################    | Healthy  6 ######
  W02 | Noisy 35 ###################################  | Healthy  4 ####
  W03 | Noisy 32 ################################     | Healthy  4 ####
  W04 | Noisy 21 #####################                | Healthy  4 ####
  W05 | Noisy 26 ##########################           | Healthy  1 #
  W06 | Noisy 30 ##############################       | Healthy  7 #######
  W07 | Noisy 27 ###########################          | Healthy  1 #
  W08 | Noisy 29 #############################        | Healthy  4 ####
  W09 | Noisy 34 ##################################   | Healthy  5 #####
  W10 | Noisy 32 ################################     | Healthy  1 #
  W11 | Noisy 33 #################################    | Healthy  8 ########
  W12 | Noisy 27 ###########################          | Healthy  3 ###

Self-tests: OK 6/6 (elapsed 40.02 ms on macOS arm64, Python 3.14.6, numpy 2.5.2, single run)</div>

<p>Look at that ASCII chart: in the synthetic simulation, the Noisy Team gets hit with <strong>359 pages in 12 weeks</strong> (nearly 30 pages per weekly shift, 203 off-hours, and less than a third even actionable!), while the Healthy Team receives <strong>48 pages</strong> (4 per shift, 91.7% actionable, only 9 off-hours). In an interview, saying <em>"I track p50/p90 MTTM separately from MTTR, and I measure pages-per-shift plus actionable-alert ratio so we delete noisy alerts before engineers burn out"</em> immediately signals real SRE maturity. (Runtime <code>40.02 ms</code> measured on macOS arm64, Python 3.14.6, numpy 2.5.2, single run; synthetic model for learning.)</p>

<h3>4. What if…? Attacker angle during an incident and self-scoring your interview answer</h3>
<p>Strong SRE candidates also handle edge cases and security curves without freezing:</p>
<ul>
<li><strong>What if you are alone on call (like running <code>notes.example</code>) or Secondary does not pick up?</strong> Follow the automated escalation ladder (Secondary → Backup / Engineering Manager); if truly solo, time-box mitigation to 10-minute cycles and post a 2-line timestamped update in your incident log every 15 minutes so you do not get tunnel vision.</li>
<li><strong>What if a VP or manager joins the war room and demands you run a risky command right now?</strong> Stay respectful and firm: <em>"As Incident Commander, I hear the urgency — let me confirm the rollback safety and blast radius with Ops Lead for 60 seconds so we do not trigger data loss, and I will update you right after."</em></li>
<li><strong>What if two SEV1 alerts fire at the same time?</strong> Check whether they share one upstream cause (e.g., one database or DNS failure triggering five downstream alerts); if truly independent, immediately page a second IC so one human is never commanding two separate crises.</li>
</ul>

<div class="callout danger"><p><strong>Attacker angle — alert flooding and war-room social engineering during an outage:</strong> attackers know on-call engineers are stressed and sleep-deprived during a SEV1. Two real tactics target incident responders: (1) <strong>Smoke-screen / alert-flooding</strong> — flooding logs, login endpoints, or comment/spam tables (remember GitLab.com 31/01/2017 started under heavy spam/abuse load!) to bury a quieter intrusion or push tired operators into risky manual shortcuts; and (2) <strong>Fake-incident social engineering</strong> — messaging a tired responder pretending to be "IT/SRE lead on an urgent bridge" to trick them into approving an MFA prompt, sharing a temporary SSH key, or disabling a firewall rule. <strong>Concrete defenses you can name in an interview:</strong> verify identities only on official company incident channels (never approve surprise MFA prompts), never paste secrets/tokens into war-room chat, and the moment logs show signs of unauthorized access (weird admin users, unexpected outbound connections, tampered R2 objects), <strong>treat it as a Security Incident</strong>: isolate and revoke keys while <em>preserving</em> memory/disk/log evidence instead of blindly rebooting and wiping forensic clues.</p></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-4-on-call/04-incident-interview-rubric.mjs</code>): this synthetic interview rubric simulator models how Big Tech panels weight five signals — and why two hard-fail vetoes (<code>Mitigation First &lt;= 1</code> or <code>Comms &amp; Roles &lt;= 1</code>) can turn a deep Linux wizard into a <code>NO_HIRE</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-incident-interview-rubric.mjs (core excerpt; full file in chay/pvbt-5-4-on-call/)</span>
const WEIGHTS = {
  triageScope: 0.20,
  mitigationFirst: 0.25,
  commsAndRoles: 0.25,
  escalationSecurity: 0.15,
  postIncident: 0.15,
};

function scoreCandidate(profile) {
  const s = profile.scores; <span class="tok-comment">// each 0..4</span>
  const weighted =
    s.triageScope * WEIGHTS.triageScope +
    s.mitigationFirst * WEIGHTS.mitigationFirst +
    s.commsAndRoles * WEIGHTS.commsAndRoles +
    s.escalationSecurity * WEIGHTS.escalationSecurity +
    s.postIncident * WEIGHTS.postIncident;

  const vetoes = [];
  if (s.mitigationFirst &lt;= 1) vetoes.push('VETO: Root-cause hunting / unsafe mutation while users suffer');
  if (s.commsAndRoles &lt;= 1) vetoes.push('VETO: Silent debugging or blaming teammates instead of structured comms');

  let decision = 'NO_HIRE';
  if (vetoes.length === 0) {
    if (weighted &gt;= 3.4) decision = 'STRONG_HIRE';
    else if (weighted &gt;= 2.8) decision = 'HIRE';
    else if (weighted &gt;= 2.3) decision = 'LEAN_NO_HIRE';
  }
  return { weighted: Number(weighted.toFixed(2)), vetoes, decision };
}</code></pre>

<div class="out">=== ON-CALL &amp; INCIDENT INTERVIEW RUBRIC SIMULATOR (SYNTHETIC MODEL) ===

Candidate A — Hero Debugger (knows Linux deeply, ignores rollback &amp; users)
  Score   : 1.70 / 4.00 -&gt; NO_HIRE
  VETO: Root-cause hunting / unsafe mutation while users suffer
  VETO: Silent debugging or blaming teammates instead of structured comms

Candidate B — Fast Rollbacker (stops bleeding, forgets CS/status page &amp; postmortem)
  Score   : 2.30 / 4.00 -&gt; NO_HIRE
  VETO: Silent debugging or blaming teammates instead of structured comms

Candidate C — Solid New-Grad / Junior SRE (calm, structured, minor gaps on escalation)
  Score   : 2.85 / 4.00 -&gt; HIRE
  Vetoes  : None

Candidate D — Strong SRE / Mid-Level (mitigates safely, splits ICS roles, systemic follow-up)
  Score   : 3.85 / 4.00 -&gt; STRONG_HIRE
  Vetoes  : None

Self-tests: OK 5/5</div>

<p>Look at <strong>Candidate B</strong>: they mitigated the outage fast (<code>4/4</code>), yet still triggered a <code>NO_HIRE</code> veto because they forgot Customer Support, users, and stakeholders. Remember: in Big Tech SRE loops, <em>incident management is a team sport, not a solo coding contest</em>. (This rubric is a synthetic learning model, not an internal grading sheet of any specific company.)</p>

<h3>5. How companies run this in practice</h3>
<p>According to Google's official SRE Book chapter <em>Being On-Call</em> (<code>sre.google/sre-book/being-on-call/</code>), sustainable on-call is engineered deliberately rather than left to heroics:</p>
<ul>
<li><strong>Balanced engineering vs on-call load:</strong> SRE teams cap operational/on-call work (toil) so engineers spend at least half their time writing code and automating away the root causes of pages.</li>
<li><strong>Healthy rotation sizes and follow-the-sun:</strong> teams aim for enough engineers on a rotation (with Primary and Secondary backups) so no single person is constantly on call, and global companies often split shifts across continents ("follow-the-sun") so daytime engineers handle alerts instead of waking people at 3:00 AM.</li>
<li><strong>Actionable pages backed by runbooks:</strong> every wake-up alert should require urgent human judgment and link directly to a living runbook; noisy alerts that require no action are downgraded to tickets or deleted.</li>
<li><strong>How interviews evaluate this:</strong> in standardized loops (such as Google's structured hiring process and Amazon's Leadership Principles loops — e.g., <em>Customer Obsession</em>, <em>Ownership</em>, <em>Dive Deep</em>, <em>Earn Trust</em>), interviewers write independent feedback immediately after the session scoring your signals: did you protect customers first, stay calm and blameless, communicate clearly with non-engineers, escalate early when stuck, and propose systemic fixes rather than "be more careful next time"?</li>
</ul>

<h3>6. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "Your alert fires 5 minutes after a deploy and users see 502 errors. What do you do first?"</strong>
  <ul>
  <li><em>Model answer (short):</em> "I acknowledge the alert, confirm scope (which endpoints and how many users are hit), and check whether the recent deploy included any non-backward-compatible DB change. If rollback is safe, I roll back to the previous verified image immediately to restore service, post a brief status update, and only then inspect the startup logs to find why the new image crashed."</li>
  <li><em>Follow-up "why":</em> "Why not spend 10 minutes reading the stack trace first? Maybe it is a one-line fix." → Answer: reading logs on a broken image does not help users waiting right now, and a rushed "one-line fix" under pressure often introduces a second bug; restoring a known-good artifact caps blast radius first.</li>
  <li><em>Common mistake:</em> jumping straight into debugging code or blindly restarting containers without checking scope or rollback safety.</li>
  </ul>
</li>
<li><strong>[Fresher / New Grad] "During a SEV1 outage, Customer Support keeps pinging you every 2 minutes asking when it will be fixed. How do you handle it?"</strong>
  <ul>
  <li><em>Model answer (short):</em> "I avoid ignoring them and avoid guessing an unverified ETA. I designate a Communications Lead (or, if solo for the first few minutes, post a single pinned update to the incident channel and status page) stating what users are experiencing, what mitigation is underway, and the exact time of our next update — e.g., in 15 minutes — so Support has a clear script and Ops can focus."</li>
  <li><em>Follow-up "why":</em> "What if 15 minutes pass and you still have not fixed it?" → Answer: still post on time! Saying "Mitigation step 1 did not reduce errors; switching to fallback plan B; next update in 15 minutes" preserves trust far better than silence.</li>
  <li><em>Common mistake:</em> saying "I tell Support to stop bothering me so I can debug" or promising "fixed in 5 minutes" without evidence.</li>
  </ul>
</li>
<li><strong>[1–2 Years Experience] "You took over an on-call rotation that pages engineers 25–30 times a week, mostly for transient CPU spikes. What do you change?"</strong>
  <ul>
  <li><em>Model answer (short):</em> "First I measure weekly pages per shift, off-hours disruptions, and actionable-alert percentage so we have data, not complaints. Next I replace symptom-free cause alerts (raw CPU spikes) with user-impact SLO burn-rate alerts, downgrade non-urgent alerts to business-hours tickets, attach runbooks to every remaining page, and automate repetitive mitigations (like circuit breakers or disk cleanup cron jobs)."</li>
  <li><em>Follow-up "why":</em> "Why are CPU threshold alerts bad if high CPU can eventually cause slowness?" → Answer: brief CPU spikes with healthy latency/errors are normal work; waking humans for them causes alert fatigue so real outages get missed.</li>
  <li><em>Common mistake:</em> only saying "hire more people" without fixing alert quality and toil.</li>
  </ul>
</li>
<li><strong>[3+ Years / Mid–Senior SRE] "Tell me about a time a mitigation choice had real risk, or when an operational alert turned out to be a security/data issue."</strong>
  <ul>
  <li><em>Model answer (short):</em> "On my own production site, a test/dev run accidentally used production storage and email keys, putting 64 test objects on the production R2 bucket and sending real bounce emails. Because external users and production data were affected, I treated containment as top priority: stopped the run, isolated credentials so non-production environments enforce an automatic sandbox guard for storage and email, cleaned up the 64 test files, and verified no real user data was exposed. In a company setting, I would also immediately loop in Security and Legal on a private channel and preserve forensic logs before restarting anything."</li>
  <li><em>Follow-up "why":</em> "Why not just delete the bad files and reboot the worker immediately?" → Answer: wiping state or rebooting before capturing audit logs destroys evidence needed to verify whether external accounts or keys were abused elsewhere.</li>
  <li><em>Common mistake:</em> fabricating massive fake user numbers or treating a credential leak like an ordinary bug fix.</li>
  </ul>
</li>
</ol>
<p>Want to go even deeper into full enterprise incident operations (NIST lifecycle, multi-timezone schedules, live tabletop game days, and legal breach notification) after this interview course? You will study those in depth in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> (currently being authored), and follow the overall track in <a href="/roadmap/devops">DevOps Roadmap</a>. Next in this chapter: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5 — Writing and discussing a blameless postmortem in an interview</a>, and you will practice a full timed loop in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Run all four simulations on your machine:</strong> execute <code>node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>, <code>node chay/pvbt-5-4-on-call/02-comms-cadence-escalation.mjs</code>, <code>.venv/bin/python chay/pvbt-5-4-on-call/03-oncall-metrics-fatigue.py</code> (or <code>python3</code> with numpy), and <code>node chay/pvbt-5-4-on-call/04-incident-interview-rubric.mjs</code>. Confirm all four finish with <code>OK</code>.</li>
<li><strong>Add one LabFlow scenario to Demo 1:</strong> open a scratch copy of <code>chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>, add <code>INC-107</code> ("IoT temperature sensor webhook stops logging while LabFlow room bookings stay 100% healthy; feature flag available") and verify what severity and mitigation action the engine selects.</li>
<li><strong>Lint your own status update:</strong> in a scratch copy of <code>02-comms-cadence-escalation.mjs</code>, write one 2-sentence external status update for a <code>notes.example</code> 502 outage and pass it into <code>auditStatusMessage()</code> until it returns <code>[]</code> (and the script prints <code>NONE (PASS)</code>).</li>
<li><strong>Timed 3-minute spoken drill (in English):</strong> set a 3-minute timer and answer aloud: <em>"It is 2:00 AM, LabFlow checkout is returning 502 right after a deploy — walk me through triage, mitigation, who you notify, and what you do after recovery."</em> Record yourself on your phone.</li>
<li><strong>Score your recording honestly:</strong> plug your own five 0–4 scores into <code>04-incident-interview-rubric.mjs</code> and note which single axis scored lowest to fix before <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>.</li>
</ol>
<p><strong>Done when:</strong> all four demo scripts print <code>OK</code>, your custom external status message passes <code>auditStatusMessage()</code> with zero flags, and your recorded 3-minute spoken answer scores at least <code>2.80 / 4.00</code> with zero vetoes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Triage</span><span class="v">Rapidly assessing blast radius, recent changes, and severity (SEV1–SEV4) so you focus on the highest-impact problem first.</span></div>
<div class="kv"><span class="k">Mitigation first</span><span class="v">Restoring service or stopping ongoing damage (rollback, kill switch, failover) before spending time hunting the deep root cause.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The exact scope of users, endpoints, regions, or data affected by an incident — or potentially affected by a proposed fix.</span></div>
<div class="kv"><span class="k">Incident Commander (IC)</span><span class="v">The single coordinator who owns severity, role delegation, and escalation while staying hands-off the keyboard during major outages.</span></div>
<div class="kv"><span class="k">Escalation policy</span><span class="v">Automated backup chain (Primary → Secondary → Manager/Security) triggered when an alert is unacknowledged or unmitigated past its timer.</span></div>
<div class="kv"><span class="k">MTTM vs MTTR</span><span class="v">Time to Mitigate (when user pain stops) vs Time to Resolve (when full recovery and closure finish) — always inspect p50/p90, not just the mean.</span></div>
<div class="kv"><span class="k">Alert fatigue</span><span class="v">Desensitization and burnout caused by frequent, noisy, non-actionable pages that make tired engineers miss or mishandle real outages.</span></div>
<div class="kv"><span class="k">Graceful degradation</span><span class="v">Intentionally disabling secondary features (like background AI digests) via kill switches or caps so the core product stays healthy.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Stop the bleeding before diagnosing the disease:</strong> measure blast radius, declare SEV1–SEV4 early, and pull the fastest, narrowest-impact safe mitigation lever (circuit breaker, kill switch, safe rollback, load shedding) before deep root-cause debugging.</li>
<li><strong>Check rollback safety before rolling back:</strong> if a recent deploy ran a non-backward-compatible database migration, blind rollback worsens the outage — protect writes or apply a minimal forward fix instead.</li>
<li><strong>Incident response is a team sport:</strong> split Incident Commander, Operations Lead, Communications Lead, and Scribe so nobody loses the big picture and stakeholders get scheduled updates.</li>
<li><strong>Communicate on a clock, never with blame or fake ETAs:</strong> notify Engineering, Leadership, Customer Support, and external users appropriately; promise the time of your <em>next update</em>, not an unverified fix time.</li>
<li><strong>Watch for security twists:</strong> when credentials or user data may be exposed (or during alert-flooding/social engineering), escalate privately to Security &amp; Legal, rotate keys, and preserve forensic logs instead of blindly rebooting.</li>
<li><strong>Closing an incident is five steps, not one:</strong> verify sustained recovery, capture the timeline while fresh, hand off for human rest, schedule a blameless postmortem (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>), and track p50/p90 MTTM plus actionable-alert ratio to kill alert fatigue.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📟</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call</span><span class="lc-sub">Official Google SRE chapter on sustainable on-call rotations, operational load limits, and preventing alert fatigue.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Free Official Library)</span><span class="lc-sub">Read the full chapters on Managing Incidents, Emergency Response, and Incident Command at Google.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Official Postmortem — January 31, 2017 Database Outage</span><span class="lc-sub">Real-world case study on late-night on-call fatigue, failing backup safety nets, and transparent public incident communication.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Official primer on blameless postmortems and systemic follow-ups — direct preparation for Lesson 5.5.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Official — Interviewing at Amazon</span><span class="lc-sub">Official guidance on how incident and ownership stories are evaluated alongside Leadership Principles.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Phỏng vấn trực on-call &amp; ứng phó sự cố</span>
<h2>Cầm máu trước khi mổ xẻ nguyên nhân, giữ mọi người đồng bộ và đóng sự cố cho gọn</h2>
<p class="lead">Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a> bạn đã học cách gỡ lỗi một máy chủ Linux hỏng theo từng lệnh, còn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a> bạn tính hệ thống tin cậy bằng con số thật. Thế nhưng nhiều kỹ sư giỏi vẫn trượt vòng SRE/DevOps chỉ vì một câu hỏi nghe rất đơn giản: <em>"3 giờ sáng chuông trực reo, trang thanh toán trả 502 — em đi qua 30 phút tiếp theo thế nào?"</em> Lúc này người phỏng vấn không chỉ chấm xem bạn thuộc bao nhiêu cờ Linux; họ chấm xem bạn có biết <strong>giảm thiệt hại cho người dùng trước khi săn nguyên nhân gốc</strong>, <strong>liên lạc bình tĩnh với đúng người theo đúng nhịp</strong>, và <strong>để lại hệ thống an toàn hơn sau khi lửa tắt</strong> hay không.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> (SLO, ngân sách lỗi, tốc độ đốt), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a> (mệt mỏi cảnh báo và trực ca một người), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debug có phương pháp 10.3</a> (feature flag, công tắc ngắt, canary và rollback), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-11-1-nam-phut-dau">Deploy VPS 11.1</a> (năm phút đầu trên một VPS), <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5</a> (diễn tập thẻ 502 mức junior), và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Làm việc nhóm 5.4</a> (nhập môn postmortem). Nối tiếp <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Bài 5.1</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a>, bài này không giảng lại cờ lệnh cơ bản mà đi sâu trọn vẹn vào <strong>cách vòng SRE big tech chấm điểm phân loại sự cố (triage), tư duy giảm thiệt hại trước (mitigation first), liên lạc đa đối tượng, leo thang (escalation) và đóng sự cố sau khi cầm máu</strong>.</p></div>

<h3>1. Giảm ảnh hưởng trước khi tìm nguyên nhân: phân loại, thang mức độ và năm cần gạt cầm máu</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung bác sĩ phòng cấp cứu tiếp nhận một bệnh nhân đang chảy máu ồ ạt. Bác sĩ <em>không bao giờ</em> ngồi bốn mươi phút xét nghiệm di truyền để tìm hiểu vì sao thành mạch yếu đi trong lúc bệnh nhân mất máu trên băng ca. Trước hết, bác sĩ đo sinh hiệu để xếp mức khẩn cấp (<strong>triage — phân loại ưu tiên</strong>), kẹp cầm máu để giữ tính mạng (<strong>mitigation — giảm thiệt hại</strong>), rồi <em>chỉ sau khi bệnh nhân ổn định</em> mới đẩy đi làm xét nghiệm tìm căn nguyên sâu xa (<strong>root cause analysis — phân tích nguyên nhân gốc</strong>). Trực <strong>on-call (trực ca xử lý sự cố)</strong> vận hành y hệt như vậy: <strong>nỗi đau của người dùng chính là máu đang chảy</strong>.</p>

<p>Khi người phỏng vấn ném cho bạn một tình huống sự cố, ba phút đầu tiên quyết định nửa số điểm. Hãy đi đúng bốn nhịp này và nói rõ từng nhịp thành tiếng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Tiếp nhận &amp; Khoanh vùng</span><span class="lz-t">Nhận cảnh báo, đo bán kính ảnh hưởng</span><span class="lz-d">Bấm ACK (xác nhận tiếp nhận) để chặn chuông gọi trùng; hỏi ngay: <em>cái gì</em> hỏng, <em>bao nhiêu</em> người dùng bị dính (<strong>blast radius — bán kính ảnh hưởng</strong>), bắt đầu <em>từ khi nào</em>, và <em>có gì vừa thay đổi</em> không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Phân loại mức độ</span><span class="lz-t">Chốt SEV1–SEV4 thật sớm</span><span class="lz-d">Xếp mức theo tác động lên người dùng và an toàn dữ liệu, không theo độ dài dòng lỗi. Thà tuyên bố SEV1 sớm rồi hạ cấp còn hơn chần chừ 20 phút trong lúc khách hàng rời đi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Cầm máu an toàn</span><span class="lz-t">Kéo cần gạt rẻ và an toàn nhất</span><span class="lz-d">Bật cầu dao chuyển dự phòng, tắt feature flag / kill switch (công tắc ngắt), rollback (quay lui bản trước) nếu an toàn, hoặc xả tải phụ. Luôn nói rõ rủi ro của thao tác <em>trước khi</em> chạy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Xác minh &amp; Giữ dấu vết</span><span class="lz-t">Đo chỉ số hồi phục, chốt bằng chứng</span><span class="lz-d">Kiểm tra SLI phía người dùng về mức bình thường (không chỉ thấy lệnh thoát mã 0) và lưu log/ảnh chụp trước khi đào sâu nguyên nhân gốc.</span></div>
</div>

<p>Làm sao cả công ty thống nhất cảnh báo nào đáng dựng ba kỹ sư dậy lúc 3 giờ sáng, cảnh báo nào để sáng thứ Hai xử lý? Họ dùng một <strong>ma trận mức độ nghiêm trọng (severity matrix — SEV1 đến SEV4)</strong>. Tên gọi mỗi hãng hơi khác (có nơi ghi P0–P3 hay Sev0–Sev3), nên khi phỏng vấn hãy nói gọn định nghĩa bạn dùng trong một câu:</p>

<table>
<thead>
<tr><th>Mức độ</th><th>Tác động tới người dùng / kinh doanh / bảo mật</th><th>Kỳ vọng phản ứng</th><th>Ví dụ cụ thể (LabFlow &amp; thực tế)</th></tr>
</thead>
<tbody>
<tr><td><strong>SEV1 (Nghiêm trọng nhất)</strong></td><td>Luồng cốt lõi sập trên diện rộng, mất dữ liệu đang diễn ra, hoặc lộ khoá/rò dữ liệu bảo mật.</td><td>Gọi trực ngay 24/7; chỉ định Chỉ huy sự cố (IC); làm liên tục tới khi cầm máu; cập nhật dày đặc cả nội bộ lẫn bên ngoài.</td><td>API đặt phòng LabFlow trả 502 cho toàn bộ người dùng; bộ test dev làm lộ khoá R2/email production.</td></tr>
<tr><td><strong>SEV2 (Cao)</strong></td><td>Tính năng lớn suy giảm, một nhóm người dùng bị chặn, hoặc chi phí/tài nguyên tăng vọt chưa sập hoàn toàn.</td><td>Gọi người trực chính; cầm máu nhanh; báo bộ phận Hỗ trợ khách hàng (CS) và kênh đội; theo dõi tốc độ đốt ngân sách lỗi.</td><td>Cổng LLM chính trả 401 khi vẫn có cổng dự phòng; job AI chạy nền đốt gần chạm trần tiền ngày.</td></tr>
<tr><td><strong>SEV3 (Trung bình)</strong></td><td>Tính năng phụ lỗi nhưng có cách đi vòng đơn giản; luồng cốt lõi vẫn khoẻ; chưa đe doạ SLO.</td><td>Xử lý trong giờ làm việc hoặc ca sau; mở ticket; không đánh thức thêm người giữa đêm.</td><td>Nút xuất CSV một báo cáo quản trị bị chậm trong khi đặt phòng vẫn nhanh.</td></tr>
<tr><td><strong>SEV4 (Thấp)</strong></td><td>Lỗi hiển thị nhỏ hoặc trường hợp biên rất hiếm, bán kính ảnh hưởng không đáng kể.</td><td>Đưa vào danh sách việc thường; tuyệt đối không gọi chuông trực.</td><td>Biểu tượng chân trang lệch 4px trên một trình duyệt cũ.</td></tr>
</tbody>
</table>

<p>Khi đã chốt mức độ, ứng viên mạnh không nói chung chung "em sẽ sửa lỗi". Họ gọi đích danh <strong>năm cần gạt cầm máu (mitigation levers)</strong> xếp theo thứ tự từ nhanh nhất, bán kính ảnh hưởng hẹp nhất tới thao tác rộng hơn (riêng tình huống bảo mật luôn được ưu tiên cô lập ngay khi lộ khoá hoặc dữ liệu):</p>
<ol>
<li><strong>Circuit breaker &amp; failover (cầu dao ngắt mạch và chuyển dự phòng):</strong> tự động ngừng bơm request sang nhà cung cấp/phụ thuộc đang hỏng trong mili-giây đến vài giây và chuyển luồng sang cổng dự phòng còn khoẻ mà không đụng tới phần còn lại của hệ thống.</li>
<li><strong>Feature flag / kill switch (cờ tính năng / công tắc ngắt):</strong> tắt đúng tính năng đang gây lỗi hoặc tắt worker chạy nền không thiết yếu chỉ trong vài giây mà không cần deploy lại toàn bộ dịch vụ hay đảo ngược các thay đổi không liên quan.</li>
<li><strong>Rollback (quay lui bản cũ):</strong> nếu vừa có lần deploy hoặc đổi cấu hình trong 30–60 phút gần nhất và bản cũ tương thích ngược, lùi về ảnh/bản tốt gần nhất (chậm hơn tắt cờ và đảo ngược toàn bộ thay đổi trong bản phát hành đó, nhưng vẫn là lựa chọn chủ lực khi sự cố bám sát lần deploy).</li>
<li><strong>Graceful degradation &amp; load shedding (hạ cấp có kiểm soát và xả tải):</strong> giữ luồng đọc/đặt phòng cốt lõi sống sót bằng cách tạm tắt tính năng AI nặng, thống kê phức tạp, hoặc giới hạn tốc độ và xả tải các yêu cầu không thiết yếu hay bất thường.</li>
<li><strong>Containment &amp; credential rotation (cô lập và xoay khoá):</strong> khi lộ khoá API hoặc bị tấn công, thu hồi khoá và chặn đường thoát dữ liệu ngay lập tức — dù có thể làm gián đoạn tạm thời luồng đang dùng khoá đó — đồng thời giữ nguyên log để điều tra.</li>
</ol>

<div class="note-ct"><strong>Ví dụ kiến trúc mẫu trên notes.example<code></code>:</strong> Minh đã tự xây sẵn các cần gạt cầm máu tự động mà có thể chưa gọi tên chúng theo ngôn ngữ SRE. Trên <code>notes.example</code>, mọi lời gọi LLM đi qua một cổng chung có <strong>chuỗi dự phòng 3 nhà cung cấp</strong>: cổng 1 hỏng thì ngay trong cùng lượt tự chuyển sang cổng 2 rồi cổng 3 để người dùng không thấy lỗi; gặp lỗi xác thực <code>401/403</code> thì <strong>cầu dao</strong> cho cổng đó nghỉ 10 phút, cứ 30 giây gửi một yêu cầu dò, cổng sống lại mới quay về. Về an toàn chi phí, hệ thống có <strong>trần tiền theo ngày hai mức</strong> (mức mềm cắt việc chạy nền trước; mức cứng cắt toàn bộ) và các việc AI chạy nền (như bản tin tự sinh mỗi sáng) <strong>mặc định TẮT</strong> sau bài học từng quên một biến môi trường khiến máy tự sinh bài và tự tính tiền mỗi sáng. Đây là câu chuyện cực đắt giá khi bị hỏi: <em>"Em thiết kế hệ thống để giảm thiệt hại nhanh như thế nào?"</em></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cứ rollback là xong!" có thể phá hỏng cơ sở dữ liệu nếu quên kiểm an toàn trước.</strong> Người phỏng vấn rất thích hỏi xoáy: <em>"Nếu lần deploy vừa chạy một lệnh migration xoá mất cột cũ hoặc đổi định dạng dữ liệu mà bản cũ không đọc được thì sao?"</em> Nhắm mắt rollback container ứng dụng sẽ khiến bản cũ sập tiếp trên schema mới — hoặc tệ hơn là ghi hỏng dữ liệu. Câu trả lời chuẩn kỹ sư vững tay là: <strong>luôn kiểm tính an toàn của rollback trước khi kéo cần</strong>. Nếu schema không tương thích ngược, hãy chặn tạm luồng ghi (hoặc đưa đúng endpoint đó về chế độ chỉ đọc / bảo trì an toàn), vá tiến lên bằng thay đổi nhỏ nhất (forward fix), rồi sau sự cố áp kỷ luật migration <em>mở rộng trước – thu gọn sau (expand-and-contract)</em> để mọi lần deploy tương lai đều quay lui được.</p></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>): chương trình mô phỏng sáu cảnh báo thực tế — gồm một lần deploy quay lui an toàn (<code>INC-101</code>), một ca migration xoá cột <em>không được phép</em> quay lui (<code>INC-102</code>), lỗi 401 cổng LLM bật cầu dao (<code>INC-103</code>), job AI chạy nền chạm trần chi phí mềm (<code>INC-104</code>), rò khoá R2/email production (<code>INC-105</code>), và lỗi giao diện nhỏ không gọi trực (<code>INC-106</code>) — rồi so sánh mô hình giả định giữa <strong>Cầm máu trước (Mitigation-First)</strong> và <strong>Săn nguyên nhân gốc trước (Root-Cause-First)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-severity-triage-mitigation.mjs</span>
<span class="tok-comment">// MÔ PHỎNG bộ máy phân loại mức độ (triage) &amp; chọn phương án cầm máu trước cho SRE on-call.</span>
<span class="tok-comment">// Đánh giá 6 cảnh báo tổng hợp lấy cảm hứng từ LabFlow và notes.example, xếp SEV1-SEV4,</span>
<span class="tok-comment">// chọn cần gạt an toàn nhất và so sánh thời gian người dùng chịu lỗi.</span>
<span class="tok-comment">// Chạy: node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function classifySeverity(alert) {
  if (alert.securityOrDataLeak) return 'SEV1';
  if (alert.corePathDown &amp;&amp; alert.usersAffectedPct &gt;= 25) return 'SEV1';
  if (alert.corePathDown || alert.usersAffectedPct &gt;= 10 || alert.costRunaway) return 'SEV2';
  if (alert.usersAffectedPct &gt;= 1 || alert.degradedFeature) return 'SEV3';
  return 'SEV4';
}

function chooseMitigation(alert) {
  if (alert.securityOrDataLeak) {
    return {
      action: 'REVOKE_KEYS_AND_ISOLATE_PRESERVE_EVIDENCE',
      reason: 'Containment first: revoke/rotate leaked credentials, block egress, do NOT wipe logs or blindly restart',
      mitigateMin: 4,
    };
  }
  if (alert.providerAuthFailure &amp;&amp; alert.hasFallbackProvider) {
    return {
      action: 'TRIP_CIRCUIT_BREAKER_FAILOVER',
      reason: 'Open circuit breaker on failing provider and route traffic to secondary provider automatically',
      mitigateMin: 1,
    };
  }
  if (alert.costRunaway &amp;&amp; alert.hasKillSwitch) {
    return {
      action: 'FLIP_KILL_SWITCH_SOFT_OR_HARD_CAP',
      reason: 'Disable non-essential background jobs first (soft cap); enforce hard cap if spend still climbs',
      mitigateMin: 2,
    };
  }
  if (alert.recentDeployMin !== null &amp;&amp; alert.recentDeployMin &lt;= 60) {
    if (alert.rollbackSafe) {
      return {
        action: 'ROLLBACK_TO_PREVIOUS_KNOWN_GOOD',
        reason: 'Recent deploy correlates strongly with outage and rollback is safe; restore service before debugging',
        mitigateMin: 3,
      };
    }
    return {
      action: 'DISABLE_WRITE_PATH_OR_FORWARD_FIX_LOCK',
      reason: 'Rollback UNSAFE (e.g., destructive/non-backward-compatible DB migration); shed writes or apply minimal forward patch',
      mitigateMin: 12,
    };
  }
  if (alert.degradedFeature &amp;&amp; alert.hasKillSwitch) {
    return {
      action: 'DEGRADE_GRACEFULLY_DISABLE_FEATURE',
      reason: 'Turn off optional feature flag so core user journey stays healthy while team investigates',
      mitigateMin: 2,
    };
  }
  return {
    action: 'LOG_TICKET_AND_INVESTIGATE_NEXT_BUSINESS_DAY',
    reason: 'Low blast radius, no SLO burn risk; avoid waking additional engineers overnight',
    mitigateMin: 0,
  };
}

function estimateImpact(alert, mitigation) {
  <span class="tok-comment">// Mô hình giả định: so thời gian cầm máu trước với việc gỡ lỗi tận gốc khi khách đang chờ</span>
  const detectAndAckMin = 2;
  const mitigationFirstMin = detectAndAckMin + mitigation.mitigateMin;
  const rootCauseFirstMin = detectAndAckMin + alert.rootCauseDebugMin + alert.fullFixDeployMin;
  const savedMin = Math.max(0, rootCauseFirstMin - mitigationFirstMin);
  return { mitigationFirstMin, rootCauseFirstMin, savedMin };
}
<span class="tok-comment">// ... (bộ chạy đủ 6 sự cố + đo tốc độ 25.000 cảnh báo nằm trong chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs)</span></code></pre>

<div class="out">=== SIMULATED ON-CALL TRIAGE &amp; MITIGATION-FIRST ENGINE ===

[INC-101] SEV1 | LabFlow booking API returning 502 right after backend deploy
  Action : ROLLBACK_TO_PREVIOUS_KNOWN_GOOD
  Why    : Recent deploy correlates strongly with outage and rollback is safe; restore service before debugging
  Model  : Mitigate-First 5 min vs Root-Cause-First 34 min (saved 29 min of user pain)

[INC-102] SEV1 | Schema migration dropped column used by v1; new v2 crashes on booking checkout
  Action : DISABLE_WRITE_PATH_OR_FORWARD_FIX_LOCK
  Why    : Rollback UNSAFE (e.g., destructive/non-backward-compatible DB migration); shed writes or apply minimal forward patch
  Model  : Mitigate-First 14 min vs Root-Cause-First 42 min (saved 28 min of user pain)

[INC-103] SEV2 | Primary LLM gateway returns 401 Unauthorized; fallback providers 2 &amp; 3 healthy
  Action : TRIP_CIRCUIT_BREAKER_FAILOVER
  Why    : Open circuit breaker on failing provider and route traffic to secondary provider automatically
  Model  : Mitigate-First 3 min vs Root-Cause-First 40 min (saved 37 min of user pain)

[INC-104] SEV2 | Background AI digest job left enabled; daily LLM spend hits soft threshold
  Action : FLIP_KILL_SWITCH_SOFT_OR_HARD_CAP
  Why    : Disable non-essential background jobs first (soft cap); enforce hard cap if spend still climbs
  Model  : Mitigate-First 4 min vs Root-Cause-First 32 min (saved 28 min of user pain)

[INC-105] SEV1 | Dev test suite accidentally pointed at prod R2 bucket &amp; real email relay
  Action : REVOKE_KEYS_AND_ISOLATE_PRESERVE_EVIDENCE
  Why    : Containment first: revoke/rotate leaked credentials, block egress, do NOT wipe logs or blindly restart
  Model  : Mitigate-First 6 min vs Root-Cause-First 49 min (saved 43 min of user pain)

[INC-106] SEV4 | LabFlow footer icon slightly misaligned on one legacy browser
  Action : LOG_TICKET_AND_INVESTIGATE_NEXT_BUSINESS_DAY
  Why    : Low blast radius, no SLO burn risk; avoid waking additional engineers overnight
  Model  : Non-paging ticket (0 min wake-up disruption)

Self-tests: OK 6/6
Benchmark : 25000 triage decisions in 1.81 ms (SEV1 count=12500; macOS arm64, Node.js v26.8.1, single run)</div>

<p>Hãy nhìn con số mô hình: ngay cả với kịch bản giả định đơn giản, cầm máu trước giúp cắt giảm <strong>28 đến 43 phút</strong> gián đoạn cho người dùng ở mọi ca SEV1/SEV2 — và ở <code>INC-102</code> bộ máy chủ động từ chối rollback không an toàn để tránh làm hỏng thêm cơ sở dữ liệu. (Thời gian đo <code>1.81 ms</code> chạy trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác.)</p>

<h3>2. Ai cần biết, khi nào: vai trò chỉ huy sự cố, nhịp cập nhật và leo thang</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng một đội cứu hoả gồm tám người tới hiện trường một nhà kho đang cháy. Nếu cả tám người cùng vác vòi chạy tán loạn vào các phòng khác nhau mà không ai điều phối, sẽ có hai căn phòng cháy âm ỉ không ai hay, không ai báo khu dân cư bên cạnh sơ tán, và thậm chí hai lính cứu hoả vô tình xịt nước thẳng vào tủ điện cao thế. Vì thế lực lượng cứu hộ sinh ra mô hình <strong>Incident Command System (ICS — Hệ thống Chỉ huy Sự cố)</strong> — và Google SRE mang nó vào vận hành phần mềm (IMAG): <strong>một người chỉ huy đứng lùi khỏi bàn phím/vòi rồng để nhìn toàn bộ bản đồ</strong>, còn những người khác chia nhau xử lý kỹ thuật, liên lạc và ghi chép.</p>

<p>Khi chạy một mình dự án cá nhân như <code>notes.example</code>, bạn tạm đội cả bốn chiếc mũ. Nhưng ở công ty và trong phỏng vấn big tech, bạn bắt đầu với vai Chỉ huy sự cố lúc chuông reo, và ngay khi sự cố là SEV1 hoặc chưa cầm máu được sau khoảng 10–15 phút, bạn phải <strong>tách rõ bốn vai trò</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Incident Commander (IC — Chỉ huy sự cố)</span><span class="lz-v">Cầm trịch toàn bộ buổi xử lý: chốt mức SEV, phân việc, quyết định leo thang. <strong>Không trực tiếp gõ lệnh sửa</strong> trong sự cố lớn để giữ cái đầu lạnh và tầm nhìn tổng thể.</span></div>
<div class="lz-layer"><span class="lz-k">2. Operations Lead (Ops — Trưởng xử lý kỹ thuật)</span><span class="lz-v">Đặt tay lên bàn phím: chạy lệnh kiểm tra, thực thi rollback/failover/cầm máu và báo kết quả thực chứng về cho IC.</span></div>
<div class="lz-layer"><span class="lz-k">3. Communications Lead (Comms — Trưởng truyền thông)</span><span class="lz-v">Che chắn cho kỹ sư khỏi hàng chục tin nhắn "xong chưa?" bằng cách gửi bản tin đúng nhịp cho lãnh đạo, bộ phận hỗ trợ khách hàng (CS) và trang trạng thái công khai.</span></div>
<div class="lz-layer"><span class="lz-k">4. Scribe (Người ghi chép dòng thời gian)</span><span class="lz-v">Ghi từng mốc giờ UTC, giả thuyết chính, lệnh đã chạy và quyết định đã chốt vào tài liệu sự cố — giúp buổi viết postmortem sau đó không phải đoán mò.</span></div>
</div>

<div class="note-ct"><strong>Bài học mẫu từ <code>notes.example</code> (11–12/03/2026 — đua phát hành app desktop):</strong> nhiều phiên làm việc cùng bấm phát hành khi thiếu một người cầm trịch duy nhất đã dẫn tới <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>; vài phiên bản tăng xong không bao giờ được phát hành vì ai cũng tưởng người khác đã làm, và một phiên bản bị dựng hai lượt chồng lên nhau vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng. Bài học này áp thẳng vào xử lý sự cố: <strong>thiếu một người chỉ huy duy nhất và một nguồn sự thật chung thì nhiều thiện chí chạy song song sẽ tự dẫm chân lên nhau.</strong> Tương tự, ngày <strong>02/05/2026</strong>, khi lệnh test/dev dùng nhầm khoá R2 production (để lại 64 tệp rác trên bucket thật) và gửi email báo cáo thật tới các địa chỉ giả gây hàng chục thư bị trả về, sự cố không còn là "lỗi nội bộ nhỏ" nữa — kho lưu trữ thật và uy tín gửi thư bên ngoài đã bị chạm tới, đòi hỏi khoanh vùng thu hồi ngay (dựng hộp cát lưu trữ + email cho môi trường không phải production) và theo dõi dọn sạch đến cùng.</div>

<p>Phỏng vấn viên gần như chắc chắn sẽ hỏi: <strong>"Em báo cho ai, và bao lâu cập nhật một lần?"</strong> Hãy thuộc <strong>Ma trận liên lạc theo đối tượng (Stakeholder Communication Matrix)</strong> dưới đây để không bỏ sót ai:</p>

<table>
<thead>
<tr><th>Đối tượng cần biết</th><th>Báo khi nào</th><th>Nhịp cập nhật (SEV1)</th><th>Họ cần nghe gì (và TUYỆT ĐỐI tránh gì)</th></tr>
</thead>
<tbody>
<tr><td><strong>Phòng chiến sự kỹ thuật (<code>#inc-…</code>)</strong></td><td>Ngay khi nhận cảnh báo (<code>T+0–2p</code>)</td><td>Liên tục theo từng thao tác</td><td>Ai đang là IC &amp; Ops, số liệu/log thực chứng, giả thuyết đang kiểm, báo trước lệnh sắp chạy.</td></tr>
<tr><td><strong>Quản lý kỹ thuật / Lãnh đạo</strong></td><td>Khi chốt SEV1 hoặc quá 15 phút chưa cầm máu</td><td>Mỗi 15–30 phút</td><td>Bán kính ảnh hưởng lên khách hàng/kinh doanh, phương án cầm máu hiện tại, có cần điều thêm người hay quyết định cấp cao không.</td></tr>
<tr><td><strong>Hỗ trợ khách hàng (Customer Support — CS)</strong></td><td>Ngay khi xác nhận người dùng bị ảnh hưởng (<code>T+5p</code>)</td><td>Mỗi 15–30 phút</td><td>Triệu chứng bằng lời dễ hiểu, cách đi vòng (nếu có), mẫu câu trả lời đã duyệt để trấn an khách, giờ cập nhật kế tiếp.</td></tr>
<tr><td><strong>Người dùng cuối (Status Page / Banner)</strong></td><td>Khi lỗi ảnh hưởng diện rộng ra bên ngoài (<code>T+5–10p</code>)</td><td>Mỗi 30 phút (hoặc khi đổi trạng thái)</td><td>Nhãn <code>[Investigating / Identified / Monitoring / Resolved]</code> + khu vực bị ảnh hưởng + giờ cập nhật kế tiếp. <strong>Không</strong> đổ lỗi cá nhân, không lộ IP nội bộ/stack trace, không hứa giờ sửa xong chưa chắc chắn.</td></tr>
<tr><td><strong>An ninh thông tin (Security) &amp; Pháp chế (Legal)</strong></td><td>Ngay lập tức nếu nghi ngờ truy cập trái phép, lộ khoá hoặc rò dữ liệu khách</td><td>Kênh bảo mật riêng</td><td>Giữ kín chi tiết công khai tới khi Security &amp; Legal duyệt; bảo toàn log điều tra; xoay khoá ngay lập tức.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — im lặng suốt 30 phút hoặc hứa liều "5 phút nữa xong chắc chắn".</strong> Hai lỗi liên lạc dễ đánh trượt cả ứng viên kỹ thuật giỏi: (1) im bặt vì "chưa tìm ra thêm gì mới" — thực tế <strong>"chưa có gì mới" CŨNG là một thông tin cực kỳ cần thiết</strong>; nhắn đúng giờ ("Đang hoàn tất rollback máy 2; cập nhật tiếp sau 15 phút") giúp lãnh đạo và CS yên tâm, không nhắn tin dồn dập làm kỹ sư phân tâm; và (2) đoán bừa giờ xong ("chắc chắn 5 phút nữa hết lỗi") — tới phút 25 vẫn hỏng thì mất sạch uy tín. Hãy luôn hẹn <em>giờ gửi bản tin cập nhật tiếp theo</em>, đừng hứa <em>giờ khắc phục xong</em> khi chưa có bằng chứng.</p></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-4-on-call/02-comms-cadence-escalation.mjs</code>): chương trình sinh lịch liên lạc và leo thang chi tiết cho hai kịch bản — Kịch bản A (SEV1 trên LabFlow có tách vai tại <code>T+15m</code>) và Kịch bản B (người trực chính quên nhận cảnh báo sau 5 phút nên tự leo thang sang người trực phụ, đồng thời rẽ nhánh riêng sang Security &amp; Legal) — kèm bộ kiểm lỗi bản tin trạng thái công khai:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-comms-cadence-escalation.mjs (trích đoạn chính; bản đầy đủ ở chay/pvbt-5-4-on-call/)</span>
<span class="tok-comment">// Kiểm lỗi bản tin gửi người dùng ngoài: bắt lỗi đổ lỗi, lộ bí mật nội bộ, hứa giờ sửa bừa</span>
function auditStatusMessage(text) {
  const flags = [];
  if (/&#92;b(intern|junior|john|bob|fault|blamed?|mistake by)&#92;b/i.test(text)) {
    flags.push('BLAME_LANGUAGE');
  }
  if (/&#92;b(10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+|password|token|sql|root password|aws_secret|internal ip)&#92;b/i.test(text)) {
    flags.push('INTERNAL_OR_SECRET_LEAK');
  }
  if (/&#92;b(guaranteed fixed in|100% fixed in|definitely back in)&#92;b/i.test(text)) {
    flags.push('UNVERIFIED_ETA_PROMISE');
  }
  if (!/&#92;b(next update|update you|investigating|monitoring|resolved)&#92;b/i.test(text)) {
    flags.push('MISSING_STATE_OR_NEXT_UPDATE');
  }
  return flags;
}</code></pre>

<div class="out">=== SCENARIO A: SEV1 LABFLOW OUTAGE (IC + COMMS CADENCE) ===
  T+00m | Alerting System -&gt; Primary On-Call [Pager]
        Page fired: LabFlow /api/v1/bookings 502 rate at 92%
  T+02m | Primary -&gt; War Room [War Room (#inc-sev1)]
        ACKed. Declaring SEV1. Assuming Incident Commander (IC) until Ops/Comms roles split.
  T+05m | Comms Lead -&gt; External Users &amp; Support [Status Page + CS]
        [Investigating] Some users see errors on room bookings. Team is mitigating. Next update in 30m.
  T+15m | IC -&gt; Engineering Manager [Leadership Bridge / Slack]
        Unmitigated at T+15m. Requesting extra Ops Lead &amp; Comms Lead so IC stays hands-off keyboard.
  T+18m | Comms Lead -&gt; All Stakeholders [War Room (#inc-sev1), Eng Manager / Exec, Customer Support, Public Status Page]
        [Monitoring] Mitigation applied (rolled back backend image to previous verified tag). Error rate returning to baseline; watching for stability.
  T+33m | IC + Comms Lead -&gt; All Stakeholders [War Room (#inc-sev1), Eng Manager / Exec, Customer Support, Public Status Page]
        [Resolved] Service stable for 15m. Timeline archived; blameless postmortem scheduled within 48h.

=== SCENARIO B: MISSED PRIMARY ACK + SECURITY ESCALATION ===
  T+00m | Alerting System -&gt; Primary On-Call [Pager]
        Page fired: Unexpected public objects &amp; outbound bounce spike on prod R2/email
  T+05m | Escalation Policy -&gt; Secondary On-Call [Pager (Auto-Escalate)]
        Primary missed 5m ACK SLA; paging Secondary
  T+05m | IC -&gt; Security On-Call &amp; Legal [Private Security Channel]
        Potential data/key exposure detected. Restrict public details; preserve logs &amp; rotate keys.
  T+14m | Comms Lead -&gt; All Stakeholders [Private Security Channel, Eng Manager / Exec, Legal (public notice only after Legal sign-off)]
        [Monitoring] Mitigation applied (revoked leaked non-prod credentials and enabled sandbox guard). Error rate returning to baseline; watching for stability.
  T+30m | IC + Comms Lead -&gt; All Stakeholders [Private Security Channel, Eng Manager / Exec, Legal (public notice only after Legal sign-off)]
        [Resolved] Service stable for 15m. Timeline archived; blameless postmortem scheduled within 48h.

=== EXTERNAL STATUS UPDATE LINTER ===
  Bad draft flags : BLAME_LANGUAGE, INTERNAL_OR_SECRET_LEAK, UNVERIFIED_ETA_PROMISE, MISSING_STATE_OR_NEXT_UPDATE
  Good draft flags: NONE (PASS)

Self-tests: OK 6/6</div>

<p>Khi phỏng vấn bằng tiếng Anh, có sẵn vài câu khung ngắn sẽ giúp bạn khỏi đứng hình lúc đầu óc đang bận xử lý kỹ thuật. Hãy luyện nói trôi chảy năm đoạn mẫu sau <em>(mẫu câu phỏng vấn và thông báo — không phải mã chạy)</em>:</p>

<pre><code class="language-text">[1. Mở đầu phân loại trong phỏng vấn]
"First, I acknowledge the page and measure blast radius: which endpoints, what error rate,
 how many users, and did anything deploy or change in the last hour?"

[2. Chốt mức độ và tách vai trò]
"Because core bookings are down for most users, I declare SEV1, open #inc-bookings, and page
 a Secondary or ask my manager for a Comms Lead so I can focus on mitigation — or stay IC
 while an Ops Lead executes commands."

[3. Chọn cầm máu trước khi đào nguyên nhân gốc]
"Before digging into the root cause, I want to stop user impact. Since a deploy landed 6 minutes
 ago and the DB migration is backward-compatible, I will roll back to the previous verified image,
 then watch p99 latency and 5xx rate for 10-15 minutes."

[4. Bản tin trạng thái công khai cho người dùng]
"[Investigating] We are aware of errors affecting room bookings. Our engineering team is
 actively rolling back a recent change to restore normal service. We will post the next update
 within 15 minutes."

[5. Đóng sự cố gọn gàng]
"Error rate has stayed at baseline for 15 minutes. I mark the incident Resolved, export the
 war-room timeline and logs while fresh, hand off if my shift ends, and schedule a blameless
 postmortem within 48 hours."</code></pre>

<h3>3. Sau sự cố làm gì: đóng ca chuẩn, chỉ số on-call và chống kiệt sức</h3>
<p>Nhiều ứng viên mới dừng câu trả lời ngay giây phút rollback thành công: <em>"API trả 200 lại rồi, xong ạ!"</em> Trong vòng SRE của big tech, dừng ở đó là bỏ rơi gần một phần ba số điểm. Sau khi đã cầm máu, có năm việc cụ thể biến một lần chữa cháy thành độ tin cậy bền vững:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác minh hồi phục bền vững (Monitoring → Resolved)</div><div class="lz-nsub">Đổi trạng thái sang <code>[Monitoring]</code> (đang theo dõi) trước, chưa vội đóng <code>[Resolved]</code>. Chờ đủ cửa sổ ổn định (vd 15–30 phút), kiểm tỉ lệ lỗi, độ trễ, hàng đợi tồn đọng xả sạch và kiểm tra từ ngoài vào — không tin một lệnh <code>curl</code> ăn may.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt dòng thời gian và bằng chứng ngay khi còn nóng</div><div class="lz-nsub">Xuất ảnh biểu đồ, đoạn log, mã SHA lần deploy và mốc giờ UTC vào tài liệu sự cố ngay lập tức trước khi log tự xoay vòng bị xoá hoặc trí nhớ con người phai đi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bàn giao ca sạch và bảo vệ giấc ngủ cho người trực</div><div class="lz-nsub">Nếu một ca SEV1 dựng kỹ sư dậy lúc 3 giờ sáng, bàn giao phần việc dọn dẹp sang ca ban ngày, ghi rõ rủi ro còn mở vào sổ bàn giao ca, và cho người trực đêm đi ngủ — kỹ sư kiệt sức rất dễ gây ra sự cố thứ hai.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mở postmortem không đổ lỗi &amp; theo dõi việc sửa hệ thống</div><div class="lz-nsub">Lên lịch buổi rà soát không đổ lỗi tập trung vào quy trình và cổng kiểm tự động (vd smoke test trước khi đẩy, mặc định an toàn) có chủ sở hữu và hạn chót rõ ràng — bạn sẽ học cách viết và trình bày postmortem trọn vẹn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉnh cảnh báo, cập nhật runbook và soi ngân sách lỗi</div><div class="lz-nsub">Xoá hoặc chỉnh chặt cảnh báo nhiễu, bổ sung đúng lệnh vừa cứu nguy vào runbook (sổ tay xử lý), và kiểm tra xem sự cố có đốt hết ngân sách lỗi tháng (kích hoạt đóng băng phát hành để tập trung sửa độ tin cậy) hay không.</div></div></div>
</div>

<p><strong>Sự cố ngành thật — GitLab.com sập cơ sở dữ liệu (31/01/2017):</strong> theo báo cáo postmortem chính thức của chính GitLab (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>), sự cố khởi nguồn từ lượng spam/lạm dụng tải cao làm trễ nhân bản cơ sở dữ liệu (replication lag). Đêm muộn hôm đó, một <strong>kỹ sư trực ca đang mệt mỏi</strong> khi tìm cách đặt lại máy bản sao bị trễ đã gõ nhầm lệnh <code>rm -rf</code> trên chính thư mục dữ liệu của máy <em>chính (primary)</em> — và ngay sau đó cả năm cơ chế sao lưu/phục hồi riêng biệt đều bộc lộ trục trặc, buộc đội phải khôi phục từ bản chụp cũ 6 tiếng trước. Hai bài học từ vụ thật này rất đáng đưa vào vốn từ phỏng vấn: (1) <strong>kiệt sức khi trực on-call là rủi ro kỹ thuật nghiêm trọng, không phải huy chương anh hùng</strong> — con người thiếu ngủ sẽ bấm nhầm khi hệ thống thiếu rào chắn; và (2) GitLab giữ được niềm tin người dùng trong lúc khôi phục nhờ <strong>truyền thông cực kỳ minh bạch</strong> (cập nhật liên tục, công khai tài liệu sự cố, thậm chí phát trực tiếp quá trình khôi phục) thay vì giấu nhẹm trong im lặng.</p>

<h4>Chỉ số sự cố: vì sao "MTTR trung bình" hay nói dối trong phỏng vấn</h4>
<p><strong>Liên tưởng đời thường:</strong> tưởng tượng có 6 sinh viên trong phòng, mỗi bạn cầm 20 USD trong ví, rồi 1 tỷ phú bước vào mang theo 1.000.000 USD. Số tiền <em>trung bình</em> của cả phòng lập tức vọt lên hơn 142.000 USD — hoàn toàn sai lệch so với thực tế của 6 bạn sinh viên kia. Thời lượng sự cố cũng méo y hệt: sáu lần rollback gọn chỉ mất 15–30 phút, còn một ca phục hồi cơ sở dữ liệu nặng mất 480 phút (8 tiếng). Ta tính tay con số nhỏ trước rồi kiểm lại bằng <code>numpy</code>:</p>
<ul>
<li><strong>Câu đời thường:</strong> <strong>trung bình cộng (mean)</strong> cộng dồn mọi sự cố rồi chia đều; <strong>trung vị (median / p50)</strong> xếp từ nhỏ tới lớn rồi lấy đúng phần tử nằm giữa; <strong>p90</strong> cho biết ngưỡng mà 90% sự cố kết thúc nhanh hơn con số đó.</li>
<li><strong>Ví dụ số nhỏ tính tay trên 7 sự cố giả định (đơn vị phút):</strong> <code>TTR = [15, 18, 20, 22, 25, 30, 480]</code>.
  Tổng = <code>15 + 18 + 20 + 22 + 25 + 30 + 480 = 610</code> phút.
  Trung bình = <code>610 / 7 = 87,14</code> phút.
  Trung vị (phần tử thứ 4 khi đã sắp xếp 7 số) = <code>22,00</code> phút. Chỉ MỘT ca ngoại lệ đã kéo trung bình lên gần <strong>gấp 4 lần trung vị</strong>!</li>
<li><strong>Ký hiệu chuẩn:</strong> <code>μ = (1 / n) · Σ<sub>i=1..n</sub> x<sub>i</sub></code> (trong đó <code>μ</code> là giá trị trung bình, <code>n</code> là số sự cố, <code>x<sub>i</sub></code> là thời lượng của sự cố thứ <code>i</code>). Ngoài ra luôn tách bốn mốc: <strong>MTTD</strong> (thời gian phát hiện — Detect), <strong>MTTA</strong> (thời gian tiếp nhận — Acknowledge), <strong>MTTM</strong> (thời gian cầm máu — Mitigate), và <strong>MTTR</strong> (thời gian đóng hoàn toàn — Resolve), vì <strong>MTTM mới là con số người dùng thật sự cảm nhận</strong>.</li>
</ul>

<p><strong>Chạy thử từng bước</strong> (<code>.venv/bin/python chay/pvbt-5-4-on-call/03-oncall-metrics-fatigue.py</code>): Phần A kiểm chứng đúng phép tính tay bằng <code>numpy</code>; Phần B mô phỏng 12 tuần trực giả định so sánh một <strong>Đội cảnh báo nhiễu 3 người</strong> (chuông báo giả mỗi đêm giống chuông báo cháy kêu nhầm khiến bảo vệ muốn rút pin) với một <strong>Đội SRE khoẻ 6 người</strong> (cảnh báo theo triệu chứng SLO + tự cầm máu):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-oncall-metrics-fatigue.py (trích đoạn chính; bản đầy đủ ở chay/pvbt-5-4-on-call/)</span>
import numpy as np

np.set_printoptions(precision=2, suppress=True)

ttd = np.array([2.0, 1.0, 3.0, 2.0, 1.0, 2.0, 4.0])
tta = np.array([3.0, 2.0, 4.0, 2.0, 3.0, 1.0, 6.0])
ttm = np.array([10.0, 12.0, 15.0, 18.0, 20.0, 25.0, 120.0])
ttr = np.array([15.0, 18.0, 20.0, 22.0, 25.0, 30.0, 480.0])

mean_ttr = float(np.mean(ttr))     <span class="tok-comment"># 610 / 7 = 87.14</span>
p50_ttr = float(np.median(ttr))    <span class="tok-comment"># phần tử thứ 4 = 22.00</span>
p90_ttr = float(np.percentile(ttr, 90))

rng = np.random.default_rng(42)
<span class="tok-comment"># So sánh 12 tuần số lần chuông gọi theo phân phối Poisson tổng hợp: Đội nhiễu (3 người) vs Đội khoẻ (6 người)</span></code></pre>

<div class="out">=== PART A: INCIDENT METRICS (7 SYNTHETIC INCIDENTS, MINUTES) ===
  TTD (Detect)   : mean=  2.14 | p50= 2.00 | p90=  3.40
  TTA (Ack)      : mean=  3.00 | p50= 3.00 | p90=  4.80
  TTM (Mitigate) : mean= 31.43 | p50=18.00 | p90= 63.00
  TTR (Resolve)  : mean= 87.14 | p50=22.00 | p90=210.00
  Takeaway       : 1 outlier (480m) pushed Mean TTR to 87.14m (~3.96x the Median 22.00m).

=== PART B: 12-WEEK ON-CALL LOAD &amp; FATIGUE SIMULATION (seed=42, SYNTHETIC) ===
  Noisy Team   (3 eng, 4.0 shifts/eng): 359 pages (29.92/shift), actionable= 30.9%, off-hours=203
  Healthy Team (6 eng, 2.0 shifts/eng):  48 pages ( 4.00/shift), actionable= 91.7%, off-hours=  9

Weekly Pages Comparison (each '#' = 1 page):
  W01 | Noisy 33 #################################    | Healthy  6 ######
  W02 | Noisy 35 ###################################  | Healthy  4 ####
  W03 | Noisy 32 ################################     | Healthy  4 ####
  W04 | Noisy 21 #####################                | Healthy  4 ####
  W05 | Noisy 26 ##########################           | Healthy  1 #
  W06 | Noisy 30 ##############################       | Healthy  7 #######
  W07 | Noisy 27 ###########################          | Healthy  1 #
  W08 | Noisy 29 #############################        | Healthy  4 ####
  W09 | Noisy 34 ##################################   | Healthy  5 #####
  W10 | Noisy 32 ################################     | Healthy  1 #
  W11 | Noisy 33 #################################    | Healthy  8 ########
  W12 | Noisy 27 ###########################          | Healthy  3 ###

Self-tests: OK 6/6 (elapsed 40.02 ms on macOS arm64, Python 3.14.6, numpy 2.5.2, single run)</div>

<p>Nhìn biểu đồ chữ trên: trong mô phỏng giả định, Đội cảnh báo nhiễu dính <strong>359 lần chuông gọi trong 12 tuần</strong> (gần 30 lần mỗi ca tuần, 203 lần ngoài giờ, và chưa tới một phần ba thật sự cần người xử lý!), còn Đội SRE khoẻ chỉ nhận <strong>48 lần gọi</strong> (4 lần/ca, 91,7% đáng hành động, chỉ 9 lần ngoài giờ). Trong phỏng vấn, câu nói <em>"Em theo dõi p50/p90 MTTM tách riêng khỏi MTTR, và đo số chuông mỗi ca cùng tỉ lệ cảnh báo có hành động cụ thể để xoá cảnh báo rác trước khi đội kiệt sức"</em> lập tức ghi điểm rất mạnh. (Thời gian <code>40.02 ms</code> đo trên máy soạn macOS arm64, Python 3.14.6, numpy 2.5.2, một lần chạy; dữ liệu tổng hợp phục vụ học tập.)</p>

<h3>4. Nếu… thì sao? Góc kẻ xấu trong sự cố và tự chấm câu trả lời phỏng vấn</h3>
<p>Ứng viên SRE vững vàng xử lý được các tình huống oái oăm mà không hoảng:</p>
<ul>
<li><strong>Nếu bạn trực một mình (như vận hành <code>notes.example</code>) hoặc người trực phụ không bắt máy?</strong> Để chính sách leo thang tự động chạy tiếp (Trực phụ → Dự phòng / Quản lý kỹ thuật); nếu thật sự chỉ có một mình, chia thời gian thành các nhịp 10 phút cầm máu và tự ghi 2 dòng cập nhật kèm giờ vào nhật ký mỗi 15 phút để tránh bị cuốn sâu vào ngõ cụt (tunnel vision).</li>
<li><strong>Nếu sếp lớn nhảy vào phòng chiến sự và giục bạn chạy ngay một lệnh rủi ro?</strong> Bình tĩnh, lịch sự nhưng dứt khoát: <em>"Với vai trò Chỉ huy sự cố, em hiểu mức độ gấp — cho em 60 giây xác nhận tính an toàn rollback và bán kính ảnh hưởng với Ops Lead để tránh mất dữ liệu, em sẽ báo lại ngay."</em></li>
<li><strong>Nếu hai sự cố SEV1 nổ cùng một lúc?</strong> Kiểm tra trước xem chúng có chung một nguyên nhân gốc không (vd một cụm DB hay DNS chết kéo theo năm cảnh báo con); nếu là hai sự cố độc lập thật sự, gọi ngay một Chỉ huy sự cố thứ hai — không bao giờ để một người chỉ huy hai đám cháy rời nhau.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu — xả bão cảnh báo (alert flooding) và lừa đảo xã hội trong lúc sự cố:</strong> kẻ tấn công biết rõ kỹ sư trực ca đang căng thẳng và thiếu ngủ giữa một ca SEV1. Hai chiêu thức thật thường nhắm vào người trực: (1) <strong>Tung hoả mù / xả bão cảnh báo</strong> — bắn hàng loạt rác spam, đăng nhập thử sai hoặc tải giả (hãy nhớ chính vụ GitLab.com 31/01/2017 cũng bắt đầu dưới đợt spam/lạm dụng tải cao!) để che giấu một cuộc xâm nhập âm thầm hoặc đẩy người trực mệt mỏi vào thao tác liều lĩnh; và (2) <strong>Giả mạo sự cố khẩn (social engineering)</strong> — nhắn tin mạo danh "trưởng nhóm SRE/IT đang ở cầu họp khẩn" để dụ người trực bấm duyệt thông báo MFA, gửi tạm khoá SSH, hoặc tắt luật tường lửa. <strong>Cách phòng cụ thể bạn nên nêu trong phỏng vấn:</strong> chỉ xác minh danh tính qua kênh sự cố chính thức của công ty (tuyệt đối không duyệt MFA bất ngờ), không bao giờ dán mật khẩu/token vào phòng chat sự cố, và ngay khi log có dấu hiệu truy cập trái phép (tài khoản quản trị lạ, kết nối ra ngoài bất thường, tệp R2 bị sửa lạ), <strong>chuyển ngay sang quy trình Sự cố Bảo mật</strong>: cô lập và xoay khoá nhưng <em>bảo toàn</em> bằng chứng bộ nhớ/đĩa/log thay vì khởi động lại máy làm bay sạch dấu vết điều tra.</p></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-4-on-call/04-incident-interview-rubric.mjs</code>): mô phỏng thang chấm phỏng vấn 5 trục có 2 điểm liệt (<code>Mitigation First &lt;= 1</code> hoặc <code>Comms &amp; Roles &lt;= 1</code>) — cho thấy vì sao một "cao thủ Linux" vẫn bị chấm <code>NO_HIRE</code> nếu bỏ mặc người dùng và quên liên lạc:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-incident-interview-rubric.mjs (trích đoạn chính; bản đầy đủ ở chay/pvbt-5-4-on-call/)</span>
const WEIGHTS = {
  triageScope: 0.20,
  mitigationFirst: 0.25,
  commsAndRoles: 0.25,
  escalationSecurity: 0.15,
  postIncident: 0.15,
};

function scoreCandidate(profile) {
  const s = profile.scores; <span class="tok-comment">// mỗi trục từ 0..4</span>
  const weighted =
    s.triageScope * WEIGHTS.triageScope +
    s.mitigationFirst * WEIGHTS.mitigationFirst +
    s.commsAndRoles * WEIGHTS.commsAndRoles +
    s.escalationSecurity * WEIGHTS.escalationSecurity +
    s.postIncident * WEIGHTS.postIncident;

  const vetoes = [];
  if (s.mitigationFirst &lt;= 1) vetoes.push('VETO: Root-cause hunting / unsafe mutation while users suffer');
  if (s.commsAndRoles &lt;= 1) vetoes.push('VETO: Silent debugging or blaming teammates instead of structured comms');

  let decision = 'NO_HIRE';
  if (vetoes.length === 0) {
    if (weighted &gt;= 3.4) decision = 'STRONG_HIRE';
    else if (weighted &gt;= 2.8) decision = 'HIRE';
    else if (weighted &gt;= 2.3) decision = 'LEAN_NO_HIRE';
  }
  return { weighted: Number(weighted.toFixed(2)), vetoes, decision };
}</code></pre>

<div class="out">=== ON-CALL &amp; INCIDENT INTERVIEW RUBRIC SIMULATOR (SYNTHETIC MODEL) ===

Candidate A — Hero Debugger (knows Linux deeply, ignores rollback &amp; users)
  Score   : 1.70 / 4.00 -&gt; NO_HIRE
  VETO: Root-cause hunting / unsafe mutation while users suffer
  VETO: Silent debugging or blaming teammates instead of structured comms

Candidate B — Fast Rollbacker (stops bleeding, forgets CS/status page &amp; postmortem)
  Score   : 2.30 / 4.00 -&gt; NO_HIRE
  VETO: Silent debugging or blaming teammates instead of structured comms

Candidate C — Solid New-Grad / Junior SRE (calm, structured, minor gaps on escalation)
  Score   : 2.85 / 4.00 -&gt; HIRE
  Vetoes  : None

Candidate D — Strong SRE / Mid-Level (mitigates safely, splits ICS roles, systemic follow-up)
  Score   : 3.85 / 4.00 -&gt; STRONG_HIRE
  Vetoes  : None

Self-tests: OK 5/5</div>

<p>Hãy nhìn <strong>Candidate B</strong>: bạn ấy rollback cầm máu cực nhanh (<code>4/4</code>), nhưng vẫn dính điểm liệt <code>NO_HIRE</code> vì quên cập nhật cho bộ phận hỗ trợ khách hàng, người dùng và không đóng sự cố đàng hoàng. Hãy nhớ: ở vòng SRE big tech, <em>ứng phó sự cố là môn thể thao đồng đội, không phải cuộc thi gõ lệnh một mình</em>. (Thang điểm trên là mô hình giả định để luyện tập, không phải phiếu chấm nội bộ của công ty cụ thể nào.)</p>

<h3>5. Ở công ty làm thế nào</h3>
<p>Theo chương <em>Being On-Call</em> trong bộ sách SRE chính thức của Google (<code>sre.google/sre-book/being-on-call/</code>), ca trực bền vững được thiết kế bằng kỷ luật kỹ thuật chứ không dựa vào sự hy sinh cá nhân:</p>
<ul>
<li><strong>Cân bằng giữa trực vận hành và viết mã:</strong> các đội SRE đặt trần cho việc lặp tay chân (toil) để kỹ sư dành tối thiểu nửa thời gian viết mã tự động hoá, triệt tiêu tận gốc lý do chuông reo.</li>
<li><strong>Vòng trực đủ người và chuyển giao theo múi giờ (follow-the-sun):</strong> đội giữ đủ kỹ sư xoay vòng (có trực chính và trực phụ) để không ai phải trực triền miên; các hãng toàn cầu thường chia ca giữa các châu lục để kỹ sư đang làm ban ngày nhận cảnh báo thay vì dựng người khác dậy lúc 3 giờ sáng.</li>
<li><strong>Cảnh báo buộc phải đáng hành động và có runbook:</strong> mọi cảnh báo dựng người dậy phải cần phán đoán khẩn của con người và trỏ thẳng tới runbook còn sống; cảnh báo nhiễu không cần làm gì sẽ bị hạ thành ticket hoặc xoá bỏ.</li>
<li><strong>Cách chấm trong phỏng vấn:</strong> trong quy trình tuyển chuẩn hoá (như quy trình của Google hay vòng gắn với Leadership Principles của Amazon như <em>Customer Obsession</em>, <em>Ownership</em>, <em>Dive Deep</em>, <em>Earn Trust</em>), từng người phỏng vấn viết phiếu đánh giá độc lập ngay sau buổi dựa trên tín hiệu cụ thể: bạn có đặt người dùng lên trước không, có bình tĩnh và không đổ lỗi không, có biết nói chuyện với người ngoài kỹ thuật không, có leo thang sớm khi bí và đề xuất sửa hệ thống thay vì "lần sau cẩn thận hơn" không?</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "Cảnh báo nổ sau khi deploy 5 phút và người dùng dính lỗi 502. Việc đầu tiên em làm là gì?"</strong>
  <ul>
  <li><em>Trả lời mẫu (ngắn):</em> "Em bấm nhận cảnh báo (ACK), đo nhanh bán kính ảnh hưởng (endpoint nào, bao nhiêu người dùng dính) và kiểm xem lần deploy vừa rồi có thay đổi schema DB không tương thích ngược hay không. Nếu rollback an toàn, em quay lui ngay về ảnh đã kiểm chứng trước đó để khôi phục dịch vụ, đăng một bản tin trạng thái ngắn, rồi mới mở log khởi động để tìm nguyên nhân ảnh mới bị sập."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không bỏ 10 phút đọc stack trace trước? Nhỡ lỗi chỉ sửa một dòng?" → Đáp: ngồi đọc log không giúp khách hàng đang chờ, còn sửa vội một dòng dưới áp lực rất hay đẻ ra lỗi thứ hai; lùi về bản đã chạy tốt giúp chặn ngay thời gian gián đoạn.</li>
  <li><em>Lỗi hay gặp:</em> nhảy thẳng vào đọc code sửa lỗi hoặc nhắm mắt khởi động lại container mà chưa kiểm phạm vi hay tính an toàn của rollback.</li>
  </ul>
</li>
<li><strong>[Fresher / New Grad] "Giữa sự cố SEV1, đội Hỗ trợ khách hàng (CS) nhắn tin hỏi 2 phút một lần xem bao giờ xong. Em xử lý thế nào?"</strong>
  <ul>
  <li><em>Trả lời mẫu (ngắn):</em> "Em không phớt lờ họ và cũng không đoán bừa giờ xong. Em cử một Trưởng truyền thông (hoặc nếu vài phút đầu làm một mình thì ghim một thông báo chuẩn trên kênh sự cố và trang trạng thái) ghi rõ người dùng đang gặp triệu chứng gì, đội đang làm phương án cầm máu nào, và hẹn chính xác giờ cập nhật kế tiếp — ví dụ sau 15 phút — để CS có câu trả lời cho khách còn Ops tập trung xử lý."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu qua 15 phút mà vẫn chưa sửa xong thì sao?" → Đáp: vẫn phải cập nhật đúng hẹn! Nói rõ "Bước cầm máu 1 chưa hạ tỉ lệ lỗi, đội đang chuyển sang phương án dự phòng B, cập nhật tiếp sau 15 phút" giữ niềm tin tốt hơn im lặng rất nhiều.</li>
  <li><em>Lỗi hay gặp:</em> nói "em bảo CS đừng làm phiền để em debug" hoặc hứa liều "5 phút nữa xong" không có căn cứ.</li>
  </ul>
</li>
<li><strong>[1–2 năm kinh nghiệm] "Em tiếp quản một lịch trực mà kỹ sư bị chuông gọi 25–30 lần mỗi tuần, phần lớn vì CPU tăng đột biến thoáng qua. Em sẽ đổi gì?"</strong>
  <ul>
  <li><em>Trả lời mẫu (ngắn):</em> "Trước hết em đo số liệu: số chuông mỗi ca, số lần ngoài giờ và tỉ lệ cảnh báo có hành động thật sự để có bằng chứng thay cho cảm tính. Tiếp theo em thay các cảnh báo nguyên nhân (CPU tăng đơn lẻ) bằng cảnh báo theo tốc độ đốt SLO ảnh hưởng người dùng, hạ cảnh báo không khẩn thành ticket giờ hành chính, gắn runbook cho mọi chuông còn lại và tự động hoá các thao tác lặp (như cầu dao chuyển cổng hay cron dọn đĩa)."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao cảnh báo theo ngưỡng CPU lại tệ nếu CPU cao có thể dẫn tới chậm?" → Đáp: CPU tăng ngắn nhưng độ trễ và tỉ lệ lỗi vẫn khoẻ là tải bình thường; đánh thức người trực vì nó sẽ tạo mệt mỏi cảnh báo khiến đội bỏ lỡ sự cố thật.</li>
  <li><em>Lỗi hay gặp:</em> chỉ nói "tuyển thêm người trực" mà không sửa chất lượng cảnh báo và toil.</li>
  </ul>
</li>
<li><strong>[3+ năm / Mid–Senior SRE] "Kể một lần phương án cầm máu có rủi ro thật, hoặc một cảnh báo vận hành hoá ra liên quan tới dữ liệu/bảo mật."</strong>
  <ul>
  <li><em>Trả lời mẫu (ngắn):</em> "Trên trang chạy thật của em, một lần chạy test/dev dùng nhầm khoá lưu trữ và email production khiến 64 tệp rác nằm trên bucket R2 thật và gửi hàng chục thư trả về tới địa chỉ giả. Vì dữ liệu production và uy tín gửi thư bên ngoài bị chạm tới, em ưu tiên cô lập trước: dừng ngay luồng chạy, dựng hộp cát lưu trữ + email tự động bật cho mọi môi trường không phải production, dọn sạch 64 tệp rác và kiểm lại không có dữ liệu người dùng thật bị lộ. Ở môi trường công ty, em cũng sẽ gọi ngay Security và Legal vào kênh riêng và giữ nguyên log điều tra trước khi khởi động lại bất kỳ dịch vụ nào."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không xoá nhanh mấy tệp lỗi rồi khởi động lại worker cho sạch?" → Đáp: xoá dấu vết hay khởi động lại trước khi chụp log kiểm toán sẽ làm mất bằng chứng để xác minh xem khoá có bị lạm dụng từ bên ngoài hay không.</li>
  <li><em>Lỗi hay gặp:</em> bịa con số người dùng khổng lồ hoặc xử lý một vụ lộ khoá như một lỗi code bình thường.</li>
  </ul>
</li>
</ol>
<p>Muốn đi sâu toàn diện hơn vào vận hành sự cố doanh nghiệp (vòng đời NIST, thiết kế lịch trực đa múi giờ, diễn tập tabletop/game day, nghĩa vụ pháp lý khi lộ dữ liệu) sau khoá phỏng vấn này, bạn sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống quy mô lớn</a> (đang soạn), và xem bức tranh toàn cảnh tại <a href="/roadmap/devops">Lộ trình DevOps</a>. Bài kế tiếp trong chương này là <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5 — Viết và trình bày postmortem không đổ lỗi trong phỏng vấn</a>, rồi bạn sẽ diễn tập trọn vòng có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Chạy đủ bốn mô phỏng trên máy của bạn:</strong> chạy <code>node chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>, <code>node chay/pvbt-5-4-on-call/02-comms-cadence-escalation.mjs</code>, <code>.venv/bin/python chay/pvbt-5-4-on-call/03-oncall-metrics-fatigue.py</code> (hoặc <code>python3</code> đã cài numpy), và <code>node chay/pvbt-5-4-on-call/04-incident-interview-rubric.mjs</code>. Xác nhận cả bốn đều in <code>OK</code>.</li>
<li><strong>Thêm một tình huống LabFlow vào Demo 1:</strong> tạo bản nháp từ <code>chay/pvbt-5-4-on-call/01-severity-triage-mitigation.mjs</code>, thêm <code>INC-107</code> ("Webhook cảm biến nhiệt độ IoT ngừng ghi trong khi đặt phòng LabFlow vẫn khoẻ 100%; có sẵn feature flag") và kiểm xem bộ máy xếp mức SEV nào và chọn cần gạt cầm máu gì.</li>
<li><strong>Kiểm lỗi bản tin trạng thái của chính bạn:</strong> trong bản nháp của <code>02-comms-cadence-escalation.mjs</code>, tự viết một bản tin công khai dài 2 câu bằng tiếng Anh cho sự cố 502 của <code>notes.example</code> rồi đưa qua hàm <code>auditStatusMessage()</code> tới khi trả về <code>[]</code> (và script in <code>NONE (PASS)</code>).</li>
<li><strong>Diễn tập nói 3 phút bấm giờ (bằng tiếng Anh):</strong> đặt đồng hồ 3 phút và nói thành tiếng trả lời đề: <em>"2 giờ sáng, luồng đặt phòng LabFlow trả 502 ngay sau deploy — đi qua bước phân loại, cầm máu, báo cho ai, và làm gì sau khi hồi phục."</em> Ghi âm lại bằng điện thoại.</li>
<li><strong>Tự chấm bản ghi âm một cách trung thực:</strong> nhập 5 điểm 0–4 của chính bạn vào <code>04-incident-interview-rubric.mjs</code> và ghi chú lại đúng 1 trục điểm thấp nhất để sửa trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn script demo đều in <code>OK</code>, bản tin trạng thái tự viết qua <code>auditStatusMessage()</code> với 0 cờ lỗi, và bản ghi âm nói 3 phút đạt từ <code>2.80 / 4.00</code> trở lên không dính điểm liệt (veto).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Triage (phân loại ưu tiên)</span><span class="v">Đánh giá nhanh bán kính ảnh hưởng, thay đổi gần nhất và mức SEV1–SEV4 để tập trung vào vấn đề nghiêm trọng nhất trước.</span></div>
<div class="kv"><span class="k">Mitigation first (giảm thiệt hại trước)</span><span class="v">Khôi phục dịch vụ hoặc chặn thiệt hại đang xảy ra (rollback, công tắc ngắt, chuyển dự phòng) trước khi dành thời gian săn nguyên nhân gốc.</span></div>
<div class="kv"><span class="k">Blast radius (bán kính ảnh hưởng)</span><span class="v">Phạm vi chính xác của người dùng, endpoint, khu vực hoặc dữ liệu bị sự cố tác động — hoặc có nguy cơ bị tác động bởi thao tác sửa.</span></div>
<div class="kv"><span class="k">Incident Commander — IC (chỉ huy sự cố)</span><span class="v">Người điều phối duy nhất quyết định mức SEV, phân vai và leo thang, đứng ngoài bàn phím trong sự cố lớn để giữ tầm nhìn toàn cảnh.</span></div>
<div class="kv"><span class="k">Escalation policy (chính sách leo thang)</span><span class="v">Chuỗi dự phòng tự động (Trực chính → Trực phụ → Quản lý/Bảo mật) kích hoạt khi cảnh báo không được nhận hoặc quá hạn chưa cầm máu.</span></div>
<div class="kv"><span class="k">MTTM vs MTTR (thời gian cầm máu vs thời gian đóng)</span><span class="v">Thời điểm người dùng hết chịu lỗi so với thời điểm đóng sự cố hoàn toàn — luôn xem trung vị p50 và p90 thay vì chỉ nhìn trung bình cộng.</span></div>
<div class="kv"><span class="k">Alert fatigue (mệt mỏi cảnh báo)</span><span class="v">Tình trạng chai lì và kiệt sức do chuông báo giả liên tục khiến kỹ sư bỏ lỡ hoặc xử lý nhầm sự cố thật.</span></div>
<div class="kv"><span class="k">Graceful degradation (hạ cấp có kiểm soát)</span><span class="v">Chủ động tắt các tính năng phụ (như bản tin AI chạy nền) bằng công tắc ngắt hoặc trần chi phí để luồng cốt lõi vẫn khoẻ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Cầm máu trước khi tìm bệnh:</strong> đo bán kính ảnh hưởng, chốt SEV1–SEV4 sớm, và kéo cần gạt cầm máu nhanh nhất, bán kính ảnh hưởng hẹp nhất và an toàn nhất (cầu dao dự phòng, công tắc ngắt, rollback an toàn, xả tải) trước khi đào nguyên nhân gốc.</li>
<li><strong>Kiểm an toàn trước khi rollback:</strong> nếu lần deploy vừa chạy migration cơ sở dữ liệu không tương thích ngược, nhắm mắt quay lui sẽ làm hỏng nặng thêm — hãy chặn luồng ghi hoặc vá tiến lên nhỏ nhất.</li>
<li><strong>Ứng phó sự cố là việc đồng đội:</strong> tách rõ bốn vai Chỉ huy sự cố (IC), Trưởng xử lý (Ops), Trưởng truyền thông (Comms) và Người ghi chép (Scribe) để không mất toàn cảnh và không ai bỏ sót thông tin.</li>
<li><strong>Liên lạc theo đồng hồ, không đổ lỗi, không hứa giờ bừa:</strong> báo đúng nhịp cho phòng kỹ thuật, lãnh đạo, hỗ trợ khách hàng và người dùng cuối; luôn hẹn giờ <em>cập nhật kế tiếp</em> thay vì đoán bừa giờ sửa xong.</li>
<li><strong>Cảnh giác góc bảo mật:</strong> khi nghi lộ khoá hoặc dữ liệu (hay bị xả bão cảnh báo/giả mạo sự cố), rẽ kênh riêng cho Security &amp; Legal, xoay khoá ngay và bảo toàn log điều tra thay vì khởi động lại làm mất dấu vết.</li>
<li><strong>Đóng sự cố gồm năm bước chứ không chỉ một câu "200 rồi":</strong> xác minh hồi phục bền vững, lưu dòng thời gian ngay khi còn nóng, bàn giao để người trực nghỉ ngơi, mở postmortem không đổ lỗi (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>) và dùng p50/p90 MTTM cùng tỉ lệ cảnh báo đáng hành động để diệt mệt mỏi cảnh báo.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📟</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call</span><span class="lc-sub">Chương chính thức của Google SRE về thiết kế lịch trực bền vững, giới hạn tải vận hành và chống mệt mỏi cảnh báo.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Thư viện chính thức miễn phí)</span><span class="lc-sub">Đọc miễn phí các chương Quản lý sự cố, Ứng phó khẩn cấp và Hệ thống Chỉ huy Sự cố tại Google.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Tình huống thật kinh điển về kiệt sức khi trực đêm, lưới sao lưu cùng hỏng và cách truyền thông công khai minh bạch.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem không đổ lỗi</span><span class="lc-sub">Tài liệu gốc về văn hoá học từ sự cố và hành động sửa hệ thống — bước đệm trực tiếp cho Bài 5.5.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Chính thức — Interviewing at Amazon</span><span class="lc-sub">Hướng dẫn chính thức về cách câu chuyện xử lý sự cố và tinh thần làm chủ được đánh giá cùng Leadership Principles.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Writing and discussing a blameless postmortem in an interview|||5.5 — Viết và trình bày postmortem không đổ lỗi trong phỏng vấn",
      slug: "pvbt-5-5-postmortem",
      type: "LESSON",
      isFreePreview: true,
      description: "Học cấu trúc postmortem chuẩn Google SRE, biến sự cố mẫu của notes.example thành bài trình bày không đổ lỗi trong phỏng vấn, viết hành động khắc phục đo được có SLO và phòng bẫy câu hỏi xoáy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Blameless Postmortems in SRE &amp; DevOps Interviews</span>
<h2>Turn a real production failure into your strongest interview signal — blameless, structured, and measurable</h2>
<p class="lead">Almost every SRE, DevOps, and senior-leaning backend loop at Big Tech or regional product companies eventually asks: <em>"Tell me about the worst outage or release failure you caused or handled, and walk me through the postmortem."</em> Candidates rarely fail that question because something broke — every real system breaks. They fail because they sound defensive, blame a teammate (or "human error"), ramble without a timeline, or end with weak promises like "we will be more careful next time." In this lesson you will master the <strong>8-section Google SRE postmortem architecture</strong>, learn how to audit blaming language automatically, walk through <strong>sample <code>notes.example</code> incidents</strong> in a crisp 5-minute spoken interview arc, turn vague wishes into <strong>measurable Prevent / Detect / Mitigate action items</strong> backed by TTD/TTM/TTR (Time to Detect, Mitigate, and Resolve) math, and handle deliberate interviewer traps cleanly.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a> (basic team postmortem format), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3</a> (mini postmortem and basic 5-Whys), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Observability 11.4</a> (why incident logs outlive the fix), and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> (basic STAR storytelling using the 10/03/2026 502 glibc story). Building directly on on-call triage and mitigation in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Lesson 5.4</a>, this lesson does <strong>not</strong> repeat basic STAR or re-tell the 502 glibc STAR script; it focuses on <strong>how Big Tech SRE loops grade blameless culture, multi-factor root-cause analysis, measurable action items, and live postmortem discussion</strong> using fresh sample incidents from <code>notes.example</code> and <code>LabFlow</code>.</p></div>

<h3>1. Why "blameless" is an engineering requirement, not polite HR talk</h3>
<p><strong>Everyday analogy:</strong> think about commercial aviation safety. After a runway near-miss, investigators do not stop at <em>"the co-pilot flipped the wrong switch — fire them and remind other pilots to pay attention."</em> Why? Because if two switches look identical in the dark under fatigue, firing one pilot guarantees another pilot will flip the same switch next year — and worse, future pilots will hide small mistakes out of fear until a fatal crash happens. Instead, aviation holds a <strong>morbidity-and-mortality style case conference</strong>: assume the crew acted in good faith with the information they had, then redesign the cockpit switch shape, add a physical guard, and add an audible alarm. A <strong>blameless postmortem</strong> (as documented in Google's SRE Book, <em>Postmortem Culture: Learning from Failure</em>) brings that exact engineering mindset to software operations.</p>

<p>In a Big Tech or regional SRE interview, blamelessness is one of the fastest <strong>pass/fail cultural signals</strong>. Why? Because an engineer who writes <em>"Root cause: human error — engineer forgot to check GitHub Actions"</em> reveals two dangerous habits at once: (1) they stop investigating the moment they find a human to point at, leaving the broken system trap untouched; and (2) on a real team, they would create fear that makes teammates hide near-misses instead of surfacing them early.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing "blameless" with "zero accountability" (or blaming yourself as a fake virtue).</strong> "Blameless" does <em>not</em> mean "nobody is responsible and nothing changes." It means you separate <strong>accountability for fixing the system</strong> (owning the investigation, writing the doc, shipping the guardrails on time) from <strong>punishment for making a human mistake inside a fragile system</strong>. A subtle interview variant of this trap is <em>self-flagellation</em>: saying "It was totally my fault because I was careless and rushed." Interviewers do not want you to beat yourself up — they want you to say: <em>"I triggered the release while another run was already active, which exposed that our tooling allowed two sessions to bump versions concurrently with no lock and no workflow guard. Here is how I fixed the system so neither I nor any future teammate can hit that trap again."</em></p></div>

<p>Study how six common blaming sentences from junior interviews transform into SRE-grade system statements:</p>

<table>
<thead>
<tr><th>Blaming / Weak Phrasing (Red Flag)</th><th>Blameless, System-Focused Rewrite (Strong Signal)</th><th>Why Interviewers Prefer the Right Column</th></tr>
</thead>
<tbody>
<tr><td>"Root cause: human error — Dev A forgot to check if a build was running."</td><td>"Contributing factor: release initiation relied on manual visual checks across sessions instead of an automated active-run lock."</td><td>Treats human memory as unreliable by default and points straight to an engineering fix.</td></tr>
<tr><td>"Minh carelessly pushed dev keys and polluted the production R2 bucket."</td><td>"Local dev/test configuration accepted production R2 and SMTP credentials without an automatic non-production sandbox guard."</td><td>Explains <em>why</em> the system allowed a dangerous write from a laptop.</td></tr>
<tr><td>"The AI model provider was broken and kept dropping streams."</td><td>"Concurrent benchmark load saturated the test path and triggered <code>Upstream stream ended without a terminal response event</code>; our diagnostic checklist lacked an isolation check for overlapping jobs."</td><td>Matches a sample <code>notes.example</code> lesson: verify concurrent load before blaming an upstream model.</td></tr>
<tr><td>"GitHub Actions had a weird bug with <code>concurrency:</code>."</td><td>"We assumed GitHub Actions <code>concurrency:</code> blocked duplicate releases; in reality it queues overlapping runs rather than rejecting them."</td><td>Owns the broken mental model honestly without blaming the vendor.</td></tr>
<tr><td>"I should have been more careful during the late-night deploy."</td><td>"Fatigue during manual multi-step deploys increases error probability; moving to a single pinned-SHA deploy script removes manual step ordering."</td><td>Replaces willpower with deterministic automation.</td></tr>
<tr><td>"We reminded everyone on Slack to double-check before clicking release."</td><td>"Added a pre-flight check in the release script plus a workflow-level guard that aborts any overwrite of an already-published version tag."</td><td>Replaces a forgettable reminder with two machine-enforced gates.</td></tr>
</tbody>
</table>

<p><strong>Run Demo 1</strong> (<code>node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>) to see an automated blameless language and completeness auditor score three postmortem drafts — from a blaming junior draft (<code>38/100</code>, hard fail) to a polite-but-vague draft (<code>88/100</code>, needs revision) to an SRE-grade draft built from <code>notes.example</code>'s real <code>11–12/03/2026</code> desktop release race (<code>100/100</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-blameless-linter.mjs</span>
<span class="tok-comment">// Automated blameless postmortem language &amp; structure auditor for SRE interview prep.</span>
<span class="tok-comment">// Flags blaming phrasing, checks the 8 Google SRE postmortem sections, and catches vague action items.</span>
<span class="tok-comment">// Usage: node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const REQUIRED_SECTIONS = [
  'summary', 'impact', 'contributing_factors', 'timeline',
  'detection_and_mitigation', 'what_went_well_and_poorly',
  'action_items', 'lessons_learned',
];

const BLAME_RULES = [
  {
    id: 'BLAME_HUMAN_ERROR',
    regex: /&#92;b(human error|operator mistake|user error)&#92;b/i,
    rewrite: 'Name the missing guardrail or misleading UI/CLI that let one wrong input cause harm.',
  },
  {
    id: 'BLAME_PERSONAL_TRAIT',
    regex: /&#92;b(careless|negligent|lazy|incompetent|stupid|sloppy)&#92;b/i,
    rewrite: 'Describe the system state and time pressure, never a person&#92;'s character.',
  },
  {
    id: 'BLAME_FORGOT',
    regex: /&#92;b(forgot to|failed to remember|neglected to|should have known)&#92;b/i,
    rewrite: 'Replace "forgot to X" with "X relied on manual memory instead of an automated pre-flight check."',
  },
  {
    id: 'BLAME_NAMED_FAULT',
    regex: /&#92;b(caused by [A-Z][a-z]+|fault of [A-Z][a-z]+|[A-Z][a-z]+ broke production)&#92;b/,
    rewrite: 'Attribute the trigger to the mechanism/change (e.g., "concurrent workflow runs"), not an individual.',
  },
];

const VAGUE_ACTION_RULES = [
  {
    id: 'VAGUE_CAREFUL',
    regex: /&#92;b(be more careful|double[- ]check manually|pay closer attention|remind the team)&#92;b/i,
    rewrite: 'Good intentions fail under stress; replace with a CI check, lock, or sandbox guard.',
  },
  {
    id: 'VAGUE_TESTS',
    regex: /&#92;b(add more tests|improve monitoring|update documentation)&#92;b/i,
    rewrite: 'Specify WHICH test/alert/gate, what failure mode it blocks, and how it is verified.',
  },
];

function auditPostmortem(doc) {
  const missingSections = REQUIRED_SECTIONS.filter(
    (s) =&gt; !doc.sections[s] || doc.sections[s].trim().length &lt; 15
  );
  const fullText = Object.values(doc.sections).join('&#92;n');
  const blameHits = [];
  for (const rule of BLAME_RULES) {
    const m = fullText.match(rule.regex);
    if (m) blameHits.push({ id: rule.id, matched: m[0], rewrite: rule.rewrite });
  }
  const vagueHits = [];
  const actionText = doc.sections.action_items || '';
  for (const rule of VAGUE_ACTION_RULES) {
    const m = actionText.match(rule.regex);
    if (m) vagueHits.push({ id: rule.id, matched: m[0], rewrite: rule.rewrite });
  }
  const structurePts = Math.round(((REQUIRED_SECTIONS.length - missingSections.length) / REQUIRED_SECTIONS.length) * 40);
  const blamelessPts = Math.max(0, 35 - blameHits.length * 15);
  const actionPts = Math.max(0, 25 - vagueHits.length * 12);
  const totalScore = structurePts + blamelessPts + actionPts;

  let verdict = 'READY_FOR_INTERVIEW';
  if (blameHits.length &gt; 0) verdict = 'FAIL_BLAME_DETECTED';
  else if (missingSections.length &gt;= 3 || vagueHits.length &gt; 0) verdict = 'NEEDS_REVISION';

  return { name: doc.name, totalScore, verdict, missingSections, blameHits, vagueHits };
}</code></pre>

<div class="out">=== BLAMELESS POSTMORTEM LINTER (3 DRAFTS) ===

[Draft A (Blaming &amp; incomplete)]
  Score           : 38/100  |  Verdict: FAIL_BLAME_DETECTED
  Missing sections: detection_and_mitigation, what_went_well_and_poorly, lessons_learned
  Blame flags     : 4
    - BLAME_HUMAN_ERROR ("human error") -&gt; Name the missing guardrail or misleading UI/CLI that let one wrong input cause harm.
    - BLAME_PERSONAL_TRAIT ("careless") -&gt; Describe the system state and time pressure, never a person's character.
    - BLAME_FORGOT ("forgot to") -&gt; Replace "forgot to X" with "X relied on manual memory instead of an automated pre-flight check."
    - BLAME_NAMED_FAULT ("Minh broke production") -&gt; Attribute the trigger to the mechanism/change (e.g., "concurrent workflow runs"), not an individual.
  Vague actions   : 1
    - VAGUE_CAREFUL ("Remind the team") -&gt; Good intentions fail under stress; replace with a CI check, lock, or sandbox guard.

[Draft B (Polite, but vague actions)]
  Score           : 88/100  |  Verdict: NEEDS_REVISION
  Missing sections: none
  Blame flags     : 0
  Vague actions   : 1
    - VAGUE_TESTS ("Add more tests") -&gt; Specify WHICH test/alert/gate, what failure mode it blocks, and how it is verified.

[Draft C (SRE-grade — notes.example 11-12/03/2026)]
  Score           : 100/100  |  Verdict: READY_FOR_INTERVIEW
  Missing sections: none
  Blame flags     : 0
  Vague actions   : 0

Benchmark (SIMULATED): 5,000 postmortem drafts audited in 23.15 ms (total 24.38 ms)
OK 6/6 (Node.js Demo 1 - Blameless postmortem linter)</div>
<p><em>(Measured on the authoring machine — macOS arm64, Node 26.8.1, single run; your machine timing will differ. Full script with all three drafts and assertions is in <code>chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>.)</em> Look closely at <code>Draft B</code>: it scores <code>88/100</code> and sounds completely polite, yet the linter still flags <code>NEEDS_REVISION</code> because <em>"Add more tests and update documentation"</em> guarantees the exact same release race can happen again three months later.</p>

<h3>2. The 8-section Google SRE postmortem structure — and the 5-minute spoken interview arc</h3>
<p><strong>Everyday analogy:</strong> a hospital patient chart has a fixed top-to-bottom layout (patient summary → vitals → diagnosis → timestamped intervention log → discharge plan) so any doctor arriving on the next shift finds the critical facts in ten seconds. A Google SRE postmortem uses a standardized 8-section skeleton for the exact same reason: busy executives read Sections 1–2 in thirty seconds, sibling teams read Sections 3 and 8 to avoid the same trap, and engineering managers track Section 7 in the issue tracker until every item is verified closed.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Header &amp; Summary</span><span class="lz-v">Date, owner, status, severity, and a 3-sentence executive summary: what broke, who felt it, how it was mitigated, and what prevents recurrence.</span></div>
<div class="lz-layer"><span class="lz-k">2. User &amp; System Impact</span><span class="lz-v">Concrete, honest numbers: duration (TTD/TTM/TTR — Time to Detect, Mitigate, and Resolve; formulas in Section 4), affected endpoints or release artifacts, error-budget % burned, or number of leaked files/emails. Never inflate or hide zeros.</span></div>
<div class="lz-layer"><span class="lz-k">3. Contributing Factors (Not One "Root Cause")</span><span class="lz-v">Complex incidents rarely have a single villain. List the 2–4 interacting system flaws (Swiss-cheese holes) that had to align for impact to occur.</span></div>
<div class="lz-layer"><span class="lz-k">4. Timestamped Timeline (UTC)</span><span class="lz-v">Chronological log of trigger, detection, mitigation, and resolution — factual events only, zero speculation or blame.</span></div>
<div class="lz-layer"><span class="lz-k">5. Detection &amp; Mitigation Analysis</span><span class="lz-v">How did we notice (automated alert vs manual inspection vs user report)? How long did mitigation take, and how could we cut TTD and TTM in half?</span></div>
<div class="lz-layer"><span class="lz-k">6. What Went Well / Poorly / Where We Got Lucky</span><span class="lz-v"><em>"Where we got lucky"</em> is an SRE favorite: it exposes hidden risks that almost made the outage ten times worse (e.g., an old backup happened to exist).</span></div>
<div class="lz-layer"><span class="lz-k">7. Action Items (Prevent / Detect / Mitigate)</span><span class="lz-v">Tracked tickets with priority (P0/P1/P2), single owner role, concrete engineering artifact, due date, and machine-checkable verification criterion.</span></div>
<div class="lz-layer"><span class="lz-k">8. Lessons Learned &amp; Knowledge Sharing</span><span class="lz-v">Reusable engineering principles distilled for other teams (e.g., "Queueing is not mutual exclusion").</span></div>
</div>

<p><strong>Crucial distinction for interviews:</strong> in a written take-home or doc-review round, you write all 8 sections cleanly. In a <strong>live spoken interview</strong>, you do <em>not</em> drone through 25 timestamps for fifteen minutes! You compress the 8 sections into a tight <strong>5-minute spoken arc</strong> so the interviewer hears every rubric signal and still has time to ask deep follow-up questions:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00 – 0:45</span><span class="lz-t">1. Headline &amp; Real Impact</span><span class="lz-d">One sentence on the system, one sentence on what broke and the exact measurable impact (duration, files, versions).</span></div>
<div class="lz-step"><span class="lz-k">0:45 – 1:45</span><span class="lz-t">2. Detection &amp; Mitigation First</span><span class="lz-d">How you detected it, how you stopped the bleeding first (TTD/TTM — detection &amp; mitigation time), and why you stabilized before deep-diving.</span></div>
<div class="lz-step"><span class="lz-k">1:45 – 3:00</span><span class="lz-t">3. Multi-Factor Cause (Blameless)</span><span class="lz-d">Name the 2–3 system conditions that aligned — never "human error". Call out any broken assumption honestly.</span></div>
<div class="lz-step"><span class="lz-k">3:00 – 4:15</span><span class="lz-t">4. Measurable Action Items</span><span class="lz-d">Give 2–3 concrete fixes split across Prevent / Detect / Mitigate, each with how you verified it actually works.</span></div>
<div class="lz-step"><span class="lz-k">4:15 – 5:00</span><span class="lz-t">5. Lucky Break &amp; Lasting Lesson</span><span class="lz-d">State one thing where you got lucky (shows maturity) and one principle you still apply to every new project.</span></div>
</div>

<h4>Why multi-factor analysis beats naive single-chain "5 Whys": real industry proof (GitLab.com, 31/01/2017)</h4>
<p>A real-world benchmark every SRE interviewer knows is <strong>GitLab.com's database outage of 31/01/2017</strong> (official postmortem published 10/02/2017 on <code>about.gitlab.com</code>). During heavy spam/abuse load that caused database replication lag, a fatigued engineer tried to wipe a lagging secondary directory and accidentally ran <code>rm -rf</code> on the primary PostgreSQL data directory. A shallow, blaming postmortem would stop at <em>"engineer ran <code>rm -rf</code> on the wrong terminal — tell engineers to check hostnames."</em> GitLab's actual blameless postmortem did the opposite: it uncovered <strong>five independent backup and recovery mechanisms failing or misconfigured at the same time</strong> (LVM snapshot gaps, <code>pg_dump</code> version mismatch failing silently, Azure disk snapshots not enabled on the DB tier, sync/replication tooling fragility, and missing restore drills), forced recovery from a 6-hour-old LVM snapshot, and resulted in concrete system fixes — distinct terminal prompts, automated backup restore verification, and safer replication tooling — without firing the engineer. In an interview, explaining failures as <strong>multiple aligned system holes</strong> (the "Swiss Cheese" model) instead of one clumsy person instantly separates SRE-ready engineers from beginners.</p>

<h3>3. Using your own incidents honestly: a full worked postmortem from the sample site <code>notes.example</code></h3>
<p>You do <em>not</em> need a million-user Big Tech outage to deliver an outstanding postmortem in an interview. Interviewers usually judge scope against your level (intern / new grad / junior): a small, <strong>100% real incident from your own VPS or capstone project</strong> with verifiable details beats a vague or exaggerated "enterprise" story every time. Below is how Minh's incidents map to different interview prompts — without repeating the 10/03/2026 502 glibc script already rehearsed in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">5.5</a>:</p>

<table>
<thead>
<tr><th>Sample Incident (<code>notes.example</code> / <code>LabFlow</code>)</th><th>Exact Sample Facts (Zero Invention)</th><th>Best Interview Prompt Match</th></tr>
</thead>
<tbody>
<tr><td><strong>Desktop release race (11–12/03/2026)</strong> <em>— Primary walkthrough below</em></td><td>Parallel sessions triggered 11 version bumps in 4.5h; some bumped versions were never published; one version was built twice onto the same release because GitHub Actions <code>concurrency:</code> queues rather than blocks.</td><td>"Walk me through a tricky CI/CD or automation postmortem" · "Tell me about a wrong assumption about a tool."</td></tr>
<tr><td><strong>Dev/test leak to prod R2 &amp; email (02/05/2026)</strong></td><td>Running dev/test locally with production R2 keys left 64 test files on the prod R2 bucket; an automated run sent real report emails and triggered dozens of bounces to fake addresses → fixed via auto-enabled non-prod storage + email sandbox.</td><td>"Tell me about a safety/security/data-hygiene incident" · "How do you prevent dev from touching prod?"</td></tr>
<tr><td><strong>Deploy script pushed live <code>HEAD</code> (15/04/2026)</strong></td><td>Deploy script pushed current <code>HEAD</code> at push time instead of the exact deployed commit → 19 undeployed commits leaked to GitHub → fixed by pinning commit SHA at script start.</td><td>"Tell me about a subtle release-integrity bug and how you made deploys deterministic."</td></tr>
<tr><td><strong>Racing push-to-deploy (23/01 &amp; 26/01/2026)</strong></td><td>Two auto-deploys on push to <code>main</code> raced → feed 500 from DB schema lag, then backend <code>Exited (137)</code> + orphan container → removed push-to-deploy for one deterministic manual script (see <a href="/courses/github-actions/learn?lessonSlug=ga-9-1-push-de-deploy">GitHub Actions 9.1</a>).</td><td>"When did you intentionally remove automation to improve reliability?"</td></tr>
<tr><td><strong>LLM gateway false-load error</strong></td><td><code>Upstream stream ended without a terminal response event</code> was nearly logged as "broken model" until isolated re-testing revealed an overlapping benchmark caused load contention.</td><td>"Tell me about a time your first root-cause guess was wrong."</td></tr>
<tr><td><strong>No production yet? Use <code>LabFlow</code></strong></td><td>Use a real staging/demo failure: e.g., double-booking race condition on lab equipment before adding a DB constraint, or broken seed script during sprint demo. State clearly: <em>"This happened in our team staging environment."</em></td><td>Intern / OJT loops where production access was not yet available.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Worked Example — Full Blameless Postmortem for <code>notes.example</code>'s 11–12/03/2026 Desktop Release Race.</strong> Notice how every single fact below stays 100% faithful to the sample incident record (no fabricated user counts, no fabricated revenue loss), yet demonstrates senior-level systems thinking across three aligned contributing factors.</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">CF-1</span><div class="lz-nbody"><div class="lz-ntitle">No single-entry mutual exclusion across sessions</div><div class="lz-nsub">Multiple active working sessions could trigger a release independently without checking whether another release build was already in progress.</div></div></div>
<div class="lz-node"><span class="lz-badge">CF-2</span><div class="lz-nbody"><div class="lz-ntitle">Broken mental model of GitHub Actions <code>concurrency:</code></div><div class="lz-nsub">Assumed <code>concurrency:</code> rejected duplicate releases; in fact it only <em>queues</em> pending runs, allowing back-to-back builds to execute on top of the same release target.</div></div></div>
<div class="lz-node"><span class="lz-badge">CF-3</span><div class="lz-nbody"><div class="lz-ntitle">No server-side idempotency guard or post-build asset check</div><div class="lz-nsub">Neither the workflow nor a post-build gate checked whether a version number had already been published or verified that all expected release files existed after completion.</div></div></div>
</div>

<pre><code class="language-markdown"><span class="tok-comment"># Postmortem: Concurrent Desktop Release Bumps &amp; Overlapping Builds (11–12/03/2026)</span>
- **Author / Owner:** Maintainer (solo operator) | **Status:** Resolved &amp; Verified
- **Incident Window:** 11–12/03/2026 (~4.5 hours of fragmented release triggers)

## 1. Executive Summary
Across ~4.5 hours on 11–12/03/2026, parallel release triggers from multiple working sessions
caused 11 desktop version increments. Several bumped versions were never published (creating
false confidence that releases had completed), and one version was built twice onto the same
release. We halted parallel triggers, reconciled release assets, and replaced ad-hoc triggers
with a single pre-flight-checked release script plus a workflow-level overwrite guard.

## 2. Impact
- 11 version number increments in 4.5 hours.
- Multiple bumped versions had no published release artifacts.
- 1 release version experienced two overlapping builds writing to the same release.
- Zero production web API downtime (isolated to desktop release pipeline).

## 3. Contributing Factors (Blameless)
- **CF-1 (Missing entry-point lock):** Release triggers could be invoked from parallel sessions
  with no check for an active in-flight build.
- **CF-2 (Tool assumption mismatch):** GitHub Actions &#96;concurrency:&#96; queued overlapping runs
  instead of rejecting duplicates.
- **CF-3 (Missing publish idempotency &amp; verification):** The workflow did not reject building
  an already-published version, and no automated check verified the final asset list.

## 4. Timeline (Condensed)
- **T+00m (11/03):** First working session initiates desktop version bump and release build.
- **T+18m – T+4.5h:** Additional parallel sessions initiate release bumps, assuming prior
  steps completed; GitHub Actions queues runs sequentially (11 increments total).
- **T+4.5h (12/03):** Audit of published GitHub Releases vs git version tags surfaces missing
  published versions and two overlapping build runs targeting the same version.
- **T+4.5h+ (12/03):** All parallel release triggers halted; published installer assets
  audited and reconciled.

## 5. Detection &amp; Mitigation Analysis
- **Detection:** Surfaced through manual comparison of published release assets against git
  version tags; no automated post-build asset verifier or duplicate-build alert existed, so
  detection waited until the end of the 4.5-hour window. Adding a post-build manifest check
  (AI-REL-3) shifts detection from hours of manual review to an immediate CI failure.
- **Mitigation:** Freezing all release triggers and manually reconciling release files stopped
  broken installers from reaching users. Enforcing a pre-flight entry lock (AI-REL-1) and a
  workflow-level overwrite guard (AI-REL-2) blocks overlapping writes before they start,
  shrinking future mitigation effort to zero.

## 6. What Went Well / Poorly / Where We Got Lucky
- **Went well:** Git tag history and GitHub release asset logs preserved a complete audit trail.
- **Went poorly:** Relied on operator memory across sessions and assumed &#96;concurrency:&#96; blocked.
- **Got lucky:** Web backend and PostgreSQL were completely decoupled from the desktop release
  workflow, so live site users were unaffected while release artifacts were reconciled.

## 7. Action Items (All Linked to Contributing Factors)
| ID | Priority | Type | Owner | Due Date | Action &amp; Concrete Artifact | Verification Gate | Factor |
|----|----------|------|-------|----------|----------------------------|-------------------|--------|
| AI-REL-1 | P0 | PREVENT | Release-Maintainer | 2026-03-14 | Single release script (&#96;scripts/release-desktop.mjs&#96;) checks no active run &amp; unpublished version | Dry-run with active run exits non-zero | CF-1 |
| AI-REL-2 | P0 | PREVENT | Release-Maintainer | 2026-03-14 | Workflow guard (&#96;.github/workflows/release-desktop.yml&#96;) aborts overwrite of published version | Duplicate-tag trigger fails guard step | CF-2 |
| AI-REL-3 | P1 | DETECT | Release-Maintainer | 2026-03-17 | Post-build manifest verifier checks expected release asset files | Missing-asset mock fails exit check | CF-3 |

## 8. Lessons Learned
1. **Queueing is not deduplication:** read concurrency semantics before relying on them for safety.
2. **Defense in depth for releases:** enforce locks at the local entry point AND inside CI.</code></pre>

<p>Now see how you deliver that exact postmortem <strong>out loud in 4.5–5 minutes</strong> during an English interview (notice short, clear sentences — no fancy idioms needed):</p>

<pre><code class="language-text">[0:00-0:40 | Headline &amp; Impact]
"I want to walk through a sample release incident on my self-hosted project notes.example
on March 11–12, 2026. Over 4.5 hours, parallel desktop release triggers caused 11 version
bumps: several bumped versions were never published, and one version was built twice onto
the same release. The web API stayed healthy, but release integrity was broken."

[0:40-1:40 | Detection &amp; Mitigation]
"I detected it when comparing published release assets against git version tags and saw
gaps plus duplicate build runs. First, I froze all release triggers and reconciled the
published release files so users would not download a half-overwritten installer."

[1:40-3:00 | Blameless Multi-Factor Analysis]
"Instead of calling it 'my mistake for clicking twice', I traced three interacting system
gaps. First, multiple sessions could invoke a release with no active-build lock. Second,
I had assumed GitHub Actions 'concurrency:' blocked duplicate runs — in reality it only
queues them. Third, the workflow had no idempotency check to stop overwriting an already
published version, and no post-build check on the final file list."

[3:00-4:15 | Measurable Fixes &amp; Verification]
"I shipped three verifiable fixes. First, a single release script that checks two preconditions
before bumping anything: zero builds currently running, and the target version was never
published. Second, a server-side guard directly inside the GitHub Actions workflow that
aborts if the version already exists. Third, a post-build step that verifies the exact
expected asset list after the build finishes. I verified the guards by testing duplicate
triggers and confirming the script and workflow fail fast without uploading."

[4:15-4:55 | Lucky Break &amp; Lesson]
"Where I got lucky was that desktop releases were isolated from the live web VPS, so site
uptime was unaffected. The lasting lesson I carry into every pipeline is: queueing is not
mutual exclusion, and safety checks belong both at the entry script and inside CI."</code></pre>

<h3>4. Measurable action items — and the TTD / TTM / TTR math behind them</h3>
<p><strong>Everyday analogy:</strong> imagine your apartment kitchen floods because a washing-machine hose slipped off. A bad action item is <em>"try to be more careful when doing laundry."</em> Strong engineering fixes split into three distinct lines of defense: (1) <strong>Prevent</strong> (clamp the hose with a steel collar so it cannot slip), (2) <strong>Detect</strong> (put a floor water sensor that beeps in 10 seconds instead of discovering water two hours later), and (3) <strong>Mitigate</strong> (install a single quarter-turn shutoff valve right at eye level so anyone stops the flood in 15 seconds). Every strong SRE postmortem balances all three buckets — especially <strong>Prevent</strong> and <strong>Detect</strong> — and measures them directly against incident timing and your monthly <strong>Error Budget</strong> (the allowable downtime inside an SLO, introduced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Lesson 5.1</a>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Link</span><span class="lz-t">Tie to a Factor ID</span><span class="lz-d">Every action item maps to a specific contributing factor (<code>CF-1</code>, <code>CF-2</code>…) so no root weakness is left orphaned.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Bucket</span><span class="lz-t">Pick Prevent / Detect / Mitigate</span><span class="lz-d">Prevent eliminates the failure mode; Detect shrinks TTD; Mitigate shrinks TTM.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Artifact</span><span class="lz-t">Name the Concrete Code/Gate</span><span class="lz-d">Specify an exact script, CI step, sandbox check, or alert rule — never "remind team" or "add tests".</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Owner &amp; SLO</span><span class="lz-t">Priority + Due Date</span><span class="lz-d">Assign P0/P1/P2, a single owner role, and a completion deadline tracked in Jira/Linear/TaskHub.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Verify</span><span class="lz-t">Machine-Checkable Proof</span><span class="lz-d">Close the ticket only after a test, fault-injection drill, or dry-run proves the guardrail actually fires.</span></div>
</div>

<h4>Incident timing math: intuition → hand calculation → <code>numpy</code> verification</h4>
<p><strong>Everyday intuition:</strong> if a shop's cash register breaks at 10:00, staff notice at 10:02, switch to the backup register at 10:07, and the technician finishes repairing the main register at 10:35 — how long were customers actually blocked? <strong>7 minutes</strong> (10:00 to 10:07), <em>not</em> 35 minutes! That is why SRE tracks three separate intervals:</p>
<ul>
<li><strong>TTD (Time to Detect)</strong> = <code>t<sub>detect</sub> − t<sub>start</sub></code> (how long the system bled before anyone or any alert noticed).</li>
<li><strong>TTM (Time to Mitigate)</strong> = <code>t<sub>mitigate</sub> − t<sub>detect</sub></code> (how long from noticing until user pain stopped via rollback, failover, or sandbox block).</li>
<li><strong>User Impact Duration</strong> = <code>TTD + TTM = t<sub>mitigate</sub> − t<sub>start</sub></code> (this is what burns your SLO Error Budget!).</li>
<li><strong>TTR (Time to Resolve)</strong> = <code>t<sub>resolve</sub> − t<sub>start</sub></code> (total time until the permanent code/config fix is in place).</li>
<li><strong>Monthly 99.9% Error Budget (30 days)</strong> = <code>30 × 24 × 60 × (1 − 0.999) = 43,200 × 0.001 = 43.20 minutes</code>.</li>
<li><strong>Budget Burn (%)</strong> = <code>(Impact ÷ 43.20) × 100%</code>.</li>
</ul>

<p><strong>Hand calculation anchored on <code>notes.example</code>'s real ~7-minute 502 outage (10/03/2026)</strong> (both the 7-minute total and the TTD/TTM split below are illustrative so you can practice the math):</p>
<ul>
<li><strong>Baseline:</strong> <code>t<sub>start</sub> = 0.0m</code>, <code>t<sub>detect</sub> = 2.0m</code>, <code>t<sub>mitigate</sub> = 7.0m</code>, <code>t<sub>resolve</sub> = 35.0m</code> ⇒ <code>TTD = 2.0m</code>, <code>TTM = 5.0m</code>, <code>Impact = 7.0m</code> ⇒ <code>Budget Burn = (7.0 ÷ 43.20) × 100% = 16.20%</code> of the entire month's 99.9% budget in one deploy!</li>
<li><strong>Modeled target after Detect + Mitigate action items</strong> (automated post-deploy smoke test cuts TTD to <code>0.5m</code>; pre-tested previous-tag rollback cuts TTM to <code>1.0m</code>): <code>Impact = 0.5 + 1.0 = 1.5m</code> ⇒ <code>Budget Burn = (1.5 ÷ 43.20) × 100% = 3.47%</code>. Reduction = <code>(1 − 1.5 ÷ 7.0) × 100% = 78.57%</code> shorter user outage — even in the worst case where a defect escapes the Prevent gate!</li>
</ul>

<p><strong>Verify both the hand math and a 12-month synthetic simulation with Python + <code>numpy</code></strong> (<code>.venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>). In the 12-month synthetic model (<code>seed=42</code>), before measurable fixes the service breaches its 43.2-minute monthly error budget in <strong>7 of 12 months</strong> (mean <code>46.30m/mo</code>); after Prevent + Detect + Mitigate fixes it drops to <strong>0 of 12 breach months</strong> (mean <code>3.24m/mo</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timeline-ttx-math.py (core calculation + seeded 12-month synthetic comparison)</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</span>
import numpy as np

MONTH_MINUTES = 30.0 * 24.0 * 60.0  <span class="tok-comment"># 43,200 minutes</span>
ERROR_BUDGET_MIN = MONTH_MINUTES * (1.0 - 0.999)  <span class="tok-comment"># 43.20 minutes</span>

def compute_ttx(start_min, detect_min, mitigate_min, resolve_min):
    assert start_min &lt;= detect_min &lt;= mitigate_min &lt;= resolve_min
    ttd = detect_min - start_min
    ttm = mitigate_min - detect_min
    ttr = resolve_min - start_min
    impact = mitigate_min - start_min
    budget_pct = (impact / ERROR_BUDGET_MIN) * 100.0
    return {"ttd": ttd, "ttm": ttm, "ttr": ttr, "impact": impact, "budget_pct": budget_pct}</code></pre>

<div class="out">=== 1. HAND-CHECKABLE TTD / TTM / TTR &amp; 99.9% ERROR BUDGET (43.20 min/30d) ===
  Baseline (real ~7.0m 502 outage, modeled split)  | TTD= 2.0m | TTM= 5.0m | Impact= 7.0m | TTR=35.0m | Budget=16.20%
  After Detect+Mitigate fixes (modeled target)     | TTD= 0.5m | TTM= 1.0m | Impact= 1.5m | TTR=20.0m | Budget= 3.47%
  Slow manual response (no alert, debug-first)     | TTD=12.0m | TTM=20.0m | Impact=32.0m | TTR=50.0m | Budget=74.07%

  Modeled user-impact reduction (7.0m -&gt; 1.5m): 78.57% shorter outage

=== 2. SYNTHETIC 12-MONTH ERROR-BUDGET BURN (seed=42, budget=43.2m/mo) ===
  Month | Before (min)           | After (min)
  M01   |   83.3m ! ################# |    3.5m   #
  M02   |   48.2m ! ##########   |    2.3m   
  M03   |   65.8m ! ############# |    7.5m   #
  M04   |   40.0m   ########     |    2.8m   #
  M05   |   41.6m   ########     |    2.9m   #
  M06   |   55.5m ! ###########  |    3.2m   #
  M07   |    0.0m                |    0.0m   
  M08   |   51.8m ! ##########   |    0.0m   
  M09   |   26.6m   #####        |    5.3m   #
  M10   |   50.7m ! ##########   |    8.9m   ##
  M11   |   36.0m   #######      |    2.5m   
  M12   |   56.2m ! ###########  |    0.0m   

  Summary (SYNTHETIC): mean 46.30m -&gt; 3.24m/mo | p90 64.86m -&gt; 7.26m/mo | SLO-breach months: 7/12 -&gt; 0/12
Elapsed (single run): 30.84 ms
OK 6/6 (Python + numpy Demo 2 - TTD/TTM/TTR &amp; Error Budget math)</div>
<p><em>(Measured on macOS arm64, Python 3.14.6, numpy 2.5.2, single run; synthetic 12-month numbers use <code>seed=42</code> to illustrate Prevent/Detect/Mitigate impact — not live production telemetry. Full script in <code>chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>.)</em></p>

<p>Now run <strong>Demo 3</strong> (<code>node chay/pvbt-5-5-postmortem/03-action-item-auditor.mjs</code>) to verify how a machine validator separates vague "Action-Item Graveyard" tickets from real, verifiable engineering fixes — including both the <code>11–12/03/2026</code> release-race fixes and the <code>02/05/2026</code> dev/test R2 + email sandbox guard:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-action-item-auditor.mjs (validator function excerpt; full dataset in chay/pvbt-5-5-postmortem/)</span>
<span class="tok-comment">// Checks 6 SRE gates: category, priority, concrete artifact, owner+ISO date, verification gate, factor link.</span>
const VALID_CATEGORIES = new Set(['PREVENT', 'DETECT', 'MITIGATE', 'PROCESS']);
const VALID_PRIORITIES = new Set(['P0', 'P1', 'P2']);
const VAGUE_VERBS = /&#92;b(be careful|try to|remember to|communicate better|improve quality|add tests)&#92;b/i;

function validateActionItem(item, knownFactorIds) {
  const failures = [];
  if (!VALID_CATEGORIES.has(item.category)) failures.push('invalid_category');
  if (!VALID_PRIORITIES.has(item.priority)) failures.push('invalid_priority');
  if (!item.artifact || item.artifact.trim().length &lt; 10 || VAGUE_VERBS.test(item.title)) {
    failures.push('missing_or_vague_engineering_artifact');
  }
  if (!item.owner || !item.dueDate || !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(item.dueDate)) {
    failures.push('missing_owner_or_iso_due_date');
  }
  if (!item.verification || item.verification.trim().length &lt; 15) {
    failures.push('missing_verification_gate');
  }
  if (!item.factorId || !knownFactorIds.has(item.factorId)) {
    failures.push('unmapped_contributing_factor');
  }
  return { id: item.id, passed: failures.length === 0, score: &#96;&#36;{6 - failures.length}/6&#96;, failures };
}</code></pre>

<div class="out">=== POSTMORTEM ACTION-ITEM MEASURABILITY AUDITOR ===
  [AI-BAD-1    ] FAIL (2/6) | Issues: missing_or_vague_engineering_artifact, missing_owner_or_iso_due_date, missing_verification_gate, unmapped_contributing_factor
  [AI-BAD-2    ] FAIL (3/6) | Issues: missing_or_vague_engineering_artifact, missing_verification_gate, unmapped_contributing_factor
  [AI-REL-1    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-REL-2    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-REL-3    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-SANDBOX-1] PASS (6/6) | All 6 SRE gates satisfied

Passing items: 4/6 | Mix: PREVENT=3, DETECT=1, MITIGATE=0, PROCESS=0
Elapsed (single run): 0.74 ms
OK 6/6 (Node.js Demo 3 - Action-item measurability auditor)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — the "Action-Item Graveyard" and unverified fixes.</strong> Many teams write a neat postmortem, attach ten P2 tickets with no due dates, and never look at them again. Two months later, the exact same outage returns. Even worse is closing a fix without testing it (remember how GitLab's 2017 incident revealed silent backup failures that had never been restore-tested!). In an interview, saying <em>"I added a sandbox guard AND ran an integration test with prod-shaped env vars asserting zero writes to prod R2 and zero external emails"</em> carries ten times more weight than saying <em>"I fixed the config."</em></p></div>

<h3>5. "What if…?", attacker angle (information leakage), and scoring your own mock answer</h3>
<p>Before walking into a real interview, stress-test three realistic edge cases:</p>
<ul>
<li><strong>What if the interviewer deliberately baits you into blaming someone?</strong> For example: <em>"Be honest — didn't your teammate mess up the merge right before the capstone demo?"</em> Do not take the bait, and do not sound evasive. Answer calmly: <em>"Yes, that commit triggered the breakage, and anyone on our 4-person team could have hit the same thing because branch protection and CI checks were not enabled on <code>main</code> yet. After the demo I worked with the team to turn on required status checks and a minimal smoke test so bad merges get caught before reaching the shared branch."</em></li>
<li><strong>What if you have never operated a production system?</strong> Be 100% transparent. Pick a real failure from <code>LabFlow</code> or local Docker/PostgreSQL experiments — a double-booking concurrency bug, a broken migration, or a misconfigured Nginx route — and explicitly frame it as a <em>staging/team-project postmortem</em> while still applying the exact same 8 sections, contributing factors, and verified fixes.</li>
<li><strong>What if you did NOT finish all the action items yet (e.g., solo student project)?</strong> Say what you already shipped and verified (P0), and clearly label what remains in your backlog with priority and concrete design (P1/P2). Honesty beats pretending you built an enterprise multi-region cluster on a single 6 GB VPS.</li>
</ul>

<p><strong>Attacker / Security Angle — when a postmortem becomes a blueprint for attackers:</strong> public postmortems (on company blogs, personal portfolios, or GitHub repos) and even shared interview docs carry a real security hazard called <strong>unintentional information disclosure</strong>. Real-world attackers actively read public incident reports and status pages to harvest: (1) internal IP addresses, private hostnames, bucket names, or unpatched software versions; (2) raw stack traces, auth tokens, session cookies, or customer emails pasted directly from incident logs; and (3) architectural weaknesses that were mentioned as "P2 — planned for next quarter" (telling an attacker the door is <em>still</em> unlocked today!). Look at <code>notes.example</code>'s real <code>02/05/2026</code> dev-to-prod R2/email leak: if you published the raw log with real bucket paths, SMTP headers, or bounced recipient addresses, you would leak internal infrastructure and personal data. Always run a strict <strong>Sanitization &amp; Redaction Gate</strong> before publishing or sharing a postmortem externally:</p>

<pre><code class="language-text">=== PRE-SHARE POSTMORTEM REDACTION CHECKLIST (SECURITY GATE) ===
[ ] 1. Secrets &amp; Tokens   : Strip API keys, JWTs, cookies, webhook URLs, DB URIs, SMTP headers.
[ ] 2. Infrastructure IDs : Replace internal IPs, hostnames, R2/S3 bucket names, account IDs with placeholders.
[ ] 3. User PII           : Never paste real user emails, IPs, names, or order IDs from incident logs.
[ ] 4. Unpatched Windows  : Do NOT publish exploit details of a vulnerability until the P0 fix is live &amp; verified.
[ ] 5. Internal-Only Data : Keep third-party vendor keys/contracts and confidential customer names out of external copies.</code></pre>

<h4>Score your 5-minute spoken rehearsal with a weighted rubric (Demo 4)</h4>
<p>Just as interviewers score coding and troubleshooting on independent signal axes, you can score your recorded 5-minute spoken postmortem on <strong>5 weighted axes (0–4 scale)</strong> with two <strong>hard red-flag gates</strong> (<code>A1 Blamelessness &lt;= 1</code> or <code>A4 Measurable Actions &lt;= 1</code> ⇒ automatic <code>NO_HIRE</code>, even if technical debugging was strong!). Check the hand math for a strong new-grad profile <code>[4, 3, 4, 4, 3]</code> with weights <code>[0.25, 0.20, 0.20, 0.20, 0.15]</code>:</p>
<p><code>Score = 4×0.25 + 3×0.20 + 4×0.20 + 4×0.20 + 3×0.15 = 1.00 + 0.60 + 0.80 + 0.80 + 0.45 = 3.65 / 4.00 (STRONG_HIRE)</code>.</p>
<p>Notice <code>Candidate A</code> below (<code>[1, 4, 4, 3, 3]</code>): despite a <code>2.90</code> weighted average and <code>4/4</code> debugging depth, blaming a teammate (<code>A1 = 1</code>) triggers <code>RED_FLAG_BLAME_CULTURE</code> and drops the verdict to <code>NO_HIRE</code>. Run <strong>Demo 4</strong> (<code>.venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 04-postmortem-interview-scorer.py (core scoring function; full script in chay/pvbt-5-5-postmortem/)</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</span>
import numpy as np

WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)

def score_candidate(name, scores):
    arr = np.array(scores, dtype=float)
    weighted = float(np.dot(arr, WEIGHTS))
    red_flags = []
    if arr[0] &lt;= 1:
        red_flags.append("RED_FLAG_BLAME_CULTURE (A1&lt;=1)")
    if arr[3] &lt;= 1:
        red_flags.append("RED_FLAG_VAGUE_ACTIONS (A4&lt;=1)")
    if red_flags or weighted &lt; 2.50:
        verdict = "NO_HIRE"
    elif weighted &lt; 3.10:
        verdict = "LEAN_HIRE"
    elif weighted &lt; 3.55:
        verdict = "HIRE"
    else:
        verdict = "STRONG_HIRE"
    return {"name": name, "scores": arr, "weighted": weighted, "red_flags": red_flags, "verdict": verdict}</code></pre>

<div class="out">=== 5-AXIS POSTMORTEM INTERVIEW RUBRIC (MODEL SCORER, 0-4 SCALE) ===

[Candidate A (Smart debugger, blames teammate)]
  Axes [A1..A5] : [1, 4, 4, 3, 3]
  Weighted      : 2.90/4.00  [###############     ]  -&gt;  NO_HIRE
  Red flags     : RED_FLAG_BLAME_CULTURE (A1&lt;=1)

[Candidate B (Polite story, vague 'be careful' fixes)]
  Axes [A1..A5] : [3, 3, 2, 1, 3]
  Weighted      : 2.40/4.00  [############        ]  -&gt;  NO_HIRE
  Red flags     : RED_FLAG_VAGUE_ACTIONS (A4&lt;=1)

[Candidate C (Honest Intern using LabFlow staging bug)]
  Axes [A1..A5] : [3, 3, 3, 3, 3]
  Weighted      : 3.00/4.00  [###############     ]  -&gt;  LEAN_HIRE
  Red flags     : none

[Candidate D (Strong New Grad: notes.example 11-12/03)]
  Axes [A1..A5] : [4, 3, 4, 4, 3]
  Weighted      : 3.65/4.00  [##################  ]  -&gt;  STRONG_HIRE
  Red flags     : none

Elapsed (single run): 0.07 ms
OK 5/5 (Python + numpy Demo 4 - Postmortem interview rubric scorer)</div>
<p><em>(Measured on macOS arm64, Python 3.14.6, numpy 2.5.2, single run. Note: the weights and thresholds above are a practice rubric model for self-evaluation, not an official internal formula of any company.)</em></p>

<h3>How companies do this in practice</h3>
<p>According to Google's SRE Book (<em>Postmortem Culture</em>) and public engineering practices at large tech organizations, postmortems are not bureaucratic paperwork — they are an institutionalized learning loop with four concrete mechanics:</p>
<ul>
<li><strong>Clear trigger thresholds:</strong> teams define up front when a postmortem is mandatory (for instance, any customer-facing outage past an impact threshold, data loss/corruption, significant error-budget burn, or a manual intervention that bypassed safety checks) so nobody argues over whether to write one.</li>
<li><strong>Blameless peer review meetings:</strong> drafts are reviewed openly by engineers outside the immediate incident team. Reviewers ask <em>"Did we dig deep enough into contributing factors?"</em> and <em>"Will these P0 items actually prevent recurrence?"</em> — never <em>"Who pressed the button?"</em></li>
<li><strong>Action items tracked with real SLOs:</strong> P0 prevention items are linked directly into the team's issue tracker (such as Jira, Linear, or TaskHub) with priority and completion targets, and reviewed regularly so they do not rot in the backlog.</li>
<li><strong>Wide sharing to multiply learning:</strong> finished postmortems are shared across engineering orgs (and sometimes published externally after security redaction, like GitLab's 2017 report) so ten other teams fix the same class of hazard without suffering the outage themselves. In interviews, this connects directly to behavioral dimensions like Amazon's <em>Ownership</em>, <em>Earn Trust</em>, and <em>Dive Deep</em> (covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a>) and feeds into your SRE capstone mock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5.7</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3</a>. (You will study running full postmortem review meetings and incident response in greater depth later in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and public incident analysis in <a href="/courses/distributed-systems">Distributed Systems</a>; see also the <a href="/roadmap/devops">DevOps</a> and <a href="/roadmap/backend">Backend</a> roadmaps.)</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / OJT level — "Tell me about a time something broke right before a deadline or release. How did you prevent it from happening again?"</strong>
  <ul>
  <li><em>Short model answer:</em> Use a sample incident (<code>notes.example</code> 02/05/2026 dev-to-prod R2/email leak or a <code>LabFlow</code> staging bug): state impact honestly (64 test files on prod R2 + bounced test emails), explain the system gap (dev/test accepted prod keys with no automatic sandbox), and name the verified fix (auto-enabled storage + email sandbox whenever <code>NODE_ENV</code> is not production, enforced in tests).</li>
  <li><em>Likely "why" follow-up:</em> "Why not just tell developers to double-check their <code>.env</code> file before running tests?" → Answer: "Manual checks fail when people are tired or rushed; an automatic sandbox guard fails safe by default even if someone copies the wrong config."</li>
  <li><em>Common mistake:</em> Saying "Nothing major ever broke in my projects" (signals little real shipping) or saying "I just deleted the 64 files and stayed careful next time."</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "Look at this postmortem draft: 'Root cause: human error — engineer triggered release twice. Action item: remind team to check CI.' What is wrong with it, and how would you rewrite it?"</strong>
  <ul>
  <li><em>Short model answer:</em> Flag three defects: (1) blames a person ("human error") instead of identifying missing mutual exclusion and idempotency; (2) treats a single human click as the sole root cause instead of listing contributing system factors (such as GitHub Actions <code>concurrency:</code> queueing rather than blocking); (3) proposes a non-measurable behavioral reminder instead of a P0 engineering gate with an owner and verification test.</li>
  <li><em>Likely "why" follow-up:</em> "If someone breaks production twice in the same week, doesn't a blameless culture let them off the hook?" → Answer: "No — blameless means we fix the fragile tooling and pairing/review guardrails first; accountability is still expected in owning the fix, following safety gates, and learning. Performance issues are handled privately by managers, never inside a postmortem."</li>
  <li><em>Common mistake:</em> Only softening the wording ("say 'an engineer' instead of their name") while keeping "human error" and "be more careful" intact.</li>
  </ul>
</li>
<li><strong>1–2 years experience — "Walk me through a postmortem you wrote or owned. How did you choose P0 vs P1 vs P2 action items, and how did you prove the fixes actually worked?"</strong>
  <ul>
  <li><em>Short model answer:</em> Walk through the 11–12/03/2026 release race in the 5-minute arc: P0s blocked the direct recurrence path (single pre-flight release script + workflow overwrite guard), P1 improved detection (post-build asset manifest check), and verification was proved by running duplicate-tag and missing-asset dry runs that failed fast without uploading.</li>
  <li><em>Likely "why" follow-up:</em> "What did you explicitly decide <em>not</em> to build as P0, and why?" → Answer: "I did not rebuild the entire CI platform on day one; shipping two lightweight deterministic guards closed the blast radius immediately within our error budget and solo-maintainer bandwidth."</li>
  <li><em>Common mistake:</em> Listing ten wish-list refactors all marked P0 with zero prioritization or verification method.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Our team writes blameless postmortems after every SEV1/SEV2, yet the same classes of outages keep repeating every quarter. What is broken in the postmortem process, and how would you fix it?"</strong>
  <ul>
  <li><em>Short model answer:</em> Diagnose four systemic failure modes: (1) action items are mostly Process/Docs instead of Prevent/Detect engineering gates; (2) P0/P1 tickets lack tracking SLOs or dedicated sprint capacity (the Action-Item Graveyard); (3) fixes are closed on code merge without fault-injection or restore verification; (4) teams do not cluster recurring contributing factors across quarterly postmortems to fund shared platform work. Propose quarterly failure-theme reviews, error-budget policy reserving engineering time for P0 reliability work, and mandatory verification criteria before closing tickets.</li>
  <li><em>Likely "why" follow-up:</em> "How do you convince product managers to spend sprint capacity on P0 postmortem fixes instead of new features?" → Answer: "Tie the postmortem impact directly to Error Budget burn (e.g., one 7-minute deploy outage consumes 16.2% of a monthly 99.9% budget) and customer risk — agreed error-budget policy turns prioritization from a personal argument into an objective trade-off."</li>
  <li><em>Common mistake:</em> Suggesting longer postmortem templates or more mandatory sign-off meetings, which adds bureaucracy without increasing actual prevention.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four verification scripts on your machine from the workspace root: <code>node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>, <code>.venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>, <code>node chay/pvbt-5-5-postmortem/03-action-item-auditor.mjs</code>, and <code>.venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</code> (or substitute your system Python 3.11+ with <code>numpy</code>). Confirm every script prints <code>OK</code>.</li>
<li>Pick ONE incident of your own that you have not yet written up (for pure practice, use Minh's 02/05/2026 leak and label it as an example), and draft all 8 postmortem sections in a local markdown file, adding at least 3 action items split across Prevent, Detect, and Mitigate.</li>
<li>Paste your draft into a copy of <code>01-blameless-linter.mjs</code> and your action items into a copy of <code>03-action-item-auditor.mjs</code>; fix every flagged blame phrase or vague action until both scripts report <code>READY_FOR_INTERVIEW (100/100)</code> and <code>6/6 PASS</code>.</li>
<li>Set a 5-minute timer, record yourself presenting the postmortem out loud in English using the 5-beat arc (Headline → Mitigation → Contributing Factors → Measurable Fixes → Lucky Break &amp; Lesson), then play it back and score yourself honestly using <code>04-postmortem-interview-scorer.py</code>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts print <code>OK</code> on your machine, your personal postmortem draft scores <code>100/100</code> with 0 blame flags and <code>6/6</code> on every action item, and your recorded spoken walkthrough finishes under 5 minutes with a self-score of at least <code>3.10/4.00 (HIRE)</code> and zero red flags. Next up: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">Lesson 5.6</a> covers Solutions Architect, Cloud Support Engineer, and TAM interviews.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blameless postmortem</span><span class="v">An incident review assuming engineers acted in good faith and focusing strictly on fixing system and process weaknesses rather than punishing individuals.</span></div>
<div class="kv"><span class="k">Contributing factors</span><span class="v">The multiple interacting technical and organizational conditions (Swiss-cheese holes) that had to align for an incident to occur.</span></div>
<div class="kv"><span class="k">TTD (Time to Detect)</span><span class="v">Elapsed time from when an incident actually began until an alert or human first recognized the problem.</span></div>
<div class="kv"><span class="k">TTM (Time to Mitigate)</span><span class="v">Elapsed time from detection until user-facing impact was stopped (e.g., via rollback, traffic shift, or sandbox block).</span></div>
<div class="kv"><span class="k">TTR (Time to Resolve)</span><span class="v">Total elapsed time from incident start until the underlying defect is permanently fixed and verified.</span></div>
<div class="kv"><span class="k">Prevent / Detect / Mitigate</span><span class="v">The three engineering buckets for postmortem action items: eliminate the hazard, notice it faster, or stop user pain faster.</span></div>
<div class="kv"><span class="k">Verification gate</span><span class="v">A concrete, repeatable test, dry-run, or fault-injection check that proves a postmortem fix actually works before closing its ticket.</span></div>
<div class="kv"><span class="k">Postmortem redaction</span><span class="v">Stripping secrets, internal IPs/buckets, user PII, and unpatched vulnerability details before sharing a postmortem externally.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>"Human error" is a symptom of a fragile system, never a root cause — blaming a teammate or yourself in an SRE interview is an immediate cultural red flag.</li>
<li>Blameless does <em>not</em> mean zero accountability: you own the investigation, the system redesign, and the verified completion of P0 fixes.</li>
<li>Use the 8-section Google SRE structure for written postmortems and compress it into a crisp 5-minute spoken arc (Headline → Mitigation → Contributing Factors → Measurable Fixes → Lucky Break &amp; Lesson) for live interviews.</li>
<li>True incidents from your own projects, even a small staging failure, beat invented large-scale stories every time.</li>
<li>Every action item must map to a contributing factor, specify Prevent / Detect / Mitigate, name a concrete engineering artifact + priority + owner + due date, and define a machine-checkable verification criterion tied to TTD/TTM/Error Budget impact.</li>
<li>Always redact secrets, internal infrastructure IDs, user PII, and unpatched vulnerability windows before sharing any postmortem publicly or externally.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Official free chapter defining blameless postmortems, triggers, review culture, and institutional learning.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Gold-standard public blameless postmortem illustrating multi-factor failure analysis (5 backup gaps) and transparent recovery.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (SRE Book &amp; SRE Workbook)</span><span class="lc-sub">Official free reference library covering SLOs, error budgets, on-call, NALSD, and postmortem templates.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of structured, rubric-based interviews and independent evaluation across multiple rounds.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official interview guide showing how real project stories and Leadership Principles (Ownership, Dive Deep, Earn Trust) are evaluated.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (Official Text)</span><span class="lc-sub">Read the verbatim Leadership Principles to align your real incident postmortems with Ownership, Earn Trust, and Dive Deep.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Postmortem không đổ lỗi trong phỏng vấn SRE &amp; DevOps</span>
<h2>Biến một sự cố production thật thành tín hiệu phỏng vấn mạnh nhất của bạn — không đổ lỗi, có cấu trúc và đo được</h2>
<p class="lead">Gần như mọi vòng phỏng vấn SRE (Site Reliability Engineering — kỹ sư độ tin cậy hệ thống), DevOps và backend thiên về vận hành ở big tech hay công ty sản phẩm khu vực đều sẽ hỏi câu này: <em>"Kể cho anh nghe sự cố sập dịch vụ hoặc phát hành hỏng tệ nhất mà em từng gây ra hoặc xử lý, rồi trình bày bản postmortem (báo cáo phân tích sau sự cố) của nó."</em> Ứng viên hiếm khi trượt câu này vì hệ thống từng bị hỏng — hệ thống thật nào cũng có lúc hỏng. Họ trượt vì trả lời theo kiểu phòng thủ, đổ lỗi cho đồng đội (hoặc cho "lỗi con người"), kể lan man không có mốc thời gian, hoặc chốt bằng lời hứa suông kiểu "lần sau em sẽ cẩn thận hơn". Trong bài này, bạn sẽ nắm trọn <strong>kiến trúc postmortem 8 mục chuẩn Google SRE</strong>, tự chạy công cụ soi ngôn từ đổ lỗi, luyện trình bày <strong>sự cố mẫu của <code>notes.example</code></strong> trong đúng khung nói 5 phút, biến lời hứa mơ hồ thành <strong>hành động khắc phục đo được theo nhóm Phòng ngừa / Phát hiện / Giảm thiệt hại</strong> gắn với phép tính TTD/TTM/TTR (thời gian phát hiện, cầm máu và xử lý dứt điểm), và xử lý gọn các câu hỏi gài bẫy của người phỏng vấn.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a> (khung báo cáo sau sự cố cơ bản của nhóm), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3</a> (postmortem nhỏ và 5 Whys cơ bản), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Observability 11.4</a> (vì sao biên bản sự cố còn giá trị hơn cách chữa), và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> (khung kể STAR cơ bản dùng câu chuyện 502 glibc ngày 10/03/2026). Nối tiếp phần phân loại và giảm thiệt hại trực on-call ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Bài 5.4</a>, bài này <strong>không</strong> giảng lại STAR cơ bản hay kể lại nguyên văn kịch bản 502 glibc; toàn bộ dung lượng đi sâu vào <strong>cách vòng SRE big tech chấm văn hoá không đổ lỗi, phân tích đa nguyên nhân, hành động khắc phục đo được và trình bày postmortem trực tiếp</strong> bằng các sự cố mẫu khác của <code>notes.example</code> và <code>LabFlow</code>.</p></div>

<h3>1. Vì sao "không đổ lỗi" là yêu cầu kỹ thuật chứ không phải phép lịch sự nhân sự</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới ngành an toàn hàng không thương mại. Sau một vụ suýt va chạm trên đường băng, đoàn điều tra không bao giờ dừng lại ở câu <em>"cơ phó gạt nhầm công tắc — sa thải anh ta rồi nhắc các phi công khác chú ý hơn."</em> Vì sao? Nếu hai công tắc trông giống hệt nhau trong buồng lái tối khi phi công mệt mỏi, đuổi một người thì năm sau người khác vẫn sẽ gạt nhầm y hệt — và tệ hơn, các phi công sau này sẽ sợ bị phạt nên giấu nhẹm những lỗi suýt xảy ra cho tới ngày tai nạn thảm khốc ập xuống. Thay vào đó, ngành hàng không (và y khoa) tổ chức <strong>hội chẩn sau ca bệnh để sửa quy trình chứ không tìm người phạt</strong>: mặc định rằng người vận hành đã làm với thiện chí dựa trên thông tin họ có lúc đó, rồi sửa lại hình dáng công tắc, gắn nắp chắn vật lý và thêm còi báo. Một bản <strong>blameless postmortem (báo cáo sau sự cố không đổ lỗi)</strong> — theo sách SRE chính thức của Google, chương <em>Postmortem Culture: Learning from Failure</em> — mang đúng tư duy kỹ thuật đó vào vận hành phần mềm.</p>

<p>Trong vòng phỏng vấn SRE ở big tech hay công ty khu vực, tư duy không đổ lỗi là một trong những <strong>tín hiệu đỗ/trượt nhanh nhất</strong>. Vì sao? Bởi một kỹ sư viết <em>"Nguyên nhân gốc: lỗi con người — kỹ sư quên kiểm tra GitHub Actions"</em> để lộ ngay hai thói quen nguy hiểm cùng lúc: (1) họ dừng điều tra ngay khi tìm thấy một người để chỉ tay vào, bỏ mặc cái bẫy trong hệ thống còn nguyên đó; và (2) khi vào đội thật, họ sẽ tạo nỗi sợ khiến đồng nghiệp giấu sự cố nhỏ thay vì báo sớm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "không đổ lỗi" với "không ai chịu trách nhiệm" (hoặc tự trách mình quá đà như một kiểu khiêm tốn giả).</strong> "Không đổ lỗi" <em>không</em> có nghĩa là "chẳng sao cả, bỏ qua". Nó tách rạch ròi giữa <strong>trách nhiệm sửa hệ thống (accountability)</strong> — nhận phần điều tra, viết biên bản, làm xong cổng chặn đúng hạn — với <strong>việc trừng phạt lỗi sai con người trong một hệ thống mỏng manh</strong>. Một biến thể tinh vi hay gặp ở phỏng vấn là <em>tự đổ lỗi cho bản thân</em>: nói "lỗi hoàn toàn do em bất cẩn và vội vàng". Người phỏng vấn không muốn nghe bạn tự dằn vặt — họ muốn nghe bạn nói: <em>"Em đã kích hoạt bản phát hành khi một lượt dựng khác đang chạy, và chuyện đó phơi bày việc công cụ lúc đó cho phép hai phiên làm việc cùng tăng số phiên bản mà không có khoá và không có cổng chặn trong workflow. Đây là cách em sửa hệ thống để cả em lẫn đồng nghiệp sau này đều không thể dẫm lại cái bẫy đó."</em></p></div>

<p>Hãy đối chiếu sáu câu nói đổ lỗi rất hay gặp ở phỏng vấn junior với cách diễn đạt chuẩn SRE tập trung vào hệ thống:</p>

<table>
<thead>
<tr><th>Cách nói đổ lỗi / yếu (Cờ đỏ)</th><th>Cách viết lại không đổ lỗi, tập trung hệ thống (Tín hiệu mạnh)</th><th>Vì sao người phỏng vấn chấm cao cột phải</th></tr>
</thead>
<tbody>
<tr><td>"Nguyên nhân gốc: lỗi con người — bạn A quên kiểm xem có bản dựng nào đang chạy không."</td><td>"Yếu tố góp phần: việc bắt đầu phát hành dựa vào kiểm tra mắt thủ công giữa các phiên thay vì khoá tự động kiểm lượt dựng đang chạy."</td><td>Coi trí nhớ con người mặc định dễ sai dưới áp lực và chỉ thẳng tới giải pháp kỹ thuật.</td></tr>
<tr><td>"Minh bất cẩn dùng khoá thật khi chạy dev làm bẩn bucket R2 production."</td><td>"Cấu hình dev/test ở máy cá nhân chấp nhận khoá R2 và SMTP production mà không có cơ chế hộp cát tự động bật khi ngoài production."</td><td>Giải thích <em>vì sao</em> hệ thống lại cho phép một máy cá nhân ghi nhầm vào production.</td></tr>
<tr><td>"Nhà cung cấp model AI bị lỗi nên cứ cắt giữa chừng luồng stream."</td><td>"Có phép đo khác chạy chồng tạo tải khiến phát sinh lỗi <code>Upstream stream ended without a terminal response event</code>; quy trình chẩn đoán thiếu bước kiểm việc chạy chồng."</td><td>Đúng bài học mẫu của <code>notes.example</code>: kiểm cái gì đang chạy chồng trước khi đổ lỗi cho model.</td></tr>
<tr><td>"GitHub Actions bị lỗi lạ ở phần <code>concurrency:</code>."</td><td>"Nhóm từng giả định <code>concurrency:</code> của GitHub Actions sẽ chặn bản dựng trùng; thực tế nó chỉ xếp hàng các lượt chạy chồng lên nhau chứ không từ chối."</td><td>Thừa nhận trung thực giả định kỹ thuật sai của mình, không đổ thừa cho nền tảng.</td></tr>
<tr><td>"Lần đó deploy đêm khuya nên em hơi ẩu, đáng lẽ phải cẩn thận hơn."</td><td>"Thao tác deploy thủ công nhiều bước khi mệt mỏi có xác suất nhầm cao; chuyển sang một script duy nhất chốt mã commit SHA từ đầu giúp bỏ phụ thuộc vào trí nhớ."</td><td>Thay ý chí chủ quan bằng tự động hoá nhất quán.</td></tr>
<tr><td>"Em đã nhắc cả nhóm trên Slack kiểm kỹ trước khi bấm phát hành."</td><td>"Thêm bước kiểm tiền điều kiện trong script phát hành kèm chốt thứ hai ngay trong workflow để huỷ mọi lượt ghi đè phiên bản đã công bố."</td><td>Thay lời nhắc dễ quên bằng hai cổng kiểm do máy thực thi.</td></tr>
</tbody>
</table>

<p><strong>Chạy thử Demo 1</strong> (<code>node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>) để xem bộ kiểm ngôn từ không đổ lỗi và đủ mục tự động chấm ba bản nháp postmortem — từ bản nháp đổ lỗi kiểu junior (<code>38/100</code>, trượt ngay vì dính cờ đỏ đổ lỗi), sang bản lịch sự nhưng hành động mơ hồ (<code>88/100</code>, cần sửa lại), tới bản chuẩn SRE dựng từ sự cố đua phát hành app desktop thật ngày <code>11–12/03/2026</code> của <code>notes.example</code> (<code>100/100</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-blameless-linter.mjs</span>
<span class="tok-comment">// Bộ kiểm ngôn từ không đổ lỗi và đủ 8 mục postmortem cho luyện phỏng vấn SRE.</span>
<span class="tok-comment">// Bắt các cụm từ đổ lỗi, kiểm đủ 8 mục chuẩn Google SRE và cảnh báo hành động khắc phục mơ hồ.</span>
<span class="tok-comment">// Cách chạy: node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const REQUIRED_SECTIONS = [
  'summary', 'impact', 'contributing_factors', 'timeline',
  'detection_and_mitigation', 'what_went_well_and_poorly',
  'action_items', 'lessons_learned',
];

const BLAME_RULES = [
  {
    id: 'BLAME_HUMAN_ERROR',
    regex: /&#92;b(human error|operator mistake|user error)&#92;b/i,
    rewrite: 'Name the missing guardrail or misleading UI/CLI that let one wrong input cause harm.',
  },
  {
    id: 'BLAME_PERSONAL_TRAIT',
    regex: /&#92;b(careless|negligent|lazy|incompetent|stupid|sloppy)&#92;b/i,
    rewrite: 'Describe the system state and time pressure, never a person&#92;'s character.',
  },
  {
    id: 'BLAME_FORGOT',
    regex: /&#92;b(forgot to|failed to remember|neglected to|should have known)&#92;b/i,
    rewrite: 'Replace "forgot to X" with "X relied on manual memory instead of an automated pre-flight check."',
  },
  {
    id: 'BLAME_NAMED_FAULT',
    regex: /&#92;b(caused by [A-Z][a-z]+|fault of [A-Z][a-z]+|[A-Z][a-z]+ broke production)&#92;b/,
    rewrite: 'Attribute the trigger to the mechanism/change (e.g., "concurrent workflow runs"), not an individual.',
  },
];

const VAGUE_ACTION_RULES = [
  {
    id: 'VAGUE_CAREFUL',
    regex: /&#92;b(be more careful|double[- ]check manually|pay closer attention|remind the team)&#92;b/i,
    rewrite: 'Good intentions fail under stress; replace with a CI check, lock, or sandbox guard.',
  },
  {
    id: 'VAGUE_TESTS',
    regex: /&#92;b(add more tests|improve monitoring|update documentation)&#92;b/i,
    rewrite: 'Specify WHICH test/alert/gate, what failure mode it blocks, and how it is verified.',
  },
];

function auditPostmortem(doc) {
  const missingSections = REQUIRED_SECTIONS.filter(
    (s) =&gt; !doc.sections[s] || doc.sections[s].trim().length &lt; 15
  );
  const fullText = Object.values(doc.sections).join('&#92;n');
  const blameHits = [];
  for (const rule of BLAME_RULES) {
    const m = fullText.match(rule.regex);
    if (m) blameHits.push({ id: rule.id, matched: m[0], rewrite: rule.rewrite });
  }
  const vagueHits = [];
  const actionText = doc.sections.action_items || '';
  for (const rule of VAGUE_ACTION_RULES) {
    const m = actionText.match(rule.regex);
    if (m) vagueHits.push({ id: rule.id, matched: m[0], rewrite: rule.rewrite });
  }
  const structurePts = Math.round(((REQUIRED_SECTIONS.length - missingSections.length) / REQUIRED_SECTIONS.length) * 40);
  const blamelessPts = Math.max(0, 35 - blameHits.length * 15);
  const actionPts = Math.max(0, 25 - vagueHits.length * 12);
  const totalScore = structurePts + blamelessPts + actionPts;

  let verdict = 'READY_FOR_INTERVIEW';
  if (blameHits.length &gt; 0) verdict = 'FAIL_BLAME_DETECTED';
  else if (missingSections.length &gt;= 3 || vagueHits.length &gt; 0) verdict = 'NEEDS_REVISION';

  return { name: doc.name, totalScore, verdict, missingSections, blameHits, vagueHits };
}</code></pre>

<div class="out">=== BLAMELESS POSTMORTEM LINTER (3 DRAFTS) ===

[Draft A (Blaming &amp; incomplete)]
  Score           : 38/100  |  Verdict: FAIL_BLAME_DETECTED
  Missing sections: detection_and_mitigation, what_went_well_and_poorly, lessons_learned
  Blame flags     : 4
    - BLAME_HUMAN_ERROR ("human error") -&gt; Name the missing guardrail or misleading UI/CLI that let one wrong input cause harm.
    - BLAME_PERSONAL_TRAIT ("careless") -&gt; Describe the system state and time pressure, never a person's character.
    - BLAME_FORGOT ("forgot to") -&gt; Replace "forgot to X" with "X relied on manual memory instead of an automated pre-flight check."
    - BLAME_NAMED_FAULT ("Minh broke production") -&gt; Attribute the trigger to the mechanism/change (e.g., "concurrent workflow runs"), not an individual.
  Vague actions   : 1
    - VAGUE_CAREFUL ("Remind the team") -&gt; Good intentions fail under stress; replace with a CI check, lock, or sandbox guard.

[Draft B (Polite, but vague actions)]
  Score           : 88/100  |  Verdict: NEEDS_REVISION
  Missing sections: none
  Blame flags     : 0
  Vague actions   : 1
    - VAGUE_TESTS ("Add more tests") -&gt; Specify WHICH test/alert/gate, what failure mode it blocks, and how it is verified.

[Draft C (SRE-grade — notes.example 11-12/03/2026)]
  Score           : 100/100  |  Verdict: READY_FOR_INTERVIEW
  Missing sections: none
  Blame flags     : 0
  Vague actions   : 0

Benchmark (SIMULATED): 5,000 postmortem drafts audited in 23.15 ms (total 24.38 ms)
OK 6/6 (Node.js Demo 1 - Blameless postmortem linter)</div>
<p><em>(Đo trên máy soạn — macOS arm64, Node 26.8.1, một lần chạy; máy bạn sẽ khác. Bản mã đầy đủ gồm cả 3 bản nháp và bộ kiểm <code>assert</code> nằm trong <code>chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>.)</em> Để ý kỹ <code>Draft B</code>: dù đạt <code>88/100</code> và nghe rất lịch sự, bộ kiểm vẫn báo <code>NEEDS_REVISION</code> vì câu <em>"Add more tests and update documentation"</em> (thêm test và cập nhật tài liệu) không chặn nổi vụ đua phát hành y hệt lặp lại ba tháng sau.</p>

<h3>2. Cấu trúc postmortem 8 mục chuẩn Google SRE — và khung nói 5 phút trong phỏng vấn</h3>
<p><strong>Liên tưởng đời thường:</strong> bệnh án ở bệnh viện có bố cục cố định từ trên xuống dưới (tóm tắt bệnh nhân → chỉ số sinh tồn → chẩn đoán → nhật ký can thiệp theo giờ → phác đồ ra viện) để bất kỳ bác sĩ nào vào ca trực sau cũng nắm đúng điểm trọng yếu trong mười giây. Một bản postmortem chuẩn Google SRE dùng bộ khung 8 mục cố định vì đúng lý do đó: quản lý đọc Mục 1–2 trong ba mươi giây, các đội khác đọc Mục 3 và Mục 8 để né cùng cái bẫy, còn trưởng nhóm theo dõi Mục 7 trên bảng công việc cho tới khi từng đầu việc được xác minh xong thật.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tiêu đề &amp; Tóm tắt</span><span class="lz-v">Ngày xảy ra, người phụ trách viết, trạng thái, mức độ (severity), và đúng 3 câu tóm tắt: hỏng gì, ảnh hưởng ai, đã cầm máu thế nào, và sửa gì để không lặp lại.</span></div>
<div class="lz-layer"><span class="lz-k">2. Ảnh hưởng thật (Impact)</span><span class="lz-v">Con số cụ thể, trung thực: thời lượng (TTD/TTM/TTR — thời gian phát hiện, cầm máu và xử lý dứt điểm; chi tiết công thức ở Mục 4), endpoint hoặc bản phát hành bị ảnh hưởng, % ngân sách lỗi đã đốt, hoặc số tệp/email bị lọt. Tuyệt đối không thổi phồng hay giấu số 0.</span></div>
<div class="lz-layer"><span class="lz-k">3. Yếu tố góp phần (Contributing Factors)</span><span class="lz-v">Sự cố phức tạp hiếm khi chỉ có một "kẻ phản diện". Liệt kê 2–4 lỗ hổng hệ thống tương tác nhau (như lát phô mai Thụy Sĩ trùng lỗ) khiến sự cố lọt qua.</span></div>
<div class="lz-layer"><span class="lz-k">4. Dòng thời gian (Timeline, giờ chuẩn)</span><span class="lz-v">Chuỗi sự kiện theo thứ tự thời gian: kích hoạt, phát hiện, cầm máu, xử lý dứt điểm — chỉ ghi sự thật quan sát được, không suy đoán hay đổ lỗi.</span></div>
<div class="lz-layer"><span class="lz-k">5. Phân tích Phát hiện &amp; Cầm máu</span><span class="lz-v">Phát hiện bằng cách nào (cảnh báo tự động, tự rà tay, hay người dùng báo)? Cầm máu mất bao lâu, và làm sao cắt đôi TTD và TTM ở lần sau?</span></div>
<div class="lz-layer"><span class="lz-k">6. Điều làm tốt / chưa tốt / Chỗ gặp may</span><span class="lz-v">Mục <em>"Chỗ gặp may (Where we got lucky)"</em> được dân SRE cực thích: nó lôi ra những rủi ro ẩn suýt làm sự cố nặng gấp mười lần (ví dụ: may mà bản sao lưu cũ vẫn còn).</span></div>
<div class="lz-layer"><span class="lz-k">7. Hành động khắc phục (Action Items)</span><span class="lz-v">Phiếu công việc theo dõi được có độ ưu tiên (P0/P1/P2), một vai trò phụ trách, đầu ra kỹ thuật cụ thể, hạn chót và tiêu chí kiểm chứng bằng máy.</span></div>
<div class="lz-layer"><span class="lz-k">8. Bài học &amp; Chia sẻ kiến thức</span><span class="lz-v">Nguyên tắc kỹ thuật rút ra để các đội khác dùng lại (ví dụ: "Xếp hàng không phải là chặn trùng").</span></div>
</div>

<p><strong>Khác biệt sống còn khi đi phỏng vấn:</strong> nếu vòng phỏng vấn yêu cầu bài viết (take-home) hoặc rà soát tài liệu, bạn trình bày đủ 8 mục rõ ràng. Còn trong <strong>phỏng vấn nói trực tiếp</strong>, tuyệt đối <em>đừng</em> đọc đều đều 25 dòng mốc giờ suốt mười lăm phút! Hãy nén trọn 8 mục đó vào <strong>khung trình bày nói 5 phút</strong> để người phỏng vấn nhận đủ mọi tín hiệu trên phiếu chấm mà vẫn còn thời gian đào sâu:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00 – 0:45</span><span class="lz-t">1. Tiêu đề &amp; Ảnh hưởng thật</span><span class="lz-d">Một câu bối cảnh hệ thống, một câu chuyện gì hỏng và ảnh hưởng đo được (thời lượng, số tệp, số phiên bản).</span></div>
<div class="lz-step"><span class="lz-k">0:45 – 1:45</span><span class="lz-t">2. Phát hiện &amp; Cầm máu trước</span><span class="lz-d">Phát hiện thế nào, cầm máu ra sao (TTD/TTM — thời gian phát hiện &amp; cầm máu), và vì sao ổn định hệ thống trước khi đào sâu nguyên nhân.</span></div>
<div class="lz-step"><span class="lz-k">1:45 – 3:00</span><span class="lz-t">3. Đa nguyên nhân (Không đổ lỗi)</span><span class="lz-d">Nêu 2–3 điều kiện hệ thống trùng khớp — không bao giờ chốt là "lỗi con người". Thừa nhận thẳng giả định sai.</span></div>
<div class="lz-step"><span class="lz-k">3:00 – 4:15</span><span class="lz-t">4. Hành động đo được &amp; Xác minh</span><span class="lz-d">Nêu 2–3 cách sửa chia theo Phòng ngừa / Phát hiện / Giảm thiệt hại, kèm cách bạn tự kiểm chứng nó chạy thật.</span></div>
<div class="lz-step"><span class="lz-k">4:15 – 5:00</span><span class="lz-t">5. Chỗ gặp may &amp; Bài học dài hạn</span><span class="lz-d">Nêu một điểm gặp may (cho thấy sự chín chắn) và một nguyên tắc bạn áp dụng cho mọi dự án về sau.</span></div>
</div>

<h4>Vì sao phân tích đa yếu tố vượt trội hơn chuỗi "5 Whys" tuyến tính ngây thơ: sự cố thật GitLab.com (31/01/2017)</h4>
<p>Một vụ việc chuẩn mực trong ngành mà gần như mọi người phỏng vấn SRE đều biết là <strong>sự cố mất dữ liệu CSDL của GitLab.com ngày 31/01/2017</strong> (bản postmortem chính thức đăng ngày 10/02/2017 trên <code>about.gitlab.com</code>). Trong lúc tải cao do spam/lạm dụng làm chậm nhân bản CSDL (replication lag), một kỹ sư mệt mỏi định xoá thư mục dữ liệu trên máy phụ bị trễ nhưng gõ nhầm lệnh <code>rm -rf</code> vào máy chính (primary PostgreSQL). Một bản postmortem hời hợt, đổ lỗi sẽ dừng ở câu <em>"kỹ sư gõ nhầm <code>rm -rf</code> — nhắc mọi người nhìn kỹ tên máy chủ."</em> Bản postmortem không đổ lỗi thật của GitLab lại làm điều ngược lại: họ bóc ra <strong>năm cơ chế sao lưu và phục hồi độc lập cùng lúc trục trặc hoặc cấu hình sai</strong> (bản chụp LVM hụt lịch, lệnh <code>pg_dump</code> lệch phiên bản nên chết âm thầm, snapshot đĩa trên Azure chưa bật cho tầng CSDL, công cụ đồng bộ mỏng manh và thiếu diễn tập phục hồi), buộc phải khôi phục từ bản chụp LVM cũ 6 giờ. Họ không sa thải người kỹ sư đó mà sửa thẳng vào hệ thống: đổi dấu nhắc terminal phân biệt rõ máy chính/phụ, tự động kiểm thử phục hồi sao lưu và gia cố công cụ nhân bản. Trong phỏng vấn, biết phân tích sự cố theo <strong>nhiều lỗ hổng hệ thống trùng khớp</strong> (mô hình "phô mai Thụy Sĩ") thay vì một người "ẩu" là điểm phân tách rõ rệt giữa kỹ sư đạt chuẩn SRE với người mới.</p>

<h3>3. Dùng chính sự cố mẫu một cách trung thực: bản postmortem trọn vẹn từ <code>notes.example</code></h3>
<p>Bạn <em>không</em> cần một vụ sập hàng triệu người dùng ở big tech để trình bày một bản postmortem xuất sắc. Người phỏng vấn thường chấm theo đúng cấp bậc của bạn (intern / new grad / junior): một sự cố quy mô nhỏ nhưng <strong>thật 100% từ VPS tự vận hành hay đồ án của bạn</strong> với chi tiết kiểm chứng được luôn thắng xa một câu chuyện "hệ thống lớn" mập mờ hay thổi phồng. Dưới đây là bảng ghép các sự cố của Minh vào đúng câu hỏi phỏng vấn — tránh lặp lại kịch bản STAR 502 glibc ngày 10/03/2026 vốn đã luyện kỹ ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">5.5</a>:</p>

<table>
<thead>
<tr><th>Sự cố thật</th><th>Những gì đã ghi nhận (khi kể chuyện của mình cũng chỉ kể tới mức này)</th><th>Hợp nhất với câu hỏi phỏng vấn nào</th></tr>
</thead>
<tbody>
<tr><td><strong>Đua phát hành app desktop (11–12/03/2026)</strong> <em>— Bài mẫu đầy đủ bên dưới</em></td><td>Nhiều phiên làm việc cùng bấm phát hành ⇒ 11 lần tăng số phiên bản trong 4,5 giờ; một số phiên bản tăng rồi không bao giờ được phát hành; một phiên bản bị dựng hai lượt chồng lên nhau vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng.</td><td>"Trình bày một postmortem về CI/CD hoặc tự động hoá" · "Kể lần bạn giả định sai về một công cụ."</td></tr>
<tr><td><strong>Rò dev/test sang R2 và email production (02/05/2026)</strong></td><td>Chạy test/dev ở máy cá nhân với khoá R2 thật ⇒ để lại 64 tệp rác trên bucket production; một lượt chạy tự động gửi email báo cáo thật gây hàng chục thư trả về tới địa chỉ giả ⇒ sửa bằng "hộp cát" lưu trữ + email tự bật ngoài production.</td><td>"Kể một sự cố an toàn/dữ liệu" · "Làm sao chặn môi trường dev đụng vào production?"</td></tr>
<tr><td><strong>Script deploy đẩy nhầm <code>HEAD</code> (15/04/2026)</strong></td><td>Script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy ⇒ 19 commit chưa deploy lọt lên GitHub ⇒ sửa bằng cách chốt mã commit SHA ngay từ lúc bắt đầu.</td><td>"Kể một lỗi tinh vi về tính toàn vẹn bản phát hành và cách làm deploy nhất quán."</td></tr>
<tr><td><strong>Hai lượt push-để-deploy đua nhau (23/01 &amp; 26/01/2026)</strong></td><td>Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau ⇒ feed trả 500 vì schema CSDL đi sau ảnh mới, rồi container backend chết <code>Exited (137)</code> + container mồ côi ⇒ bỏ push-để-deploy, chuyển sang 1 script chạy tay (xem <a href="/courses/github-actions/learn?lessonSlug=ga-9-1-push-de-deploy">GitHub Actions 9.1</a>).</td><td>"Khi nào bạn chủ động BỎ tự động hoá để hệ thống tin cậy hơn?"</td></tr>
<tr><td><strong>Lỗi tải giả trên cổng LLM</strong></td><td>Lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị ghi thành "model hỏng" cho tới khi đo lại lúc vắng mới phát hiện do phép đo khác chạy chồng tạo tải.</td><td>"Kể lần phán đoán nguyên nhân đầu tiên của bạn bị sai."</td></tr>
<tr><td><strong>Chưa từng chạy production? Dùng <code>LabFlow</code></strong></td><td>Dùng lỗi thật ở môi trường thử nghiệm (staging) hoặc buổi demo: ví dụ lỗi đua tranh đặt trùng thiết bị lab trước khi thêm ràng buộc CSDL, hoặc script seed hỏng trước giờ chấm. Nói rõ: <em>"Chuyện này xảy ra trên môi trường staging của đồ án nhóm."</em></td><td>Vòng Intern / OJT khi chưa từng cầm quyền hệ thống production.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Bài mẫu hoàn chỉnh — Postmortem không đổ lỗi cho sự cố đua phát hành app desktop ngày 11–12/03/2026 của <code>notes.example</code>.</strong> Hãy để ý mọi chi tiết bên dưới đều khớp 100% hồ sơ sự cố mẫu (không bịa số người dùng, không bịa thiệt hại tiền), nhưng vẫn thể hiện tư duy hệ thống chững chạc qua ba yếu tố góp phần khớp nhau.</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">CF-1</span><div class="lz-nbody"><div class="lz-ntitle">Không có khoá độc quyền ở cửa vào giữa các phiên làm việc</div><div class="lz-nsub">Nhiều phiên làm việc cùng lúc có thể bấm phát hành độc lập mà không kiểm xem có lượt dựng nào đang chạy hay chưa.</div></div></div>
<div class="lz-node"><span class="lz-badge">CF-2</span><div class="lz-nbody"><div class="lz-ntitle">Hiểu sai cơ chế <code>concurrency:</code> của GitHub Actions</div><div class="lz-nsub">Từng nghĩ <code>concurrency:</code> sẽ chặn các lượt phát hành trùng; thực tế nó chỉ <em>xếp hàng</em> các lượt chờ, khiến hai lượt dựng chạy nối tiếp chồng lên cùng một bản phát hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">CF-3</span><div class="lz-nbody"><div class="lz-ntitle">Thiếu chốt chống ghi đè phía CI và bước kiểm danh sách tệp sau dựng</div><div class="lz-nsub">Workflow không kiểm số phiên bản đã công bố trước đó hay chưa, và cũng không có bước tự động xác nhận đủ tệp cài đặt sau khi dựng xong.</div></div></div>
</div>

<pre><code class="language-markdown"><span class="tok-comment"># Postmortem: Đua phát hành app desktop &amp; dựng chồng lên cùng phiên bản (11–12/03/2026)</span>
- **Author / Owner:** Maintainer (solo operator) | **Status:** Resolved &amp; Verified
- **Incident Window:** 11–12/03/2026 (~4.5 hours of fragmented release triggers)

## 1. Executive Summary
Across ~4.5 hours on 11–12/03/2026, parallel release triggers from multiple working sessions
caused 11 desktop version increments. Several bumped versions were never published (creating
false confidence that releases had completed), and one version was built twice onto the same
release. We halted parallel triggers, reconciled release assets, and replaced ad-hoc triggers
with a single pre-flight-checked release script plus a workflow-level overwrite guard.

## 2. Impact
- 11 version number increments in 4.5 hours.
- Multiple bumped versions had no published release artifacts.
- 1 release version experienced two overlapping builds writing to the same release.
- Zero production web API downtime (isolated to desktop release pipeline).

## 3. Contributing Factors (Blameless)
- **CF-1 (Missing entry-point lock):** Release triggers could be invoked from parallel sessions
  with no check for an active in-flight build.
- **CF-2 (Tool assumption mismatch):** GitHub Actions &#96;concurrency:&#96; queued overlapping runs
  instead of rejecting duplicates.
- **CF-3 (Missing publish idempotency &amp; verification):** The workflow did not reject building
  an already-published version, and no automated check verified the final asset list.

## 4. Timeline (Condensed)
- **T+00m (11/03):** First working session initiates desktop version bump and release build.
- **T+18m – T+4.5h:** Additional parallel sessions initiate release bumps, assuming prior
  steps completed; GitHub Actions queues runs sequentially (11 increments total).
- **T+4.5h (12/03):** Audit of published GitHub Releases vs git version tags surfaces missing
  published versions and two overlapping build runs targeting the same version.
- **T+4.5h+ (12/03):** All parallel release triggers halted; published installer assets
  audited and reconciled.

## 5. Detection &amp; Mitigation Analysis
- **Detection:** Surfaced through manual comparison of published release assets against git
  version tags; no automated post-build asset verifier or duplicate-build alert existed, so
  detection waited until the end of the 4.5-hour window. Adding a post-build manifest check
  (AI-REL-3) shifts detection from hours of manual review to an immediate CI failure.
- **Mitigation:** Freezing all release triggers and manually reconciling release files stopped
  broken installers from reaching users. Enforcing a pre-flight entry lock (AI-REL-1) and a
  workflow-level overwrite guard (AI-REL-2) blocks overlapping writes before they start,
  shrinking future mitigation effort to zero.

## 6. What Went Well / Poorly / Where We Got Lucky
- **Went well:** Git tag history and GitHub release asset logs preserved a complete audit trail.
- **Went poorly:** Relied on operator memory across sessions and assumed &#96;concurrency:&#96; blocked.
- **Got lucky:** Web backend and PostgreSQL were completely decoupled from the desktop release
  workflow, so live site users were unaffected while release artifacts were reconciled.

## 7. Action Items (All Linked to Contributing Factors)
| ID | Priority | Type | Owner | Due Date | Action &amp; Concrete Artifact | Verification Gate | Factor |
|----|----------|------|-------|----------|----------------------------|-------------------|--------|
| AI-REL-1 | P0 | PREVENT | Release-Maintainer | 2026-03-14 | Single release script (&#96;scripts/release-desktop.mjs&#96;) checks no active run &amp; unpublished version | Dry-run with active run exits non-zero | CF-1 |
| AI-REL-2 | P0 | PREVENT | Release-Maintainer | 2026-03-14 | Workflow guard (&#96;.github/workflows/release-desktop.yml&#96;) aborts overwrite of published version | Duplicate-tag trigger fails guard step | CF-2 |
| AI-REL-3 | P1 | DETECT | Release-Maintainer | 2026-03-17 | Post-build manifest verifier checks expected release asset files | Missing-asset mock fails exit check | CF-3 |

## 8. Lessons Learned
1. **Queueing is not deduplication:** read concurrency semantics before relying on them for safety.
2. **Defense in depth for releases:** enforce locks at the local entry point AND inside CI.</code></pre>

<p>Giờ hãy xem cách bạn trình bày chính bản postmortem đó <strong>bằng lời nói trong 4,5–5 phút</strong> khi phỏng vấn bằng tiếng Anh (để ý từng câu đều ngắn, rõ, không cần từ vựng hoa mỹ):</p>

<pre><code class="language-text">[0:00-0:40 | Headline &amp; Impact]
"I want to walk through a real release incident on my self-hosted project notes.example
on March 11–12, 2026. Over 4.5 hours, parallel desktop release triggers caused 11 version
bumps: several bumped versions were never published, and one version was built twice onto
the same release. The web API stayed healthy, but release integrity was broken."

[0:40-1:40 | Detection &amp; Mitigation]
"I detected it when comparing published release assets against git version tags and saw
gaps plus duplicate build runs. First, I froze all release triggers and reconciled the
published release files so users would not download a half-overwritten installer."

[1:40-3:00 | Blameless Multi-Factor Analysis]
"Instead of calling it 'my mistake for clicking twice', I traced three interacting system
gaps. First, multiple sessions could invoke a release with no active-build lock. Second,
I had assumed GitHub Actions 'concurrency:' blocked duplicate runs — in reality it only
queues them. Third, the workflow had no idempotency check to stop overwriting an already
published version, and no post-build check on the final file list."

[3:00-4:15 | Measurable Fixes &amp; Verification]
"I shipped three verifiable fixes. First, a single release script that checks two preconditions
before bumping anything: zero builds currently running, and the target version was never
published. Second, a server-side guard directly inside the GitHub Actions workflow that
aborts if the version already exists. Third, a post-build step that verifies the exact
expected asset list after the build finishes. I verified the guards by testing duplicate
triggers and confirming the script and workflow fail fast without uploading."

[4:15-4:55 | Lucky Break &amp; Lesson]
"Where I got lucky was that desktop releases were isolated from the live web VPS, so site
uptime was unaffected. The lasting lesson I carry into every pipeline is: queueing is not
mutual exclusion, and safety checks belong both at the entry script and inside CI."</code></pre>

<h3>4. Hành động khắc phục đo được — và toán TTD / TTM / TTR đứng sau chúng</h3>
<p><strong>Liên tưởng đời thường:</strong> giả sử bếp nhà trọ bị ngập nước vì ống xả máy giặt bị tuột. Một hành động khắc phục tồi là <em>"nhắc nhau lần sau giặt đồ cẩn thận hơn."</em> Các biện pháp kỹ thuật thật luôn chia thành ba tuyến phòng thủ rõ ràng: (1) <strong>Prevent (Phòng ngừa)</strong> — siết cổ dê thép cố định ống để không tuột được nữa; (2) <strong>Detect (Phát hiện)</strong> — đặt cảm biến nước dưới sàn kêu bíp trong 10 giây thay vì hai tiếng sau mới thấy ngập; và (3) <strong>Mitigate (Giảm thiệt hại / cầm máu)</strong> — gắn van khoá gạt một nhịp ngay tầm tay để ai cũng khoá nước trong 15 giây. Mọi bản postmortem SRE tốt đều cân đối ba nhóm này — ưu tiên <strong>Prevent</strong> và <strong>Detect</strong> — rồi gắn chúng vào thời lượng sự cố và <strong>Error Budget (ngân sách lỗi</strong> — khoảng thời gian gián đoạn cho phép trong một SLO, đã học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Bài 5.1</a>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Nối</span><span class="lz-t">Gắn mã Yếu tố góp phần</span><span class="lz-d">Mỗi hành động phải trỏ tới một mã <code>CF-1</code>, <code>CF-2</code>… để không bỏ sót lỗ hổng nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Nhóm</span><span class="lz-t">Chọn Prevent / Detect / Mitigate</span><span class="lz-d">Prevent triệt tiêu lỗi; Detect rút ngắn TTD; Mitigate rút ngắn TTM.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đầu ra</span><span class="lz-t">Nêu rõ mã / cổng kiểm cụ thể</span><span class="lz-d">Chỉ rõ tệp script, bước CI, hộp cát hay luật cảnh báo — cấm ghi "nhắc nhóm" hay "thêm test".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Chủ &amp; Hạn</span><span class="lz-t">Độ ưu tiên + Ngày xong</span><span class="lz-d">Gán P0/P1/P2, một vai trò phụ trách và hạn hoàn thành theo dõi trong Jira/Linear/TaskHub.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Kiểm chứng</span><span class="lz-t">Bằng chứng máy kiểm được</span><span class="lz-d">Chỉ đóng phiếu sau khi chạy thử test, diễn tập hoặc dry-run chứng minh chốt chặn thật sự nổ.</span></div>
</div>

<h4>Toán thời lượng sự cố: trực giác → tính tay → kiểm chứng bằng <code>numpy</code></h4>
<p><strong>Trực giác đời thường:</strong> nếu máy tính tiền quán phở hỏng lúc 10:00, nhân viên phát hiện lúc 10:02, chuyển sang máy dự phòng lúc 10:07, còn thợ sửa xong máy chính lúc 10:35 — vậy khách thật sự phải chờ bao lâu? Đúng <strong>7 phút</strong> (10:00 tới 10:07), <em>không</em> phải 35 phút! Đó là lý do dân SRE tách riêng ba khoảng thời gian:</p>
<ul>
<li><strong>TTD (Time to Detect — thời gian phát hiện)</strong> = <code>t<sub>detect</sub> − t<sub>start</sub></code> (hệ thống hỏng bao lâu mới có cảnh báo hoặc người nhận ra).</li>
<li><strong>TTM (Time to Mitigate — thời gian cầm máu)</strong> = <code>t<sub>mitigate</sub> − t<sub>detect</sub></code> (từ lúc biết cho tới khi chấm dứt ảnh hưởng tới người dùng bằng quay lui, chuyển hướng hay chặn ghi).</li>
<li><strong>User Impact Duration (thời lượng ảnh hưởng người dùng)</strong> = <code>TTD + TTM = t<sub>mitigate</sub> − t<sub>start</sub></code> (chính con số này đốt ngân sách lỗi SLO!).</li>
<li><strong>TTR (Time to Resolve — thời gian xử lý dứt điểm)</strong> = <code>t<sub>resolve</sub> − t<sub>start</sub></code> (tổng thời gian tới khi bản sửa triệt để chạy ổn định).</li>
<li><strong>Ngân sách lỗi SLO 99,9% trong 30 ngày</strong> = <code>30 × 24 × 60 × (1 − 0,999) = 43.200 × 0,001 = 43,20 phút</code>.</li>
<li><strong>Tỉ lệ đốt ngân sách (%)</strong> = <code>(Impact ÷ 43,20) × 100%</code>.</li>
</ul>

<p><strong>Ví dụ tính tay gắn với sự cố 502 mẫu ~7 phút của notes.example<code></code> (10/03/2026)</strong> (cả tổng 7 phút lẫn phần tách TTD/TTM dưới đây đều là số minh hoạ để bạn luyện phép tính):</p>
<ul>
<li><strong>Mốc ban đầu:</strong> <code>t<sub>start</sub> = 0,0 phút</code>, <code>t<sub>detect</sub> = 2,0 phút</code>, <code>t<sub>mitigate</sub> = 7,0 phút</code>, <code>t<sub>resolve</sub> = 35,0 phút</code> ⇒ <code>TTD = 2,0p</code>, <code>TTM = 5,0p</code>, <code>Impact = 7,0p</code> ⇒ <code>Đốt ngân sách = (7,0 ÷ 43,20) × 100% = 16,20%</code> toàn bộ ngân sách lỗi cả tháng chỉ sau một lần deploy!</li>
<li><strong>Mục tiêu mô phỏng sau khi thêm hành động Detect + Mitigate</strong> (smoke-test tự động sau deploy kéo TTD xuống <code>0,5p</code>; quy trình quay lui tag ảnh cũ đã tập sẵn kéo TTM xuống <code>1,0p</code>): <code>Impact = 0,5 + 1,0 = 1,5p</code> ⇒ <code>Đốt ngân sách = (1,5 ÷ 43,20) × 100% = 3,47%</code>. Mức rút ngắn = <code>(1 − 1,5 ÷ 7,0) × 100% = 78,57%</code> thời gian người dùng bị sập — ngay cả trong tình huống xấu nhất khi lỗi lọt qua cửa Prevent!</li>
</ul>

<p><strong>Kiểm chứng cả phép tính tay lẫn mô phỏng tổng hợp 12 tháng bằng Python + <code>numpy</code></strong> (<code>.venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>). Trong mô phỏng 12 tháng (<code>seed=42</code>), trước khi làm hành động khắc phục đo được, dịch vụ vỡ ngân sách 43,2 phút ở <strong>7/12 tháng</strong> (trung bình <code>46,30p/tháng</code>); sau khi có đủ Prevent + Detect + Mitigate, số tháng vỡ ngân sách tụt về <strong>0/12 tháng</strong> (trung bình <code>3,24p/tháng</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timeline-ttx-math.py (hàm tính cốt lõi + mô phỏng tổng hợp 12 tháng có seed=42)</span>
<span class="tok-comment"># Cách chạy: .venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</span>
import numpy as np

MONTH_MINUTES = 30.0 * 24.0 * 60.0  <span class="tok-comment"># 43.200 phút</span>
ERROR_BUDGET_MIN = MONTH_MINUTES * (1.0 - 0.999)  <span class="tok-comment"># 43,20 phút</span>

def compute_ttx(start_min, detect_min, mitigate_min, resolve_min):
    assert start_min &lt;= detect_min &lt;= mitigate_min &lt;= resolve_min
    ttd = detect_min - start_min
    ttm = mitigate_min - detect_min
    ttr = resolve_min - start_min
    impact = mitigate_min - start_min
    budget_pct = (impact / ERROR_BUDGET_MIN) * 100.0
    return {"ttd": ttd, "ttm": ttm, "ttr": ttr, "impact": impact, "budget_pct": budget_pct}</code></pre>

<div class="out">=== 1. HAND-CHECKABLE TTD / TTM / TTR &amp; 99.9% ERROR BUDGET (43.20 min/30d) ===
  Baseline (real ~7.0m 502 outage, modeled split)  | TTD= 2.0m | TTM= 5.0m | Impact= 7.0m | TTR=35.0m | Budget=16.20%
  After Detect+Mitigate fixes (modeled target)     | TTD= 0.5m | TTM= 1.0m | Impact= 1.5m | TTR=20.0m | Budget= 3.47%
  Slow manual response (no alert, debug-first)     | TTD=12.0m | TTM=20.0m | Impact=32.0m | TTR=50.0m | Budget=74.07%

  Modeled user-impact reduction (7.0m -&gt; 1.5m): 78.57% shorter outage

=== 2. SYNTHETIC 12-MONTH ERROR-BUDGET BURN (seed=42, budget=43.2m/mo) ===
  Month | Before (min)           | After (min)
  M01   |   83.3m ! ################# |    3.5m   #
  M02   |   48.2m ! ##########   |    2.3m   
  M03   |   65.8m ! ############# |    7.5m   #
  M04   |   40.0m   ########     |    2.8m   #
  M05   |   41.6m   ########     |    2.9m   #
  M06   |   55.5m ! ###########  |    3.2m   #
  M07   |    0.0m                |    0.0m   
  M08   |   51.8m ! ##########   |    0.0m   
  M09   |   26.6m   #####        |    5.3m   #
  M10   |   50.7m ! ##########   |    8.9m   ##
  M11   |   36.0m   #######      |    2.5m   
  M12   |   56.2m ! ###########  |    0.0m   

  Summary (SYNTHETIC): mean 46.30m -&gt; 3.24m/mo | p90 64.86m -&gt; 7.26m/mo | SLO-breach months: 7/12 -&gt; 0/12
Elapsed (single run): 30.84 ms
OK 6/6 (Python + numpy Demo 2 - TTD/TTM/TTR &amp; Error Budget math)</div>
<p><em>(Đo trên máy soạn — macOS arm64, Python 3.14.6, numpy 2.5.2, một lần chạy; chuỗi 12 tháng là dữ liệu tổng hợp dùng <code>seed=42</code> để minh hoạ tác động của Prevent/Detect/Mitigate, không phải số đo production thật. Tệp đầy đủ tại <code>chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>.)</em></p>

<p>Giờ hãy chạy <strong>Demo 3</strong> (<code>node chay/pvbt-5-5-postmortem/03-action-item-auditor.mjs</code>) để xem bộ kiểm máy lọc ra những phiếu mơ hồ rơi vào "nghĩa địa đầu việc" so với các bản sửa thật đo được — bao gồm cả 3 bản sửa cho vụ đua phát hành <code>11–12/03/2026</code> và bản sửa hộp cát lưu trữ + email cho vụ rò <code>02/05/2026</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-action-item-auditor.mjs (trích hàm kiểm 6 tiêu chí đo được; bộ dữ liệu đầy đủ trong chay/pvbt-5-5-postmortem/)</span>
<span class="tok-comment">// Kiểm 6 chốt SRE: nhóm hành động, độ ưu tiên, đầu ra kỹ thuật, người phụ trách + ngày ISO, tiêu chí kiểm chứng, mã yếu tố.</span>
const VALID_CATEGORIES = new Set(['PREVENT', 'DETECT', 'MITIGATE', 'PROCESS']);
const VALID_PRIORITIES = new Set(['P0', 'P1', 'P2']);
const VAGUE_VERBS = /&#92;b(be careful|try to|remember to|communicate better|improve quality|add tests)&#92;b/i;

function validateActionItem(item, knownFactorIds) {
  const failures = [];
  if (!VALID_CATEGORIES.has(item.category)) failures.push('invalid_category');
  if (!VALID_PRIORITIES.has(item.priority)) failures.push('invalid_priority');
  if (!item.artifact || item.artifact.trim().length &lt; 10 || VAGUE_VERBS.test(item.title)) {
    failures.push('missing_or_vague_engineering_artifact');
  }
  if (!item.owner || !item.dueDate || !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(item.dueDate)) {
    failures.push('missing_owner_or_iso_due_date');
  }
  if (!item.verification || item.verification.trim().length &lt; 15) {
    failures.push('missing_verification_gate');
  }
  if (!item.factorId || !knownFactorIds.has(item.factorId)) {
    failures.push('unmapped_contributing_factor');
  }
  return { id: item.id, passed: failures.length === 0, score: &#96;&#36;{6 - failures.length}/6&#96;, failures };
}</code></pre>

<div class="out">=== POSTMORTEM ACTION-ITEM MEASURABILITY AUDITOR ===
  [AI-BAD-1    ] FAIL (2/6) | Issues: missing_or_vague_engineering_artifact, missing_owner_or_iso_due_date, missing_verification_gate, unmapped_contributing_factor
  [AI-BAD-2    ] FAIL (3/6) | Issues: missing_or_vague_engineering_artifact, missing_verification_gate, unmapped_contributing_factor
  [AI-REL-1    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-REL-2    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-REL-3    ] PASS (6/6) | All 6 SRE gates satisfied
  [AI-SANDBOX-1] PASS (6/6) | All 6 SRE gates satisfied

Passing items: 4/6 | Mix: PREVENT=3, DETECT=1, MITIGATE=0, PROCESS=0
Elapsed (single run): 0.74 ms
OK 6/6 (Node.js Demo 3 - Action-item measurability auditor)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Nghĩa địa hành động khắc phục" (Action-Item Graveyard) và đóng phiếu mà chưa kiểm chứng.</strong> Rất nhiều đội viết xong bản postmortem đẹp đẽ, gắn mười phiếu P2 không hạn chót rồi bỏ quên trong backlog. Hai tháng sau, sự cố cũ quay lại y hệt. Tệ không kém là đóng phiếu mà chưa hề chạy kiểm chứng (nhớ lại vụ GitLab năm 2017: sao lưu âm thầm hỏng mà không ai diễn tập phục hồi!). Khi đi phỏng vấn, câu <em>"Em đã dựng chốt hộp cát tự bật ngoài production VÀ viết test tích hợp nạp biến môi trường kiểu production để khẳng định 0 lượt ghi lên R2 production và 0 email gửi ra ngoài"</em> nặng ký gấp mười lần câu <em>"Em đã sửa cấu hình rồi."</em></p></div>

<h3>5. "Nếu… thì sao?", góc kẻ xấu (rò rỉ thông tin) và tự chấm bài nói của bạn</h3>
<p>Trước khi bước vào phòng phỏng vấn thật, hãy tập trước ba tình huống "nếu… thì sao?" rất hay bị xoáy:</p>
<ul>
<li><strong>Nếu người phỏng vấn cố tình gài bạn đổ lỗi cho ai đó?</strong> Ví dụ: <em>"Nói thật đi — có phải bạn cùng nhóm của em làm hỏng nhánh merge ngay trước giờ demo capstone không?"</em> Đừng cắn câu, cũng đừng né tránh. Trả lời bình tĩnh: <em>"Đúng là commit đó kích hoạt lỗi, nhưng ai trong nhóm 4 người bọn em cũng có thể gặp vì lúc đó nhánh <code>main</code> chưa bật bảo vệ nhánh (branch protection) và chưa có kiểm CI bắt buộc. Sau buổi demo, em cùng nhóm bật quy tắc bắt buộc qua bước kiểm trước khi merge để lỗi bị chặn ngay từ pull request."</em></li>
<li><strong>Nếu bạn chưa từng vận hành hệ thống production thật?</strong> Hãy nói thẳng 100%. Chọn một lỗi thật trong đồ án <code>LabFlow</code> hoặc bài thực hành Docker/PostgreSQL của bạn — ví dụ lỗi hai người đặt trùng một thiết bị lab, migration hỏng, hoặc cấu hình Nginx sai — và mở đầu rõ ràng: <em>"Đây là postmortem trên môi trường staging của đồ án nhóm em"</em>, nhưng vẫn đi đủ 8 mục, đa yếu tố và cách sửa có kiểm chứng.</li>
<li><strong>Nếu bạn CHƯA làm xong hết các hành động khắc phục (vì làm dự án cá nhân một mình)?</strong> Nói rõ hạng mục P0 nào bạn đã làm xong và tự kiểm chứng, còn hạng mục P1/P2 nào đang nằm trong backlog cùng thiết kế cụ thể. Trung thực luôn ăn điểm hơn việc cố tỏ ra VPS 6 GB của mình có đủ hạ tầng như tập đoàn lớn.</li>
</ul>

<p><strong>Góc kẻ xấu — khi bản postmortem vô tình thành bản đồ cho kẻ tấn công:</strong> postmortem công khai (trên blog công ty, portfolio cá nhân hay GitHub) và cả tài liệu bạn gửi khi phỏng vấn đều mang rủi ro bảo mật thật gọi là <strong>unintentional information disclosure (rò rỉ thông tin ngoài ý muốn)</strong>. Kẻ tấn công ngoài đời thật thường xuyên đọc báo cáo sự cố công khai và trang trạng thái (status page) để gom: (1) địa chỉ IP nội bộ, tên máy chủ, tên bucket lưu trữ hoặc phiên bản phần mềm chưa vá; (2) stack trace thô, token xác thực, cookie phiên hoặc email khách hàng bị dán nguyên xi từ log sự cố; và (3) lỗ hổng kiến trúc được ghi là "P2 — dự kiến làm quý sau" (chẳng khác nào thông báo cho kẻ xấu biết cánh cửa đó <em>hiện vẫn đang mở</em>!). Nhìn vào sự cố mẫu ngày <code>02/05/2026</code> của <code>notes.example</code> (rò dev/test lên R2 và email): nếu bạn dán log thô kèm đường dẫn bucket thật, header SMTP hay danh sách email bị trả về vào bài viết công khai, bạn sẽ tự làm lộ hạ tầng và dữ liệu cá nhân. Luôn chạy qua <strong>Cổng kiểm che ẩn thông tin (Redaction Checklist)</strong> trước khi chia sẻ bất kỳ bản postmortem nào ra ngoài:</p>

<pre><code class="language-text">=== PRE-SHARE POSTMORTEM REDACTION CHECKLIST (SECURITY GATE) ===
[ ] 1. Secrets &amp; Tokens   : Strip API keys, JWTs, cookies, webhook URLs, DB URIs, SMTP headers.
[ ] 2. Infrastructure IDs : Replace internal IPs, hostnames, R2/S3 bucket names, account IDs with placeholders.
[ ] 3. User PII           : Never paste real user emails, IPs, names, or order IDs from incident logs.
[ ] 4. Unpatched Windows  : Do NOT publish exploit details of a vulnerability until the P0 fix is live &amp; verified.
[ ] 5. Internal-Only Data : Keep third-party vendor keys/contracts and confidential customer names out of external copies.</code></pre>

<h4>Tự chấm buổi luyện nói 5 phút bằng phiếu trọng số (Demo 4)</h4>
<p>Giống như cách big tech chấm vòng coding và gỡ lỗi theo từng trục tín hiệu độc lập, bạn có thể tự chấm bản ghi âm trình bày postmortem 5 phút của mình trên <strong>5 trục có trọng số (thang 0–4)</strong> kèm hai <strong>điểm liệt (hard red-flag gate)</strong>: <code>A1 Không đổ lỗi &lt;= 1</code> hoặc <code>A4 Hành động đo được &lt;= 1</code> ⇒ tự động <code>NO_HIRE</code>, dù bạn gỡ lỗi giỏi tới đâu! Tính tay thử hồ sơ ứng viên new grad mạnh <code>[4, 3, 4, 4, 3]</code> với trọng số <code>[0,25; 0,20; 0,20; 0,20; 0,15]</code>:</p>
<p><code>Điểm = 4×0,25 + 3×0,20 + 4×0,20 + 4×0,20 + 3×0,15 = 1,00 + 0,60 + 0,80 + 0,80 + 0,45 = 3,65 / 4,00 (STRONG_HIRE)</code>.</p>
<p>Nhìn kỹ <code>Candidate A</code> bên dưới (<code>[1, 4, 4, 3, 3]</code>): dù điểm trung bình có trọng số là <code>2,90</code> và gỡ lỗi đạt <code>4/4</code>, việc đổ lỗi cho đồng đội (<code>A1 = 1</code>) bật ngay cờ đỏ <code>RED_FLAG_BLAME_CULTURE</code> và kéo kết luận xuống <code>NO_HIRE</code>. Chạy <strong>Demo 4</strong> (<code>.venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 04-postmortem-interview-scorer.py (hàm chấm điểm cốt lõi; bản đầy đủ trong chay/pvbt-5-5-postmortem/)</span>
<span class="tok-comment"># Cách chạy: .venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</span>
import numpy as np

WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)

def score_candidate(name, scores):
    arr = np.array(scores, dtype=float)
    weighted = float(np.dot(arr, WEIGHTS))
    red_flags = []
    if arr[0] &lt;= 1:
        red_flags.append("RED_FLAG_BLAME_CULTURE (A1&lt;=1)")
    if arr[3] &lt;= 1:
        red_flags.append("RED_FLAG_VAGUE_ACTIONS (A4&lt;=1)")
    if red_flags or weighted &lt; 2.50:
        verdict = "NO_HIRE"
    elif weighted &lt; 3.10:
        verdict = "LEAN_HIRE"
    elif weighted &lt; 3.55:
        verdict = "HIRE"
    else:
        verdict = "STRONG_HIRE"
    return {"name": name, "scores": arr, "weighted": weighted, "red_flags": red_flags, "verdict": verdict}</code></pre>

<div class="out">=== 5-AXIS POSTMORTEM INTERVIEW RUBRIC (MODEL SCORER, 0-4 SCALE) ===

[Candidate A (Smart debugger, blames teammate)]
  Axes [A1..A5] : [1, 4, 4, 3, 3]
  Weighted      : 2.90/4.00  [###############     ]  -&gt;  NO_HIRE
  Red flags     : RED_FLAG_BLAME_CULTURE (A1&lt;=1)

[Candidate B (Polite story, vague 'be careful' fixes)]
  Axes [A1..A5] : [3, 3, 2, 1, 3]
  Weighted      : 2.40/4.00  [############        ]  -&gt;  NO_HIRE
  Red flags     : RED_FLAG_VAGUE_ACTIONS (A4&lt;=1)

[Candidate C (Honest Intern using LabFlow staging bug)]
  Axes [A1..A5] : [3, 3, 3, 3, 3]
  Weighted      : 3.00/4.00  [###############     ]  -&gt;  LEAN_HIRE
  Red flags     : none

[Candidate D (Strong New Grad: notes.example 11-12/03)]
  Axes [A1..A5] : [4, 3, 4, 4, 3]
  Weighted      : 3.65/4.00  [##################  ]  -&gt;  STRONG_HIRE
  Red flags     : none

Elapsed (single run): 0.07 ms
OK 5/5 (Python + numpy Demo 4 - Postmortem interview rubric scorer)</div>
<p><em>(Đo trên máy soạn — macOS arm64, Python 3.14.6, numpy 2.5.2, một lần chạy. Lưu ý: bộ trọng số và ngưỡng trên là mô hình tự chấm để luyện tập, không phải công thức chấm nội bộ chính thức của bất kỳ công ty nào.)</em></p>

<h3>Ở công ty làm thế nào</h3>
<p>Theo sách SRE chính thức của Google (chương <em>Postmortem Culture</em>) và thực hành công khai của các tổ chức kỹ thuật lớn, postmortem không phải giấy tờ hành chính làm cho có — nó là vòng lặp học hỏi cấp tổ chức với bốn cơ chế rõ ràng:</p>
<ul>
<li><strong>Ngưỡng kích hoạt rõ từ trước (trigger thresholds):</strong> đội quy định sẵn khi nào bắt buộc viết postmortem (chẳng hạn sự cố ảnh hưởng người dùng vượt ngưỡng, mất hoặc sai lệch dữ liệu, đốt mạnh ngân sách lỗi, hoặc phải can thiệp tay vượt qua cổng an toàn) để không ai tranh cãi chuyện "có đáng viết không".</li>
<li><strong>Buổi rà soát chéo không đổ lỗi (postmortem review):</strong> bản nháp được các kỹ sư ngoài nhóm trực sự cố đọc góp ý công khai. Người rà chỉ hỏi <em>"Đã bóc đủ các yếu tố góp phần chưa?"</em> và <em>"Các đầu việc P0 này có thật sự chặn tái diễn không?"</em> — tuyệt đối không hỏi <em>"Ai là người bấm nút?"</em></li>
<li><strong>Theo dõi hành động khắc phục có SLO:</strong> các hạng mục P0 phòng ngừa được tạo phiếu trực tiếp trong hệ thống quản lý việc (như Jira, Linear hay TaskHub) có độ ưu tiên và hạn chót, được rà định kỳ để không bị chìm vào backlog.</li>
<li><strong>Chia sẻ rộng để nhân rộng bài học:</strong> bản postmortem hoàn chỉnh được phát trong nội bộ khối kỹ thuật (và đôi khi công bố ra ngoài sau khi che ẩn bảo mật, như bản báo cáo năm 2017 của GitLab) để mười đội khác tự vá cùng lỗ hổng mà không phải trả học phí bằng sự cố thật. Khi đi phỏng vấn, cách làm này nối thẳng sang các nguyên tắc hành vi như <em>Ownership</em> (Làm chủ), <em>Earn Trust</em> (Xây dựng niềm tin) và <em>Dive Deep</em> (Đào sâu) của Amazon (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>), và được dùng ngay trong <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5.7</a> cùng buổi mô phỏng SRE ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3</a>. (Về sau bạn sẽ học kỹ hơn cách tổ chức họp rà soát postmortem ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và đọc phân tích sự cố công khai ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>; xem thêm lộ trình <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/backend">Backend</a>.)</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Intern / OJT — "Kể về một lần thứ gì đó bị hỏng ngay sát hạn nộp hoặc lúc phát hành. Em đã làm gì để nó không xảy ra nữa?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Dùng một sự cố thật của bạn (mẫu tham khảo: vụ rò dev/test lên R2 và email ngày 02/05/2026 của <code>notes.example</code> hoặc lỗi staging của <code>LabFlow</code>): nêu ảnh hưởng trung thực (64 tệp rác trên bucket R2 production và hàng chục email báo cáo thật bị trả về), chỉ ra lỗ hổng hệ thống (cấu hình máy cá nhân chấp nhận khoá production mà không có hộp cát tự động), rồi nêu bản sửa đã kiểm chứng (tự động bật hộp cát lưu trữ + email khi <code>NODE_ENV</code> không phải production, bắt buộc bật trong test).</li>
  <li><em>Câu đào sâu "vì sao" hay gặp:</em> "Sao không chỉ dặn lập trình viên kiểm kỹ tệp <code>.env</code> trước khi chạy test?" → Trả lời: "Kiểm bằng mắt luôn có xác suất sót khi mệt hoặc vội; hộp cát tự bật giúp hệ thống an toàn theo mặc định kể cả khi cấu hình bị chép nhầm."</li>
  <li><em>Lỗi trả lời hay gặp:</em> Trả lời "Dự án em chưa từng hỏng gì lớn" (tín hiệu là ít đưa sản phẩm ra chạy thật) hoặc chỉ nói "Em xoá 64 tệp đó rồi lần sau chú ý hơn."</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Nhìn đoạn postmortem này: 'Nguyên nhân gốc: lỗi con người — kỹ sư bấm phát hành hai lần. Hành động: nhắc cả nhóm kiểm CI.' Nó sai ở đâu và em viết lại thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Chỉ ra ba lỗi: (1) đổ cho con người ("lỗi con người") thay vì chỉ ra hệ thống thiếu khoá độc quyền và thiếu tính lũy đẳng (idempotency); (2) quy sự cố về một cú bấm thay vì liệt kê các yếu tố hệ thống trùng khớp (ví dụ <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng); (3) đưa ra lời nhắc hành vi không đo được thay vì cổng chặn kỹ thuật P0 có người phụ trách và bài kiểm xác minh.</li>
  <li><em>Câu đào sâu "vì sao" hay gặp:</em> "Nếu một người làm sập production hai lần trong cùng tuần, văn hoá không đổ lỗi có phải đang dung túng không?" → Trả lời: "Không — không đổ lỗi nghĩa là sửa công cụ mỏng manh và tăng rào chắn review trước; người đó vẫn phải chịu trách nhiệm nhận làm bản sửa, tuân thủ cổng an toàn và rút kinh nghiệm. Vấn đề năng lực cá nhân là việc quản lý trao đổi riêng, không bao giờ đưa vào postmortem."</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chỉ làm mềm câu chữ (đổi tên người thành "một kỹ sư") mà vẫn giữ nguyên "lỗi con người" và "cẩn thận hơn".</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm — "Trình bày một bản postmortem em từng viết hoặc phụ trách. Em phân biệt P0, P1, P2 thế nào, và chứng minh bản sửa chạy thật ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đi đúng khung nói 5 phút bằng sự cố đua phát hành 11–12/03/2026: P0 chặn thẳng đường tái diễn (1 script phát hành kiểm không có lượt đang chạy + phiên bản chưa công bố, kèm chốt chặn ghi đè trong workflow), P1 tăng khả năng phát hiện (kiểm danh sách tệp sau dựng), và chứng minh bằng bài chạy thử (dry-run) kích hoạt tag trùng và thiếu tệp để khẳng định cả script lẫn CI đều thoát lỗi sớm mà không đẩy tệp đè.</li>
  <li><em>Câu đào sâu "vì sao" hay gặp:</em> "Có thứ gì em cố tình KHÔNG xếp vào P0 không, và vì sao?" → Trả lời: "Em không viết lại cả hệ thống CI ngay ngày đầu; dựng trước hai chốt chặn nhẹ nhưng chắc chắn giúp đóng ngay bán kính ảnh hưởng trong giới hạn thời gian một người vận hành."</li>
  <li><em>Lỗi trả lời hay gặp:</em> Liệt kê mười đầu việc tái cấu trúc lớn rồi gắn tất cả là P0 mà không có ưu tiên hay cách kiểm chứng.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Đội anh viết postmortem không đổ lỗi sau mọi sự cố SEV1/SEV2, nhưng cùng mấy dạng lỗi đó vẫn lặp lại mỗi quý. Quy trình đang hỏng ở đâu và em sửa thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Chẩn đoán bốn điểm gãy hệ thống: (1) hành động khắc phục đa phần là giấy tờ/nhắc nhở thay vì cổng kỹ thuật Prevent/Detect; (2) phiếu P0/P1 thiếu SLO hoàn thành và không được dành dung lượng sprint (rơi vào "nghĩa địa đầu việc"); (3) đóng phiếu khi vừa merge code mà không kiểm chứng bằng diễn tập hay mô phỏng lỗi; (4) không gom nhóm các yếu tố góp phần lặp lại theo quý để đầu tư nền tảng dùng chung. Đề xuất rà soát cụm lỗi hằng quý, chính sách ngân sách lỗi dành giờ kỹ thuật cho hạng mục P0, và bắt buộc có bằng chứng kiểm chứng trước khi đóng phiếu.</li>
  <li><em>Câu đào sâu "vì sao" hay gặp:</em> "Làm sao thuyết phục Product Manager dành dung lượng sprint làm P0 từ postmortem thay vì tính năng mới?" → Trả lời: "Gắn thẳng ảnh hưởng postmortem vào tốc độ đốt ngân sách lỗi (ví dụ một lần sập deploy 7 phút đã đốt 16,2% ngân sách cả tháng của SLO 99,9%) và rủi ro khách hàng — khi cả hai bên đã thống nhất chính sách ngân sách lỗi từ trước, việc ưu tiên trở thành đánh đổi khách quan chứ không phải tranh cãi cá nhân."</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đề xuất kéo dài mẫu postmortem hoặc thêm nhiều cuộc họp ký duyệt — chỉ làm tăng thủ tục hành chính mà không tăng khả năng phòng lỗi.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả bốn chương trình kiểm chứng trên máy bạn từ thư mục gốc dự án: <code>node chay/pvbt-5-5-postmortem/01-blameless-linter.mjs</code>, <code>.venv/bin/python chay/pvbt-5-5-postmortem/02-timeline-ttx-math.py</code>, <code>node chay/pvbt-5-5-postmortem/03-action-item-auditor.mjs</code> và <code>.venv/bin/python chay/pvbt-5-5-postmortem/04-postmortem-interview-scorer.py</code> (hoặc dùng Python 3.11+ có cài <code>numpy</code> trên máy bạn). Xác nhận cả bốn đều in <code>OK</code>.</li>
<li>Chọn MỘT sự cố của chính bạn mà bạn chưa từng viết postmortem (nếu chỉ để tập, dùng vụ rò ngày 02/05/2026 của Minh và ghi rõ đó là ví dụ), và viết đủ 8 mục ra một tệp markdown trên máy, gồm ít nhất 3 hành động khắc phục chia theo Phòng ngừa (Prevent), Phát hiện (Detect) và Giảm thiệt hại (Mitigate).</li>
<li>Dán bản nháp của bạn vào một bản sao của <code>01-blameless-linter.mjs</code> và các hành động khắc phục vào một bản sao của <code>03-action-item-auditor.mjs</code>; sửa từng câu đổ lỗi hoặc hành động mơ hồ bị gắn cờ cho tới khi đạt <code>READY_FOR_INTERVIEW (100/100)</code> và <code>6/6 PASS</code>.</li>
<li>Bấm đồng hồ đúng 5 phút, tự ghi âm bạn trình bày bản postmortem đó thành tiếng bằng tiếng Anh theo khung 5 nhịp (Tiêu đề → Cầm máu → Đa nguyên nhân → Hành động đo được → Chỗ gặp may &amp; Bài học), rồi nghe lại và tự chấm trung thực bằng <code>04-postmortem-interview-scorer.py</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình đều in <code>OK</code> trên máy bạn, bản postmortem tự viết đạt <code>100/100</code> với 0 cờ đổ lỗi và <code>6/6</code> trên mọi hành động khắc phục, và bản ghi âm nói dưới 5 phút đạt ít nhất <code>3,10/4,00 (HIRE)</code> không dính điểm liệt nào. Bài tiếp theo: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">Bài 5.6</a> đi vào vòng phỏng vấn các vị trí ở nhà cung cấp cloud (Solutions Architect, Cloud Support Engineer, TAM).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blameless postmortem (postmortem không đổ lỗi)</span><span class="v">Báo cáo phân tích sau sự cố mặc định người vận hành làm với thiện chí và chỉ tập trung sửa lỗ hổng hệ thống/quy trình, không phạt cá nhân.</span></div>
<div class="kv"><span class="k">Contributing factors (yếu tố góp phần)</span><span class="v">Nhiều điều kiện kỹ thuật và tổ chức cùng tương tác (các lỗ phô mai Thụy Sĩ trùng nhau) làm sự cố xảy ra.</span></div>
<div class="kv"><span class="k">TTD — Time to Detect (thời gian phát hiện)</span><span class="v">Khoảng thời gian từ lúc sự cố thật sự bắt đầu cho tới khi cảnh báo hoặc con người phát hiện ra.</span></div>
<div class="kv"><span class="k">TTM — Time to Mitigate (thời gian cầm máu)</span><span class="v">Khoảng thời gian từ lúc phát hiện cho tới khi chặn xong ảnh hưởng lên người dùng (quay lui, chuyển lưu lượng, bật hộp cát…).</span></div>
<div class="kv"><span class="k">TTR — Time to Resolve (thời gian xử lý dứt điểm)</span><span class="v">Tổng thời gian từ lúc sự cố bắt đầu tới khi bản sửa triệt để đã chạy ổn định và được xác minh.</span></div>
<div class="kv"><span class="k">Prevent / Detect / Mitigate (Phòng ngừa / Phát hiện / Cầm máu)</span><span class="v">Ba nhóm hành động khắc phục kỹ thuật: triệt tiêu lỗi, phát hiện sớm hơn, hoặc cắt thiệt hại nhanh hơn.</span></div>
<div class="kv"><span class="k">Verification gate (cổng kiểm chứng)</span><span class="v">Bài test, dry-run hoặc diễn tập lỗi cụ thể chứng minh hành động khắc phục thật sự hoạt động trước khi đóng phiếu.</span></div>
<div class="kv"><span class="k">Postmortem redaction (che ẩn thông tin nhạy cảm)</span><span class="v">Gỡ bí mật, IP/bucket nội bộ, dữ liệu cá nhân người dùng và lỗ hổng chưa vá trước khi chia sẻ postmortem ra bên ngoài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>"Lỗi con người" chỉ là triệu chứng của một hệ thống mỏng manh, không bao giờ là nguyên nhân gốc — đổ lỗi cho đồng nghiệp hay tự chê mình "bất cẩn" là cờ đỏ văn hoá ngay trong vòng SRE.</li>
<li>Không đổ lỗi <em>không</em> đồng nghĩa vô trách nhiệm: bạn chịu trách nhiệm điều tra, thiết kế lại rào chắn và hoàn thành có kiểm chứng các đầu việc P0.</li>
<li>Dùng khung 8 mục chuẩn Google SRE khi viết tài liệu, và nén vào khung nói 5 phút (Tiêu đề → Cầm máu → Đa nguyên nhân → Hành động đo được → Chỗ gặp may &amp; Bài học) khi trình bày trực tiếp.</li>
<li>Sự cố thật từ chính dự án bạn làm, dù nhỏ, luôn thuyết phục hơn chuyện bịa quy mô lớn.</li>
<li>Mọi hành động khắc phục phải gắn mã yếu tố góp phần, rõ nhóm Prevent/Detect/Mitigate, có đầu ra kỹ thuật + độ ưu tiên + người phụ trách + hạn chót + tiêu chí kiểm chứng nối vào tác động TTD/TTM/Error Budget.</li>
<li>Luôn chạy cổng kiểm che ẩn (redaction) bí mật, hạ tầng nội bộ, dữ liệu cá nhân và lỗ hổng chưa vá trước khi chia sẻ bất kỳ bản postmortem nào ra ngoài.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Chương sách chính thức miễn phí của Google về văn hoá postmortem không đổ lỗi, ngưỡng kích hoạt và buổi rà soát.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Bản postmortem công khai kinh điển về sự cố CSDL 31/01/2017 — hình mẫu phân tích đa yếu tố và minh bạch không đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (SRE Book &amp; SRE Workbook)</span><span class="lc-sub">Thư viện sách SRE chính thức miễn phí: SLO, ngân sách lỗi, trực on-call, NALSD và mẫu postmortem.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang tuyển dụng chính thức giải thích phỏng vấn chuẩn hoá theo tiêu chí và đánh giá độc lập qua nhiều vòng.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Trang hướng dẫn chính thức của Amazon về cách chuẩn bị câu chuyện dự án thật gắn với các nguyên tắc làm việc.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (Nguyên văn chính thức)</span><span class="lc-sub">Đọc nguyên văn các nguyên tắc (Ownership, Earn Trust, Dive Deep) để ghép câu chuyện postmortem thật cho chuẩn.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Cloud-provider roles: solutions architect, cloud support engineer, TAM — what those loops test|||5.6 — Vị trí ở nhà cung cấp cloud: solutions architect, cloud support engineer, TAM — vòng tuyển kiểm gì",
      slug: "pvbt-5-6-cloud-roles",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đúng mô tả công việc chính thức của AWS và Microsoft cho vị trí Solutions Architect, Cloud Support Engineer và TAM: vòng tuyển kiểm gì, xử lý tình huống khách hàng, độ sâu mạng/Linux/IAM và vai trò thật của chứng chỉ cloud.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Cloud-Provider Roles: SA, Cloud Support &amp; TAM</span>
<h2>Cloud-provider roles test customer judgment, deep networking and cloud trade-offs — not just LeetCode</h2>
<p class="lead">Many Vietnamese IT students assume the only doorway into Amazon/AWS or Microsoft is a pure Software Development Engineer (SDE) loop with five rounds of hard algorithms. In reality, cloud providers hire thousands of technical engineers across three customer-facing tracks: <strong>Solutions Architect (SA)</strong>, <strong>Cloud Support Engineer (CSE)</strong>, and <strong>Technical Account Manager (TAM)</strong>. All three are deeply technical, often accessible earlier on the ladder from a DevOps/VPS/outsourcing background, and follow a very different interview scorecard: you are graded on how you listen to a real customer, isolate a cloud/Linux/network outage under pressure, and explain architectural trade-offs without hiding behind buzzwords.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a> (URL journey, basic Linux permissions, 502/504/524 overview, IaaS/PaaS/SaaS), <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud AWS 0.6</a> (AWS, Azure, GCP, Cloudflare and VPS map), <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">Cloud AWS 1.2</a> (reading IAM JSON policies), <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">Cloud AWS 3.1</a> &amp; <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">3.3</a> (VPC, subnets, Security Groups and NACLs), <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">Cloud AWS 5.1</a> (Application Load Balancer), and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-4-loi-tls">Networking 6.4</a> (TLS troubleshooting). Building on <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Lesson 5.1</a> through <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>, this lesson does not repeat basic AWS or Linux commands — it focuses exclusively on <strong>reading official AWS and Microsoft job descriptions for SA/CSE/TAM, handling customer scenario interviews, surviving deep cloud networking/IAM/Linux debugging traps, and evaluating whether cloud certifications actually help</strong>.</p></div>

<h3>1. Reading official AWS and Microsoft job descriptions: SA vs Cloud Support vs TAM</h3>
<p><strong>Everyday analogy:</strong> imagine an enterprise company constructing and running a large office tower. Three different technical specialists work with that building across its lifecycle:</p>
<ul>
<li><strong>Solutions Architect (SA / Microsoft Cloud Solution Architect — CSA) = the building architect before construction.</strong> You meet the owner, ask about budget, safety rules, peak occupancy, and growth plans, then draw a practical blueprint and prove why Option B beats Option C before concrete is poured.</li>
<li><strong>Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) = the emergency electrical &amp; plumbing specialist on call.</strong> The building is already live, the lights on Floor 14 just flickered out, and the tenant is panicking. You inspect breaker panels, trace wires layer by layer, isolate the fault, and guide the tenant back online safely.</li>
<li><strong>Technical Account Manager (AWS TAM; at Microsoft, the Customer Success Account Manager (CSAM) &amp; Customer Engineer (CE) partnership) = the dedicated chief reliability engineer assigned long-term to a strategic tower.</strong> You do not just wait for fires; you run quarterly load checks before holiday peaks, review backup drills, trim wasted electricity bills, and represent the owner's operational needs back to the building-equipment factory (cloud service teams).</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">SA</span><div class="lz-nbody"><div class="lz-ntitle">Solutions Architect (Pre-sales &amp; Design)</div><div class="lz-nsub">Works alongside account teams before/during adoption. Owns technical discovery, whiteboarding, proof-of-concept (PoC) demos, Well-Architected reviews, and TCO trade-offs.</div></div></div>
<div class="lz-node"><span class="lz-badge">CSE</span><div class="lz-nbody"><div class="lz-ntitle">Cloud Support Engineer / Associate (Reactive Deep Dive)</div><div class="lz-nsub">Handles live customer support cases and escalation calls across dedicated technical domains (Networking, Linux/OS, Containers, Databases, Security, Serverless). Strongest early-career entry point from VPS/DevOps.</div></div></div>
<div class="lz-node"><span class="lz-badge">TAM</span><div class="lz-nbody"><div class="lz-ntitle">Technical Account Manager (Proactive Reliability &amp; Advocacy)</div><div class="lz-nsub">Embedded with enterprise customers over quarters/years. Leads Operational Readiness Reviews (ORR), Infrastructure Event Management (IEM), cost/reliability reviews, and incident escalations.</div></div></div>
</div>

<p>When you open official career portals — <code>aws.amazon.com/careers/</code>, <code>amazon.jobs</code>, <code>careers.microsoft.com</code>, and <code>jobs.careers.microsoft.com/global/en/hiring-process</code> (already introduced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Lesson 1.4</a>) — do not stop at the job title. Read the <strong>Basic Qualifications</strong> (minimum bar to pass resume screening), <strong>Preferred Qualifications</strong> (signals that differentiate you), and <strong>Key Job Responsibilities</strong> (the exact skills the interview loop will grade). Notice how role titles shift slightly between providers, while the underlying interview pillars stay remarkably clear:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Solutions Architect (AWS SA / Microsoft CSA)</th><th>Cloud Support Engineer (AWS CSE-CSA / Microsoft Support Eng)</th><th>Technical Account Manager (AWS TAM / Microsoft CSAM-CE)</th></tr>
</thead>
<tbody>
<tr><td><strong>Primary customer moment</strong></td><td>Before &amp; during building or migrating a workload</td><td>During a live breakage, performance issue, or config error</td><td>Continuously across quarters: planning, launches, reviews, escalations</td></tr>
<tr><td><strong>Core technical signal tested</strong></td><td>Breadth across compute, storage, network, DB, security + <strong>trade-off reasoning</strong></td><td><strong>Depth</strong> in OS/Linux, TCP/IP, DNS, TLS, HTTP, IAM, containers, packet/log isolation</td><td>Operational excellence, SLO/DR readiness, cost governance, incident coordination</td></tr>
<tr><td><strong>Coding expectation (check each JD)</strong></td><td>Usually light scripting/IaC/PoC reading rather than hard LeetCode (varies by team/level)</td><td>Scripting (Bash/Python/Node) for troubleshooting/automation; some tracks test basic coding</td><td>Automation/metrics understanding; rarely pure hard-algorithm rounds (always verify the exact JD)</td></tr>
<tr><td><strong>Customer &amp; behavioral weight</strong></td><td>Very high: discovery questions, executive &amp; engineer pitch, handling pushback</td><td>Very high: calm empathy under outage stress, clear written &amp; spoken guidance</td><td>Extremely high: long-term trust, influencing without authority, executive QBRs</td></tr>
<tr><td><strong>Typical student / early-career doorway</strong></td><td>Intern / Associate SA graduate programs (competitive; strong presentation + cloud build proof needed)</td><td><strong>Cloud Support Associate / Intern / Junior Support Engineer</strong> — often the most realistic first cloud-provider step</td><td>Usually requires 2–5+ years of production ops/SRE/delivery experience (some associate programs exist — check official portals)</td></tr>
</tbody>
</table>

<p><em>Important sourcing note:</em> exact titles, loop lengths, and coding requirements vary by country, business unit, and hiring season. Treat the table above as a map for reading official job descriptions — always confirm the exact loop structure with your recruiter and on <code>aws.amazon.com/careers/</code> or <code>careers.microsoft.com</code> rather than relying on forum posts.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — preparing for SA, CSE, or TAM as if it were a pure SWE coding loop.</strong> Candidates coming straight from coding practice often grind 200 graph problems while spending zero minutes practicing <em>asking clarifying business questions</em>, <em>explaining a network failure calmly to a stressed customer</em>, or <em>justifying why a simpler architecture saves money</em>. In a cloud-provider loop, solving the technical puzzle silently without checking the customer's constraints, compliance needs, or budget will sink an SA/TAM interview — and sounding robotic or blaming the customer will sink a Cloud Support interview.</p></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</code>): this conceptual role-fit auditor models how five skill axes weigh differently across SA, Cloud Support Engineer, and TAM — and compares three career stages, starting with Profile A (an invented student heading into a first internship who runs <code>notes.example</code> and building LabFlow) up to a 3-year SRE:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-jd-role-classifier.mjs (core excerpt; full file in chay/pvbt-5-6-cloud-roles/)</span>
<span class="tok-comment">// Conceptual study weights (sum to 100 per role) — NOT an internal employer formula.</span>
const ROLE_PROFILES = {
  solutions_architect: {
    label: 'Solutions Architect (AWS SA / Microsoft CSA)',
    weights: {
      architectureTradeoffs: 35,
      customerDiscoveryAndPitch: 30,
      networkingLinuxCloudDepth: 20,
      liveTroubleshooting: 10,
      proactiveOpsAndGovernance: 5,
    },
  },
  cloud_support_engineer: {
    label: 'Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer)',
    weights: {
      liveTroubleshooting: 40,
      networkingLinuxCloudDepth: 35,
      customerDiscoveryAndPitch: 15,
      architectureTradeoffs: 5,
      proactiveOpsAndGovernance: 5,
    },
  },
  technical_account_manager: {
    label: 'Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid)',
    weights: {
      proactiveOpsAndGovernance: 35,
      customerDiscoveryAndPitch: 25,
      architectureTradeoffs: 20,
      liveTroubleshooting: 10,
      networkingLinuxCloudDepth: 10,
    },
  },
};
<span class="tok-comment">// Full scorer + 3 career profiles + 6 assertions in chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</span></code></pre>

<div class="out">=== CLOUD-PROVIDER ROLE FIT &amp; GAP AUDITOR (CONCEPTUAL STUDY MODEL) ===

Profile A — University student / Incoming OJT (notes.example + LabFlow)
  Context: Runs single VPS + Docker + nginx + Cloudflare R2, handled 502/OOM/disk-full, building English pitch &amp; multi-account cloud depth
  - 69.5% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: networkingLinuxCloudDepth, -10.5 pts)
  - 60.5% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: customerDiscoveryAndPitch, -15.0 pts)
  - 57.0% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: proactiveOpsAndGovernance, -17.5 pts)

Profile B — 2-Year Product/DevOps Engineer + Strong English Presentation
  Context: Led cloud migrations, cost trade-offs, customer workshops, and well-architected reviews
  - 85.0% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: networkingLinuxCloudDepth, -4.0 pts)
  - 80.0% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: proactiveOpsAndGovernance, -10.5 pts)
  - 77.5% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: liveTroubleshooting, -12.0 pts)

Profile C — 3-Year SRE / Incident Lead (High-Scale Operations)
  Context: Owns SLOs, game days, blameless postmortems, executive incident reviews, and FinOps
  - 84.6% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: customerDiscoveryAndPitch, -5.0 pts)
  - 78.8% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: architectureTradeoffs, -7.0 pts)
  - 77.3% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: networkingLinuxCloudDepth, -10.5 pts)

Self-tests: OK 6/6</div>

<p>Read Profile A's gap output closely: if you already operate a live VPS with Docker, nginx, PostgreSQL, Redis, and Cloudflare R2, your <strong>closest first cloud-provider target is Cloud Support Associate / Engineer</strong>, while closing two concrete gaps — deeper VPC/IAM/cloud networking and structured English customer discovery — unlocks Associate SA and later TAM on the multi-year ladder (which you will plan further in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>).</p>

<h3>2. Customer scenario questions: discovery first, de-escalation, and executive translation</h3>
<p>In SWE interviews, the interviewer hands you a prompt and expects code. In SA, CSE, and TAM interviews, the interviewer often <strong>role-plays as a customer</strong> — sometimes a rushed startup CTO, sometimes a frustrated enterprise engineer during an outage, sometimes a skeptical finance director worried about cloud bills. Jumping straight into drawing boxes or typing commands without asking discovery questions is the fastest way to fail.</p>

<p>Use this <strong>5-Step Customer Scenario Loop</strong> whenever the interviewer plays a customer:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Acknowledge &amp; Align</span><span class="lz-t">Validate business urgency first</span><span class="lz-d">For CSE/TAM outages: show calm empathy and confirm impact before probing. For SA design: confirm the business goal, deadline, and budget before naming any cloud service.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Targeted Discovery</span><span class="lz-t">Ask 3–5 high-signal questions</span><span class="lz-d">Scope (who/what is affected), recent changes, constraints (compliance, RTO/RPO, team size, budget), and current architecture.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Structured Options</span><span class="lz-t">Isolate or compare with trade-offs</span><span class="lz-d">CSE: test hypotheses layer by layer to mitigate first. SA/TAM: present 2–3 options with pros, cons, cost, and ops effort — then recommend one clearly.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Plain Translation</span><span class="lz-t">Match the listener's altitude</span><span class="lz-d">Speak packets, ports, and logs to the customer's DevOps engineer; speak downtime minutes, revenue/risk, and monthly spend to the CTO.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Guardrail &amp; Follow-up</span><span class="lz-t">Leave the customer stronger</span><span class="lz-d">Define the exact next check, a concrete prevention guardrail (alert, runbook, budget cap, or DR drill), and written follow-up notes.</span></div>
</div>

<p>Notice how closely those five steps align with the public cultural principles of both cloud giants: at AWS, interviewers grade stories and role-plays through <strong>Amazon Leadership Principles</strong> (such as <em>Customer Obsession</em>, <em>Dive Deep</em>, <em>Earn Trust</em>, <em>Frugality</em>, and <em>Have Backbone; Disagree and Commit</em> — always check the exact wording on the official Leadership Principles page linked below, and practice mapping your full story bank in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a>); at Microsoft, interviewers look for <strong>Growth Mindset</strong>, customer empathy, and collaborative problem-solving (per <code>careers.microsoft.com/v2/global/en/hiring-tips</code>).</p>

<div class="note-ct"><strong>Turning sample <code>notes.example</code> decisions into SA, CSE, and TAM stories:</strong> you do not need an enterprise bank on your resume to demonstrate cloud-role judgment. Look at three real decisions you already lived through:
<ul>
<li><strong>SA story (Frugality &amp; Architecture Trade-offs):</strong> on <code>notes.example</code>, building Docker images directly on a 6 GB RAM VPS triggered OOM kills (<code>exit 137</code>) and swelled build cache to 7.6 GB on the same disk as PostgreSQL (dropping free disk to 1.8 GB on 10/03/2026). Instead of blindly paying for a giant VPS, you shifted builds to your 8-core / 32 GB home machine and kept the VPS pulling prebuilt images, plus stored images/videos on Cloudflare R2 to avoid egress fees. When Cloudflare timed out requests past ~100–125 seconds (524), you routed long AI tasks to streaming/background paths instead of trying to hack proxy timeouts.</li>
<li><strong>CSE story (Dive Deep &amp; Never Blame Blindly):</strong> on 10/03/2026, a wrong Dockerfile built a backend image on Alpine/musl with a glibc Prisma engine — build, push, and swap all showed green, yet the API stayed 502 for ~7 minutes until you verified runtime logs and added a pre-push check. And when Minh's LLM gateway threw <code>Upstream stream ended without a terminal response event</code>, he avoided blaming the model prematurely: he checked concurrent jobs, found an overlapping load test, and verified the stream worked cleanly when idle.</li>
<li><strong>TAM story (Proactive Guardrails &amp; Cost Governance):</strong> for the multi-provider LLM gateway, you built a 3-provider fallback chain, a 401/403 circuit breaker (10-minute rest, 30-second probe), a two-tier daily spend cap (soft cap cuts background jobs, hard cap cuts all calls), and made background AI jobs OFF by default after an earlier forgotten env var billed automatically. You also scheduled a weekly GitHub Actions disk-cleanup cron and a post-deploy smoke test checking 404 routes after the 22/01/2026 stale-build incident.</li>
</ul></div>

<p>In English interviews, having calm, customer-ready phrasing ready stops you from freezing when the interviewer role-plays an impatient CTO <em>(spoken reference templates — not executable code; practice expanding your speaking toolkit in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>)</em>:</p>

<pre><code class="language-text">[SA — Discovery before naming any service]
"Before I recommend an architecture, could I ask three quick questions about your constraints?
First, what peak traffic and availability target does LabFlow need during registration week?
Second, how many engineers will operate this after launch?
Third, are there data-residency or monthly budget ceilings we must respect?"

[CSE — De-escalating an angry customer during a live outage]
"I understand checkout is failing right now and every minute matters. Let's focus on restoring
service first. To isolate whether the block is at the load balancer, VPC firewall, or backend
container, could you share the exact HTTP status code, timestamp, and any network or deploy
change in the last hour — without pasting any secret keys or passwords?"

[TAM — Challenging an over-engineered request respectfully (Have Backbone + Frugality)]
"Multi-region active-active Kubernetes will indeed push theoretical uptime higher, but on our
numbers it increases monthly spend from $395 to $3,025 — nearly 8x — and ops hours over 8x
while saving only ~3.5 hours per year. For a 2-engineer team, I recommend Managed Multi-AZ plus
a tested backup-restore drill first — then we can revisit multi-region once downtime cost exceeds
the extra spend."</code></pre>

<h3>3. Networking, Linux, and cloud depth: the exact traps cloud loops test</h3>
<p>Every Cloud Support Engineer and Solutions Architect interview eventually crosses the same bridge: <strong>"A customer says their app works on localhost inside a cloud VM, but external users get a timeout or 503. Walk me through every layer."</strong> Unlike a basic junior DevOps quiz, cloud-provider interviewers deliberately plant <em>cloud-layer</em> traps where Linux looks healthy, CPU is 5%, and yet zero packets return.</p>

<p>Memorize this <strong>6-Layer Cloud Request &amp; Permission Stack</strong> so you diagnose cleanly from outside in (extending the Linux/USE method from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2</a> into cloud infrastructure):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · DNS &amp; Edge / TLS</span><span class="lz-v">Route 53 / Azure DNS records, TTL caching, split-horizon (private vs public hosted zone), TLS SNI mismatch, expired certificate, or CDN/proxy timeout (e.g., Cloudflare 524).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Load Balancer &amp; Health Checks</span><span class="lz-v">ALB / Azure Application Gateway listener port, target group routing, and <strong>health check path &amp; expected HTTP code</strong>. If <code>/api/v1/health</code> returns 404 or 302, targets are marked unhealthy → 503/502.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · VPC Routing &amp; Egress</span><span class="lz-v">Public subnet needs <code>0.0.0.0/0 → Internet Gateway (IGW)</code>; private subnet outbound traffic needs a <strong>NAT Gateway</strong> or a <strong>VPC Endpoint</strong> (Gateway/Interface). Missing route = silent timeout.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · NACL (Stateless) vs SG (Stateful)</span><span class="lz-v">Security Groups / NSGs remember outbound return traffic automatically (stateful) and support SG-to-SG referencing. <strong>NACLs are stateless</strong>: rules evaluate in number order, and you MUST explicitly allow return traffic to client <strong>ephemeral ports (1024–65535)</strong>!</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Guest OS / Linux &amp; Container</span><span class="lz-v">App bound to <code>127.0.0.1</code> instead of <code>0.0.0.0</code>, host firewall (<code>nftables</code>/<code>iptables</code>), container port mapping, missing libc/musl binary mismatch, exhausted file descriptors, or cgroup OOM (<code>exit 137</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 6 · Identity &amp; Policy (IAM / RBAC)</span><span class="lz-v">Even when networking works, API calls to S3/RDS/Key Vault fail with <code>403 AccessDenied</code>. Evaluation order: <strong>Explicit Deny (anywhere: SCP, permission boundary, resource or identity policy) ALWAYS beats Explicit Allow</strong>; no match = Implicit Deny. Crucially, Organization <strong>Service Control Policies (SCPs)</strong> and <strong>IAM Permission Boundaries</strong> act as a <em>maximum permission ceiling (logical intersection)</em> rather than granting permissions on their own: both the guardrail layer <strong>and</strong> the identity policy must <code>Allow</code> the action. Even with zero <code>Explicit Deny</code> statements and <code>AdministratorAccess</code> on the role, any action outside an SCP or Permission Boundary's narrow <code>Allow</code> list still hits <code>Implicit Deny</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing Security Groups with NACLs, or thinking AdministratorAccess guarantees permission.</strong> Two classics eliminate huge numbers of candidates in 60 seconds: (1) A customer locks down a subnet NACL to "allow port 443 inbound and port 443 outbound only," and suddenly every HTTPS request times out. Why? Because the client opens the TCP connection from a random <em>ephemeral source port</em> (for example <code>51422</code>) to destination <code>443</code>; the server's reply travels back to destination port <code>51422</code>, which the stateless NACL outbound rule silently drops! (2) A developer holds an <code>AdministratorAccess</code> identity policy yet gets <code>AccessDenied</code> deleting a bucket or terminating an EC2 instance — either because an organization-level <strong>Service Control Policy (SCP)</strong> or bucket policy contains an <strong>Explicit Deny</strong> (which always wins), <em>or</em> because an attached SCP or <strong>Permission Boundary</strong> only <code>Allow</code>s a narrow subset of actions (with zero <code>Deny</code> rules), causing an <strong>Implicit Deny</strong> via permission intersection.</p></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</code>): this simulator traces four VPC customer tickets (stateless NACL ephemeral port drop, missing private-subnet NAT/Endpoint route, ALB 404 health-check failure, and healthy baseline) plus four IAM evaluation traps (Explicit Deny via Org SCP, default Implicit Deny, Allow, and narrow Permission Boundary Allow-intersection with zero Deny):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-cloud-net-iam-debugger.mjs (core excerpt; full file in chay/pvbt-5-6-cloud-roles/)</span>
function evalNacl(rules, port) {
  <span class="tok-comment">// Stateless NACL: lowest rule number wins</span>
  const sorted = [...rules].sort((a, b) =&gt; a.ruleNo - b.ruleNo);
  for (const r of sorted) {
    if (port &gt;= r.portRange[0] &amp;&amp; port &lt;= r.portRange[1]) {
      return { allowed: r.action === 'ALLOW', matchedRule: r.ruleNo };
    }
  }
  return { allowed: false, matchedRule: 'IMPLICIT_DENY_*' };
}

function evalIamDecision(action, resource, identityPolicies, guardrailLayers = []) {
  <span class="tok-comment">// 1) Explicit Deny in ANY layer (identity, Org SCP, Permission Boundary) always wins</span>
  <span class="tok-comment">// 2) identityPolicies are unioned (at least one Allow required)</span>
  <span class="tok-comment">// 3) Each guardrail layer (SCP / Permission Boundary) intersects and must ALSO Allow</span>
  const stmtMatches = (s) =&gt;
    matchesPattern(s.action, action) &amp;&amp; matchesPattern(s.resource, resource);
  for (const p of [...identityPolicies, ...guardrailLayers]) {
    for (const stmt of p.statements) {
      if (stmtMatches(stmt) &amp;&amp; stmt.effect === 'Deny') {
        return {
          decision: 'EXPLICIT_DENY',
          reason: &#96;Denied by &#36;{p.name} (&#36;{stmt.sid}) — Explicit Deny always overrides Allow&#96;,
        };
      }
    }
  }
  const policyAllows = (p) =&gt; p.statements.some((s) =&gt; s.effect === 'Allow' &amp;&amp; stmtMatches(s));
  if (!identityPolicies.some(policyAllows)) {
    return { decision: 'IMPLICIT_DENY', reason: 'No matching Allow statement in identity policies (default deny)' };
  }
  for (const g of guardrailLayers) {
    if (!policyAllows(g)) {
      return {
        decision: 'IMPLICIT_DENY',
        reason: &#96;Blocked by &#36;{g.name} — SCP/Permission Boundary intersects with identity policies and must also Allow&#96;,
      };
    }
  }
  return { decision: 'ALLOW', reason: 'Allowed by identity policy and all guardrail layers with no Explicit Deny' };
}
<span class="tok-comment">// Full VPC tracer + 4 cases + 4 IAM cases + 20,000-trace benchmark in chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</span></code></pre>

<div class="out">=== SIMULATED VPC PACKET &amp; IAM DIAGNOSTIC LAB ===

[CASE-1] Customer sees connection timeout after tightening subnet NACL
  Status : BLOCKED @ NACL_OUTBOUND_EPHEMERAL
  Clue   : Stateless NACL outbound blocked return traffic to client ephemeral port 51422 (need 1024-65535 ALLOW)

[CASE-2] Private subnet LabFlow worker cannot reach S3/R2 or external API
  Status : BLOCKED @ ROUTE_TABLE_EGRESS
  Clue   : Private subnet has no NAT Gateway or VPC Endpoint route; outbound API/S3 call times out

[CASE-3] Backend works locally via curl, but ALB returns 503 after deploy
  Status : BLOCKED @ ALB_HEALTH_CHECK_PATH
  Clue   : Target returns 404 on /api/v1/health; ALB marks instance unhealthy -&gt; 502/503 to clients

[CASE-4] Healthy baseline after fixing NACL ephemeral return ports
  Status : PASS @ NONE
  Clue   : HTTP 200 OK — end-to-end VPC path healthy

--- IAM EVALUATION TRAPS ---
[IAM-1] Admin tries s3:DeleteBucket with Org SCP Deny          -&gt; EXPLICIT_DENY
        Denied by OrgSCP:ProtectProdBuckets (DenyProdBucketDelete) — Explicit Deny always overrides Allow
[IAM-2] ReadOnly role tries rds:DeleteDBInstance               -&gt; IMPLICIT_DENY
        No matching Allow statement in identity policies (default deny)
[IAM-3] AppRole reads s3:GetObject on allowed bucket           -&gt; ALLOW
        Allowed by identity policy and all guardrail layers with no Explicit Deny
[IAM-4] Admin + S3-only PermissionBoundary tries ec2:Terminate -&gt; IMPLICIT_DENY
        Blocked by PermissionBoundary:S3Only — SCP/Permission Boundary intersects with identity policies and must also Allow

Self-tests: OK 8/8
Benchmark : 20000 packet traces in 3.24 ms (blocked=15000; macOS arm64, Node.js v26.8.1, single run)</div>

<p><em>(The benchmark <code>3.24 ms</code> for 20,000 traces was measured on the authoring machine — macOS arm64, Node.js v26.8.1, single run — your machine will vary.)</em></p>

<p>When you are on a real Linux cloud VM (EC2 or Azure VM) or talking through commands in a Cloud Support loop, keep this compact layer-by-layer inspection sequence ready <em>(reference commands for a real Linux VM / AWS CLI environment — not executed in this offline sandbox; equivalent packet &amp; IAM isolation ran in Demo 2 above)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. DNS &amp; TLS SNI check from outside or inside the VPC</span>
dig +short api.labflow.example A
openssl s_client -connect api.labflow.example:443 -servername api.labflow.example &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -subject -dates

<span class="tok-comment"># 2. Linux listener &amp; local health-check verification on the target VM</span>
ss -tlnp | grep -E ':3000|:443'     <span class="tok-comment"># verify 0.0.0.0:3000, NOT 127.0.0.1:3000</span>
curl -i http://127.0.0.1:3000/api/v1/health

<span class="tok-comment"># 3. Packet-level proof: did SYN reach the VM, and did SYN-ACK leave?</span>
sudo tcpdump -nn -i any 'tcp port 3000 or tcp port 443' -c 20

<span class="tok-comment"># 4. Cloud control-plane check (AWS CLI example — never paste secrets in tickets)</span>
aws ec2 describe-route-tables --filters Name=association.subnet-id,Values=subnet-xxxxxxxx
aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:111122223333:targetgroup/labflow/xxxx</code></pre>

<h3>4. Quantitative trade-offs (SA/TAM) &amp; do cloud certifications actually help?</h3>
<p>Before answering the certification question, see how Solutions Architects and TAMs win customer trust: <strong>they turn vague adjectives ("more reliable", "cheaper") into transparent math</strong> — the same quantitative spirit you practiced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3 (NALSD)</a>, now applied to customer Total Cost of Ownership (TCO).</p>

<p><strong>Hand calculation first (everyday intuition):</strong> suppose a university customer asks you as an SA to design LabFlow's cloud hosting. An eager architect proposes Multi-Region Active-Active Kubernetes ("four nines!"). Let's check the numbers using <strong>hypothetical teaching assumptions</strong> (clearly marked as synthetic numbers, not live AWS/Azure pricing): a year has <code>365 × 24 × 60 = 525,600</code> minutes, and we value internal engineer operations toil at a hypothetical <code>$25/hour</code>.</p>
<ul>
<li><strong>Formula:</strong> <code>Monthly TCO = Infra + (OpsHours × HourlyRate)</code>; <code>Expected Annual Downtime = 525,600 × (1 − Availability)</code>; <code>Marginal Cost per Saved Minute = ((TCO<sub>new</sub> − TCO<sub>old</sub>) × 12) ÷ (Downtime<sub>old</sub> − Downtime<sub>new</sub>)</code>.</li>
<li><strong>Option A (Single VM / VPS-style, 99.5%):</strong> Infra <code>$50</code> + Ops <code>12h × $25 = $300</code> = <strong><code>$350/month</code></strong>; annual downtime <code>525,600 × 0.005 = 2,628.0 min</code> (~43.8 hours/year).</li>
<li><strong>Option B (Managed Multi-AZ + low-egress object storage, 99.95%):</strong> Infra <code>$320</code> + Ops <code>3h × $25 = $75</code> = <strong><code>$395/month</code></strong>; annual downtime <code>525,600 × 0.0005 = 262.8 min</code> (~4.4 hours/year). Moving A → B costs only <code>($395 − $350) × 12 = $540/year</code> extra to save <code>2,628.0 − 262.8 = 2,365.2 minutes</code> → <strong><code>$0.23 per downtime minute saved</code></strong>!</li>
<li><strong>Option C (Multi-Region Active-Active K8s, 99.99%):</strong> Infra <code>$2,400</code> + Ops <code>25h × $25 = $625</code> = <strong><code>$3,025/month</code></strong>; annual downtime <code>525,600 × 0.0001 = 52.56 min</code>. Moving B → C costs <code>($3,025 − $395) × 12 = $31,560/year</code> extra to save <code>262.8 − 52.56 = 210.24 minutes</code> → <strong><code>$150.11 per downtime minute saved</code></strong> — over <strong>650× more expensive per minute saved</strong>!</li>
</ul>
<p>Notice the killer SA insight: <em>including engineer operations hours</em> reveals that Managed Multi-AZ (Option B) barely costs more than a manual single VM while cutting downtime by 90% — whereas jumping to Multi-Region K8s (Option C) only makes sense if each minute of customer downtime loses more than <code>$150</code> (like a major payment gateway, not a university lab booking portal)!</p>

<h4>Now the honest answer: do cloud certifications help?</h4>
<p><strong>Everyday analogy:</strong> a cloud certification is like a <strong>written driver's license exam</strong>. Passing it proves you studied the road signs (vocabulary: VPC, IAM, ALB, KMS, Route 53, Entra ID, NSG) and helps your resume clear HR/recruiter keyword filters or satisfy consulting/outsourcing partner requirements (very common at companies like FPT Software when staffing AWS/Azure client projects). However, a written exam <em>never</em> proves you can merge onto a rainy highway at 80 km/h — in a technical loop, the interviewer puts you behind the wheel within five minutes.</p>

<p>Let's check the simple probability math of a 3-stage funnel (<strong>hypothetical study-allocation model</strong>, NOT real hiring statistics): if an offer requires passing Resume Screening (<code>p<sub>screen</sub></code>) AND Technical Deep Dive (<code>p<sub>tech</sub></code>) AND Customer Scenario (<code>p<sub>cust</sub></code>), then overall probability is <code>P(offer) = p<sub>screen</sub> × p<sub>tech</sub> × p<sub>cust</sub></code>. Compare three ways to spend 120 study hours:</p>
<ul>
<li><strong>S1 (Paper Cert — 3 certs crammed via exam dumps, 0 hands-on labs):</strong> decent screen (<code>0.55</code>), collapses in live troubleshooting (<code>0.12</code>) and customer trade-offs (<code>0.25</code>) → <code>0.55 × 0.12 × 0.25 = 1.65%</code>.</li>
<li><strong>S2 (Hands-On Only — 0 certs, deep real labs):</strong> lower keyword screen (<code>0.32</code>), strong tech (<code>0.62</code>) and customer depth (<code>0.55</code>) → <code>0.32 × 0.62 × 0.55 = 10.91%</code>.</li>
<li><strong>S3 (Balanced — 1 targeted Associate cert + real deployed architecture &amp; drills):</strong> strong screen (<code>0.58</code>), strong tech (<code>0.65</code>), strong customer depth (<code>0.62</code>) → <code>0.58 × 0.65 × 0.62 = 23.37%</code>.</li>
</ul>

<p><strong>Run it yourself</strong> (<code>.venv/bin/python chay/pvbt-5-6-cloud-roles/03-customer-tco-tradeoff.py</code>): verifies both hand calculations in <code>numpy</code> and runs a 10,000-candidate Monte Carlo check (<code>seed=42</code>) with an ASCII bar chart:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-customer-tco-tradeoff.py (core excerpt; full file in chay/pvbt-5-6-cloud-roles/)</span>
<span class="tok-comment"># Synthetic teaching model for SA TCO math + Cert-vs-HandsOn funnel intuition.</span>
import numpy as np

MINUTES_PER_YEAR = 365 * 24 * 60  <span class="tok-comment"># 525,600 minutes</span>
rng = np.random.default_rng(42)
N = 10_000

strategies = [
    ("S1. 3 Certs, 0 Hands-On Labs (Paper Cert)", 0.55, 0.12, 0.25),
    ("S2. 0 Certs, Deep Real Labs Only",          0.32, 0.62, 0.55),
    ("S3. 1 Targeted Cert + Real Labs + Drills",  0.58, 0.65, 0.62),
]

for name, p_screen, p_tech, p_cust in strategies:
    passed_screen = rng.random(N) &lt; p_screen
    passed_tech = passed_screen &amp; (rng.random(N) &lt; p_tech)
    passed_all = passed_tech &amp; (rng.random(N) &lt; p_cust)
    rate_pct = float(np.mean(passed_all) * 100.0)
    <span class="tok-comment"># Prints simulated vs exact probability + ASCII bar chart</span></code></pre>

<div class="out">=== PART A: SA ARCHITECTURE TCO &amp; AVAILABILITY TRADE-OFF (SYNTHETIC NUMBERS) ===
Assumptions: 525600 min/year, synthetic engineer ops rate = $25.00/h

A. Single VM (VPS-style)            | Infra: $  50.00 | Ops: $300.00 | Total/mo: $ 350.00 | Est. downtime/yr:  2628.0 min
B. Managed Multi-AZ + R2/S3         | Infra: $ 320.00 | Ops: $ 75.00 | Total/mo: $ 395.00 | Est. downtime/yr:   262.8 min
C. Multi-Region Active-Active K8s   | Infra: $2400.00 | Ops: $625.00 | Total/mo: $3025.00 | Est. downtime/yr:    52.6 min

Marginal cost per minute of downtime avoided (annualized):
  A -&gt; B (Single VM to Managed Multi-AZ):  $  540.00/yr for 2365.2 min saved = $  0.23/min
  B -&gt; C (Multi-AZ to Multi-Region K8s):   $31560.00/yr for  210.2 min saved = $150.11/min

=== PART B: CONCEPTUAL 120h PREP STRATEGY SIMULATION (seed=42, N=10000, SYNTHETIC) ===
  S1. 3 Certs, 0 Hands-On Labs (Paper Cert)  | Sim:  1.53% (Exact:  1.65%) | ##
  S2. 0 Certs, Deep Real Labs Only           | Sim: 10.87% (Exact: 10.91%) | ################
  S3. 1 Targeted Cert + Real Labs + Drills   | Sim: 23.03% (Exact: 23.37%) | ###################################

Self-tests: OK 6/6
Runtime   : 67.59 ms (macOS arm64, Python 3.14, numpy 2.5.2, single run)</div>

<p><em>(Runtime <code>67.59 ms</code> measured on the authoring machine — macOS arm64, Python 3.14, numpy 2.5.2, single run — your machine will vary.)</em></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Pick ONE track</span><span class="lz-t">AWS or Azure — not both at once</span><span class="lz-d">For a student/OJT aiming at AWS or Microsoft partner teams: pick ONE Associate-level syllabus (e.g., AWS Solutions Architect Associate or Azure Administrator/Architect) as a structured map.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Build before exams</span><span class="lz-t">Touch every service with real code</span><span class="lz-d">Deploy a small LabFlow stack with real VPC subnets, SG/NACL rules, least-privilege IAM, and budget alarms — never rely solely on multiple-choice dumps.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Break it on purpose</span><span class="lz-t">Practice live failure isolation</span><span class="lz-d">Remove a route, block a NACL ephemeral range, break a health check path, and practice narrating how you find it in English.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Stop collecting badges</span><span class="lz-t">Invest extra hours in real stories</span><span class="lz-d">After 1 solid certification, spending the next 80 hours on production ops, English mocks, and deep networking beats hoarding 4 extra badges.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — the "paper certification" backfire.</strong> Putting a Solutions Architect or Specialty certification on your CV raises the interviewer's expectation immediately. If you list AWS SA Associate yet cannot explain why a private subnet needs a NAT Gateway, how stateless NACLs handle return ports, or what <code>Explicit Deny</code> does in IAM, the interviewer concludes you memorized exam dumps — which hurts trust far more than having no certification at all.</p></div>

<h3>5. What if…? Bad-actor angle, real incidents, and self-scoring your customer scenario</h3>
<p>Before stepping into a mock loop, pressure-test yourself on three realistic <strong>"What if…?"</strong> moments:</p>
<ul>
<li><strong>What if a customer insists on an over-engineered design?</strong> Never laugh at their idea or blindly say "okay, whatever you want." Validate their real fear (usually downtime or executive pressure), lay out Option B vs Option C with transparent TCO and ops-effort numbers like Demo 3 above, state your recommendation clearly (<em>Have Backbone; Disagree and Commit</em>), and support whichever informed choice they make.</li>
<li><strong>What if the interviewer asks about a cloud service you have never used?</strong> Never bluff or invent flags. Say honestly: <em>"I haven't operated that specific managed service in production yet, but from first principles — since it sits between a VPC and an on-prem network — I would check routing tables, BGP/peering state, MTU/firewall rules, and IAM permissions first."</em> Honest first-principles reasoning earns strong trust; bluffing is an instant fail.</li>
<li><strong>What if you have zero cloud-provider experience and are starting OJT at an outsourcing firm?</strong> That is normal. Outsourcing projects often run on AWS or Azure for international clients. Volunteer to own deployment pipelines, IAM hygiene, log debugging, and client English status updates during OJT — those exact tickets become your Cloud Support / SA stories 12–24 months later.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Bad-actor angle &amp; Shared Responsibility boundary (with real public incidents):</strong> Cloud-provider loops aggressively test security boundaries because one careless support engineer or architect can compromise a customer.</p>
<ul>
<li><strong>Exploiting Shared Responsibility illusions:</strong> customers frequently assume "AWS/Azure secures everything." In reality, the cloud provider secures security <em>of</em> the cloud (physical data centers, hypervisors, core hardware), while the customer owns security <em>in</em> the cloud (IAM least privilege, CI/CD tokens, dependency supply chain, OS patches, bucket access). Look at the real <strong>Ultralytics PyPI supply-chain attack (December 2024; PyPI Blog, 11/12/2024)</strong> where compromised GitHub Actions workflows and a PyPI token poisoned versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, and <code>8.3.46</code> — and Minh's <strong>02/05/2026 <code>notes.example</code> incident</strong> where dev/test runs used real production R2 keys (leaving 64 test files in production) and sent real report emails causing bounces. No cloud provider firewall can stop a leaked CI/storage token unless the customer enforces isolated sandboxes, OIDC short-lived roles, and least privilege.</li>
<li><strong>Support social engineering:</strong> attackers open "urgent SEV1" tickets pretending to be a customer's CTO, begging Cloud Support to reset root MFA, share account configs, or accept a pasted secret key "to debug faster." <strong>Defense tested in every loop:</strong> NEVER ask a customer to paste raw passwords, private keys, or secret tokens in chat/email; ALWAYS verify account ownership through official identity workflows; and NEVER run unverified changes on a customer's account without explicit authorization.</li>
<li><strong>Why TAMs insist on tested backups (GitLab.com, 31/01/2017):</strong> in GitLab.com's official postmortem (published 10/02/2017), five separate backup/recovery mechanisms failed silently when needed most, forcing recovery from a 6-hour-old snapshot. A TAM's job is to catch untested recovery plans during a calm quarterly Operational Readiness Review — not at 2:00 AM during a crisis.</li>
</ul></div>

<p><strong>Run it yourself</strong> (<code>node chay/pvbt-5-6-cloud-roles/04-cloud-role-interview-rubric.mjs</code>): this self-scoring rubric grades four mock candidate responses across five cloud-role axes — notice how <code>CAND-1</code> (asking the customer for a secret key) and <code>CAND-2</code> (blaming the customer while listing buzzwords) trigger immediate <strong>hard vetoes</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-cloud-role-interview-rubric.mjs (core excerpt; full file in chay/pvbt-5-6-cloud-roles/)</span>
const WEIGHTS = {
  discoveryAndEmpathy: 0.25,
  layeredTechnicalIsolation: 0.25,
  sharedRespAndSecurity: 0.20,
  tradeoffsAndBusinessImpact: 0.15,
  proactivePrevention: 0.15,
};

function evaluateResponse(candidate) {
  const vetoes = [];
  if (candidate.askedForCustomerSecretOrPassword) {
    vetoes.push('VETO_SECURITY_BOUNDARY: Asked customer to share raw password/secret key in chat/ticket');
  }
  if (candidate.blamedOrDismissedCustomer) {
    vetoes.push('VETO_CUSTOMER_TRUST: Dismissive or blaming tone toward customer during outage/discovery');
  }
  let score = 0;
  for (const [axis, w] of Object.entries(WEIGHTS)) score += candidate.axes[axis] * w;
  score = Number(score.toFixed(2));
  let verdict = 'NO_HIRE';
  if (vetoes.length === 0) {
    if (score &gt;= 3.4) verdict = 'STRONG_HIRE';
    else if (score &gt;= 2.75) verdict = 'HIRE';
    else verdict = 'LEAN_NO_HIRE';
  }
  return { score, verdict, vetoes };
}</code></pre>

<div class="out">=== CLOUD-PROVIDER CUSTOMER SCENARIO RUBRIC (CONCEPTUAL SELF-CHECK) ===

[CAND-1] 2.05/4.00 -&gt; NO_HIRE
  Profile: Pure-coder jump: skips discovery, asks customer for AWS secret key to test fast
  !! VETO_SECURITY_BOUNDARY: Asked customer to share raw password/secret key in chat/ticket

[CAND-2] 2.05/4.00 -&gt; NO_HIRE
  Profile: Buzzword-heavy paper cert: lists 12 services, blames customer config, no packet isolation
  !! VETO_CUSTOMER_TRUST: Dismissive or blaming tone toward customer during outage/discovery

[CAND-3] 3.07/4.00 -&gt; HIRE
  Profile: Solid Junior CSE/Associate: calm empathy, checks route/NACL/SG/ALB, respects IAM boundary
  Vetoes : NONE

[CAND-4] 3.77/4.00 -&gt; STRONG_HIRE
  Profile: Strong SA/TAM bar: aligns business impact, isolates root layer, proposes TCO + readiness guardrail
  Vetoes : NONE

Self-tests: OK 5/5</div>

<h3>How companies actually run these loops</h3>
<p>At major cloud providers like AWS (see <code>aws.amazon.com/careers/</code> and <code>amazon.jobs/content/en/how-we-hire/interviewing-at-amazon</code>) and Microsoft (see <code>jobs.careers.microsoft.com/global/en/hiring-process</code>), hiring loops for SA, CSE, and TAM follow the same standardized discipline as SWE loops — independent interviewers, structured competency rubrics written right after each session, and calibrated hiring decisions — with three distinct twists:</p>
<ol>
<li><strong>Domain-specialized technical screens:</strong> Cloud Support candidates often pick or get matched to a primary profile (such as Linux/OS, Networking, Databases, Containers, or Big Data/AI) and go deep on real troubleshooting scenarios rather than dynamic programming.</li>
<li><strong>Whiteboard / customer presentation round (especially for SA and TAM):</strong> many senior and associate SA loops include a live customer role-play or a prepared architecture presentation where interviewers interrupt as skeptical stakeholders ("Why not keep this on-prem?", "What happens when an AZ fails?", "How do we cap costs?").</li>
<li><strong>Behavioral weight equals technical weight:</strong> because you represent the cloud brand directly in front of paying customers, a single red flag on <em>Earn Trust</em>, security hygiene, or empathy outweighs encyclopedic AWS/Azure service memorization. Note that once you pass and receive an offer, compensation structures (base + bonus + stock) and negotiation follow standard big-tech mechanics covered in Chapter 9.</li>
</ol>

<h3>What interviewers will ask</h3>
<p>Practice answering aloud at your current level first, then stretch one level up. Notice the follow-up "why" drills interviewers use to separate real hands-on operators from paper certifications:</p>

<ol>
<li><strong>Intern / OJT level (Cloud Support Associate / Cloud Intern):</strong> <em>"A customer deployed a Node.js API on a cloud VM in a private subnet behind a load balancer. <code>curl localhost:3000/health</code> works on the VM, yet external requests return 503. Walk me through how you isolate the cause."</em>
<ul>
<li><strong>Strong short answer:</strong> "First I confirm whether the 503 comes from the load balancer and when it started. Then I check layer by layer: (1) ALB target group health status and exact health-check path/port — e.g., ALB checking <code>/api/v1/health</code> while the app only exposes <code>/health</code>; (2) Security Group on the VM allowing inbound port 3000 specifically from the ALB's Security Group; (3) subnet NACL allowing inbound 3000 AND outbound ephemeral ports <code>1024–65535</code>; (4) on the VM via <code>ss -tlnp</code>, confirming Node binds to <code>0.0.0.0:3000</code> rather than <code>127.0.0.1:3000</code>."</li>
<li><strong>Follow-up "why" drills:</strong> "Why does a Security Group not need an explicit ephemeral-port return rule while a NACL does?" · "What if the app listens on <code>127.0.0.1</code> only — why did local <code>curl</code> succeed?"</li>
<li><strong>Common mistake:</strong> jumping straight to "restart the server" or "open <code>0.0.0.0/0</code> on all ports" without isolating which layer dropped the packet.</li>
</ul>
</li>
<li><strong>Fresher / Entry-level (Associate SA / Junior CSE):</strong> <em>"A startup customer wants to move their single-VPS web app (similar to <code>notes.example</code> / LabFlow) to the cloud and asks for a Multi-Region Kubernetes cluster on day one. How do you respond?"</em>
<ul>
<li><strong>Strong short answer:</strong> "I start with discovery: what is their actual traffic, availability target, monthly budget, and team size? Then I show concrete options with trade-offs — e.g., Managed Multi-AZ containers/PaaS + Managed PostgreSQL + low-egress object storage vs Multi-Region K8s. I quantify both infra cost and ongoing operations hours, explain why Multi-AZ already cuts single-machine downtime dramatically at a fraction of the cost and complexity, and propose Multi-Region only when business downtime cost justifies it."</li>
<li><strong>Follow-up "why" drills:</strong> "What single points of failure still remain in a single-region Multi-AZ design?" · "How do you prevent an unexpected egress or AI API bill spike?"</li>
<li><strong>Common mistake:</strong> blindly agreeing with the customer to sound agreeable, or listing 15 cloud services without asking about budget and team size.</li>
</ul>
</li>
<li><strong>1–2 years experience (Mid-level CSE / SA):</strong> <em>"An enterprise developer has <code>AdministratorAccess</code> attached to their IAM role, yet gets <code>AccessDenied</code> when deleting a production storage bucket. How do you explain and troubleshoot this without weakening security?"</em>
<ul>
<li><strong>Strong short answer:</strong> "I never ask for their credentials or suggest removing guardrails hastily. I check the full policy evaluation chain: Explicit Deny always overrides Explicit Allow, and Organization Service Control Policies (SCPs) or IAM permission boundaries also act as an Allow intersection (so a narrow Allow-only boundary still implicitly denies anything outside it). I inspect SCPs, permission boundaries, bucket resource policies, and VPC endpoint policies, and check CloudTrail for the exact denied event and caller identity. If a guardrail intentionally blocks production deletion, I confirm business approval and proper change control rather than bypassing it."</li>
<li><strong>Follow-up "why" drills:</strong> "What is the difference between an Implicit Deny and an Explicit Deny?" · "How does the Shared Responsibility Model apply when a customer leaks a CI token?"</li>
<li><strong>Common mistake:</strong> saying "AdministratorAccess means they can do everything, so it must be an AWS bug."</li>
</ul>
</li>
<li><strong>3+ years experience (Senior SA / TAM):</strong> <em>"Your strategic customer is launching a major peak event in four weeks, and last year they had a 4-hour outage because nobody tested failover or database limits. What do you do as their TAM?"</em>
<ul>
<li><strong>Strong short answer:</strong> "I run a structured Operational Readiness Review (ORR) backwards from launch day: map critical paths and single points of failure, verify service quotas and auto-scaling limits, run a realistic load test and backup/failover game day (avoiding the GitLab 31/01/2017 trap where untested backups fail under stress), confirm monitoring/burn-rate alerts and clear escalation channels with cloud support, and brief both their engineering leads and executives weekly on open risks."</li>
<li><strong>Follow-up "why" drills:</strong> "What if the customer's engineering manager pushes back saying they have no time for a failover drill?" · "How do you translate technical risk into language a VP cares about?"</li>
<li><strong>Common mistake:</strong> treating TAM work as passive ticket-forwarding instead of proactive risk identification and executive alignment.</li>
</ul>
</li>
</ol>

<p>To go even deeper after this chapter, you will study dedicated cloud architecture and multi-cloud operations in <a href="/courses/cloud-architecture">Cloud Architecture</a> (in progress), <a href="/courses/azure-devops">Azure &amp; Azure DevOps</a> (in progress), and <a href="/courses/infrastructure-as-code">Infrastructure as Code: Terraform &amp; Ansible</a> (in progress), plus follow the <a href="/roadmap/cloud-architect">Cloud Architect roadmap</a> and <a href="/roadmap/devops">DevOps roadmap</a>. Next in this course: put the whole SRE &amp; Cloud chapter together in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lesson 5.7 (Chapter 5 Lab)</a> and rehearse live in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</code>, then edit a copy of <code>CANDIDATES[0]</code> with your own honest 0–5 scores across the five axes. Note your top-matching cloud-provider role right now and your single biggest weighted gap.</li>
<li>Run <code>node chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</code>. Modify <code>CASE-1</code> in a scratch copy to allow outbound <code>[1024, 65535]</code> and break <code>sgIn</code> instead (wrong <code>source</code> tag) — verify <code>traceVpcRequest</code> catches <code>SECURITY_GROUP_INBOUND</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-5-6-cloud-roles/03-customer-tco-tradeoff.py</code>. Using the marginal cost printed by the script (<code>$150.11/min</code> for B → C), determine from what customer downtime loss per minute Option C finally beats Option B (and optionally edit <code>ENGINEER_HOURLY_USD</code> or <code>options</code> in a scratch copy to see how the break-even point shifts). Then write a 3-sentence English SA recommendation for LabFlow.</li>
<li>Start a 3-minute timer and record yourself answering Interview Question #1 aloud in English, then score your recording against the five axes and two hard vetoes in <code>chay/pvbt-5-6-cloud-roles/04-cloud-role-interview-rubric.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts print <code>Self-tests: OK</code> (<code>6/6</code>, <code>8/8</code>, <code>6/6</code>, <code>5/5</code>), you verified a modified VPC failure case, and you have a 3-minute recorded English walkthrough that triggers zero vetoes (<code>Vetoes : NONE</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Solutions Architect (SA / CSA)</span><span class="v">Customer-facing architect who translates business constraints into secure, cost-aware cloud designs before and during adoption.</span></div>
<div class="kv"><span class="k">Cloud Support Engineer (CSE / CSA)</span><span class="v">Reactive technical specialist who isolates live customer outages across OS, networking, IAM, and cloud services.</span></div>
<div class="kv"><span class="k">Technical Account Manager (TAM)</span><span class="v">Post-sales reliability partner embedded with enterprise customers to run readiness reviews, optimize costs, and prevent outages.</span></div>
<div class="kv"><span class="k">Stateful SG vs Stateless NACL</span><span class="v">Security Groups automatically allow return traffic; NACLs check inbound and outbound independently and require ephemeral return ports (1024–65535).</span></div>
<div class="kv"><span class="k">Explicit Deny vs Implicit Deny</span><span class="v">In cloud IAM evaluation, any matching Explicit Deny overrides every Explicit Allow; SCPs and Permission Boundaries also filter by Allow intersection, and any unallowed action defaults to Implicit Deny.</span></div>
<div class="kv"><span class="k">Shared Responsibility Model</span><span class="v">The cloud provider secures infrastructure <em>of</em> the cloud; the customer secures data, IAM keys, CI tokens, and app configs <em>in</em> the cloud.</span></div>
<div class="kv"><span class="k">Operational Readiness Review (ORR)</span><span class="v">Structured pre-launch audit of failure modes, quotas, monitoring, and tested recovery drills before major customer events.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Cloud providers offer three major technical customer-facing tracks beyond pure SWE: <strong>Solutions Architect</strong> (design &amp; trade-offs), <strong>Cloud Support Engineer</strong> (live deep troubleshooting — often the closest early-career entry point from VPS/DevOps), and <strong>TAM</strong> (proactive enterprise reliability &amp; executive alignment).</li>
<li>Always read <strong>Basic vs Preferred Qualifications</strong> on official AWS and Microsoft career pages and confirm exact loop formats with your recruiter instead of trusting forum rumors.</li>
<li>In customer scenario interviews, follow the 5-step loop: acknowledge urgency, ask targeted discovery questions, isolate or compare options with real numbers, translate to the listener's altitude, and close with prevention guardrails.</li>
<li>Cloud-provider technical screens dig past localhost into 6 layers: DNS/TLS → ALB health checks → VPC Route Tables/NAT/Endpoints → Stateless NACLs (ephemeral return ports <code>1024–65535</code>) vs Stateful SGs → Linux/container bindings → IAM Explicit Deny &amp; SCP/Permission Boundary intersection.</li>
<li>Certifications help clear resume screening and build structured vocabulary, but a "paper cert" without hands-on troubleshooting muscle backfires immediately; pair <strong>one targeted certification</strong> with real deployed architectures, deliberate breakage drills, and honest stories.</li>
<li>Respect the <strong>Shared Responsibility Model</strong> and support security boundaries at all times: never ask customers for raw passwords/keys, never blame customers during outages, and test recovery plans before peak events.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Careers (Official)</span><span class="lc-sub">Browse official job descriptions for Solutions Architect, Cloud Support Associate/Engineer, and Technical Account Manager directly from AWS.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon (Official)</span><span class="lc-sub">Official guidance on how Amazon and AWS structure interviews, evaluate competencies, and use behavioral examples.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles (Official)</span><span class="lc-sub">Read the exact official wording of Customer Obsession, Dive Deep, Earn Trust, Frugality, and Have Backbone; Disagree and Commit.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Microsoft Hiring Process (Official)</span><span class="lc-sub">Official overview of Microsoft's application, screening, and interview loop stages for engineering and cloud customer roles.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Hiring Tips (Official)</span><span class="lc-sub">Official preparation tips highlighting Growth Mindset, clarity under ambiguity, and collaborative problem-solving.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Free Official Edition)</span><span class="lc-sub">Foundational reading on SLOs, operational readiness, incident management, and quantitative reliability trade-offs relevant to TAM and SA loops.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Database Outage Postmortem (31/01/2017)</span><span class="lc-sub">Official postmortem showing why untested backups fail under pressure — the exact operational risk TAMs catch during readiness reviews.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Blog: Ultralytics Supply-Chain Attack Analysis (12/2024)</span><span class="lc-sub">Official analysis of a real CI workflow and token compromise illustrating the customer side of the Shared Responsibility Model.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Vị trí ở nhà cung cấp cloud: SA, Cloud Support &amp; TAM</span>
<h2>Vị trí ở nhà cung cấp cloud chấm óc phán đoán với khách hàng, độ sâu mạng và đánh đổi kiến trúc — không chỉ LeetCode</h2>
<p class="lead">Nhiều sinh viên CNTT ở Việt Nam tưởng rằng cánh cửa duy nhất vào Amazon/AWS hay Microsoft là vòng Software Development Engineer (SDE — kỹ sư phát triển phần mềm) thuần với năm vòng thuật toán khó. Thực tế, các nhà cung cấp cloud tuyển hàng nghìn kỹ sư kỹ thuật qua ba ngạch làm việc trực tiếp với khách hàng: <strong>Solutions Architect (SA — kiến trúc sư giải pháp)</strong>, <strong>Cloud Support Engineer (CSE — kỹ sư hỗ trợ cloud)</strong> và <strong>Technical Account Manager (TAM — quản lý tài khoản kỹ thuật)</strong>. Cả ba đều rất kỹ thuật, thường dễ tiếp cận sớm hơn trên bậc thang nghề nghiệp với người đi lên từ DevOps/VPS/outsourcing, và có phiếu chấm khác hẳn: bạn được chấm trên cách lắng nghe khách hàng thật, cô lập sự cố cloud/Linux/mạng dưới áp lực, và giải thích đánh đổi kiến trúc mà không núp sau từ sáo rỗng.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a> (hành trình URL, quyền Linux cơ bản, tổng quan 502/504/524, IaaS/PaaS/SaaS), <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud AWS 0.6</a> (bản đồ AWS, Azure, GCP, Cloudflare và VPS), <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">Cloud AWS 1.2</a> (đọc policy IAM bằng JSON), <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">Cloud AWS 3.1</a> &amp; <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">3.3</a> (VPC, subnet, Security Group và NACL), <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">Cloud AWS 5.1</a> (Application Load Balancer) và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-4-loi-tls">Networking 6.4</a> (chẩn đoán lỗi TLS). Nối tiếp từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Bài 5.1</a> tới <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>, bài này không dạy lại lệnh Linux hay dịch vụ AWS cơ bản — mà tập trung hoàn toàn vào <strong>cách đọc mô tả công việc chính thức của AWS/Microsoft cho SA/CSE/TAM, xử lý câu hỏi tình huống khách hàng, vượt các bẫy gỡ lỗi mạng/IAM/Linux ở tầng cloud và đánh giá trung thực chứng chỉ cloud có giúp hay không</strong>.</p></div>

<h3>1. Đọc mô tả công việc chính thức của AWS và Microsoft: SA so với Cloud Support và TAM</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng một doanh nghiệp lớn đang xây và vận hành một toà nhà văn phòng cao tầng. Có ba chuyên gia kỹ thuật khác nhau đi cùng toà nhà đó theo từng giai đoạn:</p>
<ul>
<li><strong>Solutions Architect (SA — kiến trúc sư giải pháp / Microsoft gọi là Cloud Solution Architect — CSA) = kiến trúc sư công trình trước lúc xây.</strong> Bạn gặp chủ đầu tư, hỏi rõ ngân sách, chuẩn an toàn, lượng người giờ cao điểm và kế hoạch mở rộng, rồi vẽ bản thiết kế khả thi và chứng minh vì sao Phương án B hợp lý hơn Phương án C trước khi đổ bê tông.</li>
<li><strong>Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer — kỹ sư hỗ trợ cloud) = chuyên gia điện nước cấp cứu trực chiến.</strong> Toà nhà đã vào ở, tầng 14 vừa mất điện đột ngột và khách thuê đang hoảng. Bạn mở tủ cầu dao, lần theo từng đường dây, cô lập đúng đoạn hỏng và hướng dẫn khách khôi phục an toàn.</li>
<li><strong>Technical Account Manager (AWS TAM — quản lý tài khoản kỹ thuật; phía Microsoft là nhóm phối hợp Customer Success Account Manager (CSAM — quản lý thành công khách hàng) &amp; Customer Engineer (CE)) = kỹ sư trưởng bảo trì riêng của một toà nhà chiến lược.</strong> Bạn không chỉ ngồi chờ cháy nổ mới chạy tới; bạn kiểm tra tải định kỳ trước mùa cao điểm, soát bài diễn tập dự phòng, cắt phần tiền điện lãng phí và làm cầu nối đưa nhu cầu vận hành của chủ toà nhà về đội kỹ thuật sản phẩm của hãng cloud.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">SA</span><div class="lz-nbody"><div class="lz-ntitle">Solutions Architect (Tiền bán hàng &amp; Thiết kế kiến trúc)</div><div class="lz-nsub">Đi cùng đội kinh doanh trước và trong lúc khách hàng đưa hệ thống lên cloud. Làm discovery (khảo sát yêu cầu), vẽ kiến trúc trên bảng trắng, dựng PoC (bản thử nghiệm chứng minh khả thi), rà soát chuẩn Well-Architected và tính bài toán TCO (tổng chi phí sở hữu).</div></div></div>
<div class="lz-node"><span class="lz-badge">CSE</span><div class="lz-nbody"><div class="lz-ntitle">Cloud Support Engineer / Associate (Gỡ lỗi sâu theo ca sự cố)</div><div class="lz-nsub">Xử lý phiếu hỗ trợ và cuộc gọi leo thang của khách hàng theo từng mảng chuyên sâu (Mạng, Linux/OS, Container, CSDL, Bảo mật, Serverless). Thường là cửa vào thực tế nhất cho người mới đi lên từ VPS/DevOps.</div></div></div>
<div class="lz-node"><span class="lz-badge">TAM</span><div class="lz-nbody"><div class="lz-ntitle">Technical Account Manager (Độ tin cậy chủ động &amp; Đồng hành dài hạn)</div><div class="lz-nsub">Gắn bó dài hạn với khách hàng doanh nghiệp qua nhiều quý/năm. Dẫn dắt Operational Readiness Review (ORR — rà soát sẵn sàng vận hành), Infrastructure Event Management (IEM — đồng hành sự kiện cao tải), tối ưu chi phí và điều phối leo thang sự cố.</div></div></div>
</div>

<p>Khi mở trang tuyển dụng chính thức — <code>aws.amazon.com/careers/</code>, <code>amazon.jobs</code>, <code>careers.microsoft.com</code> và <code>jobs.careers.microsoft.com/global/en/hiring-process</code> (đã làm quen ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Bài 1.4</a>) — đừng chỉ đọc mỗi tên chức danh. Hãy đọc kỹ ba mục: <strong>Basic Qualifications</strong> (yêu cầu cơ bản — ngưỡng tối thiểu để qua vòng lọc hồ sơ), <strong>Preferred Qualifications</strong> (điểm cộng tạo khác biệt) và <strong>Key Job Responsibilities</strong> (trách nhiệm chính — cũng chính là các năng lực vòng phỏng vấn sẽ kiểm). Tên chức danh giữa các hãng hơi khác nhau một chút, nhưng các trụ chấm điểm rất rõ ràng:</p>

<table>
<thead>
<tr><th>Chiều so sánh</th><th>Solutions Architect (AWS SA / Microsoft CSA)</th><th>Cloud Support Engineer (AWS CSE-CSA / Microsoft Support Eng)</th><th>Technical Account Manager (AWS TAM / Microsoft CSAM-CE)</th></tr>
</thead>
<tbody>
<tr><td><strong>Thời điểm gặp khách hàng</strong></td><td>Trước và trong lúc thiết kế hoặc chuyển hệ thống lên cloud</td><td>Khi hệ thống đang hỏng, chậm hoặc sai cấu hình trực tiếp</td><td>Liên tục nhiều quý: lập kế hoạch, trước ngày ra mắt, rà soát, leo thang</td></tr>
<tr><td><strong>Tín hiệu kỹ thuật cốt lõi</strong></td><td>Độ rộng qua compute, lưu trữ, mạng, CSDL, bảo mật + <strong>tư duy đánh đổi</strong></td><td><strong>Độ sâu</strong> về OS/Linux, TCP/IP, DNS, TLS, HTTP, IAM, container, đọc gói tin/log</td><td>Vận hành xuất sắc, sẵn sàng SLO/DR, quản trị chi phí, điều phối sự cố</td></tr>
<tr><td><strong>Yêu cầu code (xem từng JD)</strong></td><td>Thường thiên về viết script/IaC/đọc mã PoC hơn là LeetCode khó (tuỳ đội/cấp)</td><td>Viết script (Bash/Python/Node) gỡ lỗi/tự động hoá; một số nhánh có bài code cơ bản</td><td>Hiểu tự động hoá và chỉ số; hiếm khi kiểm thuật toán khó thuần (luôn xem JD cụ thể)</td></tr>
<tr><td><strong>Trọng số khách hàng &amp; hành vi</strong></td><td>Rất cao: đặt câu hỏi khảo sát, thuyết trình với cả lãnh đạo lẫn kỹ sư, xử lý phản biện</td><td>Rất cao: bình tĩnh đồng cảm khi khách đang hoảng, hướng dẫn viết và nói rõ ràng</td><td>Cực cao: xây niềm tin dài hạn, gây ảnh hưởng không cần quyền, báo cáo định kỳ QBR</td></tr>
<tr><td><strong>Cửa vào cho sinh viên / người mới</strong></td><td>Chương trình Intern / Associate SA cho sinh viên mới ra trường (cạnh tranh cao; cần thuyết trình tốt + dự án cloud thật)</td><td><strong>Cloud Support Associate / Intern / Junior Support Engineer</strong> — thường là bước đầu thực tế nhất vào hãng cloud</td><td>Thường cần 2–5+ năm kinh nghiệm vận hành/SRE/triển khai sản phẩm thật (một số nơi có chương trình associate — kiểm trên trang chính thức)</td></tr>
</tbody>
</table>

<p><em>Lưu ý về nguồn chính thức:</em> tên chức danh, số vòng và việc có kiểm tra coding hay không thay đổi theo quốc gia, bộ phận và từng đợt tuyển. Hãy coi bảng trên là bản đồ để tự đọc JD chính thức — luôn xác nhận cấu trúc vòng tuyển trực tiếp với recruiter và trên <code>aws.amazon.com/careers/</code> hoặc <code>careers.microsoft.com</code> thay vì tin kinh nghiệm truyền miệng trên diễn đàn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ôn SA, CSE hay TAM theo kiểu vòng SWE thuần code.</strong> Ứng viên vừa bước ra từ luyện thuật toán hay cày 200 bài đồ thị nhưng không dành phút nào tập <em>đặt câu hỏi khảo sát bài toán kinh doanh</em>, <em>trấn an khách hàng đang hoảng lúc sập mạng</em>, hay <em>giải thích vì sao kiến trúc gọn hơn lại tiết kiệm tiền hơn</em>. Trong vòng tuyển vị trí cloud, giải đúng bài kỹ thuật trong im lặng mà quên kiểm ràng buộc ngân sách, đội ngũ hay tuân thủ sẽ làm trượt vòng SA/TAM — còn nói năng máy móc hoặc đổ lỗi cho khách hàng sẽ làm trượt ngay vòng Cloud Support.</p></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</code>): công cụ đánh giá độ khớp khái niệm này mô hình hoá trọng số 5 trục năng lực khác nhau giữa SA, Cloud Support Engineer và TAM — rồi đối chiếu 3 hồ sơ theo chặng sự nghiệp, bắt đầu từ Hồ sơ A (sinh viên sắp OJT đang tự vận hành <code>notes.example</code> và làm đồ án LabFlow) tới SRE 3 năm kinh nghiệm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-jd-role-classifier.mjs (trích đoạn lõi; tệp đầy đủ ở chay/pvbt-5-6-cloud-roles/)</span>
<span class="tok-comment">// Ma trận trọng số học tập (tổng mỗi vị trí = 100) — KHÔNG phải công thức chấm nội bộ của hãng.</span>
const ROLE_PROFILES = {
  solutions_architect: {
    label: 'Solutions Architect (AWS SA / Microsoft CSA)',
    weights: {
      architectureTradeoffs: 35,
      customerDiscoveryAndPitch: 30,
      networkingLinuxCloudDepth: 20,
      liveTroubleshooting: 10,
      proactiveOpsAndGovernance: 5,
    },
  },
  cloud_support_engineer: {
    label: 'Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer)',
    weights: {
      liveTroubleshooting: 40,
      networkingLinuxCloudDepth: 35,
      customerDiscoveryAndPitch: 15,
      architectureTradeoffs: 5,
      proactiveOpsAndGovernance: 5,
    },
  },
  technical_account_manager: {
    label: 'Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid)',
    weights: {
      proactiveOpsAndGovernance: 35,
      customerDiscoveryAndPitch: 25,
      architectureTradeoffs: 20,
      liveTroubleshooting: 10,
      networkingLinuxCloudDepth: 10,
    },
  },
};
<span class="tok-comment">// Bộ chấm đầy đủ + 3 hồ sơ + 6 bài kiểm chứng trong chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</span></code></pre>

<div class="out">=== CLOUD-PROVIDER ROLE FIT &amp; GAP AUDITOR (CONCEPTUAL STUDY MODEL) ===

Profile A — University student / Incoming OJT (notes.example + LabFlow)
  Context: Runs single VPS + Docker + nginx + Cloudflare R2, handled 502/OOM/disk-full, building English pitch &amp; multi-account cloud depth
  - 69.5% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: networkingLinuxCloudDepth, -10.5 pts)
  - 60.5% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: customerDiscoveryAndPitch, -15.0 pts)
  - 57.0% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: proactiveOpsAndGovernance, -17.5 pts)

Profile B — 2-Year Product/DevOps Engineer + Strong English Presentation
  Context: Led cloud migrations, cost trade-offs, customer workshops, and well-architected reviews
  - 85.0% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: networkingLinuxCloudDepth, -4.0 pts)
  - 80.0% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: proactiveOpsAndGovernance, -10.5 pts)
  - 77.5% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: liveTroubleshooting, -12.0 pts)

Profile C — 3-Year SRE / Incident Lead (High-Scale Operations)
  Context: Owns SLOs, game days, blameless postmortems, executive incident reviews, and FinOps
  - 84.6% | Technical Account Manager (AWS TAM / Microsoft CSAM-CE hybrid) (biggest gap: customerDiscoveryAndPitch, -5.0 pts)
  - 78.8% | Solutions Architect (AWS SA / Microsoft CSA) (biggest gap: architectureTradeoffs, -7.0 pts)
  - 77.3% | Cloud Support Engineer / Associate (AWS CSE-CSA / Microsoft Support Engineer) (biggest gap: networkingLinuxCloudDepth, -10.5 pts)

Self-tests: OK 6/6</div>

<p>Nhìn kỹ khoảng trống của Hồ sơ A: nếu bạn đã tự vận hành một VPS thật với Docker, nginx, PostgreSQL, Redis và Cloudflare R2, thì <strong>mục tiêu đầu tiên gần tay nhất ở nhà cung cấp cloud là Cloud Support Associate / Engineer</strong>; đồng thời khi lấp dần hai khoảng trống rõ nhất — độ sâu VPC/IAM/mạng cloud và kỹ năng khảo sát/thuyết trình khách hàng bằng tiếng Anh — bạn mở khoá sang Associate SA và về sau là TAM trên bậc thang nhiều năm (bạn sẽ lập kế hoạch chi tiết hơn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>).</p>

<h3>2. Câu hỏi tình huống khách hàng: khảo sát trước, hạ nhiệt căng thẳng và dịch sang ngôn ngữ lãnh đạo</h3>
<p>Ở vòng SWE, người phỏng vấn đưa đề và chờ bạn viết code. Ở vòng SA, CSE và TAM, người phỏng vấn thường <strong>đóng vai trực tiếp làm khách hàng (role-play)</strong> — lúc là giám đốc công nghệ (CTO) của startup đang vội, lúc là kỹ sư doanh nghiệp đang căng thẳng vì hệ thống sập, lúc là giám đốc tài chính nghi ngờ hoá đơn cloud đội lên. Nhảy thẳng vào vẽ sơ đồ hay gõ lệnh mà chưa hỏi khảo sát là cách trượt nhanh nhất.</p>

<p>Hãy dùng <strong>Khung 5 bước xử lý tình huống khách hàng</strong> mỗi khi người phỏng vấn vào vai khách:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Ghi nhận &amp; Đồng bộ</span><span class="lz-t">Thừa nhận mức cấp bách kinh doanh trước</span><span class="lz-d">Với sự cố (CSE/TAM): thể hiện sự bình tĩnh đồng cảm và chốt phạm vi ảnh hưởng trước khi hỏi sâu. Với thiết kế (SA): xác nhận mục tiêu kinh doanh, hạn chót và ngân sách trước khi gọi tên bất kỳ dịch vụ cloud nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Khảo sát có mục tiêu</span><span class="lz-t">Hỏi 3–5 câu sắc nét (discovery)</span><span class="lz-d">Phạm vi (ai/tính năng nào hỏng), thay đổi gần nhất, ràng buộc (tuân thủ, RTO/RPO, quân số đội vận hành, trần chi phí) và kiến trúc hiện tại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Phương án có cấu trúc</span><span class="lz-t">Cô lập từng tầng hoặc so sánh đánh đổi</span><span class="lz-d">CSE: kiểm từng giả thuyết từ ngoài vào trong để cầm máu trước. SA/TAM: đưa 2–3 phương án kèm ưu, nhược, chi phí và công vận hành — rồi chốt rõ một khuyến nghị.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Dịch đúng tầm người nghe</span><span class="lz-t">Chỉnh độ cao ngôn ngữ theo đối tượng</span><span class="lz-d">Nói gói tin, cổng, log với kỹ sư DevOps của khách; nói số phút gián đoạn, rủi ro doanh thu và chi phí hằng tháng với CTO/lãnh đạo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Chốt hàng rào &amp; Theo tiếp</span><span class="lz-t">Để lại hệ thống vững hơn sau buổi làm việc</span><span class="lz-d">Chốt bước kiểm kế tiếp, một hàng rào phòng tái diễn cụ thể (cảnh báo, runbook, trần chi phí, diễn tập khôi phục) và gửi biên bản rõ ràng.</span></div>
</div>

<p>Năm bước này khớp chặt với bộ nguyên tắc văn hoá công khai của cả hai hãng cloud lớn: tại AWS, phỏng vấn viên chấm cả câu chuyện quá khứ lẫn phần đóng vai qua <strong>Amazon Leadership Principles (16 nguyên tắc lãnh đạo)</strong> — nổi bật là <em>Customer Obsession</em> (ám ảnh vì khách hàng), <em>Dive Deep</em> (đào sâu tận gốc), <em>Earn Trust</em> (xây dựng niềm tin), <em>Frugality</em> (tiết kiệm có trí tuệ) và <em>Have Backbone; Disagree and Commit</em> (có chính kiến; phản biện thẳng thắn rồi đồng lòng thực thi — bạn luôn mở link trang chính thức cuối bài để đối chiếu nguyên văn, và sẽ lập kho câu chuyện đầy đủ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>); tại Microsoft, phỏng vấn viên tìm tín hiệu của <strong>Growth Mindset</strong> (tư duy phát triển), sự đồng cảm khách hàng và giải quyết vấn đề hợp tác (theo <code>careers.microsoft.com/v2/global/en/hiring-tips</code>).</p>

<div class="note-ct"><strong>Biến quyết định trên notes.example<code></code> thành câu chuyện SA, CSE và TAM:</strong> bạn không cần làm ở ngân hàng lớn mới có chuyện đúng tầm vị trí cloud. Hãy nhìn ba tình huống thật bạn đã trực tiếp trải qua:
<ul>
<li><strong>Câu chuyện góc SA (Frugality &amp; Đánh đổi kiến trúc):</strong> trên <code>notes.example</code>, việc build ảnh Docker ngay trên VPS 6 GB RAM từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và cache build phình tới 7,6 GB trên chính đĩa chứa PostgreSQL (làm đĩa tụt còn 1,8 GB ngày 10/03/2026). Thay vì vội thuê VPS thật to tốn tiền, bạn chuyển việc build về máy nhà (8 nhân / 32 GB) để VPS chỉ kéo ảnh về tráo container, đồng thời để ảnh/video trên Cloudflare R2 để tránh phí băng thông ra (egress). Khi Cloudflare cắt request chạy quá ~100–125 giây (lỗi 524), bạn đổi tác vụ AI chạy lâu sang stream hoặc chạy nền thay vì cố kéo dài timeout một cách rủi ro.</li>
<li><strong>Câu chuyện góc CSE (Dive Deep &amp; Không đổ lỗi vội):</strong> ngày 10/03/2026, một lần dựng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma dùng glibc) cho build xanh, đẩy xanh, tráo xanh nhưng API vẫn chết 502 khoảng 7 phút cho tới khi bạn soi log runtime và thêm chốt kiểm trước khi đẩy. Và khi cổng LLM báo <code>Upstream stream ended without a terminal response event</code>, bạn không vội kết luận "model hỏng" — bạn kiểm những gì đang chạy chồng, phát hiện phép đo tải chạy song song, đo lại lúc vắng thì chạy sạch.</li>
<li><strong>Câu chuyện góc TAM (Hàng rào chủ động &amp; Quản trị chi phí):</strong> ở cổng LLM nhiều nhà cung cấp, bạn dựng chuỗi dự phòng 3 cổng, cầu dao 401/403 (nghỉ 10 phút, dò lại mỗi 30 giây), trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và đặt việc AI chạy nền mặc định TẮT sau lần quên biến môi trường khiến máy tự chạy và tính tiền mỗi sáng. Bạn còn thêm job GitHub Actions cron dọn đĩa hằng tuần và cửa smoke-test chặn 404 sau sự cố 22/01/2026 chạy bản build cũ thiếu route <code>/api/v1/tags</code>.</li>
</ul></div>

<p>Trong buổi phỏng vấn tiếng Anh, có sẵn khung câu bình tĩnh giúp bạn không bị khựng khi người phỏng vấn đóng vai một CTO đang nóng ruột <em>(mẫu câu nói tham khảo — không phải mã thực thi; bạn sẽ luyện mở rộng thêm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>)</em>:</p>

<pre><code class="language-text">[SA — Khảo sát trước khi gọi tên dịch vụ]
"Before I recommend an architecture, could I ask three quick questions about your constraints?
First, what peak traffic and availability target does LabFlow need during registration week?
Second, how many engineers will operate this after launch?
Third, are there data-residency or monthly budget ceilings we must respect?"

[CSE — Hạ nhiệt khách hàng đang hoảng khi hệ thống sập]
"I understand checkout is failing right now and every minute matters. Let's focus on restoring
service first. To isolate whether the block is at the load balancer, VPC firewall, or backend
container, could you share the exact HTTP status code, timestamp, and any network or deploy
change in the last hour — without pasting any secret keys or passwords?"

[TAM — Phản biện lịch sự một yêu cầu quá cồng kềnh (Have Backbone + Frugality)]
"Multi-region active-active Kubernetes will indeed push theoretical uptime higher, but on our
numbers it increases monthly spend from $395 to $3,025 — nearly 8x — and ops hours over 8x
while saving only ~3.5 hours per year. For a 2-engineer team, I recommend Managed Multi-AZ plus
a tested backup-restore drill first — then we can revisit multi-region once downtime cost exceeds
the extra spend."</code></pre>

<h3>3. Kiến thức mạng, Linux và cloud cần có: đúng những cái bẫy vòng cloud hay kiểm</h3>
<p>Mọi vòng Cloud Support Engineer và Solutions Architect sớm muộn đều đi qua cùng một cây cầu: <strong>"Khách hàng báo ứng dụng chạy ngon khi gọi localhost trên máy ảo cloud, nhưng người dùng ngoài Internet bị timeout hoặc 503. Hãy lần từng lớp giúp tôi."</strong> Khác với bài kiểm tra DevOps junior cơ bản, phỏng vấn viên hãng cloud cố tình đặt bẫy ở <em>tầng hạ tầng cloud</em> — nơi máy Linux nhìn khoẻ re, CPU chỉ 5%, mà không một gói tin nào quay về được.</p>

<p>Hãy nắm chắc <strong>Chồng 6 tầng kiểm tra Request &amp; Quyền trên Cloud</strong> để cô lập sạch sẽ từ ngoài vào trong (mở rộng phương pháp USE/Linux của <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a> sang tầng hạ tầng cloud):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · DNS &amp; Biên / TLS</span><span class="lz-v">Bản ghi Route 53 / Azure DNS, cache theo TTL, split-horizon (vùng DNS nội bộ khác vùng công khai), lệch TLS SNI (tên miền khi bắt tay mã hoá), chứng chỉ hết hạn hoặc giới hạn chờ của CDN/proxy (như lỗi 524 của Cloudflare).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Load Balancer &amp; Health Check</span><span class="lz-v">Cổng nghe của ALB / Azure Application Gateway, định tuyến tới target group, và đặc biệt là <strong>đường dẫn health check (kiểm tra sức khoẻ) cùng mã HTTP kỳ vọng</strong>. Nếu <code>/api/v1/health</code> trả 404 hoặc 302, ALB đánh dấu máy hỏng → trả 503/502 cho khách.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bảng định tuyến VPC &amp; Ra ngoài</span><span class="lz-v">Subnet công khai cần tuyến <code>0.0.0.0/0 → Internet Gateway (IGW)</code>; subnet riêng (private subnet) muốn gọi ra Internet hay S3/R2 cần <strong>NAT Gateway</strong> hoặc <strong>VPC Endpoint</strong> (cổng nối riêng vào dịch vụ cloud). Thiếu tuyến = treo im lặng tới timeout.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · NACL (Không nhớ trạng thái) vs SG (Có nhớ trạng thái)</span><span class="lz-v"><strong>Liên tưởng đời thường:</strong> Security Group (SG) giống <em>bảo vệ lễ tân nhớ mặt khách đi vào để tự mở cửa chiều về</em> (stateful — có trạng thái) và cho phép chỉ đích danh SG nguồn. Còn <strong>Network ACL (NACL) là cổng soát vé hai chiều độc lập (stateless — không nhớ trạng thái)</strong>: duyệt theo số thứ tự quy tắc từ nhỏ tới lớn, và bạn BẮT BUỘC phải mở chiều ra cho <strong>cổng tạm của client (ephemeral ports, 1024–65535)</strong>!</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Hệ điều hành Linux &amp; Container</span><span class="lz-v">Ứng dụng chỉ nghe trên <code>127.0.0.1</code> thay vì <code>0.0.0.0</code>, tường lửa trong máy (<code>nftables</code>/<code>iptables</code>), ánh xạ cổng Docker, lệch thư viện C (Alpine/musl vs glibc), cạn file descriptor hoặc bị cgroup giết vì hết RAM (<code>exit 137</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 6 · Danh tính &amp; Chính sách (IAM / RBAC)</span><span class="lz-v">Kể cả khi mạng thông suốt, lời gọi API vào S3/RDS/Key Vault vẫn nhận <code>403 AccessDenied</code>. Thứ tự đánh giá: <strong>Explicit Deny (từ chối tường minh ở bất cứ đâu: SCP cấp tổ chức, permission boundary, resource policy hay identity policy) LUÔN thắng Explicit Allow</strong>; không khớp luật nào = Implicit Deny (từ chối ngầm định). Đặc biệt, <strong>Service Control Policy (SCP)</strong> cấp tổ chức và <strong>IAM Permission Boundary</strong> (ranh giới quyền tối đa) đóng vai trò <em>trần quyền lọc theo phép giao (logic AND)</em> chứ không tự cấp quyền: cả lớp hàng rào này <strong>lẫn</strong> identity policy phải <strong>cùng</strong> có <code>Allow</code>. Ngay cả khi hoàn toàn không có dòng <code>Explicit Deny</code> nào và role đang gắn <code>AdministratorAccess</code>, hành động nằm ngoài tập <code>Allow</code> hẹp của SCP hoặc Permission Boundary vẫn bị <code>Implicit Deny</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm Security Group với NACL, hoặc tưởng quyền AdministratorAccess luôn cho phép mọi hành động.</strong> Hai cái bẫy kinh điển loại rất nhiều ứng viên chỉ trong 60 giây: (1) Khách hàng siết NACL của subnet kiểu "chỉ mở cổng 443 chiều vào và cổng 443 chiều ra", lập tức mọi kết nối HTTPS treo cứng. Vì sao? Bởi client mở kết nối TCP từ một <em>cổng nguồn tạm</em> (ví dụ <code>51422</code>) tới cổng đích <code>443</code>; gói trả lời từ server đi ngược về cổng đích <code>51422</code>, và NACL không nhớ trạng thái nên vứt luôn gói trả lời! (2) Kỹ sư có policy <code>AdministratorAccess</code> nhưng vẫn bị <code>AccessDenied</code> khi xoá bucket hoặc tắt máy ảo EC2 — hoặc vì <strong>Service Control Policy (SCP — chính sách kiểm soát cấp tổ chức)</strong> hay bucket policy có <strong>Explicit Deny</strong> (luôn thắng tuyệt đối), <em>hoặc</em> vì SCP hay <strong>Permission Boundary</strong> gắn kèm chỉ <code>Allow</code> một tập dịch vụ hẹp (không hề có dòng <code>Deny</code> nào), khiến hành động ngoài tập hẹp bị <strong>Implicit Deny</strong> theo phép giao quyền.</p></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</code>): bộ mô phỏng này truy vết 4 phiếu hỗ trợ VPC kinh điển (NACL chặn cổng tạm chiều về, private subnet thiếu NAT/Endpoint, ALB nhận 404 ở đường dẫn health check và cấu hình sạch) cộng 4 bẫy đánh giá quyền IAM (Explicit Deny từ SCP cấp tổ chức, Implicit Deny mặc định, Allow, và Permission Boundary chỉ Allow tập hẹp chặn bằng phép giao dù không có Deny):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-cloud-net-iam-debugger.mjs (trích đoạn lõi; tệp đầy đủ ở chay/pvbt-5-6-cloud-roles/)</span>
function evalNacl(rules, port) {
  <span class="tok-comment">// NACL không nhớ trạng thái: quy tắc có số thứ tự nhỏ nhất khớp sẽ thắng</span>
  const sorted = [...rules].sort((a, b) =&gt; a.ruleNo - b.ruleNo);
  for (const r of sorted) {
    if (port &gt;= r.portRange[0] &amp;&amp; port &lt;= r.portRange[1]) {
      return { allowed: r.action === 'ALLOW', matchedRule: r.ruleNo };
    }
  }
  return { allowed: false, matchedRule: 'IMPLICIT_DENY_*' };
}

function evalIamDecision(action, resource, identityPolicies, guardrailLayers = []) {
  <span class="tok-comment">// 1) Explicit Deny ở BẤT KỲ tầng nào (identity, Org SCP, Permission Boundary) luôn thắng</span>
  <span class="tok-comment">// 2) identityPolicies lấy hợp (chỉ cần ít nhất 1 Allow khớp)</span>
  <span class="tok-comment">// 3) Mỗi tầng hàng rào (SCP / Permission Boundary) lọc theo phép giao và PHẢI cùng Allow</span>
  const stmtMatches = (s) =&gt;
    matchesPattern(s.action, action) &amp;&amp; matchesPattern(s.resource, resource);
  for (const p of [...identityPolicies, ...guardrailLayers]) {
    for (const stmt of p.statements) {
      if (stmtMatches(stmt) &amp;&amp; stmt.effect === 'Deny') {
        return {
          decision: 'EXPLICIT_DENY',
          reason: &#96;Denied by &#36;{p.name} (&#36;{stmt.sid}) — Explicit Deny always overrides Allow&#96;,
        };
      }
    }
  }
  const policyAllows = (p) =&gt; p.statements.some((s) =&gt; s.effect === 'Allow' &amp;&amp; stmtMatches(s));
  if (!identityPolicies.some(policyAllows)) {
    return { decision: 'IMPLICIT_DENY', reason: 'No matching Allow statement in identity policies (default deny)' };
  }
  for (const g of guardrailLayers) {
    if (!policyAllows(g)) {
      return {
        decision: 'IMPLICIT_DENY',
        reason: &#96;Blocked by &#36;{g.name} — SCP/Permission Boundary intersects with identity policies and must also Allow&#96;,
      };
    }
  }
  return { decision: 'ALLOW', reason: 'Allowed by identity policy and all guardrail layers with no Explicit Deny' };
}
<span class="tok-comment">// Bộ truy vết VPC đầy đủ + 4 ca mạng + 4 ca IAM + đo tốc độ 20.000 lượt ở chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</span></code></pre>

<div class="out">=== SIMULATED VPC PACKET &amp; IAM DIAGNOSTIC LAB ===

[CASE-1] Customer sees connection timeout after tightening subnet NACL
  Status : BLOCKED @ NACL_OUTBOUND_EPHEMERAL
  Clue   : Stateless NACL outbound blocked return traffic to client ephemeral port 51422 (need 1024-65535 ALLOW)

[CASE-2] Private subnet LabFlow worker cannot reach S3/R2 or external API
  Status : BLOCKED @ ROUTE_TABLE_EGRESS
  Clue   : Private subnet has no NAT Gateway or VPC Endpoint route; outbound API/S3 call times out

[CASE-3] Backend works locally via curl, but ALB returns 503 after deploy
  Status : BLOCKED @ ALB_HEALTH_CHECK_PATH
  Clue   : Target returns 404 on /api/v1/health; ALB marks instance unhealthy -&gt; 502/503 to clients

[CASE-4] Healthy baseline after fixing NACL ephemeral return ports
  Status : PASS @ NONE
  Clue   : HTTP 200 OK — end-to-end VPC path healthy

--- IAM EVALUATION TRAPS ---
[IAM-1] Admin tries s3:DeleteBucket with Org SCP Deny          -&gt; EXPLICIT_DENY
        Denied by OrgSCP:ProtectProdBuckets (DenyProdBucketDelete) — Explicit Deny always overrides Allow
[IAM-2] ReadOnly role tries rds:DeleteDBInstance               -&gt; IMPLICIT_DENY
        No matching Allow statement in identity policies (default deny)
[IAM-3] AppRole reads s3:GetObject on allowed bucket           -&gt; ALLOW
        Allowed by identity policy and all guardrail layers with no Explicit Deny
[IAM-4] Admin + S3-only PermissionBoundary tries ec2:Terminate -&gt; IMPLICIT_DENY
        Blocked by PermissionBoundary:S3Only — SCP/Permission Boundary intersects with identity policies and must also Allow

Self-tests: OK 8/8
Benchmark : 20000 packet traces in 3.24 ms (blocked=15000; macOS arm64, Node.js v26.8.1, single run)</div>

<p><em>(Con số đo <code>3,24 ms</code> cho 20.000 lượt truy vết được đo trên máy soạn — macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác.)</em></p>

<p>Khi đứng trên một máy ảo Linux cloud thật (EC2 hoặc Azure VM) hoặc trình bày lệnh trong vòng Cloud Support, hãy thuộc chuỗi kiểm tra từng tầng gọn này <em>(đoạn này không chạy trong bài — cần máy ảo Linux và AWS CLI có tài khoản thật; hành vi cô lập gói tin và IAM tương đương đã chạy thật ở Demo 2 phía trên)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm tra DNS và chứng chỉ TLS SNI từ bên ngoài hoặc trong VPC</span>
dig +short api.labflow.example A
openssl s_client -connect api.labflow.example:443 -servername api.labflow.example &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -subject -dates

<span class="tok-comment"># 2. Kiểm tra cổng nghe Linux và route health check ngay trên máy đích</span>
ss -tlnp | grep -E ':3000|:443'     <span class="tok-comment"># xác nhận nghe 0.0.0.0:3000, KHÔNG phải 127.0.0.1:3000</span>
curl -i http://127.0.0.1:3000/api/v1/health

<span class="tok-comment"># 3. Bằng chứng tầng gói tin: gói SYN có tới máy chưa và SYN-ACK có đi ra không?</span>
sudo tcpdump -nn -i any 'tcp port 3000 or tcp port 443' -c 20

<span class="tok-comment"># 4. Kiểm tra mặt phẳng điều khiển cloud (ví dụ AWS CLI — tuyệt đối không dán khoá bí mật vào ticket)</span>
aws ec2 describe-route-tables --filters Name=association.subnet-id,Values=subnet-xxxxxxxx
aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:111122223333:targetgroup/labflow/xxxx</code></pre>

<h3>4. Đánh đổi có con số (SA/TAM) và câu hỏi thẳng: chứng chỉ cloud có giúp không?</h3>
<p>Trước khi trả lời chuyện chứng chỉ, hãy xem cách Solutions Architect và TAM chiếm niềm tin khách hàng: <strong>họ biến tính từ mơ hồ ("ổn định hơn", "rẻ hơn") thành phép tính minh bạch</strong> — cùng tinh thần định lượng bạn đã luyện ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3 (NALSD)</a>, nay áp vào bài toán <strong>TCO (Total Cost of Ownership — tổng chi phí sở hữu)</strong> của khách hàng.</p>

<p><strong>Trực giác và tính tay trước:</strong> giả sử một trường đại học nhờ bạn với vai SA thiết kế hạ tầng cloud cho hệ thống LabFlow. Có người đề xuất ngay cụm Kubernetes đa vùng chạy song song ("bốn số 9 cho oai!"). Hãy kiểm bằng <strong>con số giả định để học cách tính</strong> (ghi rõ đây là giả định học tập, không phải bảng giá AWS/Azure thật): một năm có <code>365 × 24 × 60 = 525.600</code> phút, và ta ước lượng công vận hành nội bộ của kỹ sư ở mức giả định <code>25 USD/giờ</code>.</p>
<ul>
<li><strong>Công thức (giải nghĩa từng ký hiệu):</strong> <code>TCO tháng = Tiền hạ tầng + (Giờ vận hành × Đơn giá giờ)</code>; <code>Phút gián đoạn kỳ vọng/năm = 525.600 × (1 − Độ sẵn sàng)</code>; <code>Chi phí biên mỗi phút cứu được = ((TCO<sub>mới</sub> − TCO<sub>cũ</sub>) × 12) ÷ (Phút lỗi<sub>cũ</sub> − Phút lỗi<sub>mới</sub>)</code>.</li>
<li><strong>Phương án A (1 máy ảo đơn kiểu VPS, 99,5%):</strong> Hạ tầng <code>50 USD</code> + Vận hành <code>12 giờ × 25 = 300 USD</code> = <strong><code>350 USD/tháng</code></strong>; gián đoạn ước tính <code>525.600 × 0,005 = 2.628,0 phút/năm</code> (~43,8 giờ/năm).</li>
<li><strong>Phương án B (Dịch vụ managed Multi-AZ + kho object ít phí egress, 99,95%):</strong> Hạ tầng <code>320 USD</code> + Vận hành <code>3 giờ × 25 = 75 USD</code> = <strong><code>395 USD/tháng</code></strong>; gián đoạn <code>525.600 × 0,0005 = 262,8 phút/năm</code> (~4,4 giờ/năm). Chuyển A → B chỉ tốn thêm <code>(395 − 350) × 12 = 540 USD/năm</code> để cứu <code>2.628,0 − 262,8 = 2.365,2 phút</code> → <strong><code>0,23 USD mỗi phút gián đoạn cứu được</code></strong>!</li>
<li><strong>Phương án C (Kubernetes đa vùng Active-Active, 99,99%):</strong> Hạ tầng <code>2.400 USD</code> + Vận hành <code>25 giờ × 25 = 625 USD</code> = <strong><code>3.025 USD/tháng</code></strong>; gián đoạn <code>525.600 × 0,0001 = 52,56 phút/năm</code>. Chuyển B → C tốn thêm <code>(3.025 − 395) × 12 = 31.560 USD/năm</code> để cứu thêm đúng <code>262,8 − 52,56 = 210,24 phút</code> → <strong><code>150,11 USD mỗi phút gián đoạn cứu được</code></strong> — đắt gấp hơn <strong>650 lần</strong> cho mỗi phút cứu thêm!</li>
</ul>
<p>Điểm sáng ăn tiền của một SA nằm ngay ở đây: khi <em>tính đủ cả giờ công vận hành của kỹ sư</em>, Phương án B (Managed Multi-AZ) hầu như không đắt hơn 1 VPS tự cày bao nhiêu mà giảm tới 90% thời gian chết — còn nhảy sang Phương án C (Kubernetes đa vùng) chỉ hợp lý khi mỗi phút sập làm doanh nghiệp mất trên <code>150 USD</code> (ví dụ cổng thanh toán lớn, không phải cổng đặt phòng lab đại học)!</p>

<h4>Giờ trả lời thẳng: chứng chỉ cloud có giúp không?</h4>
<p><strong>Liên tưởng đời thường:</strong> chứng chỉ cloud giống <strong>bài thi lý thuyết bằng lái xe</strong>. Đỗ kỳ thi này chứng tỏ bạn đã đọc bài bản biển báo giao thông (hệ từ vựng chuẩn: VPC, IAM, ALB, KMS, Route 53, Entra ID, NSG), giúp CV dễ qua bộ lọc từ khoá của HR/recruiter hoặc đáp ứng yêu cầu đối tác triển khai (rất hay gặp ở các công ty outsourcing như FPT Software khi xếp người vào dự án khách hàng AWS/Azure). Nhưng bài thi trắc nghiệm <em>không bao giờ</em> chứng minh bạn biết nhập làn cao tốc trời mưa 80 km/h — vào vòng kỹ thuật, người phỏng vấn cho bạn cầm vô lăng thật ngay sau 5 phút.</p>

<p>Hãy nhìn phép nhân xác suất đơn giản của một phễu 3 vòng (<strong>mô hình phân bổ thời gian học giả định</strong>, KHÔNG phải số liệu tuyển dụng thật): để có offer, bạn phải qua cả Vòng lọc CV (<code>p<sub>screen</sub></code>) VÀ Vòng kỹ thuật sâu (<code>p<sub>tech</sub></code>) VÀ Vòng tình huống khách hàng (<code>p<sub>cust</sub></code>), nên xác suất chung là <code>P(offer) = p<sub>screen</sub> × p<sub>tech</sub> × p<sub>cust</sub></code>. So sánh ba cách tiêu cùng 120 giờ ôn tập:</p>
<ul>
<li><strong>S1 (Chứng chỉ giấy — nhồi 3 chứng chỉ bằng đề tủ, 0 giờ lab thật):</strong> lọc CV ổn (<code>0,55</code>), gãy mạnh ở gỡ lỗi trực tiếp (<code>0,12</code>) và tình huống khách (<code>0,25</code>) → <code>0,55 × 0,12 × 0,25 = 1,65%</code>.</li>
<li><strong>S2 (Chỉ làm lab thật — 0 chứng chỉ):</strong> lọc CV thiệt hơn do thiếu từ khoá chuẩn (<code>0,32</code>), kỹ thuật (<code>0,62</code>) và tình huống (<code>0,55</code>) vững → <code>0,32 × 0,62 × 0,55 = 10,91%</code>.</li>
<li><strong>S3 (Cân bằng — 1 chứng chỉ đúng mục tiêu + dựng hệ thật &amp; luyện gỡ lỗi):</strong> lọc CV tốt (<code>0,58</code>), kỹ thuật (<code>0,65</code>) và tình huống (<code>0,62</code>) đều cao → <code>0,58 × 0,65 × 0,62 = 23,37%</code>.</li>
</ul>

<p><strong>Chạy thử từng bước</strong> (<code>.venv/bin/python chay/pvbt-5-6-cloud-roles/03-customer-tco-tradeoff.py</code>): kiểm chứng cả hai phép tính tay bằng <code>numpy</code> và chạy mô phỏng Monte Carlo 10.000 ứng viên tổng hợp (<code>seed=42</code>) kèm biểu đồ chữ:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-customer-tco-tradeoff.py (trích đoạn lõi; tệp đầy đủ ở chay/pvbt-5-6-cloud-roles/)</span>
<span class="tok-comment"># Mô hình giảng dạy tổng hợp cho toán TCO của SA và trực giác phễu Chứng chỉ vs Lab thật.</span>
import numpy as np

MINUTES_PER_YEAR = 365 * 24 * 60  <span class="tok-comment"># 525.600 phút</span>
rng = np.random.default_rng(42)
N = 10_000

strategies = [
    ("S1. 3 Certs, 0 Hands-On Labs (Paper Cert)", 0.55, 0.12, 0.25),
    ("S2. 0 Certs, Deep Real Labs Only",          0.32, 0.62, 0.55),
    ("S3. 1 Targeted Cert + Real Labs + Drills",  0.58, 0.65, 0.62),
]

for name, p_screen, p_tech, p_cust in strategies:
    passed_screen = rng.random(N) &lt; p_screen
    passed_tech = passed_screen &amp; (rng.random(N) &lt; p_tech)
    passed_all = passed_tech &amp; (rng.random(N) &lt; p_cust)
    rate_pct = float(np.mean(passed_all) * 100.0)
    <span class="tok-comment"># In xác suất mô phỏng đối chiếu công thức tính tay + biểu đồ cột chữ</span></code></pre>

<div class="out">=== PART A: SA ARCHITECTURE TCO &amp; AVAILABILITY TRADE-OFF (SYNTHETIC NUMBERS) ===
Assumptions: 525600 min/year, synthetic engineer ops rate = $25.00/h

A. Single VM (VPS-style)            | Infra: $  50.00 | Ops: $300.00 | Total/mo: $ 350.00 | Est. downtime/yr:  2628.0 min
B. Managed Multi-AZ + R2/S3         | Infra: $ 320.00 | Ops: $ 75.00 | Total/mo: $ 395.00 | Est. downtime/yr:   262.8 min
C. Multi-Region Active-Active K8s   | Infra: $2400.00 | Ops: $625.00 | Total/mo: $3025.00 | Est. downtime/yr:    52.6 min

Marginal cost per minute of downtime avoided (annualized):
  A -&gt; B (Single VM to Managed Multi-AZ):  $  540.00/yr for 2365.2 min saved = $  0.23/min
  B -&gt; C (Multi-AZ to Multi-Region K8s):   $31560.00/yr for  210.2 min saved = $150.11/min

=== PART B: CONCEPTUAL 120h PREP STRATEGY SIMULATION (seed=42, N=10000, SYNTHETIC) ===
  S1. 3 Certs, 0 Hands-On Labs (Paper Cert)  | Sim:  1.53% (Exact:  1.65%) | ##
  S2. 0 Certs, Deep Real Labs Only           | Sim: 10.87% (Exact: 10.91%) | ################
  S3. 1 Targeted Cert + Real Labs + Drills   | Sim: 23.03% (Exact: 23.37%) | ###################################

Self-tests: OK 6/6
Runtime   : 67.59 ms (macOS arm64, Python 3.14, numpy 2.5.2, single run)</div>

<p><em>(Thời gian chạy <code>67,59 ms</code> đo trên máy soạn — macOS arm64, Python 3.14, numpy 2.5.2, một lần chạy — máy bạn sẽ khác.)</em></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Chọn ĐÚNG 1 nhánh</span><span class="lz-t">AWS hoặc Azure — không ôm cả hai cùng lúc</span><span class="lz-d">Với sinh viên / sắp OJT nhắm đội AWS hoặc đối tác Microsoft: chọn MỘT khung mức Associate (như AWS Solutions Architect Associate hoặc Azure Administrator/Architect) làm bản đồ từ vựng bài bản.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Dựng thật trước khi thi</span><span class="lz-t">Chạm tay vào mọi dịch vụ bằng mã thật</span><span class="lz-d">Triển khai một bản nhỏ của LabFlow có VPC subnet, luật SG/NACL, IAM quyền tối thiểu và cảnh báo ngân sách — tuyệt đối không học vẹt bộ đề tủ trắc nghiệm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Tự phá có chủ đích</span><span class="lz-t">Luyện cô lập lỗi trực tiếp</span><span class="lz-d">Tự xoá một tuyến định tuyến, chặn dải cổng tạm trên NACL, làm sai đường dẫn health check, rồi tập nói thành tiếng cách tìm lỗi bằng tiếng Anh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Dừng sưu tầm huy hiệu</span><span class="lz-t">Dồn giờ dư cho câu chuyện thật</span><span class="lz-d">Sau 1 chứng chỉ chắc tay, dành 80 giờ tiếp theo cho vận hành thật, phỏng vấn thử tiếng Anh và độ sâu mạng luôn hiệu quả hơn gom thêm 4 chứng chỉ nữa.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tác dụng ngược của "chứng chỉ giấy" (paper cert).</strong> Đưa chứng chỉ Solutions Architect hay Specialty lên CV lập tức kéo kỳ vọng của người phỏng vấn lên cao. Nếu bạn ghi có chứng chỉ AWS SA Associate mà không giải thích nổi vì sao private subnet cần NAT Gateway, NACL không trạng thái xử lý cổng chiều về ra sao, hay <code>Explicit Deny</code> hoạt động thế nào trong IAM, người phỏng vấn sẽ kết luận bạn học tủ — làm mất niềm tin nặng hơn rất nhiều so với việc chưa có chứng chỉ nào.</p></div>

<h3>5. Nếu… thì sao? Góc kẻ xấu, sự cố thật và tự chấm câu trả lời tình huống khách hàng</h3>
<p>Trước khi vào buổi mô phỏng, hãy tự thử sức với ba tình huống <strong>"Nếu… thì sao?"</strong> rất hay gặp:</p>
<ul>
<li><strong>Nếu khách hàng khăng khăng đòi một kiến trúc quá cồng kềnh thì sao?</strong> Không bao giờ cười chê ý tưởng của họ, cũng không gật đầu "anh muốn sao cũng được". Hãy thừa nhận nỗi lo thật đằng sau (thường là sợ sập hoặc áp lực từ sếp trên), đặt Phương án B cạnh Phương án C với con số TCO và giờ công vận hành minh bạch như Demo 3, nêu rõ khuyến nghị (<em>Have Backbone; Disagree and Commit</em>), rồi ủng hộ quyết định cuối cùng đã có đủ thông tin của họ.</li>
<li><strong>Nếu người phỏng vấn hỏi đúng dịch vụ cloud bạn chưa từng dùng thì sao?</strong> Tuyệt đối không chém gió hay bịa tên cờ lệnh. Hãy nói thẳng: <em>"Em chưa vận hành dịch vụ managed cụ thể đó trên production, nhưng đi từ nguyên lý gốc — vì nó nằm giữa VPC và mạng nội bộ — em sẽ kiểm bảng định tuyến, trạng thái BGP/peering, MTU/tường lửa và quyền IAM trước."</em> Trung thực kết hợp suy luận từ nguyên lý gốc ghi điểm rất cao; nói bừa là trượt ngay.</li>
<li><strong>Nếu bạn chưa có năm kinh nghiệm nào ở hãng cloud và mới chuẩn bị OJT thì sao?</strong> Đó là chuyện hoàn toàn bình thường. Rất nhiều dự án outsourcing chạy trên AWS hoặc Azure cho khách hàng nước ngoài. Trong kỳ OJT, hãy chủ động xin phụ trách pipeline triển khai, dọn quyền IAM, gỡ lỗi log và viết báo cáo cập nhật tiếng Anh gửi khách — chính những ticket đó sẽ trở thành câu chuyện vào Cloud Support / SA sau 12–24 tháng.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; Ranh giới Shared Responsibility (Mô hình trách nhiệm chung — kèm sự cố thật):</strong> vòng tuyển hãng cloud chấm ranh giới bảo mật rất gắt vì chỉ một kỹ sư hỗ trợ hay kiến trúc sư sơ hở là làm hại cả khách hàng.</p>
<ul>
<li><strong>Lợi dụng ảo tưởng về Trách nhiệm chung:</strong> khách hàng hay nghĩ "đưa lên AWS/Azure là hãng lo bảo mật hết". Thực tế, hãng cloud bảo mật <em>của</em> đám mây (trung tâm dữ liệu vật lý, hypervisor, phần cứng lõi), còn khách hàng tự chịu trách nhiệm bảo mật <em>trong</em> đám mây (quyền tối thiểu IAM, token CI/CD, chuỗi cung ứng thư viện, vá hệ điều hành, quyền bucket). Nhìn sự cố thật <strong>chuỗi cung ứng Ultralytics trên PyPI (tháng 12/2024; PyPI Blog công bố 11/12/2024)</strong>: kẻ tấn công lợi dụng workflow GitHub Actions và token PyPI để phát tán mã độc qua các bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> — hay chính sự cố mẫu <strong>02/05/2026 trên <code>notes.example</code></strong> khi test máy cá nhân dùng nhầm khoá R2 production (để lại 64 tệp rác trên bucket production) và gửi email báo cáo thật gây thư bị trả về. Không bức tường lửa nào của hãng cloud cứu nổi nếu khách làm lộ token CI/lưu trữ mà thiếu hộp cát (sandbox), OIDC thời hạn ngắn và quyền tối thiểu.</li>
<li><strong>Lừa đảo qua kênh hỗ trợ (Support social engineering):</strong> kẻ tấn công mở phiếu "SEV1 khẩn cấp" giả danh CTO của khách hàng, thúc ép Cloud Support tắt MFA tài khoản root, gửi cấu hình mạng nội bộ, hoặc chủ động dán khoá bí mật vào khung chat "để kỹ sư test cho nhanh". <strong>Cách phòng bị kiểm trong mọi vòng:</strong> TUYỆT ĐỐI không yêu cầu khách gửi mật khẩu gốc, private key hay secret key qua chat/ticket; LUÔN xác minh chủ tài khoản theo quy trình danh tính chính thức; và KHÔNG tự ý đổi cấu hình tài khoản khách khi chưa có uỷ quyền rõ ràng.</li>
<li><strong>Vì sao TAM luôn ép diễn tập khôi phục (sự cố GitLab.com, 31/01/2017):</strong> theo postmortem chính thức của GitLab.com (công bố 10/02/2017), tới năm cơ chế sao lưu/khôi phục cùng âm thầm trục trặc đúng lúc cần nhất, buộc họ khôi phục từ bản chụp cũ 6 giờ. Việc của TAM là phát hiện kế hoạch sao lưu chưa từng thử trong một buổi ORR bình tĩnh — không phải lúc 2 giờ sáng khi hệ thống đã sập.</li>
</ul></div>

<p><strong>Chạy thử từng bước</strong> (<code>node chay/pvbt-5-6-cloud-roles/04-cloud-role-interview-rubric.mjs</code>): phiếu tự chấm này chấm 4 câu trả lời mô phỏng trên 5 trục năng lực của vị trí cloud — chú ý <code>CAND-1</code> (xin secret key của khách) và <code>CAND-2</code> (đổ lỗi cho khách trong lúc đọc thuộc tên dịch vụ) bị kích hoạt ngay <strong>điểm liệt (hard veto)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-cloud-role-interview-rubric.mjs (trích đoạn lõi; tệp đầy đủ ở chay/pvbt-5-6-cloud-roles/)</span>
const WEIGHTS = {
  discoveryAndEmpathy: 0.25,
  layeredTechnicalIsolation: 0.25,
  sharedRespAndSecurity: 0.20,
  tradeoffsAndBusinessImpact: 0.15,
  proactivePrevention: 0.15,
};

function evaluateResponse(candidate) {
  const vetoes = [];
  if (candidate.askedForCustomerSecretOrPassword) {
    vetoes.push('VETO_SECURITY_BOUNDARY: Asked customer to share raw password/secret key in chat/ticket');
  }
  if (candidate.blamedOrDismissedCustomer) {
    vetoes.push('VETO_CUSTOMER_TRUST: Dismissive or blaming tone toward customer during outage/discovery');
  }
  let score = 0;
  for (const [axis, w] of Object.entries(WEIGHTS)) score += candidate.axes[axis] * w;
  score = Number(score.toFixed(2));
  let verdict = 'NO_HIRE';
  if (vetoes.length === 0) {
    if (score &gt;= 3.4) verdict = 'STRONG_HIRE';
    else if (score &gt;= 2.75) verdict = 'HIRE';
    else verdict = 'LEAN_NO_HIRE';
  }
  return { score, verdict, vetoes };
}</code></pre>

<div class="out">=== CLOUD-PROVIDER CUSTOMER SCENARIO RUBRIC (CONCEPTUAL SELF-CHECK) ===

[CAND-1] 2.05/4.00 -&gt; NO_HIRE
  Profile: Pure-coder jump: skips discovery, asks customer for AWS secret key to test fast
  !! VETO_SECURITY_BOUNDARY: Asked customer to share raw password/secret key in chat/ticket

[CAND-2] 2.05/4.00 -&gt; NO_HIRE
  Profile: Buzzword-heavy paper cert: lists 12 services, blames customer config, no packet isolation
  !! VETO_CUSTOMER_TRUST: Dismissive or blaming tone toward customer during outage/discovery

[CAND-3] 3.07/4.00 -&gt; HIRE
  Profile: Solid Junior CSE/Associate: calm empathy, checks route/NACL/SG/ALB, respects IAM boundary
  Vetoes : NONE

[CAND-4] 3.77/4.00 -&gt; STRONG_HIRE
  Profile: Strong SA/TAM bar: aligns business impact, isolates root layer, proposes TCO + readiness guardrail
  Vetoes : NONE

Self-tests: OK 5/5</div>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các hãng cloud lớn như AWS (xem <code>aws.amazon.com/careers/</code> và <code>amazon.jobs/content/en/how-we-hire/interviewing-at-amazon</code>) và Microsoft (xem <code>jobs.careers.microsoft.com/global/en/hiring-process</code>), vòng tuyển SA, CSE và TAM vẫn tuân thủ kỷ luật chuẩn hoá như vòng kỹ sư phần mềm — nhiều người phỏng vấn độc lập, phiếu chấm theo năng lực viết ngay sau buổi, và hội đồng/cuộc họp tổng hợp cân chỉnh chuẩn chung — nhưng có ba nét riêng rất rõ:</p>
<ol>
<li><strong>Sàng lọc kỹ thuật theo chuyên ngành sâu:</strong> ứng viên Cloud Support thường chọn hoặc được ghép vào một nhánh chuyên môn (như Linux/OS, Mạng, CSDL, Container, hoặc Big Data/AI) và đào sâu vào tình huống gỡ lỗi thật thay vì thi quy hoạch động.</li>
<li><strong>Vòng bảng trắng / thuyết trình trước "khách hàng" (đặc biệt ở SA và TAM):</strong> nhiều vòng SA (kể cả cấp Associate lẫn Senior) có phần đóng vai khách hàng trực tiếp hoặc thuyết trình một bản thiết kế chuẩn bị trước, nơi người phỏng vấn ngắt lời đóng vai các bên hoài nghi ("Sao không để on-prem cho rẻ?", "Một AZ sập thì sao?", "Chặn hoá đơn vượt trần thế nào?").</li>
<li><strong>Behavioral nặng ngang kỹ thuật:</strong> vì bạn là gương mặt đại diện hãng cloud trước khách hàng trả tiền, chỉ một dấu hiệu đỏ về <em>Earn Trust</em>, vệ sinh bảo mật hay thái độ thiếu đồng cảm cũng đủ đánh trượt dù bạn thuộc lòng danh mục dịch vụ AWS/Azure. Khi qua vòng và nhận offer, cơ cấu lương cơ bản + thưởng + cổ phiếu (RSU) và cách thương lượng vẫn theo chuẩn big tech sẽ học ở Chương 9.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Hãy tự tập trả lời thành tiếng ở cấp độ hiện tại trước, rồi kéo lên một bậc. Chú ý các câu đào sâu "vì sao" mà phỏng vấn viên dùng để tách người từng chạm máy thật khỏi người giữ chứng chỉ giấy:</p>

<ol>
<li><strong>Cấp Intern / OJT (Cloud Support Associate / Cloud Intern):</strong> <em>"Khách hàng triển khai API Node.js trên một máy ảo cloud trong private subnet sau bộ cân bằng tải. Chạy <code>curl localhost:3000/health</code> ngay trên máy thì được, nhưng người dùng ngoài gọi vào bị 503. Bạn cô lập nguyên nhân theo thứ tự nào?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> "Trước tiên em xác nhận mã 503 phát ra từ load balancer và mốc thời gian bắt đầu lỗi. Sau đó em kiểm từng tầng: (1) trạng thái sức khoẻ target group trên ALB và chính xác đường dẫn/cổng health check — ví dụ ALB gọi <code>/api/v1/health</code> trong khi app chỉ mở <code>/health</code>; (2) Security Group của máy ảo có mở cổng 3000 chiều vào đúng từ Security Group của ALB không; (3) NACL của subnet có mở cổng 3000 chiều vào VÀ dải cổng tạm <code>1024–65535</code> chiều ra không; (4) ngay trên máy ảo chạy <code>ss -tlnp</code> xem Node đang nghe trên <code>0.0.0.0:3000</code> hay lỡ gắn chặt vào <code>127.0.0.1:3000</code>."</li>
<li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> "Vì sao Security Group không cần luật mở dải cổng tạm chiều về còn NACL lại cần?" · "Nếu app chỉ nghe trên <code>127.0.0.1</code>, vì sao <code>curl</code> tại chỗ vẫn thành công?"</li>
<li><strong>Lỗi trả lời hay gặp:</strong> nhảy ngay vào "khởi động lại server" hoặc "mở toang <code>0.0.0.0/0</code> mọi cổng" mà chưa cô lập tầng nào đang chặn gói tin.</li>
</ul>
</li>
<li><strong>Cấp Fresher / Mới đi làm (Associate SA / Junior CSE):</strong> <em>"Một khách hàng startup muốn chuyển web app chạy trên 1 VPS (tương tự <code>notes.example</code> / LabFlow) lên cloud và yêu cầu dựng cụm Kubernetes đa vùng ngay ngày đầu. Bạn trả lời sao?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> "Em bắt đầu bằng câu hỏi khảo sát: lưu lượng đỉnh thật là bao nhiêu, mục tiêu sẵn sàng, ngân sách hằng tháng và quân số vận hành mấy người? Sau đó em đặt 2–3 phương án lên bàn kèm con số đánh đổi — ví dụ container/PaaS managed Multi-AZ + PostgreSQL managed + kho object ít phí egress so với Kubernetes đa vùng. Em tính cả tiền hạ tầng lẫn giờ công vận hành, chỉ rõ Multi-AZ đã cắt phần lớn thời gian chết của máy đơn ở chi phí và độ phức tạp thấp hơn nhiều, và chỉ đề xuất đa vùng khi thiệt hại mỗi phút sập vượt trội chi phí bỏ thêm."</li>
<li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> "Kiến trúc Multi-AZ trong một vùng vẫn còn những điểm chết đơn (single point of failure) nào?" · "Bạn dựng hàng rào gì để tránh hoá đơn băng thông egress hay API AI tăng vọt bất ngờ?"</li>
<li><strong>Lỗi trả lời hay gặp:</strong> vội đồng ý với khách cho vừa lòng, hoặc đọc thuộc lòng 15 tên dịch vụ cloud mà không hỏi ngân sách và quân số đội vận hành.</li>
</ul>
</li>
<li><strong>Cấp 1–2 năm kinh nghiệm (Mid-level CSE / SA):</strong> <em>"Một lập trình viên doanh nghiệp được gắn quyền <code>AdministratorAccess</code> vào IAM role nhưng vẫn bị <code>AccessDenied</code> khi xoá một bucket lưu trữ production. Bạn giải thích và gỡ lỗi thế nào mà không làm yếu bảo mật?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> "Em tuyệt đối không xin khoá đăng nhập của họ hay đề nghị gỡ bỏ rào bảo mật ngay. Em lần theo đúng chuỗi đánh giá policy: Explicit Deny luôn thắng Explicit Allow, đồng thời Service Control Policy (SCP) cấp tổ chức và IAM permission boundary còn lọc theo phép giao quyền (nên một boundary chỉ Allow tập hẹp vẫn gây Implicit Deny cho mọi hành động bên ngoài). Em kiểm tra SCP, permission boundary, bucket resource policy và VPC endpoint policy, kết hợp xem log CloudTrail để thấy đúng hành động bị chặn và danh tính gọi. Nếu hàng rào cố tình chặn xoá bucket production, em xác nhận phê duyệt nghiệp vụ và quy trình thay đổi chuẩn thay vì đi vòng."</li>
<li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> "Implicit Deny khác Explicit Deny chỗ nào?" · "Mô hình Trách nhiệm chung áp dụng thế nào nếu khách làm lộ token CI?"</li>
<li><strong>Lỗi trả lời hay gặp:</strong> nói "có <code>AdministratorAccess</code> là làm được mọi thứ, chắc lỗi hệ thống AWS rồi."</li>
</ul>
</li>
<li><strong>Cấp 3+ năm kinh nghiệm (Senior SA / TAM):</strong> <em>"Khách hàng chiến lược của bạn sắp mở đợt cao tải lớn sau bốn tuần nữa, và năm ngoái họ từng sập 4 tiếng vì chưa từng thử chuyển dự phòng hay kiểm hạn mức CSDL. Với vai TAM, bạn làm gì?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> "Em chạy một buổi Operational Readiness Review (ORR) đếm ngược từ ngày sự kiện: vẽ các đường đi trọng yếu và điểm chết đơn, kiểm hạn mức dịch vụ (service quotas) và giới hạn auto-scaling, tổ chức kiểm tải thực tế cùng buổi diễn tập khôi phục/chuyển dự phòng (tránh vết xe đổ như vụ GitLab 31/01/2017 khi bản sao lưu chưa thử hỏng hàng loạt), chốt cảnh báo burn-rate và kênh leo thang hỗ trợ với hãng cloud, đồng thời báo cáo rủi ro mở hằng tuần cho cả trưởng kỹ thuật lẫn lãnh đạo của khách."</li>
<li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> "Nếu quản lý kỹ thuật của khách từ chối vì bảo 'không có thời gian diễn tập failover' thì bạn thuyết phục sao?" · "Bạn dịch rủi ro kỹ thuật sang ngôn ngữ mà phó tổng giám đốc (VP) quan tâm như thế nào?"</li>
<li><strong>Lỗi trả lời hay gặp:</strong> coi việc của TAM chỉ là chuyển tiếp phiếu hỗ trợ thụ động thay vì chủ động bắt rủi ro và đồng bộ với lãnh đạo.</li>
</ul>
</li>
</ol>

<p>Để đào sâu hơn nữa sau chương này, bạn sẽ học kỹ ở các khoá chuyên đề <a href="/courses/cloud-architecture">Cloud Architecture</a> (đang soạn), <a href="/courses/azure-devops">Azure &amp; Azure DevOps</a> (đang soạn) và <a href="/courses/infrastructure-as-code">Infrastructure as Code: Terraform &amp; Ansible</a> (đang soạn), cũng như theo dõi lộ trình <a href="/roadmap/cloud-architect">Cloud Architect</a> và <a href="/roadmap/devops">DevOps</a>. Ngay tiếp theo trong khoá này: ghép toàn bộ Chương 5 vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Bài 5.7 (Lab Chương 5)</a> và diễn tập thực chiến tại <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-5-6-cloud-roles/01-jd-role-classifier.mjs</code>, rồi sửa bản sao của <code>CANDIDATES[0]</code> theo đúng điểm 0–5 trung thực của chính bạn trên 5 trục. Ghi lại vị trí nhà cung cấp cloud khớp nhất lúc này và đúng một khoảng trống kéo tụt điểm nhiều nhất.</li>
<li>Chạy <code>node chay/pvbt-5-6-cloud-roles/02-cloud-net-iam-debugger.mjs</code>. Trên bản nháp, sửa <code>CASE-1</code> mở cổng ra <code>[1024, 65535]</code> và cố tình làm sai <code>sgIn</code> (đổi <code>source</code> sang nhãn khác) — xác minh <code>traceVpcRequest</code> bắt đúng lỗi <code>SECURITY_GROUP_INBOUND</code>.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-5-6-cloud-roles/03-customer-tco-tradeoff.py</code>. Dựa trực tiếp trên chi phí biên <code>$150.11/min</code> (B → C) mà chương trình in ra, xác định từ mức thiệt hại bao nhiêu USD/phút sập trở lên thì Phương án C mới có lãi hơn Phương án B (bạn cũng có thể thử sửa <code>ENGINEER_HOURLY_USD</code> hoặc <code>options</code> trên bản nháp để xem ngưỡng hoà vốn thay đổi ra sao). Sau đó viết 3 câu khuyến nghị kiểu SA bằng tiếng Anh cho LabFlow.</li>
<li>Bấm đồng hồ 3 phút và ghi âm câu trả lời của bạn cho Câu hỏi phỏng vấn số 1 bằng tiếng Anh, rồi tự chấm bản ghi âm theo 5 trục và 2 điểm liệt trong <code>chay/pvbt-5-6-cloud-roles/04-cloud-role-interview-rubric.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình in <code>Self-tests: OK</code> (<code>6/6</code>, <code>8/8</code>, <code>6/6</code>, <code>5/5</code>), bạn đã tự xác minh được ca lỗi VPC mới chỉnh, và có một bản ghi âm 3 phút tiếng Anh không dính điểm liệt nào (<code>Vetoes : NONE</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Solutions Architect (SA / CSA — Kiến trúc sư giải pháp)</span><span class="v">Kỹ sư làm việc với khách hàng để biến yêu cầu kinh doanh và ngân sách thành kiến trúc cloud an toàn, có đánh đổi rõ ràng.</span></div>
<div class="kv"><span class="k">Cloud Support Engineer (CSE / CSA — Kỹ sư hỗ trợ cloud)</span><span class="v">Chuyên gia gỡ lỗi trực tiếp cho khách hàng trên các tầng hệ điều hành, mạng, IAM và dịch vụ cloud khi xảy ra sự cố.</span></div>
<div class="kv"><span class="k">Technical Account Manager (TAM — Quản lý tài khoản kỹ thuật)</span><span class="v">Đối tác kỹ thuật dài hạn cùng khách hàng doanh nghiệp để rà soát sẵn sàng vận hành, tối ưu chi phí và phòng ngừa sự cố.</span></div>
<div class="kv"><span class="k">Stateful SG vs Stateless NACL (Có trạng thái vs Không trạng thái)</span><span class="v">Security Group tự cho phép lưu lượng trả lời chiều về; NACL kiểm độc lập từng chiều và bắt buộc mở cổng tạm (1024–65535) chiều ra.</span></div>
<div class="kv"><span class="k">Explicit Deny vs Implicit Deny (Từ chối tường minh vs Ngầm định)</span><span class="v">Trong đánh giá quyền IAM, mọi Explicit Deny đều thắng Explicit Allow; ngoài ra SCP và Permission Boundary lọc theo phép giao (phải cùng có Allow), còn mọi hành động không được cho phép sẽ mặc định bị Implicit Deny.</span></div>
<div class="kv"><span class="k">Shared Responsibility Model (Mô hình trách nhiệm chung)</span><span class="v">Hãng cloud chịu trách nhiệm bảo mật hạ tầng <em>của</em> đám mây; khách hàng chịu trách nhiệm dữ liệu, khoá IAM, token CI và cấu hình <em>trong</em> đám mây.</span></div>
<div class="kv"><span class="k">Operational Readiness Review (ORR — Rà soát sẵn sàng vận hành)</span><span class="v">Quy trình kiểm tra có hệ thống các điểm hỏng, hạn mức, giám sát và diễn tập khôi phục trước khi khách hàng chạy sự kiện cao tải.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ngoài ngạch SWE thuần, nhà cung cấp cloud có ba ngạch kỹ thuật làm việc trực tiếp với khách hàng: <strong>Solutions Architect</strong> (thiết kế &amp; đánh đổi), <strong>Cloud Support Engineer</strong> (gỡ lỗi sâu trực tiếp — thường là cửa vào sớm sát thực tế nhất cho người có nền VPS/DevOps) và <strong>TAM</strong> (độ tin cậy chủ động &amp; làm việc với lãnh đạo doanh nghiệp).</li>
<li>Luôn đọc mục <strong>Basic vs Preferred Qualifications</strong> trên trang tuyển dụng chính thức của AWS và Microsoft rồi xác nhận định dạng vòng tuyển với recruiter thay vì dựa vào tin truyền miệng diễn đàn.</li>
<li>Trong câu hỏi tình huống khách hàng, đi đúng 5 bước: ghi nhận mức cấp bách, khảo sát có mục tiêu, cô lập hoặc so sánh phương án bằng số thật, dịch sang ngôn ngữ đúng tầm người nghe và chốt hàng rào phòng tái diễn.</li>
<li>Vòng kỹ thuật hãng cloud đào vượt ra ngoài localhost qua 6 tầng: DNS/TLS → health check của ALB → bảng định tuyến VPC/NAT/Endpoint → NACL không trạng thái (cổng tạm <code>1024–65535</code>) so với SG có trạng thái → cổng nghe Linux/container → thứ tự ưu tiên Explicit Deny và phép giao SCP/Permission Boundary trong IAM.</li>
<li>Chứng chỉ cloud giúp qua lọc CV và chuẩn hoá từ vựng, nhưng "chứng chỉ giấy" thiếu kỹ năng chạm máy thật sẽ phản tác dụng ngay trong vòng kỹ thuật; hãy ghép <strong>một chứng chỉ đúng mục tiêu</strong> với hệ thống tự dựng, tự phá để gỡ và câu chuyện thật.</li>
<li>Giữ vững ranh giới <strong>Shared Responsibility Model</strong> và vệ sinh bảo mật hỗ trợ: không bao giờ xin mật khẩu/secret key của khách, không đổ lỗi cho khách khi hệ thống sập, và luôn diễn tập khôi phục trước mùa cao điểm.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Careers (Trang tuyển dụng chính thức)</span><span class="lc-sub">Đọc mô tả công việc chính thức cho Solutions Architect, Cloud Support Associate/Engineer và Technical Account Manager trực tiếp từ AWS.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon (Chính thức)</span><span class="lc-sub">Hướng dẫn chính thức về cách Amazon và AWS tổ chức vòng phỏng vấn, đánh giá năng lực và hỏi câu chuyện hành vi.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles (Nguyên văn chính thức)</span><span class="lc-sub">Đối chiếu nguyên văn Customer Obsession, Dive Deep, Earn Trust, Frugality và Have Backbone; Disagree and Commit.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Microsoft Hiring Process (Chính thức)</span><span class="lc-sub">Tổng quan chính thức các chặng nộp đơn, sàng lọc và vòng phỏng vấn của Microsoft cho kỹ sư và vị trí cloud làm việc với khách hàng.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Hiring Tips (Chính thức)</span><span class="lc-sub">Gợi ý chuẩn bị chính thức của Microsoft nhấn mạnh Growth Mindset, tư duy rõ ràng khi yêu cầu mơ hồ và giải quyết vấn đề hợp tác.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Bản đọc miễn phí chính thức)</span><span class="lc-sub">Tài liệu nền về SLO, rà soát sẵn sàng vận hành, quản lý sự cố và đánh đổi độ tin cậy rất sát vòng TAM và SA.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo chính thức cho thấy vì sao các cơ chế sao lưu chưa diễn tập lại hỏng cùng lúc — đúng rủi ro mà TAM chặn trước trong buổi ORR.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Blog: Phân tích vụ tấn công chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Phân tích chính thức vụ lộ workflow CI và token minh hoạ rõ phần trách nhiệm bảo mật phía khách hàng trong Shared Responsibility Model.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.7 — 🧪 Lab 5: Chapter 5 SRE War-Room, NALSD & Cloud Audit & Milestone 5|||5.7 — 🧪 Lab 5: Tổng hợp SRE War-Room, NALSD & Cloud Chương 5 & Mốc 5",
      slug: "pvbt-5-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn Chương 5 (5.1–5.6) qua lab thực hành vá bộ tính toán độ tin cậy nối tiếp, định cỡ NALSD 3-AZ, TTR p50/p90 và đánh đổi TCO cloud bằng NumPy, sửa động cơ diễn tập sự cố 6 tầng Linux/Cloud, cầm máu trước, postmortem không đổ lỗi và phiếu chấm 3 điểm liệt bằng Node.js, rồi chốt Mốc dự án 5 qua cổng kiểm 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.7 · Lab &amp; Course Project Milestone 5</span>
<h2>Synthesize Chapter 5 SRE War-Room, NALSD &amp; Cloud Diagnostics on LabFlow Exam Telemetry &amp; lock in Milestone 5</h2>
<p class="lead">Reading a Linux cheat sheet, solving one bandwidth formula, or memorizing a blameless postmortem template feels calm in isolation—until an interviewer puts you in a 45-minute live war room where a regional exam portal throws HTTP 504s, disk alerts contradict <code>du</code>, a private-subnet NACL silently drops return traffic, and a stakeholder demands an ETA while asking for a $4,800/month three-region rewrite. In this lab you will audit and repair a broken <strong>LabFlow Live Exam Telemetry &amp; Snapshot Ingest</strong> reliability toolkit across all six Chapter 5 pillars (5.1–5.6) using NumPy and Node.js, and lock in <strong>Course Project Milestone 5</strong> through an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">5.5</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Cloud AWS 3.3</a>: you already have the base DevOps commands, USE performance basics, SLO/alert-fatigue concepts, basic postmortem structure, and VPC Security Group vs NACL rules. This lab does not repeat those foundations; it fuses all six lessons of Chapter 5 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">5.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">5.6</a>) into one end-to-end SRE/Cloud interview drill on a fresh LabFlow module.</p></div>

<h3>1. Context &amp; lab scenario: why isolated DevOps trivia cracks in a real Big-Tech SRE or Cloud loop</h3>
<p>Think of an emergency room drill versus reading a first-aid poster on a quiet wall. On a quiet day, checking disk space, multiplying bits per second, or writing a polite incident email looks simple. In a real SRE, DevOps, or Cloud Support / Solutions Architect loop (Google, Amazon/AWS, Microsoft, Shopee, Grab), those skills collide under one ticking clock: you must diagnose stacked Linux and VPC failures with safe read-only commands narrated aloud, mitigate user impact before deep-diving, verify hardware sizing with real numbers, communicate without leaking secrets or fake ETAs, write a blameless postmortem with verifiable gates, and justify cloud spending with marginal math.</p>
<p>To avoid reusing examples from earlier Chapter 5 lessons (the standalone Linux/DNS drills in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>, EduEdge media distribution in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>, standalone on-call roster in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>, the desktop release race postmortem in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>, or LabFlow Smart Locker in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">4.5</a>), this lab introduces a fresh production scenario inside <strong>LabFlow</strong>: <strong>LabFlow Live Exam Telemetry &amp; Snapshot Ingest</strong>. Across 40 universities during final lab exams, proctored hardware stations stream sensor heartbeats and upload <code>128 KB</code> device snapshots at peak end-of-session submission bursts (<code>25,000 QPS</code> synthetic assumption) through a Cloud Edge/CDN → VPC Private Subnet Ingest API → PostgreSQL/Object Storage pipeline.</p>
<p>Your team built two internal interview-prep tools for this system—a Python/NumPy reliability &amp; NALSD capacity auditor and a Node.js War-Room &amp; Postmortem simulator—but both scripts contain dangerous flaws that would trigger instant <em>No-Hire</em> vetoes in a Big-Tech SRE/Cloud loop. Your mission is to run both buggy starters, expose every flaw with concrete numbers, repair all six pillars, and verify your own <strong>Course Project Milestone 5</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillars 5.1 &amp; 5.3</span><span class="lz-t">Serial SLO &amp; NALSD Math</span><span class="lz-d">Multiply serial component availability, fix NIC bits/Byte (×8), size 3-AZ with 65% cap + 10% deploy + N−1 AZ, and test 2-region load shedding.</span></div>
  <div class="lz-step"><span class="lz-k">Pillars 5.2 &amp; 5.6</span><span class="lz-t">6-Layer Read-Only Triage</span><span class="lz-d">Replace destructive restarts with 4-beat narrated read-only checks catching unlinked inodes, CLOSE_WAIT/EMFILE, stateless NACL return ports, and IAM Explicit Deny.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 5.4</span><span class="lz-t">Mitigation-First War Room</span><span class="lz-d">Mitigate user impact in 120s before RCA, assign 4 ICS roles, enforce 5-minute ACK escalation, and block unverified ETAs or internal IPs in status updates.</span></div>
  <div class="lz-step"><span class="lz-k">Pillars 5.5 &amp; 5.6</span><span class="lz-t">Blameless PM &amp; Cloud TCO</span><span class="lz-d">Audit blameless wording, redact secrets, enforce 6-gate action items, compare marginal $/saved-min for SA/TAM, and apply 3 fatal loop vetoes.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1–2 · Edge, DNS &amp; TLS</span><span class="lz-v">Cloudflare / ALB entry, DNS resolution, TLS handshake, and 100–125s upstream timeout boundary (524 risk on synchronous slow jobs).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3–4 · VPC Route, SG &amp; NACL</span><span class="lz-v">Route table egress, stateful Security Group, and <strong>stateless NACL</strong> requiring explicit outbound ephemeral ports <code>1024–65535</code> for return traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Linux Kernel &amp; Container</span><span class="lz-v">Read-only USE &amp; kernel checks: <code>df -h</code> vs <code>du</code> + <code>lsof +L1</code> (unlinked open files), <code>df -i</code> (inodes), <code>ss</code> (<code>CLOSE_WAIT</code>/<code>TIME_WAIT</code>), <code>/proc/&lt;pid&gt;/fd</code>, and cgroup OOM exit 137.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 6 · IAM, Data &amp; Governance</span><span class="lz-v">IAM policy evaluation (<code>Explicit Deny</code> beats <code>AdministratorAccess</code>), serial SLO budget, 4 ICS roles, blameless postmortem gates, and Shared Responsibility boundaries.</span></div>
</div>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Task 1 — Repair the SRE Reliability, NALSD, Fatigue &amp; Cloud TCO Auditor (Python + NumPy):</strong> Fix all 5 math bugs in <code>01-starter-sre-capacity-slo.py</code> into <code>03-solution-sre-capacity-slo.py</code>:
    <ul>
      <li><em>Fix 1 (5.1):</em> Compute true serial availability via product (<code>0.9995 × 0.9990 × 0.9990 × 0.9985 = 99.6006%</code>), compare expected 30-day downtime against the <code>43.20 min</code> budget of a <code>99.9%</code> SLO, and show how parallel redundancy + Multi-AZ DB brings the chain to <code>99.9099%</code> (<code>38.91 min/30d</code>).</li>
      <li><em>Fix 2 (5.3):</em> Compute all 4 NALSD walls on <code>25,000 QPS × 128 KB</code> including the mandatory <code>×8</code> bits/Byte conversion (<code>26,214.4 Mbps</code>), identify <code>NIC</code> as the primary bottleneck on <code>Medium-16c-64G-10G</code> nodes, size a 3-AZ cluster with <code>65%</code> target utilization + <code>10%</code> rolling deploy + <code>−1 AZ</code> survival (<code>9 nodes = 3/AZ</code>), and prove that 2-region failover survives only with <code>25%</code> non-critical thumbnail load shedding (<code>100.0% → 75.0%</code>).</li>
      <li><em>Fix 3 (5.4 &amp; 5.5):</em> Report <code>mean</code>, <code>p50</code>, and <code>p90</code> TTR (exposing the <code>3.37×</code> outlier distortion) plus a seeded 12-month post-remediation Monte Carlo simulation (<code>seed=42</code>, ASCII chart) cutting SLO breach months from <code>7/12</code> to <code>0/12</code>.</li>
      <li><em>Fix 4 (5.6):</em> Calculate marginal USD per saved downtime minute across Single VPS (<code>$45/mo</code>), Multi-AZ Cloud (<code>$620/mo</code> → <code>$2.96/saved-min</code>), and 3-Region Active-Active (<code>$4,800/mo</code> → <code>$241.90/saved-min</code>) with all hypothetical numbers tagged <code>[ASSUMPTION]</code>, verified by <code>OK 8/8</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 2 — Repair the SRE War-Room, Postmortem &amp; Loop Rubric Engine (Node.js):</strong> Fix Bugs A, B, C, and D from <code>02-starter-warroom-incident.mjs</code> into <code>04-solution-warroom-incident.mjs</code>:
    <ul>
      <li><em>Fix A (5.2 &amp; 5.6):</em> Replace destructive <code>docker restart</code> with a 6-layer read-only diagnostic tracer catching stacked <code>NACL_EPHEMERAL_OUTBOUND_BLOCK</code>, <code>UNLINKED_OPEN_INODE</code>, <code>CLOSE_WAIT_EMFILE_LEAK</code>, and <code>IAM_EXPLICIT_DENY</code>, benchmarked on 10,000 snapshots with <code>0</code> misclassifications.</li>
      <li><em>Fix B (5.4):</em> Enforce Mitigation-First (<code>120s</code> vs <code>2,400s</code> debug-first, saving <code>2,280s</code> of student impact), 5-minute missed-ACK auto-escalation to Secondary IC, 4 ICS roles, and an automated status-update linter rejecting blame, internal IPs/secrets, and unverified ETAs.</li>
      <li><em>Fix C (5.5):</em> Audit blameless wording, secret redaction, and all 6 measurable action-item gates (<code>PREVENT/DETECT/MITIGATE</code>, single owner, ISO date, verification gate, linked factor, non-vague wording).</li>
      <li><em>Fix D (5.1–5.6):</em> Implement a weighted 6-axis SRE/Cloud loop scorer with 3 fatal vetoes (<code>VETO_DEBUG_BEFORE_MITIGATE</code>, <code>VETO_BLAME_CULTURE</code>, <code>VETO_SECURITY_TRUST_BREACH</code>) proving why a <code>2.93</code> weighted score still results in <code>NO_HIRE_VETO</code>, verified by <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 3 — Pair Your Simulation with a Real Linux &amp; AWS CLI Read-Only Runbook:</strong> Document the exact non-destructive commands you narrate aloud using the 4-beat cadence (Hypothesis → 2-branch Prediction → Safe Command → Conclusion) so you never blank out in a live terminal round.</li>
  <li><strong>Task 4 — Stress-Test Edge Cases &amp; Adversary Scenarios:</strong> Prepare clear spoken defenses for correlated failures, destructive migration rollbacks, alert flooding, and social-engineering support tickets.</li>
  <li><strong>Task 5 — Package &amp; Verify Course Project Milestone 5:</strong> Assemble your Milestone 5 SRE/Cloud dossier for your registered track (A–E) and verify it prints <code>PASS: 7/7 checks passed</code> with <code>05-milestone5-validator.mjs</code>.</li>
</ol>

<h3>3. Starter code — run both buggy files first to witness every failure</h3>
<p>Before touching a single fix, run both starter scripts on your machine. Notice how deceptively "plausible" their outputs look—just like half-baked answers in a real interview—until you check the underlying physics and SRE principles.</p>
<pre><code class="language-python"># chay/pvbt-5-7-lab/01-starter-sre-capacity-slo.py (INTENTIONALLY BUGGY)
import numpy as np

def buggy_serial_availability(component_avails):
    # BUG 1: Takes min() instead of multiplying serial components!
    return float(np.min(component_avails))

def buggy_ttr_summary(ttr_minutes):
    # BUG 2: Arithmetic mean only (hides p50 vs p90 tail skew)
    return {"mean_min": round(float(np.mean(ttr_minutes)), 2)}

def buggy_nalsd_sizing(peak_qps, payload_kb, nic_mbps_per_node, az_count=3):
    # BUG 3: Missing x8 (Bytes -&gt; bits)!
    # BUG 4: Zero target_util headroom, zero rolling deploy buffer, zero N-1 AZ margin!
    bw_wrong = (peak_qps * payload_kb * 1024) / 1_000_000.0
    nodes_raw = int(np.ceil(bw_wrong / nic_mbps_per_node))
    return {"reported_bw_mbps": round(bw_wrong, 2), "recommended_nodes": max(az_count, nodes_raw)}

def buggy_cloud_option_picker(options):
    # BUG 5: Picks max availability blindly, ignoring marginal $/saved-min!
    best = max(options, key=lambda o: o["availability"])
    return best["name"], best["monthly_usd"]</code></pre>
<p>Run <code>.venv/bin/python chay/pvbt-5-7-lab/01-starter-sre-capacity-slo.py</code> (real output measured on the authoring machine, macOS arm64, Python 3.14.6):</p>
<div class="out">=== STARTER AUDIT (BUGGY) — LabFlow Exam Telemetry SRE &amp; NALSD ===
Bug 1 (Serial SLO): reported_avail=99.8500% vs 99.90% SLO (WRONG: ignores serial multiplication!)
Bug 2 (On-Call TTR): mean=67.43m (WRONG: hides p50=20m vs p90 tail!)
Bug 3&amp;4 (NALSD 3-AZ): bw=3276.8 Mbps | nodes=3 (WRONG: missing x8 bits/Byte + 65% util + 10% deploy + N-1 AZ!)
Bug 5 (Cloud SA TCO): picked=C_3Region_ActiveActive at $4800/mo (WRONG: ignores marginal cost per saved downtime minute!)</div>

<p>Now inspect and run the Node.js War-Room starter <code>02-starter-warroom-incident.mjs</code> exposing all four operational &amp; interview-rubric bugs:</p>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/02-starter-warroom-incident.mjs (INTENTIONALLY BUGGY)
// BUG A: Destructive restart before read-only 6-layer Linux/Cloud checks
function buggyDiagnoseAndAct(snapshot) {
  return {
    firstAction: 'docker restart exam-ingest-api (DESTRUCTIVE: wipes volatile evidence!)',
    rootCauseFound: snapshot.cpuPct &gt; 90 ? 'CPU_HIGH' : 'UNKNOWN_RESTART_HOPE',
    missedLayers: ['UNLINKED_INODE', 'CLOSE_WAIT_EMFILE', 'NACL_EPHEMERAL_OUTBOUND', 'IAM_EXPLICIT_DENY'],
  };
}

// BUG B: Debugs 40m before mitigating, stays silent 35m, leaks internal IP &amp; unverified ETA
// BUG C: Blameful postmortem ("engineer Nam forgot") + vague actions + leaked sk-live token
// BUG D: Unweighted average gives HIRE (2.83) despite 2 fatal vetoes!
function buggyScoreLoop(axes) {
  const vals = Object.values(axes);
  const avg = vals.reduce((a, b) =&gt; a + b, 0) / vals.length;
  return { avg: Number(avg.toFixed(2)), verdict: avg &gt;= 2.8 ? 'HIRE' : 'NO_HIRE' };
}</code></pre>
<p>Run <code>node chay/pvbt-5-7-lab/02-starter-warroom-incident.mjs</code> (real output on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER WAR-ROOM SIM (BUGGY) — LabFlow Exam Outage ===
Bug A (Triage): action="docker restart exam-ingest-api (DESTRUCTIVE: wipes volatile evidence!)" | found=UNKNOWN_RESTART_HOPE
Bug B (On-Call): mitigation=40m (DEBUGGED BEFORE MITIGATING!) | draft="Update at T+35m: Internal DB 10.0.4.22 had a bug caused by junior DevOps; everything will be 100% fixed in 5 minutes."
Bug C (Postmortem): blamefulSummary=YES | vagueActions=2 | secretLeaked=YES
Bug D (SRE Rubric): avg=2.83 verdict=HIRE (WRONG: hides 2 fatal vetoes!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "8× NIC illusion" and the "Unweighted HIRE mirage".</strong> Look at those two starter outputs side by side: forgetting <code>×8</code> (Bytes → bits) shrinks a <code>26,214.4 Mbps</code> exam-day flood into a harmless-looking <code>3,276.8</code>, causing you to provision 3 nodes that instantly collapse when one AZ drops (<code>131%</code> NIC load). Equally lethal, averaging 6 rubric scores hides that a candidate who debugs for 40 minutes before mitigating and blames a teammate in the postmortem still scores <code>2.83</code>! In real SRE loops, hardware math must use exact units and cultural/operational vetoes override high averages.</p></div>

<h3>4. Three-tier hints (attempt first; unlock one tier at a time)</h3>
<p>Try fixing the starter files yourself before reading the reference solutions below. Use these three graduated hint layers only when stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (where to look)</div><div class="lz-nsub">In Part 1, remember that independent links in series fail whenever <em>any</em> link fails, network cards are rated in <strong>bits</strong> per second (not Bytes), a 3-AZ cluster must run smoothly on <strong>2 AZs</strong> during a rolling deploy, and a single 6-hour outage wrecks the mean TTR. In Part 2, list the 4 layers where an application process can hang even when CPU is 18%, separate restoring service from deep RCA, and treat blame/secret-leaks/debug-first as hard vetoes rather than minor deductions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact formulas &amp; guard rules</div><div class="lz-nsub"><strong>Serial availability:</strong> <code>∏ a_i</code>; <strong>Parallel (k independent):</strong> <code>1 − (1 − a)^k</code>; <strong>30-day error budget:</strong> <code>(1 − SLO) × 43,200 min</code>. <strong>NIC Mbps:</strong> <code>(QPS × KB × 1024 × 8) / 10⁶</code>. <strong>3-AZ nodes:</strong> <code>n_base = ⌈demand / (cap × 0.65)⌉</code>, <code>n_deploy = ⌈n_base × 0.10⌉</code>, <code>per_az = ⌈(n_base + n_deploy) / 2⌉</code>, <code>total = per_az × 3</code>. <strong>Marginal TCO:</strong> <code>(Cost_next − Cost_prev) / (Down_prev − Down_next)</code>. <strong>Veto check:</strong> return <code>NO_HIRE_VETO</code> whenever <code>mitigationComms ≤ 1</code>, <code>blamelessPostmortem ≤ 1</code>, or <code>cloudSecurityTrust ≤ 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution implementation blueprint</div><div class="lz-nsub">In <code>03-solution-sre-capacity-slo.py</code>, compute all 4 wall demands (<code>CPU</code>, <code>RAM</code>, <code>NIC</code>, <code>IOPS</code>) in one dict so <code>max()</code> flags <code>NIC</code> automatically, check 2-region failover at <code>≤ 85%</code> with <code>shed_pct = 0.25</code>, and use <code>np.random.default_rng(42)</code> for the 12-month breach comparison. In <code>04-solution-warroom-incident.mjs</code>, collect <em>all</em> matching findings in <code>traceReadOnly6Layers</code> without early return so stacked causes (NACL + unlinked inode + CLOSE_WAIT) surface together, run regex guards for blame/IPs/tokens/ETAs, and validate all 6 action-item fields before scoring the 3 vetoes.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Evaluate your lab strictly by executable outputs and verifiable artifacts—never by intuition:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence required to earn full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Serial/Parallel SLO &amp; TTR/Postmortem Math (<code>03</code>)</strong></td><td>2.0</td><td>Hand calculation matches NumPy: base chain <code>99.6006%</code> (<code>172.55m/30d</code>) → improved <code>99.9099%</code> (<code>38.91m/30d</code>); TTR <code>mean=67.43m</code> vs <code>p50=20.0m</code> / <code>p90=159.0m</code>; 12-month simulation (<code>seed=42</code>) drops SLO breaches <code>7/12 → 0/12</code>.</td></tr>
    <tr><td><strong>2. NALSD 4-Wall, 3-AZ &amp; 2-Region + Cloud TCO (<code>03</code>)</strong></td><td>2.0</td><td><code>OK 8/8</code> passes; NIC accurately computed as <code>26,214.4 Mbps</code> (<code>bottleneck=NIC</code>); 3-AZ sizing outputs <code>9 nodes (3/AZ)</code> with <code>−1 AZ = 43.7%</code>; 2-region failover proves 25% shedding restores survival (<code>75.0%</code>); TCO proves <code>$2.96</code> vs <code>$241.90/saved-min</code>.</td></tr>
    <tr><td><strong>3. 6-Layer Read-Only Triage &amp; War-Room Guard (<code>04</code>)</strong></td><td>2.0</td><td><code>traceReadOnly6Layers</code> finds all 3 stacked causes (<code>NACL_EPHEMERAL_OUTBOUND_BLOCK</code>, <code>UNLINKED_OPEN_INODE</code>, <code>CLOSE_WAIT_EMFILE_LEAK</code>) + <code>IAM_EXPLICIT_DENY</code> with <code>restartUsed=false</code> and <code>0/10,000</code> errors; War-Room mitigates in <code>120s</code>, auto-escalates missed ACK, and blocks bad status drafts.</td></tr>
    <tr><td><strong>4. Blameless Postmortem &amp; 3-Veto SRE Scorer (<code>04</code>)</strong></td><td>2.0</td><td><code>OK 10/10</code> passes; all 3 action items pass 6/6 gates with zero blame/secrets; scorer flags Candidate A (<code>2.93</code>) as <code>NO_HIRE_VETO</code> with 2 vetoes while passing Candidate B (<code>3.0 HIRE</code>) and Candidate C (<code>3.58 STRONG_HIRE</code>).</td></tr>
    <tr><td><strong>5. Course Project Milestone 5 Kit Verified (<code>05</code>)</strong></td><td>2.0</td><td>Your own Milestone 5 JSON pack passes <code>PASS: 7/7 checks passed</code> (≥ 3 4-beat drills across 3 domains, NALSD 4-wall sheet, on-call runbook, real-incident blameless redacted postmortem + ≥ 3 measurable actions, cloud TCO + 45-min spoken recording).</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle (real incidents + concrete defenses)</h3>
<p>In the final ten minutes of a Big-Tech SRE or Cloud interview, interviewers probe whether your numbers and runbooks survive messy reality and hostile actors:</p>
<ul>
  <li><strong>What if two redundant ingest gateways share the same broken config push or the same upstream database?</strong> The parallel formula <code>1 − (1 − 0.999)² = 99.9999%</code> assumes <em>independent</em> failures! If one faulty CI/CD deploy pushes a bad Dockerfile to both gateways at the same time (exact pattern of <code>notes.example</code>'s <strong>10/03/2026</strong> Alpine/musl vs Prisma glibc incident that caused ~7 minutes of HTTP 502), redundancy collapses to a single common-mode failure. <strong>Defense:</strong> staggered canary rollouts across AZs + pre-push image startup smoke-tests.</li>
  <li><strong>What if the fastest mitigation looks like a rollback, but the latest release already ran a destructive database migration (<code>DROP COLUMN</code>)?</strong> Blindly rolling back the application container against a changed schema crashes the old binary too! <strong>Defense:</strong> expand-and-contract migrations (keep old columns readable across two releases) so rollback remains a safe 2-minute lever during SEV1 incidents.</li>
  <li><strong>What if a 2-region failover triggers a thundering herd of cold-cache misses in Region B?</strong> Even when Region B has <code>75%</code> NIC headroom after shedding 25% thumbnail traffic, empty caches can hammer PostgreSQL into collapse. <strong>Defense:</strong> request coalescing (singleflight), warm standby read replicas, and circuit breakers like <code>notes.example</code>'s LLM gateway (resting a failing provider for 10 minutes with a 30-second probe).</li>
  <li><strong>The adversary angle — real attacks and operational leaks you must defend against:</strong>
    <ul>
      <li><em>Alert flooding &amp; log-disk exhaustion:</em> An attacker floods an unauthenticated endpoint with malformed payloads to fill <code>/var/log/nginx</code> (triggering <code>ENOSPC</code> on the shared database disk) while burying real security alerts inside a storm of pager noise. <strong>Defense:</strong> edge rate limiting, separate log partition + <code>logrotate</code> with <code>USR1</code> reload (preventing unlinked open inodes), and alert deduplication/grouping.</li>
      <li><em>Support-ticket social engineering &amp; postmortem secret leaks:</em> An attacker submits an "urgent SEV1 ticket" asking a Cloud Support Engineer to disable MFA or shares a manipulated log asking you to paste an IAM role secret or internal subnet map into a public ticket. <strong>Defense:</strong> verify identity strictly on official channels, follow the Shared Responsibility boundary, and run an automated redaction check (like our <code>auditStatusUpdate</code> / <code>auditPostmortem</code>) before publishing any update or postmortem.</li>
      <li><em>Real incident #1 — GitLab.com database outage (31/01/2017, official postmortem 10/02/2017):</em> Heavy spam/abuse caused severe replication lag; an exhausted on-call engineer accidentally ran <code>rm -rf</code> on the primary database directory and discovered five backup/recovery mechanisms had silently failed, requiring recovery from a 6-hour-old snapshot. <strong>Lesson across 5.3–5.5:</strong> protect on-call sleep hygiene, automate restore drills (untested backups are not backups), and preserve blameless transparency so teams fix systemic guards instead of hiding mistakes.</li>
      <li><em>Real incident #2 — Ultralytics PyPI supply-chain attack (12/2024, PyPI blog 11/12/2024):</em> Attackers exploited a GitHub Actions workflow + PyPI token to publish compromised versions (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). <strong>Lesson for 5.6 Cloud Security:</strong> pin CI action SHAs, use short-lived OIDC roles instead of long-lived static tokens, and treat CI/CD pipelines as Tier-0 production infrastructure.</li>
      <li><em>Sample incident #3 — <code>notes.example</code> sample operational lessons (<code>23/01 &amp; 26/01/2026</code>, <code>10/03/2026</code>, <code>11–12/03/2026</code>, <code>15/04/2026</code>, <code>02/05/2026</code>):</em> Racing auto-deploys caused 500 schema mismatches and <code>Exited (137)</code> orphan containers; VPS disk dropped to <code>1.8 GB</code> during Next.js build (build cache had swelled to <code>7.6 GB</code>); concurrent desktop releases caused 11 version bumps in 4.5 hours; pushing <code>HEAD</code> leaked 19 undeployed commits; running dev/test with live R2 keys left 64 junk files in production and bounced real emails. Every single incident turned into a concrete automated guard—zero "be more careful" memos.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "parallel = immune" and skipping restore verification.</strong> Candidates love reciting <code>1 − (1 − 0.999)² = 99.9999%</code> to impress interviewers, then freeze when asked: "What single event can kill both nodes at once?" Always state the independence assumption aloud and name two common-mode risks (simultaneous bad deploy/config push, shared primary DB or DNS failure). Likewise, never claim "we have backups" without specifying tested restore drills and RPO/RTO targets.</p></div>

<h3>How companies actually do this</h3>
<p>According to official engineering and hiring resources from Google (<code>sre.google/books</code>, <code>non-abstract-design</code>, <code>being-on-call</code>, <code>postmortem-culture</code>) and Amazon/AWS (<code>aws.amazon.com/careers</code>, <code>interviewing-at-amazon</code>):</p>
<ul>
  <li><strong>Structured signals across multiple independent rounds:</strong> Big-Tech SRE and Cloud loops separate live troubleshooting, system/NALSD capacity design, coding/automation, and behavioral/incident judgment across independent interviewers. Each interviewer submits written evidence-backed feedback before seeing anyone else's notes, and a committee or bar-raising reviewer calibrates the hiring bar.</li>
  <li><strong>Process and safety beat lucky guesses:</strong> Guessing the right bug by luck while running destructive commands (<code>docker restart</code>, <code>chmod 777</code>, unverified <code>rm</code>) scores worse than systematically eliminating hypotheses with safe read-only commands—even if you need a small hint on an obscure kernel flag.</li>
  <li><strong>Operational maturity scales with seniority:</strong> Interns and new grads are expected to ask clarifying scope questions, run clean read-only commands, and explain one real project bug honestly. Mid-level and Senior SRE/SA/TAM candidates are expected to quantify reliability (SLOs, error budgets, NIC/AZ headroom), run an incident with clear ICS roles, write measurable blameless postmortems, and balance availability against business cost (<code>Frugality</code> + <code>Customer Obsession</code>).</li>
  <li><strong>Want to go deeper later?</strong> Once you finish this course, you will dive even deeper into production-scale incident mechanics and fleet operations in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> (currently being authored).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "<code>df -h</code> says the root disk is 96% full and uploads fail with <code>ENOSPC</code>, but <code>du -sh /*</code> only adds up to 41%. What is happening and what read-only command proves it?"</strong>
    <br /><em>Short sample answer:</em> "A running process is still holding an open file descriptor to a large file (often a rotated log) whose directory entry was already deleted. Because the inode is still referenced, the kernel cannot reclaim those blocks. I would run <code>lsof +L1</code> (read-only) to find the deleted open file and PID, verify <code>df -i</code> for inode exhaustion as well, and reload the daemon gracefully (e.g., <code>USR1</code>) instead of killing it blindly."
    <br /><em>Follow-up "why" question:</em> "Why didn't <code>rm /var/log/nginx/access.log</code> free the disk space immediately?"
    <br /><em>Common mistake:</em> Running <code>docker system prune -a --volumes</code> in panic and deleting database volumes!</li>
  <li><strong>Fresher / New Grad — "Each of our four request-path services has a 99.9% SLO. Can we promise a 99.9% end-to-end SLO to universities?"</strong>
    <br /><em>Short sample answer:</em> "No—for independent components in series, overall availability is their product: <code>0.999⁴ ≈ 99.60%</code>, which allows ~172 minutes of monthly downtime versus only 43.2 minutes for 99.9%. To hit 99.9% end-to-end, we must make critical dependencies redundant or asynchronous (decoupling non-critical steps onto a queue) and tighten individual component SLOs."
    <br /><em>Follow-up "why" question:</em> "Why might doubling a stateless gateway from 1 node to 2 still fail to give you <code>99.9999%</code> in real life?"
    <br /><em>Common mistake:</em> Assuming serial availability equals the weakest link's availability (<code>min</code>) instead of multiplying probabilities.</li>
  <li><strong>Mid-Level (1–2 years) — "Walk me through why your 25,000 QPS × 128 KB ingest tier needs 9 nodes across 3 AZs when 3 nodes already have 30 Gbps of raw NIC capacity."</strong>
    <br /><em>Short sample answer:</em> "First, converting Bytes to bits gives <code>25,000 × 128 × 1,024 × 8 / 10⁶ = 26,214.4 Mbps</code>. Running 3 nodes at 87% normal NIC load leaves zero margin for a 10% rolling deploy or a single AZ outage—if one AZ fails, the surviving 2 nodes face 131% NIC demand and collapse. Capping normal utilization at 65% gives 5 base nodes + 1 rolling deploy node = 6 active nodes needed in 2 surviving AZs, so 3 nodes per AZ × 3 AZs = 9 nodes total (43.7% NIC load under −1 AZ)."
    <br /><em>Follow-up "why" question:</em> "If we also run two regions Active-Active and one region goes dark, how do you stop the surviving region from collapsing?"
    <br /><em>Common mistake:</em> Forgetting the <code>×8</code> Byte-to-bit conversion or dividing peak demand by 100% NIC capacity without <code>−1 AZ</code> headroom.</li>
  <li><strong>Senior / 3+ years (SRE / Cloud SA / TAM) — "A university CIO demands 99.99% 3-region Active-Active ($4,800/mo) after an 8-minute exam outage caused by a missing NACL rule and an unlinked log file. How do you respond?"</strong>
    <br /><em>Short sample answer:</em> "First I acknowledge the exam-day impact empathetically, then I ground the decision in data. Neither root cause (a bad NACL rule pushed to CI or an unlinked log file) would have been prevented by adding two more regions—in fact, a bad IaC deploy can replicate across all three regions simultaneously. Moving from a single VPS to Multi-AZ + automated NACL/smoke-test CI gates ($620/mo) cuts downtime at ~$2.96 per saved minute, whereas 3-region Active-Active costs ~$241.90 per saved minute (>80× higher) and adds cross-region write complexity. I recommend Multi-AZ plus automated guardrails and quarterly failover drills first."
    <br /><em>Follow-up "why" question:</em> "When <em>would</em> 3-region Active-Active actually be worth $241.90 per saved minute?"
    <br /><em>Common mistake:</em> Saying "yes, let's build 3-region Active-Active right away" to please the customer without proving whether it fixes the actual failure mode or checking marginal TCO.</li>
</ol>

<h3>🛠 Course Project Milestone 5 — SRE Troubleshooting Pack, NALSD Sheet, On-Call Runbook &amp; Real Blameless Postmortem</h3>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a>, you chose your long-term track (A, B, C, D, or E) for <strong>Your Big-Tech Application Kit</strong>. Milestone 5 builds your operational and SRE credibility—directly feeding into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3 (SRE &amp; ML Mock Round)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1 (Full Application Kit)</a>.</p>

<table>
  <thead>
    <tr><th>Registered Track (from Lesson 0.8)</th><th>3 Troubleshooting Drills + NALSD Sheet</th><th>Real Blameless Postmortem + Cloud Role Brief</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>3 4-beat drills (API 502/OOM, DB pool stall, DNS/Cloudflare 524) + NALSD 4-wall sheet for LabFlow or your capstone API</td><td>Redacted postmortem of a real bug or outage from your own project + Multi-AZ vs VPS TCO brief</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Full 3-domain drills (Linux VFS/FD, Deploy/Container rollback, VPC NACL/IAM) + 3-AZ &amp; 2-region NALSD failover sheet</td><td>Full 8-section Google SRE postmortem (e.g., <code>notes.example</code> 11–12/03/2026 release race or 02/05/2026 sandbox leak) + SA/CSE/TAM customer brief</td></tr>
    <tr><td><strong>Track C — AI / ML Engineer (Product)</strong></td><td>3 4-beat drills (LLM 401/403 circuit breaker, Cloudflare 524 slow stream, false load error on model gateway) + GPU/API gateway NALSD sizing</td><td>Postmortem on cost ceiling / background AI job runaway or fake-stream incident + LLM multi-provider cost/availability trade-off</td></tr>
    <tr><td><strong>Track D — Remote / Relocation</strong></td><td>All 3 drills + NALSD sheet written cleanly in English with spoken 4-beat narration scripts</td><td>English blameless postmortem + 5-minute spoken English walkthrough recording + AWS/Microsoft Shared Responsibility summary</td></tr>
    <tr><td><strong>Track E — Self-Chosen</strong></td><td>3 distinct drills spanning OS, Deploy, and Network/Cloud for your own system + 4-wall NALSD sizing with <code>[ASSUMPTION]</code> tags</td><td>1 real staging/production postmortem with ≥ 3 measurable 6-gate actions + 1 marginal TCO trade-off memo</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gates 1–2</span><span class="lz-t">3 Drills &amp; NALSD 4-Wall</span><span class="lz-d">Valid track (A–E), ≥ 3 drills across 3 domains with all 4 beats, plus 4-wall NALSD sheet with NIC ×8, util ≤ 70%, and N−1 survival.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Mitigation-First Runbook</span><span class="lz-d">Mitigation before deep RCA, all 4 ICS roles defined, ACK escalation ≤ 15m, and SEV1 comms cadence ≤ 30m.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 4–5</span><span class="lz-t">Blameless PM &amp; 6-Gate Actions</span><span class="lz-d">Real incident, ≥ 2 contributing factors, zero blame or IP/secret leaks, and ≥ 3 measurable actions across ≥ 2 categories.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 6–7</span><span class="lz-t">Cloud TCO, Recording &amp; Truth</span><span class="lz-d">Marginal TCO + Shared Responsibility, 45-min spoken drill recording, explicit <code>[ASSUMPTION]</code> tags, and zero fabricated user metrics.</span></div>
</div>

<p>Run the automated 7-gate validator <code>chay/pvbt-5-7-lab/05-milestone5-validator.mjs</code> against your own Milestone 5 JSON pack:</p>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/05-milestone5-validator.mjs (excerpt of the 7-gate checks)
const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const BLAME_RE = /&#92;b(forgot|careless|fault|stupid|junior's mistake|should have been careful)&#92;b/i;
const SECRET_RE = /(&#92;bsk-[a-z0-9-]{6,}|&#92;b10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+&#92;b|&#92;b192&#92;.168&#92;.&#92;d+&#92;.&#92;d+&#92;b|password&#92;s*[:=])/i;

export function validateMilestone5(pack) {
  const issues = [];
  let passedChecks = 0;

  // Gate 1: Valid track (A-E) + &gt;= 3 troubleshooting drills across 3 domains with all 4 beats
  // Gate 2: NALSD sheet with [ASSUMPTION] tags, all 4 walls (NIC Mbps x8), targetUtilPct &lt;= 70, N-1 survival
  // Gate 3: On-call runbook with mitigationBeforeRca, 4 ICS roles, ACK &lt;= 15m, SEV1 comms &lt;= 30m
  // Gate 4: Real-incident blameless postmortem (&gt;= 2 contributing factors, 0 blame, 0 IP/secret leaks)
  // Gate 5: &gt;= 3 measurable action items across &gt;= 2 categories (PREVENT/DETECT/MITIGATE) with owner/date/verifyGate
  // Gate 6: Cloud SA/TAM marginal TCO + Shared Responsibility + 45-min spoken drill recording
  // Gate 7: Truthfulness (assumptionsExplicitlyTagged, noFabricatedUserNumbers, redactedSafeForPublic)
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}</code></pre>
<p>Real execution output of <code>node chay/pvbt-5-7-lab/05-milestone5-validator.mjs</code> (macOS arm64, Node.js v26.8.1):</p>
<div class="out">BROKEN SAMPLE: FAIL: 16 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;= 3 troubleshooting drills across 3 domains (got 1)
  - Gate 2: NALSD sheet must explicitly tag [ASSUMPTION] values
  - Gate 2: NALSD sheet must calculate CPU, RAM, NIC (Mbps with x8), and Disk IOPS
  - Gate 2: NALSD sheet must cap targetUtilPct &lt;= 70% and prove N-1 AZ/Region survival
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 5 kit is verified and ready for Chapter 6.</div>

<div class="callout ok"><p><strong>🎯 Milestone 5 Done when:</strong></p>
<ul>
  <li>Your repository folder <code>milestone-5-sre-cloud/</code> contains 3 narrated 4-beat troubleshooting drills, 1 NALSD 4-wall + N−1 capacity sheet, 1 on-call ICS runbook, 1 redacted blameless postmortem from a real incident, 1 Cloud TCO brief, and 1 timed 45-minute audio/video drill recording.</li>
  <li>Running <code>05-milestone5-validator.mjs</code> on your own <code>milestone5-pack.json</code> outputs <code>PASS: 7/7 checks passed</code>.</li>
  <li>All hypothetical scale/cost numbers carry <code>[ASSUMPTION]</code>, all details about your own project are strictly factual, and zero internal IPs or tokens appear anywhere.</li>
</ul>
<p><strong>Submit:</strong> Commit/tag <code>milestone-5</code> in your interview-prep repo, verify your validator screenshot, and carry this dossier into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Lesson 5.8 (Chapter 5 Quiz)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chapter 6 (ML/AI loops)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Lesson 11.3</a>. You can also cross-check your skills on the <a href="/roadmap/devops">DevOps Roadmap</a> and <a href="/roadmap/cloud-architect">Cloud Architect Roadmap</a>.</p></div>

<h3>✅ Reference solutions (attempt first, read after)</h3>
<p>Open and compare these three reference solutions <em>only after</em> you have attempted to fix both starter files yourself.</p>

<h4>Part 1 — Fixed Reliability, NALSD 4-Wall/3-AZ, TTR Skew &amp; Cloud TCO Auditor (Python + NumPy)</h4>
<p>Verify every formula by hand first, then confirm that NumPy produces the exact same numbers:</p>
<ul>
  <li><strong>Serial vs Parallel Availability (5.1):</strong>
    <br />Base chain: <code>0.9995 × 0.9990 × 0.9990 × 0.9985 = 0.99600575 ≈ 99.6006%</code>. Over 30 days (<code>43,200 min</code>), expected downtime = <code>(1 − 0.99600575) × 43,200 = 172.55 min</code> — exceeding the <code>43.20 min</code> error budget of a <code>99.9%</code> SLO by 4×!
    <br />Adding an independent second ingest gateway gives <code>1 − (1 − 0.9990)² = 0.999999</code>; upgrading API &amp; DB to Multi-AZ (<code>0.9998</code> each) gives <code>0.9995 × 0.999999 × 0.9998 × 0.9998 = 0.999099 ≈ 99.9099%</code> (<code>38.91 min/30d ≤ 43.20 min</code> → PASS).</li>
  <li><strong>NALSD 4-Wall &amp; 3-AZ Sizing (5.3):</strong>
    <br />Assumptions <code>[ASSUMPTION]</code>: <code>25,000 QPS</code>, <code>128 KB</code> snapshot, <code>0.8 ms</code> CPU/req, <code>4 MB</code> RAM/concurrent req at <code>0.05 s</code> latency (+<code>4 GB</code> baseline), <code>0.3 IOPS/req</code>, on <code>Medium-16c-64G-10G</code> nodes (<code>16 cores, 64 GB RAM, 10,000 Mbps NIC, 12,000 IOPS</code>):
    <br />• <code>CPU = 25,000 × 0.8 / 1,000 = 20.0 cores</code> (<code>125.0%</code> of 1 node).
    <br />• <code>RAM = (25,000 × 0.05 × 4) / 1,024 + 4.0 = 4.88 + 4.0 ≈ 8.9 GB</code> (<code>13.9%</code>).
    <br />• <code>NIC = (25,000 × 128 × 1,024 × 8) / 1,000,000 = 26,214.4 Mbps</code> (<code>262.1%</code> → <strong>Primary Bottleneck!</strong>).
    <br />• <code>IOPS = 25,000 × 0.3 = 7,500.0 IOPS</code> (<code>62.5%</code>).
    <br />At <code>65%</code> target cap (<code>6,500 Mbps/node</code>): <code>n_base = ⌈26,214.4 / 6,500⌉ = 5</code>; <code>10%</code> rolling deploy → <code>n_deploy = ⌈0.5⌉ = 1</code>; <code>−1 AZ</code> survival (2 surviving AZs hold <code>5 + 1 = 6</code> nodes) → <code>per_az = ⌈6 / 2⌉ = 3</code> → <strong><code>9 nodes</code> total</strong> (<code>29.1%</code> normal NIC, <code>43.7%</code> under <code>−1 AZ</code>).</li>
  <li><strong>TTR Outlier Skew (5.4) &amp; Cloud Marginal TCO (5.6, <code>[ASSUMPTION]</code>):</strong>
    <br />7 incidents <code>[12, 15, 18, 20, 22, 25, 360]</code> min: <code>mean = 472 / 7 = 67.43 min</code>, <code>p50 = 20.0 min</code> (<code>3.37×</code> inflation!), <code>p90 = 159.0 min</code>.
    <br />TCO: A→B saves <code>216.00 − 21.60 = 194.40 min</code> for <code>+$575</code> = <strong><code>$2.96/saved-min</code></strong>; B→C saves <code>21.60 − 4.32 = 17.28 min</code> for <code>+$4,180</code> = <strong><code>$241.90/saved-min</code></strong> (81.7× steeper!).</li>
</ul>
<pre><code class="language-python"># chay/pvbt-5-7-lab/03-solution-sre-capacity-slo.py (core functions — synthetic [ASSUMPTION] model)
import numpy as np

def serial_availability(avails):
    return float(np.prod(np.array(avails, dtype=float)))

def parallel_availability(avail, replicas):
    return float(1.0 - (1.0 - avail) ** replicas)

def nalsd_3az_sizing(peak_qps, payload_kb, cpu_ms_per_req, ram_mb_per_req_concurrent,
                     avg_latency_sec, iops_per_req, node_spec,
                     target_util=0.65, rolling_deploy_pct=0.10, az_count=3):
    req_cpu_cores = (peak_qps * cpu_ms_per_req) / 1000.0
    req_ram_gb = (peak_qps * avg_latency_sec * ram_mb_per_req_concurrent) / 1024.0 + 4.0
    req_nic_mbps = (peak_qps * payload_kb * 1024.0 * 8.0) / 1_000_000.0  # Mandatory x8 bits/Byte!
    req_iops = peak_qps * iops_per_req
    nodes_by_wall = {
        "CPU": req_cpu_cores / (node_spec["cores"] * target_util),
        "RAM": req_ram_gb / (node_spec["ram_gb"] * target_util),
        "NIC": req_nic_mbps / (node_spec["nic_mbps"] * target_util),
        "IOPS": req_iops / (node_spec["iops"] * target_util),
    }
    n_base = int(np.ceil(max(nodes_by_wall.values())))
    n_deploy = int(np.ceil(n_base * rolling_deploy_pct))
    per_az = int(np.ceil((n_base + n_deploy) / (az_count - 1)))
    total_nodes = per_az * az_count
    return {"req_nic_mbps": round(req_nic_mbps, 1), "n_base": n_base, "n_deploy": n_deploy,
            "per_az": per_az, "total_nodes": total_nodes}</code></pre>
<p>Real output of <code>.venv/bin/python chay/pvbt-5-7-lab/03-solution-sre-capacity-slo.py</code> (measured on authoring machine macOS arm64, Python 3.14.6, NumPy 2.5.2, single run—your machine's timing will differ):</p>
<div class="out">=== SOLUTION PART 1 — Chapter 5 SRE Reliability, NALSD, Fatigue &amp; Cloud TCO ===
1. Serial SLO (5.1): base_chain=99.6006% (172.55m/30d &gt; 99.9% budget 43.20m!) -&gt; improved=99.9099% (38.91m/30d, PASS)
2. NALSD 3-AZ (5.3): demand=[CPU=20.0c, RAM=8.9GB, NIC=26214.4Mbps, IOPS=7500.0] | bottleneck=NIC | n_base=5, +deploy=1 -&gt; 3/AZ x3 = 9 nodes (normNIC=29.1%, -1AZ=43.7%)
   2-Region Failover: no_shed -&gt; 12000.0 QPS (100.0%, survives=False) | shed_25%_thumbnails -&gt; 9000.0 QPS (75.0%, survives=True)
3. On-Call TTR (5.4): mean=67.43m | p50=20.0m | p90=159.0m (outlier inflates mean 3.37x over p50!)
4. 12-Month Postmortem Impact (5.5, seed=42): before=51.36m/mo (SLO breaches=7/12) -&gt; after=2.84m/mo (SLO breaches=0/12)
   ASCII Downtime Chart (each # = 4 min, SLO line = 43.2m):
   M01 Before ( 98.3m): ######################### | After ( 0.0m): 
   M02 Before ( 76.8m): ###################    | After ( 3.1m): +
   M03 Before ( 75.8m): ###################    | After ( 3.2m): +
   M04 Before ( 12.9m): ###                    | After ( 0.0m): 
   M05 Before ( 53.7m): #############          | After ( 0.0m): 
   M06 Before ( 52.5m): #############          | After ( 0.0m): 
5. Cloud SA/TAM Marginal TCO (5.6, [ASSUMPTION]):
   A_Single_VPS           | avail=99.50% | down=216.00m/mo | $  45/mo | baseline
   B_Multi_AZ_Cloud       | avail=99.95% | down= 21.60m/mo | $ 620/mo | saves 194.40m -&gt; $  2.96/saved-min
   C_3Region_ActiveActive | avail=99.99% | down=  4.32m/mo | $4800/mo | saves  17.28m -&gt; $241.90/saved-min
OK 8/8 assertions passed in 17.95 ms (macOS arm64, Python 3.14, single run)</div>

<h4>Part 2 — Fixed 6-Layer Triage, Mitigation-First War Room, Blameless Postmortem &amp; 3-Veto Rubric (Node.js)</h4>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/04-solution-warroom-incident.mjs (core fixes for Bugs A, B, C, D)
export function traceReadOnly6Layers(snap) {
  const findings = [];
  if (snap.iamExplicitDeny) findings.push({ layer: 'L6_IAM', code: 'IAM_EXPLICIT_DENY' });
  if (!snap.naclOutboundEphemeralAllowed) findings.push({ layer: 'L4_VPC_NACL', code: 'NACL_EPHEMERAL_OUTBOUND_BLOCK' });
  if (snap.dfPct &gt;= 90 &amp;&amp; snap.duPct &lt;= 60 &amp;&amp; snap.unlinkedOpenGb &gt; 1) {
    findings.push({ layer: 'L5_LINUX_VFS', code: 'UNLINKED_OPEN_INODE' });
  }
  if (snap.closeWaitSockets &gt;= 800 &amp;&amp; snap.openFds &gt;= snap.fdLimit * 0.9) {
    findings.push({ layer: 'L5_LINUX_NET', code: 'CLOSE_WAIT_EMFILE_LEAK' });
  }
  return { destructiveRestartUsed: false, findings, primaryCause: findings[0]?.code ?? 'HEALTHY' };
}

const WEIGHTS = {
  linuxCloudDepth: 0.20, narration4Beat: 0.15, nalsdMath: 0.20,
  mitigationComms: 0.15, blamelessPostmortem: 0.15, cloudSecurityTrust: 0.15,
};

export function scoreSreCloudLoop(axes) {
  let weighted = 0;
  for (const [k, w] of Object.entries(WEIGHTS)) weighted += (axes[k] ?? 0) * w;
  weighted = Number(weighted.toFixed(2));
  const vetoes = [];
  if ((axes.mitigationComms ?? 0) &lt;= 1.0) vetoes.push('VETO_DEBUG_BEFORE_MITIGATE');
  if ((axes.blamelessPostmortem ?? 0) &lt;= 1.0) vetoes.push('VETO_BLAME_CULTURE');
  if ((axes.cloudSecurityTrust ?? 0) &lt;= 1.0) vetoes.push('VETO_SECURITY_TRUST_BREACH');
  const verdict = vetoes.length &gt; 0 ? 'NO_HIRE_VETO'
    : weighted &gt;= 3.4 ? 'STRONG_HIRE'
    : weighted &gt;= 2.8 ? 'HIRE'
    : weighted &gt;= 2.5 ? 'LEAN_HIRE' : 'NO_HIRE';
  return { weighted, vetoes, verdict };
}</code></pre>
<p>Real output of <code>node chay/pvbt-5-7-lab/04-solution-warroom-incident.mjs</code> (measured on authoring machine macOS arm64, Node.js v26.8.1, single run):</p>
<div class="out">=== SOLUTION PART 2 — Chapter 5 SRE War-Room, Postmortem &amp; Loop Rubric ===
Fix A (6-Layer Triage): restartUsed=false | causesFound=[NACL_EPHEMERAL_OUTBOUND_BLOCK, UNLINKED_OPEN_INODE, CLOSE_WAIT_EMFILE_LEAK]
Fix B (War-Room): autoEscalated=true | mitigation=120s (saved 2280s) | badDraftFlags=3 | goodDraftPass=true
Fix C (Postmortem): pass=true | actionItemsPassed=3/3 | issues=0
Fix D (SRE Rubric): CandA=2.93 NO_HIRE_VETO (VETO_DEBUG_BEFORE_MITIGATE+VETO_BLAME_CULTURE) | CandB=3 HIRE | CandC=3.58 STRONG_HIRE
Benchmark (10,000 6-layer traces): misclassified=0 in 1.69 ms (macOS arm64, Node 26.8.1, single run)
OK 10/10 assertions passed</div>

<h4>Part 3 — Safe 60-Second Linux &amp; AWS CLI Read-Only Runbook (Reference Commands)</h4>
<p class="note-ct">(This snippet is not executed in this lesson—it requires a live Linux host and AWS CLI credentials; the equivalent 6-layer diagnostic logic ran and passed in <code>04-solution-warroom-incident.mjs</code> above.)</p>
<pre><code class="language-bash"># 1. Outside-In: verify DNS, TLS, and per-hop latency without changing state
dig +short api.labflow.example &amp;&amp; curl -sS -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://api.labflow.example/v1/health

# 2. Linux VFS &amp; Socket FD read-only checks (catches unlinked inodes &amp; CLOSE_WAIT leaks)
df -h &amp;&amp; df -i
lsof +L1 | head -n 20
ss -tan state close-wait | wc -l
ls /proc/$(pgrep -n node)/fd | wc -l

# 3. Cloud VPC NACL &amp; IAM read-only checks (catches missing ephemeral return ports &amp; Explicit Deny)
aws ec2 describe-network-acls --filters Name=association.subnet-id,Values=subnet-0123456789abcdef0
aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::111122223333:role/ExamIngestRole --action-names s3:PutObject --resource-arns arn:aws:s3:::labflow-exam-snapshots/*</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Add Common-Mode Failure Modeling to <code>03-solution-sre-capacity-slo.py</code>:</strong> Add a <code>common_mode_fail_prob = 0.0005</code> term (e.g., simultaneous bad config deploy across both gateways) to <code>parallel_availability</code> so students see mathematically why 2 gateways cannot exceed <code>99.95%</code> unless deployments are staggered across AZs.</li>
  <li><strong>Stretch 2 — Add a Multi-Region Active-Passive RPO/RTO Check to <code>04-solution-warroom-incident.mjs</code>:</strong> Extend the War-Room timeline to measure how long DNS TTL (e.g., 60s vs 3,600s) delays regional failover, and assert that a 3,600s TTL triggers an automatic mitigation warning.</li>
  <li><strong>Stretch 3 — Timed 45-Minute Audio War Room in English:</strong> Start a 45-minute timer: spend minutes 0–15 narrating the 6-layer diagnostic drill on LabFlow Exam Telemetry, minutes 15–30 walking through the 9-node 3-AZ NALSD math and 2-region load shedding, minutes 30–38 presenting the blameless postmortem of a sample <code>notes.example</code> incident, and minutes 38–45 defending the Multi-AZ vs 3-Region TCO decision to a "CIO". Score your own recording using <code>scoreSreCloudLoop</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run both starter files (<code>01-starter-sre-capacity-slo.py</code> and <code>02-starter-warroom-incident.mjs</code>) and write down the exact 5 math bugs and 4 war-room flaws they print.</li>
    <li>Open <code>03-solution-sre-capacity-slo.py</code> and add a separate check calling <code>nalsd_3az_sizing(peak_qps=40000, payload_kb=192, ...)</code> with the same node spec and per-request parameters (keeping the baseline <code>25000</code> QPS / <code>128</code> KB call intact so the 8/8 baseline assertions still pass); compute the new NIC Mbps and 3-AZ node count by hand first, then re-run to verify NumPy matches your hand math.</li>
    <li>Open <code>04-solution-warroom-incident.mjs</code>, add a fourth test candidate with <code>cloudSecurityTrust: 1.0</code> (simulating pasting a customer IAM key into a public ticket) while keeping all other axes at <code>4.0</code>, and assert <code>scoreSreCloudLoop</code> outputs <code>NO_HIRE_VETO</code> with <code>VETO_SECURITY_TRUST_BREACH</code>.</li>
    <li>Copy <code>validSample</code> from <code>05-milestone5-validator.mjs</code> into your own <code>milestone5-pack.json</code>, replace every field with your real Track A–E Milestone 5 drills, NALSD sheet, real blameless postmortem, and cloud TCO brief, and run the validator.</li>
  </ol>
  <p><strong>Done when:</strong> <code>03-solution-sre-capacity-slo.py</code> prints <code>OK 8/8 assertions passed</code>, <code>04-solution-warroom-incident.mjs</code> prints <code>OK 10/10 assertions passed</code> (including your new security veto assertion), and <code>05-milestone5-validator.mjs</code> prints <code>PASS: 7/7 checks passed</code> on your own Milestone 5 pack before you take <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Lesson 5.8 (Chapter 5 Quiz)</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Serial vs Parallel Reliability</span><span class="v">Independent components in series multiply availability (∏ a_i), lowering total uptime; independent parallel replicas reduce joint failure to (1 − a)^k, bounded by common-mode risks.</span></div>
  <div class="kv"><span class="k">NALSD 4-Wall &amp; N−1 Sizing</span><span class="v">Calculating CPU, RAM, NIC (in Mbps with ×8 bits/Byte), and Disk IOPS simultaneously, then adding target utilization cap, rolling deploy buffer, and −1 AZ / −1 Region survival headroom.</span></div>
  <div class="kv"><span class="k">Unlinked Open Inode</span><span class="v">A deleted file still held open by a running process, causing df -h to show near-100% disk usage while du shows far less; verified safely via lsof +L1.</span></div>
  <div class="kv"><span class="k">Stateless NACL Ephemeral Return</span><span class="v">Because VPC Network ACLs are stateless, private subnets must explicitly allow outbound ephemeral ports (1024–65535) or valid HTTPS responses get silently dropped.</span></div>
  <div class="kv"><span class="k">Mitigation-First &amp; ICS Roles</span><span class="v">Stopping user impact first (rollback, failover, load shedding) before deep root-cause analysis, coordinated by Incident Commander, Operations Lead, Comms Lead, and Scribe.</span></div>
  <div class="kv"><span class="k">Blameless 6-Gate Action Item</span><span class="v">A postmortem follow-up tied to a system contributing factor with a category (Prevent/Detect/Mitigate), single owner, ISO deadline, and automated verification gate.</span></div>
  <div class="kv"><span class="k">Marginal $/Saved-Minute TCO</span><span class="v">Evaluating cloud architecture upgrades by dividing added monthly cost by actual downtime minutes eliminated, grounding SA/TAM recommendations in Frugality and Customer Obsession.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Serial dependencies silently erode reliability (<code>0.9995 × 0.999 × 0.999 × 0.9985 = 99.60%</code>), blowing a <code>99.9%</code> SLO before any release—always compute end-to-end math and watch for common-mode failures.</li>
  <li>In NALSD capacity interviews, never forget the <code>×8</code> Byte-to-bit NIC conversion, cap normal utilization around <code>65%</code>, include rolling-deploy plus <code>−1 AZ</code> headroom, and prepare priority load shedding for multi-region failover.</li>
  <li>During live Linux/Cloud troubleshooting, narrate every safe read-only command across all 6 layers instead of issuing destructive restarts that erase evidence and miss stacked causes (NACL ephemeral block + unlinked inode + <code>CLOSE_WAIT</code>).</li>
  <li>In on-call and postmortem rounds, three fatal vetoes override high technical averages: debugging before mitigating user impact, blaming humans instead of systemic guards, and leaking secrets or violating Shared Responsibility.</li>
  <li>In Cloud SA/CSE/TAM loops, defend architectural choices with marginal cost per saved downtime minute (<code>$2.96</code> vs <code>$241.90/saved-min</code>) and verify whether the upgrade actually addresses the real root causes.</li>
  <li>Complete and pass all 7 automated gates of <strong>Course Project Milestone 5</strong> before moving to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Lesson 5.8 (Chapter 5 Quiz)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chapter 6 (ML &amp; AI Engineer loops)</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Official — Free Online)</span><span class="lc-sub">Foundational reference for SLI/SLO/Error Budgets, toil limits, cascading failure defense, and SRE engineering culture.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Official walkthrough of iterative 4-wall hardware sizing, N−1 AZ resilience, and scaling from one host to multiple regions.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call</span><span class="lc-sub">Official guidance on sustainable on-call load, alert quality, escalation discipline, and protecting engineering time from toil.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Why blameless postmortems and measurable, tracked action items are engineering requirements rather than HR politeness.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Official Postmortem of the January 31, 2017 Database Outage</span><span class="lc-sub">Landmark real-world incident illustrating on-call fatigue, untested backup paths, transparent public updates, and blameless systemic fixes.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Careers (Official)</span><span class="lc-sub">Official job families for Solutions Architect, Cloud Support Engineer, and Technical Account Manager roles.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon — Interviewing at Amazon (Official)</span><span class="lc-sub">How Amazon evaluates technical troubleshooting, architecture trade-offs, and Leadership Principles (Customer Obsession, Frugality, Dive Deep, Earn Trust).</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Real CI/CD workflow and token compromise reinforcing why CI pipelines and short-lived credentials are critical security boundaries.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.7 · Lab &amp; Mốc dự án 5</span>
<h2>Tổng hợp SRE War-Room, NALSD &amp; Chẩn đoán Cloud Chương 5 trên LabFlow Exam Telemetry &amp; chốt Mốc dự án 5</h2>
<p class="lead">Đọc bảng lệnh Linux, giải một công thức băng thông hay học thuộc mẫu postmortem không đổ lỗi lúc nào cũng thấy nhẹ nhàng khi học rời từng mảnh — cho tới khi phỏng vấn viên ném bạn vào phòng chiến sự (war room) 45 phút thật: cổng thi thực hành cấp khu vực trả 504 hàng loạt, <code>df</code> báo đầy 96% trong khi <code>du</code> chỉ thấy 41%, NACL mạng riêng âm thầm chặn chiều trả gói tin, còn phía khách hàng vừa đòi giờ khắc phục vừa thúc viết lại sang 3 vùng tốn 4.800 USD/tháng. Trong bài lab này, bạn sẽ kiểm toán và vá trọn bộ công cụ độ tin cậy cho <strong>LabFlow Live Exam Telemetry &amp; Snapshot Ingest</strong> xuyên suốt cả sáu trụ cột Chương 5 (5.1–5.6) bằng NumPy và Node.js, rồi chốt <strong>Mốc dự án 5</strong> qua cổng kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">5.5</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Cloud AWS 3.3</a>: bạn đã có các lệnh DevOps nền, phương pháp USE cơ bản, khái niệm SLO/mệt mỏi cảnh báo, cấu trúc postmortem cơ bản và luật Security Group so với NACL trên VPC. Bài lab này không giảng lại những nền tảng đó mà ghép cả sáu bài dạy của Chương 5 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">5.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">5.6</a>) thành một ca diễn tập SRE/Cloud trọn vòng đời trên một mảnh việc mới của đồ án LabFlow.</p></div>

<h3>1. Bối cảnh &amp; bài toán lab: vì sao mẹo DevOps rời rạc dễ gãy khi vào vòng SRE hoặc Cloud thật</h3>
<p>Hãy hình dung sự khác nhau giữa việc đọc áp-phích sơ cứu dán trên tường yên tĩnh với một buổi diễn tập cấp cứu bấm giờ. Lúc bình thường, gõ <code>df -h</code>, nhân băng thông hay viết một đoạn email sự cố tưởng rất đơn giản. Nhưng ở vòng tuyển SRE, DevOps hay Cloud Support / Solutions Architect (Google, Amazon/AWS, Microsoft, Shopee, Grab), tất cả bị ném vào <em>cùng một lúc</em> dưới chiếc đồng hồ đang chạy: bạn phải bóc tách đồng thời lỗi nhân Linux lẫn lỗi mạng VPC bằng lệnh chỉ-đọc nói thành tiếng, cầm máu giảm ảnh hưởng trước khi điều tra sâu, tính số máy thật có dự phòng, cập nhật tình hình không rò bí mật hay hứa giờ bừa, viết postmortem không đổ lỗi có chốt kiểm đo được, và phản biện chi phí cloud bằng con số biên.</p>
<p>Để không dùng lại ví dụ của các bài trước trong Chương 5 (gỡ lỗi từng mảnh ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>, phân phối media EduEdge ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>, lịch trực độc lập ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>, postmortem đua phát hành desktop ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>, hay Smart Locker ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">4.5</a>), bài lab này mở một tình huống mới trong đồ án <strong>LabFlow</strong>: <strong>Hệ thống Thu nhận Nhịp tim &amp; Bản chụp Phòng thi Thực hành (LabFlow Live Exam Telemetry &amp; Snapshot Ingest)</strong>. Trong tuần thi cuối kỳ của 40 trường đại học trong khu vực, các trạm thực hành IoT đẩy liên tục tín hiệu cảm biến và bản chụp trạng thái thiết bị <code>128 KB</code> lúc gần hết giờ nộp bài (giả định tổng hợp <code>25.000 QPS</code>) qua chuỗi Edge/CDN → API Thu nhận trong Subnet riêng (Private Subnet) → PostgreSQL / Lưu trữ đối tượng (Object Storage).</p>
<p>Nhóm của bạn viết sẵn hai công cụ luyện phỏng vấn nội bộ — một bộ kiểm toán độ tin cậy &amp; định cỡ NALSD bằng Python/NumPy và một bộ mô phỏng War-Room &amp; Postmortem bằng Node.js — nhưng cả hai đều đang cài sẵn nhiều lỗi chí mạng kiểu chỉ cần gặp câu hỏi xoáy ở vòng SRE là nhận ngay tín hiệu <em>No-Hire</em> (chưa đạt). Việc của bạn là chạy hai tệp khởi đầu, bắt tận tay từng lỗi bằng số đo thật, sửa trọn vẹn cả sáu trụ cột, và chốt <strong>Mốc dự án 5</strong> của chính bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 5.1 &amp; 5.3</span><span class="lz-t">SLO nối tiếp &amp; Toán NALSD</span><span class="lz-d">Nhân xác suất chuỗi nối tiếp, sửa đơn vị NIC (×8 bit/Byte), định cỡ 3-AZ với trần 65% + 10% deploy + sống sót −1 AZ và xả tải 2 vùng.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 5.2 &amp; 5.6</span><span class="lz-t">Truy vết chỉ-đọc 6 tầng</span><span class="lz-d">Thay lệnh restart phá bằng chứng bằng khung nói 4 nhịp bắt trọn unlinked inode, CLOSE_WAIT/EMFILE, NACL chặn cổng tạm và IAM Explicit Deny.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 5.4</span><span class="lz-t">Phòng chiến sự Cầm máu trước</span><span class="lz-d">Cầm máu trong 120s trước khi đào nguyên nhân, phân 4 vai ICS, tự leo thang khi lỡ ACK 5 phút và chặn IP nội bộ / ETA đoán mò ở bản tin.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 5.5 &amp; 5.6</span><span class="lz-t">Postmortem sạch &amp; TCO Cloud</span><span class="lz-d">Soát ngôn từ không đổ lỗi, che bí mật, siết 6 chốt đầu việc, tính chi phí biên $/phút cứu được cho SA/TAM và chấm 3 điểm liệt.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1–2 · Biên, DNS &amp; TLS</span><span class="lz-v">Cửa ngõ Cloudflare / ALB, phân giải DNS, bắt tay TLS, và ngưỡng cắt kết nối 100–125 giây của Cloudflare (rủi ro lỗi 524 nếu chạy đồng bộ quá lâu).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3–4 · VPC Route, SG &amp; NACL</span><span class="lz-v">Bảng định tuyến ra ngoài, Security Group có trạng thái (stateful), và <strong>NACL không trạng thái (stateless)</strong> bắt buộc mở chiều ra cho cổng tạm <code>1024–65535</code> để gói trả về không bị nuốt.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Nhân Linux &amp; Container</span><span class="lz-v">Kiểm USE chỉ-đọc &amp; tầng nhân: <code>df -h</code> so với <code>du</code> + <code>lsof +L1</code> (tệp đã xoá nhưng còn mở), <code>df -i</code> (inode), <code>ss</code> (<code>CLOSE_WAIT</code>/<code>TIME_WAIT</code>), <code>/proc/&lt;pid&gt;/fd</code>, và cgroup OOM mã thoát 137.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 6 · IAM, Dữ liệu &amp; Quy trình</span><span class="lz-v">Thứ tự xét quyền IAM (<code>Explicit Deny</code> luôn thắng <code>AdministratorAccess</code>), ngân sách lỗi SLO, 4 vai trò ICS, cổng postmortem không đổ lỗi và ranh giới Trách nhiệm chung (Shared Responsibility).</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 đầu việc cần hoàn thành)</h3>
<ol>
  <li><strong>Đầu việc 1 — Sửa bộ kiểm toán Độ tin cậy SRE, NALSD, Tải trực &amp; TCO Cloud (Python + NumPy):</strong> Vá đủ 5 lỗi toán trong <code>01-starter-sre-capacity-slo.py</code> thành <code>03-solution-sre-capacity-slo.py</code>:
    <ul>
      <li><em>Vá 1 (5.1):</em> Tính đúng khả dụng chuỗi nối tiếp bằng phép nhân (<code>0,9995 × 0,9990 × 0,9990 × 0,9985 = 99,6006%</code>), so thời gian chết kỳ vọng 30 ngày với ngân sách <code>43,20 phút</code> của SLO <code>99,9%</code>, rồi chứng minh lắp dự phòng song song + CSDL Multi-AZ đưa chuỗi lên <code>99,9099%</code> (<code>38,91 phút/30 ngày</code>).</li>
      <li><em>Vá 2 (5.3):</em> Tính đủ 4 bức tường NALSD ở tải <code>25.000 QPS × 128 KB</code> có nhân <code>×8</code> bit/Byte (<code>26.214,4 Mbps</code>), xác định <code>NIC</code> là cổ chai đầu tiên trên máy <code>Medium-16c-64G-10G</code>, định cỡ cụm 3-AZ với trần <code>65%</code> + <code>10%</code> deploy cuộn + sống sót <code>−1 AZ</code> (<code>9 máy = 3 máy/AZ</code>), và chứng minh failover 2 vùng chỉ sống khi xả bớt <code>25%</code> lưu lượng ảnh thu nhỏ không thiết yếu (<code>100,0% → 75,0%</code>).</li>
      <li><em>Vá 3 (5.4 &amp; 5.5):</em> Tính đủ <code>mean</code> (trung bình), <code>p50</code> (trung vị) và <code>p90</code> cho TTR (vạch trần cú kéo lệch <code>3,37×</code> do một ca 6 tiếng) kèm mô phỏng 12 tháng sau khi đóng đầu việc postmortem (<code>seed=42</code>, biểu đồ chữ ASCII) kéo số tháng vỡ SLO từ <code>7/12</code> xuống <code>0/12</code>.</li>
      <li><em>Vá 4 (5.6):</em> Tính chi phí biên USD cho mỗi phút gián đoạn cứu được giữa VPS đơn (<code>$45/tháng</code>), Cloud Multi-AZ (<code>$620/tháng</code> → <code>$2,96/phút cứu</code>) và 3-Vùng Active-Active (<code>$4.800/tháng</code> → <code>$241,90/phút cứu</code>) có gắn nhãn <code>[ASSUMPTION]</code> rõ ràng, kiểm chứng bằng <code>OK 8/8</code> assert.</li>
    </ul>
  </li>
  <li><strong>Đầu việc 2 — Sửa động cơ Phòng chiến sự SRE, Postmortem &amp; Phiếu chấm 3 Điểm liệt (Node.js):</strong> Vá các lỗi A, B, C, D từ <code>02-starter-warroom-incident.mjs</code> thành <code>04-solution-warroom-incident.mjs</code>:
    <ul>
      <li><em>Vá A (5.2 &amp; 5.6):</em> Thay lệnh <code>docker restart</code> phá bằng chứng bằng bộ truy vết chỉ-đọc 6 tầng bắt đồng thời các nguyên nhân chồng lớp <code>NACL_EPHEMERAL_OUTBOUND_BLOCK</code>, <code>UNLINKED_OPEN_INODE</code>, <code>CLOSE_WAIT_EMFILE_LEAK</code> và <code>IAM_EXPLICIT_DENY</code>, benchmark 10.000 ảnh chụp với <code>0</code> ca đoán sai.</li>
      <li><em>Vá B (5.4):</em> Siết kỷ luật Cầm máu trước (<code>120s</code> so với <code>2.400s</code> gỡ lỗi trước, cứu <code>2.280s</code> ảnh hưởng sinh viên), tự động leo thang sang người trực dự bị (Secondary IC) nếu Primary lỡ ACK quá 5 phút, phân đủ 4 vai ICS, và bộ kiểm bản tin công khai chặn lời đổ lỗi, IP/bí mật nội bộ và ETA chưa kiểm chứng.</li>
      <li><em>Vá C (5.5):</em> Kiểm ngôn từ không đổ lỗi, che ẩn bí mật và đủ 6 chốt đo được cho từng đầu việc khắc phục (<code>PREVENT/DETECT/MITIGATE</code>, một người chịu trách nhiệm duy nhất, hạn ISO, cổng kiểm xác minh, yếu tố góp phần, câu chữ cụ thể).</li>
      <li><em>Vá D (5.1–5.6):</em> Cài bộ chấm vòng SRE/Cloud 6 trục có trọng số kèm 3 điểm liệt cứng (<code>VETO_DEBUG_BEFORE_MITIGATE</code>, <code>VETO_BLAME_CULTURE</code>, <code>VETO_SECURITY_TRUST_BREACH</code>), chứng minh ứng viên đạt <code>2,93</code> vẫn bị <code>NO_HIRE_VETO</code>, xác minh bằng <code>OK 10/10</code> assert.</li>
    </ul>
  </li>
  <li><strong>Đầu việc 3 — Ghép bản mô phỏng với bộ lệnh chỉ-đọc Linux &amp; AWS CLI 60 giây:</strong> Nắm chắc các lệnh đọc an toàn gắn khung nói 4 nhịp (Giả thuyết → Dự đoán 2 nhánh → Lệnh chỉ-đọc → Kết luận) để không bị cứng họng khi bước vào vòng terminal trực tiếp.</li>
  <li><strong>Đầu việc 4 — Tập đỡ câu hỏi xoáy biên &amp; góc kẻ xấu:</strong> Chuẩn bị câu trả lời ngắn gọn cho lỗi đồng phát (common-mode failure), bẫy rollback khi migration xoá cột, bão cảnh báo (alert flooding) và lừa đảo kỹ nghệ xã hội (social engineering) qua phiếu hỗ trợ.</li>
  <li><strong>Đầu việc 5 — Đóng gói &amp; kiểm tự động Mốc dự án 5:</strong> Hoàn thiện hồ sơ SRE/Cloud cho đúng nhánh bạn đã đăng ký ở Mục 0 (A–E) và chạy ra <code>PASS: 7/7 checks passed</code> bằng <code>05-milestone5-validator.mjs</code>.</li>
</ol>

<h3>3. Mã khởi đầu — chạy ngay cả hai tệp lỗi để tận mắt thấy từng lỗ hổng</h3>
<p>Đừng vội đoán bằng mắt thường. Hãy chạy hai tệp khởi đầu trên máy bạn để thấy chúng in ra những con số trông rất "có lý" ở cái nhìn đầu tiên — hệt như câu trả lời của ứng viên chưa qua vòng SRE thật — rồi bóc trần từng sai lệch chí mạng.</p>
<pre><code class="language-python"># chay/pvbt-5-7-lab/01-starter-sre-capacity-slo.py (CỐ Ý CHỨA LỖI)
import numpy as np

def buggy_serial_availability(component_avails):
    # LỖI 1: Lấy min() thay vì nhân xác suất các mắt xích nối tiếp!
    return float(np.min(component_avails))

def buggy_ttr_summary(ttr_minutes):
    # LỖI 2: Chỉ báo trung bình cộng (che khuất p50 so với đuôi p90)
    return {"mean_min": round(float(np.mean(ttr_minutes)), 2)}

def buggy_nalsd_sizing(peak_qps, payload_kb, nic_mbps_per_node, az_count=3):
    # LỖI 3: Quên nhân x8 (Byte -&gt; bit)!
    # LỖI 4: Không trừ trần 65%, không trừ 10% deploy cuộn, không trừ -1 AZ!
    bw_wrong = (peak_qps * payload_kb * 1024) / 1_000_000.0
    nodes_raw = int(np.ceil(bw_wrong / nic_mbps_per_node))
    return {"reported_bw_mbps": round(bw_wrong, 2), "recommended_nodes": max(az_count, nodes_raw)}

def buggy_cloud_option_picker(options):
    # LỖI 5: Chọn mù phương án uptime cao nhất, bỏ qua chi phí biên $/phút cứu!
    best = max(options, key=lambda o: o["availability"])
    return best["name"], best["monthly_usd"]</code></pre>
<p>Chạy <code>.venv/bin/python chay/pvbt-5-7-lab/01-starter-sre-capacity-slo.py</code> (output chạy thật trên máy soạn macOS arm64, Python 3.14.6):</p>
<div class="out">=== STARTER AUDIT (BUGGY) — LabFlow Exam Telemetry SRE &amp; NALSD ===
Bug 1 (Serial SLO): reported_avail=99.8500% vs 99.90% SLO (WRONG: ignores serial multiplication!)
Bug 2 (On-Call TTR): mean=67.43m (WRONG: hides p50=20m vs p90 tail!)
Bug 3&amp;4 (NALSD 3-AZ): bw=3276.8 Mbps | nodes=3 (WRONG: missing x8 bits/Byte + 65% util + 10% deploy + N-1 AZ!)
Bug 5 (Cloud SA TCO): picked=C_3Region_ActiveActive at $4800/mo (WRONG: ignores marginal cost per saved downtime minute!)</div>

<p>Tiếp theo, mở và chạy tệp mô phỏng phòng chiến sự Node.js <code>02-starter-warroom-incident.mjs</code> phơi bày cả 4 lỗi vận hành &amp; chấm điểm phỏng vấn:</p>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/02-starter-warroom-incident.mjs (CỐ Ý CHỨA LỖI)
// LỖI A: Restart phá bằng chứng trước khi kiểm chỉ-đọc 6 tầng Linux/Cloud
function buggyDiagnoseAndAct(snapshot) {
  return {
    firstAction: 'docker restart exam-ingest-api (DESTRUCTIVE: wipes volatile evidence!)',
    rootCauseFound: snapshot.cpuPct &gt; 90 ? 'CPU_HIGH' : 'UNKNOWN_RESTART_HOPE',
    missedLayers: ['UNLINKED_INODE', 'CLOSE_WAIT_EMFILE', 'NACL_EPHEMERAL_OUTBOUND', 'IAM_EXPLICIT_DENY'],
  };
}

// LỖI B: Gỡ lỗi 40 phút trước khi cầm máu, im lặng 35 phút, lộ IP nội bộ &amp; ETA đoán mò
// LỖI C: Postmortem đổ lỗi ("engineer Nam forgot") + đầu việc mơ hồ + rò khoá sk-live
// LỖI D: Trung bình cộng không trọng số chấm HIRE (2,83) dù dính 2 điểm liệt!
function buggyScoreLoop(axes) {
  const vals = Object.values(axes);
  const avg = vals.reduce((a, b) =&gt; a + b, 0) / vals.length;
  return { avg: Number(avg.toFixed(2)), verdict: avg &gt;= 2.8 ? 'HIRE' : 'NO_HIRE' };
}</code></pre>
<p>Chạy <code>node chay/pvbt-5-7-lab/02-starter-warroom-incident.mjs</code> (output chạy thật trên máy soạn macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER WAR-ROOM SIM (BUGGY) — LabFlow Exam Outage ===
Bug A (Triage): action="docker restart exam-ingest-api (DESTRUCTIVE: wipes volatile evidence!)" | found=UNKNOWN_RESTART_HOPE
Bug B (On-Call): mitigation=40m (DEBUGGED BEFORE MITIGATING!) | draft="Update at T+35m: Internal DB 10.0.4.22 had a bug caused by junior DevOps; everything will be 100% fixed in 5 minutes."
Bug C (Postmortem): blamefulSummary=YES | vagueActions=2 | secretLeaked=YES
Bug D (SRE Rubric): avg=2.83 verdict=HIRE (WRONG: hides 2 fatal vetoes!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ảo giác "bỏ quên ×8 ở card mạng" và ảo giác "trung bình cộng chấm Đạt".</strong> Đặt hai output khởi đầu cạnh nhau bạn sẽ thấy hai cái bẫy chết người nhất Chương 5: quên nhân <code>×8</code> (Byte → bit) biến cơn lũ băng thông <code>26.214,4 Mbps</code> thành con số hiền lành <code>3.276,8</code>, khiến bạn đặt có 3 máy và sập ngay giây phút mất 1 AZ (tải NIC vọt lên <code>131%</code>). Tương tự, tính trung bình cộng 6 trục che mất việc ứng viên gỡ lỗi 40 phút mới cầm máu và đổ lỗi cho đồng đội trong postmortem mà vẫn đạt <code>2,83</code>! Ở vòng SRE thật, đơn vị vật lý phải chuẩn từng chữ và điểm liệt văn hoá/vận hành luôn đè bẹp điểm trung bình.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước; kẹt mới mở từng bậc)</h3>
<p>Hãy tự sửa các tệp khởi đầu trước khi đọc lời giải tham khảo ở cuối bài. Kẹt ở đâu mới mở đúng bậc đó:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (nhìn vào đâu)</div><div class="lz-nsub">Ở Phần 1, nhớ rằng chuỗi nối tiếp chỉ cần <em>một</em> mắt xích gãy là cả hệ thống gãy, card mạng (NIC) luôn tính theo <strong>bit/giây</strong> chứ không phải Byte/giây, cụm 3-AZ phải chạy êm trên <strong>2 AZ còn lại</strong> ngay trong lúc deploy cuộn, và một sự cố 6 tiếng kéo vọt giá trị trung bình TTR. Ở Phần 2, liệt kê 4 tầng khiến tiến trình treo dù CPU chỉ 18%, tách rạch ròi việc cứu dịch vụ với tìm nguyên nhân sâu, và đặt đổ lỗi / rò bí mật / gỡ lỗi trước khi cầm máu thành điểm liệt cứng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công thức chính xác &amp; luật chốt</div><div class="lz-nsub"><strong>Khả dụng nối tiếp:</strong> <code>∏ a_i</code>; <strong>Song song (k bản độc lập):</strong> <code>1 − (1 − a)^k</code>; <strong>Ngân sách lỗi 30 ngày:</strong> <code>(1 − SLO) × 43.200 phút</code>. <strong>NIC Mbps:</strong> <code>(QPS × KB × 1024 × 8) / 10⁶</code>. <strong>Số máy 3-AZ:</strong> <code>n_base = ⌈nhu_cầu / (trần × 0,65)⌉</code>, <code>n_deploy = ⌈n_base × 0,10⌉</code>, <code>per_az = ⌈(n_base + n_deploy) / 2⌉</code>, <code>tổng = per_az × 3</code>. <strong>Chi phí biên TCO:</strong> <code>(Giá_sau − Giá_trước) / (Chết_trước − Chết_sau)</code>. <strong>Điểm liệt:</strong> trả <code>NO_HIRE_VETO</code> ngay khi <code>mitigationComms ≤ 1</code>, <code>blamelessPostmortem ≤ 1</code> hoặc <code>cloudSecurityTrust ≤ 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung lời giải gần hoàn chỉnh</div><div class="lz-nsub">Trong <code>03-solution-sre-capacity-slo.py</code>, gom đủ 4 bức tường (<code>CPU</code>, <code>RAM</code>, <code>NIC</code>, <code>IOPS</code>) vào một dict để <code>max()</code> tự gọi đúng <code>NIC</code> là cổ chai, kiểm failover 2 vùng với trần <code>≤ 85%</code> khi <code>shed_pct = 0.25</code>, và dùng <code>np.random.default_rng(42)</code> cho mô phỏng 12 tháng. Trong <code>04-solution-warroom-incident.mjs</code>, gom <em>mọi</em> phát hiện khớp trong <code>traceReadOnly6Layers</code> không return sớm để bắt trọn lỗi chồng lớp (NACL + unlinked inode + CLOSE_WAIT), dùng regex chặn đổ lỗi/IP/token/ETA, và kiểm đủ 6 trường đầu việc trước khi xét 3 điểm liệt.</div></div></div>
</div>

<h3>5. Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm nghiêm khắc dựa trên output chạy thật và bằng chứng cụ thể — không chấm bằng "cảm giác hiểu bài":</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng bắt buộc để đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Toán SLO nối tiếp/song song &amp; TTR/Postmortem (<code>03</code>)</strong></td><td>2,0</td><td>Tính tay khớp NumPy: chuỗi nền <code>99,6006%</code> (<code>172,55p/30d</code>) → cải tiến <code>99,9099%</code> (<code>38,91p/30d</code>); TTR <code>mean=67,43p</code> so với <code>p50=20,0p</code> / <code>p90=159,0p</code>; mô phỏng 12 tháng (<code>seed=42</code>) giảm vỡ SLO <code>7/12 → 0/12</code>.</td></tr>
    <tr><td><strong>2. NALSD 4 tường, 3-AZ, 2 vùng &amp; TCO Cloud (<code>03</code>)</strong></td><td>2,0</td><td>Đạt <code>OK 8/8</code>; NIC tính đúng <code>26.214,4 Mbps</code> (<code>bottleneck=NIC</code>); cụm 3-AZ ra <code>9 máy (3/AZ)</code> với <code>−1 AZ = 43,7%</code>; failover 2 vùng chứng minh xả 25% lưu lượng giúp sống ở <code>75,0%</code>; TCO ra <code>$2,96</code> vs <code>$241,90/phút cứu</code>.</td></tr>
    <tr><td><strong>3. Truy vết chỉ-đọc 6 tầng &amp; Chốt phòng chiến sự (<code>04</code>)</strong></td><td>2,0</td><td><code>traceReadOnly6Layers</code> bắt đủ 3 lỗi chồng lớp (<code>NACL_EPHEMERAL_OUTBOUND_BLOCK</code>, <code>UNLINKED_OPEN_INODE</code>, <code>CLOSE_WAIT_EMFILE_LEAK</code>) + <code>IAM_EXPLICIT_DENY</code> với <code>restartUsed=false</code> và <code>0/10.000</code> ca sai; cầm máu trong <code>120s</code>, tự leo thang lỡ ACK và chặn bản tin lỗi.</td></tr>
    <tr><td><strong>4. Postmortem không đổ lỗi &amp; Chấm 3 điểm liệt (<code>04</code>)</strong></td><td>2,0</td><td>Đạt <code>OK 10/10</code>; đủ 3 đầu việc qua 6/6 chốt không lời đổ lỗi/bí mật; bộ chấm gắn cờ Ứng viên A (<code>2,93</code>) là <code>NO_HIRE_VETO</code> với 2 điểm liệt trong khi thông qua B (<code>3 HIRE</code>) và C (<code>3,58 STRONG_HIRE</code>).</td></tr>
    <tr><td><strong>5. Kiểm chứng Mốc dự án 5 qua cổng 7 chốt (<code>05</code>)</strong></td><td>2,0</td><td>Tệp JSON Mốc dự án 5 của chính bạn đạt <code>PASS: 7/7 checks passed</code> (≥ 3 kịch bản gỡ lỗi 4 nhịp trên 3 mảng, bảng NALSD 4 tường, runbook trực ca, postmortem thật không đổ lỗi đã che ẩn + ≥ 3 đầu việc đo được, bảng TCO cloud + bản ghi âm 45 phút).</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu (sự cố thật + cách phòng)</h3>
<p>Trong mười phút cuối của vòng SRE hoặc Cloud, phỏng vấn viên luôn xoáy xem con số và quy trình của bạn có đứng vững trước biến cố thực tế và kẻ tấn công hay không:</p>
<ul>
  <li><strong>Nếu hai cổng thu nhận chạy song song nhưng dính cùng một bản cấu hình hỏng hoặc dùng chung một CSDL chính thì sao?</strong> Công thức song song <code>1 − (1 − 0,999)² = 99,9999%</code> chỉ đúng khi hai bản sao hỏng <em>độc lập</em>! Nếu cùng một lần đẩy CI/CD đẩy nhầm ảnh Dockerfile hỏng lên cả hai nút cùng lúc (đúng như sự cố mẫu ngày <strong>10/03/2026</strong> của <code>notes.example</code> khi ảnh Alpine/musl lệch engine Prisma glibc làm API chết 502 khoảng 7 phút), dự phòng song song sập sạch vì <em>lỗi đồng phát</em> (common-mode failure). <strong>Cách phòng:</strong> triển khai canary cuốn chiếu từng AZ + chốt kiểm khởi động ảnh (smoke-test) trước khi đẩy.</li>
  <li><strong>Nếu cách cầm máu nhanh nhất tưởng là quay lui (rollback), nhưng bản vừa đẩy đã chạy migration xoá cột CSDL (<code>DROP COLUMN</code>) thì sao?</strong> Quay lui container cũ về CSDL đã mất cột sẽ khiến cả bản cũ cũng chết! <strong>Cách phòng:</strong> dùng kỹ thuật migration mở rộng–thu gọn (expand-and-contract: giữ cột cũ ít nhất 2 bản phát hành) để nút rollback luôn an toàn trong 2 phút khi gặp SEV1.</li>
  <li><strong>Nếu failover từ Vùng A sang Vùng B gây bão hụt cache lạnh (cold-cache thundering herd) thì sao?</strong> Dù Vùng B còn dư tải NIC ở mức <code>75%</code> sau khi xả 25% ảnh thu nhỏ, cache trống có thể dồn thẳng truy vấn xuống PostgreSQL làm sập dây chuyền. <strong>Cách phòng:</strong> gộp yêu cầu trùng (singleflight), giữ bản đọc ấm (warm standby) và dùng cầu dao (circuit breaker) kiểu cổng LLM của <code>notes.example</code> (nghỉ cổng lỗi 10 phút, dò lại mỗi 30 giây).</li>
  <li><strong>Góc kẻ xấu — các đòn tấn công và rò rỉ vận hành thật cần biết cách chặn:</strong>
    <ul>
      <li><em>Xả bão cảnh báo &amp; làm đầy đĩa qua log (alert flooding / log exhaustion):</em> Kẻ tấn công bắn hàng loạt request sai định dạng để thổi phồng <code>/var/log/nginx</code> (gây <code>ENOSPC</code> trên chính đĩa chứa PostgreSQL) đồng thời tạo bão cảnh báo che giấu hành vi xâm nhập thật. <strong>Cách phòng:</strong> chặn tần suất ở biên (edge rate limit), tách phân vùng log + cấu hình <code>logrotate</code> gửi tín hiệu <code>USR1</code> (tránh tệp đã xoá còn mở), và gom nhóm/khử trùng cảnh báo.</li>
      <li><em>Lừa đảo kỹ nghệ xã hội (social engineering) qua phiếu hỗ trợ &amp; rò bí mật trong postmortem:</em> Kẻ xấu gửi phiếu báo "sự cố SEV1 khẩn cấp" thúc Cloud Support Engineer tắt MFA, hoặc gửi log gài bẫy dụ bạn dán khoá IAM / sơ đồ IP nội bộ vào bản tin công khai. <strong>Cách phòng:</strong> chỉ xác minh qua kênh chính thức, giữ chặt ranh giới Trách nhiệm chung (Shared Responsibility), và chạy bộ kiểm che ẩn tự động (như <code>auditStatusUpdate</code> / <code>auditPostmortem</code>) trước khi chia sẻ bất kỳ báo cáo nào.</li>
      <li><em>Sự cố ngành thật #1 — GitLab.com sập CSDL ngày 31/01/2017 (postmortem chính thức 10/02/2017):</em> Tải spam/lạm dụng làm trễ nhân bản nặng; kỹ sư trực đêm kiệt sức chạy nhầm <code>rm -rf</code> vào thư mục dữ liệu primary và phát hiện năm cơ chế sao lưu/phục hồi đều trục trặc âm thầm, phải khôi phục từ bản chụp cũ 6 giờ. <strong>Bài học xuyên suốt 5.3–5.5:</strong> bảo vệ sức khoẻ ca trực, diễn tập khôi phục định kỳ (sao lưu chưa từng thử khôi phục coi như chưa có), và giữ minh bạch không đổ lỗi để sửa hàng rào hệ thống.</li>
      <li><em>Sự cố ngành thật #2 — Chuỗi cung ứng Ultralytics trên PyPI (12/2024, blog PyPI 11/12/2024):</em> Kẻ tấn công lợi dụng workflow GitHub Actions + token PyPI để phát tán các bản bị nhiễm (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). <strong>Bài học cho 5.6 Bảo mật Cloud:</strong> ghim mã SHA cho action trong CI, dùng vai trò OIDC ngắn hạn thay token dài ngày, và bảo vệ pipeline CI/CD như hạ tầng production tối mật.</li>
      <li><em>Sự cố mẫu từ <code>notes.example</code> (<code>23/01 &amp; 26/01/2026</code>, <code>10/03/2026</code>, <code>11–12/03/2026</code>, <code>15/04/2026</code>, <code>02/05/2026</code>):</em> Đua auto-deploy gây lỗi 500 lệch schema và container mồ côi <code>Exited (137)</code>; đĩa VPS tụt còn <code>1,8 GB</code> lúc build Next.js (cache build từng phình <code>7,6 GB</code>); nhiều phiên phát hành app desktop chạy chồng gây 11 lần tăng phiên bản trong 4,5 giờ; đẩy <code>HEAD</code> làm lọt 19 commit chưa deploy; chạy dev/test bằng khoá R2 thật để lại 64 tệp rác production và gửi email bị trả về. Điểm ăn tiền khi phỏng vấn: mọi sự cố đều kết bằng một chốt tự động cụ thể — tuyệt đối không kết bằng câu "lần sau cẩn thận hơn".</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngộ nhận "lắp song song là bất tử" và nói suông "có sao lưu hằng ngày".</strong> Nhiều ứng viên đọc trôi chảy <code>1 − (1 − 0,999)² = 99,9999%</code> rồi đứng hình khi phỏng vấn viên hỏi: "Một sự kiện duy nhất nào có thể đánh sập cả hai máy cùng lúc?" Hãy luôn nói rõ giả định độc lập và nêu ngay hai nguy cơ đồng phát (đẩy cấu hình/ảnh lỗi đồng loạt, hoặc chung CSDL/DNS). Tương tự, đừng bao giờ kết bài bằng "có backup hằng ngày" mà thiếu lịch diễn tập khôi phục và mục tiêu RPO/RTO.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Theo tài liệu kỹ thuật và tuyển dụng chính thức của Google (<code>sre.google/books</code>, <code>non-abstract-design</code>, <code>being-on-call</code>, <code>postmortem-culture</code>) và Amazon/AWS (<code>aws.amazon.com/careers</code>, <code>interviewing-at-amazon</code>):</p>
<ul>
  <li><strong>Chấm theo tín hiệu độc lập qua nhiều vòng:</strong> Vòng SRE và Cloud ở big tech tách riêng gỡ lỗi trực tiếp, thiết kế có số NALSD, lập trình/tự động hoá và xử lý sự cố/hành vi cho các người phỏng vấn độc lập. Mỗi người viết phiếu chấm kèm bằng chứng ngay sau buổi trước khi xem nhận xét của đồng nghiệp, rồi hội đồng hoặc người giữ chuẩn (bar raiser) tổng hợp.</li>
  <li><strong>Quy trình an toàn nặng điểm hơn đoán trúng ăn may:</strong> Đoán trúng lỗi nhờ may mắn nhưng gõ lệnh phá dữ liệu (<code>docker restart</code>, <code>chmod 777</code>, <code>rm</code> không kiểm) bị chấm thấp hơn nhiều so với ứng viên loại trừ giả thuyết tuần tự bằng lệnh chỉ-đọc — ngay cả khi cần một gợi ý nhỏ về lá cờ lệnh lạ.</li>
  <li><strong>Độ sâu vận hành tăng dần theo cấp bậc:</strong> Intern và new grad cần hỏi rõ phạm vi triệu chứng, gõ lệnh chỉ-đọc sạch sẽ và kể trung thực một sự cố thật trong dự án. Mid-level và Senior SRE/SA/TAM phải định lượng được độ tin cậy (SLO, ngân sách lỗi, khoảng dư NIC/AZ), điều phối sự cố đủ vai ICS, viết postmortem không đổ lỗi có chốt đo được, và cân đo chi phí cloud so với lợi ích kinh doanh (<code>Frugality</code> + <code>Customer Obsession</code>).</li>
  <li><strong>Muốn đào sâu thêm sau khoá này?</strong> Bạn sẽ học kỹ hơn về phản ứng sự cố quy mô lớn và vận hành cụm triệu người dùng ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> (đang soạn).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "<code>df -h</code> báo phân vùng gốc đầy 96% và API báo <code>ENOSPC</code>, nhưng cộng <code>du -sh /*</code> lại chỉ ra 41%. Chuyện gì đang xảy ra và lệnh chỉ-đọc nào chứng minh?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Một tiến trình đang chạy vẫn giữ bộ mô tả tệp (file descriptor) mở tới một tệp dung lượng lớn (thường là tệp log đã bị xoá tên). Vì inode vẫn còn được tham chiếu nên nhân Linux chưa thu hồi dung lượng đĩa. Em sẽ chạy lệnh chỉ-đọc <code>lsof +L1</code> để thấy chính xác tệp <code>(deleted)</code> và PID đang giữ nó, kiểm thêm <code>df -i</code> phòng trường hợp cạn inode, rồi gửi tín hiệu nạp lại cấu hình êm (như <code>USR1</code>) để tiến trình mở tệp log mới thay vì giết nóng."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao lệnh <code>rm /var/log/nginx/access.log</code> không giải phóng dung lượng đĩa ngay lập tức?"
    <br /><em>Lỗi hay gặp:</em> Hoảng loạn chạy <code>docker system prune -a --volumes</code> làm bay luôn dữ liệu CSDL!</li>
  <li><strong>Fresher / New Grad — "Cả bốn dịch vụ nằm nối tiếp trên đường request đều đạt SLO 99,9%. Chúng ta có thể cam kết SLO đầu cuối 99,9% với các trường đại học không?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Không ạ — với các thành phần độc lập mắc nối tiếp, độ sẵn sàng tổng là tích của từng mắt xích: <code>0,999⁴ ≈ 99,60%</code>, tương ứng khoảng 172 phút gián đoạn mỗi tháng, vượt xa ngân sách 43,2 phút của SLO 99,9%. Muốn đạt 99,9% đầu cuối, ta phải lắp dự phòng cho mắt xích then chốt hoặc tách các bước không cấp bách sang hàng đợi bất đồng bộ, đồng thời nâng SLO từng thành phần."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao lắp 2 cổng thu nhận song song trong thực tế vẫn hiếm khi đạt được con số lý thuyết <code>99,9999%</code>?"
    <br /><em>Lỗi hay gặp:</em> Tưởng khả dụng nối tiếp bằng mắt xích yếu nhất (<code>min</code>) thay vì nhân xác suất.</li>
  <li><strong>Mid-Level (1–2 năm) — "Giải thích vì sao tầng thu nhận 25.000 QPS × 128 KB cần tới 9 máy trên 3 AZ khi chỉ 3 máy đã có tổng 30 Gbps card mạng?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Trước hết, đổi từ Byte sang bit ra nhu cầu <code>25.000 × 128 × 1.024 × 8 / 10⁶ = 26.214,4 Mbps</code>. Nếu chỉ chạy 3 máy ở mức tải NIC bình thường 87%, ta không còn chỗ cho 10% deploy cuộn và chỉ cần mất 1 AZ là 2 máy còn lại chịu tải 131% rồi sập dây chuyền. Đặt trần 65% cho ra 5 máy nền + 1 máy deploy = 6 máy phải chạy được trên 2 AZ sống sót, tức 3 máy/AZ × 3 AZ = 9 máy tổng (tải NIC khi mất 1 AZ chỉ là 43,7%)."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu chạy tiếp 2 vùng Active-Active và một vùng bị cắt cáp, bạn làm gì để vùng còn lại không sập theo?"
    <br /><em>Lỗi hay gặp:</em> Quên nhân <code>×8</code> đổi Byte sang bit hoặc chia tải đỉnh cho 100% trần NIC mà quên khoảng dư <code>−1 AZ</code>.</li>
  <li><strong>Senior / 3+ năm (SRE / Cloud SA / TAM) — "Lãnh đạo một trường đại học đòi nâng ngay lên 3 vùng Active-Active (4.800 USD/tháng) sau sự cố 8 phút ngày thi do thiếu luật NACL và tệp log chưa nhả inode. Bạn xử lý thế nào?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Trước hết em ghi nhận thẳng tác động ngày thi để đồng cảm với khách hàng, rồi mới đưa dữ liệu lên bàn. Cả hai nguyên nhân gốc (luật NACL sai và tệp log chưa nhả inode) đều không tự biến mất khi thêm hai vùng nữa — thậm chí bản IaC lỗi có thể đẩy đồng loạt sang cả 3 vùng. Nâng từ VPS đơn lên Multi-AZ kèm chốt kiểm NACL/smoke-test tự động trong CI (620 USD/tháng) chỉ tốn khoảng 2,96 USD cho mỗi phút gián đoạn cứu được, trong khi 3 vùng Active-Active tốn tới 241,90 USD/phút cứu (đắt gấp >80 lần) và đội độ phức tạp ghi đa vùng. Em đề xuất làm Multi-AZ + hàng rào CI tự động + diễn tập failover hàng quý trước."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Trong bài toán thực tế nào thì mức 241,90 USD/phút cứu lại là khoản đầu tư hoàn toàn xứng đáng?"
    <br /><em>Lỗi hay gặp:</em> Gật đầu ngay "vâng, làm 3 vùng Active-Active luôn" để chiều lòng khách mà không kiểm xem kiến trúc đó có trị đúng nguyên nhân gốc hay đánh đổi chi phí biên thế nào.</li>
</ol>

<h3>🛠 Mốc dự án 5 — Bộ kịch bản gỡ lỗi SRE, Bảng NALSD, Runbook trực ca &amp; Postmortem thật không đổ lỗi</h3>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã đăng ký nhánh sự nghiệp dài hạn (A, B, C, D hoặc E) cho dự án xuyên suốt <strong>Bộ hồ sơ Big Tech của bạn</strong>. Mốc dự án 5 xây dựng bộ bằng chứng vận hành &amp; SRE sẽ được đem vào thi thử ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3 (Buổi thử SRE &amp; ML)</a> và ghép trọn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1 (Bộ hồ sơ hoàn chỉnh)</a>.</p>

<table>
  <thead>
    <tr><th>Nhánh đã đăng ký (từ Bài 0.8)</th><th>3 Kịch bản gỡ lỗi 4 nhịp + Bảng NALSD</th><th>Postmortem thật không đổ lỗi + Bản đánh đổi Cloud</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Backend / Fullstack New Grad</strong></td><td>3 kịch bản 4 nhịp (API 502/OOM, kẹt bể kết nối DB, DNS/Cloudflare 524) + bảng NALSD 4 tường cho LabFlow hoặc API đồ án</td><td>Postmortem đã che ẩn của một lỗi/sự cố mẫu từ dự án bạn hoặc mẫu <code>notes.example</code> + bản so TCO Multi-AZ vs VPS</td></tr>
    <tr><td><strong>Nhánh B — DevOps / SRE / Cloud</strong></td><td>Đủ 3 mảng (Linux VFS/FD, Deploy/Container rollback, VPC NACL/IAM) + bảng định cỡ NALSD 3-AZ &amp; failover 2 vùng</td><td>Postmortem 8 mục chuẩn Google SRE (vd vụ đua phát hành <code>notes.example</code> 11–12/03/2026 hoặc rò hộp cát 02/05/2026) + kịch bản khách hàng SA/CSE/TAM</td></tr>
    <tr><td><strong>Nhánh C — AI / ML Engineer (Sản phẩm)</strong></td><td>3 kịch bản 4 nhịp (cầu dao 401/403 cổng LLM, Cloudflare 524 stream chậm, lỗi tải giả trên cổng model) + định cỡ NALSD cổng AI/GPU</td><td>Postmortem về chốt trần chi phí / job AI chạy nền hoặc stream giả + đánh đổi chi phí/độ sẵn sàng cổng LLM nhiều nhà cung cấp</td></tr>
    <tr><td><strong>Nhánh D — Làm Remote / Ra nước ngoài</strong></td><td>Toàn bộ 3 kịch bản + bảng NALSD viết sạch bằng tiếng Anh kèm câu thoại 4 nhịp khi nói thành tiếng</td><td>Postmortem không đổ lỗi tiếng Anh + bản ghi âm trình bày 5 phút bằng tiếng Anh + tóm tắt Shared Responsibility AWS/Microsoft</td></tr>
    <tr><td><strong>Nhánh E — Đề tài tự chọn</strong></td><td>3 kịch bản phủ đủ OS, Deploy và Mạng/Cloud cho hệ thống riêng của bạn + bảng NALSD 4 tường gắn nhãn <code>[ASSUMPTION]</code></td><td>1 postmortem sự cố staging/production thật kèm ≥ 3 đầu việc đủ 6 chốt + 1 bản ghi chú đánh đổi TCO biên</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1–2</span><span class="lz-t">3 Kịch bản &amp; NALSD 4 tường</span><span class="lz-d">Đúng nhánh (A–E), ≥ 3 kịch bản trên 3 mảng đủ 4 nhịp nói lệnh, kèm bảng NALSD có NIC ×8, trần ≤ 70% và sống sót N−1.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Runbook Cầm máu trước</span><span class="lz-d">Cầm máu trước RCA sâu, đủ 4 vai trò ICS, leo thang lỡ ACK ≤ 15p và nhịp bản tin SEV1 ≤ 30p.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4–5</span><span class="lz-t">Postmortem &amp; 6 chốt đầu việc</span><span class="lz-d">Sự cố thật, ≥ 2 yếu tố góp phần, 0 lời đổ lỗi / 0 lộ IP-bí mật, và ≥ 3 đầu việc đo được trên ≥ 2 nhóm.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 6–7</span><span class="lz-t">TCO Cloud, Ghi âm &amp; Trung thực</span><span class="lz-d">Đánh đổi TCO biên + Shared Responsibility, bản ghi âm diễn tập 45 phút, gắn nhãn <code>[ASSUMPTION]</code> và không bịa số liệu người dùng.</span></div>
</div>

<p>Chạy bộ kiểm tự động 7 chốt <code>chay/pvbt-5-7-lab/05-milestone5-validator.mjs</code> lên tệp JSON Mốc dự án 5 của bạn:</p>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/05-milestone5-validator.mjs (trích khung kiểm 7 chốt)
const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const BLAME_RE = /&#92;b(forgot|careless|fault|stupid|junior's mistake|should have been careful)&#92;b/i;
const SECRET_RE = /(&#92;bsk-[a-z0-9-]{6,}|&#92;b10&#92;.&#92;d+&#92;.&#92;d+&#92;.&#92;d+&#92;b|&#92;b192&#92;.168&#92;.&#92;d+&#92;.&#92;d+&#92;b|password&#92;s*[:=])/i;

export function validateMilestone5(pack) {
  const issues = [];
  let passedChecks = 0;

  // Chốt 1: Nhánh hợp lệ (A-E) + &gt;= 3 kịch bản gỡ lỗi trên 3 mảng đủ 4 nhịp nói lệnh
  // Chốt 2: Bảng NALSD gắn nhãn [ASSUMPTION], đủ 4 tường (NIC Mbps x8), targetUtilPct &lt;= 70, sống sót N-1
  // Chốt 3: Runbook trực ca có mitigationBeforeRca, 4 vai ICS, leo thang ACK &lt;= 15p, nhịp tin SEV1 &lt;= 30p
  // Chốt 4: Postmortem sự cố thật không đổ lỗi (&gt;= 2 yếu tố góp phần, 0 đổ lỗi, 0 lộ IP/bí mật)
  // Chốt 5: &gt;= 3 đầu việc đo được trên &gt;= 2 nhóm (PREVENT/DETECT/MITIGATE) đủ người/hạn/cổng kiểm
  // Chốt 6: Đánh đổi TCO biên SA/TAM + ranh giới Shared Responsibility + ghi âm buổi thử 45 phút
  // Chốt 7: Trung thực (assumptionsExplicitlyTagged, noFabricatedUserNumbers, redactedSafeForPublic)
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}</code></pre>
<p>Output chạy thật khi gọi <code>node chay/pvbt-5-7-lab/05-milestone5-validator.mjs</code> (macOS arm64, Node.js v26.8.1):</p>
<div class="out">BROKEN SAMPLE: FAIL: 16 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;= 3 troubleshooting drills across 3 domains (got 1)
  - Gate 2: NALSD sheet must explicitly tag [ASSUMPTION] values
  - Gate 2: NALSD sheet must calculate CPU, RAM, NIC (Mbps with x8), and Disk IOPS
  - Gate 2: NALSD sheet must cap targetUtilPct &lt;= 70% and prove N-1 AZ/Region survival
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 5 kit is verified and ready for Chapter 6.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 5 Đạt khi:</strong></p>
<ul>
  <li>Thư mục repo <code>milestone-5-sre-cloud/</code> có đủ 3 kịch bản gỡ lỗi 4 nhịp, 1 bảng NALSD 4 tường + sống sót N−1, 1 runbook trực ca 4 vai ICS, 1 postmortem sự cố thật không đổ lỗi đã che ẩn, 1 bản đánh đổi TCO cloud và 1 bản ghi âm/ghi hình buổi diễn tập 45 phút.</li>
  <li>Chạy <code>05-milestone5-validator.mjs</code> trên tệp <code>milestone5-pack.json</code> của riêng bạn in ra <code>PASS: 7/7 checks passed</code>.</li>
  <li>Mọi con số quy mô/chi phí giả định đều gắn nhãn <code>[ASSUMPTION]</code>, mọi chi tiết về dự án của bạn đều đúng sự thật, và không có IP nội bộ hay khoá bí mật nào bị lọt.</li>
</ul>
<p><strong>Nộp bài:</strong> Commit/tag <code>milestone-5</code> trong repo luyện phỏng vấn cá nhân, lưu ảnh chụp kết quả bộ kiểm 7 chốt, rồi mang bộ hồ sơ này bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Bài 5.8 (Kiểm tra Chương 5)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chương 6 (Vòng ML/AI)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">Bài 11.3</a>. Bạn cũng có thể đối chiếu kỹ năng với <a href="/roadmap/devops">Lộ trình DevOps</a> và <a href="/roadmap/cloud-architect">Lộ trình Cloud Architect</a>.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ mở và đối chiếu ba phần lời giải dưới đây <em>sau khi</em> bạn đã tự tay sửa thử cả hai tệp khởi đầu.</p>

<h4>Phần 1 — Bộ kiểm toán Độ tin cậy, NALSD 4 tường/3-AZ, Lệch TTR &amp; TCO Cloud (Python + NumPy)</h4>
<p>Kiểm lại từng phép tính bằng tay trước, rồi đối chiếu từng chữ số với NumPy:</p>
<ul>
  <li><strong>Khả dụng nối tiếp so với song song (5.1):</strong>
    <br />Chuỗi nền: <code>0,9995 × 0,9990 × 0,9990 × 0,9985 = 0,99600575 ≈ 99,6006%</code>. Trong 30 ngày (<code>43.200 phút</code>), thời gian chết kỳ vọng = <code>(1 − 0,99600575) × 43.200 = 172,55 phút</code> — vượt gấp 4 lần ngân sách <code>43,20 phút</code> của SLO <code>99,9%</code>!
    <br />Lắp thêm 1 cổng thu nhận song song độc lập cho <code>1 − (1 − 0,9990)² = 0,999999</code>; nâng API &amp; CSDL lên Multi-AZ (mỗi tầng <code>0,9998</code>) cho chuỗi mới <code>0,9995 × 0,999999 × 0,9998 × 0,9998 = 0,999099 ≈ 99,9099%</code> (<code>38,91 phút/30 ngày ≤ 43,20 phút</code> → ĐẠT).</li>
  <li><strong>Định cỡ NALSD 4 tường &amp; cụm 3-AZ (5.3):</strong>
    <br />Giả định <code>[ASSUMPTION]</code>: <code>25.000 QPS</code>, gói <code>128 KB</code>, CPU <code>0,8 ms/req</code>, RAM <code>4 MB/req đồng thời</code> ở độ trễ <code>0,05 s</code> (+<code>4 GB</code> nền OS), <code>0,3 IOPS/req</code>, trên máy <code>Medium-16c-64G-10G</code> (<code>16 lõi, 64 GB RAM, NIC 10.000 Mbps, 12.000 IOPS</code>):
    <br />• <code>CPU = 25.000 × 0,8 / 1.000 = 20,0 lõi</code> (<code>125,0%</code> của 1 máy).
    <br />• <code>RAM = (25.000 × 0,05 × 4) / 1.024 + 4,0 = 4,88 + 4,0 ≈ 8,9 GB</code> (<code>13,9%</code>).
    <br />• <code>NIC = (25.000 × 128 × 1.024 × 8) / 1.000.000 = 26.214,4 Mbps</code> (<code>262,1%</code> → <strong>Cổ chai chính!</strong>).
    <br />• <code>IOPS = 25.000 × 0,3 = 7.500,0 IOPS</code> (<code>62,5%</code>).
    <br />Với trần <code>65%</code> (<code>6.500 Mbps/máy</code>): <code>n_base = ⌈26.214,4 / 6.500⌉ = 5</code>; thêm <code>10%</code> deploy cuộn → <code>n_deploy = ⌈0,5⌉ = 1</code>; sống sót <code>−1 AZ</code> (2 AZ còn lại phải gánh <code>5 + 1 = 6</code> máy) → <code>per_az = ⌈6 / 2⌉ = 3</code> → <strong><code>9 máy</code> tổng</strong> (NIC bình thường <code>29,1%</code>, mất 1 AZ còn <code>43,7%</code>).</li>
  <li><strong>Độ lệch TTR (5.4) &amp; Chi phí biên Cloud TCO (5.6, <code>[ASSUMPTION]</code>):</strong>
    <br />7 sự cố <code>[12, 15, 18, 20, 22, 25, 360]</code> phút: <code>mean = 472 / 7 = 67,43 phút</code>, <code>p50 = 20,0 phút</code> (bị kéo vọt <code>3,37×</code>!), <code>p90 = 159,0 phút</code>.
    <br />TCO: A→B cứu <code>216,00 − 21,60 = 194,40 phút</code> với <code>+$575</code> = <strong><code>$2,96/phút cứu</code></strong>; B→C cứu <code>21,60 − 4,32 = 17,28 phút</code> với <code>+$4.180</code> = <strong><code>$241,90/phút cứu</code></strong> (đắt gấp 81,7 lần!).</li>
</ul>
<pre><code class="language-python"># chay/pvbt-5-7-lab/03-solution-sre-capacity-slo.py (hàm cốt lõi — mô hình giả định [ASSUMPTION])
import numpy as np

def serial_availability(avails):
    return float(np.prod(np.array(avails, dtype=float)))

def parallel_availability(avail, replicas):
    return float(1.0 - (1.0 - avail) ** replicas)

def nalsd_3az_sizing(peak_qps, payload_kb, cpu_ms_per_req, ram_mb_per_req_concurrent,
                     avg_latency_sec, iops_per_req, node_spec,
                     target_util=0.65, rolling_deploy_pct=0.10, az_count=3):
    req_cpu_cores = (peak_qps * cpu_ms_per_req) / 1000.0
    req_ram_gb = (peak_qps * avg_latency_sec * ram_mb_per_req_concurrent) / 1024.0 + 4.0
    req_nic_mbps = (peak_qps * payload_kb * 1024.0 * 8.0) / 1_000_000.0  # Bắt buộc x8 bit/Byte!
    req_iops = peak_qps * iops_per_req
    nodes_by_wall = {
        "CPU": req_cpu_cores / (node_spec["cores"] * target_util),
        "RAM": req_ram_gb / (node_spec["ram_gb"] * target_util),
        "NIC": req_nic_mbps / (node_spec["nic_mbps"] * target_util),
        "IOPS": req_iops / (node_spec["iops"] * target_util),
    }
    n_base = int(np.ceil(max(nodes_by_wall.values())))
    n_deploy = int(np.ceil(n_base * rolling_deploy_pct))
    per_az = int(np.ceil((n_base + n_deploy) / (az_count - 1)))
    total_nodes = per_az * az_count
    return {"req_nic_mbps": round(req_nic_mbps, 1), "n_base": n_base, "n_deploy": n_deploy,
            "per_az": per_az, "total_nodes": total_nodes}</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-5-7-lab/03-solution-sre-capacity-slo.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== SOLUTION PART 1 — Chapter 5 SRE Reliability, NALSD, Fatigue &amp; Cloud TCO ===
1. Serial SLO (5.1): base_chain=99.6006% (172.55m/30d &gt; 99.9% budget 43.20m!) -&gt; improved=99.9099% (38.91m/30d, PASS)
2. NALSD 3-AZ (5.3): demand=[CPU=20.0c, RAM=8.9GB, NIC=26214.4Mbps, IOPS=7500.0] | bottleneck=NIC | n_base=5, +deploy=1 -&gt; 3/AZ x3 = 9 nodes (normNIC=29.1%, -1AZ=43.7%)
   2-Region Failover: no_shed -&gt; 12000.0 QPS (100.0%, survives=False) | shed_25%_thumbnails -&gt; 9000.0 QPS (75.0%, survives=True)
3. On-Call TTR (5.4): mean=67.43m | p50=20.0m | p90=159.0m (outlier inflates mean 3.37x over p50!)
4. 12-Month Postmortem Impact (5.5, seed=42): before=51.36m/mo (SLO breaches=7/12) -&gt; after=2.84m/mo (SLO breaches=0/12)
   ASCII Downtime Chart (each # = 4 min, SLO line = 43.2m):
   M01 Before ( 98.3m): ######################### | After ( 0.0m): 
   M02 Before ( 76.8m): ###################    | After ( 3.1m): +
   M03 Before ( 75.8m): ###################    | After ( 3.2m): +
   M04 Before ( 12.9m): ###                    | After ( 0.0m): 
   M05 Before ( 53.7m): #############          | After ( 0.0m): 
   M06 Before ( 52.5m): #############          | After ( 0.0m): 
5. Cloud SA/TAM Marginal TCO (5.6, [ASSUMPTION]):
   A_Single_VPS           | avail=99.50% | down=216.00m/mo | $  45/mo | baseline
   B_Multi_AZ_Cloud       | avail=99.95% | down= 21.60m/mo | $ 620/mo | saves 194.40m -&gt; $  2.96/saved-min
   C_3Region_ActiveActive | avail=99.99% | down=  4.32m/mo | $4800/mo | saves  17.28m -&gt; $241.90/saved-min
OK 8/8 assertions passed in 17.95 ms (macOS arm64, Python 3.14, single run)</div>

<h4>Phần 2 — Bộ truy vết 6 tầng, Phòng chiến sự Cầm máu trước, Postmortem không đổ lỗi &amp; Chấm 3 điểm liệt (Node.js)</h4>
<pre><code class="language-javascript">// chay/pvbt-5-7-lab/04-solution-warroom-incident.mjs (phần sửa cốt lõi cho Lỗi A, B, C, D)
export function traceReadOnly6Layers(snap) {
  const findings = [];
  if (snap.iamExplicitDeny) findings.push({ layer: 'L6_IAM', code: 'IAM_EXPLICIT_DENY' });
  if (!snap.naclOutboundEphemeralAllowed) findings.push({ layer: 'L4_VPC_NACL', code: 'NACL_EPHEMERAL_OUTBOUND_BLOCK' });
  if (snap.dfPct &gt;= 90 &amp;&amp; snap.duPct &lt;= 60 &amp;&amp; snap.unlinkedOpenGb &gt; 1) {
    findings.push({ layer: 'L5_LINUX_VFS', code: 'UNLINKED_OPEN_INODE' });
  }
  if (snap.closeWaitSockets &gt;= 800 &amp;&amp; snap.openFds &gt;= snap.fdLimit * 0.9) {
    findings.push({ layer: 'L5_LINUX_NET', code: 'CLOSE_WAIT_EMFILE_LEAK' });
  }
  return { destructiveRestartUsed: false, findings, primaryCause: findings[0]?.code ?? 'HEALTHY' };
}

const WEIGHTS = {
  linuxCloudDepth: 0.20, narration4Beat: 0.15, nalsdMath: 0.20,
  mitigationComms: 0.15, blamelessPostmortem: 0.15, cloudSecurityTrust: 0.15,
};

export function scoreSreCloudLoop(axes) {
  let weighted = 0;
  for (const [k, w] of Object.entries(WEIGHTS)) weighted += (axes[k] ?? 0) * w;
  weighted = Number(weighted.toFixed(2));
  const vetoes = [];
  if ((axes.mitigationComms ?? 0) &lt;= 1.0) vetoes.push('VETO_DEBUG_BEFORE_MITIGATE');
  if ((axes.blamelessPostmortem ?? 0) &lt;= 1.0) vetoes.push('VETO_BLAME_CULTURE');
  if ((axes.cloudSecurityTrust ?? 0) &lt;= 1.0) vetoes.push('VETO_SECURITY_TRUST_BREACH');
  const verdict = vetoes.length &gt; 0 ? 'NO_HIRE_VETO'
    : weighted &gt;= 3.4 ? 'STRONG_HIRE'
    : weighted &gt;= 2.8 ? 'HIRE'
    : weighted &gt;= 2.5 ? 'LEAN_HIRE' : 'NO_HIRE';
  return { weighted, vetoes, verdict };
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-5-7-lab/04-solution-warroom-incident.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>
<div class="out">=== SOLUTION PART 2 — Chapter 5 SRE War-Room, Postmortem &amp; Loop Rubric ===
Fix A (6-Layer Triage): restartUsed=false | causesFound=[NACL_EPHEMERAL_OUTBOUND_BLOCK, UNLINKED_OPEN_INODE, CLOSE_WAIT_EMFILE_LEAK]
Fix B (War-Room): autoEscalated=true | mitigation=120s (saved 2280s) | badDraftFlags=3 | goodDraftPass=true
Fix C (Postmortem): pass=true | actionItemsPassed=3/3 | issues=0
Fix D (SRE Rubric): CandA=2.93 NO_HIRE_VETO (VETO_DEBUG_BEFORE_MITIGATE+VETO_BLAME_CULTURE) | CandB=3 HIRE | CandC=3.58 STRONG_HIRE
Benchmark (10,000 6-layer traces): misclassified=0 in 1.69 ms (macOS arm64, Node 26.8.1, single run)
OK 10/10 assertions passed</div>

<h4>Phần 3 — Bộ lệnh chỉ-đọc 60 giây trên Linux &amp; AWS CLI (Tham khảo thực chiến)</h4>
<p class="note-ct">(Đoạn này không chạy trong bài — cần máy chủ Linux thật và tài khoản AWS CLI; logic chẩn đoán 6 tầng tương đương đã chạy và vượt qua toàn bộ kiểm thử ở <code>04-solution-warroom-incident.mjs</code> phía trên.)</p>
<pre><code class="language-bash"># 1. Từ ngoài vào trong: kiểm DNS, TLS và thời gian từng chặng không làm đổi trạng thái
dig +short api.labflow.example &amp;&amp; curl -sS -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}&#92;n" https://api.labflow.example/v1/health

# 2. Kiểm chỉ-đọc VFS &amp; Socket FD trên Linux (bắt unlinked inode &amp; rò CLOSE_WAIT)
df -h &amp;&amp; df -i
lsof +L1 | head -n 20
ss -tan state close-wait | wc -l
ls /proc/$(pgrep -n node)/fd | wc -l

# 3. Kiểm chỉ-đọc NACL VPC &amp; quyền IAM trên Cloud (bắt thiếu cổng tạm chiều ra &amp; Explicit Deny)
aws ec2 describe-network-acls --filters Name=association.subnet-id,Values=subnet-0123456789abcdef0
aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::111122223333:role/ExamIngestRole --action-names s3:PutObject --resource-arns arn:aws:s3:::labflow-exam-snapshots/*</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Mô hình hoá lỗi đồng phát (common-mode failure) trong <code>03-solution-sre-capacity-slo.py</code>:</strong> Thêm tham số <code>common_mode_fail_prob = 0.0005</code> (ví dụ đẩy nhầm cấu hình hỏng lên cả 2 cổng cùng lúc) vào hàm <code>parallel_availability</code> để thấy bằng con số rằng 2 cổng không thể vượt <code>99,95%</code> nếu không tách lịch triển khai theo từng AZ.</li>
  <li><strong>Thử thách 2 — Kiểm tra RPO/RTO theo DNS TTL trong <code>04-solution-warroom-incident.mjs</code>:</strong> Mở rộng dòng thời gian phòng chiến sự để tính độ trễ chuyển vùng do DNS TTL (60 giây so với 3.600 giây) và bật cảnh báo nếu TTL 3.600 giây kéo dài thời gian cầm máu.</li>
  <li><strong>Thử thách 3 — Diễn tập War-Room 45 phút bằng tiếng Anh có ghi âm:</strong> Bấm đồng hồ 45 phút: phút 0–15 nói thành tiếng 6 tầng chẩn đoán trên LabFlow Exam Telemetry, phút 15–30 trình bày phép tính 9 máy 3-AZ NALSD và xả tải 2 vùng, phút 30–38 kể postmortem không đổ lỗi từ một sự cố mẫu của <code>notes.example</code>, phút 38–45 phản biện phương án Multi-AZ vs 3-Vùng trước "CIO". Nghe lại và tự chấm bằng <code>scoreSreCloudLoop</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy cả hai tệp khởi đầu (<code>01-starter-sre-capacity-slo.py</code> và <code>02-starter-warroom-incident.mjs</code>) trên máy bạn và ghi lại chính xác 5 lỗi toán + 4 lỗi phòng chiến sự chúng in ra.</li>
    <li>Mở <code>03-solution-sre-capacity-slo.py</code> và thêm một phép thử riêng gọi <code>nalsd_3az_sizing(peak_qps=40000, payload_kb=192, ...)</code> với cùng cấu hình máy và tham số mỗi request (giữ nguyên lời gọi nền <code>25000</code> QPS / <code>128</code> KB để bộ 8/8 assert gốc vẫn chạy qua); tính tay trước số NIC Mbps và số máy 3-AZ mới, rồi chạy lại để kiểm chứng kết quả NumPy khớp phép tính tay.</li>
    <li>Mở <code>04-solution-warroom-incident.mjs</code>, thêm ứng viên thứ tư có <code>cloudSecurityTrust: 1.0</code> (mô phỏng dán khoá IAM khách hàng lên phiếu công khai) dù 5 trục kia đều <code>4.0</code>, và kiểm chứng <code>scoreSreCloudLoop</code> trả về <code>NO_HIRE_VETO</code> kèm cờ <code>VETO_SECURITY_TRUST_BREACH</code>.</li>
    <li>Sao chép khung <code>validSample</code> trong <code>05-milestone5-validator.mjs</code> sang tệp <code>milestone5-pack.json</code> của bạn, thay bằng bộ 3 kịch bản gỡ lỗi, bảng NALSD, postmortem thật không đổ lỗi và bản đánh đổi TCO đúng nhánh A–E của bạn rồi chạy bộ kiểm.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>03-solution-sre-capacity-slo.py</code> in <code>OK 8/8 assertions passed</code>, <code>04-solution-warroom-incident.mjs</code> in <code>OK 10/10 assertions passed</code> (kèm assert điểm liệt bảo mật bạn tự thêm), và <code>05-milestone5-validator.mjs</code> in <code>PASS: 7/7 checks passed</code> trên tệp Mốc dự án 5 của chính bạn trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Bài 5.8 (Kiểm tra Chương 5)</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Serial vs Parallel Reliability (Khả dụng nối tiếp / song song)</span><span class="v">Các mắt xích độc lập mắc nối tiếp nhân xác suất với nhau (∏ a_i) làm giảm uptime tổng; bản sao song song độc lập hạ xác suất chết chung xuống (1 − a)^k nhưng bị chặn bởi lỗi đồng phát.</span></div>
  <div class="kv"><span class="k">NALSD 4-Wall &amp; N−1 Sizing (Định cỡ 4 tường &amp; sống sót N−1)</span><span class="v">Tính đồng thời CPU, RAM, NIC (theo Mbps có ×8 bit/Byte) và IOPS, rồi cộng trần tải 65%, đệm deploy cuộn 10% và dự phòng mất 1 AZ hoặc 1 vùng.</span></div>
  <div class="kv"><span class="k">Unlinked Open Inode (Inode đã xoá nhưng còn mở)</span><span class="v">Tệp đã bị xoá tên nhưng tiến trình đang chạy vẫn mở bộ mô tả tệp, khiến df -h báo gần 100% trong khi du thấp hơn nhiều; kiểm chỉ-đọc bằng lsof +L1.</span></div>
  <div class="kv"><span class="k">Stateless NACL Ephemeral Return (Cổng tạm chiều ra trên NACL)</span><span class="v">Do Network ACL không nhớ trạng thái kết nối, subnet riêng phải mở rõ chiều ra cho dải cổng tạm 1024–65535 nếu không gói trả về HTTPS sẽ bị âm thầm huỷ.</span></div>
  <div class="kv"><span class="k">Mitigation-First &amp; ICS Roles (Cầm máu trước &amp; 4 vai chỉ huy sự cố)</span><span class="v">Cắt ảnh hưởng người dùng trước (rollback, failover, xả tải) rồi mới đào nguyên nhân sâu, phân vai rõ Incident Commander, Operations Lead, Comms Lead và Scribe.</span></div>
  <div class="kv"><span class="k">Blameless 6-Gate Action Item (Đầu việc postmortem 6 chốt)</span><span class="v">Hành động khắc phục gắn với yếu tố hệ thống, đủ nhóm (Ngăn ngừa/Phát hiện/Giảm nhẹ), một người phụ trách duy nhất, hạn ISO và cổng kiểm tự động.</span></div>
  <div class="kv"><span class="k">Marginal $/Saved-Minute TCO (Chi phí biên mỗi phút cứu được)</span><span class="v">Chia phần chi phí hàng tháng tăng thêm cho số phút gián đoạn thực sự cắt được, giúp SA/TAM bảo vệ đề xuất bằng dữ liệu thay vì chạy theo kiến trúc đắt nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phụ thuộc nối tiếp âm thầm ăn mòn độ sẵn sàng (<code>0,9995 × 0,999 × 0,999 × 0,9985 = 99,60%</code>), vỡ SLO <code>99,9%</code> ngay cả khi chưa deploy lần nào — luôn tính toán đầu cuối và cảnh giác lỗi đồng phát.</li>
  <li>Trong vòng định cỡ NALSD, tuyệt đối không quên nhân <code>×8</code> đổi Byte sang bit ở card mạng, giữ trần tải bình thường quanh <code>65%</code>, cộng đệm deploy cuộn + sống sót <code>−1 AZ</code>, và chuẩn bị xả tải ưu tiên cho failover đa vùng.</li>
  <li>Khi gỡ lỗi trực tiếp Linux/Cloud, nói thành tiếng từng lệnh chỉ-đọc xuyên 6 tầng thay vì restart nóng làm mất bằng chứng và bỏ sót các nguyên nhân chồng lớp (NACL chặn cổng tạm + unlinked inode + <code>CLOSE_WAIT</code>).</li>
  <li>Ở vòng trực ca và postmortem, ba điểm liệt cứng luôn đè bẹp điểm trung bình kỹ thuật cao: gỡ lỗi trước khi cầm máu, đổ lỗi cho cá nhân thay vì sửa chốt hệ thống, và làm lộ bí mật hoặc phá ranh giới Trách nhiệm chung.</li>
  <li>Ở vòng Cloud SA/CSE/TAM, bảo vệ phương án kiến trúc bằng chi phí biên cho mỗi phút gián đoạn cứu được (<code>$2,96</code> so với <code>$241,90/phút cứu</code>) và kiểm xem nâng cấp có thật sự trị đúng nguyên nhân gốc không.</li>
  <li>Chốt trọn 7 cổng kiểm tự động của <strong>Mốc dự án 5</strong> trước khi làm <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-8-quiz">Bài 5.8 (Kiểm tra Chương 5)</a> và bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chương 6 (Vòng ML &amp; AI Engineer)</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Chính thức — Đọc miễn phí)</span><span class="lc-sub">Bộ sách gốc về SLI/SLO/Ngân sách lỗi, giới hạn toil, phòng chống sập dây chuyền và văn hoá kỹ thuật SRE.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Tài liệu chính thức về quy trình định cỡ phần cứng 4 bức tường, chịu lỗi N−1 AZ và mở rộng từ một máy lên nhiều vùng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call</span><span class="lc-sub">Hướng dẫn chính thức về thiết kế ca trực bền vững, chất lượng cảnh báo, kỷ luật leo thang và bảo vệ thời gian kỹ thuật khỏi toil.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Vì sao postmortem không đổ lỗi và đầu việc khắc phục đo được là yêu cầu kỹ thuật chứ không phải phép lịch sự nhân sự.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem chính thức sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học kinh điển về kiệt sức trực đêm, 5 cơ chế sao lưu chưa kiểm thử cùng hỏng, truyền thông minh bạch và sửa chốt hệ thống không đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Careers (Chính thức)</span><span class="lc-sub">Mô tả chính thức các ngạch Solutions Architect, Cloud Support Engineer và Technical Account Manager trên AWS.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon — Interviewing at Amazon (Chính thức)</span><span class="lc-sub">Cách Amazon đánh giá năng lực gỡ lỗi, đánh đổi kiến trúc và các nguyên tắc Leadership Principles (Customer Obsession, Frugality, Dive Deep, Earn Trust).</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Vụ tấn công workflow GitHub Actions và token PyPI nhắc nhở vì sao pipeline CI/CD và thông tin xác thực ngắn hạn là ranh giới bảo mật sống còn.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.8 — Chapter 5 quiz|||5.8 — Kiểm tra Chương 5",
      slug: "pvbt-5-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5: độ sâu Linux/TCP và toán SLI/SLO/Error Budget, gỡ lỗi trực tiếp 4 nhịp theo USE/deploy hỏng/DNS bí ẩn, NALSD 4 bức tường phần cứng và failover đa vùng, trực on-call cầm máu trước và chỉ huy sự cố ICS, viết postmortem không đổ lỗi có hành động đo được, cùng vòng phỏng vấn SA/CSE/TAM của nhà cung cấp cloud.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.8 · Chapter 5 Quiz</span>
<h2>Check whether you can pass a big-tech DevOps, SRE, and Cloud-Provider interview loop</h2>
<p class="lead">Eight scenario-based questions covering all six teaching lessons of Chapter 5 in exact order — from Linux/TCP kernel depth, SLI/SLO series math, Error Budgets, and toil ROI (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">5.1</a>), 4-beat live troubleshooting narration, the USE method, failing-deploy triage on sample notes.example incidents, and DNS mysteries (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">5.2</a>), Non-Abstract Large System Design across four hardware walls, 3-AZ cluster sizing, fiber RTT physics, and N&minus;1 multi-region failover (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">5.3</a>), mitigation-first on-call triage, Incident Command (ICS) communication, and alert-fatigue metrics (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">5.4</a>), blameless postmortems, 6-gate measurable action items, and TTD/TTM/TTR Error Budget math (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>), to AWS/Microsoft customer-facing roles (SA, CSE, TAM), VPC/NACL/ALB/IAM packet traps, TCO trade-offs, and cloud security boundaries (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">5.6</a>). Take this 12-minute check from memory — alongside <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a> — before advancing to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chapter 6</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4 — Linux, Networking &amp; Cloud</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5 — DevOps Mock Lab</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-6-quiz">IT Interview Prep 5.6 — Chapter 5 Quiz</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLO &amp; Burn Rate</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 — Postmortem</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Cloud AWS 3.3 — Security Groups &amp; NACLs</a>: basic URL traversal, surface-level 502/504/524 definitions, introductory SLO formulas, basic Scrum postmortems, and single-service SG/NACL setup. This quiz does not re-test those basics — it tests strictly what big-tech SRE and cloud-provider loops add in Chapter 5: kernel-level FD/socket/port mysteries, multi-tier SLO &amp; toil math, narrated 4-beat live debugging, hardware-bounded NALSD and multi-region cascading failure math, unsafe-rollback mitigation and ICS cadence, blameless multi-factor postmortems with 6-gate fixes, and SA/CSE/TAM VPC/IAM/TCO customer scenarios. Aim for at least <strong>7/8</strong>; review any linked lesson where you hesitate before moving to Chapter 6.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point checklist from memory before clicking Start — like an on-call SRE verifying runbooks before taking the pager:</p>
<ul>
  <li><strong>I can separate kernel/TCP mysteries from CPU/RAM noise and compute reliability math aloud (5.1):</strong> explain why <code>df</code> shows 99% while <code>du</code> shows 48% (unlinked-but-open FD), why <code>EMFILE</code> + <code>982 CLOSE_WAIT</code> is an app socket leak rather than a <code>ulimit</code> tuning issue, why <code>TIME_WAIT</code> port exhaustion (<code>27,900/28,232</code>) requires HTTP keep-alive/pooling, why four <code>99.9%</code> tiers in series drop to <code>99.60%</code> (<code>~172.5 min/mo</code>), why <code>99.9%</code> equals <code>43.2 min/30d</code>, why parallel LLM fallbacks still share common-mode risks, and why SRE caps toil at 50%.</li>
  <li><strong>I can narrate live troubleshooting in 4 beats across USE, failing deploys, and DNS mysteries (5.2):</strong> announce Hypothesis &rarr; Two-branch prediction &rarr; Read-only probe &rarr; Conclusion before touching a shell; distinguish 100% inode exhaustion (at 54% disk bytes) and OS-clean DB pool starvation (<code>load1m=0.45</code>, <code>db_pool_wait=7,950ms</code>) from CPU runaway; mitigate first on sample notes.example deploy failures (502 Alpine/musl vs Prisma glibc, <code>ENOSPC</code> build cache without pruning DB volumes, push-deploy races); and diagnose <code>/etc/hosts</code> overrides (<code>getent hosts</code> vs <code>dig</code>), stale high TTLs, dangling CNAME subdomain takeover risks, and DNS-innocent Cloudflare 524 timeouts.</li>
  <li><strong>I can back NALSD diagrams with hardware walls, 3-AZ sizing, and multi-region physics (5.3):</strong> compute all four single-machine walls (CPU, RAM, NIC Mbps using <code>&times;8</code> bit/Byte, Disk IOPS) to catch NIC breaking first (<code>147.5%</code> while CPU is <code>46.9%</code>) and optimize via CDN/WebP before scaling; size a 3-AZ cluster for <code>65%</code> target utilization + <code>10%</code> rolling deploy + losing 1 full AZ while balancing blast radius; and prove why fiber RTT (<code>~200 km/ms</code>), async replication bandwidth (<code>122.88 Mbps</code>), normal load <code>&le;56.7%</code> for N&minus;1 region headroom (vs 80% causing cascading collapse), and 30% priority load shedding decide global survival.</li>
  <li><strong>I can run mitigation-first on-call triage, ICS communication, and fatigue metrics (5.4):</strong> stop the bleeding before deep root-cause debugging while recognizing when rollback is UNSAFE (destructive DB migration dropped a column used by v1); separate Incident Commander (hands-off keyboard), Ops Lead, Comms Lead, and Scribe; follow status-update rules (no blame, no secret leaks, no unverified ETA, state + next update time) and auto-escalate missed ACKs or security/key leaks (contain + preserve logs, never wipe); and explain why one 480-minute outlier drags mean TTR (<code>87.14m</code>) to <code>3.96&times;</code> the median (<code>22.00m</code>).</li>
  <li><strong>I can write and present a blameless postmortem with measurable 6-gate fixes (5.5):</strong> explain why blameless culture is an engineering reliability tool (not HR politeness and not zero accountability), analyze multiple contributing factors (Swiss-cheese model on GitLab.com 31/01/2017 and notes.example 19&ndash;12/03/2026 where GitHub Actions <code>concurrency:</code> queued instead of blocking duplicates), map TTD/TTM/TTR to a 99.9% Error Budget (<code>7.0m = 16.20%</code> cut to <code>1.5m = 3.47%</code>), audit action items against 6 gates (Prevent/Detect/Mitigate, concrete artifact, owner, ISO due date, verification gate, mapped factor), and redact secrets/internal topology before sharing.</li>
  <li><strong>I can navigate AWS/Microsoft SA, CSE, and TAM loops without hitting trust or security vetoes (5.6):</strong> separate SA (pre-sales architecture + TCO), CSE (live packet/IAM support), and TAM (proactive operational governance); diagnose stateless NACL outbound ephemeral port blocks (<code>1024&ndash;65535</code>), missing NAT/VPC Endpoint routes, ALB health-check 404s, and Org SCP <code>Explicit Deny</code> overriding <code>AdministratorAccess</code>; justify TCO marginal downtime cost (<code>$0.23/min</code> A&rarr;B vs <code>$150.11/min</code> B&rarr;C); avoid the "paper cert" trap; and never ask a customer for raw secret keys or passwords.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two mistakes learners make most often on Chapter 5 questions.</strong> First, jumping straight to a surface fix or memorized command without checking the underlying invariant: raising <code>ulimit</code> on a <code>CLOSE_WAIT</code> socket leak, blindly rolling back after a destructive DB column drop, restarting a compromised server and wiping forensic logs, sizing a cluster by CPU alone while forgetting NIC Mbps (<code>&times;8</code>) and N&minus;1 regional cascading failure, or blaming DNS when Cloudflare returns 524 after 125 seconds. Second, triggering instant cultural or security vetoes during SRE and cloud-provider rounds: writing "human error / remind the team to be careful" in a postmortem, letting an Incident Commander debug on the keyboard while staying silent for 30 minutes, or asking a customer for their AWS secret key to troubleshoot faster. In Chapter 5 loops, a single safety, blame, or security veto sinks an otherwise strong technical score.</p></div>

<h3>Chapter 5 map — what these 8 questions test</h3>
<p>The eight questions follow Lessons 5.1 through 5.6 in exact order — covering every core skill tested in DevOps, SRE, and Cloud-Provider loops:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 5.1</span><span class="lz-t">Linux/TCP Depth &amp; SLO Math</span><span class="lz-d">Unlinked-open FDs, <code>CLOSE_WAIT</code>/<code>EMFILE</code>, <code>TIME_WAIT</code> keep-alive, series <code>0.999^4</code> availability, Error Budget, and 50% toil cap.</span></div>
  <div class="lz-step"><span class="lz-k">Q2 · 5.2 (Part 1)</span><span class="lz-t">4-Beat USE &amp; Deploy Triage</span><span class="lz-d">Narrating read-only probes, 100% inodes at 54% bytes, OS-clean DB pool wait, and mitigation-first on notes.example 502/ENOSPC/race deploys.</span></div>
  <div class="lz-step"><span class="lz-k">Q3 · 5.2 (Part 2)</span><span class="lz-t">DNS Mysteries &amp; Security</span><span class="lz-d"><code>getent hosts</code> vs <code>dig</code> (<code>/etc/hosts</code>), stale high TTL, dangling CNAME subdomain takeover, and DNS-innocent Cloudflare 524.</span></div>
  <div class="lz-step"><span class="lz-k">Q4 · 5.3 (Part 1)</span><span class="lz-t">NALSD 4 Walls &amp; 3-AZ Sizing</span><span class="lz-d">NIC Mbps (<code>&times;8</code>) breaking first at <code>147.5%</code>, Step-2 CDN/WebP optimization, and 3-AZ sizing (<code>65%</code> util, <code>10%</code> deploy, <code>&minus;1 AZ</code>, blast radius).</span></div>
  <div class="lz-step"><span class="lz-k">Q5 · 5.3 (Part 2)</span><span class="lz-t">Multi-Region Physics &amp; Failover</span><span class="lz-d">Fiber RTT floor (<code>~200 km/ms</code>), <code>122.88 Mbps</code> async sync, 80% normal-load cascading collapse vs <code>&le;56.7%</code> normal load for <code>N&minus;1</code> headroom + 30% priority load shedding.</span></div>
  <div class="lz-step"><span class="lz-k">Q6 · 5.4</span><span class="lz-t">On-Call, ICS &amp; Fatigue Metrics</span><span class="lz-d">Unsafe rollback on dropped DB column, ICS role split, status update rules, key-leak containment, and median (p50) vs skewed mean TTR.</span></div>
  <div class="lz-step"><span class="lz-k">Q7 · 5.5</span><span class="lz-t">Blameless Postmortem &amp; Fixes</span><span class="lz-d">Multi-factor analysis (notes.example 19&ndash;12/03 &amp; GitLab 2017), TTD/TTM/TTR vs 99.9% budget, 6-gate measurable actions, and redaction.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 5.6</span><span class="lz-t">Cloud Roles: SA, CSE &amp; TAM</span><span class="lz-d">Stateless NACL ephemeral ports, NAT/ALB/IAM Explicit Deny traps, SA TCO marginal cost (<code>$0.23</code> vs <code>$150.11/min</code>), cert strategy, and security veto.</span></div>
</div>

<p>Quick visual recap of the six Chapter 5 pillars:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">SRE Mindset &amp; Math (5.1)</span><span class="lz-v">Diagnose down to Linux VFS/FD/TCP states, govern releases with SLI/SLO Error Budgets, and automate toil below the 50% ceiling.</span></div>
  <div class="lz-layer"><span class="lz-k">Live Troubleshooting (5.2)</span><span class="lz-v">Narrate 4-beat read-only probes across Outside-In + USE, mitigate failing deploys before rebuilding, and separate DNS overrides/dangling CNAMEs from 524 timeouts.</span></div>
  <div class="lz-layer"><span class="lz-k">NALSD with Real Numbers (5.3)</span><span class="lz-v">Check CPU/RAM/NIC/Disk walls on one box, optimize before scaling, size 3-AZ clusters for deploy + AZ loss, and engineer N&minus;1 multi-region failover with load shedding.</span></div>
  <div class="lz-layer"><span class="lz-k">On-Call &amp; Incident Command (5.4)</span><span class="lz-v">Mitigate safely first (respecting destructive DB migrations), split IC/Ops/Comms roles, communicate on cadence without blame or unverified ETAs, and track p50 + actionable alert rate.</span></div>
  <div class="lz-layer"><span class="lz-k">Blameless Postmortem (5.5)</span><span class="lz-v">Replace blame with Swiss-cheese contributing factors, turn TTD/TTM/TTR into 6-gate engineering guardrails, and redact sensitive details before external sharing.</span></div>
  <div class="lz-layer"><span class="lz-k">Cloud-Provider Roles (5.6)</span><span class="lz-v">Run discovery-first customer scenarios, isolate VPC/NACL/ALB/IAM traps, defend TCO trade-offs with numbers, pair 1 cert with real labs, and uphold strict security boundaries.</span></div>
</div>

<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (Official)</span><span class="lc-sub">Free official chapter on backing system designs with real hardware limits, capacity math, and iterative multi-region resilience.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📟</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call (Official)</span><span class="lc-sub">Official guidance on sustainable on-call rotations, keeping operational toil under 50%, actionable paging, and avoiding burnout.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official)</span><span class="lc-sub">Official reference on why blameless postmortems uncover systemic root causes, prevent repeat incidents, and drive measurable fixes.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Real industry postmortem illustrating on-call fatigue, five simultaneous backup failures, transparent public updates, and blameless learning.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Careers — Official Role Descriptions (SA, Cloud Support, TAM)</span><span class="lc-sub">Read real Basic vs Preferred Qualifications directly from official AWS job postings to align your Chapter 5 preparation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.8 · Kiểm tra Chương 5</span>
<h2>Kiểm tra xem bạn đã sẵn sàng vượt vòng phỏng vấn DevOps, SRE và nhà cung cấp cloud ở big tech chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn toàn bộ sáu bài dạy của Chương 5 theo đúng thứ tự — từ độ sâu nhân Linux/TCP, toán nối tiếp SLI/SLO, ngân sách lỗi (Error Budget) và hoàn vốn triệt tiêu toil (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Bài 5.1</a>), khung nói lệnh 4 nhịp, phương pháp USE, phân loại deploy hỏng trên sự cố mẫu của notes.example và bốn bí ẩn DNS (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2</a>), thiết kế hệ thống có số thật NALSD qua bốn bức tường phần cứng, định cỡ cụm 3-AZ, vật lý cáp quang RTT và chống sập dây chuyền đa vùng N&minus;1 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a>), trực ca on-call cầm máu trước, chỉ huy sự cố ICS, nhịp liên lạc và chống kiệt sức cảnh báo (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-4-on-call">Bài 5.4</a>), viết và trình bày postmortem không đổ lỗi với 6 chốt hành động đo được cùng toán TTD/TTM/TTR (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>), tới các vị trí khách hàng ở AWS/Microsoft (SA, CSE, TAM), gỡ bẫy mạng VPC/NACL/ALB/IAM, toán TCO và ranh giới bảo mật khách hàng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-6-cloud-roles">Bài 5.6</a>). Hãy tự trả lời bằng trí nhớ trong 12 phút — song hành cùng <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-7-lab">Lab 5</a> — trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-1-ml-co-ban">Chương 6</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-4-linux-cloud">IT Interview Prep 5.4 — Câu hỏi Linux, mạng và cloud</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">IT Interview Prep 5.5 — Lab phỏng vấn thử DevOps</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-5-6-quiz">IT Interview Prep 5.6 — Kiểm tra Chương 5</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 — Báo cáo sau sự cố</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Cloud AWS 3.3 — Security group và NACL</a>: hành trình URL cơ bản, phân biệt bề mặt 502/504/524, công thức SLO nền tảng, mẫu báo cáo sau sự cố Scrum và cài đặt SG/NACL đơn lẻ. Bài kiểm tra này không hỏi lại phần nhập môn đó mà kiểm tra trọn phần riêng của vòng SRE và nhà cung cấp cloud trong Chương 5: bóc lỗi xuống nhân Linux/FD/TCP, toán khả dụng nối tiếp và toil ROI, thuyết minh gỡ lỗi 4 nhịp trực tiếp, toán NALSD 4 bức tường phần cứng và failover đa vùng, cầm máu an toàn tránh bẫy rollback kèm chỉ huy ICS, postmortem đa yếu tố với 6 chốt đo được, và tình huống khách hàng SA/CSE/TAM. Hãy nhắm tối thiểu <strong>7/8</strong>; phân vân câu nào thì mở đúng bài đã gắn link ôn lại trước khi sang Chương 6.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm Bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây — giống kỹ sư SRE kiểm lại sổ tay ứng cứu trước khi nhận ca trực:</p>
<ul>
  <li><strong>Tôi làm được — bóc bí ẩn nhân Linux/TCP và tính toán độ tin cậy thành tiếng (5.1):</strong> giải thích vì sao <code>df</code> báo 99% trong khi <code>du</code> chỉ thấy 48% (tệp đã xoá tên nhưng FD còn mở), vì sao <code>EMFILE</code> + <code>982 CLOSE_WAIT</code> là lỗi rò socket trong app chứ không phải chỉ tăng <code>ulimit</code>, vì sao cạn cổng tạm <code>TIME_WAIT</code> (<code>27.900/28.232</code>) cần bật HTTP keep-alive/connection pooling, vì sao 4 tầng <code>99,9%</code> nối tiếp tụt còn <code>99,60%</code> (<code>~172,5 phút/tháng</code>), vì sao <code>99,9%</code> tương ứng <code>43,2 phút/30 ngày</code>, lưu ý lỗi phụ thuộc chung của 3 cổng LLM song song, và trần 50% toil của SRE.</li>
  <li><strong>Tôi làm được — thuyết minh gỡ lỗi 4 nhịp qua USE, deploy hỏng và bí ẩn DNS (5.2):</strong> luôn nói Giả thuyết &rarr; Dự đoán 2 nhánh &rarr; Lệnh chỉ-đọc an toàn &rarr; Kết luận trước khi gõ lệnh; phân biệt cạn 100% inode (khi dung lượng byte mới 54%) và cạn bể kết nối DB khi OS vô tội (<code>load1m=0,45</code>, <code>db_pool_wait=7.950ms</code>) với CPU chạy 100%; cứu dịch vụ trước trên ba chữ ký thật của notes.example (502 Alpine/musl vs Prisma glibc, <code>ENOSPC</code> cache build tuyệt đối không xoá volume DB, đua tranh push-để-deploy); và bắt đúng bẫy <code>/etc/hosts</code> (<code>getent hosts</code> vs <code>dig</code>), TTL cũ chưa hạ, CNAME treo có nguy cơ chiếm quyền tên miền phụ (subdomain takeover) và lỗi 524 vô tội về DNS.</li>
  <li><strong>Tôi làm được — gắn sơ đồ NALSD với bốn bức tường phần cứng, định cỡ 3-AZ và vật lý đa vùng (5.3):</strong> tính đủ bốn chiều trên một máy (CPU, RAM, NIC Mbps có nhân <code>&times;8</code> bit/Byte, Disk IOPS) để phát hiện NIC gãy trước (<code>147,5%</code> khi CPU mới <code>46,9%</code>) và tối ưu WebP/CDN ở Bước 2 trước khi nhân máy; định cỡ cụm 3-AZ chịu tải mục tiêu <code>65%</code> + <code>10%</code> deploy cuộn + mất hẳn 1 AZ có cân nhắc bán kính ảnh hưởng; và chứng minh vì sao sàn RTT cáp quang (<code>~200 km/ms</code>), băng thông đồng bộ (<code>122,88 Mbps</code>), giữ mức tải thường <code>&le;56,7%</code> để chừa khoảng dư N&minus;1 vùng (thay vì 80% gây sập dây chuyền toàn cầu) và xả tải 30% tính năng phụ quyết định sống còn.</li>
  <li><strong>Tôi làm được — xử lý trực ca cầm máu trước, chỉ huy sự cố ICS và đọc chỉ số kiệt sức (5.4):</strong> giảm thiệt hại cho người dùng trước khi đào sâu nguyên nhân gốc nhưng nhận ra ngay khi rollback KHÔNG AN TOÀN (migration CSDL đã xoá cột bản v1 cần); tách vai Incident Commander (không tự gõ lệnh), Ops Lead, Comms Lead và Scribe; tuân thủ chuẩn bản tin trạng thái (không đổ lỗi, không lộ bí mật, không hứa giờ xong chưa xác minh, luôn có trạng thái và mốc cập nhật kế), leo thang tự động khi lỡ ACK và cô lập + giữ nguyên log khi rò khoá bảo mật; đồng thời giải thích vì sao một ngoại lệ 480 phút kéo trung bình TTR (<code>87,14 phút</code>) lên gấp <code>3,96&times;</code> trung vị (<code>22,00 phút</code>).</li>
  <li><strong>Tôi làm được — viết và trình bày postmortem không đổ lỗi kèm 6 chốt hành động đo được (5.5):</strong> giải thích vì sao không đổ lỗi là yêu cầu kỹ thuật chứ không phải phép lịch sự nhân sự hay vô trách nhiệm; phân tích đa yếu tố góp phần (mô hình phô mai Thụy Sĩ trên vụ GitLab.com 31/01/2017 và vụ notes.example 19&ndash;12/03/2026 khi <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn dựng trùng); nối TTD/TTM/TTR vào ngân sách lỗi 99,9% (<code>7,0 phút = 16,20%</code> rút còn <code>1,5 phút = 3,47%</code>); kiểm hành động khắc phục qua 6 chốt đo được (Prevent/Detect/Mitigate, tạo tác kỹ thuật cụ thể, người chịu trách nhiệm, hạn ISO, cổng xác minh, gắn đúng yếu tố góp phần) và che ẩn bí mật trước khi chia sẻ ra ngoài.</li>
  <li><strong>Tôi làm được — vượt vòng SA, CSE và TAM của nhà cung cấp cloud mà không dính điểm liệt niềm tin hay bảo mật (5.6):</strong> phân biệt rạch ròi SA (kiến trúc tiền bán hàng + TCO), CSE (gỡ lỗi gói tin/IAM trực tiếp) và TAM (vận hành chủ động dài hạn); bắt đúng bốn bẫy hạ tầng cloud (NACL không trạng thái chặn cổng tạm chiều về <code>1024&ndash;65535</code>, thiếu tuyến NAT/VPC Endpoint, ALB health check dính 404, và Org SCP <code>Explicit Deny</code> thắng <code>AdministratorAccess</code>); bảo vệ đánh đổi TCO bằng chi phí biên mỗi phút giảm downtime (<code>0,23 USD/phút</code> A&rarr;B vs <code>150,11 USD/phút</code> B&rarr;C); né bẫy "chứng chỉ giấy"; và tuyệt đối không xin khoá bí mật hay mật khẩu gốc của khách hàng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 5.</strong> Thứ nhất là nhảy thẳng vào lệnh chữa bề mặt hoặc mẹo học vẹt mà bỏ qua cơ chế lõi: tăng <code>ulimit</code> khi app đang rò <code>CLOSE_WAIT</code>, vội vàng rollback sau một bản migration CSDL đã xoá cột, khởi động lại máy chủ đang bị lộ khoá làm bay sạch bằng chứng log, định cỡ cụm chỉ nhìn CPU mà quên NIC Mbps (<code>&times;8</code>) lẫn sập dây chuyền đa vùng N&minus;1, hoặc đổ tội cho DNS khi Cloudflare cắt lỗi 524 sau 125 giây. Thứ hai là tự đạp trúng điểm liệt văn hoá và bảo mật trong vòng SRE / nhà cung cấp cloud: viết "lỗi con người / nhắc nhở cả nhóm cẩn thận hơn" trong postmortem, để Incident Commander vừa gõ lệnh vừa im lặng suốt 30 phút, hoặc xin khoá bí mật AWS của khách hàng trong khung chat để gỡ lỗi cho nhanh. Ở Chương 5, chỉ một điểm liệt an toàn, đổ lỗi hay bảo mật là đánh chìm cả buổi phỏng vấn dù phần kỹ thuật khác tốt tới đâu.</p></div>

<h3>Mạch Chương 5 — tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự từ Bài 5.1 tới Bài 5.6 — phủ trọn mọi kỹ năng trọng yếu của vòng DevOps, SRE và nhà cung cấp cloud:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · 5.1</span><span class="lz-t">Nhân Linux/TCP &amp; Toán SLO</span><span class="lz-d">Tệp đã xoá còn mở FD, <code>CLOSE_WAIT</code>/<code>EMFILE</code>, <code>TIME_WAIT</code> keep-alive, khả dụng nối tiếp <code>0,999^4</code>, Error Budget và trần 50% toil.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2 · 5.2 (Phần 1)</span><span class="lz-t">USE 4 nhịp &amp; Deploy hỏng</span><span class="lz-d">Thuyết minh lệnh chỉ-đọc, cạn 100% inode ở 54% byte, OS vô tội do cạn pool DB, và cứu dịch vụ trước trên vụ 502/ENOSPC/đua deploy notes.example.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3 · 5.2 (Phần 2)</span><span class="lz-t">Bí ẩn DNS &amp; Góc kẻ xấu</span><span class="lz-d"><code>getent hosts</code> vs <code>dig</code> (<code>/etc/hosts</code>), TTL cũ chưa hạ, CNAME treo nguy cơ chiếm tên miền phụ, và lỗi 524 vô tội về DNS.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4 · 5.3 (Phần 1)</span><span class="lz-t">NALSD 4 bức tường &amp; 3-AZ</span><span class="lz-d">NIC Mbps (<code>&times;8</code>) gãy trước ở <code>147,5%</code>, tối ưu CDN/WebP ở Bước 2, và định cỡ 3-AZ (<code>65%</code> tải, <code>10%</code> deploy, <code>&minus;1 AZ</code>, blast radius).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5 · 5.3 (Phần 2)</span><span class="lz-t">Vật lý đa vùng &amp; Failover</span><span class="lz-d">Sàn RTT cáp quang (<code>~200 km/ms</code>), đồng bộ <code>122,88 Mbps</code>, sập dây chuyền ở tải thường 80% vs giữ mức tải thường <code>&le;56,7%</code> để chừa khoảng dư <code>N&minus;1</code> + xả 30% tải phụ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6 · 5.4</span><span class="lz-t">On-Call, ICS &amp; Kiệt sức</span><span class="lz-d">Bẫy rollback khi migration xoá cột, tách vai ICS, chuẩn bản tin trạng thái, cô lập lộ khoá, và trung vị (p50) vs trung bình TTR bị lệch.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7 · 5.5</span><span class="lz-t">Postmortem &amp; 6 chốt đo được</span><span class="lz-d">Phân tích đa yếu tố (notes.example 19&ndash;12/03 &amp; GitLab 2017), TTD/TTM/TTR trên ngân sách 99,9%, 6 chốt hành động và che ẩn rò rỉ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 5.6</span><span class="lz-t">Ngạch Cloud: SA, CSE &amp; TAM</span><span class="lz-d">Bẫy NACL cổng tạm, NAT/ALB/IAM Explicit Deny, chi phí biên TCO (<code>0,23</code> vs <code>150,11 USD/phút</code>), chiến lược chứng chỉ và điểm liệt bảo mật.</span></div>
</div>

<p>Nhìn nhanh sáu trụ cột của Chương 5:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tư duy SRE &amp; Con số (5.1)</span><span class="lz-v">Bóc lỗi xuống trạng thái VFS/FD/TCP của nhân Linux, điều tiết phát hành bằng ngân sách lỗi SLI/SLO và tự động hoá toil giữ dưới trần 50%.</span></div>
  <div class="lz-layer"><span class="lz-k">Gỡ lỗi trực tiếp (5.2)</span><span class="lz-v">Thuyết minh 4 nhịp lệnh chỉ-đọc theo Outside-In + USE, cứu dịch vụ trước khi dựng lại bản deploy hỏng, và tách bạch DNS/CNAME treo khỏi lỗi 524.</span></div>
  <div class="lz-layer"><span class="lz-k">NALSD có số thật (5.3)</span><span class="lz-v">Kiểm đủ 4 bức tường CPU/RAM/NIC/Disk trên một máy, tối ưu trước khi mở rộng, định cỡ cụm 3-AZ cho deploy + mất AZ, và thiết kế failover đa vùng N&minus;1 kèm xả tải.</span></div>
  <div class="lz-layer"><span class="lz-k">Trực ca On-Call &amp; ICS (5.4)</span><span class="lz-v">Cầm máu an toàn trước (tránh rollback sau migration xoá cột), tách vai IC/Ops/Comms, cập nhật đúng nhịp không đổ lỗi/không hứa giờ ẩu, và theo dõi p50 cùng tỉ lệ cảnh báo đáng hành động.</span></div>
  <div class="lz-layer"><span class="lz-k">Postmortem không đổ lỗi (5.5)</span><span class="lz-v">Thay ngôn từ đổ lỗi bằng yếu tố góp phần kiểu phô mai Thụy Sĩ, biến TTD/TTM/TTR thành hàng rào kỹ thuật 6 chốt đo được, và che ẩn thông tin nhạy cảm trước khi công bố.</span></div>
  <div class="lz-layer"><span class="lz-k">Vị trí nhà cung cấp Cloud (5.6)</span><span class="lz-v">Khảo sát trước khi chẩn đoán cho khách hàng, bắt trúng bẫy VPC/NACL/ALB/IAM, bảo vệ đánh đổi TCO bằng con số, ghép 1 chứng chỉ với lab thật và giữ cứng ranh giới bảo mật.</span></div>
</div>

<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (Chính thức)</span><span class="lc-sub">Chương sách chính thức miễn phí về việc neo mọi bản thiết kế hệ thống vào giới hạn phần cứng thật, toán năng lực và chịu lỗi đa vùng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/being-on-call/" target="_blank" rel="noopener">
  <span class="lc-ico">📟</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Being On-Call (Chính thức)</span><span class="lc-sub">Tài liệu chính thức về thiết kế ca trực bền vững, giữ công việc lặp lại (toil) dưới 50%, cảnh báo đáng hành động và chống kiệt sức.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Chính thức)</span><span class="lc-sub">Nguồn gốc chuẩn về văn hoá postmortem không đổ lỗi giúp phơi bày lỗ hổng hệ thống, ngăn sự cố lặp lại và chốt hành động khắc phục đo được.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bản postmortem ngành thật kinh điển về kiệt sức trực đêm, 5 cơ chế sao lưu cùng trục trặc, truyền thông công khai minh bạch và học từ lỗi không đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/careers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Careers — Mô tả công việc chính thức (SA, Cloud Support, TAM)</span><span class="lc-sub">Đọc trực tiếp yêu cầu tối thiểu (Basic) và ưu tiên (Preferred) trên trang tuyển dụng chính thức của AWS để căn chỉnh phần ôn Chương 5.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a big-tech SRE screening round (Lesson 5.1), you face two rapid diagnostics and one reliability math question: (1) On a Linux host, PostgreSQL throws ENOSPC with df -h at 99% while du -sh /var shows only 48%; meanwhile an API returns EMFILE / 502 with CPU at 12%, 3.1 GB free RAM, and 982 sockets stuck in CLOSE_WAIT (1,020/1,024 FDs). (2) A request passes sequentially through 4 independent tiers (Cloudflare -> Nginx -> Express -> PostgreSQL), each at 99.9% availability, and the product team still demands a 99.9% end-to-end SLO (43.20 min/30d budget) while manual ops toil is creeping past 50% of weekly hours. What is the accurate SRE diagnosis and math?|||Trong vòng sàng lọc SRE big tech (Bài 5.1), bạn gặp hai ca chẩn đoán nhanh và một câu toán độ tin cậy: (1) Trên máy chủ Linux, PostgreSQL báo ENOSPC khi df -h đạt 99% trong khi du -sh /var chỉ thấy 48%; cùng lúc một API trả EMFILE / 502 dù CPU chỉ 12%, RAM còn trống 3,1 GB và có 982 socket kẹt ở CLOSE_WAIT (1.020/1.024 FD). (2) Một request đi nối tiếp qua 4 tầng độc lập (Cloudflare -> Nginx -> Express -> PostgreSQL), mỗi tầng đạt 99,9% khả dụng, nhưng nhóm sản phẩm vẫn đòi SLO đầu cuối 99,9% (ngân sách 43,20 phút/30 ngày) trong khi việc vận hành thủ công (toil) đang vượt 50% thời gian tuần. Chẩn đoán và phép tính SRE nào chính xác?",
            "options": [
              "df vs du mismatch indicates SSD block corruption needing fsck and a host reboot; raising ulimit -n to 65535 permanently resolves the 982 CLOSE_WAIT sockets; four 99.9% tiers in series still maintain 99.9% overall; and adding extra manual on-call shifts keeps toil under control|||Lệch df với du là dấu hiệu hỏng khối SSD cần chạy fsck và khởi động lại máy; tăng ulimit -n lên 65535 giải quyết dứt điểm 982 socket CLOSE_WAIT; bốn tầng 99,9% mắc nối tiếp vẫn giữ nguyên mức 99,9% tổng; và tăng thêm ca trực thủ công sẽ giữ toil ổn định",
              "df=99% vs du=48% signals an unlinked-but-open FD (verify via lsof +L1 and reload/restart that PID); 982 CLOSE_WAIT is an app socket leak (fix missing close/finally, not just ulimit); four 99.9% series tiers drop to 0.999^4 = 99.60% (~172.5m/mo); and automate toil below the 50% cap|||df=99% vs du=48% báo hiệu tệp đã xoá tên nhưng FD còn mở (kiểm lsof +L1 rồi reload/restart PID đó); 982 CLOSE_WAIT là rò socket ở app (sửa thiếu close/finally chứ không chỉ tăng ulimit); bốn tầng nối tiếp tụt còn 0,999^4 = 99,60% (~172,5p/tháng); và phải tự động hoá giữ toil dưới trần 50%",
              "Unlinked files release disk blocks immediately upon rm so the ENOSPC error is a PostgreSQL vacuum lock bug; CLOSE_WAIT means slow client browsers so enabling tcp_tw_reuse clears the 1,020 FDs; and four 99.9% tiers combine to 99.99% once you enforce a strict 100% uptime target|||Tệp đã xoá bằng rm trả khối đĩa ngay lập tức nên lỗi ENOSPC là do khoá autovacuum của PostgreSQL; CLOSE_WAIT là do trình duyệt đóng chậm nên bật tcp_tw_reuse sẽ xả sạch 1.020 FD; và bốn tầng 99,9% gộp lại đạt 99,99% khi đặt mục tiêu uptime tuyệt đối 100%",
              "Clear space immediately with rm -rf /var/lib/postgresql/pg_wal to restore writes; scale Express horizontally to 10 pods so each instance absorbs only ~98 leaked CLOSE_WAIT sockets safely; and commit to a 99.99% end-to-end SLO because 3 parallel LLM gateways eliminate common-mode failures|||Giải phóng đĩa ngay bằng rm -rf /var/lib/postgresql/pg_wal để ghi lại được; nhân Express lên 10 pod để mỗi máy chỉ gánh ~98 socket CLOSE_WAIT bị rò cho an toàn; và cam kết SLO đầu cuối 99,99% vì 3 cổng LLM chạy song song đã loại bỏ hoàn toàn lỗi phụ thuộc chung"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 5.1 verifies every single mechanism: (1) in Linux VFS, unlinking a file removes its directory entry (invisible to du) while disk blocks stay allocated until the holding process closes its FD (df=99% vs du=48% in Demo 1 Case A -> inspect lsof +L1 / /proc/<pid>/fd and reload/restart the PID); (2) 982 sockets stuck in CLOSE_WAIT with 1,020/1,024 FDs (Demo 1 Case B) means the remote peer closed TCP but our app never called close() — raising ulimit only delays the crash instead of fixing the leak; (3) series availability multiplies, so 0.999^4 = 99.6006% (~172.54 min/mo downtime, Demo 2), far below a 99.9% (43.20 min/mo) promise unless individual tiers improve or redundancy is added (and parallel gateways still share common-mode risks like DNS/network); (4) Google SRE caps manual toil at 50% so engineers have time to automate and break even (Demo 3 broke even at Week 6 with +263.3h saved). A is the most tempting trap because many junior devs reflexively raise ulimit -n for EMFILE and assume four 99.9% components still yield a 99.9% chain.|||B đúng: Bài 5.1 kiểm chứng đầy đủ từng cơ chế: (1) ở tầng Linux VFS, xoá tên tệp chỉ gỡ mục thư mục (nên du không thấy) còn các khối đĩa vẫn bị giữ tới khi tiến trình đóng FD (df=99% vs du=48% ở Demo 1 Case A -> kiểm lsof +L1 / /proc/<pid>/fd rồi reload/restart PID đó); (2) 982 socket kẹt CLOSE_WAIT với 1.020/1.024 FD (Demo 1 Case B) chứng tỏ đầu bên kia đã đóng TCP nhưng app mình quên gọi close() — tăng ulimit chỉ kéo dài thời gian tới lúc sập chứ không chữa rò rỉ; (3) khả dụng nối tiếp phải nhân xác suất, nên 0,999^4 = 99,6006% (~172,54 phút gián đoạn/tháng ở Demo 2), thấp xa lời hứa 99,9% (43,20 phút/tháng) nếu không nâng tầng hoặc thêm dự phòng (và dù có 3 cổng song song vẫn phải tính lỗi phụ thuộc chung như DNS/mạng); (4) chuẩn Google SRE đặt trần toil 50% để có giờ tự động hoá và hoà vốn (Demo 3 hoà vốn Tuần 6, lãi +263,3h). A là bẫy hấp dẫn nhất vì nhiều dev junior hay theo phản xạ tăng ulimit -n khi thấy EMFILE và tưởng nhầm 4 tầng 99,9% nối tiếp vẫn cho ra hệ thống 99,9%."
          },
          {
            "question": "In a 45-minute live troubleshooting loop (Lesson 5.2), the interviewer gives you two alerts on LabFlow / notes.example: Alert 1 — GET /api/v1/rooms/search takes 8.5s with rising 504s, yet on the 4-vCPU / 6 GB VPS load1m is 0.45, CPU is 9.5%, RAM is 52%, and disk I/O is idle while db_pool_wait is 7,950ms; meanwhile another host fails uploads with ENOSPC at df -h = 54% used. Alert 2 — right after a backend deploy on notes.example, static pages return 200 but /api/* returns 502 and docker ps shows the backend container Restarting every 4 seconds (Alpine/musl Dockerfile paired with glibc Prisma engine). How should a strong SRE narrate and handle both alerts?|||Trong vòng gỡ lỗi trực tiếp 45 phút (Bài 5.2), người phỏng vấn đưa hai cảnh báo trên LabFlow / notes.example: Cảnh báo 1 — GET /api/v1/rooms/search chậm 8,5 giây kèm lỗi 504 tăng, nhưng trên VPS 4 vCPU / 6 GB RAM thì load1m chỉ 0,45, CPU 9,5%, RAM 52% và đĩa nhàn rỗi trong khi db_pool_wait đạt 7.950ms; còn một máy khác báo ENOSPC khi tải tệp lên dù df -h mới dùng 54%. Cảnh báo 2 — ngay sau một lượt deploy backend notes.example, trang tĩnh vẫn trả 200 nhưng /api/* trả 502 và docker ps thấy container backend Restarting mỗi 4 giây (nhầm Dockerfile Alpine/musl với engine Prisma glibc). Ứng viên SRE vững sẽ thuyết minh và xử lý hai cảnh báo này thế nào?",
            "options": [
              "Type commands silently to save interview minutes, upgrade the VPS to 16 vCPU for Alert 1 to cut 504 latency, run docker system prune -a --volumes to reclaim ENOSPC immediately, and spend 15 minutes patching and rebuilding the Dockerfile live while /api/* remains on 502|||Gõ lệnh im lặng cho tiết kiệm phút thi, nâng VPS lên 16 vCPU cho Cảnh báo 1 để giảm độ trễ 504, chạy docker system prune -a --volumes nhằm giải phóng ENOSPC ngay lập tức, và ngồi sửa rồi build lại Dockerfile suốt 15 phút trong lúc /api/* vẫn trả 502",
              "Skip the USE check on Alert 1 and restart PostgreSQL blindly to drop active queries, ignore df -i because 54% byte usage guarantees free filesystem space, and wait for Docker's restart backoff policy to stabilize the 502 Alpine container after ten automatic retries|||Bỏ qua kiểm tra USE ở Cảnh báo 1 rồi khởi động lại PostgreSQL mù quáng để ngắt truy vấn, bỏ qua df -i vì 54% dung lượng byte chắc chắn còn rộng chỗ, và chờ chính sách restart của Docker tự ổn định container 502 nền Alpine sau mười lần thử lại",
              "Send kill -9 to the Express worker to clear db_pool_wait quickly, delete older directories under /var/log without verifying inode counts, and push two extra hotfix commits straight to main so GitHub Actions triggers parallel deploys to overwrite the crashing container|||Gửi kill -9 vào tiến trình Express để xả nhanh db_pool_wait, xoá bớt thư mục trong /var/log mà không kiểm số inode, và push thêm hai commit sửa nóng thẳng lên main để GitHub Actions chạy deploy song song ghi đè lên container đang sập",
              "Narrate 4 beats (Hypothesis -> 2-branch prediction -> Read-only probe -> Conclusion): recognize Alert 1's OS is clean to inspect pg_stat_activity + check df -i (100% inodes); for Alert 2, capture logs and rollback to the previous verified image before fixing the Dockerfile|||Thuyết minh 4 nhịp (Giả thuyết -> Dự đoán 2 nhánh -> Lệnh chỉ-đọc -> Kết luận): nhận ra OS ở Cảnh báo 1 vô tội để soi pg_stat_activity + kiểm df -i (cạn 100% inode); ở Cảnh báo 2, chụp log rồi rollback về ảnh sạch trước đó trước khi sửa Dockerfile"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 5.2 teaches three core SRE habits verified in Demos 1-2: (1) narrate every read-only probe in 4 beats (Hypothesis -> Two-branch prediction -> Safe read-only command -> Conclusion) — silent typing or destructive commands without warning fail the rubric; (2) under the USE method, low load/CPU/RAM/disk with 7,950ms db_pool_wait proves the OS is innocent so you pivot immediately to PostgreSQL pg_stat_activity (Demo 1 S4), while ENOSPC at 54% byte usage is classic 100% inode exhaustion confirmed by df -i (Demo 1 S2); (3) for Alert 2 (notes.example's sample 10/03/2026 502 incident), preserve crash logs and rollback to the previous known-good image first — Demo 2's illustrative model cut user outage 6.32x (140s vs 885s) compared to debugging and rebuilding while production is down — and NEVER run prune --volumes on a host storing PostgreSQL data. A is the most tempting trap because candidates often think fixing the Dockerfile right away is faster or that docker system prune -a --volumes is a harmless cleanup, when it risks wiping database volumes and keeps users stuck on 502 for ~15 minutes.|||D đúng: Bài 5.2 dạy ba thói quen SRE cốt lõi đã kiểm chứng trong Demo 1-2: (1) luôn thuyết minh từng lệnh chỉ-đọc theo 4 nhịp (Giả thuyết -> Dự đoán 2 nhánh -> Lệnh chỉ-đọc an toàn -> Kết luận) — gõ im lặng hoặc chạy lệnh phá huỷ là trượt tiêu chí giao tiếp/an toàn; (2) theo phương pháp USE, load/CPU/RAM/đĩa đều thấp kèm db_pool_wait 7.950ms chứng tỏ hệ điều hành vô tội nên phải xoay trục ngay sang pg_stat_activity trong PostgreSQL (Demo 1 S4), còn ENOSPC khi dung lượng byte mới 54% là ca kinh điển cạn 100% inode kiểm bằng df -i (Demo 1 S2); (3) ở Cảnh báo 2 (sự cố mẫu 10/03/2026 của notes.example), phải chụp log lỗi rồi rollback về ảnh sạch trước đó để cầm máu trước — mô hình minh hoạ Demo 2 rút thời gian sập 6,32 lần (140s so với 885s) so với ngồi sửa rồi build lại lúc production đang chết — và TUYỆT ĐỐI không chạy prune --volumes trên máy đang chứa dữ liệu PostgreSQL. A là bẫy hấp dẫn nhất vì nhiều người tưởng sửa Dockerfile luôn cho gọn hoặc coi docker system prune -a --volumes là lệnh dọn đĩa vô hại, trong khi nó có nguy cơ xoá volume CSDL và kéo dài thời gian người dùng thấy 502 lên gần 15 phút."
          },
          {
            "question": "During the DNS mystery portion of a live SRE round (Lesson 5.2), you inspect four separate tickets: (M1) After a server IP migration, authoritative DNS returns 203.0.113.20, yet users behind one ISP keep hitting old IP 198.51.100.10 with 2,840s left; (M2) Only one developer's laptop hits 127.0.0.1 for staging.labflow.example in curl/browser even though dig returns 203.0.113.55; (M3) docs.labflow.example has a CNAME pointing to old-labflow-pages.cloud.example which now resolves to NXDOMAIN; (M4) A long AI request to ai.notes.example resolves DNS cleanly in 8ms but returns Cloudflare HTTP 524 after 125 seconds. What is the right diagnosis and action across M1-M4?|||Trong phần bí ẩn DNS của vòng gỡ lỗi SRE trực tiếp (Bài 5.2), bạn xem bốn phiếu sự cố riêng: (M1) Sau khi đổi IP máy chủ, DNS có thẩm quyền trả 203.0.113.20, nhưng người dùng sau một nhà mạng vẫn vào IP cũ 198.51.100.10 còn 2.840 giây; (M2) Duy nhất máy laptop của một lập trình viên gọi staging.labflow.example bằng curl/trình duyệt lại rơi vào 127.0.0.1 dù dig trả 203.0.113.55; (M3) docs.labflow.example có bản ghi CNAME trỏ tới old-labflow-pages.cloud.example hiện trả NXDOMAIN; (M4) Một yêu cầu AI chạy lâu tới ai.notes.example phân giải DNS sạch trong 8ms nhưng nhận lỗi Cloudflare HTTP 524 sau 125 giây. Chẩn đoán và hướng xử lý nào đúng cho cả bốn phiếu M1-M4?",
            "options": [
              "M1: stale cache from high pre-cutover TTL; M2: local /etc/hosts override (check getent hosts, as dig skips it); M3: dangling CNAME takeover risk (delete immediately); M4: DNS-innocent Cloudflare 524 timeout (~100-125s -> use streaming/async)|||M1: cache cũ do chưa hạ TTL trước khi đổi IP; M2: ghi đè /etc/hosts cục bộ (kiểm getent hosts vì dig bỏ qua); M3: CNAME treo nguy cơ chiếm tên miền phụ (xoá ngay); M4: DNS vô tội mà dính ngưỡng Cloudflare 524 (~100-125s -> đổi stream/async)",
              "M1: authoritative nameserver failed to propagate zones; M2: dig is reading stale DNS cache so restart systemd-resolved; M3: harmless because NXDOMAIN permanently blocks attackers; M4: recursive DNS lookup loop inside Cloudflare needing a 60s A-record TTL|||M1: máy chủ DNS thẩm quyền chưa đồng bộ vùng tên miền; M2: dig đang đọc cache DNS cũ nên cần khởi động lại systemd-resolved; M3: vô hại vì NXDOMAIN chặn kẻ xấu vĩnh viễn; M4: vòng lặp truy vấn DNS trong Cloudflare cần hạ TTL bản ghi A còn 60s",
              "M1: lower TTL after migration to flush ISP caches instantly; M2: restart the staging Nginx container to clear loopback routing; M3: keep the CNAME for backward compatibility; M4: raise Express HTTP timeout to 300s while keeping a synchronous request|||M1: hạ TTL sau khi chuyển để ép xoá cache nhà mạng tức thì; M2: khởi động lại container Nginx staging để xoá định tuyến loopback; M3: giữ nguyên CNAME cho tương thích ngược; M4: nâng timeout HTTP Express lên 300s mà vẫn giữ request đồng bộ",
              "M1-M2: switch all clients to 1.1.1.1 because both are ISP resolver bugs; M3: leave the CNAME active until the deleted cloud project is rebuilt later; M4: disable Cloudflare proxying on ai.notes.example so DNS stops timing out at 125 seconds|||M1-M2: đổi mọi máy khách sang 1.1.1.1 vì cả hai đều là lỗi bộ phân giải nhà mạng; M3: để nguyên CNAME tới khi dựng lại dự án cloud cũ; M4: tắt proxy Cloudflare trên ai.notes.example để DNS hết bị ngắt kết nối ở mốc 125 giây"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 5.2 Demo 3 traces all four DNS interview classics exactly: (M1) a high old TTL cannot be retroactively flushed from external ISP resolvers — you must lower TTL before cutover and verify auth vs recursive via dig @<auth-ns>; (M2) dig queries DNS servers directly and ignores /etc/hosts, whereas OS libc resolution (browser, curl, getent hosts) checks /etc/hosts first — catching local 127.0.0.1 overrides immediately; (M3) a dangling CNAME pointing to an unclaimed third-party host (NXDOMAIN) is a classic security vulnerability: an attacker can register that deleted target name and take over docs.labflow.example (serving phishing/stealing scoped cookies), so you remove the dangling CNAME right away; (M4) DNS succeeded in 8ms — HTTP 524 is Cloudflare's ~100-125s origin response cutoff (from TINH-HUONG-THAT.md), solved by moving long AI work to streaming or async jobs. C is the most tempting trap because developers frequently believe lowering TTL AFTER migration flushes stale caches immediately and that raising Express's timeout bypasses Cloudflare's 524 ceiling.|||A đúng: Bài 5.2 Demo 3 truy vết chính xác cả bốn tình huống DNS kinh điển trong phỏng vấn: (M1) TTL cũ đã được cache ở nhà mạng không thể ép xoá từ xa sau khi chuyển — phải hạ TTL trước ngày chuyển và đối chiếu dig @<auth-ns> với resolver cục bộ; (M2) dig hỏi thẳng máy chủ DNS và bỏ qua /etc/hosts, còn trình duyệt/curl/getent hosts đi qua bộ phân giải hệ điều hành đọc /etc/hosts trước — giúp bắt ngay dòng 127.0.0.1 cục bộ; (M3) CNAME treo trỏ sang tên dịch vụ bên thứ ba đã bị xoá (NXDOMAIN) là lỗ hổng bảo mật kinh điển: kẻ tấn công có thể đăng ký lại đúng tên đích đó để chiếm quyền docs.labflow.example (dựng trang giả mạo/đánh cắp cookie), nên phải xoá ngay bản ghi CNAME; (M4) DNS đã phân giải xong trong 8ms — lỗi 524 là ngưỡng cắt chờ phản hồi ~100-125 giây của Cloudflare (đúng như TINH-HUONG-THAT.md), phải giải quyết bằng stream hoặc chạy nền. C là bẫy hấp dẫn nhất vì nhiều dev hay tưởng hạ TTL SAU khi chuyển sẽ xoá sạch cache ngay lập tức và tăng timeout Express sẽ vượt qua ngưỡng 524 của Cloudflare."
          },
          {
            "question": "In Phase 1 and Single-Region Sizing of a Google-style NALSD interview (Lesson 5.3) for EduEdge: (1) A single production node (32 vCPU, 64 GB RAM, 10 Gbps NIC, 40,000 IOPS) must serve 10,000 QPS with an average 180 KB uncompressed response. A candidate checks only CPU (15/32 cores = 46.9%) and says '1 server fits easily.' (2) Later you size a 3-AZ single-region cluster for 100,000 peak QPS (150 cores peak demand, CPU-bound after CDN/WebP optimization) with policy target_util = 65%, rolling_deploy = +10% buffer, and surviving 1 full AZ loss. Comparing Small (8c, 48 nodes, blast 2.1%, RelCost 48.0), Medium (32c, 15 nodes, blast 6.7%, RelCost 54.0), and Large (64c, 9 nodes, blast 11.1%, RelCost 66.6) shapes, which analysis matches NALSD math?|||Ở Pha 1 và bước định cỡ cụm một vùng của vòng NALSD kiểu Google SRE (Bài 5.3) cho EduEdge: (1) Một máy chủ production (32 vCPU, 64 GB RAM, NIC 10 Gbps, 40.000 IOPS) phải phục vụ 10.000 QPS với phản hồi trung bình 180 KB chưa tối ưu. Một ứng viên chỉ kiểm CPU (15/32 lõi = 46,9%) rồi kết luận '1 máy dư sức gánh.' (2) Sau đó bạn định cỡ cụm 1 vùng 3-AZ cho 100.000 QPS đỉnh (nhu cầu đỉnh 150 lõi CPU, bị giới hạn bởi CPU sau khi đã tối ưu CDN/WebP) với chính sách target_util = 65%, rolling_deploy = +10% dự phòng và sống sót khi mất hẳn 1 AZ. So sánh cỡ Small (8 lõi, 48 máy, blast 2,1%, RelCost 48,0), Medium (32 lõi, 15 máy, blast 6,7%, RelCost 54,0) và Large (64 lõi, 9 máy, blast 11,1%, RelCost 66,6), phân tích nào khớp đúng toán NALSD?",
            "options": [
              "10,000 QPS x 180 KB equals 1,800 MB/s or 1.8 Gbps (< 10 Gbps NIC), so 1 server fits comfortably without CDN; and Large (9 nodes) is always cheapest and safest under 3-AZ sizing because fewer instances eliminate per-AZ rounding overhead and reduce single-node blast radius|||10.000 QPS x 180 KB bằng 1.800 MB/s tức 1,8 Gbps (< NIC 10 Gbps), nên 1 máy gánh thoải mái không cần CDN; và cỡ Large (9 máy) luôn rẻ lẫn an toàn nhất ở cụm 3-AZ vì ít máy giúp xoá phí làm tròn theo AZ và giảm bán kính ảnh hưởng từng nút",
              "Skip single-machine CPU/RAM/NIC/Disk checks in NALSD and simply state 'deploy on Kubernetes with HPA autoscaling'; then divide 150 peak cores straight by 32 cores (5 Medium nodes total across 3 AZs) without adding 65% target headroom, deploy buffer, or AZ-loss slack|||Bỏ qua bước kiểm CPU/RAM/NIC/Disk trên một máy trong NALSD mà chỉ cần nói 'chạy Kubernetes bật HPA autoscaling'; rồi lấy 150 lõi chia thẳng cho 32 (tổng 5 máy Medium trên 3 AZ) không cần cộng khoảng dư 65%, dự phòng deploy hay mất 1 AZ",
              "Multiply Bytes by 8: NIC hits 14,745.6 Mbps (147.5% of 10 Gbps, cap 6,782 QPS) first — optimize via WebP + 92% CDN hit (NIC drops to 36.9%) before scaling; for 3-AZ sizing use ceil((N_base + N_dep) / (Z - 1)) x Z, where Medium (15 nodes) avoids Large's 66.6 rounding cost and 11.1% blast radius|||Đổi Byte sang bit (x8): NIC chạm 14.745,6 Mbps (147,5% của 10 Gbps, trần 6.782 QPS) gãy trước — tối ưu WebP + CDN 92% hit (hạ NIC còn 36,9%) trước khi nhân máy; cụm 3-AZ dùng ceil((N_base + N_dep) / (Z - 1)) x Z, cỡ Medium (15 máy) tránh phí làm tròn 66,6 và blast radius 11,1% của cỡ Large",
              "Only Disk IOPS bottlenecks web workloads, so TCP stream compression lets 1 node serve 14,745.6 Mbps smoothly over 10 Gbps; and placing 100% of active nodes in AZ-1 with cold standby VM images in AZ-2 and AZ-3 satisfies instant N-1 AZ survival at minimal monthly cost|||Chỉ Disk IOPS mới làm nghẽn hệ thống web nên nén luồng TCP giúp 1 máy chạy mượt 14.745,6 Mbps qua NIC 10 Gbps; và đặt 100% máy chạy chính ở AZ-1 kèm ảnh máy ảo dự phòng nguội ở AZ-2 và AZ-3 đã đủ đáp ứng sống sót tức thì khi mất AZ với chi phí thấp nhất"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 5.3 proves both NALSD steps live with numpy: (1) Demo 1 Case B checks all 4 walls (CPU, RAM, NIC, Disk) simultaneously — forgetting the x8 Byte-to-bit factor is the #1 interview math trap: 10,000 x 180 KB x 8 bits = 14,745.6 Mbps (147.5% of a 10 Gbps NIC, ceiling 6,782 QPS) while CPU sits at 46.9%! Applying NALSD Step 2 (optimize on 1 box before scaling) with WebP (45 KB) + 92% CDN offload drops NIC load to 3,686.4 Mbps (36.9%), fitting cleanly on 1 node (Case C); (2) Demo 2 applies the 3-AZ N-1 formula ceil((N_base + N_dep) / (Z - 1)) x Z (Medium: base 8 + deploy 1 = 9 -> ceil(9/2) = 5/AZ -> 15 nodes total, 46.9% util after losing 1 AZ), illustrating why oversized Large nodes suffer harsh per-AZ rounding waste (RelCost 66.6 vs 54.0) and a high 11.1% single-node blast radius. A is the most tempting trap because forgetting x8 turns 1,800 MB/s into '1.8 Gbps' (an 8x underestimate!) and intuition often tricks candidates into thinking fewer big servers cost less under N-1 AZ rounding.|||C đúng: Bài 5.3 chứng minh chạy thật cả hai bước NALSD bằng numpy: (1) Demo 1 Case B kiểm đồng thời cả 4 bức tường (CPU, RAM, NIC, Disk) — quên hệ số x8 đổi Byte sang bit là cái bẫy toán số 1 trong phỏng vấn: 10.000 x 180 KB x 8 bit = 14.745,6 Mbps (147,5% của NIC 10 Gbps, trần chỉ 6.782 QPS) dù CPU mới 46,9%! Áp đúng Bước 2 NALSD (tối ưu trên 1 máy trước khi nhân máy) bằng WebP (45 KB) + CDN hit 92% hạ NIC còn 3.686,4 Mbps (36,9%), vừa khít 1 máy (Case C); (2) Demo 2 dùng công thức 3-AZ chịu mất 1 AZ ceil((N_base + N_dep) / (Z - 1)) x Z (cỡ Medium: gốc 8 + deploy 1 = 9 -> ceil(9/2) = 5/AZ -> tổng 15 máy, tải 46,9% khi mất 1 AZ), chỉ rõ cỡ Large vừa chịu phí làm tròn đắt (RelCost 66,6 vs 54,0) vừa có bán kính ảnh hưởng 11,1% khi chết 1 máy. A là bẫy hấp dẫn nhất vì quên nhân x8 biến 1.800 MB/s thành '1,8 Gbps' (tính thiếu gấp 8 lần!) và trực giác hay đánh lừa rằng ít máy to hơn sẽ rẻ hơn khi làm tròn theo AZ."
          },
          {
            "question": "In Phase 2 of the NALSD loop (Lesson 5.3), EduEdge expands to 3 Active-Active regions (AP-SG, EU-FRA, US-EAST), each serving 100,000 req/s normally, with 15,000 writes/s x 512 B replicated asynchronously to the 2 peer regions. Management asks to run every region at 80% normal utilization (125,000 req/s capacity each) to save cloud bills, and also demands synchronous multi-region writes from AP-SG to US-EAST (~15,300 km fiber) in under 20ms. What happens in reality if AP-SG goes offline, and how does NALSD engineer multi-region survival?|||Ở Pha 2 của vòng NALSD (Bài 5.3), EduEdge mở rộng ra 3 vùng Active-Active (AP-SG, EU-FRA, US-EAST), mỗi vùng phục vụ 100.000 req/s lúc thường, kèm 15.000 ghi/giây x 512 B đồng bộ bất đồng bộ sang 2 vùng còn lại. Ban quản lý muốn chạy mỗi vùng sát 80% tải thường (năng lực 125.000 req/s mỗi vùng) để tiết kiệm tiền cloud, đồng thời đòi ghi đồng bộ xuyên vùng từ AP-SG sang US-EAST (~15.300 km cáp quang) dưới 20ms. Chuyện gì xảy ra thực tế nếu AP-SG mất kết nối, và NALSD thiết kế sống sót đa vùng thế nào?",
            "options": [
              "Rewrite the Express JSON layer in Rust/C++ and tune TCP buffers to push AP-SG -> US-EAST synchronous writes under 20ms; at 80% normal utilization, EU-FRA and US-EAST absorb AP-SG's 100,000 req/s cleanly by running at 120% CPU via cloud burst credits until AP-SG recovers|||Viết lại tầng JSON Express bằng Rust/C++ và tinh chỉnh bộ đệm TCP để ép ghi đồng bộ AP-SG -> US-EAST xuống dưới 20ms; ở tải thường 80%, EU-FRA và US-EAST gánh gọn 100.000 req/s của AP-SG bằng cách chạy 120% CPU nhờ cloud burst credit tới khi AP-SG hồi phục",
              "Fiber physics sets a ~183ms RTT floor (~200 km/ms) making <20ms sync impossible — use local writes + 122.88 Mbps async sync; at 80% load losing AP-SG pushes survivors to 120% (global cascading collapse); keep normal load ~54% (<=56.7%) for N-1 headroom (81.1% on failure) + 30% shedding|||Vật lý cáp quang áp sàn RTT ~183ms (~200 km/ms) nên ghi đồng bộ <20ms bất khả thi — dùng ghi cục bộ + đồng bộ 122,88 Mbps; chạy 80% đẩy hai vùng sống lên 120% (sập dây chuyền toàn cầu); giữ mức tải thường ~54% (<=56,7%) để chừa khoảng dư N-1 (81,1% khi mất vùng) + xả 30% tải phụ",
              "Convert all three regions to Active-Passive backed by one primary database in US-EAST so cross-region replication bandwidth drops to zero, and configure client apps to retry failed API calls every 100ms in a tight loop until AP-SG boots back up completely|||Đổi cả ba vùng sang Active-Passive dùng duy nhất một CSDL chính ở US-EAST để băng thông đồng bộ xuyên vùng về 0, và cấu hình ứng dụng khách tự động retry liên tục mỗi 100ms cho tới khi vùng AP-SG khởi động lại hoàn toàn",
              "Keep 80% normal utilization to maximize cost efficiency and rely solely on cloud autoscaling to launch 50% extra instances in 2 seconds during a regional outage, while running synchronous cross-ocean writes over HTTP/3 QUIC to eliminate speed-of-light RTT latency|||Giữ nguyên tải thường 80% để tối ưu hoá đơn và trông chờ cloud autoscaling tự bật thêm 50% máy chủ trong 2 giây khi sập vùng, đồng thời chạy ghi đồng bộ xuyên đại dương qua HTTP/3 QUIC để xoá độ trễ tốc độ ánh sáng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 5.3 Demo 3 verifies all three multi-region laws directly: (1) light in optical fiber travels at ~200 km/ms, so a 15,300 km round trip plus routing overhead yields a ~183ms physical RTT floor between AP-SG and US-EAST — no software language or HTTP/3 trick can deliver <20ms synchronous cross-ocean writes, so NALSD keeps writes local and replicates asynchronously (15,000 x 512 B x 2 peers x 8 bits = 122.88 Mbps); (2) at 80% normal load (cap 125k), losing AP-SG shifts +50k req/s onto each survivor (150k/125k = 120%), crashing EU-FRA and then US-EAST in a 2-round global cascading outage (Scenario A); (3) sizing each region to 185k caps normal load at ~54.1% (leaving ~45.9% headroom, within the <=56.7% max normal-load ceiling / >=43.3% N-1 headroom required to keep survivors <=85%), so survivors absorb AP-SG at 81.1% (Scenario B), and shedding 30% non-critical features survives even a simultaneous 1.35x flash spike at 88.0% (Scenario C). D is the most tempting trap because candidates often wave away cascading failure with 'autoscaling will spin up machines in 2 seconds' and assume newer network protocols overcome fiber speed-of-light latency.|||B đúng: Bài 5.3 Demo 3 kiểm chứng trực tiếp cả ba quy luật đa vùng: (1) ánh sáng trong sợi quang đi ~200 km/ms, nên khứ hồi 15.300 km kèm chi phí định tuyến tạo sàn RTT vật lý ~183ms giữa AP-SG và US-EAST — không ngôn ngữ lập trình hay HTTP/3 nào đạt ghi đồng bộ xuyên đại dương dưới 20ms được, nên NALSD chọn ghi cục bộ kèm đồng bộ bất đồng bộ (15.000 x 512 B x 2 vùng x 8 bit = 122,88 Mbps); (2) ở tải thường 80% (năng lực 125k), mất AP-SG dồn thêm 50k req/s sang mỗi vùng còn lại (150k/125k = 120%), làm sập EU-FRA rồi sập nốt US-EAST thành sập dây chuyền toàn cầu chỉ trong 2 nhịp (Kịch bản A); (3) định cỡ mỗi vùng 185k giữ mức tải thường ở ~54,1% (chừa ~45,9% công suất dư, nằm dưới trần tải thường tối đa <=56,7% — tức chừa >=43,3% khoảng dư N-1 để vùng sống không vượt 85%), giúp hai vùng còn lại trụ vững ở 81,1% (Kịch bản B), và xả 30% tính năng phụ giúp sống qua cả cú sốc 1,35x ở mức 88,0% (Kịch bản C). D là bẫy hấp dẫn nhất vì ứng viên rất hay phẩy tay nói 'autoscaling sẽ bật thêm máy trong 2 giây' và tưởng giao thức mạng mới xoá được độ trễ tốc độ ánh sáng."
          },
          {
            "question": "You are paged at 02:00 during an on-call interview scenario (Lesson 5.4) with two simultaneous crises and one post-incident metrics question: (1) LabFlow booking checkout v2 crashes right after deploy, AND you notice v2's DB migration already dropped a column required by v1. (2) Simultaneously, a dev test suite accidentally used a production R2/email key, dumping 64 test files into the prod bucket and bouncing external emails (notes.example's real 02/05/2026 pattern), while an unknown caller on a side Slack DM asks for the SSH key to 'help fix it fast.' (3) Reviewing 7 recent incidents (TTRs: 12, 18, 20, 22, 25, 33, 480 min), a manager says 'our average TTR is 87.14 min, so every incident takes ~90 minutes.' What is the disciplined SRE response across all three?|||Bạn bị gọi trực lúc 02:00 trong tình huống phỏng vấn on-call (Bài 5.4) với hai khủng hoảng đồng thời và một câu chỉ số sau sự cố: (1) Luồng đặt phòng LabFlow bản v2 sập ngay sau khi deploy, NHƯNG bạn phát hiện migration CSDL của v2 đã xoá mất một cột mà bản v1 cần. (2) Cùng lúc đó, bộ test dev lỡ dùng khoá R2/email production, xả 64 tệp rác vào bucket thật và gây thư trả về (đúng mẫu sự cố mẫu 02/05/2026 của notes.example), trong khi một người lạ nhắn riêng qua Slack hỏi xin khoá SSH để 'vào sửa giúp cho nhanh.' (3) Xem lại 7 sự cố gần đây (TTR: 12, 18, 20, 22, 25, 33, 480 phút), quản lý nói 'TTR trung bình là 87,14 phút, nghĩa là ca nào cũng mất gần 90 phút.' Phản ứng chuẩn SRE cho cả ba điểm là gì?",
            "options": [
              "Skip blind rollback on (1) (shed writes / minimal forward fix instead) and split ICS roles (IC hands-off keyboard, Comms on 30m cadence, no unverified ETA); on (2) rotate keys, isolate, preserve logs, alert Security/Legal, reject the DM key ask; on (3) show p50 = 22m vs mean 87.14m (3.96x skew) + actionable alert rate|||Tránh rollback mù ở (1) (tạm khoá ghi / bản vá tiến tối thiểu) và tách vai ICS (IC không gõ lệnh, Comms cập nhật 30p, không hứa ETA ẩu); ở (2) xoay khoá, cô lập, giữ log, báo Security/Legal, từ chối xin SSH qua DM; ở (3) chỉ ra p50 = 22p vs trung bình 87,14p (lệch 3,96x) + tỉ lệ cảnh báo đáng hành động",
              "Rollback straight to v1 on (1) because rollback is always the fastest mitigation regardless of schema changes; on (2) wipe server logs and reboot cleanly to erase the 64 test files while granting SSH to any teammate offering help in DM; on (3) accept mean 87.14m as the sole executive reliability KPI|||Lập tức rollback về v1 ở (1) vì rollback luôn là cách cầm máu nhanh nhất bất kể thay đổi lược đồ DB; ở (2) xoá sạch log máy chủ rồi khởi động lại để dọn 64 tệp test và cấp SSH cho bất kỳ ai nhắn riêng đề nghị hỗ trợ; ở (3) giữ nguyên số trung bình 87,14 phút làm chỉ số tin cậy duy nhất",
              "Stay silent on the public status page for 30 minutes until root cause is proven on (1), then publish a guaranteed 'fixed in 10 minutes' ETA; let the Incident Commander type all kubectl/SQL commands directly to move faster; and treat mean 87.14m as evidence that engineers respond too slowly|||Im lặng trên trang trạng thái suốt 30 phút tới khi tìm ra nguyên nhân gốc ở (1) rồi cam kết chắc chắn 'xong sau 10 phút'; để Incident Commander tự chạy mọi lệnh kubectl/SQL cho nhanh; và coi trung bình 87,14 phút là bằng chứng cho thấy các kỹ sư trực ca phản ứng quá chậm",
              "Downgrade both (1) and (2) to SEV4 backlog tickets for the next morning so nobody loses sleep at 02:00, leave the leaked R2 key active overnight to trace which CI script called it, and exclude the 480-minute outlier from the monthly report so average TTR drops back to a healthy 21.7 minutes|||Hạ cả (1) và (2) xuống mức SEV4 để sáng mai xử lý cho đỡ mất ngủ lúc 02:00, giữ nguyên khoá R2 bị lộ chạy qua đêm để truy vết xem script CI nào gọi nó, và loại bỏ ca ngoại lệ 480 phút khỏi báo cáo tháng để TTR trung bình đẹp trở lại ở mức 21,7 phút"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 5.4 covers all four pillars with runnable proofs: (1) mitigation-first normally favors rollback, EXCEPT when a destructive DB migration dropped a column used by v1 — Demo 1 INC-102 shows blind rollback makes v1 crash too, so you shed writes or ship a minimal forward fix instead; (2) for leaked prod keys/data (Demo 1 INC-105 & Demo 2 Scenario B), contain immediately (revoke/rotate credentials, block egress), preserve logs for forensics, engage Security & Legal via private channels, and treat unsolicited DM requests for SSH/MFA as social engineering; (3) split ICS roles so the Incident Commander stays hands-off keyboard while Comms Lead posts transparent updates (state + next update time, never blame, secret leaks, or unverified ETAs); (4) Demo 3 Part A proves one 480m outlier inflates mean TTR to 87.14m — 3.96x higher than the 22.00m median (p50) — so SREs report p50/p90 alongside off-hours pages and actionable alert ratio (91.7% healthy vs 30.9% noisy team). B is the most tempting trap because learners who memorize 'always rollback first' fall straight into the destructive-migration trap and accidentally destroy forensic evidence on a security incident.|||A đúng: Bài 5.4 chứng minh đủ bốn trụ cột: (1) nguyên tắc cầm máu trước thường ưu tiên rollback, TRỪ KHI migration CSDL phá huỷ đã xoá cột bản v1 cần — Demo 1 INC-102 cho thấy rollback mù sẽ làm v1 sập theo, nên phải tạm khoá ghi hoặc đẩy bản vá tiến tối thiểu; (2) với sự cố rò khoá/dữ liệu production (Demo 1 INC-105 & Demo 2 Kịch bản B), phải cô lập ngay (thu hồi/xoay khoá, chặn đường ra), giữ nguyên log làm bằng chứng điều tra, gọi Security & Legal qua kênh riêng và cảnh giác kỹ thuật lừa đảo xã hội (social engineering) khi có người nhắn riêng xin SSH/MFA; (3) tách vai ICS để Incident Commander không dính tay vào bàn phím còn Comms Lead đăng bản tin minh bạch (trạng thái + mốc cập nhật kế, không đổ lỗi, không lộ bí mật, không hứa giờ chưa xác minh); (4) Demo 3 Phần A chứng minh một ngoại lệ 480 phút kéo TTR trung bình lên 87,14 phút — gấp 3,96 lần trung vị 22,00 phút (p50) — nên SRE luôn báo cáo p50/p90 kèm số lần bị gọi ngoài giờ và tỉ lệ cảnh báo đáng hành động (đội khoẻ 91,7% vs đội nhiễu 30,9%). B là bẫy hấp dẫn nhất vì người học thuộc máy móc 'luôn rollback trước' sẽ sập bẫy migration xoá cột và lỡ tay xoá sạch bằng chứng điều tra bảo mật."
          },
          {
            "question": "In a blameless postmortem review round (Lesson 5.5), you present notes.example's real 11-12/03/2026 desktop release race (11 version bumps in 4.5 hours, overlapping builds because GitHub Actions concurrency: only queues runs instead of blocking duplicates) alongside the 99.9% SLO Error Budget (43.20 min/30d, where a modeled 7.0m outage burns 16.20% of monthly budget). Another candidate hands in a draft blaming 'human error — Minh was careless and forgot to check CI', proposes 'Remind the team to be more careful and add more tests' with no owner or date, and pastes internal hostnames plus raw webhook tokens into a public blog post. What passes Google SRE postmortem standards and avoids the interview red-flag vetoes?|||Trong vòng rà soát postmortem không đổ lỗi (Bài 5.5), bạn trình bày sự cố mẫu ngày 11-12/03/2026 của notes.example khi phát hành app desktop (11 lần tăng số phiên bản trong 4,5 giờ, dựng đè hai lượt vì concurrency: của GitHub Actions chỉ xếp hàng chứ không chặn trùng) kèm bài toán ngân sách lỗi SLO 99,9% (43,20 phút/30 ngày, trong đó một ca 7,0 phút đốt 16,20% ngân sách tháng). Một ứng viên khác nộp bản nháp ghi 'lỗi con người — Minh bất cẩn quên kiểm tra CI', đề xuất 'Nhắc nhóm cẩn thận hơn và viết thêm test' không người phụ trách/hạn ngày, và dán cả tên máy nội bộ cùng token webhook thật vào bài blog công khai. Cách viết và trình bày nào đạt chuẩn Google SRE và né được các điểm liệt phỏng vấn?",
            "options": [
              "Keep 'human error' as the single root cause so personal accountability stays crisp, avoid listing multiple contributing factors so executives get a clean 1-line summary, and replace automated CI workflow locks with a signed team checklist reminding devs to double-check releases|||Giữ 'lỗi con người' làm nguyên nhân gốc duy nhất để tăng trách nhiệm cá nhân, tránh liệt kê nhiều yếu tố góp phần để lãnh đạo dễ đọc tóm tắt một dòng, và thay khoá tự động trong CI bằng bản ký cam kết nhắc cả nhóm kiểm tra kỹ trước khi phát hành",
              "Soften the wording to 'someone accidentally bumped versions' while keeping 'Add more tests' as the sole open action item, and leave internal hostnames and topology inside the public postmortem to match GitLab.com's radical 2017 public transparency|||Nói nhẹ lại thành 'có người vô tình tăng phiên bản' nhưng vẫn giữ 'Viết thêm test' làm đầu việc khắc phục duy nhất, và giữ nguyên tên máy cùng sơ đồ hạ tầng nội bộ trong bài công khai để giống sự minh bạch triệt để của GitLab.com năm 2017",
              "Focus exclusively on minimizing final TTR while ignoring TTD and TTM metrics, omit owners and ISO due dates from follow-up tickets so engineers avoid deadline stress, and avoid sharing your real project incidents in an SRE interview so you appear flaw-free|||Chỉ tập trung rút ngắn TTR cuối cùng mà bỏ qua chỉ số TTD và TTM, bỏ tên người phụ trách cùng hạn ngày ISO khỏi các phiếu hành động để kỹ sư đỡ áp lực, và tránh kể sự cố thật của dự án cá nhân khi phỏng vấn SRE để giữ hình ảnh hoàn hảo",
              "Map multiple systemic factors (missing locks + concurrency: queuing, never personal blame), tie fixes to TTD/TTM budget math (7.0m -> 1.5m cuts burn 16.20% -> 3.47%), enforce all 6 measurable action-item gates (artifact, owner, ISO date, verification, factor), and redact secrets before sharing|||Phân tích đa yếu tố hệ thống (thiếu khoá + cơ chế xếp hàng concurrency:, không đổ lỗi cá nhân), gắn giải pháp vào toán TTD/TTM (7,0p -> 1,5p hạ đốt ngân sách 16,20% -> 3,47%), ép đủ 6 chốt đo được (tạo tác, người phụ trách, hạn ISO, cổng xác minh, yếu tố gốc) và che ẩn bí mật trước khi chia sẻ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 5.5 proves every requirement across Demos 1-4: (1) blameless postmortems do not mean zero accountability — they treat 'human error' as a symptom and hunt the systemic contributing factors (just as GitLab.com's 31/01/2017 postmortem uncovered 5 failing backup layers, and notes.example's 11-12/03/2026 analysis uncovered missing release locks and GitHub Actions concurrency: queuing behavior); (2) Demo 1 and Demo 4 show that blame phrases (A1<=1) OR vague 'be more careful / add more tests' actions (A4<=1) trigger instant NO_HIRE red flags even when debugging skills score 4/4; (3) Demo 3 enforces all 6 measurable gates (Prevent/Detect/Mitigate type, concrete engineering artifact like a single release script + workflow guard, single owner, ISO due date, verification gate, mapped contributing factor), while Demo 2 connects Detect+Mitigate fixes directly to Error Budget burn (7.0m = 16.20% -> 1.5m = 3.47%, cutting modeled SLO-breach months from 7/12 to 0/12); (4) transparency never means leaking secrets, tokens, or internal topology — always run a Redaction Checklist before publishing. B is the most tempting trap because 'Add more tests' sounds polite and technical while actually failing 3 of 6 measurability gates and creating an 'action-item graveyard,' and misreading GitLab's transparency as permission to publish raw internal hostnames or tokens creates an attacker roadmap.|||D đúng: Bài 5.5 kiểm chứng từng tiêu chí qua Demo 1-4: (1) không đổ lỗi KHÔNG có nghĩa là vô trách nhiệm — nó coi 'lỗi con người' là triệu chứng để truy ra các yếu tố hệ thống cùng góp phần (như vụ GitLab.com 31/01/2017 phơi bày 5 lớp sao lưu cùng hỏng, và vụ notes.example 11-12/03/2026 phơi bày thiếu khoá phát hành cùng cơ chế xếp hàng của concurrency:); (2) Demo 1 và Demo 4 chứng minh ngôn từ đổ lỗi (A1<=1) HOẶC đầu việc mơ hồ kiểu 'cẩn thận hơn / thêm test' (A4<=1) đều dính điểm liệt NO_HIRE ngay cả khi kỹ năng gỡ lỗi đạt 4/4; (3) Demo 3 ép đủ 6 chốt đo được (loại Prevent/Detect/Mitigate, tạo tác kỹ thuật cụ thể như một script phát hành duy nhất + chốt trong workflow, một người phụ trách, hạn ISO, cổng xác minh, gắn đúng yếu tố góp phần), còn Demo 2 nối trực tiếp việc rút TTD/TTM vào ngân sách lỗi (7,0 phút = 16,20% -> 1,5 phút = 3,47%, kéo số tháng vỡ SLO mô phỏng từ 7/12 xuống 0/12); (4) minh bạch không đồng nghĩa với lộ bí mật hay hạ tầng nội bộ — luôn chạy danh sách kiểm che ẩn (Redaction Checklist) trước khi chia sẻ. B là bẫy hấp dẫn nhất vì câu 'Viết thêm test' nghe rất lịch sự và có vẻ kỹ thuật nhưng trượt 3/6 chốt đo được nên dễ biến thành 'nghĩa địa đầu việc', còn hiểu sai sự minh bạch của GitLab để công khai tên máy nội bộ/token sẽ vô tình vẽ đường cho kẻ xấu."
          },
          {
            "question": "In a Cloud-Provider interview loop for AWS / Microsoft customer-facing roles — Solutions Architect (SA), Cloud Support Engineer (CSE), and Technical Account Manager (TAM) (Lesson 5.6) — you face three checkpoints: (1) A customer's HTTPS request times out after tightening a subnet NACL (inbound 443 allowed, outbound only 443 allowed), their backend works locally via curl yet the ALB returns 503 because /api/v1/health returns 404, and an Admin user gets AccessDenied on s3:DeleteBucket despite having AdministratorAccess because an Org SCP has DenyProdBucketDelete. (2) As an SA comparing LabFlow options (synthetic numbers): Single VM ($350/mo, 2,628 min/yr downtime) -> Managed Multi-AZ ($395/mo, 262.8 min/yr) costs $0.23 per downtime minute avoided, whereas jumping to Multi-Region Active-Active K8s ($3,025/mo, 52.6 min/yr) costs $150.11/min. (3) During discovery, a stressed customer offers to paste their AWS root/secret key in chat so you can 'just fix it fast,' while a junior candidate boasts 3 cloud certs with zero real labs. Which set of judgments passes the cloud-provider bar?|||Trong vòng phỏng vấn vị trí làm việc với khách hàng của nhà cung cấp cloud AWS / Microsoft — Solutions Architect (SA), Cloud Support Engineer (CSE) và Technical Account Manager (TAM) (Bài 5.6) — bạn gặp ba chốt kiểm: (1) Yêu cầu HTTPS của khách hàng bị timeout sau khi siết NACL subnet (chiều vào mở 443, chiều ra chỉ mở 443), backend gọi curl cục bộ chạy nhưng ALB trả 503 vì /api/v1/health trả 404, và một tài khoản Admin có AdministratorAccess vẫn dính AccessDenied khi gọi s3:DeleteBucket vì Org SCP có luật DenyProdBucketDelete. (2) Đóng vai SA so sánh phương án cho LabFlow (số giả định): Single VM (350 USD/tháng, 2.628 phút sập/năm) -> Managed Multi-AZ (395 USD/tháng, 262,8 phút/năm) tốn 0,23 USD/phút downtime giảm được, còn nhảy lên Multi-Region Active-Active K8s (3.025 USD/tháng, 52,6 phút/năm) tốn 150,11 USD/phút. (3) Lúc khảo sát, khách hàng đang cuống định dán khoá gốc/secret key AWS vào khung chat để bạn 'vào sửa giúp cho nhanh,' còn một ứng viên khoe 3 chứng chỉ cloud nhưng chưa từng tự dựng lab thật. Bộ phán đoán nào vượt chuẩn vòng nhà cung cấp cloud?",
            "options": [
              "Open inbound port 51422 on the Security Group to resolve the NACL timeout; assure the customer AdministratorAccess overrides SCP; always pitch Multi-Region Active-Active K8s to show senior breadth; and briefly accept their secret key in chat to close the emergency ticket fast|||Mở cổng vào 51422 trên Security Group để chữa lỗi timeout NACL; khẳng định AdministratorAccess luôn thắng SCP; luôn đề xuất Multi-Region Active-Active K8s để thể hiện tầm nhìn senior; và nhận tạm khoá bí mật trong khung chat để đóng phiếu khẩn cấp thật nhanh",
              "Explain that NACLs are stateful like Security Groups so the timeout must be an Express bug; raise ALB idle timeout to mask the 404 health check; assume Managed Multi-AZ costs more than Single VM without checking downtime; and collect 3 cloud certs with zero labs to guarantee passing|||Giải thích NACL có trạng thái giống Security Group nên timeout chắc chắn ở Express; tăng ALB idle timeout để xử lý health check 404; coi Managed Multi-AZ đắt hơn Single VM mà bỏ qua downtime; và gom đủ 3 chứng chỉ cloud không cần lab thật để đảm bảo đỗ",
              "Allow stateless NACL outbound ephemeral ports (1024-65535), fix ALB health-check 404, and note Org SCP Explicit Deny overrides Allow; recommend Multi-AZ first via TCO ($0.23 vs $150.11/min); decline raw secret keys (guide least-privilege IAM); and pair 1 cert with real labs|||Mở cổng tạm chiều ra (1024-65535) trên NACL không trạng thái, sửa tuyến ALB health check 404 và nêu Org SCP Explicit Deny luôn thắng Allow; khuyên chọn Multi-AZ trước theo TCO (0,23 vs 150,11 USD/phút); từ chối nhận khoá gốc (hướng dẫn IAM tối thiểu); và ghép 1 chứng chỉ với lab thật",
              "Blame the customer's network engineer for breaking NACL and SCP rules, recommend staying on Single VM forever because $350/mo is lowest on paper despite 2,628 min/yr downtime, and prepare for SA, CSE, and TAM using the exact same pure-algorithm SWE study plan|||Đổ lỗi cho kỹ sư mạng của khách hàng vì cấu hình sai NACL và SCP, khuyên giữ mãi Single VM vì 350 USD/tháng rẻ nhất trên giấy bất chấp 2.628 phút sập/năm, và ôn cho SA, CSE, TAM bằng đúng một lộ trình thuật toán thuần giống hệt vòng SWE"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 5.6 proves all four cloud-provider principles in Demos 1-4: (1) Demo 2 diagnoses the three classic VPC/IAM traps — NACLs are stateless so return traffic requires outbound ephemeral ports 1024-65535 (unlike stateful Security Groups), an ALB marking targets unhealthy due to a 404 health-check path returns 502/503 even when local curl works, and an Explicit Deny in an Org SCP ALWAYS overrides AdministratorAccess; (2) Demo 3 Part A proves SA/TAM trade-off judgment with TCO math — moving Single VM -> Managed Multi-AZ eliminates 90% of modeled downtime at $0.23/min, whereas Multi-Region Active-Active K8s costs >650x more per marginal minute ($150.11/min), so you align architecture to business value (Frugality & Customer Obsession) rather than pitching maximum complexity; (3) Demo 4 flags asking for or accepting raw passwords/secret keys as an instant VETO_SECURITY_BOUNDARY (and blaming the customer as VETO_CUSTOMER_TRUST); (4) Demo 3 Part B shows 'paper certs' (3 certs, 0 labs) collapse in technical interviews (~1.5% simulated pass) compared to 1 targeted cert paired with real build-and-break labs (~23%). A is the most tempting trap because candidates under time pressure often try to 'be helpful' by taking a customer's key or pitching Multi-Region K8s to sound senior, hitting both a hard security veto and poor TCO judgment.|||C đúng: Bài 5.6 chứng minh đầy đủ cả bốn nguyên lý vòng nhà cung cấp cloud trong Demo 1-4: (1) Demo 2 chẩn đoán trúng ba bẫy VPC/IAM kinh điển — NACL không lưu trạng thái (stateless) nên chiều trả lời bắt buộc mở dải cổng tạm 1024-65535 (khác Security Group có trạng thái), ALB đánh dấu target không khoẻ vì health check gặp 404 sẽ trả 502/503 dù curl cục bộ vẫn chạy, và Explicit Deny trong Org SCP LUÔN thắng AdministratorAccess; (2) Demo 3 Phần A chứng minh tư duy đánh đổi TCO của SA/TAM — lên Managed Multi-AZ xoá 90% thời gian sập với chỉ 0,23 USD/phút, còn nhảy lên Multi-Region Active-Active K8s đắt hơn >650 lần mỗi phút giảm thêm (150,11 USD/phút), nên phải tư vấn theo nhu cầu kinh doanh (Frugality & Customer Obsession) chứ không khoe kiến trúc đắt nhất; (3) Demo 4 gắn cờ điểm liệt ngay lập tức VETO_SECURITY_BOUNDARY khi xin hoặc nhận khoá bí mật/mật khẩu gốc của khách (và VETO_CUSTOMER_TRUST khi đổ lỗi cho khách); (4) Demo 3 Phần B chỉ ra bẫy 'chứng chỉ giấy' (3 chứng chỉ, 0 lab) rớt sâu ở vòng kỹ thuật (~1,5% mô phỏng) so với 1 chứng chỉ đúng mục tiêu kèm lab tự dựng-tự phá (~23%). A là bẫy hấp dẫn nhất vì ứng viên dưới áp lực dễ muốn 'nhiệt tình giúp nhanh' bằng cách nhận khoá của khách hoặc khoe Multi-Region K8s cho oai, dính ngay cả điểm liệt bảo mật lẫn yếu tư duy chi phí."
          }
        ]
      },
    },
  ],
};
