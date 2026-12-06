/**
 * java-core-chuyen-sau — Chapter 14 — Capstone project: CTCache / Chương 14 — Dự án cuối khoá: CTCache
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T23:21. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 14 — Capstone project: CTCache|||Chương 14 — Dự án cuối khoá: CTCache",
  description: "Một máy chủ cache khoá-giá trị viết bằng Java thuần, đo và chẩn đoán được.",
  lessons: [
    {
      title: "14.1 — CTCache specification: a key-value cache server in plain Java, with a rubric|||14.1 — Đặc tả CTCache: máy chủ cache khoá-giá trị bằng Java thuần, kèm rubric",
      slug: "jvc-14-1-ctcache-de-bai",
      type: "LESSON",
      isFreePreview: true,
      description: "Đề bài dự án cuối khoá: giao thức, đồng thời, TTL/LRU, lưu đĩa, số đo, chương trình chấm hộp đen, rubric 100 điểm và bốn mốc nộp.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.1 · CTCache specification</span>
<h2>A project is only “done” when someone else can check it with one command</h2>
<p class="lead">This lesson is the official brief of the capstone: the protocol, the behaviour of every command, concurrency, persistence, measurements, a 100-point rubric and the submission milestones. After it you can grade your own server with a black-box checker (it only talks over the network and never reads your code).</p>

<h3>What a specification is, and why to read it before typing code</h3>
<p>A specification describes <strong>what the system must do</strong>, clearly enough that two people can build two programs that differ inside but behave the same outside. It is like a practical exam sheet: it says what goes in and what comes out; variable names are your business. Unlike an exam sheet, this one also asks “what if the power fails” and “what if 8 clients add to one number at once”.</p>
<p>In chapters 0 to 13 you built CTCache piece by piece in the “🛠 project milestone” lessons. Chapter 14 turns the pieces into a product. This lesson says <strong>what</strong>; building it step by step is <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">lesson 14.2</a>; defending it is <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-3-ctcache-bao-ve">lesson 14.3</a>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-18-1-thiet-ke-capstone">Spring Boot 18.1 — specification and domain design</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Redis 1.3 — RESP</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4 — AOF</a>: a capstone needs a spec before code; client and server need an unambiguous protocol; an AOF (append-only file) is a journal used to rebuild data. CTCache uses neither Spring nor Redis: you write those ideas in plain Java and own every detail.</p></div>

<h3>Scope: what to build and what not to</h3>
<table><thead><tr><th>Required</th><th>Not required (do not start before the required part is complete)</th></tr></thead><tbody>
<tr><td>Single-process TCP server, JDK 21, no external libraries</td><td>Clustering, replication</td></tr>
<tr><td>UTF-8 text keys and values</td><td>Lists, sets, hashes</td></tr>
<tr><td>TTL (time to live), LRU (evict the least recently used)</td><td>Multi-key transactions, pub/sub</td></tr>
<tr><td>Persistence and recovery after restart</td><td>Compatibility with the real Redis protocol</td></tr>
<tr><td>Listens on 127.0.0.1 only</td><td>Login, TLS</td></tr>
</tbody></table>
<p>Analogy: CTCache is a <strong>cloakroom counter</strong>. Each item has a tag (key) and a collection deadline (TTL), the shelves are limited (LRU), and the clerk keeps a ledger so that tomorrow they still know who left what (persistence).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Network layer</span><span class="lz-v">receive bytes, cut command lines, limit length, reply in order</span></div>
<div class="lz-layer"><span class="lz-k">Command layer</span><span class="lz-v">parse name and arguments, turn failures into ERR lines</span></div>
<div class="lz-layer"><span class="lz-k">Data store</span><span class="lz-v">key-value table, TTL, LRU, counters; thread safe</span></div>
<div class="lz-layer"><span class="lz-k">Disk layer</span><span class="lz-v">AOF, snapshot (a copy of the whole data set), recovery at start-up</span></div>
</div>
<p>Standard start-up (name your classes as you like, keep the meaning of the options):</p>
<pre><code class="language-bash">java -cp out ctcache.Main --port 18861 --max-entries 100 --data-dir data --fsync always --shards 1 --max-clients 100 --idle-timeout 60</code></pre>

<h3>Protocol: one command per line, one reply per line</h3>
<p>CTCache protocol v1:</p>
<ul>
<li>UTF-8 text. Each command ends with <code>&#92;n</code>; an extra <code>&#92;r</code> right before it is accepted.</li>
<li>A line is at most 4096 bytes (without <code>&#92;n</code>). Over the limit: reply <code>ERR TOO_LONG</code> and close the connection. Do not call <code>close()</code> straight away: if unread bytes remain in the receive buffer, TCP may send RST (a connection reset) and the client loses the error line itself. The safe order: send the error line, <code>shutdownOutput()</code>, read and discard what the client still sends (with a time limit, for example 1 second for this whole step, and a byte cap, for example 64 KiB), and only then <code>close()</code>.</li>
<li>Command names are case-insensitive. Keys are case-sensitive, contain no spaces, 1–200 bytes (otherwise <code>ERR SYNTAX</code>).</li>
<li>The value is <strong>the whole rest of the line</strong> after the single space that follows the key. Inner spaces are preserved.</li>
<li>A client may send several commands back to back; replies come in the order received.</li>
<li>A bad command must not crash the server or close the connection (except <code>TOO_LONG</code>).</li>
<li><strong>Maximum number of connections</strong>, set by <code>--max-clients</code> (default 100; the checker needs at least 9 at once). A connection over the limit receives <code>ERR MAX_CLIENTS</code> and is closed (in the safe order above, not inside the <code>accept</code> loop); existing connections are unaffected. How: a <code>Semaphore</code>, <code>tryAcquire()</code> after <code>accept</code>, <code>release()</code> in a <code>finally</code> when the connection ends.</li>
<li><strong>Silent clients:</strong> call <code>Socket.setSoTimeout</code> with <code>--idle-timeout</code> (seconds, default 60). When a <code>read</code> waits too long, Java throws <code>SocketTimeoutException</code>: catch it, close the connection and give the <code>Semaphore</code> permit back.</li>
<li><strong>Never write to a socket while holding a lock of the store.</strong> A slow reader fills the send buffer and the socket write blocks; if a lock is still held, every write command that needs it blocks too. Do it in two steps: inside the lock only compute the reply string; write it after leaving the lock. <code>setSoTimeout</code> applies to reads only, not to writes.</li>
</ul>
<table><thead><tr><th>Command</th><th>Reply</th><th>Rule</th></tr></thead><tbody>
<tr><td><code>PING</code></td><td><code>PONG</code></td><td>liveness check</td></tr>
<tr><td><code>SET k v</code></td><td><code>OK</code></td><td>overwrites and <strong>clears the old TTL</strong></td></tr>
<tr><td><code>GET k</code></td><td><code>VALUE v</code> or <code>NIL</code></td><td>counts as a use for LRU</td></tr>
<tr><td><code>DEL k</code></td><td><code>INT 1</code> / <code>INT 0</code></td><td>an expired key counts as absent</td></tr>
<tr><td><code>EXPIRE k seconds</code></td><td><code>INT 1</code> / <code>INT 0</code></td><td>seconds ≤ 0 deletes the key; seconds that are not an integer or overflow the deadline: error, key unchanged</td></tr>
<tr><td><code>TTL k</code></td><td><code>INT n</code></td><td>seconds left, rounded up; <code>-1</code> no expiry; <code>-2</code> no key</td></tr>
<tr><td><code>INCR k</code>, <code>INCRBY k n</code></td><td><code>INT new</code></td><td>a missing key starts at 0; <strong>TTL is kept</strong></td></tr>
<tr><td><code>SIZE</code></td><td><code>INT n</code></td><td>number of entries held</td></tr>
<tr><td><code>STATS</code></td><td><code>STATS keys=… hits=… misses=… evictions=… expired=…</code></td><td>one line, extra fields allowed</td></tr>
<tr><td><code>SAVE</code></td><td><code>OK</code></td><td>writes a snapshot; OK only after it is safe on disk</td></tr>
</tbody></table>
<p>Error codes: <code>ERR SYNTAX</code> (missing or extra argument), <code>ERR NOT_INTEGER</code>, <code>ERR OVERFLOW</code>, <code>ERR UNKNOWN_COMMAND</code>, <code>ERR TOO_LONG</code>, <code>ERR MAX_CLIENTS</code>. An explanation may follow the code. The <code>-1</code>/<code>-2</code> convention and “SET clears TTL, INCR keeps it” follow what Redis does, so you do not learn two rule books.</p>
<p>Two points about numbers that are easy to miss:</p>
<ul>
<li>A numeric argument that is not a <code>long</code> integer (<code>EXPIRE k abc</code>, <code>INCRBY k abc</code>) gets <code>ERR NOT_INTEGER</code>, and the key does not change.</li>
<li>A huge number of seconds makes <code>System.currentTimeMillis() + s * 1000</code> overflow <code>long</code> into a negative number, and the key counts as already expired. Compute with <code>Math.multiplyExact</code> and <code>Math.addExact</code>; on overflow reply <code>ERR OVERFLOW</code> and keep the key and its old deadline.</li>
</ul>
<p>In milestone 5 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">the chapter 5 lab</a>) <code>GET</code> returned the bare value, and <code>(nil)</code> for a missing key. The final version <strong>changes</strong> the replies. The next experiment shows why.</p>

<h3>Step-by-step run 1: three bugs that live in the command parser</h3>
<p>Type <code>01-giao-thuc.java</code> and run it:</p>
<pre><code class="language-java">import java.util.*;

class ProtocolTraps {
    // Milestone 5: reply is the raw value, "(nil)" when the key is missing
    static String rawReply(Map&lt;String, String&gt; m, String k) {
        String v = m.get(k);
        return v == null ? "(nil)" : v;
    }
    // CTCache spec: the first word says what kind of reply it is
    static String typedReply(Map&lt;String, String&gt; m, String k) {
        String v = m.get(k);
        return v == null ? "NIL" : "VALUE " + v;
    }
    public static void main(String[] args) {
        Map&lt;String, String&gt; m = new HashMap&lt;&gt;();
        m.put("note", "(nil)");              // a user really stored this text
        System.out.println("raw   GET note    -&gt; " + rawReply(m, "note"));
        System.out.println("raw   GET missing -&gt; " + rawReply(m, "missing"));
        System.out.println("typed GET note    -&gt; " + typedReply(m, "note"));
        System.out.println("typed GET missing -&gt; " + typedReply(m, "missing"));

        Locale.setDefault(Locale.forLanguageTag("tr-TR"));   // a server set to Turkish
        String cmd = "incr";
        System.out.println("toUpperCase()           = " + cmd.toUpperCase()
                + "  equals INCR? " + cmd.toUpperCase().equals("INCR"));
        System.out.println("toUpperCase(Locale.ROOT) = " + cmd.toUpperCase(Locale.ROOT)
                + "  equals INCR? " + cmd.toUpperCase(Locale.ROOT).equals("INCR"));

        String line = "SET greet xin   chao ";
        System.out.println("split(&#92;"&#92;&#92;&#92;&#92;s+&#92;") -&gt; [" + String.join(" ", Arrays.stream(line.split("&#92;&#92;s+")).skip(2).toList()) + "]");
        System.out.println("split(&#92;" &#92;", 3) -&gt; [" + line.split(" ", 3)[2] + "]");
    }
}</code></pre>
<pre><code class="language-bash">java 01-giao-thuc.java</code></pre>
<div class="out">raw   GET note    -&gt; (nil)
raw   GET missing -&gt; (nil)
typed GET note    -&gt; VALUE (nil)
typed GET missing -&gt; NIL
toUpperCase()           = İNCR  equals INCR? false
toUpperCase(Locale.ROOT) = INCR  equals INCR? true
split("&#92;&#92;s+") -&gt; [xin chao]
split(" ", 3) -&gt; [xin   chao ]</div>
<p>Read the output in three groups:</p>
<ul>
<li><strong>A signal mixed into data.</strong> If a user stores exactly <code>(nil)</code>, the raw reply cannot be told apart from “no such key”. A <code>VALUE</code>/<code>NIL</code> tag fixes it. Everyday version: the “none” box on a form must differ from a person whose name is “None”.</li>
<li><strong>Locale (regional language settings).</strong> In Turkish, upper-case <code>i</code> is <code>İ</code> (dotted), so <code>"incr".toUpperCase()</code> no longer equals <code>"INCR"</code>. Always use <code>toUpperCase(Locale.ROOT)</code> for command names.</li>
<li><strong>Splitting.</strong> <code>split("&#92;&#92;s+")</code> loses the spaces inside a value. <code>split(" ", 3)</code> cuts only twice and keeps the tail intact.</li>
</ul>
<p>TCP splitting or gluing commands was handled in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a> and milestone 5. The checker below cuts a command right <em>inside</em> a Vietnamese character to test it again.</p>

<h3>Concurrency: promises that must hold with many clients</h3>
<p>The main requirement: <strong>each single-key command takes effect as a whole, as if at one instant</strong> (linearizability). Once a client has received <code>OK</code>, every later command, on any connection, must see the result. And 8 clients doing 500 <code>INCR</code> each must end at exactly 4000.</p>
<p>The trap is believing that “I use <code>ConcurrentHashMap</code>, so I am safe”. Run 2:</p>
<pre><code class="language-java">import java.util.concurrent.*;

class IncrRace {
    static final int THREADS = 8, TIMES = 10_000;

    static long run(Runnable incr, ConcurrentHashMap&lt;String, String&gt; m) throws Exception {
        m.put("hits", "0");
        try (var pool = Executors.newFixedThreadPool(THREADS)) {
            for (int t = 0; t &lt; THREADS; t++)
                pool.execute(() -&gt; { for (int i = 0; i &lt; TIMES; i++) incr.run(); });
        }                                            // close() waits for all tasks
        return Long.parseLong(m.get("hits"));
    }
    public static void main(String[] args) throws Exception {
        var m = new ConcurrentHashMap&lt;String, String&gt;();
        Runnable getThenPut = () -&gt; m.put("hits", String.valueOf(Long.parseLong(m.get("hits")) + 1));
        Runnable atomic = () -&gt; m.compute("hits", (k, v) -&gt; String.valueOf(Long.parseLong(v) + 1));
        System.out.println("expected = " + THREADS * TIMES);
        for (int r = 1; r &lt;= 3; r++)
            System.out.println("run " + r + ": get-then-put = " + run(getThenPut, m)
                    + ", compute = " + run(atomic, m));
    }
}</code></pre>
<pre><code class="language-bash">java 02-incr.java</code></pre>
<div class="out">expected = 80000
run 1: get-then-put = 16968, compute = 80000
run 2: get-then-put = 11528, compute = 80000
run 3: get-then-put = 13149, compute = 80000</div>
<p>This is one run on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — your <code>get-then-put</code> numbers will differ. Each <code>get</code> and <code>put</code> is safe, but another thread slips in between them. It is two people reading a balance off a board, each adding, each overwriting. <code>compute</code> makes read-add-write one step (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">lesson 3.4</a>).</p>
<p>Compared with Node.js: one Node process runs your JavaScript on one main thread, so a read-add-write with <em>no <code>await</code> in between</em> cannot be interleaved with another request. In Java threads truly run in parallel; you choose the protection yourself: <code>compute</code>, a lock, or a single thread that owns the data.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — memory in the right order, journal in the wrong order.</strong> Thread A stores <code>x=1</code>, then thread B stores <code>x=2</code>. If appending to the AOF happens <em>outside</em> the protected region, B can log before A. While running, <code>GET x</code> returns 2; after a restart it returns 1. No single-threaded test catches this. Avoid it: update memory and enqueue the disk record <strong>inside the same critical section for that key</strong> (or let a single writer thread do both).</p></div>

<h3>TTL and LRU: expiring and running out of room are different things</h3>
<ul>
<li><strong>Lazy expiry</strong>: when a command touches a key past its deadline, treat it as absent.</li>
<li><strong>Active sweeping</strong>: an expired key that nobody reads must still disappear; the brief requires <code>SIZE</code> to reflect it about 1 second after the deadline. The checker waits more generously. You practised scheduling in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-6-lab">milestone 9</a>.</li>
<li><strong>Clocks:</strong> while running, count deadlines with <code>System.nanoTime()</code> (a clock only for measuring intervals, unaffected by wall-clock changes). That number means nothing in another process, so on disk store an <strong>absolute time</strong> (<code>System.currentTimeMillis()</code> + time left).</li>
<li><strong>LRU:</strong> <code>--max-entries</code> is the maximum entry count. Adding a new key when full evicts the least recently used one. <code>SIZE</code> never exceeds the limit.</li>
</ul>
<p>An often missed consequence: with LRU, <code>GET</code> is a <strong>write</strong>. In JDK 21, <code>LinkedHashMap.get</code> (file <code>LinkedHashMap.java</code>) does this:</p>
<pre><code class="language-java">public V get(Object key) {
    Node&lt;K,V&gt; e;
    if ((e = getNode(key)) == null)
        return null;
    if (accessOrder)
        afterNodeAccess(e);
    return e.value;
}</code></pre>
<p>And <code>afterNodeAccess</code> relinks the doubly linked list to move the node to the tail, then <code>++modCount</code>. See it:</p>
<pre><code class="language-java">import java.util.*;

class GetIsAWrite {
    public static void main(String[] args) {
        var lru = new LinkedHashMap&lt;String, String&gt;(16, 0.75f, true);  // true = access order
        lru.put("a", "1"); lru.put("b", "2"); lru.put("c", "3");
        System.out.println("before get: " + lru.keySet());
        lru.get("a");
        System.out.println("after get : " + lru.keySet());
        try {
            for (String k : lru.keySet()) lru.get("b");   // only reading, one thread
        } catch (ConcurrentModificationException e) {
            System.out.println("get during iteration -&gt; " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">before get: [a, b, c]
after get : [b, c, a]
get during iteration -&gt; ConcurrentModificationException</div>
<p>One thread, only reading, and still <code>ConcurrentModificationException</code>. So do not run <code>GET</code> under the read lock of a <code>ReentrantReadWriteLock</code> if it changes LRU order: several read-lock holders would modify the list together.</p>
<p>For speed many people split the store into shards, one LRU each, as in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-6-lab">milestone 8</a>. LRU then becomes only <strong>approximate</strong>:</p>
<pre><code class="language-java">import java.util.*;

class ShardedLru {
    static LinkedHashMap&lt;Integer, String&gt; lru(int cap) {
        return new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry&lt;Integer, String&gt; e) { return size() &gt; cap; }
        };
    }
    public static void main(String[] args) {
        var global = lru(4);
        var shards = List.of(lru(2), lru(2));        // same total capacity, split by key % 2
        for (int k : new int[] {1, 2, 4, 6}) {
            global.put(k, "v");
            shards.get(k % 2).put(k, "v");
        }
        System.out.println("global LRU : " + global.keySet());
        System.out.println("2 shards   : " + shards.get(0).keySet() + " + " + shards.get(1).keySet());
    }
}</code></pre>
<div class="out">global LRU : [1, 2, 4, 6]
2 shards   : [4, 6] + [1]</div>
<p>With the same total capacity of 4, the sharded version evicted key 2 while the other shard still had room. Approximate LRU is allowed on two conditions: the README says so, and a <code>--shards 1</code> option gives exact LRU for checking.</p>

<h3>Persistence: what did OK promise</h3>
<p>The AOF records each change; a snapshot copies the whole store so the AOF does not grow forever. Atomic snapshot writing (temp file, force, rename) and sequence numbers against double replay were done in milestone 5. This brief adds three requirements.</p>
<p><strong>1. Selectable durability</strong> with <code>--fsync</code>. <code>FileChannel.force</code> asks the operating system to push data to the storage device.</p>
<table><thead><tr><th>Mode</th><th>When forced</th><th>Process killed with -9</th><th>Power cut</th></tr></thead><tbody>
<tr><td><code>always</code></td><td>before replying OK</td><td>acknowledged commands remain</td><td>acknowledged commands remain (if the device keeps its promise)</td></tr>
<tr><td><code>everysec</code></td><td>once a second</td><td>remain, if <code>write</code> reached the OS before OK</td><td>about the last second may be lost</td></tr>
<tr><td><code>no</code></td><td>left to the OS</td><td>remain, on the same condition</td><td>more may be lost, no promise</td></tr>
</tbody></table>
<p>Note: data still sitting in a Java buffer (say an unflushed <code>BufferedWriter</code>) is lost by <code>kill -9</code>. See also <a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">how Redis weighs durability</a>.</p>
<p><strong>2. Log the result, not the intention. 3. Survive a torn tail.</strong> Run 3:</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

class AofReplay {
    public static void main(String[] args) throws Exception {
        long written = 1_000_000;          // clock (ms) when the client sent EXPIRE otp 60
        long restart = written + 45_000;   // server restarts 45 s later

        long relative = restart + 60_000;  // log said "EXPIRE otp 60": replay counts again
        long absolute = written + 60_000;  // log said "expire at 1060000"
        System.out.println("relative log: seconds left after restart = " + (relative - restart) / 1000);
        System.out.println("absolute log: seconds left after restart = " + (absolute - restart) / 1000);

        // power cut in the middle of the last record: the real value was 250000
        Path aof = Files.createTempFile("ct", ".aof");
        Files.writeString(aof, "1 PUT price 0 100000&#92;n2 PUT price 0 25");
        System.out.println("readAllLines: " + Files.readAllLines(aof));

        String all = Files.readString(aof, StandardCharsets.UTF_8);
        int end = all.lastIndexOf('&#92;n') + 1;          // only complete records
        System.out.println("complete    : " + all.substring(0, end).lines().toList());
        System.out.println("dropped tail: &#92;"" + all.substring(end) + "&#92;"");
        Files.delete(aof);
    }
}</code></pre>
<div class="out">relative log: seconds left after restart = 60
absolute log: seconds left after restart = 15
readAllLines: [1 PUT price 0 100000, 2 PUT price 0 25]
complete    : [1 PUT price 0 100000]
dropped tail: "2 PUT price 0 25"</div>
<p>If the log says <code>EXPIRE otp 60</code>, every restart gives the one-time code a fresh life. Store the absolute time. As for a torn last line, <code>readAllLines</code> returns it like any other: a price of 250000 silently becomes 25. Rule: <strong>a record is valid only if it ends with <code>&#92;n</code></strong>. Cut off a torn tail and log a warning. Damage in the <em>middle</em> of the file must stop start-up with an error, never be skipped quietly.</p>
<p>Suggested format; each record carries the <strong>final state</strong>, so replaying twice equals replaying once:</p>
<pre><code class="language-text">seq PUT key expireAtMillis value      (expireAtMillis = 0: no TTL)
seq DEL key</code></pre>
<p><code>INCR</code>, <code>SET</code> and <code>EXPIRE</code> all become <code>PUT</code>; an LRU eviction logs <code>DEL</code> so the entry does not come back after a restart. LRU order does not have to survive recovery.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Receive</span><span class="lz-d">Cut one full line, check syntax.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Enter the key’s critical section</span><span class="lz-d">Change memory and enqueue the AOF record in that same order.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Wait for durability</span><span class="lz-d">With always: wait until force returns.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Reply OK</span><span class="lz-d">From here the client may rely on it.</span></div>
</div>
<p>With <code>always</code>, note that another connection can read the new value before it reaches disk. Either prevent that, or state in the README that only the receiver of <code>OK</code> is guaranteed.</p>

<h3>Stopping the server: do not put all your hope in a shutdown hook</h3>
<p>A shutdown hook is code the JVM runs when asked to stop. This program starts a child JVM and stops it two ways (save it exactly as <code>04-tat-may.java</code>, because it launches its own file again):</p>
<pre><code class="language-java">import java.io.*;
import java.nio.file.*;

class ShutdownDemo {
    public static void main(String[] args) throws Exception {
        if (args.length &gt; 0) {                       // child process: the "server"
            Path mark = Path.of(args[0]);
            Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
                try { Files.writeString(mark, "saved"); } catch (IOException e) { }
            }));
            System.out.println("ready");
            Thread.sleep(30_000);
            return;
        }
        for (boolean force : new boolean[] {false, true}) {
            Path mark = Files.createTempFile("ct", ".mark");
            String java = System.getProperty("java.home") + "/bin/java";
            Process p = new ProcessBuilder(java, "04-tat-may.java", mark.toString()).start();
            new BufferedReader(new InputStreamReader(p.getInputStream())).readLine(); // wait "ready"
            if (force) p.destroyForcibly(); else p.destroy();
            int code = p.waitFor();
            System.out.println((force ? "destroyForcibly()" : "destroy()        ")
                    + " exit=" + code + " hook wrote: &#92;"" + Files.readString(mark) + "&#92;"");
            Files.delete(mark);
        }
    }
}</code></pre>
<div class="out">destroy()         exit=143 hook wrote: "saved"
destroyForcibly() exit=137 hook wrote: ""</div>
<p>On the authoring machine <code>destroy()</code> sends a polite termination signal (exit code 143 = 128 + SIGTERM 15) and the hook runs. <code>destroyForcibly()</code> kills at once (137 = 128 + SIGKILL 9) and the hook does not run. Requirement: on SIGTERM stop accepting, finish commands in progress, force the AOF, exit. But acknowledged data <strong>must not depend on the hook</strong>. In Docker, <code>docker stop</code> sends SIGTERM first and SIGKILL after the grace period; check that your Java process really receives the signal (use the array form of <code>CMD</code>).</p>

<h3>Measurements and diagnostics to hand in</h3>
<table><thead><tr><th>Deliverable</th><th>Accepted when</th></tr></thead><tbody>
<tr><td><code>STATS</code></td><td>counters move correctly when you deliberately cause hits, misses, evictions, expiries</td></tr>
<tr><td>Latency table p50, p95, p99, max and throughput</td><td>fixed-schedule load, warm-up, at least 3 runs (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">milestone 12</a>)</td></tr>
<tr><td>Test environment</td><td>JDK version, machine, cores, JVM flags, fsync mode, full command</td></tr>
<tr><td>One JFR recording (Java Flight Recorder, the JVM’s black box)</td><td>with <code>jfr summary</code> and one observation that cites events</td></tr>
<tr><td>One thread dump under load</td><td>readable thread names; you can say which thread waits for what (how to do it is just below)</td></tr>
</tbody></table>
<p>There is <strong>no speed threshold</strong>: machines differ. Points go to the method and the explanation. Every number in the report must trace back to an output file, as with the checker in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">milestone 13</a>.</p>
<p>A surprise when diagnosing a server built on virtual threads. Run the starter server (code in the next section) and let one client connect and stay silent with <code>10-nhin-luong.java</code>:</p>
<pre><code class="language-java">import java.net.*;

class IdleClient {                       // opens one connection and stays silent for 20 s
    public static void main(String[] args) throws Exception {
        try (var s = new Socket("127.0.0.1", Integer.parseInt(args[0]))) {
            Thread.sleep(20_000);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-khung.java 18863            # terminal 1
java 10-nhin-luong.java 18863       # terminal 2
jps -l                              # terminal 3: find the server pid
jcmd &lt;pid&gt; Thread.print
jcmd &lt;pid&gt; Thread.dump_to_file -overwrite dump.txt</code></pre>
<p>Count the lines mentioning <code>CtCacheStarter.serve</code> in both results (the count lines and part of the stack):</p>
<div class="out">Thread.print, lines mentioning CtCacheStarter.serve: 0
dump_to_file, lines mentioning CtCacheStarter.serve: 1
…
      java.base/java.io.BufferedReader.readLine(BufferedReader.java:436)
      CtCacheStarter.serve(06-khung.java:25)
      CtCacheStarter.lambda$main$0(06-khung.java:38)
      java.base/java.util.concurrent.ThreadPerTaskExecutor$TaskRunner.run(ThreadPerTaskExecutor.java:314)
      java.base/java.lang.VirtualThread.run(VirtualThread.java:329)</div>
<p>In this run <code>Thread.print</code> (the familiar dump) did not show the virtual thread waiting for the client; <code>Thread.dump_to_file</code> did (JEP 444). A Selector or a platform-thread pool is equally acceptable, but your report must use the right tool for the model you chose.</p>
<p><strong>Name your virtual threads.</strong> Threads created by <code>Executors.newVirtualThreadPerTaskExecutor()</code> (as in the starter) have no name, so the dump does not tell you which thread does what. Use a naming factory instead:</p>
<pre><code class="language-java">ThreadFactory factory = Thread.ofVirtual().name("conn-", 0).factory();   <span class="tok-comment">// conn-0, conn-1, ...</span>
ExecutorService pool = Executors.newThreadPerTaskExecutor(factory);</code></pre>
<p>Change that one line in the starter and repeat the experiment; the thread's entry in <code>dump.txt</code> then looks like this (excerpt):</p>
<div class="out">#28 "conn-0" virtual
      …
      java.base/sun.nio.ch.NioSocketImpl.park(NioSocketImpl.java:201)
      java.base/sun.nio.ch.NioSocketImpl.implRead(NioSocketImpl.java:309)
      …
      java.base/java.io.BufferedReader.readLine(BufferedReader.java:436)</div>
<p><strong>Reading “waiting for what”.</strong> On JDK 21 this dump prints neither the thread state (<code>RUNNABLE</code>, <code>WAITING</code>…) nor lock information. You have to infer it from the stack frames: read from the top, skip the generic <code>park</code> frames, and find the frame that says what is being done.</p>
<table><thead><tr><th>Seen in the stack</th><th>Conclusion</th></tr></thead><tbody>
<tr><td><code>NioSocketImpl.park</code> above <code>NioSocketImpl.implRead</code></td><td>waiting for the client to send more (waiting to read the socket)</td></tr>
<tr><td><code>NioSocketImpl.park</code> above <code>NioSocketImpl.implWrite</code></td><td>waiting to write: the client reads slowly</td></tr>
<tr><td><code>ReentrantLock.lock</code> or <code>AbstractQueuedSynchronizer.acquire</code></td><td>waiting for a lock; your own frame just below tells which one</td></tr>
<tr><td><code>FileChannelImpl.force</code></td><td>waiting for the disk</td></tr>
</tbody></table>
<p>A thread stuck at the entrance of <code>synchronized</code> may show only your own method as the top frame, with no line saying “waiting for a monitor”: check against the code.</p>

<h3>Starter server and checker: begin from red</h3>
<p>The starting point <code>06-khung.java</code> has only <code>PING</code>, <code>SET</code>, <code>GET</code>, <code>DEL</code>, with bugs left in on purpose.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/** CTCache starter: PING, SET, GET, DEL only. The rest of the specification is your work. */
class CtCacheStarter {
    static final Map&lt;String, String&gt; STORE = new ConcurrentHashMap&lt;&gt;();

    static String execute(String line) {
        String[] p = line.split("&#92;&#92;s+");
        return switch (p[0].toUpperCase()) {
            case "PING" -&gt; "PONG";
            case "SET" -&gt; { STORE.put(p[1], String.join(" ", Arrays.copyOfRange(p, 2, p.length))); yield "OK"; }
            case "GET" -&gt; STORE.containsKey(p[1]) ? "VALUE " + STORE.get(p[1]) : "NIL";
            case "DEL" -&gt; STORE.remove(p[1]) != null ? "INT 1" : "INT 0";
            default -&gt; "ERR UNKNOWN_COMMAND";
        };
    }
    static void serve(Socket s) {
        try (s;
             var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintStream(s.getOutputStream(), true, StandardCharsets.UTF_8)) {
            for (String line; (line = in.readLine()) != null; )
                out.print(execute(line) + "&#92;n");
        } catch (IOException e) {
            System.err.println("connection: " + e.getMessage());
        }
    }
    public static void main(String[] args) throws IOException {
        int port = args.length &gt; 0 ? Integer.parseInt(args[0]) : 18861;
        try (var server = new ServerSocket(port, 50, InetAddress.getLoopbackAddress());
             var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            System.out.println("CTCache starter on 127.0.0.1:" + port);
            while (true) {
                Socket s = server.accept();
                pool.execute(() -&gt; serve(s));
            }
        }
    }
}</code></pre>
<p>And here is the checker <code>07-cham.java</code>. It is part of the brief: while it shows red, your server does not yet meet the brief; all green is only the necessary condition.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

/** Black-box checker: talks to a running server on 127.0.0.1, knows nothing about its code. */
class CtCacheCheck {
    static int port, pass, fail;

    static final class Client implements AutoCloseable {
        final Socket s = new Socket();
        final InputStream in;
        Client() throws IOException {
            s.connect(new InetSocketAddress("127.0.0.1", port), 2000);
            s.setSoTimeout(3000);                       // a silent server is a failure, not a hang
            s.setTcpNoDelay(true);
            in = new BufferedInputStream(s.getInputStream());
        }
        void send(byte[] b) throws IOException { s.getOutputStream().write(b); s.getOutputStream().flush(); }
        String read() throws IOException {
            var buf = new ByteArrayOutputStream();
            for (int c; (c = in.read()) != '&#92;n'; ) {
                if (c &lt; 0) return "&lt;closed&gt;";
                buf.write(c);
            }
            return buf.toString(StandardCharsets.UTF_8);
        }
        String ask(String cmd) throws IOException {
            send((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
            return read();
        }
        public void close() throws IOException { s.close(); }
    }
    interface Test { boolean run(Client c) throws Exception; }

    static void check(String name, Test t) {
        boolean ok;
        try (var c = new Client()) { ok = t.run(c); }    // fresh connection per test
        catch (Exception e) { ok = false; }
        if (ok) pass++; else fail++;
        System.out.println((ok ? "PASS " : "FAIL ") + name);
    }
    static boolean eq(Client c, String cmd, String want) throws IOException { return c.ask(cmd).equals(want); }

    public static void main(String[] args) throws Exception {
        port = Integer.parseInt(args[0]);
        if (args.length &gt; 1) afterRestart(); else online();
        System.out.println("passed=" + pass + " failed=" + fail);
        System.exit(fail == 0 ? 0 : 1);
    }

    static void online() {
        check("ping", c -&gt; eq(c, "PING", "PONG"));
        check("set-get-del", c -&gt; eq(c, "SET a 1", "OK") &amp;&amp; eq(c, "GET a", "VALUE 1")
                &amp;&amp; eq(c, "DEL a", "INT 1") &amp;&amp; eq(c, "DEL a", "INT 0") &amp;&amp; eq(c, "GET a", "NIL"));
        check("value-keeps-spaces", c -&gt; eq(c, "SET g xin   chao", "OK") &amp;&amp; eq(c, "GET g", "VALUE xin   chao"));
        check("command-any-case", c -&gt; eq(c, "ping", "PONG"));
        check("missing-argument", c -&gt; c.ask("SET onlykey").startsWith("ERR SYNTAX") &amp;&amp; eq(c, "PING", "PONG"));
        check("tcp-split-and-glued", c -&gt; {
            byte[] b = "SET n Cường&#92;nGET n&#92;n".getBytes(StandardCharsets.UTF_8);
            int cut = "SET n C".length() + 1;           // in the middle of a UTF-8 character
            c.send(java.util.Arrays.copyOfRange(b, 0, cut));
            Thread.sleep(100);
            c.send(java.util.Arrays.copyOfRange(b, cut, b.length));
            return c.read().equals("OK") &amp;&amp; c.read().equals("VALUE Cường");
        });
        check("line-too-long", c -&gt; c.ask("SET big " + "x".repeat(5000)).startsWith("ERR TOO_LONG"));
        check("incr", c -&gt; c.ask("DEL i").startsWith("INT ") &amp;&amp; eq(c, "INCR i", "INT 1")
                &amp;&amp; eq(c, "INCRBY i 41", "INT 42") &amp;&amp; eq(c, "GET i", "VALUE 42"));
        check("incr-errors", c -&gt; eq(c, "SET w abc", "OK") &amp;&amp; c.ask("INCR w").startsWith("ERR NOT_INTEGER")
                &amp;&amp; eq(c, "SET m " + Long.MAX_VALUE, "OK") &amp;&amp; c.ask("INCR m").startsWith("ERR OVERFLOW")
                &amp;&amp; eq(c, "GET m", "VALUE " + Long.MAX_VALUE));
        check("incr-8-clients-x-500", c -&gt; {
            c.ask("DEL total");
            try (var pool = Executors.newFixedThreadPool(8)) {
                for (int t = 0; t &lt; 8; t++) pool.submit(() -&gt; {
                    try (var w = new Client()) { for (int i = 0; i &lt; 500; i++) w.ask("INCR total"); }
                    return null;
                });
            }
            return eq(c, "GET total", "VALUE 4000");
        });
        check("expire-ttl", c -&gt; eq(c, "SET t v", "OK") &amp;&amp; eq(c, "TTL t", "INT -1")
                &amp;&amp; eq(c, "TTL nothing", "INT -2") &amp;&amp; eq(c, "EXPIRE nothing 5", "INT 0")
                &amp;&amp; eq(c, "EXPIRE t 100", "INT 1") &amp;&amp; c.ask("TTL t").matches("INT (99|100)")
                &amp;&amp; eq(c, "SET t v2", "OK") &amp;&amp; eq(c, "TTL t", "INT -1"));
        check("incr-keeps-ttl", c -&gt; eq(c, "SET k 5", "OK") &amp;&amp; eq(c, "EXPIRE k 100", "INT 1")
                &amp;&amp; eq(c, "INCR k", "INT 6") &amp;&amp; c.ask("TTL k").matches("INT (99|100)"));
        check("expired-is-gone", c -&gt; {
            c.ask("SET short v"); c.ask("EXPIRE short 1");
            Thread.sleep(1500);
            return eq(c, "GET short", "NIL") &amp;&amp; eq(c, "TTL short", "INT -2");
        });
        check("expired-removed-without-read", c -&gt; {
            String before = c.ask("SIZE");
            c.ask("SET ghost v"); c.ask("EXPIRE ghost 1");
            Thread.sleep(2500);                          // nobody touches "ghost"
            return before.startsWith("INT ") &amp;&amp; eq(c, "SIZE", before);
        });
        check("lru-100", c -&gt; {                          // server started with --max-entries 100
            for (int i = 0; i &lt; 100; i++) c.ask("SET lru" + i + " v");
            c.ask("GET lru0");                           // lru0 becomes the most recent
            c.ask("SET lru100 v");                       // so lru1 must go
            return eq(c, "GET lru0", "VALUE v") &amp;&amp; eq(c, "GET lru1", "NIL") &amp;&amp; eq(c, "SIZE", "INT 100");
        });
        check("stats", c -&gt; {
            String s = c.ask("STATS");
            return s.startsWith("STATS ") &amp;&amp; s.contains("hits=") &amp;&amp; s.contains("misses=")
                    &amp;&amp; s.contains("evictions=") &amp;&amp; s.contains("expired=");
        });
        check("prepare-restart", c -&gt; eq(c, "SET keep still here", "OK") &amp;&amp; eq(c, "SET gone v", "OK")
                &amp;&amp; eq(c, "DEL gone", "INT 1") &amp;&amp; eq(c, "SET counter 41", "OK") &amp;&amp; eq(c, "INCR counter", "INT 42")
                &amp;&amp; eq(c, "SET session s1", "OK") &amp;&amp; eq(c, "EXPIRE session 600", "INT 1"));
    }

    static void afterRestart() {
        check("value-survives", c -&gt; eq(c, "GET keep", "VALUE still here"));
        check("delete-survives", c -&gt; eq(c, "GET gone", "NIL"));
        check("counter-not-doubled", c -&gt; eq(c, "GET counter", "VALUE 42"));
        check("ttl-not-reset", c -&gt; {
            String r = c.ask("TTL session");             // wait &gt;= 2 s before this run
            return r.startsWith("INT ") &amp;&amp; Long.parseLong(r.substring(4)) &gt; 0
                    &amp;&amp; Long.parseLong(r.substring(4)) &lt;= 598;
        });
    }
}</code></pre>
<pre><code class="language-bash">java 06-khung.java 18861      # terminal 1
java 07-cham.java 18861       # terminal 2</code></pre>
<div class="out">PASS ping
PASS set-get-del
FAIL value-keeps-spaces
PASS command-any-case
FAIL missing-argument
PASS tcp-split-and-glued
FAIL line-too-long
FAIL incr
FAIL incr-errors
FAIL incr-8-clients-x-500
FAIL expire-ttl
FAIL incr-keeps-ttl
FAIL expired-is-gone
FAIL expired-removed-without-read
FAIL lru-100
FAIL stats
FAIL prepare-restart
passed=4 failed=13</div>
<p>4 green and 13 red is expected. One detail worth thinking about: <code>tcp-split-and-glued</code> already passes because <code>BufferedReader.readLine</code> collects the bytes for you. But <code>readLine</code> has no length cap, so <code>line-too-long</code> fails: a client that never sends a newline makes the buffer keep growing.</p>
<p>To grade your version, run <strong>two passes</strong>:</p>
<pre><code class="language-bash">java 07-cham.java 18861                  # server started with --max-entries 100 --shards 1, empty data dir
<span class="tok-comment"># stop the server, start it again with the same data dir, wait at least 2 seconds</span>
java 07-cham.java 18861 after-restart</code></pre>
<p>The checker was tried against a private control implementation (not distributed), to make sure every line can be passed:</p>
<div class="out">PASS ping
PASS set-get-del
PASS value-keeps-spaces
PASS command-any-case
PASS missing-argument
PASS tcp-split-and-glued
PASS line-too-long
PASS incr
PASS incr-errors
PASS incr-8-clients-x-500
PASS expire-ttl
PASS incr-keeps-ttl
PASS expired-is-gone
PASS expired-removed-without-read
PASS lru-100
PASS stats
PASS prepare-restart
passed=17 failed=0</div>
<div class="out">PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0</div>
<p>There are things the checker <em>cannot</em> test, so 17/17 and 4/4 do <strong>not</strong> mean the whole command table is covered:</p>
<ul>
<li>the <code>SAVE</code> command (the checker never sends it);</li>
<li>the <code>--fsync</code> and <code>--shards</code> options (it only assumes you run with <code>--shards 1</code>);</li>
<li>graceful shutdown on SIGTERM;</li>
<li>the connection limit, the idle timeout, slow readers;</li>
<li>bad or overflowing numbers for <code>EXPIRE</code> and <code>INCRBY</code>;</li>
<li>power cuts, a torn AOF tail, journal ordering, memory leaks and rare races.</li>
</ul>
<p>All green is necessary, not sufficient.</p>
<p><strong><code>SAVE</code> is scored by the human reviewer in group D, item “atomic snapshot, no double replay”.</strong> Check it by hand:</p>
<ol>
<li><code>SET a 1</code>, <code>INCR n</code>, then <code>SAVE</code>: you must get <code>OK</code>, the data directory holds a snapshot file and no temporary file is left.</li>
<li>Send <code>INCR n</code> again and <code>SET b 2</code>, <code>kill -9</code>, restart: <code>a</code> is 1, <code>b</code> is 2, <code>n</code> is 2 (not 3, so nothing was replayed twice).</li>
<li>Load many keys (with a large <code>--max-entries</code>), send <code>SAVE</code> and <code>kill -9</code> before <code>OK</code> arrives, restart: no key that was answered <code>OK</code> is lost, whether the old or the new snapshot is used.</li>
</ol>
<p>You can try the other items too: run with <code>--max-clients 2</code> and open a third connection; run with <code>--idle-timeout 2</code> and stay silent; <code>kill &lt;pid&gt;</code> (SIGTERM) under load, then restart and compare the data.</p>

<h3>The 100-point rubric</h3>
<table><thead><tr><th>Group</th><th>Automatic (PASS lines)</th><th>Human reviewer</th><th>Total</th></tr></thead><tbody>
<tr><td>A. Protocol and basic commands</td><td>14 = first 7 lines × 2</td><td>6: listens on 127.0.0.1 only; connection limit; timeout for silent clients; a slow reader does not stall others</td><td>20</td></tr>
<tr><td>B. Counters and concurrency</td><td>12 = incr, incr-errors, incr-8-clients × 4</td><td>8: document which lock guards which invariant; correct AOF order; repeated stress test (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">milestone 10</a>)</td><td>20</td></tr>
<tr><td>C. TTL and LRU</td><td>10 = 5 lines × 2</td><td>5: explain the clock, the sweeping, exact or approximate LRU</td><td>15</td></tr>
<tr><td>D. Persistence and recovery</td><td>8 = 4 after-restart lines × 2</td><td>12: kill -9 during writes (4); torn tail and mid-file damage (4); atomic snapshot through <code>SAVE</code>, no double replay (4)</td><td>20</td></tr>
<tr><td>E. Measurements and diagnostics</td><td>2 = stats</td><td>13: latency table and environment (6); JFR (4); thread dump (3)</td><td>15</td></tr>
<tr><td>F. Engineering</td><td>—</td><td>10: README works from a clean machine (3); graceful stop (3); your own tests (2); meaningful git history (2)</td><td>10</td></tr>
</tbody></table>
<p>This course’s pass mark is <strong>70 points</strong>. Three faults fail the project whatever the total: the server does not start following the README; measurements you did not run yourself; listening on all addresses without authentication.</p>
<div class="callout danger"><p>CTCache has no password. Anyone who can reach the port can read, change and delete everything. Do not expose it to the Internet. On a VPS with Docker, remember that publishing as <code>-p 18861:18861</code> opens the port on every address of the host and Docker’s rules can bypass the <code>ufw</code> firewall; use <code>-p 127.0.0.1:18861:18861</code>. Inside a container the server must listen on the container’s address for a published port to reach it: make that an option, keep 127.0.0.1 as the default, and document it in the README.</p></div>

<h3>Submission milestones</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">M1 · week 1 · Protocol</div><div class="lz-nsub">the 7 group-A lines green; docs/protocol.md; git tag m1</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">M2 · week 2 · Data store</div><div class="lz-nsub">groups B, C and stats green in 5 consecutive runs; docs/concurrency.md; tag m2</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">M3 · week 3 · Persistence</div><div class="lz-nsub">both checker passes fully green; notes of the kill -9 and torn-tail trials; tag m3</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">M4 · week 4 · Measurements and report</div><div class="lz-nsub">docs/performance.md, JFR file, thread dump, one-page report; tag m4; go on to lesson 14.3</div></div></div>
</div>
<p>Four weeks is a suggested pace. Stretch it if your internship is busy, but keep the order: protocol first, optimisation last.</p>
<p><strong>Did you register another topic in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson 0.8</a>?</strong> Keep the six groups and 100 points, replace the concrete behaviour, and write your own black-box checker before the server:</p>
<table><thead><tr><th>Topic</th><th>Group B (concurrency)</th><th>Group C (deadlines and limits)</th><th>Group D (disk)</th></tr></thead><tbody>
<tr><td>Durable job queue</td><td>one job is never given to two workers at once</td><td>processing deadline, retries, queue bound</td><td>an acknowledged job is not lost</td></tr>
<tr><td>Rate limiter</td><td>concurrent calls never exceed the quota</td><td>token refill, dropping idle keys</td><td>quota state recovery</td></tr>
<tr><td>Chat server</td><td>message order within a room</td><td>slow clients, bounded history</td><td>room history</td></tr>
<tr><td>Log analyser</td><td>parallel reading gives the sequential result</td><td>memory bound on large files</td><td>resume where it stopped</td></tr>
<tr><td>Own idea</td><td colspan="3">state one concurrency invariant, one resource limit, one durability promise</td></tr>
</tbody></table>

<h3>How it is done at work</h3>
<ul>
<li><strong>Write first, code second:</strong> a short design document, reviewed while changes are still cheap. Big decisions are recorded with the rejected options (ADR, architecture decision record).</li>
<li><strong>A testable contract:</strong> black-box tests run in CI; a protocol change that turns them red is a breaking change and needs a new version.</li>
<li><strong>Concurrency code review</strong> asks: which invariant, who guards it, is there I/O while holding a lock.</li>
<li><strong>Operations:</strong> configurable resource limits; counters to alert on; a recovery procedure that has been rehearsed.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 · (Fresher) “How does your server tell a missing key from an empty value?”</strong><br>Model answer: every reply starts with a type tag: <code>VALUE</code> or <code>NIL</code>. Follow-up “why”: “Why not a special string?” — a user can store any string. Common mistake: “nobody would ever store that”.</p>
<p><strong>2 · (1–2 years) “You use ConcurrentHashMap, so why can INCR still lose counts?”</strong><br>Model answer: each call is safe, a get-then-put sequence is not; use <code>compute</code> or <code>merge</code>. Follow-up: “Why not write to disk inside <code>compute</code>?” — the function runs while the bin lock is held; slow I/O there makes other commands hitting that bin wait. Common mistake: “add <code>volatile</code>”.</p>
<p><strong>3 · (1–2 years) “What do you lose with kill -9? With a power cut?”</strong><br>Model answer: kill -9 loses what is still in process buffers; what was passed to <code>write</code> stays in the OS page cache. A power cut also loses what was not forced. Follow-up: “Why not always use always?” — every force costs time; several commands can share one force (group commit). Common mistake: treating <code>flush()</code> as “on disk”.</p>
<p><strong>4 · (3–4 years) “Does your AOF record commands or results?”</strong><br>Model answer: the final state with an absolute expiry time, so repeated replay stays correct. Follow-up: “Why not log <code>INCR k</code>?” — a double replay adds twice, so everything rests on sequence numbers. Common mistake: forgetting that relative time changes meaning on replay.</p>
<p><strong>5 · (3–4 years) “How do you know the journal order matches the memory order?”</strong><br>Model answer: the sequence number is assigned and the write enqueued in the same critical section as the change. Follow-up: “Why do ordinary tests miss it?” — it shows only when two threads interleave just so <em>and</em> a restart follows. Common mistake: “file writing is <code>synchronized</code>” — a separate file lock does not force the two orders to agree.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a project folder with <code>06-khung.java</code> and <code>07-cham.java</code>. Before running, guess on paper which lines will PASS.</li>
<li>Run them in two terminals and compare with your guess.</li>
<li>Fix <code>06-khung.java</code> so that <code>value-keeps-spaces</code> and <code>missing-argument</code> turn green (hint: the output of <code>01-giao-thuc.java</code>).</li>
<li>Write <code>docs/protocol.md</code>: copy the command table and add your answer to a case the brief leaves open: what does <code>SET k</code> followed by one space and an empty value do?</li>
<li>Run <code>03-aof.java</code>, give the torn line a <code>&#92;n</code>, and explain why the program then has no way to know something is missing.</li>
</ol><p><strong>Done when:</strong> the checker prints at least <code>passed=6</code>, <code>value-keeps-spaces</code> and <code>missing-argument</code> say PASS, and <code>docs/protocol.md</code> is committed.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Specification</span><span class="v">required behaviour as seen from outside.</span></div>
<div class="kv"><span class="k">Protocol</span><span class="v">rules for writing and reading messages between client and server.</span></div>
<div class="kv"><span class="k">Linearizability</span><span class="v">each operation appears to happen entirely at one instant.</span></div>
<div class="kv"><span class="k">TTL (time to live)</span><span class="v">a key stops being valid after this period.</span></div>
<div class="kv"><span class="k">LRU (least recently used)</span><span class="v">how the victim is chosen when full.</span></div>
<div class="kv"><span class="k">fsync / force</span><span class="v">ask for data to leave the OS cache for the device.</span></div>
<div class="kv"><span class="k">Rubric</span><span class="v">points tied to checkable evidence.</span></div>
<div class="kv"><span class="k">Black-box test</span><span class="v">testing through the external interface without reading code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>One line per command, typed replies, a length cap.</li>
<li>Safe individual calls are not enough: the whole command must be atomic and the journal must follow memory order.</li>
<li>With LRU a read is also a write; sharding makes LRU approximate and you must say so.</li>
<li>The AOF stores final state and absolute time, and trusts only complete records.</li>
<li>Shutdown hooks do not run on SIGKILL, so durability must not rely on them.</li>
<li>A green checker is necessary; the rubric also demands evidence.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Redis persistence — official docs</span><span class="lc-sub">See how a real system balances snapshots, AOF and fsync levels.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">FileChannel Javadoc (JDK 21)</span><span class="lc-sub">Read the force method to learn exactly what Java promises.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Docker: packet filtering and firewalls</span><span class="lc-sub">Why a published port can bypass the host firewall.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.1 · Đặc tả CTCache</span>
<h2>Một dự án chỉ "xong" khi người khác kiểm được nó bằng một lệnh</h2>
<p class="lead">Bài này là đề bài chính thức của dự án cuối khoá: giao thức, hành vi từng lệnh, yêu cầu đồng thời, lưu đĩa, số đo, rubric 100 điểm và các mốc nộp. Học xong, bạn tự chấm được máy chủ của mình bằng một chương trình kiểm hộp đen (black-box checker — chỉ nói chuyện qua mạng, không nhìn mã).</p>

<h3>Đặc tả là gì, và vì sao đọc kỹ trước khi gõ mã</h3>
<p>Đặc tả (specification) là bản mô tả <strong>hệ thống phải làm gì</strong>, viết đủ rõ để hai người đọc xong làm ra hai chương trình khác nhau bên trong nhưng cư xử giống nhau bên ngoài. Giống đề thi PE: đề nói nhập gì, in gì; còn bạn đặt tên biến thế nào là việc của bạn. Khác PE ở chỗ: ở đây có cả những câu "nếu mất điện thì sao", "nếu 8 client cùng cộng một số thì sao".</p>
<p>Từ chương 0 tới 13, bạn đã làm từng mảnh của CTCache ở các bài "🛠 Mốc dự án". Chương 14 ghép chúng thành một sản phẩm. Bài này nói <strong>cái gì</strong>; cách dựng từng bước ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">bài 14.2</a>; cách bảo vệ ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-3-ctcache-bao-ve">bài 14.3</a>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-18-1-thiet-ke-capstone">Spring Boot 18.1 — Đặc tả và thiết kế domain</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Redis 1.3 — RESP</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4 — AOF</a>: capstone cần đặc tả trước mã; client và server cần một giao thức rõ ràng; AOF (Append-Only File — tệp chỉ ghi thêm vào cuối) là cuốn nhật ký để dựng lại dữ liệu. CTCache không dùng Spring, không dùng Redis: bạn tự viết đúng các ý đó bằng Java thuần và chịu trách nhiệm từng chi tiết.</p></div>

<h3>Phạm vi: làm gì, không làm gì</h3>
<table><thead><tr><th>Bắt buộc</th><th>Không yêu cầu (đừng làm trước khi đủ phần bắt buộc)</th></tr></thead><tbody>
<tr><td>Máy chủ TCP một tiến trình, JDK 21, không thư viện ngoài</td><td>Cụm nhiều máy, sao chép dữ liệu</td></tr>
<tr><td>Khoá và giá trị là chữ UTF-8</td><td>Kiểu list, set, hash</td></tr>
<tr><td>TTL (time to live — thời gian sống), LRU (least recently used — bỏ mục lâu không dùng nhất)</td><td>Giao dịch nhiều khoá, pub/sub</td></tr>
<tr><td>Lưu đĩa và khôi phục sau khởi động lại</td><td>Tương thích giao thức Redis thật</td></tr>
<tr><td>Chỉ nghe ở 127.0.0.1</td><td>Đăng nhập, TLS</td></tr>
</tbody></table>
<p>Liên tưởng: CTCache là <strong>quầy gửi đồ</strong>. Mỗi món có thẻ số (khoá), có hạn lấy (TTL), tủ chỉ có chừng đó ngăn (LRU), và quầy giữ sổ để mai mở cửa vẫn biết ai gửi gì (lưu đĩa).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng mạng</span><span class="lz-v">nhận byte, cắt thành dòng lệnh, giới hạn độ dài, trả lời đúng thứ tự</span></div>
<div class="lz-layer"><span class="lz-k">Tầng lệnh</span><span class="lz-v">phân tích tên lệnh và tham số, đổi lỗi thành dòng ERR</span></div>
<div class="lz-layer"><span class="lz-k">Kho dữ liệu</span><span class="lz-v">bảng khoá-giá trị, TTL, LRU, bộ đếm thống kê; an toàn đa luồng</span></div>
<div class="lz-layer"><span class="lz-k">Tầng đĩa</span><span class="lz-v">AOF, snapshot (ảnh chụp toàn bộ dữ liệu), khôi phục lúc khởi động</span></div>
</div>
<p>Cách khởi động chuẩn (đổi tên lớp tuỳ bạn, giữ ý của tham số):</p>
<pre><code class="language-bash">java -cp out ctcache.Main --port 18861 --max-entries 100 --data-dir data --fsync always --shards 1 --max-clients 100 --idle-timeout 60</code></pre>

<h3>Giao thức: mỗi lệnh một dòng, mỗi trả lời một dòng</h3>
<p>Protocol (giao thức) của CTCache v1:</p>
<ul>
<li>Chữ UTF-8. Mỗi lệnh kết thúc bằng <code>&#92;n</code>; chấp nhận thêm <code>&#92;r</code> đứng ngay trước nó.</li>
<li>Một dòng dài tối đa 4096 byte (không tính <code>&#92;n</code>). Quá giới hạn: trả <code>ERR TOO_LONG</code> rồi đóng kết nối. Đừng gọi <code>close()</code> ngay: nếu còn byte chưa đọc trong bộ đệm nhận, TCP có thể gửi RST (gói huỷ kết nối) làm client mất luôn dòng lỗi. Thứ tự an toàn: gửi dòng lỗi, <code>shutdownOutput()</code>, đọc bỏ phần client còn gửi (có hạn chờ, ví dụ 1 giây cho cả bước này, và trần byte, ví dụ 64 KiB), rồi mới <code>close()</code>.</li>
<li>Tên lệnh không phân biệt hoa thường. Khoá phân biệt hoa thường, không chứa dấu cách, dài 1–200 byte (sai: <code>ERR SYNTAX</code>).</li>
<li>Giá trị là <strong>toàn bộ phần còn lại</strong> của dòng sau một dấu cách theo sau khoá. Dấu cách bên trong giữ nguyên.</li>
<li>Client được gửi nhiều lệnh liền nhau; server trả lời đúng thứ tự đã nhận.</li>
<li>Lệnh sai không được làm sập server hay đóng kết nối (trừ <code>TOO_LONG</code>).</li>
<li><strong>Số kết nối tối đa</strong> đặt bằng <code>--max-clients</code> (mặc định 100; chương trình chấm cần ít nhất 9 kết nối cùng lúc). Kết nối vượt giới hạn nhận <code>ERR MAX_CLIENTS</code> rồi bị đóng (theo thứ tự an toàn ở trên, không làm trong vòng <code>accept</code>); các kết nối đang có không bị ảnh hưởng. Cách làm: một <code>Semaphore</code>, <code>tryAcquire()</code> sau <code>accept</code>, <code>release()</code> trong <code>finally</code> khi kết nối kết thúc.</li>
<li><strong>Client im lặng:</strong> gọi <code>Socket.setSoTimeout</code> theo <code>--idle-timeout</code> (giây, mặc định 60). Khi <code>read</code> chờ quá hạn, Java ném <code>SocketTimeoutException</code>: bắt nó, đóng kết nối và trả lại chỗ trong <code>Semaphore</code>.</li>
<li><strong>Không ghi ra socket khi đang giữ khoá của kho.</strong> Client đọc chậm làm bộ đệm gửi đầy và lệnh ghi socket đứng chờ; nếu lúc đó còn giữ khoá, mọi lệnh ghi cần khoá ấy cũng đứng theo. Làm hai bước: trong vùng khoá chỉ tính ra chuỗi trả lời; ra khỏi khoá rồi mới ghi. <code>setSoTimeout</code> chỉ áp cho đọc, không áp cho ghi.</li>
</ul>
<table><thead><tr><th>Lệnh</th><th>Trả lời</th><th>Quy tắc</th></tr></thead><tbody>
<tr><td><code>PING</code></td><td><code>PONG</code></td><td>kiểm server còn sống</td></tr>
<tr><td><code>SET k v</code></td><td><code>OK</code></td><td>ghi đè và <strong>xoá TTL cũ</strong></td></tr>
<tr><td><code>GET k</code></td><td><code>VALUE v</code> hoặc <code>NIL</code></td><td>tính là "vừa dùng" cho LRU</td></tr>
<tr><td><code>DEL k</code></td><td><code>INT 1</code> / <code>INT 0</code></td><td>khoá hết hạn coi như không có</td></tr>
<tr><td><code>EXPIRE k giây</code></td><td><code>INT 1</code> / <code>INT 0</code></td><td>giây ≤ 0 thì xoá khoá luôn; giây không phải số nguyên hoặc làm tràn mốc hạn: lỗi, khoá giữ nguyên</td></tr>
<tr><td><code>TTL k</code></td><td><code>INT n</code></td><td>số giây còn lại, làm tròn lên; <code>-1</code> không có hạn; <code>-2</code> không có khoá</td></tr>
<tr><td><code>INCR k</code>, <code>INCRBY k n</code></td><td><code>INT mới</code></td><td>chưa có khoá thì tính từ 0; <strong>giữ nguyên TTL</strong></td></tr>
<tr><td><code>SIZE</code></td><td><code>INT n</code></td><td>số mục đang giữ</td></tr>
<tr><td><code>STATS</code></td><td><code>STATS keys=… hits=… misses=… evictions=… expired=…</code></td><td>một dòng, được thêm trường</td></tr>
<tr><td><code>SAVE</code></td><td><code>OK</code></td><td>ghi snapshot, trả OK sau khi đã an toàn trên đĩa</td></tr>
</tbody></table>
<p>Mã lỗi: <code>ERR SYNTAX</code> (thiếu hoặc thừa tham số), <code>ERR NOT_INTEGER</code>, <code>ERR OVERFLOW</code>, <code>ERR UNKNOWN_COMMAND</code>, <code>ERR TOO_LONG</code>, <code>ERR MAX_CLIENTS</code>. Sau mã lỗi được phép thêm lời giải thích. Quy ước <code>-1</code>/<code>-2</code>, "SET xoá TTL, INCR giữ TTL" đi theo cách Redis làm, để bạn không phải học hai bộ luật.</p>
<p>Hai chỗ về số dễ bị bỏ sót:</p>
<ul>
<li>Tham số số không phải số nguyên kiểu <code>long</code> (<code>EXPIRE k abc</code>, <code>INCRBY k abc</code>) thì trả <code>ERR NOT_INTEGER</code>, khoá không đổi.</li>
<li>Số giây cực lớn làm phép tính <code>System.currentTimeMillis() + s * 1000</code> tràn <code>long</code> thành số âm, và khoá bị coi là đã hết hạn. Tính bằng <code>Math.multiplyExact</code> và <code>Math.addExact</code>; bị tràn thì trả <code>ERR OVERFLOW</code> và giữ nguyên khoá cùng hạn cũ.</li>
</ul>
<p>Ở mốc 5 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab chương 5</a>), <code>GET</code> trả thẳng giá trị, và <code>(nil)</code> khi không có khoá. Bản cuối <strong>đổi</strong> cách trả lời. Lý do nằm trong ba thử nghiệm sau.</p>

<h3>Chạy thử từng bước 1: ba lỗi nằm ngay ở bộ phân tích lệnh</h3>
<p>Gõ tệp <code>01-giao-thuc.java</code> rồi chạy:</p>
<pre><code class="language-java">import java.util.*;

class ProtocolTraps {
    // Mốc 5: trả thẳng giá trị, "(nil)" khi không có khoá
    static String rawReply(Map&lt;String, String&gt; m, String k) {
        String v = m.get(k);
        return v == null ? "(nil)" : v;
    }
    // Đặc tả CTCache: từ đầu tiên nói đây là loại trả lời gì
    static String typedReply(Map&lt;String, String&gt; m, String k) {
        String v = m.get(k);
        return v == null ? "NIL" : "VALUE " + v;
    }
    public static void main(String[] args) {
        Map&lt;String, String&gt; m = new HashMap&lt;&gt;();
        m.put("note", "(nil)");              // người dùng lưu đúng chuỗi này
        System.out.println("raw   GET note    -&gt; " + rawReply(m, "note"));
        System.out.println("raw   GET missing -&gt; " + rawReply(m, "missing"));
        System.out.println("typed GET note    -&gt; " + typedReply(m, "note"));
        System.out.println("typed GET missing -&gt; " + typedReply(m, "missing"));

        Locale.setDefault(Locale.forLanguageTag("tr-TR"));   // máy chủ đặt ngôn ngữ Thổ Nhĩ Kỳ
        String cmd = "incr";
        System.out.println("toUpperCase()           = " + cmd.toUpperCase()
                + "  equals INCR? " + cmd.toUpperCase().equals("INCR"));
        System.out.println("toUpperCase(Locale.ROOT) = " + cmd.toUpperCase(Locale.ROOT)
                + "  equals INCR? " + cmd.toUpperCase(Locale.ROOT).equals("INCR"));

        String line = "SET greet xin   chao ";
        System.out.println("split(&#92;"&#92;&#92;&#92;&#92;s+&#92;") -&gt; [" + String.join(" ", Arrays.stream(line.split("&#92;&#92;s+")).skip(2).toList()) + "]");
        System.out.println("split(&#92;" &#92;", 3) -&gt; [" + line.split(" ", 3)[2] + "]");
    }
}</code></pre>
<pre><code class="language-bash">java 01-giao-thuc.java</code></pre>
<div class="out">raw   GET note    -&gt; (nil)
raw   GET missing -&gt; (nil)
typed GET note    -&gt; VALUE (nil)
typed GET missing -&gt; NIL
toUpperCase()           = İNCR  equals INCR? false
toUpperCase(Locale.ROOT) = INCR  equals INCR? true
split("&#92;&#92;s+") -&gt; [xin chao]
split(" ", 3) -&gt; [xin   chao ]</div>
<p>Đọc output theo ba nhóm:</p>
<ul>
<li><strong>Dấu hiệu lẫn trong dữ liệu.</strong> Người dùng lưu đúng chuỗi <code>(nil)</code> thì trả lời thô không phân biệt được với "không có khoá". Thêm nhãn <code>VALUE</code>/<code>NIL</code> là hết. Đời thường: ô "không có" trên tờ khai phải khác với một người tên là "Không".</li>
<li><strong>Locale (thiết lập ngôn ngữ vùng).</strong> Với tiếng Thổ Nhĩ Kỳ, chữ <code>i</code> viết hoa thành <code>İ</code> (có chấm), nên <code>"incr".toUpperCase()</code> không còn bằng <code>"INCR"</code>. Luôn dùng <code>toUpperCase(Locale.ROOT)</code> cho tên lệnh.</li>
<li><strong>Cắt chuỗi.</strong> <code>split("&#92;&#92;s+")</code> làm mất dấu cách trong giá trị. <code>split(" ", 3)</code> chỉ cắt hai lần và giữ nguyên phần đuôi.</li>
</ul>
<p>Về việc TCP cắt đôi hay dán dính các lệnh: bạn đã xử lý ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a> và mốc 5. Chương trình kiểm bên dưới sẽ cắt một lệnh ngay <em>giữa</em> một ký tự tiếng Việt để thử lại.</p>

<h3>Đồng thời: lời hứa phải giữ khi nhiều client cùng lúc</h3>
<p>Yêu cầu chính là <strong>mỗi lệnh trên một khoá có hiệu lực trọn vẹn, như thể xảy ra tại một thời điểm</strong> (linearizability — tính tuyến tính hoá). Sau khi client nhận <code>OK</code>, mọi lệnh gửi sau đó, từ bất kỳ kết nối nào, phải thấy kết quả. Và 8 client, mỗi client <code>INCR</code> 500 lần, phải ra đúng 4000.</p>
<p>Cái bẫy là nghĩ rằng "đã dùng <code>ConcurrentHashMap</code> thì an toàn". Chạy thử bước 2:</p>
<pre><code class="language-java">import java.util.concurrent.*;

class IncrRace {
    static final int THREADS = 8, TIMES = 10_000;

    static long run(Runnable incr, ConcurrentHashMap&lt;String, String&gt; m) throws Exception {
        m.put("hits", "0");
        try (var pool = Executors.newFixedThreadPool(THREADS)) {
            for (int t = 0; t &lt; THREADS; t++)
                pool.execute(() -&gt; { for (int i = 0; i &lt; TIMES; i++) incr.run(); });
        }                                            // close() chờ mọi việc xong
        return Long.parseLong(m.get("hits"));
    }
    public static void main(String[] args) throws Exception {
        var m = new ConcurrentHashMap&lt;String, String&gt;();
        Runnable getThenPut = () -&gt; m.put("hits", String.valueOf(Long.parseLong(m.get("hits")) + 1));
        Runnable atomic = () -&gt; m.compute("hits", (k, v) -&gt; String.valueOf(Long.parseLong(v) + 1));
        System.out.println("expected = " + THREADS * TIMES);
        for (int r = 1; r &lt;= 3; r++)
            System.out.println("run " + r + ": get-then-put = " + run(getThenPut, m)
                    + ", compute = " + run(atomic, m));
    }
}</code></pre>
<pre><code class="language-bash">java 02-incr.java</code></pre>
<div class="out">expected = 80000
run 1: get-then-put = 16968, compute = 80000
run 2: get-then-put = 11528, compute = 80000
run 3: get-then-put = 13149, compute = 80000</div>
<p>Đây là một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ ra con số khác ở cột <code>get-then-put</code>. Từng lời gọi <code>get</code> và <code>put</code> đều an toàn, nhưng giữa hai lời gọi, luồng khác chen vào. Giống hai người cùng đọc số dư trên bảng, mỗi người tự cộng rồi cùng ghi đè. <code>compute</code> làm cả đọc-cộng-ghi thành một bước (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">bài 3.4</a>).</p>
<p>So với Node.js: một process Node chạy mã JavaScript của bạn trên một luồng chính, nên đoạn đọc-cộng-ghi <em>không có <code>await</code> ở giữa</em> không bị request khác chen vào. Trong Java, nhiều luồng chạy thật sự song song; bạn phải tự chọn thứ bảo vệ: <code>compute</code>, một khoá, hoặc một luồng duy nhất sở hữu dữ liệu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bộ nhớ đúng thứ tự mà nhật ký sai thứ tự.</strong> Luồng A ghi <code>x=1</code> vào bảng, luồng B ghi <code>x=2</code> sau đó. Nếu việc nối AOF nằm <em>ngoài</em> vùng bảo vệ, B có thể ghi nhật ký trước A. Lúc chạy <code>GET x</code> ra 2; khởi động lại ra 1. Không test đơn luồng nào bắt được. Cách tránh: cập nhật bộ nhớ và xếp bản ghi vào hàng ghi đĩa <strong>trong cùng một vùng khoá của khoá đó</strong> (hoặc một luồng ghi duy nhất làm cả hai).</p></div>

<h3>TTL và LRU: hết hạn và hết chỗ là hai chuyện khác nhau</h3>
<ul>
<li><strong>Hết hạn lười</strong> (lazy expiry): khi có lệnh chạm tới khoá quá hạn, coi như nó không tồn tại.</li>
<li><strong>Dọn chủ động</strong>: khoá hết hạn mà không ai đọc vẫn phải biến mất; đề yêu cầu <code>SIZE</code> phản ánh việc đó trong khoảng 1 giây sau hạn. Chương trình kiểm chờ rộng rãi hơn. Cách hẹn giờ đã tập ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-6-lab">mốc 9</a>.</li>
<li><strong>Đồng hồ:</strong> đếm hạn trong lúc chạy nên dùng <code>System.nanoTime()</code> (đồng hồ chỉ để đo khoảng cách, không bị chỉnh giờ làm nhảy). Nhưng số đó vô nghĩa sang một tiến trình khác, nên xuống đĩa phải ghi <strong>mốc giờ tuyệt đối</strong> (<code>System.currentTimeMillis()</code> + thời gian còn lại).</li>
<li><strong>LRU:</strong> <code>--max-entries</code> là số mục tối đa. Thêm khoá mới khi đã đầy thì bỏ mục lâu không dùng nhất. <code>SIZE</code> không bao giờ vượt giới hạn.</li>
</ul>
<p>Một hệ quả hay bị bỏ qua: với LRU, <code>GET</code> là một thao tác <strong>ghi</strong>. Trong JDK 21, <code>LinkedHashMap.get</code> (tệp <code>LinkedHashMap.java</code>) làm thế này:</p>
<pre><code class="language-java">public V get(Object key) {
    Node&lt;K,V&gt; e;
    if ((e = getNode(key)) == null)
        return null;
    if (accessOrder)
        afterNodeAccess(e);
    return e.value;
}</code></pre>
<p>Còn <code>afterNodeAccess</code> nối lại danh sách đôi để đưa nút xuống cuối, rồi <code>++modCount</code>. Kiểm bằng mắt:</p>
<pre><code class="language-java">import java.util.*;

class GetIsAWrite {
    public static void main(String[] args) {
        var lru = new LinkedHashMap&lt;String, String&gt;(16, 0.75f, true);  // true = xếp theo lần truy cập
        lru.put("a", "1"); lru.put("b", "2"); lru.put("c", "3");
        System.out.println("before get: " + lru.keySet());
        lru.get("a");
        System.out.println("after get : " + lru.keySet());
        try {
            for (String k : lru.keySet()) lru.get("b");   // chỉ đọc, một luồng
        } catch (ConcurrentModificationException e) {
            System.out.println("get during iteration -&gt; " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">before get: [a, b, c]
after get : [b, c, a]
get during iteration -&gt; ConcurrentModificationException</div>
<p>Chỉ một luồng, chỉ đọc, mà vẫn ra <code>ConcurrentModificationException</code>. Vì vậy đừng cho <code>GET</code> chạy dưới khoá đọc của <code>ReentrantReadWriteLock</code> nếu nó sửa thứ tự LRU: nhiều luồng giữ khoá đọc cùng lúc sẽ cùng sửa danh sách.</p>
<p>Muốn nhanh hơn, nhiều bạn chia kho thành nhiều mảnh (shard), mỗi mảnh một LRU, như <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-6-lab">mốc 8</a>. Khi đó LRU chỉ còn <strong>gần đúng</strong>:</p>
<pre><code class="language-java">import java.util.*;

class ShardedLru {
    static LinkedHashMap&lt;Integer, String&gt; lru(int cap) {
        return new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry&lt;Integer, String&gt; e) { return size() &gt; cap; }
        };
    }
    public static void main(String[] args) {
        var global = lru(4);
        var shards = List.of(lru(2), lru(2));        // cùng tổng sức chứa, chia theo khoá % 2
        for (int k : new int[] {1, 2, 4, 6}) {
            global.put(k, "v");
            shards.get(k % 2).put(k, "v");
        }
        System.out.println("global LRU : " + global.keySet());
        System.out.println("2 shards   : " + shards.get(0).keySet() + " + " + shards.get(1).keySet());
    }
}</code></pre>
<div class="out">global LRU : [1, 2, 4, 6]
2 shards   : [4, 6] + [1]</div>
<p>Cùng tổng sức chứa 4, bản chia mảnh đã đuổi khoá 2 trong khi mảnh kia còn trống chỗ. Đề cho phép LRU gần đúng, với hai điều kiện: README nói rõ, và có tuỳ chọn <code>--shards 1</code> cho LRU chính xác để kiểm.</p>

<h3>Lưu đĩa: OK nghĩa là đã hứa điều gì</h3>
<p>AOF ghi từng thay đổi; snapshot chụp cả kho để AOF không dài mãi. Cách ghi snapshot nguyên tử (ghi tệp tạm, ép đĩa, đổi tên) và số thứ tự chống phát lại trùng đã làm ở mốc 5. Đề này thêm ba yêu cầu.</p>
<p><strong>1. Chọn mức bền</strong> bằng <code>--fsync</code>. <code>FileChannel.force</code> yêu cầu hệ điều hành đẩy dữ liệu xuống thiết bị lưu.</p>
<table><thead><tr><th>Chế độ</th><th>Khi nào ép đĩa</th><th>Tiến trình bị kill -9</th><th>Mất điện</th></tr></thead><tbody>
<tr><td><code>always</code></td><td>trước khi trả OK</td><td>còn các lệnh đã OK</td><td>còn các lệnh đã OK (nếu thiết bị làm đúng lời hứa)</td></tr>
<tr><td><code>everysec</code></td><td>mỗi giây một lần</td><td>còn, nếu đã <code>write</code> xuống hệ điều hành trước khi OK</td><td>có thể mất khoảng một giây cuối</td></tr>
<tr><td><code>no</code></td><td>để hệ điều hành tự lo</td><td>còn, với cùng điều kiện trên</td><td>có thể mất nhiều hơn, không hứa</td></tr>
</tbody></table>
<p>Chú ý: nếu dữ liệu còn nằm trong bộ đệm của Java (ví dụ <code>BufferedWriter</code> chưa <code>flush</code>), <code>kill -9</code> làm mất luôn. Xem thêm <a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">cách Redis cân độ bền</a>.</p>
<p><strong>2. Ghi kết quả, không ghi ý định. 3. Chịu được đuôi cụt.</strong> Thử bước 3:</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

class AofReplay {
    public static void main(String[] args) throws Exception {
        long written = 1_000_000;          // giờ (ms) lúc client gửi EXPIRE otp 60
        long restart = written + 45_000;   // server khởi động lại sau 45 giây

        long relative = restart + 60_000;  // log ghi "EXPIRE otp 60": phát lại là đếm từ đầu
        long absolute = written + 60_000;  // log ghi "hết hạn lúc 1060000"
        System.out.println("relative log: seconds left after restart = " + (relative - restart) / 1000);
        System.out.println("absolute log: seconds left after restart = " + (absolute - restart) / 1000);

        // mất điện giữa bản ghi cuối: giá trị thật là 250000
        Path aof = Files.createTempFile("ct", ".aof");
        Files.writeString(aof, "1 PUT price 0 100000&#92;n2 PUT price 0 25");
        System.out.println("readAllLines: " + Files.readAllLines(aof));

        String all = Files.readString(aof, StandardCharsets.UTF_8);
        int end = all.lastIndexOf('&#92;n') + 1;          // chỉ lấy bản ghi đủ dòng
        System.out.println("complete    : " + all.substring(0, end).lines().toList());
        System.out.println("dropped tail: &#92;"" + all.substring(end) + "&#92;"");
        Files.delete(aof);
    }
}</code></pre>
<div class="out">relative log: seconds left after restart = 60
absolute log: seconds left after restart = 15
readAllLines: [1 PUT price 0 100000, 2 PUT price 0 25]
complete    : [1 PUT price 0 100000]
dropped tail: "2 PUT price 0 25"</div>
<p>Nếu nhật ký ghi <code>EXPIRE otp 60</code>, mỗi lần khởi động lại là mã OTP được "sống thêm" từ đầu. Hãy ghi mốc giờ tuyệt đối. Còn dòng cuối bị cụt, <code>readAllLines</code> vẫn trả nó như một dòng bình thường: giá 250000 biến thành 25 mà không ai báo lỗi. Quy tắc: <strong>bản ghi chỉ hợp lệ khi có <code>&#92;n</code> ở cuối</strong>. Đuôi cụt thì cắt bỏ và ghi một dòng cảnh báo. Hỏng ở <em>giữa</em> tệp thì dừng khởi động và báo lỗi, đừng lặng lẽ bỏ qua.</p>
<p>Định dạng gợi ý, mỗi bản ghi mang <strong>trạng thái cuối</strong> nên phát lại hai lần vẫn ra như một lần:</p>
<pre><code class="language-text">seq PUT key expireAtMillis value      (expireAtMillis = 0: không có hạn)
seq DEL key</code></pre>
<p><code>INCR</code>, <code>SET</code>, <code>EXPIRE</code> đều thành <code>PUT</code>; mục bị LRU đuổi thì ghi <code>DEL</code> để nó không "sống lại" sau khởi động. Thứ tự LRU sau khôi phục không bắt buộc giữ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận lệnh</span><span class="lz-d">Cắt đủ một dòng, kiểm cú pháp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vào vùng bảo vệ của khoá</span><span class="lz-d">Sửa bộ nhớ và xếp bản ghi AOF theo đúng thứ tự đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chờ mức bền</span><span class="lz-d">Với always: chờ force xong.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trả OK</span><span class="lz-d">Từ đây client được quyền tin.</span></div>
</div>
<p>Lưu ý với <code>always</code>: kết nối khác có thể đọc thấy giá trị mới trước khi nó kịp xuống đĩa. Hoặc bạn chặn điều đó, hoặc ghi rõ trong README là chỉ người nhận <code>OK</code> mới được bảo đảm.</p>

<h3>Tắt máy chủ: đừng đặt hết hy vọng vào shutdown hook</h3>
<p>Shutdown hook là đoạn mã JVM chạy khi được yêu cầu tắt. Chương trình sau tự bật một JVM con rồi tắt nó bằng hai cách (lưu đúng tên <code>04-tat-may.java</code> vì nó tự gọi lại chính tệp này):</p>
<pre><code class="language-java">import java.io.*;
import java.nio.file.*;

class ShutdownDemo {
    public static void main(String[] args) throws Exception {
        if (args.length &gt; 0) {                       // tiến trình con: đóng vai "server"
            Path mark = Path.of(args[0]);
            Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
                try { Files.writeString(mark, "saved"); } catch (IOException e) { }
            }));
            System.out.println("ready");
            Thread.sleep(30_000);
            return;
        }
        for (boolean force : new boolean[] {false, true}) {
            Path mark = Files.createTempFile("ct", ".mark");
            String java = System.getProperty("java.home") + "/bin/java";
            Process p = new ProcessBuilder(java, "04-tat-may.java", mark.toString()).start();
            new BufferedReader(new InputStreamReader(p.getInputStream())).readLine(); // chờ dòng "ready"
            if (force) p.destroyForcibly(); else p.destroy();
            int code = p.waitFor();
            System.out.println((force ? "destroyForcibly()" : "destroy()        ")
                    + " exit=" + code + " hook wrote: &#92;"" + Files.readString(mark) + "&#92;"");
            Files.delete(mark);
        }
    }
}</code></pre>
<div class="out">destroy()         exit=143 hook wrote: "saved"
destroyForcibly() exit=137 hook wrote: ""</div>
<p>Trên máy soạn, <code>destroy()</code> gửi tín hiệu xin tắt (mã thoát 143 = 128 + SIGTERM 15) và hook chạy. <code>destroyForcibly()</code> giết ngay (137 = 128 + SIGKILL 9), hook không chạy. Yêu cầu: nhận SIGTERM thì ngừng nhận kết nối mới, chạy xong lệnh đang dở, ép AOF rồi thoát. Nhưng dữ liệu đã hứa <strong>không được phụ thuộc vào hook</strong>. Trong Docker, <code>docker stop</code> gửi SIGTERM trước, quá hạn chờ mới SIGKILL; hãy kiểm rằng tiến trình Java thật sự nhận được tín hiệu (dùng <code>CMD</code> dạng mảng).</p>

<h3>Số đo và chẩn đoán phải nộp</h3>
<table><thead><tr><th>Thứ phải có</th><th>Chấp nhận khi</th></tr></thead><tbody>
<tr><td><code>STATS</code></td><td>số đếm tăng đúng khi bạn cố tình tạo hit, miss, đuổi, hết hạn</td></tr>
<tr><td>Bảng độ trễ p50, p95, p99, max và thông lượng</td><td>tải theo lịch cố định, có làm nóng, ít nhất 3 lần chạy (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">mốc 12</a>)</td></tr>
<tr><td>Môi trường đo</td><td>bản JDK, máy, số lõi, cờ JVM, chế độ fsync, lệnh đầy đủ</td></tr>
<tr><td>Một bản ghi JFR (Java Flight Recorder — hộp đen của JVM)</td><td>kèm lệnh <code>jfr summary</code> và một nhận xét có dẫn sự kiện</td></tr>
<tr><td>Một thread dump lúc đang có tải</td><td>luồng có tên đọc được; chỉ ra được luồng nào đang chờ gì (cách làm ở ngay dưới)</td></tr>
</tbody></table>
<p>Đề <strong>không đặt ngưỡng tốc độ</strong>: máy mỗi người khác nhau. Điểm nằm ở cách đo và cách giải thích. Mỗi con số trong báo cáo phải trỏ được về tệp output, như bộ kiểm ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">mốc 13</a>.</p>
<p>Một bất ngờ khi chẩn đoán server dùng virtual thread (luồng ảo). Chạy server khung (mã ở mục dưới), cho một client nối vào rồi im lặng bằng <code>10-nhin-luong.java</code>:</p>
<pre><code class="language-java">import java.net.*;

class IdleClient {                       // mở một kết nối rồi im lặng 20 giây
    public static void main(String[] args) throws Exception {
        try (var s = new Socket("127.0.0.1", Integer.parseInt(args[0]))) {
            Thread.sleep(20_000);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-khung.java 18863            # terminal 1
java 10-nhin-luong.java 18863       # terminal 2
jps -l                              # terminal 3: tìm pid của server
jcmd &lt;pid&gt; Thread.print
jcmd &lt;pid&gt; Thread.dump_to_file -overwrite dump.txt</code></pre>
<p>Đếm số dòng nhắc tới <code>CtCacheStarter.serve</code> trong hai kết quả (trích dòng đếm và vài dòng ngăn xếp):</p>
<div class="out">Thread.print, lines mentioning CtCacheStarter.serve: 0
dump_to_file, lines mentioning CtCacheStarter.serve: 1
…
      java.base/java.io.BufferedReader.readLine(BufferedReader.java:436)
      CtCacheStarter.serve(06-khung.java:25)
      CtCacheStarter.lambda$main$0(06-khung.java:38)
      java.base/java.util.concurrent.ThreadPerTaskExecutor$TaskRunner.run(ThreadPerTaskExecutor.java:314)
      java.base/java.lang.VirtualThread.run(VirtualThread.java:329)</div>
<p>Ở lần chạy này, <code>Thread.print</code> (kiểu dump quen thuộc) không thấy luồng ảo đang chờ client; <code>Thread.dump_to_file</code> thì thấy (JEP 444). Dùng Selector hay pool luồng thường đều được, nhưng báo cáo phải dùng đúng công cụ cho mô hình bạn chọn.</p>
<p><strong>Đặt tên cho luồng ảo.</strong> Luồng do <code>Executors.newVirtualThreadPerTaskExecutor()</code> tạo ra (như server khung) không có tên, nên trong dump bạn không biết luồng nào làm việc gì. Thay bằng một factory có tên:</p>
<pre><code class="language-java">ThreadFactory factory = Thread.ofVirtual().name("conn-", 0).factory();   <span class="tok-comment">// conn-0, conn-1, ...</span>
ExecutorService pool = Executors.newThreadPerTaskExecutor(factory);</code></pre>
<p>Sửa đúng một dòng đó trong server khung rồi chạy lại thí nghiệm, đầu mục của luồng trong <code>dump.txt</code> trông thế này (trích):</p>
<div class="out">#28 "conn-0" virtual
      …
      java.base/sun.nio.ch.NioSocketImpl.park(NioSocketImpl.java:201)
      java.base/sun.nio.ch.NioSocketImpl.implRead(NioSocketImpl.java:309)
      …
      java.base/java.io.BufferedReader.readLine(BufferedReader.java:436)</div>
<p><strong>Đọc "đang chờ gì".</strong> Với JDK 21, dump này không in trạng thái luồng (<code>RUNNABLE</code>, <code>WAITING</code>…) hay thông tin khoá. Bạn phải suy ra từ các khung ngăn xếp: đọc từ trên xuống, bỏ qua các khung <code>park</code> chung, tìm khung nói lên việc đang làm.</p>
<table><thead><tr><th>Thấy trong ngăn xếp</th><th>Suy ra</th></tr></thead><tbody>
<tr><td><code>NioSocketImpl.park</code> nằm trên <code>NioSocketImpl.implRead</code></td><td>đang chờ client gửi thêm (chờ đọc socket)</td></tr>
<tr><td><code>NioSocketImpl.park</code> nằm trên <code>NioSocketImpl.implWrite</code></td><td>đang chờ ghi: client đọc chậm</td></tr>
<tr><td><code>ReentrantLock.lock</code> hoặc <code>AbstractQueuedSynchronizer.acquire</code></td><td>đang chờ một khoá; khung mã của bạn ngay dưới cho biết khoá nào</td></tr>
<tr><td><code>FileChannelImpl.force</code></td><td>đang chờ đĩa</td></tr>
</tbody></table>
<p>Riêng luồng kẹt ở cửa <code>synchronized</code> có thể chỉ hiện khung trên cùng là chính phương thức của bạn, không có dòng nào nói "đang chờ monitor": hãy đối chiếu với mã.</p>

<h3>Server khung và chương trình chấm: bắt đầu từ chỗ đỏ</h3>
<p>Đây là điểm xuất phát <code>06-khung.java</code>: chỉ có <code>PING</code>, <code>SET</code>, <code>GET</code>, <code>DEL</code>, và cố ý còn lỗi.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/** CTCache khung: chỉ có PING, SET, GET, DEL. Phần còn lại của đặc tả là việc của bạn. */
class CtCacheStarter {
    static final Map&lt;String, String&gt; STORE = new ConcurrentHashMap&lt;&gt;();

    static String execute(String line) {
        String[] p = line.split("&#92;&#92;s+");
        return switch (p[0].toUpperCase()) {
            case "PING" -&gt; "PONG";
            case "SET" -&gt; { STORE.put(p[1], String.join(" ", Arrays.copyOfRange(p, 2, p.length))); yield "OK"; }
            case "GET" -&gt; STORE.containsKey(p[1]) ? "VALUE " + STORE.get(p[1]) : "NIL";
            case "DEL" -&gt; STORE.remove(p[1]) != null ? "INT 1" : "INT 0";
            default -&gt; "ERR UNKNOWN_COMMAND";
        };
    }
    static void serve(Socket s) {
        try (s;
             var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintStream(s.getOutputStream(), true, StandardCharsets.UTF_8)) {
            for (String line; (line = in.readLine()) != null; )
                out.print(execute(line) + "&#92;n");
        } catch (IOException e) {
            System.err.println("connection: " + e.getMessage());
        }
    }
    public static void main(String[] args) throws IOException {
        int port = args.length &gt; 0 ? Integer.parseInt(args[0]) : 18861;
        try (var server = new ServerSocket(port, 50, InetAddress.getLoopbackAddress());
             var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            System.out.println("CTCache starter on 127.0.0.1:" + port);
            while (true) {
                Socket s = server.accept();
                pool.execute(() -&gt; serve(s));
            }
        }
    }
}</code></pre>
<p>Và đây là chương trình chấm <code>07-cham.java</code>. Nó là một phần của đề: server của bạn chưa đạt đề khi nó còn đỏ; xanh hết mới là điều kiện cần.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

/** Chấm hộp đen: nói chuyện với server đang chạy ở 127.0.0.1, không biết gì về mã của nó. */
class CtCacheCheck {
    static int port, pass, fail;

    static final class Client implements AutoCloseable {
        final Socket s = new Socket();
        final InputStream in;
        Client() throws IOException {
            s.connect(new InetSocketAddress("127.0.0.1", port), 2000);
            s.setSoTimeout(3000);                       // server im lặng là trượt, không được treo
            s.setTcpNoDelay(true);
            in = new BufferedInputStream(s.getInputStream());
        }
        void send(byte[] b) throws IOException { s.getOutputStream().write(b); s.getOutputStream().flush(); }
        String read() throws IOException {
            var buf = new ByteArrayOutputStream();
            for (int c; (c = in.read()) != '&#92;n'; ) {
                if (c &lt; 0) return "&lt;closed&gt;";
                buf.write(c);
            }
            return buf.toString(StandardCharsets.UTF_8);
        }
        String ask(String cmd) throws IOException {
            send((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
            return read();
        }
        public void close() throws IOException { s.close(); }
    }
    interface Test { boolean run(Client c) throws Exception; }

    static void check(String name, Test t) {
        boolean ok;
        try (var c = new Client()) { ok = t.run(c); }    // mỗi phép thử một kết nối mới
        catch (Exception e) { ok = false; }
        if (ok) pass++; else fail++;
        System.out.println((ok ? "PASS " : "FAIL ") + name);
    }
    static boolean eq(Client c, String cmd, String want) throws IOException { return c.ask(cmd).equals(want); }

    public static void main(String[] args) throws Exception {
        port = Integer.parseInt(args[0]);
        if (args.length &gt; 1) afterRestart(); else online();
        System.out.println("passed=" + pass + " failed=" + fail);
        System.exit(fail == 0 ? 0 : 1);
    }

    static void online() {
        check("ping", c -&gt; eq(c, "PING", "PONG"));
        check("set-get-del", c -&gt; eq(c, "SET a 1", "OK") &amp;&amp; eq(c, "GET a", "VALUE 1")
                &amp;&amp; eq(c, "DEL a", "INT 1") &amp;&amp; eq(c, "DEL a", "INT 0") &amp;&amp; eq(c, "GET a", "NIL"));
        check("value-keeps-spaces", c -&gt; eq(c, "SET g xin   chao", "OK") &amp;&amp; eq(c, "GET g", "VALUE xin   chao"));
        check("command-any-case", c -&gt; eq(c, "ping", "PONG"));
        check("missing-argument", c -&gt; c.ask("SET onlykey").startsWith("ERR SYNTAX") &amp;&amp; eq(c, "PING", "PONG"));
        check("tcp-split-and-glued", c -&gt; {
            byte[] b = "SET n Cường&#92;nGET n&#92;n".getBytes(StandardCharsets.UTF_8);
            int cut = "SET n C".length() + 1;           // cắt giữa một ký tự UTF-8
            c.send(java.util.Arrays.copyOfRange(b, 0, cut));
            Thread.sleep(100);
            c.send(java.util.Arrays.copyOfRange(b, cut, b.length));
            return c.read().equals("OK") &amp;&amp; c.read().equals("VALUE Cường");
        });
        check("line-too-long", c -&gt; c.ask("SET big " + "x".repeat(5000)).startsWith("ERR TOO_LONG"));
        check("incr", c -&gt; c.ask("DEL i").startsWith("INT ") &amp;&amp; eq(c, "INCR i", "INT 1")
                &amp;&amp; eq(c, "INCRBY i 41", "INT 42") &amp;&amp; eq(c, "GET i", "VALUE 42"));
        check("incr-errors", c -&gt; eq(c, "SET w abc", "OK") &amp;&amp; c.ask("INCR w").startsWith("ERR NOT_INTEGER")
                &amp;&amp; eq(c, "SET m " + Long.MAX_VALUE, "OK") &amp;&amp; c.ask("INCR m").startsWith("ERR OVERFLOW")
                &amp;&amp; eq(c, "GET m", "VALUE " + Long.MAX_VALUE));
        check("incr-8-clients-x-500", c -&gt; {
            c.ask("DEL total");
            try (var pool = Executors.newFixedThreadPool(8)) {
                for (int t = 0; t &lt; 8; t++) pool.submit(() -&gt; {
                    try (var w = new Client()) { for (int i = 0; i &lt; 500; i++) w.ask("INCR total"); }
                    return null;
                });
            }
            return eq(c, "GET total", "VALUE 4000");
        });
        check("expire-ttl", c -&gt; eq(c, "SET t v", "OK") &amp;&amp; eq(c, "TTL t", "INT -1")
                &amp;&amp; eq(c, "TTL nothing", "INT -2") &amp;&amp; eq(c, "EXPIRE nothing 5", "INT 0")
                &amp;&amp; eq(c, "EXPIRE t 100", "INT 1") &amp;&amp; c.ask("TTL t").matches("INT (99|100)")
                &amp;&amp; eq(c, "SET t v2", "OK") &amp;&amp; eq(c, "TTL t", "INT -1"));
        check("incr-keeps-ttl", c -&gt; eq(c, "SET k 5", "OK") &amp;&amp; eq(c, "EXPIRE k 100", "INT 1")
                &amp;&amp; eq(c, "INCR k", "INT 6") &amp;&amp; c.ask("TTL k").matches("INT (99|100)"));
        check("expired-is-gone", c -&gt; {
            c.ask("SET short v"); c.ask("EXPIRE short 1");
            Thread.sleep(1500);
            return eq(c, "GET short", "NIL") &amp;&amp; eq(c, "TTL short", "INT -2");
        });
        check("expired-removed-without-read", c -&gt; {
            String before = c.ask("SIZE");
            c.ask("SET ghost v"); c.ask("EXPIRE ghost 1");
            Thread.sleep(2500);                          // không ai chạm vào "ghost"
            return before.startsWith("INT ") &amp;&amp; eq(c, "SIZE", before);
        });
        check("lru-100", c -&gt; {                          // server chạy với --max-entries 100
            for (int i = 0; i &lt; 100; i++) c.ask("SET lru" + i + " v");
            c.ask("GET lru0");                           // lru0 thành mục mới dùng nhất
            c.ask("SET lru100 v");                       // nên lru1 phải bị đuổi
            return eq(c, "GET lru0", "VALUE v") &amp;&amp; eq(c, "GET lru1", "NIL") &amp;&amp; eq(c, "SIZE", "INT 100");
        });
        check("stats", c -&gt; {
            String s = c.ask("STATS");
            return s.startsWith("STATS ") &amp;&amp; s.contains("hits=") &amp;&amp; s.contains("misses=")
                    &amp;&amp; s.contains("evictions=") &amp;&amp; s.contains("expired=");
        });
        check("prepare-restart", c -&gt; eq(c, "SET keep still here", "OK") &amp;&amp; eq(c, "SET gone v", "OK")
                &amp;&amp; eq(c, "DEL gone", "INT 1") &amp;&amp; eq(c, "SET counter 41", "OK") &amp;&amp; eq(c, "INCR counter", "INT 42")
                &amp;&amp; eq(c, "SET session s1", "OK") &amp;&amp; eq(c, "EXPIRE session 600", "INT 1"));
    }

    static void afterRestart() {
        check("value-survives", c -&gt; eq(c, "GET keep", "VALUE still here"));
        check("delete-survives", c -&gt; eq(c, "GET gone", "NIL"));
        check("counter-not-doubled", c -&gt; eq(c, "GET counter", "VALUE 42"));
        check("ttl-not-reset", c -&gt; {
            String r = c.ask("TTL session");             // chờ &gt;= 2 giây trước lượt này
            return r.startsWith("INT ") &amp;&amp; Long.parseLong(r.substring(4)) &gt; 0
                    &amp;&amp; Long.parseLong(r.substring(4)) &lt;= 598;
        });
    }
}</code></pre>
<pre><code class="language-bash">java 06-khung.java 18861      # terminal 1
java 07-cham.java 18861       # terminal 2</code></pre>
<div class="out">PASS ping
PASS set-get-del
FAIL value-keeps-spaces
PASS command-any-case
FAIL missing-argument
PASS tcp-split-and-glued
FAIL line-too-long
FAIL incr
FAIL incr-errors
FAIL incr-8-clients-x-500
FAIL expire-ttl
FAIL incr-keeps-ttl
FAIL expired-is-gone
FAIL expired-removed-without-read
FAIL lru-100
FAIL stats
FAIL prepare-restart
passed=4 failed=13</div>
<p>4 xanh, 13 đỏ là đúng như dự kiến. Một chi tiết đáng nghĩ: <code>tcp-split-and-glued</code> đã xanh nhờ <code>BufferedReader.readLine</code> gom byte giúp. Nhưng <code>readLine</code> không có trần độ dài, nên <code>line-too-long</code> đỏ: một client gửi mãi không xuống dòng sẽ làm bộ đệm phình theo.</p>
<p>Khi chấm bản của bạn, chạy <strong>hai lượt</strong>:</p>
<pre><code class="language-bash">java 07-cham.java 18861                  # server chạy với --max-entries 100 --shards 1, thư mục dữ liệu trống
<span class="tok-comment"># tắt server, bật lại với cùng thư mục dữ liệu, chờ ít nhất 2 giây</span>
java 07-cham.java 18861 after-restart</code></pre>
<p>Chương trình chấm đã được thử trên một bản đối chứng riêng (không phát kèm), để chắc rằng mọi dòng đều đạt được:</p>
<div class="out">PASS ping
PASS set-get-del
PASS value-keeps-spaces
PASS command-any-case
PASS missing-argument
PASS tcp-split-and-glued
PASS line-too-long
PASS incr
PASS incr-errors
PASS incr-8-clients-x-500
PASS expire-ttl
PASS incr-keeps-ttl
PASS expired-is-gone
PASS expired-removed-without-read
PASS lru-100
PASS stats
PASS prepare-restart
passed=17 failed=0</div>
<div class="out">PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0</div>
<p>Chương trình chấm <em>không</em> kiểm được, nên 17/17 và 4/4 <strong>không</strong> có nghĩa là đã phủ hết bảng lệnh:</p>
<ul>
<li>lệnh <code>SAVE</code> (chương trình không hề gửi lệnh này);</li>
<li>các tuỳ chọn <code>--fsync</code> và <code>--shards</code> (nó chỉ giả định bạn chạy <code>--shards 1</code>);</li>
<li>tắt gọn khi nhận SIGTERM;</li>
<li>giới hạn số kết nối, hạn chờ client im lặng, client đọc chậm;</li>
<li>tham số số sai hoặc tràn của <code>EXPIRE</code>, <code>INCRBY</code>;</li>
<li>mất điện, đuôi AOF cụt, thứ tự nhật ký, rò rỉ bộ nhớ, race hiếm gặp.</li>
</ul>
<p>Xanh hết là điều kiện cần, chưa đủ.</p>
<p><strong><code>SAVE</code> được người chấm tính ở nhóm D, mục "snapshot nguyên tử, không phát lại trùng".</strong> Kiểm tay:</p>
<ol>
<li><code>SET a 1</code>, <code>INCR n</code>, rồi <code>SAVE</code>: phải nhận <code>OK</code>, thư mục dữ liệu có tệp snapshot và không còn tệp tạm.</li>
<li>Gửi thêm <code>INCR n</code> và <code>SET b 2</code>, <code>kill -9</code>, bật lại: <code>a</code> là 1, <code>b</code> là 2, <code>n</code> là 2 (không phải 3, tức không phát lại trùng).</li>
<li>Nạp nhiều khoá (đặt <code>--max-entries</code> lớn), gửi <code>SAVE</code> và <code>kill -9</code> khi chưa nhận <code>OK</code>, bật lại: không mất khoá nào đã được trả <code>OK</code>, dù snapshot cũ hay mới được dùng.</li>
</ol>
<p>Các mục còn lại cũng tự thử được: chạy với <code>--max-clients 2</code> rồi mở kết nối thứ ba; chạy với <code>--idle-timeout 2</code> rồi im lặng; <code>kill &lt;pid&gt;</code> (SIGTERM) khi đang có tải rồi bật lại và đối chiếu dữ liệu.</p>

<h3>Rubric 100 điểm</h3>
<table><thead><tr><th>Nhóm</th><th>Tự động (dòng PASS)</th><th>Người chấm</th><th>Tổng</th></tr></thead><tbody>
<tr><td>A. Giao thức và lệnh cơ bản</td><td>14 = 7 dòng đầu × 2</td><td>6: chỉ nghe 127.0.0.1; giới hạn số kết nối; có hạn chờ cho client im lặng; client đọc chậm không làm nghẽn người khác</td><td>20</td></tr>
<tr><td>B. Bộ đếm và đồng thời</td><td>12 = incr, incr-errors, incr-8-clients × 4</td><td>8: tài liệu nói khoá nào bảo vệ bất biến nào; thứ tự AOF đúng; bài stress chạy lặp (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">mốc 10</a>)</td><td>20</td></tr>
<tr><td>C. TTL và LRU</td><td>10 = 5 dòng × 2</td><td>5: giải thích đồng hồ, cách dọn, LRU chính xác hay gần đúng</td><td>15</td></tr>
<tr><td>D. Lưu đĩa và khôi phục</td><td>8 = 4 dòng sau khởi động lại × 2</td><td>12: kill -9 giữa lúc ghi (4); đuôi cụt và hỏng giữa tệp (4); snapshot nguyên tử qua <code>SAVE</code>, không phát lại trùng (4)</td><td>20</td></tr>
<tr><td>E. Số đo và chẩn đoán</td><td>2 = stats</td><td>13: bảng độ trễ và môi trường (6); JFR (4); thread dump (3)</td><td>15</td></tr>
<tr><td>F. Kỹ nghệ</td><td>—</td><td>10: README chạy được từ máy sạch (3); tắt gọn (3); test tự viết (2); lịch sử git có ý nghĩa (2)</td><td>10</td></tr>
</tbody></table>
<p>Ngưỡng của khoá này: <strong>đạt từ 70 điểm</strong>. Ba lỗi sau là không đạt dù tổng bao nhiêu: server không khởi động được theo README; số đo không do mình chạy; nghe ở mọi địa chỉ mà không có xác thực.</p>
<div class="callout danger"><p>CTCache không có mật khẩu. Ai nối tới được cổng là đọc, sửa, xoá được mọi thứ. Đừng đưa nó ra Internet. Khi chạy trên VPS bằng Docker, nhớ rằng công bố cổng kiểu <code>-p 18861:18861</code> mở trên mọi địa chỉ của máy và quy tắc của Docker có thể đi vòng qua tường lửa <code>ufw</code>; dùng <code>-p 127.0.0.1:18861:18861</code>. Trong container, muốn cổng công bố tới được server thì server phải nghe trên địa chỉ của container: làm thành tuỳ chọn, mặc định vẫn là 127.0.0.1, và ghi rõ trong README.</p></div>

<h3>Mốc nộp</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">M1 · tuần 1 · Giao thức</div><div class="lz-nsub">7 dòng nhóm A xanh; docs/protocol.md; tag git m1</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">M2 · tuần 2 · Kho dữ liệu</div><div class="lz-nsub">nhóm B, C và stats xanh khi chạy 5 lần liên tiếp; docs/concurrency.md; tag m2</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">M3 · tuần 3 · Lưu đĩa</div><div class="lz-nsub">toàn bộ hai lượt chấm xanh; biên bản thử kill -9 và đuôi cụt; tag m3</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">M4 · tuần 4 · Số đo và báo cáo</div><div class="lz-nsub">docs/performance.md, tệp JFR, thread dump, báo cáo một trang; tag m4; sang bài 14.3</div></div></div>
</div>
<p>Bốn tuần là nhịp gợi ý. Bận OJT thì giãn ra, nhưng giữ thứ tự: giao thức trước, tối ưu sau cùng.</p>
<p><strong>Bạn đăng ký đề tài khác ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>?</strong> Giữ sáu nhóm điểm và 100 điểm, thay hành vi cụ thể, và viết bộ chấm hộp đen của riêng bạn trước khi viết server:</p>
<table><thead><tr><th>Đề tài</th><th>Nhóm B (đồng thời)</th><th>Nhóm C (hạn và giới hạn)</th><th>Nhóm D (đĩa)</th></tr></thead><tbody>
<tr><td>Hàng đợi việc bền</td><td>một việc không giao cho hai worker cùng lúc</td><td>hạn xử lý, thử lại, giới hạn hàng đợi</td><td>việc đã nhận OK không mất</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>không cho qua quá hạn mức khi gọi đồng thời</td><td>nạp lại token, bỏ khoá lâu không dùng</td><td>khôi phục trạng thái hạn mức</td></tr>
<tr><td>Máy chủ chat</td><td>thứ tự tin trong một phòng</td><td>client chậm, giới hạn lịch sử</td><td>lịch sử phòng</td></tr>
<tr><td>Phân tích log</td><td>đọc song song cho kết quả bằng đọc tuần tự</td><td>giới hạn bộ nhớ với tệp lớn</td><td>chạy tiếp từ chỗ dừng</td></tr>
<tr><td>Tự chọn</td><td colspan="3">nêu một bất biến đồng thời, một giới hạn tài nguyên, một lời hứa bền</td></tr>
</tbody></table>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Viết trước, mã sau:</strong> một tài liệu thiết kế ngắn, đồng đội góp ý khi sửa còn rẻ. Quyết định lớn ghi kèm phương án đã bỏ (ADR — architecture decision record, biên bản quyết định kiến trúc).</li>
<li><strong>Hợp đồng kiểm được:</strong> test hộp đen chạy trong CI; đổi giao thức mà làm đỏ test là đổi phá vỡ, phải có phiên bản mới.</li>
<li><strong>Review mã đa luồng</strong> hỏi: bất biến nào, ai bảo vệ, có làm I/O trong khi giữ khoá không.</li>
<li><strong>Vận hành:</strong> giới hạn tài nguyên có cấu hình; có số đếm để cảnh báo; có quy trình khôi phục đã diễn tập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 · (Fresher) "Server của em phân biệt khoá không tồn tại với giá trị rỗng thế nào?"</strong><br>Trả lời mẫu: mỗi trả lời bắt đầu bằng nhãn kiểu: <code>VALUE</code> hoặc <code>NIL</code>. Đào sâu "vì sao": "Sao không chọn một chuỗi đặc biệt?" — vì chuỗi nào người dùng cũng lưu được. Lỗi hay gặp: "chắc không ai lưu chuỗi đó đâu".</p>
<p><strong>2 · (1–2 năm) "Đã dùng ConcurrentHashMap, sao INCR vẫn có thể mất số?"</strong><br>Trả lời mẫu: an toàn từng lời gọi, không an toàn cho chuỗi get rồi put; dùng <code>compute</code> hoặc <code>merge</code>. Đào sâu: "Vì sao không ghi đĩa ngay trong <code>compute</code>?" — hàm trong <code>compute</code> chạy khi đang giữ khoá của bin; làm I/O chậm ở đó khiến lệnh khác rơi cùng bin phải chờ. Lỗi hay gặp: "thêm <code>volatile</code>".</p>
<p><strong>3 · (1–2 năm) "kill -9 server thì mất gì? Rút điện thì mất gì?"</strong><br>Trả lời mẫu: kill -9 mất phần còn trong bộ đệm của tiến trình; phần đã <code>write</code> vẫn ở bộ nhớ đệm trang của hệ điều hành. Rút điện mất cả phần chưa <code>force</code>. Đào sâu: "Vì sao không luôn dùng always?" — mỗi lần ép đĩa tốn thời gian; có thể gom nhiều lệnh vào một lần ép (group commit). Lỗi hay gặp: coi <code>flush()</code> là đã xuống đĩa.</p>
<p><strong>4 · (3–4 năm) "AOF của em ghi lệnh hay ghi kết quả?"</strong><br>Trả lời mẫu: ghi trạng thái cuối với mốc hết hạn tuyệt đối, nên phát lại nhiều lần vẫn đúng. Đào sâu: "Vì sao không ghi <code>INCR k</code>?" — phát lại trùng sẽ cộng hai lần, phải dựa hoàn toàn vào số thứ tự. Lỗi hay gặp: quên rằng thời gian tương đối đổi nghĩa khi phát lại.</p>
<p><strong>5 · (3–4 năm) "Làm sao biết thứ tự trong nhật ký khớp thứ tự trong bộ nhớ?"</strong><br>Trả lời mẫu: cấp số thứ tự và xếp hàng ghi trong cùng vùng bảo vệ với lần sửa. Đào sâu: "Vì sao test thường không bắt được?" — lệch chỉ lộ khi hai luồng đan xen đúng lúc <em>và</em> sau đó khởi động lại. Lỗi hay gặp: "ghi file có <code>synchronized</code> rồi" — khoá riêng cho tệp không buộc hai thứ tự giống nhau.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục dự án, chép <code>06-khung.java</code> và <code>07-cham.java</code>. Trước khi chạy, đoán trên giấy dòng nào PASS.</li>
<li>Chạy hai tệp trên hai terminal, so với dự đoán.</li>
<li>Sửa <code>06-khung.java</code> để <code>value-keeps-spaces</code> và <code>missing-argument</code> xanh (gợi ý: output của <code>01-giao-thuc.java</code>).</li>
<li>Viết <code>docs/protocol.md</code>: chép bảng lệnh và thêm câu trả lời của bạn cho một chỗ đề chưa nói: <code>SET k</code> với giá trị rỗng (có dấu cách sau khoá) thì sao?</li>
<li>Chạy <code>03-aof.java</code>, đổi dòng cụt thành dòng có <code>&#92;n</code> và giải thích vì sao lúc đó chương trình không còn cách nào biết là thiếu.</li>
</ol><p><strong>Đạt khi:</strong> chương trình chấm in ít nhất <code>passed=6</code>, <code>value-keeps-spaces</code> và <code>missing-argument</code> là PASS, và <code>docs/protocol.md</code> đã commit.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Specification (đặc tả)</span><span class="v">mô tả hành vi bắt buộc nhìn từ bên ngoài.</span></div>
<div class="kv"><span class="k">Protocol (giao thức)</span><span class="v">luật viết và đọc thông điệp giữa client và server.</span></div>
<div class="kv"><span class="k">Linearizability (tuyến tính hoá)</span><span class="v">mỗi thao tác như xảy ra trọn vẹn tại một thời điểm.</span></div>
<div class="kv"><span class="k">TTL (thời gian sống)</span><span class="v">khoá tự mất hiệu lực sau khoảng thời gian này.</span></div>
<div class="kv"><span class="k">LRU (bỏ mục lâu không dùng nhất)</span><span class="v">cách chọn mục để đuổi khi đầy.</span></div>
<div class="kv"><span class="k">fsync / force (ép xuống đĩa)</span><span class="v">yêu cầu dữ liệu rời bộ đệm hệ điều hành xuống thiết bị.</span></div>
<div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">điểm gắn với bằng chứng kiểm được.</span></div>
<div class="kv"><span class="k">Black-box test (kiểm hộp đen)</span><span class="v">kiểm qua giao diện bên ngoài, không đọc mã.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Giao thức một dòng một lệnh, trả lời có nhãn kiểu, có trần độ dài.</li>
<li>Từng lời gọi an toàn chưa đủ: cả lệnh phải nguyên tử, và nhật ký phải cùng thứ tự với bộ nhớ.</li>
<li>Với LRU, đọc cũng là ghi; chia mảnh thì LRU chỉ gần đúng và phải nói ra.</li>
<li>AOF ghi trạng thái cuối, thời gian tuyệt đối, và chỉ tin bản ghi đã đủ dòng.</li>
<li>Shutdown hook không chạy khi bị SIGKILL, nên độ bền không được dựa vào nó.</li>
<li>Chương trình chấm xanh là điều kiện cần; rubric còn đòi bằng chứng.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Redis persistence — tài liệu chính thức</span><span class="lc-sub">Đọc để so cách một hệ thật cân giữa snapshot, AOF và các mức fsync.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc FileChannel (JDK 21)</span><span class="lc-sub">Đọc mục force để biết chính xác Java hứa gì khi ép dữ liệu xuống đĩa.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Docker: packet filtering and firewalls</span><span class="lc-sub">Vì sao cổng công bố có thể đi vòng qua tường lửa của máy.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.2 — Building CTCache step by step: architecture, reference implementation, benchmark and profiling|||14.2 — Dựng CTCache từng bước: kiến trúc, bản làm mẫu, đo tải và chẩn đoán",
      slug: "jvc-14-2-ctcache-lam-mau",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng bản làm mẫu CTCache theo từng tầng bằng Java thuần, chấm và cố ý phá nó, đo tải theo mô hình mở rồi đọc bản ghi JFR.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.2 · Building CTCache</span>
<h2>A good cache server is built layer by layer, and every layer needs a way to prove it is right</h2>
<p class="lead">Lesson 14.1 said what CTCache must do. This lesson builds a working reference implementation: split into layers, choose the data structure and the thread model, write to disk, then grade it, break it, load it and read the JFR (Java Flight Recorder, the JVM's black box) recording. Every output comes from a real run.</p>
<div class="callout warn"><p>Work on your own version at least up to milestone M2 of lesson 14.1 before reading the code. The reference is <strong>one</strong> solution, not the only one. If you copy and submit it, you will not be able to answer "why" at the defence.</p></div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-18-1-thiet-ke-capstone">Spring Boot 18.1</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a>: a capstone needs design before code, and an AOF (append-only file) is the diary used to rebuild data. There is no Spring and no Redis here: you write every layer yourself in plain Java.</p></div>
<p>Topics already taught in this course are only named and linked: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">the 14.1 specification</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">LRU with LinkedHashMap (3.3)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">ConcurrentHashMap (3.4)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Selector (5.3)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">virtual threads (10.2)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">measuring correctly (12.1)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">JFR (12.2)</a>.</p>

<h3>0. Step by step: setup and the route of this lesson</h3>
<p>Create an empty folder, put the files below into it under exactly these names, and run everything from inside that folder. JDK 21 is enough; no external libraries. <code>05-cham.java</code> is the checker <code>07-cham.java</code> from lesson 14.1, renamed.</p>
<table><thead><tr><th>File</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>01-lru-chon.java</code></td><td>Compares two ways to build LRU (least recently used eviction)</td></tr>
<tr><td><code>02-phuc-hoi-bay.java</code></td><td>Four traps in writing and recovery</td></tr>
<tr><td><code>03-luong.java</code></td><td>Counts threads under two models</td></tr>
<tr><td><code>04-server.java</code></td><td>The reference CTCache (six parts, pasted one after another into one file)</td></tr>
<tr><td><code>05-cham.java</code>, <code>09-cham.java</code></td><td>Black-box grading with automatic restart</td></tr>
<tr><td><code>07-crash.java</code></td><td>Breaks the server on purpose</td></tr>
<tr><td><code>06-load.java</code>, <code>08-bench.java</code></td><td>Load generator and the complete measurement run</td></tr>
<tr><td><code>10-doc-jfr.java</code></td><td>Reads the JFR recording</td></tr>
<tr><td><code>12-park.java</code></td><td>What JFR records when each kind of thread waits for a lock</td></tr>
</tbody></table>
<p>Ports 18861–18864 must be free. If the terminal cannot find <code>jfr</code>, call it by its full path in the JDK <code>bin</code> folder. All figures here were measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores); yours will differ.</p>

<h3>1. Architecture: network, command, storage and disk layers</h3>
<p><strong>Architecture</strong> here simply answers: "which job lives where, and who is allowed to know about whom". Think of a left-luggage counter: one person at the door takes the slip (network), one reads what the customer wants (commands), one keeps the lockers (store), one writes the ledger (disk). The person at the door does not need to know how many lockers there are.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NetServer (network)</span><span class="lz-v">Receives bytes, cuts lines, limits connections and silence. Does not know what a "key" is.</span></div>
<div class="lz-layer"><span class="lz-k">Commands</span><span class="lz-v">Turns a line of text into a store call and syntax mistakes into ERR lines. Knows no sockets.</span></div>
<div class="lz-layer"><span class="lz-k">Store + Shard</span><span class="lz-v">Keys, values, TTL (time to live), LRU, statistics. Every data invariant (a thing that must always hold) lives here.</span></div>
<div class="lz-layer"><span class="lz-k">Journal (disk)</span><span class="lz-v">AOF, snapshot (a picture of all the data), recovery. Knows only text records.</span></div>
</div>
<p>Dependencies point downward only. If you switch the network to a Selector tomorrow, only the top layer changes. A Node.js developer will recognise it: the same as separating Express routers, services and repositories so that SQL stays out of routes.</p>
<p>The path of <code>SET price 100</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cut the line</span><span class="lz-d">NetServer collects bytes until the newline, and only then decodes UTF-8.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Understand the command</span><span class="lz-d">Commands checks the name, the arguments and the key length.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hold the shard lock</span><span class="lz-d">Change memory and queue the record inside the same locked region.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Release, wait for disk</span><span class="lz-d">Journal writes the whole waiting batch; in always mode it forces it to disk.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Reply OK</span><span class="lz-d">No lock is held while writing to the socket.</span></div>
</div>

<h3>2. Which order to build in, so something always runs</h3>
<p>Do not write the whole server before running it. Each step below ends with a check, like a LAB211 assignment: make function 1 work before starting function 2.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Protocol and network path</div><div class="lz-nsub">Check: the first seven checker lines pass.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Locked store, INCR, LRU</div><div class="lz-nsub">Check: incr-8-clients-x-500 and lru-100.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">TTL: lazy and active expiry</div><div class="lz-nsub">Check: the expire and expired lines.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Journal, snapshot, recovery</div><div class="lz-nsub">Check: the after-restart pass and kill -9.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lifecycle: limits, clean shutdown</div><div class="lz-nsub">Check: the crash drill.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Load measurement and diagnosis</div><div class="lz-nsub">Check: a table of numbers with its commands and output files.</div></div></div>
</div>

<h3>3. Choosing the storage structure: ConcurrentHashMap, LRU and TTL</h3>
<p>The first idea many people have is "the store is a <code>ConcurrentHashMap</code>". But it does not remember the order of use. To know which entry has been unused longest you must keep extra information. Two common routes: (A) a <code>LinkedHashMap</code> in access order, guarded by a lock; (B) a <code>ConcurrentHashMap</code> with a "last used" stamp, which, when full, samples a few keys and evicts the oldest of the sample (approximate LRU). One scenario: 100 keys, the first 50 are read again, then 50 new keys are inserted.</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

class LruChoice {
    static final int CAPACITY = 100;

    // A) LinkedHashMap in access order: exact LRU, but every get must hold a lock
    static int exact() {
        var map = new LinkedHashMap&lt;Integer, String&gt;(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry&lt;Integer, String&gt; e) { return size() &gt; CAPACITY; }
        };
        for (int k = 0; k &lt; 100; k++) map.put(k, "v");
        for (int k = 0; k &lt; 50; k++) map.get(k);          // keys 0..49 are hot
        for (int k = 100; k &lt; 150; k++) map.put(k, "v");  // 50 new keys push 50 out
        return hotLost(map.keySet());
    }

    // B) ConcurrentHashMap + "last used" stamp: pick the oldest among 5 random keys
    static int sampled(long seed) {
        var lastUsed = new ConcurrentHashMap&lt;Integer, Long&gt;();
        var random = new Random(seed);
        long clock = 0;                                    // logical clock, so runs repeat
        for (int k = 0; k &lt; 100; k++) lastUsed.put(k, ++clock);
        for (int k = 0; k &lt; 50; k++) lastUsed.put(k, ++clock);
        for (int k = 100; k &lt; 150; k++) {
            var keys = new ArrayList&lt;&gt;(lastUsed.keySet()); // O(n): fine for a demo only
            int victim = keys.get(random.nextInt(keys.size()));
            for (int i = 1; i &lt; 5; i++) {
                int other = keys.get(random.nextInt(keys.size()));
                if (lastUsed.get(other) &lt; lastUsed.get(victim)) victim = other;
            }
            lastUsed.remove(victim);
            lastUsed.put(k, ++clock);
        }
        return hotLost(lastUsed.keySet());
    }

    static int hotLost(Set&lt;Integer&gt; left) {
        int lost = 0;
        for (int k = 0; k &lt; 50; k++) if (!left.contains(k)) lost++;
        return lost;
    }

    public static void main(String[] args) {
        System.out.println("exact LRU (LinkedHashMap) : hot keys evicted = " + exact());
        for (long seed = 1; seed &lt;= 3; seed++)
            System.out.println("sampled (CHM), seed " + seed + "     : hot keys evicted = " + sampled(seed));
    }
}</code></pre>
<pre><code class="language-bash">java 01-lru-chon.java</code></pre>
<div class="out">exact LRU (LinkedHashMap) : hot keys evicted = 0
sampled (CHM), seed 1     : hot keys evicted = 13
sampled (CHM), seed 2     : hot keys evicted = 11
sampled (CHM), seed 3     : hot keys evicted = 10</div>
<p>Version A loses no hot key. Version B loses some, differing with the random seed. B is not "wrong": it trades accuracy for reads that do not queue. The sampling in this demo copies the whole key set and is therefore slow; a real one needs a cheaper random pick.</p>
<table><thead><tr><th>Option</th><th>You gain</th><th>You lose</th></tr></thead><tbody>
<tr><td>A, one shard</td><td>Exact LRU, short code, one lock guards every invariant</td><td>All store commands queue on one lock</td></tr>
<tr><td>A, several shards</td><td>Commands on different shards do not wait for each other</td><td>LRU is exact only inside each shard</td></tr>
<tr><td>B</td><td>GET needs no store-wide lock</td><td>Approximate LRU; the entry limit is hard to keep exact with concurrent inserts</td></tr>
</tbody></table>
<p>The reference picks <strong>A with sharding</strong>, one shard by default (<code>--shards 1</code>). Reasons: the specification demands a testable LRU and a SIZE that never exceeds the limit, and no measurement says the lock is the bottleneck. <code>ConcurrentHashMap</code> is still there where order does not matter: the set of open sockets. If you choose B, say so in the README and use <code>compute</code> for every read-modify-write command.</p>
<p>Why not <code>removeEldestEntry</code> as in lesson 3.3? This is the caller, JDK 21 file <code>LinkedHashMap.java</code>, method <code>afterNodeInsertion</code>:</p>
<pre><code class="language-java">void afterNodeInsertion(boolean evict) { // possibly remove eldest
    LinkedHashMap.Entry&lt;K,V&gt; first;
    if (evict &amp;&amp; (first = head) != null &amp;&amp; removeEldestEntry(first)) {
        K key = first.key;
        removeNode(hash(key), key, null, false, true);
    }
}</code></pre>
<p>It runs <em>after</em> the insert and only hands you the head of the list. CTCache needs two things before inserting: purge expired entries (do not evict a live entry while "corpses" occupy room), and write <code>DEL</code> to the journal in the right order. Writing it directly in <code>insert</code> is clearer.</p>
<p><strong>TTL</strong> needs a second index: a <code>TreeSet</code> ordered by deadline. Like a return diary sorted by date: to find what is overdue you look at the first page instead of searching the whole store. Every 100 ms a timer thread removes the entries at the front.</p>

<h3>4. Virtual threads or a Selector for the network layer</h3>
<p>A cache has many connections sitting idle. Think of a restaurant: either one waiter stands by each table (a platform thread, tied to an operating-system thread), or one waiter runs around watching for raised hands (Selector), or "virtual" waiters occupy a real place only when there is work (virtual threads, scheduled by the JVM).</p>
<pre><code class="language-java">import java.io.*;
import java.lang.management.ManagementFactory;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

class ThreadModels {
    static void measure(String name, ExecutorService pool, int connections) throws Exception {
        var mx = ManagementFactory.getThreadMXBean();      // counts platform threads only
        try (pool; var server = new ServerSocket(0, 1024, InetAddress.getLoopbackAddress())) {
            int before = mx.getThreadCount();
            var clients = new ArrayList&lt;Socket&gt;();
            var started = new CountDownLatch(connections);
            for (int i = 0; i &lt; connections; i++) {
                clients.add(new Socket(server.getInetAddress(), server.getLocalPort()));
                Socket s = server.accept();
                pool.execute(() -&gt; {
                    started.countDown();
                    try (s) { s.getInputStream().read(); }   // waits for a command
                    catch (IOException e) { throw new UncheckedIOException(e); }
                });
            }
            started.await();
            Thread.sleep(500);
            System.out.println(name + ": " + connections + " idle connections, platform threads +"
                    + (mx.getThreadCount() - before));
            for (Socket c : clients) c.close();
        }
    }
    public static void main(String[] args) throws Exception {
        measure("platform thread per connection", Executors.newCachedThreadPool(), 500);
        measure("virtual thread per connection ", Executors.newVirtualThreadPerTaskExecutor(), 500);
    }
}</code></pre>
<pre><code class="language-bash">java 03-luong.java</code></pre>
<div class="out">platform thread per connection: 500 idle connections, platform threads +500
virtual thread per connection : 500 idle connections, platform threads +5</div>
<p>500 idle connections add exactly 500 platform threads in the first model. With virtual threads only a few background threads appear (the exact count may differ on your machine). This measures thread counts only, not which model is faster.</p>
<table><thead><tr><th>Criterion</th><th>Virtual threads, blocking reads</th><th>Selector</th></tr></thead><tbody>
<tr><td>Cutting lines</td><td>One straight <code>read()</code> loop</td><td>You keep a partial buffer per connection</td></tr>
<tr><td>Slow reader</td><td>Only its own thread waits</td><td>You manage a write queue and <code>OP_WRITE</code></td></tr>
<tr><td>A command waiting for disk</td><td>You can write it directly. Waiting for the <code>io</code> lock unmounts the virtual thread; during <code>write</code>/<code>force</code> it holds its carrier, and the JDK adds a spare carrier</td><td>Hand off to another pool and bring the result back</td></tr>
<tr><td>Reading a thread dump</td><td>A named stack per connection</td><td>You only see the event loop</td></tr>
</tbody></table>
<p>In milestone 5 you wrote the Selector version. The final one moves to virtual threads because <code>always</code> mode makes a write wait for the disk, and waiting inside an event loop blocks everyone. Keeping a Selector is fine if you handle that. For Node.js people: one event loop resembles a Selector; <code>await</code> gives the sequential style that Java virtual threads give too.</p>
<p><strong>Do not read "a waiting virtual thread costs nothing" as covering every kind of waiting.</strong> A carrier is the platform thread that runs a virtual thread; by default there are as many carriers as cores. Picture the carrier as a real waiter and the virtual thread as an order slip. The write path of the reference has two very different waits:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Waiting for the io lock</span><span class="lz-t">Unmounted</span><span class="lz-d">The virtual thread parks and leaves its carrier. The carrier runs another virtual thread, say a GET.</span></div>
<div class="lz-step"><span class="lz-k">write / force</span><span class="lz-t">Cannot unmount</span><span class="lz-d">On JDK 21 a file operation keeps the virtual thread on its carrier until the operating system returns (a few ms per force on the authoring machine).</span></div>
<div class="lz-step"><span class="lz-k">Compensation</span><span class="lz-t">The pool grows briefly</span><span class="lz-d">Before the call the JDK tells the carrier pool, which may add a temporary carrier and retire it afterwards (JEP 444).</span></div>
</div>
<p>From <code>FileChannelImpl.force</code> in JDK 21 (excerpt):</p>
<pre><code class="language-java">long comp = Blocker.begin();
try {
    rv = nd.force(fd, metaData);
} finally {
    Blocker.end(comp);
}</code></pre>
<p><code>write</code> is wrapped the same way. In the reference only one thread holds the <code>io</code> lock at a time, so the commit path ties up one carrier this way at most. If you let hundreds of virtual threads do file I/O at once, compensation has a ceiling and every carrier is a real operating-system thread.</p>
<p>When a virtual thread meets a held <code>ReentrantLock</code> it takes the queueing path of AQS (AbstractQueuedSynchronizer, the queueing framework behind locks). File <code>ReentrantLock.java</code>, class <code>Sync</code>, method <code>lock</code>:</p>
<pre><code class="language-java">final void lock() {
    if (!initialTryLock())
        acquire(1);
}</code></pre>
<p>Acquired at once, it continues; otherwise <code>acquire(1)</code> queues and parks the thread. You will see exactly this stack in the thread dump in section 10.</p>

<h3>5. Step 1: entry point and network layer</h3>
<p>Start the file <code>04-server.java</code>. Part [1] reads options and assembles the layers. The first class in the file must hold <code>main</code> so that <code>java 04-server.java</code> works.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;
import jdk.jfr.*;

import static java.nio.charset.StandardCharsets.UTF_8;
import static java.nio.file.StandardOpenOption.*;

// ===== [1] Entry point: read options, build the layers, wire shutdown =====
class CtCache {
    static FileChannel dirLock;                 // a field: stays open as long as the process
    public static void main(String[] args) throws Exception {
        Config cfg = Config.parse(args);
        Files.createDirectories(cfg.dataDir());
        // one data directory, one server process
        dirLock = FileChannel.open(cfg.dataDir().resolve("LOCK"), CREATE, WRITE);
        if (dirLock.tryLock() == null) throw new IllegalStateException("data directory is in use");

        Journal journal = new Journal(cfg.dataDir(), cfg.fsync());
        Store store = new Store(cfg.maxEntries(), cfg.shards(), journal);
        System.out.println(journal.recover(store));
        NetServer net = new NetServer(cfg, new Commands(store));

        var timer = Executors.newSingleThreadScheduledExecutor(
                Thread.ofPlatform().daemon().name("timer").factory());
        timer.scheduleWithFixedDelay(guard(store::sweep), 100, 100, TimeUnit.MILLISECONDS);
        if (cfg.fsync() == Fsync.EVERYSEC)
            timer.scheduleWithFixedDelay(guard(journal::force), 1, 1, TimeUnit.SECONDS);

        Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
            net.stop();                 // 1. no new work, finish running commands
            timer.shutdown();           //    not shutdownNow: an interrupt closes a FileChannel
            journal.close();            // 2. only then force and close the journal
            System.out.println("bye");
        }, "shutdown"));
        System.out.println("CTCache on 127.0.0.1:" + cfg.port() + " fsync=" + cfg.fsync()
                + " shards=" + cfg.shards());
        net.serve();
    }
    // an exception would silently cancel a scheduled task, so catch it here
    static Runnable guard(Runnable task) {
        return () -&gt; {
            try { task.run(); } catch (RuntimeException e) { System.err.println("timer: " + e); }
        };
    }
}

enum Fsync { ALWAYS, EVERYSEC, NO }

record Config(int port, int maxEntries, Path dataDir, Fsync fsync, int shards,
              int maxClients, int idleSeconds) {
    static Config parse(String[] a) {
        var m = new HashMap&lt;String, String&gt;(Map.of("--port", "18861", "--max-entries", "10000",
                "--data-dir", "data", "--fsync", "everysec", "--shards", "1",
                "--max-clients", "100", "--idle-timeout", "60"));
        for (int i = 0; i &lt; a.length; i += 2) {
            if (!m.containsKey(a[i]) || i + 1 == a.length)
                throw new IllegalArgumentException("bad option: " + a[i]);
            m.put(a[i], a[i + 1]);
        }
        var c = new Config(Integer.parseInt(m.get("--port")), Integer.parseInt(m.get("--max-entries")),
                Path.of(m.get("--data-dir")), Fsync.valueOf(m.get("--fsync").toUpperCase(Locale.ROOT)),
                Integer.parseInt(m.get("--shards")), Integer.parseInt(m.get("--max-clients")),
                Integer.parseInt(m.get("--idle-timeout")));
        if (c.shards &lt; 1 || c.maxEntries &lt; c.shards)
            throw new IllegalArgumentException("need 1 &lt;= shards &lt;= max-entries");
        return c;
    }
}</code></pre>
<p>Three details here. One: <code>tryLock</code> on the <code>LOCK</code> file stops two processes writing one data directory. Two: scheduled tasks are wrapped in <code>try/catch</code>, because an escaping exception silently stops the schedule (lesson 9.2). Three: the shutdown hook (code the JVM runs when asked to exit) stops in the order network → timer → journal. Close the journal first and the running command can no longer write.</p>
<p>Part [2] is the network layer.</p>
<pre><code class="language-java">// ===== [2] Network layer: bytes -&gt; lines -&gt; replies. Knows nothing about keys =====
class NetServer {
    static final int MAX_LINE = 4096;
    private final Config cfg;
    private final Commands commands;
    private final ServerSocket server;
    private final Semaphore slots;
    private final Set&lt;Socket&gt; open = ConcurrentHashMap.newKeySet();
    private final ExecutorService pool = Executors.newThreadPerTaskExecutor(
            Thread.ofVirtual().name("conn-", 0).factory());
    private volatile boolean stopping;

    NetServer(Config cfg, Commands commands) throws IOException {
        this.cfg = cfg;
        this.commands = commands;
        this.slots = new Semaphore(cfg.maxClients());
        this.server = new ServerSocket(cfg.port(), 128, InetAddress.getLoopbackAddress());
    }
    void serve() {
        while (!stopping) {
            try {
                dispatch(server.accept());
            } catch (IOException e) {
                if (!stopping) System.err.println("accept: " + e.getMessage());
            }
        }
    }
    private void dispatch(Socket s) {
        boolean admitted = slots.tryAcquire();
        if (admitted) open.add(s);          // register BEFORE the task runs, so stop() can see it
        try {
            pool.execute(() -&gt; {            // the rejection also runs outside the accept loop
                if (!admitted) { refuse(s, "ERR MAX_CLIENTS"); return; }
                try { if (!stopping) session(s); }      // check AFTER registering
                finally { release(s); }
            });
        } catch (RejectedExecutionException e) {        // stop() already shut the pool down
            if (admitted) release(s); else close(s);
        }
    }
    private void release(Socket s) {
        close(s);
        open.remove(s);
        slots.release();
    }
    private static void close(Socket s) {
        try { s.close(); } catch (IOException ignored) { }
    }
    private void session(Socket s) {
        try (s) {
            s.setSoTimeout(cfg.idleSeconds() * 1000);
            s.setTcpNoDelay(true);
            var in = new BufferedInputStream(s.getInputStream());
            var out = new BufferedOutputStream(s.getOutputStream());
            var line = new ByteArrayOutputStream();
            for (int b; (b = in.read()) &gt;= 0; ) {
                if (b != '&#92;n') {
                    if (line.size() == MAX_LINE) {
                        out.flush();
                        refuse(s, "ERR TOO_LONG");
                        return;
                    }
                    line.write(b);
                    continue;
                }
                String text = line.toString(UTF_8);       // decode only a complete line
                line.reset();
                if (text.endsWith("&#92;r")) text = text.substring(0, text.length() - 1);
                String reply = commands.execute(text);    // no store lock is held after this
                out.write((reply + "&#92;n").getBytes(UTF_8));
                if (in.available() == 0) out.flush();     // pipelined replies go out together
                if (stopping) break;
            }
            out.flush();
        } catch (SocketTimeoutException idle) {
            // idle client: close it and free its slot
        } catch (IOException e) {
            if (!stopping) System.err.println(Thread.currentThread().getName() + ": " + e.getMessage());
        }
    }
    // error line, half-close, drain for at most 1 s / 64 KiB, then close
    private static void refuse(Socket s, String error) {
        try (s) {
            s.getOutputStream().write((error + "&#92;n").getBytes(UTF_8));
            s.shutdownOutput();
            long end = System.nanoTime() + 1_000_000_000L;
            byte[] junk = new byte[4096];
            for (int total = 0; total &lt; 65_536; ) {
                long ms = (end - System.nanoTime()) / 1_000_000;
                if (ms &lt;= 0) break;
                s.setSoTimeout((int) ms);
                int n = s.getInputStream().read(junk);
                if (n &lt; 0) break;
                total += n;
            }
        } catch (IOException ignored) {
            // the client is already gone
        }
    }
    void stop() {
        stopping = true;
        try { server.close(); } catch (IOException ignored) { }
        for (Socket s : open)                    // read() returns -1 after the current command
            try { s.shutdownInput(); } catch (IOException ignored) { }
        pool.shutdown();
        try {
            // no shutdownNow(): interrupting a thread inside a commit closes the journal
            if (!pool.awaitTermination(5, TimeUnit.SECONDS)) System.err.println("stop: still busy");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}</code></pre>
<p><strong>A clean shutdown has a timing gap that is easy to miss.</strong> <code>stop()</code> only shuts down the input of sockets that are <em>in</em> <code>open</code>. If <code>open.add(s)</code> sat inside the task, this could happen:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">t0</span><span class="lz-t">accept returns socket s</span><span class="lz-d">The task is submitted to the pool but has not run yet.</span></div>
<div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">stop() walks open</span><span class="lz-d">s is not there, so nobody calls <code>shutdownInput</code> on it.</span></div>
<div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">The task runs</span><span class="lz-d">It adds s and sits reading from a silent client.</span></div>
<div class="lz-step"><span class="lz-k">t3</span><span class="lz-t">5 seconds pass</span><span class="lz-d">The journal is closed while the session is still alive.</span></div>
</div>
<p>The reference does three things. The accept thread registers s in <code>open</code> <em>before</em> <code>execute</code>. The task checks <code>stopping</code> <em>after</em> the registration. And <code>stop()</code> sets <code>stopping</code> first, then walks the set. So either <code>stop()</code> sees s and shuts down its input, or the task sees <code>stopping</code> and does not read. The second gap: the accept loop may call <code>execute</code> after <code>pool.shutdown()</code>; it then catches <code>RejectedExecutionException</code>, closes the socket and returns the slot. No test in this lesson reproduces the race; the argument above is how it is checked.</p>
<ul>
<li><strong>The line cap is applied to bytes.</strong> <code>BufferedReader.readLine</code> has no cap, so the reference collects into a <code>ByteArrayOutputStream</code> and stops at 4096.</li>
<li><strong>Decode after the line is complete.</strong> A Vietnamese character split by TCP stays intact.</li>
<li><strong>Flush in batches.</strong> When a client sends many commands at once (pipelining), flush only when no more bytes are waiting.</li>
<li><strong>Refusing takes time too</strong> (up to 1 second), so it runs on its own thread, not in the <code>accept</code> loop.</li>
</ul>
<p><strong>What if an attacker connects?</strong> An endless line is stopped by the 4096-byte cap. A flood of connections is stopped by the <code>Semaphore</code>. But dripping one byte per minute is not caught by <code>setSoTimeout</code>, since that limit applies to each read; enough such connections leave no slot for real users (a slowloris-style attack). The defence is a deadline for the whole command line. The reference <strong>does not</strong> do it yet, which makes a good exercise.</p>

<h3>6. Step 1 continued: the command layer</h3>
<p>This layer is thin but gathers all syntax concerns. <code>Locale.ROOT</code> and the space-preserving split come from the three experiments in lesson 14.1. Syntax errors use an exception with no stack trace, because a mistyped command is normal, not an incident (lesson 5.1).</p>
<pre><code class="language-java">// ===== [3] Command layer: text -&gt; store call -&gt; reply line =====
class Commands {
    private final Store store;
    Commands(Store store) { this.store = store; }

    String execute(String line) {
        String[] head = line.split(" ", 2);
        String name = head[0].toUpperCase(Locale.ROOT);
        String rest = head.length == 2 ? head[1] : null;
        var event = new CommandEvent();
        event.begin();
        try {
            return switch (name) {
                case "PING" -&gt; { none(rest); yield "PONG"; }
                case "SET" -&gt; {
                    String[] p = need(rest).split(" ", 2);      // the value keeps its spaces
                    if (p.length != 2) throw new BadCommand("ERR SYNTAX");
                    yield store.set(key(p[0]), p[1]);
                }
                case "GET" -&gt; store.get(key(args(rest, 1)[0]));
                case "DEL" -&gt; store.del(key(args(rest, 1)[0]));
                case "EXPIRE" -&gt; {
                    String[] p = args(rest, 2);
                    yield store.expire(key(p[0]), number(p[1]));
                }
                case "TTL" -&gt; store.ttl(key(args(rest, 1)[0]));
                case "INCR" -&gt; store.incr(key(args(rest, 1)[0]), 1);
                case "INCRBY" -&gt; {
                    String[] p = args(rest, 2);
                    yield store.incr(key(p[0]), number(p[1]));
                }
                case "SIZE" -&gt; { none(rest); yield "INT " + store.size(); }
                case "STATS" -&gt; { none(rest); yield store.stats(); }
                case "SAVE" -&gt; { none(rest); yield store.save(); }
                default -&gt; "ERR UNKNOWN_COMMAND";
            };
        } catch (BadCommand e) {
            return e.getMessage();
        } finally {
            event.command = name;
            event.commit();
        }
    }
    static class BadCommand extends RuntimeException {
        BadCommand(String reply) { super(reply, null, false, false); }   // no stack trace
    }
    private static void none(String rest) {
        if (rest != null) throw new BadCommand("ERR SYNTAX");
    }
    private static String need(String rest) {
        if (rest == null) throw new BadCommand("ERR SYNTAX");
        return rest;
    }
    private static String[] args(String rest, int n) {
        String[] p = need(rest).split(" ", -1);
        if (p.length != n) throw new BadCommand("ERR SYNTAX");
        return p;
    }
    private static String key(String k) {
        if (k.isEmpty() || k.getBytes(UTF_8).length &gt; 200) throw new BadCommand("ERR SYNTAX");
        return k;
    }
    static long number(String s) {
        try { return Long.parseLong(s); }
        catch (NumberFormatException e) { throw new BadCommand("ERR NOT_INTEGER"); }
    }
}</code></pre>

<h3>7. Steps 2 and 3: the store with shards, LRU and TTL</h3>
<pre><code class="language-java">// ===== [4] Store: shards, LRU, TTL. Every rule about data lives here =====
record Item(String value, long expireAt, long deadline) { }   // expireAt: wall ms, 0 = no TTL
record Deadline(long at, String key) implements Comparable&lt;Deadline&gt; {
    public int compareTo(Deadline o) {
        long d = at - o.at;                        // nanoTime values: compare by difference
        return d != 0 ? Long.signum(d) : key.compareTo(o.key);
    }
}

class Shard {
    final ReentrantLock lock = new ReentrantLock();
    final LinkedHashMap&lt;String, Item&gt; map = new LinkedHashMap&lt;&gt;(16, 0.75f, true);
    final TreeSet&lt;Deadline&gt; deadlines = new TreeSet&lt;&gt;();
    final int capacity;
    long hits, misses, evictions, expired;        // guarded by lock
    Shard(int capacity) { this.capacity = capacity; }

    Item live(String key) {                       // lazy expiry
        Item it = map.get(key);                   // access order: this also marks "used"
        if (it != null &amp;&amp; it.expireAt() != 0 &amp;&amp; it.deadline() - System.nanoTime() &lt;= 0) {
            remove(key);
            expired++;
            return null;
        }
        return it;
    }
    void remove(String key) {
        Item old = map.remove(key);
        if (old != null &amp;&amp; old.expireAt() != 0) deadlines.remove(new Deadline(old.deadline(), key));
    }
    void put(String key, Item it) {
        remove(key);
        map.put(key, it);
        if (it.expireAt() != 0) deadlines.add(new Deadline(it.deadline(), key));
    }
    void purge() {
        long now = System.nanoTime();
        while (!deadlines.isEmpty() &amp;&amp; deadlines.first().at() - now &lt;= 0) {
            map.remove(deadlines.pollFirst().key());
            expired++;
        }
    }
    static Item item(String value, long expireAt) {
        if (expireAt == 0) return new Item(value, 0, 0);
        long left = TimeUnit.MILLISECONDS.toNanos(expireAt - System.currentTimeMillis());
        return new Item(value, expireAt, System.nanoTime() + Math.min(left, Long.MAX_VALUE / 2));
    }
}

class Store {
    private final Shard[] shards;
    private final Journal journal;
    private final ReentrantLock saving = new ReentrantLock();   // one SAVE at a time
    Store(int max, int n, Journal journal) {
        this.journal = journal;
        shards = new Shard[n];
        for (int i = 0; i &lt; n; i++) shards[i] = new Shard(max / n + (i &lt; max % n ? 1 : 0));
    }
    private Shard shard(String key) {
        int h = key.hashCode();
        return shards[Math.floorMod(h ^ (h &gt;&gt;&gt; 16), shards.length)];
    }

    // Writes: change memory AND append the record under the same lock,
    // then wait for the disk after the lock is released.
    private interface Change { String apply(Shard s, long[] seq); }
    private String write(String key, Change change) {
        Shard s = shard(key);
        long[] seq = {0};
        String reply;
        s.lock.lock();
        try { reply = change.apply(s, seq); }
        finally { s.lock.unlock(); }
        if (seq[0] != 0) journal.commit(seq[0]);
        return reply;
    }
    private long insert(Shard s, String key, Item it) {
        if (!s.map.containsKey(key) &amp;&amp; s.map.size() &gt;= s.capacity) {
            s.purge();                              // expired entries must not cost a live one
            if (s.map.size() &gt;= s.capacity) {
                String eldest = s.map.keySet().iterator().next();
                s.remove(eldest);
                s.evictions++;
                journal.append("DEL " + eldest);    // or it comes back after a restart
            }
        }
        s.put(key, it);
        return journal.append("PUT " + key + " " + it.expireAt() + " " + it.value());
    }

    String set(String key, String value) {
        return write(key, (s, seq) -&gt; { seq[0] = insert(s, key, new Item(value, 0, 0)); return "OK"; });
    }
    String get(String key) {
        Shard s = shard(key);
        s.lock.lock();                              // GET reorders the LRU list: it is a write
        try {
            Item it = s.live(key);
            if (it == null) { s.misses++; return "NIL"; }
            s.hits++;
            return "VALUE " + it.value();
        } finally { s.lock.unlock(); }
    }
    String del(String key) {
        return write(key, (s, seq) -&gt; {
            if (s.live(key) == null) return "INT 0";
            s.remove(key);
            seq[0] = journal.append("DEL " + key);
            return "INT 1";
        });
    }
    String expire(String key, long seconds) {
        long expireAt;
        try {
            expireAt = seconds &lt;= 0 ? 0
                    : Math.addExact(System.currentTimeMillis(), Math.multiplyExact(seconds, 1000L));
        } catch (ArithmeticException e) { return "ERR OVERFLOW"; }
        if (seconds &lt;= 0) return del(key);
        return write(key, (s, seq) -&gt; {
            Item old = s.live(key);
            if (old == null) return "INT 0";
            seq[0] = insert(s, key, Shard.item(old.value(), expireAt));
            return "INT 1";
        });
    }
    String ttl(String key) {
        Shard s = shard(key);
        s.lock.lock();
        try {
            Item it = s.live(key);
            if (it == null) return "INT -2";
            if (it.expireAt() == 0) return "INT -1";
            long left = it.deadline() - System.nanoTime();
            return "INT " + Math.max(1, (left + 999_999_999L) / 1_000_000_000L);   // round up
        } finally { s.lock.unlock(); }
    }
    String incr(String key, long delta) {
        return write(key, (s, seq) -&gt; {
            Item old = s.live(key);
            long next;
            try {
                next = Math.addExact(old == null ? 0 : Long.parseLong(old.value()), delta);
            } catch (NumberFormatException e) { return "ERR NOT_INTEGER"; }
              catch (ArithmeticException e) { return "ERR OVERFLOW"; }
            String v = Long.toString(next);
            Item it = old == null ? new Item(v, 0, 0) : new Item(v, old.expireAt(), old.deadline());
            seq[0] = insert(s, key, it);            // INCR keeps the TTL
            return "INT " + next;
        });
    }

    void sweep() {                                  // active expiry, called by the timer
        for (Shard s : shards) {
            s.lock.lock();
            try { s.purge(); } finally { s.lock.unlock(); }
        }
    }
    int size() {
        int n = 0;
        for (Shard s : shards) {
            s.lock.lock();
            try { s.purge(); n += s.map.size(); } finally { s.lock.unlock(); }
        }
        return n;
    }
    String stats() {
        long keys = 0, hits = 0, misses = 0, evictions = 0, expired = 0;
        for (Shard s : shards) {
            s.lock.lock();
            try {
                keys += s.map.size(); hits += s.hits; misses += s.misses;
                evictions += s.evictions; expired += s.expired;
            } finally { s.lock.unlock(); }
        }
        return "STATS keys=" + keys + " hits=" + hits + " misses=" + misses
                + " evictions=" + evictions + " expired=" + expired;
    }

    // SAVE: copy under ALL locks (memory only), write to disk after releasing them
    String save() {
        saving.lock();
        try { return snapshotAll(); } finally { saving.unlock(); }
    }
    private String snapshotAll() {
        List&lt;String&gt; lines = new ArrayList&lt;&gt;();
        long upTo;
        for (Shard s : shards) s.lock.lock();       // always in the same order: no deadlock
        try {
            upTo = journal.lastSeq();
            for (Shard s : shards) {
                s.purge();
                s.map.forEach((k, it) -&gt; lines.add("PUT " + k + " " + it.expireAt() + " " + it.value()));
            }
        } finally {
            for (Shard s : shards) s.lock.unlock();
        }
        journal.snapshot(upTo, lines);
        return "OK";
    }

    // ---- used only by recovery, before the server accepts anyone ----
    void restore(String key, long expireAt, String value) {
        Shard s = shard(key);
        if (expireAt != 0 &amp;&amp; expireAt &lt;= System.currentTimeMillis()) {
            s.remove(key);                          // an expired PUT still replaces the old value
            return;
        }
        if (!s.map.containsKey(key) &amp;&amp; s.map.size() &gt;= s.capacity)
            s.remove(s.map.keySet().iterator().next());
        s.put(key, Shard.item(value, expireAt));
    }
    void forget(String key) { shard(key).remove(key); }
}</code></pre>
<p>Read this part through four questions.</p>
<ul>
<li><strong>What guards what?</strong> <code>Shard.lock</code> guards <code>map</code>, <code>deadlines</code> and that shard's counters. One lock, because the three must change together.</li>
<li><strong>Why does GET hold the lock too?</strong> In access order, <code>get</code> modifies the linked list (proved in lesson 14.1).</li>
<li><strong>Why two kinds of clock?</strong> <code>deadline</code> uses <code>System.nanoTime()</code> for counting while running; <code>expireAt</code> is wall-clock time for the disk. The Javadoc says to compare nanoTime values by difference, hence <code>at - o.at</code> in <code>Deadline.compareTo</code>. Huge TTLs are capped at <code>Long.MAX_VALUE / 2</code> nanoseconds (more than a hundred years) so the subtraction cannot overflow.</li>
<li><strong>Does SAVE block everyone?</strong> Yes, while it copies the list. It takes every shard lock in the same order (no deadlock), copies text in memory, releases all of them and only then touches the disk.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "one lock per shard", but SAVE copies shards one at a time.</strong> If you copy shard 0, release, then copy shard 1, the snapshot corresponds to no single moment, and the number <code>upTo</code> no longer says truthfully which records are inside it. A record skipped at recovery is lost data. Avoid it by holding all locks while taking both <code>upTo</code> and the data.</p></div>

<h3>8. Step 4: journal, snapshot, recovery</h3>
<p>If each write forced the disk on its own, eight commands would wait for eight forces. <strong>Group commit</strong> (several commands sharing one write) is like a lift: whoever arrives while it is travelling waits, and the whole group takes the next trip.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">t0</span><span class="lz-t">A holds the io lock</span><span class="lz-d">A is writing and forcing record 1.</span></div>
<div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">B, C, D arrive</span><span class="lz-d">They <code>append</code> records 2, 3, 4 to the buffer and wait for the io lock.</span></div>
<div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">B enters</span><span class="lz-d">B writes 2, 3 and 4 and forces once.</span></div>
<div class="lz-step"><span class="lz-k">t3</span><span class="lz-t">C, D enter</span><span class="lz-d">They see <code>written</code> is already far enough and return at once.</span></div>
</div>
<pre><code class="language-java">// ===== [5] Disk layer: append-only file + snapshot =====
class Journal {
    private final Path aof, snap;
    private final Fsync mode;
    private final ReentrantLock buffer = new ReentrantLock();   // guards pending, appended
    private final ReentrantLock io = new ReentrantLock();       // guards channel, written
    private StringBuilder pending = new StringBuilder();
    private long appended, written;
    private FileChannel channel;
    private IOException broken;

    Journal(Path dir, Fsync mode) {
        this.aof = dir.resolve("ctcache.aof");
        this.snap = dir.resolve("ctcache.snap");
        this.mode = mode;
    }
    long append(String body) {                      // memory only: safe under a shard lock
        buffer.lock();
        try {
            pending.append(++appended).append(' ').append(body).append('&#92;n');
            return appended;
        } finally { buffer.unlock(); }
    }
    long lastSeq() {
        buffer.lock();
        try { return appended; } finally { buffer.unlock(); }
    }
    // Group commit: whoever gets the io lock writes everything that is waiting
    void commit(long seq) {
        io.lock();
        try {
            check();
            if (written &gt;= seq) return;             // someone else already did it for us
            var event = new BatchEvent();
            event.begin();
            long before = written;
            drain();
            if (mode == Fsync.ALWAYS) channel.force(false);
            event.records = written - before;
            event.commit();
        } catch (IOException e) {
            throw fail(e);
        } finally { io.unlock(); }
    }
    void force() {
        io.lock();
        try { check(); drain(); channel.force(false); }
        catch (IOException e) { throw fail(e); }
        finally { io.unlock(); }
    }
    private void drain() throws IOException {       // caller holds io
        String batch;
        long last;
        buffer.lock();
        try {
            batch = pending.toString();
            pending = new StringBuilder();
            last = appended;
        } finally { buffer.unlock(); }
        writeFully(channel, batch);
        written = last;
    }
    private static void writeFully(FileChannel ch, String text) throws IOException {
        ByteBuffer b = UTF_8.encode(text);
        while (b.hasRemaining()) ch.write(b);       // one write() may be partial
    }
    // after one failed write the file is in an unknown state: stop saying OK
    private UncheckedIOException fail(IOException e) { broken = e; return new UncheckedIOException(e); }
    private void check() throws IOException {
        if (broken != null) throw new IOException("journal is broken", broken);
    }

    void snapshot(long upTo, List&lt;String&gt; lines) {
        try {
            var text = new StringBuilder("SNAPSHOT " + upTo + " " + lines.size() + "&#92;n");
            lines.forEach(l -&gt; text.append(l).append('&#92;n'));
            replace(snap, text.toString());
            io.lock();                              // commits wait while the AOF is rewritten
            try {
                check();
                drain();
                var keep = new StringBuilder();
                for (String l : Files.readString(aof).split("&#92;n"))
                    if (!l.isEmpty() &amp;&amp; Long.parseLong(l.substring(0, l.indexOf(' '))) &gt; upTo)
                        keep.append(l).append('&#92;n');
                channel.close();
                replace(aof, keep.toString());
                channel = FileChannel.open(aof, WRITE, APPEND);
            } finally { io.unlock(); }
        } catch (IOException e) {
            throw fail(e);
        }
    }
    private static void replace(Path target, String text) throws IOException {
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp");
        try (var ch = FileChannel.open(tmp, CREATE, WRITE, TRUNCATE_EXISTING)) {
            writeFully(ch, text);
            ch.force(true);
        }
        Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE);
    }

    String recover(Store store) throws IOException {
        long upTo = 0;
        int fromSnapshot = 0, fromLog = 0;
        if (Files.exists(snap)) {
            String[] lines = Files.readString(snap).split("&#92;n");
            String[] head = lines[0].split(" ");
            upTo = Long.parseLong(head[1]);
            fromSnapshot = Integer.parseInt(head[2]);
            if (lines.length - 1 != fromSnapshot) throw new IOException("snapshot is incomplete");
            for (int i = 1; i &lt; lines.length; i++) apply(store, lines[i]);
        }
        long last = upTo, cut = 0;
        if (Files.exists(aof)) {
            byte[] all = Files.readAllBytes(aof);
            int end = all.length;
            while (end &gt; 0 &amp;&amp; all[end - 1] != '&#92;n') end--;       // complete records only
            cut = all.length - end;
            if (cut &gt; 0)
                try (var ch = FileChannel.open(aof, WRITE)) { ch.truncate(end); ch.force(true); }
            int number = 0;
            for (String line : new String(all, 0, end, UTF_8).split("&#92;n")) {
                if (line.isEmpty()) continue;
                number++;
                try {
                    int sp = line.indexOf(' ');
                    long seq = Long.parseLong(line.substring(0, sp));
                    if (seq &lt;= upTo) continue;                    // already in the snapshot
                    apply(store, line.substring(sp + 1));
                    last = Math.max(last, seq);
                    fromLog++;
                } catch (RuntimeException e) {                    // damage in the middle: refuse
                    throw new IOException("corrupt journal at line " + number, e);
                }
            }
        }
        appended = written = last;                  // never restart numbering from 0
        channel = FileChannel.open(aof, CREATE, WRITE, APPEND);
        return "recovered snapshot=" + fromSnapshot + " log=" + fromLog + " cutBytes=" + cut;
    }
    private static void apply(Store store, String record) {
        String[] p = record.split(" ", 4);
        switch (p[0]) {
            case "PUT" -&gt; store.restore(p[1], Long.parseLong(p[2]), p[3]);
            case "DEL" -&gt; store.forget(p[1]);
            default -&gt; throw new IllegalArgumentException("unknown record " + p[0]);
        }
    }
    void close() {
        io.lock();
        try { drain(); channel.force(true); channel.close(); }
        catch (IOException e) { System.err.println("close: " + e.getMessage()); }
        finally { io.unlock(); }
    }
}</code></pre>
<p>Two locks with two speeds: <code>buffer</code> touches memory only, so it may be taken while holding a shard lock; <code>io</code> is slow, so it is taken only after the shard lock is released. <code>SAVE</code> writes the snapshot to a temporary file, forces it, renames it, then rewrites the AOF keeping only records with <code>seq &gt; upTo</code>. A crash between the two is harmless: recovery skips records with <code>seq &lt;= upTo</code>.</p>
<p>Four traps that a first draft of a server falls into easily:</p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import java.util.*;
import static java.nio.file.StandardOpenOption.*;

class RecoveryTraps {
    record Rec(long seq, String key, long expireAt, String value) { }

    static String replay(List&lt;Rec&gt; log, long now, boolean removeOnExpired) {
        var map = new HashMap&lt;String, String&gt;();
        for (Rec r : log) {
            if (r.expireAt() != 0 &amp;&amp; r.expireAt() &lt;= now) {
                if (removeOnExpired) map.remove(r.key());   // the one line that matters
                continue;
            }
            map.put(r.key(), r.value());
        }
        return String.valueOf(map.get("role"));
    }

    public static void main(String[] args) throws IOException {
        System.out.println("1) expired record during replay");
        var log = List.of(new Rec(1, "role", 0, "guest"), new Rec(2, "role", 500, "admin"));
        System.out.println("  skip with continue : role = " + replay(log, 1000, false));
        System.out.println("  remove, then skip  : role = " + replay(log, 1000, true));

        System.out.println("2) sequence numbers after SAVE emptied the log");
        long snapshotSeq = 40;
        for (boolean fromSnapshot : new boolean[] {false, true}) {
            long next = fromSnapshot ? snapshotSeq : 0;     // where numbering resumes
            long newRecord = ++next;
            System.out.println("  resume at " + (fromSnapshot ? "snapshot seq" : "zero        ")
                    + ": new record seq=" + newRecord
                    + (newRecord &lt;= snapshotSeq ? " -&gt; SKIPPED on next restart" : " -&gt; replayed"));
        }

        System.out.println("3) appending after a torn tail");
        Path aof = Files.createTempFile("aof", ".log");
        for (boolean cut : new boolean[] {false, true}) {
            Files.writeString(aof, "1 PUT a 0 x&#92;n2 PUT price 0 25");
            if (cut)
                try (var ch = FileChannel.open(aof, WRITE)) { ch.truncate("1 PUT a 0 x&#92;n".length()); }
            Files.writeString(aof, "2 PUT b 0 y&#92;n", APPEND);
            System.out.println("  truncate=" + cut + " -&gt; " + Files.readAllLines(aof));
        }

        System.out.println("4) interrupting a thread that writes to a FileChannel");
        try (var ch = FileChannel.open(aof, WRITE, APPEND)) {
            Thread.currentThread().interrupt();             // what shutdownNow() does
            try { ch.write(ByteBuffer.wrap("z".getBytes())); }
            catch (IOException e) { System.out.println("  first write : " + e.getClass().getSimpleName()); }
            Thread.interrupted();                           // clear the flag
            System.out.println("  channel open? " + ch.isOpen());
            try { ch.write(ByteBuffer.wrap("z".getBytes())); }
            catch (IOException e) { System.out.println("  next writer : " + e.getClass().getSimpleName()); }
        }
        Files.delete(aof);
    }
}</code></pre>
<pre><code class="language-bash">java 02-phuc-hoi-bay.java</code></pre>
<div class="out">1) expired record during replay
  skip with continue : role = guest
  remove, then skip  : role = null
2) sequence numbers after SAVE emptied the log
  resume at zero        : new record seq=1 -&gt; SKIPPED on next restart
  resume at snapshot seq: new record seq=41 -&gt; replayed
3) appending after a torn tail
  truncate=false -&gt; [1 PUT a 0 x, 2 PUT price 0 252 PUT b 0 y]
  truncate=true -&gt; [1 PUT a 0 x, 2 PUT b 0 y]
4) interrupting a thread that writes to a FileChannel
  first write : ClosedByInterruptException
  channel open? false
  next writer : ClosedChannelException</div>
<ul>
<li><strong>1:</strong> merely using <code>continue</code> on an expired record brings the old value <code>guest</code> back. Remove the key, then skip.</li>
<li><strong>2:</strong> after SAVE the AOF is empty. Restart numbering at 0 and new records are below the snapshot mark, so the next start drops them.</li>
<li><strong>3:</strong> ignoring a torn tail while reading is not enough. Unless you cut it from the file, the next record glues onto it, giving price <code>252</code> followed by junk.</li>
<li><strong>4:</strong> see the trap box below.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling shutdownNow() for a "quick exit" and losing the journal channel.</strong> <code>shutdownNow()</code> interrupts threads. <code>FileChannel</code> is interruptible: when an interrupted thread writes to it, the channel <strong>closes for everyone</strong> and other threads get <code>ClosedChannelException</code>. No functional test sees it, since it only happens when you shut down under load. The reference uses <code>shutdown()</code> for the timer and only waits for connection threads without interrupting them.</p></div>
<p>Part [6] holds two custom JFR events used in section 10. Paste it at the end of the file.</p>
<pre><code class="language-java">// ===== [6] Our own JFR events =====
@Name("ctcache.Command") @Label("CTCache command") @Category("CTCache")
@StackTrace(false) @Threshold("1 ms")
class CommandEvent extends Event { @Label("Command") String command; }

@Name("ctcache.Batch") @Label("Journal batch") @Category("CTCache") @StackTrace(false)
class BatchEvent extends Event { @Label("Records written") long records; }</code></pre>

<h3>9. Step 5: grade it, then break it on purpose</h3>
<p>Start the server by hand (terminal 1) and grade it from terminal 2:</p>
<pre><code class="language-bash">java 04-server.java --port 18861 --max-entries 100 --data-dir data --fsync always
java 05-cham.java 18861</code></pre>
<p>To avoid restarting by hand, <code>09-cham.java</code> does both passes (before and after a restart), with one shard and then four:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Runs the 14.1 checker against the reference server: online pass, restart, second pass. */
class Grade {
    static final String DIR = System.getProperty("dir", "");    // "" = current folder
    static final String JAVA = System.getProperty("java.home") + "/bin/java";

    static Process server(Path data, String shards) throws Exception {
        var p = new ProcessBuilder(JAVA, DIR + "04-server.java", "--port", "18864", "--max-entries", "100",
                "--data-dir", data.toString(), "--fsync", "always", "--shards", shards)
                .redirectErrorStream(true).start();
        var log = p.inputReader();
        for (String line; (line = log.readLine()) != null &amp;&amp; !line.contains("CTCache on"); ) { }
        return p;
    }
    static void check(String... extra) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(JAVA, DIR + "05-cham.java", "18864"));
        cmd.addAll(List.of(extra));
        new ProcessBuilder(cmd).inheritIO().start().waitFor();
    }
    public static void main(String[] args) throws Exception {
        for (String shards : List.of("1", "4")) {
            System.out.println("===== --shards " + shards);
            Path data = Files.createTempDirectory("grade");
            var s = server(data, shards);
            try { check(); } finally { s.destroy(); s.waitFor(); }
            Thread.sleep(2100);
            s = server(data, shards);
            try { check("after-restart"); } finally { s.destroy(); s.waitFor(); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java 09-cham.java</code></pre>
<div class="out">===== --shards 1
PASS ping
PASS set-get-del
PASS value-keeps-spaces
…
PASS stats
PASS prepare-restart
passed=17 failed=0
PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0
===== --shards 4
…
PASS stats
PASS prepare-restart
passed=17 failed=0
PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0</div>
<p>17/17 and 4/4. Note that four shards <strong>also pass</strong>, although LRU is then only approximate (14.1 showed it). A green checker does not prove exact LRU; it merely found no counterexample with its set of keys.</p>
<p>The checker never kills the server midway. <code>07-crash.java</code> does:</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

/** Starts the real server as a child process, then breaks things on purpose. */
class CrashDrill {
    static final String DIR = System.getProperty("dir", "");    // "" = current folder
    static final int PORT = 18862;
    static Process server;
    static BufferedReader log;

    static void start(Path data, String... extra) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(System.getProperty("java.home") + "/bin/java",
                DIR + "04-server.java", "--port", "" + PORT, "--data-dir", data.toString(),
                "--fsync", "always"));
        cmd.addAll(List.of(extra));
        server = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        log = server.inputReader();
        System.out.println("  server: " + log.readLine());     // recovery report
        log.readLine();                                        // "CTCache on ..."
    }
    static final class Client implements AutoCloseable {
        final Socket s = new Socket("127.0.0.1", PORT);
        final BufferedReader in;
        Client() throws IOException {
            s.setSoTimeout(5000);
            in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
        }
        String ask(String cmd) throws IOException {
            s.getOutputStream().write((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
            return in.readLine();
        }
        public void close() throws IOException { s.close(); }
    }
    static void show(Client c, String... cmds) throws IOException {
        for (String cmd : cmds)
            System.out.println("  " + (cmd.length() &gt; 30 ? cmd.substring(0, 30) + "..." : cmd)
                    + " -&gt; " + c.ask(cmd));
    }

    public static void main(String[] args) throws Exception {
        Path data = Files.createTempDirectory("ctcache");
        Path aof = data.resolve("ctcache.aof");
        try {
            System.out.println("1) kill -9 right after OK");
            start(data);
            try (var c = new Client()) { show(c, "SET a 1", "INCR n", "SAVE", "INCR n", "SET b 2"); }
            server.destroyForcibly().waitFor();
            start(data);
            try (var c = new Client()) { show(c, "GET a", "GET n", "GET b"); }

            System.out.println("2) torn last record");
            server.destroyForcibly().waitFor();
            Files.writeString(aof, "99 PUT price 0 25", StandardOpenOption.APPEND);  // no '&#92;n'
            start(data);
            try (var c = new Client()) { show(c, "GET price", "SET c 3"); }
            server.destroyForcibly().waitFor();
            start(data);
            try (var c = new Client()) { show(c, "GET c"); }

            System.out.println("3) SIGTERM with an idle connection still open");
            try (var idle = new Client()) {
                idle.ask("PING");
                long t0 = System.nanoTime();
                server.toHandle().destroy();                    // SIGTERM, pipes stay open
                System.out.println("  last line: " + log.readLine());
                System.out.println("  exit=" + server.waitFor() + ", stopped within 2 s: "
                        + (System.nanoTime() - t0 &lt; 2_000_000_000L));
                System.out.println("  idle client reads: " + idle.in.readLine());
            }

            System.out.println("4) limits");
            start(data, "--max-clients", "2", "--idle-timeout", "2");
            try (var c1 = new Client(); var c2 = new Client()) {
                c1.ask("PING"); c2.ask("PING");
                try (var c3 = new Client()) { System.out.println("  3rd client reads: " + c3.in.readLine()); }
                show(c1, "SET big " + "x".repeat(5000));
                Thread.sleep(2500);
                System.out.println("  silent client reads: " + c2.in.readLine());
            }
            server.destroyForcibly().waitFor();

            System.out.println("5) second server on the same data directory");
            start(data);
            var q = new ProcessBuilder(System.getProperty("java.home") + "/bin/java", DIR + "04-server.java",
                    "--port", "" + (PORT + 1), "--data-dir", data.toString()).redirectErrorStream(true).start();
            System.out.println("  " + q.inputReader().readLine());
            System.out.println("  exit=" + q.waitFor());
            server.destroyForcibly().waitFor();

            System.out.println("6) damage in the middle of the journal");
            Files.writeString(aof, "1000 PUT x 0 1&#92;ngarbage&#92;n1002 PUT y 0 2&#92;n", StandardOpenOption.APPEND);
            var p = new ProcessBuilder(System.getProperty("java.home") + "/bin/java", DIR + "04-server.java",
                    "--port", "" + PORT, "--data-dir", data.toString()).redirectErrorStream(true).start();
            p.inputReader().lines().filter(l -&gt; l.contains("corrupt"))
                    .forEach(l -&gt; System.out.println("  " + l));
            System.out.println("  exit=" + p.waitFor());
        } finally {
            if (server != null) server.destroyForcibly().waitFor(5, TimeUnit.SECONDS);
            try (var files = Files.list(data)) {
                for (Path f : files.toList()) Files.delete(f);
            }
            Files.delete(data);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 07-crash.java</code></pre>
<div class="out">1) kill -9 right after OK
  server: recovered snapshot=0 log=0 cutBytes=0
  SET a 1 -&gt; OK
  INCR n -&gt; INT 1
  SAVE -&gt; OK
  INCR n -&gt; INT 2
  SET b 2 -&gt; OK
  server: recovered snapshot=2 log=2 cutBytes=0
  GET a -&gt; VALUE 1
  GET n -&gt; VALUE 2
  GET b -&gt; VALUE 2
2) torn last record
  server: recovered snapshot=2 log=2 cutBytes=17
  GET price -&gt; NIL
  SET c 3 -&gt; OK
  server: recovered snapshot=2 log=3 cutBytes=0
  GET c -&gt; VALUE 3
3) SIGTERM with an idle connection still open
  last line: bye
  exit=143, stopped within 2 s: true
  idle client reads: null
4) limits
  server: recovered snapshot=2 log=3 cutBytes=0
  3rd client reads: ERR MAX_CLIENTS
  SET big xxxxxxxxxxxxxxxxxxxxxx... -&gt; ERR TOO_LONG
  silent client reads: null
5) second server on the same data directory
  server: recovered snapshot=2 log=3 cutBytes=0
  Exception in thread "main" java.lang.IllegalStateException: data directory is in use
  exit=1
6) damage in the middle of the journal
  Exception in thread "main" java.io.IOException: corrupt journal at line 5
  exit=1</div>
<p>Read it group by group: (1) after kill -9, <code>n</code> is 2 rather than 3, so nothing was replayed twice; (2) 17 bytes of torn tail were cut, and <code>c</code>, written afterwards, is still readable; (3) SIGTERM exits cleanly with code 143 and the idle connection is closed; (4) the three limits work; (5) a second process is refused; (6) damage in the middle of the file refuses startup. Not tested here: a real power cut.</p>

<h3>10. Step 6: load client, JFR recording and reading the results</h3>
<p>The load generator uses an <strong>open model</strong>: each request has a planned send time and latency is counted from it. Counting from the actual send would erase the time the client spent waiting for a slow server (coordinated omission, see 12.1). Because each connection waits for a reply before sending again, requests in flight never exceed the number of connections; that is a limit of this small tool.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.LockSupport;

/** Open-model load generator: every request has a planned send time. */
class LoadGen {
    static final int KEYS = 1000;
    static final String VALUE = "x".repeat(64);

    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(args[0]);
        int connections = Integer.parseInt(args[1]);
        int rate = Integer.parseInt(args[2]);                 // requests per second, all connections
        int warmup = Integer.parseInt(args[3]), seconds = Integer.parseInt(args[4]);

        long interval = 1_000_000_000L * connections / rate;  // per connection
        long start = System.nanoTime() + 200_000_000L;
        long measureFrom = start + warmup * 1_000_000_000L;
        long end = measureFrom + seconds * 1_000_000_000L;
        var latencies = new ConcurrentLinkedQueue&lt;long[]&gt;();
        var errors = new AtomicInteger();

        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int c = 0; c &lt; connections; c++) {
                int id = c;
                pool.execute(() -&gt; {
                    var random = new Random(id);
                    var mine = new long[(int) ((end - measureFrom) / interval) + 2];
                    int n = 0;
                    try (var s = new Socket("127.0.0.1", port)) {
                        s.setTcpNoDelay(true);
                        s.setSoTimeout(5000);
                        var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
                        var out = s.getOutputStream();
                        long planned = start + interval * id / connections;   // spread the starts
                        for (; planned &lt; end; planned += interval) {
                            for (long left; (left = planned - System.nanoTime()) &gt; 0; ) LockSupport.parkNanos(left);
                            String key = "k" + random.nextInt(KEYS);
                            String cmd = random.nextInt(10) &lt; 8 ? "GET " + key : "SET " + key + " " + VALUE;
                            out.write((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
                            String reply = in.readLine();
                            if (reply == null || reply.startsWith("ERR")) errors.incrementAndGet();
                            // measured from the PLANNED time, so waiting behind a slow reply counts
                            if (planned &gt;= measureFrom) mine[n++] = System.nanoTime() - planned;
                        }
                    } catch (IOException e) {
                        errors.incrementAndGet();
                    }
                    latencies.add(Arrays.copyOf(mine, n));
                });
            }
        }
        long[] all = latencies.stream().flatMapToLong(Arrays::stream).sorted().toArray();
        double elapsed = (System.nanoTime() - measureFrom) / 1e9;
        System.out.printf(Locale.ROOT, "n=%d err=%d req/s=%.0f p50=%.2f p95=%.2f p99=%.2f max=%.2f (ms)%n",
                all.length, errors.get(), all.length / elapsed,
                pct(all, 50), pct(all, 95), pct(all, 99), pct(all, 100));
    }
    static double pct(long[] sorted, int p) {                 // nearest-rank percentile
        if (sorted.length == 0) return Double.NaN;
        return sorted[Math.max(0, (int) Math.ceil(p / 100.0 * sorted.length) - 1)] / 1e6;
    }
}</code></pre>
<p><code>p99</code> (99th percentile) is the value that 99% of requests are faster than or equal to. <code>08-bench.java</code> compiles, starts the server, warms it up, measures three runs per <code>fsync</code> mode, then does one more run with JFR and takes a thread dump:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Compiles server and load generator, then runs the whole measurement by itself. */
class Bench {
    static final String DIR = System.getProperty("dir", "");    // "" = current folder
    static final String BIN = System.getProperty("java.home") + "/bin/";
    static final String PORT = "18863";

    static String run(String... cmd) throws Exception {
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(out);
        return out.strip();
    }
    static Process server(String fsync, Path data, String... jvmFlags) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(BIN + "java"));
        cmd.addAll(List.of(jvmFlags));
        cmd.addAll(List.of("-cp", DIR + "build", "CtCache", "--port", PORT, "--data-dir",
                data.toString(), "--fsync", fsync));
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        var log = p.inputReader();
        for (String line; (line = log.readLine()) != null &amp;&amp; !line.contains("CTCache on"); ) { }
        Thread.ofPlatform().daemon().start(() -&gt; log.lines().forEach(l -&gt; { }));
        return p;
    }
    static String load(int warmup, int seconds) throws Exception {
        return run(BIN + "java", "-cp", DIR + "build", "LoadGen", PORT, "32", "2000", "" + warmup, "" + seconds);
    }

    public static void main(String[] args) throws Exception {
        run(BIN + "javac", "-d", DIR + "build", DIR + "04-server.java", DIR + "06-load.java");
        System.out.println("32 connections, 2000 req/s planned, 80% GET, 64-byte values");
        for (String fsync : List.of("always", "everysec", "no")) {
            Path data = Files.createTempDirectory("bench");
            var s = server(fsync, data);
            try {
                load(3, 1);                                      // warm up, not reported
                for (int r = 1; r &lt;= 3; r++)
                    System.out.println("fsync=" + fsync + " run " + r + ": " + load(1, 5));
            } finally { s.destroy(); s.waitFor(); }
        }

        Path data = Files.createTempDirectory("bench");
        Path jfr = Path.of(DIR + "ctcache.jfr"), dump = Path.of(DIR + "threads.txt");
        var s = server("always", data, "-XX:StartFlightRecording=settings=profile,filename=" + jfr);
        try {
            var loader = new Thread(() -&gt; {
                try { System.out.println("fsync=always with JFR: " + load(3, 8)); }
                catch (Exception e) { throw new IllegalStateException(e); }
            });
            loader.start();
            Thread.sleep(7000);
            run(BIN + "jcmd", "" + s.pid(), "Thread.dump_to_file", "-overwrite", dump.toAbsolutePath().toString());
            String classic = run(BIN + "jcmd", "" + s.pid(), "Thread.print");
            loader.join();
            System.out.println("Thread.print lines with &#92;"conn-&#92;": "
                    + classic.lines().filter(l -&gt; l.contains("conn-")).count());
            System.out.println("dump_to_file lines with &#92;"conn-&#92;": "
                    + Files.readAllLines(dump).stream().filter(l -&gt; l.contains("&#92;"conn-")).count());
        } finally { s.destroy(); s.waitFor(); }
    }
}</code></pre>
<pre><code class="language-bash">java 08-bench.java</code></pre>
<div class="out">32 connections, 2000 req/s planned, 80% GET, 64-byte values
fsync=always run 1: n=10000 err=0 req/s=1994 p50=0.27 p95=8.33 p99=9.94 max=14.89 (ms)
fsync=always run 2: n=10000 err=0 req/s=1995 p50=0.28 p95=8.12 p99=9.65 max=14.84 (ms)
fsync=always run 3: n=10000 err=0 req/s=1995 p50=0.27 p95=8.01 p99=9.59 max=17.08 (ms)
fsync=everysec run 1: n=10000 err=0 req/s=1997 p50=0.29 p95=0.38 p99=0.46 max=10.13 (ms)
fsync=everysec run 2: n=10000 err=0 req/s=1998 p50=0.29 p95=0.38 p99=0.46 max=9.52 (ms)
fsync=everysec run 3: n=10000 err=0 req/s=1996 p50=0.30 p95=0.38 p99=0.47 max=11.81 (ms)
fsync=no run 1: n=10000 err=0 req/s=1998 p50=0.30 p95=0.38 p99=0.45 max=5.42 (ms)
fsync=no run 2: n=10000 err=0 req/s=1997 p50=0.29 p95=0.38 p99=0.43 max=5.01 (ms)
fsync=no run 3: n=10000 err=0 req/s=1997 p50=0.30 p95=0.37 p99=0.44 max=6.52 (ms)
fsync=always with JFR: n=16000 err=0 req/s=1996 p50=0.29 p95=8.31 p99=10.19 max=20.97 (ms)
Thread.print lines with "conn-": 0
dump_to_file lines with "conn-": 32</div>
<p>This is one run. Read it like this:</p>
<ul>
<li>All three modes keep up with 2000 requests per second without errors. So this is <strong>not</strong> a maximum-capacity measurement.</li>
<li>p50 values are close, because 80% are GETs that never touch the disk.</li>
<li>The difference is in the tail: <code>always</code> shows p95 around 8 ms and p99 around 10 ms, while the other two modes stayed under 0.5 ms at p99 in this run. That is the price of "OK means it is on disk".</li>
<li><code>max</code> swings widely between runs. Do not conclude anything from one max value.</li>
</ul>
<p>A measurement is only the symptom. To learn where the time goes, read the JFR recording:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;
import jdk.jfr.consumer.*;

/** Answers three questions from the recording made by 08-bench.java. */
class ReadJfr {
    public static void main(String[] args) throws Exception {
        var events = RecordingFile.readAllEvents(Path.of(args[0]));
        var batches = of(events, "ctcache.Batch");
        long records = batches.stream().mapToLong(e -&gt; e.getLong("records")).sum();
        System.out.println("1) journal batches=" + batches.size() + " records=" + records
                + " largest=" + batches.stream().mapToLong(e -&gt; e.getLong("records")).max().orElse(0));
        print("   batch duration", batches);
        var slow = of(events, "ctcache.Command");
        var byName = new TreeMap&lt;String, Integer&gt;();
        slow.forEach(e -&gt; byName.merge(e.getString("command"), 1, Integer::sum));
        System.out.println("2) commands slower than 1 ms, by name: " + byName);
        System.out.println("3) jdk.FileForce above the profile threshold: " + of(events, "jdk.FileForce").size());
        print("   force duration", of(events, "jdk.FileForce"));
        System.out.println("   jdk.JavaMonitorEnter: " + of(events, "jdk.JavaMonitorEnter").size()
                + ", jdk.VirtualThreadPinned: " + of(events, "jdk.VirtualThreadPinned").size());
        var parked = new TreeMap&lt;String, Integer&gt;();
        for (var e : of(events, "jdk.ThreadPark")) {
            var thread = e.getThread();
            if (thread != null &amp;&amp; thread.getJavaName().startsWith("conn-"))
                parked.merge(e.getClass("parkedClass").getName(), 1, Integer::sum);
        }
        System.out.println("   jdk.ThreadPark on conn-* threads: " + parked);
    }
    static List&lt;RecordedEvent&gt; of(List&lt;RecordedEvent&gt; all, String name) {
        return all.stream().filter(e -&gt; e.getEventType().getName().equals(name)).toList();
    }
    static void print(String label, List&lt;RecordedEvent&gt; list) {
        long[] ns = list.stream().mapToLong(e -&gt; e.getDuration().toNanos()).sorted().toArray();
        if (ns.length == 0) return;
        System.out.printf(Locale.ROOT, "%s: median=%.1f ms, max=%.1f ms%n",
                label, ns[ns.length / 2] / 1e6, ns[ns.length - 1] / 1e6);
    }
}</code></pre>
<pre><code class="language-bash">java 10-doc-jfr.java ctcache.jfr
jfr summary ctcache.jfr
jfr print --events jdk.FileForce ctcache.jfr</code></pre>
<div class="out">1) journal batches=2230 records=4349 largest=12
   batch duration: median=4.4 ms, max=13.2 ms
2) commands slower than 1 ms, by name: {GET=26, SET=4349}
3) jdk.FileForce above the profile threshold: 7
   force duration: median=10.9 ms, max=13.1 ms
   jdk.JavaMonitorEnter: 0, jdk.VirtualThreadPinned: 0
   jdk.ThreadPark on conn-* threads: {}</div>
<p>An excerpt of <code>jfr summary</code> (columns: event name, count, bytes in the file):</p>
<div class="out"> Event Type                              Count  Size (bytes) 
=============================================================
 jdk.SocketRead                          19097        848105
 ctcache.Command                          4375         83125
 ctcache.Batch                            2230         33450
 jdk.ThreadPark                            914         35105
…
 jdk.FileForce                               7           209
…
 jdk.JavaMonitorEnter                        0             0
…
 jdk.VirtualThreadPinned                     0             0</div>
<p>One <code>jdk.FileForce</code> event shows the exact call path (excerpt):</p>
<div class="out">jdk.FileForce {
  startTime = 06:04:23.159 (2026-12-06)
  duration = 11.1 ms
  stackTrace = [
    sun.nio.ch.FileChannelImpl.force(boolean) line: 62
    Journal.commit(long) line: 510
    Store.write(String, Store$Change) line: 332
    Store.set(String, String) line: 350
    Commands.execute(String) line: 208
    ...
  ]</div>
<table><thead><tr><th>What you see</th><th>What you may conclude</th><th>What you may not yet</th></tr></thead><tbody>
<tr><td>Commands slower than 1 ms: SET 4349, GET 26</td><td>Exactly the number of records: every SET took over 1 ms</td><td>Why 26 GETs were slow (check timestamps, GC)</td></tr>
<tr><td>4349 records in 2230 batches, largest 12</td><td>Group commit really batches</td><td>How much faster it makes things (no unbatched version was measured)</td></tr>
<tr><td>Batch duration: median 4.4 ms</td><td>Most SET latency is the disk; a p99 of about two forces fits "wait for the previous batch, then mine"</td><td>That is a hypothesis, not proven per request</td></tr>
<tr><td><code>jdk.SocketRead</code> tops the table</td><td>Threads waiting for the client's next command</td><td>It is not a slow server</td></tr>
<tr><td><code>jdk.ExecutionSample</code> only 1</td><td>At this load Java code was hardly on the CPU when sampled</td><td>What happens at higher load</td></tr>
<tr><td>No <code>jdk.ThreadPark</code> on <code>conn-*</code></td><td>JDK 21 records no ThreadPark when a virtual thread parks; to see waiting for the <code>io</code> lock use a thread dump (<code>dump_to_file</code>) or put your own JFR event around <code>io.lock()</code></td><td>"There is no lock contention" is wrong</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "0 events" as "it never happened".</strong> The JDK 21 <code>profile</code> configuration sets a 10 ms threshold for <code>jdk.FileForce</code>, <code>jdk.SocketRead</code>, <code>jdk.ThreadPark</code> and <code>jdk.JavaMonitorEnter</code>. Only 7 FileForce events does not mean 7 forces: our own <code>ctcache.Batch</code> event (no threshold) counted 2230 batches. <code>JavaMonitorEnter</code> is zero for another reason too: the store and journal use <code>ReentrantLock</code>, not monitors. On a platform thread a <code>ReentrantLock</code> wait appears as <code>ThreadPark</code> (if above the threshold); on a virtual thread in JDK 21 there is no such event, so lowering the threshold would not show it either.</p></div>
<p>Do not take this on trust. <code>12-park.java</code> removes the threshold entirely, then makes a platform thread and a virtual thread each wait 200 ms for a lock:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.concurrent.locks.ReentrantLock;
import jdk.jfr.Recording;
import jdk.jfr.consumer.RecordingFile;

/** Same 200 ms wait for a lock, once on a platform thread, once on a virtual thread. */
class ParkEvents {
    public static void main(String[] args) throws Exception {
        for (var builder : new Thread.Builder[] { Thread.ofPlatform().name("waiter-platform"),
                                                  Thread.ofVirtual().name("waiter-virtual") }) {
            var lock = new ReentrantLock();
            Path file = Files.createTempFile("park", ".jfr");
            try (var rec = new Recording()) {
                rec.enable("jdk.ThreadPark").withoutThreshold();   // record every park
                rec.start();
                lock.lock();
                long[] waited = {0};
                Thread t = builder.start(() -&gt; {
                    long t0 = System.nanoTime();
                    lock.lock();
                    waited[0] = (System.nanoTime() - t0) / 1_000_000;
                    lock.unlock();
                });
                Thread.sleep(200);
                lock.unlock();
                t.join();
                rec.stop();
                rec.dump(file);
                long events = RecordingFile.readAllEvents(file).stream()
                        .filter(e -&gt; e.getThread() != null &amp;&amp; t.getName().equals(e.getThread().getJavaName()))
                        .count();
                System.out.println(t.getName() + ": waited &gt;= 150 ms: " + (waited[0] &gt;= 150)
                        + ", jdk.ThreadPark events: " + events);
            } finally { Files.delete(file); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java 12-park.java</code></pre>
<div class="out">waiter-platform: waited &gt;= 150 ms: true, jdk.ThreadPark events: 1
waiter-virtual: waited &gt;= 150 ms: true, jdk.ThreadPark events: 0</div>
<p>Both really waited; only the platform thread left an event. The reason is in <code>LockSupport.park</code> in JDK 21 (excerpt): a virtual thread branches to <code>VirtualThreads.park()</code> and never reaches <code>Unsafe.park</code>, where HotSpot emits <code>jdk.ThreadPark</code>.</p>
<pre><code class="language-java">if (t.isVirtual()) {
    VirtualThreads.park();
} else {
    U.park(false, 0L);
}</code></pre>
<p>So the <code>{}</code> on the last line of <code>10-doc-jfr.java</code> says nothing about how long connections waited for locks.</p>
<p>The thread dump taken under load: <code>Thread.print</code> shows no <code>conn-</code> thread, <code>Thread.dump_to_file</code> shows all 32. In this capture most were waiting on a socket read; one was waiting for the <code>io</code> lock, that is, queueing for the write batch (excerpt):</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.dump_to_file -overwrite threads.txt</code></pre>
<div class="out">#64 "conn-24" virtual
…
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:1024)
      java.base/java.util.concurrent.locks.ReentrantLock$Sync.lock(ReentrantLock.java:153)
      java.base/java.util.concurrent.locks.ReentrantLock.lock(ReentrantLock.java:322)
      Journal.commit(04-server.java:502)
      Store.write(04-server.java:332)
      Store.set(04-server.java:350)
      Commands.execute(04-server.java:208)</div>
<p>A <code>.jfr</code> file also contains environment variables (the <code>jdk.InitialEnvironmentVariable</code> event appears in the summary). Do not push it to a public git repository without scrubbing it, see 12.2.</p>

<h3>11. Limits of the reference: say them before you are asked</h3>
<table><thead><tr><th>Limit</th><th>Consequence</th><th>Way to fix</th></tr></thead><tbody>
<tr><td>Memory changes before the disk confirms</td><td>Other connections can read a value that is not durable yet; if the disk fails, memory is ahead of the journal</td><td>State it in the README, or publish only after commit</td></tr>
<tr><td>The directory is not forced after renaming</td><td>Power loss right after SAVE: no promise</td><td>Learn how to sync a directory on the target file system</td></tr>
<tr><td>SAVE builds the whole snapshot in memory</td><td>A large store pauses long and uses much heap</td><td>Stream it, or snapshot in parts with their own marks</td></tr>
<tr><td>No automatic SAVE</td><td>The AOF grows forever and startup slows</td><td>Trigger on a timer or on file size</td></tr>
<tr><td>Lowering <code>--max-entries</code> between runs</td><td>Entries evicted during recovery get no DEL record</td><td>SAVE right after recovery</td></tr>
<tr><td>Socket writes have no time limit</td><td>A client that refuses to read holds a slot forever; at shutdown <code>stop()</code> waits the full 5 seconds and the journal closes while that session is still alive</td><td>A watchdog that closes overdue sockets</td></tr>
<tr><td>No password, no TLS</td><td>Anyone who can connect has full control</td><td>Listen on 127.0.0.1 only (as specified)</td></tr>
</tbody></table>
<p>To run in Docker on a VPS one thing is missing: it listens only on the container's loopback, so a published port cannot reach it. Add a listen-address option as lesson 14.1 describes.</p>

<h3>How it is done at work</h3>
<ul>
<li><strong>Use existing tools first.</strong> For a real cache use <a href="/courses/redis">Redis</a> or an in-process library. Writing your own is for learning, or for a requirement nothing existing meets.</li>
<li><strong>Review concurrent code</strong> with concrete questions: which lock guards which field, in which order are two locks taken, is there I/O while a lock is held.</li>
<li><strong>Record decisions</strong> (ADR, architecture decision record): "virtual threads, not a Selector, because …; revisit when …".</li>
<li><strong>Numbers come with commands.</strong> An optimisation pull request needs a before/after table and how to rerun it.</li>
<li><strong>Rehearse recovery</strong> regularly instead of just trusting that a backup file exists.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 · (Fresher)</strong> "Which parts did you split the server into?" <em>Model answer:</em> network, commands, store, disk; dependencies go one way. <em>Why follow-up:</em> "Why may the command layer not hold a Socket?" So the store and commands can be tested without a network, and changing the network model leaves the data rules alone. <em>Common mistake:</em> listing class names without the boundaries.</p>
<p><strong>2 · (1–2 years)</strong> "Why not a pool of 200 threads?" <em>Model answer:</em> cache connections mostly wait; with a fixed pool connection 201 is not served even with an idle CPU. Give each connection a virtual thread and set resource limits with a Semaphore. <em>Why follow-up:</em> "Why not pool virtual threads to limit them?" Pools exist to reuse expensive things; virtual threads are cheap, and what needs limiting is connections. <em>Further follow-up:</em> "What happens to the carrier when a virtual thread calls <code>force()</code>?" On JDK 21 it is not unmounted: the virtual thread holds the whole carrier until the force returns, and <code>Blocker.begin()</code> lets the carrier pool grow briefly to compensate. Waiting for the <code>io</code> lock does unmount. <em>Common mistake:</em> "virtual threads make code run faster", or "virtual threads yield on any I/O".</p>
<p><strong>3 · (3–4 years)</strong> "What does your group commit guarantee, and what not?" <em>Model answer:</em> a command replies OK only once its sequence number has been written (and forced, in always mode) by itself or by an earlier thread. It does not guarantee that others cannot see the value earlier. <em>Why follow-up:</em> "Why is it still right to set <code>written</code> before <code>force</code> finishes?" Every reader of <code>written</code> holds the <code>io</code> lock, so sees it only after the writer is done; if force fails, the <code>broken</code> flag blocks later commands. <em>Common mistake:</em> no answer to "what if force throws".</p>
<p><strong>4 · (3–4 years)</strong> "Your p99 is 10 ms. How do you find the cause?" <em>Model answer:</em> separate by fsync mode, look at command and batch events in JFR, use a thread dump to see who waits for whom. <em>Why follow-up:</em> "Why would a CPU profiler not help here?" The time is waiting time; execution samples are nearly empty. Also, JFR on JDK 21 does not record virtual-thread parks, so lock waits need <code>dump_to_file</code> or your own event. <em>Common mistake:</em> guessing "it is GC" with no event as evidence.</p>
<p><strong>5 · (3–4 years)</strong> "One lock for the whole store: when would you change it?" <em>Model answer:</em> when measurements show significant lock waiting under the target load; then shard and accept approximate LRU. <em>Why follow-up:</em> "Why not a ReadWriteLock for GET?" GET changes the LRU order, so it is a write. <em>Common mistake:</em> sharding and forgetting the global limit and a consistent SAVE.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>03-luong.java</code> and <code>02-phuc-hoi-bay.java</code>; predict each output line first.</li>
<li>Assemble <code>04-server.java</code> from the six parts and run <code>09-cham.java</code> (you need <code>05-cham.java</code> too).</li>
<li>In <code>Store.restore</code>, delete the line <code>s.remove(key);</code> in the expired branch. Rerun <code>09-cham.java</code> and <code>07-crash.java</code>: does any line turn red? Write a test that catches this bug (hint: <code>SET k v</code>, <code>EXPIRE k 1</code>, stop, wait 2 seconds, start, <code>GET k</code>), then restore the line.</li>
<li>Run <code>08-bench.java</code>, then <code>10-doc-jfr.java ctcache.jfr</code>. Write your machine's table into <code>docs/performance.md</code>.</li>
</ol><p><strong>Done when:</strong> the checker prints <code>passed=17 failed=0</code> and <code>passed=4 failed=0</code>; your test is red without that line and green with it; the document has a table of numbers with commands and one sentence citing the <code>ctcache.Batch</code> event.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer</span><span class="v">A group of code with one responsibility that depends only downward.</span></div>
<div class="kv"><span class="k">Shard</span><span class="v">A part of the store with its own lock and LRU.</span></div>
<div class="kv"><span class="k">Group commit</span><span class="v">Several commands share one write and force.</span></div>
<div class="kv"><span class="k">Torn tail</span><span class="v">A last record that was only partly written.</span></div>
<div class="kv"><span class="k">Open model</span><span class="v">Requests arrive on schedule without waiting for the server to be free.</span></div>
<div class="kv"><span class="k">Event threshold</span><span class="v">JFR drops events shorter than this.</span></div>
<div class="kv"><span class="k">Graceful shutdown</span><span class="v">Stop taking work, finish what is running, force to disk, exit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Split into four layers with one-way dependencies; every building step has a check.</li>
<li>Exact LRU needs access order and a lock; sharding or sampling trades accuracy for concurrency.</li>
<li>Change memory and queue the record under one lock; wait for the disk after releasing it.</li>
<li>Recovery must handle expired records, sequence numbers and torn tails; do not interrupt a thread writing a FileChannel.</li>
<li>In this run the price of <code>always</code> showed at p95/p99, and JFR pointed at the disk force.</li>
<li>A green checker is necessary, not sufficient; write down the limits of your version.</li>
</ul>
<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener"><span class="lc-ico">🧵</span><span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads</span><span class="lc-sub">When to use virtual threads, and why not to pool them.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">FileChannel Javadoc (Java 21)</span><span class="lc-sub">Read about force, truncate and interruptible channels.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">The jfr command (JDK 21)</span><span class="lc-sub">summary, print and event filtering.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.2 · Dựng CTCache</span>
<h2>Máy chủ cache tốt được dựng từng tầng, và mỗi tầng phải có cách chứng minh nó đúng</h2>
<p class="lead">Bài 14.1 nói CTCache phải làm gì. Bài này dựng một bản làm mẫu chạy được: chia tầng, chọn cấu trúc dữ liệu và mô hình luồng, ghi đĩa, rồi chấm, phá, đo tải và đọc bản ghi JFR (Java Flight Recorder — hộp đen của JVM). Mọi output đều từ lần chạy thật.</p>
<div class="callout warn"><p>Hãy tự làm tới ít nhất mốc M2 của bài 14.1 trước khi đọc mã. Bản mẫu là <strong>một</strong> lời giải, không phải lời giải duy nhất. Chép nguyên rồi nộp thì bạn sẽ không trả lời được câu "vì sao" ở buổi bảo vệ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-18-1-thiet-ke-capstone">Spring Boot 18.1</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a>: capstone cần thiết kế trước khi viết, và AOF (Append-Only File — tệp chỉ ghi nối vào cuối) là cuốn nhật ký để dựng lại dữ liệu. Ở đây không có Spring, không có Redis: bạn tự viết từng tầng bằng Java thuần.</p></div>
<p>Những thứ đã học trong khoá sẽ chỉ được nhắc tên và dẫn link: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">đặc tả 14.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">LRU bằng LinkedHashMap (3.3)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">ConcurrentHashMap (3.4)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">Selector (5.3)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">virtual thread (10.2)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">đo cho đúng (12.1)</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">JFR (12.2)</a>.</p>

<h3>0. Chạy thử từng bước: chuẩn bị và đường đi của bài</h3>
<p>Tạo một thư mục trống, đặt các tệp đúng tên dưới đây vào đó và đứng trong thư mục ấy mà chạy. Chỉ cần JDK 21, không cần thư viện ngoài. Tệp <code>05-cham.java</code> chính là chương trình chấm <code>07-cham.java</code> của bài 14.1, đổi tên.</p>
<table><thead><tr><th>Tệp</th><th>Việc của nó</th></tr></thead><tbody>
<tr><td><code>01-lru-chon.java</code></td><td>So hai cách làm LRU (least recently used — bỏ mục lâu không dùng nhất)</td></tr>
<tr><td><code>02-phuc-hoi-bay.java</code></td><td>Bốn bẫy khi ghi và khôi phục</td></tr>
<tr><td><code>03-luong.java</code></td><td>Đếm luồng của hai mô hình</td></tr>
<tr><td><code>04-server.java</code></td><td>Bản làm mẫu CTCache (sáu phần, dán nối tiếp vào một tệp)</td></tr>
<tr><td><code>05-cham.java</code>, <code>09-cham.java</code></td><td>Chấm hộp đen và tự khởi động lại</td></tr>
<tr><td><code>07-crash.java</code></td><td>Cố ý phá máy chủ</td></tr>
<tr><td><code>06-load.java</code>, <code>08-bench.java</code></td><td>Bộ phát tải và lượt đo trọn gói</td></tr>
<tr><td><code>10-doc-jfr.java</code></td><td>Đọc bản ghi JFR</td></tr>
<tr><td><code>12-park.java</code></td><td>JFR ghi gì khi hai loại luồng chờ khoá</td></tr>
</tbody></table>
<p>Các cổng 18861–18864 phải đang trống. Nếu terminal báo không có lệnh <code>jfr</code>, hãy gọi nó bằng đường dẫn đầy đủ trong thư mục <code>bin</code> của JDK. Mọi số đo trong bài: đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác.</p>

<h3>1. Kiến trúc: tầng mạng, tầng lệnh, tầng lưu, tầng đĩa</h3>
<p><strong>Kiến trúc</strong> ở đây chỉ là câu trả lời cho: "việc nào nằm ở đâu, và ai được biết về ai". Liên tưởng một quầy gửi đồ: người đứng cửa nhận phiếu (mạng), người đọc phiếu xem khách muốn gì (lệnh), người giữ tủ (kho), người ghi sổ (đĩa). Người đứng cửa không cần biết tủ có mấy ngăn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NetServer (mạng)</span><span class="lz-v">Nhận byte, cắt dòng, giới hạn kết nối và thời gian im lặng. Không biết "khoá" là gì.</span></div>
<div class="lz-layer"><span class="lz-k">Commands (lệnh)</span><span class="lz-v">Đổi một dòng chữ thành một lời gọi kho; đổi lỗi cú pháp thành dòng ERR. Không biết socket.</span></div>
<div class="lz-layer"><span class="lz-k">Store + Shard (kho)</span><span class="lz-v">Khoá, giá trị, TTL (time to live — thời gian sống), LRU, thống kê. Mọi bất biến (invariant — điều luôn phải đúng) về dữ liệu nằm ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Journal (đĩa)</span><span class="lz-v">AOF, snapshot (ảnh chụp toàn bộ dữ liệu), khôi phục. Chỉ biết bản ghi dạng chữ.</span></div>
</div>
<p>Mũi tên phụ thuộc chỉ đi xuống. Nếu mai bạn đổi mạng sang Selector, chỉ tầng trên cùng thay đổi. Người làm Node.js sẽ thấy quen: giống tách router Express, service và repository, để SQL không nằm trong route.</p>
<p>Đường đi của lệnh <code>SET price 100</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt dòng</span><span class="lz-d">NetServer gom byte tới khi gặp xuống dòng, rồi mới giải mã UTF-8.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hiểu lệnh</span><span class="lz-d">Commands kiểm tên, tham số, độ dài khoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giữ khoá mảnh</span><span class="lz-d">Sửa bộ nhớ và xếp bản ghi vào hàng chờ, cùng một vùng khoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhả khoá, chờ đĩa</span><span class="lz-d">Journal ghi cả mẻ đang chờ; chế độ always thì ép xuống đĩa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trả OK</span><span class="lz-d">Không giữ khoá nào khi ghi ra socket.</span></div>
</div>

<h3>2. Dựng theo thứ tự nào để lúc nào cũng có thứ chạy được</h3>
<p>Đừng viết cả máy chủ rồi mới chạy. Mỗi bước dưới đây kết thúc bằng một phép kiểm. Giống làm bài LAB211: chạy được chức năng 1 rồi mới sang chức năng 2.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giao thức và đường mạng</div><div class="lz-nsub">Kiểm: bảy dòng đầu của bộ chấm xanh.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kho có khoá, INCR, LRU</div><div class="lz-nsub">Kiểm: incr-8-clients-x-500 và lru-100.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">TTL: hết hạn lười và dọn chủ động</div><div class="lz-nsub">Kiểm: các dòng expire và expired.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhật ký, ảnh chụp, khôi phục</div><div class="lz-nsub">Kiểm: lượt after-restart và kill -9.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Vòng đời: giới hạn, tắt gọn</div><div class="lz-nsub">Kiểm: chương trình phá.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Đo tải và chẩn đoán</div><div class="lz-nsub">Kiểm: bảng số có lệnh và tệp output đi kèm.</div></div></div>
</div>

<h3>3. Chọn cấu trúc cho tầng lưu: ConcurrentHashMap, LRU và TTL</h3>
<p>Ý đầu tiên của nhiều người là "kho thì dùng <code>ConcurrentHashMap</code>". Nhưng nó không nhớ thứ tự dùng. Muốn biết mục nào lâu nhất chưa dùng, bạn phải tự giữ thêm thông tin. Hai hướng phổ biến: (A) <code>LinkedHashMap</code> theo thứ tự truy cập, có khoá bảo vệ; (B) <code>ConcurrentHashMap</code> với tem "lần dùng cuối", khi đầy thì lấy mẫu vài khoá và đuổi cái cũ nhất trong mẫu (LRU gần đúng). Thử bằng một kịch bản: 100 khoá, 50 khoá đầu được đọc lại, rồi chèn thêm 50 khoá mới.</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

class LruChoice {
    static final int CAPACITY = 100;

    // A) LinkedHashMap theo thứ tự truy cập: LRU chính xác, nhưng get nào cũng phải giữ khoá
    static int exact() {
        var map = new LinkedHashMap&lt;Integer, String&gt;(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry&lt;Integer, String&gt; e) { return size() &gt; CAPACITY; }
        };
        for (int k = 0; k &lt; 100; k++) map.put(k, "v");
        for (int k = 0; k &lt; 50; k++) map.get(k);          // khoá 0..49 là khoá nóng
        for (int k = 100; k &lt; 150; k++) map.put(k, "v");  // 50 khoá mới đẩy 50 khoá ra
        return hotLost(map.keySet());
    }

    // B) ConcurrentHashMap + tem "lần dùng cuối": chọn cái cũ nhất trong 5 khoá ngẫu nhiên
    static int sampled(long seed) {
        var lastUsed = new ConcurrentHashMap&lt;Integer, Long&gt;();
        var random = new Random(seed);
        long clock = 0;                                    // đồng hồ logic, để chạy lại ra y hệt
        for (int k = 0; k &lt; 100; k++) lastUsed.put(k, ++clock);
        for (int k = 0; k &lt; 50; k++) lastUsed.put(k, ++clock);
        for (int k = 100; k &lt; 150; k++) {
            var keys = new ArrayList&lt;&gt;(lastUsed.keySet()); // O(n): chỉ chấp nhận trong demo
            int victim = keys.get(random.nextInt(keys.size()));
            for (int i = 1; i &lt; 5; i++) {
                int other = keys.get(random.nextInt(keys.size()));
                if (lastUsed.get(other) &lt; lastUsed.get(victim)) victim = other;
            }
            lastUsed.remove(victim);
            lastUsed.put(k, ++clock);
        }
        return hotLost(lastUsed.keySet());
    }

    static int hotLost(Set&lt;Integer&gt; left) {
        int lost = 0;
        for (int k = 0; k &lt; 50; k++) if (!left.contains(k)) lost++;
        return lost;
    }

    public static void main(String[] args) {
        System.out.println("exact LRU (LinkedHashMap) : hot keys evicted = " + exact());
        for (long seed = 1; seed &lt;= 3; seed++)
            System.out.println("sampled (CHM), seed " + seed + "     : hot keys evicted = " + sampled(seed));
    }
}</code></pre>
<pre><code class="language-bash">java 01-lru-chon.java</code></pre>
<div class="out">exact LRU (LinkedHashMap) : hot keys evicted = 0
sampled (CHM), seed 1     : hot keys evicted = 13
sampled (CHM), seed 2     : hot keys evicted = 11
sampled (CHM), seed 3     : hot keys evicted = 10</div>
<p>Bản A không mất khoá nóng nào. Bản B mất một số khoá nóng, khác nhau theo hạt giống ngẫu nhiên. B không "sai": nó đổi độ chính xác lấy việc đọc không phải xếp hàng. Cách lấy mẫu trong demo chép toàn bộ tập khoá nên chậm; bản thật cần một cách chọn ngẫu nhiên rẻ hơn.</p>
<table><thead><tr><th>Phương án</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>A, một mảnh</td><td>LRU chính xác, mã ngắn, một khoá bảo vệ mọi bất biến</td><td>Mọi lệnh trên kho xếp hàng ở một khoá</td></tr>
<tr><td>A, nhiều mảnh (shard)</td><td>Lệnh ở mảnh khác nhau không chờ nhau</td><td>LRU chỉ đúng trong từng mảnh</td></tr>
<tr><td>B</td><td>GET không cần khoá của cả kho</td><td>LRU gần đúng; khó giữ đúng giới hạn số mục khi nhiều luồng cùng chèn</td></tr>
</tbody></table>
<p>Bản mẫu chọn <strong>A có chia mảnh</strong>, mặc định một mảnh (<code>--shards 1</code>). Lý do: đặc tả đòi LRU kiểm được và SIZE không vượt giới hạn; và chưa có số đo nào nói khoá là nút thắt. <code>ConcurrentHashMap</code> vẫn có mặt, ở chỗ không cần thứ tự: tập các socket đang mở. Nếu bạn chọn B, hãy ghi trong README và dùng <code>compute</code> cho mọi lệnh đọc-sửa-ghi.</p>
<p>Vì sao không dùng <code>removeEldestEntry</code> như bài 3.3? Đây là đoạn gọi nó, tệp <code>LinkedHashMap.java</code> của JDK 21, hàm <code>afterNodeInsertion</code>:</p>
<pre><code class="language-java">void afterNodeInsertion(boolean evict) { // possibly remove eldest
    LinkedHashMap.Entry&lt;K,V&gt; first;
    if (evict &amp;&amp; (first = head) != null &amp;&amp; removeEldestEntry(first)) {
        K key = first.key;
        removeNode(hash(key), key, null, false, true);
    }
}</code></pre>
<p>Nó chạy <em>sau</em> khi đã chèn và chỉ đưa cho bạn mục đầu danh sách. CTCache cần làm trước khi chèn hai việc: dọn mục đã hết hạn (đừng đuổi mục sống khi còn "xác chết" chiếm chỗ), và ghi <code>DEL</code> vào nhật ký đúng thứ tự. Viết thẳng trong hàm <code>insert</code> rõ hơn.</p>
<p><strong>TTL</strong> cần thêm một chỉ mục thứ hai: một <code>TreeSet</code> xếp theo mốc hết hạn. Giống sổ hẹn trả đồ xếp theo ngày: muốn biết món nào quá hạn chỉ cần nhìn trang đầu, không phải lục cả kho. Cứ 100 ms một luồng hẹn giờ gỡ các mục ở đầu sổ.</p>

<h3>4. Virtual thread hay Selector cho tầng mạng</h3>
<p>Một cache có nhiều kết nối nằm im chờ lệnh. Giống quán có nhiều bàn: hoặc mỗi bàn một người phục vụ đứng chờ (platform thread — luồng gắn một luồng hệ điều hành), hoặc một người chạy quanh xem bàn nào giơ tay (Selector), hoặc người phục vụ "ảo" chỉ chiếm chỗ thật khi có việc (virtual thread — luồng ảo do JVM xếp lịch).</p>
<pre><code class="language-java">import java.io.*;
import java.lang.management.ManagementFactory;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

class ThreadModels {
    static void measure(String name, ExecutorService pool, int connections) throws Exception {
        var mx = ManagementFactory.getThreadMXBean();      // chỉ đếm platform thread
        try (pool; var server = new ServerSocket(0, 1024, InetAddress.getLoopbackAddress())) {
            int before = mx.getThreadCount();
            var clients = new ArrayList&lt;Socket&gt;();
            var started = new CountDownLatch(connections);
            for (int i = 0; i &lt; connections; i++) {
                clients.add(new Socket(server.getInetAddress(), server.getLocalPort()));
                Socket s = server.accept();
                pool.execute(() -&gt; {
                    started.countDown();
                    try (s) { s.getInputStream().read(); }   // chờ một lệnh
                    catch (IOException e) { throw new UncheckedIOException(e); }
                });
            }
            started.await();
            Thread.sleep(500);
            System.out.println(name + ": " + connections + " idle connections, platform threads +"
                    + (mx.getThreadCount() - before));
            for (Socket c : clients) c.close();
        }
    }
    public static void main(String[] args) throws Exception {
        measure("platform thread per connection", Executors.newCachedThreadPool(), 500);
        measure("virtual thread per connection ", Executors.newVirtualThreadPerTaskExecutor(), 500);
    }
}</code></pre>
<pre><code class="language-bash">java 03-luong.java</code></pre>
<div class="out">platform thread per connection: 500 idle connections, platform threads +500
virtual thread per connection : 500 idle connections, platform threads +5</div>
<p>500 kết nối im lặng làm tăng đúng 500 platform thread ở mô hình đầu. Ở mô hình luồng ảo chỉ tăng vài luồng nền (con số cụ thể có thể khác ở máy bạn). Phép đo này chỉ nói về số luồng, không nói mô hình nào nhanh hơn.</p>
<table><thead><tr><th>Tiêu chí</th><th>Virtual thread, đọc chặn</th><th>Selector</th></tr></thead><tbody>
<tr><td>Cắt dòng</td><td>Một vòng <code>read()</code> thẳng từ trên xuống</td><td>Tự giữ bộ đệm dở dang cho từng kết nối</td></tr>
<tr><td>Client đọc chậm</td><td>Chỉ luồng của nó đứng chờ</td><td>Tự quản hàng đợi ghi và <code>OP_WRITE</code></td></tr>
<tr><td>Lệnh chờ đĩa</td><td>Viết thẳng được. Chờ khoá <code>io</code> thì luồng ảo được tháo ra; lúc <code>write</code>/<code>force</code> nó chiếm cả carrier, JDK bù thêm carrier</td><td>Phải đẩy sang pool khác, rồi đưa kết quả về</td></tr>
<tr><td>Đọc thread dump</td><td>Mỗi kết nối một ngăn xếp có tên</td><td>Chỉ thấy vòng lặp sự kiện</td></tr>
</tbody></table>
<p>Mốc 5 bạn đã viết bản Selector. Bản cuối chuyển sang virtual thread vì chế độ <code>always</code> bắt lệnh ghi phải chờ đĩa, và chờ trong một vòng lặp sự kiện là chặn mọi người. Giữ Selector cũng được, nếu bạn xử lý được chuyện đó. Với Node.js: một event loop giống Selector; <code>await</code> cho bạn cảm giác viết tuần tự mà luồng ảo của Java cũng đem lại.</p>
<p><strong>Đừng hiểu "luồng ảo chờ thì không tốn gì" cho mọi kiểu chờ.</strong> Carrier (luồng chở) là platform thread đang chạy hộ luồng ảo; mặc định số carrier bằng số lõi. Hình dung carrier là người phục vụ thật, luồng ảo là tờ phiếu việc. Có hai kiểu chờ rất khác nhau trên đường ghi của bản mẫu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chờ khoá io</span><span class="lz-t">Được tháo ra</span><span class="lz-d">Luồng ảo đỗ, rời carrier. Carrier đi chạy luồng ảo khác, ví dụ một GET.</span></div>
<div class="lz-step"><span class="lz-k">write / force</span><span class="lz-t">Không tháo được</span><span class="lz-d">Trên JDK 21, thao tác tệp giữ luồng ảo trên carrier cho tới khi hệ điều hành trả về (khoảng vài ms mỗi lần ép ở máy soạn).</span></div>
<div class="lz-step"><span class="lz-k">Bù chỗ</span><span class="lz-t">Pool nở tạm</span><span class="lz-d">Trước lời gọi, JDK báo cho pool carrier để nó có thể thêm tạm một carrier, xong thì thu lại (JEP 444).</span></div>
</div>
<p>Đoạn trong <code>FileChannelImpl.force</code> của JDK 21 (trích):</p>
<pre><code class="language-java">long comp = Blocker.begin();
try {
    rv = nd.force(fd, metaData);
} finally {
    Blocker.end(comp);
}</code></pre>
<p><code>write</code> cũng được bọc như vậy. Ở bản mẫu, mỗi lúc chỉ một luồng giữ khoá <code>io</code> nên chỉ một lệnh ghi của đường commit chiếm carrier theo kiểu này. Nếu bạn để hàng trăm luồng ảo cùng đọc ghi tệp, số carrier bù thêm có trần và mỗi carrier là một luồng hệ điều hành thật.</p>
<p>Khi luồng ảo gặp <code>ReentrantLock</code> đang có người giữ, nó đi vào đường chờ của AQS (AbstractQueuedSynchronizer — khung xếp hàng của các khoá). Tệp <code>ReentrantLock.java</code>, lớp <code>Sync</code>, hàm <code>lock</code>:</p>
<pre><code class="language-java">final void lock() {
    if (!initialTryLock())
        acquire(1);
}</code></pre>
<p>Lấy được ngay thì đi tiếp; không thì <code>acquire(1)</code> xếp hàng và đỗ luồng. Bạn sẽ nhìn thấy đúng ngăn xếp này trong thread dump ở mục 10.</p>

<h3>5. Bước 1 — điểm vào và tầng mạng</h3>
<p>Bắt đầu tệp <code>04-server.java</code>. Phần [1] đọc tuỳ chọn và ráp các tầng. Lớp đầu tiên trong tệp phải chứa <code>main</code> để chạy được bằng <code>java 04-server.java</code>.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;
import jdk.jfr.*;

import static java.nio.charset.StandardCharsets.UTF_8;
import static java.nio.file.StandardOpenOption.*;

// ===== [1] Điểm vào: đọc tuỳ chọn, dựng các tầng, gắn việc tắt máy =====
class CtCache {
    static FileChannel dirLock;                 // trường static: mở suốt đời tiến trình
    public static void main(String[] args) throws Exception {
        Config cfg = Config.parse(args);
        Files.createDirectories(cfg.dataDir());
        // một thư mục dữ liệu chỉ cho một tiến trình máy chủ
        dirLock = FileChannel.open(cfg.dataDir().resolve("LOCK"), CREATE, WRITE);
        if (dirLock.tryLock() == null) throw new IllegalStateException("data directory is in use");

        Journal journal = new Journal(cfg.dataDir(), cfg.fsync());
        Store store = new Store(cfg.maxEntries(), cfg.shards(), journal);
        System.out.println(journal.recover(store));
        NetServer net = new NetServer(cfg, new Commands(store));

        var timer = Executors.newSingleThreadScheduledExecutor(
                Thread.ofPlatform().daemon().name("timer").factory());
        timer.scheduleWithFixedDelay(guard(store::sweep), 100, 100, TimeUnit.MILLISECONDS);
        if (cfg.fsync() == Fsync.EVERYSEC)
            timer.scheduleWithFixedDelay(guard(journal::force), 1, 1, TimeUnit.SECONDS);

        Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
            net.stop();                 // 1. không nhận việc mới, chạy xong lệnh đang dở
            timer.shutdown();           //    không dùng shutdownNow: ngắt luồng là đóng luôn FileChannel
            journal.close();            // 2. xong mới ép đĩa và đóng nhật ký
            System.out.println("bye");
        }, "shutdown"));
        System.out.println("CTCache on 127.0.0.1:" + cfg.port() + " fsync=" + cfg.fsync()
                + " shards=" + cfg.shards());
        net.serve();
    }
    // exception sẽ huỷ lịch một cách im lặng, nên bắt tại đây
    static Runnable guard(Runnable task) {
        return () -&gt; {
            try { task.run(); } catch (RuntimeException e) { System.err.println("timer: " + e); }
        };
    }
}

enum Fsync { ALWAYS, EVERYSEC, NO }

record Config(int port, int maxEntries, Path dataDir, Fsync fsync, int shards,
              int maxClients, int idleSeconds) {
    static Config parse(String[] a) {
        var m = new HashMap&lt;String, String&gt;(Map.of("--port", "18861", "--max-entries", "10000",
                "--data-dir", "data", "--fsync", "everysec", "--shards", "1",
                "--max-clients", "100", "--idle-timeout", "60"));
        for (int i = 0; i &lt; a.length; i += 2) {
            if (!m.containsKey(a[i]) || i + 1 == a.length)
                throw new IllegalArgumentException("bad option: " + a[i]);
            m.put(a[i], a[i + 1]);
        }
        var c = new Config(Integer.parseInt(m.get("--port")), Integer.parseInt(m.get("--max-entries")),
                Path.of(m.get("--data-dir")), Fsync.valueOf(m.get("--fsync").toUpperCase(Locale.ROOT)),
                Integer.parseInt(m.get("--shards")), Integer.parseInt(m.get("--max-clients")),
                Integer.parseInt(m.get("--idle-timeout")));
        if (c.shards &lt; 1 || c.maxEntries &lt; c.shards)
            throw new IllegalArgumentException("need 1 &lt;= shards &lt;= max-entries");
        return c;
    }
}</code></pre>
<p>Ba chi tiết ở phần này. Một: <code>tryLock</code> trên tệp <code>LOCK</code> chặn hai tiến trình cùng ghi một thư mục dữ liệu. Hai: tác vụ hẹn giờ được bọc <code>try/catch</code>, vì một exception lọt ra sẽ làm lịch dừng im lặng (bài 9.2). Ba: shutdown hook (đoạn mã JVM chạy khi được yêu cầu tắt) dừng theo thứ tự mạng → hẹn giờ → nhật ký. Đóng nhật ký trước thì lệnh đang dở không ghi được nữa.</p>
<p>Phần [2] là tầng mạng.</p>
<pre><code class="language-java">// ===== [2] Tầng mạng: byte -&gt; dòng -&gt; trả lời. Không biết gì về khoá =====
class NetServer {
    static final int MAX_LINE = 4096;
    private final Config cfg;
    private final Commands commands;
    private final ServerSocket server;
    private final Semaphore slots;
    private final Set&lt;Socket&gt; open = ConcurrentHashMap.newKeySet();
    private final ExecutorService pool = Executors.newThreadPerTaskExecutor(
            Thread.ofVirtual().name("conn-", 0).factory());
    private volatile boolean stopping;

    NetServer(Config cfg, Commands commands) throws IOException {
        this.cfg = cfg;
        this.commands = commands;
        this.slots = new Semaphore(cfg.maxClients());
        this.server = new ServerSocket(cfg.port(), 128, InetAddress.getLoopbackAddress());
    }
    void serve() {
        while (!stopping) {
            try {
                dispatch(server.accept());
            } catch (IOException e) {
                if (!stopping) System.err.println("accept: " + e.getMessage());
            }
        }
    }
    private void dispatch(Socket s) {
        boolean admitted = slots.tryAcquire();
        if (admitted) open.add(s);          // ghi tên TRƯỚC khi task chạy, để stop() nhìn thấy
        try {
            pool.execute(() -&gt; {            // việc từ chối cũng chạy ngoài vòng accept
                if (!admitted) { refuse(s, "ERR MAX_CLIENTS"); return; }
                try { if (!stopping) session(s); }      // kiểm SAU khi đã ghi tên
                finally { release(s); }
            });
        } catch (RejectedExecutionException e) {        // stop() đã đóng pool rồi
            if (admitted) release(s); else close(s);
        }
    }
    private void release(Socket s) {
        close(s);
        open.remove(s);
        slots.release();
    }
    private static void close(Socket s) {
        try { s.close(); } catch (IOException ignored) { }
    }
    private void session(Socket s) {
        try (s) {
            s.setSoTimeout(cfg.idleSeconds() * 1000);
            s.setTcpNoDelay(true);
            var in = new BufferedInputStream(s.getInputStream());
            var out = new BufferedOutputStream(s.getOutputStream());
            var line = new ByteArrayOutputStream();
            for (int b; (b = in.read()) &gt;= 0; ) {
                if (b != '&#92;n') {
                    if (line.size() == MAX_LINE) {
                        out.flush();
                        refuse(s, "ERR TOO_LONG");
                        return;
                    }
                    line.write(b);
                    continue;
                }
                String text = line.toString(UTF_8);       // chỉ giải mã khi đã đủ một dòng
                line.reset();
                if (text.endsWith("&#92;r")) text = text.substring(0, text.length() - 1);
                String reply = commands.execute(text);    // sau dòng này không còn giữ khoá nào của kho
                out.write((reply + "&#92;n").getBytes(UTF_8));
                if (in.available() == 0) out.flush();     // các trả lời gửi dồn được xả một lượt
                if (stopping) break;
            }
            out.flush();
        } catch (SocketTimeoutException idle) {
            // client im lặng: đóng và trả lại chỗ
        } catch (IOException e) {
            if (!stopping) System.err.println(Thread.currentThread().getName() + ": " + e.getMessage());
        }
    }
    // gửi dòng lỗi, đóng nửa chiều ghi, đọc bỏ tối đa 1 s / 64 KiB, rồi đóng
    private static void refuse(Socket s, String error) {
        try (s) {
            s.getOutputStream().write((error + "&#92;n").getBytes(UTF_8));
            s.shutdownOutput();
            long end = System.nanoTime() + 1_000_000_000L;
            byte[] junk = new byte[4096];
            for (int total = 0; total &lt; 65_536; ) {
                long ms = (end - System.nanoTime()) / 1_000_000;
                if (ms &lt;= 0) break;
                s.setSoTimeout((int) ms);
                int n = s.getInputStream().read(junk);
                if (n &lt; 0) break;
                total += n;
            }
        } catch (IOException ignored) {
            // client đã đi mất
        }
    }
    void stop() {
        stopping = true;
        try { server.close(); } catch (IOException ignored) { }
        for (Socket s : open)                    // read() trả -1 sau lệnh đang dở
            try { s.shutdownInput(); } catch (IOException ignored) { }
        pool.shutdown();
        try {
            // không shutdownNow(): ngắt luồng đang commit sẽ đóng tệp nhật ký
            if (!pool.awaitTermination(5, TimeUnit.SECONDS)) System.err.println("stop: still busy");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}</code></pre>
<p><strong>Tắt gọn có một khe hở thời gian dễ bỏ sót.</strong> <code>stop()</code> chỉ đóng chiều đọc của những socket <em>có trong</em> <code>open</code>. Nếu <code>open.add(s)</code> nằm bên trong task, chuyện sau xảy ra được:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">t0</span><span class="lz-t">accept trả socket s</span><span class="lz-d">Task được gửi vào pool nhưng chưa chạy.</span></div>
<div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">stop() duyệt open</span><span class="lz-d">Chưa thấy s, nên không ai <code>shutdownInput</code> nó.</span></div>
<div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">Task chạy</span><span class="lz-d">Thêm s rồi ngồi chờ đọc một client im lặng.</span></div>
<div class="lz-step"><span class="lz-k">t3</span><span class="lz-t">Hết 5 giây</span><span class="lz-d">Nhật ký bị đóng trong khi phiên còn sống.</span></div>
</div>
<p>Bản mẫu xử lý bằng ba điều. Luồng accept ghi tên s vào <code>open</code> <em>trước</em> <code>execute</code>. Task kiểm <code>stopping</code> <em>sau</em> khi tên đã được ghi. Còn <code>stop()</code> thì đặt <code>stopping</code> trước rồi mới duyệt. Vì vậy, hoặc <code>stop()</code> thấy s và đóng chiều đọc của nó, hoặc task thấy <code>stopping</code> và không đọc. Khe thứ hai: vòng accept có thể gọi <code>execute</code> sau <code>pool.shutdown()</code>; khi đó bắt <code>RejectedExecutionException</code>, đóng socket và trả chỗ. Không test nào của bài tái hiện được race này; lập luận trên là cách kiểm.</p>
<ul>
<li><strong>Trần dòng đặt ở mức byte.</strong> <code>BufferedReader.readLine</code> không có trần, nên bản mẫu tự gom vào <code>ByteArrayOutputStream</code> và dừng ở 4096.</li>
<li><strong>Giải mã sau khi đủ dòng.</strong> Ký tự tiếng Việt bị TCP cắt đôi vẫn nguyên vẹn.</li>
<li><strong>Xả theo mẻ.</strong> Client gửi dồn nhiều lệnh (pipelining) thì chỉ <code>flush</code> khi không còn byte chờ đọc.</li>
<li><strong>Từ chối cũng tốn thời gian</strong> (tới 1 giây), nên làm trong luồng riêng, không làm trong vòng <code>accept</code>.</li>
</ul>
<p><strong>Nếu kẻ xấu nối vào thì sao?</strong> Gửi một dòng dài vô tận: bị trần 4096 byte chặn. Mở thật nhiều kết nối: bị <code>Semaphore</code> chặn. Nhưng nhỏ giọt mỗi phút một byte thì <code>setSoTimeout</code> không đuổi được, vì hạn tính cho từng lần đọc; đủ số kết nối như vậy là hết chỗ cho người thật (kiểu tấn công slowloris). Cách phòng: thêm hạn cho cả một dòng lệnh. Bản mẫu <strong>chưa</strong> làm, đó là một bài tập tốt.</p>

<h3>6. Bước 1 (tiếp) — tầng lệnh</h3>
<p>Tầng này mỏng, nhưng gom hết chuyện cú pháp. <code>Locale.ROOT</code> và cách cắt giữ dấu cách đến từ ba thử nghiệm của bài 14.1. Lỗi cú pháp dùng một exception không dựng stack trace (dấu vết ngăn xếp), vì client gõ sai là chuyện bình thường, không phải sự cố (bài 5.1).</p>
<pre><code class="language-java">// ===== [3] Tầng lệnh: chữ -&gt; gọi kho -&gt; dòng trả lời =====
class Commands {
    private final Store store;
    Commands(Store store) { this.store = store; }

    String execute(String line) {
        String[] head = line.split(" ", 2);
        String name = head[0].toUpperCase(Locale.ROOT);
        String rest = head.length == 2 ? head[1] : null;
        var event = new CommandEvent();
        event.begin();
        try {
            return switch (name) {
                case "PING" -&gt; { none(rest); yield "PONG"; }
                case "SET" -&gt; {
                    String[] p = need(rest).split(" ", 2);      // giá trị giữ nguyên dấu cách
                    if (p.length != 2) throw new BadCommand("ERR SYNTAX");
                    yield store.set(key(p[0]), p[1]);
                }
                case "GET" -&gt; store.get(key(args(rest, 1)[0]));
                case "DEL" -&gt; store.del(key(args(rest, 1)[0]));
                case "EXPIRE" -&gt; {
                    String[] p = args(rest, 2);
                    yield store.expire(key(p[0]), number(p[1]));
                }
                case "TTL" -&gt; store.ttl(key(args(rest, 1)[0]));
                case "INCR" -&gt; store.incr(key(args(rest, 1)[0]), 1);
                case "INCRBY" -&gt; {
                    String[] p = args(rest, 2);
                    yield store.incr(key(p[0]), number(p[1]));
                }
                case "SIZE" -&gt; { none(rest); yield "INT " + store.size(); }
                case "STATS" -&gt; { none(rest); yield store.stats(); }
                case "SAVE" -&gt; { none(rest); yield store.save(); }
                default -&gt; "ERR UNKNOWN_COMMAND";
            };
        } catch (BadCommand e) {
            return e.getMessage();
        } finally {
            event.command = name;
            event.commit();
        }
    }
    static class BadCommand extends RuntimeException {
        BadCommand(String reply) { super(reply, null, false, false); }   // không dựng stack trace
    }
    private static void none(String rest) {
        if (rest != null) throw new BadCommand("ERR SYNTAX");
    }
    private static String need(String rest) {
        if (rest == null) throw new BadCommand("ERR SYNTAX");
        return rest;
    }
    private static String[] args(String rest, int n) {
        String[] p = need(rest).split(" ", -1);
        if (p.length != n) throw new BadCommand("ERR SYNTAX");
        return p;
    }
    private static String key(String k) {
        if (k.isEmpty() || k.getBytes(UTF_8).length &gt; 200) throw new BadCommand("ERR SYNTAX");
        return k;
    }
    static long number(String s) {
        try { return Long.parseLong(s); }
        catch (NumberFormatException e) { throw new BadCommand("ERR NOT_INTEGER"); }
    }
}</code></pre>

<h3>7. Bước 2 và 3 — kho: mảnh, LRU, TTL</h3>
<pre><code class="language-java">// ===== [4] Kho: mảnh, LRU, TTL. Mọi luật về dữ liệu nằm ở đây =====
record Item(String value, long expireAt, long deadline) { }   // expireAt: ms giờ đồng hồ, 0 = không có hạn
record Deadline(long at, String key) implements Comparable&lt;Deadline&gt; {
    public int compareTo(Deadline o) {
        long d = at - o.at;                        // giá trị nanoTime: so bằng hiệu
        return d != 0 ? Long.signum(d) : key.compareTo(o.key);
    }
}

class Shard {
    final ReentrantLock lock = new ReentrantLock();
    final LinkedHashMap&lt;String, Item&gt; map = new LinkedHashMap&lt;&gt;(16, 0.75f, true);
    final TreeSet&lt;Deadline&gt; deadlines = new TreeSet&lt;&gt;();
    final int capacity;
    long hits, misses, evictions, expired;        // do lock bảo vệ
    Shard(int capacity) { this.capacity = capacity; }

    Item live(String key) {                       // hết hạn lười
        Item it = map.get(key);                   // thứ tự truy cập: dòng này cũng đánh dấu "vừa dùng"
        if (it != null &amp;&amp; it.expireAt() != 0 &amp;&amp; it.deadline() - System.nanoTime() &lt;= 0) {
            remove(key);
            expired++;
            return null;
        }
        return it;
    }
    void remove(String key) {
        Item old = map.remove(key);
        if (old != null &amp;&amp; old.expireAt() != 0) deadlines.remove(new Deadline(old.deadline(), key));
    }
    void put(String key, Item it) {
        remove(key);
        map.put(key, it);
        if (it.expireAt() != 0) deadlines.add(new Deadline(it.deadline(), key));
    }
    void purge() {
        long now = System.nanoTime();
        while (!deadlines.isEmpty() &amp;&amp; deadlines.first().at() - now &lt;= 0) {
            map.remove(deadlines.pollFirst().key());
            expired++;
        }
    }
    static Item item(String value, long expireAt) {
        if (expireAt == 0) return new Item(value, 0, 0);
        long left = TimeUnit.MILLISECONDS.toNanos(expireAt - System.currentTimeMillis());
        return new Item(value, expireAt, System.nanoTime() + Math.min(left, Long.MAX_VALUE / 2));
    }
}

class Store {
    private final Shard[] shards;
    private final Journal journal;
    private final ReentrantLock saving = new ReentrantLock();   // mỗi lúc chỉ một SAVE
    Store(int max, int n, Journal journal) {
        this.journal = journal;
        shards = new Shard[n];
        for (int i = 0; i &lt; n; i++) shards[i] = new Shard(max / n + (i &lt; max % n ? 1 : 0));
    }
    private Shard shard(String key) {
        int h = key.hashCode();
        return shards[Math.floorMod(h ^ (h &gt;&gt;&gt; 16), shards.length)];
    }

    // Lệnh ghi: sửa bộ nhớ VÀ xếp bản ghi dưới cùng một khoá,
    // rồi mới chờ đĩa sau khi đã nhả khoá.
    private interface Change { String apply(Shard s, long[] seq); }
    private String write(String key, Change change) {
        Shard s = shard(key);
        long[] seq = {0};
        String reply;
        s.lock.lock();
        try { reply = change.apply(s, seq); }
        finally { s.lock.unlock(); }
        if (seq[0] != 0) journal.commit(seq[0]);
        return reply;
    }
    private long insert(Shard s, String key, Item it) {
        if (!s.map.containsKey(key) &amp;&amp; s.map.size() &gt;= s.capacity) {
            s.purge();                              // mục đã hết hạn không được làm mất mục còn sống
            if (s.map.size() &gt;= s.capacity) {
                String eldest = s.map.keySet().iterator().next();
                s.remove(eldest);
                s.evictions++;
                journal.append("DEL " + eldest);    // không ghi thì nó sống lại sau khởi động
            }
        }
        s.put(key, it);
        return journal.append("PUT " + key + " " + it.expireAt() + " " + it.value());
    }

    String set(String key, String value) {
        return write(key, (s, seq) -&gt; { seq[0] = insert(s, key, new Item(value, 0, 0)); return "OK"; });
    }
    String get(String key) {
        Shard s = shard(key);
        s.lock.lock();                              // GET xếp lại danh sách LRU: đó là một thao tác ghi
        try {
            Item it = s.live(key);
            if (it == null) { s.misses++; return "NIL"; }
            s.hits++;
            return "VALUE " + it.value();
        } finally { s.lock.unlock(); }
    }
    String del(String key) {
        return write(key, (s, seq) -&gt; {
            if (s.live(key) == null) return "INT 0";
            s.remove(key);
            seq[0] = journal.append("DEL " + key);
            return "INT 1";
        });
    }
    String expire(String key, long seconds) {
        long expireAt;
        try {
            expireAt = seconds &lt;= 0 ? 0
                    : Math.addExact(System.currentTimeMillis(), Math.multiplyExact(seconds, 1000L));
        } catch (ArithmeticException e) { return "ERR OVERFLOW"; }
        if (seconds &lt;= 0) return del(key);
        return write(key, (s, seq) -&gt; {
            Item old = s.live(key);
            if (old == null) return "INT 0";
            seq[0] = insert(s, key, Shard.item(old.value(), expireAt));
            return "INT 1";
        });
    }
    String ttl(String key) {
        Shard s = shard(key);
        s.lock.lock();
        try {
            Item it = s.live(key);
            if (it == null) return "INT -2";
            if (it.expireAt() == 0) return "INT -1";
            long left = it.deadline() - System.nanoTime();
            return "INT " + Math.max(1, (left + 999_999_999L) / 1_000_000_000L);   // làm tròn lên
        } finally { s.lock.unlock(); }
    }
    String incr(String key, long delta) {
        return write(key, (s, seq) -&gt; {
            Item old = s.live(key);
            long next;
            try {
                next = Math.addExact(old == null ? 0 : Long.parseLong(old.value()), delta);
            } catch (NumberFormatException e) { return "ERR NOT_INTEGER"; }
              catch (ArithmeticException e) { return "ERR OVERFLOW"; }
            String v = Long.toString(next);
            Item it = old == null ? new Item(v, 0, 0) : new Item(v, old.expireAt(), old.deadline());
            seq[0] = insert(s, key, it);            // INCR giữ nguyên TTL
            return "INT " + next;
        });
    }

    void sweep() {                                  // dọn chủ động, do bộ hẹn giờ gọi
        for (Shard s : shards) {
            s.lock.lock();
            try { s.purge(); } finally { s.lock.unlock(); }
        }
    }
    int size() {
        int n = 0;
        for (Shard s : shards) {
            s.lock.lock();
            try { s.purge(); n += s.map.size(); } finally { s.lock.unlock(); }
        }
        return n;
    }
    String stats() {
        long keys = 0, hits = 0, misses = 0, evictions = 0, expired = 0;
        for (Shard s : shards) {
            s.lock.lock();
            try {
                keys += s.map.size(); hits += s.hits; misses += s.misses;
                evictions += s.evictions; expired += s.expired;
            } finally { s.lock.unlock(); }
        }
        return "STATS keys=" + keys + " hits=" + hits + " misses=" + misses
                + " evictions=" + evictions + " expired=" + expired;
    }

    // SAVE: chép khi giữ MỌI khoá (chỉ bộ nhớ), nhả khoá rồi mới ghi đĩa
    String save() {
        saving.lock();
        try { return snapshotAll(); } finally { saving.unlock(); }
    }
    private String snapshotAll() {
        List&lt;String&gt; lines = new ArrayList&lt;&gt;();
        long upTo;
        for (Shard s : shards) s.lock.lock();       // luôn cùng một thứ tự: không deadlock
        try {
            upTo = journal.lastSeq();
            for (Shard s : shards) {
                s.purge();
                s.map.forEach((k, it) -&gt; lines.add("PUT " + k + " " + it.expireAt() + " " + it.value()));
            }
        } finally {
            for (Shard s : shards) s.lock.unlock();
        }
        journal.snapshot(upTo, lines);
        return "OK";
    }

    // ---- chỉ dùng khi khôi phục, trước khi máy chủ nhận ai ----
    void restore(String key, long expireAt, String value) {
        Shard s = shard(key);
        if (expireAt != 0 &amp;&amp; expireAt &lt;= System.currentTimeMillis()) {
            s.remove(key);                          // PUT đã hết hạn vẫn thay thế giá trị cũ
            return;
        }
        if (!s.map.containsKey(key) &amp;&amp; s.map.size() &gt;= s.capacity)
            s.remove(s.map.keySet().iterator().next());
        s.put(key, Shard.item(value, expireAt));
    }
    void forget(String key) { shard(key).remove(key); }
}</code></pre>
<p>Đọc phần này theo bốn câu hỏi.</p>
<ul>
<li><strong>Ai bảo vệ cái gì?</strong> <code>Shard.lock</code> bảo vệ <code>map</code>, <code>deadlines</code> và các bộ đếm của mảnh đó. Một khoá, vì ba thứ phải đổi cùng nhau.</li>
<li><strong>Vì sao GET cũng giữ khoá?</strong> Với thứ tự truy cập, <code>get</code> sửa danh sách liên kết (bài 14.1 đã chứng minh).</li>
<li><strong>Vì sao có hai loại đồng hồ?</strong> <code>deadline</code> dùng <code>System.nanoTime()</code> để đếm trong lúc chạy; <code>expireAt</code> là giờ đồng hồ để ghi đĩa. Javadoc dặn so hai giá trị nanoTime bằng hiệu, nên <code>Deadline.compareTo</code> viết <code>at - o.at</code>. TTL quá lớn bị chặn ở <code>Long.MAX_VALUE / 2</code> nano giây (hơn một trăm năm) để phép trừ không tràn.</li>
<li><strong>SAVE có chặn mọi người không?</strong> Có, trong lúc chép danh sách. Nó lấy khoá mọi mảnh theo cùng một thứ tự (không deadlock), chép chữ trong bộ nhớ, nhả hết rồi mới đụng đĩa.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mỗi mảnh một khoá" nhưng SAVE chụp từng mảnh một.</strong> Nếu chép mảnh 0, nhả, rồi chép mảnh 1, ảnh chụp không ứng với một thời điểm nào cả, và số <code>upTo</code> không còn nói đúng "bản ghi nào đã nằm trong ảnh". Bản ghi bị bỏ qua khi khôi phục là dữ liệu mất. Cách tránh: giữ mọi khoá khi lấy cả <code>upTo</code> lẫn dữ liệu.</p></div>

<h3>8. Bước 4 — nhật ký, ảnh chụp, khôi phục</h3>
<p>Nếu mỗi lệnh ghi tự ép đĩa một lần thì tám lệnh phải chờ tám lần. <strong>Group commit</strong> (gom nhiều lệnh vào một lần ghi) giống thang máy: ai đến trong lúc thang đang đi thì chờ, rồi cả nhóm lên chuyến sau.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">t0</span><span class="lz-t">A giữ khoá io</span><span class="lz-d">A đang ghi và ép đĩa bản ghi 1.</span></div>
<div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">B, C, D đến</span><span class="lz-d">Họ <code>append</code> bản ghi 2, 3, 4 vào bộ đệm rồi đứng chờ khoá io.</span></div>
<div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">B vào</span><span class="lz-d">B ghi cả 2, 3, 4 và ép đĩa một lần.</span></div>
<div class="lz-step"><span class="lz-k">t3</span><span class="lz-t">C, D vào</span><span class="lz-d">Thấy <code>written</code> đã đủ, trả về ngay.</span></div>
</div>
<pre><code class="language-java">// ===== [5] Tầng đĩa: tệp ghi nối + ảnh chụp =====
class Journal {
    private final Path aof, snap;
    private final Fsync mode;
    private final ReentrantLock buffer = new ReentrantLock();   // bảo vệ pending, appended
    private final ReentrantLock io = new ReentrantLock();       // bảo vệ channel, written
    private StringBuilder pending = new StringBuilder();
    private long appended, written;
    private FileChannel channel;
    private IOException broken;

    Journal(Path dir, Fsync mode) {
        this.aof = dir.resolve("ctcache.aof");
        this.snap = dir.resolve("ctcache.snap");
        this.mode = mode;
    }
    long append(String body) {                      // chỉ đụng bộ nhớ: gọi được khi đang giữ khoá mảnh
        buffer.lock();
        try {
            pending.append(++appended).append(' ').append(body).append('&#92;n');
            return appended;
        } finally { buffer.unlock(); }
    }
    long lastSeq() {
        buffer.lock();
        try { return appended; } finally { buffer.unlock(); }
    }
    // Group commit: ai lấy được khoá io thì ghi hết những gì đang chờ
    void commit(long seq) {
        io.lock();
        try {
            check();
            if (written &gt;= seq) return;             // người khác đã làm hộ rồi
            var event = new BatchEvent();
            event.begin();
            long before = written;
            drain();
            if (mode == Fsync.ALWAYS) channel.force(false);
            event.records = written - before;
            event.commit();
        } catch (IOException e) {
            throw fail(e);
        } finally { io.unlock(); }
    }
    void force() {
        io.lock();
        try { check(); drain(); channel.force(false); }
        catch (IOException e) { throw fail(e); }
        finally { io.unlock(); }
    }
    private void drain() throws IOException {       // người gọi đang giữ io
        String batch;
        long last;
        buffer.lock();
        try {
            batch = pending.toString();
            pending = new StringBuilder();
            last = appended;
        } finally { buffer.unlock(); }
        writeFully(channel, batch);
        written = last;
    }
    private static void writeFully(FileChannel ch, String text) throws IOException {
        ByteBuffer b = UTF_8.encode(text);
        while (b.hasRemaining()) ch.write(b);       // một lần write() có thể chỉ ghi một phần
    }
    // ghi hỏng một lần thì không biết tệp đang ra sao: thôi trả OK
    private UncheckedIOException fail(IOException e) { broken = e; return new UncheckedIOException(e); }
    private void check() throws IOException {
        if (broken != null) throw new IOException("journal is broken", broken);
    }

    void snapshot(long upTo, List&lt;String&gt; lines) {
        try {
            var text = new StringBuilder("SNAPSHOT " + upTo + " " + lines.size() + "&#92;n");
            lines.forEach(l -&gt; text.append(l).append('&#92;n'));
            replace(snap, text.toString());
            io.lock();                              // các commit phải chờ trong lúc viết lại AOF
            try {
                check();
                drain();
                var keep = new StringBuilder();
                for (String l : Files.readString(aof).split("&#92;n"))
                    if (!l.isEmpty() &amp;&amp; Long.parseLong(l.substring(0, l.indexOf(' '))) &gt; upTo)
                        keep.append(l).append('&#92;n');
                channel.close();
                replace(aof, keep.toString());
                channel = FileChannel.open(aof, WRITE, APPEND);
            } finally { io.unlock(); }
        } catch (IOException e) {
            throw fail(e);
        }
    }
    private static void replace(Path target, String text) throws IOException {
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp");
        try (var ch = FileChannel.open(tmp, CREATE, WRITE, TRUNCATE_EXISTING)) {
            writeFully(ch, text);
            ch.force(true);
        }
        Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE);
    }

    String recover(Store store) throws IOException {
        long upTo = 0;
        int fromSnapshot = 0, fromLog = 0;
        if (Files.exists(snap)) {
            String[] lines = Files.readString(snap).split("&#92;n");
            String[] head = lines[0].split(" ");
            upTo = Long.parseLong(head[1]);
            fromSnapshot = Integer.parseInt(head[2]);
            if (lines.length - 1 != fromSnapshot) throw new IOException("snapshot is incomplete");
            for (int i = 1; i &lt; lines.length; i++) apply(store, lines[i]);
        }
        long last = upTo, cut = 0;
        if (Files.exists(aof)) {
            byte[] all = Files.readAllBytes(aof);
            int end = all.length;
            while (end &gt; 0 &amp;&amp; all[end - 1] != '&#92;n') end--;       // chỉ lấy bản ghi đủ dòng
            cut = all.length - end;
            if (cut &gt; 0)
                try (var ch = FileChannel.open(aof, WRITE)) { ch.truncate(end); ch.force(true); }
            int number = 0;
            for (String line : new String(all, 0, end, UTF_8).split("&#92;n")) {
                if (line.isEmpty()) continue;
                number++;
                try {
                    int sp = line.indexOf(' ');
                    long seq = Long.parseLong(line.substring(0, sp));
                    if (seq &lt;= upTo) continue;                    // đã có trong ảnh chụp
                    apply(store, line.substring(sp + 1));
                    last = Math.max(last, seq);
                    fromLog++;
                } catch (RuntimeException e) {                    // hỏng ở giữa: từ chối khởi động
                    throw new IOException("corrupt journal at line " + number, e);
                }
            }
        }
        appended = written = last;                  // không bao giờ đánh số lại từ 0
        channel = FileChannel.open(aof, CREATE, WRITE, APPEND);
        return "recovered snapshot=" + fromSnapshot + " log=" + fromLog + " cutBytes=" + cut;
    }
    private static void apply(Store store, String record) {
        String[] p = record.split(" ", 4);
        switch (p[0]) {
            case "PUT" -&gt; store.restore(p[1], Long.parseLong(p[2]), p[3]);
            case "DEL" -&gt; store.forget(p[1]);
            default -&gt; throw new IllegalArgumentException("unknown record " + p[0]);
        }
    }
    void close() {
        io.lock();
        try { drain(); channel.force(true); channel.close(); }
        catch (IOException e) { System.err.println("close: " + e.getMessage()); }
        finally { io.unlock(); }
    }
}</code></pre>
<p>Hai khoá, hai nhịp khác nhau: <code>buffer</code> chỉ đụng bộ nhớ nên được gọi khi đang giữ khoá mảnh; <code>io</code> chậm nên chỉ lấy sau khi đã nhả khoá mảnh. <code>SAVE</code> ghi ảnh chụp ra tệp tạm, ép đĩa, đổi tên, rồi viết lại AOF chỉ giữ bản ghi có <code>seq &gt; upTo</code>. Sập giữa hai việc đó cũng không sao: lúc khôi phục, bản ghi <code>seq &lt;= upTo</code> bị bỏ qua.</p>
<p>Bốn cái bẫy mà bản nháp đầu của một máy chủ rất dễ dính:</p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import java.util.*;
import static java.nio.file.StandardOpenOption.*;

class RecoveryTraps {
    record Rec(long seq, String key, long expireAt, String value) { }

    static String replay(List&lt;Rec&gt; log, long now, boolean removeOnExpired) {
        var map = new HashMap&lt;String, String&gt;();
        for (Rec r : log) {
            if (r.expireAt() != 0 &amp;&amp; r.expireAt() &lt;= now) {
                if (removeOnExpired) map.remove(r.key());   // đúng một dòng này quyết định
                continue;
            }
            map.put(r.key(), r.value());
        }
        return String.valueOf(map.get("role"));
    }

    public static void main(String[] args) throws IOException {
        System.out.println("1) expired record during replay");
        var log = List.of(new Rec(1, "role", 0, "guest"), new Rec(2, "role", 500, "admin"));
        System.out.println("  skip with continue : role = " + replay(log, 1000, false));
        System.out.println("  remove, then skip  : role = " + replay(log, 1000, true));

        System.out.println("2) sequence numbers after SAVE emptied the log");
        long snapshotSeq = 40;
        for (boolean fromSnapshot : new boolean[] {false, true}) {
            long next = fromSnapshot ? snapshotSeq : 0;     // đánh số tiếp từ đâu
            long newRecord = ++next;
            System.out.println("  resume at " + (fromSnapshot ? "snapshot seq" : "zero        ")
                    + ": new record seq=" + newRecord
                    + (newRecord &lt;= snapshotSeq ? " -&gt; SKIPPED on next restart" : " -&gt; replayed"));
        }

        System.out.println("3) appending after a torn tail");
        Path aof = Files.createTempFile("aof", ".log");
        for (boolean cut : new boolean[] {false, true}) {
            Files.writeString(aof, "1 PUT a 0 x&#92;n2 PUT price 0 25");
            if (cut)
                try (var ch = FileChannel.open(aof, WRITE)) { ch.truncate("1 PUT a 0 x&#92;n".length()); }
            Files.writeString(aof, "2 PUT b 0 y&#92;n", APPEND);
            System.out.println("  truncate=" + cut + " -&gt; " + Files.readAllLines(aof));
        }

        System.out.println("4) interrupting a thread that writes to a FileChannel");
        try (var ch = FileChannel.open(aof, WRITE, APPEND)) {
            Thread.currentThread().interrupt();             // việc shutdownNow() làm
            try { ch.write(ByteBuffer.wrap("z".getBytes())); }
            catch (IOException e) { System.out.println("  first write : " + e.getClass().getSimpleName()); }
            Thread.interrupted();                           // xoá cờ ngắt
            System.out.println("  channel open? " + ch.isOpen());
            try { ch.write(ByteBuffer.wrap("z".getBytes())); }
            catch (IOException e) { System.out.println("  next writer : " + e.getClass().getSimpleName()); }
        }
        Files.delete(aof);
    }
}</code></pre>
<pre><code class="language-bash">java 02-phuc-hoi-bay.java</code></pre>
<div class="out">1) expired record during replay
  skip with continue : role = guest
  remove, then skip  : role = null
2) sequence numbers after SAVE emptied the log
  resume at zero        : new record seq=1 -&gt; SKIPPED on next restart
  resume at snapshot seq: new record seq=41 -&gt; replayed
3) appending after a torn tail
  truncate=false -&gt; [1 PUT a 0 x, 2 PUT price 0 252 PUT b 0 y]
  truncate=true -&gt; [1 PUT a 0 x, 2 PUT b 0 y]
4) interrupting a thread that writes to a FileChannel
  first write : ClosedByInterruptException
  channel open? false
  next writer : ClosedChannelException</div>
<ul>
<li><strong>1:</strong> chỉ <code>continue</code> khi gặp bản ghi đã hết hạn thì giá trị cũ <code>guest</code> sống lại. Phải gỡ khoá rồi mới bỏ qua.</li>
<li><strong>2:</strong> sau SAVE, AOF rỗng. Đánh số lại từ 0 thì bản ghi mới nhỏ hơn mốc ảnh chụp và bị bỏ ở lần khởi động sau.</li>
<li><strong>3:</strong> bỏ qua đuôi cụt khi đọc là chưa đủ. Không cắt nó khỏi tệp thì bản ghi mới dính vào đuôi, thành giá <code>252</code> cùng một mớ chữ.</li>
<li><strong>4:</strong> xem hộp bẫy dưới.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi shutdownNow() cho "tắt nhanh" rồi mất luôn tệp nhật ký.</strong> <code>shutdownNow()</code> ngắt (interrupt) các luồng. <code>FileChannel</code> là kênh ngắt được: luồng bị ngắt mà ghi vào nó thì kênh <strong>đóng lại cho mọi người</strong>, và luồng khác nhận <code>ClosedChannelException</code>. Không test chức năng nào thấy, vì chỉ xảy ra đúng lúc tắt đang có tải. Bản mẫu dùng <code>shutdown()</code> cho bộ hẹn giờ và chỉ chờ, không ngắt, các luồng kết nối.</p></div>
<p>Phần [6] là hai sự kiện JFR tự định nghĩa, dùng ở mục 10. Dán nó vào cuối tệp.</p>
<pre><code class="language-java">// ===== [6] Sự kiện JFR tự định nghĩa =====
@Name("ctcache.Command") @Label("CTCache command") @Category("CTCache")
@StackTrace(false) @Threshold("1 ms")
class CommandEvent extends Event { @Label("Command") String command; }

@Name("ctcache.Batch") @Label("Journal batch") @Category("CTCache") @StackTrace(false)
class BatchEvent extends Event { @Label("Records written") long records; }</code></pre>

<h3>9. Bước 5 — chấm, rồi cố ý phá</h3>
<p>Chạy máy chủ bằng tay (terminal 1), và chấm ở terminal 2:</p>
<pre><code class="language-bash">java 04-server.java --port 18861 --max-entries 100 --data-dir data --fsync always
java 05-cham.java 18861</code></pre>
<p>Để khỏi bật tắt bằng tay, <code>09-cham.java</code> làm cả hai lượt (trước và sau khởi động lại), với một mảnh rồi bốn mảnh:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Chạy bộ chấm 14.1 vào bản mẫu: lượt trực tuyến, khởi động lại, lượt hai. */
class Grade {
    static final String DIR = System.getProperty("dir", "");    // "" = thư mục hiện tại
    static final String JAVA = System.getProperty("java.home") + "/bin/java";

    static Process server(Path data, String shards) throws Exception {
        var p = new ProcessBuilder(JAVA, DIR + "04-server.java", "--port", "18864", "--max-entries", "100",
                "--data-dir", data.toString(), "--fsync", "always", "--shards", shards)
                .redirectErrorStream(true).start();
        var log = p.inputReader();
        for (String line; (line = log.readLine()) != null &amp;&amp; !line.contains("CTCache on"); ) { }
        return p;
    }
    static void check(String... extra) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(JAVA, DIR + "05-cham.java", "18864"));
        cmd.addAll(List.of(extra));
        new ProcessBuilder(cmd).inheritIO().start().waitFor();
    }
    public static void main(String[] args) throws Exception {
        for (String shards : List.of("1", "4")) {
            System.out.println("===== --shards " + shards);
            Path data = Files.createTempDirectory("grade");
            var s = server(data, shards);
            try { check(); } finally { s.destroy(); s.waitFor(); }
            Thread.sleep(2100);
            s = server(data, shards);
            try { check("after-restart"); } finally { s.destroy(); s.waitFor(); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java 09-cham.java</code></pre>
<div class="out">===== --shards 1
PASS ping
PASS set-get-del
PASS value-keeps-spaces
…
PASS stats
PASS prepare-restart
passed=17 failed=0
PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0
===== --shards 4
…
PASS stats
PASS prepare-restart
passed=17 failed=0
PASS value-survives
PASS delete-survives
PASS counter-not-doubled
PASS ttl-not-reset
passed=4 failed=0</div>
<p>17/17 và 4/4. Để ý: bốn mảnh <strong>cũng xanh</strong>, dù LRU lúc đó chỉ gần đúng (14.1 đã cho thấy). Bộ chấm xanh không chứng minh LRU chính xác; nó chỉ không tìm thấy phản ví dụ với bộ khoá của nó.</p>
<p>Bộ chấm không kill máy chủ giữa chừng. <code>07-crash.java</code> làm việc đó:</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

/** Bật máy chủ thật thành tiến trình con, rồi cố ý phá. */
class CrashDrill {
    static final String DIR = System.getProperty("dir", "");    // "" = thư mục hiện tại
    static final int PORT = 18862;
    static Process server;
    static BufferedReader log;

    static void start(Path data, String... extra) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(System.getProperty("java.home") + "/bin/java",
                DIR + "04-server.java", "--port", "" + PORT, "--data-dir", data.toString(),
                "--fsync", "always"));
        cmd.addAll(List.of(extra));
        server = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        log = server.inputReader();
        System.out.println("  server: " + log.readLine());     // báo cáo khôi phục
        log.readLine();                                        // dòng "CTCache on ..."
    }
    static final class Client implements AutoCloseable {
        final Socket s = new Socket("127.0.0.1", PORT);
        final BufferedReader in;
        Client() throws IOException {
            s.setSoTimeout(5000);
            in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
        }
        String ask(String cmd) throws IOException {
            s.getOutputStream().write((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
            return in.readLine();
        }
        public void close() throws IOException { s.close(); }
    }
    static void show(Client c, String... cmds) throws IOException {
        for (String cmd : cmds)
            System.out.println("  " + (cmd.length() &gt; 30 ? cmd.substring(0, 30) + "..." : cmd)
                    + " -&gt; " + c.ask(cmd));
    }

    public static void main(String[] args) throws Exception {
        Path data = Files.createTempDirectory("ctcache");
        Path aof = data.resolve("ctcache.aof");
        try {
            System.out.println("1) kill -9 right after OK");
            start(data);
            try (var c = new Client()) { show(c, "SET a 1", "INCR n", "SAVE", "INCR n", "SET b 2"); }
            server.destroyForcibly().waitFor();
            start(data);
            try (var c = new Client()) { show(c, "GET a", "GET n", "GET b"); }

            System.out.println("2) torn last record");
            server.destroyForcibly().waitFor();
            Files.writeString(aof, "99 PUT price 0 25", StandardOpenOption.APPEND);  // không có '&#92;n'
            start(data);
            try (var c = new Client()) { show(c, "GET price", "SET c 3"); }
            server.destroyForcibly().waitFor();
            start(data);
            try (var c = new Client()) { show(c, "GET c"); }

            System.out.println("3) SIGTERM with an idle connection still open");
            try (var idle = new Client()) {
                idle.ask("PING");
                long t0 = System.nanoTime();
                server.toHandle().destroy();                    // SIGTERM, ống nối vẫn mở
                System.out.println("  last line: " + log.readLine());
                System.out.println("  exit=" + server.waitFor() + ", stopped within 2 s: "
                        + (System.nanoTime() - t0 &lt; 2_000_000_000L));
                System.out.println("  idle client reads: " + idle.in.readLine());
            }

            System.out.println("4) limits");
            start(data, "--max-clients", "2", "--idle-timeout", "2");
            try (var c1 = new Client(); var c2 = new Client()) {
                c1.ask("PING"); c2.ask("PING");
                try (var c3 = new Client()) { System.out.println("  3rd client reads: " + c3.in.readLine()); }
                show(c1, "SET big " + "x".repeat(5000));
                Thread.sleep(2500);
                System.out.println("  silent client reads: " + c2.in.readLine());
            }
            server.destroyForcibly().waitFor();

            System.out.println("5) second server on the same data directory");
            start(data);
            var q = new ProcessBuilder(System.getProperty("java.home") + "/bin/java", DIR + "04-server.java",
                    "--port", "" + (PORT + 1), "--data-dir", data.toString()).redirectErrorStream(true).start();
            System.out.println("  " + q.inputReader().readLine());
            System.out.println("  exit=" + q.waitFor());
            server.destroyForcibly().waitFor();

            System.out.println("6) damage in the middle of the journal");
            Files.writeString(aof, "1000 PUT x 0 1&#92;ngarbage&#92;n1002 PUT y 0 2&#92;n", StandardOpenOption.APPEND);
            var p = new ProcessBuilder(System.getProperty("java.home") + "/bin/java", DIR + "04-server.java",
                    "--port", "" + PORT, "--data-dir", data.toString()).redirectErrorStream(true).start();
            p.inputReader().lines().filter(l -&gt; l.contains("corrupt"))
                    .forEach(l -&gt; System.out.println("  " + l));
            System.out.println("  exit=" + p.waitFor());
        } finally {
            if (server != null) server.destroyForcibly().waitFor(5, TimeUnit.SECONDS);
            try (var files = Files.list(data)) {
                for (Path f : files.toList()) Files.delete(f);
            }
            Files.delete(data);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 07-crash.java</code></pre>
<div class="out">1) kill -9 right after OK
  server: recovered snapshot=0 log=0 cutBytes=0
  SET a 1 -&gt; OK
  INCR n -&gt; INT 1
  SAVE -&gt; OK
  INCR n -&gt; INT 2
  SET b 2 -&gt; OK
  server: recovered snapshot=2 log=2 cutBytes=0
  GET a -&gt; VALUE 1
  GET n -&gt; VALUE 2
  GET b -&gt; VALUE 2
2) torn last record
  server: recovered snapshot=2 log=2 cutBytes=17
  GET price -&gt; NIL
  SET c 3 -&gt; OK
  server: recovered snapshot=2 log=3 cutBytes=0
  GET c -&gt; VALUE 3
3) SIGTERM with an idle connection still open
  last line: bye
  exit=143, stopped within 2 s: true
  idle client reads: null
4) limits
  server: recovered snapshot=2 log=3 cutBytes=0
  3rd client reads: ERR MAX_CLIENTS
  SET big xxxxxxxxxxxxxxxxxxxxxx... -&gt; ERR TOO_LONG
  silent client reads: null
5) second server on the same data directory
  server: recovered snapshot=2 log=3 cutBytes=0
  Exception in thread "main" java.lang.IllegalStateException: data directory is in use
  exit=1
6) damage in the middle of the journal
  Exception in thread "main" java.io.IOException: corrupt journal at line 5
  exit=1</div>
<p>Đọc từng nhóm: (1) sau kill -9, <code>n</code> là 2 chứ không phải 3, tức không phát lại trùng; (2) 17 byte đuôi cụt bị cắt, và <code>c</code> ghi sau đó vẫn đọc lại được; (3) SIGTERM thoát gọn với mã 143, kết nối im lặng được đóng; (4) ba giới hạn hoạt động; (5) tiến trình thứ hai bị từ chối; (6) hỏng ở giữa tệp thì từ chối khởi động. Chưa thử được ở đây: mất điện thật.</p>

<h3>10. Bước 6 — client đo tải, ghi JFR và đọc kết quả</h3>
<p>Bộ phát tải dùng <strong>mô hình mở</strong>: yêu cầu có giờ gửi định trước, và độ trễ tính từ giờ đó. Nếu tính từ lúc thật sự gửi, thời gian client phải chờ vì máy chủ chậm sẽ biến mất khỏi số đo (coordinated omission — bỏ sót có phối hợp, xem 12.1). Vì mỗi kết nối chờ trả lời rồi mới gửi tiếp, số yêu cầu đang bay không vượt số kết nối; đây là giới hạn của công cụ nhỏ này.</p>
<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.LockSupport;

/** Bộ phát tải mô hình mở: yêu cầu nào cũng có giờ gửi định trước. */
class LoadGen {
    static final int KEYS = 1000;
    static final String VALUE = "x".repeat(64);

    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(args[0]);
        int connections = Integer.parseInt(args[1]);
        int rate = Integer.parseInt(args[2]);                 // số yêu cầu mỗi giây, tính cả mọi kết nối
        int warmup = Integer.parseInt(args[3]), seconds = Integer.parseInt(args[4]);

        long interval = 1_000_000_000L * connections / rate;  // cho mỗi kết nối
        long start = System.nanoTime() + 200_000_000L;
        long measureFrom = start + warmup * 1_000_000_000L;
        long end = measureFrom + seconds * 1_000_000_000L;
        var latencies = new ConcurrentLinkedQueue&lt;long[]&gt;();
        var errors = new AtomicInteger();

        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int c = 0; c &lt; connections; c++) {
                int id = c;
                pool.execute(() -&gt; {
                    var random = new Random(id);
                    var mine = new long[(int) ((end - measureFrom) / interval) + 2];
                    int n = 0;
                    try (var s = new Socket("127.0.0.1", port)) {
                        s.setTcpNoDelay(true);
                        s.setSoTimeout(5000);
                        var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
                        var out = s.getOutputStream();
                        long planned = start + interval * id / connections;   // rải đều giờ xuất phát
                        for (; planned &lt; end; planned += interval) {
                            for (long left; (left = planned - System.nanoTime()) &gt; 0; ) LockSupport.parkNanos(left);
                            String key = "k" + random.nextInt(KEYS);
                            String cmd = random.nextInt(10) &lt; 8 ? "GET " + key : "SET " + key + " " + VALUE;
                            out.write((cmd + "&#92;n").getBytes(StandardCharsets.UTF_8));
                            String reply = in.readLine();
                            if (reply == null || reply.startsWith("ERR")) errors.incrementAndGet();
                            // đo từ giờ ĐỊNH gửi, nên thời gian kẹt sau một trả lời chậm cũng bị tính
                            if (planned &gt;= measureFrom) mine[n++] = System.nanoTime() - planned;
                        }
                    } catch (IOException e) {
                        errors.incrementAndGet();
                    }
                    latencies.add(Arrays.copyOf(mine, n));
                });
            }
        }
        long[] all = latencies.stream().flatMapToLong(Arrays::stream).sorted().toArray();
        double elapsed = (System.nanoTime() - measureFrom) / 1e9;
        System.out.printf(Locale.ROOT, "n=%d err=%d req/s=%.0f p50=%.2f p95=%.2f p99=%.2f max=%.2f (ms)%n",
                all.length, errors.get(), all.length / elapsed,
                pct(all, 50), pct(all, 95), pct(all, 99), pct(all, 100));
    }
    static double pct(long[] sorted, int p) {                 // phân vị theo hạng gần nhất
        if (sorted.length == 0) return Double.NaN;
        return sorted[Math.max(0, (int) Math.ceil(p / 100.0 * sorted.length) - 1)] / 1e6;
    }
}</code></pre>
<p><code>p99</code> (phân vị 99) là mức mà 99% yêu cầu nhanh hơn hoặc bằng. <code>08-bench.java</code> biên dịch, bật máy chủ, làm nóng, đo ba lượt cho mỗi chế độ <code>fsync</code>, rồi đo thêm một lượt có JFR và chụp thread dump:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Biên dịch máy chủ và bộ phát tải, rồi tự chạy trọn phép đo. */
class Bench {
    static final String DIR = System.getProperty("dir", "");    // "" = thư mục hiện tại
    static final String BIN = System.getProperty("java.home") + "/bin/";
    static final String PORT = "18863";

    static String run(String... cmd) throws Exception {
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(out);
        return out.strip();
    }
    static Process server(String fsync, Path data, String... jvmFlags) throws Exception {
        var cmd = new ArrayList&lt;&gt;(List.of(BIN + "java"));
        cmd.addAll(List.of(jvmFlags));
        cmd.addAll(List.of("-cp", DIR + "build", "CtCache", "--port", PORT, "--data-dir",
                data.toString(), "--fsync", fsync));
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        var log = p.inputReader();
        for (String line; (line = log.readLine()) != null &amp;&amp; !line.contains("CTCache on"); ) { }
        Thread.ofPlatform().daemon().start(() -&gt; log.lines().forEach(l -&gt; { }));
        return p;
    }
    static String load(int warmup, int seconds) throws Exception {
        return run(BIN + "java", "-cp", DIR + "build", "LoadGen", PORT, "32", "2000", "" + warmup, "" + seconds);
    }

    public static void main(String[] args) throws Exception {
        run(BIN + "javac", "-d", DIR + "build", DIR + "04-server.java", DIR + "06-load.java");
        System.out.println("32 connections, 2000 req/s planned, 80% GET, 64-byte values");
        for (String fsync : List.of("always", "everysec", "no")) {
            Path data = Files.createTempDirectory("bench");
            var s = server(fsync, data);
            try {
                load(3, 1);                                      // làm nóng, không báo cáo
                for (int r = 1; r &lt;= 3; r++)
                    System.out.println("fsync=" + fsync + " run " + r + ": " + load(1, 5));
            } finally { s.destroy(); s.waitFor(); }
        }

        Path data = Files.createTempDirectory("bench");
        Path jfr = Path.of(DIR + "ctcache.jfr"), dump = Path.of(DIR + "threads.txt");
        var s = server("always", data, "-XX:StartFlightRecording=settings=profile,filename=" + jfr);
        try {
            var loader = new Thread(() -&gt; {
                try { System.out.println("fsync=always with JFR: " + load(3, 8)); }
                catch (Exception e) { throw new IllegalStateException(e); }
            });
            loader.start();
            Thread.sleep(7000);
            run(BIN + "jcmd", "" + s.pid(), "Thread.dump_to_file", "-overwrite", dump.toAbsolutePath().toString());
            String classic = run(BIN + "jcmd", "" + s.pid(), "Thread.print");
            loader.join();
            System.out.println("Thread.print lines with &#92;"conn-&#92;": "
                    + classic.lines().filter(l -&gt; l.contains("conn-")).count());
            System.out.println("dump_to_file lines with &#92;"conn-&#92;": "
                    + Files.readAllLines(dump).stream().filter(l -&gt; l.contains("&#92;"conn-")).count());
        } finally { s.destroy(); s.waitFor(); }
    }
}</code></pre>
<pre><code class="language-bash">java 08-bench.java</code></pre>
<div class="out">32 connections, 2000 req/s planned, 80% GET, 64-byte values
fsync=always run 1: n=10000 err=0 req/s=1994 p50=0.27 p95=8.33 p99=9.94 max=14.89 (ms)
fsync=always run 2: n=10000 err=0 req/s=1995 p50=0.28 p95=8.12 p99=9.65 max=14.84 (ms)
fsync=always run 3: n=10000 err=0 req/s=1995 p50=0.27 p95=8.01 p99=9.59 max=17.08 (ms)
fsync=everysec run 1: n=10000 err=0 req/s=1997 p50=0.29 p95=0.38 p99=0.46 max=10.13 (ms)
fsync=everysec run 2: n=10000 err=0 req/s=1998 p50=0.29 p95=0.38 p99=0.46 max=9.52 (ms)
fsync=everysec run 3: n=10000 err=0 req/s=1996 p50=0.30 p95=0.38 p99=0.47 max=11.81 (ms)
fsync=no run 1: n=10000 err=0 req/s=1998 p50=0.30 p95=0.38 p99=0.45 max=5.42 (ms)
fsync=no run 2: n=10000 err=0 req/s=1997 p50=0.29 p95=0.38 p99=0.43 max=5.01 (ms)
fsync=no run 3: n=10000 err=0 req/s=1997 p50=0.30 p95=0.37 p99=0.44 max=6.52 (ms)
fsync=always with JFR: n=16000 err=0 req/s=1996 p50=0.29 p95=8.31 p99=10.19 max=20.97 (ms)
Thread.print lines with "conn-": 0
dump_to_file lines with "conn-": 32</div>
<p>Đây là một lần chạy. Đọc thế này:</p>
<ul>
<li>Cả ba chế độ theo kịp 2000 yêu cầu mỗi giây, không lỗi. Vậy đây <strong>không phải</strong> phép đo sức chứa tối đa.</li>
<li>p50 gần nhau, vì 80% là GET và không đụng đĩa.</li>
<li>Khác biệt nằm ở đuôi: <code>always</code> có p95 khoảng 8 ms và p99 khoảng 10 ms, hai chế độ kia p99 dưới 0,5 ms ở lượt này. Giá của "OK nghĩa là đã xuống đĩa" nằm ở đó.</li>
<li><code>max</code> dao động mạnh giữa các lượt. Đừng kết luận từ một con số max.</li>
</ul>
<p>Số đo mới là triệu chứng. Muốn biết thời gian đi đâu thì đọc bản ghi JFR:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;
import jdk.jfr.consumer.*;

/** Trả lời ba câu hỏi từ bản ghi do 08-bench.java tạo ra. */
class ReadJfr {
    public static void main(String[] args) throws Exception {
        var events = RecordingFile.readAllEvents(Path.of(args[0]));
        var batches = of(events, "ctcache.Batch");
        long records = batches.stream().mapToLong(e -&gt; e.getLong("records")).sum();
        System.out.println("1) journal batches=" + batches.size() + " records=" + records
                + " largest=" + batches.stream().mapToLong(e -&gt; e.getLong("records")).max().orElse(0));
        print("   batch duration", batches);
        var slow = of(events, "ctcache.Command");
        var byName = new TreeMap&lt;String, Integer&gt;();
        slow.forEach(e -&gt; byName.merge(e.getString("command"), 1, Integer::sum));
        System.out.println("2) commands slower than 1 ms, by name: " + byName);
        System.out.println("3) jdk.FileForce above the profile threshold: " + of(events, "jdk.FileForce").size());
        print("   force duration", of(events, "jdk.FileForce"));
        System.out.println("   jdk.JavaMonitorEnter: " + of(events, "jdk.JavaMonitorEnter").size()
                + ", jdk.VirtualThreadPinned: " + of(events, "jdk.VirtualThreadPinned").size());
        var parked = new TreeMap&lt;String, Integer&gt;();
        for (var e : of(events, "jdk.ThreadPark")) {
            var thread = e.getThread();
            if (thread != null &amp;&amp; thread.getJavaName().startsWith("conn-"))
                parked.merge(e.getClass("parkedClass").getName(), 1, Integer::sum);
        }
        System.out.println("   jdk.ThreadPark on conn-* threads: " + parked);
    }
    static List&lt;RecordedEvent&gt; of(List&lt;RecordedEvent&gt; all, String name) {
        return all.stream().filter(e -&gt; e.getEventType().getName().equals(name)).toList();
    }
    static void print(String label, List&lt;RecordedEvent&gt; list) {
        long[] ns = list.stream().mapToLong(e -&gt; e.getDuration().toNanos()).sorted().toArray();
        if (ns.length == 0) return;
        System.out.printf(Locale.ROOT, "%s: median=%.1f ms, max=%.1f ms%n",
                label, ns[ns.length / 2] / 1e6, ns[ns.length - 1] / 1e6);
    }
}</code></pre>
<pre><code class="language-bash">java 10-doc-jfr.java ctcache.jfr
jfr summary ctcache.jfr
jfr print --events jdk.FileForce ctcache.jfr</code></pre>
<div class="out">1) journal batches=2230 records=4349 largest=12
   batch duration: median=4.4 ms, max=13.2 ms
2) commands slower than 1 ms, by name: {GET=26, SET=4349}
3) jdk.FileForce above the profile threshold: 7
   force duration: median=10.9 ms, max=13.1 ms
   jdk.JavaMonitorEnter: 0, jdk.VirtualThreadPinned: 0
   jdk.ThreadPark on conn-* threads: {}</div>
<p>Trích <code>jfr summary</code> (cột: tên sự kiện, số lần, byte trong tệp):</p>
<div class="out"> Event Type                              Count  Size (bytes) 
=============================================================
 jdk.SocketRead                          19097        848105
 ctcache.Command                          4375         83125
 ctcache.Batch                            2230         33450
 jdk.ThreadPark                            914         35105
…
 jdk.FileForce                               7           209
…
 jdk.JavaMonitorEnter                        0             0
…
 jdk.VirtualThreadPinned                     0             0</div>
<p>Một sự kiện <code>jdk.FileForce</code> chỉ ra đúng đường gọi (trích):</p>
<div class="out">jdk.FileForce {
  startTime = 06:04:23.159 (2026-12-06)
  duration = 11.1 ms
  stackTrace = [
    sun.nio.ch.FileChannelImpl.force(boolean) line: 62
    Journal.commit(long) line: 510
    Store.write(String, Store$Change) line: 332
    Store.set(String, String) line: 350
    Commands.execute(String) line: 208
    ...
  ]</div>
<table><thead><tr><th>Thấy gì</th><th>Kết luận được</th><th>Chưa kết luận được</th></tr></thead><tbody>
<tr><td>Lệnh chậm hơn 1 ms: SET 4349, GET 26</td><td>Đúng bằng số bản ghi: SET nào cũng chậm hơn 1 ms</td><td>26 GET chậm vì đâu (cần xem thời điểm, GC)</td></tr>
<tr><td>4349 bản ghi trong 2230 mẻ, mẻ lớn nhất 12</td><td>Group commit có gom thật</td><td>Gom giúp nhanh hơn bao nhiêu (chưa đo bản không gom)</td></tr>
<tr><td>Thời gian một mẻ: trung vị 4,4 ms</td><td>Phần lớn độ trễ SET nằm ở đĩa; p99 cỡ hai lần ép hợp với việc "chờ mẻ trước rồi tới mẻ mình"</td><td>Đó là giả thuyết, chưa chứng minh cho từng yêu cầu</td></tr>
<tr><td><code>jdk.SocketRead</code> đứng đầu bảng</td><td>Luồng chờ lệnh kế tiếp của client</td><td>Không phải máy chủ chậm</td></tr>
<tr><td><code>jdk.ExecutionSample</code> chỉ 1</td><td>Ở mức tải này, mã Java hầu như không chiếm CPU lúc bị lấy mẫu</td><td>Khi tải cao hơn thì sao</td></tr>
<tr><td>Không có <code>jdk.ThreadPark</code> trên <code>conn-*</code></td><td>JDK 21 không ghi ThreadPark cho lần đỗ của virtual thread; muốn thấy chờ khoá <code>io</code> phải dùng thread dump (<code>dump_to_file</code>) hoặc tự đặt sự kiện JFR quanh <code>io.lock()</code></td><td>"Không có tranh chấp khoá" — sai</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc "0 sự kiện" thành "không xảy ra".</strong> Cấu hình <code>profile</code> của JDK 21 đặt ngưỡng 10 ms cho <code>jdk.FileForce</code>, <code>jdk.SocketRead</code>, <code>jdk.ThreadPark</code> và <code>jdk.JavaMonitorEnter</code>. Chỉ có 7 sự kiện FileForce không có nghĩa là ép đĩa 7 lần: sự kiện <code>ctcache.Batch</code> của mình (không đặt ngưỡng) đếm được 2230 mẻ. <code>JavaMonitorEnter</code> bằng 0 còn vì lẽ khác: kho và nhật ký dùng <code>ReentrantLock</code>, không dùng monitor. Với platform thread, chờ <code>ReentrantLock</code> hiện thành <code>ThreadPark</code> (nếu vượt ngưỡng); với virtual thread trên JDK 21 thì không có sự kiện đó, nên hạ ngưỡng cũng không thấy.</p></div>
<p>Đừng tin lời, hãy thử. <code>12-park.java</code> bỏ hẳn ngưỡng, rồi cho một platform thread và một luồng ảo cùng chờ một khoá 200 ms:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.concurrent.locks.ReentrantLock;
import jdk.jfr.Recording;
import jdk.jfr.consumer.RecordingFile;

/** Cùng chờ khoá 200 ms: một lần trên platform thread, một lần trên virtual thread. */
class ParkEvents {
    public static void main(String[] args) throws Exception {
        for (var builder : new Thread.Builder[] { Thread.ofPlatform().name("waiter-platform"),
                                                  Thread.ofVirtual().name("waiter-virtual") }) {
            var lock = new ReentrantLock();
            Path file = Files.createTempFile("park", ".jfr");
            try (var rec = new Recording()) {
                rec.enable("jdk.ThreadPark").withoutThreshold();   // ghi mọi lần đỗ
                rec.start();
                lock.lock();
                long[] waited = {0};
                Thread t = builder.start(() -&gt; {
                    long t0 = System.nanoTime();
                    lock.lock();
                    waited[0] = (System.nanoTime() - t0) / 1_000_000;
                    lock.unlock();
                });
                Thread.sleep(200);
                lock.unlock();
                t.join();
                rec.stop();
                rec.dump(file);
                long events = RecordingFile.readAllEvents(file).stream()
                        .filter(e -&gt; e.getThread() != null &amp;&amp; t.getName().equals(e.getThread().getJavaName()))
                        .count();
                System.out.println(t.getName() + ": waited &gt;= 150 ms: " + (waited[0] &gt;= 150)
                        + ", jdk.ThreadPark events: " + events);
            } finally { Files.delete(file); }
        }
    }
}</code></pre>
<pre><code class="language-bash">java 12-park.java</code></pre>
<div class="out">waiter-platform: waited &gt;= 150 ms: true, jdk.ThreadPark events: 1
waiter-virtual: waited &gt;= 150 ms: true, jdk.ThreadPark events: 0</div>
<p>Cả hai đều chờ thật, chỉ platform thread để lại sự kiện. Lý do nằm trong <code>LockSupport.park</code> của JDK 21 (trích): luồng ảo rẽ sang <code>VirtualThreads.park()</code>, không đi qua <code>Unsafe.park</code> là chỗ HotSpot phát <code>jdk.ThreadPark</code>.</p>
<pre><code class="language-java">if (t.isVirtual()) {
    VirtualThreads.park();
} else {
    U.park(false, 0L);
}</code></pre>
<p>Vậy <code>{}</code> ở dòng cuối của <code>10-doc-jfr.java</code> không nói gì về thời gian các kết nối đã chờ khoá.</p>
<p>Thread dump lấy lúc đang có tải: <code>Thread.print</code> không thấy luồng <code>conn-</code> nào, <code>Thread.dump_to_file</code> thấy đủ 32. Trong lần chụp này đa số đang chờ đọc socket; một luồng đang đứng chờ khoá <code>io</code>, tức đang xếp hàng chờ mẻ ghi (trích):</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.dump_to_file -overwrite threads.txt</code></pre>
<div class="out">#64 "conn-24" virtual
…
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:1024)
      java.base/java.util.concurrent.locks.ReentrantLock$Sync.lock(ReentrantLock.java:153)
      java.base/java.util.concurrent.locks.ReentrantLock.lock(ReentrantLock.java:322)
      Journal.commit(04-server.java:502)
      Store.write(04-server.java:332)
      Store.set(04-server.java:350)
      Commands.execute(04-server.java:208)</div>
<p>Tệp <code>.jfr</code> chứa cả biến môi trường (sự kiện <code>jdk.InitialEnvironmentVariable</code> có trong bản tóm tắt). Đừng đẩy nó lên git công khai khi chưa lọc — xem 12.2.</p>

<h3>11. Giới hạn của bản mẫu — nói ra trước khi bị hỏi</h3>
<table><thead><tr><th>Giới hạn</th><th>Hậu quả</th><th>Hướng sửa</th></tr></thead><tbody>
<tr><td>Bộ nhớ đổi trước khi đĩa xác nhận</td><td>Kết nối khác đọc được giá trị chưa bền; đĩa hỏng thì bộ nhớ đi trước nhật ký</td><td>Ghi rõ trong README, hoặc chỉ công bố sau khi commit</td></tr>
<tr><td>Không ép thư mục sau khi đổi tên tệp</td><td>Mất điện ngay sau SAVE: chưa dám hứa</td><td>Tìm hiểu cách đồng bộ thư mục trên hệ tệp đích</td></tr>
<tr><td>SAVE dựng cả ảnh chụp trong bộ nhớ</td><td>Kho lớn thì dừng lâu và tốn heap</td><td>Ghi theo luồng, chụp từng phần có mốc riêng</td></tr>
<tr><td>Không tự SAVE</td><td>AOF dài mãi, khởi động chậm dần</td><td>Hẹn giờ hoặc theo cỡ tệp</td></tr>
<tr><td>Giảm <code>--max-entries</code> giữa hai lần chạy</td><td>Mục bị đuổi lúc khôi phục không được ghi DEL</td><td>SAVE ngay sau khôi phục</td></tr>
<tr><td>Ghi socket không có hạn</td><td>Client không chịu đọc giữ mãi một chỗ kết nối; lúc tắt, <code>stop()</code> chờ hết 5 giây rồi nhật ký đóng khi phiên đó còn sống</td><td>Một bộ canh đóng socket quá hạn</td></tr>
<tr><td>Không có mật khẩu, không TLS</td><td>Ai nối được là toàn quyền</td><td>Chỉ nghe 127.0.0.1 (đúng đặc tả)</td></tr>
</tbody></table>
<p>Chạy trong Docker trên VPS thì bản mẫu còn thiếu một việc: nó chỉ nghe trên loopback của container nên cổng công bố không tới được. Thêm tuỳ chọn địa chỉ nghe như đặc tả 14.1 dặn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Dùng đồ có sẵn trước.</strong> Cần cache thật thì dùng <a href="/courses/redis">Redis</a> hoặc thư viện trong tiến trình. Tự viết là để học, hoặc khi có yêu cầu mà đồ sẵn không đáp ứng được.</li>
<li><strong>Review mã đa luồng</strong> bằng câu hỏi cụ thể: khoá nào bảo vệ trường nào, lấy hai khoá theo thứ tự nào, có I/O trong khi giữ khoá không.</li>
<li><strong>Ghi quyết định</strong> (ADR — biên bản quyết định kiến trúc): "chọn virtual thread, bỏ Selector, vì …; sẽ xem lại khi …".</li>
<li><strong>Số đo đi kèm lệnh.</strong> Pull request tối ưu phải có bảng trước/sau và cách chạy lại.</li>
<li><strong>Tập khôi phục</strong> định kỳ, không chỉ tin là tệp sao lưu có đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 · (Fresher)</strong> "Em chia máy chủ thành những phần nào?" <em>Trả lời mẫu:</em> mạng, lệnh, kho, đĩa; phụ thuộc đi một chiều. <em>Đào sâu "vì sao":</em> "Vì sao tầng lệnh không được giữ Socket?" — để test kho và lệnh không cần mạng, và đổi mô hình mạng không đụng luật dữ liệu. <em>Lỗi hay gặp:</em> kể tên lớp mà không nói ranh giới.</p>
<p><strong>2 · (1–2 năm)</strong> "Sao không dùng pool 200 luồng?" <em>Trả lời mẫu:</em> kết nối cache phần lớn thời gian ngồi chờ; pool cố định thì kết nối thứ 201 không được phục vụ dù CPU rảnh. Luồng ảo cho mỗi kết nối, còn giới hạn tài nguyên đặt bằng Semaphore. <em>Đào sâu:</em> "Vì sao không gom luồng ảo vào pool để giới hạn?" — pool dùng để tái dùng thứ đắt; luồng ảo rẻ, thứ cần giới hạn là kết nối. <em>Đào sâu tiếp:</em> "Luồng ảo gọi <code>force()</code> thì carrier ra sao?" — trên JDK 21 nó không được tháo ra: luồng ảo chiếm cả carrier tới khi ép xong, <code>Blocker.begin()</code> cho pool carrier nở tạm để bù. Còn chờ khoá <code>io</code> thì được tháo ra. <em>Lỗi hay gặp:</em> "luồng ảo làm code chạy nhanh hơn", hoặc "I/O nào luồng ảo cũng tự nhường".</p>
<p><strong>3 · (3–4 năm)</strong> "Group commit của em đảm bảo gì, và không đảm bảo gì?" <em>Trả lời mẫu:</em> lệnh chỉ trả OK khi số thứ tự của nó đã được ghi (và ép, ở chế độ always) bởi chính nó hoặc luồng đi trước. Không đảm bảo người khác không thấy giá trị sớm hơn. <em>Đào sâu:</em> "Vì sao đặt <code>written</code> trước khi <code>force</code> xong mà vẫn đúng?" — mọi luồng đọc <code>written</code> đều đang giữ khoá <code>io</code>, nên chỉ thấy nó sau khi người ghi đã xong; nếu force lỗi, cờ <code>broken</code> chặn các lệnh sau. <em>Lỗi hay gặp:</em> không biết trả lời "nếu force ném lỗi thì sao".</p>
<p><strong>4 · (3–4 năm)</strong> "p99 của em 10 ms. Em tìm nguyên nhân thế nào?" <em>Trả lời mẫu:</em> tách theo chế độ fsync, xem sự kiện lệnh và mẻ ghi trong JFR, thread dump xem ai chờ ai. <em>Đào sâu:</em> "Vì sao profiler CPU không giúp ở đây?" — thời gian là thời gian chờ, mẫu thực thi gần như trống. Thêm: JFR trên JDK 21 không ghi lần đỗ của luồng ảo, nên chờ khoá phải xem bằng <code>dump_to_file</code> hoặc sự kiện tự đặt. <em>Lỗi hay gặp:</em> đoán "do GC" mà không có sự kiện nào làm chứng.</p>
<p><strong>5 · (3–4 năm)</strong> "Một khoá cho cả kho, bao giờ em đổi?" <em>Trả lời mẫu:</em> khi số đo cho thấy chờ khoá đáng kể dưới tải mục tiêu; khi đó chia mảnh và chấp nhận LRU gần đúng. <em>Đào sâu:</em> "Vì sao không dùng ReadWriteLock cho GET?" — GET sửa thứ tự LRU, nó là thao tác ghi. <em>Lỗi hay gặp:</em> chia mảnh mà quên giới hạn tổng và SAVE nhất quán.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>03-luong.java</code> và <code>02-phuc-hoi-bay.java</code>; trước đó đoán từng dòng output.</li>
<li>Ráp <code>04-server.java</code> từ sáu phần, chạy <code>09-cham.java</code> (nhớ có <code>05-cham.java</code>).</li>
<li>Trong <code>Store.restore</code>, xoá dòng <code>s.remove(key);</code> ở nhánh hết hạn. Chạy lại <code>09-cham.java</code> và <code>07-crash.java</code>: có dòng nào đỏ không? Viết một ca thử bắt được lỗi này (gợi ý: <code>SET k v</code>, <code>EXPIRE k 1</code>, tắt, chờ 2 giây, bật lại, <code>GET k</code>), rồi khôi phục dòng đã xoá.</li>
<li>Chạy <code>08-bench.java</code> rồi <code>10-doc-jfr.java ctcache.jfr</code>. Ghi bảng số của máy bạn vào <code>docs/performance.md</code>.</li>
</ol><p><strong>Đạt khi:</strong> bộ chấm in <code>passed=17 failed=0</code> và <code>passed=4 failed=0</code>; ca thử của bạn đỏ khi thiếu dòng đó và xanh khi có; tài liệu có bảng số kèm lệnh và một câu dẫn sự kiện <code>ctcache.Batch</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer (tầng)</span><span class="v">Nhóm mã có một trách nhiệm và chỉ phụ thuộc xuống dưới.</span></div>
<div class="kv"><span class="k">Shard (mảnh)</span><span class="v">Một phần của kho, có khoá và LRU riêng.</span></div>
<div class="kv"><span class="k">Group commit (gom mẻ ghi)</span><span class="v">Nhiều lệnh dùng chung một lần ghi và ép đĩa.</span></div>
<div class="kv"><span class="k">Torn tail (đuôi cụt)</span><span class="v">Bản ghi cuối chỉ được ghi một phần.</span></div>
<div class="kv"><span class="k">Open model (mô hình tải mở)</span><span class="v">Yêu cầu đến theo lịch, không đợi máy chủ rảnh.</span></div>
<div class="kv"><span class="k">Threshold (ngưỡng sự kiện)</span><span class="v">JFR bỏ qua sự kiện ngắn hơn mức này.</span></div>
<div class="kv"><span class="k">Graceful shutdown (tắt gọn)</span><span class="v">Ngừng nhận việc, xong việc dở, ép đĩa, rồi thoát.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chia bốn tầng và cho phụ thuộc đi một chiều; mỗi bước dựng đều có phép kiểm.</li>
<li>LRU chính xác cần thứ tự truy cập và khoá; chia mảnh hay lấy mẫu là đổi độ chính xác lấy đồng thời.</li>
<li>Sửa bộ nhớ và xếp bản ghi dưới cùng khoá; chờ đĩa sau khi nhả khoá.</li>
<li>Khôi phục phải xử lý bản ghi hết hạn, số thứ tự và đuôi cụt; đừng ngắt luồng đang ghi FileChannel.</li>
<li>Ở lượt đo này, giá của <code>always</code> hiện ở p95/p99, và JFR chỉ về lần ép đĩa.</li>
<li>Xanh bộ chấm là điều kiện cần; giới hạn của bản làm phải được viết ra.</li>
</ul>
<a class="link-card" href="https://openjdk.org/jeps/444" target="_blank" rel="noopener"><span class="lc-ico">🧵</span><span class="lc-body"><span class="lc-title">JEP 444: Virtual Threads</span><span class="lc-sub">Luồng ảo dùng khi nào, và vì sao không gom pool.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc FileChannel (Java 21)</span><span class="lc-sub">Đọc kỹ force, truncate và chuyện kênh ngắt được.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">Lệnh jfr (JDK 21)</span><span class="lc-sub">summary, print, và cách lọc sự kiện.</span></span></a>
</div>
`,
    },
    {
      title: "14.3 — Defending CTCache: report, benchmark evidence, trade-offs and turning it into an interview story|||14.3 — Bảo vệ CTCache: báo cáo, bằng chứng số đo, đánh đổi và biến nó thành câu chuyện phỏng vấn",
      slug: "jvc-14-3-ctcache-bao-ve",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết báo cáo một trang, đọc bảng số đo cho đúng, bảo vệ ba đánh đổi bằng bằng chứng, ghi CV và trả lời hội đồng về dự án CTCache.",
      // tiêu đề Gemini đề xuất (chưa dùng): 14.3 — Defending CTCache: report, benchmarks, trade-offs and the interview story|||14.3 — Bảo vệ CTCache: báo cáo, số đo, đánh đổi và câu chuyện phỏng vấn
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.3 · Defending CTCache</span>
<h2>Defending a project means backing every sentence with something another person can check</h2>
<p class="lead">Your server runs (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">lesson 14.2</a>) and you have a rubric (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">lesson 14.1</a>). This lesson answers: how to write the one-page report, how to read a benchmark table, how to explain three trade-offs, and how to write the CV lines and face a panel without collapsing at the first "why".</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2 — Projects on your CV</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 — STAR stories</a>: a project entry needs your role, decisions, an incident and a result; STAR is Situation, Task, Action, Result, told as what you did. This lesson does not reteach those frames. It covers what is specific to a Java systems project: measured evidence, trade-offs and follow-up questions.</p></div>

<h3>1. What a defense is: claim, evidence, limit</h3>
<p>A defense is a small court. "My server is durable and fast" is only testimony. The panel or interviewer needs <strong>evidence</strong> (something others can open and check: an output file, a command to rerun, a test) and needs to know <strong>how far</strong> the claim holds.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Claim</span><span class="lz-d">"kill -9 right after OK loses nothing with fsync=always".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Evidence</span><span class="lz-d">The crash drill program and its output file.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Conditions</span><span class="lz-d">Which machine, load, configuration, how many runs.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Limit</span><span class="lz-d">What was not tried: here, a real power cut.</span></div>
</div>
<p>The evidence for that claim is the output of the crash drill from lesson 14.2. The commands and output are at the <strong>end of section 2</strong>, after you have created the defense folder and copied the code into it.</p>
<p><strong>What if you have no evidence?</strong> Drop the sentence, or change it to "I have not measured that". "I have not measured it; this is how I would" is still a good answer. An invented number falls apart at the second follow-up.</p>

<h3>2. Step by step: the environment card</h3>
<p>A number without its environment means nothing, like "I ran for 10 minutes" without the distance. Make a folder, copy the code of lesson 14.2 into it (renamed as below) and print the <strong>environment card</strong> (save the code below as <code>EnvCard.java</code> before running the last command):</p>
<pre><code class="language-bash">mkdir bao-ve &amp;&amp; cd bao-ve
cp ../ctcache/04-server.java CtCache.java    # bản máy chủ ở bài 14.2 / the server from lesson 14.2
cp ../ctcache/06-load.java   LoadGen.java    # máy đo tải ở bài 14.2 / the load generator from 14.2
java EnvCard.java</code></pre>
<pre><code class="language-java">import java.lang.management.ManagementFactory;

class EnvCard {
    public static void main(String[] args) {
        var rt = Runtime.getRuntime();
        System.out.println("java.version = " + System.getProperty("java.version"));
        System.out.println("os           = " + System.getProperty("os.name") + " " + System.getProperty("os.arch"));
        System.out.println("cpus         = " + rt.availableProcessors());
        System.out.println("max heap     = " + rt.maxMemory() / (1024 * 1024) + " MiB");
        ManagementFactory.getGarbageCollectorMXBeans()
                .forEach(g -&gt; System.out.println("gc           = " + g.getName()));
        System.out.println("jvm flags    = " + ManagementFactory.getRuntimeMXBean().getInputArguments());
    }
}</code></pre>
<div class="out">java.version = 21.0.9
os           = Mac OS X aarch64
cpus         = 10
max heap     = 8192 MiB
gc           = G1 Young Generation
gc           = G1 Concurrent GC
gc           = G1 Old Generation
jvm flags    = [--add-modules=ALL-DEFAULT]</div>
<p>The <code>--add-modules=ALL-DEFAULT</code> entry comes from running a single source file with <code>java Name.java</code>; we did not set it. <code>max heap</code> is the ceiling the JVM chose on this machine. Every number here was measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores); yours will differ.</p>
<p><strong>First piece of evidence: the crash drill.</strong> Still inside <code>bao-ve</code>, run the crash program of lesson 14.2 against your copy of the server. Below are the commands and the first part of <code>07-crash.txt</code> (scenarios 1 and 2):</p>
<pre><code class="language-bash">cp ../ctcache/07-crash.java CrashTest.java
# trong CrashTest.java đổi / in CrashTest.java replace: "04-server.java" -&gt; "CtCache.java"
java CrashTest.java &gt; 07-crash.txt</code></pre>
<div class="out">1) kill -9 right after OK
  server: recovered snapshot=0 log=0 cutBytes=0
  SET a 1 -&gt; OK
  INCR n -&gt; INT 1
  SAVE -&gt; OK
  INCR n -&gt; INT 2
  SET b 2 -&gt; OK
  server: recovered snapshot=2 log=2 cutBytes=0
  GET a -&gt; VALUE 1
  GET n -&gt; VALUE 2
  GET b -&gt; VALUE 2</div>
<p>Read it precisely: this shows data survives when the <em>process</em> is killed. It says nothing about power loss, because when a process dies the operating system is still alive and still holds what it received.</p>

<h3>3. The one-page technical report</h3>
<p>One page forces you to choose what matters, like a medical summary another doctor can absorb in a minute. The order goes from "what it does" to "can I trust it" to "what is missing".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Problem and scope</span><span class="lz-v">What it does, and what it deliberately does NOT do</span></div>
<div class="lz-layer"><span class="lz-k">2. Architecture</span><span class="lz-v">One line or one picture: which layers a request crosses</span></div>
<div class="lz-layer"><span class="lz-k">3. Evidence</span><span class="lz-v">Environment, load, table, crash drill results</span></div>
<div class="lz-layer"><span class="lz-k">4. Trade-offs</span><span class="lz-v">Three decisions, each with the rejected option</span></div>
<div class="lz-layer"><span class="lz-k">5. Limits and next step</span><span class="lz-v">Say them before you are asked</span></div>
</div>
<p>A template filled with the numbers from this lesson's run, except the batching figure, which comes from the JFR recording of lesson 14.2 ("range" is minimum..maximum, "loopback" is the internal 127.0.0.1 network, a "torn record" is one cut off half-way):</p>
<pre><code class="language-text"># CTCache — one-page report
## 1. Problem and scope
In-memory key-value server over TCP (GET SET DEL EXPIRE TTL INCR SAVE), TTL, LRU, disk recovery.
Not in scope: replication, authentication, TLS. Listens on 127.0.0.1 only.
## 2. Architecture
network (1 virtual thread per connection) -&gt; commands -&gt; store (LRU + TTL) -&gt; journal (AOF + snapshot)
## 3. Evidence
Machine: JDK 21.0.9, macOS arm64, 10 cores. Load generator on the SAME machine, loopback.
Load: 32 connections, 80% GET, 64-byte values, 5 runs of 4 s after warm-up.
planned 2000 req/s, fsync=everysec: median p50 0.29 ms, median p99 0.48 ms (range 0.43..6.69)
planned 2000 req/s, fsync=always:   median p50 0.28 ms, median p99 9.94 ms (range 9.39..10.55)
Crash drill: kill -9 right after OK, torn last record, damaged middle record.
## 4. Three trade-offs
durability vs latency | exact LRU vs shards | thread-per-connection vs Selector
## 5. Known limits and next step
no power-loss test; one lock for the whole store
group commit averaged about 2 records per batch at 2000 req/s (JFR, lesson 14.2: 4349 records
in 2230 batches); in a tight-loop test a barging lock barely batched (lesson 14.3)</code></pre>
<div class="callout warn"><p>Copy the frame, <strong>never the numbers</strong>. Yours must come from your machine and your code.</p></div>

<h3>4. The benchmark table and how to read it</h3>
<p>Four words you need. <strong>Throughput</strong>: requests finished per second. <strong>Latency</strong>: how long one request waits. <strong>p99</strong>: 99% of requests are at or below this value. <strong>Median</strong>: the middle value once sorted. Correct measurement was taught in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>; here we learn to <em>read and present</em>.</p>
<p>First, why not report the mean. The next program uses numbers <strong>made up so you can check them by hand</strong>: 970 requests take 0.3 ms and 30 requests wait 10 ms for the disk.</p>
<pre><code class="language-java">import java.util.*;

/** Made-up latencies, chosen so that you can check every result by hand. */
class ReadNumbers {
    public static void main(String[] args) {
        double[] ms = new double[1000];
        Arrays.fill(ms, 0, 970, 0.3);      // 970 fast requests
        Arrays.fill(ms, 970, 1000, 10.0);  //  30 requests waited for the disk
        double mean = Arrays.stream(ms).average().orElseThrow();
        System.out.printf(Locale.ROOT, "mean=%.3f p50=%.1f p95=%.1f p99=%.1f max=%.1f (ms)%n",
                mean, pct(ms, 50), pct(ms, 95), pct(ms, 99), pct(ms, 100));
        long near = Arrays.stream(ms).filter(v -&gt; Math.abs(v - mean) &lt; 0.2).count();
        System.out.println("requests within 0.2 ms of the mean: " + near);
    }
    static double pct(double[] sorted, int p) {   // nearest rank
        return sorted[(int) Math.ceil(p / 100.0 * sorted.length) - 1];
    }
}</code></pre>
<div class="out">mean=0.591 p50=0.3 p95=0.3 p99=10.0 max=10.0 (ms)
requests within 0.2 ms of the mean: 0</div>
<p>The mean of 0.591 ms is a duration that <em>no request</em> experienced. p95 is still 0.3 because the slow group is only 3%; p99 is where it shows. A class average does not tell you how many students failed.</p>
<p>Now a real measurement. <code>ReportBench</code> starts the server, warms it up (runs first and discards the result so the JIT, which compiles hot code to machine code, can do its work), then measures 5 times per setting and prints <strong>median [min..max]</strong>:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;
import java.util.regex.*;

/** Builds the report table by itself: 2 configurations x 5 runs, then median [min..max]. */
class ReportBench {
    static final String DIR = System.getProperty("dir", "");
    static final String BIN = System.getProperty("java.home") + "/bin/";
    static final String PORT = "18873";

    static String run(String... cmd) throws Exception {
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(out);
        return out.strip();
    }
    static String load(int warmup, int seconds, int rate) throws Exception {
        return run(BIN + "java", "-cp", DIR + "build", "LoadGen", PORT, "32", "" + rate, "" + warmup, "" + seconds);
    }
    static double field(String line, String name) {
        var m = Pattern.compile(Pattern.quote(name) + "=([0-9.]+)").matcher(line);
        if (!m.find()) throw new IllegalStateException(line);
        return Double.parseDouble(m.group(1));
    }
    static String cell(List&lt;String&gt; runs, String name) {
        double[] v = runs.stream().mapToDouble(l -&gt; field(l, name)).sorted().toArray();
        return String.format(Locale.ROOT, "%.2f [%.2f..%.2f]", v[v.length / 2], v[0], v[v.length - 1]);
    }
    public static void main(String[] args) throws Exception {
        run(BIN + "javac", "-d", DIR + "build", DIR + "CtCache.java", DIR + "LoadGen.java");
        for (int rate : new int[] {2000, 8000}) {
            for (String fsync : List.of("always", "everysec")) {
                var p = new ProcessBuilder(BIN + "java", "-cp", DIR + "build", "CtCache", "--port", PORT,
                        "--data-dir", Files.createTempDirectory("rep").toString(), "--fsync", fsync)
                        .redirectErrorStream(true).start();
                var log = p.inputReader();
                for (String l; (l = log.readLine()) != null &amp;&amp; !l.contains("CTCache on"); ) { }
                Thread.ofPlatform().daemon().start(() -&gt; log.lines().forEach(l -&gt; { }));
                try {
                    load(3, 1, rate);                                   // warm-up, thrown away
                    var runs = new ArrayList&lt;String&gt;();
                    for (int r = 0; r &lt; 5; r++) runs.add(load(1, 4, rate));
                    System.out.println("planned=" + rate + " req/s fsync=" + fsync);
                    System.out.println("  req/s " + cell(runs, "req/s"));
                    System.out.println("  p50   " + cell(runs, "p50") + " ms");
                    System.out.println("  p99   " + cell(runs, "p99") + " ms");
                    System.out.println("  errors total " + (int) runs.stream().mapToDouble(l -&gt; field(l, "err")).sum());
                } finally { p.destroy(); p.waitFor(); }
            }
        }
    }
}</code></pre>
<pre><code class="language-bash">java ReportBench.java &gt; 05-bang-so.txt
cat 05-bang-so.txt</code></pre>
<div class="out">planned=2000 req/s fsync=always
  req/s 1993.00 [1992.00..1995.00]
  p50   0.28 [0.28..0.28] ms
  p99   9.94 [9.39..10.55] ms
  errors total 0
planned=2000 req/s fsync=everysec
  req/s 1996.00 [1995.00..1997.00]
  p50   0.29 [0.29..0.32] ms
  p99   0.48 [0.43..6.69] ms
  errors total 0
planned=8000 req/s fsync=always
  req/s 7946.00 [7755.00..7950.00]
  p50   0.28 [0.27..3.93] ms
  p99   20.76 [19.75..236.09] ms
  errors total 0
planned=8000 req/s fsync=everysec
  req/s 7977.00 [7975.00..7980.00]
  p50   0.10 [0.10..0.11] ms
  p99   0.26 [0.20..0.38] ms
  errors total 0</div>
<table><thead><tr><th>Question to ask the table</th><th>Answer from this run</th></tr></thead><tbody>
<tr><td>Did the server keep up with the planned load?</td><td>Median req/s is close to the plan (2000 and 8000), zero errors. This is NOT maximum throughput: we never pushed to the limit.</td></tr>
<tr><td>Where does fsync hurt?</td><td>At 2000 req/s p50 is about the same while p99 differs a lot: the tail is writes waiting for the disk; 80% are GETs that do not.</td></tr>
<tr><td>Are the numbers stable?</td><td>Not always. everysec at 2000 req/s had one run with p99 6.69 ms; always at 8000 req/s had one with p99 236.09 ms. With a single run you could have hit exactly that one.</td></tr>
<tr><td>Why is everysec p50 lower at 8000 than at 2000?</td><td>Not verified. Hypothesis: threads and CPU sleep and wake less when work arrives densely. Call it a hypothesis.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "my server does 8000 requests per second".</strong> 8000 is the load you <em>planned</em> for the generator, not the capacity. Say: "at a planned 8000 req/s it kept up, p99 was …, measured on loopback with the load generator on the same machine". A generator on the same machine also competes for CPU.</p></div>

<h3>5. Trade-off 1 — how durable, how slow</h3>
<p>A <strong>trade-off</strong> gains one thing by giving up another. Say four things: what you chose, what you rejected, the price (with a number), and when you would change your mind. <code>fsync</code> asks the operating system to push data from its cache to the device; in Java it is <code>FileChannel.force</code>. Like registered mail: safer, but you wait for the signature.</p>
<table><thead><tr><th>--fsync</th><th>OK is sent when</th><th>kill -9</th><th>Power loss</th></tr></thead><tbody>
<tr><td>always</td><td>forced</td><td>acknowledged commands survive</td><td>relies on the device honouring force (untested)</td></tr>
<tr><td>everysec</td><td>written to the OS</td><td>survive</td><td>the not-yet-forced part can be lost (a timer forces every second)</td></tr>
<tr><td>no</td><td>written</td><td>survive</td><td>how much is lost depends on the OS</td></tr>
</tbody></table>
<p><strong>A real story — "fsyncgate" 2018.</strong> PostgreSQL developers found that on some operating systems, after <code>fsync</code> reports an error the cached data may be thrown away, and calling <code>fsync</code> again reports success. PostgreSQL 12 changed to PANIC (emergency stop) on fsync failure and back-patched older releases (source: PostgreSQL wiki, linked below). Lesson for CTCache: after one failed write, <code>Journal</code> keeps a <code>broken</code> flag and refuses further writes instead of retrying and saying OK. This is well worth telling at a defense.</p>

<h3>6. Trade-off 2 — one lock with exact LRU, or several shards</h3>
<p>Exact <strong>LRU</strong> (least recently used: drop the entry unused the longest) needs one shared order list, so even GET takes the lock (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">lesson 14.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">lesson 3.3</a>). Sharding splits one row of lockers into zones with their own keys: less queueing, but each zone evicts its own oldest entry without knowing a neighbour holds an older one. How much accuracy is lost? Measure the <strong>hit ratio</strong> (share of GETs that find the entry), single thread, fixed seed so a rerun gives these exact numbers:</p>
<pre><code class="language-java">import java.util.*;

/** What does sharding an LRU cost in accuracy? Single thread, fixed seed: same result every run. */
class ShardedLru {
    static final int CAPACITY = 1000, KEY_SPACE = 20_000, OPS = 2_000_000;

    static class Lru extends LinkedHashMap&lt;String, Boolean&gt; {
        final int cap;
        Lru(int cap) { super(16, 0.75f, true); this.cap = cap; }
        @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Boolean&gt; e) { return size() &gt; cap; }
    }

    static double hitRatio(int shards) {
        var maps = new Lru[shards];
        for (int i = 0; i &lt; shards; i++) maps[i] = new Lru(CAPACITY / shards);
        var random = new Random(42);
        long hits = 0;
        for (int i = 0; i &lt; OPS; i++) {
            double u = random.nextDouble();
            String key = "k" + (int) (KEY_SPACE * u * u * u);   // small numbers are "hot"
            int h = key.hashCode();
            Lru m = maps[Math.floorMod(h ^ (h &gt;&gt;&gt; 16), shards)];
            if (m.get(key) != null) hits++;
            else m.put(key, true);                              // miss: load it into the cache
        }
        return 100.0 * hits / OPS;
    }

    public static void main(String[] args) {
        System.out.println("capacity=" + CAPACITY + " keys=" + KEY_SPACE + " ops=" + OPS);
        for (int shards : new int[] {1, 4, 20, 100, 500})
            System.out.printf(Locale.ROOT, "shards=%-3d per-shard=%-4d hit ratio=%.2f%%%n",
                    shards, CAPACITY / shards, hitRatio(shards));
    }
}</code></pre>
<div class="out">capacity=1000 keys=20000 ops=2000000
shards=1   per-shard=1000 hit ratio=22.95%
shards=4   per-shard=250  hit ratio=22.95%
shards=20  per-shard=50   hit ratio=22.91%
shards=100 per-shard=10   hit ratio=22.84%
shards=500 per-shard=2    hit ratio=22.01%</div>
<p>With this synthetic workload (skewed keys: a few are very hot), 4 shards give the same rounded figure as 1; a clear drop appears only when each shard holds 2 entries. The conclusion holds for this workload only. And the speed gain? A quick in-memory test with 10 threads doing GET:</p>
<pre><code class="language-java">                    for (int i = 0; i &lt; ops; i++) {
                        String k = keys[random.nextInt(keys.length)];
                        Shard x = s[Math.floorMod(k.hashCode(), shards)];
                        x.lock().lock();                      // GET moves the node: a write
                        try { if (x.map().get(k) != null) found++; }
                        finally { x.lock().unlock(); }
                    }</code></pre>
<div class="out">shards=1  million GET/s: median=7.8 min=7.7 max=8.4
shards=16 million GET/s: median=8.4 min=8.1 max=8.5</div>
<p>One program run (5 rounds per setting): 16 shards are slightly ahead and the min–max ranges are close. Millions of GETs per second is also far above the 8000 req/s measured over the network. The defense sentence: "at the load I measured there is no sign the store lock is the bottleneck, so I keep 1 shard for exact LRU; <code>--shards</code> exists for when measurements say otherwise".</p>
<p>The program above is a rough ruler. For a firm speed conclusion use <strong>JMH</strong> (OpenJDK's micro-benchmark harness). Illustration (this needs JMH — not run here):</p>
<pre><code class="language-java">// JMH (github.com/openjdk/jmh) — minh hoạ / illustration only
@BenchmarkMode(Mode.Throughput)
@Warmup(iterations = 5) @Measurement(iterations = 5) @Fork(3)
@Threads(10)
@State(Scope.Benchmark)
public class ShardBench {
    @Param({"1", "16"}) int shards;
    Store store;

    @Setup public void fill() { store = new Store(shards); }

    @Benchmark public String get() {
        return store.get("k" + ThreadLocalRandom.current().nextInt(10_000));
    }
}</code></pre>

<h3>7. Trade-off 3 — a virtual thread per connection, or a Selector</h3>
<p>A <strong>virtual thread</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>) is cheap, so each client gets its own clerk and the code reads top to bottom. A <strong>Selector</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a>) is one waiter watching many tables: few threads, but you keep the half-read and half-written state yourself. As a Node.js developer you will find a Selector close to the event loop; virtual threads let you write sequential code while the JVM handles suspension.</p>
<table><thead><tr><th></th><th>Virtual thread (chosen)</th><th>Selector</th></tr></thead><tbody>
<tr><td>Code difficulty</td><td>low</td><td>higher: assemble lines and manage write buffers yourself</td></tr>
<tr><td>What must be bounded</td><td>connections (<code>--max-clients</code>), since each still costs a socket and memory</td><td>connections and buffer sizes</td></tr>
<tr><td>Own pitfall</td><td>JDK 21: blocking inside <code>synchronized</code> pins the carrier (removed in JDK 24, JEP 491)</td><td>one slow task stalls the whole loop</td></tr>
<tr><td>Measured?</td><td colspan="2">The two designs were never compared under equal load ⇒ <strong>you may not say which is faster</strong></td></tr>
</tbody></table>
<p>This trade-off rests mainly on reasoning (simple, easier to get right), and you should say so openly.</p>

<h3>8. The most valuable story: how much does group commit really batch?</h3>
<p><strong>Group commit</strong>: when many commands wait, force once for all of them, like a bus collecting the whole stop before leaving. Lesson 14.2 implements it and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">already measured it on the real server</a> with the JFR event <code>ctcache.Batch</code> (one event per batch written): <strong>4349 records in 2230 batches, largest batch 12</strong> (32 connections, 2000 req/s planned, <code>fsync=always</code>). So the server <strong>does batch</strong>, moderately: 4349 / 2230 ≈ 1.95 records per batch. That is an average; it does not tell how many batches held only one record.</p>
<p>Preparing the defense we asked one more question: does the mechanism still batch when threads write <em>non-stop</em>? This is a <strong>tight-loop experiment</strong>, isolated from the server: 32 threads, each writing 50 records back to back, counting forces.</p>
<pre><code class="language-java">    static void grouped(String record) throws Exception {    // one force per batch
        long seq;
        buffer.lock();
        try { pending.append(record); seq = ++appended; }
        finally { buffer.unlock(); }
        io.lock();
        try {
            if (written &gt;= seq) return;                      // somebody forced it for us
            String batch;
            long last;
            buffer.lock();
            try { batch = pending.toString(); pending = new StringBuilder(); last = appended; }
            finally { buffer.unlock(); }
            write(batch);
            ch.force(false);
            forces++;
            written = last;
        } finally { io.unlock(); }
    }</code></pre>
<div class="out">run 1
one-by-one records=1600 forces=1600 lines=1600 time=7897 ms
grouped    records=1600 forces=1548 lines=1600 time=7049 ms
run 2
one-by-one records=1600 forces=1600 lines=1600 time=7262 ms
grouped    records=1600 forces=1542 lines=1600 time=7308 ms
run 3
one-by-one records=1600 forces=1600 lines=1600 time=7399 ms
grouped    records=1600 forces=1565 lines=1600 time=7041 ms</div>
<p>In this experiment the "grouped" version still forces about 1500 times for 1600 records: it barely groups. That conclusion holds <strong>for this tight loop only</strong>, not for the server (the JFR figures above show the server does batch). <strong>Hypothesis</strong>: the <code>io</code> lock is <em>non-fair</em> by default. The thread that just released it comes straight back and grabs it before the queued thread has woken up; each such batch holds a single record.</p>
<p><strong>Inside the JDK:</strong> the difference is exactly in the first attempt (<code>ReentrantLock.java</code>, shortened):</p>
<pre><code class="language-java">// JDK 21 — java/util/concurrent/locks/ReentrantLock.java
static final class NonfairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        if (compareAndSetState(0, 1)) { // first attempt is unguarded
        ...
static final class FairSync extends Sync {
    final boolean initialTryLock() {
        ...
        if (c == 0) {
            if (!hasQueuedThreads() &amp;&amp; compareAndSetState(0, 1)) {</code></pre>
<p><code>NonfairSync</code> tries a CAS (compare-and-set, one atomic step) immediately without asking the queue. <code>FairSync</code> asks <code>hasQueuedThreads()</code> first. The queue underneath is AQS, see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">lesson 8.4</a>. Test the hypothesis by changing only <code>new ReentrantLock(fair)</code> (file <code>FairIo.java</code>, full code):</p>
<pre><code class="language-java">import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;
import static java.nio.file.StandardOpenOption.*;

/** Same code as 04, plus one experiment: is the io lock handed over in queue order? */
class FairIo {
    static final int THREADS = 32, PER_THREAD = 50;
    static final ReentrantLock buffer = new ReentrantLock();
    static ReentrantLock io;
    static StringBuilder pending = new StringBuilder();
    static long appended, written;
    static int forces;
    static FileChannel ch;

    static void write(String s) throws Exception {
        ByteBuffer b = StandardCharsets.UTF_8.encode(s);
        while (b.hasRemaining()) ch.write(b);
    }
    static void grouped(String record) throws Exception {    // one force per batch
        long seq;
        buffer.lock();
        try { pending.append(record); seq = ++appended; }
        finally { buffer.unlock(); }
        io.lock();
        try {
            if (written &gt;= seq) return;                      // somebody forced it for us
            String batch;
            long last;
            buffer.lock();
            try { batch = pending.toString(); pending = new StringBuilder(); last = appended; }
            finally { buffer.unlock(); }
            write(batch);
            ch.force(false);
            forces++;
            written = last;
        } finally { io.unlock(); }
    }

    static void run(boolean fair) throws Exception {
        io = new ReentrantLock(fair);
        Path file = Files.createTempFile("aof", ".log");
        ch = FileChannel.open(file, WRITE, APPEND);
        pending = new StringBuilder();
        appended = written = 0;
        forces = 0;
        long start = System.nanoTime();
        try (var pool = Executors.newFixedThreadPool(THREADS)) {
            var tasks = new ArrayList&lt;Callable&lt;Void&gt;&gt;();
            for (int t = 0; t &lt; THREADS; t++) tasks.add(() -&gt; {
                for (int i = 0; i &lt; PER_THREAD; i++)
                    grouped("PUT k 0 v&#92;n");
                return null;
            });
            for (var f : pool.invokeAll(tasks)) f.get();
        }
        double ms = (System.nanoTime() - start) / 1e6;
        System.out.printf(Locale.ROOT, "%-10s records=%d forces=%d lines=%d time=%.0f ms%n",
                fair ? "fair io" : "unfair io", THREADS * PER_THREAD, forces,
                Files.readAllLines(file).size(), ms);
        ch.close();
        Files.delete(file);
    }
    public static void main(String[] args) throws Exception {
        for (int r = 1; r &lt;= 3; r++) {
            System.out.println("run " + r);
            run(false);
            run(true);
        }
    }
}</code></pre>
<div class="out">run 1
unfair io  records=1600 forces=1555 lines=1600 time=7361 ms
fair io    records=1600 forces=52 lines=1600 time=327 ms
run 2
unfair io  records=1600 forces=1486 lines=1600 time=7442 ms
fair io    records=1600 forces=52 lines=1600 time=286 ms
run 3
unfair io  records=1600 forces=1529 lines=1600 time=8202 ms
fair io    records=1600 forces=51 lines=1600 time=261 ms</div>
<p>Forces drop from about 1500 to about 50, and the experiment goes from seconds to a few hundred milliseconds. The hypothesis fits. But <strong>do not patch the server and boast yet</strong>. Change that one line in a copy of the real server and measure A/B (two builds, same load, alternating), 5 runs each:</p>
<pre><code class="language-java">String src = Files.readString(Path.of(DIR + "CtCache.java"));
String old = "io = new ReentrantLock();";
...
Files.writeString(fairDir.resolve("CtCache.java"), src.replace(old, "io = new ReentrantLock(true);"));</code></pre>
<div class="out">unfair io lock (8000 req/s planned, fsync=always)
  req/s median=7948.00 min=7921.00 max=7952.00
  p50   median=0.27 min=0.24 max=3.04
  p99   median=24.88 min=18.57 max=154.75
fair io lock (8000 req/s planned, fsync=always)
  req/s median=7936.00 min=7926.00 max=7953.00
  p50   median=1.10 min=0.21 max=2.93
  p99   median=30.06 min=15.86 max=105.80</div>
<p>On the real server the two min–max ranges overlap and the fair lock's medians are even higher. <strong>There is no evidence it is better</strong>, so nothing changes. Why does a fair lock help so much in the experiment and show no clear gain on the server? <strong>Hypothesis, not verified</strong>: commands reach the server on a planned schedule instead of back to back, and the non-fair lock already batches to some degree there, so fairness has little left to improve. Note the two measurements used different loads: batching was measured at 2000 req/s, the fair comparison at 8000 req/s, and batch size at 8000 was not measured. The <code>ReentrantLock</code> Javadoc also warns that fair locks may give lower overall throughput (often much slower).</p>
<table><thead><tr><th>Measurement</th><th>How threads write</th><th>Result with the non-fair lock</th><th>Which question it answers</th></tr></thead><tbody>
<tr><td>JFR on the real server (lesson 14.2)</td><td>32 connections, 2000 req/s planned, 80% GET</td><td>4349 records / 2230 batches ≈ 1.95; largest 12</td><td>How much my server batches</td></tr>
<tr><td>Tight loop (this lesson)</td><td>32 threads writing back to back, no pause</td><td>about 1500 forces / 1600 records</td><td>Whether a non-fair lock can destroy batching</td></tr>
</tbody></table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Observe</div><div class="lz-nsub">in the tight loop: forces almost equal to records</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hypothesise</div><div class="lz-nsub">the non-fair lock allows barging</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Small experiment</div><div class="lz-nsub">change one variable: fair, forces drop sharply</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Try on the real system</div><div class="lz-nsub">no clear gain ⇒ keep it, record it as a limit</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a micro benchmark is many times faster, so patch production at once.</strong> A small experiment only answers "does the mechanism exist". It does not answer "does my system benefit". Always re-measure the whole system before claiming the win.</p></div>

<h3>9. Putting it on your CV</h3>
<p>CV readers skim and then question exactly what you wrote. Each line should be: <strong>what you did → how you checked it → a number or a decision</strong>.</p>
<pre><code class="language-text">BEFORE
- Built a high-performance cache like Redis using Java multithreading.

AFTER
CTCache - key-value cache server in plain Java 21 (personal project)
- Implemented a TCP protocol, LRU + TTL, and an append-only file with snapshot recovery; black-box checker: 17/17 + 4/4 after restart.
- Measured 5 runs per setting: p99 9.94 ms (fsync=always) vs 0.48 ms (everysec), median, 2000 req/s planned, loopback.
- In an isolated tight-loop experiment a non-fair lock barely batched (about 1500 forces for 1600 records;
  about 50 with a fair lock); on the real server a fair lock showed no clear gain, so I kept the default.</code></pre>
<p>The "before" line has three dead spots: "high-performance" (compared with what?), "like Redis" (invites deep Redis questions), "multithreading" (no decision). The "after" version even says what was <em>rejected</em>. Do not write "17/17" unless you ran the checker on your own code.</p>
<p>Before sending, audit it with <code>ClaimCheck.java</code>: every CV number must be findable in an evidence file. It reads <code>05-bang-so.txt</code> (section 4) and <code>07-crash.txt</code> (section 2). The evidence strings below are the authoring machine's numbers; replace them with yours or you will get <code>NO PROOF</code>.</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Every number you put in a CV or report must be findable in an evidence file. */
class ClaimCheck {
    record Claim(String text, String file, String evidence) { }

    public static void main(String[] args) throws Exception {
        Path dir = Path.of(System.getProperty("dir", ""));
        var claims = List.of(
            new Claim("32 connections, 2000 req/s planned", "05-bang-so.txt", "planned=2000 req/s"),
            new Claim("p99 under 1 ms with fsync=everysec", "05-bang-so.txt", "p99   0.48"),
            new Claim("survives kill -9", "07-crash.txt", "GET n -&gt; VALUE 2"),
            new Claim("handles 100000 req/s", "05-bang-so.txt", "planned=100000"));
        for (var c : claims) {
            Path f = dir.resolve(c.file());
            boolean ok = Files.exists(f) &amp;&amp; Files.readString(f).contains(c.evidence());
            System.out.println((ok ? "OK      " : "NO PROOF") + " | " + c.text() + " &lt;- " + c.file());
        }
    }
}</code></pre>
<div class="out">OK       | 32 connections, 2000 req/s planned &lt;- 05-bang-so.txt
OK       | p99 under 1 ms with fsync=everysec &lt;- 05-bang-so.txt
OK       | survives kill -9 &lt;- 07-crash.txt
NO PROOF | handles 100000 req/s &lt;- 05-bang-so.txt</div>
<div class="callout warn"><p>This tool only finds strings; it <strong>does not understand them</strong>. "p99 under 1 ms" passes because the median is 0.48, yet the same table had a run at 6.69 ms. The honest sentence is "median p99 of 5 runs: 0.48 ms".</p></div>

<h3>10. Telling it as a story: 30 seconds, 2 minutes, 10 minutes</h3>
<pre><code class="language-text">30-second pitch (say it aloud, then record yourself)
"I built CTCache, a key-value cache server in plain Java 21. Clients talk to it over TCP.
It supports LRU, TTL and recovery from disk. The most interesting part was durability:
forcing every write to disk raised my p99 from under 1 ms to about 10 ms, so I made it
a setting and documented what each choice can lose."</code></pre>
<p>The figures are medians from this lesson's run; replace them with yours. Practise the pitch in your first language too, so you can switch if the interviewer does.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">30 seconds</span><span class="lz-t">What it is + one hook</span><span class="lz-d">Lets the listener pick the next question.</span></div>
<div class="lz-step"><span class="lz-k">2 minutes</span><span class="lz-t">One STAR story</span><span class="lz-d">The batching story: server figures, tight-loop experiment, hypothesis, re-measurement, decision not to change.</span></div>
<div class="lz-step"><span class="lz-k">10 minutes</span><span class="lz-t">Whiteboard</span><span class="lz-d">Four layers, the path of SET, three trade-offs, limits.</span></div>
</div>
<p>Draw the path of a SET without looking at code: read a full line → check syntax → lock the shard → change memory and append to the journal buffer → unlock the shard → wait for the journal write (and force if always) → reply OK. Rehearse a whole round with the script in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">lesson 13.5</a>.</p>

<h3>11. Questions panels often ask</h3>
<table><thead><tr><th>Question</th><th>What the answer must contain</th></tr></thead><tbody>
<tr><td>Why not just use Redis?</td><td>At work, use Redis. This project is for understanding internals; name what Redis has and you lack (replication, many data types).</td></tr>
<tr><td>ConcurrentHashMap exists, why LinkedHashMap plus a lock?</td><td>Exact LRU needs one shared access order, which CHM does not keep.</td></tr>
<tr><td>A client sends half a line and goes silent?</td><td>Bytes are read up to the newline, with a length limit and an idle timeout. A client dripping one byte at a time can still hold a slot: a known limit.</td></tr>
<tr><td>The server hangs. What do you do?</td><td>Take a thread dump with <code>jcmd &lt;pid&gt; Thread.dump_to_file threads.txt</code> (shows virtual threads; the file path is required), record JFR, read before restarting.</td></tr>
<tr><td>What did you write yourself, what did you copy or get from AI?</td><td>Be honest, then prove it by explaining or changing a piece live.</td></tr>
<tr><td>What would you change next time?</td><td>One concrete thing, with the measurement that would justify it.</td></tr>
</tbody></table>
<p><strong>When you do not know:</strong> "I have not measured that. My guess is …, because …; to check I would …". Three parts: admit, reason, verify.</p>
<p>Picked another topic (job queue, rate limiter, chat, log analyser)? Keep the report frame; replace the three trade-offs with three of your own decisions, each with a measurement.</p>

<h3>How teams do it at work</h3>
<ul>
<li><strong>ADR</strong> (architecture decision record): context, options, choice, consequences. Rejected options such as "fair lock" are recorded with numbers so nobody retries blindly.</li>
<li><strong>Performance review:</strong> a pull request saying "faster" must include before, after, how to rerun, and the number of runs.</li>
<li><strong>Observation:</strong> production watches p99, error rate and connection count; JFR and thread dumps are the incident tools.</li>
<li><strong>After incidents:</strong> a blameless postmortem: what happened, why, how to prevent it.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 · (Fresher) "Why do you report p99 and not the mean?"</strong> Model answer: the mean blends fast and slow groups into a number nobody may experience; p99 shows the tail users suffer. Follow-up "why": "Why not the max?" — it depends on a single sample and swings widely; show it alongside, not alone. Common mistake: "p99 is the average of 99% of requests".</p>
<p><strong>2 · (1–2 years) "How many runs, and how did you warm up?"</strong> Model answer: warm up and discard, measure 5 times, report median and range. Follow-up: "Why does the JVM need warm-up?" — code is interpreted at first and hot parts are JIT-compiled later. Common mistake: keeping the best run.</p>
<p><strong>3 · (1–2 years) "How does your load generator send requests?"</strong> Model answer: each request has a planned send time and latency is measured from it, so queueing behind a slow reply counts. Follow-up: "What goes wrong if you time from the actual send?" — waiting is hidden, known as coordinated omission. Common mistake: not knowing what your own generator does.</p>
<p><strong>4 · (3–4 years) "How much does your group commit batch? How do you know?"</strong> Model answer: "On the server I count with the JFR event <code>ctcache.Batch</code>: 4349 records in 2230 batches, about 1.95 on average, largest 12, at 2000 req/s planned, 32 connections, <code>fsync=always</code>. I also ran an isolated experiment: with 32 threads writing non-stop, a non-fair lock barely batched (about 1500 forces for 1600 records) and a fair lock needed about 50." Follow-up: "So why not make it fair?" — tried on the real server at 8000 req/s, no clear gain, so I kept the default; for the reason I only have a hypothesis. Another direction: a single writer thread fed by a queue (not measured). Common mistake: "I implemented group commit, so it batches", or answering about the server with the numbers of a micro experiment.</p>
<p><strong>5 · (3–4 years) "At 10× load, what breaks first?"</strong> Model answer: not measured, so give ordered hypotheses (disk under always, then the connection limit, then the store lock) and the check: raise load in steps, watch p99 and JFR. Follow-up: "Why in steps?" — to find the knee where latency shoots up before errors appear. Common mistake: "add machines" before knowing the bottleneck.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>EnvCard</code> on your machine and paste the result into the "Evidence" section of your report.</li>
<li>Run <code>FairIo</code>, then set <code>THREADS = 1</code> and run again. Guess first: can anything still be batched?</li>
<li>In <code>ShardedLru</code>, change <code>KEY_SPACE * u * u * u</code> to <code>KEY_SPACE * u</code> (uniform keys). Explain why the hit ratio falls to about capacity divided by key count.</li>
<li>Add one claim you have not measured to <code>ClaimCheck</code>.</li>
<li>Write the one-page report and record the 30-second pitch.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>forces=50 lines=50</code> on both lines of each round (a single thread has nobody to share with); step 3 prints a hit ratio around 5%; step 4 prints a line starting with <code>NO PROOF</code>; the report fits one page and every number has an evidence file.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Evidence</span><span class="v">Something others can open or rerun to check a claim.</span></div>
<div class="kv"><span class="k">Percentile p99</span><span class="v">99% of samples are at or below this value.</span></div>
<div class="kv"><span class="k">Trade-off</span><span class="v">Gaining one benefit by paying with another.</span></div>
<div class="kv"><span class="k">Group commit</span><span class="v">One force for many waiting records.</span></div>
<div class="kv"><span class="k">Fair lock</span><span class="v">A lock that favours the longest-waiting thread.</span></div>
<div class="kv"><span class="k">Hit ratio</span><span class="v">Share of GETs that find data in the cache.</span></div>
<div class="kv"><span class="k">ADR</span><span class="v">Records what was chosen, what was rejected, and why.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every claim needs evidence, measurement conditions and a limit.</li>
<li>Report the median of several runs with the range; a mean or a single run misleads easily.</li>
<li>Three trade-offs: durability vs latency, exact LRU vs shards, virtual threads vs Selector; where unmeasured, say so.</li>
<li>A small experiment proves a mechanism; only a whole-system measurement proves a benefit.</li>
<li>A CV line holds the work, the check, and a number or decision.</li>
<li>When you do not know: admit, reason, verify.</li>
</ul>
<a class="link-card" href="https://wiki.postgresql.org/wiki/Fsync_Errors" target="_blank" rel="noopener"><span class="lc-ico">🐘</span><span class="lc-body"><span class="lc-title">PostgreSQL wiki — Fsync Errors</span><span class="lc-sub">The 2018 fsyncgate: why a failed fsync must not be retried and treated as done.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html" target="_blank" rel="noopener"><span class="lc-ico">🔒</span><span class="lc-body"><span class="lc-title">Javadoc 21 — ReentrantLock</span><span class="lc-sub">Read the part about the fairness parameter and its price.</span></span></a>
<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">OpenJDK JMH</span><span class="lc-sub">Proper micro-benchmarking when you need a conclusion about a piece of code.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.3 · Bảo vệ CTCache</span>
<h2>Bảo vệ một dự án là chứng minh từng câu mình nói bằng một thứ người khác kiểm được</h2>
<p class="lead">Máy chủ của bạn đã chạy (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">bài 14.2</a>) và đã có rubric (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">bài 14.1</a>). Bài này trả lời: viết báo cáo một trang thế nào, đọc bảng số đo ra sao, nói ba đánh đổi thế nào, ghi CV và trả lời hội đồng thế nào để không bị một câu "vì sao" làm sập.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Phỏng vấn IT 1.2 — Viết dự án trong CV</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 — Câu chuyện STAR</a>: dòng dự án nên có vai trò, quyết định, sự cố, kết quả; STAR là Tình huống – Nhiệm vụ – Hành động – Kết quả, kể phần "em" làm. Bài này không giảng lại hai khung đó, mà đi vào phần riêng của một dự án Java hệ thống: bằng chứng số đo, đánh đổi và câu hỏi đào sâu.</p></div>

<h3>1. Bảo vệ là gì: câu nói, bằng chứng, giới hạn</h3>
<p>Buổi bảo vệ (defense) giống phiên toà nhỏ. "Máy chủ của em bền, nhanh" chỉ là lời khai. Hội đồng hoặc người phỏng vấn cần <strong>bằng chứng</strong> (evidence — thứ người khác mở ra kiểm được: tệp output, lệnh chạy lại, test) và cần biết lời đó <strong>đúng tới đâu</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Câu nói (claim)</span><span class="lz-d">"kill -9 ngay sau OK không mất dữ liệu khi fsync=always".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Chương trình phá thử và tệp output của nó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điều kiện</span><span class="lz-d">Máy nào, tải nào, cấu hình nào, chạy mấy lần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giới hạn</span><span class="lz-d">Điều chưa thử: ở đây là mất điện thật.</span></div>
</div>
<p>Bằng chứng cho câu trên là output của chương trình phá thử ở bài 14.2. Lệnh chạy và output nằm ở <strong>cuối mục 2</strong>, sau khi bạn đã tạo thư mục bảo vệ và chép mã vào.</p>
<p><strong>Nếu bạn không có bằng chứng thì sao?</strong> Bỏ câu đó, hoặc đổi thành "em chưa đo". Câu "em chưa đo, em sẽ đo bằng cách này" vẫn là một câu trả lời tốt. Một con số bịa bị hỏi lại hai lần là lộ.</p>

<h3>2. Chạy thử từng bước: thẻ môi trường</h3>
<p>Con số không kèm môi trường thì vô nghĩa, giống "em chạy 10 phút" mà không nói quãng đường. Tạo thư mục, chép mã bài 14.2 vào (đổi tên như dưới), rồi in <strong>thẻ môi trường</strong> (lưu đoạn mã dưới vào <code>EnvCard.java</code> trước khi chạy lệnh cuối):</p>
<pre><code class="language-bash">mkdir bao-ve &amp;&amp; cd bao-ve
cp ../ctcache/04-server.java CtCache.java    # bản máy chủ ở bài 14.2 / the server from lesson 14.2
cp ../ctcache/06-load.java   LoadGen.java    # máy đo tải ở bài 14.2 / the load generator from 14.2
java EnvCard.java</code></pre>
<pre><code class="language-java">import java.lang.management.ManagementFactory;

class EnvCard {
    public static void main(String[] args) {
        var rt = Runtime.getRuntime();
        System.out.println("java.version = " + System.getProperty("java.version"));
        System.out.println("os           = " + System.getProperty("os.name") + " " + System.getProperty("os.arch"));
        System.out.println("cpus         = " + rt.availableProcessors());
        System.out.println("max heap     = " + rt.maxMemory() / (1024 * 1024) + " MiB");
        ManagementFactory.getGarbageCollectorMXBeans()
                .forEach(g -&gt; System.out.println("gc           = " + g.getName()));
        System.out.println("jvm flags    = " + ManagementFactory.getRuntimeMXBean().getInputArguments());
    }
}</code></pre>
<div class="out">java.version = 21.0.9
os           = Mac OS X aarch64
cpus         = 10
max heap     = 8192 MiB
gc           = G1 Young Generation
gc           = G1 Concurrent GC
gc           = G1 Old Generation
jvm flags    = [--add-modules=ALL-DEFAULT]</div>
<p>Dòng <code>--add-modules=ALL-DEFAULT</code> xuất hiện do cách chạy tệp đơn <code>java Ten.java</code>, không phải cờ mình đặt. <code>max heap</code> là trần heap JVM tự chọn trên máy này. Mọi số trong bài đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi); máy bạn sẽ khác.</p>
<p><strong>Bằng chứng đầu tiên: phá thử.</strong> Vẫn trong thư mục <code>bao-ve</code>, chạy chương trình phá của bài 14.2 trên bản sao máy chủ. Dưới đây là lệnh và đoạn đầu của <code>07-crash.txt</code> (kịch bản 1 và 2):</p>
<pre><code class="language-bash">cp ../ctcache/07-crash.java CrashTest.java
# trong CrashTest.java đổi / in CrashTest.java replace: "04-server.java" -&gt; "CtCache.java"
java CrashTest.java &gt; 07-crash.txt</code></pre>
<div class="out">1) kill -9 right after OK
  server: recovered snapshot=0 log=0 cutBytes=0
  SET a 1 -&gt; OK
  INCR n -&gt; INT 1
  SAVE -&gt; OK
  INCR n -&gt; INT 2
  SET b 2 -&gt; OK
  server: recovered snapshot=2 log=2 cutBytes=0
  GET a -&gt; VALUE 1
  GET n -&gt; VALUE 2
  GET b -&gt; VALUE 2</div>
<p>Đọc cho đúng: phần này chứng minh dữ liệu sống sót khi <em>tiến trình</em> bị giết. Nó không chứng minh gì về mất điện, vì khi giết tiến trình thì hệ điều hành vẫn còn sống và vẫn giữ dữ liệu đã nhận.</p>

<h3>3. Báo cáo kỹ thuật một trang</h3>
<p>Một trang buộc bạn chọn điều quan trọng, như tờ tóm tắt bệnh án: bác sĩ khác đọc một phút là nắm được. Thứ tự đi từ "làm gì" tới "tin được không" rồi "còn thiếu gì".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Bài toán và phạm vi</span><span class="lz-v">Làm gì, và cố ý KHÔNG làm gì</span></div>
<div class="lz-layer"><span class="lz-k">2. Kiến trúc</span><span class="lz-v">Một dòng hoặc một hình: yêu cầu đi qua những tầng nào</span></div>
<div class="lz-layer"><span class="lz-k">3. Bằng chứng</span><span class="lz-v">Môi trường, tải, bảng số, kết quả phá thử</span></div>
<div class="lz-layer"><span class="lz-k">4. Đánh đổi</span><span class="lz-v">Ba quyết định, mỗi quyết định có phương án đã bỏ</span></div>
<div class="lz-layer"><span class="lz-k">5. Giới hạn và bước sau</span><span class="lz-v">Tự nói trước khi bị hỏi</span></div>
</div>
<p>Mẫu điền sẵn bằng số của lần đo trong bài, riêng số gom mẻ lấy từ bản ghi JFR của bài 14.2 (viết tiếng Anh vì nhiều công ty đọc tiếng Anh; "range" là khoảng nhỏ nhất..lớn nhất, "loopback" là mạng nội bộ 127.0.0.1, "torn record" là bản ghi bị cụt):</p>
<pre><code class="language-text"># CTCache — one-page report
## 1. Problem and scope
In-memory key-value server over TCP (GET SET DEL EXPIRE TTL INCR SAVE), TTL, LRU, disk recovery.
Not in scope: replication, authentication, TLS. Listens on 127.0.0.1 only.
## 2. Architecture
network (1 virtual thread per connection) -&gt; commands -&gt; store (LRU + TTL) -&gt; journal (AOF + snapshot)
## 3. Evidence
Machine: JDK 21.0.9, macOS arm64, 10 cores. Load generator on the SAME machine, loopback.
Load: 32 connections, 80% GET, 64-byte values, 5 runs of 4 s after warm-up.
planned 2000 req/s, fsync=everysec: median p50 0.29 ms, median p99 0.48 ms (range 0.43..6.69)
planned 2000 req/s, fsync=always:   median p50 0.28 ms, median p99 9.94 ms (range 9.39..10.55)
Crash drill: kill -9 right after OK, torn last record, damaged middle record.
## 4. Three trade-offs
durability vs latency | exact LRU vs shards | thread-per-connection vs Selector
## 5. Known limits and next step
no power-loss test; one lock for the whole store
group commit averaged about 2 records per batch at 2000 req/s (JFR, lesson 14.2: 4349 records
in 2230 batches); in a tight-loop test a barging lock barely batched (lesson 14.3)</code></pre>
<div class="callout warn"><p>Chép khung, <strong>đừng chép số</strong>. Số của bạn phải đến từ máy bạn và mã của bạn.</p></div>

<h3>4. Bảng số đo và cách đọc</h3>
<p>Bốn từ phải hiểu. <strong>Thông lượng</strong> (throughput): số yêu cầu xong mỗi giây. <strong>Độ trễ</strong> (latency): thời gian một yêu cầu phải chờ. <strong>p99</strong> (phân vị 99): 99% yêu cầu nhanh hơn hoặc bằng số này. <strong>Trung vị</strong> (median): giá trị đứng giữa khi xếp thứ tự. Cách đo đúng đã dạy ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>; ở đây học cách <em>đọc và trình bày</em>.</p>
<p>Trước hết, vì sao không báo cáo số trung bình. Đoạn sau dùng số <strong>bịa ra cho dễ tính tay</strong>: 970 yêu cầu mất 0,3 ms và 30 yêu cầu phải chờ đĩa 10 ms.</p>
<pre><code class="language-java">import java.util.*;

/** Made-up latencies, chosen so that you can check every result by hand. */
class ReadNumbers {
    public static void main(String[] args) {
        double[] ms = new double[1000];
        Arrays.fill(ms, 0, 970, 0.3);      // 970 fast requests
        Arrays.fill(ms, 970, 1000, 10.0);  //  30 requests waited for the disk
        double mean = Arrays.stream(ms).average().orElseThrow();
        System.out.printf(Locale.ROOT, "mean=%.3f p50=%.1f p95=%.1f p99=%.1f max=%.1f (ms)%n",
                mean, pct(ms, 50), pct(ms, 95), pct(ms, 99), pct(ms, 100));
        long near = Arrays.stream(ms).filter(v -&gt; Math.abs(v - mean) &lt; 0.2).count();
        System.out.println("requests within 0.2 ms of the mean: " + near);
    }
    static double pct(double[] sorted, int p) {   // nearest rank
        return sorted[(int) Math.ceil(p / 100.0 * sorted.length) - 1];
    }
}</code></pre>
<div class="out">mean=0.591 p50=0.3 p95=0.3 p99=10.0 max=10.0 (ms)
requests within 0.2 ms of the mean: 0</div>
<p>Trung bình 0,591 ms là một thời gian <em>không yêu cầu nào</em> gặp. p95 vẫn 0,3 vì nhóm chậm chỉ chiếm 3%; p99 mới thấy nhóm đó. Giống điểm trung bình của lớp không nói được có mấy bạn rớt.</p>
<p>Giờ đo thật. <code>ReportBench</code> khởi động máy chủ, làm nóng (warm-up — chạy trước và bỏ kết quả để JVM kịp biên dịch JIT, tức dịch mã nóng ra mã máy), rồi đo 5 lần cho mỗi cấu hình và in <strong>trung vị [nhỏ nhất..lớn nhất]</strong>:</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;
import java.util.regex.*;

/** Builds the report table by itself: 2 configurations x 5 runs, then median [min..max]. */
class ReportBench {
    static final String DIR = System.getProperty("dir", "");
    static final String BIN = System.getProperty("java.home") + "/bin/";
    static final String PORT = "18873";

    static String run(String... cmd) throws Exception {
        var p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(out);
        return out.strip();
    }
    static String load(int warmup, int seconds, int rate) throws Exception {
        return run(BIN + "java", "-cp", DIR + "build", "LoadGen", PORT, "32", "" + rate, "" + warmup, "" + seconds);
    }
    static double field(String line, String name) {
        var m = Pattern.compile(Pattern.quote(name) + "=([0-9.]+)").matcher(line);
        if (!m.find()) throw new IllegalStateException(line);
        return Double.parseDouble(m.group(1));
    }
    static String cell(List&lt;String&gt; runs, String name) {
        double[] v = runs.stream().mapToDouble(l -&gt; field(l, name)).sorted().toArray();
        return String.format(Locale.ROOT, "%.2f [%.2f..%.2f]", v[v.length / 2], v[0], v[v.length - 1]);
    }
    public static void main(String[] args) throws Exception {
        run(BIN + "javac", "-d", DIR + "build", DIR + "CtCache.java", DIR + "LoadGen.java");
        for (int rate : new int[] {2000, 8000}) {
            for (String fsync : List.of("always", "everysec")) {
                var p = new ProcessBuilder(BIN + "java", "-cp", DIR + "build", "CtCache", "--port", PORT,
                        "--data-dir", Files.createTempDirectory("rep").toString(), "--fsync", fsync)
                        .redirectErrorStream(true).start();
                var log = p.inputReader();
                for (String l; (l = log.readLine()) != null &amp;&amp; !l.contains("CTCache on"); ) { }
                Thread.ofPlatform().daemon().start(() -&gt; log.lines().forEach(l -&gt; { }));
                try {
                    load(3, 1, rate);                                   // warm-up, thrown away
                    var runs = new ArrayList&lt;String&gt;();
                    for (int r = 0; r &lt; 5; r++) runs.add(load(1, 4, rate));
                    System.out.println("planned=" + rate + " req/s fsync=" + fsync);
                    System.out.println("  req/s " + cell(runs, "req/s"));
                    System.out.println("  p50   " + cell(runs, "p50") + " ms");
                    System.out.println("  p99   " + cell(runs, "p99") + " ms");
                    System.out.println("  errors total " + (int) runs.stream().mapToDouble(l -&gt; field(l, "err")).sum());
                } finally { p.destroy(); p.waitFor(); }
            }
        }
    }
}</code></pre>
<pre><code class="language-bash">java ReportBench.java &gt; 05-bang-so.txt
cat 05-bang-so.txt</code></pre>
<div class="out">planned=2000 req/s fsync=always
  req/s 1993.00 [1992.00..1995.00]
  p50   0.28 [0.28..0.28] ms
  p99   9.94 [9.39..10.55] ms
  errors total 0
planned=2000 req/s fsync=everysec
  req/s 1996.00 [1995.00..1997.00]
  p50   0.29 [0.29..0.32] ms
  p99   0.48 [0.43..6.69] ms
  errors total 0
planned=8000 req/s fsync=always
  req/s 7946.00 [7755.00..7950.00]
  p50   0.28 [0.27..3.93] ms
  p99   20.76 [19.75..236.09] ms
  errors total 0
planned=8000 req/s fsync=everysec
  req/s 7977.00 [7975.00..7980.00]
  p50   0.10 [0.10..0.11] ms
  p99   0.26 [0.20..0.38] ms
  errors total 0</div>
<table><thead><tr><th>Câu hỏi khi đọc bảng</th><th>Trả lời từ lần đo này</th></tr></thead><tbody>
<tr><td>Máy chủ có theo kịp tải đặt ra không?</td><td>req/s trung vị sát mức đặt (2000 và 8000), lỗi 0. Đây KHÔNG phải thông lượng tối đa, vì ta không đẩy tới giới hạn.</td></tr>
<tr><td>fsync ảnh hưởng chỗ nào?</td><td>Ở 2000 req/s, p50 gần như bằng nhau, p99 khác hẳn: phần đuôi là các lệnh ghi chờ đĩa, còn 80% là GET không chờ đĩa.</td></tr>
<tr><td>Số có ổn định không?</td><td>Không phải lúc nào cũng. everysec ở 2000 req/s có một lần p99 6,69 ms; always ở 8000 req/s có lần p99 236,09 ms. Chỉ chạy một lần thì bạn có thể trúng đúng lần đó.</td></tr>
<tr><td>Vì sao p50 của everysec ở 8000 lại thấp hơn ở 2000?</td><td>Chưa kiểm chứng. Giả thuyết: luồng và CPU ít phải "ngủ rồi thức" hơn khi việc đến dày. Nói rõ đó là giả thuyết.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "server của em đạt 8000 request mỗi giây".</strong> 8000 là tải bạn <em>đặt</em> cho máy đo, không phải sức tối đa. Nói đúng: "ở tải đặt 8000 req/s nó theo kịp, p99 là …, đo trên loopback, máy đo tải chạy cùng máy". Máy đo chạy cùng máy còn giành CPU với máy chủ.</p></div>

<h3>5. Đánh đổi 1 — bền đến đâu, chậm đến đâu</h3>
<p><strong>Đánh đổi</strong> (trade-off): được cái này thì mất cái kia. Nói đủ bốn ý: đã chọn gì, bỏ gì, giá phải trả (có số), khi nào đổi ý. <code>fsync</code> là lệnh bảo hệ điều hành đẩy dữ liệu từ bộ nhớ đệm xuống thiết bị; trong Java là <code>FileChannel.force</code>. Giống gửi thư bảo đảm: chắc hơn, nhưng phải đứng chờ ký nhận.</p>
<table><thead><tr><th>--fsync</th><th>Trả OK khi</th><th>kill -9</th><th>Mất điện</th></tr></thead><tbody>
<tr><td>always</td><td>đã force</td><td>giữ được lệnh đã OK</td><td>trông cậy vào thiết bị thực hiện đúng force (chưa thử)</td></tr>
<tr><td>everysec</td><td>đã write xuống hệ điều hành</td><td>giữ được</td><td>có thể mất phần chưa force (bộ hẹn giờ force mỗi giây)</td></tr>
<tr><td>no</td><td>đã write</td><td>giữ được</td><td>mất bao nhiêu tuỳ hệ điều hành</td></tr>
</tbody></table>
<p><strong>Chuyện thật — "fsyncgate" 2018.</strong> Lập trình viên PostgreSQL phát hiện: trên một số hệ điều hành, sau khi <code>fsync</code> báo lỗi, dữ liệu trong đệm có thể bị bỏ, và gọi lại <code>fsync</code> lại báo thành công. PostgreSQL 12 đổi sang dừng khẩn cấp (PANIC) khi fsync lỗi, và vá ngược cho các bản cũ (nguồn: PostgreSQL wiki, link cuối bài). Bài học cho CTCache: sau một lần ghi hỏng, <code>Journal</code> giữ cờ <code>broken</code> và từ chối ghi tiếp, không "thử lại rồi nói OK". Đây là câu rất đáng kể khi bảo vệ.</p>

<h3>6. Đánh đổi 2 — một khoá LRU chính xác hay nhiều mảnh</h3>
<p><strong>LRU</strong> (least recently used — bỏ mục lâu không dùng nhất) chính xác cần một danh sách thứ tự chung, nên GET cũng phải giữ khoá (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">bài 14.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">bài 3.3</a>). Chia mảnh (sharding) là chia dãy tủ thành nhiều khu, mỗi khu một chìa: ít xếp hàng hơn, nhưng mỗi khu tự đuổi mục cũ của khu mình, không biết khu bên cạnh còn mục cũ hơn. Câu hỏi: mất bao nhiêu độ chính xác? Đo <strong>tỉ lệ trúng</strong> (hit ratio — phần GET tìm thấy), một luồng, hạt giống cố định nên chạy lại ra đúng số này:</p>
<pre><code class="language-java">import java.util.*;

/** What does sharding an LRU cost in accuracy? Single thread, fixed seed: same result every run. */
class ShardedLru {
    static final int CAPACITY = 1000, KEY_SPACE = 20_000, OPS = 2_000_000;

    static class Lru extends LinkedHashMap&lt;String, Boolean&gt; {
        final int cap;
        Lru(int cap) { super(16, 0.75f, true); this.cap = cap; }
        @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Boolean&gt; e) { return size() &gt; cap; }
    }

    static double hitRatio(int shards) {
        var maps = new Lru[shards];
        for (int i = 0; i &lt; shards; i++) maps[i] = new Lru(CAPACITY / shards);
        var random = new Random(42);
        long hits = 0;
        for (int i = 0; i &lt; OPS; i++) {
            double u = random.nextDouble();
            String key = "k" + (int) (KEY_SPACE * u * u * u);   // small numbers are "hot"
            int h = key.hashCode();
            Lru m = maps[Math.floorMod(h ^ (h &gt;&gt;&gt; 16), shards)];
            if (m.get(key) != null) hits++;
            else m.put(key, true);                              // miss: load it into the cache
        }
        return 100.0 * hits / OPS;
    }

    public static void main(String[] args) {
        System.out.println("capacity=" + CAPACITY + " keys=" + KEY_SPACE + " ops=" + OPS);
        for (int shards : new int[] {1, 4, 20, 100, 500})
            System.out.printf(Locale.ROOT, "shards=%-3d per-shard=%-4d hit ratio=%.2f%%%n",
                    shards, CAPACITY / shards, hitRatio(shards));
    }
}</code></pre>
<div class="out">capacity=1000 keys=20000 ops=2000000
shards=1   per-shard=1000 hit ratio=22.95%
shards=4   per-shard=250  hit ratio=22.95%
shards=20  per-shard=50   hit ratio=22.91%
shards=100 per-shard=10   hit ratio=22.84%
shards=500 per-shard=2    hit ratio=22.01%</div>
<p>Với bộ khoá giả lập này (khoá lệch: vài khoá rất "nóng"), 4 mảnh cho cùng con số làm tròn như 1 mảnh; chỉ khi mỗi mảnh còn 2 chỗ mới tụt thấy rõ. Kết luận chỉ đúng cho kiểu tải này. Còn lợi về tốc độ? Đo thử 10 luồng GET trong bộ nhớ:</p>
<pre><code class="language-java">                    for (int i = 0; i &lt; ops; i++) {
                        String k = keys[random.nextInt(keys.length)];
                        Shard x = s[Math.floorMod(k.hashCode(), shards)];
                        x.lock().lock();                      // GET moves the node: a write
                        try { if (x.map().get(k) != null) found++; }
                        finally { x.lock().unlock(); }
                    }</code></pre>
<div class="out">shards=1  million GET/s: median=7.8 min=7.7 max=8.4
shards=16 million GET/s: median=8.4 min=8.1 max=8.5</div>
<p>Một lần chạy chương trình (5 vòng mỗi cấu hình): 16 mảnh nhỉnh hơn một chút, khoảng min–max sát nhau. Và mức hàng triệu GET mỗi giây cao hơn rất xa tải 8000 req/s đã đo qua mạng. Câu bảo vệ: "ở tải em đo, chưa có dấu hiệu khoá của kho là nút thắt, nên em giữ 1 mảnh cho LRU chính xác; có <code>--shards</code> để đổi khi số đo bảo cần".</p>
<p>Chương trình trên chỉ là thước thô. Muốn kết luận chắc về tốc độ thì dùng <strong>JMH</strong> (bộ đo vi mô của OpenJDK). Mã minh hoạ (đoạn này cần JMH — không chạy ở đây):</p>
<pre><code class="language-java">// JMH (github.com/openjdk/jmh) — minh hoạ / illustration only
@BenchmarkMode(Mode.Throughput)
@Warmup(iterations = 5) @Measurement(iterations = 5) @Fork(3)
@Threads(10)
@State(Scope.Benchmark)
public class ShardBench {
    @Param({"1", "16"}) int shards;
    Store store;

    @Setup public void fill() { store = new Store(shards); }

    @Benchmark public String get() {
        return store.get("k" + ThreadLocalRandom.current().nextInt(10_000));
    }
}</code></pre>

<h3>7. Đánh đổi 3 — một virtual thread mỗi kết nối hay Selector</h3>
<p><strong>Virtual thread</strong> (luồng ảo, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>) rẻ, nên mỗi khách một "nhân viên riêng", mã đọc từ trên xuống. <strong>Selector</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>) là một nhân viên trông nhiều bàn, bàn nào giơ tay thì tới: ít luồng, nhưng bạn tự giữ trạng thái đọc dở, ghi dở. Người làm Node.js sẽ thấy Selector gần với event loop; virtual thread cho bạn viết kiểu "tuần tự" mà JVM lo việc tạm ngừng.</p>
<table><thead><tr><th></th><th>Virtual thread (đã chọn)</th><th>Selector</th></tr></thead><tbody>
<tr><td>Độ khó mã</td><td>thấp</td><td>cao hơn: tự ghép dòng, tự quản đệm ghi</td></tr>
<tr><td>Cần giới hạn gì</td><td>số kết nối (<code>--max-clients</code>), vì mỗi kết nối vẫn tốn socket và bộ nhớ</td><td>số kết nối và kích cỡ đệm</td></tr>
<tr><td>Bẫy riêng</td><td>JDK 21: chặn khi đang trong <code>synchronized</code> sẽ ghim luồng chở (JDK 24, JEP 491, đã gỡ)</td><td>một việc chậm làm đứng cả vòng lặp</td></tr>
<tr><td>Em đã đo?</td><td colspan="2">Chưa so hai bản dưới cùng tải ⇒ <strong>không được nói cái nào nhanh hơn</strong></td></tr>
</tbody></table>
<p>Đánh đổi này chủ yếu bằng lý lẽ (đơn giản, dễ đúng), và bạn phải nói thật như vậy.</p>

<h3>8. Câu chuyện đắt nhất: group commit gom được bao nhiêu thật?</h3>
<p><strong>Gom mẻ</strong> (group commit): nhiều lệnh đang chờ thì force một lần cho cả nhóm, như xe buýt đón cả bến rồi mới chạy. Bài 14.2 cài như vậy, và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">đã đo trên máy chủ thật</a> bằng sự kiện JFR <code>ctcache.Batch</code> (mỗi lần ghi một mẻ phát một sự kiện): <strong>4349 bản ghi trong 2230 mẻ, mẻ lớn nhất 12</strong> (32 kết nối, tải đặt 2000 req/s, <code>fsync=always</code>). Tức máy chủ <strong>có gom</strong>, ở mức vừa phải: 4349 / 2230 ≈ 1,95 bản ghi mỗi mẻ. Đây là trung bình, nó không cho biết bao nhiêu mẻ chỉ có một bản ghi.</p>
<p>Khi chuẩn bị bảo vệ, ta hỏi thêm: nếu các luồng ghi <em>liên tục không nghỉ</em> thì cơ chế này gom được không? Đây là <strong>thí nghiệm vòng lặp chặt</strong> (tight loop), tách riêng khỏi máy chủ: 32 luồng, mỗi luồng ghi 50 bản ghi nối đuôi nhau, đếm số lần force.</p>
<pre><code class="language-java">    static void grouped(String record) throws Exception {    // one force per batch
        long seq;
        buffer.lock();
        try { pending.append(record); seq = ++appended; }
        finally { buffer.unlock(); }
        io.lock();
        try {
            if (written &gt;= seq) return;                      // somebody forced it for us
            String batch;
            long last;
            buffer.lock();
            try { batch = pending.toString(); pending = new StringBuilder(); last = appended; }
            finally { buffer.unlock(); }
            write(batch);
            ch.force(false);
            forces++;
            written = last;
        } finally { io.unlock(); }
    }</code></pre>
<div class="out">run 1
one-by-one records=1600 forces=1600 lines=1600 time=7897 ms
grouped    records=1600 forces=1548 lines=1600 time=7049 ms
run 2
one-by-one records=1600 forces=1600 lines=1600 time=7262 ms
grouped    records=1600 forces=1542 lines=1600 time=7308 ms
run 3
one-by-one records=1600 forces=1600 lines=1600 time=7399 ms
grouped    records=1600 forces=1565 lines=1600 time=7041 ms</div>
<p>Trong thí nghiệm này, bản "gom mẻ" vẫn force khoảng 1500 lần cho 1600 bản ghi: gần như không gom. Kết luận đó <strong>chỉ đúng cho vòng lặp chặt này</strong>, không phải cho máy chủ (số JFR ở trên cho thấy máy chủ có gom). <strong>Giả thuyết</strong>: khoá <code>io</code> mặc định là <em>không công bằng</em> (non-fair). Luồng vừa nhả khoá quay lại ngay và chộp trước luồng đang xếp hàng còn đang thức dậy; mỗi lần như vậy mẻ chỉ có một bản ghi.</p>
<p><strong>Bên trong JDK:</strong> khác biệt nằm đúng ở lần thử đầu tiên (<code>ReentrantLock.java</code>, rút gọn):</p>
<pre><code class="language-java">// JDK 21 — java/util/concurrent/locks/ReentrantLock.java
static final class NonfairSync extends Sync {
    final boolean initialTryLock() {
        Thread current = Thread.currentThread();
        if (compareAndSetState(0, 1)) { // first attempt is unguarded
        ...
static final class FairSync extends Sync {
    final boolean initialTryLock() {
        ...
        if (c == 0) {
            if (!hasQueuedThreads() &amp;&amp; compareAndSetState(0, 1)) {</code></pre>
<p><code>NonfairSync</code> thử CAS (compare-and-set — so rồi đổi trong một bước nguyên tử) ngay, không hỏi hàng đợi. <code>FairSync</code> hỏi <code>hasQueuedThreads()</code> trước. Cơ chế hàng đợi bên dưới là AQS, xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">bài 8.4</a>. Kiểm giả thuyết: chỉ đổi <code>new ReentrantLock(fair)</code> (tệp <code>FairIo.java</code>, mã đầy đủ):</p>
<pre><code class="language-java">import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;
import static java.nio.file.StandardOpenOption.*;

/** Same code as 04, plus one experiment: is the io lock handed over in queue order? */
class FairIo {
    static final int THREADS = 32, PER_THREAD = 50;
    static final ReentrantLock buffer = new ReentrantLock();
    static ReentrantLock io;
    static StringBuilder pending = new StringBuilder();
    static long appended, written;
    static int forces;
    static FileChannel ch;

    static void write(String s) throws Exception {
        ByteBuffer b = StandardCharsets.UTF_8.encode(s);
        while (b.hasRemaining()) ch.write(b);
    }
    static void grouped(String record) throws Exception {    // one force per batch
        long seq;
        buffer.lock();
        try { pending.append(record); seq = ++appended; }
        finally { buffer.unlock(); }
        io.lock();
        try {
            if (written &gt;= seq) return;                      // somebody forced it for us
            String batch;
            long last;
            buffer.lock();
            try { batch = pending.toString(); pending = new StringBuilder(); last = appended; }
            finally { buffer.unlock(); }
            write(batch);
            ch.force(false);
            forces++;
            written = last;
        } finally { io.unlock(); }
    }

    static void run(boolean fair) throws Exception {
        io = new ReentrantLock(fair);
        Path file = Files.createTempFile("aof", ".log");
        ch = FileChannel.open(file, WRITE, APPEND);
        pending = new StringBuilder();
        appended = written = 0;
        forces = 0;
        long start = System.nanoTime();
        try (var pool = Executors.newFixedThreadPool(THREADS)) {
            var tasks = new ArrayList&lt;Callable&lt;Void&gt;&gt;();
            for (int t = 0; t &lt; THREADS; t++) tasks.add(() -&gt; {
                for (int i = 0; i &lt; PER_THREAD; i++)
                    grouped("PUT k 0 v&#92;n");
                return null;
            });
            for (var f : pool.invokeAll(tasks)) f.get();
        }
        double ms = (System.nanoTime() - start) / 1e6;
        System.out.printf(Locale.ROOT, "%-10s records=%d forces=%d lines=%d time=%.0f ms%n",
                fair ? "fair io" : "unfair io", THREADS * PER_THREAD, forces,
                Files.readAllLines(file).size(), ms);
        ch.close();
        Files.delete(file);
    }
    public static void main(String[] args) throws Exception {
        for (int r = 1; r &lt;= 3; r++) {
            System.out.println("run " + r);
            run(false);
            run(true);
        }
    }
}</code></pre>
<div class="out">run 1
unfair io  records=1600 forces=1555 lines=1600 time=7361 ms
fair io    records=1600 forces=52 lines=1600 time=327 ms
run 2
unfair io  records=1600 forces=1486 lines=1600 time=7442 ms
fair io    records=1600 forces=52 lines=1600 time=286 ms
run 3
unfair io  records=1600 forces=1529 lines=1600 time=8202 ms
fair io    records=1600 forces=51 lines=1600 time=261 ms</div>
<p>Số lần force từ khoảng 1500 xuống khoảng 50, thời gian của thí nghiệm giảm từ vài giây xuống vài trăm mili giây. Giả thuyết khớp. Nhưng <strong>khoan sửa máy chủ rồi khoe</strong>. Đổi đúng một dòng trên bản sao máy chủ thật, đo xen kẽ A/B (A/B: hai bản, cùng tải, luân phiên) mỗi bản 5 lần:</p>
<pre><code class="language-java">String src = Files.readString(Path.of(DIR + "CtCache.java"));
String old = "io = new ReentrantLock();";
...
Files.writeString(fairDir.resolve("CtCache.java"), src.replace(old, "io = new ReentrantLock(true);"));</code></pre>
<div class="out">unfair io lock (8000 req/s planned, fsync=always)
  req/s median=7948.00 min=7921.00 max=7952.00
  p50   median=0.27 min=0.24 max=3.04
  p99   median=24.88 min=18.57 max=154.75
fair io lock (8000 req/s planned, fsync=always)
  req/s median=7936.00 min=7926.00 max=7953.00
  p50   median=1.10 min=0.21 max=2.93
  p99   median=30.06 min=15.86 max=105.80</div>
<p>Trên máy chủ thật, hai khoảng min–max chồng lên nhau, trung vị của khoá công bằng còn cao hơn. <strong>Không có bằng chứng là nó tốt hơn</strong>, nên không đổi. Vì sao khoá fair giúp rất nhiều trong thí nghiệm mà không cho lợi ích rõ trên máy chủ? <strong>Giả thuyết, chưa kiểm</strong>: lệnh tới máy chủ theo nhịp đặt trước chứ không nối đuôi nhau, và khoá non-fair ở đó vốn đã gom được phần nào, nên fair không còn nhiều chỗ để cải thiện. Chú ý hai phép đo khác tải: số gom mẻ đo ở 2000 req/s, còn so fair đo ở 8000 req/s, và cỡ mẻ ở 8000 chưa đo. Javadoc của <code>ReentrantLock</code> cũng cảnh báo khoá công bằng có thể cho thông lượng tổng thấp hơn (nhiều khi chậm hơn nhiều).</p>
<table><thead><tr><th>Phép đo</th><th>Cách các luồng ghi</th><th>Kết quả với khoá non-fair</th><th>Trả lời được câu nào</th></tr></thead><tbody>
<tr><td>JFR máy chủ thật (bài 14.2)</td><td>32 kết nối, tải đặt 2000 req/s, 80% GET</td><td>4349 bản ghi / 2230 mẻ ≈ 1,95; lớn nhất 12</td><td>Máy chủ của tôi gom được bao nhiêu</td></tr>
<tr><td>Vòng lặp chặt (bài này)</td><td>32 luồng ghi nối đuôi, không nghỉ</td><td>khoảng 1500 lần force / 1600 bản ghi</td><td>Khoá non-fair có thể làm mất việc gom không</td></tr>
</tbody></table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát</div><div class="lz-nsub">trong vòng lặp chặt: force gần bằng số bản ghi</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giả thuyết</div><div class="lz-nsub">khoá không công bằng cho chen ngang</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thí nghiệm nhỏ</div><div class="lz-nsub">đổi một biến: fair, force giảm mạnh</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thử trên hệ thật</div><div class="lz-nsub">không thấy lợi rõ ⇒ giữ nguyên, ghi vào giới hạn</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy benchmark nhỏ nhanh gấp nhiều lần là sửa ngay mã thật.</strong> Thí nghiệm nhỏ chỉ trả lời "cơ chế có tồn tại không". Nó không trả lời "hệ của tôi có được lợi không". Luôn đo lại trên toàn hệ trước khi nhận công.</p></div>

<h3>9. Viết vào CV</h3>
<p>Người đọc CV lướt rất nhanh và hỏi lại đúng những gì bạn viết. Mỗi dòng nên là: <strong>làm gì → kiểm bằng gì → con số hoặc quyết định</strong>.</p>
<pre><code class="language-text">BEFORE
- Built a high-performance cache like Redis using Java multithreading.

AFTER
CTCache - key-value cache server in plain Java 21 (personal project)
- Implemented a TCP protocol, LRU + TTL, and an append-only file with snapshot recovery; black-box checker: 17/17 + 4/4 after restart.
- Measured 5 runs per setting: p99 9.94 ms (fsync=always) vs 0.48 ms (everysec), median, 2000 req/s planned, loopback.
- In an isolated tight-loop experiment a non-fair lock barely batched (about 1500 forces for 1600 records;
  about 50 with a fair lock); on the real server a fair lock showed no clear gain, so I kept the default.</code></pre>
<p>Bản "trước" có ba chỗ chết: "high-performance" (so với gì?), "like Redis" (mời hỏi sâu về Redis), "multithreading" (không nói quyết định nào). Bản "sau" nói được cả điều đã <em>bỏ</em>. Đừng ghi "17/17" nếu bạn chưa tự chạy bộ chấm trên mã của mình.</p>
<p>Trước khi nộp, cho máy soát bằng <code>ClaimCheck.java</code>: mỗi con số trong CV phải tìm thấy trong tệp bằng chứng. Nó đọc <code>05-bang-so.txt</code> (mục 4) và <code>07-crash.txt</code> (mục 2). Chuỗi bằng chứng bên dưới là số của máy soạn; hãy thay bằng số của bạn, không thì sẽ ra <code>NO PROOF</code>.</p>
<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

/** Every number you put in a CV or report must be findable in an evidence file. */
class ClaimCheck {
    record Claim(String text, String file, String evidence) { }

    public static void main(String[] args) throws Exception {
        Path dir = Path.of(System.getProperty("dir", ""));
        var claims = List.of(
            new Claim("32 connections, 2000 req/s planned", "05-bang-so.txt", "planned=2000 req/s"),
            new Claim("p99 under 1 ms with fsync=everysec", "05-bang-so.txt", "p99   0.48"),
            new Claim("survives kill -9", "07-crash.txt", "GET n -&gt; VALUE 2"),
            new Claim("handles 100000 req/s", "05-bang-so.txt", "planned=100000"));
        for (var c : claims) {
            Path f = dir.resolve(c.file());
            boolean ok = Files.exists(f) &amp;&amp; Files.readString(f).contains(c.evidence());
            System.out.println((ok ? "OK      " : "NO PROOF") + " | " + c.text() + " &lt;- " + c.file());
        }
    }
}</code></pre>
<div class="out">OK       | 32 connections, 2000 req/s planned &lt;- 05-bang-so.txt
OK       | p99 under 1 ms with fsync=everysec &lt;- 05-bang-so.txt
OK       | survives kill -9 &lt;- 07-crash.txt
NO PROOF | handles 100000 req/s &lt;- 05-bang-so.txt</div>
<div class="callout warn"><p>Công cụ này chỉ tìm chuỗi, <strong>không hiểu nghĩa</strong>. Dòng "p99 under 1 ms" được OK vì trung vị là 0,48, nhưng cùng bảng đó có một lần 6,69 ms. Câu đúng là "median p99 of 5 runs: 0.48 ms".</p></div>

<h3>10. Kể thành câu chuyện: 30 giây, 2 phút, 10 phút</h3>
<pre><code class="language-text">30-second pitch (say it aloud, then record yourself)
"I built CTCache, a key-value cache server in plain Java 21. Clients talk to it over TCP.
It supports LRU, TTL and recovery from disk. The most interesting part was durability:
forcing every write to disk raised my p99 from under 1 ms to about 10 ms, so I made it
a setting and documented what each choice can lose."</code></pre>
<p>Nghĩa: "Em làm CTCache, máy chủ cache khoá-giá trị bằng Java 21 thuần, nói chuyện qua TCP, có LRU, TTL và khôi phục từ đĩa. Phần thú vị nhất là độ bền: ép đĩa mỗi lần ghi làm p99 tăng từ dưới 1 ms lên khoảng 10 ms, nên em để thành cấu hình và ghi rõ mỗi lựa chọn có thể mất gì." (Số là trung vị của lần đo trong bài; thay bằng số của bạn.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">30 giây</span><span class="lz-t">Nó là gì + một điểm hay</span><span class="lz-d">Để người nghe chọn câu hỏi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">2 phút</span><span class="lz-t">Một câu chuyện STAR</span><span class="lz-d">Chuyện gom mẻ: số trên máy chủ, thí nghiệm vòng lặp, giả thuyết, đo lại, quyết định không đổi.</span></div>
<div class="lz-step"><span class="lz-k">10 phút</span><span class="lz-t">Vẽ bảng</span><span class="lz-d">Bốn tầng, đường đi của SET, ba đánh đổi, giới hạn.</span></div>
</div>
<p>Đường đi của một SET phải vẽ được không nhìn mã: đọc đủ dòng → kiểm cú pháp → khoá mảnh → sửa bộ nhớ và thêm bản ghi vào đệm nhật ký → nhả khoá mảnh → chờ ghi nhật ký (và force nếu always) → trả OK. Phỏng vấn thử cả vòng theo kịch bản ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">bài 13.5</a>.</p>

<h3>11. Câu hỏi hội đồng hay hỏi</h3>
<table><thead><tr><th>Câu hỏi</th><th>Ý phải có trong câu trả lời</th></tr></thead><tbody>
<tr><td>Sao không dùng Redis luôn?</td><td>Đi làm thì dùng Redis. Dự án này để hiểu bên trong; kể thứ Redis có mà em không có (sao chép, nhiều kiểu dữ liệu).</td></tr>
<tr><td>Sao có ConcurrentHashMap mà dùng LinkedHashMap + khoá?</td><td>LRU chính xác cần thứ tự truy cập chung; CHM không giữ thứ tự đó.</td></tr>
<tr><td>Khách gửi nửa dòng rồi im thì sao?</td><td>Đọc theo byte tới ký tự xuống dòng, có giới hạn độ dài và hạn chờ im lặng. Khách nhỏ giọt từng byte vẫn giữ được chỗ: giới hạn đã biết.</td></tr>
<tr><td>Máy chủ treo, em làm gì?</td><td>Lấy thread dump bằng <code>jcmd &lt;pid&gt; Thread.dump_to_file threads.txt</code> (thấy cả virtual thread; đường dẫn tệp là bắt buộc), ghi JFR, đọc trước khi khởi động lại.</td></tr>
<tr><td>Phần nào em tự làm, phần nào chép hoặc nhờ AI?</td><td>Nói thật, rồi chứng minh bằng cách giải thích hoặc sửa trực tiếp một đoạn.</td></tr>
<tr><td>Làm lại em đổi gì?</td><td>Một điều cụ thể, kèm cách đo để biết nó đáng.</td></tr>
</tbody></table>
<p><strong>Khi không biết:</strong> "Em chưa đo phần đó. Em đoán là …, vì …; để kiểm em sẽ …". Ba vế: nhận, suy luận, cách kiểm.</p>
<p>Chọn đề tài khác (hàng đợi việc, giới hạn tốc độ, chat, phân tích log)? Khung báo cáo giữ nguyên; thay ba đánh đổi bằng ba quyết định của bạn, mỗi quyết định có một phép đo.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>ADR</strong> (architecture decision record — biên bản quyết định kiến trúc): ghi bối cảnh, phương án, lựa chọn, hệ quả. Phương án bị bỏ như "khoá công bằng" cũng ghi lại kèm số, để người sau khỏi thử lại mù.</li>
<li><strong>Review hiệu năng:</strong> PR (pull request — yêu cầu gộp mã) nói "nhanh hơn" phải kèm số trước, số sau, cách chạy lại, và số lần chạy.</li>
<li><strong>Quan sát:</strong> production theo dõi p99, tỉ lệ lỗi, số kết nối; giữ JFR và thread dump làm công cụ khi sự cố.</li>
<li><strong>Sau sự cố:</strong> viết postmortem (biên bản sau sự cố) không đổ lỗi cá nhân: chuyện gì, vì sao, phòng thế nào.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 · (Fresher) "Vì sao em báo p99 chứ không báo trung bình?"</strong> Trả lời mẫu: trung bình trộn nhóm nhanh và chậm thành một số có thể không ai gặp; p99 cho thấy phần đuôi người dùng phải chịu. Đào sâu "vì sao": "Sao không báo max?" — max phụ thuộc đúng một mẫu nên dao động mạnh; báo kèm được, đừng báo một mình. Lỗi hay gặp: "p99 là trung bình của 99% yêu cầu".</p>
<p><strong>2 · (1–2 năm) "Em chạy mấy lần, làm nóng thế nào?"</strong> Trả lời mẫu: làm nóng rồi bỏ, đo 5 lần, báo trung vị và khoảng. Đào sâu: "Vì sao JVM cần làm nóng?" — ban đầu mã được thông dịch, đoạn nóng sau đó mới được JIT biên dịch. Lỗi hay gặp: lấy lần chạy đẹp nhất.</p>
<p><strong>3 · (1–2 năm) "Máy đo tải của em gửi yêu cầu kiểu nào?"</strong> Trả lời mẫu: mỗi yêu cầu có giờ gửi định trước, độ trễ tính từ giờ đó, nên thời gian xếp hàng sau một phản hồi chậm vẫn được tính. Đào sâu: "Nếu tính từ lúc thật sự gửi thì sai thế nào?" — giấu thời gian chờ, gọi là coordinated omission (bỏ sót có phối hợp). Lỗi hay gặp: không biết máy đo của chính mình làm gì.</p>
<p><strong>4 · (3–4 năm) "Group commit của em gom được bao nhiêu? Sao biết?"</strong> Trả lời mẫu: "Trên máy chủ, em đếm bằng sự kiện JFR <code>ctcache.Batch</code>: 4349 bản ghi trong 2230 mẻ, trung bình khoảng 1,95, lớn nhất 12, ở tải đặt 2000 req/s, 32 kết nối, <code>fsync=always</code>. Em còn làm một thí nghiệm riêng: 32 luồng ghi liên tục, khoá non-fair gần như không gom (khoảng 1500 lần force cho 1600 bản ghi), khoá fair còn khoảng 50." Đào sâu: "Vậy sao không bật fair?" — đã thử trên máy chủ thật ở 8000 req/s, không thấy lợi rõ nên giữ mặc định; lý do thì em mới có giả thuyết. Hướng khác: một luồng ghi riêng lấy việc từ hàng đợi (chưa đo). Lỗi hay gặp: "em có cài group commit nên chắc nó gom", hoặc đem số của thí nghiệm nhỏ trả lời cho máy chủ.</p>
<p><strong>5 · (3–4 năm) "Tải gấp 10 lần thì cái gì vỡ trước?"</strong> Trả lời mẫu: chưa đo nên nói giả thuyết theo thứ tự (đĩa khi always, rồi giới hạn kết nối, rồi khoá kho) và cách kiểm: tăng tải từng nấc, xem p99, JFR. Đào sâu: "Vì sao tăng từng nấc?" — để thấy điểm gãy, nơi độ trễ tăng vọt trước khi lỗi xuất hiện. Lỗi hay gặp: đáp ngay "thêm máy" khi chưa biết nút thắt.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>EnvCard</code> trên máy bạn, dán kết quả vào mục "Evidence" của báo cáo.</li>
<li>Chạy <code>FairIo</code>, rồi đặt <code>THREADS = 1</code> và chạy lại. Đoán trước: còn gom được không?</li>
<li>Trong <code>ShardedLru</code>, đổi <code>KEY_SPACE * u * u * u</code> thành <code>KEY_SPACE * u</code> (khoá đều). Giải thích vì sao tỉ lệ trúng tụt còn khoảng sức chứa chia số khoá.</li>
<li>Thêm một câu bạn chưa đo vào <code>ClaimCheck</code>.</li>
<li>Viết báo cáo một trang và ghi âm bản 30 giây.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>forces=50 lines=50</code> ở cả hai dòng của mỗi lượt (một luồng thì không có ai để gom chung); bước 3 in tỉ lệ trúng quanh 5%; bước 4 in dòng bắt đầu bằng <code>NO PROOF</code>; báo cáo không quá một trang và mọi con số đều có tệp bằng chứng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Thứ người khác mở ra hoặc chạy lại để kiểm một câu nói.</span></div>
<div class="kv"><span class="k">Percentile p99 (phân vị 99)</span><span class="v">99% mẫu nhỏ hơn hoặc bằng giá trị này.</span></div>
<div class="kv"><span class="k">Trade-off (đánh đổi)</span><span class="v">Chọn lợi ích này là trả giá bằng lợi ích khác.</span></div>
<div class="kv"><span class="k">Group commit (gom mẻ ghi)</span><span class="v">Một lần force cho nhiều bản ghi đang chờ.</span></div>
<div class="kv"><span class="k">Fair lock (khoá công bằng)</span><span class="v">Khoá ưu tiên luồng chờ lâu nhất.</span></div>
<div class="kv"><span class="k">Hit ratio (tỉ lệ trúng)</span><span class="v">Phần GET tìm thấy dữ liệu trong cache.</span></div>
<div class="kv"><span class="k">ADR (biên bản quyết định kiến trúc)</span><span class="v">Ghi chọn gì, bỏ gì, vì sao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mỗi câu nói cần bằng chứng, điều kiện đo và giới hạn.</li>
<li>Báo trung vị của nhiều lần chạy kèm khoảng; trung bình và một lần chạy dễ đánh lừa.</li>
<li>Ba đánh đổi: độ bền với độ trễ, LRU chính xác với chia mảnh, virtual thread với Selector; chỗ chưa đo thì nói chưa đo.</li>
<li>Thí nghiệm nhỏ chứng minh cơ chế, chỉ đo toàn hệ mới chứng minh lợi ích.</li>
<li>Dòng CV gồm việc làm, cách kiểm, con số hoặc quyết định.</li>
<li>Không biết thì nói: nhận, suy luận, cách kiểm.</li>
</ul>
<a class="link-card" href="https://wiki.postgresql.org/wiki/Fsync_Errors" target="_blank" rel="noopener"><span class="lc-ico">🐘</span><span class="lc-body"><span class="lc-title">PostgreSQL wiki — Fsync Errors</span><span class="lc-sub">Chuyện fsyncgate 2018: vì sao fsync lỗi thì không được thử lại rồi coi như xong.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html" target="_blank" rel="noopener"><span class="lc-ico">🔒</span><span class="lc-body"><span class="lc-title">Javadoc 21 — ReentrantLock</span><span class="lc-sub">Đọc đoạn nói về tham số fairness và cái giá của nó.</span></span></a>
<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">OpenJDK JMH</span><span class="lc-sub">Công cụ đo vi mô đúng cách khi bạn cần kết luận về tốc độ một đoạn mã.</span></span></a>
</div>
`,
    },
  ],
};
