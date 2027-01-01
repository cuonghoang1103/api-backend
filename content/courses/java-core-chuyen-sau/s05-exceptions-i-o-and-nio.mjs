/**
 * java-core-chuyen-sau — Chapter 5 — Exceptions, I/O and NIO / Chương 5 — Exception, I/O và NIO
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T20:41. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Exceptions, I/O and NIO|||Chương 5 — Exception, I/O và NIO",
  description: "Lỗi, luồng dữ liệu, kênh và bộ chọn không chặn.",
  lessons: [
    {
      title: "5.1 — Exceptions in depth: cost, suppressed exceptions, finally traps, Errors and lost exceptions in threads|||5.1 — Exception chuyên sâu: chi phí, suppressed, bẫy finally, Error và exception bị nuốt trong luồng",
      slug: "jvc-5-1-exception-chuyen-sau",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo chi phí fillInStackTrace và cờ OmitStackTraceInFastThrow, soi bytecode bẫy finally và try-with-resources suppressed bằng javap, phân biệt 6 loại OutOfMemoryError và ExceptionInInitializerError, và mổ xẻ nguyên nhân executor.submit() nuốt mất exception từ mã nguồn JDK 21.",
      // tiêu đề Gemini đề xuất (chưa dùng): 5.1 — Exceptions in depth: cost, suppressed, finally, Errors and lost exceptions|||5.1 — Exception chuyên sâu: chi phí, suppressed, bẫy finally, Error và lỗi mất trong luồng
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Exceptions in depth</span>
<h2>Exceptions are not free and not loud by default: measure fillInStackTrace, expose finally and suppressed bytecode with javap, classify JVM Errors, and catch exceptions that vanish inside thread pools</h2>
<p class="lead">Every Java learner knows <code>try / catch / finally</code> and checked vs. unchecked exceptions. Yet in production and in 3–4-year Java backend interviews, the bugs that actually wake teams up at 2 a.m. live one layer deeper: a validation loop that throws exceptions and burns CPU inside <code>fillInStackTrace()</code>, a production <code>NullPointerException</code> that suddenly arrives with <strong>zero stack frames</strong>, a <code>finally</code> block that silently mutates a returned object or hides a real failure, an <code>OutOfMemoryError</code> outside the Java heap, or a background job submitted with <code>executor.submit()</code> that fails without leaving a single log line. In this lesson, you will run real JDK 21 experiments, read <code>javap -c</code> bytecode, and inspect OpenJDK 21 source code in <code>ThreadPoolExecutor.java</code> and <code>Thread.java</code> to see every mechanism with your own eyes.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Measure the real cost of constructing an exception at shallow vs. deep call stacks, explain what <code>Throwable.fillInStackTrace()</code> does, and reproduce HotSpot's <code>-XX:-OmitStackTraceInFastThrow</code> optimization.</li>
<li>Read <code>javap -c</code> bytecode to explain all five <code>finally</code> traps: overwriting <code>return</code>, mutating a primitive vs. mutating a returned object reference, throwing inside <code>finally</code>, and cases where <code>finally</code> never runs at all.</li>
<li>Inspect the exact bytecode <code>javac</code> generates for <code>try-with-resources</code>, handle multi-resource <code>addSuppressed()</code> edge cases, and attach suppressed errors manually in cleanup/rollback code.</li>
<li>Distinguish six real <code>OutOfMemoryError</code> messages plus <code>StackOverflowError</code> and the <code>ExceptionInInitializerError</code> → <code>NoClassDefFoundError</code> chain, and decide when catching <code>Error</code> helps vs. makes a zombie service.</li>
<li>Trace inside JDK 21 <code>ThreadPoolExecutor.runWorker()</code> and <code>FutureTask.run()</code> bytecode why <code>execute()</code> triggers <code>UncaughtExceptionHandler</code> while <code>submit()</code> silently hides exceptions, and fix it with <code>afterExecute()</code>.</li>
<li>Translate and chain exceptions across architectural layers with structured context while avoiding log-and-throw duplication and lost thread interruption flags.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-6-1-ngoai-le">PRO192 — 6.1 try, catch, finally &amp; throw</a> introduces basic syntax; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot — 1.4 Exception: checked vs unchecked</a> covers the <code>Throwable</code> hierarchy, why Spring prefers unchecked business exceptions and <code>@Transactional</code> rollback rules, basic <code>try-with-resources</code>, and <code>@RestControllerAdvice</code>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Systematic Debugging — 2.2 Java stack traces</a> covers Helpful NPE (JEP 358) and reading Spring <code>Caused by</code> walls. This lesson <strong>does not repeat</strong> those basics or their examples — we go straight into JVM internals, bytecode, memory errors, and concurrency traps.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You only need JDK 21 (<code>java -version</code> prints 21) and a terminal. Put all eight demo files in one folder and run them one by one (single-file source launch via JEP 330, Java 11; files starting with digits declare package-private classes so no <code>public</code> class name mismatch occurs):</p>
<pre><code class="language-bash">java 01-chi-phi-stacktrace.java                             <span class="tok-comment"># section 1: measure fillInStackTrace cost</span>
javap -p java.lang.Throwable                                <span class="tok-comment"># section 1: inspect native fillInStackTrace</span>
java 02-fast-throw.java                                     <span class="tok-comment"># section 2: watch HotSpot drop stack traces</span>
java -XX:-OmitStackTraceInFastThrow 02-fast-throw.java      <span class="tok-comment"># section 2: keep every stack trace</span>
java 03-bay-finally.java                                    <span class="tok-comment"># section 3: five finally behaviors</span>
javac -d build 03-bay-finally.java &amp;&amp; javap -c -p -cp build BayFinally
java 04-twr-suppressed.java                                 <span class="tok-comment"># section 4: four suppressed edge cases</span>
javac -d build 04-twr-suppressed.java &amp;&amp; javap -c -p -cp build TwrSuppressedDemo
java -Xmx32m -XX:MaxDirectMemorySize=8m 05-cac-loai-error.java   <span class="tok-comment"># section 5: OOM, initializer Error &amp; SOE</span>
java 06-exception-trong-luong.java                          <span class="tok-comment"># section 6: execute vs submit vs scheduled</span>
javap -c -p java.util.concurrent.FutureTask                 <span class="tok-comment"># section 6: bytecode that catches Throwable</span>
java 06c-completablefuture-loi.java                         <span class="tok-comment"># section 6: CompletableFuture join/get/handle</span>
java 07-boc-nguyen-nhan.java                                <span class="tok-comment"># section 7: chaining, custom design, multi-catch</span></code></pre>
<p>Every output block below is copied verbatim from runs on the author's machine (<strong>JDK 21.0.9, macOS arm64, 10 cores</strong> — timing and JIT compilation thresholds will vary on your machine, and timing demos were run multiple times to verify the trend).</p>

<h3>1. The real cost of exceptions: inside Throwable.fillInStackTrace()</h3>
<p>Everyday analogy: imagine a factory quality inspector. Checking a box with an <code>if</code> statement is glancing at the label as it passes on the conveyor belt. Throwing an exception is pulling the emergency cord, halting that line, and writing a <strong>full incident report listing every workstation the box passed through from the warehouse gate to here</strong>. The longer the assembly line (the deeper the call stack), the thicker the report.</p>
<p>That report is built the moment you execute <code>new SomeException(...)</code> — <strong>even before <code>throw</code> runs</strong>. Inspect <code>java.lang.Throwable</code> with <code>javap -p java.lang.Throwable</code> (excerpt from <code>01b-javap-throwable.txt</code>):</p>
<div class="out">public class java.lang.Throwable implements java.io.Serializable {
…
  private transient java.lang.Object backtrace;
  private java.lang.String detailMessage;
…
  private java.lang.Throwable cause;
  private java.lang.StackTraceElement[] stackTrace;
  private transient int depth;
…
  private java.util.List&lt;java.lang.Throwable&gt; suppressedExceptions;
…
  protected java.lang.Throwable(java.lang.String, java.lang.Throwable, boolean, boolean);
…
  public synchronized java.lang.Throwable fillInStackTrace();
  private native java.lang.Throwable fillInStackTrace(int);
…
  public final synchronized void addSuppressed(java.lang.Throwable);
  public final synchronized java.lang.Throwable[] getSuppressed();
}</div>
<p>Look closely at those fields and methods:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Constructor runs</span><span class="lz-d"><code>new IllegalArgumentException(...)</code> calls <code>fillInStackTrace()</code> unless <code>writableStackTrace</code> is <code>false</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Native stack walk</span><span class="lz-d"><code>private native fillInStackTrace(int)</code> walks live frames on the current thread's JVM stack (up to <code>-XX:MaxJavaStackTraceDepth</code>, default <strong>1024</strong>) and stores a compact VM snapshot in <code>backtrace</code> + <code>depth</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Unwinding on throw</span><span class="lz-d">When <code>athrow</code> executes, the JVM searches each method's <code>Exception table</code> up the stack until a matching <code>catch</code> is found.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Materializing frames</span><span class="lz-d">Calling <code>getStackTrace()</code> or <code>printStackTrace()</code> converts raw <code>backtrace</code> metadata into <code>StackTraceElement[]</code> objects (class name, method, file, line).</span></div>
</div>
<p>In a real Spring Boot request, your controller method sits on top of Tomcat, Servlet filters, Spring Security filters, DispatcherServlet, AOP proxies, and interceptors — a call stack of <strong>50 to 100+ frames</strong> is normal. Let's measure four modes side by side at call depth 5 vs. call depth 50 in <code>01-chi-phi-stacktrace.java</code>: normal branching (<code>if</code>), throwing and catching <strong>without</strong> ever calling <code>getStackTrace()</code> (isolating Step 2: <code>fillInStackTrace()</code> alone), throwing and calling <code>getStackTrace()</code> (Step 2 + Step 4), and throwing a stackless exception (<code>super(msg, null, false, false)</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 01-chi-phi-stacktrace.java — Measure exception cost with and without stack trace at two depths</span>
class ChiPhiStackTrace {
    static final int SO_LAN = 100_000;

    static class LoiKhongTrace extends RuntimeException {
        LoiKhongTrace(String msg) {
            super(msg, null, false, false); <span class="tok-comment">// enableSuppression=false, writableStackTrace=false</span>
        }
    }

    static int goiSau(int doSau, int cheDo) {
        if (doSau &gt; 0) return goiSau(doSau - 1, cheDo);
        return switch (cheDo) {
            case 0 -&gt; -1;                                    <span class="tok-comment">// normal branch, no exception</span>
            case 1 -&gt; {
                try { throw new IllegalArgumentException("sai dinh dang"); }
                catch (IllegalArgumentException e) { yield 1; } <span class="tok-comment">// fillInStackTrace only, no getStackTrace</span>
            }
            case 2 -&gt; {
                try { throw new IllegalArgumentException("sai dinh dang"); }
                catch (IllegalArgumentException e) { yield e.getStackTrace().length; } <span class="tok-comment">// fillInStackTrace + materialize array</span>
            }
            case 3 -&gt; {
                try { throw new LoiKhongTrace("sai dinh dang"); }
                catch (LoiKhongTrace e) { yield e.getStackTrace().length; }
            }
            default -&gt; 0;
        };
    }

    static long doMs(int doSau, int cheDo) {
        long tong = 0;
        <span class="tok-comment">// light warm-up before measuring</span>
        for (int i = 0; i &lt; 5_000; i++) tong += goiSau(doSau, cheDo);
        long t0 = System.nanoTime();
        for (int i = 0; i &lt; SO_LAN; i++) tong += goiSau(doSau, cheDo);
        long dt = (System.nanoTime() - t0) / 1_000_000;
        if (tong == Long.MIN_VALUE) System.out.println(tong); <span class="tok-comment">// prevent dead-code elimination</span>
        return dt;
    }

    public static void main(String[] args) {
        System.out.println("So lan moi phep do: " + SO_LAN);
        for (int doSau : new int[]{5, 50}) {
            int frameCoTrace = goiSau(doSau, 2);
            int frameKhongTrace = goiSau(doSau, 3);
            long msIf = doMs(doSau, 0);
            long msChiFill = doMs(doSau, 1);
            long msCoGet = doMs(doSau, 2);
            long msKhongTrace = doMs(doSau, 3);
            System.out.printf("Do sau %2d (%2d frame) | if: %3d ms | chi fillInStackTrace: %4d ms | + getStackTrace: %4d ms | tat trace (%d frame): %3d ms%n",
                    doSau, frameCoTrace, msIf, msChiFill, msCoGet, frameKhongTrace, msKhongTrace);
        }
    }
}</code></pre>
<p>One run on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — two additional runs produced 75/316 ms &amp; 198/1048 ms, and 72/317 ms &amp; 200/1027 ms; for rigorous microbenchmarking see JMH in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>):</p>
<div class="out">So lan moi phep do: 100000
Do sau  5 (12 frame) | if:   2 ms | chi fillInStackTrace:   72 ms | + getStackTrace:  319 ms | tat trace (0 frame):  13 ms
Do sau 50 (57 frame) | if:   3 ms | chi fillInStackTrace:  197 ms | + getStackTrace: 1024 ms | tat trace (0 frame):   4 ms</div>
<p>Look at those four columns at 57 frames: even if you <strong>never log or call <code>getStackTrace()</code></strong>, throwing a regular exception 100,000 times took <strong>197 ms</strong> (vs. <strong>3 ms</strong> for <code>if</code> and <strong>4 ms</strong> for a stackless exception) purely because <code>fillInStackTrace()</code> walks the active stack inside the constructor; calling <code>getStackTrace()</code> / <code>printStackTrace()</code> pushes it to <strong>1,024 ms</strong>. Both costs grow with stack depth (on the author's machine, increasing depth roughly 4.75× from 12 to 57 frames multiplied the time by about 2.7× for <code>fillInStackTrace()</code> alone and 3.2× when also calling <code>getStackTrace()</code>, because each throw also carries a fixed overhead). By contrast, a <code>try { ... } catch</code> block that <strong>never throws</strong> costs virtually nothing on the happy path because the exception table sits in class metadata out of the normal instruction flow.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using exceptions for normal control flow (and creating a CPU/log load-amplification hole).</strong> Suppose an order-import endpoint parses 5,000 lines by calling <code>Integer.parseInt(col)</code> inside a loop and catching <code>NumberFormatException</code> for optional blank cells, or a user-lookup service throws <code>UserNotFoundException</code> on every cache miss. Using our numbers at 57 frames, <code>fillInStackTrace()</code> alone is ~2 µs per throw (197 ms / 100,000), so 5,000 bad elements in one request only add ~10 ms of stack-walking CPU. The real load amplification hits when each error is materialized and logged (<code>getStackTrace()</code> alone is ~10 µs — ~50 ms per 5,000 items before string formatting and disk/network log I/O, flooding megabytes of log noise) and when repeated across hundreds of concurrent requests per second (hundreds of thousands of exceptions/sec), saturating CPU, GC allocation, and disk I/O without touching the database. <strong>Fix:</strong> validate input upfront (regex/character check, <code>Optional</code>, or a sealed <code>Result</code> record) for expected misses, and reserve exceptions for truly exceptional failures. Only disable <code>writableStackTrace</code> on rare, well-documented internal control signals or deliberate high-frequency domain rejections (see Section 7).</p></div>

<div class="callout ok"><p><strong>Compared with Node.js:</strong> V8 does the same stack walk when you run <code>new Error("...")</code>, except V8 caps captured frames at <code>Error.stackTraceLimit</code> (default 10 frames) so deep Express middleware chains stay bounded. HotSpot Java captures up to <strong>1024 frames</strong> by default (configurable via <code>-XX:MaxJavaStackTraceDepth</code>; for selective programmatic inspection, use <code>StackWalker</code> added in JEP 259, JDK 9). That 1024-frame cap is over 100× deeper than Node.js — rich for debugging, noticeably heavier in hot loops, and also the exact reason a <code>StackOverflowError</code> stack trace looks truncated at 1024 lines even after tens of thousands of recursive calls (we will verify this in Section 5).</p></div>

<h3>2. The production mystery: NullPointerException with zero stack frames</h3>
<p>Imagine this OJT/production incident: your Spring Boot service on a VPS starts logging hundreds of lines like <code>java.lang.NullPointerException: null</code> — <strong>with zero <code>at ...</code> lines underneath</strong>. No class name, no method, no line number. Did someone swallow the stack trace?</p>
<p>No! HotSpot's JIT compiler (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">lesson 1.5</a>) did it on purpose via a flag enabled by default: <code>-XX:+OmitStackTraceInFastThrow</code>. When compiled hot code repeatedly triggers one of the JVM's <strong>implicit built-in exceptions</strong> (such as <code>NullPointerException</code> on dereference, <code>ArithmeticException</code> on <code>/ 0</code>, <code>ArrayIndexOutOfBoundsException</code>, <code>ClassCastException</code>, or <code>ArrayStoreException</code>) at the same bytecode site, C2 switches to throwing a <strong>pre-allocated, stackless instance</strong> to protect throughput. Important caveat for interviews: this optimization applies <strong>only</strong> to implicit JVM-generated exceptions — an explicit <code>throw new NullPointerException("...")</code> written in Java source code is NOT replaced — and when it kicks in depends on C2 JIT profiling rather than a fixed iteration count. Watch it happen live in <code>02-fast-throw.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-fast-throw.java — HotSpot drops stack traces when a built-in exception throws repeatedly</span>
class FastThrowDemo {
    static int doDai(String s) {
        return s.length(); <span class="tok-comment">// throws NullPointerException when s == null</span>
    }

    public static void main(String[] args) {
        int coTrace = 0;
        int matTrace = 0;
        int lanDauMat = -1;
        for (int i = 1; i &lt;= 100_000; i++) {
            try {
                doDai(null);
            } catch (NullPointerException e) {
                int len = e.getStackTrace().length;
                if (len &gt; 0) {
                    coTrace++;
                } else {
                    matTrace++;
                    if (lanDauMat == -1) lanDauMat = i;
                }
            }
        }
        System.out.println("Tong 100.000 lan NPE:");
        System.out.println("  Co stack trace : " + coTrace);
        System.out.println("  Mat stack trace: " + matTrace);
        System.out.println("  Lan dau mat    : " + (lanDauMat == -1 ? "khong mat" : "lan thu " + lanDauMat));
    }
}</code></pre>
<p>Default run (JDK 21.0.9, macOS arm64, 10 cores — the exact iteration where traces vanish varies between runs because JIT compiles asynchronously in background threads):</p>
<div class="out">Tong 100.000 lan NPE:
  Co stack trace : 43604
  Mat stack trace: 56396
  Lan dau mat    : lan thu 6204</div>
<p>Now run the exact same file with <code>java -XX:-OmitStackTraceInFastThrow 02-fast-throw.java</code>:</p>
<div class="out">Tong 100.000 lan NPE:
  Co stack trace : 100000
  Mat stack trace: 0
  Lan dau mat    : khong mat</div>
<p>What if you hit this in production? Two moves: first, <strong>scroll back to the earliest log entry after the last restart</strong> — the first few thousand occurrences still had the full stack trace! Second, if logs already rotated and you still cannot locate the call site, temporarily add <code>-XX:-OmitStackTraceInFastThrow</code> to the container JVM options until you capture the trace and fix the root bug.</p>

<h3>3. The five finally traps — proven with javap bytecode</h3>
<p>You already saw in Spring Boot 1.4 that <code>return</code> inside <code>finally</code> swallows an exception. Why? And why does modifying an <code>int</code> inside <code>finally</code> <strong>not</strong> change the returned value, whereas modifying a <code>StringBuilder</code> <strong>does</strong>? Run <code>03-bay-finally.java</code> first, then look directly at the bytecode.</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bay-finally.java — Five finally traps and why they happen in bytecode</span>
class BayFinally {
    <span class="tok-comment">// 1) return inside finally overwrites try's return value</span>
    static int finallyGhiDe() {
        try { return 10; }
        finally { return 99; }
    }

    <span class="tok-comment">// 2) mutating a primitive variable in finally does NOT change the already-saved return value</span>
    static int suaNguyenThuy() {
        int x = 1;
        try { return x; }
        finally { x = 2; }
    }

    <span class="tok-comment">// 3) mutating the CONTENTS of a mutable object in finally IS visible to the caller</span>
    static StringBuilder suaDoiTuong() {
        StringBuilder sb = new StringBuilder("goc");
        try { return sb; }
        finally { sb.append("+finally"); }
    }

    <span class="tok-comment">// 4) throwing inside finally SWALLOWS the original exception from try</span>
    static void finallyNemLoi() {
        try {
            throw new IllegalStateException("loi goc trong try");
        } finally {
            throw new IllegalArgumentException("loi phu trong finally");
        }
    }

    <span class="tok-comment">// 5) finally does NOT run on a daemon thread when the JVM shuts down (or on System.exit)</span>
    static void thuDaemon() throws InterruptedException {
        Thread d = new Thread(() -&gt; {
            try {
                System.out.println("daemon: dang ngu...");
                Thread.sleep(5_000);
            } catch (InterruptedException ignored) {
            } finally {
                System.out.println("daemon: finally da chay!"); <span class="tok-comment">// never printed when main exits</span>
            }
        });
        d.setDaemon(true);
        d.start();
        Thread.sleep(50);
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("1) finallyGhiDe() = " + finallyGhiDe());
        System.out.println("2) suaNguyenThuy() = " + suaNguyenThuy());
        System.out.println("3) suaDoiTuong()   = " + suaDoiTuong());
        try {
            finallyNemLoi();
        } catch (RuntimeException e) {
            System.out.println("4) bat duoc: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            System.out.println("   suppressed count = " + e.getSuppressed().length);
        }
        System.out.println("5) khoi chay luong daemon roi main thoat luon:");
        thuDaemon();
        System.out.println("main ket thuc (JVM tat, daemon bi cat ngang)");
    }
}</code></pre>
<div class="out">1) finallyGhiDe() = 99
2) suaNguyenThuy() = 1
3) suaDoiTuong()   = goc+finally
4) bat duoc: IllegalArgumentException - loi phu trong finally
   suppressed count = 0
5) khoi chay luong daemon roi main thoat luon:
daemon: dang ngu...
main ket thuc (JVM tat, daemon bi cat ngang)</div>
<p>Now compile and inspect the bytecode with <code>javac -d build 03-bay-finally.java &amp;&amp; javap -c -p -cp build BayFinally</code> (excerpt from <code>03b-javap-finally.txt</code>):</p>
<div class="out">  static int finallyGhiDe();
    Code:
       0: bipush        10
       2: istore_0
       3: bipush        99
       5: ireturn
       6: astore_1
       7: bipush        99
       9: ireturn
    Exception table:
       from    to  target type
           0     3     6   any

  static int suaNguyenThuy();
    Code:
       0: iconst_1
       1: istore_0
       2: iload_0
       3: istore_1
       4: iconst_2
       5: istore_0
       6: iload_1
       7: ireturn
       8: astore_2
       9: iconst_2
      10: istore_0
      11: aload_2
      12: athrow
    Exception table:
       from    to  target type
           2     4     8   any</div>
<p>Everything becomes obvious when you read those 13 instructions of <code>suaNguyenThuy()</code>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Evaluate and snapshot the return value (offsets 2–3)</div><div class="lz-nsub">Before entering <code>finally</code>, <code>javac</code> evaluates <code>return x</code> and copies <code>x</code> (slot 0, value <code>1</code>) into a hidden temporary slot <code>slot 1</code> (<code>istore_1</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inline a copy of <code>finally</code> (offsets 4–5)</div><div class="lz-nsub"><code>javac</code> duplicates the <code>finally</code> body on EVERY exit path: once on the normal return path (offsets 4–5) and once inside the <code>any</code> exception handler (offsets 9–10). Here <code>x = 2</code> overwrites <code>slot 0</code> — not <code>slot 1</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Return the snapshot (offsets 6–7)</div><div class="lz-nsub"><code>iload_1; ireturn</code> returns the saved <code>1</code>. In <code>suaDoiTuong()</code>, <code>astore_1</code> saved the <strong>reference</strong> to the <code>StringBuilder</code>, so <code>sb.append("+finally")</code> mutates the same heap object that <code>slot 1</code> points to!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Why <code>return</code> or <code>throw</code> in <code>finally</code> destroys the past</div><div class="lz-nsub">Look at <code>finallyGhiDe()</code>: offset 2 saves <code>10</code> into <code>slot 0</code>, then offsets 3–5 simply push <code>99</code> and <code>ireturn</code>, discarding both <code>slot 0</code> and any exception caught at offset 6 (<code>astore_1</code>). Likewise, <code>finallyNemLoi()</code> throws the new exception and drops the original completely (<code>suppressed count = 0</code>).</div></div></div>
</div>
<p>And when does <code>finally</code> <strong>NOT</strong> run at all? Memorize these five common cases for interviews and production ops:</p>
<ul>
<li>The JVM never entered the <code>try</code> block (e.g., an exception or <code>return</code> happened before <code>try</code>).</li>
<li>The thread never leaves the <code>try</code> block — for instance, an infinite loop, indefinite blocking (<code>Thread.sleep</code> / stuck I/O), or a deadlock inside <code>try</code>.</li>
<li><code>System.exit(code)</code> or <code>Runtime.getRuntime().halt(code)</code> terminates the JVM inside <code>try</code>/<code>catch</code>.</li>
<li>The OS kills the process externally: <code>kill -9</code> (<code>SIGKILL</code>), power loss, or Linux cgroup <code>OOMKilled</code> (exit code 137) inside Docker/Kubernetes.</li>
<li>The code runs on a <strong>daemon thread</strong> (as in case 5 above) and all user threads finish. A <em>user thread</em> (non-daemon, such as <code>main</code>) keeps the JVM alive until it exits, whereas a <em>daemon thread</em> (<code>setDaemon(true)</code>) is a background helper (like GC or timers) that the JVM cuts off immediately without running <code>finally</code> once no user thread remains (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">lesson 8.1</a>).</li>
</ul>

<h3>4. Suppressed exceptions inside try-with-resources — bytecode and subtle cases</h3>
<p>In Java 6 and earlier, closing a resource in <code>finally</code> suffered from Trap #4 above: if both the <code>try</code> body and <code>close()</code> threw, <code>close()</code> silently erased the real failure. Java 7 solved this with <code>try-with-resources</code> (JLS §14.20.3) and <code>Throwable.addSuppressed(Throwable)</code>. What interviews at 2–4 years test are the <strong>edge cases</strong> and what the compiler actually emits. Run <code>04-twr-suppressed.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-twr-suppressed.java — Subtle suppressed exception cases in try-with-resources</span>
class TwrSuppressedDemo {
    static class Kenh implements AutoCloseable {
        final String ten;
        final boolean loiMo;
        final boolean loiDong;

        Kenh(String ten, boolean loiMo, boolean loiDong) {
            this.ten = ten;
            this.loiMo = loiMo;
            this.loiDong = loiDong;
            System.out.println("  mo " + ten);
            if (loiMo) throw new IllegalStateException("loi mo " + ten);
        }

        @Override
        public void close() {
            System.out.println("  dong " + ten);
            if (loiDong) throw new IllegalStateException("loi dong " + ten);
        }
    }

    static void inChiTiet(String nhan, Throwable e) {
        System.out.println(nhan + " -&gt; chinh: " + e.getMessage());
        for (Throwable s : e.getSuppressed()) {
            System.out.println("    suppressed: " + s.getMessage());
        }
    }

    <span class="tok-comment">// Small method to inspect try-with-resources bytecode via javap -c</span>
    static void dongHaiKenh() throws Exception {
        try (var a = new Kenh("A", false, true);
             var b = new Kenh("B", false, true)) {
            throw new RuntimeException("loi trong than try");
        }
    }

    public static void main(String[] args) {
        System.out.println("=== Ca 1: than try loi + 2 tai nguyen loi khi dong ===");
        try {
            dongHaiKenh();
        } catch (Exception e) {
            inChiTiet("Ca 1", e);
        }

        System.out.println("=== Ca 2: than try OK, C va A loi khi dong ===");
        try (var a = new Kenh("A", false, true);
             var b = new Kenh("B", false, false);
             var c = new Kenh("C", false, true)) {
            System.out.println("  than try chay xong binh thuong");
        } catch (Exception e) {
            inChiTiet("Ca 2", e);
        }

        System.out.println("=== Ca 3: kenh 2 loi ngay luc khoi tao -&gt; kenh 1 van duoc dong ===");
        try (var k1 = new Kenh("K1", false, false);
             var k2 = new Kenh("K2", true, false)) {
            System.out.println("  khong bao gio toi day");
        } catch (Exception e) {
            inChiTiet("Ca 3", e);
        }

        System.out.println("=== Ca 4: tu them chinh minh (self-suppression) va tat enableSuppression ===");
        RuntimeException tuDe = new RuntimeException("goc");
        try {
            tuDe.addSuppressed(tuDe);
        } catch (IllegalArgumentException e) {
            System.out.println("  addSuppressed(this) nem: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        RuntimeException tatSup = new RuntimeException("tat-sup", null, false, true) {};
        tatSup.addSuppressed(new RuntimeException("phu"));
        System.out.println("  enableSuppression=false -&gt; suppressed count = " + tatSup.getSuppressed().length);
    }
}</code></pre>
<div class="out">=== Ca 1: than try loi + 2 tai nguyen loi khi dong ===
  mo A
  mo B
  dong B
  dong A
Ca 1 -&gt; chinh: loi trong than try
    suppressed: loi dong B
    suppressed: loi dong A
=== Ca 2: than try OK, C va A loi khi dong ===
  mo A
  mo B
  mo C
  than try chay xong binh thuong
  dong C
  dong B
  dong A
Ca 2 -&gt; chinh: loi dong C
    suppressed: loi dong A
=== Ca 3: kenh 2 loi ngay luc khoi tao -&gt; kenh 1 van duoc dong ===
  mo K1
  mo K2
  dong K1
Ca 3 -&gt; chinh: loi mo K2
=== Ca 4: tu them chinh minh (self-suppression) va tat enableSuppression ===
  addSuppressed(this) nem: IllegalArgumentException: Self-suppression not permitted
  enableSuppression=false -&gt; suppressed count = 0</div>
<p>Four sharp facts jump out from that output:</p>
<ol>
<li><strong>Order of suppressed exceptions matches reverse closing order:</strong> B closes before A, so <code>getSuppressed()</code> returns <code>[loi dong B, loi dong A]</code>.</li>
<li><strong>When the <code>try</code> body succeeds, the FIRST failing <code>close()</code> becomes the primary exception:</strong> in Case 2, C fails first → C is primary; B still closes cleanly; A fails next → A is attached as suppressed onto C. Every resource still gets its <code>close()</code> called!</li>
<li><strong>Partial initialization is safe:</strong> in Case 3, K2 throws inside its constructor; K1 was already constructed, so K1 is automatically closed, while K2 is <em>not</em> closed (it never finished opening).</li>
<li><strong><code>addSuppressed(this)</code> throws <code>IllegalArgumentException</code></strong>, and if a custom exception passes <code>enableSuppression = false</code> to <code>super(msg, cause, false, true)</code>, calls to <code>addSuppressed()</code> are silently ignored — another reason not to blindly pass <code>false</code> to that 4-argument constructor!</li>
</ol>
<p>Verify that <code>try-with-resources</code> is pure compiler desugaring — no special JVM instruction exists for it. Run <code>javap -c -p -cp build TwrSuppressedDemo</code> on <code>dongHaiKenh()</code> (excerpt from <code>04b-javap-twr.txt</code>):</p>
<div class="out">      24: new           #45                 // class java/lang/RuntimeException
      27: dup
      28: ldc           #47                 // String loi trong than try
      30: invokespecial #49                 // Method java/lang/RuntimeException."&lt;init&gt;":(Ljava/lang/String;)V
      33: athrow
      34: astore_2
      35: aload_1
      36: invokevirtual #51                 // Method TwrSuppressedDemo$Kenh.close:()V
      39: goto          48
      42: astore_3
      43: aload_2
      44: aload_3
      45: invokevirtual #54                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      48: aload_2
      49: athrow
      50: astore_1
      51: aload_0
      52: invokevirtual #51                 // Method TwrSuppressedDemo$Kenh.close:()V
      55: goto          64
      58: astore_2
      59: aload_1
      60: aload_2
      61: invokevirtual #54                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      64: aload_1
      65: athrow
    Exception table:
       from    to  target type
          24    34    34   Class java/lang/Throwable
          35    39    42   Class java/lang/Throwable
          12    50    50   Class java/lang/Throwable
          51    55    58   Class java/lang/Throwable</div>
<p>Notice offsets 45 and 61: <code>javac</code> wraps each resource in nested exception ranges and explicitly emits <code>invokevirtual Throwable.addSuppressed:(Ljava/lang/Throwable;)V</code>! Knowing this also teaches you a practical pattern: whenever you perform manual multi-step cleanup or rollback (such as reversing a payment step after a failure, or closing a dynamic <code>List&lt;AutoCloseable&gt;</code>), catch the cleanup failure and attach it with <code>primary.addSuppressed(cleanupEx)</code> so neither error is lost.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Wrapping a stream inside <code>try (...)</code> in one nested expression leaks the inner resource if the wrapper constructor throws.</strong> If you write <code>try (var r = new InputStreamReader(new FileInputStream(path), "INVALID-CHARSET"))</code> (throws <code>UnsupportedEncodingException</code>) or <code>try (var gz = new GZIPInputStream(new FileInputStream(path)))</code> (reads the gzip header in its constructor and throws <code>IOException</code> on non-gzip data), the inner <code>FileInputStream</code> is already open on the OS file descriptor, yet it has no declared variable of its own in the <code>try (...)</code> header — so Java will NOT close it automatically. <strong>Fix:</strong> declare each resource as its own semicolon-separated variable in the <code>try (...)</code> header (<code>try (var in = new FileInputStream(path); var gz = new GZIPInputStream(in))</code>) — or use factory methods like <code>Files.newBufferedReader(path, StandardCharsets.UTF_8)</code> that handle cleanup internally.</p></div>

<h3>5. Errors in depth: six OutOfMemoryError variants, StackOverflowError, and broken static initializers</h3>
<p>Everyday analogy: an <code>Exception</code> is a flat tire — you pull over, swap the spare, and keep driving. An <code>Error</code> is the engine block cracking — the vehicle's own machinery has failed. Still, knowing <strong>which part of the engine cracked</strong> turns a panic into a 5-minute diagnosis.</p>
<p>When production throws <code>java.lang.OutOfMemoryError</code>, <strong>never stop reading before the colon</strong>. The message right after <code>OutOfMemoryError:</code> points to a completely different memory region and fix (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a> for heap dump analysis and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Debugging 8.4</a> for container <code>OOMKilled</code>):</p>
<table>
<thead><tr><th>Exact Error / Message</th><th>Which region ran out</th><th>Typical cause &amp; first check</th></tr></thead>
<tbody>
<tr><td><code>OutOfMemoryError: Java heap space</code></td><td>JVM Heap</td><td>Live objects exceed <code>-Xmx</code> (unbounded cache, leak, huge query loading all rows into a <code>List</code>). Capture heap dump (<code>-XX:+HeapDumpOnOutOfMemoryError</code>).</td></tr>
<tr><td><code>OutOfMemoryError: GC overhead limit exceeded</code></td><td>JVM Heap (GC thrashing)</td><td>The JVM spends almost all CPU time in garbage collection while reclaiming almost no memory — primarily occurs with <strong>Parallel GC</strong> (<code>-XX:+UseGCOverheadLimit</code>, enabled by default; Serial and G1 GC do not have this check in JDK 21). Same root cause as heap exhaustion: inspect a heap dump before merely raising <code>-Xmx</code>.</td></tr>
<tr><td><code>OutOfMemoryError: Metaspace</code></td><td>Native Metaspace (class metadata)</td><td>Too many classes loaded or dynamic proxy/classloader leak on hot redeploy (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">lesson 1.2</a>). Check <code>-XX:MaxMetaspaceSize</code> and classloader leaks.</td></tr>
<tr><td><code>OutOfMemoryError: … direct buffer memory</code></td><td>Off-heap direct memory</td><td>NIO <code>ByteBuffer.allocateDirect</code> (Netty, Kafka, gRPC, NIO — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a>) exceeded <code>-XX:MaxDirectMemorySize</code> (defaults to roughly <code>-Xmx</code>).</td></tr>
<tr><td><code>OutOfMemoryError: Requested array size exceeds VM limit</code></td><td>Single array allocation</td><td>Code tried to allocate an array larger than the JVM's maximum array length (just below <code>Integer.MAX_VALUE</code>, e.g., integer overflow or corrupted length header from a network packet).</td></tr>
<tr><td><code>OutOfMemoryError: unable to create native thread</code></td><td>OS native memory / thread limit</td><td>Unbounded thread creation (e.g., forgetting to reuse a thread pool), hitting OS <code>ulimit -u</code>, Docker <code>pids.max</code>, or exhausting native memory outside heap.</td></tr>
<tr><td><code>StackOverflowError</code></td><td>Current thread's call stack</td><td>Infinite recursion, mutual recursion, or cyclic <code>toString()</code>/<code>hashCode()</code>/JSON serialization between bidirectional JPA entities (e.g., <code>Order</code> ↔ <code>OrderItem</code>). Controlled by <code>-Xss</code>; printed trace is capped at 1024 frames by default (<code>-XX:MaxJavaStackTraceDepth</code>).</td></tr>
<tr><td><code>ExceptionInInitializerError</code> → <code>NoClassDefFoundError</code></td><td>Class initialization (<code>&lt;clinit&gt;</code>)</td><td>A <code>static</code> block or <code>static</code> field threw a non-<code>Error</code> exception on first use, so the JVM wraps it in <code>ExceptionInInitializerError</code> (per JVMS §5.5, if <code>&lt;clinit&gt;</code> throws an <code>Error</code> directly — e.g., <code>OutOfMemoryError</code> — that <code>Error</code> propagates unwrapped). Either way, the class is marked erroneous and every later attempt fails with <code>NoClassDefFoundError: Could not initialize class ...</code>!</td></tr>
</tbody>
</table>
<p>Let's safely reproduce five of these in one controlled run using <code>java -Xmx32m -XX:MaxDirectMemorySize=8m 05-cac-loai-error.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-cac-loai-error.java — Safely reproduce OOM variants, ExceptionInInitializerError -&gt; NoClassDefFoundError, and StackOverflowError</span>
import java.nio.ByteBuffer;

class CacLoaiError {
    static class LopKhoiTaoHong {
        static final int GIA_TRI = 10 / 0; <span class="tok-comment">// throws ArithmeticException inside &lt;clinit&gt;</span>
    }

    static int doSauDatDuoc = 0;

    static int deQuyVoHan(int sau) {
        doSauDatDuoc = sau;
        return deQuyVoHan(sau + 1) + 1;
    }

    public static void main(String[] args) {
        System.out.println("=== 1) OutOfMemoryError: Java heap space ===");
        try {
            <span class="tok-comment">// Run with -Xmx32m -&gt; 64 MB array exceeds heap</span>
            byte[] mangLon = new byte[64 * 1024 * 1024];
            System.out.println(mangLon.length);
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 2) OutOfMemoryError: Requested array size exceeds VM limit ===");
        try {
            int[] quaLon = new int[Integer.MAX_VALUE];
            System.out.println(quaLon.length);
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 3) OutOfMemoryError: Direct buffer memory ===");
        try {
            <span class="tok-comment">// Run with -XX:MaxDirectMemorySize=8m -&gt; 10 MB direct buffer exceeds limit</span>
            ByteBuffer buf = ByteBuffer.allocateDirect(10 * 1024 * 1024);
            System.out.println(buf.capacity());
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 4) ExceptionInInitializerError (lan 1) -&gt; NoClassDefFoundError (lan 2) ===");
        for (int lan = 1; lan &lt;= 2; lan++) {
            try {
                System.out.println("  Lan " + lan + ": " + LopKhoiTaoHong.GIA_TRI);
            } catch (Throwable t) {
                System.out.println("  Lan " + lan + " nem: " + t.getClass().getName() + ": " + t.getMessage());
                if (t.getCause() != null) {
                    System.out.println("    Caused by: " + t.getCause());
                }
            }
        }

        System.out.println("=== 5) StackOverflowError (doi chieu -XX:MaxJavaStackTraceDepth=1024) ===");
        try {
            deQuyVoHan(1);
        } catch (StackOverflowError e) {
            System.out.println("  " + e.getClass().getName() + " sau " + doSauDatDuoc + " lan goi de quy");
            System.out.println("  getStackTrace().length = " + e.getStackTrace().length + " (bi cat theo MaxJavaStackTraceDepth)");
        }
    }
}</code></pre>
<div class="out">=== 1) OutOfMemoryError: Java heap space ===
  java.lang.OutOfMemoryError: Java heap space
=== 2) OutOfMemoryError: Requested array size exceeds VM limit ===
  java.lang.OutOfMemoryError: Requested array size exceeds VM limit
=== 3) OutOfMemoryError: Direct buffer memory ===
  java.lang.OutOfMemoryError: Cannot reserve 10485760 bytes of direct buffer memory (allocated: 8192, limit: 8388608)
=== 4) ExceptionInInitializerError (lan 1) -&gt; NoClassDefFoundError (lan 2) ===
  Lan 1 nem: java.lang.ExceptionInInitializerError: null
    Caused by: java.lang.ArithmeticException: / by zero
  Lan 2 nem: java.lang.NoClassDefFoundError: Could not initialize class CacLoaiError$LopKhoiTaoHong
    Caused by: java.lang.ExceptionInInitializerError: Exception java.lang.ArithmeticException: / by zero [in thread "main"]
=== 5) StackOverflowError (doi chieu -XX:MaxJavaStackTraceDepth=1024) ===
  java.lang.StackOverflowError sau 45564 lan goi de quy
  getStackTrace().length = 1024 (bi cat theo MaxJavaStackTraceDepth)</div>
<p>Look closely at items 4 and 5. In item 4, when <code>LopKhoiTaoHong</code> fails during its static initializer (<code>&lt;clinit&gt;</code>), the JVM marks that class as <strong>erroneous</strong> permanently (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">lesson 1.2</a>). Per JVMS §5.5, because <code>ArithmeticException</code> is not an <code>Error</code>, the JVM wraps it in <code>ExceptionInInitializerError</code> (if <code>&lt;clinit&gt;</code> threw an <code>Error</code> such as <code>OutOfMemoryError</code> directly, that <code>Error</code> would propagate unwrapped, yet the class would still be marked erroneous). Every later request gets <code>NoClassDefFoundError: Could not initialize class ...</code> (modern JDK 21 helpfully chains the original failure as the cause, whereas older JDKs often left people frantically checking their classpath for a "missing" <code>.class</code> file that was right there!). And in item 5, notice the exact proof of Section 1: recursion reached <strong>45,564</strong> frames on the author's machine before overflowing the stack, yet <code>e.getStackTrace().length</code> is capped at exactly <strong>1024</strong> by HotSpot's default <code>-XX:MaxJavaStackTraceDepth</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Catching <code>Error</code> (or <code>Throwable</code>) and pretending the service is healthy.</strong> In demo 05, catching <code>OutOfMemoryError</code> worked ONLY because a single giant array failed to allocate while the rest of the heap was empty. In a real production service, when the heap is 99.9% full, <code>OutOfMemoryError</code> can strike inside an innocent thread holding a lock, inside the logger, or mid-update of an in-memory structure — leaving the JVM half-dead (a "zombie" container that still passes a naive TCP health check while failing every request). <strong>Production rule:</strong> never swallow <code>Error</code> in business code. If a framework boundary catches <code>Throwable</code> to log or release a lock, rethrow it, and configure <code>-XX:+ExitOnOutOfMemoryError</code> plus <code>-XX:+HeapDumpOnOutOfMemoryError</code> so Docker/Kubernetes restarts a clean instance immediately.</p></div>

<h3>6. Lost exceptions in threads and ExecutorService.submit() — straight from JDK 21 source</h3>
<p>Here is a classic scenario on a Java backend team (you will hit this in Spring Boot <code>@Async</code> or any background worker pool — see also <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">lesson 9.1</a>): you want to send a confirmation email or write an audit record in the background, so you write:</p>
<pre><code class="language-java">executor.submit(() -&gt; sendAuditEvent(orderId)); <span class="tok-comment">// fire-and-forget: nobody keeps the returned Future!</span></code></pre>
<p>A week later, QA notices zero audit events were written. You open the server logs — <strong>not a single exception, not a single stack trace</strong>. Even worse, you had configured a custom <code>UncaughtExceptionHandler</code> on your <code>ThreadFactory</code>, and it <strong>never fired</strong>!</p>
<p>Why? Don't guess — read the actual JDK 21 source code in <code>ThreadPoolExecutor.java</code> (method <code>runWorker</code>, lines 1141–1154) and <code>Thread.java</code> (method <code>dispatchUncaughtException</code>, lines 2901–2903):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from JDK 21 ThreadPoolExecutor.java — runWorker(Worker w)</span>
try {
    beforeExecute(wt, task);
    try {
        task.run();
        afterExecute(task, null);
    } catch (Throwable ex) {
        afterExecute(task, ex);
        throw ex;
    }
} finally {
    task = null;
    w.completedTasks++;
    w.unlock();
}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from JDK 21 Thread.java — dispatchUncaughtException(Throwable e)</span>
void dispatchUncaughtException(Throwable e) {
    getUncaughtExceptionHandler().uncaughtException(this, e);
}</code></pre>
<p>Now compare what <code>task</code> actually is when you call <code>execute(r)</code> vs. <code>submit(r)</code>! When you call <code>submit(r)</code>, <code>AbstractExecutorService</code> wraps your runnable inside a <code>FutureTask</code>. Look at the actual JDK 21 bytecode of <code>FutureTask.run()</code> from <code>javap -c -p java.util.concurrent.FutureTask</code> (<code>06b-javap-futuretask.txt</code>):</p>
<div class="out">      38: aload_1
      39: invokeinterface #136,  1          // InterfaceMethod java/util/concurrent/Callable.call:()Ljava/lang/Object;
      44: astore_2
      45: iconst_1
      46: istore_3
      47: goto          62
      50: astore        4
      52: aconst_null
      53: astore_2
      54: iconst_0
      55: istore_3
      56: aload_0
      57: aload         4
      59: invokevirtual #142                // Method setException:(Ljava/lang/Throwable;)V</div>
<p>Look at offsets 50–59: <strong><code>FutureTask.run()</code> catches <code>Throwable</code> and calls <code>setException(ex)</code> — it does NOT rethrow!</strong> That single design detail splits exception handling into two completely different paths:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pool.execute(r)</span><span class="lz-v"><code>task.run()</code> throws → <code>runWorker</code> catches <code>ex</code> → calls <code>afterExecute(task, ex)</code> → rethrows <code>ex</code> → worker thread dies → JVM invokes <code>Thread.dispatchUncaughtException(ex)</code> → <code>UncaughtExceptionHandler</code> logs it (default prints to <code>stderr</code>), and pool spawns a replacement worker.</span></div>
<div class="lz-layer"><span class="lz-k">pool.submit(r)</span><span class="lz-v"><code>FutureTask.run()</code> catches <code>Throwable</code> and stores it inside the <code>FutureTask</code> via <code>setException(ex)</code> → <code>task.run()</code> returns <strong>normally</strong> → <code>runWorker</code> calls <code>afterExecute(task, null)</code> → worker stays alive → <code>UncaughtExceptionHandler</code> is <strong>NEVER called</strong>! If nobody calls <code>future.get()</code>, the exception dies quietly in memory when the <code>Future</code> is garbage collected.</span></div>
<div class="lz-layer"><span class="lz-k">scheduleAtFixedRate</span><span class="lz-v"><code>ScheduledThreadPoolExecutor</code> also wraps tasks in a <code>FutureTask</code> subclass (<code>ScheduledFutureTask</code>). An uncaught exception is both <strong>swallowed</strong> AND <strong>cancels all future scheduled runs silently</strong> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">lesson 9.2</a>).</span></div>
</div>
<p>Everyday analogy: <code>execute()</code> is a worker who shouts across the office when a machine breaks so the floor manager (<code>UncaughtExceptionHandler</code>) hears immediately. <code>submit()</code> is a worker who writes the error on a slip of paper, drops it into a sealed locker (<code>Future</code>), and silently moves to the next task. If nobody ever opens that locker with <code>future.get()</code>, nobody knows the task failed.</p>
<p>Run <code>06-exception-trong-luong.java</code> to watch all five behaviors — including the official JDK 21 fix straight from the Javadoc of <code>ThreadPoolExecutor.afterExecute()</code> (lines 1993–2014 of <code>ThreadPoolExecutor.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 06-exception-trong-luong.java — execute() vs submit(), UncaughtExceptionHandler, afterExecute() and ScheduledExecutorService</span>
import java.util.concurrent.*;

class ExceptionTrongLuong {
    static ThreadFactory taoFactoryCoHandler(String tenPool, CountDownLatch latch) {
        return r -&gt; {
            Thread t = new Thread(r, tenPool + "-worker");
            t.setUncaughtExceptionHandler((th, ex) -&gt; {
                System.out.println("  [UEH " + th.getName() + "] bat duoc: " + ex);
                if (latch != null) latch.countDown();
            });
            return t;
        };
    }

    <span class="tok-comment">// Pattern from JDK 21 ThreadPoolExecutor.afterExecute Javadoc</span>
    static class PoolBatMoiLoi extends ThreadPoolExecutor {
        PoolBatMoiLoi(ThreadFactory tf) {
            super(1, 1, 0L, TimeUnit.MILLISECONDS, new LinkedBlockingQueue&lt;&gt;(), tf);
        }

        @Override
        protected void afterExecute(Runnable r, Throwable t) {
            super.afterExecute(r, t);
            if (t == null &amp;&amp; r instanceof Future&lt;?&gt; f &amp;&amp; f.isDone()) {
                try {
                    f.get();
                } catch (CancellationException ce) {
                    t = ce;
                } catch (ExecutionException ee) {
                    t = ee.getCause();
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
            if (t != null) {
                System.out.println("  [afterExecute] tom duoc loi: " + t);
            }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) pool.execute(): exception thoat ra -&gt; UncaughtExceptionHandler nhan duoc ===");
        CountDownLatch uehLatch = new CountDownLatch(1);
        ExecutorService p1 = Executors.newSingleThreadExecutor(taoFactoryCoHandler("exec", uehLatch));
        p1.execute(() -&gt; { throw new IllegalStateException("loi tu execute()"); });
        p1.shutdown();
        p1.awaitTermination(2, TimeUnit.SECONDS);
        uehLatch.await(2, TimeUnit.SECONDS);

        System.out.println("=== 2) pool.submit() KHONG goi get(): im lang tuyet doi (UEH khong chay) ===");
        ExecutorService p2 = Executors.newSingleThreadExecutor(taoFactoryCoHandler("sub-im", null));
        Future&lt;?&gt; f = p2.submit(() -&gt; { throw new IllegalStateException("loi bi cat trong FutureTask"); });
        p2.shutdown();
        p2.awaitTermination(2, TimeUnit.SECONDS);
        System.out.println("  submit() da chay xong (f.isDone=" + f.isDone() + "), khong co dong UEH nao!");

        System.out.println("=== 3) Goi f.get(): moi loi ra ExecutionException boc nguyen nhan ===");
        try {
            f.get();
        } catch (ExecutionException e) {
            System.out.println("  f.get() nem: " + e.getClass().getSimpleName());
            System.out.println("  e.getCause(): " + e.getCause());
        }

        System.out.println("=== 4) Ghi de ThreadPoolExecutor.afterExecute(): bat duoc ca submit() ===");
        ExecutorService p3 = new PoolBatMoiLoi(taoFactoryCoHandler("safe", null));
        p3.submit(() -&gt; { throw new IllegalStateException("loi trong submit duoc afterExecute tom"); });
        p3.shutdown();
        p3.awaitTermination(2, TimeUnit.SECONDS);

        System.out.println("=== 5) ScheduledExecutorService: loi khong bat lam lich DUNG CAM ===");
        ScheduledExecutorService sched = Executors.newSingleThreadScheduledExecutor(taoFactoryCoHandler("sched", null));
        int[] dem = {0};
        sched.scheduleAtFixedRate(() -&gt; {
            dem[0]++;
            System.out.println("  lich chay lan " + dem[0]);
            if (dem[0] == 2) throw new RuntimeException("loi o lan 2 -&gt; lich chet luon");
        }, 0, 40, TimeUnit.MILLISECONDS);
        Thread.sleep(260);
        sched.shutdownNow();
        System.out.println("  Sau 260 ms (chu ky 40 ms), tong so lan chay chi la: " + dem[0]);
    }
}</code></pre>
<div class="out">=== 1) pool.execute(): exception thoat ra -&gt; UncaughtExceptionHandler nhan duoc ===
  [UEH exec-worker] bat duoc: java.lang.IllegalStateException: loi tu execute()
=== 2) pool.submit() KHONG goi get(): im lang tuyet doi (UEH khong chay) ===
  submit() da chay xong (f.isDone=true), khong co dong UEH nao!
=== 3) Goi f.get(): moi loi ra ExecutionException boc nguyen nhan ===
  f.get() nem: ExecutionException
  e.getCause(): java.lang.IllegalStateException: loi bi cat trong FutureTask
=== 4) Ghi de ThreadPoolExecutor.afterExecute(): bat duoc ca submit() ===
  [afterExecute] tom duoc loi: java.lang.IllegalStateException: loi trong submit duoc afterExecute tom
=== 5) ScheduledExecutorService: loi khong bat lam lich DUNG CAM ===
  lich chay lan 1
  lich chay lan 2
  Sau 260 ms (chu ky 40 ms), tong so lan chay chi la: 2</div>
<p>Notice one subtle detail in case 4: inside <code>afterExecute</code>, we check <code>f.isDone()</code> before calling <code>f.get()</code> so that if a scheduled periodic task is still repeating (not done yet), <code>afterExecute</code> will <strong>not</strong> block the worker thread waiting for the next run or cancellation (which causes a permanent deadlock on a single-thread pool, or when every worker in the pool blocks simultaneously).</p>

<h4>What about CompletableFuture and Spring @Async?</h4>
<p>In modern Java backends, the most common place exceptions vanish is <code>CompletableFuture</code> (and Spring <code>@Async</code> methods returning <code>CompletableFuture</code> — for <code>void</code> <code>@Async</code> methods, Spring delegates uncaught exceptions to <code>AsyncUncaughtExceptionHandler</code> instead). Just like <code>executor.submit()</code>, an uncaught exception inside <code>CompletableFuture.supplyAsync()</code> / <code>runAsync()</code> is captured inside the future and <strong>never triggers <code>UncaughtExceptionHandler</code></strong>. Know three rules (and see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a> for full composition, thread pools, timeouts, and starvation):</p>
<ul>
<li><strong><code>join()</code> vs. <code>get()</code>:</strong> <code>join()</code> throws <strong>unchecked</strong> <code>CompletionException</code> wrapping the real cause; <code>get()</code> throws <strong>checked</strong> <code>ExecutionException</code> wrapping the real cause (plus <code>InterruptedException</code>).</li>
<li><strong>Recover or observe in the pipeline:</strong> attach <code>.exceptionally(ex -&gt; ...)</code> for fallback values, or <code>.handle((val, ex) -&gt; ...)</code> / <code>.whenComplete((val, ex) -&gt; ...)</code> to inspect both success and failure.</li>
<li><strong>Unwrap <code>CompletionException</code>:</strong> inside <code>exceptionally</code> / <code>handle</code>, <code>ex</code> is usually a <code>CompletionException</code> wrapping your original exception, so check <code>ex.getCause()</code> before matching specific domain types.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// 06c-completablefuture-loi.java — CompletableFuture: silent errors, join() vs get(), exceptionally() and handle()</span>
import java.util.concurrent.*;

class CompletableFutureLoiDemo {
    static String fetchPrice(boolean fail) {
        if (fail) throw new IllegalStateException("cong gia tam ngung");
        return "250000 VND";
    }

    public static void main(String[] args) {
        System.out.println("=== 1) CompletableFuture bo quen: loi nam im trong Future ===");
        CompletableFuture&lt;String&gt; cf = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true));
        while (!cf.isDone()) Thread.onSpinWait();
        System.out.println("  isCompletedExceptionally = " + cf.isCompletedExceptionally() + " (khong he in ra console)");

        System.out.println("=== 2) join() nem unchecked CompletionException; get() nem checked ExecutionException ===");
        try {
            cf.join();
        } catch (CompletionException e) {
            System.out.println("  join() nem: " + e.getClass().getSimpleName() + " | cause: " + e.getCause());
        }
        try {
            cf.get();
        } catch (ExecutionException e) {
            System.out.println("  get()  nem: " + e.getClass().getSimpleName() + " | cause: " + e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        System.out.println("=== 3) Xu ly dung bang exceptionally() va handle() ===");
        String fallback = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true))
                .exceptionally(ex -&gt; "gia mac dinh (do: " + ex.getCause().getMessage() + ")")
                .join();
        System.out.println("  exceptionally -&gt; " + fallback);

        String handled = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true))
                .handle((val, ex) -&gt; {
                    if (ex != null) {
                        Throwable root = (ex instanceof CompletionException &amp;&amp; ex.getCause() != null)
                                ? ex.getCause() : ex;
                        return "da ghi nhan loi: " + root.getClass().getSimpleName() + " - " + root.getMessage();
                    }
                    return val;
                })
                .join();
        System.out.println("  handle        -&gt; " + handled);
    }
}</code></pre>
<div class="out">=== 1) CompletableFuture bo quen: loi nam im trong Future ===
  isCompletedExceptionally = true (khong he in ra console)
=== 2) join() nem unchecked CompletionException; get() nem checked ExecutionException ===
  join() nem: CompletionException | cause: java.lang.IllegalStateException: cong gia tam ngung
  get()  nem: ExecutionException | cause: java.lang.IllegalStateException: cong gia tam ngung
=== 3) Xu ly dung bang exceptionally() va handle() ===
  exceptionally -&gt; gia mac dinh (do: cong gia tam ngung)
  handle        -&gt; da ghi nhan loi: IllegalStateException - cong gia tam ngung</div>

<h3>7. Proper exception chaining, custom business exception design, multi-catch, and precise rethrow</h3>
<p>You already know from Spring Boot 1.4 to pass the original <code>Throwable cause</code> into <code>super(message, cause)</code> instead of passing <code>e.getMessage()</code>. At the 3–4-year level, four additional chaining rules plus two design/language rules separate clean production code from noisy or brittle code:</p>
<ol>
<li><strong>Translate exceptions at layer boundaries with structured context:</strong> A payment service should not leak low-level <code>SocketTimeoutException</code> to controllers, nor erase it. Wrap it in a domain/integration exception that carries typed fields (such as <code>orderId</code> and <code>retryable</code>) alongside the original <code>cause</code> so callers, retry policies, and structured logs don't have to parse error strings with regex.</li>
<li><strong>Use <code>initCause(Throwable)</code> for legacy exception classes</strong> that lack a <code>(String, Throwable)</code> constructor. You can only call <code>initCause</code> once (and never with <code>this</code>).</li>
<li><strong>Restore the interrupt flag when wrapping <code>InterruptedException</code>:</strong> when a method catches checked <code>InterruptedException</code> and wraps it into an unchecked exception, the JVM has already <strong>cleared</strong> the thread's interrupt status. If you don't call <code>Thread.currentThread().interrupt()</code> before throwing, upper shutdown loops will never notice that the thread was asked to stop (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">lesson 8.1</a>).</li>
<li><strong>Never "log and throw" at every layer:</strong> logging <code>log.error("failed", e)</code> in repository, again in service, and again in controller turns ONE failure into three giant 80-line stack traces in your log aggregator. Either handle and log at the boundary, or wrap with context and throw upward — pick one per layer.</li>
</ol>
<h4>Designing custom business exceptions, catch ordering, multi-catch, and precise rethrow</h4>
<ul>
<li><strong>Should business exceptions disable stack traces (<code>writableStackTrace = false</code>)?</strong> Connecting directly back to Section 1: keep stack traces <strong>ON</strong> (the default) for unexpected bugs, I/O errors, and 5xx system failures — you need the trace to debug them. For high-frequency, expected domain rejections (4xx such as "insufficient stock" or "coupon expired"), first consider returning <code>Optional</code> or a sealed <code>Result</code>; if your framework requires throwing (for example, to trigger Spring <code>@Transactional</code> rollback and map cleanly in <code>@RestControllerAdvice</code>), you <em>can</em> pass <code>super(message, null, true, false)</code> — keeping <code>enableSuppression = true</code> while setting <code>writableStackTrace = false</code> — <strong>only when</strong> the exception carries structured context (<code>errorCode</code>, <code>orderId</code>) and is logged at <code>WARN</code>/<code>INFO</code> without needing a stack trace.</li>
<li><strong><code>catch</code> subclass-before-superclass ordering &amp; multi-catch:</strong> the JVM evaluates <code>catch</code> clauses top to bottom, so a more specific subclass (e.g., <code>SocketTimeoutException</code>) must appear <strong>before</strong> its superclass (<code>IOException</code>) — otherwise <code>javac</code> rejects the second block as unreachable. When two unrelated types share the same handler, combine them with multi-catch (<code>catch (SocketTimeoutException | ReflectiveOperationException e)</code>): alternatives cannot be in a parent–child hierarchy, and <code>e</code> is <strong>implicitly <code>final</code></strong>.</li>
<li><strong>Precise rethrow (JLS §11.2.2, Java 7+):</strong> if you write <code>catch (Exception e) { ... throw e; }</code> and never reassign <code>e</code>, <code>javac</code> narrows the rethrown type to only the checked exceptions actually thrown inside <code>try</code> (for example <code>IOException</code> and <code>ReflectiveOperationException</code>), so the method signature stays narrow instead of being forced to declare <code>throws Exception</code>.</li>
</ul>
<p>Run <code>07-boc-nguyen-nhan.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 07-boc-nguyen-nhan.java — Exception translation, initCause, interrupt flag, business exception design, multi-catch &amp; precise rethrow</span>
import java.io.IOException;
import java.net.SocketTimeoutException;

class BocNguyenNhanDemo {
    static class ThanhToanException extends RuntimeException {
        final String maDon;
        final boolean coTheThuLai;

        ThanhToanException(String maDon, boolean coTheThuLai, String message, Throwable cause) {
            super(message, cause);
            this.maDon = maDon;
            this.coTheThuLai = coTheThuLai;
        }
    }

    <span class="tok-comment">// Expected high-frequency business exception (4xx): keep enableSuppression=true, disable writableStackTrace=false</span>
    static class BusinessRuleException extends RuntimeException {
        final String errorCode;
        final String orderId;

        BusinessRuleException(String errorCode, String orderId, String message) {
            super(message, null, true, false);
            this.errorCode = errorCode;
            this.orderId = orderId;
        }
    }

    static void preciseRethrowDemo(boolean ioFail) throws IOException, ReflectiveOperationException {
        try {
            if (ioFail) throw new SocketTimeoutException("gateway timeout");
            throw new ClassNotFoundException("com.demo.MissingPlugin");
        } catch (Exception e) { <span class="tok-comment">// e is effectively final -&gt; JLS 11.2.2 infers IOException | ReflectiveOperationException</span>
            System.out.println("  [precise rethrow] ghi nhan truoc khi nem lai: " + e.getClass().getSimpleName());
            throw e;
        }
    }

    static void goiCongThanhToan(String maDon) throws IOException {
        throw new SocketTimeoutException("Read timed out after 3000 ms");
    }

    static void xuLyDon(String maDon) {
        try {
            goiCongThanhToan(maDon);
        } catch (IOException e) {
            <span class="tok-comment">// Translate infra exception -&gt; domain exception + keep cause + structured context</span>
            throw new ThanhToanException(maDon, true,
                    "Khong ket noi duoc cong thanh toan cho don " + maDon, e);
        }
    }

    static void choCongViec() {
        try {
            Thread.currentThread().interrupt(); <span class="tok-comment">// simulate interruption</span>
            Thread.sleep(100);
        } catch (InterruptedException e) {
            <span class="tok-comment">// MUST restore interrupt flag before wrapping into unchecked</span>
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Bi ngat khi cho xac nhan thanh toan", e);
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1) Boc nguyen nhan co ngu canh co cau truc ===");
        try {
            xuLyDon("ORD-9021");
        } catch (ThanhToanException e) {
            System.out.println("  maDon=" + e.maDon + ", coTheThuLai=" + e.coTheThuLai);
            System.out.println("  ngoai: " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  goc  : " + e.getCause());
        }

        System.out.println("=== 2) initCause() khi lop ngoai le khong co constructor nhan Throwable ===");
        IllegalArgumentException ex = new IllegalArgumentException("Cau hinh cong thanh toan sai");
        ex.initCause(new NumberFormatException("For input string: &#92;"abc&#92;""));
        System.out.println("  ngoai: " + ex);
        System.out.println("  cause: " + ex.getCause());

        System.out.println("=== 3) Boc InterruptedException phai khoi phuc co interrupt ===");
        try {
            choCongViec();
        } catch (IllegalStateException e) {
            System.out.println("  bat: " + e.getMessage() + " | cause=" + e.getCause().getClass().getSimpleName());
            System.out.println("  isInterrupted() sau khi bat = " + Thread.currentThread().isInterrupted());
            Thread.interrupted(); <span class="tok-comment">// clear flag after checking</span>
        }

        System.out.println("=== 4) Ngoai le nghiep vu tat stack trace co chu dich ===");
        try {
            throw new BusinessRuleException("INSUFFICIENT_STOCK", "ORD-9021", "Khong du ton kho");
        } catch (BusinessRuleException e) {
            System.out.println("  code=" + e.errorCode + ", orderId=" + e.orderId
                    + ", stackFrames=" + e.getStackTrace().length);
        }

        System.out.println("=== 5) Multi-catch va precise rethrow (JLS 11.2.2) ===");
        try {
            preciseRethrowDemo(true);
        } catch (SocketTimeoutException | ReflectiveOperationException e) {
            System.out.println("  multi-catch bat duoc: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        } catch (IOException e) {
            System.out.println("  lop cha IOException: " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Boc nguyen nhan co ngu canh co cau truc ===
  maDon=ORD-9021, coTheThuLai=true
  ngoai: ThanhToanException: Khong ket noi duoc cong thanh toan cho don ORD-9021
  goc  : java.net.SocketTimeoutException: Read timed out after 3000 ms
=== 2) initCause() khi lop ngoai le khong co constructor nhan Throwable ===
  ngoai: java.lang.IllegalArgumentException: Cau hinh cong thanh toan sai
  cause: java.lang.NumberFormatException: For input string: "abc"
=== 3) Boc InterruptedException phai khoi phuc co interrupt ===
  bat: Bi ngat khi cho xac nhan thanh toan | cause=InterruptedException
  isInterrupted() sau khi bat = true
=== 4) Ngoai le nghiep vu tat stack trace co chu dich ===
  code=INSUFFICIENT_STOCK, orderId=ORD-9021, stackFrames=0
=== 5) Multi-catch va precise rethrow (JLS 11.2.2) ===
  [precise rethrow] ghi nhan truoc khi nem lai: SocketTimeoutException
  multi-catch bat duoc: SocketTimeoutException: gateway timeout</div>

<h3>8. How teams do this in production</h3>
<div class="note-ct">When running a Java backend inside Docker on a VPS (just like you run Node.js/Express on cuongthai.com, or during your upcoming OJT at a software outsourcing company), clean exception discipline shows up in four concrete team standards:</div>
<ul>
<li><strong>Code review checklist:</strong> reject any PR with <code>return</code> or <code>throw</code> inside <code>finally</code>, empty <code>catch</code> blocks, fire-and-forget <code>executor.submit()</code> without a custom <code>afterExecute()</code> or task wrapper, <code>scheduleAtFixedRate</code> without an outer <code>try/catch</code> inside the runnable, or "log-and-throw" duplicated across service and controller.</li>
<li><strong>Production JVM flags for OOM safety:</strong> run containerized services with <code>-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps</code> (mounted volume) and <code>-XX:+ExitOnOutOfMemoryError</code> so the orchestrator restarts a clean pod instead of serving corrupted requests from a zombie JVM. Only add <code>-XX:-OmitStackTraceInFastThrow</code> if you are actively hunting a stackless hot-path exception and earlier logs already rolled over.</li>
<li><strong>Observability and alert hygiene:</strong> separate expected client/domain errors (HTTP 4xx — log at <code>WARN</code> or <code>INFO</code> without waking on-call engineers, include structured <code>requestId</code>/<code>orderId</code>) from unexpected system failures (HTTP 5xx — log full stack trace at <code>ERROR</code> and increment an error-rate metric/alert).</li>
<li><strong>Async boundaries:</strong> wrap every background runnable/scheduled job with a top-level decorator that logs <code>Throwable</code> (and rethrows <code>Error</code>), propagates MDC/trace IDs, and increments a failure counter — never rely solely on <code>UncaughtExceptionHandler</code> when using <code>submit()</code> or <code>CompletableFuture</code>.</li>
</ul>

<h3>9. What interviewers will ask (1–4 years experience)</h3>
<p>The basics (checked vs. unchecked, <code>@Transactional</code> rollback, basic <code>try-with-resources</code>) are already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>. Here are the five deeper questions that test 1–4-year Java Core mastery:</p>
<ol>
<li><strong>[Fresher / 1 yr] What does <code>int x = 1; try { return x; } finally { x = 2; }</code> return — and what if <code>x</code> were a <code>StringBuilder</code>?</strong><br>
<em>Model answer:</em> For <code>int</code>, it returns <code>1</code>; for <code>StringBuilder</code> with <code>sb.append(...)</code> in <code>finally</code>, the caller sees the appended text. Before running the inlined <code>finally</code> block, <code>javac</code> evaluates the return expression and saves a copy in a hidden local variable slot — a copy of the primitive value <code>1</code>, or a copy of the object reference pointing to the same mutable heap object.<br>
<em>"Why" follow-up:</em> What happens if <code>finally</code> itself contains a <code>return</code> statement? (It discards both the saved slot and any exception thrown in <code>try</code>.)<br>
<em>Common mistake:</em> Answering "2 because <code>finally</code> always runs before returning", without distinguishing primitive snapshot vs. object mutation.</li>

<li><strong>[1–2 yrs] Why is throwing exceptions expensive, and why can a production <code>NullPointerException</code> suddenly show zero stack trace lines?</strong><br>
<em>Model answer:</em> Constructing a <code>Throwable</code> calls native <code>fillInStackTrace()</code>, which walks active stack frames on the thread (up to <code>-XX:MaxJavaStackTraceDepth</code>, default 1024), so cost grows with stack depth (50–100+ frames in Spring). When HotSpot C2 JIT profiles the same <strong>implicit JVM-generated exception</strong> (such as NPE on dereference, <code>/ 0</code> <code>ArithmeticException</code>, or AIOOBE) thrown repeatedly at a hot site, its default <code>-XX:+OmitStackTraceInFastThrow</code> switches to a pre-allocated stackless instance for speed (note: explicit <code>throw new NullPointerException()</code> in Java code is not optimized this way, and activation depends on C2 profiling rather than a fixed count). Find the real trace in the earliest logs after startup, or disable it temporarily with <code>-XX:-OmitStackTraceInFastThrow</code>.<br>
<em>"Why" follow-up:</em> Does an empty <code>try/catch</code> block slow down the happy path when no exception is thrown? (No — exception handlers live in the bytecode <code>Exception table</code> and are only consulted on <code>athrow</code>.)<br>
<em>Common mistake:</em> Blaming the logging framework for stripping the stack trace, or claiming <code>try/catch</code> itself makes normal code slow.</li>

<li><strong>[2–3 yrs] Why does an exception disappear with <code>executor.submit()</code> even when you set an <code>UncaughtExceptionHandler</code> on the thread factory?</strong><br>
<em>Model answer:</em> <code>execute()</code> lets the exception escape <code>task.run()</code> in <code>ThreadPoolExecutor.runWorker()</code>, killing the worker thread and invoking <code>Thread.dispatchUncaughtException()</code>. By contrast, <code>submit()</code> wraps the task in a <code>FutureTask</code> whose <code>run()</code> catches <code>Throwable</code> and stores it via <code>setException()</code>. The worker returns normally, so <code>UncaughtExceptionHandler</code> is never called; the exception surfaces only when someone calls <code>future.get()</code> (wrapped in <code>ExecutionException</code>) — or if you override <code>ThreadPoolExecutor.afterExecute()</code> to inspect completed <code>Future</code> tasks.<br>
<em>"Why" follow-up:</em> What happens if a <code>ScheduledExecutorService.scheduleAtFixedRate()</code> task throws an uncaught exception? (It is swallowed AND silently cancels all future executions of that schedule.)<br>
<em>Common mistake:</em> Saying "just attach a <code>DefaultUncaughtExceptionHandler</code>" — it still does nothing for <code>submit()</code>.</li>

<li><strong>[3–4 yrs] Name different kinds of <code>OutOfMemoryError</code>, and explain whether a backend service should catch <code>OutOfMemoryError</code> to recover.</strong><br>
<em>Model answer:</em> Key variants include <code>Java heap space</code> (heap full), <code>GC overhead limit exceeded</code> (GC thrashing), <code>Metaspace</code> (class/classloader leak), <code>direct buffer memory</code> (off-heap NIO/Netty buffers), <code>Requested array size exceeds VM limit</code>, and <code>unable to create native thread</code> (OS thread/memory limit). In business code you should <strong>not</strong> catch and swallow OOM because the JVM state and locks may already be corrupted; instead configure <code>-XX:+HeapDumpOnOutOfMemoryError</code> and <code>-XX:+ExitOnOutOfMemoryError</code> so the orchestrator restarts the container cleanly.<br>
<em>"Why" follow-up:</em> How is Java's <code>OutOfMemoryError</code> different from Linux/Docker <code>OOMKilled</code> (exit code 137)? (OOMError is thrown inside the JVM when hitting a JVM limit like <code>-Xmx</code>; <code>OOMKilled</code> is the Linux kernel sending <code>SIGKILL</code> because total container RSS — heap + Metaspace + thread stacks + direct buffers — exceeded the cgroup memory limit, so Java gets no chance to run <code>finally</code> or write a heap dump.)<br>
<em>Common mistake:</em> Thinking every OOM means "increase <code>-Xmx</code>" — raising <code>-Xmx</code> actually makes <code>unable to create native thread</code> and Docker <code>OOMKilled</code> <em>worse</em> by leaving less native memory!</li>

<li><strong>[3–4 yrs] Your logs show hundreds of <code>NoClassDefFoundError: Could not initialize class X</code>, yet <code>X.class</code> is definitely inside the JAR. What happened?</strong><br>
<em>Model answer:</em> The very first time the JVM initialized class <code>X</code>, its static initializer (<code>&lt;clinit&gt;</code>) failed and the JVM permanently marked class <code>X</code> as erroneous. Per JVMS §5.5, if <code>&lt;clinit&gt;</code> threw a non-<code>Error</code> exception, the JVM wrapped it in <code>ExceptionInInitializerError</code>; if <code>&lt;clinit&gt;</code> threw an <code>Error</code> directly (such as <code>OutOfMemoryError</code>), that <code>Error</code> propagated unwrapped — yet in both cases class <code>X</code> is marked erroneous, so every subsequent access fails with <code>NoClassDefFoundError: Could not initialize class X</code>. Look for the original failure (or its chained cause in modern JDKs) to find the real root cause, such as a missing environment variable parsed in a <code>static</code> field.<br>
<em>"Why" follow-up:</em> How is <code>NoClassDefFoundError</code> different from <code>ClassNotFoundException</code>? (<code>ClassNotFoundException</code> is a checked exception when dynamically loading by name via <code>Class.forName</code> fails; <code>NoClassDefFoundError</code> is an <code>Error</code> when a class existed at compile time but is missing at runtime or failed static initialization.)<br>
<em>Common mistake:</em> Treating it purely as a Maven/classpath dependency issue and missing the failing <code>static</code> block.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-chi-phi-stacktrace.java</code> on your machine, then add a third depth <code>100</code> to the loop and observe how the gap between normal exceptions and <code>if</code> / stackless exceptions widens.</li>
<li>Run <code>02-fast-throw.java</code> twice: once normally and once with <code>-XX:-OmitStackTraceInFastThrow</code>. Record at which iteration HotSpot drops the stack trace on your machine.</li>
<li>In <code>04-twr-suppressed.java</code>, write a helper method <code>closeAll(List&lt;AutoCloseable&gt; list)</code> that closes every item in reverse order without using <code>try-with-resources</code>, keeping the first failure as primary and attaching every later failure via <code>addSuppressed()</code>. Verify it with three failing <code>Kenh</code> instances.</li>
<li>In <code>06-exception-trong-luong.java</code>, fix case 5 (<code>scheduleAtFixedRate</code>) by wrapping the task body in <code>try { ... } catch (Exception e) { ... }</code> so that after the error on run 2, runs 3, 4, 5 continue normally and the error is logged.</li>
</ol>
<p><strong>Done when:</strong> you see depth 100 take noticeably longer than depth 50 in <code>01-chi-phi-stacktrace.java</code>; <code>02-fast-throw.java</code> prints <code>Mat stack trace: 0</code> only with <code>-XX:-OmitStackTraceInFastThrow</code>; your <code>closeAll</code> prints 1 primary + 2 suppressed errors; and your fixed scheduler prints at least 5 runs within 260 ms.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">fillInStackTrace()</span><span class="v">Native <code>Throwable</code> method that walks active frames on the current thread's stack (up to <code>-XX:MaxJavaStackTraceDepth</code>, default 1024) during exception construction.</span></div>
<div class="kv"><span class="k">OmitStackTraceInFastThrow</span><span class="v">Default HotSpot C2 JIT optimization that replaces repeated implicit JVM-generated exceptions at hot sites with a pre-allocated stackless instance.</span></div>
<div class="kv"><span class="k">Exception table</span><span class="v">Bytecode metadata table per method mapping bytecode offset ranges (<code>from..to</code>) to <code>catch</code>/<code>finally</code> handler targets.</span></div>
<div class="kv"><span class="k">Suppressed exception</span><span class="v">Secondary exception (usually from <code>AutoCloseable.close()</code>) attached to a primary exception via <code>addSuppressed()</code> so neither is lost.</span></div>
<div class="kv"><span class="k">OutOfMemoryError</span><span class="v">JVM <code>Error</code> with specific sub-causes (heap, Metaspace, direct buffer, array limit, native threads) depending on which memory region failed.</span></div>
<div class="kv"><span class="k">ExceptionInInitializerError</span><span class="v"><code>Error</code> wrapping a non-<code>Error</code> exception thrown by a class's <code>&lt;clinit&gt;</code>; subsequent references to that class throw <code>NoClassDefFoundError</code>.</span></div>
<div class="kv"><span class="k">FutureTask.setException()</span><span class="v">Internal step inside <code>submit()</code> tasks that catches <code>Throwable</code> and stores it inside the <code>Future</code> instead of letting it reach <code>UncaughtExceptionHandler</code>.</span></div>
<div class="kv"><span class="k">Exception translation</span><span class="v">Wrapping a lower-layer exception into a higher-layer domain exception with structured context while preserving the original <code>cause</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Constructing an exception is expensive because <code>fillInStackTrace()</code> walks active stack frames (up to 1024 by default via <code>-XX:MaxJavaStackTraceDepth</code>), and cost grows with depth; never use exceptions for expected control flow.</li>
<li>HotSpot's default <code>-XX:+OmitStackTraceInFastThrow</code> strips stack traces from repeated implicit JVM-generated exceptions at hot C2 sites (not explicit <code>throw new ...</code>) — check early logs or disable it temporarily when diagnosing stackless NPEs.</li>
<li><code>javac</code> snapshots the return expression before running an inlined copy of <code>finally</code>; never put <code>return</code> or <code>throw</code> in <code>finally</code>, and remember <code>finally</code> does not run on infinite loops/deadlocks, <code>System.exit</code>, <code>SIGKILL</code>, or dying daemon threads.</li>
<li><code>try-with-resources</code> desugars into nested handlers calling <code>addSuppressed()</code>, closes resources in reverse order, closes already-opened resources on constructor failure, and keeps every error visible (always declare wrapped streams as separate variables).</li>
<li>Read every word after <code>OutOfMemoryError:</code> to identify the failing region, never swallow <code>Error</code> in business logic, and configure <code>-XX:+ExitOnOutOfMemoryError</code> + <code>-XX:+HeapDumpOnOutOfMemoryError</code> in containers.</li>
<li><code>executor.submit()</code>, <code>ScheduledExecutorService</code>, and <code>CompletableFuture</code> capture exceptions without invoking <code>UncaughtExceptionHandler</code>; always inspect <code>Future</code> (or override <code>afterExecute()</code> with <code>isDone()</code>) and attach <code>exceptionally()</code>/<code>handle()</code> (knowing <code>join()</code> throws unchecked <code>CompletionException</code> while <code>get()</code> throws checked <code>ExecutionException</code>).</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Throwable</span><span class="lc-sub">Official contract for fillInStackTrace(), writableStackTrace, enableSuppression, addSuppressed(), and initCause().</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 §14.20.3 — try-with-resources</span><span class="lc-sub">Exact language specification of resource closing order and suppressed exception rules.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Troubleshooting Guide</span><span class="lc-sub">Oracle's official guide to diagnosing every OutOfMemoryError variant, StackOverflowError, and JVM crash.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — ThreadPoolExecutor.java</span><span class="lc-sub">Read runWorker() and the afterExecute() Javadoc pattern for trapping exceptions inside FutureTask.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JDK 21 java Command Reference</span><span class="lc-sub">Official flag reference for -XX:+ExitOnOutOfMemoryError, -XX:+HeapDumpOnOutOfMemoryError, and -XX:-OmitStackTraceInFastThrow.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Exception chuyên sâu</span>
<h2>Exception không miễn phí và cũng không tự la lên: đo fillInStackTrace, soi bytecode bẫy finally và suppressed bằng javap, phân biệt các loại Error và tóm sống exception mất tích trong thread pool</h2>
<p class="lead">Ai học Java cũng biết <code>try / catch / finally</code> và checked/unchecked exception (ngoại lệ kiểm tra lúc biên dịch / lúc chạy). Nhưng khi đi làm thật và vào vòng phỏng vấn Java backend mức 3–4 năm, những lỗi kéo cả nhóm dậy lúc 2 giờ sáng lại nằm sâu hơn một tầng: một vòng lặp kiểm tra dữ liệu bằng cách ném exception đốt sạch CPU trong <code>fillInStackTrace()</code>, một lỗi <code>NullPointerException</code> trên production bỗng dưng <strong>mất sạch mọi dòng stack trace</strong> (vết ngăn xếp lời gọi), khối <code>finally</code> âm thầm sửa giá trị đối tượng trả về hoặc xoá sổ lỗi gốc, một lỗi <code>OutOfMemoryError</code> xảy ra <em>ngoài</em> vùng nhớ heap, hay tác vụ nền gửi qua <code>executor.submit()</code> chết im lặng không để lại một dòng log nào. Trong bài này, bạn sẽ tự tay chạy 8 chương trình trên JDK 21, đọc bytecode bằng <code>javap -c</code> và đọc thẳng mã nguồn OpenJDK 21 của <code>ThreadPoolExecutor.java</code> và <code>Thread.java</code> để nhìn tận mắt từng cơ chế.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Đo được chi phí thật khi tạo exception ở ngăn xếp nông và ngăn xếp sâu, giải thích <code>Throwable.fillInStackTrace()</code> làm gì bên trong JVM, và tái hiện được tối ưu <code>-XX:-OmitStackTraceInFastThrow</code> của trình biên dịch HotSpot.</li>
<li>Đọc được bytecode từ <code>javap -c</code> để giải thích trọn vẹn năm bẫy <code>finally</code>: ghi đè <code>return</code>, sửa biến nguyên thuỷ khác gì sửa đối tượng khả biến (mutable), ném lỗi trong <code>finally</code>, và các trường hợp <code>finally</code> không chạy.</li>
<li>Đọc được bytecode mà <code>javac</code> tự sinh cho <code>try-with-resources</code>, xử lý đúng các ca góc của <code>addSuppressed()</code> (ngoại lệ bị đè), và biết cách gắn <code>addSuppressed</code> thủ công khi viết mã dọn dẹp / rollback (hoàn tác).</li>
<li>Phân biệt sáu thông điệp <code>OutOfMemoryError</code> hay gặp nhất cùng <code>StackOverflowError</code> và chuỗi <code>ExceptionInInitializerError</code> → <code>NoClassDefFoundError</code>, đồng thời biết khi nào bắt <code>Error</code> là lợi và khi nào tạo ra dịch vụ "thây ma".</li>
<li>Lần thẳng trong mã nguồn JDK 21 của <code>ThreadPoolExecutor.runWorker()</code> và bytecode <code>FutureTask.run()</code> để chứng minh vì sao <code>execute()</code> kích hoạt <code>UncaughtExceptionHandler</code> còn <code>submit()</code> lại nuốt trọn exception, và cách chặn đứng bằng <code>afterExecute()</code>.</li>
<li>Dịch và bọc nguyên nhân (exception chaining) qua các tầng kiến trúc kèm ngữ cảnh có cấu trúc, tránh bẫy log-and-throw (vừa log vừa ném lặp tầng) và giữ nguyên cờ ngắt (interrupt flag) của luồng.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-6-1-ngoai-le">PRO192 — 6.1 try, catch, finally &amp; throw</a> dạy cú pháp cơ bản; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot — 1.4 Exception: checked vs unchecked</a> đã giảng cây gia phả <code>Throwable</code>, vì sao Spring ưu tiên unchecked exception cho lỗi nghiệp vụ và quy tắc rollback của <code>@Transactional</code>, <code>try-with-resources</code> cơ bản và <code>@RestControllerAdvice</code>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Gỡ lỗi có phương pháp — 2.2 Stack trace Java</a> đã dạy Helpful NPE (JEP 358) và cách đọc bức tường <code>Caused by</code> của Spring. Bài này <strong>không giảng lại</strong> các phần nền hay lặp lại ví dụ ở đó — ta đi thẳng vào bên trong JVM, bytecode, các loại <code>Error</code> và bẫy đa luồng.</p></div>

<h3>0. Chuẩn bị và chuỗi chạy thử từng bước</h3>
<p>Bạn chỉ cần máy có JDK 21 (<code>java -version</code> in ra 21) và cửa sổ terminal. Đặt cả tám tệp demo vào một thư mục rồi chạy lần lượt (chạy tệp mã nguồn đơn theo JEP 330 từ Java 11; tệp bắt đầu bằng chữ số nên lớp bên trong không ghi <code>public</code>):</p>
<pre><code class="language-bash">java 01-chi-phi-stacktrace.java                             <span class="tok-comment"># mục 1: đo chi phí fillInStackTrace</span>
javap -p java.lang.Throwable                                <span class="tok-comment"># mục 1: soi hàm native fillInStackTrace</span>
java 02-fast-throw.java                                     <span class="tok-comment"># mục 2: thấy HotSpot tự bỏ stack trace</span>
java -XX:-OmitStackTraceInFastThrow 02-fast-throw.java      <span class="tok-comment"># mục 2: giữ đủ mọi stack trace</span>
java 03-bay-finally.java                                    <span class="tok-comment"># mục 3: năm hành vi của finally</span>
javac -d build 03-bay-finally.java &amp;&amp; javap -c -p -cp build BayFinally
java 04-twr-suppressed.java                                 <span class="tok-comment"># mục 4: bốn ca góc của suppressed</span>
javac -d build 04-twr-suppressed.java &amp;&amp; javap -c -p -cp build TwrSuppressedDemo
java -Xmx32m -XX:MaxDirectMemorySize=8m 05-cac-loai-error.java   <span class="tok-comment"># mục 5: OOM, lỗi static và SOE</span>
java 06-exception-trong-luong.java                          <span class="tok-comment"># mục 6: execute vs submit vs lịch định kỳ</span>
javap -c -p java.util.concurrent.FutureTask                 <span class="tok-comment"># mục 6: bytecode bắt Throwable trong FutureTask</span>
java 06c-completablefuture-loi.java                         <span class="tok-comment"># mục 6: CompletableFuture join/get/handle</span>
java 07-boc-nguyen-nhan.java                                <span class="tok-comment"># mục 7: bọc nguyên nhân, thiết kế ngoại lệ, multi-catch</span></code></pre>
<p>Mọi khung kết quả bên dưới đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9, macOS arm64, 10 lõi</strong> — thời gian đo và ngưỡng biên dịch JIT trên máy bạn sẽ khác; các bài đo thời gian đều đã chạy nhiều lần để kiểm chứng xu hướng ổn định).</p>

<h3>1. Chi phí thật của exception: bên trong Throwable.fillInStackTrace()</h3>
<p>Liên tưởng đời thường: hãy tưởng tượng một nhân viên kiểm tra chất lượng (QC) trong nhà máy. Kiểm tra điều kiện bằng lệnh <code>if</code> giống như liếc mắt nhìn nhãn dán khi thùng hàng trôi qua băng chuyền. Còn ném một exception giống như giật dây dừng khẩn cấp rồi ngồi viết một <strong>biên bản sự cố liệt kê đủ mọi trạm làm việc mà thùng hàng đã đi qua từ cổng kho tới đây</strong>. Dây chuyền càng dài (ngăn xếp lời gọi càng sâu), biên bản càng dày và càng tốn thời gian.</p>
<p>Điều bất ngờ là biên bản đó được tạo ra ngay lúc gọi <code>new SomeException(...)</code> — <strong>ngay cả trước khi lệnh <code>throw</code> chạy</strong>. Soi lớp <code>java.lang.Throwable</code> bằng <code>javap -p java.lang.Throwable</code> (trích từ <code>01b-javap-throwable.txt</code>):</p>
<div class="out">public class java.lang.Throwable implements java.io.Serializable {
…
  private transient java.lang.Object backtrace;
  private java.lang.String detailMessage;
…
  private java.lang.Throwable cause;
  private java.lang.StackTraceElement[] stackTrace;
  private transient int depth;
…
  private java.util.List&lt;java.lang.Throwable&gt; suppressedExceptions;
…
  protected java.lang.Throwable(java.lang.String, java.lang.Throwable, boolean, boolean);
…
  public synchronized java.lang.Throwable fillInStackTrace();
  private native java.lang.Throwable fillInStackTrace(int);
…
  public final synchronized void addSuppressed(java.lang.Throwable);
  public final synchronized java.lang.Throwable[] getSuppressed();
}</div>
<p>Nhìn kỹ các trường và phương thức trên để thấy dòng chảy bốn bước bên trong JVM:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạy hàm khởi tạo</span><span class="lz-d"><code>new IllegalArgumentException(...)</code> gọi <code>fillInStackTrace()</code> trừ khi tham số <code>writableStackTrace</code> (cho phép ghi vết ngăn xếp) là <code>false</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Duyệt stack ở tầng native</span><span class="lz-d">Hàm <code>private native fillInStackTrace(int)</code> đi ngược từng khung gọi (stack frame) đang sống của luồng hiện tại (tối đa theo cờ <code>-XX:MaxJavaStackTraceDepth</code>, mặc định <strong>1024</strong> frame) và lưu ảnh chụp gọn vào trường <code>backtrace</code> cùng độ sâu <code>depth</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gỡ ngăn xếp khi throw</span><span class="lz-d">Khi gặp lệnh bytecode <code>athrow</code>, JVM tra bảng ngoại lệ (<code>Exception table</code>) của từng phương thức đi ngược lên cho tới khi gặp nhánh <code>catch</code> khớp kiểu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng mảng StackTraceElement</span><span class="lz-d">Khi gọi <code>getStackTrace()</code> hoặc <code>printStackTrace()</code>, JVM mới chuyển dữ liệu thô trong <code>backtrace</code> thành mảng đối tượng <code>StackTraceElement[]</code> (tên lớp, hàm, tệp, dòng).</span></div>
</div>
<p>Trong một request Spring Boot thật, phương thức controller của bạn nằm chồng lên Tomcat, chuỗi Servlet Filter, Spring Security, DispatcherServlet, proxy AOP và interceptor — ngăn xếp gọi sâu <strong>50 đến hơn 100 frame</strong> là chuyện hằng ngày. Hãy đo thật bốn chế độ cạnh nhau ở độ sâu 5 và độ sâu 50 trong <code>01-chi-phi-stacktrace.java</code>: rẽ nhánh <code>if</code> thường, ném rồi bắt <strong>mà không gọi</strong> <code>getStackTrace()</code> (tách riêng Bước 2: chỉ <code>fillInStackTrace()</code>), ném rồi gọi <code>getStackTrace()</code> (Bước 2 + Bước 4), và ném exception tắt stack trace (<code>super(msg, null, false, false)</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 01-chi-phi-stacktrace.java — Đo chi phí tạo exception có và không có stack trace ở hai độ sâu</span>
class ChiPhiStackTrace {
    static final int SO_LAN = 100_000;

    static class LoiKhongTrace extends RuntimeException {
        LoiKhongTrace(String msg) {
            super(msg, null, false, false); <span class="tok-comment">// enableSuppression=false, writableStackTrace=false</span>
        }
    }

    static int goiSau(int doSau, int cheDo) {
        if (doSau &gt; 0) return goiSau(doSau - 1, cheDo);
        return switch (cheDo) {
            case 0 -&gt; -1;                                    <span class="tok-comment">// kiểm tra thường, không exception</span>
            case 1 -&gt; {
                try { throw new IllegalArgumentException("sai dinh dang"); }
                catch (IllegalArgumentException e) { yield 1; } <span class="tok-comment">// chỉ fillInStackTrace, không gọi getStackTrace</span>
            }
            case 2 -&gt; {
                try { throw new IllegalArgumentException("sai dinh dang"); }
                catch (IllegalArgumentException e) { yield e.getStackTrace().length; } <span class="tok-comment">// fillInStackTrace + dựng mảng</span>
            }
            case 3 -&gt; {
                try { throw new LoiKhongTrace("sai dinh dang"); }
                catch (LoiKhongTrace e) { yield e.getStackTrace().length; }
            }
            default -&gt; 0;
        };
    }

    static long doMs(int doSau, int cheDo) {
        long tong = 0;
        <span class="tok-comment">// làm nóng nhẹ trước khi đo</span>
        for (int i = 0; i &lt; 5_000; i++) tong += goiSau(doSau, cheDo);
        long t0 = System.nanoTime();
        for (int i = 0; i &lt; SO_LAN; i++) tong += goiSau(doSau, cheDo);
        long dt = (System.nanoTime() - t0) / 1_000_000;
        if (tong == Long.MIN_VALUE) System.out.println(tong); <span class="tok-comment">// tránh JIT xoá mã chết</span>
        return dt;
    }

    public static void main(String[] args) {
        System.out.println("So lan moi phep do: " + SO_LAN);
        for (int doSau : new int[]{5, 50}) {
            int frameCoTrace = goiSau(doSau, 2);
            int frameKhongTrace = goiSau(doSau, 3);
            long msIf = doMs(doSau, 0);
            long msChiFill = doMs(doSau, 1);
            long msCoGet = doMs(doSau, 2);
            long msKhongTrace = doMs(doSau, 3);
            System.out.printf("Do sau %2d (%2d frame) | if: %3d ms | chi fillInStackTrace: %4d ms | + getStackTrace: %4d ms | tat trace (%d frame): %3d ms%n",
                    doSau, frameCoTrace, msIf, msChiFill, msCoGet, frameKhongTrace, msKhongTrace);
        }
    }
}</code></pre>
<p>Một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — chạy thêm hai lần nữa đều ra 75/316 ms &amp; 198/1048 ms, và 72/317 ms &amp; 200/1027 ms; để đo vi chuẩn xác tuyệt đối hãy dùng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>):</p>
<div class="out">So lan moi phep do: 100000
Do sau  5 (12 frame) | if:   2 ms | chi fillInStackTrace:   72 ms | + getStackTrace:  319 ms | tat trace (0 frame):  13 ms
Do sau 50 (57 frame) | if:   3 ms | chi fillInStackTrace:  197 ms | + getStackTrace: 1024 ms | tat trace (0 frame):   4 ms</div>
<p>Nhìn bốn cột số liệu ở 57 frame: ngay cả khi bạn <strong>không hề ghi log hay gọi <code>getStackTrace()</code></strong>, ném exception thường 100.000 lần vẫn tốn <strong>197 ms</strong> (so với <strong>3 ms</strong> của <code>if</code> và <strong>4 ms</strong> khi tắt stack trace) chỉ vì <code>fillInStackTrace()</code> đã duyệt ngăn xếp ngay trong constructor; nếu gọi thêm <code>getStackTrace()</code> / <code>printStackTrace()</code> thì vọt lên <strong>1.024 ms</strong>. Cả hai chi phí đều tăng theo độ sâu ngăn xếp (trên máy soạn, khi số frame tăng gấp ~4,75 lần từ 12 lên 57, thời gian tăng khoảng 2,7 lần với riêng <code>fillInStackTrace()</code> và 3,2 lần khi dựng thêm <code>getStackTrace()</code>, vì mỗi lần ném còn có phần chi phí cố định cộng thêm). Ngược lại, một khối <code>try { ... } catch</code> mà <strong>không hề ném lỗi</strong> thì gần như không tốn thêm chi phí nào trên đường chạy bình thường, vì bảng ngoại lệ nằm ngoài luồng lệnh chính.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng exception làm luồng điều khiển (control flow) và vô tình tạo điểm khuếch đại tải CPU/log.</strong> Giả sử API nhập đơn hàng đọc 5.000 dòng bằng cách gọi <code>Integer.parseInt(col)</code> trong vòng lặp rồi bắt <code>NumberFormatException</code> cho ô trống tuỳ chọn, hoặc dịch vụ tìm người dùng ném <code>UserNotFoundException</code> mỗi lần cache miss (trượt bộ nhớ đệm). Tính trực tiếp từ bảng đo ở 57 frame: riêng <code>fillInStackTrace()</code> tốn khoảng 2 µs mỗi lần (197 ms / 100.000), nên 5.000 phần tử sai trong một request chỉ cộng thêm chừng 10 ms CPU duyệt stack — tự nó chưa đốt sập máy. Tác hại thật sự nằm ở chỗ dựng chuỗi và xả log cho từng lỗi (riêng <code>getStackTrace()</code> đã tốn ~10 µs, tức ~50 ms cho 5.000 phần tử chưa kể định dạng chuỗi và I/O đĩa/mạng, làm ngập nhiều MB log rác) và khi nhân lên hàng trăm request đồng thời mỗi giây (hàng trăm nghìn exception/giây), tạo hiệu ứng khuếch đại tải nặng lên CPU, cấp phát GC và ổ đĩa log mà chưa hề chạm vào PostgreSQL. <strong>Cách tránh:</strong> kiểm tra dữ liệu đầu vào trước (kiểm ký tự/regex, dùng <code>Optional</code> hoặc kiểu trả về <code>Result</code> dạng sealed record) cho các trường hợp dự kiến; chỉ dùng exception cho tình huống thật sự bất thường. Chỉ tắt <code>writableStackTrace</code> cho những tín hiệu nội bộ đặc biệt hoặc lỗi nghiệp vụ tần suất cao có chủ đích (xem Mục 7).</p></div>

<div class="callout ok"><p><strong>So với Node.js:</strong> V8 cũng phải duyệt ngăn xếp khi bạn chạy <code>new Error("...")</code>, nhưng V8 cắt mặc định ở <code>Error.stackTraceLimit</code> (10 frame) nên chuỗi middleware Express sâu vẫn bị chặn trần. HotSpot Java mặc định chụp tới <strong>1024 frame</strong> (chỉnh được bằng cờ <code>-XX:MaxJavaStackTraceDepth</code>; muốn lọc hoặc đi từng phần theo lập trình thì dùng <code>StackWalker</code> từ JEP 259, JDK 9). Mức trần 1024 frame sâu gấp hơn 100 lần Node.js — rất giàu ngữ cảnh lúc gỡ lỗi, đắt hơn nhiều nếu bị lạm dụng trong vòng lặp nóng, và cũng chính là lý do vì sao stack trace của <code>StackOverflowError</code> trông bị cắt đúng ở 1024 dòng dù đệ quy sâu hàng chục nghìn lần (ta sẽ kiểm chứng ở Mục 5).</p></div>

<h3>2. Bí ẩn trên production: NullPointerException bỗng dưng mất sạch stack trace</h3>
<p>Tình huống thật khi đi OJT hoặc trực production: dịch vụ Spring Boot chạy trong Docker trên VPS bỗng ghi hàng trăm dòng <code>java.lang.NullPointerException: null</code> — <strong>không có lấy một dòng <code>at ...</code> nào bên dưới</strong>. Không tên lớp, không tên hàm, không số dòng. Có phải ai đó đã xoá stack trace không?</p>
<p>Không! Chính trình biên dịch JIT của HotSpot (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">bài 1.5</a>) làm việc đó thông qua cờ bật mặc định: <code>-XX:+OmitStackTraceInFastThrow</code> (bỏ stack trace khi ném nhanh). Khi mã đã được JIT biên dịch liên tục kích hoạt cùng một loại <strong>ngoại lệ ngầm do JVM tự sinh</strong> (như <code>NullPointerException</code> khi truy cập <code>null</code>, <code>ArithmeticException</code> do chia <code>/ 0</code>, <code>ArrayIndexOutOfBoundsException</code>, <code>ClassCastException</code>, <code>ArrayStoreException</code>) tại cùng một điểm nóng, tầng C2 tự động chuyển sang ném một <strong>thể hiện exception dựng sẵn không có stack trace</strong> để cứu thông lượng hệ thống. Điểm rất hay bị phỏng vấn viên hỏi vặn: tối ưu này <strong>chỉ</strong> áp dụng cho ngoại lệ ngầm do JVM sinh ra — một câu lệnh <code>throw new NullPointerException("...")</code> viết tường minh trong mã Java sẽ KHÔNG bị thay bằng bản trắng trace — và thời điểm kích hoạt phụ thuộc vào hồ sơ tối ưu (profiling) của C2 chứ không phải một con số cố định. Tự tay tái hiện ngay với <code>02-fast-throw.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-fast-throw.java — HotSpot tự bỏ stack trace khi cùng 1 built-in exception ném lặp lại</span>
class FastThrowDemo {
    static int doDai(String s) {
        return s.length(); <span class="tok-comment">// ném NullPointerException khi s == null</span>
    }

    public static void main(String[] args) {
        int coTrace = 0;
        int matTrace = 0;
        int lanDauMat = -1;
        for (int i = 1; i &lt;= 100_000; i++) {
            try {
                doDai(null);
            } catch (NullPointerException e) {
                int len = e.getStackTrace().length;
                if (len &gt; 0) {
                    coTrace++;
                } else {
                    matTrace++;
                    if (lanDauMat == -1) lanDauMat = i;
                }
            }
        }
        System.out.println("Tong 100.000 lan NPE:");
        System.out.println("  Co stack trace : " + coTrace);
        System.out.println("  Mat stack trace: " + matTrace);
        System.out.println("  Lan dau mat    : " + (lanDauMat == -1 ? "khong mat" : "lan thu " + lanDauMat));
    }
}</code></pre>
<p>Chạy mặc định trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — lần thứ bao nhiêu bắt đầu mất trace sẽ dao động giữa các lần chạy vì luồng biên dịch JIT chạy bất đồng bộ ở nền):</p>
<div class="out">Tong 100.000 lan NPE:
  Co stack trace : 43604
  Mat stack trace: 56396
  Lan dau mat    : lan thu 6204</div>
<p>Giờ chạy đúng tệp đó kèm cờ tắt tối ưu <code>java -XX:-OmitStackTraceInFastThrow 02-fast-throw.java</code>:</p>
<div class="out">Tong 100.000 lan NPE:
  Co stack trace : 100000
  Mat stack trace: 0
  Lan dau mat    : khong mat</div>
<p>Nếu gặp cảnh này trên production thì sao? Có hai bước xử lý ngay: thứ nhất, <strong>kéo ngược log về những lần lỗi đầu tiên sau lần khởi động gần nhất</strong> — vài nghìn lần đầu vẫn còn nguyên stack trace đầy đủ! Thứ hai, nếu log cũ đã bị xoay (rotate) mất và bạn vẫn chưa tìm ra vị trí lỗi, hãy tạm thêm <code>-XX:-OmitStackTraceInFastThrow</code> vào tham số JVM để bắt trọn trace rồi sửa gốc rễ.</p>

<h3>3. Năm bẫy của finally — chứng minh bằng bytecode javap</h3>
<p>Ở bài Spring Boot 1.4 bạn đã biết <code>return</code> trong <code>finally</code> sẽ nuốt mất exception. Nhưng vì sao? Và vì sao sửa một biến <code>int</code> trong <code>finally</code> lại <strong>không</strong> làm đổi giá trị trả về, còn sửa một <code>StringBuilder</code> thì bên gọi lại <strong>nhìn thấy</strong>? Chạy <code>03-bay-finally.java</code> trước rồi mở bytecode ra xem tận mắt.</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bay-finally.java — Năm biến thể bẫy finally và lý do ở tầng bytecode</span>
class BayFinally {
    <span class="tok-comment">// 1) finally có return -&gt; ghi đè giá trị của try</span>
    static int finallyGhiDe() {
        try { return 10; }
        finally { return 99; }
    }

    <span class="tok-comment">// 2) finally sửa biến nguyên thuỷ -&gt; KHÔNG đổi kết quả đã được lưu tạm</span>
    static int suaNguyenThuy() {
        int x = 1;
        try { return x; }
        finally { x = 2; }
    }

    <span class="tok-comment">// 3) finally sửa NỘI DUNG đối tượng khả biến -&gt; BÊN GỌI THẤY THAY ĐỔI</span>
    static StringBuilder suaDoiTuong() {
        StringBuilder sb = new StringBuilder("goc");
        try { return sb; }
        finally { sb.append("+finally"); }
    }

    <span class="tok-comment">// 4) finally ném exception -&gt; NUỐT MẤT exception gốc trong try</span>
    static void finallyNemLoi() {
        try {
            throw new IllegalStateException("loi goc trong try");
        } finally {
            throw new IllegalArgumentException("loi phu trong finally");
        }
    }

    <span class="tok-comment">// 5) finally KHÔNG chạy trên luồng daemon khi JVM thoát (hoặc khi gọi System.exit)</span>
    static void thuDaemon() throws InterruptedException {
        Thread d = new Thread(() -&gt; {
            try {
                System.out.println("daemon: dang ngu...");
                Thread.sleep(5_000);
            } catch (InterruptedException ignored) {
            } finally {
                System.out.println("daemon: finally da chay!"); <span class="tok-comment">// sẽ không in khi main kết thúc</span>
            }
        });
        d.setDaemon(true);
        d.start();
        Thread.sleep(50);
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("1) finallyGhiDe() = " + finallyGhiDe());
        System.out.println("2) suaNguyenThuy() = " + suaNguyenThuy());
        System.out.println("3) suaDoiTuong()   = " + suaDoiTuong());
        try {
            finallyNemLoi();
        } catch (RuntimeException e) {
            System.out.println("4) bat duoc: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            System.out.println("   suppressed count = " + e.getSuppressed().length);
        }
        System.out.println("5) khoi chay luong daemon roi main thoat luon:");
        thuDaemon();
        System.out.println("main ket thuc (JVM tat, daemon bi cat ngang)");
    }
}</code></pre>
<div class="out">1) finallyGhiDe() = 99
2) suaNguyenThuy() = 1
3) suaDoiTuong()   = goc+finally
4) bat duoc: IllegalArgumentException - loi phu trong finally
   suppressed count = 0
5) khoi chay luong daemon roi main thoat luon:
daemon: dang ngu...
main ket thuc (JVM tat, daemon bi cat ngang)</div>
<p>Bây giờ biên dịch và soi bytecode bằng <code>javac -d build 03-bay-finally.java &amp;&amp; javap -c -p -cp build BayFinally</code> (xem lại cách đọc bytecode ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">bài 1.1</a>; trích từ <code>03b-javap-finally.txt</code>):</p>
<div class="out">  static int finallyGhiDe();
    Code:
       0: bipush        10
       2: istore_0
       3: bipush        99
       5: ireturn
       6: astore_1
       7: bipush        99
       9: ireturn
    Exception table:
       from    to  target type
           0     3     6   any

  static int suaNguyenThuy();
    Code:
       0: iconst_1
       1: istore_0
       2: iload_0
       3: istore_1
       4: iconst_2
       5: istore_0
       6: iload_1
       7: ireturn
       8: astore_2
       9: iconst_2
      10: istore_0
      11: aload_2
      12: athrow
    Exception table:
       from    to  target type
           2     4     8   any</div>
<p>Chỉ cần đọc 13 lệnh của <code>suaNguyenThuy()</code> là mọi thứ sáng tỏ hoàn toàn:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tính và chụp sẵn giá trị trả về (vị trí 2–3)</div><div class="lz-nsub">Trước khi chạy <code>finally</code>, <code>javac</code> tính biểu thức sau <code>return</code> và chép giá trị <code>x</code> (ô cục bộ <code>slot 0</code>, giá trị <code>1</code>) sang một ô tạm ẩn <code>slot 1</code> (<code>istore_1</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhân bản thân khối <code>finally</code> vào mọi đường thoát (vị trí 4–5 và 9–10)</div><div class="lz-nsub"><code>javac</code> chép nguyên mã <code>finally</code> vào cả đường thoát bình thường (4–5) lẫn nhánh bắt ngoại lệ <code>any</code> (9–10). Lệnh <code>x = 2</code> chỉ ghi đè lên <code>slot 0</code>, không đụng tới <code>slot 1</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trả về bản chụp tạm (vị trí 6–7)</div><div class="lz-nsub"><code>iload_1; ireturn</code> trả về đúng số <code>1</code> đã chụp. Còn ở <code>suaDoiTuong()</code>, <code>astore_1</code> lưu bản sao <strong>tham chiếu</strong> trỏ tới đối tượng <code>StringBuilder</code> trên heap, nên <code>sb.append("+finally")</code> sửa thẳng nội dung đối tượng đó và bên gọi thấy <code>goc+finally</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vì sao <code>return</code> hay <code>throw</code> trong <code>finally</code> xoá sổ quá khứ</div><div class="lz-nsub">Nhìn <code>finallyGhiDe()</code>: vị trí 2 lưu <code>10</code> vào <code>slot 0</code> xong bỏ xó luôn, vị trí 3–5 đẩy <code>99</code> và <code>ireturn</code>; ngay cả nếu có ngoại lệ nhảy vào vị trí 6 (<code>astore_1</code>) nó cũng bỏ luôn ngoại lệ đó để trả <code>99</code>. Tương tự, <code>finallyNemLoi()</code> ném lỗi mới và đánh mất hoàn toàn lỗi gốc (<code>suppressed count = 0</code>).</div></div></div>
</div>
<p>Và ghi nhớ năm trường hợp phổ biến khiến khối <code>finally</code> <strong>KHÔNG chạy</strong> dù bạn viết rất đúng cú pháp:</p>
<ul>
<li>Luồng chưa hề đi vào thân <code>try</code> (ví dụ có lệnh <code>return</code> hoặc lỗi xảy ra ở dòng ngay phía trên <code>try</code>).</li>
<li>Luồng không bao giờ thoát khỏi thân <code>try</code> — chẳng hạn rơi vào vòng lặp vô hạn, bị chặn mãi (<code>Thread.sleep</code> / chờ I/O không timeout), hoặc bị treo chết (deadlock) ngay bên trong <code>try</code>.</li>
<li>Gọi <code>System.exit(code)</code> hoặc <code>Runtime.getRuntime().halt(code)</code> ngay bên trong <code>try</code> hoặc <code>catch</code>.</li>
<li>Hệ điều hành giết tiến trình từ bên ngoài: <code>kill -9</code> (<code>SIGKILL</code>), mất điện, hoặc nhân Linux giết container Docker/Kubernetes vì tràn RAM (<code>OOMKilled</code>, mã thoát 137).</li>
<li>Mã đang chạy trên một <strong>luồng daemon (luồng nền)</strong> như ca số 5 ở trên, và mọi luồng thường (user thread) đều đã kết thúc. Nói ngắn gọn: <em>luồng thường (user thread)</em> như <code>main</code> giữ JVM sống tới khi nó chạy xong, còn <em>luồng daemon</em> (<code>setDaemon(true)</code>) chỉ là luồng phụ trợ chạy nền (như GC hay bộ dọn rác) — ngay khi không còn luồng thường nào sống, JVM tắt lập tức và cắt ngang luồng daemon mà không chạy <code>finally</code> (xem chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">bài 8.1</a>).</li>
</ul>

<h3>4. Suppressed exception trong try-with-resources — bytecode và các ca góc</h3>
<p>Từ Java 7, <code>try-with-resources</code> (JLS §14.20.3) kết hợp với <code>Throwable.addSuppressed(Throwable)</code> (gắn ngoại lệ phụ bị đè) ra đời để giải quyết tận gốc bẫy số 4 của <code>finally</code>. Ở bài Spring Boot 1.4 bạn đã thấy ca cơ bản một tài nguyên lỗi khi đóng. Ở mức phỏng vấn 2–4 năm, người ta kiểm tra các <strong>ca góc</strong> và chuyện gì xảy ra ở tầng bytecode. Chạy <code>04-twr-suppressed.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-twr-suppressed.java — Các tình huống tinh tế của suppressed exception trong try-with-resources</span>
class TwrSuppressedDemo {
    static class Kenh implements AutoCloseable {
        final String ten;
        final boolean loiMo;
        final boolean loiDong;

        Kenh(String ten, boolean loiMo, boolean loiDong) {
            this.ten = ten;
            this.loiMo = loiMo;
            this.loiDong = loiDong;
            System.out.println("  mo " + ten);
            if (loiMo) throw new IllegalStateException("loi mo " + ten);
        }

        @Override
        public void close() {
            System.out.println("  dong " + ten);
            if (loiDong) throw new IllegalStateException("loi dong " + ten);
        }
    }

    static void inChiTiet(String nhan, Throwable e) {
        System.out.println(nhan + " -&gt; chinh: " + e.getMessage());
        for (Throwable s : e.getSuppressed()) {
            System.out.println("    suppressed: " + s.getMessage());
        }
    }

    <span class="tok-comment">// Dùng hàm nhỏ để javap -c soi bytecode try-with-resources</span>
    static void dongHaiKenh() throws Exception {
        try (var a = new Kenh("A", false, true);
             var b = new Kenh("B", false, true)) {
            throw new RuntimeException("loi trong than try");
        }
    }

    public static void main(String[] args) {
        System.out.println("=== Ca 1: than try loi + 2 tai nguyen loi khi dong ===");
        try {
            dongHaiKenh();
        } catch (Exception e) {
            inChiTiet("Ca 1", e);
        }

        System.out.println("=== Ca 2: than try OK, C va A loi khi dong ===");
        try (var a = new Kenh("A", false, true);
             var b = new Kenh("B", false, false);
             var c = new Kenh("C", false, true)) {
            System.out.println("  than try chay xong binh thuong");
        } catch (Exception e) {
            inChiTiet("Ca 2", e);
        }

        System.out.println("=== Ca 3: kenh 2 loi ngay luc khoi tao -&gt; kenh 1 van duoc dong ===");
        try (var k1 = new Kenh("K1", false, false);
             var k2 = new Kenh("K2", true, false)) {
            System.out.println("  khong bao gio toi day");
        } catch (Exception e) {
            inChiTiet("Ca 3", e);
        }

        System.out.println("=== Ca 4: tu them chinh minh (self-suppression) va tat enableSuppression ===");
        RuntimeException tuDe = new RuntimeException("goc");
        try {
            tuDe.addSuppressed(tuDe);
        } catch (IllegalArgumentException e) {
            System.out.println("  addSuppressed(this) nem: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        RuntimeException tatSup = new RuntimeException("tat-sup", null, false, true) {};
        tatSup.addSuppressed(new RuntimeException("phu"));
        System.out.println("  enableSuppression=false -&gt; suppressed count = " + tatSup.getSuppressed().length);
    }
}</code></pre>
<div class="out">=== Ca 1: than try loi + 2 tai nguyen loi khi dong ===
  mo A
  mo B
  dong B
  dong A
Ca 1 -&gt; chinh: loi trong than try
    suppressed: loi dong B
    suppressed: loi dong A
=== Ca 2: than try OK, C va A loi khi dong ===
  mo A
  mo B
  mo C
  than try chay xong binh thuong
  dong C
  dong B
  dong A
Ca 2 -&gt; chinh: loi dong C
    suppressed: loi dong A
=== Ca 3: kenh 2 loi ngay luc khoi tao -&gt; kenh 1 van duoc dong ===
  mo K1
  mo K2
  dong K1
Ca 3 -&gt; chinh: loi mo K2
=== Ca 4: tu them chinh minh (self-suppression) va tat enableSuppression ===
  addSuppressed(this) nem: IllegalArgumentException: Self-suppression not permitted
  enableSuppression=false -&gt; suppressed count = 0</div>
<p>Bốn điểm đắt giá rút ra từ kết quả thật trên:</p>
<ol>
<li><strong>Thứ tự trong mảng <code>getSuppressed()</code> đi theo đúng thứ tự đóng ngược:</strong> B đóng trước A nên mảng chứa <code>[loi dong B, loi dong A]</code>.</li>
<li><strong>Nếu thân <code>try</code> chạy xong êm đẹp, lỗi <code>close()</code> ĐẦU TIÊN trở thành ngoại lệ chính:</strong> ở Ca 2, C đóng trước và lỗi ⇒ C là lỗi chính; B vẫn được đóng bình thường; A đóng sau cùng và lỗi ⇒ A được gắn thành suppressed của C. Không tài nguyên nào bị bỏ sót!</li>
<li><strong>Lỗi ngay lúc khởi tạo vẫn an toàn:</strong> ở Ca 3, K2 vỡ ngay trong constructor; K1 đã mở thành công nên vẫn được tự động đóng, còn K2 không bị gọi <code>close()</code> vì chưa hề mở xong.</li>
<li><strong><code>addSuppressed(this)</code> bị cấm bằng <code>IllegalArgumentException</code></strong>, và nếu một lớp ngoại lệ truyền <code>enableSuppression = false</code> vào constructor 4 tham số của <code>Throwable</code> thì mọi lời gọi <code>addSuppressed()</code> sau đó đều bị bỏ qua âm thầm!</li>
</ol>
<p>Chứng minh bằng <code>javap -c -p -cp build TwrSuppressedDemo</code> rằng <code>try-with-resources</code> hoàn toàn là cú pháp được <code>javac</code> dịch ra (compiler desugaring), JVM không hề có lệnh bytecode riêng cho nó (trích hàm <code>dongHaiKenh()</code> từ <code>04b-javap-twr.txt</code>):</p>
<div class="out">      24: new           #45                 // class java/lang/RuntimeException
      27: dup
      28: ldc           #47                 // String loi trong than try
      30: invokespecial #49                 // Method java/lang/RuntimeException."&lt;init&gt;":(Ljava/lang/String;)V
      33: athrow
      34: astore_2
      35: aload_1
      36: invokevirtual #51                 // Method TwrSuppressedDemo$Kenh.close:()V
      39: goto          48
      42: astore_3
      43: aload_2
      44: aload_3
      45: invokevirtual #54                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      48: aload_2
      49: athrow
      50: astore_1
      51: aload_0
      52: invokevirtual #51                 // Method TwrSuppressedDemo$Kenh.close:()V
      55: goto          64
      58: astore_2
      59: aload_1
      60: aload_2
      61: invokevirtual #54                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      64: aload_1
      65: athrow
    Exception table:
       from    to  target type
          24    34    34   Class java/lang/Throwable
          35    39    42   Class java/lang/Throwable
          12    50    50   Class java/lang/Throwable
          51    55    58   Class java/lang/Throwable</div>
<p>Nhìn vị trí 45 và 61: <code>javac</code> tự sinh các vùng bắt ngoại lệ lồng nhau và gọi thẳng <code>invokevirtual Throwable.addSuppressed</code>. Hiểu điều này giúp bạn áp dụng ngay vào mã thực tế: khi phải dọn dẹp hoặc rollback thủ công (ví dụ hoàn tác bước trừ kho sau khi thanh toán lỗi, hoặc đóng một danh sách <code>List&lt;AutoCloseable&gt;</code> có kích thước động), hãy bắt lỗi của bước rollback rồi gọi <code>loiChinh.addSuppressed(loiRollback)</code> để giữ nguyên cả hai dấu vết.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bọc hai tài nguyên lồng vào một biến duy nhất trong <code>try (...)</code> có thể làm rò rỉ tài nguyên bên trong.</strong> Nếu bạn viết <code>try (var r = new InputStreamReader(new FileInputStream(path), "INVALID-CHARSET"))</code> (constructor của <code>InputStreamReader</code> ném <code>UnsupportedEncodingException</code> vì bảng mã sai) hoặc <code>try (var gz = new GZIPInputStream(new FileInputStream(path)))</code> (<code>GZIPInputStream</code> đọc ngay header gzip trong constructor và ném <code>IOException</code> nếu tệp hỏng/không phải gzip), thì <code>FileInputStream</code> bên trong đã mở file descriptor ở HĐH nhưng lại không có biến khai báo riêng ở phần đầu <code>try (...)</code> nên Java sẽ KHÔNG tự đóng nó. <strong>Cách tránh:</strong> khai báo từng tài nguyên thành các biến tách nhau bằng dấu chấm phẩy trong <code>try (...)</code> (<code>try (var in = new FileInputStream(path); var gz = new GZIPInputStream(in))</code>) — hoặc dùng các hàm tạo sẵn như <code>Files.newBufferedReader(path, StandardCharsets.UTF_8)</code> vốn tự xử lý đóng khi lỗi.</p></div>

<h3>5. Các loại Error chuyên sâu: sáu biến thể OutOfMemoryError, StackOverflowError và lớp static bị vỡ</h3>
<p>Liên tưởng đời thường: <code>Exception</code> giống như xe bị thủng lốp — bạn tấp vào lề, thay bánh dự phòng rồi đi tiếp được. Còn <code>Error</code> giống như vỡ lốc máy — chính bộ máy của JVM đã gặp sự cố nghiêm trọng. Tuy vậy, đọc đúng <strong>phần nào của máy bị vỡ</strong> là kỹ năng phân biệt người mới với kỹ sư 3–4 năm.</p>
<p>Khi log production hiện <code>java.lang.OutOfMemoryError</code>, <strong>tuyệt đối đừng dừng mắt trước dấu hai chấm</strong>. Dòng chữ ngay sau <code>OutOfMemoryError:</code> chỉ thẳng vùng nhớ nào đã cạn (xem thêm phân tích heap dump ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a> và <code>OOMKilled</code> ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Gỡ lỗi 8.4</a>):</p>
<table>
<thead><tr><th>Thông điệp Error chính xác</th><th>Vùng nhớ bị cạn</th><th>Nguyên nhân điển hình &amp; hướng xử lý đầu tiên</th></tr></thead>
<tbody>
<tr><td><code>OutOfMemoryError: Java heap space</code></td><td>Vùng nhớ Heap của JVM</td><td>Đối tượng đang sống vượt quá <code>-Xmx</code> (cache không giới hạn, rò rỉ bộ nhớ, truy vấn SQL tải hàng triệu dòng vào <code>List</code>). Chụp heap dump (<code>-XX:+HeapDumpOnOutOfMemoryError</code>).</td></tr>
<tr><td><code>OutOfMemoryError: GC overhead limit exceeded</code></td><td>Heap (GC chạy cật lực không hiệu quả)</td><td>JVM dành gần như toàn bộ thời gian CPU để thu gom rác nhưng giải phóng được rất ít bộ nhớ — chủ yếu gặp với <strong>Parallel GC</strong> (<code>-XX:+UseGCOverheadLimit</code>, mặc định bật; Serial GC và G1 GC trên JDK 21 không có cơ chế này). Gốc rễ vẫn là cạn heap: cần soi heap dump chứ không chỉ tăng mù <code>-Xmx</code>.</td></tr>
<tr><td><code>OutOfMemoryError: Metaspace</code></td><td>Vùng Metaspace ngoài heap (metadata lớp)</td><td>Nạp quá nhiều lớp hoặc rò rỉ classloader/proxy động khi deploy lại nóng (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">bài 1.2</a>). Kiểm tra <code>-XX:MaxMetaspaceSize</code> và đối tượng giữ classloader.</td></tr>
<tr><td><code>OutOfMemoryError: … direct buffer memory</code></td><td>Bộ nhớ trực tiếp ngoài heap (off-heap)</td><td>Cấp phát <code>ByteBuffer.allocateDirect</code> (Netty, Kafka, gRPC, NIO — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>) vượt ngưỡng <code>-XX:MaxDirectMemorySize</code> (mặc định xấp xỉ <code>-Xmx</code>).</td></tr>
<tr><td><code>OutOfMemoryError: Requested array size exceeds VM limit</code></td><td>Cấp phát một mảng duy nhất</td><td>Mã đòi cấp mảng vượt độ dài tối đa VM hỗ trợ (sát <code>Integer.MAX_VALUE</code>, thường do tràn số nguyên hoặc đọc nhầm trường độ dài từ gói tin mạng hỏng).</td></tr>
<tr><td><code>OutOfMemoryError: unable to create native thread</code></td><td>Bộ nhớ native / giới hạn luồng của HĐH</td><td>Tạo luồng không giới hạn (quên dùng chung thread pool), chạm trần <code>ulimit -u</code>, giới hạn <code>pids.max</code> của Docker hoặc cạn RAM native ngoài heap.</td></tr>
<tr><td><code>StackOverflowError</code></td><td>Ngăn xếp gọi của luồng hiện tại</td><td>Đệ quy vô hạn, đệ quy tương hỗ, hoặc vòng tròn <code>toString()</code>/<code>hashCode()</code>/serialize JSON giữa hai entity JPA trỏ hai chiều (vd <code>Order</code> ↔ <code>OrderItem</code>). Giới hạn bởi cờ <code>-Xss</code>; stack trace in ra bị cắt tối đa ở 1024 frame mặc định (<code>-XX:MaxJavaStackTraceDepth</code>).</td></tr>
<tr><td><code>ExceptionInInitializerError</code> → <code>NoClassDefFoundError</code></td><td>Khởi tạo lớp (<code>&lt;clinit&gt;</code>)</td><td>Khối <code>static {}</code> hoặc trường <code>static</code> ném ngoại lệ <em>không phải</em> <code>Error</code> ở lần đầu dùng lớp nên JVM bọc thành <code>ExceptionInInitializerError</code> (theo JVMS §5.5, nếu <code>&lt;clinit&gt;</code> ném thẳng một <code>Error</code> như <code>OutOfMemoryError</code> thì <code>Error</code> đó đi ra nguyên dạng không bị bọc). Dù rơi vào nhánh nào, lớp vẫn bị đánh dấu lỗi và từ lần thứ hai trở đi đều ném <code>NoClassDefFoundError: Could not initialize class ...</code>!</td></tr>
</tbody>
</table>
<p>Tái hiện an toàn năm trường hợp ngay trên máy bạn bằng lệnh <code>java -Xmx32m -XX:MaxDirectMemorySize=8m 05-cac-loai-error.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-cac-loai-error.java — Tái hiện an toàn các loại OutOfMemoryError, ExceptionInInitializerError -&gt; NoClassDefFoundError và StackOverflowError</span>
import java.nio.ByteBuffer;

class CacLoaiError {
    static class LopKhoiTaoHong {
        static final int GIA_TRI = 10 / 0; <span class="tok-comment">// ném ArithmeticException trong &lt;clinit&gt;</span>
    }

    static int doSauDatDuoc = 0;

    static int deQuyVoHan(int sau) {
        doSauDatDuoc = sau;
        return deQuyVoHan(sau + 1) + 1;
    }

    public static void main(String[] args) {
        System.out.println("=== 1) OutOfMemoryError: Java heap space ===");
        try {
            <span class="tok-comment">// Chạy với -Xmx32m -&gt; cấp mảng 64 MB vượt heap</span>
            byte[] mangLon = new byte[64 * 1024 * 1024];
            System.out.println(mangLon.length);
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 2) OutOfMemoryError: Requested array size exceeds VM limit ===");
        try {
            int[] quaLon = new int[Integer.MAX_VALUE];
            System.out.println(quaLon.length);
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 3) OutOfMemoryError: Direct buffer memory ===");
        try {
            <span class="tok-comment">// Chạy với -XX:MaxDirectMemorySize=8m -&gt; cấp 10 MB direct buffer</span>
            ByteBuffer buf = ByteBuffer.allocateDirect(10 * 1024 * 1024);
            System.out.println(buf.capacity());
        } catch (OutOfMemoryError e) {
            System.out.println("  " + e);
        }

        System.out.println("=== 4) ExceptionInInitializerError (lan 1) -&gt; NoClassDefFoundError (lan 2) ===");
        for (int lan = 1; lan &lt;= 2; lan++) {
            try {
                System.out.println("  Lan " + lan + ": " + LopKhoiTaoHong.GIA_TRI);
            } catch (Throwable t) {
                System.out.println("  Lan " + lan + " nem: " + t.getClass().getName() + ": " + t.getMessage());
                if (t.getCause() != null) {
                    System.out.println("    Caused by: " + t.getCause());
                }
            }
        }

        System.out.println("=== 5) StackOverflowError (doi chieu -XX:MaxJavaStackTraceDepth=1024) ===");
        try {
            deQuyVoHan(1);
        } catch (StackOverflowError e) {
            System.out.println("  " + e.getClass().getName() + " sau " + doSauDatDuoc + " lan goi de quy");
            System.out.println("  getStackTrace().length = " + e.getStackTrace().length + " (bi cat theo MaxJavaStackTraceDepth)");
        }
    }
}</code></pre>
<div class="out">=== 1) OutOfMemoryError: Java heap space ===
  java.lang.OutOfMemoryError: Java heap space
=== 2) OutOfMemoryError: Requested array size exceeds VM limit ===
  java.lang.OutOfMemoryError: Requested array size exceeds VM limit
=== 3) OutOfMemoryError: Direct buffer memory ===
  java.lang.OutOfMemoryError: Cannot reserve 10485760 bytes of direct buffer memory (allocated: 8192, limit: 8388608)
=== 4) ExceptionInInitializerError (lan 1) -&gt; NoClassDefFoundError (lan 2) ===
  Lan 1 nem: java.lang.ExceptionInInitializerError: null
    Caused by: java.lang.ArithmeticException: / by zero
  Lan 2 nem: java.lang.NoClassDefFoundError: Could not initialize class CacLoaiError$LopKhoiTaoHong
    Caused by: java.lang.ExceptionInInitializerError: Exception java.lang.ArithmeticException: / by zero [in thread "main"]
=== 5) StackOverflowError (doi chieu -XX:MaxJavaStackTraceDepth=1024) ===
  java.lang.StackOverflowError sau 45564 lan goi de quy
  getStackTrace().length = 1024 (bi cat theo MaxJavaStackTraceDepth)</div>
<p>Nhìn kỹ mục 4 và mục 5. Ở mục 4, khi <code>LopKhoiTaoHong</code> vỡ ngay lúc chạy hàm khởi tạo tĩnh (<code>&lt;clinit&gt;</code>), JVM đánh dấu vĩnh viễn lớp đó ở trạng thái <strong>lỗi</strong> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">bài 1.2</a>). Theo JVMS §5.5, vì <code>ArithmeticException</code> không phải là <code>Error</code> nên JVM bọc nó thành <code>ExceptionInInitializerError</code> (còn nếu <code>&lt;clinit&gt;</code> ném thẳng một <code>Error</code> như <code>OutOfMemoryError</code> thì <code>Error</code> đó đi ra nguyên dạng, nhưng lớp vẫn bị đánh dấu lỗi). Mọi request tiếp theo chạm vào lớp đó đều nhận <code>NoClassDefFoundError: Could not initialize class ...</code> (trên JDK 21, JVM chu đáo gắn luôn lỗi gốc làm nguyên nhân, trong khi các bản JDK cũ hơn làm rất nhiều dev đi kiểm tra file JAR tìm lớp "bị thiếu" dù file <code>.class</code> vẫn nằm sờ sờ trong đó!). Còn ở mục 5, hãy đối chiếu ngay với con số ở Mục 1: hàm đệ quy đã gọi sâu tới <strong>45.564</strong> khung gọi trên máy soạn trước khi tràn stack, nhưng <code>e.getStackTrace().length</code> bị cắt đúng ở <strong>1024</strong> theo cờ mặc định <code>-XX:MaxJavaStackTraceDepth</code> của HotSpot.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bắt <code>Error</code> (hoặc <code>Throwable</code>) rồi giả vờ dịch vụ vẫn khoẻ.</strong> Ở demo 05, bắt <code>OutOfMemoryError</code> chạy tiếp được CHỈ vì một lệnh cấp mảng khổng lồ thất bại trong khi phần heap còn lại vẫn rảnh. Trên server thật khi heap đã đầy 99,9%, <code>OutOfMemoryError</code> có thể nổ giữa chừng trong một luồng đang giữ khoá, ngay lúc ghi log, hoặc lúc đang cập nhật dở cấu trúc dữ liệu trong RAM — biến container thành "thây ma" (vẫn trả lời health check cơ bản nhưng hỏng mọi request thật). <strong>Quy tắc đi làm:</strong> không bao giờ nuốt <code>Error</code> trong mã nghiệp vụ. Nếu lớp ranh giới framework cần bắt <code>Throwable</code> để ghi log hoặc nhả khoá thì phải ném lại, đồng thời bật cờ <code>-XX:+ExitOnOutOfMemoryError</code> cùng <code>-XX:+HeapDumpOnOutOfMemoryError</code> để Docker/Kubernetes tự khởi động lại một tiến trình sạch ngay lập tức.</p></div>

<h3>6. Exception "mất tích" trong luồng và ExecutorService.submit() — đọc thẳng mã nguồn JDK 21</h3>
<p>Một kịch bản rất hay gặp khi làm backend Java (cả trong <code>@Async</code> của Spring Boot lẫn mọi thread pool xử lý nền — xem thêm <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">bài 9.1</a>): bạn muốn gửi email xác nhận hoặc ghi log kiểm toán (audit log) chạy nền, nên viết gọn một dòng:</p>
<pre><code class="language-java">executor.submit(() -&gt; sendAuditEvent(orderId)); <span class="tok-comment">// bắn-rồi-quên (fire-and-forget): không ai giữ Future trả về!</span></code></pre>
<p>Một tuần sau, QA báo không có bản ghi audit nào được lưu. Bạn mở log server ra kiểm tra — <strong>trắng trơn, không một dòng exception, không một stack trace</strong>. Đáng sợ hơn: dù bạn đã cài <code>UncaughtExceptionHandler</code> (bộ xử lý ngoại lệ chưa bị bắt) vào <code>ThreadFactory</code>, nó vẫn <strong>không hề chạy</strong>!</p>
<p>Vì sao? Đừng đoán mò — đọc thẳng mã nguồn JDK 21 thật trong <code>ThreadPoolExecutor.java</code> (hàm <code>runWorker</code>, dòng 1141–1154) và <code>Thread.java</code> (hàm <code>dispatchUncaughtException</code>, dòng 2901–2903):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích mã nguồn JDK 21 ThreadPoolExecutor.java — runWorker(Worker w)</span>
try {
    beforeExecute(wt, task);
    try {
        task.run();
        afterExecute(task, null);
    } catch (Throwable ex) {
        afterExecute(task, ex);
        throw ex;
    }
} finally {
    task = null;
    w.completedTasks++;
    w.unlock();
}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Trích mã nguồn JDK 21 Thread.java — dispatchUncaughtException(Throwable e)</span>
void dispatchUncaughtException(Throwable e) {
    getUncaughtExceptionHandler().uncaughtException(this, e);
}</code></pre>
<p>Bây giờ so xem đối tượng <code>task</code> thật ra là gì khi gọi <code>execute(r)</code> so với <code>submit(r)</code>! Khi gọi <code>submit(r)</code>, lớp cha <code>AbstractExecutorService</code> bọc tác vụ của bạn vào một đối tượng <code>FutureTask</code>. Soi thẳng bytecode JDK 21 của <code>FutureTask.run()</code> bằng <code>javap -c -p java.util.concurrent.FutureTask</code> (<code>06b-javap-futuretask.txt</code>):</p>
<div class="out">      38: aload_1
      39: invokeinterface #136,  1          // InterfaceMethod java/util/concurrent/Callable.call:()Ljava/lang/Object;
      44: astore_2
      45: iconst_1
      46: istore_3
      47: goto          62
      50: astore        4
      52: aconst_null
      53: astore_2
      54: iconst_0
      55: istore_3
      56: aload_0
      57: aload         4
      59: invokevirtual #142                // Method setException:(Ljava/lang/Throwable;)V</div>
<p>Nhìn các vị trí 50–59: <strong><code>FutureTask.run()</code> bắt trọn <code>Throwable</code> và cất vào bên trong bằng <code>setException(ex)</code> — nó KHÔNG hề ném tiếp ra ngoài!</strong> Chính một chi tiết đó tách hai đường đi khác hẳn nhau:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pool.execute(r)</span><span class="lz-v"><code>task.run()</code> ném lỗi → <code>runWorker</code> bắt <code>ex</code> → gọi <code>afterExecute(task, ex)</code> → ném lại <code>ex</code> → luồng worker chết → JVM gọi <code>Thread.dispatchUncaughtException(ex)</code> → <code>UncaughtExceptionHandler</code> nhận được (mặc định in ra <code>stderr</code>), và pool tạo luồng mới thay thế.</span></div>
<div class="lz-layer"><span class="lz-k">pool.submit(r)</span><span class="lz-v"><code>FutureTask.run()</code> bắt trọn <code>Throwable</code> rồi lưu vào chính đối tượng <code>FutureTask</code> qua <code>setException(ex)</code> → <code>task.run()</code> kết thúc <strong>bình thường</strong> → <code>runWorker</code> gọi <code>afterExecute(task, null)</code> → luồng worker sống tiếp → <code>UncaughtExceptionHandler</code> <strong>KHÔNG BAO GIỜ CHẠY</strong>! Nếu không ai gọi <code>future.get()</code>, ngoại lệ chết lặng trong RAM rồi bị GC dọn mất.</span></div>
<div class="lz-layer"><span class="lz-k">scheduleAtFixedRate</span><span class="lz-v"><code>ScheduledThreadPoolExecutor</code> cũng bọc tác vụ trong lớp con của <code>FutureTask</code> (<code>ScheduledFutureTask</code>). Ngoại lệ không được bắt bên trong vừa <strong>biến mất không dấu vết</strong>, vừa làm <strong>lịch chạy định kỳ dừng câm vĩnh viễn</strong> (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">bài 9.2</a>).</span></div>
</div>
<p>Liên tưởng đời thường: <code>execute()</code> giống người thợ gặp hỏng máy thì hét toáng lên giữa xưởng để quản đốc (<code>UncaughtExceptionHandler</code>) chạy lại ngay. Còn <code>submit()</code> giống người thợ ghi lỗi vào tờ giấy, nhét vào tủ khoá cá nhân (<code>Future</code>) rồi lẳng lặng đi làm việc tiếp. Nếu không ai tới mở tủ bằng <code>future.get()</code> thì chẳng ai biết ca làm đó đã hỏng.</p>
<p>Chạy <code>06-exception-trong-luong.java</code> để tận mắt thấy cả năm hành vi — kèm cách sửa chính thống trích thẳng từ Javadoc của <code>ThreadPoolExecutor.afterExecute()</code> trong mã nguồn JDK 21 (dòng 1993–2014 của <code>ThreadPoolExecutor.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 06-exception-trong-luong.java — execute() vs submit(), UncaughtExceptionHandler, afterExecute() và ScheduledExecutorService</span>
import java.util.concurrent.*;

class ExceptionTrongLuong {
    static ThreadFactory taoFactoryCoHandler(String tenPool, CountDownLatch latch) {
        return r -&gt; {
            Thread t = new Thread(r, tenPool + "-worker");
            t.setUncaughtExceptionHandler((th, ex) -&gt; {
                System.out.println("  [UEH " + th.getName() + "] bat duoc: " + ex);
                if (latch != null) latch.countDown();
            });
            return t;
        };
    }

    <span class="tok-comment">// Mẫu lấy từ Javadoc của ThreadPoolExecutor.afterExecute trong JDK 21</span>
    static class PoolBatMoiLoi extends ThreadPoolExecutor {
        PoolBatMoiLoi(ThreadFactory tf) {
            super(1, 1, 0L, TimeUnit.MILLISECONDS, new LinkedBlockingQueue&lt;&gt;(), tf);
        }

        @Override
        protected void afterExecute(Runnable r, Throwable t) {
            super.afterExecute(r, t);
            if (t == null &amp;&amp; r instanceof Future&lt;?&gt; f &amp;&amp; f.isDone()) {
                try {
                    f.get();
                } catch (CancellationException ce) {
                    t = ce;
                } catch (ExecutionException ee) {
                    t = ee.getCause();
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
            if (t != null) {
                System.out.println("  [afterExecute] tom duoc loi: " + t);
            }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) pool.execute(): exception thoat ra -&gt; UncaughtExceptionHandler nhan duoc ===");
        CountDownLatch uehLatch = new CountDownLatch(1);
        ExecutorService p1 = Executors.newSingleThreadExecutor(taoFactoryCoHandler("exec", uehLatch));
        p1.execute(() -&gt; { throw new IllegalStateException("loi tu execute()"); });
        p1.shutdown();
        p1.awaitTermination(2, TimeUnit.SECONDS);
        uehLatch.await(2, TimeUnit.SECONDS);

        System.out.println("=== 2) pool.submit() KHONG goi get(): im lang tuyet doi (UEH khong chay) ===");
        ExecutorService p2 = Executors.newSingleThreadExecutor(taoFactoryCoHandler("sub-im", null));
        Future&lt;?&gt; f = p2.submit(() -&gt; { throw new IllegalStateException("loi bi cat trong FutureTask"); });
        p2.shutdown();
        p2.awaitTermination(2, TimeUnit.SECONDS);
        System.out.println("  submit() da chay xong (f.isDone=" + f.isDone() + "), khong co dong UEH nao!");

        System.out.println("=== 3) Goi f.get(): moi loi ra ExecutionException boc nguyen nhan ===");
        try {
            f.get();
        } catch (ExecutionException e) {
            System.out.println("  f.get() nem: " + e.getClass().getSimpleName());
            System.out.println("  e.getCause(): " + e.getCause());
        }

        System.out.println("=== 4) Ghi de ThreadPoolExecutor.afterExecute(): bat duoc ca submit() ===");
        ExecutorService p3 = new PoolBatMoiLoi(taoFactoryCoHandler("safe", null));
        p3.submit(() -&gt; { throw new IllegalStateException("loi trong submit duoc afterExecute tom"); });
        p3.shutdown();
        p3.awaitTermination(2, TimeUnit.SECONDS);

        System.out.println("=== 5) ScheduledExecutorService: loi khong bat lam lich DUNG CAM ===");
        ScheduledExecutorService sched = Executors.newSingleThreadScheduledExecutor(taoFactoryCoHandler("sched", null));
        int[] dem = {0};
        sched.scheduleAtFixedRate(() -&gt; {
            dem[0]++;
            System.out.println("  lich chay lan " + dem[0]);
            if (dem[0] == 2) throw new RuntimeException("loi o lan 2 -&gt; lich chet luon");
        }, 0, 40, TimeUnit.MILLISECONDS);
        Thread.sleep(260);
        sched.shutdownNow();
        System.out.println("  Sau 260 ms (chu ky 40 ms), tong so lan chay chi la: " + dem[0]);
    }
}</code></pre>
<div class="out">=== 1) pool.execute(): exception thoat ra -&gt; UncaughtExceptionHandler nhan duoc ===
  [UEH exec-worker] bat duoc: java.lang.IllegalStateException: loi tu execute()
=== 2) pool.submit() KHONG goi get(): im lang tuyet doi (UEH khong chay) ===
  submit() da chay xong (f.isDone=true), khong co dong UEH nao!
=== 3) Goi f.get(): moi loi ra ExecutionException boc nguyen nhan ===
  f.get() nem: ExecutionException
  e.getCause(): java.lang.IllegalStateException: loi bi cat trong FutureTask
=== 4) Ghi de ThreadPoolExecutor.afterExecute(): bat duoc ca submit() ===
  [afterExecute] tom duoc loi: java.lang.IllegalStateException: loi trong submit duoc afterExecute tom
=== 5) ScheduledExecutorService: loi khong bat lam lich DUNG CAM ===
  lich chay lan 1
  lich chay lan 2
  Sau 260 ms (chu ky 40 ms), tong so lan chay chi la: 2</div>
<p>Chú ý một chi tiết tinh tế ở ca 4: bên trong <code>afterExecute</code>, ta phải kiểm tra <code>f.isDone()</code> trước khi gọi <code>f.get()</code>! Nếu dùng cho một tác vụ định kỳ đang còn lặp lại (chưa xong hẳn), bỏ qua kiểm tra <code>isDone()</code> sẽ <strong>chặn luồng worker</strong> chờ tới khi lần chạy kế tiếp xong hoặc bị huỷ (với pool 1 luồng — hoặc khi mọi worker cùng chờ — đó là <strong>deadlock</strong> vĩnh viễn).</p>

<h4>Còn CompletableFuture và Spring @Async thì sao?</h4>
<p>Trong backend Java hiện đại, nơi exception "mất tích" phổ biến nhất chính là <code>CompletableFuture</code> (và các hàm Spring <code>@Async</code> trả về <code>CompletableFuture</code> — riêng hàm <code>@Async</code> kiểu <code>void</code> thì Spring chuyển lỗi chưa bắt tới <code>AsyncUncaughtExceptionHandler</code>). Hệt như <code>executor.submit()</code>, ngoại lệ xảy ra bên trong <code>CompletableFuture.supplyAsync()</code> / <code>runAsync()</code> bị giữ kín trong đối tượng future và <strong>không bao giờ kích hoạt <code>UncaughtExceptionHandler</code></strong>. Hãy nắm ba quy tắc cốt lõi sau (và xem sâu hơn về ghép chuỗi, thread pool, timeout và chết đói ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>):</p>
<ul>
<li><strong><code>join()</code> khác <code>get()</code>:</strong> <code>join()</code> ném <strong>unchecked</strong> <code>CompletionException</code> bọc nguyên nhân gốc; còn <code>get()</code> ném <strong>checked</strong> <code>ExecutionException</code> bọc nguyên nhân gốc (kèm <code>InterruptedException</code>).</li>
<li><strong>Bắt hoặc phục hồi ngay trên chuỗi:</strong> gắn <code>.exceptionally(ex -&gt; ...)</code> để trả giá trị dự phòng, hoặc <code>.handle((val, ex) -&gt; ...)</code> / <code>.whenComplete((val, ex) -&gt; ...)</code> để quan sát cả hai nhánh thành công và lỗi.</li>
<li><strong>Bóc lớp <code>CompletionException</code>:</strong> bên trong <code>exceptionally</code> / <code>handle</code>, tham số <code>ex</code> thường là <code>CompletionException</code> bọc ngoại lệ thật bên trong, nên cần kiểm tra <code>ex.getCause()</code> trước khi so khớp kiểu lỗi nghiệp vụ.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// 06c-completablefuture-loi.java — CompletableFuture: lỗi im lặng, join() vs get(), exceptionally() và handle()</span>
import java.util.concurrent.*;

class CompletableFutureLoiDemo {
    static String fetchPrice(boolean fail) {
        if (fail) throw new IllegalStateException("cong gia tam ngung");
        return "250000 VND";
    }

    public static void main(String[] args) {
        System.out.println("=== 1) CompletableFuture bo quen: loi nam im trong Future ===");
        CompletableFuture&lt;String&gt; cf = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true));
        while (!cf.isDone()) Thread.onSpinWait();
        System.out.println("  isCompletedExceptionally = " + cf.isCompletedExceptionally() + " (khong he in ra console)");

        System.out.println("=== 2) join() nem unchecked CompletionException; get() nem checked ExecutionException ===");
        try {
            cf.join();
        } catch (CompletionException e) {
            System.out.println("  join() nem: " + e.getClass().getSimpleName() + " | cause: " + e.getCause());
        }
        try {
            cf.get();
        } catch (ExecutionException e) {
            System.out.println("  get()  nem: " + e.getClass().getSimpleName() + " | cause: " + e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        System.out.println("=== 3) Xu ly dung bang exceptionally() va handle() ===");
        String fallback = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true))
                .exceptionally(ex -&gt; "gia mac dinh (do: " + ex.getCause().getMessage() + ")")
                .join();
        System.out.println("  exceptionally -&gt; " + fallback);

        String handled = CompletableFuture.supplyAsync(() -&gt; fetchPrice(true))
                .handle((val, ex) -&gt; {
                    if (ex != null) {
                        Throwable root = (ex instanceof CompletionException &amp;&amp; ex.getCause() != null)
                                ? ex.getCause() : ex;
                        return "da ghi nhan loi: " + root.getClass().getSimpleName() + " - " + root.getMessage();
                    }
                    return val;
                })
                .join();
        System.out.println("  handle        -&gt; " + handled);
    }
}</code></pre>
<div class="out">=== 1) CompletableFuture bo quen: loi nam im trong Future ===
  isCompletedExceptionally = true (khong he in ra console)
=== 2) join() nem unchecked CompletionException; get() nem checked ExecutionException ===
  join() nem: CompletionException | cause: java.lang.IllegalStateException: cong gia tam ngung
  get()  nem: ExecutionException | cause: java.lang.IllegalStateException: cong gia tam ngung
=== 3) Xu ly dung bang exceptionally() va handle() ===
  exceptionally -&gt; gia mac dinh (do: cong gia tam ngung)
  handle        -&gt; da ghi nhan loi: IllegalStateException - cong gia tam ngung</div>

<h3>7. Bọc nguyên nhân đúng cách, thiết kế ngoại lệ nghiệp vụ, multi-catch và precise rethrow</h3>
<p>Ở bài Spring Boot 1.4 bạn đã nắm quy tắc cơ bản: luôn truyền đối tượng <code>Throwable cause</code> vào <code>super(message, cause)</code> thay vì chỉ lấy <code>e.getMessage()</code>. Lên mức 3–4 năm, có thêm bốn quy tắc bọc nguyên nhân cùng hai nhóm quy tắc thiết kế/ngôn ngữ giúp mã sạch và trả lời gọn câu hỏi phỏng vấn:</p>
<ol>
<li><strong>Dịch ngoại lệ (exception translation) kèm trường ngữ cảnh có cấu trúc:</strong> tầng dịch vụ thanh toán không nên để rò <code>SocketTimeoutException</code> lên controller, nhưng cũng không được xoá nó. Hãy bọc vào một ngoại lệ cùng mức trừu tượng có sẵn các trường dữ liệu như <code>maDon</code> và <code>coTheThuLai</code> (retryable) bên cạnh <code>cause</code> gốc, để lớp gọi lại (retry) hoặc bộ xử lý log đọc thẳng trường thay vì cắt chuỗi.</li>
<li><strong>Dùng <code>initCause(Throwable)</code> cho các lớp ngoại lệ cũ</strong> không có constructor nhận <code>(String, Throwable)</code>. Lưu ý <code>initCause</code> chỉ được gọi tối đa một lần và không được truyền chính <code>this</code>.</li>
<li><strong>Bắt buộc khôi phục cờ ngắt khi bọc <code>InterruptedException</code>:</strong> khi bắt ngoại lệ checked <code>InterruptedException</code> rồi bọc thành unchecked để ném tiếp, JVM đã <strong>xoá</strong> cờ ngắt của luồng hiện tại. Nếu bạn quên gọi <code>Thread.currentThread().interrupt()</code> trước khi ném, vòng lặp tắt máy ở tầng trên sẽ không bao giờ biết luồng đã được yêu cầu dừng (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">bài 8.1</a>).</li>
<li><strong>Tránh thói quen "log-and-throw" (vừa log vừa ném lại ở mọi tầng):</strong> tầng repository gọi <code>log.error(..., e)</code> rồi ném, tầng service lại <code>log.error(..., e)</code> rồi ném, tầng controller lại <code>log.error(..., e)</code> ⇒ một sự cố duy nhất biến thành ba bức tường stack trace dài cả trăm dòng trong hệ thống log! Nguyên tắc: <strong>mỗi tầng chỉ chọn một — hoặc xử lý và ghi log ở ranh giới ngoài cùng, hoặc bọc thêm ngữ cảnh rồi ném lên</strong>.</li>
</ol>
<h4>Thiết kế ngoại lệ nghiệp vụ tuỳ biến, thứ tự catch cha–con, multi-catch và precise rethrow</h4>
<ul>
<li><strong>Ngoại lệ nghiệp vụ có nên tắt stack trace (<code>writableStackTrace = false</code>) không, và khi nào?</strong> Nối thẳng với Mục 1: hãy <strong>giữ nguyên stack trace</strong> (mặc định) cho mọi lỗi bất ngờ, lỗi I/O và lỗi hệ thống 5xx vì bạn cần vết ngăn xếp để gỡ lỗi. Với các từ chối nghiệp vụ dự kiến xảy ra với tần suất cao (4xx như "hết tồn kho", "mã giảm giá hết hạn"), trước hết hãy cân nhắc trả về <code>Optional</code> hoặc kiểu <code>Result</code>; còn nếu kiến trúc/framework bắt buộc phải ném ngoại lệ (ví dụ để kích hoạt rollback <code>@Transactional</code> của Spring và ánh xạ thống nhất tại <code>@RestControllerAdvice</code>), bạn <em>có thể</em> gọi <code>super(message, null, true, false)</code> — giữ <code>enableSuppression = true</code> và chỉ tắt <code>writableStackTrace = false</code> — <strong>với điều kiện</strong> ngoại lệ đã mang đủ trường ngữ cảnh có cấu trúc (<code>errorCode</code>, <code>orderId</code>) và chỉ ghi log mức <code>WARN</code>/<code>INFO</code> mà không cần stack trace.</li>
<li><strong>Thứ tự <code>catch</code> con trước cha &amp; multi-catch:</strong> JVM dò các nhánh <code>catch</code> từ trên xuống dưới, nên lớp con cụ thể (như <code>SocketTimeoutException</code>) bắt buộc phải đặt <strong>trước</strong> lớp cha (<code>IOException</code>), nếu không <code>javac</code> báo lỗi biên dịch (nhánh dưới không bao giờ chạm tới được). Khi nhiều kiểu ngoại lệ không có quan hệ cha–con dùng chung một cách xử lý, hãy gộp bằng multi-catch (<code>catch (SocketTimeoutException | ReflectiveOperationException e)</code>): các kiểu trong dấu <code>|</code> không được là cha–con của nhau, và biến <code>e</code> mặc nhiên là <strong><code>final</code></strong> (không được gán lại).</li>
<li><strong>Precise rethrow (ném lại chính xác — JLS §11.2.2, Java 7+):</strong> nếu bạn viết <code>catch (Exception e) { ... throw e; }</code> mà không gán lại biến <code>e</code> (biến <code>e</code> là effectively final), trình biên dịch <code>javac</code> đủ thông minh để suy luận rằng <code>e</code> chỉ có thể thuộc các kiểu checked thực sự được ném trong thân <code>try</code> (ví dụ <code>IOException</code> và <code>ReflectiveOperationException</code>), nhờ đó chữ ký hàm giữ nguyên hẹp mà không bị ép nới rộng thành <code>throws Exception</code>.</li>
</ul>
<p>Chạy thử <code>07-boc-nguyen-nhan.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 07-boc-nguyen-nhan.java — Dịch ngoại lệ, initCause, cờ interrupt, thiết kế ngoại lệ nghiệp vụ, multi-catch &amp; precise rethrow</span>
import java.io.IOException;
import java.net.SocketTimeoutException;

class BocNguyenNhanDemo {
    static class ThanhToanException extends RuntimeException {
        final String maDon;
        final boolean coTheThuLai;

        ThanhToanException(String maDon, boolean coTheThuLai, String message, Throwable cause) {
            super(message, cause);
            this.maDon = maDon;
            this.coTheThuLai = coTheThuLai;
        }
    }

    <span class="tok-comment">// Ngoại lệ nghiệp vụ dự kiến (4xx, tần suất cao): giữ enableSuppression=true, tắt writableStackTrace=false</span>
    static class BusinessRuleException extends RuntimeException {
        final String errorCode;
        final String orderId;

        BusinessRuleException(String errorCode, String orderId, String message) {
            super(message, null, true, false);
            this.errorCode = errorCode;
            this.orderId = orderId;
        }
    }

    static void preciseRethrowDemo(boolean ioFail) throws IOException, ReflectiveOperationException {
        try {
            if (ioFail) throw new SocketTimeoutException("gateway timeout");
            throw new ClassNotFoundException("com.demo.MissingPlugin");
        } catch (Exception e) { <span class="tok-comment">// e là effectively final -&gt; JLS 11.2.2 suy luận chính xác IOException | ReflectiveOperationException</span>
            System.out.println("  [precise rethrow] ghi nhan truoc khi nem lai: " + e.getClass().getSimpleName());
            throw e;
        }
    }

    static void goiCongThanhToan(String maDon) throws IOException {
        throw new SocketTimeoutException("Read timed out after 3000 ms");
    }

    static void xuLyDon(String maDon) {
        try {
            goiCongThanhToan(maDon);
        } catch (IOException e) {
            <span class="tok-comment">// Dịch ngoại lệ hạ tầng -&gt; ngoại lệ nghiệp vụ + giữ cause + gắn ngữ cảnh có cấu trúc</span>
            throw new ThanhToanException(maDon, true,
                    "Khong ket noi duoc cong thanh toan cho don " + maDon, e);
        }
    }

    static void choCongViec() {
        try {
            Thread.currentThread().interrupt(); <span class="tok-comment">// giả lập bị ngắt</span>
            Thread.sleep(100);
        } catch (InterruptedException e) {
            <span class="tok-comment">// PHẢI khôi phục cờ interrupt trước khi bọc sang unchecked</span>
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Bi ngat khi cho xac nhan thanh toan", e);
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1) Boc nguyen nhan co ngu canh co cau truc ===");
        try {
            xuLyDon("ORD-9021");
        } catch (ThanhToanException e) {
            System.out.println("  maDon=" + e.maDon + ", coTheThuLai=" + e.coTheThuLai);
            System.out.println("  ngoai: " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  goc  : " + e.getCause());
        }

        System.out.println("=== 2) initCause() khi lop ngoai le khong co constructor nhan Throwable ===");
        IllegalArgumentException ex = new IllegalArgumentException("Cau hinh cong thanh toan sai");
        ex.initCause(new NumberFormatException("For input string: &#92;"abc&#92;""));
        System.out.println("  ngoai: " + ex);
        System.out.println("  cause: " + ex.getCause());

        System.out.println("=== 3) Boc InterruptedException phai khoi phuc co interrupt ===");
        try {
            choCongViec();
        } catch (IllegalStateException e) {
            System.out.println("  bat: " + e.getMessage() + " | cause=" + e.getCause().getClass().getSimpleName());
            System.out.println("  isInterrupted() sau khi bat = " + Thread.currentThread().isInterrupted());
            Thread.interrupted(); <span class="tok-comment">// xoá cờ sau khi kiểm xong</span>
        }

        System.out.println("=== 4) Ngoai le nghiep vu tat stack trace co chu dich ===");
        try {
            throw new BusinessRuleException("INSUFFICIENT_STOCK", "ORD-9021", "Khong du ton kho");
        } catch (BusinessRuleException e) {
            System.out.println("  code=" + e.errorCode + ", orderId=" + e.orderId
                    + ", stackFrames=" + e.getStackTrace().length);
        }

        System.out.println("=== 5) Multi-catch va precise rethrow (JLS 11.2.2) ===");
        try {
            preciseRethrowDemo(true);
        } catch (SocketTimeoutException | ReflectiveOperationException e) {
            System.out.println("  multi-catch bat duoc: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        } catch (IOException e) {
            System.out.println("  lop cha IOException: " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Boc nguyen nhan co ngu canh co cau truc ===
  maDon=ORD-9021, coTheThuLai=true
  ngoai: ThanhToanException: Khong ket noi duoc cong thanh toan cho don ORD-9021
  goc  : java.net.SocketTimeoutException: Read timed out after 3000 ms
=== 2) initCause() khi lop ngoai le khong co constructor nhan Throwable ===
  ngoai: java.lang.IllegalArgumentException: Cau hinh cong thanh toan sai
  cause: java.lang.NumberFormatException: For input string: "abc"
=== 3) Boc InterruptedException phai khoi phuc co interrupt ===
  bat: Bi ngat khi cho xac nhan thanh toan | cause=InterruptedException
  isInterrupted() sau khi bat = true
=== 4) Ngoai le nghiep vu tat stack trace co chu dich ===
  code=INSUFFICIENT_STOCK, orderId=ORD-9021, stackFrames=0
=== 5) Multi-catch va precise rethrow (JLS 11.2.2) ===
  [precise rethrow] ghi nhan truoc khi nem lai: SocketTimeoutException
  multi-catch bat duoc: SocketTimeoutException: gateway timeout</div>

<h3>8. Ở công ty làm thế nào</h3>
<div class="note-ct">Khi vận hành dịch vụ Java backend chạy trong Docker trên VPS (tương tự cách bạn tự chạy Node.js/Express cho cuongthai.com, hoặc khi vào OJT ở công ty outsourcing), kỷ luật xử lý ngoại lệ thể hiện rõ qua bốn quy ước thực tế của nhóm:</div>
<ul>
<li><strong>Checklist review code (soát PR):</strong> từ chối ngay mọi đoạn mã có <code>return</code> hoặc <code>throw</code> trong <code>finally</code>, khối <code>catch</code> rỗng, gọi <code>executor.submit()</code> kiểu bắn-rồi-quên mà không có <code>afterExecute()</code> hay lớp bọc, tác vụ <code>scheduleAtFixedRate</code> thiếu <code>try/catch</code> ngoài cùng, hoặc lặp <code>log.error</code> + <code>throw</code> ở nhiều tầng.</li>
<li><strong>Cờ JVM trên production cho sự cố tràn bộ nhớ:</strong> luôn chạy container với <code>-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps</code> (gắn volume lưu ra ngoài) và <code>-XX:+ExitOnOutOfMemoryError</code> để Docker/Kubernetes tự khởi động lại instance sạch thay vì giữ một JVM "thây ma" nửa sống nửa chết. Chỉ thêm <code>-XX:-OmitStackTraceInFastThrow</code> tạm thời khi cần săn một NPE mất trace mà log cũ đã bị xoay mất.</li>
<li><strong>Quan sát (observability) và lọc cảnh báo:</strong> tách bạch lỗi nghiệp vụ/client dự kiến (HTTP 4xx — chỉ ghi mức <code>WARN</code> hoặc <code>INFO</code> kèm <code>requestId</code>/<code>orderId</code>, không đánh thức người trực) với lỗi hệ thống bất ngờ (HTTP 5xx — ghi đủ stack trace ở mức <code>ERROR</code> và đẩy metric kích hoạt cảnh báo).</li>
<li><strong>Ranh giới tác vụ bất đồng bộ:</strong> bọc mọi tác vụ nền và lịch định kỳ qua một decorator chung để ghi log <code>Throwable</code> (ném lại <code>Error</code>), truyền ngữ cảnh log (MDC/traceId), và tăng bộ đếm lỗi — tuyệt đối không trông chờ vào mỗi <code>UncaughtExceptionHandler</code> khi dùng <code>submit()</code> hay <code>CompletableFuture</code>.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi (cấp độ 1–4 năm kinh nghiệm)</h3>
<p>Các câu nền (checked vs unchecked, rollback của <code>@Transactional</code>, <code>try-with-resources</code> cơ bản) đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Dưới đây là năm câu đào sâu ở mức 1–4 năm kinh nghiệm Java Core:</p>
<ol>
<li><strong>[Fresher / 1 năm] Hàm <code>int x = 1; try { return x; } finally { x = 2; }</code> trả về mấy — và nếu <code>x</code> là một <code>StringBuilder</code> được gọi <code>append</code> trong <code>finally</code> thì sao?</strong><br>
<em>Câu trả lời mẫu:</em> Với <code>int</code> hàm trả về <code>1</code>; còn với <code>StringBuilder</code> bên gọi sẽ thấy cả phần chữ nối thêm trong <code>finally</code>. Khi biên dịch, <code>javac</code> tính biểu thức <code>return</code> và chụp bản sao vào một ô biến cục bộ ẩn trước khi chạy mã <code>finally</code> (được nhân bản vào mọi đường thoát). Với <code>int</code> đó là bản sao giá trị <code>1</code>; với <code>StringBuilder</code> đó là bản sao tham chiếu cùng trỏ vào một đối tượng khả biến trên heap.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Nếu chính khối <code>finally</code> có lệnh <code>return</code> thì chuyện gì xảy ra ở tầng bytecode? (Nó bỏ luôn giá trị đã lưu ở ô tạm lẫn bất kỳ ngoại lệ nào vừa ném trong <code>try</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Đáp "trả về 2 vì <code>finally</code> luôn chạy trước khi thoát hàm" mà không phân biệt bản chụp nguyên thuỷ với sửa đối tượng trên heap.</li>

<li><strong>[1–2 năm] Vì sao ném exception lại đắt, và chuyện gì xảy ra nếu trên production thấy <code>NullPointerException</code> nhưng hoàn toàn không có dòng stack trace nào?</strong><br>
<em>Câu trả lời mẫu:</em> Khi khởi tạo <code>Throwable</code>, hàm native <code>fillInStackTrace()</code> phải duyệt ngược các khung gọi trên stack của luồng hiện tại (tối đa theo <code>-XX:MaxJavaStackTraceDepth</code>, mặc định 1024 frame), nên chi phí tăng theo độ sâu ngăn xếp (dễ tới 50–100+ frame trong Spring). Khi HotSpot C2 JIT ghi nhận cùng một <strong>ngoại lệ ngầm do JVM sinh ra</strong> (như NPE do truy cập <code>null</code>, <code>ArithmeticException</code> do <code>/ 0</code>, hay AIOOBE) bị ném lặp lại ở điểm nóng, cờ mặc định <code>-XX:+OmitStackTraceInFastThrow</code> tự thay bằng một thể hiện dựng sẵn không stack trace để giữ thông lượng (lưu ý: lệnh <code>throw new NullPointerException()</code> tường minh trong mã Java không bị tối ưu này, và thời điểm kích hoạt phụ thuộc vào profiling của C2 chứ không phải số lần cố định). Cách xử lý là tra các dòng log đầu tiên sau khi khởi động, hoặc tạm tắt cờ bằng <code>-XX:-OmitStackTraceInFastThrow</code>.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Đặt khối <code>try/catch</code> mà không ném lỗi có làm chậm đường chạy bình thường không? (Gần như không — bảng ngoại lệ nằm riêng trong metadata của tệp class và chỉ được tra khi lệnh <code>athrow</code> xảy ra.)<br>
<em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho thư viện log cắt mất stack trace, hoặc nói cứ viết <code>try/catch</code> là chương trình chậm đi.</li>

<li><strong>[2–3 năm] Vì sao exception biến mất khi dùng <code>executor.submit()</code> dù đã gắn <code>UncaughtExceptionHandler</code> trên <code>ThreadFactory</code>?</strong><br>
<em>Câu trả lời mẫu:</em> Với <code>execute()</code>, ngoại lệ thoát khỏi <code>task.run()</code> trong <code>ThreadPoolExecutor.runWorker()</code>, làm luồng worker kết thúc đột ngột và kích hoạt <code>Thread.dispatchUncaughtException()</code>. Còn <code>submit()</code> bọc tác vụ trong <code>FutureTask</code>; hàm <code>FutureTask.run()</code> bắt trọn <code>Throwable</code> rồi lưu vào bên trong bằng <code>setException()</code> mà không ném ra ngoài. Luồng worker coi như chạy xong bình thường nên <code>UncaughtExceptionHandler</code> không bao giờ được gọi; lỗi chỉ lộ ra khi ai đó gọi <code>future.get()</code> (bọc trong <code>ExecutionException</code>), hoặc khi ghi đè <code>ThreadPoolExecutor.afterExecute()</code> để kiểm tra các <code>Future</code> đã xong.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Nếu tác vụ trong <code>ScheduledExecutorService.scheduleAtFixedRate()</code> ném ngoại lệ không bắt thì sao? (Ngoại lệ vừa bị nuốt vừa làm lịch chạy định kỳ dừng câm luôn không chạy lần sau nữa.)<br>
<em>Lỗi trả lời hay gặp:</em> Trả lời "gắn <code>Thread.setDefaultUncaughtExceptionHandler</code> là bắt được hết" — vẫn hoàn toàn vô tác dụng với <code>submit()</code>.</li>

<li><strong>[3–4 năm] Kể các loại <code>OutOfMemoryError</code> thường gặp, và cho biết dịch vụ backend có nên dùng <code>try/catch (OutOfMemoryError)</code> để tự phục hồi không?</strong><br>
<em>Câu trả lời mẫu:</em> Các biến thể chính gồm <code>Java heap space</code> (cạn heap), <code>GC overhead limit exceeded</code> (GC quay cuồng thu hồi rất ít), <code>Metaspace</code> (rò rỉ class/classloader), <code>direct buffer memory</code> (bộ nhớ ngoài heap của NIO/Netty), <code>Requested array size exceeds VM limit</code>, và <code>unable to create native thread</code> (hết giới hạn luồng/RAM native của HĐH). Trong mã nghiệp vụ tuyệt đối không bắt rồi nuốt OOM vì trạng thái dữ liệu và khoá có thể đã hỏng dở dang; thay vào đó bật <code>-XX:+HeapDumpOnOutOfMemoryError</code> và <code>-XX:+ExitOnOutOfMemoryError</code> để container khởi động lại sạch.<br>
<em>Câu hỏi đào sâu "vì sao":</em> <code>OutOfMemoryError</code> của JVM khác <code>OOMKilled</code> (mã thoát 137) của Linux/Docker ở đâu? (<code>OutOfMemoryError</code> do chính JVM ném khi chạm ngưỡng nội bộ như <code>-Xmx</code>; còn <code>OOMKilled</code> là nhân Linux gửi <code>SIGKILL</code> khi tổng RSS — bộ nhớ vật lý thực chiếm — của cả tiến trình gồm heap + Metaspace + thread stack + direct buffer vượt hạn mức cgroup, nên JVM chết ngay không kịp chạy <code>finally</code> hay xuất heap dump.)<br>
<em>Lỗi trả lời hay gặp:</em> Gặp OOM nào cũng khuyên "tăng <code>-Xmx</code>" — tăng <code>-Xmx</code> thực chất làm lỗi <code>unable to create native thread</code> và <code>OOMKilled</code> trên Docker <em>nặng thêm</em> vì bớt chỗ của bộ nhớ native!</li>

<li><strong>[3–4 năm] Log production hiện hàng trăm lỗi <code>NoClassDefFoundError: Could not initialize class X</code> dù kiểm tra file JAR vẫn thấy đủ <code>X.class</code>. Chuyện gì đã xảy ra?</strong><br>
<em>Câu trả lời mẫu:</em> Ở lần đầu tiên JVM khởi tạo lớp <code>X</code>, khối khởi tạo tĩnh (<code>&lt;clinit&gt;</code>) đã thất bại và JVM đánh dấu vĩnh viễn lớp <code>X</code> là hỏng. Theo JVMS §5.5, chỉ khi ngoại lệ trong <code>&lt;clinit&gt;</code> <strong>không phải</strong> <code>Error</code> thì JVM mới bọc thành <code>ExceptionInInitializerError</code>; còn nếu <code>&lt;clinit&gt;</code> ném thẳng một <code>Error</code> (ví dụ <code>OutOfMemoryError</code>) thì <code>Error</code> đó đi ra nguyên dạng — nhưng dù ở nhánh nào, lớp <code>X</code> vẫn bị đánh dấu lỗi và mọi lần chạm sau đó trong cùng vòng đời JVM đều ném <code>NoClassDefFoundError: Could not initialize class X</code>. Phải tìm vết lỗi đầu tiên (hoặc <code>Caused by</code> trên JDK mới) để thấy lỗi gốc, ví dụ đọc thiếu biến môi trường trong trường <code>static</code>.<br>
<em>Câu hỏi đào sâu "vì sao":</em> <code>NoClassDefFoundError</code> khác <code>ClassNotFoundException</code> ở điểm nào? (<code>ClassNotFoundException</code> là checked exception khi nạp động theo tên bằng <code>Class.forName</code> thất bại; <code>NoClassDefFoundError</code> là <code>Error</code> khi lớp tồn tại lúc biên dịch nhưng không tìm thấy lúc chạy hoặc hỏng trong giai đoạn khởi tạo tĩnh.)<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ đi sửa pom.xml / classpath mà không tìm lỗi trong khối <code>static {}</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-chi-phi-stacktrace.java</code> trên máy bạn, sau đó thêm độ sâu <code>100</code> vào mảng <code>new int[]{5, 50, 100}</code> và quan sát khoảng cách thời gian giữa exception thường với <code>if</code> / exception tắt stack trace giãn rộng ra thế nào.</li>
<li>Chạy <code>02-fast-throw.java</code> hai lần: một lần mặc định và một lần kèm cờ <code>-XX:-OmitStackTraceInFastThrow</code>. Ghi lại trên máy bạn HotSpot bắt đầu bỏ stack trace ở lần lặp thứ mấy.</li>
<li>Trong <code>04-twr-suppressed.java</code>, tự viết thêm một hàm <code>closeAll(List&lt;AutoCloseable&gt; ds)</code> đóng mọi phần tử theo thứ tự ngược mà KHÔNG dùng <code>try-with-resources</code>, giữ lỗi đầu tiên làm lỗi chính và gắn mọi lỗi đóng sau đó bằng <code>addSuppressed()</code>. Thử với ba đối tượng <code>Kenh</code> cùng ném lỗi khi đóng.</li>
<li>Trong <code>06-exception-trong-luong.java</code>, sửa ca 5 (<code>scheduleAtFixedRate</code>) bằng cách bọc thân lambda trong <code>try { ... } catch (Exception e) { ... }</code> sao cho sau lỗi ở lần 2, các lần 3, 4, 5 vẫn chạy tiếp bình thường và lỗi lần 2 được in rõ.</li>
</ol>
<p><strong>Đạt khi:</strong> độ sâu 100 trong <code>01-chi-phi-stacktrace.java</code> chậm hơn rõ rệt so với độ sâu 50; <code>02-fast-throw.java</code> chỉ in <code>Mat stack trace: 0</code> khi bật <code>-XX:-OmitStackTraceInFastThrow</code>; hàm <code>closeAll</code> in ra 1 lỗi chính kèm 2 lỗi suppressed; và lịch ở ca 5 chạy được ít nhất 5 lần trong 260 ms.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">fillInStackTrace() (điền vết ngăn xếp)</span><span class="v">Hàm native của <code>Throwable</code> duyệt các khung gọi đang sống của luồng lúc khởi tạo ngoại lệ (tối đa theo <code>-XX:MaxJavaStackTraceDepth</code>, mặc định 1024).</span></div>
<div class="kv"><span class="k">OmitStackTraceInFastThrow (bỏ vết khi ném nhanh)</span><span class="v">Tối ưu mặc định của HotSpot C2 JIT thay ngoại lệ ngầm do JVM sinh lặp lại ở điểm nóng bằng thể hiện dựng sẵn không có stack trace.</span></div>
<div class="kv"><span class="k">Exception table (bảng ngoại lệ)</span><span class="v">Bảng metadata trong bytecode mỗi hàm ánh xạ khoảng lệnh (<code>from..to</code>) tới địa chỉ nhánh <code>catch</code>/<code>finally</code>.</span></div>
<div class="kv"><span class="k">Suppressed exception (ngoại lệ bị đè)</span><span class="v">Ngoại lệ phụ (thường từ <code>AutoCloseable.close()</code>) được gắn vào ngoại lệ chính qua <code>addSuppressed()</code> để không mất dấu vết.</span></div>
<div class="kv"><span class="k">OutOfMemoryError (lỗi cạn bộ nhớ)</span><span class="v"><code>Error</code> của JVM có nhiều biến thể cụ thể (heap, Metaspace, direct buffer, giới hạn mảng, luồng native) tuỳ vùng nhớ nào cạn.</span></div>
<div class="kv"><span class="k">ExceptionInInitializerError (lỗi khởi tạo tĩnh)</span><span class="v"><code>Error</code> bọc ngoại lệ không phải <code>Error</code> ném ra từ <code>&lt;clinit&gt;</code> của lớp; mọi lần chạm lớp đó sau này đều ra <code>NoClassDefFoundError</code>.</span></div>
<div class="kv"><span class="k">FutureTask.setException() (cất lỗi vào Future)</span><span class="v">Bước bên trong tác vụ của <code>submit()</code> bắt trọn <code>Throwable</code> và lưu vào <code>Future</code> thay vì để thoát ra <code>UncaughtExceptionHandler</code>.</span></div>
<div class="kv"><span class="k">Exception translation (dịch ngoại lệ)</span><span class="v">Bọc ngoại lệ tầng thấp thành ngoại lệ nghiệp vụ ở tầng cao hơn kèm trường ngữ cảnh có cấu trúc mà vẫn giữ nguyên <code>cause</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tạo exception tốn kém vì <code>fillInStackTrace()</code> duyệt các khung gọi đang sống (tối đa 1024 frame mặc định qua <code>-XX:MaxJavaStackTraceDepth</code>) và chi phí tăng theo độ sâu; tuyệt đối không dùng exception cho luồng rẽ nhánh thông thường.</li>
<li>Cờ mặc định <code>-XX:+OmitStackTraceInFastThrow</code> khiến HotSpot C2 bỏ stack trace khi cùng một ngoại lệ ngầm do JVM sinh nổ liên tục (không áp dụng cho <code>throw new ...</code> tường minh); gặp NPE trắng trace trên production hãy xem log đầu sau khởi động hoặc tắt tạm cờ này.</li>
<li><code>javac</code> chụp sẵn giá trị <code>return</code> trước khi chạy bản sao khối <code>finally</code>; không bao giờ đặt <code>return</code> hay <code>throw</code> trong <code>finally</code>, và nhớ <code>finally</code> không chạy khi vòng lặp vô hạn/deadlock, <code>System.exit</code>, <code>SIGKILL</code> hay luồng daemon bị cắt ngang.</li>
<li><code>try-with-resources</code> được trình biên dịch dịch thành các nhánh bắt ngoại lệ gọi <code>addSuppressed()</code>, tự đóng ngược thứ tự kể cả khi tài nguyên sau lỗi ngay trong constructor (luôn tách từng luồng bọc thành biến riêng).</li>
<li>Luôn đọc hết thông điệp sau dấu hai chấm của <code>OutOfMemoryError</code> để biết vùng nhớ nào cạn, không nuốt <code>Error</code> trong mã nghiệp vụ, và bật <code>-XX:+ExitOnOutOfMemoryError</code> cùng <code>-XX:+HeapDumpOnOutOfMemoryError</code> trong container.</li>
<li><code>executor.submit()</code>, <code>ScheduledExecutorService</code> và <code>CompletableFuture</code> đều giữ lỗi trong Future mà không kích hoạt <code>UncaughtExceptionHandler</code>; luôn kiểm tra <code>Future</code> (hoặc ghi đè <code>afterExecute()</code> kèm <code>isDone()</code>) và gắn <code>exceptionally()</code>/<code>handle()</code> (nhớ <code>join()</code> ném unchecked <code>CompletionException</code> còn <code>get()</code> ném checked <code>ExecutionException</code>).</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Throwable</span><span class="lc-sub">Tài liệu chính thức về fillInStackTrace(), writableStackTrace, enableSuppression, addSuppressed() và initCause().</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 §14.20.3 — try-with-resources</span><span class="lc-sub">Đặc tả ngôn ngữ chính thức về thứ tự đóng tài nguyên và quy tắc suppressed exception.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Troubleshooting Guide</span><span class="lc-sub">Hướng dẫn chính thức của Oracle để chẩn đoán từng loại OutOfMemoryError, StackOverflowError và sự cố JVM.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — ThreadPoolExecutor.java</span><span class="lc-sub">Đọc thẳng runWorker() và mẫu afterExecute() trong Javadoc để bắt ngoại lệ nằm trong FutureTask.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lệnh java JDK 21</span><span class="lc-sub">Tra cứu chính thức các cờ -XX:+ExitOnOutOfMemoryError, -XX:+HeapDumpOnOutOfMemoryError và -XX:-OmitStackTraceInFastThrow.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Classic I/O done right: decorators, buffering, charsets, Files API and the danger of serialization|||5.2 — I/O cổ điển làm cho đúng: decorator, đệm, bảng mã, Files API và hiểm hoạ serialization",
      slug: "jvc-5-2-io-serialization",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ kiến trúc Decorator/Adapter của java.io, đo thật chênh lệch đệm ở tầng syscall, hiểu JEP 400 UTF-8 mặc định và CharsetDecoder, dùng NIO.2 Path/Files an toàn nguyên tử, mổ xẻ chuỗi gadget Java serialization và phòng thủ bằng bộ lọc ObjectInputFilter (JEP 290 & 415).",
      // tiêu đề Gemini đề xuất (chưa dùng): 5.2 — Classic I/O done right: decorators, buffering, charsets, Files API & serialization|||5.2 — I/O cổ điển: decorator, đệm, bảng mã, Files API & hiểm hoạ serialization
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Classic I/O &amp; Serialization</span>
<h2>Classic I/O is a stack of pipes, not a single call: master decorators, buffering syscalls, JEP 400 charsets, the NIO.2 Files API, and why Java serialization needs strict filters</h2>
<p class="lead">Every Java student has written <code>new BufferedReader(new FileReader(...))</code> to read a text file. Yet production outages and 3–4-year Java backend interviews hinge on what happens underneath that one line: why forgetting a buffer turns a ~35 ms buffered write into a 5-second stall on our macOS arm64 test machine, why data gets stuck inside multi-layer decorator buffers, why accented Vietnamese text silently turns into mojibake across operating systems before Java 18 (JEP 400), why <code>Files.lines()</code> leaks OS file descriptors if left unclosed, and how a single call to <code>ObjectInputStream.readObject()</code> can run attacker-controlled gadget chains <em>before</em> your cast even executes. In this lesson, you will inspect JDK 21 I/O classes with <code>javap</code>, measure real buffering speedups on disk, reproduce mojibake and path traversal defenses, watch a safe simulated gadget fire before a cast, and block it with JEP 290 and JEP 415 deserialization filters.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Explain the Decorator and Adapter architecture of <code>java.io</code>, read <code>BufferedInputStream</code> internals via <code>javap -constants -p</code> (including its 8,192-byte default buffer and JDK 21's <code>InternalLock</code>), and compose multi-stage streams without hitting the multi-layer <code>flush()</code> trap.</li>
<li>Measure the real throughput gap between unbuffered byte-at-a-time I/O, 8 KB buffered streams, 64 KB byte arrays, and <code>InputStream.transferTo()</code>, and explain the gap in terms of user-space to kernel-space system calls.</li>
<li>Explain JEP 400 (UTF-8 by default since Java 18), distinguish <code>file.encoding</code>, <code>native.encoding</code>, and <code>stdout.encoding</code>, compare <code>FileReader</code> against <code>Files.readString()</code>, and catch corrupted byte sequences with <code>CharsetDecoder</code> + <code>CodingErrorAction.REPORT</code>.</li>
<li>Use the NIO.2 <code>Path</code> and <code>Files</code> API instead of legacy <code>java.io.File</code>: defend against Path Traversal with <code>normalize().startsWith()</code>, perform atomic snapshot writes with <code>StandardCopyOption.ATOMIC_MOVE</code>, and stream large files lazily with <code>Files.lines()</code> inside <code>try-with-resources</code>.</li>
<li>Dissect the Java serialization binary wire format (<code>AC ED 00 05</code>), show why ordinary classes bypass constructors and invariants while <code>record</code> classes enforce their canonical constructor, and explain how real gadget chains (such as the 2015 Apache Commons Collections chain) achieve remote code execution inside <code>readObject()</code>.</li>
<li>Configure allowlist-based <code>ObjectInputFilter</code> rules (JEP 290, JDK 9) and immutable context-specific filter factories (JEP 415, JDK 17) when legacy Java serialization cannot yet be replaced by JSON or Protocol Buffers.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 — 9.1 Reading &amp; writing files</a> introduces the basic distinction between byte and character streams, simple text read/write, and the idea of <code>Serializable</code>; <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-doc-ghi-tep">LAB211 — 5.2 Files: text, serialize, CSV, zip</a> covers a <code>FileUtils</code> helper for dictionary files and highlights practical lab pitfalls (copying binaries with <code>Reader</code>, appending to <code>ObjectOutputStream</code>, closing <code>ZipOutputStream</code>, and <code>Properties.load()</code> backslashes). This lesson <strong>does not repeat</strong> those basics or their examples — we go straight into JDK 21 internals, syscall measurements, JEP 400, NIO.2 atomic/security patterns, gadget chains, and JEP 290/415 filters.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You only need JDK 21 (<code>java -version</code> prints 21) and a terminal. All seven demos below use standard JDK APIs with zero external libraries and clean up their own temporary files:</p>
<pre><code class="language-bash">javap -p java.io.FilterInputStream java.io.BufferedInputStream java.io.InputStreamReader
javap -constants -p java.io.BufferedInputStream java.io.ObjectStreamConstants
java 01-decorator-luong.java                              <span class="tok-comment"># section 1: Decorator chain, flush trap, read counter</span>
java 02-do-dem-buffering.java                             <span class="tok-comment"># section 2: measure unbuffered vs buffered on 2 MB file</span>
java 03-bang-ma-jep400.java                               <span class="tok-comment"># section 3: JDK 21 UTF-8 default &amp; strict CharsetDecoder</span>
java -Dfile.encoding=ISO-8859-1 03-bang-ma-jep400.java    <span class="tok-comment"># section 3: simulate pre-Java-18 non-UTF-8 default</span>
java 04-path-va-files.java                                <span class="tok-comment"># section 4: Path Traversal defense, atomic move, Files.lines</span>
java 05-serialization-ben-trong.java                      <span class="tok-comment"># section 5: AC ED 00 05 header, bypassed constructor, record</span>
java 06-gadget-va-bo-loc.java                             <span class="tok-comment"># section 5 &amp; 6: safe gadget demo + JEP 290 allowlist filter</span>
java 06b-jep415-factory.java                              <span class="tok-comment"># section 6: JEP 415 filter factory &amp; lock-once rule</span></code></pre>
<p>Every output block below is copied verbatim from runs on the author's machine (<strong>JDK 21.0.9, macOS arm64, 10 cores</strong> — disk timings will vary on your machine; the buffering benchmark was run three times to confirm the trend).</p>

<h3>1. Byte streams, character streams, and the Decorator/Adapter stack</h3>
<p>Everyday analogy: think of a water filtration system under a kitchen sink. The main pipe brings raw water from the street (the data source, such as a file or socket). You screw on modular cartridges in sequence: a sediment filter, a carbon filter, a UV lamp, and finally an adapter nozzle that fits your faucet. Each cartridge accepts a pipe on one end and exposes the <em>exact same pipe interface</em> on the other end, so you can stack them in any combination without manufacturing a separate "CarbonPlusUVPlusFaucetPipe" class.</p>
<p>That is why <code>java.io</code> splits cleanly into two orthogonal axes and uses two classic GoF design patterns (covered as patterns in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>):</p>
<ul>
<li><strong>Byte streams (<code>InputStream</code> / <code>OutputStream</code>):</strong> move raw 8-bit bytes (0–255). Use them for binary formats (images, ZIP/GZIP archives, PDFs, network protocols, cryptographic hashes) and as the foundation underneath text streams.</li>
<li><strong>Character streams (<code>Reader</code> / <code>Writer</code>):</strong> move 16-bit UTF-16 <code>char</code> code units decoded from or encoded into bytes using a <code>Charset</code>. Never pass arbitrary binary data through a <code>Reader</code>/<code>Writer</code>, because decoding invalid byte sequences replaces or corrupts them.</li>
<li><strong>Decorator pattern (<code>FilterInputStream</code> / <code>FilterOutputStream</code>):</strong> wraps an existing stream of the same base type and adds one capability — buffering (<code>Buffered*</code>), compression (<code>GZIP*</code>), cryptographic hashing (<code>Digest*</code>), or typed primitives (<code>Data*</code>).</li>
<li><strong>Adapter pattern (<code>InputStreamReader</code> / <code>OutputStreamWriter</code>):</strong> bridges the byte world and the character world by holding an internal <code>StreamDecoder</code> or <code>StreamEncoder</code> configured with a <code>Charset</code>.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Application code</span><span class="lz-v">Calls <code>writer.write(String)</code> with text characters.</span></div>
<div class="lz-layer"><span class="lz-k">Adapter: OutputStreamWriter</span><span class="lz-v">Uses <code>CharsetEncoder</code> (UTF-8) to convert <code>char</code> sequences into bytes inside its own internal buffer.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: BufferedOutputStream</span><span class="lz-v">Batches small byte writes into an 8 KB <code>byte[]</code> array before pushing chunks downward.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: GZIPOutputStream</span><span class="lz-v">Compresses each incoming chunk on the fly using DEFLATE and writes the GZIP trailer on <code>close()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: DigestOutputStream</span><span class="lz-v">Updates a SHA-256 <code>MessageDigest</code> as every compressed byte passes through — zero second pass over the file.</span></div>
<div class="lz-layer"><span class="lz-k">Sink: File / ByteArrayOutputStream</span><span class="lz-v">Writes the final compressed bytes to OS file descriptor or RAM.</span></div>
</div>

<p>Inspect the real JDK 21 class declarations with <code>javap -p</code> (excerpt from <code>00-javap-io.txt</code>):</p>
<div class="out">public class java.io.FilterInputStream extends java.io.InputStream {
  protected volatile java.io.InputStream in;
  protected java.io.FilterInputStream(java.io.InputStream);
  public int read() throws java.io.IOException;
  public int read(byte[]) throws java.io.IOException;
  public int read(byte[], int, int) throws java.io.IOException;
…
  public void close() throws java.io.IOException;
…
}
Compiled from "InputStreamReader.java"
public class java.io.InputStreamReader extends java.io.Reader {
  private final sun.nio.cs.StreamDecoder sd;
…
  public java.io.InputStreamReader(java.io.InputStream, java.nio.charset.Charset);
  public java.io.InputStreamReader(java.io.InputStream, java.nio.charset.CharsetDecoder);
…
}</div>
<p>Notice two concrete details straight from JDK 21: <code>FilterInputStream</code> holds a single wrapped reference <code>protected volatile InputStream in</code> and delegates every method to it; and <code>InputStreamReader</code> is a <code>Reader</code> wrapping a <code>sun.nio.cs.StreamDecoder</code> that translates raw bytes from an <code>InputStream</code> into characters.</p>
<p><strong>Inside JDK 21's <code>BufferedOutputStream</code>, <code>StreamEncoder</code>, and <code>PrintWriter</code>:</strong> excerpted directly from JDK 21.0.9 source (<code>java.base</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// java.io.BufferedOutputStream (JDK 21)</span>
private void implWrite(int b) throws IOException {
    growIfNeeded(1);
    if (count &gt;= buf.length) flushBuffer(); <span class="tok-comment">// writes buf[0..count) to out</span>
    buf[count++] = (byte) b;
}
private void implFlush() throws IOException {
    flushBuffer();
    out.flush(); <span class="tok-comment">// cascades DOWNWARD only — never knows what wraps this stream!</span>
}

<span class="tok-comment">// sun.nio.cs.StreamEncoder (backing OutputStreamWriter in JDK 21)</span>
void implFlush() throws IOException {
    implFlushBuffer(); <span class="tok-comment">// drains StreamEncoder's internal ByteBuffer bb into out</span>
    if (out != null) out.flush();
}</code></pre>
<p>Look at how flushing flows: <code>flush()</code> cascades <strong>strictly downward</strong> from outer to inner. Calling <code>osw.flush()</code> drains <code>StreamEncoder</code>'s own <code>ByteBuffer</code> and calls <code>bos.flush()</code>, whereas calling <code>bos.flush()</code> directly never notifies the <code>OutputStreamWriter</code> sitting above it. Even more subtly, calling <code>flush()</code> on <code>OutputStreamWriter</code> does <em>not</em> flush every lower layer unconditionally: by default (<code>syncFlush = false</code>), <code>GZIPOutputStream.flush()</code> (inherited from <code>DeflaterOutputStream</code>) only calls <code>out.flush()</code> <em>without</em> flushing the DEFLATE compressor's internal state — compressed bytes and the GZIP trailer are only guaranteed to emit when you call <code>finish()</code>/<code>close()</code> (or construct <code>GZIPOutputStream</code> with <code>syncFlush = true</code>).</p>
<ul>
<li><strong>Watch out for <code>PrintWriter</code> and <code>PrintStream</code> swallowing <code>IOException</code>:</strong> unlike standard <code>Writer</code>/<code>OutputStream</code> subclasses, <code>PrintWriter</code> (and <code>PrintStream</code>, such as <code>System.out</code>) catches <code>IOException</code> inside <code>write()</code>, <code>println()</code>, and <code>flush()</code>, sets an internal boolean flag <code>trouble = true</code>, and returns silently. If a disk fills up or a socket resets while writing through <code>PrintWriter</code>, your code will never see an exception unless you explicitly call <code>writer.checkError()</code>. Avoid <code>PrintWriter</code> for critical file or network writes where silent truncation would be dangerous.</li>
</ul>
<p>Let's run <code>01-decorator-luong.java</code> to see three things at once: (1) composing four layers to write, GZIP-compress, and compute a SHA-256 checksum in a single pass; (2) the hidden <code>flush()</code> trap when you flush the wrong layer; and (3) a custom <code>FilterInputStream</code> that counts exact downstream <code>read()</code> calls:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-decorator-luong.java — Decorator + Adapter stack, flush() trap, and downstream read counter</span>
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

class DecoratorLuong {

    static class DemGoiInputStream extends FilterInputStream {
        int soLanDoc = 0;

        DemGoiInputStream(InputStream in) {
            super(in);
        }

        @Override
        public int read() throws IOException {
            soLanDoc++;
            return super.read();
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            soLanDoc++;
            return super.read(b, off, len);
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Xep chong Decorator: Writer -&gt; Buffered -&gt; GZIP -&gt; Digest -&gt; ByteArray ===");
        ByteArrayOutputStream dich = new ByteArrayOutputStream();
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");

        String noiDung = "CTCache snapshot v1 | ".repeat(200) + "Hoan tat: Phở Hà Nội";
        byte[] byteGoc = noiDung.getBytes(StandardCharsets.UTF_8);

        try (DigestOutputStream digestOut = new DigestOutputStream(dich, sha256);
             GZIPOutputStream gzipOut = new GZIPOutputStream(digestOut);
             BufferedOutputStream bufOut = new BufferedOutputStream(gzipOut, 8192);
             OutputStreamWriter writer = new OutputStreamWriter(bufOut, StandardCharsets.UTF_8)) {
            writer.write(noiDung);
        } <span class="tok-comment">// closes outer-to-inner: flushes Writer -&gt; flushes Buffered -&gt; writes GZIP trailer -&gt; closes Digest</span>

        byte[] daNen = dich.toByteArray();
        String maBam = HexFormat.of().formatHex(sha256.digest());
        System.out.println("  Kich thuoc UTF-8 goc : " + byteGoc.length + " byte");
        System.out.println("  Kich thuoc sau GZIP  : " + daNen.length + " byte");
        System.out.println("  SHA-256 cua file nen : " + maBam.substring(0, 24) + "...");

        <span class="tok-comment">// Decompress and read back using the mirror Decorator chain</span>
        String docLai;
        try (ByteArrayInputStream nguon = new ByteArrayInputStream(daNen);
             GZIPInputStream gzipIn = new GZIPInputStream(nguon);
             BufferedReader reader = new BufferedReader(new InputStreamReader(gzipIn, StandardCharsets.UTF_8))) {
            docLai = reader.readLine();
        }
        System.out.println("  Khop nguyen ven      : " + noiDung.equals(docLai));

        System.out.println("=== 2) Bay quen flush(): du lieu nam ket trong dem noi bo ===");
        ByteArrayOutputStream boNho = new ByteArrayOutputStream();
        BufferedOutputStream bos = new BufferedOutputStream(boNho, 8192);
        OutputStreamWriter osw = new OutputStreamWriter(bos, StandardCharsets.UTF_8);
        osw.write("Dong log quan trong truoc khi sap");
        System.out.println("  Truoc khi flush()    : " + boNho.size() + " byte da xuong dich");
        bos.flush();
        System.out.println("  Chi flush tang duoi  : " + boNho.size() + " byte (van ket o OutputStreamWriter!)");
        osw.flush();
        System.out.println("  Sau osw.flush()      : " + boNho.size() + " byte da xuong dich");
        osw.close();

        System.out.println("=== 3) Dem so lan goi read() xuong luong goc (1 MB du lieu) ===");
        byte[] motMB = new byte[1024 * 1024];

        DemGoiInputStream khongDem = new DemGoiInputStream(new ByteArrayInputStream(motMB));
        long tong1 = 0;
        int b;
        while ((b = khongDem.read()) != -1) tong1 += b;

        DemGoiInputStream coDemGoc = new DemGoiInputStream(new ByteArrayInputStream(motMB));
        BufferedInputStream coDem = new BufferedInputStream(coDemGoc); <span class="tok-comment">// default 8192 bytes</span>
        long tong2 = 0;
        while ((b = coDem.read()) != -1) tong2 += b;

        System.out.println("  Khong dem (doc tung byte)     : " + khongDem.soLanDoc + " lan goi read() xuong goc (tong=" + tong1 + ")");
        System.out.println("  Co BufferedInputStream (8 KB) : " + coDemGoc.soLanDoc + " lan goi read() xuong goc (tong=" + tong2 + ")");
    }
}</code></pre>
<div class="out">=== 1) Xep chong Decorator: Writer -&gt; Buffered -&gt; GZIP -&gt; Digest -&gt; ByteArray ===
  Kich thuoc UTF-8 goc : 4425 byte
  Kich thuoc sau GZIP  : 101 byte
  SHA-256 cua file nen : 0f9c3a32086aae5925296d7b...
  Khop nguyen ven      : true
=== 2) Bay quen flush(): du lieu nam ket trong dem noi bo ===
  Truoc khi flush()    : 0 byte da xuong dich
  Chi flush tang duoi  : 0 byte (van ket o OutputStreamWriter!)
  Sau osw.flush()      : 33 byte da xuong dich
=== 3) Dem so lan goi read() xuong luong goc (1 MB du lieu) ===
  Khong dem (doc tung byte)     : 1048577 lan goi read() xuong goc (tong=0)
  Co BufferedInputStream (8 KB) : 129 lan goi read() xuong goc (tong=0)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — flushing or closing an inner stream instead of the outermost decorator loses bytes and truncates archives.</strong> In Part 2 above, calling <code>bos.flush()</code> produced <strong>0 bytes</strong> in the destination because the 33 UTF-8 bytes were still buffered inside <code>OutputStreamWriter</code>'s internal <code>StreamEncoder</code>! Always call <code>flush()</code> and <code>close()</code> on the <strong>outermost</strong> stream (or declare each layer as its own variable in <code>try-with-resources</code> as in Part 1, so Java closes outer-to-inner and preserves suppressed exceptions — see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a>). Even worse, if you wrap <code>new GZIPOutputStream(new FileOutputStream(...))</code> on one line inside <code>try(...)</code> and the outer constructor throws, the inner file descriptor leaks; splitting variables fixes both.</p></div>

<div class="note-ct"><strong>Comparing with Node.js:</strong> In Node.js (<a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — 3.3 Streams</a>), you chain transforms asynchronously with <code>pipeline(readStream, zlib.createGzip(), hashTransform, writeStream)</code>, where Node manages chunked <code>Buffer</code> objects and backpressure via the event loop. Classic <code>java.io</code> decorators solve the same composability problem synchronously: calling <code>read()</code> pulls through the chain, and calling <code>write()</code> pushes through the chain on the calling thread.</div>

<h3>2. Buffering and measuring the real cost of syscalls</h3>
<p>Look back at Part 3 of the previous output: reading 1 MB byte-by-byte made <strong>1,048,577</strong> calls to the underlying stream (1,048,576 bytes plus 1 EOF call returning <code>-1</code>). Wrapping it with a default <code>BufferedInputStream</code> cut that to <strong>129</strong> calls (<code>1,048,576 / 8,192 = 128</code> full buffer refills plus 1 EOF). When the underlying stream is a <code>FileInputStream</code> or <code>FileOutputStream</code>, every unbuffered call crosses the boundary from JVM user space into the operating system kernel via a <code>read()</code> or <code>write()</code> system call (syscall).</p>
<p>Everyday analogy: carrying 2,000 bricks from a truck into a building one brick per trip means walking through the security gate 2,000 times and signing the logbook each time. Loading a wheelbarrow with 80 bricks cuts the gate crossings to 25 — even though the total number of bricks is identical.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Without buffer</span><span class="lz-t">1 byte = 1 syscall</span><span class="lz-d"><code>FileOutputStream.write(b)</code> calls native JNI <code>writeBytes</code> → OS syscall <code>write()</code> → user/kernel mode switch on <em>every single byte</em>.</span></div>
<div class="lz-step"><span class="lz-k">With Buffered* (8 KB)</span><span class="lz-t">Batch in Java heap</span><span class="lz-d"><code>BufferedOutputStream</code> copies bytes into its in-memory <code>byte[8192]</code> array at RAM speed and triggers one syscall only when full (or on <code>flush()</code>).</span></div>
<div class="lz-step"><span class="lz-k">With byte[65536] / transferTo</span><span class="lz-t">Bulk array transfer</span><span class="lz-d">Passes a 64 KB array straight to a single native <code>readBytes</code>/<code>writeBytes</code> call, avoiding per-byte Java method dispatch and lock checks.</span></div>
</div>

<p><strong>Inside JDK 21's <code>BufferedInputStream</code>:</strong> run <code>javap -constants -p java.io.BufferedInputStream</code> (excerpt from <code>00b-javap-constants.txt</code>):</p>
<div class="out">public class java.io.BufferedInputStream extends java.io.FilterInputStream {
  private static final int DEFAULT_BUFFER_SIZE = 8192;
  private static final byte[] EMPTY;
…
  private final jdk.internal.misc.InternalLock lock;
  private final int initialSize;
  protected volatile byte[] buf;
  protected int count;
  protected int pos;
…
  private void fill() throws java.io.IOException;
…
  public long transferTo(java.io.OutputStream) throws java.io.IOException;
}</div>
<p>Three JDK 21 details worth knowing for senior interviews:</p>
<ul>
<li><code>DEFAULT_BUFFER_SIZE = 8192</code> (8 KB) is the default array size; you can pass a larger size (e.g., <code>65536</code>) for sequential large-file processing.</li>
<li><code>buf</code> is initialized lazily from <code>EMPTY</code> on the first actual read — if you only call <code>transferTo()</code> without prior byte reads, JDK 21 avoids allocating the internal buffer altogether.</li>
<li>JDK 21 replaced legacy <code>synchronized</code> methods with <code>jdk.internal.misc.InternalLock lock</code> (for non-subclassed <code>BufferedInputStream</code>) so blocking reads do not pin virtual threads in JDK 21 (a topic we dissect in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>).</li>
</ul>

<p>Now let's measure real disk write and read latency on a 2 MB file in <code>02-do-dem-buffering.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-do-dem-buffering.java — Measure unbuffered vs 8 KB buffered vs 64 KB array vs transferTo on a 2 MB file</span>
import java.io.*;
import java.nio.file.*;

class DoDemBuffering {
    static final int KICH_THUOC = 2 * 1024 * 1024; <span class="tok-comment">// 2 MB</span>

    public static void main(String[] args) throws Exception {
        Path thuMucTam = Files.createTempDirectory("jvc-5-2-buf-");
        Path tep1 = thuMucTam.resolve("khong-dem.bin");
        Path tep2 = thuMucTam.resolve("co-dem-8k.bin");
        Path tep3 = thuMucTam.resolve("mang-64k.bin");

        byte[] khoi64K = new byte[64 * 1024];
        for (int i = 0; i &lt; khoi64K.length; i++) khoi64K[i] = (byte) (i &amp; 0xFF);

        try {
            System.out.println("Kich thuoc tep thu nghiem: " + (KICH_THUOC / (1024 * 1024)) + " MB (" + KICH_THUOC + " byte)");

            <span class="tok-comment">// --- WRITE ---</span>
            long t0 = System.nanoTime();
            try (OutputStream out = new FileOutputStream(tep1.toFile())) {
                for (int i = 0; i &lt; KICH_THUOC; i++) {
                    out.write(i &amp; 0xFF); <span class="tok-comment">// every write(int) = 1 OS write() syscall</span>
                }
            }
            long ghiKhongDemUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            try (OutputStream out = new BufferedOutputStream(new FileOutputStream(tep2.toFile()), 8192)) {
                for (int i = 0; i &lt; KICH_THUOC; i++) {
                    out.write(i &amp; 0xFF); <span class="tok-comment">// batches 8192 bytes in heap before each syscall</span>
                }
            }
            long ghiCoDem8KUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            try (OutputStream out = new FileOutputStream(tep3.toFile())) {
                int conLai = KICH_THUOC;
                while (conLai &gt; 0) {
                    int n = Math.min(conLai, khoi64K.length);
                    out.write(khoi64K, 0, n);
                    conLai -= n;
                }
            }
            long ghiMang64KUs = (System.nanoTime() - t0) / 1_000;

            System.out.println("=== GHI TEP 2 MB ===");
            System.out.printf("  FileOutputStream.write(int) khong dem : %7.2f ms%n", ghiKhongDemUs / 1000.0);
            System.out.printf("  BufferedOutputStream (8 KB)           : %7.2f ms%n", ghiCoDem8KUs / 1000.0);
            System.out.printf("  FileOutputStream.write(byte[65536])   : %7.2f ms%n", ghiMang64KUs / 1000.0);

            <span class="tok-comment">// --- READ ---</span>
            long tongA = 0;
            t0 = System.nanoTime();
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                int b;
                while ((b = in.read()) != -1) tongA += b;
            }
            long docKhongDemUs = (System.nanoTime() - t0) / 1_000;

            long tongB = 0;
            t0 = System.nanoTime();
            try (InputStream in = new BufferedInputStream(new FileInputStream(tep2.toFile()), 8192)) {
                int b;
                while ((b = in.read()) != -1) tongB += b;
            }
            long docCoDem8KUs = (System.nanoTime() - t0) / 1_000;

            long tongC = 0;
            byte[] buf64K = new byte[64 * 1024];
            t0 = System.nanoTime();
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                int n;
                while ((n = in.read(buf64K)) != -1) {
                    for (int i = 0; i &lt; n; i++) tongC += (buf64K[i] &amp; 0xFF);
                }
            }
            long docMang64KUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            long daChuyen;
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                daChuyen = in.transferTo(OutputStream.nullOutputStream());
            }
            long docTransferToUs = (System.nanoTime() - t0) / 1_000;

            System.out.println("=== DOC TEP 2 MB ===");
            System.out.printf("  FileInputStream.read() khong dem      : %7.2f ms (tong=%d)%n", docKhongDemUs / 1000.0, tongA);
            System.out.printf("  BufferedInputStream (8 KB)            : %7.2f ms (tong=%d)%n", docCoDem8KUs / 1000.0, tongB);
            System.out.printf("  FileInputStream.read(byte[65536])     : %7.2f ms (tong=%d)%n", docMang64KUs / 1000.0, tongC);
            System.out.printf("  InputStream.transferTo(nullOut)       : %7.2f ms (bytes=%d)%n", docTransferToUs / 1000.0, daChuyen);
        } finally {
            Files.deleteIfExists(tep1);
            Files.deleteIfExists(tep2);
            Files.deleteIfExists(tep3);
            Files.deleteIfExists(thuMucTam);
        }
    }
}</code></pre>
<p>One run on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — two additional runs produced writes of 6,108.81 / 34.25 / 0.76 ms and 5,988.56 / 34.16 / 0.86 ms, and reads of 1,391.43 / 36.73 / 8.08 / 0.61 ms and 1,083.38 / 32.93 / 7.69 / 1.00 ms; for rigorous microbenchmarking see JMH in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>):</p>
<div class="out">Kich thuoc tep thu nghiem: 2 MB (2097152 byte)
=== GHI TEP 2 MB ===
  FileOutputStream.write(int) khong dem : 5150.23 ms
  BufferedOutputStream (8 KB)           :   35.07 ms
  FileOutputStream.write(byte[65536])   :    0.85 ms
=== DOC TEP 2 MB ===
  FileInputStream.read() khong dem      : 1082.61 ms (tong=267386880)
  BufferedInputStream (8 KB)            :   33.59 ms (tong=267386880)
  FileInputStream.read(byte[65536])     :    7.00 ms (tong=267386880)
  InputStream.transferTo(nullOut)       :    1.54 ms (bytes=2097152)</div>

<p>Read those numbers as an <strong>order-of-magnitude illustration</strong>, not a controlled microbenchmark: all rows run in a single process with no JVM warm-up, the read tests hit a file still sitting warm in the OS <strong>page cache</strong> (not isolated cold disk I/O), and the ~5-second unbuffered write cost reflects macOS arm64 syscall overhead (Linux timings typically differ noticeably depending on kernel, filesystem, and syscall mitigations). Still, the gap is unmistakable: writing 2 MB unbuffered triggers 2,097,152 syscalls (over 5 seconds here), while wrapping an 8 KB <code>BufferedOutputStream</code> drops it to ~35 ms (roughly two orders of magnitude faster). Writing directly in 64 KB arrays took 0.85 ms in this run — likely because besides reducing syscalls to 32, bulk writes avoid 2 million per-byte Java method calls and lock acquisitions (isolating each factor precisely requires JMH + profiling). Note also that the <code>InputStream.transferTo(OutputStream.nullOutputStream())</code> row (1.54 ms) writes to a no-op sink and skips both destination I/O and byte summation, so it is <strong>not directly comparable</strong> to the other read rows; it is shown only to highlight Java 9's concise stream-copying API so you do not have to hand-write a <code>while ((n = in.read(buf)) != -1)</code> loop.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — <code>flush()</code> does NOT guarantee durability on physical disk!</strong> Calling <code>bos.flush()</code> only pushes bytes from Java's heap array into the operating system's <strong>page cache</strong> in RAM. If the server loses power 10 ms later, those bytes can still vanish. For crash-safe write-ahead logs or database snapshots (such as CTCache's persistence layer), you must also force the OS kernel to flush to storage via <code>FileOutputStream.getFD().sync()</code> or <code>FileChannel.force(true)</code> — see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">OS — 9.3 write() is not yet on disk: page cache, fsync and atomic rename</a>.</p></div>

<h3>3. Character encodings (Charsets) and JEP 400 (UTF-8 by default in Java 18)</h3>
<p>Computers only store bytes. A <strong>Charset (character encoding)</strong> is the dictionary that maps Unicode code points (like <code>ở</code> = <code>U+1EDF</code> or <code>₫</code> = <code>U+20AB</code>) to byte sequences. In UTF-8, ASCII letters take 1 byte, Latin accented characters take 2 bytes, Vietnamese letters with stacked diacritics like <code>ở</code> or <code>ộ</code> take 3 bytes, and emojis take 4 bytes.</p>
<p>Everyday analogy: imagine two colleagues passing a coded note. Alice writes using codebook A (UTF-8), where three bytes (<code>E1 BB 9F</code>) represent the Vietnamese letter <code>ở</code>. Bob opens codebook B (<strong>Windows-1252</strong>), which reads every single byte as a separate Western European character, and sees <code>á»Ÿ</code>. (Under <strong>ISO-8859-1</strong>, used in Run 2 below, bytes <code>0x80</code>–<code>0x9F</code> such as <code>0x9F</code> are invisible C1 control characters rather than printable letters, so terminals display blank gaps or missing-glyph boxes like <code>Phá» HÃ  Ná»i</code> instead of <code>Ÿ</code>.) Nobody threw an exception — the text simply turned into garbage (<strong>mojibake</strong>).</p>
<p>Before Java 18, Java's classic I/O APIs (<code>FileReader</code>, <code>FileWriter</code>, <code>InputStreamReader(in)</code>, <code>String.getBytes()</code>, <code>new String(bytes)</code>) relied on <code>Charset.defaultCharset()</code>, which came from the host operating system's locale: UTF-8 on macOS and most Linux servers, but Windows-1252 (or Cp1258/Cp1252) on Windows, and sometimes US-ASCII inside minimal Linux Docker containers with no <code>LANG</code> variable set! That caused the classic "works on my MacBook, garbles Vietnamese customer names on the client's Windows box or Docker container" bug.</p>
<p>The JDK solved this in three coordinated steps: <strong><code>native.encoding</code> (JDK 17)</strong> exposes the host OS's native encoding; <strong>JEP 400 (JDK 18)</strong> changes <code>file.encoding</code> and <code>Charset.defaultCharset()</code> to default to <strong>UTF-8</strong> across Windows, macOS, and Linux regardless of OS locale; and <strong><code>stdout.encoding</code> / <code>stderr.encoding</code> (JDK 19)</strong> formalize the encodings used by <code>System.out</code> and <code>System.err</code> so console output can still match the host terminal.</p>

<table>
<thead>
<tr><th>API / Property</th><th>Before Java 18 (e.g., JDK 8 / 11 / 17)</th><th>Java 18+ (JEP 400, incl. JDK 21)</th></tr>
</thead>
<tbody>
<tr><td><code>Charset.defaultCharset()</code></td><td>OS/locale dependent (Windows-1252 on Windows, UTF-8 on macOS/Linux)</td><td>Defaults to <code>UTF-8</code> (official <code>-Dfile.encoding</code> values are <code>UTF-8</code> and <code>COMPAT</code>; other values are unspecified)</td></tr>
<tr><td><code>new FileReader(file)</code> / <code>new FileWriter(file)</code></td><td>Used OS default charset (overload accepting <code>Charset</code> added only in Java 11)</td><td>Uses <code>UTF-8</code> by default — still pass <code>StandardCharsets.UTF_8</code> explicitly for clarity &amp; JDK 8–17 compatibility</td></tr>
<tr><td><code>Files.readString(path)</code> / <code>Files.writeString(path, s)</code> (Java 11+)</td><td><strong>Always UTF-8</strong> even on JDK 11 and 17</td><td><strong>Always UTF-8</strong></td></tr>
<tr><td><code>Files.readAllLines(path)</code> / <code>Files.lines(path)</code></td><td><strong>Always UTF-8</strong> since Java 8</td><td><strong>Always UTF-8</strong></td></tr>
<tr><td><code>new String(bytes)</code> / <code>str.getBytes()</code></td><td>OS default charset (silently replaces invalid bytes with <code>U+FFFD</code>)</td><td><code>UTF-8</code> by default (still silently replaces invalid bytes!)</td></tr>
</tbody>
</table>

<p>Let's run <code>03-bang-ma-jep400.java</code> twice: once with JDK 21 defaults, and once with <code>-Dfile.encoding=ISO-8859-1</code> to simulate an older non-UTF-8 environment:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bang-ma-jep400.java — JEP 400 (UTF-8 default since Java 18) and strict CharsetDecoder</span>
import java.io.*;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.*;
import java.nio.file.*;
import java.util.HexFormat;

class BangMaJep400 {
    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Thuoc tinh bang ma cua JVM hien tai ===");
        System.out.println("  Charset.defaultCharset() : " + Charset.defaultCharset());
        System.out.println("  file.encoding            : " + System.getProperty("file.encoding"));
        System.out.println("  native.encoding          : " + System.getProperty("native.encoding"));
        System.out.println("  stdout.encoding          : " + System.getProperty("stdout.encoding"));

        <span class="tok-comment">// Use Unicode escapes so the literal does not depend on source-file compilation encoding</span>
        String goc = "Ph&#92;u1edf H&#92;u00e0 N&#92;u1ed9i &#92;u2014 50.000&#92;u20ab"; <span class="tok-comment">// "Phở Hà Nội — 50.000₫"</span>
        Path tepUtf8 = Files.createTempFile("jvc-5-2-utf8-", ".txt");
        try {
            <span class="tok-comment">// Files.writeString defaults to UTF-8 regardless of Charset.defaultCharset()</span>
            Files.writeString(tepUtf8, goc);
            byte[] raw = Files.readAllBytes(tepUtf8);
            System.out.println("  Chuoi goc                : " + goc + " (length=" + goc.length() + " char, UTF-8=" + raw.length + " byte)");

            <span class="tok-comment">// FileReader(File) without Charset uses Charset.defaultCharset()</span>
            String docBangFileReader;
            try (BufferedReader br = new BufferedReader(new FileReader(tepUtf8.toFile()))) {
                docBangFileReader = br.readLine();
            }
            <span class="tok-comment">// Files.readString(Path) always defaults to UTF-8 (since Java 11)</span>
            String docBangFilesApi = Files.readString(tepUtf8);

            System.out.println("=== 2) So sanh FileReader(khong charset) vs Files.readString() ===");
            System.out.println("  FileReader (mac dinh)    : " + docBangFileReader + " | khop=" + goc.equals(docBangFileReader));
            System.out.println("  Files.readString()       : " + docBangFilesApi + " | khop=" + goc.equals(docBangFilesApi));

            System.out.println("=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===");
            <span class="tok-comment">// 0xFF 0xC3 is not a valid UTF-8 byte sequence</span>
            byte[] byteHong = new byte[] { 'O', 'K', ':', (byte) 0xFF, (byte) 0xC3, '!' };
            System.out.println("  Byte tho                 : " + HexFormat.ofDelimiter(" ").formatHex(byteHong));
            String amThamThay = new String(byteHong, StandardCharsets.UTF_8);
            System.out.println("  new String(..., UTF_8)   : " + amThamThay + " (thay am tham bang U+FFFD)");

            CharsetDecoder decoderNghiem = StandardCharsets.UTF_8.newDecoder()
                    .onMalformedInput(CodingErrorAction.REPORT)
                    .onUnmappableCharacter(CodingErrorAction.REPORT);
            try {
                CharBuffer cb = decoderNghiem.decode(ByteBuffer.wrap(byteHong));
                System.out.println("  Decoder REPORT           : " + cb);
            } catch (CharacterCodingException e) {
                System.out.println("  Decoder REPORT nem loi   : " + e.getClass().getSimpleName() + ": " + e.getMessage());
            }
        } finally {
            Files.deleteIfExists(tepUtf8);
        }
    }
}</code></pre>
<p>Run 1 — JDK 21 default (<code>java 03-bang-ma-jep400.java</code>):</p>
<div class="out">=== 1) Thuoc tinh bang ma cua JVM hien tai ===
  Charset.defaultCharset() : UTF-8
  file.encoding            : UTF-8
  native.encoding          : UTF-8
  stdout.encoding          : UTF-8
  Chuoi goc                : Phở Hà Nội — 50.000₫ (length=20 char, UTF-8=29 byte)
=== 2) So sanh FileReader(khong charset) vs Files.readString() ===
  FileReader (mac dinh)    : Phở Hà Nội — 50.000₫ | khop=true
  Files.readString()       : Phở Hà Nội — 50.000₫ | khop=true
=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===
  Byte tho                 : 4f 4b 3a ff c3 21
  new String(..., UTF_8)   : OK:��! (thay am tham bang U+FFFD)
  Decoder REPORT nem loi   : MalformedInputException: Input length = 1</div>
<p>Run 2 — simulating a non-UTF-8 default (<code>java -Dfile.encoding=ISO-8859-1 03-bang-ma-jep400.java</code>). Note: <code>ISO-8859-1</code> is an unsupported override that still takes effect in JDK 21 — we use it here only to simulate a legacy environment, whereas the only officially supported values for <code>-Dfile.encoding</code> under JEP 400 are <code>COMPAT</code> and <code>UTF-8</code>:</p>
<div class="out">=== 1) Thuoc tinh bang ma cua JVM hien tai ===
  Charset.defaultCharset() : ISO-8859-1
  file.encoding            : ISO-8859-1
  native.encoding          : UTF-8
  stdout.encoding          : UTF-8
  Chuoi goc                : Phở Hà Nội — 50.000₫ (length=20 char, UTF-8=29 byte)
=== 2) So sanh FileReader(khong charset) vs Files.readString() ===
  FileReader (mac dinh)    : Phá» HÃ  Ná»i â 50.000â« | khop=false
  Files.readString()       : Phở Hà Nội — 50.000₫ | khop=true
=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===
  Byte tho                 : 4f 4b 3a ff c3 21
  new String(..., UTF_8)   : OK:��! (thay am tham bang U+FFFD)
  Decoder REPORT nem loi   : MalformedInputException: Input length = 1</div>

<p>Look closely at Part 3 too: even when you pass <code>StandardCharsets.UTF_8</code> explicitly to <code>new String(bytes, UTF_8)</code>, invalid bytes are <strong>silently replaced</strong> with <code>U+FFFD</code> (<code>�</code>). When importing financial CSVs or verifying protocol frames where silent corruption is unacceptable, build a strict <code>CharsetDecoder</code> with <code>CodingErrorAction.REPORT</code> (and pass it directly to <code>new InputStreamReader(in, decoder)</code>) so broken input fails loudly with <code>MalformedInputException</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming JEP 400 makes <code>StandardCharsets.UTF_8</code> unnecessary.</strong> Many enterprise Java services still run on JDK 8, 11, or 17, or launch with <code>-Dfile.encoding=COMPAT</code> for legacy integrations. Moreover, <code>new String(bytes)</code> without a charset never tells a code reviewer whether UTF-8 was intentional or accidental. Always pass <code>StandardCharsets.UTF_8</code> explicitly (prefer the <code>Charset</code> constant over the string <code>"UTF-8"</code> so you avoid checked <code>UnsupportedEncodingException</code> and runtime lookup overhead).</p></div>

<h3>4. NIO.2: Path and Files API done right</h3>
<p><code>java.io.File</code> dates back to Java 1.0 (1996) and suffers from design flaws that cause subtle bugs in backend code: <code>file.delete()</code> returns a silent <code>false</code> without telling you whether the file did not exist, was locked, was a non-empty directory, or failed permissions; <code>renameTo()</code> has platform-dependent atomicity; it does not understand symbolic links or POSIX permissions; and directory listing loads every entry into a single <code>File[]</code> array in RAM.</p>
<p>Java 7 introduced <strong>NIO.2</strong> (<code>java.nio.file.Path</code> and <code>java.nio.file.Files</code>), and Java 11 added the convenient <code>Path.of()</code>, <code>Files.readString()</code>, and <code>Files.writeString()</code>. Think of <code>Path</code> as an immutable, pure-value address label (it touches neither disk nor OS until you pass it to <code>Files</code>), while <code>Files</code> is the toolbox that performs real filesystem operations and throws specific subclasses of <code>IOException</code> (<code>NoSuchFileException</code>, <code>AccessDeniedException</code>, <code>FileAlreadyExistsException</code>, <code>DirectoryNotEmptyException</code>).</p>

<table>
<thead>
<tr><th>Operation</th><th>Legacy <code>java.io.File</code></th><th>Modern NIO.2 (<code>Path</code> &amp; <code>Files</code>)</th></tr>
</thead>
<tbody>
<tr><td>Delete a file</td><td><code>file.delete()</code> → returns <code>false</code> with zero reason</td><td><code>Files.delete(path)</code> → throws <code>NoSuchFileException</code> / <code>AccessDeniedException</code> (or use <code>deleteIfExists</code>)</td></tr>
<tr><td>Move / replace atomically</td><td><code>file.renameTo(dest)</code> → returns <code>boolean</code>, non-portable</td><td><code>Files.move(tmp, dst, ATOMIC_MOVE, REPLACE_EXISTING)</code> → throws <code>AtomicMoveNotSupportedException</code> if unsupported</td></tr>
<tr><td>Read a large log file</td><td>Manual <code>BufferedReader</code> loop</td><td><code>try (Stream&lt;String&gt; s = Files.lines(path))</code> → lazy line-by-line streaming, constant RAM</td></tr>
<tr><td>Prevent overwrite race</td><td><code>if (!file.exists()) ...</code> (TOCTOU race condition!)</td><td><code>Files.writeString(path, s, StandardOpenOption.CREATE_NEW)</code> → atomic OS-level check-and-create</td></tr>
</tbody>
</table>

<p><strong>Attacker's perspective — Path Traversal (<code>../../etc/passwd</code>):</strong> Whenever your Spring Boot or Express backend accepts a filename from an HTTP query parameter or multipart upload (like <code>GET /files?name=...</code>) and joins it directly onto an upload folder, an attacker can send <code>../../etc/passwd</code> or <code>a/../../.env</code> to escape the folder and read secrets or overwrite files. Never validate filenames with fragile string checks like <code>if (name.contains(".."))</code> (easy to get wrong with separators or canonicalization). Instead, resolve against the canonical base directory with <code>normalize()</code> and verify <code>target.startsWith(baseDir)</code> (and in production with symlinks, also check <code>toRealPath()</code> on existing directories).</p>

<p><strong>What if the server crashes halfway through writing a snapshot?</strong> If CTCache overwrites <code>ctcache.snapshot</code> in place and loses power at 50%, the old snapshot is destroyed and the new one is truncated. The production pattern is <strong>write-temp + fsync + atomic rename</strong>: create a temporary file in the <em>same directory</em> (so it lives on the same filesystem/mount), write all bytes, call <code>FileChannel.open(tmp, WRITE).force(true)</code> to flush data and metadata to physical storage, and then call <code>Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code>. Remember the critical distinction: <code>ATOMIC_MOVE</code> guarantees <strong>atomicity</strong> (concurrent readers see either the complete old file or the complete new file), <strong>not crash durability</strong> — without <code>force(true)</code> on the temp file before renaming, a sudden power loss can leave an empty or partial file on some filesystems, and making the rename entry itself durable across a crash also requires fsyncing the parent directory on POSIX systems.</p>

<p>Let's run <code>04-path-va-files.java</code> to verify all five NIO.2 patterns:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-path-va-files.java — NIO.2 Path, Path Traversal defense, atomic move + fsync, lazy Files.lines()</span>
import java.io.IOException;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

class PathVaFiles {

    static Path giaiQuyetAnToan(Path thuMucGoc, String tenTepNguoiDung) {
        Path gocChuan = thuMucGoc.toAbsolutePath().normalize();
        Path dich = gocChuan.resolve(tenTepNguoiDung).normalize();
        if (!dich.startsWith(gocChuan)) {
            throw new SecurityException("Chan Path Traversal: '" + tenTepNguoiDung + "' thoat khoi " + gocChuan.getFileName());
        }
        return dich;
    }

    static void ghiNguyenTu(Path dich, String noiDung) throws IOException {
        Path thuMuc = dich.getParent();
        <span class="tok-comment">// Create temp file in the SAME directory so both live on the same filesystem -&gt; ATOMIC_MOVE succeeds</span>
        Path tepTam = Files.createTempFile(thuMuc, ".tmp-", ".part");
        try {
            Files.writeString(tepTam, noiDung, StandardCharsets.UTF_8,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING);
            <span class="tok-comment">// Force temp-file data &amp; metadata to storage (fsync) before atomic rename</span>
            try (FileChannel ch = FileChannel.open(tepTam, StandardOpenOption.WRITE)) {
                ch.force(true);
            }
            Files.move(tepTam, dich, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            Files.deleteIfExists(tepTam);
            throw e;
        }
    }

    public static void main(String[] args) throws Exception {
        Path thuMuc = Files.createTempDirectory("jvc-5-2-nio2-");
        try {
            System.out.println("=== 1) Path: resolve, normalize, relativize ===");
            Path goc = Path.of("/var/app/uploads");
            Path duongDan = goc.resolve("2026/../2026/avatar.png").normalize();
            System.out.println("  normalize()  : " + duongDan);
            System.out.println("  relativize() : " + goc.relativize(duongDan));

            System.out.println("=== 2) Chan tan cong Path Traversal ===");
            for (String dauVao : List.of("reports/q4.csv", "../../etc/passwd", "a/../../secret.env")) {
                try {
                    Path hopLe = giaiQuyetAnToan(thuMuc, dauVao);
                    System.out.println("  [CHO PHEP] " + dauVao + " -&gt; " + thuMuc.relativize(hopLe));
                } catch (SecurityException e) {
                    System.out.println("  [TU CHOI ] " + e.getMessage());
                }
            }

            System.out.println("=== 3) Ghi nguyen tu (write-temp + ATOMIC_MOVE) &amp; CREATE_NEW ===");
            Path snapshot = thuMuc.resolve("ctcache.snapshot");
            ghiNguyenTu(snapshot, "key1=100&#92;nkey2=200&#92;nkey3=300&#92;nkey4=400&#92;nkey5=500&#92;n");
            System.out.println("  Da ghi nguyen tu (" + Files.size(snapshot) + " byte), ton tai=" + Files.exists(snapshot));

            try {
                <span class="tok-comment">// CREATE_NEW fails atomically if the file already exists</span>
                Files.writeString(snapshot, "ghi de", StandardOpenOption.CREATE_NEW);
            } catch (FileAlreadyExistsException e) {
                System.out.println("  CREATE_NEW chan ghi de: " + e.getClass().getSimpleName());
            }

            System.out.println("=== 4) Files.lines() luoi — PHAI boc trong try-with-resources ===");
            try (Stream&lt;String&gt; dong = Files.lines(snapshot, StandardCharsets.UTF_8)) {
                List&lt;String&gt; baDongDau = dong.filter(s -&gt; !s.isBlank()).limit(3).toList();
                System.out.println("  Chi doc 3 dong dau: " + baDongDau);
            }

            System.out.println("=== 5) java.io.File vs java.nio.file.Files khi xoa tep khong ton tai ===");
            Path khongTonTai = thuMuc.resolve("ma-ao.txt");
            boolean kqFile = khongTonTai.toFile().delete();
            System.out.println("  File.delete() tra ve : " + kqFile + " (khong noi ro vi sao that bai)");
            try {
                Files.delete(khongTonTai);
            } catch (NoSuchFileException e) {
                System.out.println("  Files.delete() nem   : " + e.getClass().getSimpleName() + " (ro nguyen nhan)");
            }
        } finally {
            try (Stream&lt;Path&gt; walk = Files.walk(thuMuc)) {
                for (Path p : walk.sorted((a, b) -&gt; b.compareTo(a)).toList()) {
                    Files.deleteIfExists(p);
                }
            }
        }
    }
}</code></pre>
<div class="out">=== 1) Path: resolve, normalize, relativize ===
  normalize()  : /var/app/uploads/2026/avatar.png
  relativize() : 2026/avatar.png
=== 2) Chan tan cong Path Traversal ===
  [CHO PHEP] reports/q4.csv -&gt; reports/q4.csv
  [TU CHOI ] Chan Path Traversal: '../../etc/passwd' thoat khoi jvc-5-2-nio2-85117548142164662
  [TU CHOI ] Chan Path Traversal: 'a/../../secret.env' thoat khoi jvc-5-2-nio2-85117548142164662
=== 3) Ghi nguyen tu (write-temp + ATOMIC_MOVE) &amp; CREATE_NEW ===
  Da ghi nguyen tu (45 byte), ton tai=true
  CREATE_NEW chan ghi de: FileAlreadyExistsException
=== 4) Files.lines() luoi — PHAI boc trong try-with-resources ===
  Chi doc 3 dong dau: [key1=100, key2=200, key3=300]
=== 5) java.io.File vs java.nio.file.Files khi xoa tep khong ton tai ===
  File.delete() tra ve : false (khong noi ro vi sao that bai)
  Files.delete() nem   : NoSuchFileException (ro nguyen nhan)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>try-with-resources</code> on <code>Files.lines()</code>, <code>Files.walk()</code>, or <code>Files.list()</code> leaks OS file descriptors until your service crashes with <code>Too many open files</code> (<code>EMFILE</code>)!</strong> Unlike a <code>List.stream()</code> in memory, streams returned by <code>Files.*</code> hold an open OS file/directory handle underneath. In a busy Spring Boot endpoint that calls <code>Files.lines(p).limit(10).toList()</code> without closing the stream, descriptors accumulate until GC eventually runs — or until the process hits <code>ulimit -n</code> and rejects new HTTP sockets too (see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">OS — 2.5 Ports and file descriptors: EMFILE</a>). Conversely, never call <code>Files.readAllLines()</code> or <code>Files.readAllBytes()</code> on multi-gigabyte log files — that loads the entire file into Java heap and triggers <code>OutOfMemoryError: Java heap space</code>. For direct buffers, <code>FileChannel</code>, memory-mapped files, and non-blocking <code>Selector</code> I/O, continue to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a>.</p></div>

<h3>5. Java Serialization internals and the danger of gadget chains</h3>
<p>Java's built-in serialization (<code>java.io.Serializable</code>, <code>ObjectOutputStream</code>, <code>ObjectInputStream</code>) lets the JVM turn an object graph into bytes and reconstruct it later. Inspect <code>java.io.ObjectStreamConstants</code> via <code>javap -constants -p</code> (excerpt from <code>00b-javap-constants.txt</code>):</p>
<div class="out">public interface java.io.ObjectStreamConstants {
  public static final short STREAM_MAGIC = -21267;
  public static final short STREAM_VERSION = 5;
…</div>
<p>Signed 16-bit <code>-21267</code> is <code>0xACED</code> in hex, and version <code>5</code> is <code>0x0005</code>. Every Java serialized stream starts with the 4-byte signature <strong><code>AC ED 00 05</code></strong> (or <code>rO0AB</code> when Base64-encoded — a classic fingerprint security auditors grep for in HTTP cookies, Redis values, and message queues!). Behind those four bytes sit class descriptors, <code>serialVersionUID</code>, field names, and raw field values.</p>
<p>Why is Java serialization notorious among veteran Java engineers and security researchers? Four deep architectural reasons:</p>
<ol>
<li><strong>It is an invisible constructor that skips validation:</strong> when deserializing an ordinary <code>Serializable</code> class, the JVM allocates memory directly and populates fields from the byte stream <em>without calling the class's constructor</em> (it only runs the no-arg constructor of the first non-<code>Serializable</code> superclass). An attacker who flips four bytes in the stream can construct an object that violates every invariant your constructor enforces (like a negative account balance)!</li>
<li><strong>Brittle versioning via <code>serialVersionUID</code>:</strong> if you omit <code>private static final long serialVersionUID</code>, the JVM computes a hash from class fields, methods, and modifiers. Adding one helper method changes the hash and breaks deserialization of all previously saved data with <code>InvalidClassException</code>.</li>
<li><strong><code>transient</code> fields and Singleton breakage:</strong> fields marked <code>transient</code> are skipped during serialization and return as <code>null</code>/<code>0</code>/<code>false</code> on read. Worse, deserializing a Singleton creates a <em>second</em> instance unless the class implements <code>readResolve()</code> (which is why enum singletons are preferred — see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</li>
<li><strong>Java <code>record</code> classes (Java 16+) fix invariant bypass:</strong> unlike normal classes, deserializing a <code>record</code> <em>always</em> invokes its canonical constructor with the decoded components, so validation runs automatically!</li>
</ol>

<p>Let's prove all four facts — plus how custom <code>readObject()</code> validates invariants and how a <code>serialVersionUID</code> mismatch throws <code>InvalidClassException</code> — in <code>05-serialization-ben-trong.java</code>. Notice the <code>suaIntTrongStream</code> helper in step 3: a Java serialization stream is unencrypted plain bytes where <code>int</code> fields are written as 4-byte big-endian integers (<code>1000</code> = <code>00 00 03 E8</code>), so locating and overwriting those 4 bytes with <code>-99</code> (<code>FF FF FF 9D</code>) simulates an attacker tampering with a cookie or message payload to forge <code>soDu = -99</code> while no constructor runs:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-serialization-ben-trong.java — AC ED 00 05 header, skipped constructor, byte tampering, record, custom readObject, and UID mismatch</span>
import java.io.*;
import java.util.HexFormat;

class SerializationBenTrong {

    static class ChaKhongSerializable {
        final String nguonCha;
        ChaKhongSerializable() {
            this.nguonCha = "constructor-cha-da-chay";
            System.out.println("  [ChaKhongSerializable] constructor khong tham so chay!");
        }
    }

    static class TaiKhoan extends ChaKhongSerializable implements Serializable {
        private static final long serialVersionUID = 1L;
        final String ten;
        final int soDu;
        transient String maBiMat;

        TaiKhoan(String ten, int soDu, String maBiMat) {
            System.out.println("  [TaiKhoan] constructor chay!");
            if (soDu &lt; 0) throw new IllegalArgumentException("So du khong duoc am!");
            this.ten = ten;
            this.soDu = soDu;
            this.maBiMat = maBiMat;
        }
    }

    record TaiKhoanRecord(String ten, int soDu) implements Serializable {
        TaiKhoanRecord {
            System.out.println("  [TaiKhoanRecord] canonical constructor chay (soDu=" + soDu + ")");
            if (soDu &lt; 0) throw new IllegalArgumentException("Record chan so du am!");
        }
    }

    static class TaiKhoanBaoVe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String ten;
        final int soDu;

        TaiKhoanBaoVe(String ten, int soDu) {
            if (soDu &lt; 0) throw new IllegalArgumentException("So du khong duoc am!");
            this.ten = ten;
            this.soDu = soDu;
        }

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            if (soDu &lt; 0) {
                throw new InvalidObjectException("readObject chan so du am: " + soDu);
            }
        }
    }

    static byte[] ghiRaMang(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    static Object docTuMang(byte[] data) throws Exception {
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(data))) {
            return ois.readObject();
        }
    }

    <span class="tok-comment">// Flip 4 bytes of a big-endian int inside the stream (0x000003E8 = 1000 -&gt; 0xFFFFFF9D = -99)</span>
    static byte[] suaIntTrongStream(byte[] goc, int cu, int moi) {
        byte[] banSao = goc.clone();
        byte[] bCu = { (byte)(cu &gt;&gt;&gt; 24), (byte)(cu &gt;&gt;&gt; 16), (byte)(cu &gt;&gt;&gt; 8), (byte) cu };
        byte[] bMoi = { (byte)(moi &gt;&gt;&gt; 24), (byte)(moi &gt;&gt;&gt; 16), (byte)(moi &gt;&gt;&gt; 8), (byte) moi };
        for (int i = 0; i &lt;= banSao.length - 4; i++) {
            if (banSao[i] == bCu[0] &amp;&amp; banSao[i+1] == bCu[1] &amp;&amp; banSao[i+2] == bCu[2] &amp;&amp; banSao[i+3] == bCu[3]) {
                System.arraycopy(bMoi, 0, banSao, i, 4);
                break;
            }
        }
        return banSao;
    }

    <span class="tok-comment">// Flip 8 bytes of a big-endian long (e.g., serialVersionUID 1L -&gt; 2L) inside the stream</span>
    static byte[] suaLongTrongStream(byte[] goc, long cu, long moi) {
        byte[] banSao = goc.clone();
        byte[] bCu = new byte[8];
        byte[] bMoi = new byte[8];
        for (int k = 0; k &lt; 8; k++) {
            bCu[k] = (byte) (cu &gt;&gt;&gt; (56 - 8 * k));
            bMoi[k] = (byte) (moi &gt;&gt;&gt; (56 - 8 * k));
        }
        for (int i = 0; i &lt;= banSao.length - 8; i++) {
            boolean khop = true;
            for (int k = 0; k &lt; 8; k++) {
                if (banSao[i + k] != bCu[k]) { khop = false; break; }
            }
            if (khop) {
                System.arraycopy(bMoi, 0, banSao, i, 8);
                break;
            }
        }
        return banSao;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Serialize TaiKhoan va soi 16 byte dau (magic AC ED 00 05) ===");
        TaiKhoan tk = new TaiKhoan("cuong", 1000, "OTP-999999");
        byte[] bytes = ghiRaMang(tk);
        System.out.println("  Tong kich thuoc : " + bytes.length + " byte");
        System.out.println("  16 byte dau     : " + HexFormat.ofDelimiter(" ").withUpperCase().formatHex(bytes, 0, 16));
        System.out.println("  serialVersionUID: " + ObjectStreamClass.lookup(TaiKhoan.class).getSerialVersionUID());

        System.out.println("=== 2) Deserialize lop thuong: constructor TaiKhoan KHONG chay, transient -&gt; null ===");
        TaiKhoan tkDoc = (TaiKhoan) docTuMang(bytes);
        System.out.println("  ten=" + tkDoc.ten + ", soDu=" + tkDoc.soDu + ", maBiMat=" + tkDoc.maBiMat + ", cha=" + tkDoc.nguonCha);

        System.out.println("=== 3) Sua byte 1000 -&gt; -99 trong stream: lop thuong LOT bat bien! ===");
        byte[] bytesBiSua = suaIntTrongStream(bytes, 1000, -99);
        TaiKhoan tkGianLan = (TaiKhoan) docTuMang(bytesBiSua);
        System.out.println("  Lop thuong chap nhan soDu=" + tkGianLan.soDu + " (BO QUA kiem tra trong constructor!)");

        System.out.println("=== 4) Cung chieu sua byte voi record (Java 16+): canonical constructor CHAN ngay ===");
        TaiKhoanRecord rec = new TaiKhoanRecord("cuong", 1000);
        byte[] recBytes = ghiRaMang(rec);
        byte[] recBiSua = suaIntTrongStream(recBytes, 1000, -99);
        try {
            docTuMang(recBiSua);
        } catch (InvalidObjectException e) {
            System.out.println("  Record chan thanh cong: " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  Cause                 : " + e.getCause());
        }

        System.out.println("=== 5) Lop thuong bao ve bat bien bang custom readObject() ===");
        byte[] baoVeBytes = ghiRaMang(new TaiKhoanBaoVe("cuong", 1000));
        byte[] baoVeBiSua = suaIntTrongStream(baoVeBytes, 1000, -99);
        try {
            docTuMang(baoVeBiSua);
        } catch (InvalidObjectException e) {
            System.out.println("  Custom readObject chan: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("=== 6) Lech serialVersionUID (stream=2 vs lop=1): nem InvalidClassException ===");
        byte[] lechUid = suaLongTrongStream(bytes, 1L, 2L);
        try {
            docTuMang(lechUid);
        } catch (InvalidClassException e) {
            System.out.println("  Lech UID nem loi      : " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Serialize TaiKhoan va soi 16 byte dau (magic AC ED 00 05) ===
  [ChaKhongSerializable] constructor khong tham so chay!
  [TaiKhoan] constructor chay!
  Tong kich thuoc : 97 byte
  16 byte dau     : AC ED 00 05 73 72 00 1E 53 65 72 69 61 6C 69 7A
  serialVersionUID: 1
=== 2) Deserialize lop thuong: constructor TaiKhoan KHONG chay, transient -&gt; null ===
  [ChaKhongSerializable] constructor khong tham so chay!
  ten=cuong, soDu=1000, maBiMat=null, cha=constructor-cha-da-chay
=== 3) Sua byte 1000 -&gt; -99 trong stream: lop thuong LOT bat bien! ===
  [ChaKhongSerializable] constructor khong tham so chay!
  Lop thuong chap nhan soDu=-99 (BO QUA kiem tra trong constructor!)
=== 4) Cung chieu sua byte voi record (Java 16+): canonical constructor CHAN ngay ===
  [TaiKhoanRecord] canonical constructor chay (soDu=1000)
  [TaiKhoanRecord] canonical constructor chay (soDu=-99)
  Record chan thanh cong: InvalidObjectException: Record chan so du am!
  Cause                 : java.lang.IllegalArgumentException: Record chan so du am!
=== 5) Lop thuong bao ve bat bien bang custom readObject() ===
  Custom readObject chan: InvalidObjectException: readObject chan so du am: -99
=== 6) Lech serialVersionUID (stream=2 vs lop=1): nem InvalidClassException ===
  Lech UID nem loi      : InvalidClassException: SerializationBenTrong$TaiKhoan; local class incompatible: stream classdesc serialVersionUID = 2, local class serialVersionUID = 1</div>

<p><strong>Serialization hooks interviewers expect you to know</strong> when a class must remain on legacy Java serialization:</p>
<ul>
<li><strong>Custom <code>writeObject</code> / <code>readObject</code>:</strong> declare <code>private void readObject(ObjectInputStream in)</code>, call <code>in.defaultReadObject()</code>, defensively copy any mutable fields (like <code>Date</code> or arrays), and validate every invariant — throwing <code>InvalidObjectException</code> on bad state (as <code>TaiKhoanBaoVe</code> demonstrates in Step 5 above). Pair with <code>private void writeObject(ObjectOutputStream out)</code> to customize what gets written on the wire.</li>
<li><strong><code>writeReplace()</code> and <code>readResolve()</code> (Serialization Proxy &amp; Singleton defense):</strong> <code>writeReplace()</code> swaps the outgoing object for a small, dedicated proxy object before serialization; <code>readResolve()</code> swaps the deserialized object for a canonical instance before returning it — preserving Singletons (returning <code>INSTANCE</code>) or reconstructing the outer object through its public constructor via the <strong>Serialization Proxy pattern</strong> so invalid state can never slip through.</li>
<li><strong><code>Externalizable</code>:</strong> extends <code>Serializable</code> with <code>writeExternal(ObjectOutput)</code> and <code>readExternal(ObjectInput)</code>. Unlike <code>Serializable</code>, it requires a <code>public</code> no-arg constructor and gives you full manual control over every field written and read, skipping reflection-based default serialization.</li>
<li><strong><code>ObjectInputStream.resolveClass(ObjectStreamClass desc)</code>:</strong> the classic pre-JEP-290 look-ahead defense — subclassing <code>ObjectInputStream</code> and overriding <code>resolveClass</code> to check <code>desc.getName()</code> against an allowlist and throw <code>InvalidClassException</code> before the class is loaded. On JDK 9+, prefer <code>ObjectInputFilter</code> (Section 6), which also enforces depth, reference, array, and byte limits.</li>
</ul>

<p><strong>Now comes the lethal danger — gadget chains (RCE — Remote Code Execution inside <code>readObject()</code>):</strong></p>
<p>Everyday analogy: imagine a customs inspector who opens every sealed box arriving at the port and <em>automatically plugs every device inside into the wall outlet and presses its power button</em> before checking whether the box actually contains the books you ordered. Even if the inspector yells "Hey, this isn't a book!" a second later (<code>ClassCastException</code>), the bomb inside has already detonated.</p>
<p>When your code executes <code>(PhienHopLe) ois.readObject()</code>, <code>ObjectInputStream</code> reads the class name <em>from the attacker's bytes</em>, instantiates <strong>any <code>Serializable</code> class available anywhere on your classpath</strong> (including third-party JARs in Maven/Gradle!), and invokes its <code>readObject()</code>, <code>readResolve()</code>, <code>hashCode()</code>, or <code>equals()</code> methods to rebuild maps and graphs. A <strong>gadget chain</strong> links innocent-looking library classes together: an <em>entry gadget</em> (like <code>HashMap</code> or JDK's internal <code>AnnotationInvocationHandler</code>, which implements Java annotations through a <strong>dynamic proxy</strong> — a runtime-generated object that intercepts every method call via <code>invoke()</code>) passes control through bridge gadgets to a <strong>sink gadget</strong> (the final class that actually performs the dangerous action, such as reflective method invocation or launching an OS process), achieving <strong>RCE</strong> (Remote Code Execution — running arbitrary commands on the victim server) <em>before</em> <code>readObject()</code> returns and before your cast runs. Crucially, the victim application does not even have to import or call any of those gadget classes — merely having a vulnerable JAR sitting anywhere on the classpath (even as a transitive dependency) is enough.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Untrusted bytes arrive (<code>AC ED 00 05 ...</code>)</div><div class="lz-nsub">An HTTP cookie, cache entry, RMI call, or message queue payload carries attacker-crafted serialized bytes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Entry gadget runs in <code>readObject()</code></div><div class="lz-nsub"><code>ObjectInputStream</code> reads the attacker's class descriptor (e.g., <code>HashMap</code> or <code>AnnotationInvocationHandler</code>) and calls its <code>readObject()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bridge gadgets chain callbacks</div><div class="lz-nsub">Re-inserting map keys or invoking a dynamic proxy calls <code>hashCode()</code> / <code>equals()</code> / <code>invoke()</code> on nested library objects sitting on the classpath.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sink gadget executes before the cast</div><div class="lz-nsub">The final gadget uses reflection to execute an OS command (RCE). Only <em>afterward</em> does <code>(PhienHopLe)</code> throw <code>ClassCastException</code> — far too late.</div></div></div>
</div>

<p>Concrete example — how the famous 2015 Apache Commons Collections chain fires step by step:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1: Entry</span><span class="lz-t"><code>HashMap.readObject()</code></span><span class="lz-d">Rebuilds the deserialized map by calling <code>hash(key)</code> on each attacker-supplied key entry.</span></div>
<div class="lz-step"><span class="lz-k">Step 2: Bridge</span><span class="lz-t"><code>hashCode()</code> / <code>equals()</code></span><span class="lz-d">Key lookup (or a dynamic proxy <code>AnnotationInvocationHandler.invoke()</code>) triggers a lazy map / tied-map entry that delegates to a <code>Transformer</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3: Reflection</span><span class="lz-t"><code>InvokerTransformer</code></span><span class="lz-d"><code>ChainedTransformer</code> calls <code>InvokerTransformer.transform()</code>, which uses Java reflection (<code>Method.invoke</code>) to call arbitrary methods specified inside the payload.</span></div>
<div class="lz-step"><span class="lz-k">Step 4: Sink (RCE)</span><span class="lz-t"><code>Runtime.exec()</code></span><span class="lz-d">The reflective chain obtains <code>Runtime.getRuntime()</code> and runs <code>exec(...)</code> — full Remote Code Execution without a single line of victim code calling Commons Collections.</span></div>
</div>

<div class="callout danger"><p><strong>Real-world incident — Apache Commons Collections gadget chain (2015):</strong> In 2015, security researchers Chris Frohoff and Gabriel Lawrence demonstrated a practical gadget chain using classes inside the ubiquitous Apache Commons Collections library (<code>InvokerTransformer</code> chained with JDK proxy/map classes). Because enterprise application servers, RMI endpoints, and Java frameworks routinely deserialized untrusted bytes while having Commons Collections on the classpath, a wave of critical remote code execution vulnerabilities hit Java ecosystems worldwide. For a broader cross-language security view of deserialization, see <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Web Security — 6.3 Dangerous parsing: XML, YAML, deserialize</a>.</p></div>

<p>A secondary attack works even without any RCE gadget: a <strong>deserialization bomb</strong> (nested <code>HashSet</code> of <code>HashSet</code>s or a forged huge array header) forces <code>readObject()</code> to burn 100% CPU or allocate gigabytes of heap from a payload only a few kilobytes long.</p>

<h3>6. Deserialization filters: JEP 290 (JDK 9) and JEP 415 (JDK 17)</h3>
<p><strong>Rule #1 of modern Java:</strong> never deserialize untrusted data with <code>ObjectInputStream</code>. Use a data-only format with a strict schema — JSON (Jackson with default typing disabled), Protocol Buffers, Avro, or a simple explicit binary framing (length-prefixed fields via <code>DataInputStream</code> / <code>ByteBuffer</code>) for tools like CTCache.</p>
<p><strong>Rule #2:</strong> when you maintain a legacy Java system (RMI, JMS, HTTP session clustering, old cache entries) that <em>must</em> use <code>ObjectInputStream</code>, lock it down with <strong><code>ObjectInputFilter</code></strong>:</p>
<ul>
<li><strong>JEP 290 (JDK 9 — Filter Incoming Serialization Data):</strong> lets <code>ObjectInputStream</code> inspect every class name, graph depth, reference count, array length, and total byte count <em>before</em> instantiating the class or calling <code>readObject()</code>. Always build an <strong>allowlist ending in <code>;!*</code></strong> (reject everything not explicitly listed) plus resource limits (<code>maxdepth</code>, <code>maxrefs</code>, <code>maxarray</code>, <code>maxbytes</code>). Denylists fail because new gadgets keep getting discovered.</li>
<li><strong>JEP 415 (JDK 17 — Context-Specific Deserialization Filters):</strong> solves a subtle real-world flaw of JEP 290. In JEP 290, setting a per-stream filter via <code>ois.setObjectInputFilter(...)</code> <em>replaced</em> the JVM-wide filter, meaning one careless library could accidentally weaken your global policy. JEP 415 adds <code>ObjectInputFilter.Config.setSerialFilterFactory(...)</code>, <code>ObjectInputFilter.merge(f1, f2)</code>, and <code>ObjectInputFilter.rejectUndecidedClass(f)</code> so your application can enforce a non-negotiable global policy merged into every stream. Per the Javadoc of <code>setSerialFilterFactory</code>, the factory can be configured <strong>at most once</strong> and <strong>only before any <code>ObjectInputStream</code> has been created</strong>: calling it a second time OR calling it after any <code>ObjectInputStream</code> exists throws <code>IllegalStateException</code>.</li>
</ul>

<p><strong>How process-wide filters, per-stream filters, and the factory work together:</strong></p>
<ul>
<li><strong>Process-wide startup configuration:</strong> pass <code>-Djdk.serialFilter="..."</code> (or set it in <code>conf/security/java.security</code> / call <code>ObjectInputFilter.Config.setSerialFilter(...)</code> once) for the static JVM-wide filter, and <code>-Djdk.serialFilterFactory=com.example.MyFilterFactory</code> (a public class implementing <code>BinaryOperator&lt;ObjectInputFilter&gt;</code> with a public no-arg constructor) for the JVM-wide factory. Note that calling <code>System.setProperty("jdk.serialFilter", ...)</code> later at runtime has <em>no effect</em> — both properties are read once during <code>Config</code> initialization.</li>
<li><strong>Consultation order:</strong> (1) When <code>new ObjectInputStream(...)</code> is constructed, the JDK calls the JVM-wide filter factory with <code>(null, Config.getSerialFilter())</code> to obtain the stream's initial filter. (2) When code calls <code>ois.setObjectInputFilter(streamFilter)</code>, the JDK calls the factory again with <code>(currentFilter, streamFilter)</code>. (3) With the built-in default factory, <code>streamFilter</code> replaces the static JVM-wide filter; once a custom JEP 415 factory is installed, a per-stream filter does <strong>not</strong> replace the JVM-wide policy — the factory merges or enforces both.</li>
<li><strong>Programmatic filters beyond pattern strings:</strong> implement <code>ObjectInputFilter</code> directly via <code>checkInput(ObjectInputFilter.FilterInfo info)</code> (inspecting <code>info.serialClass()</code>, <code>info.depth()</code>, <code>info.arrayLength()</code>, <code>info.references()</code>, <code>info.streamBytes()</code>), or compose predicate filters with <code>ObjectInputFilter.allowFilter(pred, otherStatus)</code> and <code>ObjectInputFilter.rejectFilter(pred, otherStatus)</code> (for example, <code>ObjectInputFilter.rejectFilter(c -&gt; c.getPackageName().startsWith("org.apache.commons"), Status.UNDECIDED)</code>).</li>
</ul>

<p>Let's run <code>06-gadget-va-bo-loc.java</code> to watch a safe simulated gadget fire <em>before</em> the cast when unfiltered, and get stopped cold (along with an oversized array bomb) by a JEP 290 allowlist:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-gadget-va-bo-loc.java — Safe gadget simulation + JEP 290 allowlist ObjectInputFilter</span>
import java.io.*;

class GadgetVaBoLoc {

    static boolean gadgetDaChay = false;

    static class PhienHopLe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String userId;
        final String role;

        PhienHopLe(String userId, String role) {
            this.userId = userId;
            this.role = role;
        }
    }

    <span class="tok-comment">// Safe simulation of a gadget class sitting on the classpath:</span>
    <span class="tok-comment">// merely invoking readObject() triggers a side effect before any cast runs!</span>
    static class GadgetMoPhong implements Serializable {
        private static final long serialVersionUID = 1L;
        final String lenhGiaLap;

        GadgetMoPhong(String lenhGiaLap) {
            this.lenhGiaLap = lenhGiaLap;
        }

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            gadgetDaChay = true;
            System.out.println("  [!!! GADGET KICH HOAT TRONG readObject() !!!] payload = " + lenhGiaLap);
        }
    }

    static byte[] dongGoi(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        byte[] payloadHopLe = dongGoi(new PhienHopLe("u-1024", "STUDENT"));
        byte[] payloadTanCong = dongGoi(new GadgetMoPhong("mo-phong-RCE-khong-chay-lenh-OS"));
        byte[] payloadMangLon = dongGoi(new byte[5000]);

        System.out.println("=== 1) KHONG co bo loc: gadget chay TRUOC ca khi ep kieu (PhienHopLe) ===");
        gadgetDaChay = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadTanCong))) {
            PhienHopLe phien = (PhienHopLe) ois.readObject(); <span class="tok-comment">// too late — readObject() already ran!</span>
            System.out.println("  Nhan phien: " + phien.userId);
        } catch (ClassCastException e) {
            System.out.println("  Bat duoc ClassCastException: " + e.getMessage());
            System.out.println("  Nhung gadgetDaChay = " + gadgetDaChay + " (DA QUA MUON!)");
        }

        System.out.println("=== 2) CO bo loc allowlist (JEP 290): chan truoc khi goi readObject ===");
        String mauBoLoc = "maxdepth=2;maxrefs=20;maxarray=100;maxbytes=2048;"
                + PhienHopLe.class.getName() + ";!*";
        ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(mauBoLoc);

        <span class="tok-comment">// 2a) Allowed class passes</span>
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadHopLe))) {
            ois.setObjectInputFilter(boLoc);
            PhienHopLe phien = (PhienHopLe) ois.readObject();
            System.out.println("  [HOP LE]   Doc thanh cong: userId=" + phien.userId + ", role=" + phien.role);
        }

        <span class="tok-comment">// 2b) Gadget outside allowlist -&gt; REJECTED before readObject() executes</span>
        gadgetDaChay = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadTanCong))) {
            ois.setObjectInputFilter(boLoc);
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [BI CHAN]  " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  Kiem tra gadgetDaChay = " + gadgetDaChay + " (AN TOAN!)");
        }

        <span class="tok-comment">// 2c) Oversized array exceeds maxarray=100 -&gt; rejected before allocating RAM</span>
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadMangLon))) {
            ois.setObjectInputFilter(boLoc);
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [MANG LON] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) KHONG co bo loc: gadget chay TRUOC ca khi ep kieu (PhienHopLe) ===
  [!!! GADGET KICH HOAT TRONG readObject() !!!] payload = mo-phong-RCE-khong-chay-lenh-OS
  Bat duoc ClassCastException: class GadgetVaBoLoc$GadgetMoPhong cannot be cast to class GadgetVaBoLoc$PhienHopLe (GadgetVaBoLoc$GadgetMoPhong and GadgetVaBoLoc$PhienHopLe are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @22a637e7)
  Nhung gadgetDaChay = true (DA QUA MUON!)
=== 2) CO bo loc allowlist (JEP 290): chan truoc khi goi readObject ===
  [HOP LE]   Doc thanh cong: userId=u-1024, role=STUDENT
  [BI CHAN]  InvalidClassException: filter status: REJECTED
  Kiem tra gadgetDaChay = false (AN TOAN!)
  [MANG LON] InvalidClassException: filter status: REJECTED</div>

<p>Now run <code>06b-jep415-factory.java</code> to see JEP 415's filter factory in action. Before reading the code, trace the lambda <code>(hienTai, boLocMoi) -&gt; ...</code>:</p>
<ul>
<li><strong>When the factory lambda is called:</strong> first inside <code>new ObjectInputStream(...)</code> (where <code>hienTai</code> is <code>null</code> and <code>boLocMoi</code> is the static JVM-wide filter — <code>null</code> here), and again whenever <code>ois.setObjectInputFilter(f)</code> is called (where <code>hienTai</code> is the stream's current filter and <code>boLocMoi</code> is <code>f</code>).</li>
<li><strong>What <code>ObjectInputFilter.merge(boLocMoi, chinhSachToanCuc)</code> means:</strong> it evaluates both filters and returns <code>REJECTED</code> if <em>either</em> filter rejects; returns <code>ALLOWED</code> if neither rejects and at least one allows; otherwise returns <code>UNDECIDED</code>.</li>
<li><strong>What <code>rejectUndecidedClass(...)</code> does:</strong> by default, Java deserialization accepts classes that end up <code>UNDECIDED</code>; wrapping the merged filter in <code>rejectUndecidedClass(...)</code> turns every undecided class into <code>REJECTED</code> so only explicitly allowed classes pass.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// 06b-jep415-factory.java — JEP 415 (JDK 17+): Context-Specific Deserialization Filter Factory</span>
import java.io.*;

class Jep415FactoryDemo {

    static class PhienHopLe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String userId;
        PhienHopLe(String userId) { this.userId = userId; }
    }

    static class GadgetCam implements Serializable {
        private static final long serialVersionUID = 1L;
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            System.out.println("  [!!! GADGET CHAY !!!]");
        }
    }

    static byte[] dongGoi(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        <span class="tok-comment">// JEP 415: MUST install the factory BEFORE any ObjectInputStream is constructed</span>
        ObjectInputFilter chinhSachToanCuc = ObjectInputFilter.Config.createFilter(
                "maxdepth=3;maxarray=50;!" + GadgetCam.class.getName());

        ObjectInputFilter.Config.setSerialFilterFactory((hienTai, boLocMoi) -&gt; {
            if (boLocMoi == null) {
                return ObjectInputFilter.rejectUndecidedClass(chinhSachToanCuc);
            }
            <span class="tok-comment">// Always merge per-stream filter with global policy: a stream cannot bypass global rejections</span>
            return ObjectInputFilter.rejectUndecidedClass(
                    ObjectInputFilter.merge(boLocMoi, chinhSachToanCuc));
        });

        byte[] hopLe = dongGoi(new PhienHopLe("cuong-2026"));
        byte[] biCam = dongGoi(new GadgetCam());

        System.out.println("=== 1) Stream chi cho phep PhienHopLe -&gt; thanh cong ===");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(hopLe))) {
            ois.setObjectInputFilter(ObjectInputFilter.allowFilter(
                    c -&gt; c == PhienHopLe.class, ObjectInputFilter.Status.UNDECIDED));
            PhienHopLe p = (PhienHopLe) ois.readObject();
            System.out.println("  [HOP LE] Doc duoc userId=" + p.userId);
        }

        System.out.println("=== 2) Mot thu vien co tinh allow GadgetCam -&gt; factory van giu lenh cam toan cuc ===");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(biCam))) {
            ois.setObjectInputFilter(ObjectInputFilter.allowFilter(
                    c -&gt; c == GadgetCam.class, ObjectInputFilter.Status.UNDECIDED));
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [FACTORY CHAN] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("=== 3) Co tinh doi lai factory sau khi da khoi dong -&gt; bi JDK chan ===");
        try {
            ObjectInputFilter.Config.setSerialFilterFactory((cur, next) -&gt; next);
        } catch (IllegalStateException e) {
            System.out.println("  [KHOA FACTORY] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Stream chi cho phep PhienHopLe -&gt; thanh cong ===
  [HOP LE] Doc duoc userId=cuong-2026
=== 2) Mot thu vien co tinh allow GadgetCam -&gt; factory van giu lenh cam toan cuc ===
  [FACTORY CHAN] InvalidClassException: filter status: REJECTED
=== 3) Co tinh doi lai factory sau khi da khoi dong -&gt; bi JDK chan ===
  [KHOA FACTORY] IllegalStateException: Cannot replace filter factory: Jep415FactoryDemo$$Lambda/0x0000007801154410</div>
<p>Notice Step 3's exception: <code>setSerialFilterFactory</code> throws <code>IllegalStateException</code> here both because the factory was already set once (as <code>Cannot replace filter factory</code> reports) and because <code>ObjectInputStream</code> instances were already created in Steps 1 and 2 — either condition alone triggers the lock.</p>

<h3>7. How teams handle this in production</h3>
<div class="note-ct">When shipping a Java backend service inside Docker on a VPS (just like your Node.js/Express deployment for cuongthai.com, or during an OJT internship at an outsourcing company), disciplined I/O and serialization hygiene comes down to five concrete habits:</div>
<ul>
<li><strong>Code review checklist:</strong> reject unbuffered byte-by-byte loops on <code>FileInputStream</code>/<code>FileOutputStream</code>; reject any <code>Files.lines()</code> / <code>Files.walk()</code> / <code>Files.list()</code> outside <code>try-with-resources</code>; reject <code>Files.readAllLines()</code> on user-uploaded or unbounded log files; require explicit <code>StandardCharsets.UTF_8</code>; and reject any user-controlled path concatenation that lacks <code>normalize().startsWith(baseDir)</code>.</li>
<li><strong>Ban Java serialization on external boundaries:</strong> use JSON (Jackson with polymorphic default typing disabled) for HTTP/Redis caches and Protocol Buffers/Avro for high-throughput internal RPCs. When using Spring Data Redis, never leave the default <code>JdkSerializationRedisSerializer</code> — switch to JSON or String serializers so cache entries are readable, cross-language, and safe from gadget attacks.</li>
<li><strong>Defense-in-depth JVM flags for legacy services:</strong> if a legacy system still runs RMI or old Java serialization, pass <code>-Djdk.serialFilter="maxdepth=5;maxrefs=1000;maxarray=10000;com.yourcompany.dto.*;!*"</code> (or configure a JEP 415 filter factory via <code>-Djdk.serialFilterFactory=...</code>) at JVM startup, and log rejected payloads to security alerts.</li>
<li><strong>Atomic writes + explicit fsync for local state:</strong> for local config files, job checkpoints, or CTCache snapshots, always write to a temp file in the same directory, flush + sync when durability matters, then atomically rename via <code>Files.move(..., ATOMIC_MOVE, REPLACE_EXISTING)</code>.</li>
<li><strong>Monitor open file descriptors:</strong> on Linux/Docker, watch open FD counts (<code>lsof -p &lt;pid&gt; | wc -l</code> or JVM metric <code>process.files.open</code> vs <code>process.files.max</code>) to catch unclosed streams before they trigger <code>EMFILE</code>.</li>
</ul>

<h3>8. What interviewers will ask (1–4 years experience)</h3>
<p>Basic OOP/Java questions are covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>. Below are five deeper I/O and serialization questions interviewers ask Java backend candidates at the 1–4 year level:</p>
<ol>
<li><strong>[Fresher / 1 year] Why does <code>java.io</code> have so many nested classes like <code>new BufferedReader(new InputStreamReader(new FileInputStream(f), UTF_8))</code> instead of one <code>BufferedUtf8FileReader</code> class?</strong><br>
<em>Model answer:</em> Because <code>java.io</code> applies the <strong>Decorator</strong> pattern (adding orthogonal features like buffering, compression, or hashing to a stream) and the <strong>Adapter</strong> pattern (<code>InputStreamReader</code> bridges byte streams to character streams with a <code>Charset</code>). Combining N data sources with M capabilities via inheritance would explode into N×M subclasses; stacking decorators keeps it at N+M classes. Stacking <strong>order also matters</strong>: <code>BufferedOutputStream</code> goes below <code>OutputStreamWriter</code> (batching encoded bytes) and <code>GZIPOutputStream</code> sits below <code>BufferedOutputStream</code> (compressing batched chunks rather than tiny writes) — which ties directly back to the multi-layer <code>flush()</code> trap.<br>
<em>Follow-up "why":</em> What happens if you call <code>flush()</code> on the inner <code>BufferedOutputStream</code> when an <code>OutputStreamWriter</code> sits on top of it? (Bytes still sitting in <code>OutputStreamWriter</code>'s internal encoder buffer are not flushed because <code>flush()</code> only cascades downward; you must always flush/close the outermost stream.)<br>
<em>Common mistake:</em> Saying "that's just old verbose Java syntax" without naming Decorator/Adapter, combinatorial explosion, or decorator ordering.</li>

<li><strong>[1–2 years] Why is wrapping <code>FileInputStream</code> in <code>BufferedInputStream</code> tens or hundreds of times faster when reading byte-by-byte, and what happens if you forget <code>try-with-resources</code> on <code>Files.lines()</code>?</strong><br>
<em>Model answer:</em> Every unbuffered <code>FileInputStream.read()</code> crosses from JVM user space into the OS kernel via a <code>read()</code> syscall. <code>BufferedInputStream</code> reads 8,192 bytes per syscall into a heap array so subsequent <code>read()</code> calls hit RAM. For <code>Files.lines()</code>, it returns a lazy <code>Stream&lt;String&gt;</code> backed by an open OS file descriptor; omitting <code>try-with-resources</code> leaks that descriptor until GC (or never if partially consumed) and can exhaust <code>ulimit -n</code> (<code>EMFILE</code>).<br>
<em>Follow-up "why":</em> Does <code>BufferedOutputStream.flush()</code> guarantee data survives a sudden server power outage? (No — it flushes from JVM heap to the OS page cache; physical disk durability requires <code>FileDescriptor.sync()</code> or <code>FileChannel.force(true)</code>.)<br>
<em>Common mistake:</em> Treating <code>Files.lines()</code> like an in-memory <code>List.stream()</code> that does not need closing, or claiming <code>flush()</code> writes straight to SSD platters.</li>

<li><strong>[1–2 years] What changed with character encodings in Java 18 (JEP 400), and why can Vietnamese text still break when migrating or running legacy code?</strong><br>
<em>Model answer:</em> Before Java 18, <code>Charset.defaultCharset()</code> depended on the OS locale (Windows-1252 on Windows, UTF-8 on macOS/Linux), so APIs like <code>new FileReader(file)</code> or <code>new String(bytes)</code> silently produced mojibake across environments. In preparation, JDK 17 introduced <code>native.encoding</code> to hold the host OS encoding; JEP 400 (JDK 18) then changed <code>file.encoding</code> and <code>Charset.defaultCharset()</code> to default to <code>UTF-8</code> everywhere; and JDK 19 added <code>stdout.encoding</code> / <code>stderr.encoding</code> for console streams. Legacy projects still break if they run on JDK 8/11/17, boot with <code>-Dfile.encoding=COMPAT</code>, read files actually saved in Windows-1252/Shift-JIS without specifying that charset, or rely on <code>new String(bytes, UTF_8)</code> which silently replaces malformed bytes with <code>U+FFFD</code> instead of using a strict <code>CharsetDecoder</code>.<br>
<em>Follow-up "why":</em> Why did <code>Files.readString()</code> still return clean Vietnamese text even when we forced <code>-Dfile.encoding=ISO-8859-1</code>? (Because <code>Files.readString()</code> / <code>writeString()</code> / <code>lines()</code> are specified to default to <code>UTF-8</code> directly, independent of <code>Charset.defaultCharset()</code>.)<br>
<em>Common mistake:</em> Thinking JEP 400 means every file on disk is magically converted to UTF-8 or that <code>new String(bytes, UTF_8)</code> throws an exception on invalid UTF-8 bytes.</li>

<li><strong>[2–3 years] Explain why Java's built-in serialization is dangerous even if you immediately cast <code>(MyDto) ois.readObject()</code>, and how JEP 290 and JEP 415 defend against it.</strong><br>
<em>Model answer:</em> Deserialization instantiates whatever class names appear in the attacker's byte stream and executes their <code>readObject()</code>, <code>readResolve()</code>, <code>hashCode()</code>, and proxy callbacks <em>before</em> <code>readObject()</code> returns and before the cast executes. Attackers chain innocent classes already on the classpath (a gadget chain, famously demonstrated on Apache Commons Collections in 2015) to achieve RCE, or send nested graphs/huge arrays to cause DoS. Moreover, normal <code>Serializable</code> classes bypass constructor validation unless you validate inside custom <code>readObject()</code> or use a Serialization Proxy (unlike Java 16+ <code>record</code>s, which always run their canonical constructor). Best practice is replacing Java serialization with JSON/Protobuf; where legacy serialization remains, JEP 290 (JDK 9) adds allowlist-based <code>ObjectInputFilter</code> checks (pattern strings via <code>-Djdk.serialFilter</code> / <code>createFilter</code> or programmatic <code>FilterInfo</code> / <code>allowFilter</code> / <code>rejectFilter</code>) before instantiation, and JEP 415 (JDK 17) adds a locked-once filter factory (<code>-Djdk.serialFilterFactory</code> or <code>setSerialFilterFactory</code>) so a per-stream filter does not replace the JVM-wide policy.<br>
<em>Follow-up "why":</em> Why is an allowlist (<code>com.app.dto.*;!*</code>) far safer than a denylist (<code>!org.apache.commons.collections.*</code>)? (Because any large Spring/Maven classpath contains hundreds of JARs; blocking known gadgets never blocks newly discovered chains or DoS bombs.)<br>
<em>Common mistake:</em> Answering "just wrap <code>readObject()</code> in <code>try/catch (ClassCastException)</code>" or "add <code>serialVersionUID</code> for security."</li>

<li><strong>[3–4 years] You need to persist a local snapshot file (like CTCache's dump) and also serve user-uploaded files safely from <code>/var/data/uploads</code>. Design both file operations with NIO.2.</strong><br>
<em>Model answer:</em> For the snapshot: create a temp file in the <em>same directory</em> via <code>Files.createTempFile(dir, ".snap-", ".tmp")</code> (guaranteeing same filesystem), stream data through a buffered stream, call <code>FileChannel.open(tmp, WRITE).force(true)</code> to fsync file data and metadata to disk before renaming, and replace the target via <code>Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code>, deleting <code>tmp</code> in a failure handler (remembering that <code>ATOMIC_MOVE</code> gives atomicity, not crash durability — full durability of the rename itself also requires fsyncing the parent directory). For serving/storing user files: resolve against <code>Path base = Path.of("/var/data/uploads").toAbsolutePath().normalize()</code>, normalize the resolved path, reject if <code>!target.startsWith(base)</code> (and check <code>toRealPath()</code> against symlink escapes), generate server-owned UUID filenames instead of trusting raw user filenames, and stream responses in bounded chunks rather than <code>Files.readAllBytes()</code>.<br>
<em>Follow-up "why":</em> Why must the temporary file be created in the <em>same directory</em> as the target rather than <code>/tmp</code>? (Because <code>/tmp</code> is often a separate mount/tmpfs; <code>ATOMIC_MOVE</code> across different filesystems fails with <code>AtomicMoveNotSupportedException</code>.)<br>
<em>Common mistake:</em> Overwriting the target file directly with <code>Files.writeString()</code> (risking half-written corrupted files on crash), assuming <code>ATOMIC_MOVE</code> alone implies <code>fsync</code> durability, or checking path traversal only with <code>!filename.contains("..")</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-decorator-luong.java</code> and then change the <code>BufferedInputStream</code> constructor in Part 3 to use a <strong>64 KB</strong> buffer (<code>65536</code>). Verify how many times <code>DemGoiInputStream</code> is called for 1 MB of data (it should drop from 129 to 17).</li>
<li>Run <code>02-do-dem-buffering.java</code> on your machine and add a fourth write test using <code>BufferedOutputStream</code> with a 64 KB buffer (<code>65536</code>). Compare its time against the 8 KB buffer and raw <code>write(byte[65536])</code>.</li>
<li>Run <code>03-bang-ma-jep400.java</code> both with defaults and with <code>-Dfile.encoding=ISO-8859-1</code>. Then modify Part 2 to pass <code>StandardCharsets.UTF_8</code> explicitly to <code>new FileReader(tepUtf8.toFile(), StandardCharsets.UTF_8)</code> and confirm <code>khop=true</code> even under <code>-Dfile.encoding=ISO-8859-1</code>.</li>
<li>In <code>06-gadget-va-bo-loc.java</code>, add a second legitimate class <code>ThongBao implements Serializable</code> and serialize it. First confirm the existing allowlist rejects it (<code>InvalidClassException</code>), then update <code>mauBoLoc</code> to allow both <code>PhienHopLe</code> and <code>ThongBao</code> while still rejecting <code>GadgetMoPhong</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-decorator-luong.java</code> reports <code>17</code> downstream reads for a 64 KB buffer; <code>03-bang-ma-jep400.java</code> prints <code>khop=true</code> under <code>-Dfile.encoding=ISO-8859-1</code> once explicit UTF-8 is passed; and <code>06-gadget-va-bo-loc.java</code> accepts both <code>PhienHopLe</code> and <code>ThongBao</code> while still keeping <code>gadgetDaChay = false</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Decorator stream</span><span class="v">A <code>FilterInputStream</code> / <code>FilterOutputStream</code> subclass that wraps another stream to layer capabilities such as buffering, GZIP compression, or SHA-256 hashing.</span></div>
<div class="kv"><span class="k">System call (syscall)</span><span class="v">A transition from JVM user space into the OS kernel (e.g., <code>read</code>/<code>write</code>); batching bytes in a heap buffer drastically reduces syscall overhead.</span></div>
<div class="kv"><span class="k">JEP 400 (UTF-8 by Default)</span><span class="v">JDK 18 change making <code>Charset.defaultCharset()</code> default to <code>UTF-8</code> across all operating systems instead of the host locale (paired with <code>native.encoding</code> from JDK 17).</span></div>
<div class="kv"><span class="k">Mojibake</span><span class="v">Garbled text produced when bytes encoded in one charset (e.g., UTF-8) are decoded with another (e.g., ISO-8859-1 / Windows-1252).</span></div>
<div class="kv"><span class="k">Path Traversal</span><span class="v">Attack using segments like <code>../../</code> in a user-supplied filename to escape the intended directory; mitigated via <code>normalize().startsWith(baseDir)</code>.</span></div>
<div class="kv"><span class="k">Atomic move (<code>ATOMIC_MOVE</code>)</span><span class="v">Filesystem rename replacing a target file in one indivisible step from a temp file on the same mount, preventing half-written snapshots on crash.</span></div>
<div class="kv"><span class="k">Gadget chain</span><span class="v">A sequence of existing <code>Serializable</code> classes on the classpath whose callbacks (<code>readObject</code>, <code>hashCode</code>, proxies) chain into code execution during deserialization.</span></div>
<div class="kv"><span class="k"><code>ObjectInputFilter</code> (JEP 290 / 415)</span><span class="v">JDK mechanism inspecting class names and resource limits (<code>maxdepth</code>, <code>maxarray</code>, <code>maxrefs</code>, <code>maxbytes</code>) before deserialization instantiates objects.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>java.io</code> stacks Decorator streams (<code>Buffered*</code>, <code>GZIP*</code>, <code>Digest*</code>) and Adapter streams (<code>InputStreamReader</code>/<code>OutputStreamWriter</code>); always flush and close the <em>outermost</em> stream via separate <code>try-with-resources</code> variables.</li>
<li>Unbuffered byte-by-byte file I/O triggers millions of OS syscalls (over 5 seconds for 2 MB on our macOS arm64 test machine); buffering (default 8 KB in <code>BufferedInputStream</code>) or bulk 64 KB arrays cuts that by orders of magnitude, while crash durability still requires <code>sync()</code>/<code>force(true)</code>.</li>
<li>JEP 400 (JDK 18) makes <code>UTF-8</code> the default charset everywhere (with <code>native.encoding</code> from JDK 17 and <code>stdout.encoding</code>/<code>stderr.encoding</code> from JDK 19), yet explicit <code>StandardCharsets.UTF_8</code> remains essential for clarity and older JDKs — and strict <code>CharsetDecoder</code> (<code>CodingErrorAction.REPORT</code>) is required when silent <code>U+FFFD</code> replacement is unacceptable.</li>
<li>Prefer NIO.2 <code>Path</code> and <code>Files</code> over legacy <code>java.io.File</code>: defend against Path Traversal with <code>normalize().startsWith()</code>, use same-directory temp file + <code>FileChannel.force(true)</code> + <code>ATOMIC_MOVE</code> for safe writes (remembering <code>ATOMIC_MOVE</code> gives atomicity, not crash durability), and always close <code>Files.lines()</code>/<code>Files.walk()</code> streams to avoid <code>EMFILE</code> leaks.</li>
<li>Java serialization (<code>AC ED 00 05</code>) bypasses constructors on normal classes (though Java 16+ <code>record</code>s invoke their canonical constructor) and executes classpath gadget chains inside <code>readObject()</code> <em>before</em> any type cast runs.</li>
<li>Avoid Java serialization on untrusted boundaries in favor of JSON or Protocol Buffers; where legacy serialization is unavoidable, enforce allowlist-based <code>ObjectInputFilter</code> rules (JEP 290) merged through an immutable JEP 415 filter factory.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io</span><span class="lc-sub">Official API reference for byte streams, character streams, BufferedInputStream, and ObjectInputStream.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.file.Files</span><span class="lc-sub">Complete NIO.2 reference for Files.lines(), readString(), atomic move(), and StandardOpenOption.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/400" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 400 — UTF-8 by Default (JDK 18)</span><span class="lc-sub">Official OpenJDK specification explaining why UTF-8 became the default charset and how file.encoding and native.encoding interact.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/290" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">JEP 290 — Filter Incoming Serialization Data (JDK 9)</span><span class="lc-sub">Official specification of ObjectInputFilter syntax, resource limits, and allowlist patterns.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/415" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 415 — Context-Specific Deserialization Filters (JDK 17)</span><span class="lc-sub">Official specification of filter factories, merge(), and rejectUndecidedClass() to prevent per-stream filter weakening.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io.ObjectInputFilter</span><span class="lc-sub">Detailed pattern grammar and Config API for setting global filters and immutable filter factories.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · I/O cổ điển &amp; Serialization</span>
<h2>I/O cổ điển là một chồng ống nối chứ không phải một lời gọi đơn lẻ: làm chủ decorator, syscall đệm, bảng mã JEP 400, NIO.2 Files API và bộ lọc chặn chuỗi gadget serialization</h2>
<p class="lead">Sinh viên Java nào cũng từng gõ <code>new BufferedReader(new FileReader(...))</code> để đọc tệp văn bản. Nhưng những sự cố production và câu hỏi phỏng vấn Java backend mức 3–4 năm nằm sâu hơn dòng mã đó một tầng: vì sao quên lớp đệm biến thao tác ghi ~35 ms thành hơn 5 giây trên máy thử nghiệm macOS arm64, vì sao dữ liệu kẹt im trong bộ đệm nhiều tầng khi gọi nhầm <code>flush()</code>, vì sao chữ tiếng Việt có dấu bỗng vỡ thành ký tự rác (mojibake) giữa máy macOS và Windows trước Java 18 (JEP 400), vì sao quên đóng <code>Files.lines()</code> làm rò rỉ file descriptor (bộ mô tả tệp) tới lúc sập cả cổng HTTP, và làm thế nào chỉ MỘT lệnh <code>ObjectInputStream.readObject()</code> lại có thể kích hoạt chuỗi gadget (chuỗi lớp lợi dụng) chạy mã độc <em>trước cả khi</em> dòng ép kiểu của bạn kịp chạy. Trong bài này, bạn sẽ soi các lớp I/O của JDK 21 bằng <code>javap</code>, đo thật chênh lệch tốc độ đệm trên đĩa, tái hiện lỗi bảng mã và phòng thủ Path Traversal (duyệt vượt thư mục), tận mắt thấy gadget giả lập an toàn nổ trước khi ép kiểu, rồi chặn đứng nó bằng bộ lọc deserialization của JEP 290 và JEP 415.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Giải thích kiến trúc Decorator (bộ trang trí) và Adapter (bộ chuyển đổi) của <code>java.io</code>, đọc cấu trúc bên trong <code>BufferedInputStream</code> bằng <code>javap -constants -p</code> (gồm bộ đệm mặc định 8.192 byte và khoá <code>InternalLock</code> của JDK 21), và xếp chồng nhiều tầng luồng mà không dính bẫy <code>flush()</code>.</li>
<li>Đo thật chênh lệch tốc độ giữa đọc/ghi từng byte không đệm, đệm 8 KB, mảng 64 KB và <code>InputStream.transferTo()</code>, đồng thời giải thích nguyên nhân ở tầng lời gọi hệ thống (system call / syscall) giữa user space (không gian người dùng) và kernel space (không gian nhân).</li>
<li>Giải thích JEP 400 (UTF-8 mặc định từ Java 18), phân biệt <code>file.encoding</code>, <code>native.encoding</code> và <code>stdout.encoding</code>, so sánh <code>FileReader</code> với <code>Files.readString()</code>, và bắt lỗi byte hỏng bằng <code>CharsetDecoder</code> + <code>CodingErrorAction.REPORT</code>.</li>
<li>Dùng NIO.2 <code>Path</code> và <code>Files</code> API thay cho <code>java.io.File</code> cũ: chặn tấn công Path Traversal bằng <code>normalize().startsWith()</code>, ghi ảnh chụp an toàn theo kiểu nguyên tử (atomic move) bằng <code>StandardCopyOption.ATOMIC_MOVE</code>, và duyệt tệp lớn lười bằng <code>Files.lines()</code> trong <code>try-with-resources</code>.</li>
<li>Giải phẫu định dạng nhị phân của Java serialization (4 byte đầu <code>AC ED 00 05</code>), chứng minh lớp thường bỏ qua hoàn toàn constructor và kiểm tra bất biến trong khi <code>record</code> (Java 16+) luôn đi qua canonical constructor (hàm tạo chính tắc), và giải thích cơ chế chuỗi gadget thật (như vụ Apache Commons Collections 2015) thực thi mã từ xa ngay trong <code>readObject()</code>.</li>
<li>Cấu hình <code>ObjectInputFilter</code> theo mô hình allowlist (danh sách cho phép — JEP 290, JDK 9) và filter factory bất biến theo ngữ cảnh (JEP 415, JDK 17) khi phải bảo trì hệ thống cũ chưa thể bỏ hẳn Java serialization để chuyển sang JSON hay Protocol Buffers.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 — 9.1 Đọc &amp; ghi tệp</a> (khái niệm nền luồng byte vs luồng ký tự, ghi/đọc văn bản cơ bản và giới thiệu <code>Serializable</code>) và <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-doc-ghi-tep">LAB211 — 5.2 Tệp: text, serialize, CSV, zip</a> (mẫu <code>FileUtils</code> cho bài tập từ điển và 4 bẫy thực hành lab: copy nhị phân qua <code>Reader</code>, nối thêm vào <code>ObjectOutputStream</code>, quên đóng <code>ZipOutputStream</code>, dấu gạch chéo trong <code>Properties.load()</code>). Bài này <strong>không giảng lại</strong> các ví dụ đó — ta đi thẳng vào bên trong JDK 21, đo syscall, JEP 400, mẫu an toàn/nguyên tử của NIO.2, chuỗi gadget và bộ lọc JEP 290/415.</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Bạn chỉ cần máy có JDK 21 (<code>java -version</code> ra bản 21) và một cửa sổ terminal. Cả bảy chương trình demo dưới đây chỉ dùng thư viện chuẩn của JDK, không cần cài gói ngoài và tự xoá sạch tệp tạm sau khi chạy:</p>
<pre><code class="language-bash">javap -p java.io.FilterInputStream java.io.BufferedInputStream java.io.InputStreamReader
javap -constants -p java.io.BufferedInputStream java.io.ObjectStreamConstants
java 01-decorator-luong.java                              <span class="tok-comment"># mục 1: xếp chồng Decorator, bẫy flush, đếm read()</span>
java 02-do-dem-buffering.java                             <span class="tok-comment"># mục 2: đo ghi/đọc 2 MB không đệm vs có đệm</span>
java 03-bang-ma-jep400.java                               <span class="tok-comment"># mục 3: UTF-8 mặc định JDK 21 &amp; CharsetDecoder nghiêm ngặt</span>
java -Dfile.encoding=ISO-8859-1 03-bang-ma-jep400.java    <span class="tok-comment"># mục 3: giả lập máy cũ mặc định không phải UTF-8</span>
java 04-path-va-files.java                                <span class="tok-comment"># mục 4: chặn Path Traversal, atomic move, Files.lines</span>
java 05-serialization-ben-trong.java                      <span class="tok-comment"># mục 5: 4 byte AC ED 00 05, bỏ qua constructor, record</span>
java 06-gadget-va-bo-loc.java                             <span class="tok-comment"># mục 5 &amp; 6: mô phỏng gadget an toàn + bộ lọc JEP 290</span>
java 06b-jep415-factory.java                              <span class="tok-comment"># mục 6: filter factory JEP 415 &amp; luật khoá một lần</span></code></pre>
<p>Mọi khối kết quả bên dưới đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9, macOS arm64, 10 lõi</strong> — thời gian đo đĩa trên máy bạn sẽ khác; bài đo đệm đã chạy ba lần để xác nhận xu hướng).</p>

<h3>1. Byte stream vs Character stream và chồng Decorator / Adapter</h3>
<p>Liên tưởng đời thường: hãy tưởng tượng bộ lọc nước lắp dưới bồn rửa bếp. Ống chính dẫn nước thô từ đường ống thành phố vào nhà (nguồn dữ liệu, như tệp trên đĩa hay socket mạng). Bạn vặn nối tiếp từng lõi chức năng: lõi lọc cặn, lõi than hoạt tính, đèn tia UV, rồi cuối cùng là đầu chuyển ren (adapter) để gắn vừa vòi nước. Mỗi lõi nhận vào một đầu ống chuẩn và nhả ra <em>đúng chuẩn đầu ống đó</em>, nên bạn ghép bao nhiêu tầng tuỳ ý mà nhà sản xuất không phải đúc riêng từng loại "ỐngLọcCặnKèmThanKèmUV".</p>
<p>Đó chính là lý do <code>java.io</code> tách rạch ròi theo hai trục và áp dụng hai mẫu thiết kế kinh điển (sẽ gặp lại dưới góc nhìn kiến trúc ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>):</p>
<ul>
<li><strong>Byte stream — luồng byte (<code>InputStream</code> / <code>OutputStream</code>):</strong> vận chuyển từng byte thô 8-bit (0–255). Dùng cho mọi dữ liệu nhị phân (ảnh, tệp ZIP/GZIP, PDF, gói tin mạng, băm mật mã) và làm lớp nền bên dưới luồng văn bản.</li>
<li><strong>Character stream — luồng ký tự (<code>Reader</code> / <code>Writer</code>):</strong> vận chuyển đơn vị ký tự <code>char</code> 16-bit (UTF-16) đã giải mã từ byte hoặc sắp mã hoá thành byte theo một <code>Charset</code> (bảng mã). Tuyệt đối không đưa dữ liệu nhị phân qua <code>Reader</code>/<code>Writer</code> vì bộ giải mã sẽ thay thế hoặc làm hỏng các byte không hợp lệ.</li>
<li><strong>Mẫu Decorator — bộ trang trí (<code>FilterInputStream</code> / <code>FilterOutputStream</code>):</strong> bọc một luồng cùng kiểu nền và gắn thêm đúng một năng lực — đệm (<code>Buffered*</code>), nén (<code>GZIP*</code>), tính băm SHA-256 (<code>Digest*</code>), hoặc đọc/ghi kiểu nguyên thuỷ (<code>Data*</code>).</li>
<li><strong>Mẫu Adapter — bộ chuyển đổi (<code>InputStreamReader</code> / <code>OutputStreamWriter</code>):</strong> bắc cầu giữa thế giới byte và thế giới ký tự bằng cách giữ một <code>StreamDecoder</code> hoặc <code>StreamEncoder</code> nội bộ gắn với một <code>Charset</code>.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã ứng dụng</span><span class="lz-v">Gọi <code>writer.write(String)</code> để ghi chuỗi văn bản.</span></div>
<div class="lz-layer"><span class="lz-k">Adapter: OutputStreamWriter</span><span class="lz-v">Dùng <code>CharsetEncoder</code> (UTF-8) đổi ký tự <code>char</code> thành byte trong bộ đệm riêng của nó.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: BufferedOutputStream</span><span class="lz-v">Gom các lần ghi nhỏ vào mảng <code>byte[8192]</code> (8 KB) rồi mới đẩy xuống tầng dưới theo từng cục.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: GZIPOutputStream</span><span class="lz-v">Nén từng khối byte đi qua bằng thuật toán DEFLATE và ghi phần đuôi GZIP khi gọi <code>close()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Decorator: DigestOutputStream</span><span class="lz-v">Cập nhật hàm băm SHA-256 <code>MessageDigest</code> ngay khi từng byte nén chạy qua — không cần đọc lại tệp lần hai.</span></div>
<div class="lz-layer"><span class="lz-k">Đích: File / ByteArrayOutputStream</span><span class="lz-v">Ghi mảng byte nén cuối cùng xuống bộ mô tả tệp của HĐH hoặc vùng nhớ RAM.</span></div>
</div>

<p>Soi khai báo lớp thật trong JDK 21 bằng lệnh <code>javap -p</code> (trích từ <code>00-javap-io.txt</code>):</p>
<div class="out">public class java.io.FilterInputStream extends java.io.InputStream {
  protected volatile java.io.InputStream in;
  protected java.io.FilterInputStream(java.io.InputStream);
  public int read() throws java.io.IOException;
  public int read(byte[]) throws java.io.IOException;
  public int read(byte[], int, int) throws java.io.IOException;
…
  public void close() throws java.io.IOException;
…
}
Compiled from "InputStreamReader.java"
public class java.io.InputStreamReader extends java.io.Reader {
  private final sun.nio.cs.StreamDecoder sd;
…
  public java.io.InputStreamReader(java.io.InputStream, java.nio.charset.Charset);
  public java.io.InputStreamReader(java.io.InputStream, java.nio.charset.CharsetDecoder);
…
}</div>
<p>Hai chi tiết thấy ngay trong JDK 21: <code>FilterInputStream</code> giữ duy nhất một tham chiếu bọc trong <code>protected volatile InputStream in</code> rồi uỷ quyền mọi lời gọi xuống nó; còn <code>InputStreamReader</code> là một <code>Reader</code> bọc <code>sun.nio.cs.StreamDecoder</code> để dịch byte thô từ <code>InputStream</code> thành ký tự.</p>
<p><strong>Bên trong <code>BufferedOutputStream</code>, <code>StreamEncoder</code> và <code>PrintWriter</code> của JDK 21:</strong> trích thẳng từ mã nguồn JDK 21.0.9 (<code>java.base</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// java.io.BufferedOutputStream (JDK 21)</span>
private void implWrite(int b) throws IOException {
    growIfNeeded(1);
    if (count &gt;= buf.length) flushBuffer(); <span class="tok-comment">// đẩy buf[0..count) xuống out</span>
    buf[count++] = (byte) b;
}
private void implFlush() throws IOException {
    flushBuffer();
    out.flush(); <span class="tok-comment">// chỉ truyền XUỐNG DƯỚI — không hề biết tầng nào bọc phía trên nó!</span>
}

<span class="tok-comment">// sun.nio.cs.StreamEncoder (lõi bên trong OutputStreamWriter ở JDK 21)</span>
void implFlush() throws IOException {
    implFlushBuffer(); <span class="tok-comment">// xả ByteBuffer bb nội bộ của StreamEncoder xuống out</span>
    if (out != null) out.flush();
}</code></pre>
<p>Nhìn vào dòng chảy xả đệm: <code>flush()</code> chỉ lan truyền <strong>một chiều từ ngoài vào trong</strong>. Gọi <code>osw.flush()</code> sẽ xả <code>ByteBuffer</code> của <code>StreamEncoder</code> rồi gọi tiếp <code>bos.flush()</code>, còn gọi thẳng <code>bos.flush()</code> không hề biết <code>OutputStreamWriter</code> đang bọc phía trên. Tinh vi hơn nữa, gọi <code>flush()</code> trên <code>OutputStreamWriter</code> vẫn <em>không</em> xả mọi tầng bên dưới vô điều kiện: với mặc định <code>syncFlush = false</code>, <code>GZIPOutputStream.flush()</code> (kế thừa từ <code>DeflaterOutputStream</code>) chỉ gọi <code>out.flush()</code> mà <em>không</em> xả bộ nén DEFLATE nội bộ — dữ liệu nén và phần đuôi GZIP chỉ chắc chắn được ghi đủ khi gọi <code>finish()</code>/<code>close()</code> (hoặc tạo <code>GZIPOutputStream</code> với <code>syncFlush = true</code>).</p>
<ul>
<li><strong>Cảnh giác <code>PrintWriter</code> và <code>PrintStream</code> nuốt <code>IOException</code>:</strong> khác với các lớp <code>Writer</code>/<code>OutputStream</code> thông thường, <code>PrintWriter</code> (và <code>PrintStream</code> như <code>System.out</code>) bắt giữ <code>IOException</code> bên trong <code>write()</code>, <code>println()</code>, <code>flush()</code>, bật cờ nội bộ <code>trouble = true</code> rồi trả về im lặng. Nếu ổ đĩa đầy hoặc socket bị ngắt giữa lúc ghi qua <code>PrintWriter</code>, mã của bạn sẽ không nhận được ngoại lệ nào trừ khi chủ động gọi <code>writer.checkError()</code>. Tránh dùng <code>PrintWriter</code> cho tệp dữ liệu quan trọng hoặc giao thức mạng mà lỗi cụt dữ liệu im lặng là không thể chấp nhận.</li>
</ul>
<p>Chạy <code>01-decorator-luong.java</code> để tận mắt thấy ba việc cùng lúc: (1) ghép bốn lớp vừa ghi chữ, vừa nén GZIP, vừa tính checksum SHA-256 trong một lượt duy nhất (rất hữu ích khi xuất snapshot cho CTCache); (2) bẫy <code>flush()</code> khi xả nhầm tầng dưới; và (3) tự viết một <code>FilterInputStream</code> đếm chính xác số lần gọi <code>read()</code> xuống luồng gốc:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-decorator-luong.java — Kiến trúc Decorator + Adapter, bẫy flush() và bộ đếm read()</span>
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

class DecoratorLuong {

    static class DemGoiInputStream extends FilterInputStream {
        int soLanDoc = 0;

        DemGoiInputStream(InputStream in) {
            super(in);
        }

        @Override
        public int read() throws IOException {
            soLanDoc++;
            return super.read();
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            soLanDoc++;
            return super.read(b, off, len);
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Xep chong Decorator: Writer -&gt; Buffered -&gt; GZIP -&gt; Digest -&gt; ByteArray ===");
        ByteArrayOutputStream dich = new ByteArrayOutputStream();
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");

        String noiDung = "CTCache snapshot v1 | ".repeat(200) + "Hoan tat: Phở Hà Nội";
        byte[] byteGoc = noiDung.getBytes(StandardCharsets.UTF_8);

        try (DigestOutputStream digestOut = new DigestOutputStream(dich, sha256);
             GZIPOutputStream gzipOut = new GZIPOutputStream(digestOut);
             BufferedOutputStream bufOut = new BufferedOutputStream(gzipOut, 8192);
             OutputStreamWriter writer = new OutputStreamWriter(bufOut, StandardCharsets.UTF_8)) {
            writer.write(noiDung);
        } <span class="tok-comment">// đóng từ ngoài vào trong: flush Writer -&gt; flush Buffered -&gt; kết thúc khối GZIP -&gt; đóng Digest</span>

        byte[] daNen = dich.toByteArray();
        String maBam = HexFormat.of().formatHex(sha256.digest());
        System.out.println("  Kich thuoc UTF-8 goc : " + byteGoc.length + " byte");
        System.out.println("  Kich thuoc sau GZIP  : " + daNen.length + " byte");
        System.out.println("  SHA-256 cua file nen : " + maBam.substring(0, 24) + "...");

        <span class="tok-comment">// Giải nén và đọc lại bằng chuỗi Decorator đối xứng</span>
        String docLai;
        try (ByteArrayInputStream nguon = new ByteArrayInputStream(daNen);
             GZIPInputStream gzipIn = new GZIPInputStream(nguon);
             BufferedReader reader = new BufferedReader(new InputStreamReader(gzipIn, StandardCharsets.UTF_8))) {
            docLai = reader.readLine();
        }
        System.out.println("  Khop nguyen ven      : " + noiDung.equals(docLai));

        System.out.println("=== 2) Bay quen flush(): du lieu nam ket trong dem noi bo ===");
        ByteArrayOutputStream boNho = new ByteArrayOutputStream();
        BufferedOutputStream bos = new BufferedOutputStream(boNho, 8192);
        OutputStreamWriter osw = new OutputStreamWriter(bos, StandardCharsets.UTF_8);
        osw.write("Dong log quan trong truoc khi sap");
        System.out.println("  Truoc khi flush()    : " + boNho.size() + " byte da xuong dich");
        bos.flush();
        System.out.println("  Chi flush tang duoi  : " + boNho.size() + " byte (van ket o OutputStreamWriter!)");
        osw.flush();
        System.out.println("  Sau osw.flush()      : " + boNho.size() + " byte da xuong dich");
        osw.close();

        System.out.println("=== 3) Dem so lan goi read() xuong luong goc (1 MB du lieu) ===");
        byte[] motMB = new byte[1024 * 1024];

        DemGoiInputStream khongDem = new DemGoiInputStream(new ByteArrayInputStream(motMB));
        long tong1 = 0;
        int b;
        while ((b = khongDem.read()) != -1) tong1 += b;

        DemGoiInputStream coDemGoc = new DemGoiInputStream(new ByteArrayInputStream(motMB));
        BufferedInputStream coDem = new BufferedInputStream(coDemGoc); <span class="tok-comment">// mặc định 8192 byte</span>
        long tong2 = 0;
        while ((b = coDem.read()) != -1) tong2 += b;

        System.out.println("  Khong dem (doc tung byte)     : " + khongDem.soLanDoc + " lan goi read() xuong goc (tong=" + tong1 + ")");
        System.out.println("  Co BufferedInputStream (8 KB) : " + coDemGoc.soLanDoc + " lan goi read() xuong goc (tong=" + tong2 + ")");
    }
}</code></pre>
<div class="out">=== 1) Xep chong Decorator: Writer -&gt; Buffered -&gt; GZIP -&gt; Digest -&gt; ByteArray ===
  Kich thuoc UTF-8 goc : 4425 byte
  Kich thuoc sau GZIP  : 101 byte
  SHA-256 cua file nen : 0f9c3a32086aae5925296d7b...
  Khop nguyen ven      : true
=== 2) Bay quen flush(): du lieu nam ket trong dem noi bo ===
  Truoc khi flush()    : 0 byte da xuong dich
  Chi flush tang duoi  : 0 byte (van ket o OutputStreamWriter!)
  Sau osw.flush()      : 33 byte da xuong dich
=== 3) Dem so lan goi read() xuong luong goc (1 MB du lieu) ===
  Khong dem (doc tung byte)     : 1048577 lan goi read() xuong goc (tong=0)
  Co BufferedInputStream (8 KB) : 129 lan goi read() xuong goc (tong=0)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>flush()</code> hoặc <code>close()</code> ở tầng trong thay vì tầng ngoài cùng làm mất byte và hỏng tệp nén.</strong> Ở phần 2 trên, dù bạn đã gọi <code>bos.flush()</code>, đích vẫn nhận đúng <strong>0 byte</strong> vì 33 byte UTF-8 vẫn nằm kẹt trong bộ đệm <code>StreamEncoder</code> nội bộ của <code>OutputStreamWriter</code>! Luôn gọi <code>flush()</code> và <code>close()</code> trên luồng <strong>ngoài cùng</strong> (hoặc khai báo từng tầng thành từng biến riêng trong <code>try-with-resources</code> như phần 1 để Java đóng từ ngoài vào trong và giữ đủ suppressed exception — xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a>). Thêm nữa, nếu gộp <code>new GZIPOutputStream(new FileOutputStream(...))</code> chung một dòng trong <code>try(...)</code> mà constructor ngoài ném lỗi, file descriptor của luồng trong sẽ bị rò rỉ; tách thành từng biến riêng khắc phục triệt để cả hai lỗi.</p></div>

<div class="note-ct"><strong>So với Node.js:</strong> Bên Node.js (<a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — 3.3 Stream</a>), bạn nối các bước biến đổi bất đồng bộ bằng <code>pipeline(readStream, zlib.createGzip(), hashTransform, writeStream)</code>, nơi Node tự quản lý từng cục <code>Buffer</code> và backpressure (áp lực ngược) trên event loop. Decorator trong <code>java.io</code> giải cùng bài toán ghép nối nhưng theo kiểu đồng bộ: gọi <code>read()</code> là kéo dữ liệu qua cả chuỗi, còn gọi <code>write()</code> là đẩy dữ liệu qua cả chuỗi ngay trên luồng hiện tại.</div>

<h3>2. Đệm (Buffering) và đo chênh lệch thật ở tầng syscall</h3>
<p>Nhìn lại phần 3 ở output trên: đọc 1 MB từng byte một đã gọi xuống luồng gốc <strong>1.048.577 lần</strong> (1.048.576 byte cộng 1 lần gặp EOF trả về <code>-1</code>). Chỉ cần bọc thêm <code>BufferedInputStream</code> mặc định, số lần gọi tụt xuống còn <strong>129 lần</strong> (<code>1.048.576 / 8.192 = 128</code> lần nạp đầy đệm cộng 1 lần EOF). Khi luồng gốc là <code>FileInputStream</code> hay <code>FileOutputStream</code>, mỗi lời gọi không đệm đều phải vượt ranh giới từ user space (không gian người dùng của JVM) sang kernel space (không gian nhân HĐH) thông qua một system call — lời gọi hệ thống <code>read()</code>/<code>write()</code>.</p>
<p>Liên tưởng đời thường: khuân 2.000 viên gạch từ xe tải vào công trình mà mỗi chuyến chỉ cầm đúng 1 viên nghĩa là bạn phải đi qua cổng bảo vệ và ký sổ 2.000 lần. Chỉ cần dùng xe rùa chở 80 viên mỗi chuyến, số lần qua cổng giảm xuống còn 25 — dù tổng số gạch y hệt nhau.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Không đệm</span><span class="lz-t">1 byte = 1 syscall</span><span class="lz-d"><code>FileOutputStream.write(b)</code> gọi hàm native JNI <code>writeBytes</code> → lời gọi hệ thống <code>write()</code> → chuyển ngữ cảnh user/kernel cho <em>từng byte một</em>.</span></div>
<div class="lz-step"><span class="lz-k">Có Buffered* (8 KB)</span><span class="lz-t">Gom trên Java heap</span><span class="lz-d"><code>BufferedOutputStream</code> chép byte vào mảng <code>byte[8192]</code> trong RAM ở tốc độ bộ nhớ, chỉ gọi 1 syscall khi mảng đầy (hoặc khi gọi <code>flush()</code>).</span></div>
<div class="lz-step"><span class="lz-k">Mảng byte[65536] / transferTo</span><span class="lz-t">Truyền cả khối lớn</span><span class="lz-d">Đưa thẳng mảng 64 KB vào một lệnh native <code>readBytes</code>/<code>writeBytes</code> duy nhất, bỏ luôn chi phí gọi hàm Java và kiểm tra khoá ở từng byte.</span></div>
</div>

<p><strong>Bên trong <code>BufferedInputStream</code> của JDK 21:</strong> chạy <code>javap -constants -p java.io.BufferedInputStream</code> (trích từ <code>00b-javap-constants.txt</code>):</p>
<div class="out">public class java.io.BufferedInputStream extends java.io.FilterInputStream {
  private static final int DEFAULT_BUFFER_SIZE = 8192;
  private static final byte[] EMPTY;
…
  private final jdk.internal.misc.InternalLock lock;
  private final int initialSize;
  protected volatile byte[] buf;
  protected int count;
  protected int pos;
…
  private void fill() throws java.io.IOException;
…
  public long transferTo(java.io.OutputStream) throws java.io.IOException;
}</div>
<p>Ba chi tiết đáng tiền từ mã nguồn JDK 21 khi đi phỏng vấn mức 3–4 năm:</p>
<ul>
<li><code>DEFAULT_BUFFER_SIZE = 8192</code> (8 KB) là cỡ mảng đệm mặc định; khi đọc/ghi tuần tự tệp lớn, bạn có thể truyền cỡ lớn hơn (như <code>65536</code> — 64 KB).</li>
<li>Mảng <code>buf</code> khởi tạo lười từ <code>EMPTY</code> ở lần đọc thật đầu tiên — nếu bạn chỉ gọi <code>transferTo()</code> mà chưa từng gọi <code>read()</code> trước đó, JDK 21 không cần cấp phát mảng đệm trung gian.</li>
<li>JDK 21 đã thay khoá <code>synchronized</code> cũ bằng <code>jdk.internal.misc.InternalLock lock</code> (cho các thể hiện <code>BufferedInputStream</code> không bị kế thừa ghi đè) để lời gọi đọc chặn không ghim (pin) virtual thread trên JDK 21 (chi tiết cơ chế ghim xem ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</li>
</ul>

<p>Giờ hãy đo thời gian ghi và đọc thật trên đĩa với tệp 2 MB trong <code>02-do-dem-buffering.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-do-dem-buffering.java — Đo chênh lệch ghi/đọc đĩa 2 MB: không đệm vs 8 KB vs mảng 64 KB vs transferTo</span>
import java.io.*;
import java.nio.file.*;

class DoDemBuffering {
    static final int KICH_THUOC = 2 * 1024 * 1024; <span class="tok-comment">// 2 MB</span>

    public static void main(String[] args) throws Exception {
        Path thuMucTam = Files.createTempDirectory("jvc-5-2-buf-");
        Path tep1 = thuMucTam.resolve("khong-dem.bin");
        Path tep2 = thuMucTam.resolve("co-dem-8k.bin");
        Path tep3 = thuMucTam.resolve("mang-64k.bin");

        byte[] khoi64K = new byte[64 * 1024];
        for (int i = 0; i &lt; khoi64K.length; i++) khoi64K[i] = (byte) (i &amp; 0xFF);

        try {
            System.out.println("Kich thuoc tep thu nghiem: " + (KICH_THUOC / (1024 * 1024)) + " MB (" + KICH_THUOC + " byte)");

            <span class="tok-comment">// --- GHI ---</span>
            long t0 = System.nanoTime();
            try (OutputStream out = new FileOutputStream(tep1.toFile())) {
                for (int i = 0; i &lt; KICH_THUOC; i++) {
                    out.write(i &amp; 0xFF); <span class="tok-comment">// mỗi lần write(int) = 1 syscall write()</span>
                }
            }
            long ghiKhongDemUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            try (OutputStream out = new BufferedOutputStream(new FileOutputStream(tep2.toFile()), 8192)) {
                for (int i = 0; i &lt; KICH_THUOC; i++) {
                    out.write(i &amp; 0xFF); <span class="tok-comment">// gom 8192 byte trong RAM rồi mới gọi syscall</span>
                }
            }
            long ghiCoDem8KUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            try (OutputStream out = new FileOutputStream(tep3.toFile())) {
                int conLai = KICH_THUOC;
                while (conLai &gt; 0) {
                    int n = Math.min(conLai, khoi64K.length);
                    out.write(khoi64K, 0, n);
                    conLai -= n;
                }
            }
            long ghiMang64KUs = (System.nanoTime() - t0) / 1_000;

            System.out.println("=== GHI TEP 2 MB ===");
            System.out.printf("  FileOutputStream.write(int) khong dem : %7.2f ms%n", ghiKhongDemUs / 1000.0);
            System.out.printf("  BufferedOutputStream (8 KB)           : %7.2f ms%n", ghiCoDem8KUs / 1000.0);
            System.out.printf("  FileOutputStream.write(byte[65536])   : %7.2f ms%n", ghiMang64KUs / 1000.0);

            <span class="tok-comment">// --- ĐỌC ---</span>
            long tongA = 0;
            t0 = System.nanoTime();
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                int b;
                while ((b = in.read()) != -1) tongA += b;
            }
            long docKhongDemUs = (System.nanoTime() - t0) / 1_000;

            long tongB = 0;
            t0 = System.nanoTime();
            try (InputStream in = new BufferedInputStream(new FileInputStream(tep2.toFile()), 8192)) {
                int b;
                while ((b = in.read()) != -1) tongB += b;
            }
            long docCoDem8KUs = (System.nanoTime() - t0) / 1_000;

            long tongC = 0;
            byte[] buf64K = new byte[64 * 1024];
            t0 = System.nanoTime();
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                int n;
                while ((n = in.read(buf64K)) != -1) {
                    for (int i = 0; i &lt; n; i++) tongC += (buf64K[i] &amp; 0xFF);
                }
            }
            long docMang64KUs = (System.nanoTime() - t0) / 1_000;

            t0 = System.nanoTime();
            long daChuyen;
            try (InputStream in = new FileInputStream(tep2.toFile())) {
                daChuyen = in.transferTo(OutputStream.nullOutputStream());
            }
            long docTransferToUs = (System.nanoTime() - t0) / 1_000;

            System.out.println("=== DOC TEP 2 MB ===");
            System.out.printf("  FileInputStream.read() khong dem      : %7.2f ms (tong=%d)%n", docKhongDemUs / 1000.0, tongA);
            System.out.printf("  BufferedInputStream (8 KB)            : %7.2f ms (tong=%d)%n", docCoDem8KUs / 1000.0, tongB);
            System.out.printf("  FileInputStream.read(byte[65536])     : %7.2f ms (tong=%d)%n", docMang64KUs / 1000.0, tongC);
            System.out.printf("  InputStream.transferTo(nullOut)       : %7.2f ms (bytes=%d)%n", docTransferToUs / 1000.0, daChuyen);
        } finally {
            Files.deleteIfExists(tep1);
            Files.deleteIfExists(tep2);
            Files.deleteIfExists(tep3);
            Files.deleteIfExists(thuMucTam);
        }
    }
}</code></pre>
<p>Một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — hai lần chạy kiểm chứng thêm cho ghi 6.108,81 / 34,25 / 0,76 ms và 5.988,56 / 34,16 / 0,86 ms; đọc 1.391,43 / 36,73 / 8,08 / 0,61 ms và 1.083,38 / 32,93 / 7,69 / 1,00 ms; để đo chuẩn xác bằng JMH xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>):</p>
<div class="out">Kich thuoc tep thu nghiem: 2 MB (2097152 byte)
=== GHI TEP 2 MB ===
  FileOutputStream.write(int) khong dem : 5150.23 ms
  BufferedOutputStream (8 KB)           :   35.07 ms
  FileOutputStream.write(byte[65536])   :    0.85 ms
=== DOC TEP 2 MB ===
  FileInputStream.read() khong dem      : 1082.61 ms (tong=267386880)
  BufferedInputStream (8 KB)            :   33.59 ms (tong=267386880)
  FileInputStream.read(byte[65536])     :    7.00 ms (tong=267386880)
  InputStream.transferTo(nullOut)       :    1.54 ms (bytes=2097152)</div>

<p>Hãy đọc các con số này như một minh hoạ ở mức <strong>bậc độ lớn (order of magnitude)</strong>, không phải benchmark vi mô chuẩn: toàn bộ phép đo chạy trong cùng một tiến trình không có warm-up JVM, các lượt đọc chạy trên tệp vừa ghi xong vẫn còn nóng trong <strong>page cache</strong> của HĐH (không phải đọc lạnh tách biệt từ đĩa vật lý), và con số ~5 giây cho ghi không đệm phản ánh chi phí syscall đặc thù của macOS arm64 (trên Linux thường khác khá nhiều tuỳ nhân, filesystem và các cơ chế giảm thiểu lỗ hổng CPU). Tuy vậy, khoảng cách vẫn rất rõ: ghi 2 MB không đệm phát sinh 2.097.152 syscall (hơn 5 giây ở máy này), còn bọc <code>BufferedOutputStream</code> 8 KB rút xuống ~35 ms (nhanh hơn khoảng hai bậc độ lớn). Truyền thẳng mảng 64 KB xuống <code>FileOutputStream.write(byte[])</code> đạt 0,85 ms ở lần chạy này — nhiều khả năng vì ngoài việc giảm syscall xuống 32 lần, nó còn tránh được 2 triệu lời gọi phương thức Java và kiểm tra khoá từng byte (muốn tách chính xác từng nguyên nhân phải dùng JMH kèm profiler). Lưu ý thêm rằng dòng <code>InputStream.transferTo(OutputStream.nullOutputStream())</code> (1,54 ms) ghi vào đích rỗng (không thực hiện syscall ghi hay cộng tổng byte), nên <strong>không cùng mặt bằng so sánh</strong> với các dòng đọc phía trên; nó được đặt ở đây chủ yếu để giới thiệu API sao chép luồng gọn sạch từ Java 9 thay cho vòng lặp <code>while ((n = in.read(buf)) != -1)</code> viết tay.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>flush()</code> KHÔNG có nghĩa dữ liệu đã nằm chắc trên ổ SSD vật lý!</strong> <code>bos.flush()</code> chỉ đẩy byte từ mảng trên Java heap sang <strong>page cache (bộ đệm trang)</strong> của hệ điều hành trong RAM. Nếu máy chủ mất điện 10 ms sau đó, dữ liệu vẫn có thể bốc hơi. Với nhật ký giao dịch (WAL) hay ảnh chụp bền vững (như tầng lưu đĩa của CTCache), bạn còn phải ép nhân HĐH đẩy xuống ổ đĩa qua <code>FileOutputStream.getFD().sync()</code> hoặc <code>FileChannel.force(true)</code> — xem sâu ở tầng HĐH tại <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">OS — 9.3 write() chưa phải đã lên đĩa: đệm, fsync và rename nguyên tử</a>.</p></div>

<h3>3. Bảng mã (Charset) và JEP 400 — UTF-8 mặc định từ Java 18</h3>
<p>Máy tính chỉ lưu được các dãy byte. <strong>Charset (bảng mã ký tự)</strong> là cuốn từ điển quy ước điểm mã Unicode (như chữ <code>ở</code> = <code>U+1EDF</code> hay ký hiệu <code>₫</code> = <code>U+20AB</code>) đổi thành những byte nào. Trong UTF-8, chữ cái ASCII chiếm 1 byte, chữ Latin có dấu chiếm 2 byte, chữ tiếng Việt có hai dấu chồng như <code>ở</code> hay <code>ộ</code> chiếm 3 byte, còn emoji chiếm 4 byte.</p>
<p>Liên tưởng đời thường: hai đồng nghiệp truyền giấy mật mã cho nhau. An viết bằng cuốn mật mã A (UTF-8), trong đó ba byte (<code>E1 BB 9F</code>) đi liền nhau mới là chữ <code>ở</code>. Bình lại mở cuốn mật mã B (<strong>Windows-1252</strong>) đọc từng byte một thành ba chữ châu Âu rời rạc, kết quả ra <code>á»Ÿ</code>. (Còn với <strong>ISO-8859-1</strong> dùng ở Lần 2 bên dưới, các byte trong dải <code>0x80</code>–<code>0x9F</code> như <code>0x9F</code> là ký tự điều khiển C1 vô hình chứ không phải chữ in được, nên terminal hay trình duyệt hiển thị thành khoảng trống hoặc ô vuông thiếu ký tự dạng <code>Phá» HÃ  Ná»i</code> thay vì chữ <code>Ÿ</code>.) Chẳng ai báo lỗi — văn bản âm thầm biến thành chữ rác (<strong>mojibake — lỗi vỡ chữ do lệch bảng mã</strong>).</p>
<p>Trước Java 18, hàng loạt API I/O cổ điển (<code>FileReader</code>, <code>FileWriter</code>, <code>InputStreamReader(in)</code>, <code>String.getBytes()</code>, <code>new String(bytes)</code>) dùng <code>Charset.defaultCharset()</code> lấy theo locale (ngôn ngữ vùng) của hệ điều hành: UTF-8 trên macOS và đa số máy chủ Linux, nhưng lại là Windows-1252 trên Windows, và có khi là US-ASCII trong container Linux tối giản chưa đặt biến môi trường <code>LANG</code>! Thế là sinh ra lỗi kinh điển: "trên MacBook của em chạy ngon, lên máy Windows khách hàng hoặc lên Docker thì tên khách hàng tiếng Việt vỡ sạch".</p>
<p>JDK giải quyết dứt điểm qua ba mốc nối tiếp nhau: <strong><code>native.encoding</code> (JDK 17)</strong> lưu giữ bảng mã gốc của HĐH; <strong>JEP 400 (JDK 18)</strong> đổi mặc định của <code>file.encoding</code> và <code>Charset.defaultCharset()</code> thành <strong>UTF-8</strong> trên cả Windows, macOS và Linux bất kể locale của máy; và <strong><code>stdout.encoding</code> / <code>stderr.encoding</code> (JDK 19)</strong> chuẩn hoá bảng mã cho <code>System.out</code> và <code>System.err</code> để console vẫn hiển thị khớp terminal của HĐH.</p>

<table>
<thead>
<tr><th>API / Thuộc tính</th><th>Trước Java 18 (JDK 8 / 11 / 17)</th><th>Từ Java 18+ (JEP 400, gồm JDK 21)</th></tr>
</thead>
<tbody>
<tr><td><code>Charset.defaultCharset()</code></td><td>Phụ thuộc HĐH/locale (Windows-1252 trên Windows, UTF-8 trên macOS/Linux)</td><td>Mặc định <code>UTF-8</code> (giá trị <code>-Dfile.encoding</code> được hỗ trợ chính thức là <code>UTF-8</code> và <code>COMPAT</code>; giá trị khác là không xác định)</td></tr>
<tr><td><code>new FileReader(file)</code> / <code>new FileWriter(file)</code></td><td>Dùng bảng mã mặc định của HĐH (bản nhận tham số <code>Charset</code> mới có từ Java 11)</td><td>Mặc định <code>UTF-8</code> — vẫn nên truyền tường minh <code>StandardCharsets.UTF_8</code> cho rõ ý và chạy được trên JDK 8–17</td></tr>
<tr><td><code>Files.readString(path)</code> / <code>Files.writeString(path, s)</code> (Java 11+)</td><td><strong>Luôn là UTF-8</strong> ngay cả trên JDK 11 và 17</td><td><strong>Luôn là UTF-8</strong></td></tr>
<tr><td><code>Files.readAllLines(path)</code> / <code>Files.lines(path)</code></td><td><strong>Luôn là UTF-8</strong> từ Java 8</td><td><strong>Luôn là UTF-8</strong></td></tr>
<tr><td><code>new String(bytes)</code> / <code>str.getBytes()</code></td><td>Dùng mặc định HĐH (và âm thầm thay byte sai bằng <code>U+FFFD</code>)</td><td>Mặc định <code>UTF-8</code> (vẫn âm thầm thay byte sai bằng <code>U+FFFD</code>!)</td></tr>
</tbody>
</table>

<p>Chạy <code>03-bang-ma-jep400.java</code> hai lần: một lần với mặc định JDK 21, và một lần ép <code>-Dfile.encoding=ISO-8859-1</code> để giả lập môi trường cũ không mặc định UTF-8:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bang-ma-jep400.java — JEP 400 (UTF-8 mặc định từ Java 18) và CharsetDecoder nghiêm ngặt</span>
import java.io.*;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.*;
import java.nio.file.*;
import java.util.HexFormat;

class BangMaJep400 {
    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Thuoc tinh bang ma cua JVM hien tai ===");
        System.out.println("  Charset.defaultCharset() : " + Charset.defaultCharset());
        System.out.println("  file.encoding            : " + System.getProperty("file.encoding"));
        System.out.println("  native.encoding          : " + System.getProperty("native.encoding"));
        System.out.println("  stdout.encoding          : " + System.getProperty("stdout.encoding"));

        <span class="tok-comment">// Dùng Unicode escape để chuỗi literal không bị ảnh hưởng bởi bảng mã khi biên dịch nguồn</span>
        String goc = "Ph&#92;u1edf H&#92;u00e0 N&#92;u1ed9i &#92;u2014 50.000&#92;u20ab"; <span class="tok-comment">// "Phở Hà Nội — 50.000₫"</span>
        Path tepUtf8 = Files.createTempFile("jvc-5-2-utf8-", ".txt");
        try {
            <span class="tok-comment">// Files.writeString mặc định dùng UTF-8 bất kể Charset.defaultCharset() là gì</span>
            Files.writeString(tepUtf8, goc);
            byte[] raw = Files.readAllBytes(tepUtf8);
            System.out.println("  Chuoi goc                : " + goc + " (length=" + goc.length() + " char, UTF-8=" + raw.length + " byte)");

            <span class="tok-comment">// FileReader(File) không truyền Charset sẽ dùng Charset.defaultCharset()</span>
            String docBangFileReader;
            try (BufferedReader br = new BufferedReader(new FileReader(tepUtf8.toFile()))) {
                docBangFileReader = br.readLine();
            }
            <span class="tok-comment">// Files.readString(Path) luôn mặc định UTF-8 (từ Java 11)</span>
            String docBangFilesApi = Files.readString(tepUtf8);

            System.out.println("=== 2) So sanh FileReader(khong charset) vs Files.readString() ===");
            System.out.println("  FileReader (mac dinh)    : " + docBangFileReader + " | khop=" + goc.equals(docBangFileReader));
            System.out.println("  Files.readString()       : " + docBangFilesApi + " | khop=" + goc.equals(docBangFilesApi));

            System.out.println("=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===");
            <span class="tok-comment">// 0xFF 0xC3 không phải dãy byte UTF-8 hợp lệ</span>
            byte[] byteHong = new byte[] { 'O', 'K', ':', (byte) 0xFF, (byte) 0xC3, '!' };
            System.out.println("  Byte tho                 : " + HexFormat.ofDelimiter(" ").formatHex(byteHong));
            String amThamThay = new String(byteHong, StandardCharsets.UTF_8);
            System.out.println("  new String(..., UTF_8)   : " + amThamThay + " (thay am tham bang U+FFFD)");

            CharsetDecoder decoderNghiem = StandardCharsets.UTF_8.newDecoder()
                    .onMalformedInput(CodingErrorAction.REPORT)
                    .onUnmappableCharacter(CodingErrorAction.REPORT);
            try {
                CharBuffer cb = decoderNghiem.decode(ByteBuffer.wrap(byteHong));
                System.out.println("  Decoder REPORT           : " + cb);
            } catch (CharacterCodingException e) {
                System.out.println("  Decoder REPORT nem loi   : " + e.getClass().getSimpleName() + ": " + e.getMessage());
            }
        } finally {
            Files.deleteIfExists(tepUtf8);
        }
    }
}</code></pre>
<p>Lần 1 — mặc định JDK 21 (<code>java 03-bang-ma-jep400.java</code>):</p>
<div class="out">=== 1) Thuoc tinh bang ma cua JVM hien tai ===
  Charset.defaultCharset() : UTF-8
  file.encoding            : UTF-8
  native.encoding          : UTF-8
  stdout.encoding          : UTF-8
  Chuoi goc                : Phở Hà Nội — 50.000₫ (length=20 char, UTF-8=29 byte)
=== 2) So sanh FileReader(khong charset) vs Files.readString() ===
  FileReader (mac dinh)    : Phở Hà Nội — 50.000₫ | khop=true
  Files.readString()       : Phở Hà Nội — 50.000₫ | khop=true
=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===
  Byte tho                 : 4f 4b 3a ff c3 21
  new String(..., UTF_8)   : OK:��! (thay am tham bang U+FFFD)
  Decoder REPORT nem loi   : MalformedInputException: Input length = 1</div>
<p>Lần 2 — giả lập môi trường cũ mặc định ISO-8859-1 (<code>java -Dfile.encoding=ISO-8859-1 03-bang-ma-jep400.java</code>). Lưu ý: <code>ISO-8859-1</code> là giá trị ghi đè không được hỗ trợ chính thức nhưng vẫn còn có hiệu lực trong JDK 21 — ta chỉ dùng ở đây để mô phỏng môi trường cũ; theo JEP 400, hai giá trị chính thức duy nhất cho <code>-Dfile.encoding</code> là <code>COMPAT</code> và <code>UTF-8</code>:</p>
<div class="out">=== 1) Thuoc tinh bang ma cua JVM hien tai ===
  Charset.defaultCharset() : ISO-8859-1
  file.encoding            : ISO-8859-1
  native.encoding          : UTF-8
  stdout.encoding          : UTF-8
  Chuoi goc                : Phở Hà Nội — 50.000₫ (length=20 char, UTF-8=29 byte)
=== 2) So sanh FileReader(khong charset) vs Files.readString() ===
  FileReader (mac dinh)    : Phá» HÃ  Ná»i â 50.000â« | khop=false
  Files.readString()       : Phở Hà Nội — 50.000₫ | khop=true
=== 3) Phat hien byte hong bang CharsetDecoder (REPORT vs REPLACE) ===
  Byte tho                 : 4f 4b 3a ff c3 21
  new String(..., UTF_8)   : OK:��! (thay am tham bang U+FFFD)
  Decoder REPORT nem loi   : MalformedInputException: Input length = 1</div>

<p>Để ý cả phần 3: ngay cả khi bạn truyền tường minh <code>StandardCharsets.UTF_8</code> vào <code>new String(bytes, UTF_8)</code>, các byte hỏng vẫn bị <strong>thay âm thầm</strong> thành ký tự thay thế <code>U+FFFD</code> (<code>�</code>). Khi nhập tệp CSV tài chính hay phân tích gói tin giao thức mà dữ liệu hỏng âm thầm là không thể chấp nhận, hãy tạo <code>CharsetDecoder</code> với <code>CodingErrorAction.REPORT</code> (có thể truyền thẳng vào <code>new InputStreamReader(in, decoder)</code>) để đầu vào sai nổ ngay <code>MalformedInputException</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng có JEP 400 rồi thì khỏi cần truyền <code>StandardCharsets.UTF_8</code>.</strong> Rất nhiều hệ thống doanh nghiệp vẫn chạy JDK 8, 11 hoặc 17, hoặc bật <code>-Dfile.encoding=COMPAT</code> để tương thích hệ thống cũ. Hơn nữa, viết <code>new String(bytes)</code> không ghi bảng mã khiến người review PR không biết bạn cố ý dùng UTF-8 hay lỡ quên. Luôn truyền hằng <code>StandardCharsets.UTF_8</code> tường minh (dùng hằng <code>Charset</code> thay cho chuỗi <code>"UTF-8"</code> để khỏi phải bắt checked exception <code>UnsupportedEncodingException</code> và tránh tra cứu tên lúc chạy).</p></div>

<h3>4. NIO.2: Path và Files API thay thế java.io.File</h3>
<p>Lớp <code>java.io.File</code> có từ Java 1.0 (1996) mang nhiều thiết kế lỗi thời dễ gây bug khó lần trên backend: <code>file.delete()</code> chỉ trả về <code>false</code> im lìm mà không nói do tệp không tồn tại, đang bị khoá, là thư mục không rỗng hay thiếu quyền; <code>renameTo()</code> có nguyên tử hay không lại tuỳ hệ điều hành; nó không hiểu symbolic link (liên kết tượng trưng) hay quyền POSIX; và liệt kê thư mục lớn đổ hết vào một mảng <code>File[]</code> trên RAM.</p>
<p>Từ Java 7 có <strong>NIO.2</strong> (<code>java.nio.file.Path</code> và <code>java.nio.file.Files</code>), và Java 11 bổ sung các hàm gọn đẹp như <code>Path.of()</code>, <code>Files.readString()</code>, <code>Files.writeString()</code>. Hãy hình dung <code>Path</code> chỉ là một tấm nhãn địa chỉ bất biến (chưa hề chạm đĩa hay HĐH cho tới khi đưa vào <code>Files</code>), còn <code>Files</code> là hộp đồ nghề thực thi mọi thao tác tệp và ném ra các lớp con rõ ràng của <code>IOException</code> (<code>NoSuchFileException</code>, <code>AccessDeniedException</code>, <code>FileAlreadyExistsException</code>, <code>DirectoryNotEmptyException</code>).</p>

<table>
<thead>
<tr><th>Thao tác</th><th><code>java.io.File</code> cũ</th><th>NIO.2 hiện đại (<code>Path</code> &amp; <code>Files</code>)</th></tr>
</thead>
<tbody>
<tr><td>Xoá tệp</td><td><code>file.delete()</code> → trả <code>false</code> không rõ lý do</td><td><code>Files.delete(path)</code> → ném <code>NoSuchFileException</code> / <code>AccessDeniedException</code> (hoặc <code>deleteIfExists</code>)</td></tr>
<tr><td>Đổi tên / thay thế nguyên tử</td><td><code>file.renameTo(dest)</code> → trả <code>boolean</code>, tuỳ HĐH</td><td><code>Files.move(tmp, dst, ATOMIC_MOVE, REPLACE_EXISTING)</code> → ném <code>AtomicMoveNotSupportedException</code> nếu không hỗ trợ</td></tr>
<tr><td>Đọc tệp log lớn</td><td>Tự viết vòng <code>BufferedReader</code></td><td><code>try (Stream&lt;String&gt; s = Files.lines(path))</code> → đọc lười từng dòng, tốn RAM hằng số</td></tr>
<tr><td>Tránh tranh chấp ghi đè</td><td><code>if (!file.exists()) ...</code> (lỗi race condition TOCTOU!)</td><td><code>Files.writeString(path, s, StandardOpenOption.CREATE_NEW)</code> → kiểm tra và tạo nguyên tử ở nhân HĐH</td></tr>
</tbody>
</table>

<p><strong>Góc kẻ xấu — tấn công Path Traversal (duyệt vượt thư mục <code>../../etc/passwd</code>):</strong> Mỗi khi backend Spring Boot hay Express nhận tên tệp từ tham số URL hoặc form upload (như <code>GET /files?name=...</code>) rồi ghép thẳng vào thư mục upload, kẻ tấn công chỉ cần gửi <code>../../etc/passwd</code> hoặc <code>a/../../.env</code> để nhảy ra ngoài thư mục cho phép và đọc trộm bí mật hoặc ghi đè tệp hệ thống. Đừng kiểm tra kiểu chắp vá bằng <code>if (name.contains(".."))</code> (rất dễ lọt với ký tự phân cách khác nhau). Cách chuẩn là chuẩn hoá thư mục gốc và đường dẫn đích bằng <code>normalize()</code> rồi kiểm tra <code>dich.startsWith(gocChuan)</code> (trên production có symlink thì kiểm thêm <code>toRealPath()</code>).</p>

<p><strong>Nếu máy chủ sập giữa chừng lúc đang ghi snapshot thì sao?</strong> Nếu CTCache ghi đè thẳng lên <code>ctcache.snapshot</code> và mất điện ở 50%, bản cũ đã bị xoá còn bản mới bị cụt giữa chừng. Mẫu chuẩn ngoài đời là <strong>ghi tệp tạm + fsync + đổi tên nguyên tử (write-temp + fsync + atomic rename)</strong>: tạo tệp tạm trong <em>cùng thư mục</em> (để chắc chắn cùng một phân vùng/filesystem), ghi đầy đủ byte, gọi <code>FileChannel.open(tepTam, WRITE).force(true)</code> để ép dữ liệu và metadata xuống ổ đĩa vật lý, rồi mới gọi <code>Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code>. Nhớ phân biệt rõ: <code>ATOMIC_MOVE</code> đảm bảo <strong>tính nguyên tử (atomicity)</strong> (tiến trình đọc đồng thời chỉ thấy bản cũ trọn vẹn hoặc bản mới trọn vẹn), <strong>không đảm bảo độ bền sau mất điện (durability)</strong> — nếu thiếu <code>force(true)</code> trên tệp tạm trước khi đổi tên, mất điện đột ngột vẫn có thể để lại tệp rỗng hoặc cụt trên một số filesystem, và để bản thân thao tác đổi tên bền vững sau sập điện còn cần fsync cả thư mục cha trên hệ thống POSIX.</p>

<p>Chạy <code>04-path-va-files.java</code> để kiểm chứng đủ năm mẫu NIO.2:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-path-va-files.java — NIO.2 Path, chặn Path Traversal, ghi nguyên tử + fsync, Files.lines() lười</span>
import java.io.IOException;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

class PathVaFiles {

    static Path giaiQuyetAnToan(Path thuMucGoc, String tenTepNguoiDung) {
        Path gocChuan = thuMucGoc.toAbsolutePath().normalize();
        Path dich = gocChuan.resolve(tenTepNguoiDung).normalize();
        if (!dich.startsWith(gocChuan)) {
            throw new SecurityException("Chan Path Traversal: '" + tenTepNguoiDung + "' thoat khoi " + gocChuan.getFileName());
        }
        return dich;
    }

    static void ghiNguyenTu(Path dich, String noiDung) throws IOException {
        Path thuMuc = dich.getParent();
        <span class="tok-comment">// Tạo tệp tạm trong CÙNG thư mục để đảm bảo cùng filesystem -&gt; ATOMIC_MOVE thành công</span>
        Path tepTam = Files.createTempFile(thuMuc, ".tmp-", ".part");
        try {
            Files.writeString(tepTam, noiDung, StandardCharsets.UTF_8,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING);
            <span class="tok-comment">// Ép dữ liệu và metadata của tệp tạm xuống đĩa vật lý (fsync) trước khi đổi tên nguyên tử</span>
            try (FileChannel ch = FileChannel.open(tepTam, StandardOpenOption.WRITE)) {
                ch.force(true);
            }
            Files.move(tepTam, dich, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            Files.deleteIfExists(tepTam);
            throw e;
        }
    }

    public static void main(String[] args) throws Exception {
        Path thuMuc = Files.createTempDirectory("jvc-5-2-nio2-");
        try {
            System.out.println("=== 1) Path: resolve, normalize, relativize ===");
            Path goc = Path.of("/var/app/uploads");
            Path duongDan = goc.resolve("2026/../2026/avatar.png").normalize();
            System.out.println("  normalize()  : " + duongDan);
            System.out.println("  relativize() : " + goc.relativize(duongDan));

            System.out.println("=== 2) Chan tan cong Path Traversal ===");
            for (String dauVao : List.of("reports/q4.csv", "../../etc/passwd", "a/../../secret.env")) {
                try {
                    Path hopLe = giaiQuyetAnToan(thuMuc, dauVao);
                    System.out.println("  [CHO PHEP] " + dauVao + " -&gt; " + thuMuc.relativize(hopLe));
                } catch (SecurityException e) {
                    System.out.println("  [TU CHOI ] " + e.getMessage());
                }
            }

            System.out.println("=== 3) Ghi nguyen tu (write-temp + ATOMIC_MOVE) &amp; CREATE_NEW ===");
            Path snapshot = thuMuc.resolve("ctcache.snapshot");
            ghiNguyenTu(snapshot, "key1=100&#92;nkey2=200&#92;nkey3=300&#92;nkey4=400&#92;nkey5=500&#92;n");
            System.out.println("  Da ghi nguyen tu (" + Files.size(snapshot) + " byte), ton tai=" + Files.exists(snapshot));

            try {
                <span class="tok-comment">// CREATE_NEW thất bại nguyên tử nếu tệp đã tồn tại -&gt; tránh hai luồng ghi đè nhau</span>
                Files.writeString(snapshot, "ghi de", StandardOpenOption.CREATE_NEW);
            } catch (FileAlreadyExistsException e) {
                System.out.println("  CREATE_NEW chan ghi de: " + e.getClass().getSimpleName());
            }

            System.out.println("=== 4) Files.lines() luoi — PHAI boc trong try-with-resources ===");
            try (Stream&lt;String&gt; dong = Files.lines(snapshot, StandardCharsets.UTF_8)) {
                List&lt;String&gt; baDongDau = dong.filter(s -&gt; !s.isBlank()).limit(3).toList();
                System.out.println("  Chi doc 3 dong dau: " + baDongDau);
            }

            System.out.println("=== 5) java.io.File vs java.nio.file.Files khi xoa tep khong ton tai ===");
            Path khongTonTai = thuMuc.resolve("ma-ao.txt");
            boolean kqFile = khongTonTai.toFile().delete();
            System.out.println("  File.delete() tra ve : " + kqFile + " (khong noi ro vi sao that bai)");
            try {
                Files.delete(khongTonTai);
            } catch (NoSuchFileException e) {
                System.out.println("  Files.delete() nem   : " + e.getClass().getSimpleName() + " (ro nguyen nhan)");
            }
        } finally {
            try (Stream&lt;Path&gt; walk = Files.walk(thuMuc)) {
                for (Path p : walk.sorted((a, b) -&gt; b.compareTo(a)).toList()) {
                    Files.deleteIfExists(p);
                }
            }
        }
    }
}</code></pre>
<div class="out">=== 1) Path: resolve, normalize, relativize ===
  normalize()  : /var/app/uploads/2026/avatar.png
  relativize() : 2026/avatar.png
=== 2) Chan tan cong Path Traversal ===
  [CHO PHEP] reports/q4.csv -&gt; reports/q4.csv
  [TU CHOI ] Chan Path Traversal: '../../etc/passwd' thoat khoi jvc-5-2-nio2-85117548142164662
  [TU CHOI ] Chan Path Traversal: 'a/../../secret.env' thoat khoi jvc-5-2-nio2-85117548142164662
=== 3) Ghi nguyen tu (write-temp + ATOMIC_MOVE) &amp; CREATE_NEW ===
  Da ghi nguyen tu (45 byte), ton tai=true
  CREATE_NEW chan ghi de: FileAlreadyExistsException
=== 4) Files.lines() luoi — PHAI boc trong try-with-resources ===
  Chi doc 3 dong dau: [key1=100, key2=200, key3=300]
=== 5) java.io.File vs java.nio.file.Files khi xoa tep khong ton tai ===
  File.delete() tra ve : false (khong noi ro vi sao that bai)
  Files.delete() nem   : NoSuchFileException (ro nguyen nhan)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bọc <code>try-with-resources</code> quanh <code>Files.lines()</code>, <code>Files.walk()</code> hoặc <code>Files.list()</code> làm rò rỉ file descriptor tới khi dịch vụ sập vì <code>Too many open files</code> (<code>EMFILE</code>)!</strong> Khác với <code>List.stream()</code> chỉ chạy trên RAM, các <code>Stream</code> do <code>Files.*</code> trả về nắm giữ trực tiếp tay cầm tệp/thư mục của HĐH bên dưới. Một API Spring Boot gọi trần <code>Files.lines(p).limit(10).toList()</code> không đóng sẽ tích tụ file descriptor tới khi chạm trần <code>ulimit -n</code> và từ chối luôn cả kết nối HTTP mới (xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-5-mang-fd">OS — 2.5 Cổng và file descriptor: EMFILE</a>). Ngược lại, tuyệt đối không gọi <code>Files.readAllLines()</code> hay <code>Files.readAllBytes()</code> lên tệp log nhiều GB — nó nạp toàn bộ tệp vào heap và làm nổ <code>OutOfMemoryError: Java heap space</code>. Còn với <code>ByteBuffer</code>, <code>FileChannel</code>, tệp ánh xạ bộ nhớ (mmap) và máy chủ <code>Selector</code> không chặn, ta sẽ đi sâu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>.</p></div>

<h3>5. Java Serialization từ bên trong và hiểm hoạ chuỗi gadget</h3>
<p>Cơ chế tuần tự hoá (serialization) sẵn có của Java (<code>java.io.Serializable</code>, <code>ObjectOutputStream</code>, <code>ObjectInputStream</code>) cho phép JVM biến cả một đồ thị đối tượng thành mảng byte rồi dựng lại sau. Soi <code>java.io.ObjectStreamConstants</code> bằng <code>javap -constants -p</code> (trích từ <code>00b-javap-constants.txt</code>):</p>
<div class="out">public interface java.io.ObjectStreamConstants {
  public static final short STREAM_MAGIC = -21267;
  public static final short STREAM_VERSION = 5;
…</div>
<p>Số 16-bit có dấu <code>-21267</code> viết sang hệ thập lục phân chính là <code>0xACED</code>, còn phiên bản <code>5</code> là <code>0x0005</code>. Mọi luồng dữ liệu Java serialization đều mở đầu bằng 4 byte nhận diện <strong><code>AC ED 00 05</code></strong> (khi mã hoá Base64 sẽ bắt đầu bằng chuỗi <code>rO0AB</code> — dấu hiệu mà các chuyên gia bảo mật luôn tìm kiếm trong HTTP cookie, giá trị Redis hay hàng đợi tin nhắn!). Sau 4 byte đó là mô tả tên lớp, <code>serialVersionUID</code>, danh sách trường và giá trị nhị phân của từng trường.</p>
<p>Vì sao Java serialization lại mang tiếng xấu dai dẳng trong cộng đồng kỹ sư Java lâu năm và bảo mật? Vì bốn điểm yếu tận gốc kiến trúc:</p>
<ol>
<li><strong>Là một "constructor tàng hình" bỏ qua mọi kiểm tra hợp lệ:</strong> khi giải tuần tự (deserialize) một lớp <code>Serializable</code> thông thường, JVM cấp phát bộ nhớ trực tiếp và điền giá trị từ luồng byte mà <em>không hề gọi constructor của lớp đó</em> (nó chỉ chạy constructor không tham số của lớp cha KHÔNG <code>Serializable</code> đầu tiên). Kẻ xấu chỉ cần sửa 4 byte trong luồng nhị phân là tạo ra được một đối tượng vi phạm mọi bất biến trong constructor (như số dư tài khoản âm)!</li>
<li><strong>Phiên bản mong manh qua <code>serialVersionUID</code>:</strong> nếu quên khai báo cố định <code>private static final long serialVersionUID</code>, JVM sẽ tự băm từ các trường, phương thức và từ khoá của lớp. Chỉ thêm một hàm phụ là mã băm đổi, làm toàn bộ dữ liệu cũ không đọc lại được và văng <code>InvalidClassException</code>.</li>
<li><strong>Trường <code>transient</code> và phá vỡ Singleton:</strong> trường gắn <code>transient</code> không được ghi ra luồng và khi đọc lại sẽ về giá trị mặc định (<code>null</code>/<code>0</code>/<code>false</code>). Tệ hơn, giải tuần tự một lớp Singleton tạo ra <em>thể hiện thứ hai</em> trừ khi lớp cài thêm <code>readResolve()</code> (lý do Singleton bằng <code>enum</code> được ưu tiên — xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</li>
<li><strong><code>record</code> (Java 16+) vá lỗ hổng bỏ qua constructor:</strong> khác với lớp thường, khi giải tuần tự một <code>record</code>, JVM <em>bắt buộc</em> gọi canonical constructor (hàm tạo chính tắc) với các thành phần vừa đọc, nên mọi lệnh kiểm tra bất biến đều chạy đầy đủ!</li>
</ol>

<p>Chứng minh tận mắt cả bốn sự thật trên — kèm cách dùng <code>readObject()</code> tuỳ biến để giữ bất biến và tái hiện thật <code>InvalidClassException</code> khi lệch <code>serialVersionUID</code> — trong <code>05-serialization-ben-trong.java</code>. Để ý hàm <code>suaIntTrongStream</code> ở bước 3: luồng Java serialization là các byte thô không mã hoá và trường <code>int</code> được lưu theo dạng 4 byte big-endian (<code>1000</code> = <code>00 00 03 E8</code>), nên chỉ cần tìm 4 byte đó rồi ghi đè thành <code>-99</code> (<code>FF FF FF 9D</code>) là mô phỏng đúng cảnh kẻ tấn công sửa cookie/payload để ép <code>soDu = -99</code> mà không có constructor nào chạy:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-serialization-ben-trong.java — 4 byte AC ED 00 05, bỏ qua constructor, sửa byte, record, custom readObject và lệch UID</span>
import java.io.*;
import java.util.HexFormat;

class SerializationBenTrong {

    static class ChaKhongSerializable {
        final String nguonCha;
        ChaKhongSerializable() {
            this.nguonCha = "constructor-cha-da-chay";
            System.out.println("  [ChaKhongSerializable] constructor khong tham so chay!");
        }
    }

    static class TaiKhoan extends ChaKhongSerializable implements Serializable {
        private static final long serialVersionUID = 1L;
        final String ten;
        final int soDu;
        transient String maBiMat;

        TaiKhoan(String ten, int soDu, String maBiMat) {
            System.out.println("  [TaiKhoan] constructor chay!");
            if (soDu &lt; 0) throw new IllegalArgumentException("So du khong duoc am!");
            this.ten = ten;
            this.soDu = soDu;
            this.maBiMat = maBiMat;
        }
    }

    record TaiKhoanRecord(String ten, int soDu) implements Serializable {
        TaiKhoanRecord {
            System.out.println("  [TaiKhoanRecord] canonical constructor chay (soDu=" + soDu + ")");
            if (soDu &lt; 0) throw new IllegalArgumentException("Record chan so du am!");
        }
    }

    static class TaiKhoanBaoVe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String ten;
        final int soDu;

        TaiKhoanBaoVe(String ten, int soDu) {
            if (soDu &lt; 0) throw new IllegalArgumentException("So du khong duoc am!");
            this.ten = ten;
            this.soDu = soDu;
        }

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            if (soDu &lt; 0) {
                throw new InvalidObjectException("readObject chan so du am: " + soDu);
            }
        }
    }

    static byte[] ghiRaMang(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    static Object docTuMang(byte[] data) throws Exception {
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(data))) {
            return ois.readObject();
        }
    }

    <span class="tok-comment">// Thay 4 byte của một số int big-endian ngay trong luồng nhị phân (0x000003E8 = 1000 -&gt; 0xFFFFFF9D = -99)</span>
    static byte[] suaIntTrongStream(byte[] goc, int cu, int moi) {
        byte[] banSao = goc.clone();
        byte[] bCu = { (byte)(cu &gt;&gt;&gt; 24), (byte)(cu &gt;&gt;&gt; 16), (byte)(cu &gt;&gt;&gt; 8), (byte) cu };
        byte[] bMoi = { (byte)(moi &gt;&gt;&gt; 24), (byte)(moi &gt;&gt;&gt; 16), (byte)(moi &gt;&gt;&gt; 8), (byte) moi };
        for (int i = 0; i &lt;= banSao.length - 4; i++) {
            if (banSao[i] == bCu[0] &amp;&amp; banSao[i+1] == bCu[1] &amp;&amp; banSao[i+2] == bCu[2] &amp;&amp; banSao[i+3] == bCu[3]) {
                System.arraycopy(bMoi, 0, banSao, i, 4);
                break;
            }
        }
        return banSao;
    }

    <span class="tok-comment">// Thay 8 byte của một số long big-endian (vd: serialVersionUID 1L -&gt; 2L) ngay trong luồng</span>
    static byte[] suaLongTrongStream(byte[] goc, long cu, long moi) {
        byte[] banSao = goc.clone();
        byte[] bCu = new byte[8];
        byte[] bMoi = new byte[8];
        for (int k = 0; k &lt; 8; k++) {
            bCu[k] = (byte) (cu &gt;&gt;&gt; (56 - 8 * k));
            bMoi[k] = (byte) (moi &gt;&gt;&gt; (56 - 8 * k));
        }
        for (int i = 0; i &lt;= banSao.length - 8; i++) {
            boolean khop = true;
            for (int k = 0; k &lt; 8; k++) {
                if (banSao[i + k] != bCu[k]) { khop = false; break; }
            }
            if (khop) {
                System.arraycopy(bMoi, 0, banSao, i, 8);
                break;
            }
        }
        return banSao;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) Serialize TaiKhoan va soi 16 byte dau (magic AC ED 00 05) ===");
        TaiKhoan tk = new TaiKhoan("cuong", 1000, "OTP-999999");
        byte[] bytes = ghiRaMang(tk);
        System.out.println("  Tong kich thuoc : " + bytes.length + " byte");
        System.out.println("  16 byte dau     : " + HexFormat.ofDelimiter(" ").withUpperCase().formatHex(bytes, 0, 16));
        System.out.println("  serialVersionUID: " + ObjectStreamClass.lookup(TaiKhoan.class).getSerialVersionUID());

        System.out.println("=== 2) Deserialize lop thuong: constructor TaiKhoan KHONG chay, transient -&gt; null ===");
        TaiKhoan tkDoc = (TaiKhoan) docTuMang(bytes);
        System.out.println("  ten=" + tkDoc.ten + ", soDu=" + tkDoc.soDu + ", maBiMat=" + tkDoc.maBiMat + ", cha=" + tkDoc.nguonCha);

        System.out.println("=== 3) Sua byte 1000 -&gt; -99 trong stream: lop thuong LOT bat bien! ===");
        byte[] bytesBiSua = suaIntTrongStream(bytes, 1000, -99);
        TaiKhoan tkGianLan = (TaiKhoan) docTuMang(bytesBiSua);
        System.out.println("  Lop thuong chap nhan soDu=" + tkGianLan.soDu + " (BO QUA kiem tra trong constructor!)");

        System.out.println("=== 4) Cung chieu sua byte voi record (Java 16+): canonical constructor CHAN ngay ===");
        TaiKhoanRecord rec = new TaiKhoanRecord("cuong", 1000);
        byte[] recBytes = ghiRaMang(rec);
        byte[] recBiSua = suaIntTrongStream(recBytes, 1000, -99);
        try {
            docTuMang(recBiSua);
        } catch (InvalidObjectException e) {
            System.out.println("  Record chan thanh cong: " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  Cause                 : " + e.getCause());
        }

        System.out.println("=== 5) Lop thuong bao ve bat bien bang custom readObject() ===");
        byte[] baoVeBytes = ghiRaMang(new TaiKhoanBaoVe("cuong", 1000));
        byte[] baoVeBiSua = suaIntTrongStream(baoVeBytes, 1000, -99);
        try {
            docTuMang(baoVeBiSua);
        } catch (InvalidObjectException e) {
            System.out.println("  Custom readObject chan: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("=== 6) Lech serialVersionUID (stream=2 vs lop=1): nem InvalidClassException ===");
        byte[] lechUid = suaLongTrongStream(bytes, 1L, 2L);
        try {
            docTuMang(lechUid);
        } catch (InvalidClassException e) {
            System.out.println("  Lech UID nem loi      : " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Serialize TaiKhoan va soi 16 byte dau (magic AC ED 00 05) ===
  [ChaKhongSerializable] constructor khong tham so chay!
  [TaiKhoan] constructor chay!
  Tong kich thuoc : 97 byte
  16 byte dau     : AC ED 00 05 73 72 00 1E 53 65 72 69 61 6C 69 7A
  serialVersionUID: 1
=== 2) Deserialize lop thuong: constructor TaiKhoan KHONG chay, transient -&gt; null ===
  [ChaKhongSerializable] constructor khong tham so chay!
  ten=cuong, soDu=1000, maBiMat=null, cha=constructor-cha-da-chay
=== 3) Sua byte 1000 -&gt; -99 trong stream: lop thuong LOT bat bien! ===
  [ChaKhongSerializable] constructor khong tham so chay!
  Lop thuong chap nhan soDu=-99 (BO QUA kiem tra trong constructor!)
=== 4) Cung chieu sua byte voi record (Java 16+): canonical constructor CHAN ngay ===
  [TaiKhoanRecord] canonical constructor chay (soDu=1000)
  [TaiKhoanRecord] canonical constructor chay (soDu=-99)
  Record chan thanh cong: InvalidObjectException: Record chan so du am!
  Cause                 : java.lang.IllegalArgumentException: Record chan so du am!
=== 5) Lop thuong bao ve bat bien bang custom readObject() ===
  Custom readObject chan: InvalidObjectException: readObject chan so du am: -99
=== 6) Lech serialVersionUID (stream=2 vs lop=1): nem InvalidClassException ===
  Lech UID nem loi      : InvalidClassException: SerializationBenTrong$TaiKhoan; local class incompatible: stream classdesc serialVersionUID = 2, local class serialVersionUID = 1</div>

<p><strong>Các móc tuỳ biến &amp; phòng thủ serialization hay bị hỏi phỏng vấn</strong> khi một lớp vẫn phải giữ Java serialization cũ:</p>
<ul>
<li><strong>Tuỳ biến <code>writeObject</code> / <code>readObject</code>:</strong> khai báo <code>private void readObject(ObjectInputStream in)</code>, gọi <code>in.defaultReadObject()</code>, sao chép phòng thủ các trường có thể thay đổi (như <code>Date</code> hay mảng), rồi kiểm tra mọi bất biến và ném <code>InvalidObjectException</code> nếu sai (như lớp <code>TaiKhoanBaoVe</code> ở Bước 5 trên). Đi kèm <code>private void writeObject(ObjectOutputStream out)</code> khi cần tự quy định dữ liệu ghi ra luồng.</li>
<li><strong><code>writeReplace()</code> và <code>readResolve()</code> (Serialization Proxy &amp; bảo vệ Singleton):</strong> <code>writeReplace()</code> đổi đối tượng sắp ghi sang một đối tượng proxy gọn nhẹ trước khi tuần tự hoá; <code>readResolve()</code> đổi đối tượng vừa đọc thành thể hiện chuẩn trước khi trả về — giúp giữ nguyên Singleton (trả <code>INSTANCE</code>) hoặc dựng lại lớp ngoài qua constructor công khai theo mẫu <strong>Serialization Proxy</strong> để trạng thái sai không bao giờ lọt qua.</li>
<li><strong><code>Externalizable</code>:</strong> mở rộng <code>Serializable</code> bằng hai phương thức <code>writeExternal(ObjectOutput)</code> và <code>readExternal(ObjectInput)</code>. Khác với <code>Serializable</code>, nó bắt buộc có constructor không tham số <code>public</code> và giao toàn quyền đọc/ghi từng byte cho lập trình viên thay vì dùng reflection mặc định.</li>
<li><strong><code>ObjectInputStream.resolveClass(ObjectStreamClass desc)</code>:</strong> kỹ thuật phòng thủ kinh điển trước JEP 290 — kế thừa <code>ObjectInputStream</code> và ghi đè <code>resolveClass</code> để kiểm tra <code>desc.getName()</code> theo danh sách cho phép rồi ném <code>InvalidClassException</code> trước khi nạp lớp. Từ JDK 9+, ưu tiên dùng <code>ObjectInputFilter</code> (Mục 6) vì nó chặn thêm cả độ sâu, số tham chiếu, cỡ mảng và tổng byte.</li>
</ul>

<p><strong>Và đây mới là hiểm hoạ chí mạng — chuỗi gadget (gadget chain) gây RCE (Remote Code Execution — thực thi mã từ xa) ngay trong <code>readObject()</code>:</strong></p>
<p>Liên tưởng đời thường: hãy tưởng tượng nhân viên hải quan nhận mỗi kiện hàng kín gửi tới cảng, mở hộp ra rồi <em>tự động cắm mọi thiết bị bên trong vào ổ điện và bấm nút nguồn</em> trước cả khi kiểm tra xem hộp đó có đúng là thùng sách bạn đặt mua hay không. Dù một giây sau nhân viên hét lên "Ủa đây đâu phải sách!" (<code>ClassCastException</code>), quả bom hẹn giờ bên trong đã kịp kích nổ mất rồi.</p>
<p>Khi mã của bạn chạy <code>(PhienHopLe) ois.readObject()</code>, <code>ObjectInputStream</code> đọc tên lớp <em>từ chính mảng byte của kẻ tấn công</em>, khởi tạo <strong>bất kỳ lớp <code>Serializable</code> nào đang có mặt trên classpath</strong> (bao gồm hàng trăm thư viện bên thứ ba trong Maven/Gradle!), rồi tự động gọi các hàm callback như <code>readObject()</code>, <code>readResolve()</code>, <code>hashCode()</code>, <code>equals()</code> để dựng lại bảng băm và đồ thị đối tượng. Một <strong>chuỗi gadget (gadget chain)</strong> móc nối các lớp thư viện tưởng chừng vô hại lại với nhau: một <em>gadget mở đầu</em> (như <code>HashMap</code> hay lớp nội bộ <code>AnnotationInvocationHandler</code> của JDK — lớp hiện thực Java annotation qua một <strong>dynamic proxy</strong>, tức đối tượng sinh lúc chạy chặn mọi lời gọi phương thức qua <code>invoke()</code>) truyền điều khiển qua các gadget cầu nối tới <strong>sink gadget (gadget đích)</strong> — mắt xích cuối trực tiếp thực hiện hành vi nguy hiểm như gọi reflection hoặc chạy lệnh HĐH — đạt được <strong>RCE (thực thi mã tuỳ ý từ xa trên máy chủ nạn nhân)</strong> <em>trước khi</em> <code>readObject()</code> trả về và trước khi phép ép kiểu kịp chạy. Điểm đáng sợ nhất: ứng dụng nạn nhân không hề cần <code>import</code> hay gọi một dòng nào của lớp gadget đó — chỉ cần tệp JAR chứa nó nằm sẵn trên classpath (kể cả phụ thuộc bắc cầu trong Maven/Gradle) là đủ để <code>ObjectInputStream</code> tự nạp và kích hoạt nó.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mảng byte không đáng tin đi vào (<code>AC ED 00 05 ...</code>)</div><div class="lz-nsub">Một HTTP cookie, giá trị cache, lời gọi RMI hoặc tin nhắn hàng đợi mang theo chuỗi byte do kẻ tấn công chế tạo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gadget mở đầu chạy trong <code>readObject()</code></div><div class="lz-nsub"><code>ObjectInputStream</code> đọc mô tả lớp trong payload (như <code>HashMap</code> hay <code>AnnotationInvocationHandler</code>) và gọi <code>readObject()</code> của nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Các gadget cầu nối móc xích callback</div><div class="lz-nsub">Quá trình băm lại khoá hoặc gọi dynamic proxy kích hoạt <code>hashCode()</code> / <code>equals()</code> / <code>invoke()</code> lên các đối tượng thư viện lồng bên trong đang có sẵn trên classpath.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gadget đích (sink gadget) thực thi trước khi ép kiểu</div><div class="lz-nsub">Mắt xích cuối dùng reflection chạy lệnh hệ thống (RCE). Chỉ <em>sau đó</em> phép ép kiểu <code>(PhienHopLe)</code> mới ném <code>ClassCastException</code> — quá muộn.</div></div></div>
</div>

<p>Ví dụ cụ thể — chuỗi gadget Apache Commons Collections (2015) nổ theo từng bước như sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1: Mở đầu</span><span class="lz-t"><code>HashMap.readObject()</code></span><span class="lz-d">Dựng lại bảng băm bằng cách gọi <code>hash(key)</code> trên từng khoá do kẻ tấn công nhồi vào luồng byte.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2: Cầu nối</span><span class="lz-t"><code>hashCode()</code> / <code>equals()</code></span><span class="lz-d">Quá trình tra khoá (hoặc dynamic proxy <code>AnnotationInvocationHandler.invoke()</code>) gọi vào <code>LazyMap</code> / <code>TiedMapEntry</code> uỷ quyền cho một <code>Transformer</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3: Reflection</span><span class="lz-t"><code>InvokerTransformer</code></span><span class="lz-d"><code>ChainedTransformer</code> chạy <code>InvokerTransformer.transform()</code>, dùng reflection (<code>Method.invoke</code>) gọi bất kỳ phương thức nào được ghi trong payload.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4: Đích (RCE)</span><span class="lz-t"><code>Runtime.exec()</code></span><span class="lz-d">Chuỗi reflection lấy <code>Runtime.getRuntime()</code> rồi gọi <code>exec(...)</code> — thực thi mã từ xa trọn vẹn dù ứng dụng nạn nhân không viết một dòng code nào dùng Commons Collections.</span></div>
</div>

<div class="callout danger"><p><strong>Sự cố thực tế — chuỗi gadget Apache Commons Collections (2015):</strong> Năm 2015, hai nhà nghiên cứu bảo mật Chris Frohoff và Gabriel Lawrence công bố chuỗi gadget hoàn chỉnh lợi dụng chính các lớp trong thư viện cực phổ biến Apache Commons Collections (như <code>InvokerTransformer</code> ghép với các lớp proxy/map có sẵn trong JDK). Vì rất nhiều máy chủ ứng dụng Java, điểm cuối RMI và framework doanh nghiệp giải tuần tự dữ liệu không tin cậy trong khi classpath có sẵn Commons Collections, làn sóng lỗ hổng thực thi mã từ xa nghiêm trọng đã quét qua hàng loạt hệ thống Java lớn. Để nhìn rộng hơn sang XML/YAML và các ngôn ngữ khác, xem thêm <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Web Security — 6.3 Phân tích nguy hiểm: XML, YAML, deserialize</a>.</p></div>

<p>Chưa hết, kể cả khi classpath không có gadget RCE nào, kẻ xấu vẫn đánh sập dịch vụ bằng <strong>bom giải tuần tự (deserialization bomb)</strong>: một payload chỉ vài KB chứa các <code>HashSet</code> lồng sâu hoặc khai báo mảng dài hàng trăm triệu phần tử, khiến <code>readObject()</code> đốt 100% CPU hoặc cạn sạch RAM heap.</p>

<h3>6. Bộ lọc Deserialization: JEP 290 (JDK 9) và JEP 415 (JDK 17)</h3>
<p><strong>Nguyên tắc số 1 của Java hiện đại:</strong> tuyệt đối không giải tuần tự dữ liệu không tin cậy bằng <code>ObjectInputStream</code>. Hãy dùng định dạng chỉ chứa dữ liệu có lược đồ rõ ràng — JSON (Jackson đã tắt polymorphic default typing), Protocol Buffers, Avro, hoặc khung nhị phân tự định nghĩa tường minh (đọc từng trường độ dài-giá trị bằng <code>DataInputStream</code> / <code>ByteBuffer</code>) cho dự án như CTCache.</p>
<p><strong>Nguyên tắc số 2:</strong> khi phải bảo trì hệ thống Java cũ (RMI, JMS, phiên HTTP clustering, cache đời cũ) bắt buộc dùng <code>ObjectInputStream</code>, hãy khoá chặt nó bằng <strong><code>ObjectInputFilter</code> (bộ lọc đầu vào đối tượng)</strong>:</p>
<ul>
<li><strong>JEP 290 (JDK 9 — Filter Incoming Serialization Data):</strong> cho phép <code>ObjectInputStream</code> kiểm tra từng tên lớp, độ sâu đồ thị, số tham chiếu, độ dài mảng và tổng số byte <em>trước khi</em> khởi tạo đối tượng hay gọi <code>readObject()</code>. Luôn dùng mô hình <strong>allowlist (danh sách cho phép) kết thúc bằng <code>;!*</code></strong> (từ chối mọi lớp không nằm trong danh sách) kèm hạn mức tài nguyên (<code>maxdepth</code>, <code>maxrefs</code>, <code>maxarray</code>, <code>maxbytes</code>). Danh sách cấm (denylist) luôn thua vì chuỗi gadget mới liên tục được phát hiện.</li>
<li><strong>JEP 415 (JDK 17 — Context-Specific Deserialization Filters):</strong> vá một kẽ hở tinh vi của JEP 290. Ở JEP 290, gọi <code>ois.setObjectInputFilter(...)</code> trên một luồng sẽ <em>thay thế hoàn toàn</em> bộ lọc toàn cục của JVM, nên chỉ cần một thư viện bất cẩn đặt bộ lọc lỏng hơn là chính sách bảo mật chung bị vô hiệu hoá. JEP 415 bổ sung <code>ObjectInputFilter.Config.setSerialFilterFactory(...)</code>, <code>ObjectInputFilter.merge(f1, f2)</code> và <code>ObjectInputFilter.rejectUndecidedClass(f)</code> để ứng dụng luôn gộp chính sách toàn cục vào mọi luồng. Theo Javadoc của <code>setSerialFilterFactory</code>, factory chỉ được đặt <strong>tối đa một lần</strong> và <strong>chỉ trước khi bất kỳ <code>ObjectInputStream</code> nào được tạo</strong>: gọi lại lần hai HOẶC gọi sau khi đã có <code>ObjectInputStream</code> đều ném <code>IllegalStateException</code>.</li>
</ul>

<p><strong>Cách bộ lọc toàn cục, bộ lọc từng luồng và factory phối hợp với nhau:</strong></p>
<ul>
<li><strong>Cấu hình toàn tiến trình lúc khởi động JVM:</strong> truyền <code>-Djdk.serialFilter="..."</code> (hoặc đặt trong <code>conf/security/java.security</code> / gọi <code>ObjectInputFilter.Config.setSerialFilter(...)</code> một lần) cho bộ lọc tĩnh toàn JVM, và truyền <code>-Djdk.serialFilterFactory=com.example.MyFilterFactory</code> (một lớp <code>public</code> cài <code>BinaryOperator&lt;ObjectInputFilter&gt;</code> có constructor không tham số <code>public</code>) cho factory toàn JVM. Lưu ý: gọi <code>System.setProperty("jdk.serialFilter", ...)</code> lúc chạy <em>không có tác dụng</em> vì cả hai thuộc tính chỉ được đọc một lần khi khởi tạo lớp <code>Config</code>.</li>
<li><strong>Thứ tự tham chiếu:</strong> (1) Khi khởi tạo <code>new ObjectInputStream(...)</code>, JDK gọi filter factory toàn JVM với <code>(null, Config.getSerialFilter())</code> để lấy bộ lọc ban đầu cho luồng. (2) Khi mã gọi <code>ois.setObjectInputFilter(streamFilter)</code>, JDK gọi lại factory với <code>(currentFilter, streamFilter)</code>. (3) Với factory mặc định có sẵn, <code>streamFilter</code> thay thế bộ lọc tĩnh toàn JVM; nhưng một khi đã cài factory tuỳ biến theo JEP 415, bộ lọc trên từng luồng <strong>không</strong> thay thế được bộ lọc toàn cục — factory quyết định việc gộp và áp đặt cả hai.</li>
<li><strong>Bộ lọc viết bằng mã ngoài chuỗi mẫu:</strong> bạn có thể cài trực tiếp <code>ObjectInputFilter</code> qua <code>checkInput(ObjectInputFilter.FilterInfo info)</code> (đọc <code>info.serialClass()</code>, <code>info.depth()</code>, <code>info.arrayLength()</code>, <code>info.references()</code>, <code>info.streamBytes()</code>), hoặc ghép bộ lọc theo vị từ bằng <code>ObjectInputFilter.allowFilter(pred, otherStatus)</code> và <code>ObjectInputFilter.rejectFilter(pred, otherStatus)</code> (ví dụ <code>ObjectInputFilter.rejectFilter(c -&gt; c.getPackageName().startsWith("org.apache.commons"), Status.UNDECIDED)</code>).</li>
</ul>

<p>Chạy <code>06-gadget-va-bo-loc.java</code> để tận mắt thấy gadget giả lập an toàn kích hoạt <em>trước</em> khi ép kiểu khi thiếu bộ lọc, rồi bị bộ lọc allowlist JEP 290 chặn đứng (kèm chặn cả mảng quá cỡ):</p>
<pre><code class="language-java"><span class="tok-comment">// 06-gadget-va-bo-loc.java — Mô phỏng chuỗi gadget an toàn + bộ lọc allowlist JEP 290</span>
import java.io.*;

class GadgetVaBoLoc {

    static boolean gadgetDaChay = false;

    static class PhienHopLe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String userId;
        final String role;

        PhienHopLe(String userId, String role) {
            this.userId = userId;
            this.role = role;
        }
    }

    <span class="tok-comment">// Mô phỏng an toàn một lớp "gadget" vô tình có mặt trên classpath:</span>
    <span class="tok-comment">// chỉ cần readObject() chạy là hành vi ngoài ý muốn đã kích hoạt trước cả khi ép kiểu!</span>
    static class GadgetMoPhong implements Serializable {
        private static final long serialVersionUID = 1L;
        final String lenhGiaLap;

        GadgetMoPhong(String lenhGiaLap) {
            this.lenhGiaLap = lenhGiaLap;
        }

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            gadgetDaChay = true;
            System.out.println("  [!!! GADGET KICH HOAT TRONG readObject() !!!] payload = " + lenhGiaLap);
        }
    }

    static byte[] dongGoi(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        byte[] payloadHopLe = dongGoi(new PhienHopLe("u-1024", "STUDENT"));
        byte[] payloadTanCong = dongGoi(new GadgetMoPhong("mo-phong-RCE-khong-chay-lenh-OS"));
        byte[] payloadMangLon = dongGoi(new byte[5000]);

        System.out.println("=== 1) KHONG co bo loc: gadget chay TRUOC ca khi ep kieu (PhienHopLe) ===");
        gadgetDaChay = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadTanCong))) {
            PhienHopLe phien = (PhienHopLe) ois.readObject(); <span class="tok-comment">// quá muộn — readObject() đã chạy xong!</span>
            System.out.println("  Nhan phien: " + phien.userId);
        } catch (ClassCastException e) {
            System.out.println("  Bat duoc ClassCastException: " + e.getMessage());
            System.out.println("  Nhung gadgetDaChay = " + gadgetDaChay + " (DA QUA MUON!)");
        }

        System.out.println("=== 2) CO bo loc allowlist (JEP 290): chan truoc khi goi readObject ===");
        String mauBoLoc = "maxdepth=2;maxrefs=20;maxarray=100;maxbytes=2048;"
                + PhienHopLe.class.getName() + ";!*";
        ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(mauBoLoc);

        <span class="tok-comment">// 2a) Lớp nằm trong allowlist -&gt; ALLOWED</span>
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadHopLe))) {
            ois.setObjectInputFilter(boLoc);
            PhienHopLe phien = (PhienHopLe) ois.readObject();
            System.out.println("  [HOP LE]   Doc thanh cong: userId=" + phien.userId + ", role=" + phien.role);
        }

        <span class="tok-comment">// 2b) Gadget ngoài allowlist -&gt; REJECTED trước khi readObject() chạy</span>
        gadgetDaChay = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadTanCong))) {
            ois.setObjectInputFilter(boLoc);
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [BI CHAN]  " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("  Kiem tra gadgetDaChay = " + gadgetDaChay + " (AN TOAN!)");
        }

        <span class="tok-comment">// 2c) Mảng vượt maxarray=100 -&gt; bị chặn trước khi cấp phát RAM</span>
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(payloadMangLon))) {
            ois.setObjectInputFilter(boLoc);
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [MANG LON] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) KHONG co bo loc: gadget chay TRUOC ca khi ep kieu (PhienHopLe) ===
  [!!! GADGET KICH HOAT TRONG readObject() !!!] payload = mo-phong-RCE-khong-chay-lenh-OS
  Bat duoc ClassCastException: class GadgetVaBoLoc$GadgetMoPhong cannot be cast to class GadgetVaBoLoc$PhienHopLe (GadgetVaBoLoc$GadgetMoPhong and GadgetVaBoLoc$PhienHopLe are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @22a637e7)
  Nhung gadgetDaChay = true (DA QUA MUON!)
=== 2) CO bo loc allowlist (JEP 290): chan truoc khi goi readObject ===
  [HOP LE]   Doc thanh cong: userId=u-1024, role=STUDENT
  [BI CHAN]  InvalidClassException: filter status: REJECTED
  Kiem tra gadgetDaChay = false (AN TOAN!)
  [MANG LON] InvalidClassException: filter status: REJECTED</div>

<p>Tiếp theo chạy <code>06b-jep415-factory.java</code> để xem filter factory của JEP 415 hoạt động thực tế. Trước khi đọc mã, hãy lần theo lambda <code>(hienTai, boLocMoi) -&gt; ...</code>:</p>
<ul>
<li><strong>Khi nào lambda factory được gọi:</strong> lần đầu ngay bên trong <code>new ObjectInputStream(...)</code> (lúc này <code>hienTai</code> là <code>null</code>, còn <code>boLocMoi</code> là bộ lọc tĩnh toàn JVM — ở demo này là <code>null</code>), và gọi lại mỗi khi <code>ois.setObjectInputFilter(f)</code> chạy (lúc này <code>hienTai</code> là bộ lọc hiện tại của luồng, còn <code>boLocMoi</code> là <code>f</code>).</li>
<li><strong><code>ObjectInputFilter.merge(boLocMoi, chinhSachToanCuc)</code> làm gì:</strong> chạy cả hai bộ lọc và trả <code>REJECTED</code> nếu <em>một trong hai</em> từ chối; trả <code>ALLOWED</code> nếu không bên nào từ chối và ít nhất một bên cho phép; ngược lại trả <code>UNDECIDED</code>.</li>
<li><strong><code>rejectUndecidedClass(...)</code> làm gì:</strong> mặc định Java deserialization vẫn cho qua những lớp nhận kết quả <code>UNDECIDED</code>; bọc bộ lọc đã gộp trong <code>rejectUndecidedClass(...)</code> biến mọi lớp chưa quyết định thành <code>REJECTED</code> để ép chặt quy tắc chỉ cho phép allowlist.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// 06b-jep415-factory.java — JEP 415 (JDK 17+): Context-Specific Deserialization Filter Factory</span>
import java.io.*;

class Jep415FactoryDemo {

    static class PhienHopLe implements Serializable {
        private static final long serialVersionUID = 1L;
        final String userId;
        PhienHopLe(String userId) { this.userId = userId; }
    }

    static class GadgetCam implements Serializable {
        private static final long serialVersionUID = 1L;
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            System.out.println("  [!!! GADGET CHAY !!!]");
        }
    }

    static byte[] dongGoi(Object obj) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        return baos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        <span class="tok-comment">// JEP 415: PHẢI cài đặt factory TRƯỚC KHI khởi tạo bất kỳ ObjectInputStream nào</span>
        ObjectInputFilter chinhSachToanCuc = ObjectInputFilter.Config.createFilter(
                "maxdepth=3;maxarray=50;!" + GadgetCam.class.getName());

        ObjectInputFilter.Config.setSerialFilterFactory((hienTai, boLocMoi) -&gt; {
            if (boLocMoi == null) {
                return ObjectInputFilter.rejectUndecidedClass(chinhSachToanCuc);
            }
            <span class="tok-comment">// Luôn gộp bộ lọc mới với chinhSachToanCuc: luồng riêng không thể gỡ lệnh cấm toàn cục</span>
            return ObjectInputFilter.rejectUndecidedClass(
                    ObjectInputFilter.merge(boLocMoi, chinhSachToanCuc));
        });

        byte[] hopLe = dongGoi(new PhienHopLe("cuong-2026"));
        byte[] biCam = dongGoi(new GadgetCam());

        System.out.println("=== 1) Stream chi cho phep PhienHopLe -&gt; thanh cong ===");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(hopLe))) {
            ois.setObjectInputFilter(ObjectInputFilter.allowFilter(
                    c -&gt; c == PhienHopLe.class, ObjectInputFilter.Status.UNDECIDED));
            PhienHopLe p = (PhienHopLe) ois.readObject();
            System.out.println("  [HOP LE] Doc duoc userId=" + p.userId);
        }

        System.out.println("=== 2) Mot thu vien co tinh allow GadgetCam -&gt; factory van giu lenh cam toan cuc ===");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(biCam))) {
            ois.setObjectInputFilter(ObjectInputFilter.allowFilter(
                    c -&gt; c == GadgetCam.class, ObjectInputFilter.Status.UNDECIDED));
            ois.readObject();
        } catch (InvalidClassException e) {
            System.out.println("  [FACTORY CHAN] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        System.out.println("=== 3) Co tinh doi lai factory sau khi da khoi dong -&gt; bi JDK chan ===");
        try {
            ObjectInputFilter.Config.setSerialFilterFactory((cur, next) -&gt; next);
        } catch (IllegalStateException e) {
            System.out.println("  [KHOA FACTORY] " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1) Stream chi cho phep PhienHopLe -&gt; thanh cong ===
  [HOP LE] Doc duoc userId=cuong-2026
=== 2) Mot thu vien co tinh allow GadgetCam -&gt; factory van giu lenh cam toan cuc ===
  [FACTORY CHAN] InvalidClassException: filter status: REJECTED
=== 3) Co tinh doi lai factory sau khi da khoi dong -&gt; bi JDK chan ===
  [KHOA FACTORY] IllegalStateException: Cannot replace filter factory: Jep415FactoryDemo$$Lambda/0x0000007801154410</div>
<p>Để ý ngoại lệ ở Bước 3: <code>setSerialFilterFactory</code> ném <code>IllegalStateException</code> ở đây vừa vì factory đã được cài đặt một lần rồi (như thông báo <code>Cannot replace filter factory</code> chỉ rõ), vừa vì các thể hiện <code>ObjectInputStream</code> đã được tạo ở Bước 1 và Bước 2 — chỉ cần vướng một trong hai điều kiện là bị khoá ngay.</p>

<h3>7. Ở công ty làm thế nào</h3>
<div class="note-ct">Khi đưa dịch vụ Java backend vào Docker chạy trên VPS (giống cách bạn vận hành Node.js/Express cho cuongthai.com, hoặc khi vào OJT ở công ty outsourcing), kỷ luật I/O và serialization thể hiện qua năm quy ước cụ thể của nhóm:</div>
<ul>
<li><strong>Checklist review code (soát PR):</strong> từ chối ngay vòng lặp đọc/ghi từng byte trên <code>FileInputStream</code>/<code>FileOutputStream</code> không bọc đệm; từ chối mọi lời gọi <code>Files.lines()</code> / <code>Files.walk()</code> / <code>Files.list()</code> nằm ngoài <code>try-with-resources</code>; từ chối <code>Files.readAllLines()</code> trên tệp upload hoặc tệp log không rõ dung lượng; bắt buộc ghi rõ <code>StandardCharsets.UTF_8</code>; và từ chối mọi đoạn ghép tên tệp từ input người dùng thiếu <code>normalize().startsWith(baseDir)</code>.</li>
<li><strong>Cấm Java serialization ở mọi ranh giới bên ngoài:</strong> dùng JSON (Jackson tắt polymorphic default typing) cho HTTP/Redis cache và Protocol Buffers/Avro cho RPC nội bộ tải cao. Riêng với Spring Data Redis, không bao giờ để mặc định <code>JdkSerializationRedisSerializer</code> — luôn đổi sang serializer JSON hoặc String để dữ liệu Redis đọc được bằng mắt, dùng chung được với dịch vụ Node.js/Go và miễn nhiễm chuỗi gadget.</li>
<li><strong>Cờ phòng thủ nhiều lớp cho hệ thống cũ:</strong> với dự án legacy còn chạy RMI hoặc Java serialization, bắt buộc bật <code>-Djdk.serialFilter="maxdepth=5;maxrefs=1000;maxarray=10000;com.tencongty.dto.*;!*"</code> (hoặc gắn filter factory JEP 415 qua <code>-Djdk.serialFilterFactory=...</code>) ngay lúc khởi động JVM và đẩy cảnh báo bảo mật khi có payload bị <code>REJECTED</code>.</li>
<li><strong>Ghi nguyên tử + đồng bộ đĩa cho trạng thái cục bộ:</strong> khi lưu tệp cấu hình, checkpoint job hay ảnh chụp đĩa của CTCache, luôn ghi ra tệp tạm trong cùng thư mục, đồng bộ đĩa khi cần bền vững sau mất điện, rồi đổi tên nguyên tử bằng <code>Files.move(..., ATOMIC_MOVE, REPLACE_EXISTING)</code>.</li>
<li><strong>Theo dõi số file descriptor đang mở:</strong> trên Linux/Docker, giám sát số FD mở (<code>lsof -p &lt;pid&gt; | wc -l</code> hoặc metric JVM <code>process.files.open</code> so với <code>process.files.max</code>) để phát hiện sớm luồng tệp quên đóng trước khi gặp <code>EMFILE</code>.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi (cấp độ 1–4 năm kinh nghiệm)</h3>
<p>Các câu OOP/Java nền đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Dưới đây là năm câu I/O và serialization ở mức 1–4 năm kinh nghiệm Java backend:</p>
<ol>
<li><strong>[Fresher / 1 năm] Vì sao <code>java.io</code> lại lồng nhiều lớp dài dòng như <code>new BufferedReader(new InputStreamReader(new FileInputStream(f), UTF_8))</code> thay vì làm sẵn một lớp <code>BufferedUtf8FileReader</code>?</strong><br>
<em>Câu trả lời mẫu:</em> Vì <code>java.io</code> áp dụng mẫu <strong>Decorator</strong> (ghép linh hoạt các năng lực độc lập như đệm, nén GZIP, tính băm SHA-256 lên bất kỳ luồng nào) và mẫu <strong>Adapter</strong> (<code>InputStreamReader</code> chuyển luồng byte sang luồng ký tự theo một <code>Charset</code>). Nếu dùng kế thừa để ghép N nguồn dữ liệu với M năng lực sẽ bùng nổ thành N×M lớp con; xếp chồng Decorator giữ số lớp ở mức N+M. Ngoài ra, <strong>thứ tự xếp chồng rất quan trọng</strong>: <code>BufferedOutputStream</code> đặt dưới <code>OutputStreamWriter</code> (gom các byte đã mã hoá) và <code>GZIPOutputStream</code> đặt dưới <code>BufferedOutputStream</code> (nén từng khối đã gom thay vì từng mảnh nhỏ) — điều này nối trực tiếp với bẫy <code>flush()</code> nhiều tầng.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Chuyện gì xảy ra nếu có <code>OutputStreamWriter</code> bọc ngoài <code>BufferedOutputStream</code> mà bạn chỉ gọi <code>flush()</code> trên <code>BufferedOutputStream</code>? (Dữ liệu đang nằm trong bộ đệm encoder nội bộ của <code>OutputStreamWriter</code> sẽ không được đẩy ra vì <code>flush()</code> chỉ truyền một chiều từ ngoài vào trong; luôn phải gọi <code>flush()</code>/<code>close()</code> ở luồng ngoài cùng.)<br>
<em>Lỗi trả lời hay gặp:</em> Trả lời "do API Java cũ viết dài dòng" mà không gọi tên được Decorator/Adapter, bài toán bùng nổ lớp con hay thứ tự xếp tầng.</li>

<li><strong>[1–2 năm] Vì sao bọc <code>FileInputStream</code> trong <code>BufferedInputStream</code> lại nhanh hơn hàng chục tới hàng trăm lần khi đọc từng byte, và quên <code>try-with-resources</code> với <code>Files.lines()</code> gây hậu quả gì?</strong><br>
<em>Câu trả lời mẫu:</em> Mỗi lần gọi <code>FileInputStream.read()</code> không đệm phải vượt ranh giới từ user space vào nhân HĐH qua một syscall <code>read()</code>. <code>BufferedInputStream</code> đọc sẵn 8.192 byte mỗi lần syscall vào mảng trên Java heap nên các lần đọc kế tiếp chỉ lấy từ RAM. Còn <code>Files.lines()</code> trả về một <code>Stream&lt;String&gt;</code> lười nắm giữ file descriptor thật của HĐH; quên đóng trong <code>try-with-resources</code> sẽ rò rỉ file descriptor cho tới khi GC dọn (hoặc không bao giờ dọn nếu dừng giữa chừng), dẫn tới cạn <code>ulimit -n</code> (<code>EMFILE</code>) và làm hỏng cả kết nối mạng.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Gọi <code>BufferedOutputStream.flush()</code> có đảm bảo dữ liệu sống sót nếu máy chủ mất điện ngay lập tức không? (Không — nó mới đẩy từ Java heap xuống page cache trong RAM của HĐH; muốn bền trên đĩa vật lý phải gọi thêm <code>FileDescriptor.sync()</code> hoặc <code>FileChannel.force(true)</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Tưởng <code>Files.lines()</code> giống <code>List.stream()</code> nên không cần đóng, hoặc nhầm <code>flush()</code> là ghi thẳng xuống ổ SSD vật lý.</li>

<li><strong>[1–2 năm] Java 18 (JEP 400) đã thay đổi gì về bảng mã ký tự, và vì sao chữ tiếng Việt vẫn có thể bị lỗi khi bảo trì hoặc nâng cấp dự án cũ?</strong><br>
<em>Câu trả lời mẫu:</em> Trước Java 18, <code>Charset.defaultCharset()</code> lấy theo locale của HĐH (Windows-1252 trên Windows, UTF-8 trên macOS/Linux), khiến các hàm như <code>new FileReader(file)</code> hay <code>new String(bytes)</code> sinh mojibake khi chạy khác môi trường. Để chuẩn bị, JDK 17 giới thiệu <code>native.encoding</code> giữ bảng mã gốc của HĐH; JEP 400 (JDK 18) đổi mặc định của <code>file.encoding</code> và <code>Charset.defaultCharset()</code> thành <code>UTF-8</code> trên mọi HĐH; và JDK 19 thêm <code>stdout.encoding</code> / <code>stderr.encoding</code> cho luồng console. Dự án cũ vẫn có thể lỗi nếu đang chạy JDK 8/11/17, chạy với cờ <code>-Dfile.encoding=COMPAT</code>, đọc tệp vốn được lưu bằng Windows-1252/Shift-JIS mà không chỉ định đúng bảng mã đó, hoặc dùng <code>new String(bytes, UTF_8)</code> làm thay âm thầm byte hỏng thành <code>U+FFFD</code> thay vì bắt lỗi bằng <code>CharsetDecoder</code>.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao khi ép <code>-Dfile.encoding=ISO-8859-1</code> ở demo trên, <code>FileReader</code> vỡ chữ còn <code>Files.readString()</code> vẫn giữ nguyên chữ tiếng Việt? (Vì các hàm mới trong <code>Files</code> như <code>readString</code>/<code>writeString</code>/<code>lines</code> được đặc tả mặc định thẳng <code>UTF-8</code>, không phụ thuộc <code>Charset.defaultCharset()</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Nghĩ JEP 400 tự chuyển đổi mọi tệp trên đĩa thành UTF-8, hoặc tưởng <code>new String(bytes, UTF_8)</code> tự ném ngoại lệ khi gặp byte sai.</li>

<li><strong>[2–3 năm] Vì sao Java serialization vẫn cực kỳ nguy hiểm ngay cả khi bạn ép kiểu ngay lập tức <code>(MyDto) ois.readObject()</code>, và JEP 290 cùng JEP 415 phòng thủ thế nào?</strong><br>
<em>Câu trả lời mẫu:</em> Trong quá trình chạy <code>readObject()</code>, JVM khởi tạo bất kỳ lớp <code>Serializable</code> nào có tên trong mảng byte của kẻ tấn công (miễn tồn tại trên classpath) và thực thi các callback như <code>readObject()</code>, <code>readResolve()</code>, <code>hashCode()</code>, dynamic proxy <em>trước khi</em> <code>readObject()</code> trả về và trước khi dòng ép kiểu chạy. Kẻ xấu móc nối các lớp thư viện sẵn có (chuỗi gadget, điển hình là vụ Apache Commons Collections 2015) để thực thi mã từ xa (RCE), hoặc gửi mảng/đồ thị lớn gây DoS; chưa kể lớp thường còn bỏ qua kiểm tra trong constructor trừ khi tự kiểm trong <code>readObject()</code> hoặc dùng Serialization Proxy (khác với <code>record</code> Java 16+ luôn chạy canonical constructor). Giải pháp tốt nhất là bỏ Java serialization, dùng JSON/Protobuf; nếu bất khả kháng trên hệ thống legacy thì bật <code>ObjectInputFilter</code> theo mô hình allowlist kết thúc bằng <code>;!*</code> kèm giới hạn tài nguyên (qua cờ toàn tiến trình <code>-Djdk.serialFilter</code> / <code>createFilter</code> hoặc bộ lọc viết bằng mã dùng <code>FilterInfo</code> / <code>allowFilter</code> / <code>rejectFilter</code> — JEP 290, JDK 9), và cài filter factory khoá một lần (<code>-Djdk.serialFilterFactory</code> hoặc <code>setSerialFilterFactory</code> — JEP 415, JDK 17) để bộ lọc từng luồng không thay thế được chính sách toàn cục.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao allowlist (<code>com.app.dto.*;!*</code>) an toàn hơn hẳn denylist (<code>!org.apache.commons.collections.*</code>)? (Vì classpath Spring/Maven có hàng trăm JAR; cấm các gadget cũ không bao giờ chặn được chuỗi gadget mới hoặc bom tài nguyên.)<br>
<em>Lỗi trả lời hay gặp:</em> Đáp "bọc <code>try/catch (ClassCastException)</code> là an toàn" hoặc "thêm <code>serialVersionUID</code> để chống tấn công".</li>

<li><strong>[3–4 năm] Bạn cần thiết kế hai chức năng bằng NIO.2: lưu tệp snapshot cục bộ (như của CTCache) không bị hỏng khi sập điện, và trả tệp người dùng upload từ <code>/var/data/uploads</code> một cách an toàn. Bạn viết thế nào?</strong><br>
<em>Câu trả lời mẫu:</em> Với snapshot: tạo tệp tạm trong <em>cùng thư mục</em> bằng <code>Files.createTempFile(dir, ".snap-", ".tmp")</code> (đảm bảo cùng filesystem), ghi qua luồng có đệm, gọi <code>FileChannel.open(tmp, WRITE).force(true)</code> để fsync dữ liệu và metadata xuống đĩa trước khi đổi tên, rồi thay thế bằng <code>Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code> và dọn <code>tmp</code> trong nhánh lỗi (nhớ rằng <code>ATOMIC_MOVE</code> chỉ đảm bảo tính nguyên tử chứ không đảm bảo độ bền sau mất điện — muốn bản thân phép đổi tên bền vững sau sập điện cần fsync thêm cả thư mục cha). Với phục vụ tệp upload: chuẩn hoá <code>Path base = Path.of("/var/data/uploads").toAbsolutePath().normalize()</code>, gọi <code>normalize()</code> trên đường dẫn đích rồi chặn nếu <code>!target.startsWith(base)</code> (kiểm thêm <code>toRealPath()</code> chống thoát qua symlink), lưu tệp bằng tên UUID do server sinh thay vì tin tên gốc, và stream trả về theo từng khối nhỏ thay vì gọi <code>Files.readAllBytes()</code> nạp hết vào RAM.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao tệp tạm phải nằm trong <em>cùng thư mục</em> với tệp đích thay vì đặt ở <code>/tmp</code>? (Vì trên Linux/Docker, <code>/tmp</code> thường là một phân vùng/tmpfs khác; gọi <code>ATOMIC_MOVE</code> xuyên hai filesystem khác nhau sẽ thất bại với <code>AtomicMoveNotSupportedException</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Ghi đè thẳng lên tệp đích bằng <code>Files.writeString()</code> (sập giữa chừng mất sạch dữ liệu), nhầm <code>ATOMIC_MOVE</code> là đã đủ độ bền <code>fsync</code>, hoặc chỉ kiểm Path Traversal bằng <code>!filename.contains("..")</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-decorator-luong.java</code>, sau đó đổi kích thước đệm của <code>BufferedInputStream</code> ở phần 3 sang <strong>64 KB</strong> (<code>65536</code>). Kiểm tra xem số lần gọi <code>DemGoiInputStream</code> trên 1 MB dữ liệu giảm từ 129 xuống còn đúng bao nhiêu (kỳ vọng: 17 lần).</li>
<li>Chạy <code>02-do-dem-buffering.java</code> trên máy bạn và thêm phép đo ghi thứ tư dùng <code>BufferedOutputStream</code> cỡ đệm 64 KB (<code>65536</code>). So sánh thời gian của nó với đệm 8 KB và <code>write(byte[65536])</code>.</li>
<li>Chạy <code>03-bang-ma-jep400.java</code> ở cả hai chế độ mặc định và <code>-Dfile.encoding=ISO-8859-1</code>. Sau đó sửa phần 2 để truyền tường minh <code>StandardCharsets.UTF_8</code> vào <code>new FileReader(tepUtf8.toFile(), StandardCharsets.UTF_8)</code> và xác nhận <code>khop=true</code> ngay cả khi chạy với <code>-Dfile.encoding=ISO-8859-1</code>.</li>
<li>Trong <code>06-gadget-va-bo-loc.java</code>, tạo thêm một lớp hợp lệ thứ hai <code>ThongBao implements Serializable</code> và đóng gói thành mảng byte. Trước hết xác nhận bộ lọc cũ chặn nó (<code>InvalidClassException</code>), rồi sửa <code>mauBoLoc</code> để cho phép cả <code>PhienHopLe</code> lẫn <code>ThongBao</code> nhưng vẫn chặn <code>GadgetMoPhong</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-decorator-luong.java</code> in đúng <code>17</code> lần gọi xuống luồng gốc với đệm 64 KB; <code>03-bang-ma-jep400.java</code> in <code>khop=true</code> dưới cờ <code>-Dfile.encoding=ISO-8859-1</code> sau khi truyền <code>StandardCharsets.UTF_8</code>; và <code>06-gadget-va-bo-loc.java</code> đọc thành công cả <code>PhienHopLe</code> lẫn <code>ThongBao</code> trong khi <code>gadgetDaChay</code> vẫn là <code>false</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Decorator stream (luồng trang trí)</span><span class="v">Lớp con của <code>FilterInputStream</code> / <code>FilterOutputStream</code> bọc một luồng khác để xếp chồng năng lực như đệm, nén GZIP hay băm SHA-256.</span></div>
<div class="kv"><span class="k">System call / syscall (lời gọi hệ thống)</span><span class="v">Bước chuyển từ user space của JVM sang nhân HĐH (như <code>read</code>/<code>write</code>); gom dữ liệu vào đệm trên heap giúp giảm mạnh số lần syscall.</span></div>
<div class="kv"><span class="k">JEP 400 (UTF-8 mặc định)</span><span class="v">Thay đổi từ JDK 18 đặt <code>Charset.defaultCharset()</code> mặc định là <code>UTF-8</code> trên mọi hệ điều hành thay vì phụ thuộc locale của máy (đi cùng <code>native.encoding</code> từ JDK 17).</span></div>
<div class="kv"><span class="k">Mojibake (lỗi vỡ chữ lệch bảng mã)</span><span class="v">Hiện tượng văn bản thành ký tự rác khi byte được mã hoá theo bảng mã này (như UTF-8) nhưng lại giải mã bằng bảng mã khác (như ISO-8859-1).</span></div>
<div class="kv"><span class="k">Path Traversal (duyệt vượt thư mục)</span><span class="v">Tấn công chèn đoạn đường dẫn như <code>../../</code> vào tên tệp đầu vào để thoát khỏi thư mục cho phép; phòng thủ bằng <code>normalize().startsWith(baseDir)</code>.</span></div>
<div class="kv"><span class="k">Atomic move (đổi tên nguyên tử — <code>ATOMIC_MOVE</code>)</span><span class="v">Thao tác đổi tên tệp tạm cùng phân vùng thay thế tệp đích trong một bước không thể cắt ngang, tránh tệp snapshot bị cụt khi mất điện.</span></div>
<div class="kv"><span class="k">Gadget chain (chuỗi gadget)</span><span class="v">Chuỗi các lớp <code>Serializable</code> có sẵn trên classpath được móc nối để callback của chúng (<code>readObject</code>, <code>hashCode</code>, proxy) thực thi mã độc lúc giải tuần tự.</span></div>
<div class="kv"><span class="k"><code>ObjectInputFilter</code> (bộ lọc giải tuần tự — JEP 290 / 415)</span><span class="v">Cơ chế của JDK kiểm tra tên lớp và giới hạn tài nguyên (<code>maxdepth</code>, <code>maxarray</code>, <code>maxrefs</code>, <code>maxbytes</code>) trước khi khởi tạo đối tượng trong <code>readObject()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>java.io</code> ghép các luồng Decorator (<code>Buffered*</code>, <code>GZIP*</code>, <code>Digest*</code>) và Adapter (<code>InputStreamReader</code>/<code>OutputStreamWriter</code>); luôn gọi <code>flush()</code> và <code>close()</code> trên luồng <em>ngoài cùng</em> bằng cách tách từng tầng thành biến riêng trong <code>try-with-resources</code>.</li>
<li>Đọc/ghi từng byte không đệm tạo hàng triệu syscall vào nhân HĐH (hơn 5 giây cho 2 MB trên máy thử nghiệm macOS arm64); dùng đệm (mặc định 8 KB ở <code>BufferedInputStream</code>) hoặc mảng 64 KB rút ngắn hàng trăm lần ở mức bậc độ lớn, nhưng độ bền vật lý sau mất điện vẫn cần <code>sync()</code>/<code>force(true)</code>.</li>
<li>JEP 400 (JDK 18) đặt <code>UTF-8</code> mặc định trên mọi HĐH (cùng <code>native.encoding</code> từ JDK 17 và <code>stdout.encoding</code>/<code>stderr.encoding</code> từ JDK 19), song vẫn phải truyền tường minh <code>StandardCharsets.UTF_8</code> cho rõ ý và tương thích JDK cũ — đồng thời dùng <code>CharsetDecoder</code> với <code>CodingErrorAction.REPORT</code> khi không được phép âm thầm thay byte lỗi thành <code>U+FFFD</code>.</li>
<li>Luôn ưu tiên NIO.2 <code>Path</code> và <code>Files</code> thay <code>java.io.File</code>: chặn Path Traversal bằng <code>normalize().startsWith()</code>, ghi an toàn bằng tệp tạm cùng thư mục + <code>FileChannel.force(true)</code> + <code>ATOMIC_MOVE</code> (nhớ <code>ATOMIC_MOVE</code> đảm bảo nguyên tử chứ không đảm bảo độ bền sau mất điện), và bắt buộc đóng <code>Files.lines()</code>/<code>Files.walk()</code> để không rò rỉ file descriptor gây <code>EMFILE</code>.</li>
<li>Java serialization (4 byte đầu <code>AC ED 00 05</code>) bỏ qua constructor ở lớp thường (còn <code>record</code> Java 16+ luôn chạy canonical constructor) và kích hoạt chuỗi gadget ngay trong <code>readObject()</code> <em>trước khi</em> bất kỳ phép ép kiểu nào kịp chạy.</li>
<li>Không dùng Java serialization cho dữ liệu không tin cậy — hãy chọn JSON hoặc Protocol Buffers; với hệ thống legacy bắt buộc dùng, luôn khoá bằng allowlist <code>ObjectInputFilter</code> (JEP 290) gộp qua filter factory bất biến của JEP 415.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io</span><span class="lc-sub">Tài liệu API chính thức về luồng byte, luồng ký tự, BufferedInputStream và ObjectInputStream.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.file.Files</span><span class="lc-sub">Tra cứu đầy đủ NIO.2: Files.lines(), readString(), move() nguyên tử và StandardOpenOption.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/400" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 400 — UTF-8 by Default (JDK 18)</span><span class="lc-sub">Đặc tả chính thức của OpenJDK giải thích vì sao UTF-8 thành bảng mã mặc định và quan hệ giữa file.encoding với native.encoding.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/290" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">JEP 290 — Filter Incoming Serialization Data (JDK 9)</span><span class="lc-sub">Đặc tả chính thức cú pháp ObjectInputFilter, giới hạn tài nguyên và mẫu allowlist chống deserialization độc hại.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/415" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 415 — Context-Specific Deserialization Filters (JDK 17)</span><span class="lc-sub">Đặc tả filter factory, merge() và rejectUndecidedClass() ngăn bộ lọc từng luồng làm yếu chính sách toàn cục.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io.ObjectInputFilter</span><span class="lc-sub">Ngữ pháp mẫu bộ lọc chi tiết và lớp Config để cấu hình bộ lọc toàn cục cùng filter factory bất biến.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — NIO: ByteBuffer, FileChannel, memory-mapped files, zero-copy and a Selector server|||5.3 — NIO: ByteBuffer, FileChannel, tệp ánh xạ bộ nhớ, zero-copy và máy chủ Selector",
      slug: "jvc-5-3-nio-selector",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ Java NIO từ mã nguồn Buffer.java của JDK 21: vòng đời position/limit/capacity và flip/compact, bộ đệm Heap vs Direct và OOM ngoài heap, FileChannel cùng MappedByteBuffer, truyền dữ liệu zero-copy bằng transferTo(), tự tay dựng máy chủ Selector không chặn một luồng có framing chống dính/cắt gói, và phân biệt BIO, NIO, AIO cùng Virtual Threads.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Java NIO &amp; Selector</span>
<h2>Java NIO turns buffers, channels, zero-copy, and a single Selector loop into the engine behind Netty, Tomcat, and Kafka</h2>
<p class="lead">In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a>, you mastered classic blocking streams in <code>java.io</code>: one direction per stream, bytes copied through heap arrays, and one OS thread stuck waiting for every slow socket. Java NIO (<code>java.nio</code>, introduced in JDK 1.4 and extended with NIO.2 in JDK 7) flips that model on its head: bidirectional <strong>Channels</strong> move bytes into and out of <strong>Buffers</strong>, <strong>DirectByteBuffer</strong> and <strong>MappedByteBuffer</strong> bypass extra heap copies, <strong>FileChannel.transferTo()</strong> asks the OS kernel to move file bytes without bouncing through user space, and a non-blocking <strong>Selector</strong> lets a single thread multiplex thousands of TCP sockets. In this lesson, you will read JDK 21's real <code>Buffer.java</code> source and <code>javap</code> layouts, reproduce an off-heap <code>OutOfMemoryError</code> while the Java heap looks almost empty, measure <code>MappedByteBuffer</code> and <code>transferTo()</code> on disk and TCP loopback, build a real single-threaded Selector server handling 20 concurrent clients with packet framing, and compare BIO, NIO, AIO, and JDK 21 Virtual Threads side by side.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Trace the four buffer pointers (<code>mark</code>, <code>position</code>, <code>limit</code>, <code>capacity</code>) straight from JDK 21's <code>Buffer.java</code>, use <code>flip()</code>, <code>compact()</code>, <code>clear()</code>, <code>rewind()</code>, and <code>slice()</code> accurately, and avoid the classic forgotten-<code>flip()</code> and wrong-<code>clear()</code> bugs.</li>
<li>Distinguish <code>HeapByteBuffer</code> from <code>DirectByteBuffer</code> (including how <code>Cleaner</code> frees off-heap native memory), inspect live off-heap allocations via <code>BufferPoolMXBean</code>, and diagnose <code>OutOfMemoryError: Direct buffer memory</code> in Docker containers.</li>
<li>Use <code>FileChannel</code> for positional reads/writes, scattering/gathering I/O, and advisory <code>FileLock</code>, and map files directly into virtual memory with <code>MappedByteBuffer</code> while understanding its 2 GB limit, lack of public <code>unmap()</code>, and JDK 22's Foreign Function &amp; Memory API (JEP 454).</li>
<li>Transfer files with <code>FileChannel.transferTo()</code> in a mandatory <code>while</code> loop, explain the zero-copy path from page cache to socket, and verify the real speedup on disk and loopback TCP.</li>
<li>Build a working non-blocking NIO <code>Selector</code> echo server on one thread with proper <code>iter.remove()</code>, dynamic <code>OP_WRITE</code> backpressure control, and TCP stream framing against half-packets and sticky-packets.</li>
<li>Compare BIO, NIO, AIO (NIO.2 <code>AsynchronousSocketChannel</code> / <code>AsynchronousFileChannel</code>), and BIO + JDK 21 Virtual Threads in production architecture and 1–4-year backend interviews.</li>
</ul>

<div class="callout ok"><p>↪ Already covered at the OS level on this site: <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-2-blocking">OS 10.2 — Five ways to wait for data</a> demonstrates Stevens's five I/O models in C; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3 — select, poll, epoll</a> covers <code>FD_SETSIZE</code>, interest/ready lists, level- vs edge-triggered, and <code>EPOLLONESHOT</code>; and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">OS 11.4 — Syscall cost and sendfile</a> measures raw OS syscalls and <code>sendfile</code>. This lesson <strong>does not repeat</strong> that C/kernel material — we focus entirely on the <strong>Java NIO API, JDK 21 internals, JVM memory behavior, production pitfalls, and runnable Java programs</strong>.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>All seven steps below run on plain JDK 21 with zero external dependencies, use localhost ports in the <code>18852–18855</code> range, and clean up their own temporary files and sockets:</p>
<pre><code class="language-bash">javap -constants -p java.nio.Buffer java.nio.DirectByteBuffer java.nio.HeapByteBuffer &#92;
  java.nio.MappedByteBuffer java.nio.channels.FileChannel java.nio.channels.SelectionKey java.nio.channels.Selector
java 01-bytebuffer-vong-doi.java                                    <span class="tok-comment"># section 1: pointers, flip, compact, slice, ByteOrder</span>
java 02-heap-vs-direct.java                                         <span class="tok-comment"># section 2: Heap vs Direct, BufferPoolMXBean, alloc cost</span>
java -Xmx64m -XX:MaxDirectMemorySize=4m 02-heap-vs-direct.java oom  <span class="tok-comment"># section 2: off-heap Direct OOM while heap is mostly free</span>
java 03-filechannel-mmap.java                                       <span class="tok-comment"># section 3: FileChannel scatter/gather, lock, MappedByteBuffer</span>
java 04-zero-copy-transferto.java                                   <span class="tok-comment"># section 4: 32 MB disk copy &amp; TCP loopback transferTo</span>
java 05-selector-echo-server.java                                   <span class="tok-comment"># section 5: 1-thread Selector server + 20 concurrent clients</span>
java 06-bio-nio-aio-so-sanh.java                                    <span class="tok-comment"># section 6: NIO.2 AIO callbacks &amp; BIO vs Virtual Threads</span></code></pre>
<p>Every output block below is copied verbatim from real runs on the author's machine (<strong>JDK 21.0.9, macOS arm64, 10 cores</strong> — timings will differ on your machine; each timing demo was run multiple times to verify the trend).</p>

<h3>1. ByteBuffer internals: mark, position, limit, capacity, and flip</h3>
<p>Everyday analogy: imagine a 16-slot whiteboard rail at a coffee shop counter. During <strong>write mode</strong>, the cashier puts order slips into slots from left to right: <code>position</code> points to the next empty slot, and <code>limit</code> sits at the right end of the rail (<code>capacity = 16</code>). After writing 8 slips, the barista needs to read them. Calling <code>flip()</code> moves the wooden divider (<code>limit</code>) down to slot 8 so the barista stops right after the last written slip, and slides the reading finger (<code>position</code>) back to slot 0. Nothing was copied — only two markers moved.</p>
<p>Unlike <code>java.io</code> streams (one-way pipes), NIO separates <strong>where data lives</strong> (<code>Buffer</code>) from <strong>how data moves</strong> (<code>Channel</code>). Every NIO buffer is a fixed-capacity block of memory governed by one strict invariant defined directly in JDK 21's <code>java.nio.Buffer</code> (<code>ngu-canh/jdk-src/Buffer.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpted verbatim from JDK 21.0.9: java.nio.Buffer (Buffer.java)</span>
<span class="tok-comment">// Invariants: 0 &lt;= mark &lt;= position &lt;= limit &lt;= capacity</span>
private int mark = -1;
private int position = 0;
private int limit;
private final int capacity;

<span class="tok-comment">// Hoisted here for speed in JNI GetDirectBufferAddress</span>
long address;

public Buffer clear() {
    position = 0;
    limit = capacity;
    mark = -1;
    return this;
}

public Buffer flip() {
    limit = position;
    position = 0;
    mark = -1;
    return this;
}

public Buffer rewind() {
    position = 0;
    mark = -1;
    return this;
}

final int nextGetIndex() {
    int p = position;
    if (p &gt;= limit)
        throw new BufferUnderflowException();
    position = p + 1;
    return p;
}

final int nextPutIndex() {
    int p = position;
    if (p &gt;= limit)
        throw new BufferOverflowException();
    position = p + 1;
    return p;
}</code></pre>
<p>Read those four methods closely — the table below summarizes every pointer transition assuming a 16-byte buffer (<code>cap=16</code>):</p>
<table>
<thead>
<tr><th>Method</th><th>Before (example, <code>cap=16</code>)</th><th>After</th><th>When to use</th></tr>
</thead>
<tbody>
<tr><td><code>flip()</code></td><td><code>pos=8, lim=16</code> (just wrote 8 B)</td><td><code>pos=0, lim=8, mark=-1</code></td><td>Switch from writing to reading</td></tr>
<tr><td><code>rewind()</code></td><td><code>pos=5, lim=8</code></td><td><code>pos=0, lim=8, mark=-1</code></td><td>Re-read the same valid range</td></tr>
<tr><td><code>clear()</code></td><td><code>pos=5, lim=8</code></td><td><code>pos=0, lim=16, mark=-1</code></td><td>Reset pointers for fresh writing (bytes stay untouched)</td></tr>
<tr><td><code>compact()</code></td><td><code>pos=5, lim=8</code> (3 unread bytes)</td><td><code>pos=3, lim=16, mark=-1</code> (3 B shifted to <code>0..2</code>)</td><td>Keep unread tail bytes and resume writing</td></tr>
<tr><td><code>mark()</code> / <code>reset()</code></td><td><code>mark()</code> at <code>pos=2</code> → read to <code>pos=5</code></td><td><code>reset()</code> restores <code>pos=2</code> (<code>lim</code> unchanged)</td><td>Bookmark a position to roll back if a frame is incomplete</td></tr>
</tbody>
</table>
<ul>
<li><strong><code>clear()</code> does NOT wipe bytes:</strong> it only resets <code>position = 0</code>, <code>limit = capacity</code>, <code>mark = -1</code>. Old bytes remain in memory until overwritten.</li>
<li><strong><code>flip()</code> vs <code>rewind()</code>:</strong> <code>flip()</code> switches from <em>writing</em> to <em>reading</em> by capping <code>limit = position</code> and resetting <code>position = 0</code>. <code>rewind()</code> keeps the existing <code>limit</code> intact and only resets <code>position = 0</code> so you can re-read the exact same valid range.</li>
<li><strong><code>compact()</code> saves unread tail bytes:</strong> when a socket or parser only consumes 5 of 8 bytes, calling <code>clear()</code> would lose access to the remaining 3 bytes. Calling <code>compact()</code> copies the unread range <code>[position, limit)</code> down to index <code>0</code>, sets <code>position = remaining</code>, and sets <code>limit = capacity</code> so the next <code>channel.read(buf)</code> appends right behind those 3 bytes.</li>
<li><strong><code>mark()</code> and <code>reset()</code>:</strong> call <code>mark()</code> to bookmark the current <code>position</code> before tentatively parsing a header; if you discover the message is incomplete, <code>reset()</code> jumps <code>position</code> right back to <code>mark</code>. (Note: <code>flip()</code>, <code>clear()</code>, <code>rewind()</code>, and <code>compact()</code> all discard the mark by resetting <code>mark = -1</code>.)</li>
<li><strong>Relative vs absolute access:</strong> relative <code>get()</code>/<code>put()</code> advance <code>position</code> through <code>nextGetIndex()</code>/<code>nextPutIndex()</code>; absolute <code>get(index)</code>/<code>put(index, b)</code> access a specific offset directly without moving <code>position</code>.</li>
<li><strong>Shared-memory views (<code>slice()</code> and <code>duplicate()</code>):</strong> <code>slice()</code> creates a sub-window covering <code>[position, limit)</code> with its own <code>0..remaining</code> indices, while <code>duplicate()</code> creates a full-capacity view with independent pointers. Both <strong>share the exact same backing memory</strong> — mutating a slice mutates the parent buffer immediately.</li>
<li><strong>Not thread-safe:</strong> <code>ByteBuffer</code> is <strong>not thread-safe</strong> because <code>position</code>, <code>limit</code>, and <code>mark</code> are mutable non-volatile fields. Never share one mutable buffer across threads without external synchronization (for concurrent read-only access to the same backing bytes, give each thread its own <code>duplicate()</code> or <code>asReadOnlyBuffer()</code> view).</li>
</ul>
<p><strong>Byte order (<code>ByteOrder</code> — Endianness):</strong> a multi-byte integer like <code>0x01020304</code> (4 bytes) can be laid out in memory either <strong>most-significant byte first</strong> (<code>BIG_ENDIAN</code>: <code>01 02 03 04</code> — network byte order, and Java's <code>ByteBuffer</code> default) or <strong>least-significant byte first</strong> (<code>LITTLE_ENDIAN</code>: <code>04 03 02 01</code> — native order of x86-64 and ARM64 CPUs). Whenever you parse binary files or wire protocols produced by C/Go/Rust, always call <code>buf.order(ByteOrder.LITTLE_ENDIAN)</code> (or <code>BIG_ENDIAN</code>) explicitly instead of assuming the default.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. allocate(16)</span><span class="lz-t">Write mode ready</span><span class="lz-d"><code>pos=0</code>, <code>lim=16</code>, <code>cap=16</code>. Up to 16 bytes can be written.</span></div>
<div class="lz-step"><span class="lz-k">2. put("CTCache!")</span><span class="lz-t">8 bytes written</span><span class="lz-d"><code>pos=8</code>, <code>lim=16</code>. Valid data sits in indices <code>0..7</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. flip()</span><span class="lz-t">Switch to read mode</span><span class="lz-d"><code>lim=8</code>, <code>pos=0</code>. <code>remaining()</code> is now exactly 8 valid bytes.</span></div>
<div class="lz-step"><span class="lz-k">4. get(5 bytes)</span><span class="lz-t">Partial read</span><span class="lz-d"><code>pos=5</code>, <code>lim=8</code>. 3 unread bytes (<code>"he!"</code>) remain in <code>5..7</code>.</span></div>
<div class="lz-step"><span class="lz-k">5. compact()</span><span class="lz-t">Preserve tail &amp; resume writing</span><span class="lz-d">Copies <code>"he!"</code> to <code>0..2</code>, sets <code>pos=3</code>, <code>lim=16</code> for the next read from channel.</span></div>
<div class="lz-step"><span class="lz-k">6. clear()</span><span class="lz-t">Logical reset only</span><span class="lz-d"><code>pos=0</code>, <code>lim=16</code>. Backing bytes stay untouched until overwritten.</span></div>
</div>

<p>Let's run <code>01-bytebuffer-vong-doi.java</code> to watch every pointer transition, shared-memory slicing, endianness, and the forgotten-<code>flip()</code> trap in action:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-bytebuffer-vong-doi.java — ByteBuffer lifecycle, flip/compact/clear/rewind, slice, ByteOrder &amp; traps</span>
import java.nio.BufferOverflowException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

class ByteBufferVongDoi {

    static void inTrangThai(String buoc, ByteBuffer buf) {
        System.out.printf("  %-30s -&gt; pos=%2d, lim=%2d, cap=%2d, remaining=%2d%n",
                buoc, buf.position(), buf.limit(), buf.capacity(), buf.remaining());
    }

    public static void main(String[] args) {
        System.out.println("=== 1) Vong doi ghi -&gt; flip() -&gt; doc mot phan -&gt; compact() -&gt; ghi tiep ===");
        ByteBuffer buf = ByteBuffer.allocate(16);
        inTrangThai("Moi allocate(16)", buf);

        buf.put("CTCache!".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// 8 bytes</span>
        inTrangThai("Sau put(&#92;"CTCache!&#92;") [8B]", buf);

        buf.flip(); <span class="tok-comment">// limit = position (8); position = 0; mark = -1</span>
        inTrangThai("Sau flip() [chuyen sang doc]", buf);

        byte[] dau = new byte[5];
        buf.get(dau); <span class="tok-comment">// read 5 bytes: "CTCac"</span>
        System.out.println("  Doc 5 byte dau: &#92;"" + new String(dau, StandardCharsets.UTF_8) + "&#92;"");
        inTrangThai("Sau get(5 byte) [con 3B]", buf);

        <span class="tok-comment">// compact(): move 3 unread bytes ("he!") to 0..2, set pos=3, lim=cap(16)</span>
        buf.compact();
        inTrangThai("Sau compact() [giu 3B chua doc]", buf);

        buf.put("21".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// append 2 bytes at 3..4</span>
        inTrangThai("Sau put(&#92;"21&#92;") [tong 5B]", buf);

        buf.flip();
        byte[] conLai = new byte[buf.remaining()];
        buf.get(conLai);
        System.out.println("  Doc tiep sau compact + put: &#92;"" + new String(conLai, StandardCharsets.UTF_8) + "&#92;"");
        inTrangThai("Sau khi doc het", buf);

        buf.rewind();
        inTrangThai("Sau rewind() [doc lai 5B]", buf);
        buf.mark();
        byte b0 = buf.get();
        byte b1 = buf.get();
        inTrangThai("Doc 2 byte (" + (char) b0 + "," + (char) b1 + ")", buf);
        buf.reset();
        inTrangThai("Sau reset() [ve mark=0]", buf);

        buf.clear();
        inTrangThai("Sau clear() [pos=0, lim=16]", buf);
        System.out.println("  Byte tai chi so 0 van con nguyen sau clear(): '" + (char) buf.get(0) + "'");

        System.out.println("=== 2) slice() va duplicate() dung chung mang nen ===");
        ByteBuffer goc = ByteBuffer.wrap("ABCDEFGH".getBytes(StandardCharsets.UTF_8));
        goc.position(2).limit(6); <span class="tok-comment">// "CDEF"</span>
        ByteBuffer latCat = goc.slice();
        inTrangThai("goc (sau pos=2, lim=6)", goc);
        inTrangThai("latCat = goc.slice()", latCat);
        latCat.put(0, (byte) 'X');
        System.out.println("  Sau latCat.put(0, 'X'), mang goc thanh: "
                + new String(goc.array(), StandardCharsets.UTF_8));

        System.out.println("=== 3) ByteOrder: BIG_ENDIAN (mac dinh) vs LITTLE_ENDIAN ===");
        ByteBuffer be = ByteBuffer.allocate(4);
        be.putInt(0x01020304);
        ByteBuffer le = ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN);
        le.putInt(0x01020304);
        HexFormat hex = HexFormat.ofDelimiter(" ").withUpperCase();
        System.out.println("  0x01020304 (BIG_ENDIAN):    " + hex.formatHex(be.array()));
        System.out.println("  0x01020304 (LITTLE_ENDIAN): " + hex.formatHex(le.array()));

        System.out.println("=== 4) Bay kinh dien: quen flip() va tran BufferOverflowException ===");
        ByteBuffer bay = ByteBuffer.allocate(8);
        bay.put("PING".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// pos=4, lim=8</span>
        byte[] rac = new byte[bay.remaining()]; <span class="tok-comment">// forgot flip(): reads 4 zero bytes from 4..7!</span>
        bay.get(rac);
        System.out.println("  Quen flip() doc ra " + rac.length + " byte toan so 0: " + hex.formatHex(rac));
        try {
            bay.put((byte) 1);
        } catch (BufferOverflowException e) {
            System.out.println("  Ghi khi pos==lim nem: " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">=== 1) Vong doi ghi -&gt; flip() -&gt; doc mot phan -&gt; compact() -&gt; ghi tiep ===
  Moi allocate(16)               -&gt; pos= 0, lim=16, cap=16, remaining=16
  Sau put("CTCache!") [8B]       -&gt; pos= 8, lim=16, cap=16, remaining= 8
  Sau flip() [chuyen sang doc]   -&gt; pos= 0, lim= 8, cap=16, remaining= 8
  Doc 5 byte dau: "CTCac"
  Sau get(5 byte) [con 3B]       -&gt; pos= 5, lim= 8, cap=16, remaining= 3
  Sau compact() [giu 3B chua doc] -&gt; pos= 3, lim=16, cap=16, remaining=13
  Sau put("21") [tong 5B]        -&gt; pos= 5, lim=16, cap=16, remaining=11
  Doc tiep sau compact + put: "he!21"
  Sau khi doc het                -&gt; pos= 5, lim= 5, cap=16, remaining= 0
  Sau rewind() [doc lai 5B]      -&gt; pos= 0, lim= 5, cap=16, remaining= 5
  Doc 2 byte (h,e)               -&gt; pos= 2, lim= 5, cap=16, remaining= 3
  Sau reset() [ve mark=0]        -&gt; pos= 0, lim= 5, cap=16, remaining= 5
  Sau clear() [pos=0, lim=16]    -&gt; pos= 0, lim=16, cap=16, remaining=16
  Byte tai chi so 0 van con nguyen sau clear(): 'h'
=== 2) slice() va duplicate() dung chung mang nen ===
  goc (sau pos=2, lim=6)         -&gt; pos= 2, lim= 6, cap= 8, remaining= 4
  latCat = goc.slice()           -&gt; pos= 0, lim= 4, cap= 4, remaining= 4
  Sau latCat.put(0, 'X'), mang goc thanh: ABXDEFGH
=== 3) ByteOrder: BIG_ENDIAN (mac dinh) vs LITTLE_ENDIAN ===
  0x01020304 (BIG_ENDIAN):    01 02 03 04
  0x01020304 (LITTLE_ENDIAN): 04 03 02 01
=== 4) Bay kinh dien: quen flip() va tran BufferOverflowException ===
  Quen flip() doc ra 4 byte toan so 0: 00 00 00 00
  Ghi khi pos==lim nem: BufferOverflowException</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>flip()</code> or calling <code>clear()</code> instead of <code>compact()</code> silently corrupts network protocols.</strong> Look at section 4 of the output above: writing <code>"PING"</code> into an 8-byte buffer leaves <code>pos=4, lim=8</code>. If you pass that buffer directly to <code>socketChannel.write(buf)</code> without calling <code>flip()</code>, Java sends the <em>unwritten</em> trailing zero bytes <code>00 00 00 00</code> instead of <code>"PING"</code>, and no exception is thrown. Equally dangerous: if <code>socketChannel.write(buf)</code> only writes part of a response because the OS send buffer is full, calling <code>clear()</code> discards the unsent tail forever — you must loop or call <code>compact()</code>. (This single-pointer design is also why Netty's <code>ByteBuf</code> uses <em>two</em> separate indices, <code>readerIndex</code> and <code>writerIndex</code>, eliminating <code>flip()</code> entirely.)</p></div>

<h3>2. HeapByteBuffer vs DirectByteBuffer: off-heap memory, Cleaner, and Direct OOM</h3>
<p>Everyday analogy: think of an airport baggage carousel. A <code>HeapByteBuffer</code> is luggage packed inside your private locked cabin (the Java heap) where the Garbage Collector can move boxes around at any moment during compaction. An OS kernel syscall (<code>read</code>/<code>write</code>) needs a <em>fixed physical address</em> that will never move mid-transfer, so when you pass a <code>HeapByteBuffer</code> to a channel, the JDK quietly copies your bytes into a temporary staging cart right next to the runway (a thread-cached temporary <code>DirectByteBuffer</code> inside <code>sun.nio.ch.IOUtil</code>) before calling the kernel. A <code>DirectByteBuffer</code> skips that staging copy by living directly on the runway — in <strong>native off-heap memory</strong> allocated outside the Java heap.</p>
<p>Inspect the real JDK 21 class signatures from <code>00-javap-nio.txt</code>:</p>
<div class="out">Compiled from "DirectByteBuffer.java"
class java.nio.DirectByteBuffer extends java.nio.MappedByteBuffer implements sun.nio.ch.DirectBuffer {
  protected static final boolean UNALIGNED;
  private final java.lang.Object att;
  private final jdk.internal.ref.Cleaner cleaner;
…
  public long address();
…
  public boolean isDirect();
…
}
Compiled from "HeapByteBuffer.java"
class java.nio.HeapByteBuffer extends java.nio.ByteBuffer {
  private static final long ARRAY_BASE_OFFSET;
  private static final long ARRAY_INDEX_SCALE;
…
  public boolean isDirect();
…
}</div>
<p>Notice what <code>javap</code> exposes about <code>DirectByteBuffer</code>:</p>
<ul>
<li><strong>Only a tiny shell lives on the Java heap:</strong> the <code>DirectByteBuffer</code> object itself is just a few dozen bytes on the heap holding a raw native pointer <code>long address</code> (inherited from <code>Buffer</code>) and a <code>jdk.internal.ref.Cleaner</code> (a phantom-reference cleanup hook, explained in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>). The megabytes of payload live <em>outside</em> <code>-Xmx</code> in OS native memory.</li>
<li><strong>Why freeing direct memory is tricky:</strong> because the Java heap shell is tiny, the GC may feel zero heap pressure even when gigabytes of off-heap direct buffers sit waiting to be reclaimed. The JDK tracks direct allocations against <code>-XX:MaxDirectMemorySize</code> (which defaults roughly to <code>-Xmx</code> if unspecified) and triggers a <code>System.gc()</code> fallback when the direct limit is hit — which means adding <code>-XX:+DisableExplicitGC</code> in production can accidentally cause <code>OutOfMemoryError: Direct buffer memory</code>!</li>
<li><strong>Why direct buffers are expensive to allocate and free:</strong> each <code>allocateDirect()</code> crosses into native memory management, zeros the bytes, and registers a <code>Cleaner</code>. Therefore, direct buffers pay off only when they are <strong>long-lived and reused (pooled)</strong> for heavy I/O — never allocated per short-lived request.</li>
</ul>

<p>Inside the JDK (<code>java.nio.Bits.reserveMemory</code>, excerpted verbatim from JDK 21.0.9 <code>src.zip</code>), you can see exactly how hard the JVM tries to reclaim direct memory before giving up with <code>OutOfMemoryError</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpted from JDK 21.0.9: java.base/java/nio/Bits.java</span>
<span class="tok-comment">// 1, 2, 4, 8, 16, 32, 64, 128, 256 ms (total 511 ms ~ 0.5 s)</span>
private static final int MAX_SLEEPS = 9;

static void reserveMemory(long size, long cap) {
    if (tryReserveMemory(size, cap)) return;

    final JavaLangRefAccess jlra = SharedSecrets.getJavaLangRefAccess();
    boolean refprocActive;
    do {
        refprocActive = jlra.waitForReferenceProcessing(); <span class="tok-comment">// wait for pending Cleaners</span>
        if (tryReserveMemory(size, cap)) return;
    } while (refprocActive);

    System.gc(); <span class="tok-comment">// last-resort GC to discover unreferenced DirectByteBuffers</span>

    long sleepTime = 1;
    int sleeps = 0;
    while (true) {
        if (tryReserveMemory(size, cap)) return;
        if (sleeps &gt;= MAX_SLEEPS) break;
        if (!jlra.waitForReferenceProcessing()) {
            Thread.sleep(sleepTime); <span class="tok-comment">// exponential back-off up to 9 retries</span>
            sleepTime &lt;&lt;= 1;
            sleeps++;
        }
    }
    throw new OutOfMemoryError("Cannot reserve " + size + " bytes of direct buffer memory ...");
}</code></pre>
<p>Follow the four-stage fallback inside <code>Bits.reserveMemory</code>: optimistic <code>tryReserveMemory</code> → drain pending reference/Cleaner work via <code>waitForReferenceProcessing()</code> → force <code>System.gc()</code> → sleep with exponential back-off up to <code>MAX_SLEEPS = 9</code> times (~511 ms total) before finally throwing <code>OutOfMemoryError</code>. That is why passing <code>-XX:+DisableExplicitGC</code> is so dangerous with NIO direct buffers: it turns that <code>System.gc()</code> call into a no-op, leaving unreachable direct buffers uncollected until the 9 retries expire and OOM crashes the app.</p>

<table>
<thead>
<tr><th>Dimension</th><th><code>HeapByteBuffer</code> (<code>allocate</code>)</th><th><code>DirectByteBuffer</code> (<code>allocateDirect</code>)</th></tr>
</thead>
<tbody>
<tr><td>Memory location</td><td>Java heap (<code>byte[] hb</code>, inside <code>-Xmx</code>)</td><td>Native off-heap RAM (outside <code>-Xmx</code>, capped by <code>-XX:MaxDirectMemorySize</code>)</td></tr>
<tr><td><code>hasArray()</code> / <code>array()</code></td><td><code>true</code> (backed by a Java <code>byte[]</code>)</td><td><code>false</code> (calling <code>array()</code> throws <code>UnsupportedOperationException</code>)</td></tr>
<tr><td>Channel I/O copy</td><td>Requires an extra copy into a temporary direct buffer inside the JDK</td><td>Passed straight to OS syscalls via <code>long address</code> (saves 1 user-space copy)</td></tr>
<tr><td>Allocation / GC cost</td><td>Very fast TLAB allocation; collected normally by Young GC</td><td>Higher allocation cost + native <code>Cleaner</code> reclamation via GC</td></tr>
<tr><td>Best used for</td><td>Short-lived parsing, small messages, business logic</td><td>Long-lived pooled I/O buffers (Netty <code>ByteBuf</code> pools, Kafka, large channel transfers)</td></tr>
</tbody>
</table>

<p>Let's run <code>02-heap-vs-direct.java</code> both normally (to inspect <code>BufferPoolMXBean</code> and allocation vs reuse speed) and with <code>-Xmx64m -XX:MaxDirectMemorySize=4m oom</code> (to watch off-heap OOM trigger while the Java heap is barely touched):</p>
<pre><code class="language-java"><span class="tok-comment">// 02-heap-vs-direct.java — HeapByteBuffer vs DirectByteBuffer, BufferPoolMXBean &amp; Direct OOM</span>
import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;

class HeapVsDirect {

    static void inBufferPools(String nhan) {
        System.out.println("  [" + nhan + "]");
        for (BufferPoolMXBean pool : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            System.out.printf("    pool=%-8s count=%4d  memoryUsed=%10d B  totalCapacity=%10d B%n",
                    pool.getName(), pool.getCount(), pool.getMemoryUsed(), pool.getTotalCapacity());
        }
    }

    public static void main(String[] args) {
        boolean testOom = args.length &gt; 0 &amp;&amp; args[0].equals("oom");

        if (testOom) {
            System.out.println("=== Tai hien OutOfMemoryError: Direct buffer memory ===");
            System.out.printf("  Java Heap max (-Xmx): %.1f MB%n",
                    Runtime.getRuntime().maxMemory() / (1024.0 * 1024.0));
            List&lt;ByteBuffer&gt; giuLai = new ArrayList&lt;&gt;();
            try {
                for (int i = 1; i &lt;= 10; i++) {
                    giuLai.add(ByteBuffer.allocateDirect(1024 * 1024)); <span class="tok-comment">// 1 MB off-heap</span>
                    System.out.println("  Da cap phat DirectBuffer #" + i + " (tong " + i + " MB off-heap)");
                }
            } catch (OutOfMemoryError e) {
                System.out.println("  [OOM OFF-HEAP] " + e.getClass().getSimpleName() + ": " + e.getMessage());
                long heapDaDung = Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory();
                System.out.printf("  Luc sap, Java Heap moi dung: %.2f MB / %.1f MB%n",
                        heapDaDung / (1024.0 * 1024.0),
                        Runtime.getRuntime().maxMemory() / (1024.0 * 1024.0));
                inBufferPools("BufferPoolMXBean ngay luc OOM");
            }
            return;
        }

        System.out.println("=== 1) Kiem tra lop runtime, isDirect() va hasArray() ===");
        ByteBuffer heap = ByteBuffer.allocate(1024);
        ByteBuffer direct = ByteBuffer.allocateDirect(1024);
        System.out.printf("  allocate(1024)       -&gt; class=%-26s isDirect=%-5s hasArray=%s%n",
                heap.getClass().getName(), heap.isDirect(), heap.hasArray());
        System.out.printf("  allocateDirect(1024) -&gt; class=%-26s isDirect=%-5s hasArray=%s%n",
                direct.getClass().getName(), direct.isDirect(), direct.hasArray());

        System.out.println("=== 2) Theo doi bo nho off-heap qua BufferPoolMXBean ===");
        inBufferPools("Truoc khi cap phat 8 MB direct");
        List&lt;ByteBuffer&gt; danhSach = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 8; i++) {
            danhSach.add(ByteBuffer.allocateDirect(1024 * 1024));
        }
        inBufferPools("Sau khi giu 8 x 1 MB DirectByteBuffer");
        danhSach.clear();

        System.out.println("=== 3) Do chi phi cap phat 20.000 lan bo dem 4 KB (Heap vs Direct) ===");
        int soLan = 20_000, coDem = 4096;
        long tong = 0;
        for (int i = 0; i &lt; 2_000; i++) {
            tong += ByteBuffer.allocate(coDem).capacity() + ByteBuffer.allocateDirect(coDem).capacity();
        }
        long t0 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            ByteBuffer b = ByteBuffer.allocate(coDem);
            b.putInt(0, i);
            tong += b.getInt(0);
        }
        long tHeap = System.nanoTime() - t0;

        long t1 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            ByteBuffer b = ByteBuffer.allocateDirect(coDem);
            b.putInt(0, i);
            tong += b.getInt(0);
        }
        long tDirect = System.nanoTime() - t1;

        ByteBuffer taiDung = ByteBuffer.allocateDirect(coDem);
        long t2 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            taiDung.clear();
            taiDung.putInt(0, i);
            tong += taiDung.getInt(0);
        }
        long tReuse = System.nanoTime() - t2;

        System.out.printf("  allocate(4KB) x %d:       %6.2f ms%n", soLan, tHeap / 1e6);
        System.out.printf("  allocateDirect(4KB) x %d: %6.2f ms%n", soLan, tDirect / 1e6);
        System.out.printf("  Tai dung 1 DirectBuffer:  %6.2f ms (checksum=%d)%n", tReuse / 1e6, tong &amp; 0xFF);
    }
}</code></pre>
<div class="out">=== 1) Kiem tra lop runtime, isDirect() va hasArray() ===
  allocate(1024)       -&gt; class=java.nio.HeapByteBuffer    isDirect=false hasArray=true
  allocateDirect(1024) -&gt; class=java.nio.DirectByteBuffer  isDirect=true  hasArray=false
=== 2) Theo doi bo nho off-heap qua BufferPoolMXBean ===
  [Truoc khi cap phat 8 MB direct]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=   2  memoryUsed=      9216 B  totalCapacity=      9216 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B
  [Sau khi giu 8 x 1 MB DirectByteBuffer]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=  10  memoryUsed=   8397824 B  totalCapacity=   8397824 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B
=== 3) Do chi phi cap phat 20.000 lan bo dem 4 KB (Heap vs Direct) ===
  allocate(4KB) x 20000:        14.28 ms
  allocateDirect(4KB) x 20000:  18.16 ms
  Tai dung 1 DirectBuffer:    1.87 ms (checksum=208)</div>
<p>Now run with <code>-Xmx64m -XX:MaxDirectMemorySize=4m 02-heap-vs-direct.java oom</code>:</p>
<div class="out">=== Tai hien OutOfMemoryError: Direct buffer memory ===
  Java Heap max (-Xmx): 64.0 MB
  Da cap phat DirectBuffer #1 (tong 1 MB off-heap)
  Da cap phat DirectBuffer #2 (tong 2 MB off-heap)
  Da cap phat DirectBuffer #3 (tong 3 MB off-heap)
  [OOM OFF-HEAP] OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)
  Luc sap, Java Heap moi dung: 4.41 MB / 64.0 MB
  [BufferPoolMXBean ngay luc OOM]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=   4  memoryUsed=   3153920 B  totalCapacity=   3153920 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B</div>
<p>Look at that line: <strong>Java Heap was only using 4.41 MB out of 64.0 MB</strong>, yet the JVM crashed with <code>OutOfMemoryError</code> because the off-heap direct pool hit its 4 MB ceiling! Also notice the allocation numbers (one run on JDK 21.0.9, macOS arm64; repeat run gave 13.38 ms / 16.41 ms / 1.56 ms): creating fresh direct buffers repeatedly is slower than heap allocation, whereas <strong>reusing a pooled direct buffer</strong> drops the cost from 18.16 ms down to 1.87 ms. That is the exact reason Netty ships <code>PooledByteBufAllocator</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — green Java heap graphs hide off-heap direct memory leaks until Docker kills the container (exit code 137).</strong> In a 512 MB Docker container on a VPS, setting <code>-Xmx384m</code> without capping <code>-XX:MaxDirectMemorySize</code> allows Netty/NIO direct buffers to grow up to another ~384 MB outside the heap. Your JVM heap chart stays flat and green, then the Linux OOM killer terminates the container with exit code 137 (covered in depth in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a>). Always cap <code>-XX:MaxDirectMemorySize</code> explicitly in containers, monitor <code>BufferPoolMXBean</code> (<code>jvm.buffer.memory.used</code> in Micrometer), and never pass <code>-XX:+DisableExplicitGC</code> if your stack relies on NIO direct buffers.</p></div>

<h3>3. FileChannel and MappedByteBuffer (memory-mapped files)</h3>
<p>Everyday analogy: classic <code>FileInputStream</code> is like reading a thick printed textbook one page at a time from front to back through a clerk. <code>FileChannel</code> lets you open any page by exact page number (<code>read(buf, offset)</code>) without disturbing another reader's bookmark. <code>MappedByteBuffer</code> goes one step further: it mounts the entire textbook onto your desk via the OS virtual memory system (<code>mmap</code>) so flipping to offset 100,000 is just a normal memory load instruction — the OS transparently faults pages in from disk and flushes dirty pages back.</p>
<p>From <code>00-javap-nio.txt</code>, <code>FileChannel</code> implements three powerful interfaces: <code>SeekableByteChannel</code>, <code>GatheringByteChannel</code>, and <code>ScatteringByteChannel</code>:</p>
<ul>
<li><strong>Thread-safe positional I/O:</strong> <code>read(ByteBuffer dst, long position)</code> and <code>write(ByteBuffer src, long position)</code> read/write at an explicit offset <em>without modifying</em> the channel's shared <code>position()</code>. Multiple threads can safely read different regions of the same <code>FileChannel</code> concurrently.</li>
<li><strong>Scattering Read &amp; Gathering Write:</strong> <code>channel.write(new ByteBuffer[]{header, body})</code> sends multiple buffers in a single vectored OS call (<code>writev</code>), and <code>channel.read(new ByteBuffer[]{header, body})</code> splits an incoming frame into header and body buffers without allocating a merged temporary array.</li>
<li><strong><code>force(boolean metaData)</code> and <code>FileLock</code>:</strong> <code>force(true)</code> flushes both file bytes and metadata (<code>fsync</code>) to durable storage; <code>tryLock()</code> acquires an OS-level advisory lock across separate processes (note: <code>FileLock</code> is per-JVM-process, <em>not</em> a lock between two threads in the same JVM — calling <code>tryLock()</code> twice on the same region in one JVM throws <code>OverlappingFileLockException</code>).</li>
<li><strong><code>MappedByteBuffer</code> via <code>FileChannel.map(MapMode, pos, size)</code>:</strong> maps a file region directly into the process's virtual address space. Once a page is resident in the OS page cache, reads and writes touch memory directly with <strong>no syscall per access</strong> — though the first touch to any unloaded page still triggers a <em>page fault</em> into the OS kernel. Apache Kafka and Lucene rely heavily on page cache and memory mapping for high-throughput storage.</li>
</ul>

<p>Let's run <code>03-filechannel-mmap.java</code> to exercise Gathering Write, Scattering Read, positional I/O, <code>FileLock</code>, and a real 100,000-random-read comparison between <code>FileChannel.read(buf, pos)</code> and <code>MappedByteBuffer</code> on a 4 MB file:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-filechannel-mmap.java — FileChannel (positional I/O, scatter/gather, FileLock) &amp; MappedByteBuffer</span>
import java.io.IOException;
import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

class FileChannelVaMmap {

    static void inMappedPool(String nhan) {
        for (BufferPoolMXBean pool : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("mapped".equals(pool.getName())) {
                System.out.printf("  [%s] mapped count=%d, memoryUsed=%d B%n",
                        nhan, pool.getCount(), pool.getMemoryUsed());
            }
        }
    }

    public static void main(String[] args) throws IOException {
        Path thuMuc = Files.createTempDirectory("jvc-nio-5-3-");
        Path tepFrame = thuMuc.resolve("ctcache.frame");
        Path tepMmap = thuMuc.resolve("ctcache.mmap");
        try {
            System.out.println("=== 1) FileChannel: Gathering Write, Scattering Read, Positional I/O &amp; FileLock ===");
            byte[] payload = "SET session:42 cuong_fptu".getBytes(StandardCharsets.UTF_8);
            ByteBuffer header = ByteBuffer.allocate(8);
            header.putInt(0x43544331); <span class="tok-comment">// magic "CTC1"</span>
            header.putInt(payload.length);
            header.flip();
            ByteBuffer body = ByteBuffer.wrap(payload);

            try (FileChannel ch = FileChannel.open(tepFrame,
                    StandardOpenOption.CREATE, StandardOpenOption.READ,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                try (FileLock khoa = ch.tryLock()) {
                    System.out.println("  tryLock() thanh cong: isValid=" + khoa.isValid() + ", isShared=" + khoa.isShared());
                    long daGhi = ch.write(new ByteBuffer[]{header, body}); <span class="tok-comment">// Gathering write</span>
                    ch.force(true);
                    System.out.println("  Gathering write da ghi: " + daGhi + " byte, channel.position()=" + ch.position());

                    ByteBuffer docTaiCho = ByteBuffer.allocate(payload.length);
                    ch.read(docTaiCho, 8L); <span class="tok-comment">// Positional read does NOT move channel.position()</span>
                    docTaiCho.flip();
                    System.out.println("  read(buf, pos=8) doc: &#92;""
                            + StandardCharsets.UTF_8.decode(docTaiCho)
                            + "&#92;" | channel.position() van la: " + ch.position());

                    ch.position(0);
                    ByteBuffer hDoc = ByteBuffer.allocate(8);
                    ByteBuffer bDoc = ByteBuffer.allocate(payload.length);
                    long daDoc = ch.read(new ByteBuffer[]{hDoc, bDoc}); <span class="tok-comment">// Scattering read</span>
                    hDoc.flip();
                    bDoc.flip();
                    int magic = hDoc.getInt();
                    int doDai = hDoc.getInt();
                    System.out.printf("  Scattering read: %d byte | magic=0x%X, len=%d, body=&#92;"%s&#92;"%n",
                            daDoc, magic, doDai, StandardCharsets.UTF_8.decode(bDoc));
                }
            }

            System.out.println("=== 2) MappedByteBuffer (mmap): anh xa tep 4 MB vao khong gian dia chi ===");
            int coTep = 4 * 1024 * 1024;
            try (FileChannel ch = FileChannel.open(tepMmap,
                    StandardOpenOption.CREATE, StandardOpenOption.READ,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                ch.write(ByteBuffer.wrap(new byte[]{0}), coTep - 1L);

                inMappedPool("Truoc map()");
                MappedByteBuffer mapped = ch.map(FileChannel.MapMode.READ_WRITE, 0, coTep);
                inMappedPool("Sau map(4 MB)");
                System.out.println("  isDirect=" + mapped.isDirect() + ", capacity=" + mapped.capacity() + " B");

                for (int i = 0; i &lt; coTep; i += 4) {
                    mapped.putInt(i, i ^ 0x5A5A5A5A);
                }
                mapped.put(0, (byte) 'M');
                mapped.put(1, (byte) 'M');
                mapped.put(2, (byte) 'A');
                mapped.put(3, (byte) 'P');
                mapped.force();

                ByteBuffer kiem = ByteBuffer.allocate(4);
                ch.read(kiem, 0);
                kiem.flip();
                System.out.println("  Doc lai 4 byte dau tu dia: &#92;"" + StandardCharsets.UTF_8.decode(kiem) + "&#92;"");

                int soBuoc = 100_000, stride = 4096;
                ByteBuffer buf4 = ByteBuffer.allocateDirect(4);
                long sumCh = 0, sumMm = 0;

                long t0 = System.nanoTime();
                for (int i = 0; i &lt; soBuoc; i++) {
                    int off = (int) (((long) i * stride) % (coTep - 4));
                    buf4.clear();
                    ch.read(buf4, off);
                    buf4.flip();
                    sumCh += buf4.getInt();
                }
                long msCh = System.nanoTime() - t0;

                long t1 = System.nanoTime();
                for (int i = 0; i &lt; soBuoc; i++) {
                    int off = (int) (((long) i * stride) % (coTep - 4));
                    sumMm += mapped.getInt(off);
                }
                long msMm = System.nanoTime() - t1;

                System.out.printf("  Doc ngau nhien %d lan (4B): FileChannel.read(pos)=%.2f ms | MappedByteBuffer=%.2f ms (khop=%s)%n",
                        soBuoc, msCh / 1e6, msMm / 1e6, sumCh == sumMm);
            }
        } finally {
            Files.deleteIfExists(tepFrame);
            Files.deleteIfExists(tepMmap);
            Files.deleteIfExists(thuMuc);
        }
    }
}</code></pre>
<div class="out">=== 1) FileChannel: Gathering Write, Scattering Read, Positional I/O &amp; FileLock ===
  tryLock() thanh cong: isValid=true, isShared=false
  Gathering write da ghi: 33 byte, channel.position()=33
  read(buf, pos=8) doc: "SET session:42 cuong_fptu" | channel.position() van la: 33
  Scattering read: 33 byte | magic=0x43544331, len=25, body="SET session:42 cuong_fptu"
=== 2) MappedByteBuffer (mmap): anh xa tep 4 MB vao khong gian dia chi ===
  [Truoc map()] mapped count=0, memoryUsed=0 B
  [Sau map(4 MB)] mapped count=1, memoryUsed=4194304 B
  isDirect=true, capacity=4194304 B
  Doc lai 4 byte dau tu dia: "MMAP"
  Doc ngau nhien 100000 lan (4B): FileChannel.read(pos)=54.95 ms | MappedByteBuffer=3.16 ms (khop=true)</div>
<p>In this <strong>single hot-cache run</strong> on the author's machine (JDK 21.0.9, macOS arm64; repeat run: 60.87 ms vs 3.73 ms), 100,000 random 4-byte reads took <strong>54.95 ms</strong> via <code>FileChannel.read(pos)</code> (100,000 syscalls) versus <strong>3.16 ms</strong> via <code>MappedByteBuffer</code>. Note that the 3.16 ms result reflects the <em>warm/hot</em> case — the 4 MB file had just been written right before the read loop, so every page was already resident in the OS page cache (no disk page faults). On a cold file, the first touch to each page still incurs a kernel page fault. Beyond that, <code>MappedByteBuffer</code> carries three real-world constraints you must know before using it:</p>
<ul>
<li><strong>2 GB ceiling per mapping:</strong> because <code>Buffer</code> uses a signed 32-bit <code>int</code> for <code>position</code>/<code>limit</code>/<code>capacity</code>, one <code>MappedByteBuffer</code> can map at most <code>Integer.MAX_VALUE</code> bytes (~2.14 GB).</li>
<li><strong>No public <code>unmap()</code> method:</strong> closing the <code>FileChannel</code> does <em>not</em> unmap the <code>MappedByteBuffer</code>! The mapping stays alive (and locks the file on Windows, or keeps virtual memory occupied on Linux) until GC collects the buffer and triggers its internal <code>Cleaner</code>.</li>
<li><strong>What happens if another process truncates the mapped file?</strong> Accessing a mapped page beyond the new file length triggers an OS <code>SIGBUS</code> signal — on HotSpot, <code>MappedByteBuffer</code> accesses typically turn this into an <code>InternalError</code> (<code>"a fault occurred in a recent unsafe memory access..."</code>) or can crash the JVM depending on the access path and platform; there is no reliable way to handle or recover from it in application code.</li>
<li><strong>The modern successor — Foreign Function &amp; Memory API (JEP 454, finalized in JDK 22):</strong> Notice in <code>00-javap-nio.txt</code> line 268 that <code>FileChannel</code> already has <code>map(MapMode, long, long, Arena)</code> returning a <code>MemorySegment</code> (preview in JDK 21, standard since JDK 22). <code>MemorySegment</code> represents a contiguous 64-bit-addressed memory region (no 2 GB limit!), and <code>Arena</code> controls its lifetime so unmapping happens deterministically the instant <code>try-with-resources</code> closes the arena:</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// JDK 22 standard API (JEP 454 — not executed on the author's JDK 21 machine)</span>
try (Arena arena = Arena.ofConfined()) {
    MemorySegment seg = fileChannel.map(FileChannel.MapMode.READ_WRITE, 0, sizeOver2GB, arena);
    int firstInt = seg.get(ValueLayout.JAVA_INT, 0);
} <span class="tok-comment">// Arena.close() deterministically unmaps immediately — no waiting for GC!</span></code></pre>

<h3>4. Zero-copy with FileChannel.transferTo()</h3>
<p>Everyday analogy: suppose a warehouse worker needs to move 1,000 boxes from an incoming truck directly onto an outgoing delivery van. Classic I/O carries every box into the office on the second floor, unpacks it onto a desk (Java heap), packs it back up, and carries it downstairs to the delivery van. <strong>Zero-copy</strong> (<code>FileChannel.transferTo()</code>) backs the two trucks tailgate-to-tailgate and slides the pallet straight from the OS page cache to the socket buffer — the JVM user-space never touches the payload bytes at all.</p>
<p>At the OS layer, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">OS 11.4</a> already covered <code>sendfile</code> and <code>copy_file_range</code>. Here is what changes inside your Java process when you replace a classic <code>read/write</code> loop with <code>FileChannel.transferTo(pos, count, target)</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Classic I/O via Java Heap (5 copies — 4 if ignoring hidden JDK copy; 4 context switches)</span><span class="lz-v">Disk → (DMA) → Kernel Page Cache → (CPU copy) → hidden JDK native/temp-direct staging ↔ JVM Heap <code>byte[]</code> (extra copy) → (CPU copy) → Kernel Socket Buffer → (DMA) → NIC.</span></div>
<div class="lz-layer"><span class="lz-k">NIO DirectByteBuffer (4 copies: 2 DMA + 2 CPU; 4 context switches)</span><span class="lz-v">Eliminates the hidden JDK heap↔temp-direct staging copy, leaving Disk → (DMA) → Page Cache → (CPU copy) → DirectByteBuffer (user space) → (CPU copy) → Socket Buffer → (DMA) → NIC.</span></div>
<div class="lz-layer"><span class="lz-k">FileChannel.transferTo() (Zero-copy: 2 DMA, 0 CPU copies; 2 context switches)</span><span class="lz-v">Disk → (DMA) → Kernel Page Cache → (kernel <code>sendfile</code> passes scatter-gather DMA descriptor) → (DMA) → NIC. JVM user space copies <strong>0 bytes</strong>!</span></div>
</div>

<p>Let's measure all three paths on a real 32 MB file — both disk-to-disk and file-to-TCP-socket on <code>127.0.0.1:18852</code> — in <code>04-zero-copy-transferto.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-zero-copy-transferto.java — Real 32 MB disk copy &amp; TCP loopback benchmark: Stream vs DirectBuf vs transferTo</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.channels.ServerSocketChannel;
import java.nio.channels.SocketChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

class ZeroCopyTransferTo {

    static long[] chepTransferTo(Path nguon, Path dich) throws IOException {
        long t0 = System.nanoTime();
        long soLanGoi = 0;
        try (FileChannel in = FileChannel.open(nguon, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(dich,
                     StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
            long size = in.size();
            long pos = 0;
            <span class="tok-comment">// MANDATORY while loop: transferTo() is allowed to transfer FEWER than count bytes per call!</span>
            while (pos &lt; size) {
                long moved = in.transferTo(pos, size - pos, out);
                soLanGoi++;
                if (moved == 0) throw new IOException(pos &gt;= in.size() ? "Unexpected EOF" : "No progress");
                pos += moved;
            }
        }
        return new long[]{System.nanoTime() - t0, soLanGoi};
    }

    static void guiQuaTcp(Path nguon, int cong, boolean dungTransferTo) throws Exception {
        long kichThuoc = Files.size(nguon);
        CountDownLatch serverSanSang = new CountDownLatch(1);
        AtomicLong tongNhan = new AtomicLong();

        Thread server = new Thread(() -&gt; {
            try (ServerSocketChannel ssc = ServerSocketChannel.open()) {
                ssc.bind(new InetSocketAddress("127.0.0.1", cong));
                serverSanSang.countDown();
                try (SocketChannel sc = ssc.accept()) {
                    ByteBuffer buf = ByteBuffer.allocateDirect(64 * 1024);
                    long dem = 0;
                    int n;
                    while ((n = sc.read(buf)) != -1) {
                        dem += n;
                        buf.clear();
                    }
                    tongNhan.set(dem);
                }
            } catch (IOException e) {
                e.printStackTrace();
            }
        }, "tcp-sink");
        server.setDaemon(true);
        server.start();
        if (!serverSanSang.await(5, java.util.concurrent.TimeUnit.SECONDS)) throw new IOException("Server timeout");

        long t0 = System.nanoTime();
        long soLanGoi = 0;
        try (FileChannel fc = FileChannel.open(nguon, StandardOpenOption.READ);
             SocketChannel client = SocketChannel.open(new InetSocketAddress("127.0.0.1", cong))) {
            if (dungTransferTo) {
                long pos = 0;
                while (pos &lt; kichThuoc) {
                    long moved = fc.transferTo(pos, kichThuoc - pos, client);
                    soLanGoi++;
                    if (moved == 0) throw new IOException(pos &gt;= fc.size() ? "Unexpected EOF" : "No progress");
                    pos += moved;
                }
            } else {
                ByteBuffer buf = ByteBuffer.allocate(8192);
                while (fc.read(buf) != -1) {
                    buf.flip();
                    while (buf.hasRemaining()) {
                        client.write(buf);
                        soLanGoi++;
                    }
                    buf.clear();
                }
            }
        }
        server.join(5000);
        if (server.isAlive() || tongNhan.get() != kichThuoc) throw new IOException("Incomplete transfer");
        long elapsed = System.nanoTime() - t0;
        String ten = dungTransferTo ? "FileChannel.transferTo -&gt; Socket" : "HeapByteBuffer(8KB) -&gt; Socket   ";
        System.out.printf("  %s | %6.2f ms | so lan goi ghi=%4d | nhan=%d B (khop=%s)%n",
                ten, elapsed / 1e6, soLanGoi, tongNhan.get(), tongNhan.get() == kichThuoc);
    }

    static void doDia(Path src, Path dst, boolean print) throws IOException {
        long t = System.nanoTime();
        try (var in = Files.newInputStream(src); var out = Files.newOutputStream(dst)) {
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) != -1;) out.write(buf, 0, n);
        }
        if (print) System.out.printf("  Classic Stream byte[8KB]:  %7.2f ms | kich thuoc dich=%d B%n",
                (System.nanoTime() - t) / 1e6, Files.size(dst));
        t = System.nanoTime();
        try (var in = FileChannel.open(src);
             var out = FileChannel.open(dst, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
            var b = ByteBuffer.allocateDirect(65536);
            while (in.read(b) != -1) {
                b.flip();
                while (b.hasRemaining()) out.write(b);
                b.clear();
            }
        }
        if (print) System.out.printf("  FileChannel DirectBuf 64KB:%7.2f ms | kich thuoc dich=%d B%n",
                (System.nanoTime() - t) / 1e6, Files.size(dst));
        long[] a = chepTransferTo(src, dst);
        if (print) System.out.printf("  FileChannel.transferTo():  %7.2f ms | so lan goi=%d | kich thuoc dich=%d B%n",
                a[0] / 1e6, a[1], Files.size(dst));
    }

    public static void main(String[] args) throws Exception {
        Path src = Files.createTempFile("nio", ".src");
        try {
            Path dst = Files.createTempFile("nio", ".dst");
            try {
                Files.write(src, new byte[32 * 1024 * 1024]);
                doDia(src, dst, false);
                System.out.println("=== 1) Chep tep 32 MB tren dia (sau 1 luot lam nong) ===");
                doDia(src, dst, true);
                if (Files.mismatch(src, dst) != -1) throw new IOException("Copy mismatch");
                System.out.println("=== 2) Gui tep 32 MB qua TCP loopback 127.0.0.1:18852 ===");
                guiQuaTcp(src, 18852, false);
                guiQuaTcp(src, 18852, true);
            } finally { Files.deleteIfExists(dst); }
        } finally { Files.deleteIfExists(src); }
    }
}</code></pre>
<p>Timings and call counts vary by machine and run.</p>
<div class="out">=== 1) Chep tep 32 MB tren dia (sau 1 luot lam nong) ===
  Classic Stream byte[8KB]:   106.76 ms | kich thuoc dich=33554432 B
  FileChannel DirectBuf 64KB:  44.86 ms | kich thuoc dich=33554432 B
  FileChannel.transferTo():    26.29 ms | so lan goi=1 | kich thuoc dich=33554432 B
=== 2) Gui tep 32 MB qua TCP loopback 127.0.0.1:18852 ===
  HeapByteBuffer(8KB) -&gt; Socket    |  40.03 ms | so lan goi ghi=4096 | nhan=33554432 B (khop=true)
  FileChannel.transferTo -&gt; Socket |   5.73 ms | so lan goi ghi=   1 | nhan=33554432 B (khop=true)</div>
<p>Read section 2 of that output (one run on JDK 21.0.9, macOS arm64; repeat run gave 31.28 ms vs 5.82 ms): sending 32 MB from a file to a TCP socket via an 8 KB heap buffer required <strong>4,096 write calls</strong> and <strong>40.03 ms</strong>, while <code>FileChannel.transferTo()</code> finished in <strong>5.73 ms</strong> with <strong>1 call</strong> and zero user-space payload copies. Keep in mind that 40.03 ms vs 5.73 ms comes from a single run on localhost loopback with the receiver on the same machine, not a universal speedup factor: <strong>on a real network, NIC bandwidth governs throughput, so the primary gain is saving CPU cycles and reducing GC pressure</strong>. In practice, Apache Kafka uses <code>FileChannel.transferTo()</code> on the consumer log-read path to stream log segments straight from the OS page cache to sockets (when TLS is not enabled on that connection), reducing CPU and GC overhead. (Note: when TLS encryption or on-the-fly GZIP compression is applied inside the JVM, the JVM must read bytes into user space to encrypt/compress them, so kernel zero-copy no longer applies unless offloaded to TLS termination like nginx or kTLS.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming one <code>transferTo(0, fileSize, target)</code> call transfers the entire file silently truncates large files in production.</strong> The Javadoc of <code>FileChannel.transferTo()</code> explicitly warns that it <em>may transfer fewer bytes than requested</em> — for example, OS kernels cap a single <code>sendfile</code> call (often 2 GB minus one page on Linux, or 8 MB chunks in older JDK builds), and a non-blocking <code>SocketChannel</code> stops as soon as the kernel send buffer fills up (returning <code>0</code> until <code>OP_WRITE</code> fires). For a stable file, stop at the original size. Advance only by positive counts. Zero before the end can mean early EOF (the file shrank) or no progress. For either blocking target here, fail explicitly. For a full non-blocking socket, keep the offset and resume on <code>OP_WRITE</code>.</p></div>

<h3>5. Non-blocking Selector: build a single-threaded echo server</h3>
<p>Everyday analogy: imagine a restaurant with 1,000 seated tables. Classic BIO hires 1,000 waiters — one waiter standing motionless beside each table waiting for the customer to look up. A <strong>Selector</strong> hires <em>one</em> attentive floor manager holding a call-button board: whenever any table presses its button (a new customer walks in = <code>OP_ACCEPT</code>, a table speaks an order = <code>OP_READ</code>, or the kitchen window opens for a delayed tray = <code>OP_WRITE</code>), the board lights up with <em>only</em> the active tables. The manager handles them quickly and returns to watching the board.</p>
<p>You already saw how Linux <code>epoll</code> and macOS <code>kqueue</code> work at the OS layer in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3</a>. In Java NIO, <code>Selector.open()</code> automatically picks the native OS provider (<code>sun.nio.ch.KQueueSelectorImpl</code> on macOS, <code>sun.nio.ch.EPollSelectorImpl</code> on Linux). Check the exact bitmask constants from <code>00-javap-nio.txt</code>:</p>
<div class="out">Compiled from "SelectionKey.java"
public abstract class java.nio.channels.SelectionKey {
  public static final int OP_READ = 1;
  public static final int OP_WRITE = 4;
  public static final int OP_CONNECT = 8;
  public static final int OP_ACCEPT = 16;
…
  public int interestOpsOr(int);
  public int interestOpsAnd(int);
…
  public final java.lang.Object attach(java.lang.Object);
  public final java.lang.Object attachment();
}</div>
<p>Four details separate a toy textbook Selector loop from a server that survives real traffic:</p>
<ol>
<li><strong>Mandatory <code>configureBlocking(false)</code>:</strong> calling <code>channel.register(selector, ...)</code> on a blocking channel immediately throws <code>IllegalBlockingModeException</code>.</li>
<li><strong>Mandatory <code>iterator.remove()</code> (or JDK 11's <code>select(Consumer&lt;SelectionKey&gt;)</code>):</strong> the Selector <em>adds</em> ready keys into <code>selectedKeys()</code>, but it <strong>never removes them</strong> for you. If you forget <code>it.remove()</code>, the next loop iteration re-processes stale keys forever (calling <code>accept()</code> when no client is waiting returns <code>null</code>, causing a <code>NullPointerException</code>!). From JDK 11 onward, <code>selector.select(key -&gt; ...)</code> automatically removes each key after your callback runs.</li>
<li><strong>Never leave <code>OP_WRITE</code> enabled permanently:</strong> a socket's kernel send buffer is almost always ready to accept bytes, so leaving <code>OP_WRITE</code> registered makes <code>select()</code> return immediately every microsecond and burn <strong>100% of a CPU core doing nothing</strong>. The right pattern (backpressure): try <code>channel.write(buf)</code> immediately; <em>only</em> if <code>buf.hasRemaining()</code> is still true (kernel send buffer full), enable <code>key.interestOpsOr(SelectionKey.OP_WRITE)</code>; and as soon as the write queue drains inside the <code>OP_WRITE</code> handler, immediately turn it back off with <code>key.interestOpsAnd(~SelectionKey.OP_WRITE)</code>.</li>
<li><strong>TCP is a byte stream, NOT a message stream (framing, UTF-8 safety, and max frame size):</strong> one <code>client.write("ECHO xin_chào&#92;n")</code> can arrive split into two packets (<strong>half-packet</strong>), or two separate writes can merge into one <code>read()</code> (<strong>sticky-packet</strong>: <code>"PING&#92;nECHO ok&#92;n"</code>). You must attach a per-connection state object via <code>key.attach(...)</code> that buffers incoming <strong>raw bytes</strong> and slices complete frames by delimiter (<code>&#92;n</code>) or length prefix before decoding UTF-8 — decoding each raw <code>read()</code> chunk directly with <code>UTF_8.decode()</code> would corrupt multi-byte UTF-8 characters split across two packets into replacement characters (<code>U+FFFD</code>) (alternatively, use a stateful <code>CharsetDecoder</code> carrying leftover bytes). Also always enforce a <strong>maximum line/frame length</strong> (e.g., 1 KB) and close the connection if exceeded — otherwise a misbehaving client that never sends <code>&#92;n</code> can exhaust server RAM!</li>
</ol>

<p><strong>Four core <code>Selector</code> mechanics frequently tested in interviews:</strong></p>
<ul>
<li><strong><code>select()</code> vs <code>select(timeout)</code> vs <code>selectNow()</code>:</strong> <code>select()</code> blocks indefinitely until at least one registered channel is ready (or woken up); <code>select(long timeout)</code> blocks at most <code>timeout</code> ms; <code>selectNow()</code> never blocks and returns immediately (returning <code>0</code> if nothing is ready).</li>
<li><strong><code>selector.wakeup()</code>:</strong> immediately unblocks a thread currently asleep in <code>select()</code> (used in <code>05-selector-echo-server.java</code> during graceful shutdown so the loop exits immediately instead of waiting out the 200 ms timeout). If no thread is currently inside <code>select()</code>, the <em>next</em> <code>select()</code> call returns right away.</li>
<li><strong>Thread safety in JDK 21.</strong> The selector and its registered key set (<code>keys()</code>) are thread-safe. Its selected (<code>selectedKeys()</code>) and cancelled key sets are not. Changes to registrations or interest sets during selection take effect on the next selection. Do not assume that <code>register()</code> waits for <code>select()</code> to return. One simple design is to enqueue work in a <code>ConcurrentLinkedQueue</code>, call <code>wakeup()</code> and let the loop register channels and iterate the selected keys.</li>
<li><strong><code>key.cancel()</code> and <code>key.isValid()</code>:</strong> calling <code>key.cancel()</code> (or closing the channel) marks the key invalid immediately (<code>isValid()</code> turns <code>false</code>) and places it in the cancelled-key set, but actual deregistration from OS <code>epoll</code>/<code>kqueue</code> completes on the <em>next</em> <code>select()</code> call. Always guard event dispatch with <code>if (!key.isValid()) continue;</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. selector.select()</span><span class="lz-t">Single thread sleeps in OS</span><span class="lz-d">Thread blocks inside <code>kqueue</code>/<code>epoll</code> consuming ~0% CPU until any registered channel has an event.</span></div>
<div class="lz-step"><span class="lz-k">2. OP_ACCEPT</span><span class="lz-t">Accept &amp; register client</span><span class="lz-d"><code>ssc.accept()</code> → <code>configureBlocking(false)</code> → register <code>OP_READ</code> with per-connection attachment.</span></div>
<div class="lz-step"><span class="lz-k">3. OP_READ + Framing</span><span class="lz-t">Read bytes &amp; split lines</span><span class="lz-d">If <code>read() == -1</code>, close socket. Otherwise append to connection buffer and extract complete <code>&#92;n</code> commands.</span></div>
<div class="lz-step"><span class="lz-k">4. Write or OP_WRITE</span><span class="lz-t">Drain queue with backpressure</span><span class="lz-d">Write immediately; if <code>hasRemaining()</code>, enable <code>OP_WRITE</code>. Once drained, clear <code>OP_WRITE</code> immediately.</span></div>
<div class="lz-step"><span class="lz-k">5. it.remove()</span><span class="lz-t">Clear handled key</span><span class="lz-d">Remove the key from <code>selectedKeys()</code> so the next <code>select()</code> cycle never re-fires stale events.</span></div>
</div>

<p>Let's run <code>05-selector-echo-server.java</code>: a complete single-threaded Selector server on <code>127.0.0.1:18853</code> serving 20 concurrent clients — including Client #0 splitting a multi-byte UTF-8 character (<code>'à'</code> = <code>0xC3 0xA0</code>) right down the middle across two packets 30 ms apart, Client #1 gluing two commands into one send (sticky-packet), and Client #2 acting as a slow reader requesting a 512 KB <code>BULK</code> payload with a small socket buffer so the server's <code>OP_WRITE</code> backpressure branch genuinely fires ON and OFF:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-selector-echo-server.java — Single-threaded NIO Selector server + byte-level UTF-8 framing (1 KB cap) + OP_WRITE backpressure</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.StandardSocketOptions;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class SelectorEchoServer {

    static final int PORT = 18853;
    static final int MAX_LINE_BYTES = 1024;
    static final byte[] BULK_PAYLOAD = ("B".repeat(512 * 1024) + "&#92;n").getBytes(StandardCharsets.UTF_8);

    static class TrangThaiKetNoi {
        final ByteBuffer docBuf = ByteBuffer.allocate(1024);
        final byte[] dongHienTai = new byte[MAX_LINE_BYTES];
        int doDaiDong = 0;
        final Queue&lt;ByteBuffer&gt; hangDoiGhi = new ArrayDeque&lt;&gt;();
    }

    static String client(int id) throws Exception {
        try (Socket socket = new Socket("127.0.0.1", PORT)) {
            socket.setSoTimeout(10000);
            var out = socket.getOutputStream();
            var in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            String request = switch (id) {
                case 0 -&gt; "ECHO xin_chào_half&#92;n";
                case 1 -&gt; "PING&#92;nECHO sticky_ok&#92;n";
                case 2 -&gt; "BULK&#92;n";
                default -&gt; "ECHO client-" + id + "&#92;n";
            };
            byte[] b = request.getBytes(StandardCharsets.UTF_8);
            if (id == 0) {
                int cut = "ECHO xin_ch".length() + 1;
                out.write(b, 0, cut);
                Thread.sleep(30);
                out.write(b, cut, b.length - cut);
            } else out.write(b);
            if (id == 2) Thread.sleep(150);
            String reply = Objects.requireNonNull(in.readLine());
            if (id == 1) reply = List.of(reply, in.readLine()).toString();
            String expected = switch (id) {
                case 0 -&gt; "xin_chào_half";
                case 1 -&gt; "[PONG, sticky_ok]";
                case 2 -&gt; "B".repeat(512 * 1024);
                default -&gt; "client-" + id;
            };
            if (!reply.equals(expected)) throw new IOException("Wrong reply " + id);
            return switch (id) {
                case 0 -&gt; "half-packet UTF-8 -&gt; " + reply;
                case 1 -&gt; "sticky-packet -&gt; " + reply;
                case 2 -&gt; "slow-reader (OP_WRITE) -&gt; nhan " + reply.length() + " B";
                default -&gt; reply;
            };
        }
    }

    public static void main(String[] args) throws Exception {
        try (var sel = Selector.open(); var server = ServerSocketChannel.open();
             var clients = Executors.newVirtualThreadPerTaskExecutor()) {
            server.bind(new InetSocketAddress("127.0.0.1", PORT));
            server.configureBlocking(false);
            server.register(sel, SelectionKey.OP_ACCEPT);
            System.out.println("=== 1) Khoi dong may chu NIO Selector 1 luong tren 127.0.0.1:18853 ===");
            System.out.println("  Selector implementation: " + sel.getClass().getName());
            System.out.println("=== 2) Gui thu 20 client dong thoi (cat doi UTF-8, dinh goi &amp; client doc cham kich OP_WRITE) ===");
            var commands = new AtomicInteger();
            var on = new AtomicInteger();
            var off = new AtomicInteger();
            var results = new ArrayList&lt;CompletableFuture&lt;String&gt;&gt;();
            for (int i = 0; i &lt; 20; i++) {
                int id = i;
                results.add(CompletableFuture.supplyAsync(() -&gt; {
                    try { return client(id); }
                    catch (Exception e) { throw new CompletionException(e); }
                }, clients));
            }
            var done = CompletableFuture.allOf(results.toArray(CompletableFuture[]::new));
            done.whenComplete((v, e) -&gt; sel.wakeup());
            Thread.currentThread().setName("nio-selector-loop");
            int accepted = 0;
            try {
                while (!done.isDone()) {
                    sel.select(200);
                    var it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey key = it.next();
                        it.remove();
                        if (!key.isValid()) continue;
                        if (key.isAcceptable()) {
                            var ch = server.accept();
                            if (ch == null) continue;
                            ch.configureBlocking(false);
                            ch.setOption(StandardSocketOptions.SO_SNDBUF, 8192);
                            ch.register(sel, SelectionKey.OP_READ, new TrangThaiKetNoi());
                            accepted++;
                            continue;
                        }
                        try {
                            if (key.isReadable()) xuLyDoc(key, commands, on);
                            if (key.isValid() &amp;&amp; key.isWritable()) xuLyGhi(key, off);
                        } catch (IOException e) { key.channel().close(); }
                    }
                }
                for (int i = 0; i &lt; results.size(); i++) {
                    String reply = results.get(i).get();
                    if (i &lt; 4) System.out.println("  Client #" + i + ": " + reply);
                }
                System.out.println("=== 3) Thong ke may chu ===");
                System.out.println("  So luong may chu xu ly su kien: 1 [" + Thread.currentThread().getName() + "]");
                System.out.println("  Tong ket noi phuc vu: " + accepted + " | tong lenh xu ly: " + commands);
                System.out.println("  Client nhan phan hoi thanh cong: " + results.size() + "/20 | bat OP_WRITE: " + on + " | tat OP_WRITE: " + off);
            } finally {
                for (var key : sel.keys()) key.channel().close();
            }
        }
    }

    static void xuLyDoc(SelectionKey key, AtomicInteger tongLenh, AtomicInteger soLanBatOpWrite) throws IOException {
        SocketChannel ch = (SocketChannel) key.channel();
        TrangThaiKetNoi st = (TrangThaiKetNoi) key.attachment();
        int n = ch.read(st.docBuf);
        if (n == -1) {
            key.cancel();
            ch.close();
            return;
        }
        if (n == 0) return;

        st.docBuf.flip();
        while (st.docBuf.hasRemaining()) {
            byte b = st.docBuf.get();
            if (b == '&#92;n') {
                <span class="tok-comment">// Decode UTF-8 only after assembling a complete line at byte level (safe for split multi-byte UTF-8)</span>
                String dong = new String(st.dongHienTai, 0, st.doDaiDong, StandardCharsets.UTF_8).trim();
                st.doDaiDong = 0;
                tongLenh.incrementAndGet();
                if (dong.equals("BULK")) {
                    st.hangDoiGhi.add(ByteBuffer.wrap(BULK_PAYLOAD));
                } else {
                    String phanHoi = dong.equals("PING") ? "PONG&#92;n"
                            : dong.startsWith("ECHO ") ? dong.substring(5) + "&#92;n"
                            : "ERR unknown&#92;n";
                    st.hangDoiGhi.add(ByteBuffer.wrap(phanHoi.getBytes(StandardCharsets.UTF_8)));
                }
            } else {
                if (st.doDaiDong &gt;= MAX_LINE_BYTES) {
                    <span class="tok-comment">// Reject clients exceeding 1 KB without '&#92;n' to prevent unbounded memory growth</span>
                    key.cancel();
                    ch.close();
                    return;
                }
                st.dongHienTai[st.doDaiDong++] = b;
            }
        }
        st.docBuf.clear();

        <span class="tok-comment">// Try writing immediately; ONLY enable OP_WRITE if the OS send buffer is full</span>
        if (!ghiHetHangDoi(ch, st) &amp;&amp; (key.interestOps() &amp; SelectionKey.OP_WRITE) == 0) {
            soLanBatOpWrite.incrementAndGet();
            key.interestOpsOr(SelectionKey.OP_WRITE);
        }
    }

    static void xuLyGhi(SelectionKey key, AtomicInteger soLanTatOpWrite) throws IOException {
        SocketChannel ch = (SocketChannel) key.channel();
        TrangThaiKetNoi st = (TrangThaiKetNoi) key.attachment();
        if (ghiHetHangDoi(ch, st)) {
            <span class="tok-comment">// MUST turn off OP_WRITE once queue drains, otherwise select() spins at 100% CPU!</span>
            key.interestOpsAnd(~SelectionKey.OP_WRITE);
            soLanTatOpWrite.incrementAndGet();
        }
    }

    static boolean ghiHetHangDoi(SocketChannel ch, TrangThaiKetNoi st) throws IOException {
        while (!st.hangDoiGhi.isEmpty()) {
            ByteBuffer head = st.hangDoiGhi.peek();
            ch.write(head);
            if (head.hasRemaining()) {
                return false;
            }
            st.hangDoiGhi.poll();
        }
        return true;
    }
}</code></pre>
<p>The selector implementation depends on the OS. TCP may combine writes, and the number of OP_WRITE cycles depends on buffering and timing.</p>
<div class="out">=== 1) Khoi dong may chu NIO Selector 1 luong tren 127.0.0.1:18853 ===
  Selector implementation: sun.nio.ch.KQueueSelectorImpl
=== 2) Gui thu 20 client dong thoi (cat doi UTF-8, dinh goi &amp; client doc cham kich OP_WRITE) ===
  Client #0: half-packet UTF-8 -&gt; xin_chào_half
  Client #1: sticky-packet -&gt; [PONG, sticky_ok]
  Client #2: slow-reader (OP_WRITE) -&gt; nhan 524288 B
  Client #3: client-3
=== 3) Thong ke may chu ===
  So luong may chu xu ly su kien: 1 [nio-selector-loop]
  Tong ket noi phuc vu: 20 | tong lenh xu ly: 21
  Client nhan phan hoi thanh cong: 20/20 | bat OP_WRITE: 1 | tat OP_WRITE: 1</div>
<p>Look at that output: <strong>one single thread</strong> (<code>nio-selector-loop</code>) backed by macOS <code>KQueueSelectorImpl</code> handled 20 concurrent TCP clients and 21 commands, reassembled Client #0's split multi-byte UTF-8 half-packet cleanly without corruption (<code>"xin_chào_half"</code>), split Client #1's merged sticky-packet (<code>[PONG, sticky_ok]</code>), and genuinely exercised the <code>OP_WRITE</code> backpressure cycle on slow-reader Client #2 (<code>bat OP_WRITE: 1 | tat OP_WRITE: 1</code> while streaming 524,288 B). This exact single-threaded Reactor loop is the skeleton behind Netty's <code>NioEventLoop</code>, Redis's event loop, and one of the two architecture choices you will evaluate for your capstone project <strong>CTCache</strong> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">lesson 14.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — blocking inside the Selector thread freezes EVERY connected client, and raw Selector has subtle OS bugs.</strong> First, because one thread serves all sockets, putting a 200 ms JDBC query or heavy JSON parse directly inside <code>xuLyDoc()</code> stalls all 19 other connections — real Reactor servers (like Netty) separate fast I/O <code>EventLoop</code> threads from business worker pools. Second, raw Java NIO on Linux historically suffered from the well-known <code>epoll</code> busy-spin bug where <code>selector.select()</code> returns <code>0</code> immediately in a tight loop and pegs CPU at 100%; production frameworks like Netty explicitly detect repeated zero-return cycles and transparently rebuild a fresh <code>Selector</code>. That is why in real backend jobs you understand <code>Selector</code> deeply, but use <strong>Netty</strong> (or Tomcat/Undertow/Virtual Threads) rather than maintaining raw <code>Selector</code> code from scratch.</p></div>

<h3>6. BIO vs NIO vs AIO — and how JDK 21 Virtual Threads reshape the trade-off</h3>
<p>Java actually ships <strong>three</strong> I/O API families — plus a fourth game-changing option since JDK 21:</p>
<ul>
<li><strong>BIO (Blocking I/O — <code>java.io</code>, <code>ServerSocket</code>, <code>Socket</code>):</strong> Synchronous and blocking. Easy to read and debug, but with classic OS platform threads, 10,000 idle connections demand 10,000 OS threads (~gigabytes of stack + scheduler overhead).</li>
<li><strong>NIO (Non-blocking I/O — <code>java.nio</code>, <code>Channel</code>, <code>ByteBuffer</code>, <code>Selector</code>):</strong> Synchronous, non-blocking, <strong>readiness-based</strong> multiplexing. The OS taps you on the shoulder to say "socket X has data ready now", and your thread then calls <code>read()</code> to copy it in. Scales to tens of thousands of connections on a handful of threads (the foundation of Netty, Kafka, Tomcat NIO, Undertow, Spring WebFlux), at the cost of complex state-machine / callback code.</li>
<li><strong>AIO (Asynchronous I/O — NIO.2 in JDK 7: <code>AsynchronousSocketChannel</code>, <code>AsynchronousServerSocketChannel</code>, <code>AsynchronousFileChannel</code>):</strong> Asynchronous, <strong>completion-based</strong>. Instead of asking "is it ready?", you hand an empty buffer plus a <code>CompletionHandler</code> (or receive a <code>Future&lt;Integer&gt;</code>) up front, and the OS/runtime invokes your callback only <em>after</em> the bytes have already been transferred. Why is Java AIO rarely used in Linux production servers (and why did Netty drop its AIO transport)? On Windows, the kernel offers native <strong>IOCP (I/O Completion Ports)</strong> — a kernel completion queue where the OS finishes network reads/writes itself and posts completed results for threads to pick up, rather than merely signaling readiness like Linux <code>epoll</code>. Linux traditionally lacked an equally efficient native kernel socket AIO, so JDK's Linux AIO implementation emulates completion on top of <code>epoll</code> plus an internal thread pool, adding callback complexity without beating well-tuned Netty NIO.</li>
<li><strong>BIO + Virtual Threads (JDK 21, JEP 444):</strong> You write simple, readable blocking code (<code>ServerSocket</code> / <code>InputStream</code>). <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a> will dive deep into the internals (unmounting and the internal NIO poller); for now, all you need to know is that <strong>when a virtual thread waits on I/O, it does not hold an OS thread</strong> — the JVM frees the OS thread to run other virtual threads, giving you BIO readability with NIO-grade concurrency!</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BIO + Platform Threads</div><div class="lz-nsub">Simple blocking code; fine for low concurrency (dozens–hundreds of connections), hits OS thread ceiling at C10K.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">NIO Selector / Netty</div><div class="lz-nsub">Readiness-based non-blocking multiplexing; ultra-low overhead for proxies, gateways, brokers (Kafka), and custom binary servers.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">NIO.2 AIO (Asynchronous*Channel)</div><div class="lz-nsub">Completion-based callbacks/Futures; rare on Linux servers because JDK emulates it via epoll + worker pool anyway.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">BIO + Virtual Threads (JDK 21+)</div><div class="lz-nsub">Blocking imperative code backed by JVM's internal NIO poller — the modern default for high-concurrency business web APIs.</div></div></div>
</div>

<table>
<thead>
<tr><th>Criterion</th><th>BIO (Platform Thread)</th><th>NIO (<code>Selector</code>)</th><th>AIO (NIO.2)</th><th>BIO + Virtual Threads (JDK 21)</th></tr>
</thead>
<tbody>
<tr><td>Wait model</td><td>Synchronous blocking</td><td>Synchronous non-blocking (readiness)</td><td>Asynchronous (completion)</td><td>Looks blocking; JVM parks via NIO poller</td></tr>
<tr><td>Data unit</td><td>Stream (1-way)</td><td>Buffer + Channel (2-way)</td><td>Buffer + <code>CompletionHandler</code>/<code>Future</code></td><td>Stream or Channel</td></tr>
<tr><td>Code complexity</td><td>Low (linear code)</td><td>High (state machine, framing, <code>OP_WRITE</code>)</td><td>High (nested callbacks)</td><td>Low (linear code)</td></tr>
<tr><td>High concurrency (10k sockets)</td><td>Poor (10k OS threads)</td><td>Excellent (few event-loop threads)</td><td>Moderate (extra pool/dispatch on Linux)</td><td>Excellent (millions of light virtual threads)</td></tr>
<tr><td>Typical ecosystem</td><td>Legacy servlets, simple CLI</td><td>Netty, Kafka, Tomcat NIO, WebFlux</td><td>Niche Windows IOCP / async file tasks</td><td>Modern Spring Boot 3.2+ / JDK 21+ services</td></tr>
</tbody>
</table>

<p>Let's run <code>06-bio-nio-aio-so-sanh.java</code> to see Java AIO's <code>CompletionHandler</code> executing on its internal worker pool, <code>AsynchronousFileChannel</code> returning a <code>Future</code>, and 20 slow 80 ms connections finishing in 1,727 ms on single-threaded BIO vs 91 ms on JDK 21 Virtual Threads:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-bio-nio-aio-so-sanh.java — NIO.2 AIO (AsynchronousSocketChannel &amp; AsynchronousFileChannel) + BIO vs Virtual Threads</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Set;
import java.util.concurrent.*;

class BioNioAioSoSanh {

    static void chayDemoAioSocket() throws Exception {
        Set&lt;String&gt; luongCallback = ConcurrentHashMap.newKeySet();
        CountDownLatch xong = new CountDownLatch(1);
        AsynchronousChannelGroup nhom = AsynchronousChannelGroup.withFixedThreadPool(2, r -&gt; {
            Thread t = new Thread(r, "aio-worker-" + System.nanoTime() % 1000);
            t.setDaemon(true);
            return t;
        });

        try (AsynchronousServerSocketChannel server = AsynchronousServerSocketChannel.open(nhom)) {
            server.bind(new InetSocketAddress("127.0.0.1", 18854));
            server.accept(null, new CompletionHandler&lt;AsynchronousSocketChannel, Void&gt;() {
                @Override
                public void completed(AsynchronousSocketChannel ch, Void att) {
                    luongCallback.add("accept@" + Thread.currentThread().getName());
                    ByteBuffer buf = ByteBuffer.allocate(9);
                    ch.read(buf, buf, new CompletionHandler&lt;Integer, ByteBuffer&gt;() {
                        @Override
                        public void completed(Integer n, ByteBuffer b) {
                            luongCallback.add("read@" + Thread.currentThread().getName());
                            if (n &lt; 0) { xong.countDown(); return; }
                            if (b.hasRemaining()) { ch.read(b, b, this); return; }
                            b.flip();
                            ch.write(b, b, new CompletionHandler&lt;Integer, ByteBuffer&gt;() {
                                @Override
                                public void completed(Integer w, ByteBuffer b2) {
                                    luongCallback.add("write@" + Thread.currentThread().getName());
                                    if (b2.hasRemaining()) { ch.write(b2, b2, this); return; }
                                    try { ch.close(); } catch (IOException ignored) {}
                                    xong.countDown();
                                }
                                @Override public void failed(Throwable exc, ByteBuffer b2) { xong.countDown(); }
                            });
                        }
                        @Override public void failed(Throwable exc, ByteBuffer b) { xong.countDown(); }
                    });
                }
                @Override public void failed(Throwable exc, Void att) { xong.countDown(); }
            });
            try (var client = new Socket("127.0.0.1", 18854)) {
                client.setSoTimeout(5000);
                client.getOutputStream().write("HELLO_AIO".getBytes(StandardCharsets.UTF_8));
                byte[] data = client.getInputStream().readNBytes(9);
                String echo = new String(data, StandardCharsets.UTF_8);
                if (!xong.await(5, TimeUnit.SECONDS) || !echo.equals("HELLO_AIO")) throw new IOException("Echo failed");
                System.out.printf("  Client AIO nhan (%dB): &#92;"%s&#92;"%n", data.length, echo);
                System.out.println("  Cac callback AIO da chay tren luong: " + luongCallback);
            }
        } finally { nhom.shutdownNow(); }
    }

    static long bio(boolean virtual) throws Exception {
        long t = System.nanoTime();
        try (var server = new ServerSocket();
             var clients = Executors.newVirtualThreadPerTaskExecutor();
             var handlers = virtual ? Executors.newVirtualThreadPerTaskExecutor() : Executors.newSingleThreadExecutor()) {
            server.bind(new InetSocketAddress("127.0.0.1", 18855));
            server.setSoTimeout(5000);
            var replies = new java.util.ArrayList&lt;Future&lt;Integer&gt;&gt;();
            for (int i = 0; i &lt; 20; i++) replies.add(clients.submit(() -&gt; {
                try (var c = new Socket("127.0.0.1", 18855)) {
                    c.setSoTimeout(5000);
                    return c.getInputStream().read();
                }
            }));
            for (int i = 0; i &lt; 20; i++) {
                var socket = server.accept();
                handlers.submit(() -&gt; {
                    try (socket) {
                        Thread.sleep(80);
                        socket.getOutputStream().write(1);
                    }
                    return null;
                });
            }
            for (var reply : replies) if (reply.get() != 1) throw new IOException("Incomplete response");
        }
        return (System.nanoTime() - t) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) NIO.2 AIO: AsynchronousServerSocketChannel + CompletionHandler ===");
        chayDemoAioSocket();
        System.out.println("=== 2) NIO.2 AIO: AsynchronousFileChannel doc bat dong bo tra Future ===");
        Path file = Files.createTempFile("wal", ".txt");
        try {
            Files.writeString(file, "CTCache WAL record #1: SET user:1 Cuong&#92;n");
            try (var ch = AsynchronousFileChannel.open(file, StandardOpenOption.READ)) {
                var buf = ByteBuffer.allocate(64);
                while (buf.hasRemaining() &amp;&amp; ch.read(buf, buf.position()).get() &gt; 0) {}
                System.out.printf("  AsynchronousFileChannel doc %dB: &#92;"%s&#92;"%n", buf.position(),
                        StandardCharsets.UTF_8.decode(buf.flip()).toString().stripTrailing());
            }
        } finally { Files.deleteIfExists(file); }
        System.out.println("=== 3) BIO co dien (1 luong) vs BIO + Virtual Threads (JDK 21): 20 ket noi cham 80ms ===");
        System.out.printf("  BIO 1 luong tuan tu (20 ket noi x 80ms): %8d ms%n", bio(false));
        System.out.printf("  BIO + Virtual Threads (20 ket noi x 80ms): %6d ms%n", bio(true));
    }
}</code></pre>
<p>Timings, thread names and callback set order vary between runs.</p>
<div class="out">=== 1) NIO.2 AIO: AsynchronousServerSocketChannel + CompletionHandler ===
  Client AIO nhan (9B): "HELLO_AIO"
  Cac callback AIO da chay tren luong: [read@aio-worker-875, write@aio-worker-875, accept@aio-worker-291]
=== 2) NIO.2 AIO: AsynchronousFileChannel doc bat dong bo tra Future ===
  AsynchronousFileChannel doc 40B: "CTCache WAL record #1: SET user:1 Cuong"
=== 3) BIO co dien (1 luong) vs BIO + Virtual Threads (JDK 21): 20 ket noi cham 80ms ===
  BIO 1 luong tuan tu (20 ket noi x 80ms):     1727 ms
  BIO + Virtual Threads (20 ket noi x 80ms):     91 ms</div>
<p>Notice two immediate takeaways from that run: first, AIO's nested <code>CompletionHandler</code> callbacks (classic "callback hell") ran across worker threads inside <code>AsynchronousChannelGroup</code> (<code>aio-worker-291</code>, <code>aio-worker-875</code>); second, 20 connections sleeping 80 ms each took <strong>1,727 ms</strong> sequentially on one BIO thread versus <strong>91 ms</strong> with JDK 21 Virtual Threads — while keeping the exact same simple blocking <code>Socket</code> code!</p>

<h3>7. Comparison with Node.js</h3>
<p>Since you already build and operate Node.js/Express services (like cuongthai.com on a VPS), Java NIO maps almost one-to-one onto primitives you already use daily:</p>
<ul>
<li><strong>Node.js <code>Buffer</code> ↔ Java <code>DirectByteBuffer</code>:</strong> Node's <code>Buffer</code> (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 — Buffer</a>) allocates raw binary memory <em>outside</em> the V8 heap — where small <code>Buffer.allocUnsafe()</code> allocations slice from an 8 KB slab pool, whereas <code>Buffer.alloc()</code> allocates fresh zero-filled memory outside the pool — much like Java's <code>DirectByteBuffer</code> (and Netty's pooled <code>ByteBuf</code>) sitting outside the JVM heap. Both require off-heap monitoring because V8/JVM heap metrics alone will not warn you before a container hits its memory limit.</li>
<li><strong>Node.js <code>libuv</code> event loop ↔ Java NIO <code>Selector</code>:</strong> Node's single-threaded event loop uses <code>epoll</code> (Linux) / <code>kqueue</code> (macOS) for network sockets and offloads blocking disk I/O to a small <code>libuv</code> thread pool. Java's <code>Selector</code> wraps the exact same <code>epoll</code>/<code>kqueue</code> syscalls — except Java lets you run multiple Reactor event loops across all CPU cores in one process (like Netty's boss/worker <code>EventLoopGroup</code>) or drop callbacks altogether with JDK 21 Virtual Threads.</li>
</ul>

<h3>8. How teams do this at work</h3>
<div class="note-ct">When shipping Java backend services in Docker on a VPS or during an OJT internship at an outsourcing company, engineering teams follow five concrete NIO rules:</div>
<ul>
<li><strong>Do not write raw <code>Selector</code> servers for standard web APIs:</strong> use <strong>Netty</strong> (for custom TCP/binary protocols, API gateways, WebSockets), <strong>Tomcat/Undertow</strong> (Spring MVC, optionally with Virtual Threads on Java 21+), or <strong>Spring WebFlux</strong> (when the entire downstream chain is reactive). Knowing raw <code>Selector</code> is how you debug Netty/Tomcat stalls, <code>OP_WRITE</code> backpressure, and framing bugs — not because you hand-roll <code>Selector</code> in CRUD tickets.</li>
<li><strong>Always cap and monitor off-heap memory in Docker:</strong> set both <code>-Xmx</code> and <code>-XX:MaxDirectMemorySize</code> explicitly so <code>heap + metaspace + direct + thread stacks + code cache</code> stays comfortably below the container's cgroup memory limit; export <code>BufferPoolMXBean</code> metrics (<code>jvm.buffer.memory.used</code> for <code>direct</code> and <code>mapped</code>) to Prometheus/Grafana.</li>
<li><strong>Pool direct buffers and audit leaks:</strong> never call <code>ByteBuffer.allocateDirect()</code> inside a per-request hot loop. When using Netty, enable <code>-Dio.netty.leakDetection.level=PARANOID</code> in staging/CI tests to catch missing <code>ReferenceCountUtil.release()</code> calls before they reach production.</li>
<li><strong>Use <code>FileChannel.transferTo()</code> for static/media/segment streaming:</strong> when serving large unencrypted files or replicating append-only logs (like Kafka or CTCache snapshots), loop <code>transferTo()</code> until all bytes move; when serving HTTPS to browsers, terminate TLS at nginx/ALB or let nginx serve static assets via <code>sendfile on;</code>.</li>
<li><strong>PR review checklist for NIO code:</strong> verify every <code>ByteBuffer</code> has a clear ownership/flip contract, every <code>transferTo()</code> is inside a <code>while</code> loop, every <code>Selector</code> loop removes keys and clears <code>OP_WRITE</code> when drained, no blocking DB/HTTP calls run on an I/O event-loop thread, and <code>MappedByteBuffer</code> is never used on untrusted or externally-truncated files.</li>
</ul>

<h3>9. What interviewers will ask (1–4 years experience)</h3>
<p>Core OOP/Spring questions are already in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview 4.5</a>. Here are five Java NIO interview questions spanning fresher to 3–4 years backend level:</p>
<ol>
<li><strong>[Fresher / 1 year] Explain <code>position</code>, <code>limit</code>, and <code>capacity</code> in <code>ByteBuffer</code>, and how <code>flip()</code>, <code>clear()</code>, <code>rewind()</code>, and <code>compact()</code> differ.</strong><br>
<em>Model answer:</em> <code>capacity</code> is the immutable total size; <code>limit</code> is the first index you must not read/write; <code>position</code> is the next index to read/write, always obeying <code>0 &lt;= mark &lt;= position &lt;= limit &lt;= capacity</code>. <code>flip()</code> switches from write to read (<code>limit = position; position = 0</code>); <code>rewind()</code> re-reads the same valid window (<code>position = 0</code>, keeping <code>limit</code>); <code>clear()</code> logically resets for fresh writing (<code>position = 0; limit = capacity</code>) without zeroing bytes; <code>compact()</code> shifts unread bytes <code>[position, limit)</code> to index 0 and sets <code>position = remaining, limit = capacity</code> so you can append more data without losing the unread tail.<br>
<em>Follow-up "why":</em> What happens if you read 10 bytes from a socket into a 64-byte buffer, parse 6 bytes (one complete message), and call <code>clear()</code> instead of <code>compact()</code> before the next socket read? (You permanently lose the 4 bytes belonging to the start of the next TCP message, corrupting protocol framing.)<br>
<em>Common mistake:</em> Claiming <code>clear()</code> erases the backing byte array to zeros, or confusing <code>flip()</code> with <code>rewind()</code>.</li>

<li><strong>[1–2 years] What is the difference between <code>HeapByteBuffer</code> and <code>DirectByteBuffer</code>? Why can a JVM throw <code>OutOfMemoryError: Direct buffer memory</code> when the Java heap is 90% free?</strong><br>
<em>Model answer:</em> <code>HeapByteBuffer</code> wraps a normal <code>byte[]</code> inside the Java heap (<code>-Xmx</code>), so channel I/O must copy it into a temporary direct buffer because GC can relocate heap arrays. <code>DirectByteBuffer</code> allocates native off-heap memory outside <code>-Xmx</code> (tracked by <code>-XX:MaxDirectMemorySize</code>), leaving only a tiny shell object holding a native <code>address</code> and a <code>Cleaner</code> on the heap. Because the heap shell is tiny, off-heap buffers can hit <code>MaxDirectMemorySize</code> while the Java heap looks nearly empty — or exceed the Docker container limit and trigger OOMKilled (137).<br>
<em>Follow-up "why":</em> Why shouldn't you call <code>ByteBuffer.allocateDirect()</code> inside every HTTP request handler, and why is <code>-XX:+DisableExplicitGC</code> dangerous with direct buffers? (Allocating/freeing native memory + registering a <code>Cleaner</code> is much slower than TLAB heap allocation, so direct buffers should be pooled; and the JDK calls <code>System.gc()</code> as a last resort to reclaim unreferenced direct buffers when approaching <code>MaxDirectMemorySize</code>, which <code>-XX:+DisableExplicitGC</code> blocks.)<br>
<em>Common mistake:</em> Answering "DirectByteBuffer is always faster so use it everywhere", or forgetting that off-heap memory still counts toward container RSS.</li>

<li><strong>[2–3 years] How does <code>FileChannel.transferTo()</code> achieve zero-copy, and what bug happens if you call it only once without a loop?</strong><br>
<em>Model answer:</em> Classic I/O via Java heap <code>byte[]</code> reads disk data into kernel page cache, copies it through the JDK's hidden native/temp-direct staging buffer into the Java heap, copies it back to the kernel socket buffer, and DMA-transfers it to the NIC (5 copies — or 4 if ignoring the hidden JDK staging copy: 2 DMA + 2 CPU — and 4 context switches; <code>DirectByteBuffer</code> drops the hidden copy down to 4 copies: 2 DMA + 2 CPU). <code>FileChannel.transferTo()</code> invokes OS primitives like Linux <code>sendfile</code> so data moves directly from page cache to the NIC via scatter-gather DMA without crossing into JVM user space (2 DMA copies, 0 CPU copies, 2 context switches). However, <code>transferTo()</code> is permitted to transfer fewer bytes than <code>count</code> (due to OS chunk limits or a full non-blocking socket buffer), so calling it once without a <code>while (pos &lt; size)</code> loop silently truncates large files.<br>
<em>Follow-up "why":</em> When can <code>transferTo()</code> <em>not</em> give you zero-copy? (When the JVM itself must inspect or transform the bytes — e.g., in-JVM TLS encryption or GZIP compression — or when the target channel is not a native file/socket channel.)<br>
<em>Common mistake:</em> Thinking zero-copy literally means zero hardware transfers (DMA transfers between disk/RAM/NIC still happen; "zero-copy" means zero unnecessary CPU copies into/out of user space).</li>

<li><strong>[2–3 years] In a Java NIO <code>Selector</code> server, name three classic bugs that cause 100% CPU usage or corrupted messages.</strong><br>
<em>Model answer:</em> (1) Leaving <code>SelectionKey.OP_WRITE</code> permanently registered causes <code>select()</code> to return immediately whenever the OS send buffer has space, spinning 100% CPU — only register <code>OP_WRITE</code> when a <code>write()</code> leaves remaining bytes and clear it immediately once drained. (2) Forgetting <code>iterator.remove()</code> on <code>selectedKeys()</code> causes stale keys to be re-processed forever (or throw <code>NullPointerException</code> on <code>accept()</code>). (3) Treating one <code>SocketChannel.read()</code> as one message breaks under TCP half-packets and sticky-packets — you must frame messages at the byte level per connection (before UTF-8 decoding, with a max line-length cap) using delimiters or length headers.<br>
<em>Follow-up "why":</em> (a) What happens if you call a blocking 100 ms PostgreSQL query directly inside the <code>Selector</code> loop thread? (Every other connected client freezes for 100 ms because that single thread cannot return to <code>select()</code>; offload blocking work to a worker pool or use Virtual Threads.) (b) Why can calling <code>channel.register(selector, ...)</code> from a <em>different</em> thread hang? (Because the Reactor thread holds internal locks on the selector/key sets while sleeping inside <code>select()</code>; external threads must enqueue a task into a <code>ConcurrentLinkedQueue</code> and call <code>selector.wakeup()</code> so the Selector thread executes <code>register()</code> itself.)<br>
<em>Common mistake:</em> Mentioning only <code>configureBlocking(false)</code> and missing the <code>OP_WRITE</code> spin trap, byte-level TCP framing, or cross-thread <code>register()</code> lock blocking.</li>

<li><strong>[3–4 years] Compare BIO, NIO, AIO, and JDK 21 Virtual Threads. Why did Java's NIO.2 AIO fail to replace Netty NIO on Linux, and when would you still choose Netty NIO over Virtual Threads today?</strong><br>
<em>Model answer:</em> BIO is synchronous blocking (1 connection = 1 OS thread); NIO <code>Selector</code> is synchronous non-blocking readiness multiplexing (OS signals "ready to read", then your thread calls <code>read()</code>); NIO.2 AIO is completion-based via callbacks/Futures (OS calls back <em>after</em> data transfer finishes). On Linux, JDK's AIO implementation had no native kernel socket completion queue equivalent to Windows IOCP (I/O Completion Ports), so it emulated AIO atop <code>epoll</code> + a thread pool — adding complexity without beating Netty's NIO transport. On JDK 21+, BIO + Virtual Threads handles massive I/O concurrency with simple linear code because a virtual thread does not hold an OS thread while waiting on I/O (detailed in lesson 10.2), making it ideal for standard business APIs. You still choose Netty NIO when you need tight control over off-heap pooled buffers, zero-copy pipelines, fine-grained backpressure, custom binary framing, or minimal per-packet latency (proxies, brokers, high-frequency gateways).<br>
<em>Follow-up "why":</em> When is <code>MappedByteBuffer</code> risky in production, and how does JDK 22's Foreign Function &amp; Memory API (JEP 454) fix its two biggest limitations? (<code>MappedByteBuffer</code> has a 2 GB per-mapping limit, no deterministic <code>unmap()</code> until GC runs <code>Cleaner</code>, and if the file is truncated externally it throws HotSpot <code>InternalError</code> — <code>"a fault occurred in a recent unsafe memory access..."</code> — or can crash the JVM depending on access/platform, with no reliable way to recover; JEP 454's <code>FileChannel.map(..., Arena)</code> returns a <code>MemorySegment</code> supporting 64-bit sizes &gt; 2 GB and deterministic unmapping via <code>Arena.close()</code>.)<br>
<em>Common mistake:</em> Saying "AIO is always the fastest because it is asynchronous" or "Virtual Threads make Netty completely obsolete in all use cases."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-bytebuffer-vong-doi.java</code>, then add a mini experiment that writes <code>"ABCDE"</code> into a 10-byte buffer, calls <code>flip()</code>, reads 2 bytes, calls <code>clear()</code> instead of <code>compact()</code>, writes <code>"12"</code>, calls <code>flip()</code>, and prints what is read back — verify firsthand that only <code>"12"</code> is returned because <code>"CDE"</code> still sits in the array but is ignored (outside <code>limit = 2</code>) and will be overwritten if you keep writing, matching the rule in section 1 that <code>clear()</code> never erases bytes.</li>
<li>Run <code>02-heap-vs-direct.java</code> with <code>-Xmx64m -XX:MaxDirectMemorySize=6m oom</code> and confirm how many 1 MB direct buffers succeed before <code>OutOfMemoryError</code> fires, while checking how low Java heap usage still is.</li>
<li>Modify <code>05-selector-echo-server.java</code> to support a fourth command: <code>UPPER &lt;text&gt;</code> returning the uppercase text followed by a newline, and update Client #3 (from the <code>ECHO</code> group) to send <code>"UPPER java_nio&#92;n"</code> split into two packets 20 ms apart.</li>
<li>Temporarily comment out <code>it.remove();</code> in <code>05-selector-echo-server.java</code> and run it once (with a 3-second timeout or watch the stack trace) to see firsthand how stale keys in <code>selectedKeys()</code> break the loop — then put <code>it.remove();</code> back (or rewrite the loop using JDK 11's <code>selector.select(key -&gt; ...)</code>).</li>
</ol>
<p><strong>Done when:</strong> step 2 succeeds on 5 buffers and fails on #6 with <code>limit: 6291456</code>; step 3 prints <code>JAVA_NIO</code> from the split-packet client and passes <code>20/20</code> clients (21 commands) on 1 server thread with <code>bat OP_WRITE: 1</code>; and step 4 confirms why removing handled keys is mandatory.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k"><code>ByteBuffer</code> &amp; <code>flip()</code></span><span class="v">Fixed-capacity byte container tracked by <code>mark &lt;= position &lt;= limit &lt;= capacity</code>; <code>flip()</code> switches from write mode to read mode by setting <code>limit = position</code> and <code>position = 0</code>.</span></div>
<div class="kv"><span class="k"><code>compact()</code></span><span class="v">Buffer operation that copies unread bytes <code>[position, limit)</code> to index 0 and restores write mode right after them so partial reads/writes never lose tail data.</span></div>
<div class="kv"><span class="k"><code>DirectByteBuffer</code> (off-heap buffer)</span><span class="v">Buffer whose bytes live in native OS memory outside <code>-Xmx</code> (capped by <code>-XX:MaxDirectMemorySize</code>) and are freed via a phantom-reference <code>Cleaner</code>.</span></div>
<div class="kv"><span class="k"><code>MappedByteBuffer</code> (<code>mmap</code>)</span><span class="v">Direct buffer mapping a file region straight into virtual address space (up to ~2 GB per mapping); avoids per-read syscalls once pages are resident in the page cache (first touch still incurs a page fault).</span></div>
<div class="kv"><span class="k">Zero-copy (<code>FileChannel.transferTo</code>)</span><span class="v">Kernel-mediated transfer (e.g., <code>sendfile</code>) moving bytes from page cache to a socket/channel without copying them through JVM user space.</span></div>
<div class="kv"><span class="k"><code>Selector</code> &amp; <code>SelectionKey</code></span><span class="v">Java NIO's readiness multiplexer wrapping OS <code>epoll</code>/<code>kqueue</code>, notifying one thread via bitmask flags (<code>OP_ACCEPT</code>, <code>OP_CONNECT</code>, <code>OP_READ</code>, <code>OP_WRITE</code>).</span></div>
<div class="kv"><span class="k">TCP framing (half-packet / sticky-packet)</span><span class="v">Splitting or reassembling a continuous TCP byte stream into discrete application messages using delimiters or length prefixes.</span></div>
<div class="kv"><span class="k">BIO / NIO / AIO</span><span class="v">Java's three I/O models: synchronous blocking, synchronous non-blocking readiness multiplexing, and asynchronous completion callbacks (complemented by JDK 21 Virtual Threads).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>ByteBuffer</code> never copies bytes on <code>flip()</code>, <code>rewind()</code>, or <code>clear()</code> — it only moves <code>position</code> and <code>limit</code>; use <code>compact()</code> (not <code>clear()</code>) whenever unread or unsent tail bytes remain, and remember <code>ByteBuffer</code> is not thread-safe.</li>
<li><code>DirectByteBuffer</code> avoids an extra JDK heap copy on channel I/O, but lives off-heap outside <code>-Xmx</code> and is reclaimed via GC <code>Cleaner</code> (<code>Bits.reserveMemory</code> triggers <code>System.gc()</code> and up to 9 exponential back-off retries before OOM) — always pool direct buffers, cap <code>-XX:MaxDirectMemorySize</code> in Docker, and avoid <code>-XX:+DisableExplicitGC</code>.</li>
<li><code>FileChannel</code> adds thread-safe positional I/O, scatter/gather vectored calls, and <code>FileLock</code>; <code>MappedByteBuffer</code> avoids per-read syscalls once pages are warm in the page cache (3.16 ms vs 54.95 ms in a hot-cache single run of 100k random reads; first touch still costs a page fault) but is capped at 2 GB with no public <code>unmap()</code> (addressed by JDK 22's JEP 454 <code>MemorySegment</code>).</li>
<li><code>FileChannel.transferTo()</code> cut 32 MB loopback TCP transmission from 40.03 ms (4,096 writes) to 5.73 ms (1 call) in our single loopback run — on real networks where NIC bandwidth governs throughput, the main win is lower CPU and GC overhead; always wrap it in a <code>while (pos &lt; size)</code> loop.</li>
<li>A single non-blocking <code>Selector</code> thread can serve many concurrent TCP sockets, provided you remove handled keys (<code>it.remove()</code> or <code>select(Consumer)</code>), toggle <code>OP_WRITE</code> only when a write buffer is full, frame at the byte level with a max line cap, use a task queue + <code>wakeup()</code> for cross-thread <code>register()</code>, and never run blocking work on the Selector thread.</li>
<li>Java's NIO.2 AIO never replaced Netty NIO on Linux because Linux lacks native socket IOCP; on JDK 21+, choose BIO + Virtual Threads for clean high-concurrency business APIs and Netty NIO when you need pooled off-heap buffers, zero-copy pipelines, and ultra-low overhead.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/Buffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.Buffer</span><span class="lc-sub">Official specification of mark, position, limit, capacity invariants and flip/clear/rewind semantics.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.ByteBuffer</span><span class="lc-sub">Heap vs direct buffers, compact(), slice(), ByteOrder, and typed primitive views.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.FileChannel</span><span class="lc-sub">Positional read/write, scatter/gather, FileLock, map() memory-mapped files, and transferTo() zero-copy contract.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.Selector</span><span class="lc-sub">Non-blocking channel multiplexing, selectedKeys() removal rules, wakeup(), and JDK 11 select(Consumer).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/AsynchronousSocketChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AsynchronousSocketChannel</span><span class="lc-sub">NIO.2 completion-based AIO API using CompletionHandler, Future, and AsynchronousChannelGroup.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/454" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 454 — Foreign Function &amp; Memory API (JDK 22)</span><span class="lc-sub">Standardized MemorySegment and Arena replacing MappedByteBuffer's 2 GB limit and non-deterministic unmapping.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Java NIO &amp; Selector</span>
<h2>Java NIO biến bộ đệm, kênh hai chiều, zero-copy và một vòng lặp Selector thành động cơ đằng sau Netty, Tomcat và Kafka</h2>
<p class="lead">Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a>, bạn đã nắm I/O cổ điển (<code>java.io</code>): mỗi luồng chỉ chảy một chiều, dữ liệu phải chép đi chép lại qua mảng trên Java heap, và cứ một kết nối socket chậm là một luồng hệ điều hành phải ngồi chờ. <strong>Java NIO</strong> (<em>New I/O</em> hay <em>Non-blocking I/O</em> — ra mắt ở JDK 1.4 và mở rộng thành NIO.2 ở JDK 7) đảo ngược mô hình đó: <strong>Channel</strong> (kênh hai chiều) đẩy byte vào/ra khỏi <strong>Buffer</strong> (bộ đệm), <strong>DirectByteBuffer</strong> (bộ đệm trực tiếp ngoài heap) và <strong>MappedByteBuffer</strong> (bộ đệm ánh xạ tệp vào bộ nhớ) cắt bớt các lần sao chép thừa, <strong>FileChannel.transferTo()</strong> nhờ nhân hệ điều hành chuyển dữ liệu theo kiểu <strong>zero-copy</strong> (không sao chép qua không gian người dùng), còn <strong>Selector</strong> (bộ chọn không chặn) cho phép đúng một luồng quản lý hàng nghìn kết nối TCP. Trong bài này, bạn sẽ đọc thẳng mã nguồn <code>Buffer.java</code> và kết quả <code>javap</code> của JDK 21, tái hiện lỗi <code>OutOfMemoryError</code> ngoài heap khi Java heap vẫn còn trống trơn, đo thật <code>MappedByteBuffer</code> cùng <code>transferTo()</code> trên đĩa và TCP loopback, tự tay chạy một máy chủ Selector 1 luồng phục vụ 20 client đồng thời có xử lý dính/cắt gói, và đặt BIO, NIO, AIO cạnh Virtual Threads của JDK 21.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Theo vết chính xác bốn con trỏ của bộ đệm (<code>mark</code>, <code>position</code>, <code>limit</code>, <code>capacity</code>) từ mã nguồn <code>Buffer.java</code> của JDK 21, phân biệt rành mạch <code>flip()</code>, <code>compact()</code>, <code>clear()</code>, <code>rewind()</code>, <code>slice()</code> và tránh hai lỗi kinh điển là quên <code>flip()</code> hoặc gọi nhầm <code>clear()</code> làm mất dữ liệu dở dang.</li>
<li>Phân biệt <code>HeapByteBuffer</code> với <code>DirectByteBuffer</code> (kể cả cách <code>Cleaner</code> giải phóng bộ nhớ ngoài heap), đọc số liệu off-heap thật qua <code>BufferPoolMXBean</code> và chẩn đoán lỗi <code>OutOfMemoryError: Direct buffer memory</code> trong container Docker.</li>
<li>Sử dụng <code>FileChannel</code> cho đọc/ghi theo vị trí (positional I/O), đọc/ghi gom mảnh (scattering/gathering) và khoá tệp <code>FileLock</code>; dùng <code>MappedByteBuffer</code> và nắm rõ giới hạn 2 GB, việc thiếu hàm <code>unmap()</code> công khai, cũng như cách Foreign Function &amp; Memory API (JEP 454, JDK 22) giải quyết nó.</li>
<li>Chuyển tệp bằng <code>FileChannel.transferTo()</code> trong vòng lặp <code>while</code> bắt buộc, giải thích đường đi zero-copy từ page cache ra card mạng và tự kiểm chứng tốc độ thật trên đĩa cùng TCP loopback.</li>
<li>Dựng được một máy chủ echo NIO <code>Selector</code> không chặn trên một luồng với đầy đủ <code>it.remove()</code>, bật/tắt <code>OP_WRITE</code> kiểm soát áp lực ngược (backpressure) và bộ tách khung tin nhắn TCP chống nửa gói (half-packet) / dính gói (sticky-packet).</li>
<li>So sánh sắc bén BIO, NIO, AIO (NIO.2 <code>AsynchronousSocketChannel</code> / <code>AsynchronousFileChannel</code>) và BIO + Virtual Threads (JDK 21) cả trong kiến trúc thực tế lẫn câu hỏi phỏng vấn Java backend 1–4 năm.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở tầng hệ điều hành trên web này: <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-2-blocking">OS 10.2 — Năm cách chờ dữ liệu</a> minh hoạ 5 mô hình I/O của Stevens bằng C; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3 — select, poll, epoll</a> giải thích <code>FD_SETSIZE</code>, danh sách quan tâm/sẵn sàng, level- vs edge-triggered và <code>EPOLLONESHOT</code>; và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">OS 11.4 — Một syscall tốn bao nhiêu &amp; sendfile</a> đo syscall gốc và <code>sendfile</code> ở mức nhân. Bài này <strong>không giảng lại</strong> phần C/nhân đó — ta dành trọn dung lượng cho <strong>API Java NIO, cấu trúc bên trong JDK 21, hành vi bộ nhớ JVM, bẫy production và các chương trình Java chạy thật</strong>.</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Cả bảy bước dưới đây chạy trên JDK 21 thuần không cần thư viện ngoài, dùng cổng cục bộ <code>127.0.0.1</code> trong dải <code>18852–18855</code> và tự dọn sạch tệp tạm cùng socket sau khi chạy:</p>
<pre><code class="language-bash">javap -constants -p java.nio.Buffer java.nio.DirectByteBuffer java.nio.HeapByteBuffer &#92;
  java.nio.MappedByteBuffer java.nio.channels.FileChannel java.nio.channels.SelectionKey java.nio.channels.Selector
java 01-bytebuffer-vong-doi.java                                    <span class="tok-comment"># mục 1: con trỏ, flip, compact, slice, ByteOrder</span>
java 02-heap-vs-direct.java                                         <span class="tok-comment"># mục 2: Heap vs Direct, BufferPoolMXBean, chi phí cấp phát</span>
java -Xmx64m -XX:MaxDirectMemorySize=4m 02-heap-vs-direct.java oom  <span class="tok-comment"># mục 2: OOM ngoài heap dù Java heap còn rộng</span>
java 03-filechannel-mmap.java                                       <span class="tok-comment"># mục 3: FileChannel scatter/gather, lock, MappedByteBuffer</span>
java 04-zero-copy-transferto.java                                   <span class="tok-comment"># mục 4: chép 32 MB trên đĩa &amp; gửi TCP bằng transferTo</span>
java 05-selector-echo-server.java                                   <span class="tok-comment"># mục 5: máy chủ Selector 1 luồng + 20 client đồng thời</span>
java 06-bio-nio-aio-so-sanh.java                                    <span class="tok-comment"># mục 6: callback NIO.2 AIO &amp; BIO vs Virtual Threads</span></code></pre>
<p>Mọi khung kết quả dưới đây đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9, macOS arm64, 10 lõi</strong> — thời gian trên máy bạn sẽ khác; các phép đo thời gian đều đã chạy kiểm chứng lặp để xác nhận xu hướng ổn định).</p>

<h3>1. Bên trong ByteBuffer: mark, position, limit, capacity và flip</h3>
<p>Liên tưởng đời thường: hãy hình dung một thanh kẹp hoá đơn có đúng 16 ô ở quầy cà phê. Khi ở <strong>chế độ ghi</strong>, thu ngân kẹp từng tờ order từ trái sang phải: <code>position</code> (vị trí hiện tại) trỏ tới ô trống kế tiếp, còn <code>limit</code> (giới hạn) đứng ở cuối thanh kẹp (<code>capacity = 16</code> — sức chứa cố định). Sau khi kẹp xong 8 tờ, nhân viên pha chế cần đọc chúng. Lệnh <code>flip()</code> (lật chế độ) kéo thanh chắn <code>limit</code> về đúng ô số 8 để người đọc dừng ngay sau tờ cuối cùng, rồi đưa ngón tay trỏ <code>position</code> về lại ô số 0. Không có tờ giấy nào bị di chuyển hay chép lại — chỉ có đúng hai vạch đánh dấu dịch chỗ.</p>
<p>Khác với luồng một chiều của <code>java.io</code>, NIO tách rạch ròi <strong>nơi chứa dữ liệu</strong> (<code>Buffer</code> — bộ đệm) và <strong>đường vận chuyển dữ liệu</strong> (<code>Channel</code> — kênh). Mọi bộ đệm NIO là một mảng nhớ cỡ cố định tuân theo bất biến (invariant) viết thẳng trong mã nguồn <code>java.nio.Buffer</code> của JDK 21 (<code>ngu-canh/jdk-src/Buffer.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích nguyên văn từ JDK 21.0.9: java.nio.Buffer (Buffer.java)</span>
<span class="tok-comment">// Bất biến: 0 &lt;= mark &lt;= position &lt;= limit &lt;= capacity</span>
private int mark = -1;
private int position = 0;
private int limit;
private final int capacity;

<span class="tok-comment">// Đặt thẳng ở lớp cha Buffer để JNI GetDirectBufferAddress đọc cực nhanh</span>
long address;

public Buffer clear() {
    position = 0;
    limit = capacity;
    mark = -1;
    return this;
}

public Buffer flip() {
    limit = position;
    position = 0;
    mark = -1;
    return this;
}

public Buffer rewind() {
    position = 0;
    mark = -1;
    return this;
}

final int nextGetIndex() {
    int p = position;
    if (p &gt;= limit)
        throw new BufferUnderflowException();
    position = p + 1;
    return p;
}

final int nextPutIndex() {
    int p = position;
    if (p &gt;= limit)
        throw new BufferOverflowException();
    position = p + 1;
    return p;
}</code></pre>
<p>Đọc bốn hàm ngắn trên từ mã nguồn JDK 21 là sáng tỏ ngay — bảng nhỏ dưới đây tóm tắt thay đổi của <code>position</code> và <code>limit</code> cho một bộ đệm 16 byte (<code>cap=16</code>):</p>
<table>
<thead>
<tr><th>Lệnh</th><th>Trước (ví dụ <code>cap=16</code>)</th><th>Sau</th><th>Dùng khi nào</th></tr>
</thead>
<tbody>
<tr><td><code>flip()</code></td><td><code>pos=8, lim=16</code> (vừa ghi 8 B)</td><td><code>pos=0, lim=8, mark=-1</code></td><td>Chuyển từ chế độ ghi sang đọc</td></tr>
<tr><td><code>rewind()</code></td><td><code>pos=5, lim=8</code></td><td><code>pos=0, lim=8, mark=-1</code></td><td>Đọc lại đúng vùng dữ liệu hợp lệ</td></tr>
<tr><td><code>clear()</code></td><td><code>pos=5, lim=8</code></td><td><code>pos=0, lim=16, mark=-1</code></td><td>Đặt lại con trỏ để ghi mới (không xoá byte)</td></tr>
<tr><td><code>compact()</code></td><td><code>pos=5, lim=8</code> (còn 3 B chưa đọc)</td><td><code>pos=3, lim=16, mark=-1</code> (dồn 3 B về <code>0..2</code>)</td><td>Giữ phần đuôi chưa đọc rồi ghi nối tiếp</td></tr>
<tr><td><code>mark()</code> / <code>reset()</code></td><td><code>mark()</code> tại <code>pos=2</code> → đọc tới <code>pos=5</code></td><td><code>reset()</code> quay lại <code>pos=2</code> (<code>lim</code> giữ nguyên)</td><td>Đánh dấu vị trí để lùi lại nếu gói tin chưa đủ byte</td></tr>
</tbody>
</table>
<ul>
<li><strong><code>clear()</code> KHÔNG hề xoá dữ liệu:</strong> nó chỉ đặt lại <code>position = 0</code>, <code>limit = capacity</code>, <code>mark = -1</code>. Các byte cũ vẫn nằm yên trong mảng cho tới khi bạn ghi đè lên chúng.</li>
<li><strong><code>flip()</code> khác <code>rewind()</code> ở đâu:</strong> <code>flip()</code> chuyển từ <em>ghi</em> sang <em>đọc</em> bằng cách khoá <code>limit = position</code> rồi kéo <code>position = 0</code>. Còn <code>rewind()</code> (tua lại) giữ nguyên <code>limit</code> hiện có và chỉ kéo <code>position = 0</code> để đọc lại đúng vùng dữ liệu hợp lệ vừa đọc.</li>
<li><strong><code>compact()</code> (dồn gọn) cứu phần đuôi chưa đọc hết:</strong> nếu bạn đã đọc 5 trong số 8 byte, gọi <code>clear()</code> sẽ làm mất dấu 3 byte còn lại. Gọi <code>compact()</code> sẽ chép 3 byte chưa đọc từ <code>[position, limit)</code> dồn về đầu mảng (<code>0..2</code>), đặt <code>position = 3</code> và <code>limit = capacity</code> để lần <code>channel.read(buf)</code> tiếp theo ghi nối ngay sau 3 byte đó.</li>
<li><strong><code>mark()</code> và <code>reset()</code> (đánh dấu và quay lui):</strong> gọi <code>mark()</code> để ghim lại <code>position</code> hiện tại trước khi thử đọc phần header; nếu phát hiện gói tin chưa đủ byte, gọi <code>reset()</code> sẽ kéo <code>position</code> về đúng mốc đã ghim. (Lưu ý: các lệnh <code>flip()</code>, <code>clear()</code>, <code>rewind()</code> và <code>compact()</code> đều xoá dấu bằng cách đặt <code>mark = -1</code>.)</li>
<li><strong>Truy cập tương đối vs tuyệt đối:</strong> lệnh <code>get()</code>/<code>put()</code> không truyền chỉ số sẽ đẩy <code>position</code> tiến lên qua <code>nextGetIndex()</code>/<code>nextPutIndex()</code>; lệnh có chỉ số <code>get(i)</code>/<code>put(i, b)</code> đọc/ghi thẳng tại vị trí <code>i</code> mà không làm dịch <code>position</code>.</li>
<li><strong>Khung nhìn chung bộ nhớ (<code>slice()</code> và <code>duplicate()</code>):</strong> <code>slice()</code> tạo cửa sổ con trên đoạn <code>[position, limit)</code> với chỉ số riêng từ <code>0..remaining</code>, còn <code>duplicate()</code> nhân bản toàn bộ cửa sổ với bộ con trỏ độc lập. Cả hai đều <strong>dùng chung đúng một mảng nền</strong> — sửa một byte ở bản cắt lát là mảng gốc đổi theo ngay.</li>
<li><strong>Không an toàn đa luồng (not thread-safe):</strong> <code>ByteBuffer</code> <strong>không thread-safe</strong> vì <code>position</code>, <code>limit</code>, <code>mark</code> là các trường thường có thể thay đổi. Không dùng chung một <code>ByteBuffer</code> giữa nhiều luồng nếu không có khoá đồng bộ bên ngoài (nếu nhiều luồng chỉ cần đọc đồng thời cùng mảng dữ liệu, hãy cấp cho mỗi luồng một khung nhìn <code>duplicate()</code> hoặc <code>asReadOnlyBuffer()</code> riêng).</li>
</ul>
<p><strong>Ví dụ riêng về <code>ByteOrder</code> (thứ tự byte — Endianness):</strong> một số nguyên 4 byte như <code>0x01020304</code> có thể được xếp trong RAM theo hai kiểu — <strong>byte trọng số cao đứng trước</strong> (<code>BIG_ENDIAN</code>: <code>01 02 03 04</code>, chuẩn mạng và là mặc định của <code>ByteBuffer</code> trong Java) hoặc <strong>byte trọng số thấp đứng trước</strong> (<code>LITTLE_ENDIAN</code>: <code>04 03 02 01</code>, thứ tự tự nhiên của CPU x86-64 và ARM64). Khi đọc tệp nhị phân hoặc giao thức sinh ra từ C/Go/Rust, hãy luôn gọi tường minh <code>buf.order(ByteOrder.LITTLE_ENDIAN)</code> (hoặc <code>BIG_ENDIAN</code>) thay vì phó mặc cho giá trị mặc định.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. allocate(16)</span><span class="lz-t">Sẵn sàng chế độ ghi</span><span class="lz-d"><code>pos=0</code>, <code>lim=16</code>, <code>cap=16</code>. Ghi được tối đa 16 byte.</span></div>
<div class="lz-step"><span class="lz-k">2. put("CTCache!")</span><span class="lz-t">Đã ghi 8 byte</span><span class="lz-d"><code>pos=8</code>, <code>lim=16</code>. Dữ liệu thật nằm ở chỉ số <code>0..7</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. flip()</span><span class="lz-t">Lật sang chế độ đọc</span><span class="lz-d"><code>lim=8</code>, <code>pos=0</code>. <code>remaining()</code> giờ là đúng 8 byte hợp lệ.</span></div>
<div class="lz-step"><span class="lz-k">4. get(5 byte)</span><span class="lz-t">Đọc mới một phần</span><span class="lz-d"><code>pos=5</code>, <code>lim=8</code>. Còn 3 byte chưa đọc (<code>"he!"</code>) ở ô <code>5..7</code>.</span></div>
<div class="lz-step"><span class="lz-k">5. compact()</span><span class="lz-t">Giữ 3 byte đuôi &amp; ghi tiếp</span><span class="lz-d">Chép <code>"he!"</code> về <code>0..2</code>, đặt <code>pos=3</code>, <code>lim=16</code> để lần đọc kênh sau nối tiếp.</span></div>
<div class="lz-step"><span class="lz-k">6. clear()</span><span class="lz-t">Đặt lại con trỏ, không xoá byte</span><span class="lz-d"><code>pos=0</code>, <code>lim=16</code>. Các byte cũ vẫn còn nguyên trong mảng cho đến khi bị ghi đè.</span></div>
</div>

<p>Chạy <code>01-bytebuffer-vong-doi.java</code> để tận mắt nhìn từng bước dịch chuyển của <code>pos</code>/<code>lim</code>/<code>cap</code>, lát cắt <code>slice()</code> chung mảng, thứ tự byte và bẫy quên <code>flip()</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-bytebuffer-vong-doi.java — Vòng đời ByteBuffer, flip/compact/clear/rewind, slice, ByteOrder &amp; bẫy</span>
import java.nio.BufferOverflowException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

class ByteBufferVongDoi {

    static void inTrangThai(String buoc, ByteBuffer buf) {
        System.out.printf("  %-30s -&gt; pos=%2d, lim=%2d, cap=%2d, remaining=%2d%n",
                buoc, buf.position(), buf.limit(), buf.capacity(), buf.remaining());
    }

    public static void main(String[] args) {
        System.out.println("=== 1) Vong doi ghi -&gt; flip() -&gt; doc mot phan -&gt; compact() -&gt; ghi tiep ===");
        ByteBuffer buf = ByteBuffer.allocate(16);
        inTrangThai("Moi allocate(16)", buf);

        buf.put("CTCache!".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// 8 byte</span>
        inTrangThai("Sau put(&#92;"CTCache!&#92;") [8B]", buf);

        buf.flip(); <span class="tok-comment">// limit = position (8); position = 0; mark = -1</span>
        inTrangThai("Sau flip() [chuyen sang doc]", buf);

        byte[] dau = new byte[5];
        buf.get(dau); <span class="tok-comment">// đọc 5 byte: "CTCac"</span>
        System.out.println("  Doc 5 byte dau: &#92;"" + new String(dau, StandardCharsets.UTF_8) + "&#92;"");
        inTrangThai("Sau get(5 byte) [con 3B]", buf);

        <span class="tok-comment">// compact(): chép 3 byte chưa đọc ("he!") về 0..2, đặt pos=3, lim=cap(16)</span>
        buf.compact();
        inTrangThai("Sau compact() [giu 3B chua doc]", buf);

        buf.put("21".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// ghi nối 2 byte vào ô 3..4</span>
        inTrangThai("Sau put(&#92;"21&#92;") [tong 5B]", buf);

        buf.flip();
        byte[] conLai = new byte[buf.remaining()];
        buf.get(conLai);
        System.out.println("  Doc tiep sau compact + put: &#92;"" + new String(conLai, StandardCharsets.UTF_8) + "&#92;"");
        inTrangThai("Sau khi doc het", buf);

        buf.rewind();
        inTrangThai("Sau rewind() [doc lai 5B]", buf);
        buf.mark();
        byte b0 = buf.get();
        byte b1 = buf.get();
        inTrangThai("Doc 2 byte (" + (char) b0 + "," + (char) b1 + ")", buf);
        buf.reset();
        inTrangThai("Sau reset() [ve mark=0]", buf);

        buf.clear();
        inTrangThai("Sau clear() [pos=0, lim=16]", buf);
        System.out.println("  Byte tai chi so 0 van con nguyen sau clear(): '" + (char) buf.get(0) + "'");

        System.out.println("=== 2) slice() va duplicate() dung chung mang nen ===");
        ByteBuffer goc = ByteBuffer.wrap("ABCDEFGH".getBytes(StandardCharsets.UTF_8));
        goc.position(2).limit(6); <span class="tok-comment">// "CDEF"</span>
        ByteBuffer latCat = goc.slice();
        inTrangThai("goc (sau pos=2, lim=6)", goc);
        inTrangThai("latCat = goc.slice()", latCat);
        latCat.put(0, (byte) 'X');
        System.out.println("  Sau latCat.put(0, 'X'), mang goc thanh: "
                + new String(goc.array(), StandardCharsets.UTF_8));

        System.out.println("=== 3) ByteOrder: BIG_ENDIAN (mac dinh) vs LITTLE_ENDIAN ===");
        ByteBuffer be = ByteBuffer.allocate(4);
        be.putInt(0x01020304);
        ByteBuffer le = ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN);
        le.putInt(0x01020304);
        HexFormat hex = HexFormat.ofDelimiter(" ").withUpperCase();
        System.out.println("  0x01020304 (BIG_ENDIAN):    " + hex.formatHex(be.array()));
        System.out.println("  0x01020304 (LITTLE_ENDIAN): " + hex.formatHex(le.array()));

        System.out.println("=== 4) Bay kinh dien: quen flip() va tran BufferOverflowException ===");
        ByteBuffer bay = ByteBuffer.allocate(8);
        bay.put("PING".getBytes(StandardCharsets.UTF_8)); <span class="tok-comment">// pos=4, lim=8</span>
        byte[] rac = new byte[bay.remaining()]; <span class="tok-comment">// quên flip() -&gt; đọc 4 byte số 0 ở ô 4..7!</span>
        bay.get(rac);
        System.out.println("  Quen flip() doc ra " + rac.length + " byte toan so 0: " + hex.formatHex(rac));
        try {
            bay.put((byte) 1);
        } catch (BufferOverflowException e) {
            System.out.println("  Ghi khi pos==lim nem: " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">=== 1) Vong doi ghi -&gt; flip() -&gt; doc mot phan -&gt; compact() -&gt; ghi tiep ===
  Moi allocate(16)               -&gt; pos= 0, lim=16, cap=16, remaining=16
  Sau put("CTCache!") [8B]       -&gt; pos= 8, lim=16, cap=16, remaining= 8
  Sau flip() [chuyen sang doc]   -&gt; pos= 0, lim= 8, cap=16, remaining= 8
  Doc 5 byte dau: "CTCac"
  Sau get(5 byte) [con 3B]       -&gt; pos= 5, lim= 8, cap=16, remaining= 3
  Sau compact() [giu 3B chua doc] -&gt; pos= 3, lim=16, cap=16, remaining=13
  Sau put("21") [tong 5B]        -&gt; pos= 5, lim=16, cap=16, remaining=11
  Doc tiep sau compact + put: "he!21"
  Sau khi doc het                -&gt; pos= 5, lim= 5, cap=16, remaining= 0
  Sau rewind() [doc lai 5B]      -&gt; pos= 0, lim= 5, cap=16, remaining= 5
  Doc 2 byte (h,e)               -&gt; pos= 2, lim= 5, cap=16, remaining= 3
  Sau reset() [ve mark=0]        -&gt; pos= 0, lim= 5, cap=16, remaining= 5
  Sau clear() [pos=0, lim=16]    -&gt; pos= 0, lim=16, cap=16, remaining=16
  Byte tai chi so 0 van con nguyen sau clear(): 'h'
=== 2) slice() va duplicate() dung chung mang nen ===
  goc (sau pos=2, lim=6)         -&gt; pos= 2, lim= 6, cap= 8, remaining= 4
  latCat = goc.slice()           -&gt; pos= 0, lim= 4, cap= 4, remaining= 4
  Sau latCat.put(0, 'X'), mang goc thanh: ABXDEFGH
=== 3) ByteOrder: BIG_ENDIAN (mac dinh) vs LITTLE_ENDIAN ===
  0x01020304 (BIG_ENDIAN):    01 02 03 04
  0x01020304 (LITTLE_ENDIAN): 04 03 02 01
=== 4) Bay kinh dien: quen flip() va tran BufferOverflowException ===
  Quen flip() doc ra 4 byte toan so 0: 00 00 00 00
  Ghi khi pos==lim nem: BufferOverflowException</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên gọi <code>flip()</code> hoặc gọi nhầm <code>clear()</code> thay vì <code>compact()</code> sẽ âm thầm làm hỏng giao thức mạng.</strong> Nhìn mục 4 của kết quả trên: sau khi ghi <code>"PING"</code> vào đệm 8 byte, con trỏ đứng ở <code>pos=4, lim=8</code>. Nếu bạn đưa thẳng đệm đó vào <code>socketChannel.write(buf)</code> mà quên <code>flip()</code>, Java sẽ gửi 4 byte số 0 <code>00 00 00 00</code> ở phần chưa ghi chứ không gửi <code>"PING"</code>, và chẳng có ngoại lệ nào được ném ra cả! Nguy hiểm tương đương: nếu <code>socketChannel.write(buf)</code> mới ghi được một phần phản hồi do bộ đệm gửi của hệ điều hành đầy, mà bạn gọi <code>clear()</code>, phần đuôi chưa gửi sẽ biến mất vĩnh viễn — bắt buộc phải giữ lại để ghi tiếp hoặc gọi <code>compact()</code>. (Chính vì thiết kế một con trỏ <code>position</code> dễ nhầm này mà <code>ByteBuf</code> của Netty tách hẳn hai con trỏ <code>readerIndex</code> và <code>writerIndex</code>, xoá sổ luôn thao tác <code>flip()</code>.)</p></div>

<h3>2. HeapByteBuffer vs DirectByteBuffer: bộ nhớ ngoài heap, Cleaner và lỗi Direct OOM</h3>
<p>Liên tưởng đời thường: hãy tưởng tượng băng chuyền hành lý ở sân bay. <code>HeapByteBuffer</code> (bộ đệm trên heap) giống vali cất trong khoang riêng do bộ gom rác (GC) quản lý — GC có thể dời vị trí các thùng đồ bất cứ lúc nào khi dồn gọn (compaction). Thế nhưng lời gọi hệ thống (<code>read</code>/<code>write</code>) của nhân hệ điều hành đòi một <em>địa chỉ bộ nhớ cố định không bao giờ dịch chuyển giữa chừng</em>, nên mỗi khi bạn đưa <code>HeapByteBuffer</code> vào một <code>Channel</code>, bên trong JDK phải lẳng lặng chép dữ liệu sang một xe đẩy trung chuyển tạm sát đường băng (một <code>DirectByteBuffer</code> tạm gắn theo luồng trong <code>sun.nio.ch.IOUtil</code>) rồi mới gọi nhân. Còn <code>DirectByteBuffer</code> (bộ đệm trực tiếp) nằm sẵn ngay ở đường băng — tức vùng <strong>bộ nhớ ngoài heap (off-heap / native memory)</strong> do hệ điều hành cấp thẳng ngoài <code>-Xmx</code>.</p>
<p>Soi chữ ký thật của hai lớp này trong JDK 21 qua <code>00-javap-nio.txt</code>:</p>
<div class="out">Compiled from "DirectByteBuffer.java"
class java.nio.DirectByteBuffer extends java.nio.MappedByteBuffer implements sun.nio.ch.DirectBuffer {
  protected static final boolean UNALIGNED;
  private final java.lang.Object att;
  private final jdk.internal.ref.Cleaner cleaner;
…
  public long address();
…
  public boolean isDirect();
…
}
Compiled from "HeapByteBuffer.java"
class java.nio.HeapByteBuffer extends java.nio.ByteBuffer {
  private static final long ARRAY_BASE_OFFSET;
  private static final long ARRAY_INDEX_SCALE;
…
  public boolean isDirect();
…
}</div>
<p>Nhìn những trường mà <code>javap</code> vừa phơi bày ở <code>DirectByteBuffer</code> — đây chính là kiến thức ăn điểm ở vòng phỏng vấn 3–4 năm:</p>
<ul>
<li><strong>Trên Java heap chỉ có một cái vỏ siêu nhỏ:</strong> bản thân đối tượng <code>DirectByteBuffer</code> trên heap chỉ nặng vài chục byte, giữ một con trỏ địa chỉ gốc <code>long address</code> (kế thừa từ <code>Buffer</code>) và một <code>jdk.internal.ref.Cleaner</code> (cơ chế dọn dẹp dựa trên <em>PhantomReference</em> đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>). Toàn bộ hàng megabyte dữ liệu nằm <em>ngoài</em> giới hạn <code>-Xmx</code>.</li>
<li><strong>Vì sao giải phóng bộ nhớ direct rất dễ dính bẫy:</strong> vì cái vỏ trên heap quá bé, GC thấy Java heap vẫn thênh thang nên chẳng buồn chạy, dù ngoài heap đang treo cả gigabyte đệm direct chưa được dọn! JDK đếm tổng bộ nhớ direct theo ngưỡng <code>-XX:MaxDirectMemorySize</code> (nếu không đặt thì mặc định xấp xỉ <code>-Xmx</code>), và khi sắp chạm trần, JDK gọi <code>System.gc()</code> làm phao cứu sinh cuối cùng — cho nên nếu ai đó thêm cờ <code>-XX:+DisableExplicitGC</code> trên production, họ có thể vô tình tự chặn đường dọn direct memory và gây ra <code>OutOfMemoryError: Direct buffer memory</code>!</li>
<li><strong>Cấp phát Direct đắt hơn Heap:</strong> mỗi lần gọi <code>allocateDirect()</code> đều phải xin bộ nhớ native từ hệ điều hành, điền 0 toàn bộ và đăng ký <code>Cleaner</code>. Bởi vậy, <code>DirectByteBuffer</code> chỉ thực sự lời khi nó <strong>sống lâu và được tái dùng trong bể đệm (buffer pool)</strong> cho I/O cường độ cao — tuyệt đối không tạo mới rồi vứt bỏ trong mỗi request ngắn.</li>
</ul>

<p>Góc bên trong JDK (<code>java.nio.Bits.reserveMemory</code>, trích từ <code>src.zip</code> của JDK 21.0.9): hãy xem JVM đã "hết sức" thử lại nhiều tầng ra sao trước khi chịu thua và ném <code>OutOfMemoryError</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ JDK 21.0.9: java.base/java/nio/Bits.java</span>
<span class="tok-comment">// 1, 2, 4, 8, 16, 32, 64, 128, 256 ms (tổng 511 ms ~ 0,5 giây)</span>
private static final int MAX_SLEEPS = 9;

static void reserveMemory(long size, long cap) {
    if (tryReserveMemory(size, cap)) return;

    final JavaLangRefAccess jlra = SharedSecrets.getJavaLangRefAccess();
    boolean refprocActive;
    do {
        refprocActive = jlra.waitForReferenceProcessing(); <span class="tok-comment">// chờ các Cleaner đang xếp hàng chạy xong</span>
        if (tryReserveMemory(size, cap)) return;
    } while (refprocActive);

    System.gc(); <span class="tok-comment">// phao cứu sinh cuối: kích GC tìm các DirectByteBuffer không còn tham chiếu</span>

    long sleepTime = 1;
    int sleeps = 0;
    while (true) {
        if (tryReserveMemory(size, cap)) return;
        if (sleeps &gt;= MAX_SLEEPS) break;
        if (!jlra.waitForReferenceProcessing()) {
            Thread.sleep(sleepTime); <span class="tok-comment">// ngủ tăng gấp đôi và thử lại tối đa 9 lần</span>
            sleepTime &lt;&lt;= 1;
            sleeps++;
        }
    }
    throw new OutOfMemoryError("Cannot reserve " + size + " bytes of direct buffer memory ...");
}</code></pre>
<p>Nhìn chuỗi bốn bước trong <code>Bits.reserveMemory</code>: thử lạc quan <code>tryReserveMemory</code> → chờ xử lý các <code>Cleaner</code> đang tồn qua <code>waitForReferenceProcessing()</code> → gọi <code>System.gc()</code> → ngủ theo cấp số nhân và thử lại tối đa <code>MAX_SLEEPS = 9</code> lần (~511 ms) rồi mới ném <code>OutOfMemoryError</code>. Chính đoạn mã này giải thích câu hỏi phỏng vấn kinh điển <em>"vì sao <code>-XX:+DisableExplicitGC</code> lại nguy hiểm"</em>: khi bật cờ đó, dòng <code>System.gc()</code> bị biến thành lệnh rỗng, các <code>DirectByteBuffer</code> chết không được kích dọn kịp nên sau 9 lần ngủ/thử lại là ứng dụng sập Direct OOM.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th><code>HeapByteBuffer</code> (<code>allocate</code>)</th><th><code>DirectByteBuffer</code> (<code>allocateDirect</code>)</th></tr>
</thead>
<tbody>
<tr><td>Vị trí bộ nhớ</td><td>Trên Java heap (mảng <code>byte[] hb</code>, trong <code>-Xmx</code>)</td><td>RAM ngoài heap / off-heap (ngoài <code>-Xmx</code>, giới hạn bởi <code>-XX:MaxDirectMemorySize</code>)</td></tr>
<tr><td><code>hasArray()</code> / <code>array()</code></td><td><code>true</code> (có mảng <code>byte[]</code> bên dưới)</td><td><code>false</code> (gọi <code>array()</code> ném <code>UnsupportedOperationException</code>)</td></tr>
<tr><td>Sao chép khi gọi I/O kênh</td><td>JDK phải chép thêm 1 lần sang direct buffer tạm</td><td>Đưa thẳng con trỏ <code>long address</code> cho nhân OS (bỏ được 1 lần chép)</td></tr>
<tr><td>Chi phí cấp phát &amp; thu hồi</td><td>Rất nhanh (TLAB trên heap); Young GC dọn bình thường</td><td>Cấp phát chậm hơn + phụ thuộc GC kích hoạt <code>Cleaner</code> giải phóng native</td></tr>
<tr><td>Phù hợp khi nào</td><td>Đệm ngắn hạn, parse dữ liệu nhỏ, logic nghiệp vụ</td><td>Đệm tái dùng lâu dài cho I/O lớn (Netty <code>ByteBuf</code> pool, Kafka, truyền tệp lớn)</td></tr>
</tbody>
</table>

<p>Chạy <code>02-heap-vs-direct.java</code> ở hai chế độ: chế độ thường (xem <code>BufferPoolMXBean</code> theo dõi bộ nhớ off-heap và đo chi phí cấp phát vs tái dùng) và chế độ <code>-Xmx64m -XX:MaxDirectMemorySize=4m oom</code> (tận mắt thấy JVM nổ OOM ngoài heap dù Java heap mới dùng chưa tới 5 MB):</p>
<pre><code class="language-java"><span class="tok-comment">// 02-heap-vs-direct.java — So sánh HeapByteBuffer vs DirectByteBuffer, BufferPoolMXBean &amp; Direct OOM</span>
import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;

class HeapVsDirect {

    static void inBufferPools(String nhan) {
        System.out.println("  [" + nhan + "]");
        for (BufferPoolMXBean pool : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            System.out.printf("    pool=%-8s count=%4d  memoryUsed=%10d B  totalCapacity=%10d B%n",
                    pool.getName(), pool.getCount(), pool.getMemoryUsed(), pool.getTotalCapacity());
        }
    }

    public static void main(String[] args) {
        boolean testOom = args.length &gt; 0 &amp;&amp; args[0].equals("oom");

        if (testOom) {
            System.out.println("=== Tai hien OutOfMemoryError: Direct buffer memory ===");
            System.out.printf("  Java Heap max (-Xmx): %.1f MB%n",
                    Runtime.getRuntime().maxMemory() / (1024.0 * 1024.0));
            List&lt;ByteBuffer&gt; giuLai = new ArrayList&lt;&gt;();
            try {
                for (int i = 1; i &lt;= 10; i++) {
                    giuLai.add(ByteBuffer.allocateDirect(1024 * 1024)); <span class="tok-comment">// 1 MB ngoài heap</span>
                    System.out.println("  Da cap phat DirectBuffer #" + i + " (tong " + i + " MB off-heap)");
                }
            } catch (OutOfMemoryError e) {
                System.out.println("  [OOM OFF-HEAP] " + e.getClass().getSimpleName() + ": " + e.getMessage());
                long heapDaDung = Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory();
                System.out.printf("  Luc sap, Java Heap moi dung: %.2f MB / %.1f MB%n",
                        heapDaDung / (1024.0 * 1024.0),
                        Runtime.getRuntime().maxMemory() / (1024.0 * 1024.0));
                inBufferPools("BufferPoolMXBean ngay luc OOM");
            }
            return;
        }

        System.out.println("=== 1) Kiem tra lop runtime, isDirect() va hasArray() ===");
        ByteBuffer heap = ByteBuffer.allocate(1024);
        ByteBuffer direct = ByteBuffer.allocateDirect(1024);
        System.out.printf("  allocate(1024)       -&gt; class=%-26s isDirect=%-5s hasArray=%s%n",
                heap.getClass().getName(), heap.isDirect(), heap.hasArray());
        System.out.printf("  allocateDirect(1024) -&gt; class=%-26s isDirect=%-5s hasArray=%s%n",
                direct.getClass().getName(), direct.isDirect(), direct.hasArray());

        System.out.println("=== 2) Theo doi bo nho off-heap qua BufferPoolMXBean ===");
        inBufferPools("Truoc khi cap phat 8 MB direct");
        List&lt;ByteBuffer&gt; danhSach = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 8; i++) {
            danhSach.add(ByteBuffer.allocateDirect(1024 * 1024));
        }
        inBufferPools("Sau khi giu 8 x 1 MB DirectByteBuffer");
        danhSach.clear();

        System.out.println("=== 3) Do chi phi cap phat 20.000 lan bo dem 4 KB (Heap vs Direct) ===");
        int soLan = 20_000, coDem = 4096;
        long tong = 0;
        for (int i = 0; i &lt; 2_000; i++) {
            tong += ByteBuffer.allocate(coDem).capacity() + ByteBuffer.allocateDirect(coDem).capacity();
        }
        long t0 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            ByteBuffer b = ByteBuffer.allocate(coDem);
            b.putInt(0, i);
            tong += b.getInt(0);
        }
        long tHeap = System.nanoTime() - t0;

        long t1 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            ByteBuffer b = ByteBuffer.allocateDirect(coDem);
            b.putInt(0, i);
            tong += b.getInt(0);
        }
        long tDirect = System.nanoTime() - t1;

        ByteBuffer taiDung = ByteBuffer.allocateDirect(coDem);
        long t2 = System.nanoTime();
        for (int i = 0; i &lt; soLan; i++) {
            taiDung.clear();
            taiDung.putInt(0, i);
            tong += taiDung.getInt(0);
        }
        long tReuse = System.nanoTime() - t2;

        System.out.printf("  allocate(4KB) x %d:       %6.2f ms%n", soLan, tHeap / 1e6);
        System.out.printf("  allocateDirect(4KB) x %d: %6.2f ms%n", soLan, tDirect / 1e6);
        System.out.printf("  Tai dung 1 DirectBuffer:  %6.2f ms (checksum=%d)%n", tReuse / 1e6, tong &amp; 0xFF);
    }
}</code></pre>
<div class="out">=== 1) Kiem tra lop runtime, isDirect() va hasArray() ===
  allocate(1024)       -&gt; class=java.nio.HeapByteBuffer    isDirect=false hasArray=true
  allocateDirect(1024) -&gt; class=java.nio.DirectByteBuffer  isDirect=true  hasArray=false
=== 2) Theo doi bo nho off-heap qua BufferPoolMXBean ===
  [Truoc khi cap phat 8 MB direct]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=   2  memoryUsed=      9216 B  totalCapacity=      9216 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B
  [Sau khi giu 8 x 1 MB DirectByteBuffer]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=  10  memoryUsed=   8397824 B  totalCapacity=   8397824 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B
=== 3) Do chi phi cap phat 20.000 lan bo dem 4 KB (Heap vs Direct) ===
  allocate(4KB) x 20000:        14.28 ms
  allocateDirect(4KB) x 20000:  18.16 ms
  Tai dung 1 DirectBuffer:    1.87 ms (checksum=208)</div>
<p>Bây giờ chạy với <code>-Xmx64m -XX:MaxDirectMemorySize=4m 02-heap-vs-direct.java oom</code>:</p>
<div class="out">=== Tai hien OutOfMemoryError: Direct buffer memory ===
  Java Heap max (-Xmx): 64.0 MB
  Da cap phat DirectBuffer #1 (tong 1 MB off-heap)
  Da cap phat DirectBuffer #2 (tong 2 MB off-heap)
  Da cap phat DirectBuffer #3 (tong 3 MB off-heap)
  [OOM OFF-HEAP] OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)
  Luc sap, Java Heap moi dung: 4.41 MB / 64.0 MB
  [BufferPoolMXBean ngay luc OOM]
    pool=mapped   count=   0  memoryUsed=         0 B  totalCapacity=         0 B
    pool=direct   count=   4  memoryUsed=   3153920 B  totalCapacity=   3153920 B
    pool=mapped - 'non-volatile memory' count=   0  memoryUsed=         0 B  totalCapacity=         0 B</div>
<p>Đọc kỹ dòng báo cáo lúc sập: <strong>Java Heap mới dùng có 4,41 MB trên 64,0 MB</strong>, vậy mà ứng dụng vẫn chết vì <code>OutOfMemoryError</code> do bể nhớ direct ngoài heap đã chạm trần 4 MB! Cũng nhìn vào phần đo cấp phát (một lần chạy trên máy soạn JDK 21.0.9, macOS arm64; lần chạy lặp kiểm chứng ra 13,38 ms / 16,41 ms / 1,56 ms): tạo mới <code>DirectByteBuffer</code> liên tục chậm hơn cả <code>HeapByteBuffer</code>, nhưng khi <strong>tái dùng lại một DirectBuffer</strong> thì thời gian tụt từ 18,16 ms xuống còn <strong>1,87 ms</strong>. Đó là lý do Netty sinh ra bộ cấp phát dùng lại <code>PooledByteBufAllocator</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — biểu đồ Java Heap vẫn xanh mướt nhưng container Docker vẫn bị giết OOMKilled (mã thoát 137) vì rò rỉ Direct Memory.</strong> Trên VPS chạy container giới hạn 512 MB RAM, nếu bạn đặt <code>-Xmx384m</code> mà quên giới hạn <code>-XX:MaxDirectMemorySize</code>, các bộ đệm direct của Netty/NIO có thể phình thêm tới ~384 MB ngoài heap. Biểu đồ Heap trông hoàn toàn bình thường cho tới lúc nhân Linux thẳng tay giết container với mã thoát 137 (xem cách điều tra chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>). Luôn đặt tường minh <code>-XX:MaxDirectMemorySize</code> trong Docker, giám sát <code>BufferPoolMXBean</code> (metric <code>jvm.buffer.memory.used</code> trên Micrometer) và không tuỳ tiện bật <code>-XX:+DisableExplicitGC</code> khi hệ thống dùng NIO direct buffer.</p></div>

<h3>3. FileChannel và MappedByteBuffer (tệp ánh xạ bộ nhớ)</h3>
<p>Liên tưởng đời thường: <code>FileInputStream</code> cổ điển giống như đọc một cuốn từ điển dày từ trang 1 tới trang cuối thông qua một nhân viên thư viện lật hộ từng tờ. <code>FileChannel</code> cho phép bạn mở thẳng bất kỳ số trang nào (<code>read(buf, offset)</code>) mà không làm lệch thẻ đánh dấu của người đọc khác. Còn <code>MappedByteBuffer</code> đi xa hơn nữa: nó trải thẳng cuốn từ điển lên mặt bàn qua cơ chế bộ nhớ ảo của hệ điều hành (<code>mmap</code>) để việc nhảy tới vị trí thứ 100.000 chỉ là một lệnh đọc RAM bình thường — hệ điều hành tự nạp trang đĩa khi chạm tới (page fault) và tự xả trang bẩn xuống đĩa.</p>
<p>Từ kết quả <code>00-javap-nio.txt</code>, <code>FileChannel</code> triển khai đồng thời ba interface rất mạnh: <code>SeekableByteChannel</code> (tìm vị trí bất kỳ), <code>GatheringByteChannel</code> (ghi gom nhiều đệm) và <code>ScatteringByteChannel</code> (đọc tách nhiều đệm):</p>
<ul>
<li><strong>Đọc/ghi theo vị trí an toàn đa luồng (Positional I/O):</strong> <code>read(ByteBuffer dst, long position)</code> và <code>write(ByteBuffer src, long position)</code> đọc/ghi tại một vị trí chỉ định mà <em>không làm thay đổi</em> <code>channel.position()</code> dùng chung. Nhiều luồng có thể đọc đồng thời các vùng khác nhau trên cùng một <code>FileChannel</code> mà không giẫm chân nhau.</li>
<li><strong>Scattering Read &amp; Gathering Write (đọc tách / ghi gom):</strong> <code>channel.write(new ByteBuffer[]{header, body})</code> đẩy cả phần đầu và phần thân gói tin trong một lời gọi hệ thống duy nhất (<code>writev</code>), còn <code>channel.read(new ByteBuffer[]{header, body})</code> tách dữ liệu vào đúng 2 bộ đệm mà không cần cấp phát mảng ghép trung gian.</li>
<li><strong><code>force(boolean metaData)</code> và <code>FileLock</code>:</strong> <code>force(true)</code> ép xả cả dữ liệu lẫn siêu dữ liệu tệp xuống đĩa vật lý (<code>fsync</code>); <code>tryLock()</code> lấy khoá tệp tư vấn (advisory lock) giữa các tiến trình khác nhau (lưu ý: <code>FileLock</code> khoá theo <em>tiến trình JVM</em>, không dùng để khoá giữa hai luồng trong cùng một JVM — gọi <code>tryLock()</code> hai lần trên cùng vùng trong một JVM sẽ ném <code>OverlappingFileLockException</code>).</li>
<li><strong><code>MappedByteBuffer</code> qua <code>FileChannel.map(MapMode, pos, size)</code>:</strong> ánh xạ thẳng một vùng tệp vào không gian địa chỉ ảo của tiến trình. Khi trang nhớ đã được nạp vào page cache, việc đọc/ghi chạm thẳng RAM mà <strong>không tốn syscall trên mỗi lần đọc</strong>; tuy nhiên lần chạm đầu tiên vào mỗi trang chưa nạp vẫn gây <em>page fault</em> và đi vào nhân hệ điều hành. Apache Kafka và Lucene dựa rất mạnh vào page cache và cơ chế ánh xạ này để đạt thông lượng cao.</li>
</ul>

<p>Chạy <code>03-filechannel-mmap.java</code> để thử toàn bộ Gathering Write, Scattering Read, Positional I/O, <code>FileLock</code> và đo thật 100.000 lần đọc ngẫu nhiên 4 byte giữa <code>FileChannel.read(buf, pos)</code> và <code>MappedByteBuffer</code> trên tệp 4 MB:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-filechannel-mmap.java — FileChannel (đọc/ghi theo vị trí, scatter/gather, FileLock) &amp; MappedByteBuffer</span>
import java.io.IOException;
import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

class FileChannelVaMmap {

    static void inMappedPool(String nhan) {
        for (BufferPoolMXBean pool : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("mapped".equals(pool.getName())) {
                System.out.printf("  [%s] mapped count=%d, memoryUsed=%d B%n",
                        nhan, pool.getCount(), pool.getMemoryUsed());
            }
        }
    }

    public static void main(String[] args) throws IOException {
        Path thuMuc = Files.createTempDirectory("jvc-nio-5-3-");
        Path tepFrame = thuMuc.resolve("ctcache.frame");
        Path tepMmap = thuMuc.resolve("ctcache.mmap");
        try {
            System.out.println("=== 1) FileChannel: Gathering Write, Scattering Read, Positional I/O &amp; FileLock ===");
            byte[] payload = "SET session:42 cuong_fptu".getBytes(StandardCharsets.UTF_8);
            ByteBuffer header = ByteBuffer.allocate(8);
            header.putInt(0x43544331); <span class="tok-comment">// chữ ký "CTC1"</span>
            header.putInt(payload.length);
            header.flip();
            ByteBuffer body = ByteBuffer.wrap(payload);

            try (FileChannel ch = FileChannel.open(tepFrame,
                    StandardOpenOption.CREATE, StandardOpenOption.READ,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                try (FileLock khoa = ch.tryLock()) {
                    System.out.println("  tryLock() thanh cong: isValid=" + khoa.isValid() + ", isShared=" + khoa.isShared());
                    long daGhi = ch.write(new ByteBuffer[]{header, body}); <span class="tok-comment">// Gathering write 1 lệnh</span>
                    ch.force(true);
                    System.out.println("  Gathering write da ghi: " + daGhi + " byte, channel.position()=" + ch.position());

                    ByteBuffer docTaiCho = ByteBuffer.allocate(payload.length);
                    ch.read(docTaiCho, 8L); <span class="tok-comment">// Positional read KHÔNG làm đổi channel.position()</span>
                    docTaiCho.flip();
                    System.out.println("  read(buf, pos=8) doc: &#92;""
                            + StandardCharsets.UTF_8.decode(docTaiCho)
                            + "&#92;" | channel.position() van la: " + ch.position());

                    ch.position(0);
                    ByteBuffer hDoc = ByteBuffer.allocate(8);
                    ByteBuffer bDoc = ByteBuffer.allocate(payload.length);
                    long daDoc = ch.read(new ByteBuffer[]{hDoc, bDoc}); <span class="tok-comment">// Scattering read</span>
                    hDoc.flip();
                    bDoc.flip();
                    int magic = hDoc.getInt();
                    int doDai = hDoc.getInt();
                    System.out.printf("  Scattering read: %d byte | magic=0x%X, len=%d, body=&#92;"%s&#92;"%n",
                            daDoc, magic, doDai, StandardCharsets.UTF_8.decode(bDoc));
                }
            }

            System.out.println("=== 2) MappedByteBuffer (mmap): anh xa tep 4 MB vao khong gian dia chi ===");
            int coTep = 4 * 1024 * 1024;
            try (FileChannel ch = FileChannel.open(tepMmap,
                    StandardOpenOption.CREATE, StandardOpenOption.READ,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                ch.write(ByteBuffer.wrap(new byte[]{0}), coTep - 1L);

                inMappedPool("Truoc map()");
                MappedByteBuffer mapped = ch.map(FileChannel.MapMode.READ_WRITE, 0, coTep);
                inMappedPool("Sau map(4 MB)");
                System.out.println("  isDirect=" + mapped.isDirect() + ", capacity=" + mapped.capacity() + " B");

                for (int i = 0; i &lt; coTep; i += 4) {
                    mapped.putInt(i, i ^ 0x5A5A5A5A);
                }
                mapped.put(0, (byte) 'M');
                mapped.put(1, (byte) 'M');
                mapped.put(2, (byte) 'A');
                mapped.put(3, (byte) 'P');
                mapped.force();

                ByteBuffer kiem = ByteBuffer.allocate(4);
                ch.read(kiem, 0);
                kiem.flip();
                System.out.println("  Doc lai 4 byte dau tu dia: &#92;"" + StandardCharsets.UTF_8.decode(kiem) + "&#92;"");

                int soBuoc = 100_000, stride = 4096;
                ByteBuffer buf4 = ByteBuffer.allocateDirect(4);
                long sumCh = 0, sumMm = 0;

                long t0 = System.nanoTime();
                for (int i = 0; i &lt; soBuoc; i++) {
                    int off = (int) (((long) i * stride) % (coTep - 4));
                    buf4.clear();
                    ch.read(buf4, off);
                    buf4.flip();
                    sumCh += buf4.getInt();
                }
                long msCh = System.nanoTime() - t0;

                long t1 = System.nanoTime();
                for (int i = 0; i &lt; soBuoc; i++) {
                    int off = (int) (((long) i * stride) % (coTep - 4));
                    sumMm += mapped.getInt(off);
                }
                long msMm = System.nanoTime() - t1;

                System.out.printf("  Doc ngau nhien %d lan (4B): FileChannel.read(pos)=%.2f ms | MappedByteBuffer=%.2f ms (khop=%s)%n",
                        soBuoc, msCh / 1e6, msMm / 1e6, sumCh == sumMm);
            }
        } finally {
            Files.deleteIfExists(tepFrame);
            Files.deleteIfExists(tepMmap);
            Files.deleteIfExists(thuMuc);
        }
    }
}</code></pre>
<div class="out">=== 1) FileChannel: Gathering Write, Scattering Read, Positional I/O &amp; FileLock ===
  tryLock() thanh cong: isValid=true, isShared=false
  Gathering write da ghi: 33 byte, channel.position()=33
  read(buf, pos=8) doc: "SET session:42 cuong_fptu" | channel.position() van la: 33
  Scattering read: 33 byte | magic=0x43544331, len=25, body="SET session:42 cuong_fptu"
=== 2) MappedByteBuffer (mmap): anh xa tep 4 MB vao khong gian dia chi ===
  [Truoc map()] mapped count=0, memoryUsed=0 B
  [Sau map(4 MB)] mapped count=1, memoryUsed=4194304 B
  isDirect=true, capacity=4194304 B
  Doc lai 4 byte dau tu dia: "MMAP"
  Doc ngau nhien 100000 lan (4B): FileChannel.read(pos)=54.95 ms | MappedByteBuffer=3.16 ms (khop=true)</div>
<p>Trong <strong>một lần chạy ở trường hợp nóng (hot cache)</strong> trên máy soạn (JDK 21.0.9, macOS arm64; lần chạy lặp kiểm chứng: 60,87 ms vs 3,73 ms), 100.000 lần đọc ngẫu nhiên 4 byte mất <strong>54,95 ms</strong> bằng <code>FileChannel.read(pos)</code> (vì tốn 100.000 syscall vào nhân) trong khi <code>MappedByteBuffer</code> chỉ tốn <strong>3,16 ms</strong>. Cần nhấn mạnh con số 3,16 ms này nhanh vì tệp 4 MB vừa mới được ghi ngay trước đó nên mọi trang đã nằm sẵn trong page cache (không phát sinh page fault từ đĩa); với tệp nguội (cold cache), lần chạm đầu vào từng trang vẫn tốn page fault vào nhân. Ngoài ra, trước khi đưa <code>MappedByteBuffer</code> vào dự án thật, bạn bắt buộc phải biết ba giới hạn sống còn của nó:</p>
<ul>
<li><strong>Giới hạn tối đa 2 GB mỗi lần ánh xạ:</strong> vì <code>Buffer</code> dùng kiểu <code>int</code> 32-bit có dấu cho <code>position</code>/<code>limit</code>/<code>capacity</code>, một <code>MappedByteBuffer</code> chỉ ánh xạ được tối đa <code>Integer.MAX_VALUE</code> byte (~2,14 GB).</li>
<li><strong>Không có hàm <code>unmap()</code> công khai:</strong> đóng <code>FileChannel</code> <em>không hề</em> gỡ ánh xạ <code>MappedByteBuffer</code>! Vùng ánh xạ vẫn tồn tại (khoá không cho xoá tệp trên Windows, hoặc giữ không gian địa chỉ ảo trên Linux) cho tới tận khi GC thu gom đối tượng và chạy <code>Cleaner</code> nội bộ.</li>
<li><strong>Nếu tiến trình khác cắt ngắn tệp đang ánh xạ thì sao?</strong> Khi Java chạm vào trang nhớ vượt quá độ dài mới của tệp, hệ điều hành phát tín hiệu <code>SIGBUS</code> — trên HotSpot, truy cập qua <code>MappedByteBuffer</code> thường bị chuyển thành <code>InternalError</code> (<code>"a fault occurred in a recent unsafe memory access..."</code>) hoặc có thể làm sập JVM tuỳ kiểu truy cập/nền tảng; không có cách xử lý đáng tin cậy nào ở tầng ứng dụng.</li>
<li><strong>Người kế nhiệm hiện đại — Foreign Function &amp; Memory API (JEP 454, chính thức từ JDK 22):</strong> nhìn dòng 268 của <code>00-javap-nio.txt</code> sẽ thấy <code>FileChannel</code> đã có thêm <code>map(MapMode, long, long, Arena)</code> trả về <code>MemorySegment</code> (preview ở JDK 21, chính thức từ JDK 22). <code>MemorySegment</code> đại diện cho vùng nhớ địa chỉ 64-bit (phá bỏ giới hạn 2 GB), còn <code>Arena</code> quản lý vòng đời giúp gỡ ánh xạ ngay lập tức, xác định 100% khi khối <code>try-with-resources</code> kết thúc:</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ JDK 22 (JEP 454 — không chạy trên máy soạn JDK 21)</span>
try (Arena arena = Arena.ofConfined()) {
    MemorySegment seg = fileChannel.map(FileChannel.MapMode.READ_WRITE, 0, sizeOver2GB, arena);
    int firstInt = seg.get(ValueLayout.JAVA_INT, 0);
} <span class="tok-comment">// Arena.close() lập tức gỡ ánh xạ (unmap) xác định, không phải chờ GC!</span></code></pre>

<h3>4. Zero-copy với FileChannel.transferTo()</h3>
<p>Liên tưởng đời thường: kho hàng cần chuyển 1.000 thùng sữa từ xe tải chở tới sang xe giao hàng đi luôn. Cách I/O cổ điển bắt công nhân bốc từng thùng lên tầng hai văn phòng (Java heap), xếp ra bàn, rồi lại bê từng thùng xuống xe giao hàng. Còn <strong>zero-copy</strong> (<code>FileChannel.transferTo()</code> — truyền không sao chép qua không gian người dùng) lùi hai đuôi xe áp sát nhau và đẩy thẳng pallet từ page cache của nhân hệ điều hành sang bộ đệm socket — không gian người dùng của JVM không phải chạm hay chép dù chỉ 1 byte dữ liệu.</p>
<p>Ở tầng hệ điều hành, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">OS 11.4</a> đã phân tích <code>sendfile</code> và <code>copy_file_range</code>. Ở tầng Java, đây là những gì thay đổi khi bạn thay vòng lặp đọc/ghi cổ điển bằng <code>FileChannel.transferTo(pos, count, target)</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">I/O cổ điển qua Java Heap (5 lần chép — 4 lần nếu bỏ bước chép ngầm của JDK; 4 lần chuyển ngữ cảnh)</span><span class="lz-v">Đĩa → (DMA) → Page Cache của nhân → (CPU chép) → bộ đệm native/direct tạm của JDK ↔ mảng <code>byte[]</code> trên Java Heap (thêm 1 lần chép ngầm) → (CPU chép) → Socket Buffer của nhân → (DMA) → Card mạng (NIC).</span></div>
<div class="lz-layer"><span class="lz-k">NIO DirectByteBuffer (4 lần chép: 2 DMA + 2 CPU; 4 lần chuyển ngữ cảnh)</span><span class="lz-v">Bỏ được bước chép ngầm giữa Heap và direct buffer tạm, còn lại Đĩa → (DMA) → Page Cache → (CPU chép) → DirectByteBuffer (không gian người dùng) → (CPU chép) → Socket Buffer → (DMA) → Card mạng (NIC).</span></div>
<div class="lz-layer"><span class="lz-k">FileChannel.transferTo() (Zero-copy: 2 lần DMA, 0 lần CPU chép; 2 lần chuyển ngữ cảnh)</span><span class="lz-v">Đĩa → (DMA) → Page Cache của nhân → (<code>sendfile</code> truyền mô tả DMA gom mảnh ngay trong nhân) → (DMA) → Card mạng (NIC). Không gian người dùng JVM chép <strong>0 byte</strong>!</span></div>
</div>

<p>Hãy đo thật cả ba đường đi trên cùng tệp 32 MB — vừa chép trên đĩa vừa gửi qua TCP loopback <code>127.0.0.1:18852</code> — trong <code>04-zero-copy-transferto.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-zero-copy-transferto.java — Đo thật chép tệp 32 MB &amp; gửi qua TCP: Stream vs DirectBuf vs transferTo</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.channels.ServerSocketChannel;
import java.nio.channels.SocketChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

class ZeroCopyTransferTo {

    static long[] chepTransferTo(Path nguon, Path dich) throws IOException {
        long t0 = System.nanoTime();
        long soLanGoi = 0;
        try (FileChannel in = FileChannel.open(nguon, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(dich,
                     StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
            long size = in.size();
            long pos = 0;
            <span class="tok-comment">// BẮT BUỘC dùng vòng while: transferTo() có thể chuyển ÍT HƠN count trong 1 lần gọi!</span>
            while (pos &lt; size) {
                long moved = in.transferTo(pos, size - pos, out);
                soLanGoi++;
                if (moved == 0) throw new IOException(pos &gt;= in.size() ? "Unexpected EOF" : "No progress");
                pos += moved;
            }
        }
        return new long[]{System.nanoTime() - t0, soLanGoi};
    }

    static void guiQuaTcp(Path nguon, int cong, boolean dungTransferTo) throws Exception {
        long kichThuoc = Files.size(nguon);
        CountDownLatch serverSanSang = new CountDownLatch(1);
        AtomicLong tongNhan = new AtomicLong();

        Thread server = new Thread(() -&gt; {
            try (ServerSocketChannel ssc = ServerSocketChannel.open()) {
                ssc.bind(new InetSocketAddress("127.0.0.1", cong));
                serverSanSang.countDown();
                try (SocketChannel sc = ssc.accept()) {
                    ByteBuffer buf = ByteBuffer.allocateDirect(64 * 1024);
                    long dem = 0;
                    int n;
                    while ((n = sc.read(buf)) != -1) {
                        dem += n;
                        buf.clear();
                    }
                    tongNhan.set(dem);
                }
            } catch (IOException e) {
                e.printStackTrace();
            }
        }, "tcp-sink");
        server.setDaemon(true);
        server.start();
        if (!serverSanSang.await(5, java.util.concurrent.TimeUnit.SECONDS)) throw new IOException("Server timeout");

        long t0 = System.nanoTime();
        long soLanGoi = 0;
        try (FileChannel fc = FileChannel.open(nguon, StandardOpenOption.READ);
             SocketChannel client = SocketChannel.open(new InetSocketAddress("127.0.0.1", cong))) {
            if (dungTransferTo) {
                long pos = 0;
                while (pos &lt; kichThuoc) {
                    long moved = fc.transferTo(pos, kichThuoc - pos, client);
                    soLanGoi++;
                    if (moved == 0) throw new IOException(pos &gt;= fc.size() ? "Unexpected EOF" : "No progress");
                    pos += moved;
                }
            } else {
                ByteBuffer buf = ByteBuffer.allocate(8192);
                while (fc.read(buf) != -1) {
                    buf.flip();
                    while (buf.hasRemaining()) {
                        client.write(buf);
                        soLanGoi++;
                    }
                    buf.clear();
                }
            }
        }
        server.join(5000);
        if (server.isAlive() || tongNhan.get() != kichThuoc) throw new IOException("Incomplete transfer");
        long elapsed = System.nanoTime() - t0;
        String ten = dungTransferTo ? "FileChannel.transferTo -&gt; Socket" : "HeapByteBuffer(8KB) -&gt; Socket   ";
        System.out.printf("  %s | %6.2f ms | so lan goi ghi=%4d | nhan=%d B (khop=%s)%n",
                ten, elapsed / 1e6, soLanGoi, tongNhan.get(), tongNhan.get() == kichThuoc);
    }

    static void doDia(Path src, Path dst, boolean print) throws IOException {
        long t = System.nanoTime();
        try (var in = Files.newInputStream(src); var out = Files.newOutputStream(dst)) {
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) != -1;) out.write(buf, 0, n);
        }
        if (print) System.out.printf("  Classic Stream byte[8KB]:  %7.2f ms | kich thuoc dich=%d B%n",
                (System.nanoTime() - t) / 1e6, Files.size(dst));
        t = System.nanoTime();
        try (var in = FileChannel.open(src);
             var out = FileChannel.open(dst, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
            var b = ByteBuffer.allocateDirect(65536);
            while (in.read(b) != -1) {
                b.flip();
                while (b.hasRemaining()) out.write(b);
                b.clear();
            }
        }
        if (print) System.out.printf("  FileChannel DirectBuf 64KB:%7.2f ms | kich thuoc dich=%d B%n",
                (System.nanoTime() - t) / 1e6, Files.size(dst));
        long[] a = chepTransferTo(src, dst);
        if (print) System.out.printf("  FileChannel.transferTo():  %7.2f ms | so lan goi=%d | kich thuoc dich=%d B%n",
                a[0] / 1e6, a[1], Files.size(dst));
    }

    public static void main(String[] args) throws Exception {
        Path src = Files.createTempFile("nio", ".src");
        try {
            Path dst = Files.createTempFile("nio", ".dst");
            try {
                Files.write(src, new byte[32 * 1024 * 1024]);
                doDia(src, dst, false);
                System.out.println("=== 1) Chep tep 32 MB tren dia (sau 1 luot lam nong) ===");
                doDia(src, dst, true);
                if (Files.mismatch(src, dst) != -1) throw new IOException("Copy mismatch");
                System.out.println("=== 2) Gui tep 32 MB qua TCP loopback 127.0.0.1:18852 ===");
                guiQuaTcp(src, 18852, false);
                guiQuaTcp(src, 18852, true);
            } finally { Files.deleteIfExists(dst); }
        } finally { Files.deleteIfExists(src); }
    }
}</code></pre>
<p>Thời gian và số lần gọi thay đổi theo máy và từng lần chạy.</p>
<div class="out">=== 1) Chep tep 32 MB tren dia (sau 1 luot lam nong) ===
  Classic Stream byte[8KB]:   106.76 ms | kich thuoc dich=33554432 B
  FileChannel DirectBuf 64KB:  44.86 ms | kich thuoc dich=33554432 B
  FileChannel.transferTo():    26.29 ms | so lan goi=1 | kich thuoc dich=33554432 B
=== 2) Gui tep 32 MB qua TCP loopback 127.0.0.1:18852 ===
  HeapByteBuffer(8KB) -&gt; Socket    |  40.03 ms | so lan goi ghi=4096 | nhan=33554432 B (khop=true)
  FileChannel.transferTo -&gt; Socket |   5.73 ms | so lan goi ghi=   1 | nhan=33554432 B (khop=true)</div>
<p>Nhìn phần 2 của kết quả chạy thật (một lần chạy trên máy soạn JDK 21.0.9, macOS arm64; lần chạy lặp ra 31,28 ms vs 5,82 ms): gửi 32 MB từ đĩa qua TCP socket bằng <code>HeapByteBuffer</code> 8 KB tốn <strong>4.096 lần gọi ghi</strong> và <strong>40,03 ms</strong>, còn <code>FileChannel.transferTo()</code> chỉ mất <strong>5,73 ms</strong> với <strong>1 lần gọi</strong> và không kéo một byte dữ liệu nào lên Java heap. Lưu ý rằng con số 40,03 ms so với 5,73 ms chỉ là một lần chạy trên loopback nội bộ (bên nhận nằm cùng máy), không phải tỉ lệ tăng tốc ~7× cố định cho mọi tình huống: <strong>trên mạng thật, băng thông NIC quyết định, nên mức tăng chủ yếu là tiết kiệm CPU và GC</strong>. Trong thực tế, Apache Kafka dùng <code>FileChannel.transferTo()</code> cho đường consumer đọc các đoạn log từ page cache đĩa gửi thẳng ra socket (khi không bật TLS), giúp giảm tải CPU và áp lực bộ gom rác JVM. (Lưu ý quan trọng: nếu chính JVM phải mã hoá TLS hay nén GZIP ngay trên đường gửi, dữ liệu bắt buộc phải chép lên không gian người dùng để CPU xử lý nên không còn zero-copy thuần nữa — trừ khi bạn đẩy TLS ra reverse proxy như nginx hoặc dùng kTLS của nhân.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng một lệnh <code>transferTo(0, fileSize, target)</code> sẽ chuyển trọn vẹn cả tệp lớn sẽ âm thầm làm cụt tệp trên production.</strong> Javadoc chính thức của <code>FileChannel.transferTo()</code> cảnh báo rõ hàm này <em>được phép chuyển ít hơn số byte bạn yêu cầu</em> — ví dụ nhân Linux giới hạn cỡ tối đa một lần gọi <code>sendfile</code> (thường ~2 GB trừ 1 trang, hoặc các bản JDK cũ chia khúc 8 MB), và với <code>SocketChannel</code> không chặn thì nó dừng ngay khi bộ đệm gửi của nhân đầy (thậm chí trả về <code>0</code> cho tới khi có <code>OP_WRITE</code>). Với tệp cố định, chỉ kết thúc thành công khi đã gửi đủ kích thước ban đầu. Chỉ cộng số byte dương. Nếu nhận 0 khi còn thiếu, kiểm tra xem nguồn đã hết sớm vì tệp bị thu ngắn hay chỉ tạm thời chưa tiến thêm. Cả hai đích trong ví dụ đều dùng chế độ chặn nên ta báo lỗi ngay. Nếu bộ đệm socket không chặn đầy, giữ vị trí và tiếp tục khi có <code>OP_WRITE</code>.</p></div>

<h3>5. Selector không chặn: tự dựng máy chủ echo một luồng</h3>
<p>Liên tưởng đời thường: một nhà hàng có 1.000 bàn đang ngồi. Kiểu BIO cổ điển thuê 1.000 phục vụ — mỗi người đứng bất động cạnh một bàn chờ khách ngẩng lên. Kiểu <strong>Selector</strong> chỉ thuê <em>một</em> quản lý sảnh đứng trước bảng chuông điện tử: bàn nào bấm chuông (khách mới vào cửa = <code>OP_ACCEPT</code>, khách gọi món = <code>OP_READ</code>, hay cửa bếp vừa trống để bưng món còn nợ ra = <code>OP_WRITE</code>) thì đèn bàn đó sáng lên. Quản lý chỉ xử lý đúng những bàn sáng đèn rồi quay lại nhìn bảng.</p>
<p>Ở tầng hệ điều hành, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3</a> đã giải thích cơ chế <code>epoll</code>/<code>kqueue</code>. Trong Java NIO, <code>Selector.open()</code> tự động chọn trình cài đặt bản địa của hệ điều hành (<code>sun.nio.ch.KQueueSelectorImpl</code> trên macOS, <code>sun.nio.ch.EPollSelectorImpl</code> trên Linux). Soi các hằng số bitmask thật từ <code>00-javap-nio.txt</code>:</p>
<div class="out">Compiled from "SelectionKey.java"
public abstract class java.nio.channels.SelectionKey {
  public static final int OP_READ = 1;
  public static final int OP_WRITE = 4;
  public static final int OP_CONNECT = 8;
  public static final int OP_ACCEPT = 16;
…
  public int interestOpsOr(int);
  public int interestOpsAnd(int);
…
  public final java.lang.Object attach(java.lang.Object);
  public final java.lang.Object attachment();
}</div>
<p>Có bốn chi tiết phân biệt một đoạn code <code>Selector</code> đồ chơi trong sách giáo khoa với một máy chủ chạy được ngoài đời thật:</p>
<ol>
<li><strong>Bắt buộc <code>configureBlocking(false)</code>:</strong> đăng ký một kênh đang ở chế độ chặn vào <code>Selector</code> sẽ ném ngay <code>IllegalBlockingModeException</code>.</li>
<li><strong>Bắt buộc gọi <code>it.remove()</code> (hoặc dùng <code>select(Consumer&lt;SelectionKey&gt;)</code> của JDK 11+):</strong> <code>Selector</code> chỉ <em>thêm</em> các khoá sẵn sàng vào tập <code>selectedKeys()</code> chứ <strong>không bao giờ tự xoá chúng</strong>. Quên <code>it.remove()</code> khiến vòng lặp sau xử lý lại các khoá cũ mãi mãi (gọi <code>accept()</code> lúc không có khách mới sẽ trả về <code>null</code> và vỡ <code>NullPointerException</code>!). Từ JDK 11, bạn có thể gọi <code>selector.select(key -&gt; ...)</code> để JDK tự gỡ từng khoá sau khi hàm xử lý chạy xong.</li>
<li><strong>Tuyệt đối không bật <code>OP_WRITE</code> liên tục:</strong> bộ đệm gửi của socket gần như lúc nào cũng còn chỗ trống, nên để <code>OP_WRITE</code> bật thường trực sẽ khiến <code>select()</code> trả về ngay lập tức hàng triệu lần mỗi giây và đốt trọn <strong>100% một lõi CPU</strong> dù chẳng có gì để gửi! Quy tắc chuẩn (kiểm soát áp lực ngược — <em>backpressure</em>): thử gọi <code>channel.write(buf)</code> ngay; <em>chỉ khi</em> <code>buf.hasRemaining()</code> vẫn đúng (bộ đệm gửi của OS tạm đầy) mới bật <code>key.interestOpsOr(SelectionKey.OP_WRITE)</code>; và ngay khi hàng đợi ghi đã rỗng trong nhánh xử lý <code>OP_WRITE</code> thì tắt ngay bằng <code>key.interestOpsAnd(~SelectionKey.OP_WRITE)</code>.</li>
<li><strong>TCP là dòng byte liên tục, KHÔNG phải dòng tin nhắn (Framing, an toàn UTF-8 và giới hạn độ dài dòng):</strong> một lệnh <code>client.write("ECHO xin_chào&#92;n")</code> có thể bị mạng chia thành hai gói tới lệch giờ nhau (<strong>half-packet / nửa gói</strong>), hoặc hai lệnh gửi liên tiếp bị gộp chung trong một lần <code>read()</code> (<strong>sticky-packet / dính gói</strong>: <code>"PING&#92;nECHO ok&#92;n"</code>). Bắt buộc phải gắn đối tượng trạng thái riêng cho từng kết nối bằng <code>key.attach(...)</code> để ghép ở <strong>mức byte thô</strong> và cắt đủ dòng theo <code>&#92;n</code> (hoặc tiền tố độ dài) rồi <em>mới</em> giải mã UTF-8 — nếu bạn gọi <code>UTF_8.decode()</code> thẳng lên từng mảnh <code>read()</code>, một ký tự UTF-8 nhiều byte bị cắt đôi giữa hai gói sẽ sinh ra ký tự lỗi <code>U+FFFD</code> (cách khác là dùng <code>CharsetDecoder</code> có trạng thái giữ phần byte dư). Đồng thời, luôn đặt <strong>giới hạn độ dài dòng tối đa</strong> (ví dụ 1 KB) rồi đóng kết nối nếu vượt ngưỡng — nếu không, một client cố tình gửi dữ liệu mãi không có <code>&#92;n</code> sẽ làm máy chủ phình RAM vô hạn!</li>
</ol>

<p><strong>Bốn cơ chế cốt lõi của <code>Selector</code> rất hay bị hỏi trong phỏng vấn:</strong></p>
<ul>
<li><strong><code>select()</code> vs <code>select(timeout)</code> vs <code>selectNow()</code>:</strong> <code>select()</code> chặn vô thời hạn cho tới khi có ít nhất một kênh sẵn sàng (hoặc được đánh thức); <code>select(long timeout)</code> chặn tối đa <code>timeout</code> ms; <code>selectNow()</code> không chặn và trả về ngay lập tức (trả <code>0</code> nếu chưa có kênh nào sẵn sàng).</li>
<li><strong><code>selector.wakeup()</code>:</strong> đánh thức ngay lập tức luồng đang ngủ trong <code>select()</code> (được dùng ở dòng đóng máy chủ trong <code>05-selector-echo-server.java</code> để thoát vòng lặp ngay mà không phải đợi hết 200 ms timeout). Nếu lúc gọi chưa có luồng nào nằm trong <code>select()</code>, thì lần gọi <code>select()</code> <em>kế tiếp</em> sẽ trả về ngay lập tức.</li>
<li><strong>An toàn luồng trên JDK 21.</strong> Bản thân selector và tập khoá đã đăng ký (<code>keys()</code>) an toàn khi nhiều luồng cùng truy cập. Tập khoá được chọn (<code>selectedKeys()</code>) và tập khoá đã huỷ thì không. Thay đổi đăng ký hay tập sự kiện quan tâm trong lúc chọn có hiệu lực từ lượt chọn tiếp theo. Đừng giả định <code>register()</code> luôn phải đợi <code>select()</code> trả về. Một cách đơn giản là đưa việc vào <code>ConcurrentLinkedQueue</code>, gọi <code>wakeup()</code> rồi để luồng chạy vòng lặp đăng ký kênh và duyệt tập khoá được chọn.</li>
<li><strong><code>key.cancel()</code> và <code>key.isValid()</code>:</strong> gọi <code>key.cancel()</code> (hoặc đóng kênh) lập tức đánh dấu khoá hết hiệu lực (<code>isValid()</code> thành <code>false</code>) và đưa khoá vào tập chờ huỷ (cancelled-key set), nhưng việc gỡ kênh khỏi <code>epoll</code>/<code>kqueue</code> ở tầng OS chỉ hoàn tất ở lần gọi <code>select()</code> <em>tiếp theo</em>. Vì vậy mọi vòng xử lý sự kiện đều phải kiểm tra <code>if (!key.isValid()) continue;</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. selector.select()</span><span class="lz-t">1 luồng ngủ trong OS</span><span class="lz-d">Luồng ngủ trong <code>kqueue</code>/<code>epoll</code>, tốn ~0% CPU cho tới khi có kênh nào phát sinh sự kiện.</span></div>
<div class="lz-step"><span class="lz-k">2. OP_ACCEPT</span><span class="lz-t">Nhận &amp; đăng ký khách mới</span><span class="lz-d"><code>ssc.accept()</code> → <code>configureBlocking(false)</code> → đăng ký <code>OP_READ</code> kèm đối tượng trạng thái riêng.</span></div>
<div class="lz-step"><span class="lz-k">3. OP_READ + Framing</span><span class="lz-t">Đọc byte &amp; tách dòng lệnh</span><span class="lz-d">Nếu <code>read() == -1</code> thì đóng socket. Ngược lại ghép vào bộ đệm riêng và cắt đủ từng dòng kết thúc bằng <code>&#92;n</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Ghi ngay / OP_WRITE</span><span class="lz-t">Xả hàng đợi có backpressure</span><span class="lz-d">Ghi ngay lập tức; chỉ bật <code>OP_WRITE</code> nếu ghi chưa hết, và tắt ngay khi hàng đợi rỗng.</span></div>
<div class="lz-step"><span class="lz-k">5. it.remove()</span><span class="lz-t">Gỡ khoá đã xử lý</span><span class="lz-d">Xoá khoá khỏi <code>selectedKeys()</code> để vòng <code>select()</code> sau không lặp lại sự kiện cũ.</span></div>
</div>

<p>Chạy <code>05-selector-echo-server.java</code>: máy chủ NIO Selector 1 luồng chạy thật trên <code>127.0.0.1:18853</code> phục vụ 20 client đồng thời — trong đó Client #0 cố tình chặt đôi ngay giữa ký tự UTF-8 hai byte (<code>'à'</code> = <code>0xC3 0xA0</code>) cách nhau 30 ms, Client #1 dán liền 2 lệnh trong cùng 1 lần gửi (dính gói), và Client #2 đóng vai client đọc chậm yêu cầu phản hồi <code>BULK</code> 512 KB với bộ đệm socket nhỏ để ép nhánh backpressure <code>OP_WRITE</code> thực sự bật lên rồi tắt đi:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-selector-echo-server.java — Máy chủ NIO Selector 1 luồng + framing mức byte (an toàn UTF-8, trần 1 KB) + bật/tắt OP_WRITE</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.StandardSocketOptions;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class SelectorEchoServer {

    static final int PORT = 18853;
    static final int MAX_LINE_BYTES = 1024;
    static final byte[] BULK_PAYLOAD = ("B".repeat(512 * 1024) + "&#92;n").getBytes(StandardCharsets.UTF_8);

    static class TrangThaiKetNoi {
        final ByteBuffer docBuf = ByteBuffer.allocate(1024);
        final byte[] dongHienTai = new byte[MAX_LINE_BYTES];
        int doDaiDong = 0;
        final Queue&lt;ByteBuffer&gt; hangDoiGhi = new ArrayDeque&lt;&gt;();
    }

    static String client(int id) throws Exception {
        try (Socket socket = new Socket("127.0.0.1", PORT)) {
            socket.setSoTimeout(10000);
            var out = socket.getOutputStream();
            var in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            String request = switch (id) {
                case 0 -&gt; "ECHO xin_chào_half&#92;n";
                case 1 -&gt; "PING&#92;nECHO sticky_ok&#92;n";
                case 2 -&gt; "BULK&#92;n";
                default -&gt; "ECHO client-" + id + "&#92;n";
            };
            byte[] b = request.getBytes(StandardCharsets.UTF_8);
            if (id == 0) {
                int cut = "ECHO xin_ch".length() + 1;
                out.write(b, 0, cut);
                Thread.sleep(30);
                out.write(b, cut, b.length - cut);
            } else out.write(b);
            if (id == 2) Thread.sleep(150);
            String reply = Objects.requireNonNull(in.readLine());
            if (id == 1) reply = List.of(reply, in.readLine()).toString();
            String expected = switch (id) {
                case 0 -&gt; "xin_chào_half";
                case 1 -&gt; "[PONG, sticky_ok]";
                case 2 -&gt; "B".repeat(512 * 1024);
                default -&gt; "client-" + id;
            };
            if (!reply.equals(expected)) throw new IOException("Wrong reply " + id);
            return switch (id) {
                case 0 -&gt; "half-packet UTF-8 -&gt; " + reply;
                case 1 -&gt; "sticky-packet -&gt; " + reply;
                case 2 -&gt; "slow-reader (OP_WRITE) -&gt; nhan " + reply.length() + " B";
                default -&gt; reply;
            };
        }
    }

    public static void main(String[] args) throws Exception {
        try (var sel = Selector.open(); var server = ServerSocketChannel.open();
             var clients = Executors.newVirtualThreadPerTaskExecutor()) {
            server.bind(new InetSocketAddress("127.0.0.1", PORT));
            server.configureBlocking(false);
            server.register(sel, SelectionKey.OP_ACCEPT);
            System.out.println("=== 1) Khoi dong may chu NIO Selector 1 luong tren 127.0.0.1:18853 ===");
            System.out.println("  Selector implementation: " + sel.getClass().getName());
            System.out.println("=== 2) Gui thu 20 client dong thoi (cat doi UTF-8, dinh goi &amp; client doc cham kich OP_WRITE) ===");
            var commands = new AtomicInteger();
            var on = new AtomicInteger();
            var off = new AtomicInteger();
            var results = new ArrayList&lt;CompletableFuture&lt;String&gt;&gt;();
            for (int i = 0; i &lt; 20; i++) {
                int id = i;
                results.add(CompletableFuture.supplyAsync(() -&gt; {
                    try { return client(id); }
                    catch (Exception e) { throw new CompletionException(e); }
                }, clients));
            }
            var done = CompletableFuture.allOf(results.toArray(CompletableFuture[]::new));
            done.whenComplete((v, e) -&gt; sel.wakeup());
            Thread.currentThread().setName("nio-selector-loop");
            int accepted = 0;
            try {
                while (!done.isDone()) {
                    sel.select(200);
                    var it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey key = it.next();
                        it.remove();
                        if (!key.isValid()) continue;
                        if (key.isAcceptable()) {
                            var ch = server.accept();
                            if (ch == null) continue;
                            ch.configureBlocking(false);
                            ch.setOption(StandardSocketOptions.SO_SNDBUF, 8192);
                            ch.register(sel, SelectionKey.OP_READ, new TrangThaiKetNoi());
                            accepted++;
                            continue;
                        }
                        try {
                            if (key.isReadable()) xuLyDoc(key, commands, on);
                            if (key.isValid() &amp;&amp; key.isWritable()) xuLyGhi(key, off);
                        } catch (IOException e) { key.channel().close(); }
                    }
                }
                for (int i = 0; i &lt; results.size(); i++) {
                    String reply = results.get(i).get();
                    if (i &lt; 4) System.out.println("  Client #" + i + ": " + reply);
                }
                System.out.println("=== 3) Thong ke may chu ===");
                System.out.println("  So luong may chu xu ly su kien: 1 [" + Thread.currentThread().getName() + "]");
                System.out.println("  Tong ket noi phuc vu: " + accepted + " | tong lenh xu ly: " + commands);
                System.out.println("  Client nhan phan hoi thanh cong: " + results.size() + "/20 | bat OP_WRITE: " + on + " | tat OP_WRITE: " + off);
            } finally {
                for (var key : sel.keys()) key.channel().close();
            }
        }
    }

    static void xuLyDoc(SelectionKey key, AtomicInteger tongLenh, AtomicInteger soLanBatOpWrite) throws IOException {
        SocketChannel ch = (SocketChannel) key.channel();
        TrangThaiKetNoi st = (TrangThaiKetNoi) key.attachment();
        int n = ch.read(st.docBuf);
        if (n == -1) {
            key.cancel();
            ch.close();
            return;
        }
        if (n == 0) return;

        st.docBuf.flip();
        while (st.docBuf.hasRemaining()) {
            byte b = st.docBuf.get();
            if (b == '&#92;n') {
                <span class="tok-comment">// Chỉ giải mã UTF-8 sau khi ghép đủ dòng ở mức byte (an toàn với ký tự UTF-8 nhiều byte bị cắt đôi)</span>
                String dong = new String(st.dongHienTai, 0, st.doDaiDong, StandardCharsets.UTF_8).trim();
                st.doDaiDong = 0;
                tongLenh.incrementAndGet();
                if (dong.equals("BULK")) {
                    st.hangDoiGhi.add(ByteBuffer.wrap(BULK_PAYLOAD));
                } else {
                    String phanHoi = dong.equals("PING") ? "PONG&#92;n"
                            : dong.startsWith("ECHO ") ? dong.substring(5) + "&#92;n"
                            : "ERR unknown&#92;n";
                    st.hangDoiGhi.add(ByteBuffer.wrap(phanHoi.getBytes(StandardCharsets.UTF_8)));
                }
            } else {
                if (st.doDaiDong &gt;= MAX_LINE_BYTES) {
                    <span class="tok-comment">// Ngắt kết nối nếu client gửi quá 1 KB không có '&#92;n' để chống tràn RAM</span>
                    key.cancel();
                    ch.close();
                    return;
                }
                st.dongHienTai[st.doDaiDong++] = b;
            }
        }
        st.docBuf.clear();

        <span class="tok-comment">// Thử ghi ngay; CHỈ bật OP_WRITE nếu bộ đệm gửi của OS tạm đầy</span>
        if (!ghiHetHangDoi(ch, st) &amp;&amp; (key.interestOps() &amp; SelectionKey.OP_WRITE) == 0) {
            soLanBatOpWrite.incrementAndGet();
            key.interestOpsOr(SelectionKey.OP_WRITE);
        }
    }

    static void xuLyGhi(SelectionKey key, AtomicInteger soLanTatOpWrite) throws IOException {
        SocketChannel ch = (SocketChannel) key.channel();
        TrangThaiKetNoi st = (TrangThaiKetNoi) key.attachment();
        if (ghiHetHangDoi(ch, st)) {
            <span class="tok-comment">// BẮT BUỘC tắt OP_WRITE ngay khi ghi xong, không thì select() quay 100% CPU!</span>
            key.interestOpsAnd(~SelectionKey.OP_WRITE);
            soLanTatOpWrite.incrementAndGet();
        }
    }

    static boolean ghiHetHangDoi(SocketChannel ch, TrangThaiKetNoi st) throws IOException {
        while (!st.hangDoiGhi.isEmpty()) {
            ByteBuffer head = st.hangDoiGhi.peek();
            ch.write(head);
            if (head.hasRemaining()) {
                return false;
            }
            st.hangDoiGhi.poll();
        }
        return true;
    }
}</code></pre>
<p>Lớp selector tuỳ hệ điều hành. TCP có thể gộp các lần ghi, số lượt bật OP_WRITE tuỳ bộ đệm và thời điểm đọc.</p>
<div class="out">=== 1) Khoi dong may chu NIO Selector 1 luong tren 127.0.0.1:18853 ===
  Selector implementation: sun.nio.ch.KQueueSelectorImpl
=== 2) Gui thu 20 client dong thoi (cat doi UTF-8, dinh goi &amp; client doc cham kich OP_WRITE) ===
  Client #0: half-packet UTF-8 -&gt; xin_chào_half
  Client #1: sticky-packet -&gt; [PONG, sticky_ok]
  Client #2: slow-reader (OP_WRITE) -&gt; nhan 524288 B
  Client #3: client-3
=== 3) Thong ke may chu ===
  So luong may chu xu ly su kien: 1 [nio-selector-loop]
  Tong ket noi phuc vu: 20 | tong lenh xu ly: 21
  Client nhan phan hoi thanh cong: 20/20 | bat OP_WRITE: 1 | tat OP_WRITE: 1</div>
<p>Nhìn kết quả kia: <strong>đúng một luồng duy nhất</strong> (<code>nio-selector-loop</code>) chạy trên <code>KQueueSelectorImpl</code> của macOS đã xử lý trọn vẹn 20 client TCP đồng thời với 21 lệnh, ghép hoàn hảo ký tự UTF-8 bị cắt đôi của Client #0 (<code>"xin_chào_half"</code>), tách sạch hai lệnh dính liền của Client #1 (<code>[PONG, sticky_ok]</code>), và thực sự kích hoạt đủ chu trình bật/tắt <code>OP_WRITE</code> trên Client #2 đọc chậm (<code>bat OP_WRITE: 1 | tat OP_WRITE: 1</code> khi đẩy 524.288 B). Chính bộ khung vòng lặp Reactor 1 luồng này là trái tim của <code>NioEventLoop</code> trong Netty, vòng sự kiện của Redis, và là một trong hai phương án kiến trúc bạn sẽ cân đo cho dự án cuối khoá <strong>CTCache</strong> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">bài 14.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt lệnh chặn trong luồng Selector sẽ làm đơ TOÀN BỘ khách hàng, và Selector thô còn có lỗi góc khuất ở tầng OS.</strong> Thứ nhất, vì chỉ một luồng phục vụ tất cả socket, chỉ cần bạn gọi một truy vấn JDBC mất 200 ms ngay trong <code>xuLyDoc()</code> là cả 19 khách hàng còn lại đứng hình theo — các máy chủ Reactor thật (như Netty) luôn tách luồng <code>EventLoop</code> làm I/O cực nhanh khỏi pool worker xử lý nghiệp vụ. Thứ hai, NIO <code>Selector</code> thô trên Linux từng nổi tiếng với lỗi <code>epoll</code> quay bận (busy-spin): <code>selector.select()</code> tự trả về <code>0</code> liên tục khiến CPU vọt 100%; các framework như Netty phải tự đếm số lần trả <code>0</code> liên tiếp và tự động dựng lại một <code>Selector</code> mới để vượt qua. Vì vậy khi đi làm, bạn hiểu sâu <code>Selector</code> để debug và làm chủ kiến trúc, còn trong sản phẩm thật hãy dùng <strong>Netty</strong> (hoặc Tomcat/Undertow/Virtual Threads) thay vì tự bảo trì <code>Selector</code> thô từ đầu.</p></div>

<h3>6. BIO, NIO, AIO khác nhau thế nào — và Virtual Threads JDK 21 đổi cuộc chơi ra sao</h3>
<p>Java có đủ <strong>ba</strong> họ API I/O — cộng thêm lựa chọn thứ tư cực kỳ quan trọng từ JDK 21:</p>
<ul>
<li><strong>BIO (Blocking I/O — I/O đồng bộ chặn: <code>java.io</code>, <code>ServerSocket</code>, <code>Socket</code>):</strong> Code viết thẳng từ trên xuống dưới, cực kỳ dễ đọc và dễ debug, nhưng với luồng hệ điều hành (platform thread) cổ điển thì 10.000 kết nối nhàn rỗi đòi 10.000 luồng OS (tốn hàng gigabyte stack và chi phí chuyển ngữ cảnh).</li>
<li><strong>NIO (Non-blocking I/O — I/O đồng bộ không chặn: <code>java.nio</code>, <code>Channel</code>, <code>ByteBuffer</code>, <code>Selector</code>):</strong> Dồn kênh dựa trên <strong>tính sẵn sàng (readiness-based)</strong> — tức hệ điều hành vỗ vai báo "socket X đã có dữ liệu đọc được rồi", sau đó luồng của bạn tự gọi <code>read()</code> để lấy về. Chịu được hàng chục nghìn kết nối chỉ với vài luồng (nền tảng của Netty, Kafka, Tomcat NIO, Undertow, Spring WebFlux), đánh đổi bằng code máy trạng thái và xử lý khung gói phức tạp.</li>
<li><strong>AIO (Asynchronous I/O — I/O bất đồng bộ NIO.2 từ JDK 7: <code>AsynchronousSocketChannel</code>, <code>AsynchronousServerSocketChannel</code>, <code>AsynchronousFileChannel</code>):</strong> Dựa trên <strong>tính hoàn tất (completion-based)</strong> — thay vì chờ báo "sẵn sàng", bạn đưa sẵn một bộ đệm trống kèm <code>CompletionHandler</code> (hoặc nhận <code>Future&lt;Integer&gt;</code>), và chỉ khi dữ liệu đã chuyển xong xuôi vào bộ đệm thì OS/runtime mới gọi ngược callback. Vì sao Java AIO gần như vắng bóng ở các máy chủ Linux thật (và chính Netty đã gỡ bỏ tầng AIO)? Trên Windows, nhân hỗ trợ sẵn <strong>IOCP (I/O Completion Ports)</strong> — một hàng đợi hoàn tất gốc trong nhân, nơi OS tự đọc/ghi mạng xong rồi đẩy kết quả hoàn tất vào hàng đợi cho luồng ứng dụng lấy ra, thay vì chỉ báo "sẵn sàng" như <code>epoll</code> trên Linux. Linux trước đây không có socket AIO gốc tương đương hiệu quả, nên bản JDK trên Linux phải giả lập AIO bằng <code>epoll</code> cộng thêm một thread pool nội bộ, vừa phức tạp kiểu "callback hell" vừa không nhanh hơn Netty NIO tinh chỉnh kỹ.</li>
<li><strong>BIO + Virtual Threads (Luồng ảo — JDK 21, JEP 444):</strong> Bạn vẫn viết code chặn tuần tự gọn đẹp (<code>ServerSocket</code> / <code>InputStream</code>). <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a> sẽ đi sâu cơ chế bên trong (unmount và NIO poller nội bộ); ở đây bạn chỉ cần nắm ý cốt lõi: <strong>virtual thread không giữ luồng OS khi chờ I/O</strong> — JVM tự nhả luồng OS ra cho virtual thread khác chạy, giúp bạn có được sự dễ đọc của BIO cùng khả năng mở rộng ngang ngửa NIO!</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BIO + Platform Threads (luồng OS)</div><div class="lz-nsub">Code chặn đơn giản; ổn với vài chục–vài trăm kết nối, nhưng chạm trần luồng OS khi lên bài toán C10K.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">NIO Selector / Netty</div><div class="lz-nsub">Dồn kênh không chặn theo sẵn sàng; chi phí cực thấp cho API gateway, proxy, message broker (Kafka) và máy chủ giao thức nhị phân.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">NIO.2 AIO (Asynchronous*Channel)</div><div class="lz-nsub">Bất đồng bộ theo hoàn tất (callback/Future); hiếm dùng trên server Linux vì JDK vẫn phải bọc qua epoll + thread pool.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">BIO + Virtual Threads (JDK 21+)</div><div class="lz-nsub">Code tuần tự dễ bảo trì nhưng JVM tự đỗ bằng NIO poller bên dưới — lựa chọn mặc định hiện đại cho đa số web API nghiệp vụ.</div></div></div>
</div>

<table>
<thead>
<tr><th>Tiêu chí</th><th>BIO (Luồng OS)</th><th>NIO (<code>Selector</code>)</th><th>AIO (NIO.2)</th><th>BIO + Virtual Threads (JDK 21)</th></tr>
</thead>
<tbody>
<tr><td>Kiểu chờ</td><td>Đồng bộ chặn</td><td>Đồng bộ không chặn (sẵn sàng)</td><td>Bất đồng bộ (hoàn tất)</td><td>Viết như chặn; JVM tự đỗ qua NIO poller</td></tr>
<tr><td>Đơn vị dữ liệu</td><td>Stream (1 chiều)</td><td>Buffer + Channel (2 chiều)</td><td>Buffer + <code>CompletionHandler</code>/<code>Future</code></td><td>Stream hoặc Channel</td></tr>
<tr><td>Độ phức tạp mã</td><td>Thấp (tuần tự)</td><td>Cao (máy trạng thái, framing, <code>OP_WRITE</code>)</td><td>Cao (callback lồng nhau)</td><td>Thấp (tuần tự)</td></tr>
<tr><td>Tải 10.000 kết nối</td><td>Kém (10.000 luồng OS)</td><td>Xuất sắc (chỉ vài luồng event loop)</td><td>Trung bình (tốn pool/dispatch trên Linux)</td><td>Xuất sắc (hàng triệu virtual thread nhẹ)</td></tr>
<tr><td>Hệ sinh thái tiêu biểu</td><td>Servlet cũ, CLI nhỏ</td><td>Netty, Kafka, Tomcat NIO, WebFlux</td><td>Tác vụ tệp bất đồng bộ / Windows IOCP</td><td>Spring Boot 3.2+ / dịch vụ JDK 21+</td></tr>
</tbody>
</table>

<p>Chạy <code>06-bio-nio-aio-so-sanh.java</code> để tận mắt nhìn callback <code>CompletionHandler</code> của AIO chạy trên thread pool nội bộ, <code>AsynchronousFileChannel</code> trả <code>Future</code>, và 20 kết nối chậm 80 ms tốn 1.727 ms trên BIO 1 luồng so với 91 ms trên Virtual Threads của JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-bio-nio-aio-so-sanh.java — Minh hoạ NIO.2 AIO (Socket &amp; File) và BIO 1 luồng vs Virtual Threads</span>
import java.io.*;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Set;
import java.util.concurrent.*;

class BioNioAioSoSanh {

    static void chayDemoAioSocket() throws Exception {
        Set&lt;String&gt; luongCallback = ConcurrentHashMap.newKeySet();
        CountDownLatch xong = new CountDownLatch(1);
        AsynchronousChannelGroup nhom = AsynchronousChannelGroup.withFixedThreadPool(2, r -&gt; {
            Thread t = new Thread(r, "aio-worker-" + System.nanoTime() % 1000);
            t.setDaemon(true);
            return t;
        });

        try (AsynchronousServerSocketChannel server = AsynchronousServerSocketChannel.open(nhom)) {
            server.bind(new InetSocketAddress("127.0.0.1", 18854));
            server.accept(null, new CompletionHandler&lt;AsynchronousSocketChannel, Void&gt;() {
                @Override
                public void completed(AsynchronousSocketChannel ch, Void att) {
                    luongCallback.add("accept@" + Thread.currentThread().getName());
                    ByteBuffer buf = ByteBuffer.allocate(9);
                    ch.read(buf, buf, new CompletionHandler&lt;Integer, ByteBuffer&gt;() {
                        @Override
                        public void completed(Integer n, ByteBuffer b) {
                            luongCallback.add("read@" + Thread.currentThread().getName());
                            if (n &lt; 0) { xong.countDown(); return; }
                            if (b.hasRemaining()) { ch.read(b, b, this); return; }
                            b.flip();
                            ch.write(b, b, new CompletionHandler&lt;Integer, ByteBuffer&gt;() {
                                @Override
                                public void completed(Integer w, ByteBuffer b2) {
                                    luongCallback.add("write@" + Thread.currentThread().getName());
                                    if (b2.hasRemaining()) { ch.write(b2, b2, this); return; }
                                    try { ch.close(); } catch (IOException ignored) {}
                                    xong.countDown();
                                }
                                @Override public void failed(Throwable exc, ByteBuffer b2) { xong.countDown(); }
                            });
                        }
                        @Override public void failed(Throwable exc, ByteBuffer b) { xong.countDown(); }
                    });
                }
                @Override public void failed(Throwable exc, Void att) { xong.countDown(); }
            });
            try (var client = new Socket("127.0.0.1", 18854)) {
                client.setSoTimeout(5000);
                client.getOutputStream().write("HELLO_AIO".getBytes(StandardCharsets.UTF_8));
                byte[] data = client.getInputStream().readNBytes(9);
                String echo = new String(data, StandardCharsets.UTF_8);
                if (!xong.await(5, TimeUnit.SECONDS) || !echo.equals("HELLO_AIO")) throw new IOException("Echo failed");
                System.out.printf("  Client AIO nhan (%dB): &#92;"%s&#92;"%n", data.length, echo);
                System.out.println("  Cac callback AIO da chay tren luong: " + luongCallback);
            }
        } finally { nhom.shutdownNow(); }
    }

    static long bio(boolean virtual) throws Exception {
        long t = System.nanoTime();
        try (var server = new ServerSocket();
             var clients = Executors.newVirtualThreadPerTaskExecutor();
             var handlers = virtual ? Executors.newVirtualThreadPerTaskExecutor() : Executors.newSingleThreadExecutor()) {
            server.bind(new InetSocketAddress("127.0.0.1", 18855));
            server.setSoTimeout(5000);
            var replies = new java.util.ArrayList&lt;Future&lt;Integer&gt;&gt;();
            for (int i = 0; i &lt; 20; i++) replies.add(clients.submit(() -&gt; {
                try (var c = new Socket("127.0.0.1", 18855)) {
                    c.setSoTimeout(5000);
                    return c.getInputStream().read();
                }
            }));
            for (int i = 0; i &lt; 20; i++) {
                var socket = server.accept();
                handlers.submit(() -&gt; {
                    try (socket) {
                        Thread.sleep(80);
                        socket.getOutputStream().write(1);
                    }
                    return null;
                });
            }
            for (var reply : replies) if (reply.get() != 1) throw new IOException("Incomplete response");
        }
        return (System.nanoTime() - t) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1) NIO.2 AIO: AsynchronousServerSocketChannel + CompletionHandler ===");
        chayDemoAioSocket();
        System.out.println("=== 2) NIO.2 AIO: AsynchronousFileChannel doc bat dong bo tra Future ===");
        Path file = Files.createTempFile("wal", ".txt");
        try {
            Files.writeString(file, "CTCache WAL record #1: SET user:1 Cuong&#92;n");
            try (var ch = AsynchronousFileChannel.open(file, StandardOpenOption.READ)) {
                var buf = ByteBuffer.allocate(64);
                while (buf.hasRemaining() &amp;&amp; ch.read(buf, buf.position()).get() &gt; 0) {}
                System.out.printf("  AsynchronousFileChannel doc %dB: &#92;"%s&#92;"%n", buf.position(),
                        StandardCharsets.UTF_8.decode(buf.flip()).toString().stripTrailing());
            }
        } finally { Files.deleteIfExists(file); }
        System.out.println("=== 3) BIO co dien (1 luong) vs BIO + Virtual Threads (JDK 21): 20 ket noi cham 80ms ===");
        System.out.printf("  BIO 1 luong tuan tu (20 ket noi x 80ms): %8d ms%n", bio(false));
        System.out.printf("  BIO + Virtual Threads (20 ket noi x 80ms): %6d ms%n", bio(true));
    }
}</code></pre>
<p>Thời gian, tên luồng và thứ tự liệt kê các callback thay đổi theo từng lần chạy.</p>
<div class="out">=== 1) NIO.2 AIO: AsynchronousServerSocketChannel + CompletionHandler ===
  Client AIO nhan (9B): "HELLO_AIO"
  Cac callback AIO da chay tren luong: [read@aio-worker-875, write@aio-worker-875, accept@aio-worker-291]
=== 2) NIO.2 AIO: AsynchronousFileChannel doc bat dong bo tra Future ===
  AsynchronousFileChannel doc 40B: "CTCache WAL record #1: SET user:1 Cuong"
=== 3) BIO co dien (1 luong) vs BIO + Virtual Threads (JDK 21): 20 ket noi cham 80ms ===
  BIO 1 luong tuan tu (20 ket noi x 80ms):     1727 ms
  BIO + Virtual Threads (20 ket noi x 80ms):     91 ms</div>
<p>Hai điểm nhìn rõ ngay sau lần chạy: thứ nhất, các <code>CompletionHandler</code> lồng nhau kiểu "callback hell" của AIO thực chất chạy trên các luồng worker của <code>AsynchronousChannelGroup</code> (<code>aio-worker-291</code>, <code>aio-worker-875</code>); thứ hai, 20 kết nối ngủ 80 ms tốn <strong>1.727 ms</strong> khi chạy tuần tự trên 1 luồng BIO, nhưng tụt xuống chỉ còn <strong>91 ms</strong> với Virtual Threads của JDK 21 — mà mã nguồn vẫn giữ nguyên phong cách <code>Socket</code> chặn đơn giản!</p>

<h3>7. So sánh với Node.js</h3>
<p>Vì bạn đã quen tự vận hành dịch vụ Node.js/Express (như web cuongthai.com trên VPS), Java NIO ánh xạ gần như 1-đối-1 với những khái niệm bạn vẫn dùng hằng ngày:</p>
<ul>
<li><strong><code>Buffer</code> của Node.js ↔ <code>DirectByteBuffer</code> của Java:</strong> <code>Buffer</code> trong Node.js (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 — Buffer</a>) cấp phát bộ nhớ nhị phân <em>ngoài</em> V8 heap — trong đó <code>Buffer.allocUnsafe()</code> cỡ nhỏ lấy từ slab pool 8 KB, còn <code>Buffer.alloc()</code> cấp mới riêng và điền 0 ngoài pool — tương tự cách <code>DirectByteBuffer</code> (và <code>ByteBuf</code> pooled của Netty) nằm ngoài JVM heap. Cả hai đều buộc bạn phải giám sát RAM tổng (RSS/container limit) vì chỉ nhìn đồ thị heap V8/JVM sẽ không thấy trước khi bị OOMKilled.</li>
<li><strong>Event loop <code>libuv</code> của Node.js ↔ <code>Selector</code> của Java NIO:</strong> Vòng lặp sự kiện đơn luồng của Node dùng <code>epoll</code> (Linux) / <code>kqueue</code> (macOS) cho socket mạng và đẩy I/O đĩa sang thread pool nhỏ của <code>libuv</code>. <code>Selector</code> của Java bọc đúng những lời gọi <code>epoll</code>/<code>kqueue</code> ấy — điểm khác là Java cho phép bạn chạy nhiều vòng Reactor song song trên mọi lõi CPU trong cùng một tiến trình (như <code>EventLoopGroup</code> của Netty), hoặc bỏ hẳn callback để viết code tuần tự với Virtual Threads trên JDK 21+.</li>
</ul>

<h3>8. Ở công ty làm thế nào</h3>
<div class="note-ct">Khi đưa dịch vụ Java backend vào Docker chạy trên VPS hoặc khi đi thực tập OJT ở công ty outsourcing (như mục tiêu FPT Software), các đội kỹ sư áp dụng năm kỷ luật cụ thể với NIO:</div>
<ul>
<li><strong>Không tự viết máy chủ <code>Selector</code> thô cho web API thông thường:</strong> hãy dùng <strong>Netty</strong> (cho giao thức TCP/nhị phân tuỳ biến, API gateway, WebSocket), <strong>Tomcat/Undertow</strong> (Spring MVC, kết hợp Virtual Threads trên JDK 21+), hoặc <strong>Spring WebFlux</strong> (khi toàn bộ chuỗi downstream đều reactive). Hiểu sâu <code>Selector</code> giúp bạn điều tra lỗi nghẽn Netty/Tomcat, áp lực ngược <code>OP_WRITE</code> và lỗi framing — chứ không phải tự chế lại bánh xe trong ticket CRUD.</li>
<li><strong>Luôn chặn trần và giám sát bộ nhớ ngoài heap trong Docker:</strong> đặt rõ cả <code>-Xmx</code> lẫn <code>-XX:MaxDirectMemorySize</code> sao cho tổng <code>heap + metaspace + direct + thread stack + code cache</code> thấp hơn giới hạn RAM của container; đẩy metric <code>BufferPoolMXBean</code> (<code>jvm.buffer.memory.used</code> cho cả <code>direct</code> và <code>mapped</code>) lên Prometheus/Grafana.</li>
<li><strong>Dùng pool cho direct buffer và săn rò rỉ trong CI:</strong> tuyệt đối không gọi <code>ByteBuffer.allocateDirect()</code> trong vòng lặp xử lý từng request. Nếu dự án dùng Netty, bật <code>-Dio.netty.leakDetection.level=PARANOID</code> trên môi trường test/staging để bắt sớm mọi chỗ quên gọi <code>ReferenceCountUtil.release()</code> trước khi lên production.</li>
<li><strong>Dùng <code>FileChannel.transferTo()</code> khi phát tệp lớn hoặc nhân bản log:</strong> luôn bọc <code>transferTo()</code> trong vòng <code>while</code>; còn với tệp tĩnh HTTPS phục vụ trình duyệt trên VPS, hãy để nginx đứng trước kết thúc TLS và bật <code>sendfile on;</code> thay vì kéo tệp qua Java heap.</li>
<li><strong>Checklist soát PR cho mã NIO:</strong> kiểm tra mọi <code>ByteBuffer</code> đều rõ luồng <code>flip()</code>/<code>compact()</code>, mọi <code>transferTo()</code> đều nằm trong vòng <code>while</code>, mọi vòng <code>Selector</code> đều gỡ khoá đã xử lý và tắt <code>OP_WRITE</code> ngay khi xả xong, không có lời gọi DB/HTTP chặn nào nằm trên luồng <code>EventLoop</code>, và không dùng <code>MappedByteBuffer</code> lên tệp không tin cậy hoặc có thể bị tiến trình khác cắt ngắn.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi (cấp độ 1–4 năm kinh nghiệm)</h3>
<p>Các câu Java/OOP/Spring nền đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Dưới đây là năm câu chuyên sâu về Java NIO từ fresher tới 3–4 năm kinh nghiệm backend:</p>
<ol>
<li><strong>[Fresher / 1 năm] Giải thích <code>position</code>, <code>limit</code>, <code>capacity</code> trong <code>ByteBuffer</code>, và phân biệt <code>flip()</code>, <code>clear()</code>, <code>rewind()</code>, <code>compact()</code>.</strong><br>
<em>Câu trả lời mẫu:</em> <code>capacity</code> là sức chứa cố định không đổi; <code>limit</code> là chỉ số đầu tiên không được đọc/ghi vượt qua; <code>position</code> là chỉ số phần tử kế tiếp sẽ đọc/ghi, luôn tuân thủ <code>0 &lt;= mark &lt;= position &lt;= limit &lt;= capacity</code>. <code>flip()</code> chuyển từ ghi sang đọc (<code>limit = position; position = 0</code>); <code>rewind()</code> đặt <code>position = 0</code> nhưng giữ nguyên <code>limit</code> để đọc lại đúng vùng dữ liệu đó; <code>clear()</code> đặt <code>position = 0; limit = capacity</code> để ghi lại từ đầu mà không xoá mảng byte; <code>compact()</code> chép các byte chưa đọc <code>[position, limit)</code> về chỉ số 0 và đặt <code>position = remaining, limit = capacity</code> để ghi nối mà không mất phần đuôi.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Điều gì xảy ra nếu bạn đọc 10 byte từ socket vào đệm 64 byte, giải mã xong 6 byte (1 gói tin hoàn chỉnh) rồi gọi <code>clear()</code> thay vì <code>compact()</code> trước lần đọc tiếp theo? (Bạn làm mất vĩnh viễn 4 byte đầu của gói tin TCP kế tiếp, khiến giao thức bị lệch khung toàn bộ.)<br>
<em>Lỗi trả lời hay gặp:</em> Nói <code>clear()</code> xoá mảng byte về toàn số 0, hoặc nhầm lẫn giữa <code>flip()</code> và <code>rewind()</code>.</li>

<li><strong>[1–2 năm] <code>HeapByteBuffer</code> khác <code>DirectByteBuffer</code> ở điểm nào? Vì sao JVM có thể ném <code>OutOfMemoryError: Direct buffer memory</code> khi Java heap vẫn trống tới 90%?</strong><br>
<em>Câu trả lời mẫu:</em> <code>HeapByteBuffer</code> bọc mảng <code>byte[]</code> nằm trong Java heap (<code>-Xmx</code>), nên khi làm I/O qua <code>Channel</code>, JDK phải chép sang một direct buffer tạm vì GC có thể dời địa chỉ mảng trên heap. <code>DirectByteBuffer</code> cấp phát bộ nhớ native ngoài heap (giới hạn bởi <code>-XX:MaxDirectMemorySize</code>), chỉ để lại một vỏ đối tượng rất nhỏ trên heap giữ <code>long address</code> và <code>Cleaner</code>. Vì vỏ trên heap quá nhỏ, bộ nhớ direct ngoài heap có thể chạm trần <code>MaxDirectMemorySize</code> trong khi Java heap gần như trống — hoặc đẩy tổng RAM vượt mức container Docker gây OOMKilled (137).<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao không nên gọi <code>ByteBuffer.allocateDirect()</code> trong từng request HTTP, và vì sao cờ <code>-XX:+DisableExplicitGC</code> lại nguy hiểm khi dùng direct buffer? (Cấp phát/giải phóng native + đăng ký <code>Cleaner</code> đắt hơn cấp phát TLAB trên heap nhiều nên direct buffer phải được tái dùng theo pool; và khi direct memory sắp đầy, JDK gọi <code>System.gc()</code> làm biện pháp cuối để kích GC dọn các direct buffer không còn tham chiếu — bật <code>-XX:+DisableExplicitGC</code> sẽ vô hiệu hoá phao cứu sinh này.)<br>
<em>Lỗi trả lời hay gặp:</em> Trả lời "DirectByteBuffer luôn nhanh hơn nên chỗ nào cũng nên dùng", hoặc quên rằng bộ nhớ off-heap vẫn bị tính vào RSS của container.</li>

<li><strong>[2–3 năm] <code>FileChannel.transferTo()</code> đạt được zero-copy bằng cách nào, và lỗi gì xảy ra nếu chỉ gọi nó một lần mà không đặt trong vòng lặp?</strong><br>
<em>Câu trả lời mẫu:</em> I/O cổ điển qua mảng <code>byte[]</code> trên Java heap đọc đĩa vào page cache của nhân, chép qua bộ đệm native/direct tạm của JDK lên Java heap, chép ngược xuống socket buffer của nhân rồi DMA ra card mạng (5 lần chép — hoặc 4 lần nếu bỏ bước chép ngầm của JDK: 2 DMA + 2 CPU — và 4 lần chuyển ngữ cảnh; <code>DirectByteBuffer</code> bỏ bước chép ngầm còn 4 lần chép: 2 DMA + 2 CPU). <code>FileChannel.transferTo()</code> gọi xuống cơ chế hệ điều hành như <code>sendfile</code> để dữ liệu đi thẳng từ page cache ra NIC nhờ DMA gom mảnh mà không đi qua user space của JVM (2 lần DMA, 0 lần CPU chép, 2 lần chuyển ngữ cảnh). Tuy nhiên, <code>transferTo()</code> được phép chuyển ít hơn <code>count</code> byte trong một lần gọi (do giới hạn cỡ mỗi lần gọi của OS hoặc bộ đệm gửi socket không chặn bị đầy), nên không bọc trong vòng <code>while (pos &lt; size)</code> sẽ âm thầm làm cụt tệp lớn.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Trong tình huống nào <code>transferTo()</code> <em>không thể</em> chạy zero-copy? (Khi chính JVM phải đọc/biến đổi dữ liệu trên đường đi — như mã hoá TLS hoặc nén GZIP trong JVM — hoặc khi kênh đích không phải kênh tệp/socket native hỗ trợ.)<br>
<em>Lỗi trả lời hay gặp:</em> Hiểu nhầm "zero-copy" là không có bất kỳ lần truyền nào ở phần cứng (DMA giữa đĩa/RAM/NIC vẫn diễn ra; "zero-copy" là 0 lần CPU chép thừa qua user space).</li>

<li><strong>[2–3 năm] Khi viết máy chủ bằng Java NIO <code>Selector</code>, nêu ba lỗi kinh điển gây CPU 100% hoặc hỏng tin nhắn.</strong><br>
<em>Câu trả lời mẫu:</em> (1) Bật <code>SelectionKey.OP_WRITE</code> liên tục khiến <code>select()</code> trả về ngay lập tức mỗi khi bộ đệm gửi của OS còn trống, đốt 100% CPU — chỉ bật <code>OP_WRITE</code> khi <code>write()</code> còn dư byte chưa gửi và tắt ngay khi xả xong. (2) Quên gọi <code>iterator.remove()</code> trên <code>selectedKeys()</code> khiến các khoá cũ bị xử lý lặp vô tận (hoặc ném <code>NullPointerException</code> khi <code>accept()</code> trả về <code>null</code>). (3) Coi mỗi lần <code>SocketChannel.read()</code> là đúng 1 tin nhắn sẽ vỡ ngay khi gặp nửa gói (half-packet) hoặc dính gói (sticky-packet) của TCP — bắt buộc phải có cơ chế framing ở mức byte cho từng kết nối (trước khi giải mã UTF-8, có giới hạn độ dài dòng) theo dấu phân cách hoặc độ dài.<br>
<em>Câu hỏi đào sâu "vì sao":</em> (a) Chuyện gì xảy ra nếu bạn thực thi một câu truy vấn PostgreSQL chặn mất 100 ms ngay trong luồng vòng lặp <code>Selector</code>? (Toàn bộ các kết nối khác đều bị treo 100 ms vì luồng duy nhất đó không thể quay về <code>select()</code>; tác vụ chặn phải đẩy sang worker pool riêng hoặc chuyển sang dùng Virtual Threads.) (b) Vì sao gọi <code>channel.register(selector, ...)</code> từ một luồng <em>khác</em> có thể bị treo/chặn? (Vì luồng Reactor đang giữ khoá nội bộ của selector và tập key trong lúc ngủ ở <code>select()</code>; luồng ngoài phải đẩy tác vụ vào <code>ConcurrentLinkedQueue</code> rồi gọi <code>selector.wakeup()</code> để chính luồng Selector tự chạy <code>register()</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ nhắc <code>configureBlocking(false)</code> mà quên bẫy <code>OP_WRITE</code> quay CPU, bài toán framing mức byte, hoặc lỗi treo khoá khi gọi <code>register()</code> từ luồng khác.</li>

<li><strong>[3–4 năm] So sánh BIO, NIO, AIO và Virtual Threads JDK 21. Vì sao Java NIO.2 AIO không thay thế được Netty NIO trên Linux, và hiện nay khi nào vẫn chọn Netty NIO thay vì Virtual Threads?</strong><br>
<em>Câu trả lời mẫu:</em> BIO là đồng bộ chặn (1 kết nối = 1 luồng OS); NIO <code>Selector</code> là đồng bộ không chặn theo sẵn sàng (OS báo "sẵn sàng đọc" rồi luồng tự gọi <code>read()</code>); NIO.2 AIO là bất đồng bộ theo hoàn tất qua callback/Future (OS gọi ngược <em>sau khi</em> đã chuyển xong dữ liệu). Trên Linux, JDK AIO không có hàng đợi hoàn tất socket gốc ở nhân mạnh như IOCP (I/O Completion Ports) của Windows nên phải giả lập bằng <code>epoll</code> + thread pool, thêm độ phức tạp callback mà hiệu năng không vượt qua Netty NIO. Từ JDK 21, BIO + Virtual Threads cho phép viết code tuần tự dễ bảo trì mà vẫn mở rộng lớn vì virtual thread không giữ luồng OS khi chờ I/O (chi tiết cơ chế xem bài 10.2) — rất hợp đa số dịch vụ web API nghiệp vụ. Vẫn chọn Netty NIO khi cần kiểm soát chặt bộ đệm direct dùng lại (pooled off-heap), pipeline zero-copy, backpressure chi tiết, framing giao thức nhị phân tuỳ biến và độ trễ cực thấp (proxy, gateway, broker).<br>
<em>Câu hỏi đào sâu "vì sao":</em> <code>MappedByteBuffer</code> có rủi ro gì trên production, và Foreign Function &amp; Memory API (JEP 454, JDK 22) giải quyết hai giới hạn lớn nhất của nó ra sao? (<code>MappedByteBuffer</code> bị giới hạn 2 GB mỗi lần map, không có hàm <code>unmap()</code> xác định mà phải chờ GC chạy <code>Cleaner</code>, và nếu tệp bị cắt ngắn ngoài tiến trình thì truy cập sẽ ném <code>InternalError</code> của HotSpot — <code>"a fault occurred in a recent unsafe memory access..."</code> — hoặc có thể làm sập JVM tuỳ truy cập/nền tảng, không có cách xử lý đáng tin cậy; JEP 454 cung cấp <code>FileChannel.map(..., Arena)</code> trả về <code>MemorySegment</code> hỗ trợ kích thước 64-bit vượt 2 GB và giải phóng xác định ngay khi đóng <code>Arena</code>.)<br>
<em>Lỗi trả lời hay gặp:</em> Nói "AIO luôn nhanh nhất vì bất đồng bộ" hoặc "có Virtual Threads rồi thì Netty lỗi thời hoàn toàn".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-bytebuffer-vong-doi.java</code>, sau đó viết thêm một thí nghiệm nhỏ: ghi <code>"ABCDE"</code> vào đệm 10 byte, gọi <code>flip()</code>, đọc 2 byte, gọi nhầm <code>clear()</code> thay vì <code>compact()</code>, ghi tiếp <code>"12"</code>, gọi <code>flip()</code> và in ra nội dung — tự xác nhận chỉ đọc ra được <code>"12"</code> vì 3 byte <code>"CDE"</code> tuy vẫn còn trong mảng nhưng đã bị lờ đi (nằm ngoài <code>limit = 2</code>) và bị ghi đè nếu ghi tiếp, đúng với phần "<code>clear()</code> không xoá byte" ở mục 1.</li>
<li>Chạy <code>02-heap-vs-direct.java</code> với cờ <code>-Xmx64m -XX:MaxDirectMemorySize=6m oom</code> và kiểm tra xem cấp phát thành công được đúng bao nhiêu bộ đệm 1 MB trước khi văng <code>OutOfMemoryError</code>, đồng thời nhìn lượng Java Heap đang dùng lúc đó thấp tới mức nào.</li>
<li>Sửa <code>05-selector-echo-server.java</code> để hỗ trợ thêm lệnh thứ tư: <code>UPPER &lt;text&gt;</code> trả về chuỗi viết hoa kèm ký tự xuống dòng, và đổi Client #3 (trong nhóm <code>ECHO</code>) sang gửi <code>"UPPER java_nio&#92;n"</code> bị chặt đôi thành 2 gói cách nhau 20 ms.</li>
<li>Tạm thời chú thích (comment) dòng <code>it.remove();</code> trong <code>05-selector-echo-server.java</code> và chạy thử một lần để thấy tận mắt việc bỏ sót xoá khoá trong <code>selectedKeys()</code> làm hỏng vòng lặp ra sao — sau đó khôi phục <code>it.remove();</code> (hoặc viết lại vòng lặp bằng <code>selector.select(key -&gt; ...)</code> của JDK 11).</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 cấp thành công 5 bộ đệm và lỗi ở bộ đệm #6 với <code>limit: 6291456</code>; bước 3 in ra <code>JAVA_NIO</code> từ client chặt đôi gói và đạt <code>20/20</code> client (21 lệnh) trên đúng 1 luồng máy chủ kèm <code>bat OP_WRITE: 1</code>; và bước 4 giải thích được vì sao bắt buộc phải gỡ khoá khỏi <code>selectedKeys()</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k"><code>ByteBuffer</code> &amp; <code>flip()</code> (bộ đệm byte &amp; lật chế độ)</span><span class="v">Khối nhớ cỡ cố định quản lý bởi <code>mark &lt;= position &lt;= limit &lt;= capacity</code>; <code>flip()</code> chuyển từ ghi sang đọc bằng cách đặt <code>limit = position</code> và <code>position = 0</code>.</span></div>
<div class="kv"><span class="k"><code>compact()</code> (dồn gọn bộ đệm)</span><span class="v">Thao tác chép các byte chưa đọc <code>[position, limit)</code> về đầu mảng và mở lại chế độ ghi ngay phía sau để không mất dữ liệu dở dang.</span></div>
<div class="kv"><span class="k"><code>DirectByteBuffer</code> (bộ đệm trực tiếp ngoài heap)</span><span class="v">Bộ đệm cấp phát ở vùng nhớ native ngoài <code>-Xmx</code> (chặn trần bởi <code>-XX:MaxDirectMemorySize</code>) và giải phóng qua <code>Cleaner</code> khi GC dọn vỏ đối tượng.</span></div>
<div class="kv"><span class="k"><code>MappedByteBuffer</code> (tệp ánh xạ bộ nhớ — <code>mmap</code>)</span><span class="v">Bộ đệm ánh xạ thẳng một vùng tệp vào không gian địa chỉ ảo (tối đa ~2 GB mỗi lần map); không tốn syscall trên mỗi lần đọc khi trang đã nạp vào page cache (lần chạm đầu vẫn tốn page fault).</span></div>
<div class="kv"><span class="k">Zero-copy (truyền không chép qua user space — <code>transferTo</code>)</span><span class="v">Cơ chế nhờ nhân HĐH (như <code>sendfile</code>) chuyển dữ liệu từ page cache sang socket/kênh đích mà không sao chép qua không gian người dùng JVM.</span></div>
<div class="kv"><span class="k"><code>Selector</code> &amp; <code>SelectionKey</code> (bộ chọn &amp; khoá sự kiện)</span><span class="v">Bộ dồn kênh không chặn bọc <code>epoll</code>/<code>kqueue</code> của hệ điều hành, báo cho một luồng biết kênh nào sẵn sàng qua 4 cờ bit (<code>OP_ACCEPT</code>, <code>OP_CONNECT</code>, <code>OP_READ</code>, <code>OP_WRITE</code>).</span></div>
<div class="kv"><span class="k">TCP framing (đóng khung gói tin — half-packet / sticky-packet)</span><span class="v">Kỹ thuật ghép các mảnh bị cắt rời và tách các lệnh bị dính liền trên dòng byte TCP bằng ký tự kết thúc dòng hoặc tiền tố độ dài.</span></div>
<div class="kv"><span class="k">BIO / NIO / AIO (ba mô hình I/O Java)</span><span class="v">Đồng bộ chặn, đồng bộ không chặn dồn kênh theo sẵn sàng, và bất đồng bộ theo hoàn tất (bên cạnh BIO + Virtual Threads từ JDK 21).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>ByteBuffer</code> không hề sao chép byte khi gọi <code>flip()</code>, <code>rewind()</code> hay <code>clear()</code> — nó chỉ dịch chuyển <code>position</code> và <code>limit</code>; hãy dùng <code>compact()</code> (chứ không dùng <code>clear()</code>) mỗi khi còn byte chưa đọc hoặc chưa gửi hết, và nhớ <code>ByteBuffer</code> không an toàn đa luồng.</li>
<li><code>DirectByteBuffer</code> bỏ được một lần chép trung gian trên Java heap khi gọi I/O kênh, nhưng nằm ngoài <code>-Xmx</code> và phụ thuộc GC kích <code>Cleaner</code> (<code>Bits.reserveMemory</code> gọi <code>System.gc()</code> và thử lại tối đa 9 lần trước khi ném OOM) — luôn tái dùng qua pool, đặt rõ <code>-XX:MaxDirectMemorySize</code> trong Docker và tránh <code>-XX:+DisableExplicitGC</code>.</li>
<li><code>FileChannel</code> cung cấp đọc/ghi theo vị trí an toàn đa luồng, đọc/ghi gom mảnh và <code>FileLock</code>; <code>MappedByteBuffer</code> không tốn syscall trên mỗi lần đọc khi trang đã nạp sẵn trong page cache (3,16 ms vs 54,95 ms ở một lần chạy trường hợp nóng 100.000 lượt đọc 4B; lần chạm đầu vẫn tốn page fault), nhưng giới hạn 2 GB và không có <code>unmap()</code> công khai (được khắc phục bởi <code>MemorySegment</code> của JEP 454 ở JDK 22).</li>
<li><code>FileChannel.transferTo()</code> rút ngắn một lần chạy gửi tệp 32 MB qua TCP loopback từ 40,03 ms (4.096 lần ghi) xuống 5,73 ms (1 lần gọi) — trên mạng thật băng thông NIC quyết định nên lợi ích chính là tiết kiệm CPU và GC; luôn bọc trong vòng <code>while (pos &lt; size)</code> vì một lần gọi có thể chỉ chuyển được một phần.</li>
<li>Một luồng <code>Selector</code> không chặn có thể phục vụ đồng thời nhiều socket TCP nếu bạn tuân đủ quy tắc: luôn gỡ khoá (<code>it.remove()</code> hoặc <code>select(Consumer)</code>), chỉ bật <code>OP_WRITE</code> khi ghi chưa hết rồi tắt ngay khi xả xong, framing ở mức byte có giới hạn độ dài dòng, dùng hàng đợi tác vụ + <code>wakeup()</code> khi đăng ký kênh từ luồng khác, và không chạy tác vụ chặn trên luồng Selector.</li>
<li>NIO.2 AIO ít được dùng trên máy chủ Linux vì thiếu socket IOCP gốc; từ JDK 21 trở đi, hãy chọn BIO + Virtual Threads cho web API nghiệp vụ gọn gàng, và chọn Netty NIO khi cần bộ đệm off-heap dùng lại, zero-copy và kiểm soát độ trễ tầng thấp.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/Buffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.Buffer</span><span class="lc-sub">Đặc tả chính thức bất biến mark, position, limit, capacity cùng ngữ nghĩa của flip, clear và rewind.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.ByteBuffer</span><span class="lc-sub">Tài liệu Heap vs Direct buffer, compact(), slice(), ByteOrder và các khung nhìn kiểu nguyên thuỷ.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.FileChannel</span><span class="lc-sub">Đọc/ghi theo vị trí, scatter/gather, FileLock, map() ánh xạ bộ nhớ và hợp đồng transferTo() zero-copy.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.Selector</span><span class="lc-sub">Dồn kênh không chặn, quy tắc gỡ khoá khỏi selectedKeys(), wakeup() và select(Consumer) từ JDK 11.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/AsynchronousSocketChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AsynchronousSocketChannel</span><span class="lc-sub">API NIO.2 AIO theo mô hình hoàn tất với CompletionHandler, Future và AsynchronousChannelGroup.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/454" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 454 — Foreign Function &amp; Memory API (JDK 22)</span><span class="lc-sub">MemorySegment và Arena khắc phục giới hạn 2 GB và việc thiếu unmap() xác định của MappedByteBuffer.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — 🧪 Lab 5: Four I/O & NIO tickets + Milestone 5: TCP & disk for CTCache|||5.4 — 🧪 Lab 5: Bốn phiếu I/O & NIO + Mốc 5: TCP & lưu đĩa cho CTCache",
      slug: "jvc-5-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 5: phân xử bốn phiếu sự cố về ngoại lệ, I/O bảo mật, ByteBuffer/Direct OOM và bẫy vòng lặp Selector trên JVM thật, rồi nâng cấp CTCache Mốc 5 với máy chủ TCP NIO một luồng, xử lý half/sticky packet, backpressure OP_WRITE, snapshot nhị phân nguyên tử có CRC32 và nhật ký AOF phục hồi sau khởi động lại.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Lab 5 &amp; Project Milestone 5</span>
<h2>Four incident tickets on exceptions, I/O security, ByteBuffer and Selector traps — then you turn CTCache into a real NIO TCP server with durable disk persistence</h2>
<p class="lead">Reading about <code>finally</code> traps, deserialization filters, <code>compact()</code> and <code>OP_WRITE</code> is one thing; diagnosing them under pressure and wiring them into a working TCP server that survives a restart is what sticks. In this lab you investigate four production-style tickets by running real JDK 21 experiments, then ship <strong>Milestone 5 of CTCache</strong>: a single-threaded non-blocking <code>Selector</code> server with binary atomic snapshots (CRC32) and an Append-Only File (AOF) log.</p>

<div class="callout ok"><p>↪ Already covered earlier on this site: exception hierarchy and basic <code>try-with-resources</code> in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Debugging 2.2</a>; basic file reading/writing in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 9.1</a> and <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-doc-ghi-tep">LAB211 5.2</a>; OS-level blocking I/O, <code>epoll</code> and <code>sendfile</code> in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-2-blocking">OS 10.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS 10.3</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">OS 11.4 (Syscall cost &amp; sendfile)</a>; and general Java/OOP interview fundamentals in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>. This lab synthesizes <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a> into hands-on fault triage and a durable TCP server.</p></div>

<h3>🎯 Scenario: KiotSync platform team, week three of your backend internship</h3>
<p>You are in week three of your Java backend internship on the <strong>KiotSync</strong> team, which syncs point-of-sale invoice batches from retail stores and serves cached store settings over a lightweight TCP gateway running inside Docker on a VPS. Imagine a busy logistics hub: every parcel (byte stream) must pass through sealed chutes (decorators), customs inspection (security filters), a sorting conveyor (<code>ByteBuffer</code>) and a single dispatcher watching every dock door (<code>Selector</code>). If one chute is left unsealed or the dispatcher forgets to clear a finished alert, the entire hub clogs.</p>
<p>Monday morning brings four incident tickets from staging and production. Your tech lead asks you to reproduce every ticket locally with single-file JDK 21 programs (<code>java File.java</code>), prove the root cause from bytecode or JDK source, and fix each one cleanly — before upgrading your own <strong>CTCache</strong> project to Milestone 5.</p>

<h3>✅ Required deliverables (Lab part)</h3>
<ol>
<li>Reproduce and fix all four incident tickets in <code>chay/jvc-5-4-lab/</code>: <code>01-phieu1-ngoai-le.java</code>, <code>02-phieu2-io-baomat.java</code>, <code>03-phieu3-nio-buffer.java</code> and <code>04-phieu4-selector-bay.java</code>.</li>
<li>For each ticket, write down your <strong>prediction first</strong>, then run the program on JDK 21 and compare your prediction against the real JVM output.</li>
<li>Inspect the compiler-generated bytecode of Ticket 1 with <code>javac</code> + <code>javap -c -p</code> to prove how <code>finally</code> with <code>return</code> erases an exception and how <code>try-with-resources</code> emits <code>Throwable.addSuppressed</code>.</li>
<li>Trigger a real off-heap <code>OutOfMemoryError</code> under <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> and verify via <code>BufferPoolMXBean</code> that Java Heap still has plenty of free space.</li>
<li>Complete <strong>Milestone 5</strong> of CTCache (or your registered capstone topic) with TCP framing, backpressure, atomic persistence and restart recovery, documented in <code>docs/giao-thuc-va-luu-dia.md</code>.</li>
</ol>

<h3>🧭 The Predict–Run–Prove workflow and the map of four tickets</h3>
<p>Guessing why an I/O or concurrency bug happened is how teams ship two broken patches in a row. Follow the same four-step evidence loop senior engineers use during incident reviews:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict on paper</span><span class="lz-d">Before running any file, write down what exception, byte count, buffer position or CPU behavior you expect and why.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run on JDK 21</span><span class="lz-d">Execute <code>java File.java</code> (and JVM flags like <code>-XX:MaxDirectMemorySize=4m</code>) to capture real output instead of trusting memory.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Prove inside JVM/JDK</span><span class="lz-d">Verify the mechanism with <code>javap -c -p</code>, <code>BufferPoolMXBean</code> or the actual JDK 21 source (<code>Buffer.java</code>, <code>ThreadPoolExecutor.java</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Apply to CTCache</span><span class="lz-d">Turn every lesson learned into production guards inside your Milestone 5 TCP server and disk persistence engine.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 — Swallowed exceptions &amp; silent background failures (5.1)</div><div class="lz-nsub"><code>return</code> inside <code>finally</code>, legacy <code>try-finally</code> masking root cause vs <code>try-with-resources</code> suppressed exceptions, and <code>ExecutorService.submit()</code> hiding errors without <code>get()</code> or <code>afterExecute()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 — Truncated GZIP, Path Traversal, corrupt UTF-8 &amp; Deserialization (5.2)</div><div class="lz-nsub">Flushing vs closing a <code>GZIPOutputStream</code> decorator stack, <code>normalize()</code> + <code>startsWith()</code> path defense, silent <code>U+FFFD</code> replacement vs <code>CodingErrorAction.REPORT</code>, and JEP 290 allowlist <code>ObjectInputFilter</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 — Destroyed TCP tail, off-heap Direct OOM &amp; transferTo loop (5.3)</div><div class="lz-nsub"><code>ByteBuffer.clear()</code> vs <code>compact()</code> on sticky + half-packets, off-heap OOM under <code>-XX:MaxDirectMemorySize=4m</code>, and 16 MB zero-copy via <code>FileChannel.transferTo()</code> inside a <code>while</code> loop.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4 — Stale-key NPE, 100% CPU OP_WRITE spin &amp; unisolated client crash (5.3)</div><div class="lz-nsub">Forgetting <code>it.remove()</code> re-processing stale keys (<code>accept() == null</code> → NPE crashing the loop), keeping <code>OP_WRITE</code> armed with an empty write queue (the true 100% CPU spin), and isolating per-connection <code>IOException</code>/<code>CancelledKeyException</code> so one reset peer never kills the server loop.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "Broken invoice sync still returns OK, closing hides the root cause, and background jobs vanish silently"</h3>
<p><strong>Symptom reported by QA:</strong> An invoice with negative total <code>-50000</code> passed validation and returned <code>"OK_TAM"</code>; a failed warehouse read only logged <code>IOException</code> during close while hiding the invalid branch ID; and a nightly sync submitted to an executor never logged anything when it crashed. Think of a fire alarm whose mute button is wired to the exit door: every time the door shuts (<code>finally</code>), the alarm resets to green.</p>
<p>Run the reproduction and verification program (<code>chay/jvc-5-4-lab/01-phieu1-ngoai-le.java</code>):</p>
<pre><code class="language-java">import java.io.IOException;
import java.util.concurrent.*;

class Phieu1NgoaiLe {

    // 1a: return inside finally swallows IllegalStateException!
    static String dongBoHoaDonLoi(int tongTien) {
        try {
            if (tongTien &lt; 0) {
                throw new IllegalStateException("Tong tien hoa don am: " + tongTien);
            }
            return "OK";
        } finally {
            return "OK_TAM"; // TRAP: overwrites both normal return and thrown exception
        }
    }

    // 1b: legacy try-finally vs try-with-resources (suppressed exceptions)
    static class KenhKho implements AutoCloseable {
        private final String ten;
        KenhKho(String ten) { this.ten = ten; }
        void docChiNhanh(String ma) { throw new IllegalArgumentException("Ma chi nhanh sai: " + ma); }
        @Override public void close() throws IOException { throw new IOException("Ngat ket noi khi dong " + ten); }
    }

    static void taiDuLieuKieuCu() throws IOException {
        KenhKho kenh = new KenhKho("kho-hcm");
        try { kenh.docChiNhanh("#99"); } finally { kenh.close(); }
    }

    static void taiDuLieuTwr() throws IOException {
        try (KenhKho kenh = new KenhKho("kho-hcm")) { kenh.docChiNhanh("#99"); }
    }

    // 1c: submit() without get() vs execute() vs ThreadPoolExecutor.afterExecute()
    // Full source in chay/jvc-5-4-lab/01-phieu1-ngoai-le.java
}</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/01-phieu1-ngoai-le.java</code></pre>
<div class="out">=== 1a. return trong finally ===
dongBoHoaDonLoi(-50000) tra ve: OK_TAM
dongBoHoaDonSua(-50000) nem dung: IllegalStateException: Tong tien hoa don am: -50000

=== 1b. try-finally cu vs try-with-resources ===
Kieu cu bat duoc  : IOException: Ngat ket noi khi dong kho-hcm
Kieu cu suppressed: 0
TWR bat duoc      : IllegalArgumentException: Ma chi nhanh sai: #99
TWR suppressed    : 1
  -&gt; suppressed[0]: IOException: Ngat ket noi khi dong kho-hcm

=== 1c. Exception trong ThreadPool ===
submit() xong (chua goi get): isDone=true (khong co dong [UEH] nao!)
[UEH] worker-mac-dinh bat duoc: java.lang.IllegalStateException: Dong bo kho hang that bai (execute)
[afterExecute] tom duoc loi an: IllegalStateException: Dong bo kho hang that bai (submit co afterExecute)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Never put <code>return</code> or an unchecked <code>throw</code> inside <code>finally</code>, and never ignore the <code>Future</code> returned by <code>submit()</code>.</strong> A <code>return</code> in <code>finally</code> erases pending exceptions with zero compiler error, turning data corruption into a silent HTTP 200. Likewise, <code>executor.submit()</code> wraps your task in a <code>FutureTask</code> that catches every <code>Throwable</code> and stores it inside the future — if nobody calls <code>future.get()</code> and no <code>afterExecute()</code> hook inspects it, your production bug dies in complete silence.</p></div>

<h3>▶️ Ticket 2 — "Truncated GZIP export, directory escape, silent UTF-8 replacement and rogue serialized payloads"</h3>
<p><strong>Symptom reported by security &amp; ops:</strong> An automated export tool reported "unexpected end of ZLIB input stream" on newly written <code>.gz</code> reports; a penetration test downloaded files outside the upload directory using <code>../../</code>; bad bytes in a CSV slipped through as <code>&#92;uFFFD</code> instead of failing validation; and a legacy RPC endpoint blindly called <code>ObjectInputStream.readObject()</code> before casting the result.</p>
<p>Think of <code>GZIPOutputStream</code> like a vacuum-sealed bag: pressing the air out (<code>flush()</code>) is not enough — you must heat-seal the rim (<code>finish()</code> / <code>close()</code>) so the CRC and length trailer are written. And calling <code>(BanGhiHoaDon) ois.readObject()</code> without a filter is like letting a stranger walk into your house, run any appliance they like (<code>readObject()</code>), and only checking their ID card at the living room door (the cast)!</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-5-4-lab/02-phieu2-io-baomat.java
// 2b: Safe path resolution against Path Traversal
static Path giaiMaDuongDanAnToan(Path thuMucGoc, String tenTep) {
    Path gocChuan = thuMucGoc.toAbsolutePath().normalize();
    Path dich = gocChuan.resolve(tenTep).normalize();
    if (!dich.startsWith(gocChuan)) {
        throw new SecurityException("Chan Path Traversal: " + tenTep);
    }
    return dich;
}

// 2c: Strict UTF-8 decoding with CodingErrorAction.REPORT on streams
CharsetDecoder decoder = StandardCharsets.UTF_8.newDecoder()
        .onMalformedInput(CodingErrorAction.REPORT)
        .onUnmappableCharacter(CodingErrorAction.REPORT);

// 2d: JEP 290 allowlist filter — reject everything except BanGhiHoaDon (!*)
ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(
        "Phieu2IoBaoMat$BanGhiHoaDon;maxdepth=2;maxrefs=10;maxbytes=4096;!*");
ois.setObjectInputFilter(boLoc);</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/02-phieu2-io-baomat.java</code></pre>
<div class="out">=== 2a. GZIPOutputStream: chi flush() vs close() ===
Doc tep chi flush BI LOI: EOFException (Unexpected end of ZLIB input stream)
Doc tep dong chuan [1]: HD01,Pho Bo,55000
Doc tep dong chuan [2]: HD02,Tra Da,5000

=== 2b. Path Traversal ===
CHO QUA : "thang-11/hoadon.csv" -&gt; thang-11/hoadon.csv
BI CHAN : Chan Path Traversal: ../../etc/passwd
BI CHAN : Chan Path Traversal: thang-11/../../bi-mat.env

=== 2c. Byte UTF-8 hong: new String() vs Files.readString() &amp; CharsetDecoder.REPORT ===
new String(bytes, UTF_8) [REPLACE]: "Phở ��" (co U+FFFD: true)
Files.readString(UTF_8) bat loi   : MalformedInputException: Input length = 1
InputStreamReader(REPORT) bat loi : MalformedInputException: Input length = 1

=== 2d. Deserialization &amp; Bo loc JEP 290 ===
4 byte magic header: AC ED 00 05
-- Khong bo loc (nhap goi doc): --
  [CANH BAO] LenhGiaMao.readObject() DA CHAY voi payload: mo-shell-gia-lap
Ep kieu nem ClassCastException SAU KHI readObject() da kip chay!
-- Co bo loc allowlist (goi hop le): --
Giai ma thanh cong: BanGhiHoaDon[HD-2026-09, 125000]
-- Co bo loc allowlist (goi doc): --
Bo loc JEP 290 CHAN TRUOC readObject(): InvalidClassException: filter status: REJECTED</div>
<p>Notice a subtle JDK 21 fact you just verified empirically in 2c: <code>new String(bytes, StandardCharsets.UTF_8)</code> (and <code>new InputStreamReader(in, StandardCharsets.UTF_8)</code>) silently replaces invalid UTF-8 bytes with <code>U+FFFD</code>, whereas <code>Files.readString(path, StandardCharsets.UTF_8)</code> uses strict decoding internally and throws <code>MalformedInputException</code> — matching an explicit <code>CharsetDecoder</code> configured with <code>CodingErrorAction.REPORT</code>. Never assume two UTF-8 APIs share the same error policy without checking!</p>

<h3>▶️ Ticket 3 — "Sticky TCP commands drop their tail, DirectByteBuffer triggers OOM on an empty heap, and 16 MB file copy"</h3>
<p><strong>Symptom reported by ops:</strong> When a client pipelined two commands and half of a third in one TCP packet, the parser lost the second command and corrupted the third. Worse, a container configured with <code>-Xmx64m</code> crashed with <code>OutOfMemoryError</code> even though heap usage was under 5 MB. Imagine a conveyor belt (<code>ByteBuffer</code>) carrying three boxes: after lifting Box 1 off the belt, calling <code>clear()</code> resets the belt to the start and dumps new boxes right on top of Boxes 2 and 3, whereas <code>compact()</code> slides Boxes 2 and 3 cleanly to the front first.</p>
<p>Run both the normal benchmark/framing demo and the off-heap OOM trigger (measured on authoring machine: JDK 21.0.9, macOS arm64, 10 cores — timings on your machine will differ):</p>
<pre><code class="language-bash">java chay/jvc-5-4-lab/03-phieu3-nio-buffer.java
java -Xmx64m -XX:MaxDirectMemorySize=4m chay/jvc-5-4-lab/03-phieu3-nio-buffer.java oom</code></pre>
<div class="out">=== 3a. ByteBuffer: clear() vs compact() tren sticky + half-packet ===
[SAI] sau flip dot 1           -&gt; pos= 0, lim=25, cap=64, rem=25
[SAI] Dong 1 doc duoc: "PING"
[SAI] con lai chua doc         -&gt; pos= 5, lim=25, cap=64, rem=20
[SAI] sau clear() (MAT DUOI!)  -&gt; pos= 0, lim=64, cap=64, rem=64
[SAI] Dong tiep bi hong: "_tiep" (mat han 'SET k 1' va 'GET phan_dau'!)
[DUNG] Sau dot 1 doc duoc: [PING, SET k 1]
[DUNG] truoc compact()          -&gt; pos=13, lim=25, cap=64, rem=12
[DUNG] sau compact() (GIU DUOI) -&gt; pos=12, lim=64, cap=64, rem=52
[DUNG] Tong 3 lenh day du: [PING, SET k 1, GET phan_dau_tiep]

=== 3b. Theo doi DirectByteBuffer bang BufferPoolMXBean ===
Truoc cap phat: count=1, memoryUsed=8192 B, totalCapacity=8192 B
Sau cap phat 2MB: count=2, memoryUsed=2105344 B, totalCapacity=2105344 B
direct.isDirect()=true, direct.hasArray()=false

=== 3c. Sao chep tep 16 MB: BufferedStream 8KB vs FileChannel.transferTo (vong while) ===
Kich thuoc tep      : 16777216 byte (16 MB)
BufferedStream 8KB  : 34.06 ms (dich=16777216 byte)
FileChannel.transferTo: 18.73 ms (so lan goi=1, daChuyen=16777216 byte)</div>
<div class="out">=== 3b-OOM. DirectByteBuffer OOM ngoai Java Heap ===
Direct pool truoc vong lap: count=1, memoryUsed=8192 B, totalCapacity=8192 B
Cap phat Direct #1 (1 MB) thanh cong
Cap phat Direct #2 (1 MB) thanh cong
Cap phat Direct #3 (1 MB) thanh cong
BAT DUOC LOI: java.lang.OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)
Trong khi Java Heap chi dung: 4.54 MB / 64.00 MB (giu=3 buffer)
Direct pool luc OOM: count=4, memoryUsed=3153920 B, totalCapacity=3153920 B</div>
<p>Look at those numbers: in 3b-OOM, the JVM crashed with <code>Cannot reserve 1048576 bytes of direct buffer memory</code> while Java Heap was only <code>4.54 MB / 64.00 MB</code>! Why did the 4th 1 MB allocation fail when the cap was 4 MB (4,194,304 B)? Look at the first line measured via <code>BufferPoolMXBean</code> before our loop even started: there was already a pre-existing 8,192 B direct buffer in the pool (<code>count=1, memoryUsed=8192 B</code> — for example, an internal I/O buffer created by the JDK or the single-file source launcher <code>java File.java</code>). After three 1 MB allocations, <code>used = 3 × 1,048,576 + 8,192 = 3,153,920 B</code>, so the remaining budget is <code>limit − used = 4,194,304 − 3,153,920 = 1,040,384 B &lt; 1,048,576 B (1 MB)</code> — not enough room for the 4th 1 MB block! And in 3c, across three repeated runs on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores), 16 MB copy took <code>34.06 / 53.06 / 28.87 ms</code> with 8 KB buffered streams versus <code>18.73 / 35.67 / 23.47 ms</code> with <code>FileChannel.transferTo()</code> — always inside a <code>while (daChuyen &lt; kichThuoc)</code> loop because the OS is allowed to transfer fewer bytes than requested in a single call.</p>

<h3>▶️ Ticket 4 — "Stale keys crash the Selector loop with NPE, idle OP_WRITE burns 100% CPU, and one reset client kills the server"</h3>
<p><strong>Symptom reported by ops:</strong> Three separate NIO bugs surfaced on the same gateway. First (4a), after accepting the first client, the next wakeup re-ran the <code>OP_ACCEPT</code> branch, <code>srv.accept()</code> returned <code>null</code>, and calling <code>ch.configureBlocking(false)</code> without a null check crashed the event loop with <code>NullPointerException</code>! Second (4b), once an accepted socket registered <code>OP_WRITE</code> even with nothing to send, the Selector thread immediately pinned one CPU core at 100% while completely idle. Third (4c), when a mobile client dropped its TCP socket abruptly with a TCP <code>RST</code>, the uncaught <code>IOException: Connection reset</code> killed the entire event-loop thread. Notice the crucial distinction between 4a and 4b: forgetting <code>it.remove()</code> does <em>not</em> make <code>select()</code> spin by itself — <code>select()</code> still blocks when no new events arrive (demo 4a uses <code>select(5)</code> to trigger repeated wakeups) — its real hazard is leaving stale keys in <code>selectedKeys()</code> so they get re-processed into <code>accept() == null</code> and NPE. Only keeping <code>OP_WRITE</code> armed with an empty send queue (4b) causes a true 100% CPU busy-spin! Think of a receptionist with a desk tray (<code>selectedKeys</code>) and an outbox buzzer (<code>OP_WRITE</code>): forgetting to clear a checked-in guest's slip (4a) means next time the bell rings you try to check in an empty chair; wiring the buzzer to "outbox has space" when you have no mail to send (4b) makes the buzzer ring nonstop.</p>
<p>Run the safe, bounded reproduction on loopback <code>127.0.0.1:18860</code> (finishes in under a second):</p>
<pre><code class="language-bash">java chay/jvc-5-4-lab/04-phieu4-selector-bay.java</code></pre>
<div class="out">=== 4a. Bay quen it.remove() trong Selector (khoa cu bi xu ly lai) ===
Chay 50 vong select(5) quen it.remove() -&gt; accept thanh cong=1, accept() tra NULL vo nghia=49, selectedKeys.size() van=1 (goi ch.configureBlocking() khong kiem null se nem NPE sap loop!)

=== 4b. Bay bat OP_WRITE thuong truc khi hang doi gui rong ===
200 lan select(50ms) voi OP_WRITE rong ket thuc chi trong 0.94 ms (writable rong=200 -&gt; quay 100% CPU!)

=== 4c. Ban sua chuan: it.remove() + chi OP_READ + co lap IOException (TCP RST) ===
Client 1 ngat bang TCP RST bi co lap (SocketException: Connection reset); Client 2 gui PING nhan: PONG (5 byte)
Thong ke server: IOException co lap=1, dong sach (EOF)=0, PONG thanh cong=1</div>
<p>Look at all three results together: in 4a, leaving the key in <code>selectedKeys()</code> caused 49 stale <code>accept() == null</code> calls across 50 <code>select(5)</code> wakeups (which throws NPE the moment naive code calls <code>ch.configureBlocking(false)</code>). In 4b, 200 calls to <code>sel.select(50)</code> — which should have waited 10 full seconds if idle — returned in <strong>0.94 ms</strong> because an empty kernel send buffer is <em>always</em> writable, pinning one CPU core at 100% forever in a real <code>while (running)</code> loop. And in 4c, Client 1 closed abruptly with <code>SO_LINGER=0</code> (TCP <code>RST</code>), genuinely throwing <code>SocketException: Connection reset</code> on <code>ch.read()</code>, yet our per-key <code>catch (IOException | CancelledKeyException)</code> isolated it cleanly so Client 2 still received <code>PONG</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three rules you can never break in a <code>Selector</code> loop:</strong> (1) always call <code>it.remove()</code> right after taking each <code>SelectionKey</code> so stale keys are never re-processed on later wakeups (avoiding <code>accept() == null</code> → <code>NullPointerException</code> crashing the loop); (2) register only <code>OP_READ</code> on accepted sockets, turning <code>OP_WRITE</code> on <em>only</em> when <code>ch.write(buf)</code> leaves bytes unwritten and turning it off the instant the write queue empties — this is what prevents 100% CPU busy-spin; and (3) wrap every per-key handler in <code>try { ... } catch (IOException | CancelledKeyException ex)</code> that cancels the key and closes that single channel (alongside handling clean EOF <code>n == -1</code>), so one reset client never takes down the whole server.</p></div>

<h3>💡 Hints — open one layer at a time</h3>
<p>Try diagnosing all four tickets on your own first. Read Tier 1 only if you are stuck, then Tier 2, and only open Tier 3 when you want to verify your fix.</p>
<div class="callout ok"><p><strong>Tier 1 — Direction of thought:</strong> (1) Check what happens to the JVM control flow when a <code>finally</code> block returns a value or throws a second exception, and remember who catches exceptions inside <code>FutureTask.run()</code>. (2) Remember that decorators buffer state in layers and <code>Path.resolve()</code> does not clean up <code>..</code> segments by itself. (3) Trace the four pointers of <code>ByteBuffer</code> after reading only part of the bytes, and distinguish Java Heap from native off-heap memory. (4) Check which keys remain inside <code>selectedKeys()</code> after <code>select()</code> returns and when a TCP socket send buffer counts as "ready for writing".</p></div>
<div class="callout warn"><p><strong>Tier 2 — Exact JDK APIs &amp; flags to inspect:</strong> (1) <code>try (KenhKho k = ...)</code>, <code>Throwable.getSuppressed()</code>, <code>ThreadPoolExecutor.afterExecute(Runnable, Throwable)</code>. (2) <code>GZIPOutputStream.close()</code>, <code>Path.toAbsolutePath().normalize().startsWith(...)</code>, <code>CharsetDecoder.onMalformedInput(CodingErrorAction.REPORT)</code>, <code>ObjectInputFilter.Config.createFilter("ClassName;maxdepth=...;!*")</code>. (3) <code>ByteBuffer.compact()</code>, <code>ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)</code>, <code>-XX:MaxDirectMemorySize=4m</code>, <code>while (daChuyen &lt; kichThuoc) src.transferTo(...)</code>. (4) <code>Iterator.remove()</code>, <code>key.interestOpsOr(SelectionKey.OP_WRITE)</code>, <code>key.interestOpsAnd(~SelectionKey.OP_WRITE)</code>.</p></div>
<div class="callout danger"><p><strong>Tier 3 — Core fix blueprint:</strong> (1) Remove <code>return</code> from <code>finally</code>; switch to <code>try-with-resources</code>; override <code>afterExecute()</code> checking <code>r instanceof Future&lt;?&gt; f &amp;&amp; f.isDone()</code> and unwrapping <code>ExecutionException.getCause()</code>. (2) Wrap the outermost writer in <code>try-with-resources</code> so <code>GZIPOutputStream.finish()</code> runs; normalize both root and target paths; pass a strict <code>CharsetDecoder</code> to <code>InputStreamReader</code>; enforce an allowlist ending in <code>!*</code> on <code>ObjectInputStream</code>. (3) Parse all complete lines in a <code>while</code> loop, then call <code>buf.compact()</code> before the next <code>read()</code>; always loop <code>transferTo()</code> until all bytes move. (4) Remove every key via <code>it.remove()</code>, toggle <code>OP_WRITE</code> dynamically on partial writes, and isolate per-key <code>IOException | CancelledKeyException</code>.</p></div>

<h3>🔍 Inside the JVM &amp; JDK 21: source code and bytecode that prove all four tickets</h3>
<p>Never memorize rules blindly when you can inspect the exact bytecode and OpenJDK 21 source code yourself.</p>
<p><strong>1. Bytecode proof of Ticket 1a and 1b (<code>javap -c -p</code> on <code>Phieu1NgoaiLe</code>):</strong> compile <code>01-phieu1-ngoai-le.java</code> and disassemble it. In <code>dongBoHoaDonLoi</code>, look at the <code>finally</code> exception handler at offsets <code>24–27</code>: the exception table catches <code>any</code> exception thrown from <code>0..21</code> (including the original <code>throw</code> at offset <code>17: athrow</code>), stores it into slot 2 (<code>astore_2</code>), and then executes <code>ldc "OK_TAM"</code> + <code>areturn</code> — <em>inside handler <code>24–27</code> there is no <code>athrow</code></em>: the exception saved in slot 2 is simply abandoned, leaving only <code>areturn "OK_TAM"</code> (the <code>athrow</code> at offset <code>17</code> is only the original <code>throw</code> inside <code>try</code>). By contrast, in <code>taiDuLieuTwr</code>, look at offsets <code>31–38</code>: when <code>close()</code> throws a second exception while an exception from <code>try</code> is already in slot 1 (<code>aload_1</code>), the compiler attaches the second exception via <code>invokevirtual java/lang/Throwable.addSuppressed</code> and rethrows the original <code>aload_1</code>!</p>
<pre><code class="language-bash">javac -d chay/jvc-5-4-lab/build chay/jvc-5-4-lab/01-phieu1-ngoai-le.java
javap -c -p chay/jvc-5-4-lab/build/Phieu1NgoaiLe.class</code></pre>
<div class="out">  static java.lang.String dongBoHoaDonLoi(int);
    Code:
       0: iload_0
       1: ifge          18
…
      17: athrow
      18: ldc           #16                 // String OK
      20: astore_1
      21: ldc           #18                 // String OK_TAM
      23: areturn
      24: astore_2
      25: ldc           #18                 // String OK_TAM
      27: areturn
    Exception table:
       from    to  target type
           0    21    24   any
…
  static void taiDuLieuTwr() throws java.io.IOException;
    Code:
…
      23: astore_1
      24: aload_0
      25: invokevirtual #30                 // Method Phieu1NgoaiLe$KenhKho.close:()V
      28: goto          37
      31: astore_2
      32: aload_1
      33: aload_2
      34: invokevirtual #35                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      37: aload_1
      38: athrow</div>

<p><strong>2. JDK 21 source proof of Ticket 1c (<code>ThreadPoolExecutor.java</code>, method <code>runWorker</code>, lines 1141–1150):</strong> when you call <code>execute(Runnable)</code>, <code>task.run()</code> throws directly out of the <code>catch (Throwable ex)</code> block after calling <code>afterExecute(task, ex)</code>, reaching the thread's <code>UncaughtExceptionHandler</code>. When you call <code>submit()</code>, however, <code>task</code> is a <code>FutureTask</code> whose <code>run()</code> catches all exceptions internally and returns normally — so <code>runWorker</code> calls <code>afterExecute(task, null)</code> with <code>t == null</code>! That is why our <code>afterExecute()</code> override must check <code>r instanceof Future&lt;?&gt; fut &amp;&amp; fut.isDone()</code> and call <code>fut.get()</code> to surface the hidden exception.</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/ThreadPoolExecutor.java (runWorker, lines 1141-1150)
try {
    beforeExecute(wt, task);
    try {
        task.run();
        afterExecute(task, null);
    } catch (Throwable ex) {
        afterExecute(task, ex);
        throw ex;
    }
} finally { ... }</code></pre>

<p><strong>3. JDK 21 source proof of Ticket 3a (<code>Buffer.java</code>, methods <code>clear()</code> and <code>flip()</code>, lines 456–490):</strong> notice that <code>clear()</code> does <em>not</em> erase bytes and does <em>not</em> preserve unread data — it simply resets <code>position = 0</code> and <code>limit = capacity</code>, so the very next <code>put()</code> or <code>channel.read()</code> overwrites unread bytes from index 0! Meanwhile <code>flip()</code> locks <code>limit = position</code> and rewinds <code>position = 0</code> so you can read exactly what was just written.</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/Buffer.java (clear &amp; flip, lines 456-490)
public Buffer clear() {
    position = 0;
    limit = capacity;
    mark = -1;
    return this;
}

public Buffer flip() {
    limit = position;
    position = 0;
    mark = -1;
    return this;
}</code></pre>

<h3>📝 Grading rubric — 10 points total</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How you earn full credit</th></tr></thead><tbody>
<tr><td>Ticket 1 — Exception integrity</td><td>2.0</td><td>Reproduces and fixes <code>finally</code> return trap, <code>try-with-resources</code> suppressed preservation, and <code>submit()</code> hidden exception with <code>javap</code> evidence.</td></tr>
<tr><td>Ticket 2 — Safe I/O &amp; Deserialization</td><td>2.0</td><td>Closes decorator stacks cleanly, blocks Path Traversal via <code>normalize()</code>+<code>startsWith()</code>, detects malformed UTF-8 strictly, and enforces a JEP 290 allowlist filter.</td></tr>
<tr><td>Ticket 3 — ByteBuffer, Direct OOM &amp; Zero-copy</td><td>2.0</td><td>Fixes sticky/half-packet loss with <code>compact()</code>, proves off-heap Direct OOM under <code>-XX:MaxDirectMemorySize=4m</code>, and loops <code>transferTo()</code> cleanly.</td></tr>
<tr><td>Ticket 4 — Clean Selector event loop</td><td>2.0</td><td>Eliminates stale-key re-processing (<code>it.remove()</code>), eliminates idle <code>OP_WRITE</code> 100% CPU spin, and isolates per-connection <code>IOException</code>/<code>CancelledKeyException</code> (verified via TCP RST) without stopping the server.</td></tr>
<tr><td>Milestone 5 — CTCache TCP &amp; Disk</td><td>2.0</td><td>Single-threaded NIO server handles split UTF-8 + sticky commands, toggles <code>OP_WRITE</code> on slow readers, saves atomic CRC32 snapshots + AOF, closes the <code>ATOMIC_MOVE</code>→<code>truncate(0)</code> double-replay crash window (via snapshot LSN/seq or idempotent AOF), and recovers cleanly after restart.</td></tr>
</tbody></table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Unbounded-line DoS protection:</strong> verify what happens when a malicious client opens a TCP socket to your CTCache server and streams 10 MB of random bytes with <em>no newline</em> (<code>&#92;n</code>). Close the connection immediately once <code>dongDangGhep.size() &gt; MAX_LINE_BYTES</code> so one rogue peer cannot cause Heap OOM.</li>
<li><strong>fsync parent directory:</strong> after <code>Files.move(tmp, snapshot, ATOMIC_MOVE, REPLACE_EXISTING)</code>, open the parent directory as a <code>FileChannel</code> on Linux/macOS and call <code>dirChannel.force(true)</code> to make the directory rename durable across sudden power loss too (note: Windows does not allow opening a directory with <code>FileChannel</code>, so guard by OS).</li>
<li><strong>Single-thread Selector vs Virtual Threads benchmark:</strong> spin up 50 concurrent TCP clients sending 200 commands each against your Milestone 5 NIO server and compare throughput/latency against a classic blocking server running on JDK 21 <code>Executors.newVirtualThreadPerTaskExecutor()</code> (previewing <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>).</li>
</ul>

<h3>✅ Reference solutions (read only after finishing)</h3>
<p>If you solved all four tickets and ran them on your machine, compare your conclusions against the reference checklist below (full runnable code is in <code>chay/jvc-5-4-lab/01..04*.java</code>):</p>
<ul>
<li><strong>Ticket 1 fix:</strong> Delete <code>return "OK_TAM"</code> from <code>finally</code> so <code>IllegalStateException</code> propagates. Replace manual <code>try-finally</code> closing with <code>try (KenhKho kenh = ...)</code> so <code>IllegalArgumentException</code> stays primary and <code>IOException</code> is stored in <code>getSuppressed()[0]</code>. For fire-and-forget <code>submit()</code> tasks, either inspect the <code>Future</code> or override <code>ThreadPoolExecutor.afterExecute()</code> to unwrap <code>ExecutionException.getCause()</code> when <code>fut.isDone()</code>.</li>
<li><strong>Ticket 2 fix:</strong> Always wrap the outermost decorator (<code>BufferedWriter</code> around <code>OutputStreamWriter</code> around <code>GZIPOutputStream</code>) in <code>try-with-resources</code> so closing flushes and writes the GZIP trailer. Validate every user filename with <code>gocChuan.resolve(tenTep).normalize()</code> + <code>startsWith(gocChuan)</code>. Use <code>Files.readString()</code> or an explicit <code>CharsetDecoder</code> with <code>CodingErrorAction.REPORT</code> when corrupt UTF-8 must fail fast. Never deserialize untrusted bytes without a strict allowlist <code>ObjectInputFilter</code> ending in <code>!*</code> — and prefer plain JSON or a custom length-prefixed binary format for new protocols.</li>
<li><strong>Ticket 3 fix:</strong> Parse complete frames in a <code>while</code> loop after <code>flip()</code>, then call <code>buf.compact()</code> so unread tail bytes shift to index <code>0</code> before the next read. Size containers with explicit headroom for off-heap memory (<code>-XX:MaxDirectMemorySize</code>) and watch <code>BufferPoolMXBean</code>. Always call <code>FileChannel.transferTo()</code> inside <code>while (daChuyen &lt; kichThuoc)</code> until all bytes are transferred.</li>
<li><strong>Ticket 4 fix:</strong> Always remove processed keys with <code>it.remove()</code> so stale keys are never re-processed into <code>accept() == null</code>/NPE; register only <code>OP_READ</code> on newly accepted sockets and toggle <code>OP_WRITE</code> dynamically only when a non-blocking <code>write()</code> leaves bytes remaining (preventing 100% CPU spin); wrap each key's I/O block in <code>try/catch (IOException | CancelledKeyException)</code> that cancels the key and closes that single socket without exiting the <code>while</code> loop.</li>
</ul>

<h3>🛠 Project Milestone 5 — NIO TCP server (Selector) and durable disk persistence (Atomic Snapshot + AOF) for CTCache</h3>
<p>This milestone applies all of Chapter 5 to the capstone topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Lesson 0.8</a>. So far, CTCache has lived only inside one JVM process in memory: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">Milestone 1</a> measured entry footprint, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">Milestone 2</a> made keys/values immutable, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Milestone 3</a> built your hash table and LRU eviction, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">Milestone 4</a> added <code>@Lenh</code> annotation dispatch and proxy metrics. Today CTCache grows up into a <strong>real networked server</strong> that accepts multiple TCP clients on a single <code>Selector</code> thread and <strong>survives a restart</strong> without losing data or risking Java Serialization exploits.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Milestone 14 · Defense</span><span class="lz-v">Defend your full CTCache architecture, numbers and trade-offs in a mock panel</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 6–13</span><span class="lz-v">Stream analytics, JPMS modules, concurrency + TTL + virtual threads, patterns, JFR profiling, interview stories</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 5 · Now</span><span class="lz-v">Non-blocking <code>Selector</code> TCP server, byte-level UTF-8 framing, dynamic <code>OP_WRITE</code>, custom binary snapshot (<code>CTDB</code> + LSN <code>snapshotSeq</code> + CRC32 + <code>force</code> + <code>ATOMIC_MOVE</code>), sequenced AOF log &amp; <code>transferTo</code> backup</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 4</span><span class="lz-v"><code>@Lenh</code> + <code>BoDinhTuyenLenh</code> (<code>MethodHandle</code>), <code>BoGiamSat</code> JDK proxy, typed keys</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 0–3</span><span class="lz-v">Repo setup, object memory audit, immutable keys/values, custom hash table &amp; LRU cache</span></div>
</div>

<h4>✅ Required</h4>
<ol>
<li>Expose CTCache over TCP on <code>127.0.0.1</code> using a single-threaded non-blocking <code>Selector</code> supporting line-delimited UTF-8 commands: <code>PING</code>, <code>SET k v</code>, <code>GET k</code>, <code>DEL k</code>, <code>INCRBY k n</code>, <code>SIZE</code>, <code>SAVE</code>, <code>BACKUP</code>.</li>
<li>Implement byte-level framing per connection (handling both <strong>half-packets</strong> split mid-UTF-8 character and <strong>sticky packets</strong> combining multiple lines in one read) with a hard ceiling <code>MAX_LINE_BYTES</code> (e.g. 4096 bytes) to block unbounded-buffer DoS.</li>
<li>Handle slow readers safely with a per-connection write queue (<code>Deque&lt;ByteBuffer&gt;</code>) that turns <code>OP_WRITE</code> on only when <code>ch.write()</code> leaves bytes pending and turns it off immediately when the queue drains.</li>
<li>Implement <strong>durable disk persistence WITHOUT Java <code>Serializable</code></strong>: (a) an Append-Only File (<code>ctcache.aof</code>) written via <code>FileChannel</code> + <code>force(false)</code> on mutations; and (b) an atomic binary snapshot (<code>ctcache.ctdb</code>) with magic header <code>CTDB</code>, version, a monotonic sequence watermark (<code>snapshotSeq</code> / LSN), length-prefixed UTF-8 entries, and a trailing <strong>CRC32 checksum</strong>, written to <code>.tmp</code> → <code>FileChannel.force(true)</code> → <code>Files.move(..., ATOMIC_MOVE, REPLACE_EXISTING)</code>.</li>
<li>Close the <strong>crash window between <code>ATOMIC_MOVE</code> and <code>aofChannel.truncate(0)</code></strong> (either by prefixing each AOF record with its monotonic sequence number <code>seq</code> and skipping entries with <code>seq &lt;= snapshotSeq</code> on replay, or by logging idempotent mutations such as <code>SET k &lt;newValue&gt;</code> instead of raw <code>INCRBY</code>).</li>
<li>Add <code>BACKUP</code> using <code>FileChannel.transferTo()</code> inside a <code>while</code> loop, verify full <strong>restart recovery</strong> (load snapshot + replay only post-snapshot AOF records), and prove that flipping a single bit in <code>.ctdb</code> triggers <code>LoiToanVenDuLieuException</code> instead of loading silent garbage.</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul><li>Wire your Milestone 4 <code>BoDinhTuyenLenh</code> + <code>BoGiamSat</code> proxy directly behind the Milestone 5 <code>Selector</code> parser, and add a <code>COMPACT_AOF</code> command that rewrites the AOF from the current in-memory state atomically.</li></ul>

<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What your NIO/TCP layer serves</th><th>What your durable disk layer persists</th></tr></thead><tbody>
<tr><td>CTCache (default)</td><td>Line-delimited TCP commands (<code>SET</code>/<code>GET</code>/<code>DEL</code>/<code>INCRBY</code>/<code>SAVE</code>/<code>BACKUP</code>) on one <code>Selector</code></td><td>Atomic binary snapshot <code>ctcache.ctdb</code> (magic + CRC32) + <code>ctcache.aof</code> mutation log</td></tr>
<tr><td>Durable job queue</td><td><code>ENQUEUE</code>/<code>POLL</code>/<code>ACK</code> TCP protocol with byte framing and slow-consumer backpressure</td><td>Append-only WAL of queued/acked jobs + periodic compacted snapshot with CRC32</td></tr>
<tr><td>Rate limiter</td><td>Lightweight TCP check protocol (<code>ALLOW clientId</code>) returning <code>OK</code> / <code>429</code></td><td>Atomic periodic checkpoint of active quotas/rules (no Java Serialization)</td></tr>
<tr><td>Chat server</td><td>Multi-client <code>Selector</code> broadcast loop with per-client write queue + <code>OP_WRITE</code> backpressure</td><td>Append-only UTF-8 room history log + atomic room metadata snapshot + <code>transferTo</code> export</td></tr>
<tr><td>Log analyzer</td><td>Streaming log ingestion over TCP or <code>FileChannel</code> + <code>MappedByteBuffer</code> scanning</td><td>Strict <code>CharsetDecoder(REPORT)</code> validation + atomic JSON/binary summary report</td></tr>
<tr><td>Self-chosen</td><td>Any non-blocking TCP endpoint or high-throughput channel pipeline with framing &amp; error isolation</td><td>Atomic temp-file + <code>force(true)</code> + <code>ATOMIC_MOVE</code> persistence with checksum verification</td></tr>
</tbody></table>

<h4>▶️ Milestone 5 architecture and data path from TCP socket to disk</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Accept &amp; Read</span><span class="lz-t"><code>Selector</code> + <code>ByteBuffer</code></span><span class="lz-d">One event-loop thread watches <code>OP_ACCEPT</code> and <code>OP_READ</code>, copying raw bytes into each peer's line buffer without decoding half UTF-8 sequences prematurely.</span></div>
<div class="lz-step"><span class="lz-k">2. Execute</span><span class="lz-t">Command &amp; LRU store</span><span class="lz-d">Complete lines up to <code>&#92;n</code> are decoded as UTF-8, validated (returning <code>ERR ...</code> on bad args instead of crashing), and applied to the in-memory store.</span></div>
<div class="lz-step"><span class="lz-k">3. Persist</span><span class="lz-t">AOF + Atomic <code>.ctdb</code></span><span class="lz-d">Mutations increment <code>lastSeq</code> and append <code>seq cmd</code> to <code>ctcache.aof</code> with <code>force(false)</code>; <code>SAVE</code> writes <code>CTDB</code> + <code>snapshotSeq</code> + entries + CRC32 to <code>.tmp</code>, calls <code>force(true)</code>, renames via <code>ATOMIC_MOVE</code>, then truncates AOF + <code>force(true)</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Write back</span><span class="lz-t"><code>Deque</code> + dynamic <code>OP_WRITE</code></span><span class="lz-d">Responses flush immediately; if the kernel send buffer fills up, <code>OP_WRITE</code> arms temporarily until drained, then disarms so idle CPU stays near 0%.</span></div>
</div>

<div class="callout warn"><p><strong>⚠️ Subtle crash-safety window: crashing between <code>ATOMIC_MOVE</code> and <code>aofChannel.truncate(0)</code>.</strong> Think carefully about what happens if the process gets <code>SIGKILL</code> right <em>after</em> <code>Files.move(tmp, snapshot, ATOMIC_MOVE)</code> succeeds, but <em>before</em> <code>aofChannel.truncate(0)</code> runs! Suppose an earlier snapshot had <code>diem:1 = 10</code>, then a client ran <code>INCRBY diem:1 5</code> (so memory becomes <code>15</code> and AOF logs <code>INCRBY diem:1 5</code>), and then <code>SAVE</code> atomically replaced <code>ctcache.ctdb</code> with <code>diem:1 = 15</code> — followed immediately by a crash before AOF truncation. On restart, naive recovery loads <code>diem:1 = 15</code> from the snapshot and then replays the still-present <code>INCRBY diem:1 5</code> from the AOF, silently corrupting <code>diem:1</code> into <strong>20 instead of 15</strong>! Calling that naive sequence "crash-safe" would be wrong. Production storage engines close this window in one of two ways: (1) <strong>idempotent AOF logging</strong> — translating non-idempotent deltas like <code>INCRBY diem:1 5</code> into absolute state records (<code>SET diem:1 15</code>) so replaying them on top of the snapshot converges to the same value; or (2) <strong>monotonic sequence numbers / LSN (Log Sequence Number)</strong> — writing <code>snapshotSeq</code> into the <code>CTDB</code> snapshot header and tagging every AOF line with its <code>seq</code>, so recovery simply skips every AOF record with <code>seq &lt;= snapshotSeq</code>. Our reference code below uses <strong>LSN (<code>snapshotSeq</code> in <code>CTDB</code> v2)</strong> and explicitly simulates a crash inside that exact window to prove <code>diem:1</code> stays <code>15</code>!</p></div>

<h4>▶️ Full working run: TCP framing, OP_WRITE backpressure, CRC32 + LSN snapshot, crash-window test &amp; recovery</h4>
<p class="note-ct">The self-contained Milestone 5 reference program (<code>chay/jvc-5-4-lab/05-ctcache-moc5.java</code>) runs Server 1 (port 18861) and a fresh Server 2 after restart (port 18862) on <code>127.0.0.1</code>, testing a split Vietnamese UTF-8 command (<code>"SET ten:sv Cường"</code> sliced right across the multi-byte character), sticky commands, bad input isolation, a 2 MB slow-consumer backpressure check, atomic <code>SAVE</code> with LSN <code>snapshotSeq</code>, <code>transferTo()</code> <code>BACKUP</code>, full restart recovery, an explicit simulation of crashing between <code>ATOMIC_MOVE</code> and <code>truncate(0)</code> (proving stale <code>3 INCRBY diem:1 5</code> is skipped so <code>diem:1</code> stays <code>15</code>), and 1-bit CRC32 corruption detection.</p>
<pre><code class="language-java">// Core persistence &amp; crash-window LSN excerpts from chay/jvc-5-4-lab/05-ctcache-moc5.java
// 1. Per-command AOF append (ghiAof): fdatasync via force(false) on every SET/DEL/INCRBY
long seq = ++lastSeq;
ByteBuffer bb = ByteBuffer.wrap((seq + " " + dongLenh + "&#92;n").getBytes(StandardCharsets.UTF_8));
while (bb.hasRemaining()) aofChannel.write(bb);
aofChannel.force(false); // fdatasync: flush data on each command (skips non-essential metadata, still blocks Selector!)

// 2. Atomic binary snapshot v2 (on SAVE): CTDB + version + snapshotSeq (LSN) + entries + CRC32
dos.write(MAGIC_CTDB);
dos.writeInt(VERSION_CTDB); // v2
dos.writeLong(lastSeq);     // LSN watermark covered by this snapshot
dos.writeInt(kho.size());
// ... write length-prefixed UTF-8 entries, compute CRC32, write to .tmp, ch.force(true) ...
Files.move(tepTam, tepSnapshot, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
if (aofChannel != null) {
    aofChannel.truncate(0); // even if process dies BEFORE this line, replay skips seq &lt;= snapshotSeq!
    aofChannel.force(true); // fsync data + file-size metadata after truncate(0) (runs only on SAVE)
}

// 3. Recovery skips stale AOF entries already included in snapshot (seq &lt;= snapshotSeq)
if (seq &lt;= snapshotSeq) {
    boQuaAofCu++; // already reflected in snapshot -&gt; do not replay!
    continue;
}
thucThiLenh(lenh, false);

// 4. Dynamic OP_WRITE backpressure inside CtCacheNioServer.xuLyGhi()
while (!phien.hangDoiGhi.isEmpty()) {
    ByteBuffer dau = phien.hangDoiGhi.peek();
    ch.write(dau);
    if (dau.hasRemaining()) {
        if ((key.interestOps() &amp; SelectionKey.OP_WRITE) == 0) {
            key.interestOpsOr(SelectionKey.OP_WRITE);
            soLanBatOpWrite++;
        }
        return;
    }
    phien.hangDoiGhi.poll();
}
if ((key.interestOps() &amp; SelectionKey.OP_WRITE) != 0) {
    key.interestOpsAnd(~SelectionKey.OP_WRITE);
    soLanTatOpWrite++;
}</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/05-ctcache-moc5.java</code></pre>
<div class="out">=== 1. Khoi dong CtCacheNioServer (lan 1) ===
Khoi phuc lan 1: napSnapshot=0 (snapshotSeq=0), boQuaAofCu=0, phatLaiAof=0, tongKhoa=0
Half-packet UTF-8 (SET ten:sv Cường) -&gt; OK
Sticky #1 (SET diem:1 10)            -&gt; OK
Sticky #2 (INCRBY diem:1 5)          -&gt; 15
Lenh sai kieu so                     -&gt; ERR buoc tang khong phai so nguyen: abc
Lenh khong ton tai                   -&gt; ERR khong ro lenh: FOO_UNKNOWN
Client cham nhan DUMP_BIG            -&gt; doDai=2097156 ky tu | server bat OP_WRITE=1, tat OP_WRITE=1
SAVE snapshot nguyen tu              -&gt; OK SAVED entries=2 seq=3 bytes=66 crc32=807D4A0C
BACKUP qua transferTo                -&gt; OK BACKUP bytes=66 calls=1
SET sau_save (chi nam o AOF)         -&gt; OK
Tong lenh server 1 da xu ly          -&gt; 9

=== 2. Khoi dong lai CtCacheNioServer (lan 2 — Crash &amp; Recovery) ===
Khoi phuc lan 2: napSnapshot=2 (snapshotSeq=3), boQuaAofCu=0, phatLaiAof=1, tongKhoa=3
GET ten:sv   -&gt; Cường
GET diem:1   -&gt; 15
GET sau_save -&gt; ben_vung
SIZE         -&gt; 3

=== 3. Mo phong crash giua ATOMIC_MOVE va aofChannel.truncate(0) ===
Khoi phuc sau crash cua so: napSnapshot=2 (snapshotSeq=3), boQuaAofCu=1, phatLaiAof=1, tongKhoa=3
GET diem:1 (khong bi cong 2 lan thanh 20!) -&gt; 15

=== 4. Kiem tra phat hien hong byte bang CRC32 ===
Phat hien tep hong: LoiToanVenDuLieuException: Lech CRC32! Tinh=BDCCA6D0 nhung tep ghi=807D4A0C</div>

<h4>▶️ Comparing with Node.js: <code>net.createServer</code> hides <code>Selector</code>, never TCP framing</h4>
<p>Coming from Node.js, you might wonder why Java NIO makes you manage <code>Selector</code>, <code>ByteBuffer</code> and <code>OP_WRITE</code> explicitly when <code>net.createServer</code> looks so short. Underneath, Node's <code>libuv</code> runs the exact same <code>kqueue</code>/<code>epoll</code> loop and handles <code>OP_WRITE</code> backpressure behind <code>socket.write()</code> (returning <code>false</code> when the buffer is full) — <strong>but TCP is still a raw byte stream</strong>. Even in Node.js (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>), you must still accumulate chunks in a <code>Buffer</code> and split on <code>0x0a</code> (<code>&#92;n</code>) before decoding UTF-8, or split Vietnamese characters will corrupt into <code>U+FFFD</code>:</p>
<pre><code class="language-javascript">// Excerpt from chay/jvc-5-4-lab/06-node-tcp-framing.js
const server = net.createServer((socket) =&gt; {
  let pending = Buffer.alloc(0);
  socket.on('data', (chunk) =&gt; {
    pending = Buffer.concat([pending, chunk]);
    let nl;
    while ((nl = pending.indexOf(0x0a)) !== -1) {
      const line = pending.subarray(0, nl).toString('utf8');
      pending = pending.subarray(nl + 1);
      received.push(line);
      socket.write(&#96;ACK:&#36;{line}&#92;n&#96;);
    }
  });
});</code></pre>
<pre><code class="language-bash">node chay/jvc-5-4-lab/06-node-tcp-framing.js</code></pre>
<div class="out">Node.js net.Server nhan duoc: ["SET ten:sv Cường","PING"]
Client nhan phan hoi: ACK:SET ten:sv Cường | ACK:PING</div>

<h4>📄 Deliverable document: <code>docs/giao-thuc-va-luu-dia.md</code></h4>
<p>Write a short, concrete engineering note in your project repository covering four items: (1) your TCP wire protocol and maximum line ceiling; (2) why you rejected Java <code>Serializable</code> and how your binary/JSON format validates integrity (magic header + version + <code>snapshotSeq</code> LSN + CRC32); (3) your crash-safety story (snapshot <code>.tmp</code> → <code>force(true)</code> → <code>ATOMIC_MOVE</code> + how you prevent double-replay of <code>INCRBY</code> if a crash strikes before <code>aofChannel.truncate(0)</code>); and (4) your local test output proving half-packet UTF-8, <code>OP_WRITE</code> backpressure, restart recovery, crash-window deduplication and corrupted-file detection.</p>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 5)</strong></p><ul><li>A single-threaded <code>Selector</code> server serves split multi-byte UTF-8 commands, sticky commands and invalid commands without crashing or spinning CPU.</li><li>A slow reader triggers <code>OP_WRITE</code> on and off cleanly (<code>bat OP_WRITE &gt;= 1</code>, <code>tat OP_WRITE &gt;= 1</code>).</li><li>Restarting the server reloads both snapshot entries and post-snapshot AOF mutations intact; flipping one byte in the snapshot fails fast with a checksum error.</li><li>Simulating a crash between <code>ATOMIC_MOVE</code> and <code>aofChannel.truncate(0)</code> (leaving pre-snapshot <code>INCRBY</code> in AOF) does <strong>not</strong> double-apply mutations (proven via snapshot LSN <code>seq &lt;= snapshotSeq</code> skipping or idempotent <code>SET</code> AOF logging).</li><li><code>docs/giao-thuc-va-luu-dia.md</code> is committed alongside runnable code and test output.</li></ul></div>

<h4>📤 Submit</h4>
<ul>
<li>Repository link + commit/tag completing Milestone 5 (e.g. <code>milestone-5</code>).</li>
<li>Terminal output of your server surviving half/sticky packets, restart recovery and CRC32 corruption check.</li>
</ul>

<h3>💼 How production teams handle this</h3>
<ul>
<li><strong>Never roll raw <code>Selector</code> in business services — understand it to operate Netty/Tomcat safely:</strong> production Java backends rely on Netty, Tomcat or Undertow for NIO loops, yet engineers who have built a <code>Selector</code> once never commit the #1 production outage: running a blocking JDBC query or synchronous HTTP call directly on an event-loop thread and freezing every other connected user.</li>
<li><strong>Ban untrusted Java Serialization in PR reviews:</strong> following the 2015 Apache Commons Collections gadget chain research by Frohoff and Lawrence, security teams ban <code>ObjectInputStream</code> on external inputs, use JSON/Protobuf/custom framed binary formats instead, and enforce JVM-wide JEP 290/415 deserialization filters (<code>-Djdk.serialFilter=...</code>) when legacy systems still need it.</li>
<li><strong>Think like an attacker on every I/O boundary:</strong> (1) Path Traversal (<code>../../etc/passwd</code>) — always normalize and check <code>startsWith(rootDir)</code> plus reject symlinks if needed; (2) Unbounded-line TCP DoS — cap frame size per socket (<code>MAX_LINE_BYTES</code>) and bound per-connection outbound queues so one slow client cannot exhaust server RAM; (3) Off-heap container OOM — when deploying Spring Boot or Netty in Docker on a VPS, leave explicit memory outside <code>-Xmx</code> for Metaspace, thread stacks and <code>-XX:MaxDirectMemorySize</code>, and avoid blindly adding <code>-XX:+DisableExplicitGC</code> if your stack relies on <code>DirectByteBuffer</code> reclamation.</li>
<li><strong>Never swallow exceptions in async pools or <code>finally</code>:</strong> teams configure a custom <code>ThreadFactory</code> + <code>afterExecute()</code> (or Spring's <code>AsyncUncaughtExceptionHandler</code>) and enable static analysis rules that flag any <code>return</code> inside <code>finally</code> or unclosed <code>Files.lines()</code> streams.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>FileChannel.force(false)</code> (<code>fdatasync</code>) on every single command inside the <code>Selector</code> thread.</strong> In our Milestone 5 learning server, <code>ghiAof()</code> calls <code>aofChannel.force(false)</code> inline on the <code>Selector</code> loop for every mutating command (while <code>SAVE</code> calls <code>force(true)</code> once on the <code>.tmp</code> snapshot and after <code>aofChannel.truncate(0)</code> so file-size metadata is flushed). Under real production traffic, even <code>fdatasync</code> (which skips non-essential metadata updates compared to <code>force(true)</code>/<code>fsync</code>) still blocks for milliseconds waiting on disk and stalls every network client sharing that single event-loop thread! Production engines keep disk syncing off the hot network loop — for example, Redis AOF defaults to <code>appendfsync everysec</code> on a background thread, and Kafka by default does not <code>fsync</code> per message at all, relying on OS page-cache flushing and cross-broker replication for durability. We will move CTCache's disk syncing off the event loop when we reach Chapters 8–10 on concurrency.</p></div>

<h3>🎤 What interviewers will ask</h3>
<ol>
<li><strong>[Fresher] In a code review, a helper closes a database stream in <code>finally</code> and throws an <code>IOException</code>, hiding the original <code>IllegalArgumentException</code> from <code>try</code>. Why did that happen and how does <code>try-with-resources</code> fix it?</strong><br/>
<em>Model answer:</em> In a manual <code>try-finally</code> block, an exception thrown from <code>finally</code> replaces any pending exception from <code>try</code>. With <code>try-with-resources</code>, the compiler keeps the primary exception from the <code>try</code> block and attaches any exception thrown during <code>close()</code> via <code>Throwable.addSuppressed()</code>.<br/>
<em>"Why" follow-up:</em> What if the <code>try</code> block succeeds and two resources <code>A</code> and <code>B</code> (declared in order <code>try (A; B)</code>) both fail inside <code>close()</code>? (Resources close in reverse declaration order: <code>B.close()</code> runs first, so <code>B</code>'s exception becomes the primary exception; <code>A.close()</code> runs second, so <code>A</code>'s exception is added to <code>B</code>'s <code>getSuppressed()</code> list.)<br/>
<em>Common mistake:</em> Saying <code>try-with-resources</code> "ignores" close exceptions — it preserves them, which you must inspect via <code>getSuppressed()</code> or stack-trace printing.</li>

<li><strong>[1–2 years] Our service overwrote its JSON config file directly with <code>Files.writeString()</code>; when Docker sent <code>SIGKILL</code> mid-write, the file became 0 bytes on restart. How do you make file replacement crash-safe?</strong><br/>
<em>Model answer:</em> Write the full payload to a temporary file in the <em>same</em> directory/filesystem, call <code>FileChannel.force(true)</code> so data and metadata hit stable storage, and then swap it in using <code>Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code> — plus verify integrity with a checksum (like CRC32) on load.<br/>
<em>"Why" follow-up:</em> Why must the temporary file live in the same directory/mount as the target? (Because <code>ATOMIC_MOVE</code> maps to an atomic directory-entry rename on the same filesystem; moving across mounts falls back to copy-then-delete or throws <code>AtomicMoveNotSupportedException</code>.)<br/>
<em>Common mistake:</em> Calling <code>BufferedOutputStream.flush()</code> and assuming the bytes are safe on disk — <code>flush()</code> only pushes bytes from JVM user space into the OS page cache, not to physical disk!</li>

<li><strong>[1–2 years] A custom NIO TCP server passed every localhost test, but over real 4G networks commands occasionally split in half or merged into one read. Explain why and how to fix it properly.</strong><br/>
<em>Model answer:</em> TCP is a continuous byte stream with no message boundaries; the OS and network routers freely fragment or coalesce packets (half-packets and sticky packets). You must define an explicit framing protocol (delimiter like <code>&#92;n</code> or a 4-byte length prefix), accumulate raw bytes per connection before UTF-8 decoding, and call <code>ByteBuffer.compact()</code> — never <code>clear()</code> — to preserve unread tail bytes between reads.<br/>
<em>"Why" follow-up:</em> Why must you buffer raw <em>bytes</em> rather than converting each <code>read()</code> chunk into a <code>String</code> immediately? (Because a multi-byte UTF-8 character like Vietnamese <code>"ườ"</code> can be sliced across two TCP packets; decoding the first half alone produces corrupted <code>U+FFFD</code> replacement characters.)<br/>
<em>Common mistake:</em> Enlarging the <code>ByteBuffer</code> to 64 KB thinking it will prevent half-packets — buffer size does not create packet boundaries in TCP.</li>

<li><strong>[3–4 years] A Java 21 NIO/Netty service runs in a 768 MB Docker container with <code>-Xmx512m</code>. Heap stays below 250 MB, yet it randomly throws <code>OutOfMemoryError: Direct buffer memory</code> or gets OOMKilled (exit 137). How do you diagnose and fix it?</strong><br/>
<em>Model answer:</em> <code>DirectByteBuffer</code> allocates native memory outside Java Heap. First check <code>BufferPoolMXBean</code> (<code>direct</code> pool count and <code>memoryUsed</code>) and NMT (Native Memory Tracking) to confirm off-heap growth. Second, check whether direct buffers are leaked (strong references held in unbounded write queues for slow clients) or whether <code>-XX:+DisableExplicitGC</code> is blocking <code>Bits.reserveMemory()</code> from calling <code>System.gc()</code> to reclaim unreachable direct buffers. Third, set an explicit <code>-XX:MaxDirectMemorySize</code> leaving container headroom, pool/reuse direct buffers, and enforce backpressure + queue limits on slow TCP peers.<br/>
<em>"Why" follow-up:</em> Why does <code>-XX:+DisableExplicitGC</code> interact with <code>DirectByteBuffer</code> allocation? (When direct memory hits its cap, JDK's <code>Bits.reserveMemory()</code> triggers <code>System.gc()</code> so reference processing can run the <code>Cleaner</code> freeing native memory; disabling explicit GC prevents that safety net.)<br/>
<em>Common mistake:</em> Raising <code>-Xmx</code> inside the same 768 MB container — that actually <em>shrinks</em> the headroom left for direct memory and makes kernel OOMKill (137) happen even faster!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all five Java programs and the Node.js script in <code>chay/jvc-5-4-lab/</code> on your machine with JDK 21 (<code>01-phieu1-ngoai-le.java</code> through <code>05-ctcache-moc5.java</code>, plus <code>03-phieu3-nio-buffer.java</code> with <code>-Xmx64m -XX:MaxDirectMemorySize=4m oom</code>, and <code>06-node-tcp-framing.js</code>).</li>
<li>In <code>02-phieu2-io-baomat.java</code>, change the JEP 290 filter string by removing <code>!*</code> at the end and re-run — observe what happens to <code>LenhGiaMao</code> and explain why an allowlist without a trailing reject-all rule is incomplete.</li>
<li>In <code>05-ctcache-moc5.java</code>, send a 5,000-byte line without <code>&#92;n</code> from a test client and verify that CTCache returns <code>ERR khung lenh vuot tran 4096 byte</code> while still serving a second client normally.</li>
<li>Record your own machine's timings for <code>03-phieu3-nio-buffer.java</code> (16 MB <code>BufferedStream</code> vs <code>transferTo</code>) and write your Milestone 5 engineering note in <code>docs/giao-thuc-va-luu-dia.md</code>.</li>
</ol>
<p><strong>Done when:</strong> Every ticket demo passes cleanly (including real TCP RST isolation in Ticket 4c), your <code>05-ctcache-moc5.java</code> restart and crash-window tests restore all keys from <code>.ctdb</code> and <code>.aof</code> without double-applying <code>INCRBY</code> while rejecting a 1-bit corrupted snapshot with <code>LoiToanVenDuLieuException</code>, and your <code>OP_WRITE</code> counter shows both enable and disable events (<code>&gt;= 1</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Suppressed exception</span><span class="v">A secondary exception thrown during resource closing in <code>try-with-resources</code> that is attached to the primary exception instead of overwriting it.</span></div>
<div class="kv"><span class="k">Path Traversal</span><span class="v">An attack using sequences like <code>../</code> to escape an intended directory; stopped by resolving, normalizing and checking <code>startsWith(root)</code>.</span></div>
<div class="kv"><span class="k">Deserialization filter (JEP 290/415)</span><span class="v">An <code>ObjectInputFilter</code> allowlist and size/depth policy evaluated before untrusted serialized classes are instantiated.</span></div>
<div class="kv"><span class="k">ByteBuffer.compact()</span><span class="v">Shifts unread bytes between <code>position</code> and <code>limit</code> down to index 0 and prepares the buffer for appending new network bytes without losing the tail.</span></div>
<div class="kv"><span class="k">Direct memory OOM</span><span class="v">An <code>OutOfMemoryError</code> triggered off-heap when <code>DirectByteBuffer</code> allocations exceed <code>-XX:MaxDirectMemorySize</code> even though Java Heap is mostly free.</span></div>
<div class="kv"><span class="k">TCP framing (half / sticky packet)</span><span class="v">Splitting a continuous TCP byte stream into discrete messages using a delimiter or length prefix so fragmented or coalesced packets parse accurately.</span></div>
<div class="kv"><span class="k">OP_WRITE backpressure</span><span class="v">Arming <code>SelectionKey.OP_WRITE</code> only when a non-blocking socket write leaves bytes pending and disarming it immediately once the queue empties.</span></div>
<div class="kv"><span class="k">Atomic snapshot + AOF</span><span class="v">Combining crash-safe temp-file + <code>force(true)</code> + <code>ATOMIC_MOVE</code> snapshots (with CRC32) and an Append-Only File log for full restart recovery.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never return or throw unchecked errors from <code>finally</code>, always prefer <code>try-with-resources</code> to preserve suppressed causes, and always inspect <code>Future</code> results or override <code>afterExecute()</code> so <code>submit()</code> never swallows failures silently.</li>
<li>Close outermost I/O decorators cleanly (especially <code>GZIPOutputStream</code>), defend file endpoints against Path Traversal with <code>normalize()</code> + <code>startsWith()</code>, use strict UTF-8 decoding when corrupt bytes matter, and ban unfiltered Java Serialization.</li>
<li>Use <code>ByteBuffer.compact()</code> (never <code>clear()</code>) to keep unread TCP tail bytes, monitor off-heap memory via <code>BufferPoolMXBean</code>, and always loop <code>FileChannel.transferTo()</code> until all bytes are sent.</li>
<li>A healthy <code>Selector</code> loop obeys three laws: call <code>it.remove()</code> so stale keys never cause <code>accept() == null</code>/NPE, arm <code>OP_WRITE</code> only during real backpressure to avoid 100% CPU spin, and isolate per-connection <code>IOException</code>/<code>CancelledKeyException</code> so one bad client never crashes the server.</li>
<li>In Milestone 5, CTCache combines all of Chapter 5 into a real non-blocking TCP server with UTF-8 byte framing, custom CRC32 atomic snapshots, AOF replay and zero-copy backup — ready for <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-5-quiz">Chapter 5 Quiz</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Chapter 6</a>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Throwable</span><span class="lc-sub">Official contract of <code>addSuppressed</code>, <code>getSuppressed</code>, <code>initCause</code> and <code>fillInStackTrace</code>.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ObjectInputFilter (JEP 290 &amp; 415)</span><span class="lc-sub">Filter pattern syntax (<code>maxdepth</code>, <code>maxbytes</code>, allowlist + <code>!*</code>) and context-specific filter factories.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.ByteBuffer</span><span class="lc-sub">Exact state transitions for <code>flip()</code>, <code>compact()</code>, <code>clear()</code> and heap vs direct buffers.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.Selector</span><span class="lc-sub">Selection key lifecycle, why <code>selectedKeys</code> must be removed manually, and thread-safety guarantees.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.FileChannel</span><span class="lc-sub">Exact semantics of <code>force(boolean metaData)</code> and why <code>transferTo()</code> may transfer fewer bytes than requested.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Lab 5 &amp; Mốc dự án 5</span>
<h2>Bốn phiếu sự cố về ngoại lệ, bảo mật I/O, ByteBuffer và bẫy Selector — rồi bạn biến CTCache thành máy chủ TCP NIO thật và lưu bền xuống đĩa</h2>
<p class="lead">Đọc lý thuyết về bẫy <code>finally</code>, bộ lọc deserialization (giải tuần tự hoá), <code>compact()</code> và <code>OP_WRITE</code> mới chỉ là một nửa; tự tay tái hiện sự cố trên JVM thật rồi nối chúng thành một máy chủ TCP sống sót qua lần khởi động lại mới giúp kiến thức dính chặt vào tay nghề. Trong bài lab này, bạn phân xử bốn phiếu sự cố kiểu đi làm bằng các thí nghiệm chạy thật trên JDK 21, sau đó hoàn thành <strong>Mốc dự án 5 của CTCache</strong>: máy chủ <code>Selector</code> không chặn một luồng kèm snapshot (ảnh chụp dữ liệu) nhị phân nguyên tử có mã kiểm tra <code>CRC32</code> và nhật ký ghi nối AOF (Append-Only File — tệp chỉ ghi thêm vào cuối).</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: phân cấp ngoại lệ và <code>try-with-resources</code> cơ bản ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-2-java">Gỡ lỗi 2.2</a>; đọc/ghi tệp căn bản ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 9.1</a> và <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-doc-ghi-tep">LAB211 5.2</a>; I/O chặn, <code>epoll</code> và <code>sendfile</code> ở tầng hệ điều hành trong <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-2-blocking">HĐH 10.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">HĐH 10.3</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">HĐH 11.4 (Một syscall tốn bao nhiêu &amp; sendfile)</a>; cùng nền tảng phỏng vấn Java/OOP ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Bài lab này tổng hợp trọn vẹn <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a> vào thực chiến xử lý sự cố và dựng máy chủ TCP lưu đĩa.</p></div>

<h3>🎯 Bối cảnh: đội nền tảng KiotSync, tuần thứ ba đi thực tập</h3>
<p>Bạn đang ở tuần thứ ba kỳ thực tập Java backend (OJT) tại đội <strong>KiotSync</strong> — dịch vụ đồng bộ lô hoá đơn từ máy tính tiền của các cửa hàng bán lẻ và phục vụ cấu hình cache qua một cổng TCP gọn nhẹ chạy trong Docker trên VPS. Hãy tưởng tượng một trung tâm giao nhận bưu kiện: mỗi dòng dữ liệu (stream — luồng byte) phải đi qua các ống nối kín (decorator — lớp bọc), trạm kiểm dịch hải quan (bộ lọc bảo mật), băng chuyền phân loại (<code>ByteBuffer</code> — bộ đệm byte) và một điều phối viên duy nhất canh mọi cửa kho (<code>Selector</code> — bộ chọn kênh). Chỉ cần một ống bọc quên hàn miệng hoặc người điều phối quên gạch tên phiếu đã xử lý, cả trung tâm sẽ kẹt cứng.</p>
<p>Sáng thứ Hai có bốn phiếu sự cố từ môi trường staging và production gửi thẳng vào hàng đợi của bạn. Anh tech lead yêu cầu bạn tái hiện từng phiếu bằng chương trình tệp đơn trên JDK 21 (<code>java Ten.java</code>), chứng minh tận gốc bằng bytecode hoặc mã nguồn JDK 21, và sửa sạch từng lỗi — trước khi nâng cấp dự án xuyên suốt <strong>CTCache</strong> của bạn lên Mốc 5.</p>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
<li>Tái hiện và sửa đủ cả bốn phiếu sự cố trong <code>chay/jvc-5-4-lab/</code>: <code>01-phieu1-ngoai-le.java</code>, <code>02-phieu2-io-baomat.java</code>, <code>03-phieu3-nio-buffer.java</code> và <code>04-phieu4-selector-bay.java</code>.</li>
<li>Với mỗi phiếu, viết ra giấy <strong>dự đoán trước khi chạy</strong>, sau đó chạy thật trên JDK 21 và đối chiếu dự đoán với output của JVM.</li>
<li>Biên dịch và giải mã bytecode của Phiếu 1 bằng <code>javac</code> + <code>javap -c -p</code> để chứng minh tận mắt nhánh handler của <code>finally</code> khi có <code>return</code> bỏ rơi ngoại lệ (không sinh <code>athrow</code> để ném lại) ra sao và <code>try-with-resources</code> đã chèn <code>Throwable.addSuppressed</code> như thế nào.</li>
<li>Chạy kích hoạt lỗi <code>OutOfMemoryError</code> ngoài heap thật với cờ <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> và kiểm chứng qua <code>BufferPoolMXBean</code> rằng Java Heap lúc nổ vẫn còn trống rất nhiều.</li>
<li>Hoàn thành <strong>Mốc dự án 5</strong> của CTCache (hoặc đề tài bạn đã đăng ký ở Mục 0) có TCP framing (cắt khung gói tin), backpressure (áp suất ngược chống tràn bộ đệm gửi), lưu đĩa nguyên tử và phục hồi sau khởi động lại, ghi tài liệu tại <code>docs/giao-thuc-va-luu-dia.md</code>.</li>
</ol>

<h3>🧭 Quy trình đoán–chạy–chứng minh, và bản đồ bốn phiếu sự cố</h3>
<p>Đoán mò nguyên nhân lỗi I/O hay mạng là cách nhanh nhất để đẩy hai bản vá hỏng nối tiếp nhau lên server. Bạn hãy đi đúng quy trình bốn bước có bằng chứng mà kỹ sư senior dùng khi phân tích sự cố thật:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán trên giấy</span><span class="lz-d">Trước khi bấm chạy, viết rõ bạn nghĩ JVM sẽ ném ngoại lệ gì, mất mấy byte, con trỏ buffer ở đâu hay CPU có quay không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy trên JDK 21</span><span class="lz-d">Chạy thật bằng <code>java Ten.java</code> (kèm cờ JVM như <code>-XX:MaxDirectMemorySize=4m</code>) để lấy output thật thay vì tin trí nhớ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chứng minh bên trong</span><span class="lz-d">Đối chiếu cơ chế bằng <code>javap -c -p</code>, <code>BufferPoolMXBean</code> hoặc mã nguồn JDK 21 thật (<code>Buffer.java</code>, <code>ThreadPoolExecutor.java</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa vào CTCache</span><span class="lz-d">Biến mọi bài học thành rào chắn thực tế trong máy chủ TCP NIO và bộ lưu đĩa bền của Mốc 5.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 — Ngoại lệ bị nuốt &amp; job nền chết im bặt (5.1)</div><div class="lz-nsub"><code>return</code> trong <code>finally</code>, <code>try-finally</code> cũ đè mất lỗi gốc so với <code>suppressed exception</code> (ngoại lệ bị kìm) của <code>try-with-resources</code>, và <code>ExecutorService.submit()</code> giấu lỗi khi không gọi <code>get()</code> hoặc <code>afterExecute()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 — Tệp GZIP cụt đuôi, Path Traversal, UTF-8 hỏng &amp; Serialization lạ (5.2)</div><div class="lz-nsub">Chỉ <code>flush()</code> mà quên <code>close()</code> chồng <code>GZIPOutputStream</code>, chặn nhảy thư mục bằng <code>normalize()</code> + <code>startsWith()</code>, thay thế im lặng <code>U+FFFD</code> so với <code>CodingErrorAction.REPORT</code>, và bộ lọc danh sách cho phép JEP 290.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 — Mất đuôi gói TCP, Direct OOM ngoài heap &amp; vòng lặp transferTo (5.3)</div><div class="lz-nsub"><code>ByteBuffer.clear()</code> so với <code>compact()</code> trên gói dính nhau và gói chặt đôi, nổ OOM ngoài heap dưới <code>-XX:MaxDirectMemorySize=4m</code>, và sao chép 16 MB bằng <code>FileChannel.transferTo()</code> trong vòng <code>while</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4 — Khoá cũ gây NPE, OP_WRITE đốt 100% CPU &amp; một khách làm sập server (5.3)</div><div class="lz-nsub">Quên <code>it.remove()</code> khiến khoá cũ bị xử lý lại (<code>accept() == null</code> → NPE làm sập vòng lặp), bật sẵn <code>OP_WRITE</code> khi hàng đợi gửi rỗng (mới thật sự đốt 100% CPU), và cô lập <code>IOException</code>/<code>CancelledKeyException</code> theo từng kết nối để một client đứt ngang không giết cả vòng lặp.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Đồng bộ hoá đơn hỏng vẫn báo OK, mất lỗi gốc khi đóng kênh, và job nền chết im bặt"</h3>
<p><strong>Triệu chứng QA báo về:</strong> Một hoá đơn có tổng tiền âm <code>-50000</code> vẫn lọt qua kiểm tra và trả về <code>"OK_TAM"</code>; một ca đọc kho lỗi chỉ ghi mỗi <code>IOException</code> lúc đóng kết nối mà mất tăm mã chi nhánh sai; còn tác vụ đồng bộ chạy đêm đẩy vào thread pool (bể luồng) khi lỗi thì không để lại một dòng log nào. Hãy liên tưởng tới chuông báo cháy mà nút tắt chuông lại gắn vào cánh cửa thoát hiểm: hễ đóng cửa rời đi (<code>finally</code>), chuông tự chuyển sang đèn xanh như chưa từng có cháy.</p>
<p>Chạy chương trình tái hiện và đối chiếu (<code>chay/jvc-5-4-lab/01-phieu1-ngoai-le.java</code>):</p>
<pre><code class="language-java">import java.io.IOException;
import java.util.concurrent.*;

class Phieu1NgoaiLe {

    // 1a: return trong finally nuot sach IllegalStateException!
    static String dongBoHoaDonLoi(int tongTien) {
        try {
            if (tongTien &lt; 0) {
                throw new IllegalStateException("Tong tien hoa don am: " + tongTien);
            }
            return "OK";
        } finally {
            return "OK_TAM"; // BAY: ghi de ca gia tri return lan ngoai le dang nem
        }
    }

    // 1b: try-finally cu vs try-with-resources (giu suppressed exception)
    static class KenhKho implements AutoCloseable {
        private final String ten;
        KenhKho(String ten) { this.ten = ten; }
        void docChiNhanh(String ma) { throw new IllegalArgumentException("Ma chi nhanh sai: " + ma); }
        @Override public void close() throws IOException { throw new IOException("Ngat ket noi khi dong " + ten); }
    }

    static void taiDuLieuKieuCu() throws IOException {
        KenhKho kenh = new KenhKho("kho-hcm");
        try { kenh.docChiNhanh("#99"); } finally { kenh.close(); }
    }

    static void taiDuLieuTwr() throws IOException {
        try (KenhKho kenh = new KenhKho("kho-hcm")) { kenh.docChiNhanh("#99"); }
    }

    // 1c: submit() khong goi get() vs execute() vs ThreadPoolExecutor.afterExecute()
    // Ma day du nam trong chay/jvc-5-4-lab/01-phieu1-ngoai-le.java
}</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/01-phieu1-ngoai-le.java</code></pre>
<div class="out">=== 1a. return trong finally ===
dongBoHoaDonLoi(-50000) tra ve: OK_TAM
dongBoHoaDonSua(-50000) nem dung: IllegalStateException: Tong tien hoa don am: -50000

=== 1b. try-finally cu vs try-with-resources ===
Kieu cu bat duoc  : IOException: Ngat ket noi khi dong kho-hcm
Kieu cu suppressed: 0
TWR bat duoc      : IllegalArgumentException: Ma chi nhanh sai: #99
TWR suppressed    : 1
  -&gt; suppressed[0]: IOException: Ngat ket noi khi dong kho-hcm

=== 1c. Exception trong ThreadPool ===
submit() xong (chua goi get): isDone=true (khong co dong [UEH] nao!)
[UEH] worker-mac-dinh bat duoc: java.lang.IllegalStateException: Dong bo kho hang that bai (execute)
[afterExecute] tom duoc loi an: IllegalStateException: Dong bo kho hang that bai (submit co afterExecute)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tuyệt đối không đặt <code>return</code> hay ném ngoại lệ mới trong <code>finally</code>, và không bao giờ vứt bỏ <code>Future</code> trả về từ <code>submit()</code>.</strong> Lệnh <code>return</code> trong <code>finally</code> xoá sạch ngoại lệ đang chờ ném mà trình biên dịch không hề báo lỗi, biến một ca hỏng dữ liệu thành phản hồi HTTP 200 êm ru. Tương tự, <code>executor.submit()</code> bọc tác vụ vào <code>FutureTask</code> nên mọi <code>Throwable</code> bị bắt nhốt bên trong đối tượng <code>Future</code> — nếu không ai gọi <code>future.get()</code> và không ghi đè <code>afterExecute()</code>, lỗi trên production sẽ chết trong im lặng tuyệt đối.</p></div>

<h3>▶️ Phiếu 2 — "Tệp báo cáo nén cụt đuôi, đường dẫn nhảy ra ngoài thư mục, byte UTF-8 hỏng và gói Serialization lạ"</h3>
<p><strong>Triệu chứng đội bảo mật &amp; vận hành báo về:</strong> Công cụ xuất báo cáo báo lỗi "Unexpected end of ZLIB input stream" ngay trên tệp <code>.gz</code> vừa ghi xong; kiểm thử xâm nhập (pentest) đọc được tệp ngoài thư mục <code>uploads</code> bằng chuỗi <code>../../</code>; các byte lỗi trong tệp CSV lọt qua dưới dạng ký tự <code>&#92;uFFFD</code> thay vì bị chặn lại; và một cổng RPC cũ gọi thẳng <code>ObjectInputStream.readObject()</code> rồi mới ép kiểu.</p>
<p>Hãy liên tưởng <code>GZIPOutputStream</code> giống chiếc túi hút chân không: ép không khí ra (<code>flush()</code>) là chưa đủ — bạn bắt buộc phải hàn nhiệt miệng túi (<code>finish()</code> / <code>close()</code>) để ghi phần đuôi kiểm tra CRC và độ dài dữ liệu. Còn việc gọi <code>(BanGhiHoaDon) ois.readObject()</code> khi chưa gắn bộ lọc chẳng khác gì mở toang cửa nhà cho người lạ vào bấm hết công tắc thiết bị (<code>readObject()</code>), tới tận phòng khách mới hỏi căn cước công dân (lệnh ép kiểu)!</p>
<pre><code class="language-java">// Cac doan cot loi tu chay/jvc-5-4-lab/02-phieu2-io-baomat.java
// 2b: Chuan hoa duong dan chong Path Traversal (nhay thu muc)
static Path giaiMaDuongDanAnToan(Path thuMucGoc, String tenTep) {
    Path gocChuan = thuMucGoc.toAbsolutePath().normalize();
    Path dich = gocChuan.resolve(tenTep).normalize();
    if (!dich.startsWith(gocChuan)) {
        throw new SecurityException("Chan Path Traversal: " + tenTep);
    }
    return dich;
}

// 2c: Giai ma UTF-8 nghiem ngat voi CodingErrorAction.REPORT tren stream
CharsetDecoder decoder = StandardCharsets.UTF_8.newDecoder()
        .onMalformedInput(CodingErrorAction.REPORT)
        .onUnmappableCharacter(CodingErrorAction.REPORT);

// 2d: Bo loc allowlist JEP 290 — chi cho phep BanGhiHoaDon, chan tat ca lop khac (!*)
ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(
        "Phieu2IoBaoMat$BanGhiHoaDon;maxdepth=2;maxrefs=10;maxbytes=4096;!*");
ois.setObjectInputFilter(boLoc);</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/02-phieu2-io-baomat.java</code></pre>
<div class="out">=== 2a. GZIPOutputStream: chi flush() vs close() ===
Doc tep chi flush BI LOI: EOFException (Unexpected end of ZLIB input stream)
Doc tep dong chuan [1]: HD01,Pho Bo,55000
Doc tep dong chuan [2]: HD02,Tra Da,5000

=== 2b. Path Traversal ===
CHO QUA : "thang-11/hoadon.csv" -&gt; thang-11/hoadon.csv
BI CHAN : Chan Path Traversal: ../../etc/passwd
BI CHAN : Chan Path Traversal: thang-11/../../bi-mat.env

=== 2c. Byte UTF-8 hong: new String() vs Files.readString() &amp; CharsetDecoder.REPORT ===
new String(bytes, UTF_8) [REPLACE]: "Phở ��" (co U+FFFD: true)
Files.readString(UTF_8) bat loi   : MalformedInputException: Input length = 1
InputStreamReader(REPORT) bat loi : MalformedInputException: Input length = 1

=== 2d. Deserialization &amp; Bo loc JEP 290 ===
4 byte magic header: AC ED 00 05
-- Khong bo loc (nhap goi doc): --
  [CANH BAO] LenhGiaMao.readObject() DA CHAY voi payload: mo-shell-gia-lap
Ep kieu nem ClassCastException SAU KHI readObject() da kip chay!
-- Co bo loc allowlist (goi hop le): --
Giai ma thanh cong: BanGhiHoaDon[HD-2026-09, 125000]
-- Co bo loc allowlist (goi doc): --
Bo loc JEP 290 CHAN TRUOC readObject(): InvalidClassException: filter status: REJECTED</div>
<p>Hãy để ý một chi tiết rất đắt giá bạn vừa tự kiểm chứng bằng thực nghiệm ở mục 2c: hàm <code>new String(bytes, StandardCharsets.UTF_8)</code> (và <code>new InputStreamReader(in, StandardCharsets.UTF_8)</code>) mặc định dùng chế độ thay thế im lặng nên biến byte UTF-8 hỏng thành ký tự <code>U+FFFD</code> (<code>�</code>), trong khi <code>Files.readString(path, StandardCharsets.UTF_8)</code> trên JDK 21 dùng cơ chế giải mã nghiêm ngặt nên ném thẳng <code>MalformedInputException</code> — giống hệt khi bạn tự truyền <code>CharsetDecoder</code> gắn <code>CodingErrorAction.REPORT</code>. Đừng bao giờ suy đoán hai API đọc UTF-8 có cùng hành vi khi gặp byte rác mà không thử thật!</p>

<h3>▶️ Phiếu 3 — "Gói TCP dính nhau mất sạch phần đuôi, DirectByteBuffer nổ OOM dù heap còn trống, và chép tệp 16 MB"</h3>
<p><strong>Triệu chứng vận hành báo về:</strong> Khi client gửi liền hai lệnh và nửa đầu của lệnh thứ ba trong cùng một gói TCP, bộ đọc làm mất luôn lệnh thứ hai và làm hỏng lệnh thứ ba. Nghiêm trọng hơn, một container chạy cờ <code>-Xmx64m</code> bỗng nổ <code>OutOfMemoryError</code> dù Java Heap mới tiêu chưa tới 5 MB. Hãy liên tưởng <code>ByteBuffer</code> như băng chuyền đang chở ba thùng hàng: vừa nhấc Thùng 1 xuống mà gọi <code>clear()</code> thì băng chuyền tua về vạch 0 rồi đổ thùng mới đè nát Thùng 2 và Thùng 3; còn gọi <code>compact()</code> sẽ trượt Thùng 2 và Thùng 3 sát về đầu băng chuyền để dành khoảng trống sạch phía sau cho thùng tiếp theo.</p>
<p>Chạy cả chương trình đối chiếu <code>clear()</code>/<code>compact()</code> + <code>transferTo()</code> lẫn kịch bản nổ Direct OOM ngoài heap (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — thời gian trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">java chay/jvc-5-4-lab/03-phieu3-nio-buffer.java
java -Xmx64m -XX:MaxDirectMemorySize=4m chay/jvc-5-4-lab/03-phieu3-nio-buffer.java oom</code></pre>
<div class="out">=== 3a. ByteBuffer: clear() vs compact() tren sticky + half-packet ===
[SAI] sau flip dot 1           -&gt; pos= 0, lim=25, cap=64, rem=25
[SAI] Dong 1 doc duoc: "PING"
[SAI] con lai chua doc         -&gt; pos= 5, lim=25, cap=64, rem=20
[SAI] sau clear() (MAT DUOI!)  -&gt; pos= 0, lim=64, cap=64, rem=64
[SAI] Dong tiep bi hong: "_tiep" (mat han 'SET k 1' va 'GET phan_dau'!)
[DUNG] Sau dot 1 doc duoc: [PING, SET k 1]
[DUNG] truoc compact()          -&gt; pos=13, lim=25, cap=64, rem=12
[DUNG] sau compact() (GIU DUOI) -&gt; pos=12, lim=64, cap=64, rem=52
[DUNG] Tong 3 lenh day du: [PING, SET k 1, GET phan_dau_tiep]

=== 3b. Theo doi DirectByteBuffer bang BufferPoolMXBean ===
Truoc cap phat: count=1, memoryUsed=8192 B, totalCapacity=8192 B
Sau cap phat 2MB: count=2, memoryUsed=2105344 B, totalCapacity=2105344 B
direct.isDirect()=true, direct.hasArray()=false

=== 3c. Sao chep tep 16 MB: BufferedStream 8KB vs FileChannel.transferTo (vong while) ===
Kich thuoc tep      : 16777216 byte (16 MB)
BufferedStream 8KB  : 34.06 ms (dich=16777216 byte)
FileChannel.transferTo: 18.73 ms (so lan goi=1, daChuyen=16777216 byte)</div>
<div class="out">=== 3b-OOM. DirectByteBuffer OOM ngoai Java Heap ===
Direct pool truoc vong lap: count=1, memoryUsed=8192 B, totalCapacity=8192 B
Cap phat Direct #1 (1 MB) thanh cong
Cap phat Direct #2 (1 MB) thanh cong
Cap phat Direct #3 (1 MB) thanh cong
BAT DUOC LOI: java.lang.OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)
Trong khi Java Heap chi dung: 4.54 MB / 64.00 MB (giu=3 buffer)
Direct pool luc OOM: count=4, memoryUsed=3153920 B, totalCapacity=3153920 B</div>
<p>Nhìn vào các con số thật ở 3b-OOM: JVM nổ <code>Cannot reserve 1048576 bytes of direct buffer memory</code> ngay lúc Java Heap mới dùng <code>4.54 MB / 64.00 MB</code>! Vì sao trần là 4 MB (4.194.304 byte) mà mới xin tới khối 1 MB thứ 4 đã nổ? Hãy nhìn dòng đo đầu tiên qua <code>BufferPoolMXBean</code> ngay trước vòng lặp của ta: trong pool vốn đã có sẵn một direct buffer 8.192 byte (<code>count=1, memoryUsed=8192 B</code> — ví dụ bộ đệm I/O nội bộ do JDK hoặc trình chạy mã nguồn trực tiếp <code>java File.java</code> tạo ra). Sau 3 lần cấp 1 MB, tổng <code>used = 3 × 1.048.576 + 8.192 = 3.153.920 byte</code>, nên khoảng trống còn lại là <code>limit − used = 4.194.304 − 3.153.920 = 1.040.384 byte &lt; 1.048.576 byte (1 MB)</code> — không đủ chỗ cho khối 1 MB thứ 4! Còn ở mục 3c, qua ba lần chạy kiểm chứng trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi), chép tệp 16 MB tốn <code>34,06 / 53,06 / 28,87 ms</code> bằng luồng đệm 8 KB so với <code>18,73 / 35,67 / 23,47 ms</code> bằng <code>FileChannel.transferTo()</code> — và nhớ luôn đặt <code>transferTo()</code> trong vòng <code>while (daChuyen &lt; kichThuoc)</code> vì hệ điều hành được phép chỉ chuyển một phần byte trong mỗi lần gọi.</p>

<h3>▶️ Phiếu 4 — "Khoá cũ làm sập vòng lặp Selector bằng NPE, OP_WRITE rỗng đốt 100% CPU, và một khách gửi RST giết cả server"</h3>
<p><strong>Triệu chứng vận hành báo về:</strong> Ba lỗi NIO tách biệt cùng xuất hiện trên cổng gateway. Thứ nhất (4a), sau khi nhận client đầu tiên, tới lượt thức dậy kế tiếp nhánh <code>OP_ACCEPT</code> bị chạy lại, <code>srv.accept()</code> trả về <code>null</code>, và lệnh <code>ch.configureBlocking(false)</code> thiếu kiểm tra <code>null</code> liền ném <code>NullPointerException</code> giết chết cả vòng lặp! Thứ hai (4b), khi socket mới nhận bị đăng ký sẵn <code>OP_WRITE</code> dù chẳng có gì để gửi, luồng <code>Selector</code> lập tức vọt lên 100% một lõi CPU lúc hoàn toàn rảnh rỗi. Thứ ba (4c), khi một điện thoại 4G rớt mạng đột ngột tạo gói TCP <code>RST</code>, ngoại lệ <code>IOException: Connection reset</code> không được bắt đã đánh sập toàn bộ vòng sự kiện. Hãy phân biệt thật rõ 4a và 4b: quên <code>it.remove()</code> <em>không</em> tự làm <code>select()</code> quay CPU — <code>select()</code> vẫn chặn chờ bình thường khi không có sự kiện mới (demo 4a phải dùng <code>select(5)</code> để tạo các lượt thức dậy lặp lại) — hậu quả thật của nó là khoá cũ nằm lì trong <code>selectedKeys()</code> rồi bị xử lý lại thành <code>accept() == null</code> và NPE. Chỉ lỗi bật <code>OP_WRITE</code> thường trực khi hàng đợi gửi rỗng (4b) mới thật sự gây quay 100% CPU! Hãy liên tưởng lễ tân có khay phiếu bàn nhận khách (<code>selectedKeys</code>) và chuông báo bàn gửi thư (<code>OP_WRITE</code>): quên bỏ phiếu khách đã nhận phòng (4a) khiến lần sau chuông kêu bạn lại đi đón một chiếc ghế trống; còn nối chuông vào trạng thái "bàn gửi còn chỗ trống" khi chẳng có lá thư nào để gửi (4b) mới làm chuông réo liên hồi không nghỉ.</p>
<p>Chạy kịch bản tái hiện có kiểm soát trên loopback <code>127.0.0.1:18860</code> (chạy xong dưới 1 giây, tự đóng sạch):</p>
<pre><code class="language-bash">java chay/jvc-5-4-lab/04-phieu4-selector-bay.java</code></pre>
<div class="out">=== 4a. Bay quen it.remove() trong Selector (khoa cu bi xu ly lai) ===
Chay 50 vong select(5) quen it.remove() -&gt; accept thanh cong=1, accept() tra NULL vo nghia=49, selectedKeys.size() van=1 (goi ch.configureBlocking() khong kiem null se nem NPE sap loop!)

=== 4b. Bay bat OP_WRITE thuong truc khi hang doi gui rong ===
200 lan select(50ms) voi OP_WRITE rong ket thuc chi trong 0.94 ms (writable rong=200 -&gt; quay 100% CPU!)

=== 4c. Ban sua chuan: it.remove() + chi OP_READ + co lap IOException (TCP RST) ===
Client 1 ngat bang TCP RST bi co lap (SocketException: Connection reset); Client 2 gui PING nhan: PONG (5 byte)
Thong ke server: IOException co lap=1, dong sach (EOF)=0, PONG thanh cong=1</div>
<p>Nhìn trọn cả ba kết quả: ở 4a, để sót khóa trong <code>selectedKeys()</code> gây 49 lượt <code>accept() == null</code> vô nghĩa qua 50 vòng <code>select(5)</code> (và nếu gọi thẳng <code>ch.configureBlocking(false)</code> sẽ nổ NPE sập vòng lặp ngay lập tức). Ở 4b, 200 lượt gọi <code>sel.select(50)</code> — đáng lẽ phải ngủ tròn 10 giây nếu không có việc — lại kết thúc chỉ trong <strong>0,94 ms</strong> vì bộ đệm gửi rỗng của kernel <em>lúc nào cũng sẵn sàng ghi</em>, đốt cứng 100% một lõi CPU trong vòng <code>while (dangChay)</code> thật. Và ở 4c, Client 1 đóng đột ngột bằng <code>SO_LINGER=0</code> (gửi TCP <code>RST</code>), khiến <code>ch.read()</code> ném thật <code>SocketException: Connection reset</code>, nhưng nhánh <code>catch (IOException | CancelledKeyException)</code> đã cô lập gọn gàng để Client 2 vẫn nhận được <code>PONG</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba luật sắt không bao giờ được phá trong vòng lặp <code>Selector</code>:</strong> (1) luôn gọi <code>it.remove()</code> ngay sau khi lấy từng <code>SelectionKey</code> để khóa cũ không bị xử lý lại ở lượt thức dậy sau (tránh <code>accept() == null</code> → <code>NullPointerException</code> sập vòng lặp); (2) chỉ đăng ký <code>OP_READ</code> cho socket mới nhận, chỉ bật <code>OP_WRITE</code> khi <code>ch.write(buf)</code> còn sót byte chưa xả hết và tắt ngay khi hàng đợi gửi cạn — đây mới là luật chặn lỗi đốt 100% CPU; và (3) bọc khối xử lý từng khóa trong <code>try { ... } catch (IOException | CancelledKeyException ex)</code> để huỷ khóa và đóng đúng kết nối lỗi đó (song song với dọn sạch EOF khi <code>n == -1</code>), tuyệt đối không để một client gửi RST làm sập cả vòng lặp.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Bạn hãy tự phân tích cả bốn phiếu trước. Chỉ đọc Bậc 1 khi thấy kẹt, tiếp Bậc 2, và chỉ mở Bậc 3 để đối chiếu hướng sửa.</p>
<div class="callout ok"><p><strong>Bậc 1 — Hướng nghĩ:</strong> (1) Nghĩ xem luồng điều khiển của JVM đổi ra sao khi khối <code>finally</code> có lệnh <code>return</code> hoặc ném lỗi thứ hai, và ai là người bắt ngoại lệ bên trong <code>FutureTask.run()</code>. (2) Nhớ rằng các lớp Decorator giữ bộ đệm theo từng tầng và <code>Path.resolve()</code> tự nó không rút gọn các đoạn <code>..</code>. (3) Vẽ lại bốn con trỏ của <code>ByteBuffer</code> sau khi mới đọc một phần dữ liệu, và phân biệt Java Heap với vùng nhớ ngoài heap (off-heap). (4) Xem khóa nào vẫn nằm lì trong <code>selectedKeys()</code> sau khi <code>select()</code> trả về và khi nào bộ đệm gửi của socket TCP được coi là "sẵn sàng ghi".</p></div>
<div class="callout warn"><p><strong>Bậc 2 — API và cờ JVM cần tra:</strong> (1) <code>try (KenhKho k = ...)</code>, <code>Throwable.getSuppressed()</code>, <code>ThreadPoolExecutor.afterExecute(Runnable, Throwable)</code>. (2) <code>GZIPOutputStream.close()</code>, <code>Path.toAbsolutePath().normalize().startsWith(...)</code>, <code>CharsetDecoder.onMalformedInput(CodingErrorAction.REPORT)</code>, <code>ObjectInputFilter.Config.createFilter("TenLop;maxdepth=...;!*")</code>. (3) <code>ByteBuffer.compact()</code>, <code>ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)</code>, <code>-XX:MaxDirectMemorySize=4m</code>, <code>while (daChuyen &lt; kichThuoc) src.transferTo(...)</code>. (4) <code>Iterator.remove()</code>, <code>key.interestOpsOr(SelectionKey.OP_WRITE)</code>, <code>key.interestOpsAnd(~SelectionKey.OP_WRITE)</code>.</p></div>
<div class="callout danger"><p><strong>Bậc 3 — Cốt lõi lời giải:</strong> (1) Bỏ <code>return</code> khỏi <code>finally</code>; đổi sang <code>try-with-resources</code>; ghi đè <code>afterExecute()</code> kiểm tra <code>r instanceof Future&lt;?&gt; f &amp;&amp; f.isDone()</code> rồi mở hộp <code>ExecutionException.getCause()</code>. (2) Đặt lớp bọc ngoài cùng vào <code>try-with-resources</code> để <code>GZIPOutputStream.finish()</code> chạy đủ; chuẩn hoá cả thư mục gốc lẫn đường dẫn đích; truyền <code>CharsetDecoder(REPORT)</code> vào <code>InputStreamReader</code>; ép bộ lọc allowlist kết thúc bằng <code>!*</code> lên <code>ObjectInputStream</code>. (3) Đọc hết các dòng trọn vẹn bằng vòng <code>while</code>, rồi gọi <code>buf.compact()</code> trước lượt <code>read()</code> kế; luôn đặt <code>transferTo()</code> trong vòng <code>while</code>. (4) Gọi <code>it.remove()</code>, bật/tắt <code>OP_WRITE</code> động theo kết quả ghi thực tế, và cô lập <code>IOException | CancelledKeyException</code> theo từng khóa.</p></div>

<h3>🔍 Bên trong JVM/JDK: mã nguồn JDK 21 và bytecode javap giải thích cả bốn phiếu</h3>
<p>Đừng học thuộc mẹo theo kiểu truyền miệng khi bạn có thể soi thẳng bytecode và mã nguồn OpenJDK 21 ngay trên máy mình.</p>
<p><strong>1. Bằng chứng bytecode cho Phiếu 1a và 1b (<code>javap -c -p</code> trên <code>Phieu1NgoaiLe</code>):</strong> biên dịch <code>01-phieu1-ngoai-le.java</code> rồi giải mã bytecode. Ở hàm <code>dongBoHoaDonLoi</code>, nhìn nhánh xử lý ngoại lệ của <code>finally</code> tại offset <code>24–27</code>: bảng ngoại lệ (<code>Exception table</code>) bắt mọi lỗi ném từ <code>0..21</code> (kể cả lệnh <code>throw</code> gốc tại offset <code>17: athrow</code>), cất đối tượng lỗi vào khe cục bộ số 2 (<code>astore_2</code>), rồi nạp chuỗi <code>"OK_TAM"</code> và trả về bằng <code>areturn</code> — <em>trong handler <code>24–27</code> không hề có lệnh <code>athrow</code> nào</em>: ngoại lệ ở khe 2 bị bỏ mặc luôn, chỉ còn <code>areturn "OK_TAM"</code> (lệnh <code>athrow</code> ở offset <code>17</code> chỉ là lệnh <code>throw</code> gốc trong khối <code>try</code>). Ngược lại, ở hàm <code>taiDuLieuTwr</code>, nhìn dòng <code>31–38</code>: khi <code>close()</code> ném lỗi thứ hai trong lúc lỗi gốc từ <code>try</code> đang nằm ở khe 1 (<code>aload_1</code>), trình biên dịch gọi <code>invokevirtual java/lang/Throwable.addSuppressed</code> để gắn lỗi đóng vào đuôi lỗi gốc rồi ném lại đúng <code>aload_1</code>!</p>
<pre><code class="language-bash">javac -d chay/jvc-5-4-lab/build chay/jvc-5-4-lab/01-phieu1-ngoai-le.java
javap -c -p chay/jvc-5-4-lab/build/Phieu1NgoaiLe.class</code></pre>
<div class="out">  static java.lang.String dongBoHoaDonLoi(int);
    Code:
       0: iload_0
       1: ifge          18
…
      17: athrow
      18: ldc           #16                 // String OK
      20: astore_1
      21: ldc           #18                 // String OK_TAM
      23: areturn
      24: astore_2
      25: ldc           #18                 // String OK_TAM
      27: areturn
    Exception table:
       from    to  target type
           0    21    24   any
…
  static void taiDuLieuTwr() throws java.io.IOException;
    Code:
…
      23: astore_1
      24: aload_0
      25: invokevirtual #30                 // Method Phieu1NgoaiLe$KenhKho.close:()V
      28: goto          37
      31: astore_2
      32: aload_1
      33: aload_2
      34: invokevirtual #35                 // Method java/lang/Throwable.addSuppressed:(Ljava/lang/Throwable;)V
      37: aload_1
      38: athrow</div>

<p><strong>2. Bằng chứng mã nguồn JDK 21 cho Phiếu 1c (<code>ThreadPoolExecutor.java</code>, hàm <code>runWorker</code>, dòng 1141–1150):</strong> khi bạn gọi <code>execute(Runnable)</code>, lời gọi <code>task.run()</code> ném lỗi thẳng ra khối <code>catch (Throwable ex)</code>, gọi <code>afterExecute(task, ex)</code> rồi <code>throw ex</code> đi thẳng tới <code>UncaughtExceptionHandler</code> của luồng. Nhưng khi gọi <code>submit()</code>, <code>task</code> là một <code>FutureTask</code> mà <code>run()</code> của nó đã tự bắt hết mọi lỗi bên trong và kết thúc êm đẹp — nên <code>runWorker</code> chỉ gọi <code>afterExecute(task, null)</code> với tham số lỗi bằng <code>null</code>! Đó là lý do đoạn ghi đè <code>afterExecute()</code> phải kiểm tra <code>r instanceof Future&lt;?&gt; fut &amp;&amp; fut.isDone()</code> rồi gọi <code>fut.get()</code> mới lôi được lỗi ẩn ra ngoài ánh sáng.</p>
<pre><code class="language-java">// Trich nguyen van JDK 21: ngu-canh/jdk-src/ThreadPoolExecutor.java (runWorker, dong 1141-1150)
try {
    beforeExecute(wt, task);
    try {
        task.run();
        afterExecute(task, null);
    } catch (Throwable ex) {
        afterExecute(task, ex);
        throw ex;
    }
} finally { ... }</code></pre>

<p><strong>3. Bằng chứng mã nguồn JDK 21 cho Phiếu 3a (<code>Buffer.java</code>, hàm <code>clear()</code> và <code>flip()</code>, dòng 456–490):</strong> nhìn tận mắt bạn sẽ thấy <code>clear()</code> <em>không hề xoá byte</em> và cũng <em>không hề giữ dữ liệu chưa đọc</em> — nó chỉ đặt lại <code>position = 0</code> và <code>limit = capacity</code>, khiến lượt <code>put()</code> hay <code>channel.read()</code> tiếp theo ghi đè nát các byte chưa kịp xử lý từ vị trí 0! Còn <code>flip()</code> chốt <code>limit = position</code> rồi kéo <code>position = 0</code> để bạn đọc đúng đoạn vừa ghi.</p>
<pre><code class="language-java">// Trich nguyen van JDK 21: ngu-canh/jdk-src/Buffer.java (clear &amp; flip, dong 456-490)
public Buffer clear() {
    position = 0;
    limit = capacity;
    mark = -1;
    return this;
}

public Buffer flip() {
    limit = position;
    position = 0;
    mark = -1;
    return this;
}</code></pre>

<h3>📝 Phiếu chấm (rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt điểm tối đa khi</th></tr></thead><tbody>
<tr><td>Phiếu 1 — Toàn vẹn ngoại lệ</td><td>2,0</td><td>Tái hiện và sửa xong bẫy <code>return</code> trong <code>finally</code>, giữ <code>suppressed</code> bằng <code>try-with-resources</code>, và bắt được lỗi ẩn của <code>submit()</code> kèm bằng chứng <code>javap</code>.</td></tr>
<tr><td>Phiếu 2 — I/O an toàn &amp; Deserialization</td><td>2,0</td><td>Đóng chồng Decorator đúng cách, chặn Path Traversal bằng <code>normalize()</code>+<code>startsWith()</code>, phát hiện UTF-8 hỏng nghiêm ngặt và áp bộ lọc allowlist JEP 290.</td></tr>
<tr><td>Phiếu 3 — ByteBuffer, Direct OOM &amp; Zero-copy</td><td>2,0</td><td>Sửa mất đuôi gói dính/chặt đôi bằng <code>compact()</code>, tái hiện Direct OOM dưới <code>-XX:MaxDirectMemorySize=4m</code> và gọi <code>transferTo()</code> trong vòng <code>while</code>.</td></tr>
<tr><td>Phiếu 4 — Vòng lặp Selector sạch</td><td>2,0</td><td>Triệt tiêu lỗi xử lý lại khóa cũ (<code>it.remove()</code>), triệt tiêu lỗi đốt 100% CPU do <code>OP_WRITE</code> rỗng, và cô lập <code>IOException</code>/<code>CancelledKeyException</code> theo từng kết nối (kiểm chứng bằng TCP RST) không làm sập máy chủ.</td></tr>
<tr><td>Mốc 5 — CTCache TCP &amp; lưu đĩa</td><td>2,0</td><td>Máy chủ NIO một luồng xử lý đúng UTF-8 chặt đôi + sticky packet, bật/tắt <code>OP_WRITE</code> cho client chậm, lưu snapshot nguyên tử CRC32 + AOF, đóng cửa sổ lỗi replay trùng giữa <code>ATOMIC_MOVE</code> và <code>truncate(0)</code> (bằng LSN/số thứ tự trong header snapshot hoặc AOF idempotent), và phục hồi đủ sau khi khởi động lại.</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Chặn tấn công làm tràn bộ đệm bằng dòng không có <code>&#92;n</code> (unbounded-line DoS):</strong> thử viết một client mở TCP tới CTCache và bơm liên tục 10 MB ký tự rác không chứa <code>&#92;n</code>. Kiểm tra xem máy chủ của bạn có ngắt kết nối ngay khi vượt <code>MAX_LINE_BYTES</code> thay vì phình Heap tới chết không.</li>
<li><strong>Gọi <code>fsync</code> cả thư mục cha sau khi đổi tên nguyên tử:</strong> sau lệnh <code>Files.move(tmp, snapshot, ATOMIC_MOVE, REPLACE_EXISTING)</code>, trên Linux/macOS hãy mở chính thư mục chứa tệp bằng <code>FileChannel</code> và gọi <code>dirChannel.force(true)</code> để bản ghi đổi tên trong thư mục cũng bền vững khi máy chủ sập nguồn đột ngột (lưu ý Windows không cho mở thư mục bằng <code>FileChannel</code> nên cần kiểm tra hệ điều hành).</li>
<li><strong>So tài Selector một luồng vs Virtual Threads:</strong> tạo 50 client TCP đồng thời, mỗi client gửi 200 lệnh tới máy chủ NIO Mốc 5 của bạn rồi so sánh với bản máy chủ chặn cổ điển chạy trên <code>Executors.newVirtualThreadPerTaskExecutor()</code> của JDK 21 (mở đường sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>).</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Sau khi bạn đã tự chạy và sửa xong cả bốn phiếu trên máy, hãy đối chiếu nhanh với đáp án cốt lõi dưới đây (toàn bộ mã chạy thật nằm trong <code>chay/jvc-5-4-lab/01..04*.java</code>):</p>
<ul>
<li><strong>Sửa Phiếu 1:</strong> Xoá <code>return "OK_TAM"</code> khỏi <code>finally</code> để <code>IllegalStateException</code> thoát ra bình thường. Thay <code>try-finally</code> thủ công bằng <code>try (KenhKho kenh = ...)</code> để giữ <code>IllegalArgumentException</code> làm lỗi chính và gắn <code>IOException</code> vào <code>getSuppressed()[0]</code>. Với tác vụ đẩy qua <code>submit()</code> mà không giữ <code>Future</code>, phải ghi đè <code>ThreadPoolExecutor.afterExecute()</code> kiểm tra <code>fut.isDone()</code> và mở <code>ExecutionException.getCause()</code>.</li>
<li><strong>Sửa Phiếu 2:</strong> Luôn đặt lớp bọc ngoài cùng (<code>BufferedWriter</code> bọc <code>OutputStreamWriter</code> bọc <code>GZIPOutputStream</code>) vào <code>try-with-resources</code> để đóng xong là <code>GZIPOutputStream.finish()</code> ghi đủ trailer. Chuẩn hoá mọi tên tệp người dùng qua <code>gocChuan.resolve(tenTep).normalize()</code> + kiểm <code>startsWith(gocChuan)</code>. Dùng <code>Files.readString()</code> hoặc truyền <code>CharsetDecoder(CodingErrorAction.REPORT)</code> vào <code>InputStreamReader</code> khi cần báo lỗi ngay với byte UTF-8 hỏng. Không bao giờ giải mã luồng <code>ObjectInputStream</code> từ ngoài vào mà thiếu <code>ObjectInputFilter</code> kết thúc bằng <code>!*</code> — và với hệ thống mới hãy dùng JSON hoặc định dạng nhị phân tự định nghĩa có checksum.</li>
<li><strong>Sửa Phiếu 3:</strong> Sau <code>flip()</code>, tách toàn bộ các khung trọn vẹn bằng vòng <code>while</code>, rồi gọi <code>buf.compact()</code> để dồn phần byte thừa chưa có <code>&#92;n</code> về đầu mảng trước lượt <code>read()</code> kế. Chừa phần RAM ngoài <code>-Xmx</code> cho <code>-XX:MaxDirectMemorySize</code> và theo dõi qua <code>BufferPoolMXBean</code>. Luôn gọi <code>FileChannel.transferTo()</code> trong vòng <code>while (daChuyen &lt; kichThuoc)</code>.</li>
<li><strong>Sửa Phiếu 4:</strong> Luôn gọi <code>it.remove()</code> trên tập <code>selectedKeys()</code> để khóa cũ không bị xử lý lại thành <code>accept() == null</code>/NPE; chỉ đăng ký <code>OP_READ</code> lúc mới nhận kết nối, bật <code>OP_WRITE</code> động khi <code>write()</code> chưa xả hết rồi tắt ngay khi hàng đợi cạn (chặn đốt 100% CPU); bọc xử lý từng khóa trong <code>try/catch (IOException | CancelledKeyException)</code> để huỷ khóa và đóng đúng socket hỏng mà vòng lặp chính vẫn sống nguyên.</li>
</ul>

<h3>🛠 Mốc dự án 5 — máy chủ TCP NIO (Selector) và lưu đĩa bền (Snapshot nguyên tử + AOF) cho CTCache</h3>
<p>Mốc này áp trọn Chương 5 vào đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>. Từ đầu khoá tới giờ, CTCache mới chỉ sống bên trong bộ nhớ của một tiến trình JVM: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">Mốc 1</a> đo bộ nhớ từng entry, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">Mốc 2</a> tạo khoá/giá trị bất biến, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Mốc 3</a> tự viết bảng băm và LRU cache, còn <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">Mốc 4</a> khai báo lệnh bằng <code>@Lenh</code> và proxy giám sát. Hôm nay CTCache chính thức bước ra mạng thành <strong>máy chủ TCP thật</strong> phục vụ nhiều client trên một luồng <code>Selector</code> và <strong>sống sót qua lần khởi động lại</strong> mà không mất dữ liệu cũng không đụng tới lỗ hổng Java Serialization.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mốc 14 · bảo vệ</span><span class="lz-v">bảo vệ toàn bộ kiến trúc, số đo và các đánh đổi thiết kế trước hội đồng</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 6–13</span><span class="lz-v">thống kê Stream, module JPMS, đa luồng + TTL + virtual thread, mẫu thiết kế, JFR profiling, kể phỏng vấn</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 5 · bây giờ</span><span class="lz-v">máy chủ TCP <code>Selector</code> không chặn, cắt khung UTF-8 mức byte, <code>OP_WRITE</code> động, snapshot nhị phân tự thiết kế (<code>CTDB</code> + LSN <code>snapshotSeq</code> + CRC32 + <code>force</code> + <code>ATOMIC_MOVE</code>), nhật ký AOF gắn số thứ tự &amp; sao lưu <code>transferTo</code></span></div>
<div class="lz-layer"><span class="lz-k">Mốc 4</span><span class="lz-v"><code>@Lenh</code> + <code>BoDinhTuyenLenh</code> (<code>MethodHandle</code>), proxy giám sát <code>BoGiamSat</code>, khoá có kiểu</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 0–3</span><span class="lz-v">kho dự án, đo bộ nhớ đối tượng, khoá/giá trị bất biến, bảng băm &amp; bộ nhớ đệm LRU tự viết</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Mở cổng TCP trên <code>127.0.0.1</code> bằng một luồng <code>Selector</code> không chặn, hỗ trợ giao thức lệnh theo dòng UTF-8: <code>PING</code>, <code>SET k v</code>, <code>GET k</code>, <code>DEL k</code>, <code>INCRBY k n</code>, <code>SIZE</code>, <code>SAVE</code>, <code>BACKUP</code>.</li>
<li>Cài đặt cắt khung ở mức byte cho từng kết nối (xử lý trọn cả <strong>half-packet</strong> chặt giữa ký tự UTF-8 tiếng Việt lẫn <strong>sticky-packet</strong> gộp nhiều lệnh trong một lượt đọc) kèm trần cứng <code>MAX_LINE_BYTES</code> (ví dụ 4096 byte) chống DoS tràn bộ đệm.</li>
<li>Xử lý client đọc chậm an toàn bằng hàng đợi ghi theo từng kết nối (<code>Deque&lt;ByteBuffer&gt;</code>): chỉ bật <code>OP_WRITE</code> khi <code>ch.write()</code> còn byte chưa xả hết và tắt ngay khi hàng đợi cạn.</li>
<li>Cài đặt <strong>lưu đĩa bền KHÔNG dùng Java <code>Serializable</code></strong>: (a) tệp ghi nối AOF (<code>ctcache.aof</code>) ghi qua <code>FileChannel</code> + <code>force(false)</code> sau mỗi lệnh thay đổi dữ liệu; và (b) snapshot nhị phân nguyên tử (<code>ctcache.ctdb</code>) gồm 4 byte nhận diện <code>CTDB</code>, phiên bản, mốc số thứ tự đơn điệu (<code>snapshotSeq</code> / LSN), các cặp khoá–giá trị có độ dài đứng trước, và 8 byte đuôi <strong>mã kiểm tra CRC32</strong>, ghi ra tệp <code>.tmp</code> → <code>FileChannel.force(true)</code> → <code>Files.move(..., ATOMIC_MOVE, REPLACE_EXISTING)</code>.</li>
<li>Đóng <strong>cửa sổ lỗi khi sập giữa <code>ATOMIC_MOVE</code> và <code>aofChannel.truncate(0)</code></strong> (gắn số thứ tự <code>seq</code> vào từng dòng AOF rồi bỏ qua mọi bản ghi <code>seq &lt;= snapshotSeq</code> lúc khôi phục, hoặc ghi AOF dạng idempotent <code>SET k &lt;giá trị sau&gt;</code> thay cho <code>INCRBY</code> thô).</li>
<li>Bổ sung lệnh <code>BACKUP</code> dùng <code>FileChannel.transferTo()</code> trong vòng <code>while</code>, kiểm thử trọn vẹn kịch bản <strong>khởi động lại (Crash &amp; Recovery)</strong> (nạp snapshot + chỉ phát lại phần AOF sau snapshot), và chứng minh lật 1 bit trong tệp <code>.ctdb</code> bị chặn ngay bằng <code>LoiToanVenDuLieuException</code> thay vì nạp dữ liệu rác.</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Nối thẳng <code>BoDinhTuyenLenh</code> + proxy <code>BoGiamSat</code> từ Mốc 4 vào sau tầng cắt khung <code>Selector</code> của Mốc 5, và thêm lệnh <code>COMPACT_AOF</code> viết lại tệp AOF gọn gàng từ trạng thái hiện tại trong RAM theo kiểu nguyên tử.</li></ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Tầng NIO/TCP của bạn phục vụ gì</th><th>Tầng lưu đĩa bền của bạn ghi gì</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td>Lệnh TCP theo dòng (<code>SET</code>/<code>GET</code>/<code>DEL</code>/<code>INCRBY</code>/<code>SAVE</code>/<code>BACKUP</code>) trên 1 luồng <code>Selector</code></td><td>Snapshot nhị phân nguyên tử <code>ctcache.ctdb</code> (magic + CRC32) + nhật ký <code>ctcache.aof</code></td></tr>
<tr><td>Hàng đợi việc bền</td><td>Giao thức TCP <code>ENQUEUE</code>/<code>POLL</code>/<code>ACK</code> có cắt khung byte và chống tràn client chậm</td><td>Nhật ký WAL ghi nối các việc vào/xong + snapshot nén định kỳ kèm CRC32</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>Giao thức kiểm tra TCP gọn nhẹ (<code>ALLOW clientId</code>) trả <code>OK</code> / <code>429</code></td><td>Lưu điểm kiểm tra nguyên tử định kỳ hạn mức/luật đang chạy (không dùng Serialization)</td></tr>
<tr><td>Máy chủ chat</td><td>Vòng <code>Selector</code> phát tin nhiều client với hàng đợi ghi riêng + <code>OP_WRITE</code> động</td><td>Nhật ký phòng chat UTF-8 ghi nối + snapshot danh sách phòng nguyên tử + xuất bằng <code>transferTo</code></td></tr>
<tr><td>Công cụ phân tích log</td><td>Nhận luồng log qua TCP hoặc quét tệp lớn bằng <code>FileChannel</code> + <code>MappedByteBuffer</code></td><td>Kiểm byte UTF-8 nghiêm ngặt bằng <code>CharsetDecoder(REPORT)</code> + xuất báo cáo JSON/nhị phân nguyên tử</td></tr>
<tr><td>Tự chọn</td><td>Bất kỳ máy chủ TCP không chặn hoặc đường ống kênh tốc độ cao nào có cắt khung &amp; cô lập lỗi</td><td>Ghi tệp tạm → <code>force(true)</code> → <code>ATOMIC_MOVE</code> kèm kiểm tra toàn vẹn checksum</td></tr>
</tbody></table>

<h4>▶️ Kiến trúc Mốc 5 và đường đi của một lệnh qua TCP tới đĩa</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Nhận &amp; Đọc</span><span class="lz-t"><code>Selector</code> + <code>ByteBuffer</code></span><span class="lz-d">Một luồng sự kiện canh <code>OP_ACCEPT</code> và <code>OP_READ</code>, gom byte thô vào bộ đệm dòng của từng kết nối mà không vội giải mã nửa ký tự UTF-8.</span></div>
<div class="lz-step"><span class="lz-k">2. Thực thi</span><span class="lz-t">Lệnh &amp; kho LRU</span><span class="lz-d">Khi gặp byte <code>&#92;n</code> mới giải mã UTF-8, kiểm tra tham số (trả <code>ERR ...</code> gọn gàng thay vì làm sập server) và cập nhật kho nhớ.</span></div>
<div class="lz-step"><span class="lz-k">3. Lưu đĩa</span><span class="lz-t">AOF + Snapshot <code>.ctdb</code></span><span class="lz-d">Lệnh thay đổi tăng <code>lastSeq</code>, ghi nối <code>seq lenh</code> vào <code>ctcache.aof</code> kèm <code>force(false)</code>; lệnh <code>SAVE</code> ghi <code>CTDB</code> + <code>snapshotSeq</code> + dữ liệu + CRC32 ra <code>.tmp</code>, gọi <code>force(true)</code>, đổi tên <code>ATOMIC_MOVE</code> rồi cắt gọn AOF + <code>force(true)</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Trả về</span><span class="lz-t"><code>Deque</code> + <code>OP_WRITE</code> động</span><span class="lz-d">Ghi trả ngay; nếu bộ đệm gửi của hệ điều hành đầy thì bật tạm <code>OP_WRITE</code> cho tới khi xả cạn rồi tắt liền để CPU lúc rảnh gần 0%.</span></div>
</div>

<div class="callout warn"><p><strong>⚠️ Cửa sổ lỗi tinh vi: sập tiến trình ngay giữa <code>ATOMIC_MOVE</code> và <code>aofChannel.truncate(0)</code>.</strong> Hãy lần theo đúng điều xảy ra nếu tiến trình bị <code>SIGKILL</code> ngay <em>sau</em> khi <code>Files.move(tmp, snapshot, ATOMIC_MOVE)</code> thành công, nhưng <em>trước</em> khi <code>aofChannel.truncate(0)</code> kịp chạy! Giả sử snapshot cũ có <code>diem:1 = 10</code>, rồi client gọi <code>INCRBY diem:1 5</code> (RAM thành <code>15</code> và AOF ghi <code>INCRBY diem:1 5</code>), tiếp đó lệnh <code>SAVE</code> tráo nguyên tử <code>ctcache.ctdb</code> đã chứa <code>diem:1 = 15</code> — rồi máy sập ngay trước khi xoá AOF. Lúc khởi động lại, nếu nạp thẳng snapshot (<code>diem:1 = 15</code>) rồi phát lại mù quáng bản ghi <code>INCRBY diem:1 5</code> vẫn còn trong AOF, kết quả sẽ bị cộng hai lần thành <strong>20 thay vì 15</strong>! Khẳng định cơ chế ngây thơ đó "crash-safe" là sai. Các hệ lưu trữ thực tế đóng kín cửa sổ lỗi này bằng một trong hai cách: (1) <strong>ghi AOF dạng idempotent (lũy đẳng)</strong> — đổi lệnh cộng dồn <code>INCRBY diem:1 5</code> thành bản ghi trạng thái tuyệt đối <code>SET diem:1 15</code> để phát lại bao nhiêu lần vẫn ra đúng <code>15</code>; hoặc (2) <strong>gắn số thứ tự đơn điệu / LSN (Log Sequence Number)</strong> — ghi mốc <code>snapshotSeq</code> vào header của <code>CTDB</code> và gắn <code>seq</code> đầu mỗi dòng AOF, khi khôi phục chỉ cần bỏ qua mọi dòng có <code>seq &lt;= snapshotSeq</code>. Bản tham chiếu dưới đây dùng <strong>LSN (<code>snapshotSeq</code> trong <code>CTDB</code> v2)</strong> và mô phỏng trực tiếp cú sập ngay trong cửa sổ đó để chứng minh <code>diem:1</code> vẫn giữ nguyên <code>15</code>!</p></div>

<h4>▶️ Bản chạy thật trọn vẹn: TCP framing, OP_WRITE backpressure, Snapshot CRC32 + LSN, thử cửa sổ crash &amp; phục hồi</h4>
<p class="note-ct">Chương trình tham chiếu tự chạy trọn vẹn của Mốc 5 (<code>chay/jvc-5-4-lab/05-ctcache-moc5.java</code>) tự dựng Máy chủ 1 (cổng 18861) rồi tắt và dựng Máy chủ 2 (cổng 18862) trên <code>127.0.0.1</code> để kiểm thử: lệnh UTF-8 tiếng Việt bị chặt đôi giữa ký tự có dấu (<code>"SET ten:sv Cường"</code>), hai lệnh dính liền sticky, lệnh sai không làm sập server, client đọc chậm gói 2 MB kích hoạt thật <code>OP_WRITE</code>, lưu nguyên tử <code>SAVE</code> kèm LSN <code>snapshotSeq</code>, sao lưu <code>BACKUP</code> qua <code>transferTo()</code>, phục hồi sau khởi động lại, mô phỏng sập đúng giữa <code>ATOMIC_MOVE</code> và <code>truncate(0)</code> (chứng minh dòng cũ <code>3 INCRBY diem:1 5</code> bị bỏ qua để <code>diem:1</code> giữ nguyên <code>15</code>) và phát hiện tệp hỏng chỉ bằng cách lật đúng 1 bit.</p>
<pre><code class="language-java">// Trich doan luu AOF, snapshot nguyen tu, LSN chong replay trung &amp; backpressure tu chay/jvc-5-4-lab/05-ctcache-moc5.java
// 1. Ghi AOF theo tung lenh thay doi (ghiAof): fdatasync bang force(false) cho moi SET/DEL/INCRBY
long seq = ++lastSeq;
ByteBuffer bb = ByteBuffer.wrap((seq + " " + dongLenh + "&#92;n").getBytes(StandardCharsets.UTF_8));
while (bb.hasRemaining()) aofChannel.write(bb);
aofChannel.force(false); // fdatasync: ep du lieu xuong dia cho tung lenh (bo qua metadata phu, nhung van chan Selector!)

// 2. Snapshot nhi phan v2 (khi goi SAVE): CTDB + version + snapshotSeq (LSN) + cac muc + CRC32
dos.write(MAGIC_CTDB);
dos.writeInt(VERSION_CTDB); // v2
dos.writeLong(lastSeq);     // moc LSN ma snapshot nay da bao gom
dos.writeInt(kho.size());
// ... ghi cac cap khoa-gia tri UTF-8, tinh CRC32, ghi ra .tmp, ch.force(true) ...
Files.move(tepTam, tepSnapshot, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
if (aofChannel != null) {
    aofChannel.truncate(0); // du crash ngay TRUOC dong nay, khoi phuc van bo qua seq &lt;= snapshotSeq!
    aofChannel.force(true); // fsync ca du lieu + metadata kich thuoc tep sau truncate(0) (chi chay khi SAVE)
}

// 3. Khi khoi phuc: bo qua ban ghi AOF da nam trong snapshot (seq &lt;= snapshotSeq)
if (seq &lt;= snapshotSeq) {
    boQuaAofCu++; // da co trong snapshot -&gt; KHONG phat lai!
    continue;
}
thucThiLenh(lenh, false);

// 4. Bat/tat OP_WRITE dong trong CtCacheNioServer.xuLyGhi()
while (!phien.hangDoiGhi.isEmpty()) {
    ByteBuffer dau = phien.hangDoiGhi.peek();
    ch.write(dau);
    if (dau.hasRemaining()) {
        if ((key.interestOps() &amp; SelectionKey.OP_WRITE) == 0) {
            key.interestOpsOr(SelectionKey.OP_WRITE);
            soLanBatOpWrite++;
        }
        return;
    }
    phien.hangDoiGhi.poll();
}
if ((key.interestOps() &amp; SelectionKey.OP_WRITE) != 0) {
    key.interestOpsAnd(~SelectionKey.OP_WRITE);
    soLanTatOpWrite++;
}</code></pre>
<pre><code class="language-bash">java chay/jvc-5-4-lab/05-ctcache-moc5.java</code></pre>
<div class="out">=== 1. Khoi dong CtCacheNioServer (lan 1) ===
Khoi phuc lan 1: napSnapshot=0 (snapshotSeq=0), boQuaAofCu=0, phatLaiAof=0, tongKhoa=0
Half-packet UTF-8 (SET ten:sv Cường) -&gt; OK
Sticky #1 (SET diem:1 10)            -&gt; OK
Sticky #2 (INCRBY diem:1 5)          -&gt; 15
Lenh sai kieu so                     -&gt; ERR buoc tang khong phai so nguyen: abc
Lenh khong ton tai                   -&gt; ERR khong ro lenh: FOO_UNKNOWN
Client cham nhan DUMP_BIG            -&gt; doDai=2097156 ky tu | server bat OP_WRITE=1, tat OP_WRITE=1
SAVE snapshot nguyen tu              -&gt; OK SAVED entries=2 seq=3 bytes=66 crc32=807D4A0C
BACKUP qua transferTo                -&gt; OK BACKUP bytes=66 calls=1
SET sau_save (chi nam o AOF)         -&gt; OK
Tong lenh server 1 da xu ly          -&gt; 9

=== 2. Khoi dong lai CtCacheNioServer (lan 2 — Crash &amp; Recovery) ===
Khoi phuc lan 2: napSnapshot=2 (snapshotSeq=3), boQuaAofCu=0, phatLaiAof=1, tongKhoa=3
GET ten:sv   -&gt; Cường
GET diem:1   -&gt; 15
GET sau_save -&gt; ben_vung
SIZE         -&gt; 3

=== 3. Mo phong crash giua ATOMIC_MOVE va aofChannel.truncate(0) ===
Khoi phuc sau crash cua so: napSnapshot=2 (snapshotSeq=3), boQuaAofCu=1, phatLaiAof=1, tongKhoa=3
GET diem:1 (khong bi cong 2 lan thanh 20!) -&gt; 15

=== 4. Kiem tra phat hien hong byte bang CRC32 ===
Phat hien tep hong: LoiToanVenDuLieuException: Lech CRC32! Tinh=BDCCA6D0 nhung tep ghi=807D4A0C</div>

<h4>▶️ So với Node.js: <code>net.createServer</code> ẩn <code>Selector</code> nhưng không bao giờ ẩn TCP framing</h4>
<p>Chuyển từ chuyên ngành Node.js sang, hẳn bạn sẽ thắc mắc vì sao Java NIO bắt mình tự cầm <code>Selector</code>, <code>ByteBuffer</code> và <code>OP_WRITE</code> trong khi <code>net.createServer</code> bên Node ngắn gọn thế. Bên dưới lớp vỏ, thư viện <code>libuv</code> của Node vẫn chạy đúng vòng <code>kqueue</code>/<code>epoll</code> y hệt <code>Selector</code> và xử lý áp suất ngược phía sau giá trị trả về <code>false</code> của <code>socket.write()</code> — <strong>nhưng bản chất TCP vẫn là dòng byte liên tục không ranh giới</strong>. Ngay cả trong Node.js (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>), bạn vẫn phải tự gom mảnh byte vào <code>Buffer</code> rồi cắt theo byte <code>0x0a</code> (<code>&#92;n</code>) trước khi gọi <code>toString('utf8')</code>, nếu không tiếng Việt có dấu bị cắt đôi sẽ hỏng ngay thành <code>U+FFFD</code>:</p>
<pre><code class="language-javascript">// Trich tu chay/jvc-5-4-lab/06-node-tcp-framing.js
const server = net.createServer((socket) =&gt; {
  let pending = Buffer.alloc(0);
  socket.on('data', (chunk) =&gt; {
    pending = Buffer.concat([pending, chunk]);
    let nl;
    while ((nl = pending.indexOf(0x0a)) !== -1) {
      const line = pending.subarray(0, nl).toString('utf8');
      pending = pending.subarray(nl + 1);
      received.push(line);
      socket.write(&#96;ACK:&#36;{line}&#92;n&#96;);
    }
  });
});</code></pre>
<pre><code class="language-bash">node chay/jvc-5-4-lab/06-node-tcp-framing.js</code></pre>
<div class="out">Node.js net.Server nhan duoc: ["SET ten:sv Cường","PING"]
Client nhan phan hoi: ACK:SET ten:sv Cường | ACK:PING</div>

<h4>📄 Sản phẩm nộp: <code>docs/giao-thuc-va-luu-dia.md</code></h4>
<p>Viết một trang ghi chú kỹ thuật ngắn gọn trong kho dự án của bạn gồm bốn ý rõ ràng: (1) đặc tả giao thức TCP theo dòng và trần kích thước <code>MAX_LINE_BYTES</code>; (2) vì sao bạn từ chối Java <code>Serializable</code> và cách định dạng nhị phân/JSON kiểm tra toàn vẹn (magic header + version + LSN <code>snapshotSeq</code> + CRC32); (3) cơ chế an toàn khi sập nguồn (ghi <code>.tmp</code> → <code>force(true)</code> → <code>ATOMIC_MOVE</code> + cách chống phát lại trùng <code>INCRBY</code> nếu sập trước <code>aofChannel.truncate(0)</code>); và (4) dán output chạy thật trên máy chứng minh half-packet UTF-8, bật/tắt <code>OP_WRITE</code>, phục hồi sau khởi động lại, chống replay trùng ở cửa sổ crash và phát hiện tệp hỏng.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 5)</strong></p><ul><li>Máy chủ <code>Selector</code> một luồng phục vụ đúng lệnh UTF-8 chặt đôi, lệnh dính liền và lệnh lỗi mà không sập cũng không đốt CPU.</li><li>Client đọc chậm kích hoạt bật và tắt <code>OP_WRITE</code> gọn gàng (<code>bat OP_WRITE &gt;= 1</code>, <code>tat OP_WRITE &gt;= 1</code>).</li><li>Khởi động lại máy chủ nạp đủ cả dữ liệu trong snapshot lẫn lệnh ghi sau snapshot ở AOF; lật 1 bit trong tệp snapshot bị chặn ngay với lỗi kiểm tra checksum.</li><li>Mô phỏng sập nguồn giữa <code>ATOMIC_MOVE</code> và <code>aofChannel.truncate(0)</code> (để lại <code>INCRBY</code> cũ trong AOF) <strong>không</strong> cộng trùng dữ liệu (kiểm chứng bằng bỏ qua <code>seq &lt;= snapshotSeq</code> hoặc ghi AOF idempotent dạng <code>SET</code>).</li><li><code>docs/giao-thuc-va-luu-dia.md</code> đã được commit cùng mã chạy thật và output kiểm chứng.</li></ul></div>

<h4>📤 Nộp bài</h4>
<ul>
<li>Link kho Git + commit/tag hoàn thành Mốc 5 (ví dụ <code>milestone-5</code>).</li>
<li>Ảnh chụp hoặc output terminal chứng minh máy chủ vượt qua half/sticky packet, phục hồi sau khởi động lại và phát hiện hỏng byte bằng CRC32.</li>
</ul>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
<li><strong>Không tự viết <code>Selector</code> thô cho dịch vụ nghiệp vụ — nhưng học tận gốc để vận hành Netty/Tomcat không gây sự cố:</strong> đi làm thực tế bạn sẽ dùng Netty, Tomcat hoặc Undertow, nhưng ai từng tự tay viết vòng <code>Selector</code> sẽ không bao giờ mắc lỗi sập hệ thống kinh điển: gọi truy vấn JDBC hoặc HTTP chặn (blocking) ngay trên luồng event loop làm đóng băng hàng nghìn khách khác.</li>
<li><strong>Cấm Java Serialization cho dữ liệu ngoài trong quy ước review PR:</strong> sau công bố năm 2015 của Frohoff và Lawrence về chuỗi gadget trên Apache Commons Collections, các đội backend đều cấm <code>ObjectInputStream</code> cho dữ liệu không tin cậy, chuyển sang JSON/Protobuf/định dạng nhị phân có magic + checksum, và nếu bắt buộc bảo trì hệ thống cũ thì ép bộ lọc JEP 290/415 toàn JVM qua cờ <code>-Djdk.serialFilter=...</code>.</li>
<li><strong>Nhìn mọi ranh giới I/O bằng con mắt kẻ tấn công:</strong> (1) Path Traversal (<code>../../etc/passwd</code>) — luôn <code>normalize()</code> rồi kiểm <code>startsWith(thuMucGoc)</code>, cân nhắc chặn cả symlink; (2) Tấn công tràn bộ nhớ TCP bằng dòng không có <code>&#92;n</code> — luôn đặt trần <code>MAX_LINE_BYTES</code> và giới hạn hàng đợi ghi cho từng kết nối để một client cố tình đọc chậm không kéo chết RAM máy chủ; (3) OOM ngoài heap trong Docker — khi triển khai Spring Boot/Netty lên VPS, luôn chừa RAM ngoài <code>-Xmx</code> cho Metaspace, stack luồng và <code>-XX:MaxDirectMemorySize</code>, đồng thời tránh gắn mù quáng cờ <code>-XX:+DisableExplicitGC</code> khi hệ thống dùng nhiều <code>DirectByteBuffer</code>.</li>
<li><strong>Không để ngoại lệ mất tích trong pool hoặc <code>finally</code>:</strong> nhóm làm việc luôn gắn <code>ThreadFactory</code> + <code>afterExecute()</code> (hoặc <code>AsyncUncaughtExceptionHandler</code> của Spring) và bật luật kiểm tĩnh chặn mọi lệnh <code>return</code> trong <code>finally</code> hay <code>Files.lines()</code> quên đóng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>FileChannel.force(false)</code> (<code>fdatasync</code>) trên mọi lệnh ngay trong luồng <code>Selector</code>.</strong> Trong bản học tập Mốc 5, <code>ghiAof()</code> gọi <code>aofChannel.force(false)</code> trực tiếp trên luồng <code>Selector</code> cho từng lệnh thay đổi dữ liệu (còn <code>SAVE</code> mới gọi <code>force(true)</code> một lần trên tệp <code>.tmp</code> và sau <code>aofChannel.truncate(0)</code> để ghi cả metadata kích thước tệp). Ở lưu lượng production thật, ngay cả <code>fdatasync</code> (dù bỏ qua phần metadata không bắt buộc so với <code>force(true)</code>/<code>fsync</code>) vẫn chặn hàng mili-giây chờ đĩa và làm khựng toàn bộ client mạng dùng chung luồng sự kiện duy nhất đó! Các hệ thống thật tách việc đồng bộ đĩa khỏi luồng mạng — chẳng hạn Redis AOF mặc định dùng <code>appendfsync everysec</code> trên luồng nền, còn Kafka mặc định không <code>fsync</code> theo từng message mà dựa vào cơ chế flush page cache của hệ điều hành kết hợp sao chép (replication) sang nhiều broker. Ta sẽ nâng cấp tách ghi đĩa khỏi vòng sự kiện ở các Chương 8–10 về đa luồng.</p></div>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher] Khi review code, thấy một hàm đóng luồng dữ liệu trong <code>finally</code> và ném ra <code>IOException</code> khiến lỗi <code>IllegalArgumentException</code> gốc trong <code>try</code> biến mất. Vì sao lại mất và <code>try-with-resources</code> giải quyết thế nào?</strong><br/>
<em>Trả lời mẫu:</em> Ở <code>try-finally</code> thủ công, ngoại lệ ném ra trong <code>finally</code> sẽ đè và thay thế hoàn toàn ngoại lệ đang chờ ném từ khối <code>try</code>. Với <code>try-with-resources</code>, trình biên dịch giữ lỗi trong <code>try</code> làm ngoại lệ chính và gắn mọi lỗi phát sinh lúc gọi <code>close()</code> vào danh sách kìm nén qua <code>Throwable.addSuppressed()</code>.<br/>
<em>Câu đào sâu "vì sao":</em> Nếu thân <code>try</code> chạy xong êm đẹp nhưng cả hai tài nguyên <code>A</code> và <code>B</code> (khai báo theo thứ tự <code>try (A; B)</code>) đều lỗi lúc <code>close()</code> thì sao? (Tài nguyên đóng ngược thứ tự khai báo: <code>B.close()</code> chạy trước nên ngoại lệ của <code>B</code> trở thành ngoại lệ chính; <code>A.close()</code> chạy sau nên ngoại lệ của <code>A</code> được gắn vào danh sách <code>getSuppressed()</code> của ngoại lệ <code>B</code>.)<br/>
<em>Lỗi hay gặp:</em> Trả lời rằng <code>try-with-resources</code> "bỏ qua" lỗi khi đóng — sai, nó giữ lại đầy đủ và in kèm mục <code>Suppressed:</code> trong stack trace.</li>

<li><strong>[1–2 năm] Dịch vụ ghi đè trực tiếp tệp cấu hình JSON bằng <code>Files.writeString()</code>; hôm Docker gửi <code>SIGKILL</code> giữa chừng thì tệp còn 0 byte khi khởi động lại. Thiết kế lại cách ghi sao cho an toàn khi sập nguồn?</strong><br/>
<em>Trả lời mẫu:</em> Ghi toàn bộ nội dung ra một tệp tạm nằm <em>cùng thư mục/hệ thống tệp</em> với tệp đích, gọi <code>FileChannel.force(true)</code> để đẩy dữ liệu và metadata xuống đĩa thật, rồi tráo tên nguyên tử bằng <code>Files.move(tmp, dich, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)</code> — đồng thời gắn mã kiểm tra như CRC32 để phát hiện hỏng lúc đọc lại.<br/>
<em>Câu đào sâu "vì sao":</em> Vì sao tệp tạm bắt buộc phải nằm cùng phân vùng/thư mục với tệp đích? (Vì <code>ATOMIC_MOVE</code> là thao tác đổi con trỏ tên tệp nguyên tử ngay trong cùng filesystem; nếu khác mount point thì hệ điều hành không đổi tên nguyên tử được và ném <code>AtomicMoveNotSupportedException</code>.)<br/>
<em>Lỗi hay gặp:</em> Chỉ gọi <code>BufferedOutputStream.flush()</code> rồi tưởng dữ liệu đã nằm an toàn trên ổ cứng — <code>flush()</code> mới đẩy byte từ RAM của JVM sang page cache của hệ điều hành, chưa hề ghi xuống đĩa vật lý.</li>

<li><strong>[1–2 năm] Máy chủ TCP NIO tự viết chạy đúng 100% trên localhost, nhưng lên production gặp khách mạng 4G thì thỉnh thoảng lệnh bị đứt làm đôi hoặc hai lệnh dính thành một. Giải thích nguyên nhân và cách sửa tận gốc.</strong><br/>
<em>Trả lời mẫu:</em> TCP là luồng byte liên tục không có khái niệm ranh giới gói tin; hệ điều hành và thiết bị mạng tự do cắt nhỏ (half-packet) hoặc gộp chung (sticky-packet). Server phải định nghĩa giao thức cắt khung rõ ràng (dấu phân cách <code>&#92;n</code> hoặc 4 byte độ dài ở đầu), gom byte thô theo từng kết nối trước khi giải mã UTF-8, và luôn dùng <code>ByteBuffer.compact()</code> — tuyệt đối không dùng <code>clear()</code> — để giữ nguyên phần byte dư chưa đọc xong.<br/>
<em>Câu đào sâu "vì sao":</em> Vì sao phải gom ở mức <em>byte</em> thay vì đổi ngay từng lần <code>read()</code> sang <code>String</code> rồi nối chuỗi? (Vì một ký tự UTF-8 nhiều byte như tiếng Việt <code>"ườ"</code> có thể bị cắt đúng giữa chừng sang hai gói TCP khác nhau; giải mã sớm từng nửa sẽ biến thành ký tự lỗi <code>U+FFFD</code>.)<br/>
<em>Lỗi hay gặp:</em> Tăng cỡ <code>ByteBuffer</code> lên 64 KB và tưởng sẽ hết half-packet — cỡ bộ đệm không hề tạo ra ranh giới thông điệp trong TCP.</li>

<li><strong>[3–4 năm] Một dịch vụ Java 21 dùng NIO/Netty chạy trong container Docker giới hạn 768 MB với <code>-Xmx512m</code>. Heap luôn dưới 250 MB nhưng dịch vụ vẫn nổ <code>OutOfMemoryError: Direct buffer memory</code> hoặc bị kernel OOMKilled (mã 137). Bạn chẩn đoán và xử lý từng bước ra sao?</strong><br/>
<em>Trả lời mẫu:</em> <code>DirectByteBuffer</code> cấp phát bộ nhớ native nằm ngoài Java Heap. Bước 1: kiểm tra <code>BufferPoolMXBean</code> (mục <code>direct</code>: số lượng và <code>memoryUsed</code>) cùng NMT (Native Memory Tracking) để xác nhận bộ nhớ ngoài heap đang phình. Bước 2: kiểm xem có rò rỉ tham chiếu direct buffer (ví dụ hàng đợi gửi không giới hạn cho client đọc chậm) hoặc có gắn cờ <code>-XX:+DisableExplicitGC</code> làm chặn <code>Bits.reserveMemory()</code> gọi <code>System.gc()</code> hay không. Bước 3: đặt rõ <code>-XX:MaxDirectMemorySize</code> vừa khung container, tái dùng buffer và giới hạn hàng đợi + áp dụng backpressure <code>OP_WRITE</code>.<br/>
<em>Câu đào sâu "vì sao":</em> Cờ <code>-XX:+DisableExplicitGC</code> liên quan gì tới lỗi hết Direct Memory? (Khi Direct Memory chạm trần, <code>Bits.reserveMemory()</code> trong JDK chủ động gọi <code>System.gc()</code> để kích hoạt bộ xử lý tham chiếu và <code>Cleaner</code> giải phóng RAM native của các <code>DirectByteBuffer</code> đã hết người dùng; tắt explicit GC làm mất luôn phao cứu sinh này.)<br/>
<em>Lỗi hay gặp:</em> Thấy OOM liền tăng <code>-Xmx</code> lên 640 MB trong cùng container 768 MB — làm vậy càng bóp nghẹt phần trống ngoài heap và khiến Linux OOM Killer (mã 137) giết container nhanh hơn nữa!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đủ năm chương trình Java và tệp Node.js trong <code>chay/jvc-5-4-lab/</code> trên máy bạn với JDK 21 (<code>01-phieu1-ngoai-le.java</code> tới <code>05-ctcache-moc5.java</code>, chạy thêm <code>03-phieu3-nio-buffer.java</code> kèm cờ <code>-Xmx64m -XX:MaxDirectMemorySize=4m oom</code>, và <code>06-node-tcp-framing.js</code>).</li>
<li>Mở <code>02-phieu2-io-baomat.java</code>, thử bỏ đoạn <code>!*</code> ở cuối chuỗi bộ lọc JEP 290 rồi chạy lại — quan sát điều gì xảy ra với <code>LenhGiaMao</code> và giải thích vì sao danh sách cho phép (allowlist) thiếu luật từ chối mặc định lại mở toang lỗ hổng.</li>
<li>Trong <code>05-ctcache-moc5.java</code>, thử cho client gửi một dòng dài 5.000 byte không có <code>&#92;n</code> rồi kiểm tra máy chủ trả về <code>ERR khung lenh vuot tran 4096 byte</code> trong khi một client thứ hai vẫn gọi <code>PING</code> nhận <code>PONG</code> bình thường.</li>
<li>Ghi lại số đo của chính máy bạn cho <code>03-phieu3-nio-buffer.java</code> (16 MB <code>BufferedStream</code> so với <code>transferTo</code>) và hoàn thiện tài liệu Mốc 5 tại <code>docs/giao-thuc-va-luu-dia.md</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn phiếu sự cố chạy đúng kết quả kiểm chứng (kể cả cô lập TCP RST thật ở Phiếu 4c), bài thử khởi động lại và cửa sổ crash trong <code>05-ctcache-moc5.java</code> khôi phục trọn vẹn khoá từ <code>.ctdb</code> và <code>.aof</code> mà không cộng trùng <code>INCRBY</code> đồng thời chặn bản sao lật 1 bit bằng <code>LoiToanVenDuLieuException</code>, và bộ đếm <code>OP_WRITE</code> ghi nhận đủ cả bật lẫn tắt (<code>&gt;= 1</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Suppressed exception (ngoại lệ bị kìm)</span><span class="v">Ngoại lệ phụ phát sinh lúc đóng tài nguyên trong <code>try-with-resources</code>, được gắn kèm vào ngoại lệ chính thay vì đè mất nó.</span></div>
<div class="kv"><span class="k">Path Traversal (nhảy thư mục)</span><span class="v">Kiểu tấn công chèn <code>../</code> vào tên tệp để thoát ra khỏi thư mục cho phép; chặn bằng <code>normalize()</code> và kiểm <code>startsWith(goc)</code>.</span></div>
<div class="kv"><span class="k">ObjectInputFilter (bộ lọc giải tuần tự hoá)</span><span class="v">Cơ chế JEP 290/415 kiểm tra lớp, độ sâu và kích thước luồng Java Serialization trước khi cho phép dựng đối tượng.</span></div>
<div class="kv"><span class="k">ByteBuffer.compact() (dồn bộ đệm)</span><span class="v">Trượt các byte chưa đọc nằm giữa <code>position</code> và <code>limit</code> về vị trí 0 để nhận thêm dữ liệu mạng mà không mất phần đuôi.</span></div>
<div class="kv"><span class="k">Direct memory OOM (tràn bộ nhớ trực tiếp)</span><span class="v">Lỗi <code>OutOfMemoryError</code> ngoài Java Heap khi tổng <code>DirectByteBuffer</code> vượt trần <code>-XX:MaxDirectMemorySize</code> dù Heap còn trống.</span></div>
<div class="kv"><span class="k">TCP framing (cắt khung gói TCP)</span><span class="v">Quy ước tách luồng byte TCP liên tục thành từng thông điệp riêng bằng dấu xuống dòng hoặc tiền tố độ dài để xử lý half-packet và sticky-packet.</span></div>
<div class="kv"><span class="k">OP_WRITE backpressure (áp suất ngược khi ghi)</span><span class="v">Chỉ bật <code>SelectionKey.OP_WRITE</code> khi lượt ghi không chặn còn sót byte và tắt ngay lúc hàng đợi gửi cạn để tránh đốt 100% CPU.</span></div>
<div class="kv"><span class="k">Atomic snapshot + AOF (ảnh chụp nguyên tử + nhật ký ghi nối)</span><span class="v">Kết hợp tệp tạm + <code>force(true)</code> + <code>ATOMIC_MOVE</code> có CRC32 với tệp AOF để dữ liệu sống sót toàn vẹn qua mọi lần khởi động lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tuyệt đối không <code>return</code> hay ném lỗi đè trong <code>finally</code>, ưu tiên <code>try-with-resources</code> để bảo toàn ngoại lệ bị kìm, và luôn kiểm <code>Future</code> hoặc ghi đè <code>afterExecute()</code> để <code>submit()</code> không nuốt lỗi trong im lặng.</li>
<li>Luôn đóng lớp Decorator ngoài cùng (đặc biệt với <code>GZIPOutputStream</code>), chặn Path Traversal bằng <code>normalize()</code> + <code>startsWith()</code>, dùng giải mã UTF-8 nghiêm ngặt khi dữ liệu không được phép hỏng âm thầm, và cấm Java Serialization không có bộ lọc.</li>
<li>Dùng <code>ByteBuffer.compact()</code> (không dùng <code>clear()</code>) để giữ phần đuôi gói TCP chưa đọc hết, giám sát bộ nhớ ngoài heap qua <code>BufferPoolMXBean</code>, và luôn đặt <code>FileChannel.transferTo()</code> trong vòng lặp <code>while</code>.</li>
<li>Vòng lặp <code>Selector</code> lành mạnh phải giữ đúng ba luật: gọi <code>it.remove()</code> để khóa cũ không gây <code>accept() == null</code>/NPE, chỉ bật <code>OP_WRITE</code> khi có áp suất ngược thật để tránh đốt 100% CPU, và cô lập <code>IOException</code>/<code>CancelledKeyException</code> theo từng kết nối để một client hỏng không kéo sập cả server.</li>
<li>Với Mốc dự án 5, CTCache đã hội tụ đủ Chương 5 thành máy chủ TCP NIO thật có cắt khung UTF-8, snapshot nguyên tử CRC32, nhật ký AOF và sao lưu zero-copy — sẵn sàng làm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-5-quiz">Bài kiểm tra Chương 5</a> rồi sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Chương 6</a>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Throwable</span><span class="lc-sub">Đặc tả chính thức của <code>addSuppressed</code>, <code>getSuppressed</code>, <code>initCause</code> và <code>fillInStackTrace</code>.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ObjectInputFilter (JEP 290 &amp; 415)</span><span class="lc-sub">Cú pháp mẫu lọc (<code>maxdepth</code>, <code>maxbytes</code>, allowlist + <code>!*</code>) và factory bộ lọc theo ngữ cảnh.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.ByteBuffer</span><span class="lc-sub">Quy tắc chuyển trạng thái chính xác của <code>flip()</code>, <code>compact()</code>, <code>clear()</code> và bộ đệm heap so với direct.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.Selector</span><span class="lc-sub">Vòng đời <code>SelectionKey</code>, lý do phải tự gọi <code>remove()</code> trên tập khóa đã chọn và quy tắc an toàn luồng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/FileChannel.html" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.nio.channels.FileChannel</span><span class="lc-sub">Ngữ nghĩa của <code>force(boolean metaData)</code> và lý do <code>transferTo()</code> có thể chuyển ít hơn số byte yêu cầu.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Chapter 5 quiz|||5.5 — Kiểm tra Chương 5",
      slug: "jvc-5-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về bẫy finally và try-with-resources, ngoại lệ mất tích trong thread pool, Decorator GZIPOutputStream và buffering, giải mã UTF-8 và Path Traversal, Java Serialization với JEP 290, ByteBuffer compact, DirectByteBuffer OOM và vòng lặp Selector, mỗi câu kèm chương trình chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Quiz</span>
<h2>Eight questions: can you predict what exceptions, I/O streams, filters and NIO loops really do?</h2>
<p class="lead">Chapter 5 unpacked what happens at the boundary between your Java code, the JVM and the OS kernel: exception internals and silent loss in thread pools, classic I/O decorators, UTF-8 decoding, Path Traversal, Java serialization with JEP 290/415 filters, and NIO ByteBuffer, off-heap direct memory and Selector event loops. These eight situation questions follow the lesson order (5.1 to 5.3, plus lab 5.4): read the code or output, pick your answer, then check the explanation. Every question is backed by a real JDK 21 program and output in the course folder so you can run it yourself.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why mutating a local variable in <code>finally</code> does not change a pending <code>return</code>, why <code>return</code> inside <code>finally</code> swallows exceptions, and why <code>try-with-resources</code> closes resources in reverse order and attaches secondary failures via <code>getSuppressed()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a>).</li>
<li>I know why <code>ExecutorService.submit()</code> hides exceptions inside <code>FutureTask</code> (skipping <code>UncaughtExceptionHandler</code>), why <code>execute()</code> lets them reach <code>UEH</code>, and why an uncaught exception silently kills a <code>ScheduledExecutorService</code> task (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
<li>I understand why calling only <code>flush()</code> on default <code>GZIPOutputStream</code> (<code>syncFlush=false</code>) does not flush compressed data nor write the CRC32+ISIZE trailer (leaving only a 10-byte header), why even <code>syncFlush=true</code> still lacks the trailer until <code>finish()</code>/<code>close()</code>, and how <code>BufferedInputStream</code> cuts underlying <code>read()</code> calls from hundreds of thousands to dozens (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a>).</li>
<li>I can tell <code>new String(bytes, UTF_8)</code> (silent <code>U+FFFD</code> replacement) apart from <code>Files.readString(path, UTF_8)</code> (strict <code>MalformedInputException</code>), explain why <code>Path.normalize().startsWith(base)</code> blocks sibling-directory Path Traversal that fools <code>String.startsWith</code>, and know why existing paths still need <code>toRealPath()</code> on both sides to defeat symlinks (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
<li>I know why Java deserialization skips constructors on normal classes (turning <code>transient</code> fields to <code>null</code>), enforces the canonical constructor on <code>record</code> types, executes gadget <code>readObject()</code> before any cast fails, and how a JEP 290/415 allowlist (<code>!*</code>) blocks untrusted classes beforehand (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a>).</li>
<li>I can trace <code>ByteBuffer</code> <code>flip()</code>/<code>clear()</code>/<code>compact()</code> on sticky and half TCP packets, diagnose off-heap <code>DirectByteBuffer</code> OOM (<code>-XX:MaxDirectMemorySize</code> and <code>-XX:+DisableExplicitGC</code>), and avoid the three classic <code>Selector</code> traps (<code>it.remove()</code>, armed <code>OP_WRITE</code>, and per-key <code>IOException</code> isolation) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
</ul>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson named in the explanation of every missed question, run the program in <code>chay/jvc-5-5-quiz/</code>, and inspect the output line by line.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a></td><td><code>finally</code> local return slot, swallowing exceptions, and <code>try-with-resources</code> reverse close with <code>suppressed</code></td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a></td><td><code>ExecutorService.submit()</code> vs <code>execute()</code>, <code>UncaughtExceptionHandler</code>, and silent stop in <code>ScheduledExecutorService</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>Decorator <code>GZIPOutputStream.flush()</code> (<code>syncFlush=false</code> vs <code>true</code>) vs <code>close()</code> and <code>BufferedInputStream</code> 8 KB read reduction</td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>UTF-8 decoding (<code>new String</code> <code>U+FFFD</code> vs <code>Files.readString</code>) and Path Traversal (<code>String.startsWith</code> vs <code>Path.startsWith</code> + <code>toRealPath()</code>)</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>Java Serialization (<code>AC ED 00 05</code>), normal class vs <code>record</code>, gadget <code>readObject()</code> order, and JEP 290 allowlist</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a></td><td><code>ByteBuffer</code> state machine: forgetting <code>flip()</code>, and <code>clear()</code> vs <code>compact()</code> on sticky/half TCP packets</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a></td><td>Off-heap <code>DirectByteBuffer</code> OOM (<code>-XX:MaxDirectMemorySize</code>, <code>BufferPoolMXBean</code>, <code>Cleaner</code>), <code>Bits.reserveMemory</code> and <code>-XX:+DisableExplicitGC</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">5.4</a></td><td><code>Selector</code> event loop: forgetting <code>it.remove()</code>, empty <code>OP_WRITE</code> 100% CPU spin, and isolating TCP RST</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: mistaking <code>OP_WRITE</code> for "I have bytes to send" instead of "the kernel send buffer has free space".</strong> In question 8, registering <code>OP_READ | OP_WRITE</code> on an idle socket looks harmless, yet 100 calls to <code>select(50)</code> return in less than a millisecond instead of waiting ~5 seconds — pegging one CPU core at 100% because an empty OS send buffer is almost always writable. Leaving an old key behind by forgetting <code>it.remove()</code> on <code>selectedKeys()</code> is a separate bug: a stale key in <code>selectedKeys()</code> does NOT cause <code>select()</code> to return early (so it does not spin CPU by itself), but whenever <code>select()</code> wakes up for another event or timeout, your loop re-runs <code>isAcceptable()</code> with <code>accept() == null</code> (throwing <code>NullPointerException</code> if unchecked) or re-processes an old key. How to avoid both: always call <code>it.remove()</code> before handling each key, turn on <code>OP_WRITE</code> ONLY when a non-blocking <code>channel.write()</code> leaves remaining bytes in that connection's send queue, clear <code>OP_WRITE</code> the moment the queue empties, and wrap per-key I/O in <code>try/catch (IOException | CancelledKeyException)</code> (while also closing the key when <code>read() &lt; 0</code>).</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 5.1</span><span class="lz-t">Exceptions in depth</span><span class="lz-d">Stack trace cost, fast throw, <code>finally</code> traps, <code>suppressed</code> in TWR, OOM/SOE variants, lost exceptions in thread pools.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.2</span><span class="lz-t">Classic I/O &amp; serialization</span><span class="lz-d">Decorator stack, 8 KB buffering, UTF-8 default (JEP 400), NIO.2 <code>Path</code>/<code>Files</code>, gadget chains, JEP 290/415 filters.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.3</span><span class="lz-t">NIO, buffers &amp; Selector</span><span class="lz-d"><code>ByteBuffer</code> pointers, off-heap direct memory, <code>FileChannel</code>/<code>mmap</code>/<code>transferTo</code>, non-blocking <code>Selector</code>, Virtual Threads.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.4</span><span class="lz-t">Lab and milestone 5</span><span class="lz-d">Four KiotSync incident tickets plus CTCache TCP NIO server with framing, <code>OP_WRITE</code> backpressure, atomic snapshot and AOF.</span></div>
</div>
<div class="callout warn">
<p><strong>Beyond the 8 questions — other core Chapter 5 topics to review:</strong></p>
<ul>
<li><strong>Stack trace cost &amp; <code>-XX:+OmitStackTraceInFastThrow</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>):</strong> constructing an exception walks the call stack inside <code>fillInStackTrace()</code>, so using exceptions for control flow hurts throughput. In hot code, C2 JIT's <code>OmitStackTraceInFastThrow</code> (enabled by default) starts reusing a pre-allocated implicit exception (NPE, <code>ArrayIndexOutOfBoundsException</code>, <code>ClassCastException</code>, <code>ArithmeticException</code>) with an empty stack trace — check earlier logs or disable with <code>-XX:-OmitStackTraceInFastThrow</code> while debugging.</li>
<li><strong><code>StackOverflowError</code> vs <code>OutOfMemoryError</code> variants (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>):</strong> SOE exhausts a single thread's call stack (<code>-Xss</code>, usually unbounded recursion), whereas OOM points to distinct regions — <code>Java heap space</code>, <code>GC overhead limit exceeded</code>, <code>Metaspace</code>, <code>Direct buffer memory</code> (question 7), or <code>unable to create native thread</code> — each needing a different fix.</li>
<li><strong><code>FileChannel</code>, <code>mmap</code> &amp; <code>transferTo()</code> zero-copy (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>):</strong> <code>FileChannel.transferTo()</code> lets the OS move bytes from page cache straight to a socket (<code>sendfile</code>) without copying through Java heap, while <code>FileChannel.map()</code> maps file pages directly into virtual memory (fast random access, though unmapping is tied to GC/Cleaner and truncating a mapped file can trigger <code>SIGBUS</code>).</li>
<li><strong>Virtual Threads (JEP 444, JDK 21) vs NIO <code>Selector</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>):</strong> blocking I/O on a Virtual Thread unmounts from its carrier thread automatically, so most business services can keep simple blocking code instead of hand-rolling <code>Selector</code> loops (while frameworks like Netty still use NIO underneath); on JDK 21 avoid blocking I/O inside <code>synchronized</code> to prevent carrier-thread pinning (fixed in JDK 24, JEP 491).</li>
</ul>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in this quiz tests the same engineering instinct: <strong>where do bytes and failures actually travel across your Java code, the JVM runtime, and the OS kernel — and where can they silently vanish or bypass your checks?</strong> An exception disappears inside <code>finally { return ... }</code> or inside <code>FutureTask</code>; a compressed stream holds back data and skips its trailer if you only <code>flush()</code>; invalid UTF-8 hides behind <code>U+FFFD</code> and sibling paths or symlinks slip past naive prefix checks; untrusted serialization runs <code>readObject()</code> before your cast; <code>ByteBuffer.clear()</code> drops unread TCP tails; <code>DirectByteBuffer</code> exhausts off-heap RAM while Java Heap looks empty; and a <code>Selector</code> spins CPU when <code>OP_WRITE</code> stays armed.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Java code &amp; Decorators</span><span class="lz-v"><code>finally</code>, <code>try-with-resources</code>, <code>GZIPOutputStream</code>, <code>Files.readString</code>, <code>Path.normalize()</code> + <code>toRealPath()</code></span></div>
<div class="lz-layer"><span class="lz-k">JVM runtime &amp; Security</span><span class="lz-v"><code>FutureTask</code> vs <code>UEH</code>, <code>ScheduledExecutorService</code>, <code>record</code> canonical constructor, JEP 290/415 <code>ObjectInputFilter</code></span></div>
<div class="lz-layer"><span class="lz-k">Buffer &amp; Off-heap RAM</span><span class="lz-v"><code>ByteBuffer</code> <code>flip()</code>/<code>compact()</code>, <code>DirectByteBuffer</code>, <code>Bits.reserveMemory</code> + <code>Cleaner</code> outside <code>-Xmx</code></span></div>
<div class="lz-layer"><span class="lz-k">OS kernel &amp; Sockets</span><span class="lz-v">Buffering syscalls, <code>FileChannel.transferTo</code>, <code>Selector</code> (<code>kqueue</code>/<code>epoll</code>) <code>OP_READ</code>/<code>OP_WRITE</code>, TCP RST</span></div>
</div>
<p>Below are the source code and real outputs of all eight questions, in order from 1 to 8 (every program lives in <code>chay/jvc-5-5-quiz/</code>; re-run everything with <code>sh chay/jvc-5-5-quiz/chay.sh</code>). Programs 1 to 6 and 8 run with single-file launch (<code>java Name.java</code>); question 7 has two runs under <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> (the second compares without vs with <code>-XX:+DisableExplicitGC</code>); question 8 opens a local loopback server on <code>127.0.0.1:18878</code> and closes it before exit. All outputs were copied verbatim from real runs on the author machine (JDK 21.0.9, macOS arm64, 10 cores — timing and memory figures like <code>0.49 ms</code> in question 8 or <code>4 MB / 64 MB</code> in question 7 will differ slightly on your machine, while the behaviour stays identical).</p>
<p><strong>Question 1</strong> — <code>finally</code> return-slot, exception swallowing, and <code>try-with-resources</code> reverse close order. Command: <code>java chay/jvc-5-5-quiz/01-finally-twr.java</code></p>
<pre><code class="language-java">import java.io.IOException;

class Cau01FinallyTwr {
    static int tinhPhi() {
        int phi = 100;
        try {
            return phi;
        } finally {
            phi = 250;
        }
    }

    static String luuHoaDon() {
        try {
            throw new IllegalArgumentException("so-tien-am");
        } finally {
            return "OK_TAM";
        }
    }

    static class Kenh implements AutoCloseable {
        final String ten;
        Kenh(String ten) { this.ten = ten; }

        @Override
        public void close() throws IOException {
            throw new IOException("loi-dong-" + ten);
        }
    }

    public static void main(String[] args) {
        System.out.println("1. tinhPhi()   = " + tinhPhi());
        System.out.println("2. luuHoaDon() = " + luuHoaDon());
        try (Kenh k1 = new Kenh("K1"); Kenh k2 = new Kenh("K2")) {
            System.out.println("3. than try    = thanh-cong");
        } catch (IOException e) {
            System.out.println("3. loi chinh   = " + e.getMessage());
            Throwable[] sup = e.getSuppressed();
            System.out.println("3. suppressed  = " + sup.length
                    + (sup.length &gt; 0 ? " (" + sup[0].getMessage() + ")" : ""));
        }
    }
}</code></pre>
<div class="out">1. tinhPhi()   = 100
2. luuHoaDon() = OK_TAM
3. than try    = thanh-cong
3. loi chinh   = loi-dong-K2
3. suppressed  = 1 (loi-dong-K1)</div>
<p>Notice that <code>k2</code> closes before <code>k1</code>, so <code>loi-dong-K2</code> escapes as the primary exception while <code>loi-dong-K1</code> is preserved in <code>getSuppressed()</code>.</p>
<p><strong>Question 2</strong> — <code>ExecutorService.submit()</code> vs <code>execute()</code>, <code>UncaughtExceptionHandler</code>, and <code>ScheduledExecutorService</code> stopping silently. Command: <code>java chay/jvc-5-5-quiz/02-pool-exception.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class Cau02PoolException {
    public static void main(String[] args) throws Exception {
        List&lt;String&gt; batBoiUeh = new CopyOnWriteArrayList&lt;&gt;();
        CountDownLatch uehXong = new CountDownLatch(1);
        ThreadFactory tf = r -&gt; {
            Thread t = new Thread(r, "worker-quiz");
            t.setUncaughtExceptionHandler((th, ex) -&gt; {
                batBoiUeh.add(ex.getClass().getSimpleName() + ":" + ex.getMessage());
                uehXong.countDown();
            });
            return t;
        };

        ExecutorService pool = Executors.newSingleThreadExecutor(tf);
        Future&lt;?&gt; f = pool.submit(() -&gt; {
            throw new IllegalStateException("loi-submit");
        });
        pool.execute(() -&gt; {
            throw new IllegalStateException("loi-execute");
        });
        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
        uehXong.await(1, TimeUnit.SECONDS);

        System.out.println("1. UEH nhan duoc (" + batBoiUeh.size() + "): " + batBoiUeh);
        try {
            f.get();
        } catch (Exception e) {
            System.out.println("2. f.get() nem   : " + e.getClass().getSimpleName()
                    + " (cause=" + e.getCause().getClass().getSimpleName()
                    + ":" + e.getCause().getMessage() + ")");
        }

        ScheduledExecutorService lich = Executors.newSingleThreadScheduledExecutor();
        AtomicInteger soLan = new AtomicInteger();
        lich.scheduleAtFixedRate(() -&gt; {
            int lan = soLan.incrementAndGet();
            if (lan == 2) throw new RuntimeException("loi-lan-2");
        }, 0, 20, TimeUnit.MILLISECONDS);
        Thread.sleep(160);
        lich.shutdownNow();
        System.out.println("3. lich da chay  : " + soLan.get() + " lan");
    }
}</code></pre>
<div class="out">1. UEH nhan duoc (1): [IllegalStateException:loi-execute]
2. f.get() nem   : ExecutionException (cause=IllegalStateException:loi-submit)
3. lich da chay  : 2 lan</div>
<p><code>submit()</code> traps failures inside <code>FutureTask</code> until someone calls <code>get()</code>, while an uncaught exception in <code>scheduleAtFixedRate</code> cancels every future run silently.</p>
<p><strong>Question 3</strong> — <code>GZIPOutputStream.flush()</code> (<code>syncFlush=false</code> vs <code>syncFlush=true</code>) without <code>close()</code>, plus counting underlying <code>read()</code> calls with and without <code>BufferedInputStream</code>. Command: <code>java chay/jvc-5-5-quiz/03-decorator-gzip.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

class Cau03DecoratorGzip {
    static class DemReadStream extends FilterInputStream {
        int soLanGoi = 0;
        DemReadStream(InputStream in) { super(in); }

        @Override
        public int read() throws IOException {
            soLanGoi++;
            return super.read();
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            soLanGoi++;
            return super.read(b, off, len);
        }
    }

    public static void main(String[] args) throws Exception {
        String payload = "don-hang-ctcache-2026";

        // 1a. Default GZIPOutputStream (syncFlush=false): only flush()
        ByteArrayOutputStream raw = new ByteArrayOutputStream();
        GZIPOutputStream gz = new GZIPOutputStream(raw);
        BufferedWriter w = new BufferedWriter(new OutputStreamWriter(gz, StandardCharsets.UTF_8));
        w.write(payload);
        w.flush();
        byte[] chuaDong = raw.toByteArray();
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(chuaDong))) {
            System.out.println("1a. flush (syncFlush=false, " + chuaDong.length + " B) -&gt; "
                    + new String(in.readAllBytes(), StandardCharsets.UTF_8));
        } catch (IOException e) {
            System.out.println("1a. flush (syncFlush=false, " + chuaDong.length + " B) -&gt; "
                    + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        // 1b. GZIPOutputStream(rawSync, true) (syncFlush=true): compressed bytes flush, trailer still missing
        ByteArrayOutputStream rawSync = new ByteArrayOutputStream();
        GZIPOutputStream gzSync = new GZIPOutputStream(rawSync, true);
        BufferedWriter wSync = new BufferedWriter(new OutputStreamWriter(gzSync, StandardCharsets.UTF_8));
        wSync.write(payload);
        wSync.flush();
        byte[] chuaDongSync = rawSync.toByteArray();
        String docTungPhan = "";
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(chuaDongSync))) {
            byte[] buf = new byte[payload.length()];
            int daDoc = in.readNBytes(buf, 0, buf.length);
            docTungPhan = new String(buf, 0, daDoc, StandardCharsets.UTF_8);
            in.readAllBytes(); // reading to EOF still fails: CRC32+ISIZE trailer is missing
        } catch (IOException e) {
            System.out.println("1b. flush (syncFlush=true,  " + chuaDongSync.length + " B) -&gt; doc duoc=&#92;""
                    + docTungPhan + "&#92;", nhung doc het -&gt; " + e.getClass().getSimpleName());
        }
        wSync.close();

        // 2. Close cleanly to flush the final block and write the GZIP trailer (CRC32 + ISIZE)
        w.close();
        byte[] daDong = raw.toByteArray();
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(daDong))) {
            System.out.println("2. sau close (" + daDong.length + " B) -&gt; doc duoc: "
                    + new String(in.readAllBytes(), StandardCharsets.UTF_8));
        }

        // 3. Count underlying read() calls over 256 KB
        byte[] duLieu = new byte[256 * 1024];
        DemReadStream khongDem = new DemReadStream(new ByteArrayInputStream(duLieu));
        while (khongDem.read() != -1) {}

        DemReadStream goc = new DemReadStream(new ByteArrayInputStream(duLieu));
        try (BufferedInputStream coDem = new BufferedInputStream(goc)) {
            while (coDem.read() != -1) {}
        }
        System.out.println("3. read() khong dem = " + khongDem.soLanGoi
                + " | co BufferedInputStream(8KB) = " + goc.soLanGoi);
    }
}</code></pre>
<div class="out">1a. flush (syncFlush=false, 10 B) -&gt; EOFException: Unexpected end of ZLIB input stream
1b. flush (syncFlush=true,  37 B) -&gt; doc duoc="don-hang-ctcache-2026", nhung doc het -&gt; EOFException
2. sau close (41 B) -&gt; doc duoc: don-hang-ctcache-2026
3. read() khong dem = 262145 | co BufferedInputStream(8KB) = 33</div>
<p>With default <code>syncFlush=false</code>, <code>flush()</code> neither pushes compressed data out of <code>Deflater</code> (leaving only the 10-byte GZIP header) nor writes the CRC32+ISIZE trailer. With <code>new GZIPOutputStream(rawSync, true)</code>, compressed bytes do come out (37 B, enough to decode the payload), yet reading to EOF still throws <code>EOFException</code> because the 8-byte trailer is missing — only <code>finish()</code> or <code>close()</code> flushes the final compressed block and writes the trailer (41 B). Meanwhile, an 8 KB buffer cuts 262,145 underlying reads down to 33.</p>
<p><strong>Question 4</strong> — Strict vs lenient UTF-8 decoding and sibling-directory Path Traversal. Command: <code>java chay/jvc-5-5-quiz/04-charset-path.java</code></p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

class Cau04CharsetVaPath {
    public static void main(String[] args) throws IOException {
        Path tmp = Files.createTempDirectory("jvc55-q4-");
        try {
            // 1. Byte 0xFF is invalid in UTF-8
            byte[] badUtf8 = new byte[] { 0x41, (byte) 0xFF, 0x42 };
            Path tep = tmp.resolve("bad.txt");
            Files.write(tep, badUtf8);

            String tuNewString = new String(badUtf8, StandardCharsets.UTF_8);
            System.out.printf("1. new String(UTF_8)    -&gt; do dai=%d, codePoint[1]=U+%04X%n",
                    tuNewString.length(), tuNewString.codePointAt(1));
            try {
                String tuFiles = Files.readString(tep, StandardCharsets.UTF_8);
                System.out.println("2. Files.readString     -&gt; " + tuFiles);
            } catch (IOException e) {
                System.out.println("2. Files.readString     -&gt; " + e.getClass().getSimpleName());
            }

            // 2. Path Traversal: sibling directory sharing the same name prefix
            Path goc = tmp.resolve("kho").toAbsolutePath().normalize();
            String inputNguoiDung = "../kho-bi-mat/secret.txt";
            Path dich = goc.resolve(inputNguoiDung).normalize();

            boolean kiemChuoi = dich.toString().startsWith(goc.toString());
            boolean kiemPath = dich.startsWith(goc);
            System.out.println("3. String.startsWith    -&gt; " + kiemChuoi);
            System.out.println("4. Path.startsWith      -&gt; " + kiemPath);
        } finally {
            Files.deleteIfExists(tmp.resolve("bad.txt"));
            Files.deleteIfExists(tmp);
        }
    }
}</code></pre>
<div class="out">1. new String(UTF_8)    -&gt; do dai=3, codePoint[1]=U+FFFD
2. Files.readString     -&gt; MalformedInputException
3. String.startsWith    -&gt; true
4. Path.startsWith      -&gt; false</div>
<p><code>Files.readString</code> fails fast on malformed UTF-8 instead of hiding <code>U+FFFD</code>, and <code>Path.startsWith(Path)</code> checks full directory segments instead of raw string prefixes. <strong>Caveat for production:</strong> <code>Path.normalize().startsWith(base)</code> (requiring <code>base</code> to be absolute and normalized, checked after <code>resolve</code>) is purely lexical — it does NOT block symlinks (and on Windows can still be tripped by 8.3 short names or case differences). For existing files/directories, compare <code>toRealPath()</code> on both sides (<code>target.toRealPath().startsWith(base.toRealPath())</code>); for files not yet created, call <code>toRealPath()</code> on the existing parent directory first, then verify <code>startsWith</code> after resolving.</p>
<p><strong>Question 5</strong> — Java serialization on a normal class vs a <code>record</code>, gadget <code>readObject()</code> before casting, and a JEP 290 allowlist filter. Command: <code>java chay/jvc-5-5-quiz/05-serialization-filter.java</code></p>
<pre><code class="language-java">import java.io.*;

class Cau05SerializationFilter {
    static int soLanGoiCtor = 0;
    static boolean daChayReadObject = false;

    static class PhienGui implements Serializable {
        private static final long serialVersionUID = 1L;
        final String user;
        transient String token = "MAC-DINH";

        PhienGui(String user) {
            soLanGoiCtor++;
            this.user = user;
        }
    }

    record VeXe(String ma, int gia) implements Serializable {
        VeXe {
            if (gia &lt; 0) throw new IllegalArgumentException("gia-am");
        }
    }

    static class BayDoc implements Serializable {
        private static final long serialVersionUID = 1L;
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            daChayReadObject = true;
        }
    }

    static byte[] dongGoi(Object o) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(bos)) {
            oos.writeObject(o);
        }
        return bos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        // 1. Normal class: constructor skipped on deserialize, transient becomes null
        byte[] bPhien = dongGoi(new PhienGui("cuong"));
        System.out.printf("0. magic bytes         = %02X %02X %02X %02X%n",
                bPhien[0] &amp; 0xFF, bPhien[1] &amp; 0xFF, bPhien[2] &amp; 0xFF, bPhien[3] &amp; 0xFF);
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bPhien))) {
            PhienGui doc = (PhienGui) ois.readObject();
            System.out.println("1. PhienGui deserialize: ctorCount=" + soLanGoiCtor + ", token=" + doc.token);
        }

        // 2. record: patch gia bytes from 50 (0x00000032) to -1 (0xFFFFFFFF)
        byte[] bVe = dongGoi(new VeXe("V1", 50));
        for (int i = 0; i &lt;= bVe.length - 4; i++) {
            if (bVe[i] == 0 &amp;&amp; bVe[i + 1] == 0 &amp;&amp; bVe[i + 2] == 0 &amp;&amp; bVe[i + 3] == 50) {
                bVe[i] = bVe[i + 1] = bVe[i + 2] = bVe[i + 3] = (byte) 0xFF;
                break;
            }
        }
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bVe))) {
            System.out.println("2. VeXe record         : " + ois.readObject());
        } catch (Exception e) {
            System.out.println("2. VeXe record         : " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // 3. Rogue class without filter vs with JEP 290 allowlist filter
        byte[] bBay = dongGoi(new BayDoc());
        daChayReadObject = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bBay))) {
            PhienGui p = (PhienGui) ois.readObject();
            System.out.println(p);
        } catch (Exception e) {
            System.out.println("3. khong bo loc        : " + e.getClass().getSimpleName()
                    + ", daChayReadObject=" + daChayReadObject);
        }

        daChayReadObject = false;
        ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(
                "Cau05SerializationFilter&#36;PhienGui;!*");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bBay))) {
            ois.setObjectInputFilter(boLoc);
            PhienGui p = (PhienGui) ois.readObject();
            System.out.println(p);
        } catch (Exception e) {
            System.out.println("4. co bo loc JEP 290   : " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + "), daChayReadObject=" + daChayReadObject);
        }
    }
}</code></pre>
<div class="out">0. magic bytes         = AC ED 00 05
1. PhienGui deserialize: ctorCount=1, token=null
2. VeXe record         : InvalidObjectException (gia-am)
3. khong bo loc        : ClassCastException, daChayReadObject=true
4. co bo loc JEP 290   : InvalidClassException (filter status: REJECTED), daChayReadObject=false</div>
<p>A Java cast happens too late — only an allowlist filter ending in <code>!*</code> stops untrusted classes before <code>readObject()</code> runs. <em>How the <code>VeXe</code> byte patch works:</em> Java's serialization stream encodes a 32-bit <code>int</code> as 4 big-endian bytes, so <code>gia = 50</code> appears as <code>00 00 00 32</code> (<code>0x00000032</code>); overwriting those 4 bytes with <code>FF FF FF FF</code> turns it into <code>-1</code> (two's complement). Scanning raw bytes like this is fragile (another field or header could match those 4 bytes) and is used here strictly to simulate tampering in a short demo.</p>
<p><strong>Question 6</strong> — <code>ByteBuffer</code> forgetting <code>flip()</code>, and <code>clear()</code> vs <code>compact()</code> on a TCP sticky + half-packet. Command: <code>java chay/jvc-5-5-quiz/06-bytebuffer-compact.java</code></p>
<pre><code class="language-java">import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;

class Cau06ByteBufferCompact {
    static String docHet(ByteBuffer buf) {
        byte[] b = new byte[buf.remaining()];
        buf.get(b);
        return new String(b, StandardCharsets.UTF_8).replace("&#92;n", "&#92;&#92;n");
    }

    public static void main(String[] args) {
        // 1. Forgetting flip() after writing "HI"
        ByteBuffer quenFlip = ByteBuffer.allocate(16);
        quenFlip.put("HI".getBytes(StandardCharsets.UTF_8));
        int rem = quenFlip.remaining();
        byte byteDau = quenFlip.get();
        System.out.println("1. quen flip() -&gt; remaining=" + rem + ", byteDau=" + byteDau);

        // 2. Receive sticky + half packet "PING&#92;nSET k" (10 bytes), read "PING&#92;n" (5 bytes)
        byte[] goi1 = "PING&#92;nSET k".getBytes(StandardCharsets.UTF_8);
        byte[] goi2 = " 1&#92;n".getBytes(StandardCharsets.UTF_8);

        ByteBuffer dungClear = ByteBuffer.allocate(16);
        dungClear.put(goi1).flip();
        byte[] dong1A = new byte[5];
        dungClear.get(dong1A);
        System.out.println("2. sau doc dong 1 -&gt; pos=" + dungClear.position()
                + ", lim=" + dungClear.limit() + ", cap=" + dungClear.capacity());
        dungClear.clear();
        dungClear.put(goi2).flip();
        System.out.println("3. dung clear()   -&gt; &#92;"" + docHet(dungClear) + "&#92;"");

        ByteBuffer dungCompact = ByteBuffer.allocate(16);
        dungCompact.put(goi1).flip();
        byte[] dong1B = new byte[5];
        dungCompact.get(dong1B);
        dungCompact.compact();
        System.out.println("4. sau compact()  -&gt; pos=" + dungCompact.position()
                + ", lim=" + dungCompact.limit() + ", cap=" + dungCompact.capacity());
        dungCompact.put(goi2).flip();
        System.out.println("5. dung compact() -&gt; &#92;"" + docHet(dungCompact) + "&#92;"");
    }
}</code></pre>
<div class="out">1. quen flip() -&gt; remaining=14, byteDau=0
2. sau doc dong 1 -&gt; pos=5, lim=10, cap=16
3. dung clear()   -&gt; " 1&#92;n"
4. sau compact()  -&gt; pos=5, lim=16, cap=16
5. dung compact() -&gt; "SET k 1&#92;n"</div>
<p><code>compact()</code> shifts the 5 unread bytes to indices <code>0..4</code> and sets <code>pos=5, lim=16</code> so the next TCP read seamlessly completes <code>SET k 1</code>.</p>
<p><strong>Question 7</strong> — Off-heap <code>DirectByteBuffer</code> hitting <code>-XX:MaxDirectMemorySize=4m</code> while Java Heap stays almost empty, plus a second run proving <code>-XX:+DisableExplicitGC</code>. Command: <code>java -Xmx64m -XX:MaxDirectMemorySize=4m chay/jvc-5-5-quiz/07-direct-oom.java</code></p>
<p>Three quick terms before reading the code: <strong><code>Cleaner</code></strong> is the JVM mechanism that frees a <code>DirectByteBuffer</code>'s off-heap native memory once its tiny wrapper object on the Java Heap is reclaimed by GC — so if the Java Heap rarely GCs, direct memory is not returned, which is why the JVM invokes <code>System.gc()</code>. <strong><code>BufferPoolMXBean</code></strong> is the built-in JMX monitoring interface exposing live off-heap <code>count</code> and <code>memoryUsed</code> for the <code>"direct"</code> pool, and <strong><code>java.nio.Bits.reserveMemory()</code></strong> is the internal gatekeeper called on every <code>allocateDirect()</code> to enforce <code>-XX:MaxDirectMemorySize</code>.</p>
<pre><code class="language-java">import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;

class Cau07DirectOom {
    static BufferPoolMXBean timDirectPool() {
        for (BufferPoolMXBean b : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("direct".equals(b.getName())) return b;
        }
        throw new IllegalStateException("khong thay direct pool");
    }

    public static void main(String[] args) {
        BufferPoolMXBean direct = timDirectPool();
        ByteBuffer mau = ByteBuffer.allocateDirect(1024);
        System.out.println("1. isDirect=" + mau.isDirect() + ", hasArray=" + mau.hasArray());

        List&lt;ByteBuffer&gt; giu = new ArrayList&lt;&gt;();
        int soKhoi = 0;
        try {
            for (int i = 1; i &lt;= 10; i++) {
                giu.add(ByteBuffer.allocateDirect(1024 * 1024));
                soKhoi = i;
            }
        } catch (OutOfMemoryError e) {
            Runtime rt = Runtime.getRuntime();
            long heapDungMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
            long heapMaxMb = rt.maxMemory() / (1024 * 1024);
            System.out.println("2. cap duoc truoc OOM = " + soKhoi + " MB");
            System.out.println("3. loi                = " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("4. direct pool        = count=" + direct.getCount()
                    + ", memoryUsed=" + direct.getMemoryUsed() + " B");
            System.out.println("5. Java Heap luc OOM  = " + heapDungMb + " MB / " + heapMaxMb + " MB");
        }
    }
}</code></pre>
<div class="out">1. isDirect=true, hasArray=false
2. cap duoc truoc OOM = 3 MB
3. loi                = OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3154944, limit: 4194304)
4. direct pool        = count=5, memoryUsed=3154944 B
5. Java Heap luc OOM  = 4 MB / 64 MB</div>
<p>Java Heap only used 4 MB out of 64 MB because the 3 MB of direct buffers plus the 1 KB sample buffer and ~8 KB from other internal JVM direct buffers (<code>count=5</code>, <code>3,154,944 B</code> total) lived off-heap under <code>-XX:MaxDirectMemorySize</code>.</p>
<p><strong>Question 7b — proving <code>-XX:+DisableExplicitGC</code>:</strong> because <code>07-direct-oom.java</code> keeps every buffer strongly referenced in a <code>List</code>, even <code>System.gc()</code> cannot free them. To see <code>-XX:+DisableExplicitGC</code> in action, <code>07b-direct-disable-gc.java</code> allocates 10×1 MB direct buffers and immediately drops the references, then runs twice under <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> — once normally, once with <code>-XX:+DisableExplicitGC</code>:</p>
<pre><code class="language-java">import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;

class Cau07bDirectDisableGc {
    static BufferPoolMXBean timDirectPool() {
        for (BufferPoolMXBean b : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("direct".equals(b.getName())) return b;
        }
        throw new IllegalStateException("khong thay direct pool");
    }

    public static void main(String[] args) {
        BufferPoolMXBean direct = timDirectPool();
        int capDuoc = 0;
        try {
            for (int i = 1; i &lt;= 10; i++) {
                // Allocate 1 MB direct buffer and DROP the reference immediately (not stored in a List)
                ByteBuffer tam = ByteBuffer.allocateDirect(1024 * 1024);
                tam.put((byte) i);
                capDuoc = i;
            }
            System.out.println("ket qua = thanh cong " + capDuoc + "/10 MB"
                    + " (direct pool cuoi: count=" + direct.getCount()
                    + ", memoryUsed=" + direct.getMemoryUsed() + " B)");
        } catch (OutOfMemoryError e) {
            System.out.println("ket qua = OOM sau " + capDuoc + "/10 MB -&gt; "
                    + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out"># Khong co -XX:+DisableExplicitGC
ket qua = thanh cong 10/10 MB (direct pool cuoi: count=2, memoryUsed=1056768 B)
# Co -XX:+DisableExplicitGC
ket qua = OOM sau 3/10 MB -&gt; OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)</div>
<p>Why? Look at the core flow of <code>java.nio.Bits.reserveMemory()</code> (excerpted from JDK 21.0.9 <code>src.zip</code>, <code>java.base/java/nio/Bits.java</code>): when <code>tryReserveMemory()</code> fails, the JVM triggers <code>System.gc()</code> so <code>Cleaner</code> can reclaim unreachable direct buffers, then retries with exponential backoff sleeps (1, 2, 4, …, 256 ms — <code>MAX_SLEEPS = 9</code>, ~511 ms total) before throwing <code>OutOfMemoryError</code>. Adding <code>-XX:+DisableExplicitGC</code> turns that <code>System.gc()</code> into a no-op:</p>
<pre><code class="language-java">// java.base/java/nio/Bits.java (JDK 21.0.9 src.zip, abridged)
private static final int MAX_SLEEPS = 9; // 1, 2, 4, 8, 16, 32, 64, 128, 256 ms (~0.5 s)

static void reserveMemory(long size, long cap) {
    if (tryReserveMemory(size, cap)) return;
    // ... waitForReferenceProcessing() loop ...
    System.gc(); // trigger VM's Reference processing (no-op under -XX:+DisableExplicitGC)
    long sleepTime = 1;
    int sleeps = 0;
    while (true) {
        if (tryReserveMemory(size, cap)) return;
        if (sleeps &gt;= MAX_SLEEPS) break;
        if (!jlra.waitForReferenceProcessing()) {
            Thread.sleep(sleepTime);
            sleepTime &lt;&lt;= 1;
            sleeps++;
        }
    }
    throw new OutOfMemoryError("Cannot reserve " + size + " bytes of direct buffer memory ...");
}</code></pre>
<p><strong>Question 8</strong> — Three classic <code>Selector</code> traps on <code>127.0.0.1:18878</code>: <strong>8a</strong> forgetting <code>it.remove()</code>, <strong>8b</strong> empty <code>OP_WRITE</code> CPU spin, and <strong>8c</strong> isolating client TCP RST. Command: <code>java chay/jvc-5-5-quiz/08-selector-traps.java</code></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. select()</span><span class="lz-t">Kernel marks ready keys</span><span class="lz-d"><code>Selector</code> only <strong>adds</strong> ready keys into <code>selectedKeys()</code> — it never removes keys from previous rounds.</span></div>
<div class="lz-step"><span class="lz-k">2. it.remove()</span><span class="lz-t">Pop key immediately</span><span class="lz-d">Call <code>it.remove()</code> before handling so a stale key is not re-processed on the next wakeup (8a).</span></div>
<div class="lz-step"><span class="lz-k">3. Handle I/O</span><span class="lz-t">Per-key try/catch</span><span class="lz-d">Arm <code>OP_WRITE</code> only while a send queue is non-empty (8b), and isolate each key inside <code>try/catch</code> (8c).</span></div>
<div class="lz-step"><span class="lz-k">4. Clean up</span><span class="lz-t">Cancel &amp; close</span><span class="lz-d">Call <code>k.cancel()</code> and <code>sc.close()</code> on BOTH <code>read() &lt; 0</code> (EOF) and <code>IOException</code>/<code>CancelledKeyException</code>.</span></div>
</div>
<pre><code class="language-java">import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.StandardSocketOptions;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

class Cau08SelectorTraps {
    public static void main(String[] args) throws Exception {
        int port = 18878;
        try (Selector sel = Selector.open();
             ServerSocketChannel srv = ServerSocketChannel.open()) {
            srv.setOption(StandardSocketOptions.SO_REUSEADDR, true);
            srv.bind(new InetSocketAddress("127.0.0.1", port));
            srv.configureBlocking(false);
            srv.register(sel, SelectionKey.OP_ACCEPT);

            // 1. Forgetting it.remove(): stale OP_ACCEPT key stays in selectedKeys()
            try (SocketChannel c0 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port))) {
                sel.select(200);
                SocketChannel daAccept = null;
                for (SelectionKey k : sel.selectedKeys()) {
                    if (k.isAcceptable()) daAccept = srv.accept(); // deliberately NOT removing
                }
                int soLanAcceptNull = 0;
                for (int i = 0; i &lt; 10; i++) {
                    sel.select(5);
                    for (SelectionKey k : sel.selectedKeys()) {
                        if (k.isAcceptable() &amp;&amp; srv.accept() == null) soLanAcceptNull++;
                    }
                }
                sel.selectedKeys().clear();
                System.out.println("1. quen it.remove() -&gt; accept()==null " + soLanAcceptNull + "/10 vong");

                // 2. Arming OP_WRITE with an empty send queue -&gt; select(50) returns immediately
                daAccept.configureBlocking(false);
                SelectionKey kWrite = daAccept.register(sel, SelectionKey.OP_READ | SelectionKey.OP_WRITE);
                long t0 = System.nanoTime();
                int luot = 0;
                for (int i = 0; i &lt; 100; i++) {
                    if (sel.select(50) &gt; 0) luot++;
                    sel.selectedKeys().clear();
                }
                double ms = (System.nanoTime() - t0) / 1_000_000.0;
                System.out.printf("2. bat OP_WRITE rong -&gt; %d/100 luot select(50ms) xong trong %.2f ms%n", luot, ms);
                kWrite.cancel();
                daAccept.close();
                sel.selectNow();
            }

            // 3. Isolate IOException (TCP RST from client 1) so client 2 still receives PONG
            try (SocketChannel c1 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port));
                 SocketChannel c2 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port))) {
                c1.setOption(StandardSocketOptions.SO_LINGER, 0); // close -&gt; sends TCP RST

                int daNhan = 0;
                while (daNhan &lt; 2) {
                    sel.select(200);
                    Iterator&lt;SelectionKey&gt; it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey k = it.next();
                        it.remove();
                        if (k.isAcceptable()) {
                            SocketChannel sc = srv.accept();
                            if (sc != null) {
                                sc.configureBlocking(false);
                                sc.register(sel, SelectionKey.OP_READ);
                                daNhan++;
                            }
                        }
                    }
                }

                c1.close(); // trigger TCP RST
                c2.write(ByteBuffer.wrap("PING&#92;n".getBytes(StandardCharsets.UTF_8)));

                int loiCoLap = 0;
                boolean daTraPong = false;
                long han = System.currentTimeMillis() + 1000;
                while ((!daTraPong || loiCoLap == 0) &amp;&amp; System.currentTimeMillis() &lt; han) {
                    sel.select(50);
                    Iterator&lt;SelectionKey&gt; it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey k = it.next();
                        it.remove();
                        if (!k.isValid() || !k.isReadable()) continue;
                        SocketChannel sc = (SocketChannel) k.channel();
                        ByteBuffer buf = ByteBuffer.allocate(64);
                        try {
                            int n = sc.read(buf);
                            if (n &lt; 0) {
                                k.cancel();
                                sc.close();
                            } else if (n &gt; 0) {
                                sc.write(ByteBuffer.wrap("PONG&#92;n".getBytes(StandardCharsets.UTF_8)));
                                daTraPong = true;
                            }
                        } catch (IOException | CancelledKeyException e) {
                            loiCoLap++;
                            k.cancel();
                            try { sc.close(); } catch (IOException ignored) {}
                        }
                    }
                }
                ByteBuffer phanHoi = ByteBuffer.allocate(16);
                c2.read(phanHoi);
                phanHoi.flip();
                String kq = StandardCharsets.UTF_8.decode(phanHoi).toString().trim();
                System.out.println("3. co lap client RST -&gt; IOException=" + loiCoLap + ", client 2 nhan=&#92;"" + kq + "&#92;"");
            }
        }
    }
}</code></pre>
<div class="out">1. quen it.remove() -&gt; accept()==null 10/10 vong
2. bat OP_WRITE rong -&gt; 100/100 luot select(50ms) xong trong 0.49 ms
3. co lap client RST -&gt; IOException=1, client 2 nhan="PONG"</div>
<ul>
<li><strong>8a — Forgetting <code>it.remove()</code>:</strong> leaving the handled <code>OP_ACCEPT</code> key in <code>selectedKeys()</code> does NOT make <code>select()</code> return early (so it does not cause a 100% CPU spin on its own). Instead, whenever <code>select(5)</code> wakes up next, the stale key is still there, so <code>isAcceptable()</code> fires again and non-blocking <code>srv.accept()</code> returns <code>null</code> (10/10 loops — throwing NPE if unchecked).</li>
<li><strong>8b — Armed <code>OP_WRITE</code> with an empty send queue:</strong> an empty kernel send buffer is almost always ready to accept bytes, so 100 calls to <code>select(50)</code> return immediately in <code>0.49 ms</code> instead of waiting ~5,000 ms — this is what spins one CPU core at 100%.</li>
<li><strong>8c — Isolating peer TCP RST (<code>SO_LINGER=0</code>):</strong> on macOS/Linux in this run, client 1's RST caused <code>sc.read()</code> to throw <code>IOException</code> (<code>IOException=1</code>). Exact RST behaviour depends on the OS and timing (another OS or race may return <code>read() == -1</code> or throw <code>ClosedChannelException</code>), so you MUST cancel the key and close the channel in BOTH the <code>n &lt; 0</code> branch and the per-key <code>catch (IOException | CancelledKeyException)</code> block so client 2 keeps receiving <code>"PONG"</code>.</li>
</ul>
<h3>At work &amp; what interviewers probe ("why?")</h3>
<div class="note-ct">
<p><strong>Real incident &amp; production failure modes behind Chapter 5:</strong></p>
<ul>
<li><strong>Apache Commons Collections deserialization (2015, Frohoff &amp; Lawrence):</strong> production Java services that passed untrusted bytes to <code>ObjectInputStream.readObject()</code> suffered remote code execution even when casting the return value to a safe DTO — because gadget <code>readObject()</code> executes <em>before</em> any Java cast (question 5). That incident directly drove JEP 290 (JDK 9) and JEP 415 (JDK 17).</li>
<li><strong>Container Direct OOM with a "healthy" Heap graph:</strong> a frequent production surprise in Netty / gRPC / Kafka services occurs when ops copies <code>-XX:+DisableExplicitGC</code> into container JVM flags to avoid GC pauses, then sees <code>OutOfMemoryError: Cannot reserve ... bytes of direct buffer memory</code> while Java Heap sits under 30%. Without explicit GC, <code>Bits.reserveMemory()</code> can no longer ask <code>Cleaner</code> to reclaim idle direct buffers (question 7b).</li>
</ul>
</div>
<ul>
<li><strong>"Why doesn't <code>ExecutorService.submit()</code> trigger <code>UncaughtExceptionHandler</code>?"</strong> — <em>Model answer:</em> <code>submit()</code> wraps your <code>Runnable</code>/<code>Callable</code> inside a <code>FutureTask</code>, and <code>FutureTask.run()</code> catches every <code>Throwable</code> and stores it via <code>setException(ex)</code>. Because the exception never escapes <code>ThreadPoolExecutor.runWorker()</code>, the thread does not terminate abnormally and its UEH is never invoked; the failure stays invisible until someone calls <code>future.get()</code> (receiving <code>ExecutionException</code>) or overrides <code>afterExecute()</code>.</li>
<li><strong>"Why does leaving <code>OP_WRITE</code> armed with an empty send queue spin CPU at 100%?"</strong> — <em>Model answer:</em> <code>OP_WRITE</code> is level-triggered readiness meaning "the OS kernel socket send buffer has free space", NOT "my app has bytes to send". When nothing is queued, the kernel send buffer is almost always empty, so <code>epoll</code>/<code>kqueue</code> returns the key immediately on every <code>select()</code> call; you must register <code>OP_WRITE</code> only after a partial <code>channel.write()</code> leaves unsent bytes and clear it the instant the queue empties.</li>
<li><strong>"Why isn't <code>Path.normalize().startsWith(base)</code> enough on its own against Path Traversal?"</strong> — <em>Model answer:</em> <code>normalize()</code> is purely lexical — it collapses <code>..</code> and <code>Path.startsWith()</code> stops sibling-prefix bypasses like <code>../kho-bi-mat</code>, yet it never queries the filesystem, so a symlink inside <code>base</code> pointing to <code>/etc/passwd</code> still passes (and Windows adds 8.3 short names and case insensitivity). For existing files, compare <code>toRealPath()</code> on both sides; for new files, resolve <code>toRealPath()</code> on the existing parent directory first and re-check <code>startsWith()</code> after resolving.</li>
</ul>
<p>Next: Chapter 6 opens with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">lesson 6.1</a> — lambdas from the inside: <code>invokedynamic</code>, <code>LambdaMetafactory</code>, variable capture and method references.</p>
<p>📌 Read on in the official specifications and Javadoc behind these questions:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS SE 21 — §14.20.3 try-with-resources</span><span class="lc-sub">Reverse-order closing rules and suppressed exception attachment behind question 1.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.file.Files</span><span class="lc-sub">Strict UTF-8 decoding in Files.readString and atomic file operations behind question 4.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.io.ObjectInputFilter</span><span class="lc-sub">JEP 290/415 allowlist filters and filter factories that block gadgets before readObject() (question 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.ByteBuffer</span><span class="lc-sub">flip(), clear(), compact() and off-heap allocateDirect() semantics (questions 6 and 7).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.channels.Selector</span><span class="lc-sub">selectedKeys() lifecycle, OP_READ/OP_WRITE readiness and non-blocking multiplexing (question 8).</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Kiểm tra</span>
<h2>Tám câu: bạn đoán được ngoại lệ, I/O, bộ lọc serialization và vòng lặp NIO thật sự làm gì không?</h2>
<p class="lead">Chương 5 mở nắp ranh giới giữa mã Java của bạn, JVM và nhân hệ điều hành: cơ chế ngoại lệ và lỗi bị nuốt trong thread pool, chồng Decorator của I/O cổ điển, giải mã UTF-8, lỗ hổng Path Traversal (vượt thư mục), Java Serialization kèm bộ lọc JEP 290/415, rồi sang NIO với ByteBuffer, bộ nhớ trực tiếp ngoài heap (DirectByteBuffer) và vòng lặp Selector không chặn. Tám câu tình huống này đi đúng thứ tự bài (5.1 đến 5.3, kèm lab 5.4): đọc mã hoặc output, chọn đáp án, rồi đối chiếu lời giải thích. Mỗi câu đều có chương trình chạy thật trên JDK 21 và output thật trong thư mục khoá để bạn tự kiểm chứng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao sửa biến cục bộ trong <code>finally</code> không đổi giá trị <code>return</code> đang chờ, vì sao <code>return</code> trong <code>finally</code> nuốt luôn ngoại lệ, và vì sao <code>try-with-resources</code> đóng tài nguyên ngược thứ tự khai báo rồi gắn lỗi phụ qua <code>getSuppressed()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a>).</li>
<li>Tôi biết vì sao <code>ExecutorService.submit()</code> cất ngoại lệ trong <code>FutureTask</code> (bỏ qua <code>UncaughtExceptionHandler</code>), vì sao <code>execute()</code> để lỗi lọt tới <code>UEH</code>, và vì sao ngoại lệ không được bắt làm <code>ScheduledExecutorService</code> dừng im lặng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
<li>Tôi hiểu vì sao chỉ gọi <code>flush()</code> trên <code>GZIPOutputStream</code> mặc định (<code>syncFlush=false</code>) không đẩy dữ liệu nén lẫn không ghi đuôi CRC32+ISIZE (chỉ còn 10 byte header), vì sao bật <code>syncFlush=true</code> vẫn thiếu đuôi cho tới khi gọi <code>finish()</code>/<code>close()</code>, và cách <code>BufferedInputStream</code> giảm số lần gọi <code>read()</code> tầng dưới từ hàng trăm nghìn xuống còn vài chục (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a>).</li>
<li>Tôi phân biệt được <code>new String(bytes, UTF_8)</code> (âm thầm thay bằng <code>U+FFFD</code>) với <code>Files.readString(path, UTF_8)</code> (báo lỗi chặt <code>MalformedInputException</code>), giải thích được vì sao <code>Path.normalize().startsWith(goc)</code> chặn được Path Traversal sang thư mục anh em mà <code>String.startsWith</code> để lọt, và biết vì sao tệp đã tồn tại vẫn cần so <code>toRealPath()</code> hai phía để chặn symlink (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
<li>Tôi biết vì sao Java deserialization bỏ qua constructor trên lớp thường (làm trường <code>transient</code> thành <code>null</code>), bắt buộc đi qua canonical constructor trên <code>record</code>, chạy <code>readObject()</code> của gadget trước khi phép ép kiểu kịp nổ, và cách allowlist (danh sách cho phép) JEP 290/415 kết thúc bằng <code>!*</code> chặn lớp lạ từ trước (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a>).</li>
<li>Tôi lần theo được <code>ByteBuffer</code> <code>flip()</code>/<code>clear()</code>/<code>compact()</code> trên gói TCP dính và bị cắt đôi, chẩn đoán được lỗi Direct OOM ngoài heap (<code>-XX:MaxDirectMemorySize</code> và <code>-XX:+DisableExplicitGC</code>), và tránh được ba bẫy kinh điển của <code>Selector</code> (<code>it.remove()</code>, bật <code>OP_WRITE</code> rỗng, và cô lập <code>IOException</code> theo từng key) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">lab 5.4</a>).</li>
</ul>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu được 6 điểm trở xuống, mở lại bài ghi trong lời giải thích của từng câu sai, chạy lại chương trình trong <code>chay/jvc-5-5-quiz/</code> rồi đối chiếu output từng dòng.</p>
<h3>Câu nào kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a></td><td>Ô trả về của <code>finally</code>, nuốt ngoại lệ, và <code>try-with-resources</code> đóng ngược thứ tự kèm <code>suppressed</code></td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a></td><td><code>ExecutorService.submit()</code> so với <code>execute()</code>, <code>UncaughtExceptionHandler</code> và <code>ScheduledExecutorService</code> dừng câm</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>Decorator <code>GZIPOutputStream.flush()</code> (<code>syncFlush=false</code> vs <code>true</code>) so với <code>close()</code> và <code>BufferedInputStream</code> 8 KB giảm số lần <code>read()</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>Giải mã UTF-8 (<code>new String</code> <code>U+FFFD</code> so với <code>Files.readString</code>) và Path Traversal (<code>String.startsWith</code> so với <code>Path.startsWith</code> + <code>toRealPath()</code>)</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td><td>Java Serialization (<code>AC ED 00 05</code>), lớp thường so với <code>record</code>, thứ tự chạy gadget <code>readObject()</code> và bộ lọc allowlist JEP 290</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a></td><td>Máy trạng thái <code>ByteBuffer</code>: quên <code>flip()</code>, và <code>clear()</code> so với <code>compact()</code> trên gói TCP dính và cắt đôi</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a></td><td>Direct OOM ngoài heap của <code>DirectByteBuffer</code> (<code>-XX:MaxDirectMemorySize</code>, <code>BufferPoolMXBean</code>, <code>Cleaner</code>), <code>Bits.reserveMemory</code> và bẫy <code>-XX:+DisableExplicitGC</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">5.4</a></td><td>Vòng lặp <code>Selector</code>: quên <code>it.remove()</code>, bật <code>OP_WRITE</code> rỗng đốt 100% CPU, và cô lập gói TCP RST</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: hiểu nhầm <code>OP_WRITE</code> là "tôi có dữ liệu cần gửi" thay vì "bộ đệm gửi của nhân OS đang còn chỗ trống".</strong> Ở câu 8, đăng ký <code>OP_READ | OP_WRITE</code> trên một socket đang rảnh nhìn tưởng vô hại, nhưng 100 lượt gọi <code>select(50)</code> lại thoát ra ngay trong chưa tới một mili-giây thay vì ngủ ~5 giây — đốt 100% một lõi CPU vì bộ đệm gửi trống của hệ điều hành gần như lúc nào cũng sẵn sàng ghi. Quên <code>it.remove()</code> trên <code>selectedKeys()</code> là một lỗi riêng: key cũ nằm lại trong <code>selectedKeys()</code> KHÔNG làm <code>select()</code> trả về ngay (nên tự nó không gây quay nóng CPU); hậu quả thật là mỗi khi <code>select()</code> thức dậy ở sự kiện khác hoặc hết timeout, nhánh <code>isAcceptable()</code> lại chạy lại với <code>accept() == null</code> (nổ <code>NullPointerException</code> nếu không kiểm null) hoặc xử lý trùng key cũ. Cách tránh cả hai: luôn gọi <code>it.remove()</code> trước khi xử lý mỗi key, CHỈ bật <code>OP_WRITE</code> khi <code>channel.write()</code> không chặn ghi dở còn byte dư trong hàng đợi gửi của kết nối đó, tắt <code>OP_WRITE</code> ngay khi hàng đợi cạn, và luôn bọc I/O của từng key trong <code>try/catch (IOException | CancelledKeyException)</code> (đồng thời nhớ đóng key ở nhánh <code>read() &lt; 0</code>).</p></div>
<h3>Ôn mạch chương trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 5.1</span><span class="lz-t">Exception chuyên sâu</span><span class="lz-d">Chi phí stack trace, fast throw, bẫy <code>finally</code>, <code>suppressed</code> trong TWR, các loại OOM/SOE, ngoại lệ mất trong thread pool.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.2</span><span class="lz-t">I/O cổ điển &amp; serialization</span><span class="lz-d">Chồng Decorator, đệm 8 KB, UTF-8 mặc định (JEP 400), NIO.2 <code>Path</code>/<code>Files</code>, chuỗi gadget, bộ lọc JEP 290/415.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.3</span><span class="lz-t">NIO, buffer &amp; Selector</span><span class="lz-d">Con trỏ <code>ByteBuffer</code>, bộ nhớ direct ngoài heap, <code>FileChannel</code>/<code>mmap</code>/<code>transferTo</code>, <code>Selector</code> không chặn, Virtual Threads.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.4</span><span class="lz-t">Lab và mốc dự án 5</span><span class="lz-d">Bốn phiếu sự cố KiotSync cùng máy chủ CTCache TCP NIO có cắt khung gói, điều áp <code>OP_WRITE</code>, snapshot nguyên tử và AOF.</span></div>
</div>
<div class="callout warn">
<p><strong>Ôn thêm không có trong 8 câu — các ý cốt lõi khác của Chương 5:</strong></p>
<ul>
<li><strong>Chi phí stack trace &amp; <code>-XX:+OmitStackTraceInFastThrow</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>):</strong> khởi tạo ngoại lệ phải quét toàn bộ khung gọi trong <code>fillInStackTrace()</code>, nên lạm dụng ngoại lệ để rẽ nhánh làm tụt thông lượng. Ở đoạn mã nóng, tối ưu <code>OmitStackTraceInFastThrow</code> của C2 JIT (bật mặc định) sẽ tái dùng ngoại lệ ngầm (NPE, <code>ArrayIndexOutOfBoundsException</code>, <code>ClassCastException</code>, <code>ArithmeticException</code>) với stack trace trống rỗng — khi debug phải tìm log sớm hơn hoặc tắt bằng <code>-XX:-OmitStackTraceInFastThrow</code>.</li>
<li><strong><code>StackOverflowError</code> so với các biến thể <code>OutOfMemoryError</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1</a>):</strong> SOE cạn ngăn xếp của một luồng (<code>-Xss</code>, thường do đệ quy vô hạn), còn OOM chia theo từng vùng bộ nhớ riêng — <code>Java heap space</code>, <code>GC overhead limit exceeded</code>, <code>Metaspace</code>, <code>Direct buffer memory</code> (câu 7), hay <code>unable to create native thread</code> — mỗi loại cần công cụ chẩn đoán khác nhau.</li>
<li><strong><code>FileChannel</code>, <code>mmap</code> &amp; <code>transferTo()</code> không sao chép thừa (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>):</strong> <code>FileChannel.transferTo()</code> nhờ hệ điều hành đẩy byte thẳng từ page cache ra socket (<code>sendfile</code> / zero-copy) không đi qua Java Heap; còn <code>FileChannel.map()</code> ánh xạ trang tệp thẳng vào bộ nhớ ảo (truy cập ngẫu nhiên nhanh, nhưng việc giải ánh xạ phụ thuộc GC/Cleaner và tệp bị cắt ngắn có thể nổ <code>SIGBUS</code>).</li>
<li><strong>Virtual Threads (JEP 444, JDK 21) so với NIO <code>Selector</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">5.3</a>):</strong> I/O chặn trên Virtual Thread tự gỡ khỏi luồng nền (carrier thread), nên đa số dịch vụ nghiệp vụ cứ viết mã chặn dễ đọc thay vì tự viết vòng lặp <code>Selector</code> (còn framework như Netty vẫn chạy NIO bên dưới); trên JDK 21 cần tránh I/O chặn bên trong <code>synchronized</code> để không ghim luồng nền (đã hết ghim từ JDK 24, JEP 491).</li>
</ul>
</div>
<h3>Một câu hỏi chung đứng sau cả tám câu</h3>
<p>Cả tám câu đều kiểm tra cùng một phản xạ nghề: <strong>dữ liệu byte và lỗi thật sự đi qua đâu giữa mã Java, JVM và nhân hệ điều hành — và chúng có thể biến mất âm thầm hay lọt qua lớp kiểm tra ở chỗ nào?</strong> Ngoại lệ biến mất trong <code>finally { return ... }</code> hoặc kẹt trong <code>FutureTask</code>; luồng nén giữ lại dữ liệu và thiếu đuôi nếu chỉ <code>flush()</code>; byte UTF-8 hỏng trốn sau <code>U+FFFD</code> còn đường dẫn thư mục anh em hay symlink lọt qua phép kiểm tiền tố sơ sài; deserialization chạy <code>readObject()</code> trước khi lệnh ép kiểu kịp cản; <code>ByteBuffer.clear()</code> xoá mất phần đuôi gói TCP chưa đọc; <code>DirectByteBuffer</code> cạn RAM ngoài heap trong khi Java Heap nhìn gần như trống; còn <code>Selector</code> đốt 100% CPU nếu <code>OP_WRITE</code> bị để bật thường trực.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã Java &amp; Decorator</span><span class="lz-v"><code>finally</code>, <code>try-with-resources</code>, <code>GZIPOutputStream</code>, <code>Files.readString</code>, <code>Path.normalize()</code> + <code>toRealPath()</code></span></div>
<div class="lz-layer"><span class="lz-k">JVM &amp; Bảo mật lúc chạy</span><span class="lz-v"><code>FutureTask</code> vs <code>UEH</code>, <code>ScheduledExecutorService</code>, canonical constructor của <code>record</code>, JEP 290/415 <code>ObjectInputFilter</code></span></div>
<div class="lz-layer"><span class="lz-k">Buffer &amp; RAM ngoài heap</span><span class="lz-v"><code>ByteBuffer</code> <code>flip()</code>/<code>compact()</code>, <code>DirectByteBuffer</code>, <code>Bits.reserveMemory</code> + <code>Cleaner</code> nằm ngoài <code>-Xmx</code></span></div>
<div class="lz-layer"><span class="lz-k">Nhân OS &amp; Socket</span><span class="lz-v">Đệm gom syscall, <code>FileChannel.transferTo</code>, <code>Selector</code> (<code>kqueue</code>/<code>epoll</code>) <code>OP_READ</code>/<code>OP_WRITE</code>, gói TCP RST</span></div>
</div>
<p>Dưới đây là mã nguồn và output thật của cả tám câu, theo đúng thứ tự câu 1 đến 8 (mọi chương trình nằm trong <code>chay/jvc-5-5-quiz/</code>; chạy lại toàn bộ bằng <code>sh chay/jvc-5-5-quiz/chay.sh</code>). Các câu 1 đến 6 và câu 8 chạy trực tiếp bằng trình chạy tệp đơn (<code>java Ten.java</code>); câu 7 có hai bản chạy dưới <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> (bản thứ hai so sánh khi không có và khi có <code>-XX:+DisableExplicitGC</code>); câu 8 mở máy chủ cục bộ trên <code>127.0.0.1:18878</code> rồi đóng sạch trước khi thoát. Toàn bộ output được chép nguyên văn từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — các con số thời gian và bộ nhớ như <code>0.49 ms</code> ở câu 8 hay <code>4 MB / 64 MB</code> ở câu 7 sẽ xê dịch nhẹ trên máy bạn, còn hành vi cốt lõi hoàn toàn giống nhau).</p>
<p><strong>Câu 1</strong> — Ô trả về của <code>finally</code>, bẫy nuốt ngoại lệ, và thứ tự đóng ngược trong <code>try-with-resources</code>. Lệnh: <code>java chay/jvc-5-5-quiz/01-finally-twr.java</code></p>
<pre><code class="language-java">import java.io.IOException;

class Cau01FinallyTwr {
    static int tinhPhi() {
        int phi = 100;
        try {
            return phi;
        } finally {
            phi = 250;
        }
    }

    static String luuHoaDon() {
        try {
            throw new IllegalArgumentException("so-tien-am");
        } finally {
            return "OK_TAM";
        }
    }

    static class Kenh implements AutoCloseable {
        final String ten;
        Kenh(String ten) { this.ten = ten; }

        @Override
        public void close() throws IOException {
            throw new IOException("loi-dong-" + ten);
        }
    }

    public static void main(String[] args) {
        System.out.println("1. tinhPhi()   = " + tinhPhi());
        System.out.println("2. luuHoaDon() = " + luuHoaDon());
        try (Kenh k1 = new Kenh("K1"); Kenh k2 = new Kenh("K2")) {
            System.out.println("3. than try    = thanh-cong");
        } catch (IOException e) {
            System.out.println("3. loi chinh   = " + e.getMessage());
            Throwable[] sup = e.getSuppressed();
            System.out.println("3. suppressed  = " + sup.length
                    + (sup.length &gt; 0 ? " (" + sup[0].getMessage() + ")" : ""));
        }
    }
}</code></pre>
<div class="out">1. tinhPhi()   = 100
2. luuHoaDon() = OK_TAM
3. than try    = thanh-cong
3. loi chinh   = loi-dong-K2
3. suppressed  = 1 (loi-dong-K1)</div>
<p>Để ý rằng <code>k2</code> đóng trước <code>k1</code>, nên <code>loi-dong-K2</code> thoát ra làm ngoại lệ chính còn <code>loi-dong-K1</code> được giữ trong <code>getSuppressed()</code>.</p>
<p><strong>Câu 2</strong> — <code>ExecutorService.submit()</code> so với <code>execute()</code>, <code>UncaughtExceptionHandler</code> và <code>ScheduledExecutorService</code> dừng im lặng. Lệnh: <code>java chay/jvc-5-5-quiz/02-pool-exception.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class Cau02PoolException {
    public static void main(String[] args) throws Exception {
        List&lt;String&gt; batBoiUeh = new CopyOnWriteArrayList&lt;&gt;();
        CountDownLatch uehXong = new CountDownLatch(1);
        ThreadFactory tf = r -&gt; {
            Thread t = new Thread(r, "worker-quiz");
            t.setUncaughtExceptionHandler((th, ex) -&gt; {
                batBoiUeh.add(ex.getClass().getSimpleName() + ":" + ex.getMessage());
                uehXong.countDown();
            });
            return t;
        };

        ExecutorService pool = Executors.newSingleThreadExecutor(tf);
        Future&lt;?&gt; f = pool.submit(() -&gt; {
            throw new IllegalStateException("loi-submit");
        });
        pool.execute(() -&gt; {
            throw new IllegalStateException("loi-execute");
        });
        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
        uehXong.await(1, TimeUnit.SECONDS);

        System.out.println("1. UEH nhan duoc (" + batBoiUeh.size() + "): " + batBoiUeh);
        try {
            f.get();
        } catch (Exception e) {
            System.out.println("2. f.get() nem   : " + e.getClass().getSimpleName()
                    + " (cause=" + e.getCause().getClass().getSimpleName()
                    + ":" + e.getCause().getMessage() + ")");
        }

        ScheduledExecutorService lich = Executors.newSingleThreadScheduledExecutor();
        AtomicInteger soLan = new AtomicInteger();
        lich.scheduleAtFixedRate(() -&gt; {
            int lan = soLan.incrementAndGet();
            if (lan == 2) throw new RuntimeException("loi-lan-2");
        }, 0, 20, TimeUnit.MILLISECONDS);
        Thread.sleep(160);
        lich.shutdownNow();
        System.out.println("3. lich da chay  : " + soLan.get() + " lan");
    }
}</code></pre>
<div class="out">1. UEH nhan duoc (1): [IllegalStateException:loi-execute]
2. f.get() nem   : ExecutionException (cause=IllegalStateException:loi-submit)
3. lich da chay  : 2 lan</div>
<p><code>submit()</code> giữ kín lỗi bên trong <code>FutureTask</code> tới khi có người gọi <code>get()</code>, còn ngoại lệ không được bắt trong <code>scheduleAtFixedRate</code> âm thầm huỷ mọi lượt chạy sau.</p>
<p><strong>Câu 3</strong> — <code>GZIPOutputStream.flush()</code> (<code>syncFlush=false</code> so với <code>syncFlush=true</code>) khi chưa <code>close()</code>, và đếm số lần gọi <code>read()</code> tầng dưới khi có/không có <code>BufferedInputStream</code>. Lệnh: <code>java chay/jvc-5-5-quiz/03-decorator-gzip.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

class Cau03DecoratorGzip {
    static class DemReadStream extends FilterInputStream {
        int soLanGoi = 0;
        DemReadStream(InputStream in) { super(in); }

        @Override
        public int read() throws IOException {
            soLanGoi++;
            return super.read();
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            soLanGoi++;
            return super.read(b, off, len);
        }
    }

    public static void main(String[] args) throws Exception {
        String payload = "don-hang-ctcache-2026";

        // 1a. GZIPOutputStream mac dinh (syncFlush=false): chi flush()
        ByteArrayOutputStream raw = new ByteArrayOutputStream();
        GZIPOutputStream gz = new GZIPOutputStream(raw);
        BufferedWriter w = new BufferedWriter(new OutputStreamWriter(gz, StandardCharsets.UTF_8));
        w.write(payload);
        w.flush();
        byte[] chuaDong = raw.toByteArray();
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(chuaDong))) {
            System.out.println("1a. flush (syncFlush=false, " + chuaDong.length + " B) -&gt; "
                    + new String(in.readAllBytes(), StandardCharsets.UTF_8));
        } catch (IOException e) {
            System.out.println("1a. flush (syncFlush=false, " + chuaDong.length + " B) -&gt; "
                    + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        // 1b. GZIPOutputStream(rawSync, true) (syncFlush=true): du lieu nen co ra, nhung van thieu duoi
        ByteArrayOutputStream rawSync = new ByteArrayOutputStream();
        GZIPOutputStream gzSync = new GZIPOutputStream(rawSync, true);
        BufferedWriter wSync = new BufferedWriter(new OutputStreamWriter(gzSync, StandardCharsets.UTF_8));
        wSync.write(payload);
        wSync.flush();
        byte[] chuaDongSync = rawSync.toByteArray();
        String docTungPhan = "";
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(chuaDongSync))) {
            byte[] buf = new byte[payload.length()];
            int daDoc = in.readNBytes(buf, 0, buf.length);
            docTungPhan = new String(buf, 0, daDoc, StandardCharsets.UTF_8);
            in.readAllBytes(); // doc tiep toi EOF -&gt; thieu duoi CRC32+ISIZE
        } catch (IOException e) {
            System.out.println("1b. flush (syncFlush=true,  " + chuaDongSync.length + " B) -&gt; doc duoc=&#92;""
                    + docTungPhan + "&#92;", nhung doc het -&gt; " + e.getClass().getSimpleName());
        }
        wSync.close();

        // 2. Dong du de day khoi nen cuoi va ghi duoi GZIP (CRC32 + ISIZE)
        w.close();
        byte[] daDong = raw.toByteArray();
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(daDong))) {
            System.out.println("2. sau close (" + daDong.length + " B) -&gt; doc duoc: "
                    + new String(in.readAllBytes(), StandardCharsets.UTF_8));
        }

        // 3. Dem so lan goi read() xuong tang duoi tren 256 KB
        byte[] duLieu = new byte[256 * 1024];
        DemReadStream khongDem = new DemReadStream(new ByteArrayInputStream(duLieu));
        while (khongDem.read() != -1) {}

        DemReadStream goc = new DemReadStream(new ByteArrayInputStream(duLieu));
        try (BufferedInputStream coDem = new BufferedInputStream(goc)) {
            while (coDem.read() != -1) {}
        }
        System.out.println("3. read() khong dem = " + khongDem.soLanGoi
                + " | co BufferedInputStream(8KB) = " + goc.soLanGoi);
    }
}</code></pre>
<div class="out">1a. flush (syncFlush=false, 10 B) -&gt; EOFException: Unexpected end of ZLIB input stream
1b. flush (syncFlush=true,  37 B) -&gt; doc duoc="don-hang-ctcache-2026", nhung doc het -&gt; EOFException
2. sau close (41 B) -&gt; doc duoc: don-hang-ctcache-2026
3. read() khong dem = 262145 | co BufferedInputStream(8KB) = 33</div>
<p>Với mặc định <code>syncFlush=false</code>, <code>flush()</code> không đẩy dữ liệu nén từ <code>Deflater</code> (luồng chỉ có đúng 10 byte header GZIP) và cũng không ghi đuôi CRC32+ISIZE. Khi đổi sang <code>new GZIPOutputStream(rawSync, true)</code>, dữ liệu nén có ra (37 B, đủ giải mã lấy chuỗi gốc), nhưng đọc tới EOF vẫn ném <code>EOFException</code> vì vẫn thiếu đuôi 8 byte — chỉ <code>finish()</code> hoặc <code>close()</code> mới đẩy hết khối nén cuối và ghi đuôi (đủ 41 B). Song song đó, bộ đệm 8 KB giảm 262.145 lần đọc tầng dưới xuống còn 33 lần.</p>
<p><strong>Câu 4</strong> — Giải mã UTF-8 chặt so với dễ dãi, và lỗ hổng Path Traversal sang thư mục anh em. Lệnh: <code>java chay/jvc-5-5-quiz/04-charset-path.java</code></p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

class Cau04CharsetVaPath {
    public static void main(String[] args) throws IOException {
        Path tmp = Files.createTempDirectory("jvc55-q4-");
        try {
            // 1. Byte 0xFF khong hop le trong UTF-8
            byte[] badUtf8 = new byte[] { 0x41, (byte) 0xFF, 0x42 };
            Path tep = tmp.resolve("bad.txt");
            Files.write(tep, badUtf8);

            String tuNewString = new String(badUtf8, StandardCharsets.UTF_8);
            System.out.printf("1. new String(UTF_8)    -&gt; do dai=%d, codePoint[1]=U+%04X%n",
                    tuNewString.length(), tuNewString.codePointAt(1));
            try {
                String tuFiles = Files.readString(tep, StandardCharsets.UTF_8);
                System.out.println("2. Files.readString     -&gt; " + tuFiles);
            } catch (IOException e) {
                System.out.println("2. Files.readString     -&gt; " + e.getClass().getSimpleName());
            }

            // 2. Path Traversal: thu muc anh em trung tien to ten
            Path goc = tmp.resolve("kho").toAbsolutePath().normalize();
            String inputNguoiDung = "../kho-bi-mat/secret.txt";
            Path dich = goc.resolve(inputNguoiDung).normalize();

            boolean kiemChuoi = dich.toString().startsWith(goc.toString());
            boolean kiemPath = dich.startsWith(goc);
            System.out.println("3. String.startsWith    -&gt; " + kiemChuoi);
            System.out.println("4. Path.startsWith      -&gt; " + kiemPath);
        } finally {
            Files.deleteIfExists(tmp.resolve("bad.txt"));
            Files.deleteIfExists(tmp);
        }
    }
}</code></pre>
<div class="out">1. new String(UTF_8)    -&gt; do dai=3, codePoint[1]=U+FFFD
2. Files.readString     -&gt; MalformedInputException
3. String.startsWith    -&gt; true
4. Path.startsWith      -&gt; false</div>
<p><code>Files.readString</code> báo lỗi ngay khi gặp byte UTF-8 hỏng thay vì che giấu bằng <code>U+FFFD</code>, còn <code>Path.startsWith(Path)</code> so theo từng đoạn thư mục thay vì tiền tố chuỗi trần. <strong>Lưu ý khi lên production:</strong> <code>Path.normalize().startsWith(goc)</code> (đòi <code>goc</code> đã absolute và normalize, kiểm sau khi <code>resolve</code>) chỉ xử lý trên mặt chữ của đường dẫn — nó KHÔNG chặn được symlink (và trên Windows còn có tên ngắn 8.3 lẫn phân biệt hoa thường). Với tệp/thư mục đã tồn tại, hãy so <code>toRealPath()</code> ở cả hai phía (<code>dich.toRealPath().startsWith(goc.toRealPath())</code>); với tệp chưa tạo, gọi <code>toRealPath()</code> lên thư mục cha trước rồi mới kiểm <code>startsWith</code> sau khi resolve.</p>
<p><strong>Câu 5</strong> — Java Serialization trên lớp thường so với <code>record</code>, gadget chạy <code>readObject()</code> trước khi ép kiểu, và bộ lọc allowlist JEP 290. Lệnh: <code>java chay/jvc-5-5-quiz/05-serialization-filter.java</code></p>
<pre><code class="language-java">import java.io.*;

class Cau05SerializationFilter {
    static int soLanGoiCtor = 0;
    static boolean daChayReadObject = false;

    static class PhienGui implements Serializable {
        private static final long serialVersionUID = 1L;
        final String user;
        transient String token = "MAC-DINH";

        PhienGui(String user) {
            soLanGoiCtor++;
            this.user = user;
        }
    }

    record VeXe(String ma, int gia) implements Serializable {
        VeXe {
            if (gia &lt; 0) throw new IllegalArgumentException("gia-am");
        }
    }

    static class BayDoc implements Serializable {
        private static final long serialVersionUID = 1L;
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            daChayReadObject = true;
        }
    }

    static byte[] dongGoi(Object o) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(bos)) {
            oos.writeObject(o);
        }
        return bos.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        // 1. Lop thuong: constructor khong chay khi deserialize, transient thanh null
        byte[] bPhien = dongGoi(new PhienGui("cuong"));
        System.out.printf("0. magic bytes         = %02X %02X %02X %02X%n",
                bPhien[0] &amp; 0xFF, bPhien[1] &amp; 0xFF, bPhien[2] &amp; 0xFF, bPhien[3] &amp; 0xFF);
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bPhien))) {
            PhienGui doc = (PhienGui) ois.readObject();
            System.out.println("1. PhienGui deserialize: ctorCount=" + soLanGoiCtor + ", token=" + doc.token);
        }

        // 2. record: sua byte gia tu 50 (0x00000032) thanh -1 (0xFFFFFFFF)
        byte[] bVe = dongGoi(new VeXe("V1", 50));
        for (int i = 0; i &lt;= bVe.length - 4; i++) {
            if (bVe[i] == 0 &amp;&amp; bVe[i + 1] == 0 &amp;&amp; bVe[i + 2] == 0 &amp;&amp; bVe[i + 3] == 50) {
                bVe[i] = bVe[i + 1] = bVe[i + 2] = bVe[i + 3] = (byte) 0xFF;
                break;
            }
        }
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bVe))) {
            System.out.println("2. VeXe record         : " + ois.readObject());
        } catch (Exception e) {
            System.out.println("2. VeXe record         : " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // 3. Lop la khong bo loc so voi co bo loc allowlist JEP 290
        byte[] bBay = dongGoi(new BayDoc());
        daChayReadObject = false;
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bBay))) {
            PhienGui p = (PhienGui) ois.readObject();
            System.out.println(p);
        } catch (Exception e) {
            System.out.println("3. khong bo loc        : " + e.getClass().getSimpleName()
                    + ", daChayReadObject=" + daChayReadObject);
        }

        daChayReadObject = false;
        ObjectInputFilter boLoc = ObjectInputFilter.Config.createFilter(
                "Cau05SerializationFilter&#36;PhienGui;!*");
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bBay))) {
            ois.setObjectInputFilter(boLoc);
            PhienGui p = (PhienGui) ois.readObject();
            System.out.println(p);
        } catch (Exception e) {
            System.out.println("4. co bo loc JEP 290   : " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + "), daChayReadObject=" + daChayReadObject);
        }
    }
}</code></pre>
<div class="out">0. magic bytes         = AC ED 00 05
1. PhienGui deserialize: ctorCount=1, token=null
2. VeXe record         : InvalidObjectException (gia-am)
3. khong bo loc        : ClassCastException, daChayReadObject=true
4. co bo loc JEP 290   : InvalidClassException (filter status: REJECTED), daChayReadObject=false</div>
<p>Phép ép kiểu của Java chạy quá muộn — chỉ bộ lọc allowlist kết thúc bằng <code>!*</code> mới chặn được lớp không tin cậy trước khi <code>readObject()</code> kịp chạy. <em>Giải thích đoạn vá byte <code>VeXe</code>:</em> định dạng luồng serialization của Java ghi kiểu <code>int</code> 32-bit thành 4 byte theo thứ tự big-endian, nên <code>gia = 50</code> xuất hiện là <code>00 00 00 32</code> (<code>0x00000032</code>); ghi đè 4 byte đó thành <code>FF FF FF FF</code> đổi giá trị thành <code>-1</code> (bù hai). Cách quét byte thô này rất mong manh (một trường hoặc header khác có thể tình cờ chứa cùng dãy 4 byte), ở đây chỉ dùng để giả lập sửa lén trong demo ngắn.</p>
<p><strong>Câu 6</strong> — <code>ByteBuffer</code> quên <code>flip()</code>, và <code>clear()</code> so với <code>compact()</code> trên gói TCP dính kèm cắt đôi. Lệnh: <code>java chay/jvc-5-5-quiz/06-bytebuffer-compact.java</code></p>
<pre><code class="language-java">import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;

class Cau06ByteBufferCompact {
    static String docHet(ByteBuffer buf) {
        byte[] b = new byte[buf.remaining()];
        buf.get(b);
        return new String(b, StandardCharsets.UTF_8).replace("&#92;n", "&#92;&#92;n");
    }

    public static void main(String[] args) {
        // 1. Quen flip() sau khi ghi "HI"
        ByteBuffer quenFlip = ByteBuffer.allocate(16);
        quenFlip.put("HI".getBytes(StandardCharsets.UTF_8));
        int rem = quenFlip.remaining();
        byte byteDau = quenFlip.get();
        System.out.println("1. quen flip() -&gt; remaining=" + rem + ", byteDau=" + byteDau);

        // 2. Nhan goi dinh + cut: "PING&#92;nSET k" (10 byte), doc xong "PING&#92;n" (5 byte)
        byte[] goi1 = "PING&#92;nSET k".getBytes(StandardCharsets.UTF_8);
        byte[] goi2 = " 1&#92;n".getBytes(StandardCharsets.UTF_8);

        ByteBuffer dungClear = ByteBuffer.allocate(16);
        dungClear.put(goi1).flip();
        byte[] dong1A = new byte[5];
        dungClear.get(dong1A);
        System.out.println("2. sau doc dong 1 -&gt; pos=" + dungClear.position()
                + ", lim=" + dungClear.limit() + ", cap=" + dungClear.capacity());
        dungClear.clear();
        dungClear.put(goi2).flip();
        System.out.println("3. dung clear()   -&gt; &#92;"" + docHet(dungClear) + "&#92;"");

        ByteBuffer dungCompact = ByteBuffer.allocate(16);
        dungCompact.put(goi1).flip();
        byte[] dong1B = new byte[5];
        dungCompact.get(dong1B);
        dungCompact.compact();
        System.out.println("4. sau compact()  -&gt; pos=" + dungCompact.position()
                + ", lim=" + dungCompact.limit() + ", cap=" + dungCompact.capacity());
        dungCompact.put(goi2).flip();
        System.out.println("5. dung compact() -&gt; &#92;"" + docHet(dungCompact) + "&#92;"");
    }
}</code></pre>
<div class="out">1. quen flip() -&gt; remaining=14, byteDau=0
2. sau doc dong 1 -&gt; pos=5, lim=10, cap=16
3. dung clear()   -&gt; " 1&#92;n"
4. sau compact()  -&gt; pos=5, lim=16, cap=16
5. dung compact() -&gt; "SET k 1&#92;n"</div>
<p><code>compact()</code> dồn 5 byte chưa đọc về chỉ số <code>0..4</code> và đặt <code>pos=5, lim=16</code> để lần đọc TCP tiếp theo ghép liền mạch thành lệnh <code>SET k 1</code>.</p>
<p><strong>Câu 7</strong> — <code>DirectByteBuffer</code> ngoài heap chạm trần <code>-XX:MaxDirectMemorySize=4m</code> trong khi Java Heap vẫn gần như trống, kèm bản chạy thứ hai chứng minh bẫy <code>-XX:+DisableExplicitGC</code>. Lệnh: <code>java -Xmx64m -XX:MaxDirectMemorySize=4m chay/jvc-5-5-quiz/07-direct-oom.java</code></p>
<p>Giải nghĩa nhanh ba khái niệm trước khi đọc mã: <strong><code>Cleaner</code></strong> là cơ chế dọn bộ nhớ native của JVM chạy khi đối tượng vỏ nhỏ của <code>DirectByteBuffer</code> trên Java Heap bị GC thu hồi — vì vậy nếu Java Heap ít GC thì direct memory không được trả lại, và đây chính là lý do JVM phải tự gọi <code>System.gc()</code>. <strong><code>BufferPoolMXBean</code></strong> là giao diện giám sát JMX có sẵn cho biết số lượng (<code>count</code>) và dung lượng (<code>memoryUsed</code>) của vùng <code>"direct"</code>, còn <strong><code>java.nio.Bits.reserveMemory()</code></strong> là hàm gác cổng nội bộ của JDK chạy trước mỗi lần <code>allocateDirect()</code> để giữ trần <code>-XX:MaxDirectMemorySize</code>.</p>
<pre><code class="language-java">import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;

class Cau07DirectOom {
    static BufferPoolMXBean timDirectPool() {
        for (BufferPoolMXBean b : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("direct".equals(b.getName())) return b;
        }
        throw new IllegalStateException("khong thay direct pool");
    }

    public static void main(String[] args) {
        BufferPoolMXBean direct = timDirectPool();
        ByteBuffer mau = ByteBuffer.allocateDirect(1024);
        System.out.println("1. isDirect=" + mau.isDirect() + ", hasArray=" + mau.hasArray());

        List&lt;ByteBuffer&gt; giu = new ArrayList&lt;&gt;();
        int soKhoi = 0;
        try {
            for (int i = 1; i &lt;= 10; i++) {
                giu.add(ByteBuffer.allocateDirect(1024 * 1024));
                soKhoi = i;
            }
        } catch (OutOfMemoryError e) {
            Runtime rt = Runtime.getRuntime();
            long heapDungMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
            long heapMaxMb = rt.maxMemory() / (1024 * 1024);
            System.out.println("2. cap duoc truoc OOM = " + soKhoi + " MB");
            System.out.println("3. loi                = " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("4. direct pool        = count=" + direct.getCount()
                    + ", memoryUsed=" + direct.getMemoryUsed() + " B");
            System.out.println("5. Java Heap luc OOM  = " + heapDungMb + " MB / " + heapMaxMb + " MB");
        }
    }
}</code></pre>
<div class="out">1. isDirect=true, hasArray=false
2. cap duoc truoc OOM = 3 MB
3. loi                = OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3154944, limit: 4194304)
4. direct pool        = count=5, memoryUsed=3154944 B
5. Java Heap luc OOM  = 4 MB / 64 MB</div>
<p>Java Heap mới dùng 4 MB trên 64 MB vì 3 MB direct buffer cùng buffer mẫu 1 KB và phần dư ~8 KB do các buffer nội bộ khác trong JVM (<code>count=5</code>, tổng <code>3.154.944 B</code>) nằm hẳn ngoài heap dưới giới hạn <code>-XX:MaxDirectMemorySize</code>.</p>
<p><strong>Câu 7b — chứng minh thực tế cờ <code>-XX:+DisableExplicitGC</code>:</strong> vì <code>07-direct-oom.java</code> giữ tham chiếu mạnh tới mọi buffer trong <code>List</code> nên kể cả <code>System.gc()</code> cũng không giải phóng được chúng. Để thấy tác hại của <code>-XX:+DisableExplicitGC</code>, chương trình <code>07b-direct-disable-gc.java</code> cấp phát 10×1 MB direct buffer rồi bỏ tham chiếu ngay, chạy hai lần dưới <code>-Xmx64m -XX:MaxDirectMemorySize=4m</code> — một lần bình thường, một lần thêm <code>-XX:+DisableExplicitGC</code>:</p>
<pre><code class="language-java">import java.lang.management.BufferPoolMXBean;
import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;

class Cau07bDirectDisableGc {
    static BufferPoolMXBean timDirectPool() {
        for (BufferPoolMXBean b : ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class)) {
            if ("direct".equals(b.getName())) return b;
        }
        throw new IllegalStateException("khong thay direct pool");
    }

    public static void main(String[] args) {
        BufferPoolMXBean direct = timDirectPool();
        int capDuoc = 0;
        try {
            for (int i = 1; i &lt;= 10; i++) {
                // Cap 1 MB direct buffer roi BO THAM CHIEU ngay (khong luu vao List)
                ByteBuffer tam = ByteBuffer.allocateDirect(1024 * 1024);
                tam.put((byte) i);
                capDuoc = i;
            }
            System.out.println("ket qua = thanh cong " + capDuoc + "/10 MB"
                    + " (direct pool cuoi: count=" + direct.getCount()
                    + ", memoryUsed=" + direct.getMemoryUsed() + " B)");
        } catch (OutOfMemoryError e) {
            System.out.println("ket qua = OOM sau " + capDuoc + "/10 MB -&gt; "
                    + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out"># Khong co -XX:+DisableExplicitGC
ket qua = thanh cong 10/10 MB (direct pool cuoi: count=2, memoryUsed=1056768 B)
# Co -XX:+DisableExplicitGC
ket qua = OOM sau 3/10 MB -&gt; OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 3153920, limit: 4194304)</div>
<p>Vì sao lại khác biệt như vậy? Hãy xem mạch cốt lõi trong <code>java.nio.Bits.reserveMemory()</code> (trích từ <code>src.zip</code> của JDK 21.0.9, tệp <code>java.base/java/nio/Bits.java</code>): khi <code>tryReserveMemory()</code> thất bại, JVM chủ động gọi <code>System.gc()</code> để <code>Cleaner</code> dọn các direct buffer không còn tham chiếu, rồi ngủ thử lại tăng gấp đôi thời gian (1, 2, 4, …, 256 ms — tối đa <code>MAX_SLEEPS = 9</code> lần, tổng ~511 ms) trước khi ném <code>OutOfMemoryError</code>. Thêm <code>-XX:+DisableExplicitGC</code> biến lời gọi <code>System.gc()</code> đó thành vô tác dụng:</p>
<pre><code class="language-java">// java.base/java/nio/Bits.java (JDK 21.0.9 src.zip, luoc gon)
private static final int MAX_SLEEPS = 9; // 1, 2, 4, 8, 16, 32, 64, 128, 256 ms (~0.5 s)

static void reserveMemory(long size, long cap) {
    if (tryReserveMemory(size, cap)) return;
    // ... vong doi waitForReferenceProcessing() ...
    System.gc(); // kich hoat GC de Cleaner don direct buffer (vo tac dung neu bat -XX:+DisableExplicitGC)
    long sleepTime = 1;
    int sleeps = 0;
    while (true) {
        if (tryReserveMemory(size, cap)) return;
        if (sleeps &gt;= MAX_SLEEPS) break;
        if (!jlra.waitForReferenceProcessing()) {
            Thread.sleep(sleepTime);
            sleepTime &lt;&lt;= 1;
            sleeps++;
        }
    }
    throw new OutOfMemoryError("Cannot reserve " + size + " bytes of direct buffer memory ...");
}</code></pre>
<p><strong>Câu 8</strong> — Ba bẫy kinh điển của <code>Selector</code> trên <code>127.0.0.1:18878</code>: <strong>8a</strong> quên <code>it.remove()</code>, <strong>8b</strong> bật <code>OP_WRITE</code> rỗng đốt CPU, và <strong>8c</strong> cô lập gói TCP RST từ client lỗi. Lệnh: <code>java chay/jvc-5-5-quiz/08-selector-traps.java</code></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. select()</span><span class="lz-t">Nhân báo key sẵn sàng</span><span class="lz-d"><code>Selector</code> chỉ <strong>thêm</strong> key mới vào <code>selectedKeys()</code> — không bao giờ tự xoá key của vòng trước.</span></div>
<div class="lz-step"><span class="lz-k">2. it.remove()</span><span class="lz-t">Gỡ key ngay lập tức</span><span class="lz-d">Gọi <code>it.remove()</code> trước khi xử lý để key cũ không bị chạy lại ở lần thức dậy sau (8a).</span></div>
<div class="lz-step"><span class="lz-k">3. Xử lý I/O</span><span class="lz-t">try/catch từng key</span><span class="lz-d">Chỉ bật <code>OP_WRITE</code> khi hàng đợi gửi còn dữ liệu (8b), và bọc riêng từng key trong <code>try/catch</code> (8c).</span></div>
<div class="lz-step"><span class="lz-k">4. Dọn dẹp</span><span class="lz-t">Cancel &amp; đóng kênh</span><span class="lz-d">Gọi <code>k.cancel()</code> và <code>sc.close()</code> ở CẢ nhánh <code>read() &lt; 0</code> (EOF) lẫn khi gặp <code>IOException</code>/<code>CancelledKeyException</code>.</span></div>
</div>
<pre><code class="language-java">import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.StandardSocketOptions;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

class Cau08SelectorTraps {
    public static void main(String[] args) throws Exception {
        int port = 18878;
        try (Selector sel = Selector.open();
             ServerSocketChannel srv = ServerSocketChannel.open()) {
            srv.setOption(StandardSocketOptions.SO_REUSEADDR, true);
            srv.bind(new InetSocketAddress("127.0.0.1", port));
            srv.configureBlocking(false);
            srv.register(sel, SelectionKey.OP_ACCEPT);

            // 1. Quen it.remove(): khoa OP_ACCEPT cu nam lai trong selectedKeys()
            try (SocketChannel c0 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port))) {
                sel.select(200);
                SocketChannel daAccept = null;
                for (SelectionKey k : sel.selectedKeys()) {
                    if (k.isAcceptable()) daAccept = srv.accept(); // co tinh KHONG remove
                }
                int soLanAcceptNull = 0;
                for (int i = 0; i &lt; 10; i++) {
                    sel.select(5);
                    for (SelectionKey k : sel.selectedKeys()) {
                        if (k.isAcceptable() &amp;&amp; srv.accept() == null) soLanAcceptNull++;
                    }
                }
                sel.selectedKeys().clear();
                System.out.println("1. quen it.remove() -&gt; accept()==null " + soLanAcceptNull + "/10 vong");

                // 2. Bat OP_WRITE khi hang doi gui rong -&gt; select(50) tra ve ngay (dot CPU)
                daAccept.configureBlocking(false);
                SelectionKey kWrite = daAccept.register(sel, SelectionKey.OP_READ | SelectionKey.OP_WRITE);
                long t0 = System.nanoTime();
                int luot = 0;
                for (int i = 0; i &lt; 100; i++) {
                    if (sel.select(50) &gt; 0) luot++;
                    sel.selectedKeys().clear();
                }
                double ms = (System.nanoTime() - t0) / 1_000_000.0;
                System.out.printf("2. bat OP_WRITE rong -&gt; %d/100 luot select(50ms) xong trong %.2f ms%n", luot, ms);
                kWrite.cancel();
                daAccept.close();
                sel.selectNow();
            }

            // 3. Co lap IOException (TCP RST tu client 1) de client 2 van nhan PONG
            try (SocketChannel c1 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port));
                 SocketChannel c2 = SocketChannel.open(new InetSocketAddress("127.0.0.1", port))) {
                c1.setOption(StandardSocketOptions.SO_LINGER, 0); // dong -&gt; gui TCP RST

                int daNhan = 0;
                while (daNhan &lt; 2) {
                    sel.select(200);
                    Iterator&lt;SelectionKey&gt; it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey k = it.next();
                        it.remove();
                        if (k.isAcceptable()) {
                            SocketChannel sc = srv.accept();
                            if (sc != null) {
                                sc.configureBlocking(false);
                                sc.register(sel, SelectionKey.OP_READ);
                                daNhan++;
                            }
                        }
                    }
                }

                c1.close(); // ban TCP RST
                c2.write(ByteBuffer.wrap("PING&#92;n".getBytes(StandardCharsets.UTF_8)));

                int loiCoLap = 0;
                boolean daTraPong = false;
                long han = System.currentTimeMillis() + 1000;
                while ((!daTraPong || loiCoLap == 0) &amp;&amp; System.currentTimeMillis() &lt; han) {
                    sel.select(50);
                    Iterator&lt;SelectionKey&gt; it = sel.selectedKeys().iterator();
                    while (it.hasNext()) {
                        SelectionKey k = it.next();
                        it.remove();
                        if (!k.isValid() || !k.isReadable()) continue;
                        SocketChannel sc = (SocketChannel) k.channel();
                        ByteBuffer buf = ByteBuffer.allocate(64);
                        try {
                            int n = sc.read(buf);
                            if (n &lt; 0) {
                                k.cancel();
                                sc.close();
                            } else if (n &gt; 0) {
                                sc.write(ByteBuffer.wrap("PONG&#92;n".getBytes(StandardCharsets.UTF_8)));
                                daTraPong = true;
                            }
                        } catch (IOException | CancelledKeyException e) {
                            loiCoLap++;
                            k.cancel();
                            try { sc.close(); } catch (IOException ignored) {}
                        }
                    }
                }
                ByteBuffer phanHoi = ByteBuffer.allocate(16);
                c2.read(phanHoi);
                phanHoi.flip();
                String kq = StandardCharsets.UTF_8.decode(phanHoi).toString().trim();
                System.out.println("3. co lap client RST -&gt; IOException=" + loiCoLap + ", client 2 nhan=&#92;"" + kq + "&#92;"");
            }
        }
    }
}</code></pre>
<div class="out">1. quen it.remove() -&gt; accept()==null 10/10 vong
2. bat OP_WRITE rong -&gt; 100/100 luot select(50ms) xong trong 0.49 ms
3. co lap client RST -&gt; IOException=1, client 2 nhan="PONG"</div>
<ul>
<li><strong>8a — Quên <code>it.remove()</code>:</strong> key <code>OP_ACCEPT</code> cũ nằm lại trong <code>selectedKeys()</code> KHÔNG làm <code>select()</code> trả về ngay (nên tự nó không gây đốt 100% CPU). Hậu quả là mỗi khi <code>select(5)</code> thức dậy ở vòng tiếp theo, key cũ vẫn nằm đó nên nhánh <code>isAcceptable()</code> chạy lại và <code>srv.accept()</code> không chặn trả về <code>null</code> (10/10 vòng — nổ NPE nếu không kiểm null).</li>
<li><strong>8b — Bật <code>OP_WRITE</code> khi hàng đợi gửi rỗng:</strong> bộ đệm gửi trống của nhân OS gần như lúc nào cũng sẵn sàng nhận byte, nên 100 lượt <code>select(50)</code> thoát ra ngay trong <code>0.49 ms</code> thay vì ngủ ~5.000 ms — đây mới là nguyên nhân đốt 100% một lõi CPU.</li>
<li><strong>8c — Cô lập gói TCP RST (<code>SO_LINGER=0</code>):</strong> trên macOS/Linux ở lần chạy này, gói RST từ client 1 làm <code>sc.read()</code> ném <code>IOException</code> (<code>IOException=1</code>). Tuy nhiên hành vi RST phụ thuộc hệ điều hành và thời điểm (có thể đọc ra <code>read() == -1</code> hoặc ném <code>ClosedChannelException</code>), nên vòng lặp BẮT BUỘC phải gọi <code>k.cancel()</code> và <code>sc.close()</code> ở CẢ nhánh <code>n &lt; 0</code> lẫn khối <code>catch (IOException | CancelledKeyException)</code> theo từng key để client 2 vẫn nhận <code>"PONG"</code>.</li>
</ul>
<h3>Ở công ty &amp; câu phỏng vấn viên sẽ đào sâu ("vì sao?")</h3>
<div class="note-ct">
<p><strong>Sự cố thật &amp; tình huống production đằng sau Chương 5:</strong></p>
<ul>
<li><strong>Lỗ hổng deserialization Apache Commons Collections (2015, Frohoff &amp; Lawrence):</strong> nhiều dịch vụ Java trên production đưa mảng byte từ ngoài vào <code>ObjectInputStream.readObject()</code> vẫn bị thực thi mã từ xa dù đã ép kiểu sang DTO an toàn — vì <code>readObject()</code> của gadget chạy xong <em>trước</em> lệnh ép kiểu (câu 5). Sự cố này thúc đẩy JDK ra mắt JEP 290 (JDK 9) và JEP 415 (JDK 17).</li>
<li><strong>Direct OOM trong container dù biểu đồ Heap "rất đẹp":</strong> lỗi production hay gặp ở dịch vụ dùng Netty / gRPC / Kafka khi đội vận hành chép cờ <code>-XX:+DisableExplicitGC</code> vào lệnh khởi chạy JVM để né dừng GC, rồi gặp <code>OutOfMemoryError: Cannot reserve ... bytes of direct buffer memory</code> trong khi Java Heap mới dùng dưới 30%. Khi tắt explicit GC, <code>Bits.reserveMemory()</code> không thể gọi <code>System.gc()</code> để <code>Cleaner</code> thu hồi các direct buffer hết dùng (câu 7b).</li>
</ul>
</div>
<ul>
<li><strong>"Vì sao <code>ExecutorService.submit()</code> không gọi <code>UncaughtExceptionHandler</code>?"</strong> — <em>Trả lời mẫu:</em> <code>submit()</code> bọc <code>Runnable</code>/<code>Callable</code> vào một <code>FutureTask</code>, và <code>FutureTask.run()</code> bắt toàn bộ <code>Throwable</code> rồi lưu lại bằng <code>setException(ex)</code>. Vì ngoại lệ không hề thoát ra khỏi <code>ThreadPoolExecutor.runWorker()</code>, luồng không chết bất thường nên UEH không bao giờ chạy; lỗi nằm im cho tới khi có người gọi <code>future.get()</code> (nhận <code>ExecutionException</code>) hoặc ghi đè <code>afterExecute()</code>.</li>
<li><strong>"Vì sao bật <code>OP_WRITE</code> khi hàng đợi gửi rỗng lại spin 100% CPU?"</strong> — <em>Trả lời mẫu:</em> <code>OP_WRITE</code> là tín hiệu sẵn sàng theo mức (level-triggered) có nghĩa "bộ đệm gửi trong nhân OS đang còn chỗ trống", KHÔNG phải "ứng dụng đang có byte cần gửi". Khi không có dữ liệu gửi, bộ đệm gửi của nhân gần như lúc nào cũng trống nên <code>epoll</code>/<code>kqueue</code> đánh thức <code>select()</code> ngay lập tức ở mọi vòng; chỉ được bật <code>OP_WRITE</code> khi <code>channel.write()</code> ghi dở còn byte dư và phải tắt ngay khi hàng đợi cạn.</li>
<li><strong>"Vì sao chỉ <code>Path.normalize().startsWith(goc)</code> chưa đủ chống Path Traversal trên production?"</strong> — <em>Trả lời mẫu:</em> <code>normalize()</code> chỉ xử lý thuần túy trên chuỗi đường dẫn — nó thu gọn <code>..</code> và <code>Path.startsWith()</code> chặn được bẫy thư mục anh em kiểu <code>../kho-bi-mat</code>, nhưng không chạm hệ thống tệp nên một symlink nằm trong <code>goc</code> trỏ ra <code>/etc/passwd</code> vẫn lọt (trên Windows còn có tên ngắn 8.3 và phân biệt hoa thường). Với tệp đã tồn tại phải so <code>toRealPath()</code> ở cả hai phía; với tệp chưa tạo thì gọi <code>toRealPath()</code> lên thư mục cha trước rồi mới kiểm <code>startsWith()</code> sau khi resolve.</li>
</ul>
<p>Tiếp theo: Chương 6 mở đầu bằng <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">bài 6.1</a> — Lambda từ bên trong: <code>invokedynamic</code>, <code>LambdaMetafactory</code>, bắt biến và method reference.</p>
<p>📌 Đọc thêm trong đặc tả và Javadoc chính thức phía sau tám câu hỏi này:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS SE 21 — §14.20.3 try-with-resources</span><span class="lc-sub">Quy tắc đóng tài nguyên ngược thứ tự khai báo và gắn ngoại lệ suppressed phía sau câu 1.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.file.Files</span><span class="lc-sub">Giải mã UTF-8 chặt trong Files.readString và thao tác tệp nguyên tử phía sau câu 4.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputFilter.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.io.ObjectInputFilter</span><span class="lc-sub">Bộ lọc allowlist và filter factory của JEP 290/415 chặn chuỗi gadget trước readObject() (câu 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.ByteBuffer</span><span class="lc-sub">Ngữ nghĩa flip(), clear(), compact() và allocateDirect() ngoài heap (câu 6 và 7).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.nio.channels.Selector</span><span class="lc-sub">Vòng đời selectedKeys(), sẵn sàng OP_READ/OP_WRITE và ghép kênh không chặn (câu 8).</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Cau01FinallyTwr: (1) tinhPhi() sets int phi = 100; try { return phi; } finally { phi = 250; }; (2) luuHoaDon() throws IllegalArgumentException in try and executes return \"OK_TAM\" in finally; (3) try (Kenh k1 = new Kenh(\"K1\"); Kenh k2 = new Kenh(\"K2\")) runs a normal body, and BOTH close() methods throw IOException (\"loi-dong-K1\" / \"loi-dong-K2\"). What does the real run print?|||Trong Cau01FinallyTwr: (1) tinhPhi() đặt int phi = 100; try { return phi; } finally { phi = 250; }; (2) luuHoaDon() ném IllegalArgumentException trong try rồi chạy return \"OK_TAM\" trong finally; (3) try (Kenh k1 = new Kenh(\"K1\"); Kenh k2 = new Kenh(\"K2\")) chạy thân try bình thường và CẢ HAI hàm close() đều ném IOException (\"loi-dong-K1\" / \"loi-dong-K2\"). Lần chạy thật in ra gì?",
            "options": [
              "tinhPhi() returns 250; luuHoaDon() throws IllegalArgumentException; TWR throws \"loi-dong-K1\" with \"loi-dong-K2\" suppressed|||tinhPhi() trả 250; luuHoaDon() ném IllegalArgumentException; TWR ném \"loi-dong-K1\" với \"loi-dong-K2\" nằm trong suppressed",
              "tinhPhi() returns 100; luuHoaDon() returns \"OK_TAM\" (swallowing IllegalArgumentException); TWR throws \"loi-dong-K2\" with 1 suppressed (\"loi-dong-K1\")|||tinhPhi() trả 100; luuHoaDon() trả \"OK_TAM\" (nuốt luôn IllegalArgumentException); TWR ném \"loi-dong-K2\" với 1 suppressed (\"loi-dong-K1\")",
              "tinhPhi() returns 100; luuHoaDon() returns \"OK_TAM\"; TWR throws \"loi-dong-K1\" because k1 was declared first, with \"loi-dong-K2\" suppressed|||tinhPhi() trả 100; luuHoaDon() trả \"OK_TAM\"; TWR ném \"loi-dong-K1\" vì k1 khai báo trước, với \"loi-dong-K2\" nằm trong suppressed",
              "tinhPhi() returns 250; luuHoaDon() returns \"OK_TAM\"; TWR throws \"loi-dong-K2\" and discards \"loi-dong-K1\" with zero suppressed exceptions|||tinhPhi() trả 250; luuHoaDon() trả \"OK_TAM\"; TWR ném \"loi-dong-K2\" và bỏ hẳn \"loi-dong-K1\" với 0 ngoại lệ suppressed"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Before `finally`, `javac` copies `phi` (`100`) to a temporary slot, so `phi = 250` does not make `tinhPhi()` return `250`. A `return` in `finally` drops pending `try` exceptions, so `luuHoaDon()` returns `\"OK_TAM\"` instead of throwing `IllegalArgumentException`. `try-with-resources` closes in reverse order: `k2.close()` throws `\"loi-dong-K2\"` as primary, then `k1.close()` throws `\"loi-dong-K1\"`, which compiler-generated code catches and attaches to `\"loi-dong-K2\"` via `addSuppressed()`. Options closing `k1` first or dropping `\"loi-dong-K1\"` miss reverse closing and suppression. Avoid `return` or `throw` in `finally`.|||Trước khi chạy `finally`, `javac` sao chép `phi` (`100`) sang ô tạm nên gán `phi = 250` không khiến `tinhPhi()` trả `250`. Lệnh `return` trong `finally` bỏ qua ngoại lệ đang chờ từ `try`, nên `luuHoaDon()` trả `\"OK_TAM\"` thay vì ném `IllegalArgumentException`. `try-with-resources` đóng ngược thứ tự: `k2.close()` ném `\"loi-dong-K2\"` làm lỗi chính, sau đó `k1.close()` ném `\"loi-dong-K1\"` và mã trình biên dịch sinh ra bắt lỗi đó để gắn vào `\"loi-dong-K2\"` qua `addSuppressed()`. Các ý cho rằng `k1` đóng trước hay bỏ hẳn `\"loi-dong-K1\"` sai quy tắc đóng ngược và gắn lỗi phụ. Tránh đặt `return` hay `throw` trong `finally`."
          },
          {
            "question": "A single-thread ExecutorService installs an UncaughtExceptionHandler (UEH) on its ThreadFactory. Main calls (1) Future<?> f = pool.submit(() -> { throw new IllegalStateException(\"loi-submit\"); }), (2) pool.execute(() -> { throw new IllegalStateException(\"loi-execute\"); }), then checks UEH and calls f.get(). Separately, a ScheduledExecutorService runs scheduleAtFixedRate every 20 ms and throws RuntimeException on run #2 with no try/catch; main sleeps 160 ms. What happens?|||Một ExecutorService một luồng gắn UncaughtExceptionHandler (UEH) trên ThreadFactory. Hàm main gọi (1) Future<?> f = pool.submit(() -> { throw new IllegalStateException(\"loi-submit\"); }), (2) pool.execute(() -> { throw new IllegalStateException(\"loi-execute\"); }), rồi kiểm tra UEH và gọi f.get(). Riêng một ScheduledExecutorService chạy scheduleAtFixedRate mỗi 20 ms và ném RuntimeException ở lần 2 mà không try/catch; main ngủ 160 ms. Chuyện gì xảy ra?",
            "options": [
              "UEH catches both exceptions, `f.get()` returns `null`, and the scheduled task keeps running past run 2|||UEH nhận cả hai ngoại lệ, `f.get()` trả về `null`, còn tác vụ định kỳ tiếp tục chạy qua lần thứ 2",
              "UEH catches zero exceptions, `f.get()` throws `IllegalStateException`, and the scheduled task halts at 2|||UEH nhận 0 ngoại lệ, `f.get()` ném thẳng `IllegalStateException`, còn tác vụ định kỳ dừng ở lần 2",
              "UEH catches `loi-execute`, `f.get()` throws `ExecutionException`, and the scheduled task keeps running|||UEH nhận `loi-execute`, `f.get()` ném `ExecutionException`, còn tác vụ định kỳ chạy tiếp mỗi 20 ms",
              "UEH catches `loi-execute`, `f.get()` throws `ExecutionException`, and the scheduled task halts at 2|||UEH nhận `loi-execute`, `f.get()` ném `ExecutionException`, còn tác vụ định kỳ dừng ở lần 2"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "`pool.submit()` wraps the task in a `FutureTask` that catches `Throwable` via `setException()`, so UEH is skipped and `f.get()` throws `ExecutionException`. By contrast, `pool.execute()` lets `loi-execute` escape the worker thread to UEH, and an uncaught error in `scheduleAtFixedRate()` silently cancels later runs after run 2. UEH neither catches both nor zero errors because `execute()` and `submit()` differ, `f.get()` does not return `null` or raw `IllegalStateException`, and the scheduler does not retry future ticks. In practice, wrap scheduled tasks in `try/catch` or check `Future` in `afterExecute()`.|||`pool.submit()` bọc tác vụ trong `FutureTask` và bắt `Throwable` bằng `setException()`, nên UEH không chạy còn `f.get()` ném `ExecutionException` bọc nguyên nhân. Ngược lại, `pool.execute()` để `loi-execute` thoát khỏi luồng tới UEH, và ngoại lệ không bắt trong `scheduleAtFixedRate()` âm thầm huỷ các lượt sau lần 2. UEH không nhận cả hai hay 0 ngoại lệ vì `execute()` và `submit()` khác cơ chế, `f.get()` không trả `null` hay ném thẳng `IllegalStateException`, còn lịch định kỳ không tự chạy tiếp. Thực tế nên bọc tác vụ bằng `try/catch` hoặc kiểm `Future` trong `afterExecute()`."
          },
          {
            "question": "In Cau03DecoratorGzip: (1a) a BufferedWriter wraps OutputStreamWriter -> GZIPOutputStream (default syncFlush=false) -> ByteArrayOutputStream, writes \"don-hang-ctcache-2026\", and calls ONLY w.flush() before reading with GZIPInputStream; (1b) the same test repeats with new GZIPOutputStream(rawSync, true) (syncFlush=true) calling only flush(); (2) a 256 KB ByteArrayInputStream is read byte-by-byte first directly and then wrapped in BufferedInputStream (default 8 KB). What does the real run report?|||Trong Cau03DecoratorGzip: (1a) một BufferedWriter bọc OutputStreamWriter -> GZIPOutputStream (mặc định syncFlush=false) -> ByteArrayOutputStream, ghi \"don-hang-ctcache-2026\", rồi CHỈ gọi w.flush() trước khi đọc bằng GZIPInputStream; (1b) lặp lại với new GZIPOutputStream(rawSync, true) (syncFlush=true) cũng chỉ gọi flush(); (2) một ByteArrayInputStream 256 KB được đọc từng byte, lần đầu đọc trực tiếp và lần sau bọc BufferedInputStream (mặc định 8 KB). Lần chạy thật báo kết quả nào?",
            "options": [
              "Both `flush()` modes hit `EOFException` at EOF without `close()`, and underlying `read()` drops to 33|||Cả hai mức `flush()` đều gặp `EOFException` khi thiếu `close()`, còn `read()` tầng dưới giảm về 33",
              "Both `flush()` modes emit a complete GZIP stream without `close()`, and underlying `read()` drops to 33|||Cả hai mức `flush()` đều tạo luồng GZIP trọn vẹn không cần `close()`, còn `read()` tầng dưới giảm về 33",
              "`syncFlush=true` completes GZIP on `flush()`, `false` hits `EOFException`, and `read()` stays at 262,145|||`syncFlush=true` hoàn tất GZIP sau `flush()`, `false` gặp `EOFException`, và `read()` giữ nguyên 262.145",
              "`syncFlush=false` returns empty string on `flush()`, `true` hits `EOFException`, and `read()` drops to 1|||`syncFlush=false` trả chuỗi rỗng sau `flush()`, `true` gặp `EOFException`, và `read()` giảm xuống còn 1"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With `syncFlush=false`, `flush()` leaves compressed bytes in `Deflater` after the 10-byte GZIP header, so `GZIPInputStream` throws `EOFException`, not an empty string. With `syncFlush=true`, `flush()` emits a 37-byte partial stream whose payload decodes, yet reading to EOF still throws `EOFException` because the final block and 8-byte CRC32/ISIZE trailer require `finish()` or `close()`. For 256 KB, `BufferedInputStream` refills in 32 chunks of 8 KB plus 1 EOF check, cutting underlying `read()` calls to 33 instead of 262,145 or 1. Close compressed streams via try-with-resources before reading.|||Với `syncFlush=false`, `flush()` giữ dữ liệu nén trong `Deflater` sau 10 byte header GZIP nên `GZIPInputStream` ném `EOFException`, không trả chuỗi rỗng. Với `syncFlush=true`, `flush()` đẩy ra luồng chưa hoàn chỉnh 37 byte đủ giải mã payload, nhưng đọc tới EOF vẫn gặp `EOFException` vì khối kết thúc và đuôi 8 byte CRC32/ISIZE cần `finish()` hoặc `close()`. Do đó `flush()` không hoàn tất luồng GZIP ở cả hai chế độ. Trên 256 KB, `BufferedInputStream` nạp 32 khối 8 KB cộng 1 lần kiểm EOF nên `read()` tầng dưới giảm về 33, không giữ 262.145 hay giảm về 1. Cần đóng luồng nén bằng `try-with-resources` trước khi đọc."
          },
          {
            "question": "In Cau04CharsetVaPath: (1) a file holds the 3 bytes {0x41, (byte) 0xFF, 0x42} (0xFF is invalid UTF-8); main decodes them with new String(bytes, UTF_8) and then with Files.readString(file, UTF_8). (2) Base directory is goc = tmp.resolve(\"kho\").toAbsolutePath().normalize(), and user input is \"../kho-bi-mat/secret.txt\"; main computes dich = goc.resolve(input).normalize() and compares dich.toString().startsWith(goc.toString()) versus dich.startsWith(goc). What does the real run print?|||Trong Cau04CharsetVaPath: (1) một tệp chứa 3 byte {0x41, (byte) 0xFF, 0x42} (0xFF không hợp lệ trong UTF-8); main giải mã bằng new String(bytes, UTF_8) rồi bằng Files.readString(file, UTF_8). (2) Thư mục gốc là goc = tmp.resolve(\"kho\").toAbsolutePath().normalize(), và chuỗi người dùng gửi lên là \"../kho-bi-mat/secret.txt\"; main tính dich = goc.resolve(input).normalize() rồi so sánh dich.toString().startsWith(goc.toString()) với dich.startsWith(goc). Lần chạy thật in ra gì?",
            "options": [
              "Both map `0xFF` to `U+FFFD`, while both `String.startsWith()` and `Path.startsWith()` return `false`|||Cả hai đổi `0xFF` thành `U+FFFD`, còn cả `String.startsWith()` và `Path.startsWith()` trả `false`",
              "Both throw `MalformedInputException`, `String.startsWith()` is `true`, and `Path.startsWith()` is `false`|||Cả hai ném `MalformedInputException`, `String.startsWith()` trả `true`, còn `Path.startsWith()` trả `false`",
              "`new String` uses `U+FFFD`, `readString()` throws, `String.startsWith()` is `true`, `Path` is `false`|||`new String` ra `U+FFFD`, `readString()` ném lỗi, `String.startsWith()` trả `true`, `Path` trả `false`",
              "`new String` throws `MalformedInputException`, `readString()` uses `U+FFFD`, and both checks return `true`|||`new String` ném `MalformedInputException`, `readString()` ra `U+FFFD`, còn cả hai `startsWith()` trả `true`"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "`new String(byte[], UTF_8)` defaults to `CodingErrorAction.REPLACE`, turning invalid `0xFF` into `U+FFFD`, whereas `Files.readString()` uses `CodingErrorAction.REPORT` and throws `MalformedInputException`. After `normalize()`, `dich` is `.../kho-bi-mat/secret.txt`, so `String.startsWith()` returns `true` (sibling-prefix bypass), while `Path.startsWith()` compares whole segments and returns `false`. Thus the two decoders do not behave identically or in reverse, and `normalize()` alone does not make `String.startsWith()` safe. For symlinks, also check `toRealPath()`.|||`new String(byte[], UTF_8)` mặc định dùng `CodingErrorAction.REPLACE` nên đổi `0xFF` thành `U+FFFD`, còn `Files.readString()` dùng `CodingErrorAction.REPORT` và ném `MalformedInputException`. Sau `normalize()`, `dich` là `.../kho-bi-mat/secret.txt` nên `String.startsWith()` trả `true` do trùng tiền tố chuỗi, còn `Path.startsWith()` so theo từng đoạn thư mục nên trả `false`. Do đó hai cách giải mã không hành xử giống hay ngược nhau, và `normalize()` không làm `String.startsWith()` an toàn. Nếu có symlink, cần đối chiếu thêm `toRealPath()`."
          },
          {
            "question": "In Cau05SerializationFilter: (1) normal class PhienGui has constructor counter ctorCount and transient String token = \"MAC-DINH\"; it is serialized and deserialized; (2) record VeXe(String ma, int gia) rejects gia < 0 in its compact constructor, and its serialized bytes are patched so gia becomes -1; (3) rogue class BayDoc sets daChayReadObject = true inside its readObject(), and caller casts (PhienGui) ois.readObject() first without a filter and then with JEP 290 filter \"Cau05SerializationFilter$PhienGui;!*\". Which outcome matches the real run?|||Trong Cau05SerializationFilter: (1) lớp thường PhienGui có biến đếm constructor ctorCount và trường transient String token = \"MAC-DINH\", được serialize rồi deserialize; (2) record VeXe(String ma, int gia) chặn gia < 0 trong compact constructor, và mảng byte đã serialize bị sửa để gia thành -1; (3) lớp lạ BayDoc bật daChayReadObject = true trong readObject(), còn nơi gọi ép kiểu (PhienGui) ois.readObject() lần đầu không bộ lọc và lần sau có bộ lọc JEP 290 \"Cau05SerializationFilter$PhienGui;!*\". Kết quả nào khớp lần chạy thật?",
            "options": [
              "`PhienGui` runs constructor, `VeXe` loads `-1`, and casting throws before `BayDoc.readObject()` runs|||`PhienGui` chạy lại constructor, `VeXe` nhận `-1`, và ép kiểu báo lỗi trước `BayDoc.readObject()`",
              "`PhienGui` skips constructor with `null`, `VeXe` loads `-1`, and the filter throws after `BayDoc.readObject()`|||`PhienGui` bỏ constructor để `null`, `VeXe` nhận `-1`, và bộ lọc ném lỗi sau khi `BayDoc.readObject()` chạy",
              "`PhienGui` keeps `token`, `VeXe` fails validation, and casting stops `BayDoc.readObject()` from running|||`PhienGui` giữ nguyên `token`, `VeXe` báo lỗi kiểm tra, và ép kiểu chặn trước `BayDoc.readObject()`",
              "`PhienGui` skips constructor with `null`, `VeXe` throws, `BayDoc.readObject()` runs unless JEP 290 blocks it|||`PhienGui` bỏ constructor để `null`, `VeXe` ném lỗi, và `BayDoc.readObject()` chạy trừ khi JEP 290 chặn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Standard Java deserialization allocates `PhienGui` without running its constructor or field initializers, leaving `ctorCount=1` and `transient` `token=null`. Java records deserialize via their canonical constructor, so patching `gia` to `-1` throws `InvalidObjectException` rather than loading `-1`. Without a filter, `ois.readObject()` instantiates `BayDoc` and runs `BayDoc.readObject()` before the cast throws `ClassCastException`. A JEP 290 allowlist ending in `!*` checks class descriptors first and throws `InvalidClassException` before `readObject()` runs. Prefer JSON/Protobuf for untrusted data.|||Deserialize chuẩn của Java cấp phát `PhienGui` mà không chạy constructor hay gán khởi tạo trường, nên `ctorCount=1` và trường `transient` `token` thành `null`. Kiểu `record` luôn đi qua canonical constructor nên sửa `gia` thành `-1` sẽ ném `InvalidObjectException` thay vì nhận `-1`. Khi không lọc, `ois.readObject()` vẫn tạo `BayDoc` và chạy `BayDoc.readObject()` trước khi lệnh ép kiểu ném `ClassCastException`. Bộ lọc allowlist JEP 290 kết thúc bằng `!*` chặn ngay tên lớp bằng `InvalidClassException` trước khi `readObject()` chạy. Nên dùng JSON/Protobuf cho dữ liệu không tin cậy."
          },
          {
            "question": "In Cau06ByteBufferCompact (capacity 16): (1) main writes \"HI\" and forgets to call flip(), then checks remaining() and calls get(); (2) two buffers receive \"PING\\nSET k\" (10 bytes), flip(), and read the 5 bytes of \"PING\\n\" (now pos=5, lim=10, cap=16). Buffer A calls clear() before writing the next packet \" 1\\n\" and flipping; Buffer B calls compact() before writing \" 1\\n\" and flipping. What does the real run print?|||Trong Cau06ByteBufferCompact (capacity 16): (1) main ghi \"HI\" rồi quên gọi flip(), sau đó đọc remaining() và gọi get(); (2) hai buffer nhận gói \"PING\\nSET k\" (10 byte), flip(), rồi đọc xong 5 byte của \"PING\\n\" (lúc này pos=5, lim=10, cap=16). Buffer A gọi clear() trước khi ghi gói tiếp \" 1\\n\" rồi flip(); Buffer B gọi compact() trước khi ghi \" 1\\n\" rồi flip(). Lần chạy thật in ra gì?",
            "options": [
              "No `flip()` throws `BufferUnderflowException`, `clear()` keeps `\"SET k 1\\n\"`, and `compact()` gives `\" 1\\n\"`|||Quên `flip()` ném `BufferUnderflowException`, `clear()` cho ra `\"SET k 1\\n\"`, còn `compact()` ra `\" 1\\n\"`",
              "No `flip()` reads byte `0`, `clear()` drops `\"SET k\"` for `\" 1\\n\"`, and `compact()` gives `\"SET k 1\\n\"`|||Quên `flip()` đọc byte `0`, `clear()` mất `\"SET k\"` thành `\" 1\\n\"`, còn `compact()` ra `\"SET k 1\\n\"`",
              "No `flip()` still reads `'H'` at start, while both `clear()` and `compact()` yield `\"SET k 1\\n\"`|||Quên `flip()` vẫn đọc `'H'` từ đầu mảng, còn cả `clear()` lẫn `compact()` đều ra `\"SET k 1\\n\"`",
              "No `flip()` reads `'H'`, `clear()` zeroes bytes, and `compact()` throws `BufferOverflowException`|||Quên `flip()` đọc `'H'`, `clear()` xoá trắng mảng, còn `compact()` ném `BufferOverflowException`"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "After putting `\"HI\"`, `position=2` and `limit=16`, so skipping `flip()` leaves `remaining=14` and `get()` reads the untouched zero byte at index 2 rather than throwing or reading `'H'`. Calling `clear()` resets `position=0, limit=16` without moving or zeroing bytes, so `\" 1\\n\"` overwrites the start and loses `\"SET k\"`. By contrast, `compact()` shifts the 5 unread bytes `\"SET k\"` to index 0..4 and sets `position=5, limit=16`, so appending `\" 1\\n\"` yields `\"SET k 1\\n\"` without overflowing. For TCP NIO read loops, use write -> `flip()` -> read -> `compact()`.|||Sau khi ghi `\"HI\"`, `position=2` và `limit=16`, nên quên `flip()` khiến `remaining=14` và `get()` đọc byte 0 chưa ghi tại chỉ số 2 chứ không ném lỗi hay đọc `'H'`. Gọi `clear()` đặt lại `position=0, limit=16` mà không dời hay xoá mảng, nên ghi `\" 1\\n\"` đè lên đầu và làm mất `\"SET k\"`. Ngược lại, `compact()` dồn 5 byte chưa đọc `\"SET k\"` về chỉ số 0..4 và đặt `position=5, limit=16`, nên nối `\" 1\\n\"` sẽ ra trọn `\"SET k 1\\n\"` mà không tràn đệm. Trên vòng đọc TCP NIO, hãy đi đúng trình tự ghi -> `flip()` -> đọc -> `compact()`."
          },
          {
            "question": "Cau07DirectOom runs with java -Xmx64m -XX:MaxDirectMemorySize=4m and keeps allocating 1 MB ByteBuffer.allocateDirect(...) blocks in a List until it crashes. At the moment OutOfMemoryError is thrown, Java Heap is only 4 MB / 64 MB. Why did it crash, and why can adding -XX:+DisableExplicitGC make Direct OOM happen even earlier in production?|||Cau07DirectOom chạy với java -Xmx64m -XX:MaxDirectMemorySize=4m và liên tục cấp phát các khối 1 MB ByteBuffer.allocateDirect(...) giữ trong một List cho tới khi lỗi. Tại thời điểm ném OutOfMemoryError, Java Heap mới dùng 4 MB / 64 MB. Vì sao chương trình vẫn OOM, và vì sao thêm cờ -XX:+DisableExplicitGC trên production còn có thể làm Direct OOM xảy ra sớm hơn?",
            "options": [
              "Direct buffers use off-heap RAM capped by `MaxDirectMemorySize`, and the flag blocks `Cleaner` `System.gc()`|||Direct buffer cấp phát ngoài heap theo `MaxDirectMemorySize`, còn cờ này chặn `System.gc()` của `Cleaner`",
              "Direct buffers allocate in Young Gen capped at 4 MB by `-Xmx64m`, and the flag blocks Minor GC collections|||Direct buffer cấp phát ở Young Gen trong heap giới hạn 4 MB theo `-Xmx64m`, còn cờ này chặn Minor GC",
              "Direct buffers allocate in Metaspace capped by `MaxDirectMemorySize`, and the flag blocks class unloading|||Direct buffer cấp phát trong Metaspace theo `MaxDirectMemorySize`, còn cờ này chặn việc dỡ lớp trên JVM",
              "Direct buffers fail once a `List` holds over 3 arrays with `hasArray()`, and the flag affects heap buffers|||Direct buffer lỗi khi `List` giữ quá 3 mảng có `hasArray()`, còn cờ này tác động lên buffer trên heap"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "`DirectByteBuffer` stores its payload in native off-heap memory (`hasArray=false`), tracked by `BufferPoolMXBean(\"direct\")` and capped by `-XX:MaxDirectMemorySize` (4 MB), not `-Xmx`, Young Gen, or Metaspace. When direct memory is full, `Bits.reserveMemory()` invokes `System.gc()` so `Cleaner` can reclaim unreachable buffers; `-XX:+DisableExplicitGC` turns that call into a no-op, triggering Direct OOM earlier when heap is mostly empty. It does not block Minor GC or class unloading, nor is there a 3-buffer `List` limit. Pool direct buffers and avoid `-XX:+DisableExplicitGC`.|||`DirectByteBuffer` lưu dữ liệu ở bộ nhớ native ngoài heap (`hasArray=false`), được `BufferPoolMXBean(\"direct\")` theo dõi và giới hạn bởi `-XX:MaxDirectMemorySize` (4 MB) chứ không nằm trong `-Xmx`, Young Gen hay Metaspace. Khi đầy, `Bits.reserveMemory()` gọi `System.gc()` để `Cleaner` dọn các buffer không còn tham chiếu; `-XX:+DisableExplicitGC` vô hiệu hoá lời gọi này nên dễ gây Direct OOM sớm lúc Heap còn trống. Cờ này không chặn Minor GC hay dỡ lớp, và không có giới hạn 3 buffer trong `List`. Nên tái dùng direct buffer và tránh `-XX:+DisableExplicitGC`."
          },
          {
            "question": "In Cau08SelectorTraps (single-threaded NIO Selector on 127.0.0.1:18878), main reproduces three situations: (1) accepts one client WITHOUT calling it.remove() on selectedKeys(), then runs 10 more select(5) iterations; (2) registers OP_READ | OP_WRITE on a socket whose send queue is empty and runs 100 iterations of select(50); (3) client 1 sends TCP RST (SO_LINGER=0) while client 2 sends \"PING\\n\", and the loop catches IOException | CancelledKeyException per key. Which result matches the real run?|||Trong Cau08SelectorTraps (Selector NIO một luồng trên 127.0.0.1:18878), main tái hiện ba tình huống: (1) accept một client NHƯNG quên gọi it.remove() trên selectedKeys(), rồi chạy thêm 10 vòng select(5); (2) đăng ký OP_READ | OP_WRITE trên một socket có hàng đợi gửi rỗng và chạy 100 lượt select(50); (3) client 1 gửi TCP RST (SO_LINGER=0) trong khi client 2 gửi \"PING\\n\", còn vòng lặp bọc catch (IOException | CancelledKeyException) theo từng key. Kết quả nào khớp lần chạy thật?",
            "options": [
              "`accept()==null` occurs 0/10 times, 100 `select(50)` sleep ~5,000 ms, and client 1 RST crashes Selector|||`accept()==null` xảy ra 0/10 vòng, 100 `select(50)` ngủ ~5.000 ms, và RST của client 1 làm sập Selector",
              "`accept()==null` occurs 10/10 times, 100 `select(50)` sleep ~5,000 ms, and client 2 receives `\"PONG\"`|||`accept()==null` xảy ra 10/10 vòng, 100 `select(50)` ngủ ~5.000 ms, còn client 2 nhận được `\"PONG\"`",
              "`accept()==null` occurs 10/10 times, 100 `select(50)` spin immediately, and client 2 still receives `\"PONG\"`|||`accept()==null` xảy ra 10/10 vòng, 100 `select(50)` trả về ngay tức thì, còn client 2 vẫn nhận được `\"PONG\"`",
              "`accept()==null` occurs 0/10 times, 100 `select(50)` spin immediately, and RST returns `read()==-1` cleanly|||`accept()==null` xảy ra 0/10 vòng, 100 `select(50)` trả về ngay, còn RST trả `read()==-1` không lỗi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "`Selector` adds ready keys to `selectedKeys()` without removing processed ones, so omitting `it.remove()` re-enters `isAcceptable()` and hits `accept()==null` on all 10 wakeups, not 0/10. Leaving `OP_WRITE` armed on an empty send buffer causes `select(50)` to return immediately and burn CPU instead of sleeping ~5,000 ms, because the kernel buffer has space. Per-key `catch (IOException | CancelledKeyException)` isolates client 1's reset (which can throw `IOException`, not just `read()==-1`) so client 2 gets `\"PONG\"`. Call `it.remove()`, arm `OP_WRITE` only on partial writes, and guard each key.|||`Selector` chỉ thêm key sẵn sàng vào `selectedKeys()` chứ không tự xoá, nên quên `it.remove()` khiến vòng lặp đi lại vào `isAcceptable()` và gặp `accept()==null` cả 10/10 vòng thay vì 0/10. Giữ `OP_WRITE` khi bộ đệm gửi trống làm `select(50)` trả về ngay và đốt CPU thay vì ngủ ~5.000 ms, vì bộ đệm nhân còn chỗ ghi. Khối `catch` theo từng key cô lập lỗi reset của client 1 (có thể ném `IOException` chứ không chỉ trả `read()==-1`) để client 2 vẫn nhận `\"PONG\"`. Luôn gọi `it.remove()`, chỉ bật `OP_WRITE` khi ghi dở và bọc `try/catch` từng key."
          }
        ]
      },
    },
  ],
};
