/**
 * java-core-chuyen-sau — Chapter 10 — Concurrency (3): liveness, virtual threads and testing / Chương 10 — Đa luồng (3): lỗi sống còn, virtual thread và kiểm thử
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-02T03:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Concurrency (3): liveness, virtual threads and testing|||Chương 10 — Đa luồng (3): lỗi sống còn, virtual thread và kiểm thử",
  description: "Deadlock, livelock, chết đói; virtual thread bên trong; kiểm thử mã đồng thời.",
  lessons: [
    {
      title: "10.1 — Deadlock, livelock and starvation in Java: detect them in code and in a thread dump|||10.1 — Deadlock, livelock và chết đói trong Java: phát hiện bằng mã và bằng thread dump",
      slug: "jvc-10-1-deadlock-livelock",
      type: "LESSON",
      isFreePreview: true,
      description: "Phát hiện và phòng ngừa deadlock, livelock và chết đói trong Java 21 bằng ThreadMXBean, thread dump jcmd Thread.print -l, thứ tự khoá theo id/tieLock, tryLock lùi ngẫu nhiên, FairSync và tách pool.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Liveness Failures &amp; Diagnostics</span>
<h2>Deadlock, livelock and starvation in Java: detect them in code and in a thread dump</h2>
<p class="lead">Correct synchronization prevents data corruption, yet a completely race-free Java service can still freeze at 0 % CPU, burn CPU accomplishing zero work, or silently starve one request while others fly past. These three <strong>liveness failures</strong> — deadlock, livelock, and starvation — behave very differently inside the JVM. In this lesson you will probe the exact blind spots of <code>ThreadMXBean.findDeadlockedThreads()</code> versus <code>findMonitorDeadlockedThreads()</code>, dissect a real <code>Found one Java-level deadlock</code> block from OpenJDK 21's <code>Thread.print -l</code>, implement the <code>identityHashCode</code> + <code>TIE_LOCK</code> tie-breaker pattern, inspect OpenJDK 21's <code>tryLock()</code> barging nuance, reproduce a pure-Java livelock, and expose both unfair-lock starvation and invisible nested thread-pool starvation.</p>

<div class="callout ok">
<p>↪ Already covered on this site: <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1 — Deadlock</a> already taught the four Coffman conditions, wait-for graphs, <code>gdb</code>, locking by smaller <code>id</code>, timed <code>tryLock(2 ms)</code> with random backoff (including the 5,000-op cost benchmark), and warned that <code>identityHashCode</code> can collide; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">OS 6.2 — Livelock, starvation and priority inversion</a> covered C livelock/rwlock starvation and the 1997 Mars Pathfinder incident; and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a> practiced basic lock ordering. We do not re-teach those basics here — this lesson goes straight into JVM-specific detection APIs and their blind spots, <code>ReentrantLock</code> / <code>ReentrantReadWriteLock</code> / <code>StampedLock</code> internals, the <code>TIE_LOCK</code> pattern, <code>tryLock()</code> barging, pure-Java livelock, OpenJDK 21 AQS fairness source code, and thread-pool starvation deadlocks.</p>
</div>

<h3>1. Three liveness failures inside the JVM — and what HotSpot can and cannot detect</h3>
<p>Think of three different ways a busy bank branch grinds to a halt even though every teller follows security rules:</p>
<ul>
<li><strong>Deadlock:</strong> Two delivery trucks meet head-on in the middle of a single-lane bridge, turn off their engines, and wait for the other to back up. Zero fuel burned (~0 % CPU), zero progress forever.</li>
<li><strong>Livelock:</strong> Two polite colleagues meet in a narrow hallway and keep stepping to the exact same side at the exact same beat — left, right, left, right. Both are constantly moving (CPU stays busy), yet neither gets past the other.</li>
<li><strong>Starvation:</strong> A customer stands properly in line, but regular VIP customers keep cutting straight to the counter the moment a teller finishes. The branch looks healthy on aggregate throughput graphs, while that one unlucky thread waits orders of magnitude longer (or forever).</li>
</ul>

<table>
<thead>
<tr><th>Failure type</th><th>Typical <code>Thread.State</code></th><th>CPU usage</th><th>Detected by <code>jstack</code> / <code>ThreadMXBean</code>?</th><th>Production symptom</th></tr>
</thead>
<tbody>
<tr><td><strong>Deadlock</strong> (monitor / <code>ReentrantLock</code>)</td><td><code>BLOCKED</code> (<code>synchronized</code>) or <code>WAITING (parking)</code> (<code>ReentrantLock</code>; <code>TIMED_WAITING</code> if timed)</td><td>≈ 0 % on stuck threads</td><td><strong>Yes</strong> (with <code>findDeadlockedThreads()</code> &amp; <code>Thread.print -l</code>)</td><td>Requests hang until HTTP timeout; CPU graph drops flat</td></tr>
<tr><td><strong>Invisible deadlock</strong> (<code>StampedLock</code>, <code>Semaphore</code>, RW read-lock, nested pool)</td><td><code>WAITING (parking)</code> or <code>TIMED_WAITING</code></td><td>≈ 0 % on stuck threads</td><td><strong>No</strong> — both APIs return <code>null</code></td><td>Service hangs identically to deadlock, yet dump reports 0 deadlocks</td></tr>
<tr><td><strong>Livelock</strong> (retry / polite backoff loop)</td><td><code>RUNNABLE</code> (tight retry loop) or flickering with <code>TIMED_WAITING</code> (short sleep)</td><td>High (up to ~100 % per thread in a real spin-retry loop)</td><td><strong>No</strong></td><td>High CPU and retry logs, near-zero completed business transactions</td></tr>
<tr><td><strong>Starvation</strong> (unfair lock / saturated pool)</td><td><code>WAITING (parking)</code> or queued in <code>BlockingQueue</code></td><td>Normal or high on other threads</td><td><strong>No</strong></td><td>p50 latency looks normal while p99 / max latency spikes severely</td></tr>
</tbody>
</table>

<p>Now inspect the single most important Java Core distinction for 3–4 year backend interviews: <strong>HotSpot's deadlock detector only builds edges for locks that record an explicit owner thread.</strong> OpenJDK exposes two methods on <code>java.lang.management.ThreadMXBean</code>:</p>
<ul>
<li><code>findMonitorDeadlockedThreads()</code> (Java 5): scans <strong>only</strong> intrinsic object monitors (<code>synchronized</code>). If a cycle involves <code>ReentrantLock</code> or mixes <code>synchronized</code> with <code>ReentrantLock</code>, it returns <code>null</code>!</li>
<li><code>findDeadlockedThreads()</code> (Java 6+): scans both intrinsic monitors <strong>and</strong> <em>ownable synchronizers</em> — locks whose internal synchronizer extends <code>java.util.concurrent.locks.AbstractOwnableSynchronizer</code> (such as <code>ReentrantLock</code> and <code>ReentrantReadWriteLock</code>'s write lock, where <code>setExclusiveOwnerThread(current)</code> records who holds the lock).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · synchronized monitor</span><span class="lz-v">JVM tracks owner inside HotSpot's <code>ObjectMonitor</code>. Visible to <strong>both</strong> <code>findMonitorDeadlockedThreads()</code> and <code>findDeadlockedThreads()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · AbstractOwnableSynchronizer</span><span class="lz-v"><code>ReentrantLock</code> and <code>ReentrantReadWriteLock</code>'s <strong>write lock</strong> extend AQS → <code>AbstractOwnableSynchronizer</code> (<code>AbstractQueuedSynchronizer.java</code> line 305) and call <code>setExclusiveOwnerThread(current)</code>. Visible to <strong>only</strong> <code>findDeadlockedThreads()</code> and <code>jcmd Thread.print -l</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Mixed cycle</span><span class="lz-v">Thread A holds a monitor and waits on a <code>ReentrantLock</code>; Thread B holds that <code>ReentrantLock</code> and waits on the monitor. <code>findMonitorDeadlockedThreads()</code> misses it; <code>findDeadlockedThreads()</code> catches it.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Non-ownable &amp; shared waits</span><span class="lz-v"><code>StampedLock</code> (<code>StampedLock.java</code> line 242 — does <strong>not</strong> extend <code>AbstractOwnableSynchronizer</code>), <code>Semaphore</code>, <code>CountDownLatch</code>, <code>Future.get()</code> in a thread pool, and <strong><code>ReentrantReadWriteLock</code>'s read lock</strong>! Because a shared read lock only increments the upper 16 bits of AQS <code>state</code> plus per-thread <code>ThreadLocal</code> hold counts (it never sets <code>exclusiveOwnerThread</code>), HotSpot does not track which thread holds the read lock. Consequently, both a <strong>lock-upgrade deadlock</strong> (a thread holding <code>readLock()</code> then requesting <code>writeLock()</code>) and a <strong>writer-waiting-on-reader</strong> cycle are complete <strong>blind spots</strong>: both JVM detectors return <code>null</code>.</span></div>
</div>

<h4>Run it live — prove all four cases with <code>ThreadMXBean</code> on JDK 21</h4>
<p>Instead of guessing from memory, run <code>01-threadmxbean-blindspots.java</code> across all four cases (<code>sync</code>, <code>reentrant</code>, <code>mixed</code>, and <code>stamped</code>). Notice we use daemon threads plus <code>System.exit(0)</code> after 150 ms so the demo never hangs your terminal:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java</span>
static void inspect(String label) {
    ThreadMXBean mx = ManagementFactory.getThreadMXBean();
    long[] monitorOnly = mx.findMonitorDeadlockedThreads();
    long[] fullCheck = mx.findDeadlockedThreads();

    System.out.println("=== Case: " + label + " ===");
    System.out.println("findMonitorDeadlockedThreads(): "
            + (monitorOnly == null ? "null (0 detected)" : monitorOnly.length + " thread(s)"));
    System.out.println("findDeadlockedThreads():        "
            + (fullCheck == null ? "null (0 detected)" : fullCheck.length + " thread(s)"));

    if (fullCheck != null) {
        ThreadInfo[] infos = mx.getThreadInfo(fullCheck, true, true);
        for (ThreadInfo ti : infos) {
            System.out.printf("  -&gt; %-24s state=%-8s waitingFor=%s ownedBy=%s (monitors=%d, ownableSyncs=%d)%n",
                    ti.getThreadName(), ti.getThreadState(), ti.getLockName(), ti.getLockOwnerName(),
                    ti.getLockedMonitors().length, ti.getLockedSynchronizers().length);
        }
    }
}</code></pre>
<p>Run all four modes on JDK 21 (single run on author's machine: JDK 21.0.9, macOS arm64, 10 cores — object identity hashes will differ on your machine):</p>
<pre><code class="language-bash">for m in sync reentrant mixed stamped; do
  java chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java $m
done</code></pre>
<div class="out">=== Case: sync ===
findMonitorDeadlockedThreads(): 2 thread(s)
findDeadlockedThreads():        2 thread(s)
  -&gt; sync-hn-to-hcm           state=BLOCKED  waitingFor=java.lang.Object@ed7f8b4 ownedBy=sync-hcm-to-hn (monitors=1, ownableSyncs=0)
  -&gt; sync-hcm-to-hn           state=BLOCKED  waitingFor=java.lang.Object@10aa41f2 ownedBy=sync-hn-to-hcm (monitors=1, ownableSyncs=0)
=== Case: reentrant ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        2 thread(s)
  -&gt; rlock-hn-to-hcm          state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@ed7f8b4 ownedBy=rlock-hcm-to-hn (monitors=0, ownableSyncs=1)
  -&gt; rlock-hcm-to-hn          state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@3af9c5b7 ownedBy=rlock-hn-to-hcm (monitors=0, ownableSyncs=1)
=== Case: mixed ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        2 thread(s)
  -&gt; mixed-monitor-then-lock  state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@4c309d4d ownedBy=mixed-lock-then-monitor (monitors=1, ownableSyncs=0)
  -&gt; mixed-lock-then-monitor  state=BLOCKED  waitingFor=java.lang.Object@3af9c5b7 ownedBy=mixed-monitor-then-lock (monitors=0, ownableSyncs=1)
=== Case: stamped ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        null (0 detected)
  -&gt; [BLIND SPOT] stamped-1      state=WAITING  waitingFor=java.util.concurrent.locks.StampedLock@37271612 ownedBy=null
  -&gt; [BLIND SPOT] stamped-2      state=WAITING  waitingFor=java.util.concurrent.locks.StampedLock@ed7f8b4 ownedBy=null</div>
<p>Study every single line of that output:</p>
<ol>
<li>In <code>reentrant</code> and <code>mixed</code>, <code>findMonitorDeadlockedThreads()</code> returned <strong><code>null</code></strong>! Any legacy monitoring agent still calling <code>findMonitorDeadlockedThreads()</code> is blind to <code>ReentrantLock</code> deadlocks.</li>
<li>Notice the <code>Thread.State</code>: <code>synchronized</code> puts blocked threads into <strong><code>BLOCKED</code></strong>, whereas <code>ReentrantLock</code> parks them via <code>LockSupport.park</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Lesson 8.4</a>), putting them into <strong><code>WAITING</code></strong>! Never assume "no <code>BLOCKED</code> threads means no deadlock."</li>
<li>In <code>stamped</code>, both threads are deadlocked forever on two <code>StampedLock.writeLock()</code> calls, yet <code>ownedBy=null</code> and <strong>both</strong> detectors report <code>null</code> — because <code>StampedLock</code> uses a numeric stamp (<code>long</code>) rather than thread ownership (<code>StampedLock.java</code> line 242 does not extend <code>AbstractOwnableSynchronizer</code>).</li>
</ol>

<h3>2. Dissecting <code>Found one Java-level deadlock</code> in a thread dump</h3>
<p>When a Java service freezes in production, you do not have an interactive debugger attached — your primary X-ray is a thread dump via <code>jcmd &lt;pid&gt; Thread.print -l</code> (or <code>jstack -l &lt;pid&gt;</code>). The <code>-l</code> flag is critical: it asks HotSpot to include the <strong><code>Locked ownable synchronizers:</code></strong> section for every thread, which exposes which <code>ReentrantLock</code> each thread holds.</p>
<p>Imagine our capstone cache server <strong>CTCache</strong> rebalancing keys between two shards (<code>shard-hn</code> and <code>shard-hcm</code>), each guarded by a <code>ReentrantLock</code>. One background thread migrates keys <code>hn → hcm</code> while another migrates <code>hcm → hn</code>, each locking <code>from.lock</code> before <code>to.lock</code>. Demo <code>02-dump-reentrant-deadlock.java</code> reproduces this exact deadlock and triggers HotSpot's internal <code>DiagnosticCommand.threadPrint("-l")</code> — the exact same JVM command executed by <code>jcmd &lt;pid&gt; Thread.print -l</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</span>
static void migrateNaive(CacheShard from, CacheShard to, CountDownLatch gate) {
    from.lock.lock();
    try {
        gate.countDown();
        gate.await(); <span class="tok-comment">// force both threads to hold their first lock simultaneously</span>
        to.lock.lock(); <span class="tok-comment">// line 25: deadlocks here!</span>
        try {
            from.entries--;
            to.entries++;
        } finally {
            to.lock.unlock();
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        from.lock.unlock();
    }
}</code></pre>
<p>Run <code>java chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</code> (output trimmed with <code>…</code> to show the two thread blocks and the deadlock summary at the bottom):</p>
<div class="out">"rebalance-hn-to-hcm" #28 [41987] daemon prio=5 os_prio=31 cpu=0.09ms elapsed=0.23s tid=0x00000078a6aaf100 nid=41987 waiting on condition  [0x00000001724fa000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
	at java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(java.base@21.0.9/AbstractQueuedSynchronizer.java:788)
	at java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(java.base@21.0.9/AbstractQueuedSynchronizer.java:1024)
	at java.util.concurrent.locks.ReentrantLock$Sync.lock(java.base@21.0.9/ReentrantLock.java:153)
	at java.util.concurrent.locks.ReentrantLock.lock(java.base@21.0.9/ReentrantLock.java:322)
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
   Locked ownable synchronizers:
	- &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)

"rebalance-hcm-to-hn" #29 [33795] daemon prio=5 os_prio=31 cpu=0.07ms elapsed=0.23s tid=0x00000078a6aaf800 nid=33795 waiting on condition  [0x0000000172706000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
   Locked ownable synchronizers:
	- &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
Found one Java-level deadlock:
=============================
"rebalance-hn-to-hcm":
  waiting for ownable synchronizer 0x000000720aac0d28, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "rebalance-hcm-to-hn"

"rebalance-hcm-to-hn":
  waiting for ownable synchronizer 0x000000720aac0ca0, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "rebalance-hn-to-hcm"

Java stack information for the threads listed above:
===================================================
"rebalance-hn-to-hcm":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
"rebalance-hcm-to-hn":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
Found 1 deadlock.</div>

<p>Read the hex addresses like a detective — every clue clicks into place in under 30 seconds:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Jump to the bottom</span><span class="lz-d">Search the dump for <code>Found one Java-level deadlock</code>. If present, HotSpot has already solved the wait-for cycle for you.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read lock type</span><span class="lz-d"><code>waiting to lock monitor</code> = <code>synchronized</code>; <code>waiting for ownable synchronizer</code> = <code>ReentrantLock</code> / <code>ReentrantReadWriteLock</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Match hex IDs</span><span class="lz-d"><code>rebalance-hn-to-hcm</code> parks on <code>0x000000720aac<strong>0d28</strong></code> while holding <code>0x000000720aac<strong>0ca0</strong></code> under <code>Locked ownable synchronizers</code> — the exact reverse of <code>rebalance-hcm-to-hn</code> (see the 2-row cross-table below).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pinpoint source lines</span><span class="lz-d">Walk down the stack past <code>LockSupport</code>/<code>AQS</code> to your own package: <code>DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">If no summary appears</span><span class="lz-d">Never conclude "no deadlock." Group all <code>WAITING</code> / <code>TIMED_WAITING</code> pool workers by top application frame to spot <code>StampedLock</code>, <code>Semaphore</code>, <code>ReentrantReadWriteLock</code> read locks, or <code>FutureTask.awaitDone</code> starvation.</span></div>
</div>

<table>
<thead>
<tr><th>Thread</th><th>Holding (<code>Locked ownable synchronizers</code>)</th><th>Waiting for (<code>parking to wait for</code>)</th></tr>
</thead>
<tbody>
<tr><td><code>rebalance-hn-to-hcm</code></td><td><code>0x000000720aac<strong>0ca0</strong></code> (<code>shard-hn</code>)</td><td><code>0x000000720aac<strong>0d28</strong></code> (<code>shard-hcm</code>)</td></tr>
<tr><td><code>rebalance-hcm-to-hn</code></td><td><code>0x000000720aac<strong>0d28</strong></code> (<code>shard-hcm</code>)</td><td><code>0x000000720aac<strong>0ca0</strong></code> (<code>shard-hn</code>)</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Alien method calls inside a lock create hidden cross-class deadlocks.</strong> In real Spring Boot or Java core codebases, deadlocks rarely sit inside one 10-line method. Instead, <code>OrderRegistry</code> acquires <code>registryLock</code> and calls <code>auditNotifier.record(order)</code> (an <em>alien method</em> — external code whose locking behavior you do not control), while another thread inside <code>AuditNotifier</code> acquires <code>auditLock</code> and calls <code>orderRegistry.lookup(id)</code>. Neither class looks buggy in isolation! Fix it with <strong>open calls</strong>: copy or update state inside the lock, <strong>release the lock</strong>, and only then invoke external callbacks, Spring beans, or network I/O.</p></div>

<h3>3. Prevention (1): quick recap of lock ordering — and deep dive into the <code>TIE_LOCK</code> pattern</h3>
<p>In <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1 — Deadlock</a> we already covered locking the smaller immutable <code>id</code> first (0 retries, zero circular wait) and benchmarked it against timed <code>tryLock(2 ms)</code> + random backoff (which is significantly slower whenever collisions trigger timeouts and retries). Rule of thumb: use global ordering by unique immutable <code>id</code> whenever all locks are known up front, and save timed <code>tryLock</code> for cross-layer dynamic locking or strict SLA timeouts (revisit <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a> for the full <code>id</code>-ordering code and cost comparison).</p>

<p><strong>Now for the Java-specific follow-up interviewers love:</strong> <em>"What if the two dynamic objects have no unique business <code>id</code>?"</em> OS 6.1 warned that <code>System.identityHashCode(obj)</code> returns a 32-bit <code>int</code> and can collide across two distinct objects in a large heap. If you naively write <code>if (h1 &lt;= h2)</code>, then on <code>h1 == h2</code>, Thread 1 calling <code>move(A, B)</code> locks <code>A → B</code> while Thread 2 calling <code>move(B, A)</code> locks <code>B → A</code> — deadlock returns!</p>
<p>The textbook fix (from <em>Java Concurrency in Practice</em>) adds a third branch guarded by a single shared <strong>tie-breaker lock</strong> (<code>private static final Object TIE_LOCK = new Object()</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-1-deadlock-livelock/03-lock-ordering-and-trylock.java</span>
if (fromHash &lt; toHash) {
    synchronized (from) {
        synchronized (to) { from.entries--; to.entries++; }
    }
} else if (fromHash &gt; toHash) {
    synchronized (to) {
        synchronized (from) { from.entries--; to.entries++; }
    }
} else {
    <span class="tok-comment">// Rare hash collision: serialize both threads through TIE_LOCK first!</span>
    synchronized (TIE_LOCK) {
        synchronized (from) {
            synchronized (to) { from.entries--; to.entries++; }
        }
    }
}</code></pre>
<p>Because <code>TIE_LOCK</code> is only entered on the rare event of a 32-bit identity-hash collision, normal operations run with zero global bottleneck, while collisions are safely serialized so no two colliding pairs can ever interleave in opposite order. Even better: whenever you control the class design, give each entity a unique immutable <code>long id</code> (or <code>AtomicLong</code> sequence) and skip <code>identityHashCode</code> altogether.</p>

<h4>Run it live — prove <code>TIE_LOCK</code> holds under a forced 100 % hash collision</h4>
<p>Demo <code>03-lock-ordering-and-trylock.java</code> runs 10,000 opposite-direction moves between <code>shard-hn</code> and <code>shard-hcm</code> (5,000 each way) across both the normal <code>identityHashCode</code> path and a forced hash-collision path (<code>42 == 42</code>) so you can verify <code>TIE_LOCK</code> prevents deadlock and preserves <code>sum = 200,000</code> (single run on author's machine: JDK 21.0.9, macOS arm64, 10 cores — timings will vary):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/03-lock-ordering-and-trylock.java</code></pre>
<div class="out">Testing identityHashCode + TIE_LOCK (10000 opposite-direction moves):
1. Normal identityHashCode         | time=  48.2 ms | hn=100000 hcm=100000 sum=200000 | tieHits=0
2. Forced hash collision (42==42)  | time=  53.9 ms | hn=100000 hcm=100000 sum=200000 | tieHits=10000</div>
<p>Even when 100 % of moves collide on the exact same hash (<code>tieHits=10000</code>), <code>TIE_LOCK</code> serializes the colliding pair cleanly with <strong>0 deadlocks</strong> and the exact invariant <code>sum = 200,000</code>.</p>

<h3>4. Prevention (2): <code>tryLock()</code> barging internals — and reproducing pure-Java livelock</h3>
<p>How does <code>ReentrantLock.tryLock</code> actually work inside OpenJDK 21? Quick recap from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Lesson 8.4</a>: inside AQS, <code>state == 0</code> means the lock is free; <code>compareAndSetState(0, 1)</code> atomically flips <code>0 → 1</code> via CAS to claim the lock, and <code>setExclusiveOwnerThread(current)</code> records the owning thread (the exact owner field read by <code>findDeadlockedThreads()</code> in Section 1). Now check <code>ngu-canh/jdk-src/ReentrantLock.java</code> (lines 125–140, 165–169, and 401–403):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from OpenJDK 21: ngu-canh/jdk-src/ReentrantLock.java (lines 125-140, 165-169, 401-403)</span>
final boolean tryLock() {
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) {      <span class="tok-comment">// NO queue check — bargains even on FairSync!</span>
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

final boolean tryLockNanos(long nanos) throws InterruptedException {
    if (Thread.interrupted())
        throw new InterruptedException();
    return initialTryLock() || tryAcquireNanos(1, nanos); <span class="tok-comment">// honors FairSync!</span>
}</code></pre>
<p>Notice a subtle JDK detail right in the source: untimed <code>lock.tryLock()</code> calls <code>Sync.tryLock()</code> directly and <strong>ignores fairness</strong> (it barges ahead of waiting threads even if you constructed <code>new ReentrantLock(true)</code>). By contrast, timed <code>lock.tryLock(timeout, unit)</code> calls <code>tryLockNanos</code> → <code>initialTryLock()</code>, which respects <code>FairSync</code> and responds to interruption (if you want a fair zero-wait try, Javadoc line 388 explicitly recommends <code>lock.tryLock(0, TimeUnit.SECONDS)</code>).</p>

<p>Now ask the crucial "what if" question: <strong>what happens if two threads use <code>tryLock()</code> to avoid deadlock, always politely release their first lock when the second fails, and retry at the exact same cadence?</strong> You have traded deadlock for <strong>livelock</strong>!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Livelock beat 1</span><span class="lz-t">Both grab lock 1</span><span class="lz-d"><code>worker-alpha</code> grabs <code>cacheLock</code>; <code>worker-beta</code> grabs <code>walLock</code> at the same instant.</span></div>
<div class="lz-step"><span class="lz-k">Livelock beat 2</span><span class="lz-t">Both fail <code>tryLock()</code></span><span class="lz-d">Alpha fails on <code>walLock</code>; Beta fails on <code>cacheLock</code>. Neither blocks — both stay <code>RUNNABLE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Livelock beat 3</span><span class="lz-t">Both yield together</span><span class="lz-d">Both unlock and loop immediately in lockstep → 100 % symmetric retry storm, 0 work finished.</span></div>
<div class="lz-step"><span class="lz-k">Jitter fix</span><span class="lz-t">Break symmetry</span><span class="lz-d">Each thread adds random backoff (<code>ThreadLocalRandom</code>) or yields a random beat; one acquires both locks and finishes.</span></div>
</div>

<h4>Run it live — reproduce a 100 % deterministic Java livelock and break it with randomness</h4>
<p>In <code>04-java-livelock-repro.java</code>, two workers (<code>worker-alpha</code> and <code>worker-beta</code>) need both <code>cacheLock</code> and <code>walLock</code>. A <code>CyclicBarrier(2)</code> forces lockstep timing so you can watch pure livelock happen on demand, while <code>ThreadMXBean.getCurrentThreadCpuTime()</code> measures real CPU burned during the stall:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</span>
boolean acquiredFirst = !skipNext &amp;&amp; first.tryLock();
skipNext = false;
step.await(); <span class="tok-comment">// phase 1: both threads hold (or yielded) their first lock</span>

boolean acquiredSecond = acquiredFirst &amp;&amp; second.tryLock();
step.await(); <span class="tok-comment">// phase 2: neither releases first lock until peer checked second</span>

if (acquiredFirst) {
    try {
        if (acquiredSecond) {
            try { completed.incrementAndGet(); } finally { second.unlock(); }
        } else {
            wastedRetries.incrementAndGet();
            if (withJitter &amp;&amp; ThreadLocalRandom.current().nextBoolean()) {
                skipNext = true; <span class="tok-comment">// coin flip breaks lockstep symmetry</span>
            }
        }
    } finally { first.unlock(); }
}</code></pre>
<p>Run it on JDK 21 (single run on author's machine: JDK 21.0.9, macOS arm64, 10 cores — timings will vary):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</code></pre>
<div class="out">Reproducing Java livelock vs symmetry-breaking jitter:
1. Lockstep livelock   | rounds=50000 | completed=     0 | wastedRetries=100000 | wall= 364.4 ms | threadCpu= 374.4 ms
2. Random yield        | rounds=50000 | completed= 14215 | wastedRetries= 57164 | wall= 321.5 ms | threadCpu= 326.7 ms</div>
<p>Look at row 1: <strong>0 completed tasks</strong>, <strong>100,000 wasted lock-and-yield retries</strong>, and <strong>combined CPU across both threads (374.4 ms) ≈ wall time (364.4 ms)</strong> — meaning each thread used ~51 % of one core while producing zero output. Note why: this demo is a <em>simulated</em> lockstep livelock paced by calling <code>CyclicBarrier.await()</code> three times per round so it reproduces 100 % reliably; because threads park at the barrier, a thread dump of this demo will often show <code>WAITING</code> at <code>CyclicBarrier</code>. A <strong>real production livelock</strong> uses a tight self-spinning <code>tryLock()</code> / retry loop with no barrier — and <em>that</em> is the kind that stays <code>RUNNABLE</code> and burns ~100 % CPU per thread! Adding a random coin flip in row 2 raises completed work from <strong>0</strong> to <strong>14,215 tasks</strong> (~28 % of the 50,000 fixed rounds, still with 57,164 wasted retries — wall times across fixed rounds are not directly comparable because skipped/failed rounds do less work than completed ones). Notice the key takeaway: random jitter <strong>improves the progress rate</strong> rather than strictly guaranteeing every attempt succeeds, so in production always pair <code>tryLock</code> loops with <strong>bounded retries + exponential backoff with random jitter</strong> (using <code>ThreadLocalRandom</code> — never shared <code>new Random()</code>, which contends on an internal <code>AtomicLong</code> seed!).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Poison Message" livelock in Spring / Kafka / RabbitMQ consumers.</strong> Livelock in backend services is not limited to <code>tryLock()</code>. Suppose a message consumer pulls a malformed JSON event, throws an exception, and rejects the message with <code>requeue = true</code> (no backoff, no max-retry limit, no Dead-Letter Queue). The broker puts the exact same message right back at the head of the queue; the consumer reads it again milliseconds later, fails again, requeues again — forever. CPU spikes, logs fill disk, and every valid message behind it is completely stalled. Always enforce a bounded retry count, exponential backoff with jitter, and a Dead-Letter Queue (DLQ).</p></div>

<h3>5. Starvation in Java: unfair locks (<code>NonfairSync</code>) and nested thread-pool starvation</h3>
<p>Starvation in Java backends hits hardest in two places: <strong>lock unfairness inside AQS</strong> and <strong>thread-pool starvation deadlocks</strong>.</p>

<h4>5A. Why <code>new ReentrantLock()</code> is unfair by default — straight from OpenJDK 21 source</h4>
<p>Open <code>ngu-canh/jdk-src/ReentrantLock.java</code> (lines 220–287) and <code>ngu-canh/jdk-src/AbstractQueuedSynchronizer.java</code> (lines 1318–1325) side by side:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from OpenJDK 21: ReentrantLock.java (lines 220-287) &amp; AbstractQueuedSynchronizer.java (lines 1318-1325)</span>
static final class NonfairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        if (compareAndSetState(0, 1)) { <span class="tok-comment">// FIRST ATTEMPT IS UNGUARDED — barges ahead of queued waiters!</span>
            setExclusiveOwnerThread(current);
            return true;
        }
        ...
    }
}

static final class FairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        int c = getState();
        if (c == 0) {
            if (!hasQueuedThreads() &amp;&amp; compareAndSetState(0, 1)) { <span class="tok-comment">// yields if ANY waiter is queued</span>
                setExclusiveOwnerThread(current);
                return true;
            }
        }
        ...
    }
    protected final boolean tryAcquire(int acquires) {
        if (getState() == 0 &amp;&amp; !hasQueuedPredecessors() &amp;&amp;
            compareAndSetState(0, acquires)) {
            setExclusiveOwnerThread(Thread.currentThread());
            return true;
        }
        return false;
    }
}

<span class="tok-comment">// In AbstractQueuedSynchronizer.java (line 1318): checks if another thread is strictly ahead in the CLH queue</span>
public final boolean hasQueuedPredecessors() {
    Thread first = null; Node h, s;
    if ((h = head) != null &amp;&amp; ((s = h.next) == null ||
                               (first = s.waiter) == null ||
                               s.prev == null))
        first = getFirstQueuedThread();
    return first != null &amp;&amp; first != Thread.currentThread();
}</code></pre>
<p>Trace what happens when Thread A releases a <code>NonfairSync</code> lock while Thread B is parked at the head of the AQS wait queue: Thread A calls <code>unlock()</code>, which unparks Thread B (requiring an OS wake-up and context switch taking microseconds). During those exact microseconds, Thread A — still hot on the CPU core — loops around, calls <code>lock()</code> → <code>NonfairSync.initialTryLock()</code> → executes <code>compareAndSetState(0, 1)</code> immediately, and <strong>steals the lock back</strong> before Thread B even finishes waking up! That barging boosts aggregate throughput (fewer context switches, warmer L1 CPU cache), which is why Doug Lea made <code>NonfairSync</code> the default. The dark side: under sustained contention, unlucky threads get starved with massive tail waits.</p>

<p><strong>Measure both sides live</strong> with <code>05-unfair-vs-fair-starvation.java</code> (8 contending threads, 400 ms window, single run on author's machine: JDK 21.0.9, macOS arm64, 10 cores — your numbers will vary):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/05-unfair-vs-fair-starvation.java</code></pre>
<div class="out">=== Warm-up (ignored) ===
Per-thread acquisitions: [15791, 14761, 17533, 13577, 14423, 12129, 12115, 9885]
Total=110,214 | min=9,885 | max=17,533 | max/min=1.77x | worstSingleWait=15.93 ms
--- Measured runs (400 ms, 8 contending threads) ---
=== NonfairSync (default: new ReentrantLock(false)) ===
Per-thread acquisitions: [11229, 17610, 14740, 11531, 13532, 18568, 13522, 20759]
Total=121,491 | min=11,229 | max=20,759 | max/min=1.85x | worstSingleWait=44.53 ms
=== FairSync    (fair:    new ReentrantLock(true)) ===
Per-thread acquisitions: [10380, 10379, 10379, 10379, 10379, 10379, 10378, 10380]
Total=83,033 | min=10,378 | max=10,380 | max/min=1.00x | worstSingleWait=0.24 ms</div>
<p>Read those numbers carefully — they capture the exact engineering trade-off interviewers want to hear:</p>
<ul>
<li><strong>Throughput:</strong> <code>NonfairSync</code> completed <strong>121,491</strong> critical sections versus <strong>83,033</strong> for <code>FairSync</code> (fairness reduced total throughput by ~31.7 % in this run because every handoff had to wake the next queued thread).</li>
<li><strong>Starvation / Tail latency:</strong> Under <code>NonfairSync</code>, the luckiest thread got nearly double the turns of the unluckiest (<code>20,759</code> vs <code>11,229</code>, ratio <code>1.85x</code>) and one thread waited <strong>44.53 ms</strong> for a critical section lasting only a few microseconds! Under <code>FairSync</code>, every single thread got <code>10,378–10,380</code> turns (ratio <code>1.00x</code>) and the worst single wait collapsed to <strong>0.24 ms</strong>!</li>
</ul>
<p><em>Measurement note:</em> These exact numbers (121k vs 83k acquisitions; 44.53 ms vs 0.24 ms worst wait) come from a single run on a 10-core machine. Re-running on another machine or at another moment will fluctuate with OS scheduling and core count — only the directional trend (higher aggregate throughput for <code>NonfairSync</code> vs much tighter tail-wait variance for <code>FairSync</code>) is reliable.</p>
<p>Rule of thumb: keep default <code>NonfairSync</code> for short, low-contention critical sections; switch to <code>new ReentrantLock(true)</code> only when hold times are long relative to context-switch cost or strict p99 fairness matters more than peak throughput.</p>

<h4>5B. Nested thread-pool starvation deadlock — the "deadlock" that <code>jstack</code> will NEVER flag</h4>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Lesson 9.3</a> we saw nested <code>CompletableFuture.join()</code> hang a fixed pool. The exact same catastrophe happens with plain <code>ExecutorService.submit()</code> + <code>Future.get()</code>: suppose a 2-thread <code>ThreadPoolExecutor</code> runs two parent tasks, and each parent submits a child task to <strong>that exact same pool</strong> and blocks on <code>child.get()</code>. Both worker threads are occupied by parents waiting for children; both children sit in the pool's <code>BlockingQueue</code> waiting for a free worker. Nobody holds a lock cycle, so <strong>neither <code>ThreadMXBean.findDeadlockedThreads()</code> nor <code>jcmd Thread.print -l</code> reports a deadlock!</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared-pool-1</code> &amp; <code>shared-pool-2</code> occupied by parent tasks</div><div class="lz-nsub">Both workers submit <code>child-1</code> and <code>child-2</code> into the same pool's queue and call <code>child.get()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Queue holds 2 runnable child tasks — 0 free workers</div><div class="lz-nsub">Both workers enter <code>WAITING (parking)</code> / <code>TIMED_WAITING</code> inside <code>FutureTask.awaitDone</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>ThreadMXBean</code> &amp; <code>jcmd Thread.print -l</code> say: 0 deadlocks!</div><div class="lz-nsub">No monitor or <code>AbstractOwnableSynchronizer</code> cycle exists — HotSpot's detector stays completely silent.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fix: Bulkhead pool isolation (<code>outerPool</code> → <code>innerPool</code>)</div><div class="lz-nsub">Parent tasks run on <code>outer-pool</code>; child tasks run on <code>inner-pool</code>. Even at 100 % outer saturation, inner workers stay free.</div></div></div>
</div>

<p>Run <code>06-nested-pool-starvation.java</code> to inspect the real <code>Thread.print -l</code> output while the pool is starved, then watch the bulkhead fix finish in under a millisecond (single run on author's machine: JDK 21.0.9, macOS arm64, 10 cores):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/06-nested-pool-starvation.java</code></pre>
<div class="out">=== Part A: Nested submit + Future.get() on SAME 2-thread pool ===
While both parents are stuck:
  activeWorkers=2, queuedChildTasks=2
  findDeadlockedThreads()=null
  Thread.print -l contains 'deadlock'? false
--- Relevant threads from Thread.print -l ---
"shared-pool-1" #28 [33795] daemon prio=5 os_prio=31 cpu=0.37ms elapsed=0.23s tid=0x000000758b0b8000 nid=33795 waiting on condition  [0x000000016ec06000]
   java.lang.Thread.State: TIMED_WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701fee91b0&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.parkNanos(java.base@21.0.9/LockSupport.java:269)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:497)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:203)
	at NestedPoolStarvation.parentTask(06-nested-pool-starvation.java:35)
…
"shared-pool-2" #29 [42243] daemon prio=5 os_prio=31 cpu=0.22ms elapsed=0.22s tid=0x000000758b0b8700 nid=42243 waiting on condition  [0x000000016ee12000]
   java.lang.Thread.State: TIMED_WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701ff11b80&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.parkNanos(java.base@21.0.9/LockSupport.java:269)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:497)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:203)
	at NestedPoolStarvation.parentTask(06-nested-pool-starvation.java:35)
…
  p1 result -&gt; TIMEOUT after 800 ms (starved waiting for child-1)
  p2 result -&gt; child-2 ran on shared-pool-1
=== Part B: Bulkhead fix (separate outerPool + innerPool) ===
  f1 result -&gt; child-1 ran on inner-pool-2
  f2 result -&gt; child-2 ran on inner-pool-1
  completed both in 0.8 ms</div>
<p>Look closely at two golden lessons inside that real output:</p>
<ol>
<li><code>findDeadlockedThreads()=null</code> and <code>Thread.print -l contains 'deadlock'? false</code> — yet every worker in <code>shared-pool</code> is parked on <code>FutureTask.awaitDone</code> while <code>queuedChildTasks=2</code>! On production, <strong>that exact stack signature</strong> (every pool thread sitting in <code>FutureTask.awaitDone</code> / <code>CompletableFuture.waitingGet</code> with a non-empty queue) is how you recognize thread-pool starvation deadlock.</li>
<li>Look carefully at <code>p2 result</code> at the end of Part A: both parents share the exact same 800 ms timeout and are only microseconds apart. Because the pool queue is FIFO, once <code>p1</code> times out and frees <code>shared-pool-1</code>, <code>shared-pool-1</code> drains <code>child-1</code> <strong>first</strong> (wasted work, since <code>p1</code> already walked away) and only then picks up <code>child-2</code>. Whether <code>p2</code> succeeds or also hits <code>TIMEOUT</code> is purely a timing race — re-running this demo can easily produce <code>TIMEOUT</code> for <strong>both</strong> <code>p1</code> and <code>p2</code>! The real lesson is that a timeout only releases the blocked thread (preventing an eternal hang as unbounded <code>child.get()</code> would cause); it does <strong>not</strong> guarantee queued child tasks will finish in time. The permanent architectural fix in Part B (separate <code>outerPool</code> and <code>innerPool</code>, or non-blocking <code>CompletableFuture.thenCompose</code>) completed both requests in <strong>0.8 ms</strong>.</li>
</ol>
<div class="callout warn">
<p><strong>Two more common Java pool/map starvation traps to watch for:</strong></p>
<ul>
<li><strong>Starving <code>ForkJoinPool.commonPool()</code> with blocking I/O:</strong> calling <code>CompletableFuture.supplyAsync(blockingIo)</code> without an explicit <code>Executor</code> runs on the shared JVM-wide <code>commonPool()</code> (sized to <code>cores - 1</code>), quickly pinning every worker and starving unrelated async pipelines and parallel streams across the entire JVM — always pass a dedicated I/O executor (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Lesson 9.3</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">Lesson 9.2</a>).</li>
<li><strong>Recursive <code>ConcurrentHashMap.computeIfAbsent(...)</code>:</strong> <code>computeIfAbsent</code> holds a <code>synchronized</code> bucket lock while executing its mapping function. Calling <code>computeIfAbsent</code> recursively on the same map inside that callback throws <code>IllegalStateException("Recursive update")</code> on JDK 9+ (and hung forever on JDK 8) when hitting the same bin — and if the callback blocks on another thread/pool task updating the same bin (or two threads touch two bins in opposite order), it triggers a bin-lock deadlock. Keep mapping callbacks short, pure, and non-blocking.</li>
</ul>
</div>

<h3>6. Comparing with Node.js — and the attacker's perspective (Liveness DoS)</h3>
<p>Coming from Node.js (<a href="/courses/nodejs">Node.js course</a>), you might think "Node's single-threaded event loop cannot deadlock." Half true, half dangerous! Node.js cannot suffer a JVM-style two-thread <code>synchronized</code> monitor cycle on JS objects, yet it hits the <strong>exact same three liveness shapes</strong> one layer up:</p>
<table>
<thead>
<tr><th>Liveness bug</th><th>Java multi-threaded backend</th><th>Node.js / Express equivalent</th></tr>
</thead>
<tbody>
<tr><td><strong>Deadlock</strong></td><td>Opposite-order <code>synchronized</code> / <code>ReentrantLock</code>; HikariCP pool exhaustion</td><td>Circular <code>await</code> on two <code>Promise</code>s or async mutexes; opposite-order PostgreSQL row locks; exhausted <code>pg.Pool</code> when a handler holds 1 connection while awaiting a 2nd</td></tr>
<tr><td><strong>Livelock</strong></td><td>Symmetric <code>tryLock()</code> retry without jitter; Kafka/RabbitMQ poison-message requeue loop</td><td>Retry middleware with fixed delay hammering a recovering DB (thundering herd); infinite recursive <code>Promise</code> retry without cap</td></tr>
<tr><td><strong>Starvation</strong></td><td>Unfair <code>ReentrantLock</code> barging; nested <code>ThreadPoolExecutor</code> starvation</td><td>CPU-bound synchronous loop or recursive <code>process.nextTick()</code> starving the entire libuv I/O &amp; timer phase (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">OS 3.5</a>)</td></tr>
</tbody>
</table>

<h4>How attackers exploit liveness failures (Application-level DoS)</h4>
<p>A sophisticated attacker does not need gigabits of bandwidth to take down a Java backend if they discover a liveness flaw:</p>
<ul>
<li><strong>Triggering deliberate deadlocks at 0 % CPU:</strong> If an API endpoint locks two user-chosen resources in request order (e.g., <code>POST /transfer?from=A&amp;to=B</code> or merging two workspaces/carts), sending paired concurrent requests <code>(A, B)</code> and <code>(B, A)</code> repeatedly can lock up Tomcat's entire worker pool while CPU stays near 0 % — so CPU-based autoscalers never even trigger!</li>
<li><strong>Starving pools via nested work or poison payloads:</strong> Sending requests that trigger nested blocking pool calls (or malformed payloads into a consumer without a retry cap/DLQ) monopolizes every worker thread so legitimate users see endless 504 Gateway Timeouts.</li>
</ul>
<p><strong>Four mandatory defenses:</strong> (1) enforce global lock ordering by immutable ID on every multi-resource operation; (2) never call unbounded <code>lock()</code> or <code>Future.get()</code> on user-facing paths — use bounded timeouts with jittered retry caps; (3) isolate independent workloads with bulkhead thread pools and bounded queues (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Lesson 9.1</a>); (4) alert on HTTP p99 latency, active worker-thread saturation, and <code>BLOCKED</code> thread counts — never rely solely on CPU alerts.</p>

<h3>7. How companies handle this in production (and connecting to CTCache)</h3>
<p>Senior Java teams prevent liveness bugs long before production and keep a crisp playbook when an incident does happen:</p>
<ul>
<li><strong>PR review checklist:</strong> (1) Every multi-lock critical section must document its lock acquisition order in code comments; (2) <strong>Open Calls rule</strong> — never invoke external HTTP calls, SQL queries, or injected Spring beans while holding a JVM lock; (3) ban parameterless <code>Future.get()</code> and <code>CompletableFuture.join()</code> on request threads without a timeout; (4) name every custom thread pool with a descriptive <code>ThreadFactory</code> prefix (<code>order-outer-</code>, <code>payment-inner-</code>) because anonymous <code>pool-4-thread-17</code> ruins incident triage.</li>
<li><strong>Production watchdog with <code>ThreadMXBean</code>:</strong> Teams expose thread-state gauges (<code>jvm.threads.states</code> in Micrometer / Spring Boot Actuator) and sometimes schedule a lightweight health check calling <code>findDeadlockedThreads()</code> every 30–60 seconds to emit a critical alert (or mark Kubernetes readiness unhealthy). <strong>Important caveat:</strong> <code>findDeadlockedThreads()</code> triggers a JVM safepoint pause to inspect thread stacks and lock ownership — <em>never</em> call it inside a hot request handler or tight loop!</li>
<li><strong>Incident triage rule #1 — dump BEFORE restarting:</strong> When a container freezes at 0 % CPU, junior operators rush to run <code>docker restart</code> or <code>kubectl delete pod</code>, erasing all forensic evidence. Always capture a thread dump first with <code>jcmd &lt;pid&gt; Thread.print -l &gt; dump-1.txt</code> (for full production triage across CPU 100 % and lock contention with multiple timed dumps, see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>).</li>
</ul>

<div class="note-ct"><p><strong>Connecting to our capstone — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a>:</strong> Whenever CTCache executes a multi-key operation across two partitions (such as <code>RENAME oldKey newKey</code> or shard rebalancing between <code>shard[i]</code> and <code>shard[j]</code>), we compute <code>int first = Math.min(i, j); int second = Math.max(i, j);</code> and acquire <code>shards[first].lock</code> before <code>shards[second].lock</code> (or acquire only once when <code>i == j</code>). Equally important, the TCP command pool never submits a synchronous disk-flush task back onto itself — WAL persistence runs on its own dedicated single-threaded bulkhead executor, making nested pool starvation impossible.</p></div>

<h3>8. What interviewers will ask (Intern → 3–4 years)</h3>

<p><strong>1. [Intern / Fresher] How do you tell deadlock, livelock, and starvation apart from CPU usage, <code>Thread.State</code>, and a thread dump?</strong></p>
<ul>
<li><strong>Model answer:</strong> In a <strong>deadlock</strong>, participating threads stop making progress forever while sitting idle (~0 % CPU) in <code>BLOCKED</code> (for <code>synchronized</code>) or <code>WAITING (parking)</code> (for <code>ReentrantLock</code>). In a <strong>livelock</strong>, threads stay active (<code>RUNNABLE</code>, burning CPU) repeatedly reacting to each other (such as grabbing, failing <code>tryLock</code>, releasing, and retrying in lockstep) with zero completed work. In <strong>starvation</strong>, the system as a whole keeps progressing, but one or more threads wait indefinitely or suffer extreme tail latency due to unfair locking or pool saturation.</li>
<li><strong>"Why" follow-up:</strong> <em>"Why does a CPU &gt; 80 % alert fail to catch a deadlock?"</em> → Because deadlocked threads are descheduled by the OS kernel waiting on monitors or <code>LockSupport.park</code>, consuming ~0 % CPU. In fact, CPU usage often <em>drops</em> when a production service deadlocks.</li>
<li><strong>Common mistake:</strong> Saying "a deadlocked thread is always in state <code>BLOCKED</code>" — false! Threads deadlocked on <code>ReentrantLock</code> (<code>lock()</code> or <code>lockInterruptibly()</code>) are typically in <code>WAITING (parking)</code>, and <code>TIMED_WAITING (parking)</code> when waiting on a timed lock such as <code>tryLock(timeout, unit)</code>.</li>
</ul>

<p><strong>2. [1–2 years] What is the difference between <code>ThreadMXBean.findMonitorDeadlockedThreads()</code> and <code>findDeadlockedThreads()</code>, and what deadlocks do BOTH miss?</strong></p>
<ul>
<li><strong>Model answer:</strong> <code>findMonitorDeadlockedThreads()</code> only detects cycles involving intrinsic <code>synchronized</code> monitors. <code>findDeadlockedThreads()</code> detects both intrinsic monitors and <em>ownable synchronizers</em> extending <code>AbstractOwnableSynchronizer</code> (<code>ReentrantLock</code>, <code>ReentrantReadWriteLock</code>'s <strong>write lock</strong>), including mixed cycles between the two. However, <strong>both</strong> return <code>null</code> for deadlocks involving non-ownable or shared primitives: <code>StampedLock</code> (uses stamps, no owner thread), <code>Semaphore</code>, <code>CountDownLatch</code>, nested <code>ThreadPoolExecutor</code> task dependencies (<code>Future.get()</code>), and <strong><code>ReentrantReadWriteLock</code>'s read lock</strong> (lock-upgrade deadlocks where a thread holds <code>readLock()</code> then requests <code>writeLock()</code>, or writer-waiting-on-reader cycles).</li>
<li><strong>"Why" follow-up:</strong> <em>"Why can't the JVM detect a <code>StampedLock</code>, <code>Semaphore</code>, or <code>ReentrantReadWriteLock</code> read-lock deadlock automatically?"</em> → Because none of them records a single exclusive owner <code>Thread</code> in <code>AbstractOwnableSynchronizer</code> (a <code>Semaphore</code> permit or <code>StampedLock</code> stamp can even be released by a different thread, and <code>ReentrantReadWriteLock</code>'s shared read lock only tracks counts without exposing an owner thread to HotSpot), so HotSpot cannot draw a directed <code>T1 → T2</code> edge in the wait-for graph.</li>
<li><strong>Common mistake:</strong> Assuming that if <code>jstack</code> does not print <code>Found one Java-level deadlock</code>, the hang cannot be a deadlock.</li>
</ul>

<p><strong>3. [2–3 years] How do you prevent deadlock when locking two dynamic objects that have no unique ID field? Why is comparing <code>System.identityHashCode()</code> alone unsafe?</strong></p>
<ul>
<li><strong>Model answer:</strong> Order locks using <code>System.identityHashCode(a)</code> vs <code>System.identityHashCode(b)</code>, but handle the <code>hashA == hashB</code> collision case with a shared global <strong>tie-breaker lock</strong> (<code>synchronized (TIE_LOCK) { synchronized (a) { synchronized (b) { ... } } }</code>). Comparing <code>identityHashCode</code> alone without a tie-breaker is unsafe because 32-bit hash codes can collide across distinct objects, allowing two threads to lock a colliding pair in opposite orders.</li>
<li><strong>"Why" follow-up:</strong> <em>"Why not just synchronize on a single global lock for everything?"</em> → A single global lock eliminates parallelism across unrelated object pairs (e.g., Shard 1↔2 and Shard 3↔4 would block each other). The tie-breaker lock is only touched during rare hash collisions, preserving full concurrency on all non-colliding pairs.</li>
<li><strong>Common mistake:</strong> Using <code>obj.hashCode()</code> instead of <code>System.identityHashCode(obj)</code> — custom <code>hashCode()</code> can be overridden or change if fields mutate, breaking the total order!</li>
</ul>

<p><strong>4. [3–4 years] Why does <code>new ReentrantLock()</code> default to <code>NonfairSync</code> even though it allows starvation, and why does calling <code>tryLock()</code> on a fair lock still break fairness?</strong></p>
<ul>
<li><strong>Model answer:</strong> In OpenJDK 21's <code>ReentrantLock.java</code>, <code>NonfairSync.initialTryLock()</code> immediately attempts <code>compareAndSetState(0, 1)</code> without checking the AQS queue. Allowing a running thread to barge avoids the latency gap while a parked waiter wakes up from the OS, typically improving throughput (in our single 10-core Demo 05 run, 121k vs 83k acquisitions in 400 ms; exact figures fluctuate across runs and hardware, while the directional trend holds). The trade-off is tail-latency starvation (44.53 ms worst wait vs 0.24 ms with <code>FairSync</code> in that sample run). Even on <code>new ReentrantLock(true)</code>, parameterless <code>tryLock()</code> delegates to <code>Sync.tryLock()</code> which deliberately omits <code>hasQueuedPredecessors()</code> so callers can grab a free lock opportunistically; use <code>tryLock(0, TimeUnit.SECONDS)</code> if you must respect fairness.</li>
<li><strong>"Why" follow-up:</strong> <em>"Does <code>new ReentrantLock(true)</code> guarantee strictly fair OS CPU scheduling?"</em> → No! As <code>ReentrantLock</code>'s Javadoc warns, fair locks guarantee FIFO lock-grant order under contention, not fair OS thread scheduling — a thread that isn't scheduled onto a core yet still arrives at the queue later.</li>
<li><strong>Common mistake:</strong> Switching every lock in an application to <code>fair = true</code> blindly "for safety," tanking peak throughput under high contention.</li>
</ul>

<p><strong>5. [3–4 years] Your Spring Boot service stops responding at 0 % CPU. You run <code>jcmd &lt;pid&gt; Thread.print -l</code> and see ZERO <code>Found one Java-level deadlock</code> blocks. What are the top three causes and how do you diagnose them from the dump?</strong></p>
<ul>
<li><strong>Model answer:</strong> Look at where all worker threads are parked in the dump: (1) <strong>Thread-pool starvation deadlock</strong> — every thread in a bounded pool is in <code>WAITING</code>/<code>TIMED_WAITING</code> at <code>FutureTask.awaitDone</code> or <code>CompletableFuture.waitingGet</code> waiting for child tasks stuck in the same pool's queue, or <code>ForkJoinPool.commonPool()</code> is exhausted by blocking I/O inside <code>CompletableFuture.supplyAsync</code> without a custom executor; (2) <strong>Connection-pool or bin-lock deadlock</strong> — a request holds DB connection #1 while calling a sub-method/<code>REQUIRES_NEW</code> transaction that waits in <code>HikariPool.getConnection</code> for connection #2 from an exhausted pool, or recursive/cross-thread <code>ConcurrentHashMap.computeIfAbsent</code> blocks on a locked bucket; (3) <strong>Non-ownable / shared-lock deadlock or hung external I/O</strong> — threads parked on <code>StampedLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, a <code>ReentrantReadWriteLock</code> read-to-write upgrade, or <code>SocketInputStream.socketRead0</code> with no read timeout.</li>
<li><strong>"Why" follow-up:</strong> <em>"Does doubling the thread pool size fix a nested thread-pool starvation deadlock?"</em> → Never! A burst of <code>2N</code> concurrent parent requests will simply saturate all <code>2N</code> threads and recreate the exact same starvation deadlock. You must decouple parent and child execution via separate bulkhead pools or non-blocking composition (<code>thenCompose</code>).</li>
<li><strong>Common mistake:</strong> Restarting the pod without taking a dump, or increasing pool size as a permanent fix for nested pool starvation.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four cases of <code>chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java</code> (<code>sync</code>, <code>reentrant</code>, <code>mixed</code>, <code>stamped</code>). Add a fifth case <code>semaphore</code> using two <code>new Semaphore(1)</code> acquired in opposite order, run it, and confirm both <code>findMonitorDeadlockedThreads()</code> and <code>findDeadlockedThreads()</code> return <code>null</code>.</li>
<li>Run <code>java chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</code>. Locate the two hex addresses under <code>Locked ownable synchronizers:</code> and verify they match the exact two addresses printed under <code>Found one Java-level deadlock:</code>. Then fix <code>migrateNaive</code> using global ordering by <code>from.id &lt; to.id</code> and confirm the dump reports 0 deadlocks.</li>
<li>Run <code>java chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</code>. Modify Scenario 1 to remove the coin flip and instead wait a <em>fixed</em> delay on both threads — observe that fixed delays fail to break lockstep symmetry, whereas random jitter breaks it immediately.</li>
<li>Run <code>java chay/jvc-10-1-deadlock-livelock/05-unfair-vs-fair-starvation.java</code> and <code>06-nested-pool-starvation.java</code>. In Demo 06, increase <code>sharedPool</code> from <code>2</code> to <code>4</code> threads and submit <code>4</code> parent tasks to prove that doubling pool size does <strong>not</strong> cure nested-pool starvation.</li>
</ol>
<p><strong>Done when:</strong> You have verified the <code>Semaphore</code> blind spot in Demo 01, matched both lock hex addresses in Demo 02's dump, confirmed fixed delay vs random jitter in Demo 04, and proven that a 4-thread pool still starves under 4 nested parent tasks in Demo 06.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Liveness failure</span><span class="v">A concurrency defect where a program stops making forward progress (deadlock, livelock, or starvation), even though data remains consistent.</span></div>
<div class="kv"><span class="k"><code>ThreadMXBean.findDeadlockedThreads()</code></span><span class="v">JMX API that detects wait-for cycles across both <code>synchronized</code> monitors and <code>AbstractOwnableSynchronizer</code> locks (unlike <code>findMonitorDeadlockedThreads()</code>).</span></div>
<div class="kv"><span class="k">Ownable synchronizer</span><span class="v">A synchronizer extending <code>AbstractOwnableSynchronizer</code> (e.g., <code>ReentrantLock</code>) that records its exclusive owner thread so HotSpot can report it in <code>Thread.print -l</code>.</span></div>
<div class="kv"><span class="k">Tie-breaker lock</span><span class="v">A shared fallback lock entered only when two dynamically ordered objects have identical <code>System.identityHashCode()</code> values, preventing hash-collision deadlocks.</span></div>
<div class="kv"><span class="k">Open call</span><span class="v">Invoking external methods, callbacks, or I/O <em>outside</em> any held lock to prevent hidden cross-class lock-order inversions.</span></div>
<div class="kv"><span class="k">Livelock</span><span class="v">Threads remain active (<code>RUNNABLE</code>, burning CPU) repeatedly reacting to one another — e.g., symmetric <code>tryLock</code> retries — while completing zero work.</span></div>
<div class="kv"><span class="k">Barging (<code>NonfairSync</code>)</span><span class="v">An incoming or releasing thread grabbing a newly freed lock via CAS ahead of threads already waiting in the AQS queue, raising throughput at the risk of starvation.</span></div>
<div class="kv"><span class="k">Thread-pool starvation deadlock</span><span class="v">Every worker in a bounded <code>ThreadPoolExecutor</code> blocks on <code>Future.get()</code>/<code>join()</code> waiting for child tasks queued in the same pool — invisible to <code>jstack</code>'s deadlock detector.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>ThreadMXBean.findMonitorDeadlockedThreads()</code> misses <code>ReentrantLock</code> and mixed deadlocks; always use <code>findDeadlockedThreads()</code>, and remember that <strong>both</strong> are blind to non-ownable and shared waits (<code>StampedLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, <code>ReentrantReadWriteLock</code> read locks / lock-upgrade deadlocks, and nested pool <code>Future.get()</code>).</li>
<li>Always capture thread dumps with <code>jcmd &lt;pid&gt; Thread.print -l</code> (or <code>jstack -l</code>) <em>before</em> restarting a hung JVM: <code>ReentrantLock</code> deadlocks typically show up as <code>WAITING (parking)</code> (or <code>TIMED_WAITING</code> if timed) with hex IDs crossed between <code>parking to wait for</code> and <code>Locked ownable synchronizers</code>.</li>
<li>Prefer global lock ordering by immutable <code>id</code> over timed <code>tryLock</code> whenever all locks are known up front (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a>); when objects lack a unique ID, pair <code>System.identityHashCode()</code> with a shared <code>TIE_LOCK</code> for hash collisions and enforce <strong>open calls</strong>.</li>
<li>Symmetric <code>tryLock()</code> retries without randomness turn deadlock into <strong>livelock</strong> (0 completed tasks and 100,000 wasted retries in Demo 04's barrier-paced simulation, whereas real spin-retry livelocks pin ~100 % CPU per thread); random jitter via <code>ThreadLocalRandom</code> improves progress rates, so always pair it with bounded retries and exponential backoff.</li>
<li>Default <code>new ReentrantLock(false)</code> (<code>NonfairSync</code>) allows barging for higher throughput at the cost of tail-wait starvation (in our single 10-core Demo 05 run: 121k vs 83k turns and 44.53 ms vs 0.24 ms worst wait — exact figures fluctuate, while the directional trend holds); also remember parameterless <code>tryLock()</code> barges even on fair locks, whereas <code>tryLock(0, TimeUnit.SECONDS)</code> honors fairness.</li>
<li>Nested <code>submit()</code> + <code>Future.get()</code> on the same fixed <code>ThreadPoolExecutor</code> causes thread-pool starvation deadlock with <strong>zero</strong> deadlock alerts in <code>jstack</code> — a timeout only frees the thread without guaranteeing child tasks run in time. Fix it permanently with bulkhead pools or non-blocking <code>thenCompose</code>, and also guard against blocking I/O on <code>ForkJoinPool.commonPool()</code> and recursive <code>ConcurrentHashMap.computeIfAbsent</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ReentrantLock</span><span class="lc-sub">Official specification of fairness, barging behavior of tryLock() vs tryLock(timeout), and lock ownership semantics.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">How AQS extends AbstractOwnableSynchronizer and implements hasQueuedPredecessors() to prevent barging in fair locks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — StampedLock</span><span class="lc-sub">Why StampedLock is stamp-based rather than thread-owned — explaining why ThreadMXBean.findDeadlockedThreads() cannot detect its deadlocks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tools Reference — jcmd</span><span class="lc-sub">Official reference for jcmd Thread.print -l and JVM diagnostic commands used to inspect hung Java processes.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Oracle's official guide to diagnosing hung processes, thread dumps, and Java-level deadlocks in HotSpot.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Lỗi sống còn &amp; Chẩn đoán</span>
<h2>Deadlock, livelock và chết đói trong Java: phát hiện bằng mã và bằng thread dump</h2>
<p class="lead">Đồng bộ hoá đúng giúp dữ liệu không bao giờ bị hỏng, nhưng một dịch vụ Java hoàn toàn sạch race condition vẫn có thể đứng im ở mức 0 % CPU, đốt CPU mà không xong nổi một việc nào, hoặc âm thầm bỏ đói một request trong khi các request khác chạy vù vù. Ba <strong>lỗi sống còn (liveness failures)</strong> đó — deadlock (khoá chết), livelock (khoá sống) và starvation (chết đói) — để lại dấu vết rất khác nhau bên trong JVM. Trong bài này, bạn sẽ tự tay phơi bày điểm mù giữa <code>ThreadMXBean.findDeadlockedThreads()</code> và <code>findMonitorDeadlockedThreads()</code>, mổ xẻ khối <code>Found one Java-level deadlock</code> thật từ lệnh <code>Thread.print -l</code> trên OpenJDK 21, cài đặt mẫu <code>identityHashCode</code> + <code>TIE_LOCK</code>, bóc tách chi tiết chen ngang của <code>tryLock()</code> trên OpenJDK 21, tái hiện livelock bằng Java thuần, và chạm tận mã nguồn JDK 21 của chết đói do khoá không công bằng lẫn pool lồng nhau.</p>

<div class="callout ok">
<p>↪ Đã học ở trên web: <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">HĐH 6.1 — Deadlock</a> đã giảng bốn điều kiện Coffman, đồ thị chờ, <code>gdb</code>, cách khoá <code>id</code> nhỏ trước, <code>tryLock(2 ms)</code> kèm lùi ngẫu nhiên (kèm bảng đo 5.000 lượt mỗi luồng) và cảnh báo <code>identityHashCode</code> có thể trùng; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">HĐH 6.2 — Livelock, đói và đảo ngược ưu tiên</a> đã minh hoạ livelock/rwlock bằng C cùng vụ Mars Pathfinder năm 1997; và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a> đã luyện bài tập thứ tự khoá nhập môn. Bài này không dạy lại các phần cơ bản đó — ta đi thẳng vào API phát hiện trong JVM cùng các điểm mù, nội bộ <code>ReentrantLock</code> / <code>ReentrantReadWriteLock</code> / <code>StampedLock</code>, mẫu <code>TIE_LOCK</code>, chi tiết chen ngang của <code>tryLock()</code>, livelock bằng Java thuần, mã nguồn công bằng của AQS trên OpenJDK 21, và chết đói do thread pool lồng nhau.</p>
</div>

<h3>1. Ba lỗi sống còn bên trong JVM — và HotSpot nhìn thấy được tới đâu</h3>
<p>Hãy hình dung ba cách khác nhau khiến một chi nhánh ngân hàng tê liệt dù mọi nhân viên đều làm đúng quy trình bảo mật:</p>
<ul>
<li><strong>Deadlock (khoá chết):</strong> Hai xe tải đối đầu nhau giữa cây cầu một làn, cả hai tắt máy đứng chờ xe kia lùi trước. Không tốn một giọt xăng (~0 % CPU), và cả hai đứng đó mãi mãi.</li>
<li><strong>Livelock (khoá sống):</strong> Hai người lịch sự chạm mặt nhau trong hành lang hẹp rồi cùng bước né sang đúng một bên theo đúng một nhịp — trái, phải, trái, phải. Cả hai hoạt động liên tục (CPU bận rộn), nhưng không ai bước qua nổi hành lang.</li>
<li><strong>Starvation (chết đói):</strong> Một khách xếp đúng hàng chờ tới lượt, nhưng khách quen cứ liên tục chen lên quầy ngay khoảnh khắc giao dịch viên vừa rảnh. Tổng số giao dịch cả chi nhánh vẫn đẹp, chỉ riêng luồng kém may mắn kia chờ dài cổ (hoặc chờ mãi không tới lượt).</li>
</ul>

<table>
<thead>
<tr><th>Kiểu lỗi</th><th>Trạng thái <code>Thread.State</code> thường gặp</th><th>Mức dùng CPU</th><th><code>jstack</code> / <code>ThreadMXBean</code> có báo?</th><th>Triệu chứng trên production</th></tr>
</thead>
<tbody>
<tr><td><strong>Deadlock</strong> (monitor / <code>ReentrantLock</code>)</td><td><code>BLOCKED</code> (<code>synchronized</code>) hoặc <code>WAITING (parking)</code> (<code>ReentrantLock</code>; <code>TIMED_WAITING</code> nếu có hạn)</td><td>≈ 0 % trên luồng kẹt</td><td><strong>Có</strong> (với <code>findDeadlockedThreads()</code> &amp; <code>Thread.print -l</code>)</td><td>Request treo tới lúc HTTP timeout; biểu đồ CPU tụt phẳng</td></tr>
<tr><td><strong>Deadlock vô hình</strong> (<code>StampedLock</code>, <code>Semaphore</code>, khoá đọc RW, pool lồng nhau)</td><td><code>WAITING (parking)</code> hoặc <code>TIMED_WAITING</code></td><td>≈ 0 % trên luồng kẹt</td><td><strong>Không</strong> — cả hai hàm trả <code>null</code></td><td>Dịch vụ treo y hệt deadlock nhưng thread dump báo 0 deadlock</td></tr>
<tr><td><strong>Livelock</strong> (vòng thử lại / nhường nhau)</td><td><code>RUNNABLE</code> (vòng tự quay) hoặc nhấp nháy qua <code>TIMED_WAITING</code> (nghỉ ngắn)</td><td>Cao (có thể tới ~100 % mỗi luồng nếu tự quay không nghỉ)</td><td><strong>Không</strong></td><td>CPU cao, log thử lại ngập tràn, số giao dịch hoàn tất gần bằng 0</td></tr>
<tr><td><strong>Chết đói</strong> (khoá không công bằng / pool nghẹt)</td><td><code>WAITING (parking)</code> hoặc kẹt trong <code>BlockingQueue</code></td><td>Bình thường hoặc cao ở luồng khác</td><td><strong>Không</strong></td><td>Độ trễ trung vị p50 vẫn mượt nhưng p99 / max vọt lên bất thường</td></tr>
</tbody>
</table>

<p>Giờ đi vào điểm phân biệt đắt giá nhất của Java Core ở tầm phỏng vấn 3–4 năm: <strong>bộ dò deadlock của HotSpot chỉ vẽ được mũi tên chờ <code>T1 → T2</code> cho những loại khoá có lưu rõ luồng chủ sở hữu (owner thread).</strong> OpenJDK cung cấp hai hàm trên <code>java.lang.management.ThreadMXBean</code> (giao diện JMX giám sát luồng của JVM):</p>
<ul>
<li><code>findMonitorDeadlockedThreads()</code> (từ Java 5): <strong>chỉ</strong> quét các monitor nội tại (<code>synchronized</code>). Nếu vòng deadlock dùng <code>ReentrantLock</code> hoặc pha trộn giữa <code>synchronized</code> và <code>ReentrantLock</code>, nó trả thẳng về <strong><code>null</code></strong>!</li>
<li><code>findDeadlockedThreads()</code> (từ Java 6+): quét cả monitor nội tại <strong>lẫn</strong> <em>ownable synchronizer</em> (bộ đồng bộ có chủ sở hữu) — tức các khoá có lõi đồng bộ kế thừa <code>java.util.concurrent.locks.AbstractOwnableSynchronizer</code> (như <code>ReentrantLock</code> và khoá ghi của <code>ReentrantReadWriteLock</code>, nơi <code>setExclusiveOwnerThread(current)</code> ghi rõ luồng nào đang cầm khoá).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Monitor synchronized</span><span class="lz-v">JVM ghi chủ sở hữu ngay trong cấu trúc <code>ObjectMonitor</code> của HotSpot. <strong>Cả hai</strong> hàm <code>findMonitorDeadlockedThreads()</code> và <code>findDeadlockedThreads()</code> đều phát hiện được.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · AbstractOwnableSynchronizer</span><span class="lz-v"><code>ReentrantLock</code> và <strong>khoá ghi</strong> của <code>ReentrantReadWriteLock</code> kế thừa AQS → <code>AbstractOwnableSynchronizer</code> (<code>AbstractQueuedSynchronizer.java</code> dòng 305) và gọi <code>setExclusiveOwnerThread(current)</code>. <strong>Chỉ</strong> <code>findDeadlockedThreads()</code> và <code>jcmd Thread.print -l</code> phát hiện được.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Vòng chờ hỗn hợp</span><span class="lz-v">Luồng A giữ monitor rồi chờ <code>ReentrantLock</code>; Luồng B giữ <code>ReentrantLock</code> đó rồi chờ monitor. <code>findMonitorDeadlockedThreads()</code> bỏ sót; <code>findDeadlockedThreads()</code> bắt trúng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Chờ không chủ sở hữu &amp; khoá dùng chung</span><span class="lz-v"><code>StampedLock</code> (<code>StampedLock.java</code> dòng 242 — <strong>không</strong> kế thừa <code>AbstractOwnableSynchronizer</code>), <code>Semaphore</code>, <code>CountDownLatch</code>, <code>Future.get()</code> trong thread pool, và <strong>khoá đọc của <code>ReentrantReadWriteLock</code></strong>! Vì khoá đọc dùng chung chỉ tăng 16 bit cao của <code>state</code> trong AQS kèm bộ đếm <code>ThreadLocal</code> theo từng luồng (không ghi <code>exclusiveOwnerThread</code>), HotSpot không biết luồng nào đang giữ khoá đọc. Do đó, cả deadlock <strong>"nâng cấp khoá"</strong> (một luồng giữ <code>readLock()</code> rồi xin <code>writeLock()</code>) lẫn vòng chờ <strong>writer chờ reader</strong> đều là <strong>điểm mù</strong>: cả hai bộ dò của JVM đều trả <code>null</code>.</span></div>
</div>

<h4>Chạy thử từng bước — kiểm chứng cả 4 tầng bằng <code>ThreadMXBean</code> trên JDK 21</h4>
<p>Đừng đoán theo trí nhớ — hãy chạy tệp <code>01-threadmxbean-blindspots.java</code> qua đủ bốn kịch bản (<code>sync</code>, <code>reentrant</code>, <code>mixed</code>, <code>stamped</code>). Chương trình dùng luồng <code>daemon</code> kèm <code>System.exit(0)</code> sau 150 ms nên không bao giờ làm treo terminal của bạn:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java</span>
static void inspect(String label) {
    ThreadMXBean mx = ManagementFactory.getThreadMXBean();
    long[] monitorOnly = mx.findMonitorDeadlockedThreads();
    long[] fullCheck = mx.findDeadlockedThreads();

    System.out.println("=== Case: " + label + " ===");
    System.out.println("findMonitorDeadlockedThreads(): "
            + (monitorOnly == null ? "null (0 detected)" : monitorOnly.length + " thread(s)"));
    System.out.println("findDeadlockedThreads():        "
            + (fullCheck == null ? "null (0 detected)" : fullCheck.length + " thread(s)"));

    if (fullCheck != null) {
        ThreadInfo[] infos = mx.getThreadInfo(fullCheck, true, true);
        for (ThreadInfo ti : infos) {
            System.out.printf("  -&gt; %-24s state=%-8s waitingFor=%s ownedBy=%s (monitors=%d, ownableSyncs=%d)%n",
                    ti.getThreadName(), ti.getThreadState(), ti.getLockName(), ti.getLockOwnerName(),
                    ti.getLockedMonitors().length, ti.getLockedSynchronizers().length);
        }
    }
}</code></pre>
<p>Chạy cả 4 chế độ trên JDK 21 (một lần chạy đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — mã băm địa chỉ đối tượng trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">for m in sync reentrant mixed stamped; do
  java chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java $m
done</code></pre>
<div class="out">=== Case: sync ===
findMonitorDeadlockedThreads(): 2 thread(s)
findDeadlockedThreads():        2 thread(s)
  -&gt; sync-hn-to-hcm           state=BLOCKED  waitingFor=java.lang.Object@ed7f8b4 ownedBy=sync-hcm-to-hn (monitors=1, ownableSyncs=0)
  -&gt; sync-hcm-to-hn           state=BLOCKED  waitingFor=java.lang.Object@10aa41f2 ownedBy=sync-hn-to-hcm (monitors=1, ownableSyncs=0)
=== Case: reentrant ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        2 thread(s)
  -&gt; rlock-hn-to-hcm          state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@ed7f8b4 ownedBy=rlock-hcm-to-hn (monitors=0, ownableSyncs=1)
  -&gt; rlock-hcm-to-hn          state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@3af9c5b7 ownedBy=rlock-hn-to-hcm (monitors=0, ownableSyncs=1)
=== Case: mixed ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        2 thread(s)
  -&gt; mixed-monitor-then-lock  state=WAITING  waitingFor=java.util.concurrent.locks.ReentrantLock$NonfairSync@4c309d4d ownedBy=mixed-lock-then-monitor (monitors=1, ownableSyncs=0)
  -&gt; mixed-lock-then-monitor  state=BLOCKED  waitingFor=java.lang.Object@3af9c5b7 ownedBy=mixed-monitor-then-lock (monitors=0, ownableSyncs=1)
=== Case: stamped ===
findMonitorDeadlockedThreads(): null (0 detected)
findDeadlockedThreads():        null (0 detected)
  -&gt; [BLIND SPOT] stamped-1      state=WAITING  waitingFor=java.util.concurrent.locks.StampedLock@37271612 ownedBy=null
  -&gt; [BLIND SPOT] stamped-2      state=WAITING  waitingFor=java.util.concurrent.locks.StampedLock@ed7f8b4 ownedBy=null</div>
<p>Đọc kỹ từng dòng output thật ở trên — ba sự thật cốt lõi hiện ra ngay trước mắt:</p>
<ol>
<li>Ở cả <code>reentrant</code> lẫn <code>mixed</code>, <code>findMonitorDeadlockedThreads()</code> đều trả về <strong><code>null</code></strong>! Bất kỳ agent giám sát cũ nào còn gọi <code>findMonitorDeadlockedThreads()</code> đều sẽ hoàn toàn mù trước deadlock của <code>ReentrantLock</code>.</li>
<li>Nhìn cột <code>state=</code>: deadlock <code>synchronized</code> đưa luồng vào trạng thái <strong><code>BLOCKED</code></strong>, còn deadlock <code>ReentrantLock</code> đỗ luồng bằng <code>LockSupport.park</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Bài 8.4</a>) nên trạng thái là <strong><code>WAITING</code></strong>! Đừng bao giờ nhìn biểu đồ thấy 0 luồng <code>BLOCKED</code> rồi vội kết luận không có deadlock.</li>
<li>Ở <code>stamped</code>, hai luồng kẹt vĩnh viễn trên hai lời gọi <code>StampedLock.writeLock()</code> ngược chiều, nhưng <code>ownedBy=null</code> và <strong>cả hai</strong> bộ dò đều báo <code>null</code> — vì <code>StampedLock</code> quản lý khoá bằng con tem số <code>long</code> thay vì gán luồng sở hữu (<code>StampedLock.java</code> dòng 242 không kế thừa <code>AbstractOwnableSynchronizer</code>).</li>
</ol>

<h3>2. Mổ xẻ khối <code>Found one Java-level deadlock</code> trong thread dump</h3>
<p>Khi một dịch vụ Java trên VPS hay container Docker đứng im, bạn không thể gắn IDE debugger vào được — phim X-quang số một của bạn là thread dump (ảnh chụp ngăn xếp mọi luồng) lấy bằng <code>jcmd &lt;pid&gt; Thread.print -l</code> (hoặc <code>jstack -l &lt;pid&gt;</code>). Cờ <strong><code>-l</code></strong> cực kỳ quan trọng: nó yêu cầu HotSpot in thêm mục <strong><code>Locked ownable synchronizers:</code></strong> dưới mỗi luồng để lộ ra luồng đó đang cầm đối tượng <code>ReentrantLock</code> nào.</p>
<p>Giả sử máy chủ cache <strong>CTCache</strong> của ta đang cân bằng lại khoá giữa hai phân vùng <code>shard-hn</code> và <code>shard-hcm</code>, mỗi phân vùng có một <code>ReentrantLock</code> riêng. Luồng <code>rebalance-hn-to-hcm</code> khoá <code>shard-hn</code> trước rồi xin <code>shard-hcm</code>; cùng lúc luồng <code>rebalance-hcm-to-hn</code> khoá <code>shard-hcm</code> trước rồi xin <code>shard-hn</code>. Demo <code>02-dump-reentrant-deadlock.java</code> tái hiện đúng deadlock này rồi gọi thẳng MBean <code>DiagnosticCommand.threadPrint("-l")</code> của HotSpot — chính là lệnh JVM chạy bên dưới <code>jcmd &lt;pid&gt; Thread.print -l</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</span>
static void migrateNaive(CacheShard from, CacheShard to, CountDownLatch gate) {
    from.lock.lock();
    try {
        gate.countDown();
        gate.await(); <span class="tok-comment">// ép cả hai luồng cùng giữ khoá đầu tiên trước khi xin khoá thứ hai</span>
        to.lock.lock(); <span class="tok-comment">// dòng 25: deadlock tại đây!</span>
        try {
            from.entries--;
            to.entries++;
        } finally {
            to.lock.unlock();
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        from.lock.unlock();
    }
}</code></pre>
<p>Chạy <code>java chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</code> (output thật từ OpenJDK 21.0.9, rút gọn các luồng GC bằng <code>…</code> để giữ nguyên hai khối luồng và phần kết luận ở đáy):</p>
<div class="out">"rebalance-hn-to-hcm" #28 [41987] daemon prio=5 os_prio=31 cpu=0.09ms elapsed=0.23s tid=0x00000078a6aaf100 nid=41987 waiting on condition  [0x00000001724fa000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
	at java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(java.base@21.0.9/AbstractQueuedSynchronizer.java:788)
	at java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(java.base@21.0.9/AbstractQueuedSynchronizer.java:1024)
	at java.util.concurrent.locks.ReentrantLock$Sync.lock(java.base@21.0.9/ReentrantLock.java:153)
	at java.util.concurrent.locks.ReentrantLock.lock(java.base@21.0.9/ReentrantLock.java:322)
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
   Locked ownable synchronizers:
	- &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)

"rebalance-hcm-to-hn" #29 [33795] daemon prio=5 os_prio=31 cpu=0.07ms elapsed=0.23s tid=0x00000078a6aaf800 nid=33795 waiting on condition  [0x0000000172706000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
   Locked ownable synchronizers:
	- &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
Found one Java-level deadlock:
=============================
"rebalance-hn-to-hcm":
  waiting for ownable synchronizer 0x000000720aac0d28, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "rebalance-hcm-to-hn"

"rebalance-hcm-to-hn":
  waiting for ownable synchronizer 0x000000720aac0ca0, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "rebalance-hn-to-hcm"

Java stack information for the threads listed above:
===================================================
"rebalance-hn-to-hcm":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0d28&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
"rebalance-hcm-to-hn":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000720aac0ca0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)
…
Found 1 deadlock.</div>

<p>Đọc các địa chỉ hex như một thám tử — quy trình 5 bước dưới đây giúp bạn khoanh đúng dòng code hỏng trong chưa đầy 30 giây:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cuộn thẳng xuống đáy</span><span class="lz-d">Tìm chuỗi <code>Found one Java-level deadlock</code>. Nếu có, HotSpot đã tự giải sẵn đồ thị vòng chờ cho bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhận diện loại khoá</span><span class="lz-d"><code>waiting to lock monitor</code> là <code>synchronized</code>; <code>waiting for ownable synchronizer</code> là <code>ReentrantLock</code> hoặc <code>ReentrantReadWriteLock</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khớp cặp địa chỉ hex</span><span class="lz-d"><code>rebalance-hn-to-hcm</code> đang đỗ chờ <code>0x000000720aac<strong>0d28</strong></code> trong khi mục <code>Locked ownable synchronizers</code> ghi nó đang cầm <code>0x000000720aac<strong>0ca0</strong></code> — ngược hoàn toàn với <code>rebalance-hcm-to-hn</code> (nhìn bảng đối chiếu 2 hàng ngay dưới đây).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lần xuống dòng code</span><span class="lz-d">Bỏ qua các khung <code>LockSupport</code>/<code>AQS</code>, dừng ở khung đầu tiên thuộc mã của mình: <code>DumpReentrantDeadlock.migrateNaive(02-dump-reentrant-deadlock.java:25)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nếu đáy không báo gì</span><span class="lz-d">Tuyệt đối chưa kết luận "không deadlock"! Gom nhóm mọi luồng worker đang <code>WAITING</code>/<code>TIMED_WAITING</code> theo khung ứng dụng để săn <code>StampedLock</code>, <code>Semaphore</code>, khoá đọc <code>ReentrantReadWriteLock</code> hoặc chết đói <code>FutureTask.awaitDone</code>.</span></div>
</div>

<table>
<thead>
<tr><th>Luồng</th><th>Đang giữ (<code>Locked ownable synchronizers</code>)</th><th>Đang chờ (<code>parking to wait for</code>)</th></tr>
</thead>
<tbody>
<tr><td><code>rebalance-hn-to-hcm</code></td><td><code>0x000000720aac<strong>0ca0</strong></code> (<code>shard-hn</code>)</td><td><code>0x000000720aac<strong>0d28</strong></code> (<code>shard-hcm</code>)</td></tr>
<tr><td><code>rebalance-hcm-to-hn</code></td><td><code>0x000000720aac<strong>0d28</strong></code> (<code>shard-hcm</code>)</td><td><code>0x000000720aac<strong>0ca0</strong></code> (<code>shard-hn</code>)</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi hàm ngoài (alien method call) khi đang giữ khoá tạo ra deadlock ẩn xuyên lớp.</strong> Trong dự án Spring Boot hay Java Core ngoài đời, deadlock hiếm khi nằm gọn trong một hàm 10 dòng. Phổ biến hơn nhiều là cảnh <code>OrderRegistry</code> giữ <code>registryLock</code> rồi gọi sang <code>auditNotifier.record(order)</code> (một <em>hàm ngoài</em> mà bạn không kiểm soát nổi nó sẽ lấy khoá gì bên trong), trong khi một luồng khác ở <code>AuditNotifier</code> đang giữ <code>auditLock</code> rồi gọi ngược <code>orderRegistry.lookup(id)</code>. Nhìn riêng từng lớp đều có vẻ vô hại! Cách chữa dứt điểm là nguyên tắc <strong>lời gọi mở (open calls)</strong>: chỉ giữ khoá đúng lúc đọc/sửa trạng thái nội bộ, <strong>nhả khoá xong</strong> rồi mới gọi callback, bean Spring khác hay gọi mạng/CSDL.</p></div>

<h3>3. Phòng ngừa bằng mã (1): nhắc nhanh thứ tự khoá — và đi sâu mẫu <code>TIE_LOCK</code> khi trùng <code>identityHashCode</code></h3>
<p>Ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">HĐH 6.1 — Deadlock</a> ta đã học cách khoá theo <code>id</code> bất biến nhỏ hơn trước (0 lần thử lại, triệt tiêu chờ vòng tròn) và đã đo so sánh với <code>tryLock(2 ms)</code> kèm lùi ngẫu nhiên (chậm hơn rõ rệt mỗi khi đụng độ phải chờ hết hạn rồi thử lại). Nguyên tắc ngắn gọn: hễ biết trước tập khoá thì luôn dùng thứ tự khoá theo <code>id</code>; chỉ chuyển sang <code>tryLock</code> có thời hạn khi lấy khoá động xuyên nhiều tầng hoặc cần giới hạn SLA chặt (xem lại mã khoá theo <code>id</code> và bảng đo chi phí đầy đủ tại <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">HĐH 6.1</a>).</p>

<p><strong>Giờ đi thẳng vào câu hỏi xoáy đặc trưng của Java:</strong> <em>"Nếu hai đối tượng động không có trường <code>id</code> duy nhất thì sao?"</em> HĐH 6.1 đã cảnh báo rằng <code>System.identityHashCode(obj)</code> trả về số nguyên <code>int</code> 32-bit nên hai đối tượng khác nhau trong heap lớn <strong>vẫn có thể trùng mã băm</strong>. Nếu viết ngây thơ <code>if (h1 &lt;= h2)</code> thì đúng lúc <code>h1 == h2</code>, Luồng 1 gọi <code>move(A, B)</code> khoá <code>A → B</code> còn Luồng 2 gọi <code>move(B, A)</code> khoá <code>B → A</code> — deadlock quay trở lại ngay!</p>
<p>Mẫu kinh điển (trong cuốn <em>Java Concurrency in Practice</em>) thêm nhánh thứ ba dùng một <strong>khoá phân xử (tie-breaker lock)</strong> dùng chung (<code>private static final Object TIE_LOCK = new Object()</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-10-1-deadlock-livelock/03-lock-ordering-and-trylock.java</span>
if (fromHash &lt; toHash) {
    synchronized (from) {
        synchronized (to) { from.entries--; to.entries++; }
    }
} else if (fromHash &gt; toHash) {
    synchronized (to) {
        synchronized (from) { from.entries--; to.entries++; }
    }
} else {
    <span class="tok-comment">// Trường hợp hiếm bị trùng 32-bit hash: xếp hàng qua TIE_LOCK trước!</span>
    synchronized (TIE_LOCK) {
        synchronized (from) {
            synchronized (to) { from.entries--; to.entries++; }
        }
    }
}</code></pre>
<p>Vì <code>TIE_LOCK</code> chỉ được đụng tới trong trường hợp cực hiếm xảy ra đụng độ mã băm 32-bit, mọi cặp bình thường vẫn chạy song song tối đa không nghẽn cổ chai, còn khi trùng hash thì hai luồng buộc phải đi tuần tự qua <code>TIE_LOCK</code> nên không bao giờ khoá ngược chiều. Dĩ nhiên, nếu bạn làm chủ thiết kế lớp, hãy cấp sẵn trường <code>final long id</code> tăng dần duy nhất (qua <code>AtomicLong</code>) để khỏi cần tới <code>identityHashCode</code>.</p>

<h4>Chạy thử từng bước — kiểm chứng <code>TIE_LOCK</code> đứng vững khi ép trùng hash 100 %</h4>
<p>Demo <code>03-lock-ordering-and-trylock.java</code> thực hiện 10.000 lượt di chuyển ngược chiều giữa <code>shard-hn</code> và <code>shard-hcm</code> (mỗi luồng 5.000 lượt) trên cả nhánh <code>identityHashCode</code> bình thường lẫn nhánh ép trùng mã băm (<code>42 == 42</code>) để bạn tự kiểm chứng <code>TIE_LOCK</code> chặn deadlock và giữ nguyên <code>sum = 200.000</code> (một lần chạy đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — thời gian trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/03-lock-ordering-and-trylock.java</code></pre>
<div class="out">Testing identityHashCode + TIE_LOCK (10000 opposite-direction moves):
1. Normal identityHashCode         | time=  48.2 ms | hn=100000 hcm=100000 sum=200000 | tieHits=0
2. Forced hash collision (42==42)  | time=  53.9 ms | hn=100000 hcm=100000 sum=200000 | tieHits=10000</div>
<p>Ngay cả khi 100 % lượt gọi bị ép đụng độ mã băm (<code>tieHits=10000</code>), <code>TIE_LOCK</code> vẫn xếp hàng cặp trùng hash sạch sẽ với <strong>0 deadlock</strong> và giữ nguyên bất biến <code>sum = 200.000</code>.</p>

<h3>4. Phòng ngừa bằng mã (2): cơ chế chen ngang của <code>tryLock()</code> — và tái hiện livelock bằng Java thuần</h3>
<p>Bên trong OpenJDK 21, <code>ReentrantLock.tryLock</code> được viết thế nào? Nhắc nhanh từ <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Bài 8.4</a>: bên trong AQS, <code>state == 0</code> nghĩa là khoá đang rảnh; <code>compareAndSetState(0, 1)</code> dùng lệnh nguyên tử CAS đổi <code>0 → 1</code> để giành khoá, còn <code>setExclusiveOwnerThread(current)</code> ghi lại luồng hiện tại làm chủ sở hữu khoá (chính trường mà <code>findDeadlockedThreads()</code> đọc ở Mục 1). Giờ mở <code>ngu-canh/jdk-src/ReentrantLock.java</code> (dòng 125–140, 165–169 và 401–403):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ OpenJDK 21: ngu-canh/jdk-src/ReentrantLock.java (dòng 125-140, 165-169, 401-403)</span>
final boolean tryLock() {
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) {      <span class="tok-comment">// KHÔNG kiểm hàng đợi — chen ngang cả trên FairSync!</span>
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

final boolean tryLockNanos(long nanos) throws InterruptedException {
    if (Thread.interrupted())
        throw new InterruptedException();
    return initialTryLock() || tryAcquireNanos(1, nanos); <span class="tok-comment">// TÔN TRỌNG FairSync!</span>
}</code></pre>
<p>Hãy để ý một chi tiết tinh tế ngay trong mã nguồn JDK: hàm <code>lock.tryLock()</code> không tham số gọi thẳng <code>Sync.tryLock()</code> và <strong>phớt lờ tính công bằng</strong> (nó sẵn sàng chen ngang trước các luồng đang xếp hàng ngay cả khi bạn khởi tạo <code>new ReentrantLock(true)</code>). Trái lại, <code>lock.tryLock(timeout, unit)</code> đi qua <code>tryLockNanos</code> → <code>initialTryLock()</code> nên tôn trọng <code>FairSync</code> và phản hồi tín hiệu <code>interrupt()</code> (nếu cần thử không chờ nhưng vẫn tôn trọng hàng đợi công bằng, Javadoc dòng 388 khuyên viết <code>lock.tryLock(0, TimeUnit.SECONDS)</code>).</p>

<p>Giờ đặt câu hỏi "nếu… thì sao": <strong>nếu hai luồng dùng <code>tryLock()</code> để né deadlock, hễ hụt khoá thứ hai thì lịch sự nhả khoá thứ nhất rồi lập tức thử lại theo đúng cùng một nhịp thì chuyện gì xảy ra?</strong> Bạn vừa đổi deadlock lấy <strong>livelock</strong>!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Livelock nhịp 1</span><span class="lz-t">Cùng lấy khoá 1</span><span class="lz-d"><code>worker-alpha</code> lấy <code>cacheLock</code>; cùng tích tắc đó <code>worker-beta</code> lấy <code>walLock</code>.</span></div>
<div class="lz-step"><span class="lz-k">Livelock nhịp 2</span><span class="lz-t">Cùng hụt <code>tryLock()</code></span><span class="lz-d">Alpha hụt <code>walLock</code>; Beta hụt <code>cacheLock</code>. Không ai bị chặn ngủ — cả hai vẫn <code>RUNNABLE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Livelock nhịp 3</span><span class="lz-t">Cùng nhả, cùng lặp</span><span class="lz-d">Cả hai nhả khoá rồi lặp ngay theo nhịp đối xứng 100 % → bão thử lại, 0 việc hoàn thành.</span></div>
<div class="lz-step"><span class="lz-k">Sửa bằng jitter</span><span class="lz-t">Phá tính đối xứng</span><span class="lz-d">Mỗi luồng lùi ngẫu nhiên (<code>ThreadLocalRandom</code>) hoặc tung đồng xu nhường một nhịp; một bên lấy đủ cả hai khoá và chạy xong.</span></div>
</div>

<h4>Chạy thử từng bước — tái hiện livelock 100 % bằng Java thuần rồi phá vỡ bằng độ lệch ngẫu nhiên</h4>
<p>Trong <code>04-java-livelock-repro.java</code>, hai luồng (<code>worker-alpha</code> và <code>worker-beta</code>) đều cần đồng thời <code>cacheLock</code> và <code>walLock</code>. Một <code>CyclicBarrier(2)</code> ép hai luồng đi đồng nhịp để bạn nhìn tận mắt livelock tái hiện chắc chắn 100 %, còn <code>ThreadMXBean.getCurrentThreadCpuTime()</code> đo thời gian CPU thật đã bị đốt trong lúc không có việc nào xong:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</span>
boolean acquiredFirst = !skipNext &amp;&amp; first.tryLock();
skipNext = false;
step.await(); <span class="tok-comment">// pha 1: cả hai luồng đã giữ (hoặc nhường) khoá thứ nhất</span>

boolean acquiredSecond = acquiredFirst &amp;&amp; second.tryLock();
step.await(); <span class="tok-comment">// pha 2: không ai nhả khoá đầu trước khi bên kia thử xong khoá thứ hai</span>

if (acquiredFirst) {
    try {
        if (acquiredSecond) {
            try { completed.incrementAndGet(); } finally { second.unlock(); }
        } else {
            wastedRetries.incrementAndGet();
            if (withJitter &amp;&amp; ThreadLocalRandom.current().nextBoolean()) {
                skipNext = true; <span class="tok-comment">// tung đồng xu ngẫu nhiên phá nhịp đối xứng</span>
            }
        }
    } finally { first.unlock(); }
}</code></pre>
<p>Chạy trên JDK 21 (một lần chạy đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — thời gian trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</code></pre>
<div class="out">Reproducing Java livelock vs symmetry-breaking jitter:
1. Lockstep livelock   | rounds=50000 | completed=     0 | wastedRetries=100000 | wall= 364.4 ms | threadCpu= 374.4 ms
2. Random yield        | rounds=50000 | completed= 14215 | wastedRetries= 57164 | wall= 321.5 ms | threadCpu= 326.7 ms</div>
<p>Nhìn dòng 1 kìa: <strong>0 tác vụ hoàn thành</strong>, <strong>100.000 lần khoá-hụt-nhả vô ích</strong>, và <strong>tổng CPU của cả hai luồng (374,4 ms) ≈ thời gian đồng hồ tường (364,4 ms)</strong> — nghĩa là mỗi luồng ăn khoảng ~51 % một lõi CPU mà chẳng xong việc nào. Hãy hiểu rõ vì sao: đây là <em>livelock mô phỏng</em> ép đồng nhịp bằng cách gọi <code>CyclicBarrier.await()</code> ba lần mỗi vòng để tái hiện chắc chắn 100 %; do luồng phải đỗ (park) chờ nhau tại barrier nên thread dump chụp lúc chạy demo này thường thấy trạng thái <code>WAITING</code> ở <code>CyclicBarrier</code>. Trái lại, <strong>livelock thật trên production</strong> dùng vòng <code>tryLock()</code> tự quay (không có barrier), và <em>đó mới là loại</em> giữ trạng thái <code>RUNNABLE</code> liên tục và đốt CPU tới ~100 % mỗi luồng! Bật đồng xu ngẫu nhiên ở dòng 2 nâng kết quả từ <strong>0</strong> lên <strong>14.215 tác vụ hoàn thành</strong> (khoảng ~28 % trên tổng 50.000 vòng cố định, vẫn còn 57.164 lần thử hụt — không so sánh trực tiếp thời gian tường 321,5 ms với 364,4 ms được vì vòng bỏ qua/hụt ít thao tác hơn vòng hoàn thành). Điểm mấu chốt: độ lệch ngẫu nhiên (jitter) chỉ <strong>cải thiện tỷ lệ thành công</strong> chứ không đảm bảo tuyệt đối mọi lượt đều thắng, nên ngoài thực tế luôn ghép vòng <code>tryLock</code> với <strong>số lần thử có trần + lùi luỹ thừa có độ lệch ngẫu nhiên (exponential backoff with jitter)</strong> dùng <code>ThreadLocalRandom</code> (tuyệt đối không dùng chung một <code>new Random()</code> vì nó tranh chấp hạt giống <code>AtomicLong</code> bên trong!).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Livelock kiểu "thông điệp độc" (Poison Message) trong consumer Spring / Kafka / RabbitMQ.</strong> Livelock trên backend không chỉ xảy ra ở <code>tryLock()</code>. Giả sử consumer đọc một sự kiện JSON hỏng cấu trúc, ném ngoại lệ rồi trả về broker với cờ <code>requeue = true</code> (không có độ trễ, không giới hạn số lần thử, không có Dead-Letter Queue — hàng đợi thư chết). Broker đẩy đúng thông điệp đó lên ngay đầu hàng đợi; consumer lại đọc nó sau vài mili giây, lại lỗi, lại requeue — vô tận. CPU dựng cột, log ghi đầy ổ đĩa, và toàn bộ đơn hàng hợp lệ đứng sau bị kẹt cứng. Luôn đặt trần số lần thử lại, lùi ngẫu nhiên và đẩy thông điệp hỏng sang Dead-Letter Queue (DLQ).</p></div>

<h3>5. Chết đói (Starvation) trong Java: khoá không công bằng (<code>NonfairSync</code>) và pool lồng nhau</h3>
<p>Trên backend Java thực chiến, chết đói hay gặp nhất ở hai chỗ: <strong>khoá không công bằng bên trong AQS</strong> và <strong>deadlock chết đói trong thread pool lồng nhau</strong>.</p>

<h4>5A. Vì sao <code>new ReentrantLock()</code> mặc định không công bằng — đọc thẳng mã nguồn OpenJDK 21</h4>
<p>Mở song song <code>ngu-canh/jdk-src/ReentrantLock.java</code> (dòng 220–287) và <code>ngu-canh/jdk-src/AbstractQueuedSynchronizer.java</code> (dòng 1318–1325):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ OpenJDK 21: ReentrantLock.java (dòng 220-287) &amp; AbstractQueuedSynchronizer.java (dòng 1318-1325)</span>
static final class NonfairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        if (compareAndSetState(0, 1)) { <span class="tok-comment">// LẦN THỬ ĐẦU KHÔNG KIỂM HÀNG ĐỢI — chen ngang luôn!</span>
            setExclusiveOwnerThread(current);
            return true;
        }
        ...
    }
}

static final class FairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        int c = getState();
        if (c == 0) {
            if (!hasQueuedThreads() &amp;&amp; compareAndSetState(0, 1)) { <span class="tok-comment">// nhường nếu ĐÃ có luồng xếp hàng</span>
                setExclusiveOwnerThread(current);
                return true;
            }
        }
        ...
    }
    protected final boolean tryAcquire(int acquires) {
        if (getState() == 0 &amp;&amp; !hasQueuedPredecessors() &amp;&amp;
            compareAndSetState(0, acquires)) {
            setExclusiveOwnerThread(Thread.currentThread());
            return true;
        }
        return false;
    }
}

<span class="tok-comment">// Trong AbstractQueuedSynchronizer.java (dòng 1318): kiểm xem có luồng nào đứng trước mình trong hàng CLH không</span>
public final boolean hasQueuedPredecessors() {
    Thread first = null; Node h, s;
    if ((h = head) != null &amp;&amp; ((s = h.next) == null ||
                               (first = s.waiter) == null ||
                               s.prev == null))
        first = getFirstQueuedThread();
    return first != null &amp;&amp; first != Thread.currentThread();
}</code></pre>
<p>Lần theo chuyện gì xảy ra khi Luồng A nhả khoá <code>NonfairSync</code> trong lúc Luồng B đang ngủ ở đầu hàng đợi AQS: Luồng A gọi <code>unlock()</code> để đánh thức Luồng B (tốn vài micro giây để hệ điều hành đánh thức và chuyển ngữ cảnh). Đúng trong vài micro giây hở đó, Luồng A — vẫn đang chạy nóng trên lõi CPU — quay vòng lặp, gọi <code>lock()</code> → <code>NonfairSync.initialTryLock()</code> → bắn lệnh <code>compareAndSetState(0, 1)</code> và <strong>giật lại khoá ngay trước mũi</strong> khi Luồng B còn chưa kịp tỉnh dậy! Cơ chế chen ngang (barging) này đẩy tổng thông lượng lên rất cao (ít chuyển ngữ cảnh, dữ liệu còn nóng trong cache L1), nên Doug Lea chọn <code>NonfairSync</code> làm mặc định. Mặt trái: dưới tranh chấp liên tục, những luồng kém may bị bỏ đói với thời gian chờ đuôi cực lớn.</p>

<p><strong>Đo tận mắt cả hai mặt</strong> bằng <code>05-unfair-vs-fair-starvation.java</code> (8 luồng tranh nhau một khoá trong 400 ms, một lần chạy đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — số liệu trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/05-unfair-vs-fair-starvation.java</code></pre>
<div class="out">=== Warm-up (ignored) ===
Per-thread acquisitions: [15791, 14761, 17533, 13577, 14423, 12129, 12115, 9885]
Total=110,214 | min=9,885 | max=17,533 | max/min=1.77x | worstSingleWait=15.93 ms
--- Measured runs (400 ms, 8 contending threads) ---
=== NonfairSync (default: new ReentrantLock(false)) ===
Per-thread acquisitions: [11229, 17610, 14740, 11531, 13532, 18568, 13522, 20759]
Total=121,491 | min=11,229 | max=20,759 | max/min=1.85x | worstSingleWait=44.53 ms
=== FairSync    (fair:    new ReentrantLock(true)) ===
Per-thread acquisitions: [10380, 10379, 10379, 10379, 10379, 10379, 10378, 10380]
Total=83,033 | min=10,378 | max=10,380 | max/min=1.00x | worstSingleWait=0.24 ms</div>
<p>Đọc kỹ hai con số biết nói đó — đây chính là đánh đổi kỹ thuật mà phỏng vấn viên 3–4 năm muốn nghe:</p>
<ul>
<li><strong>Thông lượng (throughput):</strong> <code>NonfairSync</code> chạy xong <strong>121.491</strong> lượt so với <strong>83.033</strong> lượt của <code>FairSync</code> (bật công bằng làm tổng thông lượng giảm ~31,7 % trong lần chạy này do mỗi lượt bàn giao đều phải đánh thức luồng kế tiếp).</li>
<li><strong>Chết đói / Độ trễ đuôi (tail latency):</strong> Với <code>NonfairSync</code>, luồng may mắn nhất ăn gần gấp đôi luồng thiệt nhất (<code>20.759</code> so với <code>11.229</code>, tỷ lệ <code>1,85x</code>) và có lượt chờ một phát tới <strong>44,53 ms</strong> chỉ để vào một vùng găng vài micro giây! Sang <code>FairSync</code>, cả 8 luồng đều tăm tắp <code>10.378–10.380</code> lượt (tỷ lệ <code>1,00x</code>) và lượt chờ tệ nhất tụt thẳng xuống còn <strong>0,24 ms</strong>!</li>
</ul>
<p><em>Lưu ý đo lường:</em> Các con số cụ thể trên (121k so với 83k lượt; chờ tệ nhất 44,53 ms so với 0,24 ms) là kết quả một lần chạy trên máy 10 lõi. Khi chạy lại trên máy khác hoặc ở thời điểm khác, số liệu sẽ dao động theo bộ lập lịch OS và số lõi — chỉ xu hướng tổng quát (<code>NonfairSync</code> cho thông lượng cao hơn còn <code>FairSync</code> thu hẹp mạnh độ trễ đuôi) mới đáng tin.</p>
<p>Nguyên tắc chọn: giữ mặc định <code>NonfairSync</code> cho vùng găng ngắn, ít tranh chấp; chỉ chuyển sang <code>new ReentrantLock(true)</code> khi thời gian giữ khoá tương đối dài so với chi phí chuyển ngữ cảnh hoặc yêu cầu độ trễ đuôi p99 công bằng quan trọng hơn thông lượng đỉnh.</p>

<h4>5B. Deadlock chết đói do pool lồng nhau — "cái chết" mà <code>jstack</code> KHÔNG BAO GIỜ báo</h4>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Bài 9.3</a> ta đã gặp cảnh <code>CompletableFuture.join()</code> lồng nhau làm treo pool cố định. Đúng thảm hoạ đó cũng xảy ra với <code>ExecutorService.submit()</code> + <code>Future.get()</code> thuần tuý: giả sử một <code>ThreadPoolExecutor</code> 2 luồng đang chạy 2 tác vụ cha, và mỗi tác vụ cha lại nộp một tác vụ con vào <strong>chính pool đó</strong> rồi gọi chặn <code>child.get()</code>. Cả hai luồng thợ đều bị tác vụ cha chiếm giữ ngồi chờ con; cả hai tác vụ con nằm yên trong <code>BlockingQueue</code> chờ một luồng rảnh. Không hề có vòng tròn giữ khoá nào nên <strong>cả <code>ThreadMXBean.findDeadlockedThreads()</code> lẫn <code>jcmd Thread.print -l</code> đều KHÔNG báo deadlock!</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared-pool-1</code> và <code>shared-pool-2</code> bị tác vụ cha chiếm kín</div><div class="lz-nsub">Cả hai luồng thợ nộp <code>child-1</code> và <code>child-2</code> vào chính hàng đợi của pool đó rồi gọi <code>child.get()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hàng đợi có 2 tác vụ con sẵn sàng — nhưng 0 luồng rảnh</div><div class="lz-nsub">Cả hai luồng thợ đều đỗ ngủ ở trạng thái <code>WAITING (parking)</code> / <code>TIMED_WAITING</code> tại <code>FutureTask.awaitDone</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>ThreadMXBean</code> và <code>jcmd Thread.print -l</code> báo: 0 deadlock!</div><div class="lz-nsub">Không có vòng monitor hay <code>AbstractOwnableSynchronizer</code> nào — bộ dò của HotSpot hoàn toàn im lặng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cách sửa: tách pool vách ngăn (<code>outerPool</code> → <code>innerPool</code>)</div><div class="lz-nsub">Tác vụ cha chạy trên <code>outer-pool</code>; tác vụ con chạy trên <code>inner-pool</code>. Kể cả khi tầng ngoài kín 100 %, tầng trong vẫn luôn có luồng rảnh để kéo việc ra.</div></div></div>
</div>

<p>Chạy <code>06-nested-pool-starvation.java</code> để nhìn tận mắt thread dump <code>Thread.print -l</code> lúc pool đang chết đói, rồi xem bản tách pool vách ngăn (bulkhead) chạy xong trong chưa tới 1 mili giây (một lần chạy đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi):</p>
<pre><code class="language-bash">java chay/jvc-10-1-deadlock-livelock/06-nested-pool-starvation.java</code></pre>
<div class="out">=== Part A: Nested submit + Future.get() on SAME 2-thread pool ===
While both parents are stuck:
  activeWorkers=2, queuedChildTasks=2
  findDeadlockedThreads()=null
  Thread.print -l contains 'deadlock'? false
--- Relevant threads from Thread.print -l ---
"shared-pool-1" #28 [33795] daemon prio=5 os_prio=31 cpu=0.37ms elapsed=0.23s tid=0x000000758b0b8000 nid=33795 waiting on condition  [0x000000016ec06000]
   java.lang.Thread.State: TIMED_WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701fee91b0&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.parkNanos(java.base@21.0.9/LockSupport.java:269)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:497)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:203)
	at NestedPoolStarvation.parentTask(06-nested-pool-starvation.java:35)
…
"shared-pool-2" #29 [42243] daemon prio=5 os_prio=31 cpu=0.22ms elapsed=0.22s tid=0x000000758b0b8700 nid=42243 waiting on condition  [0x000000016ee12000]
   java.lang.Thread.State: TIMED_WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701ff11b80&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.parkNanos(java.base@21.0.9/LockSupport.java:269)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:497)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:203)
	at NestedPoolStarvation.parentTask(06-nested-pool-starvation.java:35)
…
  p1 result -&gt; TIMEOUT after 800 ms (starved waiting for child-1)
  p2 result -&gt; child-2 ran on shared-pool-1
=== Part B: Bulkhead fix (separate outerPool + innerPool) ===
  f1 result -&gt; child-1 ran on inner-pool-2
  f2 result -&gt; child-2 ran on inner-pool-1
  completed both in 0.8 ms</div>
<p>Đọc kỹ hai bài học vàng ngay trong output chạy thật đó:</p>
<ol>
<li><code>findDeadlockedThreads()=null</code> và <code>Thread.print -l contains 'deadlock'? false</code> — vậy mà toàn bộ luồng của <code>shared-pool</code> đều đang kẹt tại <code>FutureTask.awaitDone</code> trong khi <code>queuedChildTasks=2</code>! Trên production, <strong>đúng dấu vân tay stack này</strong> (toàn bộ luồng pool ngủ ở <code>FutureTask.awaitDone</code> hay <code>CompletableFuture.waitingGet</code> còn hàng đợi khác rỗng) là cách duy nhất để bạn nhận ra deadlock chết đói pool.</li>
<li>Nhìn kỹ dòng <code>p2 result</code> ở cuối Phần A: thực tế cả hai tác vụ cha cùng đặt hạn chờ 800 ms và chỉ lệch nhau vài micro giây. Vì hàng đợi của pool là FIFO, khi <code>p1</code> văng <code>TimeoutException</code> và nhả <code>shared-pool-1</code>, <code>shared-pool-1</code> phải nhặt chạy <code>child-1</code> <strong>trước</strong> (chạy vô ích vì <code>p1</code> đã bỏ cuộc) rồi mới tới <code>child-2</code>. Việc <code>p2</code> hoàn thành hay cũng dính <code>TIMEOUT</code> phụ thuộc hoàn toàn vào đua giờ — chạy lại demo hoàn toàn có thể ra <code>TIMEOUT</code> ở <strong>cả hai</strong> <code>p1</code> và <code>p2</code>! Bài học đúng là timeout chỉ giải phóng luồng đang kẹt (tránh treo vô hạn như khi viết <code>child.get()</code> không thời hạn), chứ <strong>không</strong> đảm bảo việc con kịp chạy. Cách sửa tận gốc ở Phần B (tách riêng <code>outerPool</code> và <code>innerPool</code>, hoặc ghép bất đồng bộ bằng <code>CompletableFuture.thenCompose</code>) hoàn thành cả hai yêu cầu chỉ trong <strong>0,8 ms</strong>.</li>
</ol>
<div class="callout warn">
<p><strong>Hai dạng chết đói pool / map phổ biến khác trong Java cần cảnh giác:</strong></p>
<ul>
<li><strong>Cạn <code>ForkJoinPool.commonPool()</code> vì chặn I/O trong <code>CompletableFuture.supplyAsync(...)</code>:</strong> gọi <code>supplyAsync(blockingIo)</code> mà không truyền <code>Executor</code> riêng sẽ đẩy tác vụ vào <code>commonPool()</code> dùng chung toàn JVM (cỡ <code>số lõi - 1</code>), nhanh chóng ghim kín mọi luồng thợ và bỏ đói hàng loạt chuỗi bất đồng bộ cũng như parallel stream khác trong ứng dụng — luôn truyền executor I/O tách biệt (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Bài 9.3</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">Bài 9.2</a>).</li>
<li><strong>Gọi đệ quy <code>ConcurrentHashMap.computeIfAbsent(...)</code>:</strong> <code>computeIfAbsent</code> giữ khoá <code>synchronized</code> trên nút đầu bucket (bin) trong suốt lúc chạy hàm tính giá trị. Gọi đệ quy <code>computeIfAbsent</code> trên chính map đó bên trong callback sẽ ném <code>IllegalStateException("Recursive update")</code> trên JDK 9+ (và từng treo vĩnh viễn trên JDK 8) nếu rơi vào cùng bucket — còn nếu callback chờ một luồng/pool khác cập nhật cùng bucket (hoặc hai luồng chạm hai bucket ngược chiều), nó tạo ngay deadlock khoá bucket. Hãy giữ hàm mapping ngắn, thuần và không chặn.</li>
</ul>
</div>

<h3>6. So sánh với Node.js — và góc nhìn kẻ xấu (tấn công DoS bằng lỗi sống còn)</h3>
<p>Quen tay từ Node.js (<a href="/courses/nodejs">khoá Node.js</a>), bạn có thể nghĩ "event loop đơn luồng của Node không có deadlock". Đúng một nửa, nhưng nguy hiểm ở nửa còn lại! Node.js không bị deadlock kiểu hai luồng tranh monitor <code>synchronized</code> trên heap JavaScript, nhưng vẫn gặp <strong>đúng cả ba hình dạng lỗi sống còn</strong> ở tầng cao hơn:</p>
<table>
<thead>
<tr><th>Lỗi sống còn</th><th>Backend Java đa luồng</th><th>Tương đương trong Node.js / Express</th></tr>
</thead>
<tbody>
<tr><td><strong>Deadlock</strong></td><td>Khoá <code>synchronized</code> / <code>ReentrantLock</code> ngược thứ tự; cạn connection pool HikariCP</td><td>Hai <code>Promise</code> hoặc async mutex <code>await</code> vòng tròn; khoá dòng PostgreSQL ngược thứ tự; cạn <code>pg.Pool</code> khi một handler giữ kết nối 1 rồi <code>await</code> xin kết nối 2</td></tr>
<tr><td><strong>Livelock</strong></td><td>Vòng <code>tryLock()</code> đối xứng không jitter; vòng requeue thông điệp độc Kafka/RabbitMQ</td><td>Middleware thử lại với độ trễ cố định dội bão kết nối vào DB vừa sống lại (thundering herd); đệ quy retry <code>Promise</code> không trần</td></tr>
<tr><td><strong>Chết đói</strong></td><td><code>ReentrantLock</code> không công bằng chen ngang; <code>ThreadPoolExecutor</code> lồng nhau</td><td>Vòng lặp CPU đồng bộ hoặc <code>process.nextTick()</code> đệ quy bỏ đói toàn bộ pha I/O và timer của libuv (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">HĐH 3.5</a>)</td></tr>
</tbody>
</table>

<h4>Góc nhìn kẻ xấu: biến lỗi sống còn thành đòn đánh sập dịch vụ (Application-level DoS)</h4>
<p>Kẻ xấu không cần băng thông lớn để đánh gục một API Java nếu tìm ra lỗ hổng sống còn:</p>
<ul>
<li><strong>Kích hoạt deadlock có chủ đích ở 0 % CPU:</strong> Nếu một endpoint khoá hai tài nguyên theo đúng thứ tự người dùng gửi lên (vd <code>POST /transfer?from=A&amp;to=B</code> hoặc gộp hai giỏ hàng/kho), chỉ cần bắn song song từng cặp request <code>(A, B)</code> và <code>(B, A)</code> liên tục là khoá chết toàn bộ luồng worker của Tomcat trong khi CPU vẫn đứng gần 0 % — bộ tự mở rộng (autoscaler) dựa trên CPU thậm chí không hề biết để bật thêm pod!</li>
<li><strong>Làm chết đói pool bằng tác vụ lồng nhau hoặc thông điệp độc:</strong> Gửi loạt request kích hoạt tác vụ lồng trên cùng pool (hoặc đẩy payload sai định dạng vào hàng đợi thiếu trần retry/DLQ) sẽ chiếm trọn luồng thợ khiến mọi người dùng thật nhận lỗi 504 Gateway Timeout.</li>
</ul>
<p><strong>Bốn lớp phòng thủ bắt buộc:</strong> (1) luôn áp đặt thứ tự khoá toàn cục theo <code>id</code> bất biến cho mọi thao tác đa tài nguyên; (2) không bao giờ gọi <code>lock()</code> hay <code>Future.get()</code> vô thời hạn trên luồng phục vụ người dùng — luôn có deadline và trần retry có jitter; (3) cách ly luồng việc theo vách ngăn pool riêng cùng hàng đợi có giới hạn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Bài 9.1</a>); (4) đặt cảnh báo theo độ trễ HTTP p99, tỷ lệ đầy pool và số luồng <code>BLOCKED</code> — đừng bao giờ chỉ canh biểu đồ CPU.</p>

<h3>7. Ở công ty làm thế nào (và liên hệ dự án CTCache)</h3>
<p>Các đội Java backend chuyên nghiệp chặn lỗi sống còn ngay từ bước review Pull Request và có sẵn quy trình ứng cứu khi sự cố xảy ra:</p>
<ul>
<li><strong>Checklist review PR bắt buộc:</strong> (1) Mọi đoạn mã lấy từ 2 khoá trở lên phải ghi chú rõ thứ tự khoá (lock hierarchy); (2) <strong>Quy tắc Open Calls</strong> — cấm gọi HTTP, truy vấn SQL hay gọi bean Spring khác bên trong khối đang giữ khoá JVM; (3) cấm gọi <code>Future.get()</code> hay <code>CompletableFuture.join()</code> không có timeout trên luồng xử lý request; (4) đặt tên luồng có nghĩa cho mọi pool qua <code>ThreadFactory</code> (<code>order-outer-</code>, <code>payment-inner-</code>) vì tên mặc định <code>pool-4-thread-17</code> làm mất hàng chục phút đoán mò lúc đọc thread dump.</li>
<li><strong>Watchdog <code>ThreadMXBean</code> trên production:</strong> Nhiều hệ thống gắn chỉ số trạng thái luồng (<code>jvm.threads.states</code> của Micrometer / Spring Boot Actuator) và chạy một tác vụ nền nhẹ gọi <code>findDeadlockedThreads()</code> mỗi 30–60 giây để bắn cảnh báo khẩn (hoặc báo trạng thái readiness không khoẻ cho Kubernetes). <strong>Lưu ý sống còn:</strong> <code>findDeadlockedThreads()</code> kích hoạt điểm dừng safepoint của JVM để quét ngăn xếp và quyền sở hữu khoá — <em>tuyệt đối không</em> gọi nó trong đường xử lý request nóng hay vòng lặp dày!</li>
<li><strong>Luật ứng cứu số 1 — chụp dump TRƯỚC khi khởi động lại:</strong> Khi container treo ở 0 % CPU, thói quen tệ nhất là vội gõ <code>docker restart</code> hay <code>kubectl delete pod</code>, xoá sạch toàn bộ hiện trường. Luôn chạy <code>jcmd &lt;pid&gt; Thread.print -l &gt; dump-1.txt</code> trước khi restart (kỹ thuật chụp nhiều dump cách nhau để phân tích CPU 100 % và tranh chấp khoá sẽ đi sâu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Bài 12.3</a>).</li>
</ul>

<div class="note-ct"><p><strong>Nối thẳng vào dự án xuyên suốt khoá — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a>:</strong> Bất kỳ lệnh đa khoá nào chạm tới hai phân vùng khác nhau của CTCache (như <code>RENAME oldKey newKey</code> hay cân bằng tải giữa <code>shard[i]</code> và <code>shard[j]</code>) đều phải tính <code>int first = Math.min(i, j); int second = Math.max(i, j);</code> và khoá <code>shards[first].lock</code> trước <code>shards[second].lock</code> (nếu <code>i == j</code> thì chỉ khoá một lần). Tương tự, pool xử lý lệnh TCP tuyệt đối không nộp tác vụ ghi đĩa WAL chặn ngược về chính nó — tầng lưu trữ WAL chạy trên một executor đơn luồng tách biệt hoàn toàn (bulkhead), triệt tiêu nguy cơ chết đói pool lồng nhau.</p></div>

<h3>8. Phỏng vấn viên sẽ hỏi (Thực tập → 3–4 năm)</h3>

<p><strong>1. [Thực tập / Fresher] Làm sao phân biệt deadlock, livelock và chết đói (starvation) qua biểu đồ CPU, trạng thái <code>Thread.State</code> và thread dump?</strong></p>
<ul>
<li><strong>Câu trả lời mẫu:</strong> Ở <strong>deadlock</strong>, các luồng trong vòng dừng tiến triển vĩnh viễn ở mức ~0 % CPU với trạng thái <code>BLOCKED</code> (<code>synchronized</code>) hoặc <code>WAITING (parking)</code> (<code>ReentrantLock</code>). Ở <strong>livelock</strong>, các luồng vẫn hoạt động (<code>RUNNABLE</code>, đốt CPU) vì liên tục phản ứng qua lại với nhau (như lấy khoá, hụt <code>tryLock</code>, nhả khoá rồi lặp đồng nhịp) nhưng 0 việc hoàn thành. Ở <strong>chết đói</strong>, hệ thống nhìn chung vẫn xử lý được việc, chỉ riêng một số luồng chờ vô hạn hoặc dính độ trễ đuôi cực lớn do khoá không công bằng hay pool bị chiếm kín.</li>
<li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Tại sao hệ thống cảnh báo khi CPU vượt 80 % lại không bao giờ báo động lúc xảy ra deadlock?"</em> → Vì luồng bị deadlock đã bị nhân hệ điều hành cho ngủ chờ monitor hoặc <code>LockSupport.park</code>, gần như không tiêu tốn CPU; thậm chí biểu đồ CPU còn <em>tụt xuống</em> khi dịch vụ chết cứng.</li>
<li><strong>Lỗi hay gặp:</strong> Khẳng định "luồng bị deadlock luôn ở trạng thái <code>BLOCKED</code>" — sai! Luồng chờ trên <code>ReentrantLock</code> (<code>lock()</code> hoặc <code>lockInterruptibly()</code>) thường mang trạng thái <code>WAITING (parking)</code>, và là <code>TIMED_WAITING (parking)</code> nếu dùng khoá có hạn như <code>tryLock(timeout, unit)</code>.</li>
</ul>

<p><strong>2. [1–2 năm] <code>ThreadMXBean.findMonitorDeadlockedThreads()</code> khác gì <code>findDeadlockedThreads()</code>, và những deadlock nào CẢ HAI đều bỏ sót?</strong></p>
<ul>
<li><strong>Câu trả lời mẫu:</strong> <code>findMonitorDeadlockedThreads()</code> chỉ tìm được vòng deadlock dùng monitor <code>synchronized</code>. <code>findDeadlockedThreads()</code> tìm được cả monitor lẫn các <em>ownable synchronizer</em> kế thừa <code>AbstractOwnableSynchronizer</code> (như <code>ReentrantLock</code>, <strong>khoá ghi</strong> của <code>ReentrantReadWriteLock</code>), kể cả vòng hỗn hợp giữa hai loại. Tuy nhiên, <strong>cả hai</strong> đều trả về <code>null</code> với deadlock trên công cụ không lưu luồng chủ sở hữu độc quyền: <code>StampedLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, deadlock chết đói <code>Future.get()</code> trong <code>ThreadPoolExecutor</code>, và <strong>khoá đọc của <code>ReentrantReadWriteLock</code></strong> (deadlock "nâng cấp khoá" khi giữ <code>readLock()</code> rồi xin <code>writeLock()</code>, hoặc vòng writer chờ reader).</li>
<li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Tại sao JVM không tự phát hiện được deadlock của <code>StampedLock</code>, <code>Semaphore</code> hay khoá đọc <code>ReentrantReadWriteLock</code>?"</em> → Vì các cơ chế đó không ghi một luồng chủ sở hữu độc quyền trong <code>AbstractOwnableSynchronizer</code> (thậm chí luồng khác vẫn gọi <code>release()</code> hay <code>unlockWrite(stamp)</code> được, còn khoá đọc dùng chung chỉ đếm số lượng mà không phơi bày luồng giữ cho HotSpot), nên HotSpot không có dữ liệu để vẽ cạnh <code>T1 → T2</code> trong đồ thị chờ.</li>
<li><strong>Lỗi hay gặp:</strong> Tin tuyệt đối rằng <code>jstack</code> không in dòng <code>Found one Java-level deadlock</code> nghĩa là dịch vụ không bị deadlock.</li>
</ul>

<p><strong>3. [2–3 năm] Khi cần khoá đồng thời hai đối tượng động không có trường <code>id</code> duy nhất, bạn chống deadlock thế nào? Tại sao chỉ so sánh <code>System.identityHashCode()</code> là chưa đủ an toàn?</strong></p>
<ul>
<li><strong>Câu trả lời mẫu:</strong> Sắp thứ tự khoá theo <code>System.identityHashCode(a)</code> và <code>System.identityHashCode(b)</code>, đồng thời thêm nhánh xử lý đụng độ <code>hashA == hashB</code> bằng một <strong>khoá phân xử dùng chung (<code>TIE_LOCK</code>)</strong>: <code>synchronized (TIE_LOCK) { synchronized (a) { synchronized (b) { ... } } }</code>. Chỉ so sánh <code>identityHashCode</code> mà thiếu <code>TIE_LOCK</code> là chưa đủ vì mã băm 32-bit có thể trùng nhau ở hai đối tượng khác biệt, khiến hai luồng vẫn khoá ngược chiều và deadlock.</li>
<li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không dùng luôn một khoá toàn cục duy nhất cho đỡ phức tạp?"</em> → Một khoá toàn cục sẽ triệt tiêu toàn bộ tính song song giữa các cặp đối tượng độc lập (vd Shard 1↔2 phải chờ Shard 3↔4). Mẫu <code>TIE_LOCK</code> chỉ chặn tuần tự ở xác suất đụng độ hash cực hiếm, giữ nguyên song song cho mọi cặp còn lại.</li>
<li><strong>Lỗi hay gặp:</strong> Dùng <code>obj.hashCode()</code> thay vì <code>System.identityHashCode(obj)</code> — hàm <code>hashCode()</code> có thể bị ghi đè trả về giá trị trùng hàng loạt hoặc đổi khi trường thay đổi, phá hỏng thứ tự khoá!</li>
</ul>

<p><strong>4. [3–4 năm] Tại sao <code>new ReentrantLock()</code> mặc định là không công bằng (<code>NonfairSync</code>) dù dễ gây chết đói, và vì sao gọi <code>tryLock()</code> trên khoá công bằng vẫn phá vỡ công bằng?</strong></p>
<ul>
<li><strong>Câu trả lời mẫu:</strong> Trong <code>ReentrantLock.java</code> của OpenJDK 21, <code>NonfairSync.initialTryLock()</code> gọi ngay <code>compareAndSetState(0, 1)</code> mà không kiểm hàng đợi AQS. Cho phép luồng đang chạy nóng chen ngang giúp tránh khoảng chết lúc hệ điều hành đánh thức luồng đang ngủ, thường đẩy thông lượng lên cao hơn (ở một lần chạy Demo 05 trên máy 10 lõi đo được 121k so với 83k lượt trong 400 ms; số cụ thể sẽ dao động khi chạy lại nhưng xu hướng vẫn ổn định), đổi lại có rủi ro chờ đuôi rất dài (44,53 ms so với 0,24 ms của <code>FairSync</code> trong lần chạy mẫu đó). Ngay cả khi khởi tạo <code>new ReentrantLock(true)</code>, hàm <code>tryLock()</code> không tham số vẫn gọi <code>Sync.tryLock()</code> cố tình bỏ qua <code>hasQueuedPredecessors()</code> để lấy khoá rảnh tức thì; muốn thử không chờ nhưng vẫn tôn trọng hàng đợi công bằng phải gọi <code>tryLock(0, TimeUnit.SECONDS)</code>.</li>
<li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Bật <code>new ReentrantLock(true)</code> có bảo đảm bộ lập lịch hệ điều hành chia CPU công bằng tuyệt đối cho mọi luồng không?"</em> → Không! Chính Javadoc của <code>ReentrantLock</code> đã cảnh báo: khoá công bằng chỉ đảm bảo thứ tự cấp khoá FIFO khi có tranh chấp trong hàng đợi AQS, không đảm bảo hệ điều hành lập lịch mọi luồng đều như nhau trước khi chúng tới gọi <code>lock()</code>.</li>
<li><strong>Lỗi hay gặp:</strong> Bật <code>fair = true</code> tràn lan cho mọi khoá "cho yên tâm", làm sụt mạnh thông lượng dịch vụ khi tải cao.</li>
</ul>

<p><strong>5. [3–4 năm] Dịch vụ Spring Boot của bạn treo cứng ở 0 % CPU. Bạn chạy <code>jcmd &lt;pid&gt; Thread.print -l</code> nhưng KHÔNG có dòng <code>Found one Java-level deadlock</code> nào. Ba nguyên nhân hàng đầu là gì và bạn đọc dump ra sao?</strong></p>
<ul>
<li><strong>Câu trả lời mẫu:</strong> Nhìn điểm dừng chung của tất cả luồng worker trong dump: (1) <strong>Deadlock chết đói pool</strong> — toàn bộ luồng của một pool cố định đang ở <code>WAITING</code>/<code>TIMED_WAITING</code> tại <code>FutureTask.awaitDone</code> hoặc <code>CompletableFuture.waitingGet</code> chờ tác vụ con kẹt trong hàng đợi của chính pool đó, hoặc <code>ForkJoinPool.commonPool()</code> bị cạn vì <code>CompletableFuture.supplyAsync</code> chạy I/O chặn mà không truyền executor riêng; (2) <strong>Deadlock cạn pool kết nối DB hoặc khoá bucket</strong> — một request giữ kết nối DB #1 rồi gọi nhánh con/giao dịch <code>REQUIRES_NEW</code> chờ <code>HikariPool.getConnection</code> lấy kết nối #2 khi pool đã cạn, hoặc gọi đệ quy/chéo luồng <code>ConcurrentHashMap.computeIfAbsent</code> kẹt trên khoá bucket; (3) <strong>Deadlock trên công cụ không chủ sở hữu / khoá dùng chung hoặc I/O mạng không timeout</strong> — các luồng đỗ trên <code>StampedLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, nâng cấp khoá <code>ReentrantReadWriteLock</code> (<code>readLock → writeLock</code>) hoặc <code>SocketInputStream.socketRead0</code>.</li>
<li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Tăng gấp đôi kích thước thread pool có sửa dứt điểm được deadlock chết đói pool lồng nhau không?"</em> → Không bao giờ! Một đợt tải gấp đôi (<code>2N</code> request cha đến cùng lúc) vẫn lấp kín cả <code>2N</code> luồng và treo y hệt. Phải tách pool vách ngăn (bulkhead) giữa tác vụ cha và tác vụ con, hoặc chuyển sang ghép bất đồng bộ không chặn (<code>thenCompose</code>).</li>
<li><strong>Lỗi hay gặp:</strong> Khởi động lại pod ngay mà không chụp thread dump, hoặc tăng cỡ pool rồi tưởng lỗi đã hết.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đủ 4 kịch bản của <code>chay/jvc-10-1-deadlock-livelock/01-threadmxbean-blindspots.java</code> (<code>sync</code>, <code>reentrant</code>, <code>mixed</code>, <code>stamped</code>). Tự viết thêm kịch bản thứ năm <code>semaphore</code> dùng hai <code>new Semaphore(1)</code> gọi <code>acquire()</code> ngược chiều nhau, chạy và xác nhận cả <code>findMonitorDeadlockedThreads()</code> lẫn <code>findDeadlockedThreads()</code> đều trả về <code>null</code>.</li>
<li>Chạy <code>java chay/jvc-10-1-deadlock-livelock/02-dump-reentrant-deadlock.java</code>. Tìm hai địa chỉ hex dưới mục <code>Locked ownable synchronizers:</code> và đối chiếu khớp với hai địa chỉ ở khối <code>Found one Java-level deadlock:</code>. Sau đó sửa <code>migrateNaive</code> theo thứ tự <code>from.id &lt; to.id</code> và xác nhận dump báo 0 deadlock.</li>
<li>Chạy <code>java chay/jvc-10-1-deadlock-livelock/04-java-livelock-repro.java</code>. Sửa Kịch bản 1 bằng cách chèn một khoảng nghỉ <em>cố định</em> giống nhau cho cả hai luồng thay vì tung đồng xu — quan sát thấy khoảng nghỉ cố định không phá được nhịp đối xứng, còn lùi ngẫu nhiên phá ngay lập tức.</li>
<li>Chạy <code>java chay/jvc-10-1-deadlock-livelock/05-unfair-vs-fair-starvation.java</code> và <code>06-nested-pool-starvation.java</code>. Trong Demo 06, tăng <code>sharedPool</code> từ <code>2</code> lên <code>4</code> luồng rồi nộp đồng thời <code>4</code> tác vụ cha để tự chứng minh tăng cỡ pool <strong>không</strong> chữa được chết đói pool lồng nhau.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn kiểm chứng được điểm mù <code>Semaphore</code> ở Demo 01, khớp đúng cặp địa chỉ hex trong dump của Demo 02, đối chiếu xong nghỉ cố định so với jitter ngẫu nhiên ở Demo 04, và thấy tận mắt pool 4 luồng vẫn chết đói dưới 4 tác vụ cha lồng nhau ở Demo 06.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Liveness failure (lỗi sống còn)</span><span class="v">Lỗi đồng thời khiến chương trình không thể tiến triển về đích (deadlock, livelock hoặc chết đói), dù dữ liệu vẫn nhất quán.</span></div>
<div class="kv"><span class="k"><code>ThreadMXBean.findDeadlockedThreads()</code> (dò deadlock JMX)</span><span class="v">API JMX phát hiện vòng chờ trên cả monitor <code>synchronized</code> lẫn <code>AbstractOwnableSynchronizer</code> (khác <code>findMonitorDeadlockedThreads()</code>).</span></div>
<div class="kv"><span class="k">Ownable synchronizer (bộ đồng bộ có chủ sở hữu)</span><span class="v">Lớp kế thừa <code>AbstractOwnableSynchronizer</code> (như <code>ReentrantLock</code>) lưu rõ luồng độc chiếm để HotSpot in ra trong <code>Thread.print -l</code>.</span></div>
<div class="kv"><span class="k">Tie-breaker lock (khoá phân xử)</span><span class="v">Khoá dự phòng dùng chung chỉ đi vào khi hai đối tượng sắp thứ tự động bị trùng <code>System.identityHashCode()</code>, chặn deadlock do đụng độ băm.</span></div>
<div class="kv"><span class="k">Open call (lời gọi mở)</span><span class="v">Gọi phương thức ngoài, callback hoặc I/O <em>sau khi đã nhả khoá</em> để tránh đảo ngược thứ tự khoá ẩn xuyên nhiều lớp.</span></div>
<div class="kv"><span class="k">Livelock (khoá sống)</span><span class="v">Các luồng vẫn hoạt động (<code>RUNNABLE</code>, đốt CPU) liên tục phản ứng nhường nhau — vd vòng <code>tryLock</code> đối xứng — mà hoàn thành 0 tác vụ.</span></div>
<div class="kv"><span class="k">Barging (chen ngang — <code>NonfairSync</code>)</span><span class="v">Luồng mới tới hoặc vừa nhả khoá giật luôn khoá bằng CAS trước mũi các luồng đang chờ trong hàng đợi AQS, tăng thông lượng nhưng dễ gây chết đói.</span></div>
<div class="kv"><span class="k">Thread-pool starvation deadlock (deadlock chết đói trong pool)</span><span class="v">Mọi luồng thợ của một <code>ThreadPoolExecutor</code> giới hạn đều kẹt ở <code>Future.get()</code>/<code>join()</code> chờ việc con nằm trong chính hàng đợi pool đó — vô hình với bộ dò deadlock của <code>jstack</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>ThreadMXBean.findMonitorDeadlockedThreads()</code> bỏ sót deadlock của <code>ReentrantLock</code> và vòng hỗn hợp; luôn dùng <code>findDeadlockedThreads()</code>, nhưng nhớ rằng <strong>cả hai</strong> đều mù trước các phép chờ không có luồng sở hữu độc quyền (<code>StampedLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, khoá đọc / nâng cấp khoá của <code>ReentrantReadWriteLock</code>, và <code>Future.get()</code> trong pool lồng nhau).</li>
<li>Luôn chụp thread dump bằng <code>jcmd &lt;pid&gt; Thread.print -l</code> (hoặc <code>jstack -l</code>) <em>trước</em> khi khởi động lại JVM bị treo: deadlock <code>ReentrantLock</code> thường mang trạng thái <code>WAITING (parking)</code> (hoặc <code>TIMED_WAITING</code> nếu có hạn) và lộ rõ cặp địa chỉ hex chéo nhau giữa <code>parking to wait for</code> và <code>Locked ownable synchronizers</code>.</li>
<li>Ưu tiên thứ tự khoá toàn cục theo <code>id</code> bất biến thay vì <code>tryLock</code> có hạn khi biết trước tập khoá (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">HĐH 6.1</a>); khi đối tượng không có <code>id</code> duy nhất, ghép <code>System.identityHashCode()</code> với <code>TIE_LOCK</code> để chặn trùng mã băm và tuân thủ nguyên tắc <strong>open calls</strong>.</li>
<li>Thử lại <code>tryLock()</code> đối xứng không có yếu tố ngẫu nhiên biến deadlock thành <strong>livelock</strong> (0 việc xong và 100.000 lần thử vô ích trong mô phỏng đồng nhịp bằng barrier ở Demo 04, còn livelock tự quay thật có thể đốt ~100 % CPU mỗi luồng); jitter ngẫu nhiên qua <code>ThreadLocalRandom</code> giúp cải thiện tỷ lệ tiến triển nên luôn cần đi kèm số lần thử có trần và lùi luỹ thừa.</li>
<li>Mặc định <code>new ReentrantLock(false)</code> (<code>NonfairSync</code>) cho phép chen ngang để đạt thông lượng cao hơn nhưng đánh đổi bằng độ trễ đuôi chết đói (một lần chạy mẫu 10 lõi ở Demo 05: 121k so với 83k lượt và 44,53 ms so với 0,24 ms — số cụ thể sẽ dao động, chỉ xu hướng mới đáng tin); đồng thời nhớ rằng <code>tryLock()</code> không tham số vẫn chen ngang kể cả trên khoá công bằng, còn <code>tryLock(0, TimeUnit.SECONDS)</code> thì tôn trọng hàng đợi.</li>
<li>Nộp tác vụ con và chờ <code>Future.get()</code> lồng trên cùng một <code>ThreadPoolExecutor</code> cố định gây deadlock chết đói mà <code>jstack</code> báo <strong>0 deadlock</strong> — timeout chỉ giải phóng luồng chứ không đảm bảo việc con kịp chạy. Hãy sửa tận gốc bằng tách pool vách ngăn (bulkhead) hoặc <code>thenCompose</code>, đồng thời tránh chặn I/O trên <code>ForkJoinPool.commonPool()</code> và tránh gọi đệ quy <code>ConcurrentHashMap.computeIfAbsent</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ReentrantLock</span><span class="lc-sub">Đặc tả chính thức về tính công bằng, hành vi chen ngang của tryLock() so với tryLock(timeout) và quyền sở hữu khoá.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">Cách AQS kế thừa AbstractOwnableSynchronizer và cài đặt hasQueuedPredecessors() để chặn chen ngang ở khoá công bằng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — StampedLock</span><span class="lc-sub">Vì sao StampedLock dùng con tem thay vì luồng sở hữu — lý do ThreadMXBean.findDeadlockedThreads() không phát hiện được deadlock của nó.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Tài liệu công cụ Java SE 21 — jcmd</span><span class="lc-sub">Hướng dẫn chính thức lệnh jcmd Thread.print -l và các lệnh chẩn đoán JVM khi ứng dụng bị treo.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn gỡ lỗi Java SE 21 — Troubleshooting Guide</span><span class="lc-sub">Tài liệu chính thức của Oracle về chẩn đoán tiến trình treo, đọc thread dump và phân tích Java-level deadlock trong HotSpot.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Virtual threads from the inside: continuations, carriers, pinning, limits and structured concurrency|||10.2 — Virtual thread từ bên trong: continuation, luồng mang, ghim, giới hạn và structured concurrency",
      slug: "jvc-10-2-virtual-thread-ben-trong",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải phẫu virtual thread bên trong JVM JDK 21: Continuation và StackChunk, gắn/tháo và nhảy luồng mang, bộ lập lịch ForkJoinPool chế độ FIFO và UNPARKER, ba nguyên nhân ghim (MONITOR, NATIVE, CRITICAL_SECTION) gồm <clinit> và JEP 491, vách ngăn Semaphore thay vì gom pool, StructuredTaskScope (preview) kèm JSON thread dump, và khi nào virtual thread không giúp gì.",
      // tiêu đề Gemini đề xuất (chưa dùng): 10.2 — Virtual threads: continuations, carriers, pinning & structured concurrency|||10.2 — Virtual thread: continuation, luồng mang, ghim & structured concurrency
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Virtual Threads Internals</span>
<h2>What actually runs underneath a virtual thread — continuations, carriers, pinning, bulkheads and structured concurrency</h2>
<p class="lead">Turning virtual threads on takes one line of configuration, which makes them look like magic. Interviews at the 3–4 year level — and real production incidents — test what happens <em>inside</em> the JVM when a virtual thread blocks, unmounts, hops carriers, pins a carrier on a native frame, or floods a downstream service. By the end of this lesson you will be able to trace a virtual thread from Java bytecode down to <code>Continuation</code>, <code>StackChunk</code>, and the FIFO <code>ForkJoinPool</code> scheduler, diagnose pinning with JFR and JSON thread dumps, enforce backpressure with <code>Semaphore</code>, and explain how <code>StructuredTaskScope</code> eliminates orphan tasks.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5 — Virtual Threads (Java 21)</a> measured 10,000–100,000 sleeping virtual threads against platform threads, introduced <code>spring.threads.virtual.enabled=true</code>, demonstrated <code>synchronized</code> pinning and the July 2024 Netflix incident; <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2 — Virtual Threads in Tomcat</a> load-tested Tomcat and DB connection pools; and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">OS 4.2 — Java Parallel APIs</a> compared five Java concurrency APIs on CPU and HTTP calls. Inside this course, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Lesson 8.3</a> already dissected <code>ObjectMonitor</code> lock records on carrier stacks, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a> measured <code>ThreadLocal</code> heap growth on virtual threads and introduced <code>ScopedValue</code>. <strong>We will not repeat those demos here</strong> — this lesson opens the JVM hood to look at <code>Continuation</code>, <code>StackChunk</code>, the FIFO scheduler, non-preemptive execution, <code>NATIVE</code>/<code>&lt;clinit&gt;</code> pinning, bulkhead backpressure, and Structured Concurrency.</p></div>

<h3>1. Inside a virtual thread: Continuation, StackChunk, and mounting/unmounting</h3>
<p>Picture an architectural studio with a small number of physical drafting desks — say, one desk per CPU core. A <strong>platform thread</strong> is an architect who occupies a desk from the start of a project until the building is finished: even while waiting two days for a client email, their blueprints stay taped to that desk and nobody else can use it. A <strong>virtual thread</strong> is a portable blueprint roll. When the architect works on it, the roll is unrolled onto a desk (<strong>mount</strong>). The moment the task waits for an external reply (socket read, <code>Thread.sleep</code>, <code>BlockingQueue.take</code>, <code>ReentrantLock.lock</code>), the architect rolls the blueprint up, stores it on a shelf in the Java heap (<strong><code>StackChunk</code></strong>), and clears the desk (<strong>unmount</strong>). Another virtual thread immediately unrolls onto that desk. When the reply arrives, <em>any</em> free desk can unroll the saved blueprint and continue from the exact bytecode instruction where it paused.</p>

<p>That portable blueprint roll has a real class name inside OpenJDK 21: <code>jdk.internal.vm.Continuation</code>. A virtual thread is an ordinary Java object (<code>java.lang.VirtualThread</code>, a subclass of <code>java.lang.Thread</code>) whose core job is wiring two internal pieces together: a <code>Continuation</code> that stores its execution state and Java call frames on the heap in linked <code>jdk.internal.vm.StackChunk</code> objects, and a <code>scheduler</code> (a <code>ForkJoinPool</code>) that runs that continuation on OS-backed <strong>carrier threads</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your Java code</span><span class="lz-v">Calls standard blocking APIs: <code>InputStream.read()</code>, <code>Thread.sleep()</code>, <code>BlockingQueue.take()</code>, <code>ReentrantLock.lock()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">java.lang.VirtualThread</span><span class="lz-v">State machine (14 internal states: <code>NEW</code>, <code>RUNNING</code>, <code>PARKING</code>, <code>PARKED</code>, <code>PINNED</code>, <code>YIELDED</code>, <code>TERMINATED</code>…) plus <code>runContinuation</code> and volatile <code>carrierThread</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Continuation + StackChunk</span><span class="lz-v"><code>jdk.internal.vm.Continuation</code> freezes and thaws Java stack frames; unmounted frames live as heap objects (<code>jdk.internal.vm.StackChunk</code>) instead of a ~1 MB native OS stack.</span></div>
<div class="lz-layer"><span class="lz-k">Carrier ForkJoinWorkerThread</span><span class="lz-v">An OS-scheduled platform thread inside <code>VirtualThread.DEFAULT_SCHEDULER</code>. Only while mounted does a virtual thread consume a carrier and a CPU core.</span></div>
</div>

<p>We can verify the exact contract of virtual threads directly in the OpenJDK 21 source file <code>ngu-canh/jdk-src/Thread.java</code> before running a single experiment:</p>
<ul>
  <li><strong>Always daemon:</strong> in <code>Thread.java</code> (lines 2235–2263), <code>isDaemon()</code> unconditionally returns <code>true</code> when <code>isVirtual()</code> is true, and calling <code>setDaemon(false)</code> throws <code>IllegalArgumentException("'false' not legal for virtual threads")</code>. Consequence: a JVM exits as soon as all non-daemon platform threads (such as <code>main</code>) finish — it will <strong>not</strong> wait for stray virtual threads unless you explicitly <code>join()</code> them or close their executor/scope.</li>
  <li><strong>Fixed priority:</strong> in <code>Thread.java</code> (lines 1866–1901), <code>getPriority()</code> always returns <code>Thread.NORM_PRIORITY</code> (5); calling <code>setPriority(10)</code> validates the range and then silently does nothing.</li>
  <li><strong>Special thread group:</strong> in <code>Thread.java</code> (lines 1957–1963, 2929), <code>getThreadGroup()</code> returns a shared virtual group named <code>"VirtualThreads"</code>, and <code>Thread.activeCount()</code> excludes virtual threads.</li>
  <li><strong>Blocking methods branch on <code>instanceof VirtualThread</code>:</strong> in <code>Thread.java</code> (lines 441–447, 506–510), both <code>Thread.yield()</code> and <code>Thread.sleep()</code> check <code>if (currentThread() instanceof VirtualThread vthread)</code> and route to <code>vthread.tryYield()</code> / <code>vthread.sleepNanos(nanos)</code> instead of calling OS native primitives <code>yield0()</code> / <code>sleep0()</code>.</li>
</ul>

<p>Run <code>javap -p</code> on JDK 21's internal classes to see the real fields of <code>VirtualThread</code>, <code>Continuation$Pinned</code>, and <code>StackChunk</code> right on your machine (saved in <code>chay/jvc-10-2-virtual-thread-ben-trong/01b-javap-vt-internals.txt</code>):</p>
<pre><code class="language-bash">javap -p java.lang.VirtualThread
javap -p 'jdk.internal.vm.Continuation$Pinned'
javap -p jdk.internal.vm.StackChunk</code></pre>
<div class="out">=== javap -p java.lang.VirtualThread (key fields &amp; methods) ===
Compiled from "VirtualThread.java"
final class java.lang.VirtualThread extends java.lang.BaseVirtualThread {
  private static final jdk.internal.vm.ContinuationScope VTHREAD_SCOPE;
  private static final java.util.concurrent.ForkJoinPool DEFAULT_SCHEDULER;
  private static final java.util.concurrent.ScheduledExecutorService UNPARKER;
…
  private final java.util.concurrent.Executor scheduler;
  private final jdk.internal.vm.Continuation cont;
  private final java.lang.Runnable runContinuation;
  private volatile int state;
  private static final int NEW;
  private static final int STARTED;
  private static final int RUNNING;
  private static final int PARKING;
  private static final int PARKED;
  private static final int PINNED;
…
  private volatile java.lang.Thread carrierThread;
…
  private void mount();
  private void unmount();
  private void parkOnCarrierThread(boolean, long);
…
=== javap -p jdk.internal.vm.Continuation$Pinned ===
public final class jdk.internal.vm.Continuation$Pinned extends java.lang.Enum&lt;jdk.internal.vm.Continuation$Pinned&gt; {
  public static final jdk.internal.vm.Continuation$Pinned NATIVE;
  public static final jdk.internal.vm.Continuation$Pinned MONITOR;
  public static final jdk.internal.vm.Continuation$Pinned CRITICAL_SECTION;
…
=== javap -p jdk.internal.vm.StackChunk ===
public final class jdk.internal.vm.StackChunk {
  private jdk.internal.vm.StackChunk parent;
  private int size;
  private int sp;
  private int bottom;
…</div>

<p>Now inspect the actual control flow inside OpenJDK 21.0.9's <code>java.base/java/lang/VirtualThread.java</code> (extracted from the JDK's <code>lib/src.zip</code>; <code>Thread.java</code> is also in <code>ngu-canh/jdk-src/Thread.java</code>). Notice how <code>park()</code> calls <code>yieldContinuation()</code> → <code>Continuation.yield(VTHREAD_SCOPE)</code>, and only falls back to <code>parkOnCarrierThread()</code> (emitting the JFR pinning event) when HotSpot refuses to unmount:</p>
<pre><code class="language-java"><span class="tok-comment">// OpenJDK 21.0.9 src.zip — java.base/java/lang/VirtualThread.java (abbreviated)</span>
<span class="tok-comment">// lines 446-453</span>
private boolean yieldContinuation() {
    notifyJvmtiUnmount(true);
    try {
        return Continuation.yield(VTHREAD_SCOPE);  <span class="tok-comment">// copies Java frames to StackChunk</span>
    } finally {
        notifyJvmtiMount(false);
    }
}

<span class="tok-comment">// lines 585-609 (park) &amp; lines 660-694 (parkOnCarrierThread)</span>
void park() {
    if (getAndSetParkPermit(false) || interrupted) return;
    boolean yielded = false;
    setState(PARKING);
    try {
        yielded = yieldContinuation();
    } finally {
        if (!yielded) setState(RUNNING);
    }
    if (!yielded) {                                <span class="tok-comment">// pinned! cannot unmount</span>
        parkOnCarrierThread(false, 0);             <span class="tok-comment">// commits VirtualThreadPinnedEvent + U.park(...)</span>
    }
}</code></pre>
<p>When <code>Continuation.yield(VTHREAD_SCOPE)</code> returns <code>true</code>, the carrier thread returns from <code>cont.run()</code>, calls <code>unmount()</code> (clearing <code>carrierThread = null</code>), and runs <code>afterYield()</code> (lines 460–494), which moves the state from <code>PARKING</code> to <code>PARKED</code> (or from <code>YIELDING</code> to <code>YIELDED</code> and re-submits the continuation). Put together, here is the five-step mount/unmount lifecycle whenever a virtual thread blocks on a cooperative JDK API (like <code>Thread.sleep</code>, <code>LockSupport.park</code>, <code>BlockingQueue.take</code>, or NIO socket I/O):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Mount onto a carrier</span><span class="lz-d"><code>ForkJoinWorkerThread</code> dequeues <code>runContinuation</code>, sets <code>carrierThread</code>, and runs <code>cont.run()</code>. <code>Thread.currentThread()</code> now reports the virtual thread.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Hit a blocking API</span><span class="lz-d">The code calls <code>Thread.sleep</code>, <code>LockSupport.park</code>, or a socket read. Instead of blocking the OS thread, the JDK invokes <code>VirtualThread.park()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Freeze frames to heap</span><span class="lz-d"><code>Continuation.yield()</code> copies the virtual thread's active Java stack frames from the carrier's native stack into a <code>StackChunk</code> object on the Java heap.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Unmount &amp; free carrier</span><span class="lz-d"><code>unmount()</code> clears <code>carrierThread</code> and <code>afterYield()</code> transitions state to <code>PARKED</code>. The carrier returns immediately to the <code>ForkJoinPool</code> to run another virtual thread.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Unpark &amp; hop carriers</span><span class="lz-d">When the timer fires (via <code>UNPARKER</code>), a lock releases, or <code>epoll</code>/<code>kqueue</code> (the Linux/macOS OS kernel mechanism that watches thousands of sockets and notifies the JVM when one becomes ready — see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3</a>) signals readiness, <code>unpark()</code> re-submits <code>runContinuation</code> to the <code>ForkJoinPool</code>. Any free carrier thaws the <code>StackChunk</code> and resumes!</span></div>
</div>

<p><strong>Run it step by step (Demo 1):</strong> verify the <code>Thread</code> properties from <code>Thread.java</code> and watch eight virtual threads unmount across three distinct blocking primitives (<code>Thread.sleep</code>, <code>LockSupport.parkNanos</code>, and <code>LinkedBlockingQueue.take</code>) and hop from one carrier worker to another while keeping the exact same virtual thread ID (<code>tid</code>).</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/01-mount-unmount-carrier-hop.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.LockSupport;

class MountUnmountCarrierHop {
    static String carrierOf(Thread t) {
        String s = t.toString();
        int at = s.indexOf('@');
        return at &gt;= 0 ? s.substring(at + 1) : "none";
    }

    public static void main(String[] args) throws Exception {
        Thread vtCheck = Thread.ofVirtual().name("vt-props").unstarted(() -&gt; {});
        System.out.println("=== Virtual thread properties ===");
        System.out.println("isVirtual             = " + vtCheck.isVirtual());
        System.out.println("isDaemon              = " + vtCheck.isDaemon());
        System.out.println("priority              = " + vtCheck.getPriority());
        System.out.println("threadGroup           = " + vtCheck.getThreadGroup().getName());
        vtCheck.setPriority(Thread.MAX_PRIORITY);
        System.out.println("after setPriority(10) = " + vtCheck.getPriority());
        try {
            vtCheck.setDaemon(false);
        } catch (IllegalArgumentException e) {
            System.out.println("setDaemon(false) threw: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("&#92;n=== Mount / unmount &amp; carrier hopping (same virtual thread, different carriers) ===");
        int total = 8;
        List&lt;BlockingQueue&lt;String&gt;&gt; mailboxes = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; total; i++) mailboxes.add(new LinkedBlockingQueue&lt;&gt;());

        Thread producer = Thread.ofVirtual().name("mailbox-producer").start(() -&gt; {
            try {
                Thread.sleep(35);
                for (int i = 0; i &lt; total; i++) mailboxes.get(i).put("msg-" + i);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        int hopped = 0;
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;String&gt;&gt; results = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; total; i++) {
                final int id = i;
                results.add(ex.submit(() -&gt; {
                    Thread self = Thread.currentThread();
                    String c0 = carrierOf(self);
                    Thread.sleep(15 + (id % 4) * 5L);                         <span class="tok-comment">// unmount #1</span>
                    String c1 = carrierOf(self);
                    LockSupport.parkNanos(TimeUnit.MILLISECONDS.toNanos(15)); <span class="tok-comment">// unmount #2</span>
                    String c2 = carrierOf(self);
                    String msg = mailboxes.get(id).take();                    <span class="tok-comment">// unmount #3</span>
                    String c3 = carrierOf(self);
                    Set&lt;String&gt; distinct = new LinkedHashSet&lt;&gt;(List.of(c0, c1, c2, c3));
                    return String.format("vt#%d (tid=%-2d) got=%-5s carriers=[%s -&gt; %s -&gt; %s -&gt; %s] distinct=%d",
                            id, self.threadId(), msg, c0, c1, c2, c3, distinct.size());
                }));
            }
            for (Future&lt;String&gt; f : results) {
                String line = f.get();
                System.out.println(line);
                if (!line.endsWith("distinct=1")) hopped++;
            }
        }
        producer.join();
        System.out.println("Virtual threads that hopped across &gt;=2 carriers: " + hopped + "/" + total);
    }
}</code></pre>
<p>Output from a real run on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — worker numbers will vary per run):</p>
<div class="out">=== Virtual thread properties ===
isVirtual             = true
isDaemon              = true
priority              = 5
threadGroup           = VirtualThreads
after setPriority(10) = 5
setDaemon(false) threw: IllegalArgumentException: 'false' not legal for virtual threads

=== Mount / unmount &amp; carrier hopping (same virtual thread, different carriers) ===
vt#0 (tid=32) got=msg-0 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-5 -&gt; ForkJoinPool-1-worker-5 -&gt; ForkJoinPool-1-worker-2] distinct=3
vt#1 (tid=34) got=msg-1 carriers=[ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-5] distinct=2
vt#2 (tid=36) got=msg-2 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-3] distinct=3
vt#3 (tid=38) got=msg-3 carriers=[ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-4] distinct=2
vt#4 (tid=39) got=msg-4 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-1] distinct=2
vt#5 (tid=40) got=msg-5 carriers=[ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-6] distinct=2
vt#6 (tid=41) got=msg-6 carriers=[ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-7] distinct=3
vt#7 (tid=42) got=msg-7 carriers=[ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-8] distinct=3
Virtual threads that hopped across &gt;=2 carriers: 8/8</div>

<p>Read the line for <code>vt#0 (tid=32)</code>: one logical Java thread started on <code>worker-1</code>, woke up after <code>sleep</code> on <code>worker-5</code>, and resumed after <code>mailboxes.get(0).take()</code> on <code>worker-2</code>. Never assume code inside a virtual thread stays pinned to one OS thread — and remember that a virtual thread's <code>ThreadLocal</code> follows the <em>virtual</em> thread, never leaking onto the carrier (JVM isolates carrier thread-locals via <code>CarrierThread</code>).</p>

<h3>2. The FIFO ForkJoinPool scheduler, UNPARKER, non-preemptive scheduling, and carrier compensation</h3>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">Lesson 9.2</a> you studied how <code>ForkJoinPool.commonPool()</code> runs work-stealing in LIFO mode for divide-and-conquer parallelism. Virtual threads do <strong>not</strong> share <code>commonPool()</code>. Inspecting <code>VirtualThread.createDefaultScheduler()</code> and <code>createDelayedTaskScheduler()</code> via <code>javap -c -p</code> on JDK 21.0.9 (and the Javadoc of <code>ngu-canh/jdk-src/Thread.java</code> lines 189–215) reveals a dedicated scheduler with deliberately different defaults:</p>

<table>
<thead><tr><th>Setting</th><th><code>ForkJoinPool.commonPool()</code></th><th><code>VirtualThread.DEFAULT_SCHEDULER</code></th></tr></thead>
<tbody>
<tr><td>Queue mode (<code>asyncMode</code>)</td><td><code>false</code> (LIFO — newest fork first for locality)</td><td><code>true</code> (<strong>FIFO</strong> — fair arrival order for unparked virtual threads)</td></tr>
<tr><td>Default <code>parallelism</code></td><td><code>availableProcessors() - 1</code> (9 on a 10-core Mac)</td><td><code>availableProcessors()</code> (10 on a 10-core Mac), tunable via <code>-Djdk.virtualThreadScheduler.parallelism</code></td></tr>
<tr><td>Default <code>maxPoolSize</code></td><td><code>parallelism</code> + up to 256 spare threads via <code>ManagedBlocker</code> (<code>DEFAULT_COMMON_MAX_SPARES = 256</code> in <code>ForkJoinPool.java:869</code>, tunable via <code>java.util.concurrent.ForkJoinPool.common.maximumSpares</code>; 32,767 is only the <code>MAX_CAP</code> ceiling of a user-created <code>ForkJoinPool</code>)</td><td><code>Math.max(parallelism, 256)</code> <strong>total</strong> carriers (not <code>parallelism + 256</code>), tunable via <code>-Djdk.virtualThreadScheduler.maxPoolSize</code></td></tr>
<tr><td>Default <code>minRunnable</code></td><td>1</td><td><code>Math.max(parallelism / 2, 1)</code>, tunable via <code>-Djdk.virtualThreadScheduler.minRunnable</code></td></tr>
<tr><td>Idle carrier keep-alive</td><td>60 seconds</td><td>30 seconds (<code>corePoolSize = 0</code>)</td></tr>
<tr><td>Timed wakeups</td><td>N/A</td><td>Dedicated <code>VirtualThread-unparker</code> (<code>ScheduledThreadPoolExecutor</code>, default 1 thread; internal JDK 21 property <code>-Djdk.unparker.maxPoolSize</code> verified via <code>javap -c -p</code> in <code>createDelayedTaskScheduler()</code>)</td></tr>
</tbody>
</table>

<p>Two crucial scheduling facts follow directly from this architecture:</p>
<ol>
  <li><strong>Cooperative (non-preemptive) scheduling:</strong> HotSpot's virtual thread scheduler has <em>no</em> time-slicing timer like the OS kernel. If two virtual threads enter tight CPU loops on a 2-carrier scheduler, both carriers stay 100% occupied until those loops finish or hit a blocking park point. Even calling <code>Thread.yield()</code> is only a <em>hint</em>: as Demo 2 measures below, 6 newly submitted external tasks still waited <code>202 ms</code> even though the two CPU hogs called <code>Thread.yield()</code> 394 times! One likely reason from reading JDK 21's source is the interaction between <code>VirtualThread.afterYield()</code> (<code>VirtualThread.java</code> lines 484–493 — which re-submits via <code>submitRunContinuation()</code> to the carrier's local queue when non-empty, or via <code>externalSubmitRunContinuation()</code> when <code>ct.getQueuedTaskCount() == 0</code>) and <code>ForkJoinPool.topLevelExec()</code> (<code>ngu-canh/jdk-src/ForkJoinPool.java</code> lines 1309–1316 — which checks the worker's <strong>local queue first</strong> via <code>nextLocalTask(fifo)</code> and only when local is empty checks its current source queue via <code>src.tryPoll()</code> before scanning other submission queues). Whatever the exact queue slot on a given run, the empirical lesson is clear: <code>Thread.yield()</code> does not guarantee yielding to external tasks; only an actual park (such as <code>sleep</code> or blocking I/O) reliably frees the carrier.</li>
  <li><strong>Carrier compensation (<code>Blocker.begin()</code> / <code>Blocker.end()</code>):</strong> Some OS operations cannot be registered on non-blocking <code>epoll</code>/<code>kqueue</code> pollers (for example, blocking filesystem I/O or <code>Object.wait()</code> inside <code>Object.java</code> lines 363–378). For those paths, the JDK wraps the call in <code>Blocker.begin()</code>, telling the <code>ForkJoinPool</code> to temporarily spawn extra carrier threads beyond <code>parallelism</code> (up to <code>maxPoolSize</code>, default <code>Math.max(parallelism, 256)</code> total carriers) so unrelated virtual threads keep making progress.</li>
</ol>

<p><strong>Run it step by step (Demo 2):</strong> constrain the scheduler to <code>-Djdk.virtualThreadScheduler.parallelism=2</code> and observe (a) the live scheduler platform threads including <code>VirtualThread-unparker</code>, (b) non-preemptive carrier hogging vs <code>Thread.yield()</code> vs a real park (<code>Thread.sleep(1)</code>), and (c) carrier compensation growing past 2 workers during four concurrent <code>Object.wait()</code> calls.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/02-scheduler-fifo-and-nonpreemptive.java</span>
<span class="tok-comment">// Run: java -Djdk.virtualThreadScheduler.parallelism=2 02-scheduler-fifo-and-nonpreemptive.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

class SchedulerFifoAndNonPreemptive {
    static List&lt;String&gt; schedulerPlatformThreads() {
        return Thread.getAllStackTraces().keySet().stream()
                .map(Thread::getName)
                .filter(n -&gt; n.startsWith("ForkJoinPool-1-worker-") || n.startsWith("VirtualThread-unparker"))
                .sorted()
                .collect(Collectors.toList());
    }

    static long busySpinMs(long ms, String mode, AtomicLong yields) {
        long end = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(ms);
        long acc = 0, iter = 0;
        while (System.nanoTime() &lt; end) {
            acc += (iter * 31) ^ (acc &gt;&gt;&gt; 3);
            iter++;
            if ("yield".equals(mode) &amp;&amp; (iter &amp; 0x3FFF) == 0) {
                yields.incrementAndGet();
                Thread.yield();
            } else if ("park1ms".equals(mode) &amp;&amp; (iter &amp; 0x3FFF) == 0) {
                yields.incrementAndGet();
                try { Thread.sleep(1); } catch (InterruptedException e) { Thread.currentThread().interrupt(); break; }
            }
        }
        return acc;
    }

    static void runPreemptionExperiment(String label, String mode) throws Exception {
        CountDownLatch hogsRunning = new CountDownLatch(2);
        AtomicLong sink = new AtomicLong(), yields = new AtomicLong();
        List&lt;Long&gt; waiterDelaysMs = Collections.synchronizedList(new ArrayList&lt;&gt;());

        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i &lt; 2; i++) {
                ex.submit(() -&gt; { hogsRunning.countDown(); sink.addAndGet(busySpinMs(220, mode, yields)); });
            }
            hogsRunning.await();
            Thread.sleep(15); <span class="tok-comment">// ensure both carriers are occupied</span>

            for (int i = 0; i &lt; 6; i++) {
                final long submittedAt = System.nanoTime();
                ex.submit(() -&gt; waiterDelaysMs.add((System.nanoTime() - submittedAt) / 1_000_000));
            }
        }
        Collections.sort(waiterDelaysMs);
        System.out.printf("%-34s yields=%-5d start delays (ms) = %s (sink=%d)%n",
                label, yields.get(), waiterDelaysMs, sink.get() &amp; 0xFF);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("configured parallelism = " + System.getProperty("jdk.virtualThreadScheduler.parallelism", "default(" + Runtime.getRuntime().availableProcessors() + ")"));
        System.out.println("commonPool parallelism = " + ForkJoinPool.commonPool().getParallelism()
                + " (availableProcessors=" + Runtime.getRuntime().availableProcessors() + ")");

        Thread.ofVirtual().start(() -&gt; { try { Thread.sleep(10); } catch (InterruptedException ignored) {} }).join();
        System.out.println("scheduler threads after sleep  = " + schedulerPlatformThreads());

        System.out.println("&#92;n=== Non-preemptive carrier hogging vs yield vs park ===");
        runPreemptionExperiment("No yield (monopolizes carriers)", "none");
        runPreemptionExperiment("With periodic Thread.yield()", "yield");
        runPreemptionExperiment("With periodic Thread.sleep(1)", "park1ms");

        System.out.println("&#92;n=== Carrier compensation via Blocker (4 virtual threads in Object.wait) ===");
        CountDownLatch enteredWait = new CountDownLatch(4);
        List&lt;Object&gt; monitors = List.of(new Object(), new Object(), new Object(), new Object());
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i &lt; 4; i++) {
                final Object m = monitors.get(i);
                ex.submit(() -&gt; {
                    synchronized (m) {
                        enteredWait.countDown();
                        try { m.wait(250); } catch (InterruptedException ignored) {}
                    }
                });
            }
            enteredWait.await();
            Thread.sleep(60);
            List&lt;String&gt; duringWait = schedulerPlatformThreads();
            System.out.println("scheduler threads during 4x Object.wait = " + duringWait
                    + " (count=" + duringWait.size() + ")");
        }
    }
}</code></pre>
<p>Output from a real run on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — exact milliseconds vary per run):</p>
<div class="out">configured parallelism = 2
commonPool parallelism = 9 (availableProcessors=10)
scheduler threads after sleep  = [ForkJoinPool-1-worker-1, VirtualThread-unparker]

=== Non-preemptive carrier hogging vs yield vs park ===
No yield (monopolizes carriers)    yields=0     start delays (ms) = [198, 198, 198, 198, 198, 198] (sink=16)
With periodic Thread.yield()       yields=394   start delays (ms) = [202, 202, 202, 202, 202, 202] (sink=202)
With periodic Thread.sleep(1)      yields=164   start delays (ms) = [0, 0, 0, 0, 0, 0] (sink=22)

=== Carrier compensation via Blocker (4 virtual threads in Object.wait) ===
scheduler threads during 4x Object.wait = [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2, ForkJoinPool-1-worker-3, ForkJoinPool-1-worker-4, ForkJoinPool-1-worker-5, VirtualThread-unparker] (count=6)</div>

<p>Look closely at those three experimental proofs: (1) <code>commonPool</code> defaults to 9 workers while the virtual-thread scheduler defaults to all 10 cores (overridden here to 2) plus one <code>VirtualThread-unparker</code>; (2) without parking, all six lightweight tasks wait ~200 ms even when the CPU hogs call <code>Thread.yield()</code> 394 times (confirming why CPU loops do not belong on virtual threads and why <code>Thread.yield()</code> is never a preemption substitute), whereas a genuine park drops start delay to <code>0 ms</code>; (3) during four simultaneous <code>Object.wait()</code> calls, <code>Blocker</code> compensates by expanding carriers up to <code>worker-5</code> even though <code>parallelism=2</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — starving carriers inside small Docker containers (1–2 vCPU).</strong> On a 2-vCPU VPS container, <code>VirtualThread.DEFAULT_SCHEDULER</code> starts with only <strong>2 carriers</strong>. If two requests run a 300 ms synchronous JSON compression or PDF render on virtual threads, every other request sits in the queue for 300 ms with zero OS time-slicing. Offload heavy CPU steps to a bounded platform <code>ThreadPoolExecutor</code> (or leave them off virtual threads) so the carriers stay free for fast I/O unmounting. Also watch JFR event <code>jdk.VirtualThreadSubmitFailed</code>: if <code>maxPoolSize</code> is reached under heavy compensation and the OS rejects creating another thread, virtual thread resumption throws <code>RejectedExecutionException</code>.</p></div>

<h3>3. Pinning in depth: MONITOR, NATIVE, &lt;clinit&gt; and what JEP 491 changes</h3>
<p>When a virtual thread blocks and calls <code>Continuation.yield()</code>, HotSpot inspects the active stack frames to verify whether they can be safely copied to the heap. Our <code>javap -p 'jdk.internal.vm.Continuation$Pinned'</code> output in Section 1 showed the exact three reasons HotSpot can refuse to unmount — forcing the virtual thread to call <code>parkOnCarrierThread()</code> and stay <strong>pinned</strong> to its OS carrier:</p>

<table>
<thead><tr><th><code>Continuation.Pinned</code> enum</th><th>When it happens</th><th>JDK 21–23</th><th>JDK 24+ / 25 LTS (JEP 491)</th></tr></thead>
<tbody>
<tr><td><code>MONITOR</code></td><td>Virtual thread blocks while holding a <code>synchronized</code> block/method monitor</td><td><strong>Pins carrier</strong> (monitor owner tied to carrier <code>JavaThread*</code> — HotSpot's C++ pointer representing the OS carrier thread — and a stack-allocated <code>Lock Record</code>, a small lock-tracking slot stored on the carrier's native stack; see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Lesson 8.3</a>)</td><td><strong>Fixed by JEP 491</strong> (monitors can be owned directly by the virtual thread object; virtual thread unmounts cleanly)</td></tr>
<tr><td><code>NATIVE</code></td><td>A native C/C++ stack frame sits on the call stack: <strong>JNI</strong> (Java Native Interface — calling C/C++ functions from Java and back), <strong>FFM upcall</strong> (Foreign Function &amp; Memory API — native C code calling back up into a Java method), or <strong>class static initializer <code>&lt;clinit&gt;</code></strong> invoked via a VM native C++ frame</td><td><strong>Pins carrier</strong> (HotSpot cannot parse or relocate arbitrary C/C++ frames or raw stack pointers)</td><td><strong>STILL PINS!</strong> Native frames remain impossible to copy to heap <code>StackChunk</code></td></tr>
<tr><td><code>CRITICAL_SECTION</code></td><td>Inside a JVM-internal pinned critical section (<code>Continuation.pin()</code>)</td><td><strong>Pins carrier</strong> (short VM transitions)</td><td><strong>Still pins</strong> (short internal sections)</td></tr>
</tbody>
</table>

<p>Most blog posts only warn about <code>synchronized</code> and completely miss <strong><code>NATIVE</code> pinning — especially <code>&lt;clinit&gt;</code> pinning</strong>. Whenever a class is initialized for the first time (its <code>static { ... }</code> block), the JVM invokes <code>&lt;clinit&gt;</code> through an internal native C++ call frame. If your static initializer loads a config file over the network, opens a database connection, or calls <code>Thread.sleep</code>, it pins the carrier with <strong><code>reason:NATIVE</code></strong> even though your code contains zero <code>synchronized</code> keywords — and <strong>upgrading to JDK 24 or JDK 25 will not eliminate native pinning</strong>! The same applies if a C library called through JNI or an FFM upcall invokes a Java callback that performs blocking I/O.</p>

<p><strong>Run it step by step (Demo 3):</strong> trigger <code>reason:NATIVE</code> inside <code>SlowStaticConfig.&lt;clinit&gt;</code> alongside a brief named-thread contrast of <code>reason:MONITOR</code> (<code>synchronized</code>) vs <code>ReentrantLock</code> while recording JFR events (<code>jdk.VirtualThreadPinned</code>) on JDK 21.0.9.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/03-pinning-clinit-and-jfr.java</span>
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

class PinningClinitAndJfr {
    <span class="tok-comment">// Case A: &lt;clinit&gt; runs via a VM native frame — pins with reason:NATIVE (no synchronized keyword!)</span>
    static class SlowStaticConfig {
        static final String VALUE;
        static {
            try {
                Thread.sleep(90); <span class="tok-comment">// blocks while VM holds &lt;clinit&gt; native frame on carrier stack</span>
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            VALUE = "loaded-config";
        }
    }

    <span class="tok-comment">// Case B: MONITOR pinning on JDK 21-23 (fixed in JDK 24 JEP 491)</span>
    static void blockedInsideSynchronized() {
        Object monitor = new Object();
        synchronized (monitor) {
            try { Thread.sleep(60); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }

    <span class="tok-comment">// Case C: ReentrantLock uses AQS park() — unmounts cleanly</span>
    static void blockedInsideReentrantLock() {
        ReentrantLock lock = new ReentrantLock();
        lock.lock();
        try {
            Thread.sleep(60);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            lock.unlock();
        }
    }

    static long measureTasks(int count, String namePrefix, Runnable task) throws Exception {
        long t0 = System.nanoTime();
        ThreadFactory factory = Thread.ofVirtual().name(namePrefix, 0).factory();
        try (ExecutorService ex = Executors.newThreadPerTaskExecutor(factory)) {
            for (int i = 0; i &lt; count; i++) {
                ex.submit(task);
            }
        }
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("parallelism = " + System.getProperty("jdk.virtualThreadScheduler.parallelism",
                String.valueOf(Runtime.getRuntime().availableProcessors())));

        long t0 = System.nanoTime();
        Thread clinitVt = Thread.ofVirtual().name("vt-clinit").start(() -&gt; {
            String v = SlowStaticConfig.VALUE;
            System.out.println("SlowStaticConfig loaded by " + Thread.currentThread().getName() + ": " + v);
        });
        clinitVt.join();
        System.out.println("Case A (&lt;clinit&gt; sleep 90ms) elapsed = " + ((System.nanoTime() - t0) / 1_000_000) + " ms");

        long syncMs = measureTasks(6, "vt-sync-", PinningClinitAndJfr::blockedInsideSynchronized);
        long lockMs = measureTasks(6, "vt-lock-", PinningClinitAndJfr::blockedInsideReentrantLock);
        System.out.println("Case B (6x sleep 60ms inside synchronized, 2 carriers)  = " + syncMs + " ms");
        System.out.println("Case C (6x sleep 60ms inside ReentrantLock, 2 carriers) = " + lockMs + " ms");
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 &#92;
     -Djdk.tracePinnedThreads=short &#92;
     -XX:StartFlightRecording=filename=pinning.jfr,settings=profile &#92;
     chay/jvc-10-2-virtual-thread-ben-trong/03-pinning-clinit-and-jfr.java

jfr print --events jdk.VirtualThreadPinned pinning.jfr</code></pre>
<p>Real console output (authoring machine, JDK 21.0.9, macOS arm64, 10 cores):</p>
<div class="out">parallelism = 2
VirtualThread[#32,vt-clinit]/runnable@ForkJoinPool-1-worker-1 reason:NATIVE
    PinningClinitAndJfr$SlowStaticConfig.&lt;clinit&gt;(03-pinning-clinit-and-jfr.java:10)
SlowStaticConfig loaded by vt-clinit: loaded-config
Case A (&lt;clinit&gt; sleep 90ms) elapsed = 97 ms
VirtualThread[#36,vt-sync-0]/runnable@ForkJoinPool-1-worker-1 reason:MONITOR
    PinningClinitAndJfr.blockedInsideSynchronized(03-pinning-clinit-and-jfr.java:22) &lt;== monitors:1
Case B (6x sleep 60ms inside synchronized, 2 carriers)  = 211 ms
Case C (6x sleep 60ms inside ReentrantLock, 2 carriers) = 70 ms</div>

<p>And the real JFR events decoded by <code>jfr print --events jdk.VirtualThreadPinned</code>:</p>
<div class="out">jdk.VirtualThreadPinned {
  startTime = 08:48:15.085 (2026-12-02)
  duration = 88.2 ms
  eventThread = "vt-clinit" (javaThreadId = 32, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    PinningClinitAndJfr$SlowStaticConfig.&lt;clinit&gt;() line: 10
    ...
  ]
}

jdk.VirtualThreadPinned {
  startTime = 08:48:15.178 (2026-12-02)
  duration = 65.1 ms
  eventThread = "vt-sync-1" (javaThreadId = 37, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    PinningClinitAndJfr.blockedInsideSynchronized() line: 22
    ...
  ]
}</div>

<p>Look at the diagnostic takeaway from <code>&lt;clinit&gt;</code> and JFR: <code>SlowStaticConfig.&lt;clinit&gt;</code> pinned <code>vt-clinit</code> for <code>88.2 ms</code> with <code>reason:NATIVE</code> through <code>VirtualThread.parkOnCarrierThread</code> — keep all <code>static { ... }</code> blocks pure and free of network or disk I/O regardless of JDK version. As for <code>synchronized</code> pinning (Case B — already benchmarked at 100 threads alongside the July 2024 Netflix incident in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a>), notice how <code>-Djdk.tracePinnedThreads=short</code> deduplicated the stack trace to one line, whereas JFR recorded all 6 individual <code>vt-sync-0..5</code> events (6 tasks = 3 waves × ~60 ms ≈ <code>211 ms</code> on 2 carriers; each JFR event measured 60.9–70.4 ms), while <code>Case C</code> (<code>ReentrantLock</code>) finished in <code>70 ms</code> with zero pinning events.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "upgrading to JDK 24/25 removes pinning forever" or leaving <code>-Djdk.tracePinnedThreads=full</code> enabled in production.</strong> JEP 491 (JDK 24, also in JDK 25 LTS) removes <code>MONITOR</code> pinning for <code>synchronized</code> by detaching monitor ownership from the carrier thread, <em>not</em> <code>NATIVE</code> pinning (JNI callbacks, FFM upcalls, <code>&lt;clinit&gt;</code>). Furthermore, do not enable <code>-Djdk.tracePinnedThreads</code> in production: printing stack traces to <code>System.out</code> synchronizes on the print stream lock and degrades throughput (note that JEP 491 also removed the <code>jdk.tracePinnedThreads</code> system property in JDK 24). Always use JFR event <code>jdk.VirtualThreadPinned</code> in staging and production (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Lesson 12.2</a>).</p></div>

<h3>4. Limiting concurrency correctly: Semaphore bulkheads, NEVER pooling virtual threads</h3>
<p>When engineers used to <code>ThreadPoolExecutor</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Lesson 9.1</a>) adopt virtual threads, the most common mistake is writing <code>Executors.newFixedThreadPool(10, Thread.ofVirtual().factory())</code> to "limit calls to an external service". Why is pooling virtual threads an anti-pattern?</p>
<ul>
  <li><strong>Thread pools existed because OS threads were expensive to create (~1 MB stack + kernel call).</strong> Virtual threads are cheap heap objects meant to be created per task and discarded — just like <code>String</code> or <code>ArrayList</code>.</li>
  <li><strong>Pooling brings back <code>ThreadLocal</code> contamination</strong> across unrelated requests (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a>) and hides what you are actually bounding.</li>
  <li><strong>A shared fixed pool couples unrelated downstream services:</strong> if slow Payment calls fill all 4 pooled threads, fast Catalog calls stall behind them!</li>
</ul>

<p>The right mental model is a <strong>bulkhead</strong> (watertight ship compartment): create one virtual thread per task via <code>Executors.newVirtualThreadPerTaskExecutor()</code> (which in <code>ngu-canh/jdk-src/Executors.java</code> lines 268–271 creates an unbounded <code>ThreadPerTaskExecutor</code>), and protect each finite downstream resource with its own <code>Semaphore</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">Lesson 9.4</a>) using <strong><code>tryAcquire(timeout)</code></strong> so excess callers fail fast instead of queueing infinitely in heap.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Incoming request → 1 new virtual thread</div><div class="lz-nsub">No thread pool queue; virtual thread starts immediately and carries clean per-request context.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Payment Bulkhead: <code>Semaphore(4)</code> + <code>tryAcquire(200 ms)</code></div><div class="lz-nsub">Caps concurrent Payment API calls at 4; callers waiting &gt;200 ms fail fast (HTTP 503/429) instead of piling up heap frames.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Catalog Bulkhead: <code>Semaphore(8)</code></div><div class="lz-nsub">Completely isolated from Payment; fast 15 ms Catalog reads stay at 20–45 ms even while Payment is saturated.</div></div></div>
</div>

<p><strong>Security &amp; attacker angle — Unbounded Fan-Out Heap Exhaustion:</strong> With a classic 200-thread Tomcat pool, an accidental or malicious <code>POST /batch</code> sending 50,000 item IDs hit the 200-thread cap quickly. With virtual threads, if your handler loops over untrusted input and spawns a virtual thread per item without validating batch size or bounding concurrency via <code>Semaphore.tryAcquire(timeout)</code>, an attacker can force tens of thousands of parked virtual threads — each holding its <code>StackChunk</code>, request DTOs, and buffers on the heap — straight into <code>OutOfMemoryError: Java heap space</code> while simultaneously DDoSing your own database or downstream APIs. Always enforce <strong>three layers of limits</strong>: (1) reject oversized input batches at the API edge, (2) cap in-flight downstream calls with a per-resource <code>Semaphore</code> + timeout, and (3) set HTTP/DB read timeouts.</p>

<p><strong>Run it step by step (Demo 4):</strong> compare the anti-pattern (<code>newFixedThreadPool(4, Thread.ofVirtual().factory())</code>) against isolated <code>Semaphore</code> bulkheads with <code>tryAcquire(200 ms)</code> fail-fast when 12 slow Payment calls (150 ms) and 12 fast Catalog calls (15 ms) arrive together.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/04-semaphore-bulkhead-failfast.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class SemaphoreBulkheadFailFast {
    static class DownstreamService {
        final String name;
        final int latencyMs;
        final AtomicInteger inflight = new AtomicInteger(), peak = new AtomicInteger();

        DownstreamService(String name, int latencyMs) { this.name = name; this.latencyMs = latencyMs; }

        String call() throws InterruptedException {
            int cur = inflight.incrementAndGet();
            peak.accumulateAndGet(cur, Math::max);
            try { Thread.sleep(latencyMs); return name + ":OK"; }
            finally { inflight.decrementAndGet(); }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. Anti-pattern: Executors.newFixedThreadPool(4, Thread.ofVirtual().factory()) ===");
        var payBad = new DownstreamService("payment", 150);
        var catBad = new DownstreamService("catalog", 15);
        long t0 = System.nanoTime();
        List&lt;Long&gt; catalogLatBad = Collections.synchronizedList(new ArrayList&lt;&gt;());

        try (ExecutorService badPool = Executors.newFixedThreadPool(4, Thread.ofVirtual().name("pooled-vt-", 0).factory())) {
            List&lt;Future&lt;?&gt;&gt; fs = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 12; i++) fs.add(badPool.submit(() -&gt; { payBad.call(); return null; }));
            for (int i = 0; i &lt; 12; i++) {
                long reqStart = System.nanoTime();
                fs.add(badPool.submit(() -&gt; {
                    catBad.call();
                    catalogLatBad.add((System.nanoTime() - reqStart) / 1_000_000);
                    return null;
                }));
            }
            for (Future&lt;?&gt; f : fs) f.get();
        }
        long badTotalMs = (System.nanoTime() - t0) / 1_000_000;
        Collections.sort(catalogLatBad);
        System.out.printf("total=%d ms | payment peak=%d | catalog peak=%d | fast catalog latencies(ms): min=%d max=%d%n",
                badTotalMs, payBad.peak.get(), catBad.peak.get(), catalogLatBad.get(0), catalogLatBad.get(catalogLatBad.size() - 1));

        System.out.println("&#92;n=== 2. Bulkhead: newVirtualThreadPerTaskExecutor() + per-service Semaphore + fail-fast ===");
        var payGood = new DownstreamService("payment", 150);
        var catGood = new DownstreamService("catalog", 15);
        Semaphore payGate = new Semaphore(4, true);
        Semaphore catGate = new Semaphore(8, true);
        AtomicInteger payOk = new AtomicInteger(), payRejected = new AtomicInteger();
        List&lt;Long&gt; catalogLatGood = Collections.synchronizedList(new ArrayList&lt;&gt;());
        t0 = System.nanoTime();

        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;?&gt;&gt; fs = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 12; i++) {
                fs.add(ex.submit(() -&gt; {
                    if (!payGate.tryAcquire(200, TimeUnit.MILLISECONDS)) {
                        payRejected.incrementAndGet();
                        return "503_BUSY";
                    }
                    try { payGood.call(); payOk.incrementAndGet(); return "200_OK"; }
                    finally { payGate.release(); }
                }));
            }
            for (int i = 0; i &lt; 12; i++) {
                long reqStart = System.nanoTime();
                fs.add(ex.submit(() -&gt; {
                    catGate.acquire();
                    try {
                        catGood.call();
                        catalogLatGood.add((System.nanoTime() - reqStart) / 1_000_000);
                        return "200_OK";
                    } finally { catGate.release(); }
                }));
            }
            for (Future&lt;?&gt; f : fs) f.get();
        }
        long goodTotalMs = (System.nanoTime() - t0) / 1_000_000;
        Collections.sort(catalogLatGood);
        System.out.printf("total=%d ms | payment ok=%d rejectedFast=%d peak=%d | catalog peak=%d | fast catalog latencies(ms): min=%d max=%d%n",
                goodTotalMs, payOk.get(), payRejected.get(), payGood.peak.get(),
                catGood.peak.get(), catalogLatGood.get(0), catalogLatGood.get(catalogLatGood.size() - 1));
    }
}</code></pre>
<p>Real output (authoring machine, OpenJDK 21.0.9, macOS arm64, 10 cores — timing varies per run):</p>
<div class="out">=== 1. Anti-pattern: Executors.newFixedThreadPool(4, Thread.ofVirtual().factory()) ===
total=531 ms | payment peak=4 | catalog peak=4 | fast catalog latencies(ms): min=484 max=525

=== 2. Bulkhead: newVirtualThreadPerTaskExecutor() + per-service Semaphore + fail-fast ===
total=317 ms | payment ok=8 rejectedFast=4 peak=4 | catalog peak=8 | fast catalog latencies(ms): min=22 max=45</div>

<p>Compare the two fast-catalog columns: under the shared virtual-thread pool, a 15 ms Catalog call stalled for <strong>484–525 ms</strong> behind slow Payment calls! With isolated <code>Semaphore</code> bulkheads, Catalog finished in <strong>22–45 ms</strong> while Payment stayed capped at <code>peak=4</code> and shed 4 overloaded requests quickly (<code>rejectedFast=4</code>).</p>

<h4>What if…? Three semaphore &amp; JDBC pool mistakes that break virtual-thread services</h4>
<ul>
  <li><strong>What if you call <code>semaphore.acquire()</code> (no timeout) inside a <code>synchronized</code> block (JDK 21–23)?</strong> Double disaster: the waiting virtual thread pins its carrier (<code>MONITOR</code>) while parked on the semaphore — if enough callers pin every carrier, the permit-holding virtual thread cannot even get a carrier to call <code>release()</code> (carrier-starvation deadlock). And without a timeout, excess callers accumulate indefinitely in heap.</li>
  <li><strong>What if <code>tryAcquire()</code> succeeds without <code>try/finally</code> — or you call <code>release()</code> even when <code>tryAcquire()</code> returned <code>false</code>?</strong> Missing <code>try/finally</code> leaks a permit on every exception until available permits hit zero and permanently freeze the endpoint. Conversely, calling <code>release()</code> when <code>tryAcquire()</code> returned <code>false</code> <em>inflates</em> permits above your cap because <code>Semaphore</code> has no upper bound!</li>
  <li><strong>How do you configure and name a JDBC pool (e.g., HikariCP) safely with virtual threads?</strong> Set <code>maximumPoolSize</code> to what PostgreSQL/MySQL can sustain (typically small — never scale it to virtual-thread count), set a short <code>connectionTimeout</code> (e.g. 2,000–3,000 ms instead of HikariCP's 30,000 ms default) for fail-fast backpressure, set a clear <code>poolName</code> (e.g. <code>hikari-orders-db</code>) so JFR and logs pinpoint which pool saturated, and <strong>never hold a DB connection across a slow external HTTP call</strong> (put a dedicated <code>Semaphore</code> around the HTTP call outside <code>@Transactional</code>).</li>
</ul>

<div class="note-ct"><p><strong>Production incident pattern (measured simulation) — HikariCP pool exhaustion after enabling virtual threads:</strong> A team turns on virtual threads to handle traffic bursts on an order endpoint. Under a classic 200-thread Tomcat pool, concurrency was accidentally throttled; with virtual threads, 80+ concurrent requests immediately hit a <code>@Transactional</code> method that runs a 10 ms SQL query and then calls a 150 ms payment webhook while still holding one of HikariCP's 10 connections (<code>hikari-orders-db</code>). Within a quarter second, requests start failing with <code>SQLTransientConnectionException: hikari-orders-db - Connection is not available, request timed out</code> (see also the Tomcat + PostgreSQL load test in <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2</a>). Moving the 150 ms HTTP call outside the DB transaction and guarding it with <code>Semaphore(20)</code> restores 100% success — verified in <code>chay/jvc-10-2-virtual-thread-ben-trong/04b-hikari-pool-exhaustion.java</code> (authoring machine, JDK 21.0.9, macOS arm64, 10 cores):</p></div>
<div class="out">Before fix (HTTP inside DB tx, pool=10, timeout=250ms): ok=20/80 | poolTimeouts=60 | elapsed=338 ms
After fix  (HTTP outside tx + Semaphore(20), pool=10):  ok=80/80 | poolTimeouts=0 | httpRejected=0 | elapsed=645 ms</div>

<h3>5. Structured Concurrency (Preview): zero orphan threads and hierarchical observability</h3>
<p>In ordinary structured programming, a function call or <code>for</code> loop has one clear entry point and one exit point: a child call cannot keep running after its parent returns. Classic Java concurrency (<code>ExecutorService.submit()</code>, <code>CompletableFuture.supplyAsync()</code>) is <em>unstructured</em> — like <code>goto</code> for threads. Imagine an endpoint that forks three calls: fetch user profile (40 ms), check inventory (30 ms, fails with out-of-stock), and run a slow fraud check (3,000 ms). If you call <code>profileFuture.get()</code> then <code>inventoryFuture.get()</code>, the second call throws an exception, your method exits, and <strong>the 3-second fraud check keeps running as an orphan thread</strong> wasting CPU, memory, and downstream connections unless you manually write brittle <code>cancel(true)</code> logic in <code>finally</code>.</p>

<p><strong>Structured Concurrency</strong> brings the discipline of a <code>try-with-resources</code> block to concurrent subtasks — like a tour guide who refuses to leave a museum until every group member has either finished or been called back to the exit. If a task splits into subtasks inside a <code>StructuredTaskScope</code>, all subtasks are guaranteed to finish (or be interrupted and joined) before the scope closes, and thread dumps show their exact parent–child tree.</p>

<div class="callout warn"><p><strong>Preview status across JDK versions (verified):</strong> Structured Concurrency debuted as First Preview in <strong>JDK 21 (JEP 453)</strong> and requires <code>--enable-preview</code> to compile and run. It stayed in preview through <strong>JDK 24 (JEP 499, 4th preview)</strong>, <strong>JDK 25 LTS (JEP 505, 5th preview — which redesigned the API to <code>StructuredTaskScope.open(Joiner...)</code>)</strong>, <strong>JDK 26 (JEP 525, 6th preview)</strong>, and <strong>JDK 27 (JEP 533, 7th preview)</strong>. Learn the mental model deeply and practice the JDK 21 preview API below, but avoid shipping preview APIs in conservative production code without accounting for API changes between JDK releases.</p></div>

<p><strong>Parent–child ownership tree inside <code>checkout-scope</code>:</strong> instead of fire-and-forget tasks floating in a global pool, every forked <code>Subtask</code> belongs to its parent scope and cannot outlive the <code>try</code> block:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Parent owner thread (<code>main</code>) → opens <code>checkout-scope</code> (<code>ShutdownOnFailure</code>)</div><div class="lz-nsub">Owns the scope container; blocks in <code>scope.join()</code> (or <code>joinUntil(deadline)</code>), then <code>close()</code> waits until every child finishes.</div></div></div>
<div class="lz-node"><span class="lz-badge">C1</span><div class="lz-nbody"><div class="lz-ntitle">Child <code>checkout-0</code>: <code>fetchProfile()</code> (40 ms)</div><div class="lz-nsub">Interrupted as soon as sibling C2 fails at 30 ms; state becomes <code>UNAVAILABLE</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">C2</span><div class="lz-nbody"><div class="lz-ntitle">Child <code>checkout-1</code>: <code>checkInventory()</code> (30 ms → throws <code>IllegalStateException</code>)</div><div class="lz-nsub">State becomes <code>FAILED</code>; triggers <code>scope.shutdown()</code> immediately so no sibling wastes time.</div></div></div>
<div class="lz-node"><span class="lz-badge">C3</span><div class="lz-nbody"><div class="lz-ntitle">Child <code>checkout-2</code>: <code>slowFraudCheck()</code> (3,000 ms)</div><div class="lz-nsub">Receives <code>interrupt()</code> at ~30 ms and stops cleanly before <code>scope.close()</code> exits — zero orphan thread!</div></div></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open scope in try-with-resources</span><span class="lz-d"><code>try (var scope = new StructuredTaskScope.ShutdownOnFailure())</code> creates a child thread container owned by the current thread.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t"><code>fork()</code> subtasks</span><span class="lz-d">Each <code>scope.fork(callable)</code> launches a virtual thread inside this container (and inherits any bound <code>ScopedValue</code> in O(1); see Lesson 9.5).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Short-circuit on first failure</span><span class="lz-d">When Inventory fails at 30 ms, <code>ShutdownOnFailure.handleComplete()</code> invokes <code>shutdown()</code>, immediately sending <code>interrupt()</code> to sibling FraudCheck!</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t"><code>join()</code> + <code>throwIfFailed()</code></span><span class="lz-d"><code>join()</code> returns once shutdown triggers; <code>throwIfFailed()</code> rethrows the root exception.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t"><code>close()</code> guarantees zero leaks</span><span class="lz-d">Before leaving the <code>try</code> block, <code>close()</code> calls <code>shutdown()</code> if not already shut down and waits until every cancelled subtask has actually terminated — zero orphan threads can escape.</span></div>
</div>

<p><strong>Run it step by step (Demo 5):</strong> run with <code>java --enable-preview --source 21</code> to watch (A) <code>ShutdownOnFailure</code> aborting a 3-second fraud check in ~43 ms, (B) <code>ShutdownOnSuccess</code> returning the fastest of three cache replicas and cancelling the two slower ones, and (C) a real JDK 21 virtual-thread-aware JSON thread dump (<code>HotSpotDiagnosticMXBean.dumpThreads</code>, the exact engine behind <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json</code>) revealing parked virtual threads grouped under their <code>StructuredTaskScope</code> container! <em>Version warning: the code below targets the <strong>JDK 21 preview API (JEP 453)</strong>; JDK 25+ (JEP 505) replaced <code>new StructuredTaskScope.ShutdownOnFailure()</code> with <code>StructuredTaskScope.open(Joiner...)</code>, so copying this code verbatim onto JDK 25+ will not compile.</em></p>
<pre><code class="language-java"><span class="tok-comment">// JDK 21 preview API (JEP 453) — JDK 25+ (JEP 505) uses StructuredTaskScope.open(Joiner...) instead</span>
<span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/05-structured-concurrency-preview.java</span>
<span class="tok-comment">// Run: java --enable-preview --source 21 chay/jvc-10-2-virtual-thread-ben-trong/05-structured-concurrency-preview.java</span>
import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;
import java.nio.file.*;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Subtask;
import java.util.concurrent.atomic.AtomicBoolean;

class StructuredConcurrencyPreview {
    static String fetchProfile() throws InterruptedException { Thread.sleep(40); return "customer:cuong"; }

    static String checkInventory() throws InterruptedException {
        Thread.sleep(30);
        throw new IllegalStateException("SKU-99 out of stock");
    }

    static String slowFraudCheck(AtomicBoolean cancelledFlag) {
        try { Thread.sleep(3_000); return "fraud:OK"; }
        catch (InterruptedException e) {
            cancelledFlag.set(true);
            Thread.currentThread().interrupt();
            return "fraud:CANCELLED";
        }
    }

    static String queryReplica(String name, int latencyMs, AtomicBoolean cancelledFlag) throws InterruptedException {
        try { Thread.sleep(latencyMs); return name + " (in " + latencyMs + " ms)"; }
        catch (InterruptedException e) { cancelledFlag.set(true); throw e; }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== Part A: ShutdownOnFailure (JDK 21 Preview JEP 453) ===");
        AtomicBoolean fraudCancelled = new AtomicBoolean(false);
        long t0 = System.nanoTime();
        try (var scope = new StructuredTaskScope.ShutdownOnFailure("checkout-scope", Thread.ofVirtual().name("checkout-", 0).factory())) {
            Subtask&lt;String&gt; profile = scope.fork(StructuredConcurrencyPreview::fetchProfile);
            Subtask&lt;String&gt; inventory = scope.fork(StructuredConcurrencyPreview::checkInventory);
            Subtask&lt;String&gt; fraud = scope.fork(() -&gt; slowFraudCheck(fraudCancelled));

            scope.join();
            try {
                scope.throwIfFailed();
            } catch (ExecutionException e) {
                long elapsedMs = (System.nanoTime() - t0) / 1_000_000;
                System.out.println("Failed fast in " + elapsedMs + " ms (cause: " + e.getCause() + ")");
                System.out.println("Subtask states -&gt; profile=" + profile.state()
                        + ", inventory=" + inventory.state() + ", fraud=" + fraud.state());
            }
        }
        System.out.println("After try-with-resources close: fraudCancelled=" + fraudCancelled.get());

        System.out.println("&#92;n=== Part B: ShutdownOnSuccess (hedged read across 3 replicas) ===");
        AtomicBoolean r1Cancelled = new AtomicBoolean(false), r3Cancelled = new AtomicBoolean(false);
        t0 = System.nanoTime();
        try (var scope = new StructuredTaskScope.ShutdownOnSuccess&lt;String&gt;("cache-hedge", Thread.ofVirtual().name("replica-", 0).factory())) {
            scope.fork(() -&gt; queryReplica("replica-A", 500, r1Cancelled));
            scope.fork(() -&gt; queryReplica("replica-B", 35, new AtomicBoolean()));
            scope.fork(() -&gt; queryReplica("replica-C", 400, r3Cancelled));

            scope.join();
            System.out.println("Winner in " + ((System.nanoTime() - t0) / 1_000_000) + " ms: " + scope.result());
        }
        System.out.println("After close -&gt; replica-A cancelled=" + r1Cancelled.get()
                + ", replica-C cancelled=" + r3Cancelled.get());

        System.out.println("&#92;n=== Part C: Virtual-thread-aware JSON thread dump (HotSpotDiagnosticMXBean.dumpThreads) ===");
        Path dumpFile = Path.of("chay/jvc-10-2-virtual-thread-ben-trong/05b-thread-dump.json");
        Files.deleteIfExists(dumpFile);
        CountDownLatch parked = new CountDownLatch(2);
        try (var scope = new StructuredTaskScope.ShutdownOnFailure("order-tree-scope", Thread.ofVirtual().name("order-sub-", 0).factory())) {
            scope.fork(() -&gt; { parked.countDown(); Thread.sleep(200); return "db"; });
            scope.fork(() -&gt; { parked.countDown(); Thread.sleep(200); return "rpc"; });
            parked.await();
            Thread.sleep(30); <span class="tok-comment">// both virtual threads are now parked &amp; unmounted</span>

            HotSpotDiagnosticMXBean diag = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
            diag.dumpThreads(dumpFile.toAbsolutePath().toString(), HotSpotDiagnosticMXBean.ThreadDumpFormat.JSON);
            scope.join();
        }
        String json = Files.readString(dumpFile);
        int idx = json.indexOf("&#92;"container&#92;": &#92;"order-tree-scope");
        int start = Math.max(0, json.lastIndexOf('{', idx));
        System.out.println(json.substring(start, Math.min(json.length(), start + 1100)));
    }
}</code></pre>
<p>Real output on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — exact milliseconds and object hashes vary):</p>
<div class="out">=== Part A: ShutdownOnFailure (JDK 21 Preview JEP 453) ===
Failed fast in 43 ms (cause: java.lang.IllegalStateException: SKU-99 out of stock)
Subtask states -&gt; profile=UNAVAILABLE, inventory=FAILED, fraud=UNAVAILABLE
After try-with-resources close: fraudCancelled=true

=== Part B: ShutdownOnSuccess (hedged read across 3 replicas) ===
Winner in 42 ms: replica-B (in 35 ms)
After close -&gt; replica-A cancelled=true, replica-C cancelled=true

=== Part C: Virtual-thread-aware JSON thread dump (HotSpotDiagnosticMXBean.dumpThreads) ===
{
        "container": "order-tree-scope&#92;/jdk.internal.misc.ThreadFlock$ThreadContainerImpl@6253c26",
        "parent": "&lt;root&gt;",
        "owner": "1",
        "threads": [
         {
           "tid": "38",
           "name": "order-sub-0",
           "stack": [
              "java.base&#92;/java.lang.VirtualThread.parkNanos(VirtualThread.java:635)",
              "java.base&#92;/java.lang.VirtualThread.sleepNanos(VirtualThread.java:807)",
              "java.base&#92;/java.lang.Thread.sleep(Thread.java:507)",
              "StructuredConcurrencyPreview.lambda$main$4(05-structured-concurrency-preview.java:87)",
              "java.base&#92;/java.util.concurrent.StructuredTaskScope$SubtaskImpl.run(StructuredTaskScope.java:886)",
              "java.base&#92;/java.lang.VirtualThread.run(VirtualThread.java:329)"
           ]
         },
         {
           "tid": "39",
           "name": "order-sub-1",
           "stack": [
              "java.base&#92;/java.lang.VirtualThread.parkNanos(VirtualThread.java:635)",
              "java.base&#92;/java.lang.VirtualThread.sleepNanos(VirtualThread.java:807)",
…</div>

<p>Pause and appreciate Part C: per JEP 444, traditional <code>jstack</code> / <code>jcmd Thread.print</code> does <strong>not</strong> list virtual threads as separate threads (frames of a currently mounted virtual thread only appear embedded inside its carrier platform thread's stack, and parked virtual threads do not appear at all) because dumping millions of threads to stdout would stall the JVM. Instead, JDK 21 introduced <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> (powered by the exact <code>HotSpotDiagnosticMXBean.dumpThreads</code> API above), which writes a structured JSON tree showing <code>"container": "order-tree-scope/..."</code>, <code>"owner": "1"</code> (the <code>main</code> thread), and both parked virtual threads <code>order-sub-0</code> and <code>order-sub-1</code> with their frozen stack traces!</p>

<h3>6. When virtual threads do NOT help — and when they hurt</h3>
<p>Virtual threads solve one specific bottleneck: <strong>high concurrency where threads spend most of their time waiting on I/O</strong> (high throughput via Little's Law: <code>throughput = concurrency / latency</code>, without paying OS-thread memory for waiting). They do <em>not</em> make a single task run faster, and there are five situations where switching to virtual threads brings zero gain or actively degrades latency:</p>

<table>
<thead><tr><th>Workload / situation</th><th>Why virtual threads do not help</th><th>Better choice</th></tr></thead>
<tbody>
<tr><td><strong>CPU-bound work</strong> (hashing, compression, encryption, sorting, ML)</td><td>Carriers equal physical cores; nothing blocks, nothing unmounts. Non-preemptive scheduling can even worsen p99 tail latency.</td><td>Bounded platform <code>FixedThreadPool(cores)</code> or <code>ForkJoinPool</code></td></tr>
<tr><td><strong>Nanosecond / microsecond micro-tasks</strong> (in-memory lookups, simple math)</td><td>Allocating a virtual thread + <code>Future</code> + submitting to <code>ForkJoinPool</code> costs microseconds — orders of magnitude slower than calling the method directly.</td><td>Execute inline on the caller thread, or batch work</td></tr>
<tr><td><strong>Low concurrency</strong> (e.g., 10–50 concurrent tasks)</td><td>A small platform thread pool already covers that concurrency cleanly with zero mount/unmount or <code>StackChunk</code> copying overhead.</td><td>Standard platform <code>ThreadPoolExecutor</code></td></tr>
<tr><td><strong>Downstream bottleneck dominates</strong> (10-connection DB pool, single-threaded Redis, rate-limited API)</td><td>Removing the thread cap only shifts the queue to HikariCP or your <code>Semaphore</code>.</td><td>Tune/scale the downstream resource + add caching/bulkheads</td></tr>
<tr><td><strong>Heavy <code>ThreadLocal</code> object caches</strong> (per-thread buffers, formatters)</td><td>With one virtual thread per request, cache hit rate is 0% and heap balloons (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a>).</td><td>Immutable shared objects (<code>DateTimeFormatter</code>) or <code>ScopedValue</code></td></tr>
</tbody>
</table>

<p><strong>Run it step by step (Demo 6):</strong> after thorough JIT warm-up, compare (1) a pure CPU workload (40 tasks × 400,000 SHA-256 rounds) on a 10-thread platform pool vs virtual threads, and (2) 100,000 tiny in-memory <code>ConcurrentHashMap.get()</code> calls inline vs spawning one virtual thread per lookup.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/06-when-vt-does-not-help.java</span>
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;

class WhenVtDoesNotHelp {
    static byte[] sha256Chain(int seed, int rounds) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[]{(byte) seed, (byte) (seed &gt;&gt; 8), (byte) (seed &gt;&gt; 16), (byte) (seed &gt;&gt; 24)};
            for (int i = 0; i &lt; rounds; i++) buf = md.digest(buf);
            return buf;
        } catch (Exception e) { throw new RuntimeException(e); }
    }

    static long runCpuBatch(ExecutorService ex, int tasks, int rounds, int[] outXor) throws Exception {
        long t0 = System.nanoTime();
        List&lt;Future&lt;byte[]&gt;&gt; fs = new ArrayList&lt;&gt;(tasks);
        for (int i = 0; i &lt; tasks; i++) {
            final int id = i;
            fs.add(ex.submit(() -&gt; sha256Chain(id, rounds)));
        }
        int xor = 0;
        for (Future&lt;byte[]&gt; f : fs) xor ^= (f.get()[0] &amp; 0xFF);
        outXor[0] = xor;
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        int cores = Runtime.getRuntime().availableProcessors();
        System.out.println("availableProcessors = " + cores);

        int[] xor = new int[1];
        try (ExecutorService warmFixed = Executors.newFixedThreadPool(cores);
             ExecutorService warmVt = Executors.newVirtualThreadPerTaskExecutor()) {
            runCpuBatch(warmFixed, 20, 80_000, xor);
            runCpuBatch(warmVt, 20, 80_000, xor);
        }

        System.out.println("&#92;n=== 1. Pure CPU workload (post-warmup): 40 tasks x 400,000 SHA-256 rounds ===");
        for (int round = 1; round &lt;= 2; round++) {
            long fixedMs, vtMs;
            try (ExecutorService fixed = Executors.newFixedThreadPool(cores)) {
                fixedMs = runCpuBatch(fixed, 40, 400_000, xor);
            }
            int xorFixed = xor[0];
            try (ExecutorService vt = Executors.newVirtualThreadPerTaskExecutor()) {
                vtMs = runCpuBatch(vt, 40, 400_000, xor);
            }
            System.out.printf("round %d | FixedThreadPool(%d)=%4d ms | VirtualThreadPerTask=%4d ms (checksum=%d/%d)%n",
                    round, cores, fixedMs, vtMs, xorFixed, xor[0]);
        }

        System.out.println("&#92;n=== 2. Micro-task overhead: 100,000 ConcurrentHashMap.get() calls ===");
        ConcurrentHashMap&lt;Integer, String&gt; cache = new ConcurrentHashMap&lt;&gt;();
        for (int i = 0; i &lt; 1024; i++) cache.put(i, "val-" + i);
        long warmSum = 0;
        for (int i = 0; i &lt; 100_000; i++) warmSum += cache.get(i &amp; 1023).length();

        long t0 = System.nanoTime(), directSum = 0;
        for (int i = 0; i &lt; 100_000; i++) directSum += cache.get(i &amp; 1023).length();
        long directMs = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long vtSum = 0;
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;Integer&gt;&gt; fs = new ArrayList&lt;&gt;(100_000);
            for (int i = 0; i &lt; 100_000; i++) {
                final int key = i &amp; 1023;
                fs.add(ex.submit(() -&gt; cache.get(key).length()));
            }
            for (Future&lt;Integer&gt; f : fs) vtSum += f.get();
        }
        long vtMs = (System.nanoTime() - t0) / 1_000_000;

        System.out.printf("Direct loop (same thread)          %4d ms (sum=%d, warm=%d)%n", directMs, directSum, warmSum);
        System.out.printf("1 virtual thread per lookup        %4d ms (sum=%d)%n", vtMs, vtSum);
    }
}</code></pre>
<p>Real output (authoring machine, OpenJDK 21.0.9, macOS arm64, 10 cores — one run; your machine will differ):</p>
<div class="out">availableProcessors = 10

=== 1. Pure CPU workload (post-warmup): 40 tasks x 400,000 SHA-256 rounds ===
round 1 | FixedThreadPool(10)= 145 ms | VirtualThreadPerTask= 100 ms (checksum=186/186)
round 2 | FixedThreadPool(10)=  95 ms | VirtualThreadPerTask=  90 ms (checksum=186/186)

=== 2. Micro-task overhead: 100,000 ConcurrentHashMap.get() calls ===
Direct loop (same thread)             3 ms (sum=691548, warm=691548)
1 virtual thread per lookup          99 ms (sum=691548)</div>

<p>Read these single-run numbers carefully: in <strong>round 1</strong>, <code>FixedThreadPool(10)</code> took <code>145 ms</code> vs <code>100 ms</code> for virtual threads — that gap still reflects residual JIT compilation/warm-up noise and is <em>not</em> meaningful. Even in <strong>round 2</strong> (<code>95 ms</code> vs <code>90 ms</code>), a single run cannot prove the two pools are "equal" (for statistically valid microbenchmarks, use JMH as covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>); the takeaway is simply that virtual threads bring no structural speedup to CPU-bound work because 10 physical cores are the ceiling. For the micro-task experiment, spawning a virtual thread per nanosecond map lookup was <strong>nearly two orders of magnitude slower in this single run</strong> (jumping from single-digit milliseconds to ~100 ms) — virtual threads are cheap compared to OS threads, not free compared to an ordinary method call.</p>

<h3>7. Comparing with Node.js: Event Loop + async/await vs Virtual Threads + Continuations</h3>
<p>Since you already build Express + PostgreSQL services in <a href="/courses/nodejs">Node.js</a>, notice that Node's event loop (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">OS 3.5</a>) and Java 21 Virtual Threads solve the exact same economics problem — <strong>making I/O wait cheap over OS non-blocking multiplexing (<code>epoll</code>/<code>kqueue</code>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3</a>)</strong> — from opposite ends of the stack. Node.js moves suspension into the <em>language syntax</em>: every function along a call chain must be marked <code>async</code> and <code>await</code> (the "colored functions" problem), and blocking the single event loop stalls every request. Java Virtual Threads move suspension into the <em>JVM runtime</em> (<code>Continuation</code> + <code>StackChunk</code>): you keep normal straight-line synchronous code, readable stack traces, and automatic multi-core parallelism across carriers without needing Node's <code>cluster</code> or <code>worker_threads</code>. Both share the same two operational traps: CPU-heavy loops starve other requests (one event loop in Node; carriers in Java), and both require explicit backpressure (<code>p-limit</code> in Node ≈ <code>Semaphore</code> in Java).</p>

<h3>8. How engineering teams run virtual threads in production</h3>
<ul>
  <li><strong>Pinning audit before rollout:</strong> On JDK 21, enable continuous JFR recording in staging with <code>jdk.VirtualThreadPinned</code> (e.g., threshold 20 ms) and audit third-party JDBC drivers, HTTP clients, and logging appenders. Never ship <code>-Djdk.tracePinnedThreads</code> to production. If your organization allows JDK 25 LTS, upgrading eliminates <code>synchronized</code> pinning (JEP 491) and gives you finalized <code>ScopedValue</code> (JEP 506) out of the box.</li>
  <li><strong>Use <code>Thread.dump_to_file</code> instead of <code>jstack</code> for virtual threads:</strong> Standard <code>jstack</code> / <code>jcmd &lt;pid&gt; Thread.print</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>) does <strong>not</strong> list virtual threads as separate threads (frames of a mounted virtual thread appear mixed inside its carrier's stack, and parked virtual threads are absent). To see virtual threads and their full container hierarchy when a service hangs, run <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> (or plain text).</li>
  <li><strong>Always name virtual threads:</strong> Prefer <code>Thread.ofVirtual().name("order-worker-", 0).factory()</code> over unnamed factories so JFR events and JSON thread dumps tell you immediately which subsystem owns each parked thread.</li>
  <li><strong>Never pool, always bound resources:</strong> Code reviews flag <code>newFixedThreadPool(..., Thread.ofVirtual().factory())</code> immediately; replace with <code>newVirtualThreadPerTaskExecutor()</code> plus per-dependency <code>Semaphore.tryAcquire(timeout)</code> and explicit network/DB timeouts.</li>
  <li><strong>Keep <code>&lt;clinit&gt;</code> pure and watch <code>ThreadLocal</code>:</strong> Ban I/O in static initializer blocks (prevents <code>NATIVE</code> pinning on all JDK versions) and run staging tests with <code>-Djdk.traceVirtualThreadLocals=true</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a>) to catch legacy per-thread caches.</li>
</ul>

<div class="note-ct"><p><strong>In our capstone project CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">14.1</a> &amp; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">14.2</a>):</strong> When building CTCache's TCP server, you face a real architectural trade-off between a single-threaded NIO <code>Selector</code> event loop (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Lesson 5.3</a>) and blocking <code>ServerSocket.accept()</code> with one virtual thread per client connection. With virtual threads, the connection handler code is dramatically simpler to write and debug — as long as you (1) bound maximum concurrent connections with a <code>Semaphore</code> so a flood of idle clients cannot exhaust file descriptors or heap, (2) name threads <code>ctcache-client-N</code>, and (3) avoid <code>synchronized</code> around disk persistence or socket flushes on JDK 21 (use <code>ReentrantLock</code>).</p></div>

<h3>9. What interviewers will ask (Fresher → 3–4 years)</h3>
<ol>
  <li><strong>[Fresher / 1 year] Are virtual threads daemon threads, can they have custom priorities, and what happens if <code>main()</code> exits while a virtual thread is sleeping?</strong>
    <br><em>Model answer:</em> Every virtual thread is always a daemon thread (<code>isDaemon() == true</code>; calling <code>setDaemon(false)</code> throws <code>IllegalArgumentException</code>) and always has <code>NORM_PRIORITY</code> (5). If <code>main()</code> returns without joining the virtual thread or closing its executor/scope, the JVM terminates immediately without waiting for the virtual thread.
    <br><em>Follow-up "why?":</em> Why did the JDK authors forbid non-daemon virtual threads? Because virtual threads are meant to represent short-lived tasks (potentially millions of them); letting forgotten virtual threads keep a JVM alive indefinitely would break clean shutdowns and encourage thread leaks.
    <br><em>Common mistake:</em> Assuming <code>Thread.ofVirtual().start(task)</code> behaves like <code>new Thread(task).start()</code> (which defaults to non-daemon) and wondering why their demo prints nothing before exiting.</li>

  <li><strong>[1–2 years] Inside the JVM, what happens to the call stack when a virtual thread calls a blocking socket read? Will it resume on the same OS thread?</strong>
    <br><em>Model answer:</em> Blocking triggers <code>VirtualThread.park()</code> → <code>Continuation.yield()</code>, which copies the virtual thread's active Java stack frames from the carrier's native stack into heap-allocated <code>StackChunk</code> objects and unmounts it (<code>carrierThread = null</code>). When the OS poller signals socket readiness, <code>unpark()</code> re-submits the continuation to the FIFO <code>ForkJoinPool</code>; <em>any</em> available carrier thread can thaw the <code>StackChunk</code> and resume execution — so there is no guarantee of returning to the same OS thread.
    <br><em>Follow-up "why?":</em> If a virtual thread hops carriers, does its <code>ThreadLocal</code> break or leak to the carrier — and what about <code>InheritableThreadLocal</code>? Regular <code>ThreadLocal</code> bindings live on the <code>VirtualThread</code> instance (<code>Thread.threadLocals</code>), completely separate from the carrier's internal thread-locals, so semantic correctness is preserved (only heap cost scales with virtual thread count). However, <code>InheritableThreadLocal</code> copies the parent's map in O(N) into every spawned child virtual thread unless explicitly disabled via <code>Thread.ofVirtual().inheritInheritableThreadLocals(false)</code> — prefer <code>ScopedValue</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a>) for O(1) immutable sharing.
    <br><em>Common mistake:</em> Thinking each virtual thread allocates a 1 MB native stack or stays bound to one carrier for its lifetime.</li>

  <li><strong>[2–3 years] Why does <code>synchronized</code> pin a carrier on JDK 21 while <code>ReentrantLock</code> does not — and after upgrading to JDK 24/25 (JEP 491), is pinning completely gone?</strong>
    <br><em>Model answer:</em> On JDK 21–23, HotSpot tracks monitor ownership via the carrier's <code>JavaThread*</code> and stack-allocated Lock Records, so a virtual thread blocked inside <code>synchronized</code> cannot detach its frames from that carrier (<code>reason:MONITOR</code>). <code>ReentrantLock</code> stores ownership in a Java object field via AQS and blocks via <code>LockSupport.park()</code>, which yields cleanly <em>provided no pinning frame sits below it on the call stack</em>. JEP 491 (JDK 24) refactors monitor ownership onto the virtual thread so <code>synchronized</code> no longer pins, <strong>but pinning is NOT completely gone</strong>: <code>NATIVE</code> frames (JNI callbacks, FFM upcalls, and blocking I/O inside static initializers <code>&lt;clinit&gt;</code>) still pin carriers even on JDK 25+.
    <br><em>Follow-up "why?":</em> Why does <code>synchronized (a) { lock.lock(); ... }</code> <em>still</em> pin on JDK 21–23 — and why does <code>ReentrantLock</code> inside a <code>NATIVE</code> frame (like <code>&lt;clinit&gt;</code> or JNI) still pin even on JDK 25+? Because <code>Continuation.yield()</code> checks the <em>entire</em> call stack down to the continuation boundary; if <em>any</em> outer frame holds a monitor (JDK 21–23) or is a native C/C++ frame (whose raw stack pointers HotSpot cannot relocate to the Java heap on any JDK version), <code>LockSupport.park()</code> inside <code>ReentrantLock</code> fails to yield and falls back to <code>parkOnCarrierThread()</code>.
    <br><em>Common mistake:</em> Claiming "Java 24 eliminated all pinning", assuming <code>ReentrantLock</code> unmounts even when wrapped inside an outer <code>synchronized</code> or native frame, or forgetting that blocking inside <code>static { ... }</code> triggers <code>reason:NATIVE</code> pinning.</li>

  <li><strong>[3–4 years] A service handles 10,000 req/s on virtual threads calling Service A (15 ms) and Service B (400 ms). A teammate proposes <code>Executors.newFixedThreadPool(20, Thread.ofVirtual().factory())</code> to protect Service B. How do you critique and redesign this?</strong>
    <br><em>Model answer:</em> Pooling virtual threads is an anti-pattern: it reintroduces <code>ThreadLocal</code> reuse bugs and creates a shared bottleneck where slow Service B saturates all 20 pooled threads and starves fast Service A. Instead, use <code>newVirtualThreadPerTaskExecutor()</code> (one virtual thread per task) and isolate each downstream dependency behind its own <strong><code>Semaphore</code> bulkhead</strong> — specifically with <code>tryAcquire(timeout)</code> so overload fails fast (503/429) instead of accumulating tens of thousands of parked virtual threads on the heap.
    <br><em>Follow-up "why?":</em> What happens if you use unbounded <code>semaphore.acquire()</code> without a timeout during a 5-minute outage of Service B? Incoming virtual threads keep parking on the semaphore indefinitely; even if each parked virtual thread only uses a few kilobytes plus its HTTP request DTOs, 50,000+ waiters will eventually trigger GC thrashing or <code>OutOfMemoryError</code>.
    <br><em>Common mistake:</em> Saying "virtual threads are free, so unlimited waiting on <code>Semaphore.acquire()</code> has no downside."</li>

  <li><strong>[3–4 years] What problem does <code>StructuredTaskScope</code> solve that <code>ExecutorService</code> and <code>CompletableFuture</code> don't automatically guarantee — and what is its release status through JDK 25–27?</strong>
    <br><em>Model answer:</em> Unstructured <code>ExecutorService</code> / <code>CompletableFuture</code> calls allow subtasks to outlive the parent method when one branch fails or times out, leaking threads and connections unless you hand-code cancellation and cleanup. <code>StructuredTaskScope</code> ties subtask lifetimes to a lexical <code>try-with-resources</code> block: <code>ShutdownOnFailure</code> immediately interrupts siblings on the first error, <code>ShutdownOnSuccess</code> cancels losers after the first result, <code>close()</code> guarantees zero orphan subtasks survive, and <code>jcmd Thread.dump_to_file</code> exposes the parent–child container tree. Release status: First Preview in JDK 21 (JEP 453), redesigned in JDK 25 preview (JEP 505), and <strong>still preview through JDK 27 (JEP 533)</strong> — so teams adopting it must accept preview flags and API changes across versions.
    <br><em>Follow-up "why?":</em> How does <code>StructuredTaskScope</code> pair with <code>ScopedValue</code>? Because the parent scope outlives every forked child, <code>ScopedValue</code> bindings are shared by pointer in O(1) with zero map copying — unlike <code>InheritableThreadLocal</code>'s O(N) copy.
    <br><em>Common mistake:</em> Telling the interviewer that Structured Concurrency became final in Java 21 alongside Virtual Threads.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>java chay/jvc-10-2-virtual-thread-ben-trong/01-mount-unmount-carrier-hop.java</code> twice and verify how many virtual threads hop across <code>&gt;=2</code> carriers each time. Then re-run with <code>-Djdk.virtualThreadScheduler.parallelism=1</code>: what happens to <code>distinct</code> carrier count, and why?</li>
  <li>Run <code>java -Djdk.virtualThreadScheduler.parallelism=2 chay/jvc-10-2-virtual-thread-ben-trong/02-scheduler-fifo-and-nonpreemptive.java</code>, then edit the <code>Object.wait(250)</code> loop from 4 to 8 virtual threads and watch how many <code>ForkJoinPool-1-worker-*</code> threads appear via <code>Blocker</code> compensation.</li>
  <li>Run <code>03-pinning-clinit-and-jfr.java</code> with <code>-Djdk.virtualThreadScheduler.parallelism=2 -Djdk.tracePinnedThreads=short -XX:StartFlightRecording=filename=my-pin.jfr,settings=profile</code>, then decode <code>my-pin.jfr</code> with <code>jfr print --events jdk.VirtualThreadPinned my-pin.jfr</code>. Confirm both <code>SlowStaticConfig.&lt;clinit&gt;</code> (<code>reason:NATIVE</code>) and <code>blockedInsideSynchronized</code> (<code>reason:MONITOR</code>) appear while <code>blockedInsideReentrantLock</code> produces zero events.</li>
  <li>In <code>05-structured-concurrency-preview.java</code> (or see the standalone reference <code>05c-practice4-joinuntil.java</code>, run with <code>--enable-preview --source 21</code>), change <code>checkInventory()</code> to succeed in 30 ms and slow <code>fetchProfile()</code> to 500 ms, then wait with <code>scope.joinUntil(Instant.now().plusMillis(120))</code>. Notice an important JDK 21 detail: <code>joinUntil()</code> itself only throws <code>TimeoutException</code> — it does <em>not</em> call <code>shutdown()</code>! Catch <code>TimeoutException</code> <em>outside</em> the <code>try-with-resources</code> block (so <code>scope.close()</code> automatically calls <code>implShutdown()</code> and waits for interrupted children), or call <code>scope.shutdown()</code> explicitly before exiting <code>try</code>. Verify that both <code>fetchProfile</code> and <code>slowFraudCheck</code> are interrupted before exiting.</li>
</ol>
<p><strong>Expected reference outputs (verified on authoring machine, JDK 21.0.9):</strong></p>
<ul>
  <li><strong>Step 1 (<code>-Djdk.virtualThreadScheduler.parallelism=1</code>, saved in <code>01c-practice1-parallelism1.txt</code>):</strong> every line shows <code>carriers=[ForkJoinPool-1-worker-1 -&gt; ... -&gt; ForkJoinPool-1-worker-1] distinct=1</code> and <code>Virtual threads that hopped across &gt;=2 carriers: 0/8</code> — with only 1 carrier worker, virtual threads still unmount and remount, but always return to the same worker.</li>
  <li><strong>Step 4 (<code>05c-practice4-joinuntil.java</code>, saved in <code>05c-practice4-joinuntil.txt</code>):</strong> <code>Caught TimeoutException after 133 ms (scope.close() already called shutdown() + joined children)</code> followed by <code>inventory=SUCCESS, profile=UNAVAILABLE (cancelled=true), fraud=UNAVAILABLE (cancelled=true)</code>.</li>
</ul>
<p><strong>Done when:</strong> you obtain <code>distinct=1</code> (<code>0/8</code> hopped) across all 8 virtual threads under <code>parallelism=1</code>, see both <code>NATIVE</code> (<code>vt-clinit</code>) and <code>MONITOR</code> (<code>vt-sync-*</code>) pinning events in your own JFR recording with zero events for <code>ReentrantLock</code> (<code>vt-lock-*</code>), and observe <code>joinUntil</code> + <code>scope.close()</code> aborting both slow subtasks in ~120–140 ms with <code>cancelled=true</code> and zero leftover processes in <code>jps</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Continuation</span><span class="v">Internal JVM primitive (<code>jdk.internal.vm.Continuation</code>) that can pause execution (<code>yield</code>) and later resume (<code>run</code>) from the exact frame where it stopped.</span></div>
<div class="kv"><span class="k">StackChunk</span><span class="v">Heap-allocated object (<code>jdk.internal.vm.StackChunk</code>) holding a virtual thread's frozen Java stack frames while unmounted.</span></div>
<div class="kv"><span class="k">Carrier thread</span><span class="v">Platform (OS) thread inside <code>VirtualThread.DEFAULT_SCHEDULER</code> onto which a virtual thread mounts while actively running.</span></div>
<div class="kv"><span class="k">FIFO ForkJoinPool</span><span class="v">The dedicated virtual-thread scheduler (<code>asyncMode=true</code>, default <code>parallelism=availableProcessors()</code>, <code>maxPoolSize=256</code>), separate from <code>commonPool()</code>.</span></div>
<div class="kv"><span class="k">Pinning (MONITOR / NATIVE)</span><span class="v">Condition preventing a virtual thread from unmounting when blocked; <code>MONITOR</code> (<code>synchronized</code>) is fixed in JDK 24 (JEP 491), whereas <code>NATIVE</code> (JNI/FFM/<code>&lt;clinit&gt;</code>) still pins.</span></div>
<div class="kv"><span class="k">Carrier compensation</span><span class="v">Mechanism (<code>Blocker.begin()</code>) that temporarily spawns extra carriers (up to <code>maxPoolSize</code>) when a virtual thread blocks on non-poller OS calls like <code>Object.wait()</code> or file I/O.</span></div>
<div class="kv"><span class="k">Semaphore bulkhead</span><span class="v">Using per-resource <code>Semaphore</code> + <code>tryAcquire(timeout)</code> to cap concurrency and isolate downstream dependencies instead of pooling virtual threads.</span></div>
<div class="kv"><span class="k">StructuredTaskScope</span><span class="v">Preview API (JEP 453 JDK 21 → JEP 533 JDK 27) scoping concurrent subtasks to a <code>try-with-resources</code> block with automatic sibling cancellation and hierarchical thread dumps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A virtual thread is a daemon, fixed-priority (<code>NORM_PRIORITY</code>) Java object backed by a <code>Continuation</code> whose unmounted stack frames live on the heap in <code>StackChunk</code> objects and hop freely across carrier threads.</li>
  <li><code>VirtualThread.DEFAULT_SCHEDULER</code> is a dedicated <strong>FIFO</strong> <code>ForkJoinPool</code> (default <code>parallelism = cores</code>, <code>maxPoolSize = 256</code>) paired with <code>VirtualThread-unparker</code>; scheduling is <strong>non-preemptive</strong>, so CPU loops hog carriers even across <code>Thread.yield()</code>.</li>
  <li>Pinning has three internal causes (<code>MONITOR</code>, <code>NATIVE</code>, <code>CRITICAL_SECTION</code>): JEP 491 (JDK 24) fixes <code>synchronized</code> pinning, but <code>NATIVE</code> frames (JNI/FFM upcalls and blocking inside <code>&lt;clinit&gt;</code>) still pin on JDK 25+.</li>
  <li>Never pool virtual threads — spawn one per task via <code>Executors.newVirtualThreadPerTaskExecutor()</code> and protect every finite downstream resource with an isolated <code>Semaphore</code> bulkhead and <code>tryAcquire(timeout)</code> fail-fast backpressure.</li>
  <li><code>StructuredTaskScope</code> (still preview through JDK 27) eliminates orphan tasks with <code>ShutdownOnFailure</code> / <code>ShutdownOnSuccess</code> and exposes parent–child thread trees in <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json</code>.</li>
  <li>Virtual threads make <em>waiting</em> cheap; they do not accelerate CPU-bound compute, shrink DB connection pools, fix heavy <code>ThreadLocal</code> caches, or beat inline calls for nanosecond micro-tasks.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads (JDK 21)</span><span class="lc-sub">Official OpenJDK specification covering continuations, FIFO ForkJoinPool scheduling, pinning, and why you should never pool virtual threads.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">JEP 491: Synchronize Virtual Threads without Pinning (JDK 24)</span><span class="lc-sub">Explains how HotSpot decouples monitor ownership from carrier threads, removes jdk.tracePinnedThreads, and clarifies which native frames still pin.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">JEP 453: Structured Concurrency (Preview in JDK 21)</span><span class="lc-sub">Design rationale for StructuredTaskScope, ShutdownOnFailure, ShutdownOnSuccess, and hierarchical thread dumps.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Thread</span><span class="lc-sub">Authoritative reference for Thread.ofVirtual(), daemon/priority rules, and jdk.virtualThreadScheduler.* system properties.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.concurrent.Semaphore</span><span class="lc-sub">Official API for permit-based concurrency limits, fairness, and tryAcquire(timeout) fail-fast backpressure.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tools Reference — jcmd</span><span class="lc-sub">Includes Thread.dump_to_file (-format=json) for inspecting parked virtual threads and JFR commands.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Virtual Thread Từ Bên Trong</span>
<h2>Thứ thật sự chạy dưới một virtual thread — continuation, luồng mang, ghim, vách ngăn và structured concurrency</h2>
<p class="lead">Bật virtual thread (luồng ảo) đôi khi chỉ tốn đúng một dòng cấu hình, khiến nó trông như phép màu. Nhưng buổi phỏng vấn mức 3–4 năm — và những sự cố production thật — lại hỏi chuyện gì xảy ra <em>bên trong</em> JVM khi một virtual thread bị chặn, tháo khỏi luồng mang, nhảy sang luồng mang khác, bị ghim bởi khung native, hay làm quá tải dịch vụ phía sau. Học xong bài này, bạn sẽ lần theo được một virtual thread từ mã Java xuống tới <code>Continuation</code>, <code>StackChunk</code> và bộ lập lịch <code>ForkJoinPool</code> chế độ FIFO, tự bắt lỗi ghim bằng JFR và JSON thread dump, dựng vách ngăn tài nguyên bằng <code>Semaphore</code>, và giải thích được <code>StructuredTaskScope</code> triệt tiêu luồng mồ côi ra sao.</p>

<div class="callout ok"><p>↪ Đã học ở trên web: <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5 — Virtual thread (Java 21)</a> đã đo 10.000–100.000 virtual thread đang ngủ so với luồng nền tảng, bật <code>spring.threads.virtual.enabled=true</code>, minh hoạ pinning với <code>synchronized</code> và sự cố Netflix tháng 7/2024; <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2 — Virtual thread trong server Spring Boot</a> đã đo tải Tomcat và nút thắt pool CSDL; và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">HĐH 4.2 — Năm cánh cửa vào Java song song</a> đã so sánh năm API đa luồng trên việc CPU và gọi HTTP. Trong chính khoá này, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">bài 8.3</a> đã mổ xẻ Lock Record của <code>ObjectMonitor</code> trên stack luồng mang, còn <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a> đã đo bộ nhớ <code>ThreadLocal</code> trên virtual thread và giới thiệu <code>ScopedValue</code>. <strong>Bài này KHÔNG giảng lại hay lặp lại các ví dụ đó</strong> — ta mở thẳng nắp ca-pô JVM để xem <code>Continuation</code>, <code>StackChunk</code>, bộ lập lịch FIFO, lập lịch không giành quyền, ghim do <code>NATIVE</code>/<code>&lt;clinit&gt;</code>, vách ngăn <code>Semaphore</code> và Structured Concurrency.</p></div>

<h3>1. Bên trong một virtual thread: Continuation, StackChunk và chu trình gắn/tháo (mount/unmount)</h3>
<p>Hãy tưởng tượng một văn phòng kiến trúc chỉ có số lượng nhỏ bàn vẽ vật lý — chẳng hạn mỗi lõi CPU là một chiếc bàn. Một <strong>platform thread (luồng nền tảng — luồng hệ điều hành)</strong> giống như kiến trúc sư chiếm trọn một chiếc bàn từ lúc nhận dự án cho tới khi xây xong: ngay cả khi đang ngồi chờ khách phản hồi email suốt hai ngày, bản vẽ vẫn dán chặt trên bàn và không ai khác dùng được bàn đó. Ngược lại, một <strong>virtual thread (luồng ảo)</strong> giống như một cuộn bản vẽ di động. Khi kiến trúc sư cần vẽ, cuộn bản vẽ được trải ra trên bàn (<strong>mount — gắn lên luồng mang</strong>). Ngay khoảnh khắc việc phải chờ bên ngoài (đọc socket, <code>Thread.sleep</code>, <code>BlockingQueue.take</code>, <code>ReentrantLock.lock</code>), kiến trúc sư cuộn bản vẽ lại, cất lên kệ trong Java heap dưới dạng đối tượng <strong><code>StackChunk</code> (mảnh ngăn xếp)</strong>, rồi trả lại chiếc bàn trống (<strong>unmount — tháo khỏi luồng mang</strong>). Cuộn bản vẽ của việc khác lập tức được trải lên bàn đó. Khi khách trả lời xong, <em>bất kỳ</em> chiếc bàn rảnh nào cũng có thể lấy cuộn bản vẽ cũ xuống, trải ra và vẽ tiếp đúng nét bút đang dang dở.</p>

<p>Cuộn bản vẽ di động ấy có tên lớp thật bên trong OpenJDK 21: <code>jdk.internal.vm.Continuation</code> (continuation — đoạn thực thi có thể tạm dừng và chạy tiếp). Một virtual thread thực chất là một đối tượng Java bình thường (<code>java.lang.VirtualThread</code>, lớp con của <code>java.lang.Thread</code>) ghép hai bộ phận nội bộ lại với nhau: một đối tượng <code>Continuation</code> cất trạng thái chạy và các khung ngăn xếp Java trên heap trong chuỗi <code>jdk.internal.vm.StackChunk</code>, cùng một <code>scheduler</code> (bộ lập lịch <code>ForkJoinPool</code>) đưa continuation đó lên các <strong>carrier thread (luồng mang)</strong> — tức các luồng hệ điều hành thật — để thực thi.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã Java của bạn</span><span class="lz-v">Gọi các hàm chặn quen thuộc: <code>InputStream.read()</code>, <code>Thread.sleep()</code>, <code>BlockingQueue.take()</code>, <code>ReentrantLock.lock()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">java.lang.VirtualThread</span><span class="lz-v">Máy trạng thái (14 trạng thái nội bộ: <code>NEW</code>, <code>RUNNING</code>, <code>PARKING</code>, <code>PARKED</code>, <code>PINNED</code>, <code>YIELDED</code>, <code>TERMINATED</code>…) cùng <code>runContinuation</code> và trường volatile <code>carrierThread</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Continuation + StackChunk</span><span class="lz-v"><code>jdk.internal.vm.Continuation</code> đóng băng và rã đông các khung ngăn xếp Java; khi tháo ra, khung ngăn xếp nằm gọn trong các đối tượng heap (<code>jdk.internal.vm.StackChunk</code>) thay vì chiếm ~1 MB stack hệ điều hành.</span></div>
<div class="lz-layer"><span class="lz-k">Carrier ForkJoinWorkerThread</span><span class="lz-v">Luồng nền tảng (luồng OS) thuộc <code>VirtualThread.DEFAULT_SCHEDULER</code>. Virtual thread chỉ tiêu thụ luồng mang và lõi CPU trong đúng lúc đang được gắn (mounted).</span></div>
</div>

<p>Trước khi chạy demo, ta kiểm tra thẳng hợp đồng của virtual thread trong mã nguồn OpenJDK 21 thật ở <code>ngu-canh/jdk-src/Thread.java</code>:</p>
<ul>
  <li><strong>Luôn là daemon thread (luồng nền):</strong> trong <code>Thread.java</code> (dòng 2235–2263), <code>isDaemon()</code> luôn trả về <code>true</code> khi <code>isVirtual()</code> đúng, còn gọi <code>setDaemon(false)</code> sẽ ném ngay <code>IllegalArgumentException("'false' not legal for virtual threads")</code>. Hệ quả: JVM tắt ngay khi mọi luồng nền tảng không-phải-daemon (như <code>main</code>) kết thúc — JVM sẽ <strong>không</strong> chờ virtual thread chạy dở nếu bạn không <code>join()</code> hoặc đóng executor/scope.</li>
  <li><strong>Độ ưu tiên cố định:</strong> trong <code>Thread.java</code> (dòng 1866–1901), <code>getPriority()</code> luôn trả về <code>Thread.NORM_PRIORITY</code> (5); gọi <code>setPriority(10)</code> chỉ kiểm tra miền hợp lệ rồi âm thầm bỏ qua.</li>
  <li><strong>Nhóm luồng đặc biệt:</strong> trong <code>Thread.java</code> (dòng 1957–1963, 2929), <code>getThreadGroup()</code> trả về nhóm dùng chung tên <code>"VirtualThreads"</code>, và <code>Thread.activeCount()</code> không đếm virtual thread.</li>
  <li><strong>Các hàm chặn rẽ nhánh theo <code>instanceof VirtualThread</code>:</strong> trong <code>Thread.java</code> (dòng 441–447, 506–510), cả <code>Thread.yield()</code> lẫn <code>Thread.sleep()</code> đều kiểm <code>if (currentThread() instanceof VirtualThread vthread)</code> để chuyển sang <code>vthread.tryYield()</code> / <code>vthread.sleepNanos(nanos)</code> thay vì gọi hàm native hệ điều hành <code>yield0()</code> / <code>sleep0()</code>.</li>
</ul>

<p>Chạy <code>javap -p</code> ngay trên JDK 21 của bạn để nhìn tận mắt các trường nội bộ của <code>VirtualThread</code>, <code>Continuation$Pinned</code> và <code>StackChunk</code> (đã ghi vào <code>chay/jvc-10-2-virtual-thread-ben-trong/01b-javap-vt-internals.txt</code>):</p>
<pre><code class="language-bash">javap -p java.lang.VirtualThread
javap -p 'jdk.internal.vm.Continuation$Pinned'
javap -p jdk.internal.vm.StackChunk</code></pre>
<div class="out">=== javap -p java.lang.VirtualThread (key fields &amp; methods) ===
Compiled from "VirtualThread.java"
final class java.lang.VirtualThread extends java.lang.BaseVirtualThread {
  private static final jdk.internal.vm.ContinuationScope VTHREAD_SCOPE;
  private static final java.util.concurrent.ForkJoinPool DEFAULT_SCHEDULER;
  private static final java.util.concurrent.ScheduledExecutorService UNPARKER;
…
  private final java.util.concurrent.Executor scheduler;
  private final jdk.internal.vm.Continuation cont;
  private final java.lang.Runnable runContinuation;
  private volatile int state;
  private static final int NEW;
  private static final int STARTED;
  private static final int RUNNING;
  private static final int PARKING;
  private static final int PARKED;
  private static final int PINNED;
…
  private volatile java.lang.Thread carrierThread;
…
  private void mount();
  private void unmount();
  private void parkOnCarrierThread(boolean, long);
…
=== javap -p jdk.internal.vm.Continuation$Pinned ===
public final class jdk.internal.vm.Continuation$Pinned extends java.lang.Enum&lt;jdk.internal.vm.Continuation$Pinned&gt; {
  public static final jdk.internal.vm.Continuation$Pinned NATIVE;
  public static final jdk.internal.vm.Continuation$Pinned MONITOR;
  public static final jdk.internal.vm.Continuation$Pinned CRITICAL_SECTION;
…
=== javap -p jdk.internal.vm.StackChunk ===
public final class jdk.internal.vm.StackChunk {
  private jdk.internal.vm.StackChunk parent;
  private int size;
  private int sp;
  private int bottom;
…</div>

<p>Giờ hãy xem luồng điều khiển thật bên trong tệp <code>java.base/java/lang/VirtualThread.java</code> của OpenJDK 21.0.9 (trích từ <code>lib/src.zip</code> của JDK; còn <code>Thread.java</code> nằm sẵn trong <code>ngu-canh/jdk-src/Thread.java</code>). Hãy để ý cách <code>park()</code> gọi <code>yieldContinuation()</code> → <code>Continuation.yield(VTHREAD_SCOPE)</code>, và chỉ rẽ sang <code>parkOnCarrierThread()</code> (phát sự kiện ghim JFR) khi HotSpot từ chối tháo:</p>
<pre><code class="language-java"><span class="tok-comment">// OpenJDK 21.0.9 src.zip — java.base/java/lang/VirtualThread.java (rút gọn)</span>
<span class="tok-comment">// dòng 446-453</span>
private boolean yieldContinuation() {
    notifyJvmtiUnmount(true);
    try {
        return Continuation.yield(VTHREAD_SCOPE);  <span class="tok-comment">// chép khung stack Java sang StackChunk</span>
    } finally {
        notifyJvmtiMount(false);
    }
}

<span class="tok-comment">// dòng 585-609 (park) &amp; dòng 660-694 (parkOnCarrierThread)</span>
void park() {
    if (getAndSetParkPermit(false) || interrupted) return;
    boolean yielded = false;
    setState(PARKING);
    try {
        yielded = yieldContinuation();
    } finally {
        if (!yielded) setState(RUNNING);
    }
    if (!yielded) {                                <span class="tok-comment">// bị ghim! không tháo được</span>
        parkOnCarrierThread(false, 0);             <span class="tok-comment">// ghi VirtualThreadPinnedEvent + U.park(...)</span>
    }
}</code></pre>
<p>Khi <code>Continuation.yield(VTHREAD_SCOPE)</code> trả <code>true</code>, luồng mang thoát khỏi <code>cont.run()</code>, gọi <code>unmount()</code> (xoá <code>carrierThread = null</code>), rồi chạy <code>afterYield()</code> (dòng 460–494) để chuyển trạng thái từ <code>PARKING</code> sang <code>PARKED</code> (hoặc từ <code>YIELDING</code> sang <code>YIELDED</code> và nộp lại continuation). Ghép toàn bộ lại, ta có vòng đời 5 bước gắn/tháo mỗi khi một virtual thread chạm vào hàm chặn hỗ trợ tháo của JDK (như <code>Thread.sleep</code>, <code>LockSupport.park</code>, <code>BlockingQueue.take</code> hay I/O socket NIO):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gắn lên luồng mang (mount)</span><span class="lz-d"><code>ForkJoinWorkerThread</code> lấy <code>runContinuation</code> ra khỏi hàng đợi, gán <code>carrierThread</code> và gọi <code>cont.run()</code>. Lúc này <code>Thread.currentThread()</code> trả về virtual thread.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gặp lời gọi chặn</span><span class="lz-d">Mã gọi <code>Thread.sleep</code>, <code>LockSupport.park</code> hoặc đọc socket. Thay vì ngủ cả luồng hệ điều hành, JDK gọi <code>VirtualThread.park()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chép stack ra heap</span><span class="lz-d"><code>Continuation.yield()</code> sao chép các khung ngăn xếp Java đang chạy từ stack native của carrier sang đối tượng <code>StackChunk</code> trên Java heap.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tháo ra &amp; giải phóng carrier</span><span class="lz-d"><code>unmount()</code> xoá <code>carrierThread</code> về <code>null</code> và <code>afterYield()</code> đổi trạng thái sang <code>PARKED</code>. Luồng mang lập tức quay về <code>ForkJoinPool</code> chạy virtual thread khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đánh thức &amp; nhảy carrier</span><span class="lz-d">Khi hết giờ hẹn (qua <code>UNPARKER</code>), có khoá, hoặc <code>epoll</code>/<code>kqueue</code> (cơ chế nhân Linux/macOS theo dõi hàng nghìn socket cùng lúc và báo cho JVM khi socket có dữ liệu — xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">HĐH 10.3</a>) báo sẵn sàng, <code>unpark()</code> nộp lại <code>runContinuation</code> vào <code>ForkJoinPool</code>. Bất kỳ carrier rảnh nào cũng có thể rã đông <code>StackChunk</code> để chạy tiếp!</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 1):</strong> kiểm chứng các thuộc tính của <code>VirtualThread</code> vừa đọc trong <code>Thread.java</code>, rồi cho 8 virtual thread đi qua ba điểm chặn khác nhau (<code>Thread.sleep</code>, <code>LockSupport.parkNanos</code> và <code>LinkedBlockingQueue.take</code>) để nhìn tận mắt cùng một virtual thread (giữ nguyên <code>tid</code>) nhảy qua nhiều luồng mang <code>ForkJoinPool-1-worker-K</code> khác nhau.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/01-mount-unmount-carrier-hop.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.LockSupport;

class MountUnmountCarrierHop {
    static String carrierOf(Thread t) {
        String s = t.toString();
        int at = s.indexOf('@');
        return at &gt;= 0 ? s.substring(at + 1) : "none";
    }

    public static void main(String[] args) throws Exception {
        Thread vtCheck = Thread.ofVirtual().name("vt-props").unstarted(() -&gt; {});
        System.out.println("=== Virtual thread properties ===");
        System.out.println("isVirtual             = " + vtCheck.isVirtual());
        System.out.println("isDaemon              = " + vtCheck.isDaemon());
        System.out.println("priority              = " + vtCheck.getPriority());
        System.out.println("threadGroup           = " + vtCheck.getThreadGroup().getName());
        vtCheck.setPriority(Thread.MAX_PRIORITY);
        System.out.println("after setPriority(10) = " + vtCheck.getPriority());
        try {
            vtCheck.setDaemon(false);
        } catch (IllegalArgumentException e) {
            System.out.println("setDaemon(false) threw: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("&#92;n=== Mount / unmount &amp; carrier hopping (same virtual thread, different carriers) ===");
        int total = 8;
        List&lt;BlockingQueue&lt;String&gt;&gt; mailboxes = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; total; i++) mailboxes.add(new LinkedBlockingQueue&lt;&gt;());

        Thread producer = Thread.ofVirtual().name("mailbox-producer").start(() -&gt; {
            try {
                Thread.sleep(35);
                for (int i = 0; i &lt; total; i++) mailboxes.get(i).put("msg-" + i);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        int hopped = 0;
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;String&gt;&gt; results = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; total; i++) {
                final int id = i;
                results.add(ex.submit(() -&gt; {
                    Thread self = Thread.currentThread();
                    String c0 = carrierOf(self);
                    Thread.sleep(15 + (id % 4) * 5L);                         <span class="tok-comment">// tháo lần 1 (UNPARKER)</span>
                    String c1 = carrierOf(self);
                    LockSupport.parkNanos(TimeUnit.MILLISECONDS.toNanos(15)); <span class="tok-comment">// tháo lần 2 (park)</span>
                    String c2 = carrierOf(self);
                    String msg = mailboxes.get(id).take();                    <span class="tok-comment">// tháo lần 3 (AQS)</span>
                    String c3 = carrierOf(self);
                    Set&lt;String&gt; distinct = new LinkedHashSet&lt;&gt;(List.of(c0, c1, c2, c3));
                    return String.format("vt#%d (tid=%-2d) got=%-5s carriers=[%s -&gt; %s -&gt; %s -&gt; %s] distinct=%d",
                            id, self.threadId(), msg, c0, c1, c2, c3, distinct.size());
                }));
            }
            for (Future&lt;String&gt; f : results) {
                String line = f.get();
                System.out.println(line);
                if (!line.endsWith("distinct=1")) hopped++;
            }
        }
        producer.join();
        System.out.println("Virtual threads that hopped across &gt;=2 carriers: " + hopped + "/" + total);
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — thứ tự worker trên máy bạn sẽ khác):</p>
<div class="out">=== Virtual thread properties ===
isVirtual             = true
isDaemon              = true
priority              = 5
threadGroup           = VirtualThreads
after setPriority(10) = 5
setDaemon(false) threw: IllegalArgumentException: 'false' not legal for virtual threads

=== Mount / unmount &amp; carrier hopping (same virtual thread, different carriers) ===
vt#0 (tid=32) got=msg-0 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-5 -&gt; ForkJoinPool-1-worker-5 -&gt; ForkJoinPool-1-worker-2] distinct=3
vt#1 (tid=34) got=msg-1 carriers=[ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-5] distinct=2
vt#2 (tid=36) got=msg-2 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-3] distinct=3
vt#3 (tid=38) got=msg-3 carriers=[ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-4] distinct=2
vt#4 (tid=39) got=msg-4 carriers=[ForkJoinPool-1-worker-1 -&gt; ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-1] distinct=2
vt#5 (tid=40) got=msg-5 carriers=[ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-6] distinct=2
vt#6 (tid=41) got=msg-6 carriers=[ForkJoinPool-1-worker-3 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-7] distinct=3
vt#7 (tid=42) got=msg-7 carriers=[ForkJoinPool-1-worker-2 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-4 -&gt; ForkJoinPool-1-worker-8] distinct=3
Virtual threads that hopped across &gt;=2 carriers: 8/8</div>

<p>Hãy đọc kỹ dòng <code>vt#0 (tid=32)</code>: cùng một luồng logic Java bắt đầu trên <code>worker-1</code>, ngủ dậy thì lên <code>worker-5</code>, và sau khi nhận tin từ <code>mailboxes.get(0).take()</code> lại chạy tiếp trên <code>worker-2</code>. Đừng bao giờ giả định mã trong virtual thread sẽ ở mãi trên một luồng OS — và lưu ý rằng <code>ThreadLocal</code> của virtual thread luôn đi theo đối tượng <em>virtual thread</em> đó chứ không bao giờ dính sang luồng mang (JVM tách riêng vùng nhớ của carrier bằng lớp <code>CarrierThread</code>).</p>

<h3>2. Bộ lập lịch ForkJoinPool (chế độ FIFO), UNPARKER, lập lịch không giành quyền và bù carrier</h3>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">bài 9.2</a> bạn đã học <code>ForkJoinPool.commonPool()</code> ăn trộm việc (work stealing) ở chế độ LIFO cho bài toán chia để trị. Virtual thread <strong>không</strong> dùng chung <code>commonPool()</code>. Soi bytecode của <code>VirtualThread.createDefaultScheduler()</code> và <code>createDelayedTaskScheduler()</code> bằng <code>javap -c -p</code> trên JDK 21.0.9 (cùng Javadoc trong <code>ngu-canh/jdk-src/Thread.java</code> dòng 189–215) cho thấy bộ lập lịch riêng với các giá trị mặc định được chọn có chủ đích:</p>

<table>
<thead><tr><th>Tham số</th><th><code>ForkJoinPool.commonPool()</code></th><th><code>VirtualThread.DEFAULT_SCHEDULER</code></th></tr></thead>
<tbody>
<tr><td>Chế độ hàng đợi (<code>asyncMode</code>)</td><td><code>false</code> (LIFO — lấy việc mới tách trước để ấm cache)</td><td><code>true</code> (<strong>FIFO</strong> — vào trước chạy trước, công bằng cho các virtual thread mới thức dậy)</td></tr>
<tr><td><code>parallelism</code> mặc định</td><td><code>availableProcessors() - 1</code> (9 trên máy 10 lõi)</td><td><code>availableProcessors()</code> (10 trên máy 10 lõi), chỉnh qua <code>-Djdk.virtualThreadScheduler.parallelism</code></td></tr>
<tr><td><code>maxPoolSize</code> mặc định</td><td><code>parallelism</code> + tối đa 256 luồng bù qua <code>ManagedBlocker</code> (<code>DEFAULT_COMMON_MAX_SPARES = 256</code> trong <code>ForkJoinPool.java:869</code>, chỉnh qua <code>java.util.concurrent.ForkJoinPool.common.maximumSpares</code>; còn 32.767 chỉ là trần <code>MAX_CAP</code> của một <code>ForkJoinPool</code> tự tạo)</td><td><code>Math.max(parallelism, 256)</code> <strong>tổng số</strong> carrier (không phải <code>parallelism + 256</code>), chỉnh qua <code>-Djdk.virtualThreadScheduler.maxPoolSize</code></td></tr>
<tr><td><code>minRunnable</code> mặc định</td><td>1</td><td><code>Math.max(parallelism / 2, 1)</code>, chỉnh qua <code>-Djdk.virtualThreadScheduler.minRunnable</code></td></tr>
<tr><td>Thời gian giữ carrier rảnh</td><td>60 giây</td><td>30 giây (<code>corePoolSize = 0</code>)</td></tr>
<tr><td>Hẹn giờ đánh thức</td><td>Không có riêng</td><td>Luồng riêng <code>VirtualThread-unparker</code> (<code>ScheduledThreadPoolExecutor</code>, mặc định 1 luồng; thuộc tính nội bộ JDK 21 <code>-Djdk.unparker.maxPoolSize</code> đã kiểm qua <code>javap -c -p</code> trong <code>createDelayedTaskScheduler()</code>)</td></tr>
</tbody>
</table>

<p>Từ kiến trúc đó suy ra hai tính chất quan trọng khi vận hành:</p>
<ol>
  <li><strong>Lập lịch hợp tác / không giành quyền (cooperative / non-preemptive scheduling):</strong> Bộ lập lịch virtual thread của HotSpot <em>không</em> cắt lát thời gian (time-slicing) như nhân hệ điều hành. Nếu hai virtual thread rơi vào vòng lặp CPU đặc trên bộ lập lịch có 2 carrier, cả hai carrier sẽ bị chiếm 100% cho tới khi vòng lặp chạy xong hoặc chạm điểm chặn để tháo ra. Thậm chí <code>Thread.yield()</code> cũng chỉ là một <em>gợi ý</em>: như Demo 2 đo được ngay bên dưới, 6 việc mới nộp từ ngoài vẫn phải chờ <code>202 ms</code> dù hai luồng CPU gọi <code>Thread.yield()</code> tới 394 lần! Một cách hiểu theo mã nguồn JDK 21 cho kết quả này nằm ở sự kết hợp giữa <code>VirtualThread.afterYield()</code> (<code>VirtualThread.java</code> dòng 484–493 — đẩy lại vào hàng cục bộ bằng <code>submitRunContinuation()</code> khi hàng cục bộ còn việc, hoặc gọi <code>externalSubmitRunContinuation()</code> khi <code>ct.getQueuedTaskCount() == 0</code>) và <code>ForkJoinPool.topLevelExec()</code> (<code>ngu-canh/jdk-src/ForkJoinPool.java</code> dòng 1309–1316 — luôn kiểm tra <strong>hàng đợi cục bộ trước</strong> qua <code>nextLocalTask(fifo)</code>, rồi chỉ khi hàng cục bộ rỗng mới rút tiếp từ hàng nguồn hiện tại qua <code>src.tryPoll()</code> trước khi đi quét các hàng đợi nộp ngoài khác). Dù thực tế rơi vào khe nào ở từng lần chạy, kết quả thực nghiệm rất rõ: <code>Thread.yield()</code> không bảo đảm nhường carrier cho việc ngoài; chỉ một lần <code>park</code> thật (như <code>sleep</code> hay I/O) mới trả carrier đáng tin cậy.</li>
  <li><strong>Bù luồng mang (carrier compensation — <code>Blocker.begin()</code> / <code>Blocker.end()</code>):</strong> Một số thao tác hệ điều hành không gắn được lên bộ dò không chặn <code>epoll</code>/<code>kqueue</code> (ví dụ I/O tệp đĩa chặn hoặc <code>Object.wait()</code> trong <code>Object.java</code> dòng 363–378). Ở những chỗ đó, JDK bọc lời gọi trong <code>Blocker.begin()</code> để báo <code>ForkJoinPool</code> tạm đẻ thêm luồng mang vượt qua <code>parallelism</code> (tối đa tới <code>maxPoolSize</code>, mặc định <code>Math.max(parallelism, 256)</code> tổng số carrier) nhằm tránh làm đứng các virtual thread khác.</li>
</ol>

<p><strong>Chạy thử từng bước (Demo 2):</strong> ép bộ lập lịch xuống <code>-Djdk.virtualThreadScheduler.parallelism=2</code> rồi quan sát tận mắt (a) danh sách luồng nền tảng của bộ lập lịch gồm cả <code>VirtualThread-unparker</code>, (b) tình trạng chiếm carrier không giành quyền so với <code>Thread.yield()</code> và <code>Thread.sleep(1)</code>, và (c) cơ chế bù carrier vượt quá 2 worker khi 4 virtual thread cùng gọi <code>Object.wait()</code>.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/02-scheduler-fifo-and-nonpreemptive.java</span>
<span class="tok-comment">// Chạy: java -Djdk.virtualThreadScheduler.parallelism=2 02-scheduler-fifo-and-nonpreemptive.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

class SchedulerFifoAndNonPreemptive {
    static List&lt;String&gt; schedulerPlatformThreads() {
        return Thread.getAllStackTraces().keySet().stream()
                .map(Thread::getName)
                .filter(n -&gt; n.startsWith("ForkJoinPool-1-worker-") || n.startsWith("VirtualThread-unparker"))
                .sorted()
                .collect(Collectors.toList());
    }

    static long busySpinMs(long ms, String mode, AtomicLong yields) {
        long end = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(ms);
        long acc = 0, iter = 0;
        while (System.nanoTime() &lt; end) {
            acc += (iter * 31) ^ (acc &gt;&gt;&gt; 3);
            iter++;
            if ("yield".equals(mode) &amp;&amp; (iter &amp; 0x3FFF) == 0) {
                yields.incrementAndGet();
                Thread.yield();
            } else if ("park1ms".equals(mode) &amp;&amp; (iter &amp; 0x3FFF) == 0) {
                yields.incrementAndGet();
                try { Thread.sleep(1); } catch (InterruptedException e) { Thread.currentThread().interrupt(); break; }
            }
        }
        return acc;
    }

    static void runPreemptionExperiment(String label, String mode) throws Exception {
        CountDownLatch hogsRunning = new CountDownLatch(2);
        AtomicLong sink = new AtomicLong(), yields = new AtomicLong();
        List&lt;Long&gt; waiterDelaysMs = Collections.synchronizedList(new ArrayList&lt;&gt;());

        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i &lt; 2; i++) {
                ex.submit(() -&gt; { hogsRunning.countDown(); sink.addAndGet(busySpinMs(220, mode, yields)); });
            }
            hogsRunning.await();
            Thread.sleep(15); <span class="tok-comment">// bảo đảm cả 2 carrier đều đang bị chiếm</span>

            for (int i = 0; i &lt; 6; i++) {
                final long submittedAt = System.nanoTime();
                ex.submit(() -&gt; waiterDelaysMs.add((System.nanoTime() - submittedAt) / 1_000_000));
            }
        }
        Collections.sort(waiterDelaysMs);
        System.out.printf("%-34s yields=%-5d start delays (ms) = %s (sink=%d)%n",
                label, yields.get(), waiterDelaysMs, sink.get() &amp; 0xFF);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("configured parallelism = " + System.getProperty("jdk.virtualThreadScheduler.parallelism", "default(" + Runtime.getRuntime().availableProcessors() + ")"));
        System.out.println("commonPool parallelism = " + ForkJoinPool.commonPool().getParallelism()
                + " (availableProcessors=" + Runtime.getRuntime().availableProcessors() + ")");

        Thread.ofVirtual().start(() -&gt; { try { Thread.sleep(10); } catch (InterruptedException ignored) {} }).join();
        System.out.println("scheduler threads after sleep  = " + schedulerPlatformThreads());

        System.out.println("&#92;n=== Non-preemptive carrier hogging vs yield vs park ===");
        runPreemptionExperiment("No yield (monopolizes carriers)", "none");
        runPreemptionExperiment("With periodic Thread.yield()", "yield");
        runPreemptionExperiment("With periodic Thread.sleep(1)", "park1ms");

        System.out.println("&#92;n=== Carrier compensation via Blocker (4 virtual threads in Object.wait) ===");
        CountDownLatch enteredWait = new CountDownLatch(4);
        List&lt;Object&gt; monitors = List.of(new Object(), new Object(), new Object(), new Object());
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i &lt; 4; i++) {
                final Object m = monitors.get(i);
                ex.submit(() -&gt; {
                    synchronized (m) {
                        enteredWait.countDown();
                        try { m.wait(250); } catch (InterruptedException ignored) {}
                    }
                });
            }
            enteredWait.await();
            Thread.sleep(60);
            List&lt;String&gt; duringWait = schedulerPlatformThreads();
            System.out.println("scheduler threads during 4x Object.wait = " + duringWait
                    + " (count=" + duringWait.size() + ")");
        }
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — số ms thay đổi theo từng lần chạy):</p>
<div class="out">configured parallelism = 2
commonPool parallelism = 9 (availableProcessors=10)
scheduler threads after sleep  = [ForkJoinPool-1-worker-1, VirtualThread-unparker]

=== Non-preemptive carrier hogging vs yield vs park ===
No yield (monopolizes carriers)    yields=0     start delays (ms) = [198, 198, 198, 198, 198, 198] (sink=16)
With periodic Thread.yield()       yields=394   start delays (ms) = [202, 202, 202, 202, 202, 202] (sink=202)
With periodic Thread.sleep(1)      yields=164   start delays (ms) = [0, 0, 0, 0, 0, 0] (sink=22)

=== Carrier compensation via Blocker (4 virtual threads in Object.wait) ===
scheduler threads during 4x Object.wait = [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2, ForkJoinPool-1-worker-3, ForkJoinPool-1-worker-4, ForkJoinPool-1-worker-5, VirtualThread-unparker] (count=6)</div>

<p>Đọc kỹ ba bằng chứng thực nghiệm này: (1) <code>commonPool</code> mặc định 9 worker còn bộ lập lịch virtual thread mặc định đủ 10 lõi (ở đây ép về 2) kèm 1 luồng <code>VirtualThread-unparker</code>; (2) khi không park, cả 6 việc nhẹ phải xếp hàng ~200 ms ngay cả lúc vòng CPU gọi <code>Thread.yield()</code> 394 lần (chứng minh vòng lặp CPU không hợp virtual thread và <code>Thread.yield()</code> không thay được cơ chế cắt lát thời gian), còn khi thực sự <code>park</code> bằng <code>sleep(1)</code> thì độ trễ khởi động rơi về <code>0 ms</code>; (3) trong lúc 4 virtual thread gọi <code>Object.wait()</code>, cơ chế <code>Blocker</code> tự đẻ bù thêm tới <code>worker-5</code> dù <code>parallelism=2</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm chết đói luồng mang trong container Docker nhỏ (1–2 vCPU).</strong> Trên một VPS container có 2 vCPU, <code>VirtualThread.DEFAULT_SCHEDULER</code> chỉ có đúng <strong>2 luồng mang</strong>. Nếu hai request cùng chạy bước nén JSON hay xuất PDF đồng bộ tốn 300 ms trên virtual thread, toàn bộ request khác nằm chờ suốt 300 ms mà không hề được chia lát CPU. Hãy đẩy các bước nặng CPU sang một <code>ThreadPoolExecutor</code> luồng nền tảng có giới hạn kích thước để giữ luồng mang luôn thông thoáng cho I/O. Đồng thời theo dõi sự kiện JFR <code>jdk.VirtualThreadSubmitFailed</code>: nếu <code>maxPoolSize</code> bị chạm trần khi bù carrier và hệ điều hành từ chối tạo thêm luồng, bước đánh thức virtual thread sẽ ném <code>RejectedExecutionException</code>.</p></div>

<h3>3. Ghim luồng mang (Pinning) chuyên sâu: MONITOR, NATIVE, &lt;clinit&gt; và thay đổi của JEP 491</h3>
<p>Mỗi khi virtual thread bị chặn và gọi <code>Continuation.yield()</code>, HotSpot rà các khung ngăn xếp đang mở để kiểm xem có thể chép an toàn sang heap hay không. Kết quả <code>javap -p 'jdk.internal.vm.Continuation$Pinned'</code> ở Mục 1 đã phơi bày đúng ba lý do khiến HotSpot từ chối tháo — buộc virtual thread gọi <code>parkOnCarrierThread()</code> và bị <strong>ghim (pinned)</strong> cứng vào luồng mang:</p>

<table>
<thead><tr><th>Hằng số <code>Continuation.Pinned</code></th><th>Xảy ra khi nào</th><th>JDK 21–23</th><th>JDK 24+ / 25 LTS (JEP 491)</th></tr></thead>
<tbody>
<tr><td><code>MONITOR</code></td><td>Virtual thread bị chặn trong lúc đang giữ monitor của khối/hàm <code>synchronized</code></td><td><strong>Ghim luồng mang</strong> (chủ sở hữu monitor gắn với <code>JavaThread*</code> — con trỏ C++ nội bộ của HotSpot đại diện cho luồng mang OS — và <code>Lock Record</code>, bản ghi giữ thông tin khoá đặt ngay trên ngăn xếp native của carrier; xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">bài 8.3</a>)</td><td><strong>Đã sửa nhờ JEP 491</strong> (monitor được gắn trực tiếp cho đối tượng virtual thread; virtual thread tháo ra gọn gàng)</td></tr>
<tr><td><code>NATIVE</code></td><td>Trên ngăn xếp lời gọi có khung mã native C/C++: <strong>JNI</strong> (Java Native Interface — cơ chế gọi qua lại giữa Java và mã C/C++), <strong>FFM upcall</strong> (Foreign Function &amp; Memory API — mã C gọi ngược lên một hàm Java), hoặc <strong>khối khởi tạo tĩnh <code>&lt;clinit&gt;</code></strong> do VM gọi qua khung C++ native</td><td><strong>Ghim luồng mang</strong> (HotSpot không đọc hay dời được khung stack C/C++ và các con trỏ thô trỏ vào stack native)</td><td><strong>VẪN GHIM!</strong> Khung native vẫn không thể chép sang <code>StackChunk</code> trên heap</td></tr>
<tr><td><code>CRITICAL_SECTION</code></td><td>Đang ở trong đoạn găng nội bộ của JVM (<code>Continuation.pin()</code>)</td><td><strong>Ghim luồng mang</strong> (thời gian rất ngắn bên trong VM)</td><td><strong>Vẫn ghim</strong> (đoạn nội bộ ngắn)</td></tr>
</tbody>
</table>

<p>Rất nhiều bài blog chỉ cảnh báo <code>synchronized</code> mà bỏ sót hoàn toàn <strong>ghim <code>NATIVE</code> — đặc biệt là ghim do <code>&lt;clinit&gt;</code> (khởi tạo lớp tĩnh)</strong>. Khi một lớp được nạp và khởi tạo lần đầu (chạy khối <code>static { ... }</code>), JVM gọi phương thức <code>&lt;clinit&gt;</code> đi qua một khung C++ native nội bộ. Nếu khối <code>static</code> của bạn tải cấu hình qua mạng, mở kết nối CSDL hay gọi <code>Thread.sleep</code>, nó sẽ ghim chặt luồng mang với lý do <strong><code>reason:NATIVE</code></strong> dù mã nguồn không có lấy một từ khoá <code>synchronized</code> nào — và <strong>nâng lên JDK 24 hay JDK 25 cũng không xoá bỏ được loại ghim native này</strong>! Tương tự, nếu một thư viện C gọi ngược vào hàm callback Java qua JNI hoặc FFM upcall rồi hàm Java đó làm I/O chặn, carrier cũng bị ghim với <code>reason:NATIVE</code>.</p>

<p><strong>Chạy thử từng bước (Demo 3):</strong> kích hoạt <code>reason:NATIVE</code> bên trong <code>SlowStaticConfig.&lt;clinit&gt;</code> cùng một đối chiếu ngắn có đặt tên luồng giữa <code>reason:MONITOR</code> (<code>synchronized</code>) và <code>ReentrantLock</code>, đồng thời ghi bản ghi JFR (<code>jdk.VirtualThreadPinned</code>) ngay trên JDK 21.0.9.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/03-pinning-clinit-and-jfr.java</span>
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

class PinningClinitAndJfr {
    <span class="tok-comment">// Trường hợp A: &lt;clinit&gt; chạy qua khung native của VM — ghim với reason:NATIVE (không hề có synchronized!)</span>
    static class SlowStaticConfig {
        static final String VALUE;
        static {
            try {
                Thread.sleep(90); <span class="tok-comment">// chặn trong khi VM giữ khung native &lt;clinit&gt; trên stack carrier</span>
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            VALUE = "loaded-config";
        }
    }

    <span class="tok-comment">// Trường hợp B: ghim MONITOR trên JDK 21-23 (hết từ JDK 24 JEP 491)</span>
    static void blockedInsideSynchronized() {
        Object monitor = new Object();
        synchronized (monitor) {
            try { Thread.sleep(60); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }

    <span class="tok-comment">// Trường hợp C: ReentrantLock dùng AQS park() — tháo khỏi carrier bình thường</span>
    static void blockedInsideReentrantLock() {
        ReentrantLock lock = new ReentrantLock();
        lock.lock();
        try {
            Thread.sleep(60);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            lock.unlock();
        }
    }

    static long measureTasks(int count, String namePrefix, Runnable task) throws Exception {
        long t0 = System.nanoTime();
        ThreadFactory factory = Thread.ofVirtual().name(namePrefix, 0).factory();
        try (ExecutorService ex = Executors.newThreadPerTaskExecutor(factory)) {
            for (int i = 0; i &lt; count; i++) {
                ex.submit(task);
            }
        }
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("parallelism = " + System.getProperty("jdk.virtualThreadScheduler.parallelism",
                String.valueOf(Runtime.getRuntime().availableProcessors())));

        long t0 = System.nanoTime();
        Thread clinitVt = Thread.ofVirtual().name("vt-clinit").start(() -&gt; {
            String v = SlowStaticConfig.VALUE;
            System.out.println("SlowStaticConfig loaded by " + Thread.currentThread().getName() + ": " + v);
        });
        clinitVt.join();
        System.out.println("Case A (&lt;clinit&gt; sleep 90ms) elapsed = " + ((System.nanoTime() - t0) / 1_000_000) + " ms");

        long syncMs = measureTasks(6, "vt-sync-", PinningClinitAndJfr::blockedInsideSynchronized);
        long lockMs = measureTasks(6, "vt-lock-", PinningClinitAndJfr::blockedInsideReentrantLock);
        System.out.println("Case B (6x sleep 60ms inside synchronized, 2 carriers)  = " + syncMs + " ms");
        System.out.println("Case C (6x sleep 60ms inside ReentrantLock, 2 carriers) = " + lockMs + " ms");
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 &#92;
     -Djdk.tracePinnedThreads=short &#92;
     -XX:StartFlightRecording=filename=pinning.jfr,settings=profile &#92;
     chay/jvc-10-2-virtual-thread-ben-trong/03-pinning-clinit-and-jfr.java

jfr print --events jdk.VirtualThreadPinned pinning.jfr</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi):</p>
<div class="out">parallelism = 2
VirtualThread[#32,vt-clinit]/runnable@ForkJoinPool-1-worker-1 reason:NATIVE
    PinningClinitAndJfr$SlowStaticConfig.&lt;clinit&gt;(03-pinning-clinit-and-jfr.java:10)
SlowStaticConfig loaded by vt-clinit: loaded-config
Case A (&lt;clinit&gt; sleep 90ms) elapsed = 97 ms
VirtualThread[#36,vt-sync-0]/runnable@ForkJoinPool-1-worker-1 reason:MONITOR
    PinningClinitAndJfr.blockedInsideSynchronized(03-pinning-clinit-and-jfr.java:22) &lt;== monitors:1
Case B (6x sleep 60ms inside synchronized, 2 carriers)  = 211 ms
Case C (6x sleep 60ms inside ReentrantLock, 2 carriers) = 70 ms</div>

<p>Và các sự kiện JFR thật đọc ra từ <code>jfr print --events jdk.VirtualThreadPinned</code>:</p>
<div class="out">jdk.VirtualThreadPinned {
  startTime = 08:48:15.085 (2026-12-02)
  duration = 88.2 ms
  eventThread = "vt-clinit" (javaThreadId = 32, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    PinningClinitAndJfr$SlowStaticConfig.&lt;clinit&gt;() line: 10
    ...
  ]
}

jdk.VirtualThreadPinned {
  startTime = 08:48:15.178 (2026-12-02)
  duration = 65.1 ms
  eventThread = "vt-sync-1" (javaThreadId = 37, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    PinningClinitAndJfr.blockedInsideSynchronized() line: 22
    ...
  ]
}</div>

<p>Điểm mấu chốt chẩn đoán từ <code>&lt;clinit&gt;</code> và JFR: <code>SlowStaticConfig.&lt;clinit&gt;</code> đã ghim <code>vt-clinit</code> suốt <code>88.2 ms</code> với lý do <code>reason:NATIVE</code> qua hàm nội bộ <code>VirtualThread.parkOnCarrierThread</code> — vì vậy dù dùng bản JDK nào, hãy giữ mọi khối <code>static { ... }</code> thuần tuý và tuyệt đối không làm I/O mạng hay đĩa lúc khởi tạo lớp. Riêng về ghim <code>synchronized</code> (Case B — bài <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a> đã đo đầy đủ 100 luồng và phân tích sự cố Netflix tháng 7/2024), hãy chú ý cách <code>-Djdk.tracePinnedThreads=short</code> gom trùng còn 1 dòng, trong khi JFR ghi đủ cả 6 sự kiện <code>vt-sync-0..5</code> (6 tác vụ = 3 đợt × ~60 ms ≈ <code>211 ms</code> trên 2 carrier; mỗi sự kiện JFR đo được 60,9–70,4 ms), còn <code>Case C</code> (<code>ReentrantLock</code>) xong trong <code>70 ms</code> với 0 sự kiện ghim.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "nâng lên JDK 24/25 là hết hẳn pinning" hoặc để <code>-Djdk.tracePinnedThreads=full</code> trên production.</strong> JEP 491 (JDK 24, có sẵn ở JDK 25 LTS) chỉ gỡ ghim <code>MONITOR</code> cho <code>synchronized</code> bằng cách tách quyền sở hữu monitor khỏi luồng mang, <em>không</em> gỡ ghim <code>NATIVE</code> (JNI callback, FFM upcall, <code>&lt;clinit&gt;</code>). Hơn nữa, đừng bật <code>-Djdk.tracePinnedThreads</code> trên production vì in stack trace ra <code>System.out</code> tự nó phải lấy khoá trên luồng xuất chuẩn và kéo tụt thông lượng (JEP 491 ở JDK 24 thậm chí đã gỡ bỏ thuộc tính hệ thống <code>jdk.tracePinnedThreads</code>). Ở staging và production, luôn dùng sự kiện JFR <code>jdk.VirtualThreadPinned</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>).</p></div>

<h3>4. Giới hạn đồng thời đúng cách: vách ngăn Semaphore, KHÔNG BAO GIỜ gom virtual thread vào pool</h3>
<p>Khi lập trình viên quen dùng <code>ThreadPoolExecutor</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">bài 9.1</a>) chuyển sang virtual thread, sai lầm phổ biến nhất là viết <code>Executors.newFixedThreadPool(10, Thread.ofVirtual().factory())</code> để "hạn chế số lời gọi sang dịch vụ ngoài". Vì sao gom virtual thread vào pool là mẫu thiết kế sai (anti-pattern)?</p>
<ul>
  <li><strong>Thread pool ra đời vì luồng hệ điều hành đắt đỏ (~1 MB stack + lời gọi nhân).</strong> Virtual thread là đối tượng heap rẻ tiền sinh ra để tạo mới cho từng việc rồi vứt đi — y như <code>String</code> hay <code>ArrayList</code>.</li>
  <li><strong>Gom pool lôi ngược lại lỗi ô nhiễm <code>ThreadLocal</code></strong> giữa các request không liên quan (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>) và che mờ thứ bạn thực sự muốn giới hạn.</li>
  <li><strong>Một pool cố định dùng chung trói chặt các dịch vụ phía sau vào nhau:</strong> chỉ cần API Thanh toán chậm chiếm hết cả 4 luồng trong pool là API Danh mục vốn chạy rất nhanh cũng đứng hình theo!</li>
</ul>

<p>Tư duy đúng là <strong>bulkhead (vách ngăn khoang tàu)</strong>: tạo mỗi việc một virtual thread qua <code>Executors.newVirtualThreadPerTaskExecutor()</code> (trong <code>ngu-canh/jdk-src/Executors.java</code> dòng 268–271, nó tạo <code>ThreadPerTaskExecutor</code> không giới hạn), rồi bảo vệ từng tài nguyên hữu hạn bằng một <code>Semaphore</code> riêng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">bài 9.4</a>) kèm <strong><code>tryAcquire(timeout)</code></strong> để tạo <strong>backpressure (áp suất ngược)</strong> — từ chối nhanh khi quá tải thay vì chất đống vô hạn virtual thread chờ trong heap.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi request tới → 1 virtual thread mới</div><div class="lz-nsub">Không có hàng đợi thread pool dùng chung; virtual thread chạy ngay với ngữ cảnh sạch cho riêng request đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vách ngăn Payment: <code>Semaphore(4)</code> + <code>tryAcquire(200 ms)</code></div><div class="lz-nsub">Chặn trần tối đa 4 lời gọi Payment cùng lúc; ai chờ quá 200 ms bị từ chối nhanh (HTTP 503/429) thay vì dồn ứ trong heap.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vách ngăn Catalog: <code>Semaphore(8)</code></div><div class="lz-nsub">Tách biệt hoàn toàn khỏi Payment; lời gọi Catalog nhanh 15 ms giữ nguyên 20–45 ms ngay cả khi Payment đang nghẽn.</div></div></div>
</div>

<p><strong>Góc kẻ xấu — Tấn công cạn kiệt heap do nhân bản virtual thread không giới hạn (Unbounded Fan-Out DoS):</strong> Với Tomcat 200 luồng nền tảng cũ, một request <code>POST /batch</code> cố tình gửi 50.000 mã sản phẩm sẽ sớm đụng trần 200 luồng. Khi bật virtual thread, nếu endpoint duyệt mảng đầu vào chưa kiểm soát và đẻ một virtual thread cho từng phần tử mà không giới hạn cỡ lô hay không đặt <code>Semaphore.tryAcquire(timeout)</code>, kẻ xấu chỉ cần vài request lớn là dựng được hàng chục nghìn virtual thread đang park — mỗi luồng giữ <code>StackChunk</code>, DTO và bộ đệm HTTP trên heap — đẩy JVM thẳng tới <code>OutOfMemoryError: Java heap space</code> đồng thời đánh sập luôn CSDL/API phía sau. Phòng thủ luôn cần <strong>ba lớp rào</strong>: (1) chặn kích thước lô đầu vào ngay ở tầng API, (2) bọc từng phụ thuộc bằng <code>Semaphore</code> + timeout từ chối nhanh, và (3) đặt timeout đọc mạng/CSDL.</p>

<p><strong>Chạy thử từng bước (Demo 4):</strong> đối chiếu trực tiếp cách làm sai (<code>newFixedThreadPool(4, Thread.ofVirtual().factory())</code>) với vách ngăn <code>Semaphore</code> tách riêng kèm <code>tryAcquire(200 ms)</code> khi 12 lời gọi Payment chậm (150 ms) và 12 lời gọi Catalog nhanh (15 ms) ập tới cùng lúc.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/04-semaphore-bulkhead-failfast.java</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class SemaphoreBulkheadFailFast {
    static class DownstreamService {
        final String name;
        final int latencyMs;
        final AtomicInteger inflight = new AtomicInteger(), peak = new AtomicInteger();

        DownstreamService(String name, int latencyMs) { this.name = name; this.latencyMs = latencyMs; }

        String call() throws InterruptedException {
            int cur = inflight.incrementAndGet();
            peak.accumulateAndGet(cur, Math::max);
            try { Thread.sleep(latencyMs); return name + ":OK"; }
            finally { inflight.decrementAndGet(); }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. Anti-pattern: Executors.newFixedThreadPool(4, Thread.ofVirtual().factory()) ===");
        var payBad = new DownstreamService("payment", 150);
        var catBad = new DownstreamService("catalog", 15);
        long t0 = System.nanoTime();
        List&lt;Long&gt; catalogLatBad = Collections.synchronizedList(new ArrayList&lt;&gt;());

        try (ExecutorService badPool = Executors.newFixedThreadPool(4, Thread.ofVirtual().name("pooled-vt-", 0).factory())) {
            List&lt;Future&lt;?&gt;&gt; fs = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 12; i++) fs.add(badPool.submit(() -&gt; { payBad.call(); return null; }));
            for (int i = 0; i &lt; 12; i++) {
                long reqStart = System.nanoTime();
                fs.add(badPool.submit(() -&gt; {
                    catBad.call();
                    catalogLatBad.add((System.nanoTime() - reqStart) / 1_000_000);
                    return null;
                }));
            }
            for (Future&lt;?&gt; f : fs) f.get();
        }
        long badTotalMs = (System.nanoTime() - t0) / 1_000_000;
        Collections.sort(catalogLatBad);
        System.out.printf("total=%d ms | payment peak=%d | catalog peak=%d | fast catalog latencies(ms): min=%d max=%d%n",
                badTotalMs, payBad.peak.get(), catBad.peak.get(), catalogLatBad.get(0), catalogLatBad.get(catalogLatBad.size() - 1));

        System.out.println("&#92;n=== 2. Bulkhead: newVirtualThreadPerTaskExecutor() + per-service Semaphore + fail-fast ===");
        var payGood = new DownstreamService("payment", 150);
        var catGood = new DownstreamService("catalog", 15);
        Semaphore payGate = new Semaphore(4, true);
        Semaphore catGate = new Semaphore(8, true);
        AtomicInteger payOk = new AtomicInteger(), payRejected = new AtomicInteger();
        List&lt;Long&gt; catalogLatGood = Collections.synchronizedList(new ArrayList&lt;&gt;());
        t0 = System.nanoTime();

        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;?&gt;&gt; fs = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 12; i++) {
                fs.add(ex.submit(() -&gt; {
                    if (!payGate.tryAcquire(200, TimeUnit.MILLISECONDS)) {
                        payRejected.incrementAndGet();
                        return "503_BUSY";
                    }
                    try { payGood.call(); payOk.incrementAndGet(); return "200_OK"; }
                    finally { payGate.release(); }
                }));
            }
            for (int i = 0; i &lt; 12; i++) {
                long reqStart = System.nanoTime();
                fs.add(ex.submit(() -&gt; {
                    catGate.acquire();
                    try {
                        catGood.call();
                        catalogLatGood.add((System.nanoTime() - reqStart) / 1_000_000);
                        return "200_OK";
                    } finally { catGate.release(); }
                }));
            }
            for (Future&lt;?&gt; f : fs) f.get();
        }
        long goodTotalMs = (System.nanoTime() - t0) / 1_000_000;
        Collections.sort(catalogLatGood);
        System.out.printf("total=%d ms | payment ok=%d rejectedFast=%d peak=%d | catalog peak=%d | fast catalog latencies(ms): min=%d max=%d%n",
                goodTotalMs, payOk.get(), payRejected.get(), payGood.peak.get(),
                catGood.peak.get(), catalogLatGood.get(0), catalogLatGood.get(catalogLatGood.size() - 1));
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — thời gian dao động theo máy):</p>
<div class="out">=== 1. Anti-pattern: Executors.newFixedThreadPool(4, Thread.ofVirtual().factory()) ===
total=531 ms | payment peak=4 | catalog peak=4 | fast catalog latencies(ms): min=484 max=525

=== 2. Bulkhead: newVirtualThreadPerTaskExecutor() + per-service Semaphore + fail-fast ===
total=317 ms | payment ok=8 rejectedFast=4 peak=4 | catalog peak=8 | fast catalog latencies(ms): min=22 max=45</div>

<p>So cột độ trễ của Catalog nhanh: khi nhét virtual thread vào pool cố định 4 luồng, lời gọi Catalog vốn chỉ mất 15 ms bị kẹt tới <strong>484–525 ms</strong> sau lưng Payment! Sang mô hình vách ngăn <code>Semaphore</code>, Catalog chạy gọn trong <strong>22–45 ms</strong> còn Payment vẫn giữ chặt trần <code>peak=4</code> và từ chối nhanh 4 yêu cầu quá tải (<code>rejectedFast=4</code>).</p>

<h4>Nếu… thì sao? Ba lỗi Semaphore &amp; JDBC pool dễ đánh sập dịch vụ virtual thread</h4>
<ul>
  <li><strong>Nếu gọi <code>semaphore.acquire()</code> (không timeout) bên trong khối <code>synchronized</code> (JDK 21–23) thì sao?</strong> Thảm hoạ kép: virtual thread đang chờ bị ghim cứng vào carrier (<code>MONITOR</code>) trong lúc đứng chờ permit — nếu đủ nhiều luồng ghim sạch toàn bộ carrier, chính virtual thread đang giữ permit cũng không có carrier để chạy tới dòng <code>release()</code> (deadlock vì chết đói carrier). Và vì không có timeout, các request dư sẽ chất đống vô hạn trên heap.</li>
  <li><strong>Nếu <code>tryAcquire()</code> thành công nhưng không đặt <code>release()</code> trong <code>try/finally</code> — hoặc gọi <code>release()</code> cả khi <code>tryAcquire()</code> trả về <code>false</code> thì sao?</strong> Thiếu <code>try/finally</code> làm rò rỉ permit mỗi lần có ngoại lệ cho tới khi số permit về 0 và khoá chết endpoint vĩnh viễn. Ngược lại, gọi <code>release()</code> bất chấp <code>tryAcquire()</code> trả <code>false</code> sẽ <em>phồng</em> số permit vượt quá trần ban đầu vì <code>Semaphore</code> không có ngưỡng trên!</li>
  <li><strong>Cấu hình và đặt tên JDBC pool (như HikariCP) thế nào khi bật virtual thread?</strong> Giữ <code>maximumPoolSize</code> theo sức chịu của PostgreSQL/MySQL (thường nhỏ — tuyệt đối không tăng theo số virtual thread), hạ <code>connectionTimeout</code> xuống ngắn (vd 2.000–3.000 ms thay vì mặc định 30.000 ms của HikariCP) để từ chối nhanh thay vì dồn ứ heap, đặt <code>poolName</code> rõ ràng (vd <code>hikari-orders-db</code>) để JFR và log chỉ ngay pool nào bị bão hoà, và <strong>tuyệt đối không giữ kết nối CSDL trong lúc gọi HTTP chậm ra ngoài</strong> (tách lời gọi HTTP ra khỏi <code>@Transactional</code> và bọc bằng <code>Semaphore</code> riêng).</li>
</ul>

<div class="note-ct"><p><strong>Ở công ty — Tình huống thực tế (mô phỏng có số đo): cạn pool HikariCP ngay khi bật virtual thread:</strong> Một đội dự án bật virtual thread để chịu tải đột biến trên API đặt hàng. Trước đó, trần 200 luồng của Tomcat vô tình kìm bớt độ đồng thời; khi chuyển sang virtual thread, 80+ request cùng lúc ập vào một hàm <code>@Transactional</code> chạy truy vấn SQL 10 ms rồi gọi webhook thanh toán 150 ms trong khi vẫn giữ chặt 1 trong 10 kết nối của HikariCP (<code>hikari-orders-db</code>). Chỉ sau một phần tư giây, hàng loạt request văng <code>SQLTransientConnectionException: hikari-orders-db - Connection is not available, request timed out</code> (xem thêm bài đo tải Tomcat + PostgreSQL ở <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2</a>). Đẩy lời gọi HTTP 150 ms ra ngoài giao dịch CSDL và chặn trần HTTP bằng <code>Semaphore(20)</code> khôi phục 100% thành công — kiểm chứng bằng <code>chay/jvc-10-2-virtual-thread-ben-trong/04b-hikari-pool-exhaustion.java</code> (máy soạn, OpenJDK 21.0.9, macOS arm64, 10 lõi):</p></div>
<div class="out">Before fix (HTTP inside DB tx, pool=10, timeout=250ms): ok=20/80 | poolTimeouts=60 | elapsed=338 ms
After fix  (HTTP outside tx + Semaphore(20), pool=10):  ok=80/80 | poolTimeouts=0 | httpRejected=0 | elapsed=645 ms</div>

<h3>5. Structured Concurrency (Đồng thời có cấu trúc — Preview): triệt tiêu luồng mồ côi</h3>
<p>Trong lập trình tuần tự có cấu trúc, một lời gọi hàm hay vòng lặp <code>for</code> có đúng một cửa vào và một cửa ra: hàm con không bao giờ chạy vất vưởng sau khi hàm cha đã trả về. Đa luồng cổ điển của Java (<code>ExecutorService.submit()</code>, <code>CompletableFuture.supplyAsync()</code>) thì <em>không có cấu trúc</em> — giống như lệnh <code>goto</code> cho luồng. Hãy tưởng tượng một API tách ba việc: lấy hồ sơ khách (40 ms), kiểm tồn kho (30 ms, báo lỗi hết hàng), và kiểm gian lận chậm (3.000 ms). Nếu bạn gọi <code>profileFuture.get()</code> rồi <code>inventoryFuture.get()</code>, lời gọi thứ hai văng ngoại lệ, hàm thoát ra ngoài, còn <strong>tác vụ kiểm gian lận 3 giây vẫn chạy âm thầm như một luồng mồ côi (orphan thread)</strong> ngốn CPU, RAM và kết nối mạng trừ khi bạn tự viết tay đoạn <code>cancel(true)</code> dễ sót trong <code>finally</code>.</p>

<p><strong>Structured Concurrency (đồng thời có cấu trúc)</strong> mang kỷ luật của khối <code>try-with-resources</code> vào các tác vụ song song — giống trưởng đoàn dẫn sinh viên đi thực địa: không bao giờ ra khỏi cổng bảo tàng cho tới khi mọi thành viên trong đoàn đã xong việc hoặc được gọi quay lại đủ mặt. Khi một tác vụ tách thành các tác vụ con (<code>Subtask</code>) trong một <code>StructuredTaskScope</code>, mọi tác vụ con chắc chắn kết thúc (hoặc bị ngắt và chờ dừng hẳn) trước khi thoát khối <code>try</code>, đồng thời thread dump hiển thị nguyên cây cha–con rõ ràng.</p>

<div class="callout warn"><p><strong>Trạng thái Preview qua các bản JDK (đã kiểm):</strong> Structured Concurrency xuất hiện ở bản thử nghiệm đầu tiên trên <strong>JDK 21 (JEP 453)</strong> và cần cờ <code>--enable-preview</code> để biên dịch và chạy. Tính năng này tiếp tục ở trạng thái preview qua <strong>JDK 24 (JEP 499, preview lần 4)</strong>, <strong>JDK 25 LTS (JEP 505, preview lần 5 — đổi cú pháp sang <code>StructuredTaskScope.open(Joiner...)</code>)</strong>, <strong>JDK 26 (JEP 525, preview lần 6)</strong> và <strong>JDK 27 (JEP 533, preview lần 7)</strong>. Hãy nắm chắc tư duy và thực hành API preview JDK 21 bên dưới, nhưng thận trọng nếu đưa API preview vào hệ thống production đòi hỏi ổn định lâu dài vì chữ ký API vẫn thay đổi giữa các bản JDK.</p></div>

<p><strong>Sơ đồ cây sở hữu cha–con trong <code>checkout-scope</code>:</strong> thay vì ném tác vụ trôi nổi trong một pool toàn cục, mọi <code>Subtask</code> được <code>fork()</code> đều thuộc phạm vi cha và không thể sống sót sau khối <code>try</code>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Luồng cha sở hữu (<code>main</code>) → mở <code>checkout-scope</code> (<code>ShutdownOnFailure</code>)</div><div class="lz-nsub">Làm chủ container của scope; chờ ở <code>scope.join()</code> (hoặc <code>joinUntil(deadline)</code>), rồi <code>close()</code> đợi mọi luồng con dừng hẳn.</div></div></div>
<div class="lz-node"><span class="lz-badge">C1</span><div class="lz-nbody"><div class="lz-ntitle">Con <code>checkout-0</code>: <code>fetchProfile()</code> (40 ms)</div><div class="lz-nsub">Bị ngắt ngay khi anh em C2 báo lỗi ở mốc 30 ms; trạng thái thành <code>UNAVAILABLE</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">C2</span><div class="lz-nbody"><div class="lz-ntitle">Con <code>checkout-1</code>: <code>checkInventory()</code> (30 ms → ném <code>IllegalStateException</code>)</div><div class="lz-nsub">Trạng thái thành <code>FAILED</code>; lập tức kích hoạt <code>scope.shutdown()</code> để các nhánh anh em dừng ngay.</div></div></div>
<div class="lz-node"><span class="lz-badge">C3</span><div class="lz-nbody"><div class="lz-ntitle">Con <code>checkout-2</code>: <code>slowFraudCheck()</code> (3.000 ms)</div><div class="lz-nsub">Nhận <code>interrupt()</code> ở ~30 ms và thoát gọn trước khi <code>scope.close()</code> kết thúc — không còn luồng mồ côi!</div></div></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở phạm vi trong try-with-resources</span><span class="lz-d"><code>try (var scope = new StructuredTaskScope.ShutdownOnFailure())</code> tạo một khung chứa luồng con do luồng hiện tại làm chủ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t"><code>fork()</code> các tác vụ con</span><span class="lz-d">Mỗi lệnh <code>scope.fork(callable)</code> mở một virtual thread thuộc khung chứa này (và thừa kế <code>ScopedValue</code> với chi phí O(1); xem bài 9.5).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ngắt mạch ngay khi có lỗi đầu tiên</span><span class="lz-d">Ở mốc 30 ms khi kiểm tồn kho lỗi, <code>ShutdownOnFailure.handleComplete()</code> gọi <code>shutdown()</code>, lập tức gửi <code>interrupt()</code> sang tác vụ kiểm gian lận 3 giây!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t"><code>join()</code> + <code>throwIfFailed()</code></span><span class="lz-d"><code>join()</code> trả về ngay khi scope tắt; <code>throwIfFailed()</code> ném ra đúng nguyên nhân gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t"><code>close()</code> bảo đảm không rò rỉ luồng</span><span class="lz-d">Trước khi rời khỏi khối <code>try</code>, <code>close()</code> tự gọi <code>shutdown()</code> nếu chưa tắt rồi chờ toàn bộ tác vụ con bị huỷ dừng hẳn — không một luồng mồ côi nào lọt ra ngoài.</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 5):</strong> chạy với <code>java --enable-preview --source 21</code> để tận mắt thấy (A) <code>ShutdownOnFailure</code> huỷ tác vụ kiểm gian lận 3 giây chỉ sau ~43 ms, (B) <code>ShutdownOnSuccess</code> lấy kết quả của bản sao cache nhanh nhất trong 3 bản sao và ngắt hai bản sao chậm, và (C) xuất JSON thread dump thật hỗ trợ virtual thread (<code>HotSpotDiagnosticMXBean.dumpThreads</code> — chính là bộ máy phía sau lệnh <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json</code>) cho thấy hai virtual thread đang park nằm gọn trong cây <code>StructuredTaskScope</code>! <em>Lưu ý phiên bản: mã dưới đây là <strong>API preview của JDK 21 (JEP 453)</strong>; sang <strong>JDK 25+ (JEP 505)</strong>, JDK đã đổi cú pháp sang <code>StructuredTaskScope.open(Joiner...)</code>, nên chép nguyên mã này sang JDK 25+ sẽ báo lỗi biên dịch.</em></p>
<pre><code class="language-java"><span class="tok-comment">// Mã dưới đây dùng API preview JDK 21 (JEP 453) — JDK 25+ (JEP 505) viết khác: StructuredTaskScope.open(Joiner...)</span>
<span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/05-structured-concurrency-preview.java</span>
<span class="tok-comment">// Chạy: java --enable-preview --source 21 chay/jvc-10-2-virtual-thread-ben-trong/05-structured-concurrency-preview.java</span>
import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;
import java.nio.file.*;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Subtask;
import java.util.concurrent.atomic.AtomicBoolean;

class StructuredConcurrencyPreview {
    static String fetchProfile() throws InterruptedException { Thread.sleep(40); return "customer:cuong"; }

    static String checkInventory() throws InterruptedException {
        Thread.sleep(30);
        throw new IllegalStateException("SKU-99 out of stock");
    }

    static String slowFraudCheck(AtomicBoolean cancelledFlag) {
        try { Thread.sleep(3_000); return "fraud:OK"; }
        catch (InterruptedException e) {
            cancelledFlag.set(true);
            Thread.currentThread().interrupt();
            return "fraud:CANCELLED";
        }
    }

    static String queryReplica(String name, int latencyMs, AtomicBoolean cancelledFlag) throws InterruptedException {
        try { Thread.sleep(latencyMs); return name + " (in " + latencyMs + " ms)"; }
        catch (InterruptedException e) { cancelledFlag.set(true); throw e; }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== Part A: ShutdownOnFailure (JDK 21 Preview JEP 453) ===");
        AtomicBoolean fraudCancelled = new AtomicBoolean(false);
        long t0 = System.nanoTime();
        try (var scope = new StructuredTaskScope.ShutdownOnFailure("checkout-scope", Thread.ofVirtual().name("checkout-", 0).factory())) {
            Subtask&lt;String&gt; profile = scope.fork(StructuredConcurrencyPreview::fetchProfile);
            Subtask&lt;String&gt; inventory = scope.fork(StructuredConcurrencyPreview::checkInventory);
            Subtask&lt;String&gt; fraud = scope.fork(() -&gt; slowFraudCheck(fraudCancelled));

            scope.join();
            try {
                scope.throwIfFailed();
            } catch (ExecutionException e) {
                long elapsedMs = (System.nanoTime() - t0) / 1_000_000;
                System.out.println("Failed fast in " + elapsedMs + " ms (cause: " + e.getCause() + ")");
                System.out.println("Subtask states -&gt; profile=" + profile.state()
                        + ", inventory=" + inventory.state() + ", fraud=" + fraud.state());
            }
        }
        System.out.println("After try-with-resources close: fraudCancelled=" + fraudCancelled.get());

        System.out.println("&#92;n=== Part B: ShutdownOnSuccess (hedged read across 3 replicas) ===");
        AtomicBoolean r1Cancelled = new AtomicBoolean(false), r3Cancelled = new AtomicBoolean(false);
        t0 = System.nanoTime();
        try (var scope = new StructuredTaskScope.ShutdownOnSuccess&lt;String&gt;("cache-hedge", Thread.ofVirtual().name("replica-", 0).factory())) {
            scope.fork(() -&gt; queryReplica("replica-A", 500, r1Cancelled));
            scope.fork(() -&gt; queryReplica("replica-B", 35, new AtomicBoolean()));
            scope.fork(() -&gt; queryReplica("replica-C", 400, r3Cancelled));

            scope.join();
            System.out.println("Winner in " + ((System.nanoTime() - t0) / 1_000_000) + " ms: " + scope.result());
        }
        System.out.println("After close -&gt; replica-A cancelled=" + r1Cancelled.get()
                + ", replica-C cancelled=" + r3Cancelled.get());

        System.out.println("&#92;n=== Part C: Virtual-thread-aware JSON thread dump (HotSpotDiagnosticMXBean.dumpThreads) ===");
        Path dumpFile = Path.of("chay/jvc-10-2-virtual-thread-ben-trong/05b-thread-dump.json");
        Files.deleteIfExists(dumpFile);
        CountDownLatch parked = new CountDownLatch(2);
        try (var scope = new StructuredTaskScope.ShutdownOnFailure("order-tree-scope", Thread.ofVirtual().name("order-sub-", 0).factory())) {
            scope.fork(() -&gt; { parked.countDown(); Thread.sleep(200); return "db"; });
            scope.fork(() -&gt; { parked.countDown(); Thread.sleep(200); return "rpc"; });
            parked.await();
            Thread.sleep(30); <span class="tok-comment">// cả hai virtual thread lúc này đã park và tháo khỏi carrier</span>

            HotSpotDiagnosticMXBean diag = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
            diag.dumpThreads(dumpFile.toAbsolutePath().toString(), HotSpotDiagnosticMXBean.ThreadDumpFormat.JSON);
            scope.join();
        }
        String json = Files.readString(dumpFile);
        int idx = json.indexOf("&#92;"container&#92;": &#92;"order-tree-scope");
        int start = Math.max(0, json.lastIndexOf('{', idx));
        System.out.println(json.substring(start, Math.min(json.length(), start + 1100)));
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — số ms và địa chỉ hash sẽ thay đổi):</p>
<div class="out">=== Part A: ShutdownOnFailure (JDK 21 Preview JEP 453) ===
Failed fast in 43 ms (cause: java.lang.IllegalStateException: SKU-99 out of stock)
Subtask states -&gt; profile=UNAVAILABLE, inventory=FAILED, fraud=UNAVAILABLE
After try-with-resources close: fraudCancelled=true

=== Part B: ShutdownOnSuccess (hedged read across 3 replicas) ===
Winner in 42 ms: replica-B (in 35 ms)
After close -&gt; replica-A cancelled=true, replica-C cancelled=true

=== Part C: Virtual-thread-aware JSON thread dump (HotSpotDiagnosticMXBean.dumpThreads) ===
{
        "container": "order-tree-scope&#92;/jdk.internal.misc.ThreadFlock$ThreadContainerImpl@6253c26",
        "parent": "&lt;root&gt;",
        "owner": "1",
        "threads": [
         {
           "tid": "38",
           "name": "order-sub-0",
           "stack": [
              "java.base&#92;/java.lang.VirtualThread.parkNanos(VirtualThread.java:635)",
              "java.base&#92;/java.lang.VirtualThread.sleepNanos(VirtualThread.java:807)",
              "java.base&#92;/java.lang.Thread.sleep(Thread.java:507)",
              "StructuredConcurrencyPreview.lambda$main$4(05-structured-concurrency-preview.java:87)",
              "java.base&#92;/java.util.concurrent.StructuredTaskScope$SubtaskImpl.run(StructuredTaskScope.java:886)",
              "java.base&#92;/java.lang.VirtualThread.run(VirtualThread.java:329)"
           ]
         },
         {
           "tid": "39",
           "name": "order-sub-1",
           "stack": [
              "java.base&#92;/java.lang.VirtualThread.parkNanos(VirtualThread.java:635)",
              "java.base&#92;/java.lang.VirtualThread.sleepNanos(VirtualThread.java:807)",
…</div>

<p>Hãy dừng lại nhìn Phần C: theo JEP 444, lệnh <code>jstack</code> / <code>jcmd Thread.print</code> truyền thống <strong>không</strong> liệt kê virtual thread như một luồng riêng (khung stack của virtual thread đang mount chỉ hiện lẫn trong stack của luồng mang, còn virtual thread đang park thì không hiện) vì in hàng triệu luồng ra terminal sẽ làm đơ JVM. Thay vào đó, JDK 21 bổ sung lệnh <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> (dùng đúng API <code>HotSpotDiagnosticMXBean.dumpThreads</code> ở trên), xuất ra cây JSON chỉ rõ <code>"container": "order-tree-scope/..."</code>, chủ sở hữu <code>"owner": "1"</code> (luồng <code>main</code>), cùng cả hai virtual thread đang park <code>order-sub-0</code> và <code>order-sub-1</code> với stack trace đầy đủ!</p>

<h3>6. Khi nào virtual thread KHÔNG giúp gì — và thậm chí làm tệ hơn</h3>
<p>Virtual thread chỉ giải quyết đúng một nút thắt: <strong>độ đồng thời cao cho các việc dành phần lớn thời gian để chờ I/O</strong> (tăng thông lượng theo định luật Little: <code>thông lượng = độ đồng thời / độ trễ</code> mà không tốn RAM stack của luồng OS). Nó <em>không</em> làm một tác vụ đơn lẻ chạy nhanh hơn, và có năm tình huống dùng virtual thread vừa không lợi vừa có thể kéo tụt độ trễ:</p>

<table>
<thead><tr><th>Tải / tình huống</th><th>Vì sao virtual thread không giúp</th><th>Lựa chọn hợp lý hơn</th></tr></thead>
<tbody>
<tr><td><strong>Việc nặng CPU (CPU-bound)</strong> (băm, nén, mã hoá, sắp xếp, suy luận ML)</td><td>Số carrier bằng số lõi vật lý; không có chờ nên không có tháo. Lập lịch không giành quyền thậm chí có thể làm đuôi p99 xấu hơn.</td><td><code>FixedThreadPool(số lõi)</code> nền tảng hoặc <code>ForkJoinPool</code></td></tr>
<tr><td><strong>Tác vụ siêu nhỏ (nano/micro-giây)</strong> (tra cứu bộ nhớ, phép tính đơn giản)</td><td>Cấp phát virtual thread + <code>Future</code> + đẩy vào <code>ForkJoinPool</code> tốn vài micro-giây — chậm hơn gấp nhiều lần so với gọi hàm trực tiếp.</td><td>Chạy thẳng trên luồng gọi, hoặc gom lô (batch)</td></tr>
<tr><td><strong>Độ đồng thời thấp</strong> (vd 10–50 việc cùng lúc)</td><td>Một thread pool nền tảng cỡ nhỏ đã xử lý gọn mà không tốn chi phí gắn/tháo và chép <code>StackChunk</code>.</td><td><code>ThreadPoolExecutor</code> luồng nền tảng chuẩn</td></tr>
<tr><td><strong>Nút thắt nằm ở phía sau</strong> (pool CSDL 10 kết nối, Redis đơn luồng, API giới hạn tần suất)</td><td>Gỡ trần luồng chỉ dời hàng đợi sang HikariCP hoặc <code>Semaphore</code> của bạn.</td><td>Tối ưu/mở rộng phía sau + thêm cache/vách ngăn</td></tr>
<tr><td><strong>Cache đối tượng nặng trong <code>ThreadLocal</code></strong> (bộ đệm byte, formatter theo luồng)</td><td>Mỗi request một virtual thread ⇒ tỷ lệ trúng cache bằng 0% và làm phình heap (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>).</td><td>Đối tượng bất biến dùng chung (<code>DateTimeFormatter</code>) hoặc <code>ScopedValue</code></td></tr>
</tbody>
</table>

<p><strong>Chạy thử từng bước (Demo 6):</strong> sau khi làm nóng JIT kỹ, đối chiếu (1) một việc thuần CPU mới (40 tác vụ × 400.000 vòng băm SHA-256) trên pool 10 luồng nền tảng so với virtual thread, và (2) 100.000 lệnh tra <code>ConcurrentHashMap.get()</code> trong bộ nhớ chạy trực tiếp so với mở một virtual thread cho mỗi lần tra.</p>
<pre><code class="language-java"><span class="tok-comment">// chay/jvc-10-2-virtual-thread-ben-trong/06-when-vt-does-not-help.java</span>
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;

class WhenVtDoesNotHelp {
    static byte[] sha256Chain(int seed, int rounds) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[]{(byte) seed, (byte) (seed &gt;&gt; 8), (byte) (seed &gt;&gt; 16), (byte) (seed &gt;&gt; 24)};
            for (int i = 0; i &lt; rounds; i++) buf = md.digest(buf);
            return buf;
        } catch (Exception e) { throw new RuntimeException(e); }
    }

    static long runCpuBatch(ExecutorService ex, int tasks, int rounds, int[] outXor) throws Exception {
        long t0 = System.nanoTime();
        List&lt;Future&lt;byte[]&gt;&gt; fs = new ArrayList&lt;&gt;(tasks);
        for (int i = 0; i &lt; tasks; i++) {
            final int id = i;
            fs.add(ex.submit(() -&gt; sha256Chain(id, rounds)));
        }
        int xor = 0;
        for (Future&lt;byte[]&gt; f : fs) xor ^= (f.get()[0] &amp; 0xFF);
        outXor[0] = xor;
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        int cores = Runtime.getRuntime().availableProcessors();
        System.out.println("availableProcessors = " + cores);

        int[] xor = new int[1];
        try (ExecutorService warmFixed = Executors.newFixedThreadPool(cores);
             ExecutorService warmVt = Executors.newVirtualThreadPerTaskExecutor()) {
            runCpuBatch(warmFixed, 20, 80_000, xor);
            runCpuBatch(warmVt, 20, 80_000, xor);
        }

        System.out.println("&#92;n=== 1. Pure CPU workload (post-warmup): 40 tasks x 400,000 SHA-256 rounds ===");
        for (int round = 1; round &lt;= 2; round++) {
            long fixedMs, vtMs;
            try (ExecutorService fixed = Executors.newFixedThreadPool(cores)) {
                fixedMs = runCpuBatch(fixed, 40, 400_000, xor);
            }
            int xorFixed = xor[0];
            try (ExecutorService vt = Executors.newVirtualThreadPerTaskExecutor()) {
                vtMs = runCpuBatch(vt, 40, 400_000, xor);
            }
            System.out.printf("round %d | FixedThreadPool(%d)=%4d ms | VirtualThreadPerTask=%4d ms (checksum=%d/%d)%n",
                    round, cores, fixedMs, vtMs, xorFixed, xor[0]);
        }

        System.out.println("&#92;n=== 2. Micro-task overhead: 100,000 ConcurrentHashMap.get() calls ===");
        ConcurrentHashMap&lt;Integer, String&gt; cache = new ConcurrentHashMap&lt;&gt;();
        for (int i = 0; i &lt; 1024; i++) cache.put(i, "val-" + i);
        long warmSum = 0;
        for (int i = 0; i &lt; 100_000; i++) warmSum += cache.get(i &amp; 1023).length();

        long t0 = System.nanoTime(), directSum = 0;
        for (int i = 0; i &lt; 100_000; i++) directSum += cache.get(i &amp; 1023).length();
        long directMs = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long vtSum = 0;
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            List&lt;Future&lt;Integer&gt;&gt; fs = new ArrayList&lt;&gt;(100_000);
            for (int i = 0; i &lt; 100_000; i++) {
                final int key = i &amp; 1023;
                fs.add(ex.submit(() -&gt; cache.get(key).length()));
            }
            for (Future&lt;Integer&gt; f : fs) vtSum += f.get();
        }
        long vtMs = (System.nanoTime() - t0) / 1_000_000;

        System.out.printf("Direct loop (same thread)          %4d ms (sum=%d, warm=%d)%n", directMs, directSum, warmSum);
        System.out.printf("1 virtual thread per lookup        %4d ms (sum=%d)%n", vtMs, vtSum);
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; máy bạn sẽ khác):</p>
<div class="out">availableProcessors = 10

=== 1. Pure CPU workload (post-warmup): 40 tasks x 400,000 SHA-256 rounds ===
round 1 | FixedThreadPool(10)= 145 ms | VirtualThreadPerTask= 100 ms (checksum=186/186)
round 2 | FixedThreadPool(10)=  95 ms | VirtualThreadPerTask=  90 ms (checksum=186/186)

=== 2. Micro-task overhead: 100,000 ConcurrentHashMap.get() calls ===
Direct loop (same thread)             3 ms (sum=691548, warm=691548)
1 virtual thread per lookup          99 ms (sum=691548)</div>

<p>Đọc cẩn thận các số từ một lần chạy này: ở <strong>vòng 1</strong>, <code>FixedThreadPool(10)</code> tốn <code>145 ms</code> còn virtual thread tốn <code>100 ms</code> — vòng 1 vẫn còn lẫn nhiễu biên dịch/làm nóng JIT nên chênh lệch này <em>không có ý nghĩa</em>. Ngay cả ở <strong>vòng 2</strong> (<code>95 ms</code> so với <code>90 ms</code>), một lần chạy đơn lẻ không đủ để kết luận hai cách "bằng nhau" (muốn đo chuẩn xác phải dùng JMH như ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>); kết luận thực chất là virtual thread không có ưu thế kiến trúc nào cho việc nặng CPU vì trần vẫn là 10 lõi vật lý. Với thí nghiệm tác vụ siêu nhỏ, mở một virtual thread cho mỗi lệnh tra map vài nano-giây cho độ trễ <strong>chênh gần hai bậc độ lớn trong lần chạy này</strong> (từ vài mili-giây nhảy lên gần 100 ms, không coi là một hằng số cố định) — virtual thread rẻ so với luồng hệ điều hành, chứ không miễn phí so với lời gọi hàm thường.</p>

<h3>7. So sánh với Node.js: Event Loop + async/await vs Virtual Thread + Continuation</h3>
<p>Với người quen làm Express + PostgreSQL bên <a href="/courses/nodejs">Node.js</a>, hãy nhìn thấy bản chất chung: cả event loop (vòng lặp sự kiện) của Node (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">HĐH 3.5</a>) lẫn Virtual Thread của Java 21 đều giải cùng một bài toán kinh tế — <strong>làm cho việc chờ I/O trở nên rẻ trên nền đa hợp không chặn của hệ điều hành (<code>epoll</code>/<code>kqueue</code>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">HĐH 10.3</a>)</strong> — nhưng đứng ở hai đầu ngược nhau. Node.js đẩy cơ chế tạm dừng lên <em>cú pháp ngôn ngữ</em>: mọi hàm dọc chuỗi gọi đều phải gắn nhãn <code>async</code> và <code>await</code> (vấn đề "hàm bị tô màu"), và chỉ một vòng lặp chặn event loop duy nhất là treo cả tiến trình. Virtual Thread đẩy cơ chế tạm dừng xuống <em>bộ máy chạy JVM</em> (<code>Continuation</code> + <code>StackChunk</code>): bạn giữ nguyên mã đồng bộ viết thẳng, stack trace sạch sẽ, và tự động tận dụng mọi lõi CPU qua các luồng mang mà không cần <code>cluster</code> hay <code>worker_threads</code>. Điểm yếu chung: vòng lặp nặng CPU đều làm nghẽn (treo event loop ở Node; chiếm carrier ở Java), và cả hai đều cần áp suất ngược tường minh (<code>p-limit</code> bên Node ≈ <code>Semaphore</code> bên Java).</p>

<h3>8. Ở công ty làm thế nào (Production, chẩn đoán và CTCache)</h3>
<ul>
  <li><strong>Kiểm toán ghim trước khi bật rộng rãi:</strong> Trên JDK 21, bật JFR liên tục ở môi trường staging với sự kiện <code>jdk.VirtualThreadPinned</code> (vd ngưỡng 20 ms) và rà soát phiên bản driver JDBC, HTTP client, appender log. Không bao giờ bật <code>-Djdk.tracePinnedThreads</code> trên production. Nếu công ty cho phép lên JDK 25 LTS, việc nâng cấp tự động xoá ghim <code>synchronized</code> (JEP 491) và mở khoá <code>ScopedValue</code> chính thức (JEP 506).</li>
  <li><strong>Dùng <code>Thread.dump_to_file</code> thay cho <code>jstack</code> để thấy virtual thread:</strong> Lệnh <code>jstack</code> hay <code>jcmd &lt;pid&gt; Thread.print</code> quen thuộc (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">bài 12.3</a>) <strong>không liệt kê virtual thread như một luồng riêng</strong> (khung stack của virtual thread đang mount chỉ hiện lẫn trong stack của luồng mang, còn virtual thread đang park thì không xuất hiện). Muốn thấy chúng và toàn bộ cây container khi dịch vụ treo, hãy chạy <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> (hoặc dạng text).</li>
  <li><strong>Luôn đặt tên cho virtual thread:</strong> Dùng <code>Thread.ofVirtual().name("order-worker-", 0).factory()</code> thay vì để tên rỗng để sự kiện JFR và JSON thread dump chỉ ngay phân hệ nào đang sở hữu luồng bị kẹt.</li>
  <li><strong>Không gom pool, luôn giới hạn tài nguyên:</strong> Khi review PR, thấy <code>newFixedThreadPool(..., Thread.ofVirtual().factory())</code> là gắn cờ yêu cầu sửa ngay sang <code>newVirtualThreadPerTaskExecutor()</code> kèm <code>Semaphore.tryAcquire(timeout)</code> cho từng phụ thuộc và timeout mạng/CSDL rõ ràng.</li>
  <li><strong>Giữ <code>&lt;clinit&gt;</code> thuần tuý và quét <code>ThreadLocal</code>:</strong> Cấm làm I/O trong khối <code>static { ... }</code> (tránh ghim <code>NATIVE</code> trên mọi bản JDK) và chạy kiểm thử staging với <code>-Djdk.traceVirtualThreadLocals=true</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>) để phát hiện bộ đệm cũ ăn heap.</li>
</ul>

<div class="note-ct"><p><strong>Áp vào dự án xuyên suốt CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">14.1</a> &amp; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">14.2</a>):</strong> Khi xây máy chủ TCP cho CTCache, bạn đứng trước đánh đổi kiến trúc thật giữa vòng lặp sự kiện NIO <code>Selector</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>) và <code>ServerSocket.accept()</code> mỗi kết nối một virtual thread. Dùng virtual thread làm mã xử lý kết nối gọn và dễ gỡ lỗi hơn hẳn — miễn là bạn (1) chặn trần số kết nối đồng thời bằng một <code>Semaphore</code> để luồng client nhàn rỗi không làm cạn file descriptor hay heap, (2) đặt tên <code>ctcache-client-N</code>, và (3) không dùng <code>synchronized</code> quanh bước ghi đĩa/xả socket trên JDK 21 (đổi sang <code>ReentrantLock</code>).</p></div>

<h3>9. Phỏng vấn viên sẽ hỏi (Thực tập → 3–4 năm)</h3>
<ol>
  <li><strong>[Thực tập / 1 năm] Virtual thread có phải daemon thread không, có chỉnh được độ ưu tiên không, và chuyện gì xảy ra nếu <code>main()</code> thoát trong lúc virtual thread đang ngủ?</strong>
    <br><em>Trả lời mẫu:</em> Mọi virtual thread luôn là daemon (<code>isDaemon() == true</code>; gọi <code>setDaemon(false)</code> ném <code>IllegalArgumentException</code>) và luôn có độ ưu tiên <code>NORM_PRIORITY</code> (5). Nếu <code>main()</code> kết thúc mà không <code>join()</code> hay đóng executor/scope, JVM sẽ thoát ngay lập tức mà không chờ virtual thread chạy xong.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> Vì sao tác giả JDK cấm tạo virtual thread không-phải-daemon? Vì virtual thread đại diện cho tác vụ ngắn hạn (có thể lên tới hàng triệu); nếu để virtual thread bị quên giữ JVM sống mãi sẽ phá hỏng quá trình tắt ứng dụng sạch và che giấu rò rỉ luồng.
    <br><em>Lỗi hay gặp:</em> Nghĩ <code>Thread.ofVirtual().start(task)</code> hành xử giống <code>new Thread(task).start()</code> (mặc định không-phải-daemon) rồi bối rối khi thấy chương trình tắt trắng không in gì.</li>

  <li><strong>[1–2 năm] Bên trong JVM, điều gì xảy ra với ngăn xếp lời gọi khi một virtual thread gọi hàm đọc socket chặn? Khi có dữ liệu, nó có chắc quay lại đúng luồng hệ điều hành cũ không?</strong>
    <br><em>Trả lời mẫu:</em> Lời gọi chặn kích hoạt <code>VirtualThread.park()</code> → <code>Continuation.yield()</code>, chép các khung ngăn xếp Java đang chạy từ stack native của carrier sang đối tượng <code>StackChunk</code> trên heap rồi tháo ra (<code>carrierThread = null</code>). Khi bộ dò OS báo socket sẵn sàng, <code>unpark()</code> nộp lại continuation vào <code>ForkJoinPool</code> FIFO; <em>bất kỳ</em> carrier rảnh nào cũng có thể rã đông <code>StackChunk</code> để chạy tiếp — không có bảo đảm quay lại đúng luồng OS ban đầu.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> Virtual thread nhảy carrier thì <code>ThreadLocal</code> của nó có bị mất hay rò sang carrier không — còn <code>InheritableThreadLocal</code> thì sao? <code>ThreadLocal</code> thường gắn vào chính đối tượng <code>VirtualThread</code> (<code>Thread.threadLocals</code>), tách biệt hoàn toàn với vùng nội bộ của carrier, nên ngữ nghĩa đúng 100% (chỉ có chi phí RAM tăng theo số lượng virtual thread). Riêng <code>InheritableThreadLocal</code> sẽ sao chép toàn bộ bảng của cha với chi phí O(N) vào mỗi virtual thread con mới tạo trừ khi tắt rõ ràng bằng <code>Thread.ofVirtual().inheritInheritableThreadLocals(false)</code> — hãy ưu tiên <code>ScopedValue</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>) để chia sẻ bất biến trong O(1).
    <br><em>Lỗi hay gặp:</em> Nhầm rằng mỗi virtual thread cấp sẵn 1 MB stack native hoặc dính cố định vào một luồng mang suốt đời.</li>

  <li><strong>[2–3 năm] Vì sao <code>synchronized</code> ghim carrier trên JDK 21 còn <code>ReentrantLock</code> thì không — và sau khi nâng lên JDK 24/25 (JEP 491), liệu pinning đã biến mất hoàn toàn chưa?</strong>
    <br><em>Trả lời mẫu:</em> Trên JDK 21–23, HotSpot theo dõi chủ sở hữu monitor qua <code>JavaThread*</code> của carrier và Lock Record trên stack carrier, nên virtual thread chặn trong <code>synchronized</code> không thể tách khung stack khỏi carrier (<code>reason:MONITOR</code>). <code>ReentrantLock</code> lưu chủ khoá ở trường đối tượng Java qua AQS và chờ bằng <code>LockSupport.park()</code> nên tháo gọn gàng — <em>với điều kiện không có khung gây ghim nào nằm phía dưới nó trên ngăn xếp lời gọi</em>. JEP 491 (JDK 24) tái cấu trúc monitor sang gắn với virtual thread để hết ghim <code>synchronized</code>, <strong>nhưng pinning CHƯA biến mất hoàn toàn</strong>: khung <code>NATIVE</code> (JNI callback, FFM upcall và lời gọi chặn trong khối khởi tạo tĩnh <code>&lt;clinit&gt;</code>) vẫn ghim carrier ngay cả trên JDK 25+.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> Vì sao viết <code>synchronized (a) { lock.lock(); ... }</code> <em>vẫn</em> bị ghim trên JDK 21–23 — và vì sao <code>ReentrantLock</code> gọi bên trong khung <code>NATIVE</code> (như <code>&lt;clinit&gt;</code> hay JNI) vẫn ghim kể cả trên JDK 25+? Vì <code>Continuation.yield()</code> phải kiểm tra <em>toàn bộ</em> ngăn xếp lời gọi xuống tới ranh giới continuation; chỉ cần <em>một</em> khung bên ngoài đang giữ monitor (JDK 21–23) hoặc là khung native C/C++ (HotSpot không thể di dời các con trỏ thô trỏ vào stack C sang heap ở mọi bản JDK), lời gọi <code>LockSupport.park()</code> bên trong <code>ReentrantLock</code> vẫn không thể tháo và rơi về <code>parkOnCarrierThread()</code>.
    <br><em>Lỗi hay gặp:</em> Khẳng định "Java 24 đã xoá sạch mọi loại pinning", tưởng <code>ReentrantLock</code> luôn tháo được kể cả khi nằm lồng trong <code>synchronized</code> hoặc khung native, hoặc quên mất I/O trong khối <code>static { ... }</code> gây ghim <code>reason:NATIVE</code>.</li>

  <li><strong>[3–4 năm] Dịch vụ chạy 10.000 req/s trên virtual thread gọi sang Dịch vụ A (15 ms) và Dịch vụ B (400 ms). Đồng đội đề xuất <code>Executors.newFixedThreadPool(20, Thread.ofVirtual().factory())</code> để bảo vệ Dịch vụ B. Bạn phản biện và thiết kế lại thế nào?</strong>
    <br><em>Trả lời mẫu:</em> Gom virtual thread vào pool là anti-pattern: vừa kéo lại lỗi tái dùng <code>ThreadLocal</code> vừa tạo nút thắt chung khiến Dịch vụ B chậm chiếm sạch 20 luồng và làm chết đói Dịch vụ A nhanh. Thiết kế đúng: dùng <code>newVirtualThreadPerTaskExecutor()</code> (mỗi việc một virtual thread) và tách riêng từng dịch vụ phía sau bằng <strong>vách ngăn <code>Semaphore</code></strong> — dùng <code>tryAcquire(timeout)</code> để từ chối nhanh (503/429) khi quá tải thay vì gom hàng chục nghìn virtual thread chờ vô hạn trên heap.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> Nếu dùng <code>semaphore.acquire()</code> không timeout trong lúc Dịch vụ B sập 5 phút thì chuyện gì xảy ra? Virtual thread mới liên tục park trên semaphore; dù mỗi luồng chỉ giữ vài KB kèm DTO request, 50.000+ luồng chờ vẫn sẽ kéo GC giật liên tục hoặc gây <code>OutOfMemoryError</code>.
    <br><em>Lỗi hay gặp:</em> Cho rằng "virtual thread miễn phí nên chờ vô hạn trên <code>Semaphore.acquire()</code> không sao".</li>

  <li><strong>[3–4 năm] <code>StructuredTaskScope</code> giải quyết vấn đề gì mà <code>ExecutorService</code> và <code>CompletableFuture</code> không tự bảo đảm — và tình trạng phát hành của nó tới JDK 25–27 hiện ra sao?</strong>
    <br><em>Trả lời mẫu:</em> <code>ExecutorService</code> / <code>CompletableFuture</code> không có cấu trúc cho phép tác vụ con tiếp tục chạy sau khi hàm cha đã ném lỗi hoặc hết giờ, tạo luồng mồ côi rò rỉ tài nguyên trừ khi bạn tự viết mã huỷ rất dễ sót. <code>StructuredTaskScope</code> ràng buộc vòng đời tác vụ con vào khối <code>try-with-resources</code>: <code>ShutdownOnFailure</code> tự ngắt các nhánh anh em ngay khi có lỗi đầu tiên, <code>ShutdownOnSuccess</code> huỷ các nhánh thua khi có nhánh thắng, <code>close()</code> bảo đảm không còn luồng mồ côi nào sống sót, và <code>jcmd Thread.dump_to_file</code> hiển thị đúng cây cha–con. Tình trạng phiên bản: preview lần đầu ở JDK 21 (JEP 453), đổi API ở preview JDK 25 (JEP 505), và <strong>vẫn là preview tới tận JDK 27 (JEP 533)</strong> — nên đội ngũ dùng nó phải chấp nhận cờ preview và rủi ro đổi API khi nâng JDK.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> <code>StructuredTaskScope</code> kết hợp với <code>ScopedValue</code> thế nào? Vì phạm vi cha luôn sống lâu hơn mọi luồng con được <code>fork()</code>, con thừa kế <code>ScopedValue</code> của cha bằng cách chia sẻ con trỏ với độ phức tạp O(1), không phải sao chép bảng O(N) như <code>InheritableThreadLocal</code>.
    <br><em>Lỗi hay gặp:</em> Nói nhầm rằng Structured Concurrency đã chính thức ở Java 21 cùng với Virtual Threads.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>java chay/jvc-10-2-virtual-thread-ben-trong/01-mount-unmount-carrier-hop.java</code> hai lần và xem có bao nhiêu virtual thread nhảy qua <code>&gt;=2</code> carrier. Sau đó chạy lại với <code>-Djdk.virtualThreadScheduler.parallelism=1</code>: số <code>distinct</code> đổi thành mấy và vì sao?</li>
  <li>Chạy <code>java -Djdk.virtualThreadScheduler.parallelism=2 chay/jvc-10-2-virtual-thread-ben-trong/02-scheduler-fifo-and-nonpreemptive.java</code>, rồi thử tăng vòng lặp <code>Object.wait(250)</code> từ 4 lên 8 virtual thread để quan sát cơ chế bù <code>Blocker</code> tạo thêm bao nhiêu luồng <code>ForkJoinPool-1-worker-*</code>.</li>
  <li>Chạy <code>03-pinning-clinit-and-jfr.java</code> kèm <code>-Djdk.virtualThreadScheduler.parallelism=2 -Djdk.tracePinnedThreads=short -XX:StartFlightRecording=filename=my-pin.jfr,settings=profile</code>, rồi giải mã tệp <code>my-pin.jfr</code> bằng <code>jfr print --events jdk.VirtualThreadPinned my-pin.jfr</code>. Xác nhận cả <code>SlowStaticConfig.&lt;clinit&gt;</code> (<code>reason:NATIVE</code>) lẫn <code>blockedInsideSynchronized</code> (<code>reason:MONITOR</code>) đều hiện ra, trong khi <code>blockedInsideReentrantLock</code> có đúng 0 sự kiện.</li>
  <li>Trong <code>05-structured-concurrency-preview.java</code> (hoặc xem bản mẫu độc lập <code>05c-practice4-joinuntil.java</code>, chạy với <code>--enable-preview --source 21</code>), sửa <code>checkInventory()</code> thành trả về thành công sau 30 ms và cho <code>fetchProfile()</code> ngủ 500 ms, rồi chờ với hạn chót <code>scope.joinUntil(Instant.now().plusMillis(120))</code>. Chú ý chi tiết quan trọng của JDK 21: bản thân <code>joinUntil()</code> chỉ ném <code>TimeoutException</code> chứ <em>không</em> tự gọi <code>shutdown()</code>! Hãy bắt <code>TimeoutException</code> ở <em>ngoài</em> khối <code>try-with-resources</code> (để <code>scope.close()</code> tự gọi <code>implShutdown()</code> rồi chờ các tác vụ con dừng hẳn), hoặc gọi tường minh <code>scope.shutdown()</code> trước khi thoát khối <code>try</code>. Kiểm chứng cả <code>fetchProfile</code> lẫn <code>slowFraudCheck</code> đều bị ngắt trước khi thoát.</li>
</ol>
<p><strong>Kết quả tham chiếu kỳ vọng (đã chạy kiểm chứng trên máy soạn, OpenJDK 21.0.9):</strong></p>
<ul>
  <li><strong>Bước 1 (<code>-Djdk.virtualThreadScheduler.parallelism=1</code>, lưu ở <code>01c-practice1-parallelism1.txt</code>):</strong> mọi dòng đều in <code>carriers=[ForkJoinPool-1-worker-1 -&gt; ... -&gt; ForkJoinPool-1-worker-1] distinct=1</code> và <code>Virtual threads that hopped across &gt;=2 carriers: 0/8</code> — khi chỉ có 1 luồng mang, virtual thread vẫn tháo/gắn bình thường nhưng luôn quay lại đúng worker duy nhất đó.</li>
  <li><strong>Bước 4 (<code>05c-practice4-joinuntil.java</code>, lưu ở <code>05c-practice4-joinuntil.txt</code>):</strong> <code>Caught TimeoutException after 133 ms (scope.close() already called shutdown() + joined children)</code> rồi sau khi đóng scope: <code>inventory=SUCCESS, profile=UNAVAILABLE (cancelled=true), fraud=UNAVAILABLE (cancelled=true)</code>.</li>
</ul>
<p><strong>Đạt khi:</strong> bạn thấy <code>distinct=1</code> (<code>0/8</code> nhảy carrier) cho cả 8 virtual thread dưới <code>parallelism=1</code>, đọc được cả hai loại sự kiện <code>NATIVE</code> (<code>vt-clinit</code>) và <code>MONITOR</code> (<code>vt-sync-*</code>) trong bản ghi JFR tự quay với 0 sự kiện cho <code>ReentrantLock</code> (<code>vt-lock-*</code>), và thấy <code>joinUntil</code> + <code>scope.close()</code> huỷ cả hai tác vụ chậm gọn trong ~120–140 ms với <code>cancelled=true</code> mà không để sót tiến trình nào trong <code>jps</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Continuation (đoạn thực thi tạm dừng/tiếp tục)</span><span class="v">Cơ chế nội bộ của JVM (<code>jdk.internal.vm.Continuation</code>) có thể tạm dừng (<code>yield</code>) rồi chạy tiếp (<code>run</code>) đúng tại khung ngăn xếp đang dở.</span></div>
<div class="kv"><span class="k">StackChunk (mảnh ngăn xếp trên heap)</span><span class="v">Đối tượng trên Java heap (<code>jdk.internal.vm.StackChunk</code>) lưu các khung ngăn xếp Java của virtual thread trong lúc đã tháo khỏi carrier.</span></div>
<div class="kv"><span class="k">Carrier thread (luồng mang)</span><span class="v">Luồng nền tảng (luồng OS) trong <code>VirtualThread.DEFAULT_SCHEDULER</code> nơi virtual thread được gắn lên khi đang thực thi.</span></div>
<div class="kv"><span class="k">FIFO ForkJoinPool (bộ lập lịch hàng đợi vào-trước-ra-trước)</span><span class="v">Bộ lập lịch riêng của virtual thread (<code>asyncMode=true</code>, mặc định <code>parallelism=số lõi</code>, <code>maxPoolSize=256</code>), tách biệt hoàn toàn khỏi <code>commonPool()</code>.</span></div>
<div class="kv"><span class="k">Pinning (ghim luồng mang — MONITOR / NATIVE)</span><span class="v">Trạng thái virtual thread không tháo được khỏi carrier khi bị chặn; <code>MONITOR</code> (<code>synchronized</code>) đã sửa từ JDK 24 (JEP 491), nhưng <code>NATIVE</code> (JNI/FFM/<code>&lt;clinit&gt;</code>) vẫn ghim.</span></div>
<div class="kv"><span class="k">Carrier compensation (bù luồng mang)</span><span class="v">Cơ chế (<code>Blocker.begin()</code>) tạm tạo thêm luồng mang (tới trần <code>maxPoolSize</code>) khi virtual thread chặn ở hàm OS không qua poller như <code>Object.wait()</code> hay I/O tệp.</span></div>
<div class="kv"><span class="k">Semaphore bulkhead (vách ngăn bằng Semaphore)</span><span class="v">Dùng <code>Semaphore</code> riêng cho từng tài nguyên kèm <code>tryAcquire(timeout)</code> để giới hạn đồng thời và cô lập lỗi thay vì gom virtual thread vào pool.</span></div>
<div class="kv"><span class="k">StructuredTaskScope (phạm vi tác vụ có cấu trúc)</span><span class="v">API preview (JEP 453 JDK 21 → JEP 533 JDK 27) gắn vòng đời mọi tác vụ con vào khối <code>try-with-resources</code>, tự huỷ nhánh thừa và tạo cây thread dump rõ ràng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Virtual thread luôn là luồng daemon, ưu tiên cố định <code>NORM_PRIORITY</code>, chạy trên <code>Continuation</code> với ngăn xếp lưu dạng <code>StackChunk</code> trên heap và nhảy tự do giữa các luồng mang sau mỗi lần tháo/gắn.</li>
  <li><code>VirtualThread.DEFAULT_SCHEDULER</code> là một <code>ForkJoinPool</code> chế độ <strong>FIFO</strong> tách biệt (mặc định <code>parallelism = số lõi</code>, <code>maxPoolSize = 256</code>) đi cùng <code>VirtualThread-unparker</code>; bộ lập lịch <strong>không giành quyền</strong> nên vòng lặp CPU có thể ôm cứng carrier kể cả khi gọi <code>Thread.yield()</code>.</li>
  <li>Ghim luồng mang có ba nguyên nhân nội bộ (<code>MONITOR</code>, <code>NATIVE</code>, <code>CRITICAL_SECTION</code>): JEP 491 (JDK 24) giải quyết <code>synchronized</code>, nhưng khung <code>NATIVE</code> (JNI/FFM upcall và lời gọi chặn trong <code>&lt;clinit&gt;</code>) vẫn ghim trên JDK 25+.</li>
  <li>Tuyệt đối không gom virtual thread vào pool — tạo mỗi việc một luồng qua <code>Executors.newVirtualThreadPerTaskExecutor()</code> và bảo vệ từng tài nguyên phía sau bằng vách ngăn <code>Semaphore</code> kèm <code>tryAcquire(timeout)</code> từ chối nhanh.</li>
  <li><code>StructuredTaskScope</code> (vẫn là preview tới JDK 27) loại bỏ luồng mồ côi qua <code>ShutdownOnFailure</code> / <code>ShutdownOnSuccess</code> và hiển thị cây luồng cha–con trong <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json</code>.</li>
  <li>Virtual thread chỉ làm việc <em>chờ</em> rẻ đi; nó không tăng tốc việc nặng CPU, không nới rộng pool CSDL, không sửa bộ đệm <code>ThreadLocal</code> nặng và chậm hơn gọi hàm trực tiếp với các tác vụ siêu nhỏ cỡ nano-giây.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads (JDK 21)</span><span class="lc-sub">Đặc tả chính thức của OpenJDK về continuation, bộ lập lịch FIFO ForkJoinPool, pinning và lý do không bao giờ gom virtual thread vào pool.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">JEP 491: Synchronize Virtual Threads without Pinning (JDK 24)</span><span class="lc-sub">Giải thích cách HotSpot tách quyền sở hữu monitor khỏi luồng mang, gỡ thuộc tính jdk.tracePinnedThreads và nói rõ khung native nào vẫn ghim.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">JEP 453: Structured Concurrency (Preview trên JDK 21)</span><span class="lc-sub">Lý do thiết kế StructuredTaskScope, ShutdownOnFailure, ShutdownOnSuccess và thread dump dạng cây phân cấp.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Thread</span><span class="lc-sub">Tài liệu gốc về Thread.ofVirtual(), quy tắc daemon/priority và các thuộc tính hệ thống jdk.virtualThreadScheduler.*.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.concurrent.Semaphore</span><span class="lc-sub">API chính thức cho giới hạn đồng thời bằng giấy phép, chế độ công bằng và tryAcquire(timeout) từ chối nhanh.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tools Reference — jcmd</span><span class="lc-sub">Tài liệu lệnh Thread.dump_to_file (-format=json) để soi virtual thread đang park cùng các lệnh JFR.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Testing concurrent code: reproducing races, start gates, stress loops, false sharing and jcstress|||10.3 — Kiểm thử mã đồng thời: tái hiện race, cổng xuất phát, vòng stress, false sharing và jcstress",
      slug: "jvc-10-3-kiem-thu-dong-thoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách tái hiện lỗi race đáng tin cậy trên JVM bằng cổng xuất phát 3 chốt và spin gate, vòng lặp stress có số liệu, phát hiện JIT hoisting, false sharing với @Contended trong JDK 21, OpenJDK jcstress và checklist review mã đa luồng.",
      // tiêu đề Gemini đề xuất (chưa dùng): 10.3 — Testing concurrent code: races, start gates, stress loops, @Contended & jcstress|||10.3 — Kiểm thử mã đồng thời: race, cổng xuất phát, stress, @Contended và jcstress
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Concurrency Testing</span>
<h2>Why green tests still hide races — start gates, stress loops, <code>@Contended</code>, <code>jcstress</code>, and a review checklist</h2>
<p class="lead">A concurrent bug that passes every unit test on your laptop and in CI can still corrupt money, oversell inventory, or hang a backend server on its first busy morning in production. Testing multithreaded Java code requires deliberately forcing threads to collide on the exact nanosecond, letting HotSpot's JIT compiler optimize the code the way production does, measuring cache-line traffic, and checking memory-model invariants. By the end of this lesson you will build reusable start-gate stress harnesses, explain why even a <code>CountDownLatch</code> gate can miss a 2-nanosecond race, prove how <code>@Contended</code> and <code>-XX:-RestrictContended</code> work inside JDK 21, read an OpenJDK <code>jcstress</code> test, and review concurrency pull requests with a concrete checklist.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Debugging 8.1 — Race conditions</a> showed HTTP/DB check-then-act races, lost updates, single-packet attacks, and <code>synchronized</code> + <code>@Transactional</code> traps; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">OS 5.1 — Reproducible race conditions</a> demonstrated <code>counter++</code> in C, Java, and Node and why single-core execution or <code>-O2</code> hides it; and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">OS 4.6 — False sharing</a> covered CPU cache lines, MESI coherence, 64 B vs 128 B lines on Apple Silicon, and an <code>AtomicLongArray</code> exercise. <strong>We do not repeat those demos here</strong> — this lesson focuses strictly on JVM-level concurrency testing: why green tests lie (including silent worker exceptions and JIT loop hoisting), three-latch and spin start gates, quantitative stress loops, HotSpot's <code>@jdk.internal.vm.annotation.Contended</code> from OpenJDK 21 source, OpenJDK <code>jcstress</code>, and a practical Java concurrency PR checklist.</p></div>

<h3>1. Why green tests still hide races — and why Java behaves differently from Node.js</h3>
<p>Picture a single-lane toll booth at the exit of a parking garage. If eight cars leave their parking spots one by one — each waiting a few seconds for its engine to warm up and reach the gate — they arrive spaced apart and never collide. A broken traffic light looks completely fine. Now line all eight cars up bumper-to-bumper behind a starting barrier and drop the barrier at the exact same millisecond: they smash straight into the toll booth together.</p>

<p>Most concurrency unit tests fail to find bugs for the exact same reason: they never force real overlap. On the JVM, four separate traps turn broken concurrent code into reassuring green checkmarks in JUnit (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-1-junit5">Spring Boot 11.1</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trap 1</span><span class="lz-t">Sequential tests</span><span class="lz-d">Calling a class 1,000 times from one test thread checks business logic, not thread safety — zero interleavings ever happen.</span></div>
<div class="lz-step"><span class="lz-k">Trap 2</span><span class="lz-t">Thread start latency</span><span class="lz-d">Starting an OS thread takes tens of microseconds, while a check-then-act in RAM takes nanoseconds. Thread 0 finishes before Thread 1 even runs.</span></div>
<div class="lz-step"><span class="lz-k">Trap 3</span><span class="lz-t">Silent worker errors</span><span class="lz-d">An <code>AssertionError</code> thrown inside a spawned worker thread kills that worker, NOT the JUnit main thread — the test reports GREEN!</span></div>
<div class="lz-step"><span class="lz-k">Trap 4</span><span class="lz-t">Cold vs warm JIT</span><span class="lz-d">Short tests may finish before HotSpot JIT compiles a hot loop (e.g. via On-Stack Replacement, OSR), reading fields from memory each iteration. Warm production loops get JIT-compiled, and under default HotSpot settings the JIT can legally hoist non-volatile reads into a register.</span></div>
</div>

<p><strong>Coming from Node.js:</strong> on a Node.js backend like Express, your JavaScript runs on a single event-loop thread. A synchronous in-memory check like <code>if (remaining &gt; 0) { remaining--; return true; }</code> has <em>zero</em> data race in Node because no other request can preempt those two lines until an <code>await</code> yields control. On the JVM, eight HTTP handler threads execute Java bytecode simultaneously on eight physical CPU cores, and HotSpot's JIT compiler plus CPU store buffers may reorder plain reads and writes (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Lesson 8.2</a>). Two lines of plain Java with no I/O and no <code>await</code> can fail catastrophically.</p>

<p><strong>Run it step by step (Demo 1):</strong> take a tiny broken quota gate for our capstone cache server <strong>CTCache</strong> — <code>NaiveQuotaGate</code> allows only <code>limit = 1</code> permit, using an unsynchronized <code>if (remaining &gt; 0) { remaining--; return true; }</code>. Run five tests against the exact same buggy class on JDK 21: (1) sequential loop, (2) naive threads with no start gate, (3) a 1-shot <code>CountDownLatch</code> start gate, (4) a <code>ready</code> latch paired with a <code>volatile</code> spin gate using <code>Thread.onSpinWait()</code>, and (5) an unhandled vs captured worker <code>AssertionError</code>.</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</span>
static final class NaiveQuotaGate {
    private int remaining;
    NaiveQuotaGate(int limit) { this.remaining = limit; }

    boolean tryAcquire() {
        if (remaining &gt; 0) {
            remaining--;
            return true;
        }
        return false;
    }
}

<span class="tok-comment">// Mode 4: ready latch + volatile spin gate — keeps all 8 threads ON-CPU until the flag flips</span>
CountDownLatch ready = new CountDownLatch(threads);
final class GoFlag { volatile boolean open; }
GoFlag flag = new GoFlag();
CountDownLatch done = new CountDownLatch(threads);
for (int i = 0; i &lt; threads; i++) {
    pool.execute(() -&gt; {
        ready.countDown();
        while (!flag.open) Thread.onSpinWait();
        if (gate.tryAcquire()) granted.incrementAndGet();
        done.countDown();
    });
}
ready.await();
flag.open = true; <span class="tok-comment">// all 8 CPU cores observe the flip within nanoseconds</span>
done.await();</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run; failure counts vary from run to run on your machine):</p>
<div class="out">1) Sequential unit test (200 rounds x 8 calls):      failed=  0/200 (GREEN)
2) Naive threads, NO start gate (200 rounds):        failed=  0/200, maxGranted=1
3) CountDownLatch start gate, 1-shot (200 rounds):   failed=  0/200, maxGranted=1
4) Ready latch + volatile spin gate (200 rounds):    failed=170/200, maxGranted=8
5a) Worker threw AssertionError -&gt; main thread still GREEN (failure lost!)
5b) Capturing worker Throwable on main -&gt; CAUGHT: java.lang.AssertionError: expected 1 permit, got 3</div>

<p>Pause and study lines 2, 3, and 4 — this single output separates a junior from a senior Java backend engineer:</p>
<ul>
  <li><strong>Line 2 (<code>0/200</code>):</strong> spawning 8 threads inside a <code>for</code> loop did not catch the bug <em>once</em> in 200 rounds! Creating thread 1 takes microseconds, so thread 0 enters and exits <code>tryAcquire()</code> long before thread 1 wakes up.</li>
  <li><strong>Line 3 (<code>0/200</code> — the surprise!):</strong> even a 3-latch <code>CountDownLatch</code> gate missed a <strong>single-shot</strong> ~2-nanosecond check-then-act in all 200 rounds of this run! A <strong>plausible hypothesis</strong> is that threads parked in <code>start.await()</code> must be woken via sequential <code>LockSupport.unpark()</code> calls inside AQS and rescheduled by the OS kernel — whereas mode 4 keeps threads spinning on-CPU without parking — so unpark serialization and OS scheduler wake-up latency stagger thread entry past the tiny critical section. <strong>Note:</strong> this is a single measurement, not a universal law — depending on CPU load and scheduler timing, <code>CountDownLatch</code> can still catch some rounds on another run or machine.</li>
  <li><strong>Line 4 (<code>170/200, maxGranted=8</code>):</strong> the moment workers spin <em>on-CPU</em> via <code>while (!flag.open) Thread.onSpinWait()</code> (avoiding parking and OS wake-up delay) and main flips <code>flag.open = true</code>, the exact same buggy class fails <strong>170 out of 200 rounds</strong> — and in the worst rounds <strong>all 8 threads</strong> grab the 1 permit simultaneously!</li>
</ul>

<div class="callout warn"><p><strong>When NOT to use a spin gate:</strong> only spin when <code>threads &lt;= available CPU cores</code> (e.g. 8 threads on a 10-core laptop). If you spin with more threads than cores — such as 8 spinning workers on a 2-vCPU CI runner — the workers starve each other for CPU time and can even starve the main thread trying to flip <code>flag.open = true</code>, making your test crawl, time out, or appear to hang. On small CI runners or whenever the critical section runs for microseconds+, prefer blocking barriers like <code>CountDownLatch</code> or <code>CyclicBarrier</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>assertEquals</code> inside a worker thread silently turns failures green.</strong> JUnit only marks a test failed when the <em>test runner thread</em> catches a <code>Throwable</code>. When a worker thread started via <code>new Thread(...)</code> or <code>executor.execute(...)</code> throws an <code>AssertionError</code>, HotSpot hands it to the worker's <code>UncaughtExceptionHandler</code> (printing to <code>stderr</code>) and terminates only that worker; <code>join()</code> returns normally and JUnit reports a green build! Even with <code>executor.submit(...)</code>, the exception sits inside the returned <code>Future</code> until you call <code>future.get()</code>. Always collect every worker <code>Throwable</code> into a thread-safe queue or <code>AtomicReference&lt;Throwable&gt;</code> and rethrow it on the main test thread.</p></div>

<h3>2. Start gates with <code>CountDownLatch</code> and quantitative stress loops</h3>
<p>When a critical section runs repeatedly inside a burst (or involves map lookups, allocations, or locks that span microseconds rather than a single 2-nanosecond integer read), the classic <strong>three-latch <code>CountDownLatch</code> harness</strong> is cleaner and far friendlier to CPU usage than spinning — and it is the standard pattern in Java test suites and Doug Lea's own Javadoc.</p>

<p>Before writing the harness, inspect the real JDK 21 implementation in <code>ngu-canh/jdk-src/CountDownLatch.java</code> (lines 160–186 and Javadoc lines 145–150):</p>
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/CountDownLatch.java (OpenJDK 21.0.9, lines 160-186)</span>
private static final class Sync extends AbstractQueuedSynchronizer {
    Sync(int count) { setState(count); }

    protected int tryAcquireShared(int acquires) {
        return (getState() == 0) ? 1 : -1;
    }

    protected boolean tryReleaseShared(int releases) {
        for (;;) {
            int c = getState();
            if (c == 0) return false;
            int nextc = c - 1;
            if (compareAndSetState(c, nextc))
                return nextc == 0; <span class="tok-comment">// wakes all waiting threads when count hits 0</span>
        }
    }
}</code></pre>
<p>Notice two essential guarantees from <code>CountDownLatch.java</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">Lesson 9.4</a>):</p>
<ol>
  <li><strong>Shared AQS release:</strong> when <code>start.countDown()</code> transitions AQS <code>state</code> from <code>1</code> to <code>0</code> via CAS, AQS triggers shared release across every thread parked in <code>start.await()</code>.</li>
  <li><strong>Memory visibility (happens-before):</strong> as documented in lines 145–150 of <code>CountDownLatch.java</code>, all writes in a thread prior to <code>countDown()</code> <em>happen-before</em> actions following a successful return from <code>await()</code> in another thread. That means fresh test state initialized on the main thread before <code>start.countDown()</code> is safely visible to all workers, and all worker results written before <code>done.countDown()</code> are safely visible to the main thread after <code>done.await()</code> — with zero extra locking!</li>
</ol>

<p><strong>What if you use only ONE <code>CountDownLatch(1)</code> without a <code>ready</code> latch?</strong> If the main thread calls <code>start.countDown()</code> right after submitting tasks to the pool, the latch may already hit <code>0</code> while workers 4–7 are still queued or waking up from thread creation — turning your start gate into a staggered start again. Using <strong>three latches</strong> solves this cleanly:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fresh state per round</div><div class="lz-nsub">Allocate a brand-new subject under test and fresh latches each round so round N never leaks state into round N+1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>ready</code> latch (count = N)</div><div class="lz-nsub">Every worker calls <code>ready.countDown()</code> right before blocking on <code>start.await()</code>. Main waits on <code>ready.await(5, SECONDS)</code> so all N workers are guaranteed on the starting line.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>start</code> latch (count = 1)</div><div class="lz-nsub">Main fires <code>start.countDown()</code> (the starting pistol) to release all N workers into the stress burst simultaneously.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>done</code> latch (count = N) + timeout + error capture</div><div class="lz-nsub">Workers catch <code>Throwable</code> into a <code>ConcurrentLinkedQueue</code> and call <code>done.countDown()</code> in <code>finally</code>. Main calls <code>done.await(5, SECONDS)</code> so a deadlock fails fast instead of hanging CI forever.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Assert invariants &amp; report statistics</div><div class="lz-nsub">Check domain invariants (exact permits granted, non-negative remaining balance) and report <code>failed / rounds (%)</code> plus worst-case overshoot as before/after proof.</div></div></div>
</div>

<p><strong>Reusable gates across rounds — <code>CyclicBarrier</code> and <code>Phaser</code>:</strong> a <code>CountDownLatch</code> is one-shot (once its count hits <code>0</code>, you must allocate a new instance for the next round). If you want to reuse the <em>same</em> gate across hundreds of stress rounds without re-allocating latches, use <strong><code>CyclicBarrier(N)</code></strong>: every worker calls <code>barrier.await()</code>, the barrier trips once all <code>N</code> parties arrive (optionally running a barrier action between rounds), and automatically resets for the next round. When the number of participating threads changes dynamically across phases, <strong><code>Phaser</code></strong> generalizes <code>CyclicBarrier</code> with dynamic registration and deregistration.</p>

<p><strong>Run it step by step (Demo 2):</strong> run our reusable 3-latch stress harness across <code>8 threads × 250 calls</code>, <code>200 rounds</code>, competing for <code>1,000</code> tokens per round on three implementations: <code>PlainBucket</code> (plain <code>int</code>), <code>VolatileBucket</code> (<code>volatile int</code> — testing the classic misconception "just add <code>volatile</code>!"), and <code>CasBucket</code> (<code>AtomicInteger.compareAndSet</code> loop from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">Lesson 8.5</a>).</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</span>
CountDownLatch ready = new CountDownLatch(threads);
CountDownLatch start = new CountDownLatch(1);
CountDownLatch done  = new CountDownLatch(threads);

for (int i = 0; i &lt; threads; i++) {
    pool.execute(() -&gt; {
        ready.countDown();
        try {
            start.await();
            for (int c = 0; c &lt; callsPerThread; c++) {
                if (bucket.take()) taken.incrementAndGet();
            }
        } catch (Throwable t) {
            errors.add(t);
        } finally {
            done.countDown();
        }
    });
}
if (!ready.await(5, TimeUnit.SECONDS)) throw new AssertionError("Workers did not reach ready gate");
start.countDown();
if (!done.await(5, TimeUnit.SECONDS))  throw new AssertionError("Timeout — possible deadlock!");</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run):</p>
<div class="out">Stress config: 8 threads x 250 calls, 200 rounds, limit=1000
PlainBucket     | rounds=200 | failed= 16 (  8.0%) | maxTaken=1185 (limit=1000) | negRem=  0 | 25 ms
VolatileBucket  | rounds=200 | failed= 25 ( 12.5%) | maxTaken=1953 (limit=1000) | negRem=  3 | 21 ms
CasBucket       | rounds=200 | failed=  0 (  0.0%) | maxTaken=1000 (limit=1000) | negRem=  0 | 18 ms</div>

<p>Look at what that 200-round report actually proves — and what it does <em>not</em> prove:</p>
<ul>
  <li>Both <code>PlainBucket</code> (<strong>16/200 failed, 8.0%</strong>, issuing up to <strong>1,185 tokens</strong>) and <code>VolatileBucket</code> (<strong>25/200 failed, 12.5%</strong>, issuing up to <strong>1,953 tokens</strong> and driving <code>remaining</code> negative in 3 rounds) broke the invariant badly. <strong><code>volatile</code> guarantees visibility, NEVER atomicity of a compound check-then-act</strong> — adding <code>volatile</code> did not save <code>TokenBucket</code> at all.</li>
  <li><code>CasBucket</code> passed <strong>200/200 rounds (0.0% failures)</strong>, never exceeded 1,000, and never went negative.</li>
  <li><strong>Statistical caution:</strong> do <em>not</em> read the gap between 8.0% and 12.5% (or the 25 / 21 / 18 ms totals) as a general rule that <code>VolatileBucket</code> "fails more often" or that <code>CasBucket</code> "runs faster". Those numbers come from a single 200-round run where a few milliseconds are pure scheduling and warm-up noise; comparing rates or throughput rigorously requires repeated trials or JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>).</li>
</ul>

<h4>Why tests pass in debug/interpreter mode yet hang in production: JIT loop hoisting</h4>
<p>There is a second dimension to concurrency testing that exists specifically because Java has a JIT compiler. Suppose a background worker polls a plain non-volatile flag <code>while (!plainStop) n++;</code> while the main thread sets <code>plainStop = true</code> after 50 ms. Under the Java Memory Model (JLS §17.4), because there is no happens-before edge between the main thread's write and the worker's read, HotSpot's JIT compiler (typically after On-Stack Replacement, OSR-compiling a hot loop) is <strong>100% legally permitted</strong> to hoist the read of <code>plainStop</code> out of the loop — transforming <code>while (!plainStop) n++;</code> into <code>if (!plainStop) while (true) n++;</code>!</p>

<p><strong>Run it step by step (Demo 3):</strong> run the <em>exact same Java file</em> twice — first with <code>-Xint</code> (pure interpreter, mimicking a cold short test or heavy debugger), and second with default HotSpot tiered JIT (mimicking production). <em>Note:</em> here we compare <code>-Xint</code> vs default tiered JIT; we have not separately measured C1-only (<code>-XX:TieredStopAtLevel=1</code>) — you will test that yourself in Practice step 3:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java</span>
static boolean plainStop = false;
static volatile boolean volatileStop = false;

Thread worker = new Thread(() -&gt; {
    long n = 0;
    if (useVolatile) {
        while (!volatileStop) n++;
    } else {
        while (!plainStop) n++; <span class="tok-comment">// JIT (observed under default config) hoists plainStop out of the loop!</span>
    }
    iterations[0] = n;
}, "poller-" + label);
worker.setDaemon(true);</code></pre>

<pre><code class="language-bash">java -Xint chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java "-Xint (interpreter)"
java chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java "default (C1/C2 JIT)"</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run):</p>
<div class="out">=== Mode: -Xint (interpreter) ===
plainStop      -&gt; STOPPED cleanly in 61 ms (iterations=12,116,496)
volatileStop   -&gt; STOPPED cleanly in 59 ms (iterations=11,906,418)
=== Mode: default (C1/C2 JIT) ===
plainStop      -&gt; HUNG (worker still alive after 464 ms; JIT hoisted plain field read)
volatileStop   -&gt; STOPPED cleanly in 53 ms (iterations=91,642,001)</div>

<p>Look at that contrast: under <code>-Xint</code>, the broken <code>plainStop</code> code stops cleanly in 61 ms and passes every test. Under default JIT settings (once the hot loop is JIT/OSR-compiled), the <em>exact same bytecode</em> hangs forever until our 400 ms watchdog kills it — whereas <code>volatileStop</code> executes <strong>91.6 million iterations</strong> and still stops immediately at 53 ms. This is why a visibility bug that "never happens when I step through in IntelliJ" can freeze a production pod after 10 minutes of warm-up.</p>

<h3>3. False sharing on the JVM and <code>@Contended</code> from OpenJDK 21 source</h3>
<p>Imagine two chefs standing side by side at a single tiny cutting board. Chef A only chops carrots on the left half; Chef B only chops onions on the right half. They never touch each other's ingredients — yet every time Chef A lifts the board to tilt carrots into a pan, Chef B has to stop and wait for the board to come back. That is <strong>false sharing</strong> (cache-line ping-pong — introduced at the OS/C level in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">OS 4.6</a>): two threads modify completely unrelated fields that happen to sit on the same hardware cache line.</p>

<p>Inside HotSpot JDK 21, how does the JVM itself fight false sharing? First inspect HotSpot's actual runtime flags and your CPU cache line size (saved in <code>04a-contended-flags.txt</code>):</p>
<pre><code class="language-bash">java -XX:+UnlockDiagnosticVMOptions -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -iE "Contended|CacheLine"
sysctl hw.cachelinesize hw.ncpu</code></pre>
<div class="out">     intx ContendedPaddingWidth                    = 128                                       {product} {default}
     bool EnableContended                          = true                                      {product} {default}
     bool RestrictContended                        = true                                      {product} {default}
hw.cachelinesize: 128
hw.ncpu: 10</div>

<p>Three HotSpot facts jump straight off that screen:</p>
<ol>
  <li><strong><code>ContendedPaddingWidth = 128</code> bytes by default</strong> (not 64 bytes!) — both because Apple Silicon uses 128-byte coherence lines (<code>hw.cachelinesize: 128</code>) and because many x86 server CPUs prefetch adjacent 64-byte cache-line pairs together.</li>
  <li><strong><code>EnableContended = true</code></strong> — HotSpot actively respects <code>@jdk.internal.vm.annotation.Contended</code> when laying out object fields in memory.</li>
  <li><strong><code>RestrictContended = true</code></strong> — by default, HotSpot applies <code>@Contended</code> <strong>ONLY to classes loaded by trusted JDK class loaders</strong> (boot/platform classloaders, NOT application/classpath loaders). If your own application class adds <code>@Contended</code> without passing <code>-XX:-RestrictContended</code>, HotSpot <strong>silently ignores it</strong>!</li>
</ol>

<h4>Where OpenJDK 21 itself uses <code>@Contended</code> (and a JDK 21 change in <code>Thread.java</code>)</h4>
<p>Check the real OpenJDK 21.0.9 source files right inside <code>ngu-canh/jdk-src/</code>:</p>
<ul>
  <li><strong><code>Striped64.java</code> (line 124)</strong> — backing <code>LongAdder</code> and <code>LongAccumulator</code>: <code>@jdk.internal.vm.annotation.Contended static final class Cell { volatile long value; ... }</code>. When put on the <em>class</em>, HotSpot pads around the entire object so adjacent <code>Cell</code> instances in heap memory never share a cache line.</li>
  <li><strong><code>ConcurrentHashMap.java</code> (line 2565)</strong> — distributed size counting (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">Lesson 3.4</a>): <code>@jdk.internal.vm.annotation.Contended static final class CounterCell { volatile long value; ... }</code>.</li>
  <li><strong><code>ForkJoinPool.java</code> (lines 1056–1065 and 1520–1523)</strong> — demonstrates <strong>contention groups</strong> via the annotation's string tag:
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ForkJoinPool.java (OpenJDK 21.0.9, lines 1520-1523)</span>
@jdk.internal.vm.annotation.Contended("fjpctl") // segregate
volatile long ctl;                   // main pool control
@jdk.internal.vm.annotation.Contended("fjpctl") // colocate
int parallelism;                     // target number of workers</code></pre>
    Fields sharing the <em>same</em> group tag (<code>"fjpctl"</code>) are packed <strong>together</strong> on the same cache line (because threads that read <code>ctl</code> usually also read <code>parallelism</code>), while 128-byte padding isolates that pair from all other fields in <code>ForkJoinPool</code>! As Doug Lea warns in <code>ForkJoinPool.java</code> lines 750–766, isolating <em>too many</em> fields increases normal cache misses and heap footprint, slowing down less-contended apps.</li>
  <li><strong>JDK 21 observation — <code>Thread.java</code> (lines 2949–2956):</strong> older JDK 8–18 blog posts often cite <code>Thread.threadLocalRandomSeed</code> as an example of <code>@Contended("tlr")</code>. Open <code>ngu-canh/jdk-src/Thread.java</code> lines 2949–2956 on JDK 21 and verify: <strong><code>@Contended</code> is no longer present on <code>threadLocalRandomSeed</code>, <code>threadLocalRandomProbe</code>, or <code>threadLocalRandomSecondarySeed</code>.</strong> That change may relate to per-<code>Thread</code> memory footprint trade-offs — and it is a good reminder to verify JDK internals against the source of your target JDK rather than older articles.</li>
</ul>

<p><strong>Reading HotSpot object layout:</strong> every Java object on the heap begins with an <strong>object header</strong> (typically 12 bytes with compressed class pointers, or 16 bytes otherwise, storing lock/GC metadata and the class pointer), followed by its instance fields. A <code>long</code> field occupies 8 bytes, so in <code>AdjacentCounters</code> the header plus four <code>long</code>s take at most 16 + 32 = 48 bytes — fitting easily inside a single 128-byte cache line:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">AdjacentCounters (no padding)</span><span class="lz-v">[12B/16B header][<code>a</code> 8B][<code>b</code> 8B][<code>c</code> 8B][<code>d</code> 8B] → all four <code>volatile long</code>s fit inside ONE 128B cache line. Every core write invalidates the other 3 cores!</span></div>
<div class="lz-layer"><span class="lz-k">@Contended (default RestrictContended=true)</span><span class="lz-v">HotSpot ignores the annotation on user classes → exact same packed layout as <code>AdjacentCounters</code>, zero speedup!</span></div>
<div class="lz-layer"><span class="lz-k">@Contended + -XX:-RestrictContended</span><span class="lz-v">[header][128B pad][<code>a</code> 8B][128B pad][<code>b</code> 8B][128B pad][<code>c</code> 8B][128B pad][<code>d</code> 8B][128B pad] → each field owns its own cache line; zero coherence ping-pong.</span></div>
</div>

<p><strong>Run it step by step (Demo 4):</strong> measure four threads each writing 80,000,000 times to their own dedicated <code>volatile long</code> field inside one object — first WITHOUT <code>-XX:-RestrictContended</code>, then WITH <code>-XX:-RestrictContended</code> — alongside an illustrative manually padded class where <strong>15 padding <code>long</code>s (15 × 8 B = 120 B) + 1 <code>volatile long</code> (8 B) = 128 bytes</strong> of spacing between counters. Finally, compare a shared logical counter using <code>AtomicLong</code> vs <code>LongAdder</code> (whose internal <code>Striped64.Cell</code> gets <code>@Contended</code> automatically because it is loaded by the JDK bootstrap classloader).</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java</span>
static final class AdjacentCounters {
    volatile long a, b, c, d;
}

static final class ContendedCounters {
    @Contended volatile long a;
    @Contended volatile long b;
    @Contended volatile long c;
    @Contended volatile long d;
}

static final class ManualPaddedCounters {
    volatile long a;
    long p1a, p1b, p1c, p1d, p1e, p1f, p1g, p1h, p1i, p1j, p1k, p1l, p1m, p1n, p1o;
    volatile long b;
    long p2a, p2b, p2c, p2d, p2e, p2f, p2g, p2h, p2i, p2j, p2k, p2l, p2m, p2n, p2o;
    volatile long c;
    long p3a, p3b, p3c, p3d, p3e, p3f, p3g, p3h, p3i, p3j, p3k, p3l, p3m, p3n, p3o;
    volatile long d;
}</code></pre>

<pre><code class="language-bash">java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java "WITHOUT -XX:-RestrictContended"

java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java "WITH -XX:-RestrictContended"</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — 1 warm-up + 3 timed runs):</p>
<div class="out">=== FalseSharingContended (WITHOUT -XX:-RestrictContended, 4 threads x 80,000,000 ops) ===
Adjacent volatile fields       | runs:  223,  287,  252 ms | best:  223 ms
@Contended volatile fields     | runs:  240,  299,  292 ms | best:  240 ms
Manual 128B padded fields      | runs:   29,   26,   26 ms | best:   26 ms
=== FalseSharingContended (WITH -XX:-RestrictContended, 4 threads x 80,000,000 ops) ===
Adjacent volatile fields       | runs:  262,  258,  267 ms | best:  258 ms
@Contended volatile fields     | runs:   29,   26,   26 ms | best:   26 ms
Manual 128B padded fields      | runs:   28,   26,   26 ms | best:   26 ms
--- Shared logical counter (4 threads x 20,000,000 increments) ---
AtomicLong (1 shared line)     | runs: 2552, 2790, 2764 ms | best: 2552 ms
LongAdder (@Contended Cells)   | runs:  162,  148,  147 ms | best:  147 ms</div>

<p>Those measurements are crystal clear:</p>
<ul>
  <li>Without <code>-XX:-RestrictContended</code>, <code>@Contended</code> took <strong>240 ms</strong> — completely ignored, identical to adjacent fields (223 ms)!</li>
  <li>The instant you add <code>-XX:-RestrictContended</code>, <code>@Contended</code> plunges from <strong>240 ms to 26 ms</strong> (nearly 10× faster). Note that <code>ManualPaddedCounters</code> also hit 26 ms here only because HotSpot happened to preserve a favorable field layout on this JDK build — placing all padding <code>long</code>s in a single class is <em>not</em> a guaranteed portable baseline, because HotSpot is allowed to reorder fields within the same class.</li>
  <li>And for a shared logical counter, JDK's built-in <code>LongAdder</code> drops from <strong>2,552 ms</strong> (<code>AtomicLong</code>) down to <strong>147 ms</strong> (~17× faster) <em>without</em> needing <code>--add-exports</code> or <code>-XX:-RestrictContended</code>, because <code>Striped64.Cell</code> is loaded by the JDK bootstrap classloader!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>@Contended</code> in application code without checking flags or real bottlenecks.</strong> First, <code>jdk.internal.vm.annotation.Contended</code> is an internal JDK API: compiling against it requires <code>--add-exports</code> and activating it requires <code>-XX:-RestrictContended</code> — without that JVM flag, HotSpot silently drops the padding with zero warning. Second, HotSpot can reorder fields inside a single class, so single-class manual padding like <code>ManualPaddedCounters</code> in Demo 4 only worked by luck of this JDK's field layout (production libraries like Disruptor or Netty separate padding across a superclass hierarchy so HotSpot lays out parent fields before child fields). In everyday backend services, reach for remedies in this order: (1) accumulate in a local variable and publish once, (2) use JDK's <code>LongAdder</code> / <code>ConcurrentHashMap</code>, and (3) only pad manually or enable <code>@Contended</code> after profiling proves cache-line contention.</p></div>

<h3>4. What <code>jcstress</code> is — testing the Java Memory Model itself</h3>
<p>Suppose you wrote a lock-free cache publication pattern or a custom double-checked locking singleton (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Lesson 8.2</a>). You run our 3-latch stress harness for 5,000 rounds and get <code>0/5,000</code> failures. Is your code JMM-safe? <strong>Not necessarily!</strong></p>

<p>Your hand-written stress loop runs inside <em>one</em> JVM process, with <em>one</em> set of JIT flags, on <em>one</em> CPU architecture. Subtle memory-model bugs — such as <strong>Store Buffering</strong> (Thread 1 writes <code>x = 1</code> then reads <code>y</code>; Thread 2 writes <code>y = 1</code> then reads <code>x</code>; can both read <code>0</code>?), <strong>unsafe publication</strong> of a non-final field, or a missing memory barrier on ARM64 vs x86 — may only appear under specific C1/C2 compilation tiers, specific CPU core placements, or one time in ten million executions.</p>

<p>Think of a normal stress test as driving a car fast on a highway, whereas <strong>OpenJDK <code>jcstress</code> (Java Concurrency Stress)</strong> is a dedicated aerospace wind tunnel and earthquake shake table. Created within OpenJDK Code Tools, <code>jcstress</code> is a specialized testing harness designed to verify JVM, JDK library, and user lock-free code against the Java Memory Model:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Define State &amp; Actors</span><span class="lz-d">You write a tiny test class annotated with <code>@JCStressTest</code>, <code>@State</code>, and two or more <code>@Actor</code> methods (plus an optional <code>@Arbiter</code> that runs after all actors finish).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Declare Outcomes</span><span class="lz-d">Each possible result tuple (e.g. <code>"0, 0"</code>, <code>"1, 1"</code>) is tagged as <code>ACCEPTABLE</code>, <code>ACCEPTABLE_INTERESTING</code> (rare legal JMM reordering), or <code>FORBIDDEN</code> (bug!).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fork JVM matrix</span><span class="lz-d">Depending on version and profile/configuration, <code>jcstress</code> typically forks multiple JVMs across compilation modes (interpreter, C1, C2) and varying VM options, running millions of tightly aligned state objects with varied memory strides and scheduling setups.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Histogram &amp; Verdict</span><span class="lz-d">It aggregates every observed outcome count into an HTML/console report. Even 1 observation out of 50,000,000 of a <code>FORBIDDEN</code> outcome fails the suite immediately.</span></div>
</div>

<p>Below is a classic <code>jcstress</code> test checking a plain vs <code>volatile</code> publication race (<strong>note:</strong> to run <code>StoreBufferingTest</code>, generate a project using the official <code>jcstress</code> Maven archetype, which bundles <code>jcstress-core</code> and its annotation processor into a runnable JAR — it cannot be run directly via plain <code>java File.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative OpenJDK jcstress test (run via jcstress Maven archetype — not run here)</span>
import org.openjdk.jcstress.annotations.*;
import org.openjdk.jcstress.infra.results.II_Result;

@JCStressTest
@Outcome(id = "0, 0", expect = Expect.ACCEPTABLE_INTERESTING, desc = "Both missed each other's write (store buffering / reordering)")
@Outcome(id = "0, 1", expect = Expect.ACCEPTABLE, desc = "Actor 2 ran before Actor 1's write became visible")
@Outcome(id = "1, 0", expect = Expect.ACCEPTABLE, desc = "Actor 1 ran before Actor 2's write became visible")
@Outcome(id = "1, 1", expect = Expect.ACCEPTABLE, desc = "Both saw each other's write")
@State
public class StoreBufferingTest {
    int x, y; <span class="tok-comment">// Change to 'volatile int x, y;' and "0, 0" becomes FORBIDDEN under JMM!</span>

    @Actor
    public void actor1(II_Result r) {
        x = 1;
        r.r1 = y;
    }

    @Actor
    public void actor2(II_Result r) {
        y = 1;
        r.r2 = x;
    }
}</code></pre>

<p><strong>Unpacking <code>"0, 0"</code>, <code>ACCEPTABLE_INTERESTING</code>, and store buffering:</strong> why can both actors read <code>0</code> when <code>x</code> and <code>y</code> are plain <code>int</code>s? Each CPU core places writes (<code>x = 1</code>, <code>y = 1</code>) in its local <em>store buffer</em> before flushing them to shared cache, so the subsequent read of the other variable can execute first from cache and still see <code>0</code> (and the JIT may also reorder independent write-then-read operations on plain variables). Under the Java Memory Model (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Lesson 8.2</a>), plain <code>int x, y</code> carry no synchronization order, so <code>"0, 0"</code> is <em>legally permitted</em> — hence <code>Expect.ACCEPTABLE_INTERESTING</code> (legal, rare, and interesting because it proves hardware/compiler reordering actually occurred). Once you declare <code>volatile int x, y</code>, every volatile read and write joins a single global synchronization order (<strong>sequential consistency</strong> for volatile actions, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Lesson 8.2</a>): one write must precede the other in that total order, so at least one actor <em>must</em> observe <code>1</code> — making <code>"0, 0"</code> strictly <code>FORBIDDEN</code>.</p>

<p>Notice how cleanly each concurrency tool fits a distinct job — never use a hammer when you need a microscope:</p>
<table>
<thead>
<tr><th>Tool</th><th>Primary question it answers</th><th>Estimated runtime</th><th>When to use it</th></tr>
</thead>
<tbody>
<tr><td><strong>JUnit 5 unit test</strong></td><td>Does single-threaded business logic work?</td><td>Est. milliseconds</td><td>Every class and every PR</td></tr>
<tr><td><strong>3-latch / spin stress loop</strong></td><td>Do high-level invariants hold under real concurrent collisions?</td><td>Est. 50 ms – 3 s</td><td>Caches, rate limiters, pools, state machines in CI</td></tr>
<tr><td><strong>OpenJDK <code>jcstress</code></strong></td><td>Is a lock-free / JMM / <code>VarHandle</code> algorithm free of forbidden reorderings?</td><td>Est. minutes (varies by profile &amp; JVM forks)</td><td>Custom lock-free data structures, concurrent libraries, JVM/JMM studies</td></tr>
<tr><td><strong>OpenJDK JMH</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>)</td><td>How fast is throughput/latency after warm-up and dead-code prevention?</td><td>Est. minutes (varies by fork/warmup config)</td><td>Performance benchmarks (including false-sharing verification)</td></tr>
</tbody>
</table>

<h3>5. Concurrency code review checklist — and proving a hidden bug in CTCache</h3>
<p>Testing can only prove the <em>presence</em> of races, never their complete absence. That is why senior teams pair stress tests with a disciplined concurrency PR review checklist. Use these six groups whenever you review a PR that touches threads, caches, pools, or shared beans:</p>

<ol>
  <li><strong>Shared mutable state &amp; safe publication:</strong> Is every field shared across threads either immutable (<code>final</code> + immutable target), guarded by a documented lock, <code>volatile</code> (single-variable status flag), or an atomic type? Is any object published to another thread before its constructor finishes (escaping <code>this</code>)?</li>
  <li><strong>Compound actions on thread-safe collections:</strong> Does the code chain two calls on a <code>ConcurrentHashMap</code> or <code>AtomicInteger</code> — such as <code>if (!map.containsKey(k)) map.put(k, v)</code> or <code>if (map.size() &lt; max) map.put(k, v)</code>? Individual methods being thread-safe does <strong>not</strong> make their combination atomic! Replace with <code>compute</code> / <code>putIfAbsent</code> / CAS reservation / lock.</li>
  <li><strong>Lock scope, lock object &amp; ordering:</strong> Are locks private <code>final</code> objects (never <code>synchronized</code> on <code>this</code>, <code>String</code> literals, or boxed <code>Integer</code>)? Is slow I/O, HTTP, or DB work kept outside locks? If acquiring two locks, is there a global lock order (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Lesson 10.1</a>)?</li>
  <li><strong>Liveness, pools &amp; virtual threads:</strong> Are thread pools bounded (no unbounded <code>Executors.newFixedThreadPool</code> queue on untrusted load)? Could outer tasks block waiting on inner tasks in the <em>same</em> pool? On JDK 21 virtual threads, are there any blocking calls inside <code>synchronized</code> (pinning before JDK 24)?</li>
  <li><strong>Exceptions &amp; interruption:</strong> Does every <code>catch (InterruptedException e)</code> restore <code>Thread.currentThread().interrupt()</code> or exit cleanly? Are exceptions inside <code>ExecutorService.submit()</code> observed via <code>Future.get()</code> or logged via an <code>UncaughtExceptionHandler</code>?</li>
  <li><strong>Testability &amp; hot-path contention:</strong> Do concurrent tests use start gates, timeouts, worker exception propagation, and invariant assertions (never <code>Thread.sleep(500)</code> guesses)? On high-throughput counters, are we using <code>LongAdder</code> or local accumulation instead of hammering one shared cache line?</li>
</ol>

<p><strong>Run it step by step (Demo 5 — CTCache compound-race check):</strong> checklist item #2 catches one of the most common bugs in real Java codebases: a developer swaps <code>HashMap</code> for <code>ConcurrentHashMap</code> and believes their bounded cache is now thread-safe. Look at <code>BuggyBoundedCache.putIfRoom</code>: it checks <code>map.size() &lt; maxEntries</code> and then calls <code>map.putIfAbsent(key, value)</code>. Between those two lines, up to <code>N - 1</code> other concurrent threads can pass the same <code>size() &lt; maxEntries</code> check! That does not grow unboundedly to <code>OutOfMemoryError</code> — once <code>map.size() &gt;= maxEntries</code>, further calls stop entering — so the overshoot is bounded by roughly the number of concurrent writer threads (<code>maxEntries + N</code> per burst). Still, it silently breaks your strict capacity invariant (such as license seats, tenant caps, or strict rate limits).</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-10-3-kiem-thu-dong-thoi/05-ctcache-stress-checklist.java</span>
<span class="tok-comment">// BUGGY: ConcurrentHashMap is thread-safe, but size() + putIfAbsent() is a compound race!</span>
public boolean putIfRoom(String key, String value) {
    if (map.size() &lt; maxEntries) {
        return map.putIfAbsent(key, value) == null;
    }
    return false;
}

<span class="tok-comment">// FIXED (insert-only demo): reserve capacity atomically with CAS BEFORE inserting; roll back on duplicate key</span>
public boolean putIfRoom(String key, String value) {
    while (true) {
        int cur = reserved.get();
        if (cur &gt;= maxEntries) return false;
        if (reserved.compareAndSet(cur, cur + 1)) break;
    }
    if (map.putIfAbsent(key, value) == null) {
        return true;
    }
    reserved.decrementAndGet();
    return false;
}</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/05-ctcache-stress-checklist.java</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run):</p>
<div class="out">BuggyBoundedCache      | maxEntries=40 | violations= 77/300 ( 25.7%) | maxObservedSize=45
AtomicReservedCache    | maxEntries=40 | violations=  0/300 (  0.0%) | maxObservedSize=40</div>

<p>In just 300 rounds, <code>BuggyBoundedCache</code> broke its <code>maxEntries=40</code> invariant <strong>77 times (25.7%)</strong>, overshooting up to 45 entries (within <code>40 + 8</code> threads) — while <code>AtomicReservedCache</code> held strictly at <code>40</code> with <strong>0/300 violations</strong>. Even though the overshoot is bounded by concurrent thread count (not an unbounded <code>OutOfMemoryError</code>), any rate limiter, quota gate, or seat cap relying on an unsynchronized check-then-act violates its strict business invariant under concurrent bursts.</p>

<div class="callout warn"><p><strong>Limitations &amp; simpler alternatives:</strong> (1) <code>AtomicReservedCache</code> above is an <em>insert-only</em> demo with no <code>remove()</code> or eviction, so <code>reserved</code> only increases — a real cache with deletion or TTL expiry must decrement <code>reserved</code> exactly once when an entry is actually removed. (2) Note also that <code>ConcurrentHashMap.size()</code> is only an <strong>approximate estimate</strong> while concurrent modifications are in flight (it aggregates striped counters without locking the table), which is another reason never to rely on <code>map.size()</code> for strict concurrent bounds. (3) In real services, simpler options like a <code>Semaphore(maxEntries)</code> (acquire before insert, release on duplicate/removal) or guarding the map with a lock — or using a battle-tested bounded cache like Caffeine — are usually cleaner and less error-prone than a custom CAS loop.</p></div>

<h3>6. How companies do this in production</h3>
<div class="note-ct"><p>On a real backend team (for example an OJT team at a Java outsourcing company or a Spring Boot microservice deployed via GitHub Actions), concurrency testing follows four pragmatic conventions:</p>
<ul>
  <li><strong>Separate fast unit tests from heavy stress suites:</strong> keep a 200-round start-gate stress test fast (~50–500 ms) so it runs on every PR, and tag multi-minute stress or <code>jcstress</code> runs (e.g. <code>@Tag("stress")</code>) for nightly CI on multi-core runners — because 2-vCPU PR runners hide multi-core interleavings.</li>
  <li><strong>Ban <code>Thread.sleep</code> as a synchronization tool in tests:</strong> replacing a latch with <code>Thread.sleep(200)</code> wastes CI minutes when the machine is fast and flakes randomly when the CI runner is busy. Use <code>CountDownLatch</code>, <code>CompletableFuture</code>, or bounded polling (like Awaitility in Spring Boot) with explicit timeouts.</li>
  <li><strong>Design for deterministic testing first:</strong> inject <code>Clock</code> (instead of calling <code>System.currentTimeMillis()</code>) and <code>Executor</code> (instead of hardcoding <code>new Thread()</code>) so TTL expiry and retries are tested deterministically in 1 ms, then layer a gated stress test on top to verify thread safety.</li>
  <li><strong>Treat flaky concurrency tests as P1 bugs, never hit "Re-run jobs":</strong> if a concurrency test fails 1 time in 20 CI runs, that is a 5% race waiting to hit production at 1,000 requests/second. Capture the failure rate, increase rounds/threads to reproduce it locally, fix the root cause, and prove <code>0/500</code> before merging.</li>
</ul></div>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Why can a concurrent Java class pass 100% of JUnit tests on your laptop yet fail in production?</strong>
    <br><em>Model answer:</em> Most unit tests run sequentially on one thread; even naive multithreaded tests often spawn threads sequentially without a start gate so earlier threads finish before later ones start; worker-thread <code>AssertionError</code>s are silently lost unless propagated to the main test thread; and short tests may never warm up HotSpot JIT (e.g. OSR loop compilation) to expose missing <code>volatile</code> visibility bugs.
    <br><em>"Why?" follow-up:</em> If a worker thread inside <code>executor.submit()</code> throws an <code>AssertionError</code>, why doesn't JUnit fail automatically? → Because <code>submit()</code> catches the <code>Throwable</code> and stores it inside the <code>Future</code>; unless the test thread calls <code>future.get()</code>, the exception is never rethrown on the JUnit thread.
    <br><em>Common mistake:</em> Answering "just add <code>Thread.sleep(100)</code> to make the race happen" or "re-run the test until it turns green."</li>

  <li><strong>[1–2 years] Why use three <code>CountDownLatch</code>es (<code>ready</code>, <code>start</code>, <code>done</code>) in a concurrency stress test instead of just one <code>CountDownLatch(1)</code>?</strong>
    <br><em>Model answer:</em> Without <code>ready</code>, the main thread can call <code>start.countDown()</code> before all worker threads have finished starting and reached <code>start.await()</code>, causing staggered execution instead of simultaneous collision. <code>done</code> (with a timeout) ensures the main thread waits for all workers to finish and establishes a JMM happens-before edge before asserting final state, while catching deadlocks fast.
    <br><em>"Why?" follow-up:</em> In Demo 1, why did even a 3-latch <code>CountDownLatch</code> score <code>0/200</code> failures on a 1-shot <code>remaining--</code> check while a <code>volatile</code> spin gate scored <code>170/200</code>? → A plausible hypothesis is that threads parked on <code>CountDownLatch.await()</code> wake sequentially via <code>unpark()</code> and OS scheduling (often microsecond-scale latency — an estimated ~1,000× wider than a ~2-nanosecond check-then-act), whereas spinning on-CPU with <code>Thread.onSpinWait()</code> avoids parking/wake-up delay so threads are much more likely to collide (though exact rates vary per run and machine, and spinning should only be used when <code>threads &lt;= cores</code>).
    <br><em>Common mistake:</em> Forgetting a timeout on <code>done.await()</code> (hanging the entire CI pipeline if a deadlock occurs) or reusing the same <code>CountDownLatch</code> across rounds (a latch is one-shot; use new latches or a <code>CyclicBarrier</code> / <code>Phaser</code>).</li>

  <li><strong>[3–4 years] What is false sharing on the JVM, how does <code>@jdk.internal.vm.annotation.Contended</code> work, and why can it silently do nothing in your code?</strong>
    <br><em>Model answer:</em> False sharing happens when threads on different cores write independent fields that sit on the same hardware cache line (64 B on many x86 CPUs, 128 B on Apple Silicon / HotSpot's default <code>ContendedPaddingWidth = 128</code>), causing cache-coherence invalidation ping-pong. <code>@Contended</code> instructs HotSpot to insert 128-byte padding around a field, class, or contention group (as seen in <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code>, and <code>ForkJoinPool</code>). However, HotSpot sets <code>RestrictContended = true</code> by default, silently ignoring <code>@Contended</code> outside classes loaded by trusted JDK class loaders unless <code>-XX:-RestrictContended</code> is enabled.
    <br><em>"Why?" follow-up:</em> Why do even JDK classes use <code>@Contended</code> sparingly (and on JDK 21, <code>Thread.java</code> no longer annotates <code>threadLocalRandom*</code> with <code>@Contended</code>) — when can adding <code>@Contended</code> actually hurt performance? → Inserting 128-byte padding around fields increases per-object memory footprint (a potential trade-off whenever many instances exist), and separating fields that are frequently read together hurts spatial locality and increases L1/L2 cache misses (as Doug Lea notes in <code>ForkJoinPool.java</code>).
    <br><em>Common mistake:</em> Claiming cache lines are "always 64 bytes", assuming <code>@Contended</code> works out of the box in user classes, or reaching for manual padding before trying local accumulation or <code>LongAdder</code>.</li>

  <li><strong>[3–4 years] When is a multi-threaded JUnit stress loop not enough, and what problem does OpenJDK <code>jcstress</code> solve?</strong>
    <br><em>Model answer:</em> A JUnit stress loop checks high-level invariants inside one JVM configuration and one JIT mode; it rarely exposes rare JMM reorderings, unsafe publication, or compilation-mode bugs (like JIT hoisting a non-volatile flag under default tiered compilation while <code>-Xint</code> passes). Depending on profile/configuration, <code>jcstress</code> typically forks multiple JVMs across compilation modes (interpreter/C1/C2) and varying VM/stride settings, runs millions of synchronized actor pairs, and verifies every observed outcome against formal <code>ACCEPTABLE</code> vs <code>FORBIDDEN</code> expectations.
    <br><em>"Why?" follow-up:</em> If <code>jcstress</code> reports 0 forbidden outcomes on x86_64, does that prove your lock-free code is JMM-compliant on ARM64? → No! x86_64 has a stronger hardware memory model (TSO) than ARM64 (weakly ordered); a missing acquire/release barrier can pass on x86 and fail immediately on ARM64 (Apple Silicon / AWS Graviton). You must reason from the JMM and test on weak-memory hardware too.
    <br><em>Common mistake:</em> Confusing <code>jcstress</code> (correctness &amp; JMM concurrency stress) with JMH (performance microbenchmarking).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Scenario: before starting <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Lesson 10.4 (Lab Chapter 10 + CTCache Milestone 10)</a>, you want to build a trustworthy local concurrency test kit on your JDK 21 machine.</p>
<ol>
  <li>Run <code>java chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</code> and record the failure counts for modes 2, 3, and 4. Change <code>NaiveQuotaGate</code> to synchronize <code>tryAcquire()</code> and verify mode 4 drops to <code>0/200</code>.</li>
  <li>Run <code>java chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</code>. Now add a fourth variant <code>SynchronizedBucket</code> using <code>synchronized boolean take()</code> and compare both its failure rate (should be <code>0/200</code>) and total elapsed milliseconds against <code>CasBucket</code>.</li>
  <li>Run <code>chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java</code> with <code>-Xint</code>, with <code>-XX:TieredStopAtLevel=1</code> (C1 only — not measured in the lesson), and with default flags (tiered JIT). Observe on your machine which mode triggers loop hoisting on <code>plainStop</code>.</li>
  <li>Run <code>chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java</code> both with and without <code>-XX:-RestrictContended</code>, then modify <code>05-ctcache-stress-checklist.java</code> to add a <code>SynchronizedBoundedCache</code> and verify <code>0/300</code> violations.</li>
</ol>
<p><strong>Done when:</strong> you have reproduced (a) <code>&gt; 0/200</code> failures with the spin start gate and <code>0/200</code> after fixing, (b) <code>plainStop</code> stopping under <code>-Xint</code> yet hanging under default JIT, (c) an observable speedup on <code>@Contended</code> only when <code>-XX:-RestrictContended</code> is passed, and (d) <code>0/300</code> violations on <code>BoundedCacheCompoundRace</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Start gate</span><span class="v">A synchronization barrier (<code>ready</code> + <code>start</code> latches, a reusable <code>CyclicBarrier</code>/<code>Phaser</code>, or a <code>volatile</code> spin flag) that holds all worker threads at the starting line so they enter the critical section simultaneously.</span></div>
<div class="kv"><span class="k">Spin barrier / <code>Thread.onSpinWait()</code></span><span class="v">Busy-waiting on a <code>volatile</code> flag with a CPU spin-hint instruction (safe only when <code>threads &lt;= cores</code>) to avoid parking/wake-up latency when testing nanosecond-wide races.</span></div>
<div class="kv"><span class="k">JIT loop hoisting</span><span class="v">A legal HotSpot JIT optimization under the JMM (typically after OSR-compiling a hot loop) that lifts a non-volatile field read out of a loop into a register, causing a loop that passes under <code>-Xint</code> to hang forever in production.</span></div>
<div class="kv"><span class="k">False sharing</span><span class="v">Performance collapse when threads on different cores write independent variables that occupy the same hardware cache line, triggering cache-coherence invalidation traffic.</span></div>
<div class="kv"><span class="k"><code>@Contended</code> &amp; <code>-XX:-RestrictContended</code></span><span class="v">HotSpot's internal annotation that pads fields/classes by <code>ContendedPaddingWidth</code> (default 128 B); ignored outside trusted JDK class loaders unless <code>-XX:-RestrictContended</code> is explicitly passed.</span></div>
<div class="kv"><span class="k">OpenJDK <code>jcstress</code></span><span class="v">The official OpenJDK concurrency stress harness that forks JVMs across compilation modes and VM flags to catch forbidden JMM reorderings and visibility bugs.</span></div>
<div class="kv"><span class="k">Compound action</span><span class="v">Two or more individually thread-safe calls (such as <code>map.size() &lt; max</code> followed by <code>map.putIfAbsent</code>) whose combined sequence is NOT atomic and still races.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Sequential tests, staggered thread launches, uncaught worker <code>AssertionError</code>s, and cold/uncompiled runs all produce green tests on broken concurrent code.</li>
  <li>Use a three-latch harness (<code>ready</code>, <code>start</code>, <code>done</code> with timeout) — or a reusable <code>CyclicBarrier</code>/<code>Phaser</code> — plus worker <code>Throwable</code> capture to measure failure rates; reach for a <code>volatile</code> spin gate with <code>Thread.onSpinWait()</code> only when <code>threads &lt;= CPU cores</code> and OS wake-up latency hides a nanosecond race.</li>
  <li><code>volatile</code> fixes visibility and prevents JIT loop hoisting (proven by <code>-Xint</code> vs default JIT), but it never makes a compound check-then-act atomic — in Demo 2, both <code>PlainBucket</code> and <code>VolatileBucket</code> broke the token limit.</li>
  <li>HotSpot pads <code>@Contended</code> by 128 bytes by default (used in <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code>, and <code>ForkJoinPool</code>), silently ignores it outside trusted JDK class loaders unless <code>-XX:-RestrictContended</code> is set, and on JDK 21 <code>Thread.java</code> no longer annotates <code>threadLocalRandom*</code> with <code>@Contended</code>.</li>
  <li>Use OpenJDK <code>jcstress</code> (via its Maven archetype) when verifying lock-free algorithms and JMM memory visibility across compilation modes — and never confuse it with JMH (performance benchmarking).</li>
  <li>Pair stress harnesses with a structured concurrency PR checklist; even a <code>ConcurrentHashMap</code> violates strict capacity invariants if <code>size()</code> and <code>putIfAbsent()</code> are chained without atomic reservation, a <code>Semaphore</code>, or a lock.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Official OpenJDK repository with sample tests for visibility, reordering, atomicity, and JMM verification across JVM configurations.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 API — CountDownLatch</span><span class="lc-sub">Official Javadoc detailing the start/done signal pattern and its exact happens-before memory consistency guarantee.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chapter 17: Threads and Locks</span><span class="lc-sub">The formal Java Memory Model specification explaining why HotSpot's JIT compiler is allowed to hoist plain field reads without happens-before edges.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 API — LongAdder</span><span class="lc-sub">Standard JDK striped counter built on @Contended Striped64.Cell instances to eliminate cache-line contention without JVM flags.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ForkJoinPool.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — ForkJoinPool.java</span><span class="lc-sub">Read Doug Lea's real-world notes on @Contended contention groups ("w", "fjpctl") and cache-locality trade-offs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Kiểm thử mã đồng thời</span>
<h2>Vì sao test xanh vẫn đầy race — cổng xuất phát, vòng stress, <code>@Contended</code>, <code>jcstress</code> và checklist review</h2>
<p class="lead">Một lỗi đồng thời (concurrency bug) chạy qua 100% unit test trên máy cá nhân và cả trên CI vẫn có thể trừ sai tiền, bán quá tồn kho, hoặc treo cứng dịch vụ backend ngay buổi sáng đông khách đầu tiên trên production. Kiểm thử mã Java đa luồng đòi hỏi bạn chủ động ép các luồng va vào nhau trong cùng một nano giây, để trình biên dịch JIT của HotSpot tối ưu y như môi trường thật, đo hiệu ứng dòng cache (cache line), và kiểm chứng bất biến theo mô hình bộ nhớ Java (JMM). Học xong bài này, bạn sẽ tự dựng được khung kiểm thử stress bằng cổng xuất phát 3 chốt và spin gate, hiểu vì sao ngay cả <code>CountDownLatch</code> vẫn có thể bỏ lọt race rộng 2 nano giây, chứng minh cách <code>@Contended</code> và <code>-XX:-RestrictContended</code> chạy thật trong JDK 21, đọc được một bài test OpenJDK <code>jcstress</code>, và soát PR đa luồng bằng checklist rõ ràng.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Gỡ lỗi có phương pháp 8.1 — Race condition</a> đã thực hành race ở tầng HTTP/CSDL (đặt trùng phòng, mất cập nhật tồn kho, phiếu dùng 1 lần, single-packet attack và bẫy <code>synchronized</code> + <code>@Transactional</code>); <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">HĐH 5.1 — Race condition tái hiện được</a> đã tái hiện <code>counter++</code> bằng C, Java, Node và giải thích vì sao chạy 1 lõi hoặc <code>-O2</code> che giấu lỗi; và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">HĐH 4.6 — False sharing</a> đã giảng về dòng cache CPU, giao thức MESI, 64 B vs 128 B trên Apple Silicon và bài tập <code>AtomicLongArray</code>. <strong>Bài này KHÔNG giảng lại các ví dụ đó</strong> — ta đi thẳng vào phần chuyên sâu của Java Core/JVM: vì sao unit test xanh vẫn nói dối (bẫy nuốt lỗi ở luồng con và JIT loop hoisting), cổng xuất phát 3 chốt + spin gate, vòng lặp stress có thống kê, <code>@jdk.internal.vm.annotation.Contended</code> từ mã nguồn JDK 21, OpenJDK <code>jcstress</code>, và checklist review mã đa luồng.</p></div>

<h3>1. Vì sao test xanh vẫn đầy race — và vì sao Java khác hẳn Node.js</h3>
<p>Hãy tưởng tượng một trạm thu phí một làn ở lối ra bãi giữ xe. Nếu tám chiếc xe rời chỗ đỗ lần lượt — mỗi chiếc mất vài giây nổ máy rồi mới chạy tới barie — chúng tới cách nhau và không bao giờ va chạm. Một cái đèn tín hiệu bị hỏng trông vẫn hoàn toàn bình thường. Giờ xếp cả tám xe đứng sát nhau sau một vạch xuất phát rồi phất cờ cùng một mili giây: cả tám chiếc lập tức húc vào đúng một làn thu phí.</p>

<p>Đa số bài unit test mã đa luồng không bắt được lỗi vì đúng lý do đó: chúng chưa bao giờ ép các luồng va vào nhau thật sự. Trên JVM, có bốn cái bẫy riêng khiến mã đa luồng lỗi vẫn hiện dấu tích xanh mượt mà trong JUnit (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-1-junit5">Spring Boot 11.1</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bẫy 1</span><span class="lz-t">Test chạy tuần tự</span><span class="lz-d">Gọi một hàm 1.000 lần trên một luồng duy nhất chỉ kiểm tra logic nghiệp vụ, không tạo ra bất kỳ sự xen kẽ (interleaving) nào giữa các luồng.</span></div>
<div class="lz-step"><span class="lz-k">Bẫy 2</span><span class="lz-t">Độ trễ khởi tạo luồng</span><span class="lz-d">Tạo một luồng hệ điều hành tốn hàng chục micro giây, trong khi lệnh kiểm-rồi-trừ trong RAM chỉ tốn vài nano giây. Luồng 0 chạy xong trước khi luồng 1 kịp khởi động.</span></div>
<div class="lz-step"><span class="lz-k">Bẫy 3</span><span class="lz-t">Lỗi ở luồng con bị nuốt</span><span class="lz-d">Một <code>AssertionError</code> ném ra bên trong luồng con tự tạo chỉ làm chết luồng con đó, KHÔNG làm fail luồng chính của JUnit — kết quả test vẫn XANH!</span></div>
<div class="lz-step"><span class="lz-k">Bẫy 4</span><span class="lz-t">Chưa nóng máy (JIT chưa tối ưu)</span><span class="lz-d">Test chạy ngắn có thể kết thúc trước khi HotSpot JIT biên dịch vòng lặp nóng (vd qua On-Stack Replacement, OSR) nên vẫn đọc trường từ bộ nhớ mỗi vòng. Lên production, vòng lặp nóng được JIT biên dịch, và ở cấu hình HotSpot mặc định JIT được quyền nhấc lệnh đọc biến không <code>volatile</code> lên thanh ghi (loop hoisting).</span></div>
</div>

<p><strong>So nhanh với Node.js (dễ hình dung nếu bạn quen Express trên cuongthai.com):</strong> trong Node.js, mã JavaScript chạy trên một luồng event loop duy nhất. Hai dòng đồng bộ trên bộ nhớ <code>if (remaining &gt; 0) { remaining--; return true; }</code> <em>không thể</em> có data race ở Node vì không request nào chen vào giữa khi chưa gặp <code>await</code>. Trên JVM, tám luồng xử lý HTTP chạy bytecode Java <strong>song song thật sự</strong> trên tám lõi CPU cùng lúc, và cả trình biên dịch JIT của HotSpot lẫn bộ đệm ghi (store buffer) của CPU đều được quyền sắp xếp lại lệnh đọc/ghi trên biến thường (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Bài 8.2</a>). Chỉ hai dòng Java thuần không hề có I/O hay <code>await</code> vẫn hỏng nặng.</p>

<p><strong>Chạy thử từng bước (Demo 1):</strong> lấy một cổng giới hạn hạn mức (quota gate) viết lỗi cho dự án xuyên suốt <strong>CTCache</strong> — <code>NaiveQuotaGate</code> chỉ cho phép tối đa <code>limit = 1</code> lượt đi qua bằng hai dòng <code>if (remaining &gt; 0) { remaining--; return true; }</code> không đồng bộ. Chạy năm kiểu kiểm thử trên cùng một lớp lỗi này bằng JDK 21: (1) gọi tuần tự, (2) tạo 8 luồng không cổng xuất phát, (3) cổng xuất phát <code>CountDownLatch</code> bắn 1 phát, (4) chốt <code>ready</code> kết hợp cờ quay <code>volatile</code> (spin gate dùng <code>Thread.onSpinWait()</code>), và (5) chứng minh bẫy <code>AssertionError</code> bị mất tích ở luồng con.</p>

<pre><code class="language-java"><span class="tok-comment">// Trích chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</span>
static final class NaiveQuotaGate {
    private int remaining;
    NaiveQuotaGate(int limit) { this.remaining = limit; }

    boolean tryAcquire() {
        if (remaining &gt; 0) {
            remaining--;
            return true;
        }
        return false;
    }
}

<span class="tok-comment">// Chế độ 4: chốt ready + cờ spin volatile — giữ cả 8 luồng NÓNG trên CPU cho tới lúc phất cờ</span>
CountDownLatch ready = new CountDownLatch(threads);
final class GoFlag { volatile boolean open; }
GoFlag flag = new GoFlag();
CountDownLatch done = new CountDownLatch(threads);
for (int i = 0; i &lt; threads; i++) {
    pool.execute(() -&gt; {
        ready.countDown();
        while (!flag.open) Thread.onSpinWait();
        if (gate.tryAcquire()) granted.incrementAndGet();
        done.countDown();
    });
}
ready.await();
flag.open = true; <span class="tok-comment">// cả 8 lõi CPU thấy cờ đổi trong vài nano giây</span>
done.await();</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; số vòng sai sẽ khác nhau theo từng lần chạy trên máy bạn):</p>
<div class="out">1) Sequential unit test (200 rounds x 8 calls):      failed=  0/200 (GREEN)
2) Naive threads, NO start gate (200 rounds):        failed=  0/200, maxGranted=1
3) CountDownLatch start gate, 1-shot (200 rounds):   failed=  0/200, maxGranted=1
4) Ready latch + volatile spin gate (200 rounds):    failed=170/200, maxGranted=8
5a) Worker threw AssertionError -&gt; main thread still GREEN (failure lost!)
5b) Capturing worker Throwable on main -&gt; CAUGHT: java.lang.AssertionError: expected 1 permit, got 3</div>

<p>Dừng lại đọc kỹ ba dòng 2, 3 và 4 — chính kết quả thật này phân biệt kỹ sư Java mới ra trường với người có 3–4 năm kinh nghiệm:</p>
<ul>
  <li><strong>Dòng 2 (<code>0/200</code>):</strong> tạo 8 luồng trong vòng <code>for</code> không bắt được lỗi <em>dù chỉ một lần</em> trong 200 vòng! Thời gian hệ điều hành tạo luồng 1 tốn hàng chục micro giây, nên luồng 0 chạy xong <code>tryAcquire()</code> từ lâu trước khi luồng 1 kịp chạy.</li>
  <li><strong>Dòng 3 (<code>0/200</code> — điều gây bất ngờ!):</strong> ngay cả cổng xuất phát 3 chốt dùng <code>CountDownLatch</code> vẫn bỏ lọt lỗi kiểm-rồi-trừ <strong>1 phát duy nhất</strong> rộng ~2 nano giây trong cả 200 vòng của lần chạy này! Một <strong>giả thuyết hợp lý</strong> là các luồng đang ngủ ở <code>start.await()</code> phải được đánh thức tuần tự bằng chuỗi <code>LockSupport.unpark()</code> bên trong AQS rồi chờ bộ lập lịch HĐH đưa lại lên CPU — trong khi chế độ 4 giữ luồng quay sẵn trên CPU mà không ngủ — nên chuỗi unpark và độ trễ của scheduler dễ làm lệch pha vượt qua vùng găng cực nhỏ. <strong>Lưu ý:</strong> đây là một lần đo cụ thể, không phải định luật — trên máy khác hoặc trạng thái lập lịch khác, <code>CountDownLatch</code> vẫn có thể bắt được một số vòng.</li>
  <li><strong>Dòng 4 (<code>170/200, maxGranted=8</code>):</strong> ngay khi các luồng đứng chờ <em>trên CPU</em> bằng <code>while (!flag.open) Thread.onSpinWait()</code> (tránh việc ngủ và độ trễ đánh thức HĐH) rồi luồng chính bật <code>flag.open = true</code>, đúng lớp lỗi đó lập tức sai <strong>170 trên 200 vòng</strong> — và ở những vòng tệ nhất, <strong>cả 8 luồng</strong> cùng lấy được 1 suất duy nhất!</li>
</ul>

<div class="callout warn"><p><strong>Khi nào KHÔNG nên dùng spin gate:</strong> chỉ nên quay chờ khi <code>số luồng &lt;= số lõi CPU</code> (vd 8 luồng trên máy 10 lõi). Nếu số luồng vượt quá số lõi — chẳng hạn 8 luồng quay bận trên runner CI chỉ có 2 vCPU — các luồng spin sẽ tranh nhau CPU đến mức đói tài nguyên, thậm chí làm chậm cả luồng chính đang cần gán <code>flag.open = true</code>, khiến test chạy ì ạch, timeout hoặc như bị treo. Trên runner ít lõi hoặc khi vùng găng dài cỡ micro giây trở lên, hãy ưu tiên hàng rào chặn (blocking) như <code>CountDownLatch</code> hay <code>CyclicBarrier</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>assertEquals</code> bên trong luồng con khiến test lỗi vẫn báo XANH.</strong> JUnit chỉ đánh dấu bài test thất bại khi <em>luồng chạy test chính</em> nhận được một <code>Throwable</code>. Khi luồng con tạo bằng <code>new Thread(...)</code> hay <code>executor.execute(...)</code> ném <code>AssertionError</code>, HotSpot chuyển nó cho <code>UncaughtExceptionHandler</code> của luồng con (in ra <code>stderr</code>) rồi kết thúc mỗi luồng con đó; <code>join()</code> ở luồng chính vẫn trả về bình thường và JUnit báo XANH! Ngay cả khi dùng <code>executor.submit(...)</code>, ngoại lệ nằm yên trong đối tượng <code>Future</code> cho tới khi bạn gọi <code>future.get()</code>. Luôn gom mọi <code>Throwable</code> của luồng con vào một <code>ConcurrentLinkedQueue&lt;Throwable&gt;</code> hoặc <code>AtomicReference&lt;Throwable&gt;</code> rồi ném lại trên luồng chính.</p></div>

<h3>2. Cổng xuất phát (Start Gate) bằng <code>CountDownLatch</code> và vòng lặp stress có số liệu</h3>
<p>Khi vùng găng chạy lặp lại nhiều lần trong một đợt tải (hoặc chạm vào map, cấp phát đối tượng, khoá kéo dài nhiều micro giây thay vì chỉ 1 lệnh đọc số nguyên 2 nano giây), mẫu <strong>cổng xuất phát 3 chốt bằng <code>CountDownLatch</code></strong> gọn hơn, không đốt CPU khi chờ như vòng spin, và là khuôn chuẩn trong mã kiểm thử Java cũng như chính tài liệu Javadoc của Doug Lea.</p>

<p>Trước khi viết khung kiểm thử, hãy xem thẳng mã nguồn thật của JDK 21 trong <code>ngu-canh/jdk-src/CountDownLatch.java</code> (dòng 160–186 và Javadoc dòng 145–150):</p>
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/CountDownLatch.java (OpenJDK 21.0.9, dòng 160-186)</span>
private static final class Sync extends AbstractQueuedSynchronizer {
    Sync(int count) { setState(count); }

    protected int tryAcquireShared(int acquires) {
        return (getState() == 0) ? 1 : -1;
    }

    protected boolean tryReleaseShared(int releases) {
        for (;;) {
            int c = getState();
            if (c == 0) return false;
            int nextc = c - 1;
            if (compareAndSetState(c, nextc))
                return nextc == 0; <span class="tok-comment">// đánh thức mọi luồng chờ khi bộ đếm chạm 0</span>
        }
    }
}</code></pre>
<p>Có hai bảo đảm quan trọng rút thẳng từ <code>CountDownLatch.java</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">Bài 9.4</a>):</p>
<ol>
  <li><strong>Giải phóng chế độ chia sẻ (shared release) của AQS:</strong> khi <code>start.countDown()</code> đổi <code>state</code> của AQS từ <code>1</code> về <code>0</code> bằng CAS, AQS kích hoạt giải phóng chia sẻ để mở cửa cho toàn bộ luồng đang đỗ tại <code>start.await()</code>.</li>
  <li><strong>Tính nhìn thấy bộ nhớ (happens-before):</strong> như ghi rõ ở dòng 145–150 của <code>CountDownLatch.java</code>, mọi lệnh ghi trong một luồng trước lời gọi <code>countDown()</code> đều <em>xảy ra trước</em> (happen-before) mọi hành động sau khi <code>await()</code> trả về thành công ở luồng khác. Nhờ vậy, dữ liệu mới khởi tạo trên luồng chính trước <code>start.countDown()</code> chắc chắn nhìn thấy ở mọi luồng con, và mọi kết quả luồng con ghi trước <code>done.countDown()</code> chắc chắn nhìn thấy ở luồng chính sau <code>done.await()</code> — không cần khoá thêm!</li>
</ol>

<p><strong>Nếu chỉ dùng MỘT <code>CountDownLatch(1)</code> mà bỏ chốt <code>ready</code> thì sao?</strong> Nếu luồng chính gọi <code>start.countDown()</code> ngay sau khi gửi việc vào pool, bộ đếm có thể đã về <code>0</code> trong khi luồng 4–7 còn đang nằm trong hàng đợi hoặc mới khởi tạo — cổng xuất phát biến thành chạy lẻ tẻ trở lại. Dùng <strong>ba chốt</strong> giải quyết triệt để:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo mới đối tượng mỗi vòng</div><div class="lz-nsub">Khởi tạo đối tượng cần test và ba chốt hoàn toàn mới ở mỗi vòng để trạng thái vòng trước không rò sang vòng sau.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt <code>ready</code> (giá trị = N)</div><div class="lz-nsub">Mỗi luồng con gọi <code>ready.countDown()</code> ngay trước khi dừng ở <code>start.await()</code>. Luồng chính chờ <code>ready.await(5, SECONDS)</code> để bảo đảm đủ N luồng đã đứng đúng vạch.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt <code>start</code> (giá trị = 1)</div><div class="lz-nsub">Luồng chính gọi <code>start.countDown()</code> (tiếng súng xuất phát) thả cả N luồng cùng lao vào đợt stress.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt <code>done</code> (giá trị = N) + timeout + gom lỗi</div><div class="lz-nsub">Luồng con bắt <code>Throwable</code> đẩy vào <code>ConcurrentLinkedQueue</code> và gọi <code>done.countDown()</code> trong <code>finally</code>. Luồng chính gọi <code>done.await(5, SECONDS)</code> để phát hiện deadlock sớm thay vì treo cứng CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm bất biến (invariant) &amp; in số liệu</div><div class="lz-nsub">Kiểm tra luật đúng của miền bài toán (đúng số token phát ra, số dư không âm) và báo cáo tỉ lệ <code>vòng sai / tổng vòng (%)</code> cùng mức vượt ngưỡng làm bằng chứng trước/sau khi sửa.</div></div></div>
</div>

<p><strong>Cổng tái sử dụng qua nhiều vòng — <code>CyclicBarrier</code> và <code>Phaser</code>:</strong> <code>CountDownLatch</code> chỉ dùng một lần (bộ đếm về <code>0</code> là phải tạo mới cho vòng sau). Nếu muốn tái sử dụng <em>đúng một cổng</em> xuyên suốt hàng trăm vòng stress mà không cấp phát lại chốt, hãy dùng <strong><code>CyclicBarrier(N)</code></strong>: mỗi luồng gọi <code>barrier.await()</code>, khi đủ <code>N</code> luồng chạm vạch thì cổng mở (có thể chạy kèm một hàm chuẩn bị giữa hai vòng) rồi tự đặt lại (reset) cho vòng kế tiếp. Khi số luồng tham gia thay đổi linh hoạt giữa các pha, <strong><code>Phaser</code></strong> mở rộng <code>CyclicBarrier</code> với khả năng đăng ký và rút luồng động.</p>

<p><strong>Chạy thử từng bước (Demo 2):</strong> chạy khung stress 3 chốt với <code>8 luồng × 250 lời gọi</code>, <code>200 vòng</code>, tranh nhau <code>1.000</code> token mỗi vòng trên ba phiên bản: <code>PlainBucket</code> (<code>int</code> thường), <code>VolatileBucket</code> (<code>volatile int</code> — kiểm chứng lầm tưởng kinh điển "thêm <code>volatile</code> là an toàn!"), và <code>CasBucket</code> (vòng lặp <code>AtomicInteger.compareAndSet</code> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">Bài 8.5</a>).</p>

<pre><code class="language-java"><span class="tok-comment">// Trích chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</span>
CountDownLatch ready = new CountDownLatch(threads);
CountDownLatch start = new CountDownLatch(1);
CountDownLatch done  = new CountDownLatch(threads);

for (int i = 0; i &lt; threads; i++) {
    pool.execute(() -&gt; {
        ready.countDown();
        try {
            start.await();
            for (int c = 0; c &lt; callsPerThread; c++) {
                if (bucket.take()) taken.incrementAndGet();
            }
        } catch (Throwable t) {
            errors.add(t);
        } finally {
            done.countDown();
        }
    });
}
if (!ready.await(5, TimeUnit.SECONDS)) throw new AssertionError("Workers did not reach ready gate");
start.countDown();
if (!done.await(5, TimeUnit.SECONDS))  throw new AssertionError("Timeout — possible deadlock!");</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy):</p>
<div class="out">Stress config: 8 threads x 250 calls, 200 rounds, limit=1000
PlainBucket     | rounds=200 | failed= 16 (  8.0%) | maxTaken=1185 (limit=1000) | negRem=  0 | 25 ms
VolatileBucket  | rounds=200 | failed= 25 ( 12.5%) | maxTaken=1953 (limit=1000) | negRem=  3 | 21 ms
CasBucket       | rounds=200 | failed=  0 (  0.0%) | maxTaken=1000 (limit=1000) | negRem=  0 | 18 ms</div>

<p>Hãy đọc đúng điều bảng thống kê 200 vòng này chứng minh — và điều nó <em>không</em> chứng minh:</p>
<ul>
  <li>Cả <code>PlainBucket</code> (<strong>16/200 vòng sai, 8,0%</strong>, phát lố tới <strong>1.185 token</strong>) lẫn <code>VolatileBucket</code> (<strong>25/200 vòng sai, 12,5%</strong>, phát lố tới <strong>1.953 token</strong> và làm số dư <code>remaining</code> bị âm ở 3 vòng) đều vi phạm bất biến nghiêm trọng. <strong><code>volatile</code> chỉ bảo đảm tính nhìn thấy (visibility), KHÔNG BAO GIỜ cứu được tính nguyên tử (atomicity) của thao tác kép kiểm-rồi-trừ.</strong></li>
  <li><code>CasBucket</code> vượt qua <strong>200/200 vòng (0,0% sai)</strong>, không bao giờ vượt 1.000 và không bao giờ âm.</li>
  <li><strong>Cẩn thận khi đọc số liệu:</strong> <em>đừng</em> rút thành quy luật rằng <code>VolatileBucket</code> "sai nhiều hơn" <code>PlainBucket</code> (12,5% vs 8,0%) hay <code>CasBucket</code> "chạy nhanh hơn" (18 ms vs 25/21 ms). Cả hai chênh lệch đó chỉ đến từ một lần chạy ngắn 200 vòng và là nhiễu lập lịch/làm nóng; muốn so sánh tỉ lệ lỗi hay tốc độ một cách có ý nghĩa, phải chạy lặp nhiều lần hoặc đo bằng JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>).</li>
</ul>

<h4>Vì sao test chạy ở chế độ debug/thông dịch thì xanh, lên production lại treo cứng: JIT loop hoisting</h4>
<p>Kiểm thử đa luồng trên Java còn có một chiều sâu riêng mà các ngôn ngữ thông dịch không gặp: <strong>trình biên dịch JIT</strong>. Giả sử một luồng nền quay vòng chờ cờ dừng không <code>volatile</code>: <code>while (!plainStop) n++;</code>, còn luồng chính sau 50 ms gán <code>plainStop = true</code>. Theo Mô hình Bộ nhớ Java (JLS §17.4), vì không có quan hệ happens-before giữa lệnh ghi của luồng chính và lệnh đọc của luồng nền, trình biên dịch JIT của HotSpot (thường sau khi biên dịch OSR — On-Stack Replacement — cho vòng lặp nóng) được phép <strong>100% hợp lệ</strong> nhấc lệnh đọc <code>plainStop</code> ra khỏi vòng lặp (<strong>loop hoisting</strong>) — biến <code>while (!plainStop) n++;</code> thành <code>if (!plainStop) while (true) n++;</code>!</p>

<p><strong>Chạy thử từng bước (Demo 3):</strong> chạy <em>đúng một tệp Java duy nhất</em> hai lần — lần đầu thêm cờ <code>-Xint</code> (chỉ chạy trình thông dịch, giống lúc test ngắn hoặc đang gắn debugger), lần sau chạy cấu hình JIT mặc định của HotSpot (giống môi trường production). <em>Lưu ý:</em> bài chỉ đo <code>-Xint</code> đối chiếu với JIT mặc định, chưa đo riêng chế độ chỉ C1 (<code>-XX:TieredStopAtLevel=1</code>) — bạn sẽ tự kiểm chứng chế độ đó ở mục Thực hành bước 3:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java</span>
static boolean plainStop = false;
static volatile boolean volatileStop = false;

Thread worker = new Thread(() -&gt; {
    long n = 0;
    if (useVolatile) {
        while (!volatileStop) n++;
    } else {
        while (!plainStop) n++; <span class="tok-comment">// JIT (đã quan sát với cấu hình mặc định) nhấc lệnh đọc plainStop ra khỏi vòng lặp!</span>
    }
    iterations[0] = n;
}, "poller-" + label);
worker.setDaemon(true);</code></pre>

<pre><code class="language-bash">java -Xint chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java "-Xint (interpreter)"
java chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java "default (C1/C2 JIT)"</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy):</p>
<div class="out">=== Mode: -Xint (interpreter) ===
plainStop      -&gt; STOPPED cleanly in 61 ms (iterations=12,116,496)
volatileStop   -&gt; STOPPED cleanly in 59 ms (iterations=11,906,418)
=== Mode: default (C1/C2 JIT) ===
plainStop      -&gt; HUNG (worker still alive after 464 ms; JIT hoisted plain field read)
volatileStop   -&gt; STOPPED cleanly in 53 ms (iterations=91,642,001)</div>

<p>Nhìn độ tương phản đó: dưới <code>-Xint</code>, biến <code>plainStop</code> lỗi vẫn dừng gọn gàng sau 61 ms và mọi test đều xanh. Dưới cấu hình JIT mặc định (sau khi vòng lặp nóng được JIT/OSR biên dịch), <em>đúng bytecode đó</em> treo vĩnh viễn cho tới khi bộ đếm 400 ms buộc thoát — trong khi <code>volatileStop</code> chạy tới <strong>91,6 triệu vòng</strong> mà vẫn dừng ngay ở 53 ms. Đây là lý do một lỗi visibility "bấm debug trên IntelliJ không bao giờ gặp" lại làm treo cứng container trên production sau 10 phút nóng máy.</p>

<h3>3. False sharing ở tầng JVM và <code>@Contended</code> từ mã nguồn JDK 21</h3>
<p>Hãy hình dung hai đầu bếp đứng cạnh nhau dùng chung một chiếc thớt nhỏ. Đầu bếp A chỉ thái cà rốt ở nửa bên trái; đầu bếp B chỉ thái hành ở nửa bên phải. Họ không bao giờ đụng vào nguyên liệu của nhau — nhưng hễ đầu bếp A nhấc thớt lên đổ cà rốt vào chảo thì đầu bếp B phải đứng khựng chờ thớt đặt xuống lại. Đó chính là <strong>false sharing</strong> (chia sẻ giả — nền tảng dòng cache và MESI ở mức HĐH đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">HĐH 4.6</a>): hai luồng sửa hai biến hoàn toàn độc lập nhưng lại vô tình nằm chung một dòng cache (cache line) phần cứng.</p>

<p>Vậy bên trong HotSpot JDK 21, chính JVM xử lý false sharing thế nào? Trước hết hãy hỏi thẳng các cờ chạy thật của HotSpot và kích thước dòng cache phần cứng (lưu tại <code>04a-contended-flags.txt</code>):</p>
<pre><code class="language-bash">java -XX:+UnlockDiagnosticVMOptions -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -iE "Contended|CacheLine"
sysctl hw.cachelinesize hw.ncpu</code></pre>
<div class="out">     intx ContendedPaddingWidth                    = 128                                       {product} {default}
     bool EnableContended                          = true                                      {product} {default}
     bool RestrictContended                        = true                                      {product} {default}
hw.cachelinesize: 128
hw.ncpu: 10</div>

<p>Ba sự thật cốt lõi của HotSpot hiện rõ ngay trước mắt:</p>
<ol>
  <li><strong><code>ContendedPaddingWidth = 128</code> byte mặc định</strong> (không phải 64 byte!) — vừa vì Apple Silicon dùng dòng cache nhất quán 128 byte (<code>hw.cachelinesize: 128</code>), vừa vì nhiều CPU máy chủ x86 tự động kéo trước (prefetch) từng cặp hai dòng 64 byte liền kề nhau.</li>
  <li><strong><code>EnableContended = true</code></strong> — HotSpot chủ động đọc annotation <code>@jdk.internal.vm.annotation.Contended</code> khi xếp bố cục trường (field layout) của đối tượng trong bộ nhớ.</li>
  <li><strong><code>RestrictContended = true</code></strong> — theo mặc định, HotSpot <strong>CHỈ áp dụng <code>@Contended</code> cho các lớp được nạp bởi class loader tin cậy của JDK</strong> (boot/platform classloader, KHÔNG phải app/classpath classloader). Nếu lớp ứng dụng của bạn tự gắn <code>@Contended</code> mà không truyền cờ <code>-XX:-RestrictContended</code>, HotSpot sẽ <strong>im lặng bỏ qua hoàn toàn</strong>!</li>
</ol>

<h4>OpenJDK 21 tự dùng <code>@Contended</code> ở đâu (và một thay đổi trên <code>Thread.java</code> JDK 21)</h4>
<p>Kiểm chứng trực tiếp trong mã nguồn thật OpenJDK 21.0.9 ở thư mục <code>ngu-canh/jdk-src/</code>:</p>
<ul>
  <li><strong><code>Striped64.java</code> (dòng 124)</strong> — nền của <code>LongAdder</code> và <code>LongAccumulator</code>: <code>@jdk.internal.vm.annotation.Contended static final class Cell { volatile long value; ... }</code>. Khi gắn ở cấp <em>lớp</em>, HotSpot đệm xung quanh toàn bộ đối tượng để hai ô <code>Cell</code> nằm cạnh nhau trên heap không bao giờ chung dòng cache.</li>
  <li><strong><code>ConcurrentHashMap.java</code> (dòng 2565)</strong> — bộ đếm phân tán kích thước bảng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">Bài 3.4</a>): <code>@jdk.internal.vm.annotation.Contended static final class CounterCell { volatile long value; ... }</code>.</li>
  <li><strong><code>ForkJoinPool.java</code> (dòng 1056–1065 và 1520–1523)</strong> — minh hoạ <strong>nhóm tranh chấp (contention group)</strong> qua tham số chuỗi của annotation:
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ForkJoinPool.java (OpenJDK 21.0.9, dòng 1520-1523)</span>
@jdk.internal.vm.annotation.Contended("fjpctl") // tách biệt khỏi các trường khác
volatile long ctl;                   // biến điều khiển chính của pool
@jdk.internal.vm.annotation.Contended("fjpctl") // xếp chung nhóm với ctl
int parallelism;                     // số worker mục tiêu</code></pre>
    Các trường có <em>cùng</em> nhãn nhóm (<code>"fjpctl"</code>) được xếp <strong>chung</strong> một dòng cache (vì luồng đọc <code>ctl</code> thường đọc luôn <code>parallelism</code>), còn lớp đệm 128 byte tách cả cặp đó khỏi mọi trường khác của <code>ForkJoinPool</code>! Chính Doug Lea ghi chú ở dòng 750–766 của <code>ForkJoinPool.java</code>: tách quá nhiều trường bằng <code>@Contended</code> làm tăng kích thước đối tượng và gây nhiều cache miss hơn ở các ứng dụng ít tranh chấp.</li>
  <li><strong>Quan sát trên JDK 21 — <code>Thread.java</code> (dòng 2949–2956):</strong> nhiều bài blog cũ thời JDK 8–18 thường dẫn <code>Thread.threadLocalRandomSeed</code> làm ví dụ cho <code>@Contended("tlr")</code>. Mở <code>ngu-canh/jdk-src/Thread.java</code> dòng 2949–2956 của JDK 21 kiểm tra thật: <strong>trên JDK 21 không còn <code>@Contended</code> gắn trên <code>threadLocalRandomSeed</code>, <code>threadLocalRandomProbe</code> hay <code>threadLocalRandomSecondarySeed</code>.</strong> Thay đổi này có thể liên quan tới đánh đổi dung lượng bộ nhớ (footprint) của mỗi đối tượng <code>Thread</code> — và nhắc bạn luôn kiểm chứng chi tiết nội bộ trên đúng mã nguồn JDK đang dùng thay vì tin vào bài viết cũ.</li>
</ul>

<p><strong>Đọc nhanh bố cục đối tượng (object layout) trên HotSpot:</strong> mọi đối tượng Java trên heap đều mở đầu bằng một <strong>object header</strong> (thường 12 byte khi bật nén con trỏ lớp, hoặc 16 byte nếu không, chứa thông tin khoá/GC và con trỏ lớp), ngay sau đó mới là các trường dữ liệu. Mỗi biến <code>long</code> chiếm 8 byte, nên trong <code>AdjacentCounters</code> tổng header + bốn <code>long</code> tối đa chỉ 16 + 32 = 48 byte — nằm lọt gọn trong đúng một dòng cache 128 byte:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">AdjacentCounters (không đệm)</span><span class="lz-v">[Header 12B/16B][<code>a</code> 8B][<code>b</code> 8B][<code>c</code> 8B][<code>d</code> 8B] → cả bốn trường <code>volatile long</code> chui gọn vào MỘT dòng cache 128B. Một lõi ghi là ba lõi kia bị vô hiệu hoá!</span></div>
<div class="lz-layer"><span class="lz-k">@Contended (mặc định RestrictContended=true)</span><span class="lz-v">HotSpot bỏ qua annotation trên lớp người dùng → bố cục y hệt <code>AdjacentCounters</code>, tốc độ không hề tăng!</span></div>
<div class="lz-layer"><span class="lz-k">@Contended + -XX:-RestrictContended</span><span class="lz-v">[Header][đệm 128B][<code>a</code> 8B][đệm 128B][<code>b</code> 8B][đệm 128B][<code>c</code> 8B][đệm 128B][<code>d</code> 8B][đệm 128B] → mỗi trường đứng một dòng cache riêng; hết ping-pong.</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 4):</strong> đo 4 luồng, mỗi luồng ghi 80.000.000 lần vào đúng một trường <code>volatile long</code> của riêng mình trong cùng đối tượng — chạy lần 1 KHÔNG có <code>-XX:-RestrictContended</code>, lần 2 CÓ <code>-XX:-RestrictContended</code> — kèm một lớp đệm tay minh hoạ dùng <strong>15 biến đệm <code>long</code> (15 × 8 B = 120 B) + 1 trường <code>volatile long</code> (8 B) = 128 byte</strong> bước nhảy giữa các bộ đếm. Cuối cùng so sánh thêm một bộ đếm logic dùng chung giữa <code>AtomicLong</code> với <code>LongAdder</code> (lớp <code>Striped64.Cell</code> bên trong tự được hưởng <code>@Contended</code> vì được nạp bởi bootstrap classloader của JDK).</p>

<pre><code class="language-java"><span class="tok-comment">// Trích chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java</span>
static final class AdjacentCounters {
    volatile long a, b, c, d;
}

static final class ContendedCounters {
    @Contended volatile long a;
    @Contended volatile long b;
    @Contended volatile long c;
    @Contended volatile long d;
}

static final class ManualPaddedCounters {
    volatile long a;
    long p1a, p1b, p1c, p1d, p1e, p1f, p1g, p1h, p1i, p1j, p1k, p1l, p1m, p1n, p1o;
    volatile long b;
    long p2a, p2b, p2c, p2d, p2e, p2f, p2g, p2h, p2i, p2j, p2k, p2l, p2m, p2n, p2o;
    volatile long c;
    long p3a, p3b, p3c, p3d, p3e, p3f, p3g, p3h, p3i, p3j, p3k, p3l, p3m, p3n, p3o;
    volatile long d;
}</code></pre>

<pre><code class="language-bash">java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java "WITHOUT -XX:-RestrictContended"

java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java "WITH -XX:-RestrictContended"</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — 1 vòng làm nóng + 3 vòng đo):</p>
<div class="out">=== FalseSharingContended (WITHOUT -XX:-RestrictContended, 4 threads x 80,000,000 ops) ===
Adjacent volatile fields       | runs:  223,  287,  252 ms | best:  223 ms
@Contended volatile fields     | runs:  240,  299,  292 ms | best:  240 ms
Manual 128B padded fields      | runs:   29,   26,   26 ms | best:   26 ms
=== FalseSharingContended (WITH -XX:-RestrictContended, 4 threads x 80,000,000 ops) ===
Adjacent volatile fields       | runs:  262,  258,  267 ms | best:  258 ms
@Contended volatile fields     | runs:   29,   26,   26 ms | best:   26 ms
Manual 128B padded fields      | runs:   28,   26,   26 ms | best:   26 ms
--- Shared logical counter (4 threads x 20,000,000 increments) ---
AtomicLong (1 shared line)     | runs: 2552, 2790, 2764 ms | best: 2552 ms
LongAdder (@Contended Cells)   | runs:  162,  148,  147 ms | best:  147 ms</div>

<p>Các con số đo thật nói lên tất cả:</p>
<ul>
  <li>Khi thiếu <code>-XX:-RestrictContended</code>, <code>@Contended</code> tốn <strong>240 ms</strong> — bị bỏ qua hoàn toàn, chậm y như các trường đứng sát nhau (223 ms)!</li>
  <li>Vừa thêm <code>-XX:-RestrictContended</code>, <code>@Contended</code> tụt từ <strong>240 ms xuống 26 ms</strong> (nhanh hơn gần 10 lần). Lưu ý rằng <code>ManualPaddedCounters</code> cũng đạt 26 ms trong lần đo này chỉ là do may mắn có bố cục trường thuận lợi trên bản JDK này — việc đặt toàn bộ biến đệm trong <em>cùng một lớp</em> không phải mốc chuẩn đảm bảo mang đi mọi JVM, vì HotSpot được quyền xếp lại thứ tự trường trong cùng một lớp.</li>
  <li>Với bộ đếm logic dùng chung, <code>LongAdder</code> có sẵn của JDK giảm từ <strong>2.552 ms</strong> (<code>AtomicLong</code>) xuống <strong>147 ms</strong> (nhanh hơn khoảng 17 lần) mà <em>không cần</em> bất kỳ cờ <code>--add-exports</code> hay <code>-XX:-RestrictContended</code> nào, vì <code>Striped64.Cell</code> được nạp bởi bootstrap classloader của JDK!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn <code>@Contended</code> vào mã ứng dụng mà quên cờ JVM hoặc đệm bừa bãi.</strong> Thứ nhất, <code>jdk.internal.vm.annotation.Contended</code> là API nội bộ của JDK: biên dịch cần <code>--add-exports</code> và kích hoạt cần <code>-XX:-RestrictContended</code> — thiếu cờ này, HotSpot im lặng bỏ qua lớp đệm mà không báo bất kỳ cảnh báo nào. Thứ hai, HotSpot có quyền tự sắp xếp lại thứ tự trường bên trong một lớp, nên cách đệm tay trong một lớp như <code>ManualPaddedCounters</code> ở Demo 4 đạt 26 ms chỉ nhờ bố cục may mắn trên bản JDK này (các thư viện hiệu năng cao như Disruptor, Netty thường tách lớp đệm qua chuỗi kế thừa lớp cha để ép thứ tự bộ nhớ). Trong dịch vụ backend hằng ngày, hãy ưu tiên theo đúng thứ tự: (1) cộng dồn trong biến cục bộ rồi công bố một lần, (2) dùng <code>LongAdder</code> / <code>ConcurrentHashMap</code> của JDK, và (3) chỉ đệm tay hoặc bật <code>@Contended</code> sau khi profiler chứng minh nút thắt thật sự nằm ở tranh chấp dòng cache.</p></div>

<h3>4. <code>jcstress</code> là gì — kiểm thử chính Mô hình Bộ nhớ Java (JMM)</h3>
<p>Giả sử bạn tự viết một cấu trúc không khoá (lock-free) hoặc một singleton double-checked locking (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Bài 8.2</a>). Bạn chạy khung stress 3 chốt ở trên 5.000 vòng và thấy <code>0/5.000</code> lỗi. Vậy mã của bạn đã chuẩn JMM chưa? <strong>Chưa chắc!</strong></p>

<p>Vòng stress tự viết chỉ chạy trong <em>một</em> tiến trình JVM, với <em>một</em> bộ cờ JIT và trên <em>một</em> kiến trúc CPU. Những lỗi tinh vi của mô hình bộ nhớ — như <strong>Store Buffering</strong> (Luồng 1 ghi <code>x = 1</code> rồi đọc <code>y</code>; Luồng 2 ghi <code>y = 1</code> rồi đọc <code>x</code>; liệu cả hai có thể cùng đọc ra <code>0</code>?), <strong>công bố không an toàn</strong> (unsafe publication) một trường không <code>final</code>, hay thiếu hàng rào bộ nhớ trên ARM64 so với x86 — có thể chỉ lộ ra ở một tầng biên dịch C1/C2 nhất định, một cách xếp lõi CPU cụ thể, hoặc 1 lần trong 10 triệu lượt chạy.</p>

<p>Nếu vòng stress thường giống như lái thử xe tốc độ cao ngoài đường, thì <strong>OpenJDK <code>jcstress</code> (Java Concurrency Stress)</strong> là đường hầm gió kết hợp bàn rung động đất chuyên dụng cho Mô hình Bộ nhớ Java. Được phát triển ngay trong nhóm OpenJDK Code Tools, <code>jcstress</code> là khung kiểm thử giúp kiểm chứng JVM, thư viện JDK và mã lock-free của người dùng theo đúng đặc tả JMM:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khai báo State &amp; Actor</span><span class="lz-d">Bạn viết một lớp test nhỏ gắn <code>@JCStressTest</code>, <code>@State</code> và từ hai hàm <code>@Actor</code> trở lên (thêm <code>@Arbiter</code> tuỳ chọn chạy sau khi mọi actor kết thúc).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân loại kết quả (Outcome)</span><span class="lz-d">Mỗi bộ kết quả có thể xảy ra (vd <code>"0, 0"</code>, <code>"1, 1"</code>) được gán nhãn <code>ACCEPTABLE</code> (hợp lệ), <code>ACCEPTABLE_INTERESTING</code> (hợp lệ nhưng hiếm — do sắp xếp lại lệnh), hoặc <code>FORBIDDEN</code> (cấm — là bug!).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Fork ma trận JVM</span><span class="lz-d">Tuỳ phiên bản và cấu hình/profile, <code>jcstress</code> thường tự tách nhiều tiến trình JVM qua nhiều chế độ biên dịch (interpreter, C1, C2) cùng các tuỳ chọn VM khác nhau, chạy hàng triệu đối tượng <code>@State</code> với các bước nhảy bộ nhớ (stride) và cấu hình lập lịch đa dạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bảng tần suất &amp; phán quyết</span><span class="lz-d">Tổng hợp số lần xuất hiện từng kết quả thành báo cáo HTML/console. Chỉ cần 1 lần trên 50.000.000 rơi vào <code>FORBIDDEN</code> là bài test đánh đỏ ngay lập tức.</span></div>
</div>

<p>Dưới đây là một bài test <code>jcstress</code> kinh điển kiểm tra hiện tượng Store Buffering giữa biến thường và <code>volatile</code> (<strong>lưu ý:</strong> để chạy <code>StoreBufferingTest</code>, bạn cần tạo dự án từ <strong><code>jcstress</code> Maven archetype</strong> chính thức để đóng gói <code>jcstress-core</code> cùng annotation processor thành tệp JAR chạy được — không thể chạy trực tiếp bằng lệnh <code>java File.java</code> thuần):</p>
<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ OpenJDK jcstress (chạy qua jcstress Maven archetype — không chạy ở đây)</span>
import org.openjdk.jcstress.annotations.*;
import org.openjdk.jcstress.infra.results.II_Result;

@JCStressTest
@Outcome(id = "0, 0", expect = Expect.ACCEPTABLE_INTERESTING, desc = "Cả hai không thấy lệnh ghi của nhau (store buffering / sắp xếp lại lệnh)")
@Outcome(id = "0, 1", expect = Expect.ACCEPTABLE, desc = "Actor 2 chạy trước khi lệnh ghi của Actor 1 hiển thị")
@Outcome(id = "1, 0", expect = Expect.ACCEPTABLE, desc = "Actor 1 chạy trước khi lệnh ghi của Actor 2 hiển thị")
@Outcome(id = "1, 1", expect = Expect.ACCEPTABLE, desc = "Cả hai đều thấy lệnh ghi của nhau")
@State
public class StoreBufferingTest {
    int x, y; <span class="tok-comment">// Đổi thành 'volatile int x, y;' thì "0, 0" trở thành FORBIDDEN theo JMM!</span>

    @Actor
    public void actor1(II_Result r) {
        x = 1;
        r.r1 = y;
    }

    @Actor
    public void actor2(II_Result r) {
        y = 1;
        r.r2 = x;
    }
}</code></pre>

<p><strong>Giải mã <code>"0, 0"</code>, <code>ACCEPTABLE_INTERESTING</code> và store buffering:</strong> vì sao cả hai actor đều có thể đọc ra <code>0</code> khi <code>x</code> và <code>y</code> là <code>int</code> thường? Mỗi lõi CPU đặt lệnh ghi (<code>x = 1</code>, <code>y = 1</code>) vào <em>bộ đệm ghi cục bộ</em> (store buffer) trước khi đẩy ra cache dùng chung, nên lệnh đọc biến kia có thể chạy trước từ cache và vẫn thấy <code>0</code> (trình biên dịch JIT cũng có thể đổi thứ tự ghi-rồi-đọc trên hai biến thường độc lập). Theo Mô hình Bộ nhớ Java (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Bài 8.2</a>), <code>int x, y</code> thường không có thứ tự đồng bộ nên <code>"0, 0"</code> là kết quả <em>hợp lệ</em> — <code>jcstress</code> gắn nhãn <code>Expect.ACCEPTABLE_INTERESTING</code> (hợp lệ, hiếm gặp, và đáng chú ý vì chứng tỏ việc sắp xếp lại lệnh thật sự xảy ra). Ngược lại, khi đổi thành <code>volatile int x, y</code>, mọi thao tác đọc/ghi <code>volatile</code> đều tuân theo một thứ tự đồng bộ toàn cục (<strong>tính nhất quán tuần tự</strong> — sequential consistency ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Bài 8.2</a>): một trong hai lệnh ghi <code>x = 1</code> hoặc <code>y = 1</code> bắt buộc xảy ra trước, nên ít nhất một actor <em>phải</em> thấy <code>1</code> — vì thế kết quả <code>"0, 0"</code> bị cấm (<code>FORBIDDEN</code>).</p>

<p>Mỗi công cụ kiểm thử đa luồng phục vụ một câu hỏi khác nhau — chọn đúng công cụ giúp bạn không tốn hàng giờ vô ích:</p>
<table>
<thead>
<tr><th>Công cụ</th><th>Câu hỏi chính nó trả lời</th><th>Thời gian chạy (ước lượng)</th><th>Khi nào nên dùng</th></tr>
</thead>
<tbody>
<tr><td><strong>Unit test JUnit 5</strong></td><td>Logic nghiệp vụ đơn luồng có đúng không?</td><td>Ước lượng vài mili giây</td><td>Mọi lớp, mọi pull request</td></tr>
<tr><td><strong>Vòng stress 3 chốt / spin gate</strong></td><td>Bất biến nghiệp vụ có giữ vững khi nhiều luồng va chạm thật không?</td><td>Ước lượng 50 ms – 3 giây</td><td>Cache, rate limiter, pool, máy trạng thái trong CI</td></tr>
<tr><td><strong>OpenJDK <code>jcstress</code></strong></td><td>Thuật toán lock-free / JMM / <code>VarHandle</code> có vi phạm thứ tự bộ nhớ không?</td><td>Ước lượng nhiều phút (tuỳ profile &amp; số JVM fork)</td><td>Cấu trúc dữ liệu không khoá, thư viện đồng thời, kiểm chứng JMM</td></tr>
<tr><td><strong>OpenJDK JMH</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>)</td><td>Thông lượng / độ trễ sau làm nóng và tránh tối ưu mã chết là bao nhiêu?</td><td>Ước lượng nhiều phút (tuỳ cấu hình fork/warmup)</td><td>Đo hiệu năng vi mô (kể cả đo false sharing chuẩn xác)</td></tr>
</tbody>
</table>

<h3>5. Checklist review mã đa luồng — và bắt lỗi thật trên CTCache</h3>
<p>Kiểm thử chỉ chứng minh được sự <em>tồn tại</em> của race, không bao giờ chứng minh 100% rằng không còn race nào. Vì thế các nhóm senior luôn kết hợp vòng stress với một bộ <strong>checklist review mã đa luồng</strong> mỗi khi duyệt PR chạm tới luồng, cache, pool hoặc bean dùng chung:</p>

<ol>
  <li><strong>Trạng thái thay đổi dùng chung &amp; công bố an toàn (safe publication):</strong> Mọi trường dùng chung giữa các luồng đã bất biến (<code>final</code> + đối tượng bất biến), được bảo vệ bởi một khoá ghi rõ, gắn <code>volatile</code> (cờ trạng thái đơn), hay dùng lớp atomic chưa? Có đối tượng nào làm lọt tham chiếu <code>this</code> ra luồng khác khi constructor chưa chạy xong không?</li>
  <li><strong>Thao tác kép (compound action) trên collection an toàn đa luồng:</strong> Mã có nối hai lời gọi trên <code>ConcurrentHashMap</code> hay <code>AtomicInteger</code> — như <code>if (!map.containsKey(k)) map.put(k, v)</code> hoặc <code>if (map.size() &lt; max) map.put(k, v)</code> — không? Từng hàm riêng lẻ an toàn đa luồng <strong>không</strong> làm tổ hợp của chúng trở thành nguyên tử! Hãy thay bằng <code>compute</code> / <code>putIfAbsent</code> / đặt chỗ CAS / khoá.</li>
  <li><strong>Phạm vi khoá, đối tượng khoá &amp; thứ tự khoá:</strong> Đối tượng khoá đã là trường <code>private final</code> riêng chưa (cấm <code>synchronized</code> lên <code>this</code>, chuỗi hằng <code>String</code> hoặc <code>Integer</code>)? Mọi lời gọi I/O, HTTP, CSDL chậm đã đặt ngoài khối khoá chưa? Khi cần giữ hai khoá cùng lúc, đã có thứ tự khoá toàn cục chưa (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Bài 10.1</a>)?</li>
  <li><strong>Lỗi sống còn (liveness), thread pool &amp; virtual thread:</strong> Pool có giới hạn hàng đợi chưa (tránh <code>Executors.newFixedThreadPool</code> hàng đợi vô hạn trước tải ngoài)? Có tác vụ cha nào chặn chờ tác vụ con chạy trên <em>cùng một pool</em> không? Trên JDK 21 với virtual thread, có lời gọi chặn I/O nào nằm trong <code>synchronized</code> gây ghim carrier (pinning trước JDK 24) không?</li>
  <li><strong>Ngoại lệ &amp; cờ ngắt (interruption):</strong> Mọi khối <code>catch (InterruptedException e)</code> đã khôi phục <code>Thread.currentThread().interrupt()</code> hoặc thoát sạch chưa? Ngoại lệ trong <code>ExecutorService.submit()</code> có được đọc qua <code>Future.get()</code> hoặc ghi log qua <code>UncaughtExceptionHandler</code> chưa?</li>
  <li><strong>Khả năng kiểm thử &amp; tranh chấp dòng cache:</strong> Test đa luồng đã dùng cổng xuất phát, timeout, gom <code>Throwable</code> ở luồng con và kiểm bất biến chưa (tuyệt đối không đoán mò bằng <code>Thread.sleep(500)</code>)? Bộ đếm tải cao đã dùng <code>LongAdder</code> hoặc cộng dồn cục bộ thay vì đập vào cùng một dòng cache chưa?</li>
</ol>

<p><strong>Chạy thử từng bước (Demo 5 — áp mục #2 của checklist vào CTCache):</strong> lỗi rất hay gặp khi đi làm/làm đồ án SWP391 là dev đổi <code>HashMap</code> sang <code>ConcurrentHashMap</code> rồi yên tâm rằng bộ đệm giới hạn kích thước của mình đã an toàn đa luồng. Nhìn <code>BuggyBoundedCache.putIfRoom</code>: nó kiểm <code>map.size() &lt; maxEntries</code> rồi gọi <code>map.putIfAbsent(key, value)</code>. Giữa hai dòng đó, tối đa <code>N - 1</code> luồng đồng thời khác cũng vượt qua điều kiện <code>size() &lt; maxEntries</code>! Lỗi này không làm bộ nhớ phình vô hạn tới <code>OutOfMemoryError</code> — vì khi <code>map.size() &gt;= maxEntries</code> thì các lời gọi sau dừng chèn — nên mức vượt trần mỗi đợt bị chặn ở khoảng số luồng ghi đồng thời (tối đa khoảng <code>maxEntries + N</code>, kể cả khi lặp lại). Tuy vậy, nó phá vỡ thẳng <strong>bất biến giới hạn dung lượng</strong> (như hạn mức suất dùng, giới hạn theo tenant hay rate limit chặt).</p>

<pre><code class="language-java"><span class="tok-comment">// Trích chay/jvc-10-3-kiem-thu-dong-thoi/05-ctcache-stress-checklist.java</span>
<span class="tok-comment">// LỖI: ConcurrentHashMap an toàn từng hàm, nhưng size() + putIfAbsent() là thao tác kép có race!</span>
public boolean putIfRoom(String key, String value) {
    if (map.size() &lt; maxEntries) {
        return map.putIfAbsent(key, value) == null;
    }
    return false;
}

<span class="tok-comment">// SỬA (minh hoạ chỉ thêm): giữ chỗ nguyên tử bằng CAS TRƯỚC khi chèn; trả lại chỗ nếu khoá đã tồn tại</span>
public boolean putIfRoom(String key, String value) {
    while (true) {
        int cur = reserved.get();
        if (cur &gt;= maxEntries) return false;
        if (reserved.compareAndSet(cur, cur + 1)) break;
    }
    if (map.putIfAbsent(key, value) == null) {
        return true;
    }
    reserved.decrementAndGet();
    return false;
}</code></pre>

<pre><code class="language-bash">java chay/jvc-10-3-kiem-thu-dong-thoi/05-ctcache-stress-checklist.java</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy):</p>
<div class="out">BuggyBoundedCache      | maxEntries=40 | violations= 77/300 ( 25.7%) | maxObservedSize=45
AtomicReservedCache    | maxEntries=40 | violations=  0/300 (  0.0%) | maxObservedSize=40</div>

<p>Chỉ trong 300 vòng, <code>BuggyBoundedCache</code> phá vỡ bất biến <code>maxEntries=40</code> tới <strong>77 lần (25,7%)</strong>, vượt trần lên 45 phần tử (nằm trong mức chặn <code>40 + 8</code> luồng) — còn <code>AtomicReservedCache</code> giữ chặt ở <code>40</code> với <strong>0/300 vi phạm</strong>. Dù mức vượt bị chặn bởi số luồng đồng thời chứ không gây <code>OutOfMemoryError</code> vô hạn, mọi bộ giới hạn tốc độ (rate limiter), hạn mức (quota) hay giới hạn suất dùng mà kiểm-rồi-ghi không nguyên tử đều phá vỡ bất biến nghiệp vụ khi có đợt truy cập đồng thời.</p>

<div class="callout warn"><p><strong>Giới hạn của bản sửa &amp; phương án thay thế đơn giản hơn:</strong> (1) <code>AtomicReservedCache</code> ở trên chỉ minh hoạ thao tác thêm (không có <code>remove()</code> hay eviction), nên biến <code>reserved</code> chỉ tăng — trong cache thật có xoá hoặc hết hạn TTL, mọi nhánh xoá đều phải giảm <code>reserved</code> đúng một lần khi phần tử thật sự bị gỡ khỏi map. (2) Ngoài ra, <code>ConcurrentHashMap.size()</code> chỉ trả về <strong>giá trị gần đúng</strong> khi đang có nhiều luồng cập nhật đồng thời (vì nó cộng dồn các bộ đếm phân mảnh mà không khoá toàn bảng), nên càng không được dùng <code>map.size()</code> để chặn trần nghiêm ngặt. (3) Trong dự án thực tế, các phương án đơn giản hơn như <code>Semaphore(maxEntries)</code> (xin giấy phép trước khi chèn, trả lại khi trùng khoá hoặc khi xoá), bọc thao tác bằng khoá, hoặc dùng thư viện cache có giới hạn sẵn như Caffeine thường gọn gàng và ít sai sót hơn tự viết vòng CAS.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<div class="note-ct"><p>Ở các đội Java backend thực tế (chẳng hạn nhóm thực tập OJT tại công ty outsourcing hoặc đội phát triển Spring Boot triển khai qua GitHub Actions), việc kiểm thử mã đồng thời tuân theo bốn quy ước rất cụ thể:</p>
<ul>
  <li><strong>Tách test nhanh trên PR khỏi bộ stress nặng ban đêm:</strong> giữ các bài test stress 200 vòng chạy gọn (~50–500 ms) để chạy ngay trên mọi PR, còn các bộ stress kéo dài nhiều phút hoặc <code>jcstress</code> được gắn nhãn riêng (vd <code>@Tag("stress")</code>) chạy ban đêm trên runner nhiều lõi — vì runner PR 2 vCPU thường che giấu các xen kẽ đa lõi.</li>
  <li><strong>Cấm dùng <code>Thread.sleep</code> để đồng bộ trong test:</strong> thay cổng chốt bằng <code>Thread.sleep(200)</code> vừa làm CI chạy chậm khi máy rảnh, vừa chập chờn (flaky) khi máy CI đông tải. Luôn dùng <code>CountDownLatch</code>, <code>CompletableFuture</code>, hoặc thư viện chờ có điều kiện kèm timeout rõ ràng (như Awaitility trong dự án Spring Boot).</li>
  <li><strong>Thiết kế để test tất định trước, rồi mới thêm stress test:</strong> tiêm <code>Clock</code> (thay vì gọi thẳng <code>System.currentTimeMillis()</code>) và tiêm <code>Executor</code> (thay vì tự <code>new Thread()</code> cứng) để test hết hạn TTL và retry tức thì trong 1 ms, sau đó mới bọc thêm vòng stress có cổng xuất phát để kiểm tra an toàn đa luồng.</li>
  <li><strong>Coi test đa luồng chập chờn là bug ưu tiên cao, KHÔNG bấm "Re-run jobs" cho xanh:</strong> một bài test đồng thời fail 1 trên 20 lần chạy CI nghĩa là có một race 5% đang chờ nổ tung trên production ở mức 1.000 request/giây. Hãy đo tỉ lệ lỗi, tăng số vòng/luồng để tái hiện ổn định trên máy, sửa tận gốc và chứng minh <code>0/500</code> trước khi merge.</li>
</ul></div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] Vì sao một lớp Java đa luồng có lỗi race nhưng chạy JUnit trên máy vẫn xanh 100%?</strong>
    <br><em>Câu trả lời mẫu:</em> Đa số unit test chạy tuần tự trên một luồng; ngay cả test đa luồng viết sơ sài thường tạo luồng nối tiếp không có cổng xuất phát nên luồng trước chạy xong trước khi luồng sau kịp khởi động; <code>AssertionError</code> ném trong luồng con bị nuốt nếu không gom về luồng chính; và test chạy ngắn chưa đủ nóng để HotSpot JIT (vd biên dịch OSR vòng lặp) lộ ra lỗi visibility.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Nếu luồng con trong <code>executor.submit()</code> ném <code>AssertionError</code>, vì sao JUnit vẫn không báo đỏ? → Vì <code>submit()</code> bắt trọn <code>Throwable</code> và gói vào đối tượng <code>Future</code>; nếu luồng test không gọi <code>future.get()</code> thì ngoại lệ không bao giờ được ném lại trên luồng JUnit.
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất "thêm <code>Thread.sleep(100)</code> cho dễ gặp lỗi" hoặc "chạy lại CI vài lần cho xanh".</li>

  <li><strong>[1–2 năm] Vì sao khi viết test stress đa luồng người ta dùng tới BA <code>CountDownLatch</code> (<code>ready</code>, <code>start</code>, <code>done</code>) thay vì chỉ một <code>CountDownLatch(1)</code>?</strong>
    <br><em>Câu trả lời mẫu:</em> Thiếu chốt <code>ready</code>, luồng chính có thể gọi <code>start.countDown()</code> trước khi toàn bộ luồng con kịp khởi tạo và tới <code>start.await()</code>, khiến chúng chạy lệch pha thay vì đồng loạt. Chốt <code>done</code> (có timeout) bảo đảm luồng chính chờ tất cả xong, tạo cạnh happens-before để đọc kết quả an toàn, và fail sớm nếu có deadlock.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Trong Demo 1, vì sao ngay cả 3 chốt <code>CountDownLatch</code> vẫn ra <code>0/200</code> lỗi với hàm kiểm-trừ 1 phát, còn cờ quay <code>volatile</code> lại bắt được <code>170/200</code>? → Một giả thuyết hợp lý là các luồng ngủ tại <code>CountDownLatch.await()</code> phải thức dậy tuần tự qua chuỗi <code>unpark()</code> và bộ lập lịch HĐH (độ trễ thường cỡ micro giây — ước lượng lớn gấp ~1.000 lần cửa sổ race ~2 nano giây), còn chờ quay trên CPU bằng <code>Thread.onSpinWait()</code> tránh ngủ/đánh thức nên các lõi dễ va chạm hơn nhiều (tỉ lệ cụ thể phụ thuộc từng lần chạy và máy, và chỉ nên quay chờ khi <code>số luồng &lt;= số lõi</code>).
    <br><em>Lỗi trả lời hay gặp:</em> Quên đặt timeout cho <code>done.await()</code> (làm treo cứng cả pipeline CI khi gặp deadlock) hoặc dùng lại cùng một <code>CountDownLatch</code> qua nhiều vòng (chốt chỉ dùng 1 lần; muốn dùng lại phải tạo mới hoặc dùng <code>CyclicBarrier</code> / <code>Phaser</code>).</li>

  <li><strong>[3–4 năm] False sharing trên JVM là gì, <code>@jdk.internal.vm.annotation.Contended</code> hoạt động ra sao, và vì sao gắn vào mã của bạn mặc định lại vô tác dụng?</strong>
    <br><em>Câu trả lời mẫu:</em> False sharing xảy ra khi các luồng trên các lõi khác nhau ghi vào những trường độc lập nằm chung một dòng cache phần cứng (64 B trên nhiều CPU x86, 128 B trên Apple Silicon và là giá trị mặc định <code>ContendedPaddingWidth = 128</code> của HotSpot), gây vô hiệu hoá cache qua lại liên tục. <code>@Contended</code> yêu cầu HotSpot chèn đệm 128 byte quanh trường, lớp hoặc nhóm tranh chấp (như <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code>, <code>ForkJoinPool</code>). Tuy nhiên HotSpot bật mặc định <code>RestrictContended = true</code> nên im lặng bỏ qua <code>@Contended</code> ở các lớp không được nạp bởi class loader tin cậy của JDK nếu không truyền <code>-XX:-RestrictContended</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Vì sao ngay cả các lớp trong JDK cũng chỉ dùng <code>@Contended</code> rất chọn lọc (và trên JDK 21, <code>Thread.java</code> không còn gắn <code>@Contended</code> lên các trường <code>threadLocalRandom*</code>) — khi nào thêm <code>@Contended</code> lại làm chậm chương trình? → Chèn đệm 128 byte quanh trường làm tăng dung lượng bộ nhớ của mỗi đối tượng (đáng cân nhắc khi tạo rất nhiều thể hiện), đồng thời tách những trường thường được đọc chung nhau làm giảm tính cục bộ không gian (spatial locality) và tăng L1/L2 cache miss (như Doug Lea ghi chú trong <code>ForkJoinPool.java</code>).
    <br><em>Lỗi trả lời hay gặp:</em> Khẳng định dòng cache "luôn là 64 byte", tưởng <code>@Contended</code> chạy tự động ở mã người dùng, hoặc vội đệm tay trước khi dùng biến cục bộ hay <code>LongAdder</code>.</li>

  <li><strong>[3–4 năm] Khi nào vòng stress JUnit là chưa đủ, và OpenJDK <code>jcstress</code> giải quyết bài toán gì?</strong>
    <br><em>Câu trả lời mẫu:</em> Vòng stress JUnit chỉ kiểm tra bất biến nghiệp vụ trong một tiến trình JVM và một cấu hình JIT; nó khó bắt được lỗi sắp xếp lại lệnh JMM hiếm gặp, lỗi công bố không an toàn, hay lỗi phụ thuộc chế độ biên dịch (như JIT nhấc lệnh đọc cờ không <code>volatile</code> ở cấu hình mặc định trong khi <code>-Xint</code> chạy qua). Tuỳ cấu hình/profile, <code>jcstress</code> thường tự fork nhiều JVM qua nhiều chế độ biên dịch (interpreter/C1/C2) cùng các bộ cờ/bước nhảy bộ nhớ khác nhau, chạy hàng triệu cặp <code>@Actor</code> và đối chiếu từng kết quả với nhãn <code>ACCEPTABLE</code> / <code>FORBIDDEN</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Nếu <code>jcstress</code> ra 0 kết quả <code>FORBIDDEN</code> trên máy x86_64, liệu mã lock-free đó đã chắc chắn đúng trên ARM64 chưa? → Chưa! x86_64 có mô hình bộ nhớ phần cứng mạnh hơn (TSO) so với ARM64 (yếu hơn nhiều); thiếu một hàng rào acquire/release có thể qua trót lọt trên x86 nhưng vỡ ngay trên ARM64 (Apple Silicon / AWS Graviton). Phải suy luận từ đặc tả JMM và test trên cả phần cứng bộ nhớ yếu.
    <br><em>Lỗi trả lời hay gặp:</em> Nhầm lẫn <code>jcstress</code> (kiểm thử tính đúng đắn &amp; JMM) với JMH (đo hiệu năng vi mô).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Tình huống: trước khi bước vào <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Bài 10.4 (Lab chương 10 + Mốc dự án CTCache 10)</a>, bạn muốn dựng sẵn bộ kiểm thử đa luồng đáng tin ngay trên máy JDK 21 của mình.</p>
<ol>
  <li>Chạy <code>java chay/jvc-10-3-kiem-thu-dong-thoi/01-green-test-hides-race.java</code> và ghi lại số vòng lỗi của các chế độ 2, 3, 4. Thử thêm <code>synchronized</code> cho <code>NaiveQuotaGate.tryAcquire()</code> rồi chạy lại để xác nhận chế độ 4 tụt về <code>0/200</code>.</li>
  <li>Chạy <code>java chay/jvc-10-3-kiem-thu-dong-thoi/02-start-gate-stress-harness.java</code>. Tự bổ sung biến thể thứ tư <code>SynchronizedBucket</code> dùng <code>synchronized boolean take()</code> và so sánh cả tỉ lệ lỗi (phải là <code>0/200</code>) lẫn tổng thời gian mili giây với <code>CasBucket</code>.</li>
  <li>Chạy <code>chay/jvc-10-3-kiem-thu-dong-thoi/03-visibility-jit-hoisting.java</code> theo ba chế độ: <code>-Xint</code>, <code>-XX:TieredStopAtLevel=1</code> (chỉ C1 — bài chưa đo riêng), và mặc định (tiered JIT). Tự quan sát trên máy bạn chế độ nào kích hoạt loop hoisting trên <code>plainStop</code>.</li>
  <li>Chạy <code>chay/jvc-10-3-kiem-thu-dong-thoi/04-false-sharing-contended.java</code> cả hai trường hợp thiếu và có <code>-XX:-RestrictContended</code>, rồi sửa <code>05-ctcache-stress-checklist.java</code> thêm lớp <code>SynchronizedBoundedCache</code> để kiểm chứng <code>0/300</code> vi phạm.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tái hiện được trên chính máy mình (a) <code>&gt; 0/200</code> vòng lỗi bằng spin gate và <code>0/200</code> sau khi sửa, (b) <code>plainStop</code> dừng gọn dưới <code>-Xint</code> nhưng treo dưới cấu hình JIT mặc định, (c) tốc độ <code>@Contended</code> chỉ tăng vọt khi có cờ <code>-XX:-RestrictContended</code>, và (d) <code>0/300</code> vi phạm trên <code>BoundedCacheCompoundRace</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Start gate (cổng xuất phát)</span><span class="v">Hàng rào đồng bộ (cặp chốt <code>ready</code> + <code>start</code>, cổng tái sử dụng <code>CyclicBarrier</code>/<code>Phaser</code>, hoặc cờ quay <code>volatile</code>) giữ tất cả luồng con ở vạch xuất phát để chúng lao vào vùng găng cùng lúc.</span></div>
<div class="kv"><span class="k">Spin barrier / <code>Thread.onSpinWait()</code> (chốt quay chờ)</span><span class="v">Vòng chờ bận trên cờ <code>volatile</code> kèm gợi ý phần cứng (chỉ an toàn khi <code>số luồng &lt;= số lõi</code>) giúp tránh độ trễ ngủ/đánh thức của HĐH khi săn lỗi race rộng vài nano giây.</span></div>
<div class="kv"><span class="k">JIT loop hoisting (nhấc lệnh đọc khỏi vòng lặp)</span><span class="v">Tối ưu hợp lệ của HotSpot JIT theo JMM (thường sau khi biên dịch OSR vòng lặp nóng): đưa lệnh đọc trường không <code>volatile</code> ra khỏi vòng lặp lên thanh ghi, khiến vòng lặp qua test dưới <code>-Xint</code> nhưng treo cứng trên production.</span></div>
<div class="kv"><span class="k">False sharing (chia sẻ giả)</span><span class="v">Sụt hiệu năng nặng khi các luồng trên các lõi khác nhau ghi vào biến độc lập nằm chung một dòng cache, làm dòng cache bị vô hiệu hoá qua lại liên tục.</span></div>
<div class="kv"><span class="k"><code>@Contended</code> &amp; <code>-XX:-RestrictContended</code></span><span class="v">Annotation nội bộ của HotSpot giúp đệm trường/lớp theo <code>ContendedPaddingWidth</code> (mặc định 128 B); bị bỏ qua ngoài các class loader tin cậy của JDK trừ khi truyền <code>-XX:-RestrictContended</code>.</span></div>
<div class="kv"><span class="k">OpenJDK <code>jcstress</code></span><span class="v">Khung kiểm thử stress đồng thời chính thức của OpenJDK, tự fork JVM qua nhiều chế độ biên dịch và bộ cờ VM để bắt lỗi sắp xếp lại lệnh và vi phạm JMM.</span></div>
<div class="kv"><span class="k">Compound action (thao tác kép)</span><span class="v">Chuỗi hai hay nhiều lời gọi riêng lẻ an toàn đa luồng (như <code>map.size() &lt; max</code> rồi <code>map.putIfAbsent</code>) nhưng gộp lại KHÔNG nguyên tử nên vẫn có race.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Test chạy tuần tự, tạo luồng lệch pha không cổng xuất phát, <code>AssertionError</code> bị nuốt trong luồng con và mã chạy ngắn chưa được JIT biên dịch đều khiến mã lỗi đa luồng vẫn hiện màu xanh.</li>
  <li>Dùng khung 3 chốt (<code>ready</code>, <code>start</code>, <code>done</code> có timeout) — hoặc cổng tái sử dụng <code>CyclicBarrier</code>/<code>Phaser</code> — kèm gom <code>Throwable</code> từ luồng con để đo tỉ lệ lỗi; chỉ chuyển sang cờ quay <code>volatile</code> với <code>Thread.onSpinWait()</code> khi <code>số luồng &lt;= số lõi CPU</code> và độ trễ đánh thức HĐH che mất race cỡ nano giây.</li>
  <li><code>volatile</code> giải quyết tính nhìn thấy và chặn JIT loop hoisting (chứng minh bằng <code>-Xint</code> vs JIT mặc định), nhưng không bao giờ làm thao tác kép thành nguyên tử — ở Demo 2, cả <code>PlainBucket</code> lẫn <code>VolatileBucket</code> đều phá vỡ giới hạn token.</li>
  <li>HotSpot đệm <code>@Contended</code> mặc định 128 byte (dùng thật trong <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code>, <code>ForkJoinPool</code>), im lặng bỏ qua ngoài các class loader tin cậy của JDK nếu thiếu <code>-XX:-RestrictContended</code>, và trên JDK 21 <code>Thread.java</code> không còn gắn <code>@Contended</code> trên các trường <code>threadLocalRandom*</code>.</li>
  <li>Dùng OpenJDK <code>jcstress</code> (qua <code>jcstress</code> Maven archetype) để kiểm chứng thuật toán không khoá và mô hình bộ nhớ JMM qua nhiều chế độ biên dịch — và đừng nhầm nó với JMH (đo hiệu năng).</li>
  <li>Kết hợp vòng stress với checklist review mã đa luồng: ngay cả <code>ConcurrentHashMap</code> vẫn vi phạm bất biến trần <code>maxEntries</code> nếu nối <code>size()</code> và <code>putIfAbsent()</code> mà không giữ chỗ nguyên tử, dùng <code>Semaphore</code> hoặc khoá.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Kho mã nguồn chính thức của OpenJDK chứa hàng loạt bài test mẫu kiểm chứng visibility, sắp xếp lại lệnh và JMM trên nhiều cấu hình JVM.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 API — CountDownLatch</span><span class="lc-sub">Javadoc chính thức mô tả mẫu cổng start/done và bảo đảm quan hệ happens-before giữa countDown() và await().</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chương 17: Threads and Locks</span><span class="lc-sub">Đặc tả chính thức của Java Memory Model giải thích vì sao HotSpot JIT được quyền nhấc lệnh đọc trường thường ra khỏi vòng lặp khi thiếu happens-before.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 API — LongAdder</span><span class="lc-sub">Bộ đếm phân mảnh chuẩn của JDK dựa trên Striped64.Cell có @Contended để triệt tiêu tranh chấp dòng cache mà không cần cờ JVM.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ForkJoinPool.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — ForkJoinPool.java</span><span class="lc-sub">Đọc trực tiếp ghi chú của Doug Lea về nhóm @Contended ("w", "fjpctl") và đánh đổi giữa tách dòng cache với tính cục bộ dữ liệu.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — 🧪 Lab 10: Liveness, Virtual Threads & Stress Testing + Milestone 10|||10.4 — 🧪 Lab 10: Lỗi sống còn, Virtual Thread & Kiểm thử + Mốc 10",
      slug: "jvc-10-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 10: xử lý ba phiếu sự cố thực tế tại NovaMed Pharmacy về deadlock/điểm mù StampedLock/livelock/NonfairSync, ghim virtual thread qua JFR thật cùng Semaphore bulkhead và StructuredTaskScope, stress harness 3 chốt/bẫy nuốt AssertionError/false sharing @Contended — rồi hoàn thiện Mốc dự án 10 gia cố CTCache không deadlock, 0 ghim JFR và kiểm thử bất biến đa luồng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Lab &amp; Project Milestone 10</span>
<h2>Three production liveness &amp; virtual-thread tickets from NovaMed Pharmacy — then harden CTCache for Milestone 10</h2>
<p class="lead">Deadlocks invisible to JMX, virtual threads silently pinning carriers inside <code>synchronized</code> or <code>&lt;clinit&gt;</code>, and race conditions hiding behind 100% green single-threaded unit tests rarely show up in textbook snippets — they surface when concurrency features collide under real traffic. In this lab you reproduce and fix three Java 21 incident tickets spanning Lessons 10.1 through 10.3, then complete <strong>Project Milestone 10</strong> by making <strong>CTCache</strong> deadlock-free across shards, virtual-thread-ready with zero JFR pinning events, and verified by a repeatable 3-latch stress harness.</p>

<div class="callout ok"><p>↪ Already covered elsewhere on this site (quick recap, not re-taught here): Coffman deadlock conditions, wait-for graphs, and Mars Pathfinder priority inversion appear in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">OS 6.2</a>; introductory virtual threads, Spring Boot Tomcat tuning, and OS-level Java thread comparisons appear in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">OS 4.2</a>; basic race reproduction, HTTP/DB race debugging, and C-level false sharing appear in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Debugging 8.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">OS 5.1</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">OS 4.6</a>; basic Java concurrency exercises appear in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a>. This lab synthesizes <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Lesson 10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a> using all-new <strong>NovaMed Pharmacy Network</strong> incident tickets, live HotSpot thread dumps and JFR recordings, OpenJDK 21 source code, and <strong>CTCache Milestone 10</strong>.</p></div>

<h3>🎯 Scenario: NovaMed Pharmacy Network, week 10 of your Java backend internship</h3>
<p>Picture a national pharmacy chain with hundreds of branches: inter-branch stock transfers that must lock two branch vaults without freezing each other or looping politely in a doorway (deadlock and livelock), a prescription verifier running on JDK 21 virtual threads like thousands of quick customer forms sharing two service desks (carrier threads) where one customer refusing to leave the desk blocks the entire line (pinning), and a controlled-drug daily quota whose single-threaded unit tests passed green while two pharmacists clicking at the same millisecond over-dispensed stock (race condition and false sharing on telemetry counters).</p>
<p>During a seasonal flu surge at <strong>NovaMed Pharmacy Network</strong>, three backend services degraded in production on the same afternoon. Your senior mentor gives you <strong>three standalone Java 21 reproduction tickets</strong> in <code>chay/jvc-10-4-lab/</code> (pure JDK 21, zero external libraries). Work through the strict four-step engineering cycle: <strong>predict the failure → run and collect live JVM evidence (<code>Thread.print -l</code>, JFR, stress counters) → trace the root cause in OpenJDK 21 source → verify the fix and clean shutdown</strong>.</p>

<h3>✅ Required deliverables (Lab section)</h3>
<ol>
  <li>Reproduce and fix <strong>Ticket 1</strong>: trigger a <code>ReentrantLock</code> deadlock across two branch vaults, prove <code>findMonitorDeadlockedThreads()</code> returns <code>null</code> while <code>findDeadlockedThreads()</code> catches it, read the real HotSpot <code>Found one Java-level deadlock</code> dump, expose the <code>StampedLock</code> JMX blind spot, fix cross-vault transfers using deterministic ID ordering + <code>TIE_LOCK</code> (including forced hash collisions), reproduce a 0-progress pure-Java livelock vs randomized backoff, and compare <code>NonfairSync</code> vs <code>FairSync</code> throughput/fairness.</li>
  <li>Reproduce and fix <strong>Ticket 2</strong>: run with <code>-Djdk.virtualThreadScheduler.parallelism=2</code> and JFR enabled; capture real <code>jdk.VirtualThreadPinned</code> events from both <code>&lt;clinit&gt;</code> (<code>NATIVE</code>) and <code>synchronized</code> (<code>MONITOR</code>), prove <code>ReentrantLock</code> unmounts cleanly with zero JFR pinning events and carrier hopping, replace the anti-pattern <code>newFixedThreadPool(2, virtualFactory)</code> with <code>newThreadPerTaskExecutor</code> + <code>Semaphore(2)</code> fail-fast bulkhead, and eliminate orphan sibling threads using JDK 21 preview <code>StructuredTaskScope.ShutdownOnFailure</code>.</li>
  <li>Reproduce and fix <strong>Ticket 3</strong>: prove why a green single-threaded test and a naive multi-threaded test (swallowing child <code>AssertionError</code>s) hide a real check-then-act race on <code>BuggyDispenseQuota</code>; build a 3-latch stress harness (<code>ready</code>/<code>start</code>/<code>done</code> + <code>AtomicReference&lt;Throwable&gt;</code>) catching the race across 250 rounds and confirming <code>0/250</code> violations with a CAS loop; and measure false sharing on adjacent <code>volatile long</code> counters with vs without <code>-XX:-RestrictContended</code> alongside <code>AtomicLong</code> vs <code>LongAdder</code>.</li>
  <li>Complete <strong>Project Milestone 10</strong>: upgrade <strong>CTCache</strong> (or your registered course topic) with deadlock-free cross-shard <code>swap()</code> (ascending shard index locking + <code>ThreadMXBean</code> watchdog), virtual-thread command dispatch with zero JFR pinning events, <code>Semaphore</code> origin bulkhead, preview <code>mgetStructured()</code> orphan cancellation, a built-in 3-latch stress harness, and <code>LongAdder</code> false-sharing-free telemetry.</li>
</ol>

<h3>🧭 Triage workflow and three-ticket map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict the blind spot</span><span class="lz-d">Before running each ticket, predict what JMX misses, which frames pin carrier threads, and why a green test still leaks races.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Capture JVM evidence</span><span class="lz-d">Collect real outputs from HotSpot <code>Thread.print -l</code>, <code>jfr print --events jdk.VirtualThreadPinned</code>, and 250-round stress counters.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Verify in JDK 21 source</span><span class="lz-d">Tie each failure directly to <code>StampedLock</code>, <code>ReentrantLock</code>, <code>Executors</code>, <code>CountDownLatch</code>, and <code>Striped64</code> in OpenJDK 21.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Harden &amp; stress-test</span><span class="lz-d">Verify zero deadlocks, zero JFR pinning events on CTCache, zero swallowed assertions, and a clean <code>jps</code> afterward.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 · Liveness Triage: Deadlock, Blind Spots &amp; Livelock (Lesson 10.1)</div><div class="lz-nsub"><code>findMonitorDeadlockedThreads()</code> vs <code>findDeadlockedThreads()</code>, real <code>Thread.print -l</code> dump, <code>StampedLock</code> blind spot, <code>TIE_LOCK</code>, pure-Java livelock, and <code>NonfairSync</code> vs <code>FairSync</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 · Virtual Thread Pinning, Bulkhead &amp; Structured Scope (Lesson 10.2)</div><div class="lz-nsub"><code>&lt;clinit&gt;</code> &amp; <code>synchronized</code> JFR pinning vs <code>ReentrantLock</code> unmount, why pooling virtual threads breaks design, <code>Semaphore(2)</code> bulkhead, and <code>StructuredTaskScope</code> zero-orphan cancellation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 · Stress Harness, Swallowed Assertions &amp; False Sharing (Lesson 10.3)</div><div class="lz-nsub">Green single-threaded test vs 250-round 3-latch stress harness, <code>AtomicReference&lt;Throwable&gt;</code>, CAS fix, and <code>@Contended</code> with/without <code>-XX:-RestrictContended</code> plus <code>LongAdder</code>.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "Branch transfers froze with ReentrantLock &amp; StampedLock, cold-chain retries burned CPU at 0% progress, and FairSync crushed throughput"</h3>
<p><strong>What happened:</strong> NovaMed's inventory service hit three liveness failures in one week. First, concurrent stock transfers between <code>HN-CauGiay</code> and <code>HCM-Quan1</code> locked vaults in caller order (<code>from → to</code>), deadlocking both branches; the ops script calling <code>findMonitorDeadlockedThreads()</code> reported <em>no deadlock</em> because <code>ReentrantLock</code> is not an object monitor — and when another team swapped in <code>StampedLock</code>, even <code>findDeadlockedThreads()</code> went completely blind! Second, a developer tried avoiding deadlock in cold-chain batch reservation using symmetric <code>tryLock()</code> loops without random backoff, causing two threads to lock, collide, release, and retry in lockstep — burning CPU with zero completed reservations (livelock). <em>What if</em> an attacker sends crafted paired transfer requests (<code>A → B</code> and <code>B → A</code>) concurrently to an unguarded endpoint? Two HTTP requests permanently tie up two worker threads; repeating that wave exhausts the entire server thread pool without tripping CPU alerts — a classic <strong>Liveness Denial-of-Service (Liveness DoS)</strong>.</p>
<p>Run <code>chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java</code> to inspect the real HotSpot <code>Thread.print -l</code> deadlock dump, the <code>StampedLock</code> blind spot, the <code>TIE_LOCK</code> fix, pure-Java livelock vs randomized backoff, and <code>NonfairSync</code> vs <code>FairSync</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java
// Fix 1B: total lock ordering using identityHashCode + TIE_LOCK when hashes collide
static void chuyenThuocAnToan(KhoChiNhanh tu, KhoChiNhanh den, int sl,
                              boolean epTrungHash, AtomicInteger tieHits) {
    int hTu = epTrungHash ? tu.forcedHash : System.identityHashCode(tu);
    int hDen = epTrungHash ? den.forcedHash : System.identityHashCode(den);
    if (hTu &lt; hDen) {
        tu.lock.lock();
        try {
            den.lock.lock();
            try { tu.tonKho -= sl; den.tonKho += sl; } finally { den.lock.unlock(); }
        } finally { tu.lock.unlock(); }
    } else if (hTu &gt; hDen) {
        den.lock.lock();
        try {
            tu.lock.lock();
            try { tu.tonKho -= sl; den.tonKho += sl; } finally { tu.lock.unlock(); }
        } finally { den.lock.unlock(); }
    } else {
        tieHits.incrementAndGet();
        synchronized (TIE_LOCK) { // breaks hash-collision symmetry safely
            tu.lock.lock();
            try {
                den.lock.lock();
                try { tu.tonKho -= sl; den.tonKho += sl; } finally { den.lock.unlock(); }
            } finally { tu.lock.unlock(); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java</code></pre>
<div class="out">=== PHAN A: DEADLOCK ReentrantLock + THREAD DUMP + DIEM MU StampedLock ===
[LOI-ReentrantLock] findMonitorDeadlockedThreads=null, findDeadlockedThreads=2
Found one Java-level deadlock:
=============================
"novamed-transfer-HN-to-HCM":
  waiting for ownable synchronizer 0x000000701f814f50, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "novamed-transfer-HCM-to-HN"

"novamed-transfer-HCM-to-HN":
  waiting for ownable synchronizer 0x000000701f814ec8, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "novamed-transfer-HN-to-HCM"

Java stack information for the threads listed above:
===================================================
"novamed-transfer-HN-to-HCM":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701f814f50&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
[DIEM-MU-StampedLock] s1.state=WAITING, s2.state=WAITING, tongDeadlockJmxVanChiLa=2 (StampedLock vo hinh voi findDeadlockedThreads!)

=== PHAN B: SUA DEADLOCK BANG THU TU KHOA + TIE_LOCK ===
[SUA] epTrungHash=false -&gt; tongTonKho=20000 (k1=10000, k2=10000), tieHits=0
[SUA] epTrungHash=true -&gt; tongTonKho=20000 (k1=10000, k2=10000), tieHits=8000

=== PHAN C: LIVELOCK THUAN JAVA &amp; STARVATION NonfairSync VS FairSync ===
[LOI-Livelock] thanhCong=0/40000, nhaKhoaVoIch=40000, wall=168.4 ms, cpu2Luong=175.7 ms
[SUA-LuiNgauNhien] thanhCong=800/800, nhaKhoaVoIch=0, wall=0.8 ms, cpu2Luong=0.1 ms
[NonfairSync] tongLuot=1138861, min=281853, max=287319, max/min=1.02x, worstWait=0.39 ms
[FairSync   ] tongLuot=92255, min=23049, max=23084, max/min=1.00x, worstWait=2.88 ms</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — exact hex object addresses, millisecond timings, and lock counts will differ on your machine, while the detection gap, conservation of stock, and 0-completion livelock are reproducible).</p>
<p>Read every signal in that output carefully: (1) <code>findMonitorDeadlockedThreads()</code> returned <code>null</code> on a live <code>ReentrantLock</code> deadlock, whereas <code>findDeadlockedThreads()</code> found both threads and HotSpot printed exact matching hex addresses (<code>0x000000701f814f50</code> ↔ <code>0x000000701f814ec8</code>); (2) adding a second deadlock on <code>StampedLock</code> left both threads stuck in <code>WAITING</code> while <code>tongDeadlockJmxVanChiLa</code> stayed at <code>2</code> because <code>StampedLock</code> does not track an owner thread via <code>AbstractOwnableSynchronizer</code>; (3) total lock ordering + <code>TIE_LOCK</code> preserved <code>tongTonKho=20000</code> even when we forced identical hashes (<code>tieHits=8000</code>); (4) symmetric lockstep <code>tryLock()</code> burned <code>175.7 ms</code> of CPU across 40,000 wasted unlocks with <strong>zero</strong> completed reservations (<code>thanhCong=0/40000</code>), while randomized backoff finished <code>800/800</code> in <code>0.8 ms</code>; and (5) in this single 4-thread heavy-contention run, <code>NonfairSync</code> completed far more acquisitions (<code>1,138,861</code> vs <code>92,255</code>) than <code>FairSync</code>, illustrating a common trend — barging often lowers thread park/unpark overhead under contention, while <code>FairSync</code> enforces FIFO order (<code>max/min=1.00x</code>) — though this gap is not a universal law and depends strongly on hold time, thread count, and OS scheduling (as seen in single-run <code>worstWait</code> noise like <code>2.88 ms</code>), so always measure on your own workload.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "no deadlock banner in <code>jstack</code> / JMX means no deadlock."</strong> HotSpot's cycle detector only sees Java monitors (<code>synchronized</code>) and subclasses of <code>AbstractOwnableSynchronizer</code> (<code>ReentrantLock</code>, <code>ReentrantReadWriteLock</code> write locks). Deadlocks involving <code>StampedLock</code>, <code>Semaphore</code>, <code>ReentrantReadWriteLock</code> read locks, or bounded thread-pool starvation produce <strong>no banner at all</strong> — you must inspect stacks parked in <code>WAITING (parking)</code> manually (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Lesson 10.1</a>).</p></div>

<h3>▶️ Ticket 2 — "Virtual threads stalled to 3 waves on 2 carriers, JFR lit up with VirtualThreadPinned, and one failed insurance check left orphan tasks running"</h3>
<p><strong>What happened:</strong> NovaMed migrated its prescription verification endpoint to JDK 21 virtual threads, expecting effortless concurrency. On a small 2-vCPU container (<code>-Djdk.virtualThreadScheduler.parallelism=2</code>), three subtle defects hit at once: (1) a static certificate loader (<code>&lt;clinit&gt;</code>) and a legacy <code>synchronized</code> audit wrapper pinned both carrier threads during 60 ms blocking calls — turning 6 parallel 60 ms waits into 3 serialized waves (~204 ms) even when each virtual thread locked its own distinct object!; (2) a developer tried to cap concurrency toward the external insurance API by putting virtual threads inside <code>Executors.newFixedThreadPool(2, virtualFactory)</code> (pooling virtual threads, which reuses just 2 virtual thread IDs and defeats their design); and (3) when <code>insurance-eligibility</code> failed at 30 ms, the unstructured fan-out left <code>allergy-db</code> running as an orphan thread for another 170 ms. <em>What if</em> a downstream API slows down from 50 ms to 3 seconds while your virtual threads call it inside a <code>synchronized</code> block on JDK 21? Even 2 concurrent slow requests freeze all 2 carrier threads, stalling every unrelated virtual thread on the JVM!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pinned path</span><span class="lz-t"><code>synchronized</code> / <code>&lt;clinit&gt;</code></span><span class="lz-d">Virtual thread calls <code>Thread.sleep(60)</code> while holding a monitor or inside a native frame → <code>parkOnCarrierThread()</code> holds the OS carrier hostage &amp; emits JFR <code>jdk.VirtualThreadPinned</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Carrier starved</span><span class="lz-t">6 tasks ÷ 2 carriers = 3 waves</span><span class="lz-d">The other 4 virtual threads wait in the <code>ForkJoinPool</code> FIFO queue until a carrier unblocks → total wall time ~204 ms instead of ~60 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Unmounted path</span><span class="lz-t"><code>ReentrantLock</code></span><span class="lz-d">Virtual thread parks cleanly via <code>Continuation.yield()</code>, copies its stack frames to heap <code>StackChunk</code>, and frees the carrier immediately for the next task.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">1 wave (~76 ms), 0 JFR pins</span><span class="lz-d">All 6 tasks sleep concurrently on 2 carriers, hop across carriers on resume (<code>carrierHops=5</code>), and emit zero pinning events.</span></div>
</div>

<p>Run <code>02-phieu2-virtual-thread-pinning-va-bulkhead.java</code> with JFR enabled, inspect the real JFR pinning events, and run the JDK 21 preview structured-concurrency check <code>02c-structured-concurrency-preview.java</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-10-4-lab/02-phieu2-virtual-thread-pinning-va-bulkhead.java
// Fix 2A: replace synchronized around blocking work with ReentrantLock (unmounts cleanly on JDK 21!)
lockRieng.lock();
try {
    String truoc = layTenCarrier(Thread.currentThread());
    Thread.sleep(60); // unmounts from carrier -&gt; 0 jdk.VirtualThreadPinned events!
    String sau = layTenCarrier(Thread.currentThread());
    if (!truoc.equals(sau)) soLanNhayCarrier.incrementAndGet();
} finally {
    lockRieng.unlock();
}

// Fix 2B: NEVER pool virtual threads! Spawn 1 VT per task + cap downstream I/O via Semaphore(2)
try (ExecutorService vtExec = Executors.newThreadPerTaskExecutor(
        Thread.ofVirtual().name("med-bhim-", 1).factory())) {
    // inside each task:
    boolean cam = false;
    try {
        cam = bhimBulkhead.tryAcquire(35, TimeUnit.MILLISECONDS);
        if (!cam) { tuChoiNhanh.incrementAndGet(); return; }
        Thread.sleep(90); // simulated downstream insurance check
        thanhCong.incrementAndGet();
    } finally {
        if (cam) bhimBulkhead.release();
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 -XX:StartFlightRecording=filename=chay/jvc-10-4-lab/02-pinning.jfr,settings=default,dumponexit=true chay/jvc-10-4-lab/02-phieu2-virtual-thread-pinning-va-bulkhead.java
jfr print --events jdk.VirtualThreadPinned chay/jvc-10-4-lab/02-pinning.jfr
java --enable-preview --source 21 chay/jvc-10-4-lab/02c-structured-concurrency-preview.java</code></pre>
<div class="out">=== PHAN A: PINNING &lt;clinit&gt; (NATIVE) &amp; synchronized (MONITOR) VS ReentrantLock (parallelism=2) ===
[CLINIT-NATIVE] thread=med-clinit, cert=NOVAMED-CERT-2026, elapsed=74 ms
[LOI-synchronized-chung] 6x60ms noi tiep=397 ms
[LOI-synchronized-rieng] 6x60ms bi ghim tren 2 carrier=204 ms (3 dot ~180ms + JFR VirtualThreadPinned!)
[SUA-ReentrantLock]      6x60ms thao khoi 2 carrier=76 ms (1 dot ~60ms, 0 JFR pin), carriersSeen=2, carrierHops=5

=== PHAN B: ANTI-PATTERN POOL VIRTUAL THREAD VS Semaphore(2) BULKHEAD ===
[LOI-PoolVT] 6 viec tren fixedPool(2, VT): distinctThreadIds=2 (tai dung VT -&gt; sai thiet ke!), elapsed=132 ms
[SUA-SemaphoreBulkhead] 6 viec: distinctThreadIds=6, dinhDongThoi=2, thanhCong=2, tuChoiNhanh=4, permitsConLai=2, elapsed=101 ms</div>
<div class="out">jdk.VirtualThreadPinned {
  startTime = 09:23:30.350 (2026-12-02)
  duration = 69.9 ms
  eventThread = "med-clinit" (javaThreadId = 32, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    Phieu2VirtualThreadPinningVaBulkhead$KhoiTaoTinhCham.&lt;clinit&gt;() line: 27
    ...
  ]
}
…
jdk.VirtualThreadPinned {
  startTime = 09:23:30.822 (2026-12-02)
  duration = 64.1 ms
  eventThread = "med-pin-rieng-1" (javaThreadId = 43, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    Phieu2VirtualThreadPinningVaBulkhead.lambda$phanA_PinningClinitVaMonitorVsLock$2(Object, CountDownLatch) line: 83
    ...
  ]
}</div>
<div class="out">Note: chay/jvc-10-4-lab/02c-structured-concurrency-preview.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
=== PHAN C: UNSTRUCTURED ORPHAN THREAD VS StructuredTaskScope (JDK 21 PREVIEW JEP 453) ===
[LOI-Unstructured] failSau=41 ms (BHYT het han), allergyStillRunningAtFail=true, orphanFinishedAnyway=true
[SUA-StructuredScope] failSau=33 ms (BHYT het han), drugInterrupted=true, allergyInterrupted=true, orphanThreads=0</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — on this run JFR recorded 13 <code>jdk.VirtualThreadPinned</code> events: 1 for <code>med-clinit</code>, 6 for <code>med-pin-0..5</code>, 6 for <code>med-pin-rieng-0..5</code>, and <strong>0</strong> for <code>med-lock-0..5</code>; exact milliseconds and carrier hops vary per run).</p>
<p>Look at how cleanly the three proofs connect: (1) even with <em>zero lock contention</em> (<code>med-pin-rieng-0..5</code> each locking its own private <code>Object</code>), <code>synchronized</code> pinned the 2 carriers and dragged 6 × 60 ms waits out to <code>204 ms</code>, whereas <code>ReentrantLock</code> unmounted cleanly in <code>76 ms</code> with <code>5</code> carrier hops and zero JFR events; (2) <code>newFixedThreadPool(2, virtualFactory)</code> reused just <code>2</code> virtual thread IDs (anti-pattern), whereas <code>newThreadPerTaskExecutor</code> + <code>Semaphore(2)</code> gave all 6 requests their own virtual threads (<code>distinctThreadIds=6</code>) while strictly capping concurrency at <code>dinhDongThoi=2</code> and rejecting 4 excess requests fast (<code>tuChoiNhanh=4, permitsConLai=2</code>); and (3) <code>StructuredTaskScope.ShutdownOnFailure</code> (preview in JDK 21 JEP 453; note that Structured Concurrency remains in preview through JDK 27 JEP 533, with later API adjustments such as <code>open(Joiner...)</code> in JDK 25 JEP 505) immediately interrupted both slow siblings (<code>drugInterrupted=true, allergyInterrupted=true, orphanThreads=0</code>) when insurance failed at 33 ms.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Believing JEP 491 in JDK 24+ removes <em>every</em> form of virtual thread pinning.</strong> JEP 491 (JDK 24 / JDK 25 LTS) fixes <code>MONITOR</code> pinning caused by <code>synchronized</code>, which is huge — <em>however</em>, <code>NATIVE</code> pinning (blocking inside a class static initializer <code>&lt;clinit&gt;</code> like <code>med-clinit</code> above, or inside a JNI/FFM native callback frame) <strong>still pins the carrier thread even on JDK 24+</strong>! Never perform network/disk I/O or <code>Thread.sleep</code> inside a <code>static { ... }</code> block (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>).</p></div>

<h3>▶️ Ticket 3 — "Controlled-drug quota tests stayed 100% green while production over-dispensed, and two unrelated telemetry counters throttled each other"</h3>
<p><strong>What happened:</strong> NovaMed's controlled-drug daily quota (<code>BuggyDispenseQuota</code>) passed 100/100 single-threaded JUnit tests — and even a quick multi-threaded test written by an intern stayed green because the <code>AssertionError</code> thrown inside a worker thread was never propagated back to <code>main</code>! In production, 8 concurrent dispensary terminals blew straight past <code>limit=5</code> and issued up to 8 doses (driving <code>remaining</code> negative). Meanwhile, NovaMed's telemetry class placed two hot <code>volatile long</code> counters (<code>dispensedRx</code> and <code>rejectedRx</code>) side by side in the same object: two CPU cores updating completely independent metrics suffered severe cache-line ping-pong (false sharing) — and adding <code>@Contended</code> did <em>nothing</em> until someone checked HotSpot's <code>RestrictContended</code> default!</p>
<p>Run <code>chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java</code> twice — first with default JVM flags (<code>RestrictContended=true</code>), then with <code>-XX:-RestrictContended</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java
// Fix 3A: 3-latch Stress Harness (ready / start / done) + AtomicReference&lt;Throwable&gt; (never swallow errors!)
CountDownLatch ready = new CountDownLatch(soLuong);
CountDownLatch start = new CountDownLatch(1);
CountDownLatch done = new CountDownLatch(soLuong);
AtomicReference&lt;Throwable&gt; loiDauTien = new AtomicReference&lt;&gt;();
for (int t = 0; t &lt; soLuong; t++) {
    new Thread(() -&gt; {
        ready.countDown();
        try {
            start.await(); // all 8 threads collide at the exact same instant
            if (q.capPhat() &amp;&amp; daCap.incrementAndGet() &gt; hanMuc) {
                throw new AssertionError("Cap vuot tran!");
            }
        } catch (Throwable err) {
            loiDauTien.compareAndSet(null, err); // propagate worker failure to main thread!
        } finally {
            done.countDown();
        }
    }).start();
}
ready.await();
start.countDown();
done.await();

// Fix 3A (production class): lock-free CAS loop replaces check-then-act
public boolean capPhat() {
    while (true) {
        int cur = remaining.get();
        if (cur &lt;= 0) return false;
        if (remaining.compareAndSet(cur, cur - 1)) return true;
    }
}</code></pre>
<pre><code class="language-bash">java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java
java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java</code></pre>
<div class="out">=== PHAN A: TEST XANH GIA, BAY NUOT ASSERTION &amp; STRESS HARNESS 3 CHOT ===
[TEST-DON-LUONG] BuggyDispenseQuota: viPham=0/100 (XANH GIA!)
[BAY-NUOT-ASSERT] Luong main ket thuc BINH THUONG du luong con nem AssertionError=1
[LOI-BuggyQuota] rounds=250, viPham=226/250 (90.4%), maxGranted=8/5, negRem=224, firstErrorCaptured=true
[SUA-CasQuota  ] rounds=250, viPham=0/250 (0.0%), maxGranted=5/5, negRem=0, firstErrorCaptured=false

=== PHAN B: FALSE SHARING (@Contended) &amp; DUNG CHUNG (AtomicLong VS LongAdder) ===
Packed volatile (2 luong x 80M):      102 ms (sum=159999998)
@Contended volatile (2 luong x 80M):  118 ms (sum=159999998)
AtomicLong dung chung (4 luong x 1M): 109 ms (sum=4000000)
LongAdder Striped64   (4 luong x 1M): 26 ms (sum=4000000)</div>
<div class="out">=== PHAN B: FALSE SHARING (@Contended) &amp; DUNG CHUNG (AtomicLong VS LongAdder) ===
Packed volatile (2 luong x 80M):      101 ms (sum=159999998)
@Contended volatile (2 luong x 80M):  28 ms (sum=159999998)
AtomicLong dung chung (4 luong x 1M): 144 ms (sum=4000000)
LongAdder Striped64   (4 luong x 1M): 27 ms (sum=4000000)</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — each output block above is a single un-warmed run on one machine, so exact violation ratios and milliseconds will vary on your machine; notice the first run uses default <code>RestrictContended=true</code> and the second run enables <code>-XX:-RestrictContended</code>). Note also that the <code>90.4%</code> (<code>226/250</code>) failure rate is intentionally amplified because <code>BuggyDispenseQuota.capPhat()</code> inserts <code>Thread.yield()</code> between the check and the decrement (<code>03-phieu3-stress-harness-va-false-sharing.java:28</code>) to widen the race window; real production races without <code>Thread.yield()</code> fire far less often, so real stress suites need many more rounds.</p>
<p>Look at the directional trend across those two outputs: (1) <code>BuggyDispenseQuota</code> sailed through 100/100 single-threaded checks, yet the 3-latch stress harness exposed violations in <code>226/250</code> rounds (<code>maxGranted=8/5, negRem=224, firstErrorCaptured=true</code> — amplified by the demo's <code>Thread.yield()</code>), whereas <code>CasDispenseQuota</code> held firm at <code>0/250</code>; (2) without <code>-XX:-RestrictContended</code>, HotSpot ignores <code>@Contended</code> on our application class, so Packed (<code>102 ms</code>) and <code>@Contended</code> (<code>118 ms</code>) sit in the same ballpark — the small difference between <code>102 ms</code> and <code>118 ms</code> is single-run measurement noise — whereas passing <code>-XX:-RestrictContended</code> isolates the two fields onto separate cache lines and yields a clear directional drop (down to <code>28 ms</code> in this run); and (3) for a shared high-contention counter, <code>LongAdder</code> uses JDK's trusted internal <code>Striped64.Cell</code> (already padded with <code>@Contended</code> without needing any special JVM flags!) and trends substantially faster than <code>AtomicLong</code> (<code>26–27 ms</code> vs <code>109–144 ms</code> across these two single runs). Treat single-run timings as directional evidence only — for rigorous microbenchmarks, run repeated warmed-up iterations or use <strong>JMH</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "250 stress rounds passed with 0 failures" mathematically proves your code is JMM-bug-free.</strong> Stress loops catch gross check-then-act and missing-lock races quickly, but subtle CPU store-buffering or visibility reorderings may only trigger under specific JIT compilations or memory barriers. That is why OpenJDK created <strong>jcstress</strong> (which systematically explores JIT modes and interleavings to test Java Memory Model contracts), and why teams pair stress harnesses with the 6-point concurrency review checklist from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>.</p></div>

<h3>💡 Hints — open one layer at a time</h3>
<p>Try fixing all three tickets on your own first. Read Tier 1 for conceptual direction, Tier 2 for exact JDK 21 APIs and flags, and Tier 3 to double-check your outputs.</p>
<div class="callout ok"><p><strong>Tier 1 — Direction:</strong> (1) Check why <code>ThreadMXBean</code> has <em>two</em> deadlock methods, why <code>StampedLock</code> has no owner thread, why identical <code>identityHashCode</code> breaks naive hash ordering, and why symmetric <code>tryLock()</code> retries without random backoff loop forever. (2) Ask why 6 virtual threads holding 6 <em>different</em> <code>synchronized</code> monitors still serialize on 2 carrier threads, why pooling virtual threads contradicts one-thread-per-task, and how a scope cancels sibling subtasks on failure. (3) Check where an uncaught <code>AssertionError</code> inside a spawned thread goes if <code>main</code> only calls <code>join()</code>, and why HotSpot restricts <code>@Contended</code> on application classes by default.</p></div>
<div class="callout warn"><p><strong>Tier 2 — Exact JDK 21 APIs &amp; flags:</strong> (1) <code>findDeadlockedThreads()</code>, <code>DiagnosticCommand.threadPrint("-l")</code>, <code>System.identityHashCode</code> + <code>synchronized (TIE_LOCK)</code>, <code>ThreadLocalRandom.current().nextInt(...)</code> + <code>Thread.onSpinWait()</code>. (2) <code>-Djdk.virtualThreadScheduler.parallelism=2</code>, <code>-XX:StartFlightRecording=...</code> + <code>jfr print --events jdk.VirtualThreadPinned</code>, <code>ReentrantLock</code>, <code>Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name(...).factory())</code> + <code>Semaphore.tryAcquire()</code>, <code>StructuredTaskScope.ShutdownOnFailure</code> (with <code>--enable-preview --source 21</code>). (3) Three <code>CountDownLatch</code>es (<code>ready</code>, <code>start</code>, <code>done</code>) + <code>AtomicReference&lt;Throwable&gt;</code>, <code>AtomicInteger.compareAndSet</code> loop, <code>--add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended</code>, and <code>LongAdder</code>.</p></div>
<div class="callout danger"><p><strong>Tier 3 — Verification checklist:</strong> Ticket 1 shows <code>findMonitorDeadlockedThreads=null, findDeadlockedThreads=2</code>, real <code>Found one Java-level deadlock</code>, <code>StampedLock</code> blind spot, <code>tongTonKho=20000</code> with <code>tieHits=8000</code>, and livelock <code>thanhCong=0/40000</code> → randomized backoff <code>800/800</code>. Ticket 2 shows JFR pinning on <code>med-clinit</code> and <code>med-pin-*</code> but <strong>0</strong> on <code>med-lock-*</code>, <code>Semaphore(2)</code> bulkhead <code>dinhDongThoi=2, permitsConLai=2</code>, and <code>StructuredTaskScope</code> <code>orphanThreads=0</code>. Ticket 3 shows <code>BuggyDispenseQuota</code> <code>0/100</code> single-threaded vs &gt;50% stress failures, <code>CasDispenseQuota</code> <code>0/250</code>, and <code>@Contended</code> speeding up dramatically once <code>-XX:-RestrictContended</code> is passed.</p></div>

<h3>🔍 Inside the JVM &amp; JDK 21: the collision points unique to Lab 10</h3>
<p>Lessons 10.1–10.3 covered each individual mechanism in depth — below is a compact index back to them, followed by the exact OpenJDK 21.0.9 source lines (verified directly in <code>ngu-canh/jdk-src/</code>) that explain the cross-layer collisions in Lab 10:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Recap 10.1 · Lock internals</span><span class="lz-v"><code>ReentrantLock.Sync.tryLock()</code> barges even on <code>FairSync</code>; <code>AbstractQueuedSynchronizer</code> extends <code>AbstractOwnableSynchronizer</code> while <code>StampedLock</code> does not (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Lesson 10.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Recap 10.2 · Virtual threads</span><span class="lz-v"><code>VirtualThread</code> mounts on a FIFO <code>ForkJoinPool</code> carrier; <code>MONITOR</code> (pre-JDK 24) and <code>NATIVE</code> (<code>&lt;clinit&gt;</code>/JNI) force <code>parkOnCarrierThread()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Recap 10.3 · Stress &amp; padding</span><span class="lz-v"><code>CountDownLatch</code> uses AQS shared state so every memory write made before <code>countDown()</code> is guaranteed to be visible to any thread after <code>await()</code> returns (the <em>happens-before</em> guarantee documented in its Javadoc); <code>Striped64.Cell</code> carries trusted JDK <code>@Contended</code> padding (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>).</span></div>
</div>

<pre><code class="language-java">// Lab 10 Ticket 1 — ngu-canh/jdk-src/StampedLock.java (line 242)
// Does NOT extend AbstractOwnableSynchronizer -&gt; HotSpot ThreadMXBean.findDeadlockedThreads() is blind to it!
public class StampedLock implements java.io.Serializable { ... }

// Lab 10 Ticket 1 — ngu-canh/jdk-src/ReentrantLock.java (lines 125-140)
// Sync.tryLock() performs non-fair CAS barging even on FairSync (unlike tryLockNanos at lines 165-169)
@ReservedStackAccess
final boolean tryLock() {
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) {
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) // overflow
            throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

// Lab 10 Ticket 2 — ngu-canh/jdk-src/Executors.java (lines 268-271)
// One cheap virtual thread per task — NEVER reuse virtual threads inside a fixed pool!
public static ExecutorService newVirtualThreadPerTaskExecutor() {
    ThreadFactory factory = Thread.ofVirtual().factory();
    return newThreadPerTaskExecutor(factory);
}

// Lab 10 Ticket 3 — ngu-canh/jdk-src/CountDownLatch.java (lines 171-185)
// Shared AQS release decrements count to 0 via CAS; for the formal happens-before guarantee
// (all writes before countDown() are visible after await() returns), see the CountDownLatch Javadoc
protected int tryAcquireShared(int acquires) {
    return (getState() == 0) ? 1 : -1;
}
protected boolean tryReleaseShared(int releases) {
    for (;;) {
        int c = getState();
        if (c == 0) return false;
        int nextc = c - 1;
        if (compareAndSetState(c, nextc)) return nextc == 0;
    }
}

// Lab 10 Ticket 3 — ngu-canh/jdk-src/Striped64.java (lines 124-126)
// Trusted JDK class: @Contended pads each Cell by 128 bytes even when RestrictContended=true!
@jdk.internal.vm.annotation.Contended static final class Cell {
    volatile long value;
}</code></pre>

<h3>📝 Grading rubric — 10 points total</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>What earns full marks</th></tr></thead>
<tbody>
<tr><td>Ticket 1 — Deadlock, blind spots, livelock &amp; fairness</td><td>2.5</td><td>Shows <code>findMonitorDeadlockedThreads=null</code> vs <code>findDeadlockedThreads=2</code>, captures real <code>Found one Java-level deadlock</code> dump, exposes <code>StampedLock</code> blind spot, verifies <code>TIE_LOCK</code> under forced hash collision, reproduces 0-progress livelock vs randomized backoff, and explains <code>NonfairSync</code> vs <code>FairSync</code>.</td></tr>
<tr><td>Ticket 2 — Virtual thread pinning, bulkhead &amp; structured concurrency</td><td>2.5</td><td>Records real JFR <code>jdk.VirtualThreadPinned</code> on <code>&lt;clinit&gt;</code> and <code>synchronized</code>, verifies 0 JFR pins + ~3× speedup + carrier hops with <code>ReentrantLock</code>, replaces pooled virtual threads with <code>newThreadPerTaskExecutor</code> + <code>Semaphore(2)</code> bulkhead, and proves 0 orphans with <code>StructuredTaskScope</code>.</td></tr>
<tr><td>Ticket 3 — Concurrent stress harness &amp; false sharing</td><td>2.5</td><td>Demonstrates green single-threaded test + swallowed worker <code>AssertionError</code>, catches &gt;50% race failures with a 3-latch harness + <code>AtomicReference&lt;Throwable&gt;</code>, proves <code>0/250</code> with CAS, and shows <code>@Contended</code> speedup with <code>-XX:-RestrictContended</code> plus <code>LongAdder</code> vs <code>AtomicLong</code>.</td></tr>
<tr><td>Milestone 10 — Hardened, VT-ready, stress-tested CTCache</td><td>2.5</td><td>Upgrades CTCache with ascending-shard-order <code>swap()</code> + deadlock watchdog, virtual-thread dispatch verified at <code>0</code> JFR pinning events, <code>Semaphore</code> bulkhead, preview <code>mgetStructured()</code> orphan cancellation, built-in 3-latch stress suite, <code>LongAdder</code> metrics, and <code>docs/liveness-va-virtual-thread.md</code>.</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Add a <code>RENAME oldKey newKey</code> deadlock stress test:</strong> extend <code>DongCoCtCacheMoc10</code> with an atomic <code>rename(oldKey, newKey)</code> across two shards using the same ascending <code>Math.min(i, j) → Math.max(i, j)</code> write-lock order, then hammer <code>rename("a", "b")</code> and <code>rename("b", "a")</code> simultaneously across 16 virtual threads for 200 rounds and confirm <code>kiemTraDeadlock() == null</code>.</li>
  <li><strong>Measure CPU-bound work on virtual threads:</strong> add a pure SHA-256 hashing loop inside Ticket 2 comparing 20 virtual threads vs 20 platform threads on your machine, confirming why virtual threads do <em>not</em> speed up CPU-bound computation (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>).</li>
  <li><strong>Apply the 6-point concurrency checklist to your own SWP391/OJT codebase:</strong> audit one service class for check-then-act on <code>ConcurrentHashMap</code>, hidden <code>synchronized</code> around I/O, missing lock ordering across two locks, and swallowed worker exceptions (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>).</li>
</ul>

<h3>✅ Reference solutions (finish your own attempt before reading)</h3>
<p>All complete, self-contained Java 21 and Node.js programs live in <code>chay/jvc-10-4-lab/</code> and execute end-to-end via <code>sh chay/jvc-10-4-lab/chay.sh</code>:</p>
<ul>
  <li><strong>Ticket 1 (<code>01-phieu1-deadlock-livelock-starvation.java</code>):</strong> Always use <code>ThreadMXBean.findDeadlockedThreads()</code> (not <code>findMonitorDeadlockedThreads()</code>) for JMX watchdogs, and still inspect raw <code>Thread.print -l</code> dumps when <code>StampedLock</code> or <code>Semaphore</code> is in play. Eliminate multi-lock deadlocks via global ID ordering + <code>TIE_LOCK</code>; break livelock with randomized backoff instead of lockstep retries; start with Java's default <code>NonfairSync</code> as a baseline (higher throughput under contention is a common trend, not a universal law) and benchmark your own workload before switching to <code>FairSync</code> when strict tail fairness is needed.</li>
  <li><strong>Ticket 2 (<code>02-phieu2-virtual-thread-pinning-va-bulkhead.java</code> &amp; <code>02c-structured-concurrency-preview.java</code>):</strong> Never block inside <code>&lt;clinit&gt;</code> or <code>synchronized</code> on virtual threads (switch to <code>ReentrantLock</code> on JDK 21–23, and verify zero <code>jdk.VirtualThreadPinned</code> events in JFR). Never wrap virtual threads in a fixed thread pool — spawn one virtual thread per task and cap downstream concurrency with a fail-fast <code>Semaphore</code> bulkhead. Use <code>StructuredTaskScope.ShutdownOnFailure</code> (preview) to guarantee zero orphan subtasks when a fan-out fails fast.</li>
  <li><strong>Ticket 3 (<code>03-phieu3-stress-harness-va-false-sharing.java</code>):</strong> Never trust a single-threaded test or an uncaptured worker assertion for concurrent classes. Drive concurrent collisions with a 3-latch harness (<code>ready</code>/<code>start</code>/<code>done</code>) + <code>AtomicReference&lt;Throwable&gt;</code> over hundreds of rounds; replace check-then-act with a CAS loop or lock; and use <code>LongAdder</code> instead of rolling your own <code>@Contended</code> flags in production.</li>
</ul>

<h3>🛠 Project Milestone 10 — Liveness-safe, virtual-thread-ready &amp; stress-tested CTCache</h3>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-6-lab">Milestone 9</a>, you added bounded platform thread pools, single-flight coalescing, a <code>Semaphore</code> bulkhead, <code>DelayQueue</code> TTL cleanup, and clean <code>traceId</code> propagation to CTCache. In <strong>Milestone 10</strong>, you harden that engine with all three pillars of Chapter 10: <strong>provable liveness</strong> across multi-shard commands, <strong>zero-pinning virtual-thread I/O dispatch</strong> verified by JFR, and a <strong>built-in 3-latch stress harness</strong> that tests concurrency invariants automatically.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Milestone 14 · Defense</span><span class="lz-v">Defend CTCache architecture, JFR evidence, benchmarks, and concurrency trade-offs</span></div>
  <div class="lz-layer"><span class="lz-k">Milestones 11–13</span><span class="lz-v">JDK design patterns, JFR/profiling &amp; heap/thread dumps, interview storytelling</span></div>
  <div class="lz-layer"><span class="lz-k">Milestone 10 · Now</span><span class="lz-v">Ascending-shard-order <code>swap()</code> + deadlock watchdog, zero-pinning virtual-thread dispatcher verified by JFR, <code>Semaphore</code> bulkhead, preview <code>mgetStructured()</code>, 3-latch stress harness &amp; <code>LongAdder</code> metrics</span></div>
  <div class="lz-layer"><span class="lz-k">Milestones 0–9 · Done</span><span class="lz-v">CLI → memory → immutability → HashMap/LRU → annotations → NIO/AOF → Streams → JPMS → 16-shard lock striping → async pools, single-flight &amp; DelayQueue TTL</span></div>
</div>

<h4>✅ Required</h4>
<ol>
  <li>Implement deadlock-free cross-shard <strong><code>swap(keyA, keyB)</code></strong> by computing <code>i = chiSoManh(keyA)</code> and <code>j = chiSoManh(keyB)</code> and acquiring <code>manh[Math.min(i, j)].rwl.writeLock()</code> strictly before <code>manh[Math.max(i, j)].rwl.writeLock()</code> (or locking once when <code>i == j</code>), plus a <strong><code>kiemTraDeadlock()</code></strong> watchdog calling <code>ThreadMXBean.findDeadlockedThreads()</code>.</li>
  <li>Dispatch concurrent origin loads on <strong>named JDK 21 virtual threads</strong> (<code>Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name("ctcache-vt-", 1).factory())</code>) guarded by a fail-fast <strong><code>Semaphore(3)</code></strong> bulkhead and zero <code>synchronized</code> blocks on I/O paths — then record a real JFR trace under <code>-Djdk.virtualThreadScheduler.parallelism=2</code> and verify <strong><code>0</code> <code>jdk.VirtualThreadPinned</code> events</strong>.</li>
  <li>Implement <strong><code>putIfWithinLimit(key, value, maxEntries)</code></strong> using a CAS slot reservation before shard write-lock insertion (closing the check-then-act capacity overflow bug from Lesson 10.3), and verify both <code>swap()</code> and <code>putIfWithinLimit()</code> under a built-in <strong>3-latch stress harness</strong> (<code>ready</code>/<code>start</code>/<code>done</code> + <code>AtomicReference&lt;Throwable&gt;</code>).</li>
  <li>Verify high-contention telemetry with <strong><code>LongAdder</code></strong> vs shared <strong><code>AtomicLong</code></strong>, and add a preview <strong><code>mgetStructured(keys)</code></strong> check using <code>StructuredTaskScope.ShutdownOnFailure</code> proving zero orphan origin fetches when one key fails fast.</li>
</ol>

<table>
<thead><tr><th>Chapter 10 pillar</th><th>Role in CTCache Milestone 10</th><th>Production hazard it eliminates</th></tr></thead>
<tbody>
<tr><td>Ascending shard lock ordering + JMX watchdog</td><td><code>swap(keyA, keyB)</code> locks <code>min(i, j)</code> before <code>max(i, j)</code>; <code>kiemTraDeadlock()</code> polls JMX</td><td>Eliminates cross-shard deadlocks under opposite concurrent <code>SWAP</code>/<code>RENAME</code> commands.</td></tr>
<tr><td>Virtual threads + <code>ReentrantReadWriteLock</code> + JFR</td><td><code>ctcache-vt-*</code> unmounts cleanly on I/O; 0 <code>synchronized</code> monitors around blocking calls</td><td>Prevents carrier thread pinning on low-vCPU containers; verified objectively by JFR = <code>0</code> events.</td></tr>
<tr><td><code>Semaphore(3)</code> bulkhead (no VT pooling)</td><td>Spawns 1 VT per request while capping concurrent origin DB calls at 3 with 40 ms fail-fast</td><td>Prevents virtual-thread unbounded fan-out from overwhelming PostgreSQL or upstream services.</td></tr>
<tr><td><code>StructuredTaskScope.ShutdownOnFailure</code> (preview)</td><td><code>mgetStructured()</code> cancels slow sibling key fetches immediately when one origin call fails</td><td>Eliminates leaked orphan virtual threads holding sockets after a failed multi-key fetch.</td></tr>
<tr><td>3-latch stress harness + CAS slot reservation</td><td>Hammers <code>swap()</code> (120 rounds) &amp; <code>putIfWithinLimit()</code> (80 rounds) capturing worker errors</td><td>Catches check-then-act overflows and swallowed <code>AssertionError</code>s before merge.</td></tr>
<tr><td><code>LongAdder</code> striped telemetry</td><td>Replaces single-word <code>AtomicLong</code> for hot hit/miss counters</td><td>Eliminates cache-line ping-pong across CPU cores under heavy read/write traffic.</td></tr>
</tbody>
</table>

<h4>⭐ Stretch (optional)</h4>
<ul>
  <li>Add a periodic JMX liveness probe (or CLI <code>HEALTH</code> command) returning <code>OK</code> vs <code>DEADLOCK_DETECTED</code> along with current <code>bulkhead.availablePermits()</code>.</li>
  <li>Run your CTCache stress harness under both <code>-Xint</code> (interpreter mode) and default JIT to observe how timing shifts affect race exposure.</li>
</ul>

<h4>🧭 What this milestone means for each project topic</h4>
<table>
<thead><tr><th>Topic</th><th>Liveness &amp; Virtual Threads</th><th>Concurrent Stress Testing &amp; Metrics</th></tr></thead>
<tbody>
<tr><td>CTCache (default)</td><td>Ascending shard-order <code>swap()</code>/<code>rename()</code>, VT origin dispatcher + <code>Semaphore</code> bulkhead, 0 JFR pinning, <code>mgetStructured()</code></td><td>3-latch stress suite on <code>swap()</code> &amp; <code>putIfWithinLimit()</code> + <code>LongAdder</code> hit/miss counters</td></tr>
<tr><td>Durable job queue</td><td>Ordered lock acquisition for job-state + worker-lease transitions; VT worker runner + <code>Semaphore</code> per-tenant cap + 0 JFR pins</td><td>3-latch stress test proving each job is claimed by at most 1 worker (CAS lease) + <code>LongAdder</code> throughput stats</td></tr>
<tr><td>Rate limiter</td><td>Lock-free CAS token bucket or ordered multi-tier quota locks; VT upstream quota sync + <code>Semaphore</code> bulkhead</td><td>250-round 3-latch stress harness asserting <code>granted &lt;= limit</code> strictly + <code>LongAdder</code> allow/deny telemetry</td></tr>
<tr><td>Chat server</td><td>Ordered room-lock transfer / merge; 1 virtual thread per connection (no <code>synchronized</code> around socket writes) + <code>Semaphore</code> broadcast cap</td><td>3-latch join/leave/broadcast stress suite verifying zero lost messages and zero deadlocks + <code>LongAdder</code> message counters</td></tr>
<tr><td>Log analyzer</td><td><code>StructuredTaskScope</code> parallel file/chunk scanner cancelling remaining chunks on fatal schema error; <code>ReentrantLock</code> sink writer</td><td>3-latch ingestion stress suite verifying exact line counts + <code>LongAdder</code> per-level log counters</td></tr>
<tr><td>Self-chosen</td><td>Total lock ordering on any 2-resource operation, VT I/O with <code>Semaphore</code> bulkhead verified at 0 JFR pins</td><td>Repeatable 3-latch stress harness with <code>AtomicReference&lt;Throwable&gt;</code> + <code>LongAdder</code> hot counters</td></tr>
</tbody>
</table>

<h4>▶️ Multi-shard &amp; virtual-thread safety flow inside <code>DongCoCtCacheMoc10</code></h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Cross-shard order</span><span class="lz-t"><code>min(i, j) → max(i, j)</code></span><span class="lz-d"><code>swap("khoa-bac", "khoa-nam")</code> maps to shards <code>(10, 0)</code> and always locks shard <code>0</code> before shard <code>10</code> — making cycles impossible.</span></div>
  <div class="lz-step"><span class="lz-k">2. VT + Bulkhead</span><span class="lz-t"><code>ctcache-vt-*</code> + <code>Semaphore(3)</code></span><span class="lz-d">6 concurrent misses spawn 6 virtual threads; 3 acquire permits and unmount cleanly on 2 carriers (<code>88 ms</code>), while 3 fail fast to fallback.</span></div>
  <div class="lz-step"><span class="lz-k">3. JFR &amp; Structured</span><span class="lz-t">0 pins + 0 orphans</span><span class="lz-d">Zero <code>synchronized</code> on I/O yields <code>0</code> <code>jdk.VirtualThreadPinned</code> events; <code>mgetStructured()</code> cancels <code>2/2</code> slow siblings in <code>39 ms</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Stress &amp; Metrics</span><span class="lz-t">3-latch + <code>LongAdder</code></span><span class="lz-d">19,200 concurrent swaps and 80 bounded-capacity rounds pass with <code>0</code> violations; <code>LongAdder</code> cuts 8-thread metric time from <code>209 ms</code> to <code>31 ms</code>.</span></div>
</div>

<p>Run the complete Milestone 10 reference implementation (<code>04-ctcache-moc10.java</code> + JFR check + <code>04c-ctcache-moc10-structured.java</code>):</p>
<pre><code class="language-java">// Core excerpt from chay/jvc-10-4-lab/04-ctcache-moc10.java
// 1. Deadlock-free cross-shard swap: always lock Math.min(i, j) before Math.max(i, j)
boolean swap(String keyA, String keyB) {
    int i = chiSoManh(keyA);
    int j = chiSoManh(keyB);
    if (i == j) {
        PhanManh m = manh[i];
        m.rwl.writeLock().lock();
        try { return swapNoiBo(m, keyA, m, keyB); } finally { m.rwl.writeLock().unlock(); }
    }
    PhanManh dau = manh[Math.min(i, j)];
    PhanManh sau = manh[Math.max(i, j)];
    dau.rwl.writeLock().lock();
    try {
        sau.rwl.writeLock().lock();
        try { return swapNoiBo(manh[i], keyA, manh[j], keyB); }
        finally { sau.rwl.writeLock().unlock(); }
    } finally { dau.rwl.writeLock().unlock(); }
}

// 2. Capacity-invariant put: reserve a slot with CAS before locking the shard;
// roll back in finally on duplicate keys OR mid-flight exceptions!
boolean putIfWithinLimit(String key, String value, int maxEntries) {
    PhanManh m = manh[chiSoManh(key)];
    while (true) {
        int cur = soMucHienCo.get();
        if (cur &gt;= maxEntries) return false;
        if (soMucHienCo.compareAndSet(cur, cur + 1)) break;
    }
    boolean inserted = false;
    m.rwl.writeLock().lock();
    try {
        if (m.bang.putIfAbsent(key, value) == null) {
            inserted = true;
            return true;
        }
        return false;
    } finally {
        m.rwl.writeLock().unlock();
        if (!inserted) soMucHienCo.decrementAndGet(); // release slot on duplicate OR exception
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 -XX:StartFlightRecording=filename=chay/jvc-10-4-lab/04-moc10.jfr,settings=default,dumponexit=true chay/jvc-10-4-lab/04-ctcache-moc10.java
jfr print --events jdk.VirtualThreadPinned chay/jvc-10-4-lab/04-moc10.jfr
java --enable-preview --source 21 chay/jvc-10-4-lab/04c-ctcache-moc10-structured.java</code></pre>
<div class="out">[MOC10-VT-BULKHEAD] 6 miss dong thoi (Semaphore=3, parallelism=2): dbOk=3, fallback=3, elapsed=88 ms, bulkheadRejected=3
[MOC10-SWAP-STRESS] shards=(10,0), totalSwaps=19200, baoToanGiaTri=true, deadlock=null, firstErr=null
[MOC10-BOUNDED-STRESS] 80 vong (max=20): viPham=0/80, maxObserved=20/20
[MOC10-METRICS] 8x400k increments -&gt; AtomicLong=209 ms (sum=3200000) vs LongAdder=31 ms (sum=3200000)
[MOC10-FINAL] daTatSach=true, deadlockWatchdog=null</div>
<div class="out">=== JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0 ===</div>
<div class="out">Note: chay/jvc-10-4-lab/04c-ctcache-moc10-structured.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
[MOC10-MGET-STRUCTURED] failedIn=39 ms (Origin timeout cho sku:bad), siblingCancelled=2/2, orphans=0</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — exact milliseconds will vary on your machine). Notice how 3 concurrent 70 ms origin loads completed in <code>88 ms</code> on only <strong>2 carrier threads</strong> (proving clean unmounting!), JFR confirmed <strong><code>0</code> <code>jdk.VirtualThreadPinned</code> events</strong>, 19,200 bidirectional cross-shard swaps between shards <code>10</code> and <code>0</code> ran with <code>deadlock=null</code> and exact value conservation, 80 bounded-capacity stress rounds passed <code>0/80</code> violations, <code>LongAdder</code> trended far faster than <code>AtomicLong</code> under 8-thread contention (<code>31 ms</code> vs <code>209 ms</code> in this run), and <code>mgetStructured()</code> cancelled both slow siblings (<code>2/2</code>) in <code>39 ms</code> with zero orphans.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming CAS slot reservation alone protects <code>soMucHienCo</code> across exceptions, updates, and concurrent <code>DEL</code>/TTL expiry.</strong> Because <code>soMucHienCo</code> is incremented via CAS <em>outside</em> the shard <code>writeLock()</code>, any failure after reservation — whether a duplicate key or an exception thrown inside <code>putIfAbsent()</code> — must roll back via <code>soMucHienCo.decrementAndGet()</code> inside <code>finally</code> (or <code>catch</code>) so slots are never leaked. Likewise, overwriting an already-existing key (an update via <code>put</code>/<code>set</code>) must <strong>not</strong> consume a new slot or increment <code>soMucHienCo</code> (notice <code>set()</code> only increments when <code>m.bang.put(key, value) == null</code>). Finally, every removal or TTL eviction must check <code>m.bang.remove(key) != null</code> inside the shard <code>writeLock()</code> before calling <code>soMucHienCo.decrementAndGet()</code> so concurrent expirations cannot double-decrement.</p></div>

<h4>▶️ Short comparison with Node.js: pinning a Java carrier thread vs blocking the Node.js Event Loop</h4>
<p>Since you already build Express + Next.js services on Node.js (<a href="/courses/nodejs">Node.js</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">OS 3.5 — Event Loop</a>), here is a helpful mental bridge — along with one key difference — for virtual-thread pinning: Java 21's virtual-thread scheduler runs <code>parallelism</code> carrier threads (e.g. 2 carriers on a 2-vCPU container), whereas Node.js runs <strong>1</strong> JavaScript Event Loop thread. In Node.js, because there is only <strong>1</strong> thread, a single 120 ms synchronous CPU busy-wait loop (note that the demo below simulates synchronous CPU busy-waiting rather than blocking I/O) is enough to freeze every pending timer and HTTP request immediately. In Java 21, by contrast, one pinned virtual thread only occupies <strong>1</strong> carrier thread (and the JDK does not compensate with extra carriers when <code>Thread.sleep</code> or I/O blocks inside <code>synchronized</code>); remaining virtual threads keep running on the other carriers, and <em>only when the number of concurrently pinned virtual threads reaches <code>parallelism</code> (≥ <code>parallelism</code>)</em> do all other virtual threads stall waiting for a free carrier. Run <code>chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js</code> to see the single-threaded Node.js side:</p>
<pre><code class="language-javascript">// Excerpt from chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js
async function doDoTreTimer(chanEventLoop) {
  return new Promise((resolve) =&gt; {
    const t0 = performance.now();
    setTimeout(() =&gt; resolve(performance.now() - t0), 20);
    if (chanEventLoop) {
      const hetHan = performance.now() + 120;
      while (performance.now() &lt; hetHan) { /* sync CPU busy-wait freezes Event Loop */ }
    }
  });
}</code></pre>
<pre><code class="language-bash">node chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js</code></pre>
<div class="out">[NODE-OK]  timer 20ms khi Event Loop ranh:      thucTe=21.1 ms
[NODE-LOI] timer 20ms khi bi chan sync 120ms:   thucTe=120.1 ms (tre do bi khoa Event Loop!)</div>
<p>Both runtimes share the same core rule of cooperative multitasking: <strong>never occupy the small shared pool of OS runner threads (Node's 1 Event Loop or Java's <code>parallelism</code> carriers) with uncooperative blocking</strong>. When an operation yields cleanly (<code>await</code> I/O in Node.js; <code>ReentrantLock</code>/socket I/O on Java 21 virtual threads), thousands of concurrent tasks stay responsive; in Node.js a single blocking call stalls everyone immediately, while in Java 21 every pinned virtual thread eats one carrier until <code>≥ parallelism</code> pinned threads stall the entire virtual-thread scheduler.</p>

<h4>📄 Deliverable document: <code>docs/liveness-va-virtual-thread.md</code></h4>
<p><strong>Why ascending shard ordering eliminates wait cycles (and its boundary):</strong> A deadlock requires a cycle in the wait-for graph, which over numbered locks must contain at least one edge going from a higher-numbered lock back down to a lower-numbered lock. Because every thread only acquires locks in strictly ascending index order (<code>min(i, j) → max(i, j)</code>), every wait edge points upward from a smaller lock to a larger lock — no wait chain can ever loop back to a smaller lock, so no cycle can form. <strong>Crucial limitation:</strong> this guarantee only holds when <em>every</em> multi-shard code path in the entire codebase obeys the exact same ascending order (including <code>swap()</code>, <code>rename()</code>, multi-key <code>DEL</code>, etc.); a single out-of-order path breaks the guarantee.</p>
<p>Commit a 1-page engineering note answering four questions: (1) Explain in your own words how ascending shard-index lock ordering eliminates wait cycles in <code>swap()</code> (and what happens if another path like <code>rename()</code> or multi-key <code>DEL</code> violates that order), plus which blind spots still require manual <code>Thread.print -l</code> inspection. (2) Show your real JFR evidence proving <code>0</code> <code>jdk.VirtualThreadPinned</code> events on <code>DongCoCtCacheMoc10</code> and explain why we paired virtual threads with <code>Semaphore(3)</code> instead of a fixed pool. (3) Explain what JEP 491 changes in JDK 24+ and what still pins carriers (<code>&lt;clinit&gt;</code>/JNI). (4) Summarize your 3-latch stress-test invariants and your <code>AtomicLong</code> vs <code>LongAdder</code> measurements.</p>

<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
  <li><code>sh chay/jvc-10-4-lab/chay.sh</code> exits cleanly and prints <code>ALL DONE</code>.</li>
  <li>Ticket 1 captures the real HotSpot <code>Found one Java-level deadlock</code> block, exposes the <code>StampedLock</code> blind spot, proves <code>tieHits=8000</code> conservation, and contrasts <code>thanhCong=0/40000</code> livelock against randomized backoff.</li>
  <li>Ticket 2 records real JFR <code>jdk.VirtualThreadPinned</code> events for <code>med-clinit</code> and <code>med-pin-*</code> while showing 0 pinning events for <code>med-lock-*</code>, and Ticket 2C shows <code>orphanThreads=0</code>.</li>
  <li>Ticket 3 catches check-then-act violations on <code>BuggyDispenseQuota</code>, passes <code>0/250</code> on <code>CasDispenseQuota</code>, and shows <code>@Contended</code> accelerating once <code>-XX:-RestrictContended</code> is enabled.</li>
  <li><code>CtCacheMoc10</code> prints <code>JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0</code>, <code>baoToanGiaTri=true, deadlock=null</code>, <code>viPham=0/80</code>, <code>siblingCancelled=2/2, orphans=0</code>, and <code>jps</code> shows zero lingering processes.</li>
</ul></div>

<h4>📤 Submit</h4>
<ul>
  <li>Repository link + commit/tag completing Milestone 10.</li>
  <li>Real console output (or screenshot) of Tickets 1–3, JFR <code>0</code>-pinning verification, <code>CtCacheMoc10</code>, and <code>docs/liveness-va-virtual-thread.md</code>.</li>
</ul>

<h3>💼 How teams do this at work</h3>
<ul>
  <li><strong>Continuous JFR pinning alerts in staging &amp; production:</strong> before flipping <code>spring.threads.virtual.enabled=true</code> on JDK 21, backend teams run load tests with JFR capturing <code>jdk.VirtualThreadPinned</code> (threshold 20 ms) and audit every third-party JDBC driver, logging appender, or cache library still using <code>synchronized</code> around I/O — or plan their upgrade to JDK 25 LTS (which includes JEP 491).</li>
  <li><strong>Separate concurrency CI job for stress tests:</strong> teams tag multi-round 3-latch stress tests (e.g. <code>@Tag("concurrency")</code>) so they run nightly or on PRs touching shared state without slowing down 5-second unit-test feedback, always failing the build on any captured <code>AtomicReference&lt;Throwable&gt;</code>.</li>
  <li><strong>Deadlock watchdog + thread-dump runbook:</strong> production services expose a lightweight Actuator/health check or Micrometer gauge for <code>ThreadMXBean.findDeadlockedThreads()</code>, while on-call runbooks explicitly remind engineers to take 3 sequential <code>jcmd &lt;pid&gt; Thread.print -l</code> dumps (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>) when CPU is 0% and JMX reports zero deadlocks (checking for <code>StampedLock</code>, <code>Semaphore</code>, or pool starvation).</li>
  <li><strong>Never hand-roll <code>@Contended</code> in application code:</strong> adding <code>-XX:-RestrictContended</code> and <code>--add-exports</code> flags in production breaks strong encapsulation; production Java teams rely on JDK-provided striped primitives (<code>LongAdder</code>, <code>DoubleAdder</code>, <code>ConcurrentHashMap</code>) instead.</li>
</ul>
<div class="note-ct"><strong>Connecting to your real VPS (<code>cuongthai.com</code>):</strong> On a 2-vCPU Docker VPS, <code>jdk.virtualThreadScheduler.parallelism</code> defaults to <code>availableProcessors()</code> as derived by the JVM from container CPU limits (<code>--cpus</code> / cgroup quotas — verify the exact count inside your container with <code>Runtime.getRuntime().availableProcessors()</code>). When your container sees 2 CPUs, you get just <strong>2 carrier threads</strong> — the exact setup we tested in Ticket 2 and Milestone 10! That means even two concurrent calls through a legacy library holding a <code>synchronized</code> lock across a slow 500 ms database or email call on JDK 21 can pin both carriers and stall every other virtual thread immediately. Running a 10-second JFR recording (<code>jfr print --events jdk.VirtualThreadPinned</code>) in staging before deploying catches every pinning hotspot before real users ever feel a freeze.</div>

<h3>🎤 What interviewers will ask</h3>
<p>Note: basic Java OOP and introductory concurrency questions already live in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-2-7-lab-2">Spring Boot 2.7</a>. These four deep Chapter 10 scenario questions target <strong>Fresher → 3–4 years</strong> Java backend interviews:</p>
<ol>
  <li><strong>[Fresher / Junior] Your service is completely frozen at 0% CPU, yet your monitoring script calling <code>ThreadMXBean.findMonitorDeadlockedThreads()</code> returns <code>null</code>. Why might it miss a real deadlock?</strong>
    <br><em>Model answer:</em> <code>findMonitorDeadlockedThreads()</code> only detects cycles involving built-in object monitors (<code>synchronized</code>). If the deadlock involves <code>ReentrantLock</code> (or <code>ReentrantReadWriteLock</code> write locks), you must call <code>findDeadlockedThreads()</code> instead. Even better, if the deadlock involves <code>StampedLock</code>, <code>Semaphore</code>, read locks, or bounded thread-pool starvation, <em>both</em> JMX methods return <code>null</code> because those primitives do not track an exclusive owner thread via <code>AbstractOwnableSynchronizer</code> — so you must inspect a full <code>jcmd &lt;pid&gt; Thread.print -l</code> dump.
    <br><em>Follow-up "why":</em> If you fix a 2-account transfer deadlock by ordering locks with <code>System.identityHashCode(acc)</code>, why do you still need a <code>TIE_LOCK</code> branch? (Because <code>identityHashCode</code> is a 32-bit integer and two distinct objects can collide with the exact same hash; without a tie-breaker lock, the collision path falls back into arbitrary lock order and can still deadlock.)
    <br><em>Common mistake:</em> Assuming <code>System.identityHashCode()</code> is a unique memory address that can never collide.</li>
  <li><strong>[1–2 years] After migrating an I/O-heavy service to JDK 21 virtual threads on a 2-vCPU container, throughput suddenly became <em>worse</em> under load. How do you diagnose whether carrier pinning is the culprit, and how do you fix it?</strong>
    <br><em>Model answer:</em> Capture a short JDK Flight Recorder trace and inspect <code>jfr print --events jdk.VirtualThreadPinned</code> (avoid relying solely on <code>-Djdk.tracePinnedThreads=full</code>, which produces noisy stdout; on JDK 24+, <code>synchronized</code> no longer pins carriers under JEP 491, while JFR <code>jdk.VirtualThreadPinned</code> remains usable for remaining pinning cases). If the stack trace shows <code>parkOnCarrierThread</code> inside a <code>synchronized</code> block performing I/O or sleeping, replace <code>synchronized</code> with <code>ReentrantLock</code> (or upgrade to JDK 24+/25 LTS where JEP 491 unpins <code>synchronized</code>). Also check for blocking inside <code>&lt;clinit&gt;</code> static initializers or JNI calls, which pin carriers even on JDK 24+.
    <br><em>Follow-up "why":</em> Once pinning is fixed, your database starts throwing "too many connections" errors. Why should you add a <code>Semaphore</code> instead of putting virtual threads inside <code>Executors.newFixedThreadPool(20, virtualFactory)</code>? (Virtual threads are cheap to create per task, so there is no reason to pool and reuse them; pooling limits the wrong thing — total concurrent tasks instead of the scarce downstream DB resource — whereas <code>newVirtualThreadPerTaskExecutor()</code> + a <code>Semaphore</code> caps only the scarce DB access while letting all other lightweight work proceed.)
    <br><em>Common mistake:</em> Thinking virtual threads speed up CPU-bound loops or automatically limit downstream database connections.</li>
  <li><strong>[2–3 years] A developer writes a multi-threaded JUnit test for a new rate limiter: spawns 8 threads, asserts <code>granted &lt;= limit</code> inside each thread, calls <code>join()</code> on all 8, and CI turns green. Why is this test dangerously broken?</strong>
    <br><em>Model answer:</em> Two separate flaws hide bugs here. First, JUnit only checks exceptions thrown on the <em>test runner (main) thread</em>; an <code>AssertionError</code> thrown inside a spawned worker thread terminates that worker via its <code>UncaughtExceptionHandler</code> without failing <code>main</code> — you must capture worker failures into an <code>AtomicReference&lt;Throwable&gt;</code> (or collect <code>Future.get()</code>) and rethrow on <code>main</code>. Second, launching 8 threads without a 3-latch start gate (<code>ready</code> + <code>start</code> + <code>done</code>) often lets thread 1 finish before thread 2 even boots, missing the race window completely.
    <br><em>Follow-up "why":</em> Even after adding a 3-latch stress loop of 500 rounds and seeing 0 failures, why might a subtle visibility bug still slip into production? (Stress loops depend on OS scheduling and JIT compilation timing; e.g., C2 loop hoisting or ARM64 store buffering may only manifest under specific warm-up or memory-model interleavings — which is what <code>jcstress</code> tests systematically.)
    <br><em>Common mistake:</em> Adding <code>Thread.sleep(10)</code> inside threads to "make them collide" instead of using a <code>CountDownLatch</code> start gate.</li>
  <li><strong>[3–4 years] Two threads hammer two completely separate <code>volatile long</code> fields inside the same metrics object and throughput collapses by 3–4×. Adding <code>@Contended</code> did not change the benchmark at all. Why, and what should you use in production?</strong>
    <br><em>Model answer:</em> The two <code>volatile long</code> fields sit on the same CPU cache line (64 bytes on x86-64, 128 bytes on Apple Silicon arm64), causing false sharing: every write by Core 1 invalidates Core 2's cache line via the coherency protocol even though they touch different fields. Adding <code>@jdk.internal.vm.annotation.Contended</code> did nothing because HotSpot sets <code>-XX:+RestrictContended</code> to <code>true</code> by default, silently ignoring the annotation on untrusted application classes unless <code>-XX:-RestrictContended</code> and <code>--add-exports</code> are passed. In production, avoid internal JVM flags and use JDK's <code>LongAdder</code> (whose internal <code>Striped64.Cell</code> is trusted by HotSpot and automatically padded) or separate objects/padded stripes.
    <br><em>Follow-up "why":</em> Why did we verify <code>AtomicLong</code> vs <code>LongAdder</code> on a <em>shared</em> counter in Milestone 10 — and when is <code>AtomicLong</code> actually still preferred over <code>LongAdder</code>? (<code>LongAdder</code> trades extra memory and eventually-consistent <code>sum()</code> reads for massive write scalability under contention; when you need an exact atomic sequence number or low-contention read-modify-write like a CAS quota cap, <code>AtomicLong</code>/<code>AtomicInteger</code> is simpler, smaller, and gives exact atomic reads.)
    <br><em>Common mistake:</em> Thinking <code>volatile</code> prevents false sharing — <code>volatile</code> guarantees memory visibility, not cache-line isolation!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run the full Lab 10 suite from the workspace root with <code>sh chay/jvc-10-4-lab/chay.sh</code> and verify every generated <code>.txt</code> report in <code>chay/jvc-10-4-lab/</code>.</li>
  <li>Open <code>chay/jvc-10-4-lab/02b-jfr-pinned.txt</code> and verify that every recorded <code>jdk.VirtualThreadPinned</code> event belongs exclusively to <code>med-clinit</code>, <code>med-pin-*</code>, or <code>med-pin-rieng-*</code> — with <strong>zero</strong> events for <code>med-lock-*</code>.</li>
  <li>Compare <code>chay/jvc-10-4-lab/03a-stress-default-contended.txt</code> against <code>03b-stress-unrestricted-contended.txt</code> to see the exact before/after drop on <code>@Contended volatile</code> once <code>-XX:-RestrictContended</code> is passed.</li>
  <li>In <code>chay/jvc-10-4-lab/04-ctcache-moc10.java</code>, declare a shared monitor field (<code>static final Object PIN_LOCK = new Object();</code> — avoid a non-escaping local <code>new Object()</code> because JIT C2 lock elision could optimize it away), temporarily wrap <code>Thread.sleep(70)</code> inside <code>synchronized (PIN_LOCK) { ... }</code>, re-run with JFR, and confirm <code>04b-ctcache-moc10-jfr.txt</code> jumps from <code>0</code> to at least <code>3</code> pinning events (and wall time climbs). Revert the experiment afterward and run <code>jps</code> to verify zero leftover Java processes.</li>
</ol>
<p><strong>Done when:</strong> <code>sh chay/jvc-10-4-lab/chay.sh</code> prints <code>ALL DONE</code>, Ticket 1 shows <code>Found one Java-level deadlock</code> and <code>thanhCong=0/40000</code> livelock, Ticket 2 shows <code>med-lock-*</code> absent from <code>02b-jfr-pinned.txt</code> and <code>orphanThreads=0</code>, Ticket 3 shows <code>CasDispenseQuota</code> at <code>0/250</code> violations, and <code>CtCacheMoc10</code> prints <code>JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0</code>, <code>baoToanGiaTri=true, deadlock=null</code>, <code>viPham=0/80</code>, and <code>daTatSach=true</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ownable synchronizer</span><span class="v">A lock extending <code>AbstractOwnableSynchronizer</code> (like <code>ReentrantLock</code>) whose owner thread HotSpot tracks and reports in <code>findDeadlockedThreads()</code> and <code>Thread.print -l</code>.</span></div>
  <div class="kv"><span class="k">TIE_LOCK tie-breaker</span><span class="v">A global fallback lock acquired only when two distinct objects collide on identical <code>System.identityHashCode()</code> values during lock-ordering acquisition.</span></div>
  <div class="kv"><span class="k">Livelock</span><span class="v">A liveness failure where threads stay active and consume CPU (repeatedly acquiring, colliding, and releasing locks) while making zero forward progress.</span></div>
  <div class="kv"><span class="k">Carrier pinning</span><span class="v">A state where a virtual thread cannot unmount from its OS carrier thread during blocking (due to <code>synchronized</code> on JDK 21–23 or native/<code>&lt;clinit&gt;</code> frames on all JDKs), emitted in JFR as <code>jdk.VirtualThreadPinned</code>.</span></div>
  <div class="kv"><span class="k">Structured concurrency</span><span class="v">Treating a group of concurrent subtasks (<code>StructuredTaskScope</code>, preview in JDK 21–27) as one lexical unit of work so failure or scope exit cancels siblings and prevents orphan threads.</span></div>
  <div class="kv"><span class="k">3-latch stress harness</span><span class="v">A concurrent test pattern using <code>ready</code>, <code>start</code>, and <code>done</code> <code>CountDownLatch</code> gates plus <code>AtomicReference&lt;Throwable&gt;</code> to align worker collisions and capture child assertions.</span></div>
  <div class="kv"><span class="k">False sharing</span><span class="v">Cache-line invalidation ping-pong caused when two CPU cores write to independent variables that happen to reside on the same 64-byte or 128-byte cache line.</span></div>
  <div class="kv"><span class="k">RestrictContended</span><span class="v">HotSpot diagnostic flag (default <code>true</code>) that ignores <code>@Contended</code> on application classes while honoring it inside trusted JDK classes like <code>Striped64.Cell</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always use <code>findDeadlockedThreads()</code> over <code>findMonitorDeadlockedThreads()</code>, and inspect raw <code>Thread.print -l</code> dumps whenever <code>StampedLock</code>, <code>Semaphore</code>, or pool starvation could hide a deadlock from JMX.</li>
  <li>Prevent cross-resource deadlocks with strict global lock ordering (ascending shard index or <code>identityHashCode</code> + <code>TIE_LOCK</code>), and break <code>tryLock()</code> livelock with randomized backoff rather than lockstep retries.</li>
  <li>Audit JDK 21 virtual threads with JFR <code>jdk.VirtualThreadPinned</code>: replace <code>synchronized</code> around I/O with <code>ReentrantLock</code> (and never block inside <code>&lt;clinit&gt;</code> even on JDK 24+ JEP 491), cap downstream concurrency with <code>Semaphore</code> instead of pooling virtual threads, and cancel sibling subtasks cleanly with <code>StructuredTaskScope</code>.</li>
  <li>Never trust green single-threaded tests or uncaptured worker assertions for shared-state code: build a 3-latch stress harness with <code>AtomicReference&lt;Throwable&gt;</code> and eliminate false sharing with <code>LongAdder</code> instead of JVM-internal <code>@Contended</code> flags.</li>
  <li>CTCache Milestone 10 unites all three lessons of Chapter 10 into a deadlock-free, zero-pinning virtual-thread, stress-tested engine with JFR and metric evidence.</li>
  <li>Next up: test your Chapter 10 mastery in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-5-quiz">Lesson 10.5 — Chapter 10 Quiz</a>, then explore real design patterns inside the JDK in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Chapter 11</a>.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">JEP 444 — Virtual Threads (JDK 21 LTS)</span><span class="lc-sub">Official OpenJDK specification explaining continuations, carriers, pinning, why not to pool virtual threads, and Semaphore bulkheads.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">JEP 491 — Synchronize Virtual Threads without Pinning (JDK 24+)</span><span class="lc-sub">Explains how JDK 24 removes synchronized monitor pinning while clarifying that native and &lt;clinit&gt; frames still pin carriers.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">JEP 453 — Structured Concurrency (JDK 21 Preview)</span><span class="lc-sub">Details StructuredTaskScope.ShutdownOnFailure and how structured lifetimes eliminate orphan subtasks and thread leaks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — StampedLock</span><span class="lc-sub">Official API contract noting non-reentrancy and lack of ownership tracking (the root of the ThreadMXBean deadlock blind spot).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — CountDownLatch</span><span class="lc-sub">Authoritative happens-before memory consistency guarantee powering our 3-latch concurrent stress harness.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Official OpenJDK harness for testing Java Memory Model visibility, reordering, and lock-free contracts beyond unit tests.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Lab chương 10 &amp; Mốc dự án 10</span>
<h2>Ba phiếu sự cố sống còn &amp; virtual thread tại NovaMed Pharmacy — rồi gia cố CTCache cho Mốc dự án 10</h2>
<p class="lead">Deadlock (bế tắc khoá vòng) vô hình trước JMX, virtual thread (luồng ảo) âm thầm ghim luồng mang (<em>carrier pinning</em>) trong <code>synchronized</code> hay <code>&lt;clinit&gt;</code>, và lỗi tranh chấp dữ liệu (<em>race condition</em>) trốn kỹ sau bộ kiểm thử đơn luồng xanh 100 % hiếm khi lộ diện trong ví dụ sách giáo khoa — chúng chỉ nổ khi nhiều cơ chế đa luồng va vào nhau dưới tải thật. Trong bài lab này bạn tái hiện và sửa ba phiếu sự cố Java 21 tổng hợp trọn vẹn Bài 10.1 tới Bài 10.3, sau đó hoàn thiện <strong>Mốc dự án 10</strong> đưa <strong>CTCache</strong> lên mức không deadlock liên phân mảnh, chạy luồng ảo với đúng 0 sự kiện ghim trên JFR, và được kiểm chứng bằng bộ thử tải 3 chốt lặp lại được.</p>

<div class="callout ok"><p>↪ Đã học ở các bài khác trên web (chỉ nhắc lại nhanh, không giảng lại): bốn điều kiện Coffman, đồ thị chờ và sự cố đảo ngược ưu tiên Mars Pathfinder ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">HĐH 6.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">HĐH 6.2</a>; nhập môn virtual thread, tinh chỉnh Tomcat Spring Boot và đo đa luồng mức hệ điều hành ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">Spring Boot 16.2</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">HĐH 4.2</a>; tái hiện race cơ bản, gỡ race HTTP/CSDL và false sharing ở mức C tại <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Gỡ lỗi 8.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">HĐH 5.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">HĐH 4.6</a>; bài tập đa luồng nền ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a>. Bài lab này tổng hợp <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Bài 10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a> qua toàn bộ phiếu sự cố mới của <strong>NovaMed Pharmacy Network</strong>, thread dump HotSpot và bản ghi JFR thật, mã nguồn OpenJDK 21 và <strong>CTCache Mốc 10</strong>.</p></div>

<h3>🎯 Bối cảnh: NovaMed Pharmacy Network, tuần thứ 10 kỳ thực tập OJT Java backend</h3>
<p>Hãy hình dung một chuỗi nhà thuốc toàn quốc có hàng trăm chi nhánh: khâu điều chuyển thuốc giữa hai kho phải khoá hai tủ thuốc mà không tự khoá cứng nhau hay lịch sự nhường đường qua lại mãi ở cửa (deadlock và livelock — khoá sống); quầy kiểm tra đơn thuốc chạy trên virtual thread JDK 21 giống hàng nghìn phiếu khám dùng chung chỉ hai bàn giao dịch (luồng mang — <em>carrier thread</em>), nơi chỉ cần một vị khách ôm chặt mặt bàn không chịu đứng dậy là cả hàng phía sau tắc nghẽn (<em>pinning</em> — ghim luồng mang); và hạn mức phát thuốc kiểm soát theo ngày dù bộ kiểm thử đơn luồng xanh 100 % nhưng hai dược sĩ bấm cùng một mili-giây vẫn cấp vượt trần (race condition) kèm hiện tượng hai biến đếm độc lập đứng sát nhau làm chậm lẫn nhau trong bộ đệm CPU (<em>false sharing</em> — chia sẻ giả).</p>
<p>Đúng đợt cao điểm cúm mùa tại <strong>NovaMed Pharmacy Network</strong>, ba dịch vụ backend cùng lúc xuống cấp trong một buổi chiều. Anh hướng dẫn giao bạn <strong>ba phiếu tái hiện bằng Java 21 thuần</strong> trong <code>chay/jvc-10-4-lab/</code> (không thư viện ngoài). Hãy đi đúng quy trình kỹ sư 4 bước: <strong>đoán chỗ hỏng → chạy thu bằng chứng JVM thật (<code>Thread.print -l</code>, JFR, số liệu stress) → đối chiếu mã nguồn OpenJDK 21 → kiểm chứng bản sửa và tắt sạch tiến trình</strong>.</p>

<h3>✅ Yêu cầu bắt buộc (Phần Lab)</h3>
<ol>
  <li>Tái hiện và sửa <strong>Phiếu 1</strong>: tạo deadlock <code>ReentrantLock</code> giữa hai kho chi nhánh, chứng minh <code>findMonitorDeadlockedThreads()</code> trả <code>null</code> trong khi <code>findDeadlockedThreads()</code> bắt được, đọc khối <code>Found one Java-level deadlock</code> thật từ HotSpot, phơi bày điểm mù JMX của <code>StampedLock</code>, sửa điều chuyển kho bằng thứ tự khoá toàn cục + <code>TIE_LOCK</code> (kể cả khi ép trùng băm), tái hiện livelock thuần Java tiến độ 0 % đối chiếu lùi ngẫu nhiên (<em>randomized backoff</em>), và so sánh thông lượng/công bằng giữa <code>NonfairSync</code> và <code>FairSync</code>.</li>
  <li>Tái hiện và sửa <strong>Phiếu 2</strong>: chạy kèm <code>-Djdk.virtualThreadScheduler.parallelism=2</code> và bật JFR; bắt sự kiện <code>jdk.VirtualThreadPinned</code> thật từ cả <code>&lt;clinit&gt;</code> (<code>NATIVE</code>) lẫn <code>synchronized</code> (<code>MONITOR</code>), chứng minh <code>ReentrantLock</code> tháo sạch khỏi luồng mang với 0 sự kiện JFR và có nhảy luồng mang (<em>carrier hopping</em>), thay phản mẫu (<em>anti-pattern</em>) <code>newFixedThreadPool(2, virtualFactory)</code> bằng <code>newThreadPerTaskExecutor</code> + vách ngăn (<em>bulkhead</em>) <code>Semaphore(2)</code> từ chối nhanh, và diệt luồng mồ côi (<em>orphan thread</em>) bằng <code>StructuredTaskScope.ShutdownOnFailure</code> (bản preview JDK 21).</li>
  <li>Tái hiện và sửa <strong>Phiếu 3</strong>: chứng minh vì sao kiểm thử đơn luồng xanh và kiểm thử đa luồng ngây thơ (nuốt mất <code>AssertionError</code> ở luồng con) che giấu lỗi kiểm-rồi-làm (<em>check-then-act</em>) trên <code>BuggyDispenseQuota</code>; dựng bộ thử tải 3 chốt (<code>ready</code>/<code>start</code>/<code>done</code> + <code>AtomicReference&lt;Throwable&gt;</code>) bắt lỗi qua 250 vòng và xác nhận <code>0/250</code> vi phạm khi dùng vòng lặp CAS; và đo false sharing trên hai trường <code>volatile long</code> liền kề khi có và không có <code>-XX:-RestrictContended</code> song song <code>AtomicLong</code> vs <code>LongAdder</code>.</li>
  <li>Hoàn thiện <strong>Mốc dự án 10</strong>: nâng cấp <strong>CTCache</strong> (hoặc đề tài bạn đã đăng ký ở Mục 0) với lệnh <code>swap()</code> liên phân mảnh không deadlock (khoá theo chỉ số mảnh tăng dần + bộ canh gác <code>ThreadMXBean</code>), bộ điều phối I/O bằng virtual thread đạt 0 sự kiện ghim JFR, vách ngăn <code>Semaphore</code>, lệnh <code>mgetStructured()</code> bản preview huỷ nhánh anh em không để luồng mồ côi, bộ stress harness 3 chốt tích hợp sẵn, và thống kê <code>LongAdder</code> chống false sharing.</li>
</ol>

<h3>🧭 Quy trình gỡ sự cố và bản đồ ba phiếu</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán điểm mù</span><span class="lz-d">Trước khi chạy từng phiếu, đoán xem JMX bỏ sót khoá nào, khung lệnh nào ghim luồng mang, và vì sao test xanh vẫn lọt race.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu bằng chứng JVM</span><span class="lz-d">Lấy output thật từ <code>Thread.print -l</code> của HotSpot, <code>jfr print --events jdk.VirtualThreadPinned</code> và thống kê 250 vòng stress.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đối chiếu JDK 21</span><span class="lz-d">Gắn thẳng từng triệu chứng vào dòng mã nguồn <code>StampedLock</code>, <code>ReentrantLock</code>, <code>Executors</code>, <code>CountDownLatch</code> và <code>Striped64</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gia cố &amp; thử tải</span><span class="lz-d">Xác nhận 0 deadlock, 0 sự kiện ghim JFR trên CTCache, 0 assertion bị nuốt, và kiểm <code>jps</code> sạch tiến trình sau khi xong.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 · Gỡ lỗi sống còn: Deadlock, Điểm mù &amp; Livelock (Bài 10.1)</div><div class="lz-nsub"><code>findMonitorDeadlockedThreads()</code> vs <code>findDeadlockedThreads()</code>, thread dump <code>Thread.print -l</code> thật, điểm mù <code>StampedLock</code>, <code>TIE_LOCK</code>, livelock thuần Java và <code>NonfairSync</code> vs <code>FairSync</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 · Ghim Virtual Thread, Vách ngăn &amp; Phạm vi có cấu trúc (Bài 10.2)</div><div class="lz-nsub">Bắt JFR pinning ở <code>&lt;clinit&gt;</code> &amp; <code>synchronized</code> vs tháo sạch bằng <code>ReentrantLock</code>, vì sao gom VT vào pool là phản mẫu, vách ngăn <code>Semaphore(2)</code> và <code>StructuredTaskScope</code> không luồng mồ côi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 · Stress Harness, Bẫy nuốt Assertion &amp; False Sharing (Bài 10.3)</div><div class="lz-nsub">Test đơn luồng xanh giả vs stress harness 3 chốt 250 vòng, <code>AtomicReference&lt;Throwable&gt;</code>, sửa bằng CAS và đo <code>@Contended</code> có/không <code>-XX:-RestrictContended</code> cùng <code>LongAdder</code>.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Điều chuyển kho treo cứng trên ReentrantLock &amp; StampedLock, đặt kho lạnh đốt CPU tiến độ 0 %, và FairSync làm tụt thông lượng"</h3>
<p><strong>Chuyện đã xảy ra:</strong> Dịch vụ kho thuốc NovaMed dính liền ba lỗi sống còn (<em>liveness</em>) trong một tuần. Thứ nhất, các lượt điều chuyển thuốc đồng thời giữa <code>HN-CauGiay</code> và <code>HCM-Quan1</code> khoá kho theo thứ tự tham số (<code>từ → đến</code>), làm cả hai chi nhánh treo cứng; kịch bản giám sát gọi <code>findMonitorDeadlockedThreads()</code> lại báo <em>không có deadlock</em> vì <code>ReentrantLock</code> không phải monitor — còn khi một đội khác đổi sang <code>StampedLock</code>, ngay cả <code>findDeadlockedThreads()</code> cũng mù hoàn toàn! Thứ hai, một lập trình viên thử tránh deadlock khi giữ chỗ lô thuốc chuỗi lạnh bằng vòng lặp <code>tryLock()</code> đối xứng không có độ trễ ngẫu nhiên, khiến hai luồng cùng lấy khoá 1, đụng khoá 2, cùng nhả rồi thử lại đồng nhịp mãi — đốt CPU mà không đặt xong lô nào (livelock). <em>Nếu… thì sao</em> kẻ xấu gửi đồng thời nhiều cặp request điều chuyển chéo (<code>A → B</code> và <code>B → A</code>) vào API chưa sắp thứ tự khoá? Mỗi cặp khoá chết vĩnh viễn 2 luồng xử lý; chỉ vài chục request là cạn sạch thread pool máy chủ trong khi CPU vẫn 0 % — một đòn <strong>tấn công từ chối dịch vụ bằng lỗi sống còn (Liveness DoS)</strong> kinh điển.</p>
<p>Chạy <code>chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java</code> để nhìn tận mắt thread dump <code>Thread.print -l</code> thật của HotSpot, điểm mù <code>StampedLock</code>, bản sửa <code>TIE_LOCK</code>, livelock thuần Java và độ lệch <code>NonfairSync</code> vs <code>FairSync</code>:</p>
<pre><code class="language-java">// Trích chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java
// Sửa 1B: khoá theo thứ tự toàn cục bằng identityHashCode + TIE_LOCK khi trùng băm
static void chuyenThuocAnToan(KhoChiNhanh tu, KhoChiNhanh den, int sl,
                              boolean epTrungHash, AtomicInteger tieHits) {
    int hTu = epTrungHash ? tu.forcedHash : System.identityHashCode(tu);
    int hDen = epTrungHash ? den.forcedHash : System.identityHashCode(den);
    if (hTu &lt; hDen) {
        tu.lock.lock();
        try {
            den.lock.lock();
            try { tu.tonKho -= sl; den.tonKho += sl; } finally { den.lock.unlock(); }
        } finally { tu.lock.unlock(); }
    } else if (hTu &gt; hDen) {
        den.lock.lock();
        try {
            tu.lock.lock();
            try { tu.tonKho -= sl; den.tonKho += sl; } finally { tu.lock.unlock(); }
        } finally { den.lock.unlock(); }
    } else {
        tieHits.incrementAndGet();
        synchronized (TIE_LOCK) { // phá vỡ đối xứng an toàn khi hai đối tượng trùng hash
            tu.lock.lock();
            try {
                den.lock.lock();
                try { tu.tonKho -= sl; den.tonKho += sl; } finally { den.lock.unlock(); }
            } finally { tu.lock.unlock(); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-10-4-lab/01-phieu1-deadlock-livelock-starvation.java</code></pre>
<div class="out">=== PHAN A: DEADLOCK ReentrantLock + THREAD DUMP + DIEM MU StampedLock ===
[LOI-ReentrantLock] findMonitorDeadlockedThreads=null, findDeadlockedThreads=2
Found one Java-level deadlock:
=============================
"novamed-transfer-HN-to-HCM":
  waiting for ownable synchronizer 0x000000701f814f50, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "novamed-transfer-HCM-to-HN"

"novamed-transfer-HCM-to-HN":
  waiting for ownable synchronizer 0x000000701f814ec8, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "novamed-transfer-HN-to-HCM"

Java stack information for the threads listed above:
===================================================
"novamed-transfer-HN-to-HCM":
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701f814f50&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
[DIEM-MU-StampedLock] s1.state=WAITING, s2.state=WAITING, tongDeadlockJmxVanChiLa=2 (StampedLock vo hinh voi findDeadlockedThreads!)

=== PHAN B: SUA DEADLOCK BANG THU TU KHOA + TIE_LOCK ===
[SUA] epTrungHash=false -&gt; tongTonKho=20000 (k1=10000, k2=10000), tieHits=0
[SUA] epTrungHash=true -&gt; tongTonKho=20000 (k1=10000, k2=10000), tieHits=8000

=== PHAN C: LIVELOCK THUAN JAVA &amp; STARVATION NonfairSync VS FairSync ===
[LOI-Livelock] thanhCong=0/40000, nhaKhoaVoIch=40000, wall=168.4 ms, cpu2Luong=175.7 ms
[SUA-LuiNgauNhien] thanhCong=800/800, nhaKhoaVoIch=0, wall=0.8 ms, cpu2Luong=0.1 ms
[NonfairSync] tongLuot=1138861, min=281853, max=287319, max/min=1.02x, worstWait=0.39 ms
[FairSync   ] tongLuot=92255, min=23049, max=23084, max/min=1.00x, worstWait=2.88 ms</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — địa chỉ hex cụ thể, thời gian ms và số lượt lấy khoá trên máy bạn sẽ khác, nhưng khoảng mù phát hiện, bảo toàn tồn kho và livelock 0 lượt xong luôn tái hiện ổn định).</p>
<p>Đọc kỹ từng tín hiệu trong output thật: (1) <code>findMonitorDeadlockedThreads()</code> trả <code>null</code> ngay khi <code>ReentrantLock</code> đang deadlock, trong khi <code>findDeadlockedThreads()</code> bắt đủ 2 luồng và HotSpot in đúng cặp địa chỉ hex đối chiếu (<code>0x000000701f814f50</code> ↔ <code>0x000000701f814ec8</code>); (2) khi tạo thêm một cặp deadlock trên <code>StampedLock</code>, cả hai luồng nằm cứng ở trạng thái <code>WAITING</code> nhưng <code>tongDeadlockJmxVanChiLa</code> vẫn giữ nguyên <code>2</code> vì <code>StampedLock</code> không theo dõi chủ sở hữu qua <code>AbstractOwnableSynchronizer</code>; (3) thứ tự khoá + <code>TIE_LOCK</code> bảo toàn trọn vẹn <code>tongTonKho=20000</code> ngay cả khi ép trùng hash 100 % (<code>tieHits=8000</code>); (4) vòng lặp <code>tryLock()</code> đồng nhịp đốt <code>175,7 ms</code> CPU qua 40.000 lần nhả khoá vô ích với <strong>0</strong> lượt đặt thành công (<code>thanhCong=0/40000</code>), còn bản lùi ngẫu nhiên xong trọn <code>800/800</code> trong <code>0,8 ms</code>; và (5) trong lần chạy đơn lẻ với 4 luồng tranh chấp dày đặc này, <code>NonfairSync</code> hoàn thành nhiều lượt lấy khoá hơn hẳn <code>FairSync</code> (<code>1.138.861</code> so với <code>92.255</code> lượt), minh hoạ một xu hướng thường gặp — cơ chế chen ngang thường giảm chi phí đỗ/đánh thức luồng khi tranh chấp cao, còn <code>FairSync</code> ưu tiên thứ tự FIFO (<code>max/min=1,00x</code>) — tuy nhiên chênh lệch này không phải định luật cố định mà phụ thuộc mạnh vào thời gian giữ khoá, số luồng và lịch điều phối hệ điều hành (như nhiễu <code>worstWait=2,88 ms</code> ở một lần chạy), nên luôn cần đo trên chính workload của bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "<code>jstack</code> / JMX không hiện dòng deadlock nghĩa là không bị deadlock".</strong> Bộ dò vòng chờ của HotSpot chỉ nhìn thấy monitor Java (<code>synchronized</code>) và các lớp con của <code>AbstractOwnableSynchronizer</code> (<code>ReentrantLock</code>, khoá ghi của <code>ReentrantReadWriteLock</code>). Deadlock liên quan tới <code>StampedLock</code>, <code>Semaphore</code>, khoá đọc của <code>ReentrantReadWriteLock</code> hay chết đói thread pool sẽ <strong>không hề hiện tiêu đề deadlock</strong> — bạn buộc phải tự đọc stack các luồng đang đỗ ở <code>WAITING (parking)</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Bài 10.1</a>).</p></div>

<h3>▶️ Phiếu 2 — "Virtual thread tụt thành 3 đợt trên 2 luồng mang, JFR đỏ rực VirtualThreadPinned, và một nhánh BHYT lỗi để lại luồng mồ côi chạy tiếp"</h3>
<p><strong>Chuyện đã xảy ra:</strong> NovaMed chuyển API kiểm tra đơn thuốc sang virtual thread JDK 21 với kỳ vọng chịu tải mượt mà. Trên container nhỏ 2 vCPU (<code>-Djdk.virtualThreadScheduler.parallelism=2</code>), ba lỗi tinh vi cùng ập tới: (1) khối khởi tạo tĩnh nạp chứng chỉ (<code>&lt;clinit&gt;</code>) và bộ ghi audit dùng <code>synchronized</code> ghim chặt cả 2 luồng mang trong suốt 60 ms chờ — biến 6 lệnh chờ 60 ms song song thành 3 đợt nối đuôi (~204 ms) ngay cả khi mỗi virtual thread khoá một đối tượng riêng hoàn toàn không tranh chấp nhau!; (2) một lập trình viên muốn giới hạn số lời gọi sang cổng bảo hiểm y tế nên đem virtual thread nhét vào <code>Executors.newFixedThreadPool(2, virtualFactory)</code> (gom virtual thread vào pool — tái dùng đúng 2 ID luồng ảo, đi ngược hoàn toàn thiết kế JDK 21); và (3) khi kiểm tra <code>BHYT</code> báo lỗi ở 30 ms, cách gọi song song không cấu trúc để mặc nhánh <code>allergy-db</code> tiếp tục chạy mồ côi thêm 170 ms. <em>Nếu… thì sao</em> API đối tác đột ngột chậm từ 50 ms lên 3 giây trong lúc virtual thread gọi nó bên trong khối <code>synchronized</code> trên JDK 21? Chỉ cần 2 request chậm tới cùng lúc là đóng băng sạch 2 luồng mang, kéo mọi virtual thread khoẻ mạnh khác trên toàn JVM đứng chờ theo!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhánh bị ghim</span><span class="lz-t"><code>synchronized</code> / <code>&lt;clinit&gt;</code></span><span class="lz-d">Virtual thread gọi <code>Thread.sleep(60)</code> khi đang giữ monitor hoặc ở trong khung native → <code>parkOnCarrierThread()</code> giữ luôn luồng mang OS &amp; phát sự kiện JFR <code>jdk.VirtualThreadPinned</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cạn luồng mang</span><span class="lz-t">6 việc ÷ 2 carrier = 3 đợt</span><span class="lz-d">4 virtual thread còn lại nằm chờ trong hàng đợi FIFO của <code>ForkJoinPool</code> tới khi luồng mang được thả → tổng thời gian ~204 ms thay vì ~60 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh tháo sạch</span><span class="lz-t"><code>ReentrantLock</code></span><span class="lz-d">Virtual thread đỗ gọn qua <code>Continuation.yield()</code>, cất khung ngăn xếp ra <code>StackChunk</code> trên heap và trả luồng mang ngay lập tức cho tác vụ kế tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">1 đợt (~76 ms), 0 JFR pin</span><span class="lz-d">Cả 6 tác vụ cùng ngủ trên 2 luồng mang, nhảy qua lại giữa các luồng mang lúc thức dậy (<code>carrierHops=5</code>) và phát đúng 0 sự kiện ghim.</span></div>
</div>

<p>Chạy <code>02-phieu2-virtual-thread-pinning-va-bulkhead.java</code> có bật JFR, xem sự kiện ghim JFR thật, rồi chạy tiếp kiểm chứng đồng thời có cấu trúc bản preview JDK 21 <code>02c-structured-concurrency-preview.java</code>:</p>
<pre><code class="language-java">// Trích chay/jvc-10-4-lab/02-phieu2-virtual-thread-pinning-va-bulkhead.java
// Sửa 2A: thay synchronized quanh tác vụ chặn bằng ReentrantLock (tháo gọn trên JDK 21!)
lockRieng.lock();
try {
    String truoc = layTenCarrier(Thread.currentThread());
    Thread.sleep(60); // tháo khỏi luồng mang -&gt; 0 sự kiện jdk.VirtualThreadPinned!
    String sau = layTenCarrier(Thread.currentThread());
    if (!truoc.equals(sau)) soLanNhayCarrier.incrementAndGet();
} finally {
    lockRieng.unlock();
}

// Sửa 2B: KHÔNG BAO GIỜ gom VT vào pool! Tạo 1 VT mỗi việc + chặn I/O hạ nguồn bằng Semaphore(2)
try (ExecutorService vtExec = Executors.newThreadPerTaskExecutor(
        Thread.ofVirtual().name("med-bhim-", 1).factory())) {
    // bên trong mỗi tác vụ:
    boolean cam = false;
    try {
        cam = bhimBulkhead.tryAcquire(35, TimeUnit.MILLISECONDS);
        if (!cam) { tuChoiNhanh.incrementAndGet(); return; }
        Thread.sleep(90); // mô phỏng gọi cổng bảo hiểm hạ nguồn
        thanhCong.incrementAndGet();
    } finally {
        if (cam) bhimBulkhead.release();
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 -XX:StartFlightRecording=filename=chay/jvc-10-4-lab/02-pinning.jfr,settings=default,dumponexit=true chay/jvc-10-4-lab/02-phieu2-virtual-thread-pinning-va-bulkhead.java
jfr print --events jdk.VirtualThreadPinned chay/jvc-10-4-lab/02-pinning.jfr
java --enable-preview --source 21 chay/jvc-10-4-lab/02c-structured-concurrency-preview.java</code></pre>
<div class="out">=== PHAN A: PINNING &lt;clinit&gt; (NATIVE) &amp; synchronized (MONITOR) VS ReentrantLock (parallelism=2) ===
[CLINIT-NATIVE] thread=med-clinit, cert=NOVAMED-CERT-2026, elapsed=74 ms
[LOI-synchronized-chung] 6x60ms noi tiep=397 ms
[LOI-synchronized-rieng] 6x60ms bi ghim tren 2 carrier=204 ms (3 dot ~180ms + JFR VirtualThreadPinned!)
[SUA-ReentrantLock]      6x60ms thao khoi 2 carrier=76 ms (1 dot ~60ms, 0 JFR pin), carriersSeen=2, carrierHops=5

=== PHAN B: ANTI-PATTERN POOL VIRTUAL THREAD VS Semaphore(2) BULKHEAD ===
[LOI-PoolVT] 6 viec tren fixedPool(2, VT): distinctThreadIds=2 (tai dung VT -&gt; sai thiet ke!), elapsed=132 ms
[SUA-SemaphoreBulkhead] 6 viec: distinctThreadIds=6, dinhDongThoi=2, thanhCong=2, tuChoiNhanh=4, permitsConLai=2, elapsed=101 ms</div>
<div class="out">jdk.VirtualThreadPinned {
  startTime = 09:23:30.350 (2026-12-02)
  duration = 69.9 ms
  eventThread = "med-clinit" (javaThreadId = 32, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    Phieu2VirtualThreadPinningVaBulkhead$KhoiTaoTinhCham.&lt;clinit&gt;() line: 27
    ...
  ]
}
…
jdk.VirtualThreadPinned {
  startTime = 09:23:30.822 (2026-12-02)
  duration = 64.1 ms
  eventThread = "med-pin-rieng-1" (javaThreadId = 43, virtual)
  stackTrace = [
    java.lang.VirtualThread.parkOnCarrierThread(boolean, long) line: 689
    java.lang.VirtualThread.parkNanos(long) line: 648
    java.lang.VirtualThread.sleepNanos(long) line: 807
    java.lang.Thread.sleep(long) line: 507
    Phieu2VirtualThreadPinningVaBulkhead.lambda$phanA_PinningClinitVaMonitorVsLock$2(Object, CountDownLatch) line: 83
    ...
  ]
}</div>
<div class="out">Note: chay/jvc-10-4-lab/02c-structured-concurrency-preview.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
=== PHAN C: UNSTRUCTURED ORPHAN THREAD VS StructuredTaskScope (JDK 21 PREVIEW JEP 453) ===
[LOI-Unstructured] failSau=41 ms (BHYT het han), allergyStillRunningAtFail=true, orphanFinishedAnyway=true
[SUA-StructuredScope] failSau=33 ms (BHYT het han), drugInterrupted=true, allergyInterrupted=true, orphanThreads=0</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — ở lần chạy này JFR ghi nhận đúng 13 sự kiện <code>jdk.VirtualThreadPinned</code>: 1 ở <code>med-clinit</code>, 6 ở <code>med-pin-0..5</code>, 6 ở <code>med-pin-rieng-0..5</code>, và <strong>0</strong> sự kiện ở <code>med-lock-0..5</code>; số ms và số lần nhảy luồng mang trên máy bạn sẽ khác).</p>
<p>Hãy thấy ba bằng chứng khớp nhau chặt chẽ: (1) dù <em>không có tranh chấp khoá</em> (<code>med-pin-rieng-0..5</code> mỗi luồng khoá một <code>Object</code> riêng), <code>synchronized</code> vẫn ghim chặt 2 luồng mang và kéo 6 lệnh chờ 60 ms lên <code>204 ms</code>, còn <code>ReentrantLock</code> tháo gọn trong <code>76 ms</code> với <code>5</code> lần nhảy luồng mang và 0 sự kiện JFR; (2) <code>newFixedThreadPool(2, virtualFactory)</code> chỉ tái dùng đúng <code>2</code> ID virtual thread (phản mẫu), còn <code>newThreadPerTaskExecutor</code> + <code>Semaphore(2)</code> cấp cho cả 6 yêu cầu 6 luồng ảo riêng (<code>distinctThreadIds=6</code>) trong khi ghìm chặt đỉnh gọi hạ nguồn ở <code>dinhDongThoi=2</code> và từ chối nhanh 4 yêu cầu thừa (<code>tuChoiNhanh=4, permitsConLai=2</code>); và (3) <code>StructuredTaskScope.ShutdownOnFailure</code> (bản preview ở JDK 21 JEP 453; lưu ý Structured Concurrency tới tận JDK 27 JEP 533 vẫn ở trạng thái preview, với chỉnh sửa API như <code>open(Joiner...)</code> ở JDK 25 JEP 505) lập tức ngắt cả hai nhánh chậm còn lại (<code>drugInterrupted=true, allergyInterrupted=true, orphanThreads=0</code>) ngay khi BHYT báo lỗi ở 33 ms.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng JEP 491 trên JDK 24+ xoá bỏ <em>mọi</em> dạng ghim luồng mang.</strong> JEP 491 (JDK 24 / JDK 25 LTS) gỡ được ghim kiểu <code>MONITOR</code> do <code>synchronized</code>, đây là bước tiến rất lớn — <em>nhưng</em> ghim kiểu <code>NATIVE</code> (chặn bên trong khối khởi tạo tĩnh <code>&lt;clinit&gt;</code> như <code>med-clinit</code> ở trên, hoặc bên trong lời gọi ngược native JNI/FFM) <strong>vẫn tiếp tục ghim luồng mang ngay cả trên JDK 24+</strong>! Đừng bao giờ gọi mạng, đọc đĩa hay <code>Thread.sleep</code> trong khối <code>static { ... }</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a>).</p></div>

<h3>▶️ Phiếu 3 — "Kiểm thử hạn mức thuốc kiểm soát xanh 100 % nhưng production cấp vượt trần, và hai biến thống kê độc lập tự bóp nghẹt nhau"</h3>
<p><strong>Chuyện đã xảy ra:</strong> Bộ kiểm soát hạn mức thuốc theo ngày của NovaMed (<code>BuggyDispenseQuota</code>) qua trót lọt 100/100 lượt test đơn luồng — thậm chí một bài test đa luồng viết vội của thực tập sinh vẫn xanh vì ngoại lệ <code>AssertionError</code> ném trong luồng con không bao giờ được truyền về luồng <code>main</code>! Lên production, 8 quầy phát thuốc bấm đồng thời lập tức phá vỡ trần <code>limit=5</code> và cấp tới 8 liều (đẩy <code>remaining</code> xuống số âm). Cùng lúc đó, lớp thống kê của NovaMed đặt hai biến đếm nóng <code>volatile long</code> (<code>dispensedRx</code> và <code>rejectedRx</code>) nằm cạnh nhau trong cùng một đối tượng: hai lõi CPU cập nhật hai chỉ số chẳng liên quan gì tới nhau lại gây đánh qua đánh lại dòng cache (<em>false sharing</em>) — còn khi dev gắn <code>@Contended</code> lên hai trường đó thì hiệu năng lại <em>không hề đổi</em> cho tới khi kiểm tra cờ mặc định <code>RestrictContended</code> của HotSpot!</p>
<p>Chạy <code>chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java</code> hai lần — lần đầu với cờ JVM mặc định (<code>RestrictContended=true</code>), lần sau thêm <code>-XX:-RestrictContended</code>:</p>
<pre><code class="language-java">// Trích chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java
// Sửa 3A: Stress Harness 3 chốt (ready / start / done) + AtomicReference&lt;Throwable&gt; (không nuốt lỗi!)
CountDownLatch ready = new CountDownLatch(soLuong);
CountDownLatch start = new CountDownLatch(1);
CountDownLatch done = new CountDownLatch(soLuong);
AtomicReference&lt;Throwable&gt; loiDauTien = new AtomicReference&lt;&gt;();
for (int t = 0; t &lt; soLuong; t++) {
    new Thread(() -&gt; {
        ready.countDown();
        try {
            start.await(); // ép cả 8 luồng lao vào đúng cùng một thời điểm
            if (q.capPhat() &amp;&amp; daCap.incrementAndGet() &gt; hanMuc) {
                throw new AssertionError("Cap vuot tran!");
            }
        } catch (Throwable err) {
            loiDauTien.compareAndSet(null, err); // báo lỗi luồng con về lại luồng main!
        } finally {
            done.countDown();
        }
    }).start();
}
ready.await();
start.countDown();
done.await();

// Sửa 3A (lớp chạy thật): vòng lặp CAS không khoá thay thế kiểm-rồi-làm
public boolean capPhat() {
    while (true) {
        int cur = remaining.get();
        if (cur &lt;= 0) return false;
        if (remaining.compareAndSet(cur, cur - 1)) return true;
    }
}</code></pre>
<pre><code class="language-bash">java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java
java --add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended chay/jvc-10-4-lab/03-phieu3-stress-harness-va-false-sharing.java</code></pre>
<div class="out">=== PHAN A: TEST XANH GIA, BAY NUOT ASSERTION &amp; STRESS HARNESS 3 CHOT ===
[TEST-DON-LUONG] BuggyDispenseQuota: viPham=0/100 (XANH GIA!)
[BAY-NUOT-ASSERT] Luong main ket thuc BINH THUONG du luong con nem AssertionError=1
[LOI-BuggyQuota] rounds=250, viPham=226/250 (90.4%), maxGranted=8/5, negRem=224, firstErrorCaptured=true
[SUA-CasQuota  ] rounds=250, viPham=0/250 (0.0%), maxGranted=5/5, negRem=0, firstErrorCaptured=false

=== PHAN B: FALSE SHARING (@Contended) &amp; DUNG CHUNG (AtomicLong VS LongAdder) ===
Packed volatile (2 luong x 80M):      102 ms (sum=159999998)
@Contended volatile (2 luong x 80M):  118 ms (sum=159999998)
AtomicLong dung chung (4 luong x 1M): 109 ms (sum=4000000)
LongAdder Striped64   (4 luong x 1M): 26 ms (sum=4000000)</div>
<div class="out">=== PHAN B: FALSE SHARING (@Contended) &amp; DUNG CHUNG (AtomicLong VS LongAdder) ===
Packed volatile (2 luong x 80M):      101 ms (sum=159999998)
@Contended volatile (2 luong x 80M):  28 ms (sum=159999998)
AtomicLong dung chung (4 luong x 1M): 144 ms (sum=4000000)
LongAdder Striped64   (4 luong x 1M): 27 ms (sum=4000000)</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — mỗi khối output trên là một lần chạy đơn lẻ không làm nóng trên một máy, nên tỉ lệ vi phạm và số ms cụ thể sẽ thay đổi trên máy bạn; chú ý lần chạy đầu dùng mặc định <code>RestrictContended=true</code> còn lần chạy thứ hai bật <code>-XX:-RestrictContended</code>). Lưu ý thêm rằng tỉ lệ vi phạm <code>90,4 %</code> (<code>226/250</code>) này bị phóng đại có chủ đích vì <code>BuggyDispenseQuota.capPhat()</code> chèn <code>Thread.yield()</code> vào giữa bước kiểm và bước trừ (<code>03-phieu3-stress-harness-va-false-sharing.java:28</code>) để nới rộng cửa sổ race; race thật ngoài production (không có <code>Thread.yield()</code>) hiếm xảy ra hơn nhiều, nên bộ stress thật cần nhiều vòng lặp hơn.</p>
<p>Đặt hai khối output cạnh nhau để thấy rõ xu hướng: (1) <code>BuggyDispenseQuota</code> vượt qua 100/100 lượt kiểm đơn luồng, nhưng stress harness 3 chốt bắt được vi phạm ở <code>226/250</code> vòng (<code>maxGranted=8/5, negRem=224, firstErrorCaptured=true</code> — đã được nới cửa sổ bằng <code>Thread.yield()</code> trong demo), trong khi <code>CasDispenseQuota</code> giữ sạch <code>0/250</code>; (2) khi thiếu <code>-XX:-RestrictContended</code>, HotSpot bỏ qua <code>@Contended</code> trên lớp ứng dụng của ta nên Packed (<code>102 ms</code>) và <code>@Contended</code> (<code>118 ms</code>) nằm cùng một bậc — chênh lệch nhỏ giữa <code>102 ms</code> và <code>118 ms</code> chỉ là nhiễu đo một lần chạy — còn khi bật <code>-XX:-RestrictContended</code> thì hai trường được tách sang hai dòng cache riêng và thời gian giảm rõ rệt (xuống <code>28 ms</code> ở lần chạy này); và (3) với biến đếm dùng chung chịu tranh chấp cao, <code>LongAdder</code> dùng sẵn lớp nội bộ <code>Striped64.Cell</code> được JDK tin cậy (tự động gắn đệm <code>@Contended</code> mà không cần bất kỳ cờ JVM nội bộ nào!) nên có xu hướng nhanh hơn rõ rệt so với <code>AtomicLong</code> (<code>26–27 ms</code> so với <code>109–144 ms</code> qua hai lần chạy đơn lẻ này). Chỉ nên xem số đo một lượt là tín hiệu về hướng — để đo chính xác, hãy chạy lặp nhiều lần sau khởi nóng hoặc dùng <strong>JMH</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "250 vòng stress qua sạch 0 lỗi" đã chứng minh toán học mã không còn lỗi JMM.</strong> Vòng lặp stress bắt rất nhanh lỗi kiểm-rồi-làm và thiếu đồng bộ rõ rệt, nhưng các lỗi tái sắp xếp lệnh (<em>reordering</em>) hay bộ đệm ghi (<em>store buffering</em>) tinh vi của CPU có thể chỉ lộ dưới chế độ biên dịch JIT nhất định. Đó là lý do OpenJDK xây dựng công cụ <strong>jcstress</strong> (quét có hệ thống nhiều chế độ JIT và xen kẽ luồng để kiểm thử hợp đồng Mô hình Bộ nhớ Java), và các đội kỹ thuật luôn kết hợp stress harness với checklist review mã đa luồng 6 nhóm từ <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>.</p></div>

<h3>💡 Gợi ý — mở từng tầng một</h3>
<p>Tự thử sửa cả ba phiếu trước. Chỉ xem Bậc 1 khi cần hướng nghĩ, Bậc 2 khi cần đúng tên API/cờ JDK 21, và Bậc 3 để đối chiếu kết quả cuối cùng.</p>
<div class="callout ok"><p><strong>Bậc 1 — Hướng nghĩ:</strong> (1) Kiểm tra vì sao <code>ThreadMXBean</code> có tới <em>hai</em> hàm dò deadlock, vì sao <code>StampedLock</code> không biết chủ sở hữu, vì sao trùng <code>identityHashCode</code> phá hỏng thứ tự băm ngây thơ, và vì sao vòng lặp <code>tryLock()</code> đối xứng không có độ trễ ngẫu nhiên lại quay mãi không xong. (2) Hỏi vì sao 6 virtual thread giữ 6 monitor <code>synchronized</code> <em>khác nhau</em> vẫn xếp hàng nối đuôi trên 2 luồng mang, vì sao gom virtual thread vào pool trái với thiết kế 1-luồng-mỗi-việc, và cách phạm vi cấu trúc huỷ nhánh con khi một nhánh lỗi. (3) Kiểm tra xem <code>AssertionError</code> ném trong luồng con đi đâu nếu <code>main</code> chỉ gọi <code>join()</code>, và vì sao HotSpot chặn <code>@Contended</code> trên lớp ứng dụng theo mặc định.</p></div>
<div class="callout warn"><p><strong>Bậc 2 — Đúng API &amp; cờ JDK 21:</strong> (1) <code>findDeadlockedThreads()</code>, <code>DiagnosticCommand.threadPrint("-l")</code>, <code>System.identityHashCode</code> + <code>synchronized (TIE_LOCK)</code>, <code>ThreadLocalRandom.current().nextInt(...)</code> + <code>Thread.onSpinWait()</code>. (2) <code>-Djdk.virtualThreadScheduler.parallelism=2</code>, <code>-XX:StartFlightRecording=...</code> + <code>jfr print --events jdk.VirtualThreadPinned</code>, <code>ReentrantLock</code>, <code>Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name(...).factory())</code> + <code>Semaphore.tryAcquire()</code>, <code>StructuredTaskScope.ShutdownOnFailure</code> (kèm <code>--enable-preview --source 21</code>). (3) Ba chốt <code>CountDownLatch</code> (<code>ready</code>, <code>start</code>, <code>done</code>) + <code>AtomicReference&lt;Throwable&gt;</code>, vòng lặp <code>AtomicInteger.compareAndSet</code>, <code>--add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED -XX:-RestrictContended</code> và <code>LongAdder</code>.</p></div>
<div class="callout danger"><p><strong>Bậc 3 — Danh sách tự kiểm:</strong> Phiếu 1 hiện <code>findMonitorDeadlockedThreads=null, findDeadlockedThreads=2</code>, khối <code>Found one Java-level deadlock</code> thật, điểm mù <code>StampedLock</code>, <code>tongTonKho=20000</code> kèm <code>tieHits=8000</code>, và livelock <code>thanhCong=0/40000</code> → lùi ngẫu nhiên <code>800/800</code>. Phiếu 2 ghi được sự kiện JFR ghim ở <code>med-clinit</code> và <code>med-pin-*</code> nhưng <strong>0</strong> sự kiện ở <code>med-lock-*</code>, vách ngăn <code>Semaphore(2)</code> giữ <code>dinhDongThoi=2, permitsConLai=2</code>, và <code>StructuredTaskScope</code> cho <code>orphanThreads=0</code>. Phiếu 3 cho thấy <code>BuggyDispenseQuota</code> <code>0/100</code> đơn luồng nhưng &gt;50 % lỗi khi stress, <code>CasDispenseQuota</code> <code>0/250</code>, và <code>@Contended</code> nhanh vọt ngay khi bật <code>-XX:-RestrictContended</code>.</p></div>

<h3>🔍 Bên trong JVM &amp; JDK 21: các điểm va chạm đặc trưng của Lab 10</h3>
<p>Các bài 10.1–10.3 đã đi sâu từng cơ chế riêng lẻ — dưới đây là mục lục 1 dòng nối lại các bài đó, kèm đúng các dòng mã nguồn OpenJDK 21.0.9 (kiểm chứng trực tiếp trong <code>ngu-canh/jdk-src/</code>) giải thích các điểm va chạm xuyên tầng trong Lab 10:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nhắc 10.1 · Nội bộ khoá</span><span class="lz-v"><code>ReentrantLock.Sync.tryLock()</code> chen ngang cả trên <code>FairSync</code>; <code>AbstractQueuedSynchronizer</code> kế thừa <code>AbstractOwnableSynchronizer</code> còn <code>StampedLock</code> thì không (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Bài 10.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhắc 10.2 · Virtual thread</span><span class="lz-v"><code>VirtualThread</code> gắn lên luồng mang <code>ForkJoinPool</code> chế độ FIFO; <code>MONITOR</code> (trước JDK 24) và <code>NATIVE</code> (<code>&lt;clinit&gt;</code>/JNI) ép chạy <code>parkOnCarrierThread()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhắc 10.3 · Stress &amp; đệm</span><span class="lz-v"><code>CountDownLatch</code> dùng trạng thái chia sẻ của AQS để bảo đảm mọi thao tác ghi trước <code>countDown()</code> đều nhìn thấy được sau khi <code>await()</code> trả về (quan hệ <em>happens-before</em> được quy định trong Javadoc của lớp); <code>Striped64.Cell</code> gắn sẵn <code>@Contended</code> tin cậy trong JDK (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>).</span></div>
</div>

<pre><code class="language-java">// Lab 10 Phiếu 1 — ngu-canh/jdk-src/StampedLock.java (dòng 242)
// KHÔNG kế thừa AbstractOwnableSynchronizer -&gt; HotSpot ThreadMXBean.findDeadlockedThreads() mù với nó!
public class StampedLock implements java.io.Serializable { ... }

// Lab 10 Phiếu 1 — ngu-canh/jdk-src/ReentrantLock.java (dòng 125-140)
// Sync.tryLock() thực hiện CAS chen ngang kể cả trên FairSync (khác tryLockNanos dòng 165-169)
@ReservedStackAccess
final boolean tryLock() {
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) {
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) // overflow
            throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

// Lab 10 Phiếu 2 — ngu-canh/jdk-src/Executors.java (dòng 268-271)
// Tạo một virtual thread rẻ cho mỗi tác vụ — KHÔNG BAO GIỜ tái dùng VT trong pool cố định!
public static ExecutorService newVirtualThreadPerTaskExecutor() {
    ThreadFactory factory = Thread.ofVirtual().factory();
    return newThreadPerTaskExecutor(factory);
}

// Lab 10 Phiếu 3 — ngu-canh/jdk-src/CountDownLatch.java (dòng 171-185)
// Giải phóng trạng thái chia sẻ AQS bằng CAS đưa bộ đếm về 0; về bảo đảm happens-before chính thức
// (mọi ghi trước countDown() thấy được sau khi await() trả về), xem Javadoc của CountDownLatch
protected int tryAcquireShared(int acquires) {
    return (getState() == 0) ? 1 : -1;
}
protected boolean tryReleaseShared(int releases) {
    for (;;) {
        int c = getState();
        if (c == 0) return false;
        int nextc = c - 1;
        if (compareAndSetState(c, nextc)) return nextc == 0;
    }
}

// Lab 10 Phiếu 3 — ngu-canh/jdk-src/Striped64.java (dòng 124-126)
// Lớp tin cậy trong JDK: @Contended tự động đệm 128 byte mỗi Cell ngay cả khi RestrictContended=true!
@jdk.internal.vm.annotation.Contended static final class Cell {
    volatile long value;
}</code></pre>

<h3>📝 Bảng tiêu chí chấm (Rubric) — tổng 10 điểm</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt điểm tối đa khi</th></tr></thead>
<tbody>
<tr><td>Phiếu 1 — Deadlock, điểm mù, livelock &amp; tính công bằng</td><td>2,5</td><td>Chứng minh <code>findMonitorDeadlockedThreads=null</code> vs <code>findDeadlockedThreads=2</code>, chụp đúng khối <code>Found one Java-level deadlock</code>, chỉ ra điểm mù <code>StampedLock</code>, kiểm chứng <code>TIE_LOCK</code> khi ép trùng hash, tái hiện livelock 0 lượt xong vs lùi ngẫu nhiên và giải thích <code>NonfairSync</code> vs <code>FairSync</code>.</td></tr>
<tr><td>Phiếu 2 — Ghim virtual thread, vách ngăn &amp; structured concurrency</td><td>2,5</td><td>Ghi được JFR <code>jdk.VirtualThreadPinned</code> thật ở <code>&lt;clinit&gt;</code> và <code>synchronized</code>, chứng minh 0 sự kiện ghim + nhanh gấp ~3 lần + nhảy carrier bằng <code>ReentrantLock</code>, thay pool VT bằng <code>newThreadPerTaskExecutor</code> + <code>Semaphore(2)</code> và chứng minh 0 luồng mồ côi với <code>StructuredTaskScope</code>.</td></tr>
<tr><td>Phiếu 3 — Bộ stress harness &amp; false sharing</td><td>2,5</td><td>Tái hiện test đơn luồng xanh giả + nuốt <code>AssertionError</code> luồng con, bắt &gt;50 % lỗi race bằng stress harness 3 chốt + <code>AtomicReference&lt;Throwable&gt;</code>, đạt <code>0/250</code> bằng CAS, và chứng minh <code>@Contended</code> tăng tốc khi bật <code>-XX:-RestrictContended</code> cùng <code>LongAdder</code> vs <code>AtomicLong</code>.</td></tr>
<tr><td>Mốc dự án 10 — CTCache an toàn sống còn, sẵn sàng VT &amp; có stress test</td><td>2,5</td><td>Nâng cấp CTCache với <code>swap()</code> khoá phân mảnh tăng dần + bộ canh gác deadlock, điều phối virtual thread đạt <code>0</code> sự kiện JFR ghim, vách ngăn <code>Semaphore</code>, <code>mgetStructured()</code> preview huỷ nhánh lỗi, bộ stress 3 chốt tích hợp sẵn, <code>LongAdder</code> và nộp <code>docs/liveness-va-virtual-thread.md</code>.</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Bổ sung stress test chống deadlock cho lệnh <code>RENAME oldKey newKey</code>:</strong> mở rộng <code>DongCoCtCacheMoc10</code> thêm hàm <code>rename(oldKey, newKey)</code> nguyên tử xuyên hai phân mảnh theo đúng thứ tự khoá ghi tăng dần <code>Math.min(i, j) → Math.max(i, j)</code>, sau đó bắn đồng thời <code>rename("a", "b")</code> và <code>rename("b", "a")</code> trên 16 virtual thread qua 200 vòng và xác nhận <code>kiemTraDeadlock() == null</code>.</li>
  <li><strong>Đo tác vụ thuần CPU trên virtual thread:</strong> thêm vòng lặp băm SHA-256 vào Phiếu 2 để so 20 virtual thread với 20 platform thread trên máy bạn, tự xác nhận vì sao virtual thread <em>không</em> tăng tốc tính toán thuần CPU (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a>).</li>
  <li><strong>Rà soát mã nguồn dự án SWP391/OJT của chính bạn theo checklist 6 nhóm:</strong> kiểm tra một lớp service thật tìm lỗi kiểm-rồi-làm trên <code>ConcurrentHashMap</code>, khối <code>synchronized</code> ẩn quanh I/O, thiếu thứ tự khoá khi giữ hai khoá và ngoại lệ bị nuốt ở luồng con (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>).</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ chương trình tái hiện và sửa lỗi chạy độc lập nằm trong <code>chay/jvc-10-4-lab/</code> và có thể chạy lại trọn bộ bằng <code>sh chay/jvc-10-4-lab/chay.sh</code>:</p>
<ul>
  <li><strong>Phiếu 1 (<code>01-phieu1-deadlock-livelock-starvation.java</code>):</strong> Luôn dùng <code>ThreadMXBean.findDeadlockedThreads()</code> (đừng dùng <code>findMonitorDeadlockedThreads()</code>) cho bộ canh gác JMX, và vẫn kiểm tra thread dump <code>Thread.print -l</code> bằng tay khi mã dùng <code>StampedLock</code> hoặc <code>Semaphore</code>. Triệt tiêu deadlock đa khoá bằng thứ tự khoá toàn cục + <code>TIE_LOCK</code>; phá livelock bằng độ trễ lùi ngẫu nhiên thay vì thử lại đồng nhịp; bắt đầu với <code>NonfairSync</code> mặc định của Java làm mốc (xu hướng thường gặp là thông lượng cao hơn dưới tranh chấp, nhưng không phải định luật) và đo trên chính workload của bạn trước khi chuyển sang <code>FairSync</code> nếu cần công bằng đuôi trễ.</li>
  <li><strong>Phiếu 2 (<code>02-phieu2-virtual-thread-pinning-va-bulkhead.java</code> &amp; <code>02c-structured-concurrency-preview.java</code>):</strong> Không bao giờ chặn bên trong <code>&lt;clinit&gt;</code> hoặc <code>synchronized</code> trên virtual thread (đổi sang <code>ReentrantLock</code> trên JDK 21–23 và xác nhận 0 sự kiện <code>jdk.VirtualThreadPinned</code> trong JFR). Không bao giờ gom virtual thread vào thread pool cố định — tạo 1 virtual thread mỗi việc và giới hạn tải hạ nguồn bằng vách ngăn <code>Semaphore</code> từ chối nhanh. Dùng <code>StructuredTaskScope.ShutdownOnFailure</code> (preview) để đảm bảo 0 luồng mồ côi khi một nhánh lỗi sớm.</li>
  <li><strong>Phiếu 3 (<code>03-phieu3-stress-harness-va-false-sharing.java</code>):</strong> Không tin kiểm thử đơn luồng hay assertion bỏ quên trong luồng con cho mã đa luồng. Ép va chạm bằng stress harness 3 chốt (<code>ready</code>/<code>start</code>/<code>done</code>) + <code>AtomicReference&lt;Throwable&gt;</code> qua hàng trăm vòng; thay kiểm-rồi-làm bằng vòng lặp CAS hoặc khoá; và dùng <code>LongAdder</code> thay cho cờ nội bộ <code>@Contended</code> khi đưa lên production.</li>
</ul>

<h3>🛠 Mốc dự án 10 — CTCache an toàn sống còn, sẵn sàng virtual thread &amp; có bộ stress test tích hợp</h3>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-6-lab">Mốc dự án 9</a>, bạn đã lắp cho CTCache các thread pool hữu hạn, cơ chế gộp lượt single-flight, vách ngăn <code>Semaphore</code>, lịch dọn TTL dùng <code>DelayQueue</code> và truyền <code>traceId</code> sạch. Sang <strong>Mốc dự án 10</strong>, bạn gia cố động cơ đó bằng cả ba trụ cột của Chương 10: <strong>đảm bảo sống còn (liveness)</strong> cho thao tác xuyên nhiều phân mảnh, <strong>điều phối I/O bằng virtual thread không ghim</strong> kiểm chứng bằng JFR thật, và <strong>bộ stress harness 3 chốt</strong> tự động kiểm tra bất biến đa luồng.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mốc 14 · Bảo vệ</span><span class="lz-v">Bảo vệ kiến trúc CTCache, bằng chứng JFR, bảng đo tải và các đánh đổi đa luồng</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 11–13</span><span class="lz-v">Mẫu thiết kế trong JDK, JFR/profiling &amp; đọc thread/heap dump, kể chuyện phỏng vấn</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 10 · Đang làm</span><span class="lz-v"><code>swap()</code> khoá phân mảnh tăng dần + bộ canh gác deadlock, bộ điều phối virtual thread 0 ghim JFR, vách ngăn <code>Semaphore</code>, <code>mgetStructured()</code> preview, stress harness 3 chốt &amp; thống kê <code>LongAdder</code></span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 0–9 · Đã xong</span><span class="lz-v">CLI → bộ nhớ → bất biến → HashMap/LRU → annotation → NIO/AOF → Stream → JPMS → 16 mảnh phân khoá → pool bất đồng bộ, single-flight &amp; DelayQueue TTL</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
  <li>Cài đặt thao tác liên phân mảnh không deadlock <strong><code>swap(keyA, keyB)</code></strong> bằng cách tính <code>i = chiSoManh(keyA)</code>, <code>j = chiSoManh(keyB)</code> và luôn lấy <code>manh[Math.min(i, j)].rwl.writeLock()</code> trước <code>manh[Math.max(i, j)].rwl.writeLock()</code> (hoặc chỉ khoá 1 lần khi <code>i == j</code>), kèm bộ canh gác <strong><code>kiemTraDeadlock()</code></strong> gọi <code>ThreadMXBean.findDeadlockedThreads()</code>.</li>
  <li>Điều phối các lượt nạp dữ liệu gốc trên <strong>virtual thread JDK 21 đặt tên rõ</strong> (<code>Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name("ctcache-vt-", 1).factory())</code>) bảo vệ bởi vách ngăn từ chối nhanh <strong><code>Semaphore(3)</code></strong> và tuyệt đối không dùng <code>synchronized</code> trên đường I/O — rồi ghi JFR thật với <code>-Djdk.virtualThreadScheduler.parallelism=2</code> xác nhận đúng <strong><code>0</code> sự kiện <code>jdk.VirtualThreadPinned</code></strong>.</li>
  <li>Cài đặt <strong><code>putIfWithinLimit(key, value, maxEntries)</code></strong> giữ suất trước bằng vòng lặp CAS rồi mới ghi dưới khoá ghi phân mảnh (bịt lỗ hổng kiểm-rồi-làm vượt trần của Bài 10.3), và kiểm chứng cả <code>swap()</code> lẫn <code>putIfWithinLimit()</code> qua <strong>stress harness 3 chốt</strong> tích hợp sẵn (<code>ready</code>/<code>start</code>/<code>done</code> + <code>AtomicReference&lt;Throwable&gt;</code>).</li>
  <li>Đo chứng minh thống kê chịu tải cao dùng <strong><code>LongAdder</code></strong> so với <strong><code>AtomicLong</code></strong> dùng chung, và bổ sung kiểm chứng <strong><code>mgetStructured(keys)</code></strong> (preview JEP 453) dùng <code>StructuredTaskScope.ShutdownOnFailure</code> đảm bảo 0 luồng mồ côi khi một khoá lỗi sớm.</li>
</ol>

<table>
<thead><tr><th>Trụ cột Chương 10</th><th>Vai trò trong CTCache Mốc 10</th><th>Rủi ro production nó triệt tiêu</th></tr></thead>
<tbody>
<tr><td>Khoá phân mảnh tăng dần + canh gác JMX</td><td><code>swap(keyA, keyB)</code> khoá <code>min(i, j)</code> trước <code>max(i, j)</code>; <code>kiemTraDeadlock()</code> kiểm JMX</td><td>Triệt tiêu deadlock liên phân mảnh khi hai lệnh <code>SWAP</code>/<code>RENAME</code> chạy ngược chiều nhau.</td></tr>
<tr><td>Virtual thread + <code>ReentrantReadWriteLock</code> + JFR</td><td><code>ctcache-vt-*</code> tháo gọn khi chờ I/O; 0 khối <code>synchronized</code> quanh tác vụ chặn</td><td>Ngăn ghim luồng mang trên container ít vCPU; kiểm chứng khách quan bằng JFR = <code>0</code> sự kiện.</td></tr>
<tr><td>Vách ngăn <code>Semaphore(3)</code> (không gom VT vào pool)</td><td>Tạo 1 VT cho mỗi yêu cầu nhưng giới hạn đúng 3 lượt gọi DB đồng thời, từ chối nhanh ở 40 ms</td><td>Chặn bão fan-out không giới hạn của virtual thread làm sập PostgreSQL hoặc dịch vụ hạ nguồn.</td></tr>
<tr><td><code>StructuredTaskScope.ShutdownOnFailure</code> (preview)</td><td><code>mgetStructured()</code> ngắt ngay các nhánh nạp khoá chậm ngay khi một khoá lỗi</td><td>Loại bỏ luồng ảo mồ côi ôm socket thừa sau một lời gọi đa khoá đã thất bại.</td></tr>
<tr><td>Stress harness 3 chốt + giữ suất CAS</td><td>Đập mạnh <code>swap()</code> (120 vòng) &amp; <code>putIfWithinLimit()</code> (80 vòng) có bắt lỗi luồng con</td><td>Bắt sống lỗi vượt trần kiểm-rồi-làm và bẫy nuốt <code>AssertionError</code> trước khi merge PR.</td></tr>
<tr><td>Thống kê phân dải <code>LongAdder</code></td><td>Thay <code>AtomicLong</code> đơn ô nhớ cho các bộ đếm hit/miss nóng</td><td>Loại bỏ ping-pong dòng cache giữa các lõi CPU dưới lưu lượng đọc/ghi dày đặc.</td></tr>
</tbody>
</table>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
  <li>Thêm lệnh chẩn đoán <code>HEALTH</code> trả <code>OK</code> hoặc <code>DEADLOCK_DETECTED</code> cùng số giấy phép <code>bulkhead.availablePermits()</code> hiện còn.</li>
  <li>Chạy bộ stress harness của CTCache trên cả hai chế độ <code>-Xint</code> (thông dịch thuần) và JIT mặc định để quan sát độ lệch thời điểm phơi bày race.</li>
</ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài dự án</h4>
<table>
<thead><tr><th>Đề tài</th><th>An toàn sống còn &amp; Virtual Thread</th><th>Kiểm thử stress &amp; thống kê chống false sharing</th></tr></thead>
<tbody>
<tr><td>CTCache (mặc định)</td><td><code>swap()</code>/<code>rename()</code> khoá phân mảnh tăng dần, điều phối VT + vách ngăn <code>Semaphore</code>, 0 JFR pin, <code>mgetStructured()</code></td><td>Bộ stress 3 chốt cho <code>swap()</code> &amp; <code>putIfWithinLimit()</code> + bộ đếm hit/miss <code>LongAdder</code></td></tr>
<tr><td>Hàng đợi việc bền</td><td>Thứ tự khoá cố định giữa trạng thái job + hợp đồng thuê worker; worker chạy VT + vách ngăn <code>Semaphore</code> theo tenant + 0 JFR pin</td><td>Stress 3 chốt chứng minh mỗi job chỉ được đúng 1 worker nhận (CAS lease) + thống kê <code>LongAdder</code></td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>Token bucket dùng CAS không khoá hoặc khoá đa tầng có thứ tự; đồng bộ hạn mức lên gốc bằng VT + vách ngăn <code>Semaphore</code></td><td>Stress 250 vòng khẳng định chặt <code>granted &lt;= limit</code> + thống kê cho phép/từ chối bằng <code>LongAdder</code></td></tr>
<tr><td>Máy chủ chat</td><td>Khoá phòng theo ID tăng dần khi chuyển/gộp phòng; 1 VT mỗi kết nối (không <code>synchronized</code> quanh ghi socket) + vách ngăn <code>Semaphore</code></td><td>Stress 3 chốt join/leave/broadcast kiểm chứng 0 mất tin nhắn, 0 deadlock + bộ đếm tin <code>LongAdder</code></td></tr>
<tr><td>Công cụ phân tích log</td><td><code>StructuredTaskScope</code> quét song song nhiều đoạn tệp, huỷ ngay các đoạn còn lại nếu sai định dạng nghiêm trọng; ghi đích bằng <code>ReentrantLock</code></td><td>Stress 3 chốt nạp dòng log kiểm chứng đúng tổng số dòng + đếm theo mức log bằng <code>LongAdder</code></td></tr>
<tr><td>Đề tài tự chọn</td><td>Khoá theo thứ tự toàn cục cho mọi thao tác 2 tài nguyên, I/O bằng VT + <code>Semaphore</code> xác nhận 0 JFR pin</td><td>Stress harness 3 chốt lặp lại được có <code>AtomicReference&lt;Throwable&gt;</code> + bộ đếm nóng <code>LongAdder</code></td></tr>
</tbody>
</table>

<h4>▶️ Luồng an toàn liên phân mảnh &amp; virtual thread bên trong <code>DongCoCtCacheMoc10</code></h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Thứ tự phân mảnh</span><span class="lz-t"><code>min(i, j) → max(i, j)</code></span><span class="lz-d"><code>swap("khoa-bac", "khoa-nam")</code> rơi vào mảnh <code>(10, 0)</code> và luôn khoá mảnh <code>0</code> trước mảnh <code>10</code> — vòng chờ không thể hình thành.</span></div>
  <div class="lz-step"><span class="lz-k">2. VT + Vách ngăn</span><span class="lz-t"><code>ctcache-vt-*</code> + <code>Semaphore(3)</code></span><span class="lz-d">6 lượt miss tạo 6 virtual thread; 3 lượt lấy được giấy phép và tháo gọn trên 2 carrier (<code>88 ms</code>), 3 lượt thừa từ chối nhanh sang fallback.</span></div>
  <div class="lz-step"><span class="lz-k">3. JFR &amp; Structured</span><span class="lz-t">0 ghim + 0 mồ côi</span><span class="lz-d">Không dùng <code>synchronized</code> trên I/O cho đúng <code>0</code> sự kiện <code>jdk.VirtualThreadPinned</code>; <code>mgetStructured()</code> ngắt <code>2/2</code> nhánh chậm trong <code>39 ms</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Stress &amp; Metrics</span><span class="lz-t">3 chốt + <code>LongAdder</code></span><span class="lz-d">19.200 lượt hoán đổi và 80 vòng giới hạn dung lượng qua sạch <code>0</code> vi phạm; <code>LongAdder</code> kéo thời gian đếm 8 luồng từ <code>209 ms</code> xuống <code>31 ms</code>.</span></div>
</div>

<p>Chạy bản làm mẫu đầy đủ Mốc 10 (<code>04-ctcache-moc10.java</code> + kiểm JFR + <code>04c-ctcache-moc10-structured.java</code>):</p>
<pre><code class="language-java">// Trích phần lõi chay/jvc-10-4-lab/04-ctcache-moc10.java
// 1. Hoán đổi liên phân mảnh không deadlock: luôn khoá Math.min(i, j) trước Math.max(i, j)
boolean swap(String keyA, String keyB) {
    int i = chiSoManh(keyA);
    int j = chiSoManh(keyB);
    if (i == j) {
        PhanManh m = manh[i];
        m.rwl.writeLock().lock();
        try { return swapNoiBo(m, keyA, m, keyB); } finally { m.rwl.writeLock().unlock(); }
    }
    PhanManh dau = manh[Math.min(i, j)];
    PhanManh sau = manh[Math.max(i, j)];
    dau.rwl.writeLock().lock();
    try {
        sau.rwl.writeLock().lock();
        try { return swapNoiBo(manh[i], keyA, manh[j], keyB); }
        finally { sau.rwl.writeLock().unlock(); }
    } finally { dau.rwl.writeLock().unlock(); }
}

// 2. Bất biến giới hạn dung lượng: giữ suất bằng vòng lặp CAS trước khi khoá ghi phân mảnh;
// hoàn trả suất trong finally nếu trùng khoá HOẶC xảy ra ngoại lệ giữa chừng!
boolean putIfWithinLimit(String key, String value, int maxEntries) {
    PhanManh m = manh[chiSoManh(key)];
    while (true) {
        int cur = soMucHienCo.get();
        if (cur &gt;= maxEntries) return false;
        if (soMucHienCo.compareAndSet(cur, cur + 1)) break;
    }
    boolean inserted = false;
    m.rwl.writeLock().lock();
    try {
        if (m.bang.putIfAbsent(key, value) == null) {
            inserted = true;
            return true;
        }
        return false;
    } finally {
        m.rwl.writeLock().unlock();
        if (!inserted) soMucHienCo.decrementAndGet(); // hoàn trả suất khi trùng khoá HOẶC lỗi ngoại lệ
    }
}</code></pre>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 -XX:StartFlightRecording=filename=chay/jvc-10-4-lab/04-moc10.jfr,settings=default,dumponexit=true chay/jvc-10-4-lab/04-ctcache-moc10.java
jfr print --events jdk.VirtualThreadPinned chay/jvc-10-4-lab/04-moc10.jfr
java --enable-preview --source 21 chay/jvc-10-4-lab/04c-ctcache-moc10-structured.java</code></pre>
<div class="out">[MOC10-VT-BULKHEAD] 6 miss dong thoi (Semaphore=3, parallelism=2): dbOk=3, fallback=3, elapsed=88 ms, bulkheadRejected=3
[MOC10-SWAP-STRESS] shards=(10,0), totalSwaps=19200, baoToanGiaTri=true, deadlock=null, firstErr=null
[MOC10-BOUNDED-STRESS] 80 vong (max=20): viPham=0/80, maxObserved=20/20
[MOC10-METRICS] 8x400k increments -&gt; AtomicLong=209 ms (sum=3200000) vs LongAdder=31 ms (sum=3200000)
[MOC10-FINAL] daTatSach=true, deadlockWatchdog=null</div>
<div class="out">=== JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0 ===</div>
<div class="out">Note: chay/jvc-10-4-lab/04c-ctcache-moc10-structured.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
[MOC10-MGET-STRUCTURED] failedIn=39 ms (Origin timeout cho sku:bad), siblingCancelled=2/2, orphans=0</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — thời gian ms trên máy bạn sẽ khác). Hãy chú ý: 3 lệnh nạp gốc 70 ms chạy đồng thời xong trong <code>88 ms</code> chỉ trên <strong>2 luồng mang</strong> (chứng minh tháo gọn khỏi carrier!), JFR xác nhận đúng <strong><code>0</code> sự kiện <code>jdk.VirtualThreadPinned</code></strong>, 19.200 lượt hoán đổi ngược chiều giữa mảnh <code>10</code> và mảnh <code>0</code> kết thúc với <code>deadlock=null</code> và bảo toàn trọn vẹn giá trị, 80 vòng kiểm tra giới hạn dung lượng đạt <code>0/80</code> vi phạm, <code>LongAdder</code> có xu hướng nhanh hơn rõ rệt so với <code>AtomicLong</code> dưới tranh chấp 8 luồng (<code>31 ms</code> so với <code>209 ms</code> ở lần chạy này), và <code>mgetStructured()</code> ngắt ngay cả hai nhánh chậm (<code>2/2</code>) trong <code>39 ms</code> với 0 luồng mồ côi.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ rằng giữ suất bằng CAS là đủ bảo vệ <code>soMucHienCo</code> trước ngoại lệ, ghi đè và lệnh <code>DEL</code>/dọn TTL song song.</strong> Vì <code>soMucHienCo</code> được tăng bằng CAS <em>bên ngoài</em> khoá ghi <code>writeLock()</code> của phân mảnh, mọi thất bại sau khi giữ suất — dù là trùng khoá hay ngoại lệ ném ra bên trong <code>putIfAbsent()</code> — đều bắt buộc phải hoàn trả bằng <code>soMucHienCo.decrementAndGet()</code> trong khối <code>finally</code> (hoặc <code>catch</code>), nếu không bộ đếm sẽ rò rỉ suất vĩnh viễn. Tương tự, thao tác <code>put</code>/<code>set</code> ghi đè một khoá đã tồn tại không được chiếm thêm suất mới hay tăng <code>soMucHienCo</code> (chú ý hàm <code>set()</code> chỉ tăng khi <code>m.bang.put(key, value) == null</code>). Cuối cùng, mọi thao tác xoá hay dọn TTL bắt buộc phải kiểm tra <code>m.bang.remove(key) != null</code> bên trong khoá ghi phân mảnh trước khi gọi <code>soMucHienCo.decrementAndGet()</code> để hai luồng dọn song song không giảm hai lần.</p></div>

<h4>▶️ So sánh nhanh với Node.js: ghim luồng mang Java vs chặn Event Loop Node.js</h4>
<p>Vì bạn đang vận hành dịch vụ Express + Next.js bằng Node.js (<a href="/courses/nodejs">Node.js</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">HĐH 3.5 — Event Loop</a>), đây là chiếc cầu liên tưởng rất hữu ích — kèm một điểm khác biệt quan trọng — cho hiện tượng ghim virtual thread: bộ lập lịch virtual thread của Java 21 chạy <code>parallelism</code> luồng mang (ví dụ 2 carrier trên container 2 vCPU), còn Node.js chỉ có đúng <strong>1</strong> luồng Event Loop JavaScript. Trong Node.js, vì chỉ có <strong>1</strong> luồng nên chỉ cần một vòng lặp CPU bận (<em>busy-wait</em>) đồng bộ 120 ms (lưu ý demo bên dưới mô phỏng vòng lặp CPU bận đồng bộ, không phải I/O chặn) là đủ làm đứng ngay lập tức mọi bộ hẹn giờ (timer) và HTTP request khác. Ở Java 21, ngược lại, một virtual thread bị ghim chỉ chiếm đúng <strong>1</strong> luồng mang (và JDK không tự bù thêm carrier khi <code>Thread.sleep</code> hay I/O chạy trong <code>synchronized</code>); các virtual thread khác vẫn chạy trên những carrier còn rảnh, và <em>chỉ khi số luồng ảo bị ghim đồng thời ≥ <code>parallelism</code></em> thì mọi virtual thread còn lại mới đứng chờ. Chạy <code>chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js</code> để thấy tận mắt vế Node.js đơn luồng:</p>
<pre><code class="language-javascript">// Trích chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js
async function doDoTreTimer(chanEventLoop) {
  return new Promise((resolve) =&gt; {
    const t0 = performance.now();
    setTimeout(() =&gt; resolve(performance.now() - t0), 20);
    if (chanEventLoop) {
      const hetHan = performance.now() + 120;
      while (performance.now() &lt; hetHan) { /* vòng lặp CPU bận đóng băng Event Loop */ }
    }
  });
}</code></pre>
<pre><code class="language-bash">node chay/jvc-10-4-lab/05-node-eventloop-vs-vt.js</code></pre>
<div class="out">[NODE-OK]  timer 20ms khi Event Loop ranh:      thucTe=21.1 ms
[NODE-LOI] timer 20ms khi bi chan sync 120ms:   thucTe=120.1 ms (tre do bi khoa Event Loop!)</div>
<p>Cả hai nền tảng cùng tuân theo một quy luật cốt lõi của đa nhiệm hợp tác (<em>cooperative multitasking</em>): <strong>không bao giờ chiếm giữ nhóm nhỏ luồng OS chạy chung (1 Event Loop bên Node hoặc <code>parallelism</code> luồng mang bên Java) bằng thao tác chặn không chịu nhường</strong>. Khi tác vụ biết nhường (<code>await</code> I/O bên Node.js; <code>ReentrantLock</code>/socket I/O trên virtual thread Java 21), hàng nghìn yêu cầu đồng thời vẫn phản hồi mượt; bên Node.js chỉ 1 lời gọi chặn là đủ làm đứng tất cả, còn bên Java 21 mỗi virtual thread bị ghim lấy mất 1 carrier cho tới khi đủ <code>≥ parallelism</code> luồng bị ghim làm tắc toàn bộ bộ lập lịch.</p>

<h4>📄 Tài liệu nộp kèm: <code>docs/liveness-va-virtual-thread.md</code></h4>
<p><strong>Vì sao thứ tự phân mảnh tăng dần triệt tiêu chu trình chờ (và giới hạn của nó):</strong> Muốn có deadlock, đồ thị chờ phải tạo thành một chu trình khép kín, mà với các khoá đánh số thì bất kỳ chu trình nào cũng bắt buộc có ít nhất một cạnh đi ngược từ khoá số lớn về khoá số nhỏ. Vì mọi luồng chỉ xin khoá phân mảnh theo đúng thứ tự tăng dần (<code>min(i, j) → max(i, j)</code>), mọi mũi tên chờ đều đi lên từ khoá nhỏ tới khoá lớn ⇒ không bao giờ có chuỗi chờ quay lại khoá nhỏ hơn ⇒ không thể hình thành chu trình deadlock. <strong>Giới hạn quan trọng:</strong> bảo đảm này chỉ còn hiệu lực khi <em>mọi</em> đường mã khoá từ hai phân mảnh trở lên đều tuân thủ đúng một thứ tự tăng dần đó (kể cả <code>swap()</code>, <code>rename()</code>, <code>DEL</code> nhiều khoá…); chỉ cần một đường mã quên thứ tự là đủ phá vỡ an toàn.</p>
<p>Commit một trang ghi chú thiết kế trả lời đủ bốn câu hỏi: (1) Tự giải thích vì sao thứ tự khoá phân mảnh tăng dần loại bỏ chu trình chờ trong <code>swap()</code> (và điều gì xảy ra nếu một đường mã khác như <code>rename()</code> hay <code>DEL</code> nhiều khoá phá vỡ thứ tự đó), kèm những điểm mù nào vẫn cần đọc tay <code>Thread.print -l</code>. (2) Dán bằng chứng JFR thật xác nhận <code>0</code> sự kiện <code>jdk.VirtualThreadPinned</code> trên <code>DongCoCtCacheMoc10</code> và giải thích vì sao ta ghép virtual thread với <code>Semaphore(3)</code> thay vì thread pool cố định. (3) JEP 491 đổi điều gì từ JDK 24+ và thứ gì vẫn tiếp tục ghim luồng mang (<code>&lt;clinit&gt;</code>/JNI)? (4) Tóm tắt các bất biến của bộ stress harness 3 chốt và bảng đo <code>AtomicLong</code> vs <code>LongAdder</code>.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
  <li><code>sh chay/jvc-10-4-lab/chay.sh</code> chạy sạch không lỗi và in <code>ALL DONE</code>.</li>
  <li>Phiếu 1 chụp được khối <code>Found one Java-level deadlock</code> thật của HotSpot, phơi bày điểm mù <code>StampedLock</code>, chứng minh bảo toàn tồn kho với <code>tieHits=8000</code> và đối chiếu livelock <code>thanhCong=0/40000</code> với lùi ngẫu nhiên.</li>
  <li>Phiếu 2 ghi được sự kiện JFR <code>jdk.VirtualThreadPinned</code> thật cho <code>med-clinit</code> và <code>med-pin-*</code> trong khi có 0 sự kiện cho <code>med-lock-*</code>, và Phiếu 2C cho <code>orphanThreads=0</code>.</li>
  <li>Phiếu 3 bắt được lỗi kiểm-rồi-làm trên <code>BuggyDispenseQuota</code>, đạt <code>0/250</code> vi phạm với <code>CasDispenseQuota</code> và chứng minh <code>@Contended</code> tăng tốc khi bật <code>-XX:-RestrictContended</code>.</li>
  <li><code>CtCacheMoc10</code> in đúng <code>JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0</code>, <code>baoToanGiaTri=true, deadlock=null</code>, <code>viPham=0/80</code>, <code>siblingCancelled=2/2, orphans=0</code>, và <code>jps</code> không còn tiến trình treo nào.</li>
</ul></div>

<h4>📤 Nộp bài</h4>
<ul>
  <li>Link kho Git + mã commit/tag hoàn thành Mốc dự án 10.</li>
  <li>Output thật (hoặc ảnh chụp màn hình) của Phiếu 1–3, kiểm chứng JFR <code>0</code> sự kiện ghim, <code>CtCacheMoc10</code> và tệp <code>docs/liveness-va-virtual-thread.md</code>.</li>
</ul>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bật cảnh báo ghim JFR liên tục ở môi trường staging &amp; production:</strong> trước khi bật <code>spring.threads.virtual.enabled=true</code> trên JDK 21, các đội backend luôn chạy thử tải kèm JFR lọc sự kiện <code>jdk.VirtualThreadPinned</code> (ngưỡng 20 ms) để rà mọi driver JDBC, thư viện log hay cache còn dùng <code>synchronized</code> quanh I/O — hoặc lên kế hoạch nâng lên JDK 25 LTS (có sẵn JEP 491).</li>
  <li><strong>Tách riêng job CI chạy bộ stress đa luồng:</strong> các đội gắn nhãn bài test stress 3 chốt (ví dụ <code>@Tag("concurrency")</code>) để chạy theo lịch đêm hoặc khi PR chạm trạng thái dùng chung mà không làm chậm vòng phản hồi unit test 5 giây, và luôn cho fail build ngay khi <code>AtomicReference&lt;Throwable&gt;</code> bắt được bất kỳ lỗi luồng con nào.</li>
  <li><strong>Bộ canh gác deadlock + sổ tay chụp thread dump:</strong> dịch vụ production thường gắn một metric Actuator/Micrometer kiểm <code>ThreadMXBean.findDeadlockedThreads()</code>, đồng thời sổ tay trực sự cố (<em>runbook</em>) luôn nhắc chụp 3 bản <code>jcmd &lt;pid&gt; Thread.print -l</code> liên tiếp (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Bài 12.3</a>) mỗi khi CPU 0 % mà JMX vẫn báo không có deadlock (nghi ngờ <code>StampedLock</code>, <code>Semaphore</code> hoặc chết đói pool).</li>
  <li><strong>Không tự gắn <code>@Contended</code> trong mã ứng dụng production:</strong> mở cờ <code>-XX:-RestrictContended</code> và <code>--add-exports</code> phá vỡ đóng gói mạnh của module; các đội Java production ưu tiên dùng sẵn lớp phân dải của JDK (<code>LongAdder</code>, <code>DoubleAdder</code>, <code>ConcurrentHashMap</code>).</li>
</ul>
<div class="note-ct"><strong>Liên hệ VPS thật của bạn (<code>cuongthai.com</code>):</strong> Trên một VPS Docker 2 vCPU, <code>jdk.virtualThreadScheduler.parallelism</code> mặc định bằng <code>availableProcessors()</code> theo giới hạn CPU của container (<code>--cpus</code> / hạn mức cgroup — hãy kiểm tra đúng con số JVM nhìn thấy bằng <code>Runtime.getRuntime().availableProcessors()</code>). Khi container nhìn thấy 2 CPU, bạn chỉ có đúng <strong>2 luồng mang</strong> — trùng khít cấu hình ta vừa thí nghiệm ở Phiếu 2 và Mốc 10! Nghĩa là chỉ cần hai lời gọi đồng thời đi qua một thư viện cũ giữ khối <code>synchronized</code> quanh lời gọi CSDL hay gửi mail mất 500 ms trên JDK 21 là đã ghim kín cả hai luồng mang, khiến mọi virtual thread khác phải đứng chờ. Tập thói quen ghi JFR 10 giây (<code>jfr print --events jdk.VirtualThreadPinned</code>) ở staging trước lúc deploy sẽ bắt sạch mọi điểm ghim trước khi người dùng thật bị treo trang.</div>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<p>Lưu ý: các câu Java OOP và đa luồng nhập môn đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-2-7-lab-2">Spring Boot 2.7</a>. Bốn câu tình huống sâu dưới đây phủ trọn Chương 10 theo mức <strong>Fresher → 3–4 năm kinh nghiệm</strong> Java backend:</p>
<ol>
  <li><strong>[Fresher / Junior] Dịch vụ Java đứng im hoàn toàn ở 0 % CPU, nhưng kịch bản giám sát gọi <code>ThreadMXBean.findMonitorDeadlockedThreads()</code> lại trả <code>null</code>. Vì sao nó bỏ sót deadlock thật?</strong>
    <br><em>Trả lời mẫu:</em> <code>findMonitorDeadlockedThreads()</code> chỉ phát hiện vòng chờ trên monitor tích hợp (<code>synchronized</code>). Nếu deadlock xảy ra trên <code>ReentrantLock</code> (hoặc khoá ghi của <code>ReentrantReadWriteLock</code>), bạn phải gọi <code>findDeadlockedThreads()</code>. Sâu hơn nữa, nếu deadlock liên quan tới <code>StampedLock</code>, <code>Semaphore</code>, khoá đọc hoặc chết đói thread pool, <em>cả hai</em> hàm JMX đều trả <code>null</code> vì các cơ chế này không theo dõi luồng sở hữu qua <code>AbstractOwnableSynchronizer</code> — lúc đó bắt buộc đọc thread dump đầy đủ từ <code>jcmd &lt;pid&gt; Thread.print -l</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Khi sửa deadlock chuyển tiền giữa hai tài khoản bằng cách xếp thứ tự theo <code>System.identityHashCode(acc)</code>, vì sao vẫn cần nhánh <code>TIE_LOCK</code>? (Vì <code>identityHashCode</code> là số nguyên 32-bit nên hai đối tượng khác nhau vẫn có thể trùng băm; thiếu khoá phân xử <code>TIE_LOCK</code>, trường hợp trùng băm sẽ rơi lại vào thứ tự tuỳ ý và vẫn có thể deadlock.)
    <br><em>Lỗi hay gặp:</em> Tưởng nhầm <code>System.identityHashCode()</code> là địa chỉ bộ nhớ duy nhất không bao giờ trùng.</li>
  <li><strong>[1–2 năm] Sau khi chuyển một dịch vụ nhiều I/O sang virtual thread JDK 21 trên container 2 vCPU, thông lượng dưới tải cao lại <em>tệ hơn</em> trước. Bạn chẩn đoán xem có bị ghim luồng mang (pinning) không bằng cách nào, và sửa ra sao?</strong>
    <br><em>Trả lời mẫu:</em> Ghi một bản JDK Flight Recorder ngắn rồi kiểm bằng <code>jfr print --events jdk.VirtualThreadPinned</code> (không nên chỉ dựa vào cờ <code>-Djdk.tracePinnedThreads=full</code> vì dễ in ồn ra stdout; với <code>synchronized</code> thì JDK 24+ đã hết ghim theo JEP 491, còn sự kiện JFR <code>jdk.VirtualThreadPinned</code> vẫn dùng được cho các trường hợp ghim còn lại). Nếu stack trace cho thấy <code>parkOnCarrierThread</code> bên trong khối <code>synchronized</code> đang gọi I/O hoặc ngủ, thay <code>synchronized</code> bằng <code>ReentrantLock</code> (hoặc nâng lên JDK 24+/25 LTS có JEP 491). Đồng thời kiểm tra xem có thao tác chặn nào nằm trong khối khởi tạo tĩnh <code>&lt;clinit&gt;</code> hay gọi JNI không — vì dạng ghim <code>NATIVE</code> này vẫn còn ngay cả trên JDK 24+.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Sau khi hết ghim, CSDL lại báo lỗi quá số kết nối ("too many connections"). Vì sao nên dùng <code>Semaphore</code> thay vì đưa virtual thread vào <code>Executors.newFixedThreadPool(20, virtualFactory)</code>? (Virtual thread rất rẻ nên không cần tái dùng trong pool; gom vào pool giới hạn sai đối tượng — chặn tổng số tác vụ đồng thời thay vì chỉ giới hạn tài nguyên CSDL khan hiếm — trong khi <code>newVirtualThreadPerTaskExecutor()</code> + <code>Semaphore</code> chỉ giới hạn đúng tài nguyên khan hiếm đó còn các công việc nhẹ khác vẫn chạy thoáng.)
    <br><em>Lỗi hay gặp:</em> Nghĩ rằng virtual thread giúp chạy nhanh hơn vòng lặp thuần CPU hoặc tự động giới hạn kết nối xuống CSDL.</li>
  <li><strong>[2–3 năm] Một đồng nghiệp viết JUnit test đa luồng cho bộ giới hạn tốc độ: tạo 8 luồng, gọi <code>assertTrue(granted &lt;= limit)</code> ngay trong mỗi luồng, gọi <code>join()</code> đủ 8 luồng rồi CI báo xanh. Vì sao bài test này hỏng rất nguy hiểm?</strong>
    <br><em>Trả lời mẫu:</em> Có hai lỗ hổng độc lập che mất lỗi. Thứ nhất, JUnit chỉ bắt ngoại lệ ném trên <em>luồng chạy test (main)</em>; <code>AssertionError</code> ném trong luồng con chỉ làm chết luồng con đó qua <code>UncaughtExceptionHandler</code> mà không làm fail <code>main</code> — bắt buộc gom lỗi luồng con vào <code>AtomicReference&lt;Throwable&gt;</code> (hoặc <code>Future.get()</code>) rồi ném lại trên <code>main</code>. Thứ hai, khởi động 8 luồng không có cổng xuất phát 3 chốt (<code>ready</code> + <code>start</code> + <code>done</code>) thường để luồng 1 chạy xong trước khi luồng 2 kịp thức, bỏ lỡ hoàn toàn cửa sổ tranh chấp.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Kể cả khi đã dựng vòng lặp stress 3 chốt 500 vòng mà vẫn 0 lỗi, vì sao một lỗi tầm nhìn bộ nhớ (<em>visibility</em>) tinh vi vẫn có thể lọt lên production? (Vòng stress phụ thuộc lịch CPU và thời điểm JIT biên dịch; ví dụ lỗi C2 kéo biến ra khỏi vòng lặp hay ARM64 store buffering chỉ xuất hiện ở một số kịch bản tối ưu JIT và xen kẽ nhất định — đó là phạm vi kiểm chứng có hệ thống của <code>jcstress</code>.)
    <br><em>Lỗi hay gặp:</em> Chèn <code>Thread.sleep(10)</code> trong các luồng để "đợi nhau đụng" thay vì dùng cổng xuất phát <code>CountDownLatch</code>.</li>
  <li><strong>[3–4 năm] Hai luồng liên tục ghi vào hai trường <code>volatile long</code> hoàn toàn tách biệt trong cùng một đối tượng thống kê nhưng tốc độ tụt 3–4 lần. Gắn <code>@Contended</code> xong đo lại vẫn y nguyên. Vì sao, và production nên làm gì?</strong>
    <br><em>Trả lời mẫu:</em> Hai trường <code>volatile long</code> đó nằm chung trên một dòng cache CPU (64 byte trên x86-64, 128 byte trên Apple Silicon arm64), gây ra false sharing: mỗi lần Lõi 1 ghi, giao thức đồng nhất cache vô hiệu hoá dòng cache của Lõi 2 dù hai luồng chạm hai biến khác nhau. Gắn <code>@jdk.internal.vm.annotation.Contended</code> không có tác dụng vì HotSpot đặt mặc định <code>-XX:+RestrictContended=true</code>, âm thầm bỏ qua annotation trên lớp ứng dụng không thuộc JDK trừ khi truyền thêm <code>-XX:-RestrictContended</code> và <code>--add-exports</code>. Trên production, tránh mở cờ nội bộ JVM mà hãy dùng <code>LongAdder</code> (lớp <code>Striped64.Cell</code> bên trong được HotSpot tin cậy và đệm sẵn <code>@Contended</code>).
    <br><em>Câu hỏi đào sâu "vì sao":</em> Ta vừa thấy <code>LongAdder</code> nhanh hơn <code>AtomicLong</code> rất nhiều ở Mốc 10 — vậy khi nào vẫn nên chọn <code>AtomicLong</code> thay vì <code>LongAdder</code>? (<code>LongAdder</code> đánh đổi thêm bộ nhớ và thao tác đọc <code>sum()</code> không chụp nhanh nguyên tử để lấy tốc độ ghi cực cao khi tranh chấp nặng; khi cần số thứ tự duy nhất nguyên tử hoặc thao tác kiểm-và-trừ chặt như giữ suất hạn mức bằng CAS, <code>AtomicLong</code>/<code>AtomicInteger</code> gọn hơn và đọc chính xác tức thời.)
    <br><em>Lỗi hay gặp:</em> Tưởng <code>volatile</code> chống được false sharing — <code>volatile</code> chỉ đảm bảo tính nhìn thấy bộ nhớ, không tách dòng cache!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy trọn bộ Lab 10 từ thư mục gốc bằng <code>sh chay/jvc-10-4-lab/chay.sh</code> và mở đọc toàn bộ các tệp báo cáo <code>.txt</code> sinh ra trong <code>chay/jvc-10-4-lab/</code>.</li>
  <li>Mở <code>chay/jvc-10-4-lab/02b-jfr-pinned.txt</code> và kiểm chứng mọi sự kiện <code>jdk.VirtualThreadPinned</code> đều thuộc riêng <code>med-clinit</code>, <code>med-pin-*</code> hoặc <code>med-pin-rieng-*</code> — hoàn toàn <strong>0</strong> sự kiện nào mang tên <code>med-lock-*</code>.</li>
  <li>So sánh <code>chay/jvc-10-4-lab/03a-stress-default-contended.txt</code> với <code>03b-stress-unrestricted-contended.txt</code> để nhìn rõ độ giảm thời gian của <code>@Contended volatile</code> ngay khi bật <code>-XX:-RestrictContended</code>.</li>
  <li>Trong <code>chay/jvc-10-4-lab/04-ctcache-moc10.java</code>, khai báo một monitor dùng chung (<code>static final Object PIN_LOCK = new Object();</code> — tránh dùng <code>new Object()</code> cục bộ không thoát hàm vì JIT C2 có thể tối ưu bỏ khoá qua <em>lock elision</em>), tạm thời bọc <code>Thread.sleep(70)</code> vào khối <code>synchronized (PIN_LOCK) { ... }</code>, chạy lại kèm JFR và xác nhận <code>04b-ctcache-moc10-jfr.txt</code> nhảy từ <code>0</code> lên ít nhất <code>3</code> sự kiện ghim (và thời gian tường tăng lên). Sau đó hoàn tác lại code sạch rồi chạy <code>jps</code> kiểm tra không còn tiến trình Java nào sót lại.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>sh chay/jvc-10-4-lab/chay.sh</code> in <code>ALL DONE</code>, Phiếu 1 hiện khối <code>Found one Java-level deadlock</code> và livelock <code>thanhCong=0/40000</code>, Phiếu 2 có <code>med-lock-*</code> vắng bóng trong <code>02b-jfr-pinned.txt</code> cùng <code>orphanThreads=0</code>, Phiếu 3 đạt <code>0/250</code> vi phạm với <code>CasDispenseQuota</code>, và <code>CtCacheMoc10</code> in đúng <code>JFR jdk.VirtualThreadPinned event count on CtCacheMoc10: 0</code>, <code>baoToanGiaTri=true, deadlock=null</code>, <code>viPham=0/80</code> và <code>daTatSach=true</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ownable synchronizer (bộ đồng bộ có chủ)</span><span class="v">Khoá kế thừa <code>AbstractOwnableSynchronizer</code> (như <code>ReentrantLock</code>) được HotSpot theo dõi luồng đang giữ và báo cáo trong <code>findDeadlockedThreads()</code> cùng <code>Thread.print -l</code>.</span></div>
  <div class="kv"><span class="k">TIE_LOCK (khoá phân xử trùng băm)</span><span class="v">Khoá dự phòng toàn cục chỉ dùng khi hai đối tượng khác nhau vô tình có cùng <code>System.identityHashCode()</code> lúc sắp thứ tự khoá.</span></div>
  <div class="kv"><span class="k">Livelock (khoá sống)</span><span class="v">Lỗi sống còn trong đó các luồng vẫn đang chạy và đốt CPU (liên tục lấy khoá, đụng nhau rồi nhả ra thử lại) nhưng không hoàn thành nổi công việc nào.</span></div>
  <div class="kv"><span class="k">Carrier pinning (ghim luồng mang)</span><span class="v">Tình trạng virtual thread không thể tháo khỏi luồng mang OS khi bị chặn (do <code>synchronized</code> trên JDK 21–23 hoặc khung native/<code>&lt;clinit&gt;</code> trên mọi JDK), ghi lại trong JFR bằng <code>jdk.VirtualThreadPinned</code>.</span></div>
  <div class="kv"><span class="k">Structured concurrency (đồng thời có cấu trúc)</span><span class="v">Gom một nhóm tác vụ con (<code>StructuredTaskScope</code>, bản preview JDK 21–27) thành một khối vòng đời duy nhất để khi lỗi hoặc thoát khối sẽ huỷ các nhánh anh em, triệt tiêu luồng mồ côi.</span></div>
  <div class="kv"><span class="k">3-latch stress harness (khung thử tải 3 chốt)</span><span class="v">Mẫu kiểm thử đồng thời dùng ba <code>CountDownLatch</code> (<code>ready</code>, <code>start</code>, <code>done</code>) kèm <code>AtomicReference&lt;Throwable&gt;</code> để ép các luồng va chạm đúng thời điểm và bắt lỗi từ luồng con.</span></div>
  <div class="kv"><span class="k">False sharing (chia sẻ giả)</span><span class="v">Hiện tượng vô hiệu hoá dòng cache qua lại giữa các lõi CPU khi hai luồng ghi vào hai biến độc lập vô tình nằm chung một dòng cache 64 hoặc 128 byte.</span></div>
  <div class="kv"><span class="k">RestrictContended (cờ hạn chế @Contended)</span><span class="v">Cờ chẩn đoán HotSpot (mặc định <code>true</code>) bỏ qua <code>@Contended</code> trên lớp ứng dụng nhưng vẫn cho phép trên các lớp tin cậy của JDK như <code>Striped64.Cell</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn dùng <code>findDeadlockedThreads()</code> thay cho <code>findMonitorDeadlockedThreads()</code>, và tự đọc thread dump <code>Thread.print -l</code> bất cứ khi nào <code>StampedLock</code>, <code>Semaphore</code> hay chết đói pool có thể che mắt bộ dò JMX.</li>
  <li>Triệt tiêu deadlock đa tài nguyên bằng thứ tự khoá toàn cục (chỉ số phân mảnh tăng dần hoặc <code>identityHashCode</code> + <code>TIE_LOCK</code>), và phá livelock của <code>tryLock()</code> bằng lùi ngẫu nhiên thay vì thử lại đồng nhịp.</li>
  <li>Kiểm toán virtual thread JDK 21 bằng JFR <code>jdk.VirtualThreadPinned</code>: đổi <code>synchronized</code> quanh I/O sang <code>ReentrantLock</code> (và không bao giờ chặn trong <code>&lt;clinit&gt;</code> kể cả trên JDK 24+ JEP 491), dùng <code>Semaphore</code> giới hạn hạ nguồn thay vì gom virtual thread vào pool, và huỷ nhánh anh em bằng <code>StructuredTaskScope</code>.</li>
  <li>Không tin test đơn luồng xanh hay assertion bỏ quên trong luồng con cho mã đa luồng: dựng stress harness 3 chốt với <code>AtomicReference&lt;Throwable&gt;</code> và dùng <code>LongAdder</code> thay cho cờ nội bộ <code>@Contended</code> để tránh false sharing.</li>
  <li>CTCache Mốc 10 hội tụ cả ba bài của Chương 10 thành động cơ không deadlock, điều phối virtual thread 0 ghim JFR, có bộ stress test bất biến và bằng chứng số đo thật.</li>
  <li>Tiếp theo: tự kiểm tra độ nắm chắc Chương 10 qua <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-5-quiz">Bài 10.5 — Kiểm tra Chương 10</a>, rồi khám phá các mẫu thiết kế ngay bên trong mã nguồn JDK ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Chương 11</a>.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">JEP 444 — Virtual Threads (JDK 21 LTS)</span><span class="lc-sub">Đặc tả chính thức của OpenJDK về continuation, luồng mang, ghim, vì sao không gom virtual thread vào pool và vách ngăn Semaphore.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">JEP 491 — Synchronize Virtual Threads without Pinning (JDK 24+)</span><span class="lc-sub">Giải thích cách JDK 24 bỏ ghim monitor của synchronized, đồng thời nêu rõ khung native và &lt;clinit&gt; vẫn tiếp tục ghim luồng mang.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">JEP 453 — Structured Concurrency (JDK 21 Preview)</span><span class="lc-sub">Chi tiết StructuredTaskScope.ShutdownOnFailure và cách gắn vòng đời tác vụ con theo khối để loại bỏ luồng mồ côi.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — StampedLock</span><span class="lc-sub">Tài liệu chính thức về tính không tái nhập và không theo dõi luồng sở hữu (cội nguồn điểm mù deadlock trên ThreadMXBean).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — CountDownLatch</span><span class="lc-sub">Bảo đảm nhất quán bộ nhớ happens-before làm nền tảng cho bộ khung stress harness 3 chốt.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Công cụ kiểm thử chính thức của OpenJDK cho các hợp đồng Mô hình Bộ nhớ Java vượt xa giới hạn của unit test thông thường.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Chapter 10 quiz|||10.5 — Kiểm tra Chương 10",
      slug: "jvc-10-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 10: điểm mù ThreadMXBean và Thread.print -l, TIE_LOCK/tryLock/livelock/starvation, vòng đời và lập lịch không giành quyền của virtual thread, ghim MONITOR/NATIVE và JEP 491, vách ngăn Semaphore và StructuredTaskScope (preview), bẫy test xanh giả/JIT loop hoisting/cổng xuất phát 3 chốt, false sharing với @Contended/-XX:-RestrictContended/LongAdder/jcstress, cùng checklist review đa luồng cho CTCache Mốc 10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Quiz</span>
<h2>Eight questions: can you diagnose invisible deadlocks, run virtual threads without pinning, and catch races that green unit tests hide?</h2>
<p class="lead">This 8-question quiz tests the hardest concurrency skills from Chapter 10. Predict every answer first, then verify against the real OpenJDK 21 programs and verbatim outputs below:</p>
<ul>
<li><strong>10.1 Liveness &amp; dumps:</strong> <code>ThreadMXBean</code> blind spots, reading <code>Thread.print -l</code>, <code>TIE_LOCK</code>, fair <code>tryLock()</code> barging, and livelock.</li>
<li><strong>10.2 Virtual threads:</strong> carrier hops, non-preemptive FIFO scheduling, <code>MONITOR</code>/<code>NATIVE</code> pinning &amp; JEP 491, <code>Semaphore</code> bulkheads, and preview scopes.</li>
<li><strong>10.3 Concurrency testing:</strong> false-green <code>join()</code>, JIT hoisting, 3-latch stress gates, <code>@Contended</code>, <code>LongAdder</code>, and <code>jcstress</code>.</li>
<li><strong>10.4 Lab &amp; CTCache M10:</strong> 6-group code review and combining all four pillars in CTCache Milestone 10.</li>
</ul>
<div class="callout ok"><p>↪ Already covered at the OS / Spring / introductory level in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">6.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">4.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">5.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">4.6</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">16.2</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Debug 8.1</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a>: Coffman conditions, Mars Pathfinder priority inversion, basic Spring virtual-thread flags, HTTP/DB race scenarios and C false-sharing demos. This quiz tests strictly the deeper JVM/JDK 21 internals, diagnostic blind spots and production pitfalls built in Chapter 10.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why <code>findMonitorDeadlockedThreads()</code> misses <code>ReentrantLock</code> deadlocks, why <code>findDeadlockedThreads()</code> catches <code>ReentrantLock</code> yet remains blind to <code>StampedLock</code>, read locks and nested pool starvation, and how to match hex addresses in <code>jcmd &lt;pid&gt; Thread.print -l</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">lesson 10.1</a>).</li>
<li>I can implement global lock ordering with <code>System.identityHashCode()</code> + <code>TIE_LOCK</code> for hash collisions, explain why no-arg <code>tryLock()</code> barges even on <code>ReentrantLock(true)</code> (unlike <code>tryLock(0, SECONDS)</code>), and distinguish livelock (high CPU, zero progress) from deadlock and unfair-lock starvation (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">lesson 10.1</a>).</li>
<li>I can trace how a virtual thread mounts/unmounts its <code>StackChunk</code> across carriers, state its fixed properties (<code>isDaemon() == true</code>, <code>NORM_PRIORITY</code>, <code>"VirtualThreads"</code>), and explain why pure CPU loops starve other virtual threads on JDK 21's non-preemptive FIFO scheduler (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</li>
<li>I can distinguish <code>MONITOR</code> pinning (even on private uncontended <code>synchronized</code> objects in JDK 21–23) from <code>NATIVE</code> pinning (<code>&lt;clinit&gt;</code>, JNI/FFM upcalls), verify both via JFR <code>jdk.VirtualThreadPinned</code>, and state accurately what JEP 491 changes on JDK 24+ (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</li>
<li>I can cap downstream concurrency with <code>newVirtualThreadPerTaskExecutor()</code> + a <code>Semaphore</code> fail-fast bulkhead (never pooling virtual threads), explain why virtual threads do not accelerate pure CPU work, and trace the JDK 21 (JEP 453) <code>StructuredTaskScope.ShutdownOnFailure</code> vs <code>joinUntil()</code> lifecycle — knowing Structured Concurrency remains preview through JDK 27 while the API was redesigned from JDK 25 (JEP 505) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</li>
<li>I can catch false-green tests caused by swallowed child <code>AssertionError</code>s, explain JIT loop hoisting on non-volatile flags, run a 3-latch <code>CountDownLatch</code> stress harness, explain why <code>@Contended</code> requires <code>-XX:-RestrictContended</code> while <code>LongAdder</code> does not, state what <code>jcstress</code> tests, and spot non-atomic compound actions on <code>ConcurrentHashMap</code> in CTCache Milestone 10 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Ownable synchronizer</span><span class="v">A lock subclassing <code>AbstractOwnableSynchronizer</code> (such as <code>ReentrantLock</code>) that records its owner thread so HotSpot JMX and <code>Thread.print -l</code> can detect deadlocks — unlike <code>StampedLock</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">lesson 10.1</a>).</span></div>
<div class="kv"><span class="k">TIE_LOCK</span><span class="v">A single shared tie-breaker lock acquired before two target objects whenever their 32-bit <code>System.identityHashCode()</code> values collide (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">lesson 10.1</a>).</span></div>
<div class="kv"><span class="k">Carrier pinning</span><span class="v">When a virtual thread blocks while holding a carrier-bound frame (<code>synchronized</code> on JDK 21–23, or <code>&lt;clinit&gt;</code>/JNI native frames even on JDK 24+) and cannot unmount its <code>StackChunk</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</span></div>
<div class="kv"><span class="k">Bulkhead (Semaphore)</span><span class="v">A concurrency ceiling placed around a scarce downstream resource (DB pool, external API) while still creating one fresh virtual thread per task (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</span></div>
<div class="kv"><span class="k">JIT loop hoisting</span><span class="v">A compiler optimization permitted by the JMM that can lift reads of a non-<code>volatile</code> variable outside a hot loop, potentially turning <code>while (!stopped)</code> into an infinite loop even after another thread writes <code>stopped = true</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">lesson 10.3</a>).</span></div>
<div class="kv"><span class="k">RestrictContended</span><span class="v">HotSpot flag defaulting to <code>true</code> that silently ignores <code>@Contended</code> on application classes unless <code>-XX:-RestrictContended</code> is passed, while trusted JDK classes like <code>Striped64.Cell</code> always get padded (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">lesson 10.3</a>).</span></div>
</div>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson cited in each missed explanation, re-run <code>sh chay/jvc-10-5-quiz/chay.sh</code>, and compare every line of real output with the JDK 21 source snippets below.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td><code>findMonitorDeadlockedThreads()</code> vs <code>findDeadlockedThreads()</code>, <code>Thread.print -l</code> dump block, <code>StampedLock</code> &amp; nested-pool blind spots</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td><code>identityHashCode</code> collision + <code>TIE_LOCK</code>, fair <code>ReentrantLock(true)</code> <code>tryLock()</code> barging vs <code>tryLock(0, SECONDS)</code>, pure-Java livelock vs randomized backoff</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a></td><td>Virtual-thread invariants (daemon, priority, group), <code>StackChunk</code> unmount/carrier hop, and non-preemptive FIFO scheduler CPU starvation</td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td><code>&lt;clinit&gt;</code> (<code>NATIVE</code>) vs private uncontended <code>synchronized</code> (<code>MONITOR</code>) pinning verified by JFR vs <code>ReentrantLock</code>, plus exact scope of JEP 491 on JDK 24+</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Anti-pattern <code>newFixedThreadPool(k, VT)</code> vs <code>Semaphore</code> bulkhead, pure CPU SHA-256 ceiling, JDK 21 (JEP 453) <code>ShutdownOnFailure</code> vs <code>joinUntil()</code> (Structured Concurrency remains preview through JDK 27; API redesigned in JDK 25 JEP 505)</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a></td><td>Swallowed child <code>AssertionError</code> on <code>Thread.join()</code>, 3-latch <code>CountDownLatch</code> start gate exposing <code>volatile</code> check-then-act races vs CAS, JIT loop hoisting (<code>-Xint</code> vs JIT)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>HotSpot <code>ContendedPaddingWidth=128</code> &amp; <code>RestrictContended=true</code>, <code>@Contended</code> ignored without <code>-XX:-RestrictContended</code>, <code>LongAdder</code> (<code>Striped64.Cell</code>), and OpenJDK <code>jcstress</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>PR code review &amp; CTCache Milestone 10: non-atomic <code>CHM.size() &lt; cap</code> + <code>putIfAbsent</code> vs atomic CAS reservation, pinning-free bulkhead, ordered shards and <code>LongAdder</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de">
<p><strong>Trap — three subtle pitfalls most developers miss in Chapter 10 (Q4, Q6 &amp; Q7):</strong></p>
<p><strong>1. Carrier pinning without lock contention (Q4):</strong> Imagine sitting at a shared drafting table with your wrist handcuffed to the table leg. Even if nobody else wants your pencil (each virtual thread locks its own private <code>new Object()</code>), you still cannot stand up while waiting 50 ms — so on JDK 21–23, <code>synchronized</code> holds the carrier and stretches 6 tasks on 2 carriers into 3 sequential batches. <strong>So:</strong> on JDK 21, replace <code>synchronized</code> around blocking I/O with <code>ReentrantLock</code>; and even on JDK 24+ (where JEP 491 unpins <code>synchronized</code>), keep monitoring JFR <code>jdk.VirtualThreadPinned</code> because native frames like <code>&lt;clinit&gt;</code> and JNI still pin.</p>
<p><strong>2. Thinking <code>volatile</code> makes check-then-act atomic (Q6):</strong> Marking <code>int rem</code> as <code>volatile</code> is like hanging a shared whiteboard in an office: everyone sees the latest number immediately, yet two clerks can still read <code>rem == 1</code> at the same instant and both hand out the last ticket. <strong>So:</strong> use <code>volatile</code> for single-variable visibility flags, and use atomic CAS (<code>AtomicInteger</code>) or a lock whenever you read, check, and update a value together.</p>
<p><strong>3. Adding <code>@Contended</code> without checking HotSpot's policy (Q7):</strong> Putting <code>@Contended</code> on an application class without <code>-XX:-RestrictContended</code> is like taping a "keep 128 bytes apart" sticker that HotSpot quietly throws in the trash — your benchmark gets zero speedup and zero warning. <strong>So:</strong> for hot counters in production, skip internal annotations and use <code>LongAdder</code>, whose <code>Striped64.Cell</code> lives inside trusted <code>java.base</code> and gets padded automatically.</p>
</div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 10.1</span><span class="lz-t">Liveness &amp; dumps</span><span class="lz-d"><code>ThreadMXBean</code> blind spots, <code>Thread.print -l</code> hex chains, <code>identityHashCode</code> + <code>TIE_LOCK</code>, fair <code>tryLock()</code> barging, livelock &amp; starvation.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.2</span><span class="lz-t">Virtual threads</span><span class="lz-d"><code>Continuation</code>/<code>StackChunk</code> hops, non-preemptive FIFO scheduler, <code>MONITOR</code> vs <code>NATIVE</code> pinning &amp; JEP 491, <code>Semaphore</code> bulkhead &amp; preview <code>StructuredTaskScope</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.3</span><span class="lz-t">Concurrency testing</span><span class="lz-d">False-green <code>join()</code> traps, JIT loop hoisting, 3-latch stress gates, <code>@Contended</code>/<code>RestrictContended</code>, <code>LongAdder</code>, <code>jcstress</code> &amp; 6-group review checklist.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.4</span><span class="lz-t">Lab &amp; CTCache M10</span><span class="lz-d">NovaMed Pharmacy triage tickets plus CTCache Milestone 10: 0 JFR pinning, ordered shards, <code>Semaphore</code> bulkhead, atomic capacity &amp; <code>LongAdder</code>.</span></div>
</div>
<div class="callout warn">
<p><strong>Beyond the 8 questions — other Chapter 10 essentials to keep sharp:</strong></p>
<ul>
<li><strong>Open Calls &amp; <code>ReentrantReadWriteLock</code> lock-upgrade blind spot (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>):</strong> never invoke unknown external callbacks or blocking network I/O while holding a lock (<em>Open Calls</em> from <em>Java Concurrency in Practice</em>). Also remember that <code>ReentrantReadWriteLock.ReadLock</code> tracks holds via per-thread counters rather than an exclusive owner field, so a thread upgrading <code>readLock() → writeLock()</code> hangs permanently while <code>findDeadlockedThreads()</code> reports <code>null</code>.</li>
<li><strong><code>UNPARKER</code>, JSON thread dumps &amp; unbounded fan-out risk (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>):</strong> timed virtual-thread parks wake via the internal <code>VirtualThread-unparker</code> scheduler (default 1 thread, tunable via <code>-Djdk.unparker.maxPoolSize</code> on JDK 21). Because traditional <code>jstack</code>/<code>Thread.print</code> omits millions of virtual threads, use <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> to inspect structured scopes and virtual-thread trees. On the capacity side, Question 5's demo only measures the bulkhead ceiling itself (<code>peak=2</code>, <code>rejected=4</code> out of 6 tasks — it does not simulate an actual pool exhaustion or OOM), but it illustrates why a <code>Semaphore</code> bulkhead matters: without an explicit concurrency cap, fanning out virtual threads per HTTP request removes the accidental ceiling that small OS thread pools used to provide, creating the <em>risk</em> of saturating downstream DB/API connection pools or piling up heap state under traffic bursts.</li>
<li><strong>Spin gates, <code>Thread.java</code> JDK 21 &amp; Node.js comparison (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">OS 3.5</a>, <a href="/courses/nodejs">Node.js</a>):</strong> a spin gate using <code>Thread.onSpinWait()</code> tightens collision windows for micro-races ONLY when <code>threads &lt;= availableProcessors()</code> (otherwise OS preemption destroys the alignment). In OpenJDK 21's <code>Thread.java</code> (lines 2949–2956), <code>threadLocalRandom*</code> fields no longer carry <code>@Contended</code>, whereas <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code> and <code>ForkJoinPool</code> still use it. Compared to Node.js — where a single CPU loop freezes the ONE JavaScript event loop for every user — a JDK 21 virtual-thread CPU loop freezes one carrier thread, and <code>parallelism</code> concurrent CPU loops (e.g., 2 on a 2-vCPU VPS) freeze EVERY virtual thread on the JVM!</li>
</ul>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in Chapter 10 drills the same senior-level reflex: <strong>what happens when your diagnostics, tests, or abstractions lie by omission?</strong> <code>findDeadlockedThreads()</code> stays silent on <code>StampedLock</code> and nested pools; <code>ReentrantLock(true).tryLock()</code> quietly barges ahead of the FIFO queue; uncontended <code>synchronized</code> still pins JDK 21 carriers; <code>joinUntil()</code> times out without cancelling subtasks until <code>close()</code>; <code>Thread.join()</code> hides child <code>AssertionError</code>s; <code>@Contended</code> does nothing without <code>-XX:-RestrictContended</code>; and two individually thread-safe <code>ConcurrentHashMap</code> calls still race when combined!</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Liveness &amp; JMX</span><span class="lz-v"><code>findMonitorDeadlockedThreads</code> vs <code>findDeadlockedThreads</code>, <code>Thread.print -l</code>, <code>StampedLock</code>/pool blind spots, <code>TIE_LOCK</code>, <code>tryLock</code> barging &amp; livelock</span></div>
<div class="lz-layer"><span class="lz-k">Virtual Threads</span><span class="lz-v"><code>Continuation</code>/<code>StackChunk</code> carrier hops, non-preemptive FIFO scheduler, <code>MONITOR</code>/<code>NATIVE</code> pinning &amp; JEP 491, <code>Semaphore</code> bulkhead &amp; preview <code>StructuredTaskScope</code></span></div>
<div class="lz-layer"><span class="lz-k">Testing &amp; JMM</span><span class="lz-v">Swallowed <code>AssertionError</code>, JIT loop hoisting, 3-latch stress gates, <code>@Contended</code>/<code>RestrictContended</code>, <code>LongAdder</code> &amp; OpenJDK <code>jcstress</code></span></div>
<div class="lz-layer"><span class="lz-k">CTCache M10</span><span class="lz-v">Atomic capacity reservation over <code>ConcurrentHashMap</code>, ordered shards + <code>TIE_LOCK</code>, 0 JFR pinning bulkhead &amp; <code>LongAdder</code> hot counters</span></div>
</div>
<p>Below are the verification summaries and verbatim outputs for all eight questions (every program lives in <code>chay/jvc-10-5-quiz/</code>; re-run everything in ~10 seconds with <code>sh chay/jvc-10-5-quiz/chay.sh</code>). All outputs were captured on the author machine (OpenJDK 21.0.9, macOS arm64, 10 cores) for <strong>illustration only</strong>: durations, violation counts and carrier IDs vary across machines and runs, while the underlying JVM/JDK invariants are guaranteed.</p>
<p><strong>Question 1</strong> — <code>ThreadMXBean</code> blind spots (<code>ReentrantLock</code> vs <code>StampedLock</code> vs nested <code>FixedThreadPool(2)</code>) and real <code>Thread.print -l</code> deadlock block. Source file: <code>chay/jvc-10-5-quiz/01-deadlock-jmx-va-diem-mu.java</code></p>
<pre><code class="language-java">// 1a. Two daemon threads deadlock on ReentrantLock -&gt; compare findMonitorDeadlockedThreads vs findDeadlockedThreads + Thread.print -l
// 1b. Two daemon threads deadlock on StampedLock.writeLock() -&gt; check Thread.State and findDeadlockedThreads()
// 1c. Two parent tasks in FixedThreadPool(2) submit child tasks into the SAME pool and call child.get(350ms)</code></pre>
<div class="out">1a-reentrant: findMonitorDeadlockedThreads=null | findDeadlockedThreads=2
1a-dump-block:
  Found one Java-level deadlock:
  =============================
  "q1-rl-A":
  waiting for ownable synchronizer 0x000000701fff4e60, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "q1-rl-B"
  "q1-rl-B":
  waiting for ownable synchronizer 0x000000701fff4e30, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "q1-rl-A"
1b-stamped: states=(WAITING,WAITING) | findDeadlockedThreadsContainsStamped=false
1c-nested-pool: active=2 | queue=2 | newDeadlockDetected=false | results=(TIMEOUT,TIMEOUT)</div>
<p>Notice the three diagnostic tiers: <code>findMonitorDeadlockedThreads()</code> misses <code>ReentrantLock</code> (<code>null</code>), <code>findDeadlockedThreads()</code> catches <code>ReentrantLock</code> (<code>2</code>) and prints the matching ownable-synchronizer hex cycle, yet BOTH <code>StampedLock</code> and nested pool starvation stay invisible (<code>false</code>).</p>
<p><strong>Question 2</strong> — <code>System.identityHashCode()</code> collision + <code>TIE_LOCK</code>, fair <code>ReentrantLock(true)</code> <code>tryLock()</code> barging vs <code>tryLock(0, SECONDS)</code>, and pure-Java livelock vs randomized backoff. Source file: <code>chay/jvc-10-5-quiz/02-tie-lock-trylock-livelock.java</code></p>
<pre><code class="language-java">// 2a. 4 threads transfer 2,000x each between two ViDiem wallets with forced hash collision (777 == 777) guarded by TIE_LOCK
// 2b. On ReentrantLock(true) with a queued waiter, race no-arg tryLock() vs tryLock(0, SECONDS) over 80 rounds
// 2c. Two threads lock A then tryLock(B) in lockstep (CyclicBarrier) vs with randomized Thread.onSpinWait() backoff</code></pre>
<div class="out">2a-tie-lock: tongDiem=20000 | tieHits=8000 | deadlock=null
2b-fair-trylock: fairTryLockBarge=80/80 | fairTryLock0sBarge=0/80
2c-livelock: khongLui(xong=0/40000,nhaVoIch=40000) | coLuiNgauNhien(xong=400/400)</div>
<p>All <code>8,000</code> forced hash collisions preserve <code>tongDiem=20000</code> with zero deadlock via <code>TIE_LOCK</code>; no-arg <code>tryLock()</code> barges (<code>80/80</code> in this sample) even on <code>ReentrantLock(true)</code>, while <code>tryLock(0, SECONDS)</code> honors the fairness flag per the Javadoc contract (<code>0/80</code> here is illustrative); and lockstep retry burns <code>40,000</code> wasted releases with <code>0</code> completed tasks until randomized backoff breaks symmetry.</p>
<p><strong>Question 3</strong> — Virtual-thread invariants, <code>StackChunk</code> carrier hops and non-preemptive FIFO CPU starvation (run with <code>-Djdk.virtualThreadScheduler.parallelism=2</code>). Source file: <code>chay/jvc-10-5-quiz/03-vt-hop-thuoc-tinh-scheduler.java</code></p>
<pre><code class="language-java">// 3a. Inspect isVirtual(), isDaemon(), setDaemon(false), getPriority(), getThreadGroup().getName()
// 3b. 8 virtual threads sleep() + BlockingQueue.take() across 2 carriers -&gt; count carrier hops
// 3c. 2 virtual threads spin ~120 ms of pure CPU while a 3rd virtual thread (q3-victim) starts 10 ms later</code></pre>
<div class="out">3a-thuoc-tinh: isVirtual=true | isDaemon=true | setDaemonFalse=IllegalArgumentException | priority=5 | group=VirtualThreads
3b-carrier-hop: hoppedVts=8/8 | distinctCarriers=2
3c-nonpreemptive: victimWaitMs=109ms | victimRanOn=ForkJoinPool-1-worker-2</div>
<p>All <code>8/8</code> blocking virtual threads unmount cleanly and hop across both carriers, whereas 2 pure CPU loops monopolize both carriers on the non-preemptive FIFO scheduler and delay <code>q3-victim</code> by <code>109ms</code> (illustrative) until a hog finishes.</p>
<p><strong>Question 4</strong> — <code>&lt;clinit&gt;</code> (<code>NATIVE</code>) and private uncontended <code>synchronized</code> (<code>MONITOR</code>) carrier pinning vs <code>ReentrantLock</code>, verified by real JFR <code>jdk.VirtualThreadPinned</code> events (<code>parallelism=2</code>). Source files: <code>chay/jvc-10-5-quiz/04-vt-pinning-clinit-va-jfr.java</code> &amp; <code>04b-jfr-pinned.txt</code></p>
<pre><code class="language-java">// 4a. q4-clinit touches KhoiTaoCham whose static{} sleeps 60 ms (NATIVE frame pinning)
// 4b. 6 virtual threads (q4-sync-0..5) each lock their OWN private new Object() and sleep 50 ms
// 4c. 6 virtual threads (q4-lock-0..5) each lock a ReentrantLock and sleep 50 ms</code></pre>
<div class="out">4a-clinit: token=CERT-Q4-READY | clinitMs=66ms
4b-sync-ownLock-6vt-2carriers: syncMs=164ms
4c-reentrantLock-6vt-2carriers: lockMs=52ms
jdk.VirtualThreadPinned {
  duration = 62.4 ms
  eventThread = "q4-clinit" (javaThreadId = 32, virtual)
    Cau04VtPinningVaJfr$KhoiTaoCham.&lt;clinit&gt;() line: 10
  duration = 54.5 ms
  eventThread = "q4-sync-0" (javaThreadId = 35, virtual)
    Cau04VtPinningVaJfr.sleepMs(long) line: 68</div>
<p>Even with zero lock contention (6 private <code>new Object()</code> monitors!), JDK 21 emits 7 JFR pinning events (1 <code>q4-clinit</code> + 6 <code>q4-sync-0..5</code>) and stretches <code>6 × 50 ms</code> into 3 waves (<code>164ms</code> illustrative), whereas <code>ReentrantLock</code> finishes in 1 wave (<code>52ms</code>) with <strong>0</strong> JFR events. Why is <code>&lt;clinit&gt;</code> reported as <code>NATIVE</code> pinning? When a class is initialized for the first time, HotSpot calls <code>&lt;clinit&gt;</code> from internal C++ VM code, leaving a C++ native stack frame on the carrier thread that <code>Continuation.yield()</code> cannot copy to the heap — and because JEP 491 (JDK 24+) only uncouples Java bytecode <code>synchronized</code> monitors rather than relocating C++ native stack frames, <code>&lt;clinit&gt;</code> (along with JNI/FFM upcalls) still pins carriers.</p>
<p><strong>Question 5</strong> — Pooling virtual threads anti-pattern vs <code>Semaphore</code> bulkhead, pure CPU SHA-256 comparison, and preview <code>StructuredTaskScope</code> (<code>ShutdownOnFailure</code> vs <code>joinUntil()</code>). Source files: <code>chay/jvc-10-5-quiz/05-vt-bulkhead.java</code> &amp; <code>05b-structured-preview.java</code></p>
<pre><code class="language-java">// 5a. newFixedThreadPool(2, virtualFactory) vs newVirtualThreadPerTaskExecutor() + Semaphore(2).tryAcquire(20ms)
// 5b. Pure CPU SHA-256 (after JIT warm-up): cores-sized platform pool vs virtual threads
// 5c-d. --enable-preview --source 21: ShutdownOnFailure orphan cancellation &amp; joinUntil() before vs after close()</code></pre>
<div class="out">5a-fixedPoolVT: tasks=6 | distinctThreadIds=2
5a-semaphoreBulkhead: tasks=6 | distinctThreadIds=6 | peak=2 | accepted=2 | rejected=4 | permitsAfter=2
5b-cpu-bound: cores=10 | platformPoolMs=33ms | virtualThreadsMs=36ms
5c-shutdownOnFailure: error=payment-gateway-503 | siblingInterrupted=true | orphanFinished=false
5d-joinUntil: timedOut=true | interruptedBeforeClose=false | interruptedAfterClose=true</div>
<p><code>Semaphore(2)</code> enforces <code>peak=2</code> and fail-fast rejection (<code>rejected=4, permitsAfter=2</code>) while keeping one fresh virtual thread per task (<code>distinctThreadIds=6</code>); pure SHA-256 stays roughly equal (<code>33ms</code> vs <code>36ms</code> illustrative); and <code>joinUntil()</code> does NOT interrupt subtasks until <code>close()</code> runs (<code>interruptedBeforeClose=false → interruptedAfterClose=true</code>). <strong>Version warning:</strong> Structured Concurrency remains preview through JDK 27 (JEP 533), but the API shown in this demo (JDK 21, JEP 453: <code>new StructuredTaskScope.ShutdownOnFailure()</code> and <code>joinUntil()</code>) was redesigned starting in JDK 25 (JEP 505: <code>StructuredTaskScope.open(Joiner)</code>, no public constructor, no <code>ShutdownOnFailure</code>, and timeouts moved into configuration) — this snippet cannot be used verbatim on JDK 25+.</p>
<p><strong>Question 6</strong> — Swallowed child <code>AssertionError</code> on <code>Thread.join()</code>, 3-latch <code>CountDownLatch</code> start gate exposing <code>PlainQuota</code> &amp; <code>VolatileQuota</code> vs <code>CasQuota</code>, and JIT loop hoisting (<code>-Xint</code> vs default JIT). Source files: <code>chay/jvc-10-5-quiz/06-test-xanh-gia-va-stress-gate.java</code> &amp; <code>06b-jit-hoisting.java</code></p>
<pre><code class="language-java">// 6a. Child throws AssertionError("vi-pham-so-du"): plain join() vs AtomicReference&lt;Throwable&gt;
// 6b. 150 rounds x 6 threads behind ready/start/done CountDownLatches claiming 3 slots: Plain vs Volatile vs CAS
// 6c. Non-volatile static boolean stopped = false; spin loop under -Xint vs default HotSpot JIT</code></pre>
<div class="out">6a-swallow-vs-capture: mainSawViaJoin=false | captured=AssertionError: vi-pham-so-du
6b-stress-PlainQuota: violations=133/150 | maxGranted=6/3 | negRem=133
6b-stress-VolatileQuota: violations=122/150 | maxGranted=6/3 | negRem=122
6b-stress-CasQuota: violations=0/150 | maxGranted=3/3 | negRem=0
6c-jit-hoisting(Xint): workerExited=true | waitMs=0ms
6c-jit-hoisting(JIT-default): workerExited=false | waitMs=354ms</div>
<p>All three concurrency-testing traps are reproduced in this run: <code>join()</code> hides the child's <code>AssertionError</code> (<code>mainSawViaJoin=false</code>); adding <code>volatile</code> still breaks <code>122/150</code> rounds because check-then-act is not atomic; and under the JLS/JMM, JIT is permitted (and commonly chooses) to hoist a non-<code>volatile</code> read out of a hot loop — this run observed <code>workerExited=false</code> under default JIT vs <code>workerExited=true</code> under <code>-Xint</code>, though no rule guarantees hoisting will occur on every run or JVM.</p>
<p><strong>Question 7</strong> — HotSpot <code>@Contended</code> flags (<code>ContendedPaddingWidth=128</code>, <code>RestrictContended=true</code>), application-class <code>@Contended</code> ignored vs enabled with <code>-XX:-RestrictContended</code>, and <code>AtomicLong</code> vs <code>LongAdder</code>. Source files: <code>chay/jvc-10-5-quiz/07-false-sharing-contended-longadder.java</code> &amp; <code>07a/07b/07c*.txt</code></p>
<pre><code class="language-java">// 7a. java -XX:+UnlockDiagnosticVMOptions -XX:+PrintFlagsFinal -version | grep Contended
// 7b-c. Two threads x 30M writes to PackedCounters vs @Contended ContendedCounters + 8 threads AtomicLong vs LongAdder
//       Run 1: default (RestrictContended=true) | Run 2: -XX:-RestrictContended</code></pre>
<div class="out">     intx ContendedPaddingWidth                    = 128                                       {product} {default}
     bool EnableContended                          = true                                      {product} {default}
     bool RestrictContended                        = true                                      {product} {default}
7a-default-restricted: packedMs=36ms | contendedMs=39ms | atomicLongMs=210ms | longAdderMs=43ms
7a-unrestricted-contended: packedMs=41ms | contendedMs=12ms | atomicLongMs=216ms | longAdderMs=44ms</div>
<p>With default <code>RestrictContended=true</code>, <code>@Contended</code> on our application class is silently ignored (<code>36ms</code> vs <code>39ms</code> illustrative); passing <code>-XX:-RestrictContended</code> drops <code>contendedMs</code> to <code>12ms</code>. Meanwhile, <code>LongAdder</code> stays fast in BOTH runs (<code>43ms</code> / <code>44ms</code> vs <code>210ms</code> / <code>216ms</code>) because <code>Striped64.Cell</code> lives inside trusted <code>java.base</code>.</p>
<p><strong>Question 8</strong> — Code-review diagnosis &amp; CTCache Milestone 10 integration: non-atomic <code>ConcurrentHashMap.size() &lt; cap</code> + <code>putIfAbsent</code> vs atomic CAS reservation, ordered shards + <code>TIE_LOCK</code>, <code>Semaphore</code> bulkhead and <code>LongAdder</code>. Source file: <code>chay/jvc-10-5-quiz/08-review-ctcache-moc10.java</code></p>
<pre><code class="language-java">// 8a. 100 rounds x 8 threads enforcing cap=10 on ConcurrentHashMap: size() &lt; 10 + putIfAbsent vs AtomicInteger CAS reserve
// 8b. CTCache Milestone 10 combo: ordered shard swaps + TIE_LOCK, Semaphore(3) bulkhead (finally release), LongAdder hits</code></pre>
<div class="out">8a-chm-bounded: buggy(violations=92/100,maxSize=17/10) | fixedCas(violations=0/100,maxSize=10/10)
8b-ctcache-moc10: totalItems=20000 | deadlock=null | dbOk=3 | fallback=3 | permitsAfter=3 | longAdderHits=300000</div>
<p>Even though <code>ConcurrentHashMap</code> is thread-safe, checking <code>size() &lt; 10</code> before <code>putIfAbsent()</code> violates the ceiling in <code>92/100</code> rounds (<code>maxSize=17/10</code> illustrative), whereas atomic CAS reservation holds <code>0/100</code> violations (<code>10/10</code>) — and combining all four Chapter 10 pillars keeps CTCache Milestone 10 deadlock-free, leak-free and fast.</p>
<h3>At work &amp; what interviewers probe ("why?")</h3>
<div class="note-ct">
<p><strong>Four production incident patterns behind Chapter 10:</strong></p>
<ul>
<li><strong>Service completely frozen while alerts say "0 Java-level deadlocks" (Q1):</strong> a payment or cache layer switches to <code>StampedLock</code> or nests <code>CompletableFuture</code>/<code>Future.get()</code> inside a single fixed pool. Both hang threads permanently in <code>WAITING</code> while JMX <code>findDeadlockedThreads()</code> returns <code>null</code> — you only catch them by capturing <code>jcmd &lt;pid&gt; Thread.print -l</code> and checking active count + queue depth (reproduced in <code>01-deadlock-jmx-va-diem-mu.txt</code>).</li>
<li><strong>Enabling Spring Boot virtual threads on JDK 21 causes DB timeouts and sudden p99 spikes (Q4 &amp; Q5):</strong> a legacy JDBC driver or logging utility sleeps/waits inside <code>synchronized</code> (even on uncontended private monitors!) or inside a slow <code>&lt;clinit&gt;</code>, pinning the few carrier threads on a 2–4 vCPU container — OR unbounded concurrent virtual threads risk overwhelming a small HikariCP pool when no <code>Semaphore</code> fail-fast bulkhead caps concurrency (pinning verified in <code>04</code>; bulkhead capping/rejection verified in <code>05</code>).</li>
<li><strong>CI pipeline is 100 % green, yet race bugs corrupt balances every Friday peak (Q6 &amp; Q8):</strong> JUnit spawns worker threads and calls <code>join()</code> without forwarding child <code>AssertionError</code>s, runs only once without a 3-latch start gate, or relies on <code>volatile</code> / <code>CHM.size() &lt; cap</code> for compound check-then-act logic (reproduced in <code>06</code> &amp; <code>08</code>).</li>
<li><strong>"We added <code>@Contended</code> to fix false sharing and nothing changed" (Q7):</strong> an engineer copies <code>@jdk.internal.vm.annotation.Contended</code> into an application metrics class without passing <code>-XX:-RestrictContended</code>, so HotSpot silently ignores the annotation — when simply replacing <code>AtomicLong</code> with <code>LongAdder</code> solves write contention out of the box with zero internal flags (reproduced in <code>07b</code> &amp; <code>07c</code>).</li>
</ul>
</div>
<h4>Inside JDK 21: four source-code proofs behind Q1/Q2, Q3/Q5, Q6 &amp; Q7</h4>
<p>Read the exact OpenJDK 21.0.9 source lines in <code>ngu-canh/jdk-src/</code> proving why <code>StampedLock</code> is invisible to JMX, why no-arg <code>ReentrantLock.tryLock()</code> always barges, why virtual threads are always daemon and created per task, and why <code>Striped64.Cell</code> (<code>LongAdder</code>) works without extra flags:</p>
<pre><code class="language-java">// 1) Q1 &amp; Q2 — ngu-canh/jdk-src/StampedLock.java (class declaration, line 242) &amp; ReentrantLock.java (lines 125-140)
public class StampedLock implements java.io.Serializable { // does NOT extend AbstractOwnableSynchronizer!

final boolean tryLock() { // called by no-arg ReentrantLock.tryLock() EVEN on FairSync!
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) { // NO hasQueuedPredecessors() check!
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) // overflow
            throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

// 2) Q3 &amp; Q5 — ngu-canh/jdk-src/Thread.java (lines 2235-2243) &amp; Executors.java (lines 268-271)
public final void setDaemon(boolean on) {
    checkAccess();
    if (isVirtual() &amp;&amp; !on)
        throw new IllegalArgumentException("'false' not legal for virtual threads");
    ...
}
public static ExecutorService newVirtualThreadPerTaskExecutor() {
    ThreadFactory factory = Thread.ofVirtual().factory();
    return newThreadPerTaskExecutor(factory); // one fresh virtual thread per task, NEVER pooled
}

// 3) Q6 — ngu-canh/jdk-src/CountDownLatch.java (lines 171-185)
protected int tryAcquireShared(int acquires) {
    return (getState() == 0) ? 1 : -1;
}
protected boolean tryReleaseShared(int releases) {
    for (;;) {
        int c = getState();
        if (c == 0) return false;
        int nextc = c - 1;
        if (compareAndSetState(c, nextc)) return nextc == 0;
    }
}

// 4) Q7 — ngu-canh/jdk-src/Striped64.java (lines 124-126)
@jdk.internal.vm.annotation.Contended static final class Cell { // trusted java.base -&gt; padded automatically
    volatile long value;
    Cell(long x) { value = x; }
}</code></pre>
<ul>
<li><strong>[Fresher] "Our service is completely hung, yet <code>jstack</code> / <code>ThreadMXBean.findDeadlockedThreads()</code> reports no deadlock. What could be happening?"</strong> — <em>Model answer:</em> First, check whether you called <code>findMonitorDeadlockedThreads()</code> instead of <code>findDeadlockedThreads()</code> (the former misses <code>ReentrantLock</code>). Even with <code>findDeadlockedThreads()</code>, HotSpot is blind to locks without an owner thread (<code>StampedLock</code>, <code>Semaphore</code>, <code>ReentrantReadWriteLock.ReadLock</code>) and to thread-pool starvation where parent tasks wait on <code>Future.get()</code> for child tasks stuck in the same pool's queue. <em>Follow-up — "How do you distinguish livelock from deadlock in production?":</em> Deadlock threads sit in <code>BLOCKED</code>/<code>WAITING</code> at ~0 % CPU; livelock threads stay <code>RUNNABLE</code> burning CPU while throughput is zero — two or three thread dumps 5 seconds apart plus CPU metrics separate them immediately (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">lesson 12.3</a>).</li>
<li><strong>[1–2 years] "We turned on virtual threads on Java 21 and limited DB access with <code>Executors.newFixedThreadPool(10, Thread.ofVirtual().factory())</code>. What is wrong with that?"</strong> — <em>Model answer:</em> First acknowledge the interviewer's likely pushback ("but doesn't that pool already cap DB concurrency at 10?"): yes, it limits concurrent execution to 10, so the problem is not concurrency count — it is <em>how</em> you enforced it (JEP 444 explicitly warns against pooling virtual threads). Three concrete weaknesses: (1) <strong>unbounded queue instead of fail-fast</strong> — <code>newFixedThreadPool</code> uses an unbounded <code>LinkedBlockingQueue</code>, so traffic bursts pile up queued tasks in heap with ballooning latency instead of rejecting excess load early; (2) <strong>reused <code>ThreadLocal</code> across requests</strong> — reusing the same 10 virtual threads breaks per-task isolation, risking stale tenant/MDC/security context leaking between unrelated requests; and (3) <strong>the cap is on threads, not on the scarce resource</strong> — the entire request task (parsing, validation, cache lookups, calls to other services) gets throttled behind the 10-thread cap rather than scoping the limit solely to the DB call. <em>Why a <code>Semaphore(10)</code> + <code>newVirtualThreadPerTaskExecutor()</code> is better:</em> each request keeps a fresh isolated virtual thread, while the <code>Semaphore</code> wraps only the DB section with <code>tryAcquire(timeout, unit)</code> so excess traffic can fail fast (e.g. HTTP 503 or fallback) and always calls <code>release()</code> in <code>finally</code> (and you can size separate semaphores per downstream dependency). <em>Follow-up — "Will upgrading to Java 25 LTS eliminate all carrier pinning?":</em> JEP 491 (JDK 24+) eliminates <code>synchronized</code> monitor pinning, but blocking inside <code>&lt;clinit&gt;</code>, JNI or FFM native frames STILL pins carriers — always keep JFR <code>jdk.VirtualThreadPinned</code> monitoring enabled.</li>
<li><strong>[1–2 years] "Our JUnit test launches 8 threads and asserts no negative balance, and it passes every time in CI. Why does production still oversell?"</strong> — <em>Model answer:</em> Three classic reasons: (1) an <code>AssertionError</code> thrown inside a child thread is NOT rethrown by <code>Thread.join()</code>, producing a false green test unless collected via <code>AtomicReference&lt;Throwable&gt;</code> or <code>Future.get()</code>; (2) without a 3-latch <code>CountDownLatch</code> start gate (<code>ready</code>/<code>start</code>/<code>done</code>) repeated across hundreds of rounds, threads rarely collide on the exact check-then-act window; and (3) making a counter <code>volatile</code> fixes visibility, NOT atomicity of <code>if (rem &gt; 0) rem--</code>.</li>
<li><strong>[3–4 years] "Why did adding <code>@Contended</code> to our hot metrics counters not improve throughput on JDK 21, and when should you reach for <code>LongAdder</code> vs <code>jcstress</code>?"</strong> — <em>Model answer:</em> HotSpot defaults to <code>RestrictContended=true</code>, silently ignoring <code>@Contended</code> outside trusted JDK class loaders unless you pass <code>-XX:-RestrictContended</code> (which also requires <code>--add-exports</code> for internal APIs). In production code, prefer <code>LongAdder</code> (its internal <code>Striped64.Cell</code> is already trusted and 128-byte padded with zero flags) for write-heavy counters. Use <code>jcstress</code> when you need to verify JMM memory-ordering invariants (like Store Buffering <code>(0, 0)</code>) across interpreter/C1/C2 modes — whereas JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>) measures throughput/latency.</li>
<li><strong>[3–4 years] "In a high-concurrency cache (like CTCache), why does <code>if (map.size() &lt; max) map.putIfAbsent(k, v)</code> break the capacity limit even on <code>ConcurrentHashMap</code>?"</strong> — <em>Model answer:</em> Two individually thread-safe operations do not compose into an atomic transaction: multiple threads pass <code>size() &lt; max</code> concurrently before any executes <code>putIfAbsent</code>, and <code>ConcurrentHashMap.size()</code> is itself only a weakly consistent estimate across <code>CounterCell</code> stripes. Enforce the ceiling atomically (e.g., CAS reservation with rollback on existing keys and matching decrements on delete/eviction, a sharded lock, or a bounded cache like Caffeine) and stress-test it with a 3-latch harness.</li>
</ul>
<p>Finished Chapter 10? Continue to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Chapter 11 (Lesson 11.1 — Creational Design Patterns inside the JDK)</a> to recognize how the JDK itself combines these primitives into clean, thread-safe APIs.</p>
<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads (JDK 21)</span><span class="lc-sub">Official specification of virtual threads, carrier mounting/unmounting, why never to pool virtual threads, and JFR pinning events.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 491: Synchronize Virtual Threads without Pinning (JDK 24)</span><span class="lc-sub">Explains how JDK 24+ decouples synchronized monitors from carrier threads while native frames (&lt;clinit&gt;, JNI) still pin.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 453: Structured Concurrency (Preview in JDK 21)</span><span class="lc-sub">JDK 21 preview design of StructuredTaskScope, ShutdownOnFailure and joinUntil()/close() (later redesigned in JDK 25 via JEP 505).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — StampedLock</span><span class="lc-sub">Official contract explaining non-reentrancy, stamp-based locking and why StampedLock has no owner thread.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — CountDownLatch</span><span class="lc-sub">Happens-before memory consistency effects and the classic start-signal / done-signal testing harness pattern.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Official harness for testing JMM memory-ordering litmus tests across JVM compiler and scheduling configurations.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Kiểm tra</span>
<h2>Tám câu hỏi: bạn có bắt được deadlock vô hình, chạy virtual thread không bị ghim, và lôi ra race bị test xanh che giấu?</h2>
<p class="lead">Bài kiểm tra 8 câu này đánh giá các kỹ năng đa luồng khó nhất của Chương 10. Hãy tự đoán đáp án trước rồi đối chiếu với các chương trình chạy thật trên OpenJDK 21 bên dưới:</p>
<ul>
<li><strong>10.1 Sống còn &amp; dump:</strong> điểm mù <code>ThreadMXBean</code>, đọc <code>Thread.print -l</code>, <code>TIE_LOCK</code>, <code>tryLock()</code> chen hàng và livelock.</li>
<li><strong>10.2 Virtual thread:</strong> nhảy carrier, lập lịch FIFO không giành quyền, ghim <code>MONITOR</code>/<code>NATIVE</code> &amp; JEP 491, vách ngăn <code>Semaphore</code> và scope preview.</li>
<li><strong>10.3 Kiểm thử đồng thời:</strong> bẫy xanh giả <code>join()</code>, JIT hoisting, cổng stress 3 chốt, <code>@Contended</code>, <code>LongAdder</code> và <code>jcstress</code>.</li>
<li><strong>10.4 Lab &amp; CTCache M10:</strong> checklist review 6 nhóm và ghép trọn bốn trụ cột vào CTCache Mốc 10.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở mức hệ điều hành / Spring / nhập môn tại <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-2-livelock">6.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-2-java">4.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">5.1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-6-false-sharing">4.6</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">16.2</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Gỡ lỗi 8.1</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs8-on">PRO192 CS.8</a>: bốn điều kiện Coffman, đảo ngược ưu tiên Mars Pathfinder, cờ bật virtual thread trong Spring Boot, race HTTP/DB và đo false sharing bằng C. Bài kiểm tra này chỉ đào sâu phần nội bộ JVM/JDK 21, điểm mù chẩn đoán và bẫy production đã dựng trong Chương 10.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao <code>findMonitorDeadlockedThreads()</code> bỏ sót deadlock <code>ReentrantLock</code>, vì sao <code>findDeadlockedThreads()</code> bắt được <code>ReentrantLock</code> nhưng vẫn mù trước <code>StampedLock</code>, khoá đọc và chết đói pool lồng nhau, và biết khớp địa chỉ hex trong <code>jcmd &lt;pid&gt; Thread.print -l</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">bài 10.1</a>).</li>
<li>Tôi viết được thứ tự khoá toàn cục bằng <code>System.identityHashCode()</code> + <code>TIE_LOCK</code> khi trùng mã băm, giải thích vì sao <code>tryLock()</code> không tham số vẫn chen hàng trên <code>ReentrantLock(true)</code> (khác với <code>tryLock(0, SECONDS)</code>), và phân biệt livelock (đốt CPU, 0 tiến triển) với deadlock và chết đói vì khoá không công bằng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">bài 10.1</a>).</li>
<li>Tôi lần theo được cách virtual thread gắn/tháo <code>StackChunk</code> nhảy qua các luồng mang (carrier), nêu đúng các thuộc tính cố định (<code>isDaemon() == true</code>, <code>NORM_PRIORITY</code>, nhóm <code>"VirtualThreads"</code>), và giải thích vì sao vòng lặp CPU thuần bỏ đói virtual thread khác trên bộ lập lịch FIFO không giành quyền của JDK 21 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</li>
<li>Tôi phân biệt được ghim <code>MONITOR</code> (kể cả trên đối tượng <code>synchronized</code> riêng không tranh chấp ở JDK 21–23) với ghim <code>NATIVE</code> (<code>&lt;clinit&gt;</code>, JNI/FFM upcall), kiểm chứng cả hai bằng sự kiện JFR <code>jdk.VirtualThreadPinned</code>, và nói chính xác phạm vi JEP 491 thay đổi từ JDK 24+ (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</li>
<li>Tôi chặn tải hạ nguồn bằng <code>newVirtualThreadPerTaskExecutor()</code> + vách ngăn <code>Semaphore</code> từ chối nhanh (tuyệt đối không gom virtual thread vào pool), giải thích vì sao virtual thread không tăng tốc việc CPU thuần, và lần đúng vòng đời bản JDK 21 (JEP 453) của <code>StructuredTaskScope.ShutdownOnFailure</code> vs <code>joinUntil()</code> — biết rằng Structured Concurrency vẫn là preview tới JDK 27 nhưng API đã đổi hình từ JDK 25 (JEP 505) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</li>
<li>Tôi tránh được bẫy test xanh giả do <code>Thread.join()</code> nuốt <code>AssertionError</code> luồng con, giải thích JIT loop hoisting trên cờ không <code>volatile</code>, dựng cổng xuất phát 3 chốt <code>CountDownLatch</code>, giải thích vì sao <code>@Contended</code> cần <code>-XX:-RestrictContended</code> còn <code>LongAdder</code> thì không, nêu vai trò của <code>jcstress</code>, và phát hiện thao tác kép không nguyên tử trên <code>ConcurrentHashMap</code> trong CTCache Mốc 10 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Ownable synchronizer (bộ đồng bộ có chủ)</span><span class="v">Khoá kế thừa <code>AbstractOwnableSynchronizer</code> (như <code>ReentrantLock</code>) có lưu luồng sở hữu nên HotSpot JMX và <code>Thread.print -l</code> dò được deadlock — khác với <code>StampedLock</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">bài 10.1</a>).</span></div>
<div class="kv"><span class="k">TIE_LOCK (khoá phá hoà toàn cục)</span><span class="v">Một đối tượng khoá chung lấy trước hai đối tượng đích mỗi khi giá trị 32-bit <code>System.identityHashCode()</code> của chúng bị trùng nhau (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">bài 10.1</a>).</span></div>
<div class="kv"><span class="k">Carrier pinning (ghim luồng mang)</span><span class="v">Tình trạng virtual thread gọi hàm chặn khi đang mang khung dính với luồng mang (<code>synchronized</code> trên JDK 21–23, hoặc <code>&lt;clinit&gt;</code>/JNI kể cả từ JDK 24+) nên không tháo <code>StackChunk</code> được (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</span></div>
<div class="kv"><span class="k">Bulkhead (vách ngăn Semaphore)</span><span class="v">Trần giới hạn đồng thời đặt quanh tài nguyên hạ nguồn khan hiếm (pool DB, API ngoài) trong khi vẫn tạo mới mỗi tác vụ một virtual thread (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</span></div>
<div class="kv"><span class="k">JIT loop hoisting (nâng đọc ra khỏi vòng lặp)</span><span class="v">Tối ưu được JMM cho phép: trình biên dịch JIT có thể đẩy phép đọc biến không <code>volatile</code> ra ngoài vòng lặp nóng, khiến <code>while (!stopped)</code> có nguy cơ quay vô tận dù luồng khác đã gán <code>stopped = true</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">bài 10.3</a>).</span></div>
<div class="kv"><span class="k">RestrictContended (cờ hạn chế @Contended)</span><span class="v">Cờ HotSpot mặc định <code>true</code> khiến <code>@Contended</code> trên lớp ứng dụng bị âm thầm bỏ qua nếu thiếu <code>-XX:-RestrictContended</code>, còn lớp tin cậy trong JDK như <code>Striped64.Cell</code> luôn tự được đệm (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">bài 10.3</a>).</span></div>
</div>
<p>Thời gian làm bài 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu đạt từ 6 điểm trở xuống, mở lại đúng bài được dẫn trong phần giải thích câu sai, chạy lại <code>sh chay/jvc-10-5-quiz/chay.sh</code> và đối chiếu từng dòng output thật với mã nguồn JDK 21 bên dưới.</p>
<h3>Câu nào kiểm tra bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td><code>findMonitorDeadlockedThreads()</code> vs <code>findDeadlockedThreads()</code>, khối dump <code>Thread.print -l</code>, điểm mù <code>StampedLock</code> &amp; chết đói pool lồng nhau</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Trùng <code>identityHashCode</code> + <code>TIE_LOCK</code>, <code>tryLock()</code> chen hàng trên <code>ReentrantLock(true)</code> vs <code>tryLock(0, SECONDS)</code>, livelock thuần Java vs lùi ngẫu nhiên</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a></td><td>Thuộc tính cố định của virtual thread (daemon, priority, group), tháo <code>StackChunk</code> nhảy carrier, và chết đói CPU trên bộ lập lịch FIFO không giành quyền</td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Ghim <code>&lt;clinit&gt;</code> (<code>NATIVE</code>) vs <code>synchronized</code> khoá riêng không tranh chấp (<code>MONITOR</code>) chứng minh bằng JFR vs <code>ReentrantLock</code>, cùng phạm vi chính xác của JEP 491 trên JDK 24+</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Phản mẫu <code>newFixedThreadPool(k, VT)</code> vs vách ngăn <code>Semaphore</code>, giới hạn việc CPU thuần SHA-256, <code>ShutdownOnFailure</code> vs <code>joinUntil()</code> bản JDK 21 (JEP 453) (Structured Concurrency vẫn preview tới JDK 27; API đổi hình từ JDK 25 JEP 505)</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a></td><td>Nuốt <code>AssertionError</code> ở luồng con khi <code>Thread.join()</code>, cổng xuất phát 3 chốt <code>CountDownLatch</code> bắt lỗi kiểm-rồi-làm <code>volatile</code> vs CAS, JIT loop hoisting (<code>-Xint</code> vs JIT)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Cờ HotSpot <code>ContendedPaddingWidth=128</code> &amp; <code>RestrictContended=true</code>, <code>@Contended</code> bị bỏ qua khi thiếu <code>-XX:-RestrictContended</code>, <code>LongAdder</code> (<code>Striped64.Cell</code>), và OpenJDK <code>jcstress</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a></td><td>Review PR &amp; CTCache Mốc 10: thao tác kép <code>CHM.size() &lt; cap</code> + <code>putIfAbsent</code> vs giữ chỗ CAS nguyên tử, vách ngăn không ghim, khoá shard có thứ tự và <code>LongAdder</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de">
<p><strong>Bẫy — ba hiểu nhầm hay sai nhất trong Chương 10 (Câu 4, 6 &amp; 7):</strong></p>
<p><strong>1. Ghim luồng mang ngay cả khi không tranh chấp khoá (Câu 4):</strong> Hãy hình dung bạn ngồi ở một chiếc bàn vẽ chung nhưng cổ tay bị còng vào chân bàn. Dù chẳng ai tranh cây bút trên tay bạn (mỗi virtual thread khoá một <code>new Object()</code> riêng), bạn vẫn không đứng dậy rời bàn được trong suốt 50 ms chờ — nên trên JDK 21–23, <code>synchronized</code> giữ chặt luồng mang và kéo 6 tác vụ trên 2 carrier thành 3 lượt nối tiếp. <strong>Vậy nên:</strong> trên JDK 21, hãy thay <code>synchronized</code> quanh lệnh chặn bằng <code>ReentrantLock</code>; còn khi lên JDK 24+ (nơi JEP 491 gỡ ghim <code>synchronized</code>), vẫn phải bật JFR <code>jdk.VirtualThreadPinned</code> vì khung native như <code>&lt;clinit&gt;</code> và JNI vẫn ghim.</p>
<p><strong>2. Nghĩ thêm <code>volatile</code> là sửa được lỗi kiểm-rồi-làm (Câu 6):</strong> Gắn <code>volatile</code> cho <code>int rem</code> giống như treo một tấm bảng trắng chung trong văn phòng: ai cũng nhìn thấy con số mới nhất, nhưng hai nhân viên vẫn có thể cùng đọc <code>rem == 1</code> trong một tích tắc rồi cả hai cùng phát chiếc vé cuối. <strong>Vậy nên:</strong> chỉ dùng <code>volatile</code> cho cờ báo hiệu cần tính nhìn thấy, còn mọi thao tác đọc–kiểm–ghi kết hợp phải dùng CAS nguyên tử (<code>AtomicInteger</code>) hoặc khoá.</p>
<p><strong>3. Dán <code>@Contended</code> mà quên chính sách mặc định của HotSpot (Câu 7):</strong> Gắn <code>@Contended</code> lên lớp ứng dụng khi thiếu cờ <code>-XX:-RestrictContended</code> giống như dán tờ giấy "xin cách nhau 128 byte" nhưng bị HotSpot âm thầm vứt sọt rác — không nhanh hơn chút nào và cũng không báo lỗi. <strong>Vậy nên:</strong> với bộ đếm ghi nóng trên production, đừng dùng annotation nội bộ; hãy dùng <code>LongAdder</code> vốn có <code>Striped64.Cell</code> nằm sẵn trong <code>java.base</code> tin cậy nên tự được đệm.</p>
</div>
<h3>Mạch Chương 10 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 10.1</span><span class="lz-t">Sống còn &amp; dump</span><span class="lz-d">Điểm mù <code>ThreadMXBean</code>, chuỗi hex <code>Thread.print -l</code>, <code>identityHashCode</code> + <code>TIE_LOCK</code>, <code>tryLock()</code> chen hàng, livelock &amp; chết đói.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.2</span><span class="lz-t">Virtual thread</span><span class="lz-d">Nhảy carrier <code>Continuation</code>/<code>StackChunk</code>, lập lịch FIFO không giành quyền, ghim <code>MONITOR</code>/<code>NATIVE</code> &amp; JEP 491, vách ngăn <code>Semaphore</code> &amp; preview <code>StructuredTaskScope</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.3</span><span class="lz-t">Kiểm thử đồng thời</span><span class="lz-d">Bẫy xanh giả <code>join()</code>, JIT loop hoisting, cổng stress 3 chốt, <code>@Contended</code>/<code>RestrictContended</code>, <code>LongAdder</code>, <code>jcstress</code> &amp; checklist 6 nhóm.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.4</span><span class="lz-t">Lab &amp; CTCache M10</span><span class="lz-d">Phiếu sự cố NovaMed Pharmacy và CTCache Mốc 10: 0 ghim JFR, khoá shard theo thứ tự, vách ngăn <code>Semaphore</code>, giữ trần nguyên tử &amp; <code>LongAdder</code>.</span></div>
</div>
<div class="callout warn">
<p><strong>Ôn thêm ngoài 8 câu — những ý cốt lõi khác của Chương 10 cần giữ sắc:</strong></p>
<ul>
<li><strong>Open Calls (gọi mở) &amp; điểm mù nâng cấp khoá <code>ReentrantReadWriteLock</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a>):</strong> đừng bao giờ gọi callback bên ngoài không kiểm soát hoặc lời gọi mạng chặn khi đang cầm khoá (nguyên tắc <em>Open Calls</em> trong <em>Java Concurrency in Practice</em>). Cũng nhớ rằng khoá đọc <code>ReentrantReadWriteLock.ReadLock</code> đếm lượt giữ theo từng luồng chứ không lưu trường chủ sở hữu duy nhất, nên một luồng nâng cấp <code>readLock() → writeLock()</code> sẽ treo vĩnh viễn trong khi <code>findDeadlockedThreads()</code> báo <code>null</code>.</li>
<li><strong><code>UNPARKER</code>, JSON thread dump &amp; nguy cơ bung tải vô hạn (unbounded fan-out) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>):</strong> các giấc ngủ có hẹn giờ của virtual thread được đánh thức bởi bộ lập lịch nội bộ <code>VirtualThread-unparker</code> (mặc định 1 luồng, chỉnh được qua <code>-Djdk.unparker.maxPoolSize</code> trên JDK 21). Vì <code>jstack</code>/<code>Thread.print</code> truyền thống không liệt kê hàng triệu virtual thread, hãy dùng <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code> để xem cây scope và virtual thread. Về mặt kiểm soát tải, chương trình Câu 5 chỉ đo phần chặn trần của vách ngăn (<code>peak=2</code>, <code>rejected=4</code> trên 6 tác vụ — không mô phỏng cạn pool thật hay OOM), nhưng kết quả đó cho thấy vì sao cần <code>Semaphore</code>: nếu mỗi HTTP request bung virtual thread vô hạn vào DB/API mà không đặt trần, ta mất đi giới hạn đồng thời tự nhiên vốn có của OS thread pool nhỏ và tạo ra <em>nguy cơ</em> bão hoà pool kết nối hạ nguồn hoặc tích tụ dữ liệu trên heap khi tải tăng đột biến.</li>
<li><strong>Cổng quay (spin gate), <code>Thread.java</code> JDK 21 &amp; so sánh Node.js (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">10.4</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-5-event-loop">OS 3.5</a>, <a href="/courses/nodejs">Node.js</a>):</strong> spin gate dùng <code>Thread.onSpinWait()</code> thu hẹp cửa sổ va chạm CHỈ KHI <code>threads &lt;= availableProcessors()</code> (nếu vượt số lõi, OS cướp quyền sẽ phá vỡ đồng bộ). Trong <code>Thread.java</code> OpenJDK 21 (dòng 2949–2956), các trường <code>threadLocalRandom*</code> không còn gắn <code>@Contended</code>, còn <code>Striped64.Cell</code>, <code>ConcurrentHashMap.CounterCell</code> và <code>ForkJoinPool</code> vẫn dùng. So với Node.js — nơi một vòng lặp CPU làm đứng Event Loop duy nhất cho mọi người dùng — một vòng lặp CPU trên virtual thread Java làm đứng 1 luồng mang, và <code>parallelism</code> vòng CPU cùng lúc (vd 2 vòng trên VPS 2 vCPU) sẽ làm đứng MỌI virtual thread trên cả JVM!</li>
</ul>
</div>
<h3>Một câu hỏi chung đằng sau cả 8 câu</h3>
<p>Cả 8 câu của Chương 10 đều luyện chung một phản xạ mức senior: <strong>chuyện gì xảy ra khi công cụ chẩn đoán, bài test hay lớp trừu tượng nói dối bằng cách... im lặng?</strong> <code>findDeadlockedThreads()</code> im re trước <code>StampedLock</code> và pool lồng nhau; <code>ReentrantLock(true).tryLock()</code> âm thầm chen trước hàng đợi FIFO; <code>synchronized</code> không hề tranh chấp vẫn ghim carrier JDK 21; <code>joinUntil()</code> hết hạn mà chưa huỷ nhánh con cho tới khi <code>close()</code>; <code>Thread.join()</code> giấu nhẹm <code>AssertionError</code> luồng con; <code>@Contended</code> không làm gì nếu thiếu <code>-XX:-RestrictContended</code>; và hai lời gọi an toàn riêng lẻ trên <code>ConcurrentHashMap</code> vẫn tạo race khi ghép lại!</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Sống còn &amp; JMX</span><span class="lz-v"><code>findMonitorDeadlockedThreads</code> vs <code>findDeadlockedThreads</code>, <code>Thread.print -l</code>, điểm mù <code>StampedLock</code>/pool, <code>TIE_LOCK</code>, <code>tryLock</code> chen hàng &amp; livelock</span></div>
<div class="lz-layer"><span class="lz-k">Virtual Thread</span><span class="lz-v">Nhảy carrier <code>Continuation</code>/<code>StackChunk</code>, lập lịch FIFO không giành quyền, ghim <code>MONITOR</code>/<code>NATIVE</code> &amp; JEP 491, vách ngăn <code>Semaphore</code> &amp; preview <code>StructuredTaskScope</code></span></div>
<div class="lz-layer"><span class="lz-k">Kiểm thử &amp; JMM</span><span class="lz-v">Nuốt <code>AssertionError</code>, JIT loop hoisting, cổng stress 3 chốt, <code>@Contended</code>/<code>RestrictContended</code>, <code>LongAdder</code> &amp; OpenJDK <code>jcstress</code></span></div>
<div class="lz-layer"><span class="lz-k">CTCache Mốc 10</span><span class="lz-v">Giữ trần nguyên tử trên <code>ConcurrentHashMap</code>, khoá shard có thứ tự + <code>TIE_LOCK</code>, vách ngăn 0 ghim JFR &amp; bộ đếm nóng <code>LongAdder</code></span></div>
</div>
<p>Dưới đây là tóm tắt kiểm chứng và output chạy thật nguyên văn cho cả 8 câu (mọi chương trình nằm trong <code>chay/jvc-10-5-quiz/</code>; chạy lại toàn bộ trong ~10 giây bằng <code>sh chay/jvc-10-5-quiz/chay.sh</code>). Mọi số đo đều chạy trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi) chỉ mang tính <strong>minh hoạ một lần chạy</strong>: thời gian ms, số vòng vi phạm và mã carrier trên máy bạn sẽ khác, còn các quy luật bất biến của JVM/JDK thì luôn giữ nguyên.</p>
<p><strong>Câu 1</strong> — Điểm mù <code>ThreadMXBean</code> (<code>ReentrantLock</code> vs <code>StampedLock</code> vs chết đói <code>FixedThreadPool(2)</code>) và khối deadlock thật từ <code>Thread.print -l</code>. Tệp mã: <code>chay/jvc-10-5-quiz/01-deadlock-jmx-va-diem-mu.java</code></p>
<pre><code class="language-java">// 1a. Hai luong daemon deadlock tren ReentrantLock -&gt; so findMonitorDeadlockedThreads vs findDeadlockedThreads + Thread.print -l
// 1b. Hai luong daemon deadlock tren StampedLock.writeLock() -&gt; kiem Thread.State va findDeadlockedThreads()
// 1c. Hai viec cha trong FixedThreadPool(2) nop viec con vao CHINH pool do va goi child.get(350ms)</code></pre>
<div class="out">1a-reentrant: findMonitorDeadlockedThreads=null | findDeadlockedThreads=2
1a-dump-block:
  Found one Java-level deadlock:
  =============================
  "q1-rl-A":
  waiting for ownable synchronizer 0x000000701fff4e60, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "q1-rl-B"
  "q1-rl-B":
  waiting for ownable synchronizer 0x000000701fff4e30, (a java.util.concurrent.locks.ReentrantLock$NonfairSync),
  which is held by "q1-rl-A"
1b-stamped: states=(WAITING,WAITING) | findDeadlockedThreadsContainsStamped=false
1c-nested-pool: active=2 | queue=2 | newDeadlockDetected=false | results=(TIMEOUT,TIMEOUT)</div>
<p>Hãy nhìn ba tầng chẩn đoán: <code>findMonitorDeadlockedThreads()</code> bỏ sót <code>ReentrantLock</code> (<code>null</code>), <code>findDeadlockedThreads()</code> bắt được <code>ReentrantLock</code> (<code>2</code>) và in đúng vòng địa chỉ hex của ownable synchronizer, nhưng CẢ <code>StampedLock</code> lẫn chết đói pool lồng nhau đều vô hình (<code>false</code>).</p>
<p><strong>Câu 2</strong> — Trùng <code>System.identityHashCode()</code> + <code>TIE_LOCK</code>, <code>tryLock()</code> chen hàng trên <code>ReentrantLock(true)</code> so với <code>tryLock(0, SECONDS)</code>, và livelock thuần Java so với lùi ngẫu nhiên. Tệp mã: <code>chay/jvc-10-5-quiz/02-tie-lock-trylock-livelock.java</code></p>
<pre><code class="language-java">// 2a. 4 luong chuyen diem 2.000 luot/luong giua 2 vi ViDiem khi ep trung hash (777 == 777) co TIE_LOCK
// 2b. Tren ReentrantLock(true) dang co nguoi xep hang, dua tryLock() khong tham so vs tryLock(0, SECONDS) qua 80 vong
// 2c. Hai luong khoa A roi tryLock(B) dong nhip (CyclicBarrier) vs co lui ngau nhien Thread.onSpinWait()</code></pre>
<div class="out">2a-tie-lock: tongDiem=20000 | tieHits=8000 | deadlock=null
2b-fair-trylock: fairTryLockBarge=80/80 | fairTryLock0sBarge=0/80
2c-livelock: khongLui(xong=0/40000,nhaVoIch=40000) | coLuiNgauNhien(xong=400/400)</div>
<p>Cả <code>8.000</code> lượt ép trùng mã băm đều bảo toàn <code>tongDiem=20000</code> không deadlock nhờ <code>TIE_LOCK</code>; <code>tryLock()</code> không tham số chen hàng (<code>80/80</code> trong mẫu đo này) ngay cả trên <code>ReentrantLock(true)</code>, còn <code>tryLock(0, SECONDS)</code> tôn trọng cờ fair đúng theo Javadoc (số <code>0/80</code> chỉ minh hoạ); và thử lại đồng nhịp đốt <code>40.000</code> lần nhả khoá vô ích với <code>0</code> việc xong cho tới khi bật lùi ngẫu nhiên.</p>
<p><strong>Câu 3</strong> — Thuộc tính cố định của virtual thread, nhảy luồng mang (<code>StackChunk</code> carrier hop) và chết đói CPU trên bộ lập lịch FIFO không giành quyền (chạy với <code>-Djdk.virtualThreadScheduler.parallelism=2</code>). Tệp mã: <code>chay/jvc-10-5-quiz/03-vt-hop-thuoc-tinh-scheduler.java</code></p>
<pre><code class="language-java">// 3a. Kiem isVirtual(), isDaemon(), setDaemon(false), getPriority(), getThreadGroup().getName()
// 3b. 8 virtual thread goi sleep() + BlockingQueue.take() tren 2 carrier -&gt; dem so VT nhay carrier
// 3c. 2 virtual thread quay ~120 ms CPU thuan trong luc VT thu 3 (q3-victim) bat sau 10 ms</code></pre>
<div class="out">3a-thuoc-tinh: isVirtual=true | isDaemon=true | setDaemonFalse=IllegalArgumentException | priority=5 | group=VirtualThreads
3b-carrier-hop: hoppedVts=8/8 | distinctCarriers=2
3c-nonpreemptive: victimWaitMs=109ms | victimRanOn=ForkJoinPool-1-worker-2</div>
<p>Cả <code>8/8</code> virtual thread gặp điểm chặn đều tháo gọn và nhảy qua cả 2 carrier, trong khi 2 vòng lặp CPU thuần giữ chặt cả 2 carrier trên bộ lập lịch FIFO không giành quyền và kéo <code>q3-victim</code> phải đợi <code>109ms</code> (minh hoạ) tới khi một luồng bận xong.</p>
<p><strong>Câu 4</strong> — Ghim luồng mang <code>&lt;clinit&gt;</code> (<code>NATIVE</code>) và <code>synchronized</code> trên khoá riêng không tranh chấp (<code>MONITOR</code>) so với <code>ReentrantLock</code>, kiểm chứng bằng sự kiện JFR <code>jdk.VirtualThreadPinned</code> thật (<code>parallelism=2</code>). Tệp mã: <code>chay/jvc-10-5-quiz/04-vt-pinning-clinit-va-jfr.java</code> &amp; <code>04b-jfr-pinned.txt</code></p>
<pre><code class="language-java">// 4a. q4-clinit cham KhoiTaoCham co khoi static{} ngu 60 ms (ghim khung NATIVE)
// 4b. 6 virtual thread (q4-sync-0..5) moi luong khoa mot new Object() RIENG va ngu 50 ms
// 4c. 6 virtual thread (q4-lock-0..5) moi luong khoa mot ReentrantLock va ngu 50 ms</code></pre>
<div class="out">4a-clinit: token=CERT-Q4-READY | clinitMs=66ms
4b-sync-ownLock-6vt-2carriers: syncMs=164ms
4c-reentrantLock-6vt-2carriers: lockMs=52ms
jdk.VirtualThreadPinned {
  duration = 62.4 ms
  eventThread = "q4-clinit" (javaThreadId = 32, virtual)
    Cau04VtPinningVaJfr$KhoiTaoCham.&lt;clinit&gt;() line: 10
  duration = 54.5 ms
  eventThread = "q4-sync-0" (javaThreadId = 35, virtual)
    Cau04VtPinningVaJfr.sleepMs(long) line: 68</div>
<p>Dù không hề tranh chấp khoá (6 đối tượng <code>new Object()</code> riêng biệt!), JDK 21 vẫn phát 7 sự kiện JFR ghim (1 <code>q4-clinit</code> + 6 <code>q4-sync-0..5</code>) và kéo <code>6 × 50 ms</code> thành 3 đợt (minh hoạ <code>164ms</code>), trong khi <code>ReentrantLock</code> chạy gọn trong 1 đợt (<code>52ms</code>) với <strong>0</strong> sự kiện JFR. Vì sao <code>&lt;clinit&gt;</code> lại bị gọi là ghim <code>NATIVE</code>? Khi khởi tạo một lớp lần đầu, chính mã C++ nội bộ của HotSpot gọi vào <code>&lt;clinit&gt;</code>, để lại một khung ngăn xếp C++ trên stack hệ điều hành của luồng mang mà <code>Continuation.yield()</code> không thể sao chép lên heap — và vì JEP 491 (JDK 24+) chỉ tách monitor <code>synchronized</code> của bytecode Java chứ không thể di chuyển khung ngăn xếp C++ native, nên <code>&lt;clinit&gt;</code> (cùng JNI/FFM upcall) vẫn tiếp tục ghim carrier.</p>
<p><strong>Câu 5</strong> — Phản mẫu gom virtual thread vào pool so với vách ngăn <code>Semaphore</code>, giới hạn SHA-256 thuần CPU, và bản preview <code>StructuredTaskScope</code> (<code>ShutdownOnFailure</code> vs <code>joinUntil()</code>). Tệp mã: <code>chay/jvc-10-5-quiz/05-vt-bulkhead.java</code> &amp; <code>05b-structured-preview.java</code></p>
<pre><code class="language-java">// 5a. newFixedThreadPool(2, virtualFactory) vs newVirtualThreadPerTaskExecutor() + Semaphore(2).tryAcquire(20ms)
// 5b. SHA-256 thuan CPU (sau warm-up JIT): platform pool co so loi vs virtual thread
// 5c-d. --enable-preview --source 21: ShutdownOnFailure diet luong mo coi &amp; joinUntil() truoc vs sau close()</code></pre>
<div class="out">5a-fixedPoolVT: tasks=6 | distinctThreadIds=2
5a-semaphoreBulkhead: tasks=6 | distinctThreadIds=6 | peak=2 | accepted=2 | rejected=4 | permitsAfter=2
5b-cpu-bound: cores=10 | platformPoolMs=33ms | virtualThreadsMs=36ms
5c-shutdownOnFailure: error=payment-gateway-503 | siblingInterrupted=true | orphanFinished=false
5d-joinUntil: timedOut=true | interruptedBeforeClose=false | interruptedAfterClose=true</div>
<p><code>Semaphore(2)</code> giữ đúng <code>peak=2</code> và từ chối nhanh (<code>rejected=4, permitsAfter=2</code>) mà vẫn tạo mới mỗi tác vụ một virtual thread (<code>distinctThreadIds=6</code>); SHA-256 thuần CPU chạy ngang ngửa (minh hoạ <code>33ms</code> vs <code>36ms</code>); và <code>joinUntil()</code> KHÔNG ngắt nhánh con cho tới khi <code>close()</code> chạy (<code>interruptedBeforeClose=false → interruptedAfterClose=true</code>). <strong>Cảnh báo phiên bản:</strong> Structured Concurrency vẫn là preview tới JDK 27 (JEP 533), nhưng API trong demo (JDK 21, JEP 453: <code>new StructuredTaskScope.ShutdownOnFailure()</code> và <code>joinUntil()</code>) đã đổi hình từ JDK 25 (JEP 505: chuyển sang <code>StructuredTaskScope.open(Joiner)</code>, hết constructor công khai, không còn <code>ShutdownOnFailure</code>, và timeout thành cấu hình) — mã demo này không dùng nguyên được trên JDK 25+.</p>
<p><strong>Câu 6</strong> — Bẫy nuốt <code>AssertionError</code> ở luồng con khi <code>Thread.join()</code>, cổng xuất phát 3 chốt <code>CountDownLatch</code> làm lộ lỗi của <code>PlainQuota</code> &amp; <code>VolatileQuota</code> so với <code>CasQuota</code>, và JIT loop hoisting (<code>-Xint</code> vs JIT mặc định). Tệp mã: <code>chay/jvc-10-5-quiz/06-test-xanh-gia-va-stress-gate.java</code> &amp; <code>06b-jit-hoisting.java</code></p>
<pre><code class="language-java">// 6a. Luong con nem AssertionError("vi-pham-so-du"): join() thuong vs AtomicReference&lt;Throwable&gt;
// 6b. 150 vong x 6 luong sau 3 chot CountDownLatch ready/start/done tranh 3 suat: Plain vs Volatile vs CAS
// 6c. Bien static boolean stopped = false; khong volatile quay vong lap duoi -Xint vs HotSpot JIT mac dinh</code></pre>
<div class="out">6a-swallow-vs-capture: mainSawViaJoin=false | captured=AssertionError: vi-pham-so-du
6b-stress-PlainQuota: violations=133/150 | maxGranted=6/3 | negRem=133
6b-stress-VolatileQuota: violations=122/150 | maxGranted=6/3 | negRem=122
6b-stress-CasQuota: violations=0/150 | maxGranted=3/3 | negRem=0
6c-jit-hoisting(Xint): workerExited=true | waitMs=0ms
6c-jit-hoisting(JIT-default): workerExited=false | waitMs=354ms</div>
<p>Cả ba bẫy kiểm thử đồng thời đều xuất hiện trong lần chạy này: <code>join()</code> bỏ qua <code>AssertionError</code> của luồng con (<code>mainSawViaJoin=false</code>); thêm <code>volatile</code> vẫn vỡ <code>122/150</code> vòng vì kiểm-rồi-làm không nguyên tử; và theo JLS/JMM, JIT được phép (và thường) nâng phép đọc biến không <code>volatile</code> ra ngoài vòng lặp nóng — lần chạy này thấy <code>workerExited=false</code> dưới JIT mặc định so với <code>workerExited=true</code> dưới <code>-Xint</code>, nhưng không có quy luật nào buộc hiện tượng phải xảy ra ở mọi lần chạy hay mọi JVM.</p>
<p><strong>Câu 7</strong> — Cờ HotSpot <code>@Contended</code> (<code>ContendedPaddingWidth=128</code>, <code>RestrictContended=true</code>), <code>@Contended</code> ở lớp ứng dụng bị bỏ qua so với khi bật <code>-XX:-RestrictContended</code>, và <code>AtomicLong</code> vs <code>LongAdder</code>. Tệp mã: <code>chay/jvc-10-5-quiz/07-false-sharing-contended-longadder.java</code> &amp; <code>07a/07b/07c*.txt</code></p>
<pre><code class="language-java">// 7a. java -XX:+UnlockDiagnosticVMOptions -XX:+PrintFlagsFinal -version | grep Contended
// 7b-c. 2 luong x 30 trieu lan ghi PackedCounters vs @Contended ContendedCounters + 8 luong AtomicLong vs LongAdder
//       Lan 1: mac dinh (RestrictContended=true) | Lan 2: -XX:-RestrictContended</code></pre>
<div class="out">     intx ContendedPaddingWidth                    = 128                                       {product} {default}
     bool EnableContended                          = true                                      {product} {default}
     bool RestrictContended                        = true                                      {product} {default}
7a-default-restricted: packedMs=36ms | contendedMs=39ms | atomicLongMs=210ms | longAdderMs=43ms
7a-unrestricted-contended: packedMs=41ms | contendedMs=12ms | atomicLongMs=216ms | longAdderMs=44ms</div>
<p>Với mặc định <code>RestrictContended=true</code>, <code>@Contended</code> trên lớp ứng dụng bị âm thầm bỏ qua (minh hoạ <code>36ms</code> vs <code>39ms</code>); bật <code>-XX:-RestrictContended</code> kéo <code>contendedMs</code> tụt ngay xuống <code>12ms</code>. Trong khi đó, <code>LongAdder</code> luôn nhanh ở CẢ HAI lần chạy (<code>43ms</code> / <code>44ms</code> so với <code>210ms</code> / <code>216ms</code>) vì <code>Striped64.Cell</code> nằm sẵn trong <code>java.base</code> được tin cậy.</p>
<p><strong>Câu 8</strong> — Chẩn đoán review PR &amp; tích hợp CTCache Mốc 10: thao tác kép <code>ConcurrentHashMap.size() &lt; cap</code> + <code>putIfAbsent</code> so với giữ chỗ CAS nguyên tử, khoá shard có thứ tự + <code>TIE_LOCK</code>, vách ngăn <code>Semaphore</code> và <code>LongAdder</code>. Tệp mã: <code>chay/jvc-10-5-quiz/08-review-ctcache-moc10.java</code></p>
<pre><code class="language-java">// 8a. 100 vong x 8 luong chan tran cap=10 tren ConcurrentHashMap: size() &lt; 10 + putIfAbsent vs giu cho CAS AtomicInteger
// 8b. Tong hop CTCache Moc 10: hoan doi shard theo thu tu + TIE_LOCK, vach ngan Semaphore(3) (tra trong finally), LongAdder</code></pre>
<div class="out">8a-chm-bounded: buggy(violations=92/100,maxSize=17/10) | fixedCas(violations=0/100,maxSize=10/10)
8b-ctcache-moc10: totalItems=20000 | deadlock=null | dbOk=3 | fallback=3 | permitsAfter=3 | longAdderHits=300000</div>
<p>Dù <code>ConcurrentHashMap</code> an toàn đa luồng, kiểm <code>size() &lt; 10</code> trước <code>putIfAbsent()</code> vẫn vỡ trần ở <code>92/100</code> vòng (minh hoạ <code>maxSize=17/10</code>), còn giữ chỗ CAS nguyên tử giữ <code>0/100</code> vi phạm (<code>10/10</code>) — và ghép đủ 4 trụ cột Chương 10 giúp CTCache Mốc 10 không deadlock, không rò rỉ suất và chịu tải cao.</p>
<h3>Ở công ty &amp; phỏng vấn viên sẽ đào sâu ("vì sao?")</h3>
<div class="note-ct">
<p><strong>Bốn kịch bản sự cố production đứng sau Chương 10:</strong></p>
<ul>
<li><strong>Dịch vụ treo cứng nhưng cảnh báo vẫn ghi "0 Java-level deadlock" (Câu 1):</strong> tầng thanh toán hoặc cache đổi sang <code>StampedLock</code> hoặc lồng <code>CompletableFuture</code>/<code>Future.get()</code> trong cùng một fixed pool. Các luồng nằm chết cứng ở <code>WAITING</code> nhưng JMX <code>findDeadlockedThreads()</code> trả <code>null</code> — chỉ phát hiện ra khi chụp <code>jcmd &lt;pid&gt; Thread.print -l</code> kết hợp đếm active worker và độ dài hàng đợi (tái hiện ở <code>01-deadlock-jmx-va-diem-mu.txt</code>).</li>
<li><strong>Bật virtual thread trong Spring Boot trên JDK 21 thì DB timeout và p99 vọt lên (Câu 4 &amp; 5):</strong> một driver JDBC cũ hoặc lớp log gọi chờ bên trong <code>synchronized</code> (kể cả trên khoá riêng!) hay trong khối <code>&lt;clinit&gt;</code> chậm làm ghim hết vài carrier của container 2–4 vCPU — HOẶC lượng virtual thread đồng thời không chặn trần tạo nguy cơ làm quá tải pool kết nối HikariCP khi thiếu vách ngăn <code>Semaphore</code> fail-fast (ghim được kiểm chứng ở <code>04</code>; cơ chế chặn trần và từ chối nhanh được kiểm chứng ở <code>05</code>).</li>
<li><strong>Pipeline CI xanh 100 % nhưng cứ tối thứ Sáu cao điểm lại lệch số dư (Câu 6 &amp; 8):</strong> bài test JUnit mở luồng con và gọi <code>join()</code> mà không chuyển tiếp <code>AssertionError</code>, chỉ chạy 1 lần không có cổng xuất phát 3 chốt, hoặc dùng <code>volatile</code> / <code>CHM.size() &lt; cap</code> cho thao tác kép kiểm-rồi-làm (tái hiện ở <code>06</code> &amp; <code>08</code>).</li>
<li><strong>"Đã gắn <code>@Contended</code> sửa false sharing rồi mà tốc độ vẫn y nguyên" (Câu 7):</strong> lập trình viên chép <code>@jdk.internal.vm.annotation.Contended</code> vào lớp đếm metric của ứng dụng nhưng không bật <code>-XX:-RestrictContended</code>, khiến HotSpot âm thầm bỏ qua annotation — trong khi chỉ cần đổi <code>AtomicLong</code> sang <code>LongAdder</code> là sạch tranh chấp ngay mà không cần cờ nội bộ nào (tái hiện ở <code>07b</code> &amp; <code>07c</code>).</li>
</ul>
</div>
<h4>Bên trong JDK 21: bốn đoạn mã nguồn chứng minh Câu 1/2, Câu 3/5, Câu 6 &amp; Câu 7</h4>
<p>Đọc đúng các dòng mã nguồn OpenJDK 21.0.9 trong <code>ngu-canh/jdk-src/</code> chứng minh vì sao <code>StampedLock</code> vô hình với JMX, vì sao <code>ReentrantLock.tryLock()</code> không tham số luôn chen hàng, vì sao virtual thread luôn là daemon và tạo mới từng tác vụ, và vì sao <code>Striped64.Cell</code> (<code>LongAdder</code>) chạy tốt không cần cờ phụ:</p>
<pre><code class="language-java">// 1) Câu 1 &amp; 2 — ngu-canh/jdk-src/StampedLock.java (khai báo lớp, dòng 242) &amp; ReentrantLock.java (dòng 125-140)
public class StampedLock implements java.io.Serializable { // KHÔNG kế thừa AbstractOwnableSynchronizer!

final boolean tryLock() { // gọi bởi ReentrantLock.tryLock() không tham số NGAY CẢ trên FairSync!
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (compareAndSetState(0, 1)) { // KHÔNG kiểm hasQueuedPredecessors()!
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (getExclusiveOwnerThread() == current) {
        if (++c &lt; 0) // overflow
            throw new Error("Maximum lock count exceeded");
        setState(c);
        return true;
    }
    return false;
}

// 2) Câu 3 &amp; 5 — ngu-canh/jdk-src/Thread.java (dòng 2235-2243) &amp; Executors.java (dòng 268-271)
public final void setDaemon(boolean on) {
    checkAccess();
    if (isVirtual() &amp;&amp; !on)
        throw new IllegalArgumentException("'false' not legal for virtual threads");
    ...
}
public static ExecutorService newVirtualThreadPerTaskExecutor() {
    ThreadFactory factory = Thread.ofVirtual().factory();
    return newThreadPerTaskExecutor(factory); // mỗi việc một virtual thread mới, KHÔNG gom pool
}

// 3) Câu 6 — ngu-canh/jdk-src/CountDownLatch.java (dòng 171-185)
protected int tryAcquireShared(int acquires) {
    return (getState() == 0) ? 1 : -1;
}
protected boolean tryReleaseShared(int releases) {
    for (;;) {
        int c = getState();
        if (c == 0) return false;
        int nextc = c - 1;
        if (compareAndSetState(c, nextc)) return nextc == 0;
    }
}

// 4) Câu 7 — ngu-canh/jdk-src/Striped64.java (dòng 124-126)
@jdk.internal.vm.annotation.Contended static final class Cell { // nằm trong java.base tin cậy -&gt; tự đệm
    volatile long value;
    Cell(long x) { value = x; }
}</code></pre>
<ul>
<li><strong>[Fresher] "Dịch vụ bị treo cứng nhưng <code>jstack</code> / <code>ThreadMXBean.findDeadlockedThreads()</code> lại không báo deadlock nào. Có thể do đâu?"</strong> — <em>Trả lời mẫu:</em> Trước tiên kiểm xem có gọi nhầm <code>findMonitorDeadlockedThreads()</code> thay vì <code>findDeadlockedThreads()</code> không (hàm đầu bỏ sót <code>ReentrantLock</code>). Ngay cả với <code>findDeadlockedThreads()</code>, HotSpot vẫn mù trước các khoá không lưu luồng chủ (<code>StampedLock</code>, <code>Semaphore</code>, khoá đọc <code>ReentrantReadWriteLock</code>) và chết đói pool lồng nhau khi việc cha chờ <code>Future.get()</code> của việc con kẹt trong chính hàng đợi pool đó. <em>Đào sâu — "Phân biệt livelock với deadlock trên production thế nào?":</em> Luồng deadlock nằm im ở <code>BLOCKED</code>/<code>WAITING</code> tốn ~0 % CPU; luồng livelock giữ trạng thái <code>RUNNABLE</code> đốt CPU trong khi thông lượng về 0 — chụp 2–3 thread dump cách nhau 5 giây kèm chỉ số CPU sẽ phân tách ngay (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">bài 12.3</a>).</li>
<li><strong>[1–2 năm] "Nhóm bật virtual thread trên Java 21 và giới hạn truy cập DB bằng <code>Executors.newFixedThreadPool(10, Thread.ofVirtual().factory())</code>. Cách này sai ở đâu?"</strong> — <em>Trả lời mẫu:</em> Trước hết hãy thừa nhận ý phản biện của phỏng vấn viên ("nhưng pool đó đã giới hạn đúng 10 truy cập DB rồi mà?"): đúng là nó có giới hạn số tác vụ chạy song song ở mức 10, nên vấn đề không nằm ở con số 10 mà ở <em>cách</em> áp trần (JEP 444 cảnh báo rõ không được gom virtual thread vào pool). Ba điểm yếu cụ thể: (1) <strong>hàng đợi không giới hạn thay vì fail-fast</strong> — <code>newFixedThreadPool</code> dùng <code>LinkedBlockingQueue</code> không giới hạn, nên khi lưu lượng tăng vọt, hàng nghìn tác vụ âm thầm xếp hàng trên heap làm độ trễ phình to thay vì từ chối sớm; (2) <strong><code>ThreadLocal</code> bị tái dùng giữa các request</strong> — dùng lại đúng 10 virtual thread làm mất tính cô lập theo tác vụ, dễ rò rỉ dữ liệu cũ (tenant ID, MDC trace, thông tin đăng nhập) từ request trước sang request sau nếu quên dọn; và (3) <strong>giới hạn nằm ở số luồng chứ không ở tài nguyên</strong> — toàn bộ tác vụ request (parse JSON, kiểm tra đầu vào, đọc cache, gọi dịch vụ khác) đều bị kẹt sau trần 10 luồng thay vì chỉ siết đúng đoạn gọi DB. <em>Vì sao <code>Semaphore(10)</code> + <code>newVirtualThreadPerTaskExecutor()</code> tốt hơn:</em> mỗi request vẫn chạy trên một virtual thread mới tách biệt hoàn toàn, còn <code>Semaphore</code> chỉ bọc đúng đoạn truy cập DB, hỗ trợ <code>tryAcquire(timeout, unit)</code> để từ chối nhanh (vd trả HTTP 503 hoặc fallback) khi quá tải, luôn bảo đảm <code>release()</code> trong <code>finally</code>, và cho phép đặt trần riêng cho từng tài nguyên hạ nguồn. <em>Đào sâu — "Nâng lên Java 25 LTS có hết hoàn toàn chuyện ghim carrier không?":</em> JEP 491 (JDK 24+) gỡ ghim cho <code>synchronized</code>, nhưng gọi hàm chặn trong <code>&lt;clinit&gt;</code>, JNI hay FFM native frame VẪN ghim carrier — luôn giữ giám sát sự kiện JFR <code>jdk.VirtualThreadPinned</code>.</li>
<li><strong>[1–2 năm] "Bài test JUnit mở 8 luồng kiểm không bao giờ âm số dư và luôn xanh trên CI, sao lên production vẫn bán lố?"</strong> — <em>Trả lời mẫu:</em> Có ba nguyên nhân kinh điển: (1) <code>AssertionError</code> văng trong luồng con KHÔNG được <code>Thread.join()</code> ném lại ở luồng chính nên tạo test xanh giả nếu không thu qua <code>AtomicReference&lt;Throwable&gt;</code> hoặc <code>Future.get()</code>; (2) thiếu cổng xuất phát 3 chốt <code>CountDownLatch</code> (<code>ready</code>/<code>start</code>/<code>done</code>) lặp nhiều trăm vòng khiến các luồng hiếm khi va đúng cửa sổ kiểm-rồi-làm; và (3) gắn <code>volatile</code> chỉ bảo đảm tính nhìn thấy chứ KHÔNG làm <code>if (rem &gt; 0) rem--</code> nguyên tử.</li>
<li><strong>[3–4 năm] "Vì sao thêm <code>@Contended</code> cho bộ đếm nóng trên JDK 21 không hề cải thiện thông lượng, và khi nào chọn <code>LongAdder</code> so với <code>jcstress</code>?"</strong> — <em>Trả lời mẫu:</em> HotSpot mặc định <code>RestrictContended=true</code> nên âm thầm bỏ qua <code>@Contended</code> ngoài các lớp JDK tin cậy trừ khi truyền <code>-XX:-RestrictContended</code> (kèm <code>--add-exports</code> cho API nội bộ). Trong mã production, hãy dùng <code>LongAdder</code> (có <code>Striped64.Cell</code> nằm sẵn trong <code>java.base</code> nên tự được đệm 128 byte không cần cờ nào) cho bộ đếm ghi nóng. Còn <code>jcstress</code> dùng để kiểm chứng quy tắc thứ tự bộ nhớ của JMM (như Store Buffering <code>(0, 0)</code>) qua các chế độ thông dịch/C1/C2 — khác với JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>) chuyên đo thông lượng/độ trễ.</li>
<li><strong>[3–4 năm] "Trong cache chịu tải cao (như CTCache), vì sao <code>if (map.size() &lt; max) map.putIfAbsent(k, v)</code> vẫn vượt trần sức chứa dù đã dùng <code>ConcurrentHashMap</code>?"</strong> — <em>Trả lời mẫu:</em> Hai thao tác an toàn riêng lẻ ghép lại KHÔNG tạo thành một giao dịch nguyên tử: nhiều luồng cùng đi qua <code>size() &lt; max</code> trước khi bất kỳ luồng nào gọi <code>putIfAbsent</code>, hơn nữa <code>ConcurrentHashMap.size()</code> bản thân chỉ là ước lượng nhất quán yếu cộng từ các ô <code>CounterCell</code>. Phải chặn trần nguyên tử (vd giữ chỗ CAS có hoàn chỗ khi trùng khoá và trừ tương ứng lúc xoá/đuổi, khoá theo phân vùng, hoặc dùng cache có trần như Caffeine) rồi stress-test bằng cổng 3 chốt.</li>
</ul>
<p>Xong Chương 10 rồi? Mời bạn bước sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Chương 11 (Bài 11.1 — Mẫu khởi tạo ngay trong JDK)</a> để nhìn thấy chính thư viện chuẩn kết hợp các viên gạch này thành API an toàn đa luồng như thế nào.</p>
<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads (JDK 21)</span><span class="lc-sub">Đặc tả chính thức về virtual thread, chu trình gắn/tháo carrier, lý do không bao giờ gom pool và sự kiện ghim JFR.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 491: Synchronize Virtual Threads without Pinning (JDK 24)</span><span class="lc-sub">Giải thích cách JDK 24+ tách monitor synchronized khỏi luồng mang trong khi khung native (&lt;clinit&gt;, JNI) vẫn ghim.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/453" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 453: Structured Concurrency (Preview trên JDK 21)</span><span class="lc-sub">Thiết kế preview trên JDK 21 của StructuredTaskScope, ShutdownOnFailure và joinUntil()/close() (sau đó được thiết kế lại ở JDK 25 qua JEP 505).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/StampedLock.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21 — StampedLock</span><span class="lc-sub">Hợp đồng chính thức giải thích tính không tái nhập, khoá theo tem long và vì sao StampedLock không lưu luồng sở hữu.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21 — CountDownLatch</span><span class="lc-sub">Hiệu ứng nhất quán bộ nhớ happens-before và khuôn cổng tín hiệu xuất phát/kết thúc kinh điển cho kiểm thử đa luồng.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jcstress" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OpenJDK jcstress — Java Concurrency Stress Tests</span><span class="lc-sub">Bộ công cụ chính thức để chạy bài thử litmus kiểm chứng JMM trên nhiều cấu hình trình biên dịch và lập lịch JVM.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Cau01DeadlockJmxDiemMu on JDK 21: (1a) q1-rl-A and q1-rl-B deadlock on two ReentrantLocks; (1b) q1-sl-A and q1-sl-B deadlock on two StampedLock.writeLock() calls; (1c) two parent tasks in FixedThreadPool(2) submit child tasks into the SAME pool and call child.get(). What do ThreadMXBean.findMonitorDeadlockedThreads() and findDeadlockedThreads() report?|||Trong Cau01DeadlockJmxDiemMu trên JDK 21: (1a) q1-rl-A và q1-rl-B deadlock trên hai ReentrantLock; (1b) q1-sl-A và q1-sl-B deadlock trên hai StampedLock.writeLock(); (1c) hai việc cha trong FixedThreadPool(2) nộp việc con vào CHÍNH pool đó rồi gọi child.get(). Hai hàm ThreadMXBean.findMonitorDeadlockedThreads() và findDeadlockedThreads() báo gì?",
            "options": [
              "findMonitorDeadlockedThreads() detects (1a) ReentrantLock (2 threads), while findDeadlockedThreads() detects both (1a) and (1b) StampedLock but misses (1c) nested pool starvation|||findMonitorDeadlockedThreads() bắt được (1a) ReentrantLock (2 luồng), còn findDeadlockedThreads() bắt được cả (1a) lẫn (1b) StampedLock nhưng bỏ sót (1c) chết đói pool lồng nhau",
              "findMonitorDeadlockedThreads() returns null for (1a), while findDeadlockedThreads() detects ALL three cases — (1a) ReentrantLock, (1b) StampedLock and (1c) FixedThreadPool(2) starvation|||findMonitorDeadlockedThreads() trả null cho (1a), còn findDeadlockedThreads() bắt được CẢ ba trường hợp — (1a) ReentrantLock, (1b) StampedLock và (1c) chết đói FixedThreadPool(2)",
              "findMonitorDeadlockedThreads() returns null for (1a) because it only scans synchronized monitors; findDeadlockedThreads() detects (1a) (ReentrantLock extends AbstractOwnableSynchronizer) but is blind to BOTH (1b) StampedLock (no owner thread tracked) and (1c) nested pool starvation|||findMonitorDeadlockedThreads() trả null cho (1a) vì chỉ quét monitor của synchronized; findDeadlockedThreads() bắt được (1a) (ReentrantLock kế thừa AbstractOwnableSynchronizer) nhưng MÙ trước CẢ (1b) StampedLock (không lưu luồng sở hữu) lẫn (1c) chết đói pool lồng nhau",
              "Both findMonitorDeadlockedThreads() and findDeadlockedThreads() return null for (1a), (1b) and (1c) because JMX only detects synchronized monitors, while jcmd Thread.print -l detects all three via OS kernel wait chains|||Cả findMonitorDeadlockedThreads() lẫn findDeadlockedThreads() đều trả null cho (1a), (1b) và (1c) vì JMX chỉ bắt monitor của synchronized, còn jcmd Thread.print -l mới bắt được cả ba nhờ chuỗi chờ của nhân hệ điều hành"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-10-5-quiz/01-deadlock-jmx-va-diem-mu.txt, JDK 21.0.9). (1a) findMonitorDeadlockedThreads() ONLY inspects built-in synchronized monitors, so on two ReentrantLocks it returns null! findDeadlockedThreads() (and jcmd Thread.print -l) ALSO inspects ownable synchronizers extending AbstractOwnableSynchronizer (like ReentrantLock and ReentrantReadWriteLock.WriteLock), so it catches q1-rl-A and q1-rl-B (2 threads) and prints 'Found one Java-level deadlock:' with matching hex addresses. (1b) StampedLock (ngu-canh/jdk-src/StampedLock.java:242) does NOT extend AbstractOwnableSynchronizer and returns a long stamp instead of tracking an owner Thread, so both threads hang in WAITING while findDeadlockedThreads() stays completely blind (false). (Note: ReentrantReadWriteLock.ReadLock and Semaphore have the same blind spot.) (1c) Nested pool starvation leaves active=2, queue=2 parked on FutureTask (no lock-owner cycle), so findDeadlockedThreads() is blind too (newDeadlockDetected=false). A is the tempting distractor: engineers often assume 'StampedLock is in java.util.concurrent.locks just like ReentrantLock, so findDeadlockedThreads() must catch it' — false because StampedLock has no owner thread (lesson 10.1, lab 10.4).|||C đúng (chạy thật: chay/jvc-10-5-quiz/01-deadlock-jmx-va-diem-mu.txt, JDK 21.0.9). (1a) findMonitorDeadlockedThreads() CHỈ quét monitor của synchronized, nên với hai ReentrantLock nó trả null! Hàm findDeadlockedThreads() (và lệnh jcmd Thread.print -l) quét thêm các ownable synchronizer kế thừa AbstractOwnableSynchronizer (như ReentrantLock hay ReentrantReadWriteLock.WriteLock), nên bắt gọn q1-rl-A và q1-rl-B (2 luồng) và in khối 'Found one Java-level deadlock:' khớp cặp địa chỉ hex. (1b) StampedLock (ngu-canh/jdk-src/StampedLock.java:242) KHÔNG kế thừa AbstractOwnableSynchronizer mà chỉ trả con tem long không ghi chủ sở hữu, nên hai luồng treo cứng ở WAITING còn findDeadlockedThreads() mù hoàn toàn (false). (Lưu ý: khoá đọc ReentrantReadWriteLock và Semaphore cũng là điểm mù tương tự.) (1c) Chết đói pool lồng nhau kẹt với active=2, queue=2 đang đỗ trên FutureTask (không có vòng sở hữu khoá), nên findDeadlockedThreads() cũng mù (newDeadlockDetected=false). A là phương án nhiễu hấp dẫn nhất: nhiều người nghĩ 'StampedLock nằm cùng gói java.util.concurrent.locks với ReentrantLock nên findDeadlockedThreads() chắc chắn bắt được' — sai vì StampedLock không lưu luồng chủ (bài 10.1, lab 10.4)."
          },
          {
            "question": "In Cau02TieLockTryLockLivelock on JDK 21: (2a) transfers between two ViDiem wallets use System.identityHashCode() ordering when both objects are forced to the same hash 777; (2b) on a fair ReentrantLock(true) with a waiter already queued, main races no-arg tryLock() vs tryLock(0, TimeUnit.SECONDS) across 80 rounds; (2c) two threads lock A then tryLock(B) (releasing A on failure) in lockstep vs with randomized backoff. What holds?|||Trong Cau02TieLockTryLockLivelock trên JDK 21: (2a) chuyển điểm giữa hai ví ViDiem dùng thứ tự System.identityHashCode() khi ép cả hai trùng mã băm 777; (2b) trên khoá công bằng ReentrantLock(true) đang có luồng xếp hàng chờ, main đua gọi tryLock() không tham số so với tryLock(0, TimeUnit.SECONDS) qua 80 vòng; (2c) hai luồng khoá A rồi tryLock(B) (thất bại thì nhả A) đồng nhịp so với có lùi ngẫu nhiên. Điều nào đúng?",
            "options": [
              "When identityHashCode collides, acquiring a shared global TIE_LOCK before both wallets preserves total balance with zero deadlock; on ReentrantLock(true), no-arg tryLock() can still barge ahead of queued waiters (80/80 in this sample) whereas tryLock(0, SECONDS) honors the fairness policy per Javadoc (0/80 illustrative); lockstep release/retry causes livelock (0 completed, 40,000 wasted releases) that randomized backoff breaks|||Khi trùng identityHashCode, lấy thêm khoá toàn cục TIE_LOCK trước hai ví giữ nguyên tổng điểm và không deadlock; trên ReentrantLock(true), tryLock() không tham số vẫn có thể chen hàng trước luồng đang đợi (80/80 trong mẫu đo này) còn tryLock(0, SECONDS) tôn trọng cờ fair đúng theo Javadoc (0/80 chỉ minh hoạ); nhả/thử lại đồng nhịp gây livelock (0 xong, 40.000 lần nhả vô ích) và lùi ngẫu nhiên phá vỡ nó",
              "System.identityHashCode() is guaranteed unique per live object on 64-bit HotSpot so a TIE_LOCK branch is dead code; on ReentrantLock(true), both tryLock() and tryLock(0, SECONDS) honor the FIFO queue (0/80 barging); lockstep release/retry throws IllegalMonitorStateException instead of causing livelock|||System.identityHashCode() luôn duy nhất cho mỗi đối tượng sống trên HotSpot 64-bit nên nhánh TIE_LOCK là mã chết; trên ReentrantLock(true), cả tryLock() lẫn tryLock(0, SECONDS) đều tôn trọng hàng đợi FIFO (0/80 chen hàng); nhả/thử lại đồng nhịp ném IllegalMonitorStateException chứ không gây livelock",
              "When identityHashCode collides, TIE_LOCK prevents deadlock; on ReentrantLock(true), neither tryLock() nor tryLock(0, SECONDS) can barge ahead of queued waiters (0/80 for both); and lockstep release/retry makes both threads park in BLOCKED with 0% CPU usage like a deadlock|||Khi trùng identityHashCode, TIE_LOCK tránh được deadlock; trên ReentrantLock(true), cả tryLock() lẫn tryLock(0, SECONDS) đều không thể chen trước hàng đợi (đều 0/80); và nhả/thử lại đồng nhịp làm hai luồng ngủ ở BLOCKED tiêu 0% CPU giống deadlock",
              "When identityHashCode collides, skipping the lock on the second wallet prevents deadlock safely; on ReentrantLock(true), tryLock(0, SECONDS) barges aggressively while no-arg tryLock() waits in FIFO order; and switching to FairSync eliminates livelock automatically without backoff|||Khi trùng identityHashCode, bỏ qua khoá trên ví thứ hai tránh được deadlock an toàn; trên ReentrantLock(true), tryLock(0, SECONDS) chen hàng mạnh còn tryLock() không tham số xếp hàng FIFO; và đổi sang FairSync tự xoá sổ livelock mà không cần lùi ngẫu nhiên"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-10-5-quiz/02-tie-lock-trylock-livelock.txt, JDK 21.0.9). (2a) System.identityHashCode() returns a 32-bit int and CAN collide between two distinct live objects: without a global TIE_LOCK tie-breaker, colliding objects could still be locked in opposite orders and deadlock. With TIE_LOCK, all 8,000 forced-collision transfers complete with tongDiem=20000 and deadlock=null. (2b) In ngu-canh/jdk-src/ReentrantLock.java (lines 125-140 & 165-169), no-arg tryLock() intentionally calls Sync.tryLock() (nonfair CAS barging EVEN on a fair ReentrantLock(true) — 80/80 in our sample run), whereas tryLock(0, TimeUnit.SECONDS) honors the fairness flag per the Javadoc contract by calling tryLockNanos() -> FairSync.initialTryLock(), which checks hasQueuedPredecessors() (0/80 here is an illustrative sample, while the guarantee comes from the Javadoc/implementation). (2c) Unlike deadlock (threads parked at 0% CPU), livelock keeps both threads RUNNABLE burning CPU with zero progress (khongLui: xong=0/40000, nhaVoIch=40000), and adding randomized backoff breaks symmetry immediately (coLuiNgauNhien: xong=400/400). C is the tempting distractor: many developers pass fair=true to ReentrantLock assuming tryLock() will automatically obey FIFO order, missing the explicit Javadoc exception for no-arg tryLock() (lesson 10.1, lab 10.4).|||A đúng (chạy thật: chay/jvc-10-5-quiz/02-tie-lock-trylock-livelock.txt, JDK 21.0.9). (2a) System.identityHashCode() chỉ là số int 32-bit và CÓ THỂ trùng giữa hai đối tượng sống khác nhau: nếu không có khoá phá hoà toàn cục TIE_LOCK, hai đối tượng trùng mã băm vẫn có thể bị khoá ngược chiều và deadlock. Có TIE_LOCK, cả 8.000 lượt ép trùng mã băm đều bảo toàn tongDiem=20000 và deadlock=null. (2b) Trong ngu-canh/jdk-src/ReentrantLock.java (dòng 125-140 & 165-169), tryLock() không tham số cố ý gọi Sync.tryLock() (CAS chen ngang NGAY CẢ trên ReentrantLock(true) — đo mẫu 80/80), còn tryLock(0, TimeUnit.SECONDS) tôn trọng cờ fair đúng theo Javadoc khi đi qua tryLockNanos() -> FairSync.initialTryLock() kiểm hasQueuedPredecessors() (số 0/80 chỉ minh hoạ cho mẫu đo, còn sự đảm bảo nằm ở Javadoc và cài đặt). (2c) Khác với deadlock (luồng ngủ tốn 0% CPU), livelock giữ cả hai luồng chạy RUNNABLE đốt CPU nhưng không tiến triển (khongLui: xong=0/40000, nhaVoIch=40000), còn lùi ngẫu nhiên phá vỡ thế đối xứng ngay lập tức (coLuiNgauNhien: xong=400/400). C là phương án nhiễu hấp dẫn nhất: nhiều người truyền fair=true vào ReentrantLock và mặc định tryLock() sẽ xếp hàng FIFO, bỏ qua ngoại lệ được ghi rõ trong Javadoc của tryLock() không tham số (bài 10.1, lab 10.4)."
          },
          {
            "question": "In Cau03VtHopVaScheduler on JDK 21 (run with -Djdk.virtualThreadScheduler.parallelism=2): (3a) a virtual thread checks isDaemon(), calls setDaemon(false), and checks priority/group; (3b) 8 virtual threads sleep and call BlockingQueue.take() across 2 carriers; (3c) two virtual threads run a pure ~120 ms CPU loop (no sleep/I/O/lock) while a third virtual thread q3-victim is started 10 ms later. What always holds?|||Trong Cau03VtHopVaScheduler trên JDK 21 (chạy với -Djdk.virtualThreadScheduler.parallelism=2): (3a) một virtual thread kiểm isDaemon(), gọi setDaemon(false) và kiểm priority/group; (3b) 8 virtual thread gọi sleep và BlockingQueue.take() trên 2 carrier; (3c) hai virtual thread chạy vòng lặp CPU thuần ~120 ms (không sleep/I/O/khoá) trong lúc virtual thread thứ 3 q3-victim được bật sau 10 ms. Điều gì luôn đúng?",
            "options": [
              "Virtual threads default to non-daemon (isDaemon()=false) so the JVM waits for them before exiting; each virtual thread stays permanently bound to its initial carrier thread; and JDK 21 preempts CPU-bound virtual threads every 10 ms so q3-victim starts immediately|||Virtual thread mặc định không phải daemon (isDaemon()=false) nên JVM đợi chúng xong mới thoát; mỗi virtual thread dính cố định với carrier đầu tiên của nó; và JDK 21 giành quyền (preempt) virtual thread chạy CPU mỗi 10 ms nên q3-victim chạy ngay",
              "isDaemon() is always true (setDaemon(false) throws IllegalArgumentException), priority is fixed at NORM_PRIORITY (5) and group is 'VirtualThreads'; virtual threads unmount on sleep()/take() and can hop carriers; and the FIFO ForkJoinPool preemptively time-slices the 2 CPU hogs so q3-victim runs within ~5 ms|||isDaemon() luôn là true (setDaemon(false) ném IllegalArgumentException), priority cố định ở NORM_PRIORITY (5) và nhóm là 'VirtualThreads'; virtual thread tháo khỏi carrier khi sleep()/take() và có thể nhảy carrier; và ForkJoinPool FIFO chia lát thời gian giành quyền trên 2 luồng bận CPU nên q3-victim chạy ngay sau ~5 ms",
              "isDaemon() is true unless setDaemon(false) is called before start(); blocking on BlockingQueue.take() pins the carrier thread just like synchronized; and the scheduler spawns a 3rd carrier immediately for q3-victim because maxPoolSize defaults to 256|||isDaemon() là true trừ khi gọi setDaemon(false) trước start(); chặn trên BlockingQueue.take() ghim luồng mang giống synchronized; và bộ lập lịch lập tức đẻ thêm carrier thứ 3 cho q3-victim vì maxPoolSize mặc định là 256",
              "isDaemon() is always true (setDaemon(false) throws IllegalArgumentException), priority is NORM_PRIORITY (5) and group is 'VirtualThreads'; virtual threads unmount their StackChunk on sleep()/take() and can resume on a different carrier; and because JDK 21's virtual-thread scheduler is non-preemptive, the 2 pure CPU loops starve q3-victim until a hog finishes|||isDaemon() luôn là true (setDaemon(false) ném IllegalArgumentException), priority là NORM_PRIORITY (5) và nhóm là 'VirtualThreads'; virtual thread tháo StackChunk khi sleep()/take() và có thể gắn lại trên carrier khác; và vì bộ lập lịch virtual thread của JDK 21 không giành quyền (non-preemptive), 2 vòng CPU thuần giữ kín 2 carrier làm q3-victim phải đợi tới khi một luồng bận xong"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-10-5-quiz/03-vt-hop-thuoc-tinh-scheduler.txt, JDK 21.0.9). (3a) In ngu-canh/jdk-src/Thread.java (lines 2235-2263), virtual threads are ALWAYS daemon threads (isDaemon()=true), calling setDaemon(false) throws IllegalArgumentException, priority is fixed at NORM_PRIORITY (5), and getThreadGroup() returns 'VirtualThreads'. (3b) Blocking JDK operations like Thread.sleep() and BlockingQueue.take() call VirtualThread.park() -> Continuation.yield(), saving frames into a heap StackChunk and freeing the carrier so the virtual thread can resume on another carrier (hoppedVts=8/8 across distinctCarriers=2 in our run — this is also why carrier ThreadLocals are never exposed to virtual threads). (3c) The default virtual-thread ForkJoinPool (asyncMode=true FIFO) is cooperative / NON-preemptive: it has no time-slicing interrupt for pure CPU loops and does NOT spawn compensation carriers for CPU work (compensation is only for JDK-managed blocking like Blocker). Thus 2 CPU hogs on parallelism=2 force q3-victim to wait ~109 ms until one hog exits! B is the tempting distractor: developers coming from OS threads assume the JVM time-slices CPU-bound virtual threads automatically (lesson 10.2).|||D đúng (chạy thật: chay/jvc-10-5-quiz/03-vt-hop-thuoc-tinh-scheduler.txt, JDK 21.0.9). (3a) Trong ngu-canh/jdk-src/Thread.java (dòng 2235-2263), virtual thread LUÔN là luồng daemon (isDaemon()=true), gọi setDaemon(false) ném IllegalArgumentException, priority cố định ở NORM_PRIORITY (5) và getThreadGroup() trả 'VirtualThreads'. (3b) Các điểm chặn của JDK như Thread.sleep() hay BlockingQueue.take() gọi VirtualThread.park() -> Continuation.yield(), cất khung ngăn xếp vào StackChunk trên heap và giải phóng carrier để virtual thread có thể gắn lại trên carrier khác (đo thật hoppedVts=8/8 trên distinctCarriers=2). (3c) Bộ lập lịch ForkJoinPool mặc định (chế độ FIFO asyncMode=true) là lập lịch hợp tác / KHÔNG giành quyền (non-preemptive): không cắt lát thời gian các vòng CPU thuần và KHÔNG đẻ carrier bù cho việc đốt CPU (cơ chế bù chỉ kích khi có điểm chặn quản lý như Blocker). Do đó 2 luồng bận CPU trên parallelism=2 giữ kín carrier khiến q3-victim phải đợi ~109 ms mới tới lượt! B là phương án nhiễu hấp dẫn nhất: người quen với luồng OS dễ tưởng JVM tự chia lát thời gian giành quyền trên virtual thread chạy CPU (bài 10.2)."
          },
          {
            "question": "In Cau04VtPinningVaJfr on JDK 21 (-Djdk.virtualThreadScheduler.parallelism=2 with JFR recording jdk.VirtualThreadPinned): (4a) q4-clinit touches a class whose static initializer sleeps 60 ms; (4b) 6 virtual threads (q4-sync-0..5) each lock their OWN private new Object() with synchronized and sleep 50 ms; (4c) 6 virtual threads (q4-lock-0..5) each lock a ReentrantLock and sleep 50 ms. What happens on JDK 21, and what changes on JDK 24+ (JEP 491)?|||Trong Cau04VtPinningVaJfr trên JDK 21 (-Djdk.virtualThreadScheduler.parallelism=2 kèm JFR ghi sự kiện jdk.VirtualThreadPinned): (4a) q4-clinit chạm lớp có khối static ngủ 60 ms; (4b) 6 virtual thread (q4-sync-0..5) mỗi luồng khoá một new Object() RIÊNG bằng synchronized rồi ngủ 50 ms; (4c) 6 virtual thread (q4-lock-0..5) dùng ReentrantLock rồi ngủ 50 ms. Chuyện gì xảy ra trên JDK 21, và điều gì thay đổi từ JDK 24+ (JEP 491)?",
            "options": [
              "Because each q4-sync-* locks a DIFFERENT private Object (zero contention), none of them pins a carrier on JDK 21 (0 JFR events, ~50 ms total); only q4-clinit pins; and JEP 491 removes pinning for both synchronized and <clinit>/JNI native frames|||Vì mỗi q4-sync-* khoá một Object riêng khác nhau (không tranh chấp), không luồng nào ghim carrier trên JDK 21 (0 sự kiện JFR, tổng ~50 ms); chỉ q4-clinit ghim; và JEP 491 gỡ ghim cho cả synchronized lẫn khung native <clinit>/JNI",
              "On JDK 21, BOTH q4-clinit (reason NATIVE) and ALL 6 q4-sync-* threads (reason MONITOR, even with zero lock contention!) pin the 2 carriers — emitting 7 JFR events and serializing 6x50 ms into 3 waves (~164 ms) vs 1 wave (~52 ms) and 0 JFR events for ReentrantLock; from JDK 24+ (JEP 491), synchronized stops pinning while <clinit> and JNI/FFM native frames STILL pin|||Trên JDK 21, CẢ q4-clinit (lý do NATIVE) lẫn CẢ 6 luồng q4-sync-* (lý do MONITOR, dù không hề tranh chấp khoá!) đều ghim 2 carrier — sinh 7 sự kiện JFR và ép 6x50 ms chạy thành 3 đợt (~164 ms) so với 1 đợt (~52 ms) và 0 sự kiện JFR của ReentrantLock; từ JDK 24+ (JEP 491), synchronized hết ghim nhưng <clinit> và khung native JNI/FFM VẪN ghim",
              "On JDK 21, q4-sync-* pins carriers (6 JFR events), while q4-clinit never pins because class loading runs on the Bootstrap ClassLoader thread; and from JDK 24+ (JEP 491), all jdk.VirtualThreadPinned events disappear completely from the JVM|||Trên JDK 21, q4-sync-* ghim carrier (6 sự kiện JFR), còn q4-clinit không bao giờ ghim vì nạp lớp chạy trên luồng Bootstrap ClassLoader; và từ JDK 24+ (JEP 491), mọi sự kiện jdk.VirtualThreadPinned biến mất hoàn toàn khỏi JVM",
              "On JDK 21, both synchronized and ReentrantLock pin carriers whenever Thread.sleep() is called inside the critical section (13 JFR events total), and only StampedLock avoids pinning before JDK 24 (JEP 491)|||Trên JDK 21, cả synchronized lẫn ReentrantLock đều ghim carrier mỗi khi gọi Thread.sleep() bên trong vùng găng (tổng 13 sự kiện JFR), và chỉ StampedLock mới tránh được ghim trước JDK 24 (JEP 491)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-10-5-quiz/04-vt-pinning-clinit-va-jfr.txt & 04b-jfr-pinned.txt, JDK 21.0.9). (4a) A static initializer (<clinit>) is invoked from HotSpot's internal C++ class-initialization routine, leaving a C++ native stack frame on the carrier's OS stack that Continuation.yield() cannot copy to the heap — so blocking inside <clinit> pins the carrier with reason NATIVE (1 JFR event on q4-clinit, 62.4 ms). (4b) On JDK 21-23, synchronized ties the monitor/Lock Record to the carrier platform thread, so blocking inside synchronized pins the carrier EVEN WHEN every virtual thread locks its own private Object with zero contention! That emits 6 JFR jdk.VirtualThreadPinned events (q4-sync-0..5) and forces 6 x 50 ms tasks across 2 carriers into 3 waves (syncMs=164 ms illustrative). (4c) ReentrantLock tracks ownership by VirtualThread identity in AQS and unmounts cleanly: 1 wave (lockMs=52 ms illustrative) and 0 JFR events. From JDK 24+ / 25 LTS, JEP 491 decouples Java bytecode synchronized monitors from carrier threads so synchronized no longer pins, BUT JEP 491 cannot relocate C++ native stack frames — so <clinit>, JNI calls and FFM upcalls STILL pin carriers! A is the tempting distractor: developers frequently think pinning only happens when two virtual threads contend on the SAME monitor, and assume JEP 491 eliminated all pinning including <clinit>/JNI (lesson 10.2, lab 10.4).|||B đúng (chạy thật: chay/jvc-10-5-quiz/04-vt-pinning-clinit-va-jfr.txt & 04b-jfr-pinned.txt, JDK 21.0.9). (4a) Khối khởi tạo tĩnh (<clinit>) được chính mã C++ nội bộ của HotSpot gọi khi khởi tạo lớp lần đầu, để lại một khung ngăn xếp C++ native trên stack hệ điều hành của luồng mang mà Continuation.yield() không thể sao chép lên heap — nên gọi hàm chặn bên trong sẽ ghim carrier với lý do NATIVE (1 sự kiện JFR trên q4-clinit, 62.4 ms). (4b) Trên JDK 21-23, synchronized gắn monitor/Lock Record vào luồng mang, nên gọi lệnh chặn bên trong synchronized sẽ ghim carrier NGAY CẢ KHI mỗi virtual thread khoá một Object riêng biệt không hề tranh chấp! Kết quả là 6 sự kiện JFR jdk.VirtualThreadPinned (q4-sync-0..5) và 6 tác vụ 50 ms trên 2 carrier bị nén thành 3 đợt (minh hoạ syncMs=164 ms). (4c) ReentrantLock ghi chủ sở hữu theo VirtualThread trong AQS nên tháo gọn: chạy 1 đợt (minh hoạ lockMs=52 ms) và 0 sự kiện JFR. Từ JDK 24+ / 25 LTS, JEP 491 tách monitor synchronized của bytecode Java khỏi carrier nên synchronized hết ghim, NHƯNG JEP 491 không thể di chuyển khung ngăn xếp C++ native — vì vậy <clinit>, lời gọi JNI và FFM upcall VẪN ghim carrier! A là phương án nhiễu hấp dẫn nhất: nhiều người nhầm tưởng chỉ khi hai virtual thread tranh chấp CÙNG một monitor mới bị ghim, và tưởng JEP 491 xoá sổ mọi loại ghim kể cả <clinit>/JNI (bài 10.2, lab 10.4)."
          },
          {
            "question": "In Cau05VtBulkhead & Cau05bStructuredPreview on JDK 21: (5a) limiting DB concurrency via Executors.newFixedThreadPool(2, virtualFactory) vs newVirtualThreadPerTaskExecutor() + Semaphore(2).tryAcquire(20ms); (5b) pure CPU SHA-256 work on platform pool vs virtual threads; (5c-d) StructuredTaskScope.ShutdownOnFailure (preview JEP 453) when one subtask fails, and when joinUntil(deadline) throws TimeoutException before close(). Which statement is completely accurate?|||Trong Cau05VtBulkhead & Cau05bStructuredPreview trên JDK 21: (5a) giới hạn đồng thời DB bằng Executors.newFixedThreadPool(2, virtualFactory) so với newVirtualThreadPerTaskExecutor() + Semaphore(2).tryAcquire(20ms); (5b) việc CPU thuần SHA-256 trên platform pool so với virtual thread; (5c-d) StructuredTaskScope.ShutdownOnFailure (preview JEP 453) khi một nhánh con lỗi, và khi joinUntil(deadline) ném TimeoutException trước lúc close(). Phát biểu nào hoàn toàn chính xác?",
            "options": [
              "Never pool virtual threads (newFixedThreadPool reuses 2 VT IDs, hides an unbounded queue and caps threads rather than resources) — create one virtual thread per task and cap downstream access with a Semaphore bulkhead; virtual threads do NOT add CPU cores for pure SHA-256; in JDK 21 (JEP 453), ShutdownOnFailure interrupts sibling subtasks on failure (0 orphans) and joinUntil() does NOT call shutdown() itself (cancellation happens on close()/shutdown()); Structured Concurrency remains preview through JDK 27 (JEP 533), though this JDK 21 API was redesigned from JDK 25 (JEP 505)|||Không bao giờ gom virtual thread vào pool (newFixedThreadPool tái dùng 2 ID, giấu hàng đợi vô hạn và giới hạn ở số luồng thay vì tài nguyên) — hãy tạo mới mỗi tác vụ một virtual thread và chặn hạ nguồn bằng vách ngăn Semaphore; virtual thread KHÔNG thêm lõi CPU cho SHA-256 thuần; trên JDK 21 (JEP 453), ShutdownOnFailure ngắt nhánh anh em khi có lỗi (0 luồng mồ côi) và joinUntil() KHÔNG tự gọi shutdown() (việc huỷ xảy ra ở close()/shutdown()); Structured Concurrency vẫn là preview tới JDK 27 (JEP 533), nhưng API JDK 21 này đã đổi hình từ JDK 25 (JEP 505)",
              "Pooling virtual threads in newFixedThreadPool(2, virtualFactory) is the recommended bulkhead pattern because it avoids creating 6 Thread objects; virtual threads speed up CPU-bound SHA-256 by 5-10x; and joinUntil() automatically calls shutdown() the moment TimeoutException is thrown|||Gom virtual thread vào newFixedThreadPool(2, virtualFactory) là mẫu bulkhead được khuyên dùng vì tránh tạo 6 đối tượng Thread; virtual thread tăng tốc SHA-256 thuần CPU gấp 5-10 lần; và joinUntil() tự gọi shutdown() ngay lúc ném TimeoutException",
              "Use newVirtualThreadPerTaskExecutor() + Semaphore bulkhead for downstream limits; virtual threads do not add CPU cores; ShutdownOnFailure interrupts siblings on failure; joinUntil() ALSO calls shutdown() automatically before throwing TimeoutException; and Structured Concurrency became final in JDK 25 LTS (JEP 505)|||Dùng newVirtualThreadPerTaskExecutor() + vách ngăn Semaphore để giới hạn hạ nguồn; virtual thread không thêm lõi CPU; ShutdownOnFailure ngắt nhánh anh em khi có lỗi; joinUntil() CŨNG tự gọi shutdown() trước khi ném TimeoutException; và Structured Concurrency đã chính thức từ JDK 25 LTS (JEP 505)",
              "Virtual threads automatically cap concurrent calls to HikariCP/PostgreSQL via backpressure so no Semaphore is needed; ShutdownOnFailure waits for sibling tasks to finish normally before throwing (leaving orphans running); and Structured Concurrency became final in JDK 21 (JEP 444)|||Virtual thread tự giới hạn số lời gọi đồng thời vào HikariCP/PostgreSQL bằng cơ chế áp lực ngược nên không cần Semaphore; ShutdownOnFailure đợi nhánh anh em chạy xong bình thường rồi mới ném lỗi; và Structured Concurrency đã chính thức từ JDK 21 (JEP 444)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real runs: chay/jvc-10-5-quiz/05-vt-bulkhead.txt & 05b-structured-preview.txt, JDK 21.0.9). (5a) Pooling virtual threads with newFixedThreadPool(2, virtualFactory) does cap concurrent tasks at 2, yet it is an anti-pattern explicitly warned against by JEP 444: it hides an unbounded LinkedBlockingQueue instead of failing fast, reuses ThreadLocal state across unrelated tasks (distinctThreadIds=2), and throttles the entire thread rather than the scarce downstream resource. Create one fresh virtual thread per task (Executors.newVirtualThreadPerTaskExecutor(), ngu-canh/jdk-src/Executors.java:268-271) and limit downstream concurrency with a Semaphore bulkhead using tryAcquire(timeout) + release() in finally (distinctThreadIds=6, peak=2, rejected=4, permitsAfter=2). (5b) Virtual threads only multiplex waiting I/O onto carrier threads — they do NOT add physical CPU cores, so pure SHA-256 performs roughly the same as a cores-sized platform pool (author illustrative run after warm-up: 33 ms vs 36 ms). (5c-d) In JDK 21's preview API (JEP 453), StructuredTaskScope.ShutdownOnFailure cancels sibling subtasks on failure (siblingInterrupted=true, orphanFinished=false), whereas joinUntil() throws TimeoutException WITHOUT calling shutdown() itself (interruptedBeforeClose=false -> interruptedAfterClose=true once try-with-resources invokes close()!). Note on versions: per ngu-canh/SU-THAT-DA-KIEM.md, Structured Concurrency remains preview through JDK 27 (JEP 533; only Scoped Values became final in JDK 25 via JEP 506), AND the JDK 21 API shown here was redesigned starting in JDK 25 (JEP 505: StructuredTaskScope.open(Joiner), no public constructor, no ShutdownOnFailure, timeout via configuration) — do not copy this JDK 21 snippet verbatim onto JDK 25+. C is the tempting distractor: engineers often assume joinUntil() immediately cancels subtasks on timeout and confuse Scoped Values (final in JDK 25) with Structured Concurrency (still preview in JDK 25-27) (lesson 10.2, lab 10.4).|||A đúng (chạy thật: chay/jvc-10-5-quiz/05-vt-bulkhead.txt & 05b-structured-preview.txt, JDK 21.0.9). (5a) Gom virtual thread vào newFixedThreadPool(2, virtualFactory) tuy có giới hạn 2 việc chạy song song nhưng là phản mẫu bị JEP 444 cảnh báo: nó giấu hàng đợi LinkedBlockingQueue không giới hạn thay vì từ chối nhanh, tái dùng ThreadLocal giữa các tác vụ khác nhau (distinctThreadIds=2), và đặt giới hạn ở số luồng thay vì ở tài nguyên hạ nguồn. Hãy tạo mới mỗi tác vụ một luồng (Executors.newVirtualThreadPerTaskExecutor(), ngu-canh/jdk-src/Executors.java:268-271) và chặn hạ nguồn bằng vách ngăn Semaphore có tryAcquire(timeout) + release() trong finally (distinctThreadIds=6, peak=2, rejected=4, permitsAfter=2). (5b) Virtual thread chỉ ghép nhiều tác vụ chờ I/O lên các carrier — KHÔNG thêm lõi CPU vật lý, nên SHA-256 thuần CPU chạy ngang ngửa platform pool cỡ số lõi (minh hoạ máy soạn sau warm-up: 33 ms vs 36 ms). (5c-d) Trên API preview của JDK 21 (JEP 453), StructuredTaskScope.ShutdownOnFailure ngắt ngay nhánh anh em khi có lỗi (siblingInterrupted=true, orphanFinished=false), còn joinUntil() ném TimeoutException nhưng KHÔNG tự gọi shutdown() (interruptedBeforeClose=false -> interruptedAfterClose=true chỉ sau khi try-with-resources gọi close()!). Lưu ý phiên bản: theo ngu-canh/SU-THAT-DA-KIEM.md, Structured Concurrency vẫn là preview tới JDK 27 (JEP 533; chỉ Scoped Values chính thức ở JDK 25 qua JEP 506), NHƯNG API JDK 21 trong demo đã đổi hình từ JDK 25 (JEP 505: StructuredTaskScope.open(Joiner), hết constructor công khai, không còn ShutdownOnFailure, timeout thành cấu hình) — không dùng nguyên mã này trên JDK 25+. C là phương án nhiễu hấp dẫn nhất: nhiều người tưởng joinUntil() tự ngắt nhánh con ngay khi timeout và nhầm Scoped Values (chính thức ở JDK 25) với Structured Concurrency (vẫn preview ở JDK 25-27) (bài 10.2, lab 10.4)."
          },
          {
            "question": "In Cau06TestXanhGiaVaStressGate & Cau06bJitHoisting on JDK 21: (6a) a worker thread throws AssertionError and the test thread only calls child.join(); (6b) 6 threads behind a 3-latch start gate (ready/start/done) race to claim 3 quota slots on PlainQuota, VolatileQuota (volatile int rem, check-then-act) and CasQuota (AtomicInteger CAS); (6c) a worker spins 'while (!stopped) spin++;' on a non-volatile static boolean under -Xint vs default JIT. What happens?|||Trong Cau06TestXanhGiaVaStressGate & Cau06bJitHoisting trên JDK 21: (6a) một luồng con ném AssertionError còn luồng test chính chỉ gọi child.join(); (6b) 6 luồng sau cổng xuất phát 3 chốt (ready/start/done) đua lấy 3 suất hạn mức trên PlainQuota, VolatileQuota (volatile int rem, kiểm-rồi-làm) và CasQuota (AtomicInteger CAS); (6c) một worker quay 'while (!stopped) spin++;' trên biến static boolean không volatile khi chạy với -Xint so với JIT mặc định. Chuyện gì xảy ra?",
            "options": [
              "child.join() rethrows the child's AssertionError automatically so JUnit fails; adding volatile in VolatileQuota fixes the check-then-act race (0 violations); and under default JIT the worker exits as fast as -Xint because static fields are always flushed to main memory|||child.join() tự ném lại AssertionError của luồng con nên JUnit báo đỏ; thêm volatile trong VolatileQuota sửa sạch lỗi kiểm-rồi-làm (0 vi phạm); và dưới JIT mặc định worker thoát nhanh như -Xint vì trường static luôn đẩy ra RAM chính",
              "child.join() silently swallows the child's AssertionError (false green test unless captured via AtomicReference<Throwable> or Future.get()); adding volatile fixes VolatileQuota to 0 violations; and default JIT hoists the non-volatile flag out of the loop so the worker hangs (unlike -Xint)|||child.join() âm thầm nuốt AssertionError của luồng con (test xanh giả trừ khi gom qua AtomicReference<Throwable> hoặc Future.get()); thêm volatile sửa sạch VolatileQuota về 0 vi phạm; và JIT mặc định nâng cờ không volatile ra khỏi vòng lặp khiến worker treo cứng (khác với -Xint)",
              "child.join() does NOT propagate the child's AssertionError (false green unless captured via AtomicReference<Throwable>/Future.get()); BOTH PlainQuota AND VolatileQuota violate the cap (volatile gives visibility, NOT atomicity for check-then-act!) while CasQuota has 0 violations; and default JIT can hoist the non-volatile flag out of the hot loop causing a hang (workerExited=false) whereas -Xint exits immediately|||child.join() KHÔNG truyền ngược AssertionError của luồng con (test xanh giả trừ khi gom qua AtomicReference<Throwable>/Future.get()); CẢ PlainQuota LẪN VolatileQuota đều vi phạm trần (volatile chỉ cho tính nhìn thấy, KHÔNG cho tính nguyên tử của kiểm-rồi-làm!) còn CasQuota 0 vi phạm; và JIT mặc định có thể nâng cờ không volatile ra khỏi vòng lặp nóng gây treo (workerExited=false) trong khi -Xint thoát ngay",
              "child.join() does NOT propagate AssertionError; PlainQuota and VolatileQuota both violate the cap while CasQuota has 0 violations; and -Xint hangs forever while default JIT fixes the missing volatile automatically via escape analysis|||child.join() KHÔNG truyền ngược AssertionError; cả PlainQuota lẫn VolatileQuota đều vi phạm trần còn CasQuota 0 vi phạm; và -Xint treo vĩnh viễn trong khi JIT mặc định tự sửa lỗi thiếu volatile nhờ escape analysis"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real runs: chay/jvc-10-5-quiz/06-test-xanh-gia-va-stress-gate.txt & 06b-jit-hoisting.txt, JDK 21.0.9). (6a) Thread.join() only waits for termination and NEVER rethrows uncaught errors from the child thread (mainSawViaJoin=false — a classic false-green JUnit trap!). You must capture errors in an AtomicReference<Throwable> (or submit to an ExecutorService and call Future.get()). (6b) A 3-latch CountDownLatch start gate (ready/start/done — ngu-canh/jdk-src/CountDownLatch.java:160-186) aligns all 6 threads to collide on the same nanosecond window: BOTH PlainQuota (133/150 violations, maxGranted=6/3) AND VolatileQuota (122/150 violations, maxGranted=6/3) fail because volatile guarantees visibility/ordering, NOT atomicity for the compound check-then-act 'if (rem > 0) rem--'! Only CasQuota's AtomicInteger CAS loop achieves 0/150 violations. (6c) Under -Xint (interpreter only), the worker re-reads static stopped from memory and exits immediately (workerExited=true, 0 ms); under default HotSpot JIT, the JLS/JMM permits (and C2 OSR commonly performs) hoisting the non-volatile read out of the hot loop (turning it into while (true)) — this run observed workerExited=false (waitMs=354 ms until watchdog exit), though no rule guarantees hoisting will occur on every run or JVM. B is the tempting distractor: engineers correctly remember the swallowed-AssertionError and JIT hoisting traps, yet still fall for the myth that making a counter volatile makes 'if (rem > 0) rem--' thread-safe (lesson 10.3, lab 10.4).|||C đúng (chạy thật: chay/jvc-10-5-quiz/06-test-xanh-gia-va-stress-gate.txt & 06b-jit-hoisting.txt, JDK 21.0.9). (6a) Thread.join() chỉ đợi luồng con kết thúc và KHÔNG BAO GIỜ ném lại ngoại lệ của luồng con (mainSawViaJoin=false — bẫy test JUnit xanh giả kinh điển!). Phải gom lỗi bằng AtomicReference<Throwable> (hoặc dùng ExecutorService + Future.get()). (6b) Cổng xuất phát 3 chốt CountDownLatch (ready/start/done — ngu-canh/jdk-src/CountDownLatch.java:160-186) gom cả 6 luồng tông vào đúng cùng cửa sổ nano giây: CẢ PlainQuota (133/150 vi phạm, maxGranted=6/3) LẪN VolatileQuota (122/150 vi phạm, maxGranted=6/3) đều vỡ vì volatile chỉ đảm bảo tính nhìn thấy/thứ tự, KHÔNG đảm bảo tính nguyên tử cho thao tác kép 'if (rem > 0) rem--'! Chỉ vòng lặp CAS của CasQuota đạt 0/150 vi phạm. (6c) Khi chạy -Xint (chỉ thông dịch), worker đọc lại biến static stopped và thoát ngay (workerExited=true, 0 ms); dưới JIT mặc định, JLS/JMM cho phép (và C2 OSR thường) nâng phép đọc biến không volatile ra ngoài vòng lặp nóng (thành while (true)) — lần chạy này thấy workerExited=false (waitMs=354 ms tới hẹn giờ thoát), nhưng không có quy luật nào buộc hiện tượng phải xảy ra trên mọi lần chạy hay mọi JVM. B là phương án nhiễu hấp dẫn nhất: nhiều người nhớ đúng bẫy nuốt AssertionError và JIT hoisting nhưng vẫn mắc bẫy nghĩ thêm volatile là đủ cho 'if (rem > 0) rem--' (bài 10.3, lab 10.4)."
          },
          {
            "question": "In Cau07FalseSharingContended on JDK 21: (7a) two threads write 30M times to adjacent volatile long a, b vs @jdk.internal.vm.annotation.Contended a, b, run FIRST with default JVM flags and SECOND with -XX:-RestrictContended; (7b) 8 threads increment AtomicLong vs LongAdder; (7c) you also want to prove whether a non-volatile Store Buffering litmus test can observe (0, 0) under the JMM. What holds?|||Trong Cau07FalseSharingContended trên JDK 21: (7a) hai luồng ghi 30 triệu lần vào hai biến volatile long a, b liền kề so với có @jdk.internal.vm.annotation.Contended a, b, chạy LẦN 1 với cờ JVM mặc định và LẦN 2 thêm -XX:-RestrictContended; (7b) 8 luồng cộng AtomicLong so với LongAdder; (7c) bạn còn muốn chứng minh xem bài thử Store Buffering không volatile có thể ra kết quả (0, 0) theo JMM không. Điều nào đúng?",
            "options": [
              "@Contended works automatically on application classes with default JDK 21 flags (padding 128 bytes); LongAdder is faster than AtomicLong because it skips memory barriers entirely; and JUnit + CountDownLatch is sufficient to verify JMM Store Buffering (0, 0) deterministically|||@Contended tự động có hiệu lực trên lớp ứng dụng với cờ mặc định JDK 21 (đệm 128 byte); LongAdder nhanh hơn AtomicLong vì bỏ hoàn toàn rào chắn bộ nhớ; và JUnit + CountDownLatch đủ để kiểm chứng tất định Store Buffering (0, 0) của JMM",
              "By default HotSpot sets RestrictContended=true (ContendedPaddingWidth=128), so @Contended on application classes is SILENTLY IGNORED until you pass -XX:-RestrictContended (dropping contendedMs sharply); LongAdder works out of the box because Striped64.Cell lives inside trusted java.base and spreads contention across padded cells; and OpenJDK jcstress is the dedicated tool for verifying JMM litmus tests like Store Buffering (0, 0)|||Mặc định HotSpot đặt RestrictContended=true (ContendedPaddingWidth=128), nên @Contended trên lớp ứng dụng bị ÂM THẦM BỎ QUA tới khi bạn bật -XX:-RestrictContended (làm contendedMs giảm mạnh); LongAdder chạy tốt ngay từ đầu vì Striped64.Cell nằm trong java.base được tin cậy và phân tán tranh chấp sang các ô đã đệm; và OpenJDK jcstress là công cụ chuyên dụng để kiểm thử JMM như Store Buffering (0, 0)",
              "HotSpot sets RestrictContended=true so @Contended throws SecurityException on application classes unless -XX:-RestrictContended is passed; LongAdder also requires -XX:-RestrictContended to pad Striped64.Cell; and JMH is the dedicated tool for verifying JMM Store Buffering (0, 0)|||HotSpot đặt RestrictContended=true nên @Contended ném SecurityException trên lớp ứng dụng nếu thiếu -XX:-RestrictContended; LongAdder cũng cần -XX:-RestrictContended mới đệm được Striped64.Cell; và JMH là công cụ chuyên dụng để kiểm thử Store Buffering (0, 0) của JMM",
              "False sharing only affects non-volatile fields (volatile fields are placed on separate cache lines automatically by HotSpot); LongAdder is slower than AtomicLong under 8-thread contention because sum() locks all cells on every increment(); and jcstress is a load generator like k6|||False sharing chỉ ảnh hưởng trường không volatile (trường volatile tự được HotSpot đặt lên dòng cache riêng); LongAdder chậm hơn AtomicLong dưới tranh chấp 8 luồng vì sum() khoá mọi ô ở mỗi lần increment(); và jcstress là công cụ tạo tải giống k6"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real runs: chay/jvc-10-5-quiz/07a-contended-flags.txt, 07b-default-restricted.txt & 07c-unrestricted-contended.txt, JDK 21.0.9). (7a) -XX:+PrintFlagsFinal confirms ContendedPaddingWidth=128, EnableContended=true, RestrictContended=true. Because application code is loaded by the application class loader (not trusted boot/platform JDK classes), HotSpot SILENTLY IGNORES @Contended without throwing (author illustrative run: packedMs=36 ms vs contendedMs=39 ms — identical within noise!). Adding -XX:-RestrictContended activates the 128-byte padding and eliminates cache-line ping-pong (packedMs=41 ms vs contendedMs=12 ms). (7b) LongAdder needs NO special JVM flags because Striped64.Cell (ngu-canh/jdk-src/Striped64.java:124) lives inside trusted java.base: under 8-thread write contention, LongAdder spreads writes across padded cells instead of hammering one cache line with CAS retries (author illustrative run: AtomicLong 210-216 ms vs LongAdder 43-44 ms). (7c) Ordinary stress loops rarely trigger CPU store-buffer reordering reliably; OpenJDK jcstress runs litmus tests across multiple JVM flags (interpreter, C1, C2) and CPU scheduling tricks to classify outcomes like (0, 0) as ACCEPTABLE_INTERESTING under the JMM. C is the tempting distractor: developers remember RestrictContended=true but think it throws an error and think LongAdder also needs -XX:-RestrictContended (lesson 10.3, lab 10.4).|||B đúng (chạy thật: chay/jvc-10-5-quiz/07a-contended-flags.txt, 07b-default-restricted.txt & 07c-unrestricted-contended.txt, JDK 21.0.9). (7a) -XX:+PrintFlagsFinal xác nhận ContendedPaddingWidth=128, EnableContended=true, RestrictContended=true. Vì mã ứng dụng do application class loader nạp (không thuộc lớp tin cậy của JDK), HotSpot ÂM THẦM BỎ QUA @Contended mà không hề ném lỗi (minh hoạ máy soạn: packedMs=36 ms vs contendedMs=39 ms — tương đương trong nhiễu!). Khi thêm -XX:-RestrictContended, lớp đệm 128 byte mới bật lên và cắt đứt ping-pong dòng cache (packedMs=41 ms vs contendedMs=12 ms). (7b) LongAdder KHÔNG cần cờ JVM nào vì Striped64.Cell (ngu-canh/jdk-src/Striped64.java:124) nằm trong java.base được tin cậy: dưới tranh chấp ghi 8 luồng, LongAdder phân tán ghi ra nhiều ô đã đệm thay vì đấm chung một dòng cache bằng CAS (minh hoạ máy soạn: AtomicLong 210-216 ms vs LongAdder 43-44 ms). (7c) Vòng stress thường khó tái hiện ổn định đảo thứ tự store buffer của CPU; OpenJDK jcstress chạy bài thử litmus qua nhiều cấu hình cờ JVM (thông dịch, C1, C2) để kiểm chứng kết quả như (0, 0) là ACCEPTABLE_INTERESTING theo JMM. C là phương án nhiễu hấp dẫn nhất: nhiều người nhớ RestrictContended=true nhưng tưởng JVM sẽ ném lỗi và tưởng LongAdder cũng cần -XX:-RestrictContended (bài 10.3, lab 10.4)."
          },
          {
            "question": "In a PR code review for CTCache Milestone 10 (verified in Cau08ReviewCtCacheMoc10 on JDK 21), a teammate writes: 'if (cache.size() < 10) cache.putIfAbsent(k, v);' on a ConcurrentHashMap, wraps a blocking DB fallback inside synchronized on a JDK 21 virtual thread, and counts hot cache hits with a single AtomicLong. Which review diagnosis and fix bundle is completely right?|||Trong buổi review PR cho CTCache Mốc 10 (kiểm chứng ở Cau08ReviewCtCacheMoc10 trên JDK 21), đồng đội viết: 'if (cache.size() < 10) cache.putIfAbsent(k, v);' trên ConcurrentHashMap, bọc lời gọi DB bị chặn trong synchronized trên virtual thread JDK 21, và đếm cache hit nóng bằng một AtomicLong duy nhất. Gói chẩn đoán và cách sửa nào hoàn toàn đúng?",
            "options": [
              "Because ConcurrentHashMap is thread-safe, checking size() < 10 before putIfAbsent() can never exceed 10 entries; only the synchronized DB call needs to change to ReentrantLock and AtomicLong to LongAdder|||Vì ConcurrentHashMap đã an toàn đa luồng, kiểm size() < 10 trước putIfAbsent() không bao giờ vượt quá 10 mục; chỉ cần đổi khối DB synchronized sang ReentrantLock và đổi AtomicLong sang LongAdder",
              "Checking size() < 10 before putIfAbsent() can exceed 10 entries — fix it by replacing ConcurrentHashMap with Collections.synchronizedMap(new HashMap<>()); keep synchronized around the blocking DB call because each request has its own virtual thread; and replace AtomicLong with a plain volatile long++|||Kiểm size() < 10 trước putIfAbsent() có thể vượt 10 mục — sửa bằng cách thay ConcurrentHashMap bằng Collections.synchronizedMap(new HashMap<>()); giữ nguyên synchronized quanh lệnh DB vì mỗi request có virtual thread riêng; và thay AtomicLong bằng volatile long++",
              "Checking size() < 10 before putIfAbsent() can exceed 10 entries — fix it by switching to putIfAbsent() inside a synchronized(cache) block around the blocking DB call, and pool virtual threads with newFixedThreadPool(3, virtualFactory) to enforce the DB bulkhead|||Kiểm size() < 10 trước putIfAbsent() có thể vượt 10 mục — sửa bằng cách bọc cả putIfAbsent() và lệnh DB vào synchronized(cache), và gom virtual thread bằng newFixedThreadPool(3, virtualFactory) để tạo vách ngăn DB",
              "Checking size() < 10 then calling putIfAbsent() is a non-atomic compound action (and CHM.size() is weakly consistent) so concurrent inserts break the cap (92/100 rounds, maxSize=17/10 in our run) — enforce capacity atomically (e.g., AtomicInteger CAS reservation with rollback on duplicate/eviction, or a bounded cache like Caffeine); move blocking DB calls out of synchronized (use ReentrantLock + Semaphore bulkhead with release in finally, avoiding pinning on JDK 21); order multi-shard locks (+ TIE_LOCK); and count hot hits with LongAdder|||Kiểm size() < 10 rồi gọi putIfAbsent() là thao tác kép không nguyên tử (và CHM.size() chỉ nhất quán yếu) nên ghi đồng thời vượt trần (đo thật 92/100 vòng, maxSize=17/10) — phải giữ chỗ/chặn trần nguyên tử (vd CAS AtomicInteger có hoàn chỗ khi trùng/xoá, hoặc dùng cache có trần như Caffeine); đưa lời gọi DB ra khỏi synchronized (dùng ReentrantLock + vách ngăn Semaphore trả suất trong finally, tránh ghim trên JDK 21); khoá nhiều shard theo thứ tự (+ TIE_LOCK); và đếm hit nóng bằng LongAdder"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-10-5-quiz/08-review-ctcache-moc10.txt, JDK 21.0.9). Putting together all four pillars of Chapter 10 in CTCache Milestone 10: (1) A thread-safe collection does NOT make a compound check-then-act atomic — 'if (map.size() < 10) map.putIfAbsent(k, v)' breaks the cap in 92/100 rounds (maxSize=17/10) because multiple threads pass size() < 10 simultaneously and ConcurrentHashMap.size() is weakly consistent. Atomic CAS reservation (with rollback when putIfAbsent finds an existing key — and matching decrements on delete/eviction in a full cache, or using a lock/Caffeine) keeps violations=0/100 and maxSize=10/10. (2) Wrapping blocking DB calls inside synchronized pins JDK 21 virtual-thread carriers (0 JFR pinning events once moved to ReentrantLock / outside locks) and downstream DB concurrency must be bounded with a Semaphore bulkhead (tryAcquire + release in finally, never pooled virtual threads). (3) Multi-shard swaps must follow a global lock order + TIE_LOCK (totalItems=20000, deadlock=null). (4) Hot hit counters belong in LongAdder (Striped64 padded cells) rather than a contended AtomicLong. A is the tempting distractor: even experienced Java devs forget that two individually thread-safe ConcurrentHashMap calls (size() + putIfAbsent()) form a broken race when combined (lessons 10.1-10.3, lab 10.4).|||D đúng (chạy thật: chay/jvc-10-5-quiz/08-review-ctcache-moc10.txt, JDK 21.0.9). Kết nối trọn 4 trụ cột Chương 10 trong CTCache Mốc 10: (1) Collection an toàn đa luồng KHÔNG tự làm thao tác kép thành nguyên tử — 'if (map.size() < 10) map.putIfAbsent(k, v)' vỡ trần ở 92/100 vòng (maxSize=17/10) vì nhiều luồng cùng lọt qua size() < 10 và ConcurrentHashMap.size() chỉ nhất quán yếu. Giữ chỗ nguyên tử bằng CAS AtomicInteger (có hoàn chỗ nếu putIfAbsent thấy khoá đã tồn tại — và trừ tương ứng khi DEL/TTL trong cache đầy đủ, hoặc dùng khoá/Caffeine) giữ vi phạm 0/100 và maxSize=10/10. (2) Bọc lời gọi DB bị chặn trong synchronized sẽ ghim carrier virtual thread trên JDK 21 (chuyển sang ReentrantLock/ngoài khoá cho 0 sự kiện JFR pinning) và phải chặn tải DB bằng vách ngăn Semaphore (tryAcquire + release trong finally, không gom VT vào pool). (3) Hoán đổi nhiều shard phải theo thứ tự khoá toàn cục + TIE_LOCK (totalItems=20000, deadlock=null). (4) Bộ đếm hit nóng dùng LongAdder (ô đệm Striped64) thay vì AtomicLong tranh chấp cao. A là phương án nhiễu hấp dẫn nhất: ngay cả lập trình viên có kinh nghiệm vẫn hay quên rằng hai lệnh an toàn riêng lẻ trên ConcurrentHashMap (size() + putIfAbsent()) khi ghép lại vẫn tạo race (bài 10.1-10.3, lab 10.4)."
          }
        ]
      },
    },
  ],
};
