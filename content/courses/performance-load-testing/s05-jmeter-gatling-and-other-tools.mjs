/**
 * performance-load-testing — Chapter 5 — JMeter, Gatling and other tools / Chương 5 — JMeter, Gatling và các công cụ khác
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T17:16. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — JMeter, Gatling and other tools|||Chương 5 — JMeter, Gatling và các công cụ khác",
  description: "Biết đủ để đọc được dự án của người khác và chọn đúng công cụ.",
  lessons: [
    {
      title: "5.1 — Apache JMeter: test plans, thread groups, listeners|||5.1 — Apache JMeter: test plan, thread group, listener",
      slug: "perf-5-1-jmeter",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc hiểu Test Plan (.jmx), Thread Group và Throughput Timer của Apache JMeter (1998), kiểm chứng bẫy ramp-up/vòng lặp ngắn và mô hình Đóng-Mở, áp dụng luật GUI để soạn — CLI -n để chạy (gồm -J/-G/-R), mô phỏng sai lệch p99/RAM từ listener nặng, đọc Báo cáo HTML (.jtl, APDEX, TTFB) và vá bẫy mã thoát 0 trong CI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · JMeter, Gatling and other tools</span>
<h2>Apache JMeter: reading enterprise test plans, tuning Thread Groups, eliminating heavy listeners, and trusting the HTML report</h2>
<p class="lead">You spent Chapters 3 and 4 writing clean JavaScript load tests in Grafana k6 — and then on day one of your internship or enterprise backend job, the QA lead hands you a 900-line <code>.jmx</code> XML file and says: <em>&quot;Here is our Apache JMeter plan for the release; run it on staging and tell us why p99 jumped.&quot;</em> Born in <strong>1998</strong>, Apache JMeter remains the most widely deployed load-testing tool in banks, outsourcing companies, and QA organizations worldwide. By the end of this lesson, you will read any <code>.jmx</code> test plan tree like a map, prove live how Thread Group ramp-up, throughput timers, and Closed vs. Open models change load behavior, apply the golden rule of <strong>GUI to author, CLI <code>-n</code> to run</strong>, see in a live Node.js simulation how unbounded heavy client-side listener work fakes a 3.7&times; higher <code>p99</code> and eats ~121 MB of RAM on an untouched server, and parse <code>.jtl</code> logs to read JMeter&#39;s HTML Dashboard (APDEX, TTFB vs. elapsed) while fixing its infamous CI exit-code-0 trap.</p>

<h3>1. Why Apache JMeter (1998) still dominates enterprises and QA teams</h3>
<p>Picture our <strong>lunchtime pho shop</strong> again, except now it has grown into a nationwide food chain audited by a dedicated quality-inspection department. In Chapters 3–4, Grafana k6 was like a sleek mobile checklist built right into the chef&#39;s recipe app — fast, code-first, versioned in Git. <strong>Apache JMeter</strong> is the <strong>industrial inspection console that has been on factory floors since 1998</strong>: heavier, desktop-based to author, and saved in XML, yet every large enterprise already has it installed, QA engineers know every button by heart, and it plugs into almost every protocol a legacy or corporate system speaks.</p>

<p>Launched in <strong>1998</strong> under the <strong>Apache Software Foundation</strong>, Apache JMeter is a 100% pure Java application running on the <strong>JVM (Java Virtual Machine)</strong>. Even though developer-centric tools like k6 (2017, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a>) and Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>) gained strong adoption in modern backend teams, you are very likely to meet JMeter during OJT at outsourcing firms, banking/fintech projects, or dedicated QA teams for four concrete reasons:</p>
<ul>
  <li><strong>Multi-protocol reach out of the box:</strong> Beyond HTTP/HTTPS REST APIs, JMeter natively tests <strong>JDBC</strong> (direct SQL queries against PostgreSQL/Oracle/MySQL), <strong>SOAP/XML</strong> web services, <strong>JMS</strong> message queues, <strong>FTP</strong>, <strong>LDAP</strong>, SMTP/IMAP mail servers, and TCP sockets — protocols that legacy enterprise systems still rely on daily.</li>
  <li><strong>Zero-code authoring for QA engineers:</strong> Dedicated QA and performance testers who do not write JavaScript or Go every day can build complex test trees visually in the JMeter Swing GUI, attach assertions and CSV data files, and even record browser traffic with the built-in <strong>HTTP(S) Test Script Recorder</strong> proxy.</li>
  <li><strong>Massive 25+ year ecosystem:</strong> Decades of tutorials, JMeter Plugins Manager add-ons, Jenkins/Azure DevOps integrations, and commercial cloud runners (such as BlazeMeter) mean enterprise teams already have existing libraries of <code>.jmx</code> scripts they will not rewrite overnight.</li>
  <li><strong>Built-in offline HTML Report Dashboard:</strong> A single CLI flag generates a self-contained static HTML folder of charts and percentile tables that QA leads can zip and attach straight to a release sign-off ticket — no Prometheus or Grafana server required.</li>
</ul>

<p>Chapter 5 is designed so you can <em>read other teams&#39; projects and pick the right tool</em> (we will build the full multi-tool decision table in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a> after seeing Gatling in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a> and quick CLI tools in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>). Here is the high-level orientation comparing what you just mastered in k6 with Apache JMeter:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Grafana k6 (Chapters 3–4)</th><th>Apache JMeter (This Lesson)</th></tr>
</thead>
<tbody>
<tr><td><strong>Year &amp; Runtime</strong></td><td>2017 · Compiled Go core + embedded JS</td><td><strong>1998</strong> · Pure Java on the JVM</td></tr>
<tr><td><strong>Primary Authors</strong></td><td>Backend developers, SREs, DevOps</td><td>Enterprise QA engineers, performance test teams</td></tr>
<tr><td><strong>Test Format</strong></td><td>Readable JavaScript files (easy Git PR diffs)</td><td><code>.jmx</code> XML files authored in desktop GUI (noisy Git diffs)</td></tr>
<tr><td><strong>Concurrency Model</strong></td><td>Lightweight Go goroutines per VU; built-in Open/Closed executors</td><td>Classic <code>Thread Group</code> uses <strong>1 JVM OS thread per user</strong> (Closed by default); modern JMeter also adds <code>Open Model Thread Group</code></td></tr>
<tr><td><strong>Protocols</strong></td><td>HTTP, WebSocket, gRPC, Browser (extensions for more)</td><td>HTTP, SOAP, JDBC, JMS, FTP, LDAP, TCP, SMTP, plus huge plugin ecosystem</td></tr>
<tr><td><strong>Default Output &amp; CI Gate</strong></td><td>Terminal summary + <code>thresholds</code> (exits non-zero on fail)</td><td><code>.jtl</code> CSV log + built-in HTML Dashboard; <strong>CLI exits 0 even on HTTP 500s</strong> (needs external CI gate)</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Author</span><span class="lz-t">JMeter GUI (1–2 threads)</span><span class="lz-d">Build the <code>.jmx</code> tree, verify headers/tokens with <code>View Results Tree</code> on 1–2 users, then <strong>disable all heavy listeners</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Version</span><span class="lz-t">Commit <code>.jmx</code> + Synthetic CSV</span><span class="lz-d">Parameterize host, port, threads, and ramp-up via <code>&#36;{__P(name,default)}</code> so CI and staging reuse one plan without editing XML.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Execute</span><span class="lz-t">CLI Mode (<code>jmeter -n</code>)</span><span class="lz-d">Run headless from a dedicated load machine, writing only a lean CSV <code>.jtl</code> log while watching server USE/RED metrics.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Report &amp; Gate</span><span class="lz-t">HTML Dashboard + SLO Check</span><span class="lz-d">Generate the HTML dashboard (<code>-e -o</code> or <code>-g</code>) and run a small script over <code>.jtl</code> to fail CI if <code>p95</code> or <code>Error%</code> breaches SLO.</span></div>
</div>

<h3>2. Anatomy of a Test Plan (<code>.jmx</code>) and Thread Groups (Demo 1)</h3>
<p>When you open someone else&#39;s <code>.jmx</code> file in JMeter, you see a hierarchical tree on the left panel. If you know the <strong>six building blocks</strong> and the <strong>execution order</strong> inside a Test Plan, you can understand almost any enterprise JMeter suite in five minutes:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Test Plan</span><span class="lz-v">The root container holding global User Defined Variables, classpath JARs, and one or more Thread Groups (analogous to your top-level k6 script).</span></div>
<div class="lz-layer"><span class="lz-k">2. Thread Group</span><span class="lz-v">Defines <strong>who generates load and when</strong>: number of virtual users (<code>Threads</code>), startup stagger (<code>Ramp-up period</code>), and repetitions (<code>Loop Count</code> or <code>Duration</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Config Elements</span><span class="lz-v">Shared setup attached to scope: <code>HTTP Request Defaults</code> (base host/port), <code>HTTP Header Manager</code>, <code>HTTP Cookie Manager</code>, and <code>CSV Data Set Config</code> (feeding unique test accounts per thread, like k6&#39;s <code>SharedArray</code> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Samplers</span><span class="lz-v">The actual requests sent to the system under test — most commonly <code>HTTP Request</code> (GET/POST/PUT/DELETE), or <code>JDBC Request</code> for SQL. Every sampler produces one timed <em>Sample Result</em>.</span></div>
<div class="lz-layer"><span class="lz-k">5. Pre/Post-Processors, Timers &amp; Assertions</span><span class="lz-v"><strong>Timers</strong> add think time (<code>Constant Timer</code>, <code>Uniform Random Timer</code>) <em>before</em> every sampler in scope. <strong>Post-Processors</strong> (<code>JSON Extractor</code>) pull tokens/IDs from responses. <strong>Assertions</strong> (<code>Response Assertion</code>) check status codes or JSON fields (like k6&#39;s <code>check()</code>).</span></div>
<div class="lz-layer"><span class="lz-k">6. Listeners</span><span class="lz-v">Collect, display, or save sample results (<code>View Results Tree</code>, <code>Aggregate Report</code>, <code>Simple Data Writer</code>, <code>Backend Listener</code>). Heavy GUI listeners must be <strong>disabled</strong> before any real load run!</span></div>
</div>

<p><strong>Crucial JMeter scoping rule that trips up every beginner:</strong> Timers, Config Elements, Assertions, and Listeners are <strong>hierarchical</strong>. If you place a <code>Uniform Random Timer</code> directly under the <code>Thread Group</code>, it pauses <em>before EVERY HTTP Request</em> inside that Thread Group! If you only want think time before one specific booking call, nest the Timer as a <em>child</em> of that single <code>HTTP Request</code> sampler. And note JMeter&#39;s fixed execution order around each sampler: <code>Config Elements &rarr; Pre-Processors &rarr; Timers &rarr; Sampler &rarr; Post-Processors &rarr; Assertions &rarr; Listeners</code>.</p>

<p>Under the hood, a <code>.jmx</code> file is plain XML. Below is a minimal, valid, parameterized <code>labflow-plan.jmx</code> showing a <code>ThreadGroup</code>, an <code>HTTPSamplerProxy</code> for <code>GET /api/rooms</code>, and a <code>ResponseAssertion</code> checking HTTP 200. Notice how <code>&#36;{__P(threads,40)}</code> reads CLI properties passed with <code>-J</code> (<em>illustration — not executed on this authoring machine because JMeter is not installed here; the exact Thread Group ramp-up and workload-model behavior runs live in Demo 1 immediately below</em>):</p>

<pre><code class="language-xml">&lt;!-- jmeter/labflow-plan.jmx (minimal valid excerpt — illustration; not executed here) --&gt;
&lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;
&lt;jmeterTestPlan version=&quot;1.2&quot; properties=&quot;5.0&quot;&gt;
  &lt;hashTree&gt;
    &lt;TestPlan guiclass=&quot;TestPlanGui&quot; testclass=&quot;TestPlan&quot; testname=&quot;LabFlow API Load Plan&quot; enabled=&quot;true&quot;&gt;
      &lt;boolProp name=&quot;TestPlan.functional_mode&quot;&gt;false&lt;/boolProp&gt;
    &lt;/TestPlan&gt;
    &lt;hashTree&gt;
      &lt;ThreadGroup guiclass=&quot;ThreadGroupGui&quot; testclass=&quot;ThreadGroup&quot; testname=&quot;LabFlow Users&quot; enabled=&quot;true&quot;&gt;
        &lt;stringProp name=&quot;ThreadGroup.num_threads&quot;&gt;&#36;{__P(threads,40)}&lt;/stringProp&gt;
        &lt;stringProp name=&quot;ThreadGroup.ramp_time&quot;&gt;&#36;{__P(rampup,30)}&lt;/stringProp&gt;
        &lt;boolProp name=&quot;ThreadGroup.scheduler&quot;&gt;true&lt;/boolProp&gt;
        &lt;stringProp name=&quot;ThreadGroup.duration&quot;&gt;&#36;{__P(duration,120)}&lt;/stringProp&gt;
        &lt;elementProp name=&quot;ThreadGroup.main_controller&quot; elementType=&quot;LoopController&quot;&gt;
          &lt;boolProp name=&quot;LoopController.continue_forever&quot;&gt;false&lt;/boolProp&gt;
          &lt;intProp name=&quot;LoopController.loops&quot;&gt;-1&lt;/intProp&gt; &lt;!-- -1 = Infinite until duration ends --&gt;
        &lt;/elementProp&gt;
      &lt;/ThreadGroup&gt;
      &lt;hashTree&gt;
        &lt;HTTPSamplerProxy guiclass=&quot;HttpTestSampleGui&quot; testclass=&quot;HTTPSamplerProxy&quot; testname=&quot;GET /api/rooms&quot; enabled=&quot;true&quot;&gt;
          &lt;stringProp name=&quot;HTTPSampler.domain&quot;&gt;&#36;{__P(host,127.0.0.1)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.port&quot;&gt;&#36;{__P(port,19721)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.protocol&quot;&gt;&#36;{__P(protocol,http)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.path&quot;&gt;/api/rooms&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.method&quot;&gt;GET&lt;/stringProp&gt;
          &lt;boolProp name=&quot;HTTPSampler.use_keepalive&quot;&gt;true&lt;/boolProp&gt;
        &lt;/HTTPSamplerProxy&gt;
        &lt;hashTree&gt;
          &lt;ResponseAssertion guiclass=&quot;AssertionGui&quot; testclass=&quot;ResponseAssertion&quot; testname=&quot;Assert HTTP 200&quot; enabled=&quot;true&quot;&gt;
            &lt;collectionProp name=&quot;Asserion.test_strings&quot;&gt;&lt;stringProp name=&quot;49586&quot;&gt;200&lt;/stringProp&gt;&lt;/collectionProp&gt;
            &lt;stringProp name=&quot;Assertion.test_field&quot;&gt;Assertion.response_code&lt;/stringProp&gt;
            &lt;intProp name=&quot;Assertion.test_type&quot;&gt;8&lt;/intProp&gt;
          &lt;/ResponseAssertion&gt;
          &lt;hashTree/&gt;
        &lt;/hashTree&gt;
      &lt;/hashTree&gt;
    &lt;/hashTree&gt;
  &lt;/hashTree&gt;
&lt;/jmeterTestPlan&gt;</code></pre>

<p>Just glancing at those 30 lines explains why backend developers complain about reviewing JMeter plans in Pull Requests: even a single <code>GET</code> request plus one status check takes dozens of verbose XML tags (and notice the classic real JMeter XML property typo <code>Asserion.test_strings</code> preserved for backward compatibility!). Yet once you know what <code>ThreadGroup.num_threads</code>, <code>ThreadGroup.ramp_time</code>, <code>LoopController.loops</code> (<code>-1</code> = infinite), and <code>HTTPSampler.use_keepalive</code> mean, you can audit any <code>.jmx</code> file in seconds.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1 — Thread lifecycle</a>: you already know that a classic JVM platform thread maps 1-to-1 to an OS thread and carries its own stack memory.</p></div>

<p>Connecting that directly to JMeter: a classic <strong>Thread Group</strong> spawns one JVM thread per virtual user and loops <em>synchronously</em> (send request &rarr; wait for response &rarr; think time &rarr; repeat). That creates two huge consequences: (1) classic Thread Group is a <strong>Closed workload model</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>), so if the server slows down, threads naturally throttle themselves and hide queue buildup (Coordinated Omission, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>); and (2) launching thousands of threads on one JMeter JVM requires careful heap/RAM sizing — whereas modern JMeter&#39;s <strong>Open Model Thread Group</strong> lets you declare an arrival rate schedule with an explicit duration segment (such as <code>rate(120/sec) random_arrivals(5 min) rate(120/sec)</code> — note that writing <code>rate()</code> alone without an arrival duration produces zero requests) independently of server latency.</p>

<p><strong>Pacing throughput in enterprise <code>.jmx</code> plans (Throughput Timers):</strong> In real corporate plans that still use a classic <code>Thread Group</code>, you will very often encounter two pacing elements: <strong><code>Constant Throughput Timer</code></strong> (watch out for two classic gotchas: first, the target is measured in <strong>samples per minute</strong>, not per second; second, its default <code>Calculate Throughput based on</code> mode is <strong><code>this thread only</code></strong> — meaning the target applies to <em>each individual thread</em>, so 100 threads &times; 6,000/min actually targets <strong>10,000 req/s</strong>! To target <code>100 req/s</code> across the whole test by entering <code>6000</code>, you must switch <code>Calculate Throughput based on</code> to <strong><code>all active threads</code></strong> — or the <strong><code>(shared)</code></strong> variant; if you keep <code>this thread only</code>, enter <code>6000</code> divided by the number of threads, e.g., <code>60</code> per thread for 100 threads) and the newer <strong><code>Precise Throughput Timer</code></strong> (which schedules realistic Poisson-distributed arrivals and lets you set samples per throughput period cleanly). Remember one critical rule for both: <strong>a Timer can only throttle (slow down) existing threads — it never spawns extra threads</strong>. If your Thread Group has too few threads or the server slows down enough that all threads stay busy waiting on responses, JMeter will fall short of the target throughput regardless of what number you typed into the timer.</p>

<h4>Demo 1: Measuring Thread Group ramp-up and Closed vs. Open models live</h4>
<p>Let us prove both Thread Group mechanics on a live LabFlow server on <code>127.0.0.1:19721</code> (whose simulated DB pool starts queueing once concurrent in-flight requests exceed <code>12</code>). In <code>chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code>, we first verify low-concurrency baseline health with ApacheBench (<code>ab</code>), then run:</p>
<ol>
  <li><strong>Part A — Ramp-up = 0s vs. Ramp-up = 1.6s:</strong> <code>40</code> threads, <code>6</code> loops each, <code>60 ms</code> think time. Watch both the artificial startup spike when <code>ramp_time = 0</code> <em>and</em> the classic JMeter &quot;short loop count&quot; surprise when <code>ramp_time = 1.6s</code>!</li>
  <li><strong>Part B — Classic Thread Group (Closed, 10 threads) vs. Open Model Thread Group (120 RPS):</strong> Both face the <em>exact same</em> <strong>900 ms slow window</strong> (from <code>0.7 s</code> to <code>1.6 s</code> during a 2.4-second run), in which each request takes about <code>90 ms</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs (Thread Group scheduling excerpt)</span>
const threads = Array.from({ length: numThreads }, (_, idx) =&gt; (async () =&gt; {
  <span class="tok-comment">// Exact JMeter Thread Group stagger formula: interval = ramp_time / num_threads</span>
  const startDelay = rampUpMs &gt; 0 ? (idx * rampUpMs) / numThreads : 0;
  if (startDelay &gt; 0) await sleep(startDelay);
  active++;
  for (let loop = 0; loop &lt; loops; loop++) {
    const r = await sendOneGet(agent, &#39;/api/rooms&#39;);
    latencies.push(r.ms);
    if (loop === 0) firstLoopLatencies.push(r.ms);
    if (thinkTimeMs &gt; 0 &amp;&amp; loop &lt; loops - 1) await sleep(thinkTimeMs);
  }
  active--;
})());</code></pre>

<p>Run Demo 1 on your machine (Node 22+, zero npm packages):</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, target <code>127.0.0.1:19721</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19721
Thread Group params: num_threads=40, loops=6, pool_knee=12 concurrent reqs

[BASELINE] ab -n 200 -c 4 -k -&gt; 1474.58 RPS | p99=4ms

=== PART A: THREAD GROUP RAMP-UP (0s BURST vs 1.6s STAGGERED) ===
Configuration                       | Samples | PeakInFlight |   p50   |   p95   |   p99   | FirstWave p99 | Active Threads (every 200ms)
------------------------------------+---------+--------------+---------+---------+---------+---------------+-----------------------------
1. Ramp-up = 0s (all 40 at t=0)     |     240 |           36 |  14.0ms |  86.9ms | 140.1ms |       151.6ms | [40, 40]
2. Ramp-up = 1.6s (1 thread/40ms)   |     240 |            4 |   2.9ms |  10.6ms |  14.8ms |        11.9ms | [5, 9, 9, 9, 9, 8, 8, 7, 2]
=&gt; Note: Row 2 dropped PeakInFlight 36 -&gt; 4 and FirstWave p99 151.6ms -&gt; 11.9ms, BUT Active Threads peaked at only 9/40 because short loops ended early — this is confounded by lower concurrency, not proof that ramp-up speeds up the server.

=== PART B: CLOSED vs OPEN MODEL (2.4s RUN WITH 900ms SLOW WINDOW ~90ms/req) ===
Workload Model                      | Sent | Ach.RPS | PeakInFlight |   p50   |   p95   |   p99   | Err
------------------------------------+------+---------+--------------+---------+---------+---------+----
A. Classic Thread Group (Closed)    |  233 |    94.6 |           10 |   4.6ms |  99.3ms |  99.9ms | 0
B. Open Model Thread Group (120RPS) |  288 |   120.3 |           12 |   3.8ms |  95.8ms |  98.2ms | 0
=&gt; Across the full 2.4s run (including the 900ms slow window at 0.7s-1.6s, ~90ms/req), Closed sent 233 reqs (94.6 RPS, PeakInFlight=10, p99=99.9ms) vs Open 288 reqs (120.3 RPS, PeakInFlight=12, p99=98.2ms).</div>

<p>Read every column of that output — it teaches <strong>three real JMeter lessons at once</strong>:</p>
<ol>
  <li><strong>Why <code>ramp_time = 0s</code> distorts startup — and why Row 2 does <em>not</em> prove ramp-up makes the server faster:</strong> Firing all 40 threads at millisecond zero slammed the server with <code>PeakInFlight = 36</code> (3&times; its 12-slot pool knee), blowing <code>FirstWave p99</code> to <code>151.6 ms</code> and overall <code>p95</code> to <code>86.9 ms</code> — even though median latency was only <code>14.0 ms</code>. However, do <strong>not</strong> misread Row 2&#39;s drop (<code>PeakInFlight 36 &rarr; 4</code>, <code>FirstWave p99 151.6 &rarr; 11.9 ms</code>) as proof that ramp-up magically makes the server faster: Row 2 only ever reached <strong>9/40 active threads</strong>, so that comparison is confounded by much lower load! To compare startup burst vs. staggered ramp-up fairly, you must run long enough (Infinite loops + Duration) so all 40 threads are alive simultaneously in steady state.</li>
  <li><strong>Look closely at the <code>Active Threads</code> column in Row 2: <code>[5, 9, 9, 9, 9, 8, 8, 7, 2]</code>!</strong> We configured <code>num_threads = 40</code>, yet active threads peaked at <strong>only 9</strong>. Why? Because each thread finished its 6 short loops in ~320 ms while JMeter kept launching new threads across <code>1,600 ms</code> — so Thread #1 already exited long before Thread #40 was born! This is one of the most common QA mistakes in JMeter: setting a fixed small <code>Loop Count</code> alongside a long <code>Ramp-up</code> accidentally under-tests concurrency! Fix: check <strong>Infinite</strong> loops (<code>loops = -1</code>) + <strong>Specify Thread lifetime (Duration)</strong> so all 40 threads actually overlap in steady state.</li>
  <li><strong>Part B (Closed vs. Open across the 2.4 s run with a 900 ms slow window, ~90 ms/req):</strong> Notice that <code>p99</code> is nearly identical between both models (<code>99.9 ms</code> vs. <code>98.2 ms</code>) and <code>PeakInFlight</code> stayed at or below the 12-slot threshold (<code>10</code> vs. <code>12</code>). In this run, the key difference is <strong>requests sent and achieved RPS</strong>, not latency: across the full <code>2.4 s</code> run, because the server slowed down during the <code>900 ms</code> window (<code>0.7 s–1.6 s</code>), the Closed Thread Group only sent <code>233</code> requests (<code>94.6 RPS</code>) as its 10 threads blocked waiting for responses, whereas the Open Model stayed on schedule and delivered all <code>288</code> requests (<code>120.3 RPS</code>). Under a heavier or longer stall, that unthrottled arrival rate is what drives real queue buildup.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>Threads = 200</code>, <code>Ramp-up = 120s</code>, <code>Loop Count = 5</code> and reporting &quot;our API survived 200 concurrent users.&quot;</strong> If 5 iterations take 10 seconds per user, only ~17 threads are ever alive at the same time — your server never saw 200 concurrent users! Always check the <strong>Active Threads Over Time</strong> chart in the HTML report and use <strong>Infinite loops + Duration (Scheduler)</strong> for steady-state load tests.</p></div>

<h3>3. The golden rule of JMeter: GUI to author, CLI <code>-n</code> to run</h3>
<p>Think of JMeter&#39;s desktop GUI like a <strong>drafting table for restaurant blueprints</strong>. You absolutely want the drafting table when sketching out where the kitchen stations go and verifying one sample order. You would <em>never</em> drag the drafting table into the middle of the kitchen during the 12:00 lunch rush — it blocks the chefs and slows down every dish! Official Apache JMeter documentation states this bluntly in bold: <strong>never use GUI mode for load testing — only use GUI mode for test creation and 1–2 thread debugging.</strong></p>

<p>When you run a real load test from the terminal (or CI pipeline), you invoke JMeter in <strong>CLI mode (Non-GUI mode)</strong> using the <code>-n</code> flag. Here is the production-standard command pattern (<em>illustration — not executed on this authoring machine because JMeter is not installed here; the massive CLI-vs-GUI performance difference is measured live in Demo 2 right below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Standard JMeter CLI load test command (illustration — requires JMeter installed)</span>
<span class="tok-comment"># 1. Size JVM heap explicitly before launching (avoid default tiny heap on heavy runs)</span>
export HEAP=&quot;-Xms1g -Xmx4g -XX:MaxMetaspaceSize=256m&quot;

<span class="tok-comment"># 2. Clean old artifacts so JMeter never appends to stale .jtl or refuses a non-empty -o folder</span>
rm -rf results.jtl html-report

<span class="tok-comment"># 3. Execute headless (-n), log lean CSV (-l), generate HTML dashboard (-e -o), override props (-J)</span>
jmeter -n &#92;
  -t jmeter/labflow-plan.jmx &#92;
  -l results.jtl &#92;
  -e -o html-report &#92;
  -Jprotocol=https &#92;
  -Jhost=staging.labflow.internal &#92;
  -Jport=443 &#92;
  -Jthreads=100 &#92;
  -Jrampup=30 &#92;
  -Jduration=180

<span class="tok-comment"># Optional: generate an HTML dashboard later from an existing .jtl file (post-processing only)</span>
jmeter -g results.jtl -o html-report-archive</code></pre>

<p>Memorize these nine CLI flags — they cover almost every JMeter command you will ever see in a Jenkinsfile, GitHub Actions workflow, or QA runbook:</p>

<table>
<thead>
<tr><th>CLI Flag</th><th>Meaning</th><th>Practical Note</th></tr>
</thead>
<tbody>
<tr><td><code>-n</code></td><td>Non-GUI (CLI) mode</td><td>Mandatory for every real load test; skips Java Swing rendering completely.</td></tr>
<tr><td><code>-t &lt;file.jmx&gt;</code></td><td>Test plan path</td><td>Points to the XML <code>.jmx</code> file committed in Git.</td></tr>
<tr><td><code>-l &lt;file.jtl&gt;</code></td><td>Sample log output file</td><td>Writes lean CSV rows (default). <strong>Delete old file first</strong> or JMeter appends!</td></tr>
<tr><td><code>-e</code></td><td>Generate report at end</td><td>Automatically builds the static HTML Dashboard right after the test stops.</td></tr>
<tr><td><code>-o &lt;dir&gt;</code></td><td>HTML report folder</td><td>Folder must <strong>not exist or be completely empty</strong>, otherwise JMeter aborts report generation.</td></tr>
<tr><td><code>-g &lt;file.jtl&gt;</code></td><td>Generate report only</td><td>Turns any archived <code>.jtl</code> CSV into an HTML Dashboard without re-running load.</td></tr>
<tr><td><code>-Jkey=val</code></td><td>Local JMeter property</td><td>Overrides <code>&#36;{__P(key,default)}</code> on the <strong>local/controller machine only</strong> (not sent to remote workers).</td></tr>
<tr><td><code>-Gkey=val</code></td><td>Global property (distributed)</td><td>Sends property overrides to <strong>all remote worker nodes</strong> when running distributed tests with <code>-R</code> (you can also pass a <code>-Gfile.properties</code> file).</td></tr>
<tr><td><code>-R host1,host2</code></td><td>Remote load generators</td><td>Runs JMeter distributed controller-worker mode over RMI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>). <strong>Each worker runs the full thread count of the plan</strong> (e.g., 3 workers &times; 100 threads = <strong>300 total threads</strong>), and properties must be passed with <code>-G</code> instead of <code>-J</code>.</td></tr>
</tbody>
</table>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Java Core 1.4 — Garbage collection in depth</a>: when a JVM heap is too small for its allocation rate, Garbage Collection runs frequently and triggers Stop-The-World pauses.</p></div>

<p>On a JMeter load-generator box, setting <code>HEAP=&quot;-Xms1g -Xmx4g&quot;</code> (never exceeding ~70–80% of machine RAM so OS TCP buffers and native thread stacks have room) prevents JMeter&#39;s own GC pauses from inflating your API&#39;s measured <code>p99</code> (we will also tune JVM GC for Spring Boot servers under load in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Lesson 7.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Re-running <code>jmeter -n -t plan.jmx -l results.jtl</code> without deleting <code>results.jtl</code> first.</strong> JMeter does <em>not</em> overwrite an existing <code>.jtl</code> file — it <strong>appends</strong> new rows to the bottom! Then <code>-g results.jtl -o report</code> blends your slow &quot;before optimization&quot; run and fast &quot;after optimization&quot; run into one Frankenstein timeline with a giant flat gap in the middle. Always timestamp filenames (<code>run-20261227-1800.jtl</code>) or clean before each run.</p></div>

<h3>4. How heavy listeners corrupt your numbers — demonstrated in a live simulation (Demo 2)</h3>
<p>Even more destructive than leaving the GUI open is leaving heavy <strong>Listeners</strong> enabled in your Test Plan during a GUI run. Newcomers love <code>View Results Tree</code> because it shows every HTTP request header, JSON response body, and green checkmark in a neat tree — which is wonderful when debugging 1 thread for 5 requests. The moment you run heavy load in the GUI with heavy listeners enabled, measurement quality collapses:</p>
<ul>
  <li><strong>Memory pressure and unbounded retention:</strong> By default, JMeter caps <code>View Results Tree</code> at the last <strong>500 samples</strong> (<code>view.results.tree.max_results=500</code>), so 20,000 requests do not automatically pile up forever under defaults — though keeping 500 large responses plus parsed UI models still eats heap and triggers GC. RAM truly grows <strong>without ceiling</strong> when someone sets <code>view.results.tree.max_results=0</code> (unlimited) or uses GUI listeners/components that genuinely retain every sample in memory (such as <code>View Results in Table</code> or <code>Graph Results</code>), eventually crashing the JVM with <code>OutOfMemoryError</code>.</li>
  <li><strong>CPU &amp; UI lock contention:</strong> Buffering and formatting response bodies, updating Swing trees/tables on the UI thread, and maintaining live GUI listener state (<code>View Results Tree</code>, <code>View Results in Table</code>, <code>Graph Results</code>, <code>Aggregate Report</code>) burns load-generator CPU and stalls worker threads.</li>
  <li><strong>Silent measurement lie:</strong> Because your load generator is choking on its own listeners, client-side latency explodes while the actual API server is sitting relaxed at 2 ms — and you waste two days &quot;optimizing&quot; a healthy backend!</li>
</ul>

<p>Remember our rule: <strong>never take &quot;client-side listener overhead ruins measurements&quot; on faith — observe it before and after!</strong> Note clearly that Demo 2 (<code>chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code>) is a <strong>Node.js simulation</strong> illustrating the mechanism of load-generator overhead — it is <strong>not</strong> a direct benchmark of Apache JMeter itself, so the ratios and MB figures below belong to this simulation. We launch a separate LabFlow API server process on <code>127.0.0.1:19722</code> serving a <strong>~53.3 KB JSON room catalog</strong> and reporting its own <em>true server processing time</em> in an <code>X-Server-Ms</code> header (~1–2 ms). Against that <strong>exact same untouched server</strong>, our Node generator fires <code>900</code> requests at concurrency <code>24</code> in three simulated client modes:</p>
<ol>
  <li><strong>Mode 1 — Unbounded Body Store (Heavy):</strong> Buffers every 53.3 KB body, parses and pretty-prints JSON, and retains all 900 entries in RAM (modeling unbounded retention such as <code>View Results Tree</code> when <code>view.results.tree.max_results=0</code>).</li>
  <li><strong>Mode 2 — Live Sort Sim (Exaggerated CPU simulation):</strong> Discards bodies, but intentionally copies and re-sorts the latency array on every sample to create synchronous CPU load on the generator. <em>Important note:</em> JMeter&#39;s real <code>Aggregate Report</code> does <strong>not</strong> copy and sort the entire array on every sample — Mode 2 is an <strong>exaggerated simulation</strong> to show how moderate synchronous client-side CPU work already distorts measured <code>p99</code>.</li>
  <li><strong>Mode 3 — Lean CSV Stream (CLI <code>-n -l results.jtl</code>):</strong> Discards response bodies on the fly and streams one compact CSV line per sample to disk.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs (Node simulation: heavy store vs lean CSV)</span>
if (modeType === &#39;cli-jtl&#39;) {
  <span class="tok-comment">// Lean CLI (-n -l) style: discard body chunks on the fly, write 1 compact CSV row, retain ZERO bodies in RAM</span>
  res.on(&#39;data&#39;, (chunk) =&gt; { if (ttfb === 0) ttfb = performance.now() - t0; bytes += chunk.length; });
  res.on(&#39;end&#39;, () =&gt; {
    const elapsed = performance.now() - t0;
    csvStream.write(&#96;&#36;{Date.now()},&#36;{Math.round(elapsed)},GET /api/rooms,&#36;{status},true,&#36;{bytes},&#36;{Math.round(ttfb)}&#92;n&#96;);
    resolve();
  });
} else {
  <span class="tok-comment">// Mode 1 simulation (unbounded, like max_results=0): retain full body + parsed/pretty JSON + headers in heap</span>
  const raw = Buffer.concat(chunks).toString(&#39;utf8&#39;);
  const prettyText = JSON.stringify(JSON.parse(raw), null, 2);
  heavyTreeStore.push({ seq, headers: { ...res.headers }, rawBody: raw, renderedView: prettyText, elapsed });
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, separate target server on <code>127.0.0.1:19722</code>, single run — numbers are from this Node simulation, not JMeter itself, and will vary by machine):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Separate server 127.0.0.1:19722
Workload: 900 reqs, concurrency=24, payload=54538 bytes (~53.3 KB)

=== NODE SIMULATION: SAME UNTOUCHED SERVER, DIFFERENT CLIENT LISTENER WORK ===
Simulated Client Mode               |   RPS   | Client p50 | Client p95 | Client p99 | True Srv p99 | HeapDelta | GenCPU | MaxLoopLag
------------------------------------+---------+------------+------------+------------+--------------+-----------+--------+-----------
1. Unbounded Body Store (HEAVY)     |  2937.6 |     7.39ms |    13.91ms |    15.63ms |       1.72ms | + 121.4 MB | 110.4% |    18.7ms
2. Live Sort Sim (EXAGGERATED)      |  9384.2 |     2.12ms |     4.90ms |     5.85ms |       1.93ms | +   0.5 MB | 111.6% |    12.0ms
3. Lean CSV Stream (CLI -n -l)      | 16161.6 |     1.28ms |     2.12ms |     4.20ms |       1.48ms |   -8.7 MB | 198.3% |    10.6ms

Simulation summary: Switching from Mode 1 (unbounded body retention) -&gt; Mode 3 (lean CSV) boosted RPS 2937.6 -&gt; 16161.6 (5.50x) and cut fake client p99 15.63ms -&gt; 4.20ms (3.72x lower), while True Server p99 stayed ~1.48ms.
Generated lean CSV log size for 900 samples: 42.2 KB (vs +121.4 MB retained in RAM by Mode 1).</div>

<p>Stare at the <strong><code>True Srv p99</code></strong> column versus <strong><code>Client p99</code></strong> and <strong><code>HeapDelta</code></strong> in this simulation:</p>
<ul>
  <li>The LabFlow server stayed completely calm across all three modes — its true server-side <code>p99</code> was <strong><code>1.48–1.93 ms</code></strong>!</li>
  <li>Yet in Mode 1 (unbounded body buffering and JSON formatting), the Node load generator choked (<code>HeapDelta = +121.4 MB</code> for 900 requests, <code>MaxLoopLag = 18.7 ms</code>), reporting a fake <strong><code>Client p99 = 15.63 ms</code></strong> and collapsing throughput to <strong><code>2,937.6 RPS</code></strong>.</li>
  <li>Switching to Mode 3 (lean CSV streaming, analogous to <code>jmeter -n -l results.jtl</code>) boosted simulated throughput by <strong>5.50&times;</strong> (<code>2,937.6 &rarr; 16,161.6 RPS</code>), slashed fake client <code>p99</code> by <strong>3.72&times;</strong> (<code>15.63 &rarr; 4.20 ms</code>), and wrote only <strong><code>42.2 KB</code></strong> to disk instead of holding <code>+121.4 MB</code> in RAM (the negative <code>-8.7 MB</code> delta reflects GC freeing earlier memory while the lean writer retained virtually nothing). Again, these ratios come from our Node simulation — in real JMeter, exact overhead depends on payload size, listener config, and JVM heap, but the measurement distortion mechanism is the same.</li>
</ul>

<table>
<thead>
<tr><th>JMeter Listener</th><th>Resource Cost</th><th>When Allowed?</th><th>What to Do Before a Load Run</th></tr>
</thead>
<tbody>
<tr><td><code>View Results Tree</code></td><td>High in GUI (buffers bodies &amp; Swing tree; capped at <code>500</code> samples by default via <code>view.results.tree.max_results=500</code>, unbounded RAM if set to <code>0</code>)</td><td>GUI debugging with 1–2 threads only</td><td><strong>Right-click &rarr; Disable</strong> (or delete) before saving <code>.jmx</code> for CLI!</td></tr>
<tr><td><code>View Results in Table</code> / <code>Graph Results</code></td><td>High (Swing UI + unbounded RAM — retains every sample row)</td><td>Tiny smoke checks only</td><td><strong>Disable / delete</strong>; use the post-run HTML Dashboard instead.</td></tr>
<tr><td><code>Aggregate Report</code> / <code>Summary Report</code></td><td>Medium in GUI (live Swing table &amp; stat aggregation)</td><td>Small quick sanity checks</td><td><strong>Disable</strong> before saving <code>.jmx</code>; <code>-l results.jtl</code> + <code>-e -o</code> computes the exact same table offline.</td></tr>
<tr><td><code>-l results.jtl</code> (CSV) / <code>Simple Data Writer</code></td><td>Very Low (buffered CSV)</td><td><strong>Every real load test</strong></td><td>Default choice; avoid XML format and avoid logging response bodies unless saving errors only.</td></tr>
<tr><td><code>Backend Listener</code> (InfluxDB / Graphite)</td><td>Low (async batched metrics; still runs in CLI <code>-n</code>)</td><td>Real-time Grafana dashboards during long runs</td><td>Use async queue + safe flush intervals so it never blocks samplers.</td></tr>
</tbody>
</table>

<h3>5. Reading <code>.jtl</code> logs and the HTML Report Dashboard: APDEX, TTFB, and the CI exit-code-0 trap (Demo 3)</h3>
<p>After your CLI run finishes (<code>jmeter -n -t plan.jmx -l labflow-run.jtl -e -o html-report/</code>), JMeter leaves behind two precious artifacts: the raw <code>.jtl</code> CSV log and the interactive <strong>HTML Report Dashboard</strong> (open <code>html-report/index.html</code> in any browser). To read that dashboard like a senior engineer instead of just screenshotting colorful graphs, you must understand three hidden details:</p>

<ol>
  <li><strong><code>elapsed</code> vs. <code>Latency</code> (TTFB) vs. <code>Connect</code> in <code>.jtl</code>:</strong> Every row of a standard CSV <code>.jtl</code> file has 17 columns. Beginners often confuse <code>elapsed</code> and <code>Latency</code>:
    <ul>
      <li><code>Connect</code>: time to establish the TCP (+ TLS) handshake (ms). With Keep-Alive on, this is <code>&gt; 0</code> on the first request and <code>0</code> on reused sockets!</li>
      <li><code>Latency</code>: time until the <strong>first byte</strong> of the response arrives (<strong>TTFB — Time To First Byte</strong>).</li>
      <li><code>elapsed</code>: <strong>total</strong> time until the <strong>last byte</strong> of the response finishes downloading. When a server streams a large CSV export or huge JSON payload, <code>Latency</code> can be tiny (<code>6 ms</code>) while <code>elapsed</code> is 8&times; larger (<code>50 ms</code>)!</li>
    </ul>
  </li>
  <li><strong>The APDEX default-threshold trap:</strong> At the very top of JMeter&#39;s HTML Dashboard sits the <strong>APDEX (Application Performance Index)</strong> score from <code>0.000</code> to <code>1.000</code>, calculated as <code>(Satisfied + Tolerating / 2) / Total</code> (failed requests count as Frustrated = <code>0</code>). By default, JMeter sets <strong><code>T = 500 ms</code> (Satisfied)</strong> and <strong><code>F = 1,500 ms</code> (Tolerated)</strong>! For a fast internal API whose SLO is <code>p95 &lt; 80 ms</code>, a 450 ms response still scores a perfect <code>1.000</code> Satisfied under JMeter defaults — making a degraded API look &quot;green&quot; to management! You must override those thresholds in <code>user.properties</code> (or via <code>-J</code>):</li>
</ol>

<pre><code class="language-properties"><span class="tok-comment"># jmeter/user.properties — override JMeter HTML Dashboard APDEX defaults (illustration)</span>
jmeter.reportgenerator.apdex_satisfied_threshold=100
jmeter.reportgenerator.apdex_tolerated_threshold=300
<span class="tok-comment"># Match your SLO percentiles (JMeter defaults to 90, 95, 99)</span>
aggregate_rpt_pct1=90
aggregate_rpt_pct2=95
aggregate_rpt_pct3=99</code></pre>

<ol start="3">
  <li><strong>The CI exit-code-0 trap (biggest surprise coming from k6!):</strong> In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>, k6 automatically returned a non-zero exit code when any <code>threshold</code> failed, turning your GitHub Actions PR check red. <strong>Apache JMeter CLI does NOT fail with a non-zero exit code when HTTP requests return 500 or Response Assertions fail!</strong> As long as JMeter itself finished executing the test plan without crashing, <code>jmeter -n</code> exits <strong><code>0</code></strong>!</li>
</ol>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Steps, exit codes, and the flag that hides failure</a>: CI runners only know a step failed when the command returns a non-zero exit code. Because <code>jmeter -n</code> returns <code>0</code> even with 100% failed assertions, every serious CI pipeline adds a post-run parser step (reading <code>.jtl</code> or <code>html-report/statistics.json</code>, or using a runner like Taurus / Jenkins Performance Plugin) that explicitly exits <code>1</code> when <code>Error%</code> or <code>p95</code> violates your SLO.</p></div>

<h4>Demo 3: Generating a real 17-column <code>.jtl</code> CSV, computing the HTML Dashboard tables, and gating CI</h4>
<p>In <code>chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code>, we run 12 simulated JMeter threads against a live 3-endpoint LabFlow server (<code>127.0.0.1:19723</code>): fast <code>GET /api/rooms</code>, chunked-streaming <code>GET /api/reports/export</code> (fast TTFB ~5 ms, then the server intentionally generates and streams chunks over ~40 ms via <code>setInterval</code>), and <code>POST /api/bookings</code> (occasional HTTP 500 DB lock timeout + tail latency). The script writes a real JMeter-format <code>labflow-run.jtl</code> file, then parses it exactly like <code>jmeter -g labflow-run.jtl -o html-report/</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs (APDEX &amp; CI SLO gate excerpt)</span>
let satisfied = 0, tolerating = 0;
for (const x of list) {
  if (!x.success) continue; <span class="tok-comment">// Failed samples always count as Frustrated (0 points)</span>
  if (x.elapsed &lt;= apdexT) satisfied++;
  else if (x.elapsed &lt;= apdexF) tolerating++;
}
const apdex = (satisfied + tolerating / 2) / list.length;

<span class="tok-comment">// CI gate fixing JMeter&#39;s exit-code-0 trap</span>
if (bookings.errPct &gt; SLO_ERROR_MAX_PCT) breaches.push(...);
if (bookings.p95 &gt; SLO_P95_MAX_MS) breaches.push(...);</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, target <code>127.0.0.1:19723</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19723
Simulating: jmeter -n -t labflow-plan.jmx -l labflow-run.jtl -e -o html-report/

=== PART A: RAW .JTL CSV FILE (FIRST 4 SAMPLES) ===
timeStamp,elapsed,label,responseCode,responseMessage,threadName,dataType,success,failureMessage,bytes,sentBytes,grpThreads,allThreads,URL,Latency,IdleTime,Connect
1798369832201,14,GET /api/rooms,200,OK,LabFlow Users 1-1,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,14,0,2
1798369832203,14,GET /api/rooms,200,OK,LabFlow Users 1-2,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,14,0,2
1798369832203,13,GET /api/rooms,200,OK,LabFlow Users 1-3,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,13,0,2
1798369832203,13,GET /api/rooms,200,OK,LabFlow Users 1-4,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,13,0,2

=== PART B: HTML DASHBOARD — STATISTICS TABLE (FROM labflow-run.jtl) ===
Label                   | Samples | KO | Error% | Avg(ms) | Min | Max | 90th | 95th | 99th | AvgTTFB | Throughput
------------------------+---------+----+--------+---------+-----+-----+------+------+------+---------+-----------
GET /api/rooms          |      60 |  0 |  0.00% |     7.0 |   4 |  14 |   13 |   13 |   14 |   7.0ms |  102.4/s
GET /api/reports/export |      36 |  0 |  0.00% |    49.8 |  46 |  54 |   53 |   53 |   54 |   6.1ms |   61.4/s
POST /api/bookings      |      60 |  4 |  6.67% |    36.4 |  14 | 127 |  116 |  125 |  127 |  36.4ms |  102.4/s
Total                   |     156 |  4 |  2.56% |    28.1 |   4 | 127 |   53 |  116 |  126 |  18.1ms |  266.2/s

=== PART C: APDEX TRAP (DEFAULT T=500ms/F=1500ms vs STRICT T=100ms/F=300ms) ===
Label                   | APDEX (Default 500/1500ms) | APDEX (Strict 100/300ms)
------------------------+----------------------------+-------------------------
GET /api/rooms          |                      1.000 |                   1.000
GET /api/reports/export |                      1.000 |                   1.000
POST /api/bookings      |                      0.933 |                   0.867
Total                   |                      0.974 |                   0.949

=== PART D: CI QUALITY GATE (FIXING JMETER EXIT-CODE-0 TRAP) ===
Raw jmeter -n exit code: 0 (JMeter finished normally despite failed samplers!)
SLO Gate Verdict: FAIL (CI script exits 1)
  - BREACH: POST /api/bookings Error% 6.67% &gt; 1%
  - BREACH: POST /api/bookings p95 125ms &gt; 80ms</div>

<p>Look at how clearly every piece of JMeter&#39;s reporting clicks into place in that output:</p>
<ul>
  <li><strong>Part A (<code>.jtl</code> columns):</strong> On the very first sample per thread, <code>Connect = 2</code> ms (TCP handshake); subsequent kept-alive requests drop <code>Connect</code> to <code>0</code>.</li>
  <li><strong>Part B (<code>AvgTTFB</code> vs. <code>Avg(ms)</code>):</strong> Look at <code>GET /api/reports/export</code> — <code>AvgTTFB = 6.1 ms</code> while total <code>Avg(ms) = 49.8 ms</code> (8&times; higher!). That gap (<code>~44 ms</code>) is the time spent <strong>generating and transferring the response body</strong> (in this demo, the server intentionally streams chunks via <code>setInterval</code>). In production, streaming rows from a slow DB cursor can also produce small TTFB and large <code>elapsed</code> — so you must measure server-side to tell whether the delay is DB, application code, or network!</li>
  <li><strong>Part C (The APDEX illusion):</strong> Under JMeter&#39;s default <code>500/1500 ms</code> thresholds, <code>POST /api/bookings</code> scored a shiny <strong><code>0.933</code></strong> (and overall <code>Total = 0.974</code>) even though <strong><code>6.67%</code> of bookings crashed with HTTP 500</strong> and <code>p95</code> hit <code>125 ms</code>! Tightening APDEX to <code>100/300 ms</code> immediately exposed the degradation (<code>0.867</code>).</li>
  <li><strong>Part D (CI Quality Gate):</strong> Raw <code>jmeter -n</code> exited <code>0</code>; our 10-line SLO gate caught both breaches and failed the pipeline cleanly.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing CI green because <code>jmeter -n</code> returned exit code <code>0</code>.</strong> Never drop <code>jmeter -n -t plan.jmx -l results.jtl</code> alone into GitHub Actions or Jenkins and assume a green checkmark means your API passed its SLO. Always follow it with a step that parses <code>results.jtl</code> (or <code>html-report/statistics.json</code>) and exits non-zero on any <code>Error%</code> or <code>p95</code>/<code>p99</code> breach.</p></div>

<div class="note-ct"><strong>Connecting this to <code>cuongthai.com</code> and your upcoming OJT:</strong> For your own single-VPS stack (<code>cuongthai.com</code> on 6 GB RAM) and personal LabFlow repo, Grafana k6 stays faster to write and cleaner to diff in Git. Yet when you enter OJT at FPT Software or join a banking/enterprise Java team, QA teams very often hand developers an existing JMeter <code>.jmx</code> suite. Now you will not panic or blindly click &quot;Start&quot; in the GUI: you will inspect the Thread Group (Loop Count vs. Duration, Closed vs. Open), disable every <code>View Results Tree</code>, run <code>jmeter -n -t ... -l ... -e -o ...</code> from a separate machine, check <code>Latency</code> vs. <code>elapsed</code>, and enforce a real SLO exit-code gate.</div>

<h3>6. &quot;What if…?&quot; scenarios, real incidents, and the attacker&#39;s angle</h3>

<h4>Three &quot;What if…?&quot; situations you will meet in real teams</h4>
<ul>
  <li><strong>What if a QA engineer leaves <code>View Results Tree</code> enabled inside <code>plan.jmx</code>, thinking CLI <code>-n</code> ignores it?</strong> In CLI <code>-n</code> mode there is no Swing visualizer, so <code>View Results Tree</code> does <strong>not</strong> draw a tree and does <strong>not</strong> hold a visual result tree in RAM. However, it still burns disk I/O and CPU if someone configured a <em>Filename</em> on it to write samples/response data (especially XML) to disk — and non-GUI listeners like <code>Backend Listener</code> still run in CLI mode! Always explicitly <em>disable</em> or <em>remove</em> debug listeners before committing <code>.jmx</code> so no hidden file logger surprises you later.</li>
  <li><strong>What if you run 2,000 classic JMeter threads on a small laptop or 2 GB container with default heap (<code>-Xmx1g</code>)?</strong> Each classic JVM thread allocates native stack space (commonly ~1 MB default) plus HTTP client buffers and variables. The JVM either thrashes in nonstop GC pauses (faking 3-second API spikes) or crashes outright with <code>java.lang.OutOfMemoryError: Java heap space</code> or <code>unable to create native thread</code>. Fix: monitor load-generator CPU/RAM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>), raise <code>HEAP</code> appropriately on a dedicated load VM, or split across multiple JMeter worker nodes.</li>
  <li><strong>What if your HTML Dashboard shows a suspiciously tiny throughput and huge empty gaps in &quot;Transactions Per Second&quot;?</strong> Check two things immediately: (1) did you accidentally append to a stale <code>.jtl</code> file from an earlier run? (2) did your Thread Group finish a small fixed <code>Loop Count</code> early during a long <code>Ramp-up</code> (just like Demo 1 Part A)?</li>
</ul>

<h4>Real-world incidents and production lessons</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> Both high-profile launches suffered severe overload when opening to real-world traffic waves. As a general load-testing takeaway — independent of those specific outages and regardless of whether your team uses JMeter, k6, or Gatling — running a Closed-model Thread Group with too few active overlapping threads, or trusting a forgiving default APDEX score without checking tail percentiles and errors, can create dangerous false confidence before launch day.</li>
  <li><strong>Lesson from <code>cuongthai.com</code> (10/10/2026 &amp; VPS OOM exit 137):</strong> Running local tests while accidentally pointing at production R2 storage left 98 test files on the production bucket and sent real emails to fake addresses; and running heavy builds on the same 6 GB VPS triggered Linux OOM killer (<code>exit 137</code>). In JMeter, the exact same two disasters happen when someone forgets to change a hardcoded production domain in <code>HTTP Request Defaults</code>, puts real customer emails in <code>CSV Data Set Config</code>, or runs JMeter right on the application VPS. Always parameterize <code>-Jhost</code> with a safe default (<code>127.0.0.1</code>), use synthetic sandbox test data, and run JMeter on a separate machine (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>).</li>
</ul>

<h4>The attacker&#39;s angle: secrets inside <code>.jmx</code>/<code>.jtl</code> and exposed JMeter RMI</h4>
<ul>
  <li><strong>Angle 1 — Credential and PII leaks in <code>.jmx</code> XML and <code>.jtl</code> logs:</strong> Because <code>.jmx</code> plans are plain text XML, testers often paste live Bearer tokens, Basic Auth headers, database passwords (for JDBC samplers), or production CSV user lists straight into the GUI — and then commit <code>plan.jmx</code> to Git or email raw XML <code>.jtl</code> files containing full customer JSON responses! <strong>How to defend:</strong> never store secrets in <code>.jmx</code> (inject them at runtime via <code>-Jtoken=...</code> or environment variables), keep <code>.jtl</code> in lean CSV mode without response bodies, add <code>*.jtl</code> to <code>.gitignore</code>, and use strictly synthetic test accounts (review credential hygiene in <a href="/courses/web-security">Web Security</a>).</li>
  <li><strong>Angle 2 — Unsecured JMeter distributed RMI (<code>jmeter-server</code>) and unauthorized load firing:</strong> JMeter&#39;s distributed mode (<code>-R</code>) uses Java RMI to accept remote test plans from a controller. If a <code>jmeter-server</code> node is accidentally left exposed on a public IP without TLS/firewall rules (modern JMeter enforces RMI SSL by default, but people set <code>server.rmi.ssl.disable=true</code> out of laziness!), an attacker can hijack your load VM to launch HTTP floods against third-party sites (you will study DDoS mechanics in depth in <a href="/courses/ddos-protection">DDoS Protection</a>). <strong>How to defend:</strong> keep RMI SSL enabled, bind JMeter workers inside a private subnet/VPN only, shut down worker VMs right after testing, and only load-test systems with explicit written authorization (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
</ul>

<h3>7. How companies run JMeter in practice</h3>
<p>Mature enterprise QA and backend teams treat JMeter plans with the same engineering discipline as application code — never as ad-hoc GUI clicks on someone&#39;s laptop:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameterized <code>.jmx</code> in Git, Zero Heavy Listeners</div><div class="lz-nsub">Every host, port, thread count, ramp-up, and duration uses <code>&#36;{__P(...)}</code>. All <code>View Results Tree</code> / table listeners are disabled before pull-request review.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Approved Test Plan &amp; Staging Smoke Check</div><div class="lz-nsub">Run a 1–2 thread smoke pass on approved staging first to confirm auth tokens, CSV data rows, and assertions pass before unleashing full load.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Headless CLI <code>-n</code> on a Dedicated Load VM</div><div class="lz-nsub">Execute <code>jmeter -n -t plan.jmx -l run-ts.jtl -e -o report-ts/</code> with tuned <code>HEAP</code>, watching generator CPU/RAM alongside backend USE/RED dashboards.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Automated CI SLO Gate &amp; Archived HTML Report</div><div class="lz-nsub">Parse <code>run-ts.jtl</code> (or <code>statistics.json</code>) to exit non-zero on SLO breaches, and upload the HTML Dashboard folder as a CI artifact for before/after tech-lead review.</div></div></div>
</div>

<p>In the next lessons of Chapter 5, you will see how Java/Spring Boot teams write code-first JVM simulations with <strong>Gatling</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>), benchmark single endpoints in seconds with <strong>quick CLI tools</strong> like <code>wrk</code>/<code>autocannon</code>/<code>vegeta</code>/<code>Locust</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>), synthesize everything into a <strong>tool selection decision table</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a>), and apply it in <strong>Lab 5</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lesson 5.5</a>).</p>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why shouldn&#39;t you run a JMeter load test in GUI mode, and which command flags do you use instead?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> JMeter&#39;s Swing GUI is only for creating and debugging plans with 1–2 threads. Under real load, GUI rendering and listeners like <code>View Results Tree</code> consume huge CPU and JVM heap memory, causing GC pauses that inflate client-side latency and cap throughput — turning the load generator into the bottleneck. For actual runs, I disable heavy listeners and run headless CLI mode: <code>jmeter -n -t plan.jmx -l results.jtl -e -o html-report</code>.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;If I switch to <code>-n</code> CLI mode, can I leave <code>View Results Tree</code> enabled in the <code>.jmx</code> file?&quot; (Answer: In <code>-n</code> mode there is no Swing visualizer, so <code>View Results Tree</code> does not render or keep a visual result tree in RAM; however, if it has a filename configured it still burns disk I/O and CPU writing samples/XML to disk — while non-GUI listeners like <code>Backend Listener</code> always run — so you should still disable debug listeners before committing <code>.jmx</code>.)</li>
      <li><em>Common mistake:</em> Saying &quot;GUI mode only supports 10 users&quot; (false — GUI lets you enter 1,000 threads, it just silently ruins your measurements and crashes with OOM).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1–2 yrs] &quot;A QA teammate configured <code>Threads = 100</code>, <code>Ramp-up = 60s</code>, <code>Loop Count = 3</code> and reported the API handled 100 concurrent users smoothly. What do you check first?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> I open the HTML Dashboard&#39;s <strong>Active Threads Over Time</strong> chart. If 3 loops finish in 5 seconds while threads are staggered across 60 seconds, early threads terminate long before late threads start — so true concurrency peaks at only ~8–9 threads (<code>100 / 60 &times; 5 &approx; 8.3</code>) instead of 100! To maintain true steady-state concurrency, I switch <code>Loop Count</code> to <strong>Infinite</strong> and set a fixed <strong>Duration</strong> via the Thread Group Scheduler (plus verify whether an Open arrival rate is needed instead of a Closed Thread Group).</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why not just set <code>Ramp-up = 0</code> so all 100 start together?&quot; (Answer: <code>Ramp-up = 0</code> creates an artificial thundering-herd spike at <code>t = 0</code> that overwhelms cold pools and skews startup percentiles, as Demo 1 proved.)</li>
      <li><em>Common mistake:</em> Assuming <code>Threads = 100</code> always guarantees 100 simultaneous in-flight requests regardless of loop count and think time.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2–3 yrs] &quot;In a JMeter HTML Dashboard, <code>GET /api/reports/export</code> shows <code>Latency (Avg) = 6 ms</code>, <code>Elapsed (Avg) = 50 ms</code>, and <code>APDEX = 0.97</code>, while our CI job exited 0 even though <code>POST /api/bookings</code> had 6% HTTP 500s. Explain all three.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> (1) <code>Latency</code> is TTFB (first byte arrived in 6 ms), while <code>Elapsed</code> is full response completion (50 ms) — the 44 ms gap is body generation and transfer time (which could be network transfer, chunked serialization, or streaming from a slow DB cursor, so you must measure server-side to tell whether it is DB, app, or network). (2) Default APDEX uses forgiving thresholds (<code>T = 500 ms, F = 1,500 ms</code>), masking slowness on fast APIs until you tighten <code>apdex_satisfied_threshold</code> in <code>user.properties</code>. (3) <code>jmeter -n</code> exits <code>0</code> whenever JMeter itself finishes cleanly even if assertions fail — so CI must run a post-step parsing <code>.jtl</code> or <code>statistics.json</code> to exit non-zero on SLO breaches.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why does <code>Connect</code> in <code>.jtl</code> show <code>2 ms</code> on the first row and <code>0 ms</code> on later rows?&quot; (Answer: HTTP Keep-Alive reused the established TCP socket, so no new TCP handshake was needed.)</li>
      <li><em>Common mistake:</em> Treating JMeter&#39;s <code>Latency</code> column as total response time, or assuming JMeter CLI automatically fails CI builds like k6 thresholds.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ yrs] &quot;Your team inherited a 5-year-old enterprise JMeter suite for a Java/PostgreSQL platform. During a 500-thread run, JMeter reports <code>p99 = 1,800 ms</code> while APM/Prometheus on the server shows <code>p99 = 45 ms</code>. How do you diagnose and modernize the setup?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> A 40&times; gap between client-side and server-side <code>p99</code> points immediately to either the network path (proxy/NAT/WAF) or a <strong>saturated JMeter load generator</strong>. I check generator CPU, JVM GC logs, heap sizing (<code>-Xmx</code>), thread count vs. OS limits, and audit the <code>.jmx</code> for hidden enabled listeners or expensive Groovy/BeanShell scripts. Short-term: strip heavy listeners, switch to CLI <code>-n -l</code> with CSV, tune JVM heap, replace closed-loop throttling with Open Model Thread Group where appropriate, and add a CI SLO parser gate. Long-term: evaluate whether migrating HTTP suites to Git-friendly code-based tools (k6 or Gatling) makes sense while keeping JMeter only for non-HTTP legacy protocols like JDBC/JMS.</li>
      <li><em>Follow-up &quot;Why?&quot;:</em> &quot;Why is BeanShell PostProcessor a classic JMeter performance killer compared to JSR223 + Groovy?&quot; (Answer: BeanShell interprets scripts slowly per sample without compilation caching, whereas JSR223 with Groovy and compiled script caching runs orders of magnitude faster on the JVM.)</li>
      <li><em>Common mistake:</em> Scaling up backend servers or adding DB indexes before checking why server-side <code>p99</code> was already 45 ms.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Expose the Ramp-up &amp; Loop Count trap (Demo 1):</strong> Run <code>node chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code>. Note the <code>Active Threads</code> timeline in Part A Row 2 (<code>[5, 9, 9, ...]</code>). Temporarily increase <code>LOOPS_PER_THREAD</code> from <code>6</code> to <code>30</code>, re-run, and watch <code>Active Threads</code> climb much closer to <code>NUM_THREADS = 40</code> (remember to restore <code>6</code> afterward). Also compare Closed vs. Open RPS in Part B.</li>
  <li><strong>Measure Heavy Listener distortion on your machine (Demo 2):</strong> Run <code>node chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code>. Record the RPS gain, fake <code>Client p99</code> drop, and <code>HeapDelta</code> between Mode 1 (<code>Unbounded Body Store</code>) and Mode 3 (<code>Lean CSV Stream</code>) while confirming <code>True Srv p99</code> barely moved. Temporarily double <code>PAYLOAD_RECORDS</code> from <code>260</code> to <code>520</code> (~106 KB response), re-run, and watch Mode 1&#39;s RAM growth double while Mode 3 stays flat (restore <code>260</code> afterward).</li>
  <li><strong>Inspect a real 17-column <code>.jtl</code> file and test SLO gates (Demo 3):</strong> Run <code>node chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code>. Open the generated file <code>chay/perf-5-1-jmeter/labflow-run.jtl</code>, locate one <code>GET /api/reports/export</code> line, and verify directly in the raw CSV that column 2 (<code>elapsed</code>) is much larger than column 15 (<code>Latency</code>). Then tighten <code>APDEX_T_STRICT_MS</code> from <code>100</code> to <code>40</code> (to see APDEX drop further) and raise <code>SLO_P95_MAX_MS</code> from <code>80</code> to <code>150</code>, re-run, and watch the <code>p95</code> breach disappear while the <code>Error%</code> breach still keeps the CI gate at <code>FAIL</code> (restore original values afterward).</li>
  <li><strong>Update your LabFlow <code>perf-log.md</code>:</strong> Open <code>perf-log.md</code> (created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) and add a short section <strong>Lesson 5.1 — JMeter Audit Checklist</strong> listing the 5 checks you will run before executing any QA team&#39;s <code>.jmx</code> file (disable heavy listeners, check Loop Count vs. Duration, verify Closed vs. Open model, parameterize <code>-Jhost</code> to staging, add a CI exit-code gate on <code>.jtl</code>).</li>
</ol>
<p><strong>Done when:</strong> all three scripts in <code>chay/perf-5-1-jmeter/</code> finish cleanly on your machine, you have verified <code>elapsed &gt; Latency</code> directly inside <code>labflow-run.jtl</code>, reproduced higher RAM bloat when doubling <code>PAYLOAD_RECORDS</code> in Demo 2, and added the 5-point JMeter audit checklist to <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Test Plan (<code>.jmx</code>)</span><span class="v">JMeter&#39;s root XML configuration tree defining Thread Groups, Config Elements, Samplers, Timers, Assertions, and Listeners.</span></div>
<div class="kv"><span class="k">Thread Group</span><span class="v">The workload controller defining virtual user threads, ramp-up period, and loop count or duration; classic Thread Group is Closed-model (1 JVM thread per user).</span></div>
<div class="kv"><span class="k">Sampler</span><span class="v">A single request action sent to the target system (HTTP Request, JDBC Request, SOAP, JMS) that produces one timed sample result.</span></div>
<div class="kv"><span class="k">Listener</span><span class="v">A JMeter component that records or displays sample results; heavy GUI listeners like <code>View Results Tree</code> distort metrics and must be disabled in load runs.</span></div>
<div class="kv"><span class="k">CLI / Non-GUI Mode (<code>-n</code>)</span><span class="v">Headless command-line execution (<code>jmeter -n -t ... -l ... -e -o ...</code>) mandatory for accurate load tests and CI automation.</span></div>
<div class="kv"><span class="k"><code>.jtl</code> Log File</span><span class="v">JMeter&#39;s 17-column CSV sample log recording <code>elapsed</code> (total time), <code>Latency</code> (TTFB), <code>Connect</code>, status codes, bytes, and active thread counts.</span></div>
<div class="kv"><span class="k">APDEX</span><span class="v">Application Performance Index (<code>0–1</code>) shown on JMeter&#39;s HTML Dashboard using Satisfied (<code>T</code>) and Tolerated (<code>F</code>) thresholds — defaults (<code>500/1500 ms</code>) are too loose for fast APIs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Know JMeter because enterprises live on it:</strong> Born in <strong>1998</strong> on the JVM, Apache JMeter dominates QA teams and multi-protocol enterprise testing (HTTP, JDBC, SOAP, JMS), so reading a <code>.jmx</code> tree fluently is a practical career skill.</li>
  <li><strong>Audit Thread Groups carefully:</strong> Avoid <code>ramp_time = 0</code> (thundering herd), avoid pairing long ramp-ups with small fixed loop counts (use <strong>Infinite + Duration</strong> instead), and remember classic Thread Group is Closed-model (self-throttles during stalls) unless you use Open Model Thread Group.</li>
  <li><strong>GUI to author, CLI <code>-n</code> to run:</strong> Never run real load tests in the desktop GUI; always execute headless with <code>jmeter -n -t plan.jmx -l results.jtl -e -o html-report</code>, clean old output files first, and size JVM <code>HEAP</code> cleanly.</li>
  <li><strong>Kill heavy listeners before every run:</strong> In Demo 2&#39;s Node.js simulation, switching from unbounded body retention (Mode 1) to lean CSV streaming (Mode 3) boosted throughput <strong>5.50&times;</strong>, cut fake client <code>p99</code> <strong>3.72&times;</strong>, and shrank <code>+121.4 MB</code> of retained RAM to a <code>42.2 KB</code> log file on an untouched server — showing why you must disable GUI debug listeners in real JMeter runs too.</li>
  <li><strong>Read the HTML Dashboard with critical eyes:</strong> Separate <code>Latency</code> (TTFB) from <code>elapsed</code> (total download time), and tighten APDEX thresholds in <code>user.properties</code> so default <code>500/1500 ms</code> windows do not hide slow endpoints.</li>
  <li><strong>Fix the CI exit-code-0 trap and protect secrets:</strong> Wrap <code>jmeter -n</code> with a <code>.jtl</code> SLO gate that exits <code>1</code> on breaches, parameterize hosts/tokens via <code>-J</code> instead of hardcoding them into XML, and never leave JMeter RMI exposed on public networks.</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache JMeter Official Documentation</span><span class="lc-sub">Reference for Test Plan elements, Best Practices (GUI vs. CLI -n, disabling heavy listeners), CSV .jtl columns, and the HTML Report Dashboard generator.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Compare k6&#39;s developer-first JavaScript scripts, Open/Closed executors, and non-zero threshold exit codes directly against JMeter&#39;s .jmx workflow.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Gatling Official Documentation</span><span class="lc-sub">Preview the other major JVM load-testing tool (code-first Java/Kotlin/Scala simulations) that we explore next in Lesson 5.2.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Official reference for ab used in Demo 1 as a clean low-concurrency baseline check against the LabFlow target server.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why client-side load numbers must always be paired with server-side Golden Signals so generator overhead never fools your team.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:http, node:child_process fork, and node:perf_hooks monitorEventLoopDelay powering all three live demos in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · JMeter, Gatling và các công cụ khác</span>
<h2>Apache JMeter: đọc hiểu Test Plan của doanh nghiệp, chỉnh Thread Group, gỡ bỏ Listener nặng và đọc đúng Báo cáo HTML</h2>
<p class="lead">Bạn vừa dành trọn Chương 3 và Chương 4 để viết kịch bản tạo tải gọn gàng bằng JavaScript với Grafana k6 — rồi ngay ngày đầu đi thực tập OJT hoặc vào dự án doanh nghiệp, anh trưởng nhóm QA đưa bạn một tệp XML <code>.jmx</code> dài 900 dòng và nói: <em>&quot;Đây là kịch bản Apache JMeter cho đợt phát hành này, em chạy trên staging rồi xem hộ anh sao p99 nhảy cao nhé.&quot;</em> Ra đời từ năm <strong>1998</strong>, Apache JMeter vẫn là công cụ load test phổ biến nhất trong các ngân hàng, công ty outsourcing và đội QA trên toàn cầu. Học xong bài này, bạn sẽ đọc hiểu cây thành phần <code>.jmx</code> như đọc bản đồ, chứng minh chạy thật cách thời gian tăng tốc (ramp-up) của Thread Group, bộ giữ nhịp throughput và mô hình Đóng/Mở làm đổi hành vi tải, nắm luật vàng <strong>GUI chỉ để soạn, dòng lệnh <code>-n</code> mới để chạy</strong>, quan sát qua một mô phỏng Node.js chạy thật cách công việc listener nặng không giới hạn phía máy phát thổi phồng giả <code>p99</code> lên 3,7 lần và ngốn ~121 MB RAM trên cùng một server không đổi, đồng thời tự đọc tệp <code>.jtl</code>, Báo cáo HTML (APDEX, TTFB vs. tổng thời gian) và vá bẫy mã thoát 0 khét tiếng của JMeter trong CI.</p>

<h3>1. Vì sao Apache JMeter (1998) vẫn thống trị ở doanh nghiệp và đội QA</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong>, nhưng lần này quán đã mở thành chuỗi toàn quốc có hẳn phòng kiểm định chất lượng (QA) riêng. Ở Chương 3–4, Grafana k6 giống một ứng dụng bảng kiểm gọn nhẹ tích hợp ngay trong sổ công thức của đầu bếp — nhanh, viết bằng code, lưu chung trên Git. Còn <strong>Apache JMeter</strong> giống <strong>bảng điều khiển kiểm định công nghiệp có mặt trong nhà máy từ năm 1998</strong>: nhìn nặng nề hơn, soạn bằng giao diện máy bàn và lưu thành tệp XML, nhưng hầu như tập đoàn nào cũng đã cài sẵn, đội QA thuộc lòng từng nút bấm, và nó cắm được vào gần như mọi loại máy móc lẫn giao thức mà hệ thống doanh nghiệp sử dụng.</p>

<p>Ra đời năm <strong>1998</strong> dưới mái nhà <strong>Apache Software Foundation</strong>, Apache JMeter là ứng dụng thuần Java chạy trên <strong>JVM (Java Virtual Machine — máy ảo Java)</strong>. Dù các công cụ thiên về lập trình viên như k6 (2017, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a>) hay Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>) phát triển rất mạnh, bạn gần như chắc chắn sẽ chạm mặt JMeter khi đi OJT ở FPT Software, làm dự án outsourcing, ngân hàng/fintech hoặc phối hợp với đội QA vì bốn lý do rất thực tế:</p>
<ul>
  <li><strong>Hỗ trợ đa giao thức có sẵn:</strong> Ngoài HTTP/HTTPS REST API, JMeter bắn tải thẳng được vào <strong>JDBC</strong> (truy vấn SQL trực tiếp tới PostgreSQL/Oracle/MySQL), dịch vụ web <strong>SOAP/XML</strong>, hàng đợi tin nhắn <strong>JMS</strong>, <strong>FTP</strong>, <strong>LDAP</strong>, máy chủ thư SMTP/IMAP và TCP thuần — những giao thức các hệ thống doanh nghiệp lâu năm vẫn chạy hằng ngày.</li>
  <li><strong>Soạn kịch bản không cần viết code cho đội QA:</strong> Kỹ sư QA hoặc kiểm thử hiệu năng không chuyên viết JavaScript hay Go mỗi ngày vẫn dựng được cây kịch bản phức tạp bằng giao diện kéo-thả Java Swing, gắn bước kiểm tra (Assertion), đọc dữ liệu CSV, thậm chí thu lại thao tác trình duyệt qua proxy <strong>HTTP(S) Test Script Recorder</strong> có sẵn.</li>
  <li><strong>Hệ sinh thái hơn 25 năm cực lớn:</strong> Hàng nghìn tài liệu, kho mở rộng JMeter Plugins Manager, tích hợp sẵn trong Jenkins/Azure DevOps và các dịch vụ chạy cloud thương mại (như BlazeMeter) khiến doanh nghiệp đang giữ cả kho tệp <code>.jmx</code> sẵn có — họ sẽ không bỏ đi viết lại trong một sớm một chiều.</li>
  <li><strong>Báo cáo HTML Dashboard dựng sẵn không cần máy chủ phụ:</strong> Chỉ cần thêm cờ dòng lệnh, JMeter tự xuất ra một thư mục HTML tĩnh đầy đủ biểu đồ và bảng phân vị — trưởng nhóm QA chỉ việc nén gửi kèm biên bản nghiệm thu bản phát hành mà không phải dựng thêm Prometheus hay Grafana.</li>
</ul>

<p>Mục tiêu Chương 5 là giúp bạn <em>đọc hiểu được dự án của đội khác và chọn đúng công cụ cho bài toán của mình</em> (ta sẽ tổng hợp bảng quyết định đầy đủ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a> sau khi học thêm Gatling ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a> và các công cụ nhanh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>). Dưới đây là bản đồ định hướng nhanh giữa k6 bạn vừa học và Apache JMeter:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Grafana k6 (Chương 3–4)</th><th>Apache JMeter (Bài này)</th></tr>
</thead>
<tbody>
<tr><td><strong>Năm ra đời &amp; Lõi chạy</strong></td><td>2017 · Lõi Go biên dịch + JS nhúng</td><td><strong>1998</strong> · Ứng dụng thuần Java trên JVM</td></tr>
<tr><td><strong>Người dùng chính</strong></td><td>Lập trình viên backend, SRE, DevOps</td><td>Đội QA doanh nghiệp, kỹ sư kiểm thử hiệu năng</td></tr>
<tr><td><strong>Định dạng kịch bản</strong></td><td>Tệp JavaScript dễ đọc (review PR Git rất gọn)</td><td>Tệp XML <code>.jmx</code> soạn trên GUI máy bàn (diff Git rất dài)</td></tr>
<tr><td><strong>Mô hình đồng thời</strong></td><td>Goroutine Go siêu nhẹ cho mỗi VU; có sẵn executor Mở/Đóng</td><td><code>Thread Group</code> cổ điển dùng <strong>1 OS thread JVM mỗi người dùng</strong> (mặc định mô hình Đóng); bản mới có thêm <code>Open Model Thread Group</code></td></tr>
<tr><td><strong>Giao thức hỗ trợ</strong></td><td>HTTP, WebSocket, gRPC, Browser (mở rộng thêm qua extension)</td><td>HTTP, SOAP, JDBC, JMS, FTP, LDAP, TCP, SMTP cùng kho plugin khổng lồ</td></tr>
<tr><td><strong>Đầu ra &amp; Chốt chặn CI</strong></td><td>Bảng tóm tắt terminal + <code>thresholds</code> (tự thoát khác 0 khi hỏng)</td><td>Tệp log CSV <code>.jtl</code> + Báo cáo HTML; <strong>CLI vẫn thoát mã 0 dù dính HTTP 500</strong> (phải tự viết chốt chặn CI)</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Soạn</span><span class="lz-t">JMeter GUI (chỉ 1–2 thread)</span><span class="lz-d">Dựng cây <code>.jmx</code>, bật <code>View Results Tree</code> kiểm tra token/header với 1–2 người dùng, xong <strong>tắt sạch mọi Listener nặng</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Lưu Git</span><span class="lz-t">Commit <code>.jmx</code> + CSV mẫu giả</span><span class="lz-d">Tham số hoá host, cổng, số thread và ramp-up bằng <code>&#36;{__P(tên,mặc_định)}</code> để CI và staging dùng chung một kế hoạch mà khỏi sửa XML.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Chạy tải</span><span class="lz-t">Chế độ dòng lệnh (<code>jmeter -n</code>)</span><span class="lz-d">Chạy không giao diện từ một máy phát tải tách biệt, chỉ ghi log CSV <code>.jtl</code> gọn nhẹ song song theo dõi USE/RED trên máy chủ đích.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Báo cáo &amp; Chặn CI</span><span class="lz-t">Báo cáo HTML + Kiểm tra SLO</span><span class="lz-d">Sinh Báo cáo HTML (<code>-e -o</code> hoặc <code>-g</code>) và chạy thêm một script đọc <code>.jtl</code> để báo đỏ CI nếu <code>p95</code> hoặc tỉ lệ lỗi vượt SLO.</span></div>
</div>

<h3>2. Giải phẫu một Test Plan (<code>.jmx</code>) và Thread Group (Demo 1)</h3>
<p>Khi bạn mở một tệp <code>.jmx</code> của đồng nghiệp trong JMeter, khung bên trái hiện ra một cây thư mục phân tầng. Chỉ cần thuộc <strong>sáu mảnh ghép cốt lõi</strong> và <strong>thứ tự thực thi</strong> bên trong Test Plan (kế hoạch kiểm thử), bạn sẽ đọc thông suốt gần như mọi dự án JMeter doanh nghiệp trong năm phút:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Test Plan (Kế hoạch kiểm thử)</span><span class="lz-v">Thư mục gốc chứa biến toàn cục (User Defined Variables), thư viện JAR và một hoặc nhiều Thread Group (tương đương khung ngoài cùng của tệp k6).</span></div>
<div class="lz-layer"><span class="lz-k">2. Thread Group (Nhóm luồng)</span><span class="lz-v">Quyết định <strong>ai tạo tải và chạy theo nhịp nào</strong>: số người dùng ảo (<code>Threads</code>), thời gian tăng tốc (<code>Ramp-up period</code>), và số vòng lặp (<code>Loop Count</code>) hoặc thời lượng chạy (<code>Duration</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Config Elements (Phần tử cấu hình)</span><span class="lz-v">Cấu hình dùng chung trong phạm vi: <code>HTTP Request Defaults</code> (host/cổng gốc), <code>HTTP Header Manager</code>, <code>HTTP Cookie Manager</code> và <code>CSV Data Set Config</code> (chia dữ liệu tài khoản test cho từng thread, giống vai trò <code>SharedArray</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Samplers (Bộ gửi yêu cầu)</span><span class="lz-v">Lệnh gọi thật bắn tới hệ thống mục tiêu — hay gặp nhất là <code>HTTP Request</code> (GET/POST/PUT/DELETE) hoặc <code>JDBC Request</code> cho SQL. Mỗi lần chạy sampler sinh ra đúng một <em>Sample Result</em> có đo thời gian.</span></div>
<div class="lz-layer"><span class="lz-k">5. Pre/Post-Processors, Timers &amp; Assertions</span><span class="lz-v"><strong>Timer (Bộ hẹn giờ nghỉ)</strong> chèn thời gian nghĩ (<code>Constant Timer</code>, <code>Uniform Random Timer</code>) <em>trước</em> mỗi sampler trong phạm vi. <strong>Post-Processor</strong> (<code>JSON Extractor</code>) rút token/ID từ phản hồi. <strong>Assertion (Khẳng định)</strong> (<code>Response Assertion</code>) kiểm tra mã trạng thái hoặc nội dung JSON (giống <code>check()</code> của k6).</span></div>
<div class="lz-layer"><span class="lz-k">6. Listeners (Bộ lắng nghe kết quả)</span><span class="lz-v">Thu thập, hiển thị hoặc ghi lại kết quả đo (<code>View Results Tree</code>, <code>Aggregate Report</code>, <code>Simple Data Writer</code>, <code>Backend Listener</code>). Mọi Listener giao diện nặng bắt buộc phải <strong>tắt sạch</strong> trước khi chạy tải thật!</span></div>
</div>

<p><strong>Quy tắc phạm vi (Scoping Rule) cực quan trọng khiến người mới hay dính bẫy:</strong> Timer, Config Element, Assertion và Listener ăn theo <strong>cấu trúc cây cha-con</strong>. Nếu bạn thả một <code>Uniform Random Timer</code> nằm ngang hàng ngay dưới <code>Thread Group</code>, nó sẽ nghỉ <em>trước MỌI HTTP Request</em> nằm trong Thread Group đó! Muốn chỉ nghỉ trước riêng bước đặt phòng, bạn phải kéo Timer vào làm <em>con</em> của đúng sampler <code>HTTP Request</code> đó. Đồng thời ghi nhớ thứ tự chạy cố định của JMeter quanh mỗi sampler: <code>Config Elements &rarr; Pre-Processors &rarr; Timers &rarr; Sampler &rarr; Post-Processors &rarr; Assertions &rarr; Listeners</code>.</p>

<p>Bên dưới giao diện kéo-thả, tệp <code>.jmx</code> thực chất là XML thuần. Dưới đây là một đoạn <code>labflow-plan.jmx</code> tối giản đúng cú pháp thật gồm một <code>ThreadGroup</code>, một <code>HTTPSamplerProxy</code> gọi <code>GET /api/rooms</code> và một <code>ResponseAssertion</code> kiểm tra HTTP 200. Chú ý cách <code>&#36;{__P(threads,40)}</code> đọc tham số truyền từ dòng lệnh <code>-J</code> (<em>đoạn này không chạy trên máy soạn vì không cài JMeter; toàn bộ hành vi ramp-up và mô hình Đóng/Mở của Thread Group được chạy chứng minh thật ở Demo 1 ngay bên dưới</em>):</p>

<pre><code class="language-xml">&lt;!-- jmeter/labflow-plan.jmx (trích đoạn tối giản đúng chuẩn — minh hoạ, không chạy trên máy soạn) --&gt;
&lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;
&lt;jmeterTestPlan version=&quot;1.2&quot; properties=&quot;5.0&quot;&gt;
  &lt;hashTree&gt;
    &lt;TestPlan guiclass=&quot;TestPlanGui&quot; testclass=&quot;TestPlan&quot; testname=&quot;LabFlow API Load Plan&quot; enabled=&quot;true&quot;&gt;
      &lt;boolProp name=&quot;TestPlan.functional_mode&quot;&gt;false&lt;/boolProp&gt;
    &lt;/TestPlan&gt;
    &lt;hashTree&gt;
      &lt;ThreadGroup guiclass=&quot;ThreadGroupGui&quot; testclass=&quot;ThreadGroup&quot; testname=&quot;LabFlow Users&quot; enabled=&quot;true&quot;&gt;
        &lt;stringProp name=&quot;ThreadGroup.num_threads&quot;&gt;&#36;{__P(threads,40)}&lt;/stringProp&gt;
        &lt;stringProp name=&quot;ThreadGroup.ramp_time&quot;&gt;&#36;{__P(rampup,30)}&lt;/stringProp&gt;
        &lt;boolProp name=&quot;ThreadGroup.scheduler&quot;&gt;true&lt;/boolProp&gt;
        &lt;stringProp name=&quot;ThreadGroup.duration&quot;&gt;&#36;{__P(duration,120)}&lt;/stringProp&gt;
        &lt;elementProp name=&quot;ThreadGroup.main_controller&quot; elementType=&quot;LoopController&quot;&gt;
          &lt;boolProp name=&quot;LoopController.continue_forever&quot;&gt;false&lt;/boolProp&gt;
          &lt;intProp name=&quot;LoopController.loops&quot;&gt;-1&lt;/intProp&gt; &lt;!-- -1 = lặp vô hạn tới khi hết duration --&gt;
        &lt;/elementProp&gt;
      &lt;/ThreadGroup&gt;
      &lt;hashTree&gt;
        &lt;HTTPSamplerProxy guiclass=&quot;HttpTestSampleGui&quot; testclass=&quot;HTTPSamplerProxy&quot; testname=&quot;GET /api/rooms&quot; enabled=&quot;true&quot;&gt;
          &lt;stringProp name=&quot;HTTPSampler.domain&quot;&gt;&#36;{__P(host,127.0.0.1)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.port&quot;&gt;&#36;{__P(port,19721)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.protocol&quot;&gt;&#36;{__P(protocol,http)}&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.path&quot;&gt;/api/rooms&lt;/stringProp&gt;
          &lt;stringProp name=&quot;HTTPSampler.method&quot;&gt;GET&lt;/stringProp&gt;
          &lt;boolProp name=&quot;HTTPSampler.use_keepalive&quot;&gt;true&lt;/boolProp&gt;
        &lt;/HTTPSamplerProxy&gt;
        &lt;hashTree&gt;
          &lt;ResponseAssertion guiclass=&quot;AssertionGui&quot; testclass=&quot;ResponseAssertion&quot; testname=&quot;Assert HTTP 200&quot; enabled=&quot;true&quot;&gt;
            &lt;collectionProp name=&quot;Asserion.test_strings&quot;&gt;&lt;stringProp name=&quot;49586&quot;&gt;200&lt;/stringProp&gt;&lt;/collectionProp&gt;
            &lt;stringProp name=&quot;Assertion.test_field&quot;&gt;Assertion.response_code&lt;/stringProp&gt;
            &lt;intProp name=&quot;Assertion.test_type&quot;&gt;8&lt;/intProp&gt;
          &lt;/ResponseAssertion&gt;
          &lt;hashTree/&gt;
        &lt;/hashTree&gt;
      &lt;/hashTree&gt;
    &lt;/hashTree&gt;
  &lt;/hashTree&gt;
&lt;/jmeterTestPlan&gt;</code></pre>

<p>Chỉ cần liếc 30 dòng đó là bạn hiểu ngay vì sao lập trình viên backend rất ngại review tệp JMeter trên GitHub Pull Request: mới một lệnh <code>GET</code> và một bước kiểm mã 200 mà đã tốn hàng chục thẻ XML dài ngoằng (thậm chí JMeter còn giữ nguyên lỗi chính tả lịch sử <code>Asserion.test_strings</code> để tương thích ngược!). Nhưng một khi đã nhận mặt được <code>ThreadGroup.num_threads</code>, <code>ThreadGroup.ramp_time</code>, <code>LoopController.loops</code> (<code>-1</code> = lặp vô hạn) và <code>HTTPSampler.use_keepalive</code>, bạn có thể soát nhanh bất kỳ tệp <code>.jmx</code> nào chỉ trong vài giây.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1 — Vòng đời Thread</a>: bạn đã biết mỗi platform thread cổ điển của JVM ánh xạ 1–1 với một luồng hệ điều hành và giữ bộ nhớ stack riêng.</p></div>

<p>Nối thẳng kiến thức đó sang JMeter: một <strong>Thread Group</strong> cổ điển tạo một luồng JVM cho mỗi người dùng ảo và lặp <em>đồng bộ</em> (gửi request &rarr; chờ phản hồi &rarr; nghỉ think time &rarr; lặp lại). Hệ quả cực lớn gồm hai điểm: (1) Thread Group cổ điển là <strong>mô hình tải Đóng (Closed model)</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>), nên khi server chậm đi thì các thread tự giảm tốc độ gửi và che mất hàng đợi (bẫy Coordinated Omission, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>); và (2) mở hàng nghìn thread trên một JVM JMeter đòi hỏi tính kỹ RAM/heap — trong khi <strong>Open Model Thread Group</strong> ở JMeter hiện đại cho phép khai báo lịch nhịp đến kèm khoảng thời gian rõ ràng (như <code>rate(120/sec) random_arrivals(5 min) rate(120/sec)</code> — lưu ý nếu chỉ viết mỗi <code>rate()</code> mà không có hàm khoảng thời gian như <code>random_arrivals(...)</code> thì lịch sẽ không sinh lượt đến nào) độc lập với độ trễ server.</p>

<p><strong>Cách giữ nhịp request trong <code>.jmx</code> doanh nghiệp (Throughput Timer):</strong> Trong các tệp <code>.jmx</code> công ty vẫn dùng <code>Thread Group</code> cổ điển, bạn sẽ gặp cực kỳ thường xuyên hai bộ giữ nhịp: <strong><code>Constant Throughput Timer</code></strong> (nhớ hai cái bẫy kinh điển: thứ nhất, giá trị đích tính theo <strong>mẫu/phút</strong> chứ không phải mẫu/giây; thứ hai, mục <code>Calculate Throughput based on</code> mặc định là <strong><code>this thread only</code></strong> — tức đích áp riêng cho <em>từng thread</em>, nên 100 thread &times; 6.000/phút thực chất là đích <strong>10.000 req/s</strong>! Muốn đạt <code>100 req/s</code> tính chung cho các thread bằng cách điền <code>6000</code>, bắt buộc phải đổi <code>Calculate Throughput based on</code> sang <strong><code>all active threads</code></strong> — hoặc bản <strong><code>(shared)</code></strong>; còn nếu giữ <code>this thread only</code> thì phải điền <code>6000</code> chia cho số thread, ví dụ <code>60</code> mỗi thread khi chạy 100 thread) và <strong><code>Precise Throughput Timer</code></strong> mới hơn (sinh nhịp đến theo phân phối Poisson sát lưu lượng thật hơn và cho phép khai báo mẫu trên chu kỳ dễ hiểu hơn). Điểm cốt lõi cần nhớ cho cả hai: <strong>Timer chỉ có thể hãm (làm chậm) các thread đang có sẵn chứ không bao giờ đẻ thêm thread</strong>. Nếu Thread Group đặt quá ít thread hoặc server phản hồi chậm lại khiến toàn bộ thread đều bận chờ, JMeter sẽ không thể đạt nhịp đích dù bạn điền số bao nhiêu trong Timer.</p>

<h4>Demo 1: Đo thật ảnh hưởng của Ramp-up và mô hình Đóng vs. Mở trên Thread Group</h4>
<p>Ta hãy tự mắt kiểm chứng cả hai cơ chế của Thread Group trên máy chủ LabFlow chạy thật tại <code>127.0.0.1:19721</code> (giả lập connection pool bắt đầu xếp hàng khi số request đang xử lý đồng thời vượt quá <code>12</code>). Trong <code>chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code>, trước hết ta kiểm tra sức khoẻ cơ sở của server ở tải nhẹ bằng ApacheBench (<code>ab</code>), rồi chạy hai phần:</p>
<ol>
  <li><strong>Phần A — Ramp-up = 0 giây vs. Ramp-up = 1,6 giây:</strong> <code>40</code> thread, mỗi thread chạy <code>6</code> vòng lặp, thời gian nghỉ <code>60 ms</code>. Quan sát cả cú sốc khởi động giả khi <code>ramp_time = 0</code> <em>lẫn</em> cái bẫy kinh điển &quot;số vòng lặp ngắn&quot; khi <code>ramp_time = 1,6s</code>!</li>
  <li><strong>Phần B — Thread Group cổ điển (mô hình Đóng, 10 thread) vs. Open Model Thread Group (120 RPS):</strong> Cả hai cùng gặp <em>đúng một</em> <strong>cửa sổ chậm kéo dài 900 ms</strong> (từ giây <code>0,7</code> tới giây <code>1,6</code> trong đợt chạy 2,4 giây), trong đó mỗi request mất khoảng <code>90 ms</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs (trích đoạn lịch chạy Thread Group)</span>
const threads = Array.from({ length: numThreads }, (_, idx) =&gt; (async () =&gt; {
  <span class="tok-comment">// Đúng công thức giãn khởi động của JMeter Thread Group: khoảng cách = ramp_time / num_threads</span>
  const startDelay = rampUpMs &gt; 0 ? (idx * rampUpMs) / numThreads : 0;
  if (startDelay &gt; 0) await sleep(startDelay);
  active++;
  for (let loop = 0; loop &lt; loops; loop++) {
    const r = await sendOneGet(agent, &#39;/api/rooms&#39;);
    latencies.push(r.ms);
    if (loop === 0) firstLoopLatencies.push(r.ms);
    if (thinkTimeMs &gt; 0 &amp;&amp; loop &lt; loops - 1) await sleep(thinkTimeMs);
  }
  active--;
})());</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (Node 22+, không cần cài gói npm):</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, server đích <code>127.0.0.1:19721</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19721
Thread Group params: num_threads=40, loops=6, pool_knee=12 concurrent reqs

[BASELINE] ab -n 200 -c 4 -k -&gt; 1474.58 RPS | p99=4ms

=== PART A: THREAD GROUP RAMP-UP (0s BURST vs 1.6s STAGGERED) ===
Configuration                       | Samples | PeakInFlight |   p50   |   p95   |   p99   | FirstWave p99 | Active Threads (every 200ms)
------------------------------------+---------+--------------+---------+---------+---------+---------------+-----------------------------
1. Ramp-up = 0s (all 40 at t=0)     |     240 |           36 |  14.0ms |  86.9ms | 140.1ms |       151.6ms | [40, 40]
2. Ramp-up = 1.6s (1 thread/40ms)   |     240 |            4 |   2.9ms |  10.6ms |  14.8ms |        11.9ms | [5, 9, 9, 9, 9, 8, 8, 7, 2]
=&gt; Note: Row 2 dropped PeakInFlight 36 -&gt; 4 and FirstWave p99 151.6ms -&gt; 11.9ms, BUT Active Threads peaked at only 9/40 because short loops ended early — this is confounded by lower concurrency, not proof that ramp-up speeds up the server.

=== PART B: CLOSED vs OPEN MODEL (2.4s RUN WITH 900ms SLOW WINDOW ~90ms/req) ===
Workload Model                      | Sent | Ach.RPS | PeakInFlight |   p50   |   p95   |   p99   | Err
------------------------------------+------+---------+--------------+---------+---------+---------+----
A. Classic Thread Group (Closed)    |  233 |    94.6 |           10 |   4.6ms |  99.3ms |  99.9ms | 0
B. Open Model Thread Group (120RPS) |  288 |   120.3 |           12 |   3.8ms |  95.8ms |  98.2ms | 0
=&gt; Across the full 2.4s run (including the 900ms slow window at 0.7s-1.6s, ~90ms/req), Closed sent 233 reqs (94.6 RPS, PeakInFlight=10, p99=99.9ms) vs Open 288 reqs (120.3 RPS, PeakInFlight=12, p99=98.2ms).</div>

<p>Đọc kỹ từng cột trong bảng kết quả trên — riêng bảng này dạy bạn <strong>ba bài học JMeter thực chiến cùng lúc</strong>:</p>
<ol>
  <li><strong>Vì sao <code>ramp_time = 0s</code> gây nhiễu khởi động — và vì sao Dòng 2 KHÔNG chứng minh ramp-up làm server nhanh hơn:</strong> Thả đồng loạt cả 40 thread ngay tại mili-giây thứ 0 đẩy <code>PeakInFlight</code> lên tới <code>36</code> (gấp 3 lần ngưỡng 12 slot của pool), làm <code>FirstWave p99</code> vọt lên <code>151,6 ms</code> và <code>p95</code> chung lên <code>86,9 ms</code> — dù trung vị chỉ là <code>14,0 ms</code>. Tuy nhiên, tuyệt đối <strong>đừng</strong> hiểu nhầm việc Dòng 2 tụt xuống <code>PeakInFlight = 4</code> và <code>FirstWave p99 = 11,9 ms</code> là bằng chứng rằng ramp-up làm server nhanh hơn: lượt ramp-up chỉ đạt đỉnh <strong>9/40 thread</strong>, nên phép so sánh đang bị lẫn hoàn toàn với việc tải thấp hơn hẳn! Muốn so sánh công bằng giữa đánh úp khởi động và tăng tốc mượt, phải chạy đủ lâu (Infinite loops + Duration) để cả 40 thread thật sự cùng sống song song.</li>
  <li><strong>Nhìn kỹ cột <code>Active Threads</code> ở Dòng 2: <code>[5, 9, 9, 9, 9, 8, 8, 7, 2]</code>!</strong> Ta cấu hình <code>num_threads = 40</code>, sao số thread sống đồng thời chỉ đạt đỉnh <strong>đúng 9</strong>? Bởi mỗi thread chạy xong 6 vòng ngắn chỉ mất ~320 ms, trong khi JMeter rải đều việc mở thread suốt <code>1.600 ms</code> — thế là Thread số 1 đã kết thúc nghỉ việc từ lâu trước khi Thread số 40 kịp chào đời! Đây là một trong những lỗi cấu hình QA hay mắc nhất trên JMeter: đặt <code>Loop Count</code> nhỏ cố định đi kèm <code>Ramp-up</code> dài làm bạn đo hụt tải nặng nề! Cách làm chuẩn: tick <strong>Infinite</strong> (<code>loops = -1</code>) + đặt <strong>Duration (Scheduler)</strong> để cả 40 thread thật sự cùng tồn tại song song trong giai đoạn ổn định.</li>
  <li><strong>Phần B (Mô hình Đóng vs. Mở trên lượt chạy 2,4 giây có cửa sổ chậm 900 ms, ~90 ms/request):</strong> Hãy nhìn kỹ số liệu: <code>p99</code> của hai mô hình gần như bằng nhau (<code>99,9 ms</code> so với <code>98,2 ms</code>) và <code>PeakInFlight</code> đều nằm ở hoặc dưới ngưỡng 12 slot (<code>10</code> và <code>12</code>). Khác biệt chính lộ ra trong lượt chạy này nằm ở <strong>số request gửi được và RPS</strong>, chứ không phải độ trễ: tính trên cả lượt chạy <code>2,4 s</code>, do bị chậm trong cửa sổ <code>900 ms</code> (giây <code>0,7–1,6</code>), mô hình Đóng chỉ gửi được <code>233</code> request (<code>94,6 RPS</code>) vì 10 thread phải đứng chờ phản hồi, còn Open giữ nguyên nhịp đến và gửi đủ <code>288</code> request (<code>120,3 RPS</code>). Khi cơn khựng nặng hoặc dài hơn, chính nhịp đến không tự hãm đó mới đẩy hàng đợi và độ trễ bùng phát.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>Threads = 200</code>, <code>Ramp-up = 120s</code>, <code>Loop Count = 5</code> rồi báo cáo &quot;API chịu mượt 200 người dùng đồng thời&quot;.</strong> Nếu 5 vòng lặp chỉ tốn 10 giây mỗi người dùng, tại mọi thời điểm chỉ có tầm ~17 thread thực sự chạy cùng lúc — server chưa từng thấy bóng dáng 200 người dùng đồng thời nào cả! Luôn mở biểu đồ <strong>Active Threads Over Time</strong> trong Báo cáo HTML để kiểm chứng, và dùng <strong>Infinite loops + Duration (Scheduler)</strong> cho mọi bài load test duy trì tải.</p></div>

<h3>3. Luật vàng JMeter: GUI chỉ để soạn, dòng lệnh <code>-n</code> mới để chạy tải</h3>
<p>Hãy coi giao diện GUI máy bàn của JMeter giống <strong>chiếc bàn vẽ bản thiết kế nhà hàng</strong>. Bạn rất cần bàn vẽ lúc phác thảo bố trí bếp và chạy thử một đơn hàng mẫu. Nhưng tuyệt đối <em>không ai khiêng cả chiếc bàn vẽ cồng kềnh vào đứng chắn giữa bếp lúc 12 giờ trưa</em> — nó cản đường đầu bếp và làm chậm mọi đĩa thức ăn! Tài liệu chính thức của Apache JMeter nhấn mạnh rất thẳng: <strong>không bao giờ dùng chế độ GUI để chạy load test — GUI chỉ dùng để tạo kịch bản và gỡ lỗi với 1–2 thread.</strong></p>

<p>Khi chạy đo tải thật từ terminal (hoặc đường ống CI), bạn luôn chạy JMeter ở <strong>chế độ dòng lệnh (CLI / Non-GUI mode)</strong> với cờ <code>-n</code>. Dưới đây là bộ lệnh chuẩn doanh nghiệp (<em>minh hoạ — không chạy trên máy soạn vì không cài JMeter; mức chênh lệch hiệu năng giữa CLI và GUI được đo chứng minh thật ở Demo 2 ngay sau đây</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Lệnh chạy load test JMeter chuẩn CLI (minh hoạ — cần cài JMeter trên máy học/CI)</span>
<span class="tok-comment"># 1. Chỉnh rõ cỡ JVM heap trước khi chạy (tránh heap mặc định nhỏ làm GC khựng)</span>
export HEAP=&quot;-Xms1g -Xmx4g -XX:MaxMetaspaceSize=256m&quot;

<span class="tok-comment"># 2. Xoá kết quả cũ để JMeter không ghi nối đuôi vào .jtl cũ hay báo lỗi thư mục -o không rỗng</span>
rm -rf results.jtl html-report

<span class="tok-comment"># 3. Chạy không GUI (-n), ghi log CSV gọn (-l), xuất báo cáo HTML (-e -o), truyền tham số (-J)</span>
jmeter -n &#92;
  -t jmeter/labflow-plan.jmx &#92;
  -l results.jtl &#92;
  -e -o html-report &#92;
  -Jprotocol=https &#92;
  -Jhost=staging.labflow.internal &#92;
  -Jport=443 &#92;
  -Jthreads=100 &#92;
  -Jrampup=30 &#92;
  -Jduration=180

<span class="tok-comment"># Tuỳ chọn: sinh lại Báo cáo HTML bất kỳ lúc nào từ tệp .jtl có sẵn (không bắn lại tải)</span>
jmeter -g results.jtl -o html-report-archive</code></pre>

<p>Thuộc chín cờ dòng lệnh sau là bạn đọc thông suốt gần như mọi tệp Jenkinsfile, GitHub Actions workflow hay sổ tay vận hành của đội QA:</p>

<table>
<thead>
<tr><th>Cờ CLI</th><th>Ý nghĩa</th><th>Lưu ý thực chiến</th></tr>
</thead>
<tbody>
<tr><td><code>-n</code></td><td>Chế độ Non-GUI (dòng lệnh)</td><td>Bắt buộc cho mọi lần đo tải thật; bỏ hẳn tầng vẽ giao diện Java Swing.</td></tr>
<tr><td><code>-t &lt;tệp.jmx&gt;</code></td><td>Đường dẫn Test Plan</td><td>Trỏ tới tệp XML <code>.jmx</code> lưu trong Git.</td></tr>
<tr><td><code>-l &lt;tệp.jtl&gt;</code></td><td>Tệp log kết quả mẫu</td><td>Ghi từng dòng CSV gọn nhẹ (mặc định). <strong>Nhớ xoá tệp cũ trước</strong> kẻo JMeter ghi nối đuôi!</td></tr>
<tr><td><code>-e</code></td><td>Xuất báo cáo khi xong</td><td>Tự động sinh Báo cáo HTML Dashboard ngay sau khi bài test kết thúc.</td></tr>
<tr><td><code>-o &lt;thư-mục&gt;</code></td><td>Thư mục Báo cáo HTML</td><td>Thư mục bắt buộc <strong>chưa tồn tại hoặc rỗng hoàn toàn</strong>, nếu không JMeter báo lỗi huỷ xuất báo cáo.</td></tr>
<tr><td><code>-g &lt;tệp.jtl&gt;</code></td><td>Chỉ sinh báo cáo từ log</td><td>Biến bất kỳ tệp <code>.jtl</code> CSV lưu trữ nào thành Báo cáo HTML mà không cần chạy lại tải.</td></tr>
<tr><td><code>-Jkhóa=giá_trị</code></td><td>Thuộc tính cục bộ</td><td>Ghi đè <code>&#36;{__P(khóa,mặc_định)}</code> <strong>chỉ ở máy cục bộ / máy điều khiển</strong> (không truyền sang các máy worker khi chạy phân tán).</td></tr>
<tr><td><code>-Gkhóa=giá_trị</code></td><td>Thuộc tính toàn cục (phân tán)</td><td>Gửi thuộc tính xuống <strong>toàn bộ các máy worker</strong> khi chạy phân tán với <code>-R</code> (cũng có thể truyền cả tệp <code>-Gfile.properties</code>).</td></tr>
<tr><td><code>-R máy1,máy2</code></td><td>Chạy phân tán từ xa</td><td>Điều khiển nhiều máy phát JMeter qua Java RMI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>). <strong>Mỗi worker chạy đủ số thread của cả Test Plan</strong> (vd: 3 máy &times; 100 thread = <strong>300 thread tổng cộng</strong>), và muốn truyền thuộc tính tới worker phải dùng <code>-G</code> thay vì <code>-J</code>.</td></tr>
</tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Java Core 1.4 — Thu gom rác chuyên sâu</a>: khi vùng heap JVM quá chật so với tốc độ cấp phát đối tượng, bộ thu gom rác (GC) phải chạy liên tục và gây các đợt dừng toàn chương trình (Stop-The-World).</p></div>

<p>Trên máy phát tải JMeter, đặt <code>HEAP=&quot;-Xms1g -Xmx4g&quot;</code> (không vượt ~70–80% RAM vật lý để chừa chỗ cho bộ đệm TCP nhân và stack của các thread) giúp tránh việc chính cơn dừng GC của JMeter làm vọt giả <code>p99</code> của API (ta sẽ đi sâu chỉnh GC cho ứng dụng Spring Boot dưới tải ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Bài 7.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy lại <code>jmeter -n -t plan.jmx -l results.jtl</code> mà quên xoá <code>results.jtl</code> cũ.</strong> JMeter <em>không</em> ghi đè tệp <code>.jtl</code> đã có — nó <strong>ghi nối tiếp</strong> dòng mới xuống cuối tệp! Lúc xuất báo cáo bằng <code>-g results.jtl -o report</code>, biểu đồ bị trộn lẫn lần đo chậm &quot;trước tối ưu&quot; với lần đo nhanh &quot;sau tối ưu&quot; kèm một khoảng trống dài ở giữa thành một báo cáo vô nghĩa. Luôn đặt tên tệp kèm dấu thời gian (<code>run-20261227-1800.jtl</code>) hoặc xoá sạch trước mỗi lượt chạy.</p></div>

<h3>4. Listener nặng làm sai số liệu thế nào — minh hoạ bằng mô phỏng chạy thật (Demo 2)</h3>
<p>Còn nguy hại hơn cả việc để mở cửa sổ GUI là quên tắt các <strong>Listener (bộ lắng nghe kết quả) nặng</strong> khi chạy trên GUI. Người mới rất thích <code>View Results Tree</code> vì nó hiện trọn vẹn header HTTP, thân JSON phản hồi và dấu tích xanh — điều đó rất tiện khi gỡ lỗi 1 thread với 5 request. Nhưng hễ bắn tải nặng trên GUI mà vẫn bật các Listener nặng, chất lượng phép đo lập tức sụp đổ:</p>
<ul>
  <li><strong>Áp lực bộ nhớ và nguy cơ phình RAM không trần:</strong> Mặc định JMeter giới hạn <code>View Results Tree</code> chỉ giữ <strong>500 mẫu gần nhất</strong> (<code>view.results.tree.max_results=500</code>), nên 20.000 request không tự động cộng dồn mãi theo mặc định — dù giữ 500 phản hồi lớn kèm cây đối tượng giao diện vẫn tốn heap và kích hoạt GC. RAM chỉ thực sự phình <strong>không trần</strong> khi ai đó đặt <code>view.results.tree.max_results=0</code> (không giới hạn) hoặc dùng các thành phần/Listener thật sự giữ toàn bộ mọi mẫu trong RAM (như <code>View Results in Table</code> hay <code>Graph Results</code>), dẫn tới cạn heap và sập <code>OutOfMemoryError</code>.</li>
  <li><strong>Nghẽn CPU và tranh chấp luồng giao diện:</strong> Đệm và định dạng văn bản phản hồi, vẽ lại cây/bảng Java Swing trên luồng UI, cùng cập nhật trạng thái thống kê trực tiếp trên GUI (<code>View Results Tree</code>, <code>View Results in Table</code>, <code>Graph Results</code>, <code>Aggregate Report</code>) đốt CPU máy phát tải và giữ chân các luồng gửi request.</li>
  <li><strong>Nói dối âm thầm về hiệu năng server:</strong> Chính máy phát tải đang nghẹt thở vì Listener của nó, khiến độ trễ đo phía client vọt gấp nhiều lần trong khi API server thật vẫn thong dong ở 2 ms — làm cả đội mất hai ngày đi &quot;tối ưu&quot; một backend vốn đang hoàn toàn khoẻ mạnh!</li>
</ul>

<p>Giữ đúng nguyên tắc của khoá: <strong>không tin suông lời khuyên &quot;công việc listener phía client làm sai lệch phép đo&quot; — ta quan sát trực tiếp trước và sau!</strong> Lưu ý rõ ràng rằng Demo 2 (<code>chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code>) là một <strong>mô phỏng bằng Node.js</strong> nhằm minh hoạ cơ chế sai lệch do tải phía máy phát, <strong>không phải</strong> phép đo trực tiếp trên Apache JMeter — vì vậy các tỉ số và con số MB bên dưới là số đo của mô phỏng này, không phải của JMeter. Ta dựng riêng một tiến trình server LabFlow tách biệt tại <code>127.0.0.1:19722</code> trả về danh sách phòng JSON cỡ <strong>~53,3 KB</strong> và tự đính kèm thời gian xử lý thật của server qua header <code>X-Server-Ms</code> (~1–2 ms). Bắn vào <strong>đúng server không sửa một dòng code đó</strong> <code>900</code> request ở mức đồng thời <code>24</code> theo ba chế độ mô phỏng phía máy phát:</p>
<ol>
  <li><strong>Chế độ 1 — Unbounded Body Store (Nặng):</strong> Giữ trọn thân JSON 53,3 KB, parse và định dạng đẹp rồi lưu cả 900 mẫu trong RAM (mô phỏng hành vi giữ không giới hạn giống <code>View Results Tree</code> khi đặt <code>view.results.tree.max_results=0</code>).</li>
  <li><strong>Chế độ 2 — Live Sort Sim (Mô phỏng phóng đại chi phí CPU):</strong> Xả bỏ thân phản hồi, nhưng cố tình sao chép và sắp xếp lại mảng độ trễ mỗi mẫu để tạo tải CPU đồng bộ phía client. <em>Chú thích quan trọng:</em> <code>Aggregate Report</code> thật của JMeter <strong>không</strong> copy rồi sort cả mảng trên từng mẫu — Chế độ 2 là <strong>mô phỏng phóng đại</strong> để thấy chỉ cần tải CPU đồng bộ vừa phải phía máy phát cũng đủ làm méo <code>p99</code> đo được.</li>
  <li><strong>Chế độ 3 — Lean CSV Stream (Kiểu CLI <code>-n -l results.jtl</code>):</strong> Xả bỏ thân phản hồi ngay trên luồng nhận và ghi một dòng CSV nhỏ gọn ra đĩa.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs (mô phỏng Node: lưu nặng vs ghi CSV gọn)</span>
if (modeType === &#39;cli-jtl&#39;) {
  <span class="tok-comment">// Kiểu CLI (-n -l): xả bỏ body ngay khi đọc, chỉ ghi 1 dòng CSV gọn, KHÔNG giữ body trong RAM</span>
  res.on(&#39;data&#39;, (chunk) =&gt; { if (ttfb === 0) ttfb = performance.now() - t0; bytes += chunk.length; });
  res.on(&#39;end&#39;, () =&gt; {
    const elapsed = performance.now() - t0;
    csvStream.write(&#96;&#36;{Date.now()},&#36;{Math.round(elapsed)},GET /api/rooms,&#36;{status},true,&#36;{bytes},&#36;{Math.round(ttfb)}&#92;n&#96;);
    resolve();
  });
} else {
  <span class="tok-comment">// Mô phỏng Chế độ 1 (giữ không trần như max_results=0): giữ trọn body + JSON đẹp + headers trong Heap</span>
  const raw = Buffer.concat(chunks).toString(&#39;utf8&#39;);
  const prettyText = JSON.stringify(JSON.parse(raw), null, 2);
  heavyTreeStore.push({ seq, headers: { ...res.headers }, rawBody: raw, renderedView: prettyText, elapsed });
}</code></pre>

<p>Chạy thử Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, server tách biệt tại <code>127.0.0.1:19722</code>, một lần chạy — đây là số liệu của mô phỏng Node chứ không phải của JMeter, và máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Separate server 127.0.0.1:19722
Workload: 900 reqs, concurrency=24, payload=54538 bytes (~53.3 KB)

=== NODE SIMULATION: SAME UNTOUCHED SERVER, DIFFERENT CLIENT LISTENER WORK ===
Simulated Client Mode               |   RPS   | Client p50 | Client p95 | Client p99 | True Srv p99 | HeapDelta | GenCPU | MaxLoopLag
------------------------------------+---------+------------+------------+------------+--------------+-----------+--------+-----------
1. Unbounded Body Store (HEAVY)     |  2937.6 |     7.39ms |    13.91ms |    15.63ms |       1.72ms | + 121.4 MB | 110.4% |    18.7ms
2. Live Sort Sim (EXAGGERATED)      |  9384.2 |     2.12ms |     4.90ms |     5.85ms |       1.93ms | +   0.5 MB | 111.6% |    12.0ms
3. Lean CSV Stream (CLI -n -l)      | 16161.6 |     1.28ms |     2.12ms |     4.20ms |       1.48ms |   -8.7 MB | 198.3% |    10.6ms

Simulation summary: Switching from Mode 1 (unbounded body retention) -&gt; Mode 3 (lean CSV) boosted RPS 2937.6 -&gt; 16161.6 (5.50x) and cut fake client p99 15.63ms -&gt; 4.20ms (3.72x lower), while True Server p99 stayed ~1.48ms.
Generated lean CSV log size for 900 samples: 42.2 KB (vs +121.4 MB retained in RAM by Mode 1).</div>

<p>Nhìn thẳng vào cột <strong><code>True Srv p99</code></strong> đặt cạnh <strong><code>Client p99</code></strong> và <strong><code>HeapDelta</code></strong> trong mô phỏng trên:</p>
<ul>
  <li>Máy chủ LabFlow cực kỳ khoẻ suốt cả ba lượt đo — <code>p99</code> thực sự đo trên chính server chỉ loanh quanh <strong><code>1,48–1,93 ms</code></strong>!</li>
  <li>Thế nhưng ở Chế độ 1 (giữ body không trần và định dạng JSON), máy phát tải Node tự nghẹt thở nặng (<code>HeapDelta = +121,4 MB</code> chỉ sau 900 request, <code>MaxLoopLag = 18,7 ms</code>) đến mức báo cáo một con số giả <strong><code>Client p99 = 15,63 ms</code></strong> và kéo tụt thông lượng xuống còn <strong><code>2.937,6 RPS</code></strong>.</li>
  <li>Chuyển sang Chế độ 3 (ghi luồng CSV gọn nhẹ, tương đương <code>jmeter -n -l results.jtl</code>), thông lượng trong mô phỏng bật tăng <strong>5,50 lần</strong> (<code>2.937,6 &rarr; 16.161,6 RPS</code>), cắt giảm <code>p99</code> ảo tới <strong>3,72 lần</strong> (<code>15,63 &rarr; 4,20 ms</code>), và chỉ tốn đúng <strong><code>42,2 KB</code></strong> tệp log trên đĩa thay vì giữ chặt <code>+121,4 MB</code> trong RAM (mức âm <code>-8,7 MB</code> là do bộ thu gom rác dọn bớt vùng nhớ cũ trong khi bộ ghi gọn hầu như không giữ lại gì). Xin nhấn mạnh lại: các con số <code>5,50&times;</code>, <code>3,72&times;</code> và <code>+121,4 MB</code> thuộc về mô phỏng Node này — trên JMeter thật mức chênh phụ thuộc kích thước payload, cấu hình listener và JVM heap, nhưng cơ chế méo số liệu là giống hệt nhau.</li>
</ul>

<table>
<thead>
<tr><th>Listener trong JMeter</th><th>Chi phí tài nguyên</th><th>Khi nào được dùng?</th><th>Việc phải làm trước khi chạy tải</th></tr>
</thead>
<tbody>
<tr><td><code>View Results Tree</code></td><td>Nặng trên GUI (đệm body &amp; vẽ cây Swing; mặc định giới hạn <code>500</code> mẫu qua <code>view.results.tree.max_results=500</code>, phình RAM không trần nếu đặt về <code>0</code>)</td><td>Chỉ khi gỡ lỗi trên GUI với 1–2 thread</td><td><strong>Chuột phải &rarr; Disable (Tắt)</strong> hoặc xoá hẳn trước khi lưu <code>.jmx</code> chạy CLI!</td></tr>
<tr><td><code>View Results in Table</code> / <code>Graph Results</code></td><td>Nặng (vẽ Swing + RAM phình không trần vì giữ mọi mẫu)</td><td>Chỉ kiểm tra lướt cực nhỏ</td><td><strong>Tắt / xoá</strong>; xem biểu đồ bằng Báo cáo HTML sau khi chạy xong.</td></tr>
<tr><td><code>Aggregate Report</code> / <code>Summary Report</code></td><td>Trung bình trên GUI (cập nhật bảng Swing &amp; thống kê trực tiếp)</td><td>Kiểm nhanh lúc soạn kịch bản</td><td><strong>Tắt</strong> trước khi lưu <code>.jmx</code>; <code>-l results.jtl</code> + <code>-e -o</code> tính đúng bảng này ngoại tuyến.</td></tr>
<tr><td><code>-l results.jtl</code> (CSV) / <code>Simple Data Writer</code></td><td>Rất nhẹ (ghi CSV có đệm)</td><td><strong>Mọi bài load test thật</strong></td><td>Lựa chọn mặc định; tránh định dạng XML và tránh lưu thân phản hồi trừ khi chỉ ghi riêng mẫu lỗi.</td></tr>
<tr><td><code>Backend Listener</code> (InfluxDB / Graphite)</td><td>Nhẹ (gửi lô bất đồng bộ; vẫn chạy ở chế độ CLI <code>-n</code>)</td><td>Xem Grafana trực tiếp khi chạy soak test dài</td><td>Giữ hàng đợi bất đồng bộ và chu kỳ đẩy hợp lý để không cản chân sampler.</td></tr>
</tbody>
</table>

<h3>5. Đọc tệp <code>.jtl</code> và Báo cáo HTML Dashboard: APDEX, TTFB và bẫy mã thoát 0 trong CI (Demo 3)</h3>
<p>Sau khi lệnh CLI chạy xong (<code>jmeter -n -t plan.jmx -l labflow-run.jtl -e -o html-report/</code>), JMeter để lại hai tài sản quý giá: tệp log CSV thô <code>.jtl</code> và <strong>Báo cáo HTML Dashboard</strong> tương tác (mở <code>html-report/index.html</code> bằng bất kỳ trình duyệt nào). Để đọc báo cáo đó như kỹ sư có kinh nghiệm thay vì chỉ chụp ảnh mấy biểu đồ nhiều màu, bạn phải nắm chắc ba chi tiết ẩn sau:</p>

<ol>
  <li><strong>Phân biệt <code>elapsed</code>, <code>Latency</code> (TTFB) và <code>Connect</code> trong tệp <code>.jtl</code>:</strong> Mỗi dòng trong tệp <code>.jtl</code> chuẩn CSV gồm 17 cột. Người mới rất hay nhầm lẫn giữa <code>elapsed</code> và <code>Latency</code>:
    <ul>
      <li><code>Connect</code>: thời gian bắt tay TCP (+ TLS) theo mili-giây. Khi bật Keep-Alive, cột này <code>&gt; 0</code> ở lượt đầu tiên và về <code>0</code> ở các lượt dùng lại kết nối!</li>
      <li><code>Latency</code>: thời gian chờ tới khi nhận được <strong>byte đầu tiên</strong> của phản hồi (<strong>TTFB — Time To First Byte</strong>).</li>
      <li><code>elapsed</code>: <strong>tổng thời gian</strong> tới khi tải xong <strong>byte cuối cùng</strong> của phản hồi. Khi server truyền dòng (stream) một tệp CSV xuất báo cáo hay JSON lớn, <code>Latency</code> có thể rất nhỏ (<code>6 ms</code>) nhưng <code>elapsed</code> lớn gấp 8 lần (<code>50 ms</code>)!</li>
    </ul>
  </li>
  <li><strong>Cái bẫy ngưỡng mặc định của APDEX:</strong> Ngay đầu Báo cáo HTML của JMeter là chỉ số <strong>APDEX (Application Performance Index — Chỉ số mức độ hài lòng hiệu năng)</strong> chạy từ <code>0,000</code> tới <code>1,000</code>, tính bằng công thức <code>(Số mẫu Hài lòng + Số mẫu Chấp nhận được / 2) / Tổng số mẫu</code> (mẫu lỗi luôn tính <code>0</code> điểm). Mặc định JMeter đặt <strong><code>T = 500 ms</code> (Hài lòng)</strong> và <strong><code>F = 1.500 ms</code> (Chấp nhận được)</strong>! Với một API nội bộ có SLO là <code>p95 &lt; 80 ms</code>, một request chậm tới 450 ms vẫn ăn trọn <code>1,000</code> điểm Hài lòng theo ngưỡng mặc định — làm một hệ thống đang suy giảm trông vẫn &quot;xanh rờn&quot; trước mặt sếp! Bạn bắt buộc phải chỉnh lại ngưỡng này trong <code>user.properties</code> (hoặc truyền qua <code>-J</code>):</li>
</ol>

<pre><code class="language-properties"><span class="tok-comment"># jmeter/user.properties — chỉnh lại ngưỡng APDEX của Báo cáo HTML JMeter (minh hoạ)</span>
jmeter.reportgenerator.apdex_satisfied_threshold=100
jmeter.reportgenerator.apdex_tolerated_threshold=300
<span class="tok-comment"># Khớp các phân vị SLO của đội (mặc định JMeter là 90, 95, 99)</span>
aggregate_rpt_pct1=90
aggregate_rpt_pct2=95
aggregate_rpt_pct3=99</code></pre>

<ol start="3">
  <li><strong>Bẫy mã thoát 0 trong CI (cú sốc lớn nhất cho người chuyển từ k6 sang!):</strong> Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>, k6 tự động trả mã thoát khác 0 ngay khi có <code>threshold</code> vượt ngưỡng, làm bước kiểm trên GitHub Actions bật đỏ. <strong>Trái lại, dòng lệnh Apache JMeter KHÔNG trả mã thoát khác 0 khi HTTP trả về lỗi 500 hay Response Assertion thất bại!</strong> Miễn là bản thân tiến trình JMeter chạy xong kịch bản mà không crash JVM, <code>jmeter -n</code> luôn thoát với mã <strong><code>0</code></strong>!</li>
</ol>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Bước, mã thoát, và cái cờ giấu mất cú hỏng</a>: máy chạy CI chỉ biết một bước thất bại khi lệnh kết thúc với mã thoát khác 0. Vì <code>jmeter -n</code> vẫn trả mã <code>0</code> kể cả khi 100% assertion hỏng, mọi đường ống CI tử tế đều phải gắn thêm một bước kiểm hậu kỳ (đọc <code>.jtl</code> hoặc <code>html-report/statistics.json</code>, hoặc dùng công cụ bọc như Taurus / Jenkins Performance Plugin) chủ động thoát mã <code>1</code> khi <code>Error%</code> hay <code>p95</code> phá SLO.</p></div>

<h4>Demo 3: Ghi tệp <code>.jtl</code> 17 cột thật, dựng bảng Báo cáo HTML và chốt chặn CI</h4>
<p>Trong <code>chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code>, ta chạy 12 thread mô phỏng JMeter vào máy chủ LabFlow thật gồm 3 endpoint tại <code>127.0.0.1:19723</code>: <code>GET /api/rooms</code> nhanh, <code>GET /api/reports/export</code> truyền từng mảnh chunk (TTFB nhanh ~5 ms, sau đó server cố ý dùng <code>setInterval</code> sinh và đẩy từng mảnh phần thân trong ~40 ms), và <code>POST /api/bookings</code> (thỉnh thoảng vướng lỗi 500 DB lock timeout kèm độ trễ đuôi). Chương trình ghi ra tệp <code>labflow-run.jtl</code> đúng chuẩn 17 cột của JMeter, rồi đọc lại tệp đó tính toán giống hệt lệnh <code>jmeter -g labflow-run.jtl -o html-report/</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs (trích đoạn tính APDEX &amp; chốt chặn CI)</span>
let satisfied = 0, tolerating = 0;
for (const x of list) {
  if (!x.success) continue; <span class="tok-comment">// Mẫu lỗi luôn tính là Frustrated (0 điểm)</span>
  if (x.elapsed &lt;= apdexT) satisfied++;
  else if (x.elapsed &lt;= apdexF) tolerating++;
}
const apdex = (satisfied + tolerating / 2) / list.length;

<span class="tok-comment">// Chốt chặn CI vá bẫy mã thoát 0 của JMeter</span>
if (bookings.errPct &gt; SLO_ERROR_MAX_PCT) breaches.push(...);
if (bookings.p95 &gt; SLO_P95_MAX_MS) breaches.push(...);</code></pre>

<p>Chạy thử Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, mục tiêu <code>127.0.0.1:19723</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19723
Simulating: jmeter -n -t labflow-plan.jmx -l labflow-run.jtl -e -o html-report/

=== PART A: RAW .JTL CSV FILE (FIRST 4 SAMPLES) ===
timeStamp,elapsed,label,responseCode,responseMessage,threadName,dataType,success,failureMessage,bytes,sentBytes,grpThreads,allThreads,URL,Latency,IdleTime,Connect
1798369832201,14,GET /api/rooms,200,OK,LabFlow Users 1-1,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,14,0,2
1798369832203,14,GET /api/rooms,200,OK,LabFlow Users 1-2,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,14,0,2
1798369832203,13,GET /api/rooms,200,OK,LabFlow Users 1-3,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,13,0,2
1798369832203,13,GET /api/rooms,200,OK,LabFlow Users 1-4,text,true,,49,120,12,12,http://127.0.0.1:19723/api/rooms,13,0,2

=== PART B: HTML DASHBOARD — STATISTICS TABLE (FROM labflow-run.jtl) ===
Label                   | Samples | KO | Error% | Avg(ms) | Min | Max | 90th | 95th | 99th | AvgTTFB | Throughput
------------------------+---------+----+--------+---------+-----+-----+------+------+------+---------+-----------
GET /api/rooms          |      60 |  0 |  0.00% |     7.0 |   4 |  14 |   13 |   13 |   14 |   7.0ms |  102.4/s
GET /api/reports/export |      36 |  0 |  0.00% |    49.8 |  46 |  54 |   53 |   53 |   54 |   6.1ms |   61.4/s
POST /api/bookings      |      60 |  4 |  6.67% |    36.4 |  14 | 127 |  116 |  125 |  127 |  36.4ms |  102.4/s
Total                   |     156 |  4 |  2.56% |    28.1 |   4 | 127 |   53 |  116 |  126 |  18.1ms |  266.2/s

=== PART C: APDEX TRAP (DEFAULT T=500ms/F=1500ms vs STRICT T=100ms/F=300ms) ===
Label                   | APDEX (Default 500/1500ms) | APDEX (Strict 100/300ms)
------------------------+----------------------------+-------------------------
GET /api/rooms          |                      1.000 |                   1.000
GET /api/reports/export |                      1.000 |                   1.000
POST /api/bookings      |                      0.933 |                   0.867
Total                   |                      0.974 |                   0.949

=== PART D: CI QUALITY GATE (FIXING JMETER EXIT-CODE-0 TRAP) ===
Raw jmeter -n exit code: 0 (JMeter finished normally despite failed samplers!)
SLO Gate Verdict: FAIL (CI script exits 1)
  - BREACH: POST /api/bookings Error% 6.67% &gt; 1%
  - BREACH: POST /api/bookings p95 125ms &gt; 80ms</div>

<p>Nhìn cách mọi con số trong Báo cáo HTML của JMeter ăn khớp rõ ràng đến từng mili-giây:</p>
<ul>
  <li><strong>Phần A (Các cột <code>.jtl</code>):</strong> Ở lượt đầu của mỗi thread, <code>Connect = 2</code> ms (bắt tay TCP); sang các lượt tiếp theo dùng lại kết nối Keep-Alive thì <code>Connect</code> tụt về <code>0</code>.</li>
  <li><strong>Phần B (<code>AvgTTFB</code> vs. <code>Avg(ms)</code>):</strong> Nhìn dòng <code>GET /api/reports/export</code> — <code>AvgTTFB = 6,1 ms</code> trong khi tổng <code>Avg(ms) = 49,8 ms</code> (cao gấp 8 lần!). Khoảng chênh <code>~44 ms</code> đó là <strong>thời gian sinh và truyền phần thân</strong> (trong demo này, server cố ý dùng <code>setInterval</code> sinh từng mảnh chunk). Ngoài thực tế, stream dữ liệu từ một cursor DB chậm cũng cho TTFB nhỏ và <code>elapsed</code> lớn — nên phải đo phía server mới biết nguyên nhân nằm ở DB, tầng ứng dụng hay mạng!</li>
  <li><strong>Phần C (Ảo giác APDEX):</strong> Với ngưỡng mặc định <code>500/1.500 ms</code> của JMeter, <code>POST /api/bookings</code> đạt điểm long lanh <strong><code>0,933</code></strong> (và tổng <code>Total = 0,974</code>) dù thực tế có tới <strong><code>6,67%</code> lượt đặt phòng nổ HTTP 500</strong> và <code>p95</code> vọt lên <code>125 ms</code>! Vừa siết ngưỡng APDEX xuống <code>100/300 ms</code>, điểm số lập tức lộ rõ sự tụt dốc (<code>0,867</code>).</li>
  <li><strong>Phần D (Chốt chặn CI):</strong> Bản thân <code>jmeter -n</code> thoát mã <code>0</code>; đoạn kiểm SLO 10 dòng của ta đã bắt gọn cả hai lỗi phá ngưỡng và chặn luồng CI sạch sẽ.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào dấu tích xanh CI chỉ vì <code>jmeter -n</code> trả về mã thoát <code>0</code>.</strong> Đừng bao giờ chỉ thả mỗi lệnh <code>jmeter -n -t plan.jmx -l results.jtl</code> vào GitHub Actions hay Jenkins rồi tưởng xanh nghĩa là API đạt SLO. Luôn gắn tiếp một bước đọc <code>results.jtl</code> (hoặc <code>html-report/statistics.json</code>) và thoát khác 0 ngay khi <code>Error%</code> hoặc <code>p95</code>/<code>p99</code> vượt ngưỡng.</p></div>

<div class="note-ct"><strong>Liên hệ trực tiếp với <code>cuongthai.com</code> và đợt OJT sắp tới của bạn:</strong> Với hệ thống 1 VPS 6 GB của chính <code>cuongthai.com</code> và đồ án LabFlow cá nhân, Grafana k6 vẫn nhanh viết và dễ review Git hơn. Nhưng ngay khi bước vào kỳ OJT ở FPT Software hay các dự án doanh nghiệp Java/ngân hàng, rất hay có chuyện đội QA bàn giao sẵn một bộ JMeter <code>.jmx</code>. Giờ đây bạn sẽ không lúng túng hay bấm bừa nút &quot;Start&quot; trên GUI: bạn kiểm tra ngay Thread Group (Loop Count vs. Duration, Đóng vs. Mở), tắt sạch mọi <code>View Results Tree</code>, chạy <code>jmeter -n -t ... -l ... -e -o ...</code> trên máy phát tách biệt, soi <code>Latency</code> so với <code>elapsed</code> và bọc thêm bước chốt mã thoát CI.</div>

<h3>6. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu… thì sao?&quot; cực hay gặp ngoài công ty</h4>
<ul>
  <li><strong>Nếu kỹ sư QA để quên <code>View Results Tree</code> đang bật bên trong <code>plan.jmx</code>, vì nghĩ chạy dòng lệnh <code>-n</code> sẽ tự bỏ qua?</strong> Ở chế độ CLI <code>-n</code> không có visualizer Swing nên <code>View Results Tree</code> <strong>không</strong> vẽ giao diện và <strong>không</strong> giữ cây kết quả trong RAM. Tuy nhiên, nó vẫn tốn đĩa và CPU nếu có cấu hình <em>Filename</em> ghi mẫu/thân phản hồi (nhất là XML) ra tệp — còn các Listener không dùng giao diện như <code>Backend Listener</code> thì vẫn chạy bình thường! Vì thế vẫn nên chủ động chuột phải <em>Disable</em> hoặc xoá sạch Listener gỡ lỗi trước khi commit tệp <code>.jmx</code> để tránh rủi ro ghi đĩa ngoài ý muốn.</li>
  <li><strong>Nếu bạn chạy 2.000 thread JMeter cổ điển trên laptop nhỏ hoặc container 2 GB với heap mặc định (<code>-Xmx1g</code>)?</strong> Mỗi thread JVM cổ điển chiếm bộ nhớ stack riêng (thường ~1 MB mặc định) cộng bộ đệm HTTP client và biến cục bộ. JVM sẽ rơi vào vòng xoáy dừng GC liên tục (tạo độ trễ giả 3 giây cho API) hoặc sập hẳn với <code>java.lang.OutOfMemoryError: Java heap space</code> hay <code>unable to create native thread</code>. Cách xử lý: luôn theo dõi CPU/RAM của chính máy phát tải (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>), chỉnh <code>HEAP</code> hợp lý trên VM chuyên dụng, hoặc chia sang nhiều máy worker JMeter.</li>
  <li><strong>Nếu Báo cáo HTML hiện thông lượng tụt thấp bất thường và biểu đồ &quot;Transactions Per Second&quot; có khoảng trống dài ở giữa?</strong> Kiểm ngay hai nguyên nhân: (1) có lỡ ghi nối đuôi vào tệp <code>.jtl</code> cũ từ hôm qua không? (2) có đặt <code>Loop Count</code> nhỏ cố định kèm <code>Ramp-up</code> dài khiến các thread sớm chết trước khi thread muộn chạy (giống hệt Demo 1 Phần A) không?</li>
</ul>

<h4>Sự cố thật và bài học vận hành</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; đợt mở bán trước Ticketmaster Eras Tour (15/11/2022):</strong> Cả hai sự cố nổi tiếng này đều rơi vào tình trạng quá tải nghiêm trọng khi mở cửa đón lưu lượng thực tế khổng lồ. Tách riêng thành bài học kiểm thử tải nói chung (không gán nguyên nhân hai sự cố trên cho cấu hình cụ thể nào): dù dùng JMeter, k6 hay Gatling, việc chạy một Thread Group mô hình Đóng thiếu đồng thời thực sự — hay chỉ nhìn điểm APDEX mặc định quá rộng rãi mà bỏ qua phân vị đuôi và tỉ lệ lỗi — đều tạo ra cảm giác an toàn giả cực kỳ nguy hiểm trước giờ mở cửa.</li>
  <li><strong>Bài học thật từ <code>cuongthai.com</code> (10/10/2026 &amp; VPS OOM exit 137):</strong> Chạy test cục bộ với khoá lưu trữ R2 thật từng để lại 98 tệp rác trên bucket production và bắn email thật tới địa chỉ giả; còn chạy tác vụ nặng ngay trên cùng VPS 6 GB từng bị OOM killer giết (<code>exit 137</code>). Trong JMeter, đúng hai thảm hoạ y hệt xảy ra khi ai đó quên đổi tên miền production ghi cứng trong <code>HTTP Request Defaults</code>, bỏ email khách hàng thật vào <code>CSV Data Set Config</code>, hoặc chạy JMeter ngay trên VPS chứa backend. Luôn tham số hoá <code>-Jhost</code> với mặc định an toàn (<code>127.0.0.1</code>), chỉ dùng dữ liệu test giả trong hộp cát, và chạy JMeter từ máy tách biệt (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>).</li>
</ul>

<h4>Góc kẻ xấu: lộ bí mật trong tệp <code>.jmx</code>/<code>.jtl</code> và mở hớ cổng RMI của JMeter</h4>
<ul>
  <li><strong>Góc nhìn 1 — Rò rỉ mật khẩu, token và dữ liệu cá nhân trong <code>.jmx</code> và <code>.jtl</code>:</strong> Vì tệp <code>.jmx</code> là XML văn bản thuần, nhiều người hay dán thẳng Bearer token thật, mật khẩu Basic Auth, chuỗi kết nối CSDL (cho JDBC sampler) hoặc tệp CSV tài khoản khách thật vào giao diện — rồi commit <code>plan.jmx</code> lên Git hoặc đính kèm tệp <code>.jtl</code> dạng XML chứa trọn nội dung phản hồi JSON khách hàng lên phiếu Jira! <strong>Cách phòng thủ:</strong> tuyệt đối không lưu bí mật trong <code>.jmx</code> (tiêm lúc chạy qua <code>-Jtoken=...</code> hoặc biến môi trường), luôn ghi <code>.jtl</code> dạng CSV gọn không chứa body phản hồi, thêm <code>*.jtl</code> vào <code>.gitignore</code> và chỉ dùng tài khoản test giả (xem thêm nguyên tắc giữ bí mật ở <a href="/courses/web-security">khoá Web Security</a>).</li>
  <li><strong>Góc nhìn 2 — Mở hớ chế độ phân tán RMI (<code>jmeter-server</code>) và nguy cơ bị mượn tay DDoS:</strong> Chế độ chạy phân tán của JMeter (<code>-R</code>) dùng Java RMI nhận kịch bản từ máy điều khiển. Nếu một máy <code>jmeter-server</code> bị mở cổng ra IP công khai mà người vận hành lại lười nên tắt mã hoá bằng cách đặt <code>server.rmi.ssl.disable=true</code>, kẻ xấu có thể chiếm quyền máy phát tải đó để bắn HTTP flood tấn công hệ thống bên thứ ba (bạn sẽ học kỹ về cơ chế và phòng thủ DDoS ở <a href="/courses/ddos-protection">khoá DDoS Protection</a>). <strong>Cách phòng thủ:</strong> giữ nguyên RMI SSL mặc định, chỉ đặt máy worker JMeter trong mạng nội bộ riêng/VPN, tắt máy ngay sau khi đo xong, và chỉ bắn tải vào hệ thống có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Các đội QA và kỹ sư hiệu năng bài bản quản lý kịch bản JMeter với kỷ luật chặt chẽ ngang hàng mã nguồn sản phẩm — không bao giờ bấm chạy tuỳ hứng trên GUI máy cá nhân:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tệp <code>.jmx</code> tham số hoá trong Git, sạch Listener nặng</div><div class="lz-nsub">Mọi host, cổng, số thread, ramp-up và thời lượng đều dùng <code>&#36;{__P(...)}</code>. Toàn bộ <code>View Results Tree</code> và Listener bảng phải tắt sạch trước khi mở Pull Request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt kế hoạch đo &amp; chạy smoke trên staging được duyệt</div><div class="lz-nsub">Chạy lướt 1–2 thread trên staging đã báo trước để xác nhận luồng lấy token, tệp CSV dữ liệu giả và các Assertion đều xanh trước khi bung tải lớn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy CLI <code>-n</code> trên VM phát tải tách biệt</div><div class="lz-nsub">Chạy <code>jmeter -n -t plan.jmx -l run-ts.jtl -e -o report-ts/</code> với <code>HEAP</code> đã chỉnh, theo dõi CPU/RAM máy phát song song bảng USE/RED của máy chủ đích.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chặn SLO tự động trong CI &amp; lưu Báo cáo HTML</div><div class="lz-nsub">Chạy script phân tích <code>run-ts.jtl</code> (hoặc <code>statistics.json</code>) để trả mã thoát khác 0 nếu vượt SLO, đồng thời lưu thư mục HTML Dashboard làm artifact so sánh trước/sau gửi tech lead.</div></div></div>
</div>

<p>Ở các bài tiếp theo của Chương 5, bạn sẽ học cách các đội Java/Spring Boot viết mô phỏng tải dưới dạng code trên JVM với <strong>Gatling</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>), đo nhanh một endpoint trong vài giây bằng nhóm <strong>công cụ gọn nhẹ</strong> như <code>wrk</code>/<code>autocannon</code>/<code>vegeta</code>/<code>Locust</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>), ghép tất cả vào <strong>bảng quyết định chọn công cụ</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a>) và thực chiến trọn vẹn ở <strong>Lab 5</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Bài 5.5</a>).</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao không nên chạy load test JMeter ở chế độ GUI, và bạn dùng câu lệnh nào để thay thế?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chế độ GUI Swing của JMeter chỉ dành cho việc soạn kịch bản và gỡ lỗi với 1–2 thread. Khi bắn tải lớn, việc vẽ giao diện và chạy các Listener như <code>View Results Tree</code> ngốn rất nhiều CPU và bộ nhớ JVM heap, gây các đợt dừng GC làm phình giả độ trễ đo được và bóp nghẹt RPS — biến chính máy phát tải thành nút thắt. Khi đo thật, tôi tắt sạch Listener nặng và chạy chế độ dòng lệnh không giao diện: <code>jmeter -n -t plan.jmx -l results.jtl -e -o html-report</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu đã chạy bằng cờ <code>-n</code> rồi thì có để nguyên <code>View Results Tree</code> bật trong tệp <code>.jmx</code> được không?&quot; (Trả lời: Ở chế độ <code>-n</code> không có visualizer Swing nên <code>View Results Tree</code> không vẽ và không giữ cây kết quả trong RAM; tuy nhiên nếu có cấu hình ghi ra tệp thì nó vẫn tốn đĩa/CPU, còn <code>Backend Listener</code> vẫn chạy — vì vậy vẫn nên tắt Listener gỡ lỗi trước khi commit <code>.jmx</code>.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời &quot;GUI chỉ cho nhập tối đa 10 user&quot; (sai — GUI vẫn cho bạn gõ 1.000 thread, nó chỉ âm thầm làm sai lệch số liệu rồi sập OOM).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1–2 năm] &quot;Một bạn QA cấu hình <code>Threads = 100</code>, <code>Ramp-up = 60s</code>, <code>Loop Count = 3</code> rồi báo cáo API chịu ngon 100 người dùng đồng thời. Bạn sẽ kiểm tra điều gì đầu tiên?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tôi mở ngay biểu đồ <strong>Active Threads Over Time</strong> trong Báo cáo HTML. Nếu 3 vòng lặp chỉ chạy mất 5 giây trong khi việc mở 100 thread trải dài suốt 60 giây, các thread đầu đã chạy xong và tắt trước khi các thread sau kịp khởi động — độ đồng thời thật chỉ đạt đỉnh ~8–9 thread (<code>100 / 60 &times; 5 &approx; 8,3</code>) chứ chưa bao giờ chạm 100! Muốn giữ đúng 100 người dùng đồng thời ổn định, phải đổi <code>Loop Count</code> sang <strong>Infinite</strong> và đặt <strong>Duration</strong> trong Thread Group Scheduler (đồng thời cân nhắc xem bài toán có cần Open Model Thread Group thay cho mô hình Đóng hay không).</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Thế sao không đặt luôn <code>Ramp-up = 0</code> để cả 100 thread chạy cùng lúc từ đầu?&quot; (Trả lời: <code>Ramp-up = 0</code> tạo cú đánh úp đồng thời tại giây 0 làm ngập pool/cache nguội và kéo vọt phân vị khởi động một cách giả tạo như Demo 1 đã chứng minh.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Mặc định tin rằng cứ gõ <code>Threads = 100</code> là chắc chắn có 100 request đang bay đồng thời bất kể vòng lặp và think time.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2–3 năm] &quot;Trong Báo cáo HTML của JMeter, <code>GET /api/reports/export</code> hiện <code>Latency (Avg) = 6 ms</code>, <code>Elapsed (Avg) = 50 ms</code>, <code>APDEX = 0,97</code>, còn job CI thoát mã 0 dù <code>POST /api/bookings</code> dính 6% lỗi HTTP 500. Hãy giải thích cả ba hiện tượng.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> (1) <code>Latency</code> là TTFB (byte đầu về sau 6 ms), còn <code>Elapsed</code> là tổng thời gian nhận đủ byte cuối (50 ms) — khoảng chênh 44 ms là thời gian sinh và truyền phần thân (ngoài thực tế có thể do mạng chậm, ứng dụng serialize từng phần, hoặc stream từ cursor DB chậm, nên phải đo phía server mới biết do DB, app hay mạng). (2) Ngưỡng APDEX mặc định của JMeter quá rộng rãi (<code>T = 500 ms, F = 1.500 ms</code>), che lấp độ chậm của API nhanh trừ khi chỉnh lại <code>apdex_satisfied_threshold</code> trong <code>user.properties</code>. (3) <code>jmeter -n</code> luôn trả mã thoát <code>0</code> khi JMeter chạy hết kịch bản dù assertion hỏng — nên CI bắt buộc phải có bước phân tích <code>.jtl</code> hoặc <code>statistics.json</code> để chủ động thoát mã khác 0 khi phá SLO.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao cột <code>Connect</code> trong <code>.jtl</code> hiện <code>2 ms</code> ở dòng đầu rồi bằng <code>0 ms</code> ở các dòng sau?&quot; (Trả lời: Do bật HTTP Keep-Alive nên các lượt sau dùng lại socket TCP sẵn có, không tốn thời gian bắt tay TCP mới.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nhầm cột <code>Latency</code> của JMeter là tổng thời gian phản hồi, hoặc nghĩ JMeter CLI tự báo đỏ CI giống threshold của k6.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] &quot;Đội bạn tiếp nhận bộ JMeter 5 năm tuổi cho một hệ thống Java/PostgreSQL. Khi chạy 500 thread, JMeter báo <code>p99 = 1.800 ms</code> trong khi APM/Prometheus phía server chỉ báo <code>p99 = 45 ms</code>. Bạn chẩn đoán và hiện đại hoá thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chênh lệch 40 lần giữa <code>p99</code> phía client và server chỉ thẳng tới đường mạng trung gian (proxy/NAT/WAF) hoặc <strong>chính máy phát tải JMeter đang bão hoà</strong>. Tôi kiểm tra CPU máy phát, log GC của JVM, cỡ heap (<code>-Xmx</code>), giới hạn luồng/FD hệ điều hành, và soát <code>.jmx</code> tìm các Listener bật ngầm hay script BeanShell/Groovy nặng. Ngắn hạn: gỡ sạch Listener nặng, chạy CLI <code>-n -l</code> dạng CSV, chỉnh heap, chuyển các kịch bản cần nhịp đến ổn định sang Open Model Thread Group và gắn chốt chặn SLO cho CI. Dài hạn: cân nhắc chuyển các bộ test HTTP sang công cụ viết bằng code dễ review Git (k6 hoặc Gatling), chỉ giữ JMeter cho các giao thức doanh nghiệp đặc thù như JDBC/JMS.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao BeanShell PostProcessor là sát thủ hiệu năng khét tiếng trong JMeter so với JSR223 + Groovy?&quot; (Trả lời: BeanShell thông dịch lại chậm từng mẫu mà không có bộ nhớ đệm biên dịch hiệu quả, còn JSR223 + Groovy bật cache biên dịch chạy nhanh hơn rất nhiều trên JVM.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Vội đi nâng cấu hình server backend hoặc thêm index CSDL trong khi <code>p99</code> phía server vốn chỉ có 45 ms.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tự mắt thấy bẫy Ramp-up &amp; Loop Count (Demo 1):</strong> Chạy <code>node chay/perf-5-1-jmeter/01-thread-group-rampup-and-model.mjs</code>. Ghi lại chuỗi <code>Active Threads</code> ở Phần A Dòng 2 (<code>[5, 9, 9, ...]</code>). Tạm tăng hằng <code>LOOPS_PER_THREAD</code> từ <code>6</code> lên <code>30</code>, chạy lại và quan sát số thread sống đồng thời leo sát dần về <code>NUM_THREADS = 40</code> (nhớ trả lại <code>6</code> sau khi thử). Đồng thời đối chiếu RPS giữa mô hình Đóng và Mở ở Phần B.</li>
  <li><strong>Đo sai lệch do Listener nặng trên chính máy bạn (Demo 2):</strong> Chạy <code>node chay/perf-5-1-jmeter/02-heavy-listener-distortion.mjs</code>. Ghi lại mức tăng RPS, độ giảm <code>Client p99</code> ảo và <code>HeapDelta</code> giữa Chế độ 1 (<code>Unbounded Body Store</code>) và Chế độ 3 (<code>Lean CSV Stream</code>) trong khi xác nhận <code>True Srv p99</code> hầu như đứng yên. Tạm nhân đôi <code>PAYLOAD_RECORDS</code> từ <code>260</code> lên <code>520</code> (payload ~106 KB), chạy lại và xem RAM Chế độ 1 phình gấp đôi còn Chế độ 3 vẫn phẳng (nhớ khôi phục về <code>260</code>).</li>
  <li><strong>Soi tệp <code>.jtl</code> 17 cột thật và thử phản ứng chốt chặn CI (Demo 3):</strong> Chạy <code>node chay/perf-5-1-jmeter/03-jtl-parser-and-html-dashboard.mjs</code>. Mở tệp <code>chay/perf-5-1-jmeter/labflow-run.jtl</code> vừa sinh ra, tìm một dòng của <code>GET /api/reports/export</code> và kiểm chứng trực tiếp trên CSV thô rằng cột 2 (<code>elapsed</code>) lớn hơn hẳn cột 15 (<code>Latency</code>). Sau đó siết <code>APDEX_T_STRICT_MS</code> từ <code>100</code> xuống <code>40</code> (để thấy điểm APDEX tụt thêm) và nâng <code>SLO_P95_MAX_MS</code> từ <code>80</code> lên <code>150</code>, chạy lại để thấy lỗi breach <code>p95</code> biến mất trong khi breach <code>Error%</code> vẫn giữ chốt chặn CI ở trạng thái <code>FAIL</code> (trả lại giá trị gốc sau khi thử).</li>
  <li><strong>Cập nhật <code>perf-log.md</code> cho dự án LabFlow:</strong> Mở tệp <code>perf-log.md</code> (tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) và bổ sung mục <strong>Bài 5.1 — Checklist rà soát kịch bản JMeter</strong> gồm 5 mục bạn sẽ luôn kiểm trước khi chạy tệp <code>.jmx</code> của đội QA (tắt sạch Listener nặng, kiểm Loop Count vs. Duration, kiểm mô hình Đóng vs. Mở, tham số hoá <code>-Jhost</code> trỏ staging, gắn chốt chặn mã thoát CI đọc <code>.jtl</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình trong <code>chay/perf-5-1-jmeter/</code> chạy xong sạch sẽ trên máy bạn, bạn tự đối chiếu được <code>elapsed &gt; Latency</code> trực tiếp trong tệp <code>labflow-run.jtl</code>, thấy rõ mức phình RAM khi nhân đôi <code>PAYLOAD_RECORDS</code> ở Demo 2, và đã lưu đủ checklist 5 điểm vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Test Plan / <code>.jmx</code> (Kế hoạch kiểm thử)</span><span class="v">Cây cấu hình gốc dạng XML của JMeter chứa toàn bộ Thread Group, Config Element, Sampler, Timer, Assertion và Listener.</span></div>
<div class="kv"><span class="k">Thread Group (Nhóm luồng)</span><span class="v">Thành phần điều phối tải định nghĩa số thread người dùng ảo, thời gian ramp-up và số vòng lặp/thời lượng; bản cổ điển chạy mô hình Đóng (1 luồng JVM mỗi user).</span></div>
<div class="kv"><span class="k">Sampler (Bộ gửi yêu cầu)</span><span class="v">Một hành động gửi request tới hệ thống đích (HTTP Request, JDBC, SOAP, JMS) sinh ra đúng một kết quả đo có thời gian.</span></div>
<div class="kv"><span class="k">Listener (Bộ lắng nghe kết quả)</span><span class="v">Thành phần thu thập hoặc hiển thị kết quả đo; các Listener GUI nặng như <code>View Results Tree</code> làm sai số liệu và phải tắt trước khi chạy tải.</span></div>
<div class="kv"><span class="k">CLI / Non-GUI Mode (Chế độ dòng lệnh <code>-n</code>)</span><span class="v">Cách chạy JMeter không giao diện (<code>jmeter -n -t ... -l ... -e -o ...</code>), bắt buộc cho mọi bài đo tải thật và tự động hoá CI.</span></div>
<div class="kv"><span class="k"><code>.jtl</code> Log File (Tệp nhật ký kết quả JMeter)</span><span class="v">Tệp CSV 17 cột lưu từng mẫu đo gồm <code>elapsed</code> (tổng thời gian), <code>Latency</code> (TTFB), <code>Connect</code>, mã phản hồi, số byte và số thread đang hoạt động.</span></div>
<div class="kv"><span class="k">APDEX (Chỉ số hài lòng hiệu năng)</span><span class="v">Điểm hiệu năng từ <code>0</code> đến <code>1</code> trên Báo cáo HTML của JMeter tính theo ngưỡng Hài lòng (<code>T</code>) và Chấp nhận được (<code>F</code>) — mặc định <code>500/1.500 ms</code> quá lỏng cho API nhanh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Biết JMeter vì doanh nghiệp và đội QA dùng rất rộng:</strong> Ra đời năm <strong>1998</strong> trên nền JVM, Apache JMeter hỗ trợ đa giao thức (HTTP, JDBC, SOAP, JMS) nên đọc hiểu cây <code>.jmx</code> là kỹ năng cực kỳ thực dụng khi đi OJT và làm việc doanh nghiệp.</li>
  <li><strong>Soát kỹ cấu hình Thread Group:</strong> Tránh <code>ramp_time = 0</code> (đánh úp khởi động), tránh ghép <code>Ramp-up</code> dài với <code>Loop Count</code> nhỏ cố định (hãy dùng <strong>Infinite + Duration</strong>), và nhớ Thread Group cổ điển là mô hình Đóng tự hãm tốc khi server khựng trừ khi chuyển sang Open Model Thread Group.</li>
  <li><strong>GUI chỉ để soạn, dòng lệnh <code>-n</code> mới để chạy:</strong> Không bao giờ bắn tải thật trên giao diện Swing; luôn chạy <code>jmeter -n -t plan.jmx -l results.jtl -e -o html-report</code>, xoá tệp kết quả cũ trước khi chạy và chỉnh rõ cỡ <code>HEAP</code> cho JVM.</li>
  <li><strong>Gỡ sạch Listener nặng trước khi chạy:</strong> Trong mô phỏng Node.js ở Demo 2, chuyển từ lưu body không giới hạn (Chế độ 1) sang ghi luồng CSV gọn (Chế độ 3) giúp RPS tăng <strong>5,50 lần</strong>, cắt <code>p99</code> ảo giảm <strong>3,72 lần</strong> và thu nhỏ <code>+121,4 MB</code> RAM giữ trong heap xuống chỉ còn tệp log <code>42,2 KB</code> trên cùng một server không đổi — minh hoạ trực quan vì sao cần tắt các Listener GUI gỡ lỗi khi chạy JMeter thật.</li>
  <li><strong>Đọc Báo cáo HTML có tư duy phản biện:</strong> Luôn tách bạch <code>Latency</code> (TTFB) với <code>elapsed</code> (tổng thời gian tải xong), và siết lại ngưỡng APDEX trong <code>user.properties</code> để ngưỡng mặc định <code>500/1.500 ms</code> không che giấu API chậm.</li>
  <li><strong>Vá bẫy mã thoát 0 trong CI và giữ sạch bí mật:</strong> Luôn bọc sau <code>jmeter -n</code> một bước kiểm <code>.jtl</code> thoát mã <code>1</code> khi phá SLO, truyền host/token bằng <code>-J</code> thay vì ghi cứng vào XML, và tuyệt đối không mở hớ cổng RMI ra Internet.</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache JMeter</span><span class="lc-sub">Tra cứu cấu trúc Test Plan, Best Practices (GUI vs. CLI -n, tắt Listener nặng), định dạng cột CSV .jtl và trình tạo Báo cáo HTML Dashboard.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Đối chiếu kịch bản JavaScript, executor Mở/Đóng và mã thoát khác 0 của threshold trong k6 trực tiếp với quy trình .jmx của JMeter.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">Xem trước công cụ tạo tải lớn còn lại trên nền JVM (viết mô phỏng bằng code Java/Kotlin/Scala) sẽ học tiếp ngay ở Bài 5.2.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Tài liệu chính thức của công cụ ab dùng ở Demo 1 để kiểm chứng sức khoẻ cơ sở ở tải thấp của máy chủ LabFlow.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Vì sao số liệu phía máy phát tải luôn phải đối chiếu cùng Bốn tín hiệu vàng phía server để tránh bị Listener hay máy phát đánh lừa.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu node:http, node:child_process fork và node:perf_hooks monitorEventLoopDelay dùng trong cả ba demo chạy thật của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Gatling: simulations as code on the JVM|||5.2 — Gatling: mô phỏng dưới dạng mã trên JVM",
      slug: "perf-5-2-gatling",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết kịch bản tải Gatling dưới dạng mã (DSL Java/Kotlin/Scala) trên nền Netty không chặn của JVM, đo thật 1-thread-per-VU vs async NIO trên OpenJDK 21, phân biệt injectOpen và injectClosed kèm CSV Feeder & Session, đọc Báo cáo HTML (bẫy ngưỡng 800/1200ms) cùng assertion tự trả mã lỗi CI, và tích hợp thẳng vào dự án Spring Boot (LabFlow) bằng Maven/Gradle.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · JMeter, Gatling and other tools</span>
<h2>Gatling: writing high-concurrency load simulations as code on the JVM for Spring Boot teams</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>, you saw why enterprise QA teams love Apache JMeter — and also why backend developers groan when reviewing a 900-line <code>.jmx</code> XML diff or tuning hundreds of OS threads per virtual user. <strong>Gatling</strong> solves both headaches right inside the Java Virtual Machine (JVM): you write load tests as clean, strongly typed code in <strong>Java, Kotlin, or Scala</strong>, run thousands of virtual users on a tiny non-blocking <strong>Netty</strong> event-loop pool, switch cleanly between <strong>Open (<code>injectOpen</code>)</strong> and <strong>Closed (<code>injectClosed</code>)</strong> injection profiles, fail CI automatically with built-in <strong>assertions</strong>, and hand tech leads a rich standalone <strong>HTML report</strong>. By the end of this lesson, you will prove on real <strong>OpenJDK 21</strong> how non-blocking async I/O cuts peak JVM threads by <strong>8.0&times;</strong> for the exact same concurrency, measure how <code>injectOpen</code> exposes a <strong>2.10&times; higher tail <code>p99</code></strong> that <code>injectClosed</code> hides during a DB hiccup, expose Gatling&#39;s default <strong>800 ms / 1,200 ms</strong> chart-indicator trap, and wire Gatling straight into your <strong>Spring Boot LabFlow</strong> Maven/Gradle repository.</p>

<h3>1. Why Gatling exists on the JVM: non-blocking Netty vs. one thread per user (Demo 1)</h3>
<p>Return to our <strong>lunchtime pho shop</strong>. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>, classic JMeter&#39;s <code>Thread Group</code> acted like assigning <strong>one dedicated waiter per dining table who stands completely frozen beside the kitchen window</strong> until that single bowl is served: 200 tables meant 200 waiters crowding the aisle, each needing their own locker (JVM OS thread stack). <strong>Gatling</strong> redesigns the floor around an <strong>asynchronous event-loop dispatcher</strong>: a handful of fast floor coordinators (Netty I/O threads) take orders from hundreds or thousands of tables, hand them to the kitchen, and immediately walk to the next table without ever blocking on I/O.</p>

<p>Under the hood, Gatling runs on the <strong>JVM</strong> and powers its HTTP/WebSocket traffic with <strong>Netty</strong>, an asynchronous, event-driven network engine built on Java&#39;s non-blocking I/O selectors. That design gives Java and Spring Boot teams four immediate advantages over classic XML-based GUI tools:</p>
<ul>
  <li><strong>Simulations as code in Git:</strong> Every test is a real <code>.java</code>, <code>.kt</code>, or <code>.scala</code> class. You get IDE autocomplete, compile-time type safety, clean Pull Request diffs, reusable helper methods, and zero bloated XML merges.</li>
  <li><strong>High concurrency with tiny thread footprint:</strong> Because virtual users are lightweight state machines multiplexed onto a small Netty event loop rather than 1-to-1 OS threads, one load-generator box comfortably drives far higher concurrency without reserving a thread stack (&approx;1 MB of virtual address space) and paying OS context-switching overhead per user; RAM still grows with the number of users (<code>Session</code> state, connections), but each user costs far less than a dedicated OS thread.</li>
  <li><strong>First-class Open and Closed injection DSL:</strong> Instead of bolting plugins onto a thread-group loop, Gatling separates <em>what a user does</em> (<code>ScenarioBuilder</code>) from <em>how users arrive</em> (<code>injectOpen(...)</code> vs. <code>injectClosed(...)</code>).</li>
  <li><strong>Native CI exit-code gates + rich HTML reports:</strong> Unlike JMeter&#39;s exit-code-0 surprise from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>, Gatling&#39;s built-in <code>assertions(...)</code> automatically exit non-zero when an SLO fails, while always producing an interactive static HTML report under <code>target/gatling/</code>.</li>
</ul>

<table>
<thead>
<tr><th>Dimension</th><th>Grafana k6 (Ch. 3–4)</th><th>Apache JMeter (5.1)</th><th>Gatling (This Lesson)</th></tr>
</thead>
<tbody>
<tr><td><strong>Runtime Engine</strong></td><td>Compiled Go + embedded JS</td><td>JVM · Classic 1 OS thread/VU (blocking)</td><td><strong>JVM · Non-blocking Netty event loop</strong></td></tr>
<tr><td><strong>Authoring Style</strong></td><td>JavaScript / TypeScript code</td><td>Desktop Swing GUI &rarr; <code>.jmx</code> XML</td><td><strong>Code DSL in Java, Kotlin, or Scala</strong></td></tr>
<tr><td><strong>Git PR Review</strong></td><td>Very clean</td><td>Noisy XML diffs</td><td><strong>Very clean (same IDE as Spring Boot)</strong></td></tr>
<tr><td><strong>Open vs. Closed Model</strong></td><td>Arrival-rate vs. VU executors</td><td>Open Model TG vs. classic TG</td><td><strong>Explicit <code>injectOpen</code> vs. <code>injectClosed</code></strong></td></tr>
<tr><td><strong>CI Pass/Fail Exit Code</strong></td><td>Built-in <code>thresholds</code> (non-zero)</td><td>CLI exits <code>0</code> (needs external script)</td><td><strong>Built-in <code>assertions</code> (non-zero)</strong></td></tr>
<tr><td><strong>Offline HTML Report</strong></td><td>Community summary / Grafana</td><td>Built-in HTML Dashboard (<code>-e -o</code>)</td><td><strong>Built-in interactive HTML report</strong></td></tr>
</tbody>
</table>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Java Core 5.3 — NIO Selector</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1 — Thread lifecycle</a>: you already know why a non-blocking <code>Selector</code> multiplexes hundreds of sockets on a few threads while classic blocking I/O ties up one OS platform thread (and its stack memory) per concurrent request.</p></div>

<h4>Demo 1: Proving on real OpenJDK 21 why Gatling&#39;s non-blocking model beats 1-thread-per-VU</h4>
<p>Never take an architectural claim on faith — measure it! In <code>chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code> and <code>chay/perf-5-2-gatling/JvmLoadCompare.java</code>, we spin up a local LabFlow server on <code>127.0.0.1:19724</code> (with a realistic <code>25 ms</code> simulated DB query latency), verify low-load baseline health with ApacheBench (<code>ab</code>), and then compile and run a real <strong>OpenJDK 21</strong> benchmark driving <strong>180 concurrent virtual users &times; 4 requests = 720 requests</strong> in two modes against that exact same untouched server:</p>
<ol>
  <li><strong>Mode 1 — Blocking (1 JVM OS thread per VU):</strong> Spawns <code>180</code> platform threads calling blocking <code>HttpURLConnection</code> — mirroring a classic JMeter Thread Group.</li>
  <li><strong>Mode 2 — Async NIO (4 worker threads):</strong> Uses Java&#39;s non-blocking NIO <code>HttpClient.sendAsync()</code> on a tiny <code>4</code>-thread executor pool — the exact same event-loop multiplexing principle Gatling uses with Netty.</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// chay/perf-5-2-gatling/JvmLoadCompare.java (core comparison excerpt)</span>
<span class="tok-comment">// Mode 1: Blocking — 1 platform OS thread per virtual user</span>
for (int u = 0; u &lt; virtualUsers; u++) {
  Thread t = new Thread(() -&gt; {
    <span class="tok-comment">// Blocks this OS thread until the 25ms HTTP response finishes</span>
    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
    int code = conn.getResponseCode();
  }, &quot;vu-blocking-&quot; + u);
  t.start();
}

<span class="tok-comment">// Mode 2: Async NIO — tiny 4-thread pool multiplexing all 180 virtual users (Gatling/Netty principle)</span>
ExecutorService ioPool = Executors.newFixedThreadPool(4);
HttpClient asyncClient = HttpClient.newBuilder().executor(ioPool).build();
CompletableFuture&lt;Void&gt; f = asyncClient.sendAsync(req, HttpResponse.BodyHandlers.discarding())
    .handle((resp, ex) -&gt; { inFlightLimit.release(); return null; });</code></pre>

<p>Run Demo 1 on your machine (requires Node 22+ and JDK 21 on <code>PATH</code> or <code>JAVA_HOME</code>):</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, OpenJDK 21.0.9, target <code>127.0.0.1:19724</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | OpenJDK 21.0.9 | Target 127.0.0.1:19724
Workload: 180 concurrent virtual users x 4 reqs = 720 total reqs (server I/O delay = 25ms)

[BASELINE] ab -n 80 -c 4 -k -&gt; 133.07 RPS | p99=35ms

=== JVM GENERATOR ARCHITECTURE: 1-THREAD-PER-VU BLOCKING vs NON-BLOCKING ASYNC (GATLING/NETTY MODEL) ===
JVM Generator Model                  | PeakThreads | ThreadDelta |   RPS   |   p50   |   p95   |   p99   | WallSec | Err
-------------------------------------+-------------+-------------+---------+---------+---------+---------+---------+----
1. Blocking (1 OS thread / VU)       |         191 |        +181 |  4839.6 |  28.5ms |  49.0ms |  51.6ms |   0.15s |   0
2. Async NIO (4 worker threads)      |          24 |         +14 |  4980.2 |  27.9ms |  40.6ms |  41.3ms |   0.14s |   0

=&gt; For the exact same 180 concurrent virtual users on the JVM:
   - Blocking model spawned 191 peak JVM threads (+181 new OS threads).
   - Non-blocking async model (Gatling/Netty principle) used only 24 peak JVM threads (8.0x fewer threads) and delivered 1.03x throughput (4980.2 vs 4839.6 RPS).</div>

<p>Look at <code>PeakThreads</code> and <code>ThreadDelta</code> side by side! Driving the <strong>exact same 180 virtual users</strong>, the classic blocking model jumped to <strong><code>191</code> live JVM threads (<code>+181</code> new OS threads)</strong>, whereas the non-blocking NIO model drove the exact same 180 concurrent users with only <strong><code>24</code> peak JVM threads (<code>+14</code> threads &mdash; <code>8.0&times;</code> fewer threads)</strong>. Note: do <em>not</em> over-interpret the small <code>p99</code> / <code>RPS</code> gap (<code>51.6</code> vs. <code>41.3 ms</code>; <code>4839.6</code> vs. <code>4980.2 RPS</code>) from this single <code>0.14&ndash;0.15 s</code> run on a barely warmed JVM &mdash; it compares two different HTTP client implementations (<code>HttpURLConnection</code> vs. <code>java.net.http.HttpClient</code>), and per-request latency timers start after <code>startGate</code> when threads have already been created, so this short run only proves the <strong>thread-count gap</strong>, not a latency or throughput advantage. Now scale that thread footprint to 5,000 virtual users: a blocking generator tries to spawn 5,000 OS threads &mdash; reserving gigabytes of virtual address space (<code>&approx;1 MB</code>/thread under common JVM defaults); actual physical RAM used is lower (pages are committed only as touched) but still grows with thread count alongside OS context-switching overhead, while Gatling&#39;s Netty event loop keeps thread count nearly flat.</p>

<h3>2. Gatling DSL: Java, Kotlin and Scala — anatomy of a Simulation</h3>
<p>Historically, Gatling started with a <strong>Scala DSL</strong>, which scared away many Java/Spring Boot teams who did not want to learn Scala just to write load tests. Today (Gatling 3.7+), Gatling ships <strong>first-class official DSLs for Java, Kotlin, and Scala</strong> — all compiling to JVM bytecode and running on the exact same high-speed Netty engine! If your team writes Spring Boot in Java, you write Gatling in plain Java (<code>io.gatling.javaapi.*</code>).</p>

<p>Every Gatling <code>Simulation</code> class is built from <strong>five clean layers</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Protocol (<code>HttpProtocolBuilder</code>)</span><span class="lz-v">Shared HTTP configuration: <code>baseUrl</code>, default headers (<code>Accept</code>, <code>Content-Type</code>), connection policy (per-virtual-user pool by default, or <code>.shareConnections()</code> for a shared pool), HTTP/2, and TLS settings.</span></div>
<div class="lz-layer"><span class="lz-k">2. Feeder (<code>FeederBuilder</code>)</span><span class="lz-v">Injects test data (<code>csv(&quot;labflow-users.csv&quot;).circular()</code>, JSON, JDBC, or custom Java generators) into each virtual user&#39;s <code>Session</code> so requests do not hit fake cache with one static ID.</span></div>
<div class="lz-layer"><span class="lz-k">3. Scenario (<code>ScenarioBuilder</code>)</span><span class="lz-v">The step-by-step user journey: <code>feed(...)</code> &rarr; <code>exec(http(...).check(...))</code> &rarr; <code>pause(...)</code> (think time) &rarr; next <code>exec(...)</code> using Gatling Expression Language <code>#{var}</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Injection Profile (<code>setUp</code>)</span><span class="lz-v">Binds one or more scenarios to either an <strong>Open</strong> arrival schedule (<code>injectOpen(...)</code>) or a <strong>Closed</strong> concurrency schedule (<code>injectClosed(...)</code>).</span></div>
<div class="lz-layer"><span class="lz-k">5. Assertions (<code>assertions</code>)</span><span class="lz-v">Declarative SLO pass/fail gates (<code>global()</code>, <code>forAll()</code>, <code>details(&quot;...&quot;)</code>) that make <code>mvn gatling:test</code> exit non-zero automatically when breached.</span></div>
</div>

<p><strong>One crucial <code>HttpProtocolBuilder</code> default to know before running high-rate Open tests:</strong> by default, Gatling mimics real independent browsers &mdash; <strong>each virtual user owns its own isolated TCP/TLS connection pool</strong>. Under an Open workload (<code>injectOpen</code>) where new virtual users arrive and exit every second, Gatling continually opens fresh TCP/TLS handshakes. That is faithful when simulating end-user browsers or mobile apps, <em>but</em> at high arrival rates it can pile up <code>TIME_WAIT</code> sockets and cause <strong>ephemeral port exhaustion</strong> on the load-generator machine if OS limits are not tuned. If your real caller is a backend service or API gateway calling another service over a persistent keep-alive pool, add <code>.shareConnections()</code> on <code>http</code> so all virtual users share one global connection pool; conversely, <strong>do not</strong> enable <code>.shareConnections()</code> when simulating independent browsers, or you will artificially hide TCP/TLS handshake cost and server connection pressure.</p>

<p>Here is a complete, idiomatic <strong>Gatling Java DSL</strong> simulation for our LabFlow Spring Boot API — including CSV circular feeder, login token extraction with <code>jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)</code>, Gatling EL <code>#{authToken}</code> (note: modern Gatling 3.7+ uses <code>#{var}</code> instead of legacy <code>&#36;{var}</code> so it never clashes with Kotlin/Scala string interpolation!), realistic think time, Open injection, and CI assertions (<em>illustration — not executed on this authoring machine because Gatling is not installed here; the exact feeder, session correlation, injection, and assertion mechanics run live in Demos 2 &amp; 3 below</em>):</p>

<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/perf/LabFlowBookingSimulation.java (Gatling Java DSL — illustration)</span>
package com.labflow.perf;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import java.time.Duration;

public class LabFlowBookingSimulation extends Simulation {

  <span class="tok-comment">// Parameterize host, rate, duration &amp; SLO via JVM -D properties — never hardcode production!</span>
  private static final String BASE_URL =
      System.getProperty(&quot;baseUrl&quot;, &quot;http://127.0.0.1:8080&quot;);
  <span class="tok-comment">// Users/sec starting this 3-request journey (~x3 HTTP RPS; e.g., 50 users/s ~ 150 HTTP RPS)</span>
  private static final double TARGET_USERS_PER_SEC =
      Double.parseDouble(System.getProperty(&quot;targetUsersPerSec&quot;, &quot;50&quot;));
  private static final long RAMP_SEC =
      Long.parseLong(System.getProperty(&quot;rampSec&quot;, &quot;30&quot;));
  private static final long HOLD_SEC =
      Long.parseLong(System.getProperty(&quot;holdSec&quot;, &quot;120&quot;));
  private static final double MIN_SUCCESS_PCT =
      Double.parseDouble(System.getProperty(&quot;minSuccessPct&quot;, &quot;99.0&quot;));

  private final HttpProtocolBuilder httpProtocol = http
      .baseUrl(BASE_URL)
      .acceptHeader(&quot;application/json&quot;)
      .contentTypeHeader(&quot;application/json&quot;);

  <span class="tok-comment">// Reads src/test/resources/data/labflow-users.csv and wraps around cleanly</span>
  private final FeederBuilder&lt;String&gt; userFeeder =
      csv(&quot;data/labflow-users.csv&quot;).circular();

  private final ScenarioBuilder bookingJourney = scenario(&quot;LabFlow Registration Rush&quot;)
      .feed(userFeeder)
      .exec(
          http(&quot;POST /api/auth/login&quot;)
              .post(&quot;/api/auth/login&quot;)
              .body(StringBody(&quot;{&#92;&quot;studentId&#92;&quot;:&#92;&quot;#{studentId}&#92;&quot;,&#92;&quot;email&#92;&quot;:&#92;&quot;#{email}&#92;&quot;}&quot;))
              .check(
                  status().is(200),
                  jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)
              )
      )
      .pause(Duration.ofMillis(300), Duration.ofMillis(800))
      .exec(
          http(&quot;GET /api/rooms&quot;)
              .get(&quot;/api/rooms?building=#{building}&quot;)
              .header(&quot;Authorization&quot;, &quot;Bearer #{authToken}&quot;)
              .check(status().is(200))
      )
      .pause(Duration.ofMillis(500), Duration.ofSeconds(1))
      .exec(
          http(&quot;POST /api/bookings&quot;)
              .post(&quot;/api/bookings&quot;)
              .header(&quot;Authorization&quot;, &quot;Bearer #{authToken}&quot;)
              .body(StringBody(&quot;{&#92;&quot;roomCode&#92;&quot;:&#92;&quot;#{roomCode}&#92;&quot;}&quot;))
              .check(status().is(201))
      );

  {
    setUp(
        bookingJourney.injectOpen(
            rampUsersPerSec(1).to(TARGET_USERS_PER_SEC).during(Duration.ofSeconds(RAMP_SEC)),
            constantUsersPerSec(TARGET_USERS_PER_SEC).during(Duration.ofSeconds(HOLD_SEC))
        )
    )
    .protocols(httpProtocol)
    .assertions(
        global().successfulRequests().percent().gte(MIN_SUCCESS_PCT),
        details(&quot;POST /api/bookings&quot;).responseTime().percentile(95.0).lt(80),
        forAll().responseTime().max().lt(500)
    );
  }
}</code></pre>

<p>What if you join a company whose Spring Boot backend uses <strong>Kotlin</strong> or whose legacy Gatling suite is written in <strong>Scala</strong>? Because all three DSLs mirror the exact same method vocabulary, reading Kotlin or Scala takes seconds once you know Java DSL (<em>illustration — not executed here</em>):</p>

<pre><code class="language-kotlin"><span class="tok-comment">// Kotlin DSL (io.gatling.javaapi.* — notice raw strings and clean lambda style)</span>
class LabFlowKotlinSimulation : Simulation() {
  private val scn = scenario(&quot;LabFlow Registration Rush&quot;)
    .feed(csv(&quot;data/labflow-users.csv&quot;).circular())
    .exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms?building=#{building}&quot;).check(status().&#96;is&#96;(200)))
    .pause(Duration.ofMillis(500))

  init {
    setUp(scn.injectOpen(constantUsersPerSec(50.0).during(Duration.ofSeconds(60))))
      .protocols(http.baseUrl(&quot;http://127.0.0.1:8080&quot;))
  }
}</code></pre>

<pre><code class="language-scala"><span class="tok-comment">// Scala DSL (io.gatling.core.Predef._ &amp; io.gatling.http.Predef._ — concise duration syntax)</span>
class LabFlowScalaSimulation extends Simulation {
  val scn = scenario(&quot;LabFlow Registration Rush&quot;)
    .feed(csv(&quot;data/labflow-users.csv&quot;).circular)
    .exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms?building=#{building}&quot;).check(status.is(200)))
    .pause(500.millis)

  setUp(scn.inject(constantUsersPerSec(50).during(60.seconds)))
    .protocols(http.baseUrl(&quot;http://127.0.0.1:8080&quot;))
}</code></pre>

<p>Notice one subtle detail every developer loves to remember when reading existing Gatling repos: in <strong>Java &amp; Kotlin</strong>, Open and Closed methods are split into <code>injectOpen(...)</code> and <code>injectClosed(...)</code>; in <strong>Scala</strong>, both pass into <code>.inject(...)</code> while the step builders themselves determine Open vs. Closed. And watch Kotlin&#39;s backticks around <code>status().&#96;is&#96;(200)</code> because <code>is</code> is a reserved Kotlin keyword!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>.circular()</code> or <code>.random()</code> on a CSV Feeder and letting the default <code>.queue()</code> crash your simulation mid-run!</strong> By default, <code>csv(&quot;users.csv&quot;)</code> uses the <code>.queue()</code> strategy: each row is handed out <em>once</em> and then discarded. If your CSV has 500 synthetic students and your Open profile injects 501 users, Gatling immediately aborts with <code>Feeder is now empty, stopping engine</code>! Use <code>.queue()</code> only when every account must truly be consumed once (e.g., one-time coupon redemption); for general browsing/login tests, explicitly attach <code>.circular()</code> or <code>.random()</code>.</p></div>

<h3>3. Open vs. Closed injection profiles in Gatling (Demo 2)</h3>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> you learned why choosing between a Closed and Open workload model changes whether a test exposes or hides a queueing cliff, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a> you mapped that to k6 executors. Gatling makes the distinction impossible to overlook by forcing you to pick either <code>injectOpen(...)</code> or <code>injectClosed(...)</code>:</p>

<table>
<thead>
<tr><th>Gatling Java DSL Step</th><th>Model</th><th>k6 Equivalent (Ch. 4)</th><th>When to Use on LabFlow</th></tr>
</thead>
<tbody>
<tr><td><code>atOnceUsers(50)</code></td><td>Open</td><td>Shared iterations burst</td><td>Testing instant login spike (watch out for cold-start bias!).</td></tr>
<tr><td><code>rampUsers(200).during(60)</code></td><td>Open</td><td>Ramping arrival burst</td><td>Gradually admitting 200 distinct users over 60 seconds.</td></tr>
<tr><td><code>constantUsersPerSec(80).during(120)</code></td><td>Open</td><td><code>constant-arrival-rate</code></td><td>Steady public traffic: 80 new students arrive every second regardless of latency.</td></tr>
<tr><td><code>rampUsersPerSec(10).to(150).during(60)</code></td><td>Open</td><td><code>ramping-arrival-rate</code></td><td>Finding the knee/breakpoint as arrival rate climbs toward peak registration rush.</td></tr>
<tr><td><code>stressPeakUsers(1000).during(20)</code></td><td>Open</td><td>Spike stage</td><td>Short sharp wave simulating a flash-sale or lab-slot opening bell.</td></tr>
<tr><td><code>constantConcurrentUsers(25).during(120)</code></td><td>Closed</td><td><code>constant-vus</code></td><td>Systems with a hard physical seat cap (e.g., 25 lab kiosks or call-center agents).</td></tr>
<tr><td><code>rampConcurrentUsers(5).to(60).during(60)</code></td><td>Closed</td><td><code>ramping-vus</code></td><td>Stepping up fixed internal worker concurrency without uncontrolled queueing.</td></tr>
</tbody>
</table>

<p><strong>Crucial distinction between k6 and Gatling arrival rates (and connections):</strong> In k6&#39;s <code>constant-arrival-rate</code>, <code>rate: 50</code> means 50 <em>iterations</em> per second. In Gatling&#39;s <code>constantUsersPerSec(50)</code>, it means 50 <em>new virtual users starting their full scenario</em> every second. If each user executes 3 HTTP requests (<code>login</code> &rarr; <code>GET /rooms</code> &rarr; <code>POST /bookings</code>), then <code>constantUsersPerSec(50)</code> generates <strong><code>150</code> HTTP requests/sec</strong>! Always multiply users/sec by requests-per-journey when calculating target RPS. Also keep connection churn in mind: because Gatling isolates TCP/TLS connections per virtual user by default (unlike a shared keep-alive HTTP client), high-rate Open runs continuously open new sockets &mdash; watch for ephemeral port exhaustion on the generator box, and use <code>.shareConnections()</code> only when testing service-to-service callers.</p>

<h4>Demo 2: Live proof of CSV Feeder, Session correlation, and <code>injectClosed</code> vs. <code>injectOpen</code></h4>
<p>In <code>chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code>, we load a real synthetic CSV file (<code>chay/perf-5-2-gatling/labflow-users.csv</code>) with <code>.circular()</code> recycling, run the exact LabFlow Session journey (<code>POST /api/auth/login</code> &rarr; <code>saveAs(&quot;authToken&quot;)</code> &rarr; <code>POST /api/bookings</code> with <code>Bearer #{authToken}</code>) against a real local server on <code>127.0.0.1:19725</code> whose DB pool starts queueing above <code>10</code> in-flight bookings and experiences an identical <code>400 ms</code> DB checkpoint hiccup (<code>+110 ms</code>) midway through both runs:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs (Feeder + Session journey excerpt)</span>
async function runVirtualUser(agent, feeder) {
  const session = feeder.next(); <span class="tok-comment">// csv(&quot;labflow-users.csv&quot;).circular()</span>
  const login = await sendJson(agent, &#39;POST&#39;, &#39;/api/auth/login&#39;, {
    studentId: session.studentId, email: session.email,
  });
  session.authToken = JSON.parse(login.data).token; <span class="tok-comment">// jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)</span>

  const book = await sendJson(agent, &#39;POST&#39;, &#39;/api/bookings&#39;,
    { roomCode: session.roomCode, building: session.building },
    session.authToken <span class="tok-comment">// Authorization: Bearer #{authToken}</span>
  );
  return { ok: book.status === 200, bookingMs: book.ms };
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code></pre>

<p><strong>Note: this is not Gatling; it is a Node.js script simulating Gatling&#39;s Open/Closed injection and CSV Feeder behavior for illustration, using a shared keep-alive <code>http.Agent</code> (closer to <code>.shareConnections()</code>) rather than per-user TCP connections like Gatling&#39;s browser default.</strong></p>
<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, target <code>127.0.0.1:19725</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19725
Feeder: labflow-users.csv (6 synthetic LabFlow accounts, strategy=.circular())
Server: POST /api/auth/login -&gt; saveAs(&quot;authToken&quot;) -&gt; POST /api/bookings (pool_knee=10, 400ms DB hiccup=+110ms)

=== GATLING INJECTION PROFILES: injectClosed vs injectOpen (SAME 400ms SERVER HICCUP) ===
Injection Profile                          | UsersDone | Ach.u/s | PeakActive | PeakInFlight |   p50   |   p95   |   p99   | Err
-------------------------------------------+-----------+---------+------------+--------------+---------+---------+---------+----
injectClosed(constantConcurrentUsers(10))  |      1168 |   529.9 |         10 |           10 |   7.6ms |  17.5ms | 119.4ms |   0
injectOpen(ramp 40-&gt;110 u/s)               |       212 |    96.3 |         29 |           28 |  17.6ms | 224.8ms | 250.3ms |   0

Feeder verification: 6-row CSV recycled cleanly 230 times via .circular() with 0 empty-feeder errors.
=&gt; Key insight: during the exact same 110ms DB hiccup, injectClosed capped PeakInFlight at 10 (&lt;= pool_knee=10), reporting p99=119.4ms.
   Meanwhile injectOpen kept arriving regardless of slowdown, pushing PeakInFlight to 28 and exposing the real queue tail p99=250.3ms (2.10x higher).</div>

<p>Pause and appreciate how deceptive that Closed row would be if you did not know better! During the healthy seconds, <code>injectClosed(constantConcurrentUsers(10))</code> actually pumped <strong>5.5&times; more total users/sec</strong> (<code>529.9</code> vs. <code>96.3 u/s</code>) — yet the instant the 400 ms DB checkpoint hit, those 10 closed users politely waited in line and <em>never pushed <code>PeakInFlight</code> above <code>10</code></em>, hiding the entire DB pool queue and reporting a calm <code>p95 = 17.5 ms</code> and <code>p99 = 119.4 ms</code>! Meanwhile, <code>injectOpen(ramp 40-&gt;110 u/s)</code> behaved like real FPTU students refreshing the LabFlow registration page: arrivals kept coming during the hiccup, stacking <code>PeakInFlight</code> up to <strong><code>28</code></strong> (nearly triple the 10-slot pool knee) and blowing <code>p95</code> to <strong><code>224.8 ms</code></strong> and <code>p99</code> to <strong><code>250.3 ms</code></strong> (<strong>2.10&times; higher</strong>) — classic Coordinated Omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>) exposed right in front of your eyes!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Slapping <code>.throttle(reachRps(100)...)</code> on a scenario thinking it turns a Closed test into an Open test.</strong> Official Gatling docs warn that <code>.throttle()</code> only acts as a ceiling (capping requests/sec by pausing users) and implicitly disables your normal <code>pause()</code> think times — it cannot inject new users faster than your underlying injection profile spawns them. If you want an Open arrival rate, use <code>injectOpen(constantUsersPerSec(...))</code> or <code>rampUsersPerSec(...)</code> directly.</p></div>

<h3>4. Reading Gatling&#39;s detailed HTML report and native CI assertions (Demo 3)</h3>
<p>Every time Gatling finishes a run (via Maven, Gradle, or standalone), it writes an internal run log (<code>simulation.log</code> — note that Gatling officially treats this file format as an internal implementation detail, so do not write fragile parsers against it in production!) and automatically generates a self-contained, interactive <strong>HTML Report</strong> under <code>target/gatling/&lt;simulation-timestamp&gt;/index.html</code> (Maven) or <code>build/reports/gatling/</code> (Gradle). Even if you abort a runaway test with <code>Ctrl+C</code>, you can regenerate the HTML dashboard from the partial run using Gatling&#39;s reports-only option (<code>-ro</code> / <code>-Dgatling.reportsOnly=&lt;dir&gt;</code>).</p>

<p>When you open <code>index.html</code> in your browser, inspect these <strong>four panels in order</strong> instead of just staring at the first pie chart:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Panel 1 · Indicators</span><span class="lz-t">Response Time Bands</span><span class="lz-d">Bar chart splitting requests into <code>t &lt; 800 ms</code> (green), <code>800–1200 ms</code> (yellow), <code>&gt;= 1200 ms</code> (orange), and <code>Failed</code> (red). <strong>Must be tuned in <code>gatling.conf</code>!</strong></span></div>
<div class="lz-step"><span class="lz-k">Panel 2 · Statistics</span><span class="lz-t">Global &amp; Per-Request Table</span><span class="lz-d"><code>Total / OK / KO / % KO / Req/s</code> alongside <code>Min / 50th / 75th / 95th / 99th / Max / Mean / Std Dev</code>. Always read individual endpoints, never only <code>Global</code>.</span></div>
<div class="lz-step"><span class="lz-k">Panel 3 · Active Users</span><span class="lz-t">Concurrency Along Time</span><span class="lz-d">If Active Users spikes upward during a constant <code>injectOpen</code> rate, your server is falling behind (queue buildup) — Little&#39;s Law in action!</span></div>
<div class="lz-step"><span class="lz-k">Panel 4 · Percentiles Over Time</span><span class="lz-t">p50 / p95 / p99 Timeline</span><span class="lz-d">Pinpoints <em>when</em> latency jumped (e.g., cold JVM JIT warmup in the first 15 seconds vs. a GC pause or DB lock at minute 3).</span></div>
</div>

<p><strong>Watch out for the exact twin of JMeter&#39;s APDEX trap!</strong> By default, Gatling&#39;s <code>gatling.conf</code> sets <code>lowerBound = 800</code> ms and <code>higherBound = 1200</code> ms. For a modern REST API whose SLO is <code>p95 &lt; 80 ms</code>, an endpoint degrading from <code>20 ms</code> to <code>450 ms</code> still shows up <strong>100% emerald green</strong> on the top bar chart! Fix it by placing a tiny <code>src/test/resources/gatling.conf</code> in your project (<em>illustration — not executed here</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># src/test/resources/gatling.conf — align HTML report bands with LabFlow SLOs (illustration)</span>
gatling {
  charting {
    indicators {
      lowerBound = 50    <span class="tok-comment"># Green: t &lt; 50ms</span>
      higherBound = 110  <span class="tok-comment"># Yellow: 50ms &lt;= t &lt; 110ms | Orange: t &gt;= 110ms</span>
      percentile1 = 50
      percentile2 = 75
      percentile3 = 95
      percentile4 = 99
    }
  }
}</code></pre>

<h4>Demo 3: Generating a Gatling-style report, exposing the 800/1200 ms trap, and failing CI with native assertions</h4>
<p>In <code>chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code>, we run 10 virtual users through a 4-endpoint LabFlow journey on <code>127.0.0.1:19726</code> (<code>POST /api/auth/login</code>, <code>GET /api/rooms</code>, <code>POST /api/bookings</code> with realistic occasional DB lock tail + HTTP 503, and a slower <code>GET /api/reports/usage</code>), save a simplified demo log to <code>labflow-simulation.log</code>, and print the exact Statistics Table, Default vs. Tuned Indicator buckets, and Gatling Assertion evaluation:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs (indicator bucket &amp; assertion excerpt)</span>
const defBuckets = bucketCounts(records, DEFAULT_LOWER_BOUND_MS, DEFAULT_HIGHER_BOUND_MS); <span class="tok-comment">// 800 / 1200ms</span>
const strictBuckets = bucketCounts(records, STRICT_LOWER_BOUND_MS, STRICT_HIGHER_BOUND_MS); <span class="tok-comment">// 50 / 110ms</span>
<span class="tok-comment">// Native Gatling assertions return non-zero exit code automatically on breach</span>
const assertions = [
  { expr: &#96;Global: percentage of successful events is greater than &#36;{ASSERT_GLOBAL_SUCCESS_PCT}&#96;, ok: globalSuccessPct &gt; ASSERT_GLOBAL_SUCCESS_PCT },
  { expr: &#96;POST /api/bookings: 95th percentile of response time is less than &#36;{ASSERT_BOOKINGS_P95_MS}&#96;, ok: bookingsP95 &lt; ASSERT_BOOKINGS_P95_MS },
];</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code></pre>

<p><strong>This is not Gatling; the statistics table and verdict below are computed by the Node script for illustration; running <code>echo $?</code> afterward will print <code>0</code></strong> (whereas real <code>mvn gatling:test</code> with matching <code>assertions(...)</code> exits non-zero).</p>
<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, target <code>127.0.0.1:19726</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19726
Simulating: mvn gatling:test -Dgatling.simulationClass=com.labflow.perf.LabFlowSimulation

=== PART A: GATLING HTML REPORT — GLOBAL &amp; PER-REQUEST STATISTICS ===
Request                 | Total |  OK | KO |  % KO |  Req/s | Min | 50th | 75th | 95th | 99th | Max | Mean | StdDev
------------------------+-------+-----+----+-------+--------+-----+------+------+------+------+-----+------+-------
Global                  |   210 | 207 |  3 | 1.43% |  240.7 |   6 |   16 |   32 |  132 |  146 | 149 | 33.1 |   35.5
POST /api/auth/login    |    60 |  60 |  0 | 0.00% |   68.8 |   6 |    9 |   10 |   16 |   18 |  18 |  9.9 |    3.1
GET /api/rooms          |    60 |  60 |  0 | 0.00% |   68.8 |  13 |   14 |   15 |   17 |   21 |  21 | 14.5 |    1.4
POST /api/bookings      |    60 |  57 |  3 | 5.00% |   68.8 |  28 |   31 |   32 |  133 |  149 | 149 | 43.3 |   34.8
GET /api/reports/usage  |    30 |  30 |  0 | 0.00% |   34.4 |  86 |   87 |   91 |  138 |  141 | 141 | 96.6 |   18.7

=== PART B: GATLING RESPONSE-TIME INDICATORS TRAP (DEFAULT 800/1200ms vs TUNED 50/110ms) ===
Default gatling.conf (800ms / 1200ms):
  t &lt; 800ms (Green)        : 207 (98.6%)
  800ms &lt;= t &lt; 1200ms (Yellow):   0 (0.0%)
  t &gt;= 1200ms (Orange)     :   0 (0.0%)
  Failed (Red)             :   3 (1.4%)
Tuned LabFlow gatling.conf (50ms / 110ms):
  t &lt; 50ms (Green)          : 173 (82.4%)
  50ms &lt;= t &lt; 110ms (Yellow) :  25 (11.9%)
  t &gt;= 110ms (Orange)       :   9 (4.3%)
  Failed (Red)             :   3 (1.4%)

=== PART C: GATLING NATIVE DECLARATIVE ASSERTIONS (NON-ZERO EXIT CODE IN CI) ===
  [FAIL] Global: percentage of successful events is greater than 99 (actual = 98.57%)
  [FAIL] POST /api/bookings: 95th percentile of response time is less than 80 (actual = 133ms)
  [OK  ] For all requests: max of response time is less than 300 (actual = 149ms)
=&gt; Gatling Assertion Verdict: FAIL (2 assertion(s) failed -&gt; mvn gatling:test exits non-zero!)
=&gt; Saved 210 request entries to chay/perf-5-2-gatling/labflow-simulation.log</div>

<p>Read those three parts like a senior performance engineer:</p>
<ul>
  <li><strong>Part A (<code>Global</code> hides the culprit):</strong> Looking only at <code>Global</code> shows a calm median <code>50th = 16 ms</code> and <code>1.43% KO</code>. Drilling down by endpoint immediately fingers <code>POST /api/bookings</code> (<code>5.00% KO</code>, <code>StdDev = 34.8 ms</code>, <code>95th = 133 ms</code> jumping 4.3&times; over its <code>31 ms</code> median!) and <code>GET /api/reports/usage</code> (<code>50th = 87 ms</code>, <code>95th = 138 ms</code>).</li>
  <li><strong>Part B (Default 800/1200 ms illusion):</strong> Under default <code>gatling.conf</code>, <strong><code>98.6%</code></strong> of requests glow green with <strong><code>0.0%</code></strong> yellow and <strong><code>0.0%</code></strong> orange! Once tuned to <code>50 ms / 110 ms</code>, the chart instantly flags <code>11.9%</code> yellow (<code>25</code> requests) and <code>4.3%</code> orange (<code>9</code> requests) — matching reality.</li>
  <li><strong>Part C (Native CI fail):</strong> Unlike <code>jmeter -n</code> exiting <code>0</code> in Lesson 5.1, Gatling evaluates every assertion at the end of the run and exits non-zero automatically — turning your GitHub Actions step red with zero custom glue scripts! (Note: starting with recent Gatling 3.17+, Gatling also introduces native SLO configuration alongside <code>assertions(...)</code>; both serve the same CI quality-gate purpose.)</li>
</ul>

<h3>5. Why Gatling fits Spring Boot projects like LabFlow</h3>
<p>If your LabFlow backend (or your OJT team&#39;s project at FPT Software) is built with <strong>Spring Boot + Maven or Gradle on JDK 21</strong>, Gatling feels like a native citizen rather than an alien tool bolted onto the side.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2 — Anatomy of a Spring Boot project</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">Spring Boot 17.3 — CI with GitHub Actions</a>: you already know how Maven organizes <code>src/main/java</code> vs. <code>src/test/java</code>, how <code>pom.xml</code> plugins work, and how GitHub Actions runs Maven jobs.</p></div>

<p>Here is how a clean Spring Boot + Gatling Maven setup looks in practice. Notice we wire Gatling via <code>gatling-maven-plugin</code> so regular unit tests (<code>mvn test</code>) stay fast and isolated while load simulations only run when you explicitly invoke <code>mvn gatling:test</code> (<em>illustrations — not executed here because Maven/Gatling are not installed on this authoring machine</em>):</p>

<pre><code class="language-xml">&lt;!-- pom.xml excerpt — adding Gatling to a Spring Boot Maven project (illustration) --&gt;
&lt;dependencies&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;io.gatling.highcharts&lt;/groupId&gt;
    &lt;artifactId&gt;gatling-charts-highcharts&lt;/artifactId&gt;
    &lt;version&gt;3.13.5&lt;/version&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
&lt;/dependencies&gt;

&lt;build&gt;
  &lt;plugins&gt;
    &lt;plugin&gt;
      &lt;groupId&gt;io.gatling&lt;/groupId&gt;
      &lt;artifactId&gt;gatling-maven-plugin&lt;/artifactId&gt;
      &lt;version&gt;4.16.0&lt;/version&gt;
    &lt;/plugin&gt;
  &lt;/plugins&gt;
&lt;/build&gt;</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Run a specific Gatling simulation against staging via Maven (illustration)</span>
<span class="tok-comment"># 40 users/s &approx; x3 HTTP RPS (~120 RPS across the 3-request journey)</span>
./mvnw gatling:test &#92;
  -Dgatling.simulationClass=com.labflow.perf.LabFlowBookingSimulation &#92;
  -DbaseUrl=https://staging.labflow.internal &#92;
  -DtargetUsersPerSec=40

<span class="tok-comment"># Equivalent Gradle command if your Spring Boot repo uses Gradle</span>
./gradlew gatlingRun --simulation com.labflow.perf.LabFlowBookingSimulation &#92;
  -DbaseUrl=https://staging.labflow.internal -DtargetUsersPerSec=40

<span class="tok-comment"># Open the generated standalone HTML report</span>
<span class="tok-comment"># Maven:  target/gatling/labflowbookingsimulation-&lt;timestamp&gt;/index.html</span>
<span class="tok-comment"># Gradle: build/reports/gatling/labflowbookingsimulation-&lt;timestamp&gt;/index.html</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/perf-gatling-smoke.yml (illustration — 30s PR smoke gate, 0% KO + HTML artifact)</span>
name: LabFlow Gatling Smoke
on: [pull_request]
jobs:
  gatling-smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: &#39;21&#39;, cache: maven }
      - name: Run 30s Gatling smoke against staging
        run: |
          <span class="tok-comment"># 5 users/s (~15 HTTP RPS), 10s ramp + 20s hold = 30s total, 100% success (0% KO)</span>
          ./mvnw -B gatling:test &#92;
            -Dgatling.simulationClass=com.labflow.perf.LabFlowBookingSimulation &#92;
            -DbaseUrl=&#36;{STAGING_URL} &#92;
            -DtargetUsersPerSec=5 &#92;
            -DrampSec=10 &#92;
            -DholdSec=20 &#92;
            -DminSuccessPct=100
        env:
          STAGING_URL: &#36;{{ secrets.STAGING_URL }}
      - name: Upload Gatling HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: gatling-html-report
          path: target/gatling/</code></pre>

<p>Notice two practical details in that workflow! First, by parameterizing <code>-DrampSec=10 -DholdSec=20 -DminSuccessPct=100</code>, the exact same <code>LabFlowBookingSimulation</code> shrinks from its default 2.5-minute load run (<code>30 s</code> ramp + <code>120 s</code> hold, <code>&gt;= 99%</code> success) into a crisp <strong>30-second PR smoke check with 0% KO</strong> (alternatively, larger teams split out a dedicated <code>SmokeSimulation.java</code>). Second, look at <code>if: always()</code> on the artifact upload step! When a Gatling assertion fails, <code>./mvnw gatling:test</code> exits non-zero to block the Pull Request, and <code>if: always()</code> guarantees the HTML report is <em>still uploaded</em> so you can open <code>index.html</code> and see exactly which endpoint broke SLO. And remember: for full load tests (not tiny smoke tests), run the Gatling JVM on a <strong>separate machine</strong> from your Spring Boot JVM so they do not fight over CPU cores, heap, or OS sockets (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). In Chapter 7, you will pair this exact Gatling load against a Spring Boot app while capturing <strong>JDK Flight Recorder</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Lesson 7.1</a>), tuning <strong>GC</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Lesson 7.3</a>), and fixing <strong>JPA/Jackson bottlenecks</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Lesson 7.5</a>)!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running Gatling inside the same JVM or same 6 GB VPS as your Spring Boot app (or running <code>atOnceUsers(300)</code> against a cold Spring Boot JVM).</strong> First, putting two heavy JVMs on one small host makes them compete for CPU and RAM (remember how parallel builds on <code>cuongthai.com</code>&#39;s 6 GB VPS triggered OOM <code>exit 137</code>). Second, Spring Boot + JVM JIT starts &quot;cold&quot;: the first few seconds trigger classloading, Tomcat thread-pool init, HikariCP connection setup, and C1/C2 JIT compilation. Always include a gentle warm-up phase (e.g., <code>rampUsersPerSec(5).to(50).during(30)</code>) before measuring steady-state SLOs!</p></div>

<div class="note-ct"><strong>Connecting directly to <code>cuongthai.com</code> and LabFlow:</strong> For <code>cuongthai.com</code> itself (Node.js/Express + Next.js), Grafana k6 stays the most natural match because the entire repo is TypeScript/JavaScript. For a <strong>Spring Boot LabFlow</strong> project — or an enterprise Java backend team during your FPT Software OJT — <strong>Gatling in Java DSL</strong> lets every backend developer review load tests in the same IDE, run them with one Maven command, and enforce SLO assertions directly in CI without touching XML.</div>

<h3>6. &quot;What if...&quot; scenarios, real incidents and the attacker&#39;s angle</h3>

<h4>Three &quot;What if...&quot; scenarios that trip up Java teams</h4>
<ul>
  <li><strong>What if someone forgets <code>-DbaseUrl</code> or <code>-DtargetUsersPerSec</code> (or mistypes the property name) when running <code>./mvnw gatling:test</code>?</strong> Because <code>System.getProperty(...)</code> silently falls back to hardcoded defaults (<code>http://127.0.0.1:8080</code> and <code>50</code> users/sec &approx; 150 HTTP RPS), a typo in CI either fails with <code>Connection refused</code> against localhost or drives the wrong load level! Fail fast in the <code>Simulation</code> constructor by validating <code>baseUrl</code> against an allowlist and logging the active parameters at startup (and follow the <code>*Simulation.java</code> naming convention or a dedicated <code>perf/</code> module to keep load classes cleanly organized separately from JUnit tests).</li>
  <li><strong>What if your Spring Boot API is freshly restarted and your simulation starts with <code>atOnceUsers(300)</code>?</strong> Your first 2 seconds will hit cold JVM bytecode interpretation, empty HikariCP pool initialization, and cold caches, inflating <code>p99</code> and tripping assertions falsely. Always lead with a warm-up ramp (or separate warm-up run) before evaluating peak steady-state latency (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Lesson 7.5</a>).</li>
  <li><strong>What if your CSV feeder runs out of rows 10 minutes into a 30-minute soak test?</strong> Because Gatling&#39;s default feeder strategy is <code>.queue()</code>, the engine immediately stops with <code>Feeder is now empty</code>. Always specify <code>.circular()</code> or <code>.random()</code> (or generate unique synthetic IDs dynamically via a Java <code>Iterator&lt;Map&lt;String, Object&gt;&gt;</code> feeder) for long soak or open-model runs.</li>
</ul>

<h4>Real incidents and operational lessons</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022, qualitative):</strong> Real public launches never behave like a polite <code>injectClosed(constantConcurrentUsers(10))</code> loop — traffic arrives in relentless Open waves even as response times climb. Demo 2 showed how a Closed profile can hide a <code>2.10&times;</code> tail-latency explosion during a brief 400 ms database hiccup.</li>
  <li><strong>Cloudflare global outage (18/11/2025):</strong> A mis-sized configuration artifact breached a pre-allocated limit inside Cloudflare&#39;s core proxy (<code>FL2</code>), causing widespread 5xx failures. The load-testing lesson is identical to Demo 3&#39;s <code>gatling.conf</code> trap: never blindly trust default bounds (<code>800 ms / 1,200 ms</code>) or unchecked limits — align every threshold explicitly with your system&#39;s real SLOs and verify it fails when broken.</li>
  <li><strong>Real lessons from <code>cuongthai.com</code> (18/08/2026 &amp; 10/10/2026):</strong> On 18/08/2026, a &quot;green build&quot; deployed the wrong Alpine/musl Dockerfile and broke the API with 502 for ~7 minutes — proving a smoke test after deploy matters. On 10/10/2026, local tests with real credentials wrote 98 junk files into production R2 and sent real emails — proving why Gatling simulations must default <code>baseUrl</code> to <code>http://127.0.0.1:8080</code>, never hardcode production URLs, and only read synthetic <code>@labflow.local</code> test accounts!</li>
</ul>

<h4>The attacker&#39;s angle: leaked secrets in feeder CSVs/HTML reports and unauthorized load runs</h4>
<ul>
  <li><strong>Angle 1 — Secrets and PII leaking through <code>src/test/resources/</code>, logs, and CI HTML report artifacts:</strong> Because Gatling lives right inside the application Git repo, juniors frequently drop real staging/production passwords, API keys, or exported customer emails into <code>src/test/resources/users.csv</code> — or pass sensitive tokens in query strings (<code>/api/rooms?token=secret</code>). Even though Gatling&#39;s HTML report displays the string passed to <code>http(&quot;...&quot;)</code> as the request name rather than the raw URL, tokens on a URL still leak through server/reverse-proxy access logs, Gatling <code>DEBUG</code>/<code>TRACE</code> HTTP logs, or directly into the HTML report whenever someone interpolates the token into the <code>http(&quot;...&quot;)</code> request name! <strong>How to defend:</strong> inject credentials at runtime via CI secrets (<code>-DapiToken=...</code>), put tokens in <code>Authorization</code> headers (never URLs), use purely synthetic accounts (<code>an.nguyen@labflow.local</code>), restrict GitHub Actions artifact visibility, and follow secret hygiene from <a href="/courses/web-security">Web Security</a>.</li>
  <li><strong>Angle 2 — Turning a high-efficiency Netty load generator into an accidental DoS tool:</strong> Because one Gatling JVM on a fast cloud runner can effortlessly fire thousands of requests/sec using just a handful of Netty threads, mistyping <code>-DbaseUrl=https://prod.example.com</code> or testing a third-party domain without written authorization can knock out production or trigger WAF/ISP abuse bans (you will study DDoS mechanics and traffic defenses in depth in <a href="/courses/ddos-protection">DDoS Protection</a>). <strong>How to defend:</strong> default <code>baseUrl</code> to <code>127.0.0.1</code>, enforce an allowlist check at the top of your <code>Simulation</code> constructor that refuses to start if <code>baseUrl</code> matches production, and follow <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> strictly.</li>
</ul>

<h3>7. At work: how teams run Gatling</h3>
<p>Mature Java/Spring Boot engineering teams treat Gatling simulations as first-class versioned test code inside their normal delivery workflow:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dedicated <code>perf/</code> module or <code>*Simulation.java</code> convention</div><div class="lz-nsub">Follow the <code>*Simulation.java</code> naming convention (or place simulations, synthetic CSV feeders, and tuned <code>gatling.conf</code> in a dedicated <code>perf/</code> module) so load scripts stay clearly organized separately from JUnit unit tests while PRs still compile-check them.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Approved staging target + safety allowlist</div><div class="lz-nsub">Pass <code>-DbaseUrl</code> and <code>-DtargetUsersPerSec</code> (remembering <code>&approx; &times;3</code> HTTP RPS for a 3-request journey) via CI variables, announce scheduled heavy runs to the team, and abort immediately if a simulation ever points at a non-approved host.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PR smoke gate + nightly Open-model load run</div><div class="lz-nsub">Run a fast 30-second smoke simulation on every Pull Request (via <code>-DrampSec=10 -DholdSec=20 -DminSuccessPct=100</code> or a separate <code>SmokeSimulation</code>) and a full Open-model load/soak run nightly on a dedicated runner separate from staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Native assertions gate + archived HTML reports</div><div class="lz-nsub">Let Gatling&#39;s <code>assertions(...)</code> fail the build automatically on SLO breach, and upload <code>target/gatling/</code> with <code>if: always()</code> so tech leads can compare before/after HTML dashboards across releases.</div></div></div>
</div>

<p>Next up in Chapter 5, you will learn when to skip full frameworks altogether and reach for <strong>quick CLI tools</strong> like <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code>, and <code>Locust</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>), assemble the complete <strong>tool-selection decision table</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a>), and put JMeter, Gatling, and quick tools to the test in <strong>Lab 5</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lesson 5.5</a>).</p>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Both Apache JMeter and Gatling run on the JVM. Why do many Spring Boot teams prefer Gatling over JMeter?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> First, Gatling tests are written as real Java, Kotlin, or Scala code (simulations as code), so they live cleanly in Git with IDE autocomplete, type checking, and readable PR diffs — unlike verbose <code>.jmx</code> XML files. Second, Gatling uses Netty&#39;s non-blocking event loop instead of classic 1-OS-thread-per-user blocking I/O, so one JVM handles much higher concurrency with far fewer threads. Third, Gatling integrates directly into Maven/Gradle (<code>mvn gatling:test</code>) and natively fails CI builds when declarative <code>assertions(...)</code> breach SLOs.</li>
      <li><em>&quot;Why?&quot; follow-up:</em> &quot;Do Java developers have to learn Scala to use Gatling today?&quot; (Answer: No — Gatling ships full official Java and Kotlin DSLs alongside Scala, all running on the exact same Netty engine.)</li>
      <li><em>Common mistake:</em> Saying &quot;Gatling doesn&#39;t use the JVM&quot; or &quot;Gatling only supports Scala&quot; (outdated pre-3.7 knowledge).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1–2 yr] &quot;In Gatling, what is the difference between <code>injectOpen(constantUsersPerSec(50)...)</code> and <code>injectClosed(constantConcurrentUsers(50)...)</code>, and how does <code>constantUsersPerSec(50)</code> translate into HTTP RPS?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <code>injectOpen</code> controls the <em>arrival rate</em> of new virtual users independently of server speed — ideal for public web/API traffic where real users keep arriving even when the backend slows down, exposing queue buildup. <code>injectClosed</code> caps the exact number of <em>simultaneous active users</em> — ideal for systems with a fixed physical concurrency cap, but dangerous for public APIs because it self-throttles during slowdowns (Coordinated Omission). Also, <code>constantUsersPerSec(50)</code> injects 50 new <em>user journeys</em> per second, so if each journey makes 3 HTTP calls, total traffic is ~150 HTTP RPS.</li>
      <li><em>&quot;Why?&quot; follow-up:</em> &quot;Why did your CSV feeder crash with <code>Feeder is now empty</code> halfway through an Open-model test?&quot; (Answer: The default CSV feeder strategy is <code>.queue()</code>, which consumes each row once; steady load tests need <code>.circular()</code> or <code>.random()</code>.)</li>
      <li><em>Common mistake:</em> Assuming <code>constantUsersPerSec(50)</code> always equals 50 HTTP RPS regardless of how many requests are inside the scenario.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2–3 yr] &quot;Your Gatling HTML report shows 98% green on the top indicator chart and <code>Global p50 = 16 ms</code>, yet users complain checkout feels broken and CI failed. Where do you look?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> First, check <code>gatling.conf</code>: Gatling&#39;s default indicator thresholds are <code>lowerBound = 800 ms</code> and <code>higherBound = 1,200 ms</code>, so a degraded API running at 140–500 ms still paints green until you tighten those bounds. Second, ignore <code>Global p50</code> and inspect the per-request Statistics Table for <code>% KO</code>, <code>95th</code>, <code>99th</code>, and <code>Std Dev</code> — one failing write endpoint like <code>POST /api/bookings</code> can be drowned out by fast read endpoints. Third, read the exact failed <code>assertions(...)</code> line and check the <em>Active Users</em> + <em>Percentiles Over Time</em> charts to see whether queueing spiked during a specific window.</li>
      <li><em>&quot;Why?&quot; follow-up:</em> &quot;Why shouldn&#39;t your CI pipeline parse Gatling&#39;s <code>simulation.log</code> file with a custom bash script to decide pass/fail?&quot; (Answer: Gatling officially documents <code>simulation.log</code> as an internal engine format subject to change, and built-in <code>assertions(...)</code> already fail the build cleanly with a non-zero exit code.)</li>
      <li><em>Common mistake:</em> Only screenshotting the Global summary bar chart without checking per-endpoint <code>p95</code>/<code>p99</code> or tuning <code>lowerBound</code>/<code>higherBound</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ yr] &quot;You are adding Gatling to a microservices Spring Boot platform on Kubernetes/CI. How do you design the suite so it catches regressions reliably without creating noisy PR failures or hurting production?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Split into two tiers: (1) a deterministic, low-rate smoke simulation (<code>mvn gatling:test</code>) on PRs against an isolated ephemeral/staging instance with loose latency margins but strict functional checks (0% KO), always archiving the HTML report with <code>if: always()</code>; (2) full Open-model load, spike, and soak simulations scheduled nightly on dedicated load-generator nodes (never sharing CPU/RAM with the target app) with a warm-up ramp so Spring Boot JIT settles first, paired with Prometheus/JFR profiling on the server side. Enforce a hardcoded safety guard refusing production domains, inject credentials only via CI secrets, and correlate Gatling&#39;s Active Users curve with server USE/RED metrics.</li>
      <li><em>&quot;Why?&quot; follow-up:</em> &quot;Why does a rising <em>Active Users</em> line during a flat <code>constantUsersPerSec</code> phase tell you the system has crossed saturation before errors even appear?&quot; (Answer: By Little&#39;s Law <code>L = &lambda; &times; W</code>, when arrival rate <code>&lambda;</code> is constant, rising concurrency <code>L</code> proves response time <code>W</code> is climbing — requests are entering faster than the server drains them.)</li>
      <li><em>Common mistake:</em> Putting tight <code>p99 &lt; 20 ms</code> assertions on noisy shared GitHub-hosted runners and ignoring JVM warm-up.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Measure Blocking vs. Async NIO on your own JDK 21 (Demo 1):</strong> Run <code>node chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code>. Record <code>PeakThreads</code> and <code>ThreadDelta</code> for both modes (remember this short run is for comparing thread counts, not <code>p99</code>/<code>RPS</code>). Temporarily increase <code>VIRTUAL_USERS</code> from <code>180</code> to <code>300</code> inside <code>01-jvm-blocking-vs-nonblocking.mjs</code>, re-run, and watch Blocking threads climb past 300 while Async NIO stays near ~24 (restore <code>VIRTUAL_USERS = 180</code> afterward).</li>
  <li><strong>Break and fix the CSV Feeder + Open/Closed comparison (Demo 2):</strong> Inspect <code>chay/perf-5-2-gatling/labflow-users.csv</code>, then run <code>node chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code>. Compare <code>PeakInFlight</code> and <code>p99</code> between <code>injectClosed</code> and <code>injectOpen</code>. Temporarily increase <code>HICCUP_DELAY_MS</code> from <code>110</code> to <code>180</code>, re-run, and observe how much faster <code>injectOpen</code>&#39;s queue tail explodes compared to <code>injectClosed</code> (restore to <code>110</code> afterward).</li>
  <li><strong>Tune Gatling report indicators and test Assertion behavior (Demo 3):</strong> Run <code>node chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code> and inspect the first 10 lines of <code>chay/perf-5-2-gatling/labflow-simulation.log</code>. Then tighten <code>STRICT_LOWER_BOUND_MS</code> from <code>50</code> to <code>30</code> and relax <code>ASSERT_BOOKINGS_P95_MS</code> from <code>80</code> to <code>150</code>, re-run, and observe how the Green/Yellow/Orange distribution shifts and the <code>p95</code> line flips from <code>FAIL</code> to <code>OK</code> (<code>p95</code> in this run is <code>133 ms</code>), yet the overall Assertion Verdict stays <code>FAIL</code> because of the global success rate &mdash; explain why (restore original constants afterward).</li>
  <li><strong>Update <code>perf-log.md</code> for LabFlow:</strong> Open <code>perf-log.md</code> (created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) and append a section <strong>Lesson 5.2 — Gatling vs. JMeter checklist for Spring Boot LabFlow</strong> noting: (a) why Netty non-blocking beat blocking threads in Demo 1 (your exact thread ratio), (b) why public LabFlow registration requires <code>injectOpen</code> + <code>.circular()</code> feeder, and (c) your tuned <code>gatling.conf</code> bounds and native <code>assertions(...)</code> for Maven CI.</li>
</ol>
<p><strong>Done when:</strong> all three demos in <code>chay/perf-5-2-gatling/</code> execute cleanly on your machine, you have verified the thread-count gap on JDK 21 and the indicator-band shift in Demo 3, and your 3-point Gatling checklist is saved in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Simulation</span><span class="v">A Gatling test class written in Java, Kotlin, or Scala that wires together protocol, feeders, scenarios, injection profiles, and assertions.</span></div>
<div class="kv"><span class="k">Netty Event Loop</span><span class="v">The asynchronous, non-blocking I/O engine under Gatling that multiplexes thousands of virtual users onto a tiny pool of JVM threads.</span></div>
<div class="kv"><span class="k">Feeder</span><span class="v">A data source (CSV, JSON, or programmatic iterator) that injects per-user test values into each virtual user&#39;s <code>Session</code> using strategies like <code>.circular()</code>, <code>.random()</code>, or <code>.queue()</code>.</span></div>
<div class="kv"><span class="k">Session &amp; Gatling EL (<code>#{var}</code>)</span><span class="v">Per-virtual-user state map populated by feeders and <code>check(...).saveAs(&quot;var&quot;)</code>, interpolated into URLs/headers/bodies via <code>#{var}</code>.</span></div>
<div class="kv"><span class="k"><code>injectOpen</code> vs. <code>injectClosed</code></span><span class="v">Gatling&#39;s explicit separation between Open arrival-rate profiles (<code>constantUsersPerSec</code>, <code>rampUsersPerSec</code>) and Closed concurrency profiles (<code>constantConcurrentUsers</code>).</span></div>
<div class="kv"><span class="k">Charting Indicators (<code>lowerBound</code> / <code>higherBound</code>)</span><span class="v">The response-time thresholds in <code>gatling.conf</code> (default <code>800 ms / 1,200 ms</code>) that color-code Gatling&#39;s HTML report bar charts.</span></div>
<div class="kv"><span class="k">Assertions</span><span class="v">Declarative SLO checks in <code>setUp(...).assertions(...)</code> (<code>global()</code>, <code>forAll()</code>, <code>details()</code>) that cause Gatling / <code>mvn gatling:test</code> to exit non-zero on failure.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Simulations as code on the JVM:</strong> Gatling replaces XML test plans with strongly typed Java, Kotlin, or Scala code that compiles, diffs cleanly in Git PRs, and shares the same JDK 21 toolchain as Spring Boot.</li>
  <li><strong>Non-blocking Netty beats 1-thread-per-VU on thread footprint:</strong> Demo 1 proved on real OpenJDK 21 that driving 180 concurrent virtual users with non-blocking async NIO cut peak JVM threads <strong>8.0&times;</strong> (<code>24</code> vs. <code>191</code> threads) on the exact same server (keeping in mind that a single 0.14&ndash;0.15 s run across two different HTTP clients proves the thread-count gap, not latency or throughput).</li>
  <li><strong>Choose <code>injectOpen</code> for public APIs and watch your Feeder strategy:</strong> Demo 2 proved <code>injectClosed</code> hid a DB hiccup queue (<code>PeakInFlight = 10</code>, <code>p99 = 119.4 ms</code>) while <code>injectOpen</code> exposed the real <strong>2.10&times; higher tail</strong> (<code>PeakInFlight = 28</code>, <code>p99 = 250.3 ms</code>); always set <code>.circular()</code> or <code>.random()</code> so feeders do not exhaust mid-run.</li>
  <li><strong>Never trust default 800/1,200 ms report colors blindly:</strong> Demo 3 showed default <code>gatling.conf</code> painted <code>98.6%</code> green even while <code>POST /api/bookings</code> had <code>5.00% KO</code> and <code>p95 = 133 ms</code>; tune <code>lowerBound</code>/<code>higherBound</code> and always inspect per-endpoint percentiles.</li>
  <li><strong>Built-in assertions fix the CI exit-code trap:</strong> Gatling&#39;s declarative <code>assertions(...)</code> automatically make <code>./mvnw gatling:test</code> fail CI when SLOs break — pair with <code>if: always()</code> to archive the HTML report for debugging.</li>
  <li><strong>Stay safe and separate load from target:</strong> Default <code>baseUrl</code> to <code>127.0.0.1</code>, keep synthetic CSV accounts clean of secrets/PII, warm up Spring Boot JIT before steady-state measurement, and run full tests from a dedicated runner.</li>
</ul>

<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Official Gatling Documentation</span><span class="lc-sub">Reference for Java, Kotlin, and Scala DSLs, injectOpen/injectClosed profiles, CSV feeders, assertions, gatling.conf, and Maven/Gradle plugins.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Official Apache JMeter Documentation</span><span class="lc-sub">Compare Gatling&#39;s non-blocking Netty code-first model directly against JMeter&#39;s .jmx Thread Group workflow from Lesson 5.1.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Grafana k6 Documentation</span><span class="lc-sub">Cross-check how k6 arrival-rate/VU executors and thresholds map to Gatling&#39;s injectOpen/injectClosed and assertions.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Official reference for ab used in Demo 1 to establish the low-load baseline of the local LabFlow API server.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why client-side Gatling HTML reports must always be read alongside server-side Golden Signals (Latency, Traffic, Errors, Saturation).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Official Node.js API Documentation</span><span class="lc-sub">Reference for node:http, node:child_process, and node:perf_hooks used to run the local LabFlow targets in Demos 1–3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · JMeter, Gatling và các công cụ khác</span>
<h2>Gatling: viết mô phỏng chịu tải dưới dạng mã trên JVM cho các đội Spring Boot</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>, bạn đã thấy vì sao đội QA doanh nghiệp rất chuộng Apache JMeter — và cũng thấy lý do lập trình viên backend ngán ngẩm khi phải review một tệp XML <code>.jmx</code> dài 900 dòng hay gánh hàng trăm luồng hệ điều hành cho từng người dùng ảo. <strong>Gatling</strong> giải quyết gọn cả hai nỗi đau đó ngay trên Máy ảo Java (<strong>JVM — Java Virtual Machine</strong>): bạn viết kịch bản tải dưới dạng mã sạch, có kiểu rõ ràng bằng <strong>Java, Kotlin hoặc Scala</strong>, chạy hàng nghìn người dùng ảo chỉ trên một cụm luồng không chặn nhỏ gọn của <strong>Netty</strong>, tách bạch rõ <strong>hồ sơ tiêm tải Mở (<code>injectOpen</code>)</strong> và <strong>Đóng (<code>injectClosed</code>)</strong>, tự đánh rớt CI bằng <strong>assertion</strong> tích hợp sẵn, và xuất ngay một <strong>Báo cáo HTML</strong> cực kỳ chi tiết gửi tech lead. Học xong bài này, bạn sẽ chứng minh bằng phép đo thật trên <strong>OpenJDK 21</strong> rằng mô hình I/O không chặn giảm tới <strong>8,0 lần</strong> số luồng JVM đỉnh cho cùng độ đồng thời, đo thật cách <code>injectOpen</code> phơi bày đuôi <code>p99</code> cao gấp <strong>2,10 lần</strong> mà <code>injectClosed</code> che mất trong cơn khựng CSDL, bóc trần bẫy ngưỡng màu mặc định <strong>800 ms / 1.200 ms</strong> của Báo cáo HTML, và gắn thẳng Gatling vào kho mã <strong>Spring Boot LabFlow</strong> dùng Maven/Gradle.</p>

<h3>1. Vì sao Gatling ra đời trên JVM: Netty không chặn vs. mỗi người dùng một luồng (Demo 1)</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong> quen thuộc. Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>, <code>Thread Group</code> cổ điển của JMeter giống như cách quán <strong>cử riêng một phục vụ đứng chết chân cạnh cửa bếp cho từng bàn</strong> cho tới khi bưng xong đúng bát phở đó: có 200 bàn là phải thuê 200 phục vụ đứng chật lối đi, mỗi người chiếm một tủ đồ riêng (bộ nhớ stack của luồng hệ điều hành JVM). <strong>Gatling</strong> tổ chức lại quán theo kiểu <strong>bộ điều phối sự kiện không chặn (asynchronous event-loop dispatcher)</strong>: chỉ cần một nhóm nhỏ vài điều phối viên cực nhanh (luồng I/O của Netty) chạy vòng ghi đơn cho hàng trăm, hàng nghìn bàn, đẩy phiếu vào bếp rồi quay ngay sang bàn khác chứ không bao giờ đứng đực chờ bếp nấu xong.</p>

<p>Bên dưới lớp vỏ, Gatling chạy trên <strong>JVM</strong> và dùng <strong>Netty</strong> — bộ máy mạng bất đồng bộ không chặn (non-blocking I/O) xây trên cơ chế <code>Selector</code> của Java — để đẩy lưu lượng HTTP/WebSocket. Nhờ thiết kế này, các đội Java và Spring Boot hưởng ngay bốn lợi ích rất rõ so với công cụ GUI lưu XML cổ điển:</p>
<ul>
  <li><strong>Mô phỏng dưới dạng mã (Simulations as code) trong Git:</strong> Mọi bài test tải là một lớp <code>.java</code>, <code>.kt</code> hoặc <code>.scala</code> thật sự. Bạn có gợi ý mã trên IDE, kiểm lỗi ngay lúc biên dịch, diff Pull Request sạch tinh, tách hàm dùng lại thoải mái và không bao giờ phải xử lý xung đột XML rối rắm.</li>
  <li><strong>Chịu đồng thời cực cao với rất ít luồng hệ điều hành:</strong> Vì mỗi người dùng ảo (virtual user) chỉ là một máy trạng thái nhẹ chạy ghép kênh trên vài luồng Netty thay vì chiếm trọn 1 luồng hệ điều hành riêng, một máy phát tải chạy Gatling gánh được lượng người dùng đồng thời lớn hơn nhiều mà không phải dành một stack luồng (&approx;1 MB không gian địa chỉ) và chịu chi phí chuyển ngữ cảnh cho mỗi người dùng; RAM vẫn tăng theo số người dùng (<code>Session</code>, kết nối) nhưng mỗi người tốn ít hơn nhiều so với một luồng riêng.</li>
  <li><strong>Tách bạch hồ sơ tiêm tải Mở và Đóng ngay trong DSL:</strong> Thay vì phải cài thêm plugin cho vòng lặp luồng, Gatling tách rời <em>người dùng làm gì</em> (<code>ScenarioBuilder</code> — kịch bản hành trình) khỏi <em>người dùng đổ vào thế nào</em> (<code>injectOpen(...)</code> so với <code>injectClosed(...)</code>).</li>
  <li><strong>Tự trả mã lỗi CI + Báo cáo HTML dựng sẵn:</strong> Trái ngược với cú lừa thoát mã 0 của JMeter ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>, khối <code>assertions(...)</code> có sẵn trong Gatling tự động trả mã thoát khác 0 ngay khi vượt SLO, đồng thời luôn sinh sẵn thư mục Báo cáo HTML tương tác trong <code>target/gatling/</code>.</li>
</ul>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Grafana k6 (Ch. 3–4)</th><th>Apache JMeter (Bài 5.1)</th><th>Gatling (Bài này)</th></tr>
</thead>
<tbody>
<tr><td><strong>Động cơ chạy tải</strong></td><td>Lõi Go biên dịch + JS nhúng</td><td>JVM · Cổ điển 1 luồng OS/VU (chặn)</td><td><strong>JVM · Vòng lặp sự kiện Netty không chặn</strong></td></tr>
<tr><td><strong>Cách soạn kịch bản</strong></td><td>Mã JavaScript / TypeScript</td><td>Giao diện Swing GUI &rarr; XML <code>.jmx</code></td><td><strong>DSL dạng mã bằng Java, Kotlin hoặc Scala</strong></td></tr>
<tr><td><strong>Review PR trên Git</strong></td><td>Rất sạch</td><td>Diff XML dài, khó đọc</td><td><strong>Rất sạch (dùng chung IDE với Spring Boot)</strong></td></tr>
<tr><td><strong>Mô hình Mở vs. Đóng</strong></td><td>Executor arrival-rate vs. VU</td><td>Open Model TG vs. TG cổ điển</td><td><strong>Tách rõ <code>injectOpen</code> vs. <code>injectClosed</code></strong></td></tr>
<tr><td><strong>Mã thoát CI khi hỏng</strong></td><td><code>thresholds</code> tích hợp (khác 0)</td><td>CLI thoát <code>0</code> (cần script ngoài)</td><td><strong><code>assertions</code> tích hợp (khác 0)</strong></td></tr>
<tr><td><strong>Báo cáo HTML ngoại tuyến</strong></td><td>Tóm tắt terminal / Grafana</td><td>HTML Dashboard dựng sẵn (<code>-e -o</code>)</td><td><strong>Báo cáo HTML tương tác dựng sẵn</strong></td></tr>
</tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Java Core 5.3 — NIO Selector</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1 — Vòng đời Thread</a>: bạn đã biết vì sao một bộ <code>Selector</code> không chặn ghép hàng trăm socket lên chỉ vài luồng, trong khi I/O chặn cổ điển ghim cứng một luồng hệ điều hành (cùng bộ nhớ stack riêng) cho mỗi request đang bay.</p></div>

<h4>Demo 1: Chứng minh trên OpenJDK 21 thật vì sao mô hình không chặn của Gatling vượt trội 1-luồng/VU</h4>
<p>Theo đúng luật vàng của khoá học — <strong>không tin suông lời quảng cáo kiến trúc, hãy đo thật!</strong> Trong <code>chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code> và <code>chay/perf-5-2-gatling/JvmLoadCompare.java</code>, ta bật một máy chủ LabFlow cục bộ tại <code>127.0.0.1:19724</code> (mô phỏng độ trễ truy vấn CSDL thực tế <code>25 ms</code>), kiểm tra sức khoẻ tải nhẹ trước bằng ApacheBench (<code>ab</code>), rồi biên dịch và chạy một chương trình <strong>OpenJDK 21</strong> thật bắn <strong>180 người dùng ảo đồng thời &times; 4 request = 720 request</strong> theo hai kiến trúc vào chính máy chủ giữ nguyên không đổi đó:</p>
<ol>
  <li><strong>Chế độ 1 — Chặn (1 luồng hệ điều hành JVM mỗi VU):</strong> Mở <code>180</code> luồng nền tảng gọi <code>HttpURLConnection</code> đồng bộ — phản ánh cách hoạt động của Thread Group cổ điển trong JMeter.</li>
  <li><strong>Chế độ 2 — Async NIO (4 luồng công nhân):</strong> Dùng <code>HttpClient.sendAsync()</code> không chặn dựa trên NIO của Java trên một pool cố định chỉ <code>4</code> luồng — đúng nguyên lý ghép kênh sự kiện mà Gatling dùng với Netty.</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// chay/perf-5-2-gatling/JvmLoadCompare.java (trích đoạn lõi so sánh hai kiến trúc)</span>
<span class="tok-comment">// Chế độ 1: Chặn — 1 luồng OS nền tảng cho mỗi người dùng ảo</span>
for (int u = 0; u &lt; virtualUsers; u++) {
  Thread t = new Thread(() -&gt; {
    <span class="tok-comment">// Khoá cứng luồng OS này suốt 25ms chờ phản hồi HTTP</span>
    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
    int code = conn.getResponseCode();
  }, &quot;vu-blocking-&quot; + u);
  t.start();
}

<span class="tok-comment">// Chế độ 2: Async NIO — chỉ 4 luồng công nhân ghép kênh toàn bộ 180 VU (nguyên lý Gatling/Netty)</span>
ExecutorService ioPool = Executors.newFixedThreadPool(4);
HttpClient asyncClient = HttpClient.newBuilder().executor(ioPool).build();
CompletableFuture&lt;Void&gt; f = asyncClient.sendAsync(req, HttpResponse.BodyHandlers.discarding())
    .handle((resp, ex) -&gt; { inFlightLimit.release(); return null; });</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (cần Node 22+ và JDK 21 trên <code>PATH</code> hoặc <code>JAVA_HOME</code>):</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, OpenJDK 21.0.9, mục tiêu <code>127.0.0.1:19724</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | OpenJDK 21.0.9 | Target 127.0.0.1:19724
Workload: 180 concurrent virtual users x 4 reqs = 720 total reqs (server I/O delay = 25ms)

[BASELINE] ab -n 80 -c 4 -k -&gt; 133.07 RPS | p99=35ms

=== JVM GENERATOR ARCHITECTURE: 1-THREAD-PER-VU BLOCKING vs NON-BLOCKING ASYNC (GATLING/NETTY MODEL) ===
JVM Generator Model                  | PeakThreads | ThreadDelta |   RPS   |   p50   |   p95   |   p99   | WallSec | Err
-------------------------------------+-------------+-------------+---------+---------+---------+---------+---------+----
1. Blocking (1 OS thread / VU)       |         191 |        +181 |  4839.6 |  28.5ms |  49.0ms |  51.6ms |   0.15s |   0
2. Async NIO (4 worker threads)      |          24 |         +14 |  4980.2 |  27.9ms |  40.6ms |  41.3ms |   0.14s |   0

=&gt; For the exact same 180 concurrent virtual users on the JVM:
   - Blocking model spawned 191 peak JVM threads (+181 new OS threads).
   - Non-blocking async model (Gatling/Netty principle) used only 24 peak JVM threads (8.0x fewer threads) and delivered 1.03x throughput (4980.2 vs 4839.6 RPS).</div>

<p>Đặt hai cột <code>PeakThreads</code> và <code>ThreadDelta</code> cạnh nhau để thấy sức mạnh kiến trúc! Bắn <strong>cùng đúng 180 người dùng ảo đồng thời</strong>, mô hình chặn cổ điển phải mở tới <strong><code>191</code> luồng JVM đỉnh (<code>+181</code> luồng hệ điều hành mới)</strong>, trong khi mô hình NIO không chặn chạy trọn 180 người dùng đồng thời chỉ với <strong><code>24</code> luồng JVM đỉnh (<code>+14</code> luồng &mdash; ít hơn <code>8,0 lần</code>!)</strong>. Lưu ý: <em>đừng</em> vội kết luận gì về chênh lệch nhỏ của <code>p99</code> / <code>RPS</code> (<code>51,6</code> so với <code>41,3 ms</code>; <code>4839,6</code> so với <code>4980,2 RPS</code>) từ một lần chạy ngắn <code>0,14&ndash;0,15 giây</code> trên JVM gần như nguội này &mdash; phép đo so hai HTTP client khác nhau (<code>HttpURLConnection</code> và <code>java.net.http.HttpClient</code>), đồng thời đồng hồ đo độ trễ từng request bắt đầu sau <code>startGate</code> khi các luồng đã tạo xong, nên lần chạy ngắn này chỉ đủ kết luận về <strong>chênh lệch số luồng</strong>, không đủ để kết luận về độ trễ hay thông lượng. Hãy nhân nhẩm bài toán lên 5.000 người dùng ảo: máy phát kiểu chặn phải xin 5.000 luồng hệ điều hành &mdash; dành trước hàng GB không gian địa chỉ (<code>&approx;1 MB</code>/luồng theo mặc định thường gặp); RAM thật ít hơn (chỉ cấp khi trang nhớ được chạm tới) nhưng vẫn tăng theo số luồng, cộng thêm chi phí chuyển ngữ cảnh, còn vòng lặp sự kiện Netty của Gatling giữ số luồng gần như đi ngang.</p>

<h3>2. DSL của Gatling (Java, Kotlin và Scala): giải phẫu một lớp Simulation</h3>
<p>Thuở ban đầu, Gatling chỉ có <strong>Scala DSL</strong> (<strong>DSL — Domain-Specific Language</strong>, ngôn ngữ chuyên biệt cho một miền bài toán), khiến nhiều đội Java/Spring Boot ngại đụng vào vì không muốn học thêm Scala chỉ để viết bài test tải. Từ Gatling 3.7 trở đi, Gatling cung cấp đầy đủ <strong>DSL chính thức cho cả Java, Kotlin và Scala</strong> — cả ba đều biên dịch ra JVM bytecode và chạy trên chung một bộ máy Netty tốc độ cao! Nếu đội bạn viết Spring Boot bằng Java, bạn viết thẳng Gatling bằng Java thuần (gói <code>io.gatling.javaapi.*</code>).</p>

<p>Mọi lớp <code>Simulation</code> (mô phỏng tải) trong Gatling đều được lắp ghép từ <strong>năm tầng gọn gàng</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Protocol (<code>HttpProtocolBuilder</code>)</span><span class="lz-v">Cấu hình HTTP dùng chung: <code>baseUrl</code>, header mặc định (<code>Accept</code>, <code>Content-Type</code>), cơ chế kết nối (mặc định mỗi người dùng ảo có pool riêng, hoặc <code>.shareConnections()</code> để dùng chung), HTTP/2 và thiết lập TLS.</span></div>
<div class="lz-layer"><span class="lz-k">2. Feeder (<code>FeederBuilder</code> — Bộ cấp dữ liệu)</span><span class="lz-v">Bơm dữ liệu test (<code>csv(&quot;labflow-users.csv&quot;).circular()</code>, JSON, JDBC hoặc bộ sinh Java tự viết) vào từng <code>Session</code> người dùng ảo để tránh trúng cache giả vì lặp mãi một ID cố định.</span></div>
<div class="lz-layer"><span class="lz-k">3. Scenario (<code>ScenarioBuilder</code> — Kịch bản)</span><span class="lz-v">Hành trình từng bước của một người dùng: <code>feed(...)</code> &rarr; <code>exec(http(...).check(...))</code> &rarr; <code>pause(...)</code> (thời gian nghĩ) &rarr; bước <code>exec(...)</code> tiếp theo bằng Ngôn ngữ biểu thức Gatling (Gatling EL) dạng <code>#{bien}</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Injection Profile (<code>setUp</code> — Hồ sơ tiêm tải)</span><span class="lz-v">Gắn một hoặc nhiều kịch bản vào lịch đổ tải <strong>Mở</strong> (<code>injectOpen(...)</code>) hoặc lịch giữ đồng thời <strong>Đóng</strong> (<code>injectClosed(...)</code>).</span></div>
<div class="lz-layer"><span class="lz-k">5. Assertions (<code>assertions</code> — Khẳng định SLO)</span><span class="lz-v">Chốt chặn đạt/không đạt khai báo sẵn (<code>global()</code>, <code>forAll()</code>, <code>details(&quot;...&quot;)</code>) giúp lệnh <code>mvn gatling:test</code> tự thoát mã khác 0 khi phá ngưỡng.</span></div>
</div>

<p><strong>Một điểm cốt lõi ở tầng <code>HttpProtocolBuilder</code> bạn phải nắm trước khi chạy tải Mở tốc độ cao:</strong> mặc định, Gatling mô phỏng các trình duyệt độc lập &mdash; <strong>mỗi người dùng ảo có kết nối TCP/TLS riêng</strong>. Với tải Mở (<code>injectOpen</code>), khi người dùng mới liên tục đến rồi rời đi mỗi giây, Gatling sẽ mở mới liên tục các kết nối TCP/TLS. Hành vi đó sát thực tế khi mô phỏng trình duyệt hay ứng dụng di động của khách hàng, <em>nhưng</em> ở nhịp tải cao dễ tích tụ socket <code>TIME_WAIT</code> và gây <strong>cạn cổng tạm (ephemeral port exhaustion)</strong> trên máy phát tải nếu chưa tinh chỉnh hệ điều hành. Nếu client thật là một dịch vụ gọi dịch vụ khác (service-to-service) qua pool keep-alive dùng chung, hãy bật <code>.shareConnections()</code> trên <code>http</code> để mọi người dùng ảo chia sẻ một pool kết nối toàn cục; ngược lại, <strong>không dùng</strong> <code>.shareConnections()</code> khi mô phỏng trình duyệt người dùng cuối, kẻo bạn vô tình che mất chi phí bắt tay TCP/TLS và áp lực bảng kết nối phía máy chủ.</p>

<p>Dưới đây là một lớp <strong>Gatling Java DSL</strong> đầy đủ và chuẩn mực cho API LabFlow viết bằng Spring Boot — gồm bộ cấp dữ liệu CSV xoay vòng, trích xuất token đăng nhập bằng <code>jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)</code>, chèn biến phiên bằng cú pháp Gatling EL hiện đại <code>#{authToken}</code> (từ Gatling 3.7+ dùng <code>#{bien}</code> thay cho <code>&#36;{bien}</code> cũ để khỏi đụng cú pháp nội suy chuỗi của Kotlin/Scala!), thời gian nghĩ tự nhiên, tiêm tải Mở và khối assertion chốt CI (<em>đoạn này không chạy trên máy soạn vì máy soạn chưa cài Gatling; toàn bộ hành vi cấp dữ liệu CSV, truyền phiên token, tiêm tải và kiểm assertion được chạy thật ở Demo 2 và Demo 3 ngay bên dưới</em>):</p>

<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/perf/LabFlowBookingSimulation.java (Gatling Java DSL — minh hoạ)</span>
package com.labflow.perf;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import java.time.Duration;

public class LabFlowBookingSimulation extends Simulation {

  <span class="tok-comment">// Tham số hoá host, nhịp người dùng, thời lượng &amp; SLO qua cờ JVM -D — tuyệt đối không ghi cứng production!</span>
  private static final String BASE_URL =
      System.getProperty(&quot;baseUrl&quot;, &quot;http://127.0.0.1:8080&quot;);
  <span class="tok-comment">// Số người dùng/giây bắt đầu hành trình 3 request (~x3 HTTP RPS; vd 50 users/s ~ 150 HTTP RPS)</span>
  private static final double TARGET_USERS_PER_SEC =
      Double.parseDouble(System.getProperty(&quot;targetUsersPerSec&quot;, &quot;50&quot;));
  private static final long RAMP_SEC =
      Long.parseLong(System.getProperty(&quot;rampSec&quot;, &quot;30&quot;));
  private static final long HOLD_SEC =
      Long.parseLong(System.getProperty(&quot;holdSec&quot;, &quot;120&quot;));
  private static final double MIN_SUCCESS_PCT =
      Double.parseDouble(System.getProperty(&quot;minSuccessPct&quot;, &quot;99.0&quot;));

  private final HttpProtocolBuilder httpProtocol = http
      .baseUrl(BASE_URL)
      .acceptHeader(&quot;application/json&quot;)
      .contentTypeHeader(&quot;application/json&quot;);

  <span class="tok-comment">// Đọc tệp src/test/resources/data/labflow-users.csv và tự quay vòng khi hết dòng</span>
  private final FeederBuilder&lt;String&gt; userFeeder =
      csv(&quot;data/labflow-users.csv&quot;).circular();

  private final ScenarioBuilder bookingJourney = scenario(&quot;LabFlow Registration Rush&quot;)
      .feed(userFeeder)
      .exec(
          http(&quot;POST /api/auth/login&quot;)
              .post(&quot;/api/auth/login&quot;)
              .body(StringBody(&quot;{&#92;&quot;studentId&#92;&quot;:&#92;&quot;#{studentId}&#92;&quot;,&#92;&quot;email&#92;&quot;:&#92;&quot;#{email}&#92;&quot;}&quot;))
              .check(
                  status().is(200),
                  jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)
              )
      )
      .pause(Duration.ofMillis(300), Duration.ofMillis(800))
      .exec(
          http(&quot;GET /api/rooms&quot;)
              .get(&quot;/api/rooms?building=#{building}&quot;)
              .header(&quot;Authorization&quot;, &quot;Bearer #{authToken}&quot;)
              .check(status().is(200))
      )
      .pause(Duration.ofMillis(500), Duration.ofSeconds(1))
      .exec(
          http(&quot;POST /api/bookings&quot;)
              .post(&quot;/api/bookings&quot;)
              .header(&quot;Authorization&quot;, &quot;Bearer #{authToken}&quot;)
              .body(StringBody(&quot;{&#92;&quot;roomCode&#92;&quot;:&#92;&quot;#{roomCode}&#92;&quot;}&quot;))
              .check(status().is(201))
      );

  {
    setUp(
        bookingJourney.injectOpen(
            rampUsersPerSec(1).to(TARGET_USERS_PER_SEC).during(Duration.ofSeconds(RAMP_SEC)),
            constantUsersPerSec(TARGET_USERS_PER_SEC).during(Duration.ofSeconds(HOLD_SEC))
        )
    )
    .protocols(httpProtocol)
    .assertions(
        global().successfulRequests().percent().gte(MIN_SUCCESS_PCT),
        details(&quot;POST /api/bookings&quot;).responseTime().percentile(95.0).lt(80),
        forAll().responseTime().max().lt(500)
    );
  }
}</code></pre>

<p>Nếu đi thực tập hay đi làm mà gặp dự án Spring Boot viết bằng <strong>Kotlin</strong> hoặc kho Gatling đời trước viết bằng <strong>Scala</strong> thì sao? Vì cả ba DSL dùng chung một bộ từ vựng hàm, bạn nhìn sang Kotlin hay Scala sẽ hiểu ngay trong vài giây (<em>minh hoạ — không chạy trên máy soạn</em>):</p>

<pre><code class="language-kotlin"><span class="tok-comment">// Kotlin DSL (io.gatling.javaapi.* — gọn gàng, chú ý dấu huyền bọc quanh từ khoá &#96;is&#96;)</span>
class LabFlowKotlinSimulation : Simulation() {
  private val scn = scenario(&quot;LabFlow Registration Rush&quot;)
    .feed(csv(&quot;data/labflow-users.csv&quot;).circular())
    .exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms?building=#{building}&quot;).check(status().&#96;is&#96;(200)))
    .pause(Duration.ofMillis(500))

  init {
    setUp(scn.injectOpen(constantUsersPerSec(50.0).during(Duration.ofSeconds(60))))
      .protocols(http.baseUrl(&quot;http://127.0.0.1:8080&quot;))
  }
}</code></pre>

<pre><code class="language-scala"><span class="tok-comment">// Scala DSL (io.gatling.core.Predef._ &amp; io.gatling.http.Predef._ — cú pháp thời lượng rất ngắn)</span>
class LabFlowScalaSimulation extends Simulation {
  val scn = scenario(&quot;LabFlow Registration Rush&quot;)
    .feed(csv(&quot;data/labflow-users.csv&quot;).circular)
    .exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms?building=#{building}&quot;).check(status.is(200)))
    .pause(500.millis)

  setUp(scn.inject(constantUsersPerSec(50).during(60.seconds)))
    .protocols(http.baseUrl(&quot;http://127.0.0.1:8080&quot;))
}</code></pre>

<p>Chú ý một điểm tinh tế rất hay gặp khi đọc dự án người khác: trong <strong>Java &amp; Kotlin</strong>, Gatling tách hẳn hai hàm <code>injectOpen(...)</code> và <code>injectClosed(...)</code>; còn trong <strong>Scala</strong>, cả hai đều truyền vào <code>.inject(...)</code> và bản thân hàm con bên trong quyết định Mở hay Đóng. Ngoài ra trong Kotlin phải bọc <code>status().&#96;is&#96;(200)</code> vì <code>is</code> là từ khoá kiểm kiểu của Kotlin.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên gọi <code>.circular()</code> hoặc <code>.random()</code> trên CSV Feeder khiến chiến lược mặc định <code>.queue()</code> đánh sập bài đo giữa chừng!</strong> Mặc định, <code>csv(&quot;users.csv&quot;)</code> chạy theo chiến lược <code>.queue()</code>: mỗi dòng chỉ được phát đúng <em>một lần</em> rồi bỏ. Nếu tệp CSV có 500 sinh viên ảo mà hồ sơ tải Mở bơm tới người dùng thứ 501, Gatling lập tức ngắt ngang toàn bộ bài test với lỗi <code>Feeder is now empty, stopping engine</code>! Chỉ giữ <code>.queue()</code> khi nghiệp vụ thực sự yêu cầu mỗi dòng dùng đúng một lần (như mã giảm giá dùng 1 lần); còn lại luôn gắn rõ <code>.circular()</code> hoặc <code>.random()</code>.</p></div>

<h3>3. Hồ sơ tiêm tải Mở (<code>injectOpen</code>) và Đóng (<code>injectClosed</code>) (Demo 2)</h3>
<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> bạn đã thấy chọn sai giữa mô hình Đóng và Mở làm thay đổi hoàn toàn việc bài test có phát hiện được vực hàng đợi hay không, và ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> bạn đã ánh xạ nó sang các executor của k6. Gatling khiến sự phân biệt này hiện rõ ngay trong cú pháp bằng hai cửa riêng <code>injectOpen(...)</code> và <code>injectClosed(...)</code>:</p>

<table>
<thead>
<tr><th>Bước tiêm tải trong Gatling Java DSL</th><th>Mô hình</th><th>Tương đương k6 (Ch. 4)</th><th>Dùng khi nào trên LabFlow</th></tr>
</thead>
<tbody>
<tr><td><code>atOnceUsers(50)</code></td><td>Mở</td><td>Đợt nổ đồng thời tức thì</td><td>Thử cú đánh úp đăng nhập tức thì (cẩn thận sai lệch khởi động nguội!).</td></tr>
<tr><td><code>rampUsers(200).during(60)</code></td><td>Mở</td><td>Đưa dần người dùng vào</td><td>Rải đều 200 người dùng mới bước vào hệ thống trong 60 giây.</td></tr>
<tr><td><code>constantUsersPerSec(80).during(120)</code></td><td>Mở</td><td><code>constant-arrival-rate</code></td><td>Lưu lượng công khai ổn định: 80 sinh viên mới đổ vào mỗi giây bất kể độ trễ.</td></tr>
<tr><td><code>rampUsersPerSec(10).to(150).during(60)</code></td><td>Mở</td><td><code>ramping-arrival-rate</code></td><td>Tìm đầu gối / điểm gãy khi nhịp đổ người dùng tăng dần tới giờ cao điểm.</td></tr>
<tr><td><code>stressPeakUsers(1000).during(20)</code></td><td>Mở</td><td>Chặng spike đột biến</td><td>Cơn sóng ngắn và gắt mô phỏng giây đầu mở cổng đăng ký phòng lab.</td></tr>
<tr><td><code>constantConcurrentUsers(25).during(120)</code></td><td>Đóng</td><td><code>constant-vus</code></td><td>Hệ thống bị giới hạn chỗ ngồi vật lý (ví dụ 25 máy kiosk check-in tại phòng lab).</td></tr>
<tr><td><code>rampConcurrentUsers(5).to(60).during(60)</code></td><td>Đóng</td><td><code>ramping-vus</code></td><td>Tăng dần độ đồng thời nội bộ cố định mà không để hàng đợi phình vô hạn.</td></tr>
</tbody>
</table>

<p><strong>Khác biệt rất dễ nhầm giữa k6 và Gatling về tốc độ đến (và kết nối):</strong> Trong <code>constant-arrival-rate</code> của k6, <code>rate: 50</code> là 50 <em>lượt chạy hàm</em> mỗi giây. Trong <code>constantUsersPerSec(50)</code> của Gatling, đó là 50 <em>người dùng ảo mới bắt đầu cả hành trình</em> mỗi giây. Nếu mỗi người dùng gọi 3 request HTTP (<code>login</code> &rarr; <code>GET /rooms</code> &rarr; <code>POST /bookings</code>), thì <code>constantUsersPerSec(50)</code> tạo ra tới <strong><code>150</code> HTTP request/giây</strong>! Luôn nhân số người dùng/giây với số request trong hành trình khi quy đổi sang RPS mục tiêu. Đồng thời nhớ đến chi phí kết nối: vì mặc định Gatling tách kết nối TCP/TLS theo từng người dùng ảo (khác với HTTP client dùng chung pool keep-alive), bài chạy Mở tốc độ cao sẽ liên tục mở socket mới &mdash; hãy coi chừng cạn cổng tạm ở máy phát tải, và chỉ bật <code>.shareConnections()</code> khi mô phỏng dịch vụ gọi dịch vụ.</p>

<h4>Demo 2: Chứng minh chạy thật CSV Feeder, nối phiên token và <code>injectClosed</code> vs. <code>injectOpen</code></h4>
<p>Trong <code>chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code>, ta đọc tệp CSV dữ liệu giả thật (<code>chay/perf-5-2-gatling/labflow-users.csv</code>) theo chiến lược <code>.circular()</code>, chạy trọn hành trình phiên LabFlow (<code>POST /api/auth/login</code> &rarr; <code>saveAs(&quot;authToken&quot;)</code> &rarr; <code>POST /api/bookings</code> kèm header <code>Bearer #{authToken}</code>) vào máy chủ thật tại <code>127.0.0.1:19725</code> có ngưỡng đầu gối pool CSDL là <code>10</code> yêu cầu đồng thời và gặp cùng một cơn khựng checkpoint CSDL dài <code>400 ms</code> (<code>+110 ms</code> độ trễ) ở giữa cả hai lượt đo:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs (trích đoạn Feeder + hành trình Session)</span>
async function runVirtualUser(agent, feeder) {
  const session = feeder.next(); <span class="tok-comment">// csv(&quot;labflow-users.csv&quot;).circular()</span>
  const login = await sendJson(agent, &#39;POST&#39;, &#39;/api/auth/login&#39;, {
    studentId: session.studentId, email: session.email,
  });
  session.authToken = JSON.parse(login.data).token; <span class="tok-comment">// jsonPath(&quot;$.token&quot;).saveAs(&quot;authToken&quot;)</span>

  const book = await sendJson(agent, &#39;POST&#39;, &#39;/api/bookings&#39;,
    { roomCode: session.roomCode, building: session.building },
    session.authToken <span class="tok-comment">// Authorization: Bearer #{authToken}</span>
  );
  return { ok: book.status === 200, bookingMs: book.ms };
}</code></pre>

<p>Chạy thử Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code></pre>

<p><strong>Lưu ý: đây không phải Gatling; đây là script Node.js mô phỏng hành vi tiêm tải Mở/Đóng và CSV Feeder của Gatling để minh hoạ, dùng chung một <code>http.Agent</code> keep-alive (gần với <code>.shareConnections()</code>) thay vì tách kết nối TCP cho từng người dùng ảo như mặc định mô phỏng trình duyệt của Gatling.</strong></p>
<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, mục tiêu <code>127.0.0.1:19725</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19725
Feeder: labflow-users.csv (6 synthetic LabFlow accounts, strategy=.circular())
Server: POST /api/auth/login -&gt; saveAs(&quot;authToken&quot;) -&gt; POST /api/bookings (pool_knee=10, 400ms DB hiccup=+110ms)

=== GATLING INJECTION PROFILES: injectClosed vs injectOpen (SAME 400ms SERVER HICCUP) ===
Injection Profile                          | UsersDone | Ach.u/s | PeakActive | PeakInFlight |   p50   |   p95   |   p99   | Err
-------------------------------------------+-----------+---------+------------+--------------+---------+---------+---------+----
injectClosed(constantConcurrentUsers(10))  |      1168 |   529.9 |         10 |           10 |   7.6ms |  17.5ms | 119.4ms |   0
injectOpen(ramp 40-&gt;110 u/s)               |       212 |    96.3 |         29 |           28 |  17.6ms | 224.8ms | 250.3ms |   0

Feeder verification: 6-row CSV recycled cleanly 230 times via .circular() with 0 empty-feeder errors.
=&gt; Key insight: during the exact same 110ms DB hiccup, injectClosed capped PeakInFlight at 10 (&lt;= pool_knee=10), reporting p99=119.4ms.
   Meanwhile injectOpen kept arriving regardless of slowdown, pushing PeakInFlight to 28 and exposing the real queue tail p99=250.3ms (2.10x higher).</div>

<p>Hãy dừng lại 10 giây đọc thật kỹ dòng Đóng — nó đánh lừa cực khéo! Trong những giây server khoẻ, <code>injectClosed(constantConcurrentUsers(10))</code> bơm được tổng thông lượng <strong>cao gấp 5,5 lần</strong> (<code>529,9</code> so với <code>96,3 người dùng/giây</code>) — nhưng đúng lúc cơn khựng CSDL 400 ms ập tới, 10 người dùng Đóng đó lịch sự đứng chờ nhau và <em>không bao giờ đẩy <code>PeakInFlight</code> vượt quá <code>10</code></em>, giấu nhẹm toàn bộ hàng đợi tràn pool và báo <code>p95 = 17,5 ms</code>, <code>p99 = 119,4 ms</code> cực êm! Trái lại, <code>injectOpen(ramp 40-&gt;110 u/s)</code> hành xử đúng như sinh viên FPTU bấm F5 ngày mở cổng LabFlow: người mới vẫn đổ tới giữa cơn khựng, dồn <code>PeakInFlight</code> lên tới <strong><code>28</code></strong> (gần gấp ba sức chứa pool 10 kết nối) và thổi vọt <code>p95</code> lên <strong><code>224,8 ms</code></strong>, <code>p99</code> lên <strong><code>250,3 ms</code></strong> (<strong>cao gấp 2,10 lần</strong>) — phơi bày trọn vẹn hiện tượng Coordinated Omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>) ngay trước mắt bạn!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gắn <code>.throttle(reachRps(100)...)</code> lên kịch bản rồi tưởng đã biến mô hình Đóng thành mô hình Mở.</strong> Tài liệu chính thức của Gatling nhấn mạnh <code>.throttle()</code> chỉ là một chiếc van kìm trần (hãm request/giây bằng cách chặn bớt người dùng) và âm thầm vô hiệu hoá các lệnh <code>pause()</code> thời gian nghĩ — nó không thể sinh thêm người dùng nhanh hơn hồ sơ tiêm tải gốc. Muốn mô hình Mở đúng nghĩa, hãy dùng thẳng <code>injectOpen(constantUsersPerSec(...))</code> hoặc <code>rampUsersPerSec(...)</code>.</p></div>

<h3>4. Đọc Báo cáo HTML chi tiết và Assertion tự chốt CI của Gatling (Demo 3)</h3>
<p>Mỗi khi Gatling chạy xong (dù qua Maven, Gradle hay bản độc lập), nó ghi ra tệp nhật ký nội bộ <code>simulation.log</code> (lưu ý: tài liệu chính thức của Gatling quy định định dạng tệp này là chi tiết nội bộ có thể đổi giữa các phiên bản, nên đừng viết script tự bóc tách thủ công nó trong hệ thống thật!) và tự động biên dịch ra một <strong>Báo cáo HTML tương tác độc lập</strong> nằm tại <code>target/gatling/&lt;ten-simulation-timestamp&gt;/index.html</code> (Maven) hoặc <code>build/reports/gatling/</code> (Gradle). Ngay cả khi bạn lỡ nhấn <code>Ctrl+C</code> dừng sớm một bài chạy quá tải, Gatling vẫn dựng lại được báo cáo từ dữ liệu đã thu bằng chế độ chỉ tạo báo cáo (<code>-ro</code> hoặc <code>-Dgatling.reportsOnly=&lt;thu-muc&gt;</code>).</p>

<p>Khi mở <code>index.html</code> trên trình duyệt, hãy đọc <strong>bốn bảng theo đúng thứ tự sau</strong> thay vì chỉ nhìn biểu đồ màu ở đầu trang:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bảng 1 · Indicators</span><span class="lz-t">Dải màu thời gian phản hồi</span><span class="lz-d">Chia toàn bộ request thành 4 nhóm: <code>t &lt; 800 ms</code> (xanh lá), <code>800–1200 ms</code> (vàng), <code>&gt;= 1200 ms</code> (cam) và <code>Failed</code> (đỏ). <strong>Phải chỉnh lại trong <code>gatling.conf</code>!</strong></span></div>
<div class="lz-step"><span class="lz-k">Bảng 2 · Statistics</span><span class="lz-t">Thống kê Global &amp; từng request</span><span class="lz-d"><code>Total / OK / KO / % KO / Req/s</code> cạnh <code>Min / 50th / 75th / 95th / 99th / Max / Mean / Std Dev</code>. Luôn soi từng endpoint riêng, đừng chỉ đọc dòng <code>Global</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bảng 3 · Active Users</span><span class="lz-t">Số người dùng đang hoạt động theo thời gian</span><span class="lz-d">Nếu chạy <code>injectOpen</code> với tốc độ đến đi ngang mà đường Active Users cứ dốc ngược đi lên, nghĩa là server đang tụt lại phía sau và dồn hàng đợi — định luật Little hiện hình!</span></div>
<div class="lz-step"><span class="lz-k">Bảng 4 · Percentiles Over Time</span><span class="lz-t">Đường p50 / p95 / p99 theo trục thời gian</span><span class="lz-d">Chỉ rõ <em>lúc nào</em> độ trễ nhảy vọt (ví dụ 15 giây đầu do JVM JIT khởi động nguội hay phút thứ 3 do khoá CSDL / dừng GC).</span></div>
</div>

<p><strong>Coi chừng cặp song sinh của bẫy APDEX bên JMeter!</strong> Mặc định trong <code>gatling.conf</code>, Gatling đặt <code>lowerBound = 800</code> ms và <code>higherBound = 1200</code> ms. Với một API hiện đại có SLO là <code>p95 &lt; 80 ms</code>, một endpoint xuống cấp từ <code>20 ms</code> thành <code>450 ms</code> vẫn hiện <strong>100% xanh mướt</strong> trên biểu đồ đầu báo cáo! Cách sửa cực nhanh là đặt tệp <code>src/test/resources/gatling.conf</code> trong dự án (<em>minh hoạ — không chạy trên máy soạn</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># src/test/resources/gatling.conf — kéo dải màu Báo cáo HTML về sát SLO của LabFlow (minh hoạ)</span>
gatling {
  charting {
    indicators {
      lowerBound = 50    <span class="tok-comment"># Xanh lá: t &lt; 50ms</span>
      higherBound = 110  <span class="tok-comment"># Vàng: 50ms &lt;= t &lt; 110ms | Cam: t &gt;= 110ms</span>
      percentile1 = 50
      percentile2 = 75
      percentile3 = 95
      percentile4 = 99
    }
  }
}</code></pre>

<h4>Demo 3: Dựng bảng Báo cáo HTML Gatling, bóc trần bẫy 800/1200 ms và chốt CI bằng Assertion</h4>
<p>Trong <code>chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code>, ta cho 10 người dùng ảo chạy hành trình 4 endpoint LabFlow vào <code>127.0.0.1:19726</code> (<code>POST /api/auth/login</code>, <code>GET /api/rooms</code>, <code>POST /api/bookings</code> có đuôi chờ khoá CSDL + thỉnh thoảng 503, và <code>GET /api/reports/usage</code> nặng hơn), ghi bản log rút gọn minh hoạ ra <code>labflow-simulation.log</code>, rồi in bảng Thống kê chuẩn Gatling, đối chiếu dải màu Mặc định vs. Đã siết, và chạy bộ Assertion đánh giá đạt/không đạt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs (trích đoạn dải màu &amp; assertion)</span>
const defBuckets = bucketCounts(records, DEFAULT_LOWER_BOUND_MS, DEFAULT_HIGHER_BOUND_MS); <span class="tok-comment">// 800 / 1200ms</span>
const strictBuckets = bucketCounts(records, STRICT_LOWER_BOUND_MS, STRICT_HIGHER_BOUND_MS); <span class="tok-comment">// 50 / 110ms</span>
<span class="tok-comment">// Assertion tích hợp của Gatling tự trả mã thoát khác 0 ngay khi phá ngưỡng</span>
const assertions = [
  { expr: &#96;Global: percentage of successful events is greater than &#36;{ASSERT_GLOBAL_SUCCESS_PCT}&#96;, ok: globalSuccessPct &gt; ASSERT_GLOBAL_SUCCESS_PCT },
  { expr: &#96;POST /api/bookings: 95th percentile of response time is less than &#36;{ASSERT_BOOKINGS_P95_MS}&#96;, ok: bookingsP95 &lt; ASSERT_BOOKINGS_P95_MS },
];</code></pre>

<p>Chạy thử Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code></pre>

<p><strong>Đây không phải Gatling; bảng thống kê và phán quyết bên dưới do script Node tự tính để minh hoạ; chạy xong <code>echo $?</code> sẽ ra <code>0</code></strong> (còn khi chạy <code>mvn gatling:test</code> thật với khối <code>assertions(...)</code> tương ứng, Gatling mới thoát mã khác 0).</p>
<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, mục tiêu <code>127.0.0.1:19726</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19726
Simulating: mvn gatling:test -Dgatling.simulationClass=com.labflow.perf.LabFlowSimulation

=== PART A: GATLING HTML REPORT — GLOBAL &amp; PER-REQUEST STATISTICS ===
Request                 | Total |  OK | KO |  % KO |  Req/s | Min | 50th | 75th | 95th | 99th | Max | Mean | StdDev
------------------------+-------+-----+----+-------+--------+-----+------+------+------+------+-----+------+-------
Global                  |   210 | 207 |  3 | 1.43% |  240.7 |   6 |   16 |   32 |  132 |  146 | 149 | 33.1 |   35.5
POST /api/auth/login    |    60 |  60 |  0 | 0.00% |   68.8 |   6 |    9 |   10 |   16 |   18 |  18 |  9.9 |    3.1
GET /api/rooms          |    60 |  60 |  0 | 0.00% |   68.8 |  13 |   14 |   15 |   17 |   21 |  21 | 14.5 |    1.4
POST /api/bookings      |    60 |  57 |  3 | 5.00% |   68.8 |  28 |   31 |   32 |  133 |  149 | 149 | 43.3 |   34.8
GET /api/reports/usage  |    30 |  30 |  0 | 0.00% |   34.4 |  86 |   87 |   91 |  138 |  141 | 141 | 96.6 |   18.7

=== PART B: GATLING RESPONSE-TIME INDICATORS TRAP (DEFAULT 800/1200ms vs TUNED 50/110ms) ===
Default gatling.conf (800ms / 1200ms):
  t &lt; 800ms (Green)        : 207 (98.6%)
  800ms &lt;= t &lt; 1200ms (Yellow):   0 (0.0%)
  t &gt;= 1200ms (Orange)     :   0 (0.0%)
  Failed (Red)             :   3 (1.4%)
Tuned LabFlow gatling.conf (50ms / 110ms):
  t &lt; 50ms (Green)          : 173 (82.4%)
  50ms &lt;= t &lt; 110ms (Yellow) :  25 (11.9%)
  t &gt;= 110ms (Orange)       :   9 (4.3%)
  Failed (Red)             :   3 (1.4%)

=== PART C: GATLING NATIVE DECLARATIVE ASSERTIONS (NON-ZERO EXIT CODE IN CI) ===
  [FAIL] Global: percentage of successful events is greater than 99 (actual = 98.57%)
  [FAIL] POST /api/bookings: 95th percentile of response time is less than 80 (actual = 133ms)
  [OK  ] For all requests: max of response time is less than 300 (actual = 149ms)
=&gt; Gatling Assertion Verdict: FAIL (2 assertion(s) failed -&gt; mvn gatling:test exits non-zero!)
=&gt; Saved 210 request entries to chay/perf-5-2-gatling/labflow-simulation.log</div>

<p>Đọc ba phần kết quả này như một kỹ sư hiệu năng có kinh nghiệm:</p>
<ul>
  <li><strong>Phần A (<code>Global</code> che giấu thủ phạm):</strong> Chỉ nhìn dòng <code>Global</code> thấy trung vị <code>50th = 16 ms</code> và <code>1,43% KO</code> tưởng nhẹ. Soi xuống từng endpoint mới chỉ đích danh <code>POST /api/bookings</code> (<code>5,00% KO</code>, độ lệch chuẩn <code>StdDev = 34,8 ms</code>, <code>95th = 133 ms</code> vọt gấp 4,3 lần trung vị <code>31 ms</code>!) và <code>GET /api/reports/usage</code> (<code>50th = 87 ms</code>, <code>95th = 138 ms</code>).</li>
  <li><strong>Phần B (Ảo giác 800/1.200 ms):</strong> Với <code>gatling.conf</code> mặc định, <strong><code>98,6%</code></strong> request sáng xanh lá, <strong><code>0,0%</code></strong> vàng và <strong><code>0,0%</code></strong> cam! Vừa kéo dải màu về <code>50 ms / 110 ms</code>, biểu đồ lập tức lộ ra <code>11,9%</code> vàng (<code>25</code> mẫu) và <code>4,3%</code> cam (<code>9</code> mẫu) — phản ánh trung thực tình trạng API.</li>
  <li><strong>Phần C (Tự đánh rớt CI):</strong> Không còn cảnh <code>jmeter -n</code> thoát mã <code>0</code> như Bài 5.1, Gatling tự chấm từng assertion lúc kết thúc và thoát mã khác 0 ngay — bật đỏ bước GitHub Actions mà không cần viết thêm script bọc nào! (Ghi chú: từ các bản Gatling 3.17 gần đây, Gatling còn bổ sung cấu hình SLO riêng bên cạnh <code>assertions(...)</code>; cả hai đều phục vụ đúng vai trò chốt chặn CI.)</li>
</ul>

<h3>5. Vì sao Gatling cực hợp với dự án Spring Boot (LabFlow)</h3>
<p>Nếu backend LabFlow của bạn (hoặc dự án bạn vào thực tập OJT ở FPT Software) chạy bằng <strong>Spring Boot + Maven hoặc Gradle trên JDK 21</strong>, Gatling hoà nhập như người một nhà chứ không phải công cụ ngoại lai ghép gượng ép.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2 — Giải phẫu một dự án Spring Boot</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">Spring Boot 17.3 — CI với GitHub Actions</a>: bạn đã nắm rõ cấu trúc <code>src/main/java</code> so với <code>src/test/java</code> của Maven, cách khai báo plugin trong <code>pom.xml</code> và cách chạy lệnh Maven trong GitHub Actions.</p></div>

<p>Dưới đây là cách tích hợp Gatling gọn gàng vào dự án Spring Boot dùng Maven. Chú ý ta gắn qua <code>gatling-maven-plugin</code> để các bài test đơn vị thường ngày (<code>mvn test</code>) vẫn chạy nhanh gọn tách biệt, còn bài mô phỏng tải chỉ chạy khi gọi rõ <code>mvn gatling:test</code> (<em>đoạn cấu hình/lệnh minh hoạ — không chạy trên máy soạn vì máy soạn không cài Maven/Gatling</em>):</p>

<pre><code class="language-xml">&lt;!-- Trích đoạn pom.xml — thêm Gatling vào dự án Spring Boot Maven (minh hoạ) --&gt;
&lt;dependencies&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;io.gatling.highcharts&lt;/groupId&gt;
    &lt;artifactId&gt;gatling-charts-highcharts&lt;/artifactId&gt;
    &lt;version&gt;3.13.5&lt;/version&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
&lt;/dependencies&gt;

&lt;build&gt;
  &lt;plugins&gt;
    &lt;plugin&gt;
      &lt;groupId&gt;io.gatling&lt;/groupId&gt;
      &lt;artifactId&gt;gatling-maven-plugin&lt;/artifactId&gt;
      &lt;version&gt;4.16.0&lt;/version&gt;
    &lt;/plugin&gt;
  &lt;/plugins&gt;
&lt;/build&gt;</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chạy một lớp Simulation cụ thể vào staging qua Maven (minh hoạ)</span>
<span class="tok-comment"># 40 người dùng/giây &approx; &times;3 HTTP RPS (~120 RPS cho hành trình 3 request)</span>
./mvnw gatling:test &#92;
  -Dgatling.simulationClass=com.labflow.perf.LabFlowBookingSimulation &#92;
  -DbaseUrl=https://staging.labflow.internal &#92;
  -DtargetUsersPerSec=40

<span class="tok-comment"># Lệnh tương đương nếu dự án Spring Boot dùng Gradle</span>
./gradlew gatlingRun --simulation com.labflow.perf.LabFlowBookingSimulation &#92;
  -DbaseUrl=https://staging.labflow.internal -DtargetUsersPerSec=40

<span class="tok-comment"># Mở Báo cáo HTML tĩnh vừa sinh ra bằng trình duyệt</span>
<span class="tok-comment"># Maven:  target/gatling/labflowbookingsimulation-&lt;timestamp&gt;/index.html</span>
<span class="tok-comment"># Gradle: build/reports/gatling/labflowbookingsimulation-&lt;timestamp&gt;/index.html</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/perf-gatling-smoke.yml (minh hoạ — smoke 30 giây mỗi PR, 0% KO + lưu Báo cáo HTML)</span>
name: LabFlow Gatling Smoke
on: [pull_request]
jobs:
  gatling-smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: &#39;21&#39;, cache: maven }
      - name: Run 30s Gatling smoke against staging
        run: |
          <span class="tok-comment"># 5 người dùng/giây (~15 HTTP RPS), 10s ramp + 20s giữ tải = 30s, 100% thành công (0% KO)</span>
          ./mvnw -B gatling:test &#92;
            -Dgatling.simulationClass=com.labflow.perf.LabFlowBookingSimulation &#92;
            -DbaseUrl=&#36;{STAGING_URL} &#92;
            -DtargetUsersPerSec=5 &#92;
            -DrampSec=10 &#92;
            -DholdSec=20 &#92;
            -DminSuccessPct=100
        env:
          STAGING_URL: &#36;{{ secrets.STAGING_URL }}
      - name: Upload Gatling HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: gatling-html-report
          path: target/gatling/</code></pre>

<p>Chú ý hai chi tiết thực tế trong workflow trên! Thứ nhất, nhờ nhận tham số <code>-DrampSec=10 -DholdSec=20 -DminSuccessPct=100</code>, chính lớp <code>LabFlowBookingSimulation</code> đó được co gọn từ bài đo tải mặc định 2,5 phút (<code>30 s</code> ramp + <code>120 s</code> giữ tải, <code>&gt;= 99%</code> thành công) thành một <strong>bài smoke 30 giây trên mỗi PR với 0% KO</strong> (hoặc ở đội lớn hơn, bạn có thể tách hẳn một lớp <code>SmokeSimulation.java</code> riêng). Thứ hai, hãy xem dòng <code>if: always()</code> ở bước tải artifact lên! Khi có assertion vượt SLO, <code>./mvnw gatling:test</code> thoát mã khác 0 để chặn Pull Request, còn <code>if: always()</code> đảm bảo thư mục Báo cáo HTML <em>vẫn được lưu lại</em> để bạn mở <code>index.html</code> soi xem đúng endpoint nào đang hỏng. Và luôn nhớ: với các bài load test thật (không phải smoke test nhỏ), chạy JVM Gatling trên một <strong>máy phát tách biệt</strong> khỏi JVM Spring Boot để hai bên không tranh CPU, heap và socket (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Sang Chương 7, bạn sẽ kết hợp chính lượt bắn tải kiểu này với <strong>JDK Flight Recorder</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Bài 7.1</a>), chỉnh <strong>GC</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Bài 7.3</a>) và xử lý các điểm nghẽn <strong>JPA/Jackson</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Bài 7.5</a>) trong Spring Boot!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy Gatling chung một VPS 6 GB với app Spring Boot, hoặc bắn <code>atOnceUsers(300)</code> thẳng vào JVM Spring Boot vừa khởi động nguội.</strong> Thứ nhất, nhồi hai JVM nặng trên một máy nhỏ làm chúng giành CPU và RAM (nhớ lại vụ build song song trên VPS 6 GB của <code>cuongthai.com</code> từng bị OOM giết bằng mã <code>exit 137</code>). Thứ hai, Spring Boot + trình biên dịch JIT khởi động &quot;nguội&quot;: những giây đầu phải nạp lớp, dựng pool luồng Tomcat, mở kết nối HikariCP và biên dịch JIT C1/C2. Luôn có bước làm nóng tăng dần (như <code>rampUsersPerSec(5).to(50).during(30)</code>) trước khi đo SLO ở trạng thái ổn định!</p></div>

<div class="note-ct"><strong>Liên hệ trực tiếp với <code>cuongthai.com</code> và dự án LabFlow của bạn:</strong> Với bản thân <code>cuongthai.com</code> (Node.js/Express + Next.js), Grafana k6 vẫn là lựa chọn tự nhiên nhất vì cả kho mã đều là TypeScript/JavaScript. Nhưng khi làm bản <strong>Spring Boot của LabFlow</strong> — hay bước vào đội backend Java doanh nghiệp ở kỳ OJT FPT Software — <strong>Gatling bằng Java DSL</strong> giúp mọi lập trình viên review bài đo tải ngay trên cùng IDE, chạy một lệnh Maven và tự chốt ngưỡng SLO trong CI mà không phải đụng một dòng XML nào.</div>

<h3>6. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu… thì sao?&quot; rất hay gặp ở đội Java</h4>
<ul>
  <li><strong>Nếu ai đó quên truyền <code>-DbaseUrl</code> hoặc <code>-DtargetUsersPerSec</code> (hay gõ nhầm tên tham số) khi gọi <code>./mvnw gatling:test</code>?</strong> Vì <code>System.getProperty(...)</code> âm thầm rơi về giá trị mặc định (<code>http://127.0.0.1:8080</code> và <code>50</code> người dùng/giây &approx; 150 HTTP RPS), một lỗi chính tả trong CI sẽ khiến bài đo lỗi <code>Connection refused</code> trên runner hoặc bắn sai hẳn mức tải dự kiến! Hãy kiểm tra bắt buộc ngay trong constructor lớp <code>Simulation</code> (so khớp danh sách tên miền cho phép và in rõ tham số đang chạy ngay khi khởi động), đồng thời giữ quy ước đặt đuôi <code>*Simulation.java</code> (hoặc tách sang module <code>perf/</code> riêng) để mã tải tách bạch rõ ràng khỏi các lớp unit test JUnit.</li>
  <li><strong>Nếu API Spring Boot vừa khởi động lại xong mà kịch bản của bạn đánh úp ngay bằng <code>atOnceUsers(300)</code>?</strong> Hai giây đầu sẽ đập thẳng vào bytecode thông dịch chưa được JIT tối ưu, pool HikariCP trống và cache nguội, làm vọt <code>p99</code> và báo đỏ giả các assertion. Luôn có chặng ramp làm nóng (hoặc lượt warm-up riêng) trước khi đo hiệu năng ổn định (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-5-spring-sua">Bài 7.5</a>).</li>
  <li><strong>Nếu tệp CSV Feeder hết dòng ở phút thứ 10 của bài soak test dài 30 phút?</strong> Vì chiến lược mặc định là <code>.queue()</code>, Gatling sẽ dừng đột ngột ngay giữa bài với thông báo <code>Feeder is now empty</code>. Luôn gắn rõ <code>.circular()</code> hoặc <code>.random()</code> (hoặc viết một <code>Iterator&lt;Map&lt;String, Object&gt;&gt;</code> tự sinh dữ liệu giả không giới hạn) cho các bài soak và mô hình Mở.</li>
</ul>

<h4>Sự cố thật và bài học vận hành</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; đợt bán trước vé Ticketmaster Eras Tour (15/11/2022, định tính):</strong> Các đợt ra mắt công khai không bao giờ vận hành như vòng lặp Đóng lịch sự <code>injectClosed(constantConcurrentUsers(10))</code> — người dùng thật vẫn đổ tới liên tục theo mô hình Mở ngay cả khi server đã chậm lại. Demo 2 vừa chứng minh một hồ sơ Đóng có thể che mất cú nhảy đuôi <code>2,10 lần</code> chỉ trong một cơn khựng CSDL dài 400 ms.</li>
  <li><strong>Sự cố toàn cầu Cloudflare (18/11/2025):</strong> Một tệp cấu hình phình ngoài dự kiến đã vượt giới hạn cấp phát trước trong proxy lõi <code>FL2</code> gây hàng loạt lỗi 5xx. Bài học cho người làm hiệu năng giống hệt bẫy <code>gatling.conf</code> ở Demo 3: đừng bao giờ tin mù quáng vào các ngưỡng mặc định (<code>800 ms / 1.200 ms</code>) hay giới hạn chưa kiểm — hãy tự đặt ngưỡng khớp đúng SLO của hệ thống mình và kiểm chứng nó bật đỏ khi vượt giới hạn.</li>
  <li><strong>Bài học thật từ <code>cuongthai.com</code> (18/08/2026 &amp; 10/10/2026):</strong> Ngày 18/08/2026, một lượt &quot;build xanh&quot; đóng nhầm Dockerfile Alpine/musl khiến API chết 502 khoảng bảy phút — chứng minh cần smoke test ngay sau deploy. Ngày 10/10/2026, chạy test ở máy cá nhân dính khoá thật để lại 98 tệp rác trên bucket R2 production và bắn email thật — chứng minh vì sao lớp Simulation Gatling luôn phải đặt mặc định <code>baseUrl</code> là <code>http://127.0.0.1:8080</code>, không bao giờ ghi cứng tên miền production và chỉ dùng tài khoản test giả <code>@labflow.local</code>!</li>
</ul>

<h4>Góc kẻ xấu: lộ bí mật qua tệp CSV/Báo cáo HTML và biến máy phát tải thành công cụ DoS</h4>
<ul>
  <li><strong>Góc nhìn 1 — Rò rỉ mật khẩu, token và dữ liệu cá nhân (PII) qua <code>src/test/resources/</code>, log và artifact Báo cáo HTML:</strong> Vì Gatling nằm chung kho Git với mã nguồn ứng dụng, người mới rất hay dán thẳng mật khẩu staging/production, khoá API hay danh sách email khách thật vào <code>src/test/resources/users.csv</code> — hoặc nhét token vào chuỗi truy vấn URL (<code>/api/rooms?token=bi-mat</code>). Dù tên request trong Báo cáo HTML của Gatling là chuỗi truyền vào <code>http(&quot;...&quot;)</code> chứ không phải URL gốc, token đặt trên URL vẫn rò rỉ qua access log của server/proxy, log <code>DEBUG</code>/<code>TRACE</code> của Gatling, hoặc lọt thẳng vào Báo cáo HTML khi chính bạn ghép token vào tên request! <strong>Cách phòng thủ:</strong> truyền bí mật lúc chạy qua CI secrets (<code>-DapiToken=...</code>), luôn đặt token trong header <code>Authorization</code> (tuyệt đối không để trên URL), chỉ dùng tài khoản giả (<code>an.nguyen@labflow.local</code>), giới hạn quyền xem artifact CI và tuân thủ nguyên tắc bảo vệ bí mật ở <a href="/courses/web-security">khoá Web Security</a>.</li>
  <li><strong>Góc nhìn 2 — Vô tình biến máy phát tải Netty cực mạnh thành công cụ gây DoS:</strong> Nhờ vòng lặp sự kiện Netty gọn nhẹ, chỉ một tiến trình Gatling trên runner cloud có thể dễ dàng bắn hàng nghìn request/giây. Nếu gõ nhầm <code>-DbaseUrl=https://prod.example.com</code> hoặc bắn thử vào tên miền bên thứ ba chưa có văn bản đồng ý, bạn có thể đánh sập production hoặc bị WAF/nhà mạng khoá IP vì hành vi tấn công từ chối dịch vụ (bạn sẽ học kỹ cơ chế và phòng thủ DDoS ở <a href="/courses/ddos-protection">khoá DDoS Protection</a>). <strong>Cách phòng thủ:</strong> đặt mặc định <code>baseUrl</code> là <code>127.0.0.1</code>, thêm đoạn kiểm danh sách tên miền cho phép ngay đầu constructor của lớp <code>Simulation</code> để tự từ chối chạy nếu trỏ nhầm production, và tuân thủ nghiêm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Các đội kỹ sư Java/Spring Boot chuyên nghiệp quản lý bộ kịch bản Gatling như mã nguồn hạng nhất nằm trọn trong quy trình giao sản phẩm:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách module <code>perf/</code> hoặc quy ước <code>*Simulation.java</code></div><div class="lz-nsub">Giữ quy ước đặt tên <code>*Simulation.java</code> (hoặc tách các lớp mô phỏng, tệp CSV dữ liệu giả và <code>gatling.conf</code> đã siết ngưỡng sang module <code>perf/</code> riêng) để mã tải rõ ràng tách biệt với unit test JUnit mà mỗi PR vẫn kiểm biên dịch được mã Gatling.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt đích staging được duyệt + rào chặn tên miền</div><div class="lz-nsub">Truyền <code>-DbaseUrl</code> và <code>-DtargetUsersPerSec</code> (nhớ nhân <code>&approx; &times;3</code> HTTP RPS với hành trình 3 request) qua biến CI, báo trước cho đội vận hành khi chạy tải lớn, và tự huỷ chạy ngay nếu tên miền không nằm trong danh sách cho phép.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt smoke mỗi PR + chạy tải Mở đầy đủ hằng đêm</div><div class="lz-nsub">Chạy nhanh bài smoke 30 giây trên mỗi Pull Request (bằng <code>-DrampSec=10 -DholdSec=20 -DminSuccessPct=100</code> hoặc lớp <code>SmokeSimulation</code> riêng) và lên lịch chạy bài tải Mở/soak đầy đủ ban đêm từ một máy phát tải tách biệt hoàn toàn với staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Assertion tự chốt build + lưu trữ Báo cáo HTML</div><div class="lz-nsub">Để khối <code>assertions(...)</code> của Gatling tự đánh đỏ CI khi vượt SLO, đồng thời tải thư mục <code>target/gatling/</code> bằng <code>if: always()</code> để tech lead so sánh bảng trước/sau qua từng bản phát hành.</div></div></div>
</div>

<p>Ở các bài kế tiếp của Chương 5, bạn sẽ học khi nào nên bỏ qua các khung lớn để rút nhanh nhóm <strong>công cụ dòng lệnh gọn nhẹ</strong> như <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code> và <code>Locust</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>), ghép mọi thứ vào <strong>bảng quyết định chọn công cụ</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a>) và thực chiến trọn vẹn ở <strong>Lab 5</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Bài 5.5</a>).</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Cả Apache JMeter lẫn Gatling đều chạy trên JVM. Vì sao nhiều đội Spring Boot thích Gatling hơn JMeter?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, kịch bản Gatling viết bằng mã Java, Kotlin hoặc Scala thật sự (simulations as code), nên lưu Git gọn, có kiểm kiểu trên IDE và review Pull Request rất sạch — khác hẳn tệp XML <code>.jmx</code> dài dòng. Thứ hai, Gatling chạy trên vòng lặp sự kiện Netty không chặn thay vì mô hình cổ điển 1 luồng OS mỗi người dùng ảo, nên cùng một máy phát tải gánh được độ đồng thời cao hơn với rất ít luồng. Thứ ba, Gatling tích hợp thẳng vào Maven/Gradle (<code>mvn gatling:test</code>) và tự trả mã thoát khác 0 cho CI khi <code>assertions(...)</code> vượt SLO.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Lập trình viên Java ngày nay có bắt buộc phải học Scala mới dùng được Gatling không?&quot; (Trả lời: Không — Gatling hỗ trợ chính thức đầy đủ cả Java DSL và Kotlin DSL bên cạnh Scala, đều chạy trên chung một lõi Netty.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói nhầm &quot;Gatling không chạy trên JVM&quot; hoặc &quot;Gatling chỉ viết được bằng Scala&quot; (kiến thức cũ trước bản 3.7).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1–2 năm] &quot;Trong Gatling, <code>injectOpen(constantUsersPerSec(50)...)</code> khác gì <code>injectClosed(constantConcurrentUsers(50)...)</code>, và <code>constantUsersPerSec(50)</code> tạo ra bao nhiêu HTTP RPS?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>injectOpen</code> kiểm soát <em>tốc độ đến</em> của người dùng mới độc lập với tốc độ xử lý của server — phù hợp cho web/API công khai vì khách thật vẫn đổ vào dù server đang chậm, giúp lộ hàng đợi. <code>injectClosed</code> khoá cứng số <em>người dùng đang chạy đồng thời</em> — chỉ hợp hệ thống có giới hạn chỗ ngồi vật lý, còn dùng cho API công khai sẽ tự hãm tốc khi server khựng (Coordinated Omission). Ngoài ra, <code>constantUsersPerSec(50)</code> sinh 50 <em>hành trình người dùng mới</em> mỗi giây; nếu mỗi hành trình gọi 3 API thì tổng tải thực là khoảng 150 HTTP RPS.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao CSV Feeder của bạn bỗng báo lỗi <code>Feeder is now empty</code> giữa chừng bài đo Mở?&quot; (Trả lời: Vì chiến lược mặc định của CSV Feeder là <code>.queue()</code> chỉ dùng mỗi dòng một lần; bài chạy liên tục cần đổi sang <code>.circular()</code> hoặc <code>.random()</code>.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Mặc định đánh đồng <code>constantUsersPerSec(50)</code> luôn bằng đúng 50 HTTP RPS bất kể kịch bản có bao nhiêu bước gọi API.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2–3 năm] &quot;Báo cáo HTML của Gatling hiện 98% xanh lá ở biểu đồ đầu trang và <code>Global p50 = 16 ms</code>, nhưng người dùng kêu luồng đặt phòng hay lỗi còn CI báo đỏ. Bạn kiểm tra ở đâu?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước tiên tôi kiểm tra <code>gatling.conf</code>: ngưỡng dải màu mặc định của Gatling rất rộng (<code>lowerBound = 800 ms</code>, <code>higherBound = 1.200 ms</code>), nên một API xuống cấp lên 140–500 ms vẫn hiện xanh lá trừ khi ta siết ngưỡng. Thứ hai, tôi bỏ qua <code>Global p50</code> và soi thẳng bảng Statistics theo từng request (<code>% KO</code>, <code>95th</code>, <code>99th</code>, <code>Std Dev</code>) — một endpoint ghi lỗi như <code>POST /api/bookings</code> rất dễ bị loãng giữa các endpoint đọc nhanh. Thứ ba, tôi đọc đúng dòng assertion thất bại và đối chiếu biểu đồ <em>Active Users</em> cùng <em>Percentiles Over Time</em> xem hàng đợi bùng lên ở giây nào.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Vì sao không nên viết script bash tự phân tích tệp <code>simulation.log</code> của Gatling để chốt CI?&quot; (Trả lời: Gatling quy định định dạng <code>simulation.log</code> là chi tiết nội bộ có thể thay đổi giữa các phiên bản, và bản thân <code>assertions(...)</code> đã tự trả mã thoát khác 0 cực sạch rồi.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ chụp ảnh biểu đồ tổng Global xanh lá gửi sếp mà không soi phân vị từng endpoint hay chỉnh <code>lowerBound</code>/<code>higherBound</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] &quot;Bạn phụ trách đưa Gatling vào nền tảng microservices Spring Boot trên CI/staging. Bạn thiết kế bộ test thế nào để bắt thoái lui hiệu năng tin cậy mà không gây đỏ giả trên PR hay ảnh hưởng production?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tôi tách hai tầng: (1) một bài smoke ngắn, tải nhẹ chạy trên mỗi PR (<code>mvn gatling:test</code>) vào môi trường staging cô lập với kiểm tra chức năng chặt (0% KO) và ngưỡng độ trễ đủ thoáng cho runner dùng chung, luôn tải Báo cáo HTML bằng <code>if: always()</code>; (2) bộ load/spike/soak mô hình Mở đầy đủ chạy định kỳ hằng đêm trên máy phát tải riêng biệt (không chung CPU/RAM với server đích), có chặng ramp làm nóng để Spring Boot JIT ổn định trước khi chấm SLO, kết hợp thu thập JFR/Prometheus phía server. Đồng thời gắn lớp kiểm an toàn từ chối chạy nếu <code>baseUrl</code> trỏ vào production và truyền mọi bí mật qua CI secrets.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Khi chạy <code>constantUsersPerSec</code> đều đặn mà đường <em>Active Users</em> trên báo cáo cứ dốc lên mãi, điều đó nói lên gì trước cả khi thấy lỗi HTTP 500?&quot; (Trả lời: Theo định luật Little <code>L = &lambda; &times; W</code>, khi nhịp đến <code>&lambda;</code> không đổi mà số người đang hoạt động <code>L</code> tăng liên tục, nghĩa là thời gian phản hồi <code>W</code> đang phình ra — request đi vào nhanh hơn tốc độ server xả được.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đặt ngưỡng quá gắt (ví dụ <code>p99 &lt; 20 ms</code>) ngay trên GitHub-hosted runner chia sẻ CPU và quên bước làm nóng JIT của JVM.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tự đo Blocking vs. Async NIO trên chính OpenJDK 21 máy bạn (Demo 1):</strong> Chạy <code>node chay/perf-5-2-gatling/01-jvm-blocking-vs-nonblocking.mjs</code>. Ghi lại <code>PeakThreads</code> và <code>ThreadDelta</code> của hai chế độ (nhớ rằng lần chạy ngắn này dùng để so số luồng, không dùng để kết luận <code>p99</code>/<code>RPS</code>). Tạm tăng hằng <code>VIRTUAL_USERS</code> từ <code>180</code> lên <code>300</code> trong <code>01-jvm-blocking-vs-nonblocking.mjs</code>, chạy lại và nhìn số luồng Blocking vọt qua 300 trong khi Async NIO vẫn loanh quanh ~24 (nhớ trả <code>VIRTUAL_USERS = 180</code> sau khi thử).</li>
  <li><strong>Quan sát CSV Feeder và độ lệch Đóng vs. Mở khi CSDL khựng (Demo 2):</strong> Mở xem tệp <code>chay/perf-5-2-gatling/labflow-users.csv</code> rồi chạy <code>node chay/perf-5-2-gatling/02-open-vs-closed-injection.mjs</code>. So sánh <code>PeakInFlight</code> và <code>p99</code> giữa <code>injectClosed</code> và <code>injectOpen</code>. Tạm tăng hằng <code>HICCUP_DELAY_MS</code> từ <code>110</code> lên <code>180</code>, chạy lại và xem đuôi hàng đợi của <code>injectOpen</code> phình nhanh hơn <code>injectClosed</code> tới mức nào (nhớ trả lại <code>110</code>).</li>
  <li><strong>Siết ngưỡng màu Báo cáo HTML và thử thay đổi Assertion (Demo 3):</strong> Chạy <code>node chay/perf-5-2-gatling/03-gatling-report-and-assertions.mjs</code> và đọc 10 dòng đầu tệp <code>chay/perf-5-2-gatling/labflow-simulation.log</code> vừa sinh ra. Sau đó tạm siết <code>STRICT_LOWER_BOUND_MS</code> từ <code>50</code> xuống <code>30</code> và nới <code>ASSERT_BOOKINGS_P95_MS</code> từ <code>80</code> lên <code>150</code>, chạy lại để thấy phân bổ Xanh/Vàng/Cam dịch chuyển và dòng p95 đổi từ <code>FAIL</code> sang <code>OK</code> (<code>p95</code> lần đo này là <code>133 ms</code>), nhưng phán quyết chung vẫn là <code>FAIL</code> vì tỉ lệ thành công &mdash; vì sao? (Nhớ khôi phục hằng số gốc sau khi thử.)</li>
  <li><strong>Cập nhật <code>perf-log.md</code> cho dự án LabFlow:</strong> Mở <code>perf-log.md</code> (tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) và thêm mục <strong>Bài 5.2 — Checklist Gatling cho LabFlow Spring Boot</strong> gồm 3 ý: (a) tỉ lệ giảm số luồng JVM bạn đo được ở Demo 1, (b) lý do ngày mở cổng LabFlow phải dùng <code>injectOpen</code> kèm <code>.circular()</code> feeder, và (c) ngưỡng <code>gatling.conf</code> cùng khối <code>assertions(...)</code> bạn chọn cho đường ống Maven CI.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình trong <code>chay/perf-5-2-gatling/</code> chạy xanh sạch trên máy bạn, bạn đã tự kiểm chứng chênh lệch số luồng trên JDK 21 cùng sự dịch chuyển dải màu Xanh/Vàng/Cam ở Demo 3, và đã lưu đủ checklist 3 điểm vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Simulation (Lớp mô phỏng tải)</span><span class="v">Lớp mã Gatling viết bằng Java, Kotlin hoặc Scala kết nối giao thức HTTP, bộ cấp dữ liệu, kịch bản hành trình, hồ sơ tiêm tải và các assertion SLO.</span></div>
<div class="kv"><span class="k">Netty Event Loop (Vòng lặp sự kiện Netty)</span><span class="v">Bộ máy mạng bất đồng bộ không chặn nằm dưới lõi Gatling, ghép kênh hàng nghìn người dùng ảo lên chỉ một nhóm rất nhỏ luồng JVM.</span></div>
<div class="kv"><span class="k">Feeder (Bộ cấp dữ liệu kiểm thử)</span><span class="v">Nguồn dữ liệu (CSV, JSON hoặc iterator Java) bơm thông tin riêng cho từng người dùng ảo vào <code>Session</code> theo chiến lược như <code>.circular()</code>, <code>.random()</code> hoặc <code>.queue()</code>.</span></div>
<div class="kv"><span class="k">Session &amp; Gatling EL (<code>#{bien}</code> — Phiên &amp; biểu thức Gatling)</span><span class="v">Bản đồ trạng thái riêng của từng người dùng ảo nhận dữ liệu từ Feeder và <code>check(...).saveAs(&quot;bien&quot;)</code>, được chèn vào URL/header/body bằng cú pháp <code>#{bien}</code>.</span></div>
<div class="kv"><span class="k"><code>injectOpen</code> vs. <code>injectClosed</code> (Hồ sơ tiêm tải Mở vs. Đóng)</span><span class="v">Hai phương thức tách bạch của Gatling cho mô hình tốc độ đến Mở (<code>constantUsersPerSec</code>, <code>rampUsersPerSec</code>) và mô hình đồng thời cố định Đóng (<code>constantConcurrentUsers</code>).</span></div>
<div class="kv"><span class="k">Charting Indicators (<code>lowerBound</code> / <code>higherBound</code> — Ngưỡng dải màu báo cáo)</span><span class="v">Hai mốc thời gian phản hồi trong <code>gatling.conf</code> (mặc định <code>800 ms / 1.200 ms</code>) quyết định màu Xanh/Vàng/Cam trên biểu đồ Báo cáo HTML Gatling.</span></div>
<div class="kv"><span class="k">Assertions (Khẳng định chốt ngưỡng CI)</span><span class="v">Các điều kiện SLO khai báo trong <code>setUp(...).assertions(...)</code> (<code>global()</code>, <code>forAll()</code>, <code>details()</code>) khiến Gatling và <code>mvn gatling:test</code> tự động thoát mã khác 0 khi không đạt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Mô phỏng tải bằng mã ngay trên JVM:</strong> Gatling thay thế tệp XML bằng mã Java, Kotlin hoặc Scala có kiểu tĩnh, biên dịch được, review Pull Request cực sạch và dùng chung JDK 21 với dự án Spring Boot.</li>
  <li><strong>Netty không chặn vượt trội mô hình 1-luồng/VU về số luồng:</strong> Demo 1 chứng minh trên OpenJDK 21 thật rằng chạy cùng 180 người dùng ảo đồng thời bằng NIO không chặn cắt giảm <strong>8,0 lần</strong> số luồng JVM đỉnh (<code>24</code> so với <code>191</code> luồng) trên cùng máy chủ (lưu ý một lần chạy ngắn 0,14&ndash;0,15 s giữa hai HTTP client khác nhau chỉ đủ kết luận về số luồng, không đủ để kết luận về độ trễ hay thông lượng).</li>
  <li><strong>Dùng <code>injectOpen</code> cho API công khai và chọn đúng chiến lược Feeder:</strong> Demo 2 chứng minh <code>injectClosed</code> che mất hàng đợi lúc CSDL khựng (<code>PeakInFlight = 10</code>, <code>p99 = 119,4 ms</code>) trong khi <code>injectOpen</code> phơi bày đuôi trễ cao gấp <strong>2,10 lần</strong> (<code>PeakInFlight = 28</code>, <code>p99 = 250,3 ms</code>); luôn gắn <code>.circular()</code> hoặc <code>.random()</code> để CSV không cạn giữa chừng.</li>
  <li><strong>Không tin mù quáng dải màu 800/1.200 ms mặc định:</strong> Demo 3 cho thấy <code>gatling.conf</code> mặc định tô tới <code>98,6%</code> xanh lá dù <code>POST /api/bookings</code> lỗi <code>5,00%</code> và <code>p95 = 133 ms</code>; hãy siết <code>lowerBound</code>/<code>higherBound</code> và luôn đọc phân vị từng endpoint.</li>
  <li><strong>Assertion tích hợp giải quyết triệt để bẫy mã thoát CI:</strong> Khối <code>assertions(...)</code> giúp <code>./mvnw gatling:test</code> tự động báo đỏ CI khi vượt SLO — kết hợp <code>if: always()</code> để luôn lưu lại Báo cáo HTML phục vụ điều tra.</li>
  <li><strong>Giữ an toàn và tách máy phát khỏi máy đích:</strong> Đặt mặc định <code>baseUrl</code> là <code>127.0.0.1</code>, dùng tài khoản giả sạch bí mật/PII, luôn có chặng ramp làm nóng JVM JIT của Spring Boot, và chạy bài tải nặng từ runner tách biệt.</li>
</ul>

<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">Tra cứu cú pháp DSL Java, Kotlin, Scala, hồ sơ injectOpen/injectClosed, CSV Feeder, assertions, gatling.conf và plugin Maven/Gradle.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache JMeter</span><span class="lc-sub">Đối chiếu trực tiếp kiến trúc Netty viết bằng mã của Gatling với mô hình Thread Group .jmx của JMeter ở Bài 5.1.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">So sánh cách ánh xạ giữa arrival-rate/VU executor và threshold của k6 sang injectOpen/injectClosed và assertions của Gatling.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Tài liệu chính thức của công cụ ab dùng ở Demo 1 để đo mốc tải thấp cho máy chủ LabFlow cục bộ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Vì sao Báo cáo HTML phía Gatling luôn phải đọc song song với Bốn tín hiệu vàng phía máy chủ (Độ trễ, Lưu lượng, Lỗi, Bão hoà).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu node:http, node:child_process và node:perf_hooks dùng để chạy máy chủ LabFlow mẫu trong cả ba demo.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Quick tools: wrk, autocannon, hey, vegeta, Locust|||5.3 — Công cụ nhanh: wrk, autocannon, hey, vegeta, Locust",
      slug: "perf-5-3-cong-cu-nho",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt 3 tầng công cụ nhanh (wrk/autocannon/hey/ab mô hình Đóng, vegeta tốc độ cố định mô hình Mở qua ống dẫn Unix, và Locust viết kịch bản bằng Python), tự đo lặp 3 lượt ≥10 s với Keep-Alive và tối ưu trước/sau (5,06×), thấy vegeta vạch trần p95 cao gấp 15,0× khi server khựng 320 ms, và chứng minh bằng Python 3 vì sao vi đo một endpoint không thay được kiểm thử kịch bản nhiều bước.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · JMeter, Gatling and other tools</span>
<h2>Quick tools (wrk, autocannon, hey, vegeta) and Locust: measuring one endpoint in seconds — and knowing when to stop</h2>
<p class="lead">You do not always need a full k6 project, a JMeter Test Plan, or a Maven Gatling suite just to answer one narrow question: <em>"Did my refactor actually speed up <code>GET /api/rooms</code>?"</em> That is where <strong>quick load-testing CLI tools</strong> — <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, and <code>vegeta</code> — shine: one terminal command gives you real throughput and percentile numbers in seconds. Right beside them sits <strong>Locust</strong>, a clean Python-based tool that bridges lightweight developer ergonomics with full multi-step user journeys. By the end of this lesson, you will prove on your own machine across 3 repeated runs (&ge;10 s each) how turning on HTTP Keep-Alive cuts new TCP sockets from <strong>85,000 to 20</strong> and speeds up a pre-serialized LabFlow endpoint by <strong>5.06&times;</strong> (Demo 1), watch a constant-rate open-model attack (<code>vegeta</code> style) expose a <strong>15.0&times; higher <code>p95</code></strong> that closed quick tools completely miss during a <code>320 ms</code> server pause (Demo 2), and run a real <strong>Python 3</strong> Locust-style stateful journey (&ge;10 s) against a 3-run (&ge;10 s each) baseline that exposes roughly a <strong>~14&times; <code>p95</code> spike</strong> (<strong>11.8&times; higher mean latency</strong>) under simulated app-mutex read/write contention plus <strong>49.7% expected <code>409 Conflict</code></strong> business rejections (counted separately from <code>0</code> <code>5xx</code>/timeout errors) that a single-endpoint micro-benchmark completely misses (Demo 3).</p>

<h3>1. Map of the five tools: who does what in 10 seconds?</h3>
<p>Return to our <strong>lunchtime pho shop</strong>. Running a full <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">k6</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">JMeter</a>, or <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Gatling</a> suite is a full dress rehearsal: customers walk in, check the menu, wait in line, order pho plus drinks, wait for their bowls, and pay at the counter. Sometimes, though, the head chef just bought a bigger ladle and only wants to know one thing: <em>"How many bowls of broth can Station 2 ladle in 10 seconds?"</em> You do not hire 100 actors for that — you grab a handheld stopwatch!</p>

<p>In backend engineering, these five tools fall into <strong>three distinct tiers</strong> — and confusing one tier for another is the #1 source of misleading benchmarks:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 · Closed CLI micro-benchmarkers (<code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>)</span><span class="lz-v">Hold <code>c</code> open connections and loop as fast as the server replies. Built to measure a single endpoint or compare before/after code changes in 5–15 seconds. Vulnerable to coordinated omission when the server pauses.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Open constant-rate CLI attacker (<code>vegeta</code>)</span><span class="lz-v">Fires requests at a fixed arrival rate (e.g., <code>140/s</code>) strictly on wall-clock time regardless of slow responses, and composes cleanly through Unix pipes (<code>attack | report | plot</code>). Exposes real queue buildup on single or listed endpoints. (<code>wrk2</code> sits halfway: fixed rate, but still a fixed number of connections.)</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Python scenario framework (<code>Locust</code>)</span><span class="lz-v">Not just a one-liner: you write Python classes (<code>HttpUser</code> / <code>FastHttpUser</code>) with login sessions, weighted <code>@task</code> methods, think time, a live Web UI, headless CI export, and distributed workers — ideal for Python/FastAPI/AI teams.</span></div>
</div>

<table>
<thead>
<tr><th>Tool</th><th>Language &amp; Engine</th><th>Default Workload Model</th><th>Scripting / Customization</th><th>Best Used For</th><th>Main Limitation</th></tr>
</thead>
<tbody>
<tr><td><strong><code>ab</code> (ApacheBench)</strong></td><td>C · Single-threaded</td><td>Closed (<code>-c</code> loops)</td><td>None (1 URL, basic headers/POST file)</td><td>Already installed on macOS/Linux; instant smoke check</td><td>No HTTP/2; <strong>Keep-Alive OFF by default</strong> (must pass <code>-k</code>); 1 thread caps high RPS</td></tr>
<tr><td><strong><code>wrk</code></strong></td><td>C + epoll/kqueue + LuaJIT</td><td>Closed (<code>-t</code> threads, <code>-c</code> conns)</td><td>Embedded Lua scripts (<code>-s</code>)</td><td>Extreme single-machine RPS on static/proxy/API micro-benchmarks</td><td>No built-in constant-rate (need <code>wrk2</code>); Lua unfamiliar to most Node/Java devs</td></tr>
<tr><td><strong><code>autocannon</code></strong></td><td>Node.js (npm / <code>npx</code>)</td><td>Closed (<code>-c</code> conns; optional <code>-R</code> rate)</td><td>Programmatic Node.js API &amp; hooks</td><td>Node.js/Express/NestJS devs running 10-second local A/B checks</td><td>JS runtime uses more CPU than C/Go; <code>-p</code> pipelining can inflate fake RPS</td></tr>
<tr><td><strong><code>hey</code></strong></td><td>Go · Single binary</td><td>Closed (<code>-c</code> workers; optional <code>-q</code> per worker)</td><td>Minimal CLI flags only</td><td>Clean modern drop-in replacement for <code>ab</code> with instant ASCII histogram</td><td>No multi-step state; <code>-q</code> is <em>per worker</em> (easy to miscalculate!)</td></tr>
<tr><td><strong><code>vegeta</code></strong></td><td>Go · Single binary</td><td><strong>Open constant-rate</strong> (<code>-rate=X/1s</code>)</td><td>Multi-target files + Unix pipes / Go lib</td><td>Exposing tail latency &amp; queue spikes at exact target RPS; CI/pipe automation</td><td>Stateless target list (no login &rarr; extract token &rarr; POST chain)</td></tr>
<tr><td><strong><code>Locust</code></strong></td><td>Python + <code>gevent</code></td><td>Closed VU loop (<code>LoadTestShape</code> only shapes user count/spawn rate &mdash; still Closed)</td><td>Full Python classes (<code>@task</code>, sessions)</td><td>Multi-step stateful journeys for Python/FastAPI/AI teams + live Web UI</td><td>Default <code>HttpUser</code> (<code>requests</code>) is heavier on CPU than Go/Netty; use <code>FastHttpUser</code> for high RPS</td></tr>
</tbody>
</table>

<h3>2. wrk, autocannon, hey (and ab): measuring one endpoint in seconds (Demo 1)</h3>
<p>Every backend developer eventually builds muscle memory for one quick CLI tool. Suppose you just optimized a slow serializer on LabFlow&#39;s <code>GET /api/rooms</code> route, or added a Redis cache, or tweaked an nginx buffer. You want a fast, repeatable before-and-after reading right inside your terminal without wiring a full test repository.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Measuring your API</a>: you already used <code>npx autocannon -c 10 -d 10</code> to measure one endpoint, verify results against Little&#39;s Law, and catch how rate-limit <code>429</code> responses can disguise themselves as huge throughput. Here we go deeper into the full quick-tool family (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>), TCP Keep-Alive mechanics, pipelining traps, and where single-endpoint tools break down.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking for Developers 4.5 — Keep-alive, connection pools and timeouts</a>: reusing an established TCP connection avoids paying a fresh 3-way TCP handshake (and ephemeral port exhaustion in <code>TIME_WAIT</code>) on every single HTTP request.</p></div>

<p><strong>Installing the tools for Sections 2&ndash;4 on your own machine:</strong> <code>ab</code> comes preinstalled on macOS (on Ubuntu/Debian, install it with <code>sudo apt install apache2-utils</code>). For the other five tools, run these commands once on macOS (or inside a Python virtual environment for Locust) before trying the illustrative commands below:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Install wrk, hey, and vegeta on macOS via Homebrew</span>
brew install wrk hey vegeta

<span class="tok-comment"># 2) Run autocannon on demand via npx (requires Node.js; no global install needed)</span>
npx autocannon --version

<span class="tok-comment"># 3) Install Locust inside an isolated Python virtual environment (venv)</span>
python3 -m venv .venv
source .venv/bin/activate
pip install locust</code></pre>

<p>Let us compare the exact command-line grammar of the three most popular quick tools — <code>wrk</code>, <code>autocannon</code>, and <code>hey</code> — side by side (<em>illustration — not executed on this authoring machine because <code>wrk</code>, <code>autocannon</code>, and <code>hey</code> are not preinstalled here; the exact Keep-Alive, before/after, and 404-trap behavior runs live with real <code>ab</code> in Demo 1 right below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) wrk: 4 I/O threads, 40 concurrent connections, 15 seconds, MUST pass --latency for percentiles</span>
wrk -t4 -c40 -d15s --latency http://127.0.0.1:19727/api/rooms/after

<span class="tok-comment"># 2) autocannon: zero-install via npx for Node.js devs, 20 connections, 10 seconds</span>
<span class="tok-comment">#    Keep -p 1 (default) for realistic HTTP/1.1; pass -w 2 for multi-core workers if needed</span>
npx autocannon -c 20 -d 10 http://127.0.0.1:19727/api/rooms/after

<span class="tok-comment"># 3) hey: modern Go replacement for ab — fixed duration (-z 10s) OR fixed count (-n 600),</span>
<span class="tok-comment">#    prints HTTP status distribution + ASCII latency histogram automatically</span>
hey -z 10s -c 20 http://127.0.0.1:19727/api/rooms/after</code></pre>

<p>Each of those three has one superpower worth remembering:</p>
<ul>
  <li><strong><code>wrk</code> (C + LuaJIT):</strong> Tiny footprint, blisteringly fast (capable of saturating loopback or 10 Gbps links from one machine), and supports lightweight dynamic requests via a Lua script (<code>wrk -s post.lua ...</code>) for rotating query parameters or POST bodies. Always pass <code>--latency</code> — without it, <code>wrk</code> only prints average, standard deviation, and max!</li>
  <li><strong><code>autocannon</code> (Node.js):</strong> Built by Matteo Collina (Fastify/Node.js core ecosystem), inspired by <code>wrk</code>. Because it runs via <code>npx autocannon</code> and also exposes a clean JavaScript library API, Node.js developers can embed a 10-second micro-benchmark directly inside a <code>.mjs</code> script. Note one important detail: <code>autocannon</code> does <strong>not</strong> report <code>p95</code> in its percentile set — neither in its detailed table nor in its result object (its percentiles include <code>50%</code>, <code>90%</code>, <code>97.5%</code>, and <code>99%</code>) — so use <strong><code>p97.5</code>/<code>p99</code></strong> instead.</li>
  <li><strong><code>hey</code> (Go):</strong> Written by Jaana Dogan (<code>rakyll</code>) specifically to replace aging ApacheBench (<code>ab</code>). Ships as a single cross-platform binary, keeps HTTP Keep-Alive <strong>ON by default</strong>, supports HTTP/2 (<code>-h2</code>), and prints a clean latency histogram plus a status-code table every single run so you never miss silent <code>404</code> or <code>500</code> floods.</li>
</ul>

<p>When you need <code>wrk</code> to send a JSON <code>POST</code> or rotate room IDs without installing another tool, you attach a tiny Lua file (<em>illustration — not executed here</em>):</p>

<pre><code class="language-text">-- scripts/rooms-query.lua (wrk -t2 -c20 -d10s --latency -s scripts/rooms-query.lua http://127.0.0.1:19727)
local counter = 0
request = function()
  counter = counter + 1
  local building = ({ &quot;Alpha&quot;, &quot;Beta&quot;, &quot;Gamma&quot;, &quot;Delta&quot; })[(counter % 4) + 1]
  return wrk.format(&quot;GET&quot;, &quot;/api/rooms/after?building=&quot; .. building, { [&quot;Accept&quot;] = &quot;application/json&quot; })
end</code></pre>

<h4>Demo 1: Real multi-run micro-benchmark on LabFlow — Keep-Alive, Before/After optimization, and the 404 speed illusion</h4>
<p>Remember our golden rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>: <strong>never guess that an optimization helped — measure before and after across steady runs.</strong> A tiny 600-request burst finishes in a fraction of a second and is far too noisy to trust for speedup factors or <code>p99</code>. In <code>chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code>, we start a real Node.js LabFlow server on <code>127.0.0.1:19727</code> serving a <code>30,530</code>-byte JSON list of the <code>300</code> available rooms (filtered from <code>450</code> lab rooms), with three routes, warm up V8 JIT thoroughly (<code>2,000</code> + <code>10,000</code> requests), and then run real <strong>ApacheBench (<code>ab 2.3</code>)</strong> at concurrency <code>c=20</code> across four modes — choosing <code>-n</code> per mode so <strong>every run lasts &ge;10 seconds</strong>, repeated for <strong>3 interleaved rounds</strong> and reporting the median:</p>
<ol>
  <li><strong>BEFORE without <code>-k</code>:</strong> Every request filters all 450 rooms down to the 300 available ones, then sorts, maps, and calls <code>JSON.stringify()</code> on those 300 — AND <code>ab</code> opens a brand-new TCP connection per request because <code>-k</code> is off.</li>
  <li><strong>BEFORE with <code>-k</code> (Keep-Alive ON):</strong> Same unoptimized route, but connections stay open and are reused — matching the default of <code>wrk</code>, <code>autocannon</code>, and <code>hey</code>.</li>
  <li><strong>AFTER with <code>-k</code> (Pre-serialized <code>Buffer</code>):</strong> Exactly the same 300-room JSON payload, pre-sorted and pre-encoded into a UTF-8 <code>Buffer</code> once on data change instead of re-serializing on every <code>GET</code>.</li>
  <li><strong>TRAP with <code>-k</code> (<code>/api/rooms/typo</code>):</strong> A mistyped or unmounted route that instantly returns <code>404 Not Found</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs (core handler excerpt)</span>
<span class="tok-comment">// BEFORE: every GET filters 450 rooms, then sorts, maps, and JSON.stringify()s the 300 available ones</span>
if (req.url === &#39;/api/rooms/before&#39;) {
  const list = [...RAW_ROOMS]
    .filter((r) =&gt; r.available)
    .sort((a, b) =&gt; b.seats - a.seats || a.code.localeCompare(b.code))
    .map((r) =&gt; ({ id: r.id, code: r.code, building: r.building, seats: r.seats, tags: r.equipment.join(&#39;,&#39;) }));
  const body = JSON.stringify({ ok: true, count: list.length, rooms: list });
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
  res.end(body);
  return;
}

<span class="tok-comment">// AFTER: serves a pre-serialized Buffer refreshed only when room metadata changes</span>
if (req.url === &#39;/api/rooms/after&#39;) {
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: PRECOMPUTED_BUFFER.length });
  res.end(PRECOMPUTED_BUFFER);
  return;
}</code></pre>

<p>Run Demo 1 on your machine (Node 22+ and <code>ab</code> on macOS/Linux; takes roughly 2.5–3.5 minutes at default <code>ROOM_COUNT = 450</code> across 3 rounds &times; 4 modes):</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, target <code>127.0.0.1:19727</code>, median of 3 rounds &ge;10 s each; other jobs were running on the machine, so rounds of the same mode differ by up to about 35% — that is exactly why we take a median, and your numbers will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19727
Workload: concurrency c=20, payload=30530 bytes (300 available rooms filtered from 450), 3 runs per mode (&gt;=10s each)

=== SINGLE-ENDPOINT MICRO-BENCHMARK (ab, 3 runs x &gt;=10s each, median shown) ===
Run Mode                             |   Reqs | Time(s) |    RPS   | Mean(ms) | p50  | p95  | p99  | Non-2xx | NewTCP
-------------------------------------+--------+---------+----------+----------+------+------+------+---------+-------
1. BEFORE without -k (no Keep-Alive) |  85000 |   13.29 |   6396.7 |     3.13 |   3ms |   4ms |   5ms |       0 |  85000
2. BEFORE with -k (Keep-Alive ON)    | 110000 |   13.98 |   7869.6 |     2.54 |   2ms |   4ms |   5ms |       0 |     20
3. AFTER  with -k (Pre-serialized)   | 650000 |   16.31 |  39848.6 |     0.50 |   0ms |   1ms |   2ms |       0 |     20
4. TRAP   with -k (/typo -&gt; 404)     | 720000 |   15.88 |  45343.3 |     0.44 |   0ms |   1ms |   2ms |  720000 |     20

Per-run RPS (duration) across 3 rounds:
  1. BEFORE without -k : 6396.7 (13.29s) | 5329.3 (15.95s) | 6943.1 (12.24s)
  2. BEFORE with -k (K : 7869.6 (13.98s) | 7750.6 (14.19s) | 8146.4 (13.50s)
  3. AFTER  with -k (P : 39825.7 (16.32s) | 39848.6 (16.31s) | 43181.8 (15.05s)
  4. TRAP   with -k (/ : 45343.3 (15.88s) | 51542.1 (13.97s) | 38103.4 (18.90s)

=&gt; Key takeaways from this micro-benchmark (median of 3 runs, &gt;=10s each):
   - Turning on HTTP Keep-Alive (-k) cut new TCP sockets from 85000 to 20, saved ~0.59ms mean per request, and boosted RPS by 1.23x.
   - Pre-serializing the room snapshot boosted /api/rooms throughput by 5.06x (7869.6 -&gt; 39848.6 RPS) and dropped p99 from 5ms to 2ms (single-threaded ab may already be near its client ceiling on AFTER).
   - /api/rooms/typo looked fastest at 45343.3 RPS, but Non-2xx = 720000/720000 (100% 404 errors!).</div>

<p>Read every column of that table like a performance engineer:</p>
<ul>
  <li><strong>Row 1 vs. Row 2 (<code>NewTCP: 85,000 &rarr; 20</code>):</strong> The server code did not change by a single character, yet turning on <code>-k</code> cut new TCP sockets from <strong>85,000 down to 20</strong> and lifted median RPS by <strong>1.23&times;</strong> (<code>6,396.7 &rarr; 7,869.6 RPS</code>). Omitting Keep-Alive adds extra connection-setup overhead on every request — here about <code>0.59 ms</code> per request on loopback (mean <code>3.13 ms</code> vs. <code>2.54 ms</code>, while <code>p99</code> is <code>5 ms</code> in both), and far more over a real network with TLS handshakes!</li>
  <li><strong>Row 2 vs. Row 3 (<code>7,869.6 &rarr; 39,848.6 RPS</code>):</strong> This is the <em>exact</em> job quick tools were born for. Across 3 runs (&ge;10 s each), eliminating per-request sorting and <code>JSON.stringify()</code> boosted median throughput by <strong>5.06&times;</strong> and pushed <code>p99</code> down from <code>5 ms</code> to <code>2 ms</code>. Also note a realistic caveat: because <code>ab</code> is single-threaded, <code>AFTER</code> at <code>39,848.6 RPS</code> may already be approaching <code>ab</code>&#39;s own client ceiling, so the true server-side gain could be even larger with multi-threaded <code>wrk</code>.</li>
  <li><strong>Row 4 (<code>45,343.3 RPS</code> with <code>Non-2xx: 720,000</code>):</strong> An unmounted or mistyped route (<code>/api/rooms/typo</code>) returns a tiny <code>404</code> JSON error in <code>0.44 ms</code>, beating even your optimized endpoint! If you only glance at RPS and ignore status codes, you celebrate a broken endpoint.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fake speed from <code>autocannon -p 10</code> (HTTP/1.1 pipelining), missing <code>-k</code> in <code>ab</code>, or missing <code>--latency</code> in <code>wrk</code>.</strong> Many online benchmark blog posts compare frameworks using <code>autocannon -c 100 -p 10</code>, which pipelines 10 HTTP/1.1 requests back-to-back on every socket without waiting for responses. Real web browsers disabled HTTP/1.1 pipelining years ago (and modern traffic uses HTTP/2 multiplexing or standard non-pipelined HTTP/1.1), so <code>-p 10</code> artificially multiplies RPS by several times and makes your Node.js API look far faster than reality. Keep <code>-p 1</code> (default) in <code>autocannon</code>, always pass <code>-k</code> in <code>ab</code>, always pass <code>--latency</code> in <code>wrk</code>, and always check the <code>Non-2xx</code> / status-code distribution before trusting any number.</p></div>

<h3>3. vegeta: fixed-rate Open attacks and the Unix pipe philosophy (Demo 2)</h3>
<p>Every tool in Section 2 — <code>ab</code>, <code>wrk</code>, <code>autocannon</code>, and <code>hey</code> in default mode — shares one dangerous blind spot that you met in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5 (Coordinated Omission)</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2 (Open vs. Closed Models)</a>: they run a <strong>Closed loop</strong>. Each of the <code>c</code> connections sends a request, <em>waits politely for the server to finish</em>, and only then sends the next request.</p>

<p>Now imagine our lunchtime pho shop suffers a sudden <strong>320 ms kitchen freeze</strong> (a PostgreSQL checkpoint, a V8 Garbage Collection pause, or a brief downstream network stall). With a closed quick tool (<code>c=12</code>), all 12 diners freeze silently and <strong>zero new customers enter the doorway</strong> while the kitchen is stuck! The moment the kitchen unfreezes, the tool prints thousands of fast samples around those 12 slow ones, burying the incident below <code>p95</code> and sometimes even below <code>p99</code>.</p>

<p><strong><code>vegeta</code></strong> (written in Go by Tom&aacute;s Senart) fixes that blind spot at its architectural core. Instead of asking <em>"how many connections should loop?"</em>, <code>vegeta</code> asks <strong><em>"at what exact constant arrival rate should requests hit the server?"</em></strong> — an <strong>Open workload model</strong>! Like a conveyor belt dropping one order slip into the kitchen every <code>7.14 ms</code> (<code>140 req/s</code>), <code>vegeta</code> keeps firing on schedule even while earlier requests are stuck in flight. Even better, <code>vegeta</code> embraces the <strong>Unix pipe philosophy</strong>: attack once, save the raw binary result stream, and pipe it into as many reports, histograms, JSON exports, or HTML plots as you want.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Targets</span><span class="lz-t">Text stream of requests</span><span class="lz-d">One URL via <code>echo</code> or a multi-endpoint <code>targets.txt</code> file (method, URL, headers, body).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Attack</span><span class="lz-t"><code>vegeta attack -rate=140/1s</code></span><span class="lz-d">Fires strictly on schedule (Open model) and writes raw per-request timings to stdout or <code>results.bin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Report</span><span class="lz-t"><code>vegeta report</code></span><span class="lz-d">Computes <code>p50/p90/p95/p99</code>, status codes, success ratio, or custom bucket histograms (<code>-type=hist[...]</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Plot / Export</span><span class="lz-t"><code>vegeta plot</code> / <code>encode</code></span><span class="lz-d">Generates a standalone interactive HTML latency chart (<code>plot.html</code>) or JSON/CSV for CI diffing.</span></div>
</div>

<p>Look how clean a real <code>vegeta</code> pipeline is in a terminal (<em>illustration — not executed on this authoring machine because <code>vegeta</code> is not preinstalled here; the exact Open constant-rate vs. Closed loop behavior and NDJSON histogram pipeline run live in Demo 2 below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Single-endpoint constant-rate attack (140 req/s for 30s) piped straight into text report</span>
echo &quot;GET http://127.0.0.1:19728/api/rooms/availability&quot; | vegeta attack -rate=140/1s -duration=30s | vegeta report

<span class="tok-comment"># 2) Save raw results once, then generate summary + custom histogram + interactive HTML chart</span>
vegeta attack -targets=targets.txt -rate=140/1s -duration=30s -timeout=5s &gt; results.bin
vegeta report &lt; results.bin
vegeta report -type=&quot;hist[0,15ms,50ms,150ms,300ms]&quot; &lt; results.bin
vegeta plot &lt; results.bin &gt; latency-plot.html</code></pre>

<p>And a multi-target file (<code>targets.txt</code>) lets <code>vegeta</code> mix several stateless endpoints with headers and request bodies (note the blank line separating entries):</p>

<pre><code class="language-text">GET http://127.0.0.1:19728/api/rooms/availability
Accept: application/json

POST http://127.0.0.1:19728/api/rooms/search
Content-Type: application/json
@search-payload.json</code></pre>

<p><em>Side note:</em> If you love <code>wrk</code>&#39;s C/Lua speed but need constant throughput without coordinated omission, Gil Tene created <strong><code>wrk2</code></strong> specifically to add fixed-rate scheduling and HdrHistogram correction to <code>wrk</code>. Note that building the <code>wrk2</code> repository produces a binary still named <code>wrk</code> (not <code>wrk2</code>), so you invoke it as <code>./wrk -t2 -c40 -d30s -R140 --latency &lt;URL&gt;</code> (where <code>./wrk</code> is the <code>wrk2</code> binary). One limit to remember: <code>wrk2</code> still uses a fixed number of connections (<code>-c40</code>). When the server freezes it cannot send more requests in parallel than that; it corrects the numbers instead, by measuring each latency from the moment the request <em>should</em> have been sent. In day-to-day modern Go/Docker stacks, however, <code>vegeta</code> is far easier to install and script into CI pipes.</p>

<h4>Demo 2: Proving why constant-rate (vegeta) catches a 320 ms server pause that closed quick tools completely hide</h4>
<p>In <code>chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code>, we run a LabFlow endpoint <code>GET /api/rooms/availability</code> on <code>127.0.0.1:19728</code> whose normal response time is <code>6 ms</code>, except for one realistic <strong><code>320 ms</code> database checkpoint / GC pause</strong> at <code>t = 900 ms</code> inside a <code>2.4</code>-second window. We test that exact same server with two generators:</p>
<ol>
  <li><strong>Closed loop (<code>c = 12</code>):</strong> Exact behavior of <code>wrk -c 12</code>, <code>autocannon -c 12</code>, <code>hey -c 12</code>, or <code>ab -c 12 -k</code>.</li>
  <li><strong>Open constant-rate (<code>140 req/s</code>):</strong> Exact behavior of <code>vegeta attack -rate=140/1s</code>, saving every raw timing record to <code>chay/perf-5-3-cong-cu-nho/vegeta-style-results.ndjson</code> and reading it back to print a <code>vegeta report -type=hist[...]</code> histogram!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs (core scheduler comparison)</span>
<span class="tok-comment">// 1) Closed loop (wrk / autocannon / hey default): waits for reply before sending next</span>
const workers = Array.from({ length: CLOSED_CONCURRENCY }, async () =&gt; {
  while (performance.now() &lt; endAt) {
    const r = await singleRequest(&#39;/api/rooms/availability&#39;);
    records.push(r);
  }
});

<span class="tok-comment">// 2) Open constant-rate (vegeta attack -rate=140/1s): fires on fixed wall-clock ticks</span>
const intervalMs = 1000 / OPEN_RATE_RPS;
for (let i = 0; i &lt; totalScheduled; i++) {
  const delay = (phaseStartMs + i * intervalMs) - performance.now();
  if (delay &gt; 1) await new Promise((r) =&gt; setTimeout(r, delay));
  inFlight.push(singleRequest(&#39;/api/rooms/availability&#39;).then((res) =&gt; records.push(res)));
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, target <code>127.0.0.1:19728</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19728
Server profile: normal=6ms, simulated DB/GC pause=320ms at t=900ms, duration=2400ms

=== CLOSED QUICK TOOL (wrk/autocannon c=12) vs OPEN CONSTANT-RATE (vegeta 140/s) ===
Model / Tool Style              | Reqs |   RPS  | PeakFly |  Mean  |   p50  |   p95   |   p99   |  &gt;=100ms
--------------------------------+------+--------+---------+--------+--------+---------+---------+---------
1. Closed loop (wrk/ac c=12)    | 2953 | 1226.9 |      12 |   9.8ms |   8.0ms |   13.7ms |   18.2ms |       12
2. Open rate (vegeta 140/s)     |  336 |  139.9 |      45 |  29.4ms |   7.5ms |  205.6ms |  299.4ms |       31

=== VEGETA-STYLE HISTOGRAM REPORT (read from vegeta-style-results.ndjson, 336 samples) ===
Bucket           | Count |    Pct | Bar
-----------------+-------+--------+-------------------------
[0, 15ms]        |   271 |  80.7% | ####################
[15ms, 50ms]     |    27 |   8.0% | ##
[50ms, 150ms]    |    14 |   4.2% | #
[150ms, 300ms]   |    21 |   6.3% | ##
[300ms, +Inf]    |     3 |   0.9% | 

=&gt; Why constant-rate (vegeta) caught what closed quick tools masked:
   - During the 320ms pause, closed loop froze at PeakFly=12 (only 12 slow samples out of 2953) -&gt; p95=13.7ms.
   - Open constant-rate kept firing 140 req/s -&gt; PeakFly surged to 45 (31 slow samples) -&gt; p95=205.6ms (15.0x higher!).</div>

<p>Stare at Row 1 vs. Row 2 — this single output explains why senior SREs keep <code>vegeta</code> in their toolbox! Even though the Closed loop hammered the server at <strong><code>1,226.9 RPS</code></strong> (nearly nine times more total traffic than <code>vegeta</code>&#39;s <code>139.9 RPS</code>!), its <strong><code>p95</code> was <code>13.7 ms</code> and its <code>p99</code> was <code>18.2 ms</code></strong> — it completely missed the <code>320 ms</code> server freeze! Why? Because only <code>12</code> requests out of <code>2,953</code> (<code>0.41%</code>) experienced the freeze while the closed workers patiently paused! Meanwhile, the Open constant-rate attack at a modest <code>139.9 RPS</code> never stopped arriving: in-flight requests surged from <code>~1</code> to <strong><code>PeakFly = 45</code></strong>, exposing <strong><code>p95 = 205.6 ms</code> (<code>15.0&times;</code> higher!)</strong> and <strong><code>p99 = 299.4 ms</code></strong>, with the histogram clearly showing <code>11.4%</code> of traffic spilling past <code>50 ms</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>hey -q</code> (rate limit per worker) with <code>vegeta -rate</code> (total rate).</strong> In <code>vegeta</code>, <code>-rate=100/1s</code> means <strong>100 requests per second total</strong> across the entire attack. In <code>hey</code>, <code>-c 20 -q 100</code> means <strong>100 requests per second PER WORKER</strong> — so <code>20 &times; 100 = 2,000 req/s</code>! Many beginners accidentally launch a 20&times; heavier flood than intended with <code>hey -q</code>. Also, when running high-rate <code>vegeta</code> attacks against a slow staging server, remember that queued requests keep opening goroutines and sockets: raise your OS file descriptor limit (<code>ulimit -n</code>) and set <code>-max-workers</code> / <code>-timeout</code> so the load generator itself does not run out of sockets.</p></div>

<h3>4. Locust: load testing written in plain Python</h3>
<p>So far, <code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, and <code>vegeta</code> are all <strong>stateless CLI micro-tools</strong>: great for blasting one URL (or a static list of URLs), awkward or impossible when every virtual user must log in, store a dynamic JWT, pick an available lab room from the JSON response, and submit a booking. What if your team writes Python — for example, a <strong>FastAPI</strong> backend, a Django API, or an AI/ML inference service — and wants a lightweight, readable, code-first load tester without learning JavaScript (k6) or Java/Scala (Gatling)? Meet <strong>Locust</strong>.</p>

<p><em>Note:</em> If you want a deep refresher on Python syntax, virtual environments, and FastAPI backends later, you will study them in detail in <a href="/courses/python">Python for Backend &amp; AI</a> and <a href="/courses/fastapi">FastAPI</a> (currently in progress on the site).</p>

<p>Locust&#39;s architecture has four standout traits that make it hugely popular across Python and QA engineering teams:</p>
<ul>
  <li><strong>Pure Python scenarios (<code>locustfile.py</code>):</strong> Every virtual user is a Python class inheriting from <code>HttpUser</code> (or <code>FastHttpUser</code>). You define <code>on_start()</code> for login, decorate actions with <code>@task(weight)</code> (e.g., <code>@task(3)</code> reads vs. <code>@task(1)</code> writes), and set human pacing with <code>wait_time = between(1, 3)</code>. Because it is real Python, you can import <code>csv</code>, <code>json</code>, <code>faker</code>, or your own SDK clients cleanly.</li>
  <li><strong>Lightweight <code>gevent</code> greenlets instead of OS threads:</strong> Like Gatling&#39;s Netty event loop (Lesson 5.2), Locust uses cooperative coroutines (<code>gevent</code>) so a single Python process can run hundreds or thousands of concurrent virtual users without spawning one OS thread per user.</li>
  <li><strong><code>HttpUser</code> vs. <code>FastHttpUser</code>:</strong> Default <code>HttpUser</code> wraps Python&#39;s familiar <code>requests</code> library — super ergonomic, but relatively CPU-heavy on the generator at high RPS. Switching the base class to <code>FastHttpUser</code> (backed by <code>geventhttpclient</code> written in C) multiplies per-core throughput dramatically with nearly identical code.</li>
  <li><strong>Live Web UI <em>and</em> Headless CI + Distributed Mode:</strong> Locally, running <code>locust -f locustfile.py</code> opens a friendly browser dashboard at <code>http://127.0.0.1:8089</code> where you type user count and spawn rate and watch live charts. In CI/CD, you switch to <code>--headless --csv=...</code>, and when one Python core saturates (remember Python&#39;s GIL!), you scale horizontally across cores or machines with <code>--master</code> and multiple <code>--worker</code> processes.</li>
</ul>

<p>Important mental check on workload models: Locust is fundamentally a <strong>Closed workload model</strong> (<code>N</code> virtual users looping and waiting for replies). Do not mistake <code>LoadTestShape</code> or <code>constant_throughput()</code> for a true Open model: <code>LoadTestShape</code> only controls the number of users and spawn rate over time, while <code>constant_throughput()</code> only caps the upper pacing rate per individual user — if the server slows down, each user still waits for its response and total RPS drops. Both remain <strong>Closed models</strong>. Whenever you need a true <strong>Open model</strong> with strict constant arrival rate regardless of server latency, use k6&#39;s <code>constant-arrival-rate</code> (Lesson 4.1) or <code>vegeta</code>.</p>

<p>Here is a complete, idiomatic <code>locustfile.py</code> for LabFlow (<em>illustration — not executed with the <code>locust</code> package because <code>locust</code> is not installed on this authoring machine; an equivalent runnable Python 3 script runs live against our stateful LabFlow server in Demo 3 below</em>):</p>

<pre><code class="language-python"><span class="tok-comment"># locustfile.py — LabFlow stateful user journey in Locust (illustration)</span>
import random
from locust import FastHttpUser, task, between

class LabFlowStudent(FastHttpUser):
    <span class="tok-comment"># Realistic think time between 1 and 3 seconds per action</span>
    wait_time = between(1, 3)

    def on_start(self):
        <span class="tok-comment"># Runs once per virtual user: authenticate and save Bearer token</span>
        self.student_id = f&quot;SE18{random.randint(1000, 9999)}&quot;
        res = self.client.post(
            &quot;/api/auth/login&quot;,
            json={&quot;studentId&quot;: self.student_id, &quot;password&quot;: &quot;labflow-demo&quot;},
            name=&quot;POST /api/auth/login&quot;,
        )
        token = res.json().get(&quot;token&quot;, &quot;&quot;) if res.status_code == 200 else &quot;&quot;
        self.auth_headers = {&quot;Authorization&quot;: f&quot;Bearer {token}&quot;}

    @task(3)
    def browse_rooms(self):
        <span class="tok-comment"># 75% of actions: read lab room availability</span>
        self.client.get(&quot;/api/rooms&quot;, headers=self.auth_headers, name=&quot;GET /api/rooms&quot;)

    @task(1)
    def book_slot(self):
        <span class="tok-comment"># 25% of actions: write booking; count business 409 separately from 5xx/timeout errors</span>
        slot_id = f&quot;ROOM-{random.randint(1, 4)}-SLOT-{random.randint(1, 3)}&quot;
        with self.client.post(
            &quot;/api/bookings&quot;,
            json={&quot;slotId&quot;: slot_id, &quot;studentId&quot;: self.student_id},
            headers=self.auth_headers,
            name=&quot;POST /api/bookings&quot;,
            catch_response=True,
        ) as resp:
            if resp.status_code in (201, 409):
                <span class="tok-comment"># 201 = booked, 409 = expected business conflict when slot is taken (track separately from 5xx)</span>
                resp.success()
            else:
                resp.failure(f&quot;System error status {resp.status_code}&quot;)</code></pre>

<p>And the two CLI patterns you will see in real Python projects (<em>illustration — not executed here</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Headless CI smoke run: 50 users, spawn 10/s, run 60s, export CSV stats</span>
locust -f locustfile.py --host=http://127.0.0.1:19729 --headless -u 50 -r 10 -t 60s --csv=results/labflow

<span class="tok-comment"># 2) Multi-core local or distributed run (1 master + 4 worker processes bypassing Python GIL)</span>
locust -f locustfile.py --master --host=http://127.0.0.1:19729 --web-host=127.0.0.1
locust -f locustfile.py --worker --master-host=127.0.0.1</code></pre>

<p>Notice <code>--web-host=127.0.0.1</code> on the master command — we will explain why omitting that flag on a cloud server is a major security risk in Section 6!</p>

<h3>5. Use quick tools for micro-benchmarks, NOT full scenarios (Demo 3)</h3>
<p>Here is the most important engineering boundary in this entire lesson: <strong><code>wrk</code>, <code>autocannon</code>, <code>hey</code>, and <code>vegeta</code> are surgical microscopes for ONE endpoint, NOT dress rehearsals for your whole product.</strong></p>

<p>Why? Because real systems fail at the <strong>interactions between endpoints</strong> — connection pools drained by slow writes, shared CPU/disk I/O saturation, DDL <code>ACCESS EXCLUSIVE</code> locks, cache invalidations triggered by <code>POST</code>/<code>PUT</code>, and authentication middleware overhead. If you point <code>ab</code> or <code>wrk</code> at <code>GET /api/rooms</code> in isolation, you measure a clean read path with zero shared-resource contention and zero auth checks. Everything looks blazingly fast — until opening day when 25% of students actually click <em>Book Room</em>!</p>

<h4>Demo 3: Single-endpoint quick tool (<code>ab</code>) vs. real Python 3 Locust-style stateful journey</h4>
<p>In <code>chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code> and <code>chay/perf-5-3-cong-cu-nho/locust_sim.py</code>, we spin up a stateful LabFlow mini-API on <code>127.0.0.1:19729</code> with three interacting routes sharing an in-memory booking table and a <strong>simulated application-level mutex</strong> (<code>18 ms</code> per booking) that forces <code>GET /api/rooms</code> to wait behind active writes so read/write interference is immediately visible in a tiny demo. <em>Important database accuracy note:</em> <strong>PostgreSQL does NOT block normal <code>SELECT</code> queries behind row locks or write transactions</strong> because of MVCC (readers do not block writers and writers do not block readers). In real PostgreSQL production systems, heavy writes slow down reads for other reasons: <strong>connection pool exhaustion</strong>, <strong>shared CPU/disk I/O saturation</strong>, or <strong><code>ACCESS EXCLUSIVE</code> locks</strong> from DDL (such as <code>ALTER TABLE</code> or <code>VACUUM FULL</code>). Our demo mutex stands in for that cross-endpoint interference:</p>
<ul>
  <li><strong>Test A (Quick single-endpoint micro-benchmark):</strong> Warms up V8 JIT and sockets (<code>2,000</code> requests), then runs real <code>ab -n 70000 -c 16 -k</code> directly against <code>GET /api/rooms</code> for <strong>3 rounds (&ge;10 s each)</strong> and reports the median. No login, no writes.</li>
  <li><strong>Test B (Real Python 3 Locust-style stateful journey):</strong> Spawns <code>16</code> concurrent Python virtual users in <code>locust_sim.py</code> for <strong>&ge;10 seconds</strong> (using pure Python 3 stdlib so it runs with zero <code>pip install</code>!). Each user executes <code>on_start()</code> login (<code>POST /api/auth/login</code>) to obtain a real Bearer token, then runs a weighted loop — <strong>75% <code>GET /api/rooms</code></strong> (<code>@task(3)</code>) and <strong>25% <code>POST /api/bookings</code></strong> (<code>@task(1)</code>) — with randomized think time <code>between(0.015, 0.035)</code> and prints a Locust-style per-endpoint table!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># chay/perf-5-3-cong-cu-nho/locust_sim.py (core Python virtual user excerpt)</span>
<span class="tok-comment"># on_start: log in once per user and capture session Bearer token</span>
status, raw, ms = timed_req(&quot;POST&quot;, &quot;/api/auth/login&quot;, body=login_payload, headers={&quot;Content-Type&quot;: &quot;application/json&quot;})
token = json.loads(raw.decode(&quot;utf-8&quot;)).get(&quot;token&quot;, &quot;&quot;) if status == 200 else &quot;&quot;
auth_headers = {&quot;Authorization&quot;: f&quot;Bearer {token}&quot;, &quot;Content-Type&quot;: &quot;application/json&quot;}

<span class="tok-comment"># Weighted task loop: @task(3) GET /api/rooms vs @task(1) POST /api/bookings</span>
while time.perf_counter() &lt; stop_at:
    if rng.randint(1, 4) &lt;= 3:
        st, _, lat = timed_req(&quot;GET&quot;, &quot;/api/rooms&quot;, headers=auth_headers)
        events.append((&quot;GET /api/rooms&quot;, st, lat))
    else:
        slot_id = f&quot;ROOM-{rng.randint(1, 4)}-SLOT-{rng.randint(1, 3)}&quot;
        payload = json.dumps({&quot;slotId&quot;: slot_id, &quot;studentId&quot;: f&quot;SE18{user_id:04d}&quot;})
        st, _, lat = timed_req(&quot;POST&quot;, &quot;/api/bookings&quot;, body=payload, headers=auth_headers)
        events.append((&quot;POST /api/bookings&quot;, st, lat))
    time.sleep(rng.uniform(0.015, 0.035))</code></pre>

<p>Run Demo 3 on your machine (requires Node 22+, Python 3, and <code>ab</code>; takes about 1 minute across 3 Test A rounds + Test B):</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, Python 3.15.2, target <code>127.0.0.1:19729</code>, Test A median of 3 rounds &ge;10 s + Test B <code>10.59 s</code> — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Python 3.15.2 | Target 127.0.0.1:19729

=== TEST A: SINGLE-ENDPOINT MICRO-BENCHMARK (ab -n 70000 -c 16 -k /api/rooms, 3 runs &gt;=10s, median) ===
GET /api/rooms (read-only) -&gt; 4612.9 Req/s | Time=15.18s | Mean=3.47ms | p50=3ms | p95=7ms | p99=12ms | Non-2xx=0
Per-run RPS (duration)     : 4712.3 (14.86s) | 4612.9 (15.18s) | 4297.9 (16.29s)

=== TEST B: PYTHON LOCUST-STYLE STATEFUL JOURNEY (16 users, 10.59s | on_start login + @task(3) GET + @task(1) POST) ===
Name                   | Reqs | 409(biz)       | 5xx/Err |   Avg  |   p50  |   p95  |   p99  |  Req/s
-----------------------+------+----------------+---------+--------+--------+--------+--------+-------
POST /api/auth/login   |   16 |     0 (  0.0%) |       0 |  14.9ms |  14.8ms |  15.6ms |  15.6ms |    1.5
GET /api/rooms         | 1590 |     0 (  0.0%) |       0 |  41.0ms |  36.4ms |  96.7ms | 125.2ms |  150.1
POST /api/bookings     |  547 |   272 ( 49.7%) |       0 |  60.9ms |  56.8ms | 117.2ms | 146.9ms |   51.6
-----------------------+------+----------------+---------+--------+--------+--------+--------+-------
Aggregated             | 2153 |   272 ( 12.6%) |       0 |  45.9ms |  41.9ms | 104.1ms | 131.5ms |  203.3

=&gt; Why single-endpoint quick tools miss stateful interactions:
   - Test A (ab on GET /api/rooms alone, median of 3 runs &gt;=10s) looked spotless: Mean=3.47ms, p95=7ms (ab rounds percentiles to integer ms), Non-2xx=0.
   - Test B (Python Locust-style journey &gt;=10s with login + 25% POST /api/bookings) exposed BOTH app-mutex read/write contention slowing GET /api/rooms AND expected 409 Conflict business rejections (tracked separately from 5xx/timeout errors).</div>

<p>Compare Test A and Test B carefully — this is the core lesson of Section 5:</p>
<ul>
  <li>In <strong>Test A</strong>, <code>ab</code> blasted <code>GET /api/rooms</code> alone across 3 warmed-up rounds (&ge;10 s each, 70,000 requests per round) and reported a spotless median: <strong><code>4,612.9 Req/s</code>, <code>Mean = 3.47 ms</code>, <code>p95 = 7 ms</code>, <code>p99 = 12 ms</code>, <code>Non-2xx = 0</code></strong>.</li>
  <li>In <strong>Test B</strong> (<code>10.59 s</code>, <code>1,590</code> reads), the exact same <code>GET /api/rooms</code> endpoint — running at only <code>150.1 Req/s</code> (<strong>30.7&times; lower RPS</strong>!) — saw its <strong>mean latency jump <code>11.8&times;</code> (<code>3.47 ms &rarr; 41.0 ms</code>)</strong>, its <strong><code>p95</code> jump roughly <code>~14&times;</code> (<code>7 ms &rarr; 96.7 ms</code></strong>; approximate because <code>ab</code> rounds percentiles to integer milliseconds), and its <strong><code>p99</code> jump to <code>125.2 ms</code></strong> (from <code>12 ms</code>) because <code>25%</code> of users were concurrently executing <code>POST /api/bookings</code> and contending on our simulated application-level mutex! (Again, remember that PostgreSQL MVCC does not block normal <code>SELECT</code> behind row write locks; in real PostgreSQL apps, this read slowdown comes from exhausted connection pools, CPU/IO saturation, or DDL <code>ACCESS EXCLUSIVE</code> locks.)</li>
  <li>Look closely at the two status columns on <code>POST /api/bookings</code>: <strong><code>272/547 (49.7%)</code> <code>409 Conflict</code></strong> vs. <strong><code>0</code> <code>5xx/Err</code></strong>. Why did <code>49.7%</code> return <code>409</code>? Because the demo deliberately exposes only <strong>12 hot slots</strong>, each held for <code>250 ms</code>. That <code>409 Conflict</code> is the <strong>correct business response</strong> when a slot is already booked — it is <strong>NOT a system error or infrastructure bottleneck</strong>! In real load tests, you must always <strong>count expected business <code>409</code> responses separately from real system failures (<code>5xx</code> / timeouts)</strong> so you do not page on-call over normal business rejections — while still exercising the booking code path that a read-only <code>wrk</code>/<code>autocannon</code>/<code>hey</code> command on <code>GET /api/rooms</code> never touches.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Signing off production capacity from a 10-second <code>wrk</code> or <code>autocannon</code> run.</strong> Saying <em>"Our API handles 5,000 RPS because <code>wrk</code> hit 5,000 RPS on <code>/api/rooms</code>"</em> is one of the most expensive mistakes a junior engineer can make. Quick CLI tools answer <strong>micro-questions</strong> (<em>"Did caching or pre-serialization speed up this handler?"</em>, <em>"Did nginx keep-alive reduce upstream latency?"</em>). They do NOT prove your connection pool sizing, CPU/IO headroom under mixed read/write load, auth middleware, cache invalidation, or booking conflict handling can survive real users. Always move from quick micro-benchmarks to multi-step scenario tests (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>, k6, Gatling, or Locust) before calling a release load-tested.</p></div>

<div class="note-ct"><p><strong>Real-world tie-in to <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose with Next.js + Express + PostgreSQL + Redis on a single 6 GB RAM VPS), a quick tool like <code>autocannon</code> or <code>hey</code> is super handy on your laptop to verify a local Express refactor in 10 seconds or confirm nginx keep-alive behavior (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>). Never run <code>wrk</code> or <code>vegeta</code> <em>from inside</em> that 6 GB VPS (remember parallel Next.js builds already triggered Linux OOM <code>exit 137</code> there!) and never hammer live Cloudflare URLs without clearance. And remember the lesson from checking HTTP status codes: on 02/07/2026, a stale/incomplete build on <code>cuongthai.com</code> left <code>/api/v1/gifs</code> unmounted and returning <code>404</code>, which led to adding post-deploy smoke-tests checking core routes for <code>404</code> (that 02/07/2026 event was a deployment/smoke-test incident, not a load-testing incident — yet checking status codes is just as mandatory in every micro-benchmark).</p></div>

<h3>6. "What if…?" scenarios, real incidents and the attacker&#39;s angle</h3>

<h4>Three "What if…?" situations you will actually encounter</h4>
<ol>
  <li><strong>What if you run <code>hey</code> or <code>wrk</code> against <code>GET /api/rooms/1</code> with one hardcoded ID?</strong> After request #1, that single row sits permanently hot in PostgreSQL&#39;s shared buffers and Redis cache. Your tool measures a <strong>100% synthetic cache-hit rate</strong> (a warm-cache mirage), completely hiding slow index lookups or cold-cache disk I/O that real students hit across thousands of rooms. Even for a quick <code>vegeta</code> check, rotate IDs in a <code>targets.txt</code> file!</li>
  <li><strong>What if you run <code>wrk -t12 -c400 -d30s</code> on the same laptop or VPS that hosts your Express API?</strong> <code>wrk</code>&#39;s 12 C threads will steal CPU cores from Node.js and PostgreSQL, starving the server you are trying to measure — and on a 6 GB VPS, heavy load can trigger OOM kills (<code>exit 137</code>). As you learned in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, always keep the load generator separated from the system under test for anything beyond quick local A/B sanity checks.</li>
  <li><strong>What if a backend endpoint takes 110 seconds under a <code>vegeta</code> burst behind Cloudflare?</strong> On <code>cuongthai.com</code>, Cloudflare cuts origin requests that exceed ~100–125 seconds with HTTP <code>524</code>. If you only micro-benchmark Express on <code>127.0.0.1</code> with <code>autocannon</code> (bypassing nginx and Cloudflare), you will never see proxy timeout failures until users complain in production.</li>
</ol>

<h4>Real-world incidents: high-traffic launches and operational discipline</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> Both events are well-known reminders of how real launch-day demand can overwhelm production systems — HealthCare.gov suffered severe failures immediately at launch on 01/10/2013, and Ticketmaster&#39;s Taylor Swift Eras Tour presale on 15/11/2022 experienced severe overload under demand (stated qualitatively per verified course references, without unverified traffic figures or speculation about internal root causes). They underscore why production readiness requires testing realistic end-to-end load rather than relying on isolated single-endpoint checks.</li>
  <li><strong><code>cuongthai.com</code> (02/07/2026 &amp; 10/10/2026):</strong> On 02/07/2026, production served a stale/incomplete build that did not mount <code>/api/v1/gifs</code> and therefore returned <code>404</code>, which prompted adding post-deploy smoke-tests that fail a release if core routes return <code>404</code> (to be clear, 02/07/2026 was a <strong>deployment/smoke-test incident, not a load-testing incident</strong>). And on 10/10/2026, running dev/test code pointed at real production credentials polluted the live R2 storage bucket with <code>98</code> test files and fired real emails — a sharp reminder that even a quick CLI command must strictly target <code>127.0.0.1</code> or an isolated sandboxed staging stack!</li>
</ul>

<h4>The attacker&#39;s angle: how quick load tools get abused (and how to defend)</h4>
<ul>
  <li><strong>Exposed Locust Web UI (<code>:8089</code>) = free DoS cannon for attackers:</strong> By default, <code>locust</code> binds its Web UI on port <code>8089</code> with <strong>zero authentication</strong>. If an intern launches a Locust master on a cloud VM with port <code>8089</code> open to <code>0.0.0.0</code>, automated scanners can find it within minutes, enter any victim&#39;s URL into the Host box, and command your cloud machines to launch an HTTP flood! <em>How to prevent:</em> Always bind <code>--web-host=127.0.0.1</code> and tunnel via SSH, lock firewall/security-group rules to your VPN IP, and shut down load-generator VMs immediately after tests. Likewise, never point <code>wrk</code> or <code>vegeta</code> at any domain you do not own with written clearance (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>) — to Cloudflare or an ISP, an unannounced <code>vegeta</code> burst looks indistinguishable from an application-layer DDoS attack (you will study traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Leaking JWTs and API keys via shell history &amp; target files:</strong> Running <code>wrk -H &quot;Authorization: Bearer eyJ...&quot;</code> or committing a <code>vegeta</code> <code>targets.txt</code> containing real tokens writes live credentials in plaintext to <code>~/.zsh_history</code>, terminal logs, or Git history. <em>How to prevent:</em> Use disposable staging-only test tokens, pass secrets via environment variables or untracked temp files deleted right after the run, and review credential hygiene in <a href="/courses/web-security">Web Security</a>.</li>
</ul>

<h3>7. How companies do this in practice</h3>
<p>In real product teams (and during your upcoming OJT at FPT Software), engineers do not treat quick CLI tools and full scenario suites as enemies — they chain them together in a disciplined four-stage rhythm:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Local A/B micro-benchmark (10–15 seconds per run)</div><div class="lz-nsub">Before opening a PR that optimizes a hot endpoint, serializer, or cache, the developer runs <code>autocannon</code>, <code>hey</code>, or <code>ab -k</code> before and after the change on localhost (repeated &ge;3 times) and pastes the RPS + tail-latency diff (<code>p97.5</code>/<code>p99</code> in <code>autocannon</code>, or <code>p95</code>/<code>p99</code> in <code>hey</code>/<code>ab</code>) right into the PR description and <code>perf-log.md</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Constant-rate sanity check on staging (30–60 seconds)</div><div class="lz-nsub">When investigating a suspected GC pause, proxy timeout, or DB hiccup on one endpoint, an SRE fires <code>vegeta attack -rate=...</code> against staging (with advance team notice) and saves the <code>vegeta plot</code> HTML chart to the incident ticket.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Full multi-step journey &amp; CI SLO gate</div><div class="lz-nsub">Release sign-off NEVER relies on a single-endpoint CLI run. Node/Go teams run k6 (Ch. 3–4), Spring Boot teams run Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>), enterprise QA runs JMeter (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>), and Python/AI teams run headless Locust with auth, mixed read/write, and pass/fail SLO gates.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tool governance &amp; regression tracking</div><div class="lz-nsub">Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a>, you will build a crisp decision table to pick the right tool for any team, practice them hands-on in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>, and later automate function-level micro-benchmarks in CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>).</div></div></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You just optimized one Express endpoint and want to verify it quickly before pushing a PR. Which tool do you pick and what two numbers must you check first?"</strong>
    <ul>
      <li><em>Model answer:</em> I would run a quick CLI tool like <code>autocannon</code>, <code>hey</code>, or <code>ab -k</code> before and after my change against localhost (after a warm-up, running &ge;10 s per pass and repeating a few times). First, I check <strong>status codes / non-2xx count</strong> to make sure I am not measuring fast <code>401</code>/<code>404</code>/<code>429</code> errors; second, I compare <strong>tail latency — <code>p97.5</code>/<code>p99</code> in <code>autocannon</code> (which does not report <code>p95</code>) or <code>p95</code>/<code>p99</code> in <code>hey</code>/<code>ab -k</code> — alongside RPS</strong> rather than just average latency.</li>
      <li><em>Follow-up ("Why?"):</em> "Why did you specifically say <code>ab -k</code> instead of plain <code>ab</code>?" &rarr; Because <code>ab</code> disables HTTP Keep-Alive by default, opening a brand-new TCP connection for every request and adding connection-setup overhead on every call (as Demo 1 proved: 85,000 vs. 20 new TCP sockets, adding ~0.59 ms mean per request on loopback and far more over TLS/WAN).</li>
      <li><em>Common mistake:</em> Reporting only RPS without mentioning status codes, warm-up, or Keep-Alive — or claiming to read <code>p95</code> from <code>autocannon</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 years] "Your teammate ran <code>wrk -t4 -c50 -d30s</code> on <code>GET /api/rooms</code>, got 4,000 RPS and <code>p99 = 10 ms</code>, and declared the service ready for launch day. Why do you push back?"</strong>
    <ul>
      <li><em>Model answer:</em> Three reasons: (1) <code>wrk</code> is a <strong>closed-model</strong> tool, so if the server freezes briefly, workers pause and coordinated omission hides tail spikes; (2) it only tested one isolated read endpoint, ignoring auth flows and mixed read/write contention on shared resources like connection pools or CPU/IO (as Demo 3 showed with an app-level mutex, adding 25% writes multiplied read mean latency by 11.8&times; and <code>p95</code> by roughly ~14&times;, and exercised the <code>409 Conflict</code> business path); (3) one static URL often measures a 100% synthetic warm cache.</li>
      <li><em>Follow-up ("Why?"):</em> "If you still want a fast CLI check on that one endpoint without coordinated omission, what would you switch to?" &rarr; <code>vegeta attack -rate=...</code> (or <code>./wrk -R...</code> using the binary built from <code>wrk2</code>). <code>vegeta</code> keeps sending on schedule (Open model); <code>wrk2</code> keeps a fixed number of connections but measures latency from the planned send time, so the stall still shows up.</li>
      <li><em>Common mistake:</em> Saying "wrk is bad or inaccurate" instead of explaining the exact difference between closed micro-benchmarks and open/stateful scenario testing.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 years] "Compare <code>vegeta</code> and <code>Locust</code>. When would you choose one over the other?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>vegeta</code> is a compiled Go CLI for <strong>stateless, open constant-rate attacks</strong> with Unix-pipe composability (<code>attack | report | plot</code>) — ideal when I want exact RPS pressure on one or a few endpoints to inspect tail latency and histograms quickly. <code>Locust</code> is a <strong>Python scenario framework</strong> built on <code>gevent</code> — ideal when a Python/FastAPI/AI team needs stateful multi-step user journeys (login &rarr; extract token &rarr; weighted read/write tasks), custom Python payload generation, a live Web UI, or distributed master/worker scaling.</li>
      <li><em>Follow-up ("Why?"):</em> "What happens if a Python Locust script hits a CPU bottleneck on the load generator?" &rarr; Because of Python&#39;s GIL and <code>requests</code> overhead, switch from <code>HttpUser</code> to <code>FastHttpUser</code> and run distributed <code>--master</code> + multiple <code>--worker</code> processes (one per CPU core).</li>
      <li><em>Common mistake:</em> Claiming Locust is "just another single-URL CLI tool like wrk" or assuming Locust uses OS threads per user instead of <code>gevent</code> greenlets.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ years] "An engineer shows you an <code>autocannon -c 100 -p 10</code> benchmark claiming 60,000 RPS, while your staging <code>vegeta -rate=2000/1s</code> test shows <code>p99 = 450 ms</code>. Reconcile those two numbers."</strong>
    <ul>
      <li><em>Model answer:</em> First, <code>-p 10</code> enables HTTP/1.1 pipelining (10 queued requests per socket), which real browsers do not use and which collapses per-request syscall/network overhead into artificial peak throughput. Second, <code>autocannon</code> is closed-model and likely ran on loopback against a warm cache or trivial route, whereas <code>vegeta</code> enforces a real open arrival rate where any GC pause, DB checkpoint, or connection-pool hiccup queues incoming requests and surfaces true tail latency. I would also verify error rates, network hops (nginx/TLS), and payload variety across both runs.</li>
      <li><em>Follow-up ("Why?"):</em> "How do you keep quick micro-benchmarks useful without misleading management?" &rarr; Label them explicitly as <em>single-endpoint A/B micro-benchmarks</em> (relative % delta before vs. after on identical hardware), never as production capacity claims, and require full open-model scenario tests for capacity planning.</li>
      <li><em>Common mistake:</em> Blaming <code>vegeta</code> for "being slower than Node.js" instead of identifying pipelining + closed-vs-open workload differences.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run Demo 1 and test payload growth:</strong> Execute <code>node chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code> (takes ~2.5–3.5 minutes at default <code>ROOM_COUNT = 450</code>). Note the <code>NewTCP</code> count and <code>BEFORE</code> vs. <code>AFTER</code> speedup. Then temporarily increase <code>ROOM_COUNT</code> from <code>450</code> to <code>1200</code> inside a copy or local run and re-measure: <strong>expect several minutes of total runtime</strong> (around 4–5 minutes on a fast laptop, longer on slower machines; the script&#39;s safety timeout is set to <code>900,000 ms</code> / 15 minutes so it will not abort prematurely). Observe how much more the pre-serialized <code>Buffer</code> beats per-request <code>JSON.stringify()</code> as payload size grows! (Restore <code>ROOM_COUNT = 450</code> afterward.)</li>
  <li><strong>Run Demo 2 and push the open arrival rate:</strong> Execute <code>node chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code>, inspect the generated <code>chay/perf-5-3-cong-cu-nho/vegeta-style-results.ndjson</code> (first 5 lines), then experiment with raising <code>OPEN_RATE_RPS</code> from <code>140</code> to <code>260</code> (or <code>HICCUP_DURATION_MS</code> from <code>320</code> to <code>500</code>) and observe how <code>PeakFly</code> and the <code>[300ms, +Inf]</code> bucket grow while the closed loop stays calm.</li>
  <li><strong>Run Demo 3 and vary the read/write ratio in Python:</strong> Execute <code>node chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code>. Then open <code>chay/perf-5-3-cong-cu-nho/locust_sim.py</code> and inspect how <code>on_start</code> login, weighted tasks (<code>rng.randint(1, 4) &lt;= 3</code>), separate tracking of <code>409(biz)</code> vs. <code>5xx/Err</code>, and <code>between</code> sleep work. Try running <code>locust_sim.py</code> with <code>USERS = 24</code> by tweaking the call argument and compare <code>GET /api/rooms</code> <code>p95</code> and <code>POST /api/bookings</code> <code>409(biz)</code> %.</li>
  <li><strong>Log your readings in <code>perf-log.md</code>:</strong> Append a <em>Lesson 5.3</em> section to your ongoing <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>) recording: (a) Keep-Alive TCP socket reduction &amp; before/after factor from Demo 1, (b) Closed vs. Open <code>p95</code> ratio from Demo 2, and (c) Single-endpoint <code>ab</code> vs. Python Locust-style <code>GET /api/rooms</code> <code>p95</code> jump from Demo 3.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, Demo 1 runs 3 rounds &ge;10 s per mode, <code>vegeta-style-results.ndjson</code> contains 336 JSON timing lines, Demo 3 runs Test A (3 rounds &ge;10 s) and the Python 3 Test B journey (&ge;10 s) showing <code>409(biz)</code> separated from <code>5xx/Err = 0</code>, and your <code>perf-log.md</code> contains a concise before/after summary from all three runs.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Micro-benchmark</span><span class="v">A short, isolated measurement of one endpoint, function, or proxy setting (5–15 seconds) used for fast A/B before-and-after comparison — not full capacity proof.</span></div>
<div class="kv"><span class="k">HTTP Keep-Alive</span><span class="v">Reusing an open TCP connection across multiple HTTP requests instead of paying a fresh TCP 3-way handshake per request (requires <code>-k</code> in <code>ab</code>; on by default in <code>wrk</code>/<code>autocannon</code>/<code>hey</code>).</span></div>
<div class="kv"><span class="k">HTTP Pipelining (<code>-p</code>)</span><span class="v">Sending multiple HTTP/1.1 requests back-to-back on one socket without waiting for replies; disabled in real browsers, so using <code>autocannon -p 10</code> creates artificially inflated RPS.</span></div>
<div class="kv"><span class="k">Constant-rate attack (Open model)</span><span class="v">Sending requests strictly on a fixed wall-clock schedule (e.g., <code>vegeta -rate=140/1s</code>) regardless of slow responses, preventing coordinated omission during server pauses.</span></div>
<div class="kv"><span class="k">Unix pipe workflow</span><span class="v">Chaining small single-purpose CLI steps via standard input/output — e.g., <code>targets | vegeta attack | vegeta report</code> — so one attack binary can produce multiple reports and charts.</span></div>
<div class="kv"><span class="k">Greenlet (<code>gevent</code>)</span><span class="v">Lightweight cooperative coroutine used by Locust in Python so a single process can multiplex hundreds of virtual users without spawning one OS thread per user.</span></div>
<div class="kv"><span class="k">FastHttpUser</span><span class="v">Locust&#39;s high-performance C-backed HTTP client class (<code>geventhttpclient</code>) that drives far higher RPS per CPU core than the default <code>requests</code>-based <code>HttpUser</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Quick CLI tools (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>)</strong> are handheld stopwatches: great for proving a single-endpoint optimization across steady &ge;10 s multi-run checks (Demo 1: <code>5.06&times;</code> median speedup from pre-serialization), provided you enable Keep-Alive (<code>ab -k</code>), keep pipelining realistic (<code>-p 1</code>), read <code>p97.5</code>/<code>p99</code> in <code>autocannon</code>, and always verify <code>Non-2xx</code> status codes.</li>
  <li><strong>Closed quick tools hide server freezes:</strong> because workers pause whenever the server stalls, coordinated omission can erase a <code>320 ms</code> hiccup even at <code>p99</code> (Demo 2: closed <code>p95 = 13.7 ms</code> vs. constant-rate <code>p95 = 205.6 ms</code>).</li>
  <li><strong><code>vegeta</code> brings Open constant-rate attacks to the CLI:</strong> its fixed arrival rate exposes true queue buildup, and its Unix-pipe design (<code>attack | report | plot</code>) makes one-line investigations and histogram exports effortless.</li>
  <li><strong><code>Locust</code> bridges quick ergonomics and real scenarios in Python:</strong> using <code>gevent</code> greenlets, <code>FastHttpUser</code>, <code>@task</code> weights, live Web UI (bind <code>--web-host=127.0.0.1</code>!), headless CI mode, and <code>--master</code>/<code>--worker</code> scaling — while remembering Locust (including <code>LoadTestShape</code> and <code>constant_throughput()</code>) stays a Closed model.</li>
  <li><strong>Never sign off production readiness from a single-endpoint micro-benchmark:</strong> Demo 3 proved that adding realistic login + 25% booking writes spiked <code>GET /api/rooms</code> mean latency by <strong>11.8&times;</strong> and <code>p95</code> by roughly <strong>~14&times;</strong> under simulated app-mutex contention and exercised <strong>49.7%</strong> expected <code>409 Conflict</code> business rejections (tracked separately from <code>5xx</code>/timeout errors) that <code>ab</code>/<code>wrk</code> on <code>GET /api/rooms</code> never see.</li>
  <li><strong>Next step:</strong> Now that you have seen k6, JMeter, Gatling, quick CLI tools, and Locust in action, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a> puts them all into one practical decision table.</li>
</ul>

<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Official Documentation</span><span class="lc-sub">Full flag reference including -k (Keep-Alive), -c, -n, and why ab is strictly a single-endpoint HTTP benchmarking tool.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Docs — Open and Closed Models</span><span class="lc-sub">Clear visual explanation of why closed-loop tools (wrk, autocannon, ab) mask server pauses while open constant-rate tools (vegeta, k6 arrival-rate) expose them.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI &#39;06 — Open Versus Closed: A Cautionary Tale (Schroeder et al.)</span><span class="lc-sub">The classic systems paper proving mathematically and empirically how open and closed workload generators produce completely different latency distributions under load.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference (Keep-Alive, Connection Management, Status Codes)</span><span class="lc-sub">Authoritative guide to persistent HTTP/1.1 connections, why HTTP/1.1 pipelining is obsolete in browsers, and HTTP 2xx/4xx/5xx semantics.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:http &amp; Agent Keep-Alive)</span><span class="lc-sub">Reference for http.Server keepAliveTimeout, http.Agent socket pooling, and Buffer serialization used in autocannon and our three Node demos.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Compare quick single-endpoint CLI micro-tools against full scenario-based load testing with checks, thresholds, and multi-endpoint journeys.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · JMeter, Gatling và các công cụ khác</span>
<h2>Công cụ nhanh (wrk, autocannon, hey, vegeta) và Locust: đo một endpoint trong vài giây — và biết chỗ nào phải dừng lại</h2>
<p class="lead">Bạn không phải lúc nào cũng cần dựng cả dự án k6, mở JMeter soạn Test Plan hay tạo project Maven Gatling chỉ để trả lời một câu hỏi hẹp: <em>"Đoạn sửa code mình vừa viết có thật sự làm <code>GET /api/rooms</code> nhanh hơn không?"</em> Đó là lúc các <strong>công cụ dòng lệnh nhanh (quick CLI tools)</strong> — <code>wrk</code>, <code>autocannon</code>, <code>hey</code> và <code>vegeta</code> — phát huy uy lực: chỉ một lệnh trong terminal là có ngay số đo thông lượng và phân vị sau vài giây. Đứng ngay cạnh nhóm đó là <strong>Locust</strong>, công cụ viết hoàn toàn bằng Python gọn nhẹ nhưng viết được kịch bản nhiều bước có phiên đăng nhập. Học xong bài này, bạn sẽ tự chạy thật trên máy mình qua 3 lượt lặp (mỗi lượt &ge;10 giây) để thấy bật HTTP Keep-Alive cắt số kết nối TCP mới từ <strong>85.000 xuống 20</strong> và đo tối ưu pre-serialize giúp endpoint LabFlow nhanh gấp <strong>5,06 lần</strong> (Demo 1), thấy kiểu bắn tốc độ cố định mô hình Mở (kiểu <code>vegeta</code>) vạch trần đuôi <strong><code>p95</code> cao gấp 15,0 lần</strong> mà công cụ nhanh mô hình Đóng bỏ sót hoàn toàn trong cơn khựng <code>320 ms</code> (Demo 2), và chạy kịch bản nhiều bước viết bằng <strong>Python 3</strong> kiểu Locust (&ge;10 giây) đối chiếu với mốc nền 3 lượt (&ge;10 giây mỗi lượt) làm lộ cú nhảy <strong><code>p95</code> khoảng ~14 lần</strong> (độ trễ trung bình tăng <strong>11,8 lần</strong>) do tranh chấp mutex giả lập trong ứng dụng cùng <strong>49,7% phản hồi nghiệp vụ <code>409 Conflict</code></strong> (đếm riêng với <code>0</code> lỗi <code>5xx</code>/timeout) mà phép vi đo một endpoint không bao giờ thấy (Demo 3).</p>

<h3>1. Bản đồ 5 công cụ nhanh: ai làm việc gì trong 10 giây?</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong>. Chạy cả bộ kịch bản <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">k6</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">JMeter</a> hay <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Gatling</a> giống như tổ chức cả buổi tổng duyệt: khách bước vào quán, nhìn bảng giá, xếp hàng, gọi phở kèm nước, chờ bưng ra rồi thanh toán. Nhưng có những lúc bếp trưởng chỉ vừa thay cái muôi múc nước dùng lớn hơn và muốn hỏi đúng một câu: <em>"Riêng công đoạn múc nước dùng ở quầy số 2 bây giờ múc được bao nhiêu bát trong 10 giây?"</em> Bạn không thuê 100 diễn viên chỉ để đo cái muôi — bạn rút chiếc <strong>đồng hồ bấm giờ cầm tay</strong> ra đo ngay tại chỗ!</p>

<p>Trong nghề backend, 5 công cụ của bài hôm nay chia thành <strong>3 tầng rất rõ ràng</strong> — nhầm tầng này sang tầng khác là nguyên nhân số 1 khiến số đo đánh lừa cả đội:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Công cụ dòng lệnh vi đo mô hình Đóng (<code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>)</span><span class="lz-v">Giữ <code>c</code> kết nối mở rồi lặp lại nhanh hết mức máy chủ trả lời. Sinh ra để vi đo một endpoint hoặc so trước/sau tối ưu trong 5–15 giây. Dễ dính coordinated omission (bỏ sót có hệ thống) khi máy chủ bị khựng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Công cụ dòng lệnh tốc độ cố định mô hình Mở (<code>vegeta</code>)</span><span class="lz-v">Bắn request theo nhịp đồng hồ cố định (vd <code>140/s</code>) bất kể phản hồi cũ đã về hay chưa, kết hợp mượt qua ống dẫn Unix (<code>attack | report | plot</code>). Lộ rõ hàng đợi phình lên trên một hoặc vài endpoint. (<code>wrk2</code> đứng giữa: nhịp cố định nhưng số kết nối vẫn cố định.)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Khung kịch bản bằng Python (<code>Locust</code>)</span><span class="lz-v">Không còn là lệnh một dòng: bạn viết lớp Python (<code>HttpUser</code> / <code>FastHttpUser</code>) có đăng nhập giữ phiên, trọng số <code>@task</code>, thời gian nghĩ, Web UI trực quan, chế độ chạy không giao diện cho CI và chạy phân tán nhiều máy — cực hợp đội Python/FastAPI/AI.</span></div>
</div>

<table>
<thead>
<tr><th>Công cụ</th><th>Ngôn ngữ &amp; Động cơ</th><th>Mô hình tải mặc định</th><th>Viết kịch bản / Tuỳ biến</th><th>Dùng tốt nhất cho</th><th>Giới hạn chính</th></tr>
</thead>
<tbody>
<tr><td><strong><code>ab</code> (ApacheBench)</strong></td><td>C · Đơn luồng</td><td>Đóng (<code>-c</code> vòng lặp)</td><td>Không (1 URL, thêm header/tệp POST cơ bản)</td><td>Có sẵn trên macOS/Linux; kiểm nhanh tức thì</td><td>Không HTTP/2; <strong>TẮT Keep-Alive mặc định</strong> (phải gõ <code>-k</code>); 1 luồng dễ nghẽn khi RPS cao</td></tr>
<tr><td><strong><code>wrk</code></strong></td><td>C + epoll/kqueue + LuaJIT</td><td>Đóng (<code>-t</code> luồng, <code>-c</code> kết nối)</td><td>Nhúng script Lua (<code>-s</code>)</td><td>Tạo RPS cực lớn từ 1 máy cho vi đo proxy/tĩnh/API</td><td>Không có tốc độ cố định sẵn (cần <code>wrk2</code>); Lua ít quen với dev Node/Java</td></tr>
<tr><td><strong><code>autocannon</code></strong></td><td>Node.js (npm / <code>npx</code>)</td><td>Đóng (<code>-c</code> kết nối; có <code>-R</code> giới hạn nhịp)</td><td>API Node.js lập trình trực tiếp</td><td>Dev Node.js/Express/NestJS so A/B 10 giây ngay trên máy</td><td>Tốn CPU hơn C/Go; cờ <code>-p</code> pipelining dễ thổi phồng RPS ảo</td></tr>
<tr><td><strong><code>hey</code></strong></td><td>Go · 1 tệp thực thi</td><td>Đóng (<code>-c</code> worker; có <code>-q</code> theo từng worker)</td><td>Chỉ cờ dòng lệnh gọn</td><td>Thay thế hiện đại cho <code>ab</code>, tự in histogram ASCII rất đẹp</td><td>Không nối phiên nhiều bước; <code>-q</code> tính <em>theo từng worker</em> (rất dễ nhân nhầm!)</td></tr>
<tr><td><strong><code>vegeta</code></strong></td><td>Go · 1 tệp thực thi</td><td><strong>Mở tốc độ cố định</strong> (<code>-rate=X/1s</code>)</td><td>Tệp nhiều mục tiêu + ống dẫn Unix / thư viện Go</td><td>Vạch trần độ trễ đuôi &amp; hàng đợi ở đúng mức RPS mục tiêu; ghép ống dẫn CI</td><td>Danh sách mục tiêu không giữ phiên (không đăng nhập &rarr; lấy token &rarr; POST nối tiếp)</td></tr>
<tr><td><strong><code>Locust</code></strong></td><td>Python + <code>gevent</code></td><td>Vòng lặp VU Đóng (<code>LoadTestShape</code> chỉ chỉnh số user/tốc độ sinh &mdash; vẫn là Đóng)</td><td>Lớp Python đầy đủ (<code>@task</code>, phiên đăng nhập)</td><td>Kịch bản nhiều bước cho đội Python/FastAPI/AI + Web UI xem trực tiếp</td><td><code>HttpUser</code> mặc định (<code>requests</code>) nặng CPU hơn Go/Netty; cần đổi sang <code>FastHttpUser</code> khi tải lớn</td></tr>
</tbody>
</table>

<h3>2. wrk, autocannon, hey (và ab): vi đo một endpoint trong vài giây (Demo 1)</h3>
<p>Kỹ sư backend nào đi làm rồi cũng thuộc lòng ít nhất một công cụ dòng lệnh nhanh. Giả sử bạn vừa tối ưu hàm tuần tự hoá JSON của <code>GET /api/rooms</code> trên LabFlow, hoặc vừa gắn cache Redis, hoặc vừa chỉnh bộ đệm nginx. Bạn cần một phép đo trước–sau nhanh gọn trong 10 giây ngay ở terminal để biết sửa xong có nhanh thật hay lại chậm đi, chưa cần mở cả bộ kịch bản lớn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Đo API của bạn</a>: bạn đã từng gõ <code>npx autocannon -c 10 -d 10</code> để đo một endpoint, đối chiếu số đo với định luật Little và bắt bài bẫy phản hồi <code>429</code> (rate limit) trông giống như RPS cực cao. Ở bài này ta đi sâu hơn vào cả họ công cụ nhanh (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>), cơ chế Keep-Alive, bẫy pipelining và ranh giới nơi công cụ một endpoint bắt đầu nói dối.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking for Developers 4.5 — Keep-alive, pool kết nối và timeout trong code của bạn</a>: tái sử dụng kết nối TCP đang mở giúp tránh phải trả giá bắt tay TCP 3 bước (và tránh cạn cổng tạm ở trạng thái <code>TIME_WAIT</code>) trên mỗi request HTTP.</p></div>

<p><strong>Cài đặt các công cụ cho Mục 2&ndash;4 trên máy của bạn:</strong> <code>ab</code> có sẵn trên macOS (trên Ubuntu/Debian, cài bằng <code>sudo apt install apache2-utils</code>). Với 5 công cụ còn lại, chạy một lần các lệnh sau trên macOS (và dùng môi trường ảo Python cho Locust) trước khi gõ các lệnh minh hoạ bên dưới:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Cài wrk, hey và vegeta trên macOS bằng Homebrew</span>
brew install wrk hey vegeta

<span class="tok-comment"># 2) Chạy autocannon trực tiếp qua npx (cần Node.js, không phải cài global)</span>
npx autocannon --version

<span class="tok-comment"># 3) Cài Locust bên trong môi trường ảo Python riêng (venv)</span>
python3 -m venv .venv
source .venv/bin/activate
pip install locust</code></pre>

<p>Hãy xem cú pháp dòng lệnh thực tế của ba công cụ nhanh phổ biến nhất — <code>wrk</code>, <code>autocannon</code> và <code>hey</code> — đặt cạnh nhau (<em>đoạn này không chạy trong bài — cần cài <code>wrk</code>, <code>autocannon</code>, <code>hey</code> trên máy của bạn; hành vi tương đương về Keep-Alive, đo trước/sau và bẫy 404 đã chạy thật bằng <code>ab</code> ở Demo 1 ngay bên dưới</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) wrk: 4 luồng I/O, 40 kết nối đồng thời, chạy 15 giây, NHỚ thêm --latency để in phân vị</span>
wrk -t4 -c40 -d15s --latency http://127.0.0.1:19727/api/rooms/after

<span class="tok-comment"># 2) autocannon: chạy không cần cài sẵn qua npx cho dev Node.js, 20 kết nối, 10 giây</span>
<span class="tok-comment">#    Giữ -p 1 (mặc định) cho sát HTTP/1.1 thật; thêm -w 2 để chạy đa nhân nếu cần</span>
npx autocannon -c 20 -d 10 http://127.0.0.1:19727/api/rooms/after

<span class="tok-comment"># 3) hey: bản thay thế hiện đại viết bằng Go cho ab — theo thời gian (-z 10s) hoặc số lượng (-n 600),</span>
<span class="tok-comment">#    tự động in bảng mã trạng thái HTTP + biểu đồ histogram độ trễ ASCII</span>
hey -z 10s -c 20 http://127.0.0.1:19727/api/rooms/after</code></pre>

<p>Mỗi công cụ trong bộ ba này có một sở trường đáng nhớ:</p>
<ul>
  <li><strong><code>wrk</code> (C + LuaJIT):</strong> Nhẹ và nhanh khủng khiếp (một máy đủ bão hoà loopback hoặc đường mạng 10 Gbps), lại cho phép gắn script Lua gọn nhẹ (<code>wrk -s post.lua ...</code>) để đổi tham số truy vấn hoặc thân POST. Luật thuộc lòng: <strong>luôn gõ kèm <code>--latency</code></strong> — bỏ cờ này đi thì <code>wrk</code> chỉ in trung bình, độ lệch chuẩn và max, che mất sạch <code>p95</code>/<code>p99</code>!</li>
  <li><strong><code>autocannon</code> (Node.js):</strong> Do Matteo Collina (hệ sinh thái Fastify/Node.js) viết, lấy cảm hứng từ <code>wrk</code>. Điểm cộng lớn nhất với Cường (chuyên ngành hẹp Node.js) là gõ <code>npx autocannon</code> chạy ngay không cần biên dịch, và còn import thẳng làm thư viện trong tệp <code>.mjs</code>. Lưu ý quan trọng: <code>autocannon</code> <strong>không báo <code>p95</code></strong> trong tập phân vị của nó — kể cả ở bảng chi tiết lẫn đối tượng kết quả trả về (chỉ có <code>50%</code>, <code>90%</code>, <code>97.5%</code>, <code>99%</code>) — nên hãy dùng <strong><code>p97.5</code>/<code>p99</code></strong>.</li>
  <li><strong><code>hey</code> (Go):</strong> Do Jaana Dogan (<code>rakyll</code>) viết riêng để thay thế ApacheBench (<code>ab</code>) già cỗi. Chỉ là một tệp nhị phân gọn, <strong>BẬT HTTP Keep-Alive mặc định</strong>, hỗ trợ HTTP/2 (<code>-h2</code>), và lần chạy nào cũng tự in biểu đồ phân bố độ trễ (histogram) kèm bảng đếm từng mã trạng thái HTTP (<code>[200]</code>, <code>[404]</code>, <code>[500]</code>) giúp bạn không bao giờ bỏ lỡ lỗi.</li>
</ul>

<p>Khi cần <code>wrk</code> xoay vòng tham số truy vấn thay vì bắn mãi một URL cố định, bạn chỉ cần thêm một tệp Lua vài dòng (<em>đoạn minh hoạ — không chạy trong bài</em>):</p>

<pre><code class="language-text">-- scripts/rooms-query.lua (wrk -t2 -c20 -d10s --latency -s scripts/rooms-query.lua http://127.0.0.1:19727)
local counter = 0
request = function()
  counter = counter + 1
  local building = ({ &quot;Alpha&quot;, &quot;Beta&quot;, &quot;Gamma&quot;, &quot;Delta&quot; })[(counter % 4) + 1]
  return wrk.format(&quot;GET&quot;, &quot;/api/rooms/after?building=&quot; .. building, { [&quot;Accept&quot;] = &quot;application/json&quot; })
end</code></pre>

<h4>Demo 1: Vi đo lặp nhiều lượt trên LabFlow — Keep-Alive, tối ưu Trước/Sau và ảo giác 404 siêu tốc</h4>
<p>Nhớ luật vàng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>: <strong>không đoán sửa xong sẽ nhanh hơn — đo trước, sửa sau, đo lại qua nhiều lượt đủ dài.</strong> Một lượt đo vỏn vẹn 600 request kết thúc chỉ sau vài phần trăm giây, quá ngắn để kết luận hệ số tăng tốc hay <code>p99</code>. Trong <code>chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code>, ta dựng máy chủ Node.js LabFlow thật tại <code>127.0.0.1:19727</code> trả về danh sách JSON nặng <code>30.530</code> byte gồm <code>300</code> phòng còn trống (lọc từ <code>450</code> phòng lab), làm ấm kỹ V8 JIT (<code>2.000</code> + <code>10.000</code> request), rồi chạy thật <strong>ApacheBench (<code>ab 2.3</code>)</strong> ở độ đồng thời <code>c=20</code> qua 4 chế độ — chọn <code>-n</code> theo từng chế độ để <strong>mỗi lượt chạy &ge;10 giây</strong>, lặp xen kẽ <strong>3 vòng</strong> và lấy trung vị (median):</p>
<ol>
  <li><strong>TRƯỚC tối ưu, KHÔNG có <code>-k</code>:</strong> Mỗi request phải lọc lại 450 phòng để lấy 300 phòng còn trống, rồi sắp xếp, ánh xạ và gọi <code>JSON.stringify()</code> trên 300 phòng đó — ĐỒNG THỜI <code>ab</code> mở mới một kết nối TCP cho mỗi request vì thiếu cờ <code>-k</code>.</li>
  <li><strong>TRƯỚC tối ưu, CÓ <code>-k</code> (Bật Keep-Alive):</strong> Vẫn đúng đoạn code chưa tối ưu đó, nhưng kết nối được giữ mở để dùng lại — giống mặc định của <code>wrk</code>, <code>autocannon</code> và <code>hey</code>.</li>
  <li><strong>SAU tối ưu, CÓ <code>-k</code> (Pre-serialized <code>Buffer</code>):</strong> Đúng gói JSON 300 phòng đó, nhưng đã sắp xếp và chuyển sẵn thành <code>Buffer</code> UTF-8 một lần khi dữ liệu đổi, thay vì <code>JSON.stringify()</code> lặp lại mỗi lần <code>GET</code>.</li>
  <li><strong>BẪY, CÓ <code>-k</code> (<code>/api/rooms/typo</code>):</strong> Một route gõ sai hoặc chưa gắn, trả ngay lỗi <code>404 Not Found</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs (trích đoạn xử lý chính)</span>
<span class="tok-comment">// TRƯỚC tối ưu: mỗi request GET lọc 450 phòng, rồi sắp xếp, tạo mảng mới và JSON.stringify() 300 phòng còn trống</span>
if (req.url === &#39;/api/rooms/before&#39;) {
  const list = [...RAW_ROOMS]
    .filter((r) =&gt; r.available)
    .sort((a, b) =&gt; b.seats - a.seats || a.code.localeCompare(b.code))
    .map((r) =&gt; ({ id: r.id, code: r.code, building: r.building, seats: r.seats, tags: r.equipment.join(&#39;,&#39;) }));
  const body = JSON.stringify({ ok: true, count: list.length, rooms: list });
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
  res.end(body);
  return;
}

<span class="tok-comment">// SAU tối ưu: trả thẳng bản chụp Buffer đã chuẩn bị sẵn, chỉ tạo lại khi dữ liệu phòng thay đổi</span>
if (req.url === &#39;/api/rooms/after&#39;) {
  res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: PRECOMPUTED_BUFFER.length });
  res.end(PRECOMPUTED_BUFFER);
  return;
}</code></pre>

<p>Chạy Demo 1 trên máy của bạn (cần Node 22+ và <code>ab</code> trên macOS/Linux; mất khoảng 2,5–3,5 phút ở cấu hình mặc định <code>ROOM_COUNT = 450</code> cho 3 vòng &times; 4 chế độ):</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, mục tiêu <code>127.0.0.1:19727</code>, trung vị của 3 vòng &ge;10 giây mỗi lượt; máy đang chạy thêm việc khác nên các vòng của cùng một chế độ lệch nhau tới khoảng 35% — chính vì vậy mới phải lấy trung vị, và số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19727
Workload: concurrency c=20, payload=30530 bytes (300 available rooms filtered from 450), 3 runs per mode (&gt;=10s each)

=== SINGLE-ENDPOINT MICRO-BENCHMARK (ab, 3 runs x &gt;=10s each, median shown) ===
Run Mode                             |   Reqs | Time(s) |    RPS   | Mean(ms) | p50  | p95  | p99  | Non-2xx | NewTCP
-------------------------------------+--------+---------+----------+----------+------+------+------+---------+-------
1. BEFORE without -k (no Keep-Alive) |  85000 |   13.29 |   6396.7 |     3.13 |   3ms |   4ms |   5ms |       0 |  85000
2. BEFORE with -k (Keep-Alive ON)    | 110000 |   13.98 |   7869.6 |     2.54 |   2ms |   4ms |   5ms |       0 |     20
3. AFTER  with -k (Pre-serialized)   | 650000 |   16.31 |  39848.6 |     0.50 |   0ms |   1ms |   2ms |       0 |     20
4. TRAP   with -k (/typo -&gt; 404)     | 720000 |   15.88 |  45343.3 |     0.44 |   0ms |   1ms |   2ms |  720000 |     20

Per-run RPS (duration) across 3 rounds:
  1. BEFORE without -k : 6396.7 (13.29s) | 5329.3 (15.95s) | 6943.1 (12.24s)
  2. BEFORE with -k (K : 7869.6 (13.98s) | 7750.6 (14.19s) | 8146.4 (13.50s)
  3. AFTER  with -k (P : 39825.7 (16.32s) | 39848.6 (16.31s) | 43181.8 (15.05s)
  4. TRAP   with -k (/ : 45343.3 (15.88s) | 51542.1 (13.97s) | 38103.4 (18.90s)

=&gt; Key takeaways from this micro-benchmark (median of 3 runs, &gt;=10s each):
   - Turning on HTTP Keep-Alive (-k) cut new TCP sockets from 85000 to 20, saved ~0.59ms mean per request, and boosted RPS by 1.23x.
   - Pre-serializing the room snapshot boosted /api/rooms throughput by 5.06x (7869.6 -&gt; 39848.6 RPS) and dropped p99 from 5ms to 2ms (single-threaded ab may already be near its client ceiling on AFTER).
   - /api/rooms/typo looked fastest at 45343.3 RPS, but Non-2xx = 720000/720000 (100% 404 errors!).</div>

<p>Đọc từng cột trong bảng số đo đó như một kỹ sư hiệu năng:</p>
<ul>
  <li><strong>Dòng 1 so với Dòng 2 (<code>NewTCP: 85.000 &rarr; 20</code>):</strong> Code máy chủ không đổi lấy một dấu phẩy, thế mà chỉ thêm cờ <code>-k</code> đã cắt số kết nối TCP mở mới từ <strong>85.000 xuống 20</strong> và nâng trung vị RPS lên <strong>1,23 lần</strong> (<code>6.396,7 &rarr; 7.869,6 RPS</code>). Quên Keep-Alive tức là cộng thêm chi phí mở kết nối cho mỗi request — ở đây khoảng <code>0,59 ms</code> mỗi request trên loopback (trung bình <code>3,13 ms</code> so với <code>2,54 ms</code>, trong khi <code>p99</code> đều là <code>5 ms</code>), còn qua mạng thật có TLS thì phần chi phí cộng thêm này sẽ lớn hơn rất nhiều!</li>
  <li><strong>Dòng 2 so với Dòng 3 (<code>7.869,6 &rarr; 39.848,6 RPS</code>):</strong> Đây chính là <em>đúng sở trường</em> của công cụ nhanh. Qua 3 lượt đo (&ge;10 giây mỗi lượt), bạn chứng minh được bằng con số thật rằng bỏ việc sắp xếp + <code>JSON.stringify()</code> lặp lại giúp thông lượng trung vị tăng <strong>5,06 lần</strong> và kéo <code>p99</code> từ <code>5 ms</code> xuống còn <code>2 ms</code>. Lưu ý thêm: vì <code>ab</code> chạy đơn luồng nên ở mức <code>39.848,6 RPS</code> bản thân <code>ab</code> có thể đã tiệm cận trần của phía client — dùng <code>wrk</code> đa luồng mức chênh thực ở máy chủ có thể còn lớn hơn.</li>
  <li><strong>Dòng 4 (<code>45.343,3 RPS</code> nhưng <code>Non-2xx: 720.000</code>):</strong> Một route gõ sai (<code>/api/rooms/typo</code>) trả JSON lỗi <code>404</code> nhỏ xíu chỉ trong <code>0,44 ms</code> — nhanh hơn cả bản đã tối ưu! Ai chỉ liếc cột RPS mà quên nhìn số phản hồi lỗi sẽ ăn mừng trên một API đang hỏng 100%.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tốc độ ảo từ <code>autocannon -p 10</code> (HTTP/1.1 pipelining), quên <code>-k</code> trong <code>ab</code> hoặc quên <code>--latency</code> trong <code>wrk</code>.</strong> Rất nhiều bài so sánh framework trên mạng chạy <code>autocannon -c 100 -p 10</code> để nhồi liên tiếp 10 request HTTP/1.1 vào cùng một socket mà không chờ phản hồi. Trình duyệt thật đã tắt HTTP/1.1 pipelining từ nhiều năm trước (lưu lượng web hiện đại dùng HTTP/2 multiplexing hoặc HTTP/1.1 không pipeline), nên <code>-p 10</code> nhân ảo thông lượng lên nhiều lần và làm API Node.js trông nhanh hơn thực tế rất xa. Hãy giữ mặc định <code>-p 1</code> ở <code>autocannon</code>, luôn thêm <code>-k</code> ở <code>ab</code>, luôn thêm <code>--latency</code> ở <code>wrk</code>, và luôn soi cột <code>Non-2xx</code> trước khi tin bất kỳ con số nào.</p></div>

<h3>3. vegeta: bắn tốc độ cố định theo mô hình Mở và triết lý ống dẫn Unix (Demo 2)</h3>
<p>Cả bốn công cụ ở mục 2 — <code>ab</code>, <code>wrk</code>, <code>autocannon</code> và <code>hey</code> mặc định — đều mang chung một điểm mù nguy hiểm mà bạn đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5 (Coordinated Omission)</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2 (Mô hình tải Mở vs. Đóng)</a>: chúng chạy <strong>vòng lặp Đóng (Closed loop)</strong>. Từng kết nối trong số <code>c</code> kết nối gửi một request, <em>lịch sự ngồi chờ máy chủ trả lời xong</em> rồi mới gửi request tiếp theo.</p>

<p>Bây giờ hãy tưởng tượng quán phở giờ trưa đột nhiên gặp một cơn <strong>khựng bếp <code>320 ms</code></strong> (một đợt checkpoint của PostgreSQL, một nhịp thu gom rác GC của V8/JVM, hoặc một cú tắc mạng ngắn). Với công cụ nhanh mô hình Đóng (<code>c=12</code>), cả 12 thực khách đang ngồi đều im lặng chờ và <strong>KHÔNG CÓ AI MỚI BƯỚC VÀO CỬA</strong> trong suốt <code>320 ms</code> đó! Hết cơn khựng, công cụ bắn tiếp hàng nghìn request cực nhanh, chôn vùi 12 mẫu chậm kia xuống dưới cả <code>p95</code> lẫn <code>p99</code>.</p>

<p><strong><code>vegeta</code></strong> (viết bằng Go bởi Tom&aacute;s Senart) giải quyết triệt để điểm mù đó ngay từ thiết kế gốc. Thay vì hỏi <em>"mở bao nhiêu kết nối chạy vòng lặp?"</em>, <code>vegeta</code> hỏi <strong><em>"bắn đúng bao nhiêu request mỗi giây theo đồng hồ?"</em></strong> — chính là <strong>mô hình tải Mở (Open workload model)</strong>! Giống một chiếc <strong>băng chuyền cơ khí</strong> cứ đúng <code>7,14 ms</code> lại thả một phiếu món xuống bếp (<code>140 req/s</code>) bất kể bếp đang bị ứ món hay không, <code>vegeta</code> không bao giờ tự giảm tốc chiều lòng máy chủ. Đẹp hơn nữa, <code>vegeta</code> đi theo <strong>triết lý ống dẫn Unix (Unix pipe)</strong>: bắn tải một lần, lưu dòng kết quả nhị phân thô, rồi dẫn sang bao nhiêu kiểu báo cáo, biểu đồ tần suất (histogram), JSON hay trang HTML tương tác tuỳ thích.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Mục tiêu</span><span class="lz-t">Dòng văn bản URL</span><span class="lz-d">Một URL qua <code>echo</code> hoặc tệp nhiều endpoint <code>targets.txt</code> (phương thức, URL, header, body).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Bắn tải</span><span class="lz-t"><code>vegeta attack -rate=140/1s</code></span><span class="lz-d">Bắn đúng nhịp đồng hồ (mô hình Mở), ghi thời gian từng request ra stdout hoặc tệp <code>results.bin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Báo cáo</span><span class="lz-t"><code>vegeta report</code></span><span class="lz-d">Tính <code>p50/p90/p95/p99</code>, bảng mã trạng thái, tỉ lệ thành công hoặc biểu đồ histogram (<code>-type=hist[...]</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Vẽ / Xuất</span><span class="lz-t"><code>vegeta plot</code> / <code>encode</code></span><span class="lz-d">Tạo tệp biểu đồ độ trễ HTML độc lập (<code>plot.html</code>) hoặc xuất JSON/CSV để so sánh tự động trong CI.</span></div>
</div>

<p>Nhìn cách chuỗi lệnh ống dẫn <code>vegeta</code> chạy gọn gàng trong terminal (<em>đoạn minh hoạ — không chạy trong bài vì máy soạn chưa cài <code>vegeta</code>; đúng hành vi tốc độ cố định mô hình Mở so với vòng lặp Đóng và ống dẫn đọc NDJSON vẽ histogram đã chạy thật ở Demo 2 ngay dưới đây</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Bắn một endpoint ở tốc độ cố định 140 req/s trong 30 giây, dẫn thẳng sang báo cáo chữ</span>
echo &quot;GET http://127.0.0.1:19728/api/rooms/availability&quot; | vegeta attack -rate=140/1s -duration=30s | vegeta report

<span class="tok-comment"># 2) Lưu kết quả thô một lần, rồi sinh bảng tóm tắt + histogram theo khoảng + biểu đồ HTML tương tác</span>
vegeta attack -targets=targets.txt -rate=140/1s -duration=30s -timeout=5s &gt; results.bin
vegeta report &lt; results.bin
vegeta report -type=&quot;hist[0,15ms,50ms,150ms,300ms]&quot; &lt; results.bin
vegeta plot &lt; results.bin &gt; latency-plot.html</code></pre>

<p>Còn tệp nhiều mục tiêu (<code>targets.txt</code>) cho phép <code>vegeta</code> trộn nhiều endpoint không cần giữ phiên kèm header và thân JSON (lưu ý dòng trống ngăn cách giữa các mục):</p>

<pre><code class="language-text">GET http://127.0.0.1:19728/api/rooms/availability
Accept: application/json

POST http://127.0.0.1:19728/api/rooms/search
Content-Type: application/json
@search-payload.json</code></pre>

<p><em>Ghi chú bên lề:</em> Nếu bạn thích tốc độ C/Lua của <code>wrk</code> nhưng muốn bắn nhịp cố định tránh coordinated omission, chính Gil Tene đã tạo nhánh <strong><code>wrk2</code></strong> bổ sung bộ lập lịch tốc độ cố định và hiệu chỉnh HdrHistogram. Lưu ý rằng khi biên dịch repo <code>wrk2</code>, tệp thực thi sinh ra vẫn có tên là <code>wrk</code> (không phải <code>wrk2</code>), nên bạn chạy bằng lệnh <code>./wrk -t2 -c40 -d30s -R140 --latency &lt;URL&gt;</code> (trong đó <code>./wrk</code> là binary của <code>wrk2</code>). Nhớ một giới hạn: <code>wrk2</code> vẫn dùng số kết nối cố định (<code>-c40</code>). Khi máy chủ khựng, nó không gửi song song nhiều hơn số đó được, mà sửa ở khâu tính: độ trễ được đo từ thời điểm request <em>đáng lẽ</em> phải gửi đi. Tuy nhiên trong môi trường Go/Docker hiện nay, <code>vegeta</code> dễ cài và dễ nối ống dẫn CI hơn nhiều.</p>

<h4>Demo 2: Chứng minh bắn tốc độ cố định (vegeta) vạch trần cơn khựng 320 ms mà công cụ Đóng giấu sạch</h4>
<p>Trong <code>chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code>, ta dựng endpoint LabFlow <code>GET /api/rooms/availability</code> trên <code>127.0.0.1:19728</code> với độ trễ bình thường <code>6 ms</code>, ngoại trừ đúng một cơn <strong>khựng CSDL / GC kéo dài <code>320 ms</code></strong> tại mốc <code>t = 900 ms</code> trong bài đo dài <code>2,4</code> giây. Ta bắn vào đúng máy chủ đó bằng hai máy phát tải:</p>
<ol>
  <li><strong>Vòng lặp Đóng (<code>c = 12</code>):</strong> Đúng hành vi của <code>wrk -c 12</code>, <code>autocannon -c 12</code>, <code>hey -c 12</code> hay <code>ab -c 12 -k</code>.</li>
  <li><strong>Mở tốc độ cố định (<code>140 req/s</code>):</strong> Đúng hành vi của <code>vegeta attack -rate=140/1s</code>, lưu toàn bộ từng bản ghi thời gian ra tệp <code>chay/perf-5-3-cong-cu-nho/vegeta-style-results.ndjson</code> rồi đọc lại để in biểu đồ tần suất kiểu <code>vegeta report -type=hist[...]</code>!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs (trích đoạn so sánh 2 bộ phát tải)</span>
<span class="tok-comment">// 1) Vòng lặp Đóng (wrk / autocannon / hey mặc định): chờ phản hồi xong mới gửi tiếp</span>
const workers = Array.from({ length: CLOSED_CONCURRENCY }, async () =&gt; {
  while (performance.now() &lt; endAt) {
    const r = await singleRequest(&#39;/api/rooms/availability&#39;);
    records.push(r);
  }
});

<span class="tok-comment">// 2) Mở tốc độ cố định (vegeta attack -rate=140/1s): bắn đều theo nhịp đồng hồ bất kể phản hồi cũ</span>
const intervalMs = 1000 / OPEN_RATE_RPS;
for (let i = 0; i &lt; totalScheduled; i++) {
  const delay = (phaseStartMs + i * intervalMs) - performance.now();
  if (delay &gt; 1) await new Promise((r) =&gt; setTimeout(r, delay));
  inFlight.push(singleRequest(&#39;/api/rooms/availability&#39;).then((res) =&gt; records.push(res)));
}</code></pre>

<p>Chạy Demo 2 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, mục tiêu <code>127.0.0.1:19728</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | Target 127.0.0.1:19728
Server profile: normal=6ms, simulated DB/GC pause=320ms at t=900ms, duration=2400ms

=== CLOSED QUICK TOOL (wrk/autocannon c=12) vs OPEN CONSTANT-RATE (vegeta 140/s) ===
Model / Tool Style              | Reqs |   RPS  | PeakFly |  Mean  |   p50  |   p95   |   p99   |  &gt;=100ms
--------------------------------+------+--------+---------+--------+--------+---------+---------+---------
1. Closed loop (wrk/ac c=12)    | 2953 | 1226.9 |      12 |   9.8ms |   8.0ms |   13.7ms |   18.2ms |       12
2. Open rate (vegeta 140/s)     |  336 |  139.9 |      45 |  29.4ms |   7.5ms |  205.6ms |  299.4ms |       31

=== VEGETA-STYLE HISTOGRAM REPORT (read from vegeta-style-results.ndjson, 336 samples) ===
Bucket           | Count |    Pct | Bar
-----------------+-------+--------+-------------------------
[0, 15ms]        |   271 |  80.7% | ####################
[15ms, 50ms]     |    27 |   8.0% | ##
[50ms, 150ms]    |    14 |   4.2% | #
[150ms, 300ms]   |    21 |   6.3% | ##
[300ms, +Inf]    |     3 |   0.9% | 

=&gt; Why constant-rate (vegeta) caught what closed quick tools masked:
   - During the 320ms pause, closed loop froze at PeakFly=12 (only 12 slow samples out of 2953) -&gt; p95=13.7ms.
   - Open constant-rate kept firing 140 req/s -&gt; PeakFly surged to 45 (31 slow samples) -&gt; p95=205.6ms (15.0x higher!).</div>

<p>Nhìn kỹ Dòng 1 so với Dòng 2 — một bảng kết quả này đủ giải thích vì sao các kỹ sư SRE kỳ cựu luôn cài sẵn <code>vegeta</code> trong máy! Dù vòng lặp Đóng xả lượng tải lớn gần gấp 9 lần (<strong><code>1.226,9 RPS</code></strong> so với <code>139,9 RPS</code> của <code>vegeta</code>), nó vẫn báo <strong><code>p95 = 13,7 ms</code> và <code>p99 = 18,2 ms</code></strong> — hoàn toàn mù trước cơn khựng <code>320 ms</code>! Lý do rất đơn giản: chỉ có đúng <code>12</code> request trên tổng số <code>2.953</code> mẫu (<code>0,41%</code>) dính cơn khựng trong lúc 12 worker ngoan ngoãn đứng chờ! Ngược lại, bộ bắn tốc độ cố định kiểu <code>vegeta</code> dù chỉ chạy êm ái <code>139,9 RPS</code> vẫn giữ nhịp đều đặn: số request đang kẹt trong máy chủ vọt lên <strong><code>PeakFly = 45</code></strong>, phơi bày ngay <strong><code>p95 = 205,6 ms</code> (cao gấp <code>15,0 lần</code>!)</strong> và <strong><code>p99 = 299,4 ms</code></strong>, còn biểu đồ histogram vạch rõ <code>11,4%</code> tổng lượng request bị tràn quá ngưỡng <code>50 ms</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>hey -q</code> (giới hạn nhịp trên TỪNG worker) với <code>vegeta -rate</code> (tổng nhịp toàn đợt bắn).</strong> Trong <code>vegeta</code>, <code>-rate=100/1s</code> nghĩa là <strong>tổng cộng 100 request/giây</strong> cho cả bài đo. Còn trong <code>hey</code>, <code>-c 20 -q 100</code> nghĩa là <strong>100 request/giây TRÊN MỖI WORKER</strong> — nhân lên thành <code>20 &times; 100 = 2.000 req/s</code>! Rất nhiều người mới vô tình bắn tải gấp 20 lần dự định chỉ vì quên phép nhân này của <code>hey</code>. Ngoài ra, khi chạy <code>vegeta</code> tốc độ cao vào một staging chậm, các request bị ùn sẽ mở thêm nhiều goroutine và socket đồng thời: nhớ nâng giới hạn file descriptor (<code>ulimit -n</code>) và đặt <code>-max-workers</code> / <code>-timeout</code> để máy phát tải không tự cạn socket trước máy chủ.</p></div>

<h3>4. Locust: viết kịch bản tải bằng Python — dễ đọc, có Web UI và chạy phân tán</h3>
<p>Tới đây bạn thấy <code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code> và <code>vegeta</code> đều là <strong>công cụ dòng lệnh không giữ trạng thái phiên (stateless)</strong>: rất sướng khi bắn một URL hoặc một danh sách URL cố định, nhưng sẽ cực kỳ gượng ép hoặc bó tay khi mỗi người dùng ảo phải đăng nhập, giữ token JWT riêng, đọc danh sách phòng trống từ JSON trả về rồi gửi lệnh đặt phòng. Nếu đội của bạn đang viết Python — ví dụ backend <strong>FastAPI</strong>, Django, hay dịch vụ suy luận AI/ML — và muốn một công cụ viết kịch bản gọn nhẹ bằng chính Python mà không phải chuyển sang JavaScript (k6) hay Java/Scala (Gatling)? Đó là đất diễn của <strong>Locust</strong>.</p>

<p><em>Lưu ý lộ trình:</em> Phần nền tảng ngôn ngữ Python và xây API với FastAPI sẽ học kỹ ở <a href="/courses/python">Python for Backend &amp; AI</a> và <a href="/courses/fastapi">FastAPI</a> (đang soạn trên web).</p>

<p>Kiến trúc của Locust có 4 điểm mạnh khiến cả đội Python lẫn đội QA đều thích:</p>
<ul>
  <li><strong>Kịch bản viết bằng Python thuần (<code>locustfile.py</code>):</strong> Mỗi người dùng ảo là một lớp Python kế thừa <code>HttpUser</code> (hoặc <code>FastHttpUser</code>). Bạn viết <code>on_start()</code> để đăng nhập, gắn <code>@task(trọng_số)</code> cho từng hành động (vd <code>@task(3)</code> xem phòng vs <code>@task(1)</code> đặt phòng), và đặt thời gian nghỉ giữa các thao tác bằng <code>wait_time = between(1, 3)</code>. Vì là Python thật nên bạn dùng luôn <code>csv</code>, <code>json</code>, <code>faker</code> hay SDK nội bộ của dự án.</li>
  <li><strong>Dùng greenlet <code>gevent</code> nhẹ thay vì luồng hệ điều hành:</strong> Tương tự vòng lặp Netty không chặn của Gatling (Bài 5.2), Locust chạy các coroutine hợp tác (<code>gevent</code> greenlet) nên một tiến trình Python có thể nuôi hàng trăm tới hàng nghìn người dùng ảo mà không tốn RAM cấp phát stack cho từng luồng OS.</li>
  <li><strong><code>HttpUser</code> vs. <code>FastHttpUser</code>:</strong> Lớp <code>HttpUser</code> mặc định bọc thư viện <code>requests</code> quen thuộc — rất dễ viết nhưng tốn CPU của máy phát tải khi đẩy RPS cao. Chỉ cần đổi lớp cha sang <code>FastHttpUser</code> (dựa trên <code>geventhttpclient</code> viết bằng C), thông lượng trên mỗi nhân CPU tăng lên rõ rệt mà code gần như giữ nguyên.</li>
  <li><strong>Vừa có Web UI trực tiếp, vừa chạy Headless cho CI và Phân tán:</strong> Chạy trên máy bằng <code>locust -f locustfile.py</code> sẽ mở giao diện web tại <code>http://127.0.0.1:8089</code> để nhập số người dùng, tốc độ tăng tải và xem đồ thị theo thời gian thực. Đưa vào CI/CD thì thêm <code>--headless --csv=...</code>, và khi 1 nhân Python chạm trần (do giới hạn GIL của Python!), bạn bật chế độ phân tán <code>--master</code> + nhiều tiến trình <code>--worker</code> để tận dụng hết các nhân CPU hoặc nhiều máy.</li>
</ul>

<p>Điểm cần nhớ về mô hình tải: bản chất Locust chạy theo <strong>mô hình Đóng</strong> (<code>N</code> người dùng ảo lặp lại và chờ phản hồi). Đừng nhầm <code>LoadTestShape</code> hay <code>constant_throughput()</code> là mô hình Mở: <code>LoadTestShape</code> chỉ điều khiển số lượng user và tốc độ sinh user theo thời gian, còn <code>constant_throughput()</code> chỉ chặn trần nhịp tối đa của từng user — nếu máy chủ chậm đi, mỗi user vẫn phải chờ phản hồi nên tổng RPS vẫn tụt. Cả hai vẫn là <strong>mô hình Đóng</strong>. Khi cần <strong>mô hình Mở</strong> thực thụ với nhịp đến cố định bất kể máy chủ chậm, hãy dùng <code>constant-arrival-rate</code> của k6 (Bài 4.1) hoặc <code>vegeta</code>.</p>

<p>Dưới đây là một tệp <code>locustfile.py</code> chuẩn mực cho LabFlow (<em>đoạn minh hoạ — không chạy trực tiếp bằng gói <code>locust</code> vì máy soạn chưa cài gói ngoài; kịch bản Python 3 tương đương đã chạy thật với máy chủ LabFlow ở Demo 3 ngay bên dưới</em>):</p>

<pre><code class="language-python"><span class="tok-comment"># locustfile.py — Kịch bản hành trình sinh viên LabFlow trong Locust (minh hoạ)</span>
import random
from locust import FastHttpUser, task, between

class LabFlowStudent(FastHttpUser):
    <span class="tok-comment"># Thời gian nghĩ (think time) thực tế từ 1 đến 3 giây giữa các hành động</span>
    wait_time = between(1, 3)

    def on_start(self):
        <span class="tok-comment"># Chạy 1 lần khi người dùng ảo khởi tạo: đăng nhập và lưu token Bearer</span>
        self.student_id = f&quot;SE18{random.randint(1000, 9999)}&quot;
        res = self.client.post(
            &quot;/api/auth/login&quot;,
            json={&quot;studentId&quot;: self.student_id, &quot;password&quot;: &quot;labflow-demo&quot;},
            name=&quot;POST /api/auth/login&quot;,
        )
        token = res.json().get(&quot;token&quot;, &quot;&quot;) if res.status_code == 200 else &quot;&quot;
        self.auth_headers = {&quot;Authorization&quot;: f&quot;Bearer {token}&quot;}

    @task(3)
    def browse_rooms(self):
        <span class="tok-comment"># 75% hành động: đọc danh sách phòng lab</span>
        self.client.get(&quot;/api/rooms&quot;, headers=self.auth_headers, name=&quot;GET /api/rooms&quot;)

    @task(1)
    def book_slot(self):
        <span class="tok-comment"># 25% hành động: gửi yêu cầu đặt phòng; tách mã nghiệp vụ 409 khỏi lỗi hệ thống 5xx/timeout</span>
        slot_id = f&quot;ROOM-{random.randint(1, 4)}-SLOT-{random.randint(1, 3)}&quot;
        with self.client.post(
            &quot;/api/bookings&quot;,
            json={&quot;slotId&quot;: slot_id, &quot;studentId&quot;: self.student_id},
            headers=self.auth_headers,
            name=&quot;POST /api/bookings&quot;,
            catch_response=True,
        ) as resp:
            if resp.status_code in (201, 409):
                <span class="tok-comment"># 201 = đặt thành công, 409 = từ chối nghiệp vụ đúng khi slot đã kín (đếm riêng với 5xx)</span>
                resp.success()
            else:
                resp.failure(f&quot;System error status {resp.status_code}&quot;)</code></pre>

<p>Và hai cách chạy lệnh Locust thường gặp nhất trong dự án Python thật (<em>đoạn minh hoạ — không chạy trong bài</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Chạy không giao diện (headless) trong CI: 50 người dùng, tăng 10/giây, chạy 60 giây, xuất CSV</span>
locust -f locustfile.py --host=http://127.0.0.1:19729 --headless -u 50 -r 10 -t 60s --csv=results/labflow

<span class="tok-comment"># 2) Chạy đa nhân trên 1 máy hoặc phân tán nhiều máy (1 master + nhiều worker vượt qua GIL)</span>
locust -f locustfile.py --master --host=http://127.0.0.1:19729 --web-host=127.0.0.1
locust -f locustfile.py --worker --master-host=127.0.0.1</code></pre>

<p>Chú ý cờ <code>--web-host=127.0.0.1</code> ở lệnh <code>--master</code> — ở Mục 6 ta sẽ thấy vì sao quên cờ này trên máy chủ cloud là một lỗ hổng bảo mật cực kỳ nguy hiểm!</p>

<h3>5. Dùng cho vi đo, không cho kịch bản: ranh giới sống còn (Demo 3)</h3>
<p>Đây là ranh giới kỹ thuật quan trọng nhất cả bài: <strong><code>wrk</code>, <code>autocannon</code>, <code>hey</code> và <code>vegeta</code> là kính hiển vi để vi đo MỘT endpoint, KHÔNG PHẢI buổi tổng duyệt cho cả sản phẩm.</strong></p>

<p>Vì sao? Bởi hệ thống thật hiếm khi sập khi từng endpoint đứng một mình — nó sập ở <strong>tương tác giữa các endpoint</strong>: cạn connection pool vì lệnh ghi chậm, bão hoà CPU/đĩa I/O dùng chung, khoá <code>ACCESS EXCLUSIVE</code> khi chạy DDL, xoá cache dây chuyền khi có <code>POST</code>/<code>PUT</code>, và chi phí middleware xác thực. Nếu bạn chỉ chĩa <code>ab</code> hoặc <code>wrk</code> vào <code>GET /api/rooms</code> riêng lẻ, bạn chỉ đo một nhánh đọc sạch bóng không tranh chấp tài nguyên chung, không đăng nhập. Mọi con số trông mượt như lụa — cho tới 07:00 sáng ngày mở đăng ký khi 25% sinh viên đồng loạt bấm nút <em>Đặt phòng</em>!</p>

<h4>Demo 3: Công cụ vi đo một endpoint (<code>ab</code>) vs. Kịch bản nhiều bước Python 3 kiểu Locust</h4>
<p>Trong <code>chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code> và <code>chay/perf-5-3-cong-cu-nho/locust_sim.py</code>, ta dựng một API LabFlow mini có trạng thái trên <code>127.0.0.1:19729</code> gồm 3 route dùng chung bảng đặt phòng trong bộ nhớ và một <strong>mutex giả lập trong ứng dụng</strong> (<code>18 ms</code> mỗi lượt đặt phòng) cố tình bắt <code>GET /api/rooms</code> chờ khi đang có lệnh ghi để minh hoạ gọn tác động chéo giữa đọc và ghi. <em>Lưu ý cực quan trọng về CSDL:</em> <strong>PostgreSQL KHÔNG tự hành xử như vậy</strong> — nhờ MVCC, câu lệnh <code>SELECT</code> thường trong PostgreSQL không bị khoá dòng hay transaction ghi chặn. Ngoài đời trên PostgreSQL, đọc bị chậm khi ghi nhiều thường do <strong>cạn connection pool</strong>, <strong>bão hoà CPU/IO</strong>, hoặc <strong>khoá <code>ACCESS EXCLUSIVE</code></strong> từ DDL (như <code>ALTER TABLE</code>, <code>VACUUM FULL</code>). Mutex trong demo chỉ là mô phỏng gọn hiện tượng nhiễu chéo đó:</p>
<ul>
  <li><strong>Test A (Vi đo một endpoint bằng công cụ nhanh):</strong> Làm ấm V8 JIT và socket (<code>2.000</code> request), rồi chạy thật <code>ab -n 70000 -c 16 -k</code> thẳng vào <code>GET /api/rooms</code> trong <strong>3 lượt (&ge;10 giây mỗi lượt)</strong> và lấy trung vị. Không đăng nhập, không ghi dữ liệu.</li>
  <li><strong>Test B (Kịch bản có trạng thái viết bằng Python 3 kiểu Locust):</strong> Khởi chạy <code>16</code> người dùng ảo Python trong <code>locust_sim.py</code> trong <strong>&ge;10 giây</strong> (dùng toàn bộ thư viện chuẩn Python 3 nên chạy ngay không cần <code>pip install</code>!). Mỗi người dùng chạy <code>on_start()</code> gọi <code>POST /api/auth/login</code> lấy token Bearer thật, rồi vào vòng lặp có trọng số — <strong>75% <code>GET /api/rooms</code></strong> (<code>@task(3)</code>) và <strong>25% <code>POST /api/bookings</code></strong> (<code>@task(1)</code>) — kèm thời gian nghỉ <code>between(0.015, 0.035)</code> và in bảng thống kê từng endpoint đúng phong cách Locust!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># chay/perf-5-3-cong-cu-nho/locust_sim.py (trích đoạn người dùng ảo Python)</span>
<span class="tok-comment"># on_start: đăng nhập một lần cho mỗi user và lưu token Bearer của phiên</span>
status, raw, ms = timed_req(&quot;POST&quot;, &quot;/api/auth/login&quot;, body=login_payload, headers={&quot;Content-Type&quot;: &quot;application/json&quot;})
token = json.loads(raw.decode(&quot;utf-8&quot;)).get(&quot;token&quot;, &quot;&quot;) if status == 200 else &quot;&quot;
auth_headers = {&quot;Authorization&quot;: f&quot;Bearer {token}&quot;, &quot;Content-Type&quot;: &quot;application/json&quot;}

<span class="tok-comment"># Vòng lặp tác vụ có trọng số: @task(3) GET /api/rooms so với @task(1) POST /api/bookings</span>
while time.perf_counter() &lt; stop_at:
    if rng.randint(1, 4) &lt;= 3:
        st, _, lat = timed_req(&quot;GET&quot;, &quot;/api/rooms&quot;, headers=auth_headers)
        events.append((&quot;GET /api/rooms&quot;, st, lat))
    else:
        slot_id = f&quot;ROOM-{rng.randint(1, 4)}-SLOT-{rng.randint(1, 3)}&quot;
        payload = json.dumps({&quot;slotId&quot;: slot_id, &quot;studentId&quot;: f&quot;SE18{user_id:04d}&quot;})
        st, _, lat = timed_req(&quot;POST&quot;, &quot;/api/bookings&quot;, body=payload, headers=auth_headers)
        events.append((&quot;POST /api/bookings&quot;, st, lat))
    time.sleep(rng.uniform(0.015, 0.035))</code></pre>

<p>Chạy Demo 3 trên máy của bạn (cần Node 22+, Python 3 và <code>ab</code>; chạy khoảng 1 phút cho 3 lượt Test A + Test B):</p>
<pre><code class="language-bash">node chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, Python 3.15.2, mục tiêu <code>127.0.0.1:19729</code>, Test A lấy trung vị 3 lượt &ge;10 giây + Test B <code>10,59 giây</code> — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Python 3.15.2 | Target 127.0.0.1:19729

=== TEST A: SINGLE-ENDPOINT MICRO-BENCHMARK (ab -n 70000 -c 16 -k /api/rooms, 3 runs &gt;=10s, median) ===
GET /api/rooms (read-only) -&gt; 4612.9 Req/s | Time=15.18s | Mean=3.47ms | p50=3ms | p95=7ms | p99=12ms | Non-2xx=0
Per-run RPS (duration)     : 4712.3 (14.86s) | 4612.9 (15.18s) | 4297.9 (16.29s)

=== TEST B: PYTHON LOCUST-STYLE STATEFUL JOURNEY (16 users, 10.59s | on_start login + @task(3) GET + @task(1) POST) ===
Name                   | Reqs | 409(biz)       | 5xx/Err |   Avg  |   p50  |   p95  |   p99  |  Req/s
-----------------------+------+----------------+---------+--------+--------+--------+--------+-------
POST /api/auth/login   |   16 |     0 (  0.0%) |       0 |  14.9ms |  14.8ms |  15.6ms |  15.6ms |    1.5
GET /api/rooms         | 1590 |     0 (  0.0%) |       0 |  41.0ms |  36.4ms |  96.7ms | 125.2ms |  150.1
POST /api/bookings     |  547 |   272 ( 49.7%) |       0 |  60.9ms |  56.8ms | 117.2ms | 146.9ms |   51.6
-----------------------+------+----------------+---------+--------+--------+--------+--------+-------
Aggregated             | 2153 |   272 ( 12.6%) |       0 |  45.9ms |  41.9ms | 104.1ms | 131.5ms |  203.3

=&gt; Why single-endpoint quick tools miss stateful interactions:
   - Test A (ab on GET /api/rooms alone, median of 3 runs &gt;=10s) looked spotless: Mean=3.47ms, p95=7ms (ab rounds percentiles to integer ms), Non-2xx=0.
   - Test B (Python Locust-style journey &gt;=10s with login + 25% POST /api/bookings) exposed BOTH app-mutex read/write contention slowing GET /api/rooms AND expected 409 Conflict business rejections (tracked separately from 5xx/timeout errors).</div>

<p>So sánh thật kỹ Test A và Test B — đây là bài học cốt lõi của Mục 5:</p>
<ul>
  <li>Ở <strong>Test A</strong>, <code>ab</code> bắn riêng <code>GET /api/rooms</code> qua 3 lượt đã làm ấm (&ge;10 giây mỗi lượt, 70.000 request/lượt) và trả về trung vị đẹp như mơ: <strong><code>4.612,9 Req/s</code>, <code>Mean = 3,47 ms</code>, <code>p95 = 7 ms</code>, <code>p99 = 12 ms</code>, <code>Non-2xx = 0</code></strong>.</li>
  <li>Ở <strong>Test B</strong> (<code>10,59 giây</code>, <code>1.590</code> lượt đọc), chính <code>GET /api/rooms</code> đó — dù chỉ chạy ở mức <code>150,1 Req/s</code> (thấp hơn <strong>30,7 lần</strong>!) — đã chứng kiến <strong>độ trễ trung bình tăng <code>11,8 lần</code> (<code>3,47 ms &rarr; 41,0 ms</code>)</strong>, <strong><code>p95</code> nhảy khoảng <code>~14 lần</code> (<code>7 ms &rarr; 96,7 ms</code></strong>; ghi xấp xỉ vì <code>ab</code> làm tròn phân vị ra mili-giây nguyên), và <strong><code>p99</code> lên <code>125,2 ms</code></strong> (từ <code>12 ms</code>) vì có <code>25%</code> người dùng đồng thời gọi <code>POST /api/bookings</code> đi qua mutex giả lập trong ứng dụng! (Nhắc lại: PostgreSQL dùng MVCC nên <code>SELECT</code> thường không bị khoá dòng chặn; ngoài đời, đọc chậm vì ghi trên PostgreSQL chủ yếu do cạn connection pool, bão hoà CPU/IO hoặc khoá <code>ACCESS EXCLUSIVE</code> của DDL.)</li>
  <li>Nhìn kỹ hai cột trạng thái tách biệt của <code>POST /api/bookings</code>: <strong><code>272/547 (49,7%)</code> <code>409 Conflict</code></strong> so với <strong><code>0</code> <code>5xx/Err</code></strong>. Vì sao <code>49,7%</code> trả <code>409</code>? Bởi demo cố ý chỉ có <strong>12 slot</strong>, mỗi slot giữ <code>250 ms</code>. Đó là <strong>phản hồi nghiệp vụ đúng</strong> khi slot đã có người đặt — <strong>KHÔNG phải lỗi hệ thống hay nút thắt hạ tầng</strong>! Khi đo tải thật, bạn phải luôn <strong>đếm <code>409</code> nghiệp vụ riêng với lỗi <code>5xx</code>/timeout</strong> (đúng như hai cột <code>409(biz)</code> và <code>5xx/Err</code> ở bảng trên) để không báo động giả, đồng thời vẫn kiểm tra được trọn nhánh ghi mà lệnh <code>wrk</code>/<code>autocannon</code>/<code>hey</code> bắn riêng <code>GET /api/rooms</code> chẳng bao giờ chạm tới.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chốt "hệ thống chịu tải tốt" chỉ dựa vào một lần chạy <code>wrk</code> hoặc <code>autocannon</code> 10 giây.</strong> Câu nói <em>"API bên em chịu được 5.000 RPS vì em vừa bắn <code>wrk</code> vào <code>/api/rooms</code> ra 5.000 RPS"</em> là một trong những sai lầm đắt giá nhất của dev mới vào nghề. Công cụ dòng lệnh nhanh chỉ trả lời <strong>câu hỏi vi mô</strong> (<em>"Hàm này sửa xong có nhanh hơn trước không?"</em>, <em>"Bật keep-alive ở nginx có giảm độ trễ không?"</em>). Chúng KHÔNG chứng minh kích thước connection pool, dư địa CPU/IO khi trộn đọc–ghi, middleware xác thực, xoá cache hay nhánh xử lý tranh chấp đặt chỗ có sống sót nổi trước người dùng thật hay không. Luôn chuyển sang kiểm thử kịch bản nhiều bước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>, k6, Gatling hoặc Locust) trước khi ký duyệt phát hành.</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế với <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose gồm Next.js + Express + PostgreSQL + Redis trên một VPS 6 GB RAM), công cụ nhanh như <code>autocannon</code> hay <code>hey</code> cực kỳ tiện trên máy cá nhân để kiểm trước/sau một đợt tối ưu route Express trong 10 giây hoặc kiểm chứng cấu hình keep-alive của nginx (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>). Tuyệt đối không chạy <code>wrk</code> hay <code>vegeta</code> <em>ngay bên trong</em> chiếc VPS 6 GB đó (nhớ bài học build Next.js song song từng bị nhân Linux giết OOM <code>exit 137</code>!) và không bắn thẳng vào tên miền Cloudflare production khi chưa có kế hoạch. Cũng nhớ bài học kiểm mã trạng thái HTTP: ngày 02/07/2026, production chạy nhầm bản build cũ (dựng dở) không gắn route <code>/api/v1/gifs</code> nên trả <code>404</code>, dẫn tới việc thêm cửa kiểm smoke-test sau deploy chặn <code>404</code> (sự cố 02/07/2026 là sự cố deploy/smoke-test, không phải sự cố đo tải — nhưng nguyên tắc luôn soi mã trạng thái thì bắt buộc như nhau khi vi đo).</p></div>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống "Nếu… thì sao?" bạn chắc chắn sẽ gặp</h4>
<ol>
  <li><strong>Nếu bạn chạy <code>hey</code> hoặc <code>wrk</code> vào <code>GET /api/rooms/1</code> với đúng một ID cố định thì sao?</strong> Sau đúng request đầu tiên, dòng dữ liệu đó nằm ấm sẵn trong bộ đệm PostgreSQL và Redis. Công cụ của bạn đang đo một <strong>tỉ lệ trúng cache giả 100%</strong>, che khuất hoàn toàn chi phí quét chỉ mục hay đọc đĩa mà hàng nghìn sinh viên thật phải chịu khi tra cứu các phòng khác nhau. Ngay cả khi vi đo bằng <code>vegeta</code>, hãy xoay vòng nhiều ID trong tệp <code>targets.txt</code>!</li>
  <li><strong>Nếu bạn chạy <code>wrk -t12 -c400 -d30s</code> ngay trên chính laptop hoặc VPS đang chạy Express thì sao?</strong> 12 luồng C của <code>wrk</code> sẽ giành sạch nhân CPU của Node.js và PostgreSQL, làm chính máy chủ bị đo chậm đi một cách giả tạo — còn trên VPS 6 GB thì tải nặng rất dễ kích hoạt OOM killer (<code>exit 137</code>). Như đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, mọi phép đo nghiêm túc đều phải tách riêng máy phát tải khỏi máy bị đo.</li>
  <li><strong>Nếu một endpoint backend mất 110 giây khi gặp đợt tải <code>vegeta</code> phía sau Cloudflare thì sao?</strong> Trên <code>cuongthai.com</code>, Cloudflare cắt các request chờ quá ~100–125 giây bằng mã lỗi <code>524</code>. Nếu bạn chỉ vi đo Express trên <code>127.0.0.1</code> bằng <code>autocannon</code> (đi tắt bỏ qua nginx và Cloudflare), bạn sẽ không bao giờ thấy chuỗi timeout của proxy cho tới khi người dùng thật gặp lỗi.</li>
</ol>

<h4>Sự cố thật: những ngày mở cửa quá tải và kỷ luật vận hành</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster đợt bán trước vé Eras Tour (15/11/2022):</strong> Cả hai đều là ví dụ nổi tiếng về việc lưu lượng thật vượt ngưỡng chịu tải — HealthCare.gov gặp sự cố nặng ngay khi mở ngày 01/10/2013, còn đợt mở bán trước vé Taylor Swift Eras Tour của Ticketmaster ngày 15/11/2022 bị quá tải lớn (nêu định tính đúng theo nguồn đã kiểm của khoá, không bịa con số hay suy diễn nguyên nhân nội bộ). Điều này nhắc rằng chuẩn bị cho ngày ra mắt đòi hỏi kiểm thử tải sát hành trình thật thay vì chỉ đo rời từng endpoint.</li>
  <li><strong><code>cuongthai.com</code> (02/07/2026 &amp; 10/10/2026):</strong> Ngày 02/07/2026, production chạy một bản build cũ (dựng dở) không gắn route <code>/api/v1/gifs</code> nên trả <code>404</code>, hệ quả là thêm smoke-test sau deploy chặn <code>404</code> (nói rõ: 02/07/2026 là <strong>sự cố deploy/smoke-test, không phải sự cố đo tải</strong>). Còn ngày 10/10/2026, chạy mã dev/test dùng nhầm khoá production đã đổ <code>98</code> tệp rác lên bucket R2 thật và gửi email thật ra ngoài — lời nhắc nhở rằng ngay cả một lệnh CLI chạy nhanh cũng phải chỉ trỏ vào <code>127.0.0.1</code> hoặc staging hộp cát cô lập!</li>
</ul>

<h4>Góc kẻ xấu: công cụ nhanh bị lợi dụng thế nào (và cách phòng)</h4>
<ul>
  <li><strong>Mở hớ giao diện Web UI của Locust (<code>:8089</code>) = khẩu pháo DDoS miễn phí cho kẻ xấu:</strong> Mặc định, lệnh <code>locust</code> mở cổng <code>8089</code> với <strong>không mật khẩu, không xác thực</strong>. Nếu một thực tập sinh bật Locust master trên máy ảo cloud và để cổng <code>8089</code> lắng nghe trên <code>0.0.0.0</code>, bot quét IP của kẻ xấu có thể tìm ra chỉ sau vài phút, gõ URL nạn nhân bất kỳ vào ô Host và mượn chính cụm máy của bạn để bắn HTTP flood! <em>Cách phòng:</em> Luôn gắn cờ <code>--web-host=127.0.0.1</code> rồi đi qua đường hầm SSH, khoá tường lửa chỉ cho phép IP VPN nội bộ, và tắt máy phát tải ngay sau khi đo xong. Tương tự, tuyệt đối không chĩa <code>wrk</code> hay <code>vegeta</code> vào tên miền không thuộc quyền sở hữu hoặc chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>) — trong mắt Cloudflare hay nhà mạng, một đợt <code>vegeta</code> không báo trước giống hệt một cuộc tấn công DDoS tầng ứng dụng (bạn sẽ học kỹ cách phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Lộ JWT và API key qua lịch sử shell &amp; tệp mục tiêu:</strong> Gõ <code>wrk -H &quot;Authorization: Bearer eyJ...&quot;</code> hoặc commit tệp <code>targets.txt</code> của <code>vegeta</code> chứa token thật sẽ lưu khoá dạng chữ rõ trong <code>~/.zsh_history</code>, log terminal hoặc lịch sử Git. <em>Cách phòng:</em> Chỉ dùng token tài khoản test riêng của môi trường staging, truyền bí mật qua biến môi trường hoặc tệp tạm không theo dõi bởi Git rồi xoá ngay sau khi đo, đồng thời nắm vững nguyên tắc bảo vệ bí mật ở <a href="/courses/web-security">Web Security</a>.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Trong đội ngũ kỹ thuật thực tế (và kỳ thực tập OJT sắp tới của Cường ở FPT Software), các công cụ nhanh và bộ kịch bản lớn không loại trừ nhau — chúng phối hợp theo đúng 4 nhịp:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vi đo A/B cục bộ trước khi tạo PR (10–15 giây mỗi lượt)</div><div class="lz-nsub">Khi tối ưu một endpoint nóng, hàm nén JSON hay lớp cache, dev chạy <code>autocannon</code>, <code>hey</code> hoặc <code>ab -k</code> trước và sau khi sửa trên máy cá nhân (lặp &ge;3 lần), rồi dán bảng chênh lệch RPS + độ trễ đuôi (<code>p97.5</code>/<code>p99</code> ở <code>autocannon</code>, hoặc <code>p95</code>/<code>p99</code> ở <code>hey</code>/<code>ab</code>) thẳng vào mô tả PR và <code>perf-log.md</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra nhịp cố định trên staging (30–60 giây)</div><div class="lz-nsub">Khi nghi ngờ một endpoint bị vọt đuôi do GC pause, timeout proxy hay checkpoint CSDL, kỹ sư SRE bắn <code>vegeta attack -rate=...</code> vào staging (có báo trước cho nhóm) rồi đính kèm tệp biểu đồ HTML <code>vegeta plot</code> vào ticket điều tra.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kịch bản nhiều bước &amp; chốt chặn SLO trên CI</div><div class="lz-nsub">Chốt duyệt phát hành KHÔNG BAO GIỜ chỉ dựa vào lệnh vi đo một endpoint. Đội Node/Go chạy k6 (Ch. 3–4), đội Spring Boot chạy Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>), đội QA doanh nghiệp chạy JMeter (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>), còn đội Python/AI chạy Locust headless có đăng nhập, trộn đọc/ghi và ngưỡng đạt/không đạt lấy từ SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chọn công cụ có hệ thống &amp; chống thoái lui</div><div class="lz-nsub">Ngay bài sau (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a>), bạn sẽ có bảng quyết định chọn công cụ cho từng đội, thực hành tổng hợp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>, và tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a> sẽ biết cách đưa micro-benchmark vào CI chống thoái lui hiệu năng.</div></div></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Em vừa tối ưu một endpoint Express và muốn kiểm tra nhanh trước khi đẩy PR. Em dùng công cụ nào và phải nhìn hai con số nào đầu tiên?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em sẽ dùng một công cụ CLI nhanh như <code>autocannon</code>, <code>hey</code> hoặc <code>ab -k</code> đo trước và sau khi sửa trên localhost (sau lượt làm ấm, chạy &ge;10 giây mỗi lượt và lặp vài lần). Đầu tiên em kiểm tra <strong>bảng mã trạng thái / số lượng Non-2xx</strong> để chắc chắn mình không đo nhầm lỗi <code>401</code>/<code>404</code>/<code>429</code> trả về siêu nhanh; thứ hai em so sánh <strong>độ trễ đuôi — <code>p97.5</code>/<code>p99</code> ở <code>autocannon</code> (vì <code>autocannon</code> không báo <code>p95</code>) hoặc <code>p95</code>/<code>p99</code> ở <code>hey</code>/<code>ab -k</code> — cùng RPS</strong> chứ không chỉ nhìn thời gian trung bình.</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vì sao em phải nhấn mạnh <code>ab -k</code> thay vì gõ <code>ab</code> thường?" &rarr; Vì <code>ab</code> tắt HTTP Keep-Alive mặc định, làm mỗi request mở một kết nối TCP mới và cộng thêm chi phí thiết lập/đóng kết nối ở từng lượt gọi (như Demo 1 đo được: 85.000 vs 20 kết nối TCP mới, cộng ~0,59 ms trung bình trên loopback và lớn hơn nhiều qua TLS/WAN).</li>
      <li><em>Lỗi hay gặp:</em> Chỉ đọc mỗi con số RPS cao mà quên kiểm tra mã lỗi, quên làm ấm hoặc quên Keep-Alive — hoặc nói sẽ so <code>p95</code> bằng <code>autocannon</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 năm] "Đồng nghiệp chạy <code>wrk -t4 -c50 -d30s</code> vào <code>GET /api/rooms</code>, thấy 4.000 RPS và <code>p99 = 10 ms</code> rồi báo hệ thống đã sẵn sàng cho ngày cao điểm. Bạn phản biện thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Có ba lỗ hổng lớn: (1) <code>wrk</code> chạy theo <strong>mô hình Đóng</strong>, nên nếu máy chủ bị khựng ngắn thì worker tự dừng chờ và dính coordinated omission, giấu mất đuôi độ trễ; (2) bài đo chỉ bắn một endpoint đọc đơn lẻ, hoàn toàn bỏ qua luồng xác thực và áp lực tài nguyên chung khi trộn đọc/ghi như cạn connection pool hay CPU/IO (như Demo 3 với mutex giả lập trong ứng dụng: thêm 25% ghi làm độ trễ trung bình nhánh đọc tăng 11,8 lần, <code>p95</code> nhảy khoảng ~14 lần và đi qua nhánh phản hồi nghiệp vụ <code>409 Conflict</code>); (3) một URL cố định dễ đo trúng 100% cache nóng giả.</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu vẫn muốn dùng CLI nhanh trên một endpoint đó nhưng không bị coordinated omission thì đổi sang công cụ nào?" &rarr; Đổi sang <code>vegeta attack -rate=...</code> (hoặc <code>./wrk -R...</code> dùng binary biên dịch từ <code>wrk2</code>). <code>vegeta</code> cứ đúng lịch là gửi (mô hình Mở); <code>wrk2</code> vẫn giữ số kết nối cố định nhưng tính độ trễ từ thời điểm đáng lẽ phải gửi, nên cú khựng vẫn lộ ra.</li>
      <li><em>Lỗi hay gặp:</em> Chê "wrk dở/sai" một cách cảm tính thay vì chỉ rõ ranh giới giữa vi đo mô hình Đóng và kiểm thử kịch bản/mô hình Mở.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 năm] "So sánh <code>vegeta</code> và <code>Locust</code>. Khi nào bạn chọn công cụ này thay vì công cụ kia?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>vegeta</code> là công cụ dòng lệnh Go chuyên cho <strong>bắn tốc độ cố định không trạng thái (mô hình Mở)</strong> theo triết lý ống dẫn Unix (<code>attack | report | plot</code>) — chọn khi cần tạo áp lực đúng mức RPS lên một hoặc vài endpoint để soi đuôi độ trễ và xuất histogram nhanh. <code>Locust</code> là <strong>khung kịch bản viết bằng Python</strong> chạy trên <code>gevent</code> — chọn khi đội Python/FastAPI/AI cần hành trình người dùng nhiều bước giữ phiên (đăng nhập &rarr; lưu token &rarr; tác vụ đọc/ghi có trọng số), tự sinh dữ liệu bằng thư viện Python, có Web UI trực quan hoặc mở rộng nhiều worker phân tán.</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu máy phát tải Locust bị chạm trần CPU ở 1 nhân thì bạn xử lý ra sao?" &rarr; Do GIL của Python và chi phí của thư viện <code>requests</code>, em đổi từ <code>HttpUser</code> sang <code>FastHttpUser</code> (nền C <code>geventhttpclient</code>) và chạy mô hình phân tán <code>--master</code> + nhiều tiến trình <code>--worker</code> (mỗi nhân CPU một worker).</li>
      <li><em>Lỗi hay gặp:</em> Tưởng Locust chỉ là công cụ bắn 1 URL như <code>wrk</code> hoặc tưởng Locust tạo 1 OS thread cho mỗi người dùng ảo thay vì <code>gevent</code> greenlet.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ năm] "Một dev gửi ảnh chụp <code>autocannon -c 100 -p 10</code> khoe API đạt 60.000 RPS, nhưng phép đo <code>vegeta -rate=2000/1s</code> của bạn trên staging lại báo <code>p99 = 450 ms</code>. Bạn giải thích hai con số trái ngược này thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, cờ <code>-p 10</code> bật HTTP/1.1 pipelining (gửi dồn 10 request một mạch trên mỗi socket không chờ trả lời) — hành vi mà trình duyệt thật không dùng, làm gộp chi phí syscall/mạng và thổi phồng RPS ảo. Thứ hai, <code>autocannon</code> là mô hình Đóng và thường chạy qua loopback trúng cache nóng, còn <code>vegeta</code> ép nhịp Mở thật nên mọi cơn khựng GC, checkpoint CSDL hay tắc pool đều xếp hàng ngay lập tức và phơi bày độ trễ đuôi thật. Ngoài ra cần kiểm lại mã lỗi, tầng proxy (nginx/TLS) và độ đa dạng dữ liệu giữa hai lần đo.</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Làm sao để đội vẫn tận dụng công cụ vi đo nhanh mà không làm quản lý hiểu lầm năng lực chịu tải?" &rarr; Quy định rõ công cụ nhanh chỉ dùng báo cáo <em>tỉ lệ cải thiện tương đối trước/sau của một endpoint</em> trên cùng cấu hình, không bao giờ dùng để cam kết năng lực production; mọi con số capacity planning đều phải đi qua kịch bản đầy đủ mô hình Mở.</li>
      <li><em>Lỗi hay gặp:</em> Đổ lỗi cho "vegeta viết bằng Go chậm hơn Node.js" thay vì bóc tách pipelining và khác biệt mô hình Đóng vs. Mở.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy Demo 1 và thử tăng kích thước dữ liệu:</strong> Chạy <code>node chay/perf-5-3-cong-cu-nho/01-quick-ab-vs-keepalive-before-after.mjs</code> (mất khoảng 2,5–3,5 phút ở cấu hình mặc định <code>ROOM_COUNT = 450</code>). Ghi lại cột <code>NewTCP</code> và tỉ lệ tăng tốc <code>BEFORE</code> &rarr; <code>AFTER</code>. Sau đó thử tăng tạm hằng số <code>ROOM_COUNT</code> từ <code>450</code> lên <code>1200</code> rồi đo lại: <strong>thời gian chạy dự kiến sẽ mất vài phút</strong> (khoảng 4–5 phút trên máy nhanh, lâu hơn trên laptop chậm hơn; hẹn giờ tự tắt của script đã nâng lên <code>900.000 ms</code> / 15 phút để không bị ngắt giữa chừng). Quan sát mức chênh lệch giữa bản pre-serialized <code>Buffer</code> và <code>JSON.stringify()</code> mỗi request giãn rộng ra bao nhiêu khi payload lớn hơn! (Nhớ trả lại <code>ROOM_COUNT = 450</code> sau khi thử.)</li>
  <li><strong>Chạy Demo 2 và tăng nhịp bắn mô hình Mở:</strong> Chạy <code>node chay/perf-5-3-cong-cu-nho/02-closed-wrk-vs-open-vegeta.mjs</code>, mở xem 5 dòng đầu của tệp <code>chay/perf-5-3-cong-cu-nho/vegeta-style-results.ndjson</code> vừa sinh ra, rồi thử tăng <code>OPEN_RATE_RPS</code> từ <code>140</code> lên <code>260</code> (hoặc tăng <code>HICCUP_DURATION_MS</code> từ <code>320</code> lên <code>500</code>) để tận mắt thấy <code>PeakFly</code> và cột <code>[300ms, +Inf]</code> phình lên trong khi vòng lặp Đóng vẫn "bình chân như vại".</li>
  <li><strong>Chạy Demo 3 và đổi tỉ lệ đọc/ghi trong Python:</strong> Chạy <code>node chay/perf-5-3-cong-cu-nho/03-microbench-vs-python-locust-journey.mjs</code>. Mở tệp <code>chay/perf-5-3-cong-cu-nho/locust_sim.py</code> để đọc cách viết <code>on_start</code> đăng nhập, trọng số tác vụ (<code>rng.randint(1, 4) &lt;= 3</code>), cách tách riêng <code>409(biz)</code> khỏi <code>5xx/Err</code> và thời gian nghỉ. Thử nâng số người dùng truyền vào <code>locust_sim.py</code> lên <code>24</code> rồi so sánh <code>p95</code> của <code>GET /api/rooms</code> và tỉ lệ <code>409(biz)</code> của <code>POST /api/bookings</code>.</li>
  <li><strong>Ghi sổ đo vào <code>perf-log.md</code>:</strong> Nối thêm mục <em>Bài 5.3</em> vào tệp <code>perf-log.md</code> xuyên suốt khoá (tạo từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>), ghi gọn: (a) mức giảm socket TCP &amp; hệ số tăng tốc trước/sau của Demo 1, (b) tỉ lệ chênh lệch <code>p95</code> Đóng vs. Mở của Demo 2, và (c) mức nhảy <code>p95</code> của <code>GET /api/rooms</code> giữa Test A (<code>ab</code>) và Test B (Python <code>locust_sim.py</code>) ở Demo 3.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script kết thúc với mã thoát <code>0</code>, Demo 1 chạy đủ 3 vòng &ge;10 giây mỗi chế độ, tệp <code>vegeta-style-results.ndjson</code> có đủ 336 dòng JSON thời gian đo, Demo 3 chạy đủ Test A (3 lượt &ge;10 giây) lẫn bảng Test B chạy bằng Python 3 (&ge;10 giây) tách rõ <code>409(biz)</code> với <code>5xx/Err = 0</code>, và <code>perf-log.md</code> đã ghi đủ 3 bảng tóm tắt số đo của máy bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Micro-benchmark (vi đo)</span><span class="v">Phép đo ngắn, cô lập một endpoint, một hàm hay một cấu hình proxy (5–15 giây) để so trước/sau cực nhanh — không dùng chứng minh sức chịu tải toàn hệ thống.</span></div>
<div class="kv"><span class="k">HTTP Keep-Alive (giữ kết nối)</span><span class="v">Tái sử dụng kết nối TCP đã mở cho nhiều request HTTP liên tiếp thay vì bắt tay TCP 3 bước lại từ đầu (cần cờ <code>-k</code> ở <code>ab</code>; bật sẵn ở <code>wrk</code>/<code>autocannon</code>/<code>hey</code>).</span></div>
<div class="kv"><span class="k">HTTP Pipelining (xếp ống HTTP/1.1, <code>-p</code>)</span><span class="v">Gửi dồn nhiều request HTTP/1.1 liên tiếp trên một socket không đợi phản hồi; trình duyệt thật đã tắt nên dùng <code>autocannon -p 10</code> tạo ra RPS cao giả tạo.</span></div>
<div class="kv"><span class="k">Constant-rate attack (bắn tốc độ cố định · mô hình Mở)</span><span class="v">Gửi request đều đặn đúng theo đồng hồ (vd <code>vegeta -rate=140/1s</code>) bất kể phản hồi chậm, giúp tránh coordinated omission khi máy chủ khựng.</span></div>
<div class="kv"><span class="k">Unix pipe workflow (luồng ống dẫn Unix)</span><span class="v">Nối các lệnh đơn nhiệm qua đầu vào/ra chuẩn — vd <code>targets | vegeta attack | vegeta report</code> — để một lần đo xuất được nhiều báo cáo và biểu đồ.</span></div>
<div class="kv"><span class="k">Greenlet (<code>gevent</code> · luồng nhẹ hợp tác)</span><span class="v">Coroutine nhẹ mà Locust dùng trong Python để một tiến trình chạy đồng thời hàng trăm người dùng ảo mà không cần tạo 1 luồng hệ điều hành mỗi người.</span></div>
<div class="kv"><span class="k">FastHttpUser (client HTTP tốc độ cao của Locust)</span><span class="v">Lớp người dùng nền C (<code>geventhttpclient</code>) trong Locust cho thông lượng trên mỗi nhân CPU cao hơn nhiều so với <code>HttpUser</code> mặc định dựa trên <code>requests</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Công cụ dòng lệnh nhanh (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>)</strong> là chiếc đồng hồ bấm giờ cầm tay: cực hợp để chứng minh một đợt tối ưu đơn endpoint qua nhiều lượt chạy ổn định &ge;10 giây (Demo 1: tăng trung vị <code>5,06 lần</code> nhờ pre-serialize), miễn là bật Keep-Alive (<code>ab -k</code>), giữ <code>-p 1</code> thực tế, đọc <code>p97.5</code>/<code>p99</code> ở <code>autocannon</code> và luôn kiểm cột <code>Non-2xx</code>.</li>
  <li><strong>Công cụ nhanh mô hình Đóng giấu mất cơn khựng máy chủ:</strong> vì worker dừng chờ khi máy chủ chậm, coordinated omission có thể xoá sạch cơn khựng <code>320 ms</code> khỏi cả <code>p99</code> (Demo 2: Đóng <code>p95 = 13,7 ms</code> vs. nhịp cố định <code>p95 = 205,6 ms</code>).</li>
  <li><strong><code>vegeta</code> mang mô hình Mở tốc độ cố định xuống dòng lệnh:</strong> nhịp đến cố định làm lộ rõ hàng đợi tích tụ, còn thiết kế ống dẫn Unix (<code>attack | report | plot</code>) giúp điều tra và xuất histogram cực gọn.</li>
  <li><strong><code>Locust</code> nối sự gọn nhẹ với kịch bản nhiều bước bằng Python:</strong> dùng greenlet <code>gevent</code>, <code>FastHttpUser</code>, trọng số <code>@task</code>, Web UI trực quan (nhớ khoá <code>--web-host=127.0.0.1</code>!), chế độ CI <code>--headless</code> và mở rộng <code>--master</code>/<code>--worker</code> — lưu ý Locust (kể cả <code>LoadTestShape</code> và <code>constant_throughput()</code>) vẫn là mô hình Đóng.</li>
  <li><strong>Tuyệt đối không dùng vi đo một endpoint để chốt sẵn sàng production:</strong> Demo 3 chứng minh chỉ cần thêm đăng nhập + 25% lệnh ghi đặt phòng đã đẩy độ trễ trung bình của <code>GET /api/rooms</code> tăng <strong>11,8 lần</strong>, <code>p95</code> tăng khoảng <strong>~14 lần</strong> dưới mutex giả lập trong ứng dụng và đi qua nhánh <strong>49,7%</strong> phản hồi nghiệp vụ <code>409 Conflict</code> (đếm riêng với lỗi <code>5xx</code>/timeout) mà <code>ab</code>/<code>wrk</code> bắn riêng <code>GET /api/rooms</code> không bao giờ thấy.</li>
  <li><strong>Bước tiếp theo:</strong> Sau khi đã cầm tận tay k6, JMeter, Gatling, nhóm công cụ nhanh và Locust, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a> sẽ gom tất cả vào một bảng quyết định chọn công cụ thực chiến.</li>
</ul>

<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tra cứu đầy đủ các cờ -k (Keep-Alive), -c, -n và hiểu rõ phạm vi công cụ vi đo HTTP một endpoint.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Grafana k6 — Mô hình tải Mở và Đóng (Open vs. Closed Models)</span><span class="lc-sub">Giải thích trực quan vì sao công cụ vòng lặp Đóng (wrk, autocannon, ab) che mất cơn khựng còn công cụ nhịp cố định Mở (vegeta, k6 arrival-rate) phơi bày nó.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI &#39;06 — Open Versus Closed: A Cautionary Tale (Schroeder et al.)</span><span class="lc-sub">Bài báo kinh điển chứng minh bằng toán học và thực nghiệm sự khác biệt một trời một vực về phân phối độ trễ giữa máy phát tải Mở và Đóng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP (Keep-Alive, quản lý kết nối, mã trạng thái)</span><span class="lc-sub">Nguồn chuẩn để tra cứu kết nối HTTP/1.1 bền bỉ, lý do trình duyệt bỏ HTTP/1.1 pipelining và ý nghĩa các nhóm mã 2xx/4xx/5xx.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:http &amp; Agent Keep-Alive)</span><span class="lc-sub">Tham chiếu về keepAliveTimeout của http.Server, pool socket của http.Agent và tối ưu Buffer được dùng trong autocannon và 3 demo của bài.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Đối chiếu giới hạn của các công cụ CLI vi đo một endpoint với kiểm thử kịch bản nhiều bước có check, threshold và hành trình thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Choosing a tool: a decision table|||5.4 — Chọn công cụ: bảng quyết định",
      slug: "perf-5-4-chon",
      type: "LESSON",
      isFreePreview: true,
      description: "Xây dựng bảng quyết định chọn công cụ đo tải theo 4 trục (ngôn ngữ đội, mô hình tải, tích hợp CI/bảng số liệu, quy mô/chi phí và chuyển kịch bản), tự chứng minh mô hình Mở là phiếu phủ quyết cứng trong cấu hình cửa sổ ngắn (p95 cao gấp 13,74× ở cấu hình Demo 1), so sánh mã thoát CI gốc với bẫy exit 0, và chuyển kịch bản theo chuẩn Workload Spec có kiểm chứng tương đương giữa hai bộ phát khác nhau (lệch RPS 0,3%, mix 0,0 điểm phần trăm, p95 0,3%).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · JMeter, Gatling and other tools</span>
<h2>Choosing a load-testing tool: a decision table, not a popularity contest</h2>
<p class="lead">Across Chapters 3, 4, and 5 you have met the whole load-testing toolbox: <strong>k6</strong>, <strong>Apache JMeter</strong>, <strong>Gatling</strong>, <strong>Locust</strong>, <strong>vegeta</strong>, and quick closed micro-benchmarkers (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>). Knowing how each tool works is only half the skill — the real engineering question at work or in an interview is: <em>"Given this team, this traffic shape, and this CI stack, which tool should we bet on, and how do we switch later without destroying our historical numbers?"</em> By the end of this lesson, you will use a four-axis decision table with <strong>hard vetoes</strong> (Demo 1, proving live how picking a closed-only tool on a short-window open-traffic stall masks a <strong>13.74&times; higher <code>p95</code> in that setup</strong> and flips a release gate from <code>FAIL</code> to false <code>PASS</code>), compare native CI exit codes and Prometheus text histograms against silent exit-<code>0</code> traps (Demo 2), and execute a <strong>spec-driven migration with a live cross-engine parity check</strong> (comparing two distinct HTTP/scheduler engines — <code>node:http</code> unified WRR vs. <code>fetch</code>/Undici per-route — holding RPS within <strong>0.3%</strong>, traffic mix within <strong>0.0 percentage points</strong>, and <code>p95</code> within <strong>0.3%</strong>, versus a broken literal port that drifted <strong>70.5%</strong> in RPS and <strong>36.7 percentage points</strong> in mix in Demo 3).</p>

<h3>1. The master decision table: comparing all six tool families at a glance</h3>
<p>Return to our <strong>lunchtime pho shop</strong>. Buying kitchen gear because a famous chef praised it on social media is how small shops go broke: a bakery deck oven does not help a two-person pho stall, and a handheld kitchen timer cannot run a 100-seat dress rehearsal. Load-testing tools follow the exact same rule:</p>
<ul>
  <li><strong>Quick closed CLIs (<code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>)</strong> are your <em>handheld stopwatch</em> — measure one broth station before and after swapping a ladle in 10 seconds.</li>
  <li><strong><code>vegeta</code></strong> is your <em>conveyor belt</em> — drop order slips at an exact constant rate (Open model) through clean Unix pipes without building a full scripting project.</li>
  <li><strong><code>k6</code>, <code>Gatling</code>, <code>Locust</code>, and <code>JMeter</code></strong> are your <em>full dress-rehearsal suites</em> — simulate multi-step customer journeys (login &rarr; browse &rarr; book), carry session tokens, rotate test data, and run on schedules in CI.</li>
</ul>

<p>Instead of memorizing random pros and cons, filter candidates top-to-bottom through <strong>four sequential layers</strong>. Any tool that fails Layer 1 is disqualified immediately — no amount of pretty HTML charts can rescue a tool that cannot model your real traffic or speak your protocol:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Hard Vetoes (Model &amp; Protocol)</span><span class="lz-v">Does traffic arrive on an <strong>Open</strong> schedule or a <strong>Closed</strong> loop? Do you need multi-step auth state? Do you need non-HTTP protocols like <code>JDBC</code>, <code>SOAP</code>, <code>JMS</code>, <code>gRPC</code>, or a real browser? Disqualify anything that fails here first.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Team Language &amp; Ownership</span><span class="lz-v">Who writes and reviews PRs to the test suite? Node.js/TS devs maintain <code>k6</code>; Java/Kotlin Spring Boot devs maintain <code>Gatling</code>; Python/AI teams maintain <code>Locust</code>; non-coding enterprise QA teams often own <code>JMeter</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · CI Gate &amp; Dashboard Stack</span><span class="lz-v">Does the tool exit non-zero natively when an SLO fails? Does it stream directly into your existing Prometheus + Grafana stack, or only dump static HTML/CSV files that need extra glue scripts?</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Scale, Cost &amp; Migration Exit</span><span class="lz-v">How much RAM/CPU does one generator need? Can you scale across multiple machines if one box saturates? Keep scenarios anchored to a tool-agnostic spec so switching later stays cheap.</span></div>
</div>

<p>Here is the master decision table pulling together everything you studied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Chapter 3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Chapter 4</a>, and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lessons 5.1</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">5.3</a>:</p>

<table>
<thead>
<tr><th>Tool</th><th>Primary Language</th><th>Workload Model</th><th>Multi-step State</th><th>Protocols</th><th>Native CI Exit Gate</th><th>Live Dashboards / Reports</th><th>Sweet Spot</th></tr>
</thead>
<tbody>
<tr><td><strong>Grafana k6</strong></td><td>JS / TS scripts on Go engine</td><td><strong>Open &amp; Closed</strong> (arrival-rate &amp; VU executors)</td><td>Full (sessions, <code>SharedArray</code>, checks)</td><td>HTTP/1.1, HTTP/2, WebSocket, gRPC, Browser</td><td><strong>Yes</strong> (<code>thresholds</code> &rarr; exit <code>99</code>)</td><td>Native Prometheus Remote Write, InfluxDB, OTel, JSON summary</td><td>Node.js/TS, Go, polyglot cloud-native APIs &amp; GitHub Actions CI</td></tr>
<tr><td><strong>Gatling</strong></td><td>Java, Kotlin, Scala (plus JS/TS SDK) on JVM/Netty</td><td><strong>Open &amp; Closed</strong> (<code>injectOpen</code> &amp; <code>injectClosed</code>)</td><td>Full (sessions, CSV feeders, EL)</td><td>HTTP/1.1, HTTP/2, WebSocket, JMS; gRPC via a separately licensed component (without Enterprise: at most 5 users and 5 minutes per run)</td><td><strong>Yes</strong> (<code>assertions</code> &rarr; non-zero Maven/Gradle exit)</td><td>Rich standalone HTML report; live dashboards via Enterprise/adapters</td><td>Java/Kotlin Spring Boot teams (Maven/Gradle repo)</td></tr>
<tr><td><strong>Apache JMeter</strong></td><td>GUI XML (<code>.jmx</code>) + Groovy/Java</td><td>Closed default; Open via <code>Open Model Thread Group</code></td><td>Full (extractors, CSV Data Set, controllers)</td><td><strong>Widest:</strong> HTTP, JDBC, SOAP, JMS, FTP, LDAP, WS</td><td><strong>No</strong> (raw CLI <code>-n</code> exits <code>0</code>; needs wrapper)</td><td>HTML dashboard from <code>.jtl</code>; live metrics via Backend Listener</td><td>Enterprise QA (non-coding), banking/legacy multi-protocol systems</td></tr>
<tr><td><strong>Locust</strong></td><td>Python (<code>gevent</code>)</td><td><strong>Closed VU loop</strong> (even with <code>LoadTestShape</code>)</td><td>Full (Python classes, <code>@task</code>, sessions)</td><td>HTTP/1.1, plus gRPC/WS via Python libs</td><td>Request failures: headless exits <code>1</code> (<code>--exit-code-on-error</code>); custom <code>p95</code>/error-rate thresholds: need <code>quitting</code> listener</td><td>Built-in live Web UI (<code>:8089</code>), CSV export; Prom via plugin</td><td>Python/FastAPI/Django/AI teams needing quick readable journeys</td></tr>
<tr><td><strong>vegeta</strong></td><td>CLI + Unix pipes / Go library</td><td><strong>Open constant-rate</strong> (<code>-rate=X/1s</code>)</td><td>Stateless target list only</td><td>HTTP/1.1, HTTP/2</td><td>No (pipe JSON report into <code>jq</code>/script)</td><td>CLI histogram, JSON, standalone HTML plot</td><td>Exact-rate open-model checks on 1&ndash;N stateless endpoints in pipes</td></tr>
<tr><td><strong>wrk / autocannon / hey / ab</strong></td><td>CLI (C/Lua, Node, Go, C)</td><td><strong>Closed loop</strong> (<code>wrk2</code>: constant rate <code>-R</code> + Coordinated Omission correction; connection count stays fixed)</td><td>Limited (<code>autocannon</code> supports <code>requests</code> + <code>setupRequest</code>/<code>onResponse</code> context and <code>wrk</code> supports Lua for simple chains, but you must hand-code state and lack feeders/checks/thresholds)</td><td>HTTP/1.1 (<code>hey</code> supports HTTP/2)</td><td>No (raw exit <code>0</code> on slow <code>p95</code>)</td><td>Terminal summary &amp; ASCII histogram (<code>hey</code>)</td><td>10-second local before/after micro-benchmarks during coding</td></tr>
</tbody>
</table>

<h4>Layer 4 check: distributed scaling, generator footprint, and licensing/cost</h4>
<p>When two tools both pass Layers 1&ndash;3, <strong>Layer 4</strong> breaks the tie: how hard one load generator hits RAM/CPU, how easily you can scale past one box (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>), and what features sit behind a commercial license:</p>

<table>
<thead>
<tr><th>Tool</th><th>Single-Box Generator Footprint</th><th>Distributed Scaling</th><th>License &amp; Cost Model</th></tr>
</thead>
<tbody>
<tr><td><strong>Grafana k6</strong></td><td>Low&ndash;Medium (Go engine + embedded JS VMs; high RPS on modest RAM)</td><td>OSS via <strong><code>k6-operator</code></strong> on Kubernetes; managed via <strong>Grafana Cloud k6</strong></td><td>AGPL-3.0 OSS core; paid usage tiers for Grafana Cloud k6</td></tr>
<tr><td><strong>Gatling</strong></td><td>Medium (JVM startup/heap, but async Netty handles high concurrency per box)</td><td>OSS is single-node; distributed clustering requires <strong>Gatling Enterprise</strong></td><td>Apache 2.0 OSS core; paid license for Gatling Enterprise (clustering, live dashboards, SSO)</td></tr>
<tr><td><strong>Apache JMeter</strong></td><td>High (classic 1 OS thread per VU eats RAM/CPU fastest; avoid GUI mode)</td><td>Built-in OSS <strong>remote master/worker</strong> (RMI), though syncing data files &amp; merging <code>.jtl</code> takes care</td><td>Apache 2.0 (100% free open source, including distributed mode)</td></tr>
<tr><td><strong>Locust</strong></td><td>Medium (Python <code>gevent</code> greenlets; 1 worker saturates 1 CPU core due to GIL — prefer <code>FastHttpUser</code> + multi-worker)</td><td>Built-in OSS <strong><code>--master</code> / <code>--worker</code></strong> across cores or multiple hosts</td><td>MIT (100% free open source); optional paid Locust Cloud</td></tr>
<tr><td><strong>vegeta</strong></td><td>Very low (tiny static Go binary)</td><td>No built-in orchestrator; fan out across hosts/K8s Jobs and merge binary results with <code>vegeta report</code></td><td>MIT (100% free open source)</td></tr>
<tr><td><strong>wrk / autocannon / hey / ab</strong></td><td>Very low (native C/Go or lightweight Node process)</td><td>Single-machine only (manual SSH/container fan-out if ever needed)</td><td>Apache / MIT (100% free open source)</td></tr>
</tbody>
</table>

<div class="callout ok"><p><strong>The "Two-Tool Max" Rule:</strong> Healthy engineering teams almost never run four load tools. Standardize on <strong>one quick CLI</strong> for 10-second local developer feedback (for example <code>autocannon</code> or <code>hey</code>, plus <code>vegeta</code> when you need constant-rate checks) and <strong>one full scenario suite</strong> checked into Git for staging and CI (for example <code>k6</code> for Node.js/polyglot teams, or <code>Gatling</code> for Java/Spring Boot teams). Every extra tool doubles onboarding time, CI maintenance, and dashboard fragmentation.</p></div>

<h3>2. Team language and workload model: the two filters that eliminate wrong tools fastest (Demo 1)</h3>
<p>Why does <strong>team language</strong> carry so much weight in a real company? Because load tests are not write-once scripts — every time an API route adds a required field, rotates an auth header, or splits an endpoint, someone has to update the load suite in the same pull request. If a Node.js + TypeScript team adopts Scala/JMeter XML that only one QA contractor understands, the suite goes stale within two sprints and people quietly disable the CI job. Conversely, asking a non-coding banking QA team that already maintains 60 JMeter JDBC/SOAP plans to rewrite everything in Go/TypeScript overnight creates instant friction.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Software Teamwork 7.1 — Developers and testers</a>: dev and QA own different layers of quality and communicate through shared specs and clear handoffs rather than throwing code over the wall. In performance testing, that means agreeing on a shared workload specification and SLO criteria even when devs run fast smoke checks in one tool and QA runs enterprise regression in another.</p></div>

<p>Yet team language is still a <strong>weighted preference</strong>, whereas <strong>workload model and protocol support are hard vetoes</strong>. Recall from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>: public web traffic (like LabFlow registration opening at 08:00 or a Shopee flash sale) follows an <strong>Open workload model</strong> — new users keep arriving on wall-clock time even when the server stalls. If a team chooses a Closed-only tool purely because it is familiar, Coordinated Omission can flip an actual SLO breach into a false green light.</p>

<h4>Demo 1: Decision Matrix Scorer + Live proof that Workload Model is a hard veto</h4>
<p>In <code>chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code>, Part A runs a transparent weighted decision scorer with hard vetoes across six realistic profiles (from <code>cuongthai.com</code> and LabFlow Spring Boot to an FPT Software banking QA team and a FastAPI team). Part B then starts a real LabFlow server on <code>127.0.0.1:19730</code> (<code>5 ms</code> base latency plus <strong>one <code>260 ms</code> server stall</strong> at <code>t = +800 ms</code>) and hits it with <strong>both</strong> a real Closed CLI (<code>ab -t 2 -c 10 -k</code>, running for a full 2 seconds straight across the stall) and an Open constant-rate generator (<code>120 req/s</code>) against an SLO of <code>p95 &lt; 100 ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs (scorer excerpt)</span>
function scoreTool(tool, req) {
  const vetoes = [];
  if (req.needOpen &amp;&amp; !tool.openModel) vetoes.push(&#39;NO_OPEN_MODEL&#39;);
  if (req.needMultiStep &amp;&amp; !tool.multiStep) vetoes.push(&#39;NO_MULTISTEP&#39;);
  if (!tool.protocols.includes(req.needProtocol)) vetoes.push(&#96;NO_&#36;{req.needProtocol.toUpperCase()}&#96;);
  if (req.needNonCodingGui &amp;&amp; !tool.nonCodingGui) vetoes.push(&#39;NO_GUI&#39;);
  if (vetoes.length &gt; 0) return { score: -1, vetoes }; <span class="tok-comment">// hard veto — disqualified immediately</span>

  let score = 0;
  if (tool.langs.includes(req.teamLang)) score += 35;  <span class="tok-comment">// strongest soft factor: team language</span>
  if (req.needOpen &amp;&amp; tool.openModel) score += 20;
  if (req.needMultiStep &amp;&amp; tool.multiStep) score += 15;
  if (req.needCiNativeGate &amp;&amp; tool.ciNativeGate) score += 15;
  if (req.needPromNative &amp;&amp; tool.promNative) score += 10;
  if (req.quickLocalOnly &amp;&amp; tool.quickOneLiner) score += 35;
  if (!req.quickLocalOnly &amp;&amp; !tool.quickOneLiner) score += 10;
  score += tool.startupSpeed;
  return { score, vetoes: [] };
}</code></pre>

<p>Run Demo 1 on your machine (requires Node 22+ and <code>ab</code>; takes ~5 seconds):</p>
<pre><code class="language-bash">node chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, target <code>127.0.0.1:19730</code>, one run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19730

=== PART A: TOOL DECISION MATRIX SCORER (Hard Vetoes + Weighted Fit) ===
Team Profile                                | Top Pick       | Runner-Up   | Vetoed Tools (Reason)
--------------------------------------------+----------------+-------------+----------------------------------------
1. cuongthai.com (Node/TS, PR CI + Prom)    | k6(110)        | Gatling(98) | Locust[NO_OPEN_MODEL], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_OPEN_MODEL]
2. LabFlow Java (Spring Boot + Maven CI)    | Gatling(98)    | JMeter(82)  | Locust[NO_OPEN_MODEL], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_OPEN_MODEL]
3. FPT OJT Bank QA (GUI + JDBC/SOAP)        | JMeter(62)     | —           | k6[NO_JDBC], Gatling[NO_JDBC], Locust[NO_JDBC], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_MULTISTEP]
4. FastAPI + AI Team (Python journeys)      | Locust(64)     | k6(30)      | vegeta[NO_MULTISTEP], wrk/ac/hey[NO_MULTISTEP]
5. 10s local refactor A/B on 1 route        | wrk/ac/hey(75) | k6(40)      | none
6. Strict Open RPS pipe on 1 endpoint       | vegeta(95)     | k6(25)      | Locust[NO_OPEN_MODEL], wrk/ac/hey[NO_OPEN_MODEL]

=== PART B: WHY WORKLOAD MODEL IS A HARD VETO (Live 127.0.0.1:19730, SLO p95 &lt; 100ms) ===
Server profile: 5ms base latency + one 260ms stall at t=+800ms (both runs cross the stall)

Generator Type                 | Reqs |   RPS   | StallHits | PeakFly |  p50(ms) |  p95(ms) |  p99(ms) | Max(ms) | SLO Verdict
-------------------------------+------+---------+-----------+---------+----------+----------+----------+---------+---------------
1. Closed CLI (ab -t 2 -c 10)  | 2218 |  1105.4 |        10 |      10 |      7.0 |     11.0 |     23.0 |   264.0 | PASS (WRONG!)
2. Open Rate (120 req/s)       |  288 |   120.1 |        32 |      33 |      7.3 |    151.1 |    246.6 |   267.6 | FAIL (CAUGHT!)

=&gt; Both runs crossed the exact 260ms stall (ab hit 10 reqs at 1105.4 RPS, max=264ms; Open hit 32 reqs at 120.1 RPS, max=267.6ms).
=&gt; In this short window, Closed ab diluted those 10 stalled reqs under 2218 fast samples: p95=11.0ms vs Open p95=151.1ms (13.74x in this setup).
=&gt; Note: the ratio depends on RPS and run duration (a 60s run with one 260ms stall pushes the spike to p99.9/max instead of p95).</div>

<p>Look closely at Part B because it explains why Layer 1 vetoes exist — <em>and</em> be honest about two boundaries of this experiment. Notice the <code>StallHits</code> and <code>Max(ms)</code> columns: <strong>both runs genuinely crossed the exact same <code>260 ms</code> server stall</strong> (<code>ab</code> recorded <code>Max = 264.0 ms</code>, Open recorded <code>Max = 267.6 ms</code>). During those <code>260 ms</code>, Closed <code>ab -c 10</code> froze all 10 of its workers (<code>StallHits = 10</code>), then diluted those 10 slow samples inside <code>2,218</code> fast requests — reporting <code>p95 = 11.0 ms</code> and stamping <strong><code>PASS (WRONG!)</code></strong>. Meanwhile, the Open generator kept arriving at <code>120 req/s</code> (<code>StallHits = 32</code>, <code>PeakFly = 33</code>), exposing <strong><code>p95 = 151.1 ms</code> (13.74&times; higher in this setup)</strong> and <strong><code>p99 = 246.6 ms</code></strong>, blocking the release with <strong><code>FAIL (CAUGHT!)</code></strong>. Keep two caveats in mind when reading that <strong>13.74&times;</strong> ratio: (1) unthrottled <code>ab -c 10</code> pushed <strong>~1,105 RPS</strong> while the Open runner fired <strong>120 RPS</strong>, so the two runs differed in throughput level as well as arrival model; and (2) Open exposed the stall at <code>p95</code> in this short <code>2.4 s</code> run because <code>32 / 288 &approx; 11% &gt; 5%</code> of requests hit the stall — over a <code>60 s</code> run with a single <code>260 ms</code> stall (<code>32 / 7,200 &approx; 0.44%</code>, below both <code>1%</code> and <code>0.5%</code>), Open&#39;s overall <code>p95</code>, <code>p99</code>, and <code>p99.5</code> would all <code>PASS</code> (the spike only surfaces in <code>p99.9</code>/<code>Max</code> or per-second Grafana windows). Therefore <code>13.74&times;</code> applies strictly to this configuration, not as a universal Closed-model constant.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resume-driven tool selection and ignoring the Open-model hard veto.</strong> Picking a tool because it looks trendy on a CV ("everyone says X is fastest!") — or forcing a Closed-loop tool like default <code>ab</code>/<code>wrk</code>/<code>Locust</code> onto a public flash-sale API — produces tests that either nobody maintains or that hide queue-buildup latency spikes under Coordinated Omission. Always check <em>workload model + protocol</em> as hard vetoes first, then pick the highest-fit tool in the language your team already writes daily.</p></div>

<h3>3. CI integration and dashboards: why raw exit codes and telemetry formats decide daily pain (Demo 2)</h3>
<p>A load-testing tool you only run manually on your laptop once before launch stops protecting you the very next week. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> you saw how production teams wire load tests into two automated loops: a fast <strong>PR smoke gate</strong> (30&ndash;60 s) and a <strong>nightly staging run</strong> streaming live metrics into Prometheus + Grafana right beside server CPU, event loop lag, and PostgreSQL pool charts.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Steps, exit codes, and the flag that hides failures</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLOs, error budgets, and burn rates</a>: CI only stops a broken pull request when a step exits with a non-zero code, and pass/fail gates must come from agreed SLOs rather than arbitrary guesses. Here we compare how cleanly each load tool plugs into that CI gate and telemetry pipeline.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Boot in CI</span><span class="lz-t">Binary / container startup</span><span class="lz-d">Single Go binaries (<code>k6</code>, <code>vegeta</code>, <code>hey</code>) start in under a second; JVM suites (<code>Gatling</code>, <code>JMeter</code>) need JDK + dependency cache.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Run &amp; Tag</span><span class="lz-t">Attach <code>git_sha</code> &amp; <code>testid</code></span><span class="lz-d">Tag metrics by endpoint and commit so one slow write route cannot hide inside a fast read average.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Gate Exit Code</span><span class="lz-t">Native non-zero vs. wrapper</span><span class="lz-d"><code>k6</code> exits <code>99</code> and <code>Gatling</code> fails Maven/Gradle natively; raw <code>jmeter -n</code> and <code>ab</code> exit <code>0</code> unless wrapped by a parser script!</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Telemetry Sink</span><span class="lz-t">Live TSDB + PR artifact</span><span class="lz-d">Stream to Prometheus/Grafana for side-by-side server correlation, and upload HTML/JSON summary on <code>if: always()</code>.</span></div>
</div>

<table>
<thead>
<tr><th>CI &amp; Dashboard Dimension</th><th>k6</th><th>Gatling</th><th>JMeter</th><th>Locust</th><th>vegeta / quick CLIs</th></tr>
</thead>
<tbody>
<tr><td><strong>CI runner footprint</strong></td><td>Tiny single Go binary / small Docker image</td><td>Needs JDK + Maven/Gradle cache (already warm in Spring repos)</td><td>Needs JDK + JMeter bundle + plugin JARs</td><td>Needs Python venv + <code>locust</code> install</td><td>Instant single binary (or <code>npx</code> for <code>autocannon</code>)</td></tr>
<tr><td><strong>Native SLO exit code</strong></td><td><strong>Yes</strong> (exit <code>99</code> on threshold breach)</td><td><strong>Yes</strong> (non-zero on assertion failure)</td><td><strong>No</strong> (raw <code>-n</code> exits <code>0</code>; write JTL parser/Taurus/Maven plugin)</td><td>Request failures: headless exits <code>1</code> (<code>--exit-code-on-error</code>); custom <code>p95</code>/error-rate thresholds: need <code>quitting</code> listener</td><td><strong>No</strong> (parse JSON/stdout in bash/Node/<code>jq</code>)</td></tr>
<tr><td><strong>Prometheus / Grafana live stream</strong></td><td><strong>Built-in</strong> (<code>-o experimental-prometheus-rw</code>, Native Histograms)</td><td>Enterprise / custom adapter (OSS shines at HTML report)</td><td>Via Backend Listener (InfluxDB/Graphite) or Prom plugin</td><td>Via community Prometheus exporter</td><td>None built-in (offline <code>vegeta plot</code> / JSON)</td></tr>
<tr><td><strong>PR-reviewable artifact</strong></td><td><code>--summary-export</code> JSON + Markdown step summary</td><td>Rich standalone HTML dashboard (upload <code>target/gatling/</code>)</td><td>HTML dashboard via <code>-e -o</code> (from <code>.jtl</code>)</td><td>CSV stats + optional HTML report (<code>--html</code>)</td><td>Plain text / NDJSON / <code>plot.html</code></td></tr>
</tbody>
</table>

<h4>Demo 2: Live CI exit-code and telemetry comparison on LabFlow</h4>
<p>In <code>chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code>, we run a real LabFlow server on <code>127.0.0.1:19731</code> where <code>/api/bookings</code> has a deliberate regression: <code>p95</code> around <code>93 ms</code> (breaking our <code>CI_P95_BUDGET_MS = 60 ms</code>) and a <code>~3.3%&ndash;3.75%</code> HTTP <code>500</code> rate (breaking <code>CI_MAX_ERR_PCT = 1.0%</code>). Modes 1 and 2 simulate k6/Gatling native gates versus JMeter raw CLI and JMeter + JTL wrapper in Node.js while writing real Prometheus text (<code>ci-export.prom</code>) and 17-column <code>.jtl</code> CSV (<code>ci-run.jtl</code>) artifacts; Mode 3 executes real <strong><code>ab 2.3</code></strong> against the same broken route:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs (CI gate comparison excerpt)</span>
const m1Fail = m1.bookingP95 &gt;= CI_P95_BUDGET_MS || m1.errPct &gt;= CI_MAX_ERR_PCT;
const m1Exit = m1Fail ? 99 : 0;   <span class="tok-comment">// k6 exits 99 natively on threshold failure</span>

const m2RawExit = 0;              <span class="tok-comment">// JMeter -n raw CLI returns 0 even when HTTP 500 &amp; assertions fail</span>
const m2WrappedExit = (m2.bookingP95 &gt;= CI_P95_BUDGET_MS || m2.errPct &gt;= CI_MAX_ERR_PCT) ? 1 : 0;</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, target <code>127.0.0.1:19731</code>, one run — Modes 1&ndash;2 are Node simulations of k6/Gatling/JMeter CI artifacts, Mode 3 runs real <code>ab 2.3</code>; numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19731
Note: Modes 1-2 are Node simulations of k6/Gatling/JMeter CI artifacts; Mode 3 runs real ab 2.3.
CI Budget: /api/bookings p95 &lt; 60ms AND error_rate &lt; 1.0%

=== CI INTEGRATION &amp; TELEMETRY COMPARISON (Live 127.0.0.1:19731) ===
Tool Style                        | Wall(ms) | Book p95 | Book Err% | Sim Exit | CI Gate   | Telemetry Artifact
----------------------------------+----------+----------+-----------+----------+-----------+-----------------------------
1. k6 / Gatling (native gate)     |      332 |   92.9ms |     3.75% |       99 | BLOCK PR  | ci-export.prom (877 B)
2a. JMeter raw CLI (-n, no wrap)  |      329 |   93.4ms |     3.75% |        0 | GREEN(!)  | ci-run.jtl (27791 B)
2b. JMeter + custom JTL parser    |      329 |   93.4ms |     3.75% |        1 | BLOCK PR  | parsed ci-run.jtl -&gt; exit 1
3. Quick CLI (real ab 2.3)        |      368 |   94.0ms |     3.33% |        0 | GREEN(!)  | stdout text only (no Prom)

--- Excerpt of Prometheus export (ci-export.prom) ---
# HELP loadtest_http_req_duration_ms HTTP request duration by endpoint
# TYPE loadtest_http_req_duration_ms histogram
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;10&quot;} 0
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;25&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;50&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;75&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;100&quot;} 80
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;250&quot;} 80
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;+Inf&quot;} 80
loadtest_http_req_duration_ms_sum{endpoint=&quot;/api/bookings&quot;} 1839.5
loadtest_http_req_duration_ms_count{endpoint=&quot;/api/bookings&quot;} 80
# TYPE loadtest_http_req_failed_rate gauge
loadtest_http_req_failed_rate{endpoint=&quot;/api/bookings&quot;} 0.0375

=&gt; Takeaway: Native threshold exit codes + Prometheus export eliminate brittle CI glue scripts.
=&gt; If your team uses JMeter or quick CLIs in CI, you MUST add an explicit parser step that exits non-zero.</div>

<p>Notice two real operational details in that output. First, on the <strong>exact same broken endpoint</strong> (<code>p95 &approx; 93&ndash;94 ms</code>, <code>3.33%&ndash;3.75%</code> HTTP 500s), Mode 1 blocks the PR automatically with exit <code>99</code> and writes an <code>877</code>-byte <strong>Node-simulated Prometheus text-format histogram</strong> (complete with <code>_bucket</code>, <code>_sum</code>, and <code>_count</code> — note that real <code>k6</code> streams metrics directly via Remote Write <code>-o experimental-prometheus-rw</code> rather than writing a <code>.prom</code> file, and Grafana never reads <code>.prom</code> files directly; Prometheus must scrape or ingest them first). By contrast, Mode 2a (raw <code>jmeter -n</code>) and Mode 3 (real <code>ab 2.3</code>) both return <code>0</code> — showing a <strong>false green checkmark in CI</strong> until you add an explicit parser gate (Mode 2b, exit <code>1</code>). Second, look at artifact size: 240 raw <code>.jtl</code> rows already take <code>27,791</code> bytes (~32&times; larger than the aggregated Prometheus text histogram) — on a 10-minute high-RPS run, raw per-request CSV files grow into hundreds of megabytes if you do not stream metrics or trim columns.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "it runs in GitHub Actions" means "it protects our main branch".</strong> Any tool can be invoked in a YAML step, but if the command returns exit code <code>0</code> when <code>p95</code> doubles or <code>500</code> errors spike — or if you switch tools and rename all Prometheus metric labels without updating Grafana panels — your CI turns into theater. Before finalizing a tool choice, verify two things on a deliberately broken test route: (1) does CI go red automatically? and (2) can an engineer see load-side <code>p95</code> right above server CPU/DB metrics on the same timeline?</p></div>

<h3>4. Migrating scenarios between tools without breaking your baselines (Demo 3)</h3>
<p>Sooner or later you will inherit a load suite in one tool and need to move to another — for example, migrating a legacy JMeter <code>.jmx</code> plan to <code>k6</code> when a Node.js team takes over ownership, or moving a quick <code>k6</code> prototype into <code>Gatling</code> inside a Spring Boot monorepo. Most failed migrations make the same mistake: <strong>they translate syntax line by line</strong> (or click an automated converter) and immediately delete the old suite.</p>

<p>Think of migrating a pho recipe to a new branch with a different stove. You do <strong>not</strong> translate "turn the left knob of Stove A to notch 4" into "turn the left knob of Stove B to notch 4" — because Notch 4 on Stove B might be half the heat! Instead, you write down a <strong>stove-independent recipe card</strong> (broth at 95&deg;C, 70% rare beef / 20% brisket / 10% special, 100 bowls/hour, max 3-minute wait), configure Stove B to hit those physical numbers, and taste-test both kitchens side by side.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Freeze Spec</span><span class="lz-t">Write a tool-agnostic spec</span><span class="lz-d">Capture model (Open/Closed), arrival rate, duration, weighted endpoint mix, and SLO budgets in one plain JSON/YAML file.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Extract Data</span><span class="lz-t">Share CSVs &amp; env vars</span><span class="lz-d">Keep test accounts, room IDs, and <code>BASE_URL</code> in neutral CSV/env files so both tools read identical inputs.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Map Concepts</span><span class="lz-t">Port semantics, not syntax</span><span class="lz-d">Map executors/injections, feeders, token correlation, connection reuse, and thresholds idiomatically in the target tool.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Parity Proof</span><span class="lz-t">Run old &amp; new side by side</span><span class="lz-d">Hit the same staging build and verify achieved RPS, endpoint mix, status codes, and <code>p50</code>/<code>p95</code> match within tolerance.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Shadow &amp; Cut</span><span class="lz-t">Dual-run before retiring</span><span class="lz-d">Run both suites on scheduled staging for 1&ndash;2 weeks (never overlapping!), confirm stable trends, then archive the old suite.</span></div>
</div>

<p>Use this <strong>concept translation map</strong> whenever you port a scenario across the four major scenario frameworks:</p>

<table>
<thead>
<tr><th>Canonical Spec Concept</th><th>k6 (JS)</th><th>Gatling (Java DSL)</th><th>Apache JMeter</th><th>Locust (Python)</th></tr>
</thead>
<tbody>
<tr><td><strong>Open arrival rate</strong> (<code>100 iterations/s</code> = <code>100 req/s</code> if 1 req/iteration)</td><td><code>executor: &#39;constant-arrival-rate&#39;</code>, <code>rate: 100</code></td><td><code>injectOpen(constantUsersPerSec(100).during(...))</code></td><td><code>Open Model Thread Group</code> (<code>rate(100/sec)</code>)</td><td><em>Not native</em> (Closed VU loop; pair with <code>k6</code>/<code>vegeta</code> if Open is mandatory)</td></tr>
<tr><td><strong>Closed concurrency</strong> (<code>50 VUs</code>)</td><td><code>executor: &#39;constant-vus&#39;</code>, <code>vus: 50</code></td><td><code>injectClosed(constantConcurrentUsers(50).during(...))</code></td><td>Classic <code>Thread Group</code> (<code>Threads = 50</code>)</td><td><code>locust -u 50 -r 10</code> (<code>HttpUser</code> / <code>FastHttpUser</code>)</td></tr>
<tr><td><strong>Shared CSV test data</strong></td><td><code>new SharedArray(...)</code> + <code>scenario.iterationInTest % data.length</code></td><td><code>csv(&quot;users.csv&quot;).circular()</code></td><td><code>CSV Data Set Config</code> (<code>Recycle on EOF = true</code>)</td><td>Read CSV at module import + thread-safe index/<code>itertools.cycle</code></td></tr>
<tr><td><strong>Auth token correlation</strong></td><td><code>const token = res.json(&#39;token&#39;)</code></td><td><code>.check(jsonPath(&quot;&#36;.token&quot;).saveAs(&quot;tok&quot;))</code> + <code>#{tok}</code></td><td><code>JSON Extractor</code> + <code>&#36;{tok}</code></td><td><code>self.token = res.json()[&quot;token&quot;]</code> in <code>on_start()</code></td></tr>
<tr><td><strong>SLO pass/fail gate</strong></td><td><code>thresholds: { &#39;http_req_duration&#39;: [&#39;p(95)&lt;75&#39;] }</code></td><td><code>.assertions(global().responseTime().percentile(95.0).lt(75))</code></td><td><code>Duration Assertion</code> + external <code>.jtl</code> gate script</td><td>Failed requests exit <code>1</code> in headless mode (<code>--exit-code-on-error</code>); custom <code>p95</code>/rate SLOs use a <code>quitting</code> listener setting <code>environment.process_exit_code = 1</code></td></tr>
<tr><td><strong>Think time</strong></td><td><code>sleep(1)</code></td><td><code>.pause(Duration.ofSeconds(1))</code></td><td><code>Uniform Random Timer</code> / <code>Constant Timer</code></td><td><code>wait_time = between(0.8, 1.2)</code></td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Watch the unit when porting multi-step journeys (<code>iterations/s</code> vs. <code>req/s</code>):</strong> In <code>k6</code>, <code>rate</code> in <code>constant-arrival-rate</code> counts <em>iterations per second</em>; in Gatling, <code>constantUsersPerSec</code> counts <em>new virtual users (journeys) per second</em> (and JMeter&#39;s <code>Open Model Thread Group</code> starts new iterations/s). That equals <code>req/s</code> <strong>only when each scenario sends exactly 1 HTTP request</strong> (as in the single-route adapters below). For a <strong>3-request journey</strong> (e.g., login &rarr; search &rarr; book), hitting <strong>99 req/s</strong> requires setting <code>rate = 33</code> (or <code>constantUsersPerSec(33)</code>) because <code>33 journeys/s &times; 3 requests = 99 req/s</code> — setting <code>rate = 99</code> would accidentally fire <code>297 req/s</code> (3&times; your spec!).</p></div>

<p>Look at our canonical tool-agnostic spec stored in <code>chay/perf-5-4-chon/labflow-workload.spec.json</code> — just over 20 lines of plain JSON that any backend dev, QA engineer, or tech lead can read in 15 seconds:</p>

<pre><code class="language-json">{
  &quot;specVersion&quot;: &quot;1.0&quot;,
  &quot;service&quot;: &quot;labflow-api&quot;,
  &quot;workloadModel&quot;: &quot;open&quot;,
  &quot;arrivalRateRps&quot;: 100,
  &quot;durationSeconds&quot;: 3.0,
  &quot;slo&quot;: {
    &quot;p95Ms&quot;: 75,
    &quot;maxErrorRatePct&quot;: 1.0
  },
  &quot;trafficMix&quot;: [
    { &quot;name&quot;: &quot;list_rooms&quot;, &quot;method&quot;: &quot;GET&quot;, &quot;path&quot;: &quot;/api/rooms&quot;, &quot;weightPct&quot;: 70 },
    { &quot;name&quot;: &quot;room_detail&quot;, &quot;method&quot;: &quot;GET&quot;, &quot;path&quot;: &quot;/api/rooms/A101&quot;, &quot;weightPct&quot;: 20 },
    { &quot;name&quot;: &quot;create_booking&quot;, &quot;method&quot;: &quot;POST&quot;, &quot;path&quot;: &quot;/api/bookings&quot;, &quot;weightPct&quot;: 10 }
  ],
  &quot;parityTolerance&quot;: {
    &quot;rpsDiffPct&quot;: 10,
    &quot;mixDiffPctPoints&quot;: 5,
    &quot;p95DiffPct&quot;: 25
  }
}</code></pre>

<p>Now watch how cleanly that <strong>exact same spec</strong> maps into idiomatic <strong>k6 (JS)</strong> and <strong>Gatling (Java DSL)</strong> without losing the Open model, the 70/20/10 traffic weights, or the <code>p95 &lt; 75 ms</code> SLO; the only change is the duration, stretched from the demo&#39;s <code>3</code> seconds to <code>30</code> seconds (<em>illustration — not executed on this authoring machine because <code>k6</code> and <code>Gatling</code> are not preinstalled here; the exact spec-driven execution and parity verification run live in Demo 3 right below</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-from-spec.js (illustrative k6 adapter for labflow-workload.spec.json)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE = __ENV.BASE_URL || &#39;http://127.0.0.1:19732&#39;;

export const options = {
  scenarios: {
    list_rooms:     { executor: &#39;constant-arrival-rate&#39;, rate: 70, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 20, maxVUs: 60, exec: &#39;listRooms&#39; },
    room_detail:    { executor: &#39;constant-arrival-rate&#39;, rate: 20, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 10, maxVUs: 30, exec: &#39;roomDetail&#39; },
    create_booking: { executor: &#39;constant-arrival-rate&#39;, rate: 10, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 10, maxVUs: 30, exec: &#39;createBooking&#39; },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;75&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
  },
};

export function listRooms()     { check(http.get(&#96;&#36;{BASE}/api/rooms&#96;), { &#39;200&#39;: (r) =&gt; r.status === 200 }); }
export function roomDetail()    { check(http.get(&#96;&#36;{BASE}/api/rooms/A101&#96;), { &#39;200&#39;: (r) =&gt; r.status === 200 }); }
export function createBooking() {
  const res = http.post(&#96;&#36;{BASE}/api/bookings&#96;, JSON.stringify({ room: &#39;A101&#39;, slot: &#39;09:00&#39; }), {
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowFromSpecSimulation.java (illustrative Gatling Java DSL adapter for the same spec)</span>
import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;
import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import java.time.Duration;

public class LabFlowFromSpecSimulation extends Simulation {
  HttpProtocolBuilder httpProtocol = http.baseUrl(System.getProperty(&quot;baseUrl&quot;, &quot;http://127.0.0.1:19732&quot;))
    .acceptHeader(&quot;application/json&quot;)
    .shareConnections(); <span class="tok-comment">// match pooled HTTP keep-alive when porting service-to-service specs</span>

  ScenarioBuilder rooms   = scenario(&quot;list_rooms&quot;).exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms&quot;).check(status().is(200)));
  ScenarioBuilder detail  = scenario(&quot;room_detail&quot;).exec(http(&quot;GET /api/rooms/A101&quot;).get(&quot;/api/rooms/A101&quot;).check(status().is(200)));
  ScenarioBuilder booking = scenario(&quot;create_booking&quot;).exec(
    http(&quot;POST /api/bookings&quot;).post(&quot;/api/bookings&quot;)
      .header(&quot;Content-Type&quot;, &quot;application/json&quot;)
      .body(StringBody(&quot;{&#92;&quot;room&#92;&quot;:&#92;&quot;A101&#92;&quot;,&#92;&quot;slot&#92;&quot;:&#92;&quot;09:00&#92;&quot;}&quot;))
      .check(status().is(200))
  );

  {
    setUp(
      rooms.injectOpen(constantUsersPerSec(70).during(Duration.ofSeconds(30))),
      detail.injectOpen(constantUsersPerSec(20).during(Duration.ofSeconds(30))),
      booking.injectOpen(constantUsersPerSec(10).during(Duration.ofSeconds(30)))
    ).protocols(httpProtocol)
     .assertions(
       global().responseTime().percentile(95.0).lt(75),
       global().failedRequests().percent().lt(1.0)
     );
  }
}</code></pre>

<h4>Demo 3: Live Spec-Driven Migration &amp; Cross-Engine Parity Check on LabFlow</h4>
<p>In <code>chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code>, we load <code>labflow-workload.spec.json</code> and run three runners against the <strong>exact same live LabFlow server</strong> on <code>127.0.0.1:19732</code> (plus an <code>ab</code> sanity anchor on <code>/api/rooms</code>): (A) the Old Tool Baseline built on <code>node:http</code> with a single unified weighted-round-robin loop, (B) a <strong>Broken Literal Port</strong> that made two classic migration mistakes — silently dropping the Open arrival-rate model into a 4-VU Closed loop with leftover <code>110 ms</code> think time, and accidentally equalizing route weights to <code>33/33/33</code> instead of <code>70/20/10</code> — and (C) a <strong>Clean Spec-Driven Port</strong> implemented on a <strong>genuinely separate HTTP stack and scheduler</strong> (Node&#39;s <code>fetch</code>/Undici client with independent per-route open arrival-rate loops, mirroring the 3-scenario <code>k6</code>/<code>Gatling</code> adapters above):</p>

<pre><code class="language-bash">node chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, target <code>127.0.0.1:19732</code>, one run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19732
Loaded Spec: labflow-workload.spec.json (model=open, rate=100 RPS, mix=70/20/10)

Sanity anchor (ab -n 80 -c 4 -k /api/rooms): 514.5 RPS | p95=9ms

=== MIGRATION PARITY CHECK (Same Server, Same Spec, Distinct Engines) ===
Runner                        | Reqs |   RPS  | Mix (R/D/B %)  | p50(ms) | p95(ms) | Parity Verdict
------------------------------+------+--------+----------------+---------+---------+------------------------------
A. Old Tool (node:http WRR)   |  300 |  100.1 | 70/20/10       |     8.3 |    40.1 | REFERENCE BASELINE
B. Broken Literal Port        |   93 |   29.6 | 33/33/33       |    12.5 |    41.5 | FAIL: RPS_DRIFT(70.5%), MIX_DRIFT(36.7pp)
C. New Tool (fetch per-route) |  300 |   99.8 | 70/20/10       |     8.5 |    40.0 | PASS PARITY

=&gt; Broken Port drifted: RPS diff=70.5%, Mix diff=36.7pp, p95 diff=3.5% -&gt; CANNOT compare against old history!
=&gt; Spec-Driven Port (distinct engine) matched: RPS diff=0.3%, Mix diff=0.0pp, p95 diff=0.3% -&gt; passes parity gate!</div>

<p>Look at how crisp that parity check is: the <strong>Broken Literal Port (B)</strong> quietly sent <strong>70.5% less total load</strong> (<code>29.6</code> vs. <code>100.1 RPS</code>) while the <em>share</em> of the slow write route <code>POST /api/bookings</code> more than tripled (<code>33%</code> vs. <code>10%</code>, <code>36.7</code> percentage points of mix drift), even though its absolute write rate barely changed (<code>33% &times; 29.6 &approx; 9.8</code> writes/s vs. <code>10% &times; 100.1 &approx; 10.0</code> writes/s). Now look at the median: the fastest read route, <code>GET /api/rooms</code> (about <code>6 ms</code> on the server), fell from <code>70%</code> to about <code>33%</code> of all samples. It no longer covers the middle of the sorted list, so the median lands on <code>GET /api/rooms/A101</code> (about <code>11 ms</code>) instead. That alone moved <code>p50</code> from <code>8.3 ms</code> to <code>12.5 ms</code> although the server did not change at all! Notice too that <code>p95</code> barely moved (<code>40.1</code> vs. <code>41.5 ms</code>), because in both runs it falls on the slow write route (about <code>38 ms</code>) — a matching <code>p95</code> alone does not prove that a port is correct. If you cut over without running a parity check, your team would spend days hunting a phantom slowdown that only existed in the ported script. By contrast, <strong>Runner C</strong> — running on a completely separate HTTP client (<code>fetch</code>/Undici) and independent per-route open schedulers — stayed within <strong>0.3% RPS</strong>, <strong>0.0 percentage points mix</strong>, and <strong>0.3% <code>p95</code></strong>. That demonstrates how the parity gate catches broken ports across distinct generator implementations; in a real production switch (such as JMeter &rarr; k6 or k6 &rarr; Gatling), run this exact same parity check between the two actual tools against staging before trusting historical Grafana baselines across the cutover.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting automatic HAR-to-k6, Postman-to-k6, or JMX-to-k6 converters without rewriting.</strong> Auto-converters are great for inspecting endpoints quickly, but their raw output almost always includes static asset downloads (CSS/PNG/fonts that belong on a CDN), hardcoded session cookies or expired JWTs, zero correlation between dynamic IDs, and naive Closed loops with recorded browser delays. Treat converted code as a <em>read-only reference draft</em> — extract the clean Workload Spec, write an idiomatic script in the target tool, and always run a parity check before retiring the old suite.</p></div>

<div class="note-ct"><p><strong>How this maps directly to your three environments (cuongthai.com, SWP391 LabFlow, and FPT Software OJT):</strong></p>
<ul>
  <li><strong><code>cuongthai.com</code> (solo Node.js/TypeScript on one 6 GB VPS):</strong> Use <code>autocannon</code> or <code>hey</code> on your Mac for 10-second local before/after checks, and <strong><code>k6</code></strong> in GitHub Actions for PR smoke + scheduled staging runs (never run a heavy JVM load generator on your 6 GB VPS — remember how parallel builds triggered Linux OOM <code>exit 137</code>!).</li>
  <li><strong>SWP391 LabFlow (FPTU capstone):</strong> If your team builds LabFlow in Express/NestJS + Prisma, pick <strong><code>k6</code></strong> so every member writes JS/TS. If your team builds LabFlow in Spring Boot + Maven, pick <strong><code>Gatling</code></strong> (Java DSL) so load tests live right inside <code>src/test/java</code> with native Maven CI failure gates.</li>
  <li><strong>OJT at FPT Software (outsourcing enterprise projects):</strong> Expect QA teams on banking/enterprise clients to run <strong><code>Apache JMeter</code></strong> (especially for SOAP/JDBC/multi-protocol test plans). Do not walk in on week 1 arguing "JMeter is old, rewrite everything in k6!" Instead, read their <code>.jmx</code> plan fluently (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>), add a clean CI <code>.jtl</code> SLO gate if missing, and only propose a spec-driven migration via a 1-page ADR when a concrete pain point justifies it.</li>
</ul></div>

<h3>5. &quot;What if…?&quot;, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three &quot;What if…?&quot; scenarios</h4>
<ul>
  <li><strong>What if a company has three backend languages (Node.js, Spring Boot, Python) — should each team choose its own load tool?</strong> Letting three teams run three incompatible tools fragments Grafana dashboards, CI templates, and on-call runbooks. Most mature platform teams standardize on <strong>one shared Workload Spec + one Prometheus dashboard contract</strong>, and approve at most <strong>two scenario engines</strong> (commonly <code>k6</code> org-wide because almost every developer can read 40 lines of JS, plus <code>Gatling</code> or <code>JMeter</code> only where JVM/protocol requirements genuinely justify it).</li>
  <li><strong>What if we inherit 80 legacy JMeter <code>.jmx</code> scripts — should we migrate all 80 to k6 right now?</strong> Never do a "big-bang rewrite". Use the <strong>strangler-fig pattern</strong>: keep the 75 low-churn JMeter plans frozen behind a CI <code>.jtl</code> gate, write all <em>brand-new</em> services in <code>k6</code>, and migrate only the top 5 high-churn critical journeys one by one with a Demo-3-style parity report.</li>
  <li><strong>What if we switch from JMeter/Locust to k6/Gatling and <code>p95</code> jumps +18% on the exact same staging build?</strong> Do <strong>not</strong> declare a backend regression yet! Audit five generator differences first: (1) Open arrival-rate vs. Closed loop (Coordinated Omission removed), (2) connection-per-VU vs. shared Keep-Alive pool (<code>.shareConnections()</code> in Gatling, <code>noConnectionReuse</code> in k6), (3) HTTP/2 vs. HTTP/1.1, (4) think-time placement inside vs. outside measured groups, and (5) TLS handshake reuse.</li>
</ul>

<h4>Real-world incidents &amp; lessons</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour (15/11/2022):</strong> Both high-profile launches collapsed under real-world launch demand (strictly qualitative — no unverified traffic figures). The lesson for tool selection is blunt: arguing over whether <code>k6</code> is slightly prettier than <code>Gatling</code> is pointless if your team picks a Closed-only quick tool or skips multi-step end-to-end journey testing under an Open arrival-rate model before launch day.</li>
  <li><strong>Cloudflare global 5xx outage (18/11/2025):</strong> A database permission change caused an automatically generated Bot Management feature file to nearly double in size and exceed a hardcoded 200-feature limit in Cloudflare&#39;s core proxy (<code>FL2</code>), triggering widespread <code>5xx</code> errors. Cloudflare&#39;s postmortem committed to validating <em>self-generated configuration files just as strictly as untrusted user input</em>. Apply the exact same rule when migrating load scripts: treat auto-generated/converted test files (HAR &rarr; k6, JMX &rarr; JS) as untrusted drafts that must pass code review and a parity gate before touching staging or CI.</li>
  <li><strong><code>cuongthai.com</code> operational lessons (02/07/2026, 18/08/2026, 10/10/2026):</strong> On <code>cuongthai.com</code>, an unmounted <code>/api/v1/gifs</code> route slipped into production (02/07/2026), an Alpine/musl Dockerfile mismatch caused ~7 minutes of <code>502</code> API downtime (18/08/2026), and a local test/dev run carrying real credentials wrote <strong>98 junk files to the production R2 bucket</strong> and sent real emails to fake addresses (10/10/2026). Those three real incidents teach two tool-selection rules: (1) a lightweight CI smoke test that actually runs on every PR beats a heavyweight enterprise tool nobody runs, and (2) whenever you adopt or migrate to a new load tool, isolate staging credentials and sandbox storage/email <em>before</em> firing the first request.</li>
</ul>

<h4>The attacker&#39;s angle</h4>
<ul>
  <li><strong>Threat 1 — Credential &amp; PII leakage through HAR / Recorder migration:</strong> An engineer exports a browser <code>.har</code> file or records a session with JMeter&#39;s proxy to "save time" building a new script, runs a converter, and commits the output to Git. Inside those headers sit live <code>Authorization: Bearer</code> tokens, admin <code>Cookie</code> sessions, or real user emails/phone numbers. <em>Defense:</em> never commit raw <code>.har</code> files (add <code>*.har</code> to <code>.gitignore</code>), strip all recorded headers, inject test-only credentials strictly via environment variables/CI secrets, and review your repo practices in <a href="/courses/web-security">Web Security</a>.</li>
  <li><strong>Threat 2 — Uploading proprietary <code>.jmx</code> / <code>.har</code> files to random "online converter" websites or unverified plugins:</strong> Free web-based "JMX to k6 online converters" and unvetted third-party plugins receive your internal staging URLs, payload schemas, and any hardcoded API keys. <em>Defense:</em> run only audited open-source tools locally (offline) and never paste internal specs into third-party web converters. And as always from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>, run load tools strictly against systems you own or have written authorization to test (unauthorized traffic floods look identical to DoS attacks — covered in depth in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>6. How teams do this at work</h3>
<p>In a real company, choosing or switching a load-testing tool is never decided in a heated Slack thread — it is documented, approved, and verified with numbers before anyone rewrites production pipelines:</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Architecture Decision Records (ADR)</a>: an ADR captures the context, options considered, decision, and trade-offs in one short Markdown file inside Git so future teammates understand <em>why</em> a tool was chosen.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Write a 1-page Tool Selection ADR</div><div class="lz-nsub">Score candidates against hard vetoes (Open model, protocols), team language, CI exit gate, and existing Prometheus/Grafana stack; get Tech Lead + QA Lead sign-off.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Enforce &quot;Two-Tool Max&quot; &amp; Staging Notice</div><div class="lz-nsub">Pick one quick CLI for local dev checks and one scenario suite in Git; schedule heavy runs on staging with advance notice and an emergency kill switch.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lock SLO Gates Before Coding Scripts</div><div class="lz-nsub">Store the tool-agnostic Workload Spec (mix, arrival rate, <code>p95</code>/error SLOs) in Git; verify CI fails on a deliberate regression before trusting green builds.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ship a Before/After Parity &amp; Release Report</div><div class="lz-nsub">When migrating tools, send the Tech Lead a parity table (RPS, mix, <code>p50</code>/<code>p95</code>/<code>p99</code>); track regression diffs on every release (expanded in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>, and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>).</div></div></div>
</div>

<p>Here is a compact <strong>1-page ADR template</strong> you can drop straight into <code>docs/adr/004-load-testing-tool.md</code> for LabFlow or your OJT team:</p>

<pre><code class="language-text"># ADR-004: Choose Grafana k6 as Primary Load-Testing Tool for LabFlow API

- Status: Accepted (2026-12-27) | Owners: Backend Lead + QA Lead
- Context: LabFlow is an Express/TypeScript + PostgreSQL + Redis API deployed on Docker,
  monitored with Prometheus + Grafana, and built on GitHub Actions. We need PR smoke
  gates (&lt;60s) plus Open-model staging load tests for peak lab-registration hours.
- Hard Vetoes Applied: Must support native Open arrival-rate model and multi-step JWT
  auth journeys -&gt; disqualified Locust (Closed loop), vegeta (stateless target list),
  wrk/autocannon (Closed loop; multi-step chains require hand-coded hooks and lack feeders/checks/thresholds).
- Options Evaluated: k6 (JS/TS, native exit 99, native Prom Remote Write) vs. Gatling
  (JVM/Maven overhead in a Node repo) vs. JMeter (XML diff pain, exit-0 CI wrapper needed).
- Decision: Standardize on k6 for staging/CI + autocannon/hey for 10s local checks.
  Keep a tool-agnostic JSON Workload Spec so future migration stays parity-verifiable.
- Consequences: If we later add JDBC/SOAP legacy targets, keep JMeter scoped only there.</code></pre>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Between k6, JMeter, Gatling, and wrk/autocannon, which tool would you pick for a Node.js + PostgreSQL API, and why?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> I would use a two-tool setup: <code>autocannon</code> or <code>hey</code> for 10-second local before/after micro-benchmarks on a single route, and <strong>k6</strong> for staging and CI because it uses JavaScript (matching our Node.js team), natively supports Open arrival-rate executors, exits non-zero (<code>99</code>) on SLO threshold breaches, and streams directly to Prometheus/Grafana.</li>
      <li><em>Follow-up &quot;Why?&quot; probe:</em> &quot;Why not just use <code>autocannon</code> in CI for everything?&quot; &rarr; Although <code>autocannon</code> can chain simple requests via its <code>requests</code> array (<code>setupRequest</code>/<code>onResponse</code> + <code>context</code>), you must hand-code session wiring, it lacks built-in CSV feeders/checks/SLO thresholds, and it still runs a Closed loop that masks stalls via Coordinated Omission.</li>
      <li><em>Common mistake:</em> Saying &quot;k6 is always the best tool for every company&quot; without mentioning team language, workload model, or protocols where Gatling or JMeter win.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 years] &quot;Our QA team uses JMeter while our backend team wants to move to k6. How would you evaluate and migrate without breaking historical metrics?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> First check whether we truly need to migrate (do any plans rely on JDBC/SOAP/LDAP or non-coding QA maintainers?). If migrating is justified via an ADR, I would avoid a big-bang rewrite: extract a tool-agnostic Workload Spec (arrival rate, traffic mix, CSV data, SLOs), port the top critical journeys idiomatically, run a side-by-side <strong>parity check</strong> against the same staging build to verify RPS/mix/<code>p95</code> match within tolerance, and shadow-run before retiring old plans.</li>
      <li><em>Follow-up &quot;Why?&quot; probe:</em> &quot;Why not just run an online JMX-to-k6 converter?&quot; &rarr; Auto-converters often carry over bad Closed-loop thread settings or stale think times, produce unmaintainable code, and uploading internal <code>.jmx</code> files to third-party web tools risks leaking staging URLs and credentials.</li>
      <li><em>Common mistake:</em> Proposing to delete all JMeter scripts immediately and rewrite everything in one sprint with no parity verification.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;We ported our checkout load test from JMeter to k6, and suddenly <code>p95</code> jumped from 45 ms to 160 ms on the exact same build. Did k6 expose a real bug or is the port wrong?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Either is possible, so I would verify in order: (1) compare server-side Prometheus metrics (RPS, endpoint mix, DB pool wait, CPU) between the two runs — if k6 actually sent more RPS or a heavier write mix, the port drifted; (2) check whether JMeter ran a Closed Thread Group (hiding a stall via Coordinated Omission) while k6 ran an Open <code>constant-arrival-rate</code> executor (exposing real queue buildup!); (3) audit connection reuse (Keep-Alive), HTTP/2, and think-time placement.</li>
      <li><em>Follow-up &quot;Why?&quot; probe:</em> &quot;If server CPU and RPS are identical in both runs, why could client-side <code>p95</code> still differ?&quot; &rarr; Either one generator was itself saturated (CPU/GC/heavy listener/insufficient VUs), or one tool timed including TLS/TCP handshakes (connection reuse off) while the other reused persistent sockets.</li>
      <li><em>Common mistake:</em> Immediately blaming the backend code — or immediately blaming k6 — without comparing server-side RPS, traffic mix, and Open vs. Closed scheduling.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ years] &quot;Design a company-wide load-testing tool strategy for an org with Node.js, Spring Boot, and Python services using Prometheus, Grafana, and GitHub Actions.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Standardize the <strong>contract first, engine second</strong>: every service defines a Git-versioned Workload Spec and publishes a uniform Prometheus metric/tag schema (<code>service</code>, <code>endpoint</code>, <code>testid</code>, <code>git_sha</code>) feeding one shared Grafana dashboard template. Cap approved engines at two (for example <code>k6</code> as the org-wide platform default because of low CI overhead, Open model, and native Prometheus Remote Write, with <code>Gatling</code> allowed for pure Java teams if they export the same summary/SLO gate), enforce PR smoke gates (&lt;60 s) + serialized nightly staging runs with concurrency locks, and keep legacy JMeter quarantined to non-HTTP enterprise protocols.</li>
      <li><em>Follow-up &quot;Why?&quot; probe:</em> &quot;What breaks first when 20 microservices run nightly load tests against shared staging?&quot; &rarr; Uncoordinated overlapping runs pollute each other&#39;s baselines and exhaust shared staging DBs, and unbounded per-test labels/tags can blow up Prometheus TSDB cardinality.</li>
      <li><em>Common mistake:</em> Focusing purely on syntax preferences while ignoring CI governance, staging concurrency isolation, dashboard standardization, and TSDB cardinality.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos on your machine</strong> and verify you get clean real tables on <code>127.0.0.1</code>:<br>
  <code>node chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code><br>
  <code>node chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code><br>
  <code>node chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code></li>
  <li><strong>Test the hard-veto boundary (Demo 1):</strong> In <code>chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code>, lower <code>HICCUP_MS</code> from <code>260</code> to <code>90</code> (keeping <code>SLO_P95_MS = 100</code>) and re-run. Observe how both Closed <code>ab</code> and Open Rate now report <code>PASS</code>, then raise <code>HICCUP_MS</code> to <code>350</code> and record the exact multiplier between Open <code>p95</code> and Closed <code>ab</code> <code>p95</code>. Restore the defaults afterward.</li>
  <li><strong>Test CI budget calibration (Demo 2):</strong> In <code>chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code>, raise <code>CI_P95_BUDGET_MS</code> from <code>60</code> to <code>150</code> while keeping <code>CI_MAX_ERR_PCT = 1.0</code>. Re-run and verify Mode 1 (exit <code>99</code>) and Mode 2b (exit <code>1</code>) <em>still</em> block the PR because of the <code>~3.75%</code> HTTP <code>500</code> error rate, while Mode 2a and Mode 3 still return <code>0</code>. Inspect the generated <code>chay/perf-5-4-chon/ci-export.prom</code> and <code>ci-run.jtl</code> files.</li>
  <li><strong>Test a Spec-Driven workload change (Demo 3) + write your Tool ADR:</strong> Edit <code>chay/perf-5-4-chon/labflow-workload.spec.json</code> to change <code>arrivalRateRps</code> from <code>100</code> to <code>120</code> and <code>trafficMix</code> to <code>60/25/15</code> (summing to 100). Re-run Demo 3 and confirm Runner C still passes parity (<code>PASS PARITY</code>) while Runner B fails. Finally, append a 10-line Tool Selection ADR for your own project (using the template in Section 6) to your <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit cleanly with code <code>0</code>, you have observed Runner C report <code>PASS PARITY</code> on your edited <code>60/25/15</code> spec, and your <code>perf-log.md</code> contains a signed-off Tool Selection ADR listing your hard vetoes, chosen quick CLI, chosen scenario tool, and CI exit gate.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hard Veto (disqualifier)</span><span class="v">A non-negotiable requirement (such as Open arrival-rate modeling or JDBC/SOAP protocol support) that eliminates a tool immediately regardless of score.</span></div>
  <div class="kv"><span class="k">Two-Tool Max Rule</span><span class="v">Limiting a team to at most one quick local CLI plus one Git-tracked scenario framework to avoid maintenance and dashboard sprawl.</span></div>
  <div class="kv"><span class="k">Native CI Exit Gate</span><span class="v">Built-in threshold or assertion evaluation that automatically terminates the CLI process with a non-zero exit code when an SLO fails.</span></div>
  <div class="kv"><span class="k">Tool-Agnostic Workload Spec</span><span class="v">A plain JSON/YAML contract describing arrival rate, workload model, traffic mix, and SLOs independently of any specific load-tool syntax.</span></div>
  <div class="kv"><span class="k">Migration Parity Check</span><span class="v">Running old and new load tools against the exact same server build to prove RPS, traffic mix, status codes, and percentiles match within tolerance.</span></div>
  <div class="kv"><span class="k">Strangler-Fig Migration</span><span class="v">Replacing a legacy test suite incrementally (new services + top critical journeys first) instead of a risky all-at-once rewrite.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A concise Git-tracked Markdown document explaining the context, options, and trade-offs behind choosing or switching a tool.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Filter tools top-down through <strong>four layers</strong>: hard vetoes (workload model &amp; protocol) first, then team language, CI/dashboard fit, and scale/cost.</li>
  <li><strong>Workload model is a hard veto:</strong> in Demo 1&#39;s short-window setup, crossing the exact same <code>260 ms</code> stall gave Closed <code>ab</code> <code>p95 = 11.0 ms</code> (false <code>PASS</code>) versus Open Rate <code>p95 = 151.1 ms</code> (<strong>13.74&times; higher in this setup</strong>, real <code>FAIL</code>) — keeping in mind that the multiplier depends on RPS and run duration.</li>
  <li>Follow the <strong>Two-Tool Max</strong> rule: pair one fast CLI (<code>autocannon</code>/<code>hey</code>/<code>vegeta</code>) for local checks with one scenario suite (<code>k6</code> for Node.js/polyglot, <code>Gatling</code> for Java/Spring Boot, <code>JMeter</code> for multi-protocol/non-coding QA, <code>Locust</code> for Python closed journeys).</li>
  <li>Check <strong>CI exit codes and telemetry</strong> before adopting: <code>k6</code> (exit <code>99</code>) and <code>Gatling</code> block PRs natively, while raw <code>jmeter -n</code> and quick CLIs return <code>0</code> until wrapped by an explicit SLO parser (Demo 2).</li>
  <li>Never migrate scripts by blind auto-conversion: freeze a <strong>Tool-Agnostic Workload Spec</strong>, map concepts idiomatically (remembering <code>iterations/s</code> vs. <code>req/s</code> on multi-step journeys), and run a <strong>migration parity check</strong> across old and new engines (Demo 3: <code>node:http</code> WRR vs. <code>fetch</code>/Undici per-route held <code>0.3%</code> RPS / <code>0.0 pp</code> mix / <code>0.3%</code> <code>p95</code> drift vs. <code>70.5%</code> RPS drift on a broken literal port).</li>
  <li>Document the choice in a 1-page <strong>ADR</strong> and sanitize all recorded HAR/CSV inputs so credentials never leak into Git or third-party converters.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for Open/Closed executors, native thresholds (exit code 99), and Prometheus Remote Write streaming.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Gatling Official Documentation</span><span class="lc-sub">Java, Kotlin, Scala, and JS/TS SDKs, open/closed injection profiles, Maven/Gradle CI assertions, and HTML reports.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache JMeter Official Documentation</span><span class="lc-sub">Best practices for non-GUI CLI runs, Open Model Thread Group, multi-protocol samplers, and .jtl HTML dashboards.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Open vs. Closed Workload Models (k6 Docs)</span><span class="lc-sub">Clear architectural explanation of why Open arrival-rate modeling is essential for avoiding Coordinated Omission.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">ApacheBench (ab) Official Manual</span><span class="lc-sub">Flags including -k (Keep-Alive), -t (timelimit), and -c (concurrency) used in our live cross-check demos.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare 18 November 2025 Outage Postmortem</span><span class="lc-sub">Why auto-generated configuration files must be validated with the same rigor as untrusted user input.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · JMeter, Gatling và các công cụ khác</span>
<h2>Chọn công cụ đo tải: một bảng quyết định, không phải cuộc thi xem ai nổi tiếng hơn</h2>
<p class="lead">Qua Chương 3, 4 và 5, bạn đã cầm trên tay gần như trọn bộ hộp đồ nghề đo tải: <strong>k6</strong>, <strong>Apache JMeter</strong>, <strong>Gatling</strong>, <strong>Locust</strong>, <strong>vegeta</strong> và nhóm công cụ vi đo đóng (<code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>ab</code>). Biết chạy từng công cụ mới chỉ là một nửa kỹ năng — câu hỏi kỹ sư thực chiến ở công ty và trong phòng phỏng vấn là: <em>&quot;Với đội ngũ này, kiểu lưu lượng này và hạ tầng CI này, nên đặt cược vào công cụ nào — và nếu sau này phải đổi công cụ thì chuyển sao cho không làm gãy toàn bộ mốc đo lịch sử?&quot;</em> Học xong bài này, bạn sẽ nắm bảng quyết định bốn trục kèm <strong>phiếu phủ quyết cứng</strong> (Demo 1, chứng minh chạy thật vì sao chọn nhầm công cụ chỉ có mô hình Đóng trong cấu hình cửa sổ ngắn qua cú khựng <code>260 ms</code> làm <code>p95</code> bị giấu thấp hơn <strong>13,74 lần ở cấu hình này</strong> và đảo ngược kết luận phát hành từ <code>FAIL</code> thành <code>PASS</code> giả), so sánh mã thoát CI gốc và histogram định dạng text Prometheus với bẫy mã thoát <code>0</code> im lặng (Demo 2), và tự tay thực hiện <strong>chuyển kịch bản theo chuẩn Workload Spec có kiểm chứng tương đương giữa hai động cơ phát khác nhau</strong> (đối chiếu <code>node:http</code> vòng lặp hợp nhất với <code>fetch</code>/Undici lập lịch riêng từng tuyến: giữ sai lệch RPS chỉ <strong>0,3%</strong>, tỉ lệ tuyến <strong>0,0 điểm phần trăm</strong> và <code>p95</code> <strong>0,3%</strong> — so với bản chuyển mù quáng bị trượt tới <strong>70,5%</strong> RPS và <strong>36,7 điểm phần trăm</strong> tỉ lệ tuyến ở Demo 3).</p>

<h3>1. Bảng quyết định tổng: đặt sáu họ công cụ lên cùng một bàn cân</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong>. Mua thiết bị bếp chỉ vì thấy một đầu bếp nổi tiếng khen trên mạng là con đường ngắn nhất làm quán nhỏ vỡ nợ: một chiếc lò nướng bánh công nghiệp chẳng giúp gì cho xe phở hai người đứng bán, còn một chiếc đồng hồ bấm giờ cầm tay thì không thể chạy buổi tổng duyệt 100 chỗ ngồi. Công cụ đo tải tuân theo đúng quy luật đó:</p>
<ul>
  <li><strong>Công cụ dòng lệnh Đóng siêu nhanh (<code>ab</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>)</strong> là chiếc <em>đồng hồ bấm giờ cầm tay</em> — đo tốc độ múc nước dùng ở một quầy trước và sau khi đổi muôi trong 10 giây.</li>
  <li><strong><code>vegeta</code></strong> là chiếc <em>băng chuyền thả phiếu</em> — bắn request đúng nhịp cố định theo đồng hồ (mô hình Mở) qua ống dẫn Unix gọn gàng mà không cần dựng cả dự án kịch bản.</li>
  <li><strong><code>k6</code>, <code>Gatling</code>, <code>Locust</code> và <code>JMeter</code></strong> là <em>bộ tổng duyệt đầy đủ</em> — mô phỏng trọn hành trình khách hàng nhiều bước (đăng nhập &rarr; xem &rarr; đặt phòng), giữ token phiên, xoay vòng dữ liệu test và chạy tự động theo lịch trong CI.</li>
</ul>

<p>Thay vì học thuộc lòng ưu/nhược điểm rời rạc, hãy lọc ứng viên từ trên xuống qua <strong>bốn tầng kế tiếp nhau</strong>. Công cụ nào rớt ở Tầng 1 bị loại ngay lập tức — biểu đồ HTML đẹp đến mấy cũng không cứu nổi một công cụ không mô phỏng được kiểu tải thật hay không nói được giao thức của hệ thống:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Phiếu phủ quyết cứng (Mô hình &amp; Giao thức)</span><span class="lz-v">Lưu lượng đến theo nhịp <strong>Mở (Open)</strong> hay vòng lặp <strong>Đóng (Closed)</strong>? Có cần hành trình nhiều bước giữ trạng thái không? Có cần giao thức ngoài HTTP như <code>JDBC</code>, <code>SOAP</code>, <code>JMS</code>, <code>gRPC</code> hay trình duyệt thật không? Loại ngay công cụ không đạt tầng này.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Ngôn ngữ đội &amp; Người bảo trì</span><span class="lz-v">Ai là người viết và review PR sửa kịch bản tải? Đội Node.js/TS giữ <code>k6</code> rất nhẹ; đội Java/Kotlin Spring Boot sống cùng <code>Gatling</code>; đội Python/AI hợp <code>Locust</code>; đội QA doanh nghiệp không viết code thường nắm <code>JMeter</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Cổng CI &amp; Hệ bảng số liệu</span><span class="lz-v">Công cụ có tự trả mã thoát khác 0 khi vỡ SLO không? Có đẩy thẳng chỉ số vào Prometheus + Grafana sẵn có không, hay chỉ xuất tệp HTML/CSV tĩnh cần viết thêm script bọc ngoài?</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Quy mô, Chi phí &amp; Đường lui khi đổi</span><span class="lz-v">Một máy phát tải tốn bao nhiêu RAM/CPU? Khi một máy chạm trần có mở rộng nhiều máy dễ không? Neo kịch bản vào một đặc tả trung lập để sau này đổi công cụ không bị trói tay.</span></div>
</div>

<p>Dưới đây là bảng quyết định tổng gom toàn bộ những gì bạn đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Chương 3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Chương 4</a> và các <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">5.3</a>:</p>

<table>
<thead>
<tr><th>Công cụ</th><th>Ngôn ngữ chính</th><th>Mô hình tải</th><th>Kịch bản nhiều bước</th><th>Giao thức</th><th>Cổng thoát CI gốc</th><th>Bảng số liệu / Báo cáo</th><th>Sở trường nhất</th></tr>
</thead>
<tbody>
<tr><td><strong>Grafana k6</strong></td><td>Kịch bản JS / TS trên lõi Go</td><td><strong>Mở &amp; Đóng</strong> (arrival-rate &amp; VU executor)</td><td>Đầy đủ (phiên, <code>SharedArray</code>, check)</td><td>HTTP/1.1, HTTP/2, WebSocket, gRPC, Browser</td><td><strong>Có</strong> (<code>thresholds</code> &rarr; mã thoát <code>99</code>)</td><td>Đẩy thẳng Prometheus Remote Write, InfluxDB, OTel, JSON summary</td><td>API Node.js/TS, Go, đội đa ngôn ngữ cloud-native &amp; GitHub Actions CI</td></tr>
<tr><td><strong>Gatling</strong></td><td>Java, Kotlin, Scala (kèm SDK JS/TS) trên JVM/Netty</td><td><strong>Mở &amp; Đóng</strong> (<code>injectOpen</code> &amp; <code>injectClosed</code>)</td><td>Đầy đủ (phiên, CSV feeder, EL)</td><td>HTTP/1.1, HTTP/2, WebSocket, JMS; gRPC qua thành phần có giấy phép riêng (không có Enterprise: tối đa 5 người dùng và 5 phút mỗi lần chạy)</td><td><strong>Có</strong> (<code>assertions</code> &rarr; Maven/Gradle thoát khác 0)</td><td>Báo cáo HTML tĩnh rất chi tiết; live dashboard qua Enterprise/adapter</td><td>Đội Java/Kotlin Spring Boot (sống chung repo Maven/Gradle)</td></tr>
<tr><td><strong>Apache JMeter</strong></td><td>GUI XML (<code>.jmx</code>) + Groovy/Java</td><td>Mặc định Đóng; Mở qua <code>Open Model Thread Group</code></td><td>Đầy đủ (extractor, CSV Data Set, controller)</td><td><strong>Rộng nhất:</strong> HTTP, JDBC, SOAP, JMS, FTP, LDAP, WS</td><td><strong>Không</strong> (CLI <code>-n</code> thoát <code>0</code>; cần viết bước bọc)</td><td>Báo cáo HTML từ <code>.jtl</code>; live metrics qua Backend Listener</td><td>Đội QA doanh nghiệp (không code), ngân hàng/hệ cũ đa giao thức</td></tr>
<tr><td><strong>Locust</strong></td><td>Python (<code>gevent</code>)</td><td><strong>Vòng lặp VU Đóng</strong> (kể cả khi dùng <code>LoadTestShape</code>)</td><td>Đầy đủ (lớp Python, <code>@task</code>, phiên)</td><td>HTTP/1.1, mở rộng gRPC/WS bằng thư viện Python</td><td>Lỗi request: headless tự thoát <code>1</code> (<code>--exit-code-on-error</code>); ngưỡng <code>p95</code>/tỉ lệ lỗi tuỳ chỉnh: cần listener <code>quitting</code></td><td>Web UI trực tiếp có sẵn (<code>:8089</code>), xuất CSV; Prom qua plugin</td><td>Đội Python/FastAPI/Django/AI cần kịch bản dễ đọc, dễ mở rộng</td></tr>
<tr><td><strong>vegeta</strong></td><td>CLI + ống dẫn Unix / thư viện Go</td><td><strong>Mở tốc độ cố định</strong> (<code>-rate=X/1s</code>)</td><td>Chỉ danh sách đích không trạng thái</td><td>HTTP/1.1, HTTP/2</td><td>Không (nối báo cáo JSON qua <code>jq</code>/script)</td><td>Biểu đồ khoảng CLI, JSON, đồ thị HTML rời</td><td>Đo tốc độ cố định mô hình Mở cho 1&ndash;N endpoint không trạng thái trong pipe</td></tr>
<tr><td><strong>wrk / autocannon / hey / ab</strong></td><td>CLI (C/Lua, Node, Go, C)</td><td><strong>Vòng lặp Đóng</strong> (<code>wrk2</code>: tốc độ cố định <code>-R</code> + hiệu chỉnh CO; số kết nối vẫn cố định)</td><td>Hạn chế (<code>autocannon</code> có mảng <code>requests</code> + <code>setupRequest</code>/<code>onResponse</code>/context, <code>wrk</code> có Lua cho chuỗi đơn giản nhưng phải tự code, thiếu feeder/check/threshold)</td><td>HTTP/1.1 (<code>hey</code> hỗ trợ HTTP/2)</td><td>Không (thoát <code>0</code> kể cả khi <code>p95</code> chậm)</td><td>Tóm tắt dòng lệnh &amp; histogram chữ (<code>hey</code>)</td><td>Vi đo 10 giây trước/sau ngay trên máy dev lúc đang sửa code</td></tr>
</tbody>
</table>

<h4>Kiểm tra Tầng 4: chạy phân tán, tài nguyên máy phát và giấy phép/chi phí</h4>
<p>Khi có từ hai công cụ cùng vượt qua Tầng 1&ndash;3, <strong>Tầng 4</strong> là yếu tố phân định cuối cùng: một máy phát tải tốn bao nhiêu RAM/CPU, mở rộng nhiều máy có thuận tay không (đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>) và tính năng nào nằm sau bản trả phí:</p>

<table>
<thead>
<tr><th>Công cụ</th><th>Tài nguyên máy phát (1 máy)</th><th>Chạy phân tán nhiều máy</th><th>Giấy phép &amp; Chi phí</th></tr>
</thead>
<tbody>
<tr><td><strong>Grafana k6</strong></td><td>Thấp&ndash;Trung bình (lõi Go + VM JS nhúng; tạo RPS lớn với RAM vừa phải)</td><td>Mã nguồn mở qua <strong><code>k6-operator</code></strong> trên Kubernetes; quản lý sẵn qua <strong>Grafana Cloud k6</strong></td><td>Lõi OSS AGPL-3.0; trả phí theo mức dùng với Grafana Cloud k6</td></tr>
<tr><td><strong>Gatling</strong></td><td>Trung bình (tốn khởi động/heap JVM, nhưng Netty bất đồng bộ gánh độ đồng thời cao trên 1 máy)</td><td>Bản OSS chạy đơn máy; điều phối cụm phân tán cần <strong>Gatling Enterprise</strong></td><td>Lõi OSS Apache 2.0; bản trả phí Gatling Enterprise (phân tán, live dashboard, SSO)</td></tr>
<tr><td><strong>Apache JMeter</strong></td><td>Cao (mô hình 1 OS thread/VU ngốn RAM/CPU nhanh nhất; tuyệt đối không chạy GUI)</td><td>Có sẵn chế độ OSS <strong>remote master/worker</strong> (RMI), nhưng đồng bộ tệp dữ liệu &amp; gộp <code>.jtl</code> khá vất vả</td><td>Apache 2.0 (miễn phí mã nguồn mở 100%, gồm cả chạy phân tán)</td></tr>
<tr><td><strong>Locust</strong></td><td>Trung bình (greenlet <code>gevent</code> của Python; 1 worker dính GIL chỉ ăn 1 nhân CPU — nên dùng <code>FastHttpUser</code> + nhiều worker)</td><td>Có sẵn chế độ OSS <strong><code>--master</code> / <code>--worker</code></strong> trên nhiều nhân hoặc nhiều máy</td><td>MIT (miễn phí mã nguồn mở 100%); có tuỳ chọn trả phí Locust Cloud</td></tr>
<tr><td><strong>vegeta</strong></td><td>Rất thấp (nhị phân Go tĩnh siêu gọn)</td><td>Không có bộ điều phối sẵn; tự chia tải qua nhiều máy/K8s Job rồi gộp kết quả bằng <code>vegeta report</code></td><td>MIT (miễn phí mã nguồn mở 100%)</td></tr>
<tr><td><strong>wrk / autocannon / hey / ab</strong></td><td>Rất thấp (nhị phân C/Go hoặc tiến trình Node nhẹ)</td><td>Chỉ chạy 1 máy (muốn mở rộng phải tự bắn song song qua SSH/container)</td><td>Apache / MIT (miễn phí mã nguồn mở 100%)</td></tr>
</tbody>
</table>

<div class="callout ok"><p><strong>Luật &quot;Tối đa Hai Công Cụ&quot; (Two-Tool Max):</strong> Một đội kỹ sư vận hành khoẻ gần như không bao giờ duy trì bốn công cụ đo tải cùng lúc. Hãy chốt chuẩn đúng <strong>một công cụ CLI nhanh</strong> để dev tự đo 10 giây trên máy cá nhân (ví dụ <code>autocannon</code> hoặc <code>hey</code>, cộng thêm <code>vegeta</code> khi cần bắn đều tốc độ cố định) và <strong>một bộ kịch bản đầy đủ</strong> lưu trong Git để chạy staging và CI (ví dụ <code>k6</code> cho đội Node.js/đa ngôn ngữ, hoặc <code>Gatling</code> cho đội Java/Spring Boot). Mỗi công cụ dư thừa sẽ nhân đôi công học việc, công bảo trì CI và làm phân mảnh bảng Grafana.</p></div>

<h3>2. Ngôn ngữ đội đang dùng và mô hình tải cần có: hai bộ lọc gạch tên công cụ sai nhanh nhất (Demo 1)</h3>
<p>Vì sao <strong>ngôn ngữ đội đang dùng</strong> lại nặng ký đến vậy khi đi làm thật? Bởi vì kịch bản đo tải không phải thứ viết một lần rồi bỏ tủ — cứ mỗi lần API thêm một trường bắt buộc, đổi header xác thực hay tách route, lập trình viên cần sửa kịch bản tải ngay trong cùng Pull Request đó. Nếu đội Node.js + TypeScript chọn một bộ Scala hay XML JMeter mà cả đội chỉ một bạn QA đọc nổi, bộ test sẽ nhanh chóng lạc hậu sau hai sprint rồi bị tắt im lặng khỏi CI. Ngược lại, ép một đội QA ngân hàng không chuyên lập trình đang giữ 60 kế hoạch JMeter chạy JDBC/SOAP phải viết lại hết sang Go/TypeScript trong một tuần chắc chắn sẽ gây đứt gãy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Software Teamwork 7.1 — Lập trình viên và tester</a>: dev và QA phụ trách các tầng chất lượng khác nhau và phối hợp bằng đặc tả chung, bàn giao rõ ràng thay vì &quot;ném code qua tường&quot;. Trong đo hiệu năng, điều đó có nghĩa là cùng chốt chung một đặc tả tải (Workload Spec) và tiêu chí SLO, ngay cả khi dev chạy smoke nhanh bằng công cụ này còn QA chạy hồi quy doanh nghiệp bằng công cụ khác.</p></div>

<p>Tuy nhiên, ngôn ngữ đội vẫn chỉ là <strong>tiêu chí chấm điểm ưu tiên</strong>, còn <strong>mô hình tải và giao thức là phiếu phủ quyết cứng (hard veto)</strong>. Nhắc lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>: lưu lượng web công khai (như cổng đăng ký phòng LabFlow mở lúc 08:00 hay đợt flash sale Shopee) vận hành theo <strong>mô hình tải Mở (Open workload model)</strong> — người dùng mới vẫn bấm vào theo đồng hồ thực dù máy chủ đang khựng. Nếu đội chọn một công cụ chỉ chạy Đóng chỉ vì quen tay, lỗi <em>coordinated omission</em> (bỏ sót có phối hợp) có thể biến một lần vỡ SLO thật thành dấu tick xanh giả.</p>

<h4>Demo 1: Bộ chấm điểm bảng quyết định + Chứng minh chạy thật vì sao Mô hình tải là phiếu phủ quyết cứng</h4>
<p>Trong <code>chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code>, Phần A chạy một bộ chấm điểm minh bạch có phiếu phủ quyết cứng trên sáu hồ sơ đội ngũ thật (từ <code>cuongthai.com</code>, LabFlow Spring Boot đến đội QA ngân hàng ở FPT Software và đội FastAPI). Sau đó Phần B bật một máy chủ LabFlow thật trên <code>127.0.0.1:19730</code> (độ trễ nền <code>5 ms</code> cộng <strong>đúng một cú khựng <code>260 ms</code></strong> tại mốc <code>t = +800 ms</code>) rồi bắn bằng <strong>cả hai kiểu</strong>: công cụ CLI Đóng thật (<code>ab -t 2 -c 10 -k</code>, chạy trọn 2 giây cắt thẳng qua cú khựng) và máy phát tốc độ cố định Mở (<code>120 req/s</code>), đối chiếu với SLO <code>p95 &lt; 100 ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs (trích hàm chấm điểm)</span>
function scoreTool(tool, req) {
  const vetoes = [];
  if (req.needOpen &amp;&amp; !tool.openModel) vetoes.push(&#39;NO_OPEN_MODEL&#39;);
  if (req.needMultiStep &amp;&amp; !tool.multiStep) vetoes.push(&#39;NO_MULTISTEP&#39;);
  if (!tool.protocols.includes(req.needProtocol)) vetoes.push(&#96;NO_&#36;{req.needProtocol.toUpperCase()}&#96;);
  if (req.needNonCodingGui &amp;&amp; !tool.nonCodingGui) vetoes.push(&#39;NO_GUI&#39;);
  if (vetoes.length &gt; 0) return { score: -1, vetoes }; <span class="tok-comment">// phiếu phủ quyết cứng — loại ngay lập tức</span>

  let score = 0;
  if (tool.langs.includes(req.teamLang)) score += 35;  <span class="tok-comment">// tiêu chí mềm nặng ký nhất: ngôn ngữ đội</span>
  if (req.needOpen &amp;&amp; tool.openModel) score += 20;
  if (req.needMultiStep &amp;&amp; tool.multiStep) score += 15;
  if (req.needCiNativeGate &amp;&amp; tool.ciNativeGate) score += 15;
  if (req.needPromNative &amp;&amp; tool.promNative) score += 10;
  if (req.quickLocalOnly &amp;&amp; tool.quickOneLiner) score += 35;
  if (!req.quickLocalOnly &amp;&amp; !tool.quickOneLiner) score += 10;
  score += tool.startupSpeed;
  return { score, vetoes: [] };
}</code></pre>

<p>Chạy Demo 1 trên máy bạn (cần Node 22+ và <code>ab</code>; mất khoảng 5 giây):</p>
<pre><code class="language-bash">node chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, đích <code>127.0.0.1:19730</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19730

=== PART A: TOOL DECISION MATRIX SCORER (Hard Vetoes + Weighted Fit) ===
Team Profile                                | Top Pick       | Runner-Up   | Vetoed Tools (Reason)
--------------------------------------------+----------------+-------------+----------------------------------------
1. cuongthai.com (Node/TS, PR CI + Prom)    | k6(110)        | Gatling(98) | Locust[NO_OPEN_MODEL], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_OPEN_MODEL]
2. LabFlow Java (Spring Boot + Maven CI)    | Gatling(98)    | JMeter(82)  | Locust[NO_OPEN_MODEL], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_OPEN_MODEL]
3. FPT OJT Bank QA (GUI + JDBC/SOAP)        | JMeter(62)     | —           | k6[NO_JDBC], Gatling[NO_JDBC], Locust[NO_JDBC], vegeta[NO_MULTISTEP], wrk/ac/hey[NO_MULTISTEP]
4. FastAPI + AI Team (Python journeys)      | Locust(64)     | k6(30)      | vegeta[NO_MULTISTEP], wrk/ac/hey[NO_MULTISTEP]
5. 10s local refactor A/B on 1 route        | wrk/ac/hey(75) | k6(40)      | none
6. Strict Open RPS pipe on 1 endpoint       | vegeta(95)     | k6(25)      | Locust[NO_OPEN_MODEL], wrk/ac/hey[NO_OPEN_MODEL]

=== PART B: WHY WORKLOAD MODEL IS A HARD VETO (Live 127.0.0.1:19730, SLO p95 &lt; 100ms) ===
Server profile: 5ms base latency + one 260ms stall at t=+800ms (both runs cross the stall)

Generator Type                 | Reqs |   RPS   | StallHits | PeakFly |  p50(ms) |  p95(ms) |  p99(ms) | Max(ms) | SLO Verdict
-------------------------------+------+---------+-----------+---------+----------+----------+----------+---------+---------------
1. Closed CLI (ab -t 2 -c 10)  | 2218 |  1105.4 |        10 |      10 |      7.0 |     11.0 |     23.0 |   264.0 | PASS (WRONG!)
2. Open Rate (120 req/s)       |  288 |   120.1 |        32 |      33 |      7.3 |    151.1 |    246.6 |   267.6 | FAIL (CAUGHT!)

=&gt; Both runs crossed the exact 260ms stall (ab hit 10 reqs at 1105.4 RPS, max=264ms; Open hit 32 reqs at 120.1 RPS, max=267.6ms).
=&gt; In this short window, Closed ab diluted those 10 stalled reqs under 2218 fast samples: p95=11.0ms vs Open p95=151.1ms (13.74x in this setup).
=&gt; Note: the ratio depends on RPS and run duration (a 60s run with one 260ms stall pushes the spike to p99.9/max instead of p95).</div>

<p>Hãy đọc kỹ Phần B vì đây là lý do tầng phủ quyết cứng tồn tại — đồng thời cần ghi rõ <em>hai giới hạn</em> của phép đo này. Nhìn cột <code>StallHits</code> và <code>Max(ms)</code>: <strong>cả hai lần chạy đều đi xuyên qua đúng cú khựng <code>260 ms</code> y hệt nhau</strong> (<code>ab</code> ghi nhận <code>Max = 264,0 ms</code>, Mở ghi nhận <code>Max = 267,6 ms</code>). Trong <code>260 ms</code> đó, vòng lặp Đóng <code>ab -c 10</code> làm cả 10 kết nối đứng chờ im lìm (<code>StallHits = 10</code>), rồi pha loãng 10 request chậm đó dưới <code>2.218</code> mẫu chạy nhanh — báo <code>p95 = 11,0 ms</code> và đóng dấu <strong><code>PASS (WRONG!)</code></strong>. Ngược lại, máy phát Mở vẫn giữ nhịp <code>120 req/s</code> (<code>StallHits = 32</code>, <code>PeakFly = 33</code>), phơi bày <strong><code>p95 = 151,1 ms</code> (cao gấp 13,74 lần trong cấu hình này)</strong> và <strong><code>p99 = 246,6 ms</code></strong>, chặn bản phát hành kịp thời với kết luận <strong><code>FAIL (CAUGHT!)</code></strong>. Tuy nhiên, cần lưu ý hai điểm khi đọc hệ số <strong>13,74 lần</strong>: (1) <code>ab -c 10</code> không giới hạn nhịp nên bắn khoảng <strong>1.105 RPS</strong> trong khi bộ Mở bắn <strong>120 RPS</strong>, tức hai lần đo khác cả mức tải lẫn mô hình đến; và (2) bộ Mở thấy cú khựng ở <code>p95</code> trong cửa sổ ngắn <code>2,4 s</code> này vì <code>32 / 288 &approx; 11% &gt; 5%</code> số request dính khựng — nếu chạy <code>60 s</code> với đúng một cú khựng <code>260 ms</code> (<code>32 / 7.200 &approx; 0,44%</code>, nhỏ hơn cả <code>1%</code> lẫn <code>0,5%</code>), cả <code>p95</code>, <code>p99</code> lẫn <code>p99,5</code> tổng của bộ Mở đều <code>PASS</code> (cú khựng chỉ còn lộ ở <code>p99,9</code>/<code>Max</code> hoặc cửa sổ từng giây của Grafana). Vì thế, <code>13,74&times;</code> chỉ đúng cho cấu hình thử nghiệm này, không phải hệ số cố định chung của mọi bài đo mô hình Đóng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn công cụ theo phong trào (làm đẹp CV) và bỏ qua phiếu phủ quyết mô hình Mở.</strong> Chọn công cụ chỉ vì đọc một bài blog nói &quot;công cụ X bắn RPS cao nhất&quot; — hoặc cố ép công cụ chỉ chạy Đóng như <code>ab</code>/<code>wrk</code>/<code>Locust</code> mặc định vào API mở bán flash sale — sẽ tạo ra bộ test hoặc không ai bảo trì nổi, hoặc che giấu sạch hàng đợi phình to khi máy chủ khựng vì coordinated omission. Luôn kiểm <em>mô hình tải + giao thức</em> như phiếu phủ quyết cứng trước, rồi mới chọn công cụ khớp nhất với ngôn ngữ cả đội viết hằng ngày.</p></div>

<h3>3. Tích hợp CI và bảng số liệu: vì sao mã thoát và định dạng chỉ số quyết định nỗi đau hằng ngày (Demo 2)</h3>
<p>Một công cụ đo tải mà bạn chỉ bật chạy tay trên laptop một lần trước ngày ra mắt sẽ ngừng bảo vệ hệ thống ngay tuần tiếp theo. Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>, bạn đã thấy các đội vận hành thực chiến gắn load test vào hai vòng tự động: <strong>cổng smoke PR</strong> chạy nhanh (30&ndash;60 giây) và <strong>bài chạy staging hằng đêm</strong> đẩy chỉ số trực tiếp vào Prometheus + Grafana nằm ngay cạnh đồ thị CPU, trễ vòng lặp sự kiện (event loop lag) và connection pool của PostgreSQL.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Bước, mã thoát, và cái cờ giấu mất cú hỏng</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a>: CI chỉ chặn một Pull Request lỗi khi bước chạy trả về mã thoát khác 0, và ngưỡng đạt/không đạt phải rút ra từ SLO đã thống nhất thay vì ước đoán cảm tính. Ở đây ta so sánh độ trơn tru khi nối từng họ công cụ đo tải vào cổng CI và đường ống bảng số liệu đó.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Dựng trên CI</span><span class="lz-t">Khởi động nhị phân / container</span><span class="lz-d">Nhị phân Go đơn lẻ (<code>k6</code>, <code>vegeta</code>, <code>hey</code>) bật dưới 1 giây; bộ JVM (<code>Gatling</code>, <code>JMeter</code>) cần JDK và bộ đệm gói Maven/Gradle.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Chạy &amp; Gắn nhãn</span><span class="lz-t">Đính <code>git_sha</code> &amp; <code>testid</code></span><span class="lz-d">Gắn nhãn theo từng endpoint và mã commit để một tuyến ghi chậm không bị che lấp trong trung bình tuyến đọc nhanh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Chốt mã thoát</span><span class="lz-t">Mã lỗi gốc vs. script bọc</span><span class="lz-d"><code>k6</code> tự thoát <code>99</code> và <code>Gatling</code> làm đỏ Maven/Gradle; còn <code>jmeter -n</code> trần và <code>ab</code> thoát <code>0</code> nếu bạn không viết bước phân tích bọc ngoài!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Đổ số liệu</span><span class="lz-t">TSDB trực tiếp + artifact PR</span><span class="lz-d">Đẩy sang Prometheus/Grafana để soi song song với máy chủ, đồng thời tải lên báo cáo HTML/JSON trong bước <code>if: always()</code>.</span></div>
</div>

<table>
<thead>
<tr><th>Chiều tích hợp CI &amp; Bảng số liệu</th><th>k6</th><th>Gatling</th><th>JMeter</th><th>Locust</th><th>vegeta / CLI nhanh</th></tr>
</thead>
<tbody>
<tr><td><strong>Gánh nặng trên runner CI</strong></td><td>Một tệp nhị phân Go nhỏ / ảnh Docker nhẹ</td><td>Cần JDK + cache Maven/Gradle (đã sẵn trong repo Spring)</td><td>Cần JDK + gói JMeter + các JAR plugin</td><td>Cần môi trường ảo Python + cài <code>locust</code></td><td>Nhị phân bật tức thì (hoặc <code>npx</code> cho <code>autocannon</code>)</td></tr>
<tr><td><strong>Mã thoát SLO gốc</strong></td><td><strong>Có</strong> (thoát <code>99</code> khi vỡ threshold)</td><td><strong>Có</strong> (thoát khác 0 khi trượt assertion)</td><td><strong>Không</strong> (<code>-n</code> trần thoát <code>0</code>; phải bọc parser <code>.jtl</code>/Taurus/plugin Maven)</td><td>Lỗi request: headless tự thoát <code>1</code> (<code>--exit-code-on-error</code>); ngưỡng <code>p95</code>/tỉ lệ lỗi tuỳ chỉnh: cần listener <code>quitting</code></td><td><strong>Không</strong> (tự đọc JSON/stdout bằng bash/Node/<code>jq</code>)</td></tr>
<tr><td><strong>Đẩy trực tiếp Prometheus / Grafana</strong></td><td><strong>Tích hợp sẵn</strong> (<code>-o experimental-prometheus-rw</code>, Native Histogram)</td><td>Bản Enterprise / adapter rời (bản OSS mạnh nhất ở báo cáo HTML)</td><td>Qua Backend Listener (InfluxDB/Graphite) hoặc plugin Prom</td><td>Qua exporter Prometheus của cộng đồng</td><td>Không tích hợp sẵn (xuất đồ thị rời <code>vegeta plot</code> / JSON)</td></tr>
<tr><td><strong>Tệp artifact để review PR</strong></td><td><code>--summary-export</code> JSON + bảng Markdown step summary</td><td>Bảng điều khiển HTML tĩnh đầy đủ (tải lên <code>target/gatling/</code>)</td><td>Báo cáo HTML qua cờ <code>-e -o</code> (sinh từ <code>.jtl</code>)</td><td>Tệp CSV thống kê + báo cáo HTML tuỳ chọn (<code>--html</code>)</td><td>Văn bản / NDJSON / <code>plot.html</code></td></tr>
</tbody>
</table>

<h4>Demo 2: So sánh chạy thật mã thoát CI và xuất chỉ số trên LabFlow</h4>
<p>Trong <code>chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code>, ta dựng máy chủ LabFlow thật tại <code>127.0.0.1:19731</code> trong đó tuyến <code>/api/bookings</code> cố ý bị thoái lui: <code>p95</code> quanh <code>93 ms</code> (vượt trần <code>CI_P95_BUDGET_MS = 60 ms</code>) và tỉ lệ lỗi HTTP <code>500</code> quanh <code>3,3%&ndash;3,75%</code> (vượt trần <code>CI_MAX_ERR_PCT = 1,0%</code>). Chế độ 1 và 2 mô phỏng hành vi cổng CI và tệp xuất của k6/Gatling so với JMeter <code>-n</code> trần và JMeter bọc bộ phân tích <code>.jtl</code> bằng Node.js (ghi ra tệp chuẩn Prometheus <code>ci-export.prom</code> và tệp <code>.jtl</code> 17 cột <code>ci-run.jtl</code> thật); Chế độ 3 chạy nhị phân <strong><code>ab 2.3</code> thật</strong> vào đúng tuyến đang hỏng đó:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs (trích so sánh cổng CI)</span>
const m1Fail = m1.bookingP95 &gt;= CI_P95_BUDGET_MS || m1.errPct &gt;= CI_MAX_ERR_PCT;
const m1Exit = m1Fail ? 99 : 0;   <span class="tok-comment">// k6 tự thoát mã 99 khi vỡ ngưỡng threshold</span>

const m2RawExit = 0;              <span class="tok-comment">// JMeter -n chạy trần luôn thoát 0 dù có HTTP 500 hay rớt assertion</span>
const m2WrappedExit = (m2.bookingP95 &gt;= CI_P95_BUDGET_MS || m2.errPct &gt;= CI_MAX_ERR_PCT) ? 1 : 0;</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, đích <code>127.0.0.1:19731</code>, một lần chạy — Chế độ 1&ndash;2 là mô phỏng Node cho tệp/mã thoát kiểu k6/Gatling/JMeter, Chế độ 3 chạy <code>ab 2.3</code> thật; máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19731
Note: Modes 1-2 are Node simulations of k6/Gatling/JMeter CI artifacts; Mode 3 runs real ab 2.3.
CI Budget: /api/bookings p95 &lt; 60ms AND error_rate &lt; 1.0%

=== CI INTEGRATION &amp; TELEMETRY COMPARISON (Live 127.0.0.1:19731) ===
Tool Style                        | Wall(ms) | Book p95 | Book Err% | Sim Exit | CI Gate   | Telemetry Artifact
----------------------------------+----------+----------+-----------+----------+-----------+-----------------------------
1. k6 / Gatling (native gate)     |      332 |   92.9ms |     3.75% |       99 | BLOCK PR  | ci-export.prom (877 B)
2a. JMeter raw CLI (-n, no wrap)  |      329 |   93.4ms |     3.75% |        0 | GREEN(!)  | ci-run.jtl (27791 B)
2b. JMeter + custom JTL parser    |      329 |   93.4ms |     3.75% |        1 | BLOCK PR  | parsed ci-run.jtl -&gt; exit 1
3. Quick CLI (real ab 2.3)        |      368 |   94.0ms |     3.33% |        0 | GREEN(!)  | stdout text only (no Prom)

--- Excerpt of Prometheus export (ci-export.prom) ---
# HELP loadtest_http_req_duration_ms HTTP request duration by endpoint
# TYPE loadtest_http_req_duration_ms histogram
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;10&quot;} 0
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;25&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;50&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;75&quot;} 70
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;100&quot;} 80
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;250&quot;} 80
loadtest_http_req_duration_ms_bucket{endpoint=&quot;/api/bookings&quot;,le=&quot;+Inf&quot;} 80
loadtest_http_req_duration_ms_sum{endpoint=&quot;/api/bookings&quot;} 1839.5
loadtest_http_req_duration_ms_count{endpoint=&quot;/api/bookings&quot;} 80
# TYPE loadtest_http_req_failed_rate gauge
loadtest_http_req_failed_rate{endpoint=&quot;/api/bookings&quot;} 0.0375

=&gt; Takeaway: Native threshold exit codes + Prometheus export eliminate brittle CI glue scripts.
=&gt; If your team uses JMeter or quick CLIs in CI, you MUST add an explicit parser step that exits non-zero.</div>

<p>Chú ý hai chi tiết vận hành rất thật trong bảng trên. Thứ nhất, trên <strong>cùng một tuyến API đang lỗi</strong> (<code>p95 &approx; 93&ndash;94 ms</code>, <code>3,33%&ndash;3,75%</code> lỗi HTTP 500), Chế độ 1 tự chặn PR bằng mã thoát <code>99</code> và xuất tệp <code>877</code> byte <strong>mô phỏng định dạng text histogram chuẩn Prometheus do script Node tự ghi</strong> (gồm đủ <code>_bucket</code>, <code>_sum</code> và <code>_count</code> — lưu ý rằng <code>k6</code> thật không xuất tệp <code>.prom</code> này mà đẩy trực tiếp qua Remote Write <code>-o experimental-prometheus-rw</code>, và Grafana không đọc thẳng tệp <code>.prom</code> mà phải qua Prometheus scrape hoặc nhận đẩy vào trước); trong khi Chế độ 2a (<code>jmeter -n</code> chạy trần) và Chế độ 3 (<code>ab 2.3</code> thật) đều trả về <code>0</code> — hiện <strong>dấu tick xanh giả trên CI</strong> cho tới khi bạn gắn thêm bước phân tích chặn lỗi (Chế độ 2b, thoát <code>1</code>). Thứ hai, nhìn dung lượng tệp: mới chỉ 240 dòng <code>.jtl</code> thô đã nặng <code>27.791</code> byte (gấp ~32 lần tệp histogram dạng text gộp sẵn) — ở một lần đo 10 phút tốc độ cao, tệp CSV từng request có thể phình hàng trăm megabyte nếu không đẩy luồng chỉ số hay cắt bớt cột.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng &quot;chạy được trong GitHub Actions&quot; là đã &quot;bảo vệ được nhánh main&quot;.</strong> Công cụ nào cũng gõ được vào một bước YAML, nhưng nếu lệnh trả về mã thoát <code>0</code> ngay cả khi <code>p95</code> tăng gấp đôi hay lỗi <code>500</code> vọt lên — hoặc khi đổi công cụ bạn đổi luôn tên nhãn metric làm đứt sạch bảng Grafana cũ — thì CI chỉ còn là hình thức. Trước khi chốt công cụ, hãy thử trên một tuyến cố ý làm hỏng và kiểm hai việc: (1) CI có tự báo đỏ không? và (2) kỹ sư có đặt được đường <code>p95</code> phía tải ngay trên đồ thị CPU/CSDL máy chủ trên cùng một trục thời gian không?</p></div>

<h3>4. Chuyển kịch bản giữa công cụ mà không làm gãy mốc đo cũ (Demo 3)</h3>
<p>Sớm muộn gì bạn cũng sẽ tiếp nhận một bộ kịch bản ở công cụ cũ rồi cần chuyển sang công cụ mới — chẳng hạn chuyển kế hoạch <code>.jmx</code> của JMeter sang <code>k6</code> khi đội Node.js đứng ra sở hữu, hoặc đưa bản thử <code>k6</code> sang <code>Gatling</code> bên trong monorepo Spring Boot. Phần lớn các đợt chuyển đổi thất bại đều vướng cùng một lỗi: <strong>dịch cú pháp từng dòng một</strong> (hoặc bấm công cụ chuyển đổi tự động) rồi vội vàng xoá bản cũ.</p>

<p>Hãy nghĩ tới việc mang công thức nấu phở sang một chi nhánh mới dùng loại bếp khác. Bạn <strong>không</strong> dịch máy móc &quot;vặn núm trái Bếp A sang nấc 4&quot; thành &quot;vặn núm trái Bếp B sang nấc 4&quot; — vì nấc 4 ở Bếp B có khi chỉ nóng bằng một nửa! Thay vào đó, bạn viết ra <strong>phiếu công thức độc lập với bếp</strong> (nước dùng 95&deg;C, tỉ lệ 70% tái / 20% nạm / 10% đặc biệt, 100 bát/giờ, khách chờ tối đa 3 phút), chỉnh Bếp B đạt đúng các thông số vật lý đó, rồi nấu thử song song hai bếp để kiểm chứng độ giống nhau.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Chốt đặc tả</span><span class="lz-t">Viết Workload Spec trung lập</span><span class="lz-d">Chốt mô hình (Mở/Đóng), nhịp đến, thời lượng, tỉ lệ tuyến và ngân sách SLO vào một tệp JSON/YAML thuần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Tách dữ liệu</span><span class="lz-t">Dùng chung CSV &amp; biến môi trường</span><span class="lz-d">Giữ tài khoản test, mã phòng và <code>BASE_URL</code> trong tệp CSV/env trung lập để cả hai công cụ đọc đúng cùng đầu vào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Ánh xạ ý nghĩa</span><span class="lz-t">Chuyển bản chất, không dịch cú pháp</span><span class="lz-d">Ánh xạ executor/injection, feeder, nối token, tái sử dụng kết nối và ngưỡng SLO đúng kiểu của công cụ đích.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Kiểm tương đương</span><span class="lz-t">Chạy cũ &amp; mới song song so số</span><span class="lz-d">Đo cùng một bản dựng staging để chứng minh RPS thật, tỉ lệ tuyến, mã trạng thái và <code>p50</code>/<code>p95</code> khớp trong sai số cho phép.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Chạy bóng &amp; Cắt</span><span class="lz-t">Giữ song song 1&ndash;2 tuần rồi đóng</span><span class="lz-d">Chạy cả hai bộ theo lịch trên staging (tuyệt đối không chạy chồng giờ!), xác nhận xu hướng trùng khớp rồi mới lưu trữ bản cũ.</span></div>
</div>

<p>Dùng <strong>bảng ánh xạ khái niệm</strong> dưới đây mỗi khi bạn chuyển kịch bản giữa bốn bộ kịch bản chính:</p>

<table>
<thead>
<tr><th>Khái niệm trong đặc tả chuẩn</th><th>k6 (JS)</th><th>Gatling (Java DSL)</th><th>Apache JMeter</th><th>Locust (Python)</th></tr>
</thead>
<tbody>
<tr><td><strong>Nhịp đến Mở</strong> (<code>100 iteration/s</code> = <code>100 req/s</code> khi 1 req/iteration)</td><td><code>executor: &#39;constant-arrival-rate&#39;</code>, <code>rate: 100</code></td><td><code>injectOpen(constantUsersPerSec(100).during(...))</code></td><td><code>Open Model Thread Group</code> (<code>rate(100/sec)</code>)</td><td><em>Không hỗ trợ gốc</em> (vòng lặp VU Đóng; ghép <code>k6</code>/<code>vegeta</code> nếu bắt buộc Mở)</td></tr>
<tr><td><strong>Độ đồng thời Đóng</strong> (<code>50 VU</code>)</td><td><code>executor: &#39;constant-vus&#39;</code>, <code>vus: 50</code></td><td><code>injectClosed(constantConcurrentUsers(50).during(...))</code></td><td><code>Thread Group</code> cổ điển (<code>Threads = 50</code>)</td><td><code>locust -u 50 -r 10</code> (<code>HttpUser</code> / <code>FastHttpUser</code>)</td></tr>
<tr><td><strong>Dữ liệu test CSV dùng chung</strong></td><td><code>new SharedArray(...)</code> + <code>scenario.iterationInTest % data.length</code></td><td><code>csv(&quot;users.csv&quot;).circular()</code></td><td><code>CSV Data Set Config</code> (<code>Recycle on EOF = true</code>)</td><td>Đọc CSV lúc nạp module + chỉ số an toàn luồng / <code>itertools.cycle</code></td></tr>
<tr><td><strong>Nối token đăng nhập</strong></td><td><code>const token = res.json(&#39;token&#39;)</code></td><td><code>.check(jsonPath(&quot;&#36;.token&quot;).saveAs(&quot;tok&quot;))</code> + <code>#{tok}</code></td><td><code>JSON Extractor</code> + <code>&#36;{tok}</code></td><td><code>self.token = res.json()[&quot;token&quot;]</code> trong <code>on_start()</code></td></tr>
<tr><td><strong>Cổng đạt/không đạt SLO</strong></td><td><code>thresholds: { &#39;http_req_duration&#39;: [&#39;p(95)&lt;75&#39;] }</code></td><td><code>.assertions(global().responseTime().percentile(95.0).lt(75))</code></td><td><code>Duration Assertion</code> + script cổng <code>.jtl</code> bên ngoài</td><td>Lỗi request tự thoát <code>1</code> ở chế độ headless (<code>--exit-code-on-error</code>); ngưỡng <code>p95</code>/tỉ lệ lỗi tuỳ chỉnh dùng listener <code>quitting</code> đặt <code>environment.process_exit_code = 1</code></td></tr>
<tr><td><strong>Thời gian nghĩ (Think time)</strong></td><td><code>sleep(1)</code></td><td><code>.pause(Duration.ofSeconds(1))</code></td><td><code>Uniform Random Timer</code> / <code>Constant Timer</code></td><td><code>wait_time = between(0.8, 1.2)</code></td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Chú ý đơn vị khi chuyển hành trình nhiều bước (<code>iteration/s</code> vs. <code>req/s</code>):</strong> Trong <code>k6</code>, tham số <code>rate</code> của <code>constant-arrival-rate</code> là <em>số vòng lặp (iteration) mỗi giây</em>; trong Gatling, <code>constantUsersPerSec</code> là <em>số người dùng mới (hành trình) mỗi giây</em> (và <code>Open Model Thread Group</code> của JMeter cũng phát theo số vòng lặp/giây). Con số này chỉ bằng <code>req/s</code> <strong>khi mỗi kịch bản gửi đúng 1 HTTP request</strong> (như hai đoạn mã từng tuyến đơn bên dưới). Với một <strong>hành trình 3 request</strong> (vd đăng nhập &rarr; tìm phòng &rarr; đặt phòng), muốn bắn <strong>99 req/s</strong> bạn phải đặt <code>rate = 33</code> (hoặc <code>constantUsersPerSec(33)</code>) vì <code>33 hành trình/s &times; 3 request = 99 req/s</code> — đặt nhầm <code>rate = 99</code> sẽ bắn thành <code>297 req/s</code> (gấp 3 lần đặc tả!).</p></div>

<p>Xem tệp đặc tả tải trung lập lưu tại <code>chay/perf-5-4-chon/labflow-workload.spec.json</code> — chỉ hơn 20 dòng JSON gọn gàng mà bất kỳ dev backend, QA hay tech lead nào cũng đọc hiểu trong 15 giây:</p>

<pre><code class="language-json">{
  &quot;specVersion&quot;: &quot;1.0&quot;,
  &quot;service&quot;: &quot;labflow-api&quot;,
  &quot;workloadModel&quot;: &quot;open&quot;,
  &quot;arrivalRateRps&quot;: 100,
  &quot;durationSeconds&quot;: 3.0,
  &quot;slo&quot;: {
    &quot;p95Ms&quot;: 75,
    &quot;maxErrorRatePct&quot;: 1.0
  },
  &quot;trafficMix&quot;: [
    { &quot;name&quot;: &quot;list_rooms&quot;, &quot;method&quot;: &quot;GET&quot;, &quot;path&quot;: &quot;/api/rooms&quot;, &quot;weightPct&quot;: 70 },
    { &quot;name&quot;: &quot;room_detail&quot;, &quot;method&quot;: &quot;GET&quot;, &quot;path&quot;: &quot;/api/rooms/A101&quot;, &quot;weightPct&quot;: 20 },
    { &quot;name&quot;: &quot;create_booking&quot;, &quot;method&quot;: &quot;POST&quot;, &quot;path&quot;: &quot;/api/bookings&quot;, &quot;weightPct&quot;: 10 }
  ],
  &quot;parityTolerance&quot;: {
    &quot;rpsDiffPct&quot;: 10,
    &quot;mixDiffPctPoints&quot;: 5,
    &quot;p95DiffPct&quot;: 25
  }
}</code></pre>

<p>Giờ xem <strong>cùng một tệp đặc tả đó</strong> chuyển sạch sẽ sang <strong>k6 (JS)</strong> và <strong>Gatling (Java DSL)</strong> mà giữ nguyên mô hình Mở, tỉ lệ lưu lượng 70/20/10 và ngưỡng SLO <code>p95 &lt; 75 ms</code>; chỉ khác thời lượng, kéo từ <code>3</code> giây của demo lên <code>30</code> giây (<em>đoạn này chỉ để minh hoạ, không chạy trong bài vì máy soạn không cài sẵn <code>k6</code> và <code>Gatling</code>; hành vi thực thi theo đặc tả và kiểm chứng tương đương chạy thật ở Demo 3 ngay bên dưới</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-from-spec.js (bản k6 minh hoạ sinh từ labflow-workload.spec.json)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE = __ENV.BASE_URL || &#39;http://127.0.0.1:19732&#39;;

export const options = {
  scenarios: {
    list_rooms:     { executor: &#39;constant-arrival-rate&#39;, rate: 70, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 20, maxVUs: 60, exec: &#39;listRooms&#39; },
    room_detail:    { executor: &#39;constant-arrival-rate&#39;, rate: 20, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 10, maxVUs: 30, exec: &#39;roomDetail&#39; },
    create_booking: { executor: &#39;constant-arrival-rate&#39;, rate: 10, timeUnit: &#39;1s&#39;, duration: &#39;30s&#39;, preAllocatedVUs: 10, maxVUs: 30, exec: &#39;createBooking&#39; },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;75&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
  },
};

export function listRooms()     { check(http.get(&#96;&#36;{BASE}/api/rooms&#96;), { &#39;200&#39;: (r) =&gt; r.status === 200 }); }
export function roomDetail()    { check(http.get(&#96;&#36;{BASE}/api/rooms/A101&#96;), { &#39;200&#39;: (r) =&gt; r.status === 200 }); }
export function createBooking() {
  const res = http.post(&#96;&#36;{BASE}/api/bookings&#96;, JSON.stringify({ room: &#39;A101&#39;, slot: &#39;09:00&#39; }), {
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowFromSpecSimulation.java (bản Gatling Java DSL minh hoạ cho đúng đặc tả trên)</span>
import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;
import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import java.time.Duration;

public class LabFlowFromSpecSimulation extends Simulation {
  HttpProtocolBuilder httpProtocol = http.baseUrl(System.getProperty(&quot;baseUrl&quot;, &quot;http://127.0.0.1:19732&quot;))
    .acceptHeader(&quot;application/json&quot;)
    .shareConnections(); <span class="tok-comment">// khớp kiểu dùng chung hồ kết nối keep-alive khi chuyển đặc tả dịch vụ</span>

  ScenarioBuilder rooms   = scenario(&quot;list_rooms&quot;).exec(http(&quot;GET /api/rooms&quot;).get(&quot;/api/rooms&quot;).check(status().is(200)));
  ScenarioBuilder detail  = scenario(&quot;room_detail&quot;).exec(http(&quot;GET /api/rooms/A101&quot;).get(&quot;/api/rooms/A101&quot;).check(status().is(200)));
  ScenarioBuilder booking = scenario(&quot;create_booking&quot;).exec(
    http(&quot;POST /api/bookings&quot;).post(&quot;/api/bookings&quot;)
      .header(&quot;Content-Type&quot;, &quot;application/json&quot;)
      .body(StringBody(&quot;{&#92;&quot;room&#92;&quot;:&#92;&quot;A101&#92;&quot;,&#92;&quot;slot&#92;&quot;:&#92;&quot;09:00&#92;&quot;}&quot;))
      .check(status().is(200))
  );

  {
    setUp(
      rooms.injectOpen(constantUsersPerSec(70).during(Duration.ofSeconds(30))),
      detail.injectOpen(constantUsersPerSec(20).during(Duration.ofSeconds(30))),
      booking.injectOpen(constantUsersPerSec(10).during(Duration.ofSeconds(30)))
    ).protocols(httpProtocol)
     .assertions(
       global().responseTime().percentile(95.0).lt(75),
       global().failedRequests().percent().lt(1.0)
     );
  }
}</code></pre>

<h4>Demo 3: Chuyển kịch bản theo đặc tả &amp; Kiểm chứng tương đương giữa hai động cơ phát trên LabFlow</h4>
<p>Trong <code>chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code>, chương trình nạp <code>labflow-workload.spec.json</code> rồi chạy ba bộ tạo tải vào <strong>cùng một máy chủ LabFlow thật</strong> tại <code>127.0.0.1:19732</code> (kèm một lượt <code>ab</code> làm neo đối chứng trên <code>/api/rooms</code>): (A) Mốc nền công cụ cũ dùng <code>node:http</code> với một vòng lập lịch weighted-round-robin hợp nhất, (B) <strong>Bản chuyển mù quáng bị hỏng</strong> vướng hai lỗi kinh điển khi dịch máy móc — âm thầm rơi từ mô hình Mở sang vòng lặp Đóng 4 VU dính <code>110 ms</code> thời gian nghĩ cũ, và chia đều tuyến thành <code>33/33/33</code> thay vì <code>70/20/10</code> — và (C) <strong>Bản chuyển chuẩn theo đặc tả</strong> viết trên <strong>một ngăn xếp HTTP và bộ lập lịch hoàn toàn khác</strong> (<code>fetch</code>/Undici của Node kèm ba vòng lặp Mở độc lập theo từng tuyến, mô phỏng đúng cấu trúc 3 scenario của <code>k6</code>/<code>Gatling</code> ở trên):</p>

<pre><code class="language-bash">node chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, đích <code>127.0.0.1:19732</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v22.23.3 | ab 2.3 | Target 127.0.0.1:19732
Loaded Spec: labflow-workload.spec.json (model=open, rate=100 RPS, mix=70/20/10)

Sanity anchor (ab -n 80 -c 4 -k /api/rooms): 514.5 RPS | p95=9ms

=== MIGRATION PARITY CHECK (Same Server, Same Spec, Distinct Engines) ===
Runner                        | Reqs |   RPS  | Mix (R/D/B %)  | p50(ms) | p95(ms) | Parity Verdict
------------------------------+------+--------+----------------+---------+---------+------------------------------
A. Old Tool (node:http WRR)   |  300 |  100.1 | 70/20/10       |     8.3 |    40.1 | REFERENCE BASELINE
B. Broken Literal Port        |   93 |   29.6 | 33/33/33       |    12.5 |    41.5 | FAIL: RPS_DRIFT(70.5%), MIX_DRIFT(36.7pp)
C. New Tool (fetch per-route) |  300 |   99.8 | 70/20/10       |     8.5 |    40.0 | PASS PARITY

=&gt; Broken Port drifted: RPS diff=70.5%, Mix diff=36.7pp, p95 diff=3.5% -&gt; CANNOT compare against old history!
=&gt; Spec-Driven Port (distinct engine) matched: RPS diff=0.3%, Mix diff=0.0pp, p95 diff=0.3% -&gt; passes parity gate!</div>

<p>Nhìn độ rõ ràng của bảng kiểm chứng tương đương: <strong>Bản chuyển mù quáng (B)</strong> âm thầm gửi tổng tải <strong>thấp hơn 70,5%</strong> (<code>29,6</code> so với <code>100,1 RPS</code>) trong khi <em>tỉ trọng</em> tuyến ghi chậm <code>POST /api/bookings</code> tăng hơn <strong>3 lần</strong> (<code>33%</code> so với <code>10%</code>, lệch <code>36,7</code> điểm phần trăm), dù số lượt ghi mỗi giây gần như không đổi (<code>33% &times; 29,6 &approx; 9,8</code> ghi/s so với <code>10% &times; 100,1 &approx; 10,0</code> ghi/s). Giờ nhìn trung vị: tuyến đọc nhanh nhất <code>GET /api/rooms</code> (khoảng <code>6 ms</code> phía máy chủ) tụt từ <code>70%</code> xuống còn khoảng <code>33%</code> số mẫu. Nó không còn phủ tới giữa danh sách đã xếp thứ tự, nên trung vị rơi sang <code>GET /api/rooms/A101</code> (khoảng <code>11 ms</code>). Chỉ riêng việc đó đã đẩy <code>p50</code> từ <code>8,3 ms</code> lên <code>12,5 ms</code> dù máy chủ không đổi gì! Để ý thêm: <code>p95</code> gần như đứng yên (<code>40,1</code> so với <code>41,5 ms</code>) vì ở cả hai lần đo nó đều rơi vào tuyến ghi chậm (khoảng <code>38 ms</code>) — chỉ thấy <code>p95</code> khớp thì chưa đủ để kết luận bản chuyển đúng. Nếu cắt chuyển ngay mà không kiểm chứng tương đương, cả đội sẽ mất hàng ngày đi tìm &quot;lỗi làm chậm ảo&quot; vốn chỉ nằm trong kịch bản mới chuyển. Ngược lại, <strong>Bộ chạy C</strong> — chạy trên ngăn xếp HTTP (<code>fetch</code>/Undici) và bộ lập lịch độc lập từng tuyến hoàn toàn khác với A — vẫn giữ sai lệch RPS chỉ <strong>0,3%</strong>, tỉ lệ tuyến <strong>0,0 điểm phần trăm</strong> và <code>p95</code> <strong>0,3%</strong>. Demo này minh hoạ cách cổng parity phát hiện bản chuyển sai giữa hai bộ phát khác nhau; khi chuyển công cụ thật ở công ty (như JMeter &rarr; k6 hay k6 &rarr; Gatling), bạn chạy đúng quy trình kiểm tương đương này giữa hai công cụ thật trên staging trước khi tin rằng mốc nền Grafana cũ vẫn so sánh hợp lệ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin ngay vào bộ chuyển đổi tự động HAR-sang-k6, Postman-sang-k6 hay JMX-sang-k6 mà không viết lại.</strong> Bộ chuyển tự động rất tiện để soi nhanh danh sách endpoint, nhưng đầu ra thô của nó gần như luôn kéo theo tải tệp tĩnh (CSS/PNG/font vốn do CDN lo), dính cứng cookie phiên hay JWT sắp hết hạn, thiếu bước nối ID động giữa các request và tạo vòng lặp Đóng kèm độ trễ ghi âm từ trình duyệt. Hãy coi mã chuyển tự động chỉ là <em>bản nháp để đọc tham khảo</em> — rút ra tệp Workload Spec sạch, viết lại đúng chuẩn công cụ đích và luôn chạy kiểm chứng tương đương trước khi cho nghỉ hưu bộ cũ.</p></div>

<div class="note-ct"><p><strong>Áp thẳng bảng quyết định này vào ba môi trường thật của bạn (cuongthai.com, đồ án SWP391 LabFlow và kỳ thực tập OJT tại FPT Software):</strong></p>
<ul>
  <li><strong><code>cuongthai.com</code> (tự vận hành Node.js/TypeScript trên một VPS 6 GB):</strong> Dùng <code>autocannon</code> hoặc <code>hey</code> trên máy Mac để vi đo 10 giây trước/sau lúc sửa code, và dùng <strong><code>k6</code></strong> trong GitHub Actions cho cổng smoke PR + lịch đo staging (tuyệt đối không chạy máy phát tải JVM nặng trên chính VPS 6 GB — nhớ bài học build song song bị nhân Linux giết OOM <code>exit 137</code>!).</li>
  <li><strong>Đồ án SWP391 LabFlow (FPTU):</strong> Nếu nhóm làm LabFlow bằng Express/NestJS + Prisma, chọn <strong><code>k6</code></strong> để cả nhóm cùng đọc/viết JS/TS. Nếu nhóm làm LabFlow bằng Spring Boot + Maven, chọn <strong><code>Gatling</code></strong> (Java DSL) để kịch bản nằm gọn trong <code>src/test/java</code> và tự chặn CI qua Maven.</li>
  <li><strong>Thực tập OJT tại FPT Software (dự án outsourcing doanh nghiệp):</strong> Hãy sẵn sàng gặp đội QA của khách hàng ngân hàng/doanh nghiệp đang chạy <strong><code>Apache JMeter</code></strong> (nhất là hệ có SOAP/JDBC/đa giao thức). Đừng bước vào tuần đầu tiên rồi tranh cãi &quot;JMeter cũ rồi, viết lại sang k6 đi!&quot; Thay vào đó, hãy đọc trôi chảy tệp <code>.jmx</code> của họ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>), bổ sung bước chốt cổng CI <code>.jtl</code> nếu còn thiếu, và chỉ đề xuất chuyển đổi theo đặc tả bằng một bản ADR 1 trang khi có nỗi đau đo được rõ ràng.</li>
</ul></div>

<h3>5. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu… thì sao?&quot;</h4>
<ul>
  <li><strong>Nếu công ty dùng ba ngôn ngữ backend (Node.js, Spring Boot, Python) — có nên để mỗi đội tự chọn một công cụ đo tải riêng?</strong> Để ba đội chạy ba công cụ không tương thích sẽ làm vỡ chuẩn bảng Grafana, mẫu CI và sổ tay trực sự cố. Các đội nền tảng (platform team) trưởng thành thường chuẩn hoá <strong>một Workload Spec chung + một chuẩn đồ thị Prometheus</strong>, và chỉ duyệt tối đa <strong>hai động cơ kịch bản</strong> (phổ biến là <code>k6</code> toàn công ty vì hầu hết dev đọc được 40 dòng JS, thêm <code>Gatling</code> hoặc <code>JMeter</code> riêng cho mảng JVM/giao thức đặc thù).</li>
  <li><strong>Nếu mình tiếp nhận 80 tệp <code>.jmx</code> JMeter cũ — có nên viết lại cả 80 tệp sang k6 ngay quý này không?</strong> Tuyệt đối không &quot;đập đi viết lại một cục&quot;. Hãy dùng <strong>mô hình cây đa siết cổ (strangler-fig)</strong>: giữ nguyên 75 kịch bản ít đổi sau một cổng kiểm <code>.jtl</code> trong CI, viết mọi dịch vụ <em>mới</em> bằng <code>k6</code>, và chỉ chuyển dần 5 hành trình cốt lõi hay thay đổi nhất từng cái một kèm báo cáo kiểm chứng tương đương kiểu Demo 3.</li>
  <li><strong>Nếu chuyển từ JMeter/Locust sang k6/Gatling xong mà <code>p95</code> tăng vọt +18% trên đúng cùng một bản dựng staging?</strong> Khoan vội kết luận backend chậm đi! Hãy kiểm năm khác biệt giữa hai máy phát trước: (1) mô hình Mở vs. Đóng (bỏ được coordinated omission), (2) mỗi VU một kết nối vs. dùng chung hồ Keep-Alive (<code>.shareConnections()</code> trong Gatling, <code>noConnectionReuse</code> trong k6), (3) HTTP/2 vs. HTTP/1.1, (4) thời gian nghĩ nằm trong hay ngoài nhóm đo, và (5) tái sử dụng bắt tay TLS.</li>
</ul>

<h4>Sự cố thật &amp; bài học rút ra</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour (15/11/2022):</strong> Cả hai đợt mở cổng lớn đều gặp quá tải nặng ngay lúc ra mắt (chỉ nêu định tính, không suy diễn số liệu chưa kiểm). Bài học khi chọn công cụ rất thẳng thắn: tranh luận xem <code>k6</code> đẹp hơn <code>Gatling</code> bao nhiêu là vô nghĩa nếu đội chọn công cụ chỉ chạy Đóng hoặc bỏ qua bài đo hành trình nhiều bước theo mô hình Mở trước ngày mở cửa.</li>
  <li><strong>Sự cố Cloudflare lỗi 5xx toàn cầu (18/11/2025):</strong> Một thay đổi quyền CSDL khiến tệp đặc trưng (feature file) tự sinh của hệ Bot Management phình gần gấp đôi và vượt giới hạn 200 đặc trưng cấp phát trước trong proxy lõi <code>FL2</code>, gây ra hàng loạt lỗi <code>5xx</code>. Trong báo cáo sự cố, Cloudflare cam kết kiểm tệp cấu hình <em>do chính hệ thống tự sinh ra nghiêm ngặt y như dữ liệu người dùng nhập</em>. Hãy áp đúng nguyên tắc đó khi chuyển kịch bản tải: coi tệp chuyển đổi tự động (HAR &rarr; k6, JMX &rarr; JS) là bản nháp không tin cậy, phải qua review mã và kiểm chứng tương đương trước khi đưa vào staging hay CI.</li>
  <li><strong>Bài học thật trên <code>cuongthai.com</code> (02/07/2026, 18/08/2026, 10/10/2026):</strong> Trên <code>cuongthai.com</code>, từng có lần bản dựng thiếu route <code>/api/v1/gifs</code> lọt lên production trả <code>404</code> (02/07/2026), lần build nhầm nền Alpine/musl làm API chết <code>502</code> khoảng bảy phút (18/08/2026), và lần chạy test/dev trên máy cá nhân dính khoá thật tạo ra <strong>98 tệp rác trên bucket R2 production</strong> cùng hàng chục email thật bắn tới địa chỉ giả (10/10/2026). Ba chuyện thật này dạy hai luật chọn công cụ: (1) một cổng smoke CI gọn nhẹ <em>thực sự chạy trên mọi PR</em> giá trị hơn nhiều một công cụ doanh nghiệp đồ sộ không ai chạy, và (2) mỗi lần dựng hay chuyển công cụ đo tải mới, phải cô lập bí mật staging và bật hộp cát lưu trữ/email <em>trước khi</em> bắn request đầu tiên.</li>
</ul>

<h4>Góc kẻ xấu (Attacker&#39;s angle)</h4>
<ul>
  <li><strong>Mối đe doạ 1 — Rò rỉ token và dữ liệu cá nhân (PII) qua nhập HAR / bộ ghi proxy:</strong> Kỹ sư xuất tệp <code>.har</code> từ trình duyệt hoặc bật proxy ghi âm của JMeter để &quot;làm cho nhanh&quot;, chạy bộ chuyển đổi rồi commit thẳng lên Git. Nằm lẫn trong header là token <code>Authorization: Bearer</code> đang sống, cookie phiên quản trị hay email/số điện thoại thật. <em>Cách phòng:</em> cấm commit tệp <code>.har</code> (thêm <code>*.har</code> vào <code>.gitignore</code>), xoá sạch header ghi âm, chỉ truyền tài khoản test qua biến môi trường/CI secrets, và ôn lại nguyên tắc bảo vệ bí mật ở khoá <a href="/courses/web-security">Web Security</a>.</li>
  <li><strong>Mối đe doạ 2 — Tải tệp <code>.jmx</code> / <code>.har</code> nội bộ lên các trang web &quot;chuyển đổi trực tuyến miễn phí&quot; hoặc cài plugin không kiểm chứng:</strong> Những trang &quot;JMX to k6 online converter&quot; trôi nổi sẽ nhận trọn bộ URL staging nội bộ, cấu trúc payload và mọi API key dán cứng trong tệp. <em>Cách phòng:</em> chỉ chạy công cụ mã nguồn mở đã kiểm chứng ở máy cục bộ (ngoại tuyến), tuyệt đối không dán đặc tả nội bộ lên web bên thứ ba. Và luôn nhớ rào pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ chạy công cụ đo tải lên hệ thống của mình hoặc có văn bản đồng ý (bắn tải không phép giống hệt tấn công từ chối dịch vụ — sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở công ty thật, chuyện chọn hay đổi công cụ đo tải không bao giờ quyết qua một cuộc tranh luận nóng trên Slack — nó được viết thành văn bản, có người duyệt và kiểm chứng bằng số đo trước khi ai đó đụng vào đường ống CI:</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Ghi quyết định kiến trúc (ADR)</a>: một bản ADR gói gọn bối cảnh, các phương án đã cân nhắc, quyết định và đánh đổi trong một tệp Markdown ngắn lưu trong Git để người vào sau hiểu rõ <em>vì sao</em> đội đã chọn công cụ đó.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Viết bản ADR chọn công cụ dài 1 trang</div><div class="lz-nsub">Chấm các ứng viên qua phiếu phủ quyết cứng (mô hình Mở, giao thức), ngôn ngữ đội, cổng thoát CI và stack Prometheus/Grafana hiện có; xin Tech Lead + QA Lead duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt luật &quot;Tối đa Hai Công Cụ&quot; &amp; Lịch staging</div><div class="lz-nsub">Một CLI nhanh cho máy dev + một bộ kịch bản trong Git; mọi lần chạy tải nặng trên staging đều báo trước và có nút dừng khẩn cấp.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khoá ngưỡng SLO trước khi viết kịch bản</div><div class="lz-nsub">Lưu tệp Workload Spec trung lập (tỉ lệ tuyến, nhịp đến, SLO <code>p95</code>/lỗi) trong Git; thử cố ý làm hỏng một tuyến để kiểm chứng CI tự báo đỏ trước khi tin dấu xanh.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gửi báo cáo tương đương &amp; hiệu năng trước/sau</div><div class="lz-nsub">Khi đổi công cụ, gửi Tech Lead bảng tương đương (RPS, tỉ lệ tuyến, <code>p50</code>/<code>p95</code>/<code>p99</code>); theo dõi thoái lui hiệu năng qua mỗi bản phát hành (thực hành tiếp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>).</div></div></div>
</div>

<p>Dưới đây là <strong>mẫu ADR 1 trang gọn gàng</strong> bạn có thể chép thẳng vào <code>docs/adr/004-load-testing-tool.md</code> cho LabFlow hoặc đội OJT:</p>

<pre><code class="language-text"># ADR-004: Chọn Grafana k6 làm công cụ đo tải chính cho LabFlow API

- Trạng thái: Đã duyệt (2026-12-27) | Phụ trách: Backend Lead + QA Lead
- Bối cảnh: LabFlow là API Express/TypeScript + PostgreSQL + Redis chạy Docker,
  giám sát bằng Prometheus + Grafana, CI bằng GitHub Actions. Cần cổng smoke PR
  (&lt;60s) và bài đo staging mô hình Mở cho giờ mở đăng ký phòng lab.
- Phiếu phủ quyết cứng: Bắt buộc có mô hình Mở arrival-rate và hành trình JWT nhiều
  bước -&gt; loại Locust (vòng lặp Đóng), vegeta (danh sách đích không trạng thái),
  wrk/autocannon (vòng lặp Đóng; chuỗi nhiều bước phải tự code hook và thiếu feeder/check/threshold).
- Phương án cân nhắc: k6 (JS/TS, tự thoát 99, đẩy thẳng Prom Remote Write) vs. Gatling
  (nặng JDK/Maven trong repo Node) vs. JMeter (khó diff XML, phải bọc cổng exit 0).
- Quyết định: Chuẩn hoá k6 cho staging/CI + autocannon/hey cho vi đo 10 giây cục bộ.
  Giữ tệp Workload Spec JSON trung lập để sau này chuyển đổi kiểm được tương đương.
- Hệ quả: Nếu sau này phát sinh hệ cũ JDBC/SOAP, chỉ dùng JMeter khoanh riêng mảng đó.</code></pre>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Giữa k6, JMeter, Gatling và wrk/autocannon, bạn chọn công cụ nào cho một API Node.js + PostgreSQL, và vì sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em dùng cặp hai công cụ: <code>autocannon</code> hoặc <code>hey</code> để vi đo 10 giây trước/sau ngay trên máy cá nhân khi sửa một route, và <strong>k6</strong> cho staging và CI vì nó viết bằng JavaScript (khớp đội Node.js), hỗ trợ gốc executor mô hình Mở (arrival-rate), tự trả mã thoát khác 0 (<code>99</code>) khi vỡ ngưỡng SLO, và đẩy thẳng sang Prometheus/Grafana.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Sao không dùng luôn <code>autocannon</code> trong CI cho gọn?&quot; &rarr; Dù <code>autocannon</code> làm được chuỗi đơn giản bằng mảng <code>requests</code> (<code>setupRequest</code>/<code>onResponse</code> + <code>context</code>), bạn phải tự code tay phần nối trạng thái, thiếu feeder CSV/check/threshold tích hợp sẵn, và cốt lõi vẫn là vòng lặp Đóng dễ che giấu cú khựng do coordinated omission.</li>
      <li><em>Lỗi hay gặp:</em> Nói &quot;k6 lúc nào cũng tốt nhất cho mọi công ty&quot; mà không nhắc ngôn ngữ đội, mô hình tải hay các giao thức nơi Gatling hoặc JMeter chiếm ưu thế.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1&ndash;2 năm] &quot;Đội QA bên anh đang dùng JMeter còn đội backend muốn chuyển sang k6. Em đánh giá và chuyển đổi thế nào để không gãy số liệu lịch sử?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước hết kiểm xem có thực sự cần chuyển không (có kịch bản nào cần JDBC/SOAP/LDAP hay do QA không viết code vận hành không?). Nếu ADR chứng minh nên chuyển, em không đập đi viết lại một lần: rút ra tệp Workload Spec trung lập (nhịp đến, tỉ lệ tuyến, CSV, SLO), viết lại đúng kiểu công cụ mới cho vài hành trình quan trọng nhất, chạy <strong>kiểm chứng tương đương (parity check)</strong> trên cùng một bản staging để đảm bảo RPS/tỉ lệ tuyến/<code>p95</code> khớp trong sai số, rồi chạy song song một thời gian trước khi đóng bản cũ.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Sao không bấm tool chuyển JMX sang k6 online cho nhanh?&quot; &rarr; Tool chuyển tự động hay bê nguyên cấu hình vòng lặp Đóng và thời gian nghĩ lỗi thời sang, sinh mã khó bảo trì, và tải tệp <code>.jmx</code> nội bộ lên web bên thứ ba có nguy cơ làm lộ URL staging và bí mật xác thực.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất xoá hết kịch bản JMeter cũ và viết lại toàn bộ trong một sprint mà không có bước kiểm chứng tương đương.</li>
    </ul>
  </li>
  <li><strong>[Mid-level] &quot;Chuyển bài đo thanh toán từ JMeter sang k6 xong thì <code>p95</code> bỗng nhảy từ 45 ms lên 160 ms trên đúng cùng một bản build. Là k6 tìm ra lỗi thật hay mình chuyển kịch bản sai?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Cả hai khả năng đều có thật nên em kiểm theo thứ tự: (1) soi chỉ số phía máy chủ trên Prometheus (RPS thực nhận, tỉ lệ từng tuyến, hàng đợi DB pool, CPU) giữa hai lần đo — nếu k6 gửi nhiều RPS hơn hoặc tỉ lệ tuyến ghi nặng hơn thì kịch bản bị chuyển lệch; (2) kiểm xem JMeter trước kia có chạy Thread Group Đóng (che mất cú khựng vì coordinated omission) còn k6 chạy <code>constant-arrival-rate</code> Mở (phơi bày hàng đợi thật!) hay không; (3) rà tái sử dụng kết nối (Keep-Alive), HTTP/2 và vị trí đặt thời gian nghĩ.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Nếu CPU và RPS phía máy chủ hai lần giống hệt nhau mà <code>p95</code> phía khách vẫn lệch thì sao?&quot; &rarr; Hoặc một trong hai máy phát tải bị bão hoà (CPU/GC/listener nặng/thiếu VU), hoặc một bên đo gộp cả bắt tay TCP/TLS mới (tắt Keep-Alive) trong khi bên kia tái sử dụng socket.</li>
      <li><em>Lỗi hay gặp:</em> Đổ lỗi ngay cho code backend — hoặc đổ lỗi ngay cho k6 — mà không đối chiếu RPS phía máy chủ, tỉ lệ tuyến và kiểu lập lịch Mở vs. Đóng.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ năm] &quot;Thiết kế chiến lược chọn công cụ đo tải cho toàn công ty chạy cả Node.js, Spring Boot và Python trên Prometheus, Grafana và GitHub Actions.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chuẩn hoá <strong>hợp đồng trước, động cơ sau</strong>: mọi dịch vụ đều có Workload Spec lưu trong Git và xuất chung một lược đồ nhãn Prometheus (<code>service</code>, <code>endpoint</code>, <code>testid</code>, <code>git_sha</code>) đổ về một mẫu bảng Grafana thống nhất. Giới hạn tối đa hai động cơ được duyệt (ví dụ <code>k6</code> làm chuẩn mặc định toàn công ty vì nhẹ CI, có mô hình Mở và đẩy thẳng Prometheus Remote Write; cho phép <code>Gatling</code> ở đội thuần Java miễn xuất cùng bảng tổng kết/cổng SLO), bắt buộc cổng smoke PR (&lt;60 giây) + lịch chạy staging ban đêm có khoá chống chạy chồng, và khoanh JMeter cũ riêng cho các giao thức doanh nghiệp ngoài HTTP.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao?&quot;:</em> &quot;Khi 20 microservice cùng chạy bài đo ban đêm vào một môi trường staging chung, thứ gì hỏng đầu tiên?&quot; &rarr; Các lượt đo chạy chồng không có khoá đồng thời làm nhiễu chéo mốc nền và cạn tài nguyên CSDL staging, đồng thời nhãn <code>testid</code>/URL không kiểm soát sẽ làm nổ lực lượng nhãn (cardinality) trên Prometheus TSDB.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ bàn thích cú pháp ngôn ngữ nào mà quên quản trị CI, khoá cô lập staging, chuẩn hoá bảng số liệu và giới hạn lực lượng nhãn TSDB.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ cả ba demo trên máy bạn</strong> và kiểm tra bảng số thật trên <code>127.0.0.1</code>:<br>
  <code>node chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code><br>
  <code>node chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code><br>
  <code>node chay/perf-5-4-chon/03-spec-driven-migration-and-parity.mjs</code></li>
  <li><strong>Thử ranh giới phiếu phủ quyết cứng (Demo 1):</strong> Trong <code>chay/perf-5-4-chon/01-decision-matrix-and-live-workload-check.mjs</code>, giảm <code>HICCUP_MS</code> từ <code>260</code> xuống <code>90</code> (giữ nguyên <code>SLO_P95_MS = 100</code>) rồi chạy lại. Quan sát cả <code>ab</code> Đóng lẫn Mở đều báo <code>PASS</code>, sau đó tăng <code>HICCUP_MS</code> lên <code>350</code> và ghi lại hệ số chênh lệch giữa <code>p95</code> Mở và <code>p95</code> của <code>ab</code> Đóng. Nhớ trả lại giá trị cũ sau khi thử xong.</li>
  <li><strong>Thử hiệu chỉnh ngưỡng CI (Demo 2):</strong> Trong <code>chay/perf-5-4-chon/02-ci-gate-and-telemetry-adapter.mjs</code>, nâng <code>CI_P95_BUDGET_MS</code> từ <code>60</code> lên <code>150</code> nhưng giữ <code>CI_MAX_ERR_PCT = 1.0</code>. Chạy lại và kiểm chứng Chế độ 1 (mã thoát <code>99</code>) và Chế độ 2b (mã thoát <code>1</code>) <em>vẫn</em> chặn PR vì tỉ lệ lỗi HTTP <code>500</code> quanh <code>3,75%</code>, trong khi Chế độ 2a và Chế độ 3 vẫn trả <code>0</code>. Mở xem hai tệp vừa sinh ra là <code>chay/perf-5-4-chon/ci-export.prom</code> và <code>ci-run.jtl</code>.</li>
  <li><strong>Thử đổi đặc tả khi chuyển kịch bản (Demo 3) + viết bản ADR chọn công cụ:</strong> Mở <code>chay/perf-5-4-chon/labflow-workload.spec.json</code>, đổi <code>arrivalRateRps</code> từ <code>100</code> thành <code>120</code> và sửa <code>trafficMix</code> thành <code>60/25/15</code> (tổng bằng 100). Chạy lại Demo 3 để xác nhận Bộ chạy C vẫn đạt tương đương (<code>PASS PARITY</code>) còn Bộ chạy B báo hỏng. Cuối cùng, bổ sung một bản ADR chọn công cụ dài 10 dòng cho dự án của riêng bạn (theo mẫu ở Mục 6) vào tệp <code>perf-log.md</code> dựng từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba tệp chạy thoát sạch với mã <code>0</code>, bạn thấy Bộ chạy C báo <code>PASS PARITY</code> trên đặc tả <code>60/25/15</code> vừa sửa, và tệp <code>perf-log.md</code> của bạn có bản ADR chọn công cụ nêu đủ phiếu phủ quyết cứng, công cụ CLI nhanh, công cụ kịch bản chính và cách chặn mã thoát CI.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hard Veto (phiếu phủ quyết cứng)</span><span class="v">Yêu cầu bắt buộc (như mô hình Mở arrival-rate hoặc hỗ trợ giao thức JDBC/SOAP) khiến công cụ không đáp ứng bị loại ngay lập tức bất kể điểm số các mục khác.</span></div>
  <div class="kv"><span class="k">Two-Tool Max (luật tối đa hai công cụ)</span><span class="v">Nguyên tắc mỗi đội chỉ chuẩn hoá một CLI nhanh cho máy dev và một bộ kịch bản lưu Git cho staging/CI để tránh phình công bảo trì.</span></div>
  <div class="kv"><span class="k">Native CI Exit Gate (cổng thoát CI gốc)</span><span class="v">Cơ chế đánh giá ngưỡng SLO tích hợp sẵn giúp công cụ tự kết thúc tiến trình với mã thoát khác 0 khi vượt ngân sách hiệu năng.</span></div>
  <div class="kv"><span class="k">Tool-Agnostic Workload Spec (đặc tả tải trung lập)</span><span class="v">Tệp JSON/YAML mô tả nhịp đến, mô hình tải, tỉ lệ tuyến và SLO độc lập với cú pháp của từng công cụ đo tải cụ thể.</span></div>
  <div class="kv"><span class="k">Migration Parity Check (kiểm chứng tương đương khi chuyển)</span><span class="v">Chạy công cụ cũ và mới vào đúng cùng một bản dựng máy chủ để chứng minh RPS, tỉ lệ tuyến, mã trạng thái và phân vị khớp trong sai số cho phép.</span></div>
  <div class="kv"><span class="k">Strangler-Fig Migration (chuyển đổi từng phần)</span><span class="v">Thay thế bộ kịch bản cũ dần dần (dịch vụ mới + vài hành trình cốt lõi trước) thay vì đập đi viết lại toàn bộ một lúc.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record — biên bản quyết định kiến trúc)</span><span class="v">Tài liệu Markdown ngắn lưu trong Git ghi rõ bối cảnh, các phương án, quyết định và đánh đổi khi chọn hay đổi công cụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Lọc công cụ từ trên xuống qua <strong>bốn tầng</strong>: phiếu phủ quyết cứng (mô hình tải &amp; giao thức) trước tiên, sau đó đến ngôn ngữ đội, độ ăn khớp CI/bảng số liệu và quy mô/chi phí.</li>
  <li><strong>Mô hình tải là phiếu phủ quyết cứng:</strong> trong cấu hình cửa sổ ngắn của Demo 1, đi qua đúng cú khựng <code>260 ms</code> y hệt nhau, <code>ab</code> Đóng báo <code>p95 = 11,0 ms</code> (<code>PASS</code> giả) trong khi máy phát Mở lộ <code>p95 = 151,1 ms</code> (<strong>cao gấp 13,74 lần ở cấu hình này</strong>, bắt đúng <code>FAIL</code>) — lưu ý hệ số cụ thể phụ thuộc RPS và thời lượng chạy.</li>
  <li>Giữ luật <strong>Tối đa Hai Công Cụ</strong>: một CLI nhanh (<code>autocannon</code>/<code>hey</code>/<code>vegeta</code>) cho máy dev đi kèm một bộ kịch bản chính (<code>k6</code> cho Node.js/đa ngôn ngữ, <code>Gatling</code> cho Java/Spring Boot, <code>JMeter</code> cho QA không code/đa giao thức, <code>Locust</code> cho hành trình Đóng bằng Python).</li>
  <li>Kiểm kỹ <strong>mã thoát CI và xuất số liệu</strong> trước khi chốt: <code>k6</code> (thoát <code>99</code>) và <code>Gatling</code> tự chặn PR, còn <code>jmeter -n</code> trần và các CLI nhanh trả về <code>0</code> nếu thiếu bước bọc phân tích SLO (Demo 2).</li>
  <li>Đừng bao giờ chuyển kịch bản bằng công cụ dịch tự động mù quáng: chốt <strong>Workload Spec trung lập</strong>, ánh xạ đúng bản chất (nhớ phân biệt <code>iteration/s</code> với <code>req/s</code> trên hành trình nhiều bước) và chạy <strong>kiểm chứng tương đương</strong> giữa bộ phát cũ và mới (Demo 3: <code>node:http</code> WRR vs. <code>fetch</code>/Undici từng tuyến lệch chỉ <code>0,3%</code> RPS / <code>0,0</code> điểm phần trăm tuyến / <code>0,3%</code> <code>p95</code> so với trượt <code>70,5%</code> RPS của bản dịch hỏng).</li>
  <li>Ghi quyết định vào bản <strong>ADR 1 trang</strong> và làm sạch mọi tệp HAR/CSV ghi âm để không bao giờ rò token lên Git hay trang chuyển đổi trôi nổi.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tra cứu executor Mở/Đóng, ngưỡng threshold gốc (mã thoát 99) và đẩy số liệu trực tiếp sang Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">SDK Java, Kotlin, Scala và JS/TS, hồ sơ tiêm tải mở/đóng, assertion chặn CI trên Maven/Gradle và báo cáo HTML.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache JMeter</span><span class="lc-sub">Thực hành chuẩn chạy CLI -n, Open Model Thread Group, bộ sampler đa giao thức và dựng báo cáo HTML từ tệp .jtl.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Mô hình tải Mở vs. Đóng (Tài liệu k6)</span><span class="lc-sub">Giải thích kiến trúc rõ ràng vì sao mô hình đến Mở là điều kiện sống còn để tránh lỗi coordinated omission.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Sổ tay chính thức ApacheBench (ab)</span><span class="lc-sub">Các cờ lệnh -k (Keep-Alive), -t (thời lượng) và -c (độ đồng thời) dùng trong các demo đối chứng chạy thật của bài.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare ngày 18/11/2025</span><span class="lc-sub">Bài học kiểm định nghiêm ngặt các tệp cấu hình tự sinh ra không khác gì dữ liệu người dùng nhập.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: JMeter, Gatling, Quick CLI/Python & Tool Selection + 🛠 Project Milestone 5|||5.5 — 🧪 Lab chương 5 + 🛠 Mốc dự án 5",
      slug: "perf-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 5 và Mốc dự án 5: kiểm toán 5 lỗi đo tải đa công cụ xanh giả trên LabFlow v5.0, dựng cổng kiểm .jtl độc lập (check-jtl-slo.mjs) đọc tệp từ đĩa và thoát mã 1 chống bẫy exit 0 của JMeter, chạy thí nghiệm Java HttpClient trên OpenJDK 21 (chặn vs bất đồng bộ NIO) & mô phỏng Gatling Mở/Đóng + CSV circular, đo thật ab 2.3 Keep-Alive & tối ưu trước/sau cùng hành trình Python 3 kiểu Locust tách 409 nghiệp vụ, chạy bộ chấm điểm 4 tầng + kiểm chứng tương đương theo đặc tả trung lập và chốt ADR Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lab 5.5 &amp; Project Milestone 5 · JMeter, Gatling, Quick Tools &amp; Tool Selection</span>
<h2>Audit a false-green multi-tool suite, build .jtl CI gates, verify JVM async vs. blocking &amp; quick CLI vs. Python journeys, prove spec-driven migration parity, and ship Milestone 5</h2>
<p class="lead">This capstone lab brings all four lessons of Chapter 5 into one realistic OJT / SWP391 engineering ticket: expose five cross-tool defects hidden behind a &ldquo;green&rdquo; multi-tool report on LabFlow v5.0, build a standalone CSV <code>.jtl</code> SLO gate (<code>check-jtl-slo.mjs</code>) that reads the file from disk and exits with code <code>1</code> on breach to fix JMeter&rsquo;s raw exit-0 trap, run a real OpenJDK 21 Java <code>HttpClient</code> thread experiment (blocking vs. async NIO) alongside open/closed Gatling injection and <code>.circular()</code> feeders, run real <code>ab 2.3</code> Keep-Alive &amp; before/after microbenchmarks contrasted with a real Python 3.15 multi-step Locust-style journey separating business <code>409</code> responses from <code>5xx</code> errors, prove spec-driven migration parity across two distinct engines from <code>m5-workload.spec.json</code>, and close Project Milestone 5 with a one-page ADR.</p>

<div class="callout ok"><p><strong>🧭 Full Chapter 5 synthesis:</strong> This lab connects every skill from Chapter 5 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">5.1 Apache JMeter</a> (GUI authoring vs. <code>-n</code> CLI runs, heavy listener RAM distortion, 17-column <code>.jtl</code> CSV logs, APDEX <code>500/1500 ms</code> trap, and custom CI exit gates), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">5.2 Gatling</a> (JVM non-blocking engine vs. 1-thread-per-VU, Java/Kotlin/Scala DSL, <code>csv().circular()</code> vs. <code>.queue()</code>, <code>injectOpen</code> vs. <code>injectClosed</code>, strict indicator bounds &amp; native failing assertions), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">5.3 Quick tools &amp; Locust</a> (<code>wrk</code>/<code>autocannon</code>/<code>hey</code>/<code>ab</code> Keep-Alive &amp; fast 404 traps, <code>vegeta</code> fixed open rate, Python multi-step journeys separating business <code>409</code> from <code>5xx</code>, and the boundary between single-endpoint microbenchmarks and stateful user flows), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4 Choosing a tool &amp; migrating</a> (4-layer decision matrix with hard vetoes, Two-Tool Max rule, Workload Spec, Parity Proof, and a one-page ADR).</p></div>

<div class="callout ok"><p>↪ Previously learned in foundational courses (review if needed): <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a> &amp; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a> (JVM threads, NIO selectors, GC pauses), <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">17.3</a> (Maven layout &amp; CI), <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a> (single-host API testing), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a> (Keep-Alive pools), <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> (CI exit codes), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> (SLOs), and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">5.2</a> (Dev–QA collaboration &amp; ADRs). Here we combine all of them to audit, verify, and standardize a multi-tool load-testing stack.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>During your <strong>FPT Software OJT</strong> (or your expanded <strong>SWP391</strong> project running both a Node.js/Express API and a Spring Boot booking service for <strong>LabFlow v5.0</strong>), QA hands over a legacy multi-tool load-test bundle and posts: <em>&ldquo;JMeter exited 0 with APDEX 0.967, Gatling charts are 100% green under 800 ms, <code>ab</code> hit nearly 9,900 RPS, our closed-loop test stayed at 18.3 ms p95, and the migrated script also succeeded — ready for semester registration day!&rdquo;</em></p>
<p>Your Tech Lead blocks the sign-off and opens ticket <strong>PERF-505</strong>: <em>&ldquo;That report mixes four tools and hides five classic Chapter 5 traps. Audit every defect in the starter bundle, wire a real standalone <code>.jtl</code> SLO gate (<code>check-jtl-slo.mjs</code>) and fix the booking defect under the Golden Rule (one isolated fix per run), run a real OpenJDK 21 Java <code>HttpClient</code> blocking vs. async NIO thread experiment alongside Gatling open/closed + feeder checks, run a real <code>ab 2.3</code> Keep-Alive and before/after microbenchmark contrasted against a real Python 3.15 multi-step journey, prove spec-driven migration parity from <code>m5-workload.spec.json</code>, write a one-page ADR committing to at most two tools, and tag Git <code>milestone-5</code>.&rdquo;</em></p>
<p><strong>Local prerequisites to run every script:</strong> <strong>Node.js 22+</strong>, <strong>ApacheBench (<code>ab</code>)</strong>, <strong>JDK 21</strong> (configured via <code>JAVA_HOME</code> or available as <code>java</code>/<code>javac</code> on <code>PATH</code>), and <strong>Python 3</strong> (<code>python3</code> on <code>PATH</code>).</p>
<p>Think of this lab as <strong>auditing a noodle-shop franchise that bought five different kitchen timers</strong>. One manager kept every paper order slip piled on the counter until the counter collapsed (heavy JMeter listener) and stamped &ldquo;PASS&rdquo; just because the shift ended without crashing (<code>jmeter -n</code> exit <code>0</code>); another ran out of numbered tickets after customer #6 (<code>.queue()</code> feeder) and painted every bowl under 800 ms bright green; a third timed only empty bowls shouted at a misspelled counter (<code>ab</code> without <code>-k</code> on a 404 typo); a fourth only clocked customers when tables were already free (closed loop masking a 220 ms kitchen stall); and the last copied recipes by turning knobs blindly instead of following one written recipe card (blind port breaking the 70/20/10 traffic mix).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 · Audit</span><span class="lz-t">Expose 5 cross-tool defects</span><span class="lz-d">Run starter script <code>01</code> on <code>127.0.0.1:19733</code> to uncover JMeter exit-0 &amp; heavy body storage, Gatling <code>.queue()</code> + 800 ms greenwash, <code>ab</code> non-<code>-k</code> 404 trap, closed-loop stall masking, and blind 33/33/33 porting.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 · 5.1 JMeter</span><span class="lz-t">Lean CSV <code>.jtl</code> &amp; real SLO gate</span><span class="lz-d">Stream 17-column <code>m5-labflow-before.jtl</code> / <code>m5-labflow.jtl</code>, tighten APDEX to <code>100/300 ms</code>, catch <code>7.50%</code> booking 500s with standalone <code>check-jtl-slo.mjs</code> (real <code>exit 1</code>), then apply Golden Rule <code>FIX 1</code> and re-measure to <code>exit 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · 5.2 Gatling</span><span class="lz-t">JDK 21 threads &amp; open/closed model</span><span class="lz-d">Measure real OpenJDK 21 Java <code>HttpClient</code> peak threads (blocking 1-thread/VU vs. async NIO illustrating the same principle), wrap CSV with <code>.circular()</code>, contrast <code>injectClosed</code> vs. <code>injectOpen</code> during an injected 260 ms stall, and verify the no-fault control run.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 5.3 CLI &amp; Py</span><span class="lz-t"><code>ab 2.3</code> A/B &amp; Python journey</span><span class="lz-d">Run real <code>ab 2.3</code> (no-<code>-k</code> vs. <code>-k</code> TCP count, then identical-payload pre-serialize A/B across 3 interleaved rounds), and contrast isolated reads with a real Python 3.15 multi-step journey separating business <code>409</code> from <code>5xx</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · 5.4 &amp; M5</span><span class="lz-t">4-layer decision, Parity &amp; ADR</span><span class="lz-d">Score 5 real team profiles with hard vetoes, prove spec-driven migration parity from <code>m5-workload.spec.json</code> across two engines (<code>node:http</code> smooth WRR vs. <code>fetch</code>) with Prometheus histogram export, and commit ADR + <code>milestone-5</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete these <strong>five numbered tasks</strong> yourself before opening the reference solution:</p>
<ol>
  <li><strong>Audit all 5 cross-tool defects in the starter code:</strong> Run <code>node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code> and explain why every green headline hides a failure: (1) heavy body retention (<code>+4.14 MB</code>) + <code>POST /api/bookings</code> failing <code>10.0%</code> (<code>p95=126.5 ms</code>) while raw <code>jmeter -n</code> exits <code>0</code> and default APDEX <code>500/1500 ms</code> reads <code>0.967</code>; (2) default Gatling <code>.queue()</code> CSV feeder running dry after <code>6</code> of <code>24</code> users — causing Gatling to stop the entire simulation — plus default <code>800/1200 ms</code> bounds painting <code>100.0%</code> green; (3) <code>ab</code> without <code>-k</code> opening <code>305</code> fresh TCP connections for <code>300</code> requests to misspelled <code>/api/roomz</code> (<code>100%</code> HTTP 404 disguised as <code>9,897.4 RPS</code>); (4) closed-loop load during a <code>220 ms</code> DB hiccup reporting <code>p95=18.3 ms</code> (false pass); and (5) blind literal port running closed at <code>38.7 RPS</code> with a <code>33/33/33</code> mix instead of the spec&rsquo;s open <code>100 RPS</code> and <code>70/20/10</code> mix.</li>
  <li><strong>Build a standalone <code>.jtl</code> SLO gate &amp; apply Golden Rule <code>FIX 1</code> (5.1):</strong> Replace heavy in-memory body storage with lean 17-column CSV <code>.jtl</code> files (<code>m5-labflow-before.jtl</code> and <code>m5-labflow.jtl</code>), build standalone <code>chay/perf-5-5-lab/check-jtl-slo.mjs</code> to read the <code>.jtl</code> file from disk and genuinely exit with process status <code>1</code> on SLO breach (verified via <code>echo $?</code>), compare default APDEX (<code>500/1500 ms</code>) against tightened APDEX (<code>100/300 ms</code>), then apply strictly one backend fix (<code>FIX 1</code>) and re-measure until the standalone gate exits <code>0</code>.</li>
  <li><strong>Run the OpenJDK 21 <code>HttpClient</code> thread experiment &amp; Gatling open vs. closed checks (5.2):</strong> Compile and run <code>chay/perf-5-5-lab/M5JvmClientBench.java</code> on JDK 21 (resolved via <code>JAVA_HOME</code> or <code>PATH</code>) to measure peak JVM thread counts for 120 VUs (blocking 1-OS-thread-per-VU vs. 4-worker async NIO Java <code>HttpClient</code>, concluding strictly on thread count rather than short-run speed), then verify CSV <code>.circular()</code> wrapping, show <code>injectOpen(100)</code> exposes an injected <code>260 ms</code> stall that <code>injectClosed(10)</code> hides, tighten indicator thresholds to <code>60/120 ms</code>, compute <code>Assert(p95&lt;60ms)</code> dynamically from measured <code>p95</code>, and verify the no-fault control run (stall injection disabled) passes.</li>
  <li><strong>Separate single-endpoint microbenchmarks from stateful journeys (5.3):</strong> Run real <code>ab 2.3</code> to measure TCP socket savings of Keep-Alive (<code>-k</code>) and a valid before/after optimization (pre-serializing the exact same JSON payload across 3 interleaved rounds, reporting the median). Then contrast an isolated <code>ab</code> read benchmark on <code>GET /api/rooms</code> against the real Python 3.15 multi-step journey (<code>chay/perf-5-5-lab/m5_locust_journey.py</code>: login &rarr; browse &rarr; book) that separates business <code>409 Conflict</code> (slot taken) from system <code>5xx/Err</code>.</li>
  <li><strong>Score tools with hard vetoes, prove spec-driven migration parity &amp; ship Milestone 5 (5.4):</strong> Evaluate five real project profiles through the 4-layer decision matrix (hard vetoes first), read <code>chay/perf-5-5-lab/m5-workload.spec.json</code>, prove why a blind closed <code>33/33/33</code> port fails parity even when <code>p95</code> looks deceptively close, prove a spec-driven replacement engine passes parity (exporting <code>m5-parity-report.json</code> and Prometheus histogram text <code>m5-ci-export.prom</code>), and commit your Milestone 5 ADR + Workload Spec + multi-tool templates under Git tag <code>milestone-5</code>.</li>
</ol>

<div class="callout danger"><p><strong>Safety &amp; legal reminder (mandatory):</strong> Every executable script in this lab targets only <code>127.0.0.1</code> (ports <code>19733–19736</code>, strictly inside this course&rsquo;s local port range), enforces a safety exit timer, and closes all HTTP servers, agents, and JVM/Python child processes cleanly in <code>finally</code>. Never point JMeter, Gatling, <code>ab</code>, <code>wrk</code>, <code>vegeta</code>, or Locust at any external server or production host without written authorization (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — Node.js built-ins + <code>ab 2.3</code>)</h3>
<p>The starter script <code>chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code> starts LabFlow v5.0 on <code>127.0.0.1:19733</code> and reproduces the five cross-tool traps behind your teammate&rsquo;s &ldquo;all green&rdquo; report:</p>

<pre><code class="language-javascript">// chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs (core excerpt — full file in chay/perf-5-5-lab/)
// DEFECT 1 (5.1 JMeter): Heavy listener stores full response bodies in RAM + raw exit 0 despite booking 500s
const heavyStore = [];
for (let i = 0; i &lt; 120; i++) {
  const isBook = i % 3 === 0;
  const r = await sendReq(agent, isBook ? 'POST' : 'GET', isBook ? '/api/bookings' : '/api/rooms', isBook ? { roomId: 'A101' } : null);
  heavyStore.push(r.body); // Keeps every 20.8 KB JSON payload in memory!
  jmAll.push(r.ms);
  if (isBook) jmBook.push(r.ms);
  if (r.status &gt;= 400 || r.status === 0) jmErr++;
}

// DEFECT 3 (5.3 Quick CLI): ab WITHOUT -k on typo /api/roomz -&gt; 300 fresh TCP sockets &amp; 100% 404!
const { stdout: abOut } = await execFileAsync('ab', ['-n', '300', '-c', '10', &#96;&#36;{BASE}/api/roomz&#96;]);

// DEFECT 4 (5.4 Closed model during 220ms DB hiccup) &amp; DEFECT 5 (5.4 Blind 33/33/33 closed port)
state.hiccupUntil = performance.now() + STARTER_HICCUP_MS;
await Promise.all(Array.from({ length: 8 }, async () =&gt; {
  while (performance.now() - tClosed0 &lt; 900) {
    const r = await sendReq(agent, 'GET', '/api/rooms/A101');
    closedSamples.push(r.ms);
  }
}));</code></pre>

<p>Run the starter script on your machine to see the false-green headline and all five hidden defects:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code></pre>

<p><strong>Important note before reading the output below:</strong> In this starter script, <strong>Defects 1 and 2 are Node.js simulations/illustrations, NOT measurements from real JMeter or Gatling binaries</strong> — <code>raw_exit=0</code> is a printed string illustrating JMeter&rsquo;s CLI default, Defect 2&rsquo;s <code>6 of 24 users</code> dry-out illustrates Gatling&rsquo;s <code>.queue()</code> behavior, and <code>&lt;800ms</code> is computed over the Node HTTP sample array from the first loop. By contrast, Defect 3 runs real <code>ab 2.3</code> and Defects 4–5 send real local HTTP traffic to <code>127.0.0.1:19733</code> (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, single run — your machine will differ):</p>
<div class="out">=== Lab 5.5 Starter — Teammate's Multi-Tool "All Green" Audit on LabFlow v5.0 (127.0.0.1:19733, 1 run) ===
Env: darwin arm64 | Node v22.23.3 | Payload=20861 B
Teammate Summary : JMeter(sim) raw_exit=0 (APDEX_500_1500=0.967) | Gatling(sim) &lt;800ms=100.0% | ab=9897.4 RPS | closed_p95=18.3ms
Teammate Verdict : "ALL GREEN ACROSS TOOLS — READY FOR SEMESTER REGISTRATION!"
--- Hidden Chapter 5 Crime Scene (5 Cross-Tool Defects; Defects 1-2 are Node simulations) ---
  [Defect 1 - 5.1 JMeter Sim   ] Stored 120 full bodies (HeapDelta=4.14 MB); POST /api/bookings p95=126.5ms &amp; 500s=4/40 (10.0%) — yet raw jmeter -n exits 0!
  [Defect 2 - 5.2 Gatling Sim  ] Default .queue() feeder ran dry after 6 of 24 users -&gt; Gatling stops the entire simulation; default 800/1200ms chart painted 100.0% green!
  [Defect 3 - 5.3 Quick CLI    ] ab WITHOUT -k opened 305 new TCP sockets for 300 reqs on typo /api/roomz: 9897.4 RPS looked blazing fast, but Non-2xx=300/300 (100% 404)!
  [Defect 4 - 5.4 Closed Model ] During a 220ms DB hiccup (Max=232.6ms), closed loop self-throttled and reported p95=18.3ms (&lt;60ms PASS WRONG!)
  [Defect 5 - 5.4 Blind Port   ] Literal port ran closed at 38.7 RPS (spec=100 RPS) with mix 33/33/33 (spec=70/20/10) — baseline broken!</div>

<p><strong>Read every line of the crime scene:</strong> All five headlines looked reassuring on Slack, yet every single one lied. <code>POST /api/bookings</code> failed <strong><code>10.0%</code></strong> of requests with HTTP 500 and hit <code>p95 = 126.5 ms</code> while raw <code>jmeter -n</code> exits <code>0</code>; the default Gatling <code>.queue()</code> CSV feeder runs dry after <code>6</code> of <code>24</code> users — causing Gatling to stop the entire simulation — while default <code>800/1200 ms</code> chart bounds painted <code>100.0%</code> green; <code>ab</code> measured a <strong>100% HTTP 404</strong> typo without Keep-Alive (<code>305</code> new TCP sockets for <code>300</code> requests at <code>9,897.4 RPS</code>); the closed loop hid a <code>220 ms</code> DB stall behind <code>p95 = 18.3 ms</code>; and the blind port ran closed at <code>38.7 RPS</code> with a <code>33/33/33</code> mix instead of <code>100 RPS</code> open <code>70/20/10</code>.</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Design your own fixes first. Check Tier 1 for direction, Tier 2 for script architecture, and Tier 3 only when verifying your final details.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Never trust raw tool defaults: wrap JMeter <code>-n</code> with an independent <code>.jtl</code> SLO parser that returns exit code <code>1</code> on breach; switch Gatling feeders to <code>.circular()</code>/<code>.random()</code>, use <code>injectOpen</code> for public APIs, and tighten <code>gatling.conf</code> bounds to match your SLO; always pass <code>-k</code> and check <code>Non-2xx responses</code> in <code>ab</code>, and never treat a single-endpoint microbenchmark as a stateful journey; freeze one tool-agnostic <code>workload.spec.json</code> before migrating between tools.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Split your verification into three runnable scripts: (A) standalone <code>check-jtl-slo.mjs</code> reading CSV <code>.jtl</code> files from disk and exiting with code <code>1</code> on SLO breach; (B) <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> on ports <code>19734–19735</code> running Stage 1 (lean 17-column <code>.jtl</code> files checked by spawning <code>check-jtl-slo.mjs</code> BEFORE &rarr; <code>FIX 1</code>), Stage 2 (real JDK 21 <code>M5JvmClientBench.java</code> blocking vs. async NIO <code>HttpClient</code> + Node simulation of <code>.circular()</code>, <code>injectClosed</code> vs. <code>injectOpen</code>, strict <code>60/120 ms</code> indicators, and a no-fault control run), and Stage 3 (real <code>ab 2.3</code> Keep-Alive &amp; identical-payload pre-serialize A/B across 3 interleaved rounds + real Python 3.15 <code>m5_locust_journey.py</code>); (C) <code>03-chapter5-spec-parity-and-decision-solution.mjs</code> on port <code>19736</code> running the 4-layer veto scorer and the 3-engine Parity Proof (with smooth weighted round-robin on Engine A) against <code>m5-workload.spec.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near solution</span><span class="lz-v">In Java 21 <code>M5JvmClientBench.java</code>, keep a reference to every <code>ExecutorService</code> passed to <code>HttpClient.newBuilder().executor(...)</code> and shut them down (plus <code>client.close()</code>) so the JVM exits immediately instead of hanging on non-daemon worker threads. In Stage 3, ensure both BEFORE and AFTER branches of <code>/api/ab-rooms</code> return the exact same byte length (<code>12,651 B</code>) so the A/B speedup measures serialization savings alone, and in <code>m5_locust_journey.py</code> bucket HTTP <code>409</code> into <code>biz409</code> separate from <code>err5xx</code>. In Part 2, compare not only <code>p95</code> but also <code>RPS</code>, <code>Mix</code>, and <code>p50</code> — because a blind <code>33/33/33</code> port can look close on <code>p95</code> while shifting <code>p50</code> sharply!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming matching <code>p95</code> proves two load-test tools are equivalent, or trusting exit code <code>0</code> from JMeter / <code>ab</code>.</strong> In Part 2 below, the broken blind port (<code>33/33/33</code> closed at <code>49.2 RPS</code>) produced <code>p95 = 40.3 ms</code> — within <code>3.0 ms</code> of the true open <code>70/20/10</code> baseline (<code>37.3 ms</code>)! Yet it missed half the load (<code>50.9%</code> RPS drift) and shifted <code>p50</code> from <code>7.9 ms</code> to <code>14.0 ms</code> because the fast read route dropped from <code>70%</code> to <code>33%</code>. Likewise, both <code>jmeter -n</code> and <code>ab</code> exit <code>0</code> even when <code>POST /api/bookings</code> throws <code>7.50%</code> HTTP 500s or <code>100%</code> 404s. Always check <strong>RPS + traffic mix + p50/p95 + error rate</strong> together, and enforce a real non-zero CI gate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling an isolated <code>ab</code>/<code>wrk</code>/<code>autocannon</code> microbenchmark &ldquo;production readiness&rdquo; or forgetting <code>-k</code>.</strong> Without <code>-k</code>, <code>ab</code> opens a brand-new TCP connection on every request (<code>2,001</code> sockets vs. <code>16</code> with <code>-k</code> in Stage 3, slashing throughput). Even with <code>-k</code>, hammering <code>GET /api/rooms</code> alone gives <code>p95 = 5 ms</code>, whereas in Stage 3&rsquo;s Python journey with a simulated write-lock delay (<code>writeLockActive ? 38 : 3</code>), <code>GET /api/rooms</code> <code>p95</code> rises to <code>40.4 ms</code> — illustrating why a single-endpoint microbenchmark hides cross-route interactions (note: that demo delay is simulated, not proof of real DB behavior; in real PostgreSQL, MVCC prevents ordinary <code>SELECT</code>s from blocking on row locks, so read slowdowns under write load usually stem from connection-pool exhaustion, CPU/I/O saturation, or DDL <code>ACCESS EXCLUSIVE</code> locks; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>).</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<p>Score your own solution honestly against these five criteria before marking Lab 5.5 complete:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full-credit standard</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Multi-tool starter audit (5.1–5.4)</td><td>Runs <code>01-chapter5-multitool-audit-starter.mjs</code> and accurately explains all 5 cross-tool defects behind the false-green report (heavy body storage + exit 0, <code>.queue()</code> feeder stopping the whole simulation + 800 ms chart, <code>ab</code> non-<code>-k</code> 404, closed stall masking, blind 33/33/33 port).</td><td>2.0</td></tr>
    <tr><td>2. JMeter lean <code>.jtl</code> &amp; standalone SLO gate + Golden Rule <code>FIX 1</code> (5.1)</td><td>Streams 17-column <code>m5-labflow-before.jtl</code> / <code>m5-labflow.jtl</code> (<code>13.1 KB</code> vs. <code>+4.14 MB</code> RAM body retention), runs standalone <code>check-jtl-slo.mjs</code> reading the file from disk to return real process exit <code>1</code> on breach (verified via <code>echo $?</code>), contrasts APDEX <code>500/1500</code> vs. <code>100/300 ms</code>, and applies isolated <code>FIX 1</code> &rarr; real <code>exit 0</code>.</td><td>2.0</td></tr>
    <tr><td>3. Real OpenJDK 21 <code>HttpClient</code> threads &amp; Gatling open/closed + control run (5.2)</td><td>Compiles &amp; runs <code>M5JvmClientBench.java</code> on JDK 21 (via <code>JAVA_HOME</code> or <code>PATH</code>) showing <code>131</code> vs. <code>20</code> peak JVM threads (concluding strictly on thread count), verifies CSV <code>.circular()</code>, shows <code>injectOpen(100)</code> exposes the injected 260 ms stall hidden by <code>injectClosed(10)</code>, tightens bounds to <code>60/120 ms</code>, computes <code>Assert(p95&lt;60ms)</code> from measured p95, and runs the no-fault control run.</td><td>2.0</td></tr>
    <tr><td>4. Real <code>ab 2.3</code> A/B &amp; Python 3.15 journey (5.3)</td><td>Measures real <code>ab 2.3</code> Keep-Alive socket drop (<code>2,001 &rarr; 16</code>) and identical-payload pre-serialize speedup (3 interleaved rounds, median), then runs <code>m5_locust_journey.py</code> separating business <code>409</code> (<code>107</code>) from system <code>5xx/Err</code> (<code>0</code>) while illustrating cross-route latency effects via simulated write-lock delay.</td><td>2.0</td></tr>
    <tr><td>5. 4-layer decision, Parity Proof &amp; Milestone 5 ADR (5.4)</td><td>Runs <code>03</code> to rank 5 team profiles with hard vetoes, proves blind port fails parity while spec-driven <code>fetch</code> engine passes parity (generating <code>m5-parity-report.json</code> &amp; <code>m5-ci-export.prom</code>), and commits ADR + <code>workload.spec.json</code> + <code>perf-log.md</code> tagged <code>milestone-5</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>

<h4>Part 1 — JMeter <code>.jtl</code> Gate, Real OpenJDK 21 / Gatling &amp; Real <code>ab 2.3</code> / Python 3.15 Journey (<code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code>)</h4>
<p>This script runs Stages 1–3 on local ports <code>19734–19735</code>. Notice the explicit separation between <strong>real multi-runtime measurements</strong> (OpenJDK <code>21.0.9</code> thread footprint in <code>M5JvmClientBench.java</code>, real ApacheBench <code>ab 2.3</code> Keep-Alive &amp; identical-payload A/B, and real Python <code>3.15.2</code> multi-step journey in <code>m5_locust_journey.py</code>) and <strong>Node.js simulations</strong> where JMeter and Gatling binaries are not installed on the authoring machine (Stage 1 <code>.jtl</code> writer/gate and Stage 2B open/closed/indicator check):</p>

<pre><code class="language-javascript">// chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs (key excerpts — full file in chay/perf-5-5-lab/)
// Portable JDK lookup: use JAVA_HOME/bin if set, otherwise fall back to java/javac on PATH
const JAVA_HOME = process.env.JAVA_HOME?.trim();
const javaBin = (tool) =&gt; (JAVA_HOME ? path.join(JAVA_HOME, 'bin', tool) : tool);

// Stage 1: Spawn standalone check-jtl-slo.mjs to read the CSV .jtl file from disk &amp; return real exit 0 or 1
const gate = spawnSync(
  process.execPath,
  [gateScript, jtlPath, '--p95', String(JTL_SLO_BOOK_P95_MS), '--max-err', String(JTL_SLO_MAX_ERR_PCT)],
  { encoding: 'utf8' }
);

// Stage 2A: Real JDK 21 compile &amp; run (Java HttpClient blocking 1-thread/VU vs async NIO 4 workers)
await execFileAsync(javaBin('javac'), [javaFile]);
const { stdout: javaOut } = await execFileAsync(javaBin('java'), [
  '-cp', DIR, 'M5JvmClientBench', &#96;http://&#36;{HOST}:&#36;{PORT_MAIN}/api/jvm-ping&#96;, String(JVM_VUS), '3'
]);
// Stage 2B: Compute Gatling-style assertion dynamically from measured p95 (never hardcoded)
const assertBefore = openBefore.p95 &lt; 60 ? 'PASS' : 'FAIL';
const assertAfter = openAfter.p95 &lt; 60 ? 'PASS' : 'FAIL';

// Stage 3A: Identical 12,651 B payload in BEFORE vs AFTER across 3 interleaved ab 2.3 rounds
const filteredRooms = rawRooms.filter((r) =&gt; r.available);
const preSerializedBuf = Buffer.from(JSON.stringify({ count: filteredRooms.length, rooms: filteredRooms }), 'utf8');</code></pre>

<p>Run Part 1 (requires JDK 21 on <code>JAVA_HOME</code> or <code>PATH</code>, <code>ab</code>, and <code>python3</code>; on Homebrew macOS you can prefix <code>JAVA_HOME=/opt/homebrew/opt/openjdk@21</code>):</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs</code></pre>

<p><strong>Note before reading output:</strong> Stage 1&rsquo;s traffic generation and the lines prefixed <code>[Node Sim]</code> in Stage 2 are <strong>Node.js simulations</strong> illustrating JMeter/Gatling rules (not real JMeter/Gatling binaries), whereas <code>check-jtl-slo.mjs</code> genuinely reads the CSV <code>.jtl</code> files from disk and returns real child exit codes (<code>1</code> then <code>0</code>), and <code>[OpenJDK 21.0.9 REAL]</code>, <code>[ab 2.3 REAL]</code>, and <code>PYTHON_JOURNEY</code> execute real Java 21, ApacheBench 2.3, and Python 3.15.2 processes on the authoring machine (macOS arm64, Node v22.23.3, single run — your machine will differ):</p>
<div class="out">=== Lab 5.5 Solution Part 1 — JMeter, OpenJDK 21/Gatling &amp; Quick CLI/Python (127.0.0.1:19734,19735, 1 run) ===
Env: darwin arm64 | Node v22.23.3

--- Stage 1 (5.1 JMeter): Lean CSV .jtl &amp; Standalone check-jtl-slo.mjs Gate (Node simulation, NOT real JMeter) ---
  [BEFORE FIX 1] RawExit(sim)=0 -&gt; JTL_GATE file=m5-labflow-before.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=116ms (&lt;=80ms) | Err=7.50% (&lt;=1.0%) | APDEX(500/1500)=0.975 vs APDEX(100/300)=0.967 | Gate=FAIL (exit 1) [child_exit=1]
  [AFTER  FIX 1] RawExit(sim)=0 -&gt; JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=80ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=PASS (exit 0) [child_exit=0]

--- Stage 2 (5.2 Gatling): Real JDK 21 HttpClient Thread Footprint + Open vs Closed &amp; Assertions ---
  [OpenJDK 21.0.9 REAL] JAVA_BLOCKING vus=120 total=360 ok=360 baseThreads=6 peakThreads=131 delta=125 wallSec=0.20
  [OpenJDK 21.0.9 REAL] JAVA_ASYNC_NIO vus=120 total=360 ok=360 baseThreads=6 peakThreads=20 delta=14 wallSec=0.11
  [Node Sim] CSV .circular() wraps cleanly across 2059 pulls (0 feeder errors)
  [Node Sim] injectClosed(10) STALL INJECTED     : Reqs=1759 | PeakFly=10 | p95=7.9ms | p99=14.5ms (masks stall!)
  [Node Sim] injectOpen(100)  STALL INJECTED     : Reqs=150 | PeakFly=27 | p95=196.2ms | p99=254.8ms | Assert(p95&lt;60ms)=FAIL
  [Node Sim] Indicators(800/1200)=100.0% Green vs Strict(60/120)=86.0% Green / 4.0% Yellow / 10.0% Orange
  [Node Sim] injectOpen(100)  CONTROL (NO STALL) : Reqs=150 | PeakFly=3 | p95=7.3ms | p99=13.1ms | Assert(p95&lt;60ms)=PASS

--- Stage 3 (5.3 Quick CLI ab 2.3 REAL + Python 3.15 Locust-style Journey REAL) ---
  [ab 2.3 REAL | payload=12651 B identical | 3 interleaved rounds, median]
  1. BEFORE without -k (no Keep-Alive): median=14901.9 RPS | NewTCP(r1)=2001
  2. BEFORE with -k    (Keep-Alive ON): median=21994.6 RPS (1.48x) | p99=1ms | NewTCP(r1)=16
  3. AFTER  with -k    (Pre-serialize): median=51871.0 RPS (2.36x) | p99=1ms | NewTCP(r1)=16
  [Microbench ab 2.3 on GET /api/rooms alone] 2896.3 RPS | p95=5ms | p99=10ms | Non2xx=0
  PYTHON_JOURNEY users=12 wallSec=2.05
    POST /api/auth/login   reqs=  12 | 409(biz)=  0 | 5xx/Err= 0 | avg= 14.9ms | p95= 15.7ms | p99= 15.7ms
    GET /api/rooms         reqs= 474 | 409(biz)=  0 | 5xx/Err= 0 | avg= 13.3ms | p95= 40.4ms | p99= 43.6ms
    POST /api/bookings     reqs= 156 | 409(biz)=107 | 5xx/Err= 0 | avg= 34.7ms | p95= 43.2ms | p99= 49.6ms</div>

<p>Verify the standalone <code>.jtl</code> gate directly from the shell and inspect real OS exit codes via <code>echo $?</code>:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow-before.jtl --p95 80 --max-err 1.0; echo "exit_code=$?"
node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 80 --max-err 1.0; echo "exit_code=$?"
node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo "exit_code=$?"</code></pre>

<div class="out">JTL_GATE file=m5-labflow-before.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=116ms (&lt;=80ms) | Err=7.50% (&lt;=1.0%) | APDEX(500/1500)=0.975 vs APDEX(100/300)=0.967 | Gate=FAIL (exit 1)
exit_code=1
JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=80ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=PASS (exit 0)
exit_code=0
JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=15ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=FAIL (exit 1)
exit_code=1</div>

<p><strong>What Part 1 demonstrates:</strong></p>
<ul>
  <li><strong>Stage 1 (5.1 JMeter):</strong> Streaming lean 17-column CSV into <code>m5-labflow-before.jtl</code> and <code>m5-labflow.jtl</code> takes only <strong><code>13.1 KB</code></strong> on disk (instead of retaining full bodies in RAM), and standalone <code>check-jtl-slo.mjs</code> reads the CSV file from disk to catch <code>Book p95 = 116 ms</code> and <code>7.50%</code> errors with real OS <strong><code>exit_code=1</code></strong> where raw <code>jmeter -n</code> would exit <code>0</code>. After isolated Golden Rule <code>FIX 1</code>, <code>Book p95</code> drops to <strong><code>23 ms</code></strong>, errors drop to <code>0.00%</code>, and the gate returns real <code>exit_code=0</code> (and flips back to real <code>exit_code=1</code> if you tighten <code>--p95 15</code>).</li>
  <li><strong>Stage 2 (5.2 Gatling &amp; OpenJDK 21):</strong> On real OpenJDK 21.0.9 with 120 VUs, the Java <code>HttpClient</code> blocking 1-thread-per-VU experiment spiked to <strong><code>131</code> peak JVM threads</strong> (<code>+125</code>), whereas the 4-worker async NIO <code>HttpClient</code> needed only <strong><code>20</code> peak threads</strong> (<code>+14</code> — <strong><code>6.55&times;</code> fewer threads</strong>), illustrating the same architectural principle behind event-driven vs. 1-thread-per-VU engines (without running Netty, Gatling, or JMeter directly; draw conclusions strictly on thread footprint, as a 0.11–0.20 s run is too short to benchmark raw client throughput). In the Node workload simulation, <code>.circular()</code> wrapped <code>2,059</code> pulls with <code>0</code> feeder errors; during the injected <code>260 ms</code> stall in this compressed <code>1.5 s</code> window, <code>injectOpen(100)</code> exposed <strong><code>p95 = 196.2 ms</code></strong> (<code>24.8&times;</code> higher than <code>injectClosed(10)</code>&rsquo;s <code>7.9 ms</code> — note that over a longer 60 s plateau, a single 260 ms stall shifts from <code>p95</code> to <code>p99.9</code>/<code>Max</code> or per-second windows), strict <code>60/120 ms</code> indicators caught <code>14.0%</code> slow samples that <code>800/1200 ms</code> painted <code>100.0%</code> green, and the <strong>no-fault control run</strong> (<code>CONTROL (NO STALL)</code> — turning off the script&rsquo;s injected stall, <em>not</em> a real backend optimization) confirmed the dynamic <code>Assert(p95&lt;60ms)</code> check returns <code>PASS</code> at <strong><code>p95 = 7.3 ms</code></strong>.</li>
  <li><strong>Stage 3 (5.3 <code>ab 2.3</code> &amp; Python 3.15):</strong> Turning on Keep-Alive (<code>-k</code>) in real <code>ab 2.3</code> slashed new TCP sockets from <code>2,001</code> to <code>16</code> and boosted median RPS <strong><code>1.48&times;</code></strong> (<code>14,901.9 &rarr; 21,994.6 RPS</code>); pre-serializing the exact same <code>12,651 B</code> payload boosted median RPS another <strong><code>2.36&times;</code></strong> to <strong><code>51,871.0 RPS</code></strong> (<code>p99 = 1 ms</code>). Contrasting isolated <code>ab</code> reads on <code>GET /api/rooms</code> (<code>p95 = 5 ms</code>) with the real Python 3.15 multi-step journey (<code>p95 = 40.4 ms</code> under the demo server&rsquo;s simulated write-lock delay <code>writeLockActive ? 38 : 3</code>, while <code>POST /api/bookings</code> separated <code>107</code> valid business <code>409 Conflict</code> slot-taken replies from <code>0</code> system <code>5xx</code> errors) <strong>illustrates with simulated delay</strong> (note: two clients with different concurrency/behavior, not proof of real-API latency) why quick CLI microbenchmarks cannot replace stateful multi-step journeys for release sign-off.</li>
</ul>

<h4>Part 2 — 4-Layer Tool Decision &amp; Spec-Driven Migration Parity (<code>03-chapter5-spec-parity-and-decision-solution.mjs</code>)</h4>
<p>Part 2 reads the neutral workload specification <code>chay/perf-5-5-lab/m5-workload.spec.json</code> (<code>open</code>, <code>100 RPS</code>, <code>70/20/10</code> mix), scores five real project profiles through the 4-layer filter (hard vetoes first), anchors server capacity with real <code>ab 2.3</code>, and proves migration parity between two genuinely distinct HTTP engines — Engine A (<code>node:http</code> using smooth weighted round-robin so exact route weights hold for any total request count, such as <code>300</code> or <code>360</code>) vs. Broken Blind Port B (closed <code>33/33/33</code>) vs. Engine C (<code>fetch</code>/Undici per-route open schedulers) — writing both <code>m5-parity-report.json</code> and simulated Prometheus histogram text <code>m5-ci-export.prom</code>:</p>

<pre><code class="language-json">// chay/perf-5-5-lab/m5-workload.spec.json (neutral source of truth read by 03-chapter5-spec-parity-and-decision-solution.mjs)
{
  "name": "LabFlow v5.0 — Semester Registration Peak (Milestone 5 Spec)",
  "workloadModel": "open",
  "targetRateRps": 100,
  "durationSec": 3,
  "trafficMix": [
    { "id": "list_rooms",     "method": "GET",  "path": "/api/rooms",      "weightPct": 70, "sloP95Ms": 30 },
    { "id": "room_detail",    "method": "GET",  "path": "/api/rooms/A101", "weightPct": 20, "sloP95Ms": 45 },
    { "id": "create_booking", "method": "POST", "path": "/api/bookings",   "weightPct": 10, "sloP95Ms": 80 }
  ],
  "slo": { "maxErrorRatePct": 1.0, "globalP95Ms": 60 },
  "parityTolerance": { "maxRpsDriftPct": 8.0, "maxMixDriftPp": 4.0, "maxP95DriftPct": 15.0 }
}</code></pre>

<p>Run Part 2:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/03-chapter5-spec-parity-and-decision-solution.mjs</code></pre>

<p>Real measurement on the authoring machine (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, single run — your machine will differ):</p>
<div class="out">=== Lab 5.5 Solution Part 2 — 4-Layer Tool Decision &amp; Spec-Driven Parity Proof (127.0.0.1:19736, 1 run) ===
Env: darwin arm64 | Node v22.23.3 | Spec=open 100 RPS mix=70/20/10

--- Part A: 4-Layer Decision Scorer (Hard Vetoes First) ---
  1. cuongthai.com (Node/TS, open CI+Prom)   -&gt; k6(110) / Gatling(60)
  2. LabFlow Java (Spring Boot, open CI)     -&gt; Gatling(95) / k6(60)
  3. FPT OJT Bank QA (SOAP+JDBC, no code)    -&gt; JMeter(75)
  4. FastAPI + AI (Python, closed journey)   -&gt; Locust(75) / k6(40)
  5. 10s local A/B endpoint microbench       -&gt; wrk/ac/hey(110) / vegeta(110)

--- Part B: Spec-Driven Migration &amp; Parity Proof (ab 2.3 anchor: 486.6 RPS | p95=10ms) ---
  A. Old Engine (node:http SWRR) : Reqs=300 | 100.1 RPS | Mix=70/20/10 | p50=7.9ms | p95=37.3ms | REFERENCE BASELINE
  B. Blind Port (closed 33/33/33): Reqs=90  | 49.2 RPS | Mix=33/33/33 | p50=14.0ms | p95=40.3ms | FAIL: RPS_DRIFT(50.9%), MIX_DRIFT(37.0pp)
  C. New Engine (fetch per-route): Reqs=300 | 100.2 RPS | Mix=70/20/10 | p50=8.0ms | p95=36.8ms | PASS PARITY (RPS diff=0.1%, Mix diff=0.0pp, p95 diff=1.3%)
  Artifacts written: m5-parity-report.json (481 B) | m5-ci-export.prom (732 B)</div>

<p><strong>Look closely at Row B vs. Row C:</strong> Row B (the blind closed <code>33/33/33</code> port) had <code>p95 = 40.3 ms</code> — deceptively close to Row A&rsquo;s <code>37.3 ms</code> — yet failed hard on <code>RPS_DRIFT (50.9%)</code> and <code>MIX_DRIFT (37.0 pp)</code>, pushing <code>p50</code> from <code>7.9 ms</code> to <code>14.0 ms</code> because fast <code>GET /api/rooms</code> samples fell from <code>70%</code> to <code>33%</code>. Row C (a genuinely different HTTP stack using <code>fetch</code>/Undici with per-route open schedulers built from <code>m5-workload.spec.json</code>) passed parity within <strong><code>0.1%</code> RPS</strong>, <strong><code>0.0 pp</code> mix</strong>, and <strong><code>1.3%</code> p95</strong>, and wrote <code>m5-ci-export.prom</code> (note: in real CI, k6 pushes Prometheus Remote Write and Grafana queries Prometheus rather than reading a local <code>.prom</code> file directly).</p>

<h4>Part 3 — Cross-Tool Templates &amp; ADR Built from the Same Spec (illustrative — not executed on the authoring machine)</h4>
<p><em>The four snippets below are illustrative templates aligned with current JMeter, Gatling Java DSL, Locust, and <code>vegeta</code>/<code>wrk</code> APIs. They are <strong>not executed on the authoring machine</strong> because those binaries are not installed here (hence no <code>.out</code> block); the underlying mechanics were verified live in Parts 1 and 2 above. Notice they use a 30-second plateau for real staging runs, whereas <code>m5-workload.spec.json</code> uses 3 seconds for fast local verification.</em></p>

<pre><code class="language-bash"># 1) JMeter CLI + independent .jtl SLO gate (never trust raw jmeter -n exit 0!)
HEAP="-Xms1g -Xmx4g" jmeter -n &#92;
  -t jmeter/m5-labflow.jmx &#92;
  -Jprotocol=https -Jhost=staging.labflow.internal -Jport=443 -Jrate=100 -Jdur=30 &#92;
  -l results/m5-run.jtl -e -o results/m5-html-report
# Independent gate (real script in chay/perf-5-5-lab/check-jtl-slo.mjs): exits 1 if POST /api/bookings p95 &gt; 80ms or error rate &gt; 1.0%
node chay/perf-5-5-lab/check-jtl-slo.mjs results/m5-run.jtl --p95 80 --max-err 1.0</code></pre>

<pre><code class="language-java">// 2) gatling/LabFlowM5Simulation.java — Spring Boot LabFlow open-model suite matching 70/20/10 at 100 req/s
import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

public class LabFlowM5Simulation extends Simulation {
  String baseUrl = System.getProperty("baseUrl", "http://127.0.0.1:8080");
  FeederBuilder&lt;String&gt; users = csv("m5-users.csv").circular(); // NEVER default .queue() for steady open load!
  HttpProtocolBuilder httpProtocol = http.baseUrl(baseUrl).acceptHeader("application/json");

  ScenarioBuilder listRooms   = scenario("list_rooms").exec(http("GET /api/rooms").get("/api/rooms").check(status().is(200)));
  ScenarioBuilder roomDetail  = scenario("room_detail").exec(http("GET /api/rooms/A101").get("/api/rooms/A101").check(status().is(200)));
  ScenarioBuilder createBook  = scenario("create_booking").feed(users).exec(
    http("POST /api/bookings").post("/api/bookings")
      .header("Content-Type", "application/json")
      .body(StringBody("{&#92;"studentId&#92;":&#92;"#{studentId}&#92;",&#92;"roomId&#92;":&#92;"A101&#92;"}"))
      .check(status().in(201, 409))
  );

  {
    setUp(
      listRooms.injectOpen(constantUsersPerSec(70).during(30)),
      roomDetail.injectOpen(constantUsersPerSec(20).during(30)),
      createBook.injectOpen(constantUsersPerSec(10).during(30))
    ).protocols(httpProtocol).assertions(
      global().failedRequests().percent().lt(1.0),
      details("POST /api/bookings").responseTime().percentile(95.0).lt(80)
    );
  }
}</code></pre>

<pre><code class="language-python"># 3) locust/locustfile.py — Python team journey (closed model; separates business 409 from 5xx)
from locust import FastHttpUser, task, between

class LabFlowStudent(FastHttpUser):
    wait_time = between(0.5, 1.5)

    def on_start(self):
        r = self.client.post("/api/auth/login", json={"email": "sv01@labflow.test"})
        self.headers = {"Authorization": f"Bearer {r.json().get('token', '')}"}

    @task(7)
    def list_rooms(self):
        self.client.get("/api/rooms", headers=self.headers, name="GET /api/rooms")

    @task(2)
    def room_detail(self):
        self.client.get("/api/rooms/A101", headers=self.headers, name="GET /api/rooms/:id")

    @task(1)
    def create_booking(self):
        with self.client.post("/api/bookings", json={"roomId": "A101"}, headers=self.headers, catch_response=True) as resp:
            if resp.status_code in (201, 409): # 409 = valid business contention, NOT a 5xx crash
                resp.success()
            else:
                resp.failure(f"Unexpected status {resp.status_code}")</code></pre>

<pre><code class="language-text"># 4) docs/adr-005-load-test-tool.md — One-page Architecture Decision Record (Two-Tool Max)
Title: ADR-005 — Standardize Load-Testing Tools for LabFlow (Node.js + Spring Boot)
Status: Accepted | Date: 2026-12-27 | Owner: Backend &amp; QA Squad
Context: Mixed legacy scripts across JMeter, ab, and ad-hoc scripts caused false-green CI runs and broken baselines.
Hard Vetoes: Public registration API requires an OPEN arrival-rate model and a native non-zero CI SLO gate.
Decision (Two-Tool Max):
  1. Primary suite: k6 (for Node.js/TS cuongthai.com &amp; LabFlow API) OR Gatling Java DSL (for Spring Boot LabFlow service),
     always generated from one version-controlled perf/workload.spec.json and verified via Parity Proof before replacing old baselines.
  2. Secondary microbench CLI: ab -k / wrk / vegeta ONLY for 10-second local A/B checks (never for release sign-off).
  3. Legacy QA JMeter plans: kept in strangler-fig mode behind a mandatory .jtl SLO parser (exit 1 on breach) until migrated.
Consequences: Zero exit-0 false positives in CI; unified Prometheus/Grafana or HTML artifacts; lower onboarding cost for interns.</code></pre>

<div class="callout warn"><p><strong>Measurement limits &amp; validity caveats:</strong> Parts 1 and 2 run on a single local macOS machine (<code>127.0.0.1</code>) using short windows (<code>1.5–3 s</code>) and simulated booking/stall/mutex delays so every script finishes within ~15 seconds. For real staging sign-off, isolate the load generator from the target host, extend steady-state plateaus to several minutes after warm-up, run at least three interleaved repeats, and test against real PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab"><code>cong-cu/pg-tam.mjs</code> from Lesson 0.3</a>) and Redis.</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Break the standalone <code>.jtl</code> gate by tightening SLOs:</strong> Run <code>node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo $?</code> (or lower <code>JTL_SLO_BOOK_P95_MS</code> from <code>80</code> to <code>15</code> in <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> and re-run). Watch even <code>AFTER FIX 1</code> (<code>Book p95 = 23 ms</code>) fail with real process exit code <code>1</code> while raw <code>jmeter -n</code> would stay <code>0</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>).</li>
  <li><strong>Challenge 2 — Stress-test JVM thread scaling:</strong> Increase <code>JVM_VUS</code> in <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> from <code>120</code> to <code>250</code> and re-run. Observe how <code>JAVA_BLOCKING</code> peak threads climb linearly past <code>260</code> while <code>JAVA_ASYNC_NIO</code> stays near ~<code>20</code> threads (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>). Restore <code>JVM_VUS = 120</code> afterward.</li>
  <li><strong>Challenge 3 — Edit <code>m5-workload.spec.json</code> and re-verify parity:</strong> Change <code>targetRateRps</code> in <code>chay/perf-5-5-lab/m5-workload.spec.json</code> from <code>100</code> to <code>120</code> and change weights to <code>60/25/15</code>, then re-run <code>03-chapter5-spec-parity-and-decision-solution.mjs</code>. Because Engine A uses smooth weighted round-robin (interleaving requests rather than 100-request blocks), both Engine A and Engine C dynamically track the exact <code>60/25/15</code> mix across <code>360</code> requests and pass parity automatically (verified at <code>RPS diff = 0.4%</code>, <code>Mix diff = 0.0 pp</code>, <code>p95 diff = 1.8%</code>; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a>). Restore the original spec afterward.</li>
</ul>

<h3>🛠 Project Milestone 5: Tool ADR, Neutral Workload Spec &amp; Cross-Tool Verification</h3>
<p>Now apply Chapter 5 to the <strong>course-long project topic</strong> you chose at Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) and upgraded through Milestone 4 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-7-lab">Lab 4.7</a>). Milestone 4 perfected your k6 pipeline; <strong>Milestone 5</strong> makes your testing practice team-ready across stacks — locking in a Two-Tool Max ADR, a tool-neutral <code>workload.spec.json</code>, a quick A/B microbenchmark workflow, and a Parity Proof before Chapters 6–10 dive into profiling Node.js, Java, PostgreSQL, Redis, and Linux.</p>

<h4>What Milestone 5 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Your chosen topic</th><th>Chapter 5 deliverable for Project Milestone 5</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>ADR choosing <code>k6</code> (Node API) / <code>Gatling Java DSL</code> (Spring Boot service) + <code>ab -k</code>/<code>vegeta</code> for local A/B · <code>perf/workload.spec.json</code> (<code>open</code>, <code>70/20/10</code>) · Parity Proof report + JMeter <code>.jtl</code> SLO wrapper for QA handoff.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>ADR enforcing hard veto for open arrival-rate spikes (ruling out closed-only tools for flash-sale sign-off) · <code>workload.spec.json</code> separating browse/cart/checkout weights · <code>ab -k</code> before/after serialization check + business <code>409</code> (out-of-stock) separation.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>ADR documenting Two-Tool Max · neutral <code>workload.spec.json</code> with seat/slot-hold conflict handling (<code>409</code> vs. <code>5xx</code>) · Gatling <code>csv().circular()</code> or k6 <code>SharedArray</code> parity check so seat IDs never run dry mid-test.</td></tr>
    <tr><td><strong>Online Quiz / Exam Portal</strong></td><td>ADR justifying open-model exam-start burst tool (k6/Gatling) + Python/Locust comparison if data team owns Python · strict APDEX/indicator bounds (not default <code>500/1500</code> or <code>800/1200 ms</code>) · Parity Proof before switching runners.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>ADR selecting <code>k6</code> (primary, Node/TS stack + Prometheus) + <code>ab -k</code>/<code>vegeta</code> (10-second local check on article/feed endpoints) · <code>workload.spec.json</code> matching real nginx read/write ratios · CI exit-code verification blocking silent exit <code>0</code>.</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / own API)</strong></td><td>One-page ADR with 4-layer scoring &amp; hard vetoes, <code>perf/workload.spec.json</code>, Parity Proof JSON comparing two engines/configs, one local before/after microbenchmark logged in <code>perf-log.md</code>, and Git tag <code>milestone-5</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit to Git for Project Milestone 5</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/adr-005-load-test-tool.md</code> — One-Page Tool Selection ADR</div><div class="lz-nsub">Records your 4-layer scoring (hard vetoes, team language, CI/telemetry, scale), names at most two tools (Two-Tool Max), and states explicit migration/strangler-fig rules for any legacy scripts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf/workload.spec.json</code> — Tool-Neutral Workload Specification</div><div class="lz-nsub">Freezes workload model (<code>open</code>/<code>closed</code>), target RPS, route weights, per-route SLO <code>p95</code>, error budgets, and parity tolerances in Git so k6, Gatling, JMeter, or Locust all implement the exact same contract.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cross-tool templates + CI SLO gate + Parity Proof</div><div class="lz-nsub">Includes your primary suite, a non-zero CI SLO parser if JMeter/CLI is involved, a repeatable local A/B microbenchmark command (<code>ab -k</code> / <code>vegeta</code>), and <code>m5-parity-report.json</code> proving RPS, Mix, and p50/p95 parity.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf-log.md</code> updated with BEFORE/AFTER + Git tag <code>milestone-5</code></div><div class="lz-nsub">Logs real numbers from <code>01</code>, <code>02</code> (including OpenJDK 21 threads, <code>ab 2.3</code> 3-round median, and Python 3.15 journey), and <code>03</code> with environment details and measurement caveats.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo; scenarios &amp; attacker perspective for Milestone 5:</strong> (1) <strong>Lessons from <code>cuongthai.com</code>:</strong> on <strong>02/07/2026</strong>, a stale build left <code>/api/v1/gifs</code> unmounted and returning 404 (not a load-test incident, yet it mirrors Defect 3&rsquo;s <code>ab</code> 404 trap: a smoke check must verify HTTP 200 status and payload, not just speed); on <strong>18/08/2026</strong>, an Alpine/musl Dockerfile mismatch caused a ~7-minute <code>502</code> outage despite a green build (mirroring why raw <code>jmeter -n</code> exit <code>0</code> means nothing without real SLO verification); on <strong>10/10/2026</strong>, running dev/test with real credentials left 98 junk files in production R2 and sent real emails (never embed production URLs/keys in <code>.jmx</code>, CSV feeders, or <code>targets.txt</code>); and parallel builds on the 6 GB VPS triggered OOM <code>exit 137</code> (never run heavy JMeter/Gatling/k6 generators on the same VPS as your app). (2) <strong>Verified public incidents:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> showed how an unvalidated auto-generated file exceeding a fixed 200-feature limit in core proxy <code>FL2</code> caused widespread 5xx errors — a reminder to validate generated test specs/artifacts strictly; qualitatively, <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster (15/11/2022)</strong> underline what happens when real concurrent demand outpaces pre-launch testing. (3) <strong>&ldquo;What if…?&rdquo; &amp; attacker angle:</strong> What if someone leaves a Locust Web UI (<code>:8089</code>) or an unencrypted <code>jmeter-server</code> RMI port exposed to the public internet, or pastes a real <code>Authorization: Bearer</code> token into a shell command (<code>~/.zsh_history</code>), a <code>vegeta</code> <code>targets.txt</code>, or a browser <code>.har</code> import committed to Git? Attackers can hijack exposed load generators to launch HTTP floods (covered in depth in <a href="/courses/ddos-protection">DDoS Protection</a>) or replay leaked tokens from Git/CI artifacts (<a href="/courses/web-security">Web Security</a>). Always bind test UIs to <code>127.0.0.1</code> / private VPN, pass tokens only via CI secrets and environment variables, scrub <code>.har</code>/<code>.jmx</code>/<code>.jtl</code> before committing, and never upload internal <code>.jmx</code>/<code>.har</code> files to random online converters.</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 5 — Done when:</strong></p><ul><li>All scripts in <code>chay/perf-5-5-lab/</code> run cleanly on your machine: Starter exposes all 5 cross-tool defects, Part 1 proves standalone <code>check-jtl-slo.mjs</code> returns real exit <code>1 &rarr; 0</code>, OpenJDK 21 Java <code>HttpClient</code> shows <code>131 &rarr; 20</code> peak threads, <code>injectOpen</code> vs. <code>injectClosed</code> + no-fault control run, real <code>ab 2.3</code> Keep-Alive &amp; identical-payload <code>2.36&times;</code> speedup, and Python 3.15 journey separating <code>409</code> from <code>5xx</code>, and Part 2 proves 4-layer veto scoring and <code>PASS PARITY</code>.</li><li><code>docs/adr-005-load-test-tool.md</code> and <code>perf/workload.spec.json</code> are adapted to your chosen project topic with zero hardcoded secrets or production hosts.</li><li><code>perf-log.md</code> is updated with Milestone 5 numbers and your repository is tagged <code>milestone-5</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Mature backend and QA organizations govern multiple performance tools with four lightweight rules:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Two-Tool Max codified in an ADR</div><div class="lz-nsub">Teams standardize on one primary scenario tool matching their main stack (e.g. k6 for JS/Go or Gatling for Java/Kotlin, or JMeter when QA owns SOAP/JDBC/GUI workflows) plus one quick CLI microbench tool — preventing tool sprawl.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">One Workload Spec shared by Dev &amp; QA</div><div class="lz-nsub">Both developers and QA sign off on a single <code>workload.spec.json</code> (model, RPS, route mix, per-route SLOs) before writing a single line of <code>.jmx</code>, Java DSL, Python, or JS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mandatory non-zero CI gates (no silent exit 0)</div><div class="lz-nsub">Tools with native failing assertions (k6 exit <code>99</code>, Gatling Maven/Gradle fail) plug straight into CI; legacy JMeter <code>-n</code> plans always run behind a version-controlled <code>.jtl</code> parser that fails the build on any SLO breach.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Strangler-fig migration with Parity Proof</div><div class="lz-nsub">Companies rarely rewrite 80 legacy <code>.jmx</code> files overnight; they migrate critical journeys one by one, running old and new tools side by side on staging until RPS, mix, and p50/p95 pass Parity Proof.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — &ldquo;Our team runs <code>jmeter -n</code> in GitHub Actions and the job is green, yet users reported 500 errors. What went wrong and how do you fix it?&rdquo;</strong><br><em>Model answer:</em> <code>jmeter -n</code> returns exit code <code>0</code> as long as the JVM itself finishes without crashing, even when 100% of HTTP assertions or requests fail. Fix it by writing a lean CSV <code>.jtl</code> file (never heavy GUI listeners) and chaining a post-run parser script (or CI plugin) that reads the <code>.jtl</code> against SLO thresholds (p95 and error rate) and exits non-zero (<code>exit 1</code>) on breach.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why can JMeter&rsquo;s default APDEX still look close to 1.0 when an endpoint is slow? Because default APDEX uses <code>500 ms / 1500 ms</code> thresholds — far looser than a typical 80–100 ms API SLO — and blends healthy fast endpoints with a smaller failing endpoint.<br><em>Common mistake:</em> Suggesting adding a <code>View Results Tree</code> listener in CI to inspect errors (useless in non-GUI mode and wastes I/O/RAM if misconfigured).</li>
  <li><strong>Junior (1–2 yrs) — &ldquo;You ran <code>ab -n 10000 -c 20 http://.../api/rooms</code> and got 15,000 RPS with 4 ms p95. Why can&rsquo;t you declare the API ready for 15,000 users?&rdquo;</strong><br><em>Model answer:</em> Three reasons: (1) Without <code>-k</code>, <code>ab</code> opens a new TCP socket per request (and even with <code>-k</code>, you must check <code>Non-2xx responses</code> so you are not benchmarking fast 404/401s); (2) <code>ab</code> is a closed-model single-endpoint microbenchmark that suffers from Coordinated Omission during stalls; (3) Real users follow multi-step authenticated journeys mixing reads and writes (as Stage 3 illustrated using a simulated write-lock delay, <code>GET /api/rooms</code> p95 shifted from <code>5 ms</code> to <code>40.4 ms</code> alongside business <code>409</code> conflicts — on real APIs, mixed journeys expose connection-pool contention, cache invalidation, and lock wait that an isolated read microbenchmark never triggers).<br><em>Follow-up &ldquo;why&rdquo;:</em> Should HTTP <code>409 Conflict</code> during a seat/room rush be counted as a 5xx server crash? No — track it separately as a business contention metric while asserting <code>5xx == 0</code>.<br><em>Common mistake:</em> Claiming &ldquo;just increase <code>-c 500</code> in <code>ab</code>&rdquo; instead of moving to an open-model multi-step scenario tool.</li>
  <li><strong>Mid-level (2–3 yrs) — &ldquo;Your squad owns a Spring Boot microservice and a Node.js API, while QA has 40 legacy JMeter tests. How do you choose load-testing tools without starting a framework war?&rdquo;</strong><br><em>Model answer:</em> Apply the 4-layer filter and Two-Tool Max in an ADR: check hard vetoes first (open arrival-rate model, non-HTTP protocols like SOAP/JDBC), then match team language (Gatling Java DSL for Spring Boot or k6 JS/TS for Node/polyglot), verify native CI gates and telemetry, and keep legacy JMeter behind a <code>.jtl</code> SLO gate using a strangler-fig migration driven by one shared <code>workload.spec.json</code>.<br><em>Follow-up &ldquo;why&rdquo;:</em> Why does Gatling scale high virtual-user counts with far fewer JVM threads than classic JMeter Thread Groups? Because Gatling runs on an event-driven non-blocking Netty engine rather than allocating one blocking OS thread per virtual user (Stage 2&rsquo;s OpenJDK 21 Java <code>HttpClient</code> experiment illustrates the same principle: <code>20</code> vs. <code>131</code> peak threads for 120 VUs, measuring Java&rsquo;s blocking vs. async <code>HttpClient</code> rather than Netty, Gatling, or JMeter directly).<br><em>Common mistake:</em> Rewriting all 40 JMeter plans from scratch in one sprint without a Workload Spec or Parity Proof.</li>
  <li><strong>Senior / SRE (3+ yrs) — &ldquo;You migrated a benchmark from Tool A to Tool B and <code>p95</code> stayed within 5–10%. Why might your baseline still be broken?&rdquo;</strong><br><em>Model answer:</em> Matching <code>p95</code> alone does not prove workload equivalence. As Part 2 demonstrated, a broken closed <code>33/33/33</code> port hit <code>p95 = 40.3 ms</code> vs. the <code>37.3 ms</code> open <code>70/20/10</code> baseline while losing <code>50.9%</code> of RPS and shifting <code>p50</code> from <code>7.9 ms</code> to <code>14.0 ms</code>. A valid Parity Proof must verify <strong>achieved RPS, route mix percentages, status-code breakdown, and p50/p95/p99</strong> side by side, plus HTTP client settings (Keep-Alive, TLS reuse, compression, connection sharing).<br><em>Follow-up &ldquo;why&rdquo;:</em> When switching from JMeter/Gatling to k6 (or vice versa), what unit trap silently triples or divides your load by 3? Confusing <strong>iterations/users per second</strong> with <strong>HTTP requests per second</strong> when one user journey sends 3 HTTP requests.<br><em>Common mistake:</em> Using an automated HAR/JMX converter and immediately deleting the old baseline without a shadow parity run.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run the complete Lab 5.5 suite locally (requires Node 22+, <code>ab</code>, JDK 21 via <code>JAVA_HOME</code>/<code>PATH</code>, and Python 3):</strong> Execute <code>node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code>, <code>node chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs</code>, and <code>node chay/perf-5-5-lab/03-chapter5-spec-parity-and-decision-solution.mjs</code>. Confirm all three exit <code>0</code> with no leftover background processes.</li>
    <li><strong>Inspect the generated Chapter 5 artifacts:</strong> Open <code>chay/perf-5-5-lab/m5-labflow-before.jtl</code> and <code>chay/perf-5-5-lab/m5-labflow.jtl</code> (confirm all 17 CSV columns), <code>chay/perf-5-5-lab/m5-parity-report.json</code>, and <code>chay/perf-5-5-lab/m5-ci-export.prom</code> (verify <code>_bucket</code>, <code>_sum</code>, and <code>_count</code>).</li>
    <li><strong>Run two controlled experiments:</strong> (a) Run the standalone gate directly against the disk <code>.jtl</code> files with a strict threshold: <code>node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo $?</code> and confirm it returns real OS exit code <code>1</code> (whereas <code>--p95 80</code> returns <code>0</code>); (b) in <code>chay/perf-5-5-lab/m5-workload.spec.json</code>, change <code>targetRateRps</code> from <code>100</code> to <code>120</code> and re-run <code>03</code> to confirm Engine A (smooth WRR) and Engine C both hit <code>70/20/10</code> across <code>360</code> requests and report <code>PASS PARITY</code> (verified at <code>RPS diff = 0.0%</code>, <code>Mix diff = 0.0 pp</code>). Restore original values afterward.</li>
    <li><strong>Complete Project Milestone 5 &amp; move on:</strong> Commit <code>docs/adr-005-load-test-tool.md</code>, <code>perf/workload.spec.json</code>, and your updated <code>perf-log.md</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) under tag <code>milestone-5</code>, then test yourself in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-6-quiz">Chapter 5 Quiz (5.6)</a> before entering <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Chapter 6 (Profiling Node.js)</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Chapter 7 (Profiling Java)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts in <code>chay/perf-5-5-lab/</code> exit <code>0</code> cleanly, <code>m5-labflow.jtl</code>, <code>m5-parity-report.json</code>, and <code>m5-ci-export.prom</code> are generated, both experiments were verified and reverted, and your Milestone 5 commit is tagged <code>milestone-5</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>.jtl</code> SLO Gate</span><span class="v">An independent parser script that reads JMeter&rsquo;s 17-column CSV results and exits non-zero when p95 or error rate breaches SLO, fixing <code>jmeter -n</code>&rsquo;s silent exit-0 trap.</span></div>
  <div class="kv"><span class="k">APDEX threshold trap</span><span class="v">JMeter&rsquo;s default <code>500 ms / 1500 ms</code> satisfaction bounds making a slow API look healthy unless tightened to real SLO targets.</span></div>
  <div class="kv"><span class="k">Async NIO vs. 1-thread-per-VU</span><span class="v">Event-loop non-blocking I/O (like Gatling&rsquo;s Netty engine) handles hundreds of virtual users with a small fixed thread pool rather than spawning one blocking OS thread per user.</span></div>
  <div class="kv"><span class="k">CSV <code>.circular()</code> feeder</span><span class="v">A Gatling feeder strategy that wraps around test accounts endlessly instead of stopping the simulation early like default <code>.queue()</code>.</span></div>
  <div class="kv"><span class="k">Microbenchmark vs. stateful journey</span><span class="v">Fast single-endpoint CLI checks (<code>ab -k</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code>) verify local A/B changes, whereas multi-step journeys expose auth, lock contention, and business <code>409</code> flows.</span></div>
  <div class="kv"><span class="k">Hard veto (4-layer decision)</span><span class="v">A non-negotiable requirement — such as open arrival-rate support or legacy SOAP/JDBC protocols — that eliminates unsuitable tools before scoring team preferences.</span></div>
  <div class="kv"><span class="k">Workload Spec &amp; Parity Proof</span><span class="v">A tool-neutral JSON contract (model, RPS, route mix, SLOs) paired with a side-by-side verification proving a migrated tool matches RPS, mix, and p50/p95 before retiring the old baseline.</span></div>
  <div class="kv"><span class="k">Two-Tool Max &amp; ADR</span><span class="v">Standardizing a team on at most one primary scenario tool plus one quick microbenchmark CLI, documented in a one-page Architecture Decision Record.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A &ldquo;green&rdquo; multi-tool report can hide five Chapter 5 failures at once: JMeter heavy body storage + silent exit <code>0</code>, Gatling <code>.queue()</code> feeder stopping the whole simulation when dry + loose <code>800/1200 ms</code> bounds, <code>ab</code> non-<code>-k</code> fast 404s, closed-loop stall masking, and blind <code>33/33/33</code> migration.</li>
  <li>Always run JMeter in non-GUI <code>-n</code> mode writing lean CSV <code>.jtl</code> (<code>13.1 KB</code> vs. megabytes of retained bodies), tighten APDEX to your SLO, and enforce a standalone disk-reading SLO gate (<code>check-jtl-slo.mjs</code>) that genuinely exits with code <code>1</code> on breach.</li>
  <li>The real OpenJDK 21.0.9 Java <code>HttpClient</code> experiment illustrates why non-blocking engines scale with far fewer threads (<code>20</code> vs. <code>131</code> peak JVM threads for 120 VUs); pair Gatling with <code>.circular()</code> feeders, <code>injectOpen</code> for public traffic, tightened indicator bounds, and native failing assertions.</li>
  <li>Always pass <code>-k</code> and verify <code>Non-2xx == 0</code> in <code>ab</code>, compare identical payloads across interleaved rounds when doing local A/B checks (<code>2.36&times;</code> pre-serialize speedup), and use multi-step journeys (separating business <code>409</code> from <code>5xx</code>) rather than single-endpoint microbenchmarks for release decisions.</li>
  <li>Select tools with a 4-layer filter (hard vetoes first, Two-Tool Max in an ADR), and never migrate blindly: matching <code>p95</code> alone can still hide a <code>50.9%</code> RPS loss and broken <code>p50</code>/mix until you enforce a spec-driven Parity Proof.</li>
  <li>Never expose Locust Web UI (<code>:8089</code>) or <code>jmeter-server</code> RMI publicly, never commit tokens or production keys into <code>.jmx</code>/<code>.har</code>/<code>targets.txt</code>, and close Project Milestone 5 under Git tag <code>milestone-5</code>.</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache JMeter Official Documentation</span><span class="lc-sub">Authoritative guide to non-GUI CLI execution (-n), lean CSV .jtl logs, HTML Dashboard APDEX settings, and best practices.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Gatling Official Documentation</span><span class="lc-sub">Reference for Java/Kotlin/Scala DSLs, circular feeders, open vs. closed injection profiles, charting bounds, and failing CI assertions.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Manual</span><span class="lc-sub">Exact reference for Keep-Alive (-k), concurrency (-c), and Non-2xx reporting used in Stage 3&rsquo;s live microbenchmarks.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Primary scenario-tool reference for Node.js/TS teams with native exit-99 thresholds and Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Open vs. Closed Workload Models</span><span class="lc-sub">Explains why workload model is a hard veto in the 4-layer tool decision matrix and how closed loops mask server stalls.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How to anchor tool-neutral Workload Specs, APDEX/indicator bounds, and non-zero CI gates directly to user-facing SLOs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab 5.5 &amp; Mốc dự án 5 · JMeter, Gatling, Công cụ nhanh &amp; Chọn công cụ</span>
<h2>Kiểm toán gói đo đa công cụ xanh giả, dựng cổng CI cho tệp .jtl, kiểm chứng JVM bất đồng bộ vs chặn &amp; vi đo CLI vs hành trình Python, chứng minh tương đương khi chuyển công cụ và chốt Mốc dự án 5</h2>
<p class="lead">Bài lab tổng hợp này gom trọn cả bốn bài học của Chương 5 vào một phiếu việc thực tế kiểu OJT / SWP391: vạch trần năm lỗi đa công cụ ẩn sau báo cáo &ldquo;tất cả xanh&rdquo; trên LabFlow v5.0, dựng cổng kiểm SLO (Service Level Objective — mục tiêu mức dịch vụ) độc lập đọc tệp CSV <code>.jtl</code> từ đĩa và trả mã thoát <code>1</code> thật (<code>check-jtl-slo.mjs</code>) để vá bẫy mã thoát 0 của JMeter, chạy thí nghiệm Java <code>HttpClient</code> trên OpenJDK 21 (chặn 1-luồng/người dùng vs bất đồng bộ NIO) kèm mô phỏng tiêm tải mở/đóng và bộ cấp dữ liệu (feeder) <code>.circular()</code> của Gatling, chạy thật <code>ab 2.3</code> kiểm chứng Keep-Alive &amp; tối ưu trước/sau đối chiếu với hành trình nhiều bước Python 3.15 kiểu Locust tách mã <code>409</code> nghiệp vụ khỏi lỗi <code>5xx</code>, chứng minh tương đương khi chuyển kịch bản (Parity Proof) giữa hai động cơ khác nhau từ <code>m5-workload.spec.json</code>, rồi hoàn thành Mốc dự án 5 bằng một biên bản quyết định kiến trúc (ADR) một trang.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 5:</strong> Bài lab nối liền mọi kỹ năng trong Chương 5 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">5.1 Apache JMeter</a> (soạn trên GUI vs chạy dòng lệnh <code>-n</code>, bẫy listener nặng phình RAM, tệp CSV <code>.jtl</code> 17 cột, bẫy APDEX <code>500/1500 ms</code>, và chốt chặn CI trả mã thoát khác 0), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">5.2 Gatling</a> (động cơ không chặn trên JVM so với 1-luồng/người dùng ảo, DSL Java/Kotlin/Scala, <code>csv().circular()</code> vs <code>.queue()</code>, <code>injectOpen</code> vs <code>injectClosed</code>, siết dải màu biểu đồ &amp; assertion tự làm trượt CI), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">5.3 Công cụ nhanh &amp; Locust</a> (<code>wrk</code>/<code>autocannon</code>/<code>hey</code>/<code>ab</code> với bẫy quên Keep-Alive &amp; 404 siêu tốc, <code>vegeta</code> bắn tốc độ cố định theo mô hình mở, hành trình nhiều bước Python tách <code>409</code> nghiệp vụ khỏi <code>5xx</code>, và ranh giới sống còn giữa vi đo một endpoint với kiểm thử hành trình có trạng thái), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4 Chọn công cụ &amp; chuyển kịch bản</a> (bảng quyết định 4 tầng có phiếu phủ quyết cứng, luật Tối đa Hai Công Cụ, đặc tả tải trung lập Workload Spec, kiểm chứng tương đương Parity Proof, và mẫu ADR một trang).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền (xem lại nhanh nếu cần): <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a> &amp; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a> (vòng đời luồng JVM, NIO Selector, thu gom rác GC), <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">17.3</a> (cấu trúc Maven &amp; CI), <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">Thiết kế API 8.2</a> (đo API trên một máy), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Mạng cho dev 4.5</a> (pool Keep-Alive), <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> (mã thoát bước CI), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Quan sát &amp; Giám sát 9.3</a> (SLO), và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Làm việc nhóm Agile 7.1</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">5.2</a> (phối hợp Dev–QA &amp; viết ADR). Ở bài lab này ta ghép toàn bộ lại để kiểm toán, kiểm chứng và chuẩn hoá bộ công cụ đo tải nhiều tầng.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Trong kỳ thực tập <strong>OJT tại FPT Software</strong> (hoặc đồ án nhóm <strong>SWP391</strong> khi dự án <strong>LabFlow v5.0</strong> mở rộng thêm dịch vụ đặt phòng viết bằng Spring Boot bên cạnh API Node.js/Express), đội QA bàn giao một gói đo tải cũ ghép từ nhiều công cụ và nhắn lên nhóm: <em>&ldquo;JMeter thoát mã 0 với APDEX 0,967, biểu đồ Gatling xanh 100% dưới 800 ms, <code>ab</code> đạt gần 9.900 RPS (requests per second — số yêu cầu mỗi giây), vòng đo đóng giữ p95 chỉ 18,3 ms, còn bản chuyển sang công cụ mới cũng chạy êm — sẵn sàng cho ngày mở đăng ký phòng lab!&rdquo;</em></p>
<p>Tech Lead chặn duyệt và mở phiếu việc <strong>PERF-505</strong> giao cho bạn: <em>&ldquo;Báo cáo đó trộn bốn công cụ và giấu năm cái bẫy kinh điển của Chương 5. Hãy kiểm toán từng lỗi trong gói khởi đầu, dựng cổng kiểm SLO độc lập đọc tệp <code>.jtl</code> từ đĩa (<code>check-jtl-slo.mjs</code>) và sửa lỗi đặt phòng theo Luật vàng (mỗi lượt một thay đổi cô lập), chạy thí nghiệm Java <code>HttpClient</code> chặn vs bất đồng bộ NIO trên OpenJDK 21 kèm kiểm tra mở/đóng &amp; feeder của Gatling, chạy thật <code>ab 2.3</code> kiểm Keep-Alive &amp; tối ưu trước/sau đối chiếu với hành trình nhiều bước Python 3.15, chứng minh tương đương khi chuyển kịch bản từ đặc tả trung lập <code>m5-workload.spec.json</code>, viết biên bản ADR một trang chốt tối đa hai công cụ, rồi gắn thẻ Git <code>milestone-5</code>.&rdquo;</em></p>
<p><strong>Yêu cầu môi trường trên máy người học:</strong> <strong>Node.js 22+</strong>, <strong>ApacheBench (<code>ab</code>)</strong>, <strong>JDK 21</strong> (đặt qua <code>JAVA_HOME</code> hoặc có sẵn <code>java</code>/<code>javac</code> trên <code>PATH</code>), và <strong>Python 3</strong> (<code>python3</code> trên <code>PATH</code>).</p>
<p>Hãy tưởng tượng bài lab này giống <strong>kiểm toán một chuỗi quán phở giờ trưa mua liền năm loại đồng hồ bấm giờ khác nhau</strong>. Quản lý thứ nhất giữ lại toàn bộ phiếu giấy trên quầy đến lúc quầy quá tải (listener nặng của JMeter) rồi đóng dấu &ldquo;ĐẠT&rdquo; chỉ vì hết ca không sập máy (<code>jmeter -n</code> thoát mã <code>0</code>); người thứ hai phát hết xấp số thứ tự sau khách thứ 6 (bộ cấp dữ liệu <code>.queue()</code>) rồi tô xanh rực mọi bát phở ra dưới 800 ms; người thứ ba chỉ bấm giờ tốc độ hô nhầm quầy trống không có phở (<code>ab</code> thiếu <code>-k</code> bắn vào đường dẫn sai 404); người thứ tư chỉ đếm khách khi bàn đã rảnh (mô hình đóng che lấp cú khựng bếp 220 ms); còn người cuối chép công thức sang chi nhánh mới bằng cách xoay núm bếp đại khái thay vì bám phiếu công thức chuẩn (chuyển kịch bản mù quáng làm lệch hẳn tỉ lệ 70/20/10).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Kiểm toán</span><span class="lz-t">Phơi bày 5 lỗi đa công cụ</span><span class="lz-d">Chạy script khởi đầu <code>01</code> trên <code>127.0.0.1:19733</code> để lộ bẫy JMeter thoát 0 &amp; giữ body nặng, Gatling <code>.queue()</code> + tô xanh 800 ms, <code>ab</code> thiếu <code>-k</code> bắn 404, mô hình đóng che cơn khựng, và bản chuyển mù quáng 33/33/33.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · 5.1 JMeter</span><span class="lz-t">CSV <code>.jtl</code> gọn &amp; cổng SLO thật</span><span class="lz-d">Ghi tệp <code>m5-labflow-before.jtl</code> / <code>m5-labflow.jtl</code> 17 cột gọn nhẹ, siết APDEX về <code>100/300 ms</code>, bắt lỗi <code>7,50%</code> của tuyến đặt phòng bằng <code>check-jtl-slo.mjs</code> độc lập (thoát <code>exit 1</code> thật), rồi áp Luật vàng <code>FIX 1</code> và đo lại về <code>exit 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · 5.2 Gatling</span><span class="lz-t">Luồng JDK 21 &amp; mô hình mở/đóng</span><span class="lz-d">Đo thật số luồng đỉnh OpenJDK 21 qua Java <code>HttpClient</code> (chặn 1-luồng/VU vs bất đồng bộ NIO minh hoạ cùng nguyên lý), quay vòng CSV bằng <code>.circular()</code>, đối chiếu <code>injectClosed</code> vs <code>injectOpen</code> giữa cú khựng tiêm vào 260 ms và chạy lượt đối chứng không tiêm lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · 5.3 CLI &amp; Py</span><span class="lz-t"><code>ab 2.3</code> A/B &amp; hành trình Python</span><span class="lz-d">Chạy thật <code>ab 2.3</code> (đếm TCP khi tắt/bật <code>-k</code>, tối ưu trước/sau cùng payload qua 3 vòng xen kẽ), và đối chiếu vi đo đơn tuyến với hành trình nhiều bước Python 3.15 tách <code>409</code> nghiệp vụ khỏi <code>5xx</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · 5.4 &amp; M5</span><span class="lz-t">Quyết định 4 tầng, Parity &amp; ADR</span><span class="lz-d">Chấm điểm 5 tình huống đội nhóm với phiếu phủ quyết cứng, chứng minh tương đương từ <code>m5-workload.spec.json</code> qua hai động cơ (<code>node:http</code> smooth WRR vs <code>fetch</code>) kèm xuất histogram Prometheus, rồi chốt ADR + <code>milestone-5</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Tự tay hoàn thành <strong>năm yêu cầu đánh số</strong> dưới đây trước khi mở lời giải tham khảo:</p>
<ol>
  <li><strong>Kiểm toán đủ 5 lỗi đa công cụ trong mã khởi đầu:</strong> Chạy <code>node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code> và giải thích vì sao từng dòng báo cáo xanh đều nói dối: (1) giữ nguyên phần thân phản hồi trong RAM (<code>+4,14 MB</code>) + <code>POST /api/bookings</code> lỗi <code>10,0%</code> (<code>p95 = 126,5 ms</code>) nhưng <code>jmeter -n</code> trần vẫn thoát <code>0</code> và APDEX mặc định <code>500/1500 ms</code> báo <code>0,967</code>; (2) feeder CSV <code>.queue()</code> mặc định của Gatling cạn sau <code>6</code> người (trong <code>24</code> người), khiến Gatling dừng toàn bộ lượt chạy + mốc màu <code>800/1200 ms</code> tô <code>100,0%</code> xanh lá; (3) <code>ab</code> không có <code>-k</code> mở <code>305</code> kết nối TCP mới cho <code>300</code> request vào đường dẫn gõ sai <code>/api/roomz</code> (<code>100%</code> lỗi 404 đội lốt <code>9.897,4 RPS</code>); (4) vòng đo mô hình đóng gặp cú khựng CSDL <code>220 ms</code> lại báo <code>p95 = 18,3 ms</code> (đạt giả); và (5) bản chuyển kịch bản mù quáng chạy mô hình đóng ở <code>38,7 RPS</code> với tỉ lệ <code>33/33/33</code> thay vì <code>100 RPS</code> mở và tỉ lệ <code>70/20/10</code> của đặc tả.</li>
  <li><strong>Dựng cổng kiểm SLO độc lập đọc tệp <code>.jtl</code> &amp; áp Luật vàng <code>FIX 1</code> (5.1):</strong> Thay việc giữ toàn bộ body trong RAM bằng ghi tệp CSV <code>.jtl</code> 17 cột gọn nhẹ (<code>m5-labflow-before.jtl</code> và <code>m5-labflow.jtl</code>), viết <code>chay/perf-5-5-lab/check-jtl-slo.mjs</code> đọc trực tiếp tệp <code>.jtl</code> từ đĩa và trả mã thoát tiến trình <code>1</code> thật khi vi phạm SLO (kiểm chứng bằng <code>echo $?</code>), so sánh APDEX mặc định (<code>500/1500 ms</code>) với APDEX siết chặt (<code>100/300 ms</code>), sau đó áp đúng một thay đổi cô lập ở backend (<code>FIX 1</code>) và đo lại tới khi cổng độc lập trả mã thoát <code>0</code> thật.</li>
  <li><strong>Chạy thí nghiệm luồng <code>HttpClient</code> trên JDK 21 &amp; kiểm chứng tiêm tải Mở/Đóng của Gatling (5.2):</strong> Biên dịch và chạy thật <code>chay/perf-5-5-lab/M5JvmClientBench.java</code> trên JDK 21 (lấy qua <code>JAVA_HOME</code> hoặc <code>PATH</code>) để đo số luồng JVM đỉnh cho 120 người dùng ảo (VU — Virtual User) giữa Java <code>HttpClient</code> chặn 1-luồng/VU và bất đồng bộ NIO 4 luồng (chỉ rút kết luận về số luồng, không thổi phồng tốc độ từ lượt chạy ngắn), kiểm chứng quay vòng CSV bằng <code>.circular()</code>, cho thấy <code>injectOpen(100)</code> phơi bày cơn khựng tiêm vào <code>260 ms</code> mà <code>injectClosed(10)</code> che mất, siết dải màu biểu đồ xuống <code>60/120 ms</code>, tính <code>Assert(p95&lt;60ms)</code> trực tiếp từ <code>p95</code> đo được và chạy lượt đối chứng không tiêm lỗi.</li>
  <li><strong>Tách rạch ròi vi đo một endpoint khỏi hành trình có trạng thái (5.3):</strong> Chạy <code>ab 2.3</code> thật để đo số kết nối TCP tiết kiệm được nhờ Keep-Alive (<code>-k</code>) và một phép tối ưu trước/sau hợp lệ (chuyển sẵn chuỗi JSON sang <code>Buffer</code> với cùng payload byte 100%, chạy 3 vòng xen kẽ lấy trung vị). Sau đó đối chiếu vi đo cô lập <code>GET /api/rooms</code> bằng <code>ab</code> với hành trình nhiều bước chạy thật bằng Python 3.15 (<code>chay/perf-5-5-lab/m5_locust_journey.py</code>: đăng nhập &rarr; xem phòng &rarr; đặt phòng) tách mã nghiệp vụ <code>409 Conflict</code> (hết slot) khỏi lỗi hệ thống <code>5xx/Err</code>.</li>
  <li><strong>Chấm điểm công cụ có phiếu phủ quyết, chứng minh tương đương khi chuyển &amp; chốt Mốc dự án 5 (5.4):</strong> Chấm 5 hồ sơ dự án thực tế qua bộ lọc 4 tầng (phiếu phủ quyết cứng đi trước), đọc đặc tả <code>chay/perf-5-5-lab/m5-workload.spec.json</code>, chứng minh bản chuyển đóng <code>33/33/33</code> trượt kiểm chứng tương đương dù <code>p95</code> trông sát nút, chứng minh động cơ thay thế bám đặc tả đạt chuẩn tương đương (xuất <code>m5-parity-report.json</code> và tệp văn bản histogram kiểu Prometheus <code>m5-ci-export.prom</code>), rồi commit ADR + Workload Spec + mẫu đa công cụ với thẻ Git <code>milestone-5</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc nhở an toàn &amp; pháp lý (bắt buộc):</strong> Mọi script chạy thật trong bài lab này chỉ bắn vào <code>127.0.0.1</code> (cổng <code>19733–19736</code>, nằm gọn trong dải cổng cục bộ của khoá), luôn đặt hẹn giờ tự thoát an toàn và đóng sạch mọi máy chủ HTTP, agent và tiến trình con Java/Python trong <code>finally</code>. Tuyệt đối không chĩa JMeter, Gatling, <code>ab</code>, <code>wrk</code>, <code>vegeta</code> hay Locust vào tên miền bên ngoài hay hệ thống production nếu không có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — mô-đun có sẵn của Node.js + <code>ab 2.3</code>)</h3>
<p>Tệp khởi đầu <code>chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code> tự dựng máy chủ LabFlow v5.0 trên <code>127.0.0.1:19733</code> và tái hiện đủ năm cái bẫy đa công cụ phía sau báo cáo &ldquo;xanh hết&rdquo; của đồng đội:</p>

<pre><code class="language-javascript">// chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs (trích đoạn lõi — tệp đầy đủ ở chay/perf-5-5-lab/)
// LỖI 1 (5.1 JMeter): Listener nặng lưu toàn bộ phần thân vào RAM + raw exit 0 dù tuyến đặt phòng lỗi 500
const heavyStore = [];
for (let i = 0; i &lt; 120; i++) {
  const isBook = i % 3 === 0;
  const r = await sendReq(agent, isBook ? 'POST' : 'GET', isBook ? '/api/bookings' : '/api/rooms', isBook ? { roomId: 'A101' } : null);
  heavyStore.push(r.body); // Giữ lại mọi payload JSON 20,8 KB trong bộ nhớ!
  jmAll.push(r.ms);
  if (isBook) jmBook.push(r.ms);
  if (r.status &gt;= 400 || r.status === 0) jmErr++;
}

// LỖI 3 (5.3 Công cụ nhanh): ab THIẾU -k bắn đường dẫn sai /api/roomz -&gt; 300 socket TCP mới &amp; 100% 404!
const { stdout: abOut } = await execFileAsync('ab', ['-n', '300', '-c', '10', &#96;&#36;{BASE}/api/roomz&#96;]);

// LỖI 4 (5.4 Mô hình đóng gặp cơn khựng DB 220ms) &amp; LỖI 5 (5.4 Bản chuyển mù quáng đóng 33/33/33)
state.hiccupUntil = performance.now() + STARTER_HICCUP_MS;
await Promise.all(Array.from({ length: 8 }, async () =&gt; {
  while (performance.now() - tClosed0 &lt; 900) {
    const r = await sendReq(agent, 'GET', '/api/rooms/A101');
    closedSamples.push(r.ms);
  }
}));</code></pre>

<p>Chạy script khởi đầu trên máy của bạn để nhìn thẳng dòng tóm tắt xanh giả và năm lỗi đang giấu bên dưới:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code></pre>

<p><strong>Lưu ý quan trọng trước khi đọc output bên dưới:</strong> Trong script khởi đầu này, <strong>Defect 1 và Defect 2 là mô phỏng/minh hoạ bằng Node.js, KHÔNG phải số đo từ nhị phân JMeter hay Gatling thật</strong> — <code>raw_exit=0</code> là chuỗi in ra để minh hoạ mặc định của <code>jmeter -n</code>, dòng <code>6 of 24 users</code> minh hoạ hành vi cạn feeder <code>.queue()</code> của Gatling, và tỉ lệ <code>&lt;800ms</code> được tính trên mảng mẫu HTTP từ vòng đầu tiên. Ngược lại, Defect 3 chạy <code>ab 2.3</code> thật còn Defect 4–5 bắn lưu lượng HTTP thật vào <code>127.0.0.1:19733</code> (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 5.5 Starter — Teammate's Multi-Tool "All Green" Audit on LabFlow v5.0 (127.0.0.1:19733, 1 run) ===
Env: darwin arm64 | Node v22.23.3 | Payload=20861 B
Teammate Summary : JMeter(sim) raw_exit=0 (APDEX_500_1500=0.967) | Gatling(sim) &lt;800ms=100.0% | ab=9897.4 RPS | closed_p95=18.3ms
Teammate Verdict : "ALL GREEN ACROSS TOOLS — READY FOR SEMESTER REGISTRATION!"
--- Hidden Chapter 5 Crime Scene (5 Cross-Tool Defects; Defects 1-2 are Node simulations) ---
  [Defect 1 - 5.1 JMeter Sim   ] Stored 120 full bodies (HeapDelta=4.14 MB); POST /api/bookings p95=126.5ms &amp; 500s=4/40 (10.0%) — yet raw jmeter -n exits 0!
  [Defect 2 - 5.2 Gatling Sim  ] Default .queue() feeder ran dry after 6 of 24 users -&gt; Gatling stops the entire simulation; default 800/1200ms chart painted 100.0% green!
  [Defect 3 - 5.3 Quick CLI    ] ab WITHOUT -k opened 305 new TCP sockets for 300 reqs on typo /api/roomz: 9897.4 RPS looked blazing fast, but Non-2xx=300/300 (100% 404)!
  [Defect 4 - 5.4 Closed Model ] During a 220ms DB hiccup (Max=232.6ms), closed loop self-throttled and reported p95=18.3ms (&lt;60ms PASS WRONG!)
  [Defect 5 - 5.4 Blind Port   ] Literal port ran closed at 38.7 RPS (spec=100 RPS) with mix 33/33/33 (spec=70/20/10) — baseline broken!</div>

<p><strong>Đọc kỹ từng dòng hiện trường:</strong> Cả năm con số đăng lên nhóm chat đều trông rất đẹp, nhưng dòng nào cũng nói dối. Tuyến <code>POST /api/bookings</code> đã lỗi 500 tới <strong><code>10,0%</code></strong> và <code>p95 = 126,5 ms</code> nhưng <code>jmeter -n</code> trần vẫn trả mã thoát <code>0</code>; feeder CSV <code>.queue()</code> mặc định của Gatling cạn sau <code>6</code> người (trong <code>24</code> người), khiến Gatling dừng toàn bộ lượt chạy, còn mốc màu <code>800/1200 ms</code> tô xanh tới <code>100,0%</code>; <code>ab</code> đo tốc độ trả <strong>100% lỗi HTTP 404</strong> do gõ sai URL mà lại thiếu <code>-k</code> (mở mới <code>305</code> kết nối TCP cho <code>300</code> request ở <code>9.897,4 RPS</code>); vòng đo mô hình đóng giấu biệt cú khựng CSDL <code>220 ms</code> sau con số <code>p95 = 18,3 ms</code>; và bản chuyển mù quáng chạy mô hình đóng ở <code>38,7 RPS</code> với tỉ lệ <code>33/33/33</code> thay vì <code>100 RPS</code> mở tỉ lệ <code>70/20/10</code>.</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Hãy tự phác thảo hướng sửa trước. Chỉ đọc Bậc 1 để lấy hướng đi, Bậc 2 để dựng khung script, và Bậc 3 khi gần hoàn thiện chi tiết.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng bao giờ tin mặc định của công cụ: bọc <code>jmeter -n</code> bằng một bộ đọc <code>.jtl</code> độc lập trả mã thoát <code>1</code> khi vượt SLO; đổi bộ cấp dữ liệu Gatling sang <code>.circular()</code>/<code>.random()</code>, dùng <code>injectOpen</code> cho API công khai và siết mốc màu <code>gatling.conf</code> theo SLO; luôn thêm <code>-k</code> và kiểm <code>Non-2xx responses</code> khi chạy <code>ab</code>, đồng thời không bao giờ coi vi đo một endpoint là bằng chứng hành trình thật; chốt một tệp <code>workload.spec.json</code> trung lập trước khi chuyển kịch bản giữa công cụ.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Tách phần kiểm chứng thành ba script chạy độc lập: (A) <code>check-jtl-slo.mjs</code> đọc tệp CSV <code>.jtl</code> từ đĩa và trả mã thoát <code>1</code> thật khi vi phạm SLO; (B) <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> trên cổng <code>19734–19735</code> chạy Chặng 1 (ghi tệp <code>.jtl</code> 17 cột gọn rồi gọi tiến trình con <code>check-jtl-slo.mjs</code> TRƯỚC &rarr; <code>FIX 1</code>), Chặng 2 (chạy thật JDK 21 <code>M5JvmClientBench.java</code> so <code>HttpClient</code> chặn vs bất đồng bộ NIO + mô phỏng Node cho <code>.circular()</code>, <code>injectClosed</code> vs <code>injectOpen</code>, mốc màu siết <code>60/120 ms</code> và lượt đối chứng không tiêm lỗi), và Chặng 3 (chạy thật <code>ab 2.3</code> Keep-Alive &amp; trước/sau cùng payload qua 3 vòng xen kẽ + hành trình Python 3.15 thật <code>m5_locust_journey.py</code>); (C) <code>03-chapter5-spec-parity-and-decision-solution.mjs</code> trên cổng <code>19736</code> chạy bộ chấm điểm 4 tầng có phiếu phủ quyết và phép Kiểm chứng tương đương 3 động cơ (Động cơ A trộn xen kẽ smooth weighted round-robin) bám <code>m5-workload.spec.json</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Trong <code>M5JvmClientBench.java</code> trên Java 21, nhớ giữ tham chiếu tới mọi <code>ExecutorService</code> truyền vào <code>HttpClient.newBuilder().executor(...)</code> rồi gọi <code>shutdownNow()</code> và <code>client.close()</code> để JVM thoát ngay thay vì bị các luồng non-daemon giữ treo. Ở Chặng 3, đảm bảo cả nhánh TRƯỚC và SAU của <code>/api/ab-rooms</code> trả chính xác cùng số byte (<code>12.651 B</code>) để phép so A/B chỉ đo đúng lợi ích pre-serialize, còn trong <code>m5_locust_journey.py</code> gom HTTP <code>409</code> vào cột <code>biz409</code> tách khỏi <code>err5xx</code>. Ở Phần 2, bắt buộc đối chiếu đủ <code>RPS</code>, <code>Mix</code> và <code>p50/p95</code> — vì bản chuyển mù quáng <code>33/33/33</code> có thể ra <code>p95</code> rất sát mốc cũ trong khi <code>p50</code> bị kéo lệch mạnh!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy <code>p95</code> khớp nhau tưởng hai công cụ đã tương đương, hoặc tin mã thoát <code>0</code> từ JMeter / <code>ab</code>.</strong> Ở Phần 2 bên dưới, bản chuyển mù quáng (mô hình đóng <code>33/33/33</code> ở <code>49,2 RPS</code>) ra <code>p95 = 40,3 ms</code> — chỉ chênh <code>3,0 ms</code> so với mốc chuẩn mở <code>70/20/10</code> (<code>37,3 ms</code>)! Thế nhưng nó mất hơn một nửa lưu lượng (lệch <code>50,9%</code> RPS) và đẩy <code>p50</code> từ <code>7,9 ms</code> lên <code>14,0 ms</code> vì tuyến đọc nhanh bị giảm từ <code>70%</code> xuống <code>33%</code>. Tương tự, cả <code>jmeter -n</code> lẫn <code>ab</code> đều trả mã thoát <code>0</code> ngay cả khi <code>POST /api/bookings</code> ném <code>7,50%</code> lỗi 500 hoặc <code>100%</code> lỗi 404. Luôn kiểm cùng lúc <strong>RPS + tỉ lệ tuyến + p50/p95 + tỉ lệ lỗi</strong> và dựng cổng CI thoát khác 0 thật sự (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi kết quả vi đo một endpoint bằng <code>ab</code>/<code>wrk</code>/<code>autocannon</code> là &ldquo;sẵn sàng lên production&rdquo; hoặc quên cờ <code>-k</code>.</strong> Thiếu <code>-k</code>, <code>ab</code> mở kết nối TCP mới cho từng request (<code>2.001</code> socket so với <code>16</code> khi bật <code>-k</code> ở Chặng 3, làm tụt mạnh thông lượng). Ngay cả khi đã bật <code>-k</code>, chỉ bắn riêng <code>GET /api/rooms</code> cho <code>p95 = 5 ms</code>, trong khi ở hành trình Python của Chặng 3 có độ trễ giả lập khoá ghi (<code>writeLockActive ? 38 : 3</code>), <code>p95</code> của <code>GET /api/rooms</code> tăng lên <code>40,4 ms</code> — minh hoạ vì sao vi đo đơn tuyến che khuất tương tác chéo giữa các tuyến (lưu ý: độ trễ này là giả lập, không chứng minh hành vi CSDL thật; trên PostgreSQL thật, cơ chế MVCC giúp lệnh <code>SELECT</code> thường không tự bị khoá dòng chặn; đọc chậm khi ghi nhiều thường do cạn connection pool, bão hoà CPU/đĩa hoặc khoá DDL <code>ACCESS EXCLUSIVE</code>; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>).</p></div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm trung thực bài làm của mình theo năm tiêu chí trước khi đánh dấu hoàn thành Lab 5.5:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Chuẩn đạt điểm tối đa</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm toán gói khởi đầu đa công cụ (5.1–5.4)</td><td>Chạy <code>01-chapter5-multitool-audit-starter.mjs</code> và giải thích trúng cả 5 lỗi sau báo cáo xanh giả (giữ body + thoát 0, cạn <code>.queue()</code> khiến Gatling dừng toàn bộ lượt chạy + mốc 800 ms, <code>ab</code> thiếu <code>-k</code> bắn 404, mô hình đóng che cơn khựng, chuyển mù quáng 33/33/33).</td><td>2,0</td></tr>
    <tr><td>2. Tệp <code>.jtl</code> gọn, cổng SLO độc lập &amp; Luật vàng <code>FIX 1</code> (5.1)</td><td>Ghi <code>m5-labflow-before.jtl</code> / <code>m5-labflow.jtl</code> 17 cột gọn (<code>13,1 KB</code> so với <code>+4,14 MB</code> RAM giữ body), chạy <code>check-jtl-slo.mjs</code> độc lập đọc tệp từ đĩa trả mã thoát tiến trình <code>1</code> thật khi vi phạm (kiểm bằng <code>echo $?</code>), đối chiếu APDEX <code>500/1500</code> vs <code>100/300 ms</code>, rồi áp riêng <code>FIX 1</code> &rarr; mã thoát <code>0</code> thật.</td><td>2,0</td></tr>
    <tr><td>3. Thí nghiệm luồng <code>HttpClient</code> JDK 21 &amp; Gatling Mở/Đóng + đối chứng (5.2)</td><td>Biên dịch &amp; chạy <code>M5JvmClientBench.java</code> trên JDK 21 (qua <code>JAVA_HOME</code> hoặc <code>PATH</code>) cho thấy <code>131</code> vs <code>20</code> luồng JVM đỉnh (chỉ kết luận về số luồng), xác nhận CSV <code>.circular()</code>, chỉ ra <code>injectOpen(100)</code> lộ cú khựng tiêm vào 260 ms mà <code>injectClosed(10)</code> giấu, siết màu <code>60/120 ms</code>, tính động <code>Assert(p95&lt;60ms)</code> từ p95 đo được và chạy lượt đối chứng không tiêm lỗi.</td><td>2,0</td></tr>
    <tr><td>4. Chạy thật <code>ab 2.3</code> A/B &amp; hành trình Python 3.15 (5.3)</td><td>Đo thật <code>ab 2.3</code> giảm TCP nhờ <code>-k</code> (<code>2.001 &rarr; 16</code>) và tăng tốc pre-serialize trên cùng payload (3 vòng xen kẽ, trung vị), rồi chạy <code>m5_locust_journey.py</code> tách <code>409</code> nghiệp vụ (<code>107</code>) khỏi <code>5xx/Err</code> (<code>0</code>) đồng thời minh hoạ ảnh hưởng độ trễ tuyến đọc qua độ trễ giả lập khoá ghi.</td><td>2,0</td></tr>
    <tr><td>5. Quyết định 4 tầng, Parity Proof &amp; ADR Mốc 5 (5.4)</td><td>Chạy <code>03</code> xếp hạng 5 hồ sơ đội với phiếu phủ quyết cứng, chứng minh bản chuyển mù quáng trượt Parity còn động cơ <code>fetch</code> bám spec đạt Parity (tạo <code>m5-parity-report.json</code> &amp; <code>m5-ci-export.prom</code>), rồi commit ADR + <code>workload.spec.json</code> + <code>perf-log.md</code> gắn thẻ <code>milestone-5</code>.</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Phần 1 — Cổng <code>.jtl</code> JMeter, OpenJDK 21 / Gatling &amp; Vi đo <code>ab 2.3</code> / Hành trình Python 3.15 (<code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code>)</h4>
<p>Script này chạy Chặng 1–3 trên cổng cục bộ <code>19734–19735</code>. Chú ý ranh giới rõ ràng giữa <strong>số đo chạy thật đa nền tảng</strong> (số luồng JVM trên OpenJDK <code>21.0.9</code> qua <code>M5JvmClientBench.java</code>, ApacheBench <code>ab 2.3</code> thật cho Keep-Alive &amp; A/B cùng payload, và hành trình nhiều bước Python <code>3.15.2</code> thật qua <code>m5_locust_journey.py</code>) với <strong>mô phỏng Node.js</strong> ở các phần máy soạn không cài sẵn nhị phân JMeter/Gatling (Chặng 1 ghi/duyệt <code>.jtl</code> và Chặng 2B mô phỏng Mở/Đóng/mốc màu):</p>

<pre><code class="language-javascript">// chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs (trích đoạn chính — tệp đầy đủ trong chay/perf-5-5-lab/)
// Tìm JDK linh hoạt theo máy người học: ưu tiên JAVA_HOME/bin, không có thì gọi java/javac trên PATH
const JAVA_HOME = process.env.JAVA_HOME?.trim();
const javaBin = (tool) =&gt; (JAVA_HOME ? path.join(JAVA_HOME, 'bin', tool) : tool);

// Chặng 1: Gọi tiến trình độc lập check-jtl-slo.mjs đọc tệp CSV .jtl từ đĩa và trả mã thoát thật 0 hoặc 1
const gate = spawnSync(
  process.execPath,
  [gateScript, jtlPath, '--p95', String(JTL_SLO_BOOK_P95_MS), '--max-err', String(JTL_SLO_MAX_ERR_PCT)],
  { encoding: 'utf8' }
);

// Chặng 2A: Biên dịch &amp; chạy thật JDK 21 (Java HttpClient chặn 1-luồng/VU vs bất đồng bộ NIO 4 luồng)
await execFileAsync(javaBin('javac'), [javaFile]);
const { stdout: javaOut } = await execFileAsync(javaBin('java'), [
  '-cp', DIR, 'M5JvmClientBench', &#96;http://&#36;{HOST}:&#36;{PORT_MAIN}/api/jvm-ping&#96;, String(JVM_VUS), '3'
]);
// Chặng 2B: Tính assertion trực tiếp từ p95 đo được (không bao giờ gõ cứng FAIL/PASS)
const assertBefore = openBefore.p95 &lt; 60 ? 'PASS' : 'FAIL';
const assertAfter = openAfter.p95 &lt; 60 ? 'PASS' : 'FAIL';

// Chặng 3A: Cùng payload 12.651 B giống hệt 100% giữa TRƯỚC và SAU qua 3 vòng ab 2.3 xen kẽ
const filteredRooms = rawRooms.filter((r) =&gt; r.available);
const preSerializedBuf = Buffer.from(JSON.stringify({ count: filteredRooms.length, rooms: filteredRooms }), 'utf8');</code></pre>

<p>Chạy Phần 1 (cần JDK 21 trong <code>JAVA_HOME</code> hoặc <code>PATH</code>, <code>ab</code> và <code>python3</code>; trên macOS cài qua Homebrew có thể thêm tiền tố <code>JAVA_HOME=/opt/homebrew/opt/openjdk@21</code>):</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs</code></pre>

<p><strong>Lưu ý quan trọng trước khi đọc output:</strong> Phần phát lưu lượng ở Chặng 1 và các dòng có tiền tố <code>[Node Sim]</code> ở Chặng 2 là <strong>mô phỏng bằng Node.js</strong> minh hoạ quy tắc JMeter/Gatling (không phải nhị phân JMeter/Gatling thật), trong khi <code>check-jtl-slo.mjs</code> đọc thật tệp CSV <code>.jtl</code> từ đĩa và trả mã thoát tiến trình con thật (<code>1</code> rồi <code>0</code>), còn các dòng <code>[OpenJDK 21.0.9 REAL]</code>, <code>[ab 2.3 REAL]</code> và <code>PYTHON_JOURNEY</code> là tiến trình Java 21, ApacheBench 2.3 và Python 3.15.2 chạy thật trên máy soạn (macOS arm64, Node v22.23.3, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 5.5 Solution Part 1 — JMeter, OpenJDK 21/Gatling &amp; Quick CLI/Python (127.0.0.1:19734,19735, 1 run) ===
Env: darwin arm64 | Node v22.23.3

--- Stage 1 (5.1 JMeter): Lean CSV .jtl &amp; Standalone check-jtl-slo.mjs Gate (Node simulation, NOT real JMeter) ---
  [BEFORE FIX 1] RawExit(sim)=0 -&gt; JTL_GATE file=m5-labflow-before.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=116ms (&lt;=80ms) | Err=7.50% (&lt;=1.0%) | APDEX(500/1500)=0.975 vs APDEX(100/300)=0.967 | Gate=FAIL (exit 1) [child_exit=1]
  [AFTER  FIX 1] RawExit(sim)=0 -&gt; JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=80ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=PASS (exit 0) [child_exit=0]

--- Stage 2 (5.2 Gatling): Real JDK 21 HttpClient Thread Footprint + Open vs Closed &amp; Assertions ---
  [OpenJDK 21.0.9 REAL] JAVA_BLOCKING vus=120 total=360 ok=360 baseThreads=6 peakThreads=131 delta=125 wallSec=0.20
  [OpenJDK 21.0.9 REAL] JAVA_ASYNC_NIO vus=120 total=360 ok=360 baseThreads=6 peakThreads=20 delta=14 wallSec=0.11
  [Node Sim] CSV .circular() wraps cleanly across 2059 pulls (0 feeder errors)
  [Node Sim] injectClosed(10) STALL INJECTED     : Reqs=1759 | PeakFly=10 | p95=7.9ms | p99=14.5ms (masks stall!)
  [Node Sim] injectOpen(100)  STALL INJECTED     : Reqs=150 | PeakFly=27 | p95=196.2ms | p99=254.8ms | Assert(p95&lt;60ms)=FAIL
  [Node Sim] Indicators(800/1200)=100.0% Green vs Strict(60/120)=86.0% Green / 4.0% Yellow / 10.0% Orange
  [Node Sim] injectOpen(100)  CONTROL (NO STALL) : Reqs=150 | PeakFly=3 | p95=7.3ms | p99=13.1ms | Assert(p95&lt;60ms)=PASS

--- Stage 3 (5.3 Quick CLI ab 2.3 REAL + Python 3.15 Locust-style Journey REAL) ---
  [ab 2.3 REAL | payload=12651 B identical | 3 interleaved rounds, median]
  1. BEFORE without -k (no Keep-Alive): median=14901.9 RPS | NewTCP(r1)=2001
  2. BEFORE with -k    (Keep-Alive ON): median=21994.6 RPS (1.48x) | p99=1ms | NewTCP(r1)=16
  3. AFTER  with -k    (Pre-serialize): median=51871.0 RPS (2.36x) | p99=1ms | NewTCP(r1)=16
  [Microbench ab 2.3 on GET /api/rooms alone] 2896.3 RPS | p95=5ms | p99=10ms | Non2xx=0
  PYTHON_JOURNEY users=12 wallSec=2.05
    POST /api/auth/login   reqs=  12 | 409(biz)=  0 | 5xx/Err= 0 | avg= 14.9ms | p95= 15.7ms | p99= 15.7ms
    GET /api/rooms         reqs= 474 | 409(biz)=  0 | 5xx/Err= 0 | avg= 13.3ms | p95= 40.4ms | p99= 43.6ms
    POST /api/bookings     reqs= 156 | 409(biz)=107 | 5xx/Err= 0 | avg= 34.7ms | p95= 43.2ms | p99= 49.6ms</div>

<p>Chạy trực tiếp cổng kiểm <code>.jtl</code> độc lập từ terminal và kiểm chứng mã thoát hệ điều hành thật bằng <code>echo $?</code>:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow-before.jtl --p95 80 --max-err 1.0; echo "exit_code=$?"
node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 80 --max-err 1.0; echo "exit_code=$?"
node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo "exit_code=$?"</code></pre>

<div class="out">JTL_GATE file=m5-labflow-before.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=116ms (&lt;=80ms) | Err=7.50% (&lt;=1.0%) | APDEX(500/1500)=0.975 vs APDEX(100/300)=0.967 | Gate=FAIL (exit 1)
exit_code=1
JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=80ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=PASS (exit 0)
exit_code=0
JTL_GATE file=m5-labflow.jtl (13.1 KB, 120 rows) | POST /api/bookings p95=23ms (&lt;=15ms) | Err=0.00% (&lt;=1.0%) | APDEX(500/1500)=1.000 vs APDEX(100/300)=1.000 | Gate=FAIL (exit 1)
exit_code=1</div>

<p><strong>Những điều Phần 1 làm rõ:</strong></p>
<ul>
  <li><strong>Chặng 1 (5.1 JMeter):</strong> Ghi CSV 17 cột gọn vào <code>m5-labflow-before.jtl</code> và <code>m5-labflow.jtl</code> chỉ tốn <strong><code>13,1 KB</code></strong> trên đĩa (thay vì giữ cả thân phản hồi phình RAM), và script độc lập <code>check-jtl-slo.mjs</code> đọc tệp CSV từ đĩa để tóm gọn <code>Book p95 = 116 ms</code> cùng <code>7,50%</code> lỗi với mã thoát thật <strong><code>exit_code=1</code></strong> ở đúng chỗ <code>jmeter -n</code> trần trả mã <code>0</code>. Sau khi áp đúng một thay đổi cô lập <code>FIX 1</code> theo Luật vàng, <code>Book p95</code> hạ xuống <strong><code>23 ms</code></strong>, lỗi về <code>0,00%</code> và cổng trả mã thoát thật <code>exit_code=0</code> (và lập tức trả lại <code>exit_code=1</code> khi siết <code>--p95 15</code>).</li>
  <li><strong>Chặng 2 (5.2 Gatling &amp; OpenJDK 21):</strong> Trên OpenJDK 21.0.9 thật với 120 VU, thí nghiệm Java <code>HttpClient</code> chặn 1-luồng/VU đẩy lên <strong><code>131</code> luồng JVM đỉnh</strong> (<code>+125</code>), trong khi <code>HttpClient</code> bất đồng bộ NIO 4 worker chỉ cần <strong><code>20</code> luồng đỉnh</strong> (<code>+14</code> — <strong>ít hơn <code>6,55&times;</code></strong>), minh hoạ cùng nguyên lý với động cơ hướng sự kiện so với 1-luồng/VU (đây là phép đo Java <code>HttpClient</code>, không chạy Netty, Gatling hay JMeter trực tiếp; giống <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>, ta chỉ kết luận về số luồng vì lượt chạy 0,11–0,20 giây quá ngắn để kết luận tốc độ client). Ở phần mô phỏng Node, <code>.circular()</code> quay vòng <code>2.059</code> lượt với <code>0</code> lỗi feeder; giữa cú khựng tiêm vào <code>260 ms</code> trong cửa sổ nén <code>1,5 giây</code> này, <code>injectOpen(100)</code> phơi bày <strong><code>p95 = 196,2 ms</code></strong> (cao gấp <code>24,8&times;</code> so với <code>7,9 ms</code> của <code>injectClosed(10)</code> — lưu ý nếu chạy dài 60 giây thì một cú khựng 260 ms đơn lẻ sẽ dồn sang <code>p99,9</code>/<code>Max</code> hoặc biểu đồ từng giây), mốc màu siết <code>60/120 ms</code> chỉ rõ <code>14,0%</code> mẫu chậm mà mốc <code>800/1200 ms</code> tô <code>100,0%</code> xanh, còn <strong>lượt đối chứng không tiêm lỗi</strong> (<code>CONTROL (NO STALL)</code> — tắt cơn khựng do chính script tiêm vào, <em>không</em> phải bản sửa hệ thống hay bằng chứng tối ưu) xác nhận biểu thức động <code>Assert(p95&lt;60ms)</code> chuyển sang <code>PASS</code> ở <strong><code>p95 = 7,3 ms</code></strong>.</li>
  <li><strong>Chặng 3 (5.3 <code>ab 2.3</code> &amp; Python 3.15):</strong> Bật Keep-Alive (<code>-k</code>) trên <code>ab 2.3</code> thật giảm số kết nối TCP mới từ <code>2.001</code> xuống <code>16</code> và nâng trung vị RPS <strong><code>1,48&times;</code></strong> (<code>14.901,9 &rarr; 21.994,6 RPS</code>); chuyển sẵn cùng payload <code>12.651 B</code> sang <code>Buffer</code> tăng trung vị RPS thêm <strong><code>2,36&times;</code></strong> lên <strong><code>51.871,0 RPS</code></strong> (<code>p99 = 1 ms</code>). Đối chiếu vi đo cô lập <code>GET /api/rooms</code> bằng <code>ab</code> (<code>p95 = 5 ms</code>) với hành trình nhiều bước Python 3.15 thật (<code>p95 = 40,4 ms</code> dưới độ trễ giả lập khoá ghi <code>writeLockActive ? 38 : 3</code> của server demo, trong khi <code>POST /api/bookings</code> tách rạch ròi <code>107</code> phản hồi nghiệp vụ <code>409 Conflict</code> hết chỗ khỏi <code>0</code> lỗi hệ thống <code>5xx</code>) <strong>minh hoạ bằng độ trễ giả lập</strong> (lưu ý hai công cụ cũng chạy khác mức đồng thời/hành vi, nên không chứng minh về độ trễ API thật) lý do công cụ CLI nhanh chỉ dùng cho vi đo A/B, không dùng chốt phát hành cho hành trình có trạng thái.</li>
</ul>

<h4>Phần 2 — Bộ chọn công cụ 4 tầng &amp; Kiểm chứng tương đương theo đặc tả (<code>03-chapter5-spec-parity-and-decision-solution.mjs</code>)</h4>
<p>Phần 2 đọc đặc tả trung lập <code>chay/perf-5-5-lab/m5-workload.spec.json</code> (<code>open</code>, <code>100 RPS</code>, tỉ lệ <code>70/20/10</code>), chấm điểm năm hồ sơ dự án qua bộ lọc 4 tầng (phiếu phủ quyết cứng đi trước), đặt mốc đối chứng bằng <code>ab 2.3</code> thật, rồi chứng minh tương đương giữa hai động cơ HTTP khác nhau thật — Động cơ A (<code>node:http</code> trộn xen kẽ theo trọng số kiểu smooth weighted round-robin nên giữ đúng tỉ lệ mix ở mọi tổng số request như <code>300</code> hay <code>360</code>) vs Bản chuyển mù quáng B (đóng <code>33/33/33</code>) vs Động cơ C (<code>fetch</code>/Undici tách nhịp mở cho từng tuyến) — đồng thời xuất <code>m5-parity-report.json</code> và tệp văn bản histogram kiểu Prometheus <code>m5-ci-export.prom</code>:</p>

<pre><code class="language-json">// chay/perf-5-5-lab/m5-workload.spec.json (nguồn sự thật trung lập được script 03 đọc trực tiếp)
{
  "name": "LabFlow v5.0 — Semester Registration Peak (Milestone 5 Spec)",
  "workloadModel": "open",
  "targetRateRps": 100,
  "durationSec": 3,
  "trafficMix": [
    { "id": "list_rooms",     "method": "GET",  "path": "/api/rooms",      "weightPct": 70, "sloP95Ms": 30 },
    { "id": "room_detail",    "method": "GET",  "path": "/api/rooms/A101", "weightPct": 20, "sloP95Ms": 45 },
    { "id": "create_booking", "method": "POST", "path": "/api/bookings",   "weightPct": 10, "sloP95Ms": 80 }
  ],
  "slo": { "maxErrorRatePct": 1.0, "globalP95Ms": 60 },
  "parityTolerance": { "maxRpsDriftPct": 8.0, "maxMixDriftPp": 4.0, "maxP95DriftPct": 15.0 }
}</code></pre>

<p>Chạy Phần 2:</p>
<pre><code class="language-bash">node chay/perf-5-5-lab/03-chapter5-spec-parity-and-decision-solution.mjs</code></pre>

<p>Số đo thật trên máy soạn (macOS arm64, Node v22.23.3, <code>ab 2.3</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 5.5 Solution Part 2 — 4-Layer Tool Decision &amp; Spec-Driven Parity Proof (127.0.0.1:19736, 1 run) ===
Env: darwin arm64 | Node v22.23.3 | Spec=open 100 RPS mix=70/20/10

--- Part A: 4-Layer Decision Scorer (Hard Vetoes First) ---
  1. cuongthai.com (Node/TS, open CI+Prom)   -&gt; k6(110) / Gatling(60)
  2. LabFlow Java (Spring Boot, open CI)     -&gt; Gatling(95) / k6(60)
  3. FPT OJT Bank QA (SOAP+JDBC, no code)    -&gt; JMeter(75)
  4. FastAPI + AI (Python, closed journey)   -&gt; Locust(75) / k6(40)
  5. 10s local A/B endpoint microbench       -&gt; wrk/ac/hey(110) / vegeta(110)

--- Part B: Spec-Driven Migration &amp; Parity Proof (ab 2.3 anchor: 486.6 RPS | p95=10ms) ---
  A. Old Engine (node:http SWRR) : Reqs=300 | 100.1 RPS | Mix=70/20/10 | p50=7.9ms | p95=37.3ms | REFERENCE BASELINE
  B. Blind Port (closed 33/33/33): Reqs=90  | 49.2 RPS | Mix=33/33/33 | p50=14.0ms | p95=40.3ms | FAIL: RPS_DRIFT(50.9%), MIX_DRIFT(37.0pp)
  C. New Engine (fetch per-route): Reqs=300 | 100.2 RPS | Mix=70/20/10 | p50=8.0ms | p95=36.8ms | PASS PARITY (RPS diff=0.1%, Mix diff=0.0pp, p95 diff=1.3%)
  Artifacts written: m5-parity-report.json (481 B) | m5-ci-export.prom (732 B)</div>

<p><strong>So kỹ Dòng B với Dòng C:</strong> Dòng B (bản chuyển mù quáng đóng <code>33/33/33</code>) cho <code>p95 = 40,3 ms</code> — trông gần sát mốc <code>37,3 ms</code> của Dòng A — nhưng trượt nặng ở <code>RPS_DRIFT (50,9%)</code> và <code>MIX_DRIFT (37,0 điểm phần trăm)</code>, đồng thời đẩy trung vị <code>p50</code> từ <code>7,9 ms</code> lên <code>14,0 ms</code> vì tuyến đọc nhanh <code>GET /api/rooms</code> tụt từ <code>70%</code> xuống <code>33%</code>. Ngược lại, Dòng C (ngăn xếp HTTP khác hẳn dùng <code>fetch</code>/Undici tách nhịp mở cho từng tuyến theo đúng <code>m5-workload.spec.json</code>) vượt kiểm chứng tương đương với độ lệch chỉ <strong><code>0,1%</code> RPS</strong>, <strong><code>0,0 pp</code> tỉ lệ tuyến</strong> và <strong><code>1,3%</code> p95</strong>, đồng thời xuất <code>m5-ci-export.prom</code> (lưu ý: trong CI thật, k6 đẩy Prometheus Remote Write và Grafana truy vấn qua Prometheus chứ không đọc trực tiếp tệp <code>.prom</code> cục bộ).</p>

<h4>Phần 3 — Bộ mẫu đa công cụ &amp; ADR sinh từ cùng một đặc tả (minh hoạ — không chạy trên máy soạn)</h4>
<p><em>Bốn đoạn dưới đây là mẫu tham chiếu đúng cú pháp hiện hành của JMeter CLI, Gatling Java DSL, Locust và mẫu ADR. Chúng <strong>không chạy trên máy soạn</strong> vì máy soạn không cài các công cụ này (nên không kèm khối <code>.out</code>); toàn bộ hành vi cốt lõi đã được kiểm chứng chạy thật ở Phần 1 và Phần 2 phía trên. Lưu ý các mẫu dùng ngưỡng chạy ổn định 30 giây cho staging thật, còn <code>m5-workload.spec.json</code> dùng 3 giây để chạy nhanh tại máy.</em></p>

<pre><code class="language-bash"># 1) Chạy JMeter CLI + cổng kiểm SLO .jtl độc lập (không bao giờ tin mã thoát 0 của jmeter -n!)
HEAP="-Xms1g -Xmx4g" jmeter -n &#92;
  -t jmeter/m5-labflow.jmx &#92;
  -Jprotocol=https -Jhost=staging.labflow.internal -Jport=443 -Jrate=100 -Jdur=30 &#92;
  -l results/m5-run.jtl -e -o results/m5-html-report
# Cổng kiểm độc lập (tệp thật ở chay/perf-5-5-lab/check-jtl-slo.mjs): trả mã thoát 1 nếu POST /api/bookings p95 &gt; 80ms hoặc tỉ lệ lỗi &gt; 1,0%
node chay/perf-5-5-lab/check-jtl-slo.mjs results/m5-run.jtl --p95 80 --max-err 1.0</code></pre>

<pre><code class="language-java">// 2) gatling/LabFlowM5Simulation.java — Mô phỏng mở cho Spring Boot LabFlow khớp tỉ lệ 70/20/10 ở 100 req/s
import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

public class LabFlowM5Simulation extends Simulation {
  String baseUrl = System.getProperty("baseUrl", "http://127.0.0.1:8080");
  FeederBuilder&lt;String&gt; users = csv("m5-users.csv").circular(); // KHÔNG dùng .queue() mặc định cho tải mở kéo dài!
  HttpProtocolBuilder httpProtocol = http.baseUrl(baseUrl).acceptHeader("application/json");

  ScenarioBuilder listRooms   = scenario("list_rooms").exec(http("GET /api/rooms").get("/api/rooms").check(status().is(200)));
  ScenarioBuilder roomDetail  = scenario("room_detail").exec(http("GET /api/rooms/A101").get("/api/rooms/A101").check(status().is(200)));
  ScenarioBuilder createBook  = scenario("create_booking").feed(users).exec(
    http("POST /api/bookings").post("/api/bookings")
      .header("Content-Type", "application/json")
      .body(StringBody("{&#92;"studentId&#92;":&#92;"#{studentId}&#92;",&#92;"roomId&#92;":&#92;"A101&#92;"}"))
      .check(status().in(201, 409))
  );

  {
    setUp(
      listRooms.injectOpen(constantUsersPerSec(70).during(30)),
      roomDetail.injectOpen(constantUsersPerSec(20).during(30)),
      createBook.injectOpen(constantUsersPerSec(10).during(30))
    ).protocols(httpProtocol).assertions(
      global().failedRequests().percent().lt(1.0),
      details("POST /api/bookings").responseTime().percentile(95.0).lt(80)
    );
  }
}</code></pre>

<pre><code class="language-python"># 3) locust/locustfile.py — Hành trình đội Python (mô hình đóng; tách 409 nghiệp vụ khỏi lỗi 5xx)
from locust import FastHttpUser, task, between

class LabFlowStudent(FastHttpUser):
    wait_time = between(0.5, 1.5)

    def on_start(self):
        r = self.client.post("/api/auth/login", json={"email": "sv01@labflow.test"})
        self.headers = {"Authorization": f"Bearer {r.json().get('token', '')}"}

    @task(7)
    def list_rooms(self):
        self.client.get("/api/rooms", headers=self.headers, name="GET /api/rooms")

    @task(2)
    def room_detail(self):
        self.client.get("/api/rooms/A101", headers=self.headers, name="GET /api/rooms/:id")

    @task(1)
    def create_booking(self):
        with self.client.post("/api/bookings", json={"roomId": "A101"}, headers=self.headers, catch_response=True) as resp:
            if resp.status_code in (201, 409): # 409 = tranh chấp nghiệp vụ hợp lệ, KHÔNG phải lỗi sập 5xx
                resp.success()
            else:
                resp.failure(f"Unexpected status {resp.status_code}")</code></pre>

<pre><code class="language-text"># 4) docs/adr-005-load-test-tool.md — Biên bản quyết định kiến trúc 1 trang (Luật Tối đa Hai Công Cụ)
Tiêu đề: ADR-005 — Chuẩn hoá công cụ đo tải cho LabFlow (Node.js + Spring Boot)
Trạng thái: Đã duyệt | Ngày: 27/12/2026 | Phụ trách: Nhóm Backend &amp; QA
Bối cảnh: Kịch bản cũ nằm rải rác giữa JMeter, ab và script rời gây CI xanh giả và gãy mốc đo.
Phiếu phủ quyết cứng: API đăng ký phòng công khai bắt buộc có mô hình tải MỞ và cổng CI trả mã thoát khác 0.
Quyết định (Tối đa Hai Công Cụ):
  1. Công cụ kịch bản chính: k6 (cho Node.js/TS cuongthai.com &amp; LabFlow API) HOẶC Gatling Java DSL (cho Spring Boot LabFlow),
     luôn bám một tệp perf/workload.spec.json quản lý trong Git và chạy Kiểm chứng tương đương trước khi thay mốc đo cũ.
  2. Công cụ vi đo phụ: ab -k / wrk / vegeta CHỈ dùng đo A/B cục bộ trong 10 giây (không dùng duyệt phát hành).
  3. Gói JMeter cũ của QA: giữ theo kiểu thay dần (strangler-fig) phía sau bộ phân tích .jtl bắt buộc trả exit 1 khi trượt SLO.
Hệ quả: Chấm dứt CI xanh giả; thống nhất dữ liệu Prometheus/Grafana hoặc báo cáo HTML; giảm chi phí đào tạo thực tập sinh.</code></pre>

<div class="callout warn"><p><strong>Giới hạn phép đo cục bộ &amp; lưu ý khi áp lên staging:</strong> Phần 1 và Phần 2 chạy trên một máy macOS cục bộ (<code>127.0.0.1</code>) với khung thời gian nén ngắn (<code>1,5–3 giây</code>) và độ trễ đặt phòng/cơn khựng/mutex mô phỏng để mỗi script hoàn tất gọn trong ~15 giây. Khi đo duyệt phát hành trên staging thật, hãy tách máy phát tải khỏi máy bị đo, kéo dài giai đoạn ổn định ít nhất vài phút sau khi làm nóng, lặp tối thiểu 3 lượt xen kẽ và chạy trên PostgreSQL thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab"><code>cong-cu/pg-tam.mjs</code> ở Bài 0.3</a>) cùng Redis.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Làm cổng kiểm <code>.jtl</code> độc lập chặn lại bằng cách siết SLO:</strong> Chạy <code>node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo $?</code> (hoặc hạ hằng số <code>JTL_SLO_BOOK_P95_MS</code> từ <code>80</code> xuống <code>15</code> trong <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> rồi chạy lại). Quan sát ngay cả lượt <code>AFTER FIX 1</code> (<code>Book p95 = 23 ms</code>) cũng trả mã thoát tiến trình thật là <code>1</code> trong khi <code>jmeter -n</code> trần vẫn trả <code>0</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>).</li>
  <li><strong>Thử thách 2 — Thử độ mở rộng luồng JVM trên OpenJDK 21:</strong> Tăng <code>JVM_VUS</code> trong <code>02-chapter5-jmeter-gatling-quicktools-solution.mjs</code> từ <code>120</code> lên <code>250</code> rồi chạy lại. Quan sát <code>JAVA_BLOCKING</code> tăng tuyến tính vượt <code>260</code> luồng đỉnh trong khi <code>JAVA_ASYNC_NIO</code> vẫn đứng quanh ~<code>20</code> luồng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>). Trả lại <code>JVM_VUS = 120</code> sau khi xem xong.</li>
  <li><strong>Thử thách 3 — Đổi <code>m5-workload.spec.json</code> và kiểm chứng lại tính tương đương:</strong> Sửa <code>targetRateRps</code> trong <code>chay/perf-5-5-lab/m5-workload.spec.json</code> từ <code>100</code> thành <code>120</code> và đổi tỉ lệ thành <code>60/25/15</code>, sau đó chạy lại <code>03-chapter5-spec-parity-and-decision-solution.mjs</code>. Vì Động cơ A dùng smooth weighted round-robin (trộn xen kẽ thay vì cắt khối 100 request), cả Động cơ A lẫn Động cơ C đều bám chính xác tỉ lệ <code>60/25/15</code> trên <code>360</code> request và tự động đạt Parity (đã kiểm chứng với <code>RPS diff = 0,4%</code>, <code>Mix diff = 0,0 pp</code>, <code>p95 diff = 1,8%</code>; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a>). Trả lại tệp spec ban đầu sau khi thử.</li>
</ul>

<h3>🛠 Mốc dự án 5: Biên bản ADR chọn công cụ, Đặc tả tải trung lập &amp; Kiểm chứng đa công cụ</h3>
<p>Bây giờ hãy áp toàn bộ Chương 5 vào <strong>đề tài dự án xuyên suốt</strong> bạn đã chọn ở Mốc 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) và nâng cấp tới Mốc 4 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-7-lab">Lab 4.7</a>). Mốc 4 đã hoàn thiện đường ống k6; <strong>Mốc 5</strong> giúp quy trình đo tải của bạn dùng được trong đội nhóm đa công nghệ — chốt ADR tối đa hai công cụ, đóng băng đặc tả <code>workload.spec.json</code> trung lập, chuẩn hoá bước vi đo A/B nhanh và có chứng cứ Parity Proof trước khi bước sang Chương 6–10 mổ sâu Node.js, Java, PostgreSQL, Redis và Linux.</p>

<h4>Mốc dự án 5 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã chọn</th><th>Đầu ra Chương 5 cho Mốc dự án 5</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>ADR chọn <code>k6</code> (Node API) / <code>Gatling Java DSL</code> (dịch vụ Spring Boot) + <code>ab -k</code>/<code>vegeta</code> cho vi đo A/B cục bộ · <code>perf/workload.spec.json</code> (<code>open</code>, <code>70/20/10</code>) · báo cáo Parity Proof + bộ bọc <code>.jtl</code> SLO khi phối hợp QA dùng JMeter.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>ADR ghi phiếu phủ quyết cứng cho mô hình tải mở ngày flash sale (loại công cụ chỉ chạy đóng khỏi bước duyệt phát hành) · <code>workload.spec.json</code> tách tỉ lệ xem/giỏ hàng/thanh toán · vi đo <code>ab -k</code> trước/sau + tách mã nghiệp vụ <code>409</code> (hết hàng).</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>ADR áp luật Tối đa Hai Công Cụ · <code>workload.spec.json</code> trung lập xử lý tranh chấp giữ ghế/khung giờ (<code>409</code> vs <code>5xx</code>) · kiểm chứng Gatling <code>csv().circular()</code> hoặc k6 <code>SharedArray</code> để danh sách mã ghế không cạn giữa bài đo.</td></tr>
    <tr><td><strong>Cổng thi trắc nghiệm trực tuyến</strong></td><td>ADR chọn công cụ mô hình mở cho sóng vào phòng thi (k6/Gatling) + đối chiếu Python/Locust nếu đội dữ liệu dùng Python (ngôn ngữ Python/FastAPI sẽ học kỹ ở <a href="/courses/python">Python</a> và <a href="/courses/fastapi">FastAPI</a>) · siết mốc APDEX/màu biểu đồ thay vì <code>500/1500</code> hay <code>800/1200 ms</code>.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>ADR chốt <code>k6</code> (công cụ chính, hợp Node/TS + Prometheus) + <code>ab -k</code>/<code>vegeta</code> (vi đo 10 giây cho tuyến bài viết/feed) · <code>workload.spec.json</code> lấy tỉ lệ đọc/ghi thật từ log nginx · kiểm chứng cổng CI chặn mã thoát <code>0</code> im lặng.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>ADR một trang có bảng chấm 4 tầng &amp; phiếu phủ quyết cứng, tệp <code>perf/workload.spec.json</code>, tệp JSON Parity Proof so hai động cơ/cấu hình, một phép vi đo A/B trước/sau ghi trong <code>perf-log.md</code>, và thẻ Git <code>milestone-5</code>.</td></tr>
  </tbody>
</table>

<h4>Các đầu ra cần commit vào Git cho Mốc dự án 5</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/adr-005-load-test-tool.md</code> — Biên bản ADR chọn công cụ 1 trang</div><div class="lz-nsub">Ghi rõ kết quả chấm 4 tầng (phiếu phủ quyết cứng, ngôn ngữ đội, CI/giám sát, quy mô), chốt tối đa hai công cụ (Two-Tool Max) và nguyên tắc thay dần (strangler-fig) cho script cũ nếu có.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf/workload.spec.json</code> — Đặc tả tải trung lập với công cụ</div><div class="lz-nsub">Đóng băng mô hình tải (<code>open</code>/<code>closed</code>), RPS mục tiêu, tỉ lệ tuyến, SLO <code>p95</code> từng tuyến, ngân sách lỗi và ngưỡng dung sai tương đương trong Git để k6, Gatling, JMeter hay Locust đều thực thi cùng một hợp đồng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mẫu kịch bản đa công cụ + Cổng SLO CI + Báo cáo Parity Proof</div><div class="lz-nsub">Gồm bộ kịch bản công cụ chính, bộ đọc <code>.jtl</code> thoát khác 0 nếu có JMeter/CLI, lệnh vi đo A/B cục bộ lặp lại được (<code>ab -k</code> / <code>vegeta</code>), và <code>m5-parity-report.json</code> chứng minh khớp RPS, Mix và p50/p95.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> có số TRƯỚC/SAU + thẻ Git <code>milestone-5</code></div><div class="lz-nsub">Ghi số đo thật từ <code>01</code>, <code>02</code> (gồm số luồng OpenJDK 21, trung vị 3 vòng <code>ab 2.3</code> và hành trình Python 3.15) và <code>03</code> kèm cấu hình máy và giới hạn phép đo.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, tình huống &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 5:</strong> (1) <strong>Bài học thật từ <code>cuongthai.com</code>:</strong> ngày <strong>02/07/2026</strong>, bản dựng cũ bỏ sót route <code>/api/v1/gifs</code> trả về 404 (đây là sự cố deploy/smoke-test, không phải sự cố đo tải, nhưng soi rất rõ Lỗi 3 của <code>ab</code>: đo nhanh mấy nghìn RPS mà không kiểm mã HTTP 200 thì vô nghĩa); ngày <strong>18/08/2026</strong>, dựng ảnh nhầm nền Alpine/musl làm API chết <code>502</code> khoảng bảy phút dù build báo xanh (hệt như <code>jmeter -n</code> trả mã thoát <code>0</code> khi tuyến đặt phòng đang lỗi 500); ngày <strong>10/10/2026</strong>, chạy dev/test dính khoá thật để lại 98 tệp rác trên bucket R2 production và bắn email thật tới địa chỉ giả (tuyệt đối không nhúng URL/khoá production vào tệp <code>.jmx</code>, CSV feeder hay <code>targets.txt</code>); và build song song trên VPS 6 GB bị OOM killer giết <code>exit 137</code> (không bao giờ chạy máy phát tải JMeter/Gatling/k6 chung VPS với ứng dụng). (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> cho thấy một tệp tự sinh vượt trần cấp phát trước 200 feature trong proxy lõi <code>FL2</code> đã gây lỗi 5xx diện rộng — nhắc ta luôn kiểm tra chặt mọi tệp đặc tả/cấu hình tự sinh; ở mức định tính, <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster (15/11/2022)</strong> nhấn mạnh cái giá khi tải mở thực tế vượt xa những gì đã thử trước ngày ra mắt. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu ai đó mở hớ giao diện web Locust (<code>:8089</code>) hoặc cổng <code>jmeter-server</code> RMI không mã hoá ra Internet công cộng, hay dán thẳng chuỗi <code>Authorization: Bearer</code> vào lệnh terminal (lưu vết trong <code>~/.zsh_history</code>), tệp <code>targets.txt</code> của <code>vegeta</code>, hoặc xuất tệp <code>.har</code> trình duyệt rồi commit lên Git thì sao? Kẻ xấu có thể chiếm chính máy phát tải của bạn để bắn lưu lượng tấn công mục tiêu khác (phần phòng thủ lưu lượng lớn sẽ học kỹ ở <a href="/courses/ddos-protection">Chống DDoS</a>) hoặc lấy lại token phiên từ lịch sử Git/artifact CI (<a href="/courses/web-security">Bảo mật Web</a>). Luôn gắn giao diện test vào <code>127.0.0.1</code> / VPN nội bộ, truyền token qua biến môi trường/CI secrets, lọc sạch <code>.har</code>/<code>.jmx</code>/<code>.jtl</code> trước khi lưu và tuyệt đối không tải tệp <code>.jmx</code>/<code>.har</code> nội bộ lên các trang web chuyển đổi trôi nổi.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 5 — Đạt khi:</strong></p><ul><li>Các script trong <code>chay/perf-5-5-lab/</code> chạy êm trên máy bạn: Starter phơi bày đủ 5 lỗi đa công cụ, Phần 1 chứng minh cổng độc lập <code>check-jtl-slo.mjs</code> trả mã thoát thật <code>1 &rarr; 0</code>, thí nghiệm Java <code>HttpClient</code> trên OpenJDK 21 cho <code>131 &rarr; 20</code> luồng đỉnh, <code>injectOpen</code> vs <code>injectClosed</code> + lượt đối chứng không tiêm lỗi, <code>ab 2.3</code> Keep-Alive &amp; tăng tốc <code>2,36&times;</code> cùng payload, hành trình Python 3.15 tách <code>409</code> khỏi <code>5xx</code>, và Phần 2 chứng minh bộ lọc 4 tầng cùng <code>PASS PARITY</code>.</li><li><code>docs/adr-005-load-test-tool.md</code> và <code>perf/workload.spec.json</code> đã điều chỉnh khớp đề tài của bạn, không chứa bí mật hay địa chỉ production.</li><li><code>perf-log.md</code> đã cập nhật số đo Mốc 5 và repo đã gắn thẻ <code>milestone-5</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật backend và QA trưởng thành quản trị nhiều công cụ đo tải bằng bốn nguyên tắc gọn nhẹ:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt luật Tối đa Hai Công Cụ bằng ADR</div><div class="lz-nsub">Cả đội thống nhất một công cụ kịch bản chính hợp ngôn ngữ của mình (vd k6 cho JS/Go, Gatling cho Java/Kotlin, hoặc JMeter khi QA phụ trách SOAP/JDBC/GUI) kèm một công cụ vi đo CLI nhanh — chặn tình trạng mỗi người một công cụ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dev và QA ký chung một Workload Spec</div><div class="lz-nsub">Lập trình viên và kiểm thử viên chốt chung một tệp <code>workload.spec.json</code> (mô hình tải, RPS, tỉ lệ tuyến, SLO từng tuyến) trước khi viết dòng đầu tiên của <code>.jmx</code>, Java DSL, Python hay JS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bắt buộc cổng CI thoát khác 0 (cấm exit 0 im lặng)</div><div class="lz-nsub">Công cụ có ngưỡng thoát lỗi sẵn (k6 mã <code>99</code>, Gatling làm fail build Maven/Gradle) cắm thẳng vào CI; kế hoạch JMeter <code>-n</code> cũ luôn phải chạy sau bộ phân tích <code>.jtl</code> trả mã thoát khác 0 khi vượt SLO.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển đổi dần (strangler-fig) có Kiểm chứng tương đương</div><div class="lz-nsub">Hiếm khi công ty viết lại 80 tệp <code>.jmx</code> trong một đêm; họ chuyển từng hành trình trọng yếu, chạy song song công cụ cũ và mới trên staging tới khi khớp RPS, tỉ lệ tuyến và p50/p95 rồi mới rút bản cũ.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập sinh / Fresher — &ldquo;Đội anh chạy <code>jmeter -n</code> trong GitHub Actions thấy báo xanh, nhưng lên production người dùng vẫn gặp lỗi 500. Lỗi ở đâu và em sửa thế nào?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> <code>jmeter -n</code> trả mã thoát <code>0</code> miễn tiến trình JVM chạy xong mà không crash, kể cả khi 100% assertion hoặc request HTTP bị lỗi. Cách sửa là xuất tệp CSV <code>.jtl</code> gọn (không bật listener nặng) rồi nối thêm một bước script (hoặc plugin CI) đọc tệp <code>.jtl</code> đối chiếu ngưỡng SLO (p95 và tỉ lệ lỗi) và trả mã thoát khác 0 (<code>exit 1</code>) khi vi phạm.<br><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao chỉ số APDEX mặc định của JMeter vẫn có thể gần 1,0 dù API đang chậm? Vì ngưỡng mặc định là <code>500 ms / 1500 ms</code> — quá lỏng so với SLO API 80–100 ms — và nó trộn lẫn tuyến đọc nhanh với tuyến ghi nhỏ đang lỗi.<br><em>Lỗi hay gặp:</em> Đề xuất bật <code>View Results Tree</code> trong CI để xem lỗi (chế độ <code>-n</code> không có giao diện vẽ cây và nếu cấu hình ghi toàn thân sẽ tốn đĩa/RAM vô ích).</li>
  <li><strong>Junior (1–2 năm) — &ldquo;Em chạy <code>ab -n 10000 -c 20 http://.../api/rooms</code> ra 15.000 RPS với p95 4 ms. Vì sao chưa thể kết luận API chịu được 15.000 người dùng?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Ba lý do: (1) Không có <code>-k</code>, <code>ab</code> mở kết nối TCP mới mỗi request (và ngay cả có <code>-k</code> vẫn phải kiểm <code>Non-2xx responses</code> để tránh đo nhầm 404/401 siêu tốc); (2) <code>ab</code> là công cụ vi đo một endpoint theo mô hình đóng nên dễ dính Coordinated Omission khi gặp cơn khựng; (3) Người dùng thật đi qua hành trình nhiều bước có xác thực và trộn đọc/ghi (như Chặng 3 minh hoạ bằng độ trễ giả lập, <code>p95</code> của <code>GET /api/rooms</code> dịch từ <code>5 ms</code> lên <code>40,4 ms</code> cùng mã <code>409</code> — trên API thật, hành trình trộn đọc/ghi mới lộ tranh chấp connection pool, vô hiệu hoá cache và chờ khoá mà vi đo đọc đơn lẻ không kích hoạt).<br><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> Khi mở đăng ký phòng/vé bị hết chỗ trả về HTTP <code>409 Conflict</code>, có nên gom chung vào lỗi sập 5xx không? Không — cần tách <code>409</code> thành chỉ số tranh chấp nghiệp vụ riêng và giữ ngưỡng <code>5xx == 0</code>.<br><em>Lỗi hay gặp:</em> Trả lời &ldquo;chỉ cần tăng <code>-c 500</code> trong <code>ab</code> là đo được tải lớn&rdquo; thay vì chuyển sang công cụ kịch bản mô hình mở.</li>
  <li><strong>Mid-level (2–3 năm) — &ldquo;Nhóm có cả dịch vụ Spring Boot lẫn API Node.js, còn QA đang giữ 40 bài test JMeter cũ. Bạn chốt công cụ đo tải thế nào để không cãi nhau chọn framework?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Áp khung lọc 4 tầng và luật Tối đa Hai Công Cụ vào một biên bản ADR: lọc bằng phiếu phủ quyết cứng trước (nhu cầu mô hình tải mở, giao thức ngoài HTTP như SOAP/JDBC), sau đó ưu tiên ngôn ngữ đội (Gatling Java DSL cho Spring Boot hoặc k6 JS/TS cho Node/đa ngôn ngữ), kiểm cổng CI/Prometheus, và giữ 40 bài JMeter cũ theo kiểu thay dần sau một bộ kiểm <code>.jtl</code> dựa trên tệp <code>workload.spec.json</code> chung.<br><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao Gatling gánh nhiều người dùng ảo với ít luồng JVM hơn nhiều so với Thread Group cổ điển của JMeter? Vì Gatling chạy trên động cơ Netty hướng sự kiện không chặn thay vì cấp mỗi người dùng ảo một luồng hệ điều hành chặn riêng (thí nghiệm <code>HttpClient</code> trên OpenJDK 21 ở Chặng 2 minh hoạ cùng nguyên lý này: <code>20</code> so với <code>131</code> luồng đỉnh cho 120 VU — đo <code>HttpClient</code> chặn và bất đồng bộ của Java, không phải Netty, Gatling hay JMeter thật).<br><em>Lỗi hay gặp:</em> Đòi đập bỏ viết lại toàn bộ 40 tệp JMeter ngay trong một sprint mà không có đặc tả chung hay bước kiểm chứng tương đương.</li>
  <li><strong>Senior / SRE (3+ năm) — &ldquo;Chuyển kịch bản từ Công cụ A sang Công cụ B xong thấy <code>p95</code> lệch chưa tới 5–10%. Vì sao mốc đo cũ vẫn có thể đã bị gãy?&rdquo;</strong><br><em>Câu trả lời mẫu:</em> Khớp mình <code>p95</code> không đủ chứng minh hai công cụ tạo ra cùng một khối tải. Như Phần 2 đã đo thật, bản chuyển đóng <code>33/33/33</code> ra <code>p95 = 40,3 ms</code> rất sát <code>37,3 ms</code> của bản mở <code>70/20/10</code> nhưng hụt tới <code>50,9%</code> RPS và kéo <code>p50</code> từ <code>7,9 ms</code> lên <code>14,0 ms</code>. Phép Kiểm chứng tương đương hợp lệ phải khớp cả <strong>RPS đạt được, tỉ lệ từng tuyến, phân bố mã trạng thái và p50/p95/p99</strong>, đồng thời soát cấu hình client (Keep-Alive, tái dùng TLS, nén, chia sẻ kết nối).<br><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> Khi chuyển qua lại giữa k6 và Gatling/JMeter, nhầm đơn vị nào dễ làm tải thực tế tăng hoặc giảm gấp 3 lần? Nhầm giữa <strong>số lượt hành trình/người dùng mỗi giây</strong> với <strong>số HTTP request mỗi giây</strong> khi mỗi hành trình gọi 3 API.<br><em>Lỗi hay gặp:</em> Tin tuyệt đối vào công cụ chuyển tự động từ <code>.har</code>/<code>.jmx</code> rồi xoá ngay mốc đo cũ mà không chạy đối chiếu song song.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy trọn bộ ba script Lab 5.5 trên máy bạn (cần Node 22+, <code>ab</code>, JDK 21 qua <code>JAVA_HOME</code>/<code>PATH</code> và Python 3):</strong> Thực thi <code>node chay/perf-5-5-lab/01-chapter5-multitool-audit-starter.mjs</code>, <code>node chay/perf-5-5-lab/02-chapter5-jmeter-gatling-quicktools-solution.mjs</code>, và <code>node chay/perf-5-5-lab/03-chapter5-spec-parity-and-decision-solution.mjs</code>. Xác nhận cả ba thoát mã <code>0</code> và không còn tiến trình chạy nền sót lại.</li>
    <li><strong>Mở kiểm tra các tệp đầu ra của Chương 5:</strong> Mở <code>chay/perf-5-5-lab/m5-labflow-before.jtl</code> và <code>chay/perf-5-5-lab/m5-labflow.jtl</code> (kiểm đủ 17 cột CSV chuẩn JMeter), <code>chay/perf-5-5-lab/m5-parity-report.json</code>, và <code>chay/perf-5-5-lab/m5-ci-export.prom</code> (kiểm đủ dòng <code>_bucket</code>, <code>_sum</code>, <code>_count</code>).</li>
    <li><strong>Thực hiện hai thí nghiệm kiểm soát:</strong> (a) Chạy trực tiếp cổng kiểm độc lập trên tệp <code>.jtl</code> trên đĩa với ngưỡng siết chặt: <code>node chay/perf-5-5-lab/check-jtl-slo.mjs chay/perf-5-5-lab/m5-labflow.jtl --p95 15 --max-err 1.0; echo $?</code> và xác nhận mã thoát hệ điều hành thật là <code>1</code> (trong khi <code>--p95 80</code> trả <code>0</code>); (b) trong <code>chay/perf-5-5-lab/m5-workload.spec.json</code>, đổi <code>targetRateRps</code> từ <code>100</code> thành <code>120</code> rồi chạy lại <code>03</code> để thấy Động cơ A (smooth WRR) và Động cơ C đều giữ đúng tỉ lệ <code>70/20/10</code> trên <code>360</code> request và báo <code>PASS PARITY</code> (đã kiểm chứng với <code>RPS diff = 0,0%</code>, <code>Mix diff = 0,0 pp</code>). Trả lại giá trị gốc sau khi thử.</li>
    <li><strong>Chốt Mốc dự án 5 &amp; đi tiếp:</strong> Commit <code>docs/adr-005-load-test-tool.md</code>, <code>perf/workload.spec.json</code> và <code>perf-log.md</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) gắn thẻ <code>milestone-5</code>, rồi tự kiểm kiến thức ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-6-quiz">Kiểm tra Chương 5 (5.6)</a> trước khi sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Chương 6 (Profiling Node.js)</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Chương 7 (Profiling Java)</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba script trong <code>chay/perf-5-5-lab/</code> thoát mã <code>0</code> sạch sẽ, ba tệp <code>m5-labflow.jtl</code>, <code>m5-parity-report.json</code> và <code>m5-ci-export.prom</code> được tạo ra đầy đủ, bạn đã chạy và hoàn nguyên cả hai thí nghiệm, và commit Mốc dự án 5 đã gắn thẻ <code>milestone-5</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>.jtl</code> SLO Gate (Cổng kiểm SLO cho tệp .jtl)</span><span class="v">Script phân tích độc lập đọc tệp kết quả CSV 17 cột của JMeter và trả mã thoát khác 0 khi p95 hoặc tỉ lệ lỗi vượt SLO, vá bẫy thoát 0 của <code>jmeter -n</code>.</span></div>
  <div class="kv"><span class="k">APDEX threshold trap (Bẫy ngưỡng APDEX)</span><span class="v">Mốc hài lòng mặc định <code>500 ms / 1500 ms</code> của JMeter khiến API đang chậm vẫn trông xanh đẹp nếu không siết về đúng SLO.</span></div>
  <div class="kv"><span class="k">Async NIO vs. 1-thread-per-VU (NIO bất đồng bộ vs 1-luồng/VU)</span><span class="v">Cơ chế I/O không chặn theo vòng lặp sự kiện (như Netty của Gatling) xử lý hàng trăm người dùng ảo bằng nhóm ít luồng thay vì tạo một luồng hệ điều hành riêng cho từng người.</span></div>
  <div class="kv"><span class="k">CSV <code>.circular()</code> feeder (Bộ cấp dữ liệu CSV quay vòng)</span><span class="v">Chiến lược cấp tài khoản test lặp vòng liên tục trong Gatling thay vì dừng bài đo giữa chừng khi hết dòng như <code>.queue()</code> mặc định.</span></div>
  <div class="kv"><span class="k">Microbenchmark vs. stateful journey (Vi đo vs hành trình có trạng thái)</span><span class="v">Công cụ dòng lệnh nhanh (<code>ab -k</code>, <code>wrk</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code>) phù hợp kiểm tra A/B một endpoint, còn hành trình nhiều bước mới lộ xác thực, tranh chấp khoá và mã nghiệp vụ <code>409</code>.</span></div>
  <div class="kv"><span class="k">Hard veto (Phiếu phủ quyết cứng — bộ lọc 4 tầng)</span><span class="v">Yêu cầu bắt buộc — như mô hình tải mở hoặc giao thức cũ SOAP/JDBC — dùng để gạch tên công cụ không phù hợp ngay trước khi chấm điểm theo sở thích đội.</span></div>
  <div class="kv"><span class="k">Workload Spec &amp; Parity Proof (Đặc tả tải &amp; Kiểm chứng tương đương)</span><span class="v">Hợp đồng JSON trung lập (mô hình, RPS, tỉ lệ tuyến, SLO) đi kèm phép chạy đối chiếu chứng minh công cụ mới khớp RPS, tỉ lệ tuyến và p50/p95 trước khi bỏ mốc cũ.</span></div>
  <div class="kv"><span class="k">Two-Tool Max &amp; ADR (Tối đa Hai Công Cụ &amp; Biên bản quyết định kiến trúc)</span><span class="v">Quy tắc mỗi đội chỉ chuẩn hoá tối đa một công cụ kịch bản chính và một công cụ vi đo CLI, ghi rõ lý do trong một trang ADR.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một báo cáo đa công cụ &ldquo;xanh hết&rdquo; có thể giấu cùng lúc năm lỗi Chương 5: listener JMeter nặng + thoát <code>0</code> im lặng, feeder <code>.queue()</code> cạn làm Gatling dừng toàn bộ lượt chạy + mốc màu <code>800/1200 ms</code>, <code>ab</code> thiếu <code>-k</code> đo 404 siêu tốc, mô hình đóng che cơn khựng, và bản chuyển mù quáng <code>33/33/33</code>.</li>
  <li>Luôn chạy JMeter bằng dòng lệnh <code>-n</code> ghi CSV <code>.jtl</code> gọn (<code>13,1 KB</code> thay vì hàng MB body trong RAM), siết APDEX về đúng SLO và chạy cổng kiểm độc lập đọc tệp từ đĩa (<code>check-jtl-slo.mjs</code>) trả mã thoát <code>1</code> thật khi trượt ngưỡng.</li>
  <li>Thí nghiệm Java <code>HttpClient</code> trên OpenJDK 21.0.9 minh hoạ cùng nguyên lý lợi thế luồng của động cơ không chặn (<code>20</code> vs <code>131</code> luồng JVM đỉnh cho 120 VU); dùng Gatling luôn đi kèm <code>.circular()</code>, <code>injectOpen</code> cho tải công khai, siết mốc màu biểu đồ và assertion tự fail CI.</li>
  <li>Khi dùng <code>ab</code> luôn thêm <code>-k</code> và kiểm <code>Non-2xx == 0</code>, so A/B cục bộ trên cùng payload byte qua nhiều vòng xen kẽ (tăng <code>2,36&times;</code> nhờ pre-serialize), và dùng hành trình nhiều bước tách <code>409</code> nghiệp vụ khỏi <code>5xx</code> thay vì vi đo đơn tuyến để quyết định phát hành.</li>
  <li>Chọn công cụ bằng bộ lọc 4 tầng (phiếu phủ quyết cứng đi trước, luật Tối đa Hai Công Cụ ghi trong ADR), và không bao giờ chuyển kịch bản mù quáng: khớp riêng <code>p95</code> vẫn có thể hụt <code>50,9%</code> RPS và gãy <code>p50</code>/tỉ lệ tuyến nếu thiếu Kiểm chứng tương đương theo đặc tả.</li>
  <li>Tuyệt đối không mở hớ Locust Web UI (<code>:8089</code>) hay cổng <code>jmeter-server</code> RMI ra Internet, không commit token/khoá production vào <code>.jmx</code>/<code>.har</code>/<code>targets.txt</code>, và chốt Mốc dự án 5 bằng thẻ Git <code>milestone-5</code>.</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache JMeter</span><span class="lc-sub">Hướng dẫn chuẩn về chạy dòng lệnh không giao diện (-n), ghi tệp CSV .jtl gọn, chỉnh APDEX báo cáo HTML và thực hành tốt nhất.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">Tham chiếu DSL Java/Kotlin/Scala, bộ cấp dữ liệu quay vòng circular, hồ sơ tiêm tải mở/đóng, mốc màu biểu đồ và assertion làm fail CI.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu ApacheBench (ab) — Apache HTTP Server</span><span class="lc-sub">Giải thích chính xác cờ Keep-Alive (-k), đồng thời (-c) và mục Non-2xx responses dùng trong các phép vi đo thật ở Chặng 3.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu công cụ kịch bản chính cho đội Node.js/TS với mã thoát 99 khi trượt ngưỡng và đẩy chỉ số Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khái niệm Mô hình tải Mở vs Đóng</span><span class="lc-sub">Giải thích vì sao mô hình tải là phiếu phủ quyết cứng trong bảng chọn công cụ 4 tầng và cách vòng lặp đóng che cơn khựng máy chủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo dựa trên SLO</span><span class="lc-sub">Cách neo đặc tả Workload Spec, mốc màu APDEX/Gatling và cổng CI thoát khác 0 trực tiếp vào SLO người dùng cảm nhận.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "perf-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5: Apache JMeter (Test Plan, Thread Group Đóng/Mở, cờ CLI -n/-J/-G/-R, listener nặng, tệp .jtl 17 cột, bẫy APDEX và mã thoát 0), Gatling trên JVM (Netty không chặn, DSL Java/Kotlin/Scala, CSV Feeder .circular(), injectOpen/injectClosed, dải màu 800/1200 ms và assertion tự fail CI), công cụ nhanh và Locust (ab -k, bẫy 404/pipelining, vegeta tốc độ cố định Mở, Locust Python vẫn mô hình Đóng và ranh giới vi đo vs hành trình nhiều bước), bảng quyết định 4 tầng có phiếu phủ quyết cứng, chuyển kịch bản theo đặc tả có Parity Proof, cùng nghiệm thu Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Chapter 5 Quiz</span>
<h2>Verify you can read, audit, choose, and migrate across JMeter, Gatling, quick CLI tools, and Locust before Chapter 6</h2>
<p class="lead">Eight scenario questions in 20 minutes (each focusing on 2 core checks and 1–2 key numbers) covering every lesson of Chapter 5 — from Apache JMeter Test Plans, Thread Group ramp-up/Closed vs. Open models, <code>-n</code>/<code>-J</code>/<code>-G</code>/<code>-R</code> flags, 17-column <code>.jtl</code> files, APDEX traps, and CI <code>exit 0</code> gates to Gatling's non-blocking JVM/Netty model, Java/Kotlin/Scala DSLs, <code>.queue()</code> vs. <code>.circular()</code> feeders, <code>injectOpen</code>/<code>injectClosed</code>, <code>800/1200 ms</code> indicator traps, and native CI assertions; quick CLI tools (<code>ab -k</code>, <code>wrk</code>/<code>wrk2</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code>) + Python Locust (still closed!) and the micro-benchmark vs. stateful journey boundary; the 4-layer tool decision matrix with Hard Vetoes (mandatory requirements that immediately rule out incompatible tools) and Spec-Driven Parity Proof migration; and Milestone 5 sign-off. Note: all numbers cited in the review map, trap boxes, and quiz questions come directly from Lessons 5.1–5.5 on the authoring machine (using real OpenJDK 21.0.9, real ApacheBench <code>ab 2.3</code>, real Python 3.15.2, real Node.js <code>v22.23.3</code>, and a real standalone <code>check-jtl-slo.mjs</code> gate, while JMeter/Gatling/vegeta/k6 CLI behaviors are simulated in Node where noted) — use them to verify mechanics while remembering real staging runs produce different absolute numbers.</p>

<div class="callout ok">
<p><strong>Target: 7/8 or higher.</strong> The two cross-tool engineering instincts that separate senior performance engineers from single-tool hobbyists: (1) <em>never trust a green report before auditing the tool's defaults and workload model</em> — raw <code>jmeter -n</code> exits <code>0</code> on 100% errors and its <code>500/1500 ms</code> APDEX hides failures, Gatling's <code>.queue()</code> stops simulations dry and its <code>800/1200 ms</code> chart paints broken APIs green, <code>ab</code> without <code>-k</code> hammers TCP sockets and counts blazing-fast 404s unless you check <code>Non-2xx</code>, and closed loops (including Locust's <code>LoadTestShape</code> and <code>constant_throughput()</code>) dilute stalls; and (2) <em>choose and migrate tools by Hard Vetoes (mandatory requirements that rule out incompatible tools) and neutral specs, not hype</em> — enforce Hard Vetoes first, cap each team at Two-Tool Max in a 1-page ADR, and freeze a tool-agnostic <code>workload.spec.json</code> proved by a Parity Proof checking RPS, route mix, <code>p50</code>, and <code>p95</code> before cutting over.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can read an Apache JMeter <code>.jmx</code> Test Plan, explain why short loops with long ramp-up confound concurrency, configure <code>Constant Throughput Timer</code> (samples/min, <code>all active threads</code>) vs. <code>Open Model Thread Group</code>, run non-GUI <code>-n -l -e -o</code> with <code>-J</code> vs. <code>-G</code> and <code>-R</code> (knowing each worker runs the full plan), interpret 17-column <code>.jtl</code> <code>Latency</code> (TTFB) vs. <code>elapsed</code>, tune APDEX, and wrap <code>jmeter -n</code> with a non-zero CI gate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>).</li>
<li>I can explain Gatling's non-blocking JVM/Netty thread advantage over 1-thread-per-VU blocking, write/read Java/Kotlin/Scala DSL simulations (<code>#{var}</code> EL, <code>csv(...).circular()</code> vs. default <code>.queue()</code>, per-VU connections vs. <code>.shareConnections()</code>), distinguish <code>injectOpen</code> from <code>injectClosed</code> (and why <code>.throttle()</code> does not turn closed into open), tune <code>gatling.conf</code> <code>lowerBound</code>/<code>higherBound</code>, and rely on native <code>assertions()</code> in Maven/Gradle CI instead of parsing internal <code>simulation.log</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>).</li>
<li>I can run honest single-endpoint micro-benchmarks with <code>ab -k</code> (checking <code>Non-2xx=0</code> and identical payloads), <code>wrk --latency</code> (vs. <code>wrk2 -R</code> fixed-connection CO correction), <code>autocannon</code> (avoiding <code>-p 10</code> pipelining; reading <code>p97.5</code>/<code>p99</code>), <code>hey</code> (<code>-q</code> per worker), and <code>vegeta</code> (<code>-rate</code> total open Unix pipe), write Python Locust journeys (<code>FastHttpUser</code>, <code>--master</code>/<code>--worker</code>, <code>--headless --csv</code>, separating expected <code>409</code> business rejections from <code>5xx</code>, knowing Locust stays closed), and draw the line between micro-benchmarks and stateful journeys (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>).</li>
<li>I can pick tools using the 4-layer decision matrix (Hard Vetoes → Team Language → CI &amp; Telemetry → Scale/Licensing, noting Gatling gRPC Community 5-user/5-min cap), enforce the Two-Tool Max rule in a 1-page ADR, wrap exit-0 tools in CI, and migrate via a neutral <code>workload.spec.json</code> + Parity Proof across RPS, traffic mix, <code>p50</code>, and <code>p95</code> without trusting blind HAR/JMX auto-converters (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a>).</li>
<li>I can audit a multi-tool "all green" LabFlow report end to end, prove every fix with real cross-runtime checks (OpenJDK 21, <code>ab 2.3</code>, Python 3.15, standalone <code>check-jtl-slo.mjs</code>, weighted 70/20/10 route-mix parity), and write an honest Milestone 5 sign-off stating local-harness caveats clearly (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>).</li>
</ul>

<h3>Symbol &amp; Chapter 5 multi-tool quick reference</h3>
<table>
<thead><tr><th>Tool / Flag / Concept</th><th>Meaning &amp; trap to watch in Chapter 5</th></tr></thead>
<tbody>
<tr><td>JMeter <code>-n -t -l -e -o</code> &amp; <code>-J</code> vs. <code>-G</code> vs. <code>-R</code></td><td>Run load tests non-GUI only (<code>-n</code>) streaming lean CSV to a fresh <code>.jtl</code> (never append to an old file); <code>-J</code> sets controller-local properties, <code>-G</code> pushes to remote <code>-R</code> workers, and each <code>-R</code> worker runs the FULL Thread Group count.</td></tr>
<tr><td><code>.jtl</code> <code>Latency</code> vs. <code>elapsed</code> &amp; APDEX <code>500/1500 ms</code></td><td><code>Latency</code> = TTFB (first byte); <code>elapsed</code> = total to last byte (a big gap means body generation/streaming/transfer — check server-side too). Default APDEX <code>500/1500 ms</code> hides slow APIs; raw <code>jmeter -n</code> exits <code>0</code> on failures so CI needs a <code>.jtl</code> parser.</td></tr>
<tr><td><code>Constant Throughput Timer</code> vs. <code>Open Model Thread Group</code></td><td>Timer uses <strong>samples/minute</strong>, defaults to <code>this thread only</code> (switch to <code>all active threads</code> or divide by threads), and only throttles existing threads — it never spawns new threads like <code>Open Model Thread Group</code>.</td></tr>
<tr><td>Gatling <code>#{var}</code>, <code>.queue()</code> vs. <code>.circular()</code>, <code>.shareConnections()</code></td><td>Use Gatling EL <code>#{var}</code> (not legacy <code>&#36;{var}</code>). Default <code>.queue()</code> stops the entire simulation when CSV rows run out — use <code>.circular()</code>/<code>.random()</code>. VUs own separate TCP pools by default; <code>.shareConnections()</code> fits service-to-service tests.</td></tr>
<tr><td>Gatling <code>injectOpen</code> vs. <code>injectClosed</code> &amp; <code>.throttle()</code></td><td><code>injectOpen</code> (<code>constantUsersPerSec</code>, <code>rampUsersPerSec</code>) exposes real queues; remember <code>users/sec × reqs/journey = HTTP RPS</code>. <code>.throttle()</code> only caps throughput — it NEVER turns <code>injectClosed</code> into an open model.</td></tr>
<tr><td>Gatling <code>800/1200 ms</code>, <code>simulation.log</code> &amp; <code>assertions()</code></td><td>Default <code>gatling.conf</code> paints <code>&lt;800 ms</code> green (tune <code>lowerBound</code>/<code>higherBound</code> to SLO). <code>simulation.log</code> is internal (re-render via <code>-ro</code>, never parse in CI). Native <code>assertions()</code> make Gatling exit non-zero (process exit <code>2</code>, failing <code>mvn gatling:test</code> / <code>./gradlew gatlingRun</code> — unlike <code>k6</code>'s exit <code>99</code>).</td></tr>
<tr><td><code>ab -k</code>, <code>Non-2xx</code>, <code>autocannon -p</code>, <code>wrk --latency</code>, <code>wrk2 -R</code></td><td>Always enable <code>-k</code> in <code>ab</code> (use <code>127.0.0.1</code>, check <code>Non-2xx=0</code>). Avoid <code>autocannon -p 10</code> (obsolete HTTP/1.1 pipelining; reports <code>p97.5</code>/<code>p99</code>, not <code>p95</code>). Pass <code>--latency</code> in <code>wrk</code>; <code>wrk2 -R</code> keeps fixed connections with CO correction.</td></tr>
<tr><td><code>vegeta -rate</code> vs. <code>hey -q</code></td><td><code>vegeta -rate=140/s</code> is <strong>total aggregate open RPS</strong> via Unix pipes (<code>attack | report | plot</code>); <code>hey -q</code> is <strong>per worker</strong> (<code>-c 20 -q 140</code> = <code>2,800 req/s</code>!).</td></tr>
<tr><td>Locust <code>FastHttpUser</code>, <code>--master</code>/<code>--worker</code> &amp; Closed Model</td><td>Use <code>FastHttpUser</code> + multi-worker mode to bypass Python's GIL, <code>--headless --csv</code> in CI, never expose <code>:8089</code> publicly, and separate expected <code>409</code> business rejections from <code>5xx</code>. Both <code>LoadTestShape</code> and <code>constant_throughput()</code> remain a <strong>closed model</strong>.</td></tr>
<tr><td>Hard Vetoes, Two-Tool Max, <code>workload.spec.json</code> &amp; Parity Proof</td><td>Filter by Hard Vetoes (mandatory requirements: Open Model rules out closed-only tools while k6 &amp; Gatling support Open &amp; Closed; k6/Gatling/Locust lack built-in JDBC/SOAP samplers in standard distributions, though community plugins may exist outside the matrix; Gatling gRPC Community 5-user/5-min cap) before team language; cap at 2 tools in an ADR; migrate via a neutral spec and prove parity on <strong>RPS + route mix + p50 + p95</strong>.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Our JMeter step in GitHub Actions passed green (exit 0) and APDEX was 0.93, yet staging had 6.7% HTTP 500s — how did that slip through?"</em> — Explain two classic JMeter defaults: <code>jmeter -n</code> exits <code>0</code> even when Response Assertions fail (it only logs <code>success=false</code> in <code>.jtl</code>), and default APDEX thresholds (<code>500/1500 ms</code>) disguise slow <code>125 ms</code> APIs as satisfied. Fix by tuning APDEX in <code>user.properties</code> and adding a mandatory post-run <code>.jtl</code> parser step that exits non-zero on any SLO breach.</li>
<li><em>"Why would a Spring Boot team pick Gatling over JMeter, and what two Gatling defaults still bite teams on day one?"</em> — Gatling runs non-blocking Netty on the JVM (far fewer threads than 1-thread-per-VU blocking), lives cleanly as versioned Java/Kotlin code inside Maven/Gradle with native non-zero CI <code>assertions()</code>, and separates <code>injectOpen</code> from <code>injectClosed</code>. The two day-one traps: forgetting <code>.circular()</code> on CSV feeders (default <code>.queue()</code> halts the run once rows end) and leaving <code>gatling.conf</code> indicators at <code>800/1200 ms</code>.</li>
<li><em>"My 10-second <code>ab</code> / <code>wrk</code> test hit 4,600 RPS with 7 ms p95 — why did our app still choke under 200 RPS in staging?"</em> — Single-endpoint micro-benchmarks prove handler speed on one hot read route, not stateful multi-step contention (login tokens, mixed writes contending for pools/CPU/locks, business <code>409</code> conflicts) — and closed-loop quick tools hide stalls behind coordinated omission. Use quick CLIs for 10-second local before/after refactor checks, then verify full open-model journeys in k6/Gatling (or stateful journeys in Locust when Python teams need them).</li>
<li><em>"Management wants to migrate 40 legacy JMeter scripts to k6 without losing historical baselines — how do you run that migration?"</em> — Never run a blind HAR/JMX converter and trust matching <code>p95</code> alone. Freeze a tool-agnostic <code>workload.spec.json</code> (model, RPS, route mix, payloads, SLOs), translate concepts intentionally (watching <code>iterations/s</code> vs. <code>req/s</code> and per-VU connections), run a Parity Proof against the same staging target checking RPS, route mix, <code>p50</code>, and <code>p95</code>, and migrate incrementally (strangler-fig) while enforcing Two-Tool Max in an ADR.</li>
</ul>
<p><strong>In real companies:</strong> Mature engineering orgs never let every squad adopt a random load tool or copy-paste green dashboards blindly — they standardize at most two tools per team in a reviewed ADR (one primary scenario engine matched to language + Hard Vetoes, plus one quick CLI for local before/after checks), strip tokens/PII from every <code>.jmx</code>/<code>.har</code>/<code>targets.txt</code>/CSV artifact, enforce real non-zero SLO exit codes in CI, and require Parity Proof before retiring any legacy test suite.</p>
</div>

<h3>Chapter 5 arc at a glance</h3>
<p>Think of expanding your pho-shop testing toolkit beyond one kitchen timer into a full restaurant chain quality lab: first you learn to operate the enterprise industrial inspection bench used by banking and QA squads since 1998 — running headless CLI instead of dragging the drafting table into the lunch rush and inspecting raw 17-column receipts (<strong>5.1 Apache JMeter</strong>); next you inspect the sleek JVM non-blocking floor coordinator that handles hundreds of tables with a tiny crew and natively blows the whistle on CI failures for Spring Boot shops (<strong>5.2 Gatling</strong>); then you stock your pocket stopwatch for 10-second broth-ladling A/B checks, your fixed-pace conveyor belt for honest open-rate single-route checks, and your Python mystery-diner script for stateful journeys — knowing strictly where each stops (<strong>5.3 Quick CLI tools &amp; Locust</strong>); next you build a 4-layer hiring scorecard with Hard Vetoes and a stove-independent recipe card so switching kitchens never ruins your baseline (<strong>5.4 Tool decision &amp; spec-driven migration</strong>); and finally you audit five cross-tool traps on LabFlow and sign off Milestone 5 honestly (<strong>5.5 Lab 5</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 5.1</span><span class="lz-t">Apache JMeter</span><span class="lz-d">1998 multi-protocol standard: .jmx Test Plan, Thread Group ramp-up &amp; Closed vs. Open, -n/-J/-G/-R CLI, heavy listener distortion, 17-column .jtl, APDEX &amp; CI exit-0 wrap.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 5.2</span><span class="lz-t">Gatling on JVM</span><span class="lz-d">Non-blocking Netty threads (24 vs. 191 on JDK 21), Java/Kotlin/Scala DSL, #{var}, .circular() vs. .queue(), injectOpen vs. injectClosed, 800/1200 trap &amp; native CI assertions().</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 5.3</span><span class="lz-t">Quick CLIs &amp; Locust</span><span class="lz-d">ab -k / Non-2xx, wrk --latency / wrk2 -R, autocannon -p trap, hey -q vs. vegeta -rate open pipe, Python Locust (still closed!) &amp; micro-benchmark vs. stateful journey boundary.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 5.4</span><span class="lz-t">Decision &amp; migration</span><span class="lz-d">4-layer decision matrix with Hard Vetoes, Two-Tool Max ADR, CI exit/telemetry adapters, and neutral workload.spec.json + Parity Proof (RPS + mix + p50 + p95).</span></div>
<div class="lz-step"><span class="lz-k">5. Lesson 5.5</span><span class="lz-t">Lab 5 &amp; Milestone 5</span><span class="lz-d">End-to-end audit of 5 hidden multi-tool defects on LabFlow PERF-505 across OpenJDK 21, ab 2.3, Python 3.15, check-jtl-slo.mjs, weighted 70/20/10 parity &amp; honest caveats.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; security risks — why Chapter 5 discipline matters:</strong> On <strong>cuongthai.com</strong>, real operational lessons reinforce every Chapter 5 guardrail: on <strong>02/07/2026</strong> an incomplete deploy missed <code>/api/v1/gifs</code> and returned <code>404</code> (a deploy/smoke-test incident — not a load-test failure — reminding Lesson 5.3 engineers always to verify <code>Non-2xx = 0</code> so fast 404s never masquerade as speedups); on <strong>18/08/2026</strong> a wrong Alpine/musl Dockerfile passed build green yet caused <code>502</code> outages for ~7 minutes (echoing Lesson 5.1/5.4's rule that a green CI exit <code>0</code> means nothing without real assertions); on <strong>10/10/2026</strong> local tests with real keys left <code>98</code> junk files on production Cloudflare R2 and sent real emails; and parallel builds on the 6 GB VPS hit OOM <code>exit 137</code> while Cloudflare cuts requests past <code>~100–125 s</code> with <code>524</code> (reminding you never to co-locate JMeter/Gatling generators on the target VPS). Publicly, <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster Eras Tour (15/11/2022)</strong> suffered severe launch-day overload (qualitative), and <strong>Cloudflare (18/11/2025)</strong> saw an auto-generated Bot Management file exceed a 200-feature cap in FL2 — reinforcing Lesson 5.4's rule to treat auto-generated scripts/configs with the same scrutiny as hand-written code. <strong>Attacker/security traps:</strong> never hardcode Bearer tokens, passwords, or PII in <code>.jmx</code>, <code>.jtl</code>, <code>.har</code>, <code>users.csv</code>, <code>targets.txt</code>, or <code>~/.zsh_history</code>; never upload <code>.jmx</code>/<code>.har</code> files to random online converters; and never expose <code>jmeter-server</code> RMI (especially with <code>server.rmi.ssl.disable=true</code>) or Locust Web UI <code>:8089</code> to the public internet where attackers can hijack them as DoS cannons.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">JMeter Thread Group ramp-up confound &amp; distributed CLI flags (-n, -R, -G vs. -J)</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a> (Sections 1–3 &amp; Demo 1: short <code>loops=6</code> with <code>Ramp-up=1.6s</code> peaking at only <code>9/40</code> active threads — confounded concurrency, not a faster server; each <code>-R</code> worker runs the full <code>40</code> threads so 3 workers = <code>3 × 40 = 120</code> threads total, not 40 split by 3; and <code>-G</code> sends properties to workers while <code>-J</code> stays controller-local).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">JMeter 17-column .jtl TTFB vs. elapsed, APDEX 500/1500 &amp; CI exit 0 trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a> (Sections 4–6 &amp; Demo 3: <code>Latency</code> = TTFB <code>6.1 ms</code> vs. <code>elapsed</code> <code>49.8 ms</code> — check the <code>~43.7 ms</code> post-first-byte gap server-side; default APDEX <code>500/1500 ms</code> masking <code>6.7%</code> errors / <code>125 ms</code> p95 as <code>0.933</code>; and raw <code>jmeter -n</code> exiting <code>0</code> even when Response Assertions fail, requiring a post-run <code>.jtl</code> parser).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Gatling non-blocking JVM/Netty threads, CSV Feeder .queue() vs. .circular() &amp; #{var} EL</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a> (Sections 1–2 &amp; real OpenJDK 21 Demo 1: <code>24</code> vs. <code>191</code> peak JVM threads [<code>8x</code> fewer] — thread-footprint conclusion only, Sessions/connections still use RAM; default <code>csv(...).queue()</code> aborting after row 6 vs. <code>.circular()</code>/<code>.random()</code>; and Gatling EL <code>#{authToken}</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Gatling injectOpen vs. injectClosed, .throttle() trap, 800/1200 indicators &amp; native CI assertions</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a> (Sections 3–5 &amp; Demos 2–3: <code>injectClosed</code> <code>119 ms</code> vs. <code>injectOpen</code> <code>250 ms</code> [<code>2.1x</code>], why <code>.throttle()</code> only caps RPS and never turns closed into open, tuning <code>gatling.conf</code> <code>lowerBound</code>/<code>higherBound</code> from <code>800/1200 ms</code>, and native <code>assertions()</code> making Maven/Gradle exit non-zero instead of parsing internal <code>simulation.log</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Quick CLIs (ab -k, wrk, autocannon, hey) &amp; vegeta open constant-rate Unix pipes</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a> (Sections 1–3 &amp; Demos 1–2: real <code>ab 2.3</code> <code>-k</code> cutting new TCP connections from <code>85,000 → 20</code>, verifying <code>Non-2xx=0</code> against fast <code>45,343 RPS</code> 404 typos, avoiding <code>autocannon -p 10</code>, passing <code>wrk --latency</code>, and distinguishing <code>vegeta -rate</code> total open RPS [<code>205.6 ms</code> vs. closed <code>13.7 ms</code>] from per-worker <code>hey -q</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">Locust Python architecture (still closed!) &amp; micro-benchmark vs. stateful multi-step journeys</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a> (Sections 4–6 &amp; Demo 3: single-route <code>ab</code> <code>p95=7 ms</code> vs. Python 3.15 stateful journey <code>p95=96.7 ms</code> [<code>~14x</code>] + separating <code>49.7%</code> expected <code>409 Conflict</code> business rejections from <code>5xx</code>, in-app write mutex vs. real PostgreSQL MVCC, <code>FastHttpUser</code> + <code>--master</code>/<code>--worker</code>, never exposing <code>:8089</code>, and Locust staying closed even with <code>LoadTestShape</code>/<code>constant_throughput()</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">4-layer tool decision matrix (Hard Vetoes), CI exit codes &amp; Spec-Driven Migration Parity Proof</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Lesson 5.4</a> (Demos 1–3: Hard Vetoes before language — Open Model rules out closed-only tools while k6 &amp; Gatling support Open &amp; Closed, and k6/Gatling/Locust lack built-in JDBC/SOAP samplers in standard distributions; Two-Tool Max ADR; CI exits: <code>k6</code> exits <code>99</code> on thresholds, Gatling <code>assertions()</code> make <code>mvn gatling:test</code>/<code>gradlew gatlingRun</code> exit non-zero [exit <code>2</code>], raw <code>jmeter -n</code>/<code>ab</code> exit <code>0</code> → wrap with parser exiting <code>1</code>; and Parity Proof on RPS + route mix + <code>p50</code> + <code>p95</code> because Blind Port B's <code>3.5%</code> p95 diff hid <code>70.5%</code> RPS &amp; <code>36.7pp</code> mix drift).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 5 synthesis: LabFlow PERF-505 deliverables &amp; honest local-harness caveats</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a> (committing <code>workload.spec.json</code>, standalone <code>check-jtl-slo.mjs</code> exiting <code>1 → 0</code>, cross-engine weighted 70/20/10 Parity Proof, and Two-Tool Max ADR while stating caveats clearly: local Node/Java harnesses simulate mechanics rather than real binaries, the no-stall control run [<code>196.2 → 7.3 ms</code>] is not a backend fix, OpenJDK 21 [<code>131 → 20</code> threads] proves threads only, and the in-app write mutex is not PostgreSQL MVCC).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — False-green dashboards across every tool family.</strong> Each Chapter 5 tool has its own default trap that paints broken APIs green: raw <code>jmeter -n</code> exits <code>0</code> even on 100% HTTP 500s and scores <code>0.933</code> under default <code>500/1500 ms</code> APDEX; Gatling's default <code>800/1200 ms</code> chart paints <code>98.6%</code>–<code>100.0%</code> green while <code>.queue()</code> silently kills runs when CSV rows end; <code>ab</code> reports blazing <code>45,343.3 RPS</code> on <code>100% 404</code> typos unless you inspect <code>Non-2xx</code>; and closed loops (classic JMeter Thread Groups, <code>injectClosed</code>, <code>wrk</code>/<code>autocannon</code>/<code>ab</code>, and Locust's <code>LoadTestShape</code> / <code>constant_throughput()</code>) dilute stalls by self-throttling. Audit defaults, error codes, and workload models before trusting any green badge.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Migration drift &amp; credential leaks when switching tools.</strong> Matching <code>p95</code> alone does NOT prove a valid tool migration: in Lesson 5.4 Demo 3, Blind Port B's <code>p95</code> (<code>41.5 ms</code>) sat within <code>3.5%</code> of baseline (<code>40.1 ms</code>), yet it silently drifted <code>70.5%</code> in RPS and <code>36.7pp</code> in route mix (pushing <code>p50</code> from <code>8.3</code> to <code>12.5 ms</code> because the fastest <code>6 ms</code> route fell from <code>70%</code> to <code>33%</code> of samples). Always freeze a neutral <code>workload.spec.json</code>, verify Parity Proof on RPS + mix + <code>p50</code> + <code>p95</code>, check <code>iterations/s</code> vs. <code>req/s</code>, and NEVER paste HAR/JMX files with Bearer tokens into online converters or leave secrets in <code>targets.txt</code>, <code>users.csv</code>, or <code>~/.zsh_history</code>.</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you can walk into any Node.js, Spring Boot, Python, or enterprise QA team, read their load-testing suite, audit its traps, pick the right tool by Hard Vetoes, and migrate cleanly — now move from <em>generating load</em> to <em>finding the exact slow line of code under load</em> in Chapter 6: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">6.1 — If you took Observability: event loop lag, heap and GC in one page</a>. If you score 6/8 or lower, study the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 5:</strong></p>
<ul>
<li><strong>JVM threads, NIO, GC &amp; Spring Boot CI:</strong> <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Java Core 5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Java Core 1.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">Spring Boot 17.3</a>.</li>
<li><strong>Single-machine API benchmarks, Keep-Alive, CI exit codes &amp; SLOs:</strong> <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>.</li>
<li><strong>Dev–QA collaboration, ADRs &amp; credential hygiene:</strong> <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a>, and <a href="/courses/web-security">Web Security</a>.</li>
<li><strong>Upcoming tracks you will dive deeper into later:</strong> Python backend &amp; FastAPI services (<a href="/courses/python">/courses/python</a>, <a href="/courses/fastapi">/courses/fastapi</a>) and DDoS / traffic-flood defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>).</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache JMeter Official Documentation</span><span class="lc-sub">Reference for Test Plans, Thread Groups, non-GUI -n CLI mode, .jtl CSV fields, APDEX, and HTML Dashboard best practices.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Gatling Official Documentation</span><span class="lc-sub">Authoritative guide for Java/Kotlin/Scala/JS-TS DSLs, CSV feeders, injectOpen/injectClosed profiles, gatling.conf indicators, and assertions.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Manual</span><span class="lc-sub">Official reference for -k (Keep-Alive), -n, -c, -t, and Non-2xx response reporting in single-endpoint CLI benchmarks.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Clear comparison explaining why closed loops self-throttle during server stalls across JMeter, Gatling, Locust, and quick CLIs.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI '06 — Open Versus Closed: A Cautionary Tale</span><span class="lc-sub">Foundational paper proving why picking the wrong workload model invalidates capacity and tail-latency conclusions.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Practical guide for tying CI quality gates, APDEX bounds, and Gatling/k6 thresholds directly to user-facing SLO budgets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra Chương 5</span>
<h2>Kiểm tra năng lực đọc, kiểm toán, chọn và chuyển đổi giữa JMeter, Gatling, công cụ nhanh và Locust trước khi sang Chương 6</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút (mỗi câu tập trung 2 ý kiểm tra cốt lõi và 1–2 con số then chốt) phủ trọn mọi bài của Chương 5 — từ Apache JMeter Test Plan (kế hoạch kiểm thử), ramp-up (tăng tải từ từ) của Thread Group &amp; mô hình Đóng/Mở, cờ CLI <code>-n</code>/<code>-J</code>/<code>-G</code>/<code>-R</code>, tệp <code>.jtl</code> 17 cột, bẫy APDEX và cổng CI <code>exit 0</code> cho tới mô hình không chặn JVM/Netty của Gatling, bộ DSL Java/Kotlin/Scala, bộ nạp dữ liệu CSV Feeder <code>.queue()</code> vs <code>.circular()</code>, <code>injectOpen</code>/<code>injectClosed</code>, bẫy dải màu <code>800/1200 ms</code> và assertion (khẳng định ngưỡng) tự chặn CI; họ công cụ nhanh dòng lệnh (<code>ab -k</code>, <code>wrk</code>/<code>wrk2</code>, <code>autocannon</code>, <code>hey</code>, <code>vegeta</code>) + Locust Python (vẫn là mô hình Đóng!) và ranh giới vi đo vs hành trình nhiều bước; bảng quyết định chọn công cụ 4 tầng có Phiếu phủ quyết cứng (Hard Veto — yêu cầu bắt buộc giúp loại ngay công cụ không đáp ứng) kèm chuyển kịch bản theo đặc tả có Parity Proof (kiểm chứng tương đương); và nghiệm thu Mốc dự án 5. Lưu ý: mọi con số trích trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy trực tiếp từ Bài 5.1–5.5 trên máy soạn (dùng thật OpenJDK 21.0.9, ApacheBench <code>ab 2.3</code>, Python 3.15.2, Node.js <code>v22.23.3</code> và cổng độc lập <code>check-jtl-slo.mjs</code>, còn hành vi CLI JMeter/Gatling/vegeta/k6 được mô phỏng bằng Node ở các chỗ đã nêu) — hãy dùng để rèn tư duy cơ chế, còn khi chạy staging thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ đa công cụ phân tách kỹ sư hiệu năng có kinh nghiệm với người chỉ quen một công cụ: (1) <em>không bao giờ tin báo cáo xanh trước khi kiểm toán cấu hình mặc định và mô hình tải</em> — <code>jmeter -n</code> thô luôn thoát <code>0</code> dù 100% lỗi và APDEX mặc định <code>500/1500 ms</code> che lấp sự cố, <code>.queue()</code> của Gatling dừng ngang bài đo khi cạn CSV còn dải màu <code>800/1200 ms</code> tô xanh API hỏng, <code>ab</code> thiếu <code>-k</code> mở tràn socket TCP và khen 404 siêu tốc nếu quên soi <code>Non-2xx</code>, còn mọi vòng đóng (kể cả <code>LoadTestShape</code> và <code>constant_throughput()</code> của Locust) đều tự hãm làm loãng cú khựng; và (2) <em>chọn và chuyển đổi công cụ bằng Phiếu phủ quyết cứng và đặc tả trung lập, không theo phong trào</em> — lọc Phiếu phủ quyết trước, giữ luật Tối đa Hai Công Cụ (Two-Tool Max) trong một ADR (biên bản quyết định kiến trúc) 1 trang, và đóng băng <code>workload.spec.json</code> có Parity Proof khớp đủ RPS, tỉ lệ tuyến, <code>p50</code> và <code>p95</code> trước khi chuyển hẳn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được tệp <code>.jmx</code> của Apache JMeter, giải thích được vì sao vòng lặp ngắn kèm ramp-up dài gây nhiễu đồng thời, cấu hình đúng <code>Constant Throughput Timer</code> (mẫu/phút, <code>all active threads</code>) vs <code>Open Model Thread Group</code>, chạy CLI <code>-n -l -e -o</code> phân biệt <code>-J</code> vs <code>-G</code> và <code>-R</code> (biết mỗi worker chạy đủ cả plan), đọc cột <code>Latency</code> (TTFB) vs <code>elapsed</code> trong <code>.jtl</code> 17 cột, chỉnh APDEX và bọc <code>jmeter -n</code> bằng bước CI thoát khác 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>).</li>
<li>Tôi giải thích được lợi thế số luồng của kiến trúc không chặn JVM/Netty ở Gatling so với 1 luồng OS/VU, đọc/viết được mô phỏng DSL Java/Kotlin/Scala (Gatling EL <code>#{var}</code>, <code>csv(...).circular()</code> vs mặc định <code>.queue()</code>, kết nối riêng mỗi VU vs <code>.shareConnections()</code>), phân biệt <code>injectOpen</code> với <code>injectClosed</code> (và vì sao <code>.throttle()</code> không biến Đóng thành Mở), chỉnh <code>lowerBound</code>/<code>higherBound</code> trong <code>gatling.conf</code>, và dùng <code>assertions()</code> gốc trong CI Maven/Gradle thay vì tự parse tệp nội bộ <code>simulation.log</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>).</li>
<li>Tôi chạy được phép vi đo một endpoint trung thực với <code>ab -k</code> (soi <code>Non-2xx=0</code> và cùng payload), <code>wrk --latency</code> (vs <code>wrk2 -R</code> giữ số kết nối cố định kèm hiệu chỉnh CO), <code>autocannon</code> (tránh <code>-p 10</code> pipelining; đọc <code>p97.5</code>/<code>p99</code>), <code>hey</code> (<code>-q</code> theo từng worker) và <code>vegeta</code> (<code>-rate</code> tổng nhịp mở qua ống dẫn Unix), viết được hành trình Python Locust (<code>FastHttpUser</code>, <code>--master</code>/<code>--worker</code>, <code>--headless --csv</code>, tách <code>409</code> nghiệp vụ khỏi <code>5xx</code>, biết Locust vẫn là mô hình Đóng), và vạch rõ ranh giới vi đo vs kịch bản có trạng thái (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>).</li>
<li>Tôi chọn được công cụ theo bảng quyết định 4 tầng (Phiếu phủ quyết cứng → Ngôn ngữ đội → CI &amp; Bảng số liệu → Quy mô/Giấy phép, nhớ giới hạn Gatling gRPC Community 5 user/5 phút), giữ luật Tối đa Hai Công Cụ trong ADR 1 trang, bọc công cụ thoát <code>0</code> trong CI, và chuyển kịch bản qua đặc tả trung lập <code>workload.spec.json</code> + Parity Proof kiểm đủ RPS, tỉ lệ tuyến, <code>p50</code> và <code>p95</code> mà không tin mù quáng bộ chuyển tự động HAR/JMX (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a>).</li>
<li>Tôi kiểm toán trọn vẹn được báo cáo đa công cụ "toàn xanh" giả trên LabFlow, chứng minh từng bản sửa qua đa môi trường chạy thật (OpenJDK 21, <code>ab 2.3</code>, Python 3.15, cổng <code>check-jtl-slo.mjs</code> độc lập, kiểm chứng tương đương tỉ lệ tuyến có trọng số 70/20/10) và viết báo cáo nghiệm thu Mốc dự án 5 ghi rõ giới hạn đo cục bộ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a>).</li>
</ul>

<h3>Bảng ký hiệu &amp; cú pháp Chương 5 dùng trong bài</h3>
<table>
<thead><tr><th>Công cụ / Cờ / Khái niệm</th><th>Ý nghĩa &amp; bẫy cần nhớ trong Chương 5</th></tr></thead>
<tbody>
<tr><td>JMeter <code>-n -t -l -e -o</code> &amp; <code>-J</code> vs <code>-G</code> vs <code>-R</code></td><td>Chỉ chạy tải bằng dòng lệnh non-GUI (<code>-n</code>) ghi CSV gọn vào tệp <code>.jtl</code> mới (không ghi nối đuôi tệp cũ); <code>-J</code> chỉ đặt cục bộ ở controller, <code>-G</code> gửi tới các worker <code>-R</code>, và mỗi worker <code>-R</code> chạy ĐỦ số thread của plan.</td></tr>
<tr><td><code>.jtl</code> <code>Latency</code> vs <code>elapsed</code> &amp; APDEX <code>500/1500 ms</code></td><td><code>Latency</code> = TTFB (byte đầu); <code>elapsed</code> = tổng tới byte cuối (chênh lớn là thời gian sinh/stream/truyền phần thân — phải đo phía server). APDEX mặc định <code>500/1500 ms</code> che API chậm; <code>jmeter -n</code> thô thoát <code>0</code> dù lỗi nên CI bắt buộc bọc parser <code>.jtl</code>.</td></tr>
<tr><td><code>Constant Throughput Timer</code> vs <code>Open Model Thread Group</code></td><td>Timer dùng đơn vị <strong>mẫu/phút</strong>, mặc định <code>this thread only</code> (phải đổi sang <code>all active threads</code> hoặc chia cho số thread), và chỉ hãm các thread sẵn có — không tự sinh thread mới như <code>Open Model Thread Group</code>.</td></tr>
<tr><td>Gatling <code>#{var}</code>, <code>.queue()</code> vs <code>.circular()</code>, <code>.shareConnections()</code></td><td>Dùng Gatling EL <code>#{var}</code> (không dùng cú pháp cũ <code>&#36;{var}</code>). Mặc định <code>.queue()</code> dừng toàn bộ bài đo ngay khi cạn CSV — hãy dùng <code>.circular()</code>/<code>.random()</code>. Mặc định mỗi VU có pool TCP riêng; <code>.shareConnections()</code> hợp đo service-to-service.</td></tr>
<tr><td>Gatling <code>injectOpen</code> vs <code>injectClosed</code> &amp; <code>.throttle()</code></td><td><code>injectOpen</code> (<code>constantUsersPerSec</code>, <code>rampUsersPerSec</code>) lộ hàng đợi thật; nhớ nhân <code>users/sec × số request/hành trình = HTTP RPS</code>. <code>.throttle()</code> chỉ chặn trần thông lượng — KHÔNG biến <code>injectClosed</code> thành mô hình Mở.</td></tr>
<tr><td>Gatling <code>800/1200 ms</code>, <code>simulation.log</code> &amp; <code>assertions()</code></td><td><code>gatling.conf</code> mặc định tô xanh mọi mẫu <code>&lt;800 ms</code> (phải chỉnh <code>lowerBound</code>/<code>higherBound</code> theo SLO). <code>simulation.log</code> là định dạng nội bộ (dựng lại báo cáo bằng <code>-ro</code>, không tự parse trong CI). <code>assertions()</code> gốc làm tiến trình Gatling thoát khác 0 (mã <code>2</code>, làm build <code>mvn gatling:test</code> / <code>./gradlew gatlingRun</code> đỏ — khác mã <code>99</code> của <code>k6</code>).</td></tr>
<tr><td><code>ab -k</code>, <code>Non-2xx</code>, <code>autocannon -p</code>, <code>wrk --latency</code>, <code>wrk2 -R</code></td><td>Luôn bật <code>-k</code> ở <code>ab</code> (dùng <code>127.0.0.1</code>, soi <code>Non-2xx=0</code>). Tránh <code>autocannon -p 10</code> (HTTP/1.1 pipelining đã bị bỏ; chỉ báo <code>p97.5</code>/<code>p99</code>, không báo <code>p95</code>). Thêm <code>--latency</code> ở <code>wrk</code>; <code>wrk2 -R</code> giữ số kết nối cố định kèm hiệu chỉnh CO.</td></tr>
<tr><td><code>vegeta -rate</code> vs <code>hey -q</code></td><td><code>vegeta -rate=140/s</code> là <strong>tổng nhịp mở toàn cục</strong> đi qua ống dẫn Unix (<code>attack | report | plot</code>); <code>hey -q</code> tính <strong>theo từng worker</strong> (<code>-c 20 -q 140</code> thành <code>2.800 req/s</code>!).</td></tr>
<tr><td>Locust <code>FastHttpUser</code>, <code>--master</code>/<code>--worker</code> &amp; Mô hình Đóng</td><td>Dùng <code>FastHttpUser</code> + nhiều worker để vượt GIL Python, chạy <code>--headless --csv</code> trong CI, cấm mở hớ <code>:8089</code> ra mạng công khai, và tách <code>409</code> nghiệp vụ khỏi <code>5xx</code>. Cả <code>LoadTestShape</code> lẫn <code>constant_throughput()</code> đều vẫn là <strong>mô hình Đóng</strong>.</td></tr>
<tr><td>Hard Veto, Two-Tool Max, <code>workload.spec.json</code> &amp; Parity Proof</td><td>Lọc Phiếu phủ quyết cứng (yêu cầu bắt buộc: Mô hình Mở loại công cụ chỉ chạy đóng còn k6 &amp; Gatling hỗ trợ cả Mở &amp; Đóng; k6/Gatling/Locust không có sampler JDBC/SOAP sẵn trong bản chuẩn — plugin cộng đồng có thể có nhưng không nằm trong bảng quyết định; giới hạn Gatling gRPC Community 5 user/5 phút) trước ngôn ngữ đội; giữ tối đa 2 công cụ trong ADR; chuyển qua đặc tả trung lập và kiểm Parity Proof đủ <strong>RPS + tỉ lệ tuyến + p50 + p95</strong>.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Bước JMeter trên GitHub Actions báo xanh (exit 0) và APDEX đạt 0,93 nhưng staging lại nổ 6,7% HTTP 500 — tại sao lọt được?"</em> — Chỉ rõ hai bẫy mặc định của JMeter: <code>jmeter -n</code> luôn thoát mã <code>0</code> kể cả khi Response Assertion rớt (nó chỉ ghi <code>success=false</code> vào <code>.jtl</code>), còn ngưỡng APDEX mặc định (<code>500/1500 ms</code>) chấm API chậm <code>125 ms</code> là hài lòng. Cách sửa: chỉnh APDEX trong <code>user.properties</code> và thêm bước đọc <code>.jtl</code> thoát mã khác 0 ngay khi vi phạm SLO.</li>
<li><em>"Tại sao đội Spring Boot hay chọn Gatling thay JMeter, và hai cấu hình mặc định nào của Gatling vẫn dễ bẫy người mới?"</em> — Gatling chạy Netty không chặn trên JVM (ít luồng hơn rất nhiều so với 1 luồng/VU), viết thẳng bằng mã Java/Kotlin lưu chung repo Maven/Gradle kèm <code>assertions()</code> tự làm rớt build CI, và tách rõ <code>injectOpen</code> với <code>injectClosed</code>. Hai bẫy ngày đầu: quên <code>.circular()</code> ở CSV Feeder (mặc định <code>.queue()</code> dừng ngang toàn bộ bài đo khi hết dòng) và quên chỉnh dải màu <code>800/1200 ms</code> trong <code>gatling.conf</code>.</li>
<li><em>"Chạy <code>ab</code> / <code>wrk</code> 10 giây thấy 4.600 RPS và p95 7 ms — sao lên staging mới 200 RPS API đã nghẽn?"</em> — Vi đo một tuyến chỉ chứng minh tốc độ một handler đọc đơn lẻ, không lộ tranh chấp nhiều bước có trạng thái (đăng nhập lấy token, tuyến ghi xen kẽ tranh chấp pool/CPU/khoá, xung đột nghiệp vụ <code>409</code>) — lại thêm vòng đóng che mất cú khựng vì coordinated omission. Dùng CLI nhanh cho so sánh trước/sau cục bộ trong 10 giây, còn chứng nhận tải phải dùng hành trình mô hình mở ở k6/Gatling (hoặc hành trình Locust cho đội Python khi phù hợp).</li>
<li><em>"Quản lý muốn chuyển 40 kịch bản JMeter cũ sang k6 mà không đứt lịch sử mốc đo — bạn làm thế nào?"</em> — Tuyệt đối không chạy bộ chuyển đổi tự động HAR/JMX rồi chỉ nhìn <code>p95</code> thấy gần khớp là xong. Đóng băng tệp đặc tả trung lập <code>workload.spec.json</code> (mô hình, RPS, tỉ lệ tuyến, payload, SLO), ánh xạ có chủ đích từng khái niệm (chú ý <code>iterations/s</code> vs <code>req/s</code> và kết nối mỗi VU), chạy cổng Parity Proof trên cùng staging kiểm đủ RPS, tỉ lệ tuyến, <code>p50</code> và <code>p95</code>, rồi chuyển dần theo kiểu bóp nghẹt (strangler-fig) và chốt luật Tối đa Hai Công Cụ trong ADR.</li>
</ul>
<p><strong>Ở công ty thật:</strong> Đội kỹ thuật trưởng thành không bao giờ để mỗi nhóm tự chọn một công cụ đo tải theo cảm hứng hay tin mù quáng bảng báo cáo xanh — họ chuẩn hoá tối đa hai công cụ mỗi đội trong một bản ADR có người duyệt (một công cụ kịch bản chính khớp ngôn ngữ + Phiếu phủ quyết cứng, cộng một CLI nhanh cho kiểm chứng trước/sau cục bộ), lọc sạch token/PII khỏi mọi tệp <code>.jmx</code>/<code>.har</code>/<code>targets.txt</code>/CSV, bắt buộc mã thoát CI khác 0 theo SLO, và yêu cầu đủ Parity Proof trước khi tắt bộ test cũ.</p>
</div>

<h3>Mạch Chương 5 nhìn một lượt</h3>
<p>Hãy hình dung việc nâng cấp đồ nghề kiểm thử của quán phở từ một chiếc đồng hồ bấm giờ đơn lẻ thành phòng kiểm định cho cả chuỗi nhà hàng: trước hết bạn làm chủ bàn kiểm định công nghiệp chuẩn doanh nghiệp từ 1998 của các ngân hàng và đội QA — chạy dòng lệnh không giao diện thay vì vác bàn vẽ ra chắn giữa bếp giờ trưa và biết soi từng cột trong biên lai 17 cột (<strong>5.1 Apache JMeter</strong>); tiếp theo bạn làm quen điều phối viên không chặn trên JVM chỉ cần nhóm nhỏ vẫn xoay tròn hàng trăm bàn và tự thổi còi chặn CI cho các dự án Spring Boot (<strong>5.2 Gatling</strong>); sau đó bạn bỏ túi chiếc đồng hồ bấm giờ 10 giây đo tốc độ múc nước dùng trước/sau, băng chuyền thả phiếu đều theo mô hình mở cho một tuyến đơn, và kịch bản thực khách Python cho hành trình có trạng thái — nắm chắc ranh giới từng món (<strong>5.3 Công cụ nhanh &amp; Locust</strong>); rồi bạn lập bảng chấm điểm 4 tầng có Phiếu phủ quyết cứng và phiếu công thức độc lập với bếp để đổi bếp không làm lệch vị chuẩn (<strong>5.4 Chọn công cụ &amp; chuyển đổi theo đặc tả</strong>); cuối cùng bạn kiểm toán trọn 5 bẫy đa công cụ trên LabFlow và nghiệm thu Mốc dự án 5 một cách trung thực (<strong>5.5 Lab 5</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 5.1</span><span class="lz-t">Apache JMeter</span><span class="lz-d">Chuẩn đa giao thức từ 1998: Test Plan .jmx, ramp-up &amp; Đóng/Mở của Thread Group, cờ CLI -n/-J/-G/-R, sai lệch listener nặng, tệp .jtl 17 cột, APDEX &amp; bọc CI thoát khác 0.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 5.2</span><span class="lz-t">Gatling trên JVM</span><span class="lz-d">Luồng Netty không chặn (24 vs 191 trên JDK 21), DSL Java/Kotlin/Scala, #{var}, .circular() vs .queue(), injectOpen vs injectClosed, bẫy 800/1200 &amp; assertions() tự fail CI.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 5.3</span><span class="lz-t">Công cụ nhanh &amp; Locust</span><span class="lz-d">ab -k / Non-2xx, wrk --latency / wrk2 -R, bẫy autocannon -p, hey -q vs vegeta -rate ống mở, Locust Python (vẫn Đóng!) &amp; ranh giới vi đo vs hành trình có trạng thái.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 5.4</span><span class="lz-t">Chọn &amp; chuyển đổi</span><span class="lz-d">Bảng quyết định 4 tầng có Phiếu phủ quyết cứng, ADR Tối đa Hai Công Cụ, bộ chuyển đổi CI/telemetry, và đặc tả trung lập workload.spec.json + Parity Proof (RPS + mix + p50 + p95).</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 5.5</span><span class="lz-t">Lab 5 &amp; Mốc dự án 5</span><span class="lz-d">Kiểm toán trọn 5 lỗi ẩn đa công cụ trên LabFlow PERF-505 qua OpenJDK 21, ab 2.3, Python 3.15, check-jtl-slo.mjs, kiểm chứng tương đương 70/20/10 &amp; ghi rõ giới hạn trung thực.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; rủi ro bảo mật — vì sao kỷ luật Chương 5 là bắt buộc:</strong> Trên <strong>cuongthai.com</strong>, những bài học vận hành thật soi thẳng vào từng hàng rào của Chương 5: ngày <strong>02/07/2026</strong> một bản dựng thiếu tuyến <code>/api/v1/gifs</code> trả <code>404</code> (sự cố deploy/smoke-test, không phải sự cố đo tải — nhắc người học Bài 5.3 luôn kiểm <code>Non-2xx = 0</code> để 404 siêu tốc không giả dạng tối ưu); ngày <strong>18/08/2026</strong> dựng nhầm Dockerfile Alpine/musl dù build vẫn xanh nhưng API chết <code>502</code> khoảng 7 phút (đồng điệu với luật Bài 5.1/5.4 rằng mã thoát <code>0</code> không có giá trị nếu thiếu kiểm định thật); ngày <strong>10/10/2026</strong> chạy test dính khoá thật để lại <code>98</code> tệp rác trên Cloudflare R2 production và bắn email thật; còn VPS 6 GB từng bị OOM giết (<code>exit 137</code>) khi build song song và Cloudflare cắt request quá <code>~100–125 s</code> bằng lỗi <code>524</code> (nhắc không bao giờ chạy máy phát JMeter/Gatling ngay trên VPS mục tiêu). Ở quy mô công khai, <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster Eras Tour (15/11/2022)</strong> gặp quá tải nặng ngay ngày mở (nêu định tính), còn <strong>Cloudflare (18/11/2025)</strong> có tệp Bot Management tự sinh vượt trần 200 feature trong proxy FL2 — củng cố bài học Bài 5.4 rằng mọi tệp sinh tự động phải được kiểm chặt như code tự viết. <strong>Góc kẻ xấu &amp; bảo mật:</strong> không dán cứng Bearer token, mật khẩu hay PII (dữ liệu định danh cá nhân) vào <code>.jmx</code>, <code>.jtl</code>, <code>.har</code>, <code>users.csv</code>, <code>targets.txt</code> hay <code>~/.zsh_history</code>; cấm tải tệp <code>.jmx</code>/<code>.har</code> lên trang web chuyển đổi trôi nổi; và không bao giờ mở hớ <code>jmeter-server</code> RMI (nhất là khi đặt <code>server.rmi.ssl.disable=true</code>) hay giao diện Web UI <code>:8089</code> của Locust ra Internet công khai kẻo bị chiếm làm pháo bắn DoS.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Nhiễu ramp-up của Thread Group &amp; cờ chạy phân tán (-n, -R, -G vs -J) ở JMeter</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a> (Mục 1–3 &amp; Demo 1: vòng lặp ngắn <code>loops=6</code> kèm <code>Ramp-up=1,6s</code> chỉ đạt đỉnh <code>9/40</code> thread — nhiễu đồng thời chứ không chứng minh server nhanh hơn; mỗi worker <code>-R</code> chạy đủ cả <code>40</code> thread nên 3 worker = <code>3 × 40 = 120</code> thread tổng, không phải 40 chia ba; và <code>-G</code> gửi thuộc tính tới worker còn <code>-J</code> chỉ đặt cục bộ ở controller).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Cột TTFB vs elapsed trong .jtl 17 cột, bẫy APDEX 500/1500 &amp; CI exit 0</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a> (Mục 4–6 &amp; Demo 3: <code>Latency</code> = TTFB <code>6,1 ms</code> vs <code>elapsed</code> <code>49,8 ms</code> — kiểm khoảng chênh <code>~43,7 ms</code> sau byte đầu ở phía server; APDEX mặc định <code>500/1500 ms</code> che <code>6,7%</code> lỗi / <code>125 ms</code> p95 thành <code>0,933</code>; và <code>jmeter -n</code> thô vẫn thoát <code>0</code> dù Response Assertion rớt nên phải bọc parser đọc <code>.jtl</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc luồng Netty của Gatling, CSV Feeder .queue() vs .circular() &amp; Gatling EL #{var}</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a> (Mục 1–2 &amp; Demo 1 OpenJDK 21 thật: <code>24</code> vs <code>191</code> luồng JVM đỉnh [ít hơn <code>8×</code>] — chỉ kết luận về số luồng, Session/kết nối vẫn tốn RAM; mặc định <code>csv(...).queue()</code> dừng ngang bài đo sau dòng 6 vs <code>.circular()</code>/<code>.random()</code>; và cú pháp <code>#{authToken}</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Gatling injectOpen vs injectClosed, bẫy .throttle(), dải màu 800/1200 &amp; assertions() gốc CI</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a> (Mục 3–5 &amp; Demo 2–3: <code>injectClosed</code> <code>119 ms</code> vs <code>injectOpen</code> <code>250 ms</code> [<code>2,1×</code>], vì sao <code>.throttle()</code> chỉ chặn trần RPS chứ không biến đóng thành mở, chỉnh <code>lowerBound</code>/<code>higherBound</code> trong <code>gatling.conf</code> khỏi mặc định <code>800/1200 ms</code>, và dùng <code>assertions()</code> gốc làm Maven/Gradle thoát khác 0 thay vì tự parse <code>simulation.log</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Công cụ nhanh (ab -k, wrk, autocannon, hey) &amp; ống dẫn mở tốc độ cố định vegeta</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a> (Mục 1–3 &amp; Demo 1–2: <code>ab 2.3</code> thật bật <code>-k</code> giảm số kết nối TCP mới mở từ <code>85.000 → 20</code>, soi <code>Non-2xx=0</code> tránh bẫy <code>45.343 RPS</code> 404 gõ nhầm, tránh <code>autocannon -p 10</code>, thêm <code>wrk --latency</code>, và phân biệt <code>vegeta -rate</code> tổng nhịp mở [<code>205,6 ms</code> vs đóng <code>13,7 ms</code>] với <code>hey -q</code> tính theo từng worker).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc Locust Python (vẫn Đóng!) &amp; ranh giới vi đo đơn tuyến vs hành trình nhiều bước</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a> (Mục 4–6 &amp; Demo 3: <code>ab</code> một tuyến <code>p95=7 ms</code> vs hành trình Python 3.15 có trạng thái <code>p95=96,7 ms</code> [<code>~14×</code>] + tách <code>49,7%</code> mã <code>409 Conflict</code> nghiệp vụ khỏi <code>5xx</code>, mutex ứng dụng vs PostgreSQL MVCC thật, <code>FastHttpUser</code> + <code>--master</code>/<code>--worker</code>, cấm mở hớ <code>:8089</code>, và Locust vẫn là Đóng kể cả khi dùng <code>LoadTestShape</code>/<code>constant_throughput()</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Bảng quyết định 4 tầng (Phiếu phủ quyết cứng), mã thoát CI &amp; Parity Proof khi chuyển đổi</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Bài 5.4</a> (Demo 1–3: lọc Phiếu phủ quyết cứng trước ngôn ngữ — Mô hình Mở loại công cụ chỉ đóng còn k6 &amp; Gatling hỗ trợ Mở &amp; Đóng, và k6/Gatling/Locust không có sampler JDBC/SOAP sẵn trong bản chuẩn; ADR Tối đa Hai Công Cụ; mã thoát CI: <code>k6</code> thoát <code>99</code> khi threshold rớt, Gatling <code>assertions()</code> làm <code>mvn gatling:test</code>/<code>gradlew gatlingRun</code> thoát khác 0 [mã <code>2</code>], <code>jmeter -n</code>/<code>ab</code> thô thoát <code>0</code> → bọc parser thoát <code>1</code>; và Parity Proof đủ RPS + tỉ lệ tuyến + <code>p50</code> + <code>p95</code> vì Bản B lệch p95 <code>3,5%</code> đã giấu <code>70,5%</code> RPS &amp; <code>36,7pp</code> mix).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Tổng hợp Mốc dự án 5: đầu ra PERF-505 trên LabFlow &amp; giới hạn trung thực đo cục bộ</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-5-lab">Lab 5</a> (nộp lên Git <code>workload.spec.json</code>, cổng <code>check-jtl-slo.mjs</code> độc lập thoát <code>1 → 0</code>, Parity Proof tỉ lệ tuyến có trọng số 70/20/10 giữa hai động cơ, và ADR Tối đa Hai Công Cụ kèm giới hạn rõ ràng: script Node/Java cục bộ chỉ mô phỏng cơ chế chứ không phải nhị phân thật, lượt đối chứng không tiêm lỗi [<code>196,2 → 7,3 ms</code>] không phải bản sửa backend, OpenJDK 21 [<code>131 → 20</code> luồng] chỉ kết luận luồng, và mutex ứng dụng không phải PostgreSQL MVCC).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Báo cáo "xanh giả" rải khắp mọi họ công cụ.</strong> Công cụ nào ở Chương 5 cũng có một bẫy mặc định tô xanh cho API đang hỏng: <code>jmeter -n</code> thô luôn thoát <code>0</code> kể cả khi 100% HTTP 500 và chấm <code>0,933</code> dưới APDEX mặc định <code>500/1500 ms</code>; biểu đồ mặc định <code>800/1200 ms</code> của Gatling tô xanh <code>98,6%</code>–<code>100,0%</code> còn <code>.queue()</code> dừng ngang bài đo khi hết CSV; <code>ab</code> khoe <code>45.343,3 RPS</code> trên đường dẫn <code>100% 404</code> nếu quên nhìn cột <code>Non-2xx</code>; và mọi vòng đóng (Thread Group cổ điển, <code>injectClosed</code>, <code>wrk</code>/<code>autocannon</code>/<code>ab</code>, cũng như <code>LoadTestShape</code> và <code>constant_throughput()</code> của Locust) tự hãm làm loãng cú khựng. Luôn kiểm toán mặc định, mã lỗi và mô hình tải trước khi tin một dấu tích xanh.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Trôi mốc đo &amp; rò bí mật khi chuyển đổi công cụ.</strong> Khớp mỗi <code>p95</code> KHÔNG chứng minh bản chuyển đổi đúng: ở Bài 5.4 Demo 3, Bản chuyển mù quáng B có <code>p95</code> (<code>41,5 ms</code>) chỉ lệch <code>3,5%</code> so với mốc cũ (<code>40,1 ms</code>) nhưng đã trượt <code>70,5%</code> RPS và lệch <code>36,7pp</code> tỉ lệ tuyến (đẩy <code>p50</code> từ <code>8,3</code> lên <code>12,5 ms</code> do tuyến nhanh <code>6 ms</code> tụt từ <code>70%</code> xuống <code>33%</code> mẫu). Luôn đóng băng đặc tả trung lập <code>workload.spec.json</code>, kiểm Parity Proof đủ RPS + tỉ lệ tuyến + <code>p50</code> + <code>p95</code>, đổi đúng <code>iterations/s</code> sang <code>req/s</code>, và TUYỆT ĐỐI không dán tệp HAR/JMX chứa Bearer token lên trang chuyển đổi trôi nổi hay để sót bí mật trong <code>targets.txt</code>, <code>users.csv</code> hay <code>~/.zsh_history</code>.</p>
</div>

<h3>Học tiếp ở đâu</h3>
<p>Đạt từ 7/8 trở lên nghĩa là bạn đã đủ tự tin bước vào bất kỳ đội Node.js, Spring Boot, Python hay QA doanh nghiệp nào để đọc bộ đo tải của họ, soi ra bẫy mặc định, chọn đúng công cụ bằng Phiếu phủ quyết cứng và chuyển đổi không gãy mốc đo — giờ là lúc chuyển từ <em>tạo tải</em> sang <em>truy ra đúng dòng code gây chậm dưới tải</em> ở Chương 6: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">6.1 — Nếu đã học Observability: event loop lag, heap và GC trong một trang</a>. Nếu đạt từ 6/8 trở xuống, hãy đọc kỹ giải thích từng câu sai, mở lại đúng bài tương ứng trong bản đồ ôn phía trên rồi làm lại.</p>
<p><strong>Kiến thức nền các khoá khác nối trực tiếp với Chương 5:</strong></p>
<ul>
<li><strong>Luồng JVM, NIO, GC &amp; CI Spring Boot:</strong> <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Java Core 8.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Java Core 5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Java Core 1.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot 0.2</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-17-3-github-actions-spring">Spring Boot 17.3</a>.</li>
<li><strong>Vi đo API một máy, Keep-Alive, mã thoát CI &amp; SLO:</strong> <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>.</li>
<li><strong>Phối hợp Dev–QA, viết ADR &amp; bảo mật thông tin xác thực:</strong> <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a> và <a href="/courses/web-security">Web Security</a>.</li>
<li><strong>Các hướng sẽ học kỹ ở khoá tiếp theo:</strong> Backend Python &amp; FastAPI (<a href="/courses/python">/courses/python</a>, <a href="/courses/fastapi">/courses/fastapi</a>) và phòng thủ DDoS / chặn lũ lưu lượng (<a href="/courses/ddos-protection">/courses/ddos-protection</a>).</li>
</ul>

<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache JMeter</span><span class="lc-sub">Tài liệu gốc về Test Plan, Thread Group, chạy dòng lệnh non-GUI -n, cột CSV .jtl, APDEX và chuẩn tạo Báo cáo HTML.</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">Hướng dẫn chuẩn cho DSL Java/Kotlin/Scala/JS-TS, CSV Feeder, hồ sơ injectOpen/injectClosed, dải màu gatling.conf và assertions.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tài liệu chuẩn về cờ -k (Keep-Alive), -n, -c, -t và dòng thống kê Non-2xx khi vi đo một endpoint bằng dòng lệnh.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình Mở và Đóng (Open and Closed Models)</span><span class="lc-sub">So sánh trực quan lý giải vì sao vòng đóng tự hãm trong lúc máy chủ khựng trên cả JMeter, Gatling, Locust và công cụ nhanh.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI '06 — Open Versus Closed: A Cautionary Tale</span><span class="lc-sub">Bài báo kinh điển chứng minh vì sao chọn sai mô hình tải làm sai lệch kết luận về công suất và độ trễ đuôi.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Cẩm nang gắn trực tiếp cổng chất lượng CI, ngưỡng APDEX và ngưỡng Gatling/k6 vào ngân sách SLO phía người dùng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 5.1 Demo 1 Node.js harness, not real JMeter CLI output.)\nYou review a teammate's Apache JMeter plan for LabFlow (num_threads=40, loops=6):\n1. Ramp-up test: Setting Ramp-up=1.6s drops latency sharply compared to Ramp-up=0s, while active threads peak at only 9/40 because early threads finish before later ones start. Your teammate claims this proves ramp-up makes the server faster.\n2. Distributed CLI: They run this 40-thread plan across 3 remote workers (-R w1,w2,w3), expecting 40 threads split across the 3 machines, and pass -Jhost=staging.labflow.local to configure the workers.\nWhich review catches BOTH mistakes accurately?|||(Số đo từ bộ mô phỏng Node ở Bài 5.1 Demo 1, không phải output JMeter CLI thật.)\nBạn soát kế hoạch Apache JMeter của đồng đội cho LabFlow (num_threads=40, loops=6):\n1. Thử tăng tải dần (ramp-up): Đặt Ramp-up=1,6s kéo độ trễ giảm mạnh so với Ramp-up=0s, nhưng số thread hoạt động chỉ đạt đỉnh 9/40 vì các thread bật sớm đã xong trước khi thread sau kịp chạy. Đồng đội kết luận điều này chứng minh ramp-up giúp máy chủ chạy nhanh hơn.\n2. Chạy phân tán CLI: Họ chạy chính plan 40 thread đó trên 3 worker từ xa (-R w1,w2,w3) với suy nghĩ JMeter sẽ chia 40 thread ra cho 3 máy, đồng thời truyền -Jhost=staging.labflow.local để cấu hình các worker.\nNhận xét nào bắt ĐÚNG cả hai lỗi?",
            "options": [
              "Ramp-up=1.6s proves the backend warms its thread pool faster under staggered traffic, so 9/40 peak active threads is expected; and -J broadcasts properties to all -R workers automatically while JMeter splits the 40 threads evenly across the 3 machines.|||Ramp-up=1,6s chứng minh backend làm ấm pool nhanh hơn khi tải vào rải đều nên đỉnh 9/40 thread là bình thường; và -J tự động phát thuộc tính tới mọi worker -R trong khi JMeter chia đều 40 thread cho cả 3 máy.",
              "Run the test inside the JMeter GUI so you can watch Active Threads climb to 40 live without changing loop count; keep 40 threads in the plan because -R splits threads evenly across workers, and switch from -J to -G only when configuring the controller itself.|||Chạy bài đo ngay trong giao diện GUI JMeter để theo dõi trực tiếp Active Threads leo đủ 40 mà không cần sửa số vòng lặp; giữ 40 thread vì -R tự chia đều cho các worker, và chỉ đổi từ -J sang -G khi cấu hình riêng máy controller.",
              "Peaking at 9/40 active threads confounds concurrency with short loops (not a faster server — use a duration-based run); and each -R worker runs the full 40 threads (3 × 40 = 120 total, not 40 split by 3), using -G (not -J) to send properties to workers.|||Đỉnh 9/40 thread là do vòng lặp ngắn làm thấp mức đồng thời (không chứng minh server nhanh hơn — phải chạy theo thời lượng); và mỗi worker -R chạy đủ 40 thread (3 × 40 = 120 tổng, không phải 40 chia ba), dùng -G (không phải -J) để gửi thuộc tính tới worker.",
              "Short loops do not affect concurrency because JMeter holds finished threads open until ramp-up ends; when running distributed -R tests, pass -G for controller-only settings and -J for remote workers, and reuse yesterday's .jtl filename to keep daily trends in one report.|||Vòng lặp ngắn không ảnh hưởng đồng thời vì JMeter giữ các thread chạy xong chờ tới hết ramp-up; khi chạy phân tán -R, dùng -G cho cấu hình cục bộ ở controller và -J cho worker từ xa, đồng thời dùng lại tệp .jtl hôm qua để gộp xu hướng các ngày vào một báo cáo."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Why C is right: With loops=6 and Ramp-up=1.6s, early threads exit before later threads start, capping concurrency at 9/40 active threads — the latency drop is confounded by lower load, not a faster server (use duration-based runs so all 40 threads overlap). In distributed non-GUI runs (-n -R w1,w2,w3), JMeter does NOT divide threads across workers: every worker runs the full 40-thread plan, producing 3 × 40 = 120 threads total. Finally, -J sets controller-local properties, whereas -G pushes properties to every remote worker.\nTrap: Option D reverses -J and -G, falsely claims finished threads stay active during ramp-up, and recommends reusing a .jtl file (which appends rows and corrupts the HTML dashboard).|||Vì sao C đúng: Với loops=6 và Ramp-up=1,6s, các thread bật sớm đã chạy xong trước khi thread sau kịp khởi chạy nên tối đa chỉ có 9/40 thread cùng hoạt động — độ trễ giảm là do tải đồng thời thấp hơn chứ không chứng minh server nhanh hơn (muốn so công bằng phải chạy theo thời lượng để cả 40 thread cùng sống). Khi chạy phân tán (-n -R w1,w2,w3), JMeter KHÔNG chia 40 thread cho 3 máy mà mỗi worker chạy đủ cả 40 thread, tổng thành 3 × 40 = 120 thread. Ngoài ra, -J chỉ đặt thuộc tính cục bộ ở controller, còn -G mới gửi sang các worker từ xa.\nBẫy: Phương án D đảo ngược -J/-G, nói sai rằng thread chạy xong vẫn chờ hết ramp-up, và khuyên dùng lại tệp .jtl cũ (gây ghi nối đuôi làm hỏng báo cáo HTML)."
          },
          {
            "question": "(Numbers from Lesson 5.1 Demo 3 Node.js simulation of JMeter's 17-column .jtl file, not a real JMeter binary.)\nYou inspect a LabFlow .jtl output and GitHub Actions log:\n1. On GET /api/reports/export, average Latency (TTFB — time to first byte) is 6.1 ms, while average elapsed (total time to last byte) is 49.8 ms.\n2. On POST /api/bookings, 6.7% of requests fail (HTTP 500) and p95 is 125 ms — yet default APDEX (500/1500 ms) still scores 0.933, and the raw jmeter -n step exits 0 (green) even with a Response Assertion attached.\nWhich diagnosis and CI fix is accurate?|||(Số đo từ mô phỏng Node ở Bài 5.1 Demo 3 theo định dạng tệp .jtl 17 cột của JMeter, không phải nhị phân JMeter thật.)\nBạn kiểm tra tệp .jtl và log GitHub Actions của LabFlow:\n1. Trên GET /api/reports/export, cột Latency trung bình (TTFB — thời gian tới byte đầu tiên) là 6,1 ms, còn elapsed trung bình (tổng thời gian tới byte cuối cùng) là 49,8 ms.\n2. Trên POST /api/bookings, 6,7% request lỗi (HTTP 500) và p95 là 125 ms — nhưng APDEX mặc định (500/1500 ms) vẫn chấm 0,933, và bước jmeter -n thô vẫn thoát mã 0 (xanh) dù đã gắn Response Assertion.\nChẩn đoán và bản sửa CI nào chính xác?",
            "options": [
              "The ~43.7 ms gap happens after the first byte (body generation, streaming, or transfer — verify server-side); tune APDEX in user.properties to match SLOs, and add a .jtl parser exiting non-zero because raw jmeter -n exits 0 even on failed assertions.|||Khoảng chênh ~43,7 ms nằm sau byte đầu (sinh, stream hoặc truyền thân — kiểm phía server); chỉnh APDEX trong user.properties theo SLO, và thêm bước đọc .jtl thoát khác 0 vì jmeter -n thô thoát 0 dù assertion rớt.",
              "Because Latency is 6.1 ms and elapsed is 49.8 ms, the database query is guaranteed to stall for ~43.7 ms before headers are sent; keep View Results Tree enabled in -n mode so every failed body appears in the HTML dashboard, and keep trusting exit 0 once Response Assertions exist.|||Vì Latency là 6,1 ms còn elapsed là 49,8 ms nên chắc chắn truy vấn CSDL bị nghẽn ~43,7 ms trước khi gửi header; giữ bật View Results Tree ở chế độ -n để mọi body lỗi hiện trong báo cáo HTML, và tiếp tục tin mã thoát 0 miễn đã gắn Response Assertion vào Test Plan.",
              "Default APDEX (500/1500 ms) scoring 0.933 confirms POST /api/bookings satisfies an 80 ms p95 SLO despite 6.7% errors; switching to -n -l automatically fails CI with a non-zero exit code once Error% passes 1%, so no post-run .jtl parser script is needed in GitHub Actions.|||APDEX mặc định (500/1500 ms) đạt 0,933 xác nhận POST /api/bookings đạt SLO p95 80 ms dù có 6,7% lỗi; đổi sang cờ -n -l sẽ tự làm CI thoát mã khác 0 ngay khi tỉ lệ lỗi vượt 1%, nên không cần thêm script đọc .jtl sau lượt chạy trong GitHub Actions.",
              "In a 17-column .jtl file, Latency measures DNS lookup only while Connect measures full response download time; to make jmeter -n exit non-zero on failed assertions without external scripts, simply lower APDEX thresholds in user.properties from 500/1500 ms to 100/300 ms.|||Trong tệp .jtl 17 cột, Latency chỉ đo tra cứu DNS còn Connect đo toàn bộ thời gian tải phản hồi; để jmeter -n tự thoát mã khác 0 khi assertion rớt mà không cần script ngoài, chỉ cần hạ ngưỡng APDEX trong user.properties từ 500/1500 ms xuống 100/300 ms."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Why A is right: In JMeter's .jtl file, Latency is TTFB (first byte) and elapsed is total time to the last byte, so a 43.7 ms gap points to post-first-byte body generation, streaming, or transfer (which must be confirmed on the server). Default APDEX thresholds (500/1500 ms) treat a failing 125 ms API as satisfied, so they must be tuned in user.properties to match your SLO. Crucially, raw jmeter -n still exits 0 even when Response Assertions fail (it only logs success=false in .jtl), so CI requires a post-run .jtl parser that exits non-zero on breaches.\nTrap: Option B flips what TTFB vs elapsed means and assumes attaching a Response Assertion makes jmeter -n fail CI automatically — it does not.|||Vì sao A đúng: Trong tệp .jtl của JMeter, Latency là TTFB (tới byte đầu) còn elapsed là tổng thời gian tới byte cuối, nên khoảng chênh 43,7 ms nằm ở khâu sinh, stream hoặc truyền phần thân sau byte đầu (cần kiểm chứng phía server). Ngưỡng APDEX mặc định (500/1500 ms) chấm nhầm API đang chậm 125 ms là hài lòng nên phải chỉnh lại trong user.properties theo SLO. Quan trọng hơn, jmeter -n thô vẫn thoát mã 0 kể cả khi Response Assertion rớt (nó chỉ ghi success=false vào .jtl), nên CI bắt buộc có bước đọc .jtl thoát khác 0 khi vi phạm.\nBẫy: Phương án B hiểu ngược TTFB với elapsed và tưởng gắn Response Assertion là jmeter -n tự làm đỏ CI — thực tế tiến trình vẫn trả mã 0."
          },
          {
            "question": "(Demo 1 ran real OpenJDK 21.0.9 HttpClient threads; Gatling DSL/Feeder behavior follows official Gatling docs.)\nYou port LabFlow's Spring Boot load suite onto Gatling on the JVM and verify two details:\n1. Real OpenJDK 21.0.9 thread test (180 VUs, 0.14–0.15 s run): Blocking 1-OS-thread-per-VU peaks at 191 JVM threads, while Async NIO peaks at 24 JVM threads (8x fewer).\n2. CSV Feeder & EL: Your team loads csv(\"labflow-users.csv\") containing 6 synthetic accounts (no strategy suffix) for a 100-user run, and passes the saved authToken in the Authorization header.\nWhich statement handles BOTH points accurately?|||(Demo 1 chạy thật Java HttpClient trên OpenJDK 21.0.9; hành vi DSL/Feeder theo tài liệu chính thức Gatling.)\nBạn chuyển bộ đo tải của LabFlow Spring Boot sang Gatling trên JVM và kiểm hai chi tiết:\n1. Phép đo luồng thật trên OpenJDK 21.0.9 (180 VU, lượt chạy 0,14–0,15 s): Chế độ Blocking 1 luồng OS/VU đạt đỉnh 191 luồng JVM, còn Async NIO chỉ đạt đỉnh 24 luồng JVM (ít hơn 8 lần).\n2. CSV Feeder & EL: Đội bạn nạp csv(\"labflow-users.csv\") gồm 6 tài khoản giả (không gắn hậu tố chiến lược) cho bài chạy 100 người dùng ảo, và truyền authToken đã trích vào header Authorization.\nPhát biểu nào xử lý ĐÚNG cả hai điểm?",
            "options": [
              "The 191 vs 24 thread result proves Async NIO uses zero RAM per virtual user regardless of scale; csv(...) defaults to .circular() so 6 accounts loop cleanly across 100 users, and Gatling 3.7+ expects the header string \"Bearer ${authToken}\" in Java and Kotlin DSLs.|||Kết quả 191 so với 24 luồng chứng minh Async NIO tốn 0 byte RAM cho mỗi người dùng ảo ở mọi quy mô; csv(...) mặc định là .circular() nên 6 tài khoản tự xoay vòng đủ cho 100 user, và Gatling 3.7+ dùng chuỗi \"Bearer ${authToken}\" trong DSL Java lẫn Kotlin.",
              "The 0.14 s vs 0.15 s run proves Async NIO lowers production API p99 latency automatically; Gatling only ships a Scala DSL so Spring Boot teams must learn Scala, and csv(...).queue() silently skips missing rows with a warning while letting the remaining 94 users finish normally.|||Lượt 0,14 s so với 0,15 s chứng minh Async NIO tự giảm p99 API trên production; Gatling chỉ có DSL Scala nên đội Spring Boot bắt buộc học Scala, và csv(...).queue() chỉ bỏ qua các dòng thiếu kèm cảnh báo trong khi 94 user còn lại vẫn chạy xong bình thường.",
              "Gatling runs blocking platform threads like classic JMeter and gains speed solely by skipping TLS handshakes; csv(...) wraps back to row 1 automatically after row 6, and you should embed the token inside the request name http(\"GET /rooms?token=#{authToken}\") for clearer charts.|||Gatling dùng platform thread chặn giống JMeter cổ điển và chỉ nhanh hơn nhờ bỏ qua bắt tay TLS; csv(...) tự quay lại dòng 1 sau dòng 6, và bạn nên ghép token thẳng vào tên request http(\"GET /rooms?token=#{authToken}\") để biểu đồ dễ đọc hơn.",
              "The OpenJDK 21 run proves only the 8x smaller thread count (Sessions and connections still allocate RAM, and a 0.14–0.15 s run cannot prove production RPS/p99 gains); csv(...) defaults to .queue() which halts the run after row 6 (add .circular() or .random()), and Gatling EL uses \"Bearer #{authToken}\".|||Lượt OpenJDK 21 chỉ chứng minh giảm 8× số luồng đỉnh (Session và kết nối vẫn tốn RAM, còn lượt chạy 0,14–0,15 s chưa đủ kết luận RPS/p99 production); csv(...) mặc định .queue() dừng bài đo sau dòng 6 (thêm .circular() hoặc .random()), và Gatling EL dùng \"Bearer #{authToken}\"."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Why D is right: The short OpenJDK 21.0.9 test (0.14–0.15 s) proves only the 8x smaller thread count (24 vs 191 peak threads) — you cannot claim production RPS/p99 wins from it, and Gatling still allocates RAM per user for Session state and connections. By default, csv(...) uses .queue(), which immediately stops the entire simulation with an empty-feeder error once the 6 rows run out — add .circular() or .random() for 100 users. Modern Gatling EL uses #{authToken} (replacing legacy ${authToken}) across its official Java, Kotlin, and Scala DSLs.\nTrap: Option A assumes csv(...) loops by default and uses the deprecated ${authToken} syntax while falsely claiming zero per-VU memory usage.|||Vì sao D đúng: Lượt chạy ngắn trên OpenJDK 21.0.9 (0,14–0,15 s) chỉ chứng minh mức giảm 8× số luồng đỉnh (24 so với 191) — không thể kết luận RPS/p99 production từ đó, và Gatling vẫn tốn RAM cho Session cùng kết nối của mỗi user. Mặc định csv(...) dùng .queue(), nên cạn 6 dòng là toàn bộ bài đo dừng ngay với lỗi cạn feeder — cần gắn .circular() hoặc .random() khi chạy 100 user. Gatling EL hiện tại dùng #{authToken} (thay cú pháp cũ ${authToken}) trên cả bộ DSL chính thức Java, Kotlin và Scala.\nBẫy: Phương án A tưởng csv(...) tự xoay vòng mặc định, dùng cú pháp cũ ${authToken} và khẳng định sai rằng mỗi VU không tốn RAM."
          },
          {
            "question": "(Numbers from Lesson 5.2 Demos 2–3 Node.js simulations, not real Gatling CLI output.)\nYou audit two Gatling-style LabFlow Spring Boot results:\n1. Under a 400 ms DB stall, injectClosed(10) caps concurrency at 10 in-flight requests and reports p99 = 119 ms, while injectOpen exposes the queue at p99 = 250 ms (2.1x higher). A teammate suggests keeping injectClosed and just adding .throttle(reachRps(100)) to make it an open test.\n2. On POST /api/bookings (5% KO, p95 = 133 ms), default gatling.conf thresholds (800/1200 ms) paint 98.6% green; the teammate also plans to parse simulation.log with regex in CI to fail builds.\nWhich fix resolves BOTH issues cleanly?|||(Số đo từ mô phỏng Node ở Bài 5.2 Demo 2–3, không phải output Gatling CLI thật.)\nBạn kiểm toán hai kết quả kiểu Gatling cho LabFlow Spring Boot:\n1. Khi CSDL khựng 400 ms, injectClosed(10) giữ tối đa 10 request đang bay và báo p99 = 119 ms, còn injectOpen lộ hàng đợi ở p99 = 250 ms (cao gấp 2,1×). Đồng đội định giữ injectClosed rồi gắn thêm .throttle(reachRps(100)) để biến nó thành bài đo tải mở.\n2. Trên POST /api/bookings (5% lỗi, p95 = 133 ms), ngưỡng mặc định trong gatling.conf (800/1200 ms) vẫn tô 98,6% xanh lá; đồng đội còn định viết script regex đọc tệp simulation.log trong CI để chặn build.\nCách sửa nào giải quyết ĐÚNG cả hai vấn đề?",
            "options": [
              "Attach .throttle(reachRps(100)) to injectClosed so Gatling spawns new arrivals during stalls without changing the injection profile; keep gatling.conf at 800/1200 ms because 98.6% green shows acceptable UX, and parse simulation.log with awk in GitHub Actions to compute CI exit codes.|||Gắn .throttle(reachRps(100)) lên injectClosed để Gatling tự sinh thêm lượt đến lúc khựng mà không phải đổi hồ sơ bơm tải; giữ gatling.conf ở 800/1200 ms vì 98,6% xanh là trải nghiệm ổn, và dùng awk tự đọc tệp simulation.log trong GitHub Actions để tính mã thoát CI.",
              "Use injectOpen because .throttle() only caps RPS and never makes a closed model open; tune lowerBound/higherBound in gatling.conf to your SLO, and rely on native assertions() so Maven/Gradle exit non-zero without parsing internal simulation.log.|||Dùng injectOpen vì .throttle() chỉ chặn trần RPS chứ không biến mô hình đóng thành mở; chỉnh lowerBound/higherBound trong gatling.conf theo SLO, và dùng assertions() gốc để Maven/Gradle tự thoát khác 0 mà không parse simulation.log.",
              "Keep injectClosed(10) for public web APIs because 119 ms avoids noisy queue spikes during brief DB pauses; remember Gatling exits 0 on failed assertions just like raw jmeter -n, so a custom simulation.log parser is mandatory in Maven/Gradle CI pipelines to fail pull requests.|||Giữ injectClosed(10) cho API web công khai vì 119 ms tránh nhiễu hàng đợi khi CSDL khựng ngắn; nhớ Gatling thoát mã 0 khi assertion rớt giống jmeter -n thô, nên bắt buộc viết parser đọc simulation.log trong pipeline Maven/Gradle để chặn PR.",
              "Keep default 800/1200 ms indicators because lowerBound cannot be set below 500 ms in Gatling; remember that 40 users/sec on a 3-request journey generates exactly 40 HTTP RPS total, and run Gatling with -ro in CI whenever you want to replay live traffic from a saved simulation.log.|||Giữ dải màu mặc định 800/1200 ms vì lowerBound trong Gatling không đặt được dưới 500 ms; nhớ rằng 40 users/sec trong hành trình 3 request tạo đúng 40 HTTP RPS tổng, và chạy Gatling kèm cờ -ro trong CI mỗi khi muốn phát lại tải thật từ simulation.log đã lưu."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Why B is right: For public web traffic, you must use injectOpen — .throttle() only places an upper ceiling on throughput and cannot inject new arrivals when closed VUs are blocked waiting on a stalled server. Default 800/1200 ms color bands in gatling.conf paint a failing 133 ms p95 API green, so tune lowerBound/higherBound to your actual SLO. Unlike raw jmeter -n, Gatling's native assertions() make mvn gatling:test / ./gradlew gatlingRun exit non-zero automatically, and simulation.log is an internal format (use -ro only to regenerate HTML reports, never parse it in CI).\nTrap: Option A mistakenly believes .throttle() converts injectClosed into an open arrival-rate model and builds a brittle CI parser against internal simulation.log.|||Vì sao B đúng: Với lưu lượng web công khai, bắt buộc dùng injectOpen — .throttle() chỉ chặn trần thông lượng chứ không thể tạo thêm lượt đến khi các VU đóng đang bị tắc chờ server khựng. Dải màu mặc định 800/1200 ms trong gatling.conf tô xanh cả API đang trượt p95 133 ms, nên phải chỉnh lowerBound/higherBound theo đúng SLO. Khác với jmeter -n thô, assertions() gốc của Gatling tự làm mvn gatling:test / ./gradlew gatlingRun thoát khác 0, còn simulation.log là định dạng nội bộ (chỉ dùng -ro dựng lại báo cáo HTML, không tự parse trong CI).\nBẫy: Phương án A nhầm rằng .throttle() biến injectClosed thành mô hình mở và định viết parser dễ gãy đọc tệp nội bộ simulation.log trong CI."
          },
          {
            "question": "(Demo 1 ran real ApacheBench ab 2.3; Demo 2 used Lesson 5.3's Node.js harness simulating closed wrk/autocannon vs open vegeta.)\nYou run quick CLI micro-benchmarks on LabFlow's /api/rooms:\n1. Real ab 2.3: Turning on -k (Keep-Alive) cuts new TCP connections from 85,000 down to 20; later, testing a mistyped path /api/rooms/typo hits 45,343 RPS with 100% Non-2xx (HTTP 404).\n2. Across a single 320 ms server pause, a closed loop (wrk/autocannon at 12 workers) reports p95 = 13.7 ms, whereas open constant-rate vegeta (-rate=140/s) reports p95 = 205.6 ms (15x higher).\nWhich set of CLI flags and tool rules is accurate?|||(Demo 1 chạy thật ApacheBench ab 2.3; Demo 2 dùng bộ mô phỏng Node ở Bài 5.3 so vòng đóng wrk/autocannon với vegeta tải mở.)\nBạn chạy vi đo dòng lệnh trên tuyến /api/rooms của LabFlow:\n1. ab 2.3 thật: Bật cờ -k (Keep-Alive) cắt số kết nối TCP mới mở từ 85.000 xuống còn 20; sau đó, đo nhầm đường dẫn /api/rooms/typo lại cho tới 45.343 RPS nhưng 100% là Non-2xx (HTTP 404).\n2. Đi qua một cú khựng máy chủ 320 ms, vòng đóng (wrk/autocannon 12 worker) chỉ báo p95 = 13,7 ms, còn vegeta giữ nhịp mở (-rate=140/s) lộ p95 = 205,6 ms (cao gấp 15 lần).\nBộ quy tắc công cụ và cờ dòng lệnh nào chính xác?",
            "options": [
              "Pass -k in ab and always verify Non-2xx=0 so fast 404s never fake a speedup; use --latency in wrk (and avoid autocannon -p 10 obsolete HTTP/1.1 pipelining); and remember vegeta -rate is total aggregate open RPS while hey -q applies per worker.|||Bật -k ở ab và luôn kiểm Non-2xx=0 để lỗi 404 siêu tốc không giả dạng tối ưu; thêm --latency ở wrk (tránh autocannon -p 10 dùng HTTP/1.1 pipelining đã bỏ); và nhớ vegeta -rate là tổng nhịp mở toàn cục còn hey -q tính theo từng worker.",
              "Omit -k in ab so every request reuses realistic keep-alive sockets without client-side bottlenecks; pass -p 10 in autocannon to emulate modern HTTP/2 multiplexing and read its built-in p95 column; and run hey -c 20 -q 140 to generate exactly 140 total req/s across all workers.|||Bỏ -k ở ab để mỗi request tái dùng kết nối keep-alive thực tế mà không nghẽn phía client; truyền -p 10 ở autocannon để mô phỏng ghép kênh HTTP/2 hiện đại và đọc cột p95 có sẵn; và chạy hey -c 20 -q 140 để phát đúng tổng 140 req/s trên mọi worker.",
              "wrk prints p50/p95/p99 automatically without extra flags and uses a true open arrival-rate model by default; vegeta -rate=140/s multiplies by worker count just like hey -q; and a blazing 45,343 RPS ab run proves the endpoint is ready for peak registration day without checking Non-2xx.|||wrk tự in p50/p95/p99 không cần cờ phụ và chạy mô hình tải mở chuẩn mặc định; vegeta -rate=140/s nhân theo số worker y hệt hey -q; và lượt chạy ab đạt 45.343 RPS chứng minh endpoint sẵn sàng cho ngày cao điểm mở đăng ký mà không cần soi Non-2xx.",
              "Run ab -k against http://localhost:3000/ on macOS for lowest loopback latency; pass your production Bearer token directly on the vegeta/hey shell command line so it stays saved in ~/.zsh_history; and treat wrk2 -R as an unbounded open-connection generator identical to vegeta.|||Chạy ab -k vào http://localhost:3000/ trên macOS để đạt độ trễ loopback thấp nhất; dán thẳng Bearer token production lên dòng lệnh vegeta/hey để lưu sẵn trong ~/.zsh_history; và coi wrk2 -R là công cụ mở kết nối không giới hạn giống hệt vegeta."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Why A is right: ab disables Keep-Alive by default, so -k is essential to stop opening tens of thousands of throwaway TCP sockets (85,000 down to 20), and checking Non-2xx=0 prevents fast 404 responses from faking a speedup. In wrk, latency percentiles require --latency, while autocannon -p 10 triggers obsolete HTTP/1.1 pipelining (and prints p97.5/p99, not p95). Finally, vegeta -rate=140/s is the total aggregate open arrival rate across Unix pipes (catching the 205.6 ms stall p95), whereas hey -q is per worker (-c 20 -q 140 fires 2,800 req/s, not 140).\nTrap: Option B confuses autocannon -p 10 with HTTP/2 multiplexing and mistakes hey -q for a total rate, which accidentally fires 20x more traffic than intended.|||Vì sao A đúng: ab tắt Keep-Alive mặc định nên bắt buộc bật -k để không mở tràn hàng chục nghìn socket TCP mới (85.000 tụt xuống 20), và luôn soi Non-2xx=0 để phản hồi 404 siêu tốc không giả dạng kết quả tối ưu. Với wrk cần thêm --latency để hiện phân vị, còn autocannon -p 10 bật HTTP/1.1 pipelining đã bị trình duyệt bỏ (và chỉ in p97.5/p99, không in p95). Cuối cùng, vegeta -rate=140/s là tổng nhịp mở toàn cục qua ống dẫn Unix (bắt được p95 205,6 ms lúc khựng), còn hey -q tính theo từng worker (-c 20 -q 140 thành 2.800 req/s chứ không phải 140).\nBẫy: Phương án B nhầm autocannon -p 10 với ghép kênh HTTP/2 và tưởng hey -q là tổng nhịp, dễ vô tình bắn gấp 20 lần lưu lượng dự định."
          },
          {
            "question": "(Demo 3 ran real ab 2.3 and a real Python 3.15.2 Locust-style journey against Lesson 5.3's Node server using an in-app write mutex.)\nYou compare two tests against the exact same LabFlow API:\n1. Single-route micro-benchmark (ab -k on GET /api/rooms): 4,613 RPS, p95 = 7 ms, 0 errors.\n2. Stateful Python journey (16 users: login, GET /api/rooms, POST /api/bookings): GET /api/rooms p95 jumps ~14x to 96.7 ms, while POST /api/bookings returns 49.7% expected 409 Conflict business rejections and 0 server 5xx errors.\nA teammate proposes using Locust with LoadTestShape or constant_throughput() for an open-model test, running 1 HttpUser process for 5,000 RPS, and opening Locust Web UI (:8089) publicly.\nWhich assessment is accurate?|||(Demo 3 chạy thật ab 2.3 và script hành trình Python 3.15.2 kiểu Locust vào server Node ở Bài 5.3 có khoá ghi mutex trong ứng dụng.)\nBạn so sánh hai bài đo trên đúng cùng một API LabFlow:\n1. Vi đo một tuyến (ab -k vào GET /api/rooms): 4.613 RPS, p95 = 7 ms, 0 lỗi.\n2. Hành trình Python có trạng thái (16 user: đăng nhập, GET /api/rooms, POST /api/bookings): p95 của GET /api/rooms tăng ~14 lần lên 96,7 ms, còn POST /api/bookings trả 49,7% mã 409 Conflict từ chối đúng nghiệp vụ và 0 lỗi máy chủ 5xx.\nĐồng đội đề xuất dùng Locust kèm LoadTestShape hoặc constant_throughput() để chạy mô hình tải mở, dùng 1 tiến trình HttpUser cho 5.000 RPS, và mở công khai Web UI của Locust (:8089).\nNhận định nào chính xác?",
            "options": [
              "The 4,613 RPS ab result proves GET /api/rooms handles that load in production; count the 49.7% HTTP 409 Conflicts as a severe server outage alongside 5xx; enable LoadTestShape to convert Locust into a true open arrival-rate generator; and expose :8089 publicly since it targets localhost only.|||Kết quả ab 4.613 RPS chứng minh GET /api/rooms chịu vững mức tải đó trên production; gộp 49,7% HTTP 409 Conflict thành sự cố server nghiêm trọng cùng 5xx; bật LoadTestShape để biến Locust thành máy phát tải mở chuẩn; và mở công khai :8089 vì nó chỉ bắn được về localhost.",
              "GET /api/rooms slowed ~14x because PostgreSQL MVCC always blocks normal SELECT queries behind every row-level UPDATE lock; one Python HttpUser process avoids the GIL completely via gevent greenlets; and CI pipelines should keep Locust's Web UI open on :8089 instead of using --headless --csv.|||GET /api/rooms chậm gấp ~14× vì MVCC của PostgreSQL luôn chặn mọi câu SELECT thường sau mỗi khoá dòng UPDATE; một tiến trình Python HttpUser tránh hoàn toàn GIL nhờ gevent greenlet; và CI nên giữ mở Web UI của Locust trên :8089 thay vì dùng --headless --csv.",
              "Single-route ab misses stateful contention (note Demo 3 used an in-app mutex — PostgreSQL MVCC does not block SELECT on row locks); separate expected 409s from 5xx; use FastHttpUser + --master/--worker + --headless (never expose :8089); and Locust stays closed even with LoadTestShape or constant_throughput().|||Vi đo một tuyến bỏ lọt tranh chấp có trạng thái (lưu ý Demo 3 dùng mutex app — PostgreSQL MVCC không chặn SELECT vì khoá dòng); tách 409 nghiệp vụ khỏi 5xx; dùng FastHttpUser + --master/--worker + --headless (cấm mở :8089); và Locust vẫn Đóng dù dùng LoadTestShape hay constant_throughput().",
              "Because Locust uses Python gevent greenlets, a single HttpUser worker generates more HTTP RPS than wrk or k6 out of the box; catching expected 409 business responses with catch_response=True is unsupported in Locust; and constant_throughput() spawns unlimited greenlets whenever latency passes 100 ms.|||Vì Locust dùng gevent greenlet của Python nên một worker HttpUser đơn lẻ phát RPS HTTP cao hơn cả wrk lẫn k6 mặc định; xử lý mã 409 nghiệp vụ dự kiến bằng catch_response=True không được hỗ trợ trong Locust; và constant_throughput() tự sinh không giới hạn greenlet mỗi khi độ trễ vượt 100 ms."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Why C is right: Single-endpoint ab (7 ms p95) only tests one isolated handler and misses login state, read/write contention (~14x p95 jump), and expected business 409s (which must be separated from true 5xx outages via catch_response=True). Note that Demo 3 used an in-app write mutex to simulate contention — on real PostgreSQL, MVCC prevents plain SELECTs from blocking on row locks (real slowdowns come from pool, CPU/I/O, or DDL locks). In Locust, scale past Python's GIL with FastHttpUser + --master/--worker, use --headless --csv in CI, never expose :8089 publicly (DoS risk), and remember LoadTestShape and constant_throughput() still run a closed model (use k6 or vegeta for open load).\nTrap: Option B blames PostgreSQL MVCC for blocking plain SELECTs and forgets that a single Python process is still bounded by the GIL despite gevent greenlets.|||Vì sao C đúng: Vi đo đơn tuyến bằng ab (p95 7 ms) chỉ kiểm một handler cô lập, bỏ lọt trạng thái đăng nhập, tranh chấp đọc/ghi (p95 tăng ~14×) và mã 409 nghiệp vụ (cần tách khỏi lỗi hệ thống 5xx bằng catch_response=True). Lưu ý Demo 3 dùng mutex ghi trong ứng dụng để minh hoạ — trên PostgreSQL thật, MVCC giúp SELECT thường không bị khoá dòng chặn (chậm thật thường do cạn pool, CPU/I/O hoặc khoá DDL). Với Locust, hãy dùng FastHttpUser + --master/--worker để vượt GIL, chạy --headless --csv trong CI, cấm mở hớ :8089 ra Internet (nguy cơ bị chiếm bắn DoS), và nhớ LoadTestShape cùng constant_throughput() vẫn là mô hình Đóng (cần Mở hãy dùng k6 hoặc vegeta).\nBẫy: Phương án B gán nhầm mutex ứng dụng cho MVCC của PostgreSQL và quên rằng một tiến trình Python đơn lẻ vẫn bị giới hạn bởi GIL dù có gevent greenlet."
          },
          {
            "question": "(Based on Lesson 5.4 Demos 1–3: 4-layer tool selection, CI exit codes, and spec-driven migration parity.)\nYou standardize load testing and migrate a legacy suite:\n1. Tool choice & CI gates: You filter tools first by Hard Vetoes (mandatory constraints that immediately rule out incompatible tools — such as open-model load or built-in JDBC/SOAP support). In CI, k6 exits 99 on failed thresholds and Gatling assertions() make mvn gatling:test / ./gradlew gatlingRun exit non-zero (process exit 2), whereas raw jmeter -n and ab exit 0.\n2. Migration parity (target spec: open 100 RPS, 70/20/10 route mix): Old Tool A hits 100.1 RPS (70/20/10, p95 = 40.1 ms), while Blind Port B hits 29.6 RPS (33/33/33, p95 = 41.5 ms — only 3.5% p95 diff!).\nWhich strategy is accurate?|||(Dựa trên Bài 5.4 Demo 1–3: chọn công cụ 4 tầng, mã thoát CI và kiểm chứng tương đương khi chuyển đổi.)\nBạn chuẩn hoá công cụ đo tải và chuyển đổi một bộ kịch bản cũ:\n1. Chọn công cụ & cổng CI: Bạn lọc trước bằng Phiếu phủ quyết cứng (Hard Veto — yêu cầu bắt buộc giúp loại ngay công cụ không đáp ứng, như mô hình tải mở hay hỗ trợ JDBC/SOAP sẵn). Trong CI, k6 thoát 99 khi threshold rớt và Gatling assertions() làm mvn gatling:test / ./gradlew gatlingRun thoát khác 0 (tiến trình thoát mã 2), còn jmeter -n thô và ab đều thoát 0.\n2. Kiểm chứng tương đương (đặc tả: tải mở 100 RPS, tỉ lệ tuyến 70/20/10): Công cụ cũ A đạt 100,1 RPS (70/20/10, p95 = 40,1 ms), còn Bản chuyển mù quáng B chỉ đạt 29,6 RPS (33/33/33, p95 = 41,5 ms — p95 chỉ lệch 3,5%!).\nChiến lược nào chính xác?",
            "options": [
              "Standardize every team on JMeter regardless of language or CI stack, paste exported HAR files into online auto-converters to speed up migration, and accept Blind Port B because its 41.5 ms p95 sits within 3.5% of Old Tool A's 40.1 ms baseline despite the lower throughput.|||Chuẩn hoá mọi đội về đúng một công cụ JMeter bất kể ngôn ngữ hay hệ CI, dán tệp HAR xuất ra lên trang web chuyển đổi tự động cho nhanh, và chấp nhận Bản chuyển B vì p95 41,5 ms chỉ lệch 3,5% so với mốc 40,1 ms của Công cụ cũ A dù thông lượng thấp hơn.",
              "Skip Hard Vetoes and choose purely by team language, assume both k6 and Gatling return exit code 99 natively on assertion failure, and rely on Gatling Community Edition for unlimited production gRPC load testing without hitting any user or duration limits.|||Bỏ qua Phiếu phủ quyết cứng và chọn thuần theo ngôn ngữ đội, coi cả k6 lẫn Gatling đều trả mã thoát 99 mặc định khi assertion rớt, và dựa vào Gatling bản Community cho đo tải gRPC production không giới hạn số user hay thời lượng.",
              "Approve a separate load tool per microservice (5 tools across 5 repos so each squad moves independently), convert a 3-request journey needing 99 req/s by setting k6 constant-arrival-rate rate=99, and rely solely on Locust --exit-code-on-error to block custom p95 SLO breaches without a quitting listener.|||Duyệt mỗi microservice một công cụ riêng (5 công cụ cho 5 repo để từng nhóm tự chọn thoải mái), chuyển hành trình 3 request cần 99 req/s bằng cách đặt rate=99 trong k6 constant-arrival-rate, và chỉ dựa vào --exit-code-on-error của Locust để chặn ngưỡng p95 tuỳ chỉnh mà không cần listener quitting.",
              "Apply Hard Vetoes first (Open Model rules out closed-only tools like Locust; k6/Gatling/Locust lack built-in JDBC/SOAP in standard builds), enforce Two-Tool Max in an ADR, wrap exit-0 tools in CI, and check Parity Proof on RPS, mix, p50, and p95 via workload.spec.json.|||Lọc Phiếu phủ quyết cứng trước (Mô hình Mở loại công cụ chỉ đóng như Locust; k6/Gatling/Locust thiếu JDBC/SOAP sẵn trong bản chuẩn), giữ Tối đa Hai Công Cụ trong ADR, bọc công cụ thoát 0 trong CI, và kiểm Parity Proof đủ RPS, mix, p50, p95 qua workload.spec.json."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Why D is right: Filter by Hard Vetoes before language preference: Open Model rules out closed-only tools like Locust (both k6 and Gatling support Open & Closed), while k6/Gatling/Locust lack built-in JDBC/SOAP samplers in their standard distributions (community plugins may exist, but sit outside the standard decision matrix). Enforce Two-Tool Max in an ADR, wrap exit-0 tools (raw jmeter -n, ab) in CI, and remember k6 exits 99 on failed thresholds while Gatling assertions() make Maven/Gradle exit non-zero (exit 2). For migration, Blind Port B's 3.5% p95 match hid 70.5% RPS drift and a 36.7pp mix shift, so always migrate via workload.spec.json and verify Parity Proof on RPS, route mix, p50, and p95.\nTrap: Option C confuses k6 iterations/s with req/s (rate=99 on a 3-request journey fires 297 req/s, 3x too high) and assumes Locust --exit-code-on-error enforces custom latency SLOs.|||Vì sao D đúng: Lọc bằng Phiếu phủ quyết cứng trước ngôn ngữ đội: Mô hình Mở loại các công cụ chỉ đóng như Locust (k6 và Gatling đều hỗ trợ Mở & Đóng), còn k6/Gatling/Locust không có sampler JDBC/SOAP sẵn trong bản chuẩn (plugin cộng đồng có thể có nhưng không nằm trong bảng quyết định chuẩn). Giữ luật Tối đa Hai Công Cụ trong ADR, bọc công cụ thoát 0 (jmeter -n thô, ab) trong CI, và nhớ k6 thoát 99 (threshold) còn Gatling assertions() làm Maven/Gradle thoát khác 0 (mã 2). Khi chuyển đổi, p95 Bản B chỉ lệch 3,5% nhưng đã che 70,5% sai lệch RPS và 36,7pp sai mix, nên phải dùng workload.spec.json kèm Parity Proof đủ RPS, mix, p50 và p95.\nBẫy: Phương án C nhầm đơn vị iterations/s với req/s ở k6 (rate=99 cho hành trình 3 request thành 297 req/s, gấp 3 lần) và tưởng --exit-code-on-error của Locust tự chặn ngưỡng p95 tuỳ chỉnh."
          },
          {
            "question": "(Numbers from Lab 5.5 PERF-505 on LabFlow: real OpenJDK 21.0.9, ab 2.3, Python 3.15.2, standalone check-jtl-slo.mjs, and local Node simulations.)\nYou prepare the Milestone 5 (PERF-505) sign-off report after auditing a false-green LabFlow suite:\n1. You produced a standalone check-jtl-slo.mjs CI gate, a Parity Proof matching a weighted 70/20/10 route mix across two distinct engines, and a 1-page Two-Tool Max ADR.\n2. Your measurements include a real OpenJDK 21 thread test (131 blocking vs 20 async peak threads) and a Stage 2 open-model run where disabling the injected stall drops p95 from 196.2 ms (FAIL) to 7.3 ms (PASS) as a no-stall control run.\nWhich Milestone 5 sign-off report is completely honest and production-ready?|||(Số đo từ Lab 5.5 PERF-505 trên LabFlow: OpenJDK 21.0.9, ab 2.3, Python 3.15.2, cổng check-jtl-slo.mjs thật và các mô phỏng Node cục bộ.)\nBạn lập báo cáo nghiệm thu Mốc dự án 5 (PERF-505) sau khi kiểm toán bộ đo xanh giả của LabFlow:\n1. Bạn đã tạo cổng CI độc lập check-jtl-slo.mjs, báo cáo Parity Proof khớp tỉ lệ tuyến có trọng số 70/20/10 trên hai động cơ khác nhau, và ADR 1 trang giữ luật Tối đa Hai Công Cụ.\n2. Số đo gồm phép thử luồng thật trên OpenJDK 21 (131 luồng blocking so với 20 luồng async) và lượt chạy tải mở Chặng 2 mà khi tắt cơn khựng giả lập (lượt đối chứng không tiêm lỗi), p95 giảm từ 196,2 ms (FAIL) xuống 7,3 ms (PASS).\nBáo cáo nghiệm thu Mốc dự án 5 nào trung thực và đạt chuẩn production?",
            "options": [
              "Report that the drop from 196.2 ms to 7.3 ms in the no-stall control run proves your backend fix eliminated the database bottleneck, state that the OpenJDK 21 run measured real Gatling/Netty production throughput directly, and keep all 4 Chapter 5 tools (k6, JMeter, Gatling, Locust) active in LabFlow's repo.|||Báo cáo mức giảm từ 196,2 ms xuống 7,3 ms ở lượt đối chứng không tiêm lỗi chứng minh bản sửa backend đã xoá nút thắt CSDL, khẳng định lượt OpenJDK 21 đo trực tiếp thông lượng Gatling/Netty thật trên production, và giữ cả 4 công cụ Chương 5 (k6, JMeter, Gatling, Locust) cùng hoạt động trong repo LabFlow.",
              "Commit workload.spec.json, check-jtl-slo.mjs, Parity Proof, and the Two-Tool Max ADR, while clearly stating caveats: local Node/Java harnesses simulate mechanics (not real binaries), the 7.3 ms run is a no-stall control (not a backend fix), OpenJDK 21 proves threads only, and the mutex is not PostgreSQL MVCC.|||Đưa lên Git workload.spec.json, check-jtl-slo.mjs, Parity Proof và ADR Tối đa Hai Công Cụ, kèm giới hạn rõ ràng: script Node/Java cục bộ chỉ mô phỏng cơ chế (không phải nhị phân thật), lượt 7,3 ms là đối chứng không tiêm lỗi (không phải bản sửa backend), JDK 21 chỉ kết luận luồng, và mutex không phải MVCC.",
              "Skip the Parity Proof whenever the migrated script finishes faster than the legacy baseline, reuse the starter's mistyped 404 route throughput as the pre-optimization baseline so your final speedup looks larger, and certify peak registration capacity directly from 127.0.0.1 loopback runs without staging tests.|||Bỏ bước Parity Proof mỗi khi kịch bản chuyển đổi chạy nhanh hơn mốc cũ, tận dụng thông lượng tuyến 404 gõ nhầm ở bản khởi đầu làm mốc trước tối ưu để mức tăng trông ấn tượng hơn, và chứng nhận công suất ngày cao điểm đăng ký thẳng từ số đo 127.0.0.1 cục bộ mà không cần chạy trên staging.",
              "Replace the weighted 70/20/10 route scheduler with equal 33/33/33 round-robin so every endpoint collects identical sample counts, treat expected HTTP 409 booking conflicts as blocking CI outages alongside 5xx errors, and run the final parity test directly on the production 6 GB VPS during peak traffic hours.|||Thay bộ chia tuyến có trọng số 70/20/10 bằng xoay vòng đều 33/33/33 để mọi endpoint có số mẫu bằng nhau, coi các phản hồi HTTP 409 xung đột đặt phòng dự kiến là sự cố chặn CI ngang hàng lỗi 5xx, và chạy kiểm chứng parity cuối cùng ngay trên VPS 6 GB production giữa giờ cao điểm."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Why B is right: A trustworthy Milestone 5 sign-off commits auditable Git artifacts (workload.spec.json, standalone check-jtl-slo.mjs exiting non-zero on breaches, cross-engine Parity Proof on RPS/mix/p95, and a Two-Tool Max ADR) AND states measurement boundaries honestly. Specifically, local Node/Java HttpClient scripts verify mechanics but do not replace real JMeter/Gatling/k6 runs on staging; the 7.3 ms run merely confirms the assertion flips to PASS when the injected stall is turned off (a control run, not an app fix); OpenJDK 21 proves only the 131-to-20 thread contrast; and the synthetic in-app write mutex does not represent PostgreSQL MVCC.\nTrap: Option A mislabels a no-fault control run as a backend fix, over-claims local Java HttpClient numbers as real Gatling benchmarks, and violates the Two-Tool Max rule by keeping 4 tools in one repo.|||Vì sao B đúng: Một báo cáo nghiệm thu Mốc 5 chuẩn kỹ sư vừa nộp đủ đầu ra kiểm toán được trên Git (workload.spec.json, cổng độc lập check-jtl-slo.mjs thoát khác 0 khi vi phạm, Parity Proof khớp RPS/tỉ lệ tuyến/p95 qua hai động cơ, và ADR Tối đa Hai Công Cụ), vừa nêu trung thực mọi ranh giới phép đo. Cụ thể, các script Node/Java HttpClient cục bộ chỉ kiểm chứng cơ chế chứ không thay chạy JMeter/Gatling/k6 thật trên staging; lượt 7,3 ms chỉ là đối chứng tắt cơn khựng để kiểm assertion đổi sang PASS (không phải bản sửa app); lượt OpenJDK 21 chỉ kết luận chênh số luồng 131 vs 20; và mutex ghi giả lập trong ứng dụng không phải PostgreSQL MVCC.\nBẫy: Phương án A gọi nhầm lượt đối chứng không tiêm lỗi thành bản sửa backend, thổi phồng số đo Java HttpClient cục bộ thành benchmark Gatling thật, và phá vỡ luật Tối đa Hai Công Cụ khi ôm cả 4 công cụ vào một repo."
          }
        ]
      },
    },
  ],
};
