/**
 * java-core-chuyen-sau — Chapter 12 — Performance and production diagnostics / Chương 12 — Hiệu năng và chẩn đoán production
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T21:30. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Performance and production diagnostics|||Chương 12 — Hiệu năng và chẩn đoán production",
  description: "Đo cho đúng, rồi tìm nguyên nhân bằng JFR, thread dump và heap dump.",
  lessons: [
    {
      title: "12.1 — Measuring correctly: why naive benchmarks lie, JMH, latency percentiles and Little’s law|||12.1 — Đo cho đúng: vì sao benchmark ngây thơ nói dối, JMH, phân vị độ trễ và định luật Little",
      slug: "jvc-12-1-do-hieu-nang-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Chứng minh trực tiếp trên JDK 21 vì sao benchmark vòng for nói dối (DCE, gộp hằng, OSR, ô nhiễm hồ sơ kiểu), cách JMH khắc phục, toán học của phân vị p99 và khuếch đại độ trễ đuôi, định luật Little cho ThreadPoolExecutor và quy trình đo trước — sửa sau.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.1 — Measuring right: naive benchmarks, JMH, percentiles & Little's law|||12.1 — Đo cho đúng: benchmark ngây thơ, JMH, phân vị độ trễ và định luật Little
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Measuring Performance Correctly</span>
<h2>Stop trusting naive <code>for</code> loops: prove how HotSpot fools benchmarks, use JMH, read p99, and size pools with Little's Law</h2>
<p class="lead">Before you tune a single line of Java code or open a profiler, you have to trust your ruler. On the JVM, wrapping a <code>for</code> loop in two timestamps can produce a number that is off by 100,000× — because the HotSpot C2 compiler literally deletes dead work, folds constants, swaps stack frames mid-loop via OSR, or changes inlining when two tests share one JVM. By the end of this lesson you will reproduce five real JVM measurement traps on JDK 21, understand what OpenJDK JMH does under the hood, reason accurately about p99 tail-latency amplification, verify Little's Law (<code>L = λ · W</code>) on a live <code>ThreadPoolExecutor</code>, and apply a disciplined "measure first, fix second" workflow in production and 3–4 year Java interviews.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">OS 15.6 — Honest benchmarking</a> introduced warm-up, run-to-run variance, best-of-N vs percentiles, and Gil Tene's <em>coordinated omission</em> (closed-loop vs open-loop load tools); <a href="/courses/spring-boot/learn?lessonSlug=sb-16-3-do-tai">Spring Boot 16.3 — Load testing and profiling</a> showed how to load-test a live HTTP API with k6, read <code>pg_stat_statements</code>, and avoid cold-JVM HTTP measurements. <strong>We do not repeat those load-generator demos here.</strong> Instead, this lesson goes straight inside the JVM: the exact HotSpot optimizations that ruin Java microbenchmarks (Dead Code Elimination, Constant Folding, OSR, type-profile pollution), how JMH defeats them, tail-latency math for fan-out calls and cross-pod aggregation, and Little's Law verified empirically on <code>ThreadPoolExecutor</code>.</p></div>

<h3>1. Why naive Java benchmarks lie: five traps hiding inside the JVM</h3>
<p><strong>Everyday analogy:</strong> timing a Java loop with two timestamps is like trying to weigh a cat that refuses to sit still — except even worse, imagine the scale notices you never write the weight down and decides to display <code>0.0 kg</code> to save electricity! Unlike an ahead-of-time compiled C binary where machine code is fixed before the program starts, HotSpot watches your code run, optimizes it dynamically across tiers (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Lesson 1.5</a>), and aggressively deletes anything that has no observable side effect.</p>

<p><strong>Real-world scenario:</strong> during an internship or SWP391/OJT code review, a developer opens a pull request claiming "switching this key-hashing helper from Stream to a plain loop made it 80× faster" and pastes a 10-line <code>main()</code> method with <code>System.currentTimeMillis()</code> around a loop. Half the time, the "winner" only won because it ran <em>second</em> (after the JVM warmed up), or because C2 deleted the unused computation altogether. Ship that change blindly and production latency does not budge — or gets worse.</p>

<p>Here are the five JVM-level traps that corrupt almost every hand-written Java microbenchmark:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Wrong clock — <code>currentTimeMillis()</code> vs <code>nanoTime()</code></div><div class="lz-nsub"><code>currentTimeMillis()</code> reads the wall-clock time (millisecond granularity, can jump backward on NTP sync). Elapsed time MUST use monotonic <code>System.nanoTime()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cold JVM &amp; tiered warm-up</div><div class="lz-nsub">The first iterations run in the interpreter and C1 (Tier 3) while classes load and JIT compiler threads burn CPU; steady-state C2 (Tier 4) arrives only after thousands of executions.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">On-Stack Replacement (OSR)</div><div class="lz-nsub">Putting millions of iterations inside one giant loop forces HotSpot to swap the stack frame mid-loop (<code>%</code> in <code>-XX:+PrintCompilation</code>), mixing interpreter, compilation pause, and OSR-compiled code in a single timer reading.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dead Code Elimination (DCE) &amp; Constant Folding</div><div class="lz-nsub">If a loop's result is never observed, C2 proves zero side effects and deletes the entire loop. If inputs are compile-time constants, C2 evaluates the answer once and skips the work.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Type-profile pollution (missing JVM fork)</div><div class="lz-nsub">Benchmarking 3 implementations of an interface inside the same JVM turns a fast monomorphic (inlined) call site into a megamorphic virtual call — penalizing later tests unfairly.</div></div></div>
</div>

<h3>2. Seeing Dead Code Elimination and Constant Folding live on JDK 21</h3>
<p><strong>What if</strong> you benchmark a pure CPU function like a 64-bit hash mixer (<code>mix64</code>, the kind you might use inside CTCache's hash table) across 10,000,000 iterations, but forget to use the return value — or accidentally feed it fixed constants? Let us measure all three cases side by side on JDK 21 (measured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores — numbers on your machine will vary; shown from a representative run):</p>

<pre><code class="language-java"><span class="tok-comment">// chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</span>
class DceAndConstantFolding {
    private static volatile long blackhole;

    static long mix64(long z) {
        z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
        z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
        return z ^ (z &gt;&gt;&gt; 31);
    }

    <span class="tok-comment">// TRAP 1: Return value discarded -&gt; C2 deletes the entire loop!</span>
    static void deadLoop(int iters, long seed) {
        long x = seed;
        for (int i = 0; i &lt; iters; i++) {
            mix64(x + i);
        }
    }

    <span class="tok-comment">// TRAP 2: Compile-time constant inputs -&gt; C2 folds/hoists the calculation!</span>
    static long constantFoldedLoop(int iters) {
        long res = 0;
        for (int i = 0; i &lt; iters; i++) {
            res = mix64(123456789L) + mix64(987654321L);
        }
        return res;
    }

    <span class="tok-comment">// HONEST: Dependent chain returned and written to a volatile sink</span>
    static long realWorkLoop(int iters, long seed) {
        long acc = seed;
        for (int i = 0; i &lt; iters; i++) {
            acc = mix64(acc + i);
        }
        return acc;
    }
}</code></pre>

<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</code></pre>
<div class="out">=== 1. Clock resolution: currentTimeMillis() vs nanoTime() ===
Single mix64() -&gt; currentTimeMillis delta = 0 ms | nanoTime delta = 1208 ns

=== 2. Dead Code Elimination (DCE) &amp; Constant Folding (10,000,000 iters/round) ===
Round | deadLoop (ms) | constFold (ms) | realWork (ms) | realWork ns/op
    1 |       38.6233 |        62.5395 |       44.5792 |           4.46
    2 |        0.0516 |         0.0747 |       44.4376 |           4.44
    3 |        0.0012 |         0.0003 |       42.7787 |           4.28
    4 |        0.0004 |         0.0003 |       42.9275 |           4.29
    5 |        0.0004 |         0.0003 |       43.0586 |           4.31
    6 |        0.0003 |         0.0002 |       42.7310 |           4.27
Final blackhole checksum = -565891722597963541</div>

<p>Stare at those numbers in Round 6 — they are astonishing. All three loops asked the JVM to execute <strong>10,000,000 iterations</strong>:</p>
<ul>
  <li>In <strong>Round 1</strong>, <code>deadLoop</code> took <strong>38.62 ms</strong> and <code>constFold</code> took <strong>62.54 ms</strong> — because Round 1 still includes interpreter execution, JIT compilation overhead, and mid-loop OSR; only from the subsequent invocations onward do the methods run the fully optimized C2 machine code from the start.</li>
  <li>By <strong>Round 3–6</strong> (C2 Tier 4), <code>deadLoop</code> collapsed to <strong>0.0003 ms</strong> (300 nanoseconds total!) and <code>constFold</code> collapsed to <strong>0.0002 ms</strong> (200 nanoseconds total!) — while the honest <code>realWorkLoop</code> stayed rock-solid at <strong>42.73 ms</strong> (<strong>4.27 ns/op</strong>).</li>
  <li><strong>Inside the JVM:</strong> C2 inlined <code>mix64</code> into <code>deadLoop</code>, built its Sea-of-Nodes intermediate representation, noticed no output of <code>mix64</code> escaped to heap, return value, or any memory barrier, and deleted the entire counted loop down to a single <code>return</code>! In <code>constantFoldedLoop</code>, C2 evaluated <code>mix64(123456789L) + mix64(987654321L)</code> at JIT compile time into one 64-bit constant and hoisted it completely out of the loop. A developer comparing <code>deadLoop</code> against <code>realWorkLoop</code> would falsely conclude it is <strong>over 100,000× faster</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring elapsed time with <code>System.currentTimeMillis()</code> or comparing two <code>nanoTime()</code> values directly with <code>&lt;</code> / <code>&gt;</code>.</strong> First, <code>currentTimeMillis()</code> reported <code>0 ms</code> for a 1,208 ns operation above, and because it reads the OS wall clock, an NTP sync, a manual clock change, or a VM time jump can even make <code>t1 - t0</code> negative! Second, <code>System.nanoTime()</code> is monotonic with an arbitrary origin (it can even be negative!) and wraps around every ~292 years: to measure elapsed duration, simply subtract <code>long elapsed = t1 - t0;</code> (and note <code>elapsed</code> can legitimately be <code>0</code> if an operation finishes within one clock tick). Whenever you need to <em>compare</em> two timestamps safely across wraparound, the Javadoc of <code>System.nanoTime()</code> requires subtracting first and comparing the difference to zero — write <code>t1 - t0 &lt; 0</code> rather than <code>t1 &lt; t0</code> (for example, check a timeout deadline with <code>System.nanoTime() - deadline &gt;= 0</code> instead of <code>System.nanoTime() &gt;= deadline</code>).</p></div>

<h3>3. On-Stack Replacement (OSR) and type-profile pollution: why one loop and one JVM lie</h3>
<p><strong>Everyday analogy for OSR:</strong> imagine driving a car down the highway at 40 km/h when mechanics leap onto the hood, unbolt the slow engine, and bolt in a turbo engine <em>without ever stopping the car</em>. That is <strong>On-Stack Replacement (OSR)</strong>: when a method is called only <em>once</em> (like a naive benchmark inside <code>main()</code>) yet contains a huge loop, HotSpot counts loop back-edges, compiles the loop body mid-flight, maps every local variable from the interpreter stack frame into CPU registers, and jumps straight into compiled machine code at the loop header.</p>

<p><strong>Inside JVM bytecode &amp; <code>-XX:+PrintCompilation</code> (Demo 2):</strong> compile <code>02-osr-and-warmup.java</code> with <code>javac</code> so compilation logs stay clean, inspect the bytecode of <code>naiveSingleGiantLoop</code> with <code>javap -c -p</code>, and run it with <code>-XX:+PrintCompilation</code>:</p>

<pre><code class="language-bash">javac -d chay/jvc-12-1-do-hieu-nang-dung/build chay/jvc-12-1-do-hieu-nang-dung/02-osr-and-warmup.java
javap -c -p chay/jvc-12-1-do-hieu-nang-dung/build/OsrAndWarmup.class
java -cp chay/jvc-12-1-do-hieu-nang-dung/build -XX:+PrintCompilation OsrAndWarmup osr
java -cp chay/jvc-12-1-do-hieu-nang-dung/build OsrAndWarmup warmup</code></pre>

<p>First, look at the bytecode of <code>naiveSingleGiantLoop</code> (excerpt from <code>02c-javap-osr.txt</code>):</p>
<div class="out">  static long naiveSingleGiantLoop(int);
    Code:
       0: invokestatic  #11                 // Method java/lang/System.nanoTime:()J
       3: lstore_1
       4: lconst_1
       5: lstore_3
       6: iconst_0
       7: istore        5
       9: iload         5
      11: iload_0
      12: if_icmpge     28
      15: lload_3
      16: iload         5
      18: invokestatic  #17                 // Method hashStep:(JI)J
      21: lstore_3
      22: iinc          5, 1
      25: goto          9
      28: invokestatic  #11                 // Method java/lang/System.nanoTime:()J
      31: lload_1
      32: lsub
…</div>

<p>Now watch <code>-XX:+PrintCompilation</code> while that exact single loop runs (excerpt from <code>02a-osr-printcomp.txt</code>):</p>
<div class="out">35    7       3       OsrAndWarmup::hashStep (27 bytes)
35    8       4       OsrAndWarmup::hashStep (27 bytes)
35    7       3       OsrAndWarmup::hashStep (27 bytes)   made not entrant
36    9 %     3       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)
36   10       3       OsrAndWarmup::naiveSingleGiantLoop (42 bytes)
36   11 %     4       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)
37    9 %     3       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)   made not entrant
138   11 %     4       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)   made not entrant
…
40000000): 103.868 ms (2.60 ns/op)</div>

<p>Match those two outputs line by line! Bytecode offset <strong><code>9</code></strong> (<code>9: iload 5</code>, target of the back-edge <code>25: goto 9</code>) is the exact loop header! In <code>-XX:+PrintCompilation</code>, HotSpot literally printed <code>% 3 OsrAndWarmup::naiveSingleGiantLoop @ 9</code> (C1 OSR entry at bytecode index 9) followed immediately in the same millisecond (still at <code>36 ms</code>) by <code>% 4 OsrAndWarmup::naiveSingleGiantLoop @ 9</code> (C2 OSR entry at bytecode index 9), with the superseded <code>% 3</code> compilation marked <code>made not entrant</code> at <code>37 ms</code>. The <code>%</code> flag means OSR! And why is OSR bad for benchmarking? Three reasons: (1) your single timer reading mixes interpreted startup, C1 OSR, compilation overhead, and C2 OSR into one blurry number (<code>2.60 ns/op</code>); (2) OSR-compiled methods enter mid-method with arbitrary interpreter state, so C2 often cannot apply the same aggressive loop-hoisting or null-check eliminations as a normal method entry; and (3) notice at <code>138 ms</code> HotSpot marked the OSR code <code>made not entrant</code> once the loop finished.</p>

<p>By contrast, running separate method invocations in warm-up batches (<code>02b-warmup-rounds.txt</code>) lets us observe the warm-up curve clearly and discard the cold rounds:</p>
<div class="out">Round | elapsed (ms) |   ns/op
    1 |        3.770 |    3.77
    2 |        2.968 |    2.97
    3 |        2.554 |    2.55
    4 |        2.513 |    2.51
    5 |        2.550 |    2.55
    6 |        2.499 |    2.50
    7 |        2.510 |    2.51
    8 |        2.547 |    2.55
    9 |        2.537 |    2.54
   10 |        2.488 |    2.49
sink = 724151169848689131</div>

<p>Rounds 1–2 (3.77 → 2.97 ns/op) are still warming up; Rounds 3–10 stabilize cleanly around <strong>2.49–2.55 ns/op</strong> (variance ~2%). Any claim of a "1% speedup" inside that ±2% noise band is meaningless.</p>

<p><strong>Trap 5 — Type-profile pollution across tests in one JVM (Demo 3):</strong> what if you compare three implementations of a <code>KeyScorer</code> interface (<code>XorScorer</code>, <code>AddShiftScorer</code>, <code>RotateScorer</code>) by calling them back-to-back inside a single <code>main()</code> method? HotSpot records how many concrete classes have ever appeared at a virtual/interface call site (<code>scorers[i &amp; mask].score(keys[i])</code>):</p>
<ul>
  <li><strong>Monomorphic (1 class seen):</strong> C2 inserts a cheap class-guard and <strong>inlines</strong> the target method completely!</li>
  <li><strong>Bimorphic (2 classes seen):</strong> C2 can still emit a 2-way inline branch.</li>
  <li><strong>Megamorphic (≥ 3 classes seen):</strong> C2 gives up on inlining and falls back to an indirect virtual/interface dispatch (vtable/itable lookup) on <em>every single call</em> — even if you later pass an array containing 100% <code>XorScorer</code>!</li>
</ul>

<p>Watch the <strong>exact same code and exact same <code>onlyXor</code> array</strong> run in a fresh JVM versus a JVM previously touched by all three classes (<code>03-profile-pollution-fork.java</code>):</p>
<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/03-profile-pollution-fork.java monomorphic
java chay/jvc-12-1-do-hieu-nang-dung/03-profile-pollution-fork.java polluted</code></pre>
<div class="out">Fresh JVM (monomorphic XorScorer)  | avg =  0.86 ns/op | best =  0.84 ns/op</div>
<div class="out">Polluted JVM (megamorphic XorScorer) | avg =  2.89 ns/op | best =  2.85 ns/op</div>

<p><strong>0.86 ns/op vs 2.89 ns/op — a 3.36× slowdown on identical code and identical data!</strong> The ONLY difference was whether two other implementations ran earlier in the same JVM process. That single experiment explains why serious Java benchmarking <strong>must fork a brand-new JVM process</strong> for every benchmark and every trial.</p>

<h3>4. What JMH does differently from your <code>for</code> loop</h3>
<p><strong>JMH (Java Microbenchmark Harness)</strong> is the official OpenJDK microbenchmarking framework built by the same JVM engineers (led by Aleksey Shipilëv) who understand every HotSpot C2 optimization trick. Instead of asking you to hand-write warm-up loops and hope C2 doesn't outsmart you, JMH uses an annotation processor at compile time to generate a battle-tested harness around your <code>@Benchmark</code> methods.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Generate</span><span class="lz-t">Annotation processor</span><span class="lz-d">At build time, JMH generates wrapper classes, padded <code>@State</code> subclasses (preventing false sharing), and tight measurement loops outside your method.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · @Fork</span><span class="lz-t">Isolated child JVMs</span><span class="lz-d">The host JVM spawns fresh child JVM processes per benchmark/fork — wiping type profiles, heap layout, and JIT decisions completely clean.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · @Warmup</span><span class="lz-t">Discard cold phase</span><span class="lz-d">Runs timed warm-up iterations (e.g., 5 × 1s) so C1/C2 compilation, inlining, and caches reach steady state before recording begins.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · @Measurement</span><span class="lz-t">Blackhole &amp; stats</span><span class="lz-d">Feeds results into return values or <code>Blackhole.consume()</code> to defeat DCE, runs across multiple iterations &amp; forks, and prints score ± 99.9% confidence error.</span></div>
</div>

<p>Here is an idiomatic JMH benchmark comparing two key-mixing functions for CTCache <em>(this snippet requires the external <code>org.openjdk.jmh</code> library — not executed directly in this sandbox)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative JMH benchmark (requires org.openjdk.jmh:jmh-core &amp; jmh-generator-annprocess — not executed here)</span>
import org.openjdk.jmh.annotations.*;
import org.openjdk.jmh.infra.Blackhole;
import java.util.concurrent.TimeUnit;

@BenchmarkMode(Mode.AverageTime)              <span class="tok-comment">// or Throughput, SampleTime (percentiles), SingleShotTime</span>
@OutputTimeUnit(TimeUnit.NANOSECONDS)
@Warmup(iterations = 5, time = 1, timeUnit = TimeUnit.SECONDS)
@Measurement(iterations = 5, time = 1, timeUnit = TimeUnit.SECONDS)
@Fork(value = 2, jvmArgsAppend = {"-Xms512m", "-Xmx512m"})
@State(Scope.Thread)                          <span class="tok-comment">// one state instance per worker thread (padded against false sharing)</span>
public class KeyMixBenchmark {

    @Param({"1024", "65536"})                 <span class="tok-comment">// test multiple input sizes automatically</span>
    private int tableSize;

    private long seed;                        <span class="tok-comment">// mutable @State field defeats Constant Folding!</span>

    @Setup(Level.Iteration)
    public void resetSeed() {
        seed = 0x9e3779b97f4a7c15L + tableSize;
    }

    <span class="tok-comment">// Returning a value implicitly feeds it into JMH's Blackhole -&gt; defeats DCE</span>
    @Benchmark
    public long splitMix64() {
        long z = ++seed;
        z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
        z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
        return z ^ (z &gt;&gt;&gt; 31);
    }

    <span class="tok-comment">// When a benchmark produces multiple values, pass them to Blackhole</span>
    @Benchmark
    public void mixTwoKeys(Blackhole bh) {
        long a = ++seed;
        long b = seed * 31L;
        bh.consume((a ^ (a &gt;&gt;&gt; 16)) &amp; (tableSize - 1));
        bh.consume((b ^ (b &gt;&gt;&gt; 16)) &amp; (tableSize - 1));
    }
}</code></pre>

<p><strong>Inside JMH — six design choices worth knowing for senior interviews:</strong></p>
<table>
  <thead>
    <tr><th>JMH feature</th><th>What it prevents / solves</th><th>Watch out for</th></tr>
  </thead>
  <tbody>
    <tr><td><code>@Fork(value = 2..5)</code></td><td>Eliminates cross-benchmark type-profile pollution (Demo 3) and captures run-to-run JVM layout variance.</td><td>Never publish results from <code>@Fork(0)</code> (only for attaching an IDE debugger).</td></tr>
    <tr><td><code>return</code> / <code>Blackhole</code></td><td>Defeats Dead Code Elimination (Demo 1). On modern JVMs (JDK 17+), JMH uses <em>Compiler Blackholes</em> (a JVM intrinsic command) to eliminate almost all blackhole call overhead.</td><td>Avoid calling <code>bh.consume()</code> inside a huge manual <code>for</code> loop — let JMH drive the invocation loop, or accept the per-call cost.</td></tr>
    <tr><td><code>@State</code> (<code>Benchmark</code> vs <code>Thread</code>)</td><td>Supplies non-constant fields (defeating Constant Folding) and automatically pads fields to prevent false sharing (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>).</td><td>Putting <code>static final</code> constants inside <code>@Benchmark</code> bypasses <code>@State</code> and re-enables constant folding!</td></tr>
    <tr><td><code>@Setup(Level.*)</code></td><td><code>Trial</code> (once per fork), <code>Iteration</code> (before each 1s iteration), <code>Invocation</code> (before every single call).</td><td><code>Level.Invocation</code> adds microsecond synchronization overhead — NEVER use it for nanosecond methods!</td></tr>
    <tr><td><code>@BenchmarkMode</code></td><td><code>Throughput</code> (ops/s), <code>AverageTime</code> (ns/op), <code>SampleTime</code> (prints p50/p90/p99/p99.9!), <code>SingleShotTime</code> (cold start).</td><td><code>AverageTime</code> hides latency spikes; switch to <code>SampleTime</code> when tail latency matters.</td></tr>
    <tr><td>Built-in profilers (<code>-prof gc</code>, <code>-prof jfr</code>)</td><td><code>-prof gc</code> reports <code>gc.alloc.rate.norm</code> (bytes allocated per operation!) — often more revealing than nanoseconds alone.</td><td>Always inspect allocation rate alongside time: a "fast" method allocating 400 B/op may crush GC in production.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting a JMH microbenchmark to predict end-to-end production latency.</strong> Microbenchmarks measure an isolated CPU snippet sitting warm in L1/L2 cache with zero network, zero database contention, and zero competing threads. Making a helper 3 ns faster in JMH means nothing if the endpoint spends 45 ms waiting on an unindexed SQL query or a saturated connection pool. Use JMH to compare two <em>hot-path</em> data structures or algorithms (like serializers, parsers, hash tables in CTCache) <strong>after</strong> a profiler like JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Lesson 12.2</a>) has already proven that method is your bottleneck.</p></div>

<h3>5. Averages lie: p99, tail-latency amplification, and the forbidden <code>avg(p99)</code></h3>
<p><strong>Everyday analogy:</strong> ninety-nine students sit in an FPTU auditorium with 500,000 VND in their wallets. One billionaire walks through the door. The <em>average</em> wealth in the room jumps into the billions, yet 99% of people still cannot afford a new laptop! Latency behaves in the mirror-image way: if 98% of your API requests hit an in-memory cache in 1–2 ms and 2% stall for 120–200 ms on a GC pause or database lock, the <strong>mean</strong> looks deceptively healthy (~4.5 ms), while 1 in every 50 users experiences a painful freeze.</p>

<p>Even more insidious in backend architecture is <strong>tail-latency amplification</strong> (famously documented by Jeff Dean &amp; Luiz André Barroso in <em>"The Tail at Scale"</em>, Communications of the ACM, 2013). Suppose your Spring Boot gateway receives one user request and fans out in parallel (via <code>CompletableFuture.allOf</code>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Lesson 9.3</a>) to <code>N</code> independent shards or microservices, and waits for all of them to finish. Even if <em>each</em> shard is 99% fast (only 1% chance of hitting a ≥ 80 ms tail), the probability that the overall request stays fast is <code>0.99^N</code>, so the probability that <strong>at least one shard is slow</strong> is <code>1 - 0.99^N</code>:</p>
<ul>
  <li>At <code>N = 1</code> shard: only <strong>1.0%</strong> of requests are slow.</li>
  <li>At <code>N = 10</code> shards: <code>1 - 0.99^10 ≈ 9.6%</code> — nearly 1 in 10 requests is slow!</li>
  <li>At <code>N = 50</code> shards: <code>1 - 0.99^50 ≈ 39.5%</code> — almost <strong>4 out of 10</strong> requests hit the tail!</li>
</ul>

<p><strong>Run it step by step (Demo 4):</strong> verify all three percentile traps — (1) mean hiding p99, (2) fan-out tail amplification matching <code>1 - 0.99^N</code>, and (3) why averaging pre-computed p99s across two servers gives a mathematically broken number:</p>
<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/04-percentiles-and-fanout.java</code></pre>
<div class="out">=== 1. Mean vs Percentiles (20,000 reqs: 98% fast 1-2 ms, 2% tail 120-200 ms) ===
mean =  4.46 ms | p50 =  1.50 ms | p95 =  1.97 ms | p99 = 157.55 ms | p99.9 = 194.86 ms | max = 199.97 ms

=== 2. Tail-Latency Amplification: Fan-Out to N Parallel Shards (each 1% slow &gt;= 80 ms) ===
Fan-out N | Theory 1-0.99^N | Observed &gt;=80ms | mean (ms) | p50 (ms) | p95 (ms) | p99 (ms)
        1 |            1.0% |            0.9% |      2.42 |     1.50 |     1.96 |     2.00
        5 |            4.9% |            5.1% |      6.90 |     1.88 |    80.79 |   113.26
       10 |            9.6% |            9.6% |     11.32 |     1.94 |    99.41 |   115.74
       30 |           26.0% |           26.1% |     27.80 |     1.99 |   113.22 |   118.63
       50 |           39.5% |           39.3% |     41.16 |     2.00 |   115.90 |   119.22

=== 3. Why You MUST NOT Average Percentiles Across Nodes ===
Node A (10,000 reqs) p99 =    5.0 ms
Node B (   100 reqs) p99 =  500.0 ms
WRONG: avg(p99_A, p99_B) =  252.5 ms
RIGHT: true merged p99   =    5.0 ms (only 2 slow reqs out of 10,100 = 0.02%)</div>

<p>Look at Section 2 of the output: at <code>N = 50</code> parallel shards, <strong>p50 is still 2.00 ms</strong> (so median looks great!), yet <strong>39.3% of all users</strong> hit ≥ 80 ms and <strong>p95 skyrocketed from 1.96 ms to 115.90 ms</strong>! And look at Section 3: Node A handled 10,000 requests with <code>p99 = 5.0 ms</code> while a low-traffic canary Node B handled 100 requests with 2 slow hits (<code>p99 = 500.0 ms</code>). Taking <code>avg(5.0, 500.0) = 252.5 ms</code> is completely bogus — across all 10,100 requests, only 2 were slow (0.02%), so the true cluster p99 is still <strong>5.0 ms</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — averaging percentiles across pods or time windows in Grafana/Prometheus.</strong> Percentiles are <em>not</em> additive or linear: <code>avg(p99_pod1, p99_pod2)</code> and <code>max(p99_1min)</code> do not equal the fleet p99! Always record latency into <strong>mergeable histograms</strong> (such as <strong>HdrHistogram</strong> in Java benchmarks or Micrometer/Prometheus <code>_bucket</code> counters via <code>publishPercentileHistogram()</code>), sum the bucket counts across pods first (<code>sum by (le) (rate(..._bucket[5m]))</code>), and compute <code>histogram_quantile(0.99, ...)</code> last.</p></div>

<h3>6. Little's Law for thread pools and queues: <code>L = λ · W</code></h3>
<p><strong>Everyday analogy:</strong> stand outside a bubble-tea shop near campus. Suppose <code>λ = 20</code> students walk in every minute, and each student spends an average of <code>W = 3</code> minutes inside (waiting in line + getting their drink). How many students are inside the shop on average? <code>L = 20 × 3 = 60</code> students! Notice something magical: you did not need to know whether students arrive evenly or in bursts, or whether some drinks take 1 minute and others take 5 minutes — as long as the shop is stable (students leave at the same average rate they enter), <strong><code>L = λ · W</code></strong> holds unconditionally.</p>

<p>John D. C. Little proved this theorem in 1961, and it is the single most practical equation for sizing Java thread pools, database connection pools (HikariCP), and understanding saturation:</p>
<ul>
  <li><strong><code>L</code></strong> = average number of requests currently in-flight inside the boundary (executing threads <code>L_s</code> + waiting in queue <code>L_q</code>).</li>
  <li><strong><code>λ</code> (lambda)</strong> = average arrival / completion rate in steady state (requests per second).</li>
  <li><strong><code>W</code></strong> = average residence time inside the boundary in seconds (queue wait <code>W_q</code> + execution/service time <code>W_s</code>).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Arrival rate <code>λ</code></span><span class="lz-v">Incoming requests per second entering your service (e.g., <code>200 req/s</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Bounded Queue (<code>L_q = λ · W_q</code>)</span><span class="lz-v">Requests waiting in <code>ArrayBlockingQueue</code> for a free worker thread. When utilization approaches 100%, <code>W_q</code> explodes like a hockey stick.</span></div>
<div class="lz-layer"><span class="lz-k">Worker Pool (<code>L_s = λ · W_s ≤ N</code>)</span><span class="lz-v">Active threads in <code>ThreadPoolExecutor</code>. Since active threads cannot exceed pool size <code>N</code>, maximum sustainable throughput has a hard ceiling: <strong><code>λ_max = N / W_s</code></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Total System (<code>L = L_q + L_s</code>)</span><span class="lz-v">Total in-flight concurrency equals <code>λ · (W_q + W_s) = λ · W</code>. If <code>λ &gt; N / W_s</code>, queue fills up and tasks are rejected (or cause OOM with an unbounded queue!).</span></div>
</div>

<p><strong>Connecting back to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Lesson 9.1</a>:</strong> Goetz's formula (<code>N_cpu × U_cpu × (1 + W/C)</code>) gave a CPU-oriented starting guess. Little's Law answers the operational capacity question directly: <em>"Given target traffic <code>λ</code> and measured service time <code>W_s</code>, how many concurrent slots <code>L_s = λ · W_s</code> do I need — and what breaks if downstream latency doubles?"</em></p>

<p><strong>What if</strong> your Spring Boot API runs a 32-thread pool serving <code>λ = 200 req/s</code> with normal downstream service time <code>W_s = 50 ms</code> (0.05 s)? Normally, you need only <code>L_s = 200 × 0.05 = 10</code> active threads — plenty of headroom (ceiling <code>32 / 0.05 = 640 req/s</code>). Now suppose a missing database index or slow third-party payment gateway increases <code>W_s</code> tenfold to <code>500 ms</code> (0.50 s). Instantly, your 32-thread ceiling drops to <code>λ_max = 32 / 0.50 = 64 req/s</code>! Since <code>200 &gt; 64</code>, the system crosses 100% utilization: either your bounded queue rejects 136 req/s (HTTP 503), or an unbounded queue (<code>Executors.newFixedThreadPool</code>!) balloons in heap until <code>OutOfMemoryError</code> kills the pod.</p>

<p><strong>Inside JDK 21 source — an observer-effect warning in <code>ThreadPoolExecutor</code>:</strong> when monitoring <code>L</code> on a live thread pool, be careful with <code>pool.getActiveCount()</code>! Look at <code>ngu-canh/jdk-src/ThreadPoolExecutor.java</code> (lines 1839–1851):</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ThreadPoolExecutor.java (OpenJDK 21.0.9, lines 1839–1851)</span>
public int getActiveCount() {
    final ReentrantLock mainLock = this.mainLock;
    mainLock.lock();
    try {
        int n = 0;
        for (Worker w : workers)
            if (w.isLocked())
                ++n;
        return n;
    } finally {
        mainLock.unlock();
    }
}</code></pre>

<p><code>getActiveCount()</code> acquires the pool's global <code>mainLock</code> and iterates over every <code>Worker</code>! Polling it thousands of times per second adds lock contention to the very pool you are measuring. In Demo 5 below, we track instantaneous in-flight concurrency <code>L(t)</code> lock-free with an <code>AtomicInteger</code> (or <code>LongAdder</code> under extreme contention) instead.</p>

<p><strong>Run it step by step (Demo 5):</strong> prove Little's Law on a live JDK 21 <code>ThreadPoolExecutor(poolSize = 8, queueCap = 64, AbortPolicy)</code> using realistic Poisson arrivals and variable service times (mean target <code>W_s = 20 ms</code>) across three regimes (comfortable, near saturation strictly below the measured ceiling, and overloaded):</p>

<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/05-littles-law-threadpool.java</code></pre>
<div class="out">ThreadPoolExecutor: poolSize=8, queueCap=64, target mean W_s=20 ms -&gt; nominal ceiling = 400 req/s

Warm-up (discarded)
  ok=100, rejected=0 | lambda=186.6 req/s | W_s=6.85 ms, W_q=0.03 ms, W_avg=6.88 ms | W_p99=10.56 ms
  Little's Law: lambda * W = 1.28 in-flight | sampled L = 1.36 in-flight | measured ceiling = 1167.8 req/s (util ~16%)
--- Measured regimes ---
Regime 1 — Comfortable (target 200 req/s)
  ok=600, rejected=0 | lambda=193.7 req/s | W_s=25.68 ms, W_q=0.85 ms, W_avg=26.53 ms | W_p99=41.76 ms
  Little's Law: lambda * W = 5.14 in-flight | sampled L = 5.14 in-flight | measured ceiling = 311.6 req/s (util ~62%)
Regime 2 — Near saturation (target 280 req/s)
  ok=1000, rejected=0 | lambda=276.8 req/s | W_s=25.67 ms, W_q=7.80 ms, W_avg=33.46 ms | W_p99=70.88 ms
  Little's Law: lambda * W = 9.26 in-flight | sampled L = 9.30 in-flight | measured ceiling = 311.7 req/s (util ~89%)
Regime 3 — Overloaded (target 500 req/s &gt; ceiling!)
  ok=676, rejected=324 | lambda=304.7 req/s | W_s=25.95 ms, W_q=179.80 ms, W_avg=205.75 ms | W_p99=250.38 ms
  Little's Law: lambda * W = 62.68 in-flight | sampled L = 62.77 in-flight | measured ceiling = 308.3 req/s (util ~99%)</div>

<p>Read every single line of that real JDK 21 output — it teaches four lessons at once:</p>
<ol>
  <li><strong>Measure real <code>W_s</code>, never assume it:</strong> even though we asked for a 20 ms mean via <code>LockSupport.parkNanos</code>, OS timer wakeup overshoot made actual <code>W_s ≈ 25.7–26.0 ms</code>! That shifted the <em>true</em> ceiling from the nominal <code>8 / 0.020 = 400 req/s</code> down to <strong><code>8 / 0.0257 ≈ 308–312 req/s</code></strong>. Because of that real ceiling, Regime 1 at 200 req/s is already at <strong>~62% utilization</strong> (not 50%!), and Regime 3 hit a brick wall right at <strong>304.7 req/s</strong>!</li>
  <li><strong>Little's Law matches reality within ~1% — even under random bursts:</strong>
    <ul>
      <li>Regime 1: <code>λ · W = 5.14</code> vs sampled <code>L = 5.14</code></li>
      <li>Regime 2: <code>λ · W = 9.26</code> vs sampled <code>L = 9.30</code></li>
      <li>Regime 3: <code>λ · W = 62.68</code> vs sampled <code>L = 62.77</code></li>
    </ul>
  </li>
  <li><strong>The queueing hockey stick — and why "0 rejections" can still fool you:</strong> in Regime 2 (target <code>280 req/s</code>, actual <code>λ = 276.8 req/s</code>, <strong>~89% utilization</strong> — genuinely below the ~312 req/s ceiling in steady state with <strong>0 rejections</strong>), average queue wait <code>W_q</code> jumped <strong>9.2×</strong> from <strong>0.85 ms to 7.80 ms</strong> and <code>W_p99</code> climbed from <strong>41.76 ms to 70.88 ms</strong>. Running pools near 90% utilization hurts tail latency long before errors appear. <strong>Important caveat:</strong> seeing <code>rejected = 0</code> in a short benchmark does <em>not</em> prove you are below the ceiling! If you send a slightly overloaded rate (say 330 req/s against a ~312 req/s ceiling, ~106% load) for only 2 seconds, the ~36-request surplus fits inside a 64-slot queue with zero rejections while queue wait climbs non-stop without ever reaching steady state. Always compare arrival rate against measured <code>N / W_s</code> and verify queue wait stabilizes over time.</li>
  <li><strong>Overload hits the wall:</strong> in Regime 3 (500 req/s &gt; ~308 req/s ceiling), throughput could NOT exceed <strong>304.7 req/s</strong> — the remaining <strong>324 tasks were slammed with <code>RejectedExecutionException</code></strong> while <code>W_q</code> exploded to <strong>179.80 ms</strong> (<code>W_p99 = 250.38 ms</code>) and the pool + queue stayed nearly full (<code>L ≈ 62.7</code> out of <code>8 + 64 = 72</code> total slots).</li>
</ol>

<div class="callout warn"><p><strong>Security &amp; abuse angle — exploiting Little's Law for cheap Denial of Service:</strong> an attacker does not need a botnet sending 100,000 req/s to knock your backend offline. If an endpoint lets a user trigger a slow query or heavy regex that stretches <code>W_s</code> from 20 ms to 4,000 ms (200× slower), then on a 50-thread Tomcat pool, just <code>λ = 50 / 4.0 = 12.5 req/s</code> from a single laptop completely fills all 50 threads (<code>L = 50</code>) and locks out every legitimate customer! Defense: enforce strict timeouts (HTTP read timeout, JDBC/statement timeout), cap input sizes, isolate expensive endpoints in separate bulkhead pools, use bounded queues with load shedding (fast HTTP 503/429), and apply per-IP/user rate limits.</p></div>

<h3>7. "Measure first, fix second" — and comparing with Node.js</h3>
<p>Donald Knuth's famous remark is often half-quoted as "premature optimization is the root of all evil". The full sentence is far wiser: <em>"We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%."</em> And how do you tell which 3% actually matters? <strong>You measure before you touch the code.</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Target</span><span class="lz-t">Define a concrete SLA</span><span class="lz-d">Write down a falsifiable goal: e.g., "GET /items p99 &lt; 50 ms at 300 req/s", not "make it faster".</span></div>
<div class="lz-step"><span class="lz-k">2 · Baseline</span><span class="lz-t">Measure before editing</span><span class="lz-d">Record p50/p95/p99, throughput, error rate, and environment (JDK, CPU, heap, data size) cleanly after warm-up.</span></div>
<div class="lz-step"><span class="lz-k">3 · Profile</span><span class="lz-t">Find the real 3%</span><span class="lz-d">Use JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Lesson 12.2</a>), thread dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>), or heap dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>) to locate the actual bottleneck.</span></div>
<div class="lz-step"><span class="lz-k">4 · Isolate</span><span class="lz-t">Change ONE thing</span><span class="lz-d">Apply one targeted fix (algorithm, pool config, allocation reduction — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">Lesson 12.5</a>) so you know what caused the delta.</span></div>
<div class="lz-step"><span class="lz-k">5 · Verify</span><span class="lz-t">Re-measure &amp; decide</span><span class="lz-d">Run the exact same benchmark again. Keep the change only if improvement clearly exceeds run-to-run variance and justifies any added complexity.</span></div>
</div>

<p><strong>Coming from Node.js (cuongthai.com stack):</strong> every single principle from this lesson maps straight over to Node.js and V8:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Node.js equivalent of System.nanoTime() (monotonic) vs System.currentTimeMillis() (wall clock)</span>
const wallMs = Date.now();                 <span class="tok-comment">// wall clock — NEVER use for elapsed benchmark time</span>
const t0 = process.hrtime.bigint();        <span class="tok-comment">// monotonic nanoseconds (like System.nanoTime())</span>
<span class="tok-comment">// ... work ...</span>
const elapsedNs = process.hrtime.bigint() - t0;
<span class="tok-comment">// Or performance.now() for high-res monotonic milliseconds</span></code></pre>
<p>Just like HotSpot's C1/C2, V8 runs an interpreter (Ignition) and optimizing compilers (Maglev / TurboFan) that warm up, eliminate dead code, and suffer inline-cache (IC) megamorphic slowdown when too many object shapes hit the same property access — which is why Node.js microbenchmark tools like <code>mitata</code> or <code>tinybench</code> exist as JMH's cousins. And Little's Law applies identically to your Express + PostgreSQL VPS: even though JavaScript runs on a single event loop, your <code>pg.Pool</code> (default 10 connections) and <code>libuv</code> thread pool (<code>UV_THREADPOOL_SIZE = 4</code>) are likewise bounded by an approximate throughput ceiling of <code>λ_max ≈ poolSize / W_s</code>.</p>

<h3>8. How teams do this in production</h3>
<ul>
  <li><strong>No evidence, no merge for "perf PRs":</strong> strong backend teams require any performance PR to attach reproducible before/after numbers (JMH report with <code>-prof gc</code> for library hot paths, or staging load-test p50/p95/p99 at fixed arrival rate for endpoints) plus environment specs (JDK version, CPU, heap flags).</li>
  <li><strong>Keep JMH in a separate module:</strong> put JMH benchmarks in <code>benchmarks/</code> (or a dedicated Gradle/Maven module) so JMH dependencies and generated harness classes never bloat production containers.</li>
  <li><strong>Histogram-backed SLOs in observability:</strong> in Spring Boot + Micrometer, enable <code>management.metrics.distribution.percentiles-histogram.http.server.requests=true</code> rather than client-side pre-computed percentiles — so Prometheus/Grafana can validly merge buckets across all Kubernetes pods and alert on true fleet p99.</li>
  <li><strong>Capacity planning before traffic spikes:</strong> before a flash sale or registration rush, plug peak expected traffic <code>λ_peak</code> and <strong>average</strong> service/residence time <code>W_avg</code> measured at that load into <code>L = λ · W</code> at <em>every</em> tier (Tomcat threads, HikariCP DB pool, Redis/downstream HTTP pool) to get average concurrency <code>L_avg</code>, then add separate headroom on top for bursts and tail variance (for example sizing pools so utilization stays ≤ 60–70%). Remember that Little's Law holds strictly for <em>average</em> <code>W</code> — computing <code>λ_peak · W_p95</code> is only a conservative rule-of-thumb heuristic, not Little's Law. Never blindly crank Tomcat threads from 200 to 2,000 when PostgreSQL only has 20 connections — that just moves the queue into HikariCP, raises context-switching overhead, and makes <code>W</code> worse!</li>
  <li><strong>Know when to stop:</strong> when a service meets its SLO with healthy headroom (utilization &lt; 60–70%), stop micro-optimizing and invest engineering time in readability, correctness, and observability.</li>
</ul>
<div class="note-ct"><p><strong>Connecting to our capstone project CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">Lab 12.6</a>):</strong> in the Chapter 12 lab and milestone, you will write a disciplined benchmark harness for CTCache's GET/SET pipeline — with proper warm-up, p50/p95/p99 reporting, Little's Law pool validation, and before/after profiling via JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Lesson 12.2</a>).</p></div>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Fresher] Why should you measure elapsed time with <code>System.nanoTime()</code> instead of <code>System.currentTimeMillis()</code> — and why is a plain <code>for</code> loop around <code>nanoTime()</code> still unreliable?</strong><br>
    <em>Model answer:</em> <code>System.currentTimeMillis()</code> reads wall-clock time with coarse millisecond granularity and can jump forward or backward when the OS syncs NTP, producing zero or negative durations. <code>System.nanoTime()</code> is a monotonic high-resolution clock meant specifically for elapsed durations. Even with <code>nanoTime()</code>, a naive <code>for</code> loop still lies because HotSpot mixes cold interpreted runs with JIT compilation (warm-up and OSR), may delete unused computations via Dead Code Elimination, or fold constants.<br>
    <em>Follow-up "why":</em> Can <code>System.nanoTime()</code> return a negative value, and how should you compare two readings?<br>
    <em>Short answer:</em> Yes — its origin is arbitrary (even negative) and it wraps around as a signed 64-bit integer. For elapsed duration, simply subtract <code>t1 - t0</code> (which can legitimately be <code>0</code>). When comparing two timestamps across wraparound, always subtract first and compare the difference to zero — per the Javadoc, write <code>t1 - t0 &lt; 0</code> instead of <code>t1 &lt; t0</code> (e.g., check a deadline with <code>System.nanoTime() - deadline &gt;= 0</code>) — and never compare <code>nanoTime()</code> values across two different JVMs or machines.<br>
    <em>Common mistake:</em> Saying <code>nanoTime()</code> returns nanoseconds since January 1, 1970 (Unix epoch) — that is completely false!</li>

  <li><strong>[1–2 years] Explain Dead Code Elimination (DCE), Constant Folding, and On-Stack Replacement (OSR) in HotSpot, and how JMH defeats each one.</strong><br>
    <em>Model answer:</em> <strong>DCE</strong> occurs when C2 proves a calculation's output is never used and deletes the loop entirely (as we measured: 42.7 ms collapsing to 0.0003 ms). <strong>Constant Folding</strong> evaluates expressions on compile-time constants once during JIT compilation instead of on every iteration. <strong>OSR</strong> compiles a hot loop inside a single long-running method invocation mid-flight (marked <code>%</code> in <code>-XX:+PrintCompilation</code>), mixing cold startup, compilation pause, and suboptimal OSR code into one reading. JMH defeats DCE by consuming return values or explicit <code>Blackhole.consume()</code> calls, defeats constant folding by reading mutable <code>@State</code> fields, and avoids OSR skew by running dedicated <code>@Warmup</code> iterations in generated harness loops before <code>@Measurement</code>.<br>
    <em>Follow-up "why":</em> Why shouldn't you use <code>@Setup(Level.Invocation)</code> on a 10-nanosecond benchmark?<br>
    <em>Short answer:</em> <code>Level.Invocation</code> pauses and synchronizes around every single call, adding microseconds of harness overhead that completely dwarfs a 10-nanosecond operation.<br>
    <em>Common mistake:</em> Thinking assigning the result to a local variable or printing only outside an unused branch stops DCE (if the variable is never returned or written to a visible sink/Blackhole, C2 still deletes it).</li>

  <li><strong>[1–2 years] Why does JMH spawn separate child JVM processes via <code>@Fork</code> instead of running Benchmark A and Benchmark B in the same JVM?</strong><br>
    <em>Model answer:</em> HotSpot collects global runtime type profiles at every call site. If Benchmark A runs alone, an interface call like <code>scorer.score(k)</code> is <strong>monomorphic</strong> (1 class seen) so C2 inlines it directly. If Benchmark B and C then pass two more implementations through the same call site in the same JVM, it degrades to <strong>megamorphic</strong> (≥ 3 classes) — forcing virtual/interface dispatch and slowing identical code down by 3×+ (as Demo 3 measured: 0.86 ns/op vs 2.89 ns/op). Forking isolates JIT profiles, heap layout, and GC state across benchmarks and across statistical trials.<br>
    <em>Follow-up "why":</em> What is the difference between monomorphic, bimorphic, and megamorphic call sites in HotSpot?<br>
    <em>Short answer:</em> 1 concrete type (inlined with a cheap type check), 2 concrete types (can still inline a 2-way guard), and 3+ concrete types (falls back to indirect vtable/itable dispatch, losing inlining and downstream optimizations).<br>
    <em>Common mistake:</em> Thinking <code>@Fork</code> is only about clearing RAM/GC between runs and missing JIT profile pollution.</li>

  <li><strong>[3–4 years] Why is averaging <code>p99</code> across 4 backend instances mathematically wrong, and how does tail-latency amplification impact a microservice that fans out to 20 downstream calls?</strong><br>
    <em>Model answer:</em> Percentiles are non-linear order statistics that depend on both the traffic volume and the full latency distribution of each node; averaging a busy node's <code>p99 = 5 ms</code> (10,000 reqs) with a light node's <code>p99 = 500 ms</code> (100 reqs) yields a meaningless <code>252.5 ms</code> when the true merged p99 is <code>5 ms</code>. For fan-out, if an endpoint calls 20 independent services in parallel and waits for all 20, and each service has a 1% chance of being slow, the probability that at least one sub-call is slow is <code>1 - 0.99^20 ≈ 18.2%</code> — so nearly 1 in 5 users suffers the downstream p99!<br>
    <em>Follow-up "why":</em> How do production monitoring stacks aggregate percentiles across pods accurately, and how do teams mitigate fan-out tail latency?<br>
    <em>Short answer:</em> Aggregate by summing mergeable histogram buckets (HdrHistogram or Prometheus <code>_bucket</code> counters) across pods first, then compute <code>histogram_quantile</code>. Mitigate fan-out tails with strict per-call timeouts, caching/batching to cut fan-out <code>N</code>, circuit breakers/fallbacks, or hedged requests (only for idempotent reads when headroom permits).<br>
    <em>Common mistake:</em> Proposing a weighted average of p99s by request count — even a <em>weighted</em> average of percentiles is still mathematically wrong!</li>

  <li><strong>[3–4 years] A Spring Boot service runs a 50-thread pool handling <code>λ = 400 req/s</code> with average service time <code>W_s = 80 ms</code>. A downstream payment API slows down so average service time <code>W_s</code> jumps to <code>220 ms</code>. Apply Little's Law — and explain whether raising the thread pool from 50 to 500 fixes the outage.</strong><br>
    <em>Model answer:</em> At normal service time <code>W_s = 0.08 s</code>, required active worker concurrency is <code>L_s = 400 × 0.08 = 32</code> threads (safely below 50; ceiling <code>λ_max = 50 / 0.08 = 625 req/s</code>). Once <code>W_s</code> climbs to <code>0.22 s</code>, handling 400 req/s would require <code>L_s = 400 × 0.22 = 88</code> active threads, while the 50-thread pool's ceiling collapses to <code>λ_max = 50 / 0.22 ≈ 227 req/s</code>! Since <code>400 &gt; 227</code>, the queue saturates, queue wait <code>W_q</code> skyrockets, and requests either reject (bounded queue) or trigger OOM (unbounded queue). Note that <code>λ_max = N / W_s</code> must use <em>service time</em> <code>W_s</code> (time a worker thread is held), not total response time <code>W = W_q + W_s</code>: if your measured <code>W</code> already includes queue wait, you cannot compute the ceiling as <code>N / W</code>. Simply bumping the pool to 500 threads only helps <em>if</em> the downstream payment API and your database pool can absorb 88+ concurrent calls; if the downstream is the overloaded bottleneck, 500 threads will hammer it harder, stretch <code>W_s</code> even further, exhaust HikariCP connections, and worsen the cascade!<br>
    <em>Follow-up "why":</em> What should you actually do in production instead of blindly raising the thread count?<br>
    <em>Short answer:</em> Isolate the payment call in its own bulkhead/timeout + circuit breaker, shed excess load early (fast 503/429) once concurrency hits a safe cap, and fix or scale the actual downstream bottleneck (or switch to async/queue-based processing if the business flow allows).<br>
    <em>Common mistake:</em> Treating <code>L = λ · W</code> as if increasing <code>L</code> (threads) magically keeps <code>W_s</code> constant when downstream resources are already saturated — or plugging total response time <code>W</code> (including queue wait <code>W_q</code>) into <code>N / W</code> as if it were the pool ceiling.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>java chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</code> on your own machine. Then edit <code>deadLoop</code> to accumulate <code>long acc = 0; acc += mix64(x + i);</code> <em>without</em> returning or storing <code>acc</code> into <code>blackhole</code>, and re-run — verify whether C2 still deletes the entire loop!</li>
  <li>Compile and run <code>02-osr-and-warmup.java</code> with <code>-XX:+PrintCompilation</code> (as shown in Section 3) and locate the <code>%</code> OSR lines for <code>OsrAndWarmup::naiveSingleGiantLoop</code>; match the <code>@ N</code> bytecode index to the <code>goto N</code> loop header in <code>javap -c -p</code>.</li>
  <li>Run both modes of <code>03-profile-pollution-fork.java</code> (<code>monomorphic</code> vs <code>polluted</code>). Now modify <code>mixed</code> to contain only <strong>2</strong> concrete classes (<code>XorScorer</code> and <code>AddShiftScorer</code> — bimorphic!) instead of 3, <strong>keeping the array length at 4</strong>: <code>new KeyScorer[] { new XorScorer(), new AddShiftScorer(), new XorScorer(), new AddShiftScorer() }</code> (because <code>sumScores</code> indexes with bitmask <code>mask = scorers.length - 1</code>, which requires a power-of-2 length — if you simply delete <code>RotateScorer</code> to leave 3 elements, <code>mask = 2</code> makes <code>i &amp; 2</code> visit only indices 0 and 2, so <code>AddShiftScorer</code> is never called and the test silently collapses back to monomorphic!). Compare the resulting <code>ns/op</code> across monomorphic, bimorphic, and megamorphic.</li>
  <li>Run <code>04-percentiles-and-fanout.java</code> and add <code>N = 20</code> and <code>N = 100</code> to the <code>fanouts</code> array; check whether observed <code>&gt;=80ms</code> matches <code>1 - 0.99^N</code> (≈ 18.2% and ≈ 63.4%).</li>
  <li>Run <code>05-littles-law-threadpool.java</code>, then change <code>poolSize</code> from <code>8</code> to <code>16</code> while keeping <code>serviceMs = 20</code>: predict the new measured ceiling from your machine's <code>W_s</code> before running, then verify Regime 3 (500 req/s) drops to <code>rejected = 0</code> and <code>lambda * W ≈ sampled L</code> still holds!</li>
</ol>
<p><strong>Done when:</strong> you observe <code>deadLoop</code> stay at sub-millisecond even with an unused local accumulator, match the <code>%</code> OSR bytecode index to <code>javap -c</code>, measure the monomorphic vs bimorphic vs megamorphic gap in Demo 3, and confirm Regime 3 drops to 0 rejections when doubling <code>poolSize</code> to 16 in Demo 5.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dead Code Elimination — DCE</span><span class="v">JIT optimization that deletes computations whose results have no observable side effects, collapsing naive benchmark loops to ~0 ns.</span></div>
  <div class="kv"><span class="k">Constant Folding</span><span class="v">Evaluating expressions over compile-time constants once during compilation instead of repeating them on every loop iteration.</span></div>
  <div class="kv"><span class="k">On-Stack Replacement — OSR</span><span class="v">HotSpot mechanism (marked <code>%</code> in <code>-XX:+PrintCompilation</code>) that compiles a hot loop mid-flight and swaps the running stack frame without exiting the method.</span></div>
  <div class="kv"><span class="k">Profile Pollution (Monomorphic vs Megamorphic)</span><span class="v">Running ≥ 3 concrete implementations through one call site in the same JVM degrades it from inlined monomorphic to virtual megamorphic dispatch.</span></div>
  <div class="kv"><span class="k">JMH &amp; Blackhole</span><span class="v">OpenJDK's official Java Microbenchmark Harness; uses <code>@Fork</code>, <code>@Warmup</code>, <code>@State</code>, and <code>Blackhole.consume()</code> to defeat JIT traps.</span></div>
  <div class="kv"><span class="k">Latency Percentile (p50 / p95 / p99)</span><span class="v">Threshold below which 50/95/99% of requests finish; reveals tail stalls that arithmetic mean hides.</span></div>
  <div class="kv"><span class="k">Tail-Latency Amplification</span><span class="v">When one request fans out to <code>N</code> parallel calls each with tail probability <code>p</code>, the chance of hitting the tail grows to <code>1 - (1 - p)^N</code>.</span></div>
  <div class="kv"><span class="k">Little's Law (<code>L = λ · W</code>)</span><span class="v">In any stable queueing system, average concurrency <code>L</code> equals arrival rate <code>λ</code> times average residence time <code>W</code>, imposing ceiling <code>λ_max = poolSize / W_s</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Measure elapsed time with <code>System.nanoTime()</code>, never <code>currentTimeMillis()</code>:</strong> wall clocks are coarse and non-monotonic; subtract <code>t1 - t0</code> for durations and compare differences against zero (e.g., <code>t1 - t0 &lt; 0</code>) rather than comparing raw timestamps.</li>
  <li><strong>Naive <code>for</code> loops lie dramatically on HotSpot:</strong> we measured C2 collapsing 10M iterations from 42.7 ms to 0.0003 ms (DCE) and 0.0002 ms (Constant Folding), triggering mid-loop OSR (<code>%</code> at bytecode <code>@ 9</code>), and slowing identical code 3.36× (0.86 → 2.89 ns/op) via megamorphic profile pollution when benchmarks share a JVM.</li>
  <li><strong>Use OpenJDK JMH for Java microbenchmarks:</strong> isolate JVMs with <code>@Fork</code>, discard cold tiers with <code>@Warmup</code>, read inputs from <code>@State</code>, defeat DCE with return values or <code>Blackhole</code>, and always check allocation rate with <code>-prof gc</code>.</li>
  <li><strong>Read p95/p99, never mean — and never average percentiles:</strong> 2% tail stalls hide inside a 4.46 ms mean while p99 hits 157.55 ms; 50-way fan-out amplifies a 1% tail to ~39.5% of all users; aggregate across pods by summing histogram buckets first.</li>
  <li><strong>Size pools and spot saturation with Little's Law (<code>L = λ · W</code>):</strong> real <code>ThreadPoolExecutor</code> capacity caps at <code>λ_max = N / W_s</code> using <em>measured</em> average <code>W_s</code>; running near 90% utilization already multiplies queue wait <code>W_q</code> long before rejections appear — and zero rejections in a short run does not prove you are below the ceiling.</li>
  <li><strong>Measure first, profile second, change one thing, verify:</strong> micro-optimizing cold code wastes time; next in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Lesson 12.2</a> we use JDK Flight Recorder to locate the real bottlenecks in production.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JMH — Java Microbenchmark Harness</span><span class="lc-sub">Official JMH repository and the famous jmh-samples suite demonstrating DCE, constant folding, Blackhole, @State, @Fork, and profilers.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tools Reference — java command &amp; JVM options</span><span class="lc-sub">Official reference for HotSpot diagnostic and JIT flags such as -XX:+PrintCompilation and compiler tuning options.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ThreadPoolExecutor</span><span class="lc-sub">Official specification of core/max pool size, bounded queues, rejection policies, and pool metrics.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — ThreadPoolExecutor.java</span><span class="lc-sub">Inspect getActiveCount() acquiring mainLock and execute() routing tasks through workers and queues.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Oracle's official guide to diagnosing JVM performance, memory, and thread issues in production.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Đo hiệu năng cho đúng</span>
<h2>Đừng tin vòng <code>for</code> ngây thơ: chứng minh cách HotSpot đánh lừa benchmark, dùng JMH, đọc p99 và định cỡ pool bằng định luật Little</h2>
<p class="lead">Trước khi tối ưu một dòng mã Java hay mở công cụ đo hiệu năng (profiler), bạn phải tin được cây thước trong tay mình. Trên JVM, bọc một vòng <code>for</code> bằng hai mốc thời gian có thể cho ra con số sai lệch tới 100.000 lần — vì trình biên dịch JIT HotSpot C2 có thể xoá sạch đoạn tính toán thừa, gộp hằng số ngay lúc biên dịch, tráo khung ngăn xếp giữa vòng lặp qua OSR (On-Stack Replacement — thay thế trực tiếp trên ngăn xếp), hoặc đổi cách nhúng nội tuyến (inlining) khi hai bài đo chạy chung một tiến trình JVM. Học xong bài này, bạn sẽ tự tay tái hiện năm cái bẫy đo đạc đặc trưng của JVM trên JDK 21, hiểu OpenJDK JMH làm gì khác vòng <code>for</code>, tính được xác suất khuếch đại độ trễ đuôi ở p99, kiểm chứng định luật Little (<code>L = λ · W</code>) trên một <code>ThreadPoolExecutor</code> chạy thật, và áp dụng kỷ luật "đo trước, sửa sau" khi đi làm cũng như trả lời phỏng vấn mức 3–4 năm.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">HĐH 15.6 — Đo hiệu năng trung thực</a> (làm nóng JVM, độ dao động giữa các lượt, best-of-N so với phân vị, và lỗi <em>coordinated omission</em> — bỏ sót có phối hợp giữa tải vòng kín và vòng mở) cùng <a href="/courses/spring-boot/learn?lessonSlug=sb-16-3-do-tai">Spring Boot 16.3 — Đo tải và profiling</a> (viết kịch bản k6 mô hình mở cho API HTTP, tránh JVM lạnh, đọc <code>pg_stat_statements</code>). <strong>Bài này KHÔNG giảng lại các thí nghiệm tải HTTP đó.</strong> Ta đi thẳng vào BÊN TRONG JVM: những tối ưu hoá của HotSpot phá hỏng microbenchmark Java (loại bỏ mã chết, gộp hằng số, OSR, ô nhiễm hồ sơ kiểu), cách JMH chặn từng bẫy, toán học của phân vị p99 khi gọi toả nhánh (fan-out) và cộng gộp nhiều máy chủ, cùng định luật Little kiểm chứng trực tiếp trên <code>ThreadPoolExecutor</code>.</p></div>

<h3>1. Vì sao benchmark Java ngây thơ nói dối: năm cái bẫy nằm ngay trong JVM</h3>
<p><strong>Liên tưởng đời thường:</strong> đo một vòng lặp Java bằng hai mốc thời gian giống như cố cân một con mèo không chịu ngồi yên — tệ hơn nữa, hãy tưởng tượng cái cân thông minh thấy bạn chẳng bao giờ ghi con số đó ra sổ, thế là nó quyết định hiện luôn <code>0,0 kg</code> cho đỡ tốn pin! Khác với chương trình C biên dịch sẵn ra mã máy trước khi chạy, HotSpot quan sát chương trình trong lúc chạy, tối ưu dần qua các tầng biên dịch (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Bài 1.5</a>), và thẳng tay xoá sạch mọi phép tính mà nó chứng minh được là không gây tác dụng phụ nào ra bên ngoài.</p>

<p><strong>Tình huống thật hay gặp:</strong> khi làm đồ án SWP391 hoặc đi thực tập OJT, một lập trình viên mở Pull Request tuyên bố "đổi hàm băm khoá từ Stream sang vòng for thường giúp nhanh hơn 80 lần", đính kèm một hàm <code>main()</code> dài 10 dòng bọc <code>System.currentTimeMillis()</code> quanh vòng lặp. Quá nửa trường hợp kiểu đó, hàm "thắng" chỉ thắng vì nó được chạy <em>sau</em> (lúc JVM đã nóng máy), hoặc vì C2 đã xoá trắng thân vòng lặp do không ai đọc kết quả. Đưa bản sửa đó lên production, độ trễ thật không hề giảm — thậm chí còn tệ hơn.</p>

<p>Dưới đây là năm cái bẫy ở tầng JVM phá hỏng gần như mọi bài microbenchmark (đo vi mô — đo một hàm nhỏ cỡ nano giây/micro giây) viết tay bằng Java:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn sai đồng hồ — <code>currentTimeMillis()</code> so với <code>nanoTime()</code></div><div class="lz-nsub"><code>currentTimeMillis()</code> đọc đồng hồ treo tường (wall clock — độ mịn chỉ tới mili giây, có thể nhảy lùi khi hệ điều hành đồng bộ giờ NTP). Đo khoảng thời gian trôi qua BẮT BUỘC dùng đồng hồ đơn điệu <code>System.nanoTime()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JVM còn lạnh và làm nóng nhiều tầng (warm-up)</div><div class="lz-nsub">Những lượt đầu chạy ở bộ thông dịch và C1 (Tầng 3) trong lúc nạp lớp và các luồng biên dịch JIT đang ăn CPU; trạng thái ổn định C2 (Tầng 4) chỉ tới sau hàng nghìn lượt chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thay thế trên ngăn xếp — OSR (On-Stack Replacement)</div><div class="lz-nsub">Nhét hàng chục triệu vòng vào MỘT vòng <code>for</code> khổng lồ buộc HotSpot phải tráo khung ngăn xếp ngay giữa vòng lặp (cờ <code>%</code> trong <code>-XX:+PrintCompilation</code>), trộn lẫn thời gian thông dịch, thời gian biên dịch và mã OSR vào chung một con số.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Loại bỏ mã chết (DCE — Dead Code Elimination) &amp; gộp hằng số (Constant Folding)</div><div class="lz-nsub">Nếu kết quả vòng lặp không được dùng ở đâu, C2 chứng minh không có tác dụng phụ rồi xoá sạch cả vòng. Nếu đầu vào là hằng số lúc biên dịch, C2 tính sẵn đáp án một lần rồi bỏ qua vòng lặp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ô nhiễm hồ sơ kiểu — Type-profile pollution (quên tách tiến trình JVM)</div><div class="lz-nsub">Đo 3 lớp cài đặt cùng một interface trong CÙNG một tiến trình JVM biến điểm gọi đơn hình (monomorphic — được inline thẳng) thành đa hình lớn (megamorphic — phải tra bảng hàm ảo), dìm tốc độ bài đo chạy sau một cách oan uổng.</div></div></div>
</div>

<h3>2. Tận mắt chứng kiến loại bỏ mã chết (DCE) và gộp hằng số trên JDK 21</h3>
<p><strong>Nếu… thì sao?</strong> Giả sử bạn đo tốc độ một hàm trộn băm 64-bit thuần CPU (<code>mix64</code> — đúng kiểu hàm có thể dùng trong bảng băm của dự án CTCache) qua 10.000.000 lượt lặp, nhưng quên dùng giá trị trả về — hoặc vô tình truyền vào hai số hằng cố định? Ta đo cả ba kịch bản đặt cạnh nhau trên JDK 21 (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ khác; đây là một lần chạy tiêu biểu):</p>

<pre><code class="language-java"><span class="tok-comment">// chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</span>
class DceAndConstantFolding {
    private static volatile long blackhole;

    static long mix64(long z) {
        z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
        z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
        return z ^ (z &gt;&gt;&gt; 31);
    }

    <span class="tok-comment">// BẪY 1: Bỏ giá trị trả về -&gt; C2 xoá sạch cả vòng lặp!</span>
    static void deadLoop(int iters, long seed) {
        long x = seed;
        for (int i = 0; i &lt; iters; i++) {
            mix64(x + i);
        }
    }

    <span class="tok-comment">// BẪY 2: Đầu vào là hằng số lúc biên dịch -&gt; C2 gộp hằng / nhấc ra ngoài vòng!</span>
    static long constantFoldedLoop(int iters) {
        long res = 0;
        for (int i = 0; i &lt; iters; i++) {
            res = mix64(123456789L) + mix64(987654321L);
        }
        return res;
    }

    <span class="tok-comment">// ĐO TRUNG THỰC: Chuỗi phụ thuộc lẫn nhau, trả về và ghi vào biến volatile</span>
    static long realWorkLoop(int iters, long seed) {
        long acc = seed;
        for (int i = 0; i &lt; iters; i++) {
            acc = mix64(acc + i);
        }
        return acc;
    }
}</code></pre>

<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</code></pre>
<div class="out">=== 1. Clock resolution: currentTimeMillis() vs nanoTime() ===
Single mix64() -&gt; currentTimeMillis delta = 0 ms | nanoTime delta = 1208 ns

=== 2. Dead Code Elimination (DCE) &amp; Constant Folding (10,000,000 iters/round) ===
Round | deadLoop (ms) | constFold (ms) | realWork (ms) | realWork ns/op
    1 |       38.6233 |        62.5395 |       44.5792 |           4.46
    2 |        0.0516 |         0.0747 |       44.4376 |           4.44
    3 |        0.0012 |         0.0003 |       42.7787 |           4.28
    4 |        0.0004 |         0.0003 |       42.9275 |           4.29
    5 |        0.0004 |         0.0003 |       43.0586 |           4.31
    6 |        0.0003 |         0.0002 |       42.7310 |           4.27
Final blackhole checksum = -565891722597963541</div>

<p>Hãy nhìn thật kỹ dòng Round 6 — con số gây choáng váng. Cả ba hàm đều yêu cầu JVM chạy đúng <strong>10.000.000 vòng lặp</strong>:</p>
<ul>
  <li>Ở <strong>Round 1</strong>, <code>deadLoop</code> tốn <strong>38,62 ms</strong> và <code>constFold</code> tốn <strong>62,54 ms</strong> — vì Round 1 còn gồm thời gian chạy thông dịch, biên dịch JIT và OSR giữa vòng; phải từ các lượt gọi sau hàm mới chạy thẳng bản mã máy C2 đã tối ưu ngay từ đầu.</li>
  <li>Tới <strong>Round 3–6</strong> (C2 Tầng 4), <code>deadLoop</code> sụp xuống còn <strong>0,0003 ms</strong> (tổng cộng 300 nano giây!) và <code>constFold</code> còn <strong>0,0002 ms</strong> (200 nano giây!) — trong khi <code>realWorkLoop</code> chạy thật vẫn vững ở <strong>42,73 ms</strong> (<strong>4,27 ns/lượt</strong>).</li>
  <li><strong>Bên trong JVM:</strong> C2 nhúng nội tuyến (inline) <code>mix64</code> vào <code>deadLoop</code>, dựng đồ thị biểu diễn trung gian (Sea-of-Nodes), thấy không có kết quả nào của <code>mix64</code> thoát ra heap, giá trị trả về hay rào cản bộ nhớ (memory barrier), nên xoá sạch toàn bộ vòng lặp đếm chỉ còn một lệnh <code>return</code>! Ở <code>constantFoldedLoop</code>, C2 tính sẵn <code>mix64(123456789L) + mix64(987654321L)</code> ngay lúc biên dịch JIT thành một hằng số 64-bit duy nhất rồi nhấc hẳn ra ngoài vòng lặp. Nếu ai đó so <code>deadLoop</code> với <code>realWorkLoop</code>, họ sẽ kết luận nhầm rằng cách đầu nhanh hơn tới <strong>hơn 100.000 lần</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo khoảng thời gian bằng <code>System.currentTimeMillis()</code> hoặc so trực tiếp hai mốc <code>nanoTime()</code> bằng dấu <code>&lt;</code> / <code>&gt;</code>.</strong> Thứ nhất, <code>currentTimeMillis()</code> báo <code>0 ms</code> cho phép gọi tốn 1.208 ns ở trên, và vì nó đọc đồng hồ treo tường của hệ điều hành, một lần đồng bộ giờ NTP, chỉnh giờ hệ thống thủ công hoặc bước nhảy thời gian trên máy ảo (VM) có thể làm <code>t1 - t0</code> ra số âm! Thứ hai, <code>System.nanoTime()</code> là đồng hồ đơn điệu có gốc tuỳ ý (có thể trả về số âm!) và tràn vòng sau khoảng 292 năm: để đo thời lượng, chỉ cần lấy hiệu <code>long elapsed = t1 - t0;</code> (lưu ý hiệu này hoàn toàn có thể bằng <code>0</code> nếu tác vụ xong trong cùng một nhịp đồng hồ). Khi cần <em>so sánh</em> hai mốc an toàn qua ranh giới tràn số 64-bit có dấu, quy tắc của Javadoc <code>System.nanoTime()</code> là trừ trước rồi so hiệu với 0 — viết <code>t1 - t0 &lt; 0</code> thay vì <code>t1 &lt; t0</code> (ví dụ kiểm hết hạn bằng <code>System.nanoTime() - deadline &gt;= 0</code> thay vì <code>System.nanoTime() &gt;= deadline</code>).</p></div>

<h3>3. OSR (thay thế trên ngăn xếp) và ô nhiễm hồ sơ kiểu: vì sao một vòng lớn và một JVM nói dối</h3>
<p><strong>Liên tưởng đời thường cho OSR:</strong> tưởng tượng bạn đang lái xe trên cao tốc ở 40 km/h, bỗng nhóm thợ máy nhảy lên nắp ca-pô, tháo động cơ cũ và lắp động cơ tăng áp <em>mà xe không hề dừng lại</em>. Đó chính là <strong>On-Stack Replacement (OSR — thay thế trực tiếp trên ngăn xếp)</strong>: khi một hàm chỉ được gọi đúng <em>một lần</em> (như vòng lặp benchmark viết trong <code>main()</code>) nhưng bên trong có vòng <code>for</code> rất dài, HotSpot đếm số lần quay ngược đầu vòng (back-edge), biên dịch thân vòng ngay lúc nó đang chạy, ánh xạ toàn bộ biến cục bộ từ khung ngăn xếp thông dịch sang thanh ghi CPU, rồi nhảy thẳng vào mã máy ngay tại đầu vòng lặp.</p>

<p><strong>Bên trong bytecode JVM &amp; <code>-XX:+PrintCompilation</code> (Demo 2):</strong> ta biên dịch <code>02-osr-and-warmup.java</code> bằng <code>javac</code> để log biên dịch gọn sạch, soi bytecode của <code>naiveSingleGiantLoop</code> bằng <code>javap -c -p</code>, rồi chạy với <code>-XX:+PrintCompilation</code>:</p>

<pre><code class="language-bash">javac -d chay/jvc-12-1-do-hieu-nang-dung/build chay/jvc-12-1-do-hieu-nang-dung/02-osr-and-warmup.java
javap -c -p chay/jvc-12-1-do-hieu-nang-dung/build/OsrAndWarmup.class
java -cp chay/jvc-12-1-do-hieu-nang-dung/build -XX:+PrintCompilation OsrAndWarmup osr
java -cp chay/jvc-12-1-do-hieu-nang-dung/build OsrAndWarmup warmup</code></pre>

<p>Đầu tiên, soi bytecode của <code>naiveSingleGiantLoop</code> (trích từ <code>02c-javap-osr.txt</code>):</p>
<div class="out">  static long naiveSingleGiantLoop(int);
    Code:
       0: invokestatic  #11                 // Method java/lang/System.nanoTime:()J
       3: lstore_1
       4: lconst_1
       5: lstore_3
       6: iconst_0
       7: istore        5
       9: iload         5
      11: iload_0
      12: if_icmpge     28
      15: lload_3
      16: iload         5
      18: invokestatic  #17                 // Method hashStep:(JI)J
      21: lstore_3
      22: iinc          5, 1
      25: goto          9
      28: invokestatic  #11                 // Method java/lang/System.nanoTime:()J
      31: lload_1
      32: lsub
…</div>

<p>Giờ nhìn <code>-XX:+PrintCompilation</code> khi đúng vòng lặp đơn đó chạy (trích từ <code>02a-osr-printcomp.txt</code>):</p>
<div class="out">35    7       3       OsrAndWarmup::hashStep (27 bytes)
35    8       4       OsrAndWarmup::hashStep (27 bytes)
35    7       3       OsrAndWarmup::hashStep (27 bytes)   made not entrant
36    9 %     3       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)
36   10       3       OsrAndWarmup::naiveSingleGiantLoop (42 bytes)
36   11 %     4       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)
37    9 %     3       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)   made not entrant
138   11 %     4       OsrAndWarmup::naiveSingleGiantLoop @ 9 (42 bytes)   made not entrant
…
40000000): 103.868 ms (2.60 ns/op)</div>

<p>Hãy đối chiếu hai output từng dòng một! Vị trí bytecode <strong><code>9</code></strong> (<code>9: iload 5</code>, đích của lệnh nhảy ngược <code>25: goto 9</code>) chính là đầu vòng lặp! Trong <code>-XX:+PrintCompilation</code>, HotSpot in thẳng <code>% 3 OsrAndWarmup::naiveSingleGiantLoop @ 9</code> (mã OSR tầng C1 vào ngay vị trí bytecode 9) và ngay sau đó, trong cùng mili giây (vẫn ở mốc <code>36 ms</code>), nâng lên <code>% 4 OsrAndWarmup::naiveSingleGiantLoop @ 9</code> (OSR tầng C2 tại bytecode 9), còn bản <code>% 3</code> cũ bị đánh dấu <code>made not entrant</code> ở mốc <code>37 ms</code>. Dấu <code>%</code> chính là ký hiệu OSR! Vì sao OSR làm hỏng benchmark? Ba lý do: (1) một phép đo duy nhất trộn lẫn đoạn khởi động thông dịch, C1 OSR, chi phí biên dịch và C2 OSR thành một con số mờ (<code>2,60 ns/op</code>); (2) mã OSR nhảy vào giữa hàm khi đã mang sẵn trạng thái thông dịch, nên C2 thường không tối ưu mạnh tay bằng hàm được biên dịch từ đầu; và (3) nhìn mốc <code>138 ms</code>, HotSpot đánh dấu bản OSR là <code>made not entrant</code> (không còn dùng lại) ngay khi vòng kết thúc.</p>

<p>Ngược lại, khi tách thành nhiều lượt gọi hàm riêng theo từng lô (<code>02b-warmup-rounds.txt</code>), ta thấy rõ đường làm nóng và bỏ các lượt lạnh đi:</p>
<div class="out">Round | elapsed (ms) |   ns/op
    1 |        3.770 |    3.77
    2 |        2.968 |    2.97
    3 |        2.554 |    2.55
    4 |        2.513 |    2.51
    5 |        2.550 |    2.55
    6 |        2.499 |    2.50
    7 |        2.510 |    2.51
    8 |        2.547 |    2.55
    9 |        2.537 |    2.54
   10 |        2.488 |    2.49
sink = 724151169848689131</div>

<p>Lượt 1–2 (3,77 → 2,97 ns/op) vẫn đang làm nóng; từ lượt 3–10 kết quả ổn định quanh <strong>2,49–2,55 ns/op</strong> (dao động ±2%). Mọi tuyên bố "nhanh hơn 1%" nằm gọn trong vùng nhiễu ±2% đó đều vô nghĩa.</p>

<p><strong>Bẫy 5 — Ô nhiễm hồ sơ kiểu (type-profile pollution) khi đo nhiều cách trong cùng một JVM (Demo 3):</strong> nếu bạn so ba lớp cài đặt của interface <code>KeyScorer</code> (<code>XorScorer</code>, <code>AddShiftScorer</code>, <code>RotateScorer</code>) bằng cách chạy nối tiếp trong cùng một hàm <code>main()</code> thì sao? HotSpot ghi lại có bao nhiêu lớp cụ thể từng đi qua một điểm gọi ảo/interface (<code>scorers[i &amp; mask].score(keys[i])</code>):</p>
<ul>
  <li><strong>Monomorphic (đơn hình — thấy đúng 1 lớp):</strong> C2 chèn một phép kiểm lớp siêu rẻ rồi <strong>inline</strong> (nhúng thẳng) thân hàm!</li>
  <li><strong>Bimorphic (nhị hình — thấy 2 lớp):</strong> C2 vẫn có thể inline bằng nhánh rẽ 2 chiều.</li>
  <li><strong>Megamorphic (đa hình lớn — thấy từ 3 lớp trở lên):</strong> C2 bỏ cuộc, không inline nữa mà quay về gọi gián tiếp qua bảng hàm ảo/interface (vtable/itable) ở <em>mọi lượt gọi</em> — kể cả khi sau đó bạn truyền vào mảng chứa 100% <code>XorScorer</code>!</li>
</ul>

<p>Hãy xem <strong>đúng cùng đoạn mã và đúng cùng mảng <code>onlyXor</code></strong> chạy trên một JVM mới tinh so với một JVM trước đó đã bị ba lớp đi qua (<code>03-profile-pollution-fork.java</code>):</p>
<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/03-profile-pollution-fork.java monomorphic
java chay/jvc-12-1-do-hieu-nang-dung/03-profile-pollution-fork.java polluted</code></pre>
<div class="out">Fresh JVM (monomorphic XorScorer)  | avg =  0.86 ns/op | best =  0.84 ns/op</div>
<div class="out">Polluted JVM (megamorphic XorScorer) | avg =  2.89 ns/op | best =  2.85 ns/op</div>

<p><strong>0,86 ns/op so với 2,89 ns/op — chậm hơn 3,36 lần trên ĐÚNG CÙNG mã và ĐÚNG CÙNG dữ liệu!</strong> Khác biệt DUY NHẤT là trước đó có hai lớp khác từng đi qua hàm đó trong cùng tiến trình JVM hay không. Thí nghiệm này giải thích vì sao đo hiệu năng Java nghiêm túc <strong>bắt buộc phải tách tiến trình JVM mới (fork)</strong> cho từng bài đo và từng lần thử.</p>

<h3>4. JMH làm gì khác vòng <code>for</code> của bạn?</h3>
<p><strong>JMH (Java Microbenchmark Harness — bộ khung đo vi mô Java)</strong> là thư viện chính thức của OpenJDK do chính các kỹ sư JVM (dẫn đầu bởi Aleksey Shipilëv) xây dựng — những người nắm lòng từng mánh tối ưu của HotSpot C2. Thay vì để bạn tự viết vòng làm nóng rồi cầu mong C2 đừng đánh lừa mình, JMH dùng trình xử lý annotation lúc biên dịch (annotation processor) để tự sinh khung đo chuẩn quanh các hàm gắn <code>@Benchmark</code>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Sinh mã</span><span class="lz-t">Annotation processor</span><span class="lz-d">Lúc biên dịch, JMH sinh lớp bọc, chèn đệm (padding) cho lớp <code>@State</code> chống false sharing (chia sẻ giả dòng cache), và tạo vòng đo nằm ngoài hàm của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · @Fork</span><span class="lz-t">JVM con độc lập</span><span class="lz-d">JVM chủ tạo tiến trình JVM con mới tinh cho mỗi bài đo/fork — xoá sạch hồ sơ kiểu, bố cục heap và quyết định JIT cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · @Warmup</span><span class="lz-t">Bỏ pha làm nóng</span><span class="lz-d">Chạy các lượt làm nóng theo thời gian (vd 5 × 1 giây) để C1/C2, inlining và cache CPU ổn định trước khi bắt đầu ghi số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · @Measurement</span><span class="lz-t">Blackhole &amp; thống kê</span><span class="lz-d">Đẩy kết quả trả về hoặc <code>Blackhole.consume()</code> để chặn DCE, chạy nhiều lượt qua nhiều fork, rồi in điểm kèm sai số tin cậy 99,9%.</span></div>
</div>

<p>Dưới đây là một bài đo JMH chuẩn mực so hai hàm trộn khoá cho CTCache <em>(đoạn này cần thư viện ngoài <code>org.openjdk.jmh</code> — không chạy trực tiếp ở đây)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ JMH chuẩn (cần org.openjdk.jmh:jmh-core &amp; jmh-generator-annprocess — không chạy ở đây)</span>
import org.openjdk.jmh.annotations.*;
import org.openjdk.jmh.infra.Blackhole;
import java.util.concurrent.TimeUnit;

@BenchmarkMode(Mode.AverageTime)              <span class="tok-comment">// hoặc Throughput, SampleTime (phân vị), SingleShotTime</span>
@OutputTimeUnit(TimeUnit.NANOSECONDS)
@Warmup(iterations = 5, time = 1, timeUnit = TimeUnit.SECONDS)
@Measurement(iterations = 5, time = 1, timeUnit = TimeUnit.SECONDS)
@Fork(value = 2, jvmArgsAppend = {"-Xms512m", "-Xmx512m"})
@State(Scope.Thread)                          <span class="tok-comment">// mỗi luồng có bản State riêng (có đệm chống false sharing)</span>
public class KeyMixBenchmark {

    @Param({"1024", "65536"})                 <span class="tok-comment">// tự động quét nhiều kích cỡ đầu vào</span>
    private int tableSize;

    private long seed;                        <span class="tok-comment">// trường @State thay đổi được -&gt; chặn gộp hằng số!</span>

    @Setup(Level.Iteration)
    public void resetSeed() {
        seed = 0x9e3779b97f4a7c15L + tableSize;
    }

    <span class="tok-comment">// Trả về giá trị -&gt; JMH tự đẩy vào Blackhole -&gt; chặn loại bỏ mã chết (DCE)</span>
    @Benchmark
    public long splitMix64() {
        long z = ++seed;
        z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
        z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
        return z ^ (z &gt;&gt;&gt; 31);
    }

    <span class="tok-comment">// Khi hàm sinh nhiều kết quả, đưa từng cái vào Blackhole</span>
    @Benchmark
    public void mixTwoKeys(Blackhole bh) {
        long a = ++seed;
        long b = seed * 31L;
        bh.consume((a ^ (a &gt;&gt;&gt; 16)) &amp; (tableSize - 1));
        bh.consume((b ^ (b &gt;&gt;&gt; 16)) &amp; (tableSize - 1));
    }
}</code></pre>

<p><strong>Bên trong JMH — sáu cơ chế đáng nhớ cho vòng phỏng vấn 3–4 năm:</strong></p>
<table>
  <thead>
    <tr><th>Thành phần JMH</th><th>Nó chặn / giải quyết điều gì</th><th>Lưu ý dễ vấp</th></tr>
  </thead>
  <tbody>
    <tr><td><code>@Fork(value = 2..5)</code></td><td>Chặn ô nhiễm hồ sơ kiểu giữa các bài đo (Demo 3) và bắt được độ dao động bố cục bộ nhớ giữa các lần khởi chạy JVM.</td><td>Không bao giờ báo cáo kết quả chạy với <code>@Fork(0)</code> (chỉ dùng để gắn debugger trong IDE).</td></tr>
    <tr><td><code>return</code> / <code>Blackhole</code></td><td>Chặn loại bỏ mã chết DCE (Demo 1). Trên JVM mới (từ JDK 17+), JMH dùng <em>Compiler Blackholes</em> (lệnh chỉ thị riêng cho trình biên dịch JIT) để triệt tiêu gần hết chi phí gọi <code>Blackhole</code>.</td><td>Tránh tự viết vòng <code>for</code> khổng lồ rồi gọi <code>bh.consume()</code> bên trong — hãy để JMH tự điều khiển vòng gọi, hoặc chấp nhận chi phí mỗi lượt gọi.</td></tr>
    <tr><td><code>@State</code> (<code>Benchmark</code> vs <code>Thread</code>)</td><td>Cấp trường biến đổi để chặn gộp hằng số và tự chèn đệm chống false sharing (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>).</td><td>Đặt hằng <code>static final</code> ngay trong hàm <code>@Benchmark</code> sẽ đi vòng qua <code>@State</code> và dính lại bẫy gộp hằng số!</td></tr>
    <tr><td><code>@Setup(Level.*)</code></td><td><code>Trial</code> (một lần mỗi fork), <code>Iteration</code> (trước mỗi lượt 1 giây), <code>Invocation</code> (trước từng lượt gọi đơn).</td><td><code>Level.Invocation</code> tốn chi phí đồng bộ cỡ micro giây — TUYỆT ĐỐI không dùng cho hàm chạy cỡ nano giây!</td></tr>
    <tr><td><code>@BenchmarkMode</code></td><td><code>Throughput</code> (lượt/giây), <code>AverageTime</code> (ns/lượt), <code>SampleTime</code> (in p50/p90/p99/p99.9!), <code>SingleShotTime</code> (đo khởi động lạnh).</td><td><code>AverageTime</code> che giấu độ trễ đuôi; dùng <code>SampleTime</code> khi cần soi phân vị.</td></tr>
    <tr><td>Profiler đi kèm (<code>-prof gc</code>, <code>-prof jfr</code>)</td><td><code>-prof gc</code> in <code>gc.alloc.rate.norm</code> (số byte cấp phát trên MỖI lượt gọi!) — nhiều khi quý hơn cả số nano giây.</td><td>Luôn đọc tốc độ cấp phát đi kèm thời gian: hàm "nhanh" nhưng cấp phát 400 B/lượt có thể làm GC nghẽn trên production.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin kết quả microbenchmark JMH sẽ dự đoán đúng độ trễ API trên production.</strong> Microbenchmark đo một đoạn mã CPU tách biệt nằm gọn trong cache L1/L2, không có mạng, không tranh chấp CSDL và không bị luồng khác giành lõi. Làm một hàm phụ nhanh hơn 3 nano giây trong JMH chẳng có ý nghĩa gì nếu endpoint đang mất 45 mili giây chờ một câu SQL thiếu chỉ mục hay một pool kết nối bị nghẽn. Chỉ dùng JMH để so hai cấu trúc dữ liệu hoặc thuật toán nằm trên <em>đường nóng</em> (như bộ phân tích giao thức, bảng băm của CTCache) <strong>sau khi</strong> profiler như JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Bài 12.2</a>) đã chứng minh đúng hàm đó là nút thắt.</p></div>

<h3>5. Trung bình nói dối: nhìn p99, khuếch đại độ trễ đuôi và phép tính cấm <code>avg(p99)</code></h3>
<p><strong>Liên tưởng đời thường:</strong> 99 sinh viên ngồi trong hội trường FPTU, mỗi bạn mang 500.000 đồng trong ví. Bỗng một tỉ phú bước vào cửa. Tài sản <em>trung bình</em> của cả phòng lập tức vọt lên hàng chục tỉ, nhưng 99% sinh viên vẫn không đủ tiền mua laptop mới! Độ trễ nói dối theo chiều ngược lại: nếu 98% request chạm cache trong RAM hết 1–2 ms, còn 2% bị khựng 120–200 ms vì dừng GC hay chờ khoá CSDL, con số <strong>trung bình (mean)</strong> trông cực kỳ đẹp (~4,5 ms), trong khi cứ 50 người dùng lại có 1 người thấy trang đơ cứng.</p>

<p>Nguy hiểm hơn nữa trong kiến trúc backend hiện đại là <strong>khuếch đại độ trễ đuôi (tail-latency amplification)</strong> — hiện tượng kinh điển do Jeff Dean và Luiz André Barroso phân tích trong bài báo <em>"The Tail at Scale"</em> (Communications of the ACM, 2013). Giả sử một API gateway Spring Boot nhận một request rồi gọi toả nhánh song song (fan-out, vd qua <code>CompletableFuture.allOf</code> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Bài 9.3</a>) tới <code>N</code> shard hoặc microservice độc lập và chờ tất cả trả về. Ngay cả khi <em>mỗi</em> shard nhanh tới 99% (chỉ 1% xác suất rơi vào đuôi ≥ 80 ms), xác suất cả <code>N</code> lời gọi đều nhanh là <code>0,99^N</code>, nên xác suất <strong>ít nhất một shard bị chậm</strong> là <code>1 - 0,99^N</code>:</p>
<ul>
  <li>Với <code>N = 1</code> shard: chỉ <strong>1,0%</strong> request bị chậm.</li>
  <li>Với <code>N = 10</code> shard: <code>1 - 0,99^10 ≈ 9,6%</code> — gần 1 trong 10 request bị chậm!</li>
  <li>Với <code>N = 50</code> shard: <code>1 - 0,99^50 ≈ 39,5%</code> — gần <strong>4 trong 10</strong> người dùng dính độ trễ đuôi!</li>
</ul>

<p><strong>Chạy thử từng bước (Demo 4):</strong> tự kiểm chứng cả ba sự thật về phân vị trên JDK 21 — (1) trung bình che p99, (2) khuếch đại độ trễ đuôi khớp sát công thức <code>1 - 0,99^N</code>, và (3) vì sao lấy trung bình p99 của hai máy chủ là sai hoàn toàn về toán học:</p>
<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/04-percentiles-and-fanout.java</code></pre>
<div class="out">=== 1. Mean vs Percentiles (20,000 reqs: 98% fast 1-2 ms, 2% tail 120-200 ms) ===
mean =  4.46 ms | p50 =  1.50 ms | p95 =  1.97 ms | p99 = 157.55 ms | p99.9 = 194.86 ms | max = 199.97 ms

=== 2. Tail-Latency Amplification: Fan-Out to N Parallel Shards (each 1% slow &gt;= 80 ms) ===
Fan-out N | Theory 1-0.99^N | Observed &gt;=80ms | mean (ms) | p50 (ms) | p95 (ms) | p99 (ms)
        1 |            1.0% |            0.9% |      2.42 |     1.50 |     1.96 |     2.00
        5 |            4.9% |            5.1% |      6.90 |     1.88 |    80.79 |   113.26
       10 |            9.6% |            9.6% |     11.32 |     1.94 |    99.41 |   115.74
       30 |           26.0% |           26.1% |     27.80 |     1.99 |   113.22 |   118.63
       50 |           39.5% |           39.3% |     41.16 |     2.00 |   115.90 |   119.22

=== 3. Why You MUST NOT Average Percentiles Across Nodes ===
Node A (10,000 reqs) p99 =    5.0 ms
Node B (   100 reqs) p99 =  500.0 ms
WRONG: avg(p99_A, p99_B) =  252.5 ms
RIGHT: true merged p99   =    5.0 ms (only 2 slow reqs out of 10,100 = 0.02%)</div>

<p>Nhìn Mục 2 trong output: ở <code>N = 50</code> shard gọi song song, <strong>trung vị p50 vẫn chỉ 2,00 ms</strong> (nhìn p50 tưởng mượt!), vậy mà <strong>39,3% người dùng</strong> phải chờ ≥ 80 ms và <strong>p95 vọt từ 1,96 ms lên 115,90 ms</strong>! Còn ở Mục 3: Node A gánh 10.000 request với <code>p99 = 5,0 ms</code>, trong khi Node B (máy thử nghiệm ít tải) chỉ nhận 100 request với 2 lượt chậm (<code>p99 = 500,0 ms</code>). Lấy <code>avg(5,0; 500,0) = 252,5 ms</code> là con số hoàn toàn bịa — gộp đủ 10.100 request lại, chỉ có đúng 2 request chậm (0,02%), nên p99 thật của cả cụm vẫn là <strong>5,0 ms</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy trung bình các con số p99 giữa nhiều pod hoặc nhiều khung phút trên Grafana/Prometheus.</strong> Phân vị KHÔNG có tính cộng hay tuyến tính: <code>avg(p99_pod1, p99_pod2)</code> và <code>max(p99_1phut)</code> không bao giờ bằng p99 thật của toàn hệ thống! Luôn ghi độ trễ vào <strong>biểu đồ tần suất gộp được (mergeable histogram)</strong> — như <strong>HdrHistogram</strong> trong benchmark Java hoặc bộ đếm <code>_bucket</code> của Micrometer/Prometheus (<code>publishPercentileHistogram()</code>), cộng số đếm các thùng trên mọi pod trước (<code>sum by (le) (rate(..._bucket[5m]))</code>), rồi mới tính <code>histogram_quantile(0.99, ...)</code> ở bước cuối.</p></div>

<h3>6. Định luật Little cho thread pool và hàng đợi: <code>L = λ · W</code></h3>
<p><strong>Liên tưởng đời thường:</strong> đứng trước cửa một quán trà sữa gần trường. Giả sử trung bình mỗi phút có <code>λ = 20</code> bạn sinh viên bước vào, và mỗi bạn ở trong quán trung bình <code>W = 3</code> phút (gồm thời gian xếp hàng + thời gian pha chế). Hỏi trung bình trong quán lúc nào cũng có bao nhiêu người? <code>L = 20 × 3 = 60</code> người! Điều kỳ diệu là bạn không cần biết khách vào đều hay kéo đến từng tốp, cũng không cần biết có ly pha 1 phút hay 5 phút — miễn quán ở trạng thái ổn định (tốc độ khách ra bằng tốc độ khách vào), công thức <strong><code>L = λ · W</code></strong> luôn đúng tuyệt đối.</p>

<p>John D. C. Little chứng minh định lý này năm 1961, và đây là công thức thực dụng nhất để định cỡ thread pool Java, pool kết nối CSDL (HikariCP) và phát hiện ngưỡng bão hoà (saturation):</p>
<ul>
  <li><strong><code>L</code></strong> = số request trung bình đang có mặt đồng thời trong hệ thống (độ đồng thời — gồm số luồng đang chạy <code>L_s</code> + số việc đang chờ trong hàng đợi <code>L_q</code>).</li>
  <li><strong><code>λ</code> (lambda)</strong> = tốc độ đến / thông lượng hoàn tất trung bình ở trạng thái ổn định (request/giây).</li>
  <li><strong><code>W</code></strong> = thời gian lưu trú trung bình trong hệ thống tính bằng giây (thời gian chờ hàng đợi <code>W_q</code> + thời gian phục vụ <code>W_s</code>).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tốc độ đến <code>λ</code></span><span class="lz-v">Số request mỗi giây đổ vào dịch vụ của bạn (vd <code>200 req/s</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Hàng đợi có trần (<code>L_q = λ · W_q</code>)</span><span class="lz-v">Các việc đang ngồi chờ trong <code>ArrayBlockingQueue</code> đợi luồng rảnh. Khi mức sử dụng tiến sát 100%, <code>W_q</code> dựng đứng như gậy khúc côn cầu.</span></div>
<div class="lz-layer"><span class="lz-k">Pool luồng làm việc (<code>L_s = λ · W_s ≤ N</code>)</span><span class="lz-v">Các luồng đang chạy trong <code>ThreadPoolExecutor</code>. Vì số luồng bận không thể vượt cỡ pool <code>N</code>, thông lượng bền vững có trần cứng: <strong><code>λ_max = N / W_s</code></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tổng toàn hệ thống (<code>L = L_q + L_s</code>)</span><span class="lz-v">Tổng số việc đang xử lý đồng thời luôn bằng <code>λ · (W_q + W_s) = λ · W</code>. Nếu <code>λ &gt; N / W_s</code>, hàng đợi đầy tràn và việc mới bị từ chối (hoặc gây OOM nếu dùng hàng đợi vô hạn!).</span></div>
</div>

<p><strong>Nối với <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Bài 9.1</a>:</strong> công thức Goetz (<code>N_cpu × U_cpu × (1 + W/C)</code>) cho bạn điểm xuất phát dựa trên tỉ lệ chờ/tính CPU. Định luật Little trả lời thẳng câu hỏi năng lực vận hành: <em>"Với lưu lượng mục tiêu <code>λ</code> và thời gian phục vụ đo được <code>W_s</code>, tôi cần tối thiểu bao nhiêu luồng <code>L_s = λ · W_s</code> — và chuyện gì vỡ nếu dịch vụ bên dưới chậm đi gấp đôi?"</em></p>

<p><strong>Nếu… thì sao?</strong> Dịch vụ Spring Boot của bạn dùng pool 32 luồng phục vụ <code>λ = 200 req/s</code> với thời gian xử lý bình thường <code>W_s = 50 ms</code> (0,05 giây). Bình thường bạn chỉ cần <code>L_s = 200 × 0,05 = 10</code> luồng bận — quá dư sức (trần <code>32 / 0,05 = 640 req/s</code>). Giờ giả sử một câu SQL thiếu chỉ mục hoặc cổng thanh toán bên thứ ba chậm gấp 10 lần khiến <code>W_s</code> nhảy lên <code>500 ms</code> (0,50 giây). Ngay lập tức, trần thông lượng của pool 32 luồng sụp xuống <code>λ_max = 32 / 0,50 = 64 req/s</code>! Vì <code>200 &gt; 64</code>, hệ thống vượt ngưỡng 100%: hoặc hàng đợi có trần trả về từ chối 136 req/s (HTTP 503), hoặc hàng đợi vô hạn (như <code>Executors.newFixedThreadPool</code>!) phình to trong heap tới khi <code>OutOfMemoryError</code> đánh sập pod.</p>

<p><strong>Bên trong mã nguồn JDK 21 — cảnh báo hiệu ứng người quan sát trong <code>ThreadPoolExecutor</code>:</strong> khi muốn đo số luồng đang bận <code>L_s</code> trên pool thật, hãy cẩn thận với <code>pool.getActiveCount()</code>! Mở <code>ngu-canh/jdk-src/ThreadPoolExecutor.java</code> (dòng 1839–1851):</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ThreadPoolExecutor.java (OpenJDK 21.0.9, dòng 1839–1851)</span>
public int getActiveCount() {
    final ReentrantLock mainLock = this.mainLock;
    mainLock.lock();
    try {
        int n = 0;
        for (Worker w : workers)
            if (w.isLocked())
                ++n;
        return n;
    } finally {
        mainLock.unlock();
    }
}</code></pre>

<p><code>getActiveCount()</code> lấy khoá toàn cục <code>mainLock</code> của pool rồi duyệt qua mọi <code>Worker</code>! Gọi nó liên tục hàng nghìn lần mỗi giây sẽ tự tạo tranh chấp khoá lên chính pool bạn đang đo. Trong Demo 5 dưới đây, ta theo dõi số việc đang xử lý tức thời <code>L(t)</code> không khoá bằng <code>AtomicInteger</code> (hoặc <code>LongAdder</code> khi tải cực cao).</p>

<p><strong>Chạy thử từng bước (Demo 5):</strong> chứng minh định luật Little trên một <code>ThreadPoolExecutor(poolSize = 8, queueCap = 64, AbortPolicy)</code> chạy thật trên JDK 21 với dòng request đến theo phân bố Poisson thực tế và thời gian xử lý biến thiên (mục tiêu trung bình <code>W_s = 20 ms</code>) qua ba chế độ (dư sức, sát ngưỡng bão hoà vẫn dưới trần đo được, và quá tải):</p>

<pre><code class="language-bash">java chay/jvc-12-1-do-hieu-nang-dung/05-littles-law-threadpool.java</code></pre>
<div class="out">ThreadPoolExecutor: poolSize=8, queueCap=64, target mean W_s=20 ms -&gt; nominal ceiling = 400 req/s

Warm-up (discarded)
  ok=100, rejected=0 | lambda=186.6 req/s | W_s=6.85 ms, W_q=0.03 ms, W_avg=6.88 ms | W_p99=10.56 ms
  Little's Law: lambda * W = 1.28 in-flight | sampled L = 1.36 in-flight | measured ceiling = 1167.8 req/s (util ~16%)
--- Measured regimes ---
Regime 1 — Comfortable (target 200 req/s)
  ok=600, rejected=0 | lambda=193.7 req/s | W_s=25.68 ms, W_q=0.85 ms, W_avg=26.53 ms | W_p99=41.76 ms
  Little's Law: lambda * W = 5.14 in-flight | sampled L = 5.14 in-flight | measured ceiling = 311.6 req/s (util ~62%)
Regime 2 — Near saturation (target 280 req/s)
  ok=1000, rejected=0 | lambda=276.8 req/s | W_s=25.67 ms, W_q=7.80 ms, W_avg=33.46 ms | W_p99=70.88 ms
  Little's Law: lambda * W = 9.26 in-flight | sampled L = 9.30 in-flight | measured ceiling = 311.7 req/s (util ~89%)
Regime 3 — Overloaded (target 500 req/s &gt; ceiling!)
  ok=676, rejected=324 | lambda=304.7 req/s | W_s=25.95 ms, W_q=179.80 ms, W_avg=205.75 ms | W_p99=250.38 ms
  Little's Law: lambda * W = 62.68 in-flight | sampled L = 62.77 in-flight | measured ceiling = 308.3 req/s (util ~99%)</div>

<p>Đọc kỹ từng dòng output thật đó — nó cho bạn bốn bài học đắt giá cùng lúc:</p>
<ol>
  <li><strong>Luôn đo <code>W_s</code> thật, đừng đoán trên giấy:</strong> dù ta đặt trung bình 20 ms qua <code>LockSupport.parkNanos</code>, độ trễ đánh thức của bộ định giờ hệ điều hành làm <code>W_s</code> thực tế thành <strong>25,67–25,95 ms</strong>! Điều đó kéo trần thông lượng <em>thật</em> từ con số danh nghĩa <code>8 / 0,020 = 400 req/s</code> tụt xuống <strong><code>8 / 0,0257 ≈ 308–312 req/s</code></strong>. Tính theo trần thật này, Chế độ 1 (200 req/s) thực tế đã dùng <strong>~62% năng lực</strong> (không phải 50%!), còn Chế độ 3 đụng tường cứng ngay ở <strong>304,7 req/s</strong>!</li>
  <li><strong>Định luật Little khớp thực nghiệm sai lệch dưới ~1% — kể cả khi tải đến thất thường theo Poisson:</strong>
    <ul>
      <li>Chế độ 1: <code>λ · W = 5,14</code> so với <code>L</code> lấy mẫu <code>= 5,14</code></li>
      <li>Chế độ 2: <code>λ · W = 9,26</code> so với <code>L</code> lấy mẫu <code>= 9,30</code></li>
      <li>Chế độ 3: <code>λ · W = 62,68</code> so với <code>L</code> lấy mẫu <code>= 62,77</code></li>
    </ul>
  </li>
  <li><strong>Đường cong gậy khúc côn cầu của hàng đợi — và vì sao "0 lượt bị từ chối" vẫn có thể đánh lừa bạn:</strong> ở Chế độ 2 (mục tiêu <code>280 req/s</code>, thông lượng thật <code>λ = 276,8 req/s</code>, mức sử dụng <strong>~89%</strong> — thật sự nằm dưới trần ~312 req/s ở trạng thái ổn định với <strong>0 lượt bị từ chối</strong>), thời gian chờ hàng đợi <code>W_q</code> đã vọt <strong>gấp 9,2 lần</strong> từ <strong>0,85 ms lên 7,80 ms</strong> và <code>W_p99</code> nhảy từ <strong>41,76 ms lên 70,88 ms</strong>. Chạy pool sát ngưỡng 90% đã bào mòn độ trễ đuôi từ rất lâu trước khi lỗi xuất hiện. <strong>Lưu ý sống còn:</strong> không bị từ chối (<code>rejected = 0</code>) trong một lần đo ngắn <em>không chứng minh</em> tải đang nằm dưới trần! Nếu bạn bắn tải hơi quá trần (vd 330 req/s trên trần ~312 req/s, khoảng 106%) trong vỏn vẹn 2 giây, phần dư khoảng 36 yêu cầu vẫn nằm gọn trong hàng đợi 64 chỗ nên chưa có lượt từ chối nào, nhưng hệ thống không ở trạng thái ổn định và thời gian chờ sẽ leo thang mãi. Luôn so tốc độ đến với trần đo được <code>N / W_s</code> và kiểm tra xem độ dài hàng đợi có ổn định theo thời gian hay không.</li>
  <li><strong>Vượt trần là đụng tường:</strong> ở Chế độ 3 (500 req/s &gt; trần ~308 req/s), thông lượng KHÔNG thể vượt <strong>304,7 req/s</strong> — <strong>324 tác vụ còn lại bị ném thẳng <code>RejectedExecutionException</code></strong> trong khi <code>W_q</code> vọt lên <strong>179,80 ms</strong> (<code>W_p99 = 250,38 ms</code>) và pool + hàng đợi gần như luôn kẹt đầy (<code>L ≈ 62,7</code> trên tổng <code>8 + 64 = 72</code> chỗ).</li>
</ol>

<div class="callout warn"><p><strong>Góc bảo mật &amp; kẻ xấu — lợi dụng định luật Little để tấn công từ chối dịch vụ (DoS) siêu rẻ:</strong> kẻ tấn công không cần mạng botnet bắn 100.000 req/s mới đánh sập được backend của bạn. Nếu một endpoint cho phép người dùng kích hoạt truy vấn chậm hoặc biểu thức chính quy nặng kéo dài <code>W_s</code> từ 20 ms lên 4.000 ms (chậm gấp 200 lần), thì trên một pool Tomcat 50 luồng, chỉ cần <code>λ = 50 / 4,0 = 12,5 req/s</code> từ một chiếc laptop duy nhất là đủ lấp kín cả 50 luồng (<code>L = 50</code>) và khoá cửa toàn bộ khách hàng thật! Cách phòng: đặt giới hạn thời gian chờ (timeout) nghiêm ngặt ở mọi tầng (HTTP read timeout, JDBC/statement timeout), chặn kích thước đầu vào, tách endpoint nặng sang pool riêng (bulkhead — vách ngăn), dùng hàng đợi có trần kèm thải tải sớm (load shedding trả HTTP 503/429), và đặt giới hạn tần suất (rate limit) theo IP/tài khoản.</p></div>

<h3>7. Quy trình "đo trước, sửa sau" — và so sánh với Node.js</h3>
<p>Câu nói nổi tiếng của Donald Knuth hay bị cắt nửa thành "tối ưu sớm là nguồn gốc của mọi tai hoạ". Nguyên văn đầy đủ sâu sắc hơn nhiều: <em>"Ta nên bỏ qua những tối ưu vụn vặt khoảng 97% thời gian: tối ưu sớm là nguồn gốc của mọi tai hoạ. Nhưng ta không được bỏ lỡ cơ hội ở 3% then chốt còn lại."</em> Và làm sao biết đúng 3% nào đang là nút thắt? <strong>Đo trước khi chạm tay vào mã.</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Mục tiêu</span><span class="lz-t">Chốt SLA cụ thể</span><span class="lz-d">Đặt tiêu chí kiểm chứng được: vd "GET /items p99 &lt; 50 ms ở 300 req/s", không nói mơ hồ "cho nhanh hơn".</span></div>
<div class="lz-step"><span class="lz-k">2 · Mốc nền</span><span class="lz-t">Đo trước khi sửa</span><span class="lz-d">Ghi lại p50/p95/p99, thông lượng, tỉ lệ lỗi và môi trường (JDK, CPU, heap, cỡ dữ liệu) sau khi đã làm nóng.</span></div>
<div class="lz-step"><span class="lz-k">3 · Soi nút thắt</span><span class="lz-t">Tìm đúng 3% nóng</span><span class="lz-d">Dùng JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Bài 12.2</a>), thread dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>) hoặc heap dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>) để khoanh đúng thủ phạm.</span></div>
<div class="lz-step"><span class="lz-k">4 · Cô lập</span><span class="lz-t">Mỗi lần sửa MỘT thứ</span><span class="lz-d">Áp đúng một thay đổi có chủ đích (thuật toán, cỡ pool, giảm cấp phát — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">Bài 12.5</a>) để biết chắc cái gì tạo ra chênh lệch.</span></div>
<div class="lz-step"><span class="lz-k">5 · Kiểm chứng</span><span class="lz-t">Đo lại &amp; quyết định</span><span class="lz-d">Chạy lại ĐÚNG bài đo cũ. Chỉ giữ thay đổi nếu mức cải thiện vượt xa nhiễu giữa các lượt và đáng với độ phức tạp thêm vào.</span></div>
</div>

<p><strong>So với Node.js (nền tảng cuongthai.com):</strong> mọi nguyên tắc của bài này đều ánh xạ thẳng sang Node.js và động cơ V8:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Tương đương System.nanoTime() (đơn điệu) và System.currentTimeMillis() (đồng hồ treo tường) trong Node.js</span>
const wallMs = Date.now();                 <span class="tok-comment">// đồng hồ treo tường — KHÔNG dùng đo khoảng thời gian benchmark</span>
const t0 = process.hrtime.bigint();        <span class="tok-comment">// nano giây đơn điệu (giống System.nanoTime())</span>
<span class="tok-comment">// ... đoạn cần đo ...</span>
const elapsedNs = process.hrtime.bigint() - t0;
<span class="tok-comment">// Hoặc performance.now() cho mili giây đơn điệu độ phân giải cao</span></code></pre>
<p>Y như HotSpot C1/C2, V8 có bộ thông dịch (Ignition) và các trình biên dịch tối ưu (Maglev / TurboFan) cũng làm nóng, cũng loại bỏ mã chết, và cũng bị chậm do inline-cache (IC) rơi sang đa hình lớn (megamorphic) khi quá nhiều cấu trúc object đi qua cùng một điểm truy cập — đó là lý do Node.js có các thư viện như <code>mitata</code> hay <code>tinybench</code> đóng vai trò tương tự JMH. Và định luật Little áp dụng tương tự lên VPS Express + PostgreSQL của bạn: dù JavaScript chạy trên một event loop đơn luồng, <code>pg.Pool</code> (mặc định 10 kết nối) và pool luồng <code>libuv</code> (<code>UV_THREADPOOL_SIZE = 4</code>) cũng bị chặn trần thông lượng xấp xỉ <code>λ_max ≈ poolSize / W_s</code>.</p>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Không có số đo, không duyệt PR "tối ưu hiệu năng":</strong> các đội backend chuyên nghiệp yêu cầu mọi PR tối ưu phải đính kèm bằng chứng trước/sau tái lập được (báo cáo JMH kèm <code>-prof gc</code> cho hàm thư viện nóng, hoặc đo tải staging p50/p95/p99 theo tốc độ đến cố định cho API) cùng cấu hình môi trường (bản JDK, số CPU, cờ heap).</li>
  <li><strong>Tách JMH ra module riêng:</strong> luôn đặt mã JMH trong module <code>benchmarks/</code> (Maven/Gradle riêng) để thư viện JMH và lớp khung tự sinh không bao giờ bị đóng gói vào JAR chạy production.</li>
  <li><strong>Đặt SLO dựa trên histogram trong hệ thống giám sát:</strong> trong Spring Boot + Micrometer, bật <code>management.metrics.distribution.percentiles-histogram.http.server.requests=true</code> thay vì tự tính phân vị cục bộ ở client — để Prometheus/Grafana gộp hợp lệ các thùng đếm từ mọi pod Kubernetes rồi mới cảnh báo theo p99 thật của cả cụm.</li>
  <li><strong>Hoạch định năng lực (capacity planning) trước mùa cao điểm:</strong> trước đợt flash sale hay mùa đăng ký tín chỉ, thay lưu lượng đỉnh dự kiến <code>λ_peak</code> và thời gian xử lý/lưu trú <strong>trung bình</strong> <code>W_avg</code> đo ở mức tải tương ứng vào <code>L = λ · W</code> cho <em>từng</em> tầng (luồng Tomcat, pool kết nối HikariCP, pool gọi Redis/API ngoài) để tính độ đồng thời trung bình <code>L_avg</code>, rồi cộng thêm khoảng dự phòng riêng cho biến động đột biến hoặc độ trễ đuôi (ví dụ định cỡ pool để mức sử dụng không quá 60–70%). Lưu ý rằng định luật Little chỉ đúng với <code>W</code> <em>trung bình</em> — phép tính <code>λ_peak · W_p95</code> chỉ là ước lượng bảo thủ theo kinh nghiệm chứ không phải định luật Little. Tuyệt đối không tăng mù số luồng Tomcat từ 200 lên 2.000 khi PostgreSQL chỉ có 20 kết nối — làm vậy chỉ đẩy hàng đợi vào HikariCP, tăng chi phí chuyển ngữ cảnh (context switch) và làm <code>W</code> còn xấu hơn!</li>
  <li><strong>Biết điểm dừng:</strong> khi dịch vụ đã đạt SLO với khoảng dự phòng khoẻ mạnh (mức sử dụng &lt; 60–70%), hãy dừng tối ưu vi mô để dành thời gian cho độ dễ đọc, tính đúng đắn và khả năng quan sát.</li>
</ul>
<div class="note-ct"><p><strong>Kết nối dự án xuyên suốt CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">Lab 12.6</a>):</strong> ở mốc thực hành Chương 12, bạn sẽ dựng bộ đo có kỷ luật cho luồng lệnh GET/SET của CTCache — làm nóng đàng hoàng, xuất p50/p95/p99, kiểm chứng cỡ pool theo định luật Little và đối chiếu trước/sau bằng JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Bài 12.2</a>).</p></div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Fresher] Vì sao đo khoảng thời gian trong Java phải dùng <code>System.nanoTime()</code> thay vì <code>System.currentTimeMillis()</code> — và vì sao bọc vòng <code>for</code> quanh <code>nanoTime()</code> vẫn sai?</strong><br>
    <em>Câu trả lời mẫu:</em> <code>System.currentTimeMillis()</code> đọc đồng hồ treo tường, độ mịn thô tới mili giây và có thể nhảy tiến/lùi khi hệ điều hành đồng bộ giờ NTP, khiến hiệu thời gian bằng 0 hoặc ra số âm. <code>System.nanoTime()</code> là đồng hồ đơn điệu độ phân giải cao dành riêng cho đo khoảng thời gian. Tuy nhiên, kể cả khi dùng <code>nanoTime()</code>, vòng <code>for</code> ngây thơ vẫn nói dối vì HotSpot trộn lượt chạy thông dịch lạnh với biên dịch JIT (làm nóng và OSR), có thể xoá sạch phép tính không dùng tới qua loại bỏ mã chết (DCE), hoặc gộp hằng số.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> <code>System.nanoTime()</code> có thể trả về số âm không, và nên so hai mốc đo thế nào cho đúng?<br>
    <em>Đáp án ngắn:</em> Có — gốc thời gian của nó là tuỳ ý (có thể âm) và quay vòng như số nguyên 64-bit có dấu. Để đo thời lượng, chỉ cần tính hiệu <code>t1 - t0</code> (hiệu này có thể bằng <code>0</code>). Khi cần so sánh hai mốc an toàn qua ranh giới tràn số, theo Javadoc phải trừ trước rồi so với 0 — viết <code>t1 - t0 &lt; 0</code> thay vì <code>t1 &lt; t0</code> (ví dụ kiểm hết hạn bằng <code>System.nanoTime() - deadline &gt;= 0</code>) — và không bao giờ so giá trị <code>nanoTime()</code> giữa hai tiến trình JVM hoặc hai máy khác nhau.<br>
    <em>Lỗi trả lời hay gặp:</em> Nói <code>nanoTime()</code> trả về số nano giây tính từ 1/1/1970 (Unix epoch) — hoàn toàn sai!</li>

  <li><strong>[1–2 năm] Giải thích loại bỏ mã chết (DCE), gộp hằng số (Constant Folding) và OSR trong HotSpot, và cách JMH chặn từng cái.</strong><br>
    <em>Câu trả lời mẫu:</em> <strong>DCE</strong> xảy ra khi C2 chứng minh đầu ra của phép tính không bao giờ được dùng tới rồi xoá sạch vòng lặp (như ta vừa đo: 42,7 ms sụp xuống 0,0003 ms). <strong>Constant Folding</strong> tính sẵn biểu thức trên hằng số ngay lúc biên dịch JIT thay vì tính lại từng vòng. <strong>OSR</strong> biên dịch một vòng lặp nóng ngay giữa lần gọi hàm duy nhất (dấu <code>%</code> trong <code>-XX:+PrintCompilation</code>), trộn khởi động lạnh, chi phí biên dịch và mã OSR kém tối ưu hơn vào chung một kết quả. JMH chặn DCE bằng cách tiêu thụ giá trị trả về hoặc gọi <code>Blackhole.consume()</code>, chặn gộp hằng bằng các trường biến đổi trong <code>@State</code>, và tránh lệch OSR nhờ chạy các lượt <code>@Warmup</code> tách biệt trong khung sinh sẵn trước <code>@Measurement</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Vì sao không nên dùng <code>@Setup(Level.Invocation)</code> cho một bài đo cỡ 10 nano giây?<br>
    <em>Đáp án ngắn:</em> <code>Level.Invocation</code> phải dừng và đồng bộ quanh MỖI lượt gọi đơn, cộng thêm hàng micro giây chi phí khung đo làm lu mờ hoàn toàn phép tính 10 nano giây.<br>
    <em>Lỗi trả lời hay gặp:</em> Tưởng gán kết quả vào biến cục bộ là chặn được DCE (nếu biến đó không bao giờ thoát ra ngoài hay ghi vào Blackhole, C2 vẫn xoá sạch).</li>

  <li><strong>[1–2 năm] Vì sao JMH phải tách tiến trình JVM con mới qua <code>@Fork</code> thay vì chạy bài đo A và bài đo B nối tiếp trong cùng một JVM?</strong><br>
    <em>Câu trả lời mẫu:</em> HotSpot thu thập hồ sơ kiểu toàn cục tại mỗi điểm gọi hàm. Nếu bài đo A chạy một mình, lời gọi interface <code>scorer.score(k)</code> là <strong>đơn hình (monomorphic)</strong> (1 lớp) nên C2 inline thẳng. Nếu bài B và C chạy trong cùng JVM đẩy thêm 2 lớp cài đặt khác qua đúng điểm gọi đó, nó tụt xuống <strong>đa hình lớn (megamorphic)</strong> (≥ 3 lớp) — buộc tra bảng hàm ảo/interface và làm đúng cùng mã chậm đi hơn 3 lần (như Demo 3 đo được: 0,86 ns/op so với 2,89 ns/op). Tách JVM bằng <code>@Fork</code> cô lập hoàn toàn hồ sơ JIT, bố cục heap và trạng thái GC giữa các bài đo và giữa các lần thử thống kê.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Điểm gọi monomorphic, bimorphic và megamorphic khác nhau ra sao trong HotSpot?<br>
    <em>Đáp án ngắn:</em> 1 lớp cụ thể (inline kèm một phép kiểm lớp siêu rẻ), 2 lớp (vẫn có thể inline rẽ 2 nhánh), và từ 3 lớp trở lên (quay về gọi gián tiếp qua vtable/itable, mất cả inlining lẫn các tối ưu hoá đi sau nó).<br>
    <em>Lỗi trả lời hay gặp:</em> Nghĩ <code>@Fork</code> chỉ để giải phóng RAM/GC giữa hai bài đo mà bỏ quên ô nhiễm hồ sơ kiểu JIT.</li>

  <li><strong>[3–4 năm] Vì sao lấy trung bình <code>p99</code> của 4 máy chủ backend là sai toán học, và khuếch đại độ trễ đuôi ảnh hưởng ra sao tới một API gọi toả nhánh (fan-out) sang 20 dịch vụ?</strong><br>
    <em>Câu trả lời mẫu:</em> Phân vị là thống kê theo thứ tự phi tuyến phụ thuộc cả vào lưu lượng lẫn toàn bộ phân bố độ trễ của từng máy; lấy trung bình của máy đông khách <code>p99 = 5 ms</code> (10.000 req) với máy ít khách <code>p99 = 500 ms</code> (100 req) ra con số vô nghĩa <code>252,5 ms</code> trong khi p99 gộp thật chỉ là <code>5 ms</code>. Về gọi toả nhánh, nếu một endpoint gọi song song 20 dịch vụ độc lập và chờ đủ cả 20, mỗi dịch vụ có 1% xác suất chậm, thì xác suất ít nhất một lời gọi dính đuôi là <code>1 - 0,99^20 ≈ 18,2%</code> — gần 1 trong 5 người dùng sẽ lãnh trọn p99 của dịch vụ bên dưới!<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Hệ thống giám sát production gộp phân vị nhiều pod đúng bằng cách nào, và ta giảm tác hại của độ trễ đuôi khi fan-out thế nào?<br>
    <em>Đáp án ngắn:</em> Cộng các thùng đếm histogram gộp được (HdrHistogram hoặc <code>_bucket</code> của Prometheus) trên mọi pod trước, rồi mới tính <code>histogram_quantile</code>. Để giảm đuôi fan-out: đặt timeout chặt cho từng lời gọi, gom lô (batch)/cache để giảm <code>N</code>, dùng circuit breaker/fallback, hoặc gửi yêu cầu dự phòng (hedged requests — chỉ cho thao tác đọc luỹ đẳng khi còn dư tài nguyên).<br>
    <em>Lỗi trả lời hay gặp:</em> Đề xuất "lấy trung bình có trọng số theo số request của các p99" — kể cả trung bình có trọng số của các phân vị vẫn SAI toán học!</li>

  <li><strong>[3–4 năm] Một dịch vụ Spring Boot chạy pool 50 luồng gánh <code>λ = 400 req/s</code> với thời gian xử lý trung bình <code>W_s = 80 ms</code>. Cổng thanh toán bên ngoài bỗng chậm lại đẩy thời gian xử lý <code>W_s</code> lên <code>220 ms</code>. Áp định luật Little phân tích chuyện gì xảy ra — và tăng pool từ 50 lên 500 luồng có chữa được sự cố không?</strong><br>
    <em>Câu trả lời mẫu:</em> Lúc bình thường với thời gian xử lý <code>W_s = 0,08 s</code>, số luồng bận cần thiết là <code>L_s = 400 × 0,08 = 32</code> luồng (an toàn dưới 50; trần <code>λ_max = 50 / 0,08 = 625 req/s</code>). Khi <code>W_s</code> nhảy lên <code>0,22 s</code>, để gánh 400 req/s cần tới <code>L_s = 400 × 0,22 = 88</code> luồng bận, còn trần của pool 50 luồng sụp xuống <code>λ_max = 50 / 0,22 ≈ 227 req/s</code>! Vì <code>400 &gt; 227</code>, hàng đợi bão hoà, thời gian chờ <code>W_q</code> vọt lên và request bị từ chối (hàng đợi có trần) hoặc gây OOM (hàng đợi vô hạn). Lưu ý rằng công thức trần <code>λ_max = N / W_s</code> phải dùng <em>thời gian xử lý</em> <code>W_s</code> (thời gian luồng thật sự bị giữ), không phải tổng thời gian phản hồi <code>W = W_q + W_s</code>: nếu <code>W</code> đo được đã bao gồm thời gian chờ hàng đợi thì không được lấy <code>N / W</code> làm trần thông lượng. Tăng pool lên 500 luồng chỉ có ích <em>nếu</em> cổng thanh toán và pool CSDL của bạn chịu nổi 88+ kết nối đồng thời; ngược lại, nếu chính dịch vụ bên dưới đang quá tải, 500 luồng sẽ đập vào nó mạnh hơn, kéo <code>W_s</code> dài thêm, vắt kiệt HikariCP và gây sập dây chuyền!<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Vậy trên production bạn xử lý thế nào thay vì tăng mù số luồng?<br>
    <em>Đáp án ngắn:</em> Cô lập lời gọi thanh toán trong vách ngăn (bulkhead) riêng kèm timeout + circuit breaker, thải tải sớm (trả 503/429 nhanh) khi độ đồng thời chạm trần an toàn, và sửa hoặc mở rộng đúng nút thắt bên dưới (hoặc chuyển sang xử lý bất đồng bộ qua hàng đợi nếu nghiệp vụ cho phép).<br>
    <em>Lỗi trả lời hay gặp:</em> Nhìn <code>L = λ · W</code> rồi tưởng tăng <code>L</code> (số luồng) thì <code>W_s</code> vẫn đứng yên khi tài nguyên bên dưới đã bão hoà — hoặc lấy tổng thời gian phản hồi <code>W</code> (đã gồm thời gian chờ hàng đợi <code>W_q</code>) để tính <code>N / W</code> làm trần pool.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>java chay/jvc-12-1-do-hieu-nang-dung/01-dce-and-constant-folding.java</code> trên máy bạn. Sau đó sửa <code>deadLoop</code> để cộng dồn <code>long acc = 0; acc += mix64(x + i);</code> nhưng <em>không</em> trả về và không gán <code>acc</code> vào <code>blackhole</code>, rồi chạy lại — tự kiểm chứng xem C2 có vẫn xoá sạch vòng lặp không!</li>
  <li>Biên dịch và chạy <code>02-osr-and-warmup.java</code> với <code>-XX:+PrintCompilation</code> (đúng lệnh ở Mục 3), tìm các dòng có cờ <code>%</code> của <code>OsrAndWarmup::naiveSingleGiantLoop</code> và đối chiếu chỉ số bytecode <code>@ N</code> với lệnh <code>goto N</code> trong output <code>javap -c -p</code>.</li>
  <li>Chạy cả hai chế độ của <code>03-profile-pollution-fork.java</code> (<code>monomorphic</code> và <code>polluted</code>). Tiếp theo, sửa mảng <code>mixed</code> chỉ còn đúng <strong>2</strong> lớp cụ thể (<code>XorScorer</code> và <code>AddShiftScorer</code> — nhị hình bimorphic!) thay vì 3, nhưng <strong>giữ nguyên độ dài 4 phần tử</strong>: <code>new KeyScorer[] { new XorScorer(), new AddShiftScorer(), new XorScorer(), new AddShiftScorer() }</code> (vì <code>sumScores</code> dùng mặt nạ bit <code>mask = scorers.length - 1</code> đòi hỏi độ dài là luỹ thừa của 2 — nếu bạn chỉ xoá <code>RotateScorer</code> để mảng còn 3 phần tử thì <code>mask = 2</code> khiến <code>i &amp; 2</code> chỉ chạy chỉ số 0 và 2, <code>AddShiftScorer</code> không bao giờ được gọi và bài đo âm thầm biến lại thành đơn hình!). So tốc độ <code>ns/op</code> giữa đơn hình, nhị hình và đa hình lớn.</li>
  <li>Chạy <code>04-percentiles-and-fanout.java</code>, thêm <code>N = 20</code> và <code>N = 100</code> vào mảng <code>fanouts</code>; kiểm chứng xem tỉ lệ quan sát <code>&gt;=80ms</code> có khớp sát <code>1 - 0,99^N</code> (≈ 18,2% và ≈ 63,4%) không.</li>
  <li>Chạy <code>05-littles-law-threadpool.java</code>, sau đó đổi <code>poolSize</code> từ <code>8</code> lên <code>16</code> (giữ nguyên <code>serviceMs = 20</code>): tự tính trước trần thông lượng thực tế mới theo <code>W_s</code> đo được trên máy bạn, rồi chạy kiểm chứng Chế độ 3 (500 req/s) tụt về <code>rejected = 0</code> và bất biến <code>lambda * W ≈ sampled L</code> vẫn khớp!</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy <code>deadLoop</code> vẫn tụt xuống dưới 1 ms dù có biến cộng dồn cục bộ không thoát ra ngoài, khớp đúng vị trí bytecode <code>@ N</code> của OSR với <code>javap -c</code>, đo được chênh lệch monomorphic / bimorphic / megamorphic ở Demo 3, và chứng kiến Chế độ 3 ở Demo 5 hết hoàn toàn lượt bị từ chối khi tăng <code>poolSize</code> lên 16.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dead Code Elimination — DCE (loại bỏ mã chết)</span><span class="v">Tối ưu JIT xoá sạch phép tính không tạo tác dụng phụ ra ngoài, làm vòng lặp benchmark ngây thơ sụp về ~0 ns.</span></div>
  <div class="kv"><span class="k">Constant Folding (gộp hằng số)</span><span class="v">Tính sẵn biểu thức trên hằng số một lần ngay lúc biên dịch thay vì chạy lại trong mỗi vòng lặp.</span></div>
  <div class="kv"><span class="k">On-Stack Replacement — OSR (thay thế trên ngăn xếp)</span><span class="v">Cơ chế HotSpot (dấu <code>%</code> trong <code>-XX:+PrintCompilation</code>) biên dịch vòng lặp nóng ngay lúc đang chạy rồi tráo khung ngăn xếp mà không thoát hàm.</span></div>
  <div class="kv"><span class="k">Profile Pollution (ô nhiễm hồ sơ kiểu)</span><span class="v">Cho ≥ 3 lớp cài đặt đi qua cùng một điểm gọi trong một JVM khiến nó tụt từ đơn hình (inline) sang đa hình lớn (gọi bảng ảo).</span></div>
  <div class="kv"><span class="k">JMH &amp; Blackhole (khung đo vi mô &amp; hố đen)</span><span class="v">Thư viện đo vi mô chính thức của OpenJDK dùng <code>@Fork</code>, <code>@Warmup</code>, <code>@State</code> và <code>Blackhole.consume()</code> để chặn các bẫy JIT.</span></div>
  <div class="kv"><span class="k">Latency Percentile (phân vị độ trễ p50/p95/p99)</span><span class="v">Ngưỡng mà 50/95/99% request hoàn tất nhanh hơn nó; phơi bày các cú khựng đuôi bị trung bình che khuất.</span></div>
  <div class="kv"><span class="k">Tail-Latency Amplification (khuếch đại độ trễ đuôi)</span><span class="v">Khi một request gọi toả nhánh song song tới <code>N</code> dịch vụ có xác suất chậm <code>p</code>, tỉ lệ dính đuôi phình thành <code>1 - (1 - p)^N</code>.</span></div>
  <div class="kv"><span class="k">Little's Law (định luật Little: <code>L = λ · W</code>)</span><span class="v">Trong mọi hệ thống hàng đợi ổn định, độ đồng thời trung bình <code>L</code> bằng tốc độ đến <code>λ</code> nhân thời gian lưu trú <code>W</code>, áp trần <code>λ_max = poolSize / W_s</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đo khoảng thời gian bằng <code>System.nanoTime()</code>, không dùng <code>currentTimeMillis()</code>:</strong> đồng hồ treo tường thô và không đơn điệu; tính thời lượng bằng hiệu <code>t1 - t0</code> và khi so hai mốc thì so hiệu với 0 (vd <code>t1 - t0 &lt; 0</code>) thay vì so trực tiếp hai mốc.</li>
  <li><strong>Vòng <code>for</code> ngây thơ bị HotSpot đánh lừa nặng nề:</strong> đo thật trên JDK 21 cho thấy C2 kéo 10 triệu vòng từ 42,7 ms xuống 0,0003 ms (DCE) và 0,0002 ms (gộp hằng), kích hoạt OSR giữa vòng (cờ <code>%</code> tại bytecode <code>@ 9</code>), và làm đúng cùng mã chậm đi 3,36 lần (0,86 → 2,89 ns/op) do ô nhiễm hồ sơ kiểu khi đo chung một JVM.</li>
  <li><strong>Dùng OpenJDK JMH cho microbenchmark Java:</strong> cô lập JVM bằng <code>@Fork</code>, bỏ pha lạnh bằng <code>@Warmup</code>, lấy đầu vào từ <code>@State</code>, chặn DCE bằng giá trị trả về hoặc <code>Blackhole</code>, và luôn kiểm tốc độ cấp phát bằng <code>-prof gc</code>.</li>
  <li><strong>Nhìn p95/p99 thay vì trung bình — và không bao giờ lấy trung bình các p99:</strong> 2% cú khựng đuôi ẩn sau mức trung bình 4,46 ms trong khi p99 vọt lên 157,55 ms; gọi toả nhánh 50 shard khuếch đại đuôi 1% thành ~39,5% người dùng bị chậm; gộp nhiều pod phải cộng thùng histogram trước.</li>
  <li><strong>Định cỡ pool và bắt bão hoà bằng định luật Little (<code>L = λ · W</code>):</strong> trần bền vững của <code>ThreadPoolExecutor</code> là <code>λ_max = N / W_s</code> theo <code>W_s</code> trung bình <em>đo được</em>; chạy sát mức sử dụng 90% đã nhân thời gian chờ hàng đợi <code>W_q</code> lên nhiều lần trước khi có lượt bị từ chối — và 0 lượt bị từ chối trong lần đo ngắn không chứng minh tải đang dưới trần.</li>
  <li><strong>Đo trước, soi profiler sau, mỗi lần sửa một thứ rồi đo lại:</strong> tối ưu mù phần mã lạnh chỉ tốn công; bài kế tiếp (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">Bài 12.2</a>) ta dùng JDK Flight Recorder để bắt đúng nút thắt trên hệ thống chạy thật.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JMH — Java Microbenchmark Harness</span><span class="lc-sub">Kho mã nguồn chính thức của JMH kèm bộ ví dụ mẫu kinh điển jmh-samples minh hoạ DCE, gộp hằng, Blackhole, @State, @Fork và profiler.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu công cụ Java SE 21 — lệnh java và các cờ JVM</span><span class="lc-sub">Tài liệu chính thức về các cờ chẩn đoán và biên dịch JIT của HotSpot như -XX:+PrintCompilation.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — ThreadPoolExecutor</span><span class="lc-sub">Đặc tả chính thức về cỡ pool core/max, hàng đợi có trần, chính sách từ chối và các chỉ số theo dõi pool.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — ThreadPoolExecutor.java</span><span class="lc-sub">Đọc trực tiếp hàm getActiveCount() lấy mainLock và execute() điều phối việc qua luồng và hàng đợi.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chẩn đoán sự cố Java SE 21 (Troubleshooting Guide)</span><span class="lc-sub">Tài liệu chính thức của Oracle về phương pháp chẩn đoán hiệu năng, bộ nhớ và luồng JVM trên production.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — JDK Flight Recorder and Mission Control: record in production, read hot methods, allocations and locks|||12.2 — JDK Flight Recorder và Mission Control: ghi trong production, đọc method nóng, cấp phát và khoá",
      slug: "jvc-12-2-jfr-jmc",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ JDK Flight Recorder (JFR) và Mission Control (JMC) trên JDK 21: kiến trúc vòng đệm chi phí thấp, bật bằng -XX:StartFlightRecording và jcmd/DiagnosticCommand, đọc ExecutionSample, ObjectAllocationSample, JavaMonitorEnter vs ThreadPark qua jfr CLI, sự kiện tự định nghĩa + RecordingStream và tẩy bí mật bằng jfr scrub.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.2 — JFR & Mission Control: record in prod, read hot methods, allocs & locks|||12.2 — JFR & Mission Control: ghi production, đọc method nóng, cấp phát và khoá
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · JDK Flight Recorder &amp; Mission Control</span>
<h2>Turn on the JVM's black box in production: record safely with JFR, pinpoint hot methods, allocations, and lock contention via CLI and Mission Control</h2>
<p class="lead">In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a> you learned how to measure honestly before touching a single line of code. The next question is what every backend engineer faces at 2 AM when p99 latency spikes on production: <em>where</em> inside a live JVM is the time going — CPU, garbage allocation, GC pauses, or threads waiting on a lock — without restarting the service or tanking throughput? By the end of this lesson you will know how JDK Flight Recorder (JFR) works inside HotSpot, start and dump recordings with <code>-XX:StartFlightRecording</code> and live <code>jcmd</code> / diagnostic commands, dissect <code>ExecutionSample</code>, <code>ObjectAllocationSample</code>, <code>JavaMonitorEnter</code>, and <code>ThreadPark</code> with the <code>jfr</code> CLI and JDK Mission Control (JMC), emit custom domain events with <code>RecordingStream</code>, scrub secrets safely with <code>jfr scrub</code>, and measure JFR's real overhead on JDK 21.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6 — JVM memory and garbage collection</a> introduced <code>jcmd</code> and ran a quick <code>jfr view gc-pauses</code> and <code>allocation-by-site</code> on an allocation hiccup demo; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-7-profiler">OS 15.4 — Language profilers</a> compared <code>jfr view hot-methods</code>, <code>async-profiler</code>, Node <code>--cpu-prof</code>, and Python <code>py-spy</code> on an O(n²) report endpoint. <strong>We do not repeat those demos here.</strong> This lesson goes deep into JFR's internal ring-buffer architecture, <code>default.jfc</code> vs <code>profile.jfc</code> settings, full <code>jfr</code> CLI workflows (<code>summary</code>, <code>print</code>, <code>metadata</code>, <code>view</code>, <code>scrub</code>), the critical <code>JavaMonitorEnter</code> vs <code>ThreadPark</code> lock trap, custom <code>jdk.jfr.Event</code> + live <code>RecordingStream</code> (JEP 349), JDK Mission Control triage, secret-leak defense, and real overhead measurements.</p></div>

<h3>1. Inside JFR's architecture: why this JVM "black box" stays on 24/7 in production</h3>
<p><strong>Everyday analogy:</strong> think of JDK Flight Recorder as the <strong>black box flight data recorder</strong> bolted inside an airplane. Airlines do not wait for an engine to catch fire and then ask the pilot to "please fly again tomorrow with sensors attached." The black box records continuously into a fixed-size circular ring buffer: old data is quietly overwritten once the buffer is full, so disk and RAM never grow without bound, and whenever an incident happens you dump the last 10–60 minutes immediately with the exact timeline intact.</p>

<p><strong>Real-world scenario:</strong> imagine your Spring Boot backend (or CTCache server) runs in a Docker container on a VPS or Kubernetes cluster. At 10:15 PM, alerts fire: p99 jumps from 12 ms to 900 ms for four minutes, then recovers by itself. Without continuous JFR, you have nothing left to inspect — logs only say "request timed out." With a continuous circular JFR recording enabled at startup, one command dumps the last 30 minutes to a <code>.jfr</code> file containing CPU samples, allocations, GC pauses, lock contention, slow sockets, and JVM flags for that exact four-minute window.</p>

<p><strong>History and verified JDK milestones:</strong> Flight Recorder originated in the JRockit JVM, was merged into Oracle HotSpot as a commercial feature, and became free open-source in <strong>OpenJDK 11</strong> via <strong>JEP 328</strong> (Flight Recorder, 2018). <strong>JDK 14</strong> added <strong>JEP 349</strong> (JFR Event Streaming) so tools can consume live events in real time without waiting for a dump file. In <strong>JDK 25</strong> (described here from OpenJDK JEP records; not executed on our JDK 21 machine), JFR gained three major profiling upgrades: <strong>JEP 509</strong> (JFR CPU-Time Profiling, experimental), <strong>JEP 518</strong> (JFR Cooperative Sampling), and <strong>JEP 520</strong> (JFR Method Timing &amp; Tracing).</p>

<p><strong>Inside HotSpot — why JFR is so cheap:</strong> traditional Java profilers often rewrite bytecode on every method entry/exit (heavy CPU and JIT interference) or dump huge text logs. JFR takes a completely different architecture baked directly into the HotSpot C++ runtime:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Event Producers</span><span class="lz-v">HotSpot subsystems (sampler, GC, monitor, JIT, safepoints) and Java classes (<code>jdk.jfr.Event</code>) emit typed events only when enabled and above their configured <code>threshold</code> / <code>throttle</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Thread-Local Buffers</span><span class="lz-v">Each Java thread writes binary records into its <em>own</em> small memory buffer — zero global lock contention on the hot path!</span></div>
<div class="lz-layer"><span class="lz-k">3. Global Buffers</span><span class="lz-v">When a thread-local buffer fills up, JFR flushes it into a shared pool of global memory buffers in bulk.</span></div>
<div class="lz-layer"><span class="lz-k">4. Disk Repository</span><span class="lz-v">For disk-backed recordings (<code>disk=true</code>), a background recorder thread writes sequential binary <strong>chunks</strong> to a temporary repository directory, pruning old chunks once <code>maxage</code> or <code>maxsize</code> is reached.</span></div>
<div class="lz-layer"><span class="lz-k">5. Compact Binary .jfr</span><span class="lz-v">Each chunk is self-contained with its own metadata schema and deduplicated <strong>constant pools</strong> (class names, method names, stack traces, threads stored once as integer IDs + LEB128 varint encoding).</span></div>
</div>

<p><strong>Comparison with Node.js:</strong> if you come from Node.js (like running Express on a VPS), you are used to separate tools: <code>node --cpu-prof</code> for CPU profiles (which only writes a <code>.cpuprofile</code> JSON file when the process exits cleanly, unless controlled over the V8 Inspector WebSocket), <code>--heap-prof</code> or heap snapshots for memory, and <code>diagnostics_channel</code> for app-level hooks. Because V8 has no unified built-in binary ring buffer across CPU, GC, locks, I/O, and custom events, engineers usually attach profilers briefly on demand or run an external agent. On the JVM, JFR unifies all of those signals in one synchronized nanosecond-timestamped binary stream built right into the runtime.</p>

<h3>2. Two ways to record: <code>-XX:StartFlightRecording</code> at startup and live <code>jcmd</code> without restarting</h3>
<p>You control JFR in two complementary ways: (1) <strong>always-on from boot</strong> via a JVM startup flag so you never miss a sudden spike, or (2) <strong>on-demand on an already running JVM</strong> via <code>jcmd</code> (or the HotSpot <code>DiagnosticCommand</code> MBean) with zero restart.</p>

<p>Both ways accept a configuration template (<code>.jfc</code> XML file). JDK 21 ships with two official templates in <code>$JAVA_HOME/lib/jfr/</code>: <code>default.jfc</code> (labeled <em>Continuous</em>: "typically less than 1 % overhead") and <code>profile.jfc</code> (labeled <em>Profiling</em>: "typically around 2 % overhead"). Below are the exact key differences verified directly from OpenJDK 21.0.9's <code>default.jfc</code> and <code>profile.jfc</code>:</p>

<table>
<thead><tr><th>Event / Setting</th><th><code>settings=default</code> (Continuous)</th><th><code>settings=profile</code> (Profiling)</th><th>What it affects</th></tr></thead>
<tbody>
<tr><td><code>jdk.ExecutionSample</code></td><td><code>period = 20 ms</code></td><td><code>period = 10 ms</code></td><td>Java CPU method sampling frequency (2× finer in <code>profile</code>)</td></tr>
<tr><td><code>jdk.ObjectAllocationSample</code></td><td><code>throttle = 150/s</code></td><td><code>throttle = 300/s</code></td><td>Max allocation sample events per second (both keep <code>stackTrace=true</code>)</td></tr>
<tr><td><code>jdk.ObjectAllocationInNewTLAB</code></td><td><code>enabled = false</code></td><td><code>enabled = false</code></td><td>Legacy unthrottled TLAB event — kept OFF in both templates to protect overhead</td></tr>
<tr><td><code>jdk.JavaMonitorEnter</code> / <code>ThreadPark</code></td><td><code>threshold = 20 ms</code></td><td><code>threshold = 10 ms</code></td><td>Only lock waits longer than threshold are recorded</td></tr>
<tr><td><code>jdk.FileRead</code> / <code>SocketRead</code></td><td><code>threshold = 20 ms</code></td><td><code>threshold = 10 ms</code></td><td>Slow file and network I/O events</td></tr>
<tr><td><code>jdk.JavaMonitorInflate</code></td><td><code>enabled = false</code></td><td><code>enabled = true (10 ms)</code></td><td>Records when a lightweight lock inflates to an OS monitor (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Lesson 8.3</a>)</td></tr>
<tr><td><code>jdk.OldObjectSample</code></td><td><code>stackTrace = false</code></td><td><code>stackTrace = true</code></td><td>Memory-leak candidate tracking (types only vs types + allocation stack traces)</td></tr>
<tr><td><code>jdk.Deoptimization</code></td><td><code>stackTrace = false</code></td><td><code>stackTrace = true</code></td><td>Captures stack trace when JIT C2 falls back to interpreter</td></tr>
</tbody>
</table>

<p><strong>Way 1 — Continuous ring buffer at JVM startup:</strong> in production Docker/Kubernetes deployments, pass a bounded circular recording so RAM and disk stay capped forever:</p>

<pre><code class="language-bash"><span class="tok-comment"># Always-on circular production flight recorder (bounded by 1 hour OR 250 MB)</span>
java -XX:StartFlightRecording=name=prod-ring,settings=default,disk=true,maxage=1h,maxsize=250m &#92;
     -jar app.jar

<span class="tok-comment"># Short diagnostic run that automatically writes a file when the JVM exits cleanly</span>
java -XX:StartFlightRecording=filename=run.jfr,settings=profile,dumponexit=true &#92;
     MyWorkload.java</code></pre>

<p><strong>Way 2 — Live control on a running JVM without restarting:</strong> when a service is already running without any JFR flags, attach with <code>jcmd</code> from the same OS user (or container shell) to start, inspect, dump, and stop recordings on the fly:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Find the Java PID</span>
jcmd

<span class="tok-comment"># 2. Start a bounded live recording (or add duration=60s,filename=/tmp/snap.jfr to auto-stop)</span>
jcmd &lt;pid&gt; JFR.start name=prod-diag settings=profile disk=true maxage=10m maxsize=50m

<span class="tok-comment"># 3. Check active recordings</span>
jcmd &lt;pid&gt; JFR.check

<span class="tok-comment"># 4. Copy the current circular buffer to a .jfr file (recording keeps running!)</span>
jcmd &lt;pid&gt; JFR.dump name=prod-diag filename=/tmp/prod-diag.jfr

<span class="tok-comment"># 5. Stop the recording when done</span>
jcmd &lt;pid&gt; JFR.stop name=prod-diag</code></pre>

<p><strong>Inside HotSpot — what if your minimal production container has no <code>jcmd</code> binary (distroless / JRE-only image)?</strong> Under the hood, <code>jcmd</code> connects to the target JVM over a local Unix socket and sends text commands to HotSpot's internal diagnostic command dispatcher — the exact same dispatcher exposed through the platform MBean <code>com.sun.management:type=DiagnosticCommand</code>! That means you can trigger <code>JFR.start</code>, <code>JFR.check</code>, <code>JFR.dump</code>, and <code>JFR.stop</code> from Java code (or an authenticated internal admin endpoint / JMX) even when <code>jcmd</code> is missing. Below is the core MBean invocation from Demo 2 (<code>LiveJfrControl.java</code>) on JDK 21 and the exact HotSpot diagnostic output:</p>

<pre><code class="language-java"><span class="tok-comment">// LiveJfrControl.java (core MBean calls)</span>
MBeanServer mbs = ManagementFactory.getPlatformMBeanServer();
ObjectName diag = new ObjectName("com.sun.management:type=DiagnosticCommand");

<span class="tok-comment">// Identical HotSpot engine behind: jcmd &lt;pid&gt; JFR.start / JFR.check / JFR.dump / JFR.stop</span>
dcmd(mbs, diag, "jfrStart", "name=prod-diag", "settings=profile", "disk=true", "maxage=10m", "maxsize=50m");
dcmd(mbs, diag, "jfrCheck");
<span class="tok-comment">// ... 2 seconds of live cache + lock workload ...</span>
dcmd(mbs, diag, "jfrDump", "name=prod-diag", "filename=live-dump.jfr");
dcmd(mbs, diag, "jfrStop", "name=prod-diag");</code></pre>

<div class="out">Running LiveJfrControl (PID=27788), invoking HotSpot JFR diagnostic commands...
=== JFR.start ===
Started recording 1.

Use jcmd 27788 JFR.dump name=prod-diag filename=FILEPATH to copy recording data to file.
=== JFR.check ===
Recording 1: name=prod-diag maxsize=50.0MB maxage=10m (running)
=== JFR.dump ===
Dumped recording "prod-diag", 447.9 kB written to:

/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-12-2-jfr-jmc/02-live-dump.jfr
=== JFR.stop ===
Stopped recording "prod-diag".
LiveJfrControl finished cleanly. steps=81 sink=169

=== jfr summary on live dump ===

 Version: 2.1
 Chunks: 1
 Start: 2026-12-02 05:51:50 (UTC)
 Duration: 2 s

 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.SystemProcess                        1194        162193
 jdk.NativeLibrary                         960         80647
 jdk.ActiveSetting                         720         20782
…</div>

<p>Notice that a full 2-second <code>profile</code> recording with 1,000+ environment, module, flag, and runtime events took only <strong>447.9 kB</strong> on disk — smaller than a single PNG screenshot — because of JFR's binary encoding and chunk constant pools.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — relying on <code>dumponexit=true</code> when Kubernetes or Docker kills your pod with <code>SIGKILL</code> (exit 137).</strong> <code>dumponexit=true</code> only flushes the recording during a <em>graceful</em> JVM shutdown (<code>SIGTERM</code> / normal exit). If the Linux OOM killer hits your container with <code>SIGKILL</code> (exit 137) or the process crashes hard, <code>dumponexit</code> never runs! For crash survival, point the JFR disk repository to a mounted volume with <code>-XX:FlightRecorderOptions=repository=/var/jfr/repo</code> so completed chunks stay on disk. Note that JFR creates a per-JVM subdirectory <code>&lt;yyyy_MM_dd_HH_mm_ss&gt;_&lt;pid&gt;</code> inside <code>repository</code>, and <code>jfr assemble</code> only merges <code>.jfr</code> files located directly inside the directory you pass — so recover with <code>jfr assemble /var/jfr/repo/&lt;date_time_pid-subdir&gt; recovered.jfr</code>. Also remember that events still sitting in in-memory buffers at the moment of <code>SIGKILL</code> are lost, and an in-progress chunk being written during the crash may be truncated/unreadable. Always set explicit <code>maxsize</code> and <code>maxage</code> as well (JDK 21 defaults an unbounded recording with a filename to <code>maxsize=250MB</code>, which can still fill a small container's <code>/tmp</code> tmpfs!).</p></div>

<h3>3. Catching three bottlenecks in one recording with <code>jfr summary</code>, <code>jfr view</code>, and <code>jfr print</code></h3>
<p>Now let us build a complete, runnable multi-threaded backend simulation (save it in your working folder as <code>JfrThreeBottlenecks.java</code>) that intentionally plants <strong>four</strong> classic production problems inside one JVM running for 2.5 seconds — and see how JFR exposes every single one of them (measured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores — your exact counts will differ slightly per run):</p>
<ul>
  <li><strong>Thread <code>ctcache-cpu-worker</code>:</strong> repeatedly hashes cache keys with <code>SHA-256</code> into a reused 32-byte output buffer in <code>computeDigestHotPath()</code> → pure CPU hotspot without polluting allocation numbers.</li>
  <li><strong>Thread <code>ctcache-alloc-worker</code>:</strong> runs a fixed 1,000,000 iterations allocating 16 KB temporary <code>byte[]</code> buffers and <code>StringBuilder</code> strings in <code>buildPayloadGarbage(1_000_000)</code> → allocation storm + Young GC churn (fixed iteration count also lets you measure before vs after honestly in the Practice section).</li>
  <li><strong>Threads <code>ctcache-sync-1</code> &amp; <code>ctcache-sync-2</code>:</strong> contend on <code>synchronized (AUDIT_LOCK)</code> held for 35 ms → JVM monitor contention.</li>
  <li><strong>Threads <code>ctcache-lock-1</code> &amp; <code>ctcache-lock-2</code>:</strong> contend on a <code>ReentrantLock</code> (<code>SHARD_LOCK</code>) held for 35 ms → AQS lock contention (watch what happens to this one!).</li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Save as JfrThreeBottlenecks.java (complete runnable program)</span>
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.locks.ReentrantLock;

class JfrThreeBottlenecks {
    static final Object AUDIT_LOCK = new Object();
    static final ReentrantLock SHARD_LOCK = new ReentrantLock();
    static volatile long sink = 0;
    static volatile boolean running = true;

    public static void main(String[] args) throws Exception {
        CountDownLatch started = new CountDownLatch(6);

        <span class="tok-comment">// 1. CPU hot path: repeated SHA-256 digest on cache keys (reuses 32B output buffer)</span>
        Thread cpuWorker = new Thread(() -&gt; {
            started.countDown();
            computeDigestHotPath();
        }, "ctcache-cpu-worker");

        <span class="tok-comment">// 2. Fixed-count allocation storm: 1,000,000 iterations of 16 KB temporary buffers</span>
        Thread allocWorker = new Thread(() -&gt; {
            started.countDown();
            buildPayloadGarbage(1_000_000);
        }, "ctcache-alloc-worker");

        <span class="tok-comment">// 3. Synchronized monitor contention -&gt; triggers jdk.JavaMonitorEnter</span>
        Runnable syncTask = () -&gt; {
            started.countDown();
            while (running) {
                recordAuditEntrySynchronized();
            }
        };
        Thread sync1 = new Thread(syncTask, "ctcache-sync-1");
        Thread sync2 = new Thread(syncTask, "ctcache-sync-2");

        <span class="tok-comment">// 4. ReentrantLock contention -&gt; triggers jdk.ThreadPark (NOT JavaMonitorEnter!)</span>
        Runnable reentrantTask = () -&gt; {
            started.countDown();
            while (running) {
                updateShardWithReentrantLock();
            }
        };
        Thread lock1 = new Thread(reentrantTask, "ctcache-lock-1");
        Thread lock2 = new Thread(reentrantTask, "ctcache-lock-2");

        cpuWorker.start();
        allocWorker.start();
        sync1.start();
        sync2.start();
        lock1.start();
        lock2.start();

        started.await();
        Thread.sleep(2500);
        running = false;

        cpuWorker.join();
        allocWorker.join();
        sync1.join();
        sync2.join();
        lock1.join();
        lock2.join();

        System.out.println("Done 3-bottleneck workload. sink=" + sink);
    }

    static void computeDigestHotPath() {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] data = "ctcache:session:user-42819:profile".getBytes(StandardCharsets.UTF_8);
            byte[] digest = new byte[32];
            long acc = 0;
            while (running) {
                md.update(data);
                md.digest(digest, 0, digest.length);
                data[0] = digest[0];
                acc += digest[0];
            }
            sink ^= acc;
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    static void buildPayloadGarbage(int requests) {
        long acc = 0;
        for (int i = 0; i &lt; requests; i++) {
            byte[] rawPayload = new byte[16 * 1024]; <span class="tok-comment">// 16 KB temporary buffer</span>
            rawPayload[0] = (byte) (i &amp; 0xff);
            StringBuilder sb = new StringBuilder(256);
            sb.append("cache-entry-").append(i).append("-len-").append(rawPayload.length);
            acc += sb.toString().length() + rawPayload[0];
        }
        sink ^= acc;
    }

    static void recordAuditEntrySynchronized() {
        synchronized (AUDIT_LOCK) {
            busySleepMs(35);
            sink++;
        }
    }

    static void updateShardWithReentrantLock() {
        SHARD_LOCK.lock();
        try {
            busySleepMs(35);
            sink++;
        } finally {
            SHARD_LOCK.unlock();
        }
    }

    static void busySleepMs(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Record with the built-in profile template (note: on Homebrew macOS, if jfr is not on PATH,</span>
<span class="tok-comment"># use "$JAVA_HOME/bin/jfr" or "/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home/bin/jfr")</span>
java -XX:StartFlightRecording=filename=bottlenecks.jfr,settings=profile,dumponexit=true &#92;
     JfrThreeBottlenecks.java

jfr summary bottlenecks.jfr</code></pre>

<div class="out">[0.236s][info][jfr,startup] Started recording 1. No limit specified, using maxsize=250MB as default.
[0.236s][info][jfr,startup] 
[0.236s][info][jfr,startup] Use jcmd 36020 JFR.dump name=1 to copy recording data to file.
Done 3-bottleneck workload. sink=-1463818741</div>

<h4>Step 3.1 — Always start with <code>jfr summary</code>: the 10-second x-ray</h4>
<p>Before opening a GUI or printing thousands of events, run <code>jfr summary</code>. It prints the binary format version, chunk count, recording duration, and every event type sorted by count — immediately telling you where the smoke is:</p>

<div class="out"> Version: 2.1
 Chunks: 1
 Start: 2026-12-02 06:06:36 (UTC)
 Duration: 3 s

 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.GCPhaseParallel                      8990        228198
 jdk.SystemProcess                        1215        164970
 jdk.PromoteObjectInNewPLAB               1117         18891
…
 jdk.ObjectAllocationSample                421          6332
…
 jdk.ThreadSleep                           125          2377
…
 jdk.ExecutionSample                        82           897
…
 jdk.ThreadPark                             62          2480
…
 jdk.GarbageCollection                      18           396
 jdk.YoungGarbageCollection                 18           228
 jdk.G1GarbageCollection                    18           228
…
 jdk.GCPhasePause                           18           408
…
 jdk.JavaMonitorEnter                        2            48</div>

<p>In just 3 seconds, <code>jfr summary</code> already gives an experienced engineer three clear leads to investigate: (1) <strong>18 Young GCs in 3 seconds</strong> (~6 GCs/sec) paired with 421 <code>ObjectAllocationSample</code> events → heavy allocation churn; (2) 82 <code>ExecutionSample</code> events → active CPU execution to inspect; (3) 62 <code>ThreadPark</code> events and 2 <code>JavaMonitorEnter</code> events — note that a high <code>ThreadPark</code> count alone does <em>not</em> prove lock contention (idle thread-pool workers also park!), so we can only conclude whether those 62 parks are real <code>java.util.concurrent</code> lock waits after checking <code>parkedClass</code> and stack traces in Step 3.4.</p>

<h4>Step 3.2 — Reading Hot Methods: <code>jdk.ExecutionSample</code></h4>
<p><code>jdk.ExecutionSample</code> is JFR's periodic stack sampler (every 20 ms in <code>default</code>, 10 ms in <code>profile</code>). It samples threads that are actively running Java code (<code>state = "STATE_RUNNABLE"</code>) — threads sleeping on <code>Thread.sleep</code>, blocked on a monitor, or waiting on socket I/O do NOT appear here (that is why <code>jfr view hot-methods</code> is a <strong>CPU-execution</strong> view, not a wall-clock view!). Let us inspect both the aggregated table and raw event records:</p>

<pre><code class="language-bash">jfr view --width 105 hot-methods bottlenecks.jfr
jfr print --events jdk.ExecutionSample --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 hot-methods ===

                                   Java Methods that Executes the Most

Method                                                                                   Samples Percent
---------------------------------------------------------------------------------------- ------- -------
sun.security.provider.DigestBase.engineUpdate(byte[], int, int)                               27  32.93%
sun.security.provider.ByteArrayAccess.i2bBig(int[], int, byte[], int, int)                    23  28.05%
JfrThreeBottlenecks.computeDigestHotPath()                                                    13  15.85%
java.lang.AbstractStringBuilder.ensureCapacityInternal(int)                                    6   7.32%
java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(...)                             2   2.44%
JfrThreeBottlenecks.buildPayloadGarbage(int)                                                   2   2.44%
…
jdk.ExecutionSample {
  startTime = 13:06:36.998 (2026-12-02)
  sampledThread = "ctcache-cpu-worker" (javaThreadId = 32)
  state = "STATE_RUNNABLE"
  stackTrace = [
    sun.security.provider.ByteArrayAccess.i2bBig(int[], int, byte[], int, int) line: 126
    sun.security.provider.SHA2.implDigest(byte[], int) line: 116
    sun.security.provider.DigestBase.engineDigest(byte[], int, int) line: 205
    java.security.MessageDigest$Delegate.engineDigest(byte[], int, int) line: 679
    java.security.MessageDigest.digest(byte[], int, int) line: 414
    JfrThreeBottlenecks.computeDigestHotPath() line: 76
    ...
  ]
}</div>

<p>Read that carefully! Notice a subtle insight: in <code>hot-methods</code>, <code>JfrThreeBottlenecks.computeDigestHotPath()</code> itself appears as the top frame in 15.85% of samples (13 samples), while JDK crypto leaf methods <code>DigestBase.engineUpdate</code> (<strong>32.93%</strong>, 27 samples) and <code>ByteArrayAccess.i2bBig</code> (<strong>28.05%</strong>, 23 samples) dominate the top two rows. Why? Because <code>hot-methods</code> groups by the <strong>top frame</strong> (the exact leaf method executing when the sample fired). Looking at the full <code>stackTrace</code> in <code>jfr print</code> (or a Flame Graph in JMC) immediately traces <code>ByteArrayAccess.i2bBig</code> and <code>DigestBase.engineUpdate</code> straight back to <code>computeDigestHotPath()</code> (line 76)! Meanwhile, <code>AbstractStringBuilder.ensureCapacityInternal</code> (7.32%) and <code>buildPayloadGarbage(int)</code> (2.44%) expose the CPU spent constructing throwaway strings.</p>

<p><strong>Inside HotSpot — safepoint bias and JDK 25 improvements:</strong> older Java sampling profilers waited for a global <em>safepoint</em> to unwind thread stacks, causing severe <em>safepoint bias</em> (loops without safepoint polls looked invisible). JFR's sampler does not require a global safepoint — it asynchronously suspends target threads and walks their stacks directly, which avoids full safepoint bias. However, in JDK 21 it still has known edge cases around certain native/compiled transitions and samples wall-time runnable threads rather than true kernel CPU-time. That is why OpenJDK 25 introduced <strong>JEP 518 (Cooperative Sampling)</strong> for safer, cleaner stack unwinding and <strong>JEP 509 (CPU-Time Profiling, experimental)</strong> using OS CPU timers on Linux.</p>

<h4>Step 3.3 — Reading Allocation Pressure: <code>jdk.ObjectAllocationSample</code></h4>
<p>High allocation rates force constant Young GC cycles (our summary showed 18 Young GCs in 3 seconds!) and can spill short-lived junk into Old Gen. In older JDKs, allocation profiling used <code>ObjectAllocationInNewTLAB</code> and <code>ObjectAllocationOutsideTLAB</code>, which fired on <em>every</em> TLAB refill — generating tens of thousands of events per second under heavy load. Starting in JDK 16, JFR introduced <code>jdk.ObjectAllocationSample</code> with a <strong>rate throttle</strong> (<code>150/s</code> in <code>default</code>, <code>300/s</code> in <code>profile</code>). Each sampled event records a <strong><code>weight</code></strong> field estimating the total bytes allocated by that thread since the previous sample — giving accurate statistical attribution at tiny fixed cost:</p>

<pre><code class="language-bash">jfr view --width 105 allocation-by-class bottlenecks.jfr
jfr view --width 105 allocation-by-site bottlenecks.jfr
jfr print --events jdk.ObjectAllocationSample --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 allocation-by-class ===

                                           Allocation by Class

Object Type                                                                          Allocation Pressure
------------------------------------------------------------------------------------ -------------------
byte[]                                                                                            99.72%
java.util.concurrent.ConcurrentHashMap$Node[]                                                      0.15%
java.lang.String                                                                                   0.03%
…
=== jfr view --width 105 allocation-by-site ===

                                           Allocation by Site

Method                                                                               Allocation Pressure
------------------------------------------------------------------------------------ -------------------
JfrThreeBottlenecks.buildPayloadGarbage(int)                                                      99.64%
java.util.concurrent.ConcurrentHashMap.initTable()                                                 0.15%
java.util.Arrays.copyOfRangeByte(byte[], int, int)                                                 0.02%
…
=== jfr print --events jdk.ObjectAllocationSample (worker event) ===
  startTime = 13:06:36.947 (2026-12-02)
  objectClass = byte[] (classLoader = bootstrap)
  weight = 376.6 kB
  eventThread = "ctcache-alloc-worker" (javaThreadId = 33)
  stackTrace = [
    JfrThreeBottlenecks.buildPayloadGarbage(int) line: 89
    JfrThreeBottlenecks.lambda$main$1(CountDownLatch) line: 24
    java.lang.Thread.run() line: 1583
  ]
}</div>

<p>Look at that surgical precision: <strong>99.72%</strong> of allocation pressure is <code>byte[]</code>, <strong>99.64%</strong> comes from <code>buildPayloadGarbage(int)</code>, and the raw event points straight to <strong>line 89</strong> (<code>new byte[16 * 1024]</code>)! And look at <code>weight = 376.6 kB</code>: even though a single allocation on line 89 is only 16 KB, JFR throttled ~23 allocations into one sample carrying a statistical weight of 376.6 kB — keeping overhead bounded while preserving exact byte attribution.</p>

<h4>Step 3.4 — Reading Lock Contention: <code>jdk.JavaMonitorEnter</code> vs <code>jdk.ThreadPark</code></h4>
<p>Now watch the most revealing part of Demo 1 — the lock output:</p>

<pre><code class="language-bash">jfr view --width 105 contention-by-site bottlenecks.jfr
jfr print --events jdk.JavaMonitorEnter --stack-depth 6 bottlenecks.jfr
jfr print --events jdk.ThreadPark --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 contention-by-site ===

                                           Contention by Site

StackTrace                                                                           Count   Avg.   Max.
------------------------------------------------------------------------------------ ----- ------ ------
JfrThreeBottlenecks.recordAuditEntrySynchronized()                                       2 1.26 s 1.31 s
=== jfr print --events jdk.JavaMonitorEnter --stack-depth 6 (sample) ===
jdk.JavaMonitorEnter {
  startTime = 13:06:36.947 (2026-12-02)
  duration = 1.21 s
  monitorClass = java.lang.Object (classLoader = bootstrap)
  previousOwner = "ctcache-sync-1" (javaThreadId = 34)
  address = 0x74937079C0
  eventThread = "ctcache-sync-2" (javaThreadId = 35)
  stackTrace = [
    JfrThreeBottlenecks.recordAuditEntrySynchronized() line: 100
    JfrThreeBottlenecks.lambda$main$2(CountDownLatch) line: 31
    java.lang.Thread.run() line: 1583
  ]
}

jdk.JavaMonitorEnter {
  startTime = 13:06:38.155 (2026-12-02)
  duration = 1.31 s
  monitorClass = java.lang.Object (classLoader = bootstrap)
  previousOwner = "ctcache-sync-2" (javaThreadId = 35)
  address = 0x74937079C0
  eventThread = "ctcache-sync-1" (javaThreadId = 34)
  stackTrace = [
    JfrThreeBottlenecks.recordAuditEntrySynchronized() line: 100
    JfrThreeBottlenecks.lambda$main$2(CountDownLatch) line: 31
    java.lang.Thread.run() line: 1583
  ]
}

=== jfr print --events jdk.ThreadPark --stack-depth 6 (sample) ===
jdk.ThreadPark {
  startTime = 13:06:36.947 (2026-12-02)
  duration = 35.8 ms
  parkedClass = java.util.concurrent.locks.ReentrantLock$NonfairSync (classLoader = bootstrap)
  timeout = N/A
  until = N/A
  address = 0x77AC4009F8
  eventThread = "ctcache-lock-2" (javaThreadId = 37)
  stackTrace = [
    jdk.internal.misc.Unsafe.park(boolean, long)
    java.util.concurrent.locks.LockSupport.park(Object) line: 221
    java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer$Node, int, boolean, boolean, boolean, long) line: 788
    java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(int) line: 1024
    java.util.concurrent.locks.ReentrantLock$Sync.lock() line: 153
    java.util.concurrent.locks.ReentrantLock.lock() line: 322
    ...
  ]
}</div>

<p><strong>Pause and absorb TWO extraordinary discoveries from that real run:</strong></p>
<ol>
  <li><strong>Unfair monitor starvation caught red-handed:</strong> look at <code>jdk.JavaMonitorEnter</code>. Even though <code>recordAuditEntrySynchronized()</code> only sleeps 35 ms inside the lock, <code>ctcache-sync-2</code> waited <strong>1.21 seconds straight</strong> while <code>ctcache-sync-1</code> hogged the lock — and then when <code>ctcache-sync-2</code> finally grabbed it, <code>ctcache-sync-1</code> starved for <strong>1.31 seconds</strong>! Because JVM <code>synchronized</code> monitors are non-fair, whichever thread exits the block can immediately re-enter it on the very next loop iteration before the OS wakes its contender. JFR captured the exact victim (<code>eventThread</code>), the exact lock owner (<code>previousOwner</code>), the lock class (<code>monitorClass = java.lang.Object</code>), and line 100!</li>
  <li><strong><code>JavaMonitorEnter</code> is COMPLETELY BLIND to <code>ReentrantLock</code>!</strong> Look at <code>contention-by-site</code>: it listed ONLY <code>recordAuditEntrySynchronized()</code> and showed <strong>zero</strong> events for <code>updateShardWithReentrantLock()</code>! Why? Because <code>ReentrantLock</code>, <code>ReadWriteLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code>, and <code>BlockingQueue</code> do not use JVM object monitors — they park threads via <code>AbstractQueuedSynchronizer</code> → <code>LockSupport.park()</code> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Lesson 8.4</a>). Those waits appear ONLY in <strong><code>jdk.ThreadPark</code></strong>, where inspecting <code>parkedClass = java.util.concurrent.locks.ReentrantLock$NonfairSync</code> and <code>duration = 35.8 ms</code> confirms all 62 waits are genuine <code>ReentrantLock</code> contention!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — two opposite lock-reading mistakes in JFR.</strong> First, concluding "no lock contention" just because <code>JavaMonitorEnter</code> or <code>contention-by-site</code> is empty: (1) any lock built on <code>java.util.concurrent</code> / AQS (<code>ReentrantLock</code>, <code>Semaphore</code>, HikariCP/pool queues) emits <code>jdk.ThreadPark</code>, NOT <code>jdk.JavaMonitorEnter</code>; (2) both events default to a duration threshold of <code>20 ms</code> (<code>default.jfc</code>) or <code>10 ms</code> (<code>profile.jfc</code>) — if 50 threads hammer a lock where every wait is only 3 ms, throughput collapses while JFR records <em>zero</em> monitor events unless you lower the threshold via a custom <code>.jfc</code> (<code>jfr configure --input profile.jfc --output lowlock.jfc locking-threshold=1ms</code>). Second, the <strong>reverse trap</strong> — panicking whenever <code>jdk.ThreadPark</code> has a high count: <code>jdk.ThreadPark</code> also captures completely healthy <em>idle</em> thread-pool workers waiting for tasks (e.g., <code>LinkedBlockingQueue.take()</code> where <code>parkedClass</code> is <code>AbstractQueuedSynchronizer$ConditionObject</code>), <code>CompletableFuture.get()</code>, or scheduled timers. Always inspect <code>parkedClass</code> together with the full <code>stackTrace</code> and filter out idle pool/waiter threads before concluding real lock contention.</p></div>

<h3>4. Custom domain events (<code>jdk.jfr.Event</code>) and live <code>RecordingStream</code> (JEP 349)</h3>
<p>Built-in JVM events tell you <em>that</em> a thread waited 28 ms on a socket or allocated 376 KB of <code>byte[]</code> — they cannot tell you <em>which cache key</em>, <em>which HTTP tenant</em>, or <em>whether it was a cache hit or miss</em>. With the <code>jdk.jfr</code> API, you define strongly typed custom events in 15 lines of Java that travel down the exact same zero-lock ring buffer and show up side by side with GC and CPU samples in JMC and <code>jfr print</code>.</p>

<p>And with <strong>JEP 349 (<code>RecordingStream</code>, JDK 14+)</strong>, you can subscribe to both custom and built-in events <em>in real time</em> inside the running process (for example, to trigger an instant log alert or Prometheus counter whenever a CTCache command exceeds 15 ms). Save the complete Demo 3 below as <code>CustomEventAndStreaming.java</code> and run it:</p>

<pre><code class="language-java"><span class="tok-comment">// Save as CustomEventAndStreaming.java (complete runnable program)</span>
import jdk.jfr.Category;
import jdk.jfr.Description;
import jdk.jfr.Event;
import jdk.jfr.Label;
import jdk.jfr.Name;
import jdk.jfr.Recording;
import jdk.jfr.consumer.RecordingStream;

import java.nio.file.Path;
import java.time.Duration;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

class CustomEventAndStreaming {

    @Name("ctcache.Operation")
    @Label("CTCache Operation")
    @Category({"CTCache", "Storage"})
    @Description("Records a single CTCache command execution with hit status and payload size")
    static class CacheOpEvent extends Event {
        @Label("Command")
        String command;

        @Label("Key")
        String key;

        @Label("Cache Hit")
        boolean hit;

        @Label("Payload Bytes")
        int payloadBytes;
    }

    public static void main(String[] args) throws Exception {
        Path outFile = Path.of("custom-events.jfr");
        CountDownLatch seenSlow = new CountDownLatch(2);
        AtomicInteger streamedCount = new AtomicInteger();

        <span class="tok-comment">// 1. Record to disk file so we can inspect with jfr print and jfr metadata</span>
        try (Recording rec = new Recording();
             RecordingStream stream = new RecordingStream()) {

            rec.enable(CacheOpEvent.class);
            rec.start();

            <span class="tok-comment">// 2. Subscribe to live events via JEP 349 RecordingStream</span>
            stream.enable("ctcache.Operation").withStackTrace();
            stream.enable("jdk.CPULoad").withPeriod(Duration.ofSeconds(1));

            stream.onEvent("ctcache.Operation", event -&gt; {
                int n = streamedCount.incrementAndGet();
                long durMs = event.getDuration().toMillis();
                if (durMs &gt;= 15) {
                    System.out.printf("[LIVE STREAM ALERT] #%d %s key=%s hit=%s bytes=%d duration=%d ms%n",
                            n,
                            event.getString("command"),
                            event.getString("key"),
                            event.getBoolean("hit"),
                            event.getInt("payloadBytes"),
                            durMs);
                    seenSlow.countDown();
                }
            });

            stream.onEvent("jdk.CPULoad", event -&gt; {
                System.out.printf("[LIVE CPU] jvmUser=%.1f%% machineTotal=%.1f%%%n",
                        event.getFloat("jvmUser") * 100f,
                        event.getFloat("machineTotal") * 100f);
            });

            stream.startAsync();

            <span class="tok-comment">// 3. Emit 5 fast cache hits + 2 slow cache misses (simulating DB fallback)</span>
            for (int i = 1; i &lt;= 5; i++) {
                executeCommand("GET", "product:" + i, true, 512, 1);
            }
            executeCommand("GET", "report:monthly-2026", false, 32768, 28);
            executeCommand("SET", "session:cuong-ojt", false, 4096, 22);

            seenSlow.await();
            <span class="tok-comment">// Flush disk recording</span>
            rec.stop();
            rec.dump(outFile);
            stream.close();
        }

        System.out.println("Total custom events streamed: " + streamedCount.get());
        System.out.println("Wrote recording to: " + outFile);
    }

    static void executeCommand(String cmd, String key, boolean hit, int bytes, long sleepMs)
            throws InterruptedException {
        CacheOpEvent ev = new CacheOpEvent();
        ev.begin();
        try {
            Thread.sleep(sleepMs);
        } finally {
            ev.end();
            if (ev.shouldCommit()) { <span class="tok-comment">// Skip formatting/field writes if disabled or below threshold!</span>
                ev.command = cmd;
                ev.key = key;
                ev.hit = hit;
                ev.payloadBytes = bytes;
                ev.commit();
            }
        }
    }
}</code></pre>

<pre><code class="language-bash">java CustomEventAndStreaming.java
jfr metadata --events ctcache.Operation custom-events.jfr
jfr print --events ctcache.Operation --stack-depth 4 custom-events.jfr</code></pre>

<div class="out">[LIVE STREAM ALERT] #6 GET key=report:monthly-2026 hit=false bytes=32768 duration=29 ms
[LIVE STREAM ALERT] #7 SET key=session:cuong-ojt hit=false bytes=4096 duration=31 ms
Total custom events streamed: 7
Wrote recording to: custom-events.jfr</div>

<p>And look at what <code>jfr metadata</code> and <code>jfr print</code> show from the written <code>custom-events.jfr</code> file:</p>

<div class="out">=== jfr metadata --events ctcache.Operation ===
@Name("ctcache.Operation")
@Label("CTCache Operation")
@Category({"CTCache", "Storage"})
@Description("Records a single CTCache command execution with hit status and payload size")
class Operation extends jdk.jfr.Event {
  @Label("Start Time")
  @Timestamp("TICKS")
  long startTime;

  @Label("Duration")
  @Timespan("TICKS")
  long duration;
…
  @Label("Command")
  String command;

  @Label("Key")
  String key;

  @Label("Cache Hit")
  boolean hit;

  @Label("Payload Bytes")
  int payloadBytes;
}

=== jfr print --events ctcache.Operation --stack-depth 4 ===
…
ctcache.Operation {
  startTime = 13:06:45.070 (2026-12-02)
  duration = 29.7 ms
  command = "GET"
  key = "report:monthly-2026"
  hit = false
  payloadBytes = 32768
  eventThread = "main" (javaThreadId = 1)
  stackTrace = [
    CustomEventAndStreaming.executeCommand(String, String, boolean, int, long) line: 104
    CustomEventAndStreaming.main(String[]) line: 77
    jdk.internal.reflect.DirectMethodHandleAccessor.invoke(Object, Object[]) line: 103
    java.lang.reflect.Method.invoke(Object, Object[]) line: 580
  ]
}</div>

<p><strong>Inside the JVM — how <code>jdk.jfr.Event</code> achieves near-zero overhead:</strong> when your class extending <code>Event</code> is loaded, JFR dynamically instruments its bytecode (<code>begin()</code>, <code>end()</code>, <code>shouldCommit()</code>, <code>commit()</code>). If the event is disabled in the active <code>.jfc</code> config, <code>isEnabled()</code> / <code>shouldCommit()</code> simplifies to a constant <code>false</code> that the JIT C2 compiler folds away completely! Always guard expensive field formatting (like concatenating strings) inside <code>if (ev.shouldCommit())</code> so disabled or sub-threshold events allocate zero extra objects.</p>

<h3>5. Reading recordings in JDK Mission Control (JMC): from Automated Analysis to Flame Graphs</h3>
<p>The <code>jfr</code> CLI is unbeatable over SSH in a terminal, but when you download a 20 MB production recording to your laptop to correlate CPU spikes, GC pauses, threads, and locks visually across a timeline, you open it in <strong>JDK Mission Control (JMC)</strong>. Since JDK 11, JMC is a standalone open-source desktop application (available from OpenJDK JMC / Adoptium / Oracle — not bundled inside the JDK binary, so we cannot launch its GUI inside this headless terminal, and instead show you the exact 5-step JMC workflow and how every screen maps to the JFR events you just inspected).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Automated Analysis Results</span><span class="lz-d">Open the <code>.jfr</code> file. JMC runs dozens of heuristic rules and scores issues red / yellow / green (GC pause ratio, competing processes, high allocation, monitor blocking, pinned virtual threads).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Method Profiling &amp; Flame Graph</span><span class="lz-d">Switch to Method Profiling (or the Flame Graph tab) to see wide horizontal bars from <code>jdk.ExecutionSample</code> — immediately spotting callers like <code>computeDigestHotPath()</code> even when the leaf is a JDK helper.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Memory / TLAB Allocations</span><span class="lz-d">Open Memory to inspect <code>jdk.ObjectAllocationSample</code> by class and allocation stack trace, paired with the Garbage Collections page to correlate allocation rate with pause spikes.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lock Instances &amp; Threads</span><span class="lz-d">Check Lock Instances for <code>jdk.JavaMonitorEnter</code> (grouped by monitor class and address), then inspect the Threads timeline to see parallel lanes of green (running), red (blocked), and yellow (parked/sleeping).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Event Browser (Don't skip!)</span><span class="lz-d">Open Event Browser to filter <code>jdk.ThreadPark</code> (for <code>ReentrantLock</code> / AQS), <code>jdk.VirtualThreadPinned</code> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>), slow <code>SocketRead</code>, and custom events like <code>ctcache.Operation</code>.</span></div>
</div>

<p>Use this cheat sheet to map any JMC GUI tab directly to its underlying JFR event and terminal CLI equivalent:</p>

<table>
<thead><tr><th>JMC GUI Page</th><th>Underlying JFR Event(s)</th><th><code>jfr</code> CLI Equivalent (over SSH)</th></tr></thead>
<tbody>
<tr><td>Automated Analysis Results</td><td>All recorded events (heuristic scoring)</td><td><code>jfr summary file.jfr</code> + <code>jfr view all-views file.jfr</code></td></tr>
<tr><td>Method Profiling / Flame Graph</td><td><code>jdk.ExecutionSample</code>, <code>jdk.NativeMethodSample</code></td><td><code>jfr view hot-methods file.jfr</code></td></tr>
<tr><td>Memory / Allocations</td><td><code>jdk.ObjectAllocationSample</code>, <code>jdk.OldObjectSample</code></td><td><code>jfr view allocation-by-class</code> / <code>allocation-by-site</code> / <code>memory-leaks-by-site</code></td></tr>
<tr><td>Garbage Collections</td><td><code>jdk.GarbageCollection</code>, <code>jdk.GCPhasePause</code></td><td><code>jfr view gc-pauses file.jfr</code> / <code>gc</code></td></tr>
<tr><td>Lock Instances (<code>synchronized</code>)</td><td><code>jdk.JavaMonitorEnter</code>, <code>jdk.JavaMonitorWait</code></td><td><code>jfr view contention-by-site</code> / <code>contention-by-class</code></td></tr>
<tr><td>Event Browser → AQS / JUC Locks</td><td><code>jdk.ThreadPark</code> (check <code>parkedClass</code>)</td><td><code>jfr print --events jdk.ThreadPark file.jfr</code></td></tr>
<tr><td>Threads / Virtual Thread Pinning</td><td><code>jdk.VirtualThreadPinned</code>, <code>jdk.ThreadStart</code></td><td><code>jfr view pinned-threads file.jfr</code></td></tr>
<tr><td>Custom App Events</td><td><code>@Name("...")</code> subclasses of <code>jdk.jfr.Event</code></td><td><code>jfr print --events ctcache.Operation file.jfr</code></td></tr>
</tbody>
</table>

<h3>6. Measuring real continuous overhead and the security trap hiding inside <code>.jfr</code> files</h3>
<p>Every blog repeats "JFR has less than 1% overhead." Let us test a small workload on our own machine rather than taking any number on faith! Demo 5 (<code>JfrOverheadMeasure.java</code>) runs a <strong>single-threaded</strong>, zero-I/O loop (15,000,000 iterations of <code>HashMap.put</code> + fresh String creation + periodic <code>synchronized</code>, warmed up for 3 rounds before timing 5 measured rounds) across three single JVM launches: JFR OFF, <code>settings=default</code>, and <code>settings=profile</code> (measured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores — 1 JVM run per mode on 1 active thread, not saturating all 10 cores):</p>

<pre><code class="language-bash">java JfrOverheadMeasure.java jfr-off
java -XX:StartFlightRecording=settings=default,disk=true,maxage=5m,maxsize=50m &#92;
     JfrOverheadMeasure.java jfr-default
java -XX:StartFlightRecording=settings=profile,disk=true,maxage=5m,maxsize=50m &#92;
     JfrOverheadMeasure.java jfr-profile</code></pre>

<div class="out">mode=jfr-off     | runs(ms)=476,481,481,482,485 | median=481 ms | avg=481.0 ms | sink=279682285
[0.209s][info][jfr,startup] Started recording 1.
[0.209s][info][jfr,startup] 
[0.209s][info][jfr,startup] Use jcmd 27833 JFR.dump name=1 filename=FILEPATH to copy recording data to file.
mode=jfr-default | runs(ms)=489,493,499,500,507 | median=499 ms | avg=497.6 ms | sink=279682285
[0.210s][info][jfr,startup] Started recording 1.
[0.210s][info][jfr,startup] 
[0.210s][info][jfr,startup] Use jcmd 27837 JFR.dump name=1 filename=FILEPATH to copy recording data to file.
mode=jfr-profile | runs(ms)=491,498,507,508,524 | median=507 ms | avg=505.6 ms | sink=279682285</div>

<p><strong>Read those numbers with the discipline of <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>:</strong> in this single measurement on a single-threaded allocation loop, <code>jfr-default</code> was <strong>+3.5%</strong> slower on average (481.0 ms → 497.6 ms; median 481 → 499 ms) and <code>jfr-profile</code> was <strong>+5.1%</strong> slower (481.0 ms → 505.6 ms; median 481 → 507 ms). Be careful not to over-interpret a single JVM launch per mode: a difference of a few percent can easily mix real JFR cost with run-to-run JIT compilation, GC timing, and OS scheduling noise. A plausible <em>hypothesis</em> for why this tight zero-I/O loop exceeds the "typically less than 1%" note in <code>default.jfc</code> is that continuous allocation and GC events trigger hooks densely on one hot thread, whereas I/O-heavy web services may dilute JFR's fixed background cost — but that hypothesis is NOT proven by this one-shot demo. To draw a solid conclusion for your own service, run multiple independent JVM forks (or JMH) and benchmark under realistic production-like load. Conversely, if you manually enable unthrottled events (like legacy <code>ObjectAllocationInNewTLAB</code> or <code>threshold=0ms</code> on locks/I/O) on a busy system, overhead can increase significantly — always measure before turning custom settings on in production. As a baseline, stick to <code>default.jfc</code> for 24/7 recording and switch to <code>profile.jfc</code> only during targeted diagnostic windows.</p>

<p><strong>The security &amp; attacker angle — your <code>.jfr</code> file leaks production secrets!</strong> <strong>What if</strong> a developer grabs a <code>prod.jfr</code> during an outage and drops it into Slack, a public GitHub issue, or a vendor support ticket? By default, both <code>default.jfc</code> and <code>profile.jfc</code> record <code>jdk.InitialEnvironmentVariable</code> (every env var like <code>DATABASE_URL</code>, <code>AWS_SECRET_ACCESS_KEY</code>), <code>jdk.InitialSystemProperty</code> (every <code>-D</code> flag), <code>jdk.JVMInformation</code> (the full JVM command line), AND <strong><code>jdk.SystemProcess</code></strong> (the command line of running OS processes — which on Linux includes the full <code>-D...</code> arguments of this JVM and neighboring processes!). That means scrubbing only the first three events and seeing a clean result on macOS does <em>not</em> guarantee safety on Linux production. Save Demo 4 as <code>SecretLeakDemo.java</code> and run the full scrub + verification workflow:</p>

<pre><code class="language-java"><span class="tok-comment">// Save as SecretLeakDemo.java (complete runnable program)</span>
class SecretLeakDemo {
    public static void main(String[] args) throws Exception {
        String dbPass = System.getProperty("db.password", "(none)");
        String jwtKey = System.getProperty("jwt.signing.key", "(none)");
        System.out.println("App booted with masked secrets: db.password length="
                + dbPass.length() + ", jwt.signing.key length=" + jwtKey.length());
        Thread.sleep(200);
    }
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. App starts with secrets passed via -D system properties and JFR enabled</span>
java -Ddb.password=SuperSecret_Prod_2026 -Djwt.signing.key=hs256_prod_9f8a7b6c &#92;
     -XX:StartFlightRecording=filename=raw.jfr,settings=default &#92;
     SecretLeakDemo.java

<span class="tok-comment"># 2. Anyone with the .jfr file can read every secret in plain text!</span>
jfr print --events jdk.InitialSystemProperty raw.jfr

<span class="tok-comment"># 3. Sanitize ALL FOUR sensitive event types before sharing using jfr scrub</span>
jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess &#92;
    raw.jfr clean.jfr

<span class="tok-comment"># 4. Always grep the printed output of the scrubbed file to double-check no secret survived</span>
jfr print clean.jfr | grep -E "SuperSecret_Prod_2026|hs256_prod_9f8a7b6c"</code></pre>

<div class="out">=== BEFORE SCRUB: secrets exposed in 04-raw.jfr ===
jdk.InitialSystemProperty {
  startTime = 13:06:46.612 (2026-12-02)
  key = "db.password"
  value = "SuperSecret_Prod_2026"
}
--
jdk.InitialSystemProperty {
  startTime = 13:06:46.612 (2026-12-02)
  key = "jwt.signing.key"
  value = "hs256_prod_9f8a7b6c"
}

=== Running jfr scrub (excluding 4 sensitive event types) ===
Scrubbed recording file written to:
/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-12-2-jfr-jmc/04-clean.jfr
scrub exit=0

=== AFTER SCRUB: verify counts and grep for secret values ===
InitialSystemProperty events in 04-clean.jfr: 0
JVMInformation events in 04-clean.jfr: 0
InitialEnvironmentVariable events in 04-clean.jfr: 0
SystemProcess events in 04-clean.jfr: 0
Secret grep matches in jfr print 04-clean.jfr: 0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — attaching raw <code>.jfr</code> recordings to Jira, Slack, or external bug reports without scrubbing and verifying.</strong> A raw <code>.jfr</code> file contains environment variables, JVM arguments, system properties, OS process command lines (<code>jdk.SystemProcess</code> — which exposes <code>-D</code> secrets on Linux!), file paths, and hostnames. Treat raw <code>.jfr</code> files with the same sensitivity as heap dumps: (1) restrict access to JMX/diagnostic endpoints and OS-level <code>jcmd</code> users; (2) avoid passing secrets on the command line via <code>-D</code> (use mounted secret files or vault clients); (3) ALWAYS run <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess</code> (and scrub any custom events holding user PII); and (4) run <code>grep</code> across <code>jfr print clean.jfr</code> for known secret prefixes/tokens before sharing outside the production boundary.</p></div>

<h3>7. How production teams use JFR</h3>
<ul>
  <li><strong>Always-on ring buffer in Docker / Kubernetes:</strong> teams commonly bake <code>-XX:StartFlightRecording=name=continuous,settings=default,disk=true,maxage=1h,maxsize=250m</code> into <code>JAVA_TOOL_OPTIONS</code>. Disk stays capped at 250 MB, and when an alert fires, the on-call engineer runs <code>jcmd 1 JFR.dump name=continuous maxage=15m filename=/tmp/inc.jfr</code> (or <code>begin=-15m</code> — note JDK 21 <code>JFR.dump</code> uses <code>maxage</code>/<code>begin</code>/<code>end</code>, not <code>duration</code>) to pull up to 15 minutes surrounding the incident (less if the 250 MB cap has already pushed older chunks out, so choose the two caps together).</li>
  <li><strong>Continuous Profiling platforms:</strong> modern observability stacks (Grafana Pyroscope, Datadog Continuous Profiler, Red Hat Cryostat — see <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>) consume JFR chunks automatically every minute and build historical Flame Graphs across deployments, so you can diff "CPU / allocation before deploy v2.4 vs after deploy v2.4."</li>
  <li><strong>Knowing which diagnostic tool fits which symptom:</strong> JFR is your first all-around x-ray, but it does not replace every tool in Chapter 12:</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CPU spikes, high GC/allocation rate, lock waits, slow I/O → <strong>JFR + JMC</strong> (this lesson)</div><div class="lz-nsub">Unified low-overhead timeline of <code>ExecutionSample</code>, <code>ObjectAllocationSample</code>, <code>JavaMonitorEnter</code>, <code>ThreadPark</code>, GC, and custom events.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Service completely hung, deadlock, or 100% CPU right now → <strong>Thread Dumps</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>)</div><div class="lz-nsub">Instant snapshot of every thread's exact state and lock graph via <code>jcmd Thread.print</code> / <code>jstack</code>, taken 3–5 times spaced seconds apart.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Slow memory leak &amp; <code>OutOfMemoryError</code> → <strong>Heap Histogram &amp; Heap Dump</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Lesson 12.4</a>)</div><div class="lz-nsub">JFR's <code>OldObjectSample</code> gives low-cost leak clues; when you need the exact reference graph and retained size (dominator tree), capture an <code>.hprof</code> dump.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Comparing two micro-implementations offline → <strong>JMH</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>)</div><div class="lz-nsub">Controlled nanosecond benchmarks after JFR tells you <em>which</em> method is actually hot in production.</div></div></div>
</div>

<div class="note-ct"><strong>Connecting to your VPS &amp; CTCache project:</strong> when you run a Spring Boot API or your capstone <strong>CTCache</strong> server (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">Lab 12.6</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">Lesson 14.2</a>) inside Docker on a small VPS, you don't need heavy APM agents eating 300 MB of RAM. Adding <code>-XX:StartFlightRecording=name=ctcache,settings=default,disk=true,maxage=30m,maxsize=100m</code> plus one custom <code>ctcache.Operation</code> event lets you diagnose slow commands, eviction lock contention, and allocation hotspots straight from SSH with <code>jcmd</code> and <code>jfr view</code> — and gives you concrete before/after evidence for interviews!</div>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Fresher] "What is JDK Flight Recorder (JFR), and how do you capture a profile of a slow Java service in production without restarting it?"</strong>
    <ul>
      <li><em>Model answer:</em> JFR is HotSpot's built-in, low-overhead event recorder that captures CPU samples, allocations, GC, lock waits, I/O, and custom events into a compact binary <code>.jfr</code> file. On a live JVM without restarting, I run <code>jcmd &lt;pid&gt; JFR.start name=diag settings=profile duration=60s filename=/tmp/diag.jfr</code> (or dump an already-running continuous recording with <code>jcmd &lt;pid&gt; JFR.dump</code>), then inspect it with <code>jfr summary</code> / <code>jfr view</code> or open it in JDK Mission Control.</li>
      <li><em>Follow-up "Why":</em> "Why do teams enable JFR continuously with <code>maxage</code> and <code>maxsize</code> instead of waiting for an incident to start it?" → Because transient latency spikes (like a 3-minute traffic burst or GC storm) are often over before anyone logs in; a bounded circular ring buffer keeps up to the last 30–60 minutes ready to dump while capping disk usage (whichever of <code>maxage</code> and <code>maxsize</code> fills first decides).</li>
      <li><em>Common mistake:</em> Saying "I attach a remote debugger or VisualVM sampler and restart the server with profiling flags" — restarting destroys the incident state and heavy profilers can knock over an already struggling pod.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "What is the difference between <code>settings=default</code> and <code>settings=profile</code>, and why does JDK 21 use <code>ObjectAllocationSample</code> instead of recording every <code>new</code>?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>default.jfc</code> is tuned for 24/7 continuous production (typically &lt; 1% overhead): <code>ExecutionSample</code> every 20 ms, <code>ObjectAllocationSample</code> throttled to 150/s, lock/I/O thresholds at 20 ms, and <code>OldObjectSample</code> without stack traces. <code>profile.jfc</code> doubles sampling detail (10 ms execution period, 300/s allocation throttle, 10 ms lock/I/O thresholds, stack traces on <code>OldObjectSample</code> and <code>Deoptimization</code>, plus <code>JavaMonitorInflate</code>) at ~2% typical overhead. Recording every single <code>new</code> (or even every TLAB refill via legacy <code>ObjectAllocationInNewTLAB</code>) would flood buffers and slow allocation-heavy code; <code>ObjectAllocationSample</code> rate-limits events while attaching a statistical <code>weight</code> in bytes so allocation pressure stays accurate at bounded cost.</li>
      <li><em>Follow-up "Why":</em> "Why did our single-threaded allocation loop demo show +3.5% under <code>default</code> instead of &lt; 1%?" → First, each mode ran in only one JVM launch, so a few percent can include JIT compilation, GC timing, and OS scheduling noise. One plausible hypothesis is that a zero-I/O allocation loop generates dense allocation/GC events relative to total work compared with I/O-bound servers, but you should never state that as proven from one run — to conclude real overhead, run multiple independent JVM forks or measure directly on production-like load.</li>
      <li><em>Common mistake:</em> Assuming <code>weight</code> in <code>ObjectAllocationSample</code> is the size of one single object (in our demo a 16 KB <code>byte[]</code> had <code>weight = 376.6 kB</code> — it represents estimated total bytes allocated since the previous sample).</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "Why is JFR cheap enough for production while classic instrumenting profilers are not?"</strong>
    <ul>
      <li><em>Model answer:</em> Instrumenting profilers inject timing hooks into every method entry/exit, blocking JIT inlining and adding per-call overhead. JFR is built into HotSpot: it uses periodic sampling for methods, throttled sampling for allocations, duration thresholds for locks/I/O, lock-free thread-local memory buffers flushed asynchronously to global buffers/disk, and binary encoding with deduplicated constant pools.</li>
      <li><em>Follow-up "Why":</em> "How does <code>if (ev.shouldCommit())</code> protect performance in custom <code>jdk.jfr.Event</code> classes?" → HotSpot dynamically instruments <code>Event</code> subclasses; if an event is disabled or below its duration threshold, <code>shouldCommit()</code> returns <code>false</code> (and JIT can fold disabled checks away), avoiding unnecessary string formatting or field work on the hot path.</li>
      <li><em>Common mistake:</em> Thinking JFR writes JSON or text log lines to disk on every event.</li>
    </ul>
  </li>
  <li><strong>[3–4 years] "Your service threads are visibly stalling under load, yet JFR's <code>JavaMonitorEnter</code> and JMC's Lock Instances tab are almost empty. Name two causes and how you diagnose them."</strong>
    <ul>
      <li><em>Model answer:</em> First, <code>JavaMonitorEnter</code> ONLY records JVM <code>synchronized</code> monitors. If contention is on <code>ReentrantLock</code>, <code>ReadWriteLock</code>, <code>Semaphore</code>, or a <code>BlockingQueue</code>, threads wait inside AQS via <code>LockSupport.park()</code>, which emits <code>jdk.ThreadPark</code> — NOT <code>JavaMonitorEnter</code>. When inspecting <code>jdk.ThreadPark</code>, always check <code>parkedClass</code> and the stack trace to filter out healthy idle pool threads (like <code>LinkedBlockingQueue.take()</code> on <code>...ConditionObject</code>) or <code>CompletableFuture.get()</code>. Second, lock events have a duration threshold (20 ms in <code>default</code>, 10 ms in <code>profile</code>): thousands of brief 2–5 ms contentions per second can serialize the entire service while generating zero events above threshold. To diagnose, inspect <code>jfr print --events jdk.ThreadPark</code> and lower <code>locking-threshold</code> (e.g., to 1 ms via <code>jfr configure</code>) during a short diagnostic capture, or take thread dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>).</li>
      <li><em>Follow-up "Why":</em> "How could a single <code>JavaMonitorEnter</code> event show <code>duration = 1.31 s</code> when the critical section only sleeps 35 ms?" → Unfair monitor acquisition: one thread repeatedly exits and re-enters the lock before a parked contender is scheduled, starving the waiting thread across dozens of cycles.</li>
      <li><em>Common mistake:</em> Concluding "there is no lock contention" after looking only at JMC's Lock Instances page — or conversely blaming "lock contention" from raw <code>ThreadPark</code> counts without filtering out idle thread-pool workers.</li>
    </ul>
  </li>
  <li><strong>[3–4 years] "When would you pair JFR with <code>async-profiler</code>, and what operational security step is mandatory before sharing a <code>.jfr</code> file?"</strong>
    <ul>
      <li><em>Model answer:</em> JFR excels as an always-on JVM black box unifying GC, allocations, locks, I/O, and custom events. However, on JDK 21 JFR's <code>ExecutionSample</code> does not unwind native C/C++/JNI frames as deeply as <code>async-profiler</code> (which uses Linux <code>perf_events</code> + JVM stack walking for both CPU-time and wall-clock flame graphs; JDK 25 adds JEP 509 CPU-time profiling and JEP 518 cooperative sampling to narrow this gap). On the security side, raw <code>.jfr</code> files capture <code>jdk.InitialEnvironmentVariable</code>, <code>jdk.InitialSystemProperty</code>, <code>jdk.JVMInformation</code>, and <code>jdk.SystemProcess</code> (which on Linux records full process command lines including <code>-D</code> secrets), so you MUST sanitize them with <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess</code> and <code>grep</code> the <code>jfr print</code> output of the scrubbed file for secrets before sharing outside production.</li>
      <li><em>Follow-up "Why":</em> "What happens to a JFR recording if the container is killed with <code>SIGKILL</code> (exit 137) despite setting <code>dumponexit=true</code>?" → <code>dumponexit</code> never fires on <code>SIGKILL</code>; to salvage completed chunks after a crash, configure <code>-XX:FlightRecorderOptions=repository=/var/jfr/repo</code> and run <code>jfr assemble /var/jfr/repo/&lt;date_time_pid-subdir&gt; recovered.jfr</code> on the per-JVM subdirectory JFR creates inside <code>repository</code>. Note that events still in in-memory buffers are lost and any in-progress chunk being written when killed may be unreadable.</li>
      <li><em>Common mistake:</em> Dropping a raw production <code>.jfr</code> recording straight into Slack or a public issue tracker — or forgetting <code>jdk.SystemProcess</code> on Linux when scrubbing.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Save Demo 1 above as <code>JfrThreeBottlenecks.java</code> in your working folder and run it twice: once with <code>-XX:StartFlightRecording=filename=def.jfr,settings=default,dumponexit=true</code> and once with <code>-XX:StartFlightRecording=filename=prof.jfr,settings=profile,dumponexit=true</code>. Run <code>jfr summary</code> on both and compare the counts of <code>jdk.ExecutionSample</code>, <code>jdk.ObjectAllocationSample</code>, and <code>jdk.ThreadPark</code>.</li>
  <li>Fix the allocation storm in a copy of <code>JfrThreeBottlenecks.java</code> by moving <code>byte[] rawPayload = new byte[16 * 1024];</code> <em>outside</em> the fixed <code>for (int i = 0; i &lt; requests; i++)</code> loop in <code>buildPayloadGarbage(int requests)</code> so both runs execute the exact same 1,000,000 iterations. Re-record with <code>settings=profile</code> and compare <code>jfr summary</code> and <code>jfr view allocation-by-site</code> against <code>prof.jfr</code>.</li>
  <li>Save Demo 3 above as <code>CustomEventAndStreaming.java</code>, add <code>import jdk.jfr.Threshold;</code> and <code>@Threshold("10 ms")</code> on <code>CacheOpEvent</code>, and re-run <code>java CustomEventAndStreaming.java</code>: verify with <code>jfr print --events ctcache.Operation custom-events.jfr</code> that the five 1 ms cache hits are no longer committed while the two slow misses (28 ms and 22 ms) still appear.</li>
  <li>Save Demo 4 above as <code>SecretLeakDemo.java</code> and run all three commands plus verification in your terminal:<br>
  <code>java -Dapi.token=test_secret_123 -XX:StartFlightRecording=filename=raw.jfr,settings=default SecretLeakDemo.java</code><br>
  <code>jfr print --events jdk.InitialSystemProperty raw.jfr</code> (confirm <code>test_secret_123</code> is exposed)<br>
  <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess raw.jfr clean.jfr</code><br>
  Then run <code>jfr print clean.jfr | grep test_secret_123</code> and verify nothing is returned.</li>
</ol>
<p><strong>Done when:</strong> (1) <code>prof.jfr</code> shows clearly more (~2×) <code>ExecutionSample</code> and <code>ObjectAllocationSample</code> events than <code>def.jfr</code>; (2) reusing the 16 KB buffer across the same 1,000,000 iterations cuts <code>jdk.YoungGarbageCollection</code> sharply (e.g., from 18 down to 3 in our verified JDK 21 run) and removes <code>buildPayloadGarbage(int)</code> from top <code>allocation-by-site</code>; (3) <code>jfr print --events ctcache.Operation custom-events.jfr</code> shows only the 2 slow events after adding <code>@Threshold("10 ms")</code>; and (4) <code>jfr print clean.jfr | grep test_secret_123</code> prints 0 matches.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JDK Flight Recorder (JFR)</span><span class="v">HotSpot's built-in low-overhead binary event recorder designed for continuous production profiling (open-sourced in JDK 11 via JEP 328).</span></div>
<div class="kv"><span class="k">JDK Mission Control (JMC)</span><span class="v">Standalone graphical workbench for analyzing <code>.jfr</code> recordings (Automated Analysis, Flame Graphs, Memory, Locks, Event Browser).</span></div>
<div class="kv"><span class="k">Ring Buffer / Chunk</span><span class="v">Circular storage bounded by <code>maxage</code> and <code>maxsize</code>; each binary chunk is self-contained with metadata and deduplicated constant pools.</span></div>
<div class="kv"><span class="k"><code>default.jfc</code> vs <code>profile.jfc</code></span><span class="v">Built-in JFR event templates: <code>default</code> (&lt; 1% typical, 20 ms sampling, 150/s alloc) for 24/7 prod; <code>profile</code> (~2%, 10 ms, 300/s) for short deep dives.</span></div>
<div class="kv"><span class="k"><code>jdk.ExecutionSample</code></span><span class="v">Periodic sampling event capturing stack traces of actively running Java threads (<code>STATE_RUNNABLE</code>) to locate CPU hot methods.</span></div>
<div class="kv"><span class="k"><code>jdk.ObjectAllocationSample</code></span><span class="v">Throttled allocation event carrying an estimated byte <code>weight</code> and allocation stack trace to pinpoint GC pressure safely in production.</span></div>
<div class="kv"><span class="k"><code>JavaMonitorEnter</code> vs <code>ThreadPark</code></span><span class="v"><code>JavaMonitorEnter</code> tracks <code>synchronized</code> monitor waits; <code>ReentrantLock</code> / AQS waits appear in <code>jdk.ThreadPark</code> (inspect <code>parkedClass</code>).</span></div>
<div class="kv"><span class="k"><code>RecordingStream</code> &amp; <code>jfr scrub</code></span><span class="v">JEP 349 API for real-time in-process JFR consumption, and the CLI tool that strips the event types you name with <code>--exclude-events</code> before sharing <code>.jfr</code> files; run bare, it removes nothing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>JFR is HotSpot's always-on binary black box: thread-local buffers, deduplicated constant pools, and bounded disk chunks keep production overhead low enough to run 24/7 with <code>settings=default,disk=true,maxage=...,maxsize=...</code>.</li>
  <li>You never need to restart a struggling JVM to profile it: attach live with <code>jcmd &lt;pid&gt; JFR.start / JFR.check / JFR.dump / JFR.stop</code> (or invoke HotSpot's <code>DiagnosticCommand</code> MBean inside minimal containers lacking <code>jcmd</code>).</li>
  <li>Start every CLI triage with <code>jfr summary</code>, then drill into <code>jdk.ExecutionSample</code> (CPU hot methods), <code>jdk.ObjectAllocationSample</code> (allocation pressure via statistical <code>weight</code>), and BOTH <code>jdk.JavaMonitorEnter</code> (<code>synchronized</code>) and <code>jdk.ThreadPark</code> (<code>ReentrantLock</code>/AQS).</li>
  <li>Subclass <code>jdk.jfr.Event</code> (guarded with <code>shouldCommit()</code>) and pair with <code>RecordingStream</code> (JEP 349) to correlate business keys and cache misses directly on the JVM timeline.</li>
  <li>Open large recordings in JDK Mission Control (Automated Analysis → Method Profiling/Flame Graph → Memory → Locks → Event Browser), and complement JFR with thread dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>) and heap dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>).</li>
  <li>Never share a raw <code>.jfr</code> file outside production without running <code>jfr scrub</code> (excluding <code>jdk.InitialEnvironmentVariable</code>, <code>jdk.InitialSystemProperty</code>, <code>jdk.JVMInformation</code>, and <code>jdk.SystemProcess</code>) and grepping <code>jfr print</code> output — system properties, environment variables, and Linux process command lines inside it can leak passwords and signing keys in plain text.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Tool Reference — jcmd</span><span class="lc-sub">Official reference for live JVM diagnostic commands including JFR.start, JFR.check, JFR.dump, JFR.stop, and JFR.configure.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Tool Reference — jfr CLI</span><span class="lc-sub">Complete manual for jfr summary, print, view, metadata, configure, scrub, assemble, and disassemble.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Oracle's official production diagnostic handbook covering JFR, JMC, memory leaks, thread dumps, and hang analysis.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JEP 328: Flight Recorder (OpenJDK 11)</span><span class="lc-sub">Architecture goals, low-overhead design targets, and event buffer model that brought JFR into OpenJDK.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/349" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">JEP 349: JFR Event Streaming (OpenJDK 14)</span><span class="lc-sub">Design and API specification for consuming live JFR events continuously via RecordingStream.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · JDK Flight Recorder &amp; Mission Control</span>
<h2>Bật "hộp đen máy bay" của JVM trên production: ghi an toàn bằng JFR, đọc method nóng, áp lực cấp phát và tranh chấp khoá bằng dòng lệnh và Mission Control</h2>
<p class="lead">Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a> bạn đã biết cách đo cho trung thực trước khi sửa một dòng mã nào. Câu hỏi tiếp theo mà mọi kỹ sư backend phải đối mặt lúc 2 giờ sáng khi p99 trên production nhảy vọt là: thời gian bên trong JVM đang sống kia đang chảy đi <em>đâu</em> — CPU, cấp phát rác, dừng GC, hay luồng xếp hàng chờ khoá — mà KHÔNG cần khởi động lại dịch vụ và không làm sập thông lượng? Học xong bài này bạn sẽ hiểu kiến trúc vòng đệm của JDK Flight Recorder (JFR — bộ ghi hành trình bay của JDK) bên trong HotSpot, biết bật và xuất bản ghi bằng <code>-XX:StartFlightRecording</code> lẫn <code>jcmd</code> / lệnh chẩn đoán trực tiếp, đọc sâu <code>ExecutionSample</code>, <code>ObjectAllocationSample</code>, <code>JavaMonitorEnter</code> và <code>ThreadPark</code> bằng <code>jfr</code> CLI và JDK Mission Control (JMC — bảng điều khiển phân tích bản ghi), viết sự kiện tự định nghĩa với <code>RecordingStream</code>, tẩy bí mật bằng <code>jfr scrub</code> và tự đo chi phí thật trên JDK 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6 — Bộ nhớ JVM và thu gom rác</a>: giới thiệu <code>jcmd</code> và chạy thử <code>jfr view gc-pauses</code>, <code>allocation-by-site</code> trên một chương trình tạo rác; và ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-7-profiler">HĐH 15.4 — Profiler của từng ngôn ngữ</a>: so sánh <code>jfr view hot-methods</code> với <code>async-profiler</code>, Node <code>--cpu-prof</code> và Python <code>py-spy</code> trên endpoint báo cáo O(n²). <strong>Bài này KHÔNG lặp lại các ví dụ đó.</strong> Ta đi thẳng vào chuyên sâu: kiến trúc bộ đệm bên trong HotSpot, so chi tiết <code>default.jfc</code> với <code>profile.jfc</code>, trọn bộ lệnh <code>jfr</code> (<code>summary</code>, <code>print</code>, <code>metadata</code>, <code>view</code>, <code>scrub</code>), bẫy chí mạng <code>JavaMonitorEnter</code> vs <code>ThreadPark</code>, tự viết <code>jdk.jfr.Event</code> + phát trực tiếp <code>RecordingStream</code> (JEP 349), quy trình đọc JMC, chống lộ mật khẩu trong tệp <code>.jfr</code> và đo chi phí thật.</p></div>

<h3>1. Kiến trúc bên trong JFR: vì sao "hộp đen" này bật được 24/7 trên production</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung JDK Flight Recorder giống hệt <strong>hộp đen máy bay</strong> (flight data recorder). Không hãng hàng không nào đợi động cơ bốc cháy xong mới bảo phi công "hôm sau anh bay lại nhé, để tôi gắn cảm biến đo". Hộp đen ghi liên tục vào một vòng đệm tròn có dung lượng cố định: dữ liệu cũ tự động bị ghi đè khi đầy nên ổ đĩa và RAM không bao giờ phình vô hạn; hễ xảy ra sự cố, bạn chỉ việc rút 10–60 phút gần nhất ra xem trọn vẹn mọi thông số trước khoảnh khắc tai nạn.</p>

<p><strong>Tình huống thật:</strong> giả sử dịch vụ Spring Boot (hoặc máy chủ CTCache) của bạn đang chạy trong Docker trên VPS hoặc cụm Kubernetes lúc đi OJT. Đúng 22:15, cảnh báo kêu: độ trễ p99 vọt từ 12 ms lên 900 ms suốt bốn phút rồi tự hạ xuống. Nếu không có JFR chạy nền, bạn chẳng còn dấu vết gì — log chỉ ghi "request timed out". Nếu JVM đã bật sẵn vòng đệm JFR, một dòng lệnh lập tức xuất 30 phút gần nhất ra tệp <code>.jfr</code> giữ đủ mẫu CPU, cấp phát bộ nhớ, dừng GC, tranh chấp khoá, socket chậm và cờ JVM của đúng bốn phút đó.</p>

<p><strong>Lịch sử và các mốc JEP đã kiểm:</strong> Flight Recorder xuất phát từ JVM JRockit, được gộp vào Oracle HotSpot như tính năng thương mại, rồi được mở mã nguồn miễn phí từ <strong>OpenJDK 11</strong> qua <strong>JEP 328</strong> (Flight Recorder, 2018). <strong>JDK 14</strong> bổ sung <strong>JEP 349</strong> (JFR Event Streaming — phát luồng sự kiện trực tiếp) để công cụ đọc sự kiện theo thời gian thực mà không cần chờ xuất tệp. Sang <strong>JDK 25</strong> (mô tả theo trang JEP OpenJDK, không chạy trên máy soạn JDK 21), JFR có thêm ba nâng cấp lớn cho profiling: <strong>JEP 509</strong> (CPU-Time Profiling — đo theo thời gian CPU thật, thử nghiệm), <strong>JEP 518</strong> (Cooperative Sampling — lấy mẫu hợp tác an toàn hơn) và <strong>JEP 520</strong> (Method Timing &amp; Tracing — đo thời gian và vết từng hàm).</p>

<p><strong>Bên trong HotSpot — vì sao JFR rẻ tới vậy:</strong> các profiler Java kiểu cũ thường chèn mã bytecode vào đầu/cuối <em>mọi</em> hàm (instrumentation — làm nặng CPU và phá hỏng inlining của JIT) hoặc ghi log chữ khổng lồ. JFR được xây thẳng trong nhân C++ của HotSpot theo kiến trúc năm tầng tránh khoá:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Nguồn phát sự kiện</span><span class="lz-v">Các phân hệ HotSpot (bộ lấy mẫu, GC, monitor, JIT, safepoint) và lớp Java (<code>jdk.jfr.Event</code>) chỉ ghi khi sự kiện được bật và vượt ngưỡng <code>threshold</code> / hạn mức <code>throttle</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Bộ đệm theo luồng (TLB)</span><span class="lz-v">Mỗi luồng Java ghi bản ghi nhị phân vào bộ đệm nhỏ của <em>riêng mình</em> (thread-local buffer) — hoàn toàn không phải giành khoá toàn cục trên đường chạy nóng!</span></div>
<div class="lz-layer"><span class="lz-k">3. Bộ đệm toàn cục</span><span class="lz-v">Khi bộ đệm riêng của một luồng đầy, JFR đẩy cả khối sang bể bộ đệm chung (global memory buffers) trong một lượt.</span></div>
<div class="lz-layer"><span class="lz-k">4. Kho đĩa vòng tròn</span><span class="lz-v">Với chế độ lưu đĩa (<code>disk=true</code>), một luồng nền ghi tuần tự thành các mảnh nhị phân (<strong>chunk</strong>) vào thư mục kho tạm (repository), tự xoá mảnh cũ khi chạm trần <code>maxage</code> hoặc <code>maxsize</code>.</span></div>
<div class="lz-layer"><span class="lz-k">5. Tệp .jfr nhị phân gọn</span><span class="lz-v">Mỗi chunk tự mang lược đồ metadata và <strong>bể hằng số chống trùng</strong> (constant pool): tên lớp, tên hàm, stack trace, tên luồng chỉ lưu một lần rồi tham chiếu bằng mã số nguyên mã hoá varint LEB128.</span></div>
</div>

<p><strong>So với Node.js:</strong> nếu bạn quen Node.js (như chạy Express trên VPS cho cuongthai.com), các công cụ đo thường tách rời: <code>node --cpu-prof</code> lấy hồ sơ CPU (chỉ ghi tệp <code>.cpuprofile</code> JSON khi tiến trình thoát êm, trừ khi điều khiển qua giao thức V8 Inspector), <code>--heap-prof</code> hoặc heap snapshot cho bộ nhớ, còn <code>diagnostics_channel</code> móc sự kiện ứng dụng. V8 không có một vòng đệm nhị phân thống nhất tích hợp sẵn nối chung CPU, GC, khoá, I/O và sự kiện nghiệp vụ. Trên JVM, JFR gom toàn bộ các tín hiệu đó vào một dòng thời gian nhị phân duy nhất có dấu thời gian nano giây ngay trong runtime.</p>

<h3>2. Hai cách bật và điều khiển ghi: cờ khởi động <code>-XX:StartFlightRecording</code> và <code>jcmd</code> trên tiến trình đang chạy</h3>
<p>Bạn điều khiển JFR theo hai cách bổ trợ nhau: (1) <strong>bật sẵn từ lúc khởi động</strong> bằng cờ JVM để không bao giờ bỏ lỡ gai trễ bất ngờ, hoặc (2) <strong>bật/xuất trực tiếp trên JVM đang chạy</strong> bằng <code>jcmd</code> (hoặc MBean <code>DiagnosticCommand</code>) mà không cần khởi động lại tiến trình.</p>

<p>Cả hai cách đều nhận mẫu cấu hình sự kiện (tệp XML <code>.jfc</code>). JDK 21 cài sẵn hai mẫu chính thức trong <code>$JAVA_HOME/lib/jfr/</code>: <code>default.jfc</code> (nhãn <em>Continuous</em> — "chi phí thường dưới 1%") và <code>profile.jfc</code> (nhãn <em>Profiling</em> — "chi phí thường khoảng 2%"). Bảng dưới đối chiếu đúng từng thông số kiểm trực tiếp từ tệp <code>default.jfc</code> và <code>profile.jfc</code> của OpenJDK 21.0.9:</p>

<table>
<thead><tr><th>Sự kiện / Thiết lập</th><th><code>settings=default</code> (Liên tục)</th><th><code>settings=profile</code> (Phân tích sâu)</th><th>Tác động thực tế</th></tr></thead>
<tbody>
<tr><td><code>jdk.ExecutionSample</code></td><td><code>period = 20 ms</code></td><td><code>period = 10 ms</code></td><td>Chu kỳ lấy mẫu hàm Java (mịn gấp đôi ở <code>profile</code>)</td></tr>
<tr><td><code>jdk.ObjectAllocationSample</code></td><td><code>throttle = 150/s</code></td><td><code>throttle = 300/s</code></td><td>Số mẫu cấp phát tối đa mỗi giây (cả hai đều bật <code>stackTrace=true</code>)</td></tr>
<tr><td><code>jdk.ObjectAllocationInNewTLAB</code></td><td><code>enabled = false</code></td><td><code>enabled = false</code></td><td>Sự kiện TLAB cũ không tiết lưu — tắt ở CẢ HAI mẫu để giữ chi phí thấp</td></tr>
<tr><td><code>jdk.JavaMonitorEnter</code> / <code>ThreadPark</code></td><td><code>threshold = 20 ms</code></td><td><code>threshold = 10 ms</code></td><td>Chỉ ghi những lần chờ khoá lâu hơn ngưỡng</td></tr>
<tr><td><code>jdk.FileRead</code> / <code>SocketRead</code></td><td><code>threshold = 20 ms</code></td><td><code>threshold = 10 ms</code></td><td>Sự kiện đọc tệp và mạng chậm</td></tr>
<tr><td><code>jdk.JavaMonitorInflate</code></td><td><code>enabled = false</code></td><td><code>enabled = true (10 ms)</code></td><td>Ghi nhận khoá mỏng phình thành monitor nặng (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Bài 8.3</a>)</td></tr>
<tr><td><code>jdk.OldObjectSample</code></td><td><code>stackTrace = false</code></td><td><code>stackTrace = true</code></td><td>Theo dõi ứng viên rò bộ nhớ (chỉ tên kiểu vs kèm stack trace nơi cấp phát)</td></tr>
<tr><td><code>jdk.Deoptimization</code></td><td><code>stackTrace = false</code></td><td><code>stackTrace = true</code></td><td>Chụp stack trace khi JIT C2 phải hạ về trình thông dịch</td></tr>
</tbody>
</table>

<p><strong>Cách 1 — Vòng đệm chạy liên tục từ lúc khởi động JVM:</strong> trên Docker/Kubernetes production, luôn giới hạn chặt cả thời gian lẫn dung lượng đĩa:</p>

<pre><code class="language-bash"><span class="tok-comment"># Hộp đen production chạy 24/7 (tối đa 1 giờ HOẶC 250 MB, tự xoay vòng)</span>
java -XX:StartFlightRecording=name=prod-ring,settings=default,disk=true,maxage=1h,maxsize=250m &#92;
     -jar app.jar

<span class="tok-comment"># Chạy đo ngắn và tự xuất tệp khi chương trình kết thúc êm</span>
java -XX:StartFlightRecording=filename=run.jfr,settings=profile,dumponexit=true &#92;
     MyWorkload.java</code></pre>

<p><strong>Cách 2 — Điều khiển trực tiếp trên JVM đang chạy, không khởi động lại:</strong> khi dịch vụ đã chạy sẵn mà lúc đầu chưa gắn cờ JFR, bạn đứng cùng người dùng hệ điều hành (hoặc vào shell của container) và gọi <code>jcmd</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tìm PID của tiến trình Java</span>
jcmd

<span class="tok-comment"># 2. Bắt đầu ghi trực tiếp (có thể thêm duration=60s,filename=/tmp/snap.jfr để tự dừng)</span>
jcmd &lt;pid&gt; JFR.start name=prod-diag settings=profile disk=true maxage=10m maxsize=50m

<span class="tok-comment"># 3. Kiểm tra các phiên ghi đang chạy</span>
jcmd &lt;pid&gt; JFR.check

<span class="tok-comment"># 4. Chụp bản sao vòng đệm hiện tại ra tệp .jfr (phiên ghi vẫn chạy tiếp!)</span>
jcmd &lt;pid&gt; JFR.dump name=prod-diag filename=/tmp/prod-diag.jfr

<span class="tok-comment"># 5. Dừng ghi khi đã lấy đủ dữ liệu</span>
jcmd &lt;pid&gt; JFR.stop name=prod-diag</code></pre>

<p><strong>Bên trong HotSpot — nếu container production tối giản (distroless / chỉ có JRE) không cài tệp nhị phân <code>jcmd</code> thì sao?</strong> Bên dưới, <code>jcmd</code> chỉ mở socket Unix nội bộ gửi chuỗi lệnh tới bộ điều phối lệnh chẩn đoán của HotSpot — chính là bộ máy được phơi ra qua platform MBean <code>com.sun.management:type=DiagnosticCommand</code>! Nghĩa là bạn có thể gọi đúng bốn lệnh <code>JFR.start</code>, <code>JFR.check</code>, <code>JFR.dump</code>, <code>JFR.stop</code> ngay từ mã Java (hoặc endpoint quản trị nội bộ có xác thực / JMX) kể cả khi container không có <code>jcmd</code>. Dưới đây là đoạn gọi MBean cốt lõi trong Demo 2 (<code>LiveJfrControl.java</code>) trên JDK 21 cùng phản hồi thật của HotSpot:</p>

<pre><code class="language-java"><span class="tok-comment">// LiveJfrControl.java (đoạn gọi MBean cốt lõi)</span>
MBeanServer mbs = ManagementFactory.getPlatformMBeanServer();
ObjectName diag = new ObjectName("com.sun.management:type=DiagnosticCommand");

<span class="tok-comment">// Cùng bộ máy HotSpot đứng sau: jcmd &lt;pid&gt; JFR.start / JFR.check / JFR.dump / JFR.stop</span>
dcmd(mbs, diag, "jfrStart", "name=prod-diag", "settings=profile", "disk=true", "maxage=10m", "maxsize=50m");
dcmd(mbs, diag, "jfrCheck");
<span class="tok-comment">// ... 2 giây chạy tải cache + tranh chấp khoá ...</span>
dcmd(mbs, diag, "jfrDump", "name=prod-diag", "filename=live-dump.jfr");
dcmd(mbs, diag, "jfrStop", "name=prod-diag");</code></pre>

<div class="out">Running LiveJfrControl (PID=27788), invoking HotSpot JFR diagnostic commands...
=== JFR.start ===
Started recording 1.

Use jcmd 27788 JFR.dump name=prod-diag filename=FILEPATH to copy recording data to file.
=== JFR.check ===
Recording 1: name=prod-diag maxsize=50.0MB maxage=10m (running)
=== JFR.dump ===
Dumped recording "prod-diag", 447.9 kB written to:

/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-12-2-jfr-jmc/02-live-dump.jfr
=== JFR.stop ===
Stopped recording "prod-diag".
LiveJfrControl finished cleanly. steps=81 sink=169

=== jfr summary on live dump ===

 Version: 2.1
 Chunks: 1
 Start: 2026-12-02 05:51:50 (UTC)
 Duration: 2 s

 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.SystemProcess                        1194        162193
 jdk.NativeLibrary                         960         80647
 jdk.ActiveSetting                         720         20782
…</div>

<p>Để ý con số: cả một phiên ghi 2 giây ở chế độ <code>profile</code> với hơn một nghìn sự kiện môi trường, module, cờ JVM và tải chạy thật chỉ nặng đúng <strong>447,9 kB</strong> — nhẹ hơn cả một ảnh chụp màn hình PNG — nhờ định dạng nhị phân và bể hằng số theo chunk.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào <code>dumponexit=true</code> khi Kubernetes hoặc Docker giết pod bằng <code>SIGKILL</code> (mã thoát 137).</strong> <code>dumponexit=true</code> chỉ xuất tệp khi JVM thoát <em>êm</em> (nhận <code>SIGTERM</code> hoặc kết thúc bình thường). Nếu bộ diệt OOM của nhân Linux kết liễu container bằng <code>SIGKILL</code> (exit 137) hoặc tiến trình sập đột ngột, <code>dumponexit</code> sẽ KHÔNG kịp chạy! Muốn giữ lại dữ liệu qua cú sập, hãy trỏ kho đĩa JFR vào một volume bền bằng <code>-XX:FlightRecorderOptions=repository=/var/jfr/repo</code> để các mảnh chunk đã ghi xong còn nằm lại trên đĩa. Lưu ý rằng JFR tự tạo một thư mục con theo từng tiến trình dạng <code>&lt;ngày_giờ&gt;_&lt;pid&gt;</code> bên trong <code>repository</code>, còn <code>jfr assemble</code> chỉ ghép các tệp <code>.jfr</code> nằm trực tiếp trong thư mục được chỉ — nên lệnh cứu đúng là <code>jfr assemble /var/jfr/repo/&lt;thư-mục-con-ngày_giờ_pid&gt; recovered.jfr</code>. Ngoài ra, phần sự kiện đang nằm trong bộ đệm bộ nhớ lúc nhận <code>SIGKILL</code> sẽ mất, và mảnh chunk đang ghi dở lúc sập có thể bị hỏng/không đọc được. Đồng thời luôn đặt rõ <code>maxsize</code> và <code>maxage</code> (JDK 21 mặc định đặt <code>maxsize=250MB</code> khi bạn không chỉ định giới hạn, nhưng 250 MB vẫn có thể làm đầy <code>/tmp</code> trong container nhỏ!).</p></div>

<h3>3. Thực chiến săn 3 nút thắt cùng lúc bằng <code>jfr summary</code>, <code>jfr view</code> và <code>jfr print</code></h3>
<p>Giờ ta dựng một chương trình mô phỏng backend đa luồng hoàn chỉnh chạy được ngay (lưu trong thư mục làm việc của bạn với tên <code>JfrThreeBottlenecks.java</code>), cố tình cài <strong>bốn</strong> nút thắt kinh điển chạy đồng thời suốt 2,5 giây trong một JVM, rồi dùng bộ công cụ <code>jfr</code> bóc trần từng thủ phạm (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — số mẫu trên máy bạn sẽ chênh nhẹ theo từng lần chạy):</p>
<ul>
  <li><strong>Luồng <code>ctcache-cpu-worker</code>:</strong> liên tục băm khoá cache bằng <code>SHA-256</code> vào một mảng đệm 32 byte dùng lại trong <code>computeDigestHotPath()</code> → điểm nóng CPU thuần túy không làm nhiễu số liệu cấp phát.</li>
  <li><strong>Luồng <code>ctcache-alloc-worker</code>:</strong> chạy cố định 1.000.000 lượt cấp phát mảng đệm tạm 16 KB (<code>byte[]</code>) và <code>StringBuilder</code> trong <code>buildPayloadGarbage(1_000_000)</code> → bão cấp phát rác + GC liên hồi (số lượt cố định cũng giúp bạn so trước/sau công bằng ở phần Thực hành).</li>
  <li><strong>Hai luồng <code>ctcache-sync-1</code> và <code>ctcache-sync-2</code>:</strong> tranh nhau khối <code>synchronized (AUDIT_LOCK)</code> giữ 35 ms → tranh chấp monitor của JVM.</li>
  <li><strong>Hai luồng <code>ctcache-lock-1</code> và <code>ctcache-lock-2</code>:</strong> tranh nhau một <code>ReentrantLock</code> (<code>SHARD_LOCK</code>) giữ 35 ms → tranh chấp khoá AQS (chú ý xem chuyện gì xảy ra với khoá này!).</li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Lưu thành JfrThreeBottlenecks.java (mã đầy đủ chạy được ngay)</span>
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.locks.ReentrantLock;

class JfrThreeBottlenecks {
    static final Object AUDIT_LOCK = new Object();
    static final ReentrantLock SHARD_LOCK = new ReentrantLock();
    static volatile long sink = 0;
    static volatile boolean running = true;

    public static void main(String[] args) throws Exception {
        CountDownLatch started = new CountDownLatch(6);

        <span class="tok-comment">// 1. Điểm nóng CPU: băm SHA-256 liên tục trên khoá cache (dùng lại mảng đệm 32B)</span>
        Thread cpuWorker = new Thread(() -&gt; {
            started.countDown();
            computeDigestHotPath();
        }, "ctcache-cpu-worker");

        <span class="tok-comment">// 2. Bão cấp phát cố định 1.000.000 lượt mảng đệm tạm 16 KB</span>
        Thread allocWorker = new Thread(() -&gt; {
            started.countDown();
            buildPayloadGarbage(1_000_000);
        }, "ctcache-alloc-worker");

        <span class="tok-comment">// 3. Tranh chấp monitor synchronized -&gt; phát jdk.JavaMonitorEnter</span>
        Runnable syncTask = () -&gt; {
            started.countDown();
            while (running) {
                recordAuditEntrySynchronized();
            }
        };
        Thread sync1 = new Thread(syncTask, "ctcache-sync-1");
        Thread sync2 = new Thread(syncTask, "ctcache-sync-2");

        <span class="tok-comment">// 4. Tranh chấp ReentrantLock -&gt; phát jdk.ThreadPark (KHÔNG phát JavaMonitorEnter!)</span>
        Runnable reentrantTask = () -&gt; {
            started.countDown();
            while (running) {
                updateShardWithReentrantLock();
            }
        };
        Thread lock1 = new Thread(reentrantTask, "ctcache-lock-1");
        Thread lock2 = new Thread(reentrantTask, "ctcache-lock-2");

        cpuWorker.start();
        allocWorker.start();
        sync1.start();
        sync2.start();
        lock1.start();
        lock2.start();

        started.await();
        Thread.sleep(2500);
        running = false;

        cpuWorker.join();
        allocWorker.join();
        sync1.join();
        sync2.join();
        lock1.join();
        lock2.join();

        System.out.println("Done 3-bottleneck workload. sink=" + sink);
    }

    static void computeDigestHotPath() {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] data = "ctcache:session:user-42819:profile".getBytes(StandardCharsets.UTF_8);
            byte[] digest = new byte[32];
            long acc = 0;
            while (running) {
                md.update(data);
                md.digest(digest, 0, digest.length);
                data[0] = digest[0];
                acc += digest[0];
            }
            sink ^= acc;
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    static void buildPayloadGarbage(int requests) {
        long acc = 0;
        for (int i = 0; i &lt; requests; i++) {
            byte[] rawPayload = new byte[16 * 1024]; <span class="tok-comment">// mảng đệm tạm 16 KB</span>
            rawPayload[0] = (byte) (i &amp; 0xff);
            StringBuilder sb = new StringBuilder(256);
            sb.append("cache-entry-").append(i).append("-len-").append(rawPayload.length);
            acc += sb.toString().length() + rawPayload[0];
        }
        sink ^= acc;
    }

    static void recordAuditEntrySynchronized() {
        synchronized (AUDIT_LOCK) {
            busySleepMs(35);
            sink++;
        }
    }

    static void updateShardWithReentrantLock() {
        SHARD_LOCK.lock();
        try {
            busySleepMs(35);
            sink++;
        } finally {
            SHARD_LOCK.unlock();
        }
    }

    static void busySleepMs(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Ghi bằng mẫu profile sẵn có (lưu ý trên macOS cài Homebrew: nếu jfr chưa nằm trên PATH,</span>
<span class="tok-comment"># gọi qua "$JAVA_HOME/bin/jfr" hoặc "/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home/bin/jfr")</span>
java -XX:StartFlightRecording=filename=bottlenecks.jfr,settings=profile,dumponexit=true &#92;
     JfrThreeBottlenecks.java

jfr summary bottlenecks.jfr</code></pre>

<div class="out">[0.236s][info][jfr,startup] Started recording 1. No limit specified, using maxsize=250MB as default.
[0.236s][info][jfr,startup] 
[0.236s][info][jfr,startup] Use jcmd 36020 JFR.dump name=1 to copy recording data to file.
Done 3-bottleneck workload. sink=-1463818741</div>

<h4>Bước 3.1 — Luôn mở đầu bằng <code>jfr summary</code>: tấm phim X-quang 10 giây</h4>
<p>Trước khi mở phần mềm đồ hoạ hay in hàng nghìn dòng sự kiện, hãy chạy <code>jfr summary</code>. Nó in phiên bản định dạng, số mảnh chunk, thời lượng ghi và bảng đếm mọi loại sự kiện xếp theo số lượng — chỉ ra ngay chỗ nào đang "bốc khói":</p>

<div class="out"> Version: 2.1
 Chunks: 1
 Start: 2026-12-02 06:06:36 (UTC)
 Duration: 3 s

 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.GCPhaseParallel                      8990        228198
 jdk.SystemProcess                        1215        164970
 jdk.PromoteObjectInNewPLAB               1117         18891
…
 jdk.ObjectAllocationSample                421          6332
…
 jdk.ThreadSleep                           125          2377
…
 jdk.ExecutionSample                        82           897
…
 jdk.ThreadPark                             62          2480
…
 jdk.GarbageCollection                      18           396
 jdk.YoungGarbageCollection                 18           228
 jdk.G1GarbageCollection                    18           228
…
 jdk.GCPhasePause                           18           408
…
 jdk.JavaMonitorEnter                        2            48</div>

<p>Chỉ trong 3 giây, <code>jfr summary</code> đã đưa ra ba đầu mối rõ rệt để đi sâu: (1) <strong>18 lần Young GC trong 3 giây</strong> (~6 lần/giây) đi kèm 421 mẫu <code>ObjectAllocationSample</code> → áp lực cấp phát rác lớn; (2) 82 mẫu <code>ExecutionSample</code> → có đường chạy CPU rõ rệt để mổ xẻ; (3) 62 sự kiện <code>ThreadPark</code> và 2 sự kiện <code>JavaMonitorEnter</code> — lưu ý số lượng <code>ThreadPark</code> cao tự nó <em>chưa đủ</em> để kết luận tranh chấp khoá (luồng pool đang rảnh cũng gọi park!), nên ta chỉ kết luận được 62 lượt đó có phải chờ khoá <code>java.util.concurrent</code> hay không sau khi xem <code>parkedClass</code> và stack trace ở Bước 3.4.</p>

<h4>Bước 3.2 — Đọc method nóng: <code>jdk.ExecutionSample</code></h4>
<p><code>jdk.ExecutionSample</code> (mẫu thực thi) là sự kiện lấy mẫu ngăn xếp định kỳ của JFR (20 ms/lần ở <code>default</code>, 10 ms/lần ở <code>profile</code>). Nó chỉ lấy mẫu các luồng đang thật sự chạy mã Java (<code>state = "STATE_RUNNABLE"</code>) — những luồng đang ngủ trong <code>Thread.sleep</code>, bị chặn ở monitor hay chờ mạng sẽ KHÔNG xuất hiện ở đây (vì thế <code>jfr view hot-methods</code> là góc nhìn <strong>thực thi CPU</strong>, không phải thời gian chờ đồng hồ thực!). Ta xem cả bảng gộp lẫn bản ghi sự kiện gốc:</p>

<pre><code class="language-bash">jfr view --width 105 hot-methods bottlenecks.jfr
jfr print --events jdk.ExecutionSample --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 hot-methods ===

                                   Java Methods that Executes the Most

Method                                                                                   Samples Percent
---------------------------------------------------------------------------------------- ------- -------
sun.security.provider.DigestBase.engineUpdate(byte[], int, int)                               27  32.93%
sun.security.provider.ByteArrayAccess.i2bBig(int[], int, byte[], int, int)                    23  28.05%
JfrThreeBottlenecks.computeDigestHotPath()                                                    13  15.85%
java.lang.AbstractStringBuilder.ensureCapacityInternal(int)                                    6   7.32%
java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(...)                             2   2.44%
JfrThreeBottlenecks.buildPayloadGarbage(int)                                                   2   2.44%
…
jdk.ExecutionSample {
  startTime = 13:06:36.998 (2026-12-02)
  sampledThread = "ctcache-cpu-worker" (javaThreadId = 32)
  state = "STATE_RUNNABLE"
  stackTrace = [
    sun.security.provider.ByteArrayAccess.i2bBig(int[], int, byte[], int, int) line: 126
    sun.security.provider.SHA2.implDigest(byte[], int) line: 116
    sun.security.provider.DigestBase.engineDigest(byte[], int, int) line: 205
    java.security.MessageDigest$Delegate.engineDigest(byte[], int, int) line: 679
    java.security.MessageDigest.digest(byte[], int, int) line: 414
    JfrThreeBottlenecks.computeDigestHotPath() line: 76
    ...
  ]
}</div>

<p>Đọc thật kỹ kết quả này! Có một điểm cực tinh tế: trong <code>hot-methods</code>, chính hàm <code>JfrThreeBottlenecks.computeDigestHotPath()</code> đứng đỉnh ngăn xếp ở 15,85% mẫu (13 mẫu), trong khi hai hàm lá mật mã của JDK là <code>DigestBase.engineUpdate</code> (<strong>32,93%</strong>, 27 mẫu) và <code>ByteArrayAccess.i2bBig</code> (<strong>28,05%</strong>, 23 mẫu) chiếm hai vị trí đầu bảng. Vì sao? Vì <code>hot-methods</code> gom nhóm theo <strong>khung đỉnh ngăn xếp</strong> (hàm lá đang chạy ngay lúc bộ lấy mẫu chớp hình). Khi nhìn trọn <code>stackTrace</code> trong <code>jfr print</code> (hoặc nhìn Flame Graph trong JMC), ta lần ngay ra <code>ByteArrayAccess.i2bBig</code> và <code>DigestBase.engineUpdate</code> đều bị gọi từ <code>computeDigestHotPath()</code> (dòng 76)! Cùng lúc đó, <code>AbstractStringBuilder.ensureCapacityInternal</code> (7,32%) và <code>buildPayloadGarbage(int)</code> (2,44%) vạch trần phần CPU bị đốt vào việc ghép chuỗi rác.</p>

<p><strong>Bên trong HotSpot — thiên lệch safepoint và nâng cấp ở JDK 25:</strong> các profiler lấy mẫu Java đời cũ phải đợi toàn bộ JVM dừng ở <em>safepoint</em> (điểm an toàn) mới đi ngược ngăn xếp, gây ra <em>safepoint bias</em> (thiên lệch điểm an toàn — vòng lặp chặt không có safepoint poll bị biến mất khỏi hồ sơ). Bộ lấy mẫu của JFR không cần safepoint toàn cục: nó tạm ngưng từng luồng mục tiêu bất đồng bộ rồi đọc khung ngăn xếp trực tiếp nên tránh được thiên lệch safepoint kinh điển. Tuy vậy trên JDK 21 nó vẫn còn một số trường hợp góc ở ranh giới mã native/biên dịch và lấy mẫu theo trạng thái runnable chứ chưa theo bộ đếm CPU của nhân hệ điều hành — đó là lý do OpenJDK 25 bổ sung <strong>JEP 518 (Cooperative Sampling)</strong> để duyệt stack an toàn hơn và <strong>JEP 509 (CPU-Time Profiling, thử nghiệm)</strong> dùng timer CPU của nhân trên Linux.</p>

<h4>Bước 3.3 — Đọc áp lực cấp phát: <code>jdk.ObjectAllocationSample</code></h4>
<p>Tốc độ cấp phát cao ép Young GC chạy liên tục (bảng summary vừa báo 18 lần Young GC trong 3 giây!) và có thể đẩy rác ngắn hạn tràn sang thế hệ già (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Bài 1.4</a>). Ở các bản JDK cũ, đo cấp phát dùng <code>ObjectAllocationInNewTLAB</code> và <code>ObjectAllocationOutsideTLAB</code>, phát sự kiện mỗi lần nạp lại vùng cấp phát riêng của luồng (TLAB — Thread-Local Allocation Buffer) — dễ bùng hàng chục nghìn sự kiện/giây khi tải lớn. Từ JDK 16, JFR thay bằng <code>jdk.ObjectAllocationSample</code> có <strong>bộ tiết lưu tần suất</strong> (<code>150/s</code> ở <code>default</code>, <code>300/s</code> ở <code>profile</code>). Mỗi mẫu mang theo trường <strong><code>weight</code></strong> (trọng số ước lượng tổng số byte luồng đó đã cấp phát kể từ mẫu trước) — cho tỉ lệ thủ phạm chính xác với chi phí cố định rất thấp:</p>

<pre><code class="language-bash">jfr view --width 105 allocation-by-class bottlenecks.jfr
jfr view --width 105 allocation-by-site bottlenecks.jfr
jfr print --events jdk.ObjectAllocationSample --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 allocation-by-class ===

                                           Allocation by Class

Object Type                                                                          Allocation Pressure
------------------------------------------------------------------------------------ -------------------
byte[]                                                                                            99.72%
java.util.concurrent.ConcurrentHashMap$Node[]                                                      0.15%
java.lang.String                                                                                   0.03%
…
=== jfr view --width 105 allocation-by-site ===

                                           Allocation by Site

Method                                                                               Allocation Pressure
------------------------------------------------------------------------------------ -------------------
JfrThreeBottlenecks.buildPayloadGarbage(int)                                                      99.64%
java.util.concurrent.ConcurrentHashMap.initTable()                                                 0.15%
java.util.Arrays.copyOfRangeByte(byte[], int, int)                                                 0.02%
…
=== jfr print --events jdk.ObjectAllocationSample (worker event) ===
  startTime = 13:06:36.947 (2026-12-02)
  objectClass = byte[] (classLoader = bootstrap)
  weight = 376.6 kB
  eventThread = "ctcache-alloc-worker" (javaThreadId = 33)
  stackTrace = [
    JfrThreeBottlenecks.buildPayloadGarbage(int) line: 89
    JfrThreeBottlenecks.lambda$main$1(CountDownLatch) line: 24
    java.lang.Thread.run() line: 1583
  ]
}</div>

<p>Độ chính xác như dao mổ: <strong>99,72%</strong> áp lực cấp phát thuộc về <code>byte[]</code>, <strong>99,64%</strong> xuất phát từ <code>buildPayloadGarbage(int)</code>, và sự kiện gốc chỉ thẳng <strong>dòng 89</strong> (<code>new byte[16 * 1024]</code>)! Hãy nhìn kỹ trường <code>weight = 376.6 kB</code>: dù mỗi lệnh ở dòng 89 chỉ xin đúng 16 KB, bộ tiết lưu JFR gom khoảng 23 lần cấp phát thành một mẫu mang trọng số thống kê 376,6 kB — vừa giữ chi phí nhỏ vừa giữ đúng tỉ lệ byte phân bổ.</p>

<h4>Bước 3.4 — Đọc tranh chấp khoá: <code>jdk.JavaMonitorEnter</code> vs <code>jdk.ThreadPark</code></h4>
<p>Và đây là phần đáng giá nhất trong cả Demo 1 — đầu ra về tranh chấp khoá:</p>

<pre><code class="language-bash">jfr view --width 105 contention-by-site bottlenecks.jfr
jfr print --events jdk.JavaMonitorEnter --stack-depth 6 bottlenecks.jfr
jfr print --events jdk.ThreadPark --stack-depth 6 bottlenecks.jfr</code></pre>

<div class="out">=== jfr view --width 105 contention-by-site ===

                                           Contention by Site

StackTrace                                                                           Count   Avg.   Max.
------------------------------------------------------------------------------------ ----- ------ ------
JfrThreeBottlenecks.recordAuditEntrySynchronized()                                       2 1.26 s 1.31 s
=== jfr print --events jdk.JavaMonitorEnter --stack-depth 6 (sample) ===
jdk.JavaMonitorEnter {
  startTime = 13:06:36.947 (2026-12-02)
  duration = 1.21 s
  monitorClass = java.lang.Object (classLoader = bootstrap)
  previousOwner = "ctcache-sync-1" (javaThreadId = 34)
  address = 0x74937079C0
  eventThread = "ctcache-sync-2" (javaThreadId = 35)
  stackTrace = [
    JfrThreeBottlenecks.recordAuditEntrySynchronized() line: 100
    JfrThreeBottlenecks.lambda$main$2(CountDownLatch) line: 31
    java.lang.Thread.run() line: 1583
  ]
}

jdk.JavaMonitorEnter {
  startTime = 13:06:38.155 (2026-12-02)
  duration = 1.31 s
  monitorClass = java.lang.Object (classLoader = bootstrap)
  previousOwner = "ctcache-sync-2" (javaThreadId = 35)
  address = 0x74937079C0
  eventThread = "ctcache-sync-1" (javaThreadId = 34)
  stackTrace = [
    JfrThreeBottlenecks.recordAuditEntrySynchronized() line: 100
    JfrThreeBottlenecks.lambda$main$2(CountDownLatch) line: 31
    java.lang.Thread.run() line: 1583
  ]
}

=== jfr print --events jdk.ThreadPark --stack-depth 6 (sample) ===
jdk.ThreadPark {
  startTime = 13:06:36.947 (2026-12-02)
  duration = 35.8 ms
  parkedClass = java.util.concurrent.locks.ReentrantLock$NonfairSync (classLoader = bootstrap)
  timeout = N/A
  until = N/A
  address = 0x77AC4009F8
  eventThread = "ctcache-lock-2" (javaThreadId = 37)
  stackTrace = [
    jdk.internal.misc.Unsafe.park(boolean, long)
    java.util.concurrent.locks.LockSupport.park(Object) line: 221
    java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer$Node, int, boolean, boolean, boolean, long) line: 788
    java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(int) line: 1024
    java.util.concurrent.locks.ReentrantLock$Sync.lock() line: 153
    java.util.concurrent.locks.ReentrantLock.lock() line: 322
    ...
  ]
}</div>

<p><strong>Hãy dừng lại ngẫm hai phát hiện cực đắt từ lần chạy thật này:</strong></p>
<ol>
  <li><strong>Bắt quả tang lỗi bỏ đói luồng (starvation) do monitor không công bằng:</strong> nhìn vào <code>jdk.JavaMonitorEnter</code>. Dù bên trong <code>recordAuditEntrySynchronized()</code> chỉ ngủ 35 ms, luồng <code>ctcache-sync-2</code> phải đứng chờ ròng rã <strong>1,21 giây</strong> trong khi <code>ctcache-sync-1</code> ôm khoá liên tục — rồi ngay khi <code>ctcache-sync-2</code> giành được khoá, đến lượt <code>ctcache-sync-1</code> bị bỏ đói <strong>1,31 giây</strong>! Vì monitor <code>synchronized</code> của JVM là không công bằng (non-fair), luồng nào vừa nhả khoá xong có thể nhảy vào lấy lại ngay ở vòng lặp tiếp theo trước khi hệ điều hành kịp đánh thức luồng kia. JFR ghi đủ tên nạn nhân (<code>eventThread</code>), kẻ đang giữ khoá (<code>previousOwner</code>), lớp đối tượng khoá (<code>monitorClass = java.lang.Object</code>) và đúng dòng 100!</li>
  <li><strong><code>JavaMonitorEnter</code> HOÀN TOÀN MÙ trước <code>ReentrantLock</code>!</strong> Nhìn lại bảng <code>contention-by-site</code>: nó chỉ liệt kê đúng <code>recordAuditEntrySynchronized()</code> và báo <strong>0 sự kiện</strong> cho <code>updateShardWithReentrantLock()</code>! Vì sao? Vì <code>ReentrantLock</code>, <code>ReadWriteLock</code>, <code>Semaphore</code>, <code>CountDownLatch</code> và <code>BlockingQueue</code> không dùng monitor JVM — chúng đỗ luồng qua <code>AbstractQueuedSynchronizer</code> → <code>LockSupport.park()</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Bài 8.4</a>). Mọi cú chờ đó chỉ xuất hiện trong <strong><code>jdk.ThreadPark</code></strong>, nơi đối chiếu <code>parkedClass = java.util.concurrent.locks.ReentrantLock$NonfairSync</code> cùng <code>duration = 35.8 ms</code> xác nhận cả 62 lượt đỗ luồng đều là tranh chấp <code>ReentrantLock</code> thật!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai sai lầm trái ngược nhau khi đọc khoá bằng JFR.</strong> Thứ nhất, kết luận "không có tranh chấp khoá" chỉ vì thấy <code>JavaMonitorEnter</code> hay <code>contention-by-site</code> trống trơn: (1) mọi khoá xây trên <code>java.util.concurrent</code> / AQS (<code>ReentrantLock</code>, <code>Semaphore</code>, hàng đợi pool) đều phát <code>jdk.ThreadPark</code> chứ KHÔNG phát <code>jdk.JavaMonitorEnter</code>; (2) cả hai sự kiện đều có ngưỡng thời gian mặc định là <code>20 ms</code> (<code>default.jfc</code>) hoặc <code>10 ms</code> (<code>profile.jfc</code>) — nếu 50 luồng chen nhau một khoá mà mỗi lượt chờ chỉ 3 ms, thông lượng sụp đổ trong khi JFR mặc định ghi <em>0 sự kiện</em> trừ khi bạn hạ ngưỡng (<code>jfr configure --input profile.jfc --output lowlock.jfc locking-threshold=1ms</code>). Thứ hai là <strong>bẫy ngược</strong> — thấy <code>jdk.ThreadPark</code> nhiều liền hoảng hốt tưởng tranh chấp khoá: <code>jdk.ThreadPark</code> ghi cả các luồng pool đang <em>rảnh</em> ngồi chờ việc (ví dụ <code>LinkedBlockingQueue.take()</code> có <code>parkedClass</code> là <code>AbstractQueuedSynchronizer$ConditionObject</code>), <code>CompletableFuture.get()</code> hay bộ hẹn giờ. Luôn đọc <code>parkedClass</code> đi kèm trọn <code>stackTrace</code> và loại bỏ các luồng rảnh/chờ việc trước khi kết luận có tranh chấp khoá thật.</p></div>

<h3>4. Sự kiện tự định nghĩa (<code>jdk.jfr.Event</code>) và phát trực tiếp <code>RecordingStream</code> (JEP 349)</h3>
<p>Các sự kiện dựng sẵn của JVM chỉ cho bạn biết một luồng chờ socket 28 ms hoặc cấp phát 376 KB <code>byte[]</code> — chúng không thể biết <em>khoá cache nào</em>, <em>khách hàng nào</em> hay đó là <em>cache hit hay cache miss</em>. Với API <code>jdk.jfr</code>, bạn định nghĩa một sự kiện nghiệp vụ có kiểu rõ ràng chỉ bằng 15 dòng Java; nó chảy qua đúng vòng đệm không khoá của JFR và nằm chung một trục thời gian với GC, CPU trong JMC lẫn <code>jfr print</code>.</p>

<p>Kèm theo đó, nhờ <strong>JEP 349 (<code>RecordingStream</code>, từ JDK 14)</strong>, bạn có thể lắng nghe cả sự kiện tự định nghĩa lẫn sự kiện JVM <em>ngay trong lúc chương trình đang chạy</em> (ví dụ bắn cảnh báo hoặc tăng bộ đếm Prometheus ngay khi lệnh CTCache nào vượt 15 ms). Hãy lưu mã đầy đủ Demo 3 dưới đây thành <code>CustomEventAndStreaming.java</code> rồi chạy thử:</p>

<pre><code class="language-java"><span class="tok-comment">// Lưu thành CustomEventAndStreaming.java (mã đầy đủ chạy được ngay)</span>
import jdk.jfr.Category;
import jdk.jfr.Description;
import jdk.jfr.Event;
import jdk.jfr.Label;
import jdk.jfr.Name;
import jdk.jfr.Recording;
import jdk.jfr.consumer.RecordingStream;

import java.nio.file.Path;
import java.time.Duration;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

class CustomEventAndStreaming {

    @Name("ctcache.Operation")
    @Label("CTCache Operation")
    @Category({"CTCache", "Storage"})
    @Description("Records a single CTCache command execution with hit status and payload size")
    static class CacheOpEvent extends Event {
        @Label("Command")
        String command;

        @Label("Key")
        String key;

        @Label("Cache Hit")
        boolean hit;

        @Label("Payload Bytes")
        int payloadBytes;
    }

    public static void main(String[] args) throws Exception {
        Path outFile = Path.of("custom-events.jfr");
        CountDownLatch seenSlow = new CountDownLatch(2);
        AtomicInteger streamedCount = new AtomicInteger();

        <span class="tok-comment">// 1. Đồng thời ghi ra tệp đĩa để đối chiếu bằng jfr print và jfr metadata</span>
        try (Recording rec = new Recording();
             RecordingStream stream = new RecordingStream()) {

            rec.enable(CacheOpEvent.class);
            rec.start();

            <span class="tok-comment">// 2. Đăng ký nhận sự kiện trực tiếp qua JEP 349 RecordingStream</span>
            stream.enable("ctcache.Operation").withStackTrace();
            stream.enable("jdk.CPULoad").withPeriod(Duration.ofSeconds(1));

            stream.onEvent("ctcache.Operation", event -&gt; {
                int n = streamedCount.incrementAndGet();
                long durMs = event.getDuration().toMillis();
                if (durMs &gt;= 15) {
                    System.out.printf("[LIVE STREAM ALERT] #%d %s key=%s hit=%s bytes=%d duration=%d ms%n",
                            n,
                            event.getString("command"),
                            event.getString("key"),
                            event.getBoolean("hit"),
                            event.getInt("payloadBytes"),
                            durMs);
                    seenSlow.countDown();
                }
            });

            stream.onEvent("jdk.CPULoad", event -&gt; {
                System.out.printf("[LIVE CPU] jvmUser=%.1f%% machineTotal=%.1f%%%n",
                        event.getFloat("jvmUser") * 100f,
                        event.getFloat("machineTotal") * 100f);
            });

            stream.startAsync();

            <span class="tok-comment">// 3. Phát 5 lệnh cache hit nhanh + 2 lệnh cache miss chậm (giả lập đọc DB)</span>
            for (int i = 1; i &lt;= 5; i++) {
                executeCommand("GET", "product:" + i, true, 512, 1);
            }
            executeCommand("GET", "report:monthly-2026", false, 32768, 28);
            executeCommand("SET", "session:cuong-ojt", false, 4096, 22);

            seenSlow.await();
            <span class="tok-comment">// Ghi nốt bản ghi xuống đĩa</span>
            rec.stop();
            rec.dump(outFile);
            stream.close();
        }

        System.out.println("Total custom events streamed: " + streamedCount.get());
        System.out.println("Wrote recording to: " + outFile);
    }

    static void executeCommand(String cmd, String key, boolean hit, int bytes, long sleepMs)
            throws InterruptedException {
        CacheOpEvent ev = new CacheOpEvent();
        ev.begin();
        try {
            Thread.sleep(sleepMs);
        } finally {
            ev.end();
            if (ev.shouldCommit()) { <span class="tok-comment">// Bỏ qua định dạng/gán trường nếu sự kiện đang tắt hoặc dưới ngưỡng!</span>
                ev.command = cmd;
                ev.key = key;
                ev.hit = hit;
                ev.payloadBytes = bytes;
                ev.commit();
            }
        }
    }
}</code></pre>

<pre><code class="language-bash">java CustomEventAndStreaming.java
jfr metadata --events ctcache.Operation custom-events.jfr
jfr print --events ctcache.Operation --stack-depth 4 custom-events.jfr</code></pre>

<div class="out">[LIVE STREAM ALERT] #6 GET key=report:monthly-2026 hit=false bytes=32768 duration=29 ms
[LIVE STREAM ALERT] #7 SET key=session:cuong-ojt hit=false bytes=4096 duration=31 ms
Total custom events streamed: 7
Wrote recording to: custom-events.jfr</div>

<p>Và xem <code>jfr metadata</code> cùng <code>jfr print</code> đọc lại từ tệp <code>custom-events.jfr</code> vừa ghi ra:</p>

<div class="out">=== jfr metadata --events ctcache.Operation ===
@Name("ctcache.Operation")
@Label("CTCache Operation")
@Category({"CTCache", "Storage"})
@Description("Records a single CTCache command execution with hit status and payload size")
class Operation extends jdk.jfr.Event {
  @Label("Start Time")
  @Timestamp("TICKS")
  long startTime;

  @Label("Duration")
  @Timespan("TICKS")
  long duration;
…
  @Label("Command")
  String command;

  @Label("Key")
  String key;

  @Label("Cache Hit")
  boolean hit;

  @Label("Payload Bytes")
  int payloadBytes;
}

=== jfr print --events ctcache.Operation --stack-depth 4 ===
…
ctcache.Operation {
  startTime = 13:06:45.070 (2026-12-02)
  duration = 29.7 ms
  command = "GET"
  key = "report:monthly-2026"
  hit = false
  payloadBytes = 32768
  eventThread = "main" (javaThreadId = 1)
  stackTrace = [
    CustomEventAndStreaming.executeCommand(String, String, boolean, int, long) line: 104
    CustomEventAndStreaming.main(String[]) line: 77
    jdk.internal.reflect.DirectMethodHandleAccessor.invoke(Object, Object[]) line: 103
    java.lang.reflect.Method.invoke(Object, Object[]) line: 580
  ]
}</div>

<p><strong>Bên trong JVM — vì sao <code>jdk.jfr.Event</code> gần như không tốn chi phí:</strong> ngay khi lớp kế thừa <code>Event</code> được nạp, JFR tự động biến đổi bytecode cho <code>begin()</code>, <code>end()</code>, <code>shouldCommit()</code> và <code>commit()</code>. Nếu sự kiện bị tắt trong <code>.jfc</code>, hàm <code>isEnabled()</code> / <code>shouldCommit()</code> rút gọn thành hằng <code>false</code> để trình biên dịch JIT C2 tối ưu xoá sạch nhánh đó! Luôn đặt mọi thao tác đắt tiền (như nối chuỗi) bên trong <code>if (ev.shouldCommit())</code> để sự kiện tắt hoặc dưới ngưỡng không cấp phát thêm đối tượng nào.</p>

<h3>5. Đọc bản ghi bằng JDK Mission Control (JMC): từ trang kết quả tự động tới Flame Graph</h3>
<p>Dòng lệnh <code>jfr</code> cực tiện khi SSH thẳng vào máy chủ, nhưng khi bạn tải một tệp ghi production 20 MB về máy tính cá nhân để đối chiếu trực quan gai CPU, lần dừng GC, các luồng và tranh chấp khoá trên cùng một dòng thời gian, công cụ chuẩn là <strong>JDK Mission Control (JMC)</strong>. Từ JDK 11 trở đi, JMC là ứng dụng desktop mã nguồn mở tải riêng (từ OpenJDK JMC / Adoptium / Oracle — không đóng gói chung trong JDK nên không mở giao diện đồ hoạ ở terminal soạn bài; thay vào đó dưới đây là đúng quy trình 5 bước đọc JMC và bảng ánh xạ từng tab về sự kiện JFR gốc mà bạn vừa tự chạy):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Automated Analysis Results</span><span class="lz-d">Mở tệp <code>.jfr</code>. JMC chạy hàng chục luật chẩn đoán tự động và chấm đèn đỏ / vàng / xanh (tỉ lệ dừng GC, tiến trình tranh CPU, cấp phát nặng, chặn monitor, virtual thread bị ghim).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Method Profiling &amp; Flame Graph</span><span class="lz-d">Mở Method Profiling (hoặc tab Flame Graph — biểu đồ ngọn lửa) dựng từ <code>jdk.ExecutionSample</code> để thấy ngay thanh ngang rộng của hàm gọi như <code>computeDigestHotPath()</code> dù hàm lá nằm trong thư viện JDK.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Memory / TLAB Allocations</span><span class="lz-d">Xem trang Memory để đọc <code>jdk.ObjectAllocationSample</code> theo lớp và stack trace nơi cấp phát, đối chiếu với trang Garbage Collections xem nhịp cấp phát khớp các gai dừng GC ra sao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lock Instances &amp; Threads</span><span class="lz-d">Kiểm tra Lock Instances cho <code>jdk.JavaMonitorEnter</code> (gom theo lớp và địa chỉ khoá), rồi mở trục thời gian Threads để nhìn làn xanh (đang chạy), đỏ (bị chặn khoá), vàng (ngủ/park).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Event Browser (Đừng bỏ qua!)</span><span class="lz-d">Mở Event Browser lọc riêng <code>jdk.ThreadPark</code> (bắt tranh chấp <code>ReentrantLock</code> / AQS), <code>jdk.VirtualThreadPinned</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a>), <code>SocketRead</code> chậm và sự kiện tự định nghĩa như <code>ctcache.Operation</code>.</span></div>
</div>

<p>Bảng tra nhanh ánh xạ từng trang đồ hoạ của JMC sang sự kiện JFR gốc và lệnh <code>jfr</code> tương đương trên terminal SSH:</p>

<table>
<thead><tr><th>Trang trong JMC</th><th>Sự kiện JFR bên dưới</th><th>Lệnh <code>jfr</code> CLI tương đương (qua SSH)</th></tr></thead>
<tbody>
<tr><td>Automated Analysis Results</td><td>Toàn bộ sự kiện (chấm điểm theo luật)</td><td><code>jfr summary file.jfr</code> + <code>jfr view all-views file.jfr</code></td></tr>
<tr><td>Method Profiling / Flame Graph</td><td><code>jdk.ExecutionSample</code>, <code>jdk.NativeMethodSample</code></td><td><code>jfr view hot-methods file.jfr</code></td></tr>
<tr><td>Memory / Allocations</td><td><code>jdk.ObjectAllocationSample</code>, <code>jdk.OldObjectSample</code></td><td><code>jfr view allocation-by-class</code> / <code>allocation-by-site</code> / <code>memory-leaks-by-site</code></td></tr>
<tr><td>Garbage Collections</td><td><code>jdk.GarbageCollection</code>, <code>jdk.GCPhasePause</code></td><td><code>jfr view gc-pauses file.jfr</code> / <code>gc</code></td></tr>
<tr><td>Lock Instances (<code>synchronized</code>)</td><td><code>jdk.JavaMonitorEnter</code>, <code>jdk.JavaMonitorWait</code></td><td><code>jfr view contention-by-site</code> / <code>contention-by-class</code></td></tr>
<tr><td>Event Browser → Khoá AQS / JUC</td><td><code>jdk.ThreadPark</code> (xem <code>parkedClass</code>)</td><td><code>jfr print --events jdk.ThreadPark file.jfr</code></td></tr>
<tr><td>Threads / Ghim Virtual Thread</td><td><code>jdk.VirtualThreadPinned</code>, <code>jdk.ThreadStart</code></td><td><code>jfr view pinned-threads file.jfr</code></td></tr>
<tr><td>Sự kiện ứng dụng tự định nghĩa</td><td>Lớp con <code>jdk.jfr.Event</code> có <code>@Name("...")</code></td><td><code>jfr print --events ctcache.Operation file.jfr</code></td></tr>
</tbody>
</table>

<h3>6. Chi phí thật khi bật liên tục và bẫy bảo mật rò bí mật trong tệp <code>.jfr</code></h3>
<p>Blog nào cũng lặp lại câu "JFR tốn dưới 1% chi phí". Thay vì tin suông, ta thử đo một tác vụ nhỏ trên chính máy mình! Demo 5 (<code>JfrOverheadMeasure.java</code>) chạy một vòng lặp <strong>một luồng</strong> không hề có I/O (15.000.000 lượt <code>HashMap.put</code> + tạo chuỗi mới + thỉnh thoảng <code>synchronized</code>, làm nóng JIT 3 lượt trước khi đo 5 lượt) trên ba tiến trình JVM đơn lẻ: tắt JFR, <code>settings=default</code> và <code>settings=profile</code> (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — mỗi cấu hình chỉ chạy 1 tiến trình JVM với tải 1 luồng, không phải đốt 100% CPU của cả 10 lõi):</p>

<pre><code class="language-bash">java JfrOverheadMeasure.java jfr-off
java -XX:StartFlightRecording=settings=default,disk=true,maxage=5m,maxsize=50m &#92;
     JfrOverheadMeasure.java jfr-default
java -XX:StartFlightRecording=settings=profile,disk=true,maxage=5m,maxsize=50m &#92;
     JfrOverheadMeasure.java jfr-profile</code></pre>

<div class="out">mode=jfr-off     | runs(ms)=476,481,481,482,485 | median=481 ms | avg=481.0 ms | sink=279682285
[0.209s][info][jfr,startup] Started recording 1.
[0.209s][info][jfr,startup] 
[0.209s][info][jfr,startup] Use jcmd 27833 JFR.dump name=1 filename=FILEPATH to copy recording data to file.
mode=jfr-default | runs(ms)=489,493,499,500,507 | median=499 ms | avg=497.6 ms | sink=279682285
[0.210s][info][jfr,startup] Started recording 1.
[0.210s][info][jfr,startup] 
[0.210s][info][jfr,startup] Use jcmd 27837 JFR.dump name=1 filename=FILEPATH to copy recording data to file.
mode=jfr-profile | runs(ms)=491,498,507,508,524 | median=507 ms | avg=505.6 ms | sink=279682285</div>

<p><strong>Đọc con số đó đúng tinh thần đo đạc ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>:</strong> trong một lần đo đơn lẻ trên vòng lặp cấp phát một luồng này, <code>jfr-default</code> chậm hơn <strong>+3,5%</strong> trung bình (481,0 ms → 497,6 ms; trung vị 481 → 499 ms) và <code>jfr-profile</code> chậm hơn <strong>+5,1%</strong> (481,0 ms → 505,6 ms; trung vị 481 → 507 ms). Cần giữ đầu lạnh: vì mỗi cấu hình chỉ chạy <em>một</em> tiến trình JVM duy nhất, mức chênh vài phần trăm này hoàn toàn có thể lẫn nhiễu giữa các lần khởi chạy (thứ tự biên dịch JIT, nhịp GC, lịch trình OS). Một <em>giả thuyết</em> hợp lý giải thích vì sao vòng lặp không I/O này cao hơn mức "thường dưới 1%" ghi trong <code>default.jfc</code> là mật độ sự kiện cấp phát/GC dày đặc hơn so với dịch vụ web thật vốn chờ DB/mạng — nhưng đây mới chỉ là giả thuyết chứ <em>chưa</em> được phép đo đơn lẻ này chứng minh! Muốn kết luận chắc chắn cho dịch vụ của bạn, hãy chạy lặp nhiều tiến trình JVM độc lập (hoặc dùng JMH) và đo trực tiếp trên tải thật. Ngược lại, nếu bạn tự ý bật các sự kiện không tiết lưu (như <code>ObjectAllocationInNewTLAB</code> cũ hoặc đặt <code>threshold=0ms</code> cho khoá/I/O) trên hệ thống tải cao, chi phí có thể tăng đáng kể — bắt buộc phải tự đo trước khi đưa lên production. Nguyên tắc an toàn: bật <code>default.jfc</code> 24/7, chỉ nâng lên <code>profile.jfc</code> khi đang điều tra ngắn hạn.</p>

<p><strong>Góc bảo mật &amp; kẻ xấu — tệp <code>.jfr</code> có thể làm lộ toàn bộ bí mật production!</strong> <strong>Nếu… thì sao?</strong> Một lập trình viên chụp tệp <code>prod.jfr</code> lúc sự cố rồi quăng thẳng lên Slack nhóm, gửi phiếu hỗ trợ nhà cung cấp hoặc đính lên GitHub issue. Mặc định, cả <code>default.jfc</code> lẫn <code>profile.jfc</code> đều ghi lại <code>jdk.InitialEnvironmentVariable</code> (mọi biến môi trường như <code>DATABASE_URL</code>, <code>AWS_SECRET_ACCESS_KEY</code>), <code>jdk.InitialSystemProperty</code> (mọi cờ <code>-D</code>), <code>jdk.JVMInformation</code> (dòng lệnh khởi động JVM) VÀ <strong><code>jdk.SystemProcess</code></strong> (dòng lệnh của các tiến trình đang chạy — trên Linux bao gồm cả trọn vẹn tham số <code>-D…</code> của chính JVM này và các tiến trình lân cận!). Vì thế, chỉ tẩy 3 sự kiện đầu rồi thấy sạch trên macOS hoàn toàn <em>không</em> chứng minh được là sạch trên production Linux. Hãy lưu Demo 4 thành <code>SecretLeakDemo.java</code> và chạy trọn quy trình tẩy + kiểm chứng:</p>

<pre><code class="language-java"><span class="tok-comment">// Lưu thành SecretLeakDemo.java (mã đầy đủ chạy được ngay)</span>
class SecretLeakDemo {
    public static void main(String[] args) throws Exception {
        String dbPass = System.getProperty("db.password", "(none)");
        String jwtKey = System.getProperty("jwt.signing.key", "(none)");
        System.out.println("App booted with masked secrets: db.password length="
                + dbPass.length() + ", jwt.signing.key length=" + jwtKey.length());
        Thread.sleep(200);
    }
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. Ứng dụng khởi động có truyền bí mật qua cờ -D và bật JFR</span>
java -Ddb.password=SuperSecret_Prod_2026 -Djwt.signing.key=hs256_prod_9f8a7b6c &#92;
     -XX:StartFlightRecording=filename=raw.jfr,settings=default &#92;
     SecretLeakDemo.java

<span class="tok-comment"># 2. Bất kỳ ai cầm tệp .jfr đều đọc trần mọi bí mật!</span>
jfr print --events jdk.InitialSystemProperty raw.jfr

<span class="tok-comment"># 3. Tẩy sạch CẢ BỐN loại sự kiện nhạy cảm trước khi chia sẻ bằng jfr scrub</span>
jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess &#92;
    raw.jfr clean.jfr

<span class="tok-comment"># 4. Luôn grep tìm chuỗi bí mật trong đầu ra jfr print của tệp đã tẩy</span>
jfr print clean.jfr | grep -E "SuperSecret_Prod_2026|hs256_prod_9f8a7b6c"</code></pre>

<div class="out">=== BEFORE SCRUB: secrets exposed in 04-raw.jfr ===
jdk.InitialSystemProperty {
  startTime = 13:06:46.612 (2026-12-02)
  key = "db.password"
  value = "SuperSecret_Prod_2026"
}
--
jdk.InitialSystemProperty {
  startTime = 13:06:46.612 (2026-12-02)
  key = "jwt.signing.key"
  value = "hs256_prod_9f8a7b6c"
}

=== Running jfr scrub (excluding 4 sensitive event types) ===
Scrubbed recording file written to:
/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-12-2-jfr-jmc/04-clean.jfr
scrub exit=0

=== AFTER SCRUB: verify counts and grep for secret values ===
InitialSystemProperty events in 04-clean.jfr: 0
JVMInformation events in 04-clean.jfr: 0
InitialEnvironmentVariable events in 04-clean.jfr: 0
SystemProcess events in 04-clean.jfr: 0
Secret grep matches in jfr print 04-clean.jfr: 0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gửi thẳng tệp <code>.jfr</code> thô lên Jira, Slack hoặc báo lỗi công khai mà quên tẩy đủ và kiểm lại.</strong> Tệp <code>.jfr</code> thô chứa biến môi trường, tham số dòng lệnh JVM, system property, dòng lệnh các tiến trình OS (<code>jdk.SystemProcess</code> — trên Linux lộ cả cờ <code>-D</code>!), đường dẫn tệp và tên máy chủ. Hãy đối xử với tệp <code>.jfr</code> thô nghiêm ngặt gần như heap dump: (1) khoá chặt quyền truy cập JMX / tài khoản hệ điều hành chạy <code>jcmd</code>; (2) tránh truyền mật khẩu bằng cờ <code>-D</code> trên dòng lệnh (nên đọc từ tệp bí mật gắn vào container hoặc Vault); (3) LUÔN chạy <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess</code> (cùng mọi sự kiện tự định nghĩa có dữ liệu cá nhân); và (4) dùng <code>grep</code> quét đầu ra <code>jfr print clean.jfr</code> tìm mật khẩu/tiền tố khoá trước khi đưa tệp ra ngoài môi trường production.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bật vòng đệm thường trực trong Docker / Kubernetes:</strong> các đội vận hành thường gắn <code>-XX:StartFlightRecording=name=continuous,settings=default,disk=true,maxage=1h,maxsize=250m</code> vào biến <code>JAVA_TOOL_OPTIONS</code>. Ổ đĩa luôn bị chặn trần ở 250 MB; khi cảnh báo nổ, kỹ sư trực sự cố chạy <code>jcmd 1 JFR.dump name=continuous maxage=15m filename=/tmp/inc.jfr</code> (hoặc <code>begin=-15m</code> — lưu ý <code>JFR.dump</code> trên JDK 21 dùng <code>maxage</code>/<code>begin</code>/<code>end</code>, không có tuỳ chọn <code>duration</code>) là rút được tối đa 15 phút quanh sự cố (ít hơn nếu trần 250 MB đã đẩy mảnh cũ ra trước, nên chọn hai trần cho khớp nhau).</li>
  <li><strong>Nền tảng Continuous Profiling (đo hồ sơ liên tục):</strong> các hệ thống quan sát hiện đại (Grafana Pyroscope, Datadog Continuous Profiler, Red Hat Cryostat — xem thêm <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>) tự động gom mảnh JFR mỗi phút để dựng Flame Graph theo lịch sử từng bản deploy, giúp so sánh trực tiếp "CPU và cấp phát trước bản v2.4 so với sau bản v2.4".</li>
  <li><strong>Chọn đúng công cụ chẩn đoán cho đúng triệu chứng:</strong> JFR là tấm X-quang toàn diện đầu tiên, nhưng không thay thế mọi công cụ còn lại trong Chương 12:</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gai CPU, bão cấp phát/GC, chờ khoá, I/O chậm → <strong>JFR + JMC</strong> (bài này)</div><div class="lz-nsub">Dòng thời gian thống nhất chi phí thấp gồm <code>ExecutionSample</code>, <code>ObjectAllocationSample</code>, <code>JavaMonitorEnter</code>, <code>ThreadPark</code>, GC và sự kiện nghiệp vụ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dịch vụ treo cứng, deadlock, CPU 100% ngay lúc này → <strong>Thread Dump</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Bài 12.3</a>)</div><div class="lz-nsub">Ảnh chụp tức thời trạng thái mọi luồng và đồ thị khoá qua <code>jcmd Thread.print</code> / <code>jstack</code>, chụp 3–5 lần cách nhau vài giây.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Rò rỉ bộ nhớ dần dần và <code>OutOfMemoryError</code> → <strong>Heap Histogram &amp; Heap Dump</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Bài 12.4</a>)</div><div class="lz-nsub"><code>OldObjectSample</code> của JFR cho manh mối rẻ tiền; khi cần đồ thị tham chiếu chính xác và kích thước giữ lại (cây dominator), phải chụp tệp <code>.hprof</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">So sánh hai cách cài đặt thuật toán ở máy dev → <strong>JMH</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>)</div><div class="lz-nsub">Đo vi mô chính xác đến nano giây <em>sau khi</em> JFR đã chỉ ra hàm nào thật sự nóng trên production (rồi tối ưu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">Bài 12.5</a>).</div></div></div>
</div>

<div class="note-ct"><strong>Nối về VPS của bạn &amp; dự án CTCache:</strong> khi bạn chạy API Spring Boot hoặc dự án cuối khoá <strong>CTCache</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">Lab 12.6</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-2-ctcache-lam-mau">Bài 14.2</a>) trong Docker trên một VPS nhỏ, bạn không cần cài agent APM nặng nề ngốn 300 MB RAM. Chỉ cần thêm <code>-XX:StartFlightRecording=name=ctcache,settings=default,disk=true,maxage=30m,maxsize=100m</code> kèm một sự kiện tự định nghĩa <code>ctcache.Operation</code> là bạn chẩn đoán được lệnh chậm, tranh chấp khoá LRU và nơi cấp phát rác ngay qua SSH bằng <code>jcmd</code> và <code>jfr view</code> — đồng thời có số đo trước/sau sắc nét để kể khi phỏng vấn!</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Fresher] "JDK Flight Recorder (JFR) là gì, và em ghi hồ sơ một dịch vụ Java đang chạy chậm trên production như thế nào mà không khởi động lại nó?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> JFR là bộ ghi sự kiện chi phí thấp tích hợp sẵn trong HotSpot, ghi mẫu CPU, cấp phát bộ nhớ, GC, chờ khoá, I/O và sự kiện tự định nghĩa ra tệp nhị phân <code>.jfr</code>. Trên tiến trình đang chạy mà không restart, em chạy <code>jcmd &lt;pid&gt; JFR.start name=diag settings=profile duration=60s filename=/tmp/diag.jfr</code> (hoặc <code>jcmd &lt;pid&gt; JFR.dump</code> nếu vòng đệm đã bật sẵn), rồi đọc bằng <code>jfr summary</code> / <code>jfr view</code> hoặc mở trong JDK Mission Control.</li>
      <li><em>Câu đào sâu "Vì sao":</em> "Vì sao đội production hay bật JFR chạy liên tục với <code>maxage</code> và <code>maxsize</code> thay vì đợi sự cố xảy ra mới bật?" → Vì nhiều sự cố gai độ trễ chỉ kéo dài 2–3 phút rồi tự hết trước khi kỹ sư kịp SSH vào máy; vòng đệm tròn giữ sẵn tối đa 30–60 phút gần nhất để xuất ngay mà vẫn khống chế dung lượng đĩa (trần nào đầy trước, <code>maxage</code> hay <code>maxsize</code>, thì trần đó quyết định).</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "em gắn remote debugger hoặc khởi động lại server thêm cờ profiler" — khởi động lại làm mất sạch hiện trường sự cố, còn profiler nặng có thể đánh sập pod đang quá tải.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "<code>settings=default</code> khác <code>settings=profile</code> ở đâu, và vì sao JDK 21 dùng <code>ObjectAllocationSample</code> thay vì ghi mọi lệnh <code>new</code>?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> <code>default.jfc</code> tối ưu cho chạy liên tục 24/7 trên production (chi phí thường dưới 1%): lấy mẫu <code>ExecutionSample</code> mỗi 20 ms, tiết lưu <code>ObjectAllocationSample</code> tối đa 150/s, ngưỡng khoá/I/O là 20 ms và <code>OldObjectSample</code> không chụp stack trace. <code>profile.jfc</code> tăng gấp đôi độ mịn (chu kỳ 10 ms, tiết lưu 300/s, ngưỡng khoá/I/O 10 ms, bật stack trace cho <code>OldObjectSample</code> và <code>Deoptimization</code>, bật thêm <code>JavaMonitorInflate</code>) với chi phí khoảng 2%. Ghi mọi lệnh <code>new</code> (hoặc thậm chí mọi lần nạp TLAB như <code>ObjectAllocationInNewTLAB</code> cũ) sẽ làm tràn bộ đệm và kéo chậm ứng dụng; <code>ObjectAllocationSample</code> giới hạn số sự kiện/giây nhưng đính kèm trọng số <code>weight</code> ước lượng tổng byte cấp phát nên vẫn chỉ ra đúng tỉ lệ thủ phạm với chi phí cố định nhỏ.</li>
      <li><em>Câu đào sâu "Vì sao":</em> "Vì sao bài đo vòng lặp cấp phát một luồng của ta với <code>default</code> lại ra +3,5% chứ không dưới 1%?" → Trước hết, mỗi cấu hình chỉ chạy đúng một tiến trình JVM nên mức chênh vài phần trăm có thể lẫn nhiễu biên dịch JIT, nhịp GC và lịch trình OS. Một giả thuyết hợp lý là vòng lặp không I/O phát sinh mật độ sự kiện cấp phát/GC dày đặc so với máy chủ web chờ DB/mạng, nhưng không được khẳng định đó là chân lý từ một lần chạy — muốn kết luận chi phí thật phải chạy lặp nhiều tiến trình JVM độc lập hoặc đo trên tải production thật.</li>
      <li><em>Lỗi hay gặp:</em> Hiểu nhầm <code>weight</code> trong <code>ObjectAllocationSample</code> là kích thước của một đối tượng đơn lẻ (trong demo của ta một mảng <code>byte[]</code> 16 KB có <code>weight = 376,6 kB</code> — đó là tổng byte ước lượng từ mẫu trước tới mẫu này).</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Vì sao JFR đủ rẻ để chạy trên production còn các profiler chèn mã (instrumenting profiler) kiểu cũ thì không?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Profiler chèn mã móc vào đầu và cuối từng lời gọi hàm, phá cản inlining của JIT và cộng chi phí trên mỗi lần gọi. JFR nằm ngay trong HotSpot: dùng lấy mẫu định kỳ cho hàm, lấy mẫu tiết lưu cho cấp phát, lọc ngưỡng thời lượng cho khoá/I/O, ghi vào bộ đệm riêng từng luồng (không tranh khoá toàn cục) rồi đẩy nền ra kho đĩa theo định dạng nhị phân có bể hằng số chống trùng lặp.</li>
      <li><em>Câu đào sâu "Vì sao":</em> "Câu lệnh <code>if (ev.shouldCommit())</code> bảo vệ hiệu năng trong sự kiện tự định nghĩa <code>jdk.jfr.Event</code> như thế nào?" → HotSpot tự biến đổi bytecode lớp con của <code>Event</code>; khi sự kiện bị tắt hoặc thời lượng dưới ngưỡng, <code>shouldCommit()</code> trả về <code>false</code> (và JIT C2 gấp hằng bỏ hẳn nhánh đó khi tắt), tránh nối chuỗi hay gán trường thừa trên đường chạy nóng.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng JFR ghi từng dòng log chữ JSON ra ổ đĩa mỗi khi có sự kiện.</li>
    </ul>
  </li>
  <li><strong>[3–4 năm] "Các luồng dịch vụ rõ ràng đang bị nghẽn dưới tải, nhưng <code>JavaMonitorEnter</code> trong JFR và trang Lock Instances của JMC lại gần như trống trơn. Nêu hai nguyên nhân và cách chẩn đoán."</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Thứ nhất, <code>JavaMonitorEnter</code> CHỈ ghi nhận monitor của từ khoá <code>synchronized</code>. Nếu tranh chấp nằm ở <code>ReentrantLock</code>, <code>ReadWriteLock</code>, <code>Semaphore</code> hay <code>BlockingQueue</code>, luồng sẽ chờ trong AQS qua <code>LockSupport.park()</code> và phát ra sự kiện <code>jdk.ThreadPark</code> — KHÔNG phát <code>JavaMonitorEnter</code>. Khi đọc <code>jdk.ThreadPark</code>, luôn đối chiếu <code>parkedClass</code> cùng stack trace để loại trừ các luồng pool đang rảnh chờ việc (như <code>LinkedBlockingQueue.take()</code> trên <code>…ConditionObject</code>) hay <code>CompletableFuture.get()</code>. Thứ hai, các sự kiện khoá đều có ngưỡng lọc thời lượng (20 ms ở <code>default</code>, 10 ms ở <code>profile</code>): hàng nghìn lượt chờ ngắn 2–5 ms mỗi giây đủ làm xếp hàng sập thông lượng mà không chạm ngưỡng nào. Cách xử lý: kiểm tra <code>jfr print --events jdk.ThreadPark</code>, tạo cấu hình hạ <code>locking-threshold</code> (vd xuống 1 ms bằng <code>jfr configure</code>) cho một đợt ghi ngắn, kết hợp chụp thread dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Bài 12.3</a>).</li>
      <li><em>Câu đào sâu "Vì sao":</em> "Vì sao một sự kiện <code>JavaMonitorEnter</code> duy nhất có thể báo <code>duration = 1,31 s</code> trong khi khối <code>synchronized</code> bên trong chỉ ngủ 35 ms?" → Do tính không công bằng (non-fair) của monitor JVM: một luồng thoát khoá rồi giành lại ngay ở vòng lặp tiếp theo trước khi luồng đang chờ kịp được đánh thức, làm nạn nhân bị bỏ đói qua hàng chục chu kỳ liên tiếp.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ nhìn trang Lock Instances thấy trống rồi kết luận "ứng dụng không bị tranh chấp khoá" — hoặc ngược lại, thấy số đếm <code>ThreadPark</code> cao liền đổ cho tranh chấp khoá mà không lọc luồng pool rảnh.</li>
    </ul>
  </li>
  <li><strong>[3–4 năm] "Khi nào bạn cần dùng thêm <code>async-profiler</code> bên cạnh JFR, và bước bảo mật bắt buộc nào phải làm trước khi chia sẻ tệp <code>.jfr</code>?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> JFR vượt trội làm hộp đen 24/7 gom chung GC, cấp phát, khoá, I/O và sự kiện nghiệp vụ. Tuy nhiên trên JDK 21, <code>ExecutionSample</code> của JFR không mở sâu khung ngăn xếp C/C++/JNI như <code>async-profiler</code> (dùng <code>perf_events</code> của Linux kết hợp bộ duyệt stack JVM cho cả CPU-time lẫn wall-clock flame graph; sang JDK 25 có thêm JEP 509 CPU-time profiling và JEP 518 cooperative sampling để thu hẹp khoảng cách này). Về bảo mật, tệp <code>.jfr</code> thô chứa sẵn <code>jdk.InitialEnvironmentVariable</code>, <code>jdk.InitialSystemProperty</code>, <code>jdk.JVMInformation</code> và <code>jdk.SystemProcess</code> (trên Linux ghi đầy đủ dòng lệnh tiến trình gồm cả cờ <code>-D</code> bí mật), nên bắt buộc phải chạy <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess</code> rồi <code>grep</code> kiểm tra đầu ra <code>jfr print</code> của tệp đã tẩy trước khi gửi ra khỏi hệ thống production.</li>
      <li><em>Câu đào sâu "Vì sao":</em> "Điều gì xảy ra với bản ghi JFR khi container bị giết bằng <code>SIGKILL</code> (exit 137) dù đã bật <code>dumponexit=true</code>?" → <code>dumponexit</code> không bao giờ kịp chạy khi nhận <code>SIGKILL</code>; muốn cứu các mảnh đã ghi xong sau cú sập, phải đặt <code>-XX:FlightRecorderOptions=repository=/var/jfr/repo</code> rồi chạy <code>jfr assemble /var/jfr/repo/&lt;thư-mục-con-ngày_giờ_pid&gt; recovered.jfr</code> trên đúng thư mục con theo tiến trình mà JFR tạo bên trong <code>repository</code>. Phần sự kiện còn nằm trong bộ đệm bộ nhớ sẽ mất và chunk đang ghi dở lúc sập có thể không đọc được.</li>
      <li><em>Lỗi hay gặp:</em> Gửi thẳng tệp <code>.jfr</code> chụp từ production lên Slack hoặc mục báo lỗi công khai — hoặc khi tẩy quên loại <code>jdk.SystemProcess</code> trên Linux.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Lưu mã Demo 1 ở trên thành <code>JfrThreeBottlenecks.java</code> trong thư mục làm việc của bạn rồi chạy hai lần: một lần với <code>-XX:StartFlightRecording=filename=def.jfr,settings=default,dumponexit=true</code> và một lần với <code>-XX:StartFlightRecording=filename=prof.jfr,settings=profile,dumponexit=true</code>. Chạy <code>jfr summary</code> trên cả hai tệp rồi so sánh số sự kiện <code>jdk.ExecutionSample</code>, <code>jdk.ObjectAllocationSample</code> và <code>jdk.ThreadPark</code>.</li>
  <li>Sửa bão cấp phát trong một bản sao của <code>JfrThreeBottlenecks.java</code> bằng cách đưa dòng <code>byte[] rawPayload = new byte[16 * 1024];</code> ra <em>ngoài</em> vòng <code>for (int i = 0; i &lt; requests; i++)</code> trong <code>buildPayloadGarbage(int requests)</code> để cả bản trước và bản sau chạy đúng 1.000.000 lượt giống hệt nhau. Ghi lại với <code>settings=profile</code> rồi dùng <code>jfr summary</code> và <code>jfr view allocation-by-site</code> đối chiếu với <code>prof.jfr</code>.</li>
  <li>Lưu mã Demo 3 ở trên thành <code>CustomEventAndStreaming.java</code>, thêm <code>import jdk.jfr.Threshold;</code> và chú thích <code>@Threshold("10 ms")</code> lên lớp <code>CacheOpEvent</code> rồi chạy lại <code>java CustomEventAndStreaming.java</code>: kiểm chứng bằng <code>jfr print --events ctcache.Operation custom-events.jfr</code> rằng 5 lệnh hit 1 ms không còn bị ghi vào tệp trong khi 2 lệnh miss chậm (28 ms và 22 ms) vẫn hiện đủ.</li>
  <li>Lưu mã Demo 4 ở trên thành <code>SecretLeakDemo.java</code> rồi chạy đủ ba lệnh và bước kiểm tra trên terminal:<br>
  <code>java -Dapi.token=test_secret_123 -XX:StartFlightRecording=filename=raw.jfr,settings=default SecretLeakDemo.java</code><br>
  <code>jfr print --events jdk.InitialSystemProperty raw.jfr</code> (xác nhận <code>test_secret_123</code> bị lộ trần)<br>
  <code>jfr scrub --exclude-events jdk.InitialEnvironmentVariable,jdk.InitialSystemProperty,jdk.JVMInformation,jdk.SystemProcess raw.jfr clean.jfr</code><br>
  Sau đó chạy <code>jfr print clean.jfr | grep test_secret_123</code> và xác nhận không còn dòng nào khớp.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) <code>prof.jfr</code> có số mẫu <code>ExecutionSample</code> và <code>ObjectAllocationSample</code> cao hơn rõ rệt (~gấp đôi) so với <code>def.jfr</code>; (2) dùng lại mảng 16 KB trên cùng 1.000.000 lượt làm số lần <code>jdk.YoungGarbageCollection</code> giảm mạnh (ví dụ từ 18 xuống 3 trên lần chạy kiểm chứng JDK 21) và <code>buildPayloadGarbage(int)</code> biến mất khỏi đầu bảng <code>allocation-by-site</code>; (3) <code>jfr print --events ctcache.Operation custom-events.jfr</code> chỉ còn đúng 2 sự kiện chậm sau khi gắn <code>@Threshold("10 ms")</code>; và (4) <code>jfr print clean.jfr | grep test_secret_123</code> trả về 0 kết quả khớp.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JDK Flight Recorder — JFR (Bộ ghi hành trình JVM)</span><span class="v">Bộ ghi sự kiện nhị phân chi phí thấp tích hợp sẵn trong HotSpot để theo dõi liên tục trên production (mở mã nguồn ở JDK 11 qua JEP 328).</span></div>
<div class="kv"><span class="k">JDK Mission Control — JMC (Bảng điều khiển phân tích JFR)</span><span class="v">Ứng dụng đồ hoạ tải riêng dùng để đọc tệp <code>.jfr</code> (chấm điểm tự động, Flame Graph, bộ nhớ, khoá, Event Browser).</span></div>
<div class="kv"><span class="k">Ring Buffer / Chunk (Vòng đệm tròn / Mảnh bản ghi)</span><span class="v">Kho lưu quay vòng bị chặn bởi <code>maxage</code> và <code>maxsize</code>; mỗi mảnh nhị phân tự mang metadata và bể hằng số chống trùng.</span></div>
<div class="kv"><span class="k"><code>default.jfc</code> vs <code>profile.jfc</code> (Mẫu cấu hình liên tục vs chuyên sâu)</span><span class="v">Hai mẫu có sẵn của JDK: <code>default</code> (&lt; 1% điển hình, lấy mẫu 20 ms, 150/s) cho production 24/7; <code>profile</code> (~2%, 10 ms, 300/s) cho điều tra ngắn hạn.</span></div>
<div class="kv"><span class="k"><code>jdk.ExecutionSample</code> (Mẫu thực thi phương thức)</span><span class="v">Sự kiện lấy mẫu định kỳ ngăn xếp của các luồng Java đang chạy (<code>STATE_RUNNABLE</code>) để tìm hàm nóng CPU.</span></div>
<div class="kv"><span class="k"><code>jdk.ObjectAllocationSample</code> (Mẫu cấp phát đối tượng tiết lưu)</span><span class="v">Sự kiện cấp phát giới hạn tần suất có trường trọng số byte <code>weight</code> và stack trace giúp chỉ mặt nơi tạo rác gây GC.</span></div>
<div class="kv"><span class="k"><code>JavaMonitorEnter</code> vs <code>ThreadPark</code> (Chờ monitor vs Đỗ luồng AQS)</span><span class="v"><code>JavaMonitorEnter</code> chỉ bắt khoá <code>synchronized</code>; tranh chấp trên <code>ReentrantLock</code> / AQS hiện ở <code>jdk.ThreadPark</code> (xem <code>parkedClass</code>).</span></div>
<div class="kv"><span class="k"><code>RecordingStream</code> &amp; <code>jfr scrub</code> (Luồng sự kiện sống &amp; Tẩy tệp JFR)</span><span class="v">API JEP 349 để đọc sự kiện JFR theo thời gian thực ngay trong tiến trình, và lệnh CLI xoá các loại sự kiện bạn kê sau <code>--exclude-events</code> trước khi chia sẻ tệp <code>.jfr</code>; chạy trần thì không xoá gì.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>JFR là hộp đen nhị phân tích hợp sẵn trong HotSpot: bộ đệm riêng từng luồng, bể hằng số chống trùng và kho đĩa quay vòng giúp bật an toàn 24/7 trên production với <code>settings=default,disk=true,maxage=...,maxsize=...</code>.</li>
  <li>Không bao giờ cần khởi động lại JVM đang gặp sự cố để đo: gắn trực tiếp bằng <code>jcmd &lt;pid&gt; JFR.start / JFR.check / JFR.dump / JFR.stop</code> (hoặc gọi MBean <code>DiagnosticCommand</code> trong container tối giản thiếu <code>jcmd</code>).</li>
  <li>Mọi phiên điều tra bằng CLI đều bắt đầu từ <code>jfr summary</code>, rồi mổ sâu <code>jdk.ExecutionSample</code> (hàm nóng CPU), <code>jdk.ObjectAllocationSample</code> (áp lực cấp phát qua trọng số <code>weight</code>), và CẢ <code>jdk.JavaMonitorEnter</code> (<code>synchronized</code>) lẫn <code>jdk.ThreadPark</code> (<code>ReentrantLock</code>/AQS).</li>
  <li>Kế thừa <code>jdk.jfr.Event</code> (luôn bọc bằng <code>shouldCommit()</code>) kết hợp <code>RecordingStream</code> (JEP 349) để gắn tên khoá cache, mã giao dịch hay tình trạng cache miss thẳng lên dòng thời gian JVM.</li>
  <li>Dùng JDK Mission Control đọc bản ghi lớn theo 5 bước (Automated Analysis → Method Profiling/Flame Graph → Memory → Locks → Event Browser), và phối hợp với thread dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>) cùng heap dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>).</li>
  <li>Tuyệt đối không gửi tệp <code>.jfr</code> thô ra ngoài môi trường production khi chưa chạy <code>jfr scrub</code> (loại <code>jdk.InitialEnvironmentVariable</code>, <code>jdk.InitialSystemProperty</code>, <code>jdk.JVMInformation</code> và <code>jdk.SystemProcess</code>) rồi <code>grep</code> kiểm tra đầu ra <code>jfr print</code> — các sự kiện property, biến môi trường và dòng lệnh tiến trình trên Linux có thể lộ trần mật khẩu và khoá ký.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu công cụ JDK 21 — jcmd</span><span class="lc-sub">Tài liệu chính thức về các lệnh chẩn đoán trực tiếp gồm JFR.start, JFR.check, JFR.dump, JFR.stop và JFR.configure.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu công cụ JDK 21 — dòng lệnh jfr</span><span class="lc-sub">Hướng dẫn đầy đủ các lệnh jfr summary, print, view, metadata, configure, scrub, assemble và disassemble.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Cẩm nang chẩn đoán production chính thức của Oracle về JFR, JMC, rò bộ nhớ, thread dump và treo ứng dụng.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JEP 328: Flight Recorder (OpenJDK 11)</span><span class="lc-sub">Mục tiêu kiến trúc, thiết kế chi phí thấp và mô hình bộ đệm sự kiện đưa JFR vào OpenJDK.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/349" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">JEP 349: JFR Event Streaming (OpenJDK 14)</span><span class="lc-sub">Đặc tả kiến trúc và API RecordingStream để đọc trực tiếp sự kiện JFR theo thời gian thực.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Thread dumps in practice: CPU at 100 %, a hung service and lock contention|||12.3 — Thread dump thực chiến: CPU 100 %, dịch vụ treo và tranh chấp khoá",
      slug: "jvc-12-3-thread-dump-cpu",
      type: "LESSON",
      isFreePreview: true,
      description: "Tái hiện ba sự cố (CPU 100 %, dịch vụ treo, tranh chấp khoá) và đọc nhiều thread dump bằng jcmd, jstack, top -H để tìm đúng dòng mã gây lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Production diagnostics</span>
<h2>One dump is a photo; three dumps are a film that tells you where the service is stuck</h2>
<p class="lead">Your Spring Boot service pins a core at 100 %, or stops answering while the CPU graph is flat, or gets slow only when many users arrive. In this lesson you reproduce all three on your own machine and learn to read the evidence before you restart anything.</p>
<div class="callout ok"><p>↪ Already covered: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">8.1</a> showed the six <code>Thread.State</code> values in a dump; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1</a> showed how the JVM prints <code>Found one Java-level deadlock</code>. The core idea: a deadlock is a cycle of threads each waiting for a lock another one holds. We do not repeat it; this lesson handles the incidents where that line does <em>not</em> appear. <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Debugging 8.1</a> (section 6) already taught taking a dump, taking 2–3 of them, and pairing <code>waiting to lock</code> with <code>locked</code>. What goes deeper here: <code>cpu=</code> and <code>nid</code> for a hot thread, hangs on I/O, and a tool that compares several dumps.</p></div>
<h3>1. What a thread dump is, and four ways to take one</h3>
<p>A <strong>thread dump</strong> is a text snapshot of every thread in a running JVM: its name, its state, and the chain of method calls it is in right now (the stack). Think of a security camera freezing one frame of a bank hall: you see who is at which counter and who is queueing, but not what happened a minute ago.</p>
<table><thead><tr><th>Command</th><th>When to use</th><th>Output goes to</th></tr></thead><tbody><tr><td><code>jcmd &lt;pid&gt; Thread.print -l</code></td><td>Default choice with a full JDK</td><td>Your terminal</td></tr><tr><td><code>jstack -l &lt;pid&gt;</code></td><td>Same information, older habit</td><td>Your terminal</td></tr><tr><td><code>kill -3 &lt;pid&gt;</code> (SIGQUIT)</td><td>No <code>jcmd</code> available, for example a JRE-only image</td><td>The JVM's own stdout (the app log); the app keeps running</td></tr><tr><td><code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json f.json</code></td><td>JDK 21+, when you also need virtual threads</td><td>A file</td></tr></tbody></table>
<p><code>pid</code> is the process id; <code>jcmd -l</code> lists the Java processes. <code>-l</code> adds the locks of <code>java.util.concurrent</code> (the "Locked ownable synchronizers" section). Here is what JDK 21.0.9 itself says:</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; help Thread.print
jcmd &lt;pid&gt; help Thread.dump_to_file</code></pre>
<div class="out">Syntax : Thread.print [options]
	-l : [optional] print java.util.concurrent locks (BOOLEAN, false)
	-e : [optional] print extended thread information (BOOLEAN, false)
Syntax : Thread.dump_to_file [options] &lt;filepath&gt;
	-format : [optional] Output format ("plain" or "json") (STRING, plain)</div>
<p><code>Thread.dump_to_file</code> in JDK 21 does <strong>not</strong> replace <code>Thread.print</code>. Use it to see the stacks of virtual threads; for CPU and locks keep using <code>Thread.print -l</code>. Here is one thread waiting for a lock, as <code>dump_to_file</code> (plain format) writes it: no <code>cpu=</code>, no <code>nid</code>, no thread state, no lock lines.</p>
<div class="out">#29 "req-1"
      java.base/jdk.internal.misc.Unsafe.park(Native Method)
      java.base/java.util.concurrent.locks.LockSupport.park(LockSupport.java:221)
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:788)
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:1024)
      java.base/java.util.concurrent.locks.ReentrantLock$Sync.lock(ReentrantLock.java:153)
      java.base/java.util.concurrent.locks.ReentrantLock.lock(ReentrantLock.java:322)</div>
<div class="callout warn"><p><strong>On Windows</strong> (most FPTU laptops): <code>jcmd -l</code> and <code>jcmd &lt;pid&gt; Thread.print -l</code> are the same commands. There is no <code>kill -3</code>; instead press <strong>Ctrl+Break</strong> in the console window where the program is running, and the dump is printed there. Save dumps from Command Prompt (<code>cmd</code>): Windows PowerShell 5.1 writes <code>&gt;</code> files as UTF-16, which the tool in section 7 cannot read. The <code>awk</code> and <code>for</code> lines in this lesson are bash.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You run jcmd</span><span class="lz-d">A second small JVM connects to the target through the local attach channel.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">JVM reaches a safepoint</span><span class="lz-d">Safepoint (a point where Java threads can be paused safely): HotSpot holds them briefly.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Walk every stack</span><span class="lz-d">For each thread it writes the header, state, frames and monitor lines.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Threads resume</span><span class="lz-d">Nothing is killed or changed. The more threads, the longer step 3.</span></div></div>
<h3>Try it step by step</h3>
<p>Save the program below as <code>01-ctcache-su-co.java</code> (a toy version of our cache server CTCache that can break three ways). It needs only JDK 21 and exits by itself.</p>
<pre><code class="language-java">import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;

// A tiny "CTCache" that breaks on purpose. Usage: java 01-ctcache-su-co.java cpu|hang|lock [seconds]
class CtcacheSuCo {
    static final Pattern KEY_RULE = Pattern.compile("(.*a){25}");
    static final Object STATS_LOCK = new Object();
    static final AtomicInteger done = new AtomicInteger();

    public static void main(String[] args) throws Exception {
        String mode = args.length &gt; 0 ? args[0] : "cpu";
        int seconds = args.length &gt; 1 ? Integer.parseInt(args[1]) : 30;
        System.out.println("pid " + ProcessHandle.current().pid() + ", mode " + mode);
        ThreadPoolExecutor pool = null;
        switch (mode) {
            case "cpu" -&gt; {
                start("idle-worker", CtcacheSuCo::idle);
                start("key-validator", CtcacheSuCo::validateForever);
            }
            case "hang" -&gt; pool = hang();
            case "lock" -&gt; {
                for (int i = 1; i &lt;= 6; i++) start("req-" + i, CtcacheSuCo::recordForever);
            }
            default -&gt; throw new IllegalArgumentException(mode);
        }
        Thread.sleep(seconds * 1000L);
        if (pool != null) {
            System.out.println("active=" + pool.getActiveCount() + " queued=" + pool.getQueue().size()
                    + " completed=" + pool.getCompletedTaskCount());
        }
        if (mode.equals("lock")) System.out.println("requests done in " + seconds + " s: " + done.get());
        System.exit(0);
    }</code></pre>
<p>The helpers (all threads are daemons, so <code>System.exit</code> ends everything):</p>
<pre><code class="language-java">    static void start(String name, Runnable body) {
        Thread t = new Thread(body, name);
        t.setDaemon(true);
        t.start();
    }

    static void idle() {
        try { Thread.sleep(Long.MAX_VALUE); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    // Scenario 1: a "harmless" key rule that backtracks exponentially on a key that almost matches
    static void validateForever() {
        String badKey = "a".repeat(24) + "!" + "a".repeat(24) + "!";
        while (true) validateKey(badKey);
    }

    static boolean validateKey(String key) {
        return KEY_RULE.matcher(key).matches();
    }

    // Scenario 2: every worker calls a downstream that accepts the connection and never answers
    static ThreadPoolExecutor hang() throws IOException {
        ServerSocket silent = new ServerSocket(18830, 50, InetAddress.getLoopbackAddress());
        List&lt;Socket&gt; kept = new ArrayList&lt;&gt;();
        start("silent-backend", () -&gt; {
            try { while (true) kept.add(silent.accept()); } catch (IOException ignored) { }
        });
        ThreadPoolExecutor pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(4, r -&gt; {
            Thread t = new Thread(r, "http-exec-" + done.incrementAndGet());
            t.setDaemon(true);
            return t;
        });
        for (int i = 0; i &lt; 20; i++) pool.execute(CtcacheSuCo::callBackend);
        return pool;
    }

    static void callBackend() {
        try (Socket s = new Socket(InetAddress.getLoopbackAddress(), 18830)) {
            s.getInputStream().read();                 // no setSoTimeout: may wait forever
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    // Scenario 3: one global lock, and slow work done while holding it
    static void recordForever() {
        while (true) recordHit();
    }

    static void recordHit() {
        synchronized (STATS_LOCK) {
            writeAuditLine();
        }
        done.incrementAndGet();
        pause(1);
    }

    static void writeAuditLine() {
        pause(20);                                     // stands for a slow disk or network write
    }

    static void pause(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}</code></pre>
<pre><code class="language-bash"># terminal 1
java 01-ctcache-su-co.java cpu 60
# terminal 2
jcmd -l
jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt</code></pre>
<p>With single-file launch, <code>jcmd -l</code> shows the main class as <code>com.sun.tools.javac.launcher.Main</code> followed by the file name, so look for the file name.</p>
<div class="out">52365 jdk.compiler/com.sun.tools.javac.launcher.Main 01-ctcache-su-co.java cpu 8</div>
<h3>2. Reading one thread block, line by line</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Name and number</div><div class="lz-nsub"><code>"req-1" #28</code>: the name you gave, and the JVM's serial number. Name your pools, or you get <code>pool-1-thread-3</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cpu= and elapsed=</div><div class="lz-nsub">CPU time this thread has used since it started, and how long it has existed.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tid= and nid=</div><div class="lz-nsub"><code>tid</code> is a JVM-internal address; <code>nid</code> is the operating system thread id (native id).</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">State</div><div class="lz-nsub">The <code>java.lang.Thread.State</code> line.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Frames</div><div class="lz-nsub">Top line is where it is now. Read downward to find the first frame of <em>your</em> code.</div></div></div></div>
<p>The lines that start with a dash tell the lock story. A <strong>monitor</strong> is the built-in lock of an object, the one <code>synchronized</code> uses. The number in angle brackets identifies the object.</p>
<table><thead><tr><th>Line</th><th>Meaning</th></tr></thead><tbody><tr><td><code>- locked &lt;0x…&gt;</code></td><td>This frame holds that monitor. Exception: the same block also says <code>waiting on</code> the same address.</td></tr><tr><td><code>- waiting to lock &lt;0x…&gt;</code></td><td>Blocked at the door of <code>synchronized</code>; state <code>BLOCKED</code>.</td></tr><tr><td><code>- waiting on &lt;0x…&gt;</code></td><td>Inside <code>Object.wait()</code>: it released the monitor and waits to be notified.</td></tr><tr><td><code>- parking to wait for &lt;0x…&gt; (a …)</code></td><td>Parked by <code>LockSupport</code>: <code>ReentrantLock</code>, queues, latches. Read the class name in brackets.</td></tr></tbody></table>
<p>The exception matters. A thread inside <code>Object.wait()</code> has released the monitor, yet its block can still print <code>- locked &lt;X&gt;</code> further down, at the frame that entered <code>synchronized</code>. The JVM's own <code>Finalizer</code> thread, from the container dump of section 4, shows it (some frames removed). If a block contains <code>waiting on &lt;X&gt;</code>, that thread is <strong>not</strong> the owner of X.</p>
<div class="out">"Finalizer" #10 [15] daemon prio=8 os_prio=0 cpu=0.16ms elapsed=4.04s tid=0x0000ffff9835bfe0 nid=15 in Object.wait()  [0x0000ffff712cb000]
   java.lang.Thread.State: WAITING (on object monitor)
	at java.lang.Object.wait0(java.base@21.0.13/Native Method)
	- waiting on &lt;0x000000008bb025f0&gt; (a java.lang.ref.NativeReferenceQueue$Lock)
	at java.lang.ref.NativeReferenceQueue.await(java.base@21.0.13/Unknown Source)
	at java.lang.ref.NativeReferenceQueue.remove(java.base@21.0.13/Unknown Source)
	- locked &lt;0x000000008bb025f0&gt; (a java.lang.ref.NativeReferenceQueue$Lock)
	at java.lang.ref.Finalizer$FinalizerThread.run(java.base@21.0.13/Unknown Source)</div>
<p>The last row hides a trap. Both threads below are <code>WAITING (parking)</code>. One is a healthy pool thread with nothing to do; the other is stuck behind a lock. Program <code>08-idle-vs-lock.java</code> creates both and prints their blocks:</p>
<pre><code class="language-java">var pool = Executors.newFixedThreadPool(1, r -&gt; new Thread(r, "idle-pool-1"));
pool.submit(() -&gt; { }).get();
var lock = new ReentrantLock();
lock.lock();
new Thread(() -&gt; { lock.lock(); lock.unlock(); }, "lock-waiter").start();</code></pre>
<div class="out">"idle-pool-1" #28 [41475] prio=5 os_prio=31 cpu=0.44ms elapsed=0.72s tid=0x000000754937f100 nid=41475 waiting on condition  [0x000000016ed26000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x00000070201ca5a8&gt; (a java.util.concurrent.locks.AbstractQueuedSynchronizer$ConditionObject)
…
	at java.util.concurrent.LinkedBlockingQueue.take(java.base@21.0.9/LinkedBlockingQueue.java:435)
	at java.util.concurrent.ThreadPoolExecutor.getTask(java.base@21.0.9/ThreadPoolExecutor.java:1070)</div>
<div class="out">"lock-waiter" #29 [41219] prio=5 os_prio=31 cpu=0.14ms elapsed=0.72s tid=0x000000754937f800 nid=41219 waiting on condition  [0x000000016ef32000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x00000070201ce3c0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at java.util.concurrent.locks.ReentrantLock.lock(java.base@21.0.9/ReentrantLock.java:322)
	at IdleVsLock.lambda$main$2(08-idle-vs-lock.java:12)</div>
<p>Why does the idle one look like that? Inside <code>ThreadPoolExecutor.getTask()</code> (file <code>ThreadPoolExecutor.java</code> of JDK 21), a worker with no work blocks on the queue:</p>
<pre><code class="language-java">            try {
                Runnable r = timed ?
                    workQueue.poll(keepAliveTime, TimeUnit.NANOSECONDS) :
                    workQueue.take();</code></pre>
<p>So <code>getTask</code> + <code>take</code>/<code>poll</code> in a stack means "free staff waiting at an empty counter". It is not the problem. <code>ReentrantLock.lock</code> above your own frame is.</p>
<h3>3. Triage: start from the CPU graph</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">CPU high</span><span class="lz-t">Find the hot thread</span><span class="lz-d">Map the OS thread to a block in the dump (section 4).</span></div><div class="lz-step"><span class="lz-k">CPU near zero, no answers</span><span class="lz-t">Find what everyone waits for</span><span class="lz-d">Many threads with the same top frames: socket read, connection pool, <code>Future.get</code> (section 5).</span></div><div class="lz-step"><span class="lz-k">CPU moderate, slow under load</span><span class="lz-t">Count waiters per lock</span><span class="lz-d">Group <code>waiting to lock</code> by address and find the owner (section 6).</span></div></div>
<p>Everyday picture: a restaurant with a complaint. Cooks running flat out is one problem; every cook standing still waiting for a supplier is another; ten cooks sharing one knife is a third. The dump tells you which kitchen you are in.</p>
<h3>4. Scenario 1 — CPU at 100 %</h3>
<p>Real situation: you add a rule that validates cache keys with a regular expression. Tests pass. One day a client sends a key that <em>almost</em> matches, and one core stays at 100 %. The cause is <strong>backtracking</strong> (the regex engine going back to try other ways of splitting the text). Measure it first with <code>00-regex-growth.java</code>:</p>
<pre><code class="language-java">class RegexGrowth {
    public static void main(String[] args) {
        var rule = java.util.regex.Pattern.compile("(.*a){25}");
        for (int n = 10; n &lt;= 18; n += 2) {
            String key = "a".repeat(n) + "!" + "a".repeat(n) + "!";
            long t = System.nanoTime();
            boolean ok = rule.matcher(key).matches();
            System.out.println("n=" + n + "  length=" + key.length() + "  matches=" + ok
                    + "  " + (System.nanoTime() - t) / 1_000_000 + " ms");
            System.out.flush();
        }
    }
}</code></pre>
<div class="out">n=10  length=22  matches=false  121 ms
n=12  length=26  matches=false  308 ms
n=14  length=30  matches=false  4666 ms</div>
<p>These are one run, measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours will differ. The program was cut off after 50 seconds, before <code>n=16</code> finished. Four more characters, from 26 to 30, turned 308 ms into 4666 ms. The ReDoS attack and a famous outage are told in <a href="/courses/spring-boot/learn?lessonSlug=sb-16-3-do-tai">Spring Boot 16.3</a>; here we focus on <em>finding</em> the thread.</p>
<p><strong>On Linux (your VPS, a container):</strong> <code>top -H</code> shows one row per thread. These lines come from a local <code>eclipse-temurin:21-jre</code> container running the <code>cpu</code> scenario:</p>
<pre><code class="language-bash">top -H -b -n 1 -p &lt;pid&gt;</code></pre>
<div class="out">Threads:  20 total,   1 running,  19 sleeping,   0 stopped,   0 zombie
    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
     27 root      20   0 5049020  91668  21220 R  99.9   1.1   0:06.18 key-val+
      7 root      20   0 5049020  91668  21220 S   0.0   1.1   0:00.00 java
      9 root      20   0 5049020  91668  21220 S   0.0   1.1   0:00.03 java</div>
<p>The <code>PID</code> column is now a <em>thread</em> id, and the name is the Java thread name, shortened. Thread 27 is burning a core. This image has no <code>jcmd</code>:</p>
<pre><code class="language-bash">java -version
which jcmd jstack || echo "(not found)"</code></pre>
<div class="out">openjdk version "21.0.13" 2026-10-20 LTS
(not found)</div>
<p>So send SIGQUIT and read the app log. Then match thread 27 with <code>nid</code>:</p>
<pre><code class="language-bash">kill -3 &lt;pid&gt;
grep -A6 '"key-validator"' app.log
printf '0x%x' &lt;thread-id&gt;</code></pre>
<div class="out">--- hot thread id: decimal=27 hex=0x1b
"key-validator" #21 [27] daemon prio=5 os_prio=0 cpu=6406.36ms elapsed=6.41s tid=0x0000ffffa43b1e10 nid=27 runnable  [0x0000ffff76467000]
   java.lang.Thread.State: RUNNABLE
	at java.util.regex.Pattern$Loop.match(java.base@21.0.13/Unknown Source)
	at java.util.regex.Pattern$GroupTail.match(java.base@21.0.13/Unknown Source)
	at java.util.regex.Pattern$BmpCharProperty.match(java.base@21.0.13/Unknown Source)</div>
<p>The same program on a JDK 17 container prints <code>nid</code> in <strong>hexadecimal</strong> (base 16):</p>
<div class="out">--- hot thread id: decimal=28 hex=0x1c
"key-validator" #15 daemon prio=5 os_prio=0 cpu=6393.88ms elapsed=6.39s tid=0x0000ffff8c3bc3d0 nid=0x1c runnable  [0x0000ffff375b7000]
   java.lang.Thread.State: RUNNABLE
	at java.util.regex.Pattern$CharPropertyGreedy.match(java.base@17.0.20.1/Pattern.java:4326)
	at java.util.regex.Pattern$GroupHead.match(java.base@17.0.20.1/Pattern.java:4816)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — always converting to hex.</strong> Most guides say "convert the id from <code>top</code> to hex and grep for <code>nid=0x…</code>". On the JDK 17.0.20.1 above that is right: thread 28 is <code>nid=0x1c</code>. On the JDK 21 above, <code>nid=27</code> is already decimal, so grepping <code>0x1b</code> finds nothing. Look at one <code>nid=</code> line of <em>your</em> JVM first. (The change is tracked as JDK-8268425.)</p></div>
<p>In a real container the JVM is often process 1. From the host you can run <code>docker kill --signal=QUIT &lt;name&gt;</code> and then <code>docker logs &lt;name&gt;</code>. Despite the word "kill", this signal only asks for a dump. Tried on the authoring machine:</p>
<div class="out">pid 1, mode cpu
Full thread dump OpenJDK 64-Bit Server VM (21.0.13+9-LTS mixed mode, sharing)
"key-validator" #21 [24] daemon prio=5 os_prio=0 cpu=4018.13ms elapsed=4.02s tid=0x0000ffff983923c0 nid=24 runnable  [0x0000ffff37ffc000]</div>
<p><strong>On macOS</strong> <code>top</code> has no <code>-H</code>. <code>ps -M &lt;pid&gt;</code> shows CPU per thread but no thread id to match with <code>nid</code>:</p>
<pre><code class="language-bash">ps -M &lt;pid&gt;</code></pre>
<div class="out">USER    PID   TT   %CPU STAT PRI     STIME     UTIME COMMAND
      48363        98.5 R    31T   0:00.01   0:13.06 </div>
<p>The portable way, on every OS: take two dumps a few seconds apart and compare <code>cpu=</code>.</p>
<div class="out">"key-validator" #29 [35331] daemon prio=5 os_prio=31 cpu=3788.47ms elapsed=3.81s tid=0x0000007636a4c000 nid=35331 runnable  [0x0000000170f7d000]
…
"key-validator" #29 [35331] daemon prio=5 os_prio=31 cpu=10033.16ms elapsed=10.08s tid=0x0000007636a4c000 nid=35331 runnable  [0x0000000170f7d000]
   java.lang.Thread.State: RUNNABLE</div>
<p>From about 3.8 s of age to 10.1 s, <code>cpu=</code> grew from 3788 ms to 10033 ms: almost all of the wall time. The top frames are <code>java.util.regex.Pattern$…</code>; scroll down to <code>CtcacheSuCo.validateKey</code> to find your line. Do not count on <code>interrupt()</code>: a running match does not stop to check it.</p>
<p><strong>The fix: drop the regex.</strong> <code>(.*a){25}</code> only says "the key ends in a and has at least 25 letters a", and a plain loop checks that in one pass. A length limit is only a secondary defence and is not enough here: a valid key needs at least 25 characters, and the measurement above already took 4666 ms at 30 characters. <code>13-key-rule-loop.java</code> compares the loop with a smaller version of the rule, then feeds it a 200,002-character bad key:</p>
<pre><code class="language-java">import java.util.Random;
import java.util.regex.Pattern;

class KeyRuleLoop {
    // same rule as (.*a){min}: ends with 'a' and holds at least min letters 'a' (keys have no line breaks)
    static boolean validateKey(String key, int min) {
        if (!key.endsWith("a")) return false;
        int count = 0;
        for (int i = 0; i &lt; key.length(); i++) {
            if (key.charAt(i) == 'a') count++;
        }
        return count &gt;= min;
    }

    public static void main(String[] args) {
        // compare with the regex using 5 instead of 25, so the regex stays fast enough to ask
        var small = Pattern.compile("(.*a){5}");
        var random = new Random(1);
        int same = 0;
        for (int i = 0; i &lt; 10_000; i++) {
            var sb = new StringBuilder();
            for (int j = random.nextInt(14); j &gt; 0; j--) sb.append(random.nextBoolean() ? 'a' : '!');
            String key = sb.toString();
            if (small.matcher(key).matches() == validateKey(key, 5)) same++;
        }
        System.out.println("same answer as (.*a){5}: " + same + "/10000");
        String bad = "a".repeat(100_000) + "!" + "a".repeat(100_000) + "!";
        long t = System.nanoTime();
        boolean ok = validateKey(bad, 25);
        System.out.println("length=" + bad.length() + "  matches=" + ok + "  "
                + (System.nanoTime() - t) / 1_000_000 + " ms");
    }
}</code></pre>
<div class="out">same answer as (.*a){5}: 10000/10000
length=200002  matches=false  0 ms</div>
<div class="callout warn"><p>If the hot rows are named <code>GC Thre…</code>, <code>G1 …</code> or <code>C2 CompilerThre…</code>, the CPU is not in your code. Garbage-collector threads running hot usually point to memory pressure: check GC logs (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>) and the heap (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>).</p></div>
<h3>5. Scenario 2 — the service hangs with an idle CPU</h3>
<p>Run <code>java 01-ctcache-su-co.java hang 60</code>. A pool of 4 workers receives 20 requests. Each calls a backend on port 18830 that accepts the connection and then says nothing, like a payment gateway that picked up the phone and stayed silent.</p>
<div class="out">"http-exec-1" #29 [41731] daemon prio=5 os_prio=31 cpu=1.13ms elapsed=3.81s tid=0x000000788740b800 nid=41731 runnable  [0x0000000172e4a000]
   java.lang.Thread.State: RUNNABLE
	at sun.nio.ch.SocketDispatcher.read0(java.base@21.0.9/Native Method)
	at sun.nio.ch.SocketDispatcher.read(java.base@21.0.9/SocketDispatcher.java:47)
	at sun.nio.ch.NioSocketImpl.tryRead(java.base@21.0.9/NioSocketImpl.java:256)
…
	at java.net.Socket$SocketInputStream.read(java.base@21.0.9/Socket.java:1099)
	at java.net.Socket$SocketInputStream.read(java.base@21.0.9/Socket.java:1093)
	at CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
	at java.util.concurrent.ThreadPoolExecutor.runWorker(java.base@21.0.9/ThreadPoolExecutor.java:1144)
	at java.util.concurrent.ThreadPoolExecutor$Worker.run(java.base@21.0.9/ThreadPoolExecutor.java:642)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "RUNNABLE means it is working".</strong> <code>http-exec-1</code> is <code>RUNNABLE</code>, yet it has used about 1 ms of CPU in its whole life. It is waiting for bytes inside a native <code>read0</code>. The JVM cannot see that the operating system put it to sleep. Judge by the top frame and by <code>cpu=</code>, not by the state word.</p></div>
<p>About six seconds later, the same four threads, still the same <code>cpu=</code>, only older:</p>
<div class="out">"http-exec-1" #29 [41731] daemon prio=5 os_prio=31 cpu=1.13ms elapsed=10.08s tid=0x000000788740b800 nid=41731 runnable  [0x0000000172e4a000]
"http-exec-2" #30 [41475] daemon prio=5 os_prio=31 cpu=1.04ms elapsed=10.08s tid=0x0000007888b38000 nid=41475 runnable  [0x0000000173056000]
"http-exec-3" #31 [36355] daemon prio=5 os_prio=31 cpu=1.70ms elapsed=10.08s tid=0x0000007888b38700 nid=36355 runnable  [0x0000000173262000]
"http-exec-4" #32 [36611] daemon prio=5 os_prio=31 cpu=0.93ms elapsed=10.08s tid=0x0000007888b38e00 nid=36611 runnable  [0x000000017346e000]</div>
<p>The dump shows only threads. The other 16 requests are objects in the pool's queue and appear nowhere in it. The program prints them from the pool itself when it ends (the line below is from a 14-second run):</p>
<div class="out">pid 48915, mode hang
active=4 queued=16 completed=0</div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">20 requests</span><span class="lz-v">Arrive at once.</span></div><div class="lz-layer"><span class="lz-k">Queue: 16</span><span class="lz-v">Invisible in the dump. Watch <code>getQueue().size()</code> as a metric.</span></div><div class="lz-layer"><span class="lz-k">4 workers</span><span class="lz-v">All inside <code>socket read</code>. Visible in the dump.</span></div><div class="lz-layer"><span class="lz-k">Silent backend</span><span class="lz-v">Never answers. No lock is involved, so no deadlock is reported.</span></div></div>
<p>The same shape appears with a database connection pool: every request thread parked while borrowing a connection (<a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1</a>). For the socket case, give every network call a time limit. <code>05-hang-fixed.java</code>:</p>
<pre><code class="language-java">import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;

class HangFixed {
    public static void main(String[] args) throws Exception {
        try (ServerSocket silent = new ServerSocket(18831, 50, InetAddress.getLoopbackAddress());
             Socket s = new Socket(InetAddress.getLoopbackAddress(), 18831)) {
            s.setSoTimeout(500);                       // read() gives up after 500 ms
            long t = System.nanoTime();
            try {
                s.getInputStream().read();
            } catch (SocketTimeoutException e) {
                System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()
                        + " after " + (System.nanoTime() - t) / 1_000_000 + " ms");
            }
        }
    }
}</code></pre>
<div class="out">SocketTimeoutException: Read timed out after 502 ms</div>
<p>What if you restart instead? The queue is lost, the threads come back, and the next silent period hangs them again. The timeout turns "forever" into an error you can log, count and retry.</p>
<h3>6. Scenario 3 — lock contention</h3>
<p><strong>Lock contention</strong> means many threads queue for the same lock. Nothing is broken: work still finishes, only one at a time. Run <code>java 01-ctcache-su-co.java lock 60</code>: six threads record hits, and a slow "audit write" sits inside <code>synchronized</code>.</p>
<div class="out">"req-1" #28 [41219] daemon prio=5 os_prio=31 cpu=2.03ms elapsed=6.92s tid=0x0000007b1d2c9500 nid=41219 waiting for monitor entry  [0x0000000170dba000]
   java.lang.Thread.State: BLOCKED (on object monitor)
	at CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
	- waiting to lock &lt;0x000000701fd338d8&gt; (a java.lang.Object)
	at CtcacheSuCo.recordForever(01-ctcache-su-co.java:89)</div>
<div class="out">"req-2" #29 [33795] daemon prio=5 os_prio=31 cpu=2.09ms elapsed=6.92s tid=0x0000007b1d2c9c00 nid=33795 waiting on condition  [0x0000000170fc6000]
   java.lang.Thread.State: TIMED_WAITING (sleeping)
	at java.lang.Thread.sleep0(java.base@21.0.9/Native Method)
	at java.lang.Thread.sleep(java.base@21.0.9/Thread.java:509)
	at CtcacheSuCo.pause(01-ctcache-su-co.java:105)
	at CtcacheSuCo.writeAuditLine(01-ctcache-su-co.java:101)
	at CtcacheSuCo.recordHit(01-ctcache-su-co.java:94)
	- locked &lt;0x000000701fd338d8&gt; (a java.lang.Object)
	at CtcacheSuCo.recordForever(01-ctcache-su-co.java:89)</div>
<p>Read it as a pair: <code>req-1</code> is <code>waiting to lock &lt;0x000000701fd338d8&gt;</code>; <code>req-2</code> has <code>locked</code> the same address and is sleeping inside <code>writeAuditLine</code>. The owner may be <code>TIMED_WAITING</code>, <code>RUNNABLE</code> or anything else, so search for <code>locked &lt;address&gt;</code>, not for a state. Skip any block that also says <code>waiting on</code> that address (section 2): it released the lock.</p>
<p>The fix is to shrink the critical section (the code that runs while holding the lock) until only work on shared data is inside, as in <code>06-lock-fixed.java</code>. The lock there stands for the protection of shared data (imagine several fields that must change together). <code>done</code> is an <code>AtomicInteger</code>, safe without any lock, and the original program already updated it outside the lock; if the counter were all you had, you would delete the <code>synchronized</code> block altogether.</p>
<pre><code class="language-java">    static void recordHit() {
        writeAuditLine();                              // slow work OUTSIDE the lock
        synchronized (STATS_LOCK) {
            done.incrementAndGet();                    // stands for shared data; an AtomicInteger alone needs no lock
        }
        pause(1);
    }</code></pre>
<pre><code class="language-bash">java 01-ctcache-su-co.java lock 10
java 06-lock-fixed.java lock 10</code></pre>
<div class="out">pid 52051, mode lock
requests done in 10 s: 370</div>
<div class="out">pid 52086, mode lock
requests done in 10 s: 2199</div>
<p>One run each on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours will differ. Moving the write out is only safe if the write itself does not need that lock; a real audit file would need its own queue and a single writer thread.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one dump with BLOCKED threads is called a deadlock.</strong> Five blocked threads prove there is a queue; by themselves they do not prove a cycle. In a deadlock the same threads stay stuck forever. Here the owner changes between dumps, so the line moves.</p></div>
<p><strong>Who owns a <code>ReentrantLock</code>?</strong> There is no <code>- locked</code> line for it, in any thread. Take the dump with <code>-l</code>, then work in two steps. In <code>12-juc-owner.java</code>, thread <code>report-job</code> takes the lock and sleeps, and <code>req-1</code> asks for it:</p>
<pre><code class="language-java">import java.util.concurrent.locks.ReentrantLock;

class JucOwner {
    public static void main(String[] args) throws Exception {
        var lock = new ReentrantLock();
        start("report-job", () -&gt; {
            lock.lock();                               // takes the lock, then does slow work
            try { sleep(); } finally { lock.unlock(); }
        });
        Thread.sleep(200);
        start("req-1", () -&gt; { lock.lock(); lock.unlock(); });
        System.out.println("pid " + ProcessHandle.current().pid());
        System.out.flush();
        sleep();
    }

    static void start(String name, Runnable body) {
        var t = new Thread(body, name);
        t.setDaemon(true);
        t.start();
    }

    static void sleep() {
        try { Thread.sleep(20_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}</code></pre>
<pre><code class="language-bash">java 12-juc-owner.java
# another terminal
jcmd &lt;pid&gt; Thread.print -l &gt; juc.txt</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the waiter</span><span class="lz-d">Find <code>parking to wait for &lt;X&gt;</code> and copy the address X.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Search for X again</span><span class="lz-d">The thread listing <code>&lt;X&gt;</code> under "Locked ownable synchronizers" is the owner.</span></div></div>
<div class="out">"req-1" #29 [26127] daemon prio=5 os_prio=31 cpu=0.10ms elapsed=3.69s tid=0x000000762936b100 nid=26127 waiting on condition  [0x000000016fc36000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x0000007020133710&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)</div>
<div class="out">"report-job" #28 [35075] daemon prio=5 os_prio=31 cpu=0.07ms elapsed=3.90s tid=0x000000762936aa00 nid=35075 waiting on condition  [0x0000000170ea2000]
   java.lang.Thread.State: TIMED_WAITING (sleeping)
…
   Locked ownable synchronizers:
	- &lt;0x0000007020133710&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)</div>
<p>Both blocks show <code>0x0000007020133710</code>: <code>req-1</code> waits for it, <code>report-job</code> owns it. Without <code>-l</code> the second section is not printed. A <code>ReentrantReadWriteLock</code> read lock has no single owner and is not listed this way.</p>
<h3>7. Take several dumps, then let a program compare them</h3>
<p>Take at least three, a few seconds apart, while the problem is happening:</p>
<pre><code class="language-bash">PID=$(jcmd -l | awk '/01-ctcache/ {print $1}')
for i in 1 2 3; do
  jcmd $PID Thread.print -l &gt; dump$i.txt
  sleep 3
done</code></pre>
<p>On Windows there is no need for the loop: run <code>jcmd -l</code>, then run the next commands one at a time, a few seconds apart.</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt
jcmd &lt;pid&gt; Thread.print -l &gt; dump2.txt
jcmd &lt;pid&gt; Thread.print -l &gt; dump3.txt</code></pre>
<table><thead><tr><th>Across the dumps you see</th><th>Likely meaning</th></tr></thead><tbody><tr><td>Same thread, same frames, <code>cpu=</code> climbing fast</td><td>Busy loop or runaway computation</td></tr><tr><td>Same thread, same frames, <code>cpu=</code> flat</td><td>Stuck waiting: I/O, pool, <code>Future</code>, lock</td></tr><tr><td>Same lock address, different owners</td><td>Contention</td></tr><tr><td>Frames keep changing</td><td>The thread is making progress</td></tr></tbody></table>
<p>Reading hundreds of threads by eye is slow. <code>04-phan-tich-dump.java</code> parses several dumps: CPU delta per application thread, then waiters and owner per lock. The argument <code>CtcacheSuCo</code> is the prefix of "your" frames; in a real project use your root package, such as <code>com.cuong.shop</code>.</p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Reads several thread dumps of the SAME process. Usage: java 04-phan-tich-dump.java MyPackagePrefix dump1 dump2 ...
class DumpAnalyzer {
    record ThreadInfo(String name, double cpuMs, String state, String myFrame, String waitsFor, String holds) { }

    static final Pattern HEADER = Pattern.compile("^&#92;"([^&#92;"]+)&#92;".*? cpu=([0-9.]+)ms");
    static final Pattern ADDRESS = Pattern.compile("&lt;(0x[0-9a-f]+)&gt;");

    public static void main(String[] args) throws IOException {
        String mine = args[0];
        List&lt;Map&lt;String, ThreadInfo&gt;&gt; dumps = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt; args.length; i++) dumps.add(parse(Files.readString(Path.of(args[i])), mine));

        Map&lt;String, ThreadInfo&gt; first = dumps.get(0), last = dumps.get(dumps.size() - 1);
        System.out.println("CPU used between the first and the last dump, application threads only:");
        last.values().stream()
                .filter(t -&gt; first.containsKey(t.name()) &amp;&amp; !t.myFrame().equals("-"))
                .sorted((a, b) -&gt; Double.compare(b.cpuMs() - first.get(b.name()).cpuMs(),
                        a.cpuMs() - first.get(a.name()).cpuMs()))
                .forEach(t -&gt; System.out.printf("  %-14s +%8.1f ms  %-13s %s%n", t.name(),
                        t.cpuMs() - first.get(t.name()).cpuMs(), t.state(), t.myFrame()));

        for (int i = 0; i &lt; dumps.size(); i++) {
            Map&lt;String, Integer&gt; waiters = new LinkedHashMap&lt;&gt;();
            for (ThreadInfo t : dumps.get(i).values())
                if (!t.waitsFor().equals("-")) waiters.merge(t.waitsFor(), 1, Integer::sum);
            for (var e : waiters.entrySet()) {
                String owner = dumps.get(i).values().stream().filter(t -&gt; t.holds().contains(e.getKey()))
                        .map(ThreadInfo::name).findFirst().orElse("(nobody shown)");
                System.out.println("dump " + (i + 1) + ": " + e.getValue() + " thread(s) waiting to lock "
                        + e.getKey() + ", held by " + owner);
            }
        }
    }

    static Map&lt;String, ThreadInfo&gt; parse(String text, String mine) {
        Map&lt;String, ThreadInfo&gt; out = new LinkedHashMap&lt;&gt;();
        for (String block : text.split("(?&gt;&#92;&#92;R)(?&gt;&#92;&#92;R)")) {
            Matcher h = HEADER.matcher(block);
            if (!h.find()) continue;
            String state = "-", frame = "-", waits = "-", holds = "";
            for (String line : block.split("&#92;&#92;R")) {
                String s = line.strip();
                if (s.startsWith("java.lang.Thread.State: ")) state = s.split(" ")[1];
                if (frame.equals("-") &amp;&amp; s.startsWith("at " + mine)) frame = s.substring(3);
                Matcher a = ADDRESS.matcher(s);
                if (s.startsWith("- waiting to lock") &amp;&amp; a.find()) waits = a.group(1);
                else if (s.startsWith("- locked") &amp;&amp; a.find()) holds += a.group(1) + " ";
            }
            out.put(h.group(1), new ThreadInfo(h.group(1), Double.parseDouble(h.group(2)), state, frame, waits, holds));
        }
        return out;
    }
}</code></pre>
<pre><code class="language-bash">java 04-phan-tich-dump.java CtcacheSuCo 02-cpu-dump1.txt 02-cpu-dump2.txt 02-cpu-dump3.txt</code></pre>
<div class="out">CPU used between the first and the last dump, application threads only:
  key-validator  +  6244.7 ms  RUNNABLE      CtcacheSuCo.validateKey(01-ctcache-su-co.java:60)
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
  idle-worker    +     0.0 ms  TIMED_WAITING CtcacheSuCo.idle(01-ctcache-su-co.java:50)</div>
<p>The author renamed the three files of each scenario (<code>02-cpu-dump1.txt</code> and so on). Yours are the ones you just made: use <code>dump1.txt dump2.txt dump3.txt</code>.</p>
<p>The tool splits blocks with <code>(?&gt;&#92;R)(?&gt;&#92;R)</code>, so it also reads files with Windows line endings (CRLF). <code>&#92;R</code> means "any line break"; the atomic group <code>(?&gt;…)</code> stops one CRLF from being counted as two breaks.</p>
<p>The same command on the <code>hang</code> and <code>lock</code> dumps:</p>
<div class="out">CPU used between the first and the last dump, application threads only:
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
  silent-backend +     0.0 ms  RUNNABLE      CtcacheSuCo.lambda$hang$0(01-ctcache-su-co.java:68)
  http-exec-1    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-2    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-3    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-4    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)</div>
<div class="out">CPU used between the first and the last dump, application threads only:
  req-3          +     3.3 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-6          +     3.2 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-5          +     3.2 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-4          +     3.1 ms  TIMED_WAITING CtcacheSuCo.pause(01-ctcache-su-co.java:105)
  req-1          +     1.7 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-2          +     1.7 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
dump 1: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-6
dump 2: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-2
dump 3: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-4</div>
<p>Three incidents, three fingerprints: one thread with seconds of CPU; four workers with zero growth in the same frame; one address whose owner went <code>req-6</code>, <code>req-2</code>, <code>req-4</code>. The tool is a learning aid: it ignores <code>parking to wait for</code>, and it does not exclude a <code>locked</code> line whose thread is <code>waiting on</code> the same address, so extend it before relying on it.</p>
<h3>8. Under the hood, virtual threads, and the Node.js view</h3>
<p>The <code>cpu=</code> value is the per-thread CPU time that HotSpot asks the operating system for; Java code can read it with <code>ThreadMXBean.getThreadCpuTime</code>. The <code>nid</code> is the id of the underlying OS thread, which is why <code>top -H</code> on Linux can point at it. Addresses such as <code>0x000000701fd338d8</code> are only meaningful inside one process run; never compare them between two restarts.</p>
<p><strong>Virtual threads</strong> (lightweight threads managed by the JVM) that are parked are not listed by <code>Thread.print</code>; use <code>Thread.dump_to_file</code> to see their stacks, and keep <code>Thread.print -l</code> for CPU and locks (section 1). Details in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>. When you need history rather than a snapshot ("which method was hot ten minutes ago?"), use JFR from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a>.</p>
<p><strong>Compared with Node.js:</strong> in Express your JavaScript runs on one main thread, so a catastrophic regex stops <em>every</em> request, and there is a single stack to inspect (a CPU profile). In the Java server it burns one thread; the others keep serving until bad requests occupy all workers. That is slower to notice, and the reason to watch per-thread CPU.</p>
<div class="callout danger"><p>A dump contains thread names and your class and method names. Spring Boot can also serve it over HTTP at <code>/actuator/threaddump</code>: never expose that endpoint publicly. An attacker who can read it learns your internal structure and which code paths and downstream calls threads are stuck in.</p></div>
<h3>At work: how teams do it</h3>
<ul><li><strong>Runbook rule:</strong> collect three dumps plus <code>top -H</code> <em>before</em> restarting, then attach them to the incident ticket.</li><li><strong>Name every thread:</strong> pass a <code>ThreadFactory</code> (or a thread name prefix in Spring executors). Code review rejects anonymous pools.</li><li><strong>Every remote call has a time limit:</strong> connect and read, for HTTP clients, JDBC and Redis alike.</li><li><strong>Review inside locks:</strong> no network, no disk, no logging that can block, inside <code>synchronized</code>.</li><li><strong>Images:</strong> decide in advance whether production has <code>jcmd</code> (JDK image) or relies on SIGQUIT (JRE image), and test it once.</li><li><strong>Permissions:</strong> run <code>jcmd</code> as the same user as the Java process, for example <code>docker exec &lt;name&gt; jcmd 1 Thread.print</code>.</li></ul>
<div class="note-ct">Put it into CTCache: name the acceptor and worker threads <code>ctcache-accept</code> and <code>ctcache-worker-N</code>, set a read timeout on client sockets, and add a script that collects three dumps.</div>
<h3>The interviewer will ask</h3>
<h4>[Fresher] How do you get a thread dump, and what is in it?</h4><p><strong>Model answer:</strong> <code>jcmd &lt;pid&gt; Thread.print</code>, <code>jstack</code> or SIGQUIT; per thread: name, state, stack, lock lines.<br><strong>Follow-up "why":</strong> Why is SIGQUIT safe? The JVM handles it by printing, then keeps running.<br><strong>Common mistake:</strong> Confusing it with a heap dump (a copy of the objects in memory).</p>
<h4>[1–2 years] CPU is at 100 %. Walk me through it.</h4><p><strong>Model answer:</strong> <code>top</code> to confirm it is Java, <code>top -H -p</code> for the hot thread, a dump, match <code>nid</code>, repeat to confirm.<br><strong>Follow-up "why":</strong> Why repeat? One snapshot can catch a thread passing through an innocent method.<br><strong>Common mistake:</strong> Reciting "convert to hex" without checking the format of this JDK.</p>
<h4>[1–2 years] Requests time out but CPU is idle and there is no deadlock line. Why?</h4><p><strong>Model answer:</strong> Workers are all waiting on something outside any lock cycle: a socket without a timeout, an exhausted connection pool, a <code>Future.get</code>.<br><strong>Follow-up "why":</strong> Why can the socket reader show <code>RUNNABLE</code>? The JVM state does not reflect blocking inside native I/O.<br><strong>Common mistake:</strong> Filtering the dump for <code>BLOCKED</code> only.</p>
<h4>[3–4 years] 200 threads are BLOCKED on one address. How do you decide what to change?</h4><p><strong>Model answer:</strong> Find the owner in several dumps, see what it does while holding the lock, move slow work out, then split the lock or use a concurrent structure, and measure again.<br><strong>Follow-up "why":</strong> Why not simply use more threads? The lock lets one through at a time, so more threads only lengthen the queue.<br><strong>Common mistake:</strong> Swapping <code>synchronized</code> for <code>ReentrantLock</code> and expecting it to be faster.</p>
<h4>[3–4 years] The container has only a JRE and the service runs on virtual threads. What evidence can you still get?</h4><p><strong>Model answer:</strong> SIGQUIT gives platform threads. Parked virtual threads need <code>Thread.dump_to_file</code> or an equivalent exposed in advance, and JFR can be started with a JVM flag. <code>dump_to_file</code> gives stacks only: no <code>cpu=</code>, state or locks.<br><strong>Follow-up "why":</strong> Why prepare before the incident? Because you cannot add tooling to a dying process without changing the evidence.<br><strong>Common mistake:</strong> Assuming an empty-looking dump means an idle service.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Scenario: your SWP391 demo server "freezes" and you have 15 minutes before the review. Rehearse now.</p><ol><li>Run <code>java 01-ctcache-su-co.java cpu 60</code>, take two dumps 5 s apart, and compute how much <code>cpu=</code> grew for <code>key-validator</code>.</li><li>Run it with <code>hang</code>. Find the line of your code where all four workers stand. Explain why the other 16 requests are missing from the dump.</li><li>Run it with <code>lock</code>, take three dumps, and feed them to <code>04-phan-tich-dump.java</code>.</li><li>Create <code>06-lock-fixed.java</code> as a copy of the program with <code>recordHit</code> replaced by the version in section 6; run both with <code>lock 10</code> and compare.</li><li>On Windows: get the pid with <code>jcmd -l</code> and save each dump from Command Prompt with <code>jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt</code>.</li></ol><p><strong>Done when:</strong> you have the analyzer output naming one lock address and its owner in each of three dumps, and a larger "requests done" number for the fixed version on your machine.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">thread dump</span><span class="v">A text snapshot of all threads and their stacks.</span></div><div class="kv"><span class="k">nid</span><span class="v">The OS thread id; hex or decimal depending on the JDK.</span></div><div class="kv"><span class="k">monitor</span><span class="v">The lock used by <code>synchronized</code>.</span></div><div class="kv"><span class="k">lock contention</span><span class="v">Many threads queueing for one lock.</span></div><div class="kv"><span class="k">safepoint</span><span class="v">A point where HotSpot can safely pause Java threads.</span></div><div class="kv"><span class="k">SIGQUIT</span><span class="v">Signal 3; the JVM answers by printing a dump.</span></div><div class="kv"><span class="k">backtracking</span><span class="v">A regex engine retrying other ways to match.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Collect evidence before restarting: three dumps a few seconds apart.</li><li>High CPU: <code>top -H</code> to <code>nid</code>, or compare <code>cpu=</code> between dumps.</li><li><code>RUNNABLE</code> does not prove work is happening, and <code>WAITING</code> does not prove a problem.</li><li>A hang with an idle CPU usually means everyone waits on something without a time limit.</li><li>Contention: group by lock address, find the owner, shorten what it does inside.</li><li>Queued tasks never appear in a dump; measure the queue separately.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">jcmd command (JDK 21)</span><span class="lc-sub">Official reference for Thread.print and the other diagnostic commands.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstack.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">jstack command (JDK 21)</span><span class="lc-sub">Options of jstack.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Guide (JDK 21)</span><span class="lc-sub">Oracle's guide to hangs, loops and diagnostic tools.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.management/java/lang/management/ThreadMXBean.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ThreadMXBean (Javadoc)</span><span class="lc-sub">Read thread CPU time and lock information from Java code.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Chẩn đoán production</span>
<h2>Một dump là một tấm ảnh; ba dump là một đoạn phim chỉ ra dịch vụ kẹt ở đâu</h2>
<p class="lead">Dịch vụ Spring Boot của bạn ăn 100 % một lõi, hoặc ngừng trả lời trong khi biểu đồ CPU phẳng lì, hoặc chỉ chậm khi đông người dùng. Bài này cho bạn tái hiện cả ba trên máy mình và đọc được chứng cứ TRƯỚC khi khởi động lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">bài 8.1</a> (sáu giá trị <code>Thread.State</code> trong dump), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">bài 10.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">bài HĐH 6.1</a> (JVM in <code>Found one Java-level deadlock</code>). Ý cốt lõi: deadlock (khoá chết) là một vòng luồng, mỗi luồng chờ khoá luồng kia đang giữ. Không giảng lại; bài này lo các sự cố mà dòng đó <em>không</em> xuất hiện. <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Bài Debug 8.1</a> (mục 6) đã dạy chụp thread dump, lấy 2–3 bản và ghép <code>waiting to lock</code> với <code>locked</code>. Phần đi sâu ở đây: <code>cpu=</code> và <code>nid</code> để tìm luồng nóng, treo do I/O, và công cụ so nhiều dump.</p></div>
<h3>1. Thread dump là gì, và bốn cách lấy</h3>
<p><strong>Thread dump</strong> (bản chụp ngăn xếp mọi luồng) là một tệp chữ ghi lại mọi luồng trong JVM đang chạy: tên, trạng thái, và chuỗi hàm đang gọi dở (stack — ngăn xếp). Liên tưởng: camera dừng đúng một khung hình ở sảnh ngân hàng. Bạn thấy ai đang đứng quầy nào, ai đang xếp hàng, nhưng không biết một phút trước đã xảy ra gì.</p>
<table><thead><tr><th>Lệnh</th><th>Dùng khi nào</th><th>Kết quả ra đâu</th></tr></thead><tbody><tr><td><code>jcmd &lt;pid&gt; Thread.print -l</code></td><td>Lựa chọn mặc định khi có đủ JDK</td><td>Terminal của bạn</td></tr><tr><td><code>jstack -l &lt;pid&gt;</code></td><td>Cùng thông tin, thói quen cũ</td><td>Terminal của bạn</td></tr><tr><td><code>kill -3 &lt;pid&gt;</code> (SIGQUIT)</td><td>Không có <code>jcmd</code>, ví dụ ảnh Docker chỉ có JRE</td><td>stdout của chính JVM (log ứng dụng); app vẫn chạy tiếp</td></tr><tr><td><code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json f.json</code></td><td>JDK 21+, khi cần thấy cả virtual thread</td><td>Một tệp</td></tr></tbody></table>
<p><code>pid</code> là mã số tiến trình; <code>jcmd -l</code> liệt kê các tiến trình Java. Cờ <code>-l</code> thêm thông tin khoá của <code>java.util.concurrent</code> (mục "Locked ownable synchronizers"). Đây là lời của chính JDK 21.0.9:</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; help Thread.print
jcmd &lt;pid&gt; help Thread.dump_to_file</code></pre>
<div class="out">Syntax : Thread.print [options]
	-l : [optional] print java.util.concurrent locks (BOOLEAN, false)
	-e : [optional] print extended thread information (BOOLEAN, false)
Syntax : Thread.dump_to_file [options] &lt;filepath&gt;
	-format : [optional] Output format ("plain" or "json") (STRING, plain)</div>
<p><code>Thread.dump_to_file</code> của JDK 21 <strong>không</strong> thay được <code>Thread.print</code>. Dùng nó để thấy stack của virtual thread; còn CPU và khoá vẫn dùng <code>Thread.print -l</code>. Đây là một luồng đang chờ khoá do <code>dump_to_file</code> (định dạng plain) ghi ra: không có <code>cpu=</code>, không <code>nid</code>, không trạng thái luồng, không dòng khoá.</p>
<div class="out">#29 "req-1"
      java.base/jdk.internal.misc.Unsafe.park(Native Method)
      java.base/java.util.concurrent.locks.LockSupport.park(LockSupport.java:221)
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:788)
      java.base/java.util.concurrent.locks.AbstractQueuedSynchronizer.acquire(AbstractQueuedSynchronizer.java:1024)
      java.base/java.util.concurrent.locks.ReentrantLock$Sync.lock(ReentrantLock.java:153)
      java.base/java.util.concurrent.locks.ReentrantLock.lock(ReentrantLock.java:322)</div>
<div class="callout warn"><p><strong>Trên Windows</strong> (đa số laptop sinh viên FPTU): <code>jcmd -l</code> và <code>jcmd &lt;pid&gt; Thread.print -l</code> dùng y hệt. Không có <code>kill -3</code>; thay vào đó bấm <strong>Ctrl+Break</strong> ở cửa sổ console đang chạy chương trình, dump in ra ngay tại đó. Hãy lưu dump từ Command Prompt (<code>cmd</code>): Windows PowerShell 5.1 ghi tệp <code>&gt;</code> theo UTF-16, công cụ ở mục 7 không đọc được. Các dòng <code>awk</code> và <code>for</code> trong bài là bash.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn gõ jcmd</span><span class="lz-d">Một JVM nhỏ thứ hai nối vào JVM đích qua kênh attach nội bộ trên máy.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">JVM tới safepoint</span><span class="lz-d">Safepoint (điểm dừng an toàn): HotSpot tạm giữ các luồng Java trong chốc lát.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đi qua từng stack</span><span class="lz-d">Với mỗi luồng, nó ghi dòng đầu, trạng thái, các khung hàm và dòng khoá.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Luồng chạy tiếp</span><span class="lz-d">Không giết, không sửa gì. Càng nhiều luồng thì bước 3 càng lâu.</span></div></div>
<h3>Chạy thử từng bước</h3>
<p>Lưu chương trình dưới đây thành <code>01-ctcache-su-co.java</code> (bản đồ chơi của máy chủ cache CTCache, hỏng được theo ba kiểu). Chỉ cần JDK 21, và nó tự thoát.</p>
<pre><code class="language-java">import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;

// "CTCache" tí hon, cố ý hỏng. Cách chạy: java 01-ctcache-su-co.java cpu|hang|lock [số giây]
class CtcacheSuCo {
    static final Pattern KEY_RULE = Pattern.compile("(.*a){25}");
    static final Object STATS_LOCK = new Object();
    static final AtomicInteger done = new AtomicInteger();

    public static void main(String[] args) throws Exception {
        String mode = args.length &gt; 0 ? args[0] : "cpu";
        int seconds = args.length &gt; 1 ? Integer.parseInt(args[1]) : 30;
        System.out.println("pid " + ProcessHandle.current().pid() + ", mode " + mode);
        ThreadPoolExecutor pool = null;
        switch (mode) {
            case "cpu" -&gt; {
                start("idle-worker", CtcacheSuCo::idle);
                start("key-validator", CtcacheSuCo::validateForever);
            }
            case "hang" -&gt; pool = hang();
            case "lock" -&gt; {
                for (int i = 1; i &lt;= 6; i++) start("req-" + i, CtcacheSuCo::recordForever);
            }
            default -&gt; throw new IllegalArgumentException(mode);
        }
        Thread.sleep(seconds * 1000L);
        if (pool != null) {
            System.out.println("active=" + pool.getActiveCount() + " queued=" + pool.getQueue().size()
                    + " completed=" + pool.getCompletedTaskCount());
        }
        if (mode.equals("lock")) System.out.println("requests done in " + seconds + " s: " + done.get());
        System.exit(0);
    }</code></pre>
<p>Các hàm phụ (mọi luồng đều daemon — luồng nền, nên <code>System.exit</code> kết thúc tất cả):</p>
<pre><code class="language-java">    static void start(String name, Runnable body) {
        Thread t = new Thread(body, name);
        t.setDaemon(true);
        t.start();
    }

    static void idle() {
        try { Thread.sleep(Long.MAX_VALUE); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    // Kịch bản 1: luật kiểm khoá "vô hại" nhưng quay lui bùng nổ khi khoá GẦN khớp
    static void validateForever() {
        String badKey = "a".repeat(24) + "!" + "a".repeat(24) + "!";
        while (true) validateKey(badKey);
    }

    static boolean validateKey(String key) {
        return KEY_RULE.matcher(key).matches();
    }

    // Kịch bản 2: luồng nào cũng gọi một dịch vụ phía sau chịu nhận kết nối mà không bao giờ trả lời
    static ThreadPoolExecutor hang() throws IOException {
        ServerSocket silent = new ServerSocket(18830, 50, InetAddress.getLoopbackAddress());
        List&lt;Socket&gt; kept = new ArrayList&lt;&gt;();
        start("silent-backend", () -&gt; {
            try { while (true) kept.add(silent.accept()); } catch (IOException ignored) { }
        });
        ThreadPoolExecutor pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(4, r -&gt; {
            Thread t = new Thread(r, "http-exec-" + done.incrementAndGet());
            t.setDaemon(true);
            return t;
        });
        for (int i = 0; i &lt; 20; i++) pool.execute(CtcacheSuCo::callBackend);
        return pool;
    }

    static void callBackend() {
        try (Socket s = new Socket(InetAddress.getLoopbackAddress(), 18830)) {
            s.getInputStream().read();                 // thiếu setSoTimeout: có thể chờ mãi mãi
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    // Kịch bản 3: một khoá toàn cục, và việc chậm làm TRONG lúc giữ khoá
    static void recordForever() {
        while (true) recordHit();
    }

    static void recordHit() {
        synchronized (STATS_LOCK) {
            writeAuditLine();
        }
        done.incrementAndGet();
        pause(1);
    }

    static void writeAuditLine() {
        pause(20);                                     // đóng vai một lần ghi đĩa/mạng chậm
    }

    static void pause(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}</code></pre>
<pre><code class="language-bash"># terminal 1
java 01-ctcache-su-co.java cpu 60
# terminal 2
jcmd -l
jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt</code></pre>
<p>Khi chạy kiểu tệp đơn, <code>jcmd -l</code> hiện lớp chính là <code>com.sun.tools.javac.launcher.Main</code> kèm tên tệp, nên hãy tìm theo tên tệp.</p>
<div class="out">52365 jdk.compiler/com.sun.tools.javac.launcher.Main 01-ctcache-su-co.java cpu 8</div>
<h3>2. Đọc một khối luồng, từng dòng</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên và số</div><div class="lz-nsub"><code>"req-1" #28</code>: tên bạn đặt và số thứ tự của JVM. Hãy đặt tên pool, nếu không bạn chỉ thấy <code>pool-1-thread-3</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cpu= và elapsed=</div><div class="lz-nsub">Tổng thời gian CPU luồng đã dùng từ lúc sinh ra, và tuổi của luồng.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tid= và nid=</div><div class="lz-nsub"><code>tid</code> là địa chỉ nội bộ của JVM; <code>nid</code> là mã luồng ở hệ điều hành (native id).</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trạng thái</div><div class="lz-nsub">Dòng <code>java.lang.Thread.State</code>.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Các khung hàm</div><div class="lz-nsub">Dòng trên cùng là chỗ đang đứng. Đọc xuống tới khung đầu tiên thuộc mã <em>của bạn</em>.</div></div></div></div>
<p>Các dòng bắt đầu bằng dấu gạch kể chuyện khoá. <strong>Monitor</strong> (bộ giám sát) là khoá có sẵn trong mỗi đối tượng, thứ <code>synchronized</code> dùng. Số trong ngoặc nhọn định danh đối tượng đó.</p>
<table><thead><tr><th>Dòng</th><th>Nghĩa</th></tr></thead><tbody><tr><td><code>- locked &lt;0x…&gt;</code></td><td>Khung này đang GIỮ monitor đó. Ngoại lệ: cùng khối đó còn có <code>waiting on</code> đúng địa chỉ ấy.</td></tr><tr><td><code>- waiting to lock &lt;0x…&gt;</code></td><td>Bị chặn ở cửa <code>synchronized</code>; trạng thái <code>BLOCKED</code>.</td></tr><tr><td><code>- waiting on &lt;0x…&gt;</code></td><td>Đang trong <code>Object.wait()</code>: đã nhả monitor, chờ được gọi dậy.</td></tr><tr><td><code>- parking to wait for &lt;0x…&gt; (a …)</code></td><td>Bị <code>LockSupport</code> cho "đỗ": <code>ReentrantLock</code>, hàng đợi, latch. Đọc tên lớp trong ngoặc.</td></tr></tbody></table>
<p>Ngoại lệ này quan trọng. Luồng đang ở trong <code>Object.wait()</code> đã nhả monitor, nhưng khối của nó vẫn có thể in <code>- locked &lt;X&gt;</code> ở phía dưới, tại khung đã vào <code>synchronized</code>. Luồng <code>Finalizer</code> của chính JVM, lấy từ dump trong container ở mục 4, cho thấy điều đó (đã bỏ bớt vài khung). Khối nào có <code>waiting on &lt;X&gt;</code> thì luồng đó <strong>không</strong> phải chủ khoá X.</p>
<div class="out">"Finalizer" #10 [15] daemon prio=8 os_prio=0 cpu=0.16ms elapsed=4.04s tid=0x0000ffff9835bfe0 nid=15 in Object.wait()  [0x0000ffff712cb000]
   java.lang.Thread.State: WAITING (on object monitor)
	at java.lang.Object.wait0(java.base@21.0.13/Native Method)
	- waiting on &lt;0x000000008bb025f0&gt; (a java.lang.ref.NativeReferenceQueue$Lock)
	at java.lang.ref.NativeReferenceQueue.await(java.base@21.0.13/Unknown Source)
	at java.lang.ref.NativeReferenceQueue.remove(java.base@21.0.13/Unknown Source)
	- locked &lt;0x000000008bb025f0&gt; (a java.lang.ref.NativeReferenceQueue$Lock)
	at java.lang.ref.Finalizer$FinalizerThread.run(java.base@21.0.13/Unknown Source)</div>
<p>Dòng cuối giấu một cái bẫy. Cả hai luồng dưới đây đều <code>WAITING (parking)</code>. Một là luồng pool khoẻ mạnh đang rảnh; một đang kẹt sau khoá. Chương trình <code>08-idle-vs-lock.java</code> tạo cả hai rồi in khối của chúng:</p>
<pre><code class="language-java">var pool = Executors.newFixedThreadPool(1, r -&gt; new Thread(r, "idle-pool-1"));
pool.submit(() -&gt; { }).get();
var lock = new ReentrantLock();
lock.lock();
new Thread(() -&gt; { lock.lock(); lock.unlock(); }, "lock-waiter").start();</code></pre>
<div class="out">"idle-pool-1" #28 [41475] prio=5 os_prio=31 cpu=0.44ms elapsed=0.72s tid=0x000000754937f100 nid=41475 waiting on condition  [0x000000016ed26000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x00000070201ca5a8&gt; (a java.util.concurrent.locks.AbstractQueuedSynchronizer$ConditionObject)
…
	at java.util.concurrent.LinkedBlockingQueue.take(java.base@21.0.9/LinkedBlockingQueue.java:435)
	at java.util.concurrent.ThreadPoolExecutor.getTask(java.base@21.0.9/ThreadPoolExecutor.java:1070)</div>
<div class="out">"lock-waiter" #29 [41219] prio=5 os_prio=31 cpu=0.14ms elapsed=0.72s tid=0x000000754937f800 nid=41219 waiting on condition  [0x000000016ef32000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x00000070201ce3c0&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)
…
	at java.util.concurrent.locks.ReentrantLock.lock(java.base@21.0.9/ReentrantLock.java:322)
	at IdleVsLock.lambda$main$2(08-idle-vs-lock.java:12)</div>
<p>Vì sao luồng rảnh trông như thế? Trong <code>ThreadPoolExecutor.getTask()</code> (tệp <code>ThreadPoolExecutor.java</code> của JDK 21), worker không có việc thì đứng chờ ở hàng đợi:</p>
<pre><code class="language-java">            try {
                Runnable r = timed ?
                    workQueue.poll(keepAliveTime, TimeUnit.NANOSECONDS) :
                    workQueue.take();</code></pre>
<p>Vậy thấy <code>getTask</code> + <code>take</code>/<code>poll</code> trong stack nghĩa là "nhân viên rảnh ngồi chờ ở quầy vắng". Đó không phải lỗi. Còn <code>ReentrantLock.lock</code> nằm ngay trên khung mã của bạn mới đáng xem.</p>
<h3>3. Phân loại sự cố: bắt đầu từ biểu đồ CPU</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">CPU cao</span><span class="lz-t">Tìm luồng nóng</span><span class="lz-d">Nối luồng hệ điều hành với khối trong dump (mục 4).</span></div><div class="lz-step"><span class="lz-k">CPU gần 0, không trả lời</span><span class="lz-t">Tìm thứ mọi người đang chờ</span><span class="lz-d">Nhiều luồng cùng đỉnh stack: đọc socket, chờ kết nối từ pool, <code>Future.get</code> (mục 5).</span></div><div class="lz-step"><span class="lz-k">CPU vừa phải, chậm khi đông</span><span class="lz-t">Đếm người chờ theo khoá</span><span class="lz-d">Gom <code>waiting to lock</code> theo địa chỉ rồi tìm chủ khoá (mục 6).</span></div></div>
<p>Liên tưởng: quán cơm bị khách phàn nàn. Bếp làm quần quật không kịp là một chuyện; cả bếp đứng không chờ nhà cung cấp giao hàng là chuyện khác; mười đầu bếp chung một con dao là chuyện thứ ba. Dump cho bạn biết mình đang ở bếp nào.</p>
<h3>4. Kịch bản 1 — CPU 100 %</h3>
<p>Tình huống: bạn thêm luật kiểm khoá cache bằng regex (biểu thức chính quy). Test xanh. Một hôm client gửi một khoá <em>gần</em> khớp, và một lõi CPU đứng ở 100 %. Thủ phạm là <strong>backtracking</strong> (quay lui: bộ máy regex lùi lại thử cách chia chuỗi khác). Đo trước bằng <code>00-regex-growth.java</code>:</p>
<pre><code class="language-java">class RegexGrowth {
    public static void main(String[] args) {
        var rule = java.util.regex.Pattern.compile("(.*a){25}");
        for (int n = 10; n &lt;= 18; n += 2) {
            String key = "a".repeat(n) + "!" + "a".repeat(n) + "!";
            long t = System.nanoTime();
            boolean ok = rule.matcher(key).matches();
            System.out.println("n=" + n + "  length=" + key.length() + "  matches=" + ok
                    + "  " + (System.nanoTime() - t) / 1_000_000 + " ms");
            System.out.flush();
        }
    }
}</code></pre>
<div class="out">n=10  length=22  matches=false  121 ms
n=12  length=26  matches=false  308 ms
n=14  length=30  matches=false  4666 ms</div>
<p>Đây là một lần chạy, đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác. Chương trình bị cắt sau 50 giây, khi <code>n=16</code> chưa xong. Chỉ thêm bốn ký tự (26 lên 30), 308 ms thành 4666 ms. Chuyện tấn công ReDoS (làm nghẽn dịch vụ bằng regex) và một vụ sập nổi tiếng đã kể ở <a href="/courses/spring-boot/learn?lessonSlug=sb-16-3-do-tai">bài Spring Boot 16.3</a>; ở đây ta tập trung <em>tìm ra</em> luồng.</p>
<p><strong>Trên Linux (VPS, container):</strong> <code>top -H</code> hiện mỗi luồng một dòng. Các dòng sau lấy từ một container <code>eclipse-temurin:21-jre</code> chạy cục bộ với kịch bản <code>cpu</code>:</p>
<pre><code class="language-bash">top -H -b -n 1 -p &lt;pid&gt;</code></pre>
<div class="out">Threads:  20 total,   1 running,  19 sleeping,   0 stopped,   0 zombie
    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
     27 root      20   0 5049020  91668  21220 R  99.9   1.1   0:06.18 key-val+
      7 root      20   0 5049020  91668  21220 S   0.0   1.1   0:00.00 java
      9 root      20   0 5049020  91668  21220 S   0.0   1.1   0:00.03 java</div>
<p>Cột <code>PID</code> lúc này là mã <em>luồng</em>, và tên chính là tên luồng Java bị cắt ngắn. Luồng 27 đang đốt một lõi. Ảnh này lại không có <code>jcmd</code>:</p>
<pre><code class="language-bash">java -version
which jcmd jstack || echo "(not found)"</code></pre>
<div class="out">openjdk version "21.0.13" 2026-10-20 LTS
(not found)</div>
<p>Vậy thì gửi tín hiệu SIGQUIT rồi đọc log ứng dụng, sau đó nối luồng 27 với <code>nid</code>:</p>
<pre><code class="language-bash">kill -3 &lt;pid&gt;
grep -A6 '"key-validator"' app.log
printf '0x%x' &lt;thread-id&gt;</code></pre>
<div class="out">--- hot thread id: decimal=27 hex=0x1b
"key-validator" #21 [27] daemon prio=5 os_prio=0 cpu=6406.36ms elapsed=6.41s tid=0x0000ffffa43b1e10 nid=27 runnable  [0x0000ffff76467000]
   java.lang.Thread.State: RUNNABLE
	at java.util.regex.Pattern$Loop.match(java.base@21.0.13/Unknown Source)
	at java.util.regex.Pattern$GroupTail.match(java.base@21.0.13/Unknown Source)
	at java.util.regex.Pattern$BmpCharProperty.match(java.base@21.0.13/Unknown Source)</div>
<p>Cùng chương trình đó trong container JDK 17 lại in <code>nid</code> ở <strong>hệ 16 (hex)</strong>:</p>
<div class="out">--- hot thread id: decimal=28 hex=0x1c
"key-validator" #15 daemon prio=5 os_prio=0 cpu=6393.88ms elapsed=6.39s tid=0x0000ffff8c3bc3d0 nid=0x1c runnable  [0x0000ffff375b7000]
   java.lang.Thread.State: RUNNABLE
	at java.util.regex.Pattern$CharPropertyGreedy.match(java.base@17.0.20.1/Pattern.java:4326)
	at java.util.regex.Pattern$GroupHead.match(java.base@17.0.20.1/Pattern.java:4816)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lúc nào cũng đổi sang hex.</strong> Phần lớn bài hướng dẫn bảo "đổi mã luồng từ <code>top</code> sang hex rồi grep <code>nid=0x…</code>". Với JDK 17.0.20.1 ở trên thì đúng: luồng 28 là <code>nid=0x1c</code>. Với JDK 21 ở trên, <code>nid=27</code> đã là thập phân, grep <code>0x1b</code> sẽ chẳng thấy gì. Hãy nhìn một dòng <code>nid=</code> của <em>đúng JVM bạn</em> trước. (Thay đổi này có mã JDK-8268425.)</p></div>
<p>Trong container thật, JVM thường là tiến trình số 1. Từ máy chủ bạn chạy <code>docker kill --signal=QUIT &lt;tên&gt;</code> rồi <code>docker logs &lt;tên&gt;</code>. Tên lệnh có chữ "kill" nhưng tín hiệu này chỉ xin một bản dump. Đã thử trên máy soạn:</p>
<div class="out">pid 1, mode cpu
Full thread dump OpenJDK 64-Bit Server VM (21.0.13+9-LTS mixed mode, sharing)
"key-validator" #21 [24] daemon prio=5 os_prio=0 cpu=4018.13ms elapsed=4.02s tid=0x0000ffff983923c0 nid=24 runnable  [0x0000ffff37ffc000]</div>
<p><strong>Trên macOS</strong>, <code>top</code> không có <code>-H</code>. <code>ps -M &lt;pid&gt;</code> hiện CPU từng luồng nhưng không có mã để đối chiếu với <code>nid</code>:</p>
<pre><code class="language-bash">ps -M &lt;pid&gt;</code></pre>
<div class="out">USER    PID   TT   %CPU STAT PRI     STIME     UTIME COMMAND
      48363        98.5 R    31T   0:00.01   0:13.06 </div>
<p>Cách dùng được trên mọi hệ điều hành: chụp hai dump cách nhau vài giây rồi so <code>cpu=</code>.</p>
<div class="out">"key-validator" #29 [35331] daemon prio=5 os_prio=31 cpu=3788.47ms elapsed=3.81s tid=0x0000007636a4c000 nid=35331 runnable  [0x0000000170f7d000]
…
"key-validator" #29 [35331] daemon prio=5 os_prio=31 cpu=10033.16ms elapsed=10.08s tid=0x0000007636a4c000 nid=35331 runnable  [0x0000000170f7d000]
   java.lang.Thread.State: RUNNABLE</div>
<p>Từ lúc 3,8 giây tới 10,1 giây tuổi, <code>cpu=</code> tăng từ 3788 ms lên 10033 ms: gần như trọn thời gian trôi qua. Đỉnh stack là <code>java.util.regex.Pattern$…</code>; kéo xuống <code>CtcacheSuCo.validateKey</code> là ra dòng của bạn. Đừng trông vào <code>interrupt()</code>: phép khớp đang chạy không tự dừng lại để kiểm cờ ngắt.</p>
<p><strong>Cách sửa chính: bỏ regex.</strong> <code>(.*a){25}</code> chỉ nói "khoá kết thúc bằng a và có ít nhất 25 chữ a", và một vòng lặp thường kiểm được trong một lần đi qua chuỗi. Giới hạn độ dài chỉ là lớp phòng thủ phụ, không đủ ở đây: khoá hợp lệ phải dài ít nhất 25 ký tự, mà số đo ở trên đã mất 4666 ms ở 30 ký tự. <code>13-key-rule-loop.java</code> so vòng lặp với bản thu nhỏ của luật, rồi đưa cho nó một khoá xấu dài 200.002 ký tự:</p>
<pre><code class="language-java">import java.util.Random;
import java.util.regex.Pattern;

class KeyRuleLoop {
    // cùng luật với (.*a){min}: kết thúc bằng 'a' và có ít nhất min chữ 'a' (khoá không chứa xuống dòng)
    static boolean validateKey(String key, int min) {
        if (!key.endsWith("a")) return false;
        int count = 0;
        for (int i = 0; i &lt; key.length(); i++) {
            if (key.charAt(i) == 'a') count++;
        }
        return count &gt;= min;
    }

    public static void main(String[] args) {
        // so với regex dùng 5 thay cho 25, để regex còn đủ nhanh mà hỏi
        var small = Pattern.compile("(.*a){5}");
        var random = new Random(1);
        int same = 0;
        for (int i = 0; i &lt; 10_000; i++) {
            var sb = new StringBuilder();
            for (int j = random.nextInt(14); j &gt; 0; j--) sb.append(random.nextBoolean() ? 'a' : '!');
            String key = sb.toString();
            if (small.matcher(key).matches() == validateKey(key, 5)) same++;
        }
        System.out.println("same answer as (.*a){5}: " + same + "/10000");
        String bad = "a".repeat(100_000) + "!" + "a".repeat(100_000) + "!";
        long t = System.nanoTime();
        boolean ok = validateKey(bad, 25);
        System.out.println("length=" + bad.length() + "  matches=" + ok + "  "
                + (System.nanoTime() - t) / 1_000_000 + " ms");
    }
}</code></pre>
<div class="out">same answer as (.*a){5}: 10000/10000
length=200002  matches=false  0 ms</div>
<div class="callout warn"><p>Nếu các dòng nóng tên là <code>GC Thre…</code>, <code>G1 …</code> hay <code>C2 CompilerThre…</code> thì CPU không nằm ở mã của bạn. Luồng GC chạy nóng thường là dấu hiệu thiếu bộ nhớ: xem log GC (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>) và heap (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>).</p></div>
<h3>5. Kịch bản 2 — dịch vụ treo mà CPU rảnh</h3>
<p>Chạy <code>java 01-ctcache-su-co.java hang 60</code>. Một pool 4 worker nhận 20 request. Mỗi request gọi một dịch vụ phía sau ở cổng 18830: nó nhận kết nối rồi im lặng, như cổng thanh toán nhấc máy mà không nói gì.</p>
<div class="out">"http-exec-1" #29 [41731] daemon prio=5 os_prio=31 cpu=1.13ms elapsed=3.81s tid=0x000000788740b800 nid=41731 runnable  [0x0000000172e4a000]
   java.lang.Thread.State: RUNNABLE
	at sun.nio.ch.SocketDispatcher.read0(java.base@21.0.9/Native Method)
	at sun.nio.ch.SocketDispatcher.read(java.base@21.0.9/SocketDispatcher.java:47)
	at sun.nio.ch.NioSocketImpl.tryRead(java.base@21.0.9/NioSocketImpl.java:256)
…
	at java.net.Socket$SocketInputStream.read(java.base@21.0.9/Socket.java:1099)
	at java.net.Socket$SocketInputStream.read(java.base@21.0.9/Socket.java:1093)
	at CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
	at java.util.concurrent.ThreadPoolExecutor.runWorker(java.base@21.0.9/ThreadPoolExecutor.java:1144)
	at java.util.concurrent.ThreadPoolExecutor$Worker.run(java.base@21.0.9/ThreadPoolExecutor.java:642)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "RUNNABLE nghĩa là đang làm việc".</strong> <code>http-exec-1</code> là <code>RUNNABLE</code>, nhưng cả đời mới dùng chừng 1 ms CPU. Nó đang chờ byte về trong hàm native <code>read0</code>. JVM không biết hệ điều hành đã cho luồng ngủ. Hãy xét khung trên cùng và <code>cpu=</code>, đừng xét mỗi chữ trạng thái.</p></div>
<p>Chừng sáu giây sau, vẫn bốn luồng đó, <code>cpu=</code> không đổi, chỉ già đi:</p>
<div class="out">"http-exec-1" #29 [41731] daemon prio=5 os_prio=31 cpu=1.13ms elapsed=10.08s tid=0x000000788740b800 nid=41731 runnable  [0x0000000172e4a000]
"http-exec-2" #30 [41475] daemon prio=5 os_prio=31 cpu=1.04ms elapsed=10.08s tid=0x0000007888b38000 nid=41475 runnable  [0x0000000173056000]
"http-exec-3" #31 [36355] daemon prio=5 os_prio=31 cpu=1.70ms elapsed=10.08s tid=0x0000007888b38700 nid=36355 runnable  [0x0000000173262000]
"http-exec-4" #32 [36611] daemon prio=5 os_prio=31 cpu=0.93ms elapsed=10.08s tid=0x0000007888b38e00 nid=36611 runnable  [0x000000017346e000]</div>
<p>Dump chỉ cho thấy luồng. 16 request còn lại là đối tượng nằm trong hàng đợi của pool, không xuất hiện ở đâu trong dump. Chương trình tự in chúng từ chính pool khi kết thúc (dòng dưới lấy từ lần chạy 14 giây):</p>
<div class="out">pid 48915, mode hang
active=4 queued=16 completed=0</div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">20 request</span><span class="lz-v">Tới cùng lúc.</span></div><div class="lz-layer"><span class="lz-k">Hàng đợi: 16</span><span class="lz-v">Không thấy trong dump. Hãy đo <code>getQueue().size()</code> làm chỉ số giám sát.</span></div><div class="lz-layer"><span class="lz-k">4 worker</span><span class="lz-v">Đều kẹt ở <code>đọc socket</code>. Thấy được trong dump.</span></div><div class="lz-layer"><span class="lz-k">Dịch vụ im lặng</span><span class="lz-v">Không bao giờ trả lời. Không dính khoá nào nên không có báo cáo deadlock.</span></div></div>
<p>Hình dạng y hệt xảy ra với pool kết nối CSDL: mọi luồng request đỗ lại lúc mượn kết nối (<a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">bài Spring Boot 16.1</a>). Với trường hợp socket: mọi lời gọi mạng phải có hạn chờ. <code>05-hang-fixed.java</code>:</p>
<pre><code class="language-java">import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;

class HangFixed {
    public static void main(String[] args) throws Exception {
        try (ServerSocket silent = new ServerSocket(18831, 50, InetAddress.getLoopbackAddress());
             Socket s = new Socket(InetAddress.getLoopbackAddress(), 18831)) {
            s.setSoTimeout(500);                       // read() bỏ cuộc sau 500 ms
            long t = System.nanoTime();
            try {
                s.getInputStream().read();
            } catch (SocketTimeoutException e) {
                System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()
                        + " after " + (System.nanoTime() - t) / 1_000_000 + " ms");
            }
        }
    }
}</code></pre>
<div class="out">SocketTimeoutException: Read timed out after 502 ms</div>
<p>Nếu chỉ khởi động lại thì sao? Hàng đợi mất, luồng sống lại, lần sau backend im là treo tiếp. Hạn chờ biến "mãi mãi" thành một lỗi bạn ghi log, đếm và thử lại được.</p>
<h3>6. Kịch bản 3 — tranh chấp khoá</h3>
<p><strong>Lock contention</strong> (tranh chấp khoá) là nhiều luồng xếp hàng vì một khoá. Không có gì hỏng: việc vẫn xong, chỉ là từng cái một. Chạy <code>java 01-ctcache-su-co.java lock 60</code>: sáu luồng ghi lượt truy cập, và một lần "ghi nhật ký" chậm nằm trong <code>synchronized</code>.</p>
<div class="out">"req-1" #28 [41219] daemon prio=5 os_prio=31 cpu=2.03ms elapsed=6.92s tid=0x0000007b1d2c9500 nid=41219 waiting for monitor entry  [0x0000000170dba000]
   java.lang.Thread.State: BLOCKED (on object monitor)
	at CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
	- waiting to lock &lt;0x000000701fd338d8&gt; (a java.lang.Object)
	at CtcacheSuCo.recordForever(01-ctcache-su-co.java:89)</div>
<div class="out">"req-2" #29 [33795] daemon prio=5 os_prio=31 cpu=2.09ms elapsed=6.92s tid=0x0000007b1d2c9c00 nid=33795 waiting on condition  [0x0000000170fc6000]
   java.lang.Thread.State: TIMED_WAITING (sleeping)
	at java.lang.Thread.sleep0(java.base@21.0.9/Native Method)
	at java.lang.Thread.sleep(java.base@21.0.9/Thread.java:509)
	at CtcacheSuCo.pause(01-ctcache-su-co.java:105)
	at CtcacheSuCo.writeAuditLine(01-ctcache-su-co.java:101)
	at CtcacheSuCo.recordHit(01-ctcache-su-co.java:94)
	- locked &lt;0x000000701fd338d8&gt; (a java.lang.Object)
	at CtcacheSuCo.recordForever(01-ctcache-su-co.java:89)</div>
<p>Đọc theo cặp: <code>req-1</code> đang <code>waiting to lock &lt;0x000000701fd338d8&gt;</code>; <code>req-2</code> đã <code>locked</code> đúng địa chỉ đó và đang ngủ trong <code>writeAuditLine</code>. Chủ khoá có thể <code>TIMED_WAITING</code>, <code>RUNNABLE</code> hay bất cứ gì, nên hãy tìm <code>locked &lt;địa chỉ&gt;</code>, đừng tìm theo trạng thái. Bỏ qua khối nào còn ghi <code>waiting on</code> địa chỉ đó (mục 2): luồng ấy đã nhả khoá.</p>
<p>Cách sửa là thu nhỏ vùng găng (đoạn mã chạy trong lúc giữ khoá) tới khi bên trong chỉ còn thao tác trên dữ liệu dùng chung, như <code>06-lock-fixed.java</code>. Khoá ở đó chỉ đóng vai bảo vệ dữ liệu chung (hãy hình dung vài trường phải đổi cùng nhau). <code>done</code> là <code>AtomicInteger</code>, an toàn mà không cần khoá, và bản gốc vốn đã cập nhật nó ngoài khoá; nếu chỉ có mỗi bộ đếm này thì bỏ hẳn khối <code>synchronized</code>.</p>
<pre><code class="language-java">    static void recordHit() {
        writeAuditLine();                              // việc chậm đưa RA NGOÀI khoá
        synchronized (STATS_LOCK) {
            done.incrementAndGet();                    // đóng vai dữ liệu chung; riêng AtomicInteger thì không cần khoá
        }
        pause(1);
    }</code></pre>
<pre><code class="language-bash">java 01-ctcache-su-co.java lock 10
java 06-lock-fixed.java lock 10</code></pre>
<div class="out">pid 52051, mode lock
requests done in 10 s: 370</div>
<div class="out">pid 52086, mode lock
requests done in 10 s: 2199</div>
<p>Mỗi bản một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác. Đưa việc ghi ra ngoài chỉ an toàn khi bản thân việc ghi không cần khoá đó; tệp nhật ký thật sẽ cần hàng đợi riêng và một luồng ghi duy nhất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy luồng BLOCKED trong một dump là kêu deadlock.</strong> Năm luồng bị chặn chỉ chứng tỏ có hàng chờ, không chứng tỏ có vòng. Deadlock thì đúng những luồng đó kẹt mãi. Ở đây chủ khoá đổi giữa các dump, tức hàng vẫn đang nhích.</p></div>
<p><strong>Ai đang giữ <code>ReentrantLock</code>?</strong> Không luồng nào có dòng <code>- locked</code> cho nó. Hãy chụp dump kèm <code>-l</code> rồi làm hai bước. Trong <code>12-juc-owner.java</code>, luồng <code>report-job</code> lấy khoá rồi ngủ, còn <code>req-1</code> xin khoá đó:</p>
<pre><code class="language-java">import java.util.concurrent.locks.ReentrantLock;

class JucOwner {
    public static void main(String[] args) throws Exception {
        var lock = new ReentrantLock();
        start("report-job", () -&gt; {
            lock.lock();                               // giữ khoá rồi làm việc chậm
            try { sleep(); } finally { lock.unlock(); }
        });
        Thread.sleep(200);
        start("req-1", () -&gt; { lock.lock(); lock.unlock(); });
        System.out.println("pid " + ProcessHandle.current().pid());
        System.out.flush();
        sleep();
    }

    static void start(String name, Runnable body) {
        var t = new Thread(body, name);
        t.setDaemon(true);
        t.start();
    }

    static void sleep() {
        try { Thread.sleep(20_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}</code></pre>
<pre><code class="language-bash">java 12-juc-owner.java
# another terminal
jcmd &lt;pid&gt; Thread.print -l &gt; juc.txt</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc luồng chờ</span><span class="lz-d">Tìm <code>parking to wait for &lt;X&gt;</code> và chép địa chỉ X.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm X lần nữa</span><span class="lz-d">Luồng liệt kê <code>&lt;X&gt;</code> dưới "Locked ownable synchronizers" là chủ khoá.</span></div></div>
<div class="out">"req-1" #29 [26127] daemon prio=5 os_prio=31 cpu=0.10ms elapsed=3.69s tid=0x000000762936b100 nid=26127 waiting on condition  [0x000000016fc36000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x0000007020133710&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)</div>
<div class="out">"report-job" #28 [35075] daemon prio=5 os_prio=31 cpu=0.07ms elapsed=3.90s tid=0x000000762936aa00 nid=35075 waiting on condition  [0x0000000170ea2000]
   java.lang.Thread.State: TIMED_WAITING (sleeping)
…
   Locked ownable synchronizers:
	- &lt;0x0000007020133710&gt; (a java.util.concurrent.locks.ReentrantLock$NonfairSync)</div>
<p>Cả hai khối cùng có <code>0x0000007020133710</code>: <code>req-1</code> chờ nó, <code>report-job</code> giữ nó. Không có <code>-l</code> thì mục thứ hai không được in. Khoá đọc của <code>ReentrantReadWriteLock</code> không có một chủ duy nhất nên không hiện theo cách này.</p>
<h3>7. Chụp nhiều dump, rồi để chương trình so sánh</h3>
<p>Chụp ít nhất ba bản, cách nhau vài giây, <em>trong lúc</em> sự cố đang diễn ra:</p>
<pre><code class="language-bash">PID=$(jcmd -l | awk '/01-ctcache/ {print $1}')
for i in 1 2 3; do
  jcmd $PID Thread.print -l &gt; dump$i.txt
  sleep 3
done</code></pre>
<p>Trên Windows không cần vòng lặp: chạy <code>jcmd -l</code>, rồi gõ lần lượt từng lệnh sau, cách nhau vài giây.</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt
jcmd &lt;pid&gt; Thread.print -l &gt; dump2.txt
jcmd &lt;pid&gt; Thread.print -l &gt; dump3.txt</code></pre>
<table><thead><tr><th>Qua các dump bạn thấy</th><th>Nhiều khả năng là</th></tr></thead><tbody><tr><td>Cùng luồng, cùng khung, <code>cpu=</code> tăng nhanh</td><td>Vòng lặp bận hoặc phép tính không dứt</td></tr><tr><td>Cùng luồng, cùng khung, <code>cpu=</code> đứng yên</td><td>Kẹt chờ: I/O, pool, <code>Future</code>, khoá</td></tr><tr><td>Cùng địa chỉ khoá, chủ khoá đổi</td><td>Tranh chấp khoá</td></tr><tr><td>Khung hàm đổi liên tục</td><td>Luồng vẫn đang tiến triển</td></tr></tbody></table>
<p>Đọc hàng trăm luồng bằng mắt rất chậm. <code>04-phan-tich-dump.java</code> đọc nhiều dump: CPU tăng thêm của từng luồng ứng dụng, rồi số người chờ và chủ của từng khoá. Tham số <code>CtcacheSuCo</code> là tiền tố các khung "của bạn"; ở dự án thật hãy dùng package gốc, ví dụ <code>com.cuong.shop</code>.</p>
<pre><code class="language-java">import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Đọc nhiều thread dump của CÙNG một tiến trình. Cách chạy: java 04-phan-tich-dump.java TienToGoiCuaBan dump1 dump2 ...
class DumpAnalyzer {
    record ThreadInfo(String name, double cpuMs, String state, String myFrame, String waitsFor, String holds) { }

    static final Pattern HEADER = Pattern.compile("^&#92;"([^&#92;"]+)&#92;".*? cpu=([0-9.]+)ms");
    static final Pattern ADDRESS = Pattern.compile("&lt;(0x[0-9a-f]+)&gt;");

    public static void main(String[] args) throws IOException {
        String mine = args[0];
        List&lt;Map&lt;String, ThreadInfo&gt;&gt; dumps = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt; args.length; i++) dumps.add(parse(Files.readString(Path.of(args[i])), mine));

        Map&lt;String, ThreadInfo&gt; first = dumps.get(0), last = dumps.get(dumps.size() - 1);
        System.out.println("CPU used between the first and the last dump, application threads only:");
        last.values().stream()
                .filter(t -&gt; first.containsKey(t.name()) &amp;&amp; !t.myFrame().equals("-"))
                .sorted((a, b) -&gt; Double.compare(b.cpuMs() - first.get(b.name()).cpuMs(),
                        a.cpuMs() - first.get(a.name()).cpuMs()))
                .forEach(t -&gt; System.out.printf("  %-14s +%8.1f ms  %-13s %s%n", t.name(),
                        t.cpuMs() - first.get(t.name()).cpuMs(), t.state(), t.myFrame()));

        for (int i = 0; i &lt; dumps.size(); i++) {
            Map&lt;String, Integer&gt; waiters = new LinkedHashMap&lt;&gt;();
            for (ThreadInfo t : dumps.get(i).values())
                if (!t.waitsFor().equals("-")) waiters.merge(t.waitsFor(), 1, Integer::sum);
            for (var e : waiters.entrySet()) {
                String owner = dumps.get(i).values().stream().filter(t -&gt; t.holds().contains(e.getKey()))
                        .map(ThreadInfo::name).findFirst().orElse("(nobody shown)");
                System.out.println("dump " + (i + 1) + ": " + e.getValue() + " thread(s) waiting to lock "
                        + e.getKey() + ", held by " + owner);
            }
        }
    }

    static Map&lt;String, ThreadInfo&gt; parse(String text, String mine) {
        Map&lt;String, ThreadInfo&gt; out = new LinkedHashMap&lt;&gt;();
        for (String block : text.split("(?&gt;&#92;&#92;R)(?&gt;&#92;&#92;R)")) {
            Matcher h = HEADER.matcher(block);
            if (!h.find()) continue;
            String state = "-", frame = "-", waits = "-", holds = "";
            for (String line : block.split("&#92;&#92;R")) {
                String s = line.strip();
                if (s.startsWith("java.lang.Thread.State: ")) state = s.split(" ")[1];
                if (frame.equals("-") &amp;&amp; s.startsWith("at " + mine)) frame = s.substring(3);
                Matcher a = ADDRESS.matcher(s);
                if (s.startsWith("- waiting to lock") &amp;&amp; a.find()) waits = a.group(1);
                else if (s.startsWith("- locked") &amp;&amp; a.find()) holds += a.group(1) + " ";
            }
            out.put(h.group(1), new ThreadInfo(h.group(1), Double.parseDouble(h.group(2)), state, frame, waits, holds));
        }
        return out;
    }
}</code></pre>
<pre><code class="language-bash">java 04-phan-tich-dump.java CtcacheSuCo 02-cpu-dump1.txt 02-cpu-dump2.txt 02-cpu-dump3.txt</code></pre>
<div class="out">CPU used between the first and the last dump, application threads only:
  key-validator  +  6244.7 ms  RUNNABLE      CtcacheSuCo.validateKey(01-ctcache-su-co.java:60)
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
  idle-worker    +     0.0 ms  TIMED_WAITING CtcacheSuCo.idle(01-ctcache-su-co.java:50)</div>
<p>Tác giả đã đổi tên ba tệp theo từng kịch bản (<code>02-cpu-dump1.txt</code>…). Tệp của bạn là ba bản vừa tạo: dùng <code>dump1.txt dump2.txt dump3.txt</code>.</p>
<p>Công cụ tách khối bằng <code>(?&gt;&#92;R)(?&gt;&#92;R)</code> nên đọc được cả tệp xuống dòng kiểu Windows (CRLF). <code>&#92;R</code> nghĩa là "một lần xuống dòng bất kỳ"; nhóm nguyên tử <code>(?&gt;…)</code> không cho một cặp CRLF bị tính thành hai lần.</p>
<p>Cùng lệnh đó với bộ dump <code>hang</code> và <code>lock</code>:</p>
<div class="out">CPU used between the first and the last dump, application threads only:
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
  silent-backend +     0.0 ms  RUNNABLE      CtcacheSuCo.lambda$hang$0(01-ctcache-su-co.java:68)
  http-exec-1    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-2    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-3    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)
  http-exec-4    +     0.0 ms  RUNNABLE      CtcacheSuCo.callBackend(01-ctcache-su-co.java:81)</div>
<div class="out">CPU used between the first and the last dump, application threads only:
  req-3          +     3.3 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-6          +     3.2 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-5          +     3.2 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-4          +     3.1 ms  TIMED_WAITING CtcacheSuCo.pause(01-ctcache-su-co.java:105)
  req-1          +     1.7 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  req-2          +     1.7 ms  BLOCKED       CtcacheSuCo.recordHit(01-ctcache-su-co.java:93)
  main           +     0.0 ms  TIMED_WAITING CtcacheSuCo.main(01-ctcache-su-co.java:34)
dump 1: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-6
dump 2: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-2
dump 3: 5 thread(s) waiting to lock 0x000000701fd338d8, held by req-4</div>
<p>Ba sự cố, ba dấu vân tay: một luồng ngốn nhiều giây CPU; bốn worker không tăng chút nào ở cùng một khung; một địa chỉ khoá có chủ lần lượt là <code>req-6</code>, <code>req-2</code>, <code>req-4</code>. Công cụ này để học: nó bỏ qua <code>parking to wait for</code>, và cũng chưa loại dòng <code>locked</code> của luồng đang <code>waiting on</code> cùng địa chỉ, hãy mở rộng trước khi tin cậy nó.</p>
<h3>8. Bên trong JVM, virtual thread, và góc nhìn Node.js</h3>
<p>Giá trị <code>cpu=</code> là thời gian CPU theo từng luồng mà HotSpot hỏi hệ điều hành; mã Java đọc được bằng <code>ThreadMXBean.getThreadCpuTime</code>. <code>nid</code> là mã của luồng hệ điều hành nằm dưới, nhờ vậy <code>top -H</code> trên Linux chỉ được vào nó. Địa chỉ như <code>0x000000701fd338d8</code> chỉ có nghĩa trong một lần chạy; đừng so giữa hai lần khởi động.</p>
<p><strong>Virtual thread</strong> (luồng ảo, luồng nhẹ do JVM quản) đang đỗ thì <code>Thread.print</code> không liệt kê; hãy dùng <code>Thread.dump_to_file</code> để xem stack của chúng, còn CPU và khoá vẫn dùng <code>Thread.print -l</code> (mục 1). Chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>. Khi cần lịch sử chứ không phải ảnh chụp ("mười phút trước hàm nào nóng?"), dùng JFR ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>.</p>
<p><strong>So với Node.js:</strong> với Express, JavaScript của bạn chạy trên một luồng chính, nên một regex bùng nổ làm đứng <em>mọi</em> request, và chỉ có một stack để soi (bằng CPU profile). Ở máy chủ Java nó đốt một luồng; các luồng khác vẫn phục vụ cho tới khi request xấu chiếm hết worker. Vì thế khó nhận ra hơn, và cần theo dõi CPU theo luồng.</p>
<div class="callout danger"><p>Dump chứa tên luồng, tên lớp, tên hàm của bạn. Spring Boot còn phát được nó qua HTTP ở <code>/actuator/threaddump</code>: tuyệt đối không mở công khai. Kẻ xấu đọc được sẽ biết cấu trúc bên trong và các luồng đang kẹt ở đường mã và lời gọi ra ngoài nào.</p></div>
<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Luật trong sổ tay trực sự cố (runbook):</strong> lấy ba dump kèm <code>top -H</code> <em>trước</em> khi khởi động lại, rồi đính vào phiếu sự cố.</li><li><strong>Đặt tên mọi luồng:</strong> truyền <code>ThreadFactory</code> (hoặc tiền tố tên luồng trong executor của Spring). Review mã không nhận pool vô danh.</li><li><strong>Mọi lời gọi ra ngoài đều có hạn chờ:</strong> cả lúc nối lẫn lúc đọc, với HTTP client, JDBC, Redis.</li><li><strong>Soi đoạn trong khoá:</strong> không gọi mạng, không ghi đĩa, không ghi log có thể chặn, bên trong <code>synchronized</code>.</li><li><strong>Ảnh Docker:</strong> quyết trước production có <code>jcmd</code> (ảnh JDK) hay dựa vào SIGQUIT (ảnh JRE), và thử một lần.</li><li><strong>Quyền:</strong> chạy <code>jcmd</code> bằng đúng người dùng của tiến trình Java, ví dụ <code>docker exec &lt;tên&gt; jcmd 1 Thread.print</code>.</li></ul>
<div class="note-ct">Áp vào CTCache: đặt tên luồng nhận kết nối và luồng xử lý là <code>ctcache-accept</code>, <code>ctcache-worker-N</code>, đặt hạn đọc cho socket client, và thêm script chụp ba dump.</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>[Fresher] Lấy thread dump bằng cách nào, trong đó có gì?</h4><p><strong>Trả lời mẫu:</strong> <code>jcmd &lt;pid&gt; Thread.print</code>, <code>jstack</code> hoặc SIGQUIT; mỗi luồng có tên, trạng thái, stack, dòng khoá.<br><strong>Hỏi sâu "vì sao":</strong> Vì sao SIGQUIT an toàn? JVM bắt tín hiệu này để in rồi chạy tiếp.<br><strong>Lỗi hay gặp:</strong> Lẫn với heap dump (bản sao các đối tượng trong bộ nhớ).</p>
<h4>[1–2 năm] CPU 100 %, em làm gì từng bước?</h4><p><strong>Trả lời mẫu:</strong> <code>top</code> xác nhận là Java, <code>top -H -p</code> tìm luồng nóng, chụp dump, đối chiếu <code>nid</code>, chụp lại để xác nhận.<br><strong>Hỏi sâu "vì sao":</strong> Vì sao chụp lại? Một ảnh có thể bắt đúng lúc luồng chỉ đi ngang một hàm vô can.<br><strong>Lỗi hay gặp:</strong> Đọc thuộc "đổi sang hex" mà không kiểm định dạng của JDK đang chạy.</p>
<h4>[1–2 năm] Request hết hạn hàng loạt, CPU rảnh, không có dòng deadlock. Vì sao?</h4><p><strong>Trả lời mẫu:</strong> Mọi worker đang chờ một thứ không nằm trong vòng khoá nào: socket không hạn chờ, pool kết nối cạn, <code>Future.get</code>.<br><strong>Hỏi sâu "vì sao":</strong> Vì sao luồng đọc socket lại hiện <code>RUNNABLE</code>? Trạng thái của JVM không phản ánh việc bị chặn trong I/O native.<br><strong>Lỗi hay gặp:</strong> Chỉ lọc chữ <code>BLOCKED</code> trong dump.</p>
<h4>[3–4 năm] 200 luồng BLOCKED trên một địa chỉ. Quyết định sửa gì bằng cách nào?</h4><p><strong>Trả lời mẫu:</strong> Tìm chủ khoá qua nhiều dump, xem nó làm gì khi giữ khoá, đưa việc chậm ra ngoài, rồi mới tách khoá hoặc dùng cấu trúc đồng thời, và đo lại.<br><strong>Hỏi sâu "vì sao":</strong> Vì sao không tăng số luồng? Khoá chỉ cho qua từng luồng, thêm luồng chỉ dài hàng chờ.<br><strong>Lỗi hay gặp:</strong> Thay <code>synchronized</code> bằng <code>ReentrantLock</code> rồi mong nó nhanh hơn.</p>
<h4>[3–4 năm] Container chỉ có JRE, dịch vụ chạy virtual thread. Còn lấy được chứng cứ gì?</h4><p><strong>Trả lời mẫu:</strong> SIGQUIT cho luồng nền tảng. Virtual thread đang đỗ cần <code>Thread.dump_to_file</code> hoặc đường tương đương mở sẵn từ trước; JFR bật được bằng cờ JVM. <code>dump_to_file</code> chỉ cho stack: không có <code>cpu=</code>, trạng thái hay khoá.<br><strong>Hỏi sâu "vì sao":</strong> Vì sao phải chuẩn bị trước? Vì thêm công cụ vào lúc sự cố thường phải khởi động lại, mất hiện trường.<br><strong>Lỗi hay gặp:</strong> Thấy dump gần như trống là kết luận dịch vụ đang rảnh.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Tình huống: máy chủ đồ án SWP391 của bạn "đơ" và còn 15 phút nữa chấm. Tập trước ngay bây giờ.</p><ol><li>Chạy <code>java 01-ctcache-su-co.java cpu 60</code>, chụp hai dump cách 5 giây, tính <code>cpu=</code> của <code>key-validator</code> tăng bao nhiêu.</li><li>Chạy với <code>hang</code>. Tìm dòng mã mà cả bốn worker đang đứng. Giải thích vì sao 16 request kia không có trong dump.</li><li>Chạy với <code>lock</code>, chụp ba dump, đưa vào <code>04-phan-tich-dump.java</code>.</li><li>Tạo <code>06-lock-fixed.java</code>: chép chương trình gốc rồi thay <code>recordHit</code> bằng bản ở mục 6; chạy cả hai với <code>lock 10</code> và so.</li><li>Trên Windows: lấy pid bằng <code>jcmd -l</code> và lưu mỗi dump từ Command Prompt bằng <code>jcmd &lt;pid&gt; Thread.print -l &gt; dump1.txt</code>.</li></ol><p><strong>Đạt khi:</strong> bạn có output của công cụ nêu một địa chỉ khoá cùng chủ khoá ở cả ba dump, và số "requests done" của bản sửa lớn hơn trên máy bạn.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">thread dump (bản chụp luồng)</span><span class="v">Bản ghi chữ mọi luồng và ngăn xếp tại một thời điểm.</span></div><div class="kv"><span class="k">nid (mã luồng hệ điều hành)</span><span class="v">Mã luồng ở hệ điều hành; hex hay thập phân tuỳ bản JDK.</span></div><div class="kv"><span class="k">monitor (khoá của đối tượng)</span><span class="v">Khoá mà <code>synchronized</code> dùng.</span></div><div class="kv"><span class="k">lock contention (tranh chấp khoá)</span><span class="v">Nhiều luồng xếp hàng vì một khoá.</span></div><div class="kv"><span class="k">safepoint (điểm dừng an toàn)</span><span class="v">Điểm HotSpot tạm dừng các luồng Java một cách an toàn.</span></div><div class="kv"><span class="k">SIGQUIT (tín hiệu xin dump)</span><span class="v">Tín hiệu số 3; JVM đáp lại bằng việc in dump.</span></div><div class="kv"><span class="k">backtracking (quay lui)</span><span class="v">Bộ máy regex lùi lại thử cách khớp khác.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Lấy chứng cứ trước khi khởi động lại: ba dump cách nhau vài giây.</li><li>CPU cao: từ <code>top -H</code> sang <code>nid</code>, hoặc so <code>cpu=</code> giữa các dump.</li><li><code>RUNNABLE</code> không chứng minh đang làm việc, và <code>WAITING</code> không chứng minh có lỗi.</li><li>Treo mà CPU rảnh thường là mọi người đang chờ một thứ không có hạn.</li><li>Tranh chấp: gom theo địa chỉ khoá, tìm chủ, rút ngắn việc nó làm bên trong.</li><li>Việc nằm trong hàng đợi không bao giờ hiện trong dump; phải đo hàng đợi riêng.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Lệnh jcmd (JDK 21)</span><span class="lc-sub">Tài liệu chính thức cho Thread.print và các lệnh chẩn đoán khác.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstack.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Lệnh jstack (JDK 21)</span><span class="lc-sub">Các tuỳ chọn của jstack.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn xử lý sự cố (JDK 21)</span><span class="lc-sub">Tài liệu của Oracle về treo, lặp vô hạn và công cụ chẩn đoán.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.management/java/lang/management/ThreadMXBean.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ThreadMXBean (Javadoc)</span><span class="lc-sub">Đọc thời gian CPU của luồng và thông tin khoá từ mã Java.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — Memory leaks and OutOfMemoryError: heap histograms, heap dumps, dominator trees and the classic leaks|||12.4 — Rò rỉ bộ nhớ và OutOfMemoryError: histogram heap, heap dump, cây dominator và các rò rỉ kinh điển",
      slug: "jvc-12-4-heap-dump-ro-ri",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đúng OutOfMemoryError, chụp histogram và heap dump, hiểu retained size và cây dominator, lần ra chuỗi đang giữ đối tượng và sửa bốn rò rỉ kinh điển.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.4 — Memory leaks and OOM: histograms, heap dumps, dominator trees, classic leaks|||12.4 — Rò rỉ bộ nhớ và OOM: histogram, heap dump, cây dominator, rò rỉ kinh điển
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Production diagnostics</span>
<h2>A Java leak is a reference nobody cut, and a heap dump lets you see it</h2>
<p class="lead">The service is fine in the morning and dies with <code>OutOfMemoryError</code> in the evening. This lesson teaches you to read the message, count objects with a histogram, take a heap dump, and trace who is holding the objects.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Debugging 8.4</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs5-on">PRO192 CS.5</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a>: a leak is an object that is still reachable although no longer needed; a heap that keeps growing across snapshots is the symptom. Container memory limits and exit code 137 are in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-5-gioi-han">OS 8.5</a>. The six <code>OutOfMemoryError</code> messages are listed in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a>. This lesson goes further: <strong>which evidence to collect, how to read it, and how to trace the holding chain</strong>.</p></div>

<h3>1. What a leak is: a string tied to a GC root</h3>
<p>Think of a rented room. The scrap collector (the garbage collector, GC) may only take things <em>nobody has a string on</em>. You forget an old box that is still tied to the bed leg, so it may not be touched. One more box every evening, and after a month there is no room to sleep.</p>
<p>A <strong>GC root</strong> is a place the JVM treats as definitely in use: local variables on the stack of a live thread, live threads themselves, static fields of loaded classes, references held by native code. Any object reachable from a root through strong references stays alive. A <strong>memory leak</strong> is: reachable, but the program will never use it again.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GC root</div><div class="lz-nsub">For example a static field of a class, or a thread in a thread pool.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A container that only grows</div><div class="lz-nsub">Map, List, ThreadLocalMap… with no removal rule.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">An element</div><div class="lz-nsub">A session, a listener, an audit record.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The heavy data it drags along</div><div class="lz-nsub">Usually <code>byte[]</code>: string contents, buffers, files read into memory.</div></div></div></div>
<p>To fix a leak you answer exactly one question: <strong>which link in this chain should have been broken?</strong> Every tool below exists to answer it.</p>

<h3>2. Reading OutOfMemoryError: the text after the colon decides the evidence</h3>
<table><thead><tr><th>Message</th><th>Exhausted area</th><th>Evidence to collect first</th></tr></thead><tbody><tr><td><code>Java heap space</code></td><td>The heap (where objects live)</td><td>Heap dump, histogram</td></tr><tr><td><code>GC overhead limit exceeded</code></td><td>Heap: GC works hard and recovers very little (Parallel GC; with JDK 21's default G1 you usually just see <code>Java heap space</code>)</td><td>GC log and heap dump</td></tr><tr><td><code>Requested array size exceeds VM limit</code></td><td>One oversized array request</td><td>Stack trace: which line computed that length</td></tr><tr><td><code>Metaspace</code></td><td>Class metadata, outside the heap</td><td><code>jcmd VM.classloaders</code>, then heap dump</td></tr><tr><td><code>Cannot reserve … direct buffer memory</code></td><td>Direct (off-heap) buffers</td><td>Stack trace, I/O libraries, <code>-XX:MaxDirectMemorySize</code></td></tr><tr><td><code>unable to create native thread</code></td><td>Native memory or the OS thread limit</td><td>Thread dump, thread count (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">lesson 12.3</a>)</td></tr></tbody></table>
<h4>Step by step: which kinds write a heap dump by themselves?</h4>
<p>The flag <code>-XX:+HeapDumpOnOutOfMemoryError</code> tells the JVM to write a heap dump when memory runs out. Many people assume it covers every kind. Try it. Save as <code>03-oom-kinds.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.MethodHandles;
import java.nio.ByteBuffer;
import java.util.*;

class OomKinds {
    public static void main(String[] args) throws Exception {
        List&lt;Object&gt; keep = new ArrayList&lt;&gt;();
        try {
            switch (args[0]) {
                case "heap" -&gt; { while (true) keep.add(new byte[1 &lt;&lt; 20]); }
                case "array" -&gt; keep.add(new int[Integer.MAX_VALUE]);
                case "direct" -&gt; { while (true) keep.add(ByteBuffer.allocateDirect(1 &lt;&lt; 20)); }
                case "meta" -&gt; {
                    byte[] code = OomKinds.class.getClassLoader()
                            .getResourceAsStream("Empty.class").readAllBytes();
                    var lookup = MethodHandles.lookup();
                    while (true) keep.add(lookup.defineHiddenClass(code, true).lookupClass());
                }
                default -&gt; throw new IllegalArgumentException(args[0]);
            }
        } catch (OutOfMemoryError e) {
            int n = keep.size();
            keep.clear();                       <span class="tok-comment">// free memory so we can print</span>
            System.out.println("caught: " + e.getMessage() + " (held " + n + " objects)");
        }
    }
}
class Empty {}</code></pre>
<pre><code class="language-bash">for k in heap array direct meta; do
  java -Xmx64m -XX:MaxDirectMemorySize=16m -XX:MaxMetaspaceSize=32m &#92;
       -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=oom-$k.hprof 03-oom-kinds.java $k
done</code></pre>
<p>Output for <code>heap</code> and <code>array</code> (JDK 21.0.9, macOS arm64; sizes and times will differ on your machine):</p>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to oom-heap.hprof ...
Heap dump file created [39438214 bytes in 0.016 secs]
caught: Java heap space (held 30 objects)
java.lang.OutOfMemoryError: Requested array size exceeds VM limit
Dumping heap to oom-array.hprof ...
Heap dump file created [18157224 bytes in 0.022 secs]
caught: Requested array size exceeds VM limit (held 0 objects)</div>
<p>And here are <code>direct</code> then <code>meta</code>:</p>
<div class="out">caught: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 15736832, limit: 16777216) (held 15 objects)
java.lang.OutOfMemoryError: Metaspace
Dumping heap to oom-meta.hprof ...
Heap dump file created [9780650 bytes in 0.016 secs]
caught: Metaspace (held 11192 objects)</div>
<p>Notice three things:</p>
<ul><li><code>direct</code> has <strong>no "Dumping heap" line</strong>. This error produced no heap dump although the flag was on.</li><li>The JVM writes the dump <em>at the moment it throws</em>, before your <code>catch</code> block runs. Catching the error does not lose the dump.</li><li>The <code>array</code> case has a dump although nothing filled the heap: the program held no objects. A dump file does not prove a leak.</li></ul>
<p><strong>Inside the JDK:</strong> why is <code>direct</code> different? That message is built by Java library code, in the class <code>java.nio.Bits</code>. Look with <code>javap -c -p java.nio.Bits</code> (a few filtered lines):</p>
<div class="out">88:  static void reserveMemory(long, long);
161:     159: new           #101                // class java/lang/OutOfMemoryError
166:     170: ldc           #106                // String Cannot reserve
182:     212: invokespecial #134                // Method java/lang/OutOfMemoryError."&lt;init&gt;":(Ljava/lang/String;)V</div>
<p>You can see a <code>new</code> of an <code>OutOfMemoryError</code> inside <code>reserveMemory</code>: an error object created like any other exception. The experiment shows this path does not trigger the automatic dump. This lesson did <em>not</em> test <code>GC overhead limit exceeded</code> or <code>unable to create native thread</code> (the latter can freeze your whole machine).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "With HeapDumpOnOutOfMemoryError on, every memory incident leaves a file to dissect."</strong> It does not. A direct buffer error produced no dump (measured above). A container killed by the operating system kernel (OOMKilled, code 137) leaves none either: the process dies before the JVM can act. Avoid it by also watching RSS (the real memory of the process) and off-heap usage, and by reading the message before hunting for a file.</p></div>

<h3>3. A leak, or just a small heap? Watch the bottom of the sawtooth</h3>
<p>Used heap rising and falling like a saw is normal: garbage is created and collected. What matters is the <strong>live set</strong> (what survives after GC finishes) — the bottom of the saw. Like a desk: you tidy every evening, and if it is fuller after each tidy-up than the day before, you are refusing to throw something away.</p>
<p>Save as <code>02-sawtooth.java</code>. The <code>bounded</code> mode uses <code>LinkedHashMap</code> + <code>removeEldestEntry</code> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">lesson 3.3</a>) to keep at most 2,000 entries:</p>
<pre><code class="language-java">import java.util.*;

class LiveSetTrend {
    static final Map&lt;Integer, byte[]&gt; UNBOUNDED = new HashMap&lt;&gt;();
    static final Map&lt;Integer, byte[]&gt; BOUNDED = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry&lt;Integer, byte[]&gt; e) {
            return size() &gt; 2_000;
        }
    };

    static long usedAfterGcMiB() {
        System.gc();
        Runtime r = Runtime.getRuntime();
        return (r.totalMemory() - r.freeMemory()) &gt;&gt; 20;
    }

    public static void main(String[] args) {
        Map&lt;Integer, byte[]&gt; cache = args.length &gt; 0 &amp;&amp; args[0].equals("bounded") ? BOUNDED : UNBOUNDED;
        int id = 0;
        for (int round = 1; round &lt;= 6; round++) {
            for (int i = 0; i &lt; 5_000; i++, id++) {
                cache.put(id, new byte[2048]);
                byte[] temp = new byte[10_000];   <span class="tok-comment">// short-lived garbage</span>
            }
            System.out.println("round " + round + ": entries=" + cache.size()
                    + "  used after GC=" + usedAfterGcMiB() + " MiB");
        }
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx128m 02-sawtooth.java unbounded
java -Xmx128m 02-sawtooth.java bounded</code></pre>
<p>Unbounded cache:</p>
<div class="out">round 1: entries=5000  used after GC=14 MiB
round 2: entries=10000  used after GC=23 MiB
round 3: entries=15000  used after GC=34 MiB
round 4: entries=20000  used after GC=44 MiB
round 5: entries=25000  used after GC=54 MiB
round 6: entries=30000  used after GC=64 MiB</div>
<p>Bounded cache:</p>
<div class="out">round 1: entries=2000  used after GC=8 MiB
round 2: entries=2000  used after GC=7 MiB
round 3: entries=2000  used after GC=7 MiB
round 4: entries=2000  used after GC=7 MiB
round 5: entries=2000  used after GC=7 MiB
round 6: entries=2000  used after GC=7 MiB</div>
<p>The bottom climbs steadily in the first run (14 → 64 MiB) and stays flat in the second. This is one run on the authoring machine; your numbers will differ but the shape will not. <code>System.gc()</code> is only for the experiment; in production you read "heap after GC" from the GC log or a dashboard.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Observe</span><span class="lz-t">Heap after each GC</span><span class="lz-d">From the GC log (lesson 1.4), JFR or monitoring charts.</span></div><div class="lz-step"><span class="lz-k">Flat bottom</span><span class="lz-t">No leak visible</span><span class="lz-d">If you still run out: heap too small, more load, or one request loading too much at once.</span></div><div class="lz-step"><span class="lz-k">Bottom keeps climbing</span><span class="lz-t">Suspect a leak</span><span class="lz-d">Take several histograms to learn which TYPE is growing.</span></div></div>
<p>Compared with Node.js: the idea is identical on V8, where you compare two heap snapshots. The ceiling differs: the JVM uses <code>-Xmx</code> or <code>MaxRAMPercentage</code>, Node uses <code>--max-old-space-size</code>. Node also has a flag to snapshot when near the limit, <code>--heapsnapshot-near-heap-limit</code>.</p>

<h3>4. Histogram: counting objects per class</h3>
<p>A <strong>class histogram</strong> shows how many objects each class has and how many bytes in total. Like a warehouse inventory: 20,000 boxes of type A, 3 of type B. The command is <code>jcmd &lt;pid&gt; GC.class_histogram</code>, where <code>pid</code> is the process id (list them with <code>jcmd -l</code>). The help text of the two key commands, from JDK 21 itself:</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; help GC.heap_dump
jcmd &lt;pid&gt; help GC.class_histogram</code></pre>
<div class="out">GC.heap_dump
Impact: High: Depends on Java heap size and content. Request a full GC unless the '-all' option is specified.
Syntax : GC.heap_dump [options] &lt;filename&gt;
	-all : [optional] Dump all objects, including unreachable objects (BOOLEAN, false)
	-gz : [optional] If specified, the heap dump is written in gzipped format using the given compression level. 1 (recommended) is the fastest, 9 the strongest compression. (INT, 1)
	-overwrite : [optional] If specified, the dump file will be overwritten if it exists (BOOLEAN, false)</div>
<p>Two things to remember: <strong>Impact: High</strong> (depends on heap size), and by default only live objects are counted, so the JVM runs a full GC (a collection of the whole heap) first. Save this program as <code>01-histogram-leak.java</code>. It has two leaks and calls <code>jcmd</code> on itself:</p>
<pre><code class="language-java">import java.util.*;

class LeakyCtCache {
    record Session(String userId, byte[] payload) {}
    interface Listener { void onEvent(String key); }

    <span class="tok-comment">// Leak 1: a static cache that only grows</span>
    static final Map&lt;String, Session&gt; CACHE = new HashMap&lt;&gt;();
    <span class="tok-comment">// Leak 2: listeners are registered and never removed</span>
    static final List&lt;Listener&gt; LISTENERS = new ArrayList&lt;&gt;();

    static void handleRequest(int id) {
        CACHE.put("req-" + id, new Session("user-" + id, new byte[1024]));
        byte[] buffer = new byte[512];
        LISTENERS.add(key -&gt; { if (buffer.length == 0) System.out.println(key); });
    }

    static void histogram(String title) throws Exception {
        String pid = String.valueOf(ProcessHandle.current().pid());
        Process p = new ProcessBuilder("jcmd", pid, "GC.class_histogram").start();
        System.out.println("=== " + title + " ===");
        p.inputReader().lines()
            .filter(l -&gt; l.contains("num ") || l.contains("[B") || l.contains("LeakyCtCache")
                      || l.contains("java.util.HashMap$Node ") || l.startsWith("Total"))
            .forEach(System.out::println);
        p.waitFor();
    }

    public static void main(String[] args) throws Exception {
        int id = 0;
        for (; id &lt; 5_000; id++) handleRequest(id);
        histogram("after 5000 requests");
        for (; id &lt; 20_000; id++) handleRequest(id);
        histogram("after 20000 requests");
    }
}</code></pre>
<pre><code class="language-bash">java 01-histogram-leak.java</code></pre>
<div class="out">=== after 5000 requests ===
 num     #instances         #bytes  class name (module)
   1:         37089        9323056  [B (java.base@21.0.9)
   4:          9566         306112  java.util.HashMap$Node (java.base@21.0.9)
  10:          5000         120000  LeakyCtCache$Session
  14:          5000          80000  LeakyCtCache$$Lambda/0x0000008001165800
 666:             1             16  LeakyCtCache$$Lambda/0x0000008001165a28
 667:             1             16  LeakyCtCache$$Lambda/0x0000008001165c78
Total        130920       12994304
=== after 20000 requests ===
 num     #instances         #bytes  class name (module)
   1:         97096       33763336  [B (java.base@21.0.9)
   3:         24566         786112  java.util.HashMap$Node (java.base@21.0.9)
   4:         20000         480000  LeakyCtCache$Session
   6:         20000         320000  LeakyCtCache$$Lambda/0x0000008001165800
 666:             1             16  LeakyCtCache$$Lambda/0x0000008001165a28
 667:             1             16  LeakyCtCache$$Lambda/0x0000008001165c78
Total        265829       39533368</div>
<p>How to read it, step by step:</p>
<ul><li><code>[B</code> is <code>byte[]</code>. Likewise <code>[C</code> is <code>char[]</code>, <code>[I</code> is <code>int[]</code>, <code>[Ljava.lang.Object;</code> is <code>Object[]</code>.</li><li><code>[B</code> at the top is normal: the contents of every <code>String</code> also live in a <code>byte[]</code>. It says where the bytes are, not whose fault it is.</li><li>The valuable lines are <strong>your own classes</strong>. <code>LeakyCtCache$Session</code> goes from 5,000 to 20,000, exactly the number of requests: none was released.</li><li>A class named <code>$$Lambda</code> is a lambda. 20,000 live ones means 20,000 listeners never removed.</li><li><code>HashMap$Node</code> grew by exactly 15,000 (9,566 → 24,566), matching the 15,000 extra requests put into the map.</li></ul>
<p>Look at the lambda: 320,000 bytes over 20,000 is 16 bytes each. Tiny. But each one captures a 512-byte <code>buffer</code>, so it holds much more than that. A histogram <strong>counts only the object itself</strong>, not what it drags along. Section 6 solves exactly this.</p>
<div class="callout warn"><p><strong>One snapshot convicts nobody.</strong> Take at least two, with load in between, and compare which classes <em>only grow</em>. A cache that has just started also grows, then stops when full.</p></div>

<h3>5. Heap dump: a photograph of all of memory</h3>
<p>A <strong>heap dump</strong> is a file (HPROF format) with every object, its field values and the references between them. The histogram is the inventory table; the dump photographs every box with the string tied to it.</p>
<table><thead><tr><th>How</th><th>When</th></tr></thead><tbody><tr><td><code>jcmd &lt;pid&gt; GC.heap_dump /path/app.hprof</code></td><td>On demand, process still alive</td></tr><tr><td><code>jmap -dump:live,format=b,file=app.hprof &lt;pid&gt;</code></td><td>The older habit, same file type</td></tr><tr><td><code>-XX:+HeapDumpOnOutOfMemoryError</code></td><td>Automatic at failure time, enabled in advance</td></tr></tbody></table>
<p><code>-XX:HeapDumpPath</code> says where to write. Without it, <code>java_pid&lt;number&gt;.hprof</code> lands in the process working directory. Point it at an existing directory and the JVM names the file:</p>
<pre><code class="language-bash">mkdir dumps
java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=dumps 03-oom-kinds.java heap</code></pre>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to dumps/java_pid73971.hprof ...
Heap dump file created [39437822 bytes in 0.015 secs]
caught: Java heap space (held 30 objects)
java_pid73971.hprof</div>
<p>Add <code>-XX:HeapDumpGzipLevel=1</code> to compress. In one run on the authoring machine the file went from about 39.4 MB to about 2.8 MB; the ratio depends on the data (these are empty byte arrays, so they compress very well; real data will do worse).</p>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to dumps/java_pid73993.hprof.gz ...
Heap dump file created [2774771 bytes in 0.102 secs]
caught: Java heap space (held 30 objects)</div>
<p>Forgot to enable it? <code>HeapDumpOnOutOfMemoryError</code> and <code>HeapDumpPath</code> are <em>manageable</em> flags (changeable at run time). For example, turn on the first: <code>jcmd &lt;pid&gt; VM.set_flag HeapDumpOnOutOfMemoryError true</code>, then check with <code>jcmd &lt;pid&gt; VM.flags</code>:</p>
<div class="out">Command executed successfully
…
-XX:+HeapDumpOnOutOfMemoryError
…</div>
<h4>What if memory runs out twice?</h4>
<p>Save as <code>04-oom-twice.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class OomTwice {
    public static void main(String[] args) {
        for (int attempt = 1; attempt &lt;= 2; attempt++) {
            try {
                List&lt;byte[]&gt; keep = new ArrayList&lt;&gt;();
                while (true) keep.add(new byte[1 &lt;&lt; 20]);
            } catch (OutOfMemoryError e) {
                System.out.println("attempt " + attempt + " caught " + e.getMessage());
            }
        }
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=twice.hprof 04-oom-twice.java
java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=twice.hprof 04-oom-twice.java</code></pre>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to twice.hprof ...
Heap dump file created [39301866 bytes in 0.015 secs]
attempt 1 caught Java heap space
attempt 2 caught Java heap space
--- run again, same file
java.lang.OutOfMemoryError: Java heap space
Dumping heap to twice.hprof ...
Unable to create twice.hprof: File exists
attempt 1 caught Java heap space
attempt 2 caught Java heap space</div>
<p>Two lessons. First: within one run only the <em>first</em> error gets a dump. Second: if the old file is still there the JVM <strong>does not overwrite it</strong>, and the new incident loses its evidence. Use a directory (names by pid) or clear old files. Note that in a container the pid often repeats after each restart (often it is 1), so names can still collide.</p>
<p>Run the same program with <code>-XX:+ExitOnOutOfMemoryError</code> and the JVM exits at the first error so Docker can start a clean process:</p>
<pre><code class="language-bash">java -Xmx64m -XX:+ExitOnOutOfMemoryError 04-oom-twice.java; echo "exit code &#36;?"</code></pre>
<div class="out">Terminating due to java.lang.OutOfMemoryError: Java heap space
exit code 3</div>
<h4>The attacker's view: a dump contains every secret</h4>
<p>A heap dump contains the database password, login tokens and customer data currently in memory. Whoever gets the file gets them. Check for yourself with <code>05-dump-secrets.java</code>:</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;

class DumpSecrets {
    static String dbPassword;   <span class="tok-comment">// pretend this came from application.properties</span>

    static void jcmd(String... args) throws Exception {
        var cmd = new java.util.ArrayList&lt;String&gt;();
        cmd.add("jcmd");
        cmd.add(String.valueOf(ProcessHandle.current().pid()));
        cmd.addAll(java.util.List.of(args));
        new ProcessBuilder(cmd).redirectErrorStream(true).start()
                .inputReader().lines().skip(1).forEach(System.out::println);
    }

    public static void main(String[] args) throws Exception {
        dbPassword = String.join("-", "MatKhau", "Demo", "2026");   <span class="tok-comment">// built at run time</span>
        Path dump = Path.of("secret-demo.hprof");
        Files.deleteIfExists(dump);
        jcmd("GC.heap_dump", dump.toAbsolutePath().toString());
        String raw = new String(Files.readAllBytes(dump), StandardCharsets.ISO_8859_1);
        System.out.println("header: " + raw.substring(0, 18));
        System.out.println("password found in dump: " + raw.contains(dbPassword));
        Files.delete(dump);
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx64m 05-dump-secrets.java</code></pre>
<div class="out">Heap dump file created [9388320 bytes in 0.019 secs]
header: JAVA PROFILE 1.0.2
password found in dump: true</div>
<p>A plain string search in the file is enough, no tool needed. So: never send dumps through group chat, never commit them to git, never upload them to third-party online analysers, delete them after use. Spring Boot Actuator has a <code>heapdump</code> endpoint that returns this very file over HTTP; by default only <code>health</code> is exposed on the web. What <code>management.endpoints.web.exposure.include=*</code> does depends on the version: before Spring Boot 3.5 it publishes <code>heapdump</code> along with everything else; from 3.5 the endpoint defaults to <code>access=none</code>, so it also takes granting access, e.g. <code>management.endpoint.heapdump.access=unrestricted</code>. Do neither on a public service.</p>

<h3>6. Shallow size, retained size and the dominator tree</h3>
<p><strong>Shallow size</strong> is the bytes of the object alone: header plus fields. <strong>Retained size</strong> is the number of bytes freed if that object disappeared: itself plus everything reachable <em>only</em> through it.</p>
<p>Think of a key ring: it weighs a few dozen grams (shallow), but lose it and you lose access to the whole room (retained). If your roommate also has a key, the room does not count against yours alone.</p>
<p><strong>Dominator</strong>: X dominates Y if <em>every</em> path from the GC roots to Y goes through X. The <strong>dominator tree</strong> hangs each object under its closest dominator. The retained size of X is the sum of shallow sizes of the whole branch under X.</p>
<p>The reference graph of the next example (<code>config</code> is referenced from <em>two</em> places):</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">GC_ROOT</span><span class="lz-v">points to <code>cache</code> and <code>report</code></span></div><div class="lz-layer"><span class="lz-k">cache</span><span class="lz-v">points to <code>entryA</code>, <code>entryB</code></span></div><div class="lz-layer"><span class="lz-k">entryA / entryB</span><span class="lz-v"><code>entryA</code> → <code>bytesA</code>; <code>entryB</code> → <code>bytesB</code> and <code>config</code></span></div><div class="lz-layer"><span class="lz-k">report</span><span class="lz-v">also points to <code>config</code></span></div></div>
<p>Instead of trusting the definition, compute it: remove object X, see what is still reachable, and what vanished is the retained set. Save as <code>06-retained.java</code>; the shallow numbers in it are made up to make addition easy:</p>
<pre><code class="language-java">import java.util.*;

class RetainedSize {
    record Node(String name, int shallow, List&lt;String&gt; refs) {}
    static final Map&lt;String, Node&gt; GRAPH = new LinkedHashMap&lt;&gt;();

    static void node(String name, int shallow, String... refs) {
        GRAPH.put(name, new Node(name, shallow, List.of(refs)));
    }

    <span class="tok-comment">// Everything reachable from GC_ROOT when the object "removed" does not exist</span>
    static Set&lt;String&gt; reachable(String removed) {
        Set&lt;String&gt; seen = new LinkedHashSet&lt;&gt;();
        Deque&lt;String&gt; todo = new ArrayDeque&lt;&gt;(List.of("GC_ROOT"));
        while (!todo.isEmpty()) {
            String n = todo.pop();
            if (n.equals(removed) || !seen.add(n)) continue;
            GRAPH.get(n).refs().forEach(todo::push);
        }
        return seen;
    }

    public static void main(String[] args) {
        node("GC_ROOT", 0, "cache", "report");
        node("cache", 48, "entryA", "entryB");
        node("entryA", 32, "bytesA");
        node("entryB", 32, "bytesB", "config");
        node("bytesA", 10_000, new String[0]);
        node("bytesB", 20_000, new String[0]);
        node("report", 24, "config");
        node("config", 5_000, new String[0]);

        Set&lt;String&gt; all = reachable(null);
        System.out.printf("%-8s %8s %9s  freed together%n", "object", "shallow", "retained");
        for (String x : all) {
            if (x.equals("GC_ROOT")) continue;
            Set&lt;String&gt; gone = new LinkedHashSet&lt;&gt;(all);
            gone.removeAll(reachable(x));
            int retained = gone.stream().mapToInt(n -&gt; GRAPH.get(n).shallow()).sum();
            System.out.printf("%-8s %8d %9d  %s%n", x, GRAPH.get(x).shallow(), retained, gone);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-retained.java</code></pre>
<div class="out">object    shallow  retained  freed together
report         24        24  [report]
config       5000      5000  [config]
cache          48     30112  [cache, entryB, bytesB, entryA, bytesA]
entryB         32     20032  [entryB, bytesB]
bytesB      20000     20000  [bytesB]
entryA         32     10032  [entryA, bytesA]
bytesA      10000     10000  [bytesA]</div>
<p>Read the table: <code>cache</code> weighs only 48 bytes but retains 30,112. <code>config</code> is <strong>not</strong> in the list of <code>cache</code> or <code>entryB</code>, because <code>report</code> also holds it: it hangs directly under the root in the dominator tree. Removing <code>report</code> frees only its own 24 bytes.</p>
<p>This program is easy to understand but slow (it walks the graph once per object). Real tools use an algorithm that builds the dominator tree once.</p>
<h4>Eclipse MAT: the heap dump reader</h4>
<p><strong>Eclipse MAT</strong> (Memory Analyzer Tool) is free software that opens <code>.hprof</code> files and computes retained sizes and the dominator tree. MAT is not installed on the authoring machine, so this part is <strong>described only, not run</strong>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Leak Suspects</span><span class="lz-d">A report of object groups holding much of the heap. A hint, not a verdict.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Dominator Tree</span><span class="lz-d">Sort by Retained Heap. Open the biggest branch until you reach your own class.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Path to GC Roots</span><span class="lz-d">Choose "exclude weak/soft references" so only the strings that really hold remain.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Match the code</span><span class="lz-d">Find the field in that chain and ask: who adds, and who should have removed?</span></div></div>
<p>MAT also runs without a UI, handy when the dump stays on a server (this needs MAT — not run here):</p>
<pre><code class="language-bash">./ParseHeapDump.sh app.hprof org.eclipse.mat.api:suspects</code></pre>
<p>Opening a large dump needs a lot of memory in MAT itself (adjust <code>-Xmx</code> in <code>MemoryAnalyzer.ini</code>). The <code>jhat</code> tool from old blog posts was removed in JDK 9.</p>

<h3>7. Without MAT: let JFR print the holding chain</h3>
<p>JDK Flight Recorder (JFR — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">lesson 12.2</a>) has the event <code>jdk.OldObjectSample</code>: it samples some long-lived objects. When dumped with <code>path-to-gc-roots=true</code>, each sample carries the <strong>reference chain</strong> back to a root. Save as <code>ChainLeak.java</code> (the demo file is <code>07-threadlocal-and-chain.java</code>):</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class ChainLeak {
    static class ReportBuffer { final byte[] data = new byte[100_000]; }
    static final ThreadLocal&lt;List&lt;ReportBuffer&gt;&gt; PER_THREAD = ThreadLocal.withInitial(ArrayList::new);
    static final List&lt;Object&gt; AUDIT_LOG = new ArrayList&lt;&gt;();
    static class AuditRecord { final byte[] body = new byte[2_000]; }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 0; i &lt; 20_000; i++) {
            AUDIT_LOG.add(new AuditRecord());                       <span class="tok-comment">// static leak</span>
            if (i % 100 == 0) pool.submit(() -&gt;
                    PER_THREAD.get().add(new ReportBuffer()));      <span class="tok-comment">// never remove()</span>
            if (i % 200 == 0) Thread.sleep(20);
        }
        Thread.sleep(2_000);
        <span class="tok-comment">// dump while the pool threads are still alive</span>
        new ProcessBuilder("jcmd", String.valueOf(ProcessHandle.current().pid()),
                "JFR.dump", "name=1", "filename=leak.jfr", "path-to-gc-roots=true")
                .inheritIO().start().waitFor();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("records=" + AUDIT_LOG.size());
    }
}</code></pre>
<pre><code class="language-bash">javac -d build ChainLeak.java
java -Xmx128m -XX:StartFlightRecording=settings=profile -cp build ChainLeak
jfr print --events jdk.OldObjectSample leak.jfr</code></pre>
<p>If a Homebrew JDK on macOS cannot find <code>jfr</code>, call it by its full path in the JDK <code>bin</code> directory. The output has many events; here is one for an <code>AuditRecord</code> (lines cut):</p>
<div class="out">jdk.OldObjectSample {
  objectSize = 2.0 kB
  object =  [
    byte[2000]
    body : ChainLeak$AuditRecord
    [549] : java.lang.Object[21079]
    elementData : java.util.ArrayList Size: 20000
    AUDIT_LOG : java.lang.Class Class Name: ChainLeak
  ]
  root = {
    description = "Thread Name: main"
    system = "Threads"
    type = "Stack Variable"
  }
  …</div>
<p>Read <strong>top to bottom = from the object back to its holder</strong>: a 2,000-byte array ← field <code>body</code> of <code>AuditRecord</code> ← an element of an <code>Object[]</code> ← <code>elementData</code> of an <code>ArrayList</code> of 20,000 ← the static field <code>AUDIT_LOG</code> of class <code>ChainLeak</code>. That is the link to cut. The <code>root</code> part tells where that walk started (this time the stack of thread <code>main</code>).</p>
<p><em>Wait, is the root a static field or a variable on a stack?</em> Both are on the way. JFR prints only <strong>one</strong> path it found, not every path. This one starts at a reference on the stack of <code>main</code>, which points to the <code>Class</code> object of <code>ChainLeak</code>, and only then goes through the static field:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">root</span><span class="lz-t">Stack of main</span><span class="lz-d">A reference held while main is still running.</span></div><div class="lz-step"><span class="lz-k">then</span><span class="lz-t">Class ChainLeak</span><span class="lz-d">The object that carries the class's static fields.</span></div><div class="lz-step"><span class="lz-k">cut here</span><span class="lz-t">AUDIT_LOG</span><span class="lz-d">The static field holding the ArrayList.</span></div><div class="lz-step"><span class="lz-k">leaked</span><span class="lz-t">20,000 records</span><span class="lz-d">Each AuditRecord and its byte array.</span></div></div>
<p>When <code>main</code> ends, that stack reference disappears, but the static field still holds the list for as long as the class stays loaded. So the link to cut is still <code>AUDIT_LOG</code>, not the stack of <code>main</code>.</p>
<p>And here is a <code>ReportBuffer</code> sample:</p>
<div class="out">jdk.OldObjectSample {
  objectSize = 97.7 kB
  object =  [
    byte[100000]
    data : ChainLeak$ReportBuffer
    [0] : java.lang.Object[73]
    elementData : java.util.ArrayList Size: 50
    value : java.lang.ThreadLocal$ThreadLocalMap$Entry
    [12] : java.lang.ThreadLocal$ThreadLocalMap$Entry[16]
    table : java.lang.ThreadLocal$ThreadLocalMap Size: 1
    threadLocals : java.lang.Thread Thread Name: pool-1-thread-2
  ]
  root = {
    description = N/A
    system = "Thread OopStorage"
    type = "Global Object Handle"
  }
  …</div>
<p>None of your static fields is at the end. The holder is a <strong>pool thread</strong>: <code>threadLocals</code> of the <code>Thread</code> → the <code>ThreadLocalMap</code> table → <code>Entry</code> → <code>value</code>. The source in <code>ThreadLocal.java</code> (nested class <code>ThreadLocalMap</code>) explains why:</p>
<pre><code class="language-java">static class Entry extends WeakReference&lt;ThreadLocal&lt;?&gt;&gt; {
    <span class="tok-comment">/** The value associated with this ThreadLocal. */</span>
    Object value;

    Entry(ThreadLocal&lt;?&gt; k, Object v) {
        super(k);
        value = v;
    }
}</code></pre>
<p>The key is a weak reference but <code>value</code> is strong. While the pool thread lives, so does <code>value</code> (details in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">lesson 9.5</a>). OldObjectSample is <em>sampling</em>: the number of events and which objects are picked change from run to run, and it does not replace a heap dump when you need a complete count.</p>

<h3>8. The four classic leaks: recognise them and cut the string</h3>
<table><thead><tr><th>Kind</th><th>Signature in the holding chain</th><th>How to cut</th></tr></thead><tbody><tr><td>Static cache</td><td>A <code>static</code> field → a very large <code>HashMap</code>/<code>ArrayList</code></td><td>Size limit, time to live (TTL)</td></tr><tr><td>Listener never removed</td><td>Event publisher → list → lambda or inner class</td><td>Remove at end of life</td></tr><tr><td>ThreadLocal in a pool</td><td><code>Thread.threadLocals</code> → <code>Entry.value</code></td><td><code>remove()</code> in <code>finally</code></td></tr><tr><td>Classloader</td><td>A long-lived root → object → class → old class loader</td><td>Clean up at shutdown, restart the process</td></tr></tbody></table>
<p><strong>Static cache.</strong> Student projects often have <code>static Map&lt;String, User&gt; cache</code> "to be fast". With 10 test accounts it is harmless. <em>What if</em> the key is the search text users type? An attacker sends a flood of random strings, each a new entry, until the service dies: a denial of service that needs no other vulnerability. A cache needs a ceiling. Minimal version (illustrative, and note it is <em>not</em> thread-safe):</p>
<pre><code class="language-java">Map&lt;String, Session&gt; cache = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
    @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Session&gt; e) {
        return size() &gt; 10_000;
    }
};</code></pre>
<p>Production usually uses a cache library (such as Caffeine) or Redis. Do not treat <code>WeakHashMap</code> as a cache: it drops an entry when the <em>key</em> is no longer held, not according to your memory needs, and if the value points back to the key the entry is never dropped.</p>
<p><strong>Listener.</strong> Subscribing without unsubscribing is like moving house without cancelling a home delivery. Make the subscribe method return the way to remove (illustrative):</p>
<pre><code class="language-java">AutoCloseable subscribe(Listener l) {
    listeners.add(l);
    return () -&gt; listeners.remove(l);   <span class="tok-comment">// keep l itself, not a new lambda</span>
}</code></pre>
<p><em>What if</em> you create a second, identical-looking lambda and remove that one?</p>
<pre><code class="language-java">Listener l2 = key -&gt; System.out.println(key);   <span class="tok-comment">// same text as l, another object</span>
listeners.remove(l2);                           <span class="tok-comment">// compiles, returns false</span></code></pre>
<p>Nothing is removed: <code>l2</code> is a different object, and lambdas do not define <code>equals</code> by content. (Writing the lambda directly inside <code>remove(...)</code> does not even compile, because the parameter type <code>Object</code> is not a functional interface.)</p>
<p><strong>ThreadLocal.</strong> Servers reuse threads, so "the thread dies and cleans up" never happens (illustrative):</p>
<pre><code class="language-java">CONTEXT.set(requestInfo);
try {
    chain.doFilter(request, response);
} finally {
    CONTEXT.remove();
}</code></pre>
<p><strong>Classloader.</strong> Each class holds its loader, and the loader holds every class it loaded. If a single object of the old application is still held by a shared thread or a JDK registry, the whole old application stays, and you see <code>Metaspace</code> grow after each redeploy. The demo and measurement are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">lesson 1.2</a>. In a heap dump, find the application class loader objects and run Path to GC Roots from the one that should be dead.</p>

<h3>How teams do it at work</h3>
<p><strong>Configure on day one</strong>, not after the incident. Example for a service in Docker (adapt the path; <code>/dumps</code> must be a volume — storage mounted from outside that survives the container — with room for a file about the size of the used heap):</p>
<pre><code class="language-bash">JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+HeapDumpOnOutOfMemoryError &#92;
  -XX:HeapDumpPath=/dumps -XX:+ExitOnOutOfMemoryError"</code></pre>
<p><strong>The second crash.</strong> Section 5 showed that the JVM does not overwrite an existing dump, and in a container the pid often repeats (<code>java_pid1.hprof</code>). With the configuration above alone, the second crash therefore leaves <em>no new dump</em>. Move the old file away before Java starts, with an entrypoint script (adapt the jar path):</p>
<pre><code class="language-bash">#!/bin/sh
DIR=/dumps
mkdir -p "$DIR/old"
for f in "$DIR"/*.hprof; do
  [ -e "$f" ] &amp;&amp; mv "$f" "$DIR/old/$(date +%Y%m%d-%H%M%S)-$(basename "$f")"
done
ls -t "$DIR"/old/*.hprof 2&gt;/dev/null | tail -n +3 | xargs -r rm --   <span class="tok-comment"># keep the 2 newest old dumps</span>
df -h "$DIR"                                                      <span class="tok-comment"># print free space to the log</span>
exec java -jar /app/app.jar</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">crash 1</span><span class="lz-t">java_pid1.hprof written</span><span class="lz-d">The JVM exits and the container restarts.</span></div><div class="lz-step"><span class="lz-k">restart</span><span class="lz-t">Script moves it to old/</span><span class="lz-d">The name is free again; the time prefix keeps copies apart.</span></div><div class="lz-step"><span class="lz-k">crash 2</span><span class="lz-t">A new dump is written</span><span class="lz-d">Both pieces of evidence survive.</span></div></div>
<p><code>exec</code> replaces the shell with Java, so Java receives the stop signal directly. The alternative is a job that ships dumps to secure, access-controlled storage and then deletes them.</p>
<div class="callout warn"><p><strong>A full volume also loses the dump.</strong> Each file is about as large as the used heap. Size the volume for the old copies you keep <em>plus</em> one new dump, alert on free space, and give each instance its own directory so they do not collide on names or move each other's files.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the message</span><span class="lz-d">Which OOM? Or was the container killed (137)?</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Check the heap bottom</span><span class="lz-d">Slow climb over hours, or one jump after one request?</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Two histograms</span><span class="lz-d">Smaller and less sensitive than a dump.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Dump one instance</span><span class="lz-d">Take it out of the load balancer first, since the process pauses.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Fix and prove</span><span class="lz-d">Re-run the load; the heap bottom must stay flat.</span></div></div>
<ul><li><strong>Code review:</strong> a <code>static</code> mutable collection raises "who removes, and what is the maximum?". For <code>add…Listener</code>, look for the <code>remove</code>. For <code>ThreadLocal.set</code>, look for the <code>finally</code>.</li><li><strong>JRE-only images</strong> often lack <code>jcmd</code>; decide in advance how you will collect evidence, not at 2 a.m.</li><li><strong>Run <code>jcmd</code></strong> as the same user as the Java process (in Docker: <code>docker exec</code>).</li><li><strong>Raising <code>-Xmx</code></strong> only buys time if the bottom still climbs, and the dump gets bigger.</li><li><strong>CTCache</strong> (the course project): cap the number of entries from the start, and keep a histogram command in the runbook.</li></ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Fresher) "Java has GC, so how can it leak?"</strong><br>Model answer: GC only collects objects unreachable from the GC roots. An object we no longer need but still reference may not be collected.<br>"Why" follow-up: why can't GC guess it is not needed? It cannot know what the code will read later; it can only be sure of one thing: unreachable means unreadable.<br>Common mistake: "because we forgot to call <code>System.gc()</code>".</p>
<p><strong>2. (1–2 years) "Histogram versus heap dump, which first?"</strong><br>Model answer: a histogram gives instances and bytes per class with no references; a dump has every object and reference. Histogram first to narrow the type, dump to learn who holds it.<br>"Why" follow-up: why does <code>byte[]</code> on top still prove nothing? The histogram counts shallow size and names no owner.<br>Common mistake: thinking a histogram is free; by default it runs a full GC.</p>
<p><strong>3. (3–4 years) "How can a 48-byte object retain a gigabyte? Can you add two retained sizes?"</strong><br>Model answer: retained is what is reachable only through it. Adding two retained sizes is not valid in general: if one dominates the other you count twice, and what they share is in neither.<br>"Why" follow-up: why can removing both objects free more than the sum of their two retained sizes? Shared things die only when every path to them is cut (like <code>config</code> above).<br>Common mistake: treating retained as shallow plus everything it points to.</p>
<p><strong>4. (3–4 years) "HeapDumpOnOutOfMemoryError was on, yet last night left no file. Why?"</strong><br>Model answer, list causes and how to rule them out: container killed with 137; a direct buffer error; an old file with the same name, not overwritten; disk full or no write permission; file inside a deleted container because no volume was mounted.<br>"Why" follow-up: why add <code>ExitOnOutOfMemoryError</code>? After an OOM a thread may have died halfway, leaving partial data; a clean restart is safer.<br>Common mistake: proposing <code>catch (OutOfMemoryError e)</code> and carrying on.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-histogram-leak.java</code>. Note the <code>LeakyCtCache$Session</code> count in both snapshots.</li><li>Fix it: cap <code>CACHE</code> at 1,000 entries with <code>removeEldestEntry</code> (create a <code>LinkedHashMap</code> instead) and stop adding listeners. Run again.</li><li>Run <code>06-retained.java</code>, delete the edge <code>report → config</code>, predict the new retained size of <code>cache</code> before running.</li><li>Compile and run <code>ChainLeak</code>, add <code>finally { PER_THREAD.remove(); }</code> to the task given to the pool, record and print the events again.</li></ol><p><strong>Done when:</strong> step 2 shows 1,000 <code>Session</code> objects in both snapshots; step 3 matches your prediction of 35,112; step 4 shows no <code>ReportBuffer</code> event whose chain passes through <code>ThreadLocalMap$Entry</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">GC root</span><span class="v">A starting point for deciding which objects are alive.</span></div><div class="kv"><span class="k">Live set</span><span class="v">What remains in the heap after GC.</span></div><div class="kv"><span class="k">Class histogram</span><span class="v">Instances and bytes per class.</span></div><div class="kv"><span class="k">Heap dump</span><span class="v">A file with all objects and references.</span></div><div class="kv"><span class="k">Shallow size</span><span class="v">Bytes of one object alone.</span></div><div class="kv"><span class="k">Retained size</span><span class="v">Bytes freed if the object disappeared.</span></div><div class="kv"><span class="k">Dominator tree</span><span class="v">A tree of "who is the only door to whom".</span></div><div class="kv"><span class="k">Path to GC roots</span><span class="v">The reference chain currently holding an object.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>A Java leak is an unneeded object that is still reachable; the fix is cutting the right link.</li><li>Read the text after <code>OutOfMemoryError:</code> first; not every kind writes a heap dump.</li><li>Repeated histograms show which <em>type</em> grows; a dump and the path to roots show <em>who holds it</em>.</li><li>Retained size, not shallow size, says which object is really expensive.</li><li>The four usual suspects: static cache, listeners, ThreadLocal in pools, class loaders.</li><li>A heap dump contains secrets: protect it like a copy of your database.</li></ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Troubleshooting Guide</span><span class="lc-sub">Oracle's official guide, with a chapter on memory leaks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">The jcmd command (JDK 21)</span><span class="lc-sub">Reference for GC.class_histogram, GC.heap_dump, VM.set_flag.</span></span>
</a>
<a class="link-card" href="https://www.eclipse.org/mat/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Eclipse Memory Analyzer</span><span class="lc-sub">Download MAT and open your own .hprof files.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Chẩn đoán production</span>
<h2>Rò rỉ trong Java là một sợi dây tham chiếu chưa ai cắt, và heap dump cho bạn thấy sợi dây đó</h2>
<p class="lead">Dịch vụ chạy tốt buổi sáng, tối thì chết với <code>OutOfMemoryError</code> (lỗi hết bộ nhớ). Bài này dạy bạn đọc đúng thông điệp lỗi, đếm đối tượng bằng histogram (bảng đếm), chụp heap dump (ảnh chụp bộ nhớ), rồi lần ra ai đang giữ chúng.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Gỡ lỗi 8.4</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs5-on">PRO192 CS.5</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a>: rò rỉ là đối tượng còn với tới được dù không còn cần; heap tăng mãi qua nhiều lần chụp là dấu hiệu. Trần bộ nhớ container và mã thoát 137 đã có ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-5-gioi-han">HĐH 8.5</a>. Sáu thông điệp <code>OutOfMemoryError</code> đã liệt kê ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a>. Bài này đi sâu: <strong>lấy bằng chứng nào, đọc nó thế nào, và lần ra chuỗi giữ</strong>.</p></div>

<h3>1. Rò rỉ là gì: sợi dây từ gốc GC</h3>
<p>Hãy nghĩ tới phòng trọ. Người thu gom ve chai (bộ gom rác — garbage collector, GC) chỉ được lấy món đồ <em>không còn ai nắm dây</em>. Bạn quên một thùng giấy cũ nhưng nó vẫn buộc dây vào chân giường: người ta không được đụng vào. Mỗi tối thêm một thùng, một tháng sau hết chỗ ngủ.</p>
<p><strong>GC root</strong> (gốc của bộ gom rác) là những chỗ JVM coi là "chắc chắn đang dùng": biến cục bộ trong ngăn xếp của luồng đang sống, bản thân luồng đang sống, trường static của lớp đã nạp, tham chiếu do mã native giữ. Đối tượng nào đi từ một gốc theo các tham chiếu mạnh mà tới được thì sống. <strong>Rò rỉ bộ nhớ</strong> (memory leak) là: tới được, nhưng chương trình sẽ không bao giờ dùng nữa.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GC root</div><div class="lz-nsub">Ví dụ trường static của một lớp, hoặc luồng trong thread pool (nhóm luồng dùng lại).</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vật chứa chỉ biết phình</div><div class="lz-nsub">Map, List, ThreadLocalMap… không có luật xoá.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phần tử</div><div class="lz-nsub">Một session, một listener, một bản ghi nhật ký.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu nặng đi kèm</div><div class="lz-nsub">Thường là <code>byte[]</code>: nội dung chuỗi, bộ đệm, tệp đọc vào.</div></div></div></div>
<p>Muốn sửa rò rỉ, bạn phải trả lời đúng một câu: <strong>mắt xích nào trong chuỗi này lẽ ra phải đứt?</strong> Mọi công cụ dưới đây chỉ để trả lời câu đó.</p>

<h3>2. Đọc OutOfMemoryError: phần sau dấu hai chấm quyết định bằng chứng cần lấy</h3>
<table><thead><tr><th>Thông điệp</th><th>Vùng đang cạn</th><th>Bằng chứng nên lấy trước</th></tr></thead><tbody><tr><td><code>Java heap space</code></td><td>Heap (vùng chứa đối tượng)</td><td>Heap dump, histogram</td></tr><tr><td><code>GC overhead limit exceeded</code></td><td>Heap, GC làm việc nhiều mà thu được rất ít (Parallel GC; với G1 mặc định của JDK 21 thường chỉ thấy <code>Java heap space</code>)</td><td>Log GC và heap dump</td></tr><tr><td><code>Requested array size exceeds VM limit</code></td><td>Một lần xin mảng quá lớn</td><td>Stack trace: dòng nào tính ra độ dài đó</td></tr><tr><td><code>Metaspace</code></td><td>Vùng chứa thông tin lớp, ngoài heap</td><td><code>jcmd VM.classloaders</code>, rồi heap dump</td></tr><tr><td><code>Cannot reserve … direct buffer memory</code></td><td>Direct buffer (bộ đệm ngoài heap)</td><td>Stack trace, thư viện I/O, <code>-XX:MaxDirectMemorySize</code></td></tr><tr><td><code>unable to create native thread</code></td><td>Bộ nhớ native hoặc trần số luồng của HĐH</td><td>Thread dump, đếm luồng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">bài 12.3</a>)</td></tr></tbody></table>
<h4>Chạy thử từng bước: loại nào tự sinh heap dump?</h4>
<p>Cờ <code>-XX:+HeapDumpOnOutOfMemoryError</code> bảo JVM tự ghi heap dump khi hết bộ nhớ. Nhiều người nghĩ nó bắt được mọi loại. Hãy thử. Lưu thành <code>03-oom-kinds.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.MethodHandles;
import java.nio.ByteBuffer;
import java.util.*;

class OomKinds {
    public static void main(String[] args) throws Exception {
        List&lt;Object&gt; keep = new ArrayList&lt;&gt;();
        try {
            switch (args[0]) {
                case "heap" -&gt; { while (true) keep.add(new byte[1 &lt;&lt; 20]); }
                case "array" -&gt; keep.add(new int[Integer.MAX_VALUE]);
                case "direct" -&gt; { while (true) keep.add(ByteBuffer.allocateDirect(1 &lt;&lt; 20)); }
                case "meta" -&gt; {
                    byte[] code = OomKinds.class.getClassLoader()
                            .getResourceAsStream("Empty.class").readAllBytes();
                    var lookup = MethodHandles.lookup();
                    while (true) keep.add(lookup.defineHiddenClass(code, true).lookupClass());
                }
                default -&gt; throw new IllegalArgumentException(args[0]);
            }
        } catch (OutOfMemoryError e) {
            int n = keep.size();
            keep.clear();                       <span class="tok-comment">// giải phóng để còn chỗ mà in</span>
            System.out.println("caught: " + e.getMessage() + " (held " + n + " objects)");
        }
    }
}
class Empty {}</code></pre>
<pre><code class="language-bash">for k in heap array direct meta; do
  java -Xmx64m -XX:MaxDirectMemorySize=16m -XX:MaxMetaspaceSize=32m &#92;
       -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=oom-$k.hprof 03-oom-kinds.java $k
done</code></pre>
<p>Output của <code>heap</code> và <code>array</code> (JDK 21.0.9, macOS arm64; kích thước và thời gian trên máy bạn sẽ khác):</p>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to oom-heap.hprof ...
Heap dump file created [39438214 bytes in 0.016 secs]
caught: Java heap space (held 30 objects)
java.lang.OutOfMemoryError: Requested array size exceeds VM limit
Dumping heap to oom-array.hprof ...
Heap dump file created [18157224 bytes in 0.022 secs]
caught: Requested array size exceeds VM limit (held 0 objects)</div>
<p>Còn đây là <code>direct</code> rồi <code>meta</code>:</p>
<div class="out">caught: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 15736832, limit: 16777216) (held 15 objects)
java.lang.OutOfMemoryError: Metaspace
Dumping heap to oom-meta.hprof ...
Heap dump file created [9780650 bytes in 0.016 secs]
caught: Metaspace (held 11192 objects)</div>
<p>Đọc kỹ ba điều:</p>
<ul><li><code>direct</code> <strong>không có dòng "Dumping heap"</strong>. Lỗi này không sinh heap dump dù cờ đã bật.</li><li>JVM ghi dump <em>ngay lúc ném lỗi</em>, trước khi khối <code>catch</code> chạy. Bắt lỗi không làm mất dump.</li><li>Ca <code>array</code> có dump nhưng heap chẳng đầy gì: chương trình không giữ đối tượng nào. Có tệp dump chưa chắc là có rò rỉ.</li></ul>
<p><strong>Bên trong JDK:</strong> vì sao <code>direct</code> khác? Thông điệp đó do chính mã Java trong thư viện tạo ra, ở lớp <code>java.nio.Bits</code>. Nhìn bằng <code>javap -c -p java.nio.Bits</code> (lọc ra vài dòng):</p>
<div class="out">88:  static void reserveMemory(long, long);
161:     159: new           #101                // class java/lang/OutOfMemoryError
166:     170: ldc           #106                // String Cannot reserve
182:     212: invokespecial #134                // Method java/lang/OutOfMemoryError."&lt;init&gt;":(Ljava/lang/String;)V</div>
<p>Bạn thấy lệnh <code>new</code> một <code>OutOfMemoryError</code> ngay trong <code>reserveMemory</code>: một đối tượng lỗi được tạo như mọi exception khác. Thí nghiệm cho thấy đường này không kích hoạt cờ tự dump. Hai loại <code>GC overhead limit exceeded</code> và <code>unable to create native thread</code> bài này <em>không thử</em> (loại sau có thể làm treo cả máy bạn).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Đã bật HeapDumpOnOutOfMemoryError thì sự cố nào về bộ nhớ cũng có tệp để mổ."</strong> Không. Lỗi direct buffer không sinh dump (đo ở trên). Container bị nhân hệ điều hành giết (OOMKilled, mã 137) cũng không: tiến trình chết trước khi JVM kịp làm gì. Cách tránh: theo dõi thêm RSS (bộ nhớ thật của tiến trình) và bộ nhớ ngoài heap, và đọc đúng thông điệp trước khi đi tìm tệp.</p></div>

<h3>3. Rò rỉ hay chỉ là heap nhỏ? Nhìn đáy của răng cưa</h3>
<p>Heap đang dùng lên xuống như răng cưa là bình thường: rác sinh ra rồi được dọn. Thứ cần nhìn là <strong>live set</strong> (phần còn sống sau khi GC dọn xong) — đáy của răng cưa. Giống bàn học: tối nào cũng dọn, nếu mỗi lần dọn xong mặt bàn vẫn đầy hơn hôm trước thì có thứ bạn không chịu vứt.</p>
<p>Lưu thành <code>02-sawtooth.java</code>. Chế độ <code>bounded</code> dùng <code>LinkedHashMap</code> + <code>removeEldestEntry</code> (đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">bài 3.3</a>) để giữ tối đa 2.000 mục:</p>
<pre><code class="language-java">import java.util.*;

class LiveSetTrend {
    static final Map&lt;Integer, byte[]&gt; UNBOUNDED = new HashMap&lt;&gt;();
    static final Map&lt;Integer, byte[]&gt; BOUNDED = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry&lt;Integer, byte[]&gt; e) {
            return size() &gt; 2_000;
        }
    };

    static long usedAfterGcMiB() {
        System.gc();
        Runtime r = Runtime.getRuntime();
        return (r.totalMemory() - r.freeMemory()) &gt;&gt; 20;
    }

    public static void main(String[] args) {
        Map&lt;Integer, byte[]&gt; cache = args.length &gt; 0 &amp;&amp; args[0].equals("bounded") ? BOUNDED : UNBOUNDED;
        int id = 0;
        for (int round = 1; round &lt;= 6; round++) {
            for (int i = 0; i &lt; 5_000; i++, id++) {
                cache.put(id, new byte[2048]);
                byte[] temp = new byte[10_000];   <span class="tok-comment">// rác sống ngắn</span>
            }
            System.out.println("round " + round + ": entries=" + cache.size()
                    + "  used after GC=" + usedAfterGcMiB() + " MiB");
        }
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx128m 02-sawtooth.java unbounded
java -Xmx128m 02-sawtooth.java bounded</code></pre>
<p>Cache không giới hạn:</p>
<div class="out">round 1: entries=5000  used after GC=14 MiB
round 2: entries=10000  used after GC=23 MiB
round 3: entries=15000  used after GC=34 MiB
round 4: entries=20000  used after GC=44 MiB
round 5: entries=25000  used after GC=54 MiB
round 6: entries=30000  used after GC=64 MiB</div>
<p>Cache có giới hạn:</p>
<div class="out">round 1: entries=2000  used after GC=8 MiB
round 2: entries=2000  used after GC=7 MiB
round 3: entries=2000  used after GC=7 MiB
round 4: entries=2000  used after GC=7 MiB
round 5: entries=2000  used after GC=7 MiB
round 6: entries=2000  used after GC=7 MiB</div>
<p>Đáy tăng đều ở bản đầu (14 → 64 MiB), đứng yên ở bản sau. Đây là một lần chạy trên máy soạn; con số của bạn sẽ khác nhưng hình dạng thì giống. <code>System.gc()</code> chỉ dùng để làm thí nghiệm; trên production bạn xem "heap sau GC" trong log GC hoặc dashboard.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Quan sát</span><span class="lz-t">Heap sau mỗi lần GC</span><span class="lz-d">Xem qua log GC (bài 1.4), JFR hoặc biểu đồ giám sát.</span></div><div class="lz-step"><span class="lz-k">Đáy đi ngang</span><span class="lz-t">Chưa thấy rò rỉ</span><span class="lz-d">Nếu vẫn hết bộ nhớ: heap quá nhỏ, tải tăng, hoặc một request nạp quá nhiều dữ liệu một lúc.</span></div><div class="lz-step"><span class="lz-k">Đáy leo mãi</span><span class="lz-t">Nghi rò rỉ</span><span class="lz-d">Chụp histogram nhiều lần để biết LOẠI đối tượng nào tăng.</span></div></div>
<p>So với Node.js: ý tưởng y hệt trên V8, bạn so hai heap snapshot (ảnh chụp heap). Khác ở trần: trong JVM trần heap là <code>-Xmx</code> hoặc <code>MaxRAMPercentage</code>, còn Node dùng <code>--max-old-space-size</code>. Node cũng có cờ tự chụp khi gần đầy là <code>--heapsnapshot-near-heap-limit</code>.</p>

<h3>4. Histogram: đếm đối tượng theo lớp</h3>
<p><strong>Class histogram</strong> (bảng thống kê theo lớp) cho biết mỗi lớp có bao nhiêu đối tượng và tổng bao nhiêu byte. Giống bảng kiểm kê kho: 20.000 thùng loại A, 3 thùng loại B. Lệnh là <code>jcmd &lt;pid&gt; GC.class_histogram</code>, trong đó <code>pid</code> là mã tiến trình (liệt kê bằng <code>jcmd -l</code>). Trợ giúp của hai lệnh quan trọng, lấy từ chính JDK 21:</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; help GC.heap_dump
jcmd &lt;pid&gt; help GC.class_histogram</code></pre>
<div class="out">GC.heap_dump
Impact: High: Depends on Java heap size and content. Request a full GC unless the '-all' option is specified.
Syntax : GC.heap_dump [options] &lt;filename&gt;
	-all : [optional] Dump all objects, including unreachable objects (BOOLEAN, false)
	-gz : [optional] If specified, the heap dump is written in gzipped format using the given compression level. 1 (recommended) is the fastest, 9 the strongest compression. (INT, 1)
	-overwrite : [optional] If specified, the dump file will be overwritten if it exists (BOOLEAN, false)</div>
<p>Hai dòng phải nhớ: <strong>Impact: High</strong> (tác động lớn, tuỳ kích thước heap), và mặc định chỉ tính đối tượng còn sống nên JVM chạy một lần full GC (dọn toàn bộ heap) trước. Lưu chương trình sau thành <code>01-histogram-leak.java</code>. Nó có hai rò rỉ và tự gọi <code>jcmd</code> lên chính mình:</p>
<pre><code class="language-java">import java.util.*;

class LeakyCtCache {
    record Session(String userId, byte[] payload) {}
    interface Listener { void onEvent(String key); }

    <span class="tok-comment">// Rò rỉ 1: cache static chỉ biết phình ra</span>
    static final Map&lt;String, Session&gt; CACHE = new HashMap&lt;&gt;();
    <span class="tok-comment">// Rò rỉ 2: listener được đăng ký mà không bao giờ gỡ</span>
    static final List&lt;Listener&gt; LISTENERS = new ArrayList&lt;&gt;();

    static void handleRequest(int id) {
        CACHE.put("req-" + id, new Session("user-" + id, new byte[1024]));
        byte[] buffer = new byte[512];
        LISTENERS.add(key -&gt; { if (buffer.length == 0) System.out.println(key); });
    }

    static void histogram(String title) throws Exception {
        String pid = String.valueOf(ProcessHandle.current().pid());
        Process p = new ProcessBuilder("jcmd", pid, "GC.class_histogram").start();
        System.out.println("=== " + title + " ===");
        p.inputReader().lines()
            .filter(l -&gt; l.contains("num ") || l.contains("[B") || l.contains("LeakyCtCache")
                      || l.contains("java.util.HashMap$Node ") || l.startsWith("Total"))
            .forEach(System.out::println);
        p.waitFor();
    }

    public static void main(String[] args) throws Exception {
        int id = 0;
        for (; id &lt; 5_000; id++) handleRequest(id);
        histogram("after 5000 requests");
        for (; id &lt; 20_000; id++) handleRequest(id);
        histogram("after 20000 requests");
    }
}</code></pre>
<pre><code class="language-bash">java 01-histogram-leak.java</code></pre>
<div class="out">=== after 5000 requests ===
 num     #instances         #bytes  class name (module)
   1:         37089        9323056  [B (java.base@21.0.9)
   4:          9566         306112  java.util.HashMap$Node (java.base@21.0.9)
  10:          5000         120000  LeakyCtCache$Session
  14:          5000          80000  LeakyCtCache$$Lambda/0x0000008001165800
 666:             1             16  LeakyCtCache$$Lambda/0x0000008001165a28
 667:             1             16  LeakyCtCache$$Lambda/0x0000008001165c78
Total        130920       12994304
=== after 20000 requests ===
 num     #instances         #bytes  class name (module)
   1:         97096       33763336  [B (java.base@21.0.9)
   3:         24566         786112  java.util.HashMap$Node (java.base@21.0.9)
   4:         20000         480000  LeakyCtCache$Session
   6:         20000         320000  LeakyCtCache$$Lambda/0x0000008001165800
 666:             1             16  LeakyCtCache$$Lambda/0x0000008001165a28
 667:             1             16  LeakyCtCache$$Lambda/0x0000008001165c78
Total        265829       39533368</div>
<p>Cách đọc, từng bước:</p>
<ul><li><code>[B</code> là <code>byte[]</code>. Tương tự <code>[C</code> là <code>char[]</code>, <code>[I</code> là <code>int[]</code>, <code>[Ljava.lang.Object;</code> là <code>Object[]</code>.</li><li><code>[B</code> đứng đầu là chuyện thường: nội dung của mọi <code>String</code> cũng nằm trong <code>byte[]</code>. Nó nói "tốn ở đâu", chưa nói "tại ai".</li><li>Dòng đáng giá là <strong>lớp của chính bạn</strong>. <code>LeakyCtCache$Session</code> đi từ 5.000 lên 20.000, đúng bằng số request: không có cái nào được thả.</li><li>Lớp có tên <code>$$Lambda</code> là lambda (hàm viết tắt). 20.000 bản còn sống nghĩa là 20.000 listener chưa gỡ.</li><li><code>HashMap$Node</code> tăng đúng 15.000 (9.566 → 24.566), khớp 15.000 request thêm vào map.</li></ul>
<p>Để ý lambda: 320.000 byte chia 20.000 là 16 byte một cái. Bé tí. Nhưng mỗi cái bắt (capture) một biến <code>buffer</code> 512 byte, nên nó giữ nhiều hơn thế. Histogram <strong>chỉ đếm kích thước của riêng đối tượng</strong>, không đếm những gì nó kéo theo. Mục 6 giải quyết đúng chỗ này.</p>
<div class="callout warn"><p><strong>Một tấm ảnh không kết tội được ai.</strong> Chụp ít nhất hai lần, cách nhau một khoảng có tải, rồi so lớp nào <em>chỉ tăng</em>. Một cache vừa khởi động cũng tăng, rồi dừng khi đầy.</p></div>

<h3>5. Heap dump: ảnh chụp toàn bộ bộ nhớ</h3>
<p><strong>Heap dump</strong> là tệp (định dạng HPROF) ghi mọi đối tượng, giá trị trường và tham chiếu giữa chúng. Histogram là bảng đếm kho; heap dump là chụp ảnh từng thùng kèm sợi dây buộc nó.</p>
<table><thead><tr><th>Cách lấy</th><th>Khi nào</th></tr></thead><tbody><tr><td><code>jcmd &lt;pid&gt; GC.heap_dump /duong/dan/app.hprof</code></td><td>Chủ động, tiến trình còn sống</td></tr><tr><td><code>jmap -dump:live,format=b,file=app.hprof &lt;pid&gt;</code></td><td>Thói quen cũ, cùng loại tệp</td></tr><tr><td><code>-XX:+HeapDumpOnOutOfMemoryError</code></td><td>Tự động lúc sự cố, bật sẵn từ đầu</td></tr></tbody></table>
<p><code>-XX:HeapDumpPath</code> chỉ nơi ghi. Không đặt thì tệp <code>java_pid&lt;số&gt;.hprof</code> nằm ở thư mục làm việc của tiến trình. Trỏ vào một thư mục có sẵn thì JVM tự đặt tên:</p>
<pre><code class="language-bash">mkdir dumps
java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=dumps 03-oom-kinds.java heap</code></pre>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to dumps/java_pid73971.hprof ...
Heap dump file created [39437822 bytes in 0.015 secs]
caught: Java heap space (held 30 objects)
java_pid73971.hprof</div>
<p>Thêm <code>-XX:HeapDumpGzipLevel=1</code> để nén. Trong một lần chạy trên máy soạn, tệp từ khoảng 39,4 MB xuống khoảng 2,8 MB; mức nén tuỳ dữ liệu (ở đây toàn mảng byte rỗng nên nén rất tốt, dữ liệu thật sẽ kém hơn).</p>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to dumps/java_pid73993.hprof.gz ...
Heap dump file created [2774771 bytes in 0.102 secs]
caught: Java heap space (held 30 objects)</div>
<p>Quên bật cờ từ đầu? <code>HeapDumpOnOutOfMemoryError</code> và <code>HeapDumpPath</code> là cờ <em>manageable</em> (đổi được lúc đang chạy). Ví dụ bật cờ thứ nhất: <code>jcmd &lt;pid&gt; VM.set_flag HeapDumpOnOutOfMemoryError true</code>, rồi kiểm bằng <code>jcmd &lt;pid&gt; VM.flags</code>:</p>
<div class="out">Command executed successfully
…
-XX:+HeapDumpOnOutOfMemoryError
…</div>
<h4>Nếu hết bộ nhớ hai lần thì sao?</h4>
<p>Lưu thành <code>04-oom-twice.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class OomTwice {
    public static void main(String[] args) {
        for (int attempt = 1; attempt &lt;= 2; attempt++) {
            try {
                List&lt;byte[]&gt; keep = new ArrayList&lt;&gt;();
                while (true) keep.add(new byte[1 &lt;&lt; 20]);
            } catch (OutOfMemoryError e) {
                System.out.println("attempt " + attempt + " caught " + e.getMessage());
            }
        }
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=twice.hprof 04-oom-twice.java
java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=twice.hprof 04-oom-twice.java</code></pre>
<div class="out">java.lang.OutOfMemoryError: Java heap space
Dumping heap to twice.hprof ...
Heap dump file created [39301866 bytes in 0.015 secs]
attempt 1 caught Java heap space
attempt 2 caught Java heap space
--- run again, same file
java.lang.OutOfMemoryError: Java heap space
Dumping heap to twice.hprof ...
Unable to create twice.hprof: File exists
attempt 1 caught Java heap space
attempt 2 caught Java heap space</div>
<p>Hai bài học. Một: trong một lần chạy, chỉ lỗi <em>đầu tiên</em> có dump. Hai: tệp cũ còn đó thì JVM <strong>không ghi đè</strong>, và sự cố mới mất bằng chứng. Hãy dùng thư mục (tên theo pid) hoặc dọn tệp cũ. Lưu ý: trong container, pid thường lặp lại sau mỗi lần khởi động (hay là 1), nên tên cũng có thể trùng.</p>
<p>Chạy cùng chương trình với <code>-XX:+ExitOnOutOfMemoryError</code> thì JVM thoát ngay ở lỗi đầu để Docker khởi động lại một tiến trình sạch:</p>
<pre><code class="language-bash">java -Xmx64m -XX:+ExitOnOutOfMemoryError 04-oom-twice.java; echo "exit code &#36;?"</code></pre>
<div class="out">Terminating due to java.lang.OutOfMemoryError: Java heap space
exit code 3</div>
<h4>Góc kẻ xấu: dump chứa mọi bí mật</h4>
<p>Heap dump có cả mật khẩu cơ sở dữ liệu, token đăng nhập, dữ liệu khách hàng đang nằm trong bộ nhớ. Ai lấy được tệp là lấy được chúng. Tự kiểm bằng <code>05-dump-secrets.java</code>:</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;

class DumpSecrets {
    static String dbPassword;   <span class="tok-comment">// giả sử đọc từ application.properties</span>

    static void jcmd(String... args) throws Exception {
        var cmd = new java.util.ArrayList&lt;String&gt;();
        cmd.add("jcmd");
        cmd.add(String.valueOf(ProcessHandle.current().pid()));
        cmd.addAll(java.util.List.of(args));
        new ProcessBuilder(cmd).redirectErrorStream(true).start()
                .inputReader().lines().skip(1).forEach(System.out::println);
    }

    public static void main(String[] args) throws Exception {
        dbPassword = String.join("-", "MatKhau", "Demo", "2026");   <span class="tok-comment">// ghép lúc chạy</span>
        Path dump = Path.of("secret-demo.hprof");
        Files.deleteIfExists(dump);
        jcmd("GC.heap_dump", dump.toAbsolutePath().toString());
        String raw = new String(Files.readAllBytes(dump), StandardCharsets.ISO_8859_1);
        System.out.println("header: " + raw.substring(0, 18));
        System.out.println("password found in dump: " + raw.contains(dbPassword));
        Files.delete(dump);
    }
}</code></pre>
<pre><code class="language-bash">java -Xmx64m 05-dump-secrets.java</code></pre>
<div class="out">Heap dump file created [9388320 bytes in 0.019 secs]
header: JAVA PROFILE 1.0.2
password found in dump: true</div>
<p>Chỉ cần tìm chuỗi trong tệp là thấy, chưa cần công cụ gì. Vì vậy: không gửi dump qua chat nhóm, không commit vào git, không tải lên trang phân tích trực tuyến của bên thứ ba, xoá sau khi dùng. Spring Boot Actuator có endpoint <code>heapdump</code> trả nguyên tệp này qua HTTP; mặc định chỉ <code>health</code> được mở ra web. Tác dụng của <code>management.endpoints.web.exposure.include=*</code> tuỳ phiên bản: trước Spring Boot 3.5, nó phơi luôn <code>heapdump</code> cùng mọi endpoint khác; từ 3.5, endpoint này mặc định <code>access=none</code>, nên còn phải cấp quyền truy cập, ví dụ <code>management.endpoint.heapdump.access=unrestricted</code>. Cả hai việc đều không nên làm ở dịch vụ công khai.</p>

<h3>6. Shallow size, retained size và cây dominator</h3>
<p><strong>Shallow size</strong> (kích thước nông) là byte của riêng đối tượng: header (phần đầu quản lý) + các trường. <strong>Retained size</strong> (kích thước giữ lại) là số byte sẽ được giải phóng nếu đối tượng đó biến mất: chính nó cộng mọi thứ <em>chỉ</em> tới được qua nó.</p>
<p>Liên tưởng chùm chìa khoá: chùm chìa nhẹ vài chục gam (shallow), nhưng mất nó thì bạn mất đường vào cả phòng trọ (retained). Nếu bạn cùng phòng cũng có chìa, phòng đó không tính riêng cho bạn.</p>
<p><strong>Dominator</strong> (đối tượng chi phối): X chi phối Y nếu <em>mọi</em> đường từ GC root tới Y đều đi qua X. <strong>Dominator tree</strong> (cây chi phối) treo mỗi đối tượng dưới đối tượng chi phối gần nó nhất. Retained size của X là tổng shallow size của cả nhánh dưới X.</p>
<p>Đồ thị tham chiếu của ví dụ sắp chạy (<code>config</code> được <em>hai</em> nơi trỏ tới):</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">GC_ROOT</span><span class="lz-v">trỏ tới <code>cache</code> và <code>report</code></span></div><div class="lz-layer"><span class="lz-k">cache</span><span class="lz-v">trỏ tới <code>entryA</code>, <code>entryB</code></span></div><div class="lz-layer"><span class="lz-k">entryA / entryB</span><span class="lz-v"><code>entryA</code> → <code>bytesA</code>; <code>entryB</code> → <code>bytesB</code> và <code>config</code></span></div><div class="lz-layer"><span class="lz-k">report</span><span class="lz-v">cũng trỏ tới <code>config</code></span></div></div>
<p>Thay vì tin định nghĩa, hãy tính bằng tay máy: bỏ đối tượng X, xem còn với tới được gì, phần mất đi chính là retained set (tập bị giữ). Lưu thành <code>06-retained.java</code>; các số shallow trong đó là số tự đặt cho dễ cộng:</p>
<pre><code class="language-java">import java.util.*;

class RetainedSize {
    record Node(String name, int shallow, List&lt;String&gt; refs) {}
    static final Map&lt;String, Node&gt; GRAPH = new LinkedHashMap&lt;&gt;();

    static void node(String name, int shallow, String... refs) {
        GRAPH.put(name, new Node(name, shallow, List.of(refs)));
    }

    <span class="tok-comment">// Những gì còn với tới được từ GC_ROOT nếu đối tượng "removed" không tồn tại</span>
    static Set&lt;String&gt; reachable(String removed) {
        Set&lt;String&gt; seen = new LinkedHashSet&lt;&gt;();
        Deque&lt;String&gt; todo = new ArrayDeque&lt;&gt;(List.of("GC_ROOT"));
        while (!todo.isEmpty()) {
            String n = todo.pop();
            if (n.equals(removed) || !seen.add(n)) continue;
            GRAPH.get(n).refs().forEach(todo::push);
        }
        return seen;
    }

    public static void main(String[] args) {
        node("GC_ROOT", 0, "cache", "report");
        node("cache", 48, "entryA", "entryB");
        node("entryA", 32, "bytesA");
        node("entryB", 32, "bytesB", "config");
        node("bytesA", 10_000, new String[0]);
        node("bytesB", 20_000, new String[0]);
        node("report", 24, "config");
        node("config", 5_000, new String[0]);

        Set&lt;String&gt; all = reachable(null);
        System.out.printf("%-8s %8s %9s  freed together%n", "object", "shallow", "retained");
        for (String x : all) {
            if (x.equals("GC_ROOT")) continue;
            Set&lt;String&gt; gone = new LinkedHashSet&lt;&gt;(all);
            gone.removeAll(reachable(x));
            int retained = gone.stream().mapToInt(n -&gt; GRAPH.get(n).shallow()).sum();
            System.out.printf("%-8s %8d %9d  %s%n", x, GRAPH.get(x).shallow(), retained, gone);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-retained.java</code></pre>
<div class="out">object    shallow  retained  freed together
report         24        24  [report]
config       5000      5000  [config]
cache          48     30112  [cache, entryB, bytesB, entryA, bytesA]
entryB         32     20032  [entryB, bytesB]
bytesB      20000     20000  [bytesB]
entryA         32     10032  [entryA, bytesA]
bytesA      10000     10000  [bytesA]</div>
<p>Đọc bảng: <code>cache</code> chỉ nặng 48 byte nhưng giữ 30.112 byte. <code>config</code> <strong>không</strong> nằm trong danh sách của <code>cache</code> hay <code>entryB</code>, vì còn <code>report</code> giữ nó: nó treo thẳng dưới gốc trong cây dominator. Nếu bỏ <code>report</code> thì <code>report</code> cũng chỉ giải phóng 24 byte.</p>
<p>Cách làm của chương trình này dễ hiểu nhưng chậm (duyệt lại đồ thị cho từng đối tượng). Công cụ thật dùng thuật toán dựng cây dominator một lần.</p>
<h4>Eclipse MAT: công cụ đọc heap dump</h4>
<p><strong>Eclipse MAT</strong> (Memory Analyzer Tool) là phần mềm miễn phí mở tệp <code>.hprof</code>, tính sẵn retained size và cây dominator. MAT không có trên máy soạn nên phần này <strong>chỉ mô tả, không chạy</strong>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Leak Suspects</span><span class="lz-d">Báo cáo "nghi phạm": nhóm đối tượng chiếm phần lớn heap. Là gợi ý, chưa phải kết luận.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dominator Tree</span><span class="lz-d">Xếp theo Retained Heap. Mở dần nhánh to nhất tới khi gặp lớp của bạn.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Path to GC Roots</span><span class="lz-d">Chọn "exclude weak/soft references" để bỏ các đường yếu, chỉ còn sợi dây thật sự giữ.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đối chiếu mã</span><span class="lz-d">Tìm trường trong chuỗi đó, hỏi: ai thêm vào, ai lẽ ra phải xoá?</span></div></div>
<p>MAT cũng chạy được không cần giao diện, hợp khi dump nằm trên máy chủ (đoạn này cần MAT — không chạy ở đây):</p>
<pre><code class="language-bash">./ParseHeapDump.sh app.hprof org.eclipse.mat.api:suspects</code></pre>
<p>Mở dump lớn thì chính MAT cũng cần nhiều bộ nhớ (chỉnh <code>-Xmx</code> trong <code>MemoryAnalyzer.ini</code>). Công cụ <code>jhat</code> trong các bài blog cũ đã bị gỡ từ JDK 9.</p>

<h3>7. Không có MAT: để JFR in ra chuỗi giữ</h3>
<p>JDK Flight Recorder (JFR, hộp đen ghi sự kiện — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>) có sự kiện <code>jdk.OldObjectSample</code>: lấy mẫu một số đối tượng sống lâu. Khi chụp với <code>path-to-gc-roots=true</code>, mỗi mẫu kèm <strong>chuỗi tham chiếu</strong> ngược về gốc. Lưu thành <code>ChainLeak.java</code> (tệp demo là <code>07-threadlocal-and-chain.java</code>):</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class ChainLeak {
    static class ReportBuffer { final byte[] data = new byte[100_000]; }
    static final ThreadLocal&lt;List&lt;ReportBuffer&gt;&gt; PER_THREAD = ThreadLocal.withInitial(ArrayList::new);
    static final List&lt;Object&gt; AUDIT_LOG = new ArrayList&lt;&gt;();
    static class AuditRecord { final byte[] body = new byte[2_000]; }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 0; i &lt; 20_000; i++) {
            AUDIT_LOG.add(new AuditRecord());                       <span class="tok-comment">// rò rỉ static</span>
            if (i % 100 == 0) pool.submit(() -&gt;
                    PER_THREAD.get().add(new ReportBuffer()));      <span class="tok-comment">// không bao giờ remove()</span>
            if (i % 200 == 0) Thread.sleep(20);
        }
        Thread.sleep(2_000);
        <span class="tok-comment">// chụp khi các luồng của pool còn sống</span>
        new ProcessBuilder("jcmd", String.valueOf(ProcessHandle.current().pid()),
                "JFR.dump", "name=1", "filename=leak.jfr", "path-to-gc-roots=true")
                .inheritIO().start().waitFor();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("records=" + AUDIT_LOG.size());
    }
}</code></pre>
<pre><code class="language-bash">javac -d build ChainLeak.java
java -Xmx128m -XX:StartFlightRecording=settings=profile -cp build ChainLeak
jfr print --events jdk.OldObjectSample leak.jfr</code></pre>
<p>Nếu macOS cài JDK bằng Homebrew báo không thấy <code>jfr</code>, gọi bằng đường dẫn đầy đủ trong thư mục <code>bin</code> của JDK. Tệp in ra có nhiều sự kiện; đây là một mẫu thuộc <code>AuditRecord</code> (đã cắt bớt dòng):</p>
<div class="out">jdk.OldObjectSample {
  objectSize = 2.0 kB
  object =  [
    byte[2000]
    body : ChainLeak$AuditRecord
    [549] : java.lang.Object[21079]
    elementData : java.util.ArrayList Size: 20000
    AUDIT_LOG : java.lang.Class Class Name: ChainLeak
  ]
  root = {
    description = "Thread Name: main"
    system = "Threads"
    type = "Stack Variable"
  }
  …</div>
<p>Đọc <strong>từ trên xuống = từ đối tượng đi ngược về người giữ</strong>: mảng 2.000 byte ← trường <code>body</code> của <code>AuditRecord</code> ← phần tử trong <code>Object[]</code> ← <code>elementData</code> của <code>ArrayList</code> 20.000 phần tử ← trường static <code>AUDIT_LOG</code> của lớp <code>ChainLeak</code>. Đó chính là mắt xích phải cắt. Mục <code>root</code> cho biết đường đó bắt đầu từ đâu (ở lần này là ngăn xếp, tức stack, của luồng <code>main</code>).</p>
<p><em>Khoan, vậy gốc là trường static hay biến trên stack?</em> Cả hai đều nằm trên đường đi. JFR chỉ in <strong>một</strong> đường nó tìm được, không in mọi đường. Đường này bắt đầu từ một tham chiếu trên stack của <code>main</code>, trỏ tới đối tượng <code>Class</code> của <code>ChainLeak</code>, rồi mới đi qua trường static:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">gốc</span><span class="lz-t">Stack của main</span><span class="lz-d">Một tham chiếu được giữ khi main còn đang chạy.</span></div><div class="lz-step"><span class="lz-k">tiếp</span><span class="lz-t">Class ChainLeak</span><span class="lz-d">Đối tượng mang các trường static của lớp.</span></div><div class="lz-step"><span class="lz-k">cắt ở đây</span><span class="lz-t">AUDIT_LOG</span><span class="lz-d">Trường static đang giữ ArrayList.</span></div><div class="lz-step"><span class="lz-k">bị rò</span><span class="lz-t">20.000 bản ghi</span><span class="lz-d">Mỗi AuditRecord cùng mảng byte của nó.</span></div></div>
<p>Khi <code>main</code> kết thúc, tham chiếu trên stack biến mất, nhưng trường static vẫn giữ danh sách chừng nào lớp còn được nạp. Vì vậy chỗ cần cắt vẫn là <code>AUDIT_LOG</code>, không phải stack của <code>main</code>.</p>
<p>Còn đây là mẫu của <code>ReportBuffer</code>:</p>
<div class="out">jdk.OldObjectSample {
  objectSize = 97.7 kB
  object =  [
    byte[100000]
    data : ChainLeak$ReportBuffer
    [0] : java.lang.Object[73]
    elementData : java.util.ArrayList Size: 50
    value : java.lang.ThreadLocal$ThreadLocalMap$Entry
    [12] : java.lang.ThreadLocal$ThreadLocalMap$Entry[16]
    table : java.lang.ThreadLocal$ThreadLocalMap Size: 1
    threadLocals : java.lang.Thread Thread Name: pool-1-thread-2
  ]
  root = {
    description = N/A
    system = "Thread OopStorage"
    type = "Global Object Handle"
  }
  …</div>
<p>Không có trường static nào của bạn ở cuối chuỗi. Người giữ là <strong>luồng của pool</strong>: <code>threadLocals</code> của <code>Thread</code> → bảng <code>ThreadLocalMap</code> → <code>Entry</code> → <code>value</code>. Mã nguồn <code>ThreadLocal.java</code> (lớp lồng <code>ThreadLocalMap</code>) giải thích vì sao:</p>
<pre><code class="language-java">static class Entry extends WeakReference&lt;ThreadLocal&lt;?&gt;&gt; {
    <span class="tok-comment">/** The value associated with this ThreadLocal. */</span>
    Object value;

    Entry(ThreadLocal&lt;?&gt; k, Object v) {
        super(k);
        value = v;
    }
}</code></pre>
<p>Khoá là tham chiếu yếu, còn <code>value</code> là tham chiếu mạnh. Luồng pool không chết thì <code>value</code> không chết (chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>). OldObjectSample là <em>lấy mẫu</em>: số sự kiện và đối tượng được chọn đổi theo từng lần chạy, và nó không thay được heap dump khi cần đếm đủ.</p>

<h3>8. Bốn rò rỉ kinh điển: nhận mặt và cắt dây</h3>
<table><thead><tr><th>Loại</th><th>Dấu hiệu trong chuỗi giữ</th><th>Cách cắt</th></tr></thead><tbody><tr><td>Cache static</td><td>Trường <code>static</code> → <code>HashMap</code>/<code>ArrayList</code> rất lớn</td><td>Giới hạn kích thước, hạn sống (TTL)</td></tr><tr><td>Listener không gỡ</td><td>Đối tượng phát sự kiện → danh sách → lambda hoặc lớp lồng</td><td>Gỡ khi hết vòng đời</td></tr><tr><td>ThreadLocal trong pool</td><td><code>Thread.threadLocals</code> → <code>Entry.value</code></td><td><code>remove()</code> trong <code>finally</code></td></tr><tr><td>Classloader</td><td>Một gốc sống lâu → đối tượng → lớp → bộ nạp lớp cũ</td><td>Dọn khi tắt ứng dụng, khởi động lại tiến trình</td></tr></tbody></table>
<p><strong>Cache static.</strong> Đồ án SWP391 hay có <code>static Map&lt;String, User&gt; cache</code> "cho nhanh". Với 10 tài khoản thử thì vô hại. <em>Nếu</em> khoá là chuỗi tìm kiếm người dùng gõ thì sao? Kẻ xấu gửi hàng loạt chuỗi ngẫu nhiên, mỗi chuỗi một mục mới, tới khi dịch vụ chết: một cách làm sập dịch vụ không cần lỗ hổng nào khác. Cache phải có trần. Bản tối thiểu (mã minh hoạ, và nhớ nó <em>không</em> an toàn đa luồng):</p>
<pre><code class="language-java">Map&lt;String, Session&gt; cache = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
    @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Session&gt; e) {
        return size() &gt; 10_000;
    }
};</code></pre>
<p>Production thường dùng thư viện cache (như Caffeine) hoặc Redis. Đừng nghĩ <code>WeakHashMap</code> là cache: nó nhả mục khi <em>khoá</em> không còn ai giữ, không theo nhu cầu bộ nhớ của bạn, và value trỏ ngược về khoá thì mục không bao giờ được nhả.</p>
<p><strong>Listener.</strong> Đăng ký mà không gỡ giống đặt báo giao tận nhà rồi chuyển trọ mà không huỷ. Cho hàm đăng ký trả về thứ để gỡ (mã minh hoạ):</p>
<pre><code class="language-java">AutoCloseable subscribe(Listener l) {
    listeners.add(l);
    return () -&gt; listeners.remove(l);   <span class="tok-comment">// keep l itself, not a new lambda</span>
}</code></pre>
<p><em>Nếu</em> bạn tạo một lambda thứ hai trông giống hệt rồi gỡ cái đó thì sao?</p>
<pre><code class="language-java">Listener l2 = key -&gt; System.out.println(key);   <span class="tok-comment">// chữ giống l, nhưng là đối tượng khác</span>
listeners.remove(l2);                           <span class="tok-comment">// biên dịch được, trả false</span></code></pre>
<p>Không gỡ được gì: <code>l2</code> là đối tượng khác, và lambda không định nghĩa <code>equals</code> theo nội dung. (Còn viết thẳng lambda vào trong <code>remove(...)</code> thì không biên dịch được, vì kiểu tham số <code>Object</code> không phải functional interface.)</p>
<p><strong>ThreadLocal.</strong> Server dùng lại luồng, nên "luồng chết thì tự dọn" không xảy ra (mã minh hoạ):</p>
<pre><code class="language-java">CONTEXT.set(requestInfo);
try {
    chain.doFilter(request, response);
} finally {
    CONTEXT.remove();
}</code></pre>
<p><strong>Classloader</strong> (bộ nạp lớp). Mỗi lớp giữ bộ nạp của nó, bộ nạp giữ mọi lớp nó đã nạp. Chỉ một đối tượng của ứng dụng cũ còn bị luồng dùng chung hay một registry của JDK giữ là cả ứng dụng cũ ở lại, và bạn thấy <code>Metaspace</code> tăng sau mỗi lần redeploy. Demo và phép đo đã có ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">bài 1.2</a>. Trong heap dump, tìm các đối tượng bộ nạp của ứng dụng rồi chạy Path to GC Roots từ bộ nạp lẽ ra đã chết.</p>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Cấu hình từ ngày đầu</strong>, không đợi sự cố. Ví dụ cho dịch vụ trong Docker (đổi đường dẫn theo dự án; <code>/dumps</code> phải là volume — ổ gắn ngoài, còn lại sau khi container bị xoá — và đủ chỗ cho tệp cỡ phần heap đang dùng):</p>
<pre><code class="language-bash">JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+HeapDumpOnOutOfMemoryError &#92;
  -XX:HeapDumpPath=/dumps -XX:+ExitOnOutOfMemoryError"</code></pre>
<p><strong>Lần chết thứ hai.</strong> Mục 5 đã cho thấy JVM không ghi đè tệp dump có sẵn, mà trong container pid thường trùng nhau (<code>java_pid1.hprof</code>). Vì vậy nếu chỉ có cấu hình trên, lần chết thứ hai <em>không để lại dump mới</em>. Hãy dời tệp cũ đi trước khi Java khởi động, bằng một script entrypoint (đổi đường dẫn jar theo dự án):</p>
<pre><code class="language-bash">#!/bin/sh
DIR=/dumps
mkdir -p "$DIR/old"
for f in "$DIR"/*.hprof; do
  [ -e "$f" ] &amp;&amp; mv "$f" "$DIR/old/$(date +%Y%m%d-%H%M%S)-$(basename "$f")"
done
ls -t "$DIR"/old/*.hprof 2&gt;/dev/null | tail -n +3 | xargs -r rm --   <span class="tok-comment"># giữ 2 bản cũ mới nhất</span>
df -h "$DIR"                                                      <span class="tok-comment"># in dung lượng còn trống ra log</span>
exec java -jar /app/app.jar</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">chết lần 1</span><span class="lz-t">Ghi java_pid1.hprof</span><span class="lz-d">JVM thoát, container khởi động lại.</span></div><div class="lz-step"><span class="lz-k">khởi động lại</span><span class="lz-t">Script dời vào old/</span><span class="lz-d">Tên cũ được giải phóng; tiền tố thời gian giữ các bản không đè nhau.</span></div><div class="lz-step"><span class="lz-k">chết lần 2</span><span class="lz-t">Ghi được dump mới</span><span class="lz-d">Còn đủ bằng chứng của cả hai lần.</span></div></div>
<p><code>exec</code> thay shell bằng tiến trình Java, nên Java nhận thẳng tín hiệu dừng. Cách khác: một job đẩy dump sang kho an toàn, có phân quyền, rồi xoá bản trên volume.</p>
<div class="callout warn"><p><strong>Volume đầy thì cũng mất dump.</strong> Mỗi tệp to cỡ phần heap đang dùng. Cấp volume đủ cho các bản cũ bạn giữ <em>cộng</em> một dump mới, đặt cảnh báo dung lượng trống, và cho mỗi bản chạy (instance) một thư mục riêng để chúng không trùng tên hay dời nhầm tệp của nhau.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc thông điệp</span><span class="lz-d">OOM loại nào? Hay container bị giết (137)?</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xem đáy heap</span><span class="lz-d">Leo dần nhiều giờ hay vọt một phát sau một request?</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Histogram hai lần</span><span class="lz-d">Nhẹ hơn dump về dung lượng và độ nhạy cảm.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Heap dump trên một bản</span><span class="lz-d">Rút bản đó khỏi cân bằng tải trước, vì tiến trình khựng khi chụp.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Sửa và chứng minh</span><span class="lz-d">Chạy tải lại, đáy heap phải đi ngang.</span></div></div>
<ul><li><strong>Review code:</strong> thấy <code>static</code> + collection thay đổi được thì hỏi "ai xoá, tối đa bao nhiêu?". Thấy <code>add…Listener</code> thì tìm dòng <code>remove</code>. Thấy <code>ThreadLocal.set</code> thì tìm <code>finally</code>.</li><li><strong>Ảnh chỉ có JRE</strong> thường không có <code>jcmd</code>; quyết định trước cách lấy bằng chứng, đừng để lúc 2 giờ sáng mới biết.</li><li><strong>Chạy <code>jcmd</code></strong> bằng đúng người dùng của tiến trình Java (trong Docker: <code>docker exec</code>).</li><li><strong>Tăng <code>-Xmx</code></strong> chỉ mua thêm thời gian nếu đáy vẫn leo; và dump sẽ to hơn.</li><li><strong>CTCache</strong> (dự án của khoá): đặt trần số mục ngay từ đầu, và giữ một lệnh in histogram trong sổ vận hành.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Fresher) "Java có GC rồi sao vẫn rò rỉ bộ nhớ?"</strong><br>Trả lời mẫu: GC chỉ thu đối tượng không còn tới được từ GC root. Đối tượng ta hết cần mà vẫn bị tham chiếu thì GC không được phép thu.<br>Đào sâu "vì sao": vì sao GC không tự đoán là "hết cần"? Vì nó không biết tương lai mã sẽ đọc gì; nó chỉ chắc chắn được một điều: không tới được thì không đọc được.<br>Lỗi hay gặp: "do quên gọi <code>System.gc()</code>".</p>
<p><strong>2. (1–2 năm) "Histogram và heap dump khác nhau thế nào, dùng cái nào trước?"</strong><br>Trả lời mẫu: histogram là số đối tượng và byte theo lớp, không có tham chiếu; dump có toàn bộ đối tượng và tham chiếu. Histogram trước để khoanh loại, dump khi cần biết ai giữ.<br>Đào sâu "vì sao": vì sao <code>byte[]</code> đứng đầu mà vẫn chưa kết luận được gì? Vì histogram đếm shallow size, không cho biết chủ.<br>Lỗi hay gặp: nghĩ histogram "miễn phí"; mặc định nó chạy full GC.</p>
<p><strong>3. (3–4 năm) "Đối tượng 48 byte sao retained size cả gigabyte? Cộng retained size hai đối tượng có được không?"</strong><br>Trả lời mẫu: retained là những gì chỉ tới được qua nó. Cộng hai retained size không đúng trong trường hợp tổng quát: nếu một cái chi phối cái kia thì đếm trùng; phần dùng chung giữa hai cái lại không nằm trong retained của cái nào.<br>Đào sâu "vì sao": Vì sao bỏ cả hai đối tượng có thể giải phóng nhiều hơn tổng hai retained size? Vì đồ dùng chung chỉ chết khi mọi đường tới nó đứt (như <code>config</code> ở trên).<br>Lỗi hay gặp: coi retained = shallow + mọi thứ nó trỏ tới.</p>
<p><strong>4. (3–4 năm) "Đã bật HeapDumpOnOutOfMemoryError mà sự cố đêm qua không có tệp nào. Vì sao?"</strong><br>Trả lời mẫu, kể các khả năng và cách loại trừ: container bị giết với mã 137; lỗi direct buffer; tệp cũ trùng tên nên không ghi đè; ổ đầy hoặc không có quyền ghi; tệp nằm trong container đã bị xoá vì không gắn volume.<br>Đào sâu "vì sao": vì sao nên kèm <code>ExitOnOutOfMemoryError</code>? Sau OOM, một luồng có thể đã chết giữa chừng và dữ liệu dở dang; khởi động lại sạch an toàn hơn.<br>Lỗi hay gặp: đề xuất <code>catch (OutOfMemoryError e)</code> rồi chạy tiếp.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-histogram-leak.java</code>. Ghi số <code>LeakyCtCache$Session</code> ở hai lần chụp.</li><li>Sửa: giới hạn <code>CACHE</code> còn 1.000 mục bằng <code>removeEldestEntry</code> (đổi kiểu tạo map thành <code>LinkedHashMap</code>) và không thêm listener nữa. Chạy lại.</li><li>Chạy <code>06-retained.java</code>, xoá cạnh <code>report → config</code>, đoán retained size mới của <code>cache</code> rồi mới chạy.</li><li>Biên dịch và chạy <code>ChainLeak</code>, thêm <code>finally { PER_THREAD.remove(); }</code> vào việc nộp cho pool, ghi lại và in sự kiện một lần nữa.</li></ol><p><strong>Đạt khi:</strong> bước 2 cho số <code>Session</code> là 1.000 ở cả hai lần chụp; bước 3 đoán đúng 35.112; bước 4 không còn sự kiện nào có chuỗi đi qua <code>ThreadLocalMap$Entry</code> với <code>ReportBuffer</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">GC root (gốc của bộ gom rác)</span><span class="v">Điểm xuất phát để xét đối tượng còn sống.</span></div><div class="kv"><span class="k">Live set (tập còn sống)</span><span class="v">Phần heap còn lại sau khi GC dọn.</span></div><div class="kv"><span class="k">Class histogram (bảng đếm theo lớp)</span><span class="v">Số đối tượng và byte của từng lớp.</span></div><div class="kv"><span class="k">Heap dump (ảnh chụp heap)</span><span class="v">Tệp chứa mọi đối tượng và tham chiếu.</span></div><div class="kv"><span class="k">Shallow size (kích thước nông)</span><span class="v">Byte của riêng một đối tượng.</span></div><div class="kv"><span class="k">Retained size (kích thước giữ lại)</span><span class="v">Byte được giải phóng nếu đối tượng biến mất.</span></div><div class="kv"><span class="k">Dominator tree (cây chi phối)</span><span class="v">Cây "ai là cửa duy nhất dẫn tới ai".</span></div><div class="kv"><span class="k">Path to GC roots (đường về gốc)</span><span class="v">Chuỗi tham chiếu đang giữ một đối tượng.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Rò rỉ trong Java là đối tượng hết cần nhưng còn tới được; sửa là cắt đúng mắt xích.</li><li>Đọc phần sau <code>OutOfMemoryError:</code> trước; không phải loại nào cũng sinh heap dump.</li><li>Histogram chụp nhiều lần chỉ ra <em>loại</em> đang tăng; heap dump và đường về gốc chỉ ra <em>ai giữ</em>.</li><li>Retained size, không phải shallow size, nói đối tượng nào thật sự đắt.</li><li>Bốn thủ phạm quen: cache static, listener, ThreadLocal trong pool, classloader.</li><li>Heap dump chứa bí mật: bảo vệ nó như bản sao cơ sở dữ liệu.</li></ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn gỡ sự cố JDK 21</span><span class="lc-sub">Tài liệu chính thức của Oracle, có chương về rò rỉ bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Lệnh jcmd (JDK 21)</span><span class="lc-sub">Tra GC.class_histogram, GC.heap_dump, VM.set_flag.</span></span>
</a>
<a class="link-card" href="https://www.eclipse.org/mat/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Eclipse Memory Analyzer</span><span class="lc-sub">Tải MAT để mở tệp .hprof của chính bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — Common optimizations that matter: allocation, boxing, string building, presizing, regex and logging|||12.5 — Tối ưu thường gặp đáng làm: cấp phát, boxing, nối chuỗi, đặt sẵn sức chứa, regex và log",
      slug: "jvc-12-5-toi-uu-thuong-gap",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo trước và sau các tối ưu thường gặp trên JVM: cấp phát và GC, boxing, nối chuỗi, đặt sẵn sức chứa, Pattern, exception và log, để biết chỗ nào đáng sửa.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.5 — Optimizations that matter: allocation, boxing, strings, presizing, regex, logging|||12.5 — Tối ưu đáng làm: cấp phát, boxing, nối chuỗi, đặt sức chứa, regex, log
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · Common optimizations</span>
<h2>Fix only what a measurement points at, and the six usual suspects are all “redoing work” or “creating things to throw away”</h2>
<p class="lead">Your Java service is correct, yet the garbage collector (GC) runs constantly and CPU is high. This lesson measures familiar fixes before and after: allocation, boxing, string building, presizing, regex, logging, and exceptions used for branching. You will know which are worth doing and which are not.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-chi-phi-thuat-toan">LAB211 7.2</a>: pick the right algorithm and data structure first, and prove it by counting operations. Here the algorithm is assumed right and we go down to the JVM level: allocated bytes, GC runs, bytecode.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a> (cost of wrappers), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">lesson 2.2</a> (<code>s += x</code> in a loop is slow), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">lesson 3.2</a> (HashMap resizing) and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a> (exceptions cost because they capture a stack trace). The mechanisms are not repeated; the question is <strong>how to fix real code and what you gain</strong>.</p></div>

<h3>0. How to read the numbers</h3>
<p>All figures were measured on the author’s machine: JDK 21.0.9, macOS arm64, 10 cores. Yours will differ. Each table is <strong>a single run</strong> of a hand-written program, not JMH (Java Microbenchmark Harness, see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>). So trust <strong>byte counts and call counts</strong> more than nanoseconds.</p>
<p>Bytes come from <code>getCurrentThreadAllocatedBytes()</code>: the JVM answers “how many bytes has this thread requested in total”. Like an electricity meter: read before, do the work, read after, subtract.</p>

<h3>1. Before fixing: what share of the time is it?</h3>
<p>Analogy: your trip to school takes 40 minutes, 38 of them stuck at one junction. Tying your shoes faster does not help. The program below fakes a request: wait 5 ms for a “database”, then call <code>String.format</code> 50 times (often accused of being slow).</p>
<pre><code class="language-java">class WhereTimeGoes {
    static long sink;

    static void fakeQuery() {
        try { Thread.sleep(5); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static void buildResponse() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; 50; i++) sb.append(String.format("%d;", i));
        sink += sb.length();
    }

    public static void main(String[] args) {
        for (int i = 0; i &lt; 2_000; i++) buildResponse();
        long query = 0, build = 0;
        for (int i = 0; i &lt; 200; i++) {
            long t0 = System.nanoTime();
            fakeQuery();
            long t1 = System.nanoTime();
            buildResponse();
            long t2 = System.nanoTime();
            query += t1 - t0;
            build += t2 - t1;
        }
        double total = query + build;
        System.out.printf("query (waiting)    : %5.2f ms/request  %4.1f%% of total%n", query / 200 / 1e6, 100 * query / total);
        System.out.printf("build (50 formats) : %5.2f ms/request  %4.1f%% of total%n", build / 200 / 1e6, 100 * build / total);
    }
}</code></pre>
<pre><code class="language-bash">java 09-ty-trong.java</code></pre>
<div class="out">query (waiting)    :  6.18 ms/request  99.8% of total
build (50 formats) :  0.02 ms/request   0.2% of total</div>
<p><code>Thread.sleep(5)</code> really sleeps longer than 5 ms. String building is only 0.2%: delete it entirely and no user notices. This is <strong>Amdahl’s law</strong>: the share taken by the part you speed up caps the maximum benefit.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A symptom</span><span class="lz-d">High p99 (99% of requests are faster than this), high CPU, frequent GC.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Measure to find the hot spot</span><span class="lz-d">JFR shows CPU-heavy methods and allocation sites.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Change one thing</span><span class="lz-d">Keep behaviour, with tests proving it.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Measure again</span><span class="lz-d">Same load, same JVM flags. No gain, revert.</span></div></div>
<p>The <strong>hot path</strong> is code that runs very often or takes much of the time. All advice here applies to the hot path only. Elsewhere, write whatever reads best.</p>

<h3>2. Allocation rate and GC</h3>
<p><strong>Allocation rate</strong> is how many bytes of new objects appear per unit of time. Getting an object is very cheap: the JVM just bumps a pointer in the TLAB (thread-local allocation buffer, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">lesson 1.3</a>). The price comes later: the young generation fills faster, so GC runs more often. Like drinking from paper cups: grabbing one is quick, but the bin must be emptied.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A request creates temporaries</span><span class="lz-d">Substrings, arrays, Matchers, Long boxes…</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Eden fills up</span><span class="lz-d">Eden is the part of the young generation where objects are born.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">A young GC pauses the program</span><span class="lz-d">Survivors are copied out, the region is dropped.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">In-flight objects age</span><span class="lz-d">The more frequent the GC, the more likely objects of a running request get promoted to the old generation.</span></div></div>
<p>The program below handles the same 3 million <code>get user:N</code> command lines of CTCache (the course’s cache server) in two ways:</p>
<pre><code class="language-java">import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;

class AllocationRate {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static long sink;

    static int wasteful(String line) {
        String[] parts = line.trim().split("&#92;&#92;s+");
        String cmd = parts[0].toUpperCase();
        String debug = String.format("cmd=%s key=%s", cmd, parts[1]);
        return cmd.equals("GET") ? parts[1].length() : debug.length();
    }

    static int lean(String line) {
        int space = line.indexOf(' ');
        if (space == 3 &amp;&amp; line.regionMatches(true, 0, "GET", 0, 3)) {
            return line.length() - space - 1;
        }
        return -1;
    }

    static long gcCount() {
        long n = 0;
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans())
            n += Math.max(0, gc.getCollectionCount());
        return n;
    }

    public static void main(String[] args) {
        boolean useLean = args[0].equals("lean");
        String[] lines = new String[1000];
        for (int i = 0; i &lt; lines.length; i++) lines[i] = "get user:" + i;
        int n = 3_000_000;
        long bytes0 = TM.getCurrentThreadAllocatedBytes(), gc0 = gcCount(), t0 = System.nanoTime();
        for (int i = 0; i &lt; n; i++) {
            String line = lines[i % lines.length];
            sink += useLean ? lean(line) : wasteful(line);
        }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - bytes0;
        System.out.println(args[0] + ": sink=" + sink);
        System.out.println("  bytes per request : " + bytes / n);
        System.out.println("  GC runs           : " + (gcCount() - gc0));
        System.out.println("  wall time         : " + ms + " ms");
    }
}</code></pre>
<pre><code class="language-bash">java -Xms64m -Xmx64m 01-cap-phat.java wasteful
java -Xms64m -Xmx64m 01-cap-phat.java lean</code></pre>
<div class="out">wasteful: sink=23670000
  bytes per request : 1317
  GC runs           : 102
  wall time         : 1095 ms
lean: sink=23670000
  bytes per request : 0
  GC runs           : 0
  wall time         : 88 ms</div>
<p>Same <code>sink</code> <em>on this input</em>, but <code>wasteful</code> requests over 1,300 bytes per request and makes GC run more than a hundred times. <code>lean</code> only reads the existing string, so it requests nothing. Look at the <code>debug</code> string: with all-<code>get</code> input it is built, but the result is never used. It is not dead code: for a non-GET command <code>wasteful</code> returns <code>debug.length()</code>, and on that branch <code>lean</code> <strong>changes behaviour on purpose</strong> (it returns -1). Most good optimizations <strong>remove needless work</strong>, but you must say for which input the work is needless. Section 9 lists where the two methods differ.</p>
<p>See each collection with <code>-Xlog:gc</code> (how to read it: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>):</p>
<pre><code class="language-bash">java -Xms64m -Xmx64m -Xlog:gc 01-cap-phat.java wasteful</code></pre>
<div class="out">[0.006s][info][gc] Using G1
[0.281s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M-&gt;5M(64M) 8.562ms
[0.353s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 34M-&gt;6M(64M) 4.266ms
[0.369s][info][gc] GC(2) Pause Young (Normal) (G1 Evacuation Pause) 41M-&gt;6M(64M) 0.762ms
…
[0.430s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.784ms
[0.442s][info][gc] GC(7) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.858ms
[0.453s][info][gc] GC(8) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.899ms
[0.465s][info][gc] GC(9) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.853ms
[0.475s][info][gc] GC(10) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.878ms</div>
<p>Heap after each collection stays around 6M: nearly everything dies young, there is no leak. The problem is only the <em>rhythm</em> of collections.</p>

<h4>Where is the allocation? Ask JFR before guessing</h4>
<p>JFR (JDK Flight Recorder, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">lesson 12.2</a>) samples allocations. Compile first so the recording does not include source-file compilation:</p>
<pre><code class="language-bash">javac -d build 01-cap-phat.java
java -Xms64m -Xmx64m -XX:StartFlightRecording=filename=alloc.jfr,settings=profile -cp build AllocationRate wasteful
jfr view allocation-by-site alloc.jfr</code></pre>
<div class="out">
                                      Allocation by Site

Method                                                                     Allocation Pressure
-------------------------------------------------------------------------- -------------------
java.util.Arrays.copyOfRangeByte(byte[], int, int)                                      62.12%
java.util.regex.Matcher.&lt;init&gt;(Pattern, CharSequence)                                   35.72%
java.util.regex.Pattern.compile()                                                        0.67%</div>
<p>The first two lines take nearly everything: copying byte arrays to create strings, and the <code>Matcher</code> constructor. Those are <em>JDK</em> methods, though. To learn <em>which of your lines</em> calls them, read the recording with the <code>jdk.jfr.consumer</code> API (save as <code>12-doc-jfr.java</code>):</p>
<pre><code class="language-java">import java.nio.file.Path;
import java.util.Map;
import java.util.TreeMap;
import jdk.jfr.consumer.RecordedEvent;
import jdk.jfr.consumer.RecordingFile;

class AllocByMyLine {
    public static void main(String[] args) throws Exception {
        Map&lt;Integer, Long&gt; byLine = new TreeMap&lt;&gt;();
        long total = 0;
        for (RecordedEvent e : RecordingFile.readAllEvents(Path.of(args[0]))) {
            if (!e.getEventType().getName().equals("jdk.ObjectAllocationSample")) continue;
            long weight = e.getLong("weight");
            total += weight;
            if (e.getStackTrace() == null) continue;
            for (var frame : e.getStackTrace().getFrames()) {
                if (frame.getMethod().getName().equals("wasteful")) {
                    byLine.merge(frame.getLineNumber(), weight, Long::sum);
                    break;
                }
            }
        }
        for (var entry : byLine.entrySet())
            System.out.printf("wasteful() line %d : %5.1f%% of sampled allocation%n",
                    entry.getKey(), 100.0 * entry.getValue() / total);
    }
}</code></pre>
<pre><code class="language-bash">java 12-doc-jfr.java alloc.jfr</code></pre>
<div class="out">wasteful() line 10 :  36.7% of sampled allocation
wasteful() line 11 :   0.0% of sampled allocation
wasteful() line 12 :  62.8% of sampled allocation</div>
<p>Line 10 is <code>split("&#92;&#92;s+")</code>, line 12 is <code>String.format</code>. The fix order is clear: <code>format</code> first, then <code>split</code>; <code>toUpperCase</code> comes last because its share is small.</p>
<div class="callout warn"><p><strong>0.0% on line 11 does not mean no allocation.</strong> <code>"get".toUpperCase()</code> still creates a new <code>String</code> and a new <code>byte[]</code>, about 48 bytes out of more than 1,300 per request, so a few percent. 0.0% means <em>no significant sample landed</em> on that line. JFR allocation sampling is rate-limited (a maximum number of samples per second) and this run lasts only about 1 second, so the error is far larger than a matter of decimals: the by-class view of the same recording barely shows <code>String</code> either (0.03%) and shows no <code>Formatter</code>, although <code>String.format</code> creates them on every request. Shares can be well off; use them only to rank the big sites, and after each fix <strong>measure bytes per request again</strong>.</p></div>
<p> The <code>jfr</code> tool lives in the JDK’s <code>bin</code> directory; if your terminal cannot find it, call it by full path.</p>
<p><strong>What if you just enlarge the heap?</strong> GC becomes rarer, but you pay in RAM, which is expensive on a small VPS. The CPU spent creating and copying useless strings is still spent.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “Allocation is bad, so build an object pool for everything.”</strong> For small short-lived objects a pool usually makes things worse: pooled objects live long, so GC keeps tracing them; threads contend on the pool; a forgotten or double return leaks data between requests. Pools suit things that are <em>expensive to create</em>: database connections, threads, large buffers.</p></div>

<h3>3. Boxing in hot loops</h3>
<p><strong>Boxing</strong> is the compiler wrapping a <code>long</code> into a <code>Long</code> object. In real code it rarely looks like <code>Long sum</code>; it hides in counting <code>Map</code>s: hits per user, errors per code.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.HashMap;
import java.util.Map;

class HitCounter {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 5_000_000;
    static final String[] KEYS = new String[100];
    static { for (int i = 0; i &lt; KEYS.length; i++) KEYS[i] = "user:" + i; }

    static long boxedMap() {
        Map&lt;String, Long&gt; hits = new HashMap&lt;&gt;();
        for (int i = 0; i &lt; N; i++) hits.merge(KEYS[i % 100], 1L, Long::sum);
        return hits.get("user:7");
    }

    static long mutableCell() {
        Map&lt;String, long[]&gt; hits = new HashMap&lt;&gt;();
        for (int i = 0; i &lt; N; i++) hits.computeIfAbsent(KEYS[i % 100], k -&gt; new long[1])[0]++;
        return hits.get("user:7")[0];
    }

    static long plainArray() {
        long[] hits = new long[100];
        for (int i = 0; i &lt; N; i++) hits[i % 100]++;
        return hits[7];
    }

    static void measure(String name, java.util.function.LongSupplier task) {
        for (int k = 0; k &lt; 5; k++) task.getAsLong();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        long result = task.getAsLong();
        long ms = (System.nanoTime() - t0) / 1_000_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-22s result=%d  allocated=%,13d bytes  %3d ms%n", name, result, bytes, ms);
    }

    public static void main(String[] args) {
        measure("Map&lt;String, Long&gt;", HitCounter::boxedMap);
        measure("Map&lt;String, long[]&gt;", HitCounter::mutableCell);
        measure("long[] (dense ids)", HitCounter::plainArray);
    }
}</code></pre>
<pre><code class="language-bash">java 02-boxing-dem.java</code></pre>
<div class="out">Map&lt;String, Long&gt;      result=50000  allocated=  119,700,584 bytes   38 ms
Map&lt;String, long[]&gt;    result=50000  allocated=        7,712 bytes   26 ms
long[] (dense ids)     result=50000  allocated=          816 bytes    4 ms</div>
<p>Bytecode shows where the box is (<code>javac -d build 02-boxing-dem.java</code>, then <code>javap -c -p -cp build HitCounter</code>):</p>
<div class="out">  static long boxedMap();
    Code:
…
      17: getstatic     #13                 // Field KEYS:[Ljava/lang/String;
      20: iload_1
      21: bipush        100
      23: irem
      24: aaload
      25: lconst_1
      26: invokestatic  #17                 // Method java/lang/Long.valueOf:(J)Ljava/lang/Long;</div>
<p>Instruction 26, <code>Long.valueOf</code>, boxes the number 1 (from the cache, free). The cost is inside <code>Long::sum</code>: it produces a new <code>long</code> that is boxed again to be stored in the map. Counts exceed 127, outside the cache, so each time is a new <code>Long</code>: 5 million × 24 bytes ≈ 120 million bytes, matching the measurement.</p>
<p>The <code>long[]</code> version gives each user a <strong>tally sheet</strong> to mark, instead of throwing the sheet away and writing a new one on every count.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Map&lt;String, Long&gt;</span><span class="lz-v">key → immutable box; each increment replaces it</span></div><div class="lz-layer"><span class="lz-k">Map&lt;String, long[]&gt;</span><span class="lz-v">key → a mutable cell; incremented in place</span></div><div class="lz-layer"><span class="lz-k">long[]</span><span class="lz-v">index → number; works when keys are small dense ids</span></div></div>
<p><strong>What if many threads count?</strong> <code>long[0]++</code> is not atomic and loses counts. Use <code>ConcurrentHashMap&lt;String, LongAdder&gt;</code> with <code>computeIfAbsent(k, x -&gt; new LongAdder()).increment()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">lesson 8.5</a>). A map counting a few thousand events a day can keep <code>merge</code>: short and clear.</p>

<h3>4. String building in loops: StringBuilder can still waste</h3>
<p>You already avoid <code>s += x</code> in loops. Next question: exporting a 10,000-row CSV (comma-separated values) report, how different are five “builder-style” versions?</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

class ReportBuilder {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int ROWS = 10_000;
    static final String[] NAMES = new String[ROWS];
    static { for (int i = 0; i &lt; ROWS; i++) NAMES[i] = "student-" + i; }

    static String formatPerRow() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(String.format("%d,%s%n", i, NAMES[i]));
        return sb.toString();
    }

    static String plusInsideAppend() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(i + "," + NAMES[i] + "&#92;n");
        return sb.toString();
    }

    static String chainedAppend() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(i).append(',').append(NAMES[i]).append('&#92;n');
        return sb.toString();
    }

    static String chainedPresized() {
        StringBuilder sb = new StringBuilder(ROWS * 20);
        for (int i = 0; i &lt; ROWS; i++) sb.append(i).append(',').append(NAMES[i]).append('&#92;n');
        return sb.toString();
    }

    static String streamJoining() {
        return IntStream.range(0, ROWS)
                .mapToObj(i -&gt; i + "," + NAMES[i])
                .collect(Collectors.joining("&#92;n", "", "&#92;n"));
    }

    static void measure(String name, Supplier&lt;String&gt; task) {
        for (int k = 0; k &lt; 30; k++) task.get();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        String result = task.get();
        long us = (System.nanoTime() - t0) / 1_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-18s length=%d  allocated=%,10d bytes  %5d us%n", name, result.length(), bytes, us);
    }

    public static void main(String[] args) {
        measure("String.format", ReportBuilder::formatPerRow);
        measure("+ inside append", ReportBuilder::plusInsideAppend);
        measure("chained append", ReportBuilder::chainedAppend);
        measure("chained, presized", ReportBuilder::chainedPresized);
        measure("Collectors.joining", ReportBuilder::streamJoining);
    }
}</code></pre>
<pre><code class="language-bash">java 03-noi-chuoi.java</code></pre>
<div class="out">String.format      length=177780  allocated= 5,901,920 bytes   2336 us
+ inside append    length=177780  allocated= 1,399,896 bytes   1231 us
chained append     length=177780  allocated=   767,896 bytes    344 us
chained, presized  length=177780  allocated=   377,864 bytes    301 us
Collectors.joining length=177780  allocated=   941,376 bytes   1012 us</div>
<p>Why does <code>sb.append(i + "," + NAMES[i] + "&#92;n")</code> cost more than chained <code>append</code>? Look at the bytecode:</p>
<div class="out">  static java.lang.String plusInsideAppend();
    Code:
…
      19: getstatic     #20                 // Field NAMES:[Ljava/lang/String;
      22: iload_1
      23: aaload
      24: invokedynamic #38,  0             // InvokeDynamic #0:makeConcatWithConstants:(ILjava/lang/String;)Ljava/lang/String;
      29: invokevirtual #30                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      32: pop
      33: iinc          1, 1</div>
<p>Line 24, <code>invokedynamic makeConcatWithConstants</code>, creates a temporary <code>String</code>; line 29 copies it into the builder. Every character is copied twice and a throwaway string appears. <code>String.format</code> is the costliest because each call re-reads the format string, boxes <code>i</code> and packs the arguments into an array.</p>
<p>Presizing the builder removes array growth. A new builder has room for 16 characters (from <code>StringBuilder.java</code>):</p>
<pre><code class="language-java">    public StringBuilder() {
        super(16);
    }</code></pre>
<p>When full, a bigger array is allocated and the content copied. Analogy: fill a thin notebook, buy a thicker one and copy everything over.</p>
<p><strong>How to choose?</strong> One log line or message: use <code>+</code> or <code>formatted</code> for readability. A loop exporting a large file: chain <code>append</code>. A very large file: do not gather one <code>String</code>, write line by line to a <code>BufferedWriter</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a>).</p>

<h3>5. Presizing collections</h3>
<p><strong>Presizing</strong> tells a collection how many elements are coming so it allocates its array once. Like setting up a party: with 40 guests, put out 40 chairs now instead of rearranging mid-party.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

class Presizing {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 100_000;
    static final String[] KEYS = new String[N];
    static { for (int i = 0; i &lt; N; i++) { KEYS[i] = "k" + i; KEYS[i].hashCode(); } }
    static Object sink;

    static List&lt;String&gt; list(List&lt;String&gt; out) {
        for (int i = 0; i &lt; N; i++) out.add(KEYS[i]);
        return out;
    }

    static Map&lt;String, String&gt; map(Map&lt;String, String&gt; out) {
        for (int i = 0; i &lt; N; i++) out.put(KEYS[i], KEYS[i]);
        return out;
    }

    static List&lt;List&lt;String&gt;&gt; manySmall(int capacity) {
        List&lt;List&lt;String&gt;&gt; all = new ArrayList&lt;&gt;(10_000);
        for (int i = 0; i &lt; 10_000; i++) {
            List&lt;String&gt; tags = capacity &lt; 0 ? new ArrayList&lt;&gt;() : new ArrayList&lt;&gt;(capacity);
            tags.add("a");
            tags.add("b");
            all.add(tags);
        }
        return all;
    }

    static void measure(String name, Supplier&lt;Object&gt; task) {
        for (int k = 0; k &lt; 20; k++) sink = task.get();
        long b0 = TM.getCurrentThreadAllocatedBytes();
        sink = task.get();
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-34s allocated=%,11d bytes%n", name, bytes);
    }

    public static void main(String[] args) {
        System.out.println("-- one big collection, 100,000 elements");
        measure("new ArrayList&lt;&gt;()", () -&gt; list(new ArrayList&lt;&gt;()));
        measure("new ArrayList&lt;&gt;(N)", () -&gt; list(new ArrayList&lt;&gt;(N)));
        measure("new HashMap&lt;&gt;()", () -&gt; map(new HashMap&lt;&gt;()));
        measure("new HashMap&lt;&gt;(N)", () -&gt; map(new HashMap&lt;&gt;(N)));
        measure("HashMap.newHashMap(N)", () -&gt; map(HashMap.newHashMap(N)));
        System.out.println("-- 10,000 small lists, 2 elements each");
        measure("new ArrayList&lt;&gt;()", () -&gt; manySmall(-1));
        measure("new ArrayList&lt;&gt;(2)", () -&gt; manySmall(2));
        measure("new ArrayList&lt;&gt;(1000)  // &#92;"to be safe&#92;"", () -&gt; manySmall(1000));
    }
}</code></pre>
<pre><code class="language-bash">java 04-dat-san.java</code></pre>
<div class="out">-- one big collection, 100,000 elements
new ArrayList&lt;&gt;()                  allocated=  1,280,952 bytes
new ArrayList&lt;&gt;(N)                 allocated=    400,040 bytes
new HashMap&lt;&gt;()                    allocated=  5,297,376 bytes
new HashMap&lt;&gt;(N)                   allocated=  4,772,944 bytes
HashMap.newHashMap(N)              allocated=  4,248,640 bytes
-- 10,000 small lists, 2 elements each
new ArrayList&lt;&gt;()                  allocated=    840,040 bytes
new ArrayList&lt;&gt;(2)                 allocated=    520,040 bytes
new ArrayList&lt;&gt;(1000)  // "to be safe" allocated= 40,440,040 bytes</div>
<p>Three readings:</p>
<ul><li>A correctly sized ArrayList allocates exactly one array; the default one requests more than three times the bytes because old arrays are left behind on each growth.</li><li>HashMap gains much less, because most bytes are the per-entry nodes — presizing cannot remove them.</li><li>Reserving 1000 slots “to be safe” for two-element lists costs dozens of times more memory.</li></ul>
<p><code>new HashMap&lt;&gt;(N)</code> takes a <em>table capacity</em>, not an entry count. For an entry count use <code>HashMap.newHashMap(N)</code> (Java 19+). JDK 21 code in <code>HashMap.java</code>, <code>calculateHashMapCapacity</code> and <code>newHashMap</code>:</p>
<pre><code class="language-java">    static int calculateHashMapCapacity(int numMappings) {
        return (int) Math.ceil(numMappings / (double) DEFAULT_LOAD_FACTOR);
    }
…
    public static &lt;K, V&gt; HashMap&lt;K, V&gt; newHashMap(int numMappings) {
        if (numMappings &lt; 0) {
            throw new IllegalArgumentException("Negative number of mappings: " + numMappings);
        }
        return new HashMap&lt;&gt;(calculateHashMapCapacity(numMappings));
    }</code></pre>
<p>It divides the entry count by the 0.75 load factor and rounds up, so the map does not resize when it reaches exactly N.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exact size known?</div><div class="lz-nsub">E.g. copying another list: pass <code>source.size()</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Typical size known?</div><div class="lz-nsub">Presize only if most instances get close and the code is hot.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Unknown</div><div class="lz-nsub">Keep the default. A big guess tends to hurt.</div></div></div></div>
<p><strong>What if N comes from the user</strong> (a <code>?size=2000000000</code> parameter, or a length field in CTCache’s TCP protocol)? <code>new ArrayList&lt;&gt;(size)</code> requests a huge array immediately; one request is enough for an <code>OutOfMemoryError</code>. Always enforce an upper bound before using a client’s number as a capacity.</p>

<h3>6. Reusing Pattern</h3>
<p>A <strong>regex</strong> (regular expression) must be <em>compiled</em> into a matching structure before use. <code>Pattern</code> is the compiled form; <code>Matcher</code> is a working cursor over one string. Analogy: <code>Pattern</code> is a cake mould made once; <code>Matcher</code> is the hand pressing dough. <code>s.matches(regex)</code> makes a new mould every time and discards it.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.function.IntSupplier;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class RegexReuse {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 1_000_000;
    static final String REGEX = "user:[0-9]{1,9}";
    static final Pattern KEY = Pattern.compile(REGEX);
    static final String[] INPUT = {"user:1", "user:42", "user:123456", "order:9"};
    static final String CSV = "alice, bob, carol";

    static int stringMatches() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (INPUT[i &amp; 3].matches(REGEX)) ok++;
        return ok;
    }

    static int sharedPattern() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (KEY.matcher(INPUT[i &amp; 3]).matches()) ok++;
        return ok;
    }

    static int reusedMatcher() {
        int ok = 0;
        Matcher m = KEY.matcher("");
        for (int i = 0; i &lt; N; i++) if (m.reset(INPUT[i &amp; 3]).matches()) ok++;
        return ok;
    }

    static int byHand() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (isUserKey(INPUT[i &amp; 3])) ok++;
        return ok;
    }

    static boolean isUserKey(String s) {
        int len = s.length();
        if (len &lt; 6 || len &gt; 14 || !s.startsWith("user:")) return false;
        for (int i = 5; i &lt; len; i++) {
            char c = s.charAt(i);
            if (c &lt; '0' || c &gt; '9') return false;
        }
        return true;
    }

    static final Pattern COMMA = Pattern.compile(",&#92;&#92;s*");

    static int splitOneChar() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += CSV.split(",").length;
        return sum;
    }

    static int splitRegex() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += CSV.split(",&#92;&#92;s*").length;
        return sum;
    }

    static int splitShared() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += COMMA.split(CSV).length;
        return sum;
    }

    static void measure(String name, IntSupplier task) {
        for (int k = 0; k &lt; 3; k++) task.getAsInt();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        int result = task.getAsInt();
        long ns = (System.nanoTime() - t0) / N;
        long bytes = (TM.getCurrentThreadAllocatedBytes() - b0) / N;
        System.out.printf("%-26s result=%d  %4d bytes/op  %4d ns/op%n", name, result, bytes, ns);
    }

    public static void main(String[] args) {
        measure("s.matches(regex)", RegexReuse::stringMatches);
        measure("KEY.matcher(s).matches()", RegexReuse::sharedPattern);
        measure("m.reset(s).matches()", RegexReuse::reusedMatcher);
        measure("hand-written loop", RegexReuse::byHand);
        measure("split(&#92;",&#92;")", RegexReuse::splitOneChar);
        measure("split(&#92;",&#92;&#92;&#92;&#92;s*&#92;")", RegexReuse::splitRegex);
        measure("COMMA.split(s)", RegexReuse::splitShared);
    }
}</code></pre>
<pre><code class="language-bash">java 05-regex.java</code></pre>
<div class="out">s.matches(regex)           result=750000  1680 bytes/op   133 ns/op
KEY.matcher(s).matches()   result=750000   208 bytes/op    35 ns/op
m.reset(s).matches()       result=750000     0 bytes/op    26 ns/op
hand-written loop          result=750000     0 bytes/op     3 ns/op
split(",")                 result=3000000   232 bytes/op    84 ns/op
split(",&#92;&#92;s*")             result=3000000   984 bytes/op   366 ns/op
COMMA.split(s)             result=3000000   440 bytes/op   221 ns/op</div>
<ul><li>Moving the <code>Pattern</code> to <code>static final</code> is the most worthwhile step: a one-line change, still readable.</li><li><code>reset</code> on a <code>Matcher</code> removes the remaining allocation, but a <code>Matcher</code> holds state and is <strong>not thread-safe</strong>. Use it only as a local variable in one loop.</li><li>The hand-written check is fastest here, but longer and easier to get wrong. Do it only when JFR points exactly there.</li></ul>
<p><code>split</code> does not always use regex. <code>String.java</code>, method <code>split(String, int, boolean)</code> has a fastpath:</p>
<pre><code class="language-java">        if (((regex.length() == 1 &amp;&amp;
                ".$|()[{^?*+&#92;&#92;".indexOf(ch = regex.charAt(0)) == -1) ||
                (regex.length() == 2 &amp;&amp;
                        regex.charAt(0) == '&#92;&#92;' &amp;&amp;
                        (((ch = regex.charAt(1))-'0')|('9'-ch)) &lt; 0 &amp;&amp;
                        ((ch-'a')|('z'-ch)) &lt; 0 &amp;&amp;
                        ((ch-'A')|('Z'-ch)) &lt; 0)) &amp;&amp;
                (ch &lt; Character.MIN_HIGH_SURROGATE ||
                        ch &gt; Character.MAX_LOW_SURROGATE))
        {
            // All the checks above can potentially be constant folded by
            // a JIT/AOT compiler when the regex is a constant string.
            // That requires method inlining of the checks, which is only
            // possible when the actual split logic is in a separate method
            // because the large split loop can usually not be inlined.
            return split(ch, limit, withDelimiters);
        }
        Pattern pattern = Pattern.compile(regex);
        return withDelimiters
                ? pattern.splitWithDelimiters(this, limit)
                : pattern.split(this, limit);
    }</code></pre>
<p>A one-character separator that is not a metacharacter (such as <code>","</code>) is cut directly, with no <code>Pattern</code>. <code>",&#92;&#92;s*"</code> falls through to <code>Pattern.compile</code> on every call. Note that <code>split(",")</code> and <code>split(",&#92;&#92;s*")</code> give <em>different</em> results for <code>"alice, bob"</code>: the first keeps the space before <code>bob</code>. Equal element counts do not make them interchangeable.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “With a static final Pattern, regex is no longer dangerous.”</strong> Precompiling removes only the compile cost. A nested-repetition pattern such as <code>(.*a){25}</code> can still consume a whole CPU core on attacker-chosen input (ReDoS, regular expression denial of service). Avoid it: cap input length before matching and avoid nested quantifiers; catching it with a thread dump is in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">lesson 12.3</a>.</p></div>

<h3>7. Exceptions as control flow</h3>
<p><strong>Control flow</strong> is the path a program takes: branches, loops, exits. Using <code>try/catch</code> to answer an ordinary question (“is this string a number?”) is pulling the fire alarm to call a friend to lunch. Lesson 5.1 measured the cost of <em>one</em> throw. The practical question is: <strong>how often does it throw?</strong> The experiment reads a TTL (time to live) field with different shares of bad input, at call depth 40 to resemble a layered request:</p>
<pre><code class="language-java">class ParseTtl {
    static final int N = 200_000;

    static int byException(String s) {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    static int byCheck(String s) {
        int len = s.length();
        if (len == 0 || len &gt; 9) return -1;
        for (int i = 0; i &lt; len; i++) {
            char c = s.charAt(i);
            if (c &lt; '0' || c &gt; '9') return -1;
        }
        return Integer.parseInt(s);
    }

    static long deep(int depth, String[] input, boolean useException) {
        if (depth &gt; 0) return deep(depth - 1, input, useException);
        long sum = 0;
        for (int i = 0; i &lt; N; i++) {
            String s = input[i % input.length];
            sum += useException ? byException(s) : byCheck(s);
        }
        return sum;
    }

    static String[] inputWithBadPercent(int percent) {
        String[] input = new String[100];
        for (int i = 0; i &lt; 100; i++) input[i] = i &lt; percent ? "abc" : "3600";
        return input;
    }

    public static void main(String[] args) {
        for (int percent : new int[] {0, 1, 50, 100}) {
            String[] input = inputWithBadPercent(percent);
            for (int k = 0; k &lt; 3; k++) { deep(40, input, true); deep(40, input, false); }
            long t0 = System.nanoTime();
            long a = deep(40, input, true);
            long t1 = System.nanoTime();
            long b = deep(40, input, false);
            long t2 = System.nanoTime();
            System.out.printf("bad input %3d%%: try/catch %5d ns/op | check first %3d ns/op | same result: %b%n",
                    percent, (t1 - t0) / N, (t2 - t1) / N, a == b);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-exception-dieu-khien.java</code></pre>
<div class="out">bad input   0%: try/catch    10 ns/op | check first  11 ns/op | same result: true
bad input   1%: try/catch    32 ns/op | check first  15 ns/op | same result: true
bad input  50%: try/catch   870 ns/op | check first   9 ns/op | same result: true
bad input 100%: try/catch  1606 ns/op | check first   2 ns/op | same result: true</div>
<p>All-valid input: both ways are equal — a <code>try</code> block that does not throw is nearly free. The more bad input, the costlier throwing becomes. And <strong>who decides the bad share? Whoever sends the requests.</strong> An attacker just sends junk to force your server down the most expensive path. Defence: validate shape at the door, rate-limit, and do not log a full stack trace for each bad input.</p>
<p>Note that <code>byCheck</code> is <em>not</em> fully equivalent: it rejects negatives, <code>"+5"</code> and 10-digit numbers. For a TTL that is intentional; elsewhere rewrite the condition. And do not overcorrect: truly abnormal failures (lost connection, corrupt data) should remain exceptions.</p>

<h3>8. What logging costs</h3>
<p>A <strong>log level</strong> is a filter threshold: at INFO, DEBUG/FINE lines are dropped. We use <code>java.util.logging</code> (JUL), built into the JDK, so no library is needed; JUL’s FINE corresponds to DEBUG. A question often answered wrongly: <em>is a disabled log line free?</em></p>
<pre><code class="language-java">import java.io.OutputStream;
import java.lang.management.ManagementFactory;
import java.util.logging.Formatter;
import java.util.logging.Level;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;
import java.util.logging.StreamHandler;

class LogCost {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final Logger LOG = Logger.getLogger("ctcache");
    static int toStringCalls;

    record Entry(String key, byte[] value, long ttl) {
        @Override public String toString() {
            toStringCalls++;
            return "Entry[key=" + key + ", bytes=" + value.length + ", ttl=" + ttl + "]";
        }
    }

    static final Entry E = new Entry("user:42", new byte[128], 3600);

    static void measure(String name, int n, Runnable call) {
        for (int i = 0; i &lt; n; i++) call.run();
        toStringCalls = 0;
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        for (int i = 0; i &lt; n; i++) call.run();
        long ns = (System.nanoTime() - t0) / n;
        long bytes = (TM.getCurrentThreadAllocatedBytes() - b0) / n;
        System.out.printf("%-30s toString=%7d  %5d bytes/call  %5d ns/call%n", name, toStringCalls, bytes, ns);
    }

    public static void main(String[] args) {
        LOG.setUseParentHandlers(false);
        LOG.setLevel(Level.INFO);
        StreamHandler handler = new StreamHandler(OutputStream.nullOutputStream(), new SimpleFormatter());
        LOG.addHandler(handler);
        int n = 500_000;

        System.out.println("-- level INFO, so FINE is OFF (nothing is written)");
        measure("fine(&#92;"put &#92;" + E)", n, () -&gt; LOG.fine("put " + E));
        measure("log(FINE, &#92;"put {0}&#92;", E)", n, () -&gt; LOG.log(Level.FINE, "put {0}", E));
        measure("fine(() -&gt; &#92;"put &#92;" + E)", n, () -&gt; LOG.fine(() -&gt; "put " + E));
        measure("if (isLoggable(FINE)) ...", n, () -&gt; {
            if (LOG.isLoggable(Level.FINE)) LOG.fine("put " + E);
        });

        System.out.println("-- INFO is ON (formatted, then thrown away)");
        measure("info, SimpleFormatter", 100_000, () -&gt; LOG.info("put " + E));
        handler.setFormatter(new Formatter() {
            @Override public String format(LogRecord r) {
                return r.getLevel().getName() + " " + r.getMessage() + "&#92;n";
            }
        });
        measure("info, no caller lookup", 100_000, () -&gt; LOG.info("put " + E));
    }
}</code></pre>
<pre><code class="language-bash">java 07-log.java</code></pre>
<div class="out">-- level INFO, so FINE is OFF (nothing is written)
fine("put " + E)               toString= 500000    120 bytes/call     19 ns/call
log(FINE, "put {0}", E)        toString=      0      0 bytes/call     16 ns/call
fine(() -&gt; "put " + E)         toString=      0      0 bytes/call      4 ns/call
if (isLoggable(FINE)) ...      toString=      0      0 bytes/call      4 ns/call
-- INFO is ON (formatted, then thrown away)
info, SimpleFormatter          toString= 100000   5936 bytes/call   5727 ns/call
info, no caller lookup         toString= 100000    568 bytes/call    576 ns/call</div>
<p>With <code>fine("put " + E)</code>, <code>toString</code> runs all 500,000 times although nothing is written. It is a Java rule: <strong>arguments are evaluated before the method is called</strong>. The string is built before the logger can check the level. The other three never call <code>toString</code>. The nanoseconds of disabled lines are tiny and vary between runs; do not rank those three.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Evaluate arguments</span><span class="lz-d">Concatenation and calls ALWAYS run. A lambda is only created, not run.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Check the level</span><span class="lz-d">Disabled: return at once.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Build the record and format</span><span class="lz-d">Time, level, message, possibly the calling class and method.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Write to the sink</span><span class="lz-d">Console, file, network. Often slow and serialized.</span></div></div>
<p>When INFO is <em>enabled</em>, each line costs thousands of bytes with <code>SimpleFormatter</code>, far less with a custom formatter that only joins level and message (no date, no caller lookup) — the gap comes from both. JUL infers the calling class and method by walking the call stack when the formatter needs them. In Logback/Log4j, pattern layout symbols that print line numbers or method names also require a stack walk — enable only when truly needed.</p>

<h4>Synchronous logging: one slow disk lines up the whole thread group</h4>
<pre><code class="language-java">import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;
import java.util.logging.StreamHandler;

class SlowSink {
    static class SlowDisk extends OutputStream {
        @Override public void write(int b) { }
        @Override public void write(byte[] b, int off, int len) { }
        @Override public void flush() {
            try { Thread.sleep(2); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }

    static long run(Logger log, boolean writeLog) throws InterruptedException {
        List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
        long t0 = System.nanoTime();
        for (int t = 0; t &lt; 8; t++) {
            Thread th = new Thread(() -&gt; {
                for (int i = 0; i &lt; 50; i++) {
                    try { Thread.sleep(2); } catch (InterruptedException e) { return; }
                    if (writeLog) log.info("request done");
                }
            });
            threads.add(th);
            th.start();
        }
        for (Thread th : threads) th.join();
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws InterruptedException {
        Logger log = Logger.getLogger("ctcache");
        log.setUseParentHandlers(false);
        log.addHandler(new StreamHandler(new SlowDisk(), new SimpleFormatter()) {
            @Override public void publish(LogRecord r) {
                super.publish(r);
                flush();
            }
        });
        System.out.println("8 threads x 50 requests, each request = 2 ms of work");
        System.out.println("without logging : " + run(log, false) + " ms");
        System.out.println("with logging    : " + run(log, true) + " ms  (each flush takes 2 ms)");
    }
}</code></pre>
<pre><code class="language-bash">java 08-log-dong-bo.java</code></pre>
<div class="out">8 threads x 50 requests, each request = 2 ms of work
without logging : 127 ms
with logging    : 1077 ms  (each flush takes 2 ms)</div>
<p>The fake sink is slowed by 2 ms on each <code>flush</code> (pushing the buffer out). Eight threads should run in parallel, but 400 flushes go one at a time. The bytecode of <code>StreamHandler.flush()</code> (<code>javap -c -p java.util.logging.StreamHandler</code>) shows it takes a lock — an internal lock or <code>monitorenter</code>:</p>
<div class="out">  public void flush();
    Code:
       0: aload_0
       1: invokevirtual #32                 // Method tryUseLock:()Z
       4: ifeq          28
…
      28: aload_0
      29: dup
      30: astore_1
      31: monitorenter</div>
<p>Like a whole class with a single hand-in window. Remedies: log less, or use an asynchronous appender (push into a queue, another thread writes). You must then decide: when the queue is full, block the caller or drop logs; and on a sudden crash the queued lines are lost.</p>
<p>With Spring Boot you usually use SLF4J (this snippet needs the SLF4J library — not run here):</p>
<pre><code class="language-java">log.debug("put {}", entry);                     <span class="tok-comment">// toString runs only when DEBUG is on</span>
log.debug("state {}", cache.dumpEverything());  <span class="tok-comment">// dumpEverything() STILL runs when DEBUG is off</span>
if (log.isDebugEnabled()) {
    log.debug("state {}", cache.dumpEverything());
}</code></pre>
<p>Node.js behaves the same here: <code>logger.debug(JSON.stringify(user))</code> still runs <code>JSON.stringify</code> with debug off. The difference is the effect of a slow sink: Node runs JavaScript on one thread, so a synchronous write blocks the whole event loop; on the JVM, the threads that write queue behind each other.</p>
<div class="callout danger"><p><strong>The attacker’s angle.</strong> User input flowing straight into logs is an attack surface. Log4Shell (CVE-2021-44228, disclosed 12/2021): Log4j 2 performed JNDI lookups (resolving a named resource, possibly on another machine) on the logged string, leading to remote code execution. Milder: injecting newlines to forge a log line. Defence: update the logging library, strip control characters, never log passwords, tokens or card numbers.</p></div>

<h3>9. Decision table: what to fix, and when</h3>
<table><thead><tr><th>Area</th><th>Do it while writing</th><th>Only when measurement says so</th></tr></thead><tbody><tr><td>Regex</td><td><code>static final Pattern</code> for fixed, repeated patterns</td><td>Reuse Matcher, hand-write</td></tr><tr><td>Logging</td><td>Parameters or lambdas, no concatenation</td><td>Async appender, fewer INFO lines</td></tr><tr><td>Strings</td><td>StringBuilder/joining in loops</td><td>Presize, drop format</td></tr><tr><td>Collections</td><td>Pass <code>size()</code> when known</td><td>Tune sizes from statistics</td></tr><tr><td>Boxing</td><td>No <code>Long</code>/<code>Integer</code> accumulators</td><td>Switch to arrays or mutable cells</td></tr><tr><td>Exceptions</td><td>Do not throw for normal cases</td><td>Exceptions without stack traces</td></tr></tbody></table>
<p>The middle column does not hurt readability, so do it by default. The right column trades clarity for speed, so it needs evidence.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “The new version allocates less, so it is a correct optimization.”</strong> Both versions must do the same job. <code>lean</code> in section 2 gives the same <code>sink</code> only for input shaped like <code>get key</code>. It differs from <code>wasteful</code> in several places: a non-GET command returns -1 instead of <code>debug.length()</code>; leading spaces make it reject the command; several spaces or a tab between command and key, a trailing space, or extra arguments all give different results; on a line with no key one throws an exception and the other returns -1. Write edge-case tests first, decide which differences are intended, then change.</p></div>
<p>Call both methods on the edge cases (save as <code>13-lean-khac-biet.java</code>, run <code>java 13-lean-khac-biet.java</code>):</p>
<pre><code class="language-java">class LeanDiff {
    static int wasteful(String line) {
        String[] parts = line.trim().split("&#92;&#92;s+");
        String cmd = parts[0].toUpperCase();
        String debug = String.format("cmd=%s key=%s", cmd, parts[1]);
        return cmd.equals("GET") ? parts[1].length() : debug.length();
    }

    static int lean(String line) {
        int space = line.indexOf(' ');
        if (space == 3 &amp;&amp; line.regionMatches(true, 0, "GET", 0, 3)) {
            return line.length() - space - 1;
        }
        return -1;
    }

    static String call(java.util.function.ToIntFunction&lt;String&gt; f, String s) {
        try { return String.valueOf(f.applyAsInt(s)); }
        catch (RuntimeException e) { return e.getClass().getSimpleName(); }
    }

    public static void main(String[] args) {
        String[] cases = {"get user:1", "del user:1", " get user:1", "get  user:1",
                          "get&#92;tuser:1", "get user:1 ", "get a b", "get"};
        for (String s : cases)
            System.out.printf("%-16s wasteful=%-32s lean=%s%n",
                    "&#92;"" + s.replace("&#92;t", "&#92;&#92;t") + "&#92;"",
                    call(LeanDiff::wasteful, s), call(LeanDiff::lean, s));
    }
}</code></pre>
<div class="out">"get user:1"     wasteful=6                                lean=6
"del user:1"     wasteful=18                               lean=-1
" get user:1"    wasteful=6                                lean=-1
"get  user:1"    wasteful=6                                lean=7
"get&#92;tuser:1"    wasteful=6                                lean=-1
"get user:1 "    wasteful=6                                lean=7
"get a b"        wasteful=1                                lean=3
"get"            wasteful=ArrayIndexOutOfBoundsException   lean=-1</div>
<p>Only the first line matches. All input in the section 2 measurement has that shape, so an equal <code>sink</code> does not prove the two methods equivalent.</p>

<h3>Step by step: what you type</h3>
<ol><li>Create a directory and save the programs above under the same file names.</li><li><code>java 01-cap-phat.java wasteful</code> without flags, then with <code>-Xms64m -Xmx64m</code>: compare GC runs.</li><li><code>javac -d build 02-boxing-dem.java</code> and <code>javap -c -p -cp build HitCounter</code>: find <code>Long.valueOf</code>.</li><li>Run <code>05-regex.java</code> twice; see which column is stable (bytes) and which drifts (ns).</li><li>In <code>08-log-dong-bo.java</code> change the <code>flush</code> <code>sleep(2)</code> to 4 and predict the time before running.</li></ol>

<h3>How it is done at work</h3>
<ul><li><strong>Code review:</strong> reviewers often flag <code>matches</code>/<code>replaceAll</code> in loops, concatenated log messages, <code>try/catch</code> for branching, capacities taken directly from a request. The project’s static analysis tool may flag some automatically.</li><li><strong>A performance PR (pull request)</strong> should include: the symptom, a JFR recording or before/after numbers, how they were measured, and tests preserving behaviour.</li><li><strong>Production:</strong> default level INFO, enable DEBUG temporarily for one package then disable (Spring Boot Actuator has a <code>loggers</code> endpoint); watch GC frequency and pause times; keep JFR ready for incidents.</li></ul>
<div class="note-ct"><p><strong>Link to CTCache:</strong> the server’s hot path reads a command line, splits it, looks up the table and writes a reply. In lab 12.6, record JFR under load, find the top allocation site, fix <em>one</em> thing, measure again and report both numbers.</p></div>

<h3>Interview questions</h3>
<p><strong>Fresher — “Does <code>"a,b".split(",")</code> compile a regex?”</strong><br>Model answer: <code>split</code> takes a regex, but the JDK has a fastpath for a single non-special character, so no <code>Pattern</code> is created. <em>Follow-up: what does <code>split(".")</code> return, and why?</em> The dot matches every character, so all pieces are empty and removed: an empty array. Common mistake: “split cuts by a plain string”.</p>
<p><strong>1–2 years — “DEBUG is off. What does the log line still cost?”</strong><br>Model answer: arguments are still evaluated; concatenation still calls <code>toString</code>. Use parameters or a supplier. <em>Follow-up: why does <code>{}</code> not save an expensive method call?</em> Java evaluates arguments before the call. Common mistake: “the logger knows, so it is free”.</p>
<p><strong>1–2 years — “Should every ArrayList be presized?”</strong><br>Model answer: only when the size is known; over-guessing wastes memory, especially with many small lists. <em>Follow-up: why does HashMap gain less than ArrayList?</em> Most of its memory is per-entry nodes. Common mistake: passing the entry count to <code>new HashMap&lt;&gt;(n)</code> and believing it will not resize.</p>
<p><strong>3–4 years — “Frequent GC is hurting p99. What do you do?”</strong><br>Model answer: read the GC log for heap after collection (leak or just allocation); record JFR to find allocation sites; remove needless work at the top one; only then tune heap/young sizes; re-measure under the same load. <em>Follow-up: if dying young is cheap, why is it still a problem?</em> A young GC costs mostly by survivors, but fast allocation raises the number of collections and promotes in-flight objects. Common mistake: “call <code>System.gc()</code>” or “add an object pool”.</p>
<p><strong>3–4 years — “A colleague’s PR says ‘much faster’ after replacing a stream with a loop. What do you check?”</strong><br>Model answer: how it was measured, what share of the request that code takes, whether behaviour is unchanged, whether the next person can read it. <em>Follow-up: why is a <code>for</code> loop timed with <code>nanoTime</code> not enough?</em> JIT warm-up, dead-code elimination, single-run noise. Common mistake: looking only at the average.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-cap-phat.java</code> in <code>wasteful</code> mode with <code>-Xms64m -Xmx64m</code>; note “bytes per request” and “GC runs”.</li><li>Change <em>only</em> <code>split("&#92;&#92;s+")</code> to a <code>static final Pattern</code> and rerun. Note the new numbers.</li><li>Continue one change at a time (<code>String.format</code>, <code>toUpperCase</code>); after each, check that <code>sink</code> is still <code>23670000</code>. If you drop the <code>debug</code> string, the <code>: debug.length()</code> branch no longer compiles: replace that branch with -1; explain why <code>sink</code> does not change for this input, and which input would change it.</li><li>In <code>06-exception-dieu-khien.java</code>, add 10% to the array <code>{0, 1, 50, 100}</code> and predict first.</li></ol><p><strong>Done when:</strong> you have a table of at least three rows (change → bytes per request → GC runs), <code>sink</code> is unchanged, and you can name the change that contributed most.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Allocation rate</span><span class="v">Bytes of new objects created per unit of time.</span></div><div class="kv"><span class="k">Hot path</span><span class="v">Code that runs very often or takes most of the time.</span></div><div class="kv"><span class="k">Boxing</span><span class="v">Wrapping a primitive into a wrapper object.</span></div><div class="kv"><span class="k">Presizing</span><span class="v">Allocating a large enough array up front.</span></div><div class="kv"><span class="k">Pattern / Matcher</span><span class="v">Pattern can be shared; Matcher holds state and must not be shared between threads.</span></div><div class="kv"><span class="k">Object pool</span><span class="v">Objects kept for borrow-and-return instead of being created anew.</span></div><div class="kv"><span class="k">Log level</span><span class="v">The threshold that decides which lines are written.</span></div><div class="kv"><span class="k">Flush</span><span class="v">Forcing buffered data out to the sink.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Measure the share first; speeding up a tiny part gains nothing.</li><li>Allocating is cheap at request time, but lots of garbage makes GC frequent; removing needless work is the best fix.</li><li>Boxing hides in counting maps; StringBuilder still wastes if you concatenate inside <code>append</code>.</li><li>Presize when the size is known; over-guessing or trusting a client’s number is dangerous.</li><li>Keep a <code>Pattern</code> in a constant; exceptions cost only when thrown, and the sender of input controls how often.</li><li>A disabled log line still evaluates its arguments; an enabled one can make threads queue.</li></ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Pattern Javadoc (Java 21)</span><span class="lc-sub">Regex syntax, and the note that Pattern is thread-safe while Matcher is not.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.logging/java/util/logging/Logger.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Logger Javadoc (Java 21)</span><span class="lc-sub">Supplier and parameter variants, and level filtering.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">JEP 280: Indify String Concatenation</span><span class="lc-sub">Why + became invokedynamic in Java 9.</span></span></a>
<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener"><span class="lc-ico">⏱</span><span class="lc-body"><span class="lc-title">OpenJDK JMH</span><span class="lc-sub">The microbenchmark tool to use in real projects instead of hand-written loops.</span></span></a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener"><span class="lc-ico">🛡</span><span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">The official vulnerability list, including CVE-2021-44228.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · Tối ưu thường gặp</span>
<h2>Chỉ sửa chỗ mà số đo chỉ ra, và sáu chỗ hay bị chỉ ra nhất đều là “làm lại việc đã làm” hoặc “tạo ra thứ rồi vứt ngay”</h2>
<p class="lead">Dịch vụ Java của bạn chạy đúng nhưng GC (garbage collector — bộ gom rác) dọn liên tục, CPU cao. Bài này đo trước và sau sáu chỗ sửa quen thuộc: cấp phát, boxing, nối chuỗi, đặt sẵn sức chứa, regex và log, cùng exception dùng để rẽ nhánh. Bạn sẽ biết chỗ nào đáng sửa, chỗ nào không.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-chi-phi-thuat-toan">LAB211 7.2</a>: chọn đúng thuật toán và cấu trúc dữ liệu trước, và chứng minh bằng phép đếm. Bài này giả sử thuật toán đã đúng, và đi xuống tầng JVM: đo byte được cấp phát, số lần GC, đọc bytecode.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a> (giá của lớp bao), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">bài 2.2</a> (<code>s += x</code> trong vòng lặp chậm), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a> (resize của HashMap) và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a> (exception tốn vì chụp stack trace). Ở đây không giảng lại cơ chế, chỉ hỏi: <strong>trong mã thật, sửa thế nào và được gì</strong>.</p></div>

<h3>0. Cách đọc số đo trong bài</h3>
<p>Mọi số dưới đây đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi. Máy bạn sẽ khác. Mỗi bảng là <strong>một lần chạy</strong>, đo bằng chương trình tự viết chứ không phải JMH (Java Microbenchmark Harness — bộ khung đo vi mô chuẩn, xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>). Vì vậy hãy tin <strong>số byte và số lần đếm</strong> hơn số nano giây.</p>
<p>Số byte lấy từ <code>getCurrentThreadAllocatedBytes()</code>: JVM trả lời “luồng này đã xin tổng cộng bao nhiêu byte”. Giống đồng hồ điện: đọc trước, chạy việc, đọc sau, lấy hiệu.</p>

<h3>1. Trước khi sửa: chỗ đó chiếm bao nhiêu phần thời gian?</h3>
<p>Liên tưởng: bạn đi từ nhà tới trường mất 40 phút, trong đó 38 phút kẹt ở một ngã tư. Buộc dây giày nhanh hơn không giúp gì. Chương trình sau giả một request: chờ “database” 5 ms, rồi gọi <code>String.format</code> 50 lần (một thứ hay bị chê là chậm).</p>
<pre><code class="language-java">class WhereTimeGoes {
    static long sink;

    static void fakeQuery() {
        try { Thread.sleep(5); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static void buildResponse() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; 50; i++) sb.append(String.format("%d;", i));
        sink += sb.length();
    }

    public static void main(String[] args) {
        for (int i = 0; i &lt; 2_000; i++) buildResponse();
        long query = 0, build = 0;
        for (int i = 0; i &lt; 200; i++) {
            long t0 = System.nanoTime();
            fakeQuery();
            long t1 = System.nanoTime();
            buildResponse();
            long t2 = System.nanoTime();
            query += t1 - t0;
            build += t2 - t1;
        }
        double total = query + build;
        System.out.printf("query (waiting)    : %5.2f ms/request  %4.1f%% of total%n", query / 200 / 1e6, 100 * query / total);
        System.out.printf("build (50 formats) : %5.2f ms/request  %4.1f%% of total%n", build / 200 / 1e6, 100 * build / total);
    }
}</code></pre>
<pre><code class="language-bash">java 09-ty-trong.java</code></pre>
<div class="out">query (waiting)    :  6.18 ms/request  99.8% of total
build (50 formats) :  0.02 ms/request   0.2% of total</div>
<p><code>Thread.sleep(5)</code> thực tế ngủ hơn 5 ms. Phần dựng chuỗi chỉ chiếm 0,2%: xoá hẳn nó đi, người dùng không nhận ra. Đây là ý của <strong>định luật Amdahl</strong> (Amdahl’s law): phần bạn tăng tốc chiếm tỉ lệ bao nhiêu thì lợi ích tối đa bị chặn bởi tỉ lệ đó.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có triệu chứng</span><span class="lz-d">p99 (99% request nhanh hơn mức này) cao, CPU cao, GC dày.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo tìm chỗ nóng</span><span class="lz-d">JFR chỉ ra phương thức tốn CPU và nơi cấp phát nhiều.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa một chỗ</span><span class="lz-d">Giữ nguyên hành vi, có test chứng minh.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo lại</span><span class="lz-d">Cùng tải, cùng cờ JVM. Không cải thiện thì bỏ thay đổi.</span></div></div>
<p><strong>Mã nóng</strong> (hot path) là đoạn chạy rất nhiều lần hoặc chiếm nhiều thời gian. Mọi lời khuyên trong bài chỉ áp dụng cho mã nóng. Ngoài mã nóng, hãy chọn cách viết dễ đọc nhất.</p>

<h3>2. Tốc độ cấp phát và GC</h3>
<p><strong>Tốc độ cấp phát</strong> (allocation rate) là số byte đối tượng mới sinh ra trong một đơn vị thời gian. Xin một đối tượng rất rẻ: JVM chỉ đẩy con trỏ trong TLAB (vùng cấp phát riêng của luồng, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">bài 1.3</a>). Cái giá đến sau: vùng trẻ đầy nhanh hơn thì GC phải chạy nhiều lần hơn. Giống uống nước bằng cốc giấy: lấy cốc rất nhanh, nhưng thùng rác đầy thì phải đi đổ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Request tạo đối tượng tạm</span><span class="lz-d">Chuỗi cắt ra, mảng, Matcher, hộp Long…</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Eden đầy</span><span class="lz-d">Eden là phần của vùng trẻ nơi đối tượng mới ra đời.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Young GC dừng chương trình</span><span class="lz-d">Chép đối tượng còn sống đi, bỏ cả vùng.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đối tượng đang dùng dở “già” thêm</span><span class="lz-d">GC càng dày, đối tượng của request đang chạy càng dễ bị đẩy sang vùng già.</span></div></div>
<p>Chương trình sau xử lý cùng 3 triệu dòng lệnh <code>get user:N</code> của CTCache (máy chủ cache của khoá) theo hai cách:</p>
<pre><code class="language-java">import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;

class AllocationRate {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static long sink;

    static int wasteful(String line) {
        String[] parts = line.trim().split("&#92;&#92;s+");
        String cmd = parts[0].toUpperCase();
        String debug = String.format("cmd=%s key=%s", cmd, parts[1]);
        return cmd.equals("GET") ? parts[1].length() : debug.length();
    }

    static int lean(String line) {
        int space = line.indexOf(' ');
        if (space == 3 &amp;&amp; line.regionMatches(true, 0, "GET", 0, 3)) {
            return line.length() - space - 1;
        }
        return -1;
    }

    static long gcCount() {
        long n = 0;
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans())
            n += Math.max(0, gc.getCollectionCount());
        return n;
    }

    public static void main(String[] args) {
        boolean useLean = args[0].equals("lean");
        String[] lines = new String[1000];
        for (int i = 0; i &lt; lines.length; i++) lines[i] = "get user:" + i;
        int n = 3_000_000;
        long bytes0 = TM.getCurrentThreadAllocatedBytes(), gc0 = gcCount(), t0 = System.nanoTime();
        for (int i = 0; i &lt; n; i++) {
            String line = lines[i % lines.length];
            sink += useLean ? lean(line) : wasteful(line);
        }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - bytes0;
        System.out.println(args[0] + ": sink=" + sink);
        System.out.println("  bytes per request : " + bytes / n);
        System.out.println("  GC runs           : " + (gcCount() - gc0));
        System.out.println("  wall time         : " + ms + " ms");
    }
}</code></pre>
<pre><code class="language-bash">java -Xms64m -Xmx64m 01-cap-phat.java wasteful
java -Xms64m -Xmx64m 01-cap-phat.java lean</code></pre>
<div class="out">wasteful: sink=23670000
  bytes per request : 1317
  GC runs           : 102
  wall time         : 1095 ms
lean: sink=23670000
  bytes per request : 0
  GC runs           : 0
  wall time         : 88 ms</div>
<p>Cùng <code>sink</code> <em>trên đầu vào này</em>, nhưng bản <code>wasteful</code> xin hơn 1.300 byte mỗi request và làm GC chạy hơn trăm lần. Bản <code>lean</code> chỉ đọc chuỗi có sẵn nên không xin gì. Để ý chuỗi <code>debug</code>: với đầu vào toàn <code>get</code>, nó được dựng nhưng kết quả không dùng tới. Nó không phải mã chết: với lệnh khác GET, <code>wasteful</code> trả <code>debug.length()</code>, còn ở nhánh đó <code>lean</code> <strong>cố ý đổi hành vi</strong> (trả -1). Phần lớn “tối ưu” tốt là <strong>bỏ việc thừa</strong>, nhưng phải nói rõ việc đó thừa với đầu vào nào. Các chỗ hai hàm khác nhau được liệt kê ở mục 9.</p>
<p>Xem từng lần GC bằng <code>-Xlog:gc</code> (cách đọc ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>):</p>
<pre><code class="language-bash">java -Xms64m -Xmx64m -Xlog:gc 01-cap-phat.java wasteful</code></pre>
<div class="out">[0.006s][info][gc] Using G1
[0.281s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M-&gt;5M(64M) 8.562ms
[0.353s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 34M-&gt;6M(64M) 4.266ms
[0.369s][info][gc] GC(2) Pause Young (Normal) (G1 Evacuation Pause) 41M-&gt;6M(64M) 0.762ms
…
[0.430s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.784ms
[0.442s][info][gc] GC(7) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.858ms
[0.453s][info][gc] GC(8) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.899ms
[0.465s][info][gc] GC(9) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.853ms
[0.475s][info][gc] GC(10) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;6M(64M) 0.878ms</div>
<p>Heap sau mỗi lần dọn đứng ở khoảng 6M: gần như mọi thứ đều chết trẻ, không rò rỉ. Vấn đề chỉ là <em>nhịp</em> dọn.</p>

<h4>Chỗ nào cấp phát nhiều? Hỏi JFR trước khi đoán</h4>
<p>JFR (JDK Flight Recorder — hộp đen ghi sự kiện trong JVM, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>) lấy mẫu cấp phát. Biên dịch trước để bản ghi không lẫn việc biên dịch tệp nguồn:</p>
<pre><code class="language-bash">javac -d build 01-cap-phat.java
java -Xms64m -Xmx64m -XX:StartFlightRecording=filename=alloc.jfr,settings=profile -cp build AllocationRate wasteful
jfr view allocation-by-site alloc.jfr</code></pre>
<div class="out">
                                      Allocation by Site

Method                                                                     Allocation Pressure
-------------------------------------------------------------------------- -------------------
java.util.Arrays.copyOfRangeByte(byte[], int, int)                                      62.12%
java.util.regex.Matcher.&lt;init&gt;(Pattern, CharSequence)                                   35.72%
java.util.regex.Pattern.compile()                                                        0.67%</div>
<p>Hai dòng đầu chiếm gần hết: chép mảng byte để tạo chuỗi, và hàm khởi tạo <code>Matcher</code>. Nhưng đó là hàm <em>của JDK</em>. Muốn biết <em>dòng nào của bạn</em> gọi tới chúng, đọc bản ghi bằng API <code>jdk.jfr.consumer</code> (lưu thành <code>12-doc-jfr.java</code>):</p>
<pre><code class="language-java">import java.nio.file.Path;
import java.util.Map;
import java.util.TreeMap;
import jdk.jfr.consumer.RecordedEvent;
import jdk.jfr.consumer.RecordingFile;

class AllocByMyLine {
    public static void main(String[] args) throws Exception {
        Map&lt;Integer, Long&gt; byLine = new TreeMap&lt;&gt;();
        long total = 0;
        for (RecordedEvent e : RecordingFile.readAllEvents(Path.of(args[0]))) {
            if (!e.getEventType().getName().equals("jdk.ObjectAllocationSample")) continue;
            long weight = e.getLong("weight");
            total += weight;
            if (e.getStackTrace() == null) continue;
            for (var frame : e.getStackTrace().getFrames()) {
                if (frame.getMethod().getName().equals("wasteful")) {
                    byLine.merge(frame.getLineNumber(), weight, Long::sum);
                    break;
                }
            }
        }
        for (var entry : byLine.entrySet())
            System.out.printf("wasteful() line %d : %5.1f%% of sampled allocation%n",
                    entry.getKey(), 100.0 * entry.getValue() / total);
    }
}</code></pre>
<pre><code class="language-bash">java 12-doc-jfr.java alloc.jfr</code></pre>
<div class="out">wasteful() line 10 :  36.7% of sampled allocation
wasteful() line 11 :   0.0% of sampled allocation
wasteful() line 12 :  62.8% of sampled allocation</div>
<p>Dòng 10 là <code>split("&#92;&#92;s+")</code>, dòng 12 là <code>String.format</code>. Thứ tự sửa đã rõ: <code>format</code> trước, <code>split</code> sau; <code>toUpperCase</code> để cuối vì phần của nó nhỏ.</p>
<div class="callout warn"><p><strong>0.0% ở dòng 11 không có nghĩa là không cấp phát.</strong> <code>"get".toUpperCase()</code> vẫn tạo một <code>String</code> và một <code>byte[]</code> mới, cỡ 48 byte trên hơn 1.300 byte mỗi request, tức vài phần trăm. 0.0% nghĩa là <em>không mẫu nào đáng kể rơi vào</em> dòng đó. JFR lấy mẫu cấp phát có giới hạn tốc độ (số mẫu tối đa mỗi giây), mà lần chạy này chỉ khoảng 1 giây, nên sai số lớn hơn nhiều so với chuyện số lẻ: bảng theo lớp của cùng bản ghi cũng gần như không thấy <code>String</code> (0.03%) và không có <code>Formatter</code>, dù <code>String.format</code> tạo chúng ở mỗi request. Tỉ lệ có thể lệch nhiều, chỉ dùng để xếp các chỗ lớn; sau mỗi lần sửa hãy <strong>đo lại byte mỗi request</strong>.</p></div>
<p> Lệnh <code>jfr</code> nằm trong thư mục <code>bin</code> của JDK; nếu terminal báo không tìm thấy, gọi bằng đường dẫn đầy đủ.</p>
<p><strong>Nếu… chỉ tăng heap thì sao?</strong> GC thưa hơn, nhưng bạn trả bằng RAM, mà VPS nhỏ thì RAM là thứ đắt. CPU dùng để tạo và chép các chuỗi thừa vẫn mất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Cấp phát là xấu, hãy tự làm object pool (kho đối tượng dùng lại) cho mọi thứ.”</strong> Với đối tượng nhỏ, sống ngắn, pool thường làm mọi thứ tệ hơn: đối tượng nằm trong pool sống lâu nên GC phải theo dõi nó mãi; nhiều luồng tranh nhau pool; quên trả lại hoặc trả hai lần sinh lỗi dữ liệu lẫn giữa hai request. Pool chỉ hợp với thứ <em>đắt khi tạo</em>: kết nối database, luồng, bộ đệm lớn.</p></div>

<h3>3. Boxing trong vòng lặp nóng</h3>
<p><strong>Boxing</strong> (đóng hộp) là trình biên dịch tự gói <code>long</code> thành đối tượng <code>Long</code>. Trong mã thật nó ít khi lộ ra như <code>Long sum</code>; nó hay trốn trong <code>Map</code> đếm: đếm lượt truy cập theo người dùng, đếm lỗi theo mã.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.HashMap;
import java.util.Map;

class HitCounter {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 5_000_000;
    static final String[] KEYS = new String[100];
    static { for (int i = 0; i &lt; KEYS.length; i++) KEYS[i] = "user:" + i; }

    static long boxedMap() {
        Map&lt;String, Long&gt; hits = new HashMap&lt;&gt;();
        for (int i = 0; i &lt; N; i++) hits.merge(KEYS[i % 100], 1L, Long::sum);
        return hits.get("user:7");
    }

    static long mutableCell() {
        Map&lt;String, long[]&gt; hits = new HashMap&lt;&gt;();
        for (int i = 0; i &lt; N; i++) hits.computeIfAbsent(KEYS[i % 100], k -&gt; new long[1])[0]++;
        return hits.get("user:7")[0];
    }

    static long plainArray() {
        long[] hits = new long[100];
        for (int i = 0; i &lt; N; i++) hits[i % 100]++;
        return hits[7];
    }

    static void measure(String name, java.util.function.LongSupplier task) {
        for (int k = 0; k &lt; 5; k++) task.getAsLong();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        long result = task.getAsLong();
        long ms = (System.nanoTime() - t0) / 1_000_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-22s result=%d  allocated=%,13d bytes  %3d ms%n", name, result, bytes, ms);
    }

    public static void main(String[] args) {
        measure("Map&lt;String, Long&gt;", HitCounter::boxedMap);
        measure("Map&lt;String, long[]&gt;", HitCounter::mutableCell);
        measure("long[] (dense ids)", HitCounter::plainArray);
    }
}</code></pre>
<pre><code class="language-bash">java 02-boxing-dem.java</code></pre>
<div class="out">Map&lt;String, Long&gt;      result=50000  allocated=  119,700,584 bytes   38 ms
Map&lt;String, long[]&gt;    result=50000  allocated=        7,712 bytes   26 ms
long[] (dense ids)     result=50000  allocated=          816 bytes    4 ms</div>
<p>Bytecode cho thấy hộp ở đâu (<code>javac -d build 02-boxing-dem.java</code> rồi <code>javap -c -p -cp build HitCounter</code>):</p>
<div class="out">  static long boxedMap();
    Code:
…
      17: getstatic     #13                 // Field KEYS:[Ljava/lang/String;
      20: iload_1
      21: bipush        100
      23: irem
      24: aaload
      25: lconst_1
      26: invokestatic  #17                 // Method java/lang/Long.valueOf:(J)Ljava/lang/Long;</div>
<p>Lệnh số 26 <code>Long.valueOf</code> đóng hộp số 1 (lấy từ cache, không tốn). Cái tốn nằm trong <code>Long::sum</code>: cộng ra một <code>long</code> mới rồi lại đóng hộp để cất vào map. Số đếm vượt 127 nên ra ngoài Integer/Long cache, mỗi lần là một <code>Long</code> mới: 5 triệu lần × 24 byte ≈ 120 triệu byte, đúng cỡ đo được.</p>
<p>Bản <code>long[]</code> trong map giống đưa mỗi người một <strong>sổ đếm</strong> để gạch thêm, thay vì mỗi lần đếm lại vứt tờ giấy cũ, viết tờ mới.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Map&lt;String, Long&gt;</span><span class="lz-v">khoá → hộp bất biến; mỗi lần tăng thay bằng hộp mới</span></div><div class="lz-layer"><span class="lz-k">Map&lt;String, long[]&gt;</span><span class="lz-v">khoá → một ô sửa được; tăng tại chỗ</span></div><div class="lz-layer"><span class="lz-k">long[]</span><span class="lz-v">chỉ số → số; dùng được khi khoá là id nhỏ, liền nhau</span></div></div>
<p><strong>Nếu nhiều luồng cùng đếm?</strong> <code>long[0]++</code> không nguyên tử, sẽ mất lượt đếm. Dùng <code>ConcurrentHashMap&lt;String, LongAdder&gt;</code> với <code>computeIfAbsent(k, x -&gt; new LongAdder()).increment()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">bài 8.5</a>). Map đếm vài nghìn lượt một ngày thì cứ để <code>merge</code>: ngắn và rõ.</p>

<h3>4. Nối chuỗi trong vòng lặp: dùng StringBuilder rồi vẫn còn phí</h3>
<p>Bạn đã biết không dùng <code>s += x</code> trong vòng lặp. Câu hỏi tiếp theo: xuất một báo cáo CSV (văn bản ngăn cột bằng dấu phẩy) 10.000 dòng, năm cách viết “đã dùng builder” khác nhau bao nhiêu?</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

class ReportBuilder {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int ROWS = 10_000;
    static final String[] NAMES = new String[ROWS];
    static { for (int i = 0; i &lt; ROWS; i++) NAMES[i] = "student-" + i; }

    static String formatPerRow() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(String.format("%d,%s%n", i, NAMES[i]));
        return sb.toString();
    }

    static String plusInsideAppend() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(i + "," + NAMES[i] + "&#92;n");
        return sb.toString();
    }

    static String chainedAppend() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i &lt; ROWS; i++) sb.append(i).append(',').append(NAMES[i]).append('&#92;n');
        return sb.toString();
    }

    static String chainedPresized() {
        StringBuilder sb = new StringBuilder(ROWS * 20);
        for (int i = 0; i &lt; ROWS; i++) sb.append(i).append(',').append(NAMES[i]).append('&#92;n');
        return sb.toString();
    }

    static String streamJoining() {
        return IntStream.range(0, ROWS)
                .mapToObj(i -&gt; i + "," + NAMES[i])
                .collect(Collectors.joining("&#92;n", "", "&#92;n"));
    }

    static void measure(String name, Supplier&lt;String&gt; task) {
        for (int k = 0; k &lt; 30; k++) task.get();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        String result = task.get();
        long us = (System.nanoTime() - t0) / 1_000;
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-18s length=%d  allocated=%,10d bytes  %5d us%n", name, result.length(), bytes, us);
    }

    public static void main(String[] args) {
        measure("String.format", ReportBuilder::formatPerRow);
        measure("+ inside append", ReportBuilder::plusInsideAppend);
        measure("chained append", ReportBuilder::chainedAppend);
        measure("chained, presized", ReportBuilder::chainedPresized);
        measure("Collectors.joining", ReportBuilder::streamJoining);
    }
}</code></pre>
<pre><code class="language-bash">java 03-noi-chuoi.java</code></pre>
<div class="out">String.format      length=177780  allocated= 5,901,920 bytes   2336 us
+ inside append    length=177780  allocated= 1,399,896 bytes   1231 us
chained append     length=177780  allocated=   767,896 bytes    344 us
chained, presized  length=177780  allocated=   377,864 bytes    301 us
Collectors.joining length=177780  allocated=   941,376 bytes   1012 us</div>
<p>Vì sao <code>sb.append(i + "," + NAMES[i] + "&#92;n")</code> tốn hơn chuỗi <code>append</code>? Nhìn bytecode:</p>
<div class="out">  static java.lang.String plusInsideAppend();
    Code:
…
      19: getstatic     #20                 // Field NAMES:[Ljava/lang/String;
      22: iload_1
      23: aaload
      24: invokedynamic #38,  0             // InvokeDynamic #0:makeConcatWithConstants:(ILjava/lang/String;)Ljava/lang/String;
      29: invokevirtual #30                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      32: pop
      33: iinc          1, 1</div>
<p>Dòng 24 <code>invokedynamic makeConcatWithConstants</code> tạo một <code>String</code> tạm; dòng 29 chép nó vào builder. Mỗi ký tự bị chép hai lần và sinh một chuỗi vứt ngay. <code>String.format</code> tốn nhất vì mỗi lần phải đọc lại chuỗi định dạng, đóng hộp số <code>i</code> và gói tham số vào mảng.</p>
<p>Đặt sẵn sức chứa cho builder bỏ được các lần nới mảng. Builder mới có chỗ cho 16 ký tự (trích <code>StringBuilder.java</code>):</p>
<pre><code class="language-java">    public StringBuilder() {
        super(16);
    }</code></pre>
<p>Hết chỗ thì cấp mảng lớn hơn và chép sang. Liên tưởng: viết đầy cuốn sổ mỏng thì mua cuốn dày hơn và chép lại từ đầu.</p>
<p><strong>Cần chọn thế nào?</strong> Một dòng log hay một câu thông báo: dùng <code>+</code> hoặc <code>formatted</code> cho dễ đọc. Vòng lặp xuất tệp lớn: chuỗi <code>append</code>. Tệp rất lớn: đừng gom thành một <code>String</code>, hãy ghi thẳng ra <code>BufferedWriter</code> từng dòng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a>).</p>

<h3>5. Đặt sẵn sức chứa collection (presizing)</h3>
<p><strong>Presizing</strong> là nói trước cho collection biết sẽ chứa bao nhiêu phần tử, để nó cấp mảng một lần. Giống đặt bàn tiệc: biết có 40 khách thì kê 40 ghế ngay, đỡ phải kê lại giữa tiệc.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

class Presizing {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 100_000;
    static final String[] KEYS = new String[N];
    static { for (int i = 0; i &lt; N; i++) { KEYS[i] = "k" + i; KEYS[i].hashCode(); } }
    static Object sink;

    static List&lt;String&gt; list(List&lt;String&gt; out) {
        for (int i = 0; i &lt; N; i++) out.add(KEYS[i]);
        return out;
    }

    static Map&lt;String, String&gt; map(Map&lt;String, String&gt; out) {
        for (int i = 0; i &lt; N; i++) out.put(KEYS[i], KEYS[i]);
        return out;
    }

    static List&lt;List&lt;String&gt;&gt; manySmall(int capacity) {
        List&lt;List&lt;String&gt;&gt; all = new ArrayList&lt;&gt;(10_000);
        for (int i = 0; i &lt; 10_000; i++) {
            List&lt;String&gt; tags = capacity &lt; 0 ? new ArrayList&lt;&gt;() : new ArrayList&lt;&gt;(capacity);
            tags.add("a");
            tags.add("b");
            all.add(tags);
        }
        return all;
    }

    static void measure(String name, Supplier&lt;Object&gt; task) {
        for (int k = 0; k &lt; 20; k++) sink = task.get();
        long b0 = TM.getCurrentThreadAllocatedBytes();
        sink = task.get();
        long bytes = TM.getCurrentThreadAllocatedBytes() - b0;
        System.out.printf("%-34s allocated=%,11d bytes%n", name, bytes);
    }

    public static void main(String[] args) {
        System.out.println("-- one big collection, 100,000 elements");
        measure("new ArrayList&lt;&gt;()", () -&gt; list(new ArrayList&lt;&gt;()));
        measure("new ArrayList&lt;&gt;(N)", () -&gt; list(new ArrayList&lt;&gt;(N)));
        measure("new HashMap&lt;&gt;()", () -&gt; map(new HashMap&lt;&gt;()));
        measure("new HashMap&lt;&gt;(N)", () -&gt; map(new HashMap&lt;&gt;(N)));
        measure("HashMap.newHashMap(N)", () -&gt; map(HashMap.newHashMap(N)));
        System.out.println("-- 10,000 small lists, 2 elements each");
        measure("new ArrayList&lt;&gt;()", () -&gt; manySmall(-1));
        measure("new ArrayList&lt;&gt;(2)", () -&gt; manySmall(2));
        measure("new ArrayList&lt;&gt;(1000)  // &#92;"to be safe&#92;"", () -&gt; manySmall(1000));
    }
}</code></pre>
<pre><code class="language-bash">java 04-dat-san.java</code></pre>
<div class="out">-- one big collection, 100,000 elements
new ArrayList&lt;&gt;()                  allocated=  1,280,952 bytes
new ArrayList&lt;&gt;(N)                 allocated=    400,040 bytes
new HashMap&lt;&gt;()                    allocated=  5,297,376 bytes
new HashMap&lt;&gt;(N)                   allocated=  4,772,944 bytes
HashMap.newHashMap(N)              allocated=  4,248,640 bytes
-- 10,000 small lists, 2 elements each
new ArrayList&lt;&gt;()                  allocated=    840,040 bytes
new ArrayList&lt;&gt;(2)                 allocated=    520,040 bytes
new ArrayList&lt;&gt;(1000)  // "to be safe" allocated= 40,440,040 bytes</div>
<p>Ba điều đọc được:</p>
<ul><li>ArrayList đặt đúng cỡ chỉ cấp đúng một mảng; bản mặc định xin hơn ba lần số byte vì mảng cũ bị bỏ lại sau mỗi lần nới.</li><li>HashMap lợi ít hơn nhiều, vì phần lớn byte là các nút (node) cho từng entry — đặt sẵn không bỏ được chúng.</li><li>Đặt “cho chắc” 1000 ô cho danh sách chỉ có 2 phần tử làm tốn bộ nhớ gấp nhiều chục lần.</li></ul>
<p><code>new HashMap&lt;&gt;(N)</code> nhận <em>sức chứa bảng</em>, không phải số entry. Với số entry, dùng <code>HashMap.newHashMap(N)</code> (Java 19 trở lên). Mã JDK 21 trong <code>HashMap.java</code>, hàm <code>calculateHashMapCapacity</code> và <code>newHashMap</code>:</p>
<pre><code class="language-java">    static int calculateHashMapCapacity(int numMappings) {
        return (int) Math.ceil(numMappings / (double) DEFAULT_LOAD_FACTOR);
    }
…
    public static &lt;K, V&gt; HashMap&lt;K, V&gt; newHashMap(int numMappings) {
        if (numMappings &lt; 0) {
            throw new IllegalArgumentException("Negative number of mappings: " + numMappings);
        }
        return new HashMap&lt;&gt;(calculateHashMapCapacity(numMappings));
    }</code></pre>
<p>Nó chia số entry cho hệ số tải 0,75 rồi làm tròn lên, nên map không phải resize khi đạt đúng N.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Biết chính xác số phần tử?</div><div class="lz-nsub">Ví dụ chép từ một list khác: truyền <code>source.size()</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Biết cỡ thường gặp?</div><div class="lz-nsub">Chỉ đặt sẵn khi đa số đạt gần cỡ đó và chỗ này nóng.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không biết</div><div class="lz-nsub">Để mặc định. Đoán lớn dễ hại hơn lợi.</div></div></div></div>
<p><strong>Nếu số N đến từ người dùng</strong> (ví dụ tham số <code>?size=2000000000</code> hay một trường độ dài trong giao thức TCP của CTCache) thì sao? <code>new ArrayList&lt;&gt;(size)</code> xin mảng khổng lồ ngay, một request đủ gây <code>OutOfMemoryError</code>. Luôn kiểm trần trước khi dùng số của khách làm sức chứa.</p>

<h3>6. Dùng lại Pattern</h3>
<p><strong>Regex</strong> (regular expression — biểu thức chính quy) phải được <em>biên dịch</em> thành cấu trúc so khớp trước khi dùng. <code>Pattern</code> là bản đã biên dịch; <code>Matcher</code> là con trỏ làm việc trên một chuỗi cụ thể. Liên tưởng: <code>Pattern</code> là khuôn bánh, đúc một lần; <code>Matcher</code> là tay người đang ép bột. <code>s.matches(regex)</code> đúc khuôn mới mỗi lần rồi vứt.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.function.IntSupplier;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class RegexReuse {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 1_000_000;
    static final String REGEX = "user:[0-9]{1,9}";
    static final Pattern KEY = Pattern.compile(REGEX);
    static final String[] INPUT = {"user:1", "user:42", "user:123456", "order:9"};
    static final String CSV = "alice, bob, carol";

    static int stringMatches() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (INPUT[i &amp; 3].matches(REGEX)) ok++;
        return ok;
    }

    static int sharedPattern() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (KEY.matcher(INPUT[i &amp; 3]).matches()) ok++;
        return ok;
    }

    static int reusedMatcher() {
        int ok = 0;
        Matcher m = KEY.matcher("");
        for (int i = 0; i &lt; N; i++) if (m.reset(INPUT[i &amp; 3]).matches()) ok++;
        return ok;
    }

    static int byHand() {
        int ok = 0;
        for (int i = 0; i &lt; N; i++) if (isUserKey(INPUT[i &amp; 3])) ok++;
        return ok;
    }

    static boolean isUserKey(String s) {
        int len = s.length();
        if (len &lt; 6 || len &gt; 14 || !s.startsWith("user:")) return false;
        for (int i = 5; i &lt; len; i++) {
            char c = s.charAt(i);
            if (c &lt; '0' || c &gt; '9') return false;
        }
        return true;
    }

    static final Pattern COMMA = Pattern.compile(",&#92;&#92;s*");

    static int splitOneChar() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += CSV.split(",").length;
        return sum;
    }

    static int splitRegex() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += CSV.split(",&#92;&#92;s*").length;
        return sum;
    }

    static int splitShared() {
        int sum = 0;
        for (int i = 0; i &lt; N; i++) sum += COMMA.split(CSV).length;
        return sum;
    }

    static void measure(String name, IntSupplier task) {
        for (int k = 0; k &lt; 3; k++) task.getAsInt();
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        int result = task.getAsInt();
        long ns = (System.nanoTime() - t0) / N;
        long bytes = (TM.getCurrentThreadAllocatedBytes() - b0) / N;
        System.out.printf("%-26s result=%d  %4d bytes/op  %4d ns/op%n", name, result, bytes, ns);
    }

    public static void main(String[] args) {
        measure("s.matches(regex)", RegexReuse::stringMatches);
        measure("KEY.matcher(s).matches()", RegexReuse::sharedPattern);
        measure("m.reset(s).matches()", RegexReuse::reusedMatcher);
        measure("hand-written loop", RegexReuse::byHand);
        measure("split(&#92;",&#92;")", RegexReuse::splitOneChar);
        measure("split(&#92;",&#92;&#92;&#92;&#92;s*&#92;")", RegexReuse::splitRegex);
        measure("COMMA.split(s)", RegexReuse::splitShared);
    }
}</code></pre>
<pre><code class="language-bash">java 05-regex.java</code></pre>
<div class="out">s.matches(regex)           result=750000  1680 bytes/op   133 ns/op
KEY.matcher(s).matches()   result=750000   208 bytes/op    35 ns/op
m.reset(s).matches()       result=750000     0 bytes/op    26 ns/op
hand-written loop          result=750000     0 bytes/op     3 ns/op
split(",")                 result=3000000   232 bytes/op    84 ns/op
split(",&#92;&#92;s*")             result=3000000   984 bytes/op   366 ns/op
COMMA.split(s)             result=3000000   440 bytes/op   221 ns/op</div>
<ul><li>Đưa <code>Pattern</code> ra <code>static final</code> là bước đáng làm nhất: một dòng sửa, mã vẫn dễ đọc.</li><li><code>reset</code> một <code>Matcher</code> bỏ nốt phần cấp phát, nhưng <code>Matcher</code> giữ trạng thái nên <strong>không an toàn đa luồng</strong>. Chỉ dùng như biến cục bộ trong một vòng lặp.</li><li>Viết tay nhanh nhất ở đây, nhưng dài hơn và dễ sai hơn. Chỉ làm khi JFR chỉ đúng chỗ này.</li></ul>
<p><code>split</code> không phải lúc nào cũng dùng regex. <code>String.java</code>, hàm <code>split(String, int, boolean)</code> có đường tắt (fastpath):</p>
<pre><code class="language-java">        if (((regex.length() == 1 &amp;&amp;
                ".$|()[{^?*+&#92;&#92;".indexOf(ch = regex.charAt(0)) == -1) ||
                (regex.length() == 2 &amp;&amp;
                        regex.charAt(0) == '&#92;&#92;' &amp;&amp;
                        (((ch = regex.charAt(1))-'0')|('9'-ch)) &lt; 0 &amp;&amp;
                        ((ch-'a')|('z'-ch)) &lt; 0 &amp;&amp;
                        ((ch-'A')|('Z'-ch)) &lt; 0)) &amp;&amp;
                (ch &lt; Character.MIN_HIGH_SURROGATE ||
                        ch &gt; Character.MAX_LOW_SURROGATE))
        {
            // All the checks above can potentially be constant folded by
            // a JIT/AOT compiler when the regex is a constant string.
            // That requires method inlining of the checks, which is only
            // possible when the actual split logic is in a separate method
            // because the large split loop can usually not be inlined.
            return split(ch, limit, withDelimiters);
        }
        Pattern pattern = Pattern.compile(regex);
        return withDelimiters
                ? pattern.splitWithDelimiters(this, limit)
                : pattern.split(this, limit);
    }</code></pre>
<p>Chuỗi phân tách một ký tự không phải ký tự đặc biệt (như <code>","</code>) được cắt trực tiếp, không tạo <code>Pattern</code>. <code>",&#92;&#92;s*"</code> thì rơi xuống <code>Pattern.compile</code> ở mỗi lần gọi. Lưu ý <code>split(",")</code> và <code>split(",&#92;&#92;s*")</code> cho kết quả <em>khác nhau</em> với <code>"alice, bob"</code>: bản đầu giữ dấu cách trước <code>bob</code>. Số phần tử bằng nhau không có nghĩa là thay thế được cho nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Đã đưa Pattern ra static final là regex hết nguy hiểm.”</strong> Biên dịch sẵn chỉ bỏ phí biên dịch. Một mẫu lồng lặp như kiểu <code>(.*a){25}</code> vẫn có thể ăn trọn một lõi CPU với đầu vào do kẻ xấu chọn (ReDoS — từ chối dịch vụ bằng regex). Cách tránh: giới hạn độ dài đầu vào trước khi so khớp, tránh lượng từ lồng nhau; cách bắt tại trận bằng thread dump ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">bài 12.3</a>.</p></div>

<h3>7. Exception làm luồng điều khiển</h3>
<p><strong>Luồng điều khiển</strong> (control flow) là đường chương trình đi: rẽ nhánh, lặp, thoát. Dùng <code>try/catch</code> để trả lời câu hỏi bình thường (“chuỗi này có phải số không?”) là kéo chuông báo cháy để gọi bạn đi ăn trưa. Bài 5.1 đã đo giá <em>một lần</em> ném. Câu thực chiến là: <strong>nó ném thường xuyên tới đâu?</strong> Thí nghiệm đọc trường TTL (time to live — thời gian sống) với tỉ lệ đầu vào hỏng khác nhau, ở độ sâu 40 lời gọi cho giống một request qua nhiều tầng:</p>
<pre><code class="language-java">class ParseTtl {
    static final int N = 200_000;

    static int byException(String s) {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    static int byCheck(String s) {
        int len = s.length();
        if (len == 0 || len &gt; 9) return -1;
        for (int i = 0; i &lt; len; i++) {
            char c = s.charAt(i);
            if (c &lt; '0' || c &gt; '9') return -1;
        }
        return Integer.parseInt(s);
    }

    static long deep(int depth, String[] input, boolean useException) {
        if (depth &gt; 0) return deep(depth - 1, input, useException);
        long sum = 0;
        for (int i = 0; i &lt; N; i++) {
            String s = input[i % input.length];
            sum += useException ? byException(s) : byCheck(s);
        }
        return sum;
    }

    static String[] inputWithBadPercent(int percent) {
        String[] input = new String[100];
        for (int i = 0; i &lt; 100; i++) input[i] = i &lt; percent ? "abc" : "3600";
        return input;
    }

    public static void main(String[] args) {
        for (int percent : new int[] {0, 1, 50, 100}) {
            String[] input = inputWithBadPercent(percent);
            for (int k = 0; k &lt; 3; k++) { deep(40, input, true); deep(40, input, false); }
            long t0 = System.nanoTime();
            long a = deep(40, input, true);
            long t1 = System.nanoTime();
            long b = deep(40, input, false);
            long t2 = System.nanoTime();
            System.out.printf("bad input %3d%%: try/catch %5d ns/op | check first %3d ns/op | same result: %b%n",
                    percent, (t1 - t0) / N, (t2 - t1) / N, a == b);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 06-exception-dieu-khien.java</code></pre>
<div class="out">bad input   0%: try/catch    10 ns/op | check first  11 ns/op | same result: true
bad input   1%: try/catch    32 ns/op | check first  15 ns/op | same result: true
bad input  50%: try/catch   870 ns/op | check first   9 ns/op | same result: true
bad input 100%: try/catch  1606 ns/op | check first   2 ns/op | same result: true</div>
<p>Đầu vào toàn hợp lệ: hai cách như nhau — khối <code>try</code> không ném thì gần như miễn phí. Càng nhiều đầu vào hỏng, cách ném càng đắt. Và <strong>ai quyết định tỉ lệ hỏng? Người gửi request.</strong> Kẻ xấu chỉ cần gửi toàn rác là bắt máy chủ của bạn đi đường đắt nhất. Phòng: kiểm hình dạng ở cửa vào, giới hạn tốc độ (rate limit), và đừng ghi cả stack trace cho mỗi đầu vào sai.</p>
<p>Chú ý <code>byCheck</code> <em>không</em> tương đương hoàn toàn: nó từ chối số âm, <code>"+5"</code> và số 10 chữ số. Với TTL như vậy là chủ ý; chỗ khác phải viết lại điều kiện. Và đừng đổi ngược: lỗi thật sự bất thường (mất kết nối, dữ liệu hỏng) vẫn phải là exception.</p>

<h3>8. Log tốn bao nhiêu</h3>
<p><strong>Mức log</strong> (log level) là ngưỡng lọc: đặt INFO thì các dòng DEBUG/FINE bị bỏ. Bài dùng <code>java.util.logging</code> (JUL) có sẵn trong JDK, nên không cần thư viện; FINE của JUL tương đương DEBUG. Câu hỏi hay bị trả lời sai: <em>dòng log đã tắt có miễn phí không?</em></p>
<pre><code class="language-java">import java.io.OutputStream;
import java.lang.management.ManagementFactory;
import java.util.logging.Formatter;
import java.util.logging.Level;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;
import java.util.logging.StreamHandler;

class LogCost {
    static final com.sun.management.ThreadMXBean TM =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final Logger LOG = Logger.getLogger("ctcache");
    static int toStringCalls;

    record Entry(String key, byte[] value, long ttl) {
        @Override public String toString() {
            toStringCalls++;
            return "Entry[key=" + key + ", bytes=" + value.length + ", ttl=" + ttl + "]";
        }
    }

    static final Entry E = new Entry("user:42", new byte[128], 3600);

    static void measure(String name, int n, Runnable call) {
        for (int i = 0; i &lt; n; i++) call.run();
        toStringCalls = 0;
        long b0 = TM.getCurrentThreadAllocatedBytes(), t0 = System.nanoTime();
        for (int i = 0; i &lt; n; i++) call.run();
        long ns = (System.nanoTime() - t0) / n;
        long bytes = (TM.getCurrentThreadAllocatedBytes() - b0) / n;
        System.out.printf("%-30s toString=%7d  %5d bytes/call  %5d ns/call%n", name, toStringCalls, bytes, ns);
    }

    public static void main(String[] args) {
        LOG.setUseParentHandlers(false);
        LOG.setLevel(Level.INFO);
        StreamHandler handler = new StreamHandler(OutputStream.nullOutputStream(), new SimpleFormatter());
        LOG.addHandler(handler);
        int n = 500_000;

        System.out.println("-- level INFO, so FINE is OFF (nothing is written)");
        measure("fine(&#92;"put &#92;" + E)", n, () -&gt; LOG.fine("put " + E));
        measure("log(FINE, &#92;"put {0}&#92;", E)", n, () -&gt; LOG.log(Level.FINE, "put {0}", E));
        measure("fine(() -&gt; &#92;"put &#92;" + E)", n, () -&gt; LOG.fine(() -&gt; "put " + E));
        measure("if (isLoggable(FINE)) ...", n, () -&gt; {
            if (LOG.isLoggable(Level.FINE)) LOG.fine("put " + E);
        });

        System.out.println("-- INFO is ON (formatted, then thrown away)");
        measure("info, SimpleFormatter", 100_000, () -&gt; LOG.info("put " + E));
        handler.setFormatter(new Formatter() {
            @Override public String format(LogRecord r) {
                return r.getLevel().getName() + " " + r.getMessage() + "&#92;n";
            }
        });
        measure("info, no caller lookup", 100_000, () -&gt; LOG.info("put " + E));
    }
}</code></pre>
<pre><code class="language-bash">java 07-log.java</code></pre>
<div class="out">-- level INFO, so FINE is OFF (nothing is written)
fine("put " + E)               toString= 500000    120 bytes/call     19 ns/call
log(FINE, "put {0}", E)        toString=      0      0 bytes/call     16 ns/call
fine(() -&gt; "put " + E)         toString=      0      0 bytes/call      4 ns/call
if (isLoggable(FINE)) ...      toString=      0      0 bytes/call      4 ns/call
-- INFO is ON (formatted, then thrown away)
info, SimpleFormatter          toString= 100000   5936 bytes/call   5727 ns/call
info, no caller lookup         toString= 100000    568 bytes/call    576 ns/call</div>
<p>Với <code>fine("put " + E)</code>, <code>toString</code> chạy đủ 500.000 lần dù không dòng nào được ghi. Lý do là luật của Java: <strong>đối số được tính xong trước khi hàm được gọi</strong>. Logger chưa kịp kiểm mức thì chuỗi đã dựng rồi. Ba cách sau không gọi <code>toString</code>. Số nano giây của các dòng đã tắt quá nhỏ và dao động giữa các lần chạy, đừng xếp hạng ba cách đó.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tính đối số</span><span class="lz-d">Nối chuỗi, gọi hàm: chạy LUÔN. Lambda thì chỉ tạo hàm, chưa chạy.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kiểm mức</span><span class="lz-d">Tắt thì quay về ngay.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tạo bản ghi và định dạng</span><span class="lz-d">Giờ, mức, thông điệp, và có thể cả tên lớp/hàm gọi.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ghi ra đích</span><span class="lz-d">Console, tệp, mạng. Thường là phần chậm và phải xếp hàng.</span></div></div>
<p>Khi INFO <em>bật</em>, mỗi dòng tốn hàng nghìn byte với <code>SimpleFormatter</code>, và ít hơn nhiều với formatter tự viết chỉ ghép mức và thông điệp (không ngày giờ, không hỏi tên hàm gọi) — chênh lệch đến từ cả hai thứ đó. JUL suy ra tên lớp và hàm gọi bằng cách dò ngăn xếp lời gọi khi formatter cần tới. Trong Logback/Log4j, các ký hiệu in số dòng hay tên phương thức trong mẫu (pattern layout) cũng thuộc loại phải dò ngăn xếp — chỉ bật khi thật cần.</p>

<h4>Log đồng bộ: một cái đĩa chậm kéo cả nhóm luồng xếp hàng</h4>
<pre><code class="language-java">import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;
import java.util.logging.StreamHandler;

class SlowSink {
    static class SlowDisk extends OutputStream {
        @Override public void write(int b) { }
        @Override public void write(byte[] b, int off, int len) { }
        @Override public void flush() {
            try { Thread.sleep(2); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }

    static long run(Logger log, boolean writeLog) throws InterruptedException {
        List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
        long t0 = System.nanoTime();
        for (int t = 0; t &lt; 8; t++) {
            Thread th = new Thread(() -&gt; {
                for (int i = 0; i &lt; 50; i++) {
                    try { Thread.sleep(2); } catch (InterruptedException e) { return; }
                    if (writeLog) log.info("request done");
                }
            });
            threads.add(th);
            th.start();
        }
        for (Thread th : threads) th.join();
        return (System.nanoTime() - t0) / 1_000_000;
    }

    public static void main(String[] args) throws InterruptedException {
        Logger log = Logger.getLogger("ctcache");
        log.setUseParentHandlers(false);
        log.addHandler(new StreamHandler(new SlowDisk(), new SimpleFormatter()) {
            @Override public void publish(LogRecord r) {
                super.publish(r);
                flush();
            }
        });
        System.out.println("8 threads x 50 requests, each request = 2 ms of work");
        System.out.println("without logging : " + run(log, false) + " ms");
        System.out.println("with logging    : " + run(log, true) + " ms  (each flush takes 2 ms)");
    }
}</code></pre>
<pre><code class="language-bash">java 08-log-dong-bo.java</code></pre>
<div class="out">8 threads x 50 requests, each request = 2 ms of work
without logging : 127 ms
with logging    : 1077 ms  (each flush takes 2 ms)</div>
<p>Đích ghi giả được làm chậm 2 ms mỗi lần <code>flush</code> (đẩy bộ đệm ra ngoài). Tám luồng đáng lẽ chạy song song, nhưng 400 lần flush phải đi lần lượt. Bytecode của <code>StreamHandler.flush()</code> (<code>javap -c -p java.util.logging.StreamHandler</code>) cho thấy nó lấy khoá — khoá riêng hoặc <code>monitorenter</code>:</p>
<div class="out">  public void flush();
    Code:
       0: aload_0
       1: invokevirtual #32                 // Method tryUseLock:()Z
       4: ifeq          28
…
      28: aload_0
      29: dup
      30: astore_1
      31: monitorenter</div>
<p>Giống cả lớp chỉ có một cửa nộp bài. Cách giảm: ghi ít hơn, hoặc dùng appender bất đồng bộ (đẩy vào hàng đợi, một luồng khác ghi). Đổi lại phải quyết: hàng đợi đầy thì chặn người ghi hay vứt log, và khi tiến trình chết đột ngột thì log còn trong hàng đợi bị mất.</p>
<p>Với Spring Boot, bạn thường dùng SLF4J (đoạn này cần thư viện SLF4J — không chạy ở đây):</p>
<pre><code class="language-java">log.debug("put {}", entry);                     <span class="tok-comment">// toString chỉ chạy khi DEBUG bật</span>
log.debug("state {}", cache.dumpEverything());  <span class="tok-comment">// dumpEverything() VẪN chạy dù DEBUG tắt</span>
if (log.isDebugEnabled()) {
    log.debug("state {}", cache.dumpEverything());
}</code></pre>
<p>Node.js cũng y hệt ở điểm này: <code>logger.debug(JSON.stringify(user))</code> vẫn chạy <code>JSON.stringify</code> dù mức debug tắt. Khác ở hậu quả khi đích ghi chậm: Node có một luồng chạy JavaScript, nên một lời ghi đồng bộ chặn cả event loop (vòng lặp sự kiện); JVM thì các luồng cùng ghi xếp hàng nhau.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Chuỗi người dùng nhập đi thẳng vào log là một mặt tấn công. Log4Shell (CVE-2021-44228, công bố 12/2021): Log4j 2 thực hiện JNDI lookup (tra cứu tài nguyên theo tên, có thể ở máy khác) ngay trên chuỗi được log, dẫn tới thực thi mã từ xa. Nhẹ hơn: chèn ký tự xuống dòng để giả một dòng log. Phòng: cập nhật thư viện log, lọc ký tự điều khiển, không ghi mật khẩu, token, số thẻ.</p></div>

<h3>9. Bảng quyết định: sửa gì, khi nào</h3>
<table><thead><tr><th>Chỗ sửa</th><th>Làm luôn khi viết mã</th><th>Chỉ làm khi số đo chỉ ra</th></tr></thead><tbody><tr><td>Regex</td><td><code>static final Pattern</code> cho mẫu cố định dùng lặp lại</td><td>Dùng lại Matcher, viết tay</td></tr><tr><td>Log</td><td>Tham số hoá hoặc lambda, không nối chuỗi</td><td>Appender bất đồng bộ, bớt dòng INFO</td></tr><tr><td>Chuỗi</td><td>StringBuilder/joining trong vòng lặp</td><td>Đặt sức chứa, bỏ format</td></tr><tr><td>Collection</td><td>Truyền <code>size()</code> khi đã biết</td><td>Chỉnh cỡ theo thống kê</td></tr><tr><td>Boxing</td><td>Không khai <code>Long</code>/<code>Integer</code> cho biến cộng dồn</td><td>Đổi cấu trúc dữ liệu sang mảng, ô sửa được</td></tr><tr><td>Exception</td><td>Không ném cho tình huống bình thường</td><td>Exception tắt stack trace</td></tr></tbody></table>
<p>Cột giữa không làm mã khó đọc hơn nên làm sẵn. Cột phải đổi độ rõ ràng lấy tốc độ, nên cần bằng chứng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Bản mới ít byte hơn nên là tối ưu đúng.”</strong> Hai bản phải làm cùng một việc. Hàm <code>lean</code> ở mục 2 chỉ cho cùng <code>sink</code> với đầu vào dạng <code>get khoá</code>. Nó khác <code>wasteful</code> ở nhiều chỗ: lệnh khác GET trả -1 thay vì <code>debug.length()</code>; có dấu cách thừa ở đầu thì không nhận lệnh; nhiều dấu cách hoặc tab giữa lệnh và khoá, dấu cách ở cuối, hay thừa đối số đều cho kết quả khác; dòng thiếu khoá thì một bên ném exception, một bên trả -1. Viết test cho các ca biên trước, quyết định khác biệt nào là cố ý, rồi mới đổi.</p></div>
<p>Gọi cả hai hàm trên các ca biên (lưu thành <code>13-lean-khac-biet.java</code>, chạy <code>java 13-lean-khac-biet.java</code>):</p>
<pre><code class="language-java">class LeanDiff {
    static int wasteful(String line) {
        String[] parts = line.trim().split("&#92;&#92;s+");
        String cmd = parts[0].toUpperCase();
        String debug = String.format("cmd=%s key=%s", cmd, parts[1]);
        return cmd.equals("GET") ? parts[1].length() : debug.length();
    }

    static int lean(String line) {
        int space = line.indexOf(' ');
        if (space == 3 &amp;&amp; line.regionMatches(true, 0, "GET", 0, 3)) {
            return line.length() - space - 1;
        }
        return -1;
    }

    static String call(java.util.function.ToIntFunction&lt;String&gt; f, String s) {
        try { return String.valueOf(f.applyAsInt(s)); }
        catch (RuntimeException e) { return e.getClass().getSimpleName(); }
    }

    public static void main(String[] args) {
        String[] cases = {"get user:1", "del user:1", " get user:1", "get  user:1",
                          "get&#92;tuser:1", "get user:1 ", "get a b", "get"};
        for (String s : cases)
            System.out.printf("%-16s wasteful=%-32s lean=%s%n",
                    "&#92;"" + s.replace("&#92;t", "&#92;&#92;t") + "&#92;"",
                    call(LeanDiff::wasteful, s), call(LeanDiff::lean, s));
    }
}</code></pre>
<div class="out">"get user:1"     wasteful=6                                lean=6
"del user:1"     wasteful=18                               lean=-1
" get user:1"    wasteful=6                                lean=-1
"get  user:1"    wasteful=6                                lean=7
"get&#92;tuser:1"    wasteful=6                                lean=-1
"get user:1 "    wasteful=6                                lean=7
"get a b"        wasteful=1                                lean=3
"get"            wasteful=ArrayIndexOutOfBoundsException   lean=-1</div>
<p>Chỉ dòng đầu trùng nhau. Đầu vào của phép đo ở mục 2 toàn thuộc dạng đó, nên <code>sink</code> bằng nhau không chứng minh hai hàm tương đương.</p>

<h3>Chạy thử từng bước: tóm lại bạn gõ gì</h3>
<ol><li>Tạo một thư mục, lưu các chương trình trên đúng tên tệp.</li><li><code>java 01-cap-phat.java wasteful</code> không cờ, rồi thêm <code>-Xms64m -Xmx64m</code>: so số lần GC.</li><li><code>javac -d build 02-boxing-dem.java</code> và <code>javap -c -p -cp build HitCounter</code>: tìm <code>Long.valueOf</code>.</li><li>Chạy <code>05-regex.java</code> hai lần, xem cột nào ổn định (byte) và cột nào dao động (ns).</li><li>Trong <code>08-log-dong-bo.java</code> đổi <code>sleep(2)</code> của <code>flush</code> thành 4 và đoán thời gian trước khi chạy.</li></ol>

<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Review code:</strong> người duyệt hay bắt <code>matches</code>/<code>replaceAll</code> trong vòng lặp, log nối chuỗi, <code>try/catch</code> để rẽ nhánh, sức chứa lấy thẳng từ request. Công cụ phân tích tĩnh (static analysis) của dự án có thể nhắc tự động.</li><li><strong>PR (pull request — yêu cầu gộp mã) về hiệu năng</strong> phải kèm: triệu chứng, bản ghi JFR hoặc số đo trước/sau, cách đo, và test giữ hành vi.</li><li><strong>Production:</strong> mức log mặc định INFO, bật DEBUG tạm thời cho đúng package rồi tắt (Spring Boot Actuator có endpoint <code>loggers</code>); theo dõi tần suất và thời gian dừng GC; giữ JFR sẵn để ghi khi có sự cố.</li></ul>
<div class="note-ct"><p><strong>Nối với CTCache:</strong> đường nóng của máy chủ là đọc một dòng lệnh, tách phần, tra bảng, ghi phản hồi. Ở lab 12.6 hãy ghi JFR khi bắn tải, tìm nơi cấp phát đứng đầu, sửa <em>một</em> chỗ, đo lại và ghi cả hai số vào báo cáo.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Fresher — “<code>"a,b".split(",")</code> có biên dịch regex không?”</strong><br>Trả lời mẫu: <code>split</code> nhận regex, nhưng JDK có đường tắt cho một ký tự không đặc biệt nên không tạo <code>Pattern</code>. <em>Đào sâu: vậy <code>split(".")</code> trả gì, vì sao?</em> Dấu chấm khớp mọi ký tự nên các mảnh đều rỗng và bị bỏ, được mảng rỗng. Lỗi hay gặp: nói “split cắt theo chuỗi thường”.</p>
<p><strong>1–2 năm — “DEBUG đã tắt, dòng log còn tốn gì?”</strong><br>Trả lời mẫu: đối số vẫn được tính; nối chuỗi vẫn gọi <code>toString</code>. Dùng tham số hoá hoặc supplier. <em>Đào sâu: vì sao tham số <code>{}</code> không cứu được lời gọi hàm đắt?</em> Vì Java tính đối số trước khi gọi. Lỗi hay gặp: “logger tự biết nên miễn phí”.</p>
<p><strong>1–2 năm — “Có nên đặt sức chứa cho mọi ArrayList?”</strong><br>Trả lời mẫu: chỉ khi biết cỡ; đoán dư tốn bộ nhớ, nhất là khi có rất nhiều list nhỏ. <em>Đào sâu: vì sao HashMap được lợi ít hơn ArrayList?</em> Vì phần lớn bộ nhớ là nút từng entry. Lỗi hay gặp: truyền số entry vào <code>new HashMap&lt;&gt;(n)</code> và tin là không resize.</p>
<p><strong>3–4 năm — “GC chạy dày làm p99 xấu, bạn làm gì?”</strong><br>Trả lời mẫu: đọc log GC xem heap sau dọn (rò rỉ hay chỉ cấp phát nhiều); ghi JFR tìm nơi cấp phát; giảm việc thừa ở chỗ đứng đầu; sau đó mới chỉnh cỡ heap/vùng trẻ; đo lại cùng tải. <em>Đào sâu: vì sao đối tượng chết trẻ rẻ mà vẫn gây vấn đề?</em> Chi phí một lần young GC chủ yếu theo số sống sót, nhưng cấp phát nhanh làm số lần dọn tăng và đẩy đối tượng đang dùng dở lên già. Lỗi hay gặp: “gọi <code>System.gc()</code>” hoặc “làm object pool”.</p>
<p><strong>3–4 năm — “Đồng nghiệp gửi PR nói ‘nhanh hơn nhiều’ vì bỏ stream, viết tay. Bạn review gì?”</strong><br>Trả lời mẫu: hỏi đo bằng gì, đoạn đó chiếm bao nhiêu phần request, hành vi có giữ nguyên không, người sau có đọc được không. <em>Đào sâu: vì sao vòng <code>for</code> đo bằng <code>nanoTime</code> chưa đủ?</em> Làm nóng JIT, xoá mã chết, nhiễu một lần chạy. Lỗi hay gặp: chỉ nhìn số trung bình.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-cap-phat.java</code> chế độ <code>wasteful</code> với <code>-Xms64m -Xmx64m</code>, ghi “bytes per request” và “GC runs”.</li><li>Sửa <em>chỉ</em> <code>split("&#92;&#92;s+")</code> thành một <code>static final Pattern</code>, chạy lại. Ghi số mới.</li><li>Sửa tiếp, mỗi lần một chỗ (<code>String.format</code>, <code>toUpperCase</code>); sau mỗi lần kiểm <code>sink</code> vẫn là <code>23670000</code>. Nếu bạn bỏ chuỗi <code>debug</code>, nhánh <code>: debug.length()</code> không còn biên dịch được: thay nhánh đó bằng -1; giải thích vì sao với đầu vào này <code>sink</code> không đổi, và đầu vào nào sẽ làm nó đổi.</li><li>Trong <code>06-exception-dieu-khien.java</code>, thêm tỉ lệ 10% vào mảng <code>{0, 1, 50, 100}</code> và dự đoán trước.</li></ol><p><strong>Đạt khi:</strong> bạn có bảng ít nhất ba dòng (thay đổi → byte mỗi request → số lần GC), <code>sink</code> không đổi, và chỉ ra được thay đổi nào đóng góp nhiều nhất.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Allocation rate (tốc độ cấp phát)</span><span class="v">Số byte đối tượng mới sinh ra trong một đơn vị thời gian.</span></div><div class="kv"><span class="k">Hot path (đường mã nóng)</span><span class="v">Đoạn mã chạy rất nhiều hoặc chiếm phần lớn thời gian.</span></div><div class="kv"><span class="k">Boxing (đóng hộp)</span><span class="v">Gói kiểu nguyên thuỷ thành đối tượng lớp bao.</span></div><div class="kv"><span class="k">Presizing (đặt sẵn sức chứa)</span><span class="v">Cấp mảng đủ lớn ngay từ đầu.</span></div><div class="kv"><span class="k">Pattern / Matcher (mẫu đã biên dịch / bộ so khớp)</span><span class="v">Pattern dùng chung được; Matcher giữ trạng thái, không chia sẻ giữa các luồng.</span></div><div class="kv"><span class="k">Object pool (kho đối tượng)</span><span class="v">Giữ đối tượng để mượn–trả thay vì tạo mới.</span></div><div class="kv"><span class="k">Log level (mức log)</span><span class="v">Ngưỡng quyết định dòng log nào được ghi.</span></div><div class="kv"><span class="k">Flush (đẩy bộ đệm)</span><span class="v">Ép dữ liệu đang đệm ra đích ghi.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Đo tỉ trọng trước; sửa phần chiếm rất ít thời gian không đem lại gì.</li><li>Cấp phát rẻ ở lúc xin, nhưng nhiều rác làm GC chạy dày; bỏ việc thừa là cách sửa tốt nhất.</li><li>Boxing trốn trong map đếm; StringBuilder vẫn phí nếu nối chuỗi tạm bên trong <code>append</code>.</li><li>Đặt sức chứa khi biết cỡ; đoán dư hoặc tin số của khách là nguy hiểm.</li><li>Giữ <code>Pattern</code> trong hằng số; exception chỉ đắt khi bị ném, và ai gửi đầu vào quyết định tần suất.</li><li>Dòng log đã tắt vẫn tính đối số; dòng log đã bật có thể bắt các luồng xếp hàng.</li></ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc Pattern (Java 21)</span><span class="lc-sub">Cú pháp regex, và ghi chú rằng Pattern an toàn đa luồng còn Matcher thì không.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.logging/java/util/logging/Logger.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc Logger (Java 21)</span><span class="lc-sub">Các biến thể nhận Supplier và tham số, cách logger lọc theo mức.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">JEP 280: Indify String Concatenation</span><span class="lc-sub">Vì sao dấu + thành invokedynamic từ Java 9.</span></span></a>
<a class="link-card" href="https://github.com/openjdk/jmh" target="_blank" rel="noopener"><span class="lc-ico">⏱</span><span class="lc-body"><span class="lc-title">OpenJDK JMH</span><span class="lc-sub">Công cụ đo vi mô để dùng trong dự án thật thay cho vòng for tự viết.</span></span></a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener"><span class="lc-ico">🛡</span><span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">Danh sách lỗ hổng chính thức, gồm CVE-2021-44228.</span></span></a>
</div>
`,
    },
    {
      title: "12.6 — 🧪 Lab 12: three incidents + Project milestone 12|||12.6 — 🧪 Lab 12: ba phiếu sự cố + 🛠 Mốc dự án 12",
      slug: "jvc-12-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tái hiện và sửa ba sự cố hiệu năng (cấp phát, pool đói luồng, rò rỉ) rồi đo CTCache trước và sau bằng phân vị, định luật Little và JFR.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · Lab &amp; Project milestone 12</span>
<h2>Measure, find the real blockage, fix it, then measure again to prove it — three incident tickets and Project milestone 12</h2>
<p class="lead">The last five lessons gave you separate tools: honest measurement, JFR, thread dumps, heap histograms, optimisation. This lab hands you three vague complaints, as in real life, and makes you choose the tool. At the end you submit a before/after report for CTCache.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a> (warm-up, percentiles, Little’s law), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a> (JFR), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a> (thread dumps), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a> (leaks) and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">12.5</a> (optimisation). This lesson does not re-teach them; it combines them on realistic work.</p></div>

<h3>🎯 Scenario: the last internship week at a bus-ticket company</h3>
<p>The company is <strong>fictional</strong>. You are a Java backend intern. On Monday morning three tickets (work items) are on the board:</p>
<table><thead><tr><th>Ticket</th><th>What the reporter says</th><th>Suggested tool</th></tr></thead><tbody>
<tr><td>1</td><td>“The revenue report API burns CPU and keeps the GC busy.”</td><td>Measurement with warm-up, allocated-byte counting</td></tr>
<tr><td>2</td><td>“All bookings hang, CPU is nearly idle, a restart clears it.”</td><td>Pool counters, thread dump</td></tr>
<tr><td>3</td><td>“The payment service uses more memory every day.”</td><td>Class histogram (object counts per class)</td></tr>
</tbody></table>
<p>Think of a medical check-up. A doctor does not prescribe before taking your temperature and running tests. You do not change code before you have numbers.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Reproduce</span><span class="lz-d">Run the starter code and see exactly the symptom reported.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Collect evidence</span><span class="lz-d">A number, a dump or a histogram. Record it before touching code.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">State a hypothesis</span><span class="lz-d">One sentence: “slow because of X; if so, fixing X changes number Y”.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix one thing</span><span class="lz-d">Keep behaviour identical: compare outputs or run a test.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Measure again</span><span class="lz-d">Same machine, load and method. Write down the price you paid.</span></div>
</div>

<h3>✅ Requirements</h3>
<ol>
<li>Run the three starter files with <code>java Name.java</code> on JDK 21 and paste <strong>your machine’s</strong> output.</li>
<li>For each ticket write 3–5 lines: symptom, evidence, root cause (the deepest cause).</li>
<li>Ticket 1: the fix produces <strong>the same string</strong> on many random inputs and allocates fewer bytes.</li>
<li>Ticket 2: after the fix no thread waits for work queued in its own pool, and every wait has a time limit.</li>
<li>Ticket 3: the request-id store has a hard size limit; state which guarantee that limit removes.</li>
<li>Complete Project milestone 12 and grade yourself with the rubric.</li>
</ol>
<p>Numbers here were measured on the author’s machine: JDK 21.0.9, macOS arm64, 10 cores — yours will differ. Each output block is a single run.</p>

<h3>▶️ Ticket 1 — The report API allocates too much</h3>
<p>Save the file below as <code>01-phieu1-baocao.java</code>. The <code>report</code> function takes 300 rows shaped <code>route | seat number | amount</code> and returns a summary string.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.regex.Pattern;

class Phieu1BaoCao {
    static String report(List&lt;String&gt; rows) {
        Map&lt;String, Long&gt; total = new TreeMap&lt;&gt;();
        String out = "";
        for (String row : rows) {
            String[] p = row.split("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");
            String key = String.format("%s-%03d", p[0], Integer.parseInt(p[1]));
            total.put(p[0], total.getOrDefault(p[0], 0L) + Long.parseLong(p[2]));
            out += key + ";";
        }
        return out + total;
    }

    static List&lt;String&gt; sample() {
        List&lt;String&gt; rows = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 300; i++) rows.add("R" + (i % 5) + " | " + (i % 40) + " | " + (90_000 + i));
        return rows;
    }

    public static void main(String[] args) {
        var mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        List&lt;String&gt; rows = sample();
        long sink = 0;
        for (int i = 0; i &lt; 2_000; i++) sink += report(rows).length();   // warm-up
        long[] ns = new long[3_000];
        long bytes0 = mx.getCurrentThreadAllocatedBytes();
        for (int i = 0; i &lt; ns.length; i++) {
            long t0 = System.nanoTime();
            sink += report(rows).length();
            ns[i] = System.nanoTime() - t0;
        }
        long perCall = (mx.getCurrentThreadAllocatedBytes() - bytes0) / ns.length;
        Arrays.sort(ns);
        System.out.printf("p50 = %d us, p99 = %d us, allocated = %d KB/request%n",
                ns[ns.length / 2] / 1000, ns[ns.length * 99 / 100] / 1000, perCall / 1024);
        System.out.println("sink = " + sink);
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-baocao.java</code></pre>
<div class="out">p50 = 200 us, p99 = 258 us, allocated = 850 KB/request
sink = 10800000</div>
<p>Read the three numbers. <code>p50</code> (the median) is the value half the calls beat. <code>p99</code> is the value 99 % of calls beat. The most striking number is allocation: only 300 rows per request, yet hundreds of KB of objects. <code>getCurrentThreadAllocatedBytes()</code> counts the heap bytes the current thread has requested; we take the difference around the measured loop.</p>
<p>In a real application you cannot insert measuring code in the middle. Record JFR instead and look at <code>jdk.ObjectAllocationSample</code> events (lesson 12.2) to find the allocating line.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring the old version and then the new one in the same JVM.</strong> The second one benefits (or suffers) from what the JIT (just-in-time compiler) learned from the first. The “same output” check has the same problem: it calls both versions, so running it right before a measurement means the JIT has already learned from both. That is why the solution below has three modes, <code>check</code>, <code>before</code> and <code>after</code>, each run in <strong>its own process</strong>. It is still a hand-made measurement; real projects use JMH (OpenJDK’s microbenchmark harness).</p></div>

<h3>▶️ Ticket 2 — Bookings hang while the CPU is idle</h3>
<p>Save as <code>02-phieu2-treo.java</code>. The pool has 4 threads, like a service desk with 4 clerks and a waiting bench for 100 people.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import javax.management.ObjectName;

class Phieu2Treo {
    static final AtomicInteger ids = new AtomicInteger();
    static final ThreadPoolExecutor pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
            new ArrayBlockingQueue&lt;&gt;(100), r -&gt; new Thread(r, "ve-worker-" + ids.incrementAndGet()));
    static final CountDownLatch allStarted = new CountDownLatch(4);

    static String bookTicket(int id) throws Exception {
        allStarted.countDown();
        allStarted.await();                       // 4 requests arrive together
        Future&lt;String&gt; seat = pool.submit(() -&gt; "seat" + id);
        return seat.get();                        // waits for a task in the SAME pool
    }

    static String threadPrint() throws Exception {
        return (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"), "threadPrint",
                new Object[]{new String[0]}, new String[]{String[].class.getName()});
    }

    public static void main(String[] args) throws Exception {
        for (int i = 1; i &lt;= 4; i++) {
            int id = i;
            pool.submit(() -&gt; bookTicket(id));
        }
        for (int sample = 1; sample &lt;= 3; sample++) {
            Thread.sleep(1000);
            System.out.printf("sample %d: active=%d queued=%d completed=%d%n", sample,
                    pool.getActiveCount(), pool.getQueue().size(), pool.getCompletedTaskCount());
        }
        System.out.println("findDeadlockedThreads = "
                + ManagementFactory.getThreadMXBean().findDeadlockedThreads());
        for (String block : threadPrint().split("&#92;n&#92;n")) {
            if (block.startsWith("&#92;"ve-worker-1&#92;"")) System.out.println(block);
        }
        System.exit(0);                           // the pool is stuck forever
    }
}</code></pre>
<pre><code class="language-bash">java 02-phieu2-treo.java</code></pre>
<div class="out">sample 1: active=4 queued=4 completed=0
sample 2: active=4 queued=4 completed=0
sample 3: active=4 queued=4 completed=0
findDeadlockedThreads = null</div>
<p>Three samples one second apart: all 4 threads are “busy”, 4 tasks wait, completed stays at 0. Yet the JVM answers <code>null</code>: it sees <strong>no</strong> deadlock. Now look at the thread dump (a snapshot of every thread’s call stack):</p>
<div class="out">"ve-worker-1" #28 [41731] prio=5 os_prio=31 cpu=0.37ms elapsed=3.11s tid=0x000000791f4b7100 nid=41731 waiting on condition  [0x00000001715ee000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701fded128&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:500)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:190)
	at Phieu2Treo.bookTicket(02-phieu2-treo.java:16)
	at Phieu2Treo.lambda$main$2(02-phieu2-treo.java:28)
	at Phieu2Treo$$Lambda/0x0000008001164428.call(Unknown Source)
	at java.util.concurrent.FutureTask.run(java.base@21.0.9/FutureTask.java:317)
	at java.util.concurrent.ThreadPoolExecutor.runWorker(java.base@21.0.9/ThreadPoolExecutor.java:1144)
	at java.util.concurrent.ThreadPoolExecutor$Worker.run(java.base@21.0.9/ThreadPoolExecutor.java:642)
	at java.lang.Thread.runWith(java.base@21.0.9/Thread.java:1596)
	at java.lang.Thread.run(java.base@21.0.9/Thread.java:1583)</div>
<p>Read top down. Thread <code>ve-worker-1</code> is <code>WAITING (parking)</code>. It waits for a <code>FutureTask</code>, called from <code>bookTicket</code> line 16. Ask yourself: who is going to run that <code>FutureTask</code>?</p>
<p>The program takes the dump itself through the <code>threadPrint</code> diagnostic command so one run shows everything. On a real service use <code>jcmd &lt;pid&gt; Thread.print</code> as in lesson 12.3.</p>
<h4>Inside the JDK: why the child task waits forever</h4>
<p>From JDK 21 <code>ThreadPoolExecutor.java</code>, method <code>execute</code>:</p>
<pre><code class="language-java">int c = ctl.get();
if (workerCountOf(c) &lt; corePoolSize) {
    if (addWorker(command, true))
        return;
    c = ctl.get();
}</code></pre>
<p>Only while the thread count is below <code>corePoolSize</code> does a new task get a new thread at once. Four requests already occupy all 4 core threads. So the child task goes into the queue. The only ones able to take it out are the 4 threads standing there waiting for it.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">4 threads run 4 requests</div><div class="lz-nsub">No idle thread left.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Each request submits 1 child task</div><div class="lz-nsub">4 child tasks enter the queue.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Each thread calls get()</div><div class="lz-nsub">It waits for the child to finish.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nobody drains the queue</div><div class="lz-nsub">Thread starvation, a permanent hang.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “jstack reports no deadlock, so it is not a deadlock”.</strong> The JVM detector looks for waiting cycles between <em>locks that have owners</em>. Here a thread waits for the result of a task nobody is running yet, so there is no owner to close a cycle. Also check: does the queue hold work, and is the completed count moving?</p></div>

<h3>▶️ Ticket 3 — Memory grows every day</h3>
<p>The payment service remembers request ids so a retry is not charged twice. That property is idempotency (calling many times equals calling once). Save as <code>03-phieu3-ro.java</code>:</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import javax.management.ObjectName;

class Phieu3Ro {
    record Receipt(String requestId, byte[] body) {}

    // remembers every request id so a retry is not charged twice
    static final Map&lt;String, Receipt&gt; DONE = new ConcurrentHashMap&lt;&gt;();

    static void pay(String requestId) {
        DONE.computeIfAbsent(requestId, id -&gt; new Receipt(id, new byte[512]));
    }

    static void histogram(String label) throws Exception {
        String text = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"), "gcClassHistogram",
                new Object[]{new String[0]}, new String[]{String[].class.getName()});
        System.out.println(label + "  DONE.size=" + DONE.size());
        text.lines().filter(l -&gt; l.contains("Phieu3Ro$Receipt")).forEach(System.out::println);
    }

    public static void main(String[] args) throws Exception {
        int next = 0;
        for (int round = 1; round &lt;= 3; round++) {
            for (int i = 0; i &lt; 20_000; i++) pay("req-" + next++);
            histogram("after round " + round);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03-phieu3-ro.java</code></pre>
<div class="out">after round 1  DONE.size=20000
   4:         20000         480000  Phieu3Ro$Receipt
after round 2  DONE.size=40000
   4:         40000         960000  Phieu3Ro$Receipt
after round 3  DONE.size=60000
   4:         60000        1440000  Phieu3Ro$Receipt</div>
<p>The second column is the instance count, the third the bytes (the objects themselves only). Each round of 20,000 requests adds exactly 20,000 <code>Receipt</code> objects and they never go away, even though the histogram command ran a GC before counting. The 1,440,000 bytes do <strong>not</strong> include the <code>byte[512]</code> arrays and map nodes they drag along. That is shallow size versus retained size from lesson 12.4.</p>
<p>Think of a notebook listing every customer who ever entered a shop, with no page ever torn out. The notebook is not “broken”; it just keeps getting thicker.</p>

<h3>💡 Hints — read one level, go further only if stuck</h3>
<table><thead><tr><th>Ticket</th><th>Level 1 — direction</th><th>Level 2 — narrow down</th><th>Level 3 — nearly the answer</th></tr></thead><tbody>
<tr><td>1</td><td>What is repeated identically for every row?</td><td>Look at <code>split</code>, <code>String.format</code>, <code>out +=</code>, <code>Long</code> in the map.</td><td>Constant <code>Pattern</code>, one <code>StringBuilder</code>, pad zeros yourself, add into <code>long[]</code>.</td></tr>
<tr><td>2</td><td>Who is waiting for whom?</td><td>Do parent and child tasks share a pool?</td><td>Two pools, or chain with <code>thenComposeAsync</code>, add <code>orTimeout</code>.</td></tr>
<tr><td>3</td><td>What adds entries, what removes them?</td><td>How long must one request id be remembered?</td><td><code>LinkedHashMap</code> + <code>removeEldestEntry</code>, with <code>synchronized</code>.</td></tr>
</tbody></table>

<h3>🛠 Project milestone 12 — CTCache with before and after numbers</h3>
<p>This is the “measure + JFR” milestone of the course project. The sample is a tiny in-process CTCache, not yet over the network. It has a deliberate flaw: every 100 commands it takes a snapshot <em>while holding the global lock</em>. The snapshot is faked with <code>Thread.sleep(20)</code>, not a real disk.</p>
<h4>✅ What to submit</h4>
<ol>
<li>A load generator sending commands on a <strong>fixed schedule</strong>, with latency counted from when each command <em>should</em> have been sent. Include an unreported warm-up round.</li>
<li>Print p50, p95, p99, max; print <code>λ·W</code> and sampled <code>L</code> to check Little’s law (items in the system = arrival rate × time spent).</li>
<li>A custom JFR event <code>ctcache.Operation</code> and the number of <code>jdk.JavaMonitorEnter</code> events.</li>
<li>A file <code>docs/performance.md</code>: before/after table (at least 3 runs each), the cause, the price of the fix.</li>
</ol>
<p>“Before” output of the sample (full code is in the solution section; write your own first):</p>
<pre><code class="language-bash">java 04-ctcache-moc12.java before</code></pre>
<div class="out">mode = before
p50=0.34 ms  p95=19.23 ms  p99=25.37 ms  max=30.41 ms
lambda=1000 req/s  W=2.86 ms  lambda*W=2.86  sampled L=2.85
ctcache.Operation &gt;= 5 ms : 200
jdk.JavaMonitorEnter &gt;= 5 ms : 150</div>
<p>p50 is only 0.34 ms but p99 is 25.37 ms: most commands are fast, a small group is stuck behind a snapshot. An average would hide that group. <code>lambda*W = 2.86</code> matches <code>L = 2.85</code>, so the harness is self-consistent.</p>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What to measure</th></tr></thead><tbody>
<tr><td>CTCache (original)</td><td>GET/SET latency while a snapshot or TTL cleanup runs</td></tr>
<tr><td>Durable job queue</td><td>Time from accepting a job to finishing it; queue depth</td></tr>
<tr><td>Rate limiter</td><td>p99 of “may this pass?” under contention on many keys</td></tr>
<tr><td>Chat server</td><td>Time to broadcast one message when a client reads slowly</td></tr>
<tr><td>Log analyser</td><td>Bytes allocated per log line; total time per file</td></tr>
<tr><td>Own topic</td><td>Your hottest operation, with the four outputs above</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Done when:</strong> over three runs the “after” p99 is lower than “before” every time; the lock-wait event count agrees with your hypothesis; Little’s law is close in the “before” run; the document says what the fix gives up.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>event.end()</code> before <code>shouldCommit()</code> on an event with a threshold.</strong> While writing this lesson, the first version of the milestone recorded 0 <code>ctcache.Operation</code> events although some commands took tens of ms. Call <code>end()</code> to fix the duration, then ask. No error, no warning, only empty data. <code>05-bay-shouldcommit.java</code> reproduces it:</p></div>
<pre><code class="language-java">import java.nio.file.*;
import java.time.Duration;
import jdk.jfr.*;
import jdk.jfr.consumer.RecordingFile;

class BayShouldCommit {
    @Name("demo.Slow")
    static class Slow extends Event {}

    static long run(boolean callEnd) throws Exception {
        Path file = Files.createTempFile("slow-", ".jfr");
        try (Recording recording = new Recording()) {
            recording.enable(Slow.class).withThreshold(Duration.ofMillis(5));
            recording.start();
            for (int i = 0; i &lt; 10; i++) {
                Slow e = new Slow();
                e.begin();
                Thread.sleep(20);
                if (callEnd) e.end();
                if (e.shouldCommit()) e.commit();
            }
            recording.stop();
            recording.dump(file);
        }
        long n = RecordingFile.readAllEvents(file).stream()
                .filter(x -&gt; x.getEventType().getName().equals("demo.Slow")).count();
        Files.delete(file);
        return n;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("10 operations of 20 ms, threshold 5 ms");
        System.out.println("without end(): recorded = " + run(false));
        System.out.println("with end():    recorded = " + run(true));
    }
}</code></pre>
<pre><code class="language-bash">java 05-bay-shouldcommit.java</code></pre>
<div class="out">10 operations of 20 ms, threshold 5 ms
without end(): recorded = 0
with end():    recorded = 10</div>

<h3>📝 Grading rubric — 10 points</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Full marks when</th></tr></thead><tbody>
<tr><td>Ticket 1</td><td>2</td><td>Before/after measured in two separate processes; identical output checked on random inputs; the tested range stated.</td></tr>
<tr><td>Ticket 2</td><td>2</td><td>You explain why <code>findDeadlockedThreads</code> returns <code>null</code>; the fix completes; every wait is bounded.</td></tr>
<tr><td>Ticket 3</td><td>2</td><td>Histograms at several moments; a bounded store; proof that an evicted id is accepted again.</td></tr>
<tr><td>Milestone 12 — harness</td><td>2</td><td>Fixed send schedule, warm-up, percentiles and the Little check.</td></tr>
<tr><td>Milestone 12 — JFR and report</td><td>2</td><td>Custom event with real data; <code>docs/performance.md</code> has ≥ 3 runs and names the trade-off.</td></tr>
</tbody></table>
<p>Lose points for fixing before having evidence, or writing “much faster” without numbers.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Ticket 1: add negative seat numbers to the random input. The check turns red. Explain why <code>%03d</code> differs from manual zero padding, then decide: change the code or reject negative data.</li>
<li>Ticket 2: rewrite with <code>Executors.newVirtualThreadPerTaskExecutor()</code> and explain why this kind of hang disappears, yet you still need to limit connections to downstream systems (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>).</li>
<li>Milestone 12: raise the send rate in the <code>load</code> call step by step and tabulate p99 against rate. Keep each run within the program’s 8-second deadline.</li>
</ul>

<h3>🏢 How teams do this</h3>
<ul>
<li><strong>Incident tickets carry evidence:</strong> dump, histogram, JFR file, time of occurrence. Dumps and JFR files may contain sensitive data; never paste them into public channels.</li>
<li><strong>Collect evidence before restarting.</strong> A restart destroys thread and heap state.</li>
<li><strong>Code review:</strong> ask “which pool does this go to, and does anyone in that same pool wait for it?” and “who removes entries from this map?”.</li>
<li><strong>Name threads</strong> after their pool (<code>ve-worker-…</code>) so dumps are readable.</li>
<li><strong>Monitor continuously:</strong> queue depth, rejected tasks, p99, heap size after GC.</li>
<li><strong>Real idempotency</strong> usually lives in the database (for example a UNIQUE constraint on the request id), because one process’s memory is lost on restart and not shared between instances.</li>
</ul>
<p><strong>Compared with Node.js:</strong> you already know that a slow synchronous call such as <code>fs.writeFileSync</code> in a request handler blocks the event loop. Doing I/O while holding a global lock in Java has the same kind of effect: everyone who needs that lock waits.</p>

<h3>🎤 What the interviewer will ask</h3>
<h4>Fresher — “A service is slow. Where do you start?”</h4>
<p><strong>Model answer:</strong> Ask what slow means (latency, throughput or errors) and since when. Look at CPU, memory and GC, then pick a tool: high CPU means dumps/JFR, idle but hung means dumps, growing memory means histograms.<br><strong>“Why” follow-up:</strong> Why not add RAM or threads first? The bottleneck is unknown, and more threads can increase lock contention.<br><strong>Common mistake:</strong> Naming an optimisation straight away without measuring.</p>
<h4>1–2 years — “A 4-thread pool, no locks at all. How can it hang forever?”</h4>
<p><strong>Model answer:</strong> Parent tasks wait for child tasks queued in the same bounded pool. Every thread waits, nobody is left to run the children.<br><strong>“Why” follow-up:</strong> Why does 5 threads stop this example from hanging but is not a fix? Five simultaneous requests hang it again.<br><strong>Common mistake:</strong> “Add a timeout, done”: a timeout lets you escape, but the request still fails.</p>
<h4>3–4 years — “You say p99 went down. Prove it.”</h4>
<p><strong>Model answer:</strong> Same load and environment, fixed-schedule sending, warm-up, several runs, percentiles plus max, and evidence of the mechanism (lock-wait events from 150 to 0 in the sample).<br><strong>“Why” follow-up:</strong> Why does “wait for the reply, then send the next” load give falsely pretty numbers? When the system stalls the generator stops sending too, so the requests that would have been slow are never recorded (coordinated omission).<br><strong>Common mistake:</strong> Quoting one average from one run.</p>
<h4>3–4 years — “Your duplicate-payment store is bounded. What did you lose?”</h4>
<p><strong>Model answer:</strong> An evicted id will be processed again. Establish the caller’s maximum retry window and let a durable layer (the database) be the final guard. The limit is not the whole story: marking an id before the charge, with no state, makes a mid-way failure reject a legitimate retry; keep <code>IN_PROGRESS</code> / <code>DONE</code> with the result, and remove an id only when certain nothing was charged.<br><strong>“Why” follow-up:</strong> Why is a count limit weaker than a time limit? As load rises, the same 5,000 entries cover a shorter period.<br><strong>Common mistake:</strong> Proposing <code>WeakHashMap</code> without saying when keys are reclaimed: remembering then depends on the GC and guarantees nothing.</p>

<h3>✅ Reference solutions (read after you finish)</h3>
<h4>Ticket 1 — <code>01b-phieu1-sua.java</code></h4>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.function.Function;
import java.util.regex.Pattern;

class Phieu1Sua {
    static final Pattern SEP = Pattern.compile("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");

    static String before(List&lt;String&gt; rows) {
        Map&lt;String, Long&gt; total = new TreeMap&lt;&gt;();
        String out = "";
        for (String row : rows) {
            String[] p = row.split("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");
            String key = String.format("%s-%03d", p[0], Integer.parseInt(p[1]));
            total.put(p[0], total.getOrDefault(p[0], 0L) + Long.parseLong(p[2]));
            out += key + ";";
        }
        return out + total;
    }

    static String after(List&lt;String&gt; rows) {
        Map&lt;String, long[]&gt; total = new TreeMap&lt;&gt;();
        StringBuilder out = new StringBuilder(rows.size() * 8);
        for (String row : rows) {
            String[] p = SEP.split(row);
            int seat = Integer.parseInt(p[1]);
            out.append(p[0]).append('-');
            if (seat &gt;= 0 &amp;&amp; seat &lt; 100) out.append('0');
            if (seat &gt;= 0 &amp;&amp; seat &lt; 10) out.append('0');
            out.append(seat).append(';');
            total.computeIfAbsent(p[0], k -&gt; new long[1])[0] += Long.parseLong(p[2]);
        }
        out.append('{');
        String comma = "";
        for (var e : total.entrySet()) {
            out.append(comma).append(e.getKey()).append('=').append(e.getValue()[0]);
            comma = ", ";
        }
        return out.append('}').toString();
    }

    static long sink;

    static void measure(String name, Function&lt;List&lt;String&gt;, String&gt; f, List&lt;String&gt; rows) {
        var mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        for (int i = 0; i &lt; 2_000; i++) sink += f.apply(rows).length();
        long[] ns = new long[3_000];
        long bytes0 = mx.getCurrentThreadAllocatedBytes();
        for (int i = 0; i &lt; ns.length; i++) {
            long t0 = System.nanoTime();
            sink += f.apply(rows).length();
            ns[i] = System.nanoTime() - t0;
        }
        long perCall = (mx.getCurrentThreadAllocatedBytes() - bytes0) / ns.length;
        Arrays.sort(ns);
        System.out.printf("%-6s p50 = %d us, p99 = %d us, allocated = %d KB/request%n", name,
                ns[ns.length / 2] / 1000, ns[ns.length * 99 / 100] / 1000, perCall / 1024);
    }

    static void check() {
        Random random = new Random(42);
        int checked = 0;
        for (int round = 0; round &lt; 500; round++) {
            List&lt;String&gt; rows = new ArrayList&lt;&gt;();
            for (int i = random.nextInt(20); i &gt; 0; i--)
                rows.add("R" + random.nextInt(5) + " | " + random.nextInt(1000) + "|" + random.nextInt(500_000));
            if (!before(rows).equals(after(rows))) throw new AssertionError("different output: " + rows);
            checked++;
        }
        System.out.println("same output on " + checked + " random inputs");
    }

    public static void main(String[] args) {
        String mode = args.length &gt; 0 ? args[0] : "check";
        List&lt;String&gt; rows = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 300; i++) rows.add("R" + (i % 5) + " | " + (i % 40) + " | " + (90_000 + i));
        switch (mode) {                  // one mode per process: the check never warms up a measurement
            case "check" -&gt; check();
            case "before" -&gt; measure(mode, Phieu1Sua::before, rows);
            case "after" -&gt; measure(mode, Phieu1Sua::after, rows);
            default -&gt; throw new IllegalArgumentException("use: check | before | after");
        }
    }
}</code></pre>
<pre><code class="language-bash">java 01b-phieu1-sua.java check
java 01b-phieu1-sua.java before
java 01b-phieu1-sua.java after</code></pre>
<div class="out">same output on 500 random inputs
before p50 = 199 us, p99 = 362 us, allocated = 850 KB/request
after  p50 = 73 us, p99 = 121 us, allocated = 133 KB/request</div>
<p>In this run allocation per request fell from 850 KB to 133 KB and p50 from 199 µs to 73 µs. p50 and p99 vary between runs, so run several times before concluding. The 500-input check only covers seat numbers 0–999 and well-formed rows. Outside that range nothing is proven. Several things changed at once, so we do not know each one’s share; to find out, change one at a time and measure again.</p>
<h4>Ticket 2 — <code>02b-phieu2-sua.java</code></h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class Phieu2Sua {
    static ThreadPoolExecutor pool(String name, int threads, int queue) {
        var ids = new java.util.concurrent.atomic.AtomicInteger();
        return new ThreadPoolExecutor(threads, threads, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue&lt;&gt;(queue), r -&gt; new Thread(r, name + ids.incrementAndGet()));
    }

    public static void main(String[] args) throws Exception {
        ThreadPoolExecutor web = pool("ve-web-", 4, 100);
        ThreadPoolExecutor seats = pool("ve-seat-", 4, 100);
        List&lt;CompletableFuture&lt;String&gt;&gt; all = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt;= 40; i++) {
            int id = i;
            all.add(CompletableFuture
                    .supplyAsync(() -&gt; "req" + id, web)
                    .thenComposeAsync(r -&gt; CompletableFuture.supplyAsync(() -&gt; r + ":seat" + id, seats), web)
                    .orTimeout(2, TimeUnit.SECONDS));       // no thread ever blocks on get()
        }
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).get(5, TimeUnit.SECONDS);
        System.out.println("done = " + all.size() + ", first = " + all.get(0).join());

        CompletableFuture&lt;String&gt; never = new CompletableFuture&lt;String&gt;().orTimeout(200, TimeUnit.MILLISECONDS);
        try {
            never.join();
        } catch (CompletionException e) {
            System.out.println("slow dependency -&gt; " + e.getCause().getClass().getSimpleName());
        }
        web.shutdown();
        seats.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 02b-phieu2-sua.java</code></pre>
<div class="out">done = 40, first = req1:seat1
slow dependency -&gt; TimeoutException</div>
<p><code>thenComposeAsync</code> means “start the next step only when the previous one finishes”, with no thread standing by. Two pools are like two separate desks: a jam at one does not eat the other’s seats. <code>orTimeout</code> completes the <code>CompletableFuture</code> with an error after the limit; it does <strong>not</strong> stop the work still running behind it (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3</a>). The queues are still bounded, so under overload the pool rejects tasks and you must handle that error.</p>
<h4>Ticket 3 — <code>03b-phieu3-sua.java</code></h4>
<pre><code class="language-java">import java.util.*;

class Phieu3Sua {
    static final class Window {
        private final int max;
        private final Map&lt;String, Boolean&gt; map;

        Window(int max) {
            this.max = max;
            this.map = new LinkedHashMap&lt;&gt;(16, 0.75f, false) {
                @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Boolean&gt; eldest) {
                    return size() &gt; Window.this.max;
                }
            };
        }

        synchronized boolean firstTime(String id) { return map.putIfAbsent(id, true) == null; }
        synchronized int size() { return map.size(); }
    }

    public static void main(String[] args) {
        Window window = new Window(5_000);
        for (int i = 0; i &lt; 60_000; i++) window.firstTime("req-" + i);
        System.out.println("size = " + window.size());
        System.out.println("retry of a recent id  (req-59999) accepted again? " + window.firstTime("req-59999"));
        System.out.println("retry of an old id    (req-0)     accepted again? " + window.firstTime("req-0"));
    }
}</code></pre>
<pre><code class="language-bash">java 03b-phieu3-sua.java</code></pre>
<div class="out">size = 5000
retry of a recent id  (req-59999) accepted again? false
retry of an old id    (req-0)     accepted again? true</div>
<p>The store stops at 5,000 entries. In exchange, a resent <code>req-0</code> counts as new: for payments that means charging twice.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing a leak and creating a business bug.</strong> A limit is right for memory but changes the system’s promise. Ask the business owner how long callers may retry, then write the answer into code and documentation.</p></div>
<h4>Going further: <code>Window</code> is not yet a payment deduplicator</h4>
<p><code>Window</code> <strong>only illustrates putting a limit on memory</strong>; do not copy it into a service that charges money. <code>firstTime</code> marks the id <em>before</em> the charge. Suppose you call it and then charge: if the charge fails, or the first attempt is still running, the retry is rejected although possibly nothing was taken. It also stores only <code>true</code>, not the <code>Receipt</code>, so a retry cannot get the earlier result back (the starter kept a <code>Receipt</code> for every id). The right design gives each id a <strong>state</strong>: <code>IN_PROGRESS</code>, or <code>DONE</code> together with the result. Writing <code>IN_PROGRESS</code> must be atomic (only one thread wins), for example <code>putIfAbsent</code> or an <code>INSERT</code> under a UNIQUE constraint.</p>
<table><thead><tr><th>When a request arrives, or the charge step ends</th><th>What to do</th></tr></thead><tbody>
<tr><td>Id unknown</td><td>Write <code>IN_PROGRESS</code>, then charge.</td></tr>
<tr><td>Id is <code>IN_PROGRESS</code></td><td>Do not charge again; answer “still processing, retry later”.</td></tr>
<tr><td>Id is <code>DONE</code></td><td>Return the stored result.</td></tr>
<tr><td>Charge succeeded</td><td>Move to <code>DONE</code> and store the receipt.</td></tr>
<tr><td>Error and <strong>certainly nothing was charged</strong> (for example the connection never opened)</td><td>Remove the id so a retry can run.</td></tr>
<tr><td>Outcome unknown (timeout after sending, process died midway)</td><td><strong>Keep</strong> <code>IN_PROGRESS</code>; ask the payment gateway (reconciliation) before deciding.</td></tr>
</tbody></table>
<p>Example: <code>req-7</code> sends the charge and then times out. The bank may already have taken the money. Removing the id here lets the retry charge a second time. The state must live somewhere durable (a database) to survive a restart; if the gateway accepts an idempotency key, send this id with the charge. The limit and eviction must never drop an entry that is still <code>IN_PROGRESS</code>.</p>
<h4>Milestone 12 — <code>04-ctcache-moc12.java</code></h4>
<pre><code class="language-java">import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.LockSupport;
import jdk.jfr.*;
import jdk.jfr.consumer.RecordingFile;

class CtCacheMoc12 {
    @Name("ctcache.Operation")
    @StackTrace(false)
    static class Operation extends Event {
        String command;
    }

    static final Map&lt;String, String&gt; STORE = new ConcurrentHashMap&lt;&gt;();
    static final Object GLOBAL = new Object();

    static void snapshotIo() {                    // stands for a slow disk write
        try { Thread.sleep(20); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static void execute(boolean fixed, int n, ExecutorService snapshots) {
        Operation event = new Operation();
        event.begin();
        String key = "k" + (n % 500);
        boolean set = n % 10 == 0;
        if (fixed) {
            if (set) STORE.put(key, "v" + n); else STORE.get(key);
            if (n % 100 == 0) snapshots.execute(CtCacheMoc12::snapshotIo);
        } else {
            synchronized (GLOBAL) {
                if (set) STORE.put(key, "v" + n); else STORE.get(key);
                if (n % 100 == 0) snapshotIo();   // I/O while holding the lock
            }
        }
        event.end();                              // without this, the threshold drops everything
        if (event.shouldCommit()) {
            event.command = set ? "SET" : "GET";
            event.commit();
        }
    }

    static void load(boolean fixed, int total, int perSecond, boolean print) throws Exception {
        var pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(10_000));
        var snapshots = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue&lt;&gt;(1), new ThreadPoolExecutor.DiscardPolicy());
        long[] latency = new long[total];
        LongAdder inSystemTime = new LongAdder();
        AtomicInteger inSystem = new AtomicInteger();
        LongAdder samples = new LongAdder(), sampleSum = new LongAdder();
        var sampler = Executors.newSingleThreadScheduledExecutor();
        sampler.scheduleAtFixedRate(() -&gt; { samples.increment(); sampleSum.add(inSystem.get()); },
                0, 1, TimeUnit.MILLISECONDS);
        CountDownLatch done = new CountDownLatch(total);
        long gap = 1_000_000_000L / perSecond;
        long start = System.nanoTime();
        for (int i = 0; i &lt; total; i++) {
            long planned = start + i * gap;       // fixed schedule: do not wait for replies
            while (System.nanoTime() - planned &lt; 0) LockSupport.parkNanos(planned - System.nanoTime());
            int n = i;
            long submitted = System.nanoTime();
            inSystem.incrementAndGet();
            pool.execute(() -&gt; {
                execute(fixed, n, snapshots);
                long end = System.nanoTime();
                latency[n] = end - planned;
                inSystemTime.add(end - submitted);
                inSystem.decrementAndGet();
                done.countDown();
            });
        }
        if (!done.await(8, TimeUnit.SECONDS)) throw new IllegalStateException("load test did not finish");
        double seconds = (System.nanoTime() - start) / 1e9;
        sampler.shutdownNow();
        pool.shutdown();
        snapshots.shutdownNow();
        if (!print) return;
        Arrays.sort(latency);
        double lambda = total / seconds;
        double w = inSystemTime.sum() / 1e9 / total;
        System.out.printf("p50=%.2f ms  p95=%.2f ms  p99=%.2f ms  max=%.2f ms%n",
                latency[total / 2] / 1e6, latency[total * 95 / 100] / 1e6,
                latency[total * 99 / 100] / 1e6, latency[total - 1] / 1e6);
        System.out.printf("lambda=%.0f req/s  W=%.2f ms  lambda*W=%.2f  sampled L=%.2f%n",
                lambda, w * 1000, lambda * w, (double) sampleSum.sum() / samples.sum());
    }

    public static void main(String[] args) throws Exception {
        boolean fixed = args.length &gt; 0 &amp;&amp; args[0].equals("after");
        System.out.println("mode = " + (fixed ? "after" : "before"));
        load(fixed, 2_000, 1_000, false);         // warm-up, not reported
        Path file = Files.createTempFile("ctcache-moc12-", ".jfr");
        try (Recording recording = new Recording()) {
            recording.enable("jdk.JavaMonitorEnter").withThreshold(Duration.ofMillis(5)).withStackTrace();
            recording.enable(Operation.class).withThreshold(Duration.ofMillis(5));
            recording.start();
            load(fixed, 5_000, 1_000, true);
            recording.stop();
            recording.dump(file);
        }
        Map&lt;String, Integer&gt; count = new TreeMap&lt;&gt;();
        count.put("jdk.JavaMonitorEnter &gt;= 5 ms", 0);
        count.put("ctcache.Operation &gt;= 5 ms", 0);
        for (var e : RecordingFile.readAllEvents(file)) {
            String name = e.getEventType().getName();
            if (name.equals("jdk.JavaMonitorEnter")
                    &amp;&amp; e.getClass("monitorClass").getName().equals("java.lang.Object"))
                count.merge("jdk.JavaMonitorEnter &gt;= 5 ms", 1, Integer::sum);
            if (name.equals("ctcache.Operation")) count.merge("ctcache.Operation &gt;= 5 ms", 1, Integer::sum);
        }
        count.forEach((k, v) -&gt; System.out.println(k + " : " + v));
        Files.delete(file);
    }
}</code></pre>
<pre><code class="language-bash">java 04-ctcache-moc12.java after</code></pre>
<div class="out">mode = after
p50=0.34 ms  p95=0.40 ms  p99=0.45 ms  max=6.37 ms
lambda=1000 req/s  W=0.01 ms  lambda*W=0.01  sampled L=0.03
ctcache.Operation &gt;= 5 ms : 0
jdk.JavaMonitorEnter &gt;= 5 ms : 0</div>
<table><thead><tr><th>Run</th><th>p99 before</th><th>p99 after</th></tr></thead><tbody>
<tr><td>1</td><td>25.37 ms</td><td>0.45 ms</td></tr>
<tr><td>2</td><td>26.38 ms</td><td>0.47 ms</td></tr>
<tr><td>3</td><td>24.47 ms</td><td>0.51 ms</td></tr>
</tbody></table>
<p>Read the mechanism evidence: before there are 200 commands lasting 5 ms or more and 150 waits to enter a monitor (the lock behind <code>synchronized</code>); after, both are 0. There are 50 snapshots in 5,000 commands; 150 and 200 fit one thread holding the lock and three waiting at each snapshot.</p>
<p>The “after” run has <code>W = 0.01 ms</code> but p50 is 0.34 ms. No contradiction: p50 counts from the time the command should have been sent, W from when it really was. The gap lies on the generator side, before the command enters the pool. With W this small, <code>L</code> sampled every 1 ms is coarse too, so do not compare those two too strictly.</p>
<p>The price: the sample only fakes the write with sleep. When you take a real snapshot by iterating the map on a background thread, data keeps changing during the iteration, so it is not one single moment in time (see weak consistency in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4</a>). And <code>DiscardPolicy</code> silently drops a snapshot while the snapshot thread is busy; a real project must count the drops.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Load schedule</span><span class="lz-v">One command every 1 ms, without waiting for replies.</span></div>
<div class="lz-layer"><span class="lz-k">Pool queue</span><span class="lz-v">Before: piles up while someone holds the lock.</span></div>
<div class="lz-layer"><span class="lz-k">4 worker threads</span><span class="lz-v">Read and write the ConcurrentHashMap.</span></div>
<div class="lz-layer"><span class="lz-k">1 snapshot thread (after)</span><span class="lz-v">Does the slow work off the request path.</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-phieu2-treo.java</code>. Then change the pool to <code>new ThreadPoolExecutor(5, 5, …)</code>, predict the result and run it.</li>
<li>Run <code>03b-phieu3-sua.java</code>. Change <code>new Window(5_000)</code> to <code>new Window(100_000)</code> and predict the three printed lines.</li>
<li>Run <code>04-ctcache-moc12.java before</code> and then <code>after</code>, and write your machine’s p99 into a table.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints this (first 4 lines):</p></div>
<div class="out">sample 1: active=0 queued=0 completed=8
sample 2: active=0 queued=0 completed=8
sample 3: active=0 queued=0 completed=8
findDeadlockedThreads = null</div>
<p>and step 2 prints:</p>
<div class="out">size = 60000
retry of a recent id  (req-59999) accepted again? false
retry of an old id    (req-0)     accepted again? false</div>
<p>The 5-thread pool escapes the hang only because the example has exactly 4 requests. The 100,000 limit has not evicted anything with 60,000 requests.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root cause</span><span class="v">The thing whose repair stops the symptom coming back.</span></div>
<div class="kv"><span class="k">Thread starvation</span><span class="v">Work is waiting but no thread is left to run it.</span></div>
<div class="kv"><span class="k">Idempotency</span><span class="v">Resending the same request has no additional effect.</span></div>
<div class="kv"><span class="k">Eviction</span><span class="v">Removing old entries when a store is full.</span></div>
<div class="kv"><span class="k">Load generator</span><span class="v">Code that sends requests at a set rate for measurement.</span></div>
<div class="kv"><span class="k">Coordinated omission</span><span class="v">The harness stops sending when the system stalls and so hides bad latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Reproduce and collect evidence first, then fix, then measure again the same way.</li>
<li>An optimisation must keep the result: write the comparison and say how far you tested.</li>
<li>Waiting for child tasks in the same bounded pool can hang forever without a JVM deadlock report.</li>
<li>A store with no removal path grows forever; a limit means stating which guarantee is lost.</li>
<li>I/O under a global lock raises p99 while p50 still looks fine.</li>
<li>JFR events with a threshold: <code>begin()</code>, <code>end()</code>, <code>shouldCommit()</code>, <code>commit()</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">ThreadPoolExecutor Javadoc (JDK 21)</span><span class="lc-sub">Thread creation, queueing and rejection rules used in ticket 2.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/jdk.jfr/jdk/jfr/Event.html" target="_blank" rel="noopener">
<span class="lc-ico">📜</span>
<span class="lc-body"><span class="lc-title">jdk.jfr.Event Javadoc</span><span class="lc-sub">What begin, end, shouldCommit and commit mean.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
<span class="lc-ico">🛠</span>
<span class="lc-body"><span class="lc-title">jcmd command reference</span><span class="lc-sub">Thread.print and GC.class_histogram on a running service.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · Lab &amp; Mốc dự án 12</span>
<h2>Đo, tìm đúng chỗ kẹt, sửa, rồi đo lại để chứng minh — ba phiếu sự cố và Mốc dự án 12</h2>
<p class="lead">Năm bài vừa rồi cho bạn từng dụng cụ: đo đúng, JFR, thread dump, heap histogram, tối ưu. Lab này đưa cho bạn ba lời phàn nàn mơ hồ như ngoài đời và bắt bạn tự chọn dụng cụ. Cuối bài, bạn nộp một báo cáo trước/sau cho CTCache.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a> (làm nóng, phân vị, định luật Little), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a> (JFR), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a> (thread dump), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a> (rò rỉ) và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">12.5</a> (tối ưu). Bài này không giảng lại, chỉ ghép chúng vào việc thật.</p></div>

<h3>🎯 Bối cảnh: tuần cuối thực tập ở một công ty bán vé xe</h3>
<p>Công ty trong bài là <strong>hư cấu</strong>. Bạn là thực tập sinh Java backend. Sáng thứ Hai có ba phiếu (ticket — phiếu giao việc) trên bảng:</p>
<table><thead><tr><th>Phiếu</th><th>Người báo nói gì</th><th>Dụng cụ gợi ý</th></tr></thead><tbody>
<tr><td>1</td><td>“API báo cáo doanh thu tốn CPU và làm GC chạy dày.”</td><td>Đo có làm nóng, đếm byte cấp phát</td></tr>
<tr><td>2</td><td>“Đặt vé treo hết, CPU gần như rảnh, khởi động lại thì hết.”</td><td>Số liệu của pool, thread dump</td></tr>
<tr><td>3</td><td>“Dịch vụ thanh toán ngốn bộ nhớ tăng dần theo ngày.”</td><td>Class histogram (bảng đếm đối tượng theo lớp)</td></tr>
</tbody></table>
<p>Hãy nghĩ như đi khám bệnh. Bác sĩ không kê thuốc khi chưa đo nhiệt độ và xét nghiệm. Bạn cũng không sửa mã khi chưa có số đo.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tái hiện</span><span class="lz-d">Chạy mã khởi đầu, thấy đúng triệu chứng người báo mô tả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu bằng chứng</span><span class="lz-d">Con số, dump hoặc histogram. Ghi lại trước khi đụng mã.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nêu giả thuyết</span><span class="lz-d">Một câu: “chậm vì X, nếu đúng thì sửa X sẽ làm số Y đổi”.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa một thứ</span><span class="lz-d">Giữ nguyên hành vi: có kiểm tra output hoặc test.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo lại</span><span class="lz-d">Cùng máy, cùng tải, cùng cách đo. Viết cả cái giá phải trả.</span></div>
</div>

<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chạy ba tệp khởi đầu bằng <code>java Ten.java</code> trên JDK 21 và dán output của <strong>máy bạn</strong>.</li>
<li>Với mỗi phiếu, viết 3–5 dòng: triệu chứng, bằng chứng, nguyên nhân gốc (root cause — nguyên nhân sâu nhất).</li>
<li>Phiếu 1: bản sửa cho ra <strong>đúng chuỗi cũ</strong> trên nhiều đầu vào ngẫu nhiên, và cấp phát ít byte hơn.</li>
<li>Phiếu 2: bản sửa không còn luồng nào đứng chờ việc nằm trong chính pool của nó, và mọi lời chờ có hạn.</li>
<li>Phiếu 3: bộ nhớ của kho mã yêu cầu có trần; ghi rõ trần đó làm mất bảo đảm gì.</li>
<li>Hoàn thành Mốc dự án 12 và chấm theo rubric (bảng tiêu chí chấm).</li>
</ol>
<p>Số trong bài đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ khác. Mỗi khối output là một lần chạy.</p>

<h3>▶️ Phiếu 1 — API báo cáo cấp phát quá nhiều</h3>
<p>Lưu tệp dưới đây thành <code>01-phieu1-baocao.java</code>. Hàm <code>report</code> nhận 300 dòng dạng <code>tuyến | số ghế | tiền</code>, trả về một chuỗi tóm tắt.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.regex.Pattern;

class Phieu1BaoCao {
    static String report(List&lt;String&gt; rows) {
        Map&lt;String, Long&gt; total = new TreeMap&lt;&gt;();
        String out = "";
        for (String row : rows) {
            String[] p = row.split("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");
            String key = String.format("%s-%03d", p[0], Integer.parseInt(p[1]));
            total.put(p[0], total.getOrDefault(p[0], 0L) + Long.parseLong(p[2]));
            out += key + ";";
        }
        return out + total;
    }

    static List&lt;String&gt; sample() {
        List&lt;String&gt; rows = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 300; i++) rows.add("R" + (i % 5) + " | " + (i % 40) + " | " + (90_000 + i));
        return rows;
    }

    public static void main(String[] args) {
        var mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        List&lt;String&gt; rows = sample();
        long sink = 0;
        for (int i = 0; i &lt; 2_000; i++) sink += report(rows).length();   // làm nóng
        long[] ns = new long[3_000];
        long bytes0 = mx.getCurrentThreadAllocatedBytes();
        for (int i = 0; i &lt; ns.length; i++) {
            long t0 = System.nanoTime();
            sink += report(rows).length();
            ns[i] = System.nanoTime() - t0;
        }
        long perCall = (mx.getCurrentThreadAllocatedBytes() - bytes0) / ns.length;
        Arrays.sort(ns);
        System.out.printf("p50 = %d us, p99 = %d us, allocated = %d KB/request%n",
                ns[ns.length / 2] / 1000, ns[ns.length * 99 / 100] / 1000, perCall / 1024);
        System.out.println("sink = " + sink);
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-baocao.java</code></pre>
<div class="out">p50 = 200 us, p99 = 258 us, allocated = 850 KB/request
sink = 10800000</div>
<p>Đọc ba số này. <code>p50</code> (trung vị) là mức mà một nửa số lần gọi nhanh hơn. <code>p99</code> là mức mà 99 % số lần gọi nhanh hơn. Số đáng chú ý nhất là lượng cấp phát: mỗi yêu cầu chỉ có 300 dòng mà tạo ra hàng trăm KB đối tượng. <code>getCurrentThreadAllocatedBytes()</code> đếm số byte luồng hiện tại đã xin trên heap; ta lấy hiệu trước và sau vòng đo.</p>
<p>Trong ứng dụng thật bạn không sửa được mã đo vào giữa. Lúc đó hãy ghi JFR rồi xem sự kiện <code>jdk.ObjectAllocationSample</code> (bài 12.2) để biết dòng nào cấp phát.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo bản cũ rồi bản mới nối tiếp trong cùng một JVM.</strong> Bản chạy sau hưởng (hoặc chịu) những gì JIT (trình biên dịch lúc chạy) đã học từ bản trước. Phép kiểm “hai bản cho cùng output” cũng vậy: nó gọi cả hai bản, nên nếu chạy ngay trước khi đo thì JIT đã học từ cả hai. Lời giải bên dưới vì thế có ba chế độ <code>check</code>, <code>before</code>, <code>after</code>, mỗi chế độ chạy trong <strong>một tiến trình riêng</strong>. Đây vẫn chỉ là cách đo thủ công; dự án thật dùng JMH (bộ đo vi mô của OpenJDK).</p></div>

<h3>▶️ Phiếu 2 — Đặt vé treo mà CPU rảnh</h3>
<p>Lưu thành <code>02-phieu2-treo.java</code>. Pool có 4 luồng, giống một quầy giao dịch 4 nhân viên và một hàng ghế chờ 100 chỗ.</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import javax.management.ObjectName;

class Phieu2Treo {
    static final AtomicInteger ids = new AtomicInteger();
    static final ThreadPoolExecutor pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
            new ArrayBlockingQueue&lt;&gt;(100), r -&gt; new Thread(r, "ve-worker-" + ids.incrementAndGet()));
    static final CountDownLatch allStarted = new CountDownLatch(4);

    static String bookTicket(int id) throws Exception {
        allStarted.countDown();
        allStarted.await();                       // 4 yêu cầu tới cùng lúc
        Future&lt;String&gt; seat = pool.submit(() -&gt; "seat" + id);
        return seat.get();                        // chờ một việc nằm trong CHÍNH pool này
    }

    static String threadPrint() throws Exception {
        return (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"), "threadPrint",
                new Object[]{new String[0]}, new String[]{String[].class.getName()});
    }

    public static void main(String[] args) throws Exception {
        for (int i = 1; i &lt;= 4; i++) {
            int id = i;
            pool.submit(() -&gt; bookTicket(id));
        }
        for (int sample = 1; sample &lt;= 3; sample++) {
            Thread.sleep(1000);
            System.out.printf("sample %d: active=%d queued=%d completed=%d%n", sample,
                    pool.getActiveCount(), pool.getQueue().size(), pool.getCompletedTaskCount());
        }
        System.out.println("findDeadlockedThreads = "
                + ManagementFactory.getThreadMXBean().findDeadlockedThreads());
        for (String block : threadPrint().split("&#92;n&#92;n")) {
            if (block.startsWith("&#92;"ve-worker-1&#92;"")) System.out.println(block);
        }
        System.exit(0);                           // pool kẹt vĩnh viễn
    }
}</code></pre>
<pre><code class="language-bash">java 02-phieu2-treo.java</code></pre>
<div class="out">sample 1: active=4 queued=4 completed=0
sample 2: active=4 queued=4 completed=0
sample 3: active=4 queued=4 completed=0
findDeadlockedThreads = null</div>
<p>Ba lần lấy mẫu cách nhau một giây: 4 luồng đều “bận”, 4 việc nằm chờ, số việc xong đứng yên ở 0. Nhưng JVM trả lời <code>null</code>: nó <strong>không</strong> thấy deadlock (khoá chết) nào. Giờ nhìn thread dump (ảnh chụp ngăn xếp các luồng):</p>
<div class="out">"ve-worker-1" #28 [41731] prio=5 os_prio=31 cpu=0.37ms elapsed=3.11s tid=0x000000791f4b7100 nid=41731 waiting on condition  [0x00000001715ee000]
   java.lang.Thread.State: WAITING (parking)
	at jdk.internal.misc.Unsafe.park(java.base@21.0.9/Native Method)
	- parking to wait for  &lt;0x000000701fded128&gt; (a java.util.concurrent.FutureTask)
	at java.util.concurrent.locks.LockSupport.park(java.base@21.0.9/LockSupport.java:221)
	at java.util.concurrent.FutureTask.awaitDone(java.base@21.0.9/FutureTask.java:500)
	at java.util.concurrent.FutureTask.get(java.base@21.0.9/FutureTask.java:190)
	at Phieu2Treo.bookTicket(02-phieu2-treo.java:16)
	at Phieu2Treo.lambda$main$2(02-phieu2-treo.java:28)
	at Phieu2Treo$$Lambda/0x0000008001164428.call(Unknown Source)
	at java.util.concurrent.FutureTask.run(java.base@21.0.9/FutureTask.java:317)
	at java.util.concurrent.ThreadPoolExecutor.runWorker(java.base@21.0.9/ThreadPoolExecutor.java:1144)
	at java.util.concurrent.ThreadPoolExecutor$Worker.run(java.base@21.0.9/ThreadPoolExecutor.java:642)
	at java.lang.Thread.runWith(java.base@21.0.9/Thread.java:1596)
	at java.lang.Thread.run(java.base@21.0.9/Thread.java:1583)</div>
<p>Đọc từ trên xuống. Luồng <code>ve-worker-1</code> ở trạng thái <code>WAITING (parking)</code>. Nó đang chờ một <code>FutureTask</code>, gọi từ <code>bookTicket</code> dòng 16. Hãy tự hỏi: ai sẽ chạy cái <code>FutureTask</code> đó?</p>
<p>Chương trình tự lấy dump qua lệnh chẩn đoán <code>threadPrint</code> để bạn chạy một lần là thấy. Trên dịch vụ thật, bạn dùng <code>jcmd &lt;pid&gt; Thread.print</code> như bài 12.3.</p>
<h4>Bên trong JDK: vì sao việc con nằm chờ mãi</h4>
<p>Trích <code>ThreadPoolExecutor.java</code> của JDK 21, hàm <code>execute</code>:</p>
<pre><code class="language-java">int c = ctl.get();
if (workerCountOf(c) &lt; corePoolSize) {
    if (addWorker(command, true))
        return;
    c = ctl.get();
}</code></pre>
<p>Chỉ khi số luồng còn nhỏ hơn <code>corePoolSize</code> thì việc mới được cấp luồng mới ngay. Bốn yêu cầu đã chiếm đủ 4 luồng lõi. Việc con vì thế vào hàng đợi. Người duy nhất lấy được nó ra là một trong 4 luồng đang đứng chờ chính nó.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">4 luồng chạy 4 yêu cầu</div><div class="lz-nsub">Pool hết luồng rảnh.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi yêu cầu gửi 1 việc con</div><div class="lz-nsub">4 việc con vào hàng đợi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi luồng gọi get()</div><div class="lz-nsub">Đứng chờ việc con xong.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Không ai lấy hàng đợi</div><div class="lz-nsub">Pool đói luồng (thread starvation), treo vĩnh viễn.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “jstack không báo deadlock nên không phải deadlock”.</strong> Bộ dò của JVM tìm vòng chờ giữa các <em>khoá có chủ</em>. Ở đây luồng chờ kết quả của một việc chưa có ai chạy, nên không có chủ để nối thành vòng. Hãy xem thêm: hàng đợi có việc không, số việc xong có tăng không.</p></div>

<h3>▶️ Phiếu 3 — Bộ nhớ tăng đều mỗi ngày</h3>
<p>Dịch vụ thanh toán nhớ mã yêu cầu để lần gửi lại (retry — thử lại) không bị trừ tiền hai lần. Tính chất đó gọi là idempotency (gọi nhiều lần cũng như một lần). Lưu thành <code>03-phieu3-ro.java</code>:</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import javax.management.ObjectName;

class Phieu3Ro {
    record Receipt(String requestId, byte[] body) {}

    // nhớ mọi mã yêu cầu để lần gửi lại không bị trừ tiền hai lần
    static final Map&lt;String, Receipt&gt; DONE = new ConcurrentHashMap&lt;&gt;();

    static void pay(String requestId) {
        DONE.computeIfAbsent(requestId, id -&gt; new Receipt(id, new byte[512]));
    }

    static void histogram(String label) throws Exception {
        String text = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"), "gcClassHistogram",
                new Object[]{new String[0]}, new String[]{String[].class.getName()});
        System.out.println(label + "  DONE.size=" + DONE.size());
        text.lines().filter(l -&gt; l.contains("Phieu3Ro$Receipt")).forEach(System.out::println);
    }

    public static void main(String[] args) throws Exception {
        int next = 0;
        for (int round = 1; round &lt;= 3; round++) {
            for (int i = 0; i &lt; 20_000; i++) pay("req-" + next++);
            histogram("after round " + round);
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03-phieu3-ro.java</code></pre>
<div class="out">after round 1  DONE.size=20000
   4:         20000         480000  Phieu3Ro$Receipt
after round 2  DONE.size=40000
   4:         40000         960000  Phieu3Ro$Receipt
after round 3  DONE.size=60000
   4:         60000        1440000  Phieu3Ro$Receipt</div>
<p>Cột thứ hai là số đối tượng, cột thứ ba là số byte (chỉ tính bản thân đối tượng). Mỗi vòng 20.000 yêu cầu, số <code>Receipt</code> tăng đúng 20.000 và không bao giờ giảm, dù lệnh histogram đã chạy một lượt GC trước khi đếm. Con số 1.440.000 byte <strong>chưa</strong> gồm các mảng <code>byte[512]</code> và các nút của map mà chúng kéo theo. Đó là khác biệt giữa shallow size (cỡ nông) và retained size (cỡ giữ lại) ở bài 12.4.</p>
<p>Nghĩ như một cuốn sổ ghi mọi khách từng vào quán và không bao giờ xé trang. Cuốn sổ không “hỏng”, nó chỉ dày mãi.</p>

<h3>💡 Gợi ý — đọc từng bậc, kẹt mới đọc bậc sau</h3>
<table><thead><tr><th>Phiếu</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — khoanh vùng</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1</td><td>Việc nào lặp lại giống hệt ở mỗi dòng?</td><td>Nhìn <code>split</code>, <code>String.format</code>, <code>out +=</code>, <code>Long</code> trong map.</td><td>Đưa <code>Pattern</code> ra hằng số, một <code>StringBuilder</code>, tự chèn số 0, cộng vào <code>long[]</code>.</td></tr>
<tr><td>2</td><td>Ai đang chờ ai?</td><td>Việc cha và việc con có cùng một pool không?</td><td>Tách hai pool, hoặc nối việc bằng <code>thenComposeAsync</code>, thêm <code>orTimeout</code>.</td></tr>
<tr><td>3</td><td>Mục nào được thêm, mục nào được xoá?</td><td>Cần nhớ một mã yêu cầu trong bao lâu?</td><td><code>LinkedHashMap</code> + <code>removeEldestEntry</code>, có <code>synchronized</code>.</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 12 — CTCache có số đo trước và sau</h3>
<p>Đây là mốc “đo + JFR” của dự án xuyên suốt. Bản mẫu là một CTCache thu nhỏ chạy trong một tiến trình, chưa qua mạng. Nó có một lỗi cố ý: cứ 100 lệnh thì chụp ảnh dữ liệu (snapshot) <em>trong khi đang giữ khoá chung</em>. Lần chụp được giả bằng <code>Thread.sleep(20)</code>, không phải đĩa thật.</p>
<h4>✅ Đầu ra phải nộp</h4>
<ol>
<li>Một bộ phát tải (load generator) gửi lệnh theo <strong>lịch cố định</strong>, độ trễ tính từ thời điểm <em>lẽ ra</em> phải gửi. Có một lượt làm nóng không báo cáo.</li>
<li>In p50, p95, p99, max; in <code>λ·W</code> và <code>L</code> lấy mẫu để đối chiếu định luật Little (số việc đang ở trong hệ = tốc độ tới × thời gian ở lại).</li>
<li>Một sự kiện JFR tự định nghĩa <code>ctcache.Operation</code> và số sự kiện <code>jdk.JavaMonitorEnter</code>.</li>
<li>Tệp <code>docs/performance.md</code>: bảng trước/sau (ít nhất 3 lần chạy mỗi bên), nguyên nhân, cái giá của bản sửa.</li>
</ol>
<p>Output bản “trước” của mẫu (mã đầy đủ nằm ở phần lời giải; hãy tự viết trước):</p>
<pre><code class="language-bash">java 04-ctcache-moc12.java before</code></pre>
<div class="out">mode = before
p50=0.34 ms  p95=19.23 ms  p99=25.37 ms  max=30.41 ms
lambda=1000 req/s  W=2.86 ms  lambda*W=2.86  sampled L=2.85
ctcache.Operation &gt;= 5 ms : 200
jdk.JavaMonitorEnter &gt;= 5 ms : 150</div>
<p>p50 chỉ 0,34 ms nhưng p99 là 25,37 ms: đa số lệnh nhanh, một nhóm nhỏ bị kẹt sau lần chụp. Trung bình sẽ che mất nhóm đó. <code>lambda*W = 2.86</code> khớp với <code>L = 2.85</code>, nên bộ đo tự nhất quán.</p>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Đo cái gì</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td>Độ trễ GET/SET khi có snapshot hoặc dọn TTL chạy nền</td></tr>
<tr><td>Hàng đợi việc bền</td><td>Thời gian từ lúc nhận việc tới lúc chạy xong; độ sâu hàng đợi</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>p99 của câu hỏi “cho qua không?” khi nhiều khoá bị tranh</td></tr>
<tr><td>Máy chủ chat</td><td>Thời gian phát một tin tới cả phòng khi có client đọc chậm</td></tr>
<tr><td>Công cụ phân tích log</td><td>Byte cấp phát trên mỗi dòng log; thời gian cả tệp</td></tr>
<tr><td>Tự chọn</td><td>Thao tác nóng nhất của bạn, cùng bốn đầu ra ở trên</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Đạt khi:</strong> chạy lại ba lần, bản “sau” có p99 thấp hơn bản “trước” ở cả ba; số sự kiện chờ khoá đúng như giả thuyết; định luật Little bản “trước” lệch ít; tài liệu nói rõ bản sửa mất gì.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>event.end()</code> trước <code>shouldCommit()</code> khi sự kiện có ngưỡng.</strong> Lúc soạn bài, bản đầu của mốc ghi được 0 sự kiện <code>ctcache.Operation</code> dù có lệnh mất hàng chục ms. Gọi <code>end()</code> để chốt thời lượng rồi mới hỏi. Không có lỗi, không có cảnh báo, chỉ có dữ liệu trống. Chương trình <code>05-bay-shouldcommit.java</code> tái hiện:</p></div>
<pre><code class="language-java">import java.nio.file.*;
import java.time.Duration;
import jdk.jfr.*;
import jdk.jfr.consumer.RecordingFile;

class BayShouldCommit {
    @Name("demo.Slow")
    static class Slow extends Event {}

    static long run(boolean callEnd) throws Exception {
        Path file = Files.createTempFile("slow-", ".jfr");
        try (Recording recording = new Recording()) {
            recording.enable(Slow.class).withThreshold(Duration.ofMillis(5));
            recording.start();
            for (int i = 0; i &lt; 10; i++) {
                Slow e = new Slow();
                e.begin();
                Thread.sleep(20);
                if (callEnd) e.end();
                if (e.shouldCommit()) e.commit();
            }
            recording.stop();
            recording.dump(file);
        }
        long n = RecordingFile.readAllEvents(file).stream()
                .filter(x -&gt; x.getEventType().getName().equals("demo.Slow")).count();
        Files.delete(file);
        return n;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("10 operations of 20 ms, threshold 5 ms");
        System.out.println("without end(): recorded = " + run(false));
        System.out.println("with end():    recorded = " + run(true));
    }
}</code></pre>
<pre><code class="language-bash">java 05-bay-shouldcommit.java</code></pre>
<div class="out">10 operations of 20 ms, threshold 5 ms
without end(): recorded = 0
with end():    recorded = 10</div>

<h3>📝 Bảng tiêu chí chấm (Rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt điểm tối đa khi</th></tr></thead><tbody>
<tr><td>Phiếu 1</td><td>2</td><td>Có số trước/sau đo ở hai tiến trình riêng; kiểm tra output giống nhau trên đầu vào ngẫu nhiên; nói được phạm vi đã kiểm.</td></tr>
<tr><td>Phiếu 2</td><td>2</td><td>Giải thích được vì sao <code>findDeadlockedThreads</code> trả <code>null</code>; bản sửa chạy xong; mọi lời chờ có hạn.</td></tr>
<tr><td>Phiếu 3</td><td>2</td><td>Histogram nhiều thời điểm; kho có trần; chứng minh được mã cũ bị nhận lại sau khi bị đẩy ra.</td></tr>
<tr><td>Mốc 12 — bộ đo</td><td>2</td><td>Lịch gửi cố định, có làm nóng, có phân vị và đối chiếu Little.</td></tr>
<tr><td>Mốc 12 — JFR và báo cáo</td><td>2</td><td>Sự kiện tự định nghĩa có số liệu thật; <code>docs/performance.md</code> có bảng ≥ 3 lần chạy và nêu đánh đổi.</td></tr>
</tbody></table>
<p>Trừ điểm nếu: sửa trước khi có bằng chứng, hoặc viết “nhanh hơn nhiều” mà không có số.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Phiếu 1: thêm số ghế âm vào đầu vào ngẫu nhiên. Phép kiểm sẽ đỏ. Giải thích vì sao <code>%03d</code> khác cách tự chèn số 0, rồi quyết định: sửa mã hay chặn dữ liệu âm.</li>
<li>Phiếu 2: viết lại bằng <code>Executors.newVirtualThreadPerTaskExecutor()</code> và giải thích vì sao kiểu treo này không còn, nhưng bạn vẫn cần giới hạn số kết nối tới hệ phía sau (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a>).</li>
<li>Mốc 12: tăng tốc độ gửi ở lệnh <code>load</code> từng nấc và vẽ bảng p99 theo tốc độ. Giữ mỗi lần chạy trong thời hạn 8 giây của chương trình.</li>
</ul>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
<li><strong>Phiếu sự cố có bằng chứng đính kèm:</strong> dump, histogram, tệp JFR, thời điểm xảy ra. Dump và JFR có thể chứa dữ liệu nhạy cảm, không dán vào kênh công khai.</li>
<li><strong>Lấy bằng chứng trước khi khởi động lại.</strong> Khởi động lại làm mất trạng thái luồng và heap.</li>
<li><strong>Review code:</strong> hỏi ngay “việc này gửi vào pool nào, có ai chờ nó từ chính pool đó không?” và “cái map này ai xoá?”.</li>
<li><strong>Đặt tên luồng</strong> theo pool (<code>ve-worker-…</code>), để dump đọc được.</li>
<li><strong>Theo dõi liên tục:</strong> độ sâu hàng đợi, số việc bị từ chối, p99, dung lượng heap sau GC.</li>
<li><strong>Idempotency thật</strong> thường nằm ở cơ sở dữ liệu (ví dụ ràng buộc UNIQUE trên mã yêu cầu), vì bộ nhớ của một tiến trình mất khi khởi động lại và không chia sẻ giữa nhiều bản chạy.</li>
</ul>
<p><strong>So với Node.js:</strong> bạn đã biết một lời gọi đồng bộ chậm như <code>fs.writeFileSync</code> trong xử lý yêu cầu sẽ chặn event loop (vòng lặp sự kiện). Làm I/O khi đang giữ khoá chung trong Java gây hậu quả cùng kiểu: những ai cần khoá đó đều phải đứng chờ.</p>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<h4>Fresher — “Dịch vụ chậm, em bắt đầu từ đâu?”</h4>
<p><strong>Trả lời mẫu:</strong> Hỏi rõ chậm là gì (độ trễ, thông lượng hay lỗi), từ lúc nào. Nhìn CPU, bộ nhớ, GC rồi chọn dụng cụ: CPU cao thì dump/JFR, CPU thấp mà treo thì dump, bộ nhớ tăng thì histogram.<br><strong>Hỏi sâu “vì sao”:</strong> Vì sao không tăng RAM hay số luồng trước? Vì chưa biết nút thắt, và thêm luồng có thể làm khoá tranh nhau hơn.<br><strong>Lỗi hay gặp:</strong> Kể ngay một cách tối ưu mà không đo gì.</p>
<h4>1–2 năm — “Pool 4 luồng, không dùng khoá nào, sao vẫn treo vĩnh viễn?”</h4>
<p><strong>Trả lời mẫu:</strong> Việc cha chờ việc con nằm trong cùng pool bị giới hạn. Mọi luồng chờ, không còn ai chạy việc con.<br><strong>Hỏi sâu “vì sao”:</strong> Vì sao tăng lên 5 luồng thì ví dụ này hết treo mà vẫn không gọi là sửa? Chỉ cần 5 yêu cầu tới cùng lúc là treo lại.<br><strong>Lỗi hay gặp:</strong> Nói “thêm timeout là xong”: timeout giúp thoát, nhưng yêu cầu vẫn thất bại.</p>
<h4>3–4 năm — “Em nói đã giảm p99. Chứng minh thế nào?”</h4>
<p><strong>Trả lời mẫu:</strong> Cùng tải và môi trường, phát theo lịch cố định, làm nóng, chạy nhiều lần, báo cả phân vị và max, kèm bằng chứng cơ chế (sự kiện chờ khoá từ 150 về 0 trong bản mẫu).<br><strong>Hỏi sâu “vì sao”:</strong> Vì sao tải kiểu “chờ trả lời mới gửi tiếp” làm số đẹp giả? Khi hệ đứng, bộ phát cũng ngừng gửi nên không ghi được những yêu cầu lẽ ra bị chậm (coordinated omission).<br><strong>Lỗi hay gặp:</strong> Đưa một con số trung bình của một lần chạy.</p>
<h4>3–4 năm — “Kho chống trùng giao dịch của em có trần. Mất gì?”</h4>
<p><strong>Trả lời mẫu:</strong> Mã đã bị đẩy ra sẽ được xử lý lại. Cần xác định cửa sổ thử lại tối đa của phía gọi, và để lớp bền (cơ sở dữ liệu) làm chốt cuối. Trần chưa phải là tất cả: nếu đánh dấu mã trước khi thu tiền mà không có trạng thái, lỗi giữa chừng làm lần thử lại bị từ chối oan; cần <code>ĐANG XỬ LÝ</code> / <code>XONG</code> kèm kết quả, và chỉ gỡ mã khi chắc chắn chưa trừ tiền.<br><strong>Hỏi sâu “vì sao”:</strong> Vì sao trần theo số lượng yếu hơn trần theo thời gian? Khi tải tăng, cùng 5.000 mục chỉ phủ một khoảng thời gian ngắn hơn.<br><strong>Lỗi hay gặp:</strong> Đề xuất <code>WeakHashMap</code> mà không nói khi nào khoá bị thu hồi: khi đó việc “nhớ” tuỳ thuộc GC, không bảo đảm được gì.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Phiếu 1 — <code>01b-phieu1-sua.java</code></h4>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.function.Function;
import java.util.regex.Pattern;

class Phieu1Sua {
    static final Pattern SEP = Pattern.compile("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");

    static String before(List&lt;String&gt; rows) {
        Map&lt;String, Long&gt; total = new TreeMap&lt;&gt;();
        String out = "";
        for (String row : rows) {
            String[] p = row.split("&#92;&#92;s*&#92;&#92;|&#92;&#92;s*");
            String key = String.format("%s-%03d", p[0], Integer.parseInt(p[1]));
            total.put(p[0], total.getOrDefault(p[0], 0L) + Long.parseLong(p[2]));
            out += key + ";";
        }
        return out + total;
    }

    static String after(List&lt;String&gt; rows) {
        Map&lt;String, long[]&gt; total = new TreeMap&lt;&gt;();
        StringBuilder out = new StringBuilder(rows.size() * 8);
        for (String row : rows) {
            String[] p = SEP.split(row);
            int seat = Integer.parseInt(p[1]);
            out.append(p[0]).append('-');
            if (seat &gt;= 0 &amp;&amp; seat &lt; 100) out.append('0');
            if (seat &gt;= 0 &amp;&amp; seat &lt; 10) out.append('0');
            out.append(seat).append(';');
            total.computeIfAbsent(p[0], k -&gt; new long[1])[0] += Long.parseLong(p[2]);
        }
        out.append('{');
        String comma = "";
        for (var e : total.entrySet()) {
            out.append(comma).append(e.getKey()).append('=').append(e.getValue()[0]);
            comma = ", ";
        }
        return out.append('}').toString();
    }

    static long sink;

    static void measure(String name, Function&lt;List&lt;String&gt;, String&gt; f, List&lt;String&gt; rows) {
        var mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        for (int i = 0; i &lt; 2_000; i++) sink += f.apply(rows).length();
        long[] ns = new long[3_000];
        long bytes0 = mx.getCurrentThreadAllocatedBytes();
        for (int i = 0; i &lt; ns.length; i++) {
            long t0 = System.nanoTime();
            sink += f.apply(rows).length();
            ns[i] = System.nanoTime() - t0;
        }
        long perCall = (mx.getCurrentThreadAllocatedBytes() - bytes0) / ns.length;
        Arrays.sort(ns);
        System.out.printf("%-6s p50 = %d us, p99 = %d us, allocated = %d KB/request%n", name,
                ns[ns.length / 2] / 1000, ns[ns.length * 99 / 100] / 1000, perCall / 1024);
    }

    static void check() {
        Random random = new Random(42);
        int checked = 0;
        for (int round = 0; round &lt; 500; round++) {
            List&lt;String&gt; rows = new ArrayList&lt;&gt;();
            for (int i = random.nextInt(20); i &gt; 0; i--)
                rows.add("R" + random.nextInt(5) + " | " + random.nextInt(1000) + "|" + random.nextInt(500_000));
            if (!before(rows).equals(after(rows))) throw new AssertionError("different output: " + rows);
            checked++;
        }
        System.out.println("same output on " + checked + " random inputs");
    }

    public static void main(String[] args) {
        String mode = args.length &gt; 0 ? args[0] : "check";
        List&lt;String&gt; rows = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 300; i++) rows.add("R" + (i % 5) + " | " + (i % 40) + " | " + (90_000 + i));
        switch (mode) {                  // mỗi tiến trình một chế độ: phép kiểm không làm nóng hộ phép đo
            case "check" -&gt; check();
            case "before" -&gt; measure(mode, Phieu1Sua::before, rows);
            case "after" -&gt; measure(mode, Phieu1Sua::after, rows);
            default -&gt; throw new IllegalArgumentException("use: check | before | after");
        }
    }
}</code></pre>
<pre><code class="language-bash">java 01b-phieu1-sua.java check
java 01b-phieu1-sua.java before
java 01b-phieu1-sua.java after</code></pre>
<div class="out">same output on 500 random inputs
before p50 = 199 us, p99 = 362 us, allocated = 850 KB/request
after  p50 = 73 us, p99 = 121 us, allocated = 133 KB/request</div>
<p>Trong lần chạy này, cấp phát mỗi yêu cầu giảm từ 850 KB xuống 133 KB, p50 từ 199 µs xuống 73 µs. p50 và p99 dao động giữa các lần chạy, nên hãy chạy vài lần trước khi kết luận. Phép kiểm 500 đầu vào chỉ phủ số ghế 0–999 và dòng đúng định dạng. Ngoài phạm vi đó, bạn chưa chứng minh gì. Ta sửa nhiều chỗ một lúc nên không biết mỗi chỗ đóng góp bao nhiêu; muốn biết thì sửa từng chỗ và đo lại.</p>
<h4>Phiếu 2 — <code>02b-phieu2-sua.java</code></h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class Phieu2Sua {
    static ThreadPoolExecutor pool(String name, int threads, int queue) {
        var ids = new java.util.concurrent.atomic.AtomicInteger();
        return new ThreadPoolExecutor(threads, threads, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue&lt;&gt;(queue), r -&gt; new Thread(r, name + ids.incrementAndGet()));
    }

    public static void main(String[] args) throws Exception {
        ThreadPoolExecutor web = pool("ve-web-", 4, 100);
        ThreadPoolExecutor seats = pool("ve-seat-", 4, 100);
        List&lt;CompletableFuture&lt;String&gt;&gt; all = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt;= 40; i++) {
            int id = i;
            all.add(CompletableFuture
                    .supplyAsync(() -&gt; "req" + id, web)
                    .thenComposeAsync(r -&gt; CompletableFuture.supplyAsync(() -&gt; r + ":seat" + id, seats), web)
                    .orTimeout(2, TimeUnit.SECONDS));       // không luồng nào đứng chờ get()
        }
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).get(5, TimeUnit.SECONDS);
        System.out.println("done = " + all.size() + ", first = " + all.get(0).join());

        CompletableFuture&lt;String&gt; never = new CompletableFuture&lt;String&gt;().orTimeout(200, TimeUnit.MILLISECONDS);
        try {
            never.join();
        } catch (CompletionException e) {
            System.out.println("slow dependency -&gt; " + e.getCause().getClass().getSimpleName());
        }
        web.shutdown();
        seats.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 02b-phieu2-sua.java</code></pre>
<div class="out">done = 40, first = req1:seat1
slow dependency -&gt; TimeoutException</div>
<p><code>thenComposeAsync</code> nghĩa là “khi bước trước xong thì mới bắt đầu bước sau”, không luồng nào đứng đợi. Hai pool riêng giống hai quầy riêng: quầy này kẹt không ăn mất ghế của quầy kia. <code>orTimeout</code> làm <code>CompletableFuture</code> kết thúc bằng lỗi khi quá hạn; nó <strong>không</strong> tự dừng công việc đang chạy phía sau (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3</a>). Hàng đợi vẫn có giới hạn, nên khi quá tải pool sẽ từ chối việc và bạn phải xử lý lỗi đó.</p>
<h4>Phiếu 3 — <code>03b-phieu3-sua.java</code></h4>
<pre><code class="language-java">import java.util.*;

class Phieu3Sua {
    static final class Window {
        private final int max;
        private final Map&lt;String, Boolean&gt; map;

        Window(int max) {
            this.max = max;
            this.map = new LinkedHashMap&lt;&gt;(16, 0.75f, false) {
                @Override protected boolean removeEldestEntry(Map.Entry&lt;String, Boolean&gt; eldest) {
                    return size() &gt; Window.this.max;
                }
            };
        }

        synchronized boolean firstTime(String id) { return map.putIfAbsent(id, true) == null; }
        synchronized int size() { return map.size(); }
    }

    public static void main(String[] args) {
        Window window = new Window(5_000);
        for (int i = 0; i &lt; 60_000; i++) window.firstTime("req-" + i);
        System.out.println("size = " + window.size());
        System.out.println("retry of a recent id  (req-59999) accepted again? " + window.firstTime("req-59999"));
        System.out.println("retry of an old id    (req-0)     accepted again? " + window.firstTime("req-0"));
    }
}</code></pre>
<pre><code class="language-bash">java 03b-phieu3-sua.java</code></pre>
<div class="out">size = 5000
retry of a recent id  (req-59999) accepted again? false
retry of an old id    (req-0)     accepted again? true</div>
<p>Kho dừng ở 5.000 mục. Đổi lại, mã <code>req-0</code> gửi lại bị coi là mới: với thanh toán, đó là trừ tiền hai lần.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vá rò rỉ rồi tạo ra lỗi nghiệp vụ.</strong> Đặt trần là đúng cho bộ nhớ, nhưng đổi lời hứa của hệ thống. Hãy hỏi người phụ trách nghiệp vụ: phía gọi được thử lại trong bao lâu? Rồi ghi câu trả lời vào mã và tài liệu.</p></div>
<h4>Đi tiếp: <code>Window</code> chưa phải bộ chống trùng cho thanh toán</h4>
<p><code>Window</code> <strong>chỉ minh hoạ việc đặt trần cho bộ nhớ</strong>, đừng bê nguyên vào dịch vụ thu tiền. <code>firstTime</code> đánh dấu mã <em>trước khi</em> thu tiền. Giả sử bạn gọi nó rồi mới thu: nếu bước thu lỗi, hoặc lần đầu còn đang chạy dở, lần thử lại bị từ chối dù có thể chưa đồng nào bị trừ. Nó cũng chỉ giữ <code>true</code>, không giữ <code>Receipt</code>, nên lần gửi lại không thể nhận kết quả cũ (bản khởi đầu còn lưu <code>Receipt</code> cho mỗi mã). Cách làm đúng là mỗi mã có một <strong>trạng thái</strong>: <code>ĐANG XỬ LÝ</code>, hoặc <code>XONG</code> kèm kết quả. Việc ghi <code>ĐANG XỬ LÝ</code> phải nguyên tử (atomic — chỉ một luồng thắng), ví dụ <code>putIfAbsent</code> hoặc <code>INSERT</code> với ràng buộc UNIQUE.</p>
<table><thead><tr><th>Khi một yêu cầu tới, hoặc bước thu tiền kết thúc</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>Chưa có mã</td><td>Ghi <code>ĐANG XỬ LÝ</code>, rồi mới thu tiền.</td></tr>
<tr><td>Mã đang <code>ĐANG XỬ LÝ</code></td><td>Không thu lần hai; trả “đang xử lý, thử lại sau”.</td></tr>
<tr><td>Mã đã <code>XONG</code></td><td>Trả lại đúng kết quả đã lưu.</td></tr>
<tr><td>Thu tiền thành công</td><td>Chuyển sang <code>XONG</code>, lưu biên nhận.</td></tr>
<tr><td>Lỗi và <strong>chắc chắn chưa trừ tiền</strong> (ví dụ không mở được kết nối)</td><td>Gỡ mã, để lần thử lại được chạy.</td></tr>
<tr><td>Không rõ kết quả (hết hạn chờ sau khi đã gửi, tiến trình chết giữa chừng)</td><td><strong>Giữ</strong> <code>ĐANG XỬ LÝ</code>; hỏi lại cổng thanh toán (đối soát) rồi mới quyết định.</td></tr>
</tbody></table>
<p>Ví dụ: <code>req-7</code> gửi lệnh trừ tiền rồi hết hạn chờ. Ngân hàng có thể đã trừ. Nếu gỡ mã ở đây, lần thử lại sẽ trừ thêm lần nữa. Trạng thái phải nằm ở nơi bền (cơ sở dữ liệu) để còn sau khi khởi động lại; nếu cổng thanh toán nhận khoá idempotency thì gửi kèm mã đó. Trần và việc đẩy mục ra không được xoá mục còn <code>ĐANG XỬ LÝ</code>.</p>
<h4>Mốc 12 — <code>04-ctcache-moc12.java</code></h4>
<pre><code class="language-java">import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.LockSupport;
import jdk.jfr.*;
import jdk.jfr.consumer.RecordingFile;

class CtCacheMoc12 {
    @Name("ctcache.Operation")
    @StackTrace(false)
    static class Operation extends Event {
        String command;
    }

    static final Map&lt;String, String&gt; STORE = new ConcurrentHashMap&lt;&gt;();
    static final Object GLOBAL = new Object();

    static void snapshotIo() {                    // đóng vai một lần ghi đĩa chậm
        try { Thread.sleep(20); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static void execute(boolean fixed, int n, ExecutorService snapshots) {
        Operation event = new Operation();
        event.begin();
        String key = "k" + (n % 500);
        boolean set = n % 10 == 0;
        if (fixed) {
            if (set) STORE.put(key, "v" + n); else STORE.get(key);
            if (n % 100 == 0) snapshots.execute(CtCacheMoc12::snapshotIo);
        } else {
            synchronized (GLOBAL) {
                if (set) STORE.put(key, "v" + n); else STORE.get(key);
                if (n % 100 == 0) snapshotIo();   // làm I/O trong khi đang giữ khoá
            }
        }
        event.end();                              // thiếu dòng này, ngưỡng sẽ loại sạch sự kiện
        if (event.shouldCommit()) {
            event.command = set ? "SET" : "GET";
            event.commit();
        }
    }

    static void load(boolean fixed, int total, int perSecond, boolean print) throws Exception {
        var pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(10_000));
        var snapshots = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue&lt;&gt;(1), new ThreadPoolExecutor.DiscardPolicy());
        long[] latency = new long[total];
        LongAdder inSystemTime = new LongAdder();
        AtomicInteger inSystem = new AtomicInteger();
        LongAdder samples = new LongAdder(), sampleSum = new LongAdder();
        var sampler = Executors.newSingleThreadScheduledExecutor();
        sampler.scheduleAtFixedRate(() -&gt; { samples.increment(); sampleSum.add(inSystem.get()); },
                0, 1, TimeUnit.MILLISECONDS);
        CountDownLatch done = new CountDownLatch(total);
        long gap = 1_000_000_000L / perSecond;
        long start = System.nanoTime();
        for (int i = 0; i &lt; total; i++) {
            long planned = start + i * gap;       // lịch cố định: không chờ trả lời
            while (System.nanoTime() - planned &lt; 0) LockSupport.parkNanos(planned - System.nanoTime());
            int n = i;
            long submitted = System.nanoTime();
            inSystem.incrementAndGet();
            pool.execute(() -&gt; {
                execute(fixed, n, snapshots);
                long end = System.nanoTime();
                latency[n] = end - planned;
                inSystemTime.add(end - submitted);
                inSystem.decrementAndGet();
                done.countDown();
            });
        }
        if (!done.await(8, TimeUnit.SECONDS)) throw new IllegalStateException("load test did not finish");
        double seconds = (System.nanoTime() - start) / 1e9;
        sampler.shutdownNow();
        pool.shutdown();
        snapshots.shutdownNow();
        if (!print) return;
        Arrays.sort(latency);
        double lambda = total / seconds;
        double w = inSystemTime.sum() / 1e9 / total;
        System.out.printf("p50=%.2f ms  p95=%.2f ms  p99=%.2f ms  max=%.2f ms%n",
                latency[total / 2] / 1e6, latency[total * 95 / 100] / 1e6,
                latency[total * 99 / 100] / 1e6, latency[total - 1] / 1e6);
        System.out.printf("lambda=%.0f req/s  W=%.2f ms  lambda*W=%.2f  sampled L=%.2f%n",
                lambda, w * 1000, lambda * w, (double) sampleSum.sum() / samples.sum());
    }

    public static void main(String[] args) throws Exception {
        boolean fixed = args.length &gt; 0 &amp;&amp; args[0].equals("after");
        System.out.println("mode = " + (fixed ? "after" : "before"));
        load(fixed, 2_000, 1_000, false);         // làm nóng, not reported
        Path file = Files.createTempFile("ctcache-moc12-", ".jfr");
        try (Recording recording = new Recording()) {
            recording.enable("jdk.JavaMonitorEnter").withThreshold(Duration.ofMillis(5)).withStackTrace();
            recording.enable(Operation.class).withThreshold(Duration.ofMillis(5));
            recording.start();
            load(fixed, 5_000, 1_000, true);
            recording.stop();
            recording.dump(file);
        }
        Map&lt;String, Integer&gt; count = new TreeMap&lt;&gt;();
        count.put("jdk.JavaMonitorEnter &gt;= 5 ms", 0);
        count.put("ctcache.Operation &gt;= 5 ms", 0);
        for (var e : RecordingFile.readAllEvents(file)) {
            String name = e.getEventType().getName();
            if (name.equals("jdk.JavaMonitorEnter")
                    &amp;&amp; e.getClass("monitorClass").getName().equals("java.lang.Object"))
                count.merge("jdk.JavaMonitorEnter &gt;= 5 ms", 1, Integer::sum);
            if (name.equals("ctcache.Operation")) count.merge("ctcache.Operation &gt;= 5 ms", 1, Integer::sum);
        }
        count.forEach((k, v) -&gt; System.out.println(k + " : " + v));
        Files.delete(file);
    }
}</code></pre>
<pre><code class="language-bash">java 04-ctcache-moc12.java after</code></pre>
<div class="out">mode = after
p50=0.34 ms  p95=0.40 ms  p99=0.45 ms  max=6.37 ms
lambda=1000 req/s  W=0.01 ms  lambda*W=0.01  sampled L=0.03
ctcache.Operation &gt;= 5 ms : 0
jdk.JavaMonitorEnter &gt;= 5 ms : 0</div>
<table><thead><tr><th>Lần chạy</th><th>p99 trước</th><th>p99 sau</th></tr></thead><tbody>
<tr><td>1</td><td>25,37 ms</td><td>0,45 ms</td></tr>
<tr><td>2</td><td>26,38 ms</td><td>0,47 ms</td></tr>
<tr><td>3</td><td>24,47 ms</td><td>0,51 ms</td></tr>
</tbody></table>
<p>Đọc bằng chứng cơ chế: bản trước có 200 lệnh dài từ 5 ms và 150 lần chờ vào monitor (khoá của <code>synchronized</code>); bản sau cả hai bằng 0. Có 50 lần chụp trong 5.000 lệnh; 150 và 200 khớp với việc mỗi lần chụp có một luồng giữ khoá và ba luồng chờ.</p>
<p>Bản sau có <code>W = 0.01 ms</code> nhưng p50 là 0,34 ms. Không mâu thuẫn: p50 tính từ giờ lẽ ra phải gửi, còn W tính từ lúc gửi thật. Phần chênh nằm ở phía bộ phát tải, trước khi lệnh vào pool. Khi W quá nhỏ, <code>L</code> lấy mẫu mỗi 1 ms cũng thô, đừng so hai số này quá chặt.</p>
<p>Cái giá: mẫu chỉ giả lần ghi bằng sleep. Khi bạn chụp thật bằng cách duyệt map ở luồng nền, dữ liệu vẫn đổi trong lúc duyệt, nên ảnh chụp không phải một thời điểm duy nhất (xem tính nhất quán yếu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4</a>). Và <code>DiscardPolicy</code> lặng lẽ bỏ lần chụp khi luồng chụp còn bận; dự án thật phải đếm số lần bỏ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lịch phát tải</span><span class="lz-v">Mỗi 1 ms một lệnh, không chờ trả lời.</span></div>
<div class="lz-layer"><span class="lz-k">Hàng đợi của pool</span><span class="lz-v">Bản trước: dồn lại trong lúc có người giữ khoá.</span></div>
<div class="lz-layer"><span class="lz-k">4 luồng xử lý</span><span class="lz-v">Đọc, ghi ConcurrentHashMap.</span></div>
<div class="lz-layer"><span class="lz-k">1 luồng snapshot (bản sau)</span><span class="lz-v">Làm việc chậm ngoài đường đi của yêu cầu.</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-phieu2-treo.java</code>. Sau đó sửa pool thành <code>new ThreadPoolExecutor(5, 5, …)</code>, đoán trước kết quả rồi chạy.</li>
<li>Chạy <code>03b-phieu3-sua.java</code>. Đổi <code>new Window(5_000)</code> thành <code>new Window(100_000)</code> và đoán ba dòng sẽ in.</li>
<li>Chạy <code>04-ctcache-moc12.java before</code> rồi <code>after</code>, chép p99 của máy bạn vào bảng.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in như sau (4 dòng đầu):</p></div>
<div class="out">sample 1: active=0 queued=0 completed=8
sample 2: active=0 queued=0 completed=8
sample 3: active=0 queued=0 completed=8
findDeadlockedThreads = null</div>
<p>và bước 2 in:</p>
<div class="out">size = 60000
retry of a recent id  (req-59999) accepted again? false
retry of an old id    (req-0)     accepted again? false</div>
<p>Pool 5 luồng thoát treo chỉ vì ví dụ có đúng 4 yêu cầu. Còn trần 100.000 chưa đẩy mục nào ra với 60.000 yêu cầu.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root cause (nguyên nhân gốc)</span><span class="v">Điều mà sửa nó thì triệu chứng không quay lại.</span></div>
<div class="kv"><span class="k">Thread starvation (đói luồng)</span><span class="v">Có việc chờ nhưng không còn luồng nào để chạy.</span></div>
<div class="kv"><span class="k">Idempotency (gọi lặp vô hại)</span><span class="v">Gửi lại cùng yêu cầu không gây thêm tác dụng.</span></div>
<div class="kv"><span class="k">Eviction (đẩy mục ra)</span><span class="v">Xoá bớt mục cũ khi kho đầy.</span></div>
<div class="kv"><span class="k">Load generator (bộ phát tải)</span><span class="v">Đoạn mã gửi yêu cầu theo tốc độ định trước để đo.</span></div>
<div class="kv"><span class="k">Coordinated omission (bỏ sót phối hợp)</span><span class="v">Bộ đo ngừng gửi khi hệ đứng nên giấu mất độ trễ xấu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tái hiện và lấy bằng chứng trước, sửa sau, rồi đo lại cùng cách.</li>
<li>Tối ưu phải giữ nguyên kết quả: viết phép so sánh và nói rõ đã kiểm tới đâu.</li>
<li>Chờ việc con trong cùng pool giới hạn có thể treo vĩnh viễn mà JVM không báo deadlock.</li>
<li>Kho không có đường xoá sẽ lớn mãi; đặt trần thì phải nói rõ mất bảo đảm gì.</li>
<li>Làm I/O khi giữ khoá chung kéo p99 lên trong khi p50 vẫn đẹp.</li>
<li>Sự kiện JFR có ngưỡng: <code>begin()</code>, <code>end()</code>, <code>shouldCommit()</code>, <code>commit()</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">Javadoc ThreadPoolExecutor (JDK 21)</span><span class="lc-sub">Quy tắc tạo luồng, hàng đợi và chính sách từ chối dùng ở phiếu 2.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/jdk.jfr/jdk/jfr/Event.html" target="_blank" rel="noopener">
<span class="lc-ico">📜</span>
<span class="lc-body"><span class="lc-title">Javadoc jdk.jfr.Event</span><span class="lc-sub">Ý nghĩa của begin, end, shouldCommit và commit.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
<span class="lc-ico">🛠</span>
<span class="lc-body"><span class="lc-title">Tài liệu lệnh jcmd</span><span class="lc-sub">Thread.print và GC.class_histogram trên dịch vụ đang chạy.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.7 — Chapter 12 quiz|||12.7 — Kiểm tra Chương 12",
      slug: "jvc-12-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về đo hiệu năng, định luật Little, JFR, thread dump, heap dump và các tối ưu thường gặp.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.7 · Quiz</span>
<h2>A production problem is solved by evidence: pick the right measurement before you pick a fix</h2>
<p class="lead">Eight situations covering lessons 12.1–12.5, in lesson order. You have 12 minutes. For each one, ask first: what does this evidence prove, and what does it not prove? Aim for 7/8.</p>
<h3>Review the chapter in one line of thought</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure honestly (12.1)</span><span class="lz-d">Do not trust a naive loop; read p99; use Little’s law (L = λ · W: items in the system = arrival rate × time each spends there).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Record the live JVM (12.2)</span><span class="lz-d">JFR (JDK Flight Recorder, the built-in event recorder) shows CPU, allocation and lock waits; every event has rules about what it records.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Thread dump (12.3)</span><span class="lz-d">Several dumps (snapshots of all thread stacks) a few seconds apart: hot loop, hang, or lock queue.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Heap dump (12.4)</span><span class="lz-d">Histogram (object counts per class), then who retains the objects.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Fix and measure again (12.5)</span><span class="lz-d">Change one thing on the hot path (code that runs very often), keep behaviour, compare numbers.</span></div></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a loop may report an impossibly short time (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>).</li>
<li>I can compare a pool’s capacity with its arrival rate using Little’s law (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>).</li>
<li>I know which JFR events record lock waiting, and that they have a duration threshold (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a>).</li>
<li>I can tell a hang from I/O (input/output) apart from lock contention (threads queuing for one lock) in thread dumps (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>).</li>
<li>I read the text after <code>OutOfMemoryError:</code> and can say what an object retains, meaning what would be freed if it disappeared (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>).</li>
<li>I know what is still computed when a log level is switched off (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">12.5</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — “the tool showed nothing, so there is nothing”.</strong> An empty JFR lock view, a missing heap dump file or a thread marked <code>RUNNABLE</code> can all mislead you. Before concluding, ask under which conditions the tool records that thing at all.</p></div>
<h3>Official references</h3>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The jfr command (JDK 21)</span><span class="lc-sub">Summarise, print and filter recording files from the terminal.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Official guidance on memory leaks, hangs and diagnostic tools.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.7 · Kiểm tra</span>
<h2>Sự cố production được giải bằng chứng cứ: chọn đúng phép đo trước khi chọn cách sửa</h2>
<p class="lead">Tám tình huống phủ các bài 12.1–12.5, theo đúng thứ tự bài. Bạn có 12 phút. Với mỗi câu, hãy hỏi trước: chứng cứ này chứng minh được gì, và KHÔNG chứng minh được gì? Mục tiêu 7/8.</p>
<h3>Ôn mạch chương trong một dòng suy nghĩ</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo cho trung thực (12.1)</span><span class="lz-d">Đừng tin vòng lặp ngây thơ; đọc p99 (99% request nhanh hơn mức này); dùng định luật Little (L = λ · W: số việc trong hệ = tốc độ đến × thời gian mỗi việc ở lại).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi lại JVM đang sống (12.2)</span><span class="lz-d">JFR (JDK Flight Recorder — hộp đen ghi sự kiện) cho thấy CPU, cấp phát, chờ khoá; mỗi sự kiện có điều kiện ghi riêng.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thread dump (12.3)</span><span class="lz-d">Chụp nhiều bản (ảnh ngăn xếp mọi luồng) cách nhau vài giây: vòng lặp nóng, treo, hay xếp hàng chờ khoá.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Heap dump (12.4)</span><span class="lz-d">Histogram (bảng đếm đối tượng theo lớp), rồi tìm xem ai đang giữ chúng.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Sửa rồi đo lại (12.5)</span><span class="lz-d">Đổi một chỗ trên mã nóng (đoạn chạy rất nhiều lần), giữ nguyên hành vi, so lại số.</span></div></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi làm được: giải thích vì sao một vòng lặp có thể báo thời gian ngắn một cách vô lý (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>).</li>
<li>Tôi làm được: so sức xử lý của pool với tốc độ việc đến bằng định luật Little (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">12.1</a>).</li>
<li>Tôi làm được: chỉ ra sự kiện JFR nào ghi việc chờ khoá, và nhớ chúng có ngưỡng thời gian (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a>).</li>
<li>Tôi làm được: nhìn thread dump phân biệt treo do I/O (vào/ra) với tranh chấp khoá (nhiều luồng xếp hàng vì một khoá) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>).</li>
<li>Tôi làm được: đọc phần sau <code>OutOfMemoryError:</code> và nói một đối tượng giữ lại (retain) những gì, tức thứ sẽ được giải phóng nếu nó biến mất (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>).</li>
<li>Tôi làm được: nói rõ cái gì vẫn bị tính toán khi mức log đã tắt (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-5-toi-uu-thuong-gap">12.5</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “công cụ không thấy gì nghĩa là không có gì”.</strong> Bảng khoá JFR trống, không có tệp heap dump, hay một luồng ghi <code>RUNNABLE</code> đều có thể đánh lừa bạn. Trước khi kết luận, hãy hỏi: công cụ đó ghi lại thứ này trong điều kiện nào?</p></div>
<h3>Tài liệu chính thức</h3>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Lệnh jfr (JDK 21)</span><span class="lc-sub">Tóm tắt, in và lọc tệp ghi ngay trên terminal.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Troubleshooting Guide</span><span class="lc-sub">Hướng dẫn chính thức về rò rỉ bộ nhớ, treo và công cụ chẩn đoán.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A benchmark calls static void unused(int n) { for (int i = 0; i < n; i++) crc(i); } with n = 10,000,000, where crc only does bit shifts and XOR and returns a long. Early rounds take about 33 ms, later rounds about 45 µs. What is the most reasonable conclusion?|||Một bài đo gọi static void unused(int n) { for (int i = 0; i < n; i++) crc(i); } với n = 10.000.000, trong đó crc chỉ dịch bit, XOR rồi trả về long. Các lượt đầu mất khoảng 33 ms, các lượt sau khoảng 45 µs. Kết luận hợp lý nhất là gì?",
            "options": [
              "JIT compiled `crc` into fast native code, lowering each call to a few picoseconds|||JIT đã tối ưu `crc` sang mã máy, đưa mỗi lượt chạy trên máy chủ về vài pico giây",
              "GC stopped pausing after initial rounds, showing the real runtime cost of `crc`|||GC ngừng tạm dừng sau vài lượt đầu, nên lúc sau mới lộ đúng chi phí chạy `crc`",
              "JIT likely removed the `crc` loop as dead code, so no real work was measured|||JIT nhiều khả năng đã xoá vòng lặp `crc` như mã chết, không còn chạy thật",
              "`nanoTime()` drifts after warm-up, making `currentTimeMillis()` steadier|||`nanoTime()` sai lệch sau làm nóng, nên đổi sang `currentTimeMillis()`"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "45 µs for 10 million iterations is under 0.01 ns each, less than one CPU cycle, showing that JIT likely removed the unused `crc` loop via dead code elimination. Use JMH and return the value or pass it to a `Blackhole` so the computation stays. JIT cannot make `crc` run in picoseconds because no work is executed. GC is unrelated since `crc` uses primitives without heap allocations, and `System.nanoTime()` is the monotonic clock meant for elapsed time, unlike `currentTimeMillis()`.|||45 µs cho 10 triệu vòng là dưới 0,01 ns mỗi lượt, ít hơn một chu kỳ CPU, cho thấy JIT nhiều khả năng đã loại bỏ mã chết (dead code elimination) do kết quả `crc` không ai dùng. Để đo thật, hãy dùng JMH và trả về kết quả hoặc đưa vào `Blackhole`. JIT không thể đưa `crc` xuống vài pico giây vì phép tính thực chất không còn chạy. GC không liên quan do `crc` thao tác kiểu nguyên thuỷ không cấp phát đối tượng, còn `System.nanoTime()` là đồng hồ đơn điệu chuẩn để đo thời gian trôi qua, không phải `currentTimeMillis()`."
          },
          {
            "question": "Executors.newFixedThreadPool(10) serves tasks that each take 200 ms. Tasks now arrive steadily at 80 per second. No exception is thrown. What happens?|||Executors.newFixedThreadPool(10) phục vụ các việc, mỗi việc mất 200 ms. Giờ việc đến đều 80 việc mỗi giây. Không có exception nào. Chuyện gì xảy ra?",
            "options": [
              "The pool finishes about 50 tasks/s, so its unbounded queue grows by 30 tasks/s|||Pool xong khoảng 50 việc/giây, nên hàng đợi vô hạn phình thêm 30 việc/giây",
              "The pool adds worker threads beyond 10 until throughput reaches 80 tasks/s|||Pool tự mở rộng quá 10 luồng cho đến khi xử lý kịp tốc độ 80 việc/giây",
              "The pool silently drops about 30 excess tasks/s once its queue fills up|||Pool âm thầm huỷ khoảng 30 việc/giây ngay khi hàng đợi đạt giới hạn",
              "Each task runs faster because the 10 threads share the 200 ms duration|||Mỗi việc ngắn lại do 10 luồng cùng chia sẻ khoảng thời gian 200 ms"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "By Little's law, the throughput ceiling is N / W = 10 / 0.2 s = 50 tasks/s, so the excess 30 tasks/s pile up in the unbounded `LinkedBlockingQueue`, silently increasing latency and heap usage. `Executors.newFixedThreadPool(10)` fixes the pool at 10 threads and will not spawn more. Because the queue is unbounded, it does not fill up to trigger rejections or silent drops. Running 10 threads in parallel does not shorten an individual task's 200 ms service time.|||Theo định luật Little, trần thông lượng là N / W = 10 / 0,2 s = 50 việc/giây, nên phần dư 30 việc/giây tích tụ trong `LinkedBlockingQueue` không giới hạn, làm độ trễ và heap tăng âm thầm. `Executors.newFixedThreadPool(10)` cố định 10 luồng nên không tự tạo thêm luồng. Do hàng đợi vô hạn không bị đầy, pool không từ chối hay âm thầm huỷ việc. Có 10 luồng chạy song song cũng không rút ngắn thời gian xử lý 200 ms của từng việc."
          },
          {
            "question": "Four threads compete for one ReentrantLock, each holding it for about 3 ms. A JFR recording with the default settings shows 0 jdk.JavaMonitorEnter events and only 3 jdk.ThreadPark events from these threads. What should you do?|||Bốn luồng tranh một ReentrantLock, mỗi lần giữ khoảng 3 ms. Bản ghi JFR với cấu hình mặc định có 0 sự kiện jdk.JavaMonitorEnter và chỉ 3 sự kiện jdk.ThreadPark từ các luồng này. Bạn nên làm gì?",
            "options": [
              "Ignore `jdk.ThreadPark` since `jdk.JavaMonitorEnter` captures all Java lock waits|||Bỏ qua `jdk.ThreadPark` vì `jdk.JavaMonitorEnter` bắt mọi loại khoá trong Java",
              "Capture a heap dump because `ReentrantLock` waiting times are kept as heap objects|||Chụp heap dump vì thời gian chờ `ReentrantLock` được lưu làm đối tượng trên heap",
              "Switch `ReentrantLock` to `synchronized` so threads stop waiting on the lock|||Đổi `ReentrantLock` sang `synchronized` để các luồng hết thời gian chờ",
              "Lower the `jdk.ThreadPark` threshold and inspect `parkedClass` and stack traces|||Hạ ngưỡng `jdk.ThreadPark` rồi đọc `parkedClass` cùng stack trace tương ứng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "`ReentrantLock` parks waiting threads via AQS, emitting `jdk.ThreadPark` rather than `jdk.JavaMonitorEnter`, which is for `synchronized`. Because `default.jfc` sets a 20 ms threshold, 3 ms waits are mostly filtered out; lower the threshold (for example to 1 ms) and check `parkedClass` with the stack trace to separate real contention from idle pool threads. A heap dump captures live objects rather than lock wait durations, and switching to `synchronized` does not remove contention when four threads still serialize on one lock.|||`ReentrantLock` cho luồng chờ bằng cách park qua AQS nên phát `jdk.ThreadPark`, không phát `jdk.JavaMonitorEnter` vốn dành cho `synchronized`. Do `default.jfc` đặt ngưỡng 20 ms, các lượt chờ 3 ms hầu hết bị lọc bỏ; cần hạ ngưỡng (như xuống 1 ms) và xem `parkedClass` kèm stack trace để tách tranh chấp thật khỏi luồng pool rảnh. Heap dump chụp đối tượng sống chứ không lưu thời lượng chờ khoá, còn đổi sang `synchronized` không xoá được tranh chấp khi bốn luồng vẫn xếp hàng trên một khoá."
          },
          {
            "question": "A Spring Boot service stops answering while CPU is near idle. Three dumps, 5 s apart, show all request workers RUNNABLE with the top frame in a socket read to a payment API, and their cpu= value barely changes. What is the best reading?|||Dịch vụ Spring Boot ngừng trả lời trong khi CPU gần như rảnh. Ba dump cách nhau 5 giây cho thấy mọi worker nhận request đều RUNNABLE, khung trên cùng đang đọc socket tới API thanh toán, giá trị cpu= hầu như không đổi. Cách đọc đúng nhất?",
            "options": [
              "The workers are busy computing on the CPU, so scale up by adding more server cores|||Các worker đang tính toán nặng trên CPU, nên cần nâng cấp thêm lõi CPU cho máy chủ",
              "The workers are stuck waiting on response bytes, so set connect and read timeouts|||Các worker đang kẹt chờ byte phản hồi, nên cần đặt hạn chờ kết nối và hạn chờ đọc",
              "The workers hit a Java deadlock, so inspect their lock ordering across threads|||Các worker gặp deadlock Java, nên cần rà lỗi thứ tự lấy khoá giữa các luồng",
              "The workers are idle pool threads waiting for new tasks, so nothing is stuck|||Các worker là luồng pool rảnh đang chờ việc mới, nên dịch vụ không bị kẹt"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A thread blocked in a native socket read still appears `RUNNABLE` in JVM thread dumps even while consuming no CPU. Seeing the same socket read frame across dumps with flat `cpu=` confirms the workers are waiting on an unresponsive remote API, so both connect and read timeouts are needed. Busy CPU computation would show `cpu=` rising rapidly. A Java deadlock involves circular lock waits rather than a socket read, and idle pool threads sit in `getTask` waiting on the work queue instead of reading a payment socket.|||Luồng bị chặn trong lệnh đọc socket native vẫn hiện `RUNNABLE` trong thread dump dù không dùng CPU. Khung hàm đọc socket giữ nguyên qua nhiều dump cùng `cpu=` đứng yên cho thấy worker đang kẹt chờ API từ xa, nên cần đặt cả hạn chờ kết nối lẫn hạn chờ đọc. Nếu đang tính toán bận, giá trị `cpu=` sẽ tăng nhanh. Deadlock Java là vòng chờ khoá chứ không phải đọc socket, còn luồng pool rảnh nằm ở `getTask` chờ hàng đợi việc thay vì đang đọc socket thanh toán."
          },
          {
            "question": "In three dumps, several threads are BLOCKED \"waiting to lock\" the same address. The thread that has \"locked\" that address is req-6, then req-2, then req-4, and it is writing an audit file inside synchronized. What is the diagnosis and the first fix?|||Qua ba dump, nhiều luồng BLOCKED \"waiting to lock\" cùng một địa chỉ. Luồng đang \"locked\" địa chỉ đó lần lượt là req-6, req-2, req-4, và nó đang ghi tệp nhật ký bên trong synchronized. Chẩn đoán và cách sửa đầu tiên?",
            "options": [
              "Deadlock; restart the service and the cycle of threads will not come back|||Deadlock; khởi động lại dịch vụ thì vòng chờ sẽ không quay lại",
              "A memory leak; the blocked threads keep the heap from being collected|||Rò rỉ bộ nhớ; các luồng bị chặn làm heap không được dọn",
              "Lock contention; move the slow file write out of the critical section safely|||Tranh chấp khoá; đưa việc ghi tệp chậm ra khỏi vùng găng một cách an toàn",
              "Too few threads; enlarge the pool so more threads can enter the block|||Thiếu luồng; tăng cỡ pool để nhiều luồng hơn vào được khối đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The owner keeps changing, so the queue is moving: contention, not deadlock. Shrink the critical section (code run while holding the lock); the writes then need their own safe path, such as a queue with a single writer. A bigger pool is tempting but only lengthens the line, since one lock lets one thread in at a time. Lesson 12.3.|||Chủ khoá đổi liên tục nghĩa là hàng vẫn nhích: tranh chấp, không phải deadlock. Thu nhỏ vùng găng (đoạn mã chạy lúc đang giữ khoá); việc ghi cần đường riêng an toàn, ví dụ hàng đợi với một luồng ghi duy nhất. Tăng pool nghe hấp dẫn nhưng chỉ làm hàng dài thêm, vì một khoá mỗi lúc chỉ cho một luồng vào. Bài 12.3."
          },
          {
            "question": "A service runs with -XX:+HeapDumpOnOutOfMemoryError. The log shows \"OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory\", but no .hprof file exists. Which explanation and next step are right?|||Một dịch vụ chạy với -XX:+HeapDumpOnOutOfMemoryError. Log báo \"OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory\" nhưng không có tệp .hprof nào. Giải thích và bước tiếp theo nào đúng?",
            "options": [
              "No dump was written because `-XX:HeapDumpPath` is missing, so set a dump directory flag|||Không có tệp do thiếu cờ `-XX:HeapDumpPath`, nên cần khai báo thêm thư mục xuất dump",
              "The Java heap ran out of room, so raising `-Xmx` fixes the leak without further checks|||Heap Java đã đầy bộ nhớ, nên tăng cờ `-Xmx` là xử lý xong nguyên nhân rò rỉ này",
              "Code caught the error before the JVM dumped, so remove the `catch` block and rerun|||Mã ứng dụng đã bắt lỗi trước khi JVM kịp ghi, nên hãy bỏ khối `catch` rồi chạy lại",
              "Off-heap OOM skips the dump, so check the stack, I/O, and `MaxDirectMemorySize`|||Lỗi ngoài heap không tạo dump, nên xem stack, mã I/O và `MaxDirectMemorySize`"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Direct buffers live off-heap, and in JDK 21 `java.nio.Bits` constructs this `OutOfMemoryError` in library code, which does not trigger `-XX:+HeapDumpOnOutOfMemoryError`. Inspect the stack trace, I/O buffer allocations, and `-XX:MaxDirectMemorySize` to find what holds direct memory. Omitting `-XX:HeapDumpPath` is not the cause since HotSpot defaults to writing in the working directory. Raising `-Xmx` does not diagnose or fix an off-heap leak, and catching the error does not prevent dumps because the JVM writes them before `catch` runs.|||Direct buffer nằm ngoài heap và trên JDK 21 lớp `java.nio.Bits` tự tạo `OutOfMemoryError` trong mã thư viện nên không kích hoạt `-XX:+HeapDumpOnOutOfMemoryError`. Hãy kiểm tra stack trace, mã cấp phát bộ đệm I/O và `-XX:MaxDirectMemorySize` để tìm nơi giữ bộ nhớ ngoài heap. Thiếu `-XX:HeapDumpPath` không phải nguyên nhân vì JVM vẫn ghi tệp vào thư mục hiện hành. Tăng `-Xmx` không chẩn đoán hay sửa được rò rỉ ngoài heap, còn bắt lỗi không làm mất dump vì JVM ghi trước khi khối `catch` chạy."
          },
          {
            "question": "A static field points to object cache (32 bytes), which references data (1,000 bytes) and config (2,000 bytes). Another static field points to object report (16 bytes), which also references config. Counting only these objects, what is the retained size of cache?|||Một trường static trỏ tới đối tượng cache (32 byte); cache trỏ tới data (1.000 byte) và config (2.000 byte). Một trường static khác trỏ tới đối tượng report (16 byte), report cũng trỏ tới config. Chỉ tính các đối tượng này, retained size của cache là bao nhiêu?",
            "options": [
              "1,032 bytes|||1.032 byte",
              "3,032 bytes|||3.032 byte",
              "32 bytes|||32 byte",
              "3,048 bytes|||3.048 byte"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Retained size is what would be freed if the object disappeared: cache itself plus data = 1,032. config stays alive through report. 3,032 is the tempting answer: it adds everything cache points to, ignoring the second path from a GC root (a starting point the collector treats as in use). 32 is the shallow size (the object alone). Lesson 12.4.|||Retained size là phần được giải phóng nếu đối tượng biến mất: cache cộng data = 1.032. config vẫn sống nhờ report. 3.032 là bẫy hấp dẫn: cộng mọi thứ cache trỏ tới mà quên đường thứ hai từ GC root (điểm gốc bộ gom rác coi là đang dùng). 32 là shallow size (chỉ riêng đối tượng). Bài 12.4."
          },
          {
            "question": "The logger level is INFO (java.util.logging). A hot loop contains log.fine(\"cache = \" + cache). The line is never written, yet cache.toString() shows up as hot. Which change removes that cost?|||Mức log đang là INFO (java.util.logging). Một vòng lặp nóng có log.fine(\"cache = \" + cache). Dòng này không bao giờ được ghi, vậy mà cache.toString() vẫn hiện là hàm nóng. Đổi thế nào thì hết phí?",
            "options": [
              "Wrap the `log.fine` call in a `synchronized` method to avoid repeat calls|||Bọc lời gọi `log.fine` trong hàm `synchronized` để tránh chạy lặp lại",
              "Pass a supplier `log.fine(() -> \"cache = \" + cache)` to defer string building|||Truyền lambda `log.fine(() -> \"cache = \" + cache)` để trì hoãn việc dựng chuỗi",
              "Build the message with `StringBuilder` first before passing it to `log.fine`|||Dùng `StringBuilder` dựng sẵn thông điệp đó trước khi truyền vào `log.fine`",
              "Raise the logger level to `WARNING` so Java skips evaluating the arguments|||Nâng mức log lên `WARNING` để Java bỏ qua bước tính biểu thức đối số này"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Java evaluates method arguments before calling `log.fine`, so string concatenation runs `cache.toString()` even when `FINE` is disabled. Passing a `Supplier` lambda `() -> \"cache = \" + cache` defers execution so the lambda body runs when `FINE` is actually enabled. Building the string with `StringBuilder` beforehand still calls `cache.toString()` on every iteration. Raising the level to `WARNING` does not change Java's eager argument evaluation, and `synchronized` serializes threads rather than preventing repeated calls.|||Java tính giá trị đối số trước khi gọi `log.fine`, nên phép nối chuỗi vẫn chạy `cache.toString()` dù mức `FINE` đang tắt. Truyền lambda `Supplier` dạng `() -> \"cache = \" + cache` giúp trì hoãn phần thân hàm để nó chạy khi mức `FINE` thực sự bật. Dùng `StringBuilder` dựng sẵn chuỗi trước khi gọi vẫn gọi `cache.toString()` ở mỗi vòng lặp. Nâng mức lên `WARNING` không đổi quy tắc tính đối số trước của Java, còn `synchronized` buộc các luồng xếp hàng chứ không ngăn gọi lặp lại."
          }
        ]
      },
    },
  ],
};
