/**
 * java-core-chuyen-sau — Section 0 — How to learn Java Core in depth / Mục 0 — Học Java Core chuyên sâu thế nào
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T07:58. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — How to learn Java Core in depth|||Mục 0 — Học Java Core chuyên sâu thế nào",
  description: "Khoá này là gì, khác các bài Java đã có trên web ở đâu, cách tự kiểm mọi điều bằng mã nguồn JDK và đặc tả.",
  lessons: [
    {
      title: "Start here (1/2) — What \"Java Core in depth\" means, and what interviews at 1–4 years really test|||Bắt đầu tại đây (1/2) — \"Java Core chuyên sâu\" là gì, và phỏng vấn 1–4 năm thật ra kiểm tra gì",
      slug: "jvc-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Bức tranh cả khoá Java Core chuyên sâu: Java và JVM là gì, lịch sử và các bản LTS, khác gì PRO192/Spring Boot/Kotlin/C#/Node.js, phỏng vấn 1–4 năm kiểm tra gì, hệ thống lớn chạy trên JVM, bản đồ học kèm và dự án xuyên suốt CTCache.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — What "Java Core in depth" is, and what 1–4 year interviews test|||Bắt đầu tại đây (1/2) — "Java Core chuyên sâu" là gì, phỏng vấn 1–4 năm kiểm tra gì
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Java Core in depth</span>
<h2>"Java Core in depth" means knowing what happens underneath your code — and interviews at 1–4 years test exactly that</h2>
<p class="lead">You can already write Java from PRO192 and LAB211. A Java backend interview will not stop at "can you write it": it asks why <code>128 == 128</code> gives <code>false</code>, why a <code>HashMap</code> loses a key, why a thread pool hangs. This lesson gives you the whole course in about 30 minutes: what Java is and where it came from, how this course differs from the Java lessons already on the site, what you can do afterwards, which large systems run on the JVM, and the CTCache project you will build all the way through.</p>

<h3>What Java is — three things that travel together</h3>
<p>When people say "Java" they bundle three different things. Everyday picture: a <strong>recipe</strong> (the Java language: you write <code>.java</code>), a <strong>kitchen that can read a pre-translated recipe</strong> (the JVM, Java Virtual Machine) and a <strong>standard set of kitchen tools</strong> (the standard library: <code>String</code>, <code>ArrayList</code>, <code>HashMap</code>, <code>Thread</code>…). The same JVM kitchen also cooks recipes written in other languages (Kotlin, for example) — the kitchen only reads the translated recipe and does not care what language you wrote it in.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Source <code>.java</code></span><span class="lz-v">What you type. Humans can read it.</span></div>
<div class="lz-layer"><span class="lz-k"><code>javac</code> (compiler)</span><span class="lz-v">Translates it to bytecode (an intermediate code) — not machine code for any particular CPU.</span></div>
<div class="lz-layer"><span class="lz-k"><code>.class</code> file (bytecode)</span><span class="lz-v">Carries a version number inside: Java 8 is 52, Java 21 is 65 (see the demo below).</span></div>
<div class="lz-layer"><span class="lz-k">JVM (virtual machine)</span><span class="lz-v">Loads classes, interprets then JIT-compiles the hot parts, runs garbage collection (GC), manages threads.</span></div>
<div class="lz-layer"><span class="lz-k">Operating system + CPU</span><span class="lz-v">Each operating system has its own JVM; the bytecode is the same — that is what "write once, run anywhere" means.</span></div>
</div>
<p>The <strong>JDK</strong> (Java Development Kit) is the package you install: it contains the JVM, the standard library, <code>javac</code> and a set of diagnostic tools (<code>jcmd</code>, <code>jstack</code>, <code>javap</code>, <code>jfr</code>…). Later in this lesson you will see the full list on your own machine. This is also why the course is called "Java Core in depth": <em>Core</em> is the core — language plus standard library plus JVM — with no Spring and no framework yet. Every framework stands on this core.</p>

<h3>Step-by-step run 1 — see the JVM on your machine</h3>
<p>You need a machine with JDK 21 (<code>java -version</code> prints 21.x). Since JDK 11, <code>java Name.java</code> runs a single source file directly, with no <code>javac</code> step first (JEP 330). Create the file, type it in, run it:</p>
<pre><code class="language-java">class PhienBan {
    public static void main(String[] a) {
        Runtime.Version v = Runtime.version();
        System.out.println("feature   = " + v.feature());
        System.out.println("version   = " + v);
        System.out.println("vm.name   = " + System.getProperty("java.vm.name"));
        System.out.println("spec      = " + System.getProperty("java.specification.version"));
        System.out.println("classfile = " + System.getProperty("java.class.version"));
        System.out.println("os.arch   = " + System.getProperty("os.arch"));
        System.out.println("cores     = " + Runtime.getRuntime().availableProcessors());
    }
}</code></pre>
<pre><code class="language-bash">java 01-phien-ban.java</code></pre>
<div class="out">feature   = 21
version   = 21.0.9
vm.name   = OpenJDK 64-Bit Server VM
spec      = 21
classfile = 65.0
os.arch   = aarch64
cores     = 10</div>
<div class="callout warn"><p>Measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — your machine will differ on the <code>os.arch</code> and <code>cores</code> lines. The line <code>classfile = 65.0</code> is the same on every JDK 21: 65 is the class-file version of Java 21.</p></div>
<p>Now compile one file into two "generations" of bytecode yourself. <code>XinChao.java</code> has a squaring method and one print statement:</p>
<pre><code class="language-java">class XinChao {
    static int binhPhuong(int x) { return x * x; }
    public static void main(String[] a) {
        System.out.println("Xin chao JVM: " + binhPhuong(12));
    }
}</code></pre>
<pre><code class="language-bash">javac --release 21 -d build21 XinChao.java
javac --release 8 -d build8 XinChao.java
javap -v -cp build21 XinChao | grep "major version"
javap -v -cp build8 XinChao | grep "major version"
java -cp build8 XinChao</code></pre>
<div class="out">$ javac --release 21 -d build21 XinChao.java
$ javac --release 8 -d build8 XinChao.java
…
$ javap -v build21/XinChao.class | grep "major version"
  major version: 65
$ javap -v build8/XinChao.class | grep "major version"
  major version: 52
$ java -cp build8 XinChao   (bytecode bien dich cho Java 8, chay tren JVM 21)
Xin chao JVM: 144</div>
<p>Reading the result: the same source gives class version 52 with <code>--release 8</code> and 65 with <code>--release 21</code> (in the real run, <code>--release 8</code> also printed three "obsolete" warnings that the block above omits — JDK 21 can still compile for Java 8 but reminds you that it is an old target). More important: bytecode built for Java 8 <strong>still runs on JVM 21</strong>. A newer JVM can read older class files; the opposite does not work — an older JVM refuses a class file whose version is higher than it knows (JVMS section 4.1; the authoring machine has only JDK 21, so that direction is not run here).</p>
<p>And what is inside a class file? <code>javap -c -p</code> prints the bytecode:</p>
<div class="out">$ javap -c -p XinChao.class
Compiled from "XinChao.java"
class XinChao {
  XinChao();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int binhPhuong(int);
    Code:
       0: iload_0
       1: iload_0
       2: imul
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       3: bipush        12
       5: invokestatic  #13                 // Method binhPhuong:(I)I
       8: invokedynamic #19,  0             // InvokeDynamic #0:makeConcatWithConstants:(I)Ljava/lang/String;
      13: invokevirtual #23                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      16: return
}</div>
<p>Read <code>binhPhuong</code> one instruction at a time: <code>iload_0</code> pushes the parameter on the stack, again, <code>imul</code> multiplies the top two values, <code>ireturn</code> returns the result. The JVM is a <strong>stack machine</strong> — lesson 1.1 reads this closely. Notice the line <code>invokedynamic ... makeConcatWithConstants</code> in <code>main</code>: the string concatenation <code>"Xin chao JVM: " + binhPhuong(12)</code> is no longer compiled into <code>StringBuilder</code> calls as in Java 8 — since JDK 9 (JEP 280) the compiler lets the JVM choose the concatenation strategy at run time. One line of bytecode, a whole interview story for lessons 2.2 and 6.1.</p>
<div class="callout ok"><p>🔬 If you know Node.js: V8 also takes source code, JIT-compiles the hot parts and has a garbage collector. The core differences for this course: Java <em>compiles ahead</em> to statically typed bytecode (type errors are stopped at <code>javac</code>), and the JVM lets <strong>many real threads see the same heap</strong> — which is why races, locks, <code>volatile</code> and <code>happens-before</code> exist (see <em>Key terms</em> at the end of this lesson; you learn them in chapters 1 and 8), things Node, with one main JavaScript thread, rarely makes you think about. Chapters 8–10 are about exactly that.</p></div>

<h3>History with dates — why Java is still here after almost three decades</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-bat-dau-tai-day">PRO192 — Start here</a>: the history of Java with years and its place in later subjects; and in <a href="/courses/spring-boot/learn?lessonSlug=sb-0-8-bat-dau-tai-day">Spring Boot — Start here</a>: what Spring is and why companies still run on it. Here we only recall the dates interviews need, and spend the space on the release rhythm and the LTS versions, which those lessons do not go deep on.</p></div>
<table>
<thead><tr><th>Date</th><th>What happened</th></tr></thead>
<tbody>
<tr><td>1991</td><td>Sun Microsystems starts the Green project (the language was called Oak), led by James Gosling — the ancestor of Java.</td></tr>
<tr><td>Jan 1996</td><td>Java 1.0 is released.</td></tr>
<tr><td>Nov 2006 → 2007</td><td>Sun open-sources Java under the GPL; the OpenJDK project starts in 2007 — from here the JDK source code can be read, and this course reads it.</td></tr>
<tr><td>27 Jan 2010</td><td>Oracle completes its acquisition of Sun.</td></tr>
<tr><td>Mar 2014</td><td>Java 8 (LTS): lambdas, Streams — the version many textbooks and older projects still use.</td></tr>
<tr><td>Sep 2017</td><td>JDK 9: the module system (JEP 261), compact strings (JEP 254), G1 as the default GC (JEP 248).</td></tr>
<tr><td>Mar 2018</td><td>JDK 10 starts the <strong>6-month rhythm</strong> of releases (JEP 322).</td></tr>
</tbody>
</table>
<p>The <strong>6-month rhythm</strong> means a new Java version appears every March and September. Each one brings a few small features (called JEPs — JDK Enhancement Proposals; each has its own page <code>openjdk.org/jeps/&lt;number&gt;</code>). Every few versions there is an <strong>LTS</strong> (Long-Term Support): JDK vendors promise to keep patching that version for longer than the regular ones. The exact duration is decided by each vendor (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…), so this course writes no number of years — when you need it, look at the page of the vendor you use.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Java 8 — LTS, Mar 2014</div><div class="lz-nsub">Lambdas, Streams. Many textbooks and older projects are still here.</div></div></div>
<div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Java 11 — LTS, Sep 2018</div><div class="lz-nsub">Single-file launch <code>java File.java</code> (JEP 330), HTTP Client (JEP 321), Java EE and CORBA removed from the JDK (JEP 320).</div></div></div>
<div class="lz-node"><span class="lz-badge">17</span><div class="lz-nbody"><div class="lz-ntitle">Java 17 — LTS, Sep 2021</div><div class="lz-nsub">Sealed classes (JEP 409); records final in 16 (JEP 395); strong encapsulation of JDK internals (JEP 403).</div></div></div>
<div class="lz-node"><span class="lz-badge">21</span><div class="lz-nbody"><div class="lz-ntitle">Java 21 — LTS, GA 19 Sep 2023</div><div class="lz-nsub">Virtual threads (JEP 444), pattern matching for switch (JEP 441), Sequenced Collections (JEP 431), generational ZGC (JEP 439). The demos in this course run on this version.</div></div></div>
<div class="lz-node"><span class="lz-badge">25</span><div class="lz-nbody"><div class="lz-ntitle">Java 25 — LTS, GA 16 Sep 2025</div><div class="lz-nsub">Scoped Values final (JEP 506), Compact Source Files (JEP 512), Compact Object Headers as a product feature (JEP 519 — the flag is still required).</div></div></div>
<div class="lz-node"><span class="lz-badge">26 · 27</span><div class="lz-nbody"><div class="lz-ntitle">Non-LTS: 26 (17 Mar 2026) and 27 (15 Sep 2026)</div><div class="lz-nsub">27 is the newest version at the time of writing (30 Nov 2026). Structured concurrency is still a preview feature up to JDK 27.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "LTS" does not mean faster or less buggy.</strong> LTS only says how long the version is <em>patched</em>. Versions 21 and 24 are both complete Java; version 24 simply is not promised long patching by vendors. If an interviewer asks "why does your company pick 17 or 21 instead of the newest?", the right answer is about <strong>the support cycle and how ready libraries and frameworks are</strong>, not "LTS is more stable".</p></div>

<h3>How this course differs from what you already have</h3>
<table>
<thead><tr><th>What you have / hear about</th><th>What it teaches</th><th>What this course adds</th></tr></thead>
<tbody>
<tr><td>PRO192 (Java OOP)</td><td>The language: classes, inheritance, interfaces, exceptions, basic collections.</td><td>What happens underneath: bytecode, class loading, memory areas, GC, <code>HashMap</code> read from source, real multithreading.</td></tr>
<tr><td>The "modern Java" chapter in Spring Boot</td><td>Enough Java (records, streams, threads, virtual threads, GC) to write a Spring Boot service.</td><td>Mechanisms, so you can answer "why"; reading the source of <code>ConcurrentHashMap</code> and <code>ThreadPoolExecutor</code>; writing the mini DI/proxy that Spring relies on.</td></tr>
<tr><td>Kotlin</td><td>Another language that also compiles to bytecode and runs on the JVM, and can call Java libraries.</td><td>Everything about the JVM, GC, threads and collections you learn here applies unchanged to Kotlin.</td></tr>
<tr><td>C# / .NET</td><td>The same idea: compile to an intermediate code, run by a runtime with a JIT and a GC.</td><td>Concepts transfer; names and details differ. A Java interview only asks Java details.</td></tr>
<tr><td>Node.js</td><td>V8 runs JavaScript, one main thread runs your code, an event loop gathers the waiting work.</td><td>Java runs many threads at once on one heap: you learn the memory model, locks and thread pools — things you have barely had to touch in Node.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — mistaking "Java Core" for "basic Java".</strong> "Core" here means the <em>core</em> (language + standard library + JVM), not "easy". Some students pass PRO192 and then meet "how does <code>HashMap</code> handle collisions, and when does it treeify?" and stall, because the subject only asked you to <em>use</em> <code>HashMap</code>. The two levels are a whole course apart — this course.</p></div>

<h3>What you need before you start</h3>
<p>This course does not need Spring. It needs three foundations you have already studied, each for one job:</p>
<ul>
<li><strong>PRO192</strong> (<a href="/courses/object-oriented-programming">Java OOP</a>): you can write classes, interfaces and inheritance, catch exceptions and use <code>ArrayList</code>/<code>HashMap</code> without looking them up.</li>
<li><strong>LAB211</strong> (<a href="/courses/oop-with-java-lab">Java lab</a>): you have written a multi-class program of 500+ lines, read and written files, validated input. This course reuses that habit for CTCache.</li>
<li><strong>CSD201</strong> (<a href="/courses/data-structures-and-algorithms">data structures and algorithms</a>): you know what Big-O, hash tables, trees and heaps are — so chapter 3 can read <code>HashMap</code>, <code>TreeMap</code> and <code>PriorityQueue</code> without surprise.</li>
</ul>
<p>To refresh each foundation quickly: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-bat-dau-tai-day">PRO192 — Start here</a>, <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-gioi-thieu">LAB211 — introduction</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-gioi-thieu">CSD201 — introduction</a>. If you ever hear "Java is like Python, just write it and it runs", this course corrects that: running is the first step, knowing why it runs correctly is the interview step.</p>

<h3>What interviews at 1–4 years really test</h3>
<p>A Java Core round is rarely a list of definitions. The interviewer follows a ladder: ask one question, listen, then ask "why" until you run out. The score is the <strong>depth at which you stop</strong>, not the first answer.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Fresher / intern</span><span class="lz-v">Know what it is and use it correctly: <code>==</code> versus <code>equals</code>, <code>String</code> immutability, exceptions, basic collections. In the author&#39;s interview experience, the first follow-up is already where many candidates stall.</span></div>
<div class="lz-layer"><span class="lz-k">1–2 years</span><span class="lz-v">Know <em>why</em>: <code>HashMap</code> internals, <code>ConcurrentHashMap</code>, generics and erasure, lazy streams, <code>synchronized</code> versus <code>volatile</code>, <code>ExecutorService</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3–4 years</span><span class="lz-v">Know how to <em>measure and diagnose</em>: happens-before, configuring and sizing thread pools, choosing a GC and reading its log, telling a production incident and how you found it, upgrading Java, design trade-offs.</span></div>
</div>
<p>To see what the "why ladder" looks like, run five classic trap questions. Do not look at the answers: <strong>predict each line first</strong>, write it down, then run.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

class BayPhongVan {
    static final class Khoa {
        int id;
        Khoa(int id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof Khoa k &amp;&amp; k.id == id; }
        @Override public int hashCode() { return Integer.hashCode(id); }
    }
    public static void main(String[] args) {
        Integer a1 = 127, b1 = 127, a2 = 128, b2 = 128;
        System.out.println("Cau 1: 127 == 127  -&gt; " + (a1 == b1));
        System.out.println("Cau 1: 128 == 128  -&gt; " + (a2 == b2));
        System.out.println("Cau 2: 0.1 + 0.2   -&gt; " + (0.1 + 0.2));
        System.out.println("Cau 3: 2.0 equals 2.00  -&gt; " + new BigDecimal("2.0").equals(new BigDecimal("2.00")));
        System.out.println("Cau 3: 2.0 compareTo 2.00 -&gt; " + new BigDecimal("2.0").compareTo(new BigDecimal("2.00")));
        Map&lt;Khoa, String&gt; m = new HashMap&lt;&gt;();
        Khoa k = new Khoa(1);
        m.put(k, "sinh vien A");
        k.id = 2;
        System.out.println("Cau 4: sau khi doi id, get(k)        -&gt; " + m.get(k));
        System.out.println("Cau 4: nhung map van co so phan tu   -&gt; " + m.size());
        String s1 = "java", s2 = "ja" + "va", s3 = new String("java");
        System.out.println("Cau 5: s1 == s2 (hang so)   -&gt; " + (s1 == s2));
        System.out.println("Cau 5: s1 == s3 (new)       -&gt; " + (s1 == s3));
        System.out.println("Cau 5: s1.equals(s3)        -&gt; " + s1.equals(s3));
    }
}</code></pre>
<pre><code class="language-bash">java 03-bay-phong-van.java</code></pre>
<div class="out">Cau 1: 127 == 127  -&gt; true
Cau 1: 128 == 128  -&gt; false
Cau 2: 0.1 + 0.2   -&gt; 0.30000000000000004
Cau 3: 2.0 equals 2.00  -&gt; false
Cau 3: 2.0 compareTo 2.00 -&gt; 0
Cau 4: sau khi doi id, get(k)        -&gt; null
Cau 4: nhung map van co so phan tu   -&gt; 1
Cau 5: s1 == s2 (hang so)   -&gt; true
Cau 5: s1 == s3 (new)       -&gt; false
Cau 5: s1.equals(s3)        -&gt; true</div>
<p>Each line is a door to a chapter:</p>
<p><strong>Question 1</strong> — <code>127 == 127</code> is <code>true</code> but <code>128 == 128</code> is <code>false</code>: lesson 2.1 (the <code>Integer</code> cache). The JDK contains exactly this code (<code>Integer.java</code>, method <code>valueOf</code>):</p>
<pre><code class="language-java">    @IntrinsicCandidate
    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }</code></pre>
<p>A number inside the cache range (by default −128 to 127) returns the one pre-built object, so <code>==</code> (reference comparison) gives <code>true</code>. Outside the range, <code>new Integer(i)</code> creates a new object each time, so <code>==</code> gives <code>false</code>. This is a deliberate design (the "flyweight" pattern, sharing small objects), not a bug.</p>
<p><strong>Questions 2 and 3</strong> — <code>0.1 + 0.2</code> is not <code>0.3</code>, and <code>BigDecimal("2.0").equals("2.00")</code> is <code>false</code> while <code>compareTo</code> gives 0: lesson 2.1 (IEEE 754 floating point and rounding money).</p>
<p><strong>Question 4</strong> — a key changed after <code>put</code>: lessons 2.3 and 3.2. Everyday picture: a <code>HashMap</code> is a row of numbered lockers. You store your things in locker 1, then change your own ID number to 2; when you later look in locker 2 there is nothing — yet your things are still in locker 1 (<code>size</code> is still 1). Data "vanishes" with no error thrown. This is the hardest kind of production bug to catch.</p>
<p><strong>Question 5</strong> — <code>==</code> on strings: lesson 2.2 (the string pool).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">put(k, "A")</span><span class="lz-d">Compute k's hash while k.id = 1, pick locker 1, store "A".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">k.id = 2</span><span class="lz-d">The object k is still k, but its hash is now different.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">get(k)</span><span class="lz-d">Recompute the hash, look in another locker — not found.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">null, size = 1</span><span class="lz-d">The old entry still occupies the old locker: a memory leak with no error.</span></div>
</div>
<p>Inside JDK 21, the "locker-numbering machine" is the <code>hash</code> function in <code>HashMap.java</code> — you will dissect it in lesson 3.2:</p>
<pre><code class="language-java">    static final int hash(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
    }</code></pre>
<p>It takes the key's <code>hashCode()</code> and mixes the high 16 bits into the low 16 bits. The <code>hashCode()</code> number is what picks the locker (bucket); the XOR <code>^ (h &gt;&gt;&gt; 16)</code> only mixes the high bits down into the low bits so keys spread more evenly over the lockers — details in lesson 3.2. A <code>null</code> key always goes to locker 0. The starting constants in the same file: <code>DEFAULT_INITIAL_CAPACITY = 1 &lt;&lt; 4</code> (16 lockers) and <code>DEFAULT_LOAD_FACTOR = 0.75f</code>. Do not try to understand it all now — just know that you <strong>will read this exact real code, not trust a blog</strong>.</p>
<div class="callout ok"><p>Similar questions for internships already exist in the lesson <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Java, OOP and Spring Boot questions</a> (the interview course). In this course, chapter 13 is a bank of 75 questions at three levels (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">fresher</a>, 1–2 years, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">3–4 years</a>) with model answers and "why" follow-ups — but you can only answer them if you understand the mechanisms in chapters 1–12.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — memorising answers.</strong> A real interviewer asks the second and third question exactly where the memorised script has nothing. If you memorise "<code>HashMap</code> treeifies when a bucket has 8 nodes" without knowing why the table must also have 64 slots first, you collapse at the second question. This course defends against that trap: every claim comes with code you can run or a piece of JDK source.</p></div>

<h3>What you can do afterwards — and which jobs it points to</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read bytecode and JDK source</div><div class="lz-nsub"><code>javap</code>, reading <code>HashMap.java</code>, looking up the JLS/JVMS/JEPs instead of trusting blogs (chapters 0–1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Choose and use the right collection</div><div class="lz-nsub">Know what <code>ArrayList</code>, <code>HashMap</code>, <code>ConcurrentHashMap</code> do when you call <code>add</code>, <code>put</code>, <code>resize</code> (chapters 2–3).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Understand how frameworks work</div><div class="lz-nsub">Generics, reflection (a program inspecting its own classes at run time), annotations, proxies (stand-in objects that intercept calls) — what Spring, Jackson and JUnit rely on (chapters 4–6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Write correct multithreaded code</div><div class="lz-nsub">happens-before (the rule for when one thread&#39;s write is guaranteed visible to another), locks, CAS (compare-and-swap: update only if the value is still what you read), thread pools, <code>CompletableFuture</code>, virtual threads (chapters 8–10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Debug production incidents with built-in tools</div><div class="lz-nsub">CPU at 100%, a hung service, <code>OutOfMemoryError</code>: <code>jstack</code>, JFR, heap dumps (chapter 12).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Upgrade Java and tell your project</div><div class="lz-nsub">Java 8 to 17/21/25; answer a 3–4-year Java Core round and tell CTCache as an interview story (chapters 7, 13).</div></div></div>
</div>
<p><strong>Jobs tied to this course</strong> (qualitative, no numbers): <em>Java backend developer</em> (in the author&#39;s experience, Java internship postings at outsourcing companies are a common way in), <em>Spring developer</em> (Java Core is mandatory ground, because Spring uses reflection and proxies everywhere), and further out <em>platform / performance engineer</em> — the person who tunes the JVM, picks the GC and reads JFR for a whole group of services. This course does not promise you become the third after a few weeks; it gives you the base to go that way.</p>
<div class="callout ok"><p><strong>Check it yourself (5 minutes):</strong> open 3 real Java backend job postings (TopCV, ITviec or LinkedIn), copy their requirement lines and underline every skill that matches a chapter of this course (for example "multithreading" → chapters 8–10, "JVM tuning" → chapter 12). The skills you cannot match are what to ask about in the interview or study next.</p></div>
<p>"Debugging production" sounds far away, but the toolbox is already inside the JDK you just installed. List the JDK <code>bin</code> folder on the authoring machine:</p>
<div class="out">$ ls $JAVA_HOME/bin
jar jarsigner java javac javadoc javap jcmd jconsole jdb jdeprscan jdeps jfr jhsdb jimage jinfo jlink jmap jmod jpackage jps jrunscript jshell jstack jstat jstatd jwebserver keytool rmiregistry serialver </div>
<p>You will use <code>javap</code> (view bytecode), <code>jcmd</code> (send commands to a running JVM), <code>jstack</code> (snapshot every thread), <code>jfr</code> (read a Flight Recorder file), <code>jmap</code>, <code>jstat</code>, <code>jshell</code>, <code>jdeps</code>, <code>jlink</code> — none needs an extra install. Try it now: the program below calls <code>jcmd</code> on its own process:</p>
<pre><code class="language-java">import java.io.*;
import java.util.*;

/** Chuong trinh tu goi jcmd len chinh no (khong tien trinh nen nao con lai). */
class JcmdTuXem {
    static void chay(String... lenh) throws Exception {
        Process p = new ProcessBuilder(lenh).redirectErrorStream(true).start();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            String l; int n = 0;
            while ((l = r.readLine()) != null &amp;&amp; n++ &lt; 6) System.out.println("  " + l);
        }
        p.waitFor();
    }
    public static void main(String[] a) throws Exception {
        String pid = String.valueOf(ProcessHandle.current().pid());
        System.out.println("$ jcmd &lt;pid&gt; VM.version");
        chay("jcmd", pid, "VM.version");
        System.out.println("$ jcmd &lt;pid&gt; VM.flags");
        chay("jcmd", pid, "VM.flags");
        System.out.println("$ jcmd &lt;pid&gt; Thread.print  (dong dau)");
        chay("jcmd", pid, "Thread.print");
    }
}</code></pre>
<div class="out">$ jcmd &lt;pid&gt; VM.version
  96665:
  OpenJDK 64-Bit Server VM version 21.0.9
  JDK 21.0.9
…</div>
<p>The line <code>96665:</code> is the process ID (PID) of the real run — your machine prints another number. A real production incident works exactly like this, except you type <code>jcmd &lt;pid&gt; Thread.print</code> in a terminal against a running service without stopping it. Lesson 12.3 teaches how to read the result when CPU hits 100% or a service hangs; lesson 12.2 teaches recording with Flight Recorder.</p>
<p>Compared with Node.js: you are used to <code>node --inspect</code> or <code>console.log</code> on your VPS. Java ships a whole diagnostic toolbox with the JDK that attaches to a process that is <em>already running</em>, with no restart under special flags — a big advantage when a bug only shows up in production.</p>

<h3>Large real systems that run on the JVM</h3>
<p>You are not learning Java "for fun": much of the infrastructure other services rely on is JVM programs. The table below records only what each project's official page <em>states directly</em> (read on 30 Nov 2026); what the page does not say, we do not claim.</p>
<table>
<thead><tr><th>System</th><th>What it is</th><th>What the official page says about Java</th></tr></thead>
<tbody>
<tr><td><a href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">Apache Kafka</a></td><td>An event-streaming platform (a distributed log queue).</td><td>The quickstart page says the environment must have Java 17 or later.</td></tr>
<tr><td><a href="https://spark.apache.org/docs/latest/" target="_blank" rel="noopener">Apache Spark</a></td><td>A large-scale data-processing engine.</td><td>The documentation says Spark runs on Java 17/21/25 (alongside Scala, Python, R).</td></tr>
<tr><td><a href="https://lucene.apache.org/" target="_blank" rel="noopener">Apache Lucene</a></td><td>A search and indexing library.</td><td>The home page describes "Lucene Core is a Java library".</td></tr>
<tr><td><a href="https://tomcat.apache.org/" target="_blank" rel="noopener">Apache Tomcat</a></td><td>A server that runs Java web applications (Servlet / Jakarta EE).</td><td>The home page says version 10 and later implement Jakarta EE specifications. (Outside the page: Spring Boot web uses embedded Tomcat by default.)</td></tr>
</tbody>
</table>
<p><strong>Why do such projects choose the JVM?</strong> Four things come with it: a garbage collector (memory is reclaimed automatically, so a server can run for months), real multithreading on many cores under a defined memory model, a huge ecosystem of libraries, and diagnostic tools shipped with the JDK. This is exactly why this course has chapters on the GC and memory (chapter 1), on threads (chapters 8–10) and on diagnostics (chapter 12). The table does not say which companies hire for these systems, so we do not claim that.</p>
<p>Cassandra, Elasticsearch and Hadoop are also often described as Java programs; their home pages describe function more than language, so this course makes no detailed claim — you can check by opening the project's README on GitHub. What to remember: <strong>when something like Kafka or Tomcat is slow or eats memory, you diagnose it with the very JVM tools above</strong>.</p>
<p>🕵️ <strong>A real incident on the JVM:</strong> <strong>Log4Shell</strong> (CVE-2021-44228, disclosed December 2021). The logging library Log4j 2 — present in a huge number of Java projects — performed JNDI lookups inside the <em>string being logged</em>; an attacker only had to make one log line contain a special string (for example through a logged HTTP header) to make the server load and run remote code. Lessons for you: user data must never become a "command"; your dependencies are your code, so keep them updated; and knowing <em>which library at which version you actually run</em> is a real Java Core skill (touched on in chapter 7). Sources: <a href="https://nvd.nist.gov/vuln/detail/CVE-2021-44228" target="_blank" rel="noopener">NVD — CVE-2021-44228</a> and the <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">Log4j security page</a>.</p>

<h3>The map: what to study alongside, before and after</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">PRO192 · LAB211 · CSD201</span><span class="lz-d">The language, large multi-class projects, data structures.</span></div>
<div class="lz-step"><span class="lz-k">This course</span><span class="lz-t">Java Core in depth</span><span class="lz-d">JVM, collections, concurrency, diagnostics, interviews, CTCache.</span></div>
<div class="lz-step"><span class="lz-k">Alongside</span><span class="lz-t">Spring Boot · OS for developers</span><span class="lz-d">Spring is built on this core; the OS course explains threads, synchronization and memory one level below.</span></div>
<div class="lz-step"><span class="lz-k">After / parallel</span><span class="lz-t">DSA interviews · Interview prep</span><span class="lz-d">The coding round and the behavioural round; the full Java backend interview roadmap.</span></div>
</div>
<ul>
<li><a href="/courses/spring-boot">Spring Boot</a> — you are studying it in parallel. Its "modern Java" chapter is the <em>usable</em> version; this course is the <em>explainable</em> version. Chapter 4 (reflection, annotations, proxies) helps you see why <code>@Transactional</code> works.</li>
<li><a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> — if you ask "what is a thread really, at machine level", read <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-1-luong">Threads: what is shared and what is not</a>; chapter 8 here builds directly on it.</li>
<li><a href="/courses/dsa-interview">DSA for interviews</a> and <a href="/courses/interview-prep">IT interview prep</a> — the coding and behavioural rounds live there; this course handles the Java Core round.</li>
<li><a href="/roadmap/phong-van-java-backend">Java backend interview roadmap</a> — the overall map for your goal; this course is one branch of it.</li>
</ul>
<p>Next lesson: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> — the detailed map of "where you studied it, where this course goes deeper", installing the JDK, <code>jshell</code>, the weekly rhythm; then <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">0.1</a> teaches how to look up the JDK source yourself.</p>

<h3>The running project: CTCache</h3>
<p><strong>CTCache</strong> is a key-value cache server written in plain Java (no Spring, no external libraries): a client sends commands such as <code>SET ten Cuong</code>, <code>GET ten</code>, <code>DEL ten</code>; the server keeps data in memory, expires entries automatically and persists records to disk. If you know <a href="/courses/redis">Redis</a>, CTCache is a small version of that idea — but the goal is not to replace Redis; it is to <strong>force you to use all kinds of Java Core inside a real product</strong> and to have measurements to tell in interviews. The first version is under 30 lines, with no network, no threads and no expiry:</p>
<pre><code class="language-java">import java.util.*;

/** CTCache v0: chua co mang, chua co luong. Chi doc lenh dang chu va tra loi dang chu. */
class CTCacheV0 {
    private final Map&lt;String, String&gt; kho = new HashMap&lt;&gt;();

    String chay(String dong) {
        String[] p = dong.trim().split("&#92;&#92;s+", 3);
        switch (p[0].toUpperCase()) {
            case "SET": kho.put(p[1], p[2]); return "OK";
            case "GET": { String v = kho.get(p[1]); return v == null ? "(nil)" : v; }
            case "DEL": return kho.remove(p[1]) == null ? "0" : "1";
            case "SIZE": return String.valueOf(kho.size());
            default: return "ERR lenh la: " + p[0];
        }
    }
    public static void main(String[] a) {
        CTCacheV0 c = new CTCacheV0();
        for (String l : List.of("SET ten Cuong", "GET ten", "GET khong-co", "SET lop SE1801", "SIZE", "DEL ten", "DEL ten", "SIZE", "PING")) {
            System.out.println("&gt; " + l);
            System.out.println(c.chay(l));
        }
    }
}</code></pre>
<pre><code class="language-bash">java 04-ctcache-v0.java</code></pre>
<div class="out">&gt; SET ten Cuong
OK
&gt; GET ten
Cuong
&gt; GET khong-co
(nil)
&gt; SET lop SE1801
OK
&gt; SIZE
2
&gt; DEL ten
1
&gt; DEL ten
0
&gt; SIZE
1
&gt; PING
ERR lenh la: PING</div>
<p>This version has <strong>many deliberate flaws</strong>: it uses a plain <code>HashMap</code> so two clients writing at once can corrupt it (chapters 3–4 and 8), it has no expiry (chapters 9–10), it does not take commands over a network (chapter 5), a bad command such as <code>SET</code> without a value throws a raw exception (lesson 5.1), and you do not yet know how many bytes one entry costs (chapter 1). Every chapter ends with a <strong>🛠 Project milestone</strong> that fixes exactly that part:</p>
<table>
<thead><tr><th>Chapter</th><th>🛠 CTCache project milestone</th></tr></thead>
<tbody>
<tr><td>1</td><td>Measure how many bytes one entry costs in memory.</td></tr>
<tr><td>2</td><td>Immutable key/value types, correct <code>equals</code>/<code>hashCode</code>.</td></tr>
<tr><td>3</td><td>Your own hash table + LRU (evict the least recently used).</td></tr>
<tr><td>4</td><td>Commands declared with annotations, invoked by reflection.</td></tr>
<tr><td>5</td><td>TCP protocol + NIO Selector + saving to disk.</td></tr>
<tr><td>6</td><td>Statistics with streams.</td></tr>
<tr><td>7</td><td>Module packaging, runs on JDK 21 and 25.</td></tr>
<tr><td>8–10</td><td>Safe concurrency, TTL (expiry), virtual threads.</td></tr>
<tr><td>11</td><td>Apply design patterns in the right places.</td></tr>
<tr><td>12</td><td>Load measurement and diagnosis with JFR.</td></tr>
<tr><td>13</td><td>Tell the project as an interview story.</td></tr>
<tr><td>14</td><td>Defend it in front of a "committee".</td></tr>
</tbody>
</table>
<p><strong>Choose your capstone topic.</strong> You are not forced to build the original CTCache — any topic works as long as it can use the milestones above. Suggestions:</p>
<table>
<thead><tr><th>Topic</th><th>What it is</th><th>Chapters used most</th></tr></thead>
<tbody>
<tr><td>CTCache (original)</td><td>A key-value cache server with LRU + TTL.</td><td>3, 5, 8–10</td></tr>
<tr><td>Durable job queue</td><td>Accept jobs over TCP, save to disk, run with a pool, retry on failure.</td><td>5, 9, 10</td></tr>
<tr><td>Rate limiter</td><td>A service that answers "may this request pass" (token bucket), thread-safe.</td><td>8, 9, 12</td></tr>
<tr><td>Chat server</td><td>Many clients connect, messages are broadcast to a room; compare Selector and virtual threads.</td><td>5, 10</td></tr>
<tr><td>Log analysis tool</td><td>Read a log file (for example the nginx log of your own VPS), compute statistics with streams, print a report.</td><td>5, 6, 12</td></tr>
<tr><td>Your own</td><td>Your idea — send a description and the system checks whether it covers the chapter milestones.</td><td>depends on topic</td></tr>
</tbody>
</table>
<div class="callout ok"><p>You already run a Node.js VPS with real nginx logs — the "log analysis tool" topic gives you real data from chapter 1, an advantage many students do not have.</p></div>
<p><strong>Register your capstone topic below.</strong> Do not worry about choosing wrong: you can change the topic at chapter 3, once you understand more.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>The Java version is a team decision</strong>, not a taste: quite a few older projects are still on Java 8 or 11, and upgrading is its own project with a plan and tests (lesson 7.3). Knowing the 8 → 17 → 21 differences lets you read both old and new code.</li>
<li><strong>Java code review</strong> usually inspects three things this course teaches: are keys/values in a <code>HashMap</code> immutable, is multithreaded code safely published, are resources closed.</li>
<li><strong>Production observation</strong>: operations teams often keep <code>-Xlog:gc</code> or Flight Recorder on continuously; during an incident, the on-call person takes <code>jstack</code> several times a few seconds apart before restarting (a restart destroys the evidence).</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 · (Fresher) "Why do we say Java compiles once and runs anywhere? What is bytecode?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>javac</code> translates <code>.java</code> into bytecode (an intermediate code in the <code>.class</code> file), and each operating system has a JVM that can read that bytecode. I compiled one file into class versions 52 and 65 with <code>--release</code> and ran both on JVM 21.</li>
<li><em>"Why" follow-up:</em> "Does bytecode compiled by JDK 21 run on JVM 8?" — No: the JVM checks the version number in the class file and refuses it if higher than it supports; a newer JVM reads older classes. That is for default compilation (class version 65). If you compile with <code>javac --release 8</code>, the class runs on JVM 8 and the <code>UnsupportedClassVersionError</code> disappears — but any API newer than Java 8 is blocked at compile time.</li>
<li><em>Common mistake:</em> saying "Java compiles straight to machine code" — wrong: <code>javac</code> does not produce machine code; machine code is produced by the JIT while the program runs (lesson 1.5), or by a separate AOT tool such as GraalVM <code>native-image</code>.</li>
</ul>
<p><strong>2 · (1–2 years) "How does <code>java Foo.java</code> differ from <code>javac Foo.java</code> then <code>java Foo</code>?"</strong></p>
<ul>
<li><em>Model answer:</em> since Java 11 (JEP 330), <code>java Foo.java</code> compiles the file in memory and runs it at once, leaving no <code>.class</code> file; handy for experiments and demos, not for products.</li>
<li><em>Follow-up:</em> "Its limit?" — a single source file; running several files arrives in JDK 22 (JEP 458).</li>
<li><em>Common mistake:</em> thinking it is a "Java interpreter" — it still compiles to bytecode, just kept in memory.</li>
</ul>
<p><strong>3 · (1–2 years) "What is LTS? Why not run the newest version?"</strong></p>
<ul>
<li><em>Model answer:</em> LTS is a version the vendor promises to patch for longer; a company picks LTS to upgrade less often while still receiving security patches, and to give frameworks and libraries time to support it.</li>
<li><em>Follow-up:</em> "Who decides the support duration?" — each vendor (Oracle, Temurin, Corretto…) publishes its own; do not quote a number before looking it up.</li>
<li><em>Common mistake:</em> "LTS is faster / more stable" — LTS is about support, not performance.</li>
</ul>
<p><strong>4 · (3–4 years) "A Java service is slow in production — what do you do in the first 10 minutes, when you may not install anything?"</strong></p>
<ul>
<li><em>Model answer:</em> use the tools already in the JDK: <code>jcmd &lt;pid&gt; Thread.print</code> (or <code>jstack</code>) to snapshot threads, <code>jcmd &lt;pid&gt; GC.heap_info</code> for a cheap look at heap usage, start JFR with <code>jcmd &lt;pid&gt; JFR.start</code> (low overhead), and look at the GC log. Only then, if you need to know which objects use memory, run <code>jcmd &lt;pid&gt; GC.class_histogram</code> — but by default it triggers a full GC (stop-the-world), which makes an already slow service slower: run it only when that is acceptable, or add <code>-all</code> to skip the GC (it then also counts unreachable objects). Do not restart before you have evidence.</li>
<li><em>"Why" follow-up:</em> "Why take several thread dumps apart in time?" — one snapshot shows a single moment; seeing the same thread stuck in the same place across several snapshots is what supports a conclusion (lesson 12.3).</li>
<li><em>Common mistake:</em> answering "increase the heap" or "add servers" before measuring — treating the symptom, not finding the cause.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Type in <code>01-phien-ban.java</code> and run <code>java 01-phien-ban.java</code>. Write down the <code>feature</code> and <code>classfile</code> lines of your machine.</li>
<li>Copy <code>02-xin-chao.java</code> to <code>XinChao.java</code>; run <code>javac --release 21 -d build21 XinChao.java</code> and <code>javac --release 8 -d build8 XinChao.java</code>; then <code>javap -v -cp build21 XinChao | grep "major version"</code> (and again with <code>build8</code>).</li>
<li>Run <code>javap -c -p -cp build21 XinChao</code> and point at the <code>invokedynamic</code> line; explain in one sentence why this line is in <code>main</code>.</li>
<li>Run <code>03-bay-phong-van.java</code> after <strong>writing your prediction first</strong> for all 10 lines; mark every wrong guess and note the related chapter.</li>
<li>Run <code>04-ctcache-v0.java</code>, then add an <code>INCR</code> command (increase a number stored as a string). Hints: if the key does not exist, treat the value as 0; if the stored text is not a number, catch <code>NumberFormatException</code> and reply <code>ERR value is not an integer</code> instead of letting it escape. Submit your capstone topic in the registration box.</li>
</ol><p><strong>Done when:</strong> you have both lines <code>major version: 65</code> and <code>major version: 52</code> on screen, see exactly one <code>invokedynamic</code> line in <code>javap</code>, predicted at least 7 of 10 lines of the trap file correctly, and your capstone topic name is in the registration box.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JVM — Java Virtual Machine</span><span class="v">The program that reads and runs bytecode (and the JDK that ships it): class loading, JIT, GC, thread management.</span></div>
<div class="kv"><span class="k">Bytecode (intermediate code)</span><span class="v">The instructions in a <code>.class</code> file, produced by <code>javac</code>; not machine code.</span></div>
<div class="kv"><span class="k">JIT — Just-In-Time compiler</span><span class="v">Compiles frequently run code to machine code while the program runs. Chapter 1.</span></div>
<div class="kv"><span class="k">GC — Garbage Collection</span><span class="v">Automatically removes objects nobody uses any more from the heap. Chapter 1.</span></div>
<div class="kv"><span class="k">Heap</span><span class="v">The memory area where objects live; all threads of a program see the same heap. Chapter 1.</span></div>
<div class="kv"><span class="k">Race (race condition)</span><span class="v">A bug where the result depends on which thread happens to run first, because threads share data without coordination. Chapter 8.</span></div>
<div class="kv"><span class="k">happens-before</span><span class="v">The Java memory-model rule that says when one thread&#39;s write is guaranteed to be visible to another thread. Chapter 8.</span></div>
<div class="kv"><span class="k">Treeify</span><span class="v"><code>HashMap</code> turns a long bucket chain into a balanced tree to keep lookups fast. Lesson 3.2.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Java = language + JVM + standard library; <code>javac</code> compiles to bytecode (Java 8 is class 52, Java 21 is 65) and a newer JVM runs older bytecode.</li>
<li>The 6-month rhythm started with JDK 10 (Mar 2018); the recent LTS versions are 8, 11, 17, 21 and 25 — LTS is about support time, not speed.</li>
<li>This course differs from PRO192 and Spring Boot's modern-Java chapter by explaining the mechanisms with JDK source code and experiments that really ran.</li>
<li>Interviews at 1–4 years follow a ladder: know what → know why → know how to measure and diagnose; the score is the depth at which you stop.</li>
<li>Kafka, Spark, Lucene and Tomcat are JVM programs (per their official pages); the diagnostic tools shipped with the JDK work on them and on your own services.</li>
<li>The running project is CTCache with one 🛠 project milestone per chapter — register your capstone topic.</li>
</ul>

<h3>📚 Full documentation</h3>
<p>These are the places you will open again and again during the course. Reference books are named only (no link): <em>Java Concurrency in Practice</em> (Goetz et al.) for concurrency, <em>Effective Java</em> (Bloch) for good Java habits.</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS — The Java Language Specification (SE 21)</span><span class="lc-sub">The official rules of the language: types, expressions, the memory model in chapter 17.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS — The Java Virtual Machine Specification (SE 21)</span><span class="lc-sub">The class-file format, the bytecode instruction set, the run-time data areas.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21</span><span class="lc-sub">The official API documentation of every standard library class.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — JDK 21</span><span class="lc-sub">The JEP list of version 21; from this page go to each JEP (for example JEP 444, virtual threads).</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — Learn Java</span><span class="lc-sub">Oracle's official guides for developers, from basics to advanced.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Java Core chuyên sâu</span>
<h2>"Java Core chuyên sâu" là biết chuyện gì xảy ra bên dưới dòng code của bạn — và phỏng vấn 1–4 năm kiểm tra đúng điều đó</h2>
<p class="lead">Bạn đã viết được Java ở PRO192 và LAB211. Phỏng vấn Java backend sẽ không dừng ở "viết được": họ hỏi vì sao <code>128 == 128</code> ra <code>false</code>, vì sao <code>HashMap</code> mất khoá, vì sao pool luồng treo. Bài này cho bạn bức tranh cả khoá trong khoảng 30 phút: Java là gì và từ đâu ra, khoá này khác các bài Java đã có ở chỗ nào, học xong làm được gì, những hệ thống lớn nào chạy trên JVM, và dự án CTCache bạn sẽ làm xuyên suốt.</p>

<h3>Java là gì — ba thứ đi cùng nhau</h3>
<p>Khi nói "Java", người ta gộp ba thứ khác nhau. Liên tưởng đời thường: <strong>công thức nấu ăn</strong> (ngôn ngữ Java: bạn viết <code>.java</code>), <strong>cái bếp biết đọc công thức đã dịch sẵn</strong> (JVM — máy ảo Java, Java Virtual Machine) và <strong>bộ dụng cụ chuẩn trong bếp</strong> (thư viện chuẩn: <code>String</code>, <code>ArrayList</code>, <code>HashMap</code>, <code>Thread</code>…). Cùng một bếp JVM, người ta còn nấu bằng ngôn ngữ khác (Kotlin chẳng hạn) — vì bếp chỉ đọc "công thức đã dịch" chứ không quan tâm bạn viết bằng chữ gì.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã nguồn <code>.java</code></span><span class="lz-v">Thứ bạn gõ. Con người đọc được.</span></div>
<div class="lz-layer"><span class="lz-k"><code>javac</code> (trình biên dịch)</span><span class="lz-v">Dịch ra bytecode (mã trung gian) — không phải mã máy của CPU nào cả.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp <code>.class</code> (bytecode)</span><span class="lz-v">Có số phiên bản ghi sẵn trong tệp: Java 8 là 52, Java 21 là 65 (xem demo bên dưới).</span></div>
<div class="lz-layer"><span class="lz-k">JVM (máy ảo)</span><span class="lz-v">Nạp lớp, thông dịch rồi biên dịch nóng (JIT) phần chạy nhiều, thu gom rác (GC), quản lý luồng.</span></div>
<div class="lz-layer"><span class="lz-k">Hệ điều hành + CPU</span><span class="lz-v">Mỗi hệ điều hành có một JVM riêng; bytecode thì giống nhau — đó là ý nghĩa của "viết một lần, chạy nhiều nơi".</span></div>
</div>
<p><strong>JDK</strong> (Java Development Kit — bộ công cụ phát triển) là gói bạn cài: có JVM, thư viện chuẩn, <code>javac</code> và cả bộ công cụ chẩn đoán (<code>jcmd</code>, <code>jstack</code>, <code>javap</code>, <code>jfr</code>…). Ở phần sau bạn sẽ thấy cả danh sách ngay trên máy mình. Đây cũng là lý do khoá này nằm ở "Java Core chuyên sâu": <em>Core</em> là lõi — ngôn ngữ cộng thư viện chuẩn cộng JVM — chưa có Spring, chưa có framework nào. Mọi framework đều đứng trên lõi này.</p>

<h3>Chạy thử từng bước 1 — nhìn thấy JVM trên máy bạn</h3>
<p>Cần một máy có JDK 21 (<code>java -version</code> ra 21.x). Từ JDK 11, lệnh <code>java Tên.java</code> chạy thẳng một tệp mã nguồn, không cần gõ <code>javac</code> trước (JEP 330). Tạo tệp, gõ lại, chạy:</p>
<pre><code class="language-java">class PhienBan {
    public static void main(String[] a) {
        Runtime.Version v = Runtime.version();
        System.out.println("feature   = " + v.feature());
        System.out.println("version   = " + v);
        System.out.println("vm.name   = " + System.getProperty("java.vm.name"));
        System.out.println("spec      = " + System.getProperty("java.specification.version"));
        System.out.println("classfile = " + System.getProperty("java.class.version"));
        System.out.println("os.arch   = " + System.getProperty("os.arch"));
        System.out.println("cores     = " + Runtime.getRuntime().availableProcessors());
    }
}</code></pre>
<pre><code class="language-bash">java 01-phien-ban.java</code></pre>
<div class="out">feature   = 21
version   = 21.0.9
vm.name   = OpenJDK 64-Bit Server VM
spec      = 21
classfile = 65.0
os.arch   = aarch64
cores     = 10</div>
<div class="callout warn"><p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác ở dòng <code>os.arch</code> và <code>cores</code>. Dòng <code>classfile = 65.0</code> thì mọi JDK 21 đều giống nhau: 65 là số phiên bản tệp class của Java 21.</p></div>
<p>Giờ tự tay dịch cùng một tệp ra hai "đời" bytecode. Tệp <code>XinChao.java</code> chỉ có hàm bình phương và một câu in:</p>
<pre><code class="language-java">class XinChao {
    static int binhPhuong(int x) { return x * x; }
    public static void main(String[] a) {
        System.out.println("Xin chao JVM: " + binhPhuong(12));
    }
}</code></pre>
<pre><code class="language-bash">javac --release 21 -d build21 XinChao.java
javac --release 8 -d build8 XinChao.java
javap -v -cp build21 XinChao | grep "major version"
javap -v -cp build8 XinChao | grep "major version"
java -cp build8 XinChao</code></pre>
<div class="out">$ javac --release 21 -d build21 XinChao.java
$ javac --release 8 -d build8 XinChao.java
…
$ javap -v build21/XinChao.class | grep "major version"
  major version: 65
$ javap -v build8/XinChao.class | grep "major version"
  major version: 52
$ java -cp build8 XinChao   (bytecode bien dich cho Java 8, chay tren JVM 21)
Xin chao JVM: 144</div>
<p>Đọc kết quả: cùng một mã nguồn, <code>--release 8</code> cho tệp class số 52, <code>--release 21</code> cho số 65 (ở lần chạy thật, <code>--release 8</code> còn in ba cảnh báo "obsolete" mà bảng trên đã cắt bớt — JDK 21 vẫn dịch được cho Java 8 nhưng nhắc bạn rằng đó là mục tiêu cũ). Quan trọng hơn: bytecode đời Java 8 <strong>vẫn chạy trên JVM 21</strong>. JVM mới đọc được tệp class cũ; chiều ngược lại thì không — JVM cũ từ chối tệp class có số phiên bản cao hơn nó biết (JVMS, mục 4.1; máy soạn chỉ có JDK 21 nên chiều này không chạy ở đây).</p>
<p>Còn bên trong tệp class có gì? <code>javap -c -p</code> in bytecode:</p>
<div class="out">$ javap -c -p XinChao.class
Compiled from "XinChao.java"
class XinChao {
  XinChao();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int binhPhuong(int);
    Code:
       0: iload_0
       1: iload_0
       2: imul
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       3: bipush        12
       5: invokestatic  #13                 // Method binhPhuong:(I)I
       8: invokedynamic #19,  0             // InvokeDynamic #0:makeConcatWithConstants:(I)Ljava/lang/String;
      13: invokevirtual #23                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      16: return
}</div>
<p>Đọc từng lệnh của <code>binhPhuong</code>: <code>iload_0</code> đặt tham số lên ngăn xếp, lặp lại lần nữa, <code>imul</code> nhân hai số trên đỉnh ngăn xếp, <code>ireturn</code> trả kết quả. JVM là <strong>máy ngăn xếp</strong> — chương 1.1 sẽ đọc kỹ. Chú ý dòng <code>invokedynamic ... makeConcatWithConstants</code> trong <code>main</code>: phép nối chuỗi <code>"Xin chao JVM: " + binhPhuong(12)</code> không còn được dịch thành chuỗi <code>StringBuilder</code> như Java 8 — từ JDK 9 (JEP 280) trình biên dịch nhờ JVM chọn cách nối lúc chạy. Một dòng bytecode, cả một câu chuyện phỏng vấn ở chương 2.2 và 6.1.</p>
<div class="callout ok"><p>🔬 Nếu bạn học Node.js: V8 cũng nhận mã nguồn, biên dịch nóng phần chạy nhiều và có bộ thu gom rác. Khác biệt cốt lõi cho khoá này: Java <em>biên dịch trước</em> ra bytecode có kiểu tĩnh (lỗi kiểu bị chặn từ <code>javac</code>), và JVM cho <strong>nhiều luồng thật cùng thấy một heap</strong> — nên mới có race, khoá, <code>volatile</code>, <code>happens-before</code> (xem <em>Thuật ngữ trong bài</em> ở cuối bài; bạn học chúng ở chương 1 và 8) mà Node với một luồng JavaScript chính hầu như không bắt bạn nghĩ tới. Chương 8–10 dành cho chuyện đó.</p></div>

<h3>Lịch sử có mốc — vì sao Java vẫn ở đó sau gần ba chục năm</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-bat-dau-tai-day">PRO192 — Bắt đầu tại đây</a>: lịch sử Java có mốc năm và vị trí của nó trong các môn sau; và ở <a href="/courses/spring-boot/learn?lessonSlug=sb-0-8-bat-dau-tai-day">Spring Boot — Bắt đầu tại đây</a>: Spring là gì và vì sao doanh nghiệp vẫn chạy trên nó. Ở đây chỉ nhắc các mốc cần cho phỏng vấn, rồi dành chỗ cho nhịp phát hành và các bản LTS, phần bài kia chưa đi sâu.</p></div>
<table>
<thead><tr><th>Mốc</th><th>Chuyện gì xảy ra</th></tr></thead>
<tbody>
<tr><td>1991</td><td>Sun Microsystems bắt đầu dự án Green (ngôn ngữ tên Oak) do James Gosling dẫn dắt — tiền thân của Java.</td></tr>
<tr><td>1/1996</td><td>Java 1.0 ra mắt.</td></tr>
<tr><td>11/2006 → 2007</td><td>Sun mở mã nguồn Java theo giấy phép GPL; dự án OpenJDK bắt đầu từ 2007 — từ đây có mã nguồn JDK để đọc, và khoá này đọc nó.</td></tr>
<tr><td>27/1/2010</td><td>Oracle hoàn tất việc mua Sun.</td></tr>
<tr><td>3/2014</td><td>Java 8 (LTS): lambda, Stream — bản mà nhiều giáo trình và dự án cũ vẫn dùng.</td></tr>
<tr><td>9/2017</td><td>JDK 9: hệ thống module (JEP 261), compact strings (JEP 254), G1 làm GC mặc định (JEP 248).</td></tr>
<tr><td>3/2018</td><td>JDK 10 mở đầu <strong>nhịp 6 tháng</strong> một bản (JEP 322).</td></tr>
</tbody>
</table>
<p><strong>Nhịp 6 tháng</strong> nghĩa là cứ tháng 3 và tháng 9 có một bản Java mới. Mỗi bản mang vài tính năng nhỏ (gọi là JEP — JDK Enhancement Proposal, đề xuất cải tiến JDK, mỗi cái có trang riêng <code>openjdk.org/jeps/&lt;số&gt;</code>). Cứ vài bản lại có một bản <strong>LTS</strong> (Long-Term Support — hỗ trợ dài hạn): các nhà phân phối JDK cam kết tiếp tục vá lỗi cho bản đó lâu hơn các bản thường. Thời gian cụ thể do từng nhà phân phối quyết (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…), nên khoá này không ghi số năm — khi cần, bạn tra trang của nhà phân phối mình dùng.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Java 8 — LTS, 3/2014</div><div class="lz-nsub">Lambda, Stream. Nhiều giáo trình và dự án cũ vẫn ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Java 11 — LTS, 9/2018</div><div class="lz-nsub">Chạy tệp đơn <code>java File.java</code> (JEP 330), HTTP Client (JEP 321), Java EE và CORBA bị gỡ khỏi JDK (JEP 320).</div></div></div>
<div class="lz-node"><span class="lz-badge">17</span><div class="lz-nbody"><div class="lz-ntitle">Java 17 — LTS, 9/2021</div><div class="lz-nsub">Sealed classes (JEP 409); record chính thức từ 16 (JEP 395); đóng gói mạnh nội bộ JDK (JEP 403).</div></div></div>
<div class="lz-node"><span class="lz-badge">21</span><div class="lz-nbody"><div class="lz-ntitle">Java 21 — LTS, GA 19/9/2023</div><div class="lz-nsub">Virtual thread (JEP 444), pattern matching cho switch (JEP 441), Sequenced Collections (JEP 431), ZGC thế hệ (JEP 439). Khoá này chạy demo trên bản này.</div></div></div>
<div class="lz-node"><span class="lz-badge">25</span><div class="lz-nbody"><div class="lz-ntitle">Java 25 — LTS, GA 16/9/2025</div><div class="lz-nsub">Scoped Values chính thức (JEP 506), Compact Source Files (JEP 512), Compact Object Headers thành tính năng sản phẩm (JEP 519 — vẫn phải bật cờ).</div></div></div>
<div class="lz-node"><span class="lz-badge">26 · 27</span><div class="lz-nbody"><div class="lz-ntitle">Không-LTS: 26 (17/3/2026) và 27 (15/9/2026)</div><div class="lz-nsub">27 là bản mới nhất ở thời điểm bài này được soạn (30/11/2026). Structured concurrency vẫn là preview tới tận JDK 27.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "LTS" không có nghĩa là nhanh hơn hay ít lỗi hơn.</strong> LTS chỉ nói về <em>thời gian được vá</em>. Bản 21 và bản 24 đều là Java đầy đủ; bản 24 chỉ không được các nhà phân phối hứa vá lâu. Phỏng vấn viên hỏi "vì sao công ty chọn 17 hay 21 chứ không chạy bản mới nhất?" — câu trả lời đúng là về <strong>chu kỳ hỗ trợ và độ sẵn sàng của thư viện/framework</strong>, không phải "LTS ổn định hơn".</p></div>

<h3>Khoá này khác gì những gì bạn đã có</h3>
<table>
<thead><tr><th>Bạn đã có / hay nghe</th><th>Nó dạy gì</th><th>Khoá này thêm gì</th></tr></thead>
<tbody>
<tr><td>PRO192 (Java OOP)</td><td>Ngôn ngữ: lớp, kế thừa, interface, exception, collections cơ bản.</td><td>Chuyện bên dưới: bytecode, nạp lớp, vùng nhớ, GC, <code>HashMap</code> đọc từ mã nguồn, đa luồng thật.</td></tr>
<tr><td>Chương "Java hiện đại" trong Spring Boot</td><td>Đủ Java (record, stream, thread, virtual thread, GC) để viết dịch vụ Spring Boot.</td><td>Đi vào cơ chế để trả lời "vì sao"; đọc mã nguồn <code>ConcurrentHashMap</code>, <code>ThreadPoolExecutor</code>; tự viết mini DI/proxy mà Spring dựa vào.</td></tr>
<tr><td>Kotlin</td><td>Ngôn ngữ khác, cũng biên dịch ra bytecode và chạy trên JVM, gọi được thư viện Java.</td><td>Mọi thứ về JVM, GC, luồng, collections bạn học ở đây áp dụng nguyên cho Kotlin.</td></tr>
<tr><td>C# / .NET</td><td>Cùng ý tưởng: biên dịch ra mã trung gian, một runtime có JIT và GC chạy nó.</td><td>Khái niệm chuyển được; tên và chi tiết thì khác. Phỏng vấn Java chỉ hỏi chi tiết Java.</td></tr>
<tr><td>Node.js</td><td>V8 chạy JavaScript, một luồng chính chạy mã bạn, event loop gom các việc chờ.</td><td>Java cho nhiều luồng chạy cùng lúc trên cùng heap: bạn học mô hình bộ nhớ, khoá, thread pool — thứ Node bạn gần như chưa phải đụng.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "Java Core" là "Java cơ bản".</strong> "Core" ở đây là <em>lõi</em> (ngôn ngữ + thư viện chuẩn + JVM), không phải "dễ". Có sinh viên pass PRO192 rồi gặp câu "<code>HashMap</code> xử lý va chạm thế nào, treeify khi nào?" và chững lại, vì môn học chỉ yêu cầu <em>dùng</em> <code>HashMap</code>. Hai mức đó cách nhau cả một khoá — chính là khoá này.</p></div>

<h3>Cần biết gì trước khi vào</h3>
<p>Khoá này không cần Spring. Nó cần ba nền bạn đã học, mỗi nền một việc:</p>
<ul>
<li><strong>PRO192</strong> (<a href="/courses/object-oriented-programming">Java OOP</a>): bạn tự viết được lớp, interface, kế thừa, bắt exception và dùng <code>ArrayList</code>/<code>HashMap</code> mà không cần tra.</li>
<li><strong>LAB211</strong> (<a href="/courses/oop-with-java-lab">lab Java</a>): bạn đã viết chương trình hơn 500 dòng nhiều lớp, đọc/ghi tệp, nhập liệu có kiểm tra. Khoá này tái dùng thói quen đó cho CTCache.</li>
<li><strong>CSD201</strong> (<a href="/courses/data-structures-and-algorithms">CTDL và giải thuật</a>): bạn biết Big-O, bảng băm, cây, heap là gì — để chương 3 đọc <code>HashMap</code>, <code>TreeMap</code>, <code>PriorityQueue</code> mà không bỡ ngỡ.</li>
</ul>
<p>Muốn nhớ lại nhanh từng nền: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-bat-dau-tai-day">PRO192 — Bắt đầu tại đây</a>, <a href="/courses/oop-with-java-lab/learn?lessonSlug=lab211-gioi-thieu">LAB211 — giới thiệu</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-gioi-thieu">CSD201 — giới thiệu</a>. Nếu bạn nghe được câu "Java cũng như Python, cứ viết là chạy" thì khoá này sẽ sửa cho bạn: chạy được là bước đầu, hiểu vì sao chạy đúng mới là bước phỏng vấn.</p>

<h3>Phỏng vấn 1–4 năm thật ra kiểm tra gì</h3>
<p>Vòng Java Core hiếm khi là một danh sách định nghĩa. Người phỏng vấn đi theo một thang: hỏi một câu, nghe bạn trả lời, rồi hỏi "vì sao" cho tới khi bạn hết biết. Điểm được tính ở <strong>độ sâu bạn dừng lại</strong>, không phải ở câu đầu tiên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Fresher / thực tập</span><span class="lz-v">Biết nó là gì và dùng đúng: <code>==</code> khác <code>equals</code>, <code>String</code> bất biến, exception, collections cơ bản. Theo kinh nghiệm phỏng vấn của người soạn, câu hỏi đào sâu đầu tiên đã là chỗ nhiều bạn chững.</span></div>
<div class="lz-layer"><span class="lz-k">1–2 năm</span><span class="lz-v">Biết <em>vì sao</em>: <code>HashMap</code> bên trong, <code>ConcurrentHashMap</code>, generics và erasure, stream lười, <code>synchronized</code> khác <code>volatile</code>, <code>ExecutorService</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3–4 năm</span><span class="lz-v">Biết <em>đo và chẩn đoán</em>: happens-before, cấu hình và định cỡ thread pool, chọn GC và đọc log, kể một sự cố production và cách bạn tìm ra, nâng cấp Java, đánh đổi thiết kế.</span></div>
</div>
<p>Để thấy "thang vì sao" trông thế nào, chạy năm câu bẫy kinh điển. Đừng nhìn đáp án: <strong>đoán từng dòng ra gì trước</strong>, ghi ra giấy, rồi mới chạy.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

class BayPhongVan {
    static final class Khoa {
        int id;
        Khoa(int id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof Khoa k &amp;&amp; k.id == id; }
        @Override public int hashCode() { return Integer.hashCode(id); }
    }
    public static void main(String[] args) {
        Integer a1 = 127, b1 = 127, a2 = 128, b2 = 128;
        System.out.println("Cau 1: 127 == 127  -&gt; " + (a1 == b1));
        System.out.println("Cau 1: 128 == 128  -&gt; " + (a2 == b2));
        System.out.println("Cau 2: 0.1 + 0.2   -&gt; " + (0.1 + 0.2));
        System.out.println("Cau 3: 2.0 equals 2.00  -&gt; " + new BigDecimal("2.0").equals(new BigDecimal("2.00")));
        System.out.println("Cau 3: 2.0 compareTo 2.00 -&gt; " + new BigDecimal("2.0").compareTo(new BigDecimal("2.00")));
        Map&lt;Khoa, String&gt; m = new HashMap&lt;&gt;();
        Khoa k = new Khoa(1);
        m.put(k, "sinh vien A");
        k.id = 2;
        System.out.println("Cau 4: sau khi doi id, get(k)        -&gt; " + m.get(k));
        System.out.println("Cau 4: nhung map van co so phan tu   -&gt; " + m.size());
        String s1 = "java", s2 = "ja" + "va", s3 = new String("java");
        System.out.println("Cau 5: s1 == s2 (hang so)   -&gt; " + (s1 == s2));
        System.out.println("Cau 5: s1 == s3 (new)       -&gt; " + (s1 == s3));
        System.out.println("Cau 5: s1.equals(s3)        -&gt; " + s1.equals(s3));
    }
}</code></pre>
<pre><code class="language-bash">java 03-bay-phong-van.java</code></pre>
<div class="out">Cau 1: 127 == 127  -&gt; true
Cau 1: 128 == 128  -&gt; false
Cau 2: 0.1 + 0.2   -&gt; 0.30000000000000004
Cau 3: 2.0 equals 2.00  -&gt; false
Cau 3: 2.0 compareTo 2.00 -&gt; 0
Cau 4: sau khi doi id, get(k)        -&gt; null
Cau 4: nhung map van co so phan tu   -&gt; 1
Cau 5: s1 == s2 (hang so)   -&gt; true
Cau 5: s1 == s3 (new)       -&gt; false
Cau 5: s1.equals(s3)        -&gt; true</div>
<p>Mỗi dòng là một cánh cửa tới một chương:</p>
<p><strong>Câu 1</strong> — <code>127 == 127</code> là <code>true</code> mà <code>128 == 128</code> là <code>false</code>: chương 2.1 (<code>Integer</code> cache). Bên trong JDK có đúng đoạn này (<code>Integer.java</code>, hàm <code>valueOf</code>):</p>
<pre><code class="language-java">    @IntrinsicCandidate
    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }</code></pre>
<p>Số trong khoảng cache (mặc định −128 đến 127) lấy lại đúng một đối tượng đã tạo sẵn, nên <code>==</code> (so sánh địa chỉ) ra <code>true</code>. Ngoài khoảng, <code>new Integer(i)</code> tạo đối tượng mới mỗi lần nên <code>==</code> ra <code>false</code>. Đây là thiết kế có chủ ý (mẫu "flyweight", dùng chung đối tượng nhỏ), không phải lỗi.</p>
<p><strong>Câu 2 và 3</strong> — <code>0.1 + 0.2</code> không ra <code>0.3</code>, và <code>BigDecimal("2.0").equals("2.00")</code> là <code>false</code> trong khi <code>compareTo</code> ra 0: chương 2.1 (số thực IEEE 754 và làm tròn tiền).</p>
<p><strong>Câu 4</strong> — khoá bị đổi sau khi <code>put</code>: chương 2.3 và 3.2. Liên tưởng: <code>HashMap</code> là dãy tủ đồ đánh số. Bạn cất đồ vào tủ số 1, rồi tự đổi số mã của mình thành 2; sau đó đến tủ số 2 tìm thì không có — nhưng đồ vẫn nằm trong tủ số 1 (<code>size</code> vẫn là 1). Dữ liệu "mất" mà không có lỗi nào được ném ra. Đây là loại lỗi production khó bắt nhất.</p>
<p><strong>Câu 5</strong> — <code>==</code> trên chuỗi: chương 2.2 (string pool).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">put(k, "A")</span><span class="lz-d">Tính hash của k khi k.id = 1, chọn tủ số 1, cất "A".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">k.id = 2</span><span class="lz-d">Đối tượng k vẫn là k, nhưng hash của nó giờ khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">get(k)</span><span class="lz-d">Tính lại hash, đi tìm ở tủ khác — không thấy.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">null, size = 1</span><span class="lz-d">Mục cũ vẫn chiếm chỗ ở tủ cũ: rò rỉ bộ nhớ, không có lỗi.</span></div>
</div>
<p>Bên trong JDK 21, chiếc "máy đánh số tủ" là hàm <code>hash</code> trong <code>HashMap.java</code> — bạn sẽ mổ xẻ nó ở chương 3.2:</p>
<pre><code class="language-java">    static final int hash(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
    }</code></pre>
<p>Hàm này lấy <code>hashCode()</code> của khoá rồi trộn 16 bit cao xuống 16 bit thấp. Con số <code>hashCode()</code> là thứ chọn ra tủ (bucket); phép XOR <code>^ (h &gt;&gt;&gt; 16)</code> chỉ để trộn bit cao xuống bit thấp, giúp các khoá phân bố đều hơn qua các tủ — chi tiết ở bài 3.2. Khoá <code>null</code> luôn ở tủ 0. Hằng số khởi đầu trong cùng tệp: <code>DEFAULT_INITIAL_CAPACITY = 1 &lt;&lt; 4</code> (16 tủ) và <code>DEFAULT_LOAD_FACTOR = 0.75f</code>. Đừng cố hiểu hết ngay — chỉ cần biết bạn <strong>sẽ đọc đúng dòng code thật này, không tin blog</strong>.</p>
<div class="callout ok"><p>Câu hỏi tương tự cho thực tập đã có trong bài <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Câu hỏi Java, OOP và Spring Boot</a> (khoá phỏng vấn). Ở khoá này, chương 13 là ngân hàng 75 câu theo ba cấp độ (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">fresher</a>, 1–2 năm, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">3–4 năm</a>) có câu trả lời mẫu và câu đào sâu "vì sao" — nhưng bạn chỉ trả lời được chúng nếu hiểu cơ chế ở các chương 1–12.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc câu trả lời.</strong> Người phỏng vấn thật sẽ hỏi câu thứ hai, rồi câu thứ ba, ngay chỗ bài thuộc lòng không có. Học thuộc "<code>HashMap</code> treeify khi một bucket có 8 nút" mà không hiểu vì sao còn cần mảng đủ 64 ô mới treeify thì bạn sập ở câu thứ hai. Cách khoá này chống lại bẫy đó: mọi khẳng định đều kèm một đoạn code chạy được hoặc một đoạn mã nguồn JDK.</p></div>

<h3>Học xong làm được gì — và làm nghề gì</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc được bytecode và mã nguồn JDK</div><div class="lz-nsub"><code>javap</code>, đọc <code>HashMap.java</code>, tra JLS/JVMS/JEP thay vì tin blog (chương 0–1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chọn và dùng đúng collection</div><div class="lz-nsub">Biết <code>ArrayList</code>, <code>HashMap</code>, <code>ConcurrentHashMap</code> làm gì khi bạn gọi <code>add</code>, <code>put</code>, <code>resize</code> (chương 2–3).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hiểu cách framework hoạt động</div><div class="lz-nsub">Generics, reflection (chương trình tự xem xét các lớp của chính nó lúc chạy), annotation, proxy (đối tượng thế chỗ, chặn các lời gọi) — những thứ Spring, Jackson, JUnit dựa vào (chương 4–6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Viết mã đa luồng đúng</div><div class="lz-nsub">happens-before (quy tắc nói khi nào việc ghi của luồng này chắc chắn được luồng kia thấy), khoá, CAS (compare-and-swap: chỉ cập nhật nếu giá trị vẫn như lúc bạn đọc), thread pool, <code>CompletableFuture</code>, virtual thread (chương 8–10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gỡ sự cố production bằng công cụ có sẵn</div><div class="lz-nsub">CPU 100%, dịch vụ treo, <code>OutOfMemoryError</code>: <code>jstack</code>, JFR, heap dump (chương 12).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nâng cấp Java và kể dự án</div><div class="lz-nsub">Java 8 lên 17/21/25; trả lời vòng Java Core 3–4 năm và kể CTCache như một câu chuyện phỏng vấn (chương 7, 13).</div></div></div>
</div>
<p><strong>Vị trí việc làm gắn với khoá này</strong> (định tính, không có con số): <em>Java backend developer</em> (theo kinh nghiệm của người soạn, tin tuyển thực tập Java ở công ty outsource là cửa vào khá phổ biến), <em>Spring developer</em> (Java Core là nền bắt buộc, vì Spring dùng reflection và proxy khắp nơi), và hướng xa hơn là <em>platform / performance engineer</em> — người chỉnh JVM, chọn GC, đọc JFR cho cả một nhóm dịch vụ. Khoá này không hứa bạn thành người thứ ba sau vài tuần; nó cho bạn nền để đi được hướng đó.</p>
<div class="callout ok"><p><strong>Tự kiểm (5 phút):</strong> mở 3 tin tuyển dụng Java backend thật (TopCV, ITviec hoặc LinkedIn), chép các dòng yêu cầu và gạch chân mọi kỹ năng trùng với một chương của khoá này (ví dụ "đa luồng" → chương 8–10, "tối ưu JVM" → chương 12). Kỹ năng nào chưa khớp là thứ để hỏi lại khi phỏng vấn hoặc học tiếp.</p></div>
<p>"Gỡ sự cố production" nghe xa, nhưng bộ công cụ nằm sẵn trong JDK bạn vừa cài. Liệt kê thư mục <code>bin</code> của JDK trên máy soạn:</p>
<div class="out">$ ls $JAVA_HOME/bin
jar jarsigner java javac javadoc javap jcmd jconsole jdb jdeprscan jdeps jfr jhsdb jimage jinfo jlink jmap jmod jpackage jps jrunscript jshell jstack jstat jstatd jwebserver keytool rmiregistry serialver </div>
<p>Bạn sẽ dùng <code>javap</code> (xem bytecode), <code>jcmd</code> (ra lệnh cho JVM đang chạy), <code>jstack</code> (chụp trạng thái mọi luồng), <code>jfr</code> (đọc bản ghi Flight Recorder), <code>jmap</code>, <code>jstat</code>, <code>jshell</code>, <code>jdeps</code>, <code>jlink</code> — tất cả không cần cài thêm. Thử ngay: chương trình dưới đây tự gọi <code>jcmd</code> lên chính tiến trình của nó:</p>
<pre><code class="language-java">import java.io.*;
import java.util.*;

/** Chuong trinh tu goi jcmd len chinh no (khong tien trinh nen nao con lai). */
class JcmdTuXem {
    static void chay(String... lenh) throws Exception {
        Process p = new ProcessBuilder(lenh).redirectErrorStream(true).start();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            String l; int n = 0;
            while ((l = r.readLine()) != null &amp;&amp; n++ &lt; 6) System.out.println("  " + l);
        }
        p.waitFor();
    }
    public static void main(String[] a) throws Exception {
        String pid = String.valueOf(ProcessHandle.current().pid());
        System.out.println("$ jcmd &lt;pid&gt; VM.version");
        chay("jcmd", pid, "VM.version");
        System.out.println("$ jcmd &lt;pid&gt; VM.flags");
        chay("jcmd", pid, "VM.flags");
        System.out.println("$ jcmd &lt;pid&gt; Thread.print  (dong dau)");
        chay("jcmd", pid, "Thread.print");
    }
}</code></pre>
<div class="out">$ jcmd &lt;pid&gt; VM.version
  96665:
  OpenJDK 64-Bit Server VM version 21.0.9
  JDK 21.0.9
…</div>
<p>Dòng <code>96665:</code> là mã tiến trình (PID) của lần chạy thật — máy bạn sẽ in số khác. Sự cố thật ở production làm đúng như vậy, chỉ khác là bạn gõ <code>jcmd &lt;pid&gt; Thread.print</code> trong terminal lên một dịch vụ đang chạy, không dừng nó. Chương 12.3 dạy cách đọc kết quả khi CPU lên 100% hoặc dịch vụ treo; chương 12.2 dạy ghi Flight Recorder.</p>
<p>So với Node.js: bạn đã quen <code>node --inspect</code> hay <code>console.log</code> trên VPS của mình. Java có cả một bộ chẩn đoán đi kèm JDK, bật được lên tiến trình <em>đang chạy</em> mà không phải khởi động lại với cờ đặc biệt — lợi thế lớn khi lỗi chỉ xảy ra trên production.</p>

<h3>Hệ thống lớn thật chạy trên JVM</h3>
<p>Bạn không học Java "cho vui": nhiều hạ tầng mà các dịch vụ khác dựa vào là chương trình JVM. Bảng dưới chỉ ghi điều trang chính thức của dự án <em>nói thẳng</em> (đọc ngày 30/11/2026); điều trang không nói thì mình không khẳng định.</p>
<table>
<thead><tr><th>Hệ thống</th><th>Là gì</th><th>Điều trang chính thức nói về Java</th></tr></thead>
<tbody>
<tr><td><a href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">Apache Kafka</a></td><td>Nền tảng truyền sự kiện (hàng đợi log phân tán).</td><td>Trang quickstart ghi môi trường phải có Java 17 trở lên.</td></tr>
<tr><td><a href="https://spark.apache.org/docs/latest/" target="_blank" rel="noopener">Apache Spark</a></td><td>Công cụ xử lý dữ liệu lớn.</td><td>Tài liệu ghi Spark chạy trên Java 17/21/25 (cùng Scala, Python, R).</td></tr>
<tr><td><a href="https://lucene.apache.org/" target="_blank" rel="noopener">Apache Lucene</a></td><td>Thư viện tìm kiếm và lập chỉ mục.</td><td>Trang chủ mô tả "Lucene Core is a Java library" (Lucene Core là thư viện Java).</td></tr>
<tr><td><a href="https://tomcat.apache.org/" target="_blank" rel="noopener">Apache Tomcat</a></td><td>Máy chủ chạy ứng dụng web Java (Servlet / Jakarta EE).</td><td>Trang chủ mô tả phiên bản 10 trở lên cài các đặc tả Jakarta EE. (Ngoài trang: Spring Boot web dùng Tomcat nhúng theo mặc định.)</td></tr>
</tbody>
</table>
<p><strong>Vì sao các dự án này chọn JVM?</strong> JVM mang theo bốn thứ: bộ thu gom rác (bộ nhớ được tự động thu hồi nên máy chủ chạy được hàng tháng), đa luồng thật trên nhiều lõi với mô hình bộ nhớ được định nghĩa rõ, hệ sinh thái thư viện khổng lồ, và công cụ chẩn đoán đi kèm JDK. Chính vì vậy khoá này có chương về GC và bộ nhớ (chương 1), về luồng (chương 8–10) và về chẩn đoán (chương 12). Bảng trên không nói công ty nào tuyển cho các hệ thống này nên bài không khẳng định điều đó.</p>
<p>Cassandra, Elasticsearch, Hadoop cũng thường được nhắc là chương trình Java; trang chủ của chúng mô tả chức năng nhiều hơn là ngôn ngữ, nên khoá này không khẳng định chi tiết — bạn có thể kiểm bằng cách mở README trên GitHub của dự án. Điều đáng nhớ: <strong>khi một thứ như Kafka hay Tomcat chậm hoặc ăn bộ nhớ, bạn chẩn đoán nó bằng chính bộ công cụ JVM ở trên</strong>.</p>
<p>🕵️ <strong>Một sự cố thật chạy trên JVM:</strong> <strong>Log4Shell</strong> (CVE-2021-44228, công bố tháng 12/2021). Thư viện ghi log Log4j 2 — nằm trong rất nhiều dự án Java — thực hiện tra cứu JNDI ngay trong <em>chuỗi được ghi log</em>; kẻ tấn công chỉ cần làm một dòng log chứa chuỗi đặc biệt (ví dụ qua một header HTTP bị ghi lại) là có thể khiến máy chủ nạp và chạy mã từ xa. Bài học cho bạn: dữ liệu người dùng không bao giờ được trở thành "lệnh"; phụ thuộc của bạn là code của bạn nên phải cập nhật; và kiểm tra bạn <em>đang dùng thư viện nào ở phiên bản nào</em> là kỹ năng Java Core thật (sẽ nhắc ở chương 7). Nguồn: <a href="https://nvd.nist.gov/vuln/detail/CVE-2021-44228" target="_blank" rel="noopener">NVD — CVE-2021-44228</a> và <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">trang bảo mật Log4j</a>.</p>

<h3>Bản đồ học kèm, học trước, học sau</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">PRO192 · LAB211 · CSD201</span><span class="lz-d">Ngôn ngữ, dự án lớn nhiều lớp, cấu trúc dữ liệu.</span></div>
<div class="lz-step"><span class="lz-k">Khoá này</span><span class="lz-t">Java Core chuyên sâu</span><span class="lz-d">JVM, collections, đa luồng, chẩn đoán, phỏng vấn, CTCache.</span></div>
<div class="lz-step"><span class="lz-k">Học kèm</span><span class="lz-t">Spring Boot · HĐH cho lập trình viên</span><span class="lz-d">Spring dựng lên từ lõi này; HĐH giải thích luồng, đồng bộ, bộ nhớ ở tầng dưới.</span></div>
<div class="lz-step"><span class="lz-k">Sau / song song</span><span class="lz-t">DSA phỏng vấn · Chuẩn bị phỏng vấn</span><span class="lz-d">Vòng code và vòng hành vi; lộ trình trọn gói phỏng vấn Java backend.</span></div>
</div>
<ul>
<li><a href="/courses/spring-boot">Spring Boot</a> — bạn đang học song song. Chương "Java hiện đại" của nó là bản <em>dùng được</em>; khoá này là bản <em>giải thích được</em>. Chương 4 (reflection, annotation, proxy) giúp bạn hiểu vì sao <code>@Transactional</code> làm việc.</li>
<li><a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> — nếu bạn hỏi "luồng thật sự là gì ở tầng máy", đọc bài <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-1-luong">Luồng: chia sẻ gì và không chia sẻ gì</a>; chương 8 của khoá này dùng trực tiếp ý đó.</li>
<li><a href="/courses/dsa-interview">DSA cho phỏng vấn</a> và <a href="/courses/interview-prep">Chuẩn bị phỏng vấn IT</a> — vòng coding và vòng hành vi nằm ở đó; khoá này lo vòng Java Core.</li>
<li><a href="/roadmap/phong-van-java-backend">Lộ trình phỏng vấn Java backend</a> — bản đồ tổng cho mục tiêu của bạn; khoá này là một nhánh của nó.</li>
</ul>
<p>Bài kế tiếp: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> — bản đồ chi tiết "đã học ở đâu thì khoá này đi sâu thêm ở đâu", cài JDK, <code>jshell</code>, nhịp học mỗi tuần; rồi <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">0.1</a> dạy cách tự tra mã nguồn JDK.</p>

<h3>Dự án xuyên suốt khoá: CTCache</h3>
<p><strong>CTCache</strong> là một máy chủ cache khoá-giá trị viết bằng Java thuần (không Spring, không thư viện ngoài): client gửi lệnh <code>SET ten Cuong</code>, <code>GET ten</code>, <code>DEL ten</code>, máy chủ giữ dữ liệu trong bộ nhớ, tự xoá khi hết hạn, giữ bản ghi xuống đĩa. Nếu bạn biết <a href="/courses/redis">Redis</a> thì CTCache là phiên bản thu nhỏ của ý tưởng đó — nhưng mục tiêu không phải thay Redis mà là <strong>buộc bạn dùng đủ thứ Java Core trong một sản phẩm có thật</strong> và có số đo để kể khi phỏng vấn. Bản đầu tiên chỉ chưa đầy 30 dòng, chưa có mạng, chưa có luồng, chưa có hết hạn:</p>
<pre><code class="language-java">import java.util.*;

/** CTCache v0: chua co mang, chua co luong. Chi doc lenh dang chu va tra loi dang chu. */
class CTCacheV0 {
    private final Map&lt;String, String&gt; kho = new HashMap&lt;&gt;();

    String chay(String dong) {
        String[] p = dong.trim().split("&#92;&#92;s+", 3);
        switch (p[0].toUpperCase()) {
            case "SET": kho.put(p[1], p[2]); return "OK";
            case "GET": { String v = kho.get(p[1]); return v == null ? "(nil)" : v; }
            case "DEL": return kho.remove(p[1]) == null ? "0" : "1";
            case "SIZE": return String.valueOf(kho.size());
            default: return "ERR lenh la: " + p[0];
        }
    }
    public static void main(String[] a) {
        CTCacheV0 c = new CTCacheV0();
        for (String l : List.of("SET ten Cuong", "GET ten", "GET khong-co", "SET lop SE1801", "SIZE", "DEL ten", "DEL ten", "SIZE", "PING")) {
            System.out.println("&gt; " + l);
            System.out.println(c.chay(l));
        }
    }
}</code></pre>
<pre><code class="language-bash">java 04-ctcache-v0.java</code></pre>
<div class="out">&gt; SET ten Cuong
OK
&gt; GET ten
Cuong
&gt; GET khong-co
(nil)
&gt; SET lop SE1801
OK
&gt; SIZE
2
&gt; DEL ten
1
&gt; DEL ten
0
&gt; SIZE
1
&gt; PING
ERR lenh la: PING</div>
<p>Bản này có <strong>rất nhiều lỗi có chủ đích</strong>: dùng <code>HashMap</code> thường nên hai client ghi cùng lúc có thể hỏng (chương 3–4 và 8), chưa có hết hạn (chương 9–10), chưa nhận lệnh qua mạng (chương 5), lệnh sai như <code>SET</code> thiếu giá trị sẽ ném exception thô (chương 5.1), và bạn chưa biết một mục tốn bao nhiêu byte (chương 1). Mỗi chương kết thúc bằng một bài <strong>🛠 Mốc dự án</strong> sửa đúng phần đó:</p>
<table>
<thead><tr><th>Chương</th><th>🛠 Mốc dự án CTCache</th></tr></thead>
<tbody>
<tr><td>1</td><td>Đo bộ nhớ một mục (entry) tốn bao nhiêu byte.</td></tr>
<tr><td>2</td><td>Kiểu khoá/giá trị bất biến, <code>equals</code>/<code>hashCode</code> đúng.</td></tr>
<tr><td>3</td><td>Bảng băm riêng + LRU (loại mục lâu không dùng).</td></tr>
<tr><td>4</td><td>Lệnh khai báo bằng annotation, tự gọi bằng reflection.</td></tr>
<tr><td>5</td><td>Giao thức TCP + NIO Selector + lưu xuống đĩa.</td></tr>
<tr><td>6</td><td>Thống kê bằng stream.</td></tr>
<tr><td>7</td><td>Đóng gói module, chạy được trên JDK 21 và 25.</td></tr>
<tr><td>8–10</td><td>Đồng thời an toàn, TTL (hết hạn), virtual thread.</td></tr>
<tr><td>11</td><td>Áp mẫu thiết kế đúng chỗ.</td></tr>
<tr><td>12</td><td>Đo tải và chẩn đoán bằng JFR.</td></tr>
<tr><td>13</td><td>Kể dự án như một câu chuyện phỏng vấn.</td></tr>
<tr><td>14</td><td>Bảo vệ trước "hội đồng".</td></tr>
</tbody>
</table>
<p><strong>Chọn đề tài dự án cuối khoá.</strong> Không bắt buộc làm CTCache nguyên bản — miễn đề tài của bạn dùng được các mốc trên. Gợi ý:</p>
<table>
<thead><tr><th>Đề tài</th><th>Nó là gì</th><th>Chương dùng nhiều nhất</th></tr></thead>
<tbody>
<tr><td>CTCache (gốc)</td><td>Máy chủ cache khoá-giá trị, LRU + TTL.</td><td>3, 5, 8–10</td></tr>
<tr><td>Hàng đợi việc bền</td><td>Nhận việc qua TCP, lưu đĩa, chạy bằng pool, thử lại khi lỗi.</td><td>5, 9, 10</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>Dịch vụ cho biết "yêu cầu này có được qua không" (token bucket) an toàn đa luồng.</td><td>8, 9, 12</td></tr>
<tr><td>Máy chủ chat</td><td>Nhiều client nối vào, phát tin cho cả phòng; so sánh Selector và virtual thread.</td><td>5, 10</td></tr>
<tr><td>Công cụ phân tích log</td><td>Đọc tệp log (ví dụ log nginx của chính VPS bạn), thống kê bằng stream, in báo cáo.</td><td>5, 6, 12</td></tr>
<tr><td>Tự chọn</td><td>Ý của bạn — gửi mô tả, hệ thống duyệt xem có đủ các mốc chương hay chưa.</td><td>tuỳ đề tài</td></tr>
</tbody>
</table>
<div class="callout ok"><p>Bạn đã có VPS Node.js đang chạy và log nginx thật — đề tài "công cụ phân tích log" cho bạn dữ liệu thật ngay từ chương 1, một lợi thế mà nhiều bạn không có.</p></div>
<p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong> Đừng ngại chọn sai: bạn có thể đổi đề tài ở chương 3 khi đã hiểu rõ hơn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Phiên bản Java là quyết định của nhóm</strong>, không phải sở thích: không ít dự án cũ vẫn ở Java 8 hoặc 11, nâng cấp là một dự án riêng có kế hoạch và kiểm thử (chương 7.3). Biết khác biệt 8 → 17 → 21 giúp bạn đọc code cũ lẫn mới.</li>
<li><strong>Review code Java</strong> thường soi ba chỗ khoá này dạy: khoá/giá trị trong <code>HashMap</code> có bất biến không, mã đa luồng có công bố an toàn không, có đóng tài nguyên không.</li>
<li><strong>Quan sát production</strong>: nhóm vận hành thường bật <code>-Xlog:gc</code> hoặc Flight Recorder liên tục; khi sự cố, người trực chụp <code>jstack</code> nhiều lần cách nhau vài giây trước khi khởi động lại (khởi động lại là mất bằng chứng).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 · (Fresher) "Vì sao nói Java biên dịch một lần chạy nhiều nơi? Bytecode là gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>javac</code> dịch <code>.java</code> ra bytecode (mã trung gian trong tệp <code>.class</code>), mỗi hệ điều hành có một JVM đọc được bytecode đó. Em đã dịch cùng một tệp ra class phiên bản 52 và 65 bằng <code>--release</code> rồi chạy cả hai trên JVM 21.</li>
<li><em>Đào sâu "vì sao":</em> "Bytecode compile bằng JDK 21 có chạy được trên JVM 8 không?" — Không: JVM kiểm số phiên bản trong tệp class và từ chối nếu cao hơn mức nó hỗ trợ; JVM mới thì đọc được class cũ. Đó là khi biên dịch mặc định (class version 65). Nếu biên dịch bằng <code>javac --release 8</code> thì class chạy được trên JVM 8 và <code>UnsupportedClassVersionError</code> biến mất — nhưng API mới hơn Java 8 bị chặn ngay lúc biên dịch.</li>
<li><em>Lỗi hay gặp:</em> nói "Java được biên dịch thẳng ra mã máy" — sai: <code>javac</code> không sinh mã máy; mã máy do JIT sinh ra lúc chương trình chạy (chương 1.5), hoặc do một công cụ AOT riêng như <code>native-image</code> của GraalVM.</li>
</ul>
<p><strong>2 · (1–2 năm) "<code>java Foo.java</code> khác <code>javac Foo.java</code> rồi <code>java Foo</code> ở đâu?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> từ Java 11 (JEP 330) lệnh <code>java Foo.java</code> biên dịch tệp trong bộ nhớ rồi chạy luôn, không để lại tệp <code>.class</code>; tiện cho thử nghiệm và demo, không dùng cho sản phẩm.</li>
<li><em>Đào sâu:</em> "Giới hạn của nó?" — chỉ một tệp nguồn; chạy nhiều tệp mới có từ JDK 22 (JEP 458).</li>
<li><em>Lỗi hay gặp:</em> nghĩ nó là "trình thông dịch Java" — vẫn biên dịch ra bytecode, chỉ giữ trong bộ nhớ.</li>
</ul>
<p><strong>3 · (1–2 năm) "LTS là gì? Vì sao không chạy bản mới nhất?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> LTS là bản được nhà phân phối hứa vá lâu hơn; công ty chọn LTS để nâng cấp ít lần mà vẫn nhận vá bảo mật, và để framework/thư viện kịp hỗ trợ.</li>
<li><em>Đào sâu:</em> "Nhà phân phối nào quyết thời gian hỗ trợ?" — từng nhà phân phối (Oracle, Temurin, Corretto…) tự công bố; đừng trả lời con số khi chưa tra.</li>
<li><em>Lỗi hay gặp:</em> "LTS nhanh hơn / ổn định hơn" — LTS nói về hỗ trợ, không về hiệu năng.</li>
</ul>
<p><strong>4 · (3–4 năm) "Dịch vụ Java chậm trên production — 10 phút đầu bạn làm gì, khi không được cài thêm công cụ?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> dùng bộ công cụ có sẵn trong JDK: <code>jcmd &lt;pid&gt; Thread.print</code> (hoặc <code>jstack</code>) chụp luồng, <code>jcmd &lt;pid&gt; GC.heap_info</code> xem nhanh mức dùng heap (rẻ), bật JFR bằng <code>jcmd &lt;pid&gt; JFR.start</code> (chi phí thấp), và xem log GC. Chỉ khi cần biết đối tượng nào chiếm bộ nhớ mới chạy <code>jcmd &lt;pid&gt; GC.class_histogram</code> — nhưng mặc định lệnh này kích hoạt một full GC (dừng toàn bộ ứng dụng), làm dịch vụ vốn đã chậm càng chậm: chỉ chạy khi chấp nhận được, hoặc thêm <code>-all</code> để bỏ qua bước GC (khi đó nó đếm cả đối tượng không còn tham chiếu). Không khởi động lại trước khi có bằng chứng.</li>
<li><em>Đào sâu:</em> "Vì sao chụp thread dump nhiều lần cách nhau?" — một ảnh chụp chỉ cho thấy một khoảnh khắc; thấy cùng luồng kẹt ở cùng chỗ qua nhiều ảnh mới kết luận được (chương 12.3).</li>
<li><em>Lỗi hay gặp:</em> trả lời "tăng heap" hay "thêm server" trước khi đo — chữa triệu chứng, chưa tìm nguyên nhân.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ lại <code>01-phien-ban.java</code> và chạy <code>java 01-phien-ban.java</code>. Ghi lại dòng <code>feature</code> và <code>classfile</code> của máy bạn.</li>
<li>Chép <code>02-xin-chao.java</code> thành <code>XinChao.java</code>; chạy <code>javac --release 21 -d build21 XinChao.java</code> và <code>javac --release 8 -d build8 XinChao.java</code>; rồi <code>javap -v -cp build21 XinChao | grep "major version"</code> (và với <code>build8</code>).</li>
<li>Chạy <code>javap -c -p -cp build21 XinChao</code> và chỉ ra dòng <code>invokedynamic</code>; tự giải thích bằng một câu vì sao dòng này ở <code>main</code>.</li>
<li>Chạy <code>03-bay-phong-van.java</code> sau khi <strong>viết dự đoán trước</strong> cả 10 dòng; đánh dấu mọi dòng đoán sai và ghi chương liên quan.</li>
<li>Chạy <code>04-ctcache-v0.java</code>, rồi thêm lệnh <code>INCR</code> (tăng một số lưu dạng chuỗi). Gợi ý: khoá chưa có thì coi giá trị là 0; chuỗi đang lưu không phải số thì bắt <code>NumberFormatException</code> và trả <code>ERR value is not an integer</code> thay vì để lỗi văng ra. Nộp đề tài dự án của bạn ở ô đăng ký.</li>
</ol><p><strong>Đạt khi:</strong> bạn có hai dòng <code>major version: 65</code> và <code>major version: 52</code> trên màn hình, thấy đúng một dòng <code>invokedynamic</code> trong <code>javap</code>, đoán đúng ít nhất 7/10 dòng của tệp bẫy và có tên đề tài dự án trong ô đăng ký.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JVM — Java Virtual Machine (máy ảo Java)</span><span class="v">Chương trình đọc và chạy bytecode (cùng JDK, gói cài đặt chứa nó): nạp lớp, JIT, GC, quản lý luồng.</span></div>
<div class="kv"><span class="k">Bytecode (mã trung gian)</span><span class="v">Lệnh trong tệp <code>.class</code>, do <code>javac</code> sinh ra; không phải mã máy.</span></div>
<div class="kv"><span class="k">JIT — Just-In-Time compiler (biên dịch nóng)</span><span class="v">Biên dịch phần mã chạy nhiều ra mã máy ngay lúc chạy. Học ở chương 1.</span></div>
<div class="kv"><span class="k">GC — Garbage Collection (thu gom rác)</span><span class="v">Tự dọn đối tượng không còn ai dùng khỏi heap. Học ở chương 1.</span></div>
<div class="kv"><span class="k">Heap (vùng nhớ đống)</span><span class="v">Vùng nhớ chứa các đối tượng; mọi luồng của một chương trình cùng thấy một heap. Học ở chương 1.</span></div>
<div class="kv"><span class="k">Race — race condition (tranh chấp dữ liệu)</span><span class="v">Lỗi mà kết quả phụ thuộc luồng nào tình cờ chạy trước, vì các luồng dùng chung dữ liệu mà không phối hợp. Học ở chương 8.</span></div>
<div class="kv"><span class="k">happens-before (xảy ra-trước)</span><span class="v">Quy tắc của mô hình bộ nhớ Java nói khi nào việc ghi của một luồng chắc chắn được luồng khác nhìn thấy. Học ở chương 8.</span></div>
<div class="kv"><span class="k">Treeify (chuyển thành cây)</span><span class="v"><code>HashMap</code> đổi một chuỗi bucket dài thành cây cân bằng để tra cứu vẫn nhanh. Học ở bài 3.2.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Java = ngôn ngữ + JVM + thư viện chuẩn; <code>javac</code> dịch ra bytecode (Java 8 là class 52, Java 21 là 65) và JVM mới chạy được bytecode cũ.</li>
<li>Nhịp 6 tháng từ JDK 10 (3/2018); các bản LTS gần đây là 8, 11, 17, 21 và 25 — LTS nói về thời gian hỗ trợ, không phải tốc độ.</li>
<li>Khoá này khác PRO192 và chương Java hiện đại của Spring Boot ở chỗ nó giải thích cơ chế bên trong bằng mã nguồn JDK và thí nghiệm chạy thật.</li>
<li>Phỏng vấn 1–4 năm đi theo thang: biết là gì → biết vì sao → biết đo và chẩn đoán; điểm nằm ở độ sâu bạn dừng lại.</li>
<li>Kafka, Spark, Lucene, Tomcat là chương trình JVM (theo trang chính thức); bộ công cụ chẩn đoán đi kèm JDK dùng được trên chúng và trên dịch vụ của bạn.</li>
<li>Dự án xuyên suốt là CTCache với một 🛠 Mốc dự án mỗi chương — hãy đăng ký đề tài dự án cuối khoá của bạn.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Đây là những nơi bạn sẽ mở đi mở lại suốt khoá. Sách tham khảo chỉ ghi tên (không link): <em>Java Concurrency in Practice</em> (Goetz và cộng sự) cho đa luồng, <em>Effective Java</em> (Bloch) cho thói quen viết Java tốt.</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS — Đặc tả ngôn ngữ Java (SE 21)</span><span class="lc-sub">Luật chính thức của ngôn ngữ: kiểu, biểu thức, mô hình bộ nhớ ở chương 17.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS — Đặc tả máy ảo Java (SE 21)</span><span class="lc-sub">Định dạng tệp class, bộ lệnh bytecode, vùng nhớ lúc chạy.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21</span><span class="lc-sub">Tài liệu API chính thức của mọi lớp thư viện chuẩn.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — JDK 21</span><span class="lc-sub">Danh sách JEP của bản 21; từ trang này đi tới từng JEP (ví dụ JEP 444 virtual thread).</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — Học Java</span><span class="lc-sub">Hướng dẫn chính thức của Oracle cho nhà phát triển, từ cơ bản tới nâng cao.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — The map of what is already on this site, and how this course goes deeper|||Bắt đầu tại đây (2/2) — Bản đồ những gì web đã có, và khoá này đi sâu hơn ở đâu",
      slug: "jvc-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ bài nào trên web đã dạy phần nào của Java và khoá này đi sâu thêm ở đâu; kiểm JDK, chạy tệp đơn bằng java File.java, jshell, bộ công cụ chẩn đoán đi kèm JDK, nhịp học mỗi tuần và cách tự kiểm bằng output thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · The map and the toolbox</span>
<h2>Before going deep: know what you already learned where, test your own machine, and use the toolbox that ships with the JDK to check every claim yourself</h2>
<p class="lead">Lesson (1/2) gave you the picture of the whole course. This lesson does three practical things: (1) gives you a <strong>map</strong> — which lesson on the site already teaches which part of Java, and where this course goes deeper, so you neither relearn what you know nor skip what you do not; (2) <strong>checks and runs your machine</strong>: which JDK you are using, running a file with <code>java File.java</code>, trying one line at a time with <code>jshell</code>; (3) introduces the <strong>diagnostic tools</strong> that come with the JDK and a <strong>weekly study rhythm</strong> with a way to self-check against real output. When you finish, your machine is ready for every demo from chapter 1 on.</p>

<h3>The map: which lesson already taught what — and what this course adds</h3>
<p>You have learned Java in several places: the PRO192 subject (Java OOP — object-oriented programming), LAB211, CSD201, the "modern Java" chapter of the Spring Boot course, the "Operating Systems for Developers" course… Each place teaches Java at a different <strong>depth</strong>. Picture three floors of a building: the bottom floor is <em>knowing how to use it</em>, the middle floor is <em>knowing why you use it that way</em>, the top floor is <em>knowing how it runs inside and being able to measure it</em>. This course builds the top floor.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Floor 3 — internal mechanisms (this course)</span><span class="lz-v">Read the JDK source, bytecode, memory areas, <code>HashMap.putVal</code>, the queue of <code>ThreadPoolExecutor</code>; run experiments to prove things; measure and diagnose with JFR and <code>jstack</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Floor 2 — use it correctly and know why (Spring Boot chapters 1–2, the "in-depth" exercises of PRO192)</span><span class="lz-v">Records, streams, <code>Optional</code>, basic threads and executors, race conditions, introductory GC: enough to write a Spring Boot service.</span></div>
<div class="lz-layer"><span class="lz-k">Floor 1 — know how to use it (PRO192, LAB211, CSD201)</span><span class="lz-v">Classes, inheritance, interfaces, exceptions, basic collections, files, data structures and algorithms.</span></div>
</div>
<p>The table below is the map of the whole course. The middle column is where the site already taught the foundation (click to reread if you forgot); the right column is what this course adds. Lessons of this course (1.1, 3.2…) appear one by one, so they are listed by number here.</p>
<table>
<thead><tr><th>Chapter of this course</th><th>Already learned where (for rereading)</th><th>What this course adds</th></tr></thead>
<tbody>
<tr><td>1 · The JVM inside</td><td><a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs5-on">PRO192 CS.5</a> (bytecode, initialization order, JIT exercises); <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a> (memory areas, basic GC); <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-4-allocator">OS for Devs 7.4</a> (allocators)</td><td>Class-file structure and <code>javap -v</code>, the three classloaders, object headers and measured object sizes, G1 and ZGC, reading <code>-Xlog:gc</code> logs, tiered JIT.</td></tr>
<tr><td>2 · Data types, String</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot 1.5</a> (equals/hashCode); <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a> (hunting equals bugs)</td><td>The Integer cache read from <code>IntegerCache</code>, BigDecimal, the <code>String</code> pool and compact strings, compareTo consistent with equals.</td></tr>
<tr><td>3 · Collections</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot 1.5</a> (choosing List/Set/Map, an introductory "inside HashMap"); <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 load factor</a></td><td>Reading every function of <code>HashMap.java</code>, an experiment that shows the real hash table, treeify; <code>ConcurrentHashMap</code> from source; LRU.</td></tr>
<tr><td>4 · Generics, reflection, proxy</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>; <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a> (AOP proxies)</td><td>Bridge methods, reflection and <code>MethodHandle</code>, writing your own annotation and a mini DI plus a mini <code>@Transactional</code>.</td></tr>
<tr><td>5 · Exceptions, I/O, NIO</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a>; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 9.1</a>; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS for Devs 10.3</a> (epoll)</td><td>The cost of a stack trace, <code>ByteBuffer</code>, <code>Selector</code>; an NIO server that really runs.</td></tr>
<tr><td>6 · Lambda, Stream</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>; <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a></td><td><code>invokedynamic</code>, <code>Spliterator</code>, a custom Collector.</td></tr>
<tr><td>7 · Java 8 → 27</td><td><a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Reading legacy code 7.1</a> (8 → 17)</td><td>A table by JEP, 17 → 21 → 25, modules, an upgrade plan with tests.</td></tr>
<tr><td>8–10 · Concurrency</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-4-race-condition">2.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">2.5</a>; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-3-semaphore">OS for Devs 5.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">6.1</a></td><td>happens-before according to the JLS, <code>synchronized</code> and AQS, CAS, <code>ThreadPoolExecutor</code> from source, <code>CompletableFuture</code>, virtual threads inside.</td></tr>
<tr><td>11 · Design patterns</td><td><a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a> (SOLID)</td><td>Finding the patterns inside the JDK source itself.</td></tr>
<tr><td>12 · Performance, diagnostics</td><td><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">OS for Devs 15.8</a> (benchmarks), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-7-profiler">15.7</a>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Debug 8.4</a> (memory leaks)</td><td>Measuring traps specific to the JVM, the <code>jfr</code> CLI, repeated thread dumps, heap dumps.</td></tr>
<tr><td>13 · Interviews</td><td><a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a> (9 Java/OOP/Spring questions)</td><td>75 questions by level, each with a "why" follow-up; a 60-minute Java-Core-only mock interview.</td></tr>
<tr><td>14 · The CTCache project</td><td>The Spring Boot capstone is a completely different, Spring-based project</td><td>A cache server in plain Java, with measurements and a diagnostic record.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cai-moi-truong">PRO192 — Setting up the environment</a>: installing JDK 8 for the exam room and JDK 21, NetBeans, on both Windows and macOS. This lesson does not repeat the install steps; it focuses on <em>checking</em> that the machine is set up correctly (right below) and on the command-line tools that NetBeans hides.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I know the name, so I must know it."</strong> Recognizing the word <code>HashMap</code> is different from explaining why a hash table's capacity is always a power of 2. When you meet a note saying "↪ already learned in…", first try to answer that lesson's "why" question yourself; if you can, skim; if you cannot, reread the foundation before moving on. This course does not reteach the foundation, but it does not assume you remember all of it either.</p></div>

<h3>Step-by-step run 1 — check your machine: which JDK are you running?</h3>
<p>The JDK (Java Development Kit) is the package you install; inside it <code>javac</code> is the compiler and <code>java</code> is the command that runs a program on the JVM (Java Virtual Machine). The most common installation bug is that <strong>these two commands belong to two different JDK versions</strong>, especially when you keep JDK 8 for the PRO192 exam room and JDK 21 for this course. The five commands below answer "which version am I using and where does it live" (this is the macOS version; on Windows use <code>where java</code> instead of <code>which java</code>):</p>
<pre><code class="language-bash">java -version
javac -version
which java
/usr/libexec/java_home -V
echo "JAVA_HOME=&#36;{JAVA_HOME:-&lt;chua dat&gt;}"</code></pre>
<div class="out">$ java -version
openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)
$ javac -version
javac 21.0.9
$ which java
/usr/bin/java
$ /usr/libexec/java_home -V
Matching Java Virtual Machines (1):
    21.0.9 (arm64) "Homebrew" - "OpenJDK 21.0.9" /opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home
/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home
$ echo "JAVA_HOME=&#36;{JAVA_HOME:-&lt;chua dat&gt;}"
JAVA_HOME=&lt;chua dat&gt;</div>
<p>Measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — your machine will show another vendor name and other paths; what to look at is that <strong>the first two lines carry the same 21</strong>. How to read each line:</p>
<ul>
<li><code>java -version</code> and <code>javac -version</code> must have the same major number (here both 21). If they differ, <code>PATH</code> (the list of folders the operating system searches for commands, in order) points the two commands at two JDKs.</li>
<li><code>which java</code> prints <code>/usr/bin/java</code> while the JDK lives under <code>/opt/homebrew/…</code>: on macOS, <code>/usr/bin/java</code> is a "stub" file of the operating system that asks <code>java_home</code> (a macOS utility) which JDK to run. So on macOS you switch JDKs by setting the <code>JAVA_HOME</code> variable (an environment variable pointing at the JDK folder) — for example <code>export JAVA_HOME=&#36;(/usr/libexec/java_home -v 21)</code> (the <code>-v</code> flag filters by version, per <code>java_home -h</code>) — not by editing files in <code>/usr/bin</code>. The authoring machine has only one JDK, so the choice between 8 and 21 is described by that flag and was not run here.</li>
<li>The last line shows that the authoring machine has <em>not set</em> <code>JAVA_HOME</code> and everything still works: the <code>java</code> and <code>javac</code> commands find a JDK on their own. You only need the variable when a tool (Maven, Gradle, an IDE) asks for it.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You type <code>java</code></span><span class="lz-d">The shell searches the folders of PATH in order and takes the first <code>java</code> file it finds.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Which JDK does that file point to?</span><span class="lz-d">It may be the JDK itself, or (macOS) a stub that asks <code>java_home</code>, or it follows <code>JAVA_HOME</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The JVM starts</span><span class="lz-d">It loads classes and runs <code>main</code>. <code>javac</code> takes its own separate path — so check both.</span></div>
</div>
<p>About which version to install: this course runs every demo on <strong>JDK 21</strong> (an LTS version that has every feature the demos need). JDK 25 is the next LTS (released 16 Sep 2025); install it when you reach lessons 7.3 and 1.5, no need now. Where behavior differs between 21 and 25, the lesson says so with the JEP number; the authoring machine has only JDK 21, so points about 25 in this course are <em>descriptions taken from the JEP pages</em>, not output that was run. Any distribution will do (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…) because the core source is OpenJDK; the page <a href="https://openjdk.org/projects/jdk/21/">openjdk.org/projects/jdk/21</a> lists the features of version 21.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — you installed a new JDK but the terminal still uses the old one.</strong> A real situation students meet: after installing JDK 21, NetBeans runs 21 but a terminal that was already open still points at JDK 8, or <code>javac -version</code> prints 21 while <code>java -version</code> prints 8. The symptom is a program that compiles but will not run. The fix: <strong>open a new terminal</strong>, rerun the five commands above, and compare the two version lines. Do not poke at <code>PATH</code> before you know which command is being run (<code>which java</code> / <code>where java</code>).</p></div>

<h3>Step-by-step run 2 — run a single file with <code>java File.java</code></h3>
<p>Since JDK 11 (JEP 330), the <code>java</code> command runs a source file directly: no <code>javac</code> first, no <code>.class</code> file left behind. This is how <strong>every demo of this course runs</strong>, and also the handiest way to try an idea in a screen-sharing interview. Create the file <code>01-tep-don.java</code> (a file name starting with a digit still works in this mode; the classes inside are not <code>public</code>):</p>
<pre><code class="language-java">import java.util.Arrays;

class TepDon {
    public static void main(String[] args) {
        System.out.println("args        = " + Arrays.toString(args));
        System.out.println("nap boi     = " + TepDon.class.getClassLoader().getClass().getName());
        System.out.println("String boi  = " + String.class.getClassLoader());
        System.out.println("class.path  = '" + System.getProperty("java.class.path") + "'");
        System.out.println(new PhuTro().noi());
    }
}

class PhuTro {
    String noi() { return "lop thu hai trong cung tep, nap cung loader: " + getClass().getClassLoader().getClass().getSimpleName(); }
}</code></pre>
<p>Run it two ways: (a) as a single file; (b) compile into a <code>build</code> folder and run the class the usual way. Compare the two outputs:</p>
<pre><code class="language-bash">java 01-tep-don.java mot hai ba
ls TepDon.class
javac -d build 01-tep-don.java
ls build
java -cp build TepDon mot hai ba</code></pre>
<div class="out">$ java 01-tep-don.java mot hai ba
args        = [mot, hai, ba]
nap boi     = com.sun.tools.javac.launcher.Main$MemoryClassLoader
String boi  = null
class.path  = '.'
lop thu hai trong cung tep, nap cung loader: MemoryClassLoader
$ ls TepDon.class
ls: TepDon.class: No such file or directory
$ javac -d build 01-tep-don.java
$ ls build
PhuTro.class
TepDon.class
$ java -cp build TepDon mot hai ba
args        = [mot, hai, ba]
nap boi     = jdk.internal.loader.ClassLoaders$AppClassLoader
String boi  = null
class.path  = 'build'
lop thu hai trong cung tep, nap cung loader: AppClassLoader</div>
<p>Reading the result. (1) The three words after the file name become <code>args</code> — like in any Java program. (2) Running a single file <em>does not create</em> <code>TepDon.class</code>: the class exists only in memory. (3) The "nap boi" line (Vietnamese for "loaded by") shows that the same class is loaded by <strong>two different classloaders</strong>: in single-file mode it is <code>MemoryClassLoader</code> (a loader that loads classes from memory, created by the single-file launcher), while the normal run uses <code>AppClassLoader</code> (the application class loader). What a classloader is will be covered in lesson 1.2; for now just remember: <em>single-file is a different way of running, not a "mini Java"</em>. (4) <code>String boi = null</code> is not an error: core classes like <code>String</code> are loaded by the bootstrap loader, which Java represents as <code>null</code>. (5) One file may contain several classes (<code>PhuTro</code> here), but there is a rule for which class runs:</p>
<pre><code class="language-java">class TroGiup {
    static String chao() { return "xin chao tu TroGiup"; }
}

class ChayChinh {
    public static void main(String[] args) {
        System.out.println(TroGiup.chao());
    }
}</code></pre>
<div class="out">$ java 08-lop-dau-tien.java
error: can't find main(String[]) method in class: TroGiup
(ma thoat: 1)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting a helper class first in the file.</strong> Single-file mode runs the <strong>first class</strong> in the file and demands that it has <code>main</code>. Above, <code>TroGiup</code> comes first, so you get the error, even though <code>ChayChinh</code> right below it has a perfectly good <code>main</code>. The fix: put the class with <code>main</code> first. Students hit this when they paste a "utility" class at the top of the file and conclude the JDK is broken.</p></div>
<p>Two more kinds of failure you will meet: compile errors and run-time errors. In single-file mode a compile error is printed at once and the command ends with exit code 1; a run-time error prints a <em>stack trace</em> (the list of function calls that led to the error):</p>
<pre><code class="language-java">class NganXep {
    static void sau() {
        new Throwable("dau vet o day").printStackTrace(System.out);
    }
    public static void main(String[] args) {
        sau();
    }
}</code></pre>
<div class="out">$ java 02-loi-bien-dich.java
02-loi-bien-dich.java:3: error: incompatible types: String cannot be converted to int
        int x = "xin chao";
                ^
1 error
error: compilation failed
(ma thoat: 1)
$ java 03-ngan-xep.java
java.lang.Throwable: dau vet o day
	at NganXep.sau(03-ngan-xep.java:3)
	at NganXep.main(03-ngan-xep.java:6)
	at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
	at java.base/java.lang.reflect.Method.invoke(Method.java:580)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.execute(Main.java:484)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.run(Main.java:208)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.main(Main.java:135)</div>
<p>(The file <code>02-loi-bien-dich.java</code> holds one deliberately wrong line: <code>int x = "xin chao";</code>.) Two things to remember: a compile error happens <em>before</em> the program runs a single line, and <code>javac</code> points at the exact wrong column with the <code>^</code> sign.</p>

<h3>Inside the JDK: what <code>java File.java</code> really does</h3>
<p>The stack trace above is the evidence; read it bottom-up like a diary: <code>launcher.Main.main</code> (line 135) calls <code>run</code> (line 208), which calls <code>execute</code> (line 484); <code>execute</code> uses <strong>reflection</strong> (<code>Method.invoke</code> — calling a function by name at run time) to call the <code>main</code> of your class (<code>NganXep.main</code>). The class <code>com.sun.tools.javac.launcher.Main</code> lives in the module <code>jdk.compiler</code> — the very module that holds the <code>javac</code> compiler. So <code>java File.java</code> uses the compiler already in the JDK to compile the file <em>in memory</em>, loads the result with <code>MemoryClassLoader</code>, then calls <code>main</code> by reflection. (Line numbers such as 484 belong to JDK 21.0.9 on the authoring machine; other builds may differ.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the .java file</span><span class="lz-d">The single-file launcher (<code>launcher.Main</code>, module <code>jdk.compiler</code>) reads the source.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compile in memory</span><span class="lz-d">A compile error stops here: <code>error: compilation failed</code>, exit code 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Load with <code>MemoryClassLoader</code></span><span class="lz-d">No <code>.class</code> file on disk; the class lives in memory.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Call <code>main</code> by reflection</span><span class="lz-d">It takes the <strong>first</strong> class of the file; with no <code>main</code> it says "can't find main(String[])".</span></div>
</div>
<p>Limits to know: on JDK 21, single-file mode accepts only <strong>one</strong> source file; running a multi-file program directly arrives in JDK 22 (JEP 458). JDK 25 (JEP 512) lets you write <code>void main()</code> without declaring a class; on JDK 21 that is only a <em>preview</em> feature (JEP 445), so this course does not use it. These two points are described from the JEP pages and could not be run on the authoring machine.</p>
<p>Compared with Node.js: <code>node file.js</code> also runs a file immediately. The difference is that Java <strong>compiles first and runs afterwards</strong>, so a type mistake (like assigning a string to an <code>int</code>) is stopped before the program runs a single line, while JavaScript only shows the error when that line is actually reached.</p>

<h3>Step-by-step run 3 — <code>jshell</code>: try one line without a file</h3>
<p><code>jshell</code> (JEP 222, since JDK 9) is Java's REPL (read–eval–print loop): you type an expression or a statement, Java runs it and prints the result at once, with no class and no <code>main</code>. Perfect for checking a small question ("what does <code>Integer.valueOf(1000) == Integer.valueOf(1000)</code> give?") in a few seconds. Type <code>jshell</code>, then the lines below one by one (the authoring run fed the file <code>04-jshell.jsh</code> through stdin, so the <code>jshell&gt;</code> prompts appear as if you had typed by hand):</p>
<pre><code class="language-text">int a = 127
Integer.valueOf(a) == Integer.valueOf(127)
Integer.valueOf(1000) == Integer.valueOf(1000)
var m = new java.util.HashMap&lt;String,Integer&gt;()
m.put("a", 1)
m
String.valueOf(0.1 + 0.2)
int chia(int x, int y) { return x / y; }
chia(7, 2)
chia(1, 0)
/exit</code></pre>
<div class="out">$ jshell --feedback normal &lt; 04-jshell.jsh
|  Welcome to JShell -- Version 21.0.9
|  For an introduction type: /help intro

jshell>  a ==> 127

jshell>  $2 ==> true

jshell>  $3 ==> false

jshell>  m ==> {}

jshell>  $5 ==> null

jshell>  m ==> {a=1}

jshell>  $7 ==> "0.30000000000000004"
…
jshell>  |  created method chia(int,int)

jshell>  $10 ==> 3

jshell>  |  Exception java.lang.ArithmeticException: / by zero
|        at chia (#9:1)
|        at (#11:1)</div>
<p>Reading the result: <code>a ==&gt; 127</code> is the variable just created. An expression you did not name gets an automatic name from jshell, <code>$2</code>, <code>$3</code>…: <code>$2 ==&gt; true</code> (127 compared with <code>==</code> gives <code>true</code>) while <code>$3 ==&gt; false</code> (1000 gives <code>false</code>) — an "oh!" moment that chapter 2 explains down to the source code. <code>m.put("a", 1)</code> returns <code>null</code> (the old value of key <code>a</code> — there was none), so that line shows <code>$5 ==&gt; null</code>. The <code>/ by zero</code> error does not make jshell quit: it prints the trace and you can keep typing. A command that starts with <code>/</code> belongs to jshell itself (<code>/vars</code> lists variables, <code>/exit</code> quits).</p>
<div class="callout warn"><p>jshell is good for <strong>trying an expression</strong>, not for proving anything about multithreading or performance: each line is wrapped and run in the tool's own way, and a tiny program on its first run is not yet "warm" (lessons 1.5, 12.1). To be sure of something, write it as a <code>.java</code> file and run it several times.</p></div>

<h3>The diagnostic toolbox that ships with the JDK</h3>
<p>When a Java service is slow or hung, most companies <strong>do not let you install anything on the production machine</strong>. What sets Java apart from many platforms is that the diagnostic tools are already in the JDK and attach to a <em>running</em> process through its process id (PID), with no restart. The list below goes "symptom → tool" (the parentheses name the lesson that teaches it in depth):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"I want to see what the compiler produced" → <code>javap</code></div><div class="lz-nsub">Shows a class's bytecode (lesson 1.1). Needs no running process.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Which JVMs are running? Which flags are on?" → <code>jps</code>, <code>jcmd</code>, <code>jinfo</code></div><div class="lz-nsub"><code>jcmd</code> is the "Swiss army knife": one command sends many kinds of requests to a running JVM (lessons 1.3, 12.x).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"The service hangs or CPU is at 100 %" → <code>jstack</code> / <code>jcmd … Thread.print</code></div><div class="lz-nsub">A snapshot of every thread and its state (a thread dump; lessons 8.1, 10.1, 12.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"Is GC cleaning too much?" → <code>jstat</code>, the GC log</div><div class="lz-nsub">The number and duration of collections in each memory area (lesson 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"Memory keeps growing / <code>OutOfMemoryError</code>" → <code>jcmd GC.class_histogram</code>, a heap dump</div><div class="lz-nsub">Who holds the most objects (lesson 12.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">"Where and when is it slow?" → <code>jfr</code> (Flight Recorder)</div><div class="lz-nsub">Records events at low cost, then reads them from the command line or Mission Control (lesson 12.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">"Which internal APIs does the project use? Trim the JDK?" → <code>jdeps</code>, <code>jdeprscan</code>, <code>jlink</code></div><div class="lz-nsub">Dependency analysis and Java upgrades (lessons 7.2, 7.3).</div></div></div>
</div>
<p>Try it right now: the program below starts a thread named <code>ctcache-worker</code> (naming threads is a good habit: thread dumps become readable), then calls the tools on <em>itself</em> using its own PID. Since lesson (1/2) already ran <code>VM.version</code>, <code>VM.flags</code>, <code>Thread.print</code> and Spring Boot 2.6 already ran <code>GC.heap_info</code>, <code>GC.class_histogram</code>, here we use other tools. A shortened excerpt (the full version is the file <code>05-cong-cu-chan-doan.java</code>):</p>
<pre><code class="language-java">class CongCuChanDoan {
    static List&lt;String&gt; chay(String... lenh) throws Exception {
        Process p = new ProcessBuilder(lenh).redirectErrorStream(true).start();
        List&lt;String&gt; dong = new ArrayList&lt;&gt;();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            String l;
            while ((l = r.readLine()) != null) dong.add(l);
        }
        p.waitFor();
        return dong;
    }

    public static void main(String[] a) throws Exception {
        Thread w = new Thread(() -&gt; {
            try { Thread.sleep(20_000); } catch (InterruptedException e) { }
        }, "ctcache-worker");
        w.setDaemon(true);
        w.start();
        String pid = String.valueOf(ProcessHandle.current().pid());
        // ... then call: jps -l, jcmd pid VM.uptime, jcmd pid help, jinfo -flag ..., jstat -gcutil pid, jstack pid
    }
}</code></pre>
<div class="out">$ jps -l   (chi dong cua tien trinh nay)
  19679 jdk.compiler/com.sun.tools.javac.launcher.Main
$ jcmd &lt;pid&gt; VM.uptime
  0.655 s
$ jcmd &lt;pid&gt; help   -&gt; 52 dong lenh; 12 dong dau:
  The following commands are available:
  Compiler.CodeHeap_Analytics
  Compiler.codecache
  Compiler.codelist
  Compiler.directives_add
  Compiler.directives_clear
  Compiler.directives_print
  Compiler.directives_remove
  Compiler.queue
  GC.class_histogram
  GC.finalizer_info
  GC.heap_dump
$ jinfo -flag UseG1GC &lt;pid&gt;
  -XX:+UseG1GC
$ jinfo -flag UseCompressedOops &lt;pid&gt;
  -XX:+UseCompressedOops
$ jstat -gcutil &lt;pid&gt;
    S0     S1     E      O      M     CCS    YGC     YGCT     FGC    FGCT     CGC    CGCT       GCT   
       - 100.00  14.29   0.39  98.02  93.04      1     0.004     0     0.000     0     0.000     0.004
$ jstack &lt;pid&gt;   (khoi cua luong ctcache-worker)
  "ctcache-worker" #28 [41987] daemon prio=5 os_prio=31 cpu=0.18ms elapsed=0.86s
     java.lang.Thread.State: TIMED_WAITING (sleeping)
  	at java.lang.Thread.sleep0(java.base@21.0.9/Native Method)
  	at java.lang.Thread.sleep(java.base@21.0.9/Thread.java:509)
  	at CongCuChanDoan.lambda$main$0(05-cong-cu-chan-doan.java:25)</div>
<p>The PID, <code>uptime</code> and memory percentages come from one run on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours will differ. What to take away:</p>
<ul>
<li><strong><code>jps -l</code> does not show your class name</strong> but <code>jdk.compiler/com.sun.tools.javac.launcher.Main</code> — because the process that is really running is the single-file launcher from above. For a service started with <code>-jar</code> or a normal class, you will see the jar name or the main class name. Knowing this saves you from "where is my program?".</li>
<li><code>jcmd &lt;pid&gt; help</code> prints 52 lines on this JVM (JDK 21.0.9): <strong>49 commands</strong> plus a title line, a blank line and a closing hint line (counted by the file <code>10-dem-lenh-jcmd.java</code>). The list depends on the version, so when you forget, run <code>help</code> instead of trusting memory or a blog.</li>
<li><code>jinfo -flag UseG1GC</code> tells you <strong>the JVM is really using G1</strong> (the default GC on this machine), without opening any configuration. The same way checks any <code>-XX</code> flag.</li>
<li><code>jstat -gcutil</code> prints one row of numbers per memory area: column <code>E</code> is the percentage of Eden used, <code>O</code> the Old area, <code>YGC</code> the number of young collections, <code>YGCT</code> their total time (seconds). Here <code>YGC = 1</code>: only one collection so far. Lesson 1.4 reads every column closely.</li>
<li><code>jstack</code> shows your named thread in state <code>TIMED_WAITING (sleeping)</code>, inside <code>Thread.sleep</code>, and <em>which line of your code</em> (<code>05-cong-cu-chan-doan.java:25</code>) put it there. That is why you name threads: with default names like <code>Thread-0</code>, a thread dump of 200 threads is unreadable.</li>
</ul>
<p>The last tool, <code>jfr</code>, is <strong>not on <code>PATH</code></strong> on the authoring machine even though <code>java</code> and <code>jcmd</code> can be called: so lessons often call it by its full path. The lines below take the JDK folder from <code>java_home</code> (a macOS way) and let <code>jfr help</code> list the sub-commands:</p>
<div class="out">$ which jfr
(jfr khong nam tren PATH)
$ "&#36;(/usr/libexec/java_home)/bin/jfr" help
Tool for working with Flight Recorder files

 jfr print [--xml|--json]
           [--categories &lt;filter&gt;]
           [--events &lt;filter&gt;]
           [--stack-depth &lt;depth&gt;]
           &lt;file&gt;
     Print contents of a recording file. See 'jfr help print' for details.
…
 jfr summary &lt;file&gt;
     Display general information about a recording file (.jfr)</div>
<p>These tools are not "separate software": they are <em>modules</em> of the JDK. The command below shows which module holds <code>javac</code>, <code>jcmd</code>, <code>jfr</code>, <code>jshell</code>, <code>jdeps</code>, <code>jlink</code> (the name <code>jdk.jcmd</code> also appeared in the line <code>jdk.jcmd/sun.tools.jps.Jps</code> of an earlier <code>jps</code> run):</p>
<div class="out">$ java --list-modules | grep -E "^jdk.(compiler|jcmd|jfr|jshell|jdeps|jlink)@"
jdk.compiler@21.0.9
jdk.jcmd@21.0.9
jdk.jdeps@21.0.9
jdk.jfr@21.0.9
jdk.jlink@21.0.9
jdk.jshell@21.0.9
$ java --list-modules | wc -l
      69</div>
<p>The practical consequence is in "How it works at a company" below: a Docker image that has only the "run part" (without these modules) <strong>has no <code>jcmd</code> to use</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — restart first, diagnose later.</strong> Many people's reflex when a service hangs is to restart it. A restart destroys the evidence: the stuck threads, the swollen heap. The rule of the trade: <strong>capture first, restart afterwards</strong> — at least one thread dump (two or three a few seconds apart if possible) before you kill the process. An attaching tool must run on the <em>same machine as the same user</em> as the process (per the <code>jcmd</code> documentation), so practice this routine on your own machine.</p></div>
<div class="callout danger"><p><strong>A real incident — Equifax, 2017.</strong> Equifax was breached through the vulnerability <a href="https://nvd.nist.gov/vuln/detail/CVE-2017-5638">CVE-2017-5638</a> in Apache Struts (a Java framework) that they had not patched. The lesson is not about Java but about a habit: <strong>you must know exactly which version of what you are running</strong> before anyone asks. For the JDK, the first step is the very commands you just ran in "Run 1" (and <code>jcmd &lt;pid&gt; VM.version</code> for a running process); for libraries it is the project's dependency list. This course does not teach about that vulnerability; it teaches you the tools to answer "which version is running" in a minute.</p></div>
<p>Compared with Node.js: on your VPS, <code>node --version</code> and <code>npm ls</code> answer "which version". Java has two layers to check (the JDK and the libraries), and a running process can differ from the JDK you think it uses — so check against the process itself, not against memory.</p>

<h3>The weekly rhythm — and how to self-check against real output</h3>
<p>The course has 14 chapters; each teaching lesson comes with a lab and an end-of-chapter quiz. Below is the <strong>author's suggestion</strong> (not a research figure): each week follows the same loop; dense chapters like concurrency (8–10) may take more than a week each, chapters 0 and 11 are lighter. Going slowly while typing it yourself beats going fast while only reading.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Read</span><span class="lz-t">One lesson, run nothing yet</span><span class="lz-d">Read it all and write down the "why" questions you cannot answer yet.</span></div>
<div class="lz-step"><span class="lz-k">2 · Predict</span><span class="lz-t">Write your prediction before running</span><span class="lz-d">For each program, write on paper the output you expect.</span></div>
<div class="lz-step"><span class="lz-k">3 · Type &amp; run</span><span class="lz-t">By hand, on your machine</span><span class="lz-d"><code>java Name.java &gt; name.out</code>; do not paste ready-made code.</span></div>
<div class="lz-step"><span class="lz-k">4 · Compare</span><span class="lz-t"><code>diff</code> your prediction against the result</span><span class="lz-d">Each wrong line is a place where your understanding is off — the most valuable place to study.</span></div>
<div class="lz-step"><span class="lz-k">5 · Change</span><span class="lz-t">One "what if…" question</span><span class="lz-d">Edit a parameter or a line, predict, rerun.</span></div>
<div class="lz-step"><span class="lz-k">6 · Build</span><span class="lz-t">Lab + 🛠 CTCache project milestone</span><span class="lz-d">Apply it to your own capstone topic; do the chapter quiz before the next chapter.</span></div>
</div>
<p>Steps 2–4 are the part many people skip, yet they are exactly how you <strong>self-check against real output</strong>: you need nobody to grade you, the machine says right or wrong at once. Try one round with six integer and character calculations. Predict first (here the "prediction" has one deliberate mistake so you can see what <code>diff</code> does):</p>
<pre><code class="language-java">class TuKiem {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(-7 / 2);
        System.out.println(-7 % 3);
        System.out.println('a' + 1);
        System.out.println((char) ('a' + 1));
        System.out.println(1 / 2.0);
    }
}</code></pre>
<pre><code class="language-bash">java 07-tu-kiem.java &gt; 07-that.out
diff 07-du-doan.guess 07-that.out
cat 07-that.out</code></pre>
<div class="out">$ java 07-tu-kiem.java &gt; 07-that.out
$ diff 07-du-doan.guess 07-that.out
2c2
&lt; -4
---
&gt; -3
(ma thoat diff: 1)
$ cat 07-that.out
3
-3
-1
98
b
0.5</div>
<p><code>diff</code> points at exactly line 2: you guessed <code>-4</code> (rounding down like floor division in some languages), but Java <strong>truncates toward zero</strong>, so <code>-7 / 2</code> gives <code>-3</code>; and <code>-7 % 3</code> gives <code>-1</code> (the remainder takes the sign of the dividend). One wrong line here points straight at a concept to revisit — far cheaper than discovering it in an interview.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the output in the lesson and thinking you checked.</strong> The output in this lesson belongs to the <em>authoring machine</em>. Looking at it only shows "the author ran it". You learn when <strong>you</strong> run it on your machine and compare. Tell two kinds of lines apart when comparing: lines that <em>depend on the machine or the moment</em> (PID, <code>uptime</code>, core count, memory percentages, vendor name) may differ; lines that are a <em>logical result</em> (<code>true</code>/<code>false</code>, <code>-3</code>, a thread state name) must match. If a logical line differs, there are three usual causes: the code you typed differs, the JDK version differs, or the result depends on timing/threads by nature — for that third kind, the lesson will say "run it several times".</p></div>
<p>Two last notes on the rhythm: (1) every chapter has a <em>🛠 project milestone</em> applied to CTCache (reread <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson (1/2)</a> to choose and register your topic); chapter 0 has <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a>; (2) when you want to check a claim instead of trusting it, go back to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">lesson 0.1</a> — how to read the JDK source, the JLS, the JVMS and JEPs.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Write the JDK version where the whole team sees it</strong>: the README, the CI configuration, the Dockerfile. "It works on my machine" is often caused by different JDKs; aligning the version is the first job when you join a project.</li>
<li><strong>Diagnosing in a container</strong>: the Java process is often PID 1 in its own container, and an attaching tool must run <em>inside the same container</em> (for example <code>docker exec</code> into the container and then run <code>jcmd 1 Thread.print</code> — a commonly used approach, not run here). An image that has only the run part (or one built with <code>jlink</code> that lacks the modules <code>jdk.jcmd</code>, <code>jdk.jfr</code>) has no such tools — the operations team must decide ahead of time: use an image with a JDK, add the modules, or turn on JFR recording at startup (lesson 12.2).</li>
<li><strong>The thread-dump habit</strong>: name your threads, capture several dumps a few seconds apart, and save them as files with a timestamp before restarting.</li>
<li><strong>Java code review</strong> usually looks at: are the keys in a <code>HashMap</code> immutable, is multithreaded code safely published, are resources closed — things the later chapters teach; reading this lesson is so that your machine is ready to try each of them.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 · (Fresher) "You have both JDK 8 and JDK 21 installed. How do you know which one you are running, and why must <code>java</code> and <code>javac</code> be the same version?"</strong></p>
<ul>
<li><em>Model answer:</em> run <code>java -version</code> and <code>javac -version</code>, add <code>which java</code> (Windows: <code>where java</code>) to see which command is being run, and check <code>JAVA_HOME</code>. The two should have the same major number; if not, <code>PATH</code> points at two JDKs.</li>
<li><em>"Why" follow-up:</em> "What if <code>javac</code> is 21 and <code>java</code> is 8?" — <code>javac</code> 21 writes class-file version 65 by default, and JVM 8 only understands up to 52, so it refuses to load it. To compile with a newer JDK but run on an older JVM, use <code>javac --release 8</code> (see lesson (1/2)).</li>
<li><em>Common mistake:</em> checking only <code>java -version</code> and concluding the environment is right.</li>
</ul>
<p><strong>2 · (1–2 years) "A <code>.java</code> file has two classes and you run <code>java File.java</code>. Which class runs?"</strong></p>
<ul>
<li><em>Model answer:</em> the <strong>first</strong> class in the file, and it must have <code>main(String[])</code>; otherwise the command reports "can't find main(String[]) method in class", even if the second class has a <code>main</code>.</li>
<li><em>Follow-up:</em> "Which classloader loads that class, and is it the same as running from a <code>.class</code>?" — no: in single-file mode it is <code>MemoryClassLoader</code>, created by the launcher, while a normal run uses <code>AppClassLoader</code>; I printed both and compared. That is why single-file is a quick-try tool, not a way to package a product.</li>
<li><em>Common mistake:</em> saying "single-file mode interprets the source" — wrong: it still <em>compiles</em> to bytecode, only keeping it in memory.</li>
</ul>
<p><strong>3 · (1–2 years) "How do you see which GC a running JVM uses without restarting it, and why does the maximum heap still have a number when you did not set <code>-Xmx</code>?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>jcmd &lt;pid&gt; VM.flags</code> or <code>jinfo -flag UseG1GC &lt;pid&gt;</code> shows the flags in effect (on my machine, G1).</li>
<li><em>Follow-up:</em> "Where does that heap number come from?" — the JVM chooses it from the machine's memory (a mechanism called ergonomics, self-tuning from the configuration); running <code>VM.flags</code> shows the concrete <code>MaxHeapSize</code>. In a container the value follows the container's limit (see <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a> on <code>-Xmx</code> and containers).</li>
<li><em>Common mistake:</em> stating "Java always takes a quarter of RAM" as a law; that is a default measured on one particular setup (<code>MaxRAMPercentage = 25</code> on the authoring machine), not a rule.</li>
</ul>
<p><strong>4 · (3–4 years) "A Java service in Docker on a VPS hangs. You SSH into the host and run <code>jstack</code> with the PID you see from <code>ps</code>, but it cannot attach. Why, and what do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> an attaching tool must run on the same machine and as the same user as the process, and a PID inside a container differs from the PID on the host. The usual approach is to run the tool <em>inside</em> the container with <code>docker exec</code> (the Java PID is often 1) — provided the image has a JDK.</li>
<li><em>Follow-up:</em> "What if your image has no <code>jcmd</code>?" — an image built with <code>jlink</code>, or one that has only the run part, may lack the module <code>jdk.jcmd</code>; you must prepare when designing the image (add the module, or use a JDK image in environments that need diagnosis, or turn on JFR from startup).</li>
<li><em>Common mistake:</em> restarting the container immediately for a "quick fix", losing all the evidence.</li>
</ul>
<p><strong>5 · (3–4 years) "You said something about the JVM in this interview. How do I know it is true and not something you read in a blog?"</strong></p>
<ul>
<li><em>Model answer:</em> I write a small program run with <code>java Name.java</code>, record the JDK version, run it and copy the output; for what is a contract of the language I check the JLS/JVMS, for what is a feature I check the JEP page, for what is an implementation detail I read the OpenJDK source.</li>
<li><em>Follow-up:</em> "Is one run enough for something about threads or performance?" — no; results that depend on timing need many runs, and benchmarks need warm-up (lesson 12.1); I only say "one run on this machine showed…".</li>
<li><em>Common mistake:</em> quoting someone else's number ("3 times faster") without knowing the conditions of the measurement.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the five commands from "Run 1" on your machine; copy the two version lines and the <code>which java</code> (or <code>where java</code>) path. If you also have JDK 8, try switching to 21 with <code>JAVA_HOME</code> and check again.</li>
<li>Type in <code>01-tep-don.java</code>, run <code>java 01-tep-don.java mot hai ba</code>, then <code>javac -d build 01-tep-don.java</code> and <code>java -cp build TepDon mot hai ba</code>; write down the two "nap boi" lines. Then paste the class <code>TroGiup</code> (as in <code>08-lop-dau-tien.java</code>) at the top of the first file and rerun to see the error message yourself.</li>
<li>Open <code>jshell</code>, type the first five lines of <code>04-jshell.jsh</code> and add a line of your own (for example <code>Integer.valueOf(128) == Integer.valueOf(128)</code>); <strong>predict</strong> every result first.</li>
<li>Run <code>java 05-cong-cu-chan-doan.java</code>; find the thread name <code>ctcache-worker</code> and its state in the output. Then change <code>20_000</code> to <code>200</code> in <code>Thread.sleep</code>, <strong>predict</strong> what the <code>jstack</code> block will look like, rerun and explain (authoring machine: the run with 200 printed only the header line, with no thread block, because the thread had ended before <code>jstack</code> took its snapshot).</li>
<li>Type in <code>07-tu-kiem.java</code>, <strong>write</strong> your six-line prediction into a file <code>du-doan.txt</code> of your own, then run <code>diff du-doan.txt 07-that.out</code> (after creating <code>07-that.out</code> with the command in the lesson).</li>
</ol><p><strong>Done when:</strong> you have two version lines with the same major number, two different "nap boi" lines (<code>MemoryClassLoader</code> and <code>AppClassLoader</code>), a <code>jstack</code> line showing the thread <code>ctcache-worker</code> in state <code>TIMED_WAITING (sleeping)</code>, you can explain why that block disappears when the sleep is only 200 ms, and your <code>diff</code> points out at least one line you guessed wrong (or prints nothing if you guessed all six right).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JDK (Java Development Kit)</span><span class="v">The package you install: the JVM, the standard library, <code>javac</code> and the diagnostic tools.</span></div>
<div class="kv"><span class="k">Source launcher (single-file launcher)</span><span class="v">The part of <code>java</code> that compiles a <code>.java</code> file in memory and then runs it (JEP 330).</span></div>
<div class="kv"><span class="k">Classloader</span><span class="v">The component that brings classes into the JVM; single-file mode uses <code>MemoryClassLoader</code>, a normal run uses <code>AppClassLoader</code>.</span></div>
<div class="kv"><span class="k">REPL / jshell (read–eval–print loop)</span><span class="v">A tool to type Java one line at a time and see the result at once (JEP 222).</span></div>
<div class="kv"><span class="k">PID (process id)</span><span class="v">The number that <code>jcmd</code>, <code>jstack</code>, <code>jstat</code> use to attach to the right process.</span></div>
<div class="kv"><span class="k">Thread dump</span><span class="v">A list of every thread, its state and the line of code it is on; taken with <code>jstack</code> or <code>jcmd Thread.print</code>.</span></div>
<div class="kv"><span class="k">Stack trace</span><span class="v">The chain of function calls leading to a point or an error; read bottom-up like a diary.</span></div>
<div class="kv"><span class="k">JFR (Java Flight Recorder)</span><span class="v">A low-cost event recorder inside the JVM, read back with <code>jfr</code> or Mission Control.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>This course builds "floor 3" (internal mechanisms, with measurements); the foundation in PRO192, Spring Boot and OS for Developers only needs rereading when you cannot answer the "why" question.</li>
<li>Check the environment with <code>java -version</code> and <code>javac -version</code> having the same major number, plus <code>which java</code>; every course demo runs on JDK 21, and JDK 25 is the next LTS.</li>
<li><code>java File.java</code> compiles in memory, loads with <code>MemoryClassLoader</code>, and calls <code>main</code> of the <strong>first</strong> class by reflection; JDK 21 accepts one file only, multiple files arrive in JDK 22.</li>
<li><code>jshell</code> is good for trying one expression, not for proving something about threads or performance.</li>
<li>The JDK ships <code>jps</code>, <code>jcmd</code>, <code>jinfo</code>, <code>jstat</code>, <code>jstack</code>, <code>jfr</code>, <code>javap</code>, <code>jdeps</code>, <code>jlink</code>; name your threads so thread dumps are readable; capture first, restart afterwards.</li>
<li>The rhythm: read → predict → type and run → <code>diff</code> → change one parameter → lab and project milestone; comparing real output on your own machine is what self-checking means.</li>
</ul>

<h3>📚 Full documentation</h3>
<p>Official tools and documents for this lesson. Books are named only (no link): <em>Java Concurrency in Practice</em> (Goetz et al.) for concurrency, <em>Effective Java</em> (Bloch) for good Java habits.</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">The java command (JDK 21)</span><span class="lc-sub">The official manual page of the java command: single-file mode, the flags, how classes are found.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/330" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 330 — Launch Single-File Source-Code Programs</span><span class="lc-sub">The specification of java File.java: the first-class rule and in-memory compilation.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jshell.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">jshell (JDK 21)</span><span class="lc-sub">The /vars and /exit commands, the feedback modes and how to load a file into jshell.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">jcmd (JDK 21)</span><span class="lc-sub">How to send diagnostic commands to a running JVM, and the same-machine, same-user condition.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstat.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">jstat (JDK 21)</span><span class="lc-sub">The meaning of every column of jstat -gcutil and the other options.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Guide (JDK 21)</span><span class="lc-sub">The official handbook for JVM problems: hangs, OutOfMemoryError, process crashes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Bản đồ và bộ đồ nghề</span>
<h2>Trước khi đi sâu: biết mình đã học gì ở đâu, thử máy của bạn, và dùng bộ đồ nghề có sẵn trong JDK để tự kiểm mọi điều</h2>
<p class="lead">Bài (1/2) cho bạn bức tranh cả khoá. Bài này làm ba việc thực tế: (1) cho bạn <strong>bản đồ</strong> — bài nào trên web đã dạy phần nào của Java, và khoá này đi sâu thêm ở chỗ nào, để bạn không học lại thứ đã biết và không bỏ sót thứ chưa biết; (2) <strong>kiểm và chạy thử máy bạn</strong>: bạn đang dùng JDK nào, chạy một tệp bằng <code>java File.java</code>, thử từng dòng bằng <code>jshell</code>; (3) giới thiệu <strong>bộ công cụ chẩn đoán</strong> đi kèm JDK và <strong>nhịp học mỗi tuần</strong> với cách tự kiểm bằng output thật. Xong bài này, máy bạn sẵn sàng cho mọi demo ở chương 1 trở đi.</p>

<h3>Bản đồ: bài nào trên web đã dạy gì — khoá này thêm gì</h3>
<p>Bạn đã học Java ở nhiều nơi: môn PRO192 (Java OOP — lập trình hướng đối tượng), LAB211, CSD201, chương "Java hiện đại" của khoá Spring Boot, khoá "HĐH cho lập trình viên"… Mỗi nơi dạy Java ở một <strong>độ sâu</strong> khác nhau. Hình dung ba tầng của một toà nhà: tầng dưới là <em>biết dùng</em>, tầng giữa là <em>biết vì sao dùng thế</em>, tầng trên cùng là <em>biết nó chạy ra sao bên trong và đo được</em>. Khoá này xây tầng trên cùng.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 — cơ chế bên trong (khoá này)</span><span class="lz-v">Đọc mã nguồn JDK, bytecode, vùng nhớ, <code>HashMap.putVal</code>, hàng đợi của <code>ThreadPoolExecutor</code>; chạy thí nghiệm để chứng minh; đo và chẩn đoán bằng JFR, <code>jstack</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — dùng đúng và hiểu lý do (Spring Boot chương 1–2, bài tập "Chuyên sâu" của PRO192)</span><span class="lz-v">Record, stream, <code>Optional</code>, thread và executor cơ bản, race condition, GC mức nhập môn: đủ để viết một dịch vụ Spring Boot.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — biết dùng (PRO192, LAB211, CSD201)</span><span class="lz-v">Lớp, kế thừa, interface, exception, collection cơ bản, file, cấu trúc dữ liệu và thuật toán.</span></div>
</div>
<p>Bảng dưới đây là bản đồ cả khoá. Cột giữa là nơi trên web đã dạy phần nền (bấm để đọc lại nếu quên); cột phải là điều khoá này thêm. Các bài của khoá này (số 1.1, 3.2…) sẽ lần lượt xuất hiện, nên ở đây ghi theo số bài.</p>
<table>
<thead><tr><th>Chương của khoá này</th><th>Đã học ở đâu (chỉ để đọc lại)</th><th>Khoá này đi sâu thêm</th></tr></thead>
<tbody>
<tr><td>1 · JVM bên trong</td><td><a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs5-on">PRO192 CS.5</a> (bài tập bytecode, thứ tự khởi tạo, JIT); <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a> (vùng nhớ, GC cơ bản); <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-4-allocator">OS for Devs 7.4</a> (bộ cấp phát)</td><td>Cấu trúc tệp class và <code>javap -v</code>, ba classloader, header đối tượng và cỡ đối tượng đo thật, G1 và ZGC, đọc log <code>-Xlog:gc</code>, JIT nhiều tầng.</td></tr>
<tr><td>2 · Kiểu dữ liệu, String</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot 1.5</a> (equals/hashCode); <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a> (săn lỗi equals)</td><td>Integer cache đọc từ <code>IntegerCache</code>, BigDecimal, <code>String</code> pool và compact strings, compareTo nhất quán với equals.</td></tr>
<tr><td>3 · Collections</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot 1.5</a> (chọn List/Set/Map, "bên trong HashMap" mức nhập môn); <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 load factor</a></td><td>Đọc từng hàm của <code>HashMap.java</code>, thí nghiệm xem bảng băm thật, treeify; <code>ConcurrentHashMap</code> từ mã nguồn; LRU.</td></tr>
<tr><td>4 · Generics, reflection, proxy</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>; <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a> (proxy AOP)</td><td>Bridge method, reflection và <code>MethodHandle</code>, tự viết annotation và mini DI + mini <code>@Transactional</code>.</td></tr>
<tr><td>5 · Exception, I/O, NIO</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a>; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-9-1-file-io">PRO192 9.1</a>; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-10-3-epoll">OS for Devs 10.3</a> (epoll)</td><td>Chi phí stack trace, <code>ByteBuffer</code>, <code>Selector</code>; máy chủ NIO chạy thật.</td></tr>
<tr><td>6 · Lambda, Stream</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>; <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a></td><td><code>invokedynamic</code>, <code>Spliterator</code>, Collector tự viết.</td></tr>
<tr><td>7 · Java 8 → 27</td><td><a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc code cũ 7.1</a> (8 → 17)</td><td>Bảng theo JEP, 17 → 21 → 25, module, kế hoạch nâng cấp có kiểm thử.</td></tr>
<tr><td>8–10 · Đa luồng</td><td><a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-4-race-condition">2.4</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">2.5</a>; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-3-semaphore">OS for Devs 5.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">6.1</a></td><td>happens-before theo JLS, <code>synchronized</code> và AQS, CAS, <code>ThreadPoolExecutor</code> từ mã nguồn, <code>CompletableFuture</code>, virtual thread bên trong.</td></tr>
<tr><td>11 · Mẫu thiết kế</td><td><a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a> (SOLID)</td><td>Tìm các mẫu ngay trong mã nguồn JDK.</td></tr>
<tr><td>12 · Hiệu năng, chẩn đoán</td><td><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">OS for Devs 15.8</a> (benchmark), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-7-profiler">15.7</a>; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Debug 8.4</a> (rò rỉ bộ nhớ)</td><td>Bẫy đo riêng của JVM, <code>jfr</code> CLI, thread dump nhiều lần, heap dump.</td></tr>
<tr><td>13 · Phỏng vấn</td><td><a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a> (9 câu Java/OOP/Spring)</td><td>75 câu theo cấp độ, mỗi câu có câu đào sâu "vì sao"; phỏng vấn thử 60 phút chỉ Java Core.</td></tr>
<tr><td>14 · Dự án CTCache</td><td>Capstone của Spring Boot là một dự án Spring khác hẳn</td><td>Máy chủ cache bằng Java thuần, có số đo và hồ sơ chẩn đoán.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cai-moi-truong">PRO192 — Cài môi trường</a>: cài JDK 8 cho phòng thi và JDK 21, NetBeans, cả Windows lẫn macOS. Bài này không lặp lại các bước cài; nó tập trung vào việc <em>kiểm</em> máy đã cài đúng chưa (ngay bên dưới) và những công cụ dòng lệnh mà NetBeans che đi.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tên quen nên chắc là biết rồi".</strong> Nhận ra từ <code>HashMap</code> khác với giải thích được vì sao bảng băm luôn có sức chứa là luỹ thừa của 2. Khi gặp một bài ghi "↪ đã học ở…", hãy thử tự trả lời câu hỏi "vì sao" của bài đó trước; trả lời được thì lướt, chưa được thì đọc lại phần nền trước khi đi tiếp. Khoá này không giảng lại phần nền, nhưng cũng không giả định bạn nhớ hết.</p></div>

<h3>Chạy thử từng bước 1 — kiểm máy: bạn đang chạy JDK nào?</h3>
<p>JDK (Java Development Kit — bộ công cụ phát triển Java) là gói bạn cài; trong đó <code>javac</code> là trình biên dịch và <code>java</code> là lệnh chạy chương trình trên JVM (máy ảo Java). Lỗi cài đặt phổ biến nhất là <strong>hai lệnh này thuộc hai bản JDK khác nhau</strong>, nhất là khi bạn giữ JDK 8 cho phòng thi PRO192 và JDK 21 cho khoá này. Năm lệnh dưới đây trả lời "tôi đang dùng bản nào, nằm ở đâu" (đây là bản cho macOS; trên Windows dùng <code>where java</code> thay cho <code>which java</code>):</p>
<pre><code class="language-bash">java -version
javac -version
which java
/usr/libexec/java_home -V
echo "JAVA_HOME=&#36;{JAVA_HOME:-&lt;chua dat&gt;}"</code></pre>
<div class="out">$ java -version
openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)
$ javac -version
javac 21.0.9
$ which java
/usr/bin/java
$ /usr/libexec/java_home -V
Matching Java Virtual Machines (1):
    21.0.9 (arm64) "Homebrew" - "OpenJDK 21.0.9" /opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home
/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home
$ echo "JAVA_HOME=&#36;{JAVA_HOME:-&lt;chua dat&gt;}"
JAVA_HOME=&lt;chua dat&gt;</div>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác tên nhà phân phối và đường dẫn; điều cần nhìn là <strong>hai dòng đầu cùng số 21</strong>. Cách đọc từng dòng:</p>
<ul>
<li><code>java -version</code> và <code>javac -version</code> phải cùng số chính (ở đây cùng 21). Khác nhau nghĩa là <code>PATH</code> (danh sách thư mục mà hệ điều hành tìm lệnh theo thứ tự) đang trỏ hai lệnh vào hai JDK.</li>
<li><code>which java</code> ra <code>/usr/bin/java</code> trong khi JDK nằm tận <code>/opt/homebrew/…</code>: trên macOS, tệp <code>/usr/bin/java</code> là một tệp "mồi" của hệ điều hành, nó hỏi <code>java_home</code> (tiện ích của macOS) xem nên chạy JDK nào. Vì vậy, trên macOS bạn đổi JDK bằng cách đặt biến <code>JAVA_HOME</code> (biến môi trường trỏ tới thư mục JDK) — ví dụ <code>export JAVA_HOME=&#36;(/usr/libexec/java_home -v 21)</code> (cờ <code>-v</code> lọc theo phiên bản, theo <code>java_home -h</code>) — chứ không phải sửa tệp ở <code>/usr/bin</code>. Máy soạn chỉ có một JDK nên phần chọn giữa 8 và 21 mô tả theo cờ trên, không chạy được ở đây.</li>
<li>Dòng cuối cho thấy máy soạn <em>chưa đặt</em> <code>JAVA_HOME</code> mà mọi thứ vẫn chạy: các lệnh <code>java</code>, <code>javac</code> tự tìm được JDK. Biến này chỉ cần khi một công cụ (Maven, Gradle, IDE) yêu cầu.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn gõ <code>java</code></span><span class="lz-d">Shell tìm tệp <code>java</code> trong các thư mục của PATH theo thứ tự, lấy tệp đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tệp đó trỏ tới JDK nào?</span><span class="lz-d">Có thể là chính JDK, hoặc (macOS) tệp mồi hỏi <code>java_home</code>, hoặc theo <code>JAVA_HOME</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">JVM khởi động</span><span class="lz-d">Nạp lớp, chạy <code>main</code>. <code>javac</code> cũng đi đường riêng của nó — nên phải kiểm cả hai.</span></div>
</div>
<p>Về bản cài: khoá này chạy mọi demo trên <strong>JDK 21</strong> (bản LTS có đủ tính năng demo). JDK 25 là bản LTS kế tiếp (phát hành 16/9/2025); bạn nên cài thêm khi đến bài 7.3 và 1.5, nhưng không cần ngay. Chỗ nào hành vi 21 và 25 khác nhau, bài sẽ nói rõ kèm số JEP; máy soạn chỉ có JDK 21 nên những điểm về 25 trong khoá này là <em>mô tả theo trang JEP</em>, không phải output đã chạy. Nhà phân phối nào cũng được (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…) vì mã nguồn lõi là OpenJDK; trang <a href="https://openjdk.org/projects/jdk/21/">openjdk.org/projects/jdk/21</a> liệt kê tính năng của bản 21.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài JDK mới nhưng terminal vẫn dùng JDK cũ.</strong> Tình huống thật hay gặp ở sinh viên: cài JDK 21 xong, NetBeans chạy bản 21 nhưng terminal mở sẵn từ trước vẫn trỏ JDK 8, hoặc <code>javac -version</code> ra 21 mà <code>java -version</code> ra 8. Triệu chứng là chương trình biên dịch được nhưng không chạy được. Cách xử lý: <strong>mở terminal mới</strong>, chạy lại năm lệnh trên, và đối chiếu hai dòng version. Đừng sửa mò <code>PATH</code> khi chưa biết lệnh nào đang được chạy (<code>which java</code> / <code>where java</code>).</p></div>

<h3>Chạy thử từng bước 2 — chạy tệp đơn bằng <code>java File.java</code></h3>
<p>Từ JDK 11 (JEP 330), lệnh <code>java</code> chạy thẳng một tệp mã nguồn: không cần gõ <code>javac</code> trước, không để lại tệp <code>.class</code>. Đây là cách <strong>mọi demo của khoá này chạy</strong>, và cũng là cách tiện nhất để thử một ý trong buổi phỏng vấn chia sẻ màn hình. Tạo tệp <code>01-tep-don.java</code> (tên tệp bắt đầu bằng số vẫn chạy được ở chế độ này; lớp bên trong không đặt <code>public</code>):</p>
<pre><code class="language-java">import java.util.Arrays;

class TepDon {
    public static void main(String[] args) {
        System.out.println("args        = " + Arrays.toString(args));
        System.out.println("nap boi     = " + TepDon.class.getClassLoader().getClass().getName());
        System.out.println("String boi  = " + String.class.getClassLoader());
        System.out.println("class.path  = '" + System.getProperty("java.class.path") + "'");
        System.out.println(new PhuTro().noi());
    }
}

class PhuTro {
    String noi() { return "lop thu hai trong cung tep, nap cung loader: " + getClass().getClassLoader().getClass().getSimpleName(); }
}</code></pre>
<p>Chạy theo hai cách: (a) chạy tệp đơn; (b) biên dịch ra thư mục <code>build</code> rồi chạy lớp như thường. So sánh hai output:</p>
<pre><code class="language-bash">java 01-tep-don.java mot hai ba
ls TepDon.class
javac -d build 01-tep-don.java
ls build
java -cp build TepDon mot hai ba</code></pre>
<div class="out">$ java 01-tep-don.java mot hai ba
args        = [mot, hai, ba]
nap boi     = com.sun.tools.javac.launcher.Main$MemoryClassLoader
String boi  = null
class.path  = '.'
lop thu hai trong cung tep, nap cung loader: MemoryClassLoader
$ ls TepDon.class
ls: TepDon.class: No such file or directory
$ javac -d build 01-tep-don.java
$ ls build
PhuTro.class
TepDon.class
$ java -cp build TepDon mot hai ba
args        = [mot, hai, ba]
nap boi     = jdk.internal.loader.ClassLoaders$AppClassLoader
String boi  = null
class.path  = 'build'
lop thu hai trong cung tep, nap cung loader: AppClassLoader</div>
<p>Đọc kết quả. (1) Ba từ sau tên tệp thành <code>args</code> — giống mọi chương trình Java. (2) Chạy tệp đơn <em>không tạo</em> <code>TepDon.class</code>: lớp chỉ tồn tại trong bộ nhớ. (3) Dòng "nạp bởi" cho thấy cùng một lớp được nạp bởi <strong>hai classloader khác nhau</strong>: ở chế độ tệp đơn là <code>MemoryClassLoader</code> (bộ nạp lớp từ bộ nhớ, do trình khởi chạy tệp đơn tạo), còn chạy bình thường là <code>AppClassLoader</code> (bộ nạp lớp ứng dụng). Hiểu classloader là gì sẽ ở bài 1.2; bây giờ chỉ cần nhớ: <em>tệp đơn là một cách chạy khác, không phải "Java thu nhỏ"</em>. (4) <code>String boi = null</code> không có nghĩa là lỗi: lớp lõi như <code>String</code> do bộ nạp khởi động (bootstrap loader) nạp và Java biểu diễn nó bằng <code>null</code>. (5) Một tệp có thể chứa nhiều lớp (<code>PhuTro</code> ở đây), nhưng có luật chọn lớp chạy:</p>
<pre><code class="language-java">class TroGiup {
    static String chao() { return "xin chao tu TroGiup"; }
}

class ChayChinh {
    public static void main(String[] args) {
        System.out.println(TroGiup.chao());
    }
}</code></pre>
<div class="out">$ java 08-lop-dau-tien.java
error: can't find main(String[]) method in class: TroGiup
(ma thoat: 1)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt lớp phụ lên đầu tệp.</strong> Chế độ tệp đơn chạy <strong>lớp đầu tiên</strong> trong tệp và đòi lớp đó có <code>main</code>. Ở trên, <code>TroGiup</code> đứng đầu nên báo lỗi, dù <code>ChayChinh</code> ở ngay dưới có <code>main</code> đàng hoàng. Cách sửa: đặt lớp có <code>main</code> lên đầu. Sinh viên hay gặp khi dán thêm một lớp "tiện ích" lên đầu tệp rồi tưởng JDK hỏng.</p></div>
<p>Còn hai kiểu lỗi khác bạn sẽ gặp: lỗi biên dịch và lỗi lúc chạy. Với tệp đơn, lỗi biên dịch được in ngay và lệnh kết thúc với mã thoát 1; còn lỗi lúc chạy in <em>dấu vết ngăn xếp</em> (stack trace — danh sách các lời gọi hàm dẫn tới lỗi):</p>
<pre><code class="language-java">class NganXep {
    static void sau() {
        new Throwable("dau vet o day").printStackTrace(System.out);
    }
    public static void main(String[] args) {
        sau();
    }
}</code></pre>
<div class="out">$ java 02-loi-bien-dich.java
02-loi-bien-dich.java:3: error: incompatible types: String cannot be converted to int
        int x = "xin chao";
                ^
1 error
error: compilation failed
(ma thoat: 1)
$ java 03-ngan-xep.java
java.lang.Throwable: dau vet o day
	at NganXep.sau(03-ngan-xep.java:3)
	at NganXep.main(03-ngan-xep.java:6)
	at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
	at java.base/java.lang.reflect.Method.invoke(Method.java:580)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.execute(Main.java:484)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.run(Main.java:208)
	at jdk.compiler/com.sun.tools.javac.launcher.Main.main(Main.java:135)</div>
<p>(Tệp <code>02-loi-bien-dich.java</code> gồm một dòng sai cố ý: <code>int x = "xin chao";</code>.) Hai thứ đáng nhớ: lỗi biên dịch xảy ra <em>trước</em> khi chương trình chạy một dòng nào, và <code>javac</code> chỉ đúng cột bị sai bằng dấu <code>^</code>.</p>

<h3>Bên trong JDK: <code>java File.java</code> thật sự làm gì</h3>
<p>Dấu vết ngăn xếp ở trên là bằng chứng, đọc từ dưới lên như nhật ký: <code>launcher.Main.main</code> (dòng 135) gọi <code>run</code> (dòng 208), gọi <code>execute</code> (dòng 484); <code>execute</code> dùng <strong>reflection</strong> (<code>Method.invoke</code> — gọi hàm theo tên lúc chạy) để gọi <code>main</code> của lớp của bạn (<code>NganXep.main</code>). Lớp <code>com.sun.tools.javac.launcher.Main</code> nằm trong module <code>jdk.compiler</code> — chính là module chứa trình biên dịch <code>javac</code>. Nghĩa là <code>java File.java</code> gọi trình biên dịch có sẵn trong JDK để dịch tệp <em>trong bộ nhớ</em>, nạp kết quả bằng <code>MemoryClassLoader</code>, rồi gọi <code>main</code> bằng reflection. (Số dòng như 484 là của JDK 21.0.9 trên máy soạn; bản khác có thể lệch.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc tệp .java</span><span class="lz-d">Bộ khởi chạy tệp đơn (<code>launcher.Main</code>, module <code>jdk.compiler</code>) đọc mã nguồn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên dịch trong bộ nhớ</span><span class="lz-d">Lỗi biên dịch thì dừng tại đây: <code>error: compilation failed</code>, mã thoát 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nạp bằng <code>MemoryClassLoader</code></span><span class="lz-d">Không có tệp <code>.class</code> trên đĩa; lớp sống trong bộ nhớ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gọi <code>main</code> bằng reflection</span><span class="lz-d">Lấy lớp <strong>đầu tiên</strong> của tệp; không có <code>main</code> thì báo "can't find main(String[])".</span></div>
</div>
<p>Giới hạn cần biết: ở JDK 21, chế độ tệp đơn chỉ nhận <strong>một</strong> tệp nguồn; chạy chương trình nhiều tệp trực tiếp có từ JDK 22 (JEP 458). JDK 25 (JEP 512) cho phép viết <code>void main()</code> mà không cần khai báo lớp; trên JDK 21 tính năng đó chỉ là <em>preview</em> (JEP 445), nên khoá này không dùng. Hai điều trên mô tả theo trang JEP, không chạy được ở máy soạn.</p>
<p>So với Node.js: <code>node file.js</code> cũng chạy một tệp ngay. Khác biệt là Java <strong>biên dịch rồi mới chạy</strong>, nên kiểu sai (như gán chuỗi cho <code>int</code>) bị chặn trước khi chương trình chạy một dòng, còn JavaScript chỉ lộ lỗi khi dòng đó thật sự chạy tới.</p>

<h3>Chạy thử từng bước 3 — <code>jshell</code>: thử một dòng không cần tệp</h3>
<p><code>jshell</code> (JEP 222, từ JDK 9) là REPL (vòng lặp đọc–chạy–in) của Java: bạn gõ một biểu thức hay một câu lệnh, Java chạy và in kết quả ngay, không cần lớp hay <code>main</code>. Rất tiện để kiểm một câu hỏi nhỏ ("<code>Integer.valueOf(1000) == Integer.valueOf(1000)</code> ra gì?") trong vài giây. Gõ <code>jshell</code> rồi từng dòng dưới đây (bản máy soạn nạp từ tệp <code>04-jshell.jsh</code> qua stdin, nên chữ <code>jshell&gt;</code> xuất hiện như khi bạn gõ tay):</p>
<pre><code class="language-text">int a = 127
Integer.valueOf(a) == Integer.valueOf(127)
Integer.valueOf(1000) == Integer.valueOf(1000)
var m = new java.util.HashMap&lt;String,Integer&gt;()
m.put("a", 1)
m
String.valueOf(0.1 + 0.2)
int chia(int x, int y) { return x / y; }
chia(7, 2)
chia(1, 0)
/exit</code></pre>
<div class="out">$ jshell --feedback normal &lt; 04-jshell.jsh
|  Welcome to JShell -- Version 21.0.9
|  For an introduction type: /help intro

jshell>  a ==> 127

jshell>  $2 ==> true

jshell>  $3 ==> false

jshell>  m ==> {}

jshell>  $5 ==> null

jshell>  m ==> {a=1}

jshell>  $7 ==> "0.30000000000000004"
…
jshell>  |  created method chia(int,int)

jshell>  $10 ==> 3

jshell>  |  Exception java.lang.ArithmeticException: / by zero
|        at chia (#9:1)
|        at (#11:1)</div>
<p>Đọc kết quả: <code>a ==&gt; 127</code> là biến vừa tạo. Biểu thức không đặt tên được jshell đặt tên tự động <code>$2</code>, <code>$3</code>…: <code>$2 ==&gt; true</code> (127 so sánh bằng <code>==</code> ra <code>true</code>) còn <code>$3 ==&gt; false</code> (1000 ra <code>false</code>) — một cú "ồ" mà chương 2 sẽ giải thích đến tận mã nguồn. <code>m.put("a", 1)</code> trả về <code>null</code> (giá trị cũ của khoá <code>a</code> — chưa có nên là <code>null</code>), nên dòng đó hiện <code>$5 ==&gt; null</code>. Lỗi <code>/ by zero</code> không làm jshell thoát: nó in dấu vết và gõ tiếp được. Lệnh bắt đầu bằng <code>/</code> là lệnh của chính jshell (<code>/vars</code> liệt kê biến, <code>/exit</code> thoát).</p>
<div class="callout warn"><p>jshell hợp để <strong>thử một biểu thức</strong>, không hợp để chứng minh điều gì về đa luồng hay hiệu năng: mỗi dòng bị bọc và chạy theo cách riêng của công cụ, và chương trình nhỏ chạy lần đầu thì chưa "nóng" (bài 1.5, 12.1). Muốn chắc một điều, hãy viết thành tệp <code>.java</code> và chạy nhiều lần.</p></div>

<h3>Bộ đồ nghề chẩn đoán đi theo JDK</h3>
<p>Khi một dịch vụ Java chậm hoặc treo, đa số công ty <strong>không cho cài thêm gì lên máy production</strong>. Điều làm Java khác nhiều nền tảng: bộ công cụ chẩn đoán đã nằm sẵn trong JDK, gắn (attach) vào một tiến trình <em>đang chạy</em> qua số định danh tiến trình (PID — process id) mà không cần khởi động lại. Danh sách theo "triệu chứng → công cụ" (ngoặc là bài sẽ dạy kỹ):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"Tôi muốn xem trình biên dịch tạo ra gì" → <code>javap</code></div><div class="lz-nsub">Hiện bytecode của lớp (bài 1.1). Không cần tiến trình đang chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Có JVM nào đang chạy? Cờ nào đang bật?" → <code>jps</code>, <code>jcmd</code>, <code>jinfo</code></div><div class="lz-nsub"><code>jcmd</code> là "dao đa năng": một lệnh gửi nhiều yêu cầu tới JVM đang chạy (bài 1.3, 12.x).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"Dịch vụ treo hoặc CPU 100 %" → <code>jstack</code> / <code>jcmd … Thread.print</code></div><div class="lz-nsub">Ảnh chụp mọi luồng và trạng thái của chúng (thread dump; bài 8.1, 10.1, 12.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"GC có đang dọn quá nhiều không?" → <code>jstat</code>, log GC</div><div class="lz-nsub">Số lần và thời gian dọn của từng vùng nhớ (bài 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"Bộ nhớ tăng mãi / <code>OutOfMemoryError</code>" → <code>jcmd GC.class_histogram</code>, heap dump</div><div class="lz-nsub">Ai đang giữ nhiều đối tượng nhất (bài 12.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">"Nó chậm ở đâu, lúc nào?" → <code>jfr</code> (Flight Recorder)</div><div class="lz-nsub">Ghi sự kiện chi phí thấp rồi đọc lại bằng dòng lệnh hoặc Mission Control (bài 12.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">"Dự án dùng API nội bộ nào? Cắt JDK gọn?" → <code>jdeps</code>, <code>jdeprscan</code>, <code>jlink</code></div><div class="lz-nsub">Phân tích phụ thuộc và nâng cấp Java (bài 7.2, 7.3).</div></div></div>
</div>
<p>Thử ngay: chương trình dưới đây tạo một luồng đặt tên <code>ctcache-worker</code> (đặt tên luồng là thói quen tốt: thread dump đọc được), rồi tự gọi các công cụ lên <em>chính nó</em> bằng PID của nó. Vì bài mở đầu (1/2) đã chạy <code>VM.version</code>, <code>VM.flags</code>, <code>Thread.print</code> và Spring Boot 2.6 đã chạy <code>GC.heap_info</code>, <code>GC.class_histogram</code>, ở đây ta dùng công cụ khác. Đoạn rút gọn (bản đầy đủ là tệp <code>05-cong-cu-chan-doan.java</code>):</p>
<pre><code class="language-java">class CongCuChanDoan {
    static List&lt;String&gt; chay(String... lenh) throws Exception {
        Process p = new ProcessBuilder(lenh).redirectErrorStream(true).start();
        List&lt;String&gt; dong = new ArrayList&lt;&gt;();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            String l;
            while ((l = r.readLine()) != null) dong.add(l);
        }
        p.waitFor();
        return dong;
    }

    public static void main(String[] a) throws Exception {
        Thread w = new Thread(() -&gt; {
            try { Thread.sleep(20_000); } catch (InterruptedException e) { }
        }, "ctcache-worker");
        w.setDaemon(true);
        w.start();
        String pid = String.valueOf(ProcessHandle.current().pid());
        // ... gọi: jps -l, jcmd pid VM.uptime, jcmd pid help, jinfo -flag ..., jstat -gcutil pid, jstack pid
    }
}</code></pre>
<div class="out">$ jps -l   (chi dong cua tien trinh nay)
  19679 jdk.compiler/com.sun.tools.javac.launcher.Main
$ jcmd &lt;pid&gt; VM.uptime
  0.655 s
$ jcmd &lt;pid&gt; help   -&gt; 52 dong lenh; 12 dong dau:
  The following commands are available:
  Compiler.CodeHeap_Analytics
  Compiler.codecache
  Compiler.codelist
  Compiler.directives_add
  Compiler.directives_clear
  Compiler.directives_print
  Compiler.directives_remove
  Compiler.queue
  GC.class_histogram
  GC.finalizer_info
  GC.heap_dump
$ jinfo -flag UseG1GC &lt;pid&gt;
  -XX:+UseG1GC
$ jinfo -flag UseCompressedOops &lt;pid&gt;
  -XX:+UseCompressedOops
$ jstat -gcutil &lt;pid&gt;
    S0     S1     E      O      M     CCS    YGC     YGCT     FGC    FGCT     CGC    CGCT       GCT   
       - 100.00  14.29   0.39  98.02  93.04      1     0.004     0     0.000     0     0.000     0.004
$ jstack &lt;pid&gt;   (khoi cua luong ctcache-worker)
  "ctcache-worker" #28 [41987] daemon prio=5 os_prio=31 cpu=0.18ms elapsed=0.86s
     java.lang.Thread.State: TIMED_WAITING (sleeping)
  	at java.lang.Thread.sleep0(java.base@21.0.9/Native Method)
  	at java.lang.Thread.sleep(java.base@21.0.9/Thread.java:509)
  	at CongCuChanDoan.lambda$main$0(05-cong-cu-chan-doan.java:25)</div>
<p>Số PID, <code>uptime</code>, phần trăm bộ nhớ là của một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn khác. Những điều cần rút ra:</p>
<ul>
<li><strong><code>jps -l</code> không hiện tên lớp của bạn</strong> mà hiện <code>jdk.compiler/com.sun.tools.javac.launcher.Main</code> — vì tiến trình thật sự chạy là bộ khởi chạy tệp đơn ở trên. Với dịch vụ chạy bằng <code>-jar</code> hay lớp thường, bạn sẽ thấy tên jar hoặc tên lớp chính. Biết điều này tránh hoang mang "sao không thấy chương trình của mình".</li>
<li><code>jcmd &lt;pid&gt; help</code> in 52 dòng trên JVM này (JDK 21.0.9): <strong>49 lệnh</strong> cộng một dòng tiêu đề, một dòng trống và một dòng chú thích cuối (đếm bằng tệp <code>10-dem-lenh-jcmd.java</code>). Danh sách phụ thuộc phiên bản, nên khi quên cứ chạy lệnh <code>help</code> thay vì tin trí nhớ hay blog.</li>
<li><code>jinfo -flag UseG1GC</code> cho biết <strong>JVM đang thật sự dùng G1</strong> (GC mặc định ở máy này), không cần mở cấu hình nào. Cùng cách đó kiểm bất kỳ cờ <code>-XX</code> nào.</li>
<li><code>jstat -gcutil</code> in một hàng số cho từng vùng nhớ: cột <code>E</code> là phần trăm vùng Eden đã dùng, <code>O</code> vùng Old, <code>YGC</code> số lần young GC, <code>YGCT</code> tổng thời gian chúng (giây). Ở đây <code>YGC = 1</code>: mới dọn một lần. Bài 1.4 đọc kỹ từng cột.</li>
<li><code>jstack</code> cho thấy luồng đặt tên của bạn ở trạng thái <code>TIMED_WAITING (sleeping)</code>, đang ở <code>Thread.sleep</code>, và <em>dòng nào trong mã của bạn</em> (<code>05-cong-cu-chan-doan.java:25</code>) đưa nó vào đó. Đó là lý do đặt tên luồng: nếu để tên mặc định như <code>Thread-0</code>, thread dump 200 luồng sẽ không đọc nổi.</li>
</ul>
<p>Công cụ cuối, <code>jfr</code>, ở máy soạn <strong>không có trên <code>PATH</code></strong> dù <code>java</code> và <code>jcmd</code> gọi được: nên bài thường phải gọi nó bằng đường dẫn đầy đủ. Dòng dưới lấy thư mục JDK từ <code>java_home</code> (cách làm dành cho macOS) và nhờ <code>jfr help</code> liệt kê các lệnh con:</p>
<div class="out">$ which jfr
(jfr khong nam tren PATH)
$ "&#36;(/usr/libexec/java_home)/bin/jfr" help
Tool for working with Flight Recorder files

 jfr print [--xml|--json]
           [--categories &lt;filter&gt;]
           [--events &lt;filter&gt;]
           [--stack-depth &lt;depth&gt;]
           &lt;file&gt;
     Print contents of a recording file. See 'jfr help print' for details.
…
 jfr summary &lt;file&gt;
     Display general information about a recording file (.jfr)</div>
<p>Các công cụ này không phải "phần mềm riêng": chúng là <em>module</em> của JDK. Danh sách lệnh sau cho thấy module nào chứa <code>javac</code>, <code>jcmd</code>, <code>jfr</code>, <code>jshell</code>, <code>jdeps</code>, <code>jlink</code> (tên <code>jdk.jcmd</code> cũng xuất hiện trong dòng <code>jdk.jcmd/sun.tools.jps.Jps</code> của một lần chạy <code>jps</code> trước đó):</p>
<div class="out">$ java --list-modules | grep -E "^jdk.(compiler|jcmd|jfr|jshell|jdeps|jlink)@"
jdk.compiler@21.0.9
jdk.jcmd@21.0.9
jdk.jdeps@21.0.9
jdk.jfr@21.0.9
jdk.jlink@21.0.9
jdk.jshell@21.0.9
$ java --list-modules | wc -l
      69</div>
<p>Hệ quả thực tế ở mục "Ở công ty" bên dưới: một ảnh Docker chỉ có "phần chạy" (không có các module này) thì <strong>không có <code>jcmd</code> để dùng</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khởi động lại trước, chẩn đoán sau.</strong> Phản xạ của nhiều người khi dịch vụ treo là khởi động lại. Khởi động lại xoá mất bằng chứng: các luồng đang kẹt, heap đang phình. Quy tắc nghề: <strong>chụp trước, khởi động lại sau</strong> — ít nhất một thread dump (hai–ba cái cách nhau vài giây nếu được) trước khi tắt tiến trình. Công cụ gắn vào cần chạy <em>cùng máy, cùng người dùng</em> với tiến trình (theo tài liệu <code>jcmd</code>), nên hãy tập quen quy trình này ở máy bạn.</p></div>
<div class="callout danger"><p><strong>Vụ việc thật — Equifax, 2017.</strong> Equifax bị xâm nhập qua lỗ hổng <a href="https://nvd.nist.gov/vuln/detail/CVE-2017-5638">CVE-2017-5638</a> trong Apache Struts (một framework Java) mà họ chưa vá. Bài học không nằm ở Java mà ở thói quen: <strong>phải biết chính xác mình đang chạy phiên bản nào của cái gì</strong> trước khi có ai hỏi. Với JDK, bước đầu tiên là chính các lệnh bạn vừa chạy ở "Chạy thử 1" (và <code>jcmd &lt;pid&gt; VM.version</code> cho tiến trình đang chạy); với thư viện là danh sách phụ thuộc của dự án. Khoá này không dạy về lỗ hổng đó; nó dạy bạn công cụ để trả lời "đang chạy bản nào" trong một phút.</p></div>
<p>So với Node.js: trên VPS của bạn, <code>node --version</code> và <code>npm ls</code> trả lời câu hỏi "bản nào". Java có hai tầng cần kiểm (JDK và thư viện), và tiến trình đang chạy có thể khác với JDK bạn nghĩ nó dùng — nên kiểm bằng chính tiến trình, không bằng trí nhớ.</p>

<h3>Nhịp học mỗi tuần — và cách tự kiểm bằng output thật</h3>
<p>Khoá có 14 chương, mỗi bài dạy kèm một bài lab và một bài kiểm tra cuối chương. Dưới đây là <strong>gợi ý của người soạn</strong> (không phải số liệu nghiên cứu): mỗi tuần theo một vòng lặp giống nhau; chương dày như đa luồng (8–10) có thể mất hơn một tuần mỗi chương, chương 0 và 11 nhẹ hơn. Đi chậm mà gõ thật còn hơn đi nhanh mà chỉ đọc.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Đọc</span><span class="lz-t">Một bài, chưa chạy gì</span><span class="lz-d">Đọc hết bài, ghi lại câu "vì sao" mà bạn chưa trả lời được.</span></div>
<div class="lz-step"><span class="lz-k">2 · Đoán</span><span class="lz-t">Viết dự đoán trước khi chạy</span><span class="lz-d">Với mỗi chương trình, ghi ra giấy output bạn nghĩ sẽ thấy.</span></div>
<div class="lz-step"><span class="lz-k">3 · Gõ &amp; chạy</span><span class="lz-t">Tự tay, trên máy bạn</span><span class="lz-d"><code>java Ten.java &gt; ten.out</code>; không dán mã sẵn.</span></div>
<div class="lz-step"><span class="lz-k">4 · So</span><span class="lz-t"><code>diff</code> dự đoán với kết quả</span><span class="lz-d">Mỗi dòng sai là một chỗ hiểu lệch — đó là chỗ đáng học nhất.</span></div>
<div class="lz-step"><span class="lz-k">5 · Đổi</span><span class="lz-t">Một câu "nếu… thì sao"</span><span class="lz-d">Sửa một tham số hoặc một dòng, đoán, chạy lại.</span></div>
<div class="lz-step"><span class="lz-k">6 · Làm</span><span class="lz-t">Lab + 🛠 Mốc dự án CTCache</span><span class="lz-d">Áp vào đề tài cuối khoá của bạn; làm quiz chương rồi mới sang chương sau.</span></div>
</div>
<p>Bước 2–4 là chỗ nhiều người bỏ qua, nhưng chính là cách <strong>tự kiểm bằng output thật</strong>: bạn không cần ai chấm, máy trả lời đúng/sai ngay. Thử một lượt với sáu phép tính số nguyên và ký tự. Hãy dự đoán trước (ở đây bản "dự đoán" có một lỗi ngoài ý muốn để bạn thấy <code>diff</code> làm gì):</p>
<pre><code class="language-java">class TuKiem {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(-7 / 2);
        System.out.println(-7 % 3);
        System.out.println('a' + 1);
        System.out.println((char) ('a' + 1));
        System.out.println(1 / 2.0);
    }
}</code></pre>
<pre><code class="language-bash">java 07-tu-kiem.java &gt; 07-that.out
diff 07-du-doan.guess 07-that.out
cat 07-that.out</code></pre>
<div class="out">$ java 07-tu-kiem.java &gt; 07-that.out
$ diff 07-du-doan.guess 07-that.out
2c2
&lt; -4
---
&gt; -3
(ma thoat diff: 1)
$ cat 07-that.out
3
-3
-1
98
b
0.5</div>
<p><code>diff</code> chỉ ra đúng dòng 2: bạn đoán <code>-4</code> (làm tròn xuống như phép chia lấy sàn ở một số ngôn ngữ), nhưng Java <strong>cắt phần thập phân về phía 0</strong> nên <code>-7 / 2</code> ra <code>-3</code>; và <code>-7 % 3</code> ra <code>-1</code> (dấu của phần dư theo số bị chia). Một dòng sai ở đây chỉ ra ngay một khái niệm cần xem lại — rẻ hơn nhiều so với phát hiện ở buổi phỏng vấn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc output trong bài rồi tưởng mình đã kiểm.</strong> Output trong bài này là của <em>máy soạn</em>. Xem nó chỉ chứng tỏ "người soạn đã chạy". Học được là khi <strong>bạn</strong> chạy trên máy bạn và so sánh. Nhớ phân biệt hai loại dòng khi so: dòng <em>phụ thuộc máy hoặc thời điểm</em> (PID, <code>uptime</code>, số lõi, phần trăm bộ nhớ, tên nhà phân phối) được phép khác; dòng <em>kết quả logic</em> (<code>true</code>/<code>false</code>, <code>-3</code>, tên trạng thái luồng) phải giống. Nếu một dòng logic khác, có ba nguyên nhân thường gặp: mã bạn gõ khác, JDK khác bản, hoặc kết quả vốn phụ thuộc thời gian/luồng — với loại thứ ba, bài sẽ dặn "chạy nhiều lần".</p></div>
<p>Hai dòng cuối cho nhịp học: (1) mỗi chương có <em>🛠 Mốc dự án</em> áp vào CTCache (xem lại <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài (1/2)</a> để chọn và đăng ký đề tài); chương 0 có <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a>; (2) khi muốn kiểm một khẳng định thay vì tin, quay lại <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">bài 0.1</a> — cách đọc mã nguồn JDK, JLS, JVMS và JEP.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ghi bản JDK ở nơi cả nhóm thấy</strong>: README, tệp cấu hình CI, Dockerfile. "Máy tôi chạy được" thường là do JDK khác nhau; đồng nhất bản là việc đầu tiên khi nhận một dự án.</li>
<li><strong>Chẩn đoán trong container</strong>: tiến trình Java thường là PID 1 trong container của nó, và công cụ gắn vào phải chạy <em>trong cùng container</em> (ví dụ <code>docker exec</code> vào container rồi chạy <code>jcmd 1 Thread.print</code> — cách làm thường dùng, không chạy ở đây). Ảnh chỉ có phần chạy (hoặc tạo bằng <code>jlink</code> thiếu module <code>jdk.jcmd</code>, <code>jdk.jfr</code>) sẽ không có công cụ — nhóm vận hành cần quyết định trước: dùng ảnh có JDK, thêm module, hay bật ghi JFR ngay lúc khởi động (bài 12.2).</li>
<li><strong>Thói quen thread dump</strong>: đặt tên luồng, chụp vài lần cách nhau vài giây, lưu thành tệp kèm giờ trước khi khởi động lại.</li>
<li><strong>Review code Java</strong> nhóm hay soát: khoá trong <code>HashMap</code> có bất biến không, mã đa luồng có công bố an toàn không, tài nguyên có đóng không — những điều các chương sau dạy; đọc bài này là để máy bạn sẵn sàng thử từng điều đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 · (Fresher) "Máy bạn cài cả JDK 8 và JDK 21. Làm sao biết đang chạy bản nào, và vì sao <code>java</code> và <code>javac</code> phải cùng bản?"</strong></p>
<ul>
<li><em>Câu trả lời mẫu:</em> chạy <code>java -version</code> và <code>javac -version</code>, thêm <code>which java</code> (Windows: <code>where java</code>) để biết lệnh nào được chạy, và kiểm <code>JAVA_HOME</code>. Hai lệnh nên cùng số chính; nếu không, <code>PATH</code> đang trỏ vào hai JDK.</li>
<li><em>Câu đào sâu "vì sao":</em> "Nếu <code>javac</code> là 21 mà <code>java</code> là 8 thì sao?" — <code>javac</code> 21 mặc định ghi tệp class phiên bản 65, mà JVM 8 chỉ hiểu tới 52 nên từ chối nạp. Muốn biên dịch bằng JDK mới nhưng chạy trên JVM cũ, dùng <code>javac --release 8</code> (xem bài (1/2)).</li>
<li><em>Lỗi hay gặp:</em> chỉ kiểm <code>java -version</code> rồi kết luận đã đúng môi trường.</li>
</ul>
<p><strong>2 · (1–2 năm) "Một tệp <code>.java</code> có hai lớp, bạn chạy <code>java Tep.java</code>. Lớp nào được chạy?"</strong></p>
<ul>
<li><em>Câu trả lời mẫu:</em> lớp <strong>đầu tiên</strong> trong tệp, và nó phải có <code>main(String[])</code>; nếu không, lệnh báo "can't find main(String[]) method in class" dù lớp thứ hai có <code>main</code>.</li>
<li><em>Câu đào sâu:</em> "Lớp đó được nạp bởi classloader nào, có giống chạy từ <code>.class</code> không?" — không: khi chạy tệp đơn là <code>MemoryClassLoader</code> do bộ khởi chạy tạo, còn chạy lớp thường là <code>AppClassLoader</code>; tôi đã in ra cả hai và so sánh. Vì thế tệp đơn là công cụ thử nhanh, không phải cách đóng gói sản phẩm.</li>
<li><em>Lỗi hay gặp:</em> nói "chạy tệp đơn là thông dịch (interpret) mã nguồn" — sai: nó vẫn <em>biên dịch</em> ra bytecode, chỉ giữ trong bộ nhớ.</li>
</ul>
<p><strong>3 · (1–2 năm) "Làm sao xem một JVM đang chạy dùng GC nào mà không khởi động lại, và vì sao không đặt <code>-Xmx</code> mà heap tối đa vẫn có một con số?"</strong></p>
<ul>
<li><em>Câu trả lời mẫu:</em> <code>jcmd &lt;pid&gt; VM.flags</code> hoặc <code>jinfo -flag UseG1GC &lt;pid&gt;</code> cho biết các cờ đang hiệu lực (ở máy tôi là G1).</li>
<li><em>Câu đào sâu:</em> "Con số heap đó từ đâu?" — JVM tự chọn theo bộ nhớ của máy (cơ chế ergonomics, tự điều chỉnh theo cấu hình); chạy <code>VM.flags</code> sẽ thấy <code>MaxHeapSize</code> cụ thể. Trong container giá trị theo giới hạn của container (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot 2.6</a> về <code>-Xmx</code> và container).</li>
<li><em>Lỗi hay gặp:</em> khẳng định "Java luôn lấy một phần tư RAM" như một quy luật; đó là mặc định đo được ở một cấu hình cụ thể (<code>MaxRAMPercentage = 25</code> trên máy soạn), không phải luật.</li>
</ul>
<p><strong>4 · (3–4 năm) "Dịch vụ Java chạy trong Docker trên VPS bị treo. Bạn SSH vào host, chạy <code>jstack</code> với PID thấy từ <code>ps</code> nhưng không gắn được. Vì sao, và làm gì?"</strong></p>
<ul>
<li><em>Câu trả lời mẫu:</em> công cụ gắn vào cần chạy cùng máy và cùng người dùng với tiến trình, và PID trong container khác PID ở host. Cách thường dùng là chạy công cụ <em>bên trong</em> container qua <code>docker exec</code> (thường PID của Java là 1) — nếu ảnh có JDK.</li>
<li><em>Câu đào sâu:</em> "Ảnh của bạn không có <code>jcmd</code> thì sao?" — ảnh tạo bằng <code>jlink</code> hoặc ảnh chỉ có phần chạy có thể thiếu module <code>jdk.jcmd</code>; phải chuẩn bị từ lúc thiết kế ảnh (thêm module hoặc dùng ảnh JDK ở môi trường cần chẩn đoán, hoặc bật JFR từ lúc khởi động).</li>
<li><em>Lỗi hay gặp:</em> khởi động lại container ngay để "xử lý nhanh", mất toàn bộ bằng chứng.</li>
</ul>
<p><strong>5 · (3–4 năm) "Bạn nói một điều về JVM trong buổi này. Làm sao tôi biết nó đúng chứ không phải đọc ở blog?"</strong></p>
<ul>
<li><em>Câu trả lời mẫu:</em> tôi viết một chương trình nhỏ chạy bằng <code>java Ten.java</code>, ghi rõ bản JDK, chạy và chép output; điều nào là hợp đồng của ngôn ngữ thì tra JLS/JVMS, điều nào là tính năng thì tra trang JEP, điều nào là cài đặt thì đọc mã nguồn OpenJDK.</li>
<li><em>Câu đào sâu:</em> "Một lần chạy có đủ cho điều liên quan đến luồng hay hiệu năng không?" — không; kết quả phụ thuộc thời gian cần chạy nhiều lần, và benchmark cần làm nóng (bài 12.1); tôi chỉ nói "một lần chạy trên máy này cho thấy…".</li>
<li><em>Lỗi hay gặp:</em> trích số liệu của người khác ("nhanh gấp 3 lần") mà không biết điều kiện đo.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy năm lệnh ở "Chạy thử 1" trên máy bạn; chép lại hai dòng version và đường dẫn <code>which java</code> (hoặc <code>where java</code>). Nếu bạn có cả JDK 8, thử đổi sang 21 bằng <code>JAVA_HOME</code> rồi kiểm lại.</li>
<li>Gõ <code>01-tep-don.java</code>, chạy <code>java 01-tep-don.java mot hai ba</code>, rồi <code>javac -d build 01-tep-don.java</code> và <code>java -cp build TepDon mot hai ba</code>; ghi lại hai dòng "nap boi". Sau đó dán thêm lớp <code>TroGiup</code> (như <code>08-lop-dau-tien.java</code>) lên đầu tệp thứ nhất và chạy lại để tự thấy thông báo lỗi.</li>
<li>Mở <code>jshell</code>, gõ năm dòng đầu của <code>04-jshell.jsh</code> và thêm một dòng của riêng bạn (ví dụ <code>Integer.valueOf(128) == Integer.valueOf(128)</code>); <strong>đoán trước</strong> mỗi kết quả.</li>
<li>Chạy <code>java 05-cong-cu-chan-doan.java</code>; tìm trong output tên luồng <code>ctcache-worker</code> và trạng thái của nó. Rồi đổi <code>20_000</code> thành <code>200</code> trong <code>Thread.sleep</code>, <strong>đoán</strong> khối <code>jstack</code> sẽ ra sao, chạy lại và giải thích (máy soạn: lần chạy với 200 chỉ in dòng tiêu đề, không còn khối luồng, vì luồng đã kết thúc trước khi <code>jstack</code> chụp).</li>
<li>Gõ <code>07-tu-kiem.java</code>, <strong>tự viết</strong> dự đoán sáu dòng vào tệp <code>du-doan.txt</code> rồi chạy <code>diff du-doan.txt 07-that.out</code> (sau khi tạo <code>07-that.out</code> bằng lệnh ở bài).</li>
</ol><p><strong>Đạt khi:</strong> bạn có hai dòng version cùng số chính, hai dòng "nap boi" khác nhau (<code>MemoryClassLoader</code> và <code>AppClassLoader</code>), dòng <code>jstack</code> hiện luồng <code>ctcache-worker</code> ở trạng thái <code>TIMED_WAITING (sleeping)</code>, bạn giải thích được vì sao khối đó biến mất khi ngủ chỉ 200 ms, và <code>diff</code> của bạn chỉ ra được ít nhất một dòng bạn đã đoán sai (hoặc không ra gì nếu bạn đoán đúng cả sáu).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JDK (bộ công cụ phát triển Java)</span><span class="v">Gói bạn cài: JVM, thư viện chuẩn, <code>javac</code> và các công cụ chẩn đoán.</span></div>
<div class="kv"><span class="k">Source launcher (bộ khởi chạy tệp đơn)</span><span class="v">Phần của <code>java</code> biên dịch tệp <code>.java</code> trong bộ nhớ rồi chạy (JEP 330).</span></div>
<div class="kv"><span class="k">Classloader (bộ nạp lớp)</span><span class="v">Thành phần đưa lớp vào JVM; tệp đơn dùng <code>MemoryClassLoader</code>, chạy thường dùng <code>AppClassLoader</code>.</span></div>
<div class="kv"><span class="k">REPL / jshell (vòng lặp đọc–chạy–in)</span><span class="v">Công cụ gõ từng dòng Java và thấy kết quả ngay (JEP 222).</span></div>
<div class="kv"><span class="k">PID (số định danh tiến trình)</span><span class="v">Số mà <code>jcmd</code>, <code>jstack</code>, <code>jstat</code> dùng để gắn vào đúng tiến trình.</span></div>
<div class="kv"><span class="k">Thread dump (ảnh chụp mọi luồng)</span><span class="v">Danh sách mọi luồng, trạng thái và dòng mã đang chạy; lấy bằng <code>jstack</code> hoặc <code>jcmd Thread.print</code>.</span></div>
<div class="kv"><span class="k">Stack trace (dấu vết ngăn xếp)</span><span class="v">Chuỗi lời gọi hàm dẫn tới một điểm hoặc một lỗi; đọc từ dưới lên như nhật ký.</span></div>
<div class="kv"><span class="k">JFR (Java Flight Recorder)</span><span class="v">Bộ ghi sự kiện chi phí thấp trong JVM, đọc lại bằng <code>jfr</code> hoặc Mission Control.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khoá này xây "tầng 3" (cơ chế bên trong, có đo); phần nền ở PRO192, Spring Boot và OS for Developers chỉ cần đọc lại khi bạn không trả lời được câu "vì sao".</li>
<li>Kiểm môi trường bằng <code>java -version</code> và <code>javac -version</code> cùng số chính, cộng <code>which java</code>; mọi demo khoá chạy trên JDK 21, JDK 25 là LTS kế tiếp.</li>
<li><code>java File.java</code> biên dịch trong bộ nhớ, nạp bằng <code>MemoryClassLoader</code>, gọi <code>main</code> của lớp <strong>đầu tiên</strong> bằng reflection; JDK 21 chỉ nhận một tệp, nhiều tệp có từ JDK 22.</li>
<li><code>jshell</code> hợp để thử một biểu thức, không hợp để chứng minh điều về luồng hay hiệu năng.</li>
<li>JDK có sẵn <code>jps</code>, <code>jcmd</code>, <code>jinfo</code>, <code>jstat</code>, <code>jstack</code>, <code>jfr</code>, <code>javap</code>, <code>jdeps</code>, <code>jlink</code>; đặt tên luồng để thread dump đọc được; chụp trước, khởi động lại sau.</li>
<li>Nhịp học: đọc → đoán → gõ và chạy → <code>diff</code> → đổi một tham số → lab và mốc dự án; so output thật trên máy bạn mới là tự kiểm.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Công cụ và tài liệu chính thức cho bài này. Sách chỉ ghi tên (không link): <em>Java Concurrency in Practice</em> (Goetz và cộng sự) cho đa luồng, <em>Effective Java</em> (Bloch) cho thói quen viết Java tốt.</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Lệnh java (JDK 21)</span><span class="lc-sub">Trang hướng dẫn chính thức của lệnh java: chế độ tệp đơn, các cờ, cách tìm lớp.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/330" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 330 — Launch Single-File Source-Code Programs</span><span class="lc-sub">Đặc tả của java File.java: luật chọn lớp đầu tiên và biên dịch trong bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jshell.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">jshell (JDK 21)</span><span class="lc-sub">Các lệnh /vars, /exit, chế độ feedback và cách nạp tệp vào jshell.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">jcmd (JDK 21)</span><span class="lc-sub">Cách gửi lệnh chẩn đoán tới JVM đang chạy, điều kiện cùng máy và cùng người dùng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/jstat.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">jstat (JDK 21)</span><span class="lc-sub">Ý nghĩa từng cột của jstat -gcutil và các lựa chọn khác.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Guide (JDK 21)</span><span class="lc-sub">Cẩm nang chính thức xử lý sự cố JVM: treo, OutOfMemoryError, sập tiến trình.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Reading the JDK source, the JLS, the JVMS and JEPs — so you never have to trust a blog|||0.1 — Đọc mã nguồn JDK, JLS, JVMS và JEP — để không bao giờ phải tin một bài blog",
      slug: "jvc-0-1-doc-ma-nguon-jdk",
      type: "LESSON",
      isFreePreview: true,
      description: "Lấy mã nguồn JDK (src.zip, openjdk/jdk), tra hằng số trong HashMap.java, đọc một mục JLS và JVMS, tra JEP và trạng thái preview, rồi kiểm một câu phỏng vấn bằng thí nghiệm chạy thật trên JDK 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.1 · Checking the sources yourself</span>
<h2>Don't trust blogs — and don't trust your own memory either: look it up in the JDK source, the JLS/JVMS and the JEPs, then run a small experiment to check</h2>
<p class="lead">Every Java Core question has people answering it differently online: "HashMap grows when it is 75% full", "ArrayList creates an array of 10 slots", "feature X is ready to use". This lesson gives you <strong>a 5-step routine</strong> to settle such arguments yourself: get the JDK source (<code>src.zip</code> or the <code>openjdk/jdk</code> repository), look up a constant in <code>HashMap.java</code>, read one section of the JLS (language specification) and the JVMS (virtual machine specification), look up a JEP (JDK Enhancement Proposal) and see whether it is still a <em>preview</em> or already final — then write a short program that runs for real on your machine. When you finish, you can check an interview answer in under 5 minutes.</p>

<h3>Why look things up yourself: where answers come from and how far to trust each</h3>
<p>Picture your PRO192 exam. The <strong>JLS/JVMS specifications</strong> are the <em>exam rules</em> — written once, every exam room must follow them. The <strong>JDK source code</strong> is <em>how the examiner really marks</em> in this particular exam — it may differ from last term. <strong>Blogs, videos and AI answers</strong> are <em>rumours in the class chat group</em> — usually right, sometimes out of date, and you cannot tell which. <strong>Your own experiment</strong> is <em>doing the exercise yourself</em> — the most certain, but only for that exact question and that exact room.</p>
<p>You sat PRO192 on JDK 8, while your machine and most new services run JDK 21. A "fact" learned on one version may no longer hold on the other. So the first question is always: <strong>"true for which JDK version?"</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · JLS / JVMS specifications (the rules — binding)</span><span class="lz-v">What the Java language and the virtual machine <em>must</em> do. Every conforming JDK follows it. Use it for "does Java <em>guarantee</em> this?".</span></div>
<div class="lz-layer"><span class="lz-k">2 · Javadoc of your release (the API contract — binding)</span><span class="lz-v">What each method promises its caller in that release. Use it for "what am I promised when I call this?".</span></div>
<div class="lz-layer"><span class="lz-k">3 · JEPs (proposal and decision records — NOT binding)</span><span class="lz-v">They answer "when, why, and is it preview?". A JEP is a proposal frozen at the moment it was delivered, so it can go stale; it never overrides the JLS, the JVMS or the Javadoc, and it is not a higher level of trust.</span></div>
<div class="lz-layer"><span class="lz-k">4 · JDK source (what this version really does)</span><span class="lz-v">How the method works inside. It can change between releases; the Javadoc does not force it to stay that way.</span></div>
<div class="lz-layer"><span class="lz-k">5 · Your experiment (evidence on your machine)</span><span class="lz-v">A short program, really run, with the JDK version noted. One counter-example is enough to disprove a wrong claim.</span></div>
<div class="lz-layer"><span class="lz-k">6 · Blogs / videos / AI (hints)</span><span class="lz-v">Use them to learn <em>where to look</em>, never as the final proof.</span></div>
</div>
<table>
<thead><tr><th>The question you have</th><th>Where to look</th><th>Example in this lesson</th></tr></thead>
<tbody>
<tr><td>Does the language <em>guarantee</em> this?</td><td>JLS (language specification)</td><td>§5.1.7: when two <code>Integer</code> objects are equal under <code>==</code></td></tr>
<tr><td>How does the VM execute this instruction?</td><td>JVMS (VM specification)</td><td>chapter 6: the <code>iadd</code> instruction; chapter 4: the class-file version number</td></tr>
<tr><td>What does this method promise its caller?</td><td>Javadoc of your release</td><td><code>Integer.valueOf(int)</code>: "always cache −128..127"</td></tr>
<tr><td>Which release has feature X, is it still preview?</td><td>JEP + the page <code>openjdk.org/projects/jdk/&lt;release&gt;</code> (when and why — not a guarantee)</td><td>JEP 445, JEP 430 → 465</td></tr>
<tr><td>What does this method do inside? What is this constant?</td><td>JDK source</td><td><code>HashMap.java</code>, <code>ArrayList.java</code>, <code>Integer.java</code></td></tr>
<tr><td>On my machine, with this version, what really happens?</td><td>Experiment</td><td>the <code>java File.java</code> programs below</td></tr>
</tbody>
</table>
<div class="callout ok"><p>🟢 <strong>Compared with the Node.js you already use:</strong> the documentation page of Node's <em>built-in</em> modules (<code>fs</code>, <code>http</code>… — not npm packages) has a "Source Code" line at the top pointing to a JavaScript file in the <code>lib</code> directory of the Node repository — the JavaScript part is readable at once, and the C++ part sits in the same repository under <code>src/</code>. The JDK is the same: the Java part of the standard library is readable; the <code>native</code> part (written in C/C++) sits under <code>src/hotspot</code> in the same <code>openjdk/jdk</code> repository. One notable difference: Java has two separate specifications for the <em>language</em> (JLS) and the <em>virtual machine</em> (JVMS) for every release, so the question "does Java guarantee this?" has a place to be looked up.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 — load factor, rehash and HashMap</a>: the load factor is the ratio of elements to buckets, and when it passes the limit a hash table must grow so buckets do not get too long. This lesson does not repeat that theory — it teaches you to <em>find the exact 0.75 and the exact line of code that decides when to grow</em> in JDK 21.</p></div>

<h3>Step 1 — Get the source: <code>src.zip</code>, the <code>openjdk/jdk</code> repository, and what to do without source</h3>
<p>There are four ways in, in order of convenience:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Way 1</span><span class="lz-t">An IDE (IntelliJ, VS Code, NetBeans)</span><span class="lz-d">Hold Ctrl (Cmd on macOS) and click a class name such as <code>HashMap</code> — the IDE opens the source of exactly the JDK you chose for the project.</span></div>
<div class="lz-step"><span class="lz-k">Way 2</span><span class="lz-t"><code>src.zip</code> inside the JDK</span><span class="lz-d">Many JDK builds ship <code>lib/src.zip</code> in the install directory. Inside, code is grouped by module: <code>java.base/java/util/HashMap.java</code>.</span></div>
<div class="lz-step"><span class="lz-k">Way 3</span><span class="lz-t">The <code>github.com/openjdk/jdk</code> repository</span><span class="lz-d">A path like <code>src/java.base/share/classes/java/util/HashMap.java</code>. Pick the right <em>tag</em> for your release, and use History/Blame to see why a line was written.</span></div>
<div class="lz-step"><span class="lz-k">Way 4</span><span class="lz-t"><code>javap</code> when there is no source</span><span class="lz-d">A tool bundled with the JDK that prints the bytecode of any class, including the JDK's own.</span></div>
</div>
<p>Commands to find and open <code>src.zip</code> (for macOS, Linux, or Git Bash on Windows; substitute the path for your machine. Plain Windows has no <code>ls</code>, <code>unzip</code>, <code>grep</code>, <code>less</code> or <code>xxd</code> — use the PowerShell version below):</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS / Linux / Git Bash — 1. Where is your JDK and which version is it?</span>
java -XshowSettings:properties -version 2&gt;&amp;1 | grep -E "java.home|java.version "
<span class="tok-comment"># 2. Is there a src.zip? Try opening HashMap.java</span>
ls "&lt;java.home&gt;/lib/src.zip"
unzip -p "&lt;java.home&gt;/lib/src.zip" java.base/java/util/HashMap.java | less</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Windows PowerShell: the same three steps with what ships with Windows and the JDK</span>
java -XshowSettings:properties -version 2&gt;&amp;1 | Select-String "java.home|java.version "
Get-Item "&lt;java.home&gt;/lib/src.zip"
jar tf "&lt;java.home&gt;/lib/src.zip" | Select-String "java/util/HashMap.java"
jar xf "&lt;java.home&gt;/lib/src.zip" java.base/java/util/HashMap.java</code></pre>
<p>The <code>jar</code> tool is part of every JDK on every operating system, so <code>jar tf</code> (list) and <code>jar xf</code> (extract) replace <code>unzip</code>; the extracted file lands in the current folder under <code>java.base/java/util/HashMap.java</code>, ready to open in any editor. On the authoring machine (Homebrew <code>openjdk@21</code> 21.0.9, macOS) <code>ls -l</code> shows a <code>src.zip</code> of about 54 MB and the <code>jar</code> commands list and extract <code>HashMap.java</code>. I did not run the PowerShell lines on a Windows machine — they use standard cmdlets, so check them on yours.</p>
<p><strong>If the file is missing</strong> (<code>No such file</code> / <code>Cannot find path</code>) — not every JDK package ships it — you have four fallbacks, in order: (1) an IDE: Ctrl/Cmd-click <code>HashMap</code> and let it download or attach the sources; (2) open the exact tag on GitHub, e.g. <code>github.com/openjdk/jdk/blob/jdk-21-ga/src/java.base/share/classes/java/util/HashMap.java</code>; (3) install a package that includes it — on Debian/Ubuntu a separate package such as <code>openjdk-21-source</code>, or another vendor's JDK build; (4) <code>git clone --depth 1 --branch jdk-21-ga https://github.com/openjdk/jdk</code> (hundreds of MB). The rest of this lesson only needs <em>one</em> of them.</p>
<table>
<thead><tr><th>macOS / Linux / Git Bash</th><th>Windows PowerShell</th></tr></thead>
<tbody>
<tr><td><code>cmd | grep -E "a|b"</code></td><td><code>cmd | Select-String "a|b"</code> (or <code>findstr "a b"</code>)</td></tr>
<tr><td><code>cmd | grep -A16 "text"</code></td><td><code>cmd | Select-String "text" -Context 0,16</code></td></tr>
<tr><td><code>ls file</code></td><td><code>Get-Item file</code></td></tr>
<tr><td><code>unzip -p src.zip path | less</code></td><td><code>jar xf src.zip path</code>, then open the file</td></tr>
<tr><td><code>xxd -l 8 file</code></td><td><code>[System.IO.File]::ReadAllBytes("file")[0..7] | ForEach-Object { $_.ToString("x2") }</code></td></tr>
</tbody>
</table>
<p>The JDK source quoted in this lesson is version <strong>21.0.9</strong>, taken from <code>src.zip</code>. The <code>openjdk/jdk</code> repository is the line under active development and has tags such as <code>jdk-21-ga</code> for the first release of 21; the 21.0.x update releases live in a separate repository, <code>openjdk/jdk21u</code>. When you read the <code>master</code> branch on GitHub you are looking at code <em>newer</em> than JDK 21 — a line may already be different, so switch to the right tag before drawing a conclusion.</p>
<p>Each directory in the repository has a role. Remembering three places is enough:</p>
<table>
<thead><tr><th>Directory in the repository</th><th>What it holds</th><th>Use it when</th></tr></thead>
<tbody>
<tr><td><code>src/java.base/share/classes</code></td><td>The Java code of the core library: <code>java.lang</code>, <code>java.util</code>, <code>java.util.concurrent</code>, <code>java.io</code>, <code>java.nio</code></td><td>You ask "what does <code>HashMap</code>/<code>Thread</code> do inside?"</td></tr>
<tr><td><code>src/hotspot</code></td><td>The C++ code of HotSpot — the JVM itself: class loading, GC, JIT</td><td>A Java method is declared <code>native</code>, or the question is about GC/JIT</td></tr>
<tr><td><code>test/jdk</code></td><td>The JDK's own tests, arranged by the same package names</td><td>You want to know which examples check the <em>intended</em> behaviour</td></tr>
</tbody>
</table>
<h4>When a method is <code>native</code>: stop at the border</h4>
<p>Some methods have no Java body. Ask <code>javap</code>: it lists a class's method signatures, and the <code>native</code> ones show up at once:</p>
<pre><code class="language-bash">javap -p java.lang.Object | grep native</code></pre>
<div class="out">  public final native java.lang.Class&lt;?&gt; getClass();
  public native int hashCode();
  protected native java.lang.Object clone() throws java.lang.CloneNotSupportedException;
  public final native void notify();
  public final native void notifyAll();
  private final native void wait0(long) throws java.lang.InterruptedException;</div>
<p>So the default <code>Object.hashCode()</code> cannot be read in <code>Object.java</code> — its body lives in HotSpot's C++ code (the <code>src/hotspot</code> directory). This is the border of "reading <code>src.zip</code>": at a <code>native</code> method you move to <code>src/hotspot</code>, or you prove the behaviour by experiment.</p>
<p>And when you have no source but want to see what a Java method does? The static <code>hash</code> method of <code>HashMap</code>, read straight from the bytecode of the running JDK:</p>
<pre><code class="language-bash">javap -c -p java.util.HashMap | grep -A16 "static final int hash(java.lang.Object);"</code></pre>
<div class="out">  static final int hash(java.lang.Object);
    Code:
       0: aload_0
       1: ifnonnull     8
       4: iconst_0
       5: goto          19
       8: aload_0
       9: invokevirtual #1                  // Method java/lang/Object.hashCode:()I
      12: dup
      13: istore_1
      14: iload_1
      15: bipush        16
      17: iushr
      18: ixor
      19: ireturn</div>
<p>Read it slowly: if the parameter is null (<code>ifnonnull</code>) return 0; otherwise call <code>hashCode()</code>, duplicate (<code>dup</code>) the result so it can be stored into local variable <code>h</code>, push <code>h</code> and the number 16, <code>iushr</code> is the unsigned right shift (<code>&gt;&gt;&gt;</code> in Java), <code>ixor</code> is XOR, then return. It is exactly <code>(h = key.hashCode()) ^ (h &gt;&gt;&gt; 16)</code>. Lesson 1.1 teaches bytecode reading in full; here you only need to know there <em>is a way</em> when source is missing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the source of the wrong version.</strong> You open <code>master</code> on GitHub, see a neat piece of code, and conclude "JDK 21 does it this way". But <code>master</code> is code under development and may have changed after release 21. And an article from the JDK 7/8 era may describe the old way. How to avoid it: run <code>java --version</code> first, open <code>src.zip</code> or the tag of exactly that version, and write the JDK version into every conclusion ("true for 21.0.9").</p></div>

<h3>Step-by-step runs: six look-ups on your own machine</h3>
<p>Each time, the same rhythm: <strong>guess → look up the source → run → compare</strong>. Save each program as a file and run it with <code>java Name.java</code> (JDK 21 runs a source file directly, no <code>javac</code> needed; JEP 330). The output below is copied from a real run on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — machine-specific values will differ on yours, while the figures quoted here are JDK 21 constants.</p>

<h4>Run 1 — Look up the constants of <code>HashMap</code></h4>
<p>Guess first: how many buckets by default, what load factor, how many entries in one bucket before it becomes a tree? Then open <code>HashMap.java</code> and use three techniques: <strong>(1) find the declaration</strong> (Ctrl+F the constant's name), <strong>(2) read the comment right above it</strong>, <strong>(3) find where the constant is used</strong> (Ctrl+F again — comments say what "should" happen, the usage says what <em>does</em>).</p>
<pre><code class="language-java">    static final int DEFAULT_INITIAL_CAPACITY = 1 &lt;&lt; 4; // aka 16
    static final int MAXIMUM_CAPACITY = 1 &lt;&lt; 30;
    static final float DEFAULT_LOAD_FACTOR = 0.75f;
    static final int TREEIFY_THRESHOLD = 8;
    static final int UNTREEIFY_THRESHOLD = 6;
    static final int MIN_TREEIFY_CAPACITY = 64;</code></pre>
<p>(Quoted from <code>HashMap.java</code>, JDK 21.0.9, the constant declarations; I left out the Javadoc blocks between the lines.) The comment under <code>DEFAULT_INITIAL_CAPACITY</code> says plainly <em>"MUST be a power of two"</em>. Now ask the JVM itself to cross-check, using reflection — the technique of reading a private field at run time:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class HangSo {
    public static void main(String[] args) throws Exception {
        String[] ten = {"DEFAULT_INITIAL_CAPACITY", "DEFAULT_LOAD_FACTOR", "TREEIFY_THRESHOLD",
                        "UNTREEIFY_THRESHOLD", "MIN_TREEIFY_CAPACITY", "MAXIMUM_CAPACITY"};
        for (String t : ten) {
            Field f = HashMap.class.getDeclaredField(t);
            f.setAccessible(true);
            System.out.println(t + " = " + f.get(null));
        }
        System.out.println("java.version = " + System.getProperty("java.version"));
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED HangSo.java</code></pre>
<div class="out">DEFAULT_INITIAL_CAPACITY = 16
DEFAULT_LOAD_FACTOR = 0.75
TREEIFY_THRESHOLD = 8
UNTREEIFY_THRESHOLD = 6
MIN_TREEIFY_CAPACITY = 64
MAXIMUM_CAPACITY = 1073741824
java.version = 21.0.9</div>
<p>It matches the source. The flag <code>--add-opens java.base/java.util=ALL-UNNAMED</code> is required: since JDK 17 (JEP 403) the JDK core is closed by default. Leave the flag out and you get exactly this error (first line; the number after the @ differs on each run):</p>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field static final int java.util.HashMap.DEFAULT_INITIAL_CAPACITY accessible: module java.base does not "opens java.util" to unnamed module @4c40b76e</div>
<div class="callout warn"><p>⚠ Opening the door into <code>java.util</code> is for learning and experiments only. Do not put reflection into the JDK's internals in production code: a later JDK may rename the field and your code breaks. Lesson 7.2 covers <code>--add-opens</code> properly.</p></div>
<p><strong>What does "treeify at 8" mean in actual numbers?</strong> In <code>putVal</code> the loop variable <code>binCount</code> is 0 while <code>p</code> is the <em>first</em> node of the chain; each pass moves to the next node, and at the end of the chain the new node is appended and then <code>binCount &gt;= 7</code> is tested. With <code>binCount = 0</code> the new node is the 2nd node, so <code>binCount = 7</code> means the new node is the <strong>9th</strong>. So the chain must reach <strong>9 nodes</strong>, and only then does <code>treeifyBin</code> look at the table — which must have <strong>at least 64 buckets</strong> to really make a tree. Prove it with a key class whose <code>hashCode()</code> is always 1, so every key collides into one bucket (the program prints the type of the first node in that bucket after each <code>put</code>):</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class Treeify {
    static final class Key {            // every Key has hashCode 1: all collide in one bucket
        final int id;
        Key(int id) { this.id = id; }
        @Override public int hashCode() { return 1; }
        @Override public boolean equals(Object o) { return o instanceof Key k &amp;&amp; k.id == id; }
    }
    public static void main(String[] args) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        HashMap&lt;Key, Integer&gt; m = new HashMap&lt;&gt;();
        for (int i = 1; i &lt;= 11; i++) {
            m.put(new Key(i), i);
            Object[] t = (Object[]) f.get(m);
            Object first = t[1];       // hash 1 -&gt; bucket 1
            System.out.println("put " + i + ": table=" + t.length + " first node=" + first.getClass().getSimpleName());
        }
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED Treeify.java</code></pre>
<div class="out">put 1: table=16 first node=Node
put 2: table=16 first node=Node
put 3: table=16 first node=Node
put 4: table=16 first node=Node
put 5: table=16 first node=Node
put 6: table=16 first node=Node
put 7: table=16 first node=Node
put 8: table=16 first node=Node
put 9: table=32 first node=Node
put 10: table=64 first node=Node
put 11: table=64 first node=TreeNode</div>
<p>Read it: puts 1–8 leave a plain <code>Node</code> chain. The <strong>9th</strong> put reaches <code>binCount &gt;= 7</code> but the table has only 16 buckets, so <code>treeifyBin</code> just doubles it (16 → 32) — no tree. The 10th put tries again and doubles to 64. Only the <strong>11th</strong> put finds a table of 64 buckets and the first node becomes a <code>TreeNode</code>. <em>What if</em> you only knew the constant 8? You would predict a tree at the 9th key — wrong in this run; the constant <code>TREEIFY_THRESHOLD</code> alone decides nothing, the table size decides too.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a constant and thinking you understand the behaviour.</strong> <code>TREEIFY_THRESHOLD = 8</code> sounds like "a bucket with 8 entries turns into a tree". Do step 3 (find the usage) before you believe it. In <code>putVal</code>: <code>if (binCount &gt;= TREEIFY_THRESHOLD - 1) treeifyBin(tab, hash);</code> — it runs <em>after</em> the new node is appended to the chain. And in <code>treeifyBin</code>: <code>if (tab == null || (n = tab.length) &lt; MIN_TREEIFY_CAPACITY) resize();</code> — so a table with fewer than 64 buckets does <em>not</em> become a tree, it grows instead. In numbers: the chain must reach <strong>9 nodes</strong> <em>and</em> the table must have <strong>at least 64 buckets</strong> — the "8" alone is not the rule. A constant is only one piece; the behaviour lives where it is used. The details are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">lesson 3.2</a>.</p></div>

<h4>Run 2 — Look up <code>hash()</code> and the bucket index</h4>
<p>Open <code>HashMap.java</code> and find <code>static final int hash</code>. Above it is a long comment explaining why the bits are mixed. The method is:</p>
<pre><code class="language-java">    static final int hash(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
    }</code></pre>
<p>The comment says: the table length is a power of two, so the bucket index is taken with the bit <em>mask</em> <code>(n - 1) &amp; hash</code> (it keeps the low bits), which means hash codes differing only in the high bits would always land in the same bucket; so the high bits are "pulled down" onto the low bits with one XOR. Run it to see whether that is true — including against the real <code>HashMap.hash</code>, called by reflection:</p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.HashMap;

class HashSpread {
    public static void main(String[] args) throws Exception {
        Method m = HashMap.class.getDeclaredMethod("hash", Object.class);
        m.setAccessible(true);
        int n = 16;
        Object[] khoa = {"Cuong", "FPTU", 65536, 65537, 131072, null};
        for (Object k : khoa) {
            int h = (k == null) ? 0 : k.hashCode();
            int tuTay = (k == null) ? 0 : (h ^ (h &gt;&gt;&gt; 16));
            int thatSu = (int) m.invoke(null, k);
            System.out.printf("key=%-6s hashCode=%-11d tuTay==HashMap.hash? %-5b ngan(khong tron)=%-2d ngan(co tron)=%d%n",
                    k, h, tuTay == thatSu, (n - 1) &amp; h, (n - 1) &amp; thatSu);
        }
    }
}</code></pre>
<div class="out">key=Cuong  hashCode=65471638    tuTay==HashMap.hash? true  ngan(khong tron)=6  ngan(co tron)=1
key=FPTU   hashCode=2164939     tuTay==HashMap.hash? true  ngan(khong tron)=11 ngan(co tron)=10
key=65536  hashCode=65536       tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=1
key=65537  hashCode=65537       tuTay==HashMap.hash? true  ngan(khong tron)=1  ngan(co tron)=0
key=131072 hashCode=131072      tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=2
key=null   hashCode=0           tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=0</div>
<p>Read the last column (<code>ngan</code> means bucket; <code>khong tron</code> is "without mixing", <code>co tron</code> is "with mixing"). The hand-written formula matches <code>HashMap.hash</code> on all six lines. The keys <code>65536</code> and <code>131072</code> differ only in the high bits: <em>without mixing</em> both land in bucket 0 (a collision); <em>with mixing</em> they land in buckets 1 and 2. <code>hash(null)</code> is defined as 0 (the <code>key == null ? 0</code> branch — <code>hashCode()</code> is never called on null), so a null key goes to bucket 0 and the map does not throw a <code>NullPointerException</code> (NPE). Only one null key fits, because a second <code>put(null, …)</code> overwrites the first. The buckets of <code>"Cuong"</code> and <code>"FPTU"</code> are concrete numbers you can check on your own machine.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Hash the key</span><span class="lz-d"><code>hash(key)</code>: call <code>hashCode()</code>, XOR it with itself shifted right 16 bits. A null key gives 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick the bucket</span><span class="lz-d"><code>(n - 1) &amp; hash</code> where <code>n</code> is the length of the <code>table</code> array (a power of two) — faster than a remainder.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Place into the bucket</span><span class="lz-d">Empty bucket: create a node. Bucket already has nodes: compare with <code>equals</code>, overwrite or append (too long and it may become a tree).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Count, and maybe grow</span><span class="lz-d"><code>if (++size &gt; threshold) resize();</code> — the deciding line, see run 3.</span></div>
</div>

<h4>Run 3 — Check the claim "HashMap grows when 75% full"</h4>
<p>It sounds right, but <em>75% of what, and exactly when</em>? Look at the end of <code>putVal</code>; the real lines are:</p>
<pre><code class="language-java">        ++modCount;
        if (++size &gt; threshold)
            resize();
        afterNodeInsertion(evict);
        return null;</code></pre>
<p>This says: <em>after</em> inserting the new entry and incrementing <code>size</code>, only if <code>size</code> is <strong>strictly greater</strong> than <code>threshold</code> does it grow. And the default <code>threshold</code>, set in <code>resize()</code>, is <code>(int)(DEFAULT_LOAD_FACTOR * DEFAULT_INITIAL_CAPACITY)</code> = 0.75 × 16 = 12. So: the 12th entry does not grow it, the <strong>13th</strong> does. And the <code>table</code> array is only allocated when <code>resize()</code> runs for the first time, i.e. at the first <code>put</code>. That is a <em>prediction from the source</em>. Now look at the real thing:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class Resize {
    static int doDai(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        Object[] t = (Object[]) f.get(m);
        return t == null ? 0 : t.length;
    }
    static int nguong(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("threshold");
        f.setAccessible(true);
        return (int) f.get(m);
    }
    public static void main(String[] args) throws Exception {
        HashMap&lt;Integer, String&gt; m = new HashMap&lt;&gt;();
        System.out.println("vua new: table=" + doDai(m) + " threshold=" + nguong(m));
        int truoc = doDai(m);
        for (int i = 1; i &lt;= 100; i++) {
            m.put(i, "v" + i);
            int sau = doDai(m);
            if (sau != truoc) {
                System.out.println("sau put thu " + i + ": table " + truoc + " -&gt; " + sau + ", threshold=" + nguong(m));
                truoc = sau;
            }
        }
    }
}</code></pre>
<div class="out">vua new: table=0 threshold=0
sau put thu 1: table 0 -&gt; 16, threshold=12
sau put thu 13: table 16 -&gt; 32, threshold=24
sau put thu 25: table 32 -&gt; 64, threshold=48
sau put thu 49: table 64 -&gt; 128, threshold=96
sau put thu 97: table 128 -&gt; 256, threshold=192
…</div>
<p>Exactly as deduced from the source, and it <em>corrects</em> two things blogs often write loosely (the program's labels mean "just after new" and "after the n-th put"): (1) right after <code>new HashMap&lt;&gt;()</code> the table has <strong>0</strong> buckets, not 16; the 16 buckets appear at the first <code>put</code>; (2) growth happens at the <strong>13th</strong> put (not the 12th) — the threshold is 12 and it must be exceeded; every growth doubles both the bucket count and the threshold. All of this is for <code>new HashMap&lt;&gt;()</code> with no argument.</p>

<p><strong>Scope of these numbers: the no-argument constructor only.</strong> With <code>new HashMap&lt;&gt;(n)</code> the first table size is <code>tableSizeFor(n)</code> (the smallest power of two ≥ n) and the field <code>threshold</code> temporarily holds that capacity until the first <code>put</code> computes the real threshold, so the 12 → 13 figure changes. Check two cases (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a> covers <code>HashMap(int)</code> in full):</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class ResizeCap {
    static Object field(HashMap&lt;?, ?&gt; m, String name) throws Exception {
        Field f = HashMap.class.getDeclaredField(name);
        f.setAccessible(true);
        return f.get(m);
    }
    public static void main(String[] args) throws Exception {
        for (int cap : new int[] {10, 100}) {
            HashMap&lt;Integer, String&gt; m = new HashMap&lt;&gt;(cap);
            System.out.println("new HashMap&lt;&gt;(" + cap + "): table=" + field(m, "table") + " threshold=" + field(m, "threshold"));
            int truoc = 0;
            for (int i = 1; i &lt;= 200; i++) {
                m.put(i, "v");
                Object[] t = (Object[]) field(m, "table");
                if (t.length != truoc) {
                    System.out.println("  after put " + i + ": table -&gt; " + t.length + ", threshold=" + field(m, "threshold"));
                    truoc = t.length;
                }
            }
        }
    }
}</code></pre>
<div class="out">new HashMap&lt;&gt;(10): table=null threshold=16
  after put 1: table -&gt; 16, threshold=12
  after put 13: table -&gt; 32, threshold=24
  after put 25: table -&gt; 64, threshold=48
  after put 49: table -&gt; 128, threshold=96
  after put 97: table -&gt; 256, threshold=192
  after put 193: table -&gt; 512, threshold=384
new HashMap&lt;&gt;(100): table=null threshold=128
  after put 1: table -&gt; 128, threshold=96
  after put 97: table -&gt; 256, threshold=192
  after put 193: table -&gt; 512, threshold=384</div>
<p><code>new HashMap&lt;&gt;(10)</code> happens to give the same 16 buckets and threshold 12 as the default. <code>new HashMap&lt;&gt;(100)</code> gives <strong>128</strong> buckets and threshold 96, so its first growth is at the <strong>97th</strong> put, not the 13th. (The line <code>table=null threshold=16</code> is the state right after <code>new</code>: the 16 here is the stored capacity, not yet a threshold.)</p>
<h4>Run 4 — Read one JLS section: when two <code>Integer</code> objects may be "equal" under <code>==</code></h4>
<p>The JLS (Java Language Specification) is the document that defines the <em>language</em>: syntax, types, conversions, how expressions are evaluated. The page for release 21 is split by chapter (<code>jls-5.html</code> is chapter 5 — Conversions and Contexts), and each section is numbered like §5.1.7. A way to read it without getting lost:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Find the right section</div><div class="lz-nsub">Use the chapter's table of contents, or Ctrl+F a keyword ("boxing"). Don't read from the top.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Underline the commitment verbs</div><div class="lz-nsub">"is always", "must", "is a compile-time error" are <em>mandatory</em>. "may", "can", "allows (but does not require)" are <em>permitted, not required</em> — do not rely on them.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Read the commentary under the rule</div><div class="lz-nsub">The plain paragraphs after a rule explain the reason and give examples.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Write an experiment</div><div class="lz-nsub">The specification tells you what is <em>guaranteed</em>; the JDK tells you what it <em>currently does</em>. The two can differ.</div></div></div>
</div>
<p>Section §5.1.7 (Boxing Conversion — for example <code>int</code> → <code>Integer</code>) says this, in my paraphrase: if the value being boxed is the result of a constant expression (of type <code>boolean</code>, <code>byte</code>, <code>char</code>, <code>short</code>, <code>int</code> or <code>long</code>) and is <code>true</code>, <code>false</code>, a character with code 0 to 127, or an integer from −128 to 127, then two boxing conversions of it <em>always</em> give the same reference ("It is always the case that a == b"). That part is <strong>mandatory</strong>. The rest of the section says: for other values you may <strong>assume nothing</strong> about whether two boxes are identical; an implementation <em>may</em> cache more (the section mentions caching even ±32K as an example) — "allows (but does not require)".</p>
<p>Now the source: in <code>Integer.java</code>, the method <code>valueOf(int)</code> and the nested class <code>IntegerCache</code>. It even has a comment pointing straight back to the JLS:</p>
<pre><code class="language-java">    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }
    // inside IntegerCache:
    static final int low = -128;
    int h = 127;
    String integerCacheHighPropValue =
        VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
    // ...
    // range [-128, 127] must be interned (JLS7 5.1.7)
    assert IntegerCache.high &gt;= 127;</code></pre>
<p>(Quoted from <code>Integer.java</code>: the <code>valueOf</code> method and the <code>static</code> block of <code>IntegerCache</code>, with lines in between omitted.) The source confirms: the floor −128 is fixed, the ceiling is 127 by default but <em>configurable</em> through a property; the JDK adds <code>assert high &gt;= 127</code> to keep the JLS promise. Now the experiment: run the same program twice, the second time adding <code>-XX:AutoBoxCacheMax=1000</code>.</p>
<pre><code class="language-java">class IntegerCacheThu {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        Integer e = 1000, f = 1000;
        System.out.println("127  == 127  : " + (a == b));
        System.out.println("128  == 128  : " + (c == d));
        System.out.println("1000 == 1000 : " + (e == f));
        System.out.println("1000 equals  : " + e.equals(f));
    }
}</code></pre>
<pre><code class="language-bash">java IntegerCacheThu.java
java -XX:AutoBoxCacheMax=1000 IntegerCacheThu.java</code></pre>
<div class="out">127  == 127  : true
128  == 128  : false
1000 == 1000 : false
1000 equals  : true</div>
<div class="out">127  == 127  : true
128  == 128  : true
1000 == 1000 : true
1000 equals  : true</div>
<table>
<thead><tr><th>Value</th><th>JLS §5.1.7 says</th><th>JDK 21 default</th><th>With <code>-XX:AutoBoxCacheMax=1000</code></th></tr></thead>
<tbody>
<tr><td>127</td><td>always <code>==</code></td><td>true</td><td>true</td></tr>
<tr><td>128</td><td>not guaranteed</td><td>false</td><td>true</td></tr>
<tr><td>1000</td><td>not guaranteed</td><td>false</td><td>true</td></tr>
</tbody>
</table>
<p>Both results are <strong>legal</strong> under the JLS. So "128 == 128 is false" is not a law of Java — it is only the default behaviour of this JDK version. Code that <em>depends on</em> it (or, the other way, on <code>true</code>) is wrong code. The right way is always <code>equals</code>. The deeper look at the Integer cache is in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a>.</p>
<p><strong>A third layer: the Javadoc of <code>Integer.valueOf</code>.</strong> JLS §5.1.7 talks about <em>boxing conversions of constant expressions</em> (<code>Integer a = 127;</code>). Code can also call <code>Integer.valueOf(int)</code> itself, and that method has its own contract in its Javadoc (the comment right above it in <code>Integer.java</code>): <em>"This method will always cache values in the range -128 to 127, inclusive, and may cache other values outside of this range."</em> So the JDK's promise for <code>valueOf</code> is stronger than the language's for boxing, and there are three layers, each with a different strength:</p>
<table>
<thead><tr><th>Layer</th><th>What it covers</th><th>−128..127</th><th>Beyond 127</th></tr></thead>
<tbody>
<tr><td>JLS §5.1.7</td><td>boxing conversion of a <em>constant expression</em> (<code>Integer a = 127;</code>)</td><td><code>==</code> always true</td><td>nothing promised ("allows, does not require")</td></tr>
<tr><td>Javadoc of <code>Integer.valueOf(int)</code></td><td>every explicit call of <code>valueOf</code></td><td>"will always cache"</td><td>"may cache" — not a promise</td></tr>
<tr><td>Implementation (<code>IntegerCache</code>, JDK 21)</td><td>what actually runs</td><td>floor −128 fixed</td><td>ceiling 127 by default; <code>-XX:AutoBoxCacheMax=n</code> can raise it (never below 127)</td></tr>
</tbody>
</table>
<p>A quick run of the Javadoc layer — explicit <code>valueOf</code> calls on variables (so no constant expression is involved), default and with the flag:</p>
<pre><code class="language-java">class ValueOfThu {
    public static void main(String[] args) {
        int x = 127, y = 128, z = 1000;          // not constant expressions: JLS 5.1.7 says nothing about them
        System.out.println("valueOf(127)  == valueOf(127)  : " + (Integer.valueOf(x) == Integer.valueOf(x)));
        System.out.println("valueOf(128)  == valueOf(128)  : " + (Integer.valueOf(y) == Integer.valueOf(y)));
        System.out.println("valueOf(1000) == valueOf(1000) : " + (Integer.valueOf(z) == Integer.valueOf(z)));
    }
}</code></pre>
<pre><code class="language-bash">java ValueOfThu.java
java -XX:AutoBoxCacheMax=1000 ValueOfThu.java</code></pre>
<div class="out">$ java 05c-valueof.java
valueOf(127)  == valueOf(127)  : true
valueOf(128)  == valueOf(128)  : false
valueOf(1000) == valueOf(1000) : false
$ java -XX:AutoBoxCacheMax=1000 05c-valueof.java
valueOf(127)  == valueOf(127)  : true
valueOf(128)  == valueOf(128)  : true
valueOf(1000) == valueOf(1000) : true</div>
<p>127 is <code>true</code> in both runs — that is the Javadoc promise ("always"). 128 and 1000 flip with the flag — that is the implementation ceiling, which the Javadoc only says it "may" move. When you argue about <code>==</code> on boxes, say <em>which layer</em> you rely on: for −128..127 you may rely on the JLS and the Javadoc; above it, on neither.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it works on my machine". </strong>A colleague may run the application with <code>-XX:AutoBoxCacheMax</code> (sometimes it sits in an IDE configuration or in the Dockerfile of an old project), which makes <code>==</code> between two <code>Integer</code> values of 1000 give <code>true</code>. Code comparing with <code>==</code> passes the local tests and then breaks on another machine. The specification only guarantees −128..127; beyond it, use <code>equals</code> or compare the <code>int</code> values.</p></div>

<h4>Run 5 — Read one JVMS section: the <code>iadd</code> instruction and the class-file version number</h4>
<p>The JVMS (Java Virtual Machine Specification) is the document that defines the <em>virtual machine</em>: the structure of the <code>.class</code> file (chapter 4), the memory areas (chapter 2) and the bytecode instruction set (chapter 6, in alphabetical order). Every instruction in chapter 6 has the same layout: <em>Operation</em> (what it does), <em>Format</em> (the bytes), <em>Operand Stack</em> (before → after), <em>Description</em> (conditions, how it runs). For <code>iadd</code> the stack line is <code>..., value1, value2 → ..., result</code>: take the two ints on top, push their sum. Compile an addition method and look:</p>
<pre><code class="language-java">class Cong {
    static int cong(int a, int b) {
        return a + b;
    }
    public static void main(String[] args) {
        System.out.println(cong(2, 3));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build Cong.java
javap -c -p -cp build Cong</code></pre>
<div class="out">Compiled from "Cong.java"
class Cong {
  Cong();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int cong(int, int);
    Code:
       0: iload_0
       1: iload_1
       2: iadd
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       3: iconst_2
       4: iconst_3
       5: invokestatic  #13                 // Method cong:(II)I
       8: invokevirtual #19                 // Method java/io/PrintStream.println:(I)V
      11: return
}</div>
<p>Two things in that output need a word. The numbers <code>#1</code>, <code>#7</code>, <code>#13</code> are <em>indexes into the constant pool</em> — the table of names, types and constants at the start of every class file (lesson 1.1 explains it); <code>javap</code> prints the entry it points to as a comment after <code>//</code>. The <em>operand stack</em> is a last-in-first-out (LIFO) stack that exists once per method call: instructions push values onto it and pop them off, while the <em>local variables</em> (<code>iload_0</code> means slot 0) hold the parameters and variables of that call.</p>
<p>The method <code>cong</code> has only four instructions. Check them against the <code>iadd</code> entry of the JVMS, tracing the stack for the call <code>cong(2, 3)</code> (stack listed from bottom to top):</p>
<table>
<thead><tr><th>Instruction</th><th>What it does</th><th>Stack after it</th></tr></thead>
<tbody>
<tr><td><code>iload_0</code></td><td>load parameter 0 (<code>a</code> = 2)</td><td>2</td></tr>
<tr><td><code>iload_1</code></td><td>load parameter 1 (<code>b</code> = 3)</td><td>2, 3</td></tr>
<tr><td><code>iadd</code></td><td>take the two top numbers, push their sum</td><td>5</td></tr>
<tr><td><code>ireturn</code></td><td>return the int on top to the caller</td><td>(returns 5)</td></tr>
</tbody>
</table>
<p>Next, JVMS chapter 4 says a class file starts with the "magic number" <code>0xCAFEBABE</code>, followed by two 16-bit numbers <code>minor_version</code> and <code>major_version</code>. See it two ways — with <code>javap</code>, and by looking at the first 8 bytes of the file:</p>
<pre><code class="language-bash">javap -v -cp build Cong | grep -E "minor version|major version"
xxd -l 8 build/Cong.class</code></pre>
<div class="out">  minor version: 0
  major version: 65</div>
<div class="out">00000000: cafe babe 0000 0041                      .......A</div>
<p>The first 8 bytes: <code>cafe babe</code>, then <code>0000</code> (minor = 0), then <code>0041</code> — hexadecimal, equal to 65 (4 × 16 + 1). The JVMS has a version table: <em>Java SE 21 ↔ major 65</em>. When someone sends you an <code>UnsupportedClassVersionError</code>, these two numbers tell you which Java release the class file was compiled for, and that the running JVM must be at least that release.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up "the JVMS says" with "what javac actually emits". </strong>The JVMS only defines <em>which instructions are valid and what they mean</em>; it does not say which instruction the compiler <code>javac</code> must choose for a piece of source. For example, string concatenation with <code>+</code> is turned into <code>invokedynamic</code> by <code>javac</code> since JDK 9 (JEP 280), while earlier versions used <code>StringBuilder</code>. So the bytecode you see depends on the <em>javac version</em>. Note the <code>javac</code> version whenever you quote bytecode. Lesson 1.1 goes deeper.</p></div>

<h4>Run 6 — Look up a JEP and tell "preview" from "final"</h4>
<p>A JEP (JDK Enhancement Proposal) is the record of one major change: <code>openjdk.org/jeps/&lt;number&gt;</code>. At the top of each page is an information table: <strong>Owner</strong>, <strong>Type</strong>, <strong>Scope</strong>, <strong>Status</strong>, <strong>Release</strong>, <strong>Relates to</strong> (related JEPs), followed by the sections <em>Summary</em>, <em>Goals</em>, <em>Non-Goals</em>, <em>Motivation</em>, <em>Description</em>. To learn "which JEPs are in release 21", open <code>openjdk.org/projects/jdk/21/</code>.</p>
<p>A JEP can describe a <strong>preview feature</strong>, defined by JEP 12: fully specified and implemented but <em>not yet permanent</em>, it may change or be removed in a later release, and you must pass <code>--enable-preview</code> to use it. Try JEP 445 (JDK 21, preview): unnamed classes and instance <code>main</code> methods. Create the file <code>Hi.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// JEP 445 (JDK 21, PREVIEW): an unnamed class, main needs no "class" / "static".</span>
void main() {
    System.out.println("xin chao tu mot lop khong ten");
}</code></pre>
<pre><code class="language-bash">java Hi.java</code></pre>
<div class="out">chay/jvc-0-1-doc-ma-nguon-jdk/preview/Hi.java:2: error: unnamed classes are a preview feature and are disabled by default.
void main() {
^
  (use --enable-preview to enable unnamed classes)
1 error
error: compilation failed</div>
<p>(The path on the first line is where I put the file on the authoring machine; on yours it prints your own path.) The compiler says it itself: this is a <em>preview</em> and it is <em>disabled by default</em>. Turn it on:</p>
<pre><code class="language-bash">java --enable-preview --source 21 Hi.java</code></pre>
<div class="out">Note: chay/jvc-0-1-doc-ma-nguon-jdk/preview/Hi.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
xin chao tu mot lop khong ten</div>
<p>It runs, with a warning. The most interesting part is inside the class file — tying back to the JVMS from run 5. Compile with the preview flag and look at the version number:</p>
<pre><code class="language-bash">javac --enable-preview --release 21 -d build-preview Hi.java
javap -v -cp build-preview Hi | grep -E "minor version|major version"
java -cp build-preview Hi</code></pre>
<div class="out">  minor version: 65535
  major version: 65</div>
<div class="out">Error: LinkageError occurred while loading main class Hi
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Hi (class file version 65.65535). Try running with '--enable-preview'</div>
<p>A "preview" class file carries <code>minor_version = 65535</code> (all bits set) — the marker that JEP 12 and the JVMS prescribe. The JVM refuses to run it without <code>--enable-preview</code>. The practical consequence: <strong>a class file that uses release-21 preview features runs only on exactly a JVM 21 with the flag</strong>; move to another release and it breaks.</p>
<p>Follow the "life" of a feature through its related JEPs (the "Relates to" row on each page):</p>
<table>
<thead><tr><th>Feature</th><th>JDK 21</th><th>Afterwards</th></tr></thead>
<tbody>
<tr><td>Unnamed classes + instance <code>main</code></td><td>JEP 445 — preview</td><td>JEP 463 (JDK 22, second preview, renamed "Implicitly Declared Classes…") → JEP 512 (JDK 25, final: "Compact Source Files and Instance Main Methods")</td></tr>
<tr><td>String Templates</td><td>JEP 430 — preview</td><td>JEP 459 (JDK 22, second preview) → JEP 465 "String Templates (Preview Removed)" — status <em>Closed / Withdrawn</em>: withdrawn, gone since JDK 23</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the status "Closed / Delivered" and thinking the feature is final. </strong>The page of JEP 430 says <em>Status: Closed / Delivered, Release: 21</em> — meaning the JEP has done <em>its</em> job (it put the preview into JDK 21), not that "String Templates became an official feature". Also look at the title for the word <strong>(Preview)</strong>. A 2023 blog post teaching "use String Templates in your project" would make your code break on JDK 23. How to protect yourself: before teaching or using a feature, look up its JEP, check whether the title says "(Preview)" and what the <em>next JEP under "Relates to"</em> says.</p></div>
<div class="note-ct">A real, named incident: <strong>Log4Shell — CVE-2021-44228</strong> (published December 2021). Log4j 2 performed JNDI lookups inside the very string being logged, so user data could become a command and lead to remote code execution. In those days many articles rushed out differing workarounds. The right source to learn "is the version I use affected?" is the project's official security page (<code>logging.apache.org/log4j/2.x/security.html</code>) and the CVE entry on NVD (<code>nvd.nist.gov</code>) — the same spirit: "go to the origin, don't trust the copy".</div>

<h3>Checking an interview answer by experiment — a 5-step routine</h3>
<p>You have now walked through every source. Put them together into a habit that people with 3–4 years of experience tend to have:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the claim verbatim</span><span class="lz-d">Write down the sentence you heard, word for word: "<code>new ArrayList()</code> creates an array of 10".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write your prediction FIRST</span><span class="lz-d">True or false and why — so you cannot fool yourself after seeing the result.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Look up the right kind of source</span><span class="lz-d">"Guaranteed?" → JLS/JVMS/Javadoc. "Inside?" → source. "Which release?" → JEP.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">A small experiment, really run</span><span class="lz-d">One <code>java File.java</code> file that prints exactly what needs checking — not something vague.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record the verdict with the version</span><span class="lz-d">"True/False on JDK 21.0.9, run", and paste the source line as evidence.</span></div>
</div>
<h4>Example A — "<code>new ArrayList()</code> creates an array of 10 slots, and grows by half"</h4>
<p>Step 2 (predict): it sounds familiar from textbooks, but I suspect "already has 10". Step 3 (source): in <code>ArrayList.java</code> the no-argument constructor assigns <code>elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA</code> (a shared empty array), and the method <code>grow</code>:</p>
<pre><code class="language-java">    private Object[] grow(int minCapacity) {
        int oldCapacity = elementData.length;
        if (oldCapacity &gt; 0 || elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
            int newCapacity = ArraysSupport.newLength(oldCapacity,
                    minCapacity - oldCapacity, /* minimum growth */
                    oldCapacity &gt;&gt; 1           /* preferred growth */);
            return elementData = Arrays.copyOf(elementData, newCapacity);
        } else {
            return elementData = new Object[Math.max(DEFAULT_CAPACITY, minCapacity)];
        }
    }</code></pre>
<p>Reading it: if it is the shared "default" empty array, allocate <code>max(10, minCapacity)</code> slots; otherwise grow by <code>oldCapacity &gt;&gt; 1</code> (half). Step 4:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.ArrayList;

class ArrayListSoi {
    static int dungLuong(ArrayList&lt;?&gt; l) throws Exception {
        Field f = ArrayList.class.getDeclaredField("elementData");
        f.setAccessible(true);
        return ((Object[]) f.get(l)).length;
    }
    public static void main(String[] args) throws Exception {
        ArrayList&lt;Integer&gt; l = new ArrayList&lt;&gt;();
        System.out.println("vua new, size=0: elementData.length = " + dungLuong(l));
        int truoc = dungLuong(l);
        for (int i = 1; i &lt;= 40; i++) {
            l.add(i);
            int sau = dungLuong(l);
            if (sau != truoc) {
                System.out.println("sau add thu " + i + ": " + truoc + " -&gt; " + sau);
                truoc = sau;
            }
        }
    }
}</code></pre>
<div class="out">vua new, size=0: elementData.length = 0
sau add thu 1: 0 -&gt; 10
sau add thu 11: 10 -&gt; 15
sau add thu 16: 15 -&gt; 22
sau add thu 23: 22 -&gt; 33
sau add thu 34: 33 -&gt; 49</div>
<p>Step 5, verdict (JDK 21.0.9): the claim "creates an array of 10 slots" is <strong>false at the moment of <code>new</code></strong> (it is 0; the array is only allocated when the first element is added), but <strong>true after the first <code>add</code></strong> (10 slots). "Grows by half" is approximately right: 10 → 15 → 22 → 33 → 49, each time adding the integer part of half (15 + 7 = 22). Do not say "exactly 1.5 times" — 15 → 22 is not 22.5. How to protect yourself when you know the size in advance: <code>new ArrayList&lt;&gt;(10_000)</code> allocates a big enough array at once (see the constructor with a parameter: <code>this.elementData = new Object[initialCapacity]</code>), avoiding many copies. Lesson 3.1 goes deeper.</p>
<h4>Example B — three "everyone says so" claims, one snippet each</h4>
<p>Claim 1: "<code>HashMap</code> allows a null key, <code>Hashtable</code> does not." Claim 2: "<code>ConcurrentHashMap</code> also allows a null key." Claim 3: "<code>List.of(...)</code> returns a modifiable list." The source of <code>ConcurrentHashMap.putVal</code> begins with <code>if (key == null || value == null) throw new NullPointerException();</code> — claim 2 is almost certainly false; run it to confirm:</p>
<pre><code class="language-java">import java.util.*;

class KiemCau {
    public static void main(String[] args) {
        Map&lt;String, String&gt; hm = new HashMap&lt;&gt;();
        hm.put(null, "ok");
        System.out.println("HashMap put(null): " + hm.get(null));
        try {
            new Hashtable&lt;String, String&gt;().put(null, "x");
        } catch (NullPointerException ex) {
            System.out.println("Hashtable put(null): NullPointerException");
        }
        try {
            new java.util.concurrent.ConcurrentHashMap&lt;String, String&gt;().put(null, "x");
        } catch (NullPointerException ex) {
            System.out.println("ConcurrentHashMap put(null): NullPointerException");
        }
        try {
            List.of(1, 2, 3).add(4);
        } catch (UnsupportedOperationException ex) {
            System.out.println("List.of(...).add: UnsupportedOperationException");
        }
    }
}</code></pre>
<div class="out">HashMap put(null): ok
Hashtable put(null): NullPointerException
ConcurrentHashMap put(null): NullPointerException
List.of(...).add: UnsupportedOperationException</div>
<p>Claim 1 true, claim 2 false, claim 3 false — each took under a minute. An honest note about the <strong>limits</strong> of the method: an experiment only proves things for <em>one JDK version, one machine, one run</em>. One counter-example is enough to refute an "always" claim, but one "true" does not prove "every time". For concurrency correctness, run it many times; for speed — for example "A is faster than B" — do not measure with a crude loop; you need a measuring tool such as JMH (that part needs JMH — not run here; you will meet it in chapter 12).</p>
<p>When answering in an interview, the shortest record you can train yourself to keep:</p>
<pre><code class="language-text">Claim heard   : new ArrayList() creates an array of 10
Prediction    : false at the moment of new
Source        : ArrayList.java, grow() and DEFAULTCAPACITY_EMPTY_ELEMENTDATA
Experiment    : ArrayListSoi.java (read elementData.length by reflection)
Result        : 0 at new; 0 -&gt; 10 at the first add; 10 -&gt; 15 -&gt; 22 -&gt; 33 -&gt; 49
Version       : JDK 21.0.9</code></pre>

<h3>How it is done at a company</h3>
<ul>
<li><strong>In code review:</strong> when a colleague writes "per the JLS…" or "<code>HashMap</code> always…", a good colleague attaches the <em>section number</em> or the <em>file:line</em> of the source, not just a blog link. Do the same: one "(JLS §5.1.7)" in a PR comment convinces more than ten lines of explanation.</li>
<li><strong>Deciding on a JDK upgrade:</strong> read the page <code>openjdk.org/projects/jdk/&lt;release&gt;</code> of the target release to learn which JEPs change behaviour (for example strong encapsulation of JDK internals, JEP 403 in release 17), instead of waiting for a red build. Lesson 7.3 does this for a whole project.</li>
<li><strong>A Spring Boot service running in Docker:</strong> the JDK version sits in the <code>FROM</code> line of the Dockerfile; do not assume "my machine has 21, so the server does too". Run <code>java --version</code> inside the container and record it in the project docs. Every conclusion such as "in production it grows when…" must carry that version.</li>
<li><strong>Checking the version of a running service:</strong> <code>jcmd</code> with no arguments lists the JVM processes and their pids. Then <code>jcmd &lt;pid&gt; VM.version</code> prints the exact JVM version, <code>jcmd &lt;pid&gt; VM.system_properties</code> prints <code>java.version</code>, <code>java.home</code> and every <code>-D</code> property, and <code>jcmd &lt;pid&gt; VM.flags</code> prints the <code>-XX</code> flags (that is how you would catch a leftover <code>-XX:AutoBoxCacheMax</code>). <code>java -XshowSettings:properties -version</code> only tells you about the <code>java</code> on your PATH, not about the process that is really running. Now "write the version in every conclusion" works on production too.</li>
<li><strong>When the source alone is ambiguous:</strong> read the Javadoc of that release (the contract) and the tests under <code>test/jdk</code> in the repository — a test shows the <em>intended</em> behaviour with a concrete example. Cite all three (Javadoc, source line, test) when you must settle a dispute.</li>
<li><strong>The preview flag is forbidden in production:</strong> if the build has <code>--enable-preview</code>, class files carry <code>minor_version 65535</code> and run on exactly one JVM release. Many teams ban it outright in their conventions and check with <code>javap -v</code> on the built artefact.</li>
<li><strong>Security vulnerabilities:</strong> look up the CVE on NVD and the project's advisory page, and compare the <em>affected versions</em> with the version you use (as in the Log4Shell case above).</li>
<li><strong>Observation tools:</strong> when a behaviour looks odd, go find the source at once — <code>javap</code> for bytecode, the source for logic, and JFR/<code>jcmd</code> (chapter 12) for real measurements. Put "verdict + version + how to check" in the team wiki so the next person does not have to trust anyone's word.</li>
</ul>

<h3>What the interviewer will ask</h3>
<h4>Fresher level — "How many buckets does a HashMap have by default, and when does it grow?"</h4>
<p><strong>Model answer:</strong> "With the no-argument constructor: 16 buckets by default and a load factor of 0.75, so the threshold is 12. The bucket array is not allocated at <code>new</code> but at the first <code>put</code>. The table doubles when <code>size</code> exceeds the threshold, i.e. at the 13th put (I ran it: 16 → 32 after the 13th put, 32 → 64 after the 25th), and the deciding line is <code>if (++size &gt; threshold) resize();</code> in <code>putVal</code>."</p>
<p><strong>Follow-up "why":</strong> "Why is the bucket count always a power of two?" — because the index is computed with <code>(n - 1) &amp; hash</code> (a bit mask, fast) instead of a remainder; the constant's comment says "MUST be a power of two". And "why also XOR <code>h &gt;&gt;&gt; 16</code>?" — so the high bits also influence the index, as in experiment 2 with 65536 and 131072.</p>
<p><strong>Follow-up "what if you pass an initial capacity?":</strong> "<code>new HashMap&lt;&gt;(100)</code> allocates <code>tableSizeFor(100)</code> = 128 buckets at the first <code>put</code>, with threshold 96, so it first grows at the 97th put — I ran it. The constructor parks the capacity in the <code>threshold</code> field until then. If I expect 1,000 entries I pass about <code>1000 / 0.75 + 1</code> to avoid any resize; lesson 3.2 goes through it."</p>
<p><strong>Common mistakes:</strong> saying "grows at 75% full" without saying it must be <em>exceeded</em> (13, not 12); saying "<code>new HashMap()</code> creates 16 buckets immediately"; quoting 13 for a map built with an initial capacity.</p>
<h4>1–2 years — "Does <code>new ArrayList&lt;&gt;()</code> already have an array of 10 elements? If you are about to add 10,000 elements, what do you do?"</h4>
<p><strong>Model answer:</strong> "On JDK 21, no: a shared empty array, and at the first <code>add</code> it allocates 10 slots, then 15, 22, 33, 49… If I know the size beforehand I pass <code>initialCapacity</code> to allocate once and avoid many array copies."</p>
<p><strong>Follow-up:</strong> "Are you sure that holds for every Java version?" — a good answer: "I checked on 21.0.9; for another version I would rerun the same program or open the source tag of that version." And: "Is this written in the Javadoc?" — the size of the internal array is an implementation detail, not a contract; don't write code that depends on it.</p>
<p><strong>Common mistakes:</strong> memorising "always 10"; saying "doubles" or "exactly 1.5 times".</p>
<h4>1–2 years — "What does <code>Integer a = 1000, b = 1000; a == b</code> give? If you turn on <code>-XX:AutoBoxCacheMax=1000</code>, does that violate the JLS?"</h4>
<p><strong>Model answer:</strong> "By default false. I separate three layers. JLS §5.1.7 guarantees <code>==</code> only for boxing a constant of −128..127 and permits (does not require) a wider cache. The Javadoc of <code>Integer.valueOf</code> says it always caches −128..127 and may cache more. The implementation, <code>IntegerCache</code>, has a fixed floor and a ceiling that <code>-XX:AutoBoxCacheMax</code> can raise. So that flag violates neither the JLS nor the Javadoc — I ran it: true. That is why you never compare boxes with <code>==</code>; you use <code>equals</code>."</p>
<p><strong>Follow-up:</strong> "Why does <code>IntegerCache</code> have <code>assert high &gt;= 127</code> and <code>Math.max(…, 127)</code>?" — so the flag can only <em>widen</em> the cache, never shrink it below what the JLS requires.</p>
<p><strong>Common mistakes:</strong> saying "Java caches −128 to 127" as if it were a law of the language; the law (JLS, and the Javadoc for <code>valueOf</code>) is only the floor, the ceiling is up to the implementation.</p>
<h4>3–4 years — "A colleague says <code>ConcurrentHashMap</code> allows null keys. How do you disprove that in a minute, and why does it forbid null?"</h4>
<p><strong>Model answer:</strong> "I open the Javadoc (the contract), open <code>ConcurrentHashMap.putVal</code> and see the line that throws <code>NullPointerException</code> when the key or value is null, then run three <code>put(null, …)</code> lines to watch it really throw. The reason usually given: in a map shared between threads, a <code>get</code> that returns null cannot tell 'no such key' from 'the value is null', and checking with <code>containsKey</code> afterwards is no longer reliable because the map can change between the two calls."</p>
<p><strong>Follow-up:</strong> "Is that a contract or an implementation detail?" — say which part you took from the Javadoc, which from the release-21 source, and which from the experiment. Interviewers value it when you separate these three layers.</p>
<p><strong>Common mistakes:</strong> only answering "because it is thread-safe" — which explains nothing.</p>
<h4>3–4 years — "A colleague wants to use String Templates in production because JEP 430 says 'Closed / Delivered'. How do you push back?"</h4>
<p><strong>Model answer:</strong> "'Delivered' only means the JEP put the <em>preview</em> into JDK 21 — the title says '(Preview)'. Under JEP 12 a preview is not permanent and may change or be removed; to run it you need <code>--enable-preview</code>, and the class file carries version 65.65535 so it runs only on exactly a JVM 21 with the flag. And indeed JEP 430 was followed by JEP 459 and then JEP 465 'Preview Removed' (Closed / Withdrawn), so that code does not compile from JDK 23 on."</p>
<p><strong>Follow-up:</strong> "How do you make sure nobody puts a preview feature into production by accident?" — never enable <code>--enable-preview</code> in the build/run configuration, and check with <code>javap -v</code> whether the built artefact has <code>minor version: 65535</code>.</p>
<p><strong>Common mistakes:</strong> understanding "Delivered = official"; not knowing the preview flag spreads into the class file itself.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>java --version</code> and note your JDK version; then run <code>jcmd</code> (no arguments) to list the running JVMs and <code>jcmd &lt;pid&gt; VM.version</code> on one of them. Save the <code>HangSo</code> and <code>Resize</code> programs above as <code>HangSo.java</code> and <code>Resize.java</code> and run them with <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. Once, leave the flag out and read the error line.</li>
<li>Open <code>HashMap.java</code> (IDE or GitHub, with the tag of your release), find the method <code>treeifyBin</code> and copy out the line containing <code>MIN_TREEIFY_CAPACITY</code>. Write one sentence: "for a table under 64 buckets, when one bucket gets too long, what does the JDK do?"</li>
<li>Run <code>IntegerCacheThu</code> twice (with and without <code>-XX:AutoBoxCacheMax=1000</code>), then open JLS §5.1.7 and underline one "mandatory" sentence and one "permitted" sentence.</li>
<li>Compile <code>Cong.java</code>, run <code>javap -c -p</code> and <code>xxd -l 8 Cong.class</code> (on Windows use the PowerShell line from Step 1); draw the stack for <code>cong(2, 3)</code> yourself like the table in run 5.</li>
<li>Save <code>Hi.java</code>, run <code>java Hi.java</code> (see the preview error), then <code>java --enable-preview --source 21 Hi.java</code>; compile into the folder <code>build-preview</code> and use <code>javap -v</code> to see <code>65535</code>. Look up <code>openjdk.org/jeps/445</code> and write down the next JEP under "Relates to".</li>
</ol><p><strong>Done when:</strong> you have (a) the output line "sau put thu 13: table 16 -&gt; 32" on your own machine; (b) two different results of <code>1000 == 1000</code> with and without the flag; (c) <code>minor version: 65535</code> printed from a class file you built; (d) a 6-line "check sheet" in the template for the claim "<code>new ArrayList()</code> creates an array of 10", with <code>JDK 21.x</code> written on it.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JLS / JVMS (Java Language / Virtual Machine Specification)</span><span class="v">The rulebooks: the JLS for the language (types, conversions, expression evaluation), the JVMS for the VM (class-file format, memory areas, bytecode instructions). What they "guarantee" is what you may rely on.</span></div>
<div class="kv"><span class="k">JEP (JDK Enhancement Proposal)</span><span class="v">The proposal and decision record of one major JDK change, with a status and a release; it says when and why, not what is guaranteed.</span></div>
<div class="kv"><span class="k">preview feature</span><span class="v">A feature that already runs but is not permanent; needs <code>--enable-preview</code>; may change or be removed.</span></div>
<div class="kv"><span class="k">src.zip / native method</span><span class="v"><code>src.zip</code> is the archive of the JDK's Java source (many installations ship it, arranged by module). A <code>native</code> method has no Java body — it is C/C++ inside the JVM, so it is not in <code>src.zip</code>.</span></div>
<div class="kv"><span class="k">reflection</span><span class="v">The mechanism to read/call class members at run time, including <code>private</code> ones; reaching JDK internals needs <code>--add-opens</code>.</span></div>
<div class="kv"><span class="k">threshold / load factor</span><span class="v">Threshold = bucket count × load factor (16 × 0.75 = 12); once exceeded, the table doubles. A constructor argument changes the starting bucket count.</span></div>
<div class="kv"><span class="k">constant pool / operand stack</span><span class="v">The constant pool is the table of names and constants in a class file (<code>#n</code> in <code>javap</code> is an index into it); the operand stack is the LIFO stack, one per method call, on which bytecode instructions work.</span></div>
<div class="kv"><span class="k">jcmd</span><span class="v">A JDK tool that talks to a running JVM by pid: <code>VM.version</code>, <code>VM.system_properties</code>, <code>VM.flags</code> tell you which JVM and which flags a service really runs with.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Trust in layers: the JLS/JVMS and the Javadoc of your release say what is <em>guaranteed</em>; a JEP says when, why and whether it is preview — a record, not a rule; then the source of your version, an experiment on your machine, and last blogs/AI. Every conclusion must carry the JDK version.</li>
<li>Get the source from an IDE, <code>src.zip</code>, or the <code>openjdk/jdk</code> repository at the right tag; at <code>native</code> go down to HotSpot, and without source use <code>javap -c -p</code>.</li>
<li>Read a constant in three steps: declaration → comment → usage; never stop at the declaration. On JDK 21 a <code>new HashMap&lt;&gt;()</code> has a 0-bucket table at <code>new</code>, 16 buckets after the first put, and grows at the 13th, 25th, 49th and 97th put; a bucket becomes a tree only when its chain reaches 9 nodes <em>and</em> the table has at least 64 buckets.</li>
<li>The JLS separates "mandatory" from "permitted": §5.1.7 only guarantees <code>==</code> for boxing a constant in −128..127, the Javadoc of <code>Integer.valueOf</code> promises to always cache that same range; the rest is up to the implementation.</li>
<li>The JVMS defines the instructions and the class-file format (<code>0xCAFEBABE</code>, major 65 = Java SE 21) but does not dictate which instruction <code>javac</code> picks.</li>
<li>A JEP tells you the release and status; "Closed / Delivered" on a preview JEP does <em>not</em> mean final; preview class files carry <code>minor_version 65535</code> and need <code>--enable-preview</code>.</li>
</ul>
<p>Next in the chapter: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a> — you apply this routine to CTCache and hand in your first "check sheet". From chapter 1, start with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">lesson 1.1 (bytecode and javap)</a>, where every claim has a place for you to verify it.</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chapter 5: Conversions and Contexts</span><span class="lc-sub">Contains §5.1.7 Boxing Conversion used in this lesson; practise reading "mandatory" versus "permitted".</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chapter 6: The JVM instruction set</span><span class="lc-sub">Each instruction (like iadd) has Operation, Format, Operand Stack, Description — look it up while reading javap.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc — java.lang.Integer (JDK 21)</span><span class="lc-sub">Read the contract of <code>valueOf(int)</code>: "will always cache values in the range -128 to 127".</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JEP 12 — Preview Features</span><span class="lc-sub">The official definition of preview features, the --enable-preview flag and the 65535 marker in class files.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">HashMap.java in the openjdk/jdk repository</span><span class="lc-sub">Open it on master, then switch to the tag of your own release before drawing a conclusion.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">JDK 21 — the list of JEPs in release 21</span><span class="lc-sub">The entry point to learn which features release 21 has and which are preview.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.1 · Tự tra nguồn</span>
<h2>Đừng tin blog — và cũng đừng tin trí nhớ của chính mình: tra mã nguồn JDK, đặc tả JLS/JVMS và JEP, rồi tự chạy một thí nghiệm nhỏ để kiểm</h2>
<p class="lead">Mỗi câu hỏi Java Core đều có người trả lời khác nhau trên mạng: "HashMap nở khi đầy 75%", "ArrayList tạo sẵn mảng 10 ô", "tính năng X dùng được rồi". Bài này cho bạn <strong>một quy trình 5 bước</strong> để tự phân xử: lấy mã nguồn JDK (<code>src.zip</code> hoặc kho <code>openjdk/jdk</code>), tra một hằng số trong <code>HashMap.java</code>, đọc đúng một mục của JLS (đặc tả ngôn ngữ) và JVMS (đặc tả máy ảo), tra một JEP (đề xuất cải tiến JDK) và xem nó còn <em>preview</em> (xem thử) hay đã chính thức — rồi viết một chương trình ngắn chạy thật trên máy bạn. Học xong, bạn kiểm được một câu phỏng vấn trong chưa tới 5 phút.</p>

<h3>Vì sao phải tự tra: các nguồn trả lời đến từ đâu và tin mỗi nguồn đến mức nào</h3>
<p>Hình dung kỳ thi PRO192 của bạn. <strong>Đặc tả JLS/JVMS</strong> giống <em>luật thi</em> — viết một lần, mọi phòng thi phải theo. <strong>Mã nguồn JDK</strong> giống <em>cách giám khảo thật sự chấm</em> ở đúng kỳ thi này — có thể khác kỳ trước. <strong>Blog, video, câu trả lời của AI</strong> giống <em>tin đồn trong nhóm chat của lớp</em> — thường đúng, đôi khi lỗi thời, và bạn không phân biệt được lúc nào. <strong>Thí nghiệm của chính bạn</strong> là <em>tự làm thử bài</em> — chắc chắn nhất, nhưng chỉ cho đúng đề và đúng phòng đó.</p>
<p>Bạn thi PRO192 trên JDK 8, còn máy bạn và đa số dịch vụ mới chạy JDK 21. Một "sự thật" học trên bản này có thể không còn đúng ở bản kia. Vì thế câu hỏi đầu tiên luôn là: <strong>"đúng cho phiên bản JDK nào?"</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Đặc tả JLS / JVMS (luật — có ràng buộc)</span><span class="lz-v">Ngôn ngữ Java và máy ảo <em>phải</em> làm gì. Mọi bản JDK đúng chuẩn đều theo. Dùng khi hỏi "Java có <em>đảm bảo</em> điều này không?".</span></div>
<div class="lz-layer"><span class="lz-k">2 · Javadoc của đúng bản bạn dùng (hợp đồng API — có ràng buộc)</span><span class="lz-v">Mỗi phương thức cam kết gì với người gọi ở bản đó. Dùng khi hỏi "gọi hàm này thì được hứa điều gì?".</span></div>
<div class="lz-layer"><span class="lz-k">3 · JEP (hồ sơ đề xuất và quyết định — KHÔNG ràng buộc)</span><span class="lz-v">Trả lời "khi nào, vì sao, có phải preview không?". JEP là đề xuất, đóng băng ở lúc được giao nên có thể lỗi thời; nó không bao giờ đè lên JLS, JVMS hay Javadoc, và không phải tầng tin cậy cao hơn.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Mã nguồn JDK (cách làm thật của bản này)</span><span class="lz-v">Hàm bên trong chạy thế nào. Có thể đổi giữa các bản; Javadoc không bắt buộc nó phải như vậy.</span></div>
<div class="lz-layer"><span class="lz-k">5 · Thí nghiệm của bạn (bằng chứng trên máy bạn)</span><span class="lz-v">Chương trình ngắn, chạy thật, ghi rõ bản JDK. Một phản ví dụ đủ bác bỏ một câu sai.</span></div>
<div class="lz-layer"><span class="lz-k">6 · Blog / video / AI (gợi ý hướng đi)</span><span class="lz-v">Dùng để biết <em>nên tra chỗ nào</em>, không dùng làm bằng chứng cuối cùng.</span></div>
</div>
<table>
<thead><tr><th>Câu hỏi bạn đang có</th><th>Tra ở đâu</th><th>Ví dụ trong bài này</th></tr></thead>
<tbody>
<tr><td>Ngôn ngữ có <em>đảm bảo</em> điều này không?</td><td>JLS (đặc tả ngôn ngữ)</td><td>§5.1.7: hai <code>Integer</code> bằng nhau bằng <code>==</code> khi nào</td></tr>
<tr><td>Máy ảo thực thi lệnh này thế nào?</td><td>JVMS (đặc tả máy ảo)</td><td>chương 6: lệnh <code>iadd</code>; chương 4: số phiên bản tệp class</td></tr>
<tr><td>Phương thức này cam kết gì với người gọi?</td><td>Javadoc của đúng bản</td><td><code>Integer.valueOf(int)</code>: "luôn cache −128..127"</td></tr>
<tr><td>Tính năng X ở bản nào, còn preview không?</td><td>JEP + trang <code>openjdk.org/projects/jdk/&lt;bản&gt;</code> (khi nào, vì sao — không phải bảo đảm)</td><td>JEP 445, JEP 430 → 465</td></tr>
<tr><td>Hàm này bên trong làm gì? Hằng số này bằng mấy?</td><td>Mã nguồn JDK</td><td><code>HashMap.java</code>, <code>ArrayList.java</code>, <code>Integer.java</code></td></tr>
<tr><td>Trên máy tôi, với bản này, thực tế ra sao?</td><td>Thí nghiệm</td><td>các chương trình <code>java File.java</code> bên dưới</td></tr>
</tbody>
</table>
<div class="callout ok"><p>🟢 <strong>So với Node.js bạn đang dùng:</strong> trang tài liệu của các module <em>có sẵn</em> của Node (<code>fs</code>, <code>http</code>… — không phải gói npm) có dòng "Source Code" ngay đầu, trỏ tới tệp JavaScript trong thư mục <code>lib</code> của kho Node — phần JavaScript đọc được ngay, còn phần C++ nằm trong cùng kho, dưới <code>src/</code>. JDK y hệt: phần Java của thư viện chuẩn đọc được; phần <code>native</code> (viết bằng C/C++) nằm dưới <code>src/hotspot</code> trong cùng kho <code>openjdk/jdk</code>. Khác biệt đáng chú ý: Java có hẳn hai bản đặc tả riêng cho <em>ngôn ngữ</em> (JLS) và <em>máy ảo</em> (JVMS) theo từng phiên bản, nên câu hỏi "Java có đảm bảo điều này không?" có chỗ để tra.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 — hệ số tải, rehash và HashMap</a>: hệ số tải (load factor) là tỉ lệ số phần tử trên số ngăn, vượt ngưỡng thì bảng băm phải nở ra để các ngăn không quá dài. Bài này không giảng lại lý thuyết đó — mà dạy bạn <em>tìm đúng con số 0,75 và đúng dòng mã quyết định lúc nở</em> trong JDK 21.</p></div>

<h3>Bước 1 — Lấy mã nguồn: <code>src.zip</code>, kho <code>openjdk/jdk</code> và cả khi không có nguồn</h3>
<p>Có bốn đường vào, theo thứ tự tiện dụng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đường 1</span><span class="lz-t">IDE (IntelliJ, VS Code, NetBeans)</span><span class="lz-d">Giữ Ctrl (hoặc Cmd trên macOS) rồi bấm vào tên lớp như <code>HashMap</code> — IDE mở thẳng tệp nguồn của đúng JDK bạn đã chọn cho dự án.</span></div>
<div class="lz-step"><span class="lz-k">Đường 2</span><span class="lz-t"><code>src.zip</code> trong JDK</span><span class="lz-d">Nhiều bản JDK kèm sẵn tệp <code>lib/src.zip</code> trong thư mục cài đặt. Bên trong, mã chia theo module: <code>java.base/java/util/HashMap.java</code>.</span></div>
<div class="lz-step"><span class="lz-k">Đường 3</span><span class="lz-t">Kho <code>github.com/openjdk/jdk</code></span><span class="lz-d">Đường dẫn dạng <code>src/java.base/share/classes/java/util/HashMap.java</code>. Chọn đúng <em>thẻ (tag)</em> của bản bạn dùng, và bấm History/Blame để xem vì sao một dòng được viết.</span></div>
<div class="lz-step"><span class="lz-k">Đường 4</span><span class="lz-t"><code>javap</code> khi không có nguồn</span><span class="lz-d">Công cụ có sẵn trong JDK in bytecode của bất kỳ lớp nào, kể cả lớp của chính JDK.</span></div>
</div>
<p>Lệnh tìm và mở <code>src.zip</code> (cho macOS, Linux hoặc Git Bash trên Windows; thay đường dẫn cho đúng máy bạn. Windows thuần không có <code>ls</code>, <code>unzip</code>, <code>grep</code>, <code>less</code>, <code>xxd</code> — dùng bản PowerShell ngay dưới):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. JDK của bạn nằm ở đâu và là bản nào? (macOS / Linux / Git Bash)</span>
java -XshowSettings:properties -version 2&gt;&amp;1 | grep -E "java.home|java.version "
<span class="tok-comment"># 2. Có src.zip không? Thử mở HashMap.java</span>
ls "&lt;java.home&gt;/lib/src.zip"
unzip -p "&lt;java.home&gt;/lib/src.zip" java.base/java/util/HashMap.java | less</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Windows PowerShell: cùng ba bước, chỉ dùng thứ có sẵn trong Windows và JDK</span>
java -XshowSettings:properties -version 2&gt;&amp;1 | Select-String "java.home|java.version "
Get-Item "&lt;java.home&gt;/lib/src.zip"
jar tf "&lt;java.home&gt;/lib/src.zip" | Select-String "java/util/HashMap.java"
jar xf "&lt;java.home&gt;/lib/src.zip" java.base/java/util/HashMap.java</code></pre>
<p>Công cụ <code>jar</code> có trong mọi JDK trên mọi hệ điều hành, nên <code>jar tf</code> (liệt kê) và <code>jar xf</code> (giải nén) thay được <code>unzip</code>; tệp giải ra nằm ở thư mục hiện tại dưới <code>java.base/java/util/HashMap.java</code>, mở bằng trình soạn thảo nào cũng được. Trên máy soạn (Homebrew <code>openjdk@21</code> 21.0.9, macOS), <code>ls -l</code> cho thấy <code>src.zip</code> khoảng 54 MB và lệnh <code>jar</code> liệt kê, giải nén được <code>HashMap.java</code>. Tôi chưa chạy các dòng PowerShell trên máy Windows — chúng dùng lệnh chuẩn, bạn hãy tự kiểm trên máy mình.</p>
<p><strong>Nếu không có tệp</strong> (<code>No such file</code> / <code>Cannot find path</code>) — không phải gói JDK nào cũng kèm — bạn có bốn đường lùi, theo thứ tự: (1) dùng IDE: Ctrl/Cmd bấm vào <code>HashMap</code> để IDE tải hoặc gắn nguồn; (2) mở đúng thẻ trên GitHub, ví dụ <code>github.com/openjdk/jdk/blob/jdk-21-ga/src/java.base/share/classes/java/util/HashMap.java</code>; (3) cài gói có kèm nguồn — trên Debian/Ubuntu là gói riêng như <code>openjdk-21-source</code>, hoặc bản JDK của hãng khác; (4) <code>git clone --depth 1 --branch jdk-21-ga https://github.com/openjdk/jdk</code> (vài trăm MB). Phần còn lại của bài chỉ cần <em>một</em> trong số đó.</p>
<table>
<thead><tr><th>macOS / Linux / Git Bash</th><th>Windows PowerShell</th></tr></thead>
<tbody>
<tr><td><code>lệnh | grep -E "a|b"</code></td><td><code>lệnh | Select-String "a|b"</code> (hoặc <code>findstr "a b"</code>)</td></tr>
<tr><td><code>lệnh | grep -A16 "chữ"</code></td><td><code>lệnh | Select-String "chữ" -Context 0,16</code></td></tr>
<tr><td><code>ls tệp</code></td><td><code>Get-Item tệp</code></td></tr>
<tr><td><code>unzip -p src.zip đường-dẫn | less</code></td><td><code>jar xf src.zip đường-dẫn</code>, rồi mở tệp</td></tr>
<tr><td><code>xxd -l 8 tệp</code></td><td><code>[System.IO.File]::ReadAllBytes("tệp")[0..7] | ForEach-Object { $_.ToString("x2") }</code></td></tr>
</tbody>
</table>
<p>Mã nguồn JDK mà các ví dụ trong bài trích ra là bản <strong>21.0.9</strong>, lấy từ <code>src.zip</code>. Kho <code>openjdk/jdk</code> là nhánh đang phát triển và có các thẻ như <code>jdk-21-ga</code> cho bản 21 phát hành đầu; các bản cập nhật 21.0.x nằm ở kho riêng <code>openjdk/jdk21u</code>. Khi đọc nhánh <code>master</code> trên GitHub, bạn đang xem mã của bản <em>mới hơn</em> JDK 21 — dòng mã có thể đã khác, nên hãy đổi sang đúng thẻ trước khi kết luận.</p>
<p>Trong kho, mỗi thư mục có một vai trò. Nhớ ba chỗ là đủ dùng:</p>
<table>
<thead><tr><th>Thư mục trong kho</th><th>Chứa gì</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>src/java.base/share/classes</code></td><td>Mã Java của thư viện lõi: <code>java.lang</code>, <code>java.util</code>, <code>java.util.concurrent</code>, <code>java.io</code>, <code>java.nio</code></td><td>Bạn hỏi "<code>HashMap</code>/<code>Thread</code> làm gì bên trong?"</td></tr>
<tr><td><code>src/hotspot</code></td><td>Mã C++ của HotSpot — chính JVM: nạp lớp, GC, JIT</td><td>Hàm Java khai báo <code>native</code>, hoặc câu hỏi về GC/JIT</td></tr>
<tr><td><code>test/jdk</code></td><td>Bài kiểm thử của JDK, xếp theo cùng tên gói</td><td>Bạn muốn biết hành vi <em>dự kiến</em> được kiểm bằng ví dụ nào</td></tr>
</tbody>
</table>
<h4>Khi hàm là <code>native</code>: dừng ở ranh giới</h4>
<p>Một số hàm không có thân Java. Hãy hỏi <code>javap</code>: nó liệt kê chữ ký phương thức của lớp, và các hàm <code>native</code> hiện ngay:</p>
<pre><code class="language-bash">javap -p java.lang.Object | grep native</code></pre>
<div class="out">  public final native java.lang.Class&lt;?&gt; getClass();
  public native int hashCode();
  protected native java.lang.Object clone() throws java.lang.CloneNotSupportedException;
  public final native void notify();
  public final native void notifyAll();
  private final native void wait0(long) throws java.lang.InterruptedException;</div>
<p>Vậy <code>Object.hashCode()</code> mặc định không đọc được trong <code>Object.java</code> — thân hàm nằm trong mã C++ của HotSpot (thư mục <code>src/hotspot</code>). Đây là ranh giới của việc "đọc <code>src.zip</code>": gặp <code>native</code> thì chuyển sang <code>src/hotspot</code>, hoặc chứng minh bằng thí nghiệm.</p>
<p>Còn khi bạn không có nguồn nhưng muốn xem một hàm Java làm gì? Hàm tĩnh <code>hash</code> của <code>HashMap</code>, đọc thẳng từ bytecode của JDK đang chạy:</p>
<pre><code class="language-bash">javap -c -p java.util.HashMap | grep -A16 "static final int hash(java.lang.Object);"</code></pre>
<div class="out">  static final int hash(java.lang.Object);
    Code:
       0: aload_0
       1: ifnonnull     8
       4: iconst_0
       5: goto          19
       8: aload_0
       9: invokevirtual #1                  // Method java/lang/Object.hashCode:()I
      12: dup
      13: istore_1
      14: iload_1
      15: bipush        16
      17: iushr
      18: ixor
      19: ireturn</div>
<p>Đọc chậm: nếu tham số null (<code>ifnonnull</code>) thì trả 0; ngược lại gọi <code>hashCode()</code>, sao chép (<code>dup</code>) kết quả để cất vào biến cục bộ <code>h</code>, đẩy <code>h</code> và số 16 lên ngăn xếp, <code>iushr</code> là dịch phải không dấu (<code>&gt;&gt;&gt;</code> trong Java), <code>ixor</code> là XOR, rồi trả về. Đúng là <code>(h = key.hashCode()) ^ (h &gt;&gt;&gt; 16)</code>. Bài 1.1 sẽ dạy đọc bytecode đầy đủ; ở đây bạn chỉ cần biết <em>có cách</em> khi vắng nguồn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc mã nguồn của sai phiên bản.</strong> Bạn mở <code>master</code> trên GitHub, thấy một đoạn mã đẹp, rồi kết luận "JDK 21 làm vậy". Nhưng <code>master</code> là mã đang phát triển, có thể đã đổi sau bản 21. Còn bài viết từ thời JDK 7/8 thì có thể mô tả cách cũ. Cách tránh: chạy <code>java --version</code> trước, mở <code>src.zip</code> hoặc thẻ đúng bản đó, và ghi bản JDK vào mọi kết luận ("đúng với 21.0.9").</p></div>

<h3>Chạy thử từng bước: sáu lần tra nguồn trên máy bạn</h3>
<p>Mỗi lần theo cùng nhịp: <strong>đoán → tra nguồn → chạy → so</strong>. Lưu từng chương trình thành một tệp rồi chạy bằng <code>java Ten.java</code> (JDK 21 chạy thẳng tệp mã nguồn, không cần <code>javac</code>; JEP 330). Output dưới đây chép từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — số tiền tố phụ thuộc máy sẽ khác, còn các con số nêu ở đây là hằng của JDK 21.</p>

<h4>Lần 1 — Tra các hằng số của <code>HashMap</code></h4>
<p>Đoán trước: mặc định bao nhiêu ngăn, hệ số tải bao nhiêu, bao nhiêu phần tử trong một ngăn thì thành cây? Rồi mở <code>HashMap.java</code> và tìm theo ba kỹ thuật: <strong>(1) tìm khai báo</strong> (Ctrl+F tên hằng), <strong>(2) đọc chú thích ngay phía trên</strong>, <strong>(3) tìm nơi hằng được dùng</strong> (Ctrl+F lần nữa — chú thích hay nói "nên", còn nơi dùng mới nói "thật sự").</p>
<pre><code class="language-java">    static final int DEFAULT_INITIAL_CAPACITY = 1 &lt;&lt; 4; // aka 16
    static final int MAXIMUM_CAPACITY = 1 &lt;&lt; 30;
    static final float DEFAULT_LOAD_FACTOR = 0.75f;
    static final int TREEIFY_THRESHOLD = 8;
    static final int UNTREEIFY_THRESHOLD = 6;
    static final int MIN_TREEIFY_CAPACITY = 64;</code></pre>
<p>(Trích từ <code>HashMap.java</code>, JDK 21.0.9, phần khai báo hằng; tôi bỏ các khối chú thích Javadoc giữa các dòng.) Chú thích dưới <code>DEFAULT_INITIAL_CAPACITY</code> viết rõ <em>"MUST be a power of two"</em> — phải là luỹ thừa của 2. Bây giờ hỏi chính JVM để đối chiếu, bằng phản chiếu (reflection) — kỹ thuật đọc trường private lúc chạy:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class HangSo {
    public static void main(String[] args) throws Exception {
        String[] ten = {"DEFAULT_INITIAL_CAPACITY", "DEFAULT_LOAD_FACTOR", "TREEIFY_THRESHOLD",
                        "UNTREEIFY_THRESHOLD", "MIN_TREEIFY_CAPACITY", "MAXIMUM_CAPACITY"};
        for (String t : ten) {
            Field f = HashMap.class.getDeclaredField(t);
            f.setAccessible(true);
            System.out.println(t + " = " + f.get(null));
        }
        System.out.println("java.version = " + System.getProperty("java.version"));
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED HangSo.java</code></pre>
<div class="out">DEFAULT_INITIAL_CAPACITY = 16
DEFAULT_LOAD_FACTOR = 0.75
TREEIFY_THRESHOLD = 8
UNTREEIFY_THRESHOLD = 6
MIN_TREEIFY_CAPACITY = 64
MAXIMUM_CAPACITY = 1073741824
java.version = 21.0.9</div>
<p>Khớp với mã nguồn. Cờ <code>--add-opens java.base/java.util=ALL-UNNAMED</code> là bắt buộc: từ JDK 17 (JEP 403), lõi JDK đóng kín theo mặc định. Bỏ cờ đi, bạn nhận đúng lỗi này (dòng đầu; số sau dấu @ mỗi lần chạy một khác):</p>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field static final int java.util.HashMap.DEFAULT_INITIAL_CAPACITY accessible: module java.base does not "opens java.util" to unnamed module @4c40b76e</div>
<div class="callout warn"><p>⚠ Mở cửa vào <code>java.util</code> chỉ để học và thí nghiệm. Đừng đưa phản chiếu vào ruột JDK lên mã production: bản JDK sau có thể đổi tên trường, và mã của bạn gãy. Bài 7.2 nói kỹ về <code>--add-opens</code>.</p></div>
<p><strong>"Thành cây ở 8" nghĩa là bao nhiêu, bằng con số cụ thể?</strong> Trong <code>putVal</code>, biến vòng lặp <code>binCount</code> bằng 0 khi <code>p</code> là nút <em>đầu</em> của chuỗi; mỗi vòng đi sang nút kế, tới cuối chuỗi thì nút mới được nối vào rồi mới kiểm <code>binCount &gt;= 7</code>. Với <code>binCount = 0</code> nút mới là nút thứ 2, nên <code>binCount = 7</code> nghĩa là nút mới là nút thứ <strong>9</strong>. Vậy chuỗi phải dài tới <strong>9 nút</strong>, rồi <code>treeifyBin</code> mới xét bảng — bảng phải có <strong>ít nhất 64 ngăn</strong> thì mới thật sự thành cây. Chứng minh bằng lớp khoá có <code>hashCode()</code> luôn bằng 1, để mọi khoá va chạm vào một ngăn (chương trình in kiểu của nút đầu ngăn đó sau mỗi lần <code>put</code>):</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class Treeify {
    static final class Key {            // mọi Key đều có hashCode 1: tất cả va chạm vào một ngăn
        final int id;
        Key(int id) { this.id = id; }
        @Override public int hashCode() { return 1; }
        @Override public boolean equals(Object o) { return o instanceof Key k &amp;&amp; k.id == id; }
    }
    public static void main(String[] args) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        HashMap&lt;Key, Integer&gt; m = new HashMap&lt;&gt;();
        for (int i = 1; i &lt;= 11; i++) {
            m.put(new Key(i), i);
            Object[] t = (Object[]) f.get(m);
            Object first = t[1];       // hash 1 -&gt; ngăn 1
            System.out.println("put " + i + ": table=" + t.length + " first node=" + first.getClass().getSimpleName());
        }
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED Treeify.java</code></pre>
<div class="out">put 1: table=16 first node=Node
put 2: table=16 first node=Node
put 3: table=16 first node=Node
put 4: table=16 first node=Node
put 5: table=16 first node=Node
put 6: table=16 first node=Node
put 7: table=16 first node=Node
put 8: table=16 first node=Node
put 9: table=32 first node=Node
put 10: table=64 first node=Node
put 11: table=64 first node=TreeNode</div>
<p>Đọc kết quả: put 1–8 vẫn là chuỗi <code>Node</code> thường. Put thứ <strong>9</strong> chạm <code>binCount &gt;= 7</code> nhưng bảng mới có 16 ngăn nên <code>treeifyBin</code> chỉ nở đôi bảng (16 → 32) — chưa có cây. Put thứ 10 thử lại và nở lên 64. Đến put thứ <strong>11</strong> mới gặp bảng 64 ngăn và nút đầu thành <code>TreeNode</code>. <em>Nếu</em> bạn chỉ biết hằng số 8? Bạn sẽ đoán có cây ở khoá thứ 9 — sai trong lần chạy này; riêng hằng <code>TREEIFY_THRESHOLD</code> không quyết định gì, kích thước bảng cũng quyết định.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc hằng số rồi tưởng đã hiểu hành vi.</strong> <code>TREEIFY_THRESHOLD = 8</code> nghe như "ngăn có 8 phần tử thì đổi thành cây". Hãy làm bước 3 (tìm nơi dùng) trước khi tin. Trong <code>putVal</code>: <code>if (binCount &gt;= TREEIFY_THRESHOLD - 1) treeifyBin(tab, hash);</code> — chạy <em>sau khi</em> nối nút mới vào cuối chuỗi. Và trong <code>treeifyBin</code>: <code>if (tab == null || (n = tab.length) &lt; MIN_TREEIFY_CAPACITY) resize();</code> — tức bảng nhỏ hơn 64 ngăn thì <em>không</em> thành cây, mà nở bảng ra. Bằng con số: chuỗi phải dài <strong>9 nút</strong> <em>và</em> bảng phải có <strong>ít nhất 64 ngăn</strong> — riêng số "8" không phải luật. Hằng số chỉ là một mảnh; hành vi nằm ở nơi nó được dùng. Chi tiết nằm ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a>.</p></div>

<h4>Lần 2 — Tra hàm <code>hash()</code> và chỉ số ngăn</h4>
<p>Mở <code>HashMap.java</code>, tìm <code>static final int hash</code>. Phía trên là một chú thích dài giải thích vì sao có phép trộn bit. Hàm đúng là:</p>
<pre><code class="language-java">    static final int hash(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
    }</code></pre>
<p>Chú thích nói: bảng có độ dài luỹ thừa của 2 nên chỉ số ngăn được lấy bằng phép <em>che bit</em> <code>(n - 1) &amp; hash</code> (lấy các bit thấp), do đó các mã băm chỉ khác nhau ở các bit cao sẽ luôn rơi vào cùng một ngăn; vì vậy cần "kéo" bit cao xuống bit thấp bằng một lần XOR. Chạy thử xem có đúng thế không — bao gồm so với chính hàm <code>HashMap.hash</code> thật, gọi bằng phản chiếu:</p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.HashMap;

class HashSpread {
    public static void main(String[] args) throws Exception {
        Method m = HashMap.class.getDeclaredMethod("hash", Object.class);
        m.setAccessible(true);
        int n = 16;
        Object[] khoa = {"Cuong", "FPTU", 65536, 65537, 131072, null};
        for (Object k : khoa) {
            int h = (k == null) ? 0 : k.hashCode();
            int tuTay = (k == null) ? 0 : (h ^ (h &gt;&gt;&gt; 16));
            int thatSu = (int) m.invoke(null, k);
            System.out.printf("key=%-6s hashCode=%-11d tuTay==HashMap.hash? %-5b ngan(khong tron)=%-2d ngan(co tron)=%d%n",
                    k, h, tuTay == thatSu, (n - 1) &amp; h, (n - 1) &amp; thatSu);
        }
    }
}</code></pre>
<div class="out">key=Cuong  hashCode=65471638    tuTay==HashMap.hash? true  ngan(khong tron)=6  ngan(co tron)=1
key=FPTU   hashCode=2164939     tuTay==HashMap.hash? true  ngan(khong tron)=11 ngan(co tron)=10
key=65536  hashCode=65536       tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=1
key=65537  hashCode=65537       tuTay==HashMap.hash? true  ngan(khong tron)=1  ngan(co tron)=0
key=131072 hashCode=131072      tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=2
key=null   hashCode=0           tuTay==HashMap.hash? true  ngan(khong tron)=0  ngan(co tron)=0</div>
<p>Đọc cột cuối. Công thức tự viết khớp <code>HashMap.hash</code> ở cả sáu dòng. Hai khoá <code>65536</code> và <code>131072</code> chỉ khác nhau ở bit cao: nếu <em>không trộn</em>, cả hai rơi vào ngăn 0 (va chạm); <em>có trộn</em> thì rơi vào ngăn 1 và ngăn 2. <code>hash(null)</code> được định nghĩa là 0 (nhánh <code>key == null ? 0</code> — <code>hashCode()</code> không bao giờ được gọi trên null), nên khoá null rơi vào ngăn 0 và map không ném <code>NullPointerException</code> (NPE). Chỉ chứa được một khoá null, vì lần <code>put(null, …)</code> thứ hai ghi đè lần đầu. Ngăn của <code>"Cuong"</code> hay <code>"FPTU"</code> là con số cụ thể bạn có thể tự kiểm trên máy mình.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Băm khoá</span><span class="lz-d"><code>hash(key)</code>: gọi <code>hashCode()</code>, XOR với chính nó dịch phải 16 bit. Khoá null cho 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn ngăn</span><span class="lz-d"><code>(n - 1) &amp; hash</code> với <code>n</code> là độ dài mảng <code>table</code> (luỹ thừa của 2) — nhanh hơn chia lấy dư.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đặt vào ngăn</span><span class="lz-d">Ngăn trống: tạo nút mới. Ngăn có sẵn nút: so <code>equals</code>, ghi đè hoặc nối đuôi (quá dài thì cân nhắc thành cây).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đếm và có thể nở</span><span class="lz-d"><code>if (++size &gt; threshold) resize();</code> — dòng quyết định, xem lần 3.</span></div>
</div>

<h4>Lần 3 — Kiểm câu "HashMap nở khi đầy 75%"</h4>
<p>Câu này nghe đúng, nhưng <em>đầy 75% của cái gì, và đúng lúc nào</em>? Tìm trong <code>putVal</code> (đoạn cuối hàm), dòng thật là:</p>
<pre><code class="language-java">        ++modCount;
        if (++size &gt; threshold)
            resize();
        afterNodeInsertion(evict);
        return null;</code></pre>
<p>Dòng này nói: <em>sau khi</em> chèn phần tử mới và tăng <code>size</code>, nếu <code>size</code> <strong>lớn hơn hẳn</strong> <code>threshold</code> mới nở. Và <code>threshold</code> mặc định, trong <code>resize()</code>, được đặt bằng <code>(int)(DEFAULT_LOAD_FACTOR * DEFAULT_INITIAL_CAPACITY)</code> = 0,75 × 16 = 12. Suy ra: phần tử thứ 12 chưa nở, phần tử thứ <strong>13</strong> mới nở. Và mảng <code>table</code> chỉ được cấp khi <code>resize()</code> chạy lần đầu, tức ở lần <code>put</code> đầu tiên. Đó là <em>dự đoán từ mã nguồn</em>. Giờ nhìn thật:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class Resize {
    static int doDai(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        Object[] t = (Object[]) f.get(m);
        return t == null ? 0 : t.length;
    }
    static int nguong(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("threshold");
        f.setAccessible(true);
        return (int) f.get(m);
    }
    public static void main(String[] args) throws Exception {
        HashMap&lt;Integer, String&gt; m = new HashMap&lt;&gt;();
        System.out.println("vua new: table=" + doDai(m) + " threshold=" + nguong(m));
        int truoc = doDai(m);
        for (int i = 1; i &lt;= 100; i++) {
            m.put(i, "v" + i);
            int sau = doDai(m);
            if (sau != truoc) {
                System.out.println("sau put thu " + i + ": table " + truoc + " -&gt; " + sau + ", threshold=" + nguong(m));
                truoc = sau;
            }
        }
    }
}</code></pre>
<div class="out">vua new: table=0 threshold=0
sau put thu 1: table 0 -&gt; 16, threshold=12
sau put thu 13: table 16 -&gt; 32, threshold=24
sau put thu 25: table 32 -&gt; 64, threshold=48
sau put thu 49: table 64 -&gt; 128, threshold=96
sau put thu 97: table 128 -&gt; 256, threshold=192
…</div>
<p>Đúng như suy ra từ mã nguồn, và <em>sửa</em> hai điều blog hay viết lơ mơ: (1) vừa <code>new HashMap&lt;&gt;()</code> bảng có <strong>0</strong> ngăn, chưa phải 16; 16 ngăn xuất hiện ở lần <code>put</code> đầu; (2) nở xảy ra ở lần put thứ <strong>13</strong> (không phải thứ 12) — ngưỡng 12, vượt ngưỡng mới nở; mỗi lần nở gấp đôi số ngăn và gấp đôi ngưỡng. Tất cả điều này là cho <code>new HashMap&lt;&gt;()</code> không tham số.</p>

<p><strong>Phạm vi của các con số này: chỉ với hàm tạo không tham số.</strong> Với <code>new HashMap&lt;&gt;(n)</code>, cỡ bảng đầu tiên là <code>tableSizeFor(n)</code> (luỹ thừa của 2 nhỏ nhất ≥ n) và trường <code>threshold</code> tạm giữ đúng dung lượng đó cho tới lần <code>put</code> đầu mới tính ngưỡng thật, nên con số 12 → 13 đổi theo. Kiểm hai trường hợp (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a> nói đầy đủ về <code>HashMap(int)</code>):</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.HashMap;

class ResizeCap {
    static Object field(HashMap&lt;?, ?&gt; m, String name) throws Exception {
        Field f = HashMap.class.getDeclaredField(name);
        f.setAccessible(true);
        return f.get(m);
    }
    public static void main(String[] args) throws Exception {
        for (int cap : new int[] {10, 100}) {
            HashMap&lt;Integer, String&gt; m = new HashMap&lt;&gt;(cap);
            System.out.println("new HashMap&lt;&gt;(" + cap + "): table=" + field(m, "table") + " threshold=" + field(m, "threshold"));
            int truoc = 0;
            for (int i = 1; i &lt;= 200; i++) {
                m.put(i, "v");
                Object[] t = (Object[]) field(m, "table");
                if (t.length != truoc) {
                    System.out.println("  after put " + i + ": table -&gt; " + t.length + ", threshold=" + field(m, "threshold"));
                    truoc = t.length;
                }
            }
        }
    }
}</code></pre>
<div class="out">new HashMap&lt;&gt;(10): table=null threshold=16
  after put 1: table -&gt; 16, threshold=12
  after put 13: table -&gt; 32, threshold=24
  after put 25: table -&gt; 64, threshold=48
  after put 49: table -&gt; 128, threshold=96
  after put 97: table -&gt; 256, threshold=192
  after put 193: table -&gt; 512, threshold=384
new HashMap&lt;&gt;(100): table=null threshold=128
  after put 1: table -&gt; 128, threshold=96
  after put 97: table -&gt; 256, threshold=192
  after put 193: table -&gt; 512, threshold=384</div>
<p><code>new HashMap&lt;&gt;(10)</code> tình cờ cho cùng 16 ngăn và ngưỡng 12 như mặc định. <code>new HashMap&lt;&gt;(100)</code> cho <strong>128</strong> ngăn và ngưỡng 96, nên lần nở đầu là ở put thứ <strong>97</strong>, không phải thứ 13. (Dòng <code>table=null threshold=16</code> là trạng thái ngay sau <code>new</code>: số 16 ở đây là dung lượng được cất, chưa phải ngưỡng.)</p>
<h4>Lần 4 — Đọc một mục JLS: khi nào hai <code>Integer</code> được phép "bằng nhau" bằng <code>==</code></h4>
<p>JLS (Java Language Specification) là tài liệu định nghĩa <em>ngôn ngữ</em> Java: cú pháp, kiểu, chuyển đổi, cách tính biểu thức. Trang của bản 21 chia theo chương (<code>jls-5.html</code> là chương 5 — Conversions and Contexts), mỗi mục đánh số như §5.1.7. Cách đọc đỡ lạc:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm đúng mục</div><div class="lz-nsub">Vào mục lục chương, hoặc Ctrl+F từ khoá ("boxing"). Đừng đọc từ đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gạch dưới động từ cam kết</div><div class="lz-nsub">"is always", "must", "is a compile-time error" là <em>bắt buộc</em>. "may", "can", "allows (but does not require)" là <em>được phép, không bắt buộc</em> — đừng dựa vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đọc cả đoạn bình luận dưới quy tắc</div><div class="lz-nsub">Các đoạn chữ thường sau quy tắc giải thích lý do và cho ví dụ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Viết một thí nghiệm</div><div class="lz-nsub">Đặc tả cho biết cái <em>được đảm bảo</em>; JDK cho biết cái <em>đang làm</em>. Hai thứ có thể khác nhau.</div></div></div>
</div>
<p>Mục §5.1.7 (Boxing Conversion — chuyển đổi đóng hộp, ví dụ <code>int</code> → <code>Integer</code>) nói ý này, tôi diễn đạt lại: nếu giá trị được đóng hộp là kết quả của biểu thức hằng (kiểu <code>boolean</code>, <code>byte</code>, <code>char</code>, <code>short</code>, <code>int</code> hay <code>long</code>) và là <code>true</code>, <code>false</code>, một ký tự có mã từ 0 đến 127, hoặc một số nguyên từ −128 đến 127, thì hai lần đóng hộp <em>luôn</em> cho cùng một tham chiếu ("It is always the case that a == b"). Đây là phần <strong>bắt buộc</strong>. Phần còn lại của mục nói: với các giá trị khác, bạn <strong>không được giả định gì</strong> về việc hai hộp có trùng nhau không; bản cài đặt <em>có thể</em> cache nhiều hơn (mục nhắc ví dụ cache cả ±32K) — "allows (but does not require)".</p>
<p>Sang mã nguồn: trong <code>Integer.java</code>, hàm <code>valueOf(int)</code> và lớp lồng <code>IntegerCache</code>. Có cả một dòng chú thích dẫn thẳng về JLS:</p>
<pre><code class="language-java">    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }
    // trong IntegerCache:
    static final int low = -128;
    int h = 127;
    String integerCacheHighPropValue =
        VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
    // ...
    // range [-128, 127] must be interned (JLS7 5.1.7)
    assert IntegerCache.high &gt;= 127;</code></pre>
<p>(Trích <code>Integer.java</code>: hàm <code>valueOf</code> và khối <code>static</code> của <code>IntegerCache</code>, bỏ các dòng giữa.) Mã nguồn xác nhận: đáy −128 cố định, đỉnh 127 mặc định nhưng <em>chỉnh được</em> bằng thuộc tính; JDK gắn thêm <code>assert high &gt;= 127</code> để giữ lời hứa JLS. Bây giờ thí nghiệm: chạy cùng chương trình hai lần, lần hai thêm cờ <code>-XX:AutoBoxCacheMax=1000</code>.</p>
<pre><code class="language-java">class IntegerCacheThu {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        Integer e = 1000, f = 1000;
        System.out.println("127  == 127  : " + (a == b));
        System.out.println("128  == 128  : " + (c == d));
        System.out.println("1000 == 1000 : " + (e == f));
        System.out.println("1000 equals  : " + e.equals(f));
    }
}</code></pre>
<pre><code class="language-bash">java IntegerCacheThu.java
java -XX:AutoBoxCacheMax=1000 IntegerCacheThu.java</code></pre>
<div class="out">127  == 127  : true
128  == 128  : false
1000 == 1000 : false
1000 equals  : true</div>
<div class="out">127  == 127  : true
128  == 128  : true
1000 == 1000 : true
1000 equals  : true</div>
<table>
<thead><tr><th>Giá trị</th><th>JLS §5.1.7 nói</th><th>JDK 21 mặc định</th><th>Với <code>-XX:AutoBoxCacheMax=1000</code></th></tr></thead>
<tbody>
<tr><td>127</td><td>luôn <code>==</code></td><td>true</td><td>true</td></tr>
<tr><td>128</td><td>không đảm bảo</td><td>false</td><td>true</td></tr>
<tr><td>1000</td><td>không đảm bảo</td><td>false</td><td>true</td></tr>
</tbody>
</table>
<p>Cả hai kết quả đều <strong>hợp lệ</strong> với JLS. Nên "128 == 128 là false" không phải luật của Java — chỉ là hành vi mặc định của bản JDK này. Mã nào <em>dựa vào</em> việc đó (hay ngược lại, dựa vào <code>true</code>) là mã sai. Cách đúng luôn là <code>equals</code>. Phần đào sâu của Integer cache ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a>.</p>
<p><strong>Tầng thứ ba: Javadoc của <code>Integer.valueOf</code>.</strong> JLS §5.1.7 nói về <em>chuyển đổi đóng hộp của biểu thức hằng</em> (<code>Integer a = 127;</code>). Mã cũng có thể tự gọi <code>Integer.valueOf(int)</code>, và hàm này có hợp đồng riêng trong Javadoc (đoạn chú thích ngay phía trên nó trong <code>Integer.java</code>): <em>"This method will always cache values in the range -128 to 127, inclusive, and may cache other values outside of this range."</em> Vậy lời hứa của JDK cho <code>valueOf</code> mạnh hơn lời hứa của ngôn ngữ cho đóng hộp, và có ba tầng, mỗi tầng một độ mạnh:</p>
<table>
<thead><tr><th>Tầng</th><th>Phủ cái gì</th><th>−128..127</th><th>Trên 127</th></tr></thead>
<tbody>
<tr><td>JLS §5.1.7</td><td>đóng hộp một <em>biểu thức hằng</em> (<code>Integer a = 127;</code>)</td><td><code>==</code> luôn true</td><td>không hứa gì ("allows, does not require")</td></tr>
<tr><td>Javadoc của <code>Integer.valueOf(int)</code></td><td>mọi lời gọi <code>valueOf</code> tường minh</td><td>"will always cache"</td><td>"may cache" — không phải lời hứa</td></tr>
<tr><td>Bản cài đặt (<code>IntegerCache</code>, JDK 21)</td><td>cái thật sự chạy</td><td>đáy −128 cố định</td><td>đỉnh mặc định 127; <code>-XX:AutoBoxCacheMax=n</code> nâng được (không bao giờ dưới 127)</td></tr>
</tbody>
</table>
<p>Chạy nhanh tầng Javadoc — gọi <code>valueOf</code> tường minh trên biến (nên không có biểu thức hằng nào), mặc định và có cờ:</p>
<pre><code class="language-java">class ValueOfThu {
    public static void main(String[] args) {
        int x = 127, y = 128, z = 1000;          // không phải biểu thức hằng: JLS 5.1.7 không nói gì về chúng
        System.out.println("valueOf(127)  == valueOf(127)  : " + (Integer.valueOf(x) == Integer.valueOf(x)));
        System.out.println("valueOf(128)  == valueOf(128)  : " + (Integer.valueOf(y) == Integer.valueOf(y)));
        System.out.println("valueOf(1000) == valueOf(1000) : " + (Integer.valueOf(z) == Integer.valueOf(z)));
    }
}</code></pre>
<pre><code class="language-bash">java ValueOfThu.java
java -XX:AutoBoxCacheMax=1000 ValueOfThu.java</code></pre>
<div class="out">$ java 05c-valueof.java
valueOf(127)  == valueOf(127)  : true
valueOf(128)  == valueOf(128)  : false
valueOf(1000) == valueOf(1000) : false
$ java -XX:AutoBoxCacheMax=1000 05c-valueof.java
valueOf(127)  == valueOf(127)  : true
valueOf(128)  == valueOf(128)  : true
valueOf(1000) == valueOf(1000) : true</div>
<p>127 là <code>true</code> ở cả hai lần — đó là lời hứa của Javadoc ("always"). 128 và 1000 đổi theo cờ — đó là đỉnh của bản cài đặt, mà Javadoc chỉ nói là "có thể" dời. Khi cãi nhau về <code>==</code> giữa các hộp, hãy nói rõ bạn dựa vào <em>tầng nào</em>: với −128..127 bạn dựa được vào JLS và Javadoc; trên đó thì không dựa vào tầng nào cả.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy trên máy em được mà". </strong>Một đồng nghiệp có thể chạy ứng dụng với cờ <code>-XX:AutoBoxCacheMax</code> (đôi khi nằm sẵn trong cấu hình IDE hoặc Dockerfile của dự án cũ), khiến <code>==</code> giữa hai <code>Integer</code> 1000 cho <code>true</code>. Mã so sánh bằng <code>==</code> qua được test cục bộ rồi vỡ trên máy khác. Đặc tả chỉ đảm bảo −128..127; ngoài đó, dùng <code>equals</code> hoặc so sánh giá trị <code>int</code>.</p></div>

<h4>Lần 5 — Đọc một mục JVMS: lệnh <code>iadd</code> và số phiên bản của tệp class</h4>
<p>JVMS (Java Virtual Machine Specification) là tài liệu định nghĩa <em>máy ảo</em>: cấu trúc tệp <code>.class</code> (chương 4), các vùng nhớ (chương 2), và tập lệnh bytecode (chương 6, xếp theo thứ tự chữ cái). Mỗi lệnh trong chương 6 có cùng khuôn: <em>Operation</em> (làm gì), <em>Format</em> (các byte), <em>Operand Stack</em> (ngăn xếp toán hạng trước → sau), <em>Description</em> (điều kiện, cách chạy). Với <code>iadd</code>, dòng ngăn xếp là <code>..., value1, value2 → ..., result</code>: lấy hai số int trên đỉnh, đẩy tổng vào. Biên dịch một hàm cộng rồi xem:</p>
<pre><code class="language-java">class Cong {
    static int cong(int a, int b) {
        return a + b;
    }
    public static void main(String[] args) {
        System.out.println(cong(2, 3));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build Cong.java
javap -c -p -cp build Cong</code></pre>
<div class="out">Compiled from "Cong.java"
class Cong {
  Cong();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int cong(int, int);
    Code:
       0: iload_0
       1: iload_1
       2: iadd
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       3: iconst_2
       4: iconst_3
       5: invokestatic  #13                 // Method cong:(II)I
       8: invokevirtual #19                 // Method java/io/PrintStream.println:(I)V
      11: return
}</div>
<p>Hai thứ trong output trên cần giải thích. Các số <code>#1</code>, <code>#7</code>, <code>#13</code> là <em>chỉ số trong bảng hằng (constant pool)</em> — bảng tên, kiểu và hằng số ở đầu mỗi tệp class (bài 1.1 giải thích); <code>javap</code> in mục nó trỏ tới thành chú thích sau <code>//</code>. <em>Ngăn xếp toán hạng</em> là ngăn xếp vào-sau-ra-trước (LIFO), mỗi lần gọi phương thức có một cái: lệnh đẩy giá trị vào và lấy giá trị ra, còn <em>biến cục bộ</em> (<code>iload_0</code> là ô số 0) chứa tham số và biến của lần gọi đó.</p>
<p>Hàm <code>cong</code> chỉ có bốn lệnh. Đối chiếu với mục <code>iadd</code> của JVMS, theo dõi ngăn xếp khi gọi <code>cong(2, 3)</code> (ngăn xếp liệt kê từ đáy sang đỉnh):</p>
<table>
<thead><tr><th>Lệnh</th><th>Việc làm</th><th>Ngăn xếp sau lệnh</th></tr></thead>
<tbody>
<tr><td><code>iload_0</code></td><td>nạp tham số 0 (<code>a</code> = 2)</td><td>2</td></tr>
<tr><td><code>iload_1</code></td><td>nạp tham số 1 (<code>b</code> = 3)</td><td>2, 3</td></tr>
<tr><td><code>iadd</code></td><td>lấy hai số trên đỉnh, đẩy tổng</td><td>5</td></tr>
<tr><td><code>ireturn</code></td><td>trả số int trên đỉnh về nơi gọi</td><td>(trả 5)</td></tr>
</tbody>
</table>
<p>Tiếp theo, JVMS chương 4 nói tệp class mở đầu bằng "số ma thuật" <code>0xCAFEBABE</code>, rồi hai số 16-bit <code>minor_version</code> và <code>major_version</code>. Xem bằng hai cách — <code>javap</code> và xem 8 byte đầu của tệp:</p>
<pre><code class="language-bash">javap -v -cp build Cong | grep -E "minor version|major version"
xxd -l 8 build/Cong.class</code></pre>
<div class="out">  minor version: 0
  major version: 65</div>
<div class="out">00000000: cafe babe 0000 0041                      .......A</div>
<p>8 byte đầu: <code>cafe babe</code>, rồi <code>0000</code> (minor = 0), rồi <code>0041</code> — hệ 16, bằng 65 (4 × 16 + 1). JVMS có bảng ánh xạ phiên bản: <em>Java SE 21 ↔ major 65</em>. Khi ai đó gửi bạn một lỗi <code>UnsupportedClassVersionError</code>, hai con số này cho biết tệp class được biên dịch cho bản Java nào và bản chạy phải ≥ bản đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lẫn "JVMS nói" với "javac thực tế sinh ra". </strong>JVMS chỉ định nghĩa <em>các lệnh hợp lệ và ý nghĩa của chúng</em>; nó không nói trình biên dịch <code>javac</code> phải chọn lệnh nào cho một đoạn mã nguồn. Ví dụ ghép chuỗi bằng <code>+</code> được <code>javac</code> đổi sang <code>invokedynamic</code> từ JDK 9 (JEP 280), còn bản trước dùng <code>StringBuilder</code>. Vì vậy bytecode bạn thấy phụ thuộc <em>phiên bản javac</em>. Ghi lại bản <code>javac</code> khi trích bytecode. Bài 1.1 đi sâu.</p></div>

<h4>Lần 6 — Tra một JEP và phân biệt "preview" với "chính thức"</h4>
<p>JEP (JDK Enhancement Proposal — đề xuất cải tiến JDK) là hồ sơ của từng thay đổi lớn: <code>openjdk.org/jeps/&lt;số&gt;</code>. Đầu mỗi trang là bảng thông tin: <strong>Owner</strong> (người phụ trách), <strong>Type</strong>, <strong>Scope</strong>, <strong>Status</strong> (trạng thái), <strong>Release</strong> (bản phát hành), <strong>Relates to</strong> (JEP liên quan), rồi các mục <em>Summary</em>, <em>Goals</em> (mục tiêu), <em>Non-Goals</em> (điều không làm), <em>Motivation</em> (động cơ), <em>Description</em> (mô tả). Muốn biết "bản 21 có những JEP nào" thì mở <code>openjdk.org/projects/jdk/21/</code>.</p>
<p>Một JEP có thể thuộc loại <strong>preview feature</strong> (tính năng xem thử), do JEP 12 định nghĩa: đã hoàn chỉnh về mặt kỹ thuật nhưng <em>chưa thành vĩnh viễn</em>, có thể đổi hoặc bị gỡ ở bản sau; muốn dùng phải bật cờ <code>--enable-preview</code>. Thử với JEP 445 (JDK 21, preview): lớp không tên và <code>main</code> thể hiện. Tạo tệp <code>Hi.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// JEP 445 (JDK 21, PREVIEW): lớp không tên, main không cần "class" / "static".</span>
void main() {
    System.out.println("xin chao tu mot lop khong ten");
}</code></pre>
<pre><code class="language-bash">java Hi.java</code></pre>
<div class="out">chay/jvc-0-1-doc-ma-nguon-jdk/preview/Hi.java:2: error: unnamed classes are a preview feature and are disabled by default.
void main() {
^
  (use --enable-preview to enable unnamed classes)
1 error
error: compilation failed</div>
<p>(Đường dẫn ở dòng đầu là nơi tôi đặt tệp trên máy soạn; máy bạn sẽ in đường dẫn của bạn.) Trình biên dịch tự nói rõ: đây là <em>preview</em> và <em>mặc định bị tắt</em>. Bật lên:</p>
<pre><code class="language-bash">java --enable-preview --source 21 Hi.java</code></pre>
<div class="out">Note: chay/jvc-0-1-doc-ma-nguon-jdk/preview/Hi.java uses preview features of Java SE 21.
Note: Recompile with -Xlint:preview for details.
xin chao tu mot lop khong ten</div>
<p>Chạy được, kèm cảnh báo. Điều thú vị nhất nằm trong tệp class — nối lại với JVMS ở lần 5. Biên dịch có cờ preview rồi xem số phiên bản:</p>
<pre><code class="language-bash">javac --enable-preview --release 21 -d build-preview Hi.java
javap -v -cp build-preview Hi | grep -E "minor version|major version"
java -cp build-preview Hi</code></pre>
<div class="out">  minor version: 65535
  major version: 65</div>
<div class="out">Error: LinkageError occurred while loading main class Hi
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Hi (class file version 65.65535). Try running with '--enable-preview'</div>
<p>Tệp class "xem thử" mang <code>minor_version = 65535</code> (mọi bit đều bằng 1) — dấu hiệu JEP 12 và JVMS quy ước. JVM từ chối chạy nó nếu thiếu <code>--enable-preview</code>. Hệ quả thực tế: <strong>một tệp class dùng preview của bản 21 chỉ chạy được trên đúng JVM 21 có bật cờ</strong>; lên bản khác là hỏng.</p>
<p>Lần theo "đời" của một tính năng qua các JEP liên quan (cột "Relates to" trên mỗi trang):</p>
<table>
<thead><tr><th>Tính năng</th><th>JDK 21</th><th>Sau đó</th></tr></thead>
<tbody>
<tr><td>Lớp không tên + <code>main</code> thể hiện</td><td>JEP 445 — preview</td><td>JEP 463 (JDK 22, preview lần hai, đổi tên "Implicitly Declared Classes…") → JEP 512 (JDK 25, chính thức: "Compact Source Files and Instance Main Methods")</td></tr>
<tr><td>String Templates</td><td>JEP 430 — preview</td><td>JEP 459 (JDK 22, preview lần hai) → JEP 465 "String Templates (Preview Removed)" — trạng thái <em>Closed / Withdrawn</em>: bị rút, không còn từ JDK 23</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc trạng thái "Closed / Delivered" rồi tưởng tính năng đã chính thức. </strong>Trang JEP 430 ghi <em>Status: Closed / Delivered, Release: 21</em> — nghĩa là JEP đã làm xong việc <em>của nó</em> (đưa bản preview vào JDK 21), chứ không phải "String Templates đã là tính năng chính thức". Nhìn thêm tiêu đề có chữ <strong>(Preview)</strong>. Một bài blog năm 2023 dạy "dùng String Templates trong dự án" sẽ làm mã của bạn hỏng khi lên JDK 23. Cách phòng: trước khi dạy hay dùng một tính năng, tra JEP, xem tiêu đề có "(Preview)" không và <em>JEP tiếp theo trong "Relates to"</em> nói gì.</p></div>
<div class="note-ct">Vụ việc thật có tên: <strong>Log4Shell — CVE-2021-44228</strong> (công bố tháng 12/2021). Log4j 2 thực hiện JNDI lookup ngay trong chuỗi được ghi log, nên dữ liệu người dùng có thể thành lệnh và dẫn tới thực thi mã từ xa. Trong những ngày đó, nhiều bài viết chạy đua đưa ra mẹo xử lý khác nhau. Nguồn đúng để biết "bản tôi dùng có dính không" là trang bảo mật chính thức của dự án (<code>logging.apache.org/log4j/2.x/security.html</code>) và mục CVE trên NVD (<code>nvd.nist.gov</code>) — cùng tinh thần "tra nguồn gốc, đừng tin bản chép lại".</div>

<h3>Kiểm một câu trả lời phỏng vấn bằng thí nghiệm — quy trình 5 bước</h3>
<p>Bạn vừa đi qua mọi nguồn. Gộp lại thành một thói quen mà người 3–4 năm kinh nghiệm thường có:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép nguyên câu</span><span class="lz-d">Ghi lại câu nghe được, đúng từng chữ: "<code>new ArrayList()</code> tạo mảng 10 ô".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết dự đoán TRƯỚC</span><span class="lz-d">Đoán đúng hay sai và vì sao — để khỏi tự dối mình sau khi thấy kết quả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tra nguồn đúng loại</span><span class="lz-d">"Đảm bảo?" → JLS/JVMS/Javadoc. "Bên trong?" → mã nguồn. "Bản nào?" → JEP.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thí nghiệm nhỏ, chạy thật</span><span class="lz-d">Một tệp <code>java File.java</code>, in ra đúng thứ cần kiểm — không in cái chung chung.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi kết luận kèm phiên bản</span><span class="lz-d">"Đúng/Sai trên JDK 21.0.9, đã chạy" và dán dòng mã nguồn làm chứng.</span></div>
</div>
<h4>Ví dụ A — "<code>new ArrayList()</code> tạo sẵn mảng 10 ô, và nở gấp rưỡi"</h4>
<p>Bước 2 (đoán): nghe quen từ giáo trình, nhưng tôi ngờ "sẵn mảng 10". Bước 3 (nguồn): trong <code>ArrayList.java</code>, hàm tạo không tham số gán <code>elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA</code> (một mảng rỗng dùng chung), và hàm <code>grow</code>:</p>
<pre><code class="language-java">    private Object[] grow(int minCapacity) {
        int oldCapacity = elementData.length;
        if (oldCapacity &gt; 0 || elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
            int newCapacity = ArraysSupport.newLength(oldCapacity,
                    minCapacity - oldCapacity, /* minimum growth */
                    oldCapacity &gt;&gt; 1           /* preferred growth */);
            return elementData = Arrays.copyOf(elementData, newCapacity);
        } else {
            return elementData = new Object[Math.max(DEFAULT_CAPACITY, minCapacity)];
        }
    }</code></pre>
<p>Đọc: nếu đang là mảng rỗng "mặc định" thì cấp <code>max(10, minCapacity)</code> ô; còn lại nở thêm <code>oldCapacity &gt;&gt; 1</code> (một nửa). Bước 4:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.ArrayList;

class ArrayListSoi {
    static int dungLuong(ArrayList&lt;?&gt; l) throws Exception {
        Field f = ArrayList.class.getDeclaredField("elementData");
        f.setAccessible(true);
        return ((Object[]) f.get(l)).length;
    }
    public static void main(String[] args) throws Exception {
        ArrayList&lt;Integer&gt; l = new ArrayList&lt;&gt;();
        System.out.println("vua new, size=0: elementData.length = " + dungLuong(l));
        int truoc = dungLuong(l);
        for (int i = 1; i &lt;= 40; i++) {
            l.add(i);
            int sau = dungLuong(l);
            if (sau != truoc) {
                System.out.println("sau add thu " + i + ": " + truoc + " -&gt; " + sau);
                truoc = sau;
            }
        }
    }
}</code></pre>
<div class="out">vua new, size=0: elementData.length = 0
sau add thu 1: 0 -&gt; 10
sau add thu 11: 10 -&gt; 15
sau add thu 16: 15 -&gt; 22
sau add thu 23: 22 -&gt; 33
sau add thu 34: 33 -&gt; 49</div>
<p>Bước 5, kết luận (JDK 21.0.9): câu "tạo sẵn mảng 10 ô" <strong>sai ở thời điểm <code>new</code></strong> (là 0, mảng chỉ được cấp khi thêm phần tử đầu tiên), nhưng <strong>đúng ở lần <code>add</code> đầu</strong> (10 ô). "Nở gấp rưỡi" gần đúng: 10 → 15 → 22 → 33 → 49, mỗi lần cộng thêm phần nguyên của một nửa (15 + 7 = 22). Đừng nói "đúng 1,5 lần" — 15 → 22 không phải 22,5. Cách phòng khi biết trước cỡ: <code>new ArrayList&lt;&gt;(10_000)</code> cấp ngay mảng đủ lớn (xem hàm tạo có tham số: <code>this.elementData = new Object[initialCapacity]</code>), tránh nhiều lần sao chép. Bài 3.1 đi sâu hơn.</p>
<h4>Ví dụ B — ba câu "ai cũng nói vậy", mỗi câu một đoạn mã</h4>
<p>Câu 1: "<code>HashMap</code> cho khoá null, <code>Hashtable</code> thì không." Câu 2: "<code>ConcurrentHashMap</code> cũng cho khoá null." Câu 3: "<code>List.of(...)</code> trả về danh sách sửa được." Mã nguồn <code>ConcurrentHashMap.putVal</code> mở đầu bằng <code>if (key == null || value == null) throw new NullPointerException();</code> — gần như chắc chắn câu 2 sai; chạy để xác nhận:</p>
<pre><code class="language-java">import java.util.*;

class KiemCau {
    public static void main(String[] args) {
        Map&lt;String, String&gt; hm = new HashMap&lt;&gt;();
        hm.put(null, "ok");
        System.out.println("HashMap put(null): " + hm.get(null));
        try {
            new Hashtable&lt;String, String&gt;().put(null, "x");
        } catch (NullPointerException ex) {
            System.out.println("Hashtable put(null): NullPointerException");
        }
        try {
            new java.util.concurrent.ConcurrentHashMap&lt;String, String&gt;().put(null, "x");
        } catch (NullPointerException ex) {
            System.out.println("ConcurrentHashMap put(null): NullPointerException");
        }
        try {
            List.of(1, 2, 3).add(4);
        } catch (UnsupportedOperationException ex) {
            System.out.println("List.of(...).add: UnsupportedOperationException");
        }
    }
}</code></pre>
<div class="out">HashMap put(null): ok
Hashtable put(null): NullPointerException
ConcurrentHashMap put(null): NullPointerException
List.of(...).add: UnsupportedOperationException</div>
<p>Câu 1 đúng, câu 2 sai, câu 3 sai — mỗi câu mất chưa đầy một phút. Một lưu ý trung thực về <strong>giới hạn</strong> của phương pháp: thí nghiệm chỉ chứng minh cho <em>một bản JDK, một máy, một lần chạy</em>. Một phản ví dụ đủ để bác bỏ một câu "luôn luôn", nhưng một lần "đúng" chưa chứng minh được "mọi lúc". Với tính đúng của đa luồng, hãy chạy nhiều lần; với tốc độ, ví dụ "A nhanh hơn B", đừng tự đo bằng vòng lặp thô — cần công cụ đo như JMH (đoạn đó cần JMH — không chạy ở đây; sẽ học ở chương 12).</p>
<p>Khi trả lời phỏng vấn, mẫu ghi chép gọn nhất để bạn tự rèn:</p>
<pre><code class="language-text">Câu nghe được : new ArrayList() tạo mảng 10 ô
Dự đoán       : sai ở lúc new
Nguồn         : ArrayList.java, hàm grow() và DEFAULTCAPACITY_EMPTY_ELEMENTDATA
Thí nghiệm    : ArrayListSoi.java (đọc elementData.length bằng reflection)
Kết quả       : 0 lúc new; 0 -&gt; 10 ở add đầu; 10 -&gt; 15 -&gt; 22 -&gt; 33 -&gt; 49
Phiên bản     : JDK 21.0.9</code></pre>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Trong review code (xem xét mã):</strong> khi đồng nghiệp viết "theo JLS thì…" hoặc "<code>HashMap</code> luôn…", đồng nghiệp giỏi dán kèm <em>số mục</em> hoặc <em>đường dẫn tệp:dòng</em> của mã nguồn, không chỉ dán đường link blog. Bạn cũng nên làm vậy: một dòng "(JLS §5.1.7)" trong comment PR thuyết phục hơn mười dòng giải thích.</li>
<li><strong>Quyết định nâng cấp JDK:</strong> đọc trang <code>openjdk.org/projects/jdk/&lt;bản&gt;</code> của bản đích để biết JEP nào đổi hành vi (ví dụ đóng kín nội bộ JDK, JEP 403 ở bản 17), thay vì chờ build đỏ. Bài 7.3 làm việc này cho cả dự án.</li>
<li><strong>Dịch vụ Spring Boot chạy trong Docker:</strong> phiên bản JDK nằm ở dòng <code>FROM</code> của Dockerfile; đừng giả định "máy em dùng 21 thì server cũng 21". Chạy <code>java --version</code> trong container và ghi vào tài liệu dự án. Mọi kết luận kiểu "ở production nó nở ra khi…" phải gắn bản đó.</li>
<li><strong>Kiểm phiên bản của dịch vụ đang chạy:</strong> <code>jcmd</code> không tham số liệt kê các tiến trình JVM và pid. Rồi <code>jcmd &lt;pid&gt; VM.version</code> in đúng phiên bản JVM, <code>jcmd &lt;pid&gt; VM.system_properties</code> in <code>java.version</code>, <code>java.home</code> và mọi thuộc tính <code>-D</code>, còn <code>jcmd &lt;pid&gt; VM.flags</code> in các cờ <code>-XX</code> (đó là cách bắt được cờ <code>-XX:AutoBoxCacheMax</code> ai đó bỏ quên). <code>java -XshowSettings:properties -version</code> chỉ cho biết lệnh <code>java</code> trên PATH của bạn, không phải tiến trình đang chạy thật. Nhờ vậy thói quen "ghi phiên bản vào mọi kết luận" áp dụng được cả cho production.</li>
<li><strong>Khi chỉ riêng mã nguồn còn mơ hồ:</strong> đọc Javadoc của đúng bản đó (hợp đồng) và các bài kiểm thử dưới <code>test/jdk</code> trong kho — bài kiểm thử cho thấy hành vi <em>dự kiến</em> bằng ví dụ cụ thể. Khi phải phân xử, dẫn cả ba: Javadoc, dòng mã nguồn, bài kiểm thử.</li>
<li><strong>Cờ preview là cờ cấm trên production:</strong> nếu build có <code>--enable-preview</code>, tệp class mang <code>minor_version 65535</code> và chỉ chạy được đúng một bản JVM. Nhiều nhóm cấm thẳng trong quy ước, và kiểm bằng <code>javap -v</code> trên sản phẩm build ra.</li>
<li><strong>Lỗ hổng bảo mật:</strong> tra CVE trên NVD và trang advisory của dự án, đối chiếu <em>phiên bản bị ảnh hưởng</em> với phiên bản bạn dùng (như vụ Log4Shell ở trên).</li>
<li><strong>Công cụ quan sát:</strong> khi nghi ngờ một hành vi lạ, hãy tìm ngay nguồn — <code>javap</code> cho bytecode, mã nguồn cho logic, và JFR/<code>jcmd</code> (chương 12) cho số đo thật. Ghi "kết luận + phiên bản + cách kiểm" vào wiki nhóm để người sau khỏi phải tin lời ai.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Mức fresher — "HashMap mặc định có bao nhiêu ngăn, và nó nở khi nào?"</h4>
<p><strong>Trả lời mẫu:</strong> "Với hàm tạo không tham số: mặc định 16 ngăn và hệ số tải 0,75, nên ngưỡng là 12. Mảng ngăn không được cấp lúc <code>new</code> mà lúc <code>put</code> đầu tiên. Bảng nở gấp đôi khi <code>size</code> vượt ngưỡng, tức ở lần put thứ 13 (em đã chạy thử: 16 → 32 sau put thứ 13, 32 → 64 sau put thứ 25), và dòng quyết định là <code>if (++size &gt; threshold) resize();</code> trong <code>putVal</code>."</p>
<p><strong>Đào sâu "vì sao":</strong> "Vì sao số ngăn luôn là luỹ thừa của 2?" — vì chỉ số ngăn tính bằng <code>(n - 1) &amp; hash</code> (che bit, nhanh) thay vì chia lấy dư; chú thích hằng số ghi "MUST be a power of two". Và "vì sao còn phải XOR <code>h &gt;&gt;&gt; 16</code>?" — để bit cao cũng ảnh hưởng chỉ số, như thí nghiệm lần 2 với 65536 và 131072.</p>
<p><strong>Đào sâu "nếu truyền dung lượng ban đầu thì sao?":</strong> "<code>new HashMap&lt;&gt;(100)</code> cấp <code>tableSizeFor(100)</code> = 128 ngăn ở lần <code>put</code> đầu, ngưỡng 96, nên nở lần đầu ở put thứ 97 — em đã chạy. Hàm tạo cất dung lượng vào trường <code>threshold</code> cho tới lúc đó. Nếu dự kiến 1.000 phần tử, em truyền khoảng <code>1000 / 0.75 + 1</code> để không phải nở lần nào; bài 3.2 nói kỹ."</p>
<p><strong>Lỗi hay gặp:</strong> nói "đầy 75% thì nở" mà không chỉ rõ <em>vượt</em> ngưỡng (13, không phải 12); nói "<code>new HashMap()</code> tạo 16 ngăn ngay"; áp con số 13 cho map có truyền dung lượng ban đầu.</p>
<h4>Mức 1–2 năm — "<code>new ArrayList&lt;&gt;()</code> có sẵn mảng 10 phần tử không? Nếu sắp thêm 10.000 phần tử thì làm gì?"</h4>
<p><strong>Trả lời mẫu:</strong> "Trên JDK 21 thì không: mảng rỗng dùng chung, đến lần <code>add</code> đầu mới cấp 10 ô, rồi 15, 22, 33, 49… Nếu biết trước cỡ, em truyền <code>initialCapacity</code> để cấp một lần, tránh nhiều lần sao chép mảng."</p>
<p><strong>Đào sâu:</strong> "Em chắc chắn thế với mọi bản Java không?" — câu trả lời tốt là: "Em đã kiểm trên 21.0.9; bản khác em sẽ chạy lại cùng chương trình hoặc xem thẻ mã nguồn của bản đó." Và: "Điều này có được ghi trong Javadoc không?" — kích thước mảng bên trong là chi tiết cài đặt, không phải hợp đồng; đừng viết mã phụ thuộc vào nó.</p>
<p><strong>Lỗi hay gặp:</strong> thuộc lòng "luôn 10"; nói "nở gấp đôi" hoặc "đúng 1,5 lần".</p>
<h4>Mức 1–2 năm — "<code>Integer a = 1000, b = 1000; a == b</code> cho kết quả gì? Nếu bật <code>-XX:AutoBoxCacheMax=1000</code> thì có vi phạm JLS không?"</h4>
<p><strong>Trả lời mẫu:</strong> "Mặc định là false. Em tách ba tầng. JLS §5.1.7 chỉ đảm bảo <code>==</code> khi đóng hộp một hằng trong −128..127 và cho phép (không bắt buộc) cache rộng hơn. Javadoc của <code>Integer.valueOf</code> nói nó luôn cache −128..127 và có thể cache thêm. Bản cài đặt, <code>IntegerCache</code>, có đáy cố định và đỉnh mà <code>-XX:AutoBoxCacheMax</code> nâng được. Nên cờ đó không vi phạm JLS cũng không vi phạm Javadoc — em đã chạy: ra true. Vì thế không bao giờ so sánh hộp bằng <code>==</code>; dùng <code>equals</code>."</p>
<p><strong>Đào sâu:</strong> "Vì sao <code>IntegerCache</code> có <code>assert high &gt;= 127</code> và <code>Math.max(…, 127)</code>?" — để cờ chỉ có thể <em>mở rộng</em>, không thể thu nhỏ dưới mức JLS bắt buộc.</p>
<p><strong>Lỗi hay gặp:</strong> nói "Java cache từ −128 đến 127" như luật của ngôn ngữ; thực ra luật (JLS, và Javadoc của <code>valueOf</code>) chỉ là sàn, còn đỉnh là việc của bản cài đặt.</p>
<h4>Mức 3–4 năm — "Đồng nghiệp bảo <code>ConcurrentHashMap</code> cho khoá null. Bạn chứng minh sai trong một phút thế nào, và vì sao nó cấm null?"</h4>
<p><strong>Trả lời mẫu:</strong> "Em mở Javadoc (hợp đồng), mở <code>ConcurrentHashMap.putVal</code> thấy dòng ném <code>NullPointerException</code> khi khoá hoặc giá trị null, rồi chạy ba dòng <code>put(null, …)</code> để xem nó ném thật. Lý do thường được giải thích: với map dùng chung giữa các luồng, <code>get</code> trả null không phân biệt được 'không có khoá' với 'giá trị là null', và kiểm tra thêm bằng <code>containsKey</code> thì không còn đáng tin vì map có thể đổi giữa hai lời gọi."</p>
<p><strong>Đào sâu:</strong> "Đây là hợp đồng hay chi tiết cài đặt?" — nêu rõ cái nào em lấy từ Javadoc, cái nào từ mã nguồn bản 21, cái nào từ thí nghiệm. Người phỏng vấn đánh giá cao khi bạn tách ba tầng này.</p>
<p><strong>Lỗi hay gặp:</strong> chỉ trả lời "vì nó thread-safe" — không giải thích gì.</p>
<h4>Mức 3–4 năm — "Một đồng nghiệp muốn dùng String Templates ở production vì JEP 430 'Closed / Delivered'. Bạn phản biện thế nào?"</h4>
<p><strong>Trả lời mẫu:</strong> "'Delivered' chỉ là JEP đã đưa bản <em>preview</em> vào JDK 21 — tiêu đề có '(Preview)'. Theo JEP 12, preview chưa vĩnh viễn và có thể thay đổi hoặc bị gỡ; muốn chạy phải bật <code>--enable-preview</code>, và tệp class mang phiên bản 65.65535 nên chỉ chạy được đúng JVM 21 có cờ. Quả thật JEP 430 sau đó qua JEP 459 rồi JEP 465 'Preview Removed' (Closed / Withdrawn), nên mã đó không biên dịch được từ JDK 23."</p>
<p><strong>Đào sâu:</strong> "Làm sao đảm bảo không ai vô tình đưa preview lên production?" — không bật <code>--enable-preview</code> trong cấu hình build/chạy, và kiểm <code>javap -v</code> sản phẩm build có <code>minor version: 65535</code> hay không.</p>
<p><strong>Lỗi hay gặp:</strong> hiểu "Delivered = chính thức"; không biết cờ preview lan sang cả tệp class.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>java --version</code> và ghi bản JDK; rồi chạy <code>jcmd</code> (không tham số) để liệt kê các JVM đang chạy và <code>jcmd &lt;pid&gt; VM.version</code> trên một tiến trình. Lưu <code>HangSo</code> và <code>Resize</code> ở trên thành <code>HangSo.java</code>, <code>Resize.java</code>, chạy với <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. Bỏ cờ đi một lần, đọc dòng lỗi.</li>
<li>Mở <code>HashMap.java</code> (IDE hoặc GitHub, đúng thẻ bản của bạn), tìm hàm <code>treeifyBin</code> và chép ra dòng có <code>MIN_TREEIFY_CAPACITY</code>. Viết một câu: "bảng dưới 64 ngăn thì khi một ngăn quá dài, JDK làm gì?"</li>
<li>Chạy <code>IntegerCacheThu</code> hai lần (có và không có <code>-XX:AutoBoxCacheMax=1000</code>), rồi mở JLS §5.1.7 và gạch dưới một câu "bắt buộc" và một câu "được phép".</li>
<li>Biên dịch <code>Cong.java</code>, chạy <code>javap -c -p</code> và <code>xxd -l 8 Cong.class</code> (trên Windows dùng dòng PowerShell ở Bước 1); tự vẽ ngăn xếp cho <code>cong(2, 3)</code> như bảng ở lần 5.</li>
<li>Lưu <code>Hi.java</code>, chạy <code>java Hi.java</code> (thấy lỗi preview), rồi <code>java --enable-preview --source 21 Hi.java</code>; biên dịch ra thư mục <code>build-preview</code> và <code>javap -v</code> để thấy <code>65535</code>. Tra <code>openjdk.org/jeps/445</code> và ghi JEP tiếp theo trong "Relates to".</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) dòng output "sau put thu 13: table 16 -&gt; 32" trên máy mình; (b) hai kết quả khác nhau của <code>1000 == 1000</code> với/không cờ; (c) <code>minor version: 65535</code> in ra từ tệp class của chính bạn; (d) một "phiếu kiểm" theo mẫu 6 dòng cho câu "<code>new ArrayList()</code> tạo mảng 10 ô" có ghi <code>JDK 21.x</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JLS / JVMS (đặc tả ngôn ngữ / máy ảo Java)</span><span class="v">Hai cuốn luật: JLS cho ngôn ngữ (kiểu, chuyển đổi, cách tính biểu thức), JVMS cho JVM (định dạng tệp class, vùng nhớ, tập lệnh bytecode). Điều chúng "đảm bảo" mới là điều bạn được dựa vào.</span></div>
<div class="kv"><span class="k">JEP (JDK Enhancement Proposal — đề xuất cải tiến JDK)</span><span class="v">Hồ sơ đề xuất và quyết định của một thay đổi lớn trong JDK, có trạng thái và bản phát hành; nó cho biết khi nào và vì sao, không cho biết điều gì được đảm bảo.</span></div>
<div class="kv"><span class="k">preview feature (tính năng xem thử)</span><span class="v">Tính năng đã chạy được nhưng chưa vĩnh viễn; cần <code>--enable-preview</code>; có thể đổi hoặc bị gỡ.</span></div>
<div class="kv"><span class="k">src.zip / native method (kho nén mã nguồn / phương thức gốc)</span><span class="v"><code>src.zip</code> là tệp nén mã nguồn Java của JDK (nhiều bản cài đặt có, xếp theo module). Phương thức <code>native</code> không có thân Java — là C/C++ trong JVM, nên không có trong <code>src.zip</code>.</span></div>
<div class="kv"><span class="k">reflection (phản chiếu)</span><span class="v">Cơ chế đọc/gọi thành viên của lớp lúc chạy, kể cả <code>private</code>; vào JDK nội bộ cần <code>--add-opens</code>.</span></div>
<div class="kv"><span class="k">threshold / load factor (ngưỡng nở / hệ số tải)</span><span class="v">Ngưỡng = số ngăn × hệ số tải (16 × 0,75 = 12); vượt ngưỡng thì bảng nở gấp đôi. Đối số hàm tạo làm đổi số ngăn ban đầu.</span></div>
<div class="kv"><span class="k">constant pool / operand stack (bảng hằng / ngăn xếp toán hạng)</span><span class="v">Bảng hằng là bảng tên và hằng số trong tệp class (<code>#n</code> trong <code>javap</code> là chỉ số vào bảng đó); ngăn xếp toán hạng là ngăn xếp LIFO, mỗi lần gọi phương thức một cái, nơi các lệnh bytecode làm việc.</span></div>
<div class="kv"><span class="k">jcmd</span><span class="v">Công cụ JDK nói chuyện với một JVM đang chạy theo pid: <code>VM.version</code>, <code>VM.system_properties</code>, <code>VM.flags</code> cho biết dịch vụ thật sự chạy bằng JVM và cờ nào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tin cậy theo tầng: JLS/JVMS và Javadoc của đúng bản nói điều gì được <em>đảm bảo</em>; JEP nói khi nào, vì sao, có phải preview không — là hồ sơ, không phải luật; rồi tới mã nguồn bản bạn dùng, thí nghiệm trên máy bạn, và cuối cùng là blog/AI. Mọi kết luận phải kèm phiên bản JDK.</li>
<li>Lấy nguồn bằng IDE, <code>src.zip</code>, hoặc kho <code>openjdk/jdk</code> theo đúng thẻ; khi gặp <code>native</code> thì xuống HotSpot, khi vắng nguồn thì dùng <code>javap -c -p</code>.</li>
<li>Đọc hằng số theo ba bước: khai báo → chú thích → nơi dùng; đừng dừng ở khai báo. Trên JDK 21, <code>new HashMap&lt;&gt;()</code> có bảng 0 ngăn lúc <code>new</code>, 16 ngăn sau put đầu, và nở ở put thứ 13, 25, 49, 97; một ngăn chỉ thành cây khi chuỗi dài tới 9 nút <em>và</em> bảng có ít nhất 64 ngăn.</li>
<li>JLS phân biệt "bắt buộc" với "được phép": §5.1.7 chỉ đảm bảo <code>==</code> khi đóng hộp hằng trong −128..127, Javadoc của <code>Integer.valueOf</code> hứa luôn cache đúng dải đó; còn lại là việc của bản cài đặt.</li>
<li>JVMS định nghĩa lệnh và định dạng tệp class (<code>0xCAFEBABE</code>, major 65 = Java SE 21), nhưng không quy định <code>javac</code> chọn lệnh nào.</li>
<li>JEP cho biết bản và trạng thái; "Closed / Delivered" của một JEP preview <em>không</em> có nghĩa chính thức; tệp class preview mang <code>minor_version 65535</code> và cần <code>--enable-preview</code>.</li>
</ul>
<p>Bài kế tiếp trong chương: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a> — bạn áp quy trình này vào CTCache và nộp "phiếu kiểm" đầu tiên. Từ chương 1, bắt đầu với <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">bài 1.1 (bytecode và javap)</a>, mỗi khẳng định đều có chỗ để bạn tự kiểm.</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chương 5: Conversions and Contexts</span><span class="lc-sub">Có mục §5.1.7 Boxing Conversion dùng trong bài; luyện đọc "bắt buộc" và "được phép".</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chương 6: Tập lệnh JVM</span><span class="lc-sub">Mỗi lệnh (như iadd) có Operation, Format, Operand Stack, Description — tra khi đọc javap.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc — java.lang.Integer (JDK 21)</span><span class="lc-sub">Đọc hợp đồng của <code>valueOf(int)</code>: "will always cache values in the range -128 to 127".</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JEP 12 — Preview Features</span><span class="lc-sub">Định nghĩa chính thức của tính năng xem thử, cờ --enable-preview và dấu 65535 trong tệp class.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">HashMap.java trong kho openjdk/jdk</span><span class="lc-sub">Mở ở nhánh master, rồi đổi sang thẻ đúng bản của bạn trước khi kết luận.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">JDK 21 — danh sách JEP của bản 21</span><span class="lc-sub">Điểm vào để biết bản 21 có tính năng nào, cái nào preview.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: Check six Java rumours + 🛠 Project milestone 0|||0.2 — 🧪 Lab 0: Kiểm sáu tin đồn Java + 🛠 Mốc dự án 0",
      slug: "jvc-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 0: tự tay kiểm sáu câu \"ai cũng nói vậy\" về Java bằng JLS, Javadoc, mã nguồn JDK và thí nghiệm chạy thật, rồi dựng bản V0 chạy được cho đề tài dự án xuyên suốt CTCache.",
      content: `
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.2 · Lab chương 0 + Mốc dự án 0</span>
<h2>Kiểm sáu "tin đồn Java" bằng quy trình 5 bước, rồi dựng bản V0 cho dự án của bạn</h2>
<p class="lead">Bạn nhận sáu câu "ai cũng nói vậy" và phải phân xử từng câu bằng đặc tả, Javadoc, mã nguồn JDK và một chương trình chạy thật. Xong lab, bạn có bảng kiểm chứng đầu tiên và một bản V0 chạy được trên JDK 21 cho đề tài dự án cuối khoá.</p>
<h3>🎯 Bối cảnh: tin nhắn trong nhóm chat thực tập</h3>
<p>Hình dung (đây là tình huống giả định, rất hay gặp): bạn vừa vào đợt OJT (thực tập) ở một công ty outsourcing. Anh mentor (người hướng dẫn) thả vào nhóm chat sáu câu và hỏi: "Em thấy câu nào đúng?" Trong sáu câu đó có câu sai, có câu đúng; bạn <strong>không được trả lời bằng trí nhớ</strong> mà phải trả lời bằng bằng chứng. Đó cũng là cách một buổi phỏng vấn 3–4 năm kinh nghiệm hay làm: người hỏi nói một câu nghe rất tự tin, rồi chờ xem bạn có kiểm lại hay gật đầu theo.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">bài 0.1 — Đọc mã nguồn JDK, JLS, JVMS và JEP</a>: sáu tầng nguồn (đặc tả → Javadoc → JEP → mã nguồn → thí nghiệm → blog) và quy trình 5 bước để kiểm một khẳng định; bài đó kiểm ba câu về khoá <code>null</code> và <code>List.of</code>. Lab này dùng lại quy trình, nhưng sáu câu dưới đây là câu MỚI, và bạn tự tay làm chứ không xem tôi làm.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">bài 0.9 — Bản đồ và bộ đồ nghề</a>: chạy tệp đơn bằng <code>java File.java</code> trên JDK 21 và kiểm <code>java -version</code> khớp <code>javac -version</code>. Lab chạy mọi thứ bằng đúng lệnh đó.</p></div>
<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol><li>Tạo tệp <code>KiemTinDon.java</code> từ mã khởi đầu bên dưới; chạy được bằng <code>java KiemTinDon.java</code> trên JDK 21 và in dòng phiên bản JDK ở đầu output</li><li>Điền nốt tin đồn số 2 → 6; mỗi tin phải có <strong>một thí nghiệm</strong> in ra bằng chứng và một dòng <code>[DUNG]</code> hoặc <code>[SAI ]</code> do chương trình in (không tự gõ kết luận)</li><li>Với mỗi tin, ghi vào <code>kiem-chung.md</code>: tầng nguồn bạn tra (JLS / Javadoc / mã nguồn / thí nghiệm) và tra ở đâu (mục, phương thức, tên tệp)</li><li>Tin số 3: tự giải thích bằng 3 dòng mã của <code>ArrayList.Itr</code> vì sao xoá phần tử <em>kế cuối</em> trong vòng for-each không báo lỗi còn xoá phần tử khác thì báo</li><li>Tin số 4: chỉ ra cách tạo danh sách thật sự không sửa được và chứng minh bằng một dòng output</li></ol>
<h3>🧭 Quy trình bạn sẽ lặp sáu lần</h3>
<p>Mỗi tin đồn đi qua cùng một dây chuyền. Đừng nhảy thẳng tới thí nghiệm: bước tra nguồn giúp bạn biết <em>điều gì được đảm bảo</em>, còn thí nghiệm chỉ cho biết điều gì <em>xảy ra trên máy bạn</em>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết lại thành câu kiểm được</span><span class="lz-d">Câu có chủ ngữ, điều kiện, kết quả. "HashSet lộn xộn" chưa kiểm được; "duyệt ra đúng thứ tự thêm vào" thì kiểm được.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn tầng nguồn</span><span class="lz-d">Hỏi: đây là luật ngôn ngữ (JLS), hợp đồng API (Javadoc) hay cách làm của bản này (mã nguồn)?</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết thí nghiệm nhỏ</span><span class="lz-d">Một chương trình, một câu hỏi, in bằng chứng ra màn hình.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi phiên bản</span><span class="lz-d">Dòng đầu output có số JDK. Kết quả "đúng trên 21" chưa chắc đúng trên 8.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kết luận có giới hạn</span><span class="lz-d">ĐÚNG / SAI + nguồn + phiên bản; một phản ví dụ đủ bác bỏ, một ví dụ đúng chưa đủ chứng minh.</span></div></div>
<h3>▶️ Mã khởi đầu — chạy thật</h3>
<p>Hàm <code>ketLuan</code> là "người ghi biên bản" của bạn: nó in một dòng kết luận và một dòng bằng chứng. Tin đồn số 1 đã làm sẵn để bạn thấy khuôn; năm tin còn lại đang ở trạng thái <code>[CHUA]</code> (chưa kiểm).</p>
<pre><code class="language-java">import java.util.*;

/** Mã khởi đầu của lab 0: bộ khung "kiểm tin đồn". Mới điền xong tin đồn số 1 — bạn điền tiếp 5 tin còn lại. */
class KiemTinDon {
    /** tinDonDung = true nếu thí nghiệm XÁC NHẬN câu tin đồn; false nếu thí nghiệm BÁC BỎ nó. */
    static void ketLuan(int so, String tinDon, boolean tinDonDung, String bangChung) {
        System.out.println("#" + so + " " + (tinDonDung ? "[DUNG]" : "[SAI ]") + " " + tinDon);
        System.out.println("     bang chung: " + bangChung);
    }

    static void chuaKiem(int so, String tinDon) {
        System.out.println("#" + so + " [CHUA] " + tinDon);
    }

    public static void main(String[] args) {
        System.out.println("JDK: " + Runtime.version() + " | " + System.getProperty("java.vm.name"));

        // Tin đồn 1 — tầng JLS + thí nghiệm
        double a = 0.1, b = 0.2, c = 0.3;
        double tong = a + b;
        ketLuan(1, "0.1 + 0.2 == 0.3 cho ra true", tong == c, "0.1 + 0.2 = " + tong);

        chuaKiem(2, "Math.abs(x) luon tra ve so khong am");
        chuaKiem(3, "ConcurrentModificationException chi xay ra khi co nhieu luong");
        chuaKiem(4, "Collections.unmodifiableList(ds) tra ve danh sach bat bien");
        chuaKiem(5, "HashSet duyet theo dung thu tu da them vao");
        chuaKiem(6, "Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am");
    }
}</code></pre>
<div class="out">JDK: 21.0.9 | OpenJDK 64-Bit Server VM
#1 [SAI ] 0.1 + 0.2 == 0.3 cho ra true
     bang chung: 0.1 + 0.2 = 0.30000000000000004
#2 [CHUA] Math.abs(x) luon tra ve so khong am
#3 [CHUA] ConcurrentModificationException chi xay ra khi co nhieu luong
#4 [CHUA] Collections.unmodifiableList(ds) tra ve danh sach bat bien
#5 [CHUA] HashSet duyet theo dung thu tu da them vao
#6 [CHUA] Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am</div>
<p class="note-ct">Mọi output trong bài chạy thật bằng <code>java KiemTinDon.java</code> trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác tên nhà phân phối JDK, nhưng các dòng <code>[SAI ]</code>/<code>[DUNG]</code> và bằng chứng phải giống. Output cố ý viết không dấu để không phụ thuộc bảng mã của terminal (trên Windows, terminal cũ hay làm hỏng chữ có dấu).</p>
<p><strong>Đọc dòng số 1:</strong> <code>0.1 + 0.2</code> ra <code>0.30000000000000004</code>. Lý do nằm ở JLS §4.2.3: <code>double</code> là số nhị phân (chuẩn IEEE 754), mà 0,1 và 0,2 không biểu diễn đúng được bằng nhị phân hữu hạn — giống như 1/3 không viết đúng được bằng số thập phân hữu hạn. Vì vậy so sánh <code>==</code> hai số thực là bẫy, và tiền bạc dùng <code>BigDecimal</code> (chương <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> sẽ đi sâu).</p>
<h3>📋 Sáu tin đồn và nơi nên tra đầu tiên</h3>
<table><thead><tr><th>#</th><th>Tin đồn (câu bạn cần phân xử)</th><th>Tầng nguồn nên tra trước</th><th>Tra ở đâu</th></tr></thead><tbody><tr><td>1</td><td><code>0.1 + 0.2 == 0.3</code> cho ra <code>true</code></td><td>JLS</td><td>§4.2.3 (kiểu số thực)</td></tr><tr><td>2</td><td><code>Math.abs(x)</code> luôn trả về số không âm</td><td>Javadoc</td><td>phương thức <code>Math.abs(int)</code>: đoạn nói về <code>Integer.MIN_VALUE</code></td></tr><tr><td>3</td><td><code>ConcurrentModificationException</code> chỉ xảy ra khi có nhiều luồng</td><td>Mã nguồn</td><td><code>ArrayList.java</code>: lớp <code>Itr</code>, hàm <code>hasNext</code>, <code>next</code>, <code>checkForComodification</code></td></tr><tr><td>4</td><td><code>Collections.unmodifiableList(ds)</code> trả về danh sách bất biến</td><td>Javadoc</td><td><code>Collections.unmodifiableList</code>: chữ "view" (khung nhìn); đối chiếu với <code>List.copyOf</code></td></tr><tr><td>5</td><td><code>HashSet</code> duyệt theo đúng thứ tự đã thêm vào</td><td>Javadoc</td><td>mô tả lớp <code>HashSet</code>: câu về thứ tự duyệt</td></tr><tr><td>6</td><td><code>Integer.MAX_VALUE + 1</code> không báo lỗi mà quay vòng thành số âm</td><td>JLS</td><td>§4.2.2 và §15.18.2 (cộng số nguyên, tràn số)</td></tr></tbody></table>
<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự làm trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, bậc 3.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Mỗi tin cần một thí nghiệm <em>có thể thất bại</em>: nếu tin đồn đúng, chương trình phải in ra một thứ; nếu sai, in ra thứ khác. Tin 3 và 5 cần nhìn vào <em>thứ bạn duyệt ra</em>, không chỉ vào "có lỗi hay không". Tin 4: hỏi "ai khác còn giữ tay cầm vào danh sách gốc?".</p>
<p><strong>Bậc 2 — công cụ.</strong> Tin 2: thử <code>Math.abs(Integer.MIN_VALUE)</code> rồi gọi phiên bản "báo lỗi khi tràn" của nó trong Javadoc <code>Math</code>. Tin 3: vòng for-each trên <code>ArrayList</code> bên dưới là một <code>Iterator</code>; hãy thử xoá phần tử ở vị trí đầu, giữa và kế cuối. Tin 4: sau khi tạo khung nhìn, thêm một phần tử vào danh sách gốc và in khung nhìn. Tin 5: thêm sáu chuỗi rồi in tập ra; so với <code>LinkedHashSet</code>.</p>
<p><strong>Bậc 3 — gần lời giải.</strong> Tin 3 cần ba thí nghiệm: xoá "b" trong <code>[a,b,c,d]</code> bằng <code>ds.remove</code> trong for-each; xoá "c" cũng bằng cách đó; xoá "b" bằng <code>it.remove()</code>. Để giải thích kết quả, vẽ <code>cursor</code> và <code>size</code> sau mỗi bước (sơ đồ ngay dưới). Tin 6: một dòng <code>int lon = Integer.MAX_VALUE;</code> rồi so <code>lon + 1 == Integer.MIN_VALUE</code> — dùng biến, đừng viết hằng số trực tiếp, vì lý do ở mục "Bên trong JDK" cuối bài.</p>
<h3>🔍 Bên trong JDK: vì sao tin 3 "lúc lỗi lúc không"</h3>
<p>Vòng <code>for (String s : ds)</code> được trình biên dịch viết lại thành một <code>Iterator</code> (bộ duyệt) lấy từ <code>ds.iterator()</code>. Với <code>ArrayList</code>, đó là lớp <code>Itr</code>. <code>Itr</code> là một <strong>lớp lồng không-static</strong> (inner class: lớp khai báo bên trong lớp khác) nằm trong <code>ArrayList</code>, nên mỗi bộ duyệt gắn với đúng một danh sách và dùng thẳng được <code>size</code>, <code>modCount</code> và mảng <code>elementData</code> của danh sách bao ngoài mà không cần truyền vào — vì thế trong đoạn dưới bạn thấy <code>size</code> và <code>modCount</code> mà không thấy chúng được khai báo ở đâu. Bộ duyệt nhớ <code>expectedModCount</code> (số lần danh sách đã bị sửa cấu trúc, lúc nó được tạo), và mỗi lần gọi <code>next()</code> nó so với <code>modCount</code> hiện tại của danh sách. Đoạn dưới chép từ <code>ArrayList.java</code> của JDK 21.0.9 (đoạn này là mã nguồn, không chạy riêng):</p>
<pre><code class="language-java">// ArrayList.java (JDK 21.0.9), lớp trong ArrayList.Itr
public boolean hasNext() {
    return cursor != size;
}

public E next() {
    checkForComodification();
    int i = cursor;
    if (i &gt;= size)
        throw new NoSuchElementException();
    // ... (bỏ vài dòng) ...
    cursor = i + 1;
    return (E) elementData[lastRet = i];
}

final void checkForComodification() {
    if (modCount != expectedModCount)
        throw new ConcurrentModificationException();
}</code></pre>
<p>Điều quan trọng: <strong>chỉ <code>next()</code> mới gọi <code>checkForComodification</code></strong>, còn <code>hasNext()</code> chỉ so <code>cursor != size</code>. Không có luồng nào ở đây cả — cái "bị sửa" là chính danh sách, bởi chính vòng lặp của bạn. Theo dõi hai trường hợp trên danh sách <code>[a, b, c, d]</code> (size 4):</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xoá "b" khi đang ở "b"</div><div class="lz-nsub">next() trả "b" → cursor = 2. <code>ds.remove("b")</code> làm size = 3 và modCount tăng. <code>hasNext()</code>: 2 != 3 → true. <code>next()</code> → checkForComodification thấy modCount khác expectedModCount → ném CME.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Xoá "c" khi đang ở "c"</div><div class="lz-nsub">next() trả "c" → cursor = 3. <code>ds.remove("c")</code> làm size = 3. <code>hasNext()</code>: 3 != 3 → <strong>false</strong>. Vòng lặp kết thúc êm, phần tử "d" chưa từng được duyệt.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xoá bằng <code>it.remove()</code></div><div class="lz-nsub">Bộ duyệt tự xoá rồi cập nhật <code>expectedModCount = modCount</code> và lùi <code>cursor</code>; hai bên luôn khớp nên không có lỗi và không sót phần tử.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy một lần không lỗi nên mã đúng".</strong> Trường hợp 2 là mã sai mà vẫn chạy êm: danh sách mất đúng một phần tử và phần tử "d" bị bỏ qua. Nếu bạn thử xoá đúng phần tử kế cuối rồi kết luận "xoá trong for-each được", bạn đã học sai. Một phản ví dụ (xoá "b" → lỗi) đủ bác bỏ; muốn xoá khi duyệt hãy dùng <code>Iterator.remove()</code> hoặc <code>removeIf</code>. CME vốn là cơ chế "cố gắng phát hiện" (fail-fast: hỏng thì dừng ngay, nhưng không phải lời bảo đảm tuyệt đối), chương <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1</a> sẽ mổ xẻ.</p></div>
<h3>📝 Phiếu chấm (rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody><tr><td>Đủ sáu tin, kết luận do chương trình in</td><td>2</td><td>6 dòng <code>#n [DUNG]/[SAI ]</code>, mỗi dòng có dòng "bang chung" ngay dưới</td></tr><tr><td>Ghi nguồn tra cho từng tin</td><td>2</td><td>kiem-chung.md nêu tầng + mục JLS / phương thức Javadoc / tệp và hàm mã nguồn</td></tr><tr><td>Ghi phiên bản JDK</td><td>1</td><td>output có dòng <code>JDK: 21…</code>; kết luận ghi "đúng trên bản nào"</td></tr><tr><td>Giải thích tin 3 bằng mã nguồn</td><td>2</td><td>nêu được <code>hasNext</code> chỉ so <code>cursor != size</code>, và vì sao xoá phần tử kế cuối không lỗi</td></tr><tr><td>Tin 4: view khác bản sao</td><td>1</td><td>có thí nghiệm cho thấy khung nhìn đổi theo danh sách gốc, và cách sửa (<code>List.copyOf</code>)</td></tr><tr><td>Không thiên kiến "tin đồn nào cũng sai"</td><td>1</td><td>tin 6 được kết luận ĐÚNG, có bằng chứng, không bị bác chỉ vì "nghe lạ"</td></tr><tr><td>Trình bày bảng kiem-chung.md</td><td>1</td><td>đủ cột, mỗi dòng đọc lại là kiểm lại được</td></tr></tbody></table>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm tin đồn số 7 do chính bạn chọn (từ một bài blog, nhóm chat lớp hoặc câu bạn nghe được ở buổi học) và kiểm đủ 5 bước. Tin nào bạn không kiểm được trong 15 phút thì ghi "chưa kiểm được" — thành thật tốt hơn đoán.</li><li>Nếu máy bạn còn JDK 8 dùng cho phòng thi PRO192, chạy lại sáu tin trên đó (nhớ dùng <code>javac</code> + <code>java</code> thay cho <code>java File.java</code>, vì chạy tệp đơn có từ JDK 11) và ghi tin nào khác kết quả. <strong>Lời giải ở trên viết cho JDK 21 và sẽ báo lỗi biên dịch trên JDK 8</strong>, bạn phải đổi bốn chỗ: <code>Runtime.version()</code> (JDK 9) → <code>System.getProperty("java.version")</code>; <code>List.of(...)</code> (JDK 9) → <code>Arrays.asList(...)</code>, và khi cần sửa danh sách thì bọc <code>new ArrayList&lt;&gt;(Arrays.asList(...))</code>; <code>List.copyOf(goc)</code> (JDK 10) → <code>new ArrayList&lt;&gt;(goc)</code> làm bản sao; <code>Math.absExact</code> (JDK 15) → bỏ hẳn đoạn <code>try/catch</code> của tin 2, chỉ giữ <code>Math.abs</code>. Nếu không muốn sửa, chạy lại trên JDK 17 thì cả bốn chỗ đều dùng nguyên được. Máy soạn chỉ có JDK 21 nên không có kết quả JDK 8 để tôi dán ở đây.</li><li>Tìm trong <code>ArrayList.java</code> hàm <code>removeIf</code> và đọc xem nó có gọi <code>checkForComodification</code> không; rồi viết một thí nghiệm kiểm lại điều bạn đọc được.</li></ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chương trình đầy đủ cho cả sáu tin. Đọc phần "bang chung" như đọc biên bản: mỗi dòng trả lời một câu hỏi cụ thể.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lời giải lab 0: sáu tin đồn, mỗi tin một thí nghiệm. */
class KiemTinDonDayDu {
    static void ketLuan(int so, String tinDon, boolean tinDonDung, String bangChung) {
        System.out.println("#" + so + " " + (tinDonDung ? "[DUNG]" : "[SAI ]") + " " + tinDon);
        System.out.println("     bang chung: " + bangChung);
    }

    public static void main(String[] args) {
        System.out.println("JDK: " + Runtime.version() + " | " + System.getProperty("java.vm.name"));

        // 1 — JLS 4.2.3: double là số nhị phân gần đúng
        double a = 0.1, b = 0.2, c = 0.3; // dùng biến, để phép cộng chạy ở JVM chứ javac không tính sẵn
        double tong = a + b;
        ketLuan(1, "0.1 + 0.2 == 0.3 cho ra true", tong == c,
                "0.1 + 0.2 = " + tong + "; BigDecimal(&#92;"0.1&#92;")+BigDecimal(&#92;"0.2&#92;") compareTo 0.3 = "
                + new BigDecimal("0.1").add(new BigDecimal("0.2")).compareTo(new BigDecimal("0.3")));

        // 2 — Javadoc Math.abs: với giá trị âm nhỏ nhất của kiểu, kết quả vẫn âm
        int min = Integer.MIN_VALUE;
        ketLuan(2, "Math.abs(x) luon tra ve so khong am", Math.abs(min) &gt;= 0,
                "Math.abs(" + min + ") = " + Math.abs(min));
        try {
            Math.absExact(min);
        } catch (ArithmeticException e) {
            System.out.println("     Math.absExact(" + min + ") nem ArithmeticException: " + e.getMessage());
        }

        // 3 — mã nguồn ArrayList.Itr: so modCount, KHÔNG liên quan tới số luồng
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        String ketQua;
        try {
            for (String s : ds) if (s.equals("b")) ds.remove(s);
            ketQua = "khong loi";
        } catch (ConcurrentModificationException e) {
            ketQua = "ConcurrentModificationException (1 luong duy nhat, luong " + Thread.currentThread().getName() + ")";
        }
        ketLuan(3, "ConcurrentModificationException chi xay ra khi co nhieu luong", false, ketQua);
        List&lt;String&gt; ds2 = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        for (String s : ds2) if (s.equals("c")) ds2.remove(s);
        System.out.println("     xoa &#92;"c&#92;" (phan tu ke cuoi) trong for-each: khong loi, ds con " + ds2);
        List&lt;String&gt; ds3 = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        for (Iterator&lt;String&gt; it = ds3.iterator(); it.hasNext();) if (it.next().equals("b")) it.remove();
        System.out.println("     xoa &#92;"b&#92;" bang Iterator.remove(): ds con " + ds3);

        // 4 — Javadoc: unmodifiableList là một "khung nhìn" (view), không phải bản sao
        List&lt;String&gt; goc = new ArrayList&lt;&gt;(List.of("x", "y"));
        List&lt;String&gt; khongSua = Collections.unmodifiableList(goc);
        goc.add("z");
        boolean batBien = khongSua.size() == 2;
        ketLuan(4, "Collections.unmodifiableList(ds) tra ve danh sach bat bien", batBien,
                "sau goc.add(&#92;"z&#92;"), khungNhin = " + khongSua);
        List&lt;String&gt; banSao = List.copyOf(goc);
        goc.add("t");
        System.out.println("     List.copyOf(goc) giu nguyen " + banSao + " khi goc doi thanh " + goc);

        // 5 — Javadoc HashSet: không đảm bảo thứ tự
        List&lt;String&gt; them = List.of("Cam", "Tao", "Nho", "Le", "Xoai", "Oi");
        Set&lt;String&gt; tap = new HashSet&lt;&gt;(them);
        ketLuan(5, "HashSet duyet theo dung thu tu da them vao", new ArrayList&lt;&gt;(tap).equals(them),
                "them " + them + " -&gt; duyet " + tap);
        Set&lt;String&gt; giuThuTu = new LinkedHashSet&lt;&gt;(them);
        System.out.println("     LinkedHashSet duyet " + giuThuTu);

        // 6 — JLS 15.18.2: cộng số nguyên KHÔNG báo lỗi khi tràn, kết quả quay vòng
        int lon = Integer.MAX_VALUE;
        ketLuan(6, "Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am", lon + 1 == Integer.MIN_VALUE,
                lon + " + 1 = " + (lon + 1));
    }
}</code></pre>
<div class="out">JDK: 21.0.9 | OpenJDK 64-Bit Server VM
#1 [SAI ] 0.1 + 0.2 == 0.3 cho ra true
     bang chung: 0.1 + 0.2 = 0.30000000000000004; BigDecimal("0.1")+BigDecimal("0.2") compareTo 0.3 = 0
#2 [SAI ] Math.abs(x) luon tra ve so khong am
     bang chung: Math.abs(-2147483648) = -2147483648
     Math.absExact(-2147483648) nem ArithmeticException: Overflow to represent absolute value of Integer.MIN_VALUE
#3 [SAI ] ConcurrentModificationException chi xay ra khi co nhieu luong
     bang chung: ConcurrentModificationException (1 luong duy nhat, luong main)
     xoa "c" (phan tu ke cuoi) trong for-each: khong loi, ds con [a, b, d]
     xoa "b" bang Iterator.remove(): ds con [a, c, d]
#4 [SAI ] Collections.unmodifiableList(ds) tra ve danh sach bat bien
     bang chung: sau goc.add("z"), khungNhin = [x, y, z]
     List.copyOf(goc) giu nguyen [x, y, z] khi goc doi thanh [x, y, z, t]
#5 [SAI ] HashSet duyet theo dung thu tu da them vao
     bang chung: them [Cam, Tao, Nho, Le, Xoai, Oi] -&gt; duyet [Tao, Nho, Xoai, Le, Oi, Cam]
     LinkedHashSet duyet [Cam, Tao, Nho, Le, Xoai, Oi]
#6 [DUNG] Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am
     bang chung: 2147483647 + 1 = -2147483648</div>
<ul><li><strong>Tin 1 SAI.</strong> <code>double</code> là nhị phân gần đúng (JLS §4.2.3); <code>BigDecimal</code> dựng từ chuỗi cho phép so bằng <code>compareTo</code> (kết quả 0). Lưu ý <code>equals</code> của <code>BigDecimal</code> còn xét cả số chữ số thập phân — nên dùng <code>compareTo</code> để so giá trị.</li><li><strong>Tin 2 SAI.</strong> Javadoc <code>Math.abs</code> tự nói: với <code>Integer.MIN_VALUE</code> kết quả vẫn âm vì <code>+2147483648</code> không nằm vừa trong <code>int</code>. Trên JDK 21 (<code>Math.absExact</code> có từ JDK 15) bạn chạy được phiên bản ném <code>ArithmeticException</code> thay vì im lặng trả số sai.</li><li><strong>Tin 3 SAI.</strong> CME xảy ra chỉ với một luồng (<code>main</code>). Hai trường hợp phụ cho thấy nó phụ thuộc <em>vị trí</em> phần tử xoá, vì <code>hasNext</code> không kiểm <code>modCount</code>.</li><li><strong>Tin 4 SAI.</strong> <code>unmodifiableList</code> chỉ chặn việc sửa <em>qua tay cầm đó</em>; ai giữ danh sách gốc vẫn sửa được và khung nhìn đổi theo. <code>List.copyOf</code> chụp bản sao nên không đổi.</li><li><strong>Tin 5 SAI</strong> (với bộ dữ liệu này, một lần chạy trên JDK 21.0.9). Javadoc <code>HashSet</code> không hứa thứ tự nào; thứ tự thấy được là hệ quả của mã băm và kích thước bảng và có thể đổi giữa các bản JDK. Muốn giữ thứ tự thêm vào, dùng <code>LinkedHashSet</code>.</li><li><strong>Tin 6 ĐÚNG.</strong> JLS §4.2.2: toán tử số nguyên không báo tràn; kết quả là các bit thấp (cộng nhị phân bù hai), nên <code>MAX_VALUE + 1</code> thành <code>MIN_VALUE</code>.</li></ul>
<h3>🧬 Bên trong JDK: trình biên dịch đã "trả lời" thay bạn</h3>
<p>Vì sao tôi dặn viết <code>int lon = Integer.MAX_VALUE;</code> thay vì <code>Integer.MAX_VALUE + 1</code> trong thí nghiệm? Vì khi cả hai vế đều là hằng số, <code>javac</code> tự tính ngay lúc biên dịch (JLS §15.29, biểu thức hằng) và chương trình chạy chỉ còn hằng số kết quả — thí nghiệm của bạn khi đó đo trình biên dịch chứ không đo máy ảo. Hãy tự nhìn bằng <code>javap</code> (công cụ in bytecode đã gặp ở bài 0.1; chương <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a> sẽ dạy đọc kỹ):</p>
<pre><code class="language-java">class Gop {
    static int vong(int x) { return x + 1; }
    public static void main(String[] args) {
        double a = 0.1 + 0.2;                  // hai hằng số: javac tính sẵn lúc biên dịch
        boolean b = (0.1 + 0.2 == 0.3);        // cả phép so sánh cũng là hằng số
        int c = Integer.MAX_VALUE + 1;         // hằng số tràn: javac cũng tính sẵn
        int d = vong(Integer.MAX_VALUE);       // tràn lúc chạy: lệnh iadd nằm trong vong()
        System.out.println(a + " " + b + " " + c + " " + d);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 04-Gop.java
javap -c -p -cp build Gop
java -cp build Gop</code></pre>
<div class="out">Compiled from "04-Gop.java"
class Gop {
  Gop();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int vong(int);
    Code:
       0: iload_0
       1: iconst_1
       2: iadd
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: ldc2_w        #7                  // double 0.30000000000000004d
       3: dstore_1
       4: iconst_0
       5: istore_3
       6: ldc           #11                 // int -2147483648
       8: istore        4
      10: ldc           #12                 // int 2147483647
      12: invokestatic  #13                 // Method vong:(I)I
      15: istore        5
      17: getstatic     #19                 // Field java/lang/System.out:Ljava/io/PrintStream;
      20: dload_1
      21: iload_3
      22: iload         4
      24: iload         5
      26: invokedynamic #25,  0             // InvokeDynamic #0:makeConcatWithConstants:(DZII)Ljava/lang/String;
      31: invokevirtual #29                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      34: return
}</div>
<div class="out">0.30000000000000004 false -2147483648 -2147483648</div>
<p>Đọc <code>main</code>: <code>ldc2_w … double 0.30000000000000004d</code> — tổng <code>0.1 + 0.2</code> đã nằm sẵn trong tệp class; <code>iconst_0</code> là <code>false</code> của phép so sánh; <code>ldc int -2147483648</code> là <code>MAX_VALUE + 1</code> đã tính xong. Chỉ <code>vong(int)</code> có lệnh <code>iadd</code> thật, được thực thi lúc chạy, và nó cũng quay vòng thành <code>-2147483648</code>. Kết quả in giống nhau, nhưng "ai tính" khác nhau — khi viết benchmark ở chương 12 bạn sẽ gặp lại đúng bẫy này.</p>
<div class="callout ok"><p><strong>So với Node.js:</strong> JavaScript chỉ có một kiểu số (<code>number</code>, là double nhị phân), nên <code>0.1 + 0.2 === 0.3</code> cũng cho <code>false</code> trong Node — cùng chuẩn IEEE 754. Khác biệt của Java là có <code>int</code> 32 bit quay vòng khi tràn (tin 6) mà JavaScript không có ở kiểu <code>number</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "một lần ra kết quả là đủ chứng minh".</strong> Thứ tự duyệt <code>HashSet</code> ở tin 5 là một lần chạy trên một bản JDK; nó nhìn như "ngẫu nhiên" nhưng thật ra do mã băm quyết định, và Javadoc không cam kết. Thí nghiệm chỉ <em>bác bỏ</em> được một lời hứa (thấy thứ tự khác thứ tự thêm là đủ), không <em>xác nhận</em> được một lời hứa mà Javadoc không đưa ra. Quy tắc: "đúng hôm nay trên máy tôi" ≠ "được đảm bảo".</p></div>
<h3>🛠 Mốc dự án 0 — dựng nền cho dự án CTCache và các đề tài khác</h3>
<p>Phần này áp vào đề tài bạn đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>. Chương 0 chưa có mốc kỹ thuật nặng: mục tiêu là <strong>có một kho dự án chạy được</strong>, để mỗi chương sau chỉ việc thêm một lớp vào đó. Bảng bên dưới cho biết với từng đề tài thì V0 là gì; đề tài tự chọn làm theo cùng ba yêu cầu — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mốc 14 · bảo vệ</span><span class="lz-v">trả lời hội đồng về chính dự án của bạn</span></div><div class="lz-layer"><span class="lz-k">Mốc 8–13</span><span class="lz-v">đồng thời, TTL, mẫu thiết kế, đo và chẩn đoán, kể dự án</span></div><div class="lz-layer"><span class="lz-k">Mốc 1–7</span><span class="lz-v">bộ nhớ, kiểu bất biến, bảng băm, annotation, TCP, stream, module</span></div><div class="lz-layer"><span class="lz-k">Mốc 0 · bây giờ</span><span class="lz-v">kho dự án + V0 chạy được + bảng kiểm chứng đầu tiên</span></div></div>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol><li>Một thư mục dự án có cấu trúc dưới đây; <code>README.md</code> ghi đề tài (3 dòng), dòng phiên bản JDK bạn chạy và output của V0</li><li><code>V0.java</code> chạy được bằng <code>java V0.java</code> trên JDK 21: tối thiểu 4 lệnh, và <strong>lệnh sai hoặc thiếu đối số phải trả dòng <code>ERR …</code></strong> chứ không để exception văng ra</li><li><code>docs/kiem-chung.md</code>: tối thiểu 3 khẳng định về chính đề tài (ví dụ "<code>putIfAbsent</code> không ghi đè khoá đã có") kiểm đủ 5 bước như trong lab</li></ol>
<pre><code class="language-text">ctcache/                 (hoặc tên đề tài của bạn)
  README.md              đề tài, 3 dòng mô tả, output của V0, dòng phiên bản JDK
  V0.java                chạy được bằng: java V0.java
  docs/
    kiem-chung.md        bảng khẳng định đã kiểm (mẫu ở dưới)</code></pre>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Viết thêm một lệnh <code>HELP</code> in danh sách lệnh, và một dòng trong README mô tả điều bạn <em>chưa biết</em> về V0 (ví dụ: "mỗi mục chiếm bao nhiêu byte?") để chương 1 trả lời.</li></ul>
<h4>🧭 V0 nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>V0 của bạn</th><th>Câu hỏi để dành cho chương sau</th></tr></thead><tbody><tr><td>CTCache (gốc)</td><td>Bản V0 trong bài 0.8, thêm lệnh <code>HELP</code> và kiểm lệnh thiếu đối số</td><td>Một mục <code>SET</code> tốn bao nhiêu byte? (chủ đề: bộ nhớ và bố cục đối tượng)</td></tr><tr><td>Hàng đợi việc bền</td><td>Lệnh <code>PUSH</code>, <code>POP</code>, <code>SIZE</code> trong bộ nhớ; <code>POP</code> khi rỗng trả <code>ERR</code></td><td>Việc nào mất nếu chương trình sập giữa chừng? (chủ đề: lưu bền xuống đĩa)</td></tr><tr><td>Bộ giới hạn tốc độ</td><td>Lệnh <code>ALLOW &lt;khoá&gt;</code> trả <code>YES</code>/<code>NO</code> theo ngưỡng cố định, dùng bộ đếm đơn giản</td><td>Hai luồng gọi cùng lúc thì đếm có sai không? (chủ đề: đa luồng)</td></tr><tr><td>Máy chủ chat</td><td>Lệnh <code>JOIN</code>, <code>SAY</code>, <code>WHO</code> trên một "phòng" trong bộ nhớ (chưa mạng)</td><td>Một client chậm có làm cả phòng chậm không? (chủ đề: I/O và mạng)</td></tr><tr><td>Công cụ phân tích log</td><td>Đọc một tệp log nhỏ bằng <code>Files.readAllLines</code>, đếm số dòng theo mã trạng thái</td><td>Tệp log 1 GB có nạp vừa bộ nhớ không? (chủ đề: bộ nhớ và đọc tệp)</td></tr><tr><td>Tự chọn</td><td>Một chương trình dòng lệnh nhỏ có ≥ 4 lệnh và biết trả <code>ERR</code></td><td>Ghi 1 câu hỏi bạn muốn khoá này trả lời</td></tr></tbody></table>
<p>Cột cuối chỉ để <strong>định hướng</strong>: các chủ đề đó (bộ nhớ, đa luồng, I/O…) sẽ được dạy ở các chương sau, bạn chưa cần hiểu câu hỏi ngay bây giờ — chỉ cần ghi nó vào README để sau này quay lại trả lời.</p>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu "Sổ mượn tủ khoá ký túc xá"</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó chỉ cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Đoạn mã chạy THẬT trên JDK 21.0.9 (macOS arm64, 10 lõi) bằng <code>java TuKhoaV0.java</code>; output dán nguyên văn, kể cả dòng lỗi có chủ đích.</p>
<pre><code class="language-java">import java.util.*;

/** Mốc dự án 0 — đề tài MẪU "Sổ mượn tủ khoá ký túc xá" (cố ý không nằm trong danh sách gợi ý). Chưa mạng, chưa luồng. */
class TuKhoaV0 {
    private final Map&lt;String, String&gt; muon = new HashMap&lt;&gt;();   // số tủ -&gt; mã sinh viên

    String chay(String dong) {
        String[] p = dong.trim().split("&#92;&#92;s+");
        switch (p[0].toUpperCase()) {
            case "MUON":
                if (p.length != 3) return "ERR cu phap: MUON &lt;so-tu&gt; &lt;ma-sv&gt;";
                return muon.putIfAbsent(p[1], p[2]) == null ? "OK" : "ERR tu " + p[1] + " dang co nguoi muon";
            case "AI":
                if (p.length != 2) return "ERR cu phap: AI &lt;so-tu&gt;";
                return muon.getOrDefault(p[1], "(trong)");
            case "TRA":
                if (p.length != 2) return "ERR cu phap: TRA &lt;so-tu&gt;";
                return muon.remove(p[1]) == null ? "0" : "1";
            case "DEM":
                return String.valueOf(muon.size());
            default:
                return "ERR lenh la: " + p[0];
        }
    }

    public static void main(String[] args) {
        System.out.println("Chay tren JDK " + Runtime.version().feature() + " (" + System.getProperty("java.vm.name") + ")");
        TuKhoaV0 s = new TuKhoaV0();
        for (String l : List.of("MUON A101 SE180001", "MUON A101 SE180002", "AI A101", "AI B202",
                "MUON B202", "DEM", "TRA A101", "TRA A101", "DEM", "XOA A101")) {
            System.out.println("&gt; " + l);
            System.out.println(s.chay(l));
        }
    }
}</code></pre>
<div class="out">Chay tren JDK 21 (OpenJDK 64-Bit Server VM)
&gt; MUON A101 SE180001
OK
&gt; MUON A101 SE180002
ERR tu A101 dang co nguoi muon
&gt; AI A101
SE180001
&gt; AI B202
(trong)
&gt; MUON B202
ERR cu phap: MUON &lt;so-tu&gt; &lt;ma-sv&gt;
&gt; DEM
1
&gt; TRA A101
1
&gt; TRA A101
0
&gt; DEM
0
&gt; XOA A101
ERR lenh la: XOA</div>
<p>Hai dòng <code>ERR</code> đầu tiên đều có chủ đích: <code>putIfAbsent</code> trả về giá trị cũ nên V0 biết tủ đang có người mượn (một thao tác thay cho "kiểm rồi mới ghi"); và lệnh thiếu đối số trả <code>ERR cu phap</code> chứ không để <code>ArrayIndexOutOfBoundsException</code> làm sập chương trình. Hai chi tiết này chính là thứ chương 5 và chương 8 sẽ quay lại làm cho đúng ở mức mạng và đa luồng.</p>
<p>Mẫu một dòng của <code>docs/kiem-chung.md</code> (đây là Markdown — nội dung tham khảo, không phải output chạy):</p>
<pre><code class="language-text">| # | Khẳng định (nguồn: ai nói) | Tầng tra (JLS / Javadoc / mã nguồn / thí nghiệm) | Tra ở đâu | Kết quả thí nghiệm | Kết luận (đúng/sai, JDK nào) |
|---|----------------------------|--------------------------------------------------|-----------|--------------------|------------------------------|
| 1 | "putIfAbsent không ghi đè nếu khoá đã có" | Javadoc | Map.putIfAbsent | MUON A101 lần 2 -&gt; ERR | ĐÚNG, JDK 21.0.9 |</code></pre>
<h4>🎯 Đạt khi</h4>
<div class="callout ok"><ul><li><code>java V0.java</code> chạy trên JDK 21 và in dòng phiên bản + ít nhất 4 lệnh, trong đó có 1 dòng <code>ERR</code></li><li>README dán output đúng như chạy ra (không sửa chữ)</li><li><code>docs/kiem-chung.md</code> có ≥ 3 dòng, dòng nào cũng có tầng nguồn, nơi tra, kết quả và bản JDK</li></ul></div>
<h4>📤 Nộp</h4>
<ul><li>liên kết kho dự án + commit/tag của mốc này</li><li>ảnh chụp terminal chạy V0</li></ul>
<p>Dán liên kết kho (và commit hoặc tag hoàn thành mốc này) vào ô nộp bài bên dưới bài học, tick các mục "Đạt khi", rồi đánh dấu hoàn thành. <strong>Hãy đăng ký đề tài dự án cuối khoá của bạn</strong> nếu chưa — bạn vẫn đổi được ở chương 3.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng V0 quá lớn.</strong> Sinh viên hay mở đầu bằng "cho chắc" rồi thêm mạng, đa luồng, cấu hình, thư viện… trước khi biết hỏng ở đâu. V0 chỉ cần chạy được trong một tệp và có một bảng kiểm chứng; mỗi chương sau thêm đúng một lớp việc, và bạn có số đo (output thật) để so trước/sau.</p></div>
<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu hỏi:</strong> "Vì sao xoá phần tử kế cuối trong vòng for-each trên <code>ArrayList</code> không ném <code>ConcurrentModificationException</code>?"</p>
<p><strong>Trả lời mẫu:</strong> Vòng for-each là <code>Iterator</code> của <code>ArrayList</code> (lớp <code>Itr</code>). Hàm <code>hasNext()</code> chỉ so <code>cursor != size</code> và <em>không</em> kiểm <code>modCount</code>; chỉ <code>next()</code> mới gọi <code>checkForComodification</code>. Khi xoá phần tử kế cuối, <code>size</code> giảm 1 và vừa bằng <code>cursor</code>, nên <code>hasNext()</code> trả <code>false</code>, vòng lặp dừng và <code>next()</code> không được gọi nữa — không ai so <code>modCount</code> cả.</p>
<p><strong>Câu đào sâu:</strong> "Vậy có nên dựa vào hành vi đó không?" — <strong>Không.</strong> Cơ chế fail-fast chỉ là cố gắng phát hiện (best-effort), không phải lời bảo đảm; và ở trường hợp êm này phần tử cuối vẫn bị bỏ sót (danh sách <code>[a, b, c, d]</code> xoá "c" thì "d" chưa từng được duyệt), tức là mã sai mà không báo lỗi. Cách đúng là <code>Iterator.remove()</code> (bộ duyệt tự cập nhật <code>expectedModCount</code>) hoặc <code>removeIf</code>.</p>
<p>Điểm cộng khi trả lời: nêu đúng tên hàm và điều kiện (<code>cursor != size</code>), và dẫn được thí nghiệm hoặc dòng mã nguồn bạn đã kiểm trong lab này thay vì trả lời từ trí nhớ.</p>
<h3>💼 Ở công ty làm thế nào</h3>
<p>Trong review code (đọc và nhận xét code của đồng đội), nhận xét tốt thường kèm bằng chứng: "chỗ này có thể ném CME, xem <code>ArrayList.Itr.next</code>" tốt hơn "em nghĩ chỗ này lỗi". Nhiều đội ghi tên phiên bản JDK và đường dẫn nguồn vào mô tả pull request (PR, yêu cầu gộp code) khi sửa lỗi liên quan hành vi thư viện, để người đọc sau kiểm lại được. Bảng <code>kiem-chung.md</code> của bạn là bản thu nhỏ của thói quen đó.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo <code>KiemTinDon.java</code> bằng mã khởi đầu, chạy <code>java KiemTinDon.java</code> và đối chiếu output với khối output ở trên</li><li>Điền tin đồn số 2: thêm <code>Math.abs(Integer.MIN_VALUE)</code> và gọi <code>ketLuan(2, …)</code> với kết quả thí nghiệm</li><li>Điền tin đồn số 6 bằng biến (không dùng hằng số trực tiếp), rồi chạy lại</li><li>Mở Javadoc <code>Math.abs(int)</code> trên trang Java SE 21, chép nguyên một câu giải thích vào <code>kiem-chung.md</code> cùng tên mục bạn đã đọc</li></ol><p><strong>Đạt khi:</strong> output có dòng <code>#2 [SAI ] Math.abs(x) luon tra ve so khong am</code> với bằng chứng <code>Math.abs(-2147483648) = -2147483648</code>, và dòng <code>#6 [DUNG] …</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Tin đồn / khẳng định (claim)</span><span class="v">Một câu "ai cũng nói vậy" cần kiểm lại; muốn kiểm được thì phải viết thành câu có điều kiện và kết quả rõ ràng.</span></div><div class="kv"><span class="k">Phản ví dụ (counterexample)</span><span class="v">Một trường hợp làm khẳng định sai; chỉ cần một là đủ bác bỏ, trong khi nhiều ví dụ đúng vẫn chưa chứng minh được.</span></div><div class="kv"><span class="k">Khung nhìn (view)</span><span class="v">Đối tượng trỏ vào dữ liệu của đối tượng khác chứ không giữ bản sao riêng, như <code>Collections.unmodifiableList</code>.</span></div><div class="kv"><span class="k">Fail-fast (hỏng thì dừng ngay)</span><span class="v">Bộ duyệt cố gắng phát hiện việc danh sách bị sửa khi đang duyệt và ném <code>ConcurrentModificationException</code>; không phải lời bảo đảm tuyệt đối.</span></div><div class="kv"><span class="k">modCount (đếm lần sửa cấu trúc)</span><span class="v">Trường của <code>ArrayList</code> tăng mỗi lần thêm/xoá; bộ duyệt so nó với bản đã nhớ.</span></div><div class="kv"><span class="k">Biểu thức hằng (constant expression)</span><span class="v">Biểu thức mà <code>javac</code> tính ngay lúc biên dịch (JLS §15.29), kết quả nằm sẵn trong tệp class.</span></div><div class="kv"><span class="k">Tràn số (overflow)</span><span class="v">Kết quả vượt dải của kiểu; với <code>int</code> thì quay vòng chứ không báo lỗi.</span></div><div class="kv"><span class="k">Mốc dự án (milestone)</span><span class="v">Phần dự án xuyên suốt bạn nộp sau mỗi chương, có tiêu chí "Đạt khi" kiểm được.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Mỗi câu "ai cũng nói vậy" được phân xử bằng quy trình 5 bước: viết thành câu kiểm được, chọn tầng nguồn, thí nghiệm nhỏ, ghi phiên bản, kết luận có giới hạn.</li><li>JLS và Javadoc cho biết điều được đảm bảo; mã nguồn và thí nghiệm cho biết điều xảy ra trên bản JDK cụ thể — hai thứ khác nhau.</li><li>Một phản ví dụ đủ bác bỏ khẳng định; một lần chạy êm không chứng minh được gì (ví dụ xoá phần tử kế cuối trong for-each).</li><li>Không phải tin đồn nào cũng sai: tin 6 đúng, và kết luận phải theo bằng chứng.</li><li>Biểu thức hằng được <code>javac</code> tính sẵn, nên thí nghiệm phải dùng biến khi muốn đo hành vi lúc chạy.</li><li>Mốc dự án 0 là một kho nhỏ chạy được bằng <code>java V0.java</code> kèm bảng kiểm chứng đầu tiên.</li></ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Đặc tả ngôn ngữ Java SE 21 (JLS)</span><span class="lc-sub">Tra §4.2 (kiểu số), §15.18.2 (cộng số nguyên) và §15.29 (biểu thức hằng) khi cần "luật" chứ không phải lời đồn.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21</span><span class="lc-sub">Tra Math.abs, Collections.unmodifiableList, HashSet: câu nào là lời hứa của API.</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — học Java chính thức</span><span class="lc-sub">Hướng dẫn từng bước của Oracle, đọc thêm khi muốn ôn nền.</span></span>
</a>
</div><div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.2 · Chapter 0 lab + Project milestone 0</span>
<h2>Check six "Java rumours" with a 5-step method, then build the V0 of your project</h2>
<p class="lead">You receive six "everybody says so" claims and must judge each one with the specification, the Javadoc, the JDK source and a program that really runs. After the lab you own your first table of verified claims and a V0 that runs on JDK 21 for your end-of-course project topic.</p>
<h3>🎯 Scenario: a message in the internship group chat</h3>
<p>Picture this (a hypothetical but very common situation): you just started an OJT (on-the-job training, the internship) at an outsourcing company. Your mentor drops six sentences into the group chat and asks: "Which ones do you think are true?" Some are false, some are true, and you <strong>may not answer from memory</strong> — you must answer with evidence. A 3–4 year interview works the same way: the interviewer states something with great confidence and waits to see whether you check it or just nod.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">lesson 0.1 — Reading the JDK source, the JLS, the JVMS and JEPs</a>: the six source tiers (specification → Javadoc → JEP → source code → experiment → blog) and the 5-step method for checking a claim; that lesson checked three claims about <code>null</code> keys and <code>List.of</code>. This lab reuses the method, but the six claims below are NEW ones, and you do the work yourself instead of watching me.</p></div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">lesson 0.9 — The map and the toolbox</a>: running a single file with <code>java File.java</code> on JDK 21, and checking that <code>java -version</code> matches <code>javac -version</code>. Every command in this lab is that one.</p></div>
<h3>✅ Required (the Lab part)</h3>
<ol><li>Create <code>KiemTinDon.java</code> from the starter code below; it must run with <code>java KiemTinDon.java</code> on JDK 21 and print the JDK version line first</li><li>Fill in rumours 2 → 6; each needs <strong>one experiment</strong> that prints evidence and a <code>[DUNG]</code> (true) or <code>[SAI ]</code> (false) line printed by the program (never typed by hand)</li><li>For each rumour, write in <code>kiem-chung.md</code> the source tier you consulted (JLS / Javadoc / source code / experiment) and where (section, method, file name)</li><li>Rumour 3: explain with 3 lines of <code>ArrayList.Itr</code> why removing the <em>second-to-last</em> element in a for-each loop raises no error while removing other elements does</li><li>Rumour 4: show how to create a list that really cannot be modified and prove it with one output line</li></ol>
<h3>🧭 The routine you will repeat six times</h3>
<p>Every rumour goes down the same line. Do not jump to the experiment: consulting the source tells you <em>what is guaranteed</em>, while the experiment only shows what <em>happens on your machine</em>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Rewrite as a checkable sentence</span><span class="lz-d">A subject, a condition, a result. "HashSet is messy" cannot be checked; "iterates in insertion order" can.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick the source tier</span><span class="lz-d">Ask: is this a language rule (JLS), an API contract (Javadoc) or how this version happens to work (source code)?</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write a small experiment</span><span class="lz-d">One program, one question, evidence printed on screen.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record the version</span><span class="lz-d">The first output line carries the JDK number. "True on 21" may not be true on 8.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Conclude with limits</span><span class="lz-d">TRUE / FALSE + source + version; one counterexample is enough to refute, a passing example is not enough to prove.</span></div></div>
<h3>▶️ Starter code — really run</h3>
<p>The method <code>ketLuan</code> is your "minute taker": it prints one verdict line and one evidence line. Rumour 1 is done so you can see the pattern; the other five are in the <code>[CHUA]</code> (not yet checked) state.</p>
<pre><code class="language-java">import java.util.*;

/** Lab 0 starter: a "rumour checker" harness. Only rumour 1 is filled in — you fill in the other five. */
class KiemTinDon {
    /** tinDonDung = true if the experiment CONFIRMS the rumour; false if it REFUTES it. */
    static void ketLuan(int so, String tinDon, boolean tinDonDung, String bangChung) {
        System.out.println("#" + so + " " + (tinDonDung ? "[DUNG]" : "[SAI ]") + " " + tinDon);
        System.out.println("     bang chung: " + bangChung);
    }

    static void chuaKiem(int so, String tinDon) {
        System.out.println("#" + so + " [CHUA] " + tinDon);
    }

    public static void main(String[] args) {
        System.out.println("JDK: " + Runtime.version() + " | " + System.getProperty("java.vm.name"));

        // Rumour 1 — JLS tier + experiment
        double a = 0.1, b = 0.2, c = 0.3;
        double tong = a + b;
        ketLuan(1, "0.1 + 0.2 == 0.3 cho ra true", tong == c, "0.1 + 0.2 = " + tong);

        chuaKiem(2, "Math.abs(x) luon tra ve so khong am");
        chuaKiem(3, "ConcurrentModificationException chi xay ra khi co nhieu luong");
        chuaKiem(4, "Collections.unmodifiableList(ds) tra ve danh sach bat bien");
        chuaKiem(5, "HashSet duyet theo dung thu tu da them vao");
        chuaKiem(6, "Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am");
    }
}</code></pre>
<div class="out">JDK: 21.0.9 | OpenJDK 64-Bit Server VM
#1 [SAI ] 0.1 + 0.2 == 0.3 cho ra true
     bang chung: 0.1 + 0.2 = 0.30000000000000004
#2 [CHUA] Math.abs(x) luon tra ve so khong am
#3 [CHUA] ConcurrentModificationException chi xay ra khi co nhieu luong
#4 [CHUA] Collections.unmodifiableList(ds) tra ve danh sach bat bien
#5 [CHUA] HashSet duyet theo dung thu tu da them vao
#6 [CHUA] Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am</div>
<p class="note-ct">Every output in this lesson was produced by really running <code>java KiemTinDon.java</code> on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — your JDK vendor name will differ, but the <code>[SAI ]</code>/<code>[DUNG]</code> lines and the evidence must match. The output is deliberately written without accents so it does not depend on the terminal encoding (older Windows terminals often break accented letters).</p>
<p><strong>Read line 1:</strong> <code>0.1 + 0.2</code> gives <code>0.30000000000000004</code>. The reason is in JLS §4.2.3: <code>double</code> is a binary number (the IEEE 754 standard), and 0.1 and 0.2 cannot be represented exactly in finite binary — just as 1/3 cannot be written exactly as a finite decimal. That is why comparing two floating-point numbers with <code>==</code> is a trap, and money uses <code>BigDecimal</code> (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> goes deeper).</p>
<h3>📋 Six rumours and where to look first</h3>
<table><thead><tr><th>#</th><th>Rumour (the sentence you must judge)</th><th>Source tier to consult first</th><th>Where</th></tr></thead><tbody><tr><td>1</td><td><code>0.1 + 0.2 == 0.3</code> evaluates to <code>true</code></td><td>JLS</td><td>§4.2.3 (floating-point types)</td></tr><tr><td>2</td><td><code>Math.abs(x)</code> always returns a non-negative number</td><td>Javadoc</td><td>method <code>Math.abs(int)</code>: the paragraph about <code>Integer.MIN_VALUE</code></td></tr><tr><td>3</td><td><code>ConcurrentModificationException</code> only happens with several threads</td><td>Source code</td><td><code>ArrayList.java</code>: class <code>Itr</code>, methods <code>hasNext</code>, <code>next</code>, <code>checkForComodification</code></td></tr><tr><td>4</td><td><code>Collections.unmodifiableList(list)</code> returns an immutable list</td><td>Javadoc</td><td><code>Collections.unmodifiableList</code>: the word "view"; compare with <code>List.copyOf</code></td></tr><tr><td>5</td><td><code>HashSet</code> iterates in the order the elements were added</td><td>Javadoc</td><td>class description of <code>HashSet</code>: the sentence on iteration order</td></tr><tr><td>6</td><td><code>Integer.MAX_VALUE + 1</code> raises no error and wraps around to a negative number</td><td>JLS</td><td>§4.2.2 and §15.18.2 (integer addition, overflow)</td></tr></tbody></table>
<h3>💡 Hints — open one layer at a time</h3>
<p>Try on your own first. Read hint 1 only when stuck, then 2, then 3.</p>
<p><strong>Hint 1 — direction.</strong> Each rumour needs an experiment that <em>can fail</em>: if the rumour is true the program prints one thing, if false another. Rumours 3 and 5 require you to look at <em>what you iterate out</em>, not only at "was there an error". Rumour 4: ask "who else still holds a handle to the original list?".</p>
<p><strong>Hint 2 — tools.</strong> Rumour 2: try <code>Math.abs(Integer.MIN_VALUE)</code> and then the "report overflow" sibling that the <code>Math</code> Javadoc offers. Rumour 3: a for-each over an <code>ArrayList</code> is an <code>Iterator</code> underneath; try removing an element at the start, the middle and the second-to-last position. Rumour 4: after creating the view, add an element to the original list and print the view. Rumour 5: add six strings and print the set; compare with <code>LinkedHashSet</code>.</p>
<p><strong>Hint 3 — close to the solution.</strong> Rumour 3 needs three experiments: remove "b" from <code>[a,b,c,d]</code> with <code>ds.remove</code> in a for-each; remove "c" the same way; remove "b" with <code>it.remove()</code>. To explain the results, draw <code>cursor</code> and <code>size</code> after every step (diagram right below). Rumour 6: a line <code>int lon = Integer.MAX_VALUE;</code> and then compare <code>lon + 1 == Integer.MIN_VALUE</code> — use a variable, not a constant written inline, for the reason in the "Inside the JDK" section at the end.</p>
<h3>🔍 Inside the JDK: why rumour 3 "fails sometimes and sometimes not"</h3>
<p>The loop <code>for (String s : ds)</code> is rewritten by the compiler into an <code>Iterator</code> obtained from <code>ds.iterator()</code>. For <code>ArrayList</code> that is the class <code>Itr</code>. <code>Itr</code> is a <strong>non-static nested class</strong> (an inner class: a class declared inside another class) of <code>ArrayList</code>, so each iterator is tied to exactly one list and can use that enclosing list's <code>size</code>, <code>modCount</code> and <code>elementData</code> array directly without having them passed in — which is why the excerpt below uses <code>size</code> and <code>modCount</code> without declaring them. The iterator remembers <code>expectedModCount</code> (how many structural modifications the list had when the iterator was created), and every call to <code>next()</code> compares it with the list's current <code>modCount</code>. The excerpt below is copied from <code>ArrayList.java</code> of JDK 21.0.9 (source code — it is not run on its own):</p>
<pre><code class="language-java">// ArrayList.java (JDK 21.0.9), inner class ArrayList.Itr
public boolean hasNext() {
    return cursor != size;
}

public E next() {
    checkForComodification();
    int i = cursor;
    if (i &gt;= size)
        throw new NoSuchElementException();
    // ... (a few lines omitted) ...
    cursor = i + 1;
    return (E) elementData[lastRet = i];
}

final void checkForComodification() {
    if (modCount != expectedModCount)
        throw new ConcurrentModificationException();
}</code></pre>
<p>The key point: <strong>only <code>next()</code> calls <code>checkForComodification</code></strong>, while <code>hasNext()</code> only compares <code>cursor != size</code>. There is no thread here at all — what changed is the list itself, modified by your own loop. Follow two cases on the list <code>[a, b, c, d]</code> (size 4):</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Remove "b" while on "b"</div><div class="lz-nsub">next() returns "b" → cursor = 2. <code>ds.remove("b")</code> makes size = 3 and bumps modCount. <code>hasNext()</code>: 2 != 3 → true. <code>next()</code> → checkForComodification sees modCount differs from expectedModCount → throws CME.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Remove "c" while on "c"</div><div class="lz-nsub">next() returns "c" → cursor = 3. <code>ds.remove("c")</code> makes size = 3. <code>hasNext()</code>: 3 != 3 → <strong>false</strong>. The loop ends quietly and the element "d" was never visited.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Remove with <code>it.remove()</code></div><div class="lz-nsub">The iterator removes the element itself, then sets <code>expectedModCount = modCount</code> and moves <code>cursor</code> back; both sides always agree so there is no error and no skipped element.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it ran once without error, so the code is right".</strong> Case 2 is wrong code that still runs quietly: the list loses exactly one element and "d" is skipped. If you tried removing precisely the second-to-last element and concluded "removing inside for-each works", you learned the wrong thing. One counterexample (remove "b" → error) is enough to refute; to remove while iterating use <code>Iterator.remove()</code> or <code>removeIf</code>. CME is a "best effort" mechanism (fail-fast: stop at once when broken, but not an absolute guarantee); lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1</a> dissects it.</p></div>
<h3>📝 Scoring rubric — 10 points in total</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Met when</th></tr></thead><tbody><tr><td>All six rumours, verdict printed by the program</td><td>2</td><td>6 lines <code>#n [DUNG]/[SAI ]</code>, each with an "bang chung" (evidence) line right below</td></tr><tr><td>Source recorded for every rumour</td><td>2</td><td>kiem-chung.md names the tier + JLS section / Javadoc method / file and function</td></tr><tr><td>JDK version recorded</td><td>1</td><td>the output has a <code>JDK: 21…</code> line; verdicts say "true on which version"</td></tr><tr><td>Rumour 3 explained from the source</td><td>2</td><td>says <code>hasNext</code> only compares <code>cursor != size</code> and why removing the second-to-last element raises nothing</td></tr><tr><td>Rumour 4: view versus copy</td><td>1</td><td>an experiment shows the view following the original list, and the fix (<code>List.copyOf</code>)</td></tr><tr><td>No "every rumour is false" bias</td><td>1</td><td>rumour 6 is judged TRUE with evidence, not refuted just because it "sounds odd"</td></tr><tr><td>kiem-chung.md presentation</td><td>1</td><td>all columns filled; each row can be re-checked by a reader</td></tr></tbody></table>
<h3>🚀 Stretch challenges</h3>
<ul><li>Add rumour 7 chosen by you (from a blog, the class chat, or something you heard in a lecture) and check it in all 5 steps. If you cannot check it within 15 minutes, write "not yet checked" — honesty beats guessing.</li><li>If you still keep JDK 8 for the PRO192 exam, rerun the six rumours there (use <code>javac</code> + <code>java</code> instead of <code>java File.java</code>, because single-file launch exists only since JDK 11) and note which rumours change. <strong>The solution above is written for JDK 21 and will fail to compile on JDK 8</strong>; you must change four things: <code>Runtime.version()</code> (JDK 9) → <code>System.getProperty("java.version")</code>; <code>List.of(...)</code> (JDK 9) → <code>Arrays.asList(...)</code>, wrapped as <code>new ArrayList&lt;&gt;(Arrays.asList(...))</code> where the list must be modified; <code>List.copyOf(goc)</code> (JDK 10) → <code>new ArrayList&lt;&gt;(goc)</code> as the copy; <code>Math.absExact</code> (JDK 15) → drop the <code>try/catch</code> of rumour 2 entirely and keep only <code>Math.abs</code>. If you would rather not edit, rerun on JDK 17 instead, where all four are available as written. The authoring machine has only JDK 21, so there is no JDK 8 result for me to paste here.</li><li>Find <code>removeIf</code> in <code>ArrayList.java</code> and read whether it calls <code>checkForComodification</code>; then write an experiment that checks what you read.</li></ul>
<h3>✅ Reference solution (read only after you finish)</h3>
<p>The complete program for all six rumours. Read the "bang chung" (evidence) lines like minutes of a meeting: each one answers a specific question.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lab 0 solution: six rumours, one experiment each. */
class KiemTinDonDayDu {
    static void ketLuan(int so, String tinDon, boolean tinDonDung, String bangChung) {
        System.out.println("#" + so + " " + (tinDonDung ? "[DUNG]" : "[SAI ]") + " " + tinDon);
        System.out.println("     bang chung: " + bangChung);
    }

    public static void main(String[] args) {
        System.out.println("JDK: " + Runtime.version() + " | " + System.getProperty("java.vm.name"));

        // 1 — JLS 4.2.3: double is an approximate binary number
        double a = 0.1, b = 0.2, c = 0.3; // variables, so the addition runs on the JVM and javac does not pre-compute it
        double tong = a + b;
        ketLuan(1, "0.1 + 0.2 == 0.3 cho ra true", tong == c,
                "0.1 + 0.2 = " + tong + "; BigDecimal(&#92;"0.1&#92;")+BigDecimal(&#92;"0.2&#92;") compareTo 0.3 = "
                + new BigDecimal("0.1").add(new BigDecimal("0.2")).compareTo(new BigDecimal("0.3")));

        // 2 — Javadoc of Math.abs: for the most negative value of the type, the result stays negative
        int min = Integer.MIN_VALUE;
        ketLuan(2, "Math.abs(x) luon tra ve so khong am", Math.abs(min) &gt;= 0,
                "Math.abs(" + min + ") = " + Math.abs(min));
        try {
            Math.absExact(min);
        } catch (ArithmeticException e) {
            System.out.println("     Math.absExact(" + min + ") nem ArithmeticException: " + e.getMessage());
        }

        // 3 — source of ArrayList.Itr: compares modCount, NOT related to the number of threads
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        String ketQua;
        try {
            for (String s : ds) if (s.equals("b")) ds.remove(s);
            ketQua = "khong loi";
        } catch (ConcurrentModificationException e) {
            ketQua = "ConcurrentModificationException (1 luong duy nhat, luong " + Thread.currentThread().getName() + ")";
        }
        ketLuan(3, "ConcurrentModificationException chi xay ra khi co nhieu luong", false, ketQua);
        List&lt;String&gt; ds2 = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        for (String s : ds2) if (s.equals("c")) ds2.remove(s);
        System.out.println("     xoa &#92;"c&#92;" (phan tu ke cuoi) trong for-each: khong loi, ds con " + ds2);
        List&lt;String&gt; ds3 = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        for (Iterator&lt;String&gt; it = ds3.iterator(); it.hasNext();) if (it.next().equals("b")) it.remove();
        System.out.println("     xoa &#92;"b&#92;" bang Iterator.remove(): ds con " + ds3);

        // 4 — Javadoc: unmodifiableList is a "view", not a copy
        List&lt;String&gt; goc = new ArrayList&lt;&gt;(List.of("x", "y"));
        List&lt;String&gt; khongSua = Collections.unmodifiableList(goc);
        goc.add("z");
        boolean batBien = khongSua.size() == 2;
        ketLuan(4, "Collections.unmodifiableList(ds) tra ve danh sach bat bien", batBien,
                "sau goc.add(&#92;"z&#92;"), khungNhin = " + khongSua);
        List&lt;String&gt; banSao = List.copyOf(goc);
        goc.add("t");
        System.out.println("     List.copyOf(goc) giu nguyen " + banSao + " khi goc doi thanh " + goc);

        // 5 — Javadoc of HashSet: no ordering guarantee
        List&lt;String&gt; them = List.of("Cam", "Tao", "Nho", "Le", "Xoai", "Oi");
        Set&lt;String&gt; tap = new HashSet&lt;&gt;(them);
        ketLuan(5, "HashSet duyet theo dung thu tu da them vao", new ArrayList&lt;&gt;(tap).equals(them),
                "them " + them + " -&gt; duyet " + tap);
        Set&lt;String&gt; giuThuTu = new LinkedHashSet&lt;&gt;(them);
        System.out.println("     LinkedHashSet duyet " + giuThuTu);

        // 6 — JLS 15.18.2: integer addition does NOT report overflow, the result wraps around
        int lon = Integer.MAX_VALUE;
        ketLuan(6, "Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am", lon + 1 == Integer.MIN_VALUE,
                lon + " + 1 = " + (lon + 1));
    }
}</code></pre>
<div class="out">JDK: 21.0.9 | OpenJDK 64-Bit Server VM
#1 [SAI ] 0.1 + 0.2 == 0.3 cho ra true
     bang chung: 0.1 + 0.2 = 0.30000000000000004; BigDecimal("0.1")+BigDecimal("0.2") compareTo 0.3 = 0
#2 [SAI ] Math.abs(x) luon tra ve so khong am
     bang chung: Math.abs(-2147483648) = -2147483648
     Math.absExact(-2147483648) nem ArithmeticException: Overflow to represent absolute value of Integer.MIN_VALUE
#3 [SAI ] ConcurrentModificationException chi xay ra khi co nhieu luong
     bang chung: ConcurrentModificationException (1 luong duy nhat, luong main)
     xoa "c" (phan tu ke cuoi) trong for-each: khong loi, ds con [a, b, d]
     xoa "b" bang Iterator.remove(): ds con [a, c, d]
#4 [SAI ] Collections.unmodifiableList(ds) tra ve danh sach bat bien
     bang chung: sau goc.add("z"), khungNhin = [x, y, z]
     List.copyOf(goc) giu nguyen [x, y, z] khi goc doi thanh [x, y, z, t]
#5 [SAI ] HashSet duyet theo dung thu tu da them vao
     bang chung: them [Cam, Tao, Nho, Le, Xoai, Oi] -&gt; duyet [Tao, Nho, Xoai, Le, Oi, Cam]
     LinkedHashSet duyet [Cam, Tao, Nho, Le, Xoai, Oi]
#6 [DUNG] Integer.MAX_VALUE + 1 khong bao loi ma quay vong thanh so am
     bang chung: 2147483647 + 1 = -2147483648</div>
<ul><li><strong>Rumour 1 FALSE.</strong> <code>double</code> is approximate binary (JLS §4.2.3); a <code>BigDecimal</code> built from strings can be compared with <code>compareTo</code> (result 0). Note that <code>BigDecimal.equals</code> also looks at the number of decimal digits — use <code>compareTo</code> to compare values.</li><li><strong>Rumour 2 FALSE.</strong> The Javadoc of <code>Math.abs</code> says it itself: for <code>Integer.MIN_VALUE</code> the result stays negative because <code>+2147483648</code> does not fit in an <code>int</code>. On JDK 21 (<code>Math.absExact</code> exists since JDK 15) you can run the variant that throws <code>ArithmeticException</code> instead of silently returning a wrong number.</li><li><strong>Rumour 3 FALSE.</strong> CME happens with a single thread (<code>main</code>). The two extra cases show it depends on the <em>position</em> of the removed element, because <code>hasNext</code> does not check <code>modCount</code>.</li><li><strong>Rumour 4 FALSE.</strong> <code>unmodifiableList</code> only blocks modification <em>through that handle</em>; whoever holds the original list can still change it and the view follows. <code>List.copyOf</code> takes a copy so it does not change.</li><li><strong>Rumour 5 FALSE</strong> (for this data, one run on JDK 21.0.9). The <code>HashSet</code> Javadoc promises no order; the order you see is a consequence of the hash codes and the table size and may change between JDK versions. To keep insertion order use <code>LinkedHashSet</code>.</li><li><strong>Rumour 6 TRUE.</strong> JLS §4.2.2: integer operators report no overflow; the result is the low-order bits (two's-complement addition), so <code>MAX_VALUE + 1</code> becomes <code>MIN_VALUE</code>.</li></ul>
<h3>🧬 Inside the JDK: the compiler already "answered" for you</h3>
<p>Why did I tell you to write <code>int lon = Integer.MAX_VALUE;</code> instead of <code>Integer.MAX_VALUE + 1</code> in the experiment? Because when both operands are constants, <code>javac</code> computes the result at compile time (JLS §15.29, constant expressions) and the running program only holds the final constant — your experiment would then measure the compiler, not the virtual machine. See it yourself with <code>javap</code> (the bytecode printer from lesson 0.1; lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a> teaches how to read it properly):</p>
<pre><code class="language-java">class Gop {
    static int vong(int x) { return x + 1; }
    public static void main(String[] args) {
        double a = 0.1 + 0.2;                  // two constants: javac computes it at compile time
        boolean b = (0.1 + 0.2 == 0.3);        // even the comparison is a constant
        int c = Integer.MAX_VALUE + 1;         // overflowing constant: javac computes it too
        int d = vong(Integer.MAX_VALUE);       // overflow at run time: the iadd instruction lives in vong()
        System.out.println(a + " " + b + " " + c + " " + d);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 04-Gop.java
javap -c -p -cp build Gop
java -cp build Gop</code></pre>
<div class="out">Compiled from "04-Gop.java"
class Gop {
  Gop();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return

  static int vong(int);
    Code:
       0: iload_0
       1: iconst_1
       2: iadd
       3: ireturn

  public static void main(java.lang.String[]);
    Code:
       0: ldc2_w        #7                  // double 0.30000000000000004d
       3: dstore_1
       4: iconst_0
       5: istore_3
       6: ldc           #11                 // int -2147483648
       8: istore        4
      10: ldc           #12                 // int 2147483647
      12: invokestatic  #13                 // Method vong:(I)I
      15: istore        5
      17: getstatic     #19                 // Field java/lang/System.out:Ljava/io/PrintStream;
      20: dload_1
      21: iload_3
      22: iload         4
      24: iload         5
      26: invokedynamic #25,  0             // InvokeDynamic #0:makeConcatWithConstants:(DZII)Ljava/lang/String;
      31: invokevirtual #29                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      34: return
}</div>
<div class="out">0.30000000000000004 false -2147483648 -2147483648</div>
<p>Read <code>main</code>: <code>ldc2_w … double 0.30000000000000004d</code> — the sum <code>0.1 + 0.2</code> is already stored in the class file; <code>iconst_0</code> is the <code>false</code> of the comparison; <code>ldc int -2147483648</code> is <code>MAX_VALUE + 1</code>, already computed. Only <code>vong(int)</code> contains a real <code>iadd</code> instruction, executed at run time, and it wraps to <code>-2147483648</code> too. The printed results are identical, but "who computed it" differs — when you write benchmarks in chapter 12 you will meet exactly this trap again.</p>
<div class="callout ok"><p><strong>Compared with Node.js:</strong> JavaScript has a single numeric type (<code>number</code>, a binary double), so <code>0.1 + 0.2 === 0.3</code> is also <code>false</code> in Node — the same IEEE 754 standard. The difference in Java is the 32-bit <code>int</code> that wraps around on overflow (rumour 6), which JavaScript's <code>number</code> does not have.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "one result is enough proof".</strong> The <code>HashSet</code> iteration order in rumour 5 is one run on one JDK version; it looks "random" but is really decided by the hash codes, and the Javadoc makes no promise. An experiment can only <em>refute</em> a promise (seeing an order different from insertion order is enough); it cannot <em>confirm</em> a promise the Javadoc never made. Rule: "true today on my machine" ≠ "guaranteed".</p></div>
<h3>🛠 Project milestone 0 — lay the ground for CTCache and the other topics</h3>
<p>This part applies to the topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson 0.8</a>. Chapter 0 has no heavy technical milestone: the goal is to <strong>own a project repository that runs</strong>, so every later chapter just adds one layer to it. The table below says what V0 means for each topic; a self-chosen topic follows the same three requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Milestone 14 · defence</span><span class="lz-v">answer a committee about your own project</span></div><div class="lz-layer"><span class="lz-k">Milestones 8–13</span><span class="lz-v">concurrency, TTL, design patterns, measuring and diagnosing, telling the project story</span></div><div class="lz-layer"><span class="lz-k">Milestones 1–7</span><span class="lz-v">memory, immutable types, hash table, annotations, TCP, streams, modules</span></div><div class="lz-layer"><span class="lz-k">Milestone 0 · now</span><span class="lz-v">project repo + a V0 that runs + your first table of verified claims</span></div></div>
<h4>✅ Required</h4>
<ol><li>A project folder with the structure below; <code>README.md</code> holds the topic (3 lines), the JDK version line you ran, and the output of V0</li><li><code>V0.java</code> runs with <code>java V0.java</code> on JDK 21: at least 4 commands, and <strong>a wrong command or a missing argument must return an <code>ERR …</code> line</strong> instead of letting an exception escape</li><li><code>docs/kiem-chung.md</code>: at least 3 claims about your own topic (for example "<code>putIfAbsent</code> does not overwrite an existing key") checked in the 5 steps of the lab</li></ol>
<pre><code class="language-text">ctcache/                 (or your topic's name)
  README.md              topic, 3-line description, output of V0, the JDK version line
  V0.java                runs with: java V0.java
  docs/
    kiem-chung.md        table of verified claims (template below)</code></pre>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a <code>HELP</code> command that prints the command list, and one README line about something you <em>do not yet know</em> about V0 (for example "how many bytes does one entry occupy?") for chapter 1 to answer.</li></ul>
<h4>🧭 What V0 means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Your V0</th><th>Question saved for a later chapter</th></tr></thead><tbody><tr><td>CTCache (original)</td><td>The V0 from lesson 0.8, plus a <code>HELP</code> command and a check for missing arguments</td><td>How many bytes does one <code>SET</code> entry take? (topic: memory and object layout)</td></tr><tr><td>Durable job queue</td><td>Commands <code>PUSH</code>, <code>POP</code>, <code>SIZE</code> in memory; <code>POP</code> on an empty queue returns <code>ERR</code></td><td>Which jobs are lost if the program crashes midway? (topic: durable storage on disk)</td></tr><tr><td>Rate limiter</td><td>Command <code>ALLOW &lt;key&gt;</code> returns <code>YES</code>/<code>NO</code> against a fixed threshold, using a simple counter</td><td>If two threads call at the same time, can the count be wrong? (topic: concurrency)</td></tr><tr><td>Chat server</td><td>Commands <code>JOIN</code>, <code>SAY</code>, <code>WHO</code> on one in-memory "room" (no network yet)</td><td>Does one slow client slow the whole room? (topic: I/O and networking)</td></tr><tr><td>Log analysis tool</td><td>Read a small log file with <code>Files.readAllLines</code>, count lines per status code</td><td>Does a 1 GB log file fit in memory? (topic: memory and file reading)</td></tr><tr><td>Your own topic</td><td>A small command-line program with ≥ 4 commands that knows how to return <code>ERR</code></td><td>Write 1 question you want this course to answer</td></tr></tbody></table>
<p>The last column is for <strong>orientation only</strong>: those topics (memory, concurrency, I/O…) are taught in later chapters, so you do not need to understand the question yet — just write it in the README and come back to answer it later.</p>
<h4>▶️ Minimal working example — sample topic "Dorm locker loan book"</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. The code really ran on JDK 21.0.9 (macOS arm64, 10 cores) with <code>java TuKhoaV0.java</code>; the output is pasted unchanged, including the intentional error lines.</p>
<pre><code class="language-java">import java.util.*;

/** Project milestone 0 — SAMPLE topic "Dorm locker loan book" (deliberately not in the suggested list). No network, no threads yet. */
class TuKhoaV0 {
    private final Map&lt;String, String&gt; muon = new HashMap&lt;&gt;();   // locker number -&gt; student id

    String chay(String dong) {
        String[] p = dong.trim().split("&#92;&#92;s+");
        switch (p[0].toUpperCase()) {
            case "MUON":
                if (p.length != 3) return "ERR cu phap: MUON &lt;so-tu&gt; &lt;ma-sv&gt;";
                return muon.putIfAbsent(p[1], p[2]) == null ? "OK" : "ERR tu " + p[1] + " dang co nguoi muon";
            case "AI":
                if (p.length != 2) return "ERR cu phap: AI &lt;so-tu&gt;";
                return muon.getOrDefault(p[1], "(trong)");
            case "TRA":
                if (p.length != 2) return "ERR cu phap: TRA &lt;so-tu&gt;";
                return muon.remove(p[1]) == null ? "0" : "1";
            case "DEM":
                return String.valueOf(muon.size());
            default:
                return "ERR lenh la: " + p[0];
        }
    }

    public static void main(String[] args) {
        System.out.println("Chay tren JDK " + Runtime.version().feature() + " (" + System.getProperty("java.vm.name") + ")");
        TuKhoaV0 s = new TuKhoaV0();
        for (String l : List.of("MUON A101 SE180001", "MUON A101 SE180002", "AI A101", "AI B202",
                "MUON B202", "DEM", "TRA A101", "TRA A101", "DEM", "XOA A101")) {
            System.out.println("&gt; " + l);
            System.out.println(s.chay(l));
        }
    }
}</code></pre>
<div class="out">Chay tren JDK 21 (OpenJDK 64-Bit Server VM)
&gt; MUON A101 SE180001
OK
&gt; MUON A101 SE180002
ERR tu A101 dang co nguoi muon
&gt; AI A101
SE180001
&gt; AI B202
(trong)
&gt; MUON B202
ERR cu phap: MUON &lt;so-tu&gt; &lt;ma-sv&gt;
&gt; DEM
1
&gt; TRA A101
1
&gt; TRA A101
0
&gt; DEM
0
&gt; XOA A101
ERR lenh la: XOA</div>
<p>Both <code>ERR</code> kinds are intentional: <code>putIfAbsent</code> returns the old value, so V0 knows the locker is already borrowed (one operation instead of "check, then write"); and the command with a missing argument returns <code>ERR cu phap</code> instead of letting <code>ArrayIndexOutOfBoundsException</code> bring the program down. These two details are exactly what chapters 5 and 8 will come back to and do correctly at the network and multi-thread level.</p>
<p>A sample row of <code>docs/kiem-chung.md</code> (this is Markdown — reference content, not run output):</p>
<pre><code class="language-text">| # | Claim (who said it) | Tier (JLS / Javadoc / source / experiment) | Where to look | Experiment result | Verdict (true/false, which JDK) |
|---|---------------------|--------------------------------------------|---------------|-------------------|----------------------------------|
| 1 | "putIfAbsent does not overwrite an existing key" | Javadoc | Map.putIfAbsent | second MUON A101 -&gt; ERR | TRUE, JDK 21.0.9 |</code></pre>
<h4>🎯 Done when</h4>
<div class="callout ok"><ul><li><code>java V0.java</code> runs on JDK 21 and prints the version line + at least 4 commands, one of which gives an <code>ERR</code> line</li><li>The README pastes the output exactly as it came out (no edited words)</li><li><code>docs/kiem-chung.md</code> has ≥ 3 rows, each with a source tier, where you looked, the result and the JDK version</li></ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>a screenshot of the terminal running V0</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done. <strong>Register your end-of-course project topic</strong> if you have not yet — you can still change it in chapter 3.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — building V0 too big.</strong> Students often start with "just to be safe" and add networking, threads, configuration and libraries before knowing where things break. V0 only has to run from one file and come with one table of verified claims; each later chapter adds exactly one layer of work, and you will have measurements (real output) to compare before and after.</p></div>
<h3>🎤 What the interviewer will ask</h3>
<p><strong>Question:</strong> "Why does removing the second-to-last element inside a for-each loop over an <code>ArrayList</code> not throw <code>ConcurrentModificationException</code>?"</p>
<p><strong>Model answer:</strong> The for-each loop is the <code>ArrayList</code> <code>Iterator</code> (class <code>Itr</code>). <code>hasNext()</code> only compares <code>cursor != size</code> and does <em>not</em> check <code>modCount</code>; only <code>next()</code> calls <code>checkForComodification</code>. When the second-to-last element is removed, <code>size</code> drops by 1 and now equals <code>cursor</code>, so <code>hasNext()</code> returns <code>false</code>, the loop stops and <code>next()</code> is never called again — nobody compares <code>modCount</code>.</p>
<p><strong>Follow-up:</strong> "So should you rely on that behaviour?" — <strong>No.</strong> Fail-fast is only a best-effort detection, not a guarantee; and in this quiet case the last element is still skipped (in <code>[a, b, c, d]</code> removing "c" means "d" is never visited), so the code is wrong without any error. The right tools are <code>Iterator.remove()</code> (the iterator updates <code>expectedModCount</code> itself) or <code>removeIf</code>.</p>
<p>What earns extra credit: naming the exact method and condition (<code>cursor != size</code>), and citing the experiment or source line you checked in this lab instead of answering from memory.</p>
<h3>💼 How it works at a company</h3>
<p>In code review (reading and commenting on a teammate's code), a good comment carries evidence: "this may throw CME, see <code>ArrayList.Itr.next</code>" beats "I think this is wrong". Many teams put the JDK version and the source path in the pull request (PR, a request to merge code) description when fixing a bug tied to library behaviour, so later readers can re-check it. Your <code>kiem-chung.md</code> table is a miniature of that habit.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Create <code>KiemTinDon.java</code> from the starter code, run <code>java KiemTinDon.java</code> and compare your output with the output block above</li><li>Fill in rumour 2: add <code>Math.abs(Integer.MIN_VALUE)</code> and call <code>ketLuan(2, …)</code> with the experiment result</li><li>Fill in rumour 6 with a variable (not an inline constant), then run again</li><li>Open the Javadoc of <code>Math.abs(int)</code> on the Java SE 21 page and copy one explaining sentence verbatim into <code>kiem-chung.md</code> together with the section name you read</li></ol><p><strong>Done when:</strong> the output has the line <code>#2 [SAI ] Math.abs(x) luon tra ve so khong am</code> with the evidence <code>Math.abs(-2147483648) = -2147483648</code>, and a line <code>#6 [DUNG] …</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Rumour / claim</span><span class="v">An "everybody says so" sentence that needs re-checking; to be checkable it must be written with a clear condition and result.</span></div><div class="kv"><span class="k">Counterexample</span><span class="v">One case that makes a claim false; a single one is enough to refute, while many passing examples still do not prove it.</span></div><div class="kv"><span class="k">View</span><span class="v">An object that points at another object's data instead of keeping its own copy, like <code>Collections.unmodifiableList</code>.</span></div><div class="kv"><span class="k">Fail-fast</span><span class="v">The iterator tries to detect that the list was modified during iteration and throws <code>ConcurrentModificationException</code>; not an absolute guarantee.</span></div><div class="kv"><span class="k">modCount (modification counter)</span><span class="v">A field of <code>ArrayList</code> that rises on every add/remove; the iterator compares it with the value it remembered.</span></div><div class="kv"><span class="k">Constant expression</span><span class="v">An expression <code>javac</code> evaluates at compile time (JLS §15.29); the result is already in the class file.</span></div><div class="kv"><span class="k">Overflow</span><span class="v">A result outside the range of the type; for <code>int</code> it wraps around instead of reporting an error.</span></div><div class="kv"><span class="k">Milestone</span><span class="v">The part of the running project you hand in after each chapter, with a checkable "Done when".</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Every "everybody says so" sentence is judged with the 5-step method: write it as a checkable claim, pick the source tier, run a small experiment, record the version, conclude with limits.</li><li>The JLS and the Javadoc tell what is guaranteed; the source code and an experiment tell what happens on one specific JDK version — two different things.</li><li>One counterexample refutes a claim; one quiet run proves nothing (for example removing the second-to-last element in a for-each).</li><li>Not every rumour is false: rumour 6 is true, and the verdict must follow the evidence.</li><li>Constant expressions are computed by <code>javac</code>, so an experiment must use variables when it wants to measure run-time behaviour.</li><li>Project milestone 0 is a small repository that runs with <code>java V0.java</code> plus your first table of verified claims.</li></ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The Java Language Specification, SE 21 (JLS)</span><span class="lc-sub">Look up §4.2 (numeric types), §15.18.2 (integer addition) and §15.29 (constant expressions) when you need the "rule", not a rumour.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc of Java SE 21</span><span class="lc-sub">Look up Math.abs, Collections.unmodifiableList, HashSet: which sentence is the API's promise.</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — the official Java learning site</span><span class="lc-sub">Step-by-step guides from Oracle; read more when you want to refresh the basics.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz|||0.3 — Kiểm tra Chương 0",
      slug: "jvc-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về phiên bản tệp class, chạy tệp đơn, công cụ chẩn đoán JDK, đọc mã nguồn HashMap bằng reflection và các tin đồn Java ở lab chương 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.3 · Quiz</span>
<h2>Eight questions: can you check a Java claim yourself instead of trusting it?</h2>
<p class="lead">Chapter 0 taught one habit: look it up, run it, then believe it. These eight situation questions follow the lesson order (0.8, 0.9, 0.1, 0.2). Read the code or log, pick an answer, then compare with the explanation — every explanation points to a real output in the course folder.</p>
<h3>Self-check before you start</h3>
<ul><li>I can explain why a class file built by javac 21 may fail on a JDK 17 server, and the flag that fixes it (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson 0.8</a>).</li><li>I can run a single file with java File.java and know that only the first class in the file is searched for main (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">lesson 0.9</a>).</li><li>I can pick the JDK tool that shows live threads of a running service without restarting it.</li><li>I can read a constant in the JDK source, find where it is used, and test the behaviour with reflection plus --add-opens (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">lesson 0.1</a>).</li><li>I can turn a rumour into one short experiment and say which JDK it holds for (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a>).</li></ul>
<p>Time limit 12 minutes, 8 questions, 1 point each. If you score 6 or less, reopen the lesson named in the explanation of every question you missed — then re-run the program named there and compare the output line by line.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: Collections.unmodifiableList is not immutable.</strong> It only wraps the original list in a read-only view, so whoever still holds the original can change what you see. For a real immutable copy use List.copyOf (JDK 10+). Run the program below and see the sizes 3 and 2 with your own eyes.</p></div>
<p>The program that checks questions 2, 7 and 8 (save it as KiemBaCau.java, run java KiemBaCau.java; output copied from a real run on the author machine — JDK 21.0.9, macOS arm64, 10 cores):</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

class KiemBaCau {
    public static void main(String[] args) {
        // Cau 2: BigDecimal 2.0 va 2.00 trong HashSet / TreeSet
        BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
        Set&lt;BigDecimal&gt; hash = new HashSet&lt;&gt;(List.of(a, b));
        Set&lt;BigDecimal&gt; cay = new TreeSet&lt;&gt;(List.of(a, b));
        System.out.println("cau 2: equals=" + a.equals(b) + " compareTo=" + a.compareTo(b)
                + " HashSet.size=" + hash.size() + " TreeSet.size=" + cay.size());

        // Cau 7: xoa phan tu trong for-each, chi mot luong
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        try {
            for (String s : ds) {
                if (s.equals("b")) ds.remove(s);
            }
            System.out.println("cau 7: khong loi, ds=" + ds);
        } catch (ConcurrentModificationException e) {
            System.out.println("cau 7: " + e.getClass().getSimpleName() + " (luong main), ds=" + ds);
        }

        // Cau 8: unmodifiableList la khung nhin, copyOf la ban sao
        List&lt;String&gt; goc = new ArrayList&lt;&gt;(List.of("x", "y"));
        List&lt;String&gt; khung = Collections.unmodifiableList(goc);
        List&lt;String&gt; banSao = List.copyOf(goc);
        goc.add("z");
        System.out.println("cau 8: khung.size=" + khung.size() + " banSao.size=" + banSao.size());
        try {
            khung.add("t");
        } catch (UnsupportedOperationException e) {
            System.out.println("cau 8: khung.add -&gt; UnsupportedOperationException");
        }
    }
}</code></pre>
<div class="out">cau 2: equals=false compareTo=0 HashSet.size=2 TreeSet.size=1
cau 7: ConcurrentModificationException (luong main), ds=[a, c, d]
cau 8: khung.size=3 banSao.size=2
cau 8: khung.add -> UnsupportedOperationException</div>
<h3>The chapter in one line</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson 0.8</span><span class="lz-t">Know the machine</span><span class="lz-d">Java = language + JVM + libraries; class file version; LTS.</span></div><div class="lz-step"><span class="lz-k">Lesson 0.9</span><span class="lz-t">Run and observe</span><span class="lz-d">java File.java, jshell, jps, jcmd, jstack.</span></div><div class="lz-step"><span class="lz-k">Lesson 0.1</span><span class="lz-t">Look it up</span><span class="lz-d">JDK source, JLS, JVMS, JEP; where a constant is used.</span></div><div class="lz-step"><span class="lz-k">Lesson 0.2</span><span class="lz-t">Test the rumour</span><span class="lz-d">One short experiment per claim, with the JDK version written down.</span></div></div>
<p>Next: Chapter 1 starts with lesson 1.1 — from .java to bytecode, where the class file version of question 1 gets its full explanation.</p>
<p>📌 Keep going with the official sources behind these questions:</p>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JEP 403: Strongly Encapsulate JDK Internals</span><span class="lc-sub">Why reflection into java.util needs --add-opens since JDK 17 (question 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">JLS SE 21, chapter 5</span><span class="lc-sub">Conversions and contexts, including the boxing rules behind the Integer cache you met in lesson 0.1.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · Kiểm tra</span>
<h2>Tám câu: bạn đã tự kiểm được một câu khẳng định về Java thay vì tin nó chưa?</h2>
<p class="lead">Chương 0 dạy một thói quen: tra, chạy, rồi mới tin. Tám câu tình huống này theo thứ tự bài (0.8, 0.9, 0.1, 0.2). Đọc đoạn mã hoặc log, chọn đáp án, rồi đối chiếu lời giải — mỗi lời giải đều trỏ tới một output thật trong thư mục của khoá.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul><li>Tôi giải thích được vì sao tệp class do javac 21 biên dịch có thể lỗi trên server JDK 17, và cờ sửa lỗi đó (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>).</li><li>Tôi chạy được một tệp đơn bằng java File.java và biết launcher chỉ tìm main ở lớp đầu tiên trong tệp (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-9-bat-dau-khi-khong-co">bài 0.9</a>).</li><li>Tôi chọn được công cụ của JDK cho thấy các luồng đang chạy của một dịch vụ mà không phải khởi động lại nó.</li><li>Tôi đọc được một hằng số trong mã nguồn JDK, tìm được nơi nó được dùng, và thử hành vi bằng reflection kèm --add-opens (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">bài 0.1</a>).</li><li>Tôi biến được một tin đồn thành một thí nghiệm ngắn và nói rõ nó đúng cho bản JDK nào (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-2-lab">lab 0.2</a>).</li></ul>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Nếu được từ 6 điểm trở xuống, hãy mở lại bài được nêu trong lời giải của từng câu sai — rồi chạy lại chương trình được nêu ở đó và so output từng dòng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: Collections.unmodifiableList không phải bất biến.</strong> Nó chỉ bọc danh sách gốc trong một khung nhìn chỉ-đọc, nên ai còn giữ danh sách gốc vẫn đổi được thứ bạn nhìn thấy. Muốn bản sao bất biến thật, dùng List.copyOf (JDK 10 trở lên). Hãy chạy chương trình dưới đây và tự thấy hai con số 3 và 2.</p></div>
<p>Chương trình kiểm các câu 2, 7 và 8 (lưu thành KiemBaCau.java, chạy java KiemBaCau.java; output chép từ lần chạy thật trên máy soạn — JDK 21.0.9, macOS arm64, 10 lõi):</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

class KiemBaCau {
    public static void main(String[] args) {
        // Cau 2: BigDecimal 2.0 va 2.00 trong HashSet / TreeSet
        BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
        Set&lt;BigDecimal&gt; hash = new HashSet&lt;&gt;(List.of(a, b));
        Set&lt;BigDecimal&gt; cay = new TreeSet&lt;&gt;(List.of(a, b));
        System.out.println("cau 2: equals=" + a.equals(b) + " compareTo=" + a.compareTo(b)
                + " HashSet.size=" + hash.size() + " TreeSet.size=" + cay.size());

        // Cau 7: xoa phan tu trong for-each, chi mot luong
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        try {
            for (String s : ds) {
                if (s.equals("b")) ds.remove(s);
            }
            System.out.println("cau 7: khong loi, ds=" + ds);
        } catch (ConcurrentModificationException e) {
            System.out.println("cau 7: " + e.getClass().getSimpleName() + " (luong main), ds=" + ds);
        }

        // Cau 8: unmodifiableList la khung nhin, copyOf la ban sao
        List&lt;String&gt; goc = new ArrayList&lt;&gt;(List.of("x", "y"));
        List&lt;String&gt; khung = Collections.unmodifiableList(goc);
        List&lt;String&gt; banSao = List.copyOf(goc);
        goc.add("z");
        System.out.println("cau 8: khung.size=" + khung.size() + " banSao.size=" + banSao.size());
        try {
            khung.add("t");
        } catch (UnsupportedOperationException e) {
            System.out.println("cau 8: khung.add -&gt; UnsupportedOperationException");
        }
    }
}</code></pre>
<div class="out">cau 2: equals=false compareTo=0 HashSet.size=2 TreeSet.size=1
cau 7: ConcurrentModificationException (luong main), ds=[a, c, d]
cau 8: khung.size=3 banSao.size=2
cau 8: khung.add -> UnsupportedOperationException</div>
<h3>Mạch chương trong một dòng</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài 0.8</span><span class="lz-t">Biết cỗ máy</span><span class="lz-d">Java = ngôn ngữ + JVM + thư viện; phiên bản tệp class; bản LTS.</span></div><div class="lz-step"><span class="lz-k">Bài 0.9</span><span class="lz-t">Chạy và quan sát</span><span class="lz-d">java File.java, jshell, jps, jcmd, jstack.</span></div><div class="lz-step"><span class="lz-k">Bài 0.1</span><span class="lz-t">Tra nguồn</span><span class="lz-d">Mã nguồn JDK, JLS, JVMS, JEP; nơi hằng số được dùng.</span></div><div class="lz-step"><span class="lz-k">Bài 0.2</span><span class="lz-t">Thử tin đồn</span><span class="lz-d">Mỗi khẳng định một thí nghiệm ngắn, ghi rõ bản JDK.</span></div></div>
<p>Tiếp theo: Chương 1 mở đầu bằng bài 1.1 — từ .java tới bytecode, nơi số phiên bản tệp class của câu 1 được giải thích đầy đủ.</p>
<p>📌 Đọc tiếp các nguồn chính thức đứng sau những câu hỏi này:</p>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JEP 403: Strongly Encapsulate JDK Internals</span><span class="lc-sub">Vì sao reflection vào java.util cần --add-opens từ JDK 17 (câu 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">JLS SE 21, chapter 5</span><span class="lc-sub">Các phép chuyển đổi và ngữ cảnh, gồm luật đóng hộp đứng sau Integer cache bạn đã gặp ở bài 0.1.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your laptop has JDK 21, the company server runs JDK 17. You run javac Chao.java, copy Chao.class to the server and run java Chao. What happens, and what is the fix?|||Máy bạn có JDK 21, server công ty chạy JDK 17. Bạn chạy javac Chao.java, chép Chao.class lên server rồi chạy java Chao. Chuyện gì xảy ra và sửa thế nào?",
            "options": [
              "Runs normally on JDK 17, no rebuild needed because `javac` outputs older bytecode|||Chạy bình thường trên JDK 17, không cần sửa vì `javac` sinh bytecode tương thích",
              "Fails with `UnsupportedClassVersionError`, rebuild via `javac --release 17`|||Báo lỗi `UnsupportedClassVersionError`, dịch lại bằng `javac --release 17`",
              "Runs without JIT optimization on JDK 17, fix by passing `-Xcomp` to `java Chao`|||Chạy chậm vì tắt JIT trên JDK 17, sửa bằng cách thêm `-Xcomp` khi chạy `java Chao`",
              "Fails with `ClassNotFoundException`, fix by copying `Chao.java` to run `javac`|||Báo `ClassNotFoundException`, sửa bằng cách chép `Chao.java` lên rồi chạy `javac`"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "By default, `javac` in JDK 21 writes class file major version 65, while JVM 17 supports up to version 61 and rejects newer bytecode with `UnsupportedClassVersionError`; compiling with `javac --release 17` targets version 61 and restricts APIs to JDK 17. Bytecode compatibility is backward only, meaning newer JVMs run older class files rather than the reverse. JVM 17 does not disable JIT to run newer class files, and `java` executes `.class` files directly without needing `javac` or `Chao.java` on the server.|||Mặc định `javac` của JDK 21 ghi tệp class phiên bản chính 65, còn JVM 17 chỉ hỗ trợ tối đa bản 61 nên từ chối nạp với `UnsupportedClassVersionError`; biên dịch lại bằng `javac --release 17` sẽ tạo bản 61 và kiểm tra API theo JDK 17. Tương thích bytecode đi theo chiều JVM mới chạy class cũ chứ không ngược lại. JVM 17 không tắt JIT để chạy class mới hơn, và lệnh `java` chạy thẳng tệp `.class` mà không cần `javac` hay `Chao.java` trên server."
          },
          {
            "question": "Interview question: new BigDecimal(\"2.0\") and new BigDecimal(\"2.00\") are put into a HashSet<BigDecimal>. What is size()?|||Câu phỏng vấn: bỏ new BigDecimal(\"2.0\") và new BigDecimal(\"2.00\") vào một HashSet<BigDecimal>. size() bằng bao nhiêu?",
            "options": [
              "1, because `compareTo` returns 0 and `HashSet` merges them into one|||1, vì `compareTo` trả về 0 nên `HashSet` gộp chúng thành một phần tử",
              "1, because `BigDecimal` strips trailing zeros when parsing the string|||1, vì `BigDecimal` tự loại bỏ các chữ số 0 thừa khi khởi tạo từ chuỗi",
              "Throws `IllegalArgumentException` when `HashSet` sees duplicates|||Ném `IllegalArgumentException` khi `HashSet` gặp giá trị trùng",
              "2, because `equals` on `BigDecimal` compares both value and scale|||2, vì `equals` của `BigDecimal` so sánh cả giá trị lẫn phần scale"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "`HashSet` checks duplicates using `hashCode` and `equals`, and `BigDecimal.equals` compares both numeric value and scale, so `2.0` and `2.00` are not equal and `size()` is 2. A `TreeSet`, which relies on `compareTo`, would return 1 because `compareTo` ignores scale and returns 0. `BigDecimal` preserves trailing zeros as part of its scale rather than stripping them, and `HashSet.add` returns `false` on duplicates instead of throwing `IllegalArgumentException`.|||`HashSet` kiểm tra trùng lặp bằng `hashCode` và `equals`, mà `BigDecimal.equals` so cả giá trị lẫn scale nên `2.0` không bằng `2.00`, cho ra `size()` bằng 2. Chỉ `TreeSet` dùng `compareTo` mới trả về 1 vì `compareTo` bỏ qua scale và trả về 0. `BigDecimal` giữ nguyên số 0 thừa trong scale chứ không tự cắt bỏ, còn `HashSet.add` chỉ trả về `false` khi gặp phần tử trùng chứ không ném `IllegalArgumentException`."
          },
          {
            "question": "Single-file source mode on JDK 21: the file 04-hai-lop.java declares class TroGiup (no main) first, then class ChayChinh (has main). You run java 04-hai-lop.java. What happens?|||Chế độ chạy tệp đơn trên JDK 21: tệp 04-hai-lop.java khai báo lớp TroGiup (không có main) trước, rồi lớp ChayChinh (có main). Bạn chạy java 04-hai-lop.java. Chuyện gì xảy ra?",
            "options": [
              "Fails to find `main` in `TroGiup` because the launcher runs the first class|||Báo lỗi không tìm thấy `main` ở `TroGiup` vì bộ khởi chạy lấy lớp đầu tiên",
              "Skips `TroGiup` and runs `ChayChinh` as the first class that has `main`|||Bỏ qua `TroGiup` để chạy `ChayChinh` vì bộ khởi chạy tìm lớp có `main`",
              "Fails to compile because a `.java` file cannot hold two top-level classes|||Báo lỗi biên dịch vì một tệp `.java` không thể chứa hai lớp cấp cao nhất",
              "Exits with no output because `main` must reside inside a `public` class|||Thoát mà không in gì vì hàm `main` bắt buộc nằm trong một lớp `public`"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "In JDK 21 single-file source mode (JEP 330), the launcher compiles the file in memory and invokes `main(String[])` on the first top-level class declared in the file, so it fails with `can't find main(String[]) method in class: TroGiup` (put `ChayChinh` first to fix it). It does not skip `TroGiup` to scan later classes for `main`. A `.java` file may declare multiple non-public top-level classes, and single-file mode does not require the class containing `main` to be `public`.|||Ở chế độ chạy tệp đơn trên JDK 21 (JEP 330), bộ khởi chạy biên dịch tệp trong bộ nhớ rồi gọi `main(String[])` của lớp cấp cao nhất đầu tiên trong tệp, nên báo lỗi `can't find main(String[]) method in class: TroGiup` (cần đặt `ChayChinh` lên đầu). Nó không bỏ qua `TroGiup` để quét các lớp phía sau tìm `main`. Một tệp `.java` được phép khai báo nhiều lớp cấp cao nhất không `public`, và chế độ này cũng không đòi lớp chứa `main` phải là `public`."
          },
          {
            "question": "A Java service on your VPS burns CPU and you do not want to restart it. Which tool from lesson 0.9 shows what each thread is doing right now?|||Một dịch vụ Java trên VPS đang ngốn CPU và bạn không muốn khởi động lại. Công cụ nào ở bài 0.9 cho thấy từng luồng đang làm gì ngay lúc này?",
            "options": [
              "`jps -l` to list active Java processes along with their hot threads|||`jps -l` để liệt kê tiến trình Java cùng các luồng đang tốn CPU",
              "`javap -c` to dump the bytecode currently executed by live threads|||`javap -c` để in mã bytecode mà các luồng sống đang thực thi",
              "`jstack <pid>` to capture every thread's current state and stack trace|||`jstack <pid>` để chụp trạng thái hiện tại và ngăn xếp từng luồng",
              "`jstat -gcutil` to inspect GC columns that identify the busy thread|||`jstat -gcutil` để xem các cột GC chỉ ra luồng nào đang bận"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "`jstack <pid>` (or `jcmd <pid> Thread.print`) takes a thread dump listing each thread's name, state, and stack frames without restarting the JVM; take several dumps a few seconds apart to spot `RUNNABLE` threads stuck in the same frames. `jps -l` only lists running JVM process IDs and main classes, not threads. `javap -c` disassembles `.class` files statically and cannot inspect live threads. `jstat -gcutil` reports garbage collection percentages and counts without naming any threads.|||`jstack <pid>` (hoặc `jcmd <pid> Thread.print`) chụp thread dump liệt kê tên, trạng thái và khung ngăn xếp của từng luồng mà không cần khởi động lại; nên chụp vài lần cách nhau vài giây để tìm luồng `RUNNABLE` lặp lại cùng chỗ. `jps -l` chỉ liệt kê PID và lớp chính của tiến trình JVM, không xem được luồng. `javap -c` đọc bytecode tĩnh từ tệp `.class` chứ không gắn vào tiến trình đang chạy. `jstat -gcutil` chỉ in bộ đếm và tỉ lệ thu gom rác, không nêu tên luồng nào."
          },
          {
            "question": "You copy a blog snippet that reads HashMap's non-public field table with reflection (setAccessible(true)) and run java Snippet.java on JDK 21. It throws InaccessibleObjectException. What is the right reading?|||Bạn chép một đoạn blog đọc trường table (không công khai) của HashMap bằng reflection (setAccessible(true)) rồi chạy java Snippet.java trên JDK 21. Nó ném InaccessibleObjectException. Hiểu đúng là gì?",
            "options": [
              "JDK 21 disables `setAccessible` by default, pass `--enable-preview` to run|||JDK 21 tắt `setAccessible` mặc định, thêm `--enable-preview` để chạy",
              "The `java.util` package is not open, pass `--add-opens` before the file|||Gói `java.util` chưa được mở, hãy đặt `--add-opens` trước tên tệp",
              "The `main` method misses a declaration, add `throws Exception` first|||Hàm `main` thiếu khai báo lỗi, thêm `throws Exception` vào trước",
              "Source mode blocks reflection, compile with `javac` and run `java`|||Chế độ tệp đơn chặn reflection, dịch `javac` rồi chạy `java`"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Since JDK 17 (JEP 403), JDK internals are strongly encapsulated: `java.base` does not `opens` `java.util` to unnamed modules, blocking `setAccessible(true)` on `HashMap.table`. Pass `--add-opens java.base/java.util=ALL-UNNAMED` before the file name to experiment, and avoid it in production because internals can change. `--enable-preview` enables preview features instead of opening modules; `throws Exception` declares checked exceptions for the compiler, not runtime access. Compiling with `javac` and running `java` still fails because the JVM checks module `opens` at runtime on compiled classes too.|||Từ JDK 17 (JEP 403), lõi JDK được đóng gói mạnh: `java.base` không `opens` `java.util` cho unnamed module nên `setAccessible(true)` vào `HashMap.table` bị chặn. Hãy đặt `--add-opens java.base/java.util=ALL-UNNAMED` trước tên tệp khi thí nghiệm và tránh dùng ở production vì cấu trúc nội bộ có thể thay đổi. `--enable-preview` dùng để bật tính năng xem thử chứ không mở gói nội bộ; `throws Exception` khai báo ngoại lệ checked cho trình biên dịch, không cấp quyền lúc chạy. Biên dịch bằng `javac` rồi chạy `java` vẫn gặp lỗi vì JVM kiểm tra quyền `opens` của module lúc chạy, kể cả với tệp class đã biên dịch."
          },
          {
            "question": "A blog says TREEIFY_THRESHOLD = 8, so a bucket with 8+ entries becomes a tree. You put 9 keys with the same hashCode into a default new HashMap<>(). What does the first node of that bucket look like?|||Blog nói TREEIFY_THRESHOLD = 8 nên ngăn có từ 8 phần tử là thành cây. Bạn put 9 khoá cùng hashCode vào new HashMap<>() mặc định. Nút đầu của ngăn đó trông thế nào?",
            "options": [
              "Becomes a `TreeNode` once the bucket reaches 8 colliding keys|||Đổi thành `TreeNode` khi ngăn đạt 8 khoá va chạm cùng mã băm",
              "Remains a `Node` and the table stays at 16 buckets total|||Vẫn là `Node` và bảng băm giữ nguyên kích thước 16 ngăn",
              "Throws an exception from `put` due to excessive hash collisions|||Hàm `put` ném ngoại lệ vì có quá nhiều va chạm trong một ngăn",
              "Remains a `Node` as the table resizes from 16 to 32 buckets|||Vẫn là `Node` nhưng bảng băm đã nở đôi từ 16 lên 32 ngăn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In JDK 21 `HashMap`, after inserting the 9th colliding key (`binCount >= 7`), `putVal` calls `treeifyBin`, which calls `resize()` instead of treeifying whenever the table length is below `MIN_TREEIFY_CAPACITY` (64). Thus the table grows from 16 to 32 while the first entry stays a `Node`, and a `TreeNode` appears on the 11th put once the table reaches 64. Checking `TREEIFY_THRESHOLD` alone ignores this table-size condition, the table does not stay at 16, and `HashMap` does not throw on hash collisions.|||Trong `HashMap` của JDK 21, sau khi chèn khoá va chạm thứ 9 (`binCount >= 7`), `putVal` gọi `treeifyBin`; hàm này gọi `resize()` thay vì chuyển thành cây khi số ngăn nhỏ hơn `MIN_TREEIFY_CAPACITY` (64). Vì vậy bảng nở từ 16 lên 32 còn nút đầu vẫn là `Node`, và tới lần `put` thứ 11 khi bảng đạt 64 ngăn mới thành `TreeNode`. Nhìn riêng `TREEIFY_THRESHOLD` bỏ sót điều kiện cỡ bảng, bảng không giữ nguyên 16 ngăn, và `HashMap` không ném ngoại lệ khi va chạm băm."
          },
          {
            "question": "Lab 0 rumour: \"ConcurrentModificationException only happens with several threads\". Single thread, ds = [a, b, c, d]: for (String s : ds) { if (s.equals(\"b\")) ds.remove(s); }. What happens?|||Tin đồn ở lab 0: \"ConcurrentModificationException chỉ xảy ra khi có nhiều luồng\". Một luồng, ds = [a, b, c, d]: for (String s : ds) { if (s.equals(\"b\")) ds.remove(s); }. Chuyện gì xảy ra?",
            "options": [
              "Throws `ConcurrentModificationException` in `main` on the next iteration|||Ném `ConcurrentModificationException` trong `main` ở vòng lặp kế tiếp",
              "Avoids `ConcurrentModificationException` because one thread edits `ds`|||Không ném `ConcurrentModificationException` vì một luồng sửa `ds`",
              "Finishes with `[a, c, d]` and skips checking `\"c\"` as the list shifts left|||Chạy xong ra `[a, c, d]` nhưng lặng lẽ bỏ qua `\"c\"` do phần tử dồn trái",
              "Throws `ArrayIndexOutOfBoundsException` when the loop reads past `ds`|||Ném `ArrayIndexOutOfBoundsException` khi vòng lặp đọc vượt cuối `ds`"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The enhanced `for` loop uses an `Iterator` (`ArrayList.Itr`) that tracks `modCount`; calling `ds.remove(\"b\")` updates `modCount` directly, so the next `next()` call fails `checkForComodification()` and throws `ConcurrentModificationException` in `main` (use `Iterator.remove()` or `removeIf` instead). The exception tracks structural modification via `modCount`, not thread count, so single-threaded code still triggers it. Silently skipping `\"c\"` happens with an indexed `for` loop, not an iterator, and `checkForComodification()` runs before any array read so `ArrayIndexOutOfBoundsException` does not occur.|||Vòng `for-each` dùng `Iterator` (`ArrayList.Itr`) để theo dõi `modCount`; gọi `ds.remove(\"b\")` làm thay đổi `modCount` trực tiếp nên lần `next()` kế tiếp kiểm tra `checkForComodification()` và ném `ConcurrentModificationException` ngay ở luồng `main` (hãy dùng `Iterator.remove()` hoặc `removeIf`). Ngoại lệ này bắt sửa đổi cấu trúc qua `modCount` chứ không phụ thuộc số luồng. Bỏ qua `\"c\"` do dồn chỉ số là lỗi của vòng `for` theo chỉ số, còn `checkForComodification()` chạy trước khi đọc mảng nên không ném `ArrayIndexOutOfBoundsException`."
          },
          {
            "question": "goc = new ArrayList<>(List.of(\"x\",\"y\")); khung = Collections.unmodifiableList(goc); banSao = List.copyOf(goc); then goc.add(\"z\"). What are khung.size() and banSao.size()?|||goc = new ArrayList<>(List.of(\"x\",\"y\")); khung = Collections.unmodifiableList(goc); banSao = List.copyOf(goc); rồi goc.add(\"z\"). khung.size() và banSao.size() bằng bao nhiêu?",
            "options": [
              "2 and 2, because `unmodifiableList` snapshots `goc` at creation time|||2 và 2, vì `unmodifiableList` đã chụp bản sao cố định của `goc`",
              "3 and 3, because both `unmodifiableList` and `copyOf` wrap `goc` live|||3 và 3, vì cả `unmodifiableList` lẫn `copyOf` đều bọc lấy `goc`",
              "3 and 2, because `khung` is a view of `goc` and `banSao` is a copy|||3 và 2, vì `khung` bọc `goc` còn `banSao` là bản sao độc lập",
              "2 and 3, because `banSao` tracks `goc` while `khung` stays frozen at 2|||2 và 3, vì `banSao` cập nhật theo `goc` còn `khung` bị đóng băng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "`Collections.unmodifiableList(goc)` returns a read-only wrapper view backed by `goc`, so calling `khung.add(...)` throws `UnsupportedOperationException`, yet mutations through `goc.add(\"z\")` appear in `khung` (`size()` becomes 3). In contrast, `List.copyOf(goc)` makes an independent unmodifiable copy of the elements at that moment, so `banSao.size()` stays 2. `unmodifiableList` does not take a snapshot, `copyOf` does not stay linked to `goc`, and 2 and 3 reverses the two behaviors.|||`Collections.unmodifiableList(goc)` trả về khung nhìn chỉ-đọc bọc lấy `goc`: gọi `khung.add(...)` sẽ ném `UnsupportedOperationException`, nhưng sửa trực tiếp qua `goc.add(\"z\")` vẫn hiện ra ở `khung` nên `size()` thành 3. Ngược lại, `List.copyOf(goc)` tạo bản sao bất biến độc lập nên `banSao.size()` vẫn là 2. `unmodifiableList` không chụp ảnh độc lập, `copyOf` không đi theo `goc`, còn 2 và 3 là đảo ngược hai cơ chế này."
          }
        ]
      },
    },
  ],
};
