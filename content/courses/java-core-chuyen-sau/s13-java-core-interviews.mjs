/**
 * java-core-chuyen-sau — Chapter 13 — Java Core interviews / Chương 13 — Phỏng vấn Java Core
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T22:29. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 13 — Java Core interviews|||Chương 13 — Phỏng vấn Java Core",
  description: "Ngân hàng câu hỏi theo cấp độ, có câu trả lời mẫu, câu hỏi đào sâu \"vì sao\" và bài code đặc trưng Java.",
  lessons: [
    {
      title: "13.1 — Interview bank (1/3) — intern and fresher: 25 questions with model answers and \"why\" follow-ups|||13.1 — Ngân hàng câu hỏi (1/3) — thực tập và fresher: 25 câu có câu trả lời mẫu và câu hỏi đào sâu",
      slug: "jvc-13-1-cau-hoi-fresher",
      type: "LESSON",
      isFreePreview: true,
      description: "25 câu Java Core mức thực tập/fresher, có câu trả lời mẫu, câu đào sâu \"vì sao\", lỗi hay gặp và mã chạy thật trên JDK 21.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.1 — Interview bank (1/3): intern and fresher, 25 questions with "why" follow-ups|||13.1 — Ngân hàng câu hỏi (1/3): thực tập và fresher, 25 câu đào sâu "vì sao"
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.1 · Fresher interviews</span>
<h2>At fresher level a passing answer gives a definition, a mechanism, real evidence, and survives one "why"</h2>
<p class="lead">These are 25 Java Core questions for interns and freshers. Each has a model answer, a follow-up with its answer, and a common mistake. Most come with code that really ran on JDK 21.0.9, so you can type it and see for yourself.</p>

<h3>How to use this question bank</h3>
<p>Analogy: preparing for interviews is like learning to drive. Reading the rules is not enough; you have to sit in the seat. For each question, <strong>hide the answer</strong>, speak for about a minute, then read. Then type the code and <strong>predict the output before running it</strong>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Definition</span><span class="lz-d">One sentence, in your own words.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mechanism</span><span class="lz-d">What happens underneath: which memory area, which method, which bytecode.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Evidence</span><span class="lz-d">An example you ran or met in a project.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Limit</span><span class="lz-d">When the statement stops being true.</span></div></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">JVM and tools</div><div class="lz-nsub">Q1–3: JDK, bytecode, class versions.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Memory</div><div class="lz-nsub">Q4–7: stack, heap, parameter passing, GC, two overflow errors.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">String</div><div class="lz-nsub">Q8–11: ==, pool, immutability, concatenation, switch.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Wrappers</div><div class="lz-nsub">Q12–14: Integer cache, Long, NullPointerException.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">final, static, abstract</div><div class="lz-nsub">Q15–18.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Collections</div><div class="lz-nsub">Q19–22.</div></div></div><div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Exceptions</div><div class="lz-nsub">Q23–25.</div></div></div></div>
<p>Nine questions on the four OOP pillars, abstract class versus interface, the equals/hashCode contract, ArrayList versus LinkedList and the maps, checked versus unchecked, SOLID, IoC/DI, project structure and @Transactional are <strong>not repeated here</strong>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview 4.5 — Java, OOP and Spring Boot</a>: those nine questions, answered as definition, mechanism, example, trade-off. Review it first, together with the chapter questions in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-6-lab-1">Spring Boot 1.6 — lab and questions</a>.</p></div>
<p>Outputs come from the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours may differ.</p>
<p>To rerun a snippet, put it in a class with <code>main</code> and type <code>java FileName.java</code> (JDK 11 and later can run a single source file). The code under each question is an excerpt; the two complete files used for practice are printed in full in the 🧪 Practice section.</p>

<h3>A. JVM and tools (Q1–3)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">JDK (development kit)</span><span class="lz-v">javac, javap, jcmd, jstack, jlink… plus everything needed to run</span></div><div class="lz-layer"><span class="lz-k">Runtime environment (JRE)</span><span class="lz-v">JVM + standard libraries such as java.base</span></div><div class="lz-layer"><span class="lz-k">JVM (Java virtual machine)</span><span class="lz-v">loads .class files, verifies, interprets, JIT-compiles, collects garbage</span></div><div class="lz-layer"><span class="lz-k">Operating system and CPU</span><span class="lz-v">each platform needs its own JVM build</span></div></div>
<h4>Q 1. How do JDK, JRE and JVM differ?</h4>
<p><strong>Model answer:</strong> The JVM executes bytecode. The JRE (runtime environment) is the JVM plus the standard libraries, enough to run programs. The JDK (development kit) is that plus tools such as <code>javac</code>.</p>

<p><strong>Follow-up — why:</strong> <em>Why is there no <code>jre</code> folder in my JDK 21?</em> Since JDK 9 the JDK is modular and its directory layout changed, with no nested <code>jre</code> folder. On the authoring machine <code>java.home</code> holds only <code>bin, conf, jmods, lib…</code>. For a trimmed runtime, build one with <code>jlink</code>.</p>
<p><strong>Common mistake:</strong> Saying "the JVM runs .java files". It runs bytecode from class files; <code>java Name.java</code> still compiles in memory first.</p>
<h4>Q 2. Is Java compiled or interpreted?</h4>
<p><strong>Model answer:</strong> Both. <code>javac</code> compiles source to bytecode. At run time the HotSpot JVM interprets it, and the JIT (just-in-time compiler) turns frequently run parts into machine code.</p>

<p><strong>Follow-up — why:</strong> <em>Why not compile straight to machine code up front?</em> Bytecode is independent of the CPU, so one .jar runs on your Mac and on a Linux VPS. Compiling at run time also lets the JIT see which branches are really hot. The price is warm-up time.</p>
<p><strong>Common mistake:</strong> Saying "Java runs anywhere, nothing else needed". Class files are portable; the JVM is built per platform. Compared with Node.js: you ship JavaScript source and V8 also compiles at run time; Java adds an earlier compile step that catches type errors.</p>
<p>Further reading: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1 — bytecode and javap</a>.</p>
<h4>Q 3. The server throws <code>UnsupportedClassVersionError</code>. What happened?</h4>
<p><strong>Model answer:</strong> The class file was compiled for a newer Java than the running JVM. Every class file records a major version: 52 is Java 8, 61 is Java 17, 65 is Java 21. Fix it by upgrading the server JVM or compiling with <code>javac --release N</code>.</p>
<p>Scenario: you write on JDK 21, the PRO192 exam room runs JDK 8. The last command patches the version byte to 66 (Java 22) and runs it on JDK 21. <code>Hello.java</code> prints <code>Runtime.version().feature()</code>; <code>Hello8.java</code> only prints a string.</p><pre><code class="language-bash">$ javac -d build/v21 Hello.java
$ javap -v -cp build/v21 Hello | grep major
$ javac --release 8 -Xlint:-options -d build/v8 Hello.java
$ javac --release 8 -Xlint:-options -d build/v8 Hello8.java</code></pre><div class="out">$ javac -d build/v21 Hello.java
$ javap -v -cp build/v21 Hello | grep major
  major version: 65
$ javac --release 8 -Xlint:-options -d build/v8 Hello.java
Hello.java:3: error: cannot find symbol
        System.out.println("Hello from Java " + Runtime.version().feature());
                                                       ^
  symbol:   method version()
  location: class Runtime
1 error
$ javac --release 8 -Xlint:-options -d build/v8 Hello8.java
$ javap -v -cp build/v8 Hello8 | grep major
  major version: 52
$ java -cp build/v22 Hello
Error: LinkageError occurred while loading main class Hello
	java.lang.UnsupportedClassVersionError: Hello has been compiled by a more recent version of the Java Runtime (class file version 66.0), this version of the Java Runtime only recognizes class file versions up to 65.0</div>
<p><strong>Follow-up — why:</strong> <em>Why <code>--release 8</code> and not just <code>-source 8 -target 8</code>?</em> <code>--release</code> also checks your code against the <strong>API</strong> of that version. Below, <code>Runtime.version()</code> (added in Java 9) fails at compile time. With only source/target the failure can wait until run time.</p>
<p><strong>Common mistake:</strong> Blaming a missing library. A missing class gives <code>ClassNotFoundException</code> or <code>NoClassDefFoundError</code>, not this.</p>

<h3>B. Memory (Q4–7)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Stack of the main thread</span><span class="lz-v">main frame: variable box (a reference), variable n = 5</span></div><div class="lz-layer"><span class="lz-k">Stack of another thread</span><span class="lz-v">one stack per thread; other threads cannot see these locals</span></div><div class="lz-layer"><span class="lz-k">Shared heap</span><span class="lz-v">Box objects, arrays, String objects…</span></div><div class="lz-layer"><span class="lz-k">Metaspace</span><span class="lz-v">class metadata</span></div></div>
<h4>Q 4. Where do local variables and objects live?</h4>
<p><strong>Model answer:</strong> Local variables live in a frame on the thread stack. Objects and arrays live on the heap, which is shared. A local of object type holds only a <strong>reference</strong>. An object field lives inside the object, even if it is an <code>int</code>.</p>

<p><strong>Follow-up — why:</strong> <em>Why is "primitives are always on the stack" wrong?</em> Location depends on <em>what the variable belongs to</em>, not its type: <code>int v</code> in <code>Box</code> is on the heap with the Box. Conversely the JIT may remove the allocation of an object that never escapes a method (escape analysis) — an optimisation, not a language rule.</p>
<p><strong>Common mistake:</strong> Answering "primitives on stack, objects on heap" and stopping. Details: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3 — memory areas and object layout</a>.</p>
<h4>Q 5. How does Java pass parameters?</h4>
<p><strong>Model answer:</strong> Always <strong>by value</strong>. For objects the copied value is the reference. A method can mutate the shared object, but reassigning its parameter does not change the caller’s variable.</p>
<pre><code class="language-java">static class Box { int v; Box(int v) { this.v = v; } }
static void change(Box b) { b.v = 99; b = new Box(-1); }

Box box = new Box(1);
change(box);
System.out.println("box.v after change() = " + box.v);</code></pre><div class="out">box.v after change() = 99</div>
<p><strong>Follow-up — why:</strong> <em>Why can <code>change()</code> modify <code>v</code> but not replace <code>box</code>?</em> The two variables are two copies of one address. <code>b.v = 99</code> follows the address to the shared object. <code>b = new Box(-1)</code> only changes the copy in the frame of <code>change</code>.</p>
<p><strong>Common mistake:</strong> Saying "objects are passed by reference". See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3 — object contracts</a>.</p>
<h4>Q 6. When is an object collected? What about two objects pointing at each other?</h4>
<p><strong>Model answer:</strong> When there is no path to it from any GC root (live locals, static fields of loaded classes, running threads…). A cycle cannot keep itself alive once it is cut off from the roots.</p>
<pre><code class="language-java">Node a = new Node(), b = new Node();
a.other = b; b.other = a;
WeakReference&lt;Node&gt; watch = new WeakReference&lt;&gt;(a);
a = null; b = null;
System.gc();
System.out.println("cycle still alive?    = " + (watch.get() != null));</code></pre><div class="out">cycle still alive?    = false</div>
<p><strong>Follow-up — why:</strong> <em>Why does the JVM not count references?</em> Pure reference counting cannot free cycles: each side still has a count of 1. HotSpot collectors trace reachability from the roots, so they can. <code>System.gc()</code> is only a request; never build logic on it.</p>
<p><strong>Common mistake:</strong> Saying "setting null deletes the object". It removes one path; the GC decides when. The output above is a single run.</p>
<h4>Q 7. <code>StackOverflowError</code> versus <code>OutOfMemoryError</code>?</h4>
<p><strong>Model answer:</strong> StackOverflowError: one thread’s stack got too deep, usually recursion without a stop. OutOfMemoryError: the JVM cannot allocate memory, for example the heap is full. Both are <code>Error</code>, not <code>Exception</code>.</p>
<pre><code class="language-java">static int depth = 0;
static void down() { depth++; down(); }

try { down(); }
catch (StackOverflowError e) { System.out.println("caught " + e.getClass().getSimpleName() + ", depth &gt; 1000? " + (depth &gt; 1000)); }

try { long[] huge = new long[Integer.MAX_VALUE - 8]; System.out.println(huge.length); }
catch (OutOfMemoryError e) { System.out.println("caught " + e.getClass().getSimpleName() + ": " + e.getMessage()); }</code></pre><div class="out">caught StackOverflowError, depth &gt; 1000? true
caught OutOfMemoryError: Java heap space</div>
<p><strong>Follow-up — why:</strong> <em>They can be caught, so should you?</em> Syntax allows it, but the program may be left half-done. Do not catch them to carry on as if nothing happened; fix the recursion or find what holds the memory. <code>catch (Exception e)</code> does not catch either.</p>
<p><strong>Common mistake:</strong> Fixing StackOverflowError by raising <code>-Xmx</code>. That is heap size; per-thread stack size is <code>-Xss</code>, and raising it does not cure infinite recursion.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "if it is still referenced, it is still needed".</strong> The GC knows "reachable", not "in use". A <code>static List</code> that only grows keeps everything forever — that is a Java memory leak.</p></div>

<h3>C. String (Q8–11)</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">"java"</span><span class="lz-t">Constant in the pool</span><span class="lz-d">Equal literals (written directly in code) share one object.</span></div><div class="lz-step"><span class="lz-k">new String("java")</span><span class="lz-t">New object</span><span class="lz-d">Same content, different identity.</span></div><div class="lz-step"><span class="lz-k">half + "va"</span><span class="lz-t">Run-time concatenation</span><span class="lz-d">Creates a new string that is not pooled automatically.</span></div><div class="lz-step"><span class="lz-k">intern()</span><span class="lz-t">Ask the pool</span><span class="lz-d">Returns the pooled representative.</span></div></div>
<h4>Q 8. What do <code>==</code> and <code>equals</code> give for strings?</h4>
<p><strong>Model answer:</strong> <code>==</code> checks whether two references point to the same object. String’s <code>equals</code> compares content. Compare strings with <code>equals</code> or <code>Objects.equals</code>.</p>
<pre><code class="language-java">String a = "java";
String b = "java";
String c = new String("java");
String half = "ja";
String d = half + "va";
String e = "ja" + "va";
System.out.println("a == b          : " + (a == b));
System.out.println("a == c          : " + (a == c));
System.out.println("a.equals(c)     : " + a.equals(c));
System.out.println("a == d          : " + (a == d));
System.out.println("a == e          : " + (a == e));
System.out.println("a == d.intern() : " + (a == d.intern()));</code></pre><div class="out">a == b          : true
a == c          : false
a.equals(c)     : true
a == d          : false
a == e          : true
a == d.intern() : true</div>
<p><strong>Follow-up — why:</strong> <em>Why is <code>a == e</code> true but <code>a == d</code> false?</em> <code>"ja" + "va"</code> is a constant expression, so <code>javac</code> folds it into <code>"java"</code> from the pool. <code>half</code> is not <code>final</code>, so <code>half + "va"</code> is built at run time as a new object.</p>
<p><strong>Common mistake:</strong> "== compares addresses so it is always false for strings". With literals it is true, which is why the bug passes tests and fails once the string comes from a request. For a JavaScript developer: <code>===</code> compares string content there, Java <code>==</code> does not.</p>
<h4>Q 9. What does "String is immutable" mean?</h4>
<p><strong>Model answer:</strong> Once created, its content never changes. <code>toUpperCase()</code>, <code>replace()</code>, <code>trim()</code> return a result string; they do not edit the original.</p>
<pre><code class="language-java">String s = "fpt";
s.toUpperCase();
System.out.println("s after toUpperCase() = " + s);</code></pre><div class="out">s after toUpperCase() = fpt</div>
<p><strong>Follow-up — why:</strong> <em>Why design it that way?</em> So the pool can be shared safely; so a validated string (path, user name) cannot change behind your back; so threads can read it without locks; and so the hash code can be cached. Details: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2 — String from the inside</a>.</p>
<p><strong>Common mistake:</strong> Calling <code>s.toUpperCase();</code> and ignoring the result. Also, the variable <code>String s</code> can be reassigned; the object is immutable, not the variable.</p>
<h4>Q 10. When use <code>StringBuilder</code> instead of <code>+</code>? And <code>StringBuffer</code>?</h4>
<p><strong>Model answer:</strong> A single concatenation expression is fine with <code>+</code>. Accumulating in a loop needs <code>StringBuilder</code>, because each <code>s += x</code> creates a new string and copies the old part. <code>StringBuffer</code> is like StringBuilder with <code>synchronized</code> methods.</p>
<pre><code class="language-java">public class Compiled {
    static String join(String name, int n) { return "user=" + name + ";n=" + n; }
    static int command(String cmd) {
        switch (cmd) {
            case "Aa": return 1;
            case "BB": return 2;
            default: return 0;
        }
    }
}</code></pre><pre><code class="language-bash">javac -d build Compiled.java
javap -c -p -cp build Compiled</code></pre><div class="out">  static java.lang.String join(java.lang.String, int);
    Code:
       0: aload_0
       1: iload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
       7: areturn</div>
<p><strong>Follow-up — why:</strong> <em>What does <code>+</code> compile to on Java 9 and later?</em> An <code>invokedynamic</code> instruction calling <code>makeConcatWithConstants</code> (JEP 280), letting the library choose the strategy at run time. "javac turns + into StringBuilder" describes old Java.</p>
<p><strong>Common mistake:</strong> Saying "always use StringBuilder". For one line joining a few variables, <code>+</code> is clearer.</p>
<h4>Q 11. How does <code>switch</code> on a String work?</h4>
<p><strong>Model answer:</strong> The compiler uses <code>hashCode()</code> to jump to a candidate branch, then <code>equals()</code> to confirm. A <code>null</code> string in such a switch throws <code>NullPointerException</code>.</p>
<pre><code class="language-java">switch (cmd) {
    case "Aa": return 1;
    case "BB": return 2;
    default: return 0;
}</code></pre><div class="out">  static int command(java.lang.String);
    Code:
       0: aload_0
       1: astore_1
       2: iconst_m1
       3: istore_2
       4: aload_1
       5: invokevirtual #11                 // Method java/lang/String.hashCode:()I
       8: lookupswitch  { // 1
                  2112: 28
               default: 53
          }
      28: aload_1
      29: ldc           #17                 // String BB
      31: invokevirtual #19                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      34: ifeq          42
      37: iconst_1
      38: istore_2
      39: goto          53
      42: aload_1
      43: ldc           #23                 // String Aa
      45: invokevirtual #19                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      48: ifeq          53
      51: iconst_0
      52: istore_2
      53: iload_2</div><pre><code class="language-java">System.out.println("&#92;"Aa&#92;".hashCode() = " + "Aa".hashCode() + ", &#92;"BB&#92;".hashCode() = " + "BB".hashCode());</code></pre><div class="out">"Aa".hashCode() = 2112, "BB".hashCode() = 2112</div>
<p><strong>Follow-up — why:</strong> <em>Why call <code>equals</code> after hashing?</em> Different strings can share a hash: <code>"Aa"</code> and <code>"BB"</code> are both 2112. The bytecode above has one 2112 label and two <code>equals</code> calls. This is also why an attacker can try to send many colliding keys to a server (hash flooding); limit parameter count and request size.</p>
<p><strong>Common mistake:</strong> Saying "every string has a different hashCode".</p>

<h3>D. Wrappers (Q12–14)</h3>
<table><thead><tr><th>Expression</th><th>What is compared</th><th>Result</th></tr></thead><tbody><tr><td><code>Integer == Integer</code></td><td>two references</td><td>depends on whether the object is shared</td></tr><tr><td><code>Integer == int</code></td><td>unbox, then compare numbers</td><td>value comparison (NPE if null)</td></tr><tr><td><code>a.equals(b)</code></td><td>type, then value</td><td>false for a different type</td></tr></tbody></table>
<h4>Q 12. Why is <code>127 == 127</code> true but <code>128 == 128</code> false for <code>Integer</code>?</h4>
<p><strong>Model answer:</strong> Autoboxing calls <code>Integer.valueOf</code>. It returns a cached object for −128 to 127 (default); outside that the source calls <code>new Integer</code>, so <code>==</code> compares two different objects.</p>
<pre><code class="language-java">Integer a = 127, b = 127, c = 128, d = 128;
System.out.println("127 == 127       : " + (a == b));
System.out.println("128 == 128       : " + (c == d));
System.out.println("c.equals(d)      : " + c.equals(d));
System.out.println("c == 128         : " + (c == 128));</code></pre><div class="out">127 == 127       : true
128 == 128       : false
c.equals(d)      : true
c == 128         : true</div><pre><code class="language-java">public static Integer valueOf(int i) {
    if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
        return IntegerCache.cache[i + (-IntegerCache.low)];
    return new Integer(i);
}</code></pre>
<p><strong>Follow-up — why:</strong> <em>Is 127 fixed?</em> The lower bound is fixed; the upper one can be changed with <code>-XX:AutoBoxCacheMax=n</code>. So code relying on <code>==</code> can change behaviour with configuration. The snippet is <code>Integer.valueOf</code> from JDK 21’s <code>Integer.java</code>. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1 — primitives and wrappers</a>.</p>
<p><strong>Common mistake:</strong> Memorising "128 and above is false" and forgetting the fix: use <code>equals</code>.</p>
<h4>Q 13. A <code>Map&lt;Long, String&gt;</code> holds key <code>1L</code>. Why does <code>get(1)</code> return null?</h4>
<p><strong>Model answer:</strong> <code>get</code> takes an <code>Object</code>. The <code>1</code> is boxed to <code>Integer</code>, and <code>Integer(1)</code> is not equal to <code>Long(1)</code>. The compiler stays silent.</p>
<pre><code class="language-java">Long id = 1L;
System.out.println("id.equals(1)     : " + id.equals(1));
System.out.println("id.equals(1L)    : " + id.equals(1L));
Map&lt;Long, String&gt; users = new HashMap&lt;&gt;();
users.put(1L, "Cuong");
System.out.println("users.get(1)     : " + users.get(1));
System.out.println("users.get(1L)    : " + users.get(1L));</code></pre><div class="out">id.equals(1)     : false
id.equals(1L)    : true
users.get(1)     : null
users.get(1L)    : Cuong</div>
<p><strong>Follow-up — why:</strong> <em>Why is <code>put(1, …)</code> a compile error while <code>get(1)</code> is not?</em> <code>put(K key, V value)</code> demands the key type; <code>get(Object key)</code> accepts anything. Real case: entity ids are <code>Long</code> but the value you look up with is an <code>int</code>.</p>
<p><strong>Common mistake:</strong> Assuming Java widens <code>int</code> to <code>Long</code>. Widening followed by boxing does not happen.</p>
<h4>Q 14. Can a <code>NullPointerException</code> come from a line with no dot?</h4>
<p><strong>Model answer:</strong> Yes, through unboxing. The line <code>int y = n + 1;</code> has no dot, but with <code>Integer n = null</code> the compiler inserts a call to <code>n.intValue()</code>, so it throws NPE. Assigning a null <code>Integer</code> straight to an <code>int</code> does the same. The <code>? :</code> operator is another well-hidden unboxing spot (second snippet; <code>users</code> is the map from Q13).</p>
<pre><code class="language-java">Integer n = null;
try {
    int y = n + 1;
    System.out.println(y);
} catch (NullPointerException e) {
    System.out.println("NPE without a dot: " + e.getClass().getSimpleName());
}</code></pre><div class="out">NPE without a dot: NullPointerException</div><pre><code class="language-java">try { int score = users.size() &gt; 0 ? new HashMap&lt;String, Integer&gt;().get("x") : 0; System.out.println(score); }
catch (NullPointerException e) { System.out.println("NPE: " + e.getMessage()); }</code></pre><div class="out">NPE: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.HashMap.get(Object)" is null</div>
<p><strong>Follow-up — why:</strong> <em>The second snippet does no arithmetic, so why does a null from <code>get("x")</code> cause an NPE?</em> When one branch of <code>? :</code> has type <code>int</code> (here <code>0</code>) and the other is <code>Integer</code>, the whole expression has type <code>int</code> (JLS §15.25). So if the <code>Integer</code> branch is chosen, <code>intValue()</code> is called on it right away, even before the assignment to <code>score</code>; <code>get("x")</code> returned null, hence the NPE. The message above says exactly that. Declaring the target as <code>Integer score</code> is not enough, because the two branches decide the type of <code>? :</code>; write the other branch as <code>Integer.valueOf(0)</code> to keep the expression an <code>Integer</code>.</p>
<p><strong>Common mistake:</strong> Only looking at the dots when reading a stack trace and missing the implicit unboxing.</p>
<h4>Side note — <code>+=</code> casts implicitly, so overflow is silent</h4>
<p><strong>Extra question:</strong> why does <code>s += 40000</code> compile but <code>s = s + 1</code> does not?</p>
<p><code>s + 1</code> has type <code>int</code> and needs a cast to go into a <code>short</code>, so the compiler rejects it. The compound operator <code>+=</code> casts back to <code>short</code> implicitly, so overflow happens silently: the result is -25535. Do not believe the compiler blocks every lossy assignment.</p>
<pre><code class="language-java">short s = 1;
s += 40000;
System.out.println("short s += 40000 : " + s);</code></pre><div class="out">short s += 40000 : -25535</div><pre><code class="language-java">s = s + 1;</code></pre><div class="out">err/CompileErrors.java:11: error: incompatible types: possible lossy conversion from int to short
        s = s + 1;
              ^</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — testing with small ids and relaxing.</strong> <code>Long id1 == Long id2</code> works with sample ids 1, 2, 3 and fails once ids pass 127. Use <code>Objects.equals(id1, id2)</code>.</p></div>

<h3>E. final, static, abstract (Q15–18)</h3>
<table><thead><tr><th>Keyword</th><th>On a variable/field</th><th>On a method</th><th>On a class</th></tr></thead><tbody><tr><td><code>final</code></td><td>assigned once</td><td>cannot be overridden</td><td>cannot be extended</td></tr><tr><td><code>static</code></td><td>belongs to the class</td><td>called via the class, not overridden</td><td>nested classes only</td></tr><tr><td><code>abstract</code></td><td>not applicable</td><td>no body yet</td><td>cannot be instantiated directly</td></tr></tbody></table>
<h4>Q 15. Can you add to a list declared <code>final</code>?</h4>
<p><strong>Model answer:</strong> Yes. <code>final</code> only forbids pointing the variable at another object; the object can still change. For an unmodifiable list use <code>List.of</code> or <code>List.copyOf</code>.</p>
<pre><code class="language-java">final List&lt;String&gt; names = new ArrayList&lt;&gt;();
names.add("An");
System.out.println("final list = " + names);</code></pre><div class="out">final list = [An]</div>
<p><strong>Follow-up — why:</strong> <em>So how does <code>final</code> help with threads?</em> A <code>final</code> field set in the constructor is guaranteed to be seen correctly by other threads, provided <code>this</code> does not leak during construction. That is memory model semantics (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">lesson 8.2</a>).</p>
<p><strong>Common mistake:</strong> Saying "final makes the object immutable". In the code above, the <code>final</code> list prints <code>final list = [An]</code> after <code>add</code>.</p>
<h4>Q 16. Can a <code>static</code> method be overridden? What does this print?</h4>
<p><strong>Model answer:</strong> No. A subclass declaring the same signature only <strong>hides</strong> the parent method. Static calls are chosen at compile time from the declared type; instance calls at run time from the actual type.</p>
<pre><code class="language-java">class Parent {
    static String kind() { return "Parent.kind"; }
    String name() { return "Parent.name"; }
}
class Child extends Parent {
    static String kind() { return "Child.kind"; }
    @Override String name() { return "Child.name"; }
}

Parent p = new Child();
System.out.println("p.kind() = " + p.kind());
System.out.println("p.name() = " + p.name());</code></pre><div class="out">p.kind() = Parent.kind
p.name() = Child.name</div>
<p><strong>Follow-up — why:</strong> <em>Why can static methods not be polymorphic?</em> Polymorphism needs an object to reveal the actual type. A static method belongs to the class and has no <code>this</code>; the bytecode uses <code>invokestatic</code> instead of <code>invokevirtual</code>.</p>
<p><strong>Common mistake:</strong> Guessing <code>Child.kind</code> because the object is a Child. Always call statics through the class name.</p>
<h4>Q 17. When does a <code>static</code> block run?</h4>
<p><strong>Model answer:</strong> When the class is initialised, once: on first instance creation, a static method call, or access to a static field that is not a compile-time constant.</p>
<pre><code class="language-java">class Config {
    static final String APP = "CTCache";
    static final long STARTED = System.nanoTime();
    static { System.out.println("  &gt;&gt; Config initialized"); }
}

System.out.println("read APP:");
System.out.println("  " + Config.APP);
System.out.println("read STARTED:");
boolean positive = Config.STARTED != 0;
System.out.println("  done " + positive);</code></pre><div class="out">read APP:
  CTCache
read STARTED:
  &gt;&gt; Config initialized
  done true</div>
<p><strong>Follow-up — why:</strong> <em>Why does reading <code>APP</code> not run the block?</em> <code>APP</code> is a <code>static final</code> String assigned a literal, a compile-time constant: its value is copied into the code that uses it. <code>STARTED</code> must be computed at run time, so it triggers initialisation. Consequence: change a constant in a library without recompiling its users and they keep the old value.</p>
<p><strong>Common mistake:</strong> Saying "static code runs when the program starts". See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">1.2 — class loading</a>.</p>
<h4>Q 18. An abstract class cannot be instantiated, so why does it have a constructor?</h4>
<p><strong>Model answer:</strong> It runs when a subclass is created, to initialise the parent’s part of the state. <code>new Shape()</code> is rejected by the compiler.</p>
<pre><code class="language-java">abstract class Report {
    Report() { System.out.println("Report() sees title = " + title()); }
    abstract String title();
}
class SalesReport extends Report {
    private final String t;
    SalesReport() { super(); t = "Sales"; }
    @Override String title() { return t; }
}

SalesReport r = new SalesReport();
System.out.println("after constructor    = " + r.title());</code></pre><div class="out">Report() sees title = null
after constructor    = Sales</div>
<p><strong>Follow-up — why:</strong> <em>What if the parent constructor calls an abstract method?</em> It compiles but is dangerous: the subclass override runs <strong>before</strong> the subclass fields are assigned. Below, a <code>final</code> field still prints <code>null</code>. Do not call overridable methods from constructors.</p>
<p><strong>Common mistake:</strong> Assuming a <code>final</code> field always has its value when read. For abstract class versus interface see <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-5-1-abstract-interface">PRO192 5.1</a>.</p>

<h3>F. Collections (Q19–22)</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Need order, duplicates allowed?</div><div class="lz-nsub">List — ArrayList by default.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need uniqueness?</div><div class="lz-nsub">Set — HashSet; LinkedHashSet to keep insertion order.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need lookup by key?</div><div class="lz-nsub">Map — HashMap; TreeMap for sorted keys.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need a queue or stack?</div><div class="lz-nsub">Deque — ArrayDeque.</div></div></div></div>
<h4>Q 19. How do you pick List, Set or Map? How do <code>Arrays.asList</code> and <code>List.of</code> differ?</h4>
<p><strong>Model answer:</strong> Pick by the question your code must answer (diagram above). <code>Arrays.asList</code> is a fixed-size view over an array: <code>set</code> works, <code>add</code> does not. <code>List.of</code> is unmodifiable and rejects null.</p>
<pre><code class="language-java">String[] arr = {"x", "y"};
List&lt;String&gt; view = Arrays.asList(arr);
arr[0] = "CHANGED";
System.out.println("asList view = " + view);
try { view.add("z"); } catch (UnsupportedOperationException e) { System.out.println("asList add  -&gt; UnsupportedOperationException"); }
try { List.of("x").set(0, "y"); } catch (UnsupportedOperationException e) { System.out.println("List.of set -&gt; UnsupportedOperationException"); }</code></pre><div class="out">asList view = [CHANGED, y]
asList add  -&gt; UnsupportedOperationException
List.of set -&gt; UnsupportedOperationException</div>
<p><strong>Follow-up — why:</strong> <em>Why does editing the array change the list?</em> <code>Arrays.asList</code> does not copy; it wraps that very array. To detach: <code>new ArrayList&lt;&gt;(Arrays.asList(arr))</code>.</p>
<p><strong>Common mistake:</strong> Thinking anything called List supports <code>add</code>.</p>
<h4>Q 20. What does <code>nums.remove(1)</code> remove from a <code>List&lt;Integer&gt;</code>?</h4>
<p><strong>Model answer:</strong> The element at <strong>index</strong> 1. To remove a value call <code>remove(Integer.valueOf(x))</code>.</p>
<pre><code class="language-java">List&lt;Integer&gt; nums = new ArrayList&lt;&gt;(List.of(10, 20, 30));
nums.remove(1);
System.out.println("remove(1)                  -&gt; " + nums);
nums.remove(Integer.valueOf(10));
System.out.println("remove(Integer.valueOf(10)) -&gt; " + nums);</code></pre><div class="out">remove(1)                  -&gt; [10, 30]
remove(Integer.valueOf(10)) -&gt; [30]</div>
<p><strong>Follow-up — why:</strong> <em>Which method does the compiler pick, and why?</em> There are two overloads: <code>remove(int)</code> and <code>remove(Object)</code>. The compiler prefers a match that needs no boxing, so <code>remove(int)</code> wins. This is decided at compile time.</p>
<p><strong>Common mistake:</strong> Answering "it removes the number 1".</p>
<h4>Q 21. What happens if you remove during a for-each loop?</h4>
<p><strong>Model answer:</strong> Usually <code>ConcurrentModificationException</code> (CME), even with one thread. Use <code>removeIf</code> or <code>Iterator.remove()</code>.</p>
<pre><code class="language-java">for (String victim : new String[] {"A", "B", "C"}) {
    List&lt;String&gt; l = new ArrayList&lt;&gt;(List.of("A", "B", "C"));
    List&lt;String&gt; seen = new ArrayList&lt;&gt;();
    try {
        for (String x : l) { seen.add(x); if (x.equals(victim)) l.remove(x); }
        System.out.println("remove " + victim + ": no error, visited " + seen + ", list " + l);
    } catch (ConcurrentModificationException e) {
        System.out.println("remove " + victim + ": " + e.getClass().getSimpleName() + ", visited " + seen);
    }
}</code></pre><div class="out">remove A: ConcurrentModificationException, visited [A]
remove B: no error, visited [A, B], list [A, C]
remove C: ConcurrentModificationException, visited [A, B, C]</div><pre><code class="language-java">public boolean hasNext() {
    return cursor != size;
}</code></pre>
<p><strong>Follow-up — why:</strong> <em>Why does removing the second-to-last element not throw?</em> ArrayList’s <code>hasNext()</code> only checks <code>cursor != size</code>. Removing B makes size 2, equal to the cursor, so the loop ends silently and <strong>C is never visited</strong>. The snippet is from class <code>Itr</code> in JDK 21’s <code>ArrayList.java</code>. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1 — iterators and modCount</a>.</p>
<p><strong>Common mistake:</strong> Thinking CME needs several threads, or "no error means correct".</p>
<h4>Q 22. How does <code>HashSet</code> detect duplicates?</h4>
<p><strong>Model answer:</strong> It uses a <code>HashMap</code> internally, with elements as keys. <code>hashCode</code> picks the bucket, <code>equals</code> confirms. <code>add</code> returns <code>false</code> if present.</p>
<pre><code class="language-java">Set&lt;String&gt; set = new HashSet&lt;&gt;();
System.out.println("add SE1  -&gt; " + set.add("SE1"));
System.out.println("add SE1  -&gt; " + set.add("SE1"));
var f = HashSet.class.getDeclaredField("map");
f.setAccessible(true);
System.out.println("inside HashSet: " + f.get(set).getClass().getName() + " " + ((Map&lt;?, ?&gt;) f.get(set)).keySet());</code></pre><pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 05-collections.java</code></pre><div class="out">add SE1  -&gt; true
add SE1  -&gt; false
inside HashSet: java.util.HashMap [SE1]</div>
<p><strong>Follow-up — why:</strong> <em>How would you prove "it is a HashMap inside"?</em> Read the <code>map</code> field by reflection, with <code>--add-opens</code> because module <code>java.base</code> is strongly encapsulated. For learning only, not for production. HashMap internals: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">lesson 3.2</a>.</p>
<p><strong>Common mistake:</strong> Saying "HashSet keeps insertion order". It promises no order.</p>

<h3>G. Exceptions (Q23–25)</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">try</span><span class="lz-t">Run the code</span><span class="lz-d">May return or throw.</span></div><div class="lz-step"><span class="lz-k">close resources</span><span class="lz-t">Reverse of opening</span><span class="lz-d">try-with-resources only.</span></div><div class="lz-step"><span class="lz-k">catch</span><span class="lz-t">Handle</span><span class="lz-d">The branch matching the type.</span></div><div class="lz-step"><span class="lz-k">finally</span><span class="lz-t">Clean up</span><span class="lz-d">Runs before leaving the block.</span></div></div>
<h4>Q 23. Does <code>finally</code> always run? What do these methods return?</h4>
<p><strong>Model answer:</strong> It runs when control leaves <code>try</code> normally, by <code>return</code> or by exception. It does not run if the JVM stops first, such as <code>System.exit</code> inside try or the process getting <code>kill -9</code>.</p>
<pre><code class="language-java">static int lost() {
    try { throw new IllegalStateException("db down"); }
    finally { return 0; }
}
static int snapshot() {
    int x = 1;
    try { return x; }
    finally { x = 2; }
}

System.out.println("lost()     = " + lost());
System.out.println("snapshot() = " + snapshot());</code></pre><div class="out">lost()     = 0
snapshot() = 1</div>
<p><strong>Follow-up — why:</strong> <em>Why does <code>lost()</code> throw nothing and <code>snapshot()</code> return 1?</em> A <code>return</code> in finally replaces any pending result, exceptions included. In <code>snapshot()</code> the return value was evaluated and saved before finally ran; changing <code>x</code> later does not change it. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1 — exceptions in depth</a>.</p>
<p><strong>Common mistake:</strong> <code>return</code> in finally: the "db down" error vanishes without trace.</p>
<h4>Q 24. In what order does try-with-resources close? What if both the body and <code>close()</code> throw?</h4>
<p><strong>Model answer:</strong> In reverse order of opening. The body’s exception is primary; exceptions from <code>close()</code> are attached as suppressed and read with <code>getSuppressed()</code>.</p>
<pre><code class="language-java">static class Res implements AutoCloseable {
    final String n;
    Res(String n) { this.n = n; System.out.println("open  " + n); }
    public void close() { System.out.println("close " + n); throw new IllegalStateException("close failed " + n); }
}

try (Res a = new Res("connection"); Res b = new Res("statement")) {
    throw new RuntimeException("query failed");
} catch (RuntimeException e) {
    System.out.println("caught: " + e.getMessage());
    for (Throwable t : e.getSuppressed())
        System.out.println("  suppressed: " + t.getMessage());
}</code></pre><div class="out">open  connection
open  statement
close statement
close connection
caught: query failed
  suppressed: close failed statement
  suppressed: close failed connection</div>
<p><strong>Follow-up — why:</strong> <em>Why reverse order?</em> Later resources usually depend on earlier ones: a statement depends on a connection. Close the dependant first. The class must implement <code>AutoCloseable</code>.</p>
<p><strong>Common mistake:</strong> Hand-writing <code>finally { x.close(); }</code> and letting the close error overwrite the original.</p>
<h4>Q 25. May an overriding method throw a broader checked exception? What about errors in static initialisation?</h4>
<p><strong>Model answer:</strong> Not broader: for checked exceptions it may only declare the same type, a narrower one (a subclass), or nothing. The rule <strong>applies only to checked exceptions</strong>: an overriding method may declare or throw any unchecked exception (<code>RuntimeException</code>, <code>Error</code>), even if the parent method declares none. An error in static initialisation gives <code>ExceptionInInitializerError</code>; later uses of the class give <code>NoClassDefFoundError</code>.</p>
<pre><code class="language-java">class Base { void load() throws IOException { } }
class Sub extends Base { @Override void load() throws Exception { } }

static class Broken { static int port = Integer.parseInt("eighty"); }

for (int i = 1; i &lt;= 2; i++) {
    try { System.out.println(Broken.port); }
    catch (Throwable t) { System.out.println("try " + i + ": " + t.getClass().getSimpleName()); }
}</code></pre><div class="out">err/CompileErrors.java:6: error: load() in Sub cannot override load() in Base
class Sub extends Base { @Override void load() throws Exception { } }
                                        ^
  overridden method does not throw Exception</div><div class="out">try 1: ExceptionInInitializerError
try 2: NoClassDefFoundError</div>
<p><strong>Follow-up — why:</strong> <em>Why that rule?</em> Code calling through the parent type only prepares for what the parent declares. A broader child would break that promise. A class that failed to initialise is marked erroneous and is not retried.</p>
<p><strong>Common mistake:</strong> Reading only the <code>NoClassDefFoundError</code> and hunting for a missing jar. Scroll up for the first <code>ExceptionInInitializerError</code>. Syntax review: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-6-1-ngoai-le">PRO192 6.1</a>.</p>

<h3>How it is done at a company</h3>
<ul>
<li>In code review the mistakes of Q8, 12, 13, 20, 21 and 23 get flagged: <code>==</code> on objects, wrong key type, removing while iterating, <code>return</code> in finally. Static analysis tools and IDE warnings catch many of them.</li>
<li>Fix one Java version for the team: set <code>release</code> in the build tool and use the same version in the Docker image. Run <code>java -version</code> inside the container before blaming the code.</li>
<li>Never return stack traces to clients: attackers learn class names, libraries and internal paths. Log the details, return an error code.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>After single questions, interviewers often chain them. Three by level:</p>
<p><strong>(Fresher)</strong> "Tell me about a bug caused by <code>==</code>." <em>Model:</em> symptom, code, how you found it, fix; if you never had one, say so and describe the Q12 experiment. <em>Follow-up:</em> why did tests miss it? The test data was inside the cache. <em>Mistake:</em> inventing an incident.</p>
<p><strong>(1–2 years)</strong> "What if you mutate a field of an object used as a HashMap key?" <em>Model:</em> if the field is used in <code>hashCode</code>/<code>equals</code>, the hash usually changes and lookup may fail although the entry is still in the map. A field used by neither has no effect. <em>Follow-up:</em> why is it not moved? The map is never told the object changed. <em>Mistake:</em> saying the map throws.</p>
<p><strong>(3–4 years)</strong> "A service in Docker dies from memory exhaustion. What do you distinguish first?" <em>Model:</em> the JVM throwing OutOfMemoryError (there is a Java log) versus the operating system killing the container for exceeding its limit (no Java exception). <em>Follow-up:</em> why is <code>-Xmx</code> equal to the container limit risky? Besides the heap there are stacks, Metaspace and native memory. <em>Mistake:</em> only suggesting more RAM. Chapter 12 covers this; the next 25 questions are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">lesson 13.2</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<p>The two complete files for steps 2–4. Create an empty folder and copy each block into a file with the name given.</p>
<p><strong>File <code>03-wrapper.java</code>:</strong></p>
<pre><code class="language-java">import java.util.*;

class Wrappers {
    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println("127 == 127       : " + (a == b));
        System.out.println("128 == 128       : " + (c == d));
        System.out.println("c.equals(d)      : " + c.equals(d));
        System.out.println("c == 128         : " + (c == 128));

        Long id = 1L;
        System.out.println("id.equals(1)     : " + id.equals(1));
        System.out.println("id.equals(1L)    : " + id.equals(1L));
        Map&lt;Long, String&gt; users = new HashMap&lt;&gt;();
        users.put(1L, "Cuong");
        System.out.println("users.get(1)     : " + users.get(1));
        System.out.println("users.get(1L)    : " + users.get(1L));

        short s = 1;
        s += 40000;
        System.out.println("short s += 40000 : " + s);

        try { int score = users.size() &gt; 0 ? new HashMap&lt;String, Integer&gt;().get("x") : 0; System.out.println(score); }
        catch (NullPointerException e) { System.out.println("NPE: " + e.getMessage()); }
    }
}</code></pre>
<p><strong>File <code>05-collections.java</code>:</strong></p>
<pre><code class="language-java">import java.util.*;

class Collections13 {
    public static void main(String[] args) throws Exception {
        List&lt;Integer&gt; nums = new ArrayList&lt;&gt;(List.of(10, 20, 30));
        nums.remove(1);
        System.out.println("remove(1)                  -&gt; " + nums);
        nums.remove(Integer.valueOf(10));
        System.out.println("remove(Integer.valueOf(10)) -&gt; " + nums);

        for (String victim : new String[] {"A", "B", "C"}) {
            List&lt;String&gt; l = new ArrayList&lt;&gt;(List.of("A", "B", "C"));
            List&lt;String&gt; seen = new ArrayList&lt;&gt;();
            try {
                for (String x : l) { seen.add(x); if (x.equals(victim)) l.remove(x); }
                System.out.println("remove " + victim + ": no error, visited " + seen + ", list " + l);
            } catch (ConcurrentModificationException e) {
                System.out.println("remove " + victim + ": " + e.getClass().getSimpleName() + ", visited " + seen);
            }
        }

        Set&lt;String&gt; set = new HashSet&lt;&gt;();
        System.out.println("add SE1  -&gt; " + set.add("SE1"));
        System.out.println("add SE1  -&gt; " + set.add("SE1"));
        var f = HashSet.class.getDeclaredField("map");
        f.setAccessible(true);
        System.out.println("inside HashSet: " + f.get(set).getClass().getName() + " " + ((Map&lt;?, ?&gt;) f.get(set)).keySet());

        String[] arr = {"x", "y"};
        List&lt;String&gt; view = Arrays.asList(arr);
        arr[0] = "CHANGED";
        System.out.println("asList view = " + view);
        try { view.add("z"); } catch (UnsupportedOperationException e) { System.out.println("asList add  -&gt; UnsupportedOperationException"); }
        try { List.of("x").set(0, "y"); } catch (UnsupportedOperationException e) { System.out.println("List.of set -&gt; UnsupportedOperationException"); }
    }
}</code></pre>
<div class="callout ok"><ol>
<li>Pick any 5 questions, hide the answers, record about a minute for each, including the "why".</li>
<li>Retype the <code>03-wrapper.java</code> file printed above, write your predicted output on paper, then run <code>java 03-wrapper.java</code>.</li>
<li>Run <code>java -XX:AutoBoxCacheMax=1000 03-wrapper.java</code> and see how the <code>128 == 128</code> line changes.</li>
<li>Copy the <code>05-collections.java</code> file above, then change it to remove B with <code>removeIf</code>: replace the whole for-each loop inside <code>try</code> with <code>l.removeIf(x -&gt; x.equals("B"));</code> and look only at the <code>remove B</code> line (<code>victim</code> no longer decides what is removed, and <code>seen</code> stays empty). Then run <code>java --add-opens java.base/java.util=ALL-UNNAMED 05-collections.java</code>.</li>
</ol><p><strong>Done when:</strong> you can explain why <code>128 == 128</code> prints <code>true</code> in step 3, the list is <code>[A, C]</code> after <code>removeIf</code>, and no recording merely recites a definition.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bytecode</span><span class="v">Instructions for the JVM, stored in .class files.</span></div>
<div class="kv"><span class="k">Heap</span><span class="v">Shared area where objects and arrays live.</span></div>
<div class="kv"><span class="k">Stack frame</span><span class="v">Holds the locals of one method call.</span></div>
<div class="kv"><span class="k">String pool</span><span class="v">Equal constant strings share one object.</span></div>
<div class="kv"><span class="k">Autoboxing / unboxing</span><span class="v">Implicit conversion between primitives and wrappers.</span></div>
<div class="kv"><span class="k">Method hiding</span><span class="v">A subclass static with the parent’s signature.</span></div>
<div class="kv"><span class="k">Suppressed exception</span><span class="v">A secondary error attached to the primary one.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Answer in four steps: definition, mechanism, evidence, limit.</li>
<li>javac produces bytecode, the JVM interprets and JIT-compiles; a class newer than the JVM will not run.</li>
<li>Java passes by value; GC is based on reachability from roots.</li>
<li>Compare content with <code>equals</code>; caches and pools make <code>==</code> right only by luck.</li>
<li>static cannot be overridden; final locks the variable, not the object.</li>
<li>No <code>return</code> in finally, no removal inside for-each.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Java Language Specification, SE 21</span><span class="lc-sub">The language rules: comparison, boxing, class initialisation, try/finally.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/index.html" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Java Virtual Machine Specification, SE 21</span><span class="lc-sub">Run-time data areas, class file format and bytecode instructions.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener"><span class="lc-ico">🧵</span><span class="lc-body"><span class="lc-title">JEP 280 — Indify String Concatenation</span><span class="lc-sub">Why + became invokedynamic.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.1 · Phỏng vấn fresher</span>
<h2>Ở vòng fresher, câu trả lời đạt là câu nói được định nghĩa, cơ chế, bằng chứng chạy thật và trụ được qua một câu "vì sao"</h2>
<p class="lead">Đây là 25 câu Java Core mức thực tập và fresher (người mới ra trường). Mỗi câu có câu trả lời mẫu, một câu đào sâu kèm đáp án, và lỗi hay gặp. Hầu hết có đoạn mã đã chạy thật trên JDK 21.0.9 để bạn gõ lại và tự thấy.</p>

<h3>Cách dùng ngân hàng câu hỏi này</h3>
<p>Liên tưởng: học phỏng vấn giống học lái xe. Đọc luật chưa đủ, phải ngồi vào ghế. Với mỗi câu, bạn <strong>che đáp án</strong>, nói thành tiếng khoảng một phút, rồi mới đọc. Sau đó gõ đoạn mã, <strong>đoán output trước khi chạy</strong>.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Định nghĩa</span><span class="lz-d">Một câu, bằng lời của bạn.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cơ chế</span><span class="lz-d">Bên dưới máy làm gì: vùng nhớ nào, hàm nào, lệnh bytecode nào.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Một ví dụ bạn đã chạy hoặc đã gặp trong đồ án.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giới hạn</span><span class="lz-d">Khi nào câu trên không còn đúng.</span></div></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">JVM và công cụ</div><div class="lz-nsub">Câu 1–3: JDK, bytecode, phiên bản class.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bộ nhớ</div><div class="lz-nsub">Câu 4–7: stack, heap, truyền tham số, GC, hai lỗi tràn.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">String</div><div class="lz-nsub">Câu 8–11: ==, pool, bất biến, nối chuỗi, switch.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lớp bao</div><div class="lz-nsub">Câu 12–14: Integer cache, Long, NullPointerException.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">final, static, abstract</div><div class="lz-nsub">Câu 15–18.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Collections</div><div class="lz-nsub">Câu 19–22.</div></div></div><div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Exception</div><div class="lz-nsub">Câu 23–25.</div></div></div></div>
<p>Chín câu về bốn tính chất OOP, abstract class so với interface, hợp đồng equals/hashCode, ArrayList so với LinkedList và các Map, checked so với unchecked, SOLID, IoC/DI, cấu trúc dự án và @Transactional <strong>không lặp lại ở đây</strong>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5 — Java, OOP và Spring Boot</a>: chín câu nói trên, kèm cách trả lời theo định nghĩa, cơ chế, ví dụ, đánh đổi. Hãy ôn bài đó trước; câu hỏi chương 1 ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-6-lab-1">Spring Boot 1.6 — lab và câu hỏi</a> cũng vậy.</p></div>
<p>Số liệu và output trong bài đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn có thể khác.</p>
<p>Muốn chạy lại: lưu đoạn mã vào một lớp có <code>main</code> rồi gõ <code>java TenTep.java</code> (JDK 11 trở lên chạy thẳng được một tệp nguồn). Các đoạn trong từng câu là trích đoạn; hai tệp đầy đủ dùng cho phần thực hành được in nguyên văn ở mục 🧪 Thực hành.</p>

<h3>A. JVM và công cụ (câu 1–3)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">JDK (bộ phát triển)</span><span class="lz-v">javac, javap, jcmd, jstack, jlink… cộng toàn bộ phần để chạy</span></div><div class="lz-layer"><span class="lz-k">Môi trường chạy (JRE)</span><span class="lz-v">JVM + thư viện chuẩn như java.base</span></div><div class="lz-layer"><span class="lz-k">JVM (máy ảo Java)</span><span class="lz-v">nạp tệp .class, kiểm tra, thông dịch, biên dịch JIT, thu gom rác</span></div><div class="lz-layer"><span class="lz-k">Hệ điều hành và CPU</span><span class="lz-v">mỗi nền tảng cần bản JVM riêng</span></div></div>
<h4>Câu 1. JDK, JRE và JVM khác nhau thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> JVM (Java Virtual Machine — máy ảo Java) là thứ thực thi bytecode. JRE (Java Runtime Environment — môi trường chạy) là JVM cộng thư viện chuẩn, đủ để chạy. JDK (Java Development Kit — bộ công cụ phát triển) là JRE cộng công cụ như <code>javac</code>.</p>

<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao máy JDK 21 của tôi không thấy thư mục <code>jre</code>?</em> Từ JDK 9, JDK được chia module và bố cục thư mục đổi, không còn thư mục <code>jre</code> con. Trên máy soạn, <code>java.home</code> chỉ có <code>bin, conf, jmods, lib…</code>. Cần một runtime gọn thì dựng bằng <code>jlink</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "JVM chạy tệp .java". JVM chạy bytecode trong tệp .class; lệnh <code>java Ten.java</code> vẫn biên dịch trong bộ nhớ rồi mới chạy.</p>
<h4>Câu 2. Java là ngôn ngữ biên dịch hay thông dịch?</h4>
<p><strong>Trả lời mẫu:</strong> Cả hai. <code>javac</code> dịch mã nguồn thành bytecode (mã trung gian). Lúc chạy, JVM HotSpot thông dịch bytecode, và phần chạy nhiều được JIT (Just-In-Time — biên dịch ngay lúc chạy) dịch tiếp thành mã máy.</p>

<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao không dịch thẳng ra mã máy từ đầu?</em> Bytecode không phụ thuộc CPU, nên một tệp .jar chạy được trên máy Mac của bạn lẫn VPS Linux. Dịch lúc chạy còn cho JIT biết nhánh nào thật sự chạy nhiều. Giá phải trả là thời gian khởi động nóng.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "Java chạy mọi nơi nên không cần gì thêm". Tệp class chạy mọi nơi, còn JVM thì mỗi nền tảng một bản. So với Node.js: bạn phát hành mã nguồn JavaScript và V8 cũng biên dịch lúc chạy; Java có thêm một bước biên dịch trước, bắt lỗi kiểu sớm.</p>
<p>Đọc thêm: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1 — bytecode và javap</a>.</p>
<h4>Câu 3. Chạy trên server báo <code>UnsupportedClassVersionError</code>. Chuyện gì xảy ra?</h4>
<p><strong>Trả lời mẫu:</strong> Tệp class được biên dịch cho bản Java mới hơn JVM đang chạy. Mỗi tệp class ghi "major version": 52 là Java 8, 61 là Java 17, 65 là Java 21. Sửa bằng cách nâng JVM trên server, hoặc biên dịch bằng <code>javac --release N</code>.</p>
<p>Tình huống: bạn viết trên JDK 21, phòng thi PRO192 chạy JDK 8. Dòng cuối là thử nghiệm sửa byte phiên bản thành 66 (Java 22) rồi chạy trên JDK 21. <code>Hello.java</code> in <code>Runtime.version().feature()</code>; <code>Hello8.java</code> chỉ in một chuỗi.</p><pre><code class="language-bash">$ javac -d build/v21 Hello.java
$ javap -v -cp build/v21 Hello | grep major
$ javac --release 8 -Xlint:-options -d build/v8 Hello.java
$ javac --release 8 -Xlint:-options -d build/v8 Hello8.java</code></pre><div class="out">$ javac -d build/v21 Hello.java
$ javap -v -cp build/v21 Hello | grep major
  major version: 65
$ javac --release 8 -Xlint:-options -d build/v8 Hello.java
Hello.java:3: error: cannot find symbol
        System.out.println("Hello from Java " + Runtime.version().feature());
                                                       ^
  symbol:   method version()
  location: class Runtime
1 error
$ javac --release 8 -Xlint:-options -d build/v8 Hello8.java
$ javap -v -cp build/v8 Hello8 | grep major
  major version: 52
$ java -cp build/v22 Hello
Error: LinkageError occurred while loading main class Hello
	java.lang.UnsupportedClassVersionError: Hello has been compiled by a more recent version of the Java Runtime (class file version 66.0), this version of the Java Runtime only recognizes class file versions up to 65.0</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao dùng <code>--release 8</code> chứ không chỉ <code>-source 8 -target 8</code>?</em> <code>--release</code> còn kiểm mã theo <strong>API</strong> của bản đó. Ở dưới, <code>Runtime.version()</code> (có từ Java 9) bị báo lỗi ngay khi biên dịch. Chỉ đặt source/target thì lỗi có thể đợi tới lúc chạy mới nổ.</p>
<p><strong>Lỗi hay gặp:</strong> Đổ cho "thiếu thư viện". Thiếu lớp là <code>ClassNotFoundException</code> hay <code>NoClassDefFoundError</code>, không phải lỗi này.</p>

<h3>B. Bộ nhớ (câu 4–7)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Stack của luồng main</span><span class="lz-v">khung của main: biến box (một tham chiếu), biến n = 5</span></div><div class="lz-layer"><span class="lz-k">Stack của luồng khác</span><span class="lz-v">mỗi luồng một stack riêng, luồng khác không thấy biến cục bộ này</span></div><div class="lz-layer"><span class="lz-k">Heap dùng chung</span><span class="lz-v">đối tượng Box, mảng, đối tượng String…</span></div><div class="lz-layer"><span class="lz-k">Metaspace</span><span class="lz-v">thông tin mô tả lớp (metadata)</span></div></div>
<h4>Câu 4. Biến cục bộ và đối tượng nằm ở đâu?</h4>
<p><strong>Trả lời mẫu:</strong> Biến cục bộ nằm trong frame (khung) trên stack của luồng. Đối tượng và mảng nằm trên heap (vùng cấp phát dùng chung). Biến cục bộ kiểu đối tượng chỉ giữ <strong>tham chiếu</strong>. Trường của đối tượng nằm trong chính đối tượng, kể cả khi là <code>int</code>.</p>

<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao nói "kiểu nguyên thuỷ luôn ở stack" là sai?</em> Chỗ ở do <em>biến đó thuộc về đâu</em>, không do kiểu: <code>int v</code> trong lớp <code>Box</code> nằm trên heap cùng đối tượng Box. Ngược lại, JIT có thể bỏ hẳn việc cấp phát một đối tượng không thoát khỏi phương thức (escape analysis — phân tích thoát) — đó là tối ưu, không phải luật của ngôn ngữ.</p>
<p><strong>Lỗi hay gặp:</strong> Trả lời "primitive ở stack, object ở heap" rồi dừng. Chi tiết: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3 — vùng nhớ và bố cục đối tượng</a>.</p>
<h4>Câu 5. Java truyền tham số kiểu gì?</h4>
<p><strong>Trả lời mẫu:</strong> Luôn <strong>truyền theo giá trị</strong> (pass-by-value). Với đối tượng, giá trị được sao chép là tham chiếu. Phương thức sửa được đối tượng chung, nhưng gán lại tham số không đổi biến của người gọi.</p>
<pre><code class="language-java">static class Box { int v; Box(int v) { this.v = v; } }
static void change(Box b) { b.v = 99; b = new Box(-1); }

Box box = new Box(1);
change(box);
System.out.println("box.v after change() = " + box.v);</code></pre><div class="out">box.v after change() = 99</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao <code>change()</code> đổi được <code>v</code> nhưng không thay được <code>box</code>?</em> Hai biến là hai bản sao của cùng một địa chỉ. <code>b.v = 99</code> đi theo địa chỉ tới đối tượng chung. <code>b = new Box(-1)</code> chỉ đổi bản sao trong frame của <code>change</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "object truyền theo tham chiếu". Xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3 — hợp đồng đối tượng</a>.</p>
<h4>Câu 6. Khi nào một đối tượng được thu gom? Hai đối tượng trỏ vòng vào nhau thì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Khi không còn đường đi tới nó từ các GC root (gốc: biến cục bộ đang sống, trường static của lớp đã nạp, luồng đang chạy…). Vòng tham chiếu không giữ được nhau nếu cả vòng đã bị cắt khỏi gốc.</p>
<pre><code class="language-java">Node a = new Node(), b = new Node();
a.other = b; b.other = a;
WeakReference&lt;Node&gt; watch = new WeakReference&lt;&gt;(a);
a = null; b = null;
System.gc();
System.out.println("cycle still alive?    = " + (watch.get() != null));</code></pre><div class="out">cycle still alive?    = false</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao JVM không đếm số tham chiếu?</em> Đếm tham chiếu thuần không dọn được vòng: mỗi bên vẫn có số đếm 1. GC của HotSpot dò khả năng đến được (reachability) từ gốc nên dọn được. <code>System.gc()</code> chỉ là lời đề nghị, đừng viết logic dựa vào nó.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "gán null là đối tượng bị xoá ngay". Gán null chỉ bỏ một đường đi; thu gom lúc nào do GC quyết. Output ở trên là một lần chạy.</p>
<h4>Câu 7. <code>StackOverflowError</code> khác <code>OutOfMemoryError</code> thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> StackOverflowError: stack của một luồng quá sâu, thường do đệ quy thiếu điểm dừng. OutOfMemoryError: JVM không cấp được bộ nhớ, ví dụ heap đầy. Cả hai là <code>Error</code> (lỗi nghiêm trọng của JVM), không phải <code>Exception</code> (ngoại lệ).</p>
<pre><code class="language-java">static int depth = 0;
static void down() { depth++; down(); }

try { down(); }
catch (StackOverflowError e) { System.out.println("caught " + e.getClass().getSimpleName() + ", depth &gt; 1000? " + (depth &gt; 1000)); }

try { long[] huge = new long[Integer.MAX_VALUE - 8]; System.out.println(huge.length); }
catch (OutOfMemoryError e) { System.out.println("caught " + e.getClass().getSimpleName() + ": " + e.getMessage()); }</code></pre><div class="out">caught StackOverflowError, depth &gt; 1000? true
caught OutOfMemoryError: Java heap space</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Bắt được bằng <code>catch</code>, vậy có nên bắt không?</em> Bắt được về mặt cú pháp, nhưng chương trình có thể đang ở trạng thái dở dang. Đừng bắt để chạy tiếp như không có gì; hãy sửa đệ quy hoặc tìm chỗ giữ bộ nhớ. <code>catch (Exception e)</code> không bắt được hai lỗi này.</p>
<p><strong>Lỗi hay gặp:</strong> Chữa StackOverflowError bằng cách tăng <code>-Xmx</code>. <code>-Xmx</code> là cỡ heap; cỡ stack mỗi luồng là <code>-Xss</code>, và tăng nó cũng không chữa đệ quy vô hạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đối tượng còn tham chiếu thì chắc chắn còn cần".</strong> GC chỉ biết "còn đến được", không biết "còn dùng". Một <code>static List</code> chỉ thêm mà không xoá sẽ giữ mọi thứ mãi — đó là rò rỉ bộ nhớ trong Java.</p></div>

<h3>C. String (câu 8–11)</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">"java"</span><span class="lz-t">Hằng trong pool</span><span class="lz-d">Chuỗi literal (viết thẳng trong mã) giống nhau dùng chung một đối tượng.</span></div><div class="lz-step"><span class="lz-k">new String("java")</span><span class="lz-t">Đối tượng mới</span><span class="lz-d">Nội dung giống, địa chỉ khác.</span></div><div class="lz-step"><span class="lz-k">half + "va"</span><span class="lz-t">Ghép lúc chạy</span><span class="lz-d">Tạo chuỗi mới, không tự vào pool.</span></div><div class="lz-step"><span class="lz-k">intern()</span><span class="lz-t">Hỏi lại pool</span><span class="lz-d">Trả về đại diện trong pool.</span></div></div>
<h4>Câu 8. <code>==</code> và <code>equals</code> với String cho gì?</h4>
<p><strong>Trả lời mẫu:</strong> <code>==</code> so hai tham chiếu có cùng trỏ một đối tượng không. <code>equals</code> của String so nội dung. So chuỗi thì dùng <code>equals</code> hoặc <code>Objects.equals</code>.</p>
<pre><code class="language-java">String a = "java";
String b = "java";
String c = new String("java");
String half = "ja";
String d = half + "va";
String e = "ja" + "va";
System.out.println("a == b          : " + (a == b));
System.out.println("a == c          : " + (a == c));
System.out.println("a.equals(c)     : " + a.equals(c));
System.out.println("a == d          : " + (a == d));
System.out.println("a == e          : " + (a == e));
System.out.println("a == d.intern() : " + (a == d.intern()));</code></pre><div class="out">a == b          : true
a == c          : false
a.equals(c)     : true
a == d          : false
a == e          : true
a == d.intern() : true</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao <code>a == e</code> đúng mà <code>a == d</code> sai?</em> <code>"ja" + "va"</code> là biểu thức hằng, <code>javac</code> gộp sẵn thành <code>"java"</code> nên lấy từ pool. <code>half</code> không phải <code>final</code> nên <code>half + "va"</code> được ghép lúc chạy thành đối tượng mới.</p>
<p><strong>Lỗi hay gặp:</strong> "== so địa chỉ nên luôn false với chuỗi". Với literal nó lại true, vì thế lỗi lọt qua test rồi nổ khi chuỗi đến từ request. Giống góc nhìn của bạn: JavaScript <code>===</code> so chuỗi theo nội dung, Java <code>==</code> thì không.</p>
<h4>Câu 9. String bất biến nghĩa là gì?</h4>
<p><strong>Trả lời mẫu:</strong> Bất biến (immutable): đã tạo thì nội dung không đổi. <code>toUpperCase()</code>, <code>replace()</code>, <code>trim()</code> trả về chuỗi kết quả; chúng không sửa chuỗi cũ.</p>
<pre><code class="language-java">String s = "fpt";
s.toUpperCase();
System.out.println("s after toUpperCase() = " + s);</code></pre><div class="out">s after toUpperCase() = fpt</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao thiết kế như vậy?</em> Để pool dùng chung được an toàn; để chuỗi đã kiểm (đường dẫn, tên người dùng) không bị đổi sau lưng; để nhiều luồng đọc không cần khoá; và để lưu sẵn mã băm. Chi tiết: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2 — String từ bên trong</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Gọi <code>s.toUpperCase();</code> mà không nhận kết quả. Cũng đừng nhầm: biến <code>String s</code> vẫn gán lại được; bất biến là đối tượng, không phải biến.</p>
<h4>Câu 10. Khi nào dùng <code>StringBuilder</code> thay cho <code>+</code>? Còn <code>StringBuffer</code>?</h4>
<p><strong>Trả lời mẫu:</strong> Một biểu thức nối đơn thì <code>+</code> ổn. Nối dồn trong vòng lặp thì dùng <code>StringBuilder</code>, vì mỗi lần <code>s += x</code> tạo chuỗi mới và chép lại phần cũ. <code>StringBuffer</code> giống StringBuilder nhưng phương thức có <code>synchronized</code>.</p>
<pre><code class="language-java">public class Compiled {
    static String join(String name, int n) { return "user=" + name + ";n=" + n; }
    static int command(String cmd) {
        switch (cmd) {
            case "Aa": return 1;
            case "BB": return 2;
            default: return 0;
        }
    }
}</code></pre><pre><code class="language-bash">javac -d build Compiled.java
javap -c -p -cp build Compiled</code></pre><div class="out">  static java.lang.String join(java.lang.String, int);
    Code:
       0: aload_0
       1: iload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
       7: areturn</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Dấu <code>+</code> được biên dịch thành gì trên Java 9 trở lên?</em> Một lệnh <code>invokedynamic</code> gọi <code>makeConcatWithConstants</code> (JEP 280), để thư viện chọn cách ghép lúc chạy. Câu "javac đổi + thành StringBuilder" là mô tả của bản Java cũ.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "luôn phải dùng StringBuilder". Với một dòng nối vài biến, <code>+</code> dễ đọc hơn.</p>
<h4>Câu 11. <code>switch</code> trên String chạy thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> Trình biên dịch dùng <code>hashCode()</code> để nhảy tới nhánh ứng viên, rồi gọi <code>equals()</code> để xác nhận. Chuỗi <code>null</code> đưa vào <code>switch</code> kiểu này ném <code>NullPointerException</code>.</p>
<pre><code class="language-java">switch (cmd) {
    case "Aa": return 1;
    case "BB": return 2;
    default: return 0;
}</code></pre><div class="out">  static int command(java.lang.String);
    Code:
       0: aload_0
       1: astore_1
       2: iconst_m1
       3: istore_2
       4: aload_1
       5: invokevirtual #11                 // Method java/lang/String.hashCode:()I
       8: lookupswitch  { // 1
                  2112: 28
               default: 53
          }
      28: aload_1
      29: ldc           #17                 // String BB
      31: invokevirtual #19                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      34: ifeq          42
      37: iconst_1
      38: istore_2
      39: goto          53
      42: aload_1
      43: ldc           #23                 // String Aa
      45: invokevirtual #19                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      48: ifeq          53
      51: iconst_0
      52: istore_2
      53: iload_2</div><pre><code class="language-java">System.out.println("&#92;"Aa&#92;".hashCode() = " + "Aa".hashCode() + ", &#92;"BB&#92;".hashCode() = " + "BB".hashCode());</code></pre><div class="out">"Aa".hashCode() = 2112, "BB".hashCode() = 2112</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao đã băm rồi còn phải <code>equals</code>?</em> Hai chuỗi khác nhau có thể cùng mã băm: <code>"Aa"</code> và <code>"BB"</code> đều là 2112. Bytecode ở trên có một nhãn 2112 và hai lần <code>equals</code>. Đây cũng là lý do kẻ xấu có thể cố tạo nhiều khoá trùng băm gửi lên server (hash flooding); phòng bằng giới hạn số tham số và cỡ request.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "hashCode khác nhau cho mọi chuỗi".</p>

<h3>D. Lớp bao (câu 12–14)</h3>
<table><thead><tr><th>Biểu thức</th><th>Cái được so</th><th>Kết quả</th></tr></thead><tbody><tr><td><code>Integer == Integer</code></td><td>hai tham chiếu</td><td>phụ thuộc có chung đối tượng không</td></tr><tr><td><code>Integer == int</code></td><td>mở hộp rồi so số</td><td>so giá trị (null thì ném NPE)</td></tr><tr><td><code>a.equals(b)</code></td><td>kiểu rồi tới giá trị</td><td>khác kiểu là false</td></tr></tbody></table>
<h4>Câu 12. Vì sao <code>127 == 127</code> đúng mà <code>128 == 128</code> sai với <code>Integer</code>?</h4>
<p><strong>Trả lời mẫu:</strong> Autoboxing (tự đóng hộp) gọi <code>Integer.valueOf</code>. Hàm này trả đối tượng có sẵn trong cache cho −128 đến 127 (mặc định); ngoài khoảng đó mã nguồn gọi <code>new Integer</code>, nên <code>==</code> so hai đối tượng khác nhau.</p>
<pre><code class="language-java">Integer a = 127, b = 127, c = 128, d = 128;
System.out.println("127 == 127       : " + (a == b));
System.out.println("128 == 128       : " + (c == d));
System.out.println("c.equals(d)      : " + c.equals(d));
System.out.println("c == 128         : " + (c == 128));</code></pre><div class="out">127 == 127       : true
128 == 128       : false
c.equals(d)      : true
c == 128         : true</div><pre><code class="language-java">public static Integer valueOf(int i) {
    if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
        return IntegerCache.cache[i + (-IntegerCache.low)];
    return new Integer(i);
}</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Cận 127 có cố định không?</em> Cận dưới cố định; cận trên chỉnh được bằng <code>-XX:AutoBoxCacheMax=n</code>. Vì vậy mã dựa vào <code>==</code> có thể đổi hành vi theo cấu hình. Đoạn trích là <code>Integer.valueOf</code> trong <code>Integer.java</code> của JDK 21. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1 — nguyên thuỷ và lớp bao</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Nhớ "128 trở lên là sai" mà quên cách sửa: dùng <code>equals</code>.</p>
<h4>Câu 13. <code>Map&lt;Long, String&gt;</code> đã put khoá <code>1L</code>, sao <code>get(1)</code> trả null?</h4>
<p><strong>Trả lời mẫu:</strong> <code>get</code> nhận <code>Object</code>. Số <code>1</code> được đóng hộp thành <code>Integer</code>, mà <code>Integer(1)</code> không bằng <code>Long(1)</code>. Trình biên dịch không báo gì.</p>
<pre><code class="language-java">Long id = 1L;
System.out.println("id.equals(1)     : " + id.equals(1));
System.out.println("id.equals(1L)    : " + id.equals(1L));
Map&lt;Long, String&gt; users = new HashMap&lt;&gt;();
users.put(1L, "Cuong");
System.out.println("users.get(1)     : " + users.get(1));
System.out.println("users.get(1L)    : " + users.get(1L));</code></pre><div class="out">id.equals(1)     : false
id.equals(1L)    : true
users.get(1)     : null
users.get(1L)    : Cuong</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao <code>put(1, …)</code> bị lỗi biên dịch còn <code>get(1)</code> thì không?</em> <code>put(K key, V value)</code> bắt đúng kiểu khoá; <code>get(Object key)</code> nhận mọi đối tượng. Tình huống thật: id kiểu <code>Long</code> trong entity, còn giá trị bạn đem tra lại là <code>int</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ Java tự nới <code>int</code> thành <code>Long</code>. Không: nới kiểu rồi đóng hộp không xảy ra cùng lúc.</p>
<h4>Câu 14. <code>NullPointerException</code> có thể đến từ dòng không có dấu chấm nào không?</h4>
<p><strong>Trả lời mẫu:</strong> Có, khi unboxing (mở hộp). Dòng <code>int y = n + 1;</code> không có dấu chấm nào, nhưng với <code>Integer n = null</code> trình biên dịch tự chèn lời gọi <code>n.intValue()</code> nên ném NPE. Đem <code>Integer</code> null gán thẳng vào <code>int</code> cũng vậy. Toán tử <code>? :</code> là một chỗ mở hộp khó thấy khác (đoạn thứ hai; <code>users</code> là map ở câu 13).</p>
<pre><code class="language-java">Integer n = null;
try {
    int y = n + 1;
    System.out.println(y);
} catch (NullPointerException e) {
    System.out.println("NPE without a dot: " + e.getClass().getSimpleName());
}</code></pre><div class="out">NPE without a dot: NullPointerException</div><pre><code class="language-java">try { int score = users.size() &gt; 0 ? new HashMap&lt;String, Integer&gt;().get("x") : 0; System.out.println(score); }
catch (NullPointerException e) { System.out.println("NPE: " + e.getMessage()); }</code></pre><div class="out">NPE: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.HashMap.get(Object)" is null</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Ở đoạn thứ hai không có phép tính nào, sao <code>get("x")</code> trả null lại gây NPE?</em> Khi một nhánh của <code>? :</code> có kiểu <code>int</code> (ở đây là <code>0</code>) và nhánh kia là <code>Integer</code>, cả biểu thức có kiểu <code>int</code> (JLS §15.25). Vì vậy nếu nhánh <code>Integer</code> được chọn, JVM gọi <code>intValue()</code> trên nó ngay, trước cả khi gán vào <code>score</code>; <code>get("x")</code> trả null nên NPE. Thông báo lỗi ở trên chỉ đúng điều này. Việc đổi kiểu biến nhận thành <code>Integer score</code> chưa đủ, vì kiểu của <code>? :</code> do hai nhánh quyết định; viết nhánh kia là <code>Integer.valueOf(0)</code> thì biểu thức mới giữ kiểu <code>Integer</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Chỉ soi các chỗ có dấu chấm khi đọc stack trace, bỏ qua phép mở hộp ngầm.</p>
<h4>Mục phụ — <code>+=</code> tự ép kiểu nên tràn số lặng lẽ</h4>
<p><strong>Hỏi thêm:</strong> <code>s += 40000</code> biên dịch được còn <code>s = s + 1</code> thì không, vì sao?</p>
<p><code>s + 1</code> có kiểu <code>int</code>, gán vào <code>short</code> cần ép kiểu nên trình biên dịch báo lỗi. Toán tử gộp <code>+=</code> tự ép ngầm về <code>short</code>, nên tràn số xảy ra lặng lẽ: kết quả -25535. Đừng tin rằng trình biên dịch chặn mọi phép gán làm mất dữ liệu.</p>
<pre><code class="language-java">short s = 1;
s += 40000;
System.out.println("short s += 40000 : " + s);</code></pre><div class="out">short s += 40000 : -25535</div><pre><code class="language-java">s = s + 1;</code></pre><div class="out">err/CompileErrors.java:11: error: incompatible types: possible lossy conversion from int to short
        s = s + 1;
              ^</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — test với id nhỏ rồi yên tâm.</strong> So <code>Long id1 == Long id2</code> chạy đúng với dữ liệu mẫu id 1, 2, 3 và sai khi id vượt 127. Dùng <code>Objects.equals(id1, id2)</code>.</p></div>

<h3>E. final, static, abstract (câu 15–18)</h3>
<table><thead><tr><th>Từ khoá</th><th>Trên biến/trường</th><th>Trên phương thức</th><th>Trên lớp</th></tr></thead><tbody><tr><td><code>final</code></td><td>gán một lần</td><td>không ghi đè được</td><td>không kế thừa được</td></tr><tr><td><code>static</code></td><td>thuộc về lớp</td><td>gọi qua lớp, không ghi đè</td><td>chỉ dùng cho lớp lồng</td></tr><tr><td><code>abstract</code></td><td>không áp dụng</td><td>chưa có thân</td><td>không tạo trực tiếp được</td></tr></tbody></table>
<h4>Câu 15. Danh sách khai báo <code>final</code> có thêm phần tử được không?</h4>
<p><strong>Trả lời mẫu:</strong> Được. <code>final</code> chỉ cấm gán biến sang đối tượng khác; nội dung đối tượng vẫn đổi được. Muốn không sửa được thì dùng <code>List.of</code> hoặc <code>List.copyOf</code>.</p>
<pre><code class="language-java">final List&lt;String&gt; names = new ArrayList&lt;&gt;();
names.add("An");
System.out.println("final list = " + names);</code></pre><div class="out">final list = [An]</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vậy <code>final</code> có ích gì cho đa luồng?</em> Trường <code>final</code> được gán xong trong constructor có bảo đảm nhìn thấy đúng ở luồng khác, miễn <code>this</code> không bị lộ trong lúc dựng. Đó là ngữ nghĩa của mô hình bộ nhớ (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">bài 8.2</a>).</p>
<p><strong>Lỗi hay gặp:</strong> Nói "final làm đối tượng bất biến". Đoạn mã ở trên: sau khi <code>add</code>, danh sách <code>final</code> in ra <code>final list = [An]</code>.</p>
<h4>Câu 16. Phương thức <code>static</code> có ghi đè được không? Đoạn sau in gì?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Lớp con khai cùng chữ ký chỉ <strong>che</strong> (hiding) phương thức cha. Gọi static được chọn lúc biên dịch theo kiểu khai báo; gọi phương thức thường được chọn lúc chạy theo kiểu thật.</p>
<pre><code class="language-java">class Parent {
    static String kind() { return "Parent.kind"; }
    String name() { return "Parent.name"; }
}
class Child extends Parent {
    static String kind() { return "Child.kind"; }
    @Override String name() { return "Child.name"; }
}

Parent p = new Child();
System.out.println("p.kind() = " + p.kind());
System.out.println("p.name() = " + p.name());</code></pre><div class="out">p.kind() = Parent.kind
p.name() = Child.name</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao static không đa hình được?</em> Đa hình cần một đối tượng để biết kiểu thật. Phương thức static thuộc về lớp, không có <code>this</code>; bytecode dùng <code>invokestatic</code> thay vì <code>invokevirtual</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Đoán <code>Child.kind</code> vì đối tượng là Child. Luôn gọi static qua tên lớp để khỏi nhầm.</p>
<h4>Câu 17. Khối <code>static</code> chạy khi nào?</h4>
<p><strong>Trả lời mẫu:</strong> Khi lớp được khởi tạo, một lần: lúc tạo đối tượng đầu tiên, gọi phương thức static, hoặc đọc/ghi trường static không phải hằng biên dịch.</p>
<pre><code class="language-java">class Config {
    static final String APP = "CTCache";
    static final long STARTED = System.nanoTime();
    static { System.out.println("  &gt;&gt; Config initialized"); }
}

System.out.println("read APP:");
System.out.println("  " + Config.APP);
System.out.println("read STARTED:");
boolean positive = Config.STARTED != 0;
System.out.println("  done " + positive);</code></pre><div class="out">read APP:
  CTCache
read STARTED:
  &gt;&gt; Config initialized
  done true</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao đọc <code>APP</code> không làm khối static chạy?</em> <code>APP</code> là <code>static final</code> kiểu String gán bằng literal, tức hằng lúc biên dịch: giá trị được chép vào nơi dùng. <code>STARTED</code> phải tính lúc chạy nên kích hoạt khởi tạo. Hệ quả: đổi hằng trong thư viện mà không biên dịch lại bên dùng thì bên đó vẫn thấy giá trị cũ.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "static chạy khi chương trình khởi động". Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">1.2 — nạp lớp</a>.</p>
<h4>Câu 18. Lớp abstract không tạo đối tượng được, sao lại có constructor?</h4>
<p><strong>Trả lời mẫu:</strong> Constructor của nó chạy khi tạo lớp con, để khởi tạo phần trạng thái của lớp cha. <code>new Shape()</code> bị trình biên dịch chặn.</p>
<pre><code class="language-java">abstract class Report {
    Report() { System.out.println("Report() sees title = " + title()); }
    abstract String title();
}
class SalesReport extends Report {
    private final String t;
    SalesReport() { super(); t = "Sales"; }
    @Override String title() { return t; }
}

SalesReport r = new SalesReport();
System.out.println("after constructor    = " + r.title());</code></pre><div class="out">Report() sees title = null
after constructor    = Sales</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Gọi phương thức abstract trong constructor cha thì sao?</em> Biên dịch được nhưng nguy hiểm: bản ghi đè của lớp con chạy <strong>trước</strong> khi trường của lớp con được gán. Dưới đây trường <code>final</code> vẫn in ra <code>null</code>. Đừng gọi phương thức ghi đè được từ constructor.</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ trường <code>final</code> thì lúc nào đọc cũng đã có giá trị. So sánh abstract class với interface: xem <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-5-1-abstract-interface">PRO192 5.1</a>.</p>

<h3>F. Collections (câu 19–22)</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cần thứ tự, cho trùng?</div><div class="lz-nsub">List — mặc định ArrayList.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần không trùng?</div><div class="lz-nsub">Set — HashSet; LinkedHashSet nếu giữ thứ tự chèn.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần tra theo khoá?</div><div class="lz-nsub">Map — HashMap; TreeMap nếu cần khoá được sắp.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần hàng đợi hoặc ngăn xếp?</div><div class="lz-nsub">Deque — ArrayDeque.</div></div></div></div>
<h4>Câu 19. Chọn List, Set hay Map thế nào? <code>Arrays.asList</code> và <code>List.of</code> khác gì?</h4>
<p><strong>Trả lời mẫu:</strong> Chọn theo câu hỏi mã cần trả lời (sơ đồ trên). <code>Arrays.asList</code> là khung nhìn cỡ cố định trên mảng: <code>set</code> được, <code>add</code> không. <code>List.of</code> không sửa được và không nhận null.</p>
<pre><code class="language-java">String[] arr = {"x", "y"};
List&lt;String&gt; view = Arrays.asList(arr);
arr[0] = "CHANGED";
System.out.println("asList view = " + view);
try { view.add("z"); } catch (UnsupportedOperationException e) { System.out.println("asList add  -&gt; UnsupportedOperationException"); }
try { List.of("x").set(0, "y"); } catch (UnsupportedOperationException e) { System.out.println("List.of set -&gt; UnsupportedOperationException"); }</code></pre><div class="out">asList view = [CHANGED, y]
asList add  -&gt; UnsupportedOperationException
List.of set -&gt; UnsupportedOperationException</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao sửa mảng làm list đổi theo?</em> <code>Arrays.asList</code> không chép dữ liệu, nó bọc chính mảng đó. Muốn tách rời: <code>new ArrayList&lt;&gt;(Arrays.asList(arr))</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ cái gì tên là List cũng <code>add</code> được.</p>
<h4>Câu 20. <code>nums.remove(1)</code> trên <code>List&lt;Integer&gt;</code> xoá cái gì?</h4>
<p><strong>Trả lời mẫu:</strong> Xoá phần tử ở <strong>chỉ số</strong> 1. Muốn xoá giá trị thì gọi <code>remove(Integer.valueOf(x))</code>.</p>
<pre><code class="language-java">List&lt;Integer&gt; nums = new ArrayList&lt;&gt;(List.of(10, 20, 30));
nums.remove(1);
System.out.println("remove(1)                  -&gt; " + nums);
nums.remove(Integer.valueOf(10));
System.out.println("remove(Integer.valueOf(10)) -&gt; " + nums);</code></pre><div class="out">remove(1)                  -&gt; [10, 30]
remove(Integer.valueOf(10)) -&gt; [30]</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Trình biên dịch chọn hàm nào, vì sao?</em> Có hai bản nạp chồng (overload): <code>remove(int)</code> và <code>remove(Object)</code>. Trình biên dịch ưu tiên bản khớp mà không cần đóng hộp, nên <code>remove(int)</code> thắng. Quyết định này xảy ra lúc biên dịch.</p>
<p><strong>Lỗi hay gặp:</strong> Trả lời "xoá số 1".</p>
<h4>Câu 21. Vừa duyệt for-each vừa xoá thì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Thường ném <code>ConcurrentModificationException</code> (CME) dù chỉ có một luồng. Dùng <code>removeIf</code> hoặc <code>Iterator.remove()</code>.</p>
<pre><code class="language-java">for (String victim : new String[] {"A", "B", "C"}) {
    List&lt;String&gt; l = new ArrayList&lt;&gt;(List.of("A", "B", "C"));
    List&lt;String&gt; seen = new ArrayList&lt;&gt;();
    try {
        for (String x : l) { seen.add(x); if (x.equals(victim)) l.remove(x); }
        System.out.println("remove " + victim + ": no error, visited " + seen + ", list " + l);
    } catch (ConcurrentModificationException e) {
        System.out.println("remove " + victim + ": " + e.getClass().getSimpleName() + ", visited " + seen);
    }
}</code></pre><div class="out">remove A: ConcurrentModificationException, visited [A]
remove B: no error, visited [A, B], list [A, C]
remove C: ConcurrentModificationException, visited [A, B, C]</div><pre><code class="language-java">public boolean hasNext() {
    return cursor != size;
}</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao xoá phần tử áp chót lại không ném lỗi?</em> <code>hasNext()</code> của ArrayList chỉ so <code>cursor != size</code>. Xoá B làm size còn 2, đúng bằng cursor, nên vòng lặp dừng im lặng và <strong>C không được duyệt</strong>. Đoạn trích lấy từ lớp <code>Itr</code> trong <code>ArrayList.java</code> JDK 21. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1 — iterator và modCount</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ CME chỉ xảy ra khi đa luồng, hoặc "không ném lỗi nghĩa là đúng".</p>
<h4>Câu 22. <code>HashSet</code> biết phần tử trùng bằng cách nào?</h4>
<p><strong>Trả lời mẫu:</strong> Nó dùng một <code>HashMap</code> bên trong, phần tử là khoá. <code>hashCode</code> chọn bucket (ngăn), <code>equals</code> xác nhận. <code>add</code> trả <code>false</code> nếu đã có.</p>
<pre><code class="language-java">Set&lt;String&gt; set = new HashSet&lt;&gt;();
System.out.println("add SE1  -&gt; " + set.add("SE1"));
System.out.println("add SE1  -&gt; " + set.add("SE1"));
var f = HashSet.class.getDeclaredField("map");
f.setAccessible(true);
System.out.println("inside HashSet: " + f.get(set).getClass().getName() + " " + ((Map&lt;?, ?&gt;) f.get(set)).keySet());</code></pre><pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 05-collections.java</code></pre><div class="out">add SE1  -&gt; true
add SE1  -&gt; false
inside HashSet: java.util.HashMap [SE1]</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Bạn chứng minh "bên trong là HashMap" bằng gì?</em> Đọc trường <code>map</code> bằng reflection (soi lớp lúc chạy), kèm cờ <code>--add-opens</code> vì module <code>java.base</code> đóng gói chặt. Chỉ dùng để học, không dùng trong sản phẩm. Bên trong HashMap: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "HashSet giữ thứ tự thêm vào". Nó không hứa thứ tự nào.</p>

<h3>G. Exception (câu 23–25)</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">try</span><span class="lz-t">Chạy mã</span><span class="lz-d">Có thể return hoặc ném lỗi.</span></div><div class="lz-step"><span class="lz-k">đóng tài nguyên</span><span class="lz-t">Ngược thứ tự mở</span><span class="lz-d">Chỉ với try-with-resources.</span></div><div class="lz-step"><span class="lz-k">catch</span><span class="lz-t">Xử lý</span><span class="lz-d">Chọn nhánh khớp kiểu.</span></div><div class="lz-step"><span class="lz-k">finally</span><span class="lz-t">Dọn dẹp</span><span class="lz-d">Chạy trước khi rời khối.</span></div></div>
<h4>Câu 23. <code>finally</code> có luôn chạy không? Hai hàm sau trả gì?</h4>
<p><strong>Trả lời mẫu:</strong> Chạy khi luồng rời khối <code>try</code> bằng cách bình thường, <code>return</code> hay exception. Không chạy nếu JVM dừng trước, ví dụ <code>System.exit</code> trong try hoặc tiến trình bị <code>kill -9</code>.</p>
<pre><code class="language-java">static int lost() {
    try { throw new IllegalStateException("db down"); }
    finally { return 0; }
}
static int snapshot() {
    int x = 1;
    try { return x; }
    finally { x = 2; }
}

System.out.println("lost()     = " + lost());
System.out.println("snapshot() = " + snapshot());</code></pre><div class="out">lost()     = 0
snapshot() = 1</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao <code>lost()</code> không ném lỗi còn <code>snapshot()</code> trả 1?</em> <code>return</code> trong finally thay thế mọi kết quả đang chờ, kể cả exception. Ở <code>snapshot()</code>, giá trị trả về đã được tính và cất trước khi finally chạy; đổi <code>x</code> sau đó không đổi giá trị đã cất. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">5.1 — exception chuyên sâu</a>.</p>
<p><strong>Lỗi hay gặp:</strong> <code>return</code> trong finally: nuốt lỗi "db down" không để lại dấu vết.</p>
<h4>Câu 24. try-with-resources đóng tài nguyên theo thứ tự nào? Nếu cả thân và <code>close()</code> cùng ném lỗi?</h4>
<p><strong>Trả lời mẫu:</strong> Đóng ngược thứ tự mở. Lỗi của thân là lỗi chính; lỗi từ <code>close()</code> được gắn kèm dưới dạng suppressed (bị nén lại), đọc bằng <code>getSuppressed()</code>.</p>
<pre><code class="language-java">static class Res implements AutoCloseable {
    final String n;
    Res(String n) { this.n = n; System.out.println("open  " + n); }
    public void close() { System.out.println("close " + n); throw new IllegalStateException("close failed " + n); }
}

try (Res a = new Res("connection"); Res b = new Res("statement")) {
    throw new RuntimeException("query failed");
} catch (RuntimeException e) {
    System.out.println("caught: " + e.getMessage());
    for (Throwable t : e.getSuppressed())
        System.out.println("  suppressed: " + t.getMessage());
}</code></pre><div class="out">open  connection
open  statement
close statement
close connection
caught: query failed
  suppressed: close failed statement
  suppressed: close failed connection</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao đóng ngược?</em> Tài nguyên mở sau thường phụ thuộc tài nguyên mở trước: statement dựa trên connection. Đóng cái phụ thuộc trước. Điều kiện để dùng: lớp cài <code>AutoCloseable</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Tự viết <code>finally { x.close(); }</code> và để lỗi đóng đè mất lỗi gốc.</p>
<h4>Câu 25. Phương thức ghi đè có được ném checked exception (ngoại lệ bắt buộc khai báo) rộng hơn không? Lỗi trong khởi tạo static thì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Không được rộng hơn: về checked exception, chỉ được cùng kiểu, hẹp hơn (lớp con), hoặc không ném. Luật này <strong>chỉ áp cho checked exception</strong>: phương thức ghi đè được khai báo hoặc ném bất kỳ unchecked exception nào (<code>RuntimeException</code>, <code>Error</code>), kể cả khi phương thức cha không khai báo. Lỗi trong khởi tạo static ra <code>ExceptionInInitializerError</code>; những lần dùng lớp sau đó ra <code>NoClassDefFoundError</code>.</p>
<pre><code class="language-java">class Base { void load() throws IOException { } }
class Sub extends Base { @Override void load() throws Exception { } }

static class Broken { static int port = Integer.parseInt("eighty"); }

for (int i = 1; i &lt;= 2; i++) {
    try { System.out.println(Broken.port); }
    catch (Throwable t) { System.out.println("try " + i + ": " + t.getClass().getSimpleName()); }
}</code></pre><div class="out">err/CompileErrors.java:6: error: load() in Sub cannot override load() in Base
class Sub extends Base { @Override void load() throws Exception { } }
                                        ^
  overridden method does not throw Exception</div><div class="out">try 1: ExceptionInInitializerError
try 2: NoClassDefFoundError</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao có luật đó?</em> Mã gọi qua kiểu cha chỉ chuẩn bị bắt những gì cha khai báo. Nếu con ném rộng hơn, lời hứa đó vỡ. Còn lớp khởi tạo hỏng thì JVM đánh dấu hỏng và không thử lại.</p>
<p><strong>Lỗi hay gặp:</strong> Chỉ đọc <code>NoClassDefFoundError</code> trong log rồi đi tìm jar thiếu. Hãy kéo lên tìm <code>ExceptionInInitializerError</code> đầu tiên. Ôn cú pháp: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-6-1-ngoai-le">PRO192 6.1</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Khi review code (đọc soát mã của nhau), các lỗi ở câu 8, 12, 13, 20, 21, 23 hay được chỉ ra: so đối tượng bằng <code>==</code>, nhầm kiểu khoá, xoá khi đang duyệt, <code>return</code> trong finally. Công cụ phân tích tĩnh và cảnh báo của IDE bắt được nhiều chỗ trong số này.</li>
<li>Chốt một bản Java cho cả nhóm: ghi <code>release</code> trong công cụ build và dùng cùng bản đó trong ảnh Docker. Chạy <code>java -version</code> trong container trước khi đổ lỗi cho mã.</li>
<li>Không trả stack trace cho client: kẻ tấn công đọc được tên lớp, thư viện và đường đi bên trong. Ghi đầy đủ vào log, trả cho client một mã lỗi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Sau 25 câu lẻ, người phỏng vấn thường nối chúng thành chuỗi. Ba câu theo cấp độ:</p>
<p><strong>(Fresher)</strong> "Kể một lỗi bạn gặp do <code>==</code>." <em>Mẫu:</em> nêu triệu chứng, đoạn mã, cách tìm ra, cách sửa; chưa gặp thì nói thật và kể thí nghiệm ở câu 12. <em>Đào sâu:</em> vì sao test không bắt được? Vì dữ liệu test nằm trong cache. <em>Lỗi:</em> bịa sự cố.</p>
<p><strong>(1–2 năm)</strong> "Đổi một trường của đối tượng đang làm khoá HashMap thì sao?" <em>Mẫu:</em> đổi một trường được dùng trong <code>hashCode</code>/<code>equals</code> thì mã băm thường đổi, tra có thể không ra dù mục vẫn nằm trong map. Trường không tham gia hai hàm này thì không ảnh hưởng. <em>Đào sâu:</em> vì sao không tự chuyển ngăn? Map không được báo khi đối tượng đổi. <em>Lỗi:</em> nói map ném exception.</p>
<p><strong>(3–4 năm)</strong> "Service trong Docker chết vì hết bộ nhớ, bạn phân biệt gì trước?" <em>Mẫu:</em> JVM ném OutOfMemoryError (có log Java) hay hệ điều hành giết container vì vượt giới hạn (không có exception Java). <em>Đào sâu:</em> vì sao <code>-Xmx</code> bằng giới hạn container là rủi ro? Ngoài heap còn stack, Metaspace và bộ nhớ native. <em>Lỗi:</em> chỉ đề nghị tăng RAM. Phần này học kỹ ở chương 12; 25 câu mức tiếp theo ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">bài 13.2</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Hai tệp đầy đủ cho bước 2–4. Tạo một thư mục trống, chép từng khối vào tệp cùng tên đã ghi.</p>
<p><strong>Tệp <code>03-wrapper.java</code>:</strong></p>
<pre><code class="language-java">import java.util.*;

class Wrappers {
    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println("127 == 127       : " + (a == b));
        System.out.println("128 == 128       : " + (c == d));
        System.out.println("c.equals(d)      : " + c.equals(d));
        System.out.println("c == 128         : " + (c == 128));

        Long id = 1L;
        System.out.println("id.equals(1)     : " + id.equals(1));
        System.out.println("id.equals(1L)    : " + id.equals(1L));
        Map&lt;Long, String&gt; users = new HashMap&lt;&gt;();
        users.put(1L, "Cuong");
        System.out.println("users.get(1)     : " + users.get(1));
        System.out.println("users.get(1L)    : " + users.get(1L));

        short s = 1;
        s += 40000;
        System.out.println("short s += 40000 : " + s);

        try { int score = users.size() &gt; 0 ? new HashMap&lt;String, Integer&gt;().get("x") : 0; System.out.println(score); }
        catch (NullPointerException e) { System.out.println("NPE: " + e.getMessage()); }
    }
}</code></pre>
<p><strong>Tệp <code>05-collections.java</code>:</strong></p>
<pre><code class="language-java">import java.util.*;

class Collections13 {
    public static void main(String[] args) throws Exception {
        List&lt;Integer&gt; nums = new ArrayList&lt;&gt;(List.of(10, 20, 30));
        nums.remove(1);
        System.out.println("remove(1)                  -&gt; " + nums);
        nums.remove(Integer.valueOf(10));
        System.out.println("remove(Integer.valueOf(10)) -&gt; " + nums);

        for (String victim : new String[] {"A", "B", "C"}) {
            List&lt;String&gt; l = new ArrayList&lt;&gt;(List.of("A", "B", "C"));
            List&lt;String&gt; seen = new ArrayList&lt;&gt;();
            try {
                for (String x : l) { seen.add(x); if (x.equals(victim)) l.remove(x); }
                System.out.println("remove " + victim + ": no error, visited " + seen + ", list " + l);
            } catch (ConcurrentModificationException e) {
                System.out.println("remove " + victim + ": " + e.getClass().getSimpleName() + ", visited " + seen);
            }
        }

        Set&lt;String&gt; set = new HashSet&lt;&gt;();
        System.out.println("add SE1  -&gt; " + set.add("SE1"));
        System.out.println("add SE1  -&gt; " + set.add("SE1"));
        var f = HashSet.class.getDeclaredField("map");
        f.setAccessible(true);
        System.out.println("inside HashSet: " + f.get(set).getClass().getName() + " " + ((Map&lt;?, ?&gt;) f.get(set)).keySet());

        String[] arr = {"x", "y"};
        List&lt;String&gt; view = Arrays.asList(arr);
        arr[0] = "CHANGED";
        System.out.println("asList view = " + view);
        try { view.add("z"); } catch (UnsupportedOperationException e) { System.out.println("asList add  -&gt; UnsupportedOperationException"); }
        try { List.of("x").set(0, "y"); } catch (UnsupportedOperationException e) { System.out.println("List.of set -&gt; UnsupportedOperationException"); }
    }
}</code></pre>
<div class="callout ok"><ol>
<li>Chọn 5 câu bất kỳ, che đáp án, ghi âm câu trả lời mỗi câu khoảng một phút, gồm cả câu "vì sao".</li>
<li>Gõ lại tệp <code>03-wrapper.java</code> in ở trên, viết output bạn đoán ra giấy rồi mới chạy <code>java 03-wrapper.java</code>.</li>
<li>Chạy <code>java -XX:AutoBoxCacheMax=1000 03-wrapper.java</code> và xem dòng <code>128 == 128</code> đổi thế nào.</li>
<li>Chép tệp <code>05-collections.java</code> ở trên rồi sửa nó để xoá B bằng <code>removeIf</code>: thay cả vòng for-each bên trong khối <code>try</code> bằng <code>l.removeIf(x -&gt; x.equals("B"));</code> và chỉ xem dòng <code>remove B</code> (biến <code>victim</code> không còn quyết định việc xoá, <code>seen</code> để trống). Chạy với <code>java --add-opens java.base/java.util=ALL-UNNAMED 05-collections.java</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được vì sao dòng <code>128 == 128</code> in <code>true</code> ở bước 3, danh sách còn <code>[A, C]</code> sau <code>removeIf</code>, và bản ghi âm không có câu nào chỉ đọc định nghĩa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bytecode (mã trung gian)</span><span class="v">Lệnh cho JVM, nằm trong tệp .class.</span></div>
<div class="kv"><span class="k">Heap (vùng cấp phát chung)</span><span class="v">Nơi đối tượng và mảng sống.</span></div>
<div class="kv"><span class="k">Stack frame (khung ngăn xếp)</span><span class="v">Chỗ chứa biến cục bộ của một lời gọi.</span></div>
<div class="kv"><span class="k">String pool (kho chuỗi)</span><span class="v">Nơi các chuỗi hằng giống nhau dùng chung đối tượng.</span></div>
<div class="kv"><span class="k">Autoboxing / unboxing (tự đóng/mở hộp)</span><span class="v">Chuyển ngầm giữa kiểu nguyên thuỷ và lớp bao.</span></div>
<div class="kv"><span class="k">Method hiding (che phương thức)</span><span class="v">Lớp con khai static trùng chữ ký với cha.</span></div>
<div class="kv"><span class="k">Suppressed exception (lỗi bị nén lại)</span><span class="v">Lỗi phụ gắn kèm lỗi chính.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trả lời theo bốn bước: định nghĩa, cơ chế, bằng chứng, giới hạn.</li>
<li>javac tạo bytecode, JVM thông dịch và JIT biên dịch; class mới hơn JVM thì không chạy.</li>
<li>Java truyền theo giá trị; GC dựa trên khả năng đến được từ gốc.</li>
<li>So nội dung bằng <code>equals</code>; cache và pool làm <code>==</code> đúng một cách may rủi.</li>
<li>static không ghi đè được; final khoá biến chứ không khoá đối tượng.</li>
<li>Không <code>return</code> trong finally, không xoá phần tử trong for-each.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/index.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Java Language Specification, SE 21</span><span class="lc-sub">Luật gốc của ngôn ngữ: so sánh, đóng hộp, khởi tạo lớp, try/finally.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/index.html" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Java Virtual Machine Specification, SE 21</span><span class="lc-sub">Vùng nhớ lúc chạy, định dạng tệp class và các lệnh bytecode.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener"><span class="lc-ico">🧵</span><span class="lc-body"><span class="lc-title">JEP 280 — Indify String Concatenation</span><span class="lc-sub">Vì sao dấu + thành invokedynamic.</span></span></a>
</div>
`,
    },
    {
      title: "13.2 — Interview bank (2/3) — 1–2 years: 25 questions on collections internals, generics, streams and concurrency basics|||13.2 — Ngân hàng câu hỏi (2/3) — 1–2 năm: 25 câu về collections bên trong, generics, stream và đa luồng nền",
      slug: "jvc-13-2-cau-hoi-junior",
      type: "LESSON",
      isFreePreview: true,
      description: "25 câu phỏng vấn mức 1–2 năm về HashMap, ConcurrentHashMap, generics, stream và đa luồng nền, có đáp án, câu đào sâu và output chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.2 — Interview bank (2/3) — 1–2 years: 25 questions on collections, generics, streams|||13.2 — Ngân hàng câu hỏi (2/3) — 1–2 năm: 25 câu collections, generics, stream, đa luồng
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.2 · 1–2 year interviews</span>
<h2>At 1–2 years, interviewers go past "what is it" and ask "how does it work inside, and when does it break"</h2>
<p class="lead">25 questions on collection internals, generics, streams and concurrency basics. Each has a model answer, a follow-up with its answer, a common mistake and a link to the lesson that teaches it.</p>
<h3>How to use this question bank</h3>
<p>Lesson 13.1 is like the driving theory test; this one is the examiner asking "what if the engine stalls on a hill". <strong>Hide the answer</strong>, speak for about a minute, predict the output, then read.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Conclusion</span><span class="lz-d">Answer directly in one sentence.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mechanism</span><span class="lz-d">Which method, structure or thread does the work.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">How it breaks</span><span class="lz-d">One failing situation and its symptom.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Choice</span><span class="lz-d">What you would use instead and the trade-off.</span></div></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5 — Java, OOP and Spring Boot</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-2-7-lab-2">Spring Boot 2.7 — chapter 2 lab and questions</a>: the equals/hashCode contract, which Map to pick, stream laziness, where to use Optional, a booking race, virtual threads. The core idea is definition, mechanism, example, trade-off. This lesson does not repeat those questions; it goes one layer down. Fresher questions are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>.</p></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HashMap internals</div><div class="lz-nsub">Q1–5: buckets, resize, treeify, LRU.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ConcurrentHashMap</div><div class="lz-nsub">Q6–9: locking, atomic updates, null, iteration.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Generics</div><div class="lz-nsub">Q10–13: erasure, wildcards, bridges, heap pollution.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Streams and Optional</div><div class="lz-nsub">Q14–17.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">synchronized, volatile</div><div class="lz-nsub">Q18–21.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">ExecutorService, Future</div><div class="lz-nsub">Q22–25.</div></div></div></div>
<h3>0. Setup and step-by-step runs</h3>
<p>You need JDK 21. The snippet under each question is an <em>excerpt</em> from a program that was run; outputs are copied from runs on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours may differ. The three files used for practice are printed in full in the 🧪 Practice section. Save them under these names and run:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 02-treeify.java
java 03-chm.java
java 07-executor.java</code></pre>
<p><code>--add-opens</code> lets reflection read private fields of <code>java.util</code>. Use it for learning only, not in product code.</p>
<h3>A. HashMap internals and treeify (Q1–5)</h3>
<p>Picture a row of numbered lockers. The hash code decides which locker you go to; if many items share one, you search through them. Each locker is a bucket.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">hashCode()</span><span class="lz-d">The key computes an int.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Spread bits</span><span class="lz-d"><code>h ^ (h &gt;&gt;&gt; 16)</code> folds high bits down.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pick bucket</span><span class="lz-d"><code>(n - 1) &amp; hash</code>, n = table length.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Compare inside</span><span class="lz-d">Hash first, then <code>equals()</code>.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Grow</span><span class="lz-d">Size over the threshold calls <code>resize()</code>.</span></div></div>
<p>Real code from <code>HashMap.java</code> (JDK 21), method <code>putVal</code> — an empty bucket just receives a new node:</p>
<pre><code class="language-java">if ((p = tab[i = (n - 1) &amp; hash]) == null)
    tab[i] = newNode(hash, key, value, null);</code></pre>
<h4>Q 1. What does HashMap do when two different keys have the same hash code?</h4>
<p><strong>Model answer:</strong> They land in the same bucket (a collision). HashMap keeps both, as a list or a tree. On lookup it compares the hash first, then <code>==</code> or <code>equals()</code>.</p>
<pre><code class="language-java">for (String key : new String[] {"SE1801", "Aa", "BB"}) {
    int h = key.hashCode();
    int hash = h ^ (h &gt;&gt;&gt; 16);
    System.out.println(key + "  hashCode=" + h + "  bucket(n=16)=" + (15 &amp; hash));
}</code></pre>
<div class="out">SE1801  hashCode=-1853509702  bucket(n=16)=15
Aa  hashCode=2112  bucket(n=16)=0
BB  hashCode=2112  bucket(n=16)=0</div>
<p><strong>Follow-up — why:</strong> <em>Why mix in <code>h &gt;&gt;&gt; 16</code> when there is already a hashCode?</em> The index only looks at low bits (the last 4 when n = 16). Mixing lets high bits take part. It cannot help keys with identical hash codes such as "Aa" and "BB".</p>
<p><strong>Common mistake:</strong> Saying "equal hashes overwrite the value". Overwriting happens only when the keys are <em>equal by equals</em>. Details: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2 — HashMap from the source</a>.</p>
<h4>Q 2. Does resize recompute each key's hashCode?</h4>
<p><strong>Model answer:</strong> No. The hash is stored in each node. The table doubles, so an entry stays at index <code>i</code> or moves to <code>i + oldCap</code>. One bit decides: <code>hash &amp; oldCap</code>.</p>
<pre><code class="language-java">for (int hash : new int[] {5, 21, 37, 53}) {
    System.out.println("hash=" + hash + "  old(n=16)=" + (hash &amp; 15)
            + "  new(n=32)=" + (hash &amp; 31) + "  hash&amp;16=" + (hash &amp; 16));
}</code></pre>
<div class="out">hash=5  old(n=16)=5  new(n=32)=5  hash&amp;16=0
hash=21  old(n=16)=5  new(n=32)=21  hash&amp;16=16
hash=37  old(n=16)=5  new(n=32)=5  hash&amp;16=0
hash=53  old(n=16)=5  new(n=32)=21  hash&amp;16=16</div>
<p><strong>Follow-up — why:</strong> <em>Why is one bit enough?</em> Capacity is always a power of two. Doubling adds exactly one bit to the mask <code>n - 1</code>. If that bit is 0 the index is unchanged; if 1, add the old capacity.</p>
<p><strong>Common mistake:</strong> Saying "resize rehashes everything by calling hashCode() again". Moving nodes is still O(n), but <code>hashCode()</code> is not called.</p>
<h4>Q 3. Does any bucket longer than 8 nodes become a red-black tree?</h4>
<p><strong>Model answer:</strong> Not enough. The table must also be at least 64 long (<code>MIN_TREEIFY_CAPACITY</code>). Below that, HashMap grows the table instead. The start of <code>treeifyBin</code> in the JDK:</p>
<pre><code class="language-java">final void treeifyBin(Node&lt;K,V&gt;[] tab, int hash) {
    int n, index; Node&lt;K,V&gt; e;
    if (tab == null || (n = tab.length) &lt; MIN_TREEIFY_CAPACITY)
        resize();</code></pre>
<p>Experiment: a key that deliberately returns the same hash code for every object.</p>
<pre><code class="language-java">record Key(int id) implements Comparable&lt;Key&gt; {
    @Override public int hashCode() { return 42; }
    @Override public int compareTo(Key o) { return Integer.compare(id, o.id); }
}

Map&lt;Key, Integer&gt; map = new HashMap&lt;&gt;();
for (int i = 1; i &lt;= 12; i++) {
    map.put(new Key(i), i);
    Object[] table = (Object[]) tableField.get(map);
    Object head = table[42 &amp; (table.length - 1)];
    if (i &gt;= 8) {
        System.out.println("size=" + i + "  table=" + table.length
                + "  node=" + head.getClass().getSimpleName());
    }
}</code></pre>
<div class="out">size=8  table=16  node=Node
size=9  table=32  node=Node
size=10  table=64  node=Node
size=11  table=64  node=TreeNode
size=12  table=64  node=TreeNode</div>
<p>Why does nothing happen at size 8? <code>putVal</code> calls <code>treeifyBin</code> only when it has just appended a node to a bin that <em>already held at least 8</em>, so from the 9th node on. The table is still below 64 then, so each call only grows it: put number 9 grows 16→32, number 10 grows 32→64, and only at number 11 does the bin become a tree.</p>
<p><strong>Follow-up — why:</strong> <em>Why grow before building a tree?</em> In a small table a long bucket usually means too little room, and growing splits it. Tree nodes (<code>TreeNode</code>) are also larger. Here all hashes are equal, so growing is useless and the tree appears at 64. A tree turns back into a list when a half produced by resize has at most 6 nodes (<code>UNTREEIFY_THRESHOLD</code>), and may also do so when removals make it very small.</p>
<p><strong>Common mistake:</strong> Saying "treeify makes HashMap O(log n)". The average is still O(1) with well spread hashes; the tree is a safety net. An attacker can send many colliding keys to slow a server (hash flooding), so limit parameter count and request size.</p>
<h4>Q 4. With 1000 known elements, does <code>new HashMap&lt;&gt;(1000)</code> avoid resizing?</h4>
<p><strong>Model answer:</strong> No. 1000 is the table capacity (rounded up to 1024), not the entry count. The threshold is 1024 × 0.75 = 768. Since JDK 19, <code>HashMap.newHashMap(1000)</code> sizes for expected mappings.</p>
<pre><code class="language-java">Map&lt;Integer, Integer&gt; a = new HashMap&lt;&gt;(1000);
Map&lt;Integer, Integer&gt; b = HashMap.newHashMap(1000);
a.put(0, 0);
b.put(0, 0);
System.out.println("start : new HashMap&lt;&gt;(1000) table=" + tableLength(a)
        + " | newHashMap(1000) table=" + tableLength(b));
for (int i = 1; i &lt; 1000; i++) { a.put(i, i); b.put(i, i); }
System.out.println("1000  : new HashMap&lt;&gt;(1000) table=" + tableLength(a)
        + " | newHashMap(1000) table=" + tableLength(b));</code></pre>
<div class="out">start : new HashMap&lt;&gt;(1000) table=1024 | newHashMap(1000) table=2048
1000  : new HashMap&lt;&gt;(1000) table=2048 | newHashMap(1000) table=2048</div>
<p><strong>Follow-up — why:</strong> <em>Why is the default load factor 0.75 and not 1?</em> It is a trade-off: a fuller table saves space but collides more. 0.75 is the middle the JDK picked; change it only after measuring.</p>
<p><strong>Common mistake:</strong> Saying "the table is allocated at <code>new</code>". It is allocated lazily on the first <code>put</code> — which is why the program prints the length after one put.</p>
<h4>Q 5. How do you build an LRU (least recently used) cache with the standard library?</h4>
<p><strong>Model answer:</strong> Extend <code>LinkedHashMap</code>, pass <code>accessOrder = true</code> and override <code>removeEldestEntry</code>.</p>
<pre><code class="language-java">Map&lt;String, Integer&gt; lru = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry&lt;String, Integer&gt; eldest) {
        return size() &gt; 3;
    }
};
lru.put("a", 1);
lru.put("b", 2);
lru.put("c", 3);
lru.get("a");
lru.put("d", 4);
System.out.println(lru.keySet());</code></pre>
<div class="out">[c, a, d]</div>
<p><strong>Follow-up — why:</strong> <em>Why is <code>b</code> evicted and not <code>a</code>?</em> <code>get("a")</code> moved <code>a</code> to the end of the order chain, so <code>b</code> was the eldest when <code>d</code> arrived.</p>
<p><strong>Common mistake:</strong> Sharing it between threads. With access order on, even <code>get</code> modifies the structure. Lock externally or use a cache library. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3 — LinkedHashMap and TreeMap</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "HashMap keeps insertion order, I tried it".</strong> Iteration order depends on buckets; a few small integer keys look ordered by luck. Need order? Use <code>LinkedHashMap</code> or <code>TreeMap</code>.</p></div>
<h3>B. ConcurrentHashMap (Q6–9)</h3>
<p>Instead of locking the whole locker room, lock only the one locker being changed. People using other lockers do not wait.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Read (get)</span><span class="lz-v">Takes no lock</span></div><div class="lz-layer"><span class="lz-k">Write into an empty bucket</span><span class="lz-v">One CAS (compare-and-swap, atomic)</span></div><div class="lz-layer"><span class="lz-k">Write into a non-empty bucket</span><span class="lz-v"><code>synchronized</code> on the bucket's first node</span></div><div class="lz-layer"><span class="lz-k">Table growing</span><span class="lz-v">A writer that meets a moved marker helps transfer</span></div></div>
<h4>Q 6. How does its locking differ from <code>Collections.synchronizedMap</code>?</h4>
<p><strong>Model answer:</strong> <code>synchronizedMap</code> uses one lock for every operation. ConcurrentHashMap (Java 8+) reads without locking, uses CAS for an empty bucket and locks only the first node of a non-empty one. From <code>putVal</code> in <code>ConcurrentHashMap.java</code>:</p>
<pre><code class="language-java">else if ((f = tabAt(tab, i = (n - 1) &amp; hash)) == null) {
    if (casTabAt(tab, i, null, new Node&lt;K,V&gt;(hash, key, value)))
        break;                   // no lock when adding to empty bin
}
else if ((fh = f.hash) == MOVED)
    tab = helpTransfer(tab, f);</code></pre>
<p><strong>Follow-up — why:</strong> <em>Why can an empty bucket use CAS while a non-empty one needs a lock?</em> An empty slot only changes from null to a new node, one instruction. A non-empty bucket needs traversal and several steps under mutual exclusion.</p>
<p><strong>Common mistake:</strong> Answering "16 segments". That was the design up to Java 7. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4 — ConcurrentHashMap from the source</a>.</p>
<h4>Q 7. With ConcurrentHashMap, is counting with <code>get</code> then <code>put</code> safe?</h4>
<p><strong>Model answer:</strong> No. Each call is safe, the two-call sequence is not: two threads read the same old value and overwrite each other. Use <code>merge</code>, <code>compute</code> or <code>LongAdder</code>.</p>
<pre><code class="language-java">var map = new ConcurrentHashMap&lt;String, Integer&gt;();
runInFourThreads(() -&gt; {
    for (int i = 0; i &lt; 100_000; i++) {
        Integer old = map.get("bad");
        map.put("bad", old == null ? 1 : old + 1);
        map.merge("good", 1, Integer::sum);
    }
});
System.out.println("get + put : " + map.get("bad") + " / 400000");
System.out.println("merge     : " + map.get("good") + " / 400000");</code></pre>
<div class="out">get + put : 369835 / 400000
merge     : 400000 / 400000</div>
<p>The first number changes from run to run (this is one run). The <code>merge</code> line is always complete because read, compute and write are atomic for that key.</p>
<p><strong>Follow-up — why:</strong> <em>What if the function inside <code>compute</code> calls a 2-second API?</em> It runs while the bucket lock is held, blocking other writers of that bucket. Keep it short and never modify the same map from inside it.</p>
<p><strong>Common mistake:</strong> "The map is thread-safe so my code is thread-safe."</p>
<h4>Q 8. Why does ConcurrentHashMap forbid null keys and values?</h4>
<p><strong>Model answer:</strong> With many threads, a null from <code>get</code> must mean exactly one thing: absent. If null values were allowed, <code>containsKey</code> followed by <code>get</code> could not tell, because another thread may change the map in between.</p>
<pre><code class="language-java">Map&lt;String, String&gt; plain = new HashMap&lt;&gt;();
plain.put("k", null);
System.out.println("HashMap get=" + plain.get("k") + " containsKey=" + plain.containsKey("k"));
try {
    new ConcurrentHashMap&lt;String, String&gt;().put("k", null);
} catch (NullPointerException e) {
    System.out.println("ConcurrentHashMap put(k, null): " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">HashMap get=null containsKey=true
ConcurrentHashMap put(k, null): NullPointerException</div>
<p><strong>Follow-up — why:</strong> <em>How do you cache "looked up, found nothing"?</em> Store a stand-in value, for example <code>Optional.empty()</code> in an internal cache, or a dedicated sentinel object.</p>
<p><strong>Common mistake:</strong> Swapping HashMap for ConcurrentHashMap without checking for null data, then meeting <code>NullPointerException</code> in production.</p>
<h4>Q 9. Does adding while iterating throw ConcurrentModificationException?</h4>
<p><strong>Model answer:</strong> No. Its iterator is weakly consistent: it keeps going safely and may or may not show changes made after it was created.</p>
<pre><code class="language-java">Map&lt;Integer, Integer&gt; hm = new HashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
try {
    for (Integer k : hm.keySet()) hm.put(k + 100, 0);
} catch (ConcurrentModificationException e) {
    System.out.println("HashMap: " + e.getClass().getSimpleName());
}
var chm = new ConcurrentHashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
for (Integer k : chm.keySet()) if (k &lt; 100) chm.put(k + 100, 0);
System.out.println("ConcurrentHashMap: no exception, size=" + chm.size());</code></pre>
<div class="out">HashMap: ConcurrentModificationException
ConcurrentHashMap: no exception, size=6</div>
<p><strong>Follow-up — why:</strong> <em>Is <code>size()</code> exact then?</em> Yes when nobody is writing. During writes it is a momentary estimate, summed from <code>baseCount</code> and counter cells (<code>sumCount</code>). Do not use <code>size()</code> to decide "there is room" and then write.</p>
<p><strong>Common mistake:</strong> Treating the iterator as a frozen snapshot. It is not a copy.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "if (!map.containsKey(k)) map.put(k, v)".</strong> That is check-then-act with a gap. Use <code>putIfAbsent</code> or <code>computeIfAbsent</code>.</p></div>
<h3>C. Generics and erasure (Q10–13)</h3>
<p>Generics are labels on boxes. The stock checker (compiler) reads them carefully; the truck (JVM) mostly sees just a box. Erasure removes type arguments from the running code.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source</span><span class="lz-t"><code>List&lt;String&gt;</code></span><span class="lz-d">javac checks types.</span></div><div class="lz-step"><span class="lz-k">Compile</span><span class="lz-t">Erase type arguments</span><span class="lz-d"><code>T</code> becomes <code>Object</code> or its bound.</span></div><div class="lz-step"><span class="lz-k">Read sites</span><span class="lz-t">Insert <code>checkcast</code></span><span class="lz-d">Automatic casts.</span></div><div class="lz-step"><span class="lz-k">Runtime</span><span class="lz-t">Only <code>List</code></span><span class="lz-d">Cannot ask "list of what".</span></div></div>
<h4>Q 10. Are <code>List&lt;String&gt;</code> and <code>List&lt;Integer&gt;</code> different classes at runtime?</h4>
<p><strong>Model answer:</strong> No, one class. So you cannot write <code>new T()</code>, <code>new T[10]</code> or <code>x instanceof List&lt;String&gt;</code> when x is an Object.</p>
<pre><code class="language-java">List&lt;String&gt; names = new ArrayList&lt;&gt;();
List&lt;Integer&gt; scores = new ArrayList&lt;&gt;();
System.out.println("same class: " + (names.getClass() == scores.getClass()));
System.out.println("class name: " + names.getClass().getName());</code></pre>
<div class="out">same class: true
class name: java.util.ArrayList</div>
<p><strong>Follow-up — why:</strong> <em>Why did Java choose erasure?</em> So generic code (Java 5) could work with older, non-generic libraries. The price is lost type information at runtime; libraries like Jackson use "type token" tricks.</p>
<p><strong>Common mistake:</strong> "All generic information is gone". Declarations of classes, fields and methods keep a signature in the class file, readable by reflection; what is missing is the type argument of <em>each object</em>.</p>
<h4>Q 11. Why is <code>List&lt;Integer&gt;</code> not a <code>List&lt;Number&gt;</code> while <code>Integer[]</code> is a <code>Number[]</code>?</h4>
<p><strong>Model answer:</strong> Arrays are covariant, so they must check at runtime. Generics are invariant to catch errors at compile time. For flexibility use wildcards: <code>? extends</code> to read, <code>? super</code> to write.</p>
<pre><code class="language-java">Object[] array = new String[1];
try {
    array[0] = 42;
} catch (ArrayStoreException e) {
    System.out.println("array: " + e);
}
List&lt;Integer&gt; ints = List.of(1, 2, 3);
List&lt;? extends Number&gt; producer = ints;
Number first = producer.get(0);
System.out.println("read through ? extends Number: " + first);</code></pre>
<div class="out">array: java.lang.ArrayStoreException: java.lang.Integer
read through ? extends Number: 1</div>
<p><strong>Follow-up — why:</strong> <em>Why can you not <code>add</code> to a <code>List&lt;? extends Number&gt;</code>?</em> The compiler does not know whether the real list holds Integer or Double, so any non-null value could be wrong.</p>
<p><strong>Common mistake:</strong> Reciting "PECS" (producer extends, consumer super) without being able to say which side produces. Review: <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3 — generics and lambdas</a>.</p>
<h4>Q 12. What is a bridge method?</h4>
<p><strong>Model answer:</strong> A method javac generates so polymorphism still works after erasure. Erased <code>Comparable&lt;T&gt;</code> demands <code>compareTo(Object)</code>, but you wrote <code>compareTo(Bridge)</code>.</p>
<pre><code class="language-java">public class Bridge implements Comparable&lt;Bridge&gt; {
    int score;

    @Override
    public int compareTo(Bridge other) {
        return Integer.compare(score, other.score);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build Bridge.java
javap -c -p -cp build Bridge
javap -p -v -cp build Bridge</code></pre>
<div class="out">  public int compareTo(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class Bridge
       5: invokevirtual #19                 // Method compareTo:(LBridge;)I
       8: ireturn</div>
<p>The flags of the bridge method <code>compareTo(java.lang.Object)</code>, from <code>javap -v</code>:</p>
<div class="out">    flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC</div>
<p><strong>Follow-up — why:</strong> <em>What does the bridge do?</em> <code>checkcast</code> casts the argument to <code>Bridge</code>, then calls your version. Passing a wrong type through a raw type makes <code>ClassCastException</code> fire inside a method "you did not write".</p>
<p><strong>Common mistake:</strong> Thinking you created an overload. Reflection-based code filters with <code>Method.isBridge()</code>. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1 — Generics in depth</a>.</p>
<h4>Q 13. What is heap pollution, and why does the error appear elsewhere?</h4>
<p><strong>Model answer:</strong> A parameterized variable pointing at an object that holds the wrong type, usually through a raw type. Nothing checks on insertion; the cast happens on reading.</p>
<pre><code class="language-java">List&lt;String&gt; labs = new ArrayList&lt;&gt;();
@SuppressWarnings({"rawtypes", "unchecked"})
boolean added = ((List) labs).add(7);
System.out.println("add succeeded: " + added + ", size=" + labs.size());
try {
    String s = labs.get(0);
    System.out.println(s);
} catch (ClassCastException e) {
    System.out.println("fails later, on read: " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">add succeeded: true, size=1
fails later, on read: ClassCastException</div>
<p><strong>Follow-up — why:</strong> <em>Can you fail at insertion instead?</em> Yes: wrap with <code>Collections.checkedList(list, String.class)</code>. Better, enable <code>-Xlint:unchecked</code> and do not ignore it.</p>
<p><strong>Common mistake:</strong> Adding <code>@SuppressWarnings("unchecked")</code> to silence warnings without proving safety.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Generics make the program completely type safe".</strong> Only with no unchecked warnings. Data passing through raw types, reflection or JSON libraries can still be wrong.</p></div>
<h3>D. Lazy streams and Optional (Q14–17)</h3>
<p>A stream is a kitchen line that is switched off. Declaring <code>filter</code> and <code>map</code> only places stations; when an order arrives (terminal operation), ingredients move, one at a time.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">Produces elements</span><span class="lz-d">Only when pulled.</span></div><div class="lz-step"><span class="lz-k">Intermediate</span><span class="lz-t"><code>filter</code>, <code>map</code></span><span class="lz-d">Only record the recipe.</span></div><div class="lz-step"><span class="lz-k">Terminal</span><span class="lz-t"><code>toList</code>, <code>count</code>, <code>findFirst</code></span><span class="lz-d">Starts the line.</span></div><div class="lz-step"><span class="lz-k">Short-circuit</span><span class="lz-t"><code>limit</code>, <code>findFirst</code></span><span class="lz-d">Stops when enough.</span></div></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">2.2 — Optional</a>: intermediate operations are lazy and the terminal one runs them; Optional is for return types. The four questions below ask about consequences.</p></div>
<h4>Q 14. Does an infinite stream run forever?</h4>
<p><strong>Model answer:</strong> Not with a correctly placed short-circuit. <code>limit(3)</code> stops the source once three elements arrive; <code>takeWhile</code> (Java 9) stops at the first element failing the condition.</p>
<pre><code class="language-java">var generated = new AtomicInteger();
List&lt;Integer&gt; evens = Stream.iterate(1, x -&gt; x + 1)
        .peek(x -&gt; generated.incrementAndGet())
        .filter(x -&gt; x % 2 == 0)
        .limit(3)
        .toList();
System.out.println(evens + " after generating " + generated.get() + " elements");
System.out.println(Stream.iterate(1, x -&gt; x + 1).takeWhile(x -&gt; x &lt; 5).toList());</code></pre>
<div class="out">[2, 4, 6] after generating 6 elements
[1, 2, 3, 4]</div>
<p><strong>Follow-up — why:</strong> <em>What if <code>takeWhile</code> becomes <code>filter(x -&gt; x &lt; 5)</code>?</em> It does not finish the way you expect: <code>filter</code> cannot know that no more small numbers will come, so it keeps asking.</p>
<p><strong>Common mistake:</strong> Putting <code>sorted()</code> on an infinite stream before <code>limit</code>: sorting must see all data.</p>
<h4>Q 15. Can a stream be reused? Is the <code>toList()</code> result modifiable?</h4>
<p><strong>Model answer:</strong> A stream runs once. <code>Stream.toList()</code> (Java 16) returns an unmodifiable list. <code>Collectors.toList()</code> promises nothing about mutability; if you need it, use <code>Collectors.toCollection(ArrayList::new)</code>.</p>
<pre><code class="language-java">Stream&lt;String&gt; s = Stream.of("a", "b");
List&lt;String&gt; result = s.toList();
try {
    s.count();
} catch (IllegalStateException e) {
    System.out.println("reuse: " + e.getMessage());
}
try {
    result.add("c");
} catch (UnsupportedOperationException e) {
    System.out.println("toList() result is unmodifiable");
}</code></pre>
<div class="out">reuse: stream has already been operated upon or closed
toList() result is unmodifiable</div>
<p><strong>Follow-up — why:</strong> <em>How do you traverse twice?</em> Keep the collection and call <code>stream()</code> again, or keep a <code>Supplier</code> that builds a new stream.</p>
<p><strong>Common mistake:</strong> Storing a <code>Stream</code> field in a service and using it for many requests.</p>
<h4>Q 16. Is <code>peek</code> guaranteed to run for every element?</h4>
<p><strong>Model answer:</strong> No. If the result is known without running the pipeline, the library may skip it, e.g. <code>count()</code> on a sized source.</p>
<pre><code class="language-java">long n = List.of(1, 2, 3).stream()
        .peek(x -&gt; System.out.println("never printed " + x))
        .count();
System.out.println("count = " + n);</code></pre>
<div class="out">count = 3</div>
<p><strong>Follow-up — why:</strong> <em>Why is that allowed?</em> The <code>count()</code> Javadoc says an implementation may not execute the pipeline. So never put important work (audit logs, counters) in <code>peek</code> or <code>map</code>.</p>
<p><strong>Common mistake:</strong> Using <code>peek</code> to modify real data. It suits debugging. Deeper: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2 — Streams from the inside</a>.</p>
<h4>Q 17. <code>Optional.map</code> vs <code>flatMap</code>? <code>of</code> vs <code>ofNullable</code>?</h4>
<p><strong>Model answer:</strong> <code>map</code> wraps the result in another Optional; <code>flatMap</code> is for functions that already return Optional, so nothing nests. <code>of(null)</code> throws at once, <code>ofNullable(null)</code> gives an empty Optional.</p>
<pre><code class="language-java">record Lab(String code, Optional&lt;String&gt; room) {}

Optional&lt;Lab&gt; lab = Optional.of(new Lab("AI-01", Optional.empty()));
Optional&lt;Optional&lt;String&gt;&gt; nested = lab.map(Lab::room);
Optional&lt;String&gt; flat = lab.flatMap(Lab::room);
System.out.println("map     : " + nested);
System.out.println("flatMap : " + flat);
try {
    Optional.of(null);
} catch (NullPointerException e) {
    System.out.println("Optional.of(null): NullPointerException");
}
System.out.println("Optional.ofNullable(null): " + Optional.ofNullable(null));</code></pre>
<div class="out">map     : Optional[Optional.empty]
flatMap : Optional.empty
Optional.of(null): NullPointerException
Optional.ofNullable(null): Optional.empty</div>
<p><strong>Follow-up — why:</strong> <em>When do you choose <code>of</code> on purpose?</em> When the value must be non-null: a wrong assumption then fails where the Optional is created.</p>
<p><strong>Common mistake:</strong> <code>isPresent()</code> plus <code>get()</code> everywhere, or returning <code>null</code> from a method typed <code>Optional</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Add parallel() to make it faster".</strong> Parallel streams share <code>ForkJoinPool.commonPool()</code> by default. A blocking I/O call inside it can stall other work. Measure first.</p></div>
<h3>E. synchronized and volatile (Q18–21)</h3>
<p><code>synchronized</code> is a room with one key. <code>volatile</code> is a shared notice board: everyone sees the latest note, but the board does not stop two people overwriting each other.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mutual exclusion</span><span class="lz-v"><code>synchronized</code> yes, <code>volatile</code> no</span></div><div class="lz-layer"><span class="lz-k">Visibility of changes</span><span class="lz-v">Both, through happens-before rules</span></div><div class="lz-layer"><span class="lz-k">Atomic "read then write"</span><span class="lz-v"><code>synchronized</code> or Atomic classes; not <code>volatile</code></span></div><div class="lz-layer"><span class="lz-k">Blocks threads</span><span class="lz-v"><code>synchronized</code> can; <code>volatile</code> does not</span></div></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Thread A</span><span class="lz-t">Writes plain data</span><span class="lz-d">Prepares the result.</span></div><div class="lz-step"><span class="lz-k">Thread A</span><span class="lz-t">Writes a volatile flag or releases a lock</span><span class="lz-d">Publishes.</span></div><div class="lz-step"><span class="lz-k">Thread B</span><span class="lz-t">Reads that flag or takes the same lock</span><span class="lz-d">Receives the signal.</span></div><div class="lz-step"><span class="lz-k">Thread B</span><span class="lz-t">Reads the data</span><span class="lz-d">Guaranteed to see what A prepared.</span></div></div>
<h4>Q 18. What do <code>synchronized</code> instance and <code>static</code> methods lock?</h4>
<p><strong>Model answer:</strong> An instance method locks <code>this</code>; a static one locks the <code>Class</code> object. Different locks, so they do not block each other.</p>
<p>The code from here on uses <code>CountDownLatch</code> — a <strong>latch</strong>, a countdown gate. <code>new CountDownLatch(1)</code> sets the count to 1. A thread calling <code>await()</code> waits there until another thread calls <code>countDown()</code> and brings the count to 0. Below, <code>inside</code> says "I am in and holding the lock", and <code>release</code> keeps that thread there until <code>main</code> lets it go.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Helper thread</span><span class="lz-t"><code>inside.countDown()</code></span><span class="lz-d">Reports it holds the class lock.</span></div><div class="lz-step"><span class="lz-k">Helper thread</span><span class="lz-t"><code>release.await()</code></span><span class="lz-d">Waits, still holding the lock.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t"><code>inside.await()</code> returns</span><span class="lz-d">Tries the other two methods.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t"><code>release.countDown()</code></span><span class="lz-d">Count hits 0; the helper continues and releases the lock.</span></div></div>
<pre><code class="language-java">static synchronized void classLocked(CountDownLatch inside, CountDownLatch release) {
    inside.countDown();
    await(release);
}
synchronized String instanceLocked() { return "instance method ran"; }
static synchronized void otherStatic() { }

var inside = new CountDownLatch(1);
var release = new CountDownLatch(1);
new Thread(() -&gt; classLocked(inside, release)).start();
inside.await();
System.out.println(new LockDemo().instanceLocked());
Thread t = new Thread(LockDemo::otherStatic);
t.start();
t.join(200);
System.out.println("other static synchronized: " + t.getState());
release.countDown();
t.join();</code></pre>
<div class="out">instance method ran
other static synchronized: BLOCKED</div>
<p>While the first thread holds the class lock, the instance method still runs and the second static method is <code>BLOCKED</code>.</p>
<p><strong>Follow-up — why:</strong> <em>Why lock a <code>private final Object lock</code> instead of <code>this</code>?</em> Outside code can also lock your <code>this</code> and cause stalls or deadlock. A private lock is reachable only inside the class. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3 — synchronized from the inside</a>.</p>
<p><strong>Common mistake:</strong> "synchronized locks the code". The lock belongs to an <em>object</em>; two objects mean two locks.</p>
<p><strong>Deeper still — with two locks, how does a deadlock happen?</strong> Thread t1 takes lock A and then asks for B; thread t2 takes lock B and then asks for A. Each holds exactly what the other needs and neither lets go, so both hang forever, with no exception and no error log.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">Holds A</span><span class="lz-d">Inside <code>synchronized (lockA)</code>.</span></div><div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">Holds B</span><span class="lz-d">Inside <code>synchronized (lockB)</code>.</span></div><div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">Asks for B</span><span class="lz-d"><code>BLOCKED</code>, waiting for t2.</span></div><div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">Asks for A</span><span class="lz-d"><code>BLOCKED</code>, waiting for t1. The waiting cycle is closed.</span></div></div>
<pre><code class="language-java">import java.util.concurrent.CountDownLatch;

class Deadlock {
    static final Object lockA = new Object();
    static final Object lockB = new Object();
    static final CountDownLatch bothHoldOne = new CountDownLatch(2);

    static void takeBoth(Object first, Object second) {
        synchronized (first) {
            bothHoldOne.countDown();
            try { bothHoldOne.await(); } catch (InterruptedException e) { return; }
            synchronized (second) {
                System.out.println("never printed");
            }
        }
    }

    public static void main(String[] args) throws Exception {
        new Thread(() -&gt; takeBoth(lockA, lockB), "t1").start();
        new Thread(() -&gt; takeBoth(lockB, lockA), "t2").start();
    }
}</code></pre>
<p>The latch here counts from 2: each thread calls <code>countDown()</code> after taking its first lock, so both are sure to hold one lock before asking for the second. Run <code>java Deadlock.java</code>; the program never exits. In another terminal, find the pid with <code>jcmd -l</code>, then take a thread dump (a snapshot of every thread) with <code>jcmd &lt;pid&gt; Thread.print</code> or <code>jstack &lt;pid&gt;</code>. This is the part to look for (addresses differ on your machine):</p>
<div class="out">Found one Java-level deadlock:
=============================
"t1":
  waiting to lock monitor 0x000000787ca297a0 (object 0x0000007020737040, a java.lang.Object),
  which is held by "t2"

"t2":
  waiting to lock monitor 0x000000787ca296c0 (object 0x0000007020737030, a java.lang.Object),
  which is held by "t1"</div>
<p><strong>Prevention:</strong> (1) agree on a <em>fixed lock order</em>, so every thread takes A before B (for a money transfer, lock the account with the smaller id first); (2) or use <code>ReentrantLock.tryLock(1, TimeUnit.SECONDS)</code>: on timeout you get <code>false</code>, release what you hold, then retry later or report an error. <code>synchronized</code> has no timeout. Press Ctrl+C to end the demo. Full lesson: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1 — Deadlock, livelock and starvation</a>.</p>
<h4>Q 19. Is <code>hits++</code> on a <code>volatile int</code> correct with many threads?</h4>
<p><strong>Model answer:</strong> No. <code>hits++</code> is three steps: read, add, write.</p>
<pre><code class="language-java">static volatile int hits = 0;

Runnable job = () -&gt; { for (int i = 0; i &lt; 100_000; i++) hits++; };
List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
for (int i = 0; i &lt; 4; i++) threads.add(new Thread(job));
threads.forEach(Thread::start);
for (Thread x : threads) x.join();
System.out.println("volatile hits++ : " + hits + " / 400000");</code></pre>
<div class="out">volatile hits++ : 392483 / 400000</div>
<p>Bytecode of a <code>Counter</code> class with a volatile field and a <code>hit()</code> method that only does <code>hits++</code> (<code>javap -c -p</code>):</p>
<div class="out">
  void hit();
    Code:
       0: aload_0
       1: dup
       2: getfield      #7                  // Field hits:I
       5: iconst_1
       6: iadd
       7: putfield      #7                  // Field hits:I
      10: return</div>
<p><strong>Follow-up — why:</strong> <em>How do you fix it?</em> <code>AtomicInteger.incrementAndGet()</code>, <code>LongAdder</code> under heavy write contention, or <code>synchronized</code> when several variables must stay consistent. The lost count above changes between runs. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">8.5 — Atomics and CAS</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-2-4-race-condition">Spring Boot 2.4 — race conditions</a>.</p>
<p><strong>Common mistake:</strong> "volatile makes a variable thread-safe."</p>
<h4>Q 20. Without <code>volatile</code>, can a thread never see the stop flag?</h4>
<p><strong>Model answer:</strong> It can. With no happens-before relation, the JVM may let the loop use the old value forever.</p>
<pre><code class="language-java">static boolean plainStop = false;
static volatile boolean volatileStop = false;

Thread plain = new Thread(() -&gt; { while (!plainStop) { } });
Thread vol = new Thread(() -&gt; { while (!volatileStop) { } });
plain.setDaemon(true);
vol.setDaemon(true);
plain.start();
vol.start();
Thread.sleep(1000);
plainStop = true;
volatileStop = true;
plain.join(2000);
vol.join(2000);
System.out.println("plain flag    : still running = " + plain.isAlive());
System.out.println("volatile flag : still running = " + vol.isAlive());</code></pre>
<div class="out">plain flag    : still running = true
volatile flag : still running = false</div>
<p>On the authoring machine, every trial left the plain-flag thread still spinning 3 seconds after start. That is not a promise: another machine or JVM flag may let it stop. Both threads are daemons so the program can exit.</p>
<p><strong>Follow-up — why:</strong> <em>Why does adding <code>System.out.println</code> inside the loop "fix" it?</em> <code>println</code> synchronizes internally and makes it harder for the JIT (the just-in-time compiler, which turns bytecode into machine code while the program runs) to keep the old value. That is a side effect, not a guarantee for your code. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2 — happens-before</a>.</p>
<p><strong>Common mistake:</strong> Explaining only with "CPU cache". The proper answer uses the Java memory model: missing happens-before; the JIT may also reorder and keep values.</p>
<h4>Q 21. What if you catch <code>InterruptedException</code> and leave the block empty?</h4>
<p><strong>Model answer:</strong> The stop signal is lost. Throwing the exception has cleared the interrupt flag. Rethrow it, or set the flag again with <code>Thread.currentThread().interrupt()</code>.</p>
<pre><code class="language-java">Thread sleeper = new Thread(() -&gt; {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        System.out.println("in catch    : " + Thread.currentThread().isInterrupted());
        Thread.currentThread().interrupt();
        System.out.println("after reset : " + Thread.currentThread().isInterrupted());
    }
});
sleeper.start();
sleeper.interrupt();
sleeper.join();</code></pre>
<div class="out">in catch    : false
after reset : true</div>
<p><strong>Follow-up — why:</strong> <em>What if a thread pool task forgets to restore it?</em> A loop above checking <code>isInterrupted()</code> sees nothing and continues; <code>shutdownNow()</code> cannot stop it and shutdown is slow. Also: <code>sleep</code> keeps locks, <code>wait</code> releases the monitor of the object it waits on.</p>
<p><strong>Common mistake:</strong> Thinking <code>interrupt()</code> kills a thread. It is a request; code must cooperate. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">8.1 — thread life cycle</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I never needed locks in Node, so Java is the same".</strong> JavaScript on one event loop is not interrupted by another thread between two synchronous lines. A Java service usually serves requests on many threads sharing objects, so a singleton bean's field is shared data.</p></div>
<h3>F. ExecutorService and Future (Q22–25)</h3>
<p>A thread pool is a service counter. <code>corePoolSize</code> is the regular staff, the queue is the waiting seats, <code>maximumPoolSize</code> includes extra staff, and when both are full customers are turned away.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Below core?</span><span class="lz-d">Create a thread.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Room in queue?</span><span class="lz-d">Queue the task.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Below max?</span><span class="lz-d">Create an extra thread.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">No option</span><span class="lz-d">Rejection policy.</span></div></div>
<p>Exactly that order in <code>ThreadPoolExecutor.execute</code> (JDK 21):</p>
<pre><code class="language-java">int c = ctl.get();
if (workerCountOf(c) &lt; corePoolSize) {
    if (addWorker(command, true))
        return;
    c = ctl.get();
}
if (isRunning(c) &amp;&amp; workQueue.offer(command)) {
    int recheck = ctl.get();
    if (! isRunning(recheck) &amp;&amp; remove(command))
        reject(command);
    else if (workerCountOf(recheck) == 0)
        addWorker(null, false);
}
else if (!addWorker(command, false))
    reject(command);</code></pre>
<h4>Q 22. Core 1, max 2, queue 2: what happens with 5 long tasks?</h4>
<p><strong>Model answer:</strong> Task 1 creates a thread; 2 and 3 are queued; 4 creates the second thread; 5 is rejected (the default <code>AbortPolicy</code> throws <code>RejectedExecutionException</code>).</p>
<p>All 5 tasks call <code>release.await()</code> (the latch from Q18): they wait until <code>main</code> has submitted everything and calls <code>release.countDown()</code>. So no task finishes early, and the threads and the queue are guaranteed to fill up.</p>
<pre><code class="language-java">var pool = new ThreadPoolExecutor(1, 2, 10, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(2));
var release = new CountDownLatch(1);
Runnable block = () -&gt; {
    try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
};
for (int i = 1; i &lt;= 5; i++) {
    try {
        pool.execute(block);
        System.out.println("task " + i + ": threads=" + pool.getPoolSize()
                + " queued=" + pool.getQueue().size());
    } catch (RejectedExecutionException e) {
        System.out.println("task " + i + ": rejected");
    }
}
release.countDown();
pool.shutdown();</code></pre>
<div class="out">task 1: threads=1 queued=0
task 2: threads=1 queued=1
task 3: threads=1 queued=2
task 4: threads=2 queued=2
task 5: rejected</div>
<p><strong>Follow-up — why:</strong> <em>Which runs first, task 4 or task 2?</em> Task 4: it goes straight to the new thread while 2 and 3 wait. A pool does not guarantee submission order.</p>
<p><strong>Common mistake:</strong> "Fill up to max, then queue". It is the opposite. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">9.1 — ThreadPoolExecutor</a>.</p>
<h4>Q 23. Why do many teams ban <code>Executors.newFixedThreadPool</code> for request-driven work?</h4>
<p><strong>Model answer:</strong> It uses a <code>LinkedBlockingQueue</code> with no set bound. If work arrives faster than it is processed, the queue grows, latency rises and the heap may run out.</p>
<pre><code class="language-java">var fixed = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);
System.out.println("queue = " + fixed.getQueue().getClass().getSimpleName());
System.out.println("free slots = " + fixed.getQueue().remainingCapacity());
fixed.shutdown();</code></pre>
<div class="out">queue = LinkedBlockingQueue
free slots = 2147483647</div>
<p><strong>Follow-up — why:</strong> <em>With an unbounded queue, does <code>maximumPoolSize</code> matter?</em> No: the queue is never "full", so step 3 is never reached. Use <code>ThreadPoolExecutor</code> with a bounded queue and an explicit policy, e.g. <code>CallerRunsPolicy</code> so the submitter does the work and slows down.</p>
<p><strong>Common mistake:</strong> "newCachedThreadPool is safer". Its max is <code>Integer.MAX_VALUE</code>, moving the risk from queue to threads. An attacker only needs many slow requests.</p>
<h4>Q 24. <code>execute</code> vs <code>submit</code> when the task throws?</h4>
<p><strong>Model answer:</strong> <code>execute</code>: the exception escapes the thread to the uncaught exception handler. <code>submit</code>: it is stored in the <code>Future</code>; if nobody calls <code>get()</code>, it is silent.</p>
<pre><code class="language-java">ExecutorService es = Executors.newSingleThreadExecutor();
Future&lt;?&gt; f = es.submit(() -&gt; { throw new IllegalArgumentException("bad id"); });
Thread.sleep(200);
System.out.println("submit: nothing printed, isDone=" + f.isDone() + " state=" + f.state());
try {
    f.get();
} catch (ExecutionException e) {
    System.out.println("get(): cause = " + e.getCause());
}
es.shutdown();</code></pre>
<div class="out">submit: nothing printed, isDone=true state=FAILED
get(): cause = java.lang.IllegalArgumentException: bad id</div>
<p><strong>Follow-up — why:</strong> <em>How do you get the real cause?</em> <code>ExecutionException.getCause()</code>. <code>Future.state()</code> exists since JDK 19.</p>
<p><strong>Common mistake:</strong> <code>submit</code>, drop the Future, then wonder "the job did not run and the log is empty". See <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3 — ExecutorService</a>.</p>
<h4>Q 25. When <code>future.get(100, ms)</code> times out, does the task stop?</h4>
<p><strong>Model answer:</strong> No. Only the waiter stops waiting. <code>cancel(true)</code> sends an interrupt; a task that ignores the flag keeps running even though <code>isDone()</code> is already true.</p>
<pre><code class="language-java">ExecutorService one = Executors.newSingleThreadExecutor();
var started = new CountDownLatch(1);
var finished = new CountDownLatch(1);
Future&lt;?&gt; slow = one.submit(() -&gt; {
    started.countDown();
    long end = System.nanoTime() + 1_000_000_000L;
    while (System.nanoTime() &lt; end) { }
    System.out.println("task still finished, interrupted=" + Thread.currentThread().isInterrupted());
    finished.countDown();
});
started.await();
try {
    slow.get(100, TimeUnit.MILLISECONDS);
} catch (TimeoutException e) {
    System.out.println("get timed out, isDone=" + slow.isDone());
}
System.out.println("cancel(true) returned " + slow.cancel(true) + ", isDone=" + slow.isDone());
finished.await();
one.shutdown();</code></pre>
<div class="out">get timed out, isDone=false
cancel(true) returned true, isDone=true
task still finished, interrupted=true</div>
<p><strong>Follow-up — why:</strong> <em>How do you write a cancellable task?</em> Check <code>Thread.currentThread().isInterrupted()</code> in long loops; let blocking calls throw <code>InterruptedException</code>; set timeouts on network clients. <code>CompletableFuture.cancel</code> does not even interrupt the running thread: see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3 — CompletableFuture</a>.</p>
<p><strong>Common mistake:</strong> Reading <code>isDone()</code> as "the thread is free".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Forgetting shutdown is harmless".</strong> Pool threads from <code>Executors</code> are non-daemon by default, so a command-line JVM may not exit. Call <code>shutdown()</code> then <code>awaitTermination</code>; since JDK 19 <code>ExecutorService</code> works in try-with-resources.</p></div>
<h3>Follow-ups and common wrong answers: a self-check table</h3>
<table><thead><tr><th>Familiar claim</th><th>Say it correctly</th></tr></thead><tbody><tr><td>A bucket over 8 becomes a tree</td><td>The table must also be at least 64</td></tr><tr><td>ConcurrentHashMap uses segments</td><td>Since Java 8: CAS and first-node locks</td></tr><tr><td>Erasure removes everything</td><td>Declarations keep signatures; objects carry no type argument</td></tr><tr><td>volatile is a light lock</td><td>Visibility and ordering, no mutual exclusion</td></tr><tr><td>A timeout stops the task</td><td>Only the waiter stops waiting</td></tr></tbody></table>
<p>When you do not know, say "I am not sure, here is how I would check" and describe a small experiment. Inventing a flag or method name costs far more.</p>
<h3>How companies do it</h3>
<ul><li><strong>Code review:</strong> look for check-then-act on shared maps, mutable fields in singleton beans, and catch blocks swallowing <code>InterruptedException</code>.</li><li><strong>Configuration:</strong> named pool threads, bounded queues, a deliberate rejection policy, timeouts on network calls.</li><li><strong>Team rules:</strong> no new unchecked warnings; no side effects in streams.</li><li><strong>Observability:</strong> <code>jstack</code> or <code>jcmd &lt;pid&gt; Thread.print</code> to see where threads are <code>BLOCKED</code>; track queue length and rejected tasks. For a Spring Boot service in Docker on a VPS, these numbers separate "not enough CPU" from "waiting for the database".</li></ul>
<h3>What interviewers will ask</h3>
<p><strong>Fresher:</strong> "Which Map did you use in your SWP391 project, and why?" Model: describe the data, the main operation, and whether threads share it. <em>Why not TreeMap?</em> No ordering needed, so no O(log n) cost. Mistake: only naming the class.</p>
<p><strong>1–2 years:</strong> "How would you write an in-memory view counter per article?" Model: <code>ConcurrentHashMap&lt;Long, LongAdder&gt;</code> with <code>computeIfAbsent(id, k -&gt; new LongAdder()).increment()</code>. <em>Why is it not enough with two service instances?</em> Each JVM has its own memory; you need a shared store. Mistake: adding <code>synchronized</code> and calling it done.</p>
<p><strong>1–2 years:</strong> "An API slows down and the log shows no errors. What do you suspect?" Model: work piling in a pool queue, or threads waiting on I/O without timeouts; take a thread dump. <em>Why can more threads be worse?</em> If database connections are the bottleneck, you only add people to the line.</p>
<p><strong>3–4 years:</strong> "Design a cache where 100 requests do not compute the same value." Model: the map holds a <code>CompletableFuture</code>, heavy work runs outside the lock, failures remove the entry. <em>Why not compute inside computeIfAbsent?</em> It holds the bucket lock while waiting. Deeper questions are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<p>The three complete files to save and run:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.*;

class TreeifyDemo {
    // [q3]
    record Key(int id) implements Comparable&lt;Key&gt; {
        @Override public int hashCode() { return 42; }
        @Override public int compareTo(Key o) { return Integer.compare(id, o.id); }
    }
    // [/q3]

    public static void main(String[] args) throws Exception {
        System.out.println("== q3");
        Field tableField = HashMap.class.getDeclaredField("table");
        tableField.setAccessible(true);
        // [q3]
        Map&lt;Key, Integer&gt; map = new HashMap&lt;&gt;();
        for (int i = 1; i &lt;= 12; i++) {
            map.put(new Key(i), i);
            Object[] table = (Object[]) tableField.get(map);
            Object head = table[42 &amp; (table.length - 1)];
            if (i &gt;= 8) {
                System.out.println("size=" + i + "  table=" + table.length
                        + "  node=" + head.getClass().getSimpleName());
            }
        }
        // [/q3]
    }
}</code></pre>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class ChmDemo {
    static void runInFourThreads(Runnable job) throws InterruptedException {
        List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 4; i++) threads.add(new Thread(job));
        threads.forEach(Thread::start);
        for (Thread t : threads) t.join();
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== q7");
        // [q7]
        var map = new ConcurrentHashMap&lt;String, Integer&gt;();
        runInFourThreads(() -&gt; {
            for (int i = 0; i &lt; 100_000; i++) {
                Integer old = map.get("bad");
                map.put("bad", old == null ? 1 : old + 1);
                map.merge("good", 1, Integer::sum);
            }
        });
        System.out.println("get + put : " + map.get("bad") + " / 400000");
        System.out.println("merge     : " + map.get("good") + " / 400000");
        // [/q7]
        System.out.println("== q8");
        // [q8]
        Map&lt;String, String&gt; plain = new HashMap&lt;&gt;();
        plain.put("k", null);
        System.out.println("HashMap get=" + plain.get("k") + " containsKey=" + plain.containsKey("k"));
        try {
            new ConcurrentHashMap&lt;String, String&gt;().put("k", null);
        } catch (NullPointerException e) {
            System.out.println("ConcurrentHashMap put(k, null): " + e.getClass().getSimpleName());
        }
        // [/q8]
        System.out.println("== q9");
        // [q9]
        Map&lt;Integer, Integer&gt; hm = new HashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
        try {
            for (Integer k : hm.keySet()) hm.put(k + 100, 0);
        } catch (ConcurrentModificationException e) {
            System.out.println("HashMap: " + e.getClass().getSimpleName());
        }
        var chm = new ConcurrentHashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
        for (Integer k : chm.keySet()) if (k &lt; 100) chm.put(k + 100, 0);
        System.out.println("ConcurrentHashMap: no exception, size=" + chm.size());
        // [/q9]
    }
}</code></pre>
<pre><code class="language-java">import java.util.concurrent.*;

class ExecutorDemo {
    public static void main(String[] args) throws Exception {
        System.out.println("== q22");
        // [q22]
        var pool = new ThreadPoolExecutor(1, 2, 10, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(2));
        var release = new CountDownLatch(1);
        Runnable block = () -&gt; {
            try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        };
        for (int i = 1; i &lt;= 5; i++) {
            try {
                pool.execute(block);
                System.out.println("task " + i + ": threads=" + pool.getPoolSize()
                        + " queued=" + pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                System.out.println("task " + i + ": rejected");
            }
        }
        release.countDown();
        pool.shutdown();
        // [/q22]
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("== q23");
        // [q23]
        var fixed = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);
        System.out.println("queue = " + fixed.getQueue().getClass().getSimpleName());
        System.out.println("free slots = " + fixed.getQueue().remainingCapacity());
        fixed.shutdown();
        // [/q23]
        System.out.println("== q24");
        // [q24]
        ExecutorService es = Executors.newSingleThreadExecutor();
        Future&lt;?&gt; f = es.submit(() -&gt; { throw new IllegalArgumentException("bad id"); });
        Thread.sleep(200);
        System.out.println("submit: nothing printed, isDone=" + f.isDone() + " state=" + f.state());
        try {
            f.get();
        } catch (ExecutionException e) {
            System.out.println("get(): cause = " + e.getCause());
        }
        es.shutdown();
        // [/q24]
        es.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("== q25");
        // [q25]
        ExecutorService one = Executors.newSingleThreadExecutor();
        var started = new CountDownLatch(1);
        var finished = new CountDownLatch(1);
        Future&lt;?&gt; slow = one.submit(() -&gt; {
            started.countDown();
            long end = System.nanoTime() + 1_000_000_000L;
            while (System.nanoTime() &lt; end) { }
            System.out.println("task still finished, interrupted=" + Thread.currentThread().isInterrupted());
            finished.countDown();
        });
        started.await();
        try {
            slow.get(100, TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            System.out.println("get timed out, isDone=" + slow.isDone());
        }
        System.out.println("cancel(true) returned " + slow.cancel(true) + ", isDone=" + slow.isDone());
        finished.await();
        one.shutdown();
        // [/q25]
    }
}</code></pre>
<div class="callout ok"><ol><li>Run <code>02-treeify.java</code> with the command in section 0. Change the loop to 20 elements and predict which lines show <code>TreeNode</code>.</li><li>In <code>03-chm.java</code>, replace <code>merge</code> with <code>compute</code> for the key "good" and run 3 times.</li><li>In <code>07-executor.java</code>, add <code>new ThreadPoolExecutor.CallerRunsPolicy()</code> as the last constructor argument of the pool in Q22. Before running, predict what happens to task 5, which waits on a latch that the main thread must open.</li><li>Record yourself answering Q3, Q20 and Q23, one minute each.</li></ol><p><strong>Done when:</strong> (1) every line from size 11 prints <code>TreeNode</code>; (2) all 3 runs give 400000 for "good"; (3) you can explain why the program hangs at task 5 (<code>CallerRunsPolicy</code> makes main run task 5 itself; that task calls <code>release.await()</code>, but the <code>release.countDown()</code> line is also run by main and comes later, so main waits for itself) — press Ctrl+C to exit.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Treeify</span><span class="v">Turning a bucket's list into a red-black tree.</span></div><div class="kv"><span class="k">CAS</span><span class="v">Write only if the current value is as expected, in one step.</span></div><div class="kv"><span class="k">Erasure</span><span class="v">javac removes type arguments from running code.</span></div><div class="kv"><span class="k">Lazy</span><span class="v">Work happens only when a result is needed.</span></div><div class="kv"><span class="k">Happens-before</span><span class="v">The guarantee that a later thread sees an earlier thread's work.</span></div><div class="kv"><span class="k">Interrupt</span><span class="v">A request to stop that needs cooperating code.</span></div><div class="kv"><span class="k">Rejection policy</span><span class="v">What a pool does when it cannot accept more.</span></div><div class="kv"><span class="k">Latch (countdown gate)</span><span class="v"><code>await()</code> blocks until <code>countDown()</code> brings the count to 0.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>HashMap picks a bucket from the low bits of the spread hash; it treeifies when the bucket is long and the table reaches 64.</li><li>ConcurrentHashMap is safe per operation; sequences need <code>merge</code> or <code>compute</code>.</li><li>Generics are checked at compile time; unchecked warnings are where that promise leaks.</li><li>Streams run only with a terminal operation and may skip unneeded work.</li><li>volatile gives visibility, synchronized adds mutual exclusion; never swallow interrupts.</li><li>Pools go core, queue, max, reject; bound the queue.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">ThreadPoolExecutor Javadoc (JDK 21)</span><span class="lc-sub">Rules for core, max, queues and rejection policies.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">ConcurrentHashMap Javadoc (JDK 21)</span><span class="lc-sub">Guarantees about iteration, size and compute methods.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">JLS chapter 17 — Threads and Locks</span><span class="lc-sub">The official definition of happens-before.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.2 · Phỏng vấn 1–2 năm</span>
<h2>Ở mức 1–2 năm, người hỏi không dừng ở "nó là gì" mà hỏi "bên trong chạy ra sao và hỏng khi nào"</h2>
<p class="lead">25 câu về bên trong collections (cấu trúc chứa dữ liệu), generics (kiểu tham số hoá), stream (dòng xử lý dữ liệu) và đa luồng nền. Mỗi câu có câu trả lời mẫu, câu đào sâu kèm đáp án, lỗi hay gặp và link tới bài dạy nó.</p>
<h3>Cách dùng ngân hàng câu hỏi này</h3>
<p>Liên tưởng: bài 13.1 giống thi lý thuyết lái xe, bài này giống lúc giám khảo hỏi "xe chết máy giữa dốc thì làm gì". Hãy <strong>che đáp án</strong>, nói thành tiếng chừng một phút, đoán output (kết quả in ra), rồi mới đọc.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kết luận</span><span class="lz-d">Trả lời thẳng trong một câu.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cơ chế</span><span class="lz-d">Hàm nào, cấu trúc nào, luồng nào làm việc đó.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khi nó hỏng</span><span class="lz-d">Nêu một tình huống sai và triệu chứng.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cách chọn</span><span class="lz-d">Bạn sẽ dùng gì thay, đánh đổi gì.</span></div></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5 — Java, OOP và Spring Boot</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-2-7-lab-2">Spring Boot 2.7 — lab và câu hỏi chương 2</a>: hợp đồng equals/hashCode, chọn Map nào, tính lười của stream, dùng Optional ở đâu, tranh chấp khi đặt chỗ, virtual thread. Ý cốt lõi: trả lời theo định nghĩa, cơ chế, ví dụ, đánh đổi. Bài này không hỏi lại các câu đó mà đi vào lớp bên dưới. Câu mức fresher (mới ra trường) ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>.</p></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HashMap bên trong</div><div class="lz-nsub">Câu 1–5: bucket, resize, treeify, LRU.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ConcurrentHashMap</div><div class="lz-nsub">Câu 6–9: khoá, cập nhật nguyên tử, null, duyệt.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Generics</div><div class="lz-nsub">Câu 10–13: erasure, wildcard, bridge, heap pollution.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stream và Optional</div><div class="lz-nsub">Câu 14–17.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">synchronized, volatile</div><div class="lz-nsub">Câu 18–21.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">ExecutorService, Future</div><div class="lz-nsub">Câu 22–25.</div></div></div></div>
<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Cần JDK 21. Đoạn mã dưới mỗi câu là <em>trích đoạn</em> từ chương trình đã chạy; output chép từ lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn có thể khác. Ba tệp dùng để thực hành được in nguyên văn ở mục 🧪 Thực hành. Lưu đúng tên rồi chạy:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 02-treeify.java
java 03-chm.java
java 07-executor.java</code></pre>
<p><code>--add-opens</code> cho phép reflection (soi cấu trúc lúc chạy) đọc trường riêng của <code>java.util</code>. Chỉ dùng để học, không đưa vào mã sản phẩm.</p>
<h3>A. HashMap bên trong và treeify (câu 1–5)</h3>
<p>Liên tưởng: HashMap là dãy tủ đồ đánh số. Mã băm (hash code) quyết định bạn tới tủ nào; nhiều người chung một tủ thì phải lục từng món. Mỗi tủ gọi là một bucket (ngăn).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">hashCode()</span><span class="lz-d">Khoá tự tính một số int.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trộn bit</span><span class="lz-d"><code>h ^ (h &gt;&gt;&gt; 16)</code> đưa bit cao xuống thấp.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chọn ngăn</span><span class="lz-d"><code>(n - 1) &amp; hash</code>, với n là độ dài bảng.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">So trong ngăn</span><span class="lz-d">So hash, rồi <code>equals()</code>.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Nở bảng</span><span class="lz-d">size vượt ngưỡng thì <code>resize()</code>.</span></div></div>
<p>Đoạn thật trong <code>HashMap.java</code> (JDK 21), hàm <code>putVal</code> — ngăn trống thì đặt nút mới ngay:</p>
<pre><code class="language-java">if ((p = tab[i = (n - 1) &amp; hash]) == null)
    tab[i] = newNode(hash, key, value, null);</code></pre>
<h4>Câu 1. Hai khoá khác nhau có cùng mã băm thì HashMap làm gì?</h4>
<p><strong>Trả lời mẫu:</strong> Chúng vào cùng một ngăn (va chạm — collision). HashMap giữ cả hai, nối thành danh sách hoặc cây. Khi tra, nó so hash trước, rồi dùng <code>==</code> hoặc <code>equals()</code> để nhận đúng khoá.</p>
<pre><code class="language-java">for (String key : new String[] {"SE1801", "Aa", "BB"}) {
    int h = key.hashCode();
    int hash = h ^ (h &gt;&gt;&gt; 16);
    System.out.println(key + "  hashCode=" + h + "  bucket(n=16)=" + (15 &amp; hash));
}</code></pre>
<div class="out">SE1801  hashCode=-1853509702  bucket(n=16)=15
Aa  hashCode=2112  bucket(n=16)=0
BB  hashCode=2112  bucket(n=16)=0</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao phải trộn <code>h &gt;&gt;&gt; 16</code> khi đã có hashCode?</em> Chỉ số ngăn chỉ nhìn các bit thấp (với n = 16 là 4 bit cuối). Trộn giúp bit cao cũng tham gia. Nó không cứu được hai khoá có hashCode giống hệt như "Aa" và "BB".</p>
<p><strong>Lỗi hay gặp:</strong> Nói "trùng hash thì giá trị sau ghi đè giá trị trước". Chỉ ghi đè khi khoá <em>bằng nhau theo equals</em>. Chi tiết: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2 — HashMap từ mã nguồn</a>.</p>
<h4>Câu 2. Khi resize, HashMap có tính lại hashCode của từng khoá không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Hash đã lưu trong mỗi nút. Bảng gấp đôi, nên mỗi mục hoặc ở nguyên chỉ số cũ <code>i</code>, hoặc sang <code>i + oldCap</code>. Chỉ cần xét một bit: <code>hash &amp; oldCap</code>.</p>
<pre><code class="language-java">for (int hash : new int[] {5, 21, 37, 53}) {
    System.out.println("hash=" + hash + "  old(n=16)=" + (hash &amp; 15)
            + "  new(n=32)=" + (hash &amp; 31) + "  hash&amp;16=" + (hash &amp; 16));
}</code></pre>
<div class="out">hash=5  old(n=16)=5  new(n=32)=5  hash&amp;16=0
hash=21  old(n=16)=5  new(n=32)=21  hash&amp;16=16
hash=37  old(n=16)=5  new(n=32)=5  hash&amp;16=0
hash=53  old(n=16)=5  new(n=32)=21  hash&amp;16=16</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao chỉ một bit là đủ?</em> Sức chứa luôn là luỹ thừa của 2. Gấp đôi thì mặt nạ <code>n - 1</code> thêm đúng một bit. Bit đó bằng 0 thì chỉ số giữ nguyên, bằng 1 thì cộng thêm sức chứa cũ.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "resize băm lại toàn bộ nên gọi lại hashCode()". Vẫn tốn O(n) để chuyển nút, nhưng không gọi lại <code>hashCode()</code>.</p>
<h4>Câu 3. Cứ ngăn nào dài hơn 8 nút là thành cây đỏ-đen, đúng không?</h4>
<p><strong>Trả lời mẫu:</strong> Chưa đủ. Bảng còn phải dài ít nhất 64 (<code>MIN_TREEIFY_CAPACITY</code>). Bảng nhỏ hơn thì HashMap chọn nở bảng. Đầu hàm <code>treeifyBin</code> trong mã JDK:</p>
<pre><code class="language-java">final void treeifyBin(Node&lt;K,V&gt;[] tab, int hash) {
    int n, index; Node&lt;K,V&gt; e;
    if (tab == null || (n = tab.length) &lt; MIN_TREEIFY_CAPACITY)
        resize();</code></pre>
<p>Thí nghiệm: một khoá cố tình trả cùng hashCode cho mọi đối tượng.</p>
<pre><code class="language-java">record Key(int id) implements Comparable&lt;Key&gt; {
    @Override public int hashCode() { return 42; }
    @Override public int compareTo(Key o) { return Integer.compare(id, o.id); }
}

Map&lt;Key, Integer&gt; map = new HashMap&lt;&gt;();
for (int i = 1; i &lt;= 12; i++) {
    map.put(new Key(i), i);
    Object[] table = (Object[]) tableField.get(map);
    Object head = table[42 &amp; (table.length - 1)];
    if (i &gt;= 8) {
        System.out.println("size=" + i + "  table=" + table.length
                + "  node=" + head.getClass().getSimpleName());
    }
}</code></pre>
<div class="out">size=8  table=16  node=Node
size=9  table=32  node=Node
size=10  table=64  node=Node
size=11  table=64  node=TreeNode
size=12  table=64  node=TreeNode</div>
<p>Vì sao size 8 chưa có gì xảy ra? <code>putVal</code> chỉ gọi <code>treeifyBin</code> khi vừa nối thêm nút vào ngăn <em>đã có từ 8 nút</em>, tức từ nút thứ 9 trở đi. Lúc đó bảng còn dưới 64 nên mỗi lần gọi chỉ nở bảng: lần put thứ 9 nở 16→32, lần thứ 10 nở 32→64, đến lần thứ 11 ngăn mới thành cây.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao ưu tiên nở bảng trước khi dựng cây?</em> Bảng nhỏ thì ngăn dài thường do thiếu chỗ, nở bảng là tách được. Nút cây (<code>TreeNode</code>) lại to hơn nút thường. Ở thí nghiệm này mọi hash bằng nhau nên nở bảng vô ích, tới 64 mới thành cây. Cây trở về danh sách khi nửa tách ra lúc resize còn không quá 6 nút (<code>UNTREEIFY_THRESHOLD</code>), và cũng có thể khi xoá làm cây quá nhỏ.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "treeify nên HashMap luôn O(log n)". Trung bình vẫn là O(1) khi hashCode phân tán tốt; cây chỉ là lưới đỡ cho trường hợp xấu. Kẻ xấu có thể cố gửi nhiều khoá va chạm để làm chậm máy chủ (hash flooding), nên hãy giới hạn số tham số và cỡ request.</p>
<h4>Câu 4. Biết trước có 1000 phần tử, viết <code>new HashMap&lt;&gt;(1000)</code> đã đủ tránh resize chưa?</h4>
<p><strong>Trả lời mẫu:</strong> Chưa. Số 1000 là sức chứa bảng (được làm tròn lên 1024), không phải số phần tử. Ngưỡng nở là 1024 × 0,75 = 768. Từ JDK 19 có <code>HashMap.newHashMap(1000)</code> tính theo số mục dự kiến.</p>
<pre><code class="language-java">Map&lt;Integer, Integer&gt; a = new HashMap&lt;&gt;(1000);
Map&lt;Integer, Integer&gt; b = HashMap.newHashMap(1000);
a.put(0, 0);
b.put(0, 0);
System.out.println("start : new HashMap&lt;&gt;(1000) table=" + tableLength(a)
        + " | newHashMap(1000) table=" + tableLength(b));
for (int i = 1; i &lt; 1000; i++) { a.put(i, i); b.put(i, i); }
System.out.println("1000  : new HashMap&lt;&gt;(1000) table=" + tableLength(a)
        + " | newHashMap(1000) table=" + tableLength(b));</code></pre>
<div class="out">start : new HashMap&lt;&gt;(1000) table=1024 | newHashMap(1000) table=2048
1000  : new HashMap&lt;&gt;(1000) table=2048 | newHashMap(1000) table=2048</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao hệ số tải (load factor) mặc định là 0,75 chứ không phải 1?</em> Đây là đánh đổi: bảng càng đầy càng tiết kiệm chỗ nhưng càng nhiều va chạm. 0,75 là mức giữa mà JDK chọn; đổi nó chỉ khi đã đo.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "bảng cấp ngay lúc <code>new</code>". Bảng được cấp lười, ở lần <code>put</code> đầu — vì vậy chương trình in độ dài sau khi đã put một mục.</p>
<h4>Câu 5. Làm cache LRU (bỏ mục lâu không dùng nhất) bằng thư viện chuẩn thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> Kế thừa <code>LinkedHashMap</code>, đặt tham số <code>accessOrder = true</code> và ghi đè <code>removeEldestEntry</code>.</p>
<pre><code class="language-java">Map&lt;String, Integer&gt; lru = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry&lt;String, Integer&gt; eldest) {
        return size() &gt; 3;
    }
};
lru.put("a", 1);
lru.put("b", 2);
lru.put("c", 3);
lru.get("a");
lru.put("d", 4);
System.out.println(lru.keySet());</code></pre>
<div class="out">[c, a, d]</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao <code>b</code> bị đuổi mà không phải <code>a</code>?</em> <code>get("a")</code> đã đưa <code>a</code> về cuối dây xích thứ tự, nên <code>b</code> thành "già nhất" khi thêm <code>d</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Dùng nó chung cho nhiều luồng. Với <code>accessOrder</code> bật, ngay cả <code>get</code> cũng sửa cấu trúc. Phải khoá bên ngoài hoặc dùng thư viện cache. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3 — LinkedHashMap và TreeMap</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "HashMap giữ thứ tự chèn, em chạy thử thấy đúng".</strong> Thứ tự duyệt phụ thuộc ngăn, vài khoá số nhỏ trông có vẻ đúng thứ tự do may mắn. Cần thứ tự thì dùng <code>LinkedHashMap</code> hoặc <code>TreeMap</code>.</p></div>
<h3>B. ConcurrentHashMap (câu 6–9)</h3>
<p>Liên tưởng: thay vì khoá cả phòng tủ, chỉ khoá đúng một tủ đang sửa. Người mở tủ khác không phải chờ.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Đọc (get)</span><span class="lz-v">Không lấy khoá</span></div><div class="lz-layer"><span class="lz-k">Ghi vào ngăn trống</span><span class="lz-v">Một lệnh CAS (so sánh rồi đổi, nguyên tử)</span></div><div class="lz-layer"><span class="lz-k">Ghi vào ngăn đã có nút</span><span class="lz-v"><code>synchronized</code> trên nút đầu của ngăn</span></div><div class="lz-layer"><span class="lz-k">Đang nở bảng</span><span class="lz-v">Luồng ghi gặp dấu hiệu chuyển thì vào giúp</span></div></div>
<h4>Câu 6. ConcurrentHashMap khác <code>Collections.synchronizedMap</code> ở chỗ khoá thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> <code>synchronizedMap</code> dùng một khoá chung cho mọi thao tác. ConcurrentHashMap (từ Java 8) đọc không khoá, ghi ngăn trống bằng CAS, còn ngăn đã có nút thì khoá riêng nút đầu. Đoạn trong <code>putVal</code> của <code>ConcurrentHashMap.java</code>:</p>
<pre><code class="language-java">else if ((f = tabAt(tab, i = (n - 1) &amp; hash)) == null) {
    if (casTabAt(tab, i, null, new Node&lt;K,V&gt;(hash, key, value)))
        break;                   // no lock when adding to empty bin
}
else if ((fh = f.hash) == MOVED)
    tab = helpTransfer(tab, f);</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao ngăn trống dùng CAS được mà ngăn có nút thì phải khoá?</em> Ngăn trống chỉ cần đổi một ô từ null sang nút mới, một lệnh là xong. Ngăn có nút phải duyệt rồi sửa nhiều bước, cần loại trừ nhau.</p>
<p><strong>Lỗi hay gặp:</strong> Trả lời "chia 16 segment". Đó là thiết kế của Java 7 trở về trước. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4 — ConcurrentHashMap từ mã nguồn</a>.</p>
<h4>Câu 7. Đã dùng ConcurrentHashMap thì đếm bằng <code>get</code> rồi <code>put</code> có an toàn không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Từng lời gọi an toàn, nhưng chuỗi hai lời gọi thì không: hai luồng cùng đọc một giá trị cũ rồi ghi đè nhau. Dùng <code>merge</code>, <code>compute</code> hoặc <code>LongAdder</code>.</p>
<pre><code class="language-java">var map = new ConcurrentHashMap&lt;String, Integer&gt;();
runInFourThreads(() -&gt; {
    for (int i = 0; i &lt; 100_000; i++) {
        Integer old = map.get("bad");
        map.put("bad", old == null ? 1 : old + 1);
        map.merge("good", 1, Integer::sum);
    }
});
System.out.println("get + put : " + map.get("bad") + " / 400000");
System.out.println("merge     : " + map.get("good") + " / 400000");</code></pre>
<div class="out">get + put : 369835 / 400000
merge     : 400000 / 400000</div>
<p>Số của dòng đầu đổi sau mỗi lần chạy (đây là một lần chạy). Dòng <code>merge</code> luôn đủ vì cả đọc, tính, ghi diễn ra nguyên tử cho khoá đó.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Nếu hàm trong <code>compute</code> gọi API mất 2 giây thì sao?</em> Hàm chạy khi đang giữ khoá ngăn, nên luồng khác ghi vào ngăn đó bị chặn. Giữ hàm ngắn, và đừng sửa chính map đó từ bên trong hàm.</p>
<p><strong>Lỗi hay gặp:</strong> "Map thread-safe (an toàn đa luồng) nên mã của em thread-safe."</p>
<h4>Câu 8. Vì sao ConcurrentHashMap cấm khoá và giá trị null?</h4>
<p><strong>Trả lời mẫu:</strong> Trong môi trường nhiều luồng, <code>get</code> trả null phải có đúng một nghĩa: không có. Nếu cho phép null, bạn không phân biệt được bằng <code>containsKey</code> rồi <code>get</code>, vì giữa hai lời gọi luồng khác có thể đã sửa.</p>
<pre><code class="language-java">Map&lt;String, String&gt; plain = new HashMap&lt;&gt;();
plain.put("k", null);
System.out.println("HashMap get=" + plain.get("k") + " containsKey=" + plain.containsKey("k"));
try {
    new ConcurrentHashMap&lt;String, String&gt;().put("k", null);
} catch (NullPointerException e) {
    System.out.println("ConcurrentHashMap put(k, null): " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">HashMap get=null containsKey=true
ConcurrentHashMap put(k, null): NullPointerException</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Cần lưu "đã tra nhưng không có" thì làm sao?</em> Lưu một giá trị đại diện, ví dụ <code>Optional.empty()</code> trong bộ nhớ đệm nội bộ, hoặc một hằng đối tượng riêng.</p>
<p><strong>Lỗi hay gặp:</strong> Đổi HashMap sang ConcurrentHashMap mà không kiểm dữ liệu null, rồi gặp <code>NullPointerException</code> trên môi trường thật.</p>
<h4>Câu 9. Vừa duyệt vừa thêm vào ConcurrentHashMap có ném ConcurrentModificationException không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Iterator (bộ duyệt) của nó là nhất quán yếu (weakly consistent): duyệt tiếp an toàn, có thể thấy hoặc không thấy thay đổi xảy ra sau khi nó được tạo.</p>
<pre><code class="language-java">Map&lt;Integer, Integer&gt; hm = new HashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
try {
    for (Integer k : hm.keySet()) hm.put(k + 100, 0);
} catch (ConcurrentModificationException e) {
    System.out.println("HashMap: " + e.getClass().getSimpleName());
}
var chm = new ConcurrentHashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
for (Integer k : chm.keySet()) if (k &lt; 100) chm.put(k + 100, 0);
System.out.println("ConcurrentHashMap: no exception, size=" + chm.size());</code></pre>
<div class="out">HashMap: ConcurrentModificationException
ConcurrentHashMap: no exception, size=6</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vậy <code>size()</code> có chính xác không?</em> Khi không ai đang ghi thì đúng. Khi đang ghi, đó là con số ước tính tại một thời điểm: nó được cộng từ <code>baseCount</code> và các ô đếm (<code>sumCount</code>). Đừng dùng <code>size()</code> để quyết định "còn chỗ" rồi mới ghi.</p>
<p><strong>Lỗi hay gặp:</strong> Coi iterator là ảnh chụp đứng yên của map. Nó không phải bản sao.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "if (!map.containsKey(k)) map.put(k, v)".</strong> Đây là kiểm rồi làm, có khe hở. Dùng <code>putIfAbsent</code> hoặc <code>computeIfAbsent</code>.</p></div>
<h3>C. Generics và erasure (câu 10–13)</h3>
<p>Liên tưởng: generics là nhãn dán trên hộp. Nhân viên kiểm kho (trình biên dịch) đọc nhãn rất kỹ; xe chở hàng (JVM) phần lớn chỉ thấy cái hộp. Erasure (xoá kiểu) là việc bóc tham số kiểu khỏi mã chạy.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Mã nguồn</span><span class="lz-t"><code>List&lt;String&gt;</code></span><span class="lz-d">javac kiểm kiểu.</span></div><div class="lz-step"><span class="lz-k">Biên dịch</span><span class="lz-t">Xoá tham số kiểu</span><span class="lz-d"><code>T</code> thành <code>Object</code> hoặc cận trên.</span></div><div class="lz-step"><span class="lz-k">Chỗ đọc ra</span><span class="lz-t">Chèn <code>checkcast</code></span><span class="lz-d">Ép kiểu tự động.</span></div><div class="lz-step"><span class="lz-k">Lúc chạy</span><span class="lz-t">Chỉ còn <code>List</code></span><span class="lz-d">Không hỏi được "list của gì".</span></div></div>
<h4>Câu 10. <code>List&lt;String&gt;</code> và <code>List&lt;Integer&gt;</code> lúc chạy khác lớp nhau không?</h4>
<p><strong>Trả lời mẫu:</strong> Không, cùng là một lớp. Vì vậy không viết được <code>new T()</code>, <code>new T[10]</code> hay <code>x instanceof List&lt;String&gt;</code> khi x là Object.</p>
<pre><code class="language-java">List&lt;String&gt; names = new ArrayList&lt;&gt;();
List&lt;Integer&gt; scores = new ArrayList&lt;&gt;();
System.out.println("same class: " + (names.getClass() == scores.getClass()));
System.out.println("class name: " + names.getClass().getName());</code></pre>
<div class="out">same class: true
class name: java.util.ArrayList</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao Java chọn xoá kiểu?</em> Để mã generics (Java 5) chạy chung với thư viện cũ không có kiểu tham số. Giá là mất thông tin kiểu lúc chạy; thư viện như Jackson phải dùng mẹo "type token" (đối tượng mang theo kiểu).</p>
<p><strong>Lỗi hay gặp:</strong> Nói "xoá sạch mọi thông tin generics". Khai báo của lớp, trường, phương thức vẫn được ghi trong tệp class (chữ ký) và đọc được bằng reflection; cái mất là tham số kiểu của <em>từng đối tượng</em>.</p>
<h4>Câu 11. Vì sao <code>List&lt;Integer&gt;</code> không phải là <code>List&lt;Number&gt;</code>, trong khi <code>Integer[]</code> lại là <code>Number[]</code>?</h4>
<p><strong>Trả lời mẫu:</strong> Mảng là hiệp biến (covariant: quan hệ cha con đi theo) nên phải kiểm lúc chạy. Generics là bất biến kiểu (invariant) để chặn lỗi ngay khi biên dịch. Cần linh hoạt thì dùng wildcard (ký tự đại diện): đọc ra dùng <code>? extends</code>, ghi vào dùng <code>? super</code>.</p>
<pre><code class="language-java">Object[] array = new String[1];
try {
    array[0] = 42;
} catch (ArrayStoreException e) {
    System.out.println("array: " + e);
}
List&lt;Integer&gt; ints = List.of(1, 2, 3);
List&lt;? extends Number&gt; producer = ints;
Number first = producer.get(0);
System.out.println("read through ? extends Number: " + first);</code></pre>
<div class="out">array: java.lang.ArrayStoreException: java.lang.Integer
read through ? extends Number: 1</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao không <code>add</code> được vào <code>List&lt;? extends Number&gt;</code>?</em> Trình biên dịch không biết list thật là của Integer hay Double, nên mọi giá trị khác null đều có thể sai.</p>
<p><strong>Lỗi hay gặp:</strong> Học thuộc "PECS" (producer extends, consumer super — bên cho dùng extends, bên nhận dùng super) mà không nói được bên nào là bên cho. Ôn: <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3 — generics và lambda</a>.</p>
<h4>Câu 12. Bridge method (phương thức cầu nối) là gì?</h4>
<p><strong>Trả lời mẫu:</strong> Phương thức do javac tự sinh để đa hình vẫn đúng sau khi xoá kiểu. <code>Comparable&lt;T&gt;</code> sau khi xoá đòi <code>compareTo(Object)</code>, còn bạn viết <code>compareTo(Bridge)</code>.</p>
<pre><code class="language-java">public class Bridge implements Comparable&lt;Bridge&gt; {
    int score;

    @Override
    public int compareTo(Bridge other) {
        return Integer.compare(score, other.score);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build Bridge.java
javap -c -p -cp build Bridge
javap -p -v -cp build Bridge</code></pre>
<div class="out">  public int compareTo(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class Bridge
       5: invokevirtual #19                 // Method compareTo:(LBridge;)I
       8: ireturn</div>
<p>Cờ của phương thức cầu nối <code>compareTo(java.lang.Object)</code>, lấy từ <code>javap -v</code>:</p>
<div class="out">    flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Cầu nối làm gì?</em> <code>checkcast</code> ép tham số sang <code>Bridge</code> rồi gọi bản bạn viết. Truyền sai kiểu qua kiểu thô thì <code>ClassCastException</code> nổ ngay trong phương thức "bạn không viết".</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ đó là hai phương thức nạp chồng do mình tạo. Framework duyệt reflection cần lọc bằng <code>Method.isBridge()</code>. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1 — Generics chuyên sâu</a>.</p>
<h4>Câu 13. Heap pollution (ô nhiễm heap) là gì, vì sao lỗi nổ ở chỗ khác?</h4>
<p><strong>Trả lời mẫu:</strong> Là khi một biến kiểu tham số hoá trỏ tới đối tượng chứa sai kiểu, thường do kiểu thô (raw type). Lúc nhét vào không ai kiểm; lúc đọc ra mới có ép kiểu.</p>
<pre><code class="language-java">List&lt;String&gt; labs = new ArrayList&lt;&gt;();
@SuppressWarnings({"rawtypes", "unchecked"})
boolean added = ((List) labs).add(7);
System.out.println("add succeeded: " + added + ", size=" + labs.size());
try {
    String s = labs.get(0);
    System.out.println(s);
} catch (ClassCastException e) {
    System.out.println("fails later, on read: " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">add succeeded: true, size=1
fails later, on read: ClassCastException</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Chặn ngay tại chỗ nhét được không?</em> Được: bọc bằng <code>Collections.checkedList(list, String.class)</code>. Tốt hơn nữa là bật cảnh báo <code>-Xlint:unchecked</code> và không bỏ qua.</p>
<p><strong>Lỗi hay gặp:</strong> Dán <code>@SuppressWarnings("unchecked")</code> cho hết cảnh báo mà không chứng minh được là an toàn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Generics làm chương trình an toàn kiểu tuyệt đối".</strong> Chỉ an toàn khi không có cảnh báo unchecked. Dữ liệu đi qua kiểu thô, reflection hay thư viện đọc JSON vẫn có thể sai.</p></div>
<h3>D. Stream lười và Optional (câu 14–17)</h3>
<p>Liên tưởng: stream là dây chuyền bếp chưa bật. Khai báo <code>filter</code>, <code>map</code> chỉ là xếp trạm; khách gọi món (thao tác kết thúc) thì nguyên liệu mới chạy, từng cái một.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Nguồn</span><span class="lz-t">Sinh từng phần tử</span><span class="lz-d">Chỉ khi bị kéo.</span></div><div class="lz-step"><span class="lz-k">Trung gian</span><span class="lz-t"><code>filter</code>, <code>map</code></span><span class="lz-d">Chỉ ghi lại công thức.</span></div><div class="lz-step"><span class="lz-k">Kết thúc</span><span class="lz-t"><code>toList</code>, <code>count</code>, <code>findFirst</code></span><span class="lz-d">Khởi động dây chuyền.</span></div><div class="lz-step"><span class="lz-k">Dừng sớm</span><span class="lz-t"><code>limit</code>, <code>findFirst</code></span><span class="lz-d">Đủ thì thôi.</span></div></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">2.2 — Optional</a>: thao tác trung gian là lười, thao tác kết thúc mới chạy; Optional dành cho kiểu trả về. Bốn câu dưới hỏi các hệ quả.</p></div>
<h4>Câu 14. Stream vô hạn có làm chương trình chạy mãi không?</h4>
<p><strong>Trả lời mẫu:</strong> Không, nếu có thao tác ngắt sớm đặt đúng. <code>limit(3)</code> dừng nguồn ngay khi đủ ba phần tử; <code>takeWhile</code> (Java 9) dừng ở phần tử đầu tiên sai điều kiện.</p>
<pre><code class="language-java">var generated = new AtomicInteger();
List&lt;Integer&gt; evens = Stream.iterate(1, x -&gt; x + 1)
        .peek(x -&gt; generated.incrementAndGet())
        .filter(x -&gt; x % 2 == 0)
        .limit(3)
        .toList();
System.out.println(evens + " after generating " + generated.get() + " elements");
System.out.println(Stream.iterate(1, x -&gt; x + 1).takeWhile(x -&gt; x &lt; 5).toList());</code></pre>
<div class="out">[2, 4, 6] after generating 6 elements
[1, 2, 3, 4]</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Đổi <code>takeWhile</code> thành <code>filter(x -&gt; x &lt; 5)</code> thì sao?</em> Chương trình không kết thúc theo ý bạn: <code>filter</code> không biết sau này không còn số nào nhỏ hơn 5, nên cứ xin thêm.</p>
<p><strong>Lỗi hay gặp:</strong> Đặt <code>sorted()</code> trên stream vô hạn trước <code>limit</code>: sắp xếp phải thấy hết dữ liệu.</p>
<h4>Câu 15. Dùng lại một stream được không? <code>toList()</code> trả list sửa được không?</h4>
<p><strong>Trả lời mẫu:</strong> Một stream chỉ chạy một lần. <code>Stream.toList()</code> (Java 16) trả list không sửa được. <code>Collectors.toList()</code> không hứa gì về khả năng sửa; cần sửa thì <code>Collectors.toCollection(ArrayList::new)</code>.</p>
<pre><code class="language-java">Stream&lt;String&gt; s = Stream.of("a", "b");
List&lt;String&gt; result = s.toList();
try {
    s.count();
} catch (IllegalStateException e) {
    System.out.println("reuse: " + e.getMessage());
}
try {
    result.add("c");
} catch (UnsupportedOperationException e) {
    System.out.println("toList() result is unmodifiable");
}</code></pre>
<div class="out">reuse: stream has already been operated upon or closed
toList() result is unmodifiable</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Muốn duyệt hai lần thì làm gì?</em> Giữ lại collection rồi gọi <code>stream()</code> lần nữa, hoặc giữ một <code>Supplier</code> tạo stream mới.</p>
<p><strong>Lỗi hay gặp:</strong> Khai báo trường kiểu <code>Stream</code> trong lớp service rồi dùng cho nhiều request.</p>
<h4>Câu 16. <code>peek</code> có chắc chạy cho mọi phần tử không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Nếu biết kết quả mà không cần chạy dây chuyền, thư viện được phép bỏ qua. Ví dụ <code>count()</code> trên nguồn đã biết cỡ.</p>
<pre><code class="language-java">long n = List.of(1, 2, 3).stream()
        .peek(x -&gt; System.out.println("never printed " + x))
        .count();
System.out.println("count = " + n);</code></pre>
<div class="out">count = 3</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao được phép làm vậy?</em> Javadoc của <code>count()</code> nói rõ bản cài đặt có thể không chạy pipeline. Hệ quả: đừng đặt việc quan trọng (ghi log kiểm toán, cập nhật đếm) trong <code>peek</code> hay <code>map</code>.</p>
<p><strong>Lỗi hay gặp:</strong> Dùng <code>peek</code> để sửa dữ liệu thật. Nó hợp để gỡ lỗi. Sâu hơn: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2 — Stream từ bên trong</a>.</p>
<h4>Câu 17. <code>Optional.map</code> khác <code>flatMap</code> thế nào? <code>of</code> khác <code>ofNullable</code>?</h4>
<p><strong>Trả lời mẫu:</strong> <code>map</code> bọc kết quả thêm một lớp Optional; <code>flatMap</code> dùng khi hàm đã trả Optional nên không lồng. <code>of(null)</code> ném lỗi ngay, <code>ofNullable(null)</code> cho Optional rỗng.</p>
<pre><code class="language-java">record Lab(String code, Optional&lt;String&gt; room) {}

Optional&lt;Lab&gt; lab = Optional.of(new Lab("AI-01", Optional.empty()));
Optional&lt;Optional&lt;String&gt;&gt; nested = lab.map(Lab::room);
Optional&lt;String&gt; flat = lab.flatMap(Lab::room);
System.out.println("map     : " + nested);
System.out.println("flatMap : " + flat);
try {
    Optional.of(null);
} catch (NullPointerException e) {
    System.out.println("Optional.of(null): NullPointerException");
}
System.out.println("Optional.ofNullable(null): " + Optional.ofNullable(null));</code></pre>
<div class="out">map     : Optional[Optional.empty]
flatMap : Optional.empty
Optional.of(null): NullPointerException
Optional.ofNullable(null): Optional.empty</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Khi nào cố ý dùng <code>of</code>?</em> Khi giá trị chắc chắn khác null: nếu giả định sai, lỗi nổ đúng chỗ tạo, dễ tìm.</p>
<p><strong>Lỗi hay gặp:</strong> Viết <code>isPresent()</code> rồi <code>get()</code> khắp nơi, hoặc trả <code>null</code> từ phương thức có kiểu <code>Optional</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "parallel() cho nhanh".</strong> Parallel stream mặc định dùng chung <code>ForkJoinPool.commonPool()</code>. Một lời gọi chặn I/O (đọc mạng, đĩa) trong đó có thể làm nghẽn việc của người khác. Đo trước khi bật.</p></div>
<h3>E. synchronized và volatile (câu 18–21)</h3>
<p>Liên tưởng: <code>synchronized</code> là phòng một chìa khoá. <code>volatile</code> là bảng thông báo chung: ai cũng thấy bản mới nhất, nhưng bảng không ngăn hai người cùng ghi đè nhau.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Loại trừ nhau</span><span class="lz-v"><code>synchronized</code> có, <code>volatile</code> không</span></div><div class="lz-layer"><span class="lz-k">Nhìn thấy thay đổi</span><span class="lz-v">Cả hai có, theo quy tắc happens-before (xảy ra trước)</span></div><div class="lz-layer"><span class="lz-k">Nguyên tử cho "đọc rồi ghi"</span><span class="lz-v"><code>synchronized</code> hoặc lớp Atomic; <code>volatile</code> không</span></div><div class="lz-layer"><span class="lz-k">Chặn luồng</span><span class="lz-v"><code>synchronized</code> có thể; <code>volatile</code> không</span></div></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Luồng A</span><span class="lz-t">Ghi dữ liệu thường</span><span class="lz-d">Chuẩn bị kết quả.</span></div><div class="lz-step"><span class="lz-k">Luồng A</span><span class="lz-t">Ghi cờ volatile hoặc nhả khoá</span><span class="lz-d">Công bố.</span></div><div class="lz-step"><span class="lz-k">Luồng B</span><span class="lz-t">Đọc cờ đó hoặc lấy cùng khoá</span><span class="lz-d">Nhận tín hiệu.</span></div><div class="lz-step"><span class="lz-k">Luồng B</span><span class="lz-t">Đọc dữ liệu</span><span class="lz-d">Chắc chắn thấy bản A đã chuẩn bị.</span></div></div>
<h4>Câu 18. <code>synchronized</code> trên phương thức thường và phương thức <code>static</code> khoá cái gì?</h4>
<p><strong>Trả lời mẫu:</strong> Phương thức thường khoá đối tượng <code>this</code>; phương thức static khoá đối tượng <code>Class</code>. Hai khoá khác nhau nên không chặn nhau.</p>
<p>Mã từ đây dùng <code>CountDownLatch</code> — <strong>latch</strong>, cái chốt đếm ngược. <code>new CountDownLatch(1)</code> đặt số đếm là 1. Luồng gọi <code>await()</code> đứng chờ ở đó cho đến khi luồng khác gọi <code>countDown()</code> đưa số đếm về 0. Trong ví dụ dưới, <code>inside</code> báo "tôi đã vào và đang giữ khoá", còn <code>release</code> giữ luồng đó lại cho đến khi <code>main</code> cho đi.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Luồng phụ</span><span class="lz-t"><code>inside.countDown()</code></span><span class="lz-d">Báo đã giữ khoá lớp.</span></div><div class="lz-step"><span class="lz-k">Luồng phụ</span><span class="lz-t"><code>release.await()</code></span><span class="lz-d">Đứng chờ, vẫn giữ khoá.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t"><code>inside.await()</code> xong</span><span class="lz-d">Thử hai phương thức còn lại.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t"><code>release.countDown()</code></span><span class="lz-d">Số đếm về 0, luồng phụ chạy tiếp và nhả khoá.</span></div></div>
<pre><code class="language-java">static synchronized void classLocked(CountDownLatch inside, CountDownLatch release) {
    inside.countDown();
    await(release);
}
synchronized String instanceLocked() { return "instance method ran"; }
static synchronized void otherStatic() { }

var inside = new CountDownLatch(1);
var release = new CountDownLatch(1);
new Thread(() -&gt; classLocked(inside, release)).start();
inside.await();
System.out.println(new LockDemo().instanceLocked());
Thread t = new Thread(LockDemo::otherStatic);
t.start();
t.join(200);
System.out.println("other static synchronized: " + t.getState());
release.countDown();
t.join();</code></pre>
<div class="out">instance method ran
other static synchronized: BLOCKED</div>
<p>Luồng đầu đang giữ khoá lớp: phương thức instance vẫn chạy, phương thức static thứ hai bị <code>BLOCKED</code>.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao nên khoá trên một trường <code>private final Object lock</code> thay vì <code>this</code>?</em> Mã bên ngoài cũng khoá được <code>this</code> của bạn và vô tình gây nghẽn hay deadlock (khoá chết). Khoá riêng thì chỉ mã trong lớp chạm được. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3 — synchronized từ bên trong</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "synchronized khoá đoạn mã". Khoá gắn với <em>đối tượng</em>; hai đối tượng khác nhau là hai khoá.</p>
<p><strong>Đào sâu thêm — hai khoá thì deadlock (khoá chết) xảy ra thế nào?</strong> Luồng t1 lấy khoá A rồi xin B, luồng t2 lấy khoá B rồi xin A. Mỗi bên giữ đúng thứ bên kia cần và không ai nhả, nên cả hai treo mãi, không có ngoại lệ hay log lỗi nào.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">Giữ A</span><span class="lz-d">Đã vào <code>synchronized (lockA)</code>.</span></div><div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">Giữ B</span><span class="lz-d">Đã vào <code>synchronized (lockB)</code>.</span></div><div class="lz-step"><span class="lz-k">t1</span><span class="lz-t">Xin B</span><span class="lz-d"><code>BLOCKED</code>, chờ t2 nhả.</span></div><div class="lz-step"><span class="lz-k">t2</span><span class="lz-t">Xin A</span><span class="lz-d"><code>BLOCKED</code>, chờ t1 nhả. Vòng chờ khép kín.</span></div></div>
<pre><code class="language-java">import java.util.concurrent.CountDownLatch;

class Deadlock {
    static final Object lockA = new Object();
    static final Object lockB = new Object();
    static final CountDownLatch bothHoldOne = new CountDownLatch(2);

    static void takeBoth(Object first, Object second) {
        synchronized (first) {
            bothHoldOne.countDown();
            try { bothHoldOne.await(); } catch (InterruptedException e) { return; }
            synchronized (second) {
                System.out.println("never printed");
            }
        }
    }

    public static void main(String[] args) throws Exception {
        new Thread(() -&gt; takeBoth(lockA, lockB), "t1").start();
        new Thread(() -&gt; takeBoth(lockB, lockA), "t2").start();
    }
}</code></pre>
<p>Latch ở đây đếm từ 2: mỗi luồng <code>countDown()</code> sau khi lấy khoá đầu, nên chắc chắn cả hai đã giữ một khoá trước khi xin khoá thứ hai. Chạy <code>java Deadlock.java</code>, chương trình không thoát. Mở terminal khác, tìm pid bằng <code>jcmd -l</code> rồi chụp thread dump (ảnh chụp trạng thái mọi luồng) bằng <code>jcmd &lt;pid&gt; Thread.print</code> hoặc <code>jstack &lt;pid&gt;</code>. Đoạn cần tìm (địa chỉ trên máy bạn sẽ khác):</p>
<div class="out">Found one Java-level deadlock:
=============================
"t1":
  waiting to lock monitor 0x000000787ca297a0 (object 0x0000007020737040, a java.lang.Object),
  which is held by "t2"

"t2":
  waiting to lock monitor 0x000000787ca296c0 (object 0x0000007020737030, a java.lang.Object),
  which is held by "t1"</div>
<p><strong>Phòng:</strong> (1) quy ước một <em>thứ tự khoá cố định</em>, mọi luồng đều lấy A trước B (ví dụ chuyển tiền thì khoá tài khoản có id nhỏ trước); (2) hoặc dùng <code>ReentrantLock.tryLock(1, TimeUnit.SECONDS)</code>: chờ quá hạn thì nhận <code>false</code>, nhả khoá đang giữ rồi thử lại sau hoặc báo lỗi. <code>synchronized</code> không có timeout. Xong thì bấm Ctrl+C để thoát demo. Bài dạy đầy đủ: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">10.1 — Deadlock, livelock và chết đói</a>.</p>
<h4>Câu 19. <code>volatile int hits; hits++</code> có đúng khi nhiều luồng không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. <code>hits++</code> gồm ba bước: đọc, cộng, ghi.</p>
<pre><code class="language-java">static volatile int hits = 0;

Runnable job = () -&gt; { for (int i = 0; i &lt; 100_000; i++) hits++; };
List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
for (int i = 0; i &lt; 4; i++) threads.add(new Thread(job));
threads.forEach(Thread::start);
for (Thread x : threads) x.join();
System.out.println("volatile hits++ : " + hits + " / 400000");</code></pre>
<div class="out">volatile hits++ : 392483 / 400000</div>
<p>Bytecode của một lớp <code>Counter</code> có trường volatile và phương thức <code>hit()</code> chỉ làm <code>hits++</code> (<code>javap -c -p</code>):</p>
<div class="out">
  void hit();
    Code:
       0: aload_0
       1: dup
       2: getfield      #7                  // Field hits:I
       5: iconst_1
       6: iadd
       7: putfield      #7                  // Field hits:I
      10: return</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Sửa bằng gì?</em> <code>AtomicInteger.incrementAndGet()</code>, <code>LongAdder</code> khi ghi tranh nhau nhiều, hoặc <code>synchronized</code> khi phải giữ đúng nhiều biến cùng lúc. Con số bị hụt ở trên đổi theo từng lần chạy. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">8.5 — Atomic và CAS</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-2-4-race-condition">Spring Boot 2.4 — tranh chấp dữ liệu</a>.</p>
<p><strong>Lỗi hay gặp:</strong> "volatile làm biến thread-safe."</p>
<h4>Câu 20. Không có <code>volatile</code>, một luồng có thể không bao giờ thấy cờ dừng không?</h4>
<p><strong>Trả lời mẫu:</strong> Có thể. Không có quan hệ happens-before thì JVM được phép để vòng lặp dùng giá trị cũ mãi.</p>
<pre><code class="language-java">static boolean plainStop = false;
static volatile boolean volatileStop = false;

Thread plain = new Thread(() -&gt; { while (!plainStop) { } });
Thread vol = new Thread(() -&gt; { while (!volatileStop) { } });
plain.setDaemon(true);
vol.setDaemon(true);
plain.start();
vol.start();
Thread.sleep(1000);
plainStop = true;
volatileStop = true;
plain.join(2000);
vol.join(2000);
System.out.println("plain flag    : still running = " + plain.isAlive());
System.out.println("volatile flag : still running = " + vol.isAlive());</code></pre>
<div class="out">plain flag    : still running = true
volatile flag : still running = false</div>
<p>Trên máy soạn, các lần chạy thử đều cho luồng dùng cờ thường vẫn quay sau 3 giây kể từ khi khởi động. Đó không phải lời hứa: máy hay cờ JVM khác có thể làm nó dừng. Cả hai luồng để daemon (luồng nền) để chương trình vẫn thoát.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao thêm <code>System.out.println</code> trong vòng lặp lại "tự khỏi"?</em> <code>println</code> có đồng bộ bên trong và làm JIT (trình biên dịch lúc chạy, biến bytecode thành mã máy) khó giữ giá trị cũ. Đó là tác dụng phụ, không phải bảo đảm cho mã của bạn. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2 — happens-before</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Giải thích chỉ bằng "cache CPU". Câu chuẩn là nói theo mô hình bộ nhớ Java: thiếu happens-before; trình biên dịch JIT cũng được quyền sắp xếp và giữ giá trị.</p>
<h4>Câu 21. Bắt <code>InterruptedException</code> rồi để trống khối catch thì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Tín hiệu dừng bị mất. Khi ngoại lệ được ném, cờ interrupt (ngắt) đã bị xoá. Ném tiếp ngoại lệ lên trên, hoặc đặt lại cờ bằng <code>Thread.currentThread().interrupt()</code>.</p>
<pre><code class="language-java">Thread sleeper = new Thread(() -&gt; {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        System.out.println("in catch    : " + Thread.currentThread().isInterrupted());
        Thread.currentThread().interrupt();
        System.out.println("after reset : " + Thread.currentThread().isInterrupted());
    }
});
sleeper.start();
sleeper.interrupt();
sleeper.join();</code></pre>
<div class="out">in catch    : false
after reset : true</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Nếu quên đặt lại cờ trong tác vụ của thread pool thì sao?</em> Vòng lặp phía trên kiểm <code>isInterrupted()</code> không thấy gì, tiếp tục làm; <code>shutdownNow()</code> không dừng được nó, dịch vụ tắt chậm. <code>sleep</code> khác <code>wait</code>: <code>sleep</code> không nhả khoá, <code>wait</code> nhả monitor (khoá của đối tượng) đang chờ.</p>
<p><strong>Lỗi hay gặp:</strong> Nghĩ <code>interrupt()</code> giết luồng. Nó chỉ là lời yêu cầu; mã phải hợp tác. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">8.1 — vòng đời Thread</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Bên Node em không cần khoá nên Java cũng vậy".</strong> Mã JavaScript trong một event loop (vòng sự kiện) không bị luồng khác chen giữa hai dòng đồng bộ. Một dịch vụ Java thường phục vụ nhiều request bằng nhiều luồng dùng chung đối tượng, nên trường của một bean singleton là dữ liệu chung.</p></div>
<h3>F. ExecutorService và Future (câu 22–25)</h3>
<p>Liên tưởng: thread pool (bể luồng) là quầy giao dịch. <code>corePoolSize</code> là số nhân viên chính, hàng đợi là ghế chờ, <code>maximumPoolSize</code> tính cả nhân viên tăng cường, và khi hết cả hai thì từ chối khách.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dưới core?</span><span class="lz-d">Tạo luồng mới.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hàng đợi còn chỗ?</span><span class="lz-d">Xếp việc vào chờ.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Dưới max?</span><span class="lz-d">Tạo luồng tăng cường.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết cách</span><span class="lz-d">Chính sách từ chối.</span></div></div>
<p>Đúng thứ tự đó trong <code>ThreadPoolExecutor.execute</code> (JDK 21):</p>
<pre><code class="language-java">int c = ctl.get();
if (workerCountOf(c) &lt; corePoolSize) {
    if (addWorker(command, true))
        return;
    c = ctl.get();
}
if (isRunning(c) &amp;&amp; workQueue.offer(command)) {
    int recheck = ctl.get();
    if (! isRunning(recheck) &amp;&amp; remove(command))
        reject(command);
    else if (workerCountOf(recheck) == 0)
        addWorker(null, false);
}
else if (!addWorker(command, false))
    reject(command);</code></pre>
<h4>Câu 22. Pool core 1, max 2, hàng đợi 2: gửi 5 việc chạy lâu thì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Việc 1 tạo luồng; việc 2 và 3 vào hàng đợi; việc 4 làm tạo luồng thứ hai; việc 5 bị từ chối (mặc định <code>AbortPolicy</code> ném <code>RejectedExecutionException</code>).</p>
<p>Cả 5 việc đều gọi <code>release.await()</code> (latch ở câu 18): chúng đứng chờ cho đến khi <code>main</code> gửi xong và gọi <code>release.countDown()</code>. Nhờ vậy không việc nào xong sớm, luồng và hàng đợi chắc chắn bị chiếm đầy.</p>
<pre><code class="language-java">var pool = new ThreadPoolExecutor(1, 2, 10, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(2));
var release = new CountDownLatch(1);
Runnable block = () -&gt; {
    try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
};
for (int i = 1; i &lt;= 5; i++) {
    try {
        pool.execute(block);
        System.out.println("task " + i + ": threads=" + pool.getPoolSize()
                + " queued=" + pool.getQueue().size());
    } catch (RejectedExecutionException e) {
        System.out.println("task " + i + ": rejected");
    }
}
release.countDown();
pool.shutdown();</code></pre>
<div class="out">task 1: threads=1 queued=0
task 2: threads=1 queued=1
task 3: threads=1 queued=2
task 4: threads=2 queued=2
task 5: rejected</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Việc 4 hay việc 2 chạy trước?</em> Việc 4: nó được giao thẳng cho luồng mới, còn việc 2 và 3 đang nằm chờ. Pool không bảo đảm chạy theo thứ tự gửi.</p>
<p><strong>Lỗi hay gặp:</strong> Nói "đầy core thì tạo tới max rồi mới xếp hàng". Ngược lại. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">9.1 — ThreadPoolExecutor</a>.</p>
<h4>Câu 23. Vì sao nhiều đội cấm <code>Executors.newFixedThreadPool</code> cho việc nhận từ request?</h4>
<p><strong>Trả lời mẫu:</strong> Nó dùng <code>LinkedBlockingQueue</code> không đặt giới hạn. Việc đến nhanh hơn việc xử lý thì hàng đợi phình, độ trễ tăng, cuối cùng có thể hết heap.</p>
<pre><code class="language-java">var fixed = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);
System.out.println("queue = " + fixed.getQueue().getClass().getSimpleName());
System.out.println("free slots = " + fixed.getQueue().remainingCapacity());
fixed.shutdown();</code></pre>
<div class="out">queue = LinkedBlockingQueue
free slots = 2147483647</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Nếu hàng đợi không giới hạn thì <code>maximumPoolSize</code> có tác dụng không?</em> Không: hàng đợi không bao giờ "đầy" nên bước 3 không tới. Dùng <code>ThreadPoolExecutor</code> với hàng đợi có giới hạn và chính sách từ chối rõ ràng, ví dụ <code>CallerRunsPolicy</code> để người gửi tự làm và chậm lại.</p>
<p><strong>Lỗi hay gặp:</strong> Trả lời "newCachedThreadPool thì an toàn hơn". Nó có max là <code>Integer.MAX_VALUE</code>, rủi ro chuyển từ hàng đợi sang số luồng. Kẻ xấu chỉ cần bắn nhiều request chậm.</p>
<h4>Câu 24. <code>execute</code> và <code>submit</code> khác nhau thế nào khi tác vụ ném ngoại lệ?</h4>
<p><strong>Trả lời mẫu:</strong> <code>execute</code>: ngoại lệ thoát khỏi luồng và tới bộ xử lý ngoại lệ chưa bắt. <code>submit</code>: ngoại lệ được cất trong <code>Future</code>; không ai gọi <code>get()</code> thì im lặng.</p>
<pre><code class="language-java">ExecutorService es = Executors.newSingleThreadExecutor();
Future&lt;?&gt; f = es.submit(() -&gt; { throw new IllegalArgumentException("bad id"); });
Thread.sleep(200);
System.out.println("submit: nothing printed, isDone=" + f.isDone() + " state=" + f.state());
try {
    f.get();
} catch (ExecutionException e) {
    System.out.println("get(): cause = " + e.getCause());
}
es.shutdown();</code></pre>
<div class="out">submit: nothing printed, isDone=true state=FAILED
get(): cause = java.lang.IllegalArgumentException: bad id</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Làm sao lấy nguyên nhân thật?</em> <code>ExecutionException.getCause()</code>. <code>Future.state()</code> có từ JDK 19.</p>
<p><strong>Lỗi hay gặp:</strong> <code>submit</code> rồi bỏ Future, sau đó thắc mắc "job không chạy mà log không có gì". Xem <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3 — ExecutorService</a>.</p>
<h4>Câu 25. <code>future.get(100, ms)</code> hết giờ thì tác vụ có dừng không?</h4>
<p><strong>Trả lời mẫu:</strong> Không. Hết giờ chỉ là người chờ thôi chờ. <code>cancel(true)</code> gửi interrupt; tác vụ không kiểm cờ thì vẫn chạy tiếp, dù <code>isDone()</code> đã là true.</p>
<pre><code class="language-java">ExecutorService one = Executors.newSingleThreadExecutor();
var started = new CountDownLatch(1);
var finished = new CountDownLatch(1);
Future&lt;?&gt; slow = one.submit(() -&gt; {
    started.countDown();
    long end = System.nanoTime() + 1_000_000_000L;
    while (System.nanoTime() &lt; end) { }
    System.out.println("task still finished, interrupted=" + Thread.currentThread().isInterrupted());
    finished.countDown();
});
started.await();
try {
    slow.get(100, TimeUnit.MILLISECONDS);
} catch (TimeoutException e) {
    System.out.println("get timed out, isDone=" + slow.isDone());
}
System.out.println("cancel(true) returned " + slow.cancel(true) + ", isDone=" + slow.isDone());
finished.await();
one.shutdown();</code></pre>
<div class="out">get timed out, isDone=false
cancel(true) returned true, isDone=true
task still finished, interrupted=true</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Viết tác vụ huỷ được thế nào?</em> Trong vòng lặp dài, kiểm <code>Thread.currentThread().isInterrupted()</code>; để lời gọi chặn ném <code>InterruptedException</code>; với I/O mạng thì đặt timeout ở chính client. <code>CompletableFuture.cancel</code> còn không interrupt luồng đang chạy: xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3 — CompletableFuture</a>.</p>
<p><strong>Lỗi hay gặp:</strong> Coi <code>isDone()</code> là "luồng đã rảnh".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Quên shutdown cũng không sao".</strong> Luồng của pool tạo bằng <code>Executors</code> mặc định không phải daemon, nên JVM của chương trình dòng lệnh có thể không thoát. Gọi <code>shutdown()</code> rồi <code>awaitTermination</code>; từ JDK 19 <code>ExecutorService</code> dùng được trong try-with-resources.</p></div>
<h3>Câu đào sâu và lỗi trả lời hay gặp: bảng tự soát</h3>
<table><thead><tr><th>Câu nói nghe quen</th><th>Nói cho đúng</th></tr></thead><tbody><tr><td>Bucket quá 8 là thành cây</td><td>Còn cần bảng ít nhất 64</td></tr><tr><td>ConcurrentHashMap chia segment</td><td>Từ Java 8: CAS và khoá nút đầu</td></tr><tr><td>Erasure xoá hết</td><td>Khai báo còn chữ ký; đối tượng không mang tham số kiểu</td></tr><tr><td>volatile là khoá nhẹ</td><td>Cho nhìn thấy và giữ thứ tự, không loại trừ nhau</td></tr><tr><td>Hết giờ thì tác vụ dừng</td><td>Chỉ người chờ dừng chờ</td></tr></tbody></table>
<p>Khi không biết, hãy nói "em chưa chắc, em sẽ kiểm bằng cách này" và nêu thí nghiệm nhỏ. Bịa tên cờ hay tên hàm mất điểm hơn nhiều.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Review code:</strong> soát chuỗi "kiểm rồi làm" trên map dùng chung; trường thay đổi được trong bean singleton; khối catch nuốt <code>InterruptedException</code>.</li><li><strong>Cấu hình:</strong> pool đặt tên luồng, hàng đợi có giới hạn, chính sách từ chối được chọn có chủ ý; lời gọi mạng có timeout.</li><li><strong>Quy ước nhóm:</strong> không để cảnh báo unchecked mới; không đặt tác dụng phụ trong stream.</li><li><strong>Quan sát:</strong> <code>jstack</code> hoặc <code>jcmd &lt;pid&gt; Thread.print</code> xem luồng đang <code>BLOCKED</code> ở đâu; theo dõi độ dài hàng đợi và số việc bị từ chối. Ở dịch vụ Spring Boot trong Docker trên VPS, các số này giúp phân biệt "thiếu CPU" với "đang chờ cơ sở dữ liệu".</li></ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Fresher:</strong> "Em đã dùng Map nào trong đồ án SWP391, vì sao?" Mẫu: nói dữ liệu, thao tác chính, có nhiều luồng không. <em>Vì sao không TreeMap?</em> Không cần thứ tự nên không trả giá O(log n). Lỗi: chỉ đọc tên lớp.</p>
<p><strong>1–2 năm:</strong> "Bộ đếm lượt xem theo bài viết đặt trong bộ nhớ, viết sao?" Mẫu: <code>ConcurrentHashMap&lt;Long, LongAdder&gt;</code> với <code>computeIfAbsent(id, k -&gt; new LongAdder()).increment()</code>. <em>Vì sao vẫn chưa đủ khi chạy hai bản dịch vụ?</em> Mỗi JVM có bộ nhớ riêng; cần kho chung. Lỗi: thêm <code>synchronized</code> và tin là xong.</p>
<p><strong>1–2 năm:</strong> "API chậm dần, log không có lỗi, bạn nghi gì?" Mẫu: hàng đợi pool dồn việc, hoặc luồng chờ I/O không timeout; lấy thread dump. <em>Vì sao tăng số luồng có thể tệ hơn?</em> Nếu nút thắt là kết nối cơ sở dữ liệu thì chỉ thêm người xếp hàng.</p>
<p><strong>3–4 năm:</strong> "Thiết kế bộ nhớ đệm không để 100 request cùng tính một giá trị." Mẫu: map giữ <code>CompletableFuture</code>, việc nặng chạy ngoài khoá, lỗi thì gỡ mục. <em>Vì sao không tính thẳng trong computeIfAbsent?</em> Giữ khoá ngăn trong lúc chờ. Câu sâu hơn nữa ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Ba tệp đầy đủ để lưu và chạy:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.*;

class TreeifyDemo {
    // [q3]
    record Key(int id) implements Comparable&lt;Key&gt; {
        @Override public int hashCode() { return 42; }
        @Override public int compareTo(Key o) { return Integer.compare(id, o.id); }
    }
    // [/q3]

    public static void main(String[] args) throws Exception {
        System.out.println("== q3");
        Field tableField = HashMap.class.getDeclaredField("table");
        tableField.setAccessible(true);
        // [q3]
        Map&lt;Key, Integer&gt; map = new HashMap&lt;&gt;();
        for (int i = 1; i &lt;= 12; i++) {
            map.put(new Key(i), i);
            Object[] table = (Object[]) tableField.get(map);
            Object head = table[42 &amp; (table.length - 1)];
            if (i &gt;= 8) {
                System.out.println("size=" + i + "  table=" + table.length
                        + "  node=" + head.getClass().getSimpleName());
            }
        }
        // [/q3]
    }
}</code></pre>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class ChmDemo {
    static void runInFourThreads(Runnable job) throws InterruptedException {
        List&lt;Thread&gt; threads = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 4; i++) threads.add(new Thread(job));
        threads.forEach(Thread::start);
        for (Thread t : threads) t.join();
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== q7");
        // [q7]
        var map = new ConcurrentHashMap&lt;String, Integer&gt;();
        runInFourThreads(() -&gt; {
            for (int i = 0; i &lt; 100_000; i++) {
                Integer old = map.get("bad");
                map.put("bad", old == null ? 1 : old + 1);
                map.merge("good", 1, Integer::sum);
            }
        });
        System.out.println("get + put : " + map.get("bad") + " / 400000");
        System.out.println("merge     : " + map.get("good") + " / 400000");
        // [/q7]
        System.out.println("== q8");
        // [q8]
        Map&lt;String, String&gt; plain = new HashMap&lt;&gt;();
        plain.put("k", null);
        System.out.println("HashMap get=" + plain.get("k") + " containsKey=" + plain.containsKey("k"));
        try {
            new ConcurrentHashMap&lt;String, String&gt;().put("k", null);
        } catch (NullPointerException e) {
            System.out.println("ConcurrentHashMap put(k, null): " + e.getClass().getSimpleName());
        }
        // [/q8]
        System.out.println("== q9");
        // [q9]
        Map&lt;Integer, Integer&gt; hm = new HashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
        try {
            for (Integer k : hm.keySet()) hm.put(k + 100, 0);
        } catch (ConcurrentModificationException e) {
            System.out.println("HashMap: " + e.getClass().getSimpleName());
        }
        var chm = new ConcurrentHashMap&lt;&gt;(Map.of(1, 1, 2, 2, 3, 3));
        for (Integer k : chm.keySet()) if (k &lt; 100) chm.put(k + 100, 0);
        System.out.println("ConcurrentHashMap: no exception, size=" + chm.size());
        // [/q9]
    }
}</code></pre>
<pre><code class="language-java">import java.util.concurrent.*;

class ExecutorDemo {
    public static void main(String[] args) throws Exception {
        System.out.println("== q22");
        // [q22]
        var pool = new ThreadPoolExecutor(1, 2, 10, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(2));
        var release = new CountDownLatch(1);
        Runnable block = () -&gt; {
            try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        };
        for (int i = 1; i &lt;= 5; i++) {
            try {
                pool.execute(block);
                System.out.println("task " + i + ": threads=" + pool.getPoolSize()
                        + " queued=" + pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                System.out.println("task " + i + ": rejected");
            }
        }
        release.countDown();
        pool.shutdown();
        // [/q22]
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("== q23");
        // [q23]
        var fixed = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);
        System.out.println("queue = " + fixed.getQueue().getClass().getSimpleName());
        System.out.println("free slots = " + fixed.getQueue().remainingCapacity());
        fixed.shutdown();
        // [/q23]
        System.out.println("== q24");
        // [q24]
        ExecutorService es = Executors.newSingleThreadExecutor();
        Future&lt;?&gt; f = es.submit(() -&gt; { throw new IllegalArgumentException("bad id"); });
        Thread.sleep(200);
        System.out.println("submit: nothing printed, isDone=" + f.isDone() + " state=" + f.state());
        try {
            f.get();
        } catch (ExecutionException e) {
            System.out.println("get(): cause = " + e.getCause());
        }
        es.shutdown();
        // [/q24]
        es.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("== q25");
        // [q25]
        ExecutorService one = Executors.newSingleThreadExecutor();
        var started = new CountDownLatch(1);
        var finished = new CountDownLatch(1);
        Future&lt;?&gt; slow = one.submit(() -&gt; {
            started.countDown();
            long end = System.nanoTime() + 1_000_000_000L;
            while (System.nanoTime() &lt; end) { }
            System.out.println("task still finished, interrupted=" + Thread.currentThread().isInterrupted());
            finished.countDown();
        });
        started.await();
        try {
            slow.get(100, TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            System.out.println("get timed out, isDone=" + slow.isDone());
        }
        System.out.println("cancel(true) returned " + slow.cancel(true) + ", isDone=" + slow.isDone());
        finished.await();
        one.shutdown();
        // [/q25]
    }
}</code></pre>
<div class="callout ok"><ol><li>Chạy <code>02-treeify.java</code> bằng lệnh ở mục 0. Đổi vòng lặp thành 20 phần tử và đoán trước dòng nào là <code>TreeNode</code>.</li><li>Trong <code>03-chm.java</code>, đổi <code>merge</code> thành <code>compute</code> cho khoá "good", chạy 3 lần.</li><li>Trong <code>07-executor.java</code>, thêm <code>new ThreadPoolExecutor.CallerRunsPolicy()</code> làm tham số cuối của pool ở câu 22. Đoán xem chuyện gì xảy ra với việc thứ 5 trước khi chạy, vì việc đó chờ một latch mà chính luồng main phải mở.</li><li>Ghi âm trả lời câu 3, 20, 23, mỗi câu một phút.</li></ol><p><strong>Đạt khi:</strong> (1) mọi dòng từ size 11 trở đi in <code>TreeNode</code>; (2) cả 3 lần "good" ra 400000; (3) bạn giải thích được vì sao chương trình treo ở việc 5 (<code>CallerRunsPolicy</code> bắt main tự chạy việc 5; việc đó gọi <code>release.await()</code>, mà dòng <code>release.countDown()</code> cũng do main chạy và nằm phía sau, nên main chờ chính mình) — bấm Ctrl+C để thoát.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Treeify (hoá cây)</span><span class="v">Đổi danh sách trong một ngăn thành cây đỏ-đen.</span></div><div class="kv"><span class="k">CAS (so sánh rồi đổi)</span><span class="v">Chỉ ghi nếu giá trị hiện tại đúng như mong đợi, trong một bước.</span></div><div class="kv"><span class="k">Erasure (xoá kiểu)</span><span class="v">javac bỏ tham số kiểu khỏi mã chạy.</span></div><div class="kv"><span class="k">Lazy (lười)</span><span class="v">Chỉ làm khi có người cần kết quả.</span></div><div class="kv"><span class="k">Happens-before (xảy ra trước)</span><span class="v">Quan hệ bảo đảm luồng sau thấy việc của luồng trước.</span></div><div class="kv"><span class="k">Interrupt (ngắt)</span><span class="v">Lời yêu cầu luồng dừng, cần mã hợp tác.</span></div><div class="kv"><span class="k">Rejection policy (chính sách từ chối)</span><span class="v">Việc pool làm khi không nhận thêm được.</span></div><div class="kv"><span class="k">Latch (chốt đếm ngược)</span><span class="v"><code>await()</code> chặn đến khi <code>countDown()</code> đưa số đếm về 0.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>HashMap chọn ngăn bằng bit thấp của hash đã trộn; thành cây khi ngăn dài và bảng đủ 64.</li><li>ConcurrentHashMap an toàn từng thao tác; chuỗi thao tác cần <code>merge</code> hoặc <code>compute</code>.</li><li>Generics được kiểm lúc biên dịch; cảnh báo unchecked là chỗ lời hứa đó thủng.</li><li>Stream chỉ chạy khi có thao tác kết thúc và có quyền bỏ qua việc không cần.</li><li>volatile cho nhìn thấy, synchronized thêm loại trừ nhau; interrupt không được nuốt.</li><li>Pool: core, hàng đợi, max, từ chối; hàng đợi phải có giới hạn.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc ThreadPoolExecutor (JDK 21)</span><span class="lc-sub">Luật core, max, hàng đợi và các chính sách từ chối.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc ConcurrentHashMap (JDK 21)</span><span class="lc-sub">Cam kết về duyệt, size và các phép compute.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">JLS chương 17 — Threads and Locks</span><span class="lc-sub">Định nghĩa chính thức của happens-before.</span></span></a>
</div>
`,
    },
    {
      title: "13.3 — Interview bank (3/3) — 3–4 years: 25 questions on the JMM, thread pools, GC tuning, diagnostics and design trade-offs|||13.3 — Ngân hàng câu hỏi (3/3) — 3–4 năm: 25 câu về JMM, thread pool, tinh chỉnh GC, chẩn đoán và đánh đổi thiết kế",
      slug: "jvc-13-3-cau-hoi-3-4-nam",
      type: "LESSON",
      isFreePreview: true,
      description: "25 câu phỏng vấn Java Core mức 3–4 năm, có câu trả lời mẫu, câu đào sâu “vì sao”, lỗi hay gặp và chương trình chạy thật trên JDK 21.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.3 — Interview bank (3/3) — 3–4 years: JMM, thread pools, GC, diagnostics, trade-offs|||13.3 — Ngân hàng câu hỏi (3/3) — 3–4 năm: JMM, thread pool, GC, chẩn đoán, đánh đổi
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.3 · Interview bank 3–4 years</span>
<h2>At 3–4 years the interviewer wants a decision, the evidence behind it and what it costs</h2>
<p class="lead">25 questions on the memory model, thread pools, CompletableFuture, GC, production diagnostics, upgrades and trade-offs. Each has a model answer, a deeper “why” and the usual wrong answer; most come with a program you can run yourself.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-16-1-cau-hoi">OS interview questions (16.6)</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Java, OOP and Spring Boot questions (4.5)</a>: answer in short beats (definition, mechanism, number, trade-off), and know the basics of OOP, collections and Spring. Those questions are not repeated here.</p></div>
<h3>How to use this bank</h3>
<p>Think of a doctor. A first-year student can name the disease. An experienced doctor says which test to order first, what result would change the diagnosis, and what the treatment costs the patient. A 3–4 year interview works the same way. You are still a student, so never claim experience you do not have: say “I reproduced this in a lab program”, which is honest and still strong.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Beat 1</span><span class="lz-t">Ask back</span><span class="lz-d">What is the load, the latency target, the number of instances?</span></div><div class="lz-step"><span class="lz-k">Beat 2</span><span class="lz-t">Decide</span><span class="lz-d">State one choice in one sentence.</span></div><div class="lz-step"><span class="lz-k">Beat 3</span><span class="lz-t">Prove</span><span class="lz-d">Mechanism plus what you would measure.</span></div><div class="lz-step"><span class="lz-k">Beat 4</span><span class="lz-t">Price it</span><span class="lz-d">What gets worse, and when you would change your mind.</span></div></div>
<table><thead><tr><th>Group</th><th>Questions</th><th>What is really tested</th></tr></thead><tbody><tr><td>A. Happens-before, safe publication</td><td>1–5</td><td>Can you reason about visibility</td></tr><tr><td>B. Pool configuration and sizing</td><td>6–10</td><td>Capacity and overload</td></tr><tr><td>C. CompletableFuture in real systems</td><td>11–14</td><td>Partial failure</td></tr><tr><td>D. GC choice and logs</td><td>15–18</td><td>Evidence before flags</td></tr><tr><td>E. Production incidents</td><td>19–21</td><td>Method under pressure</td></tr><tr><td>F. Upgrading Java</td><td>22–23</td><td>Risk control</td></tr><tr><td>G. Open trade-offs</td><td>24–25</td><td>Judgement</td></tr></tbody></table>
<h3>0. Run it first, step by step</h3>
<p>Every output below was captured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores. Your numbers will differ, and anything involving threads or time is the result of one run. Type each program into a file and run it with the single-file launcher (no <code>javac</code> needed):</p>
<pre><code class="language-bash">java 01-snapshot.java
java -Xms64m -Xmx64m -XX:+UseG1GC -Xlog:gc 09-gclog.java
java -Djdk.virtualThreadScheduler.parallelism=2 13-pinning.java</code></pre>
<h3>A. Happens-before and safe publication (questions 1–5)</h3>
<p><strong>Happens-before</strong> is the rule that says “if A happens-before B, then B is guaranteed to see what A did”. Picture a shared notice board: what you pin up is only promised to colleagues who read the board <em>after</em> you pinned it. Notes in your own pocket are promised to nobody.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Thread A</span><span class="lz-t">Plain writes</span><span class="lz-d">Fill the new config object.</span></div><div class="lz-step"><span class="lz-k">Thread A</span><span class="lz-t">Volatile write</span><span class="lz-d">current = newConfig</span></div><div class="lz-step"><span class="lz-k">Thread B</span><span class="lz-t">Volatile read</span><span class="lz-d">Reads current and gets the new reference.</span></div><div class="lz-step"><span class="lz-k">Thread B</span><span class="lz-t">Guaranteed view</span><span class="lz-d">All plain writes made before the volatile write are visible.</span></div></div>
<h4>Question 1. A config object is reloaded at runtime. Two fields are volatile. Is that enough?</h4>
<p><strong>Model answer:</strong> No. Each field is visible on its own, but a reader can take <code>min</code> from the old version and <code>max</code> from the new one. Put both into one immutable object and publish it through <em>one</em> volatile reference.</p>
<pre><code class="language-java">record Range(int min, int max) {}

static volatile int min = 0, max = 10;               // two volatile fields
static volatile Range range = new Range(0, 10);      // one volatile reference

// writer thread, in a loop
min = lo;
max = lo + 10;
range = new Range(lo, lo + 10);

// reader thread, 20 million times; the invariant is max - min == 10
int a = min, b = max;
if (b - a != 10) brokenPair++;
Range r = range;
if (r.max() - r.min() != 10) brokenRecord++;</code></pre>
<div class="out">two volatile fields, broken reads = 908447
volatile record,     broken reads = 0</div>
<p><strong>Follow-up — why:</strong> <em>Why does volatile not stop the mismatch?</em> volatile gives visibility and ordering for single accesses. It does not turn two reads into one atomic (indivisible) step. The count of broken reads changes on every run; zero for the record is guaranteed by design.</p>
<p><strong>Common mistake:</strong> “volatile makes the object thread-safe.” Also: reading <code>range</code> twice (<code>range.max() - range.min()</code>) brings the bug back — read it once into a local variable. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">lesson 8.2</a>.</p>
<h4>Question 2. Thread A submits a task to a pool; the task reads a plain field A wrote earlier. Safe?</h4>
<p><strong>Model answer:</strong> Yes. The <code>java.util.concurrent</code> documentation promises that actions before submitting to an <code>Executor</code> happen-before the task starts, and actions in the task happen-before another thread gets the result through <code>Future.get()</code>.</p>
<table><thead><tr><th>Edge</th><th>From</th><th>To</th></tr></thead><tbody><tr><td>Program order</td><td>an action</td><td>later actions of the same thread</td></tr><tr><td>Monitor</td><td>unlock</td><td>a later lock of the same monitor</td></tr><tr><td>volatile</td><td>write</td><td>a later read of the same variable</td></tr><tr><td>Thread.start</td><td>the caller</td><td>actions of the new thread</td></tr><tr><td>join</td><td>actions of the thread</td><td>the thread that returns from join</td></tr></tbody></table>
<p><strong>Follow-up — why:</strong> <em>Why can you chain these?</em> Happens-before is transitive: if A → B and B → C then A → C. That is why a plain write is carried across by a later volatile write or unlock (often called piggybacking, “riding along”).</p>
<p><strong>Common mistake:</strong> “Add Thread.sleep so the other thread sees it.” Sleep creates no happens-before edge. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">lesson 8.2</a>.</p>
<h4>Question 3. What do final fields guarantee, and when is the guarantee lost?</h4>
<p><strong>Model answer:</strong> After a constructor finishes normally, any thread that sees the reference also sees the correct values of the final fields (JLS §17.5), even without locks. The guarantee is lost if <code>this</code> escapes during construction, for example by registering a listener inside the constructor.</p>
<pre><code class="language-java">class PriceListener {
    private final int vat;
    PriceListener(EventBus bus) {
        bus.register(this);   // BAD: another thread may call us now
        this.vat = 10;        // ...and read vat before this line
    }
}</code></pre>
<p><strong>Follow-up — why:</strong> <em>Does final also guarantee that the reference itself becomes visible?</em> No. Another thread may still see <code>null</code> or the old object. final protects the contents <em>once the object is seen</em>; volatile, a lock or a concurrent collection makes the new reference arrive.</p>
<p><strong>Common mistake:</strong> “final means the list inside cannot change.” Only the reference is fixed; use <code>List.copyOf</code> for the content. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">lesson 8.2</a>.</p>
<h4>Question 4. You put an object into a ConcurrentHashMap, then change one of its fields. Will readers see the change?</h4>
<p><strong>Model answer:</strong> Not guaranteed. The map promises visibility for what was done before the <code>put</code>. A later mutation of the same object creates no new edge. Replace the value with a new immutable object, for example with <code>compute</code>.</p>
<p>The promise is written in the class comment of <code>ConcurrentHashMap.java</code> (JDK 21):</p>
<pre><code class="language-text"> * (More formally, an update operation for a given key bears a
 * &lt;em&gt;happens-before&lt;/em&gt; relation with any (non-null) retrieval for
 * that key reporting the updated value.)</code></pre>
<p><strong>Follow-up — why:</strong> <em>Why is the wording “reporting the updated value” important?</em> The edge exists between a particular update and a read that actually returns it. It says nothing about when a reader will run, and it does not cover edits you make to the object afterwards.</p>
<p><strong>Common mistake:</strong> “It is a concurrent map, so everything inside is thread-safe.” The map protects its table, not your values. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">lesson 3.4</a>.</p>
<h4>Question 5. <code>volatile int[] plain</code>: are the elements volatile? Is <code>plain[0]++</code> safe?</h4>
<p><strong>Model answer:</strong> Only the array reference is volatile. And <code>++</code> is read, add, write: three steps. Use <code>AtomicIntegerArray</code>, a <code>VarHandle</code> or a lock.</p>
<pre><code class="language-java">static volatile int[] plain = new int[1];
static final AtomicIntegerArray atomic = new AtomicIntegerArray(1);
// two threads, each one million times
plain[0]++;
atomic.incrementAndGet(0);</code></pre>
<div class="out">volatile int[]     : 1596915
AtomicIntegerArray : 2000000</div>
<p><strong>Follow-up — why:</strong> <em>If there were only one writer thread, would AtomicIntegerArray still matter?</em> Lost updates disappear, but readers still need a visibility guarantee for each element; the atomic array gives volatile semantics per element.</p>
<p><strong>Common mistake:</strong> Mixing up visibility and atomicity. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">lesson 8.5</a>.</p>
<h3>B. Thread pool configuration and sizing (questions 6–10)</h3>
<p>A pool is a bank counter: a fixed number of clerks (threads) and a row of waiting chairs (the queue). Before choosing numbers, ask what the clerks are waiting for.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">HTTP request threads</span><span class="lz-v">Spring Boot with Tomcat: server.tomcat.threads.max, default 200</span></div><div class="lz-layer"><span class="lz-k">Your executor</span><span class="lz-v">Bounded queue and a rejection policy</span></div><div class="lz-layer"><span class="lz-k">Connection pool</span><span class="lz-v">HikariCP maximumPoolSize, default 10</span></div><div class="lz-layer"><span class="lz-k">Database</span><span class="lz-v">The real limit is often here</span></div></div>
<h4>Question 6. An endpoint receives 200 requests per second and each spends about 150 ms mostly waiting for a partner API. How many threads?</h4>
<p><strong>Model answer:</strong> Start with Little’s law, L = λ × W: 200 × 0.15 = 30 requests in flight on average. So about 30 busy threads is the floor, plus headroom for peaks, then a load test. These figures are the assumption of the question, not a measurement.</p>
<p><strong>Follow-up — why:</strong> <em>Why not use cores × (1 + wait/compute) and stop there?</em> That formula estimates how many threads keep the CPU busy. It knows nothing about the partner’s rate limit, your connection pool or memory. Take the smallest of all limits.</p>
<p><strong>Common mistake:</strong> Quoting “cores + 1” for an I/O-bound (waiting) job; that rule is meant for CPU-bound (computing) work. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>.</p>
<h4>Question 7. The service has 200 threads but only 10 database connections. Does adding threads help?</h4>
<p><strong>Model answer:</strong> Not for database-bound requests. Throughput is capped by the connections; extra threads only queue up at a different door. Measure it:</p>
<pre><code class="language-java">Semaphore db = new Semaphore(10);                 // 10 database connections
ExecutorService pool = Executors.newFixedThreadPool(threads);   // 5, 10, 50, 200
// each of 400 requests:
db.acquire();
try { Thread.sleep(20); }                         // a 20 ms query
finally { db.release(); }</code></pre>
<div class="out">threads=  5  400 requests in 2202 ms
threads= 10  400 requests in 1090 ms
threads= 50  400 requests in 1087 ms
threads=200  400 requests in 1136 ms</div>
<p><strong>Follow-up — why:</strong> <em>Why does 5 → 10 help but 10 → 200 does not?</em> With 5 threads the connections sit idle. From 10 threads on, every connection is busy, so the bottleneck has moved to the database.</p>
<p><strong>Common mistake:</strong> Fixing “connection timeout” by raising both pools without asking why queries hold connections so long. See <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">HikariCP pool sizing (16.1)</a>.</p>
<h4>Question 8. The queue is full. Which rejection policy would you choose for a web service?</h4>
<p><strong>Model answer:</strong> It depends on who can slow down. Usually: <code>AbortPolicy</code>, catch <code>RejectedExecutionException</code>, answer HTTP 429 or 503 quickly. <code>CallerRunsPolicy</code> gives backpressure (pushing the pressure back to the producer) in a batch job, but in a request thread it makes that request slow, and on a single event-loop thread it stalls everyone.</p>
<table><thead><tr><th>Queue</th><th>Behaviour under overload</th><th>Fits</th></tr></thead><tbody><tr><td>ArrayBlockingQueue(n)</td><td>core threads, then the queue fills, then extra threads up to max, then rejects</td><td>request-driven work</td></tr><tr><td>SynchronousQueue</td><td>core threads, then (no waiting room) extra threads up to max, then rejects</td><td>hand-off, with a sensible max</td></tr><tr><td>LinkedBlockingQueue()</td><td>core threads, then the queue grows without limit; <code>maximumPoolSize</code> never has any effect</td><td>only when the producer is already bounded</td></tr></tbody></table>
<p>The order a <code>ThreadPoolExecutor</code> follows for each new task is: <strong>core threads → queue → up to max → reject</strong>. Extra threads are created only when the queue refuses the task, and an unbounded queue never does. So “core 10, max 100” with <code>new LinkedBlockingQueue&lt;&gt;()</code> stays at 10 threads.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “an unbounded queue never rejects, so it is safer”.</strong> It trades a clear, fast error for slowly growing latency and finally an OutOfMemoryError. Anyone who can send many slow requests can use it to bring the service down (denial of service). Always bound the queue, rate-limit at the edge and count rejections.</p></div>
<p><strong>Follow-up — why:</strong> <em>Why is rejecting early kinder than queueing?</em> A request that waits longer than the client’s timeout is processed for nobody, while still consuming a thread.</p>
<p><strong>Common mistake:</strong> Using <code>DiscardPolicy</code> without logging: work vanishes silently. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">lesson 9.1</a>.</p>
<h4>Question 9. What do you monitor on a thread pool?</h4>
<p><strong>Model answer:</strong> Active threads, queue size, largest pool size, completed and rejected counts, and above all <strong>time spent waiting in the queue</strong> separately from run time.</p>
<pre><code class="language-java">var pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(100));
for (int i = 0; i &lt; 40; i++) {
    long submitted = System.nanoTime();
    pool.execute(() -&gt; {
        long begun = System.nanoTime();
        waits.add((begun - submitted) / 1_000_000);   // time in the queue
        try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        runs.add((System.nanoTime() - begun) / 1_000_000);
    });
}</code></pre>
<div class="out">active=4 queued=36 largest=4
completed=40
max run  ms = 61
max wait ms = 528</div>
<p><code>ThreadPoolExecutor</code> gives you completed tasks (<code>getCompletedTaskCount()</code>, an approximation) but has <strong>no method that counts rejections</strong>, and the program above does not count them. You must do it yourself: increment a counter such as a <code>LongAdder</code> inside your own <code>RejectedExecutionHandler</code>, then still throw <code>RejectedExecutionException</code> so the caller knows.</p>
<p><strong>Follow-up — why:</strong> <em>Each task runs for about 50 ms, so why would a user complain about half a second?</em> The last tasks waited behind nine rounds of others. Logs that time only the task body will swear everything is fast.</p>
<p><strong>Common mistake:</strong> Watching CPU only. A saturated I/O pool can sit at low CPU. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>.</p>
<h4>Question 10. You run in Docker. What happens to queued jobs on <code>docker stop</code>, and how do you shut down properly?</h4>
<p><strong>Model answer:</strong> Docker sends SIGTERM and, after a grace period (10 seconds by default), SIGKILL. In a shutdown hook (or Spring’s lifecycle): <code>shutdown()</code>, <code>awaitTermination</code> with a limit shorter than the grace period, then <code>shutdownNow()</code>. Jobs that must survive belong in a durable store, not in an in-memory queue.</p>
<pre><code class="language-java">pool.shutdown();                                  // step 1: stop accepting
boolean finished = pool.awaitTermination(500, TimeUnit.MILLISECONDS);
if (!finished) {
    List&lt;Runnable&gt; never = pool.shutdownNow();    // step 2: interrupt, drain
}</code></pre>
<p>Two threads, five jobs of 2 seconds each:</p>
<div class="out">finished in time = false
job 1 interrupted
job 2 interrupted
never started = 3</div>
<p>Inside <code>ThreadPoolExecutor.java</code>, the three main steps of <code>shutdownNow()</code> are these (it also calls <code>checkShutdownAccess()</code> before them and <code>tryTerminate()</code> after):</p>
<pre><code class="language-java">advanceRunState(STOP);
interruptWorkers();
tasks = drainQueue();</code></pre>
<p><strong>Follow-up — why:</strong> <em>Why can a job ignore shutdownNow()?</em> Interrupt is only a request. A loop that never checks the flag, or code that swallows <code>InterruptedException</code>, keeps running until the process is killed.</p>
<p><strong>Common mistake:</strong> Calling <code>System.exit</code> from a worker, or assuming the returned jobs were run. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">lesson 9.1</a>.</p>
<p>If you come from Node.js: one event loop never blocks on I/O, so you rarely size anything; in classic Java each blocking call holds a thread, so pool sizes are your concurrency limit. Your Express habit “just await it” becomes “who is holding a thread while waiting?”.</p>
<h3>C. CompletableFuture in real systems (questions 11–14)</h3>
<p>Think of ordering food through a delivery app. Cancelling the order on your screen does not mean the kitchen stopped cooking. Most production surprises with futures come from this gap.</p>
<h4>Question 11. You added <code>orTimeout(100, ms)</code>. Is the overload problem solved?</h4>
<p><strong>Model answer:</strong> Only for the caller. The work keeps running and keeps its pool thread. Put a timeout on the I/O itself (HTTP client, JDBC query) as well.</p>
<pre><code class="language-java">var pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(1);
var slow = CompletableFuture.supplyAsync(() -&gt; { sleep(600); return "late"; }, pool)
        .orTimeout(100, TimeUnit.MILLISECONDS);
// slow.join() throws; then submit a second, instant job to the same pool</code></pre>
<div class="out">caller got TimeoutException
pool active after timeout = 1
next request waited ~493 ms</div>
<p>Read the last line as ≈ 600 − 100: the slow job sleeps 600 ms, the caller gave up at about 100 ms, so the next job waited for the remaining time, about 500 ms. The exact number changes slightly between runs.</p>
<p>The source (<code>CompletableFuture.java</code>, inner class <code>Timeout</code>) shows why: the timer only completes the future.</p>
<pre><code class="language-java">public void run() {
    if (f != null &amp;&amp; !f.isDone())
        f.completeExceptionally(new TimeoutException());
}</code></pre>
<p><strong>Follow-up — why:</strong> <em>Why would a client retry make this worse?</em> The abandoned work is still occupying threads while the retry adds new work. Limit retries, wait with increasing delays and give each request one overall time budget.</p>
<p><strong>Common mistake:</strong> “orTimeout cancels the task.” See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a>.</p>
<p><strong>Follow-up:</strong> <em>Does <code>cancel(true)</code> on a <code>CompletableFuture</code> stop the work?</em> No. It only completes the future with a <code>CancellationException</code>; <code>mayInterruptIfRunning</code> is ignored and no thread is interrupted. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a>.</p>
<h4>Question 12. You call price and stock in parallel with <code>allOf</code>. Stock fails at once. What does the user get, and when?</h4>
<p><strong>Model answer:</strong> <code>allOf</code> waits for every branch, then fails. If the page can live without stock, give that branch its own fallback before combining.</p>
<pre><code class="language-java">var safeStock = stock.exceptionally(ex -&gt; "stock=unknown");
System.out.println(price.thenCombine(safeStock, (p, s) -&gt; p + ", " + s).join());</code></pre>
<div class="out">allOf failed: stock down, waited for slow branch = true
price=100, stock=unknown</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Fan out</span><span class="lz-t">Two calls</span><span class="lz-d">price (slow), stock (fails)</span></div><div class="lz-step"><span class="lz-k">Per branch</span><span class="lz-t">Timeout and fallback</span><span class="lz-d">Only for data that is optional.</span></div><div class="lz-step"><span class="lz-k">Join</span><span class="lz-t">thenCombine</span><span class="lz-d">Required data failing still fails the request.</span></div></div>
<p><strong>Follow-up — why:</strong> <em>Why not put exceptionally on every branch?</em> Because inventing a price or a payment result hides a real failure. Fallback is a business decision.</p>
<p><strong>Common mistake:</strong> Expecting the fail-fast behaviour of <code>Promise.all</code> in Node.js. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a>.</p>
<h4>Question 13. After moving work to <code>runAsync</code>, the request id disappeared from the logs. Why?</h4>
<p><strong>Model answer:</strong> The id lives in a <code>ThreadLocal</code> (a drawer belonging to one thread); the task runs on another thread. Capture it when submitting, set it on the worker, restore it afterwards.</p>
<pre><code class="language-java">static Executor carrying(Executor target) {
    return task -&gt; {
        String id = REQUEST_ID.get();                 // read on the thread calling execute
        target.execute(() -&gt; {
            String old = REQUEST_ID.get();
            REQUEST_ID.set(id);
            try { task.run(); }
            finally {
                if (old == null) REQUEST_ID.remove(); else REQUEST_ID.set(old);
            }
        });
    };
}</code></pre>
<div class="out">plain pool:    null
carrying pool: req-42
after task:    null</div>
<div class="callout warn"><p>The id is read by whichever thread calls <code>execute</code>. With a direct submission such as <code>runAsync</code> above, that is your thread. With <code>thenApplyAsync(fn, carrying(pool))</code>, <code>execute</code> may be called by the thread that completed the previous stage, so the context can be missing or belong to another request. In that case capture the value into a local variable while building the chain. Real logging usually keeps the request id in the MDC (Mapped Diagnostic Context), which is also tied to a thread and needs the same care.</p></div>
<p><strong>Follow-up — why:</strong> <em>Why is the finally block a security matter?</em> Pool threads are reused. A leftover user identity can be read by the next request, which may belong to someone else.</p>
<p><strong>Common mistake:</strong> Using <code>InheritableThreadLocal</code>: it copies at thread creation, not at each submit. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">lesson 9.5</a>.</p>
<h4>Question 14. The payment partner became slow and now even the product list is slow. Why, and what do you change?</h4>
<p><strong>Model answer:</strong> Both share one pool, so slow jobs occupy every thread. Give each dependency its own bounded pool (or a semaphore limit). This is called a bulkhead, after the watertight compartments of a ship.</p>
<pre><code class="language-java">for (int i = 0; i &lt; 4; i++) CompletableFuture.runAsync(() -&gt; sleep(500), payment);  // slow partner
long start = System.nanoTime();
CompletableFuture.runAsync(() -&gt; sleep(10), catalog).get();                          // healthy call</code></pre>
<div class="out">one shared pool:     fast call took 515 ms
pool per dependency: fast call took 11 ms</div>
<div class="callout warn"><p>The demo is shortened: <code>newFixedThreadPool</code> has an <strong>unbounded</strong> queue, the trap from question 8. It shows isolation only. In real code give each dependency a <code>ThreadPoolExecutor</code> with an <code>ArrayBlockingQueue</code> and decide what happens on rejection.</p></div>
<p><strong>Follow-up — why:</strong> <em>What does a bulkhead cost?</em> More threads to size and monitor, and idle capacity in one pool cannot help another. Add a circuit breaker (stop calling a failing partner for a while) when failures persist.</p>
<p><strong>Common mistake:</strong> Running blocking calls on the common pool with the no-executor <code>Async</code> methods. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a>.</p>
<h3>D. Choosing a GC and reading its log (questions 15–18)</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">JVM memory and GC (2.6)</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>: the heap is split into young and old generations, because most objects die young — like tidying your desk daily and doing a big clean monthly.</p></div>
<h4>Question 15. How do you choose between Serial, Parallel, G1 and ZGC?</h4>
<p><strong>Model answer:</strong> Start from the goal and the machine. Batch job, throughput first: Parallel. General services: G1, the usual default. Strict pause targets with spare CPU and memory: ZGC (on JDK 21 use <code>-XX:+UseZGC -XX:+ZGenerational</code>). Very small containers: Serial may be what you already get. Check, do not assume:</p>
<pre><code class="language-bash">java -XX:ActiveProcessorCount=1 -Xlog:gc -version
java -XX:ActiveProcessorCount=2 -Xlog:gc -version</code></pre>
<div class="out">[0.005s][info][gc] Using Serial</div>
<div class="out">[0.006s][info][gc] Using G1</div>
<p><strong>Follow-up — why:</strong> <em>Why would the same jar behave differently on your laptop and on the VPS?</em> The JVM picks the collector and the heap limit from the CPUs and memory it detects, including container limits. JDK 27 makes G1 the default in all environments (JEP 523).</p>
<p><strong>Common mistake:</strong> “ZGC is newer, so it is always faster.” Short pauses are paid for with CPU and memory headroom. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>.</p>
<h4>Question 16. Read this log. What can you say, and what can you not say?</h4>
<p><strong>Model answer:</strong> Each line gives: collection number, kind, cause, heap before → after (current heap size), pause. Allocation rate is the growth between one “after” and the next “before”, divided by the elapsed time. Here “after” creeps from 6M to 9M: the program keeps a few arrays on purpose. Nine collections in one short run cannot prove a leak.</p>
<pre><code class="language-java">var keep = new ArrayList&lt;byte[]&gt;();
for (int i = 0; i &lt; 3_000; i++) {
    byte[] temp = new byte[100 * 1024];       // dies at once
    if (i % 100 == 0) keep.add(temp);         // a few survive
}</code></pre>
<div class="out">[0.005s][info][gc] Using G1
[0.285s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M-&gt;6M(64M) 5.008ms
[0.301s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 34M-&gt;7M(64M) 3.203ms
[0.303s][info][gc] GC(2) Pause Young (Normal) (G1 Evacuation Pause) 41M-&gt;7M(64M) 0.556ms
[0.304s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 44M-&gt;7M(64M) 0.505ms
[0.305s][info][gc] GC(4) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;7M(64M) 0.434ms
[0.306s][info][gc] GC(5) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;8M(64M) 0.453ms
[0.307s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;8M(64M) 0.396ms
[0.308s][info][gc] GC(7) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;9M(64M) 0.404ms
[0.309s][info][gc] GC(8) Pause Young (Normal) (G1 Evacuation Pause) 44M-&gt;9M(64M) 0.398ms
kept 30 arrays</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GC(1)</div><div class="lz-nsub">which collection</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pause Young (Normal)</div><div class="lz-nsub">stop-the-world, young generation</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">(G1 Evacuation Pause)</div><div class="lz-nsub">cause label: a normal G1 collection, usually because Eden filled up during allocation; it cleans by copying (evacuating) live objects to other regions</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">34M-&gt;7M(64M)</div><div class="lz-nsub">before → after (heap size)</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">3.203ms</div><div class="lz-nsub">length of the pause</div></div></div></div>
<p><strong>Follow-up — why:</strong> <em>Which pattern would worry you?</em> The “after” value rising steadily for hours, Full GCs appearing, or collections so frequent that the application barely runs.</p>
<p><strong>Common mistake:</strong> Reading the “before” number and calling it memory usage. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>.</p>
<p><strong>Follow-up:</strong> <em>The pauses are too long on G1. How do you tune it?</em> Set a pause goal with <code>-XX:MaxGCPauseMillis</code> (default 200 ms). It is only a goal that G1 tries to meet, not a promise. Record a GC log under the same load before and after, and change one flag at a time. A lower goal usually means smaller, more frequent collections. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a>.</p>
<p>Three things to look for in a G1 log:</p>
<table><thead><tr><th>In the log</th><th>Meaning</th><th>What to check</th></tr></thead><tbody><tr><td><code>Pause Young (Mixed)</code></td><td>a mixed collection: young regions plus some old regions that hold much garbage; normal after a marking cycle</td><td>whether old-generation use drops afterwards</td></tr><tr><td><code>Pause Full</code></td><td>G1 could not free space fast enough (or someone asked for a full GC); usually a long pause</td><td>the cause label, live data size, allocation rate, heap size</td></tr><tr><td><code>G1 Humongous Allocation</code></td><td>an object of at least half a region (a humongous object) gets regions of its own</td><td>large arrays or buffers; read in chunks</td></tr></tbody></table>
<h4>Question 17. The container was killed (exit 137) but there is no OutOfMemoryError in the log. Heap was fine. How?</h4>
<p><strong>Model answer:</strong> The kernel counts the whole process: heap plus Metaspace, thread stacks, JIT code, GC structures and direct buffers (memory outside the heap). Leave room above <code>-Xmx</code>. Native Memory Tracking (NMT) shows the split.</p>
<pre><code class="language-java">for (int i = 0; i &lt; 100; i++) keep.add(ByteBuffer.allocateDirect(1024 * 1024));</code></pre>
<pre><code class="language-bash">java -Xmx64m -XX:MaxDirectMemorySize=128m -XX:+UnlockDiagnosticVMOptions -XX:NativeMemoryTracking=summary -XX:+PrintNMTStatistics 10-offheap.java</code></pre>
<div class="out">direct buffers held = 100 MB
heap used &lt; 30 MB = true
…
Total: reserved=1702062989, committed=313813901
…
-                 Java Heap (reserved=75497472, committed=67108864)
…
-                    Thread (reserved=38030120, committed=38030120)
…
-                     Other (reserved=104857600, committed=104857600)
                            (malloc=104857600 #100) (peak=104867840 #102)</div>
<p>The 100 MB appear under <code>Other</code>, not under the heap. Without <code>MaxDirectMemorySize</code>, the same program with <code>-Xmx64m</code> fails, because on this run the direct limit equalled the maximum heap:</p>
<div class="out">Exception in thread "main" java.lang.OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 66068480, limit: 67108864)</div>
<p><strong>Follow-up — why:</strong> <em>Why is -Xmx equal to the container limit a bad idea?</em> Everything outside the heap then has no room. <code>-XX:MaxRAMPercentage</code> (default 25) sets the heap as a share of the container; measure before raising it.</p>
<p><strong>Common mistake:</strong> Saying exit 137 proves a Java heap leak. It only says the process got SIGKILL. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a>.</p>
<h4>Question 18. p99 latency has spikes. How do you know whether GC is to blame?</h4>
<p><strong>Model answer:</strong> Line up the spike timestamps with pause timestamps. Log safepoints too: a safepoint is a moment when all application threads are stopped so the JVM can work, and not every one is a GC.</p>
<pre><code class="language-bash">java -Xlog:safepoint 09-gclog.java</code></pre>
<div class="out">[0.282s][info][safepoint] Safepoint "G1CollectForAllocation", Time since last: 19779500 ns, Reaching safepoint: 2042 ns, Cleanup: 85583 ns, At safepoint: 3255750 ns, Leaving safepoint: 4542 ns, Total: 3347917 ns</div>
<p><strong>Follow-up — why:</strong> <em>What does “Reaching safepoint” tell you?</em> How long it took to get all threads stopped. If that is long while “At safepoint” is short, tuning the collector will not help; look for what delays threads from stopping.</p>
<p><strong>Common mistake:</strong> Changing five GC flags at once before looking at one log. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">lesson 12.2</a>.</p>
<h3>E. Production incidents (questions 19–21)</h3>
<h4>Question 19. “Tell me about a production incident you handled.”</h4>
<p><strong>Model answer:</strong> Tell it as a timeline: symptom and impact, first evidence, hypothesis, action to stop the damage, root cause, prevention. If you have none, say so and offer a lab or project case, clearly labelled.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Symptom</span><span class="lz-d">Who was affected, since when.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Evidence</span><span class="lz-d">Metrics, logs, dumps.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mitigate</span><span class="lz-d">Roll back, limit load, restart after saving evidence.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Root cause</span><span class="lz-d">The mechanism, reproduced.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Prevent</span><span class="lz-d">Test, alert, timeout.</span></div></div>
<p>A sample you could build from the experiment in question 20: “In my load experiment all order workers stopped. Twelve jobs were queued. A thread dump showed the eight workers waiting in the same method, the partner call, which had no timeout. I would add a timeout, a bounded queue and an alert on queue wait.” Only tell it after you have really run it. Say “I added” only for a change you have made and re-run yourself; the demo program contains none of these three.</p>
<p><strong>Follow-up — why:</strong> <em>What would you do differently?</em> Name one concrete gap: a missing alert, a missing timeout, no rehearsed rollback.</p>
<p><strong>Common mistake:</strong> Blaming a colleague, or a story with no evidence step. See <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">the STAR story (2.2)</a>.</p>
<h4>Question 20. The service stops answering but CPU is low. First five minutes?</h4>
<p><strong>Model answer:</strong> Save evidence before restarting: first several thread dumps a few seconds apart and the GC log, then a JFR dump if recording is on, and a class histogram last. Then group threads by state and top frame.</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.print &gt; dump-1.txt
jcmd &lt;pid&gt; Thread.dump_to_file -format=json vthreads.json
jcmd &lt;pid&gt; GC.class_histogram &gt; histo.txt</code></pre>
<div class="callout warn"><p>By default <code>GC.class_histogram</code> first runs a <strong>full GC</strong>: it pauses the application and changes the state of the heap. Take the thread dumps and copy the GC log first, and only then run the histogram.</p></div>
<pre><code class="language-java">var neverReturns = new CountDownLatch(1);               // a dependency that hangs
// 8 workers named order-worker, 20 jobs calling the partner
Map&lt;String, Long&gt; groups = Thread.getAllStackTraces().entrySet().stream()
        .filter(e -&gt; e.getKey().getName().startsWith("order-"))
        .collect(Collectors.groupingBy(e -&gt; e.getKey().getState() + " at " + firstOwnFrame(e.getValue()),
                TreeMap::new, Collectors.counting()));</code></pre>
<div class="out">8 threads WAITING at Stuck.callPartner
queued = 12</div>
<p><strong>Follow-up — why:</strong> <em>There is no “Found one Java-level deadlock”. Is it therefore not a concurrency problem?</em> It still can be. Pool starvation and waiting for a reply that never comes are not lock cycles, so the deadlock detector has nothing to report.</p>
<p><strong>Common mistake:</strong> Restarting first and investigating later, with the evidence gone. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">lesson 12.3</a>.</p>
<h4>Question 21. Right after every deployment latency is high for a while, then settles. Why?</h4>
<p><strong>Model answer:</strong> Warm-up: classes are loaded, caches and pools are empty, and the JIT compiler has not yet optimised the hot code. Send realistic warm-up traffic before marking the instance ready, and roll out gradually.</p>
<pre><code class="language-java">for (int batch = 1; batch &lt;= 8; batch++) {
    long start = System.nanoTime();
    for (int r = 0; r &lt; 200; r++) sink += work(1_000);   // the same work every time
    System.out.printf("batch %d: %5.1f ms%n", batch, (System.nanoTime() - start) / 1e6);
}</code></pre>
<div class="out">batch 1:   7.3 ms
batch 2:   3.5 ms
batch 3:   1.8 ms
batch 4:   1.4 ms
batch 5:   1.5 ms
batch 6:   1.6 ms
batch 7:   2.7 ms
batch 8:   1.4 ms</div>
<p><strong>Follow-up — why:</strong> <em>Is this loop a valid benchmark?</em> No. It only illustrates the trend and jitters between runs. For comparisons use JMH (not run here).</p>
<p><strong>Common mistake:</strong> Blaming GC for every slow start. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">lesson 1.5</a>.</p>
<h3>F. Upgrading Java (questions 22–23)</h3>
<h4>Question 22. How would you move a Java 8 service to 21 with a safe way back?</h4>
<p><strong>Model answer:</strong> Update build tools and libraries while still on 8; scan with <code>jdeps</code> and <code>jdeprscan</code>; run tests on 21 while still compiling for the old target; switch the runtime on a small share of traffic; only then raise the compile target. Rollback stays possible as long as the artifact still runs on 8.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Dependencies</span><span class="lz-d">Still on Java 8.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Scan and test on 21</span><span class="lz-d">jdeps, jdeprscan, CI</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Change runtime</span><span class="lz-d">Canary: a few instances first; compare GC and latency.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Raise target</span><span class="lz-d">Use new language features.</span></div></div>
<p>Which Java can run a class file is written in its header. Compile with <code>--release</code> and check:</p>
<pre><code class="language-bash">javac --release 17 -d build 15-volatile-array.java
javap -v build/VolatileArray.class | grep -E "major|minor"</code></pre>
<div class="out">  minor version: 0
  major version: 61</div>
<p>The major number names the target: <strong>52 = Java 8, 61 = Java 17, 65 = Java 21</strong>. The run above targets 17 only to show how to read it. To keep the way back to 8, the artifact (including its dependencies) must still run there: your own classes at 52, built with <code>--release 8</code>. A class of version 61 or 65 loaded on Java 8 throws <code>UnsupportedClassVersionError</code>.</p>
<p>Two defaults also change on the way from 8 to 21. Since JDK 18 (JEP 400) the default charset is UTF-8, so code that reads or writes files without naming a charset can corrupt Vietnamese text in files created under the old platform charset: always pass the charset the file really uses. Since JDK 9 the default collector on server-class machines is G1 instead of Parallel, so compare throughput, pauses and memory again. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>.</p>
<p><strong>Follow-up — why:</strong> <em>Why is dependency work part of security, not just of upgrading?</em> Log4Shell (CVE-2021-44228, December 2021) let a logged string trigger a lookup and run remote code. A team that can upgrade a dependency quickly can respond quickly.</p>
<p><strong>Common mistake:</strong> A one-step jump with no canary; forgetting that Java EE modules left the JDK in 11 and that internals are strongly encapsulated from 16–17. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>.</p>
<h4>Question 23. After upgrading to 21, will you switch virtual threads on?</h4>
<p><strong>Model answer:</strong> Not blindly. They help when many tasks mostly wait. First check for pinning (a virtual thread stuck to its carrier, the real OS thread, so it cannot step aside), downstream limits and heavy ThreadLocal caches. On JDK 21, blocking inside <code>synchronized</code> pins.</p>
<pre><code class="language-java">// 20 virtual threads, each with its OWN lock, so there is no contention
if (useSync) synchronized (monitor) { sleep(); }          // sleep 50 ms
else { lock.lock(); try { sleep(); } finally { lock.unlock(); } }</code></pre>
<p>Run with only 2 carriers:</p>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 13-pinning.java</code></pre>
<div class="out">synchronized:  585 ms
ReentrantLock: 55 ms</div>
<p>On JDK 21, add <code>-Djdk.tracePinnedThreads=short</code> to find the line:</p>
<div class="out">VirtualThread[#30]/runnable@ForkJoinPool-1-worker-2 reason:MONITOR
    Pinning.lambda$run$0(13-pinning.java:15) &lt;== monitors:1</div>
<p><strong>Follow-up — why:</strong> <em>Does upgrading to 24 or later remove the problem?</em> JEP 491 removes pinning caused by <code>synchronized</code>. Other pinning, such as native frames, and the limits of your database remain.</p>
<p><strong>Common mistake:</strong> Putting virtual threads into a fixed pool. Create one per task and limit scarce resources with a semaphore. See <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">virtual threads in Spring Boot (16.2)</a>.</p>
<p>The internals of mounting and carriers are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>.</p>
<h3>G. Open trade-off questions (questions 24–25)</h3>
<h4>Question 24. Your cache lives inside the process. The service will run 3 instances. Keep it local or move to Redis?</h4>
<p><strong>Model answer:</strong> Ask what staleness is acceptable. Local: no network hop, simple, but three different copies. Shared: one view and survives an application restart, but adds a network call, serialisation and a new thing that can fail. Reference data with a short time-to-live can stay local; sessions or counters usually must be shared.</p>
<table><thead><tr><th>Criterion</th><th>In process</th><th>Shared store</th></tr></thead><tbody><tr><td>Latency</td><td>memory access</td><td>network round trip</td></tr><tr><td>Consistency across instances</td><td>none by default</td><td>one source</td></tr><tr><td>Memory and GC</td><td>in your heap</td><td>outside your heap</td></tr><tr><td>Failure</td><td>dies with the process</td><td>needs a plan when unreachable</td></tr></tbody></table>
<p><strong>Follow-up — why:</strong> <em>When would your answer flip?</em> When one instance is enough and latency dominates, stay local; when correctness across instances matters, share. Saying what would change your mind is the point.</p>
<p><strong>Common mistake:</strong> “Redis, because big companies use it.” See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">lesson 3.4</a>.</p>
<h4>Question 25. The purchase method is <code>synchronized</code>. With two instances, can you still oversell?</h4>
<p><strong>Model answer:</strong> Yes. A monitor belongs to one object in one JVM. Move the rule to the shared data: a conditional <code>UPDATE … SET stock = stock - 1 WHERE id = ? AND stock &gt; 0</code> and check the affected row count; or a version column or row lock.</p>
<pre><code class="language-java">synchronized boolean buy(AtomicInteger dbStock, CyclicBarrier bothRead) throws Exception {
    int seen = dbStock.get();                          // SELECT stock
    bothRead.await(2, TimeUnit.SECONDS);               // force the bad timing
    if (seen &lt;= 0) return false;
    dbStock.set(seen - 1);                             // UPDATE stock = ?
    return true;
}
static boolean buyConditional(AtomicInteger dbStock) {     // UPDATE ... WHERE stock &gt; 0
    return dbStock.getAndUpdate(s -&gt; s &gt; 0 ? s - 1 : s) &gt; 0;
}</code></pre>
<p>Two objects stand for two instances and an <code>AtomicInteger</code> stands for the database row. This is a model, not a real database:</p>
<div class="out">synchronized per instance: sold 2 of 1 item
conditional update:        sold 1 of 1 item</div>
<p><strong>Follow-up — why:</strong> <em>Why not a distributed lock?</em> It adds another system, lease expiry and failure cases. If one database owns the data, its own conditions and constraints are simpler and harder to get wrong.</p>
<p><strong>Common mistake:</strong> “Make the method static synchronized.” Still one JVM. See <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">lesson 8.3</a>.</p>
<h3>At work: how teams do this</h3>
<ul><li>Pools are declared in configuration with a name, a bounded queue and a rejection counter; thread names carry the pool name so dumps are readable.</li><li>Every remote call has a connect timeout and a read timeout; code review rejects calls without them.</li><li>GC logging stays on (<code>"-Xlog:gc*:file=gc.log"</code>) and <code>-XX:+HeapDumpOnOutOfMemoryError</code> is set, with a protected directory: a heap dump contains secrets and personal data.</li><li>Incidents get a blameless write-up: timeline, cause, actions with owners.</li><li>A JDK upgrade is its own pull request, never mixed with a feature.</li></ul>
<h3>Interviewers will ask</h3>
<p>These are about how you answer, and sit on top of the 25 above.</p>
<p><strong>[Fresher] “You have no production experience. How do you know this?”</strong> “I wrote a small program that reproduces it; here is what it printed and what it does not prove.” <em>Why? — why say what it does not prove?</em> It shows you know a lab is smaller than a real system. <strong>Weak answer:</strong> Claiming an incident that did not happen.</p>
<p><strong>[1–2 years] “Which number would you look at first?”</strong> The one the user feels: latency or error rate; then the resource that is saturated. <em>Why? — why not CPU first?</em> A waiting system can be broken at low CPU, as in question 20. <strong>Weak answer:</strong> Listing ten tools with no order.</p>
<p><strong>[3–4 years] “Your fix worked. How do you know it was your fix?”</strong> Reproduce before and after under the same load and change one thing at a time. <em>Why? — why is a restart misleading?</em> It also empties queues and memory, so the symptom disappears whatever the cause. <strong>Weak answer:</strong> “It has not happened since.”</p>
<p><strong>[3–4 years] “Argue against your own design.”</strong> Pick its weakest assumption and say what load or failure breaks it. <em>Why? — why do they ask?</em> To see whether you can change your mind on evidence. <strong>Weak answer:</strong> “There is no downside.”</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>02-dbpool.java</code>. Change the semaphore from 10 to 20 connections and predict the new table before running.</li><li>In <code>05-timeout.java</code> change the pool size from 1 to 2, predict “next request waited”, then run.</li><li>In <code>11-stuck.java</code> add <code>Thread.sleep(60_000)</code> before the end of <code>main</code>, run it, find the process with <code>jcmd -l</code>, take <code>jcmd &lt;pid&gt; Thread.print</code> and locate the eight <code>order-worker</code> threads. Stop it with Ctrl+C.</li><li>Pick questions 7, 14 and 24, record a two-minute answer for each and check the four beats.</li></ol><p><strong>Done when:</strong> with 20 connections, 10 threads and 50 threads no longer take the same time; the dump shows 8 <code>order-worker</code> threads waiting under <code>Stuck.callPartner</code>; each recording states a choice and a cost.</p></div>
<p>Next: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">lesson 13.4</a> (live coding) and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">lesson 13.5</a> (mock interview). If a 1–2 year topic still feels shaky, return to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">lesson 13.2</a>.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Happens-before</span><span class="v">A guarantee that one action’s effects are visible to another.</span></div><div class="kv"><span class="k">Safe publication</span><span class="v">Handing an object to other threads so they see it fully built.</span></div><div class="kv"><span class="k">Backpressure</span><span class="v">Making the producer slow down when the consumer is full.</span></div><div class="kv"><span class="k">Bulkhead</span><span class="v">Separate resource limits per dependency.</span></div><div class="kv"><span class="k">Safepoint</span><span class="v">A moment when application threads are stopped for the JVM.</span></div><div class="kv"><span class="k">Pinning</span><span class="v">A virtual thread unable to leave its carrier while blocked.</span></div><div class="kv"><span class="k">Canary</span><span class="v">Releasing to a small share of traffic first.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>One volatile reference to an immutable object publishes a consistent snapshot; several volatile fields do not.</li><li>Size pools from load and the narrowest downstream limit, bound the queue and measure queue wait.</li><li>A future timing out does not stop the work; isolate dependencies and give each optional branch its own fallback.</li><li>Read evidence before touching GC flags, and remember that process memory is more than the heap.</li><li>In an incident, save evidence, mitigate, then find the mechanism.</li><li>Every design answer needs a choice, a cost and the condition that would change it.</li></ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS 21 — Chapter 17: Threads and Locks</span><span class="lc-sub">The original happens-before and final field rules.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — ThreadPoolExecutor</span><span class="lc-sub">Queue strategies, rejection policies and shutdown.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/gctuning/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">HotSpot GC Tuning Guide (JDK 21)</span><span class="lc-sub">How to choose a collector and set goals.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JEP 491 — Synchronize Virtual Threads without Pinning</span><span class="lc-sub">What changes about pinning in JDK 24.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.3 · Ngân hàng câu hỏi 3–4 năm</span>
<h2>Ở mức 3–4 năm, người hỏi muốn nghe một quyết định, bằng chứng cho nó và cái giá phải trả</h2>
<p class="lead">25 câu về mô hình bộ nhớ, thread pool (bể luồng), CompletableFuture, GC (thu gom rác), chẩn đoán production (hệ thống đang chạy thật), nâng cấp và đánh đổi. Mỗi câu có câu trả lời mẫu, câu đào sâu “vì sao” và lỗi trả lời hay gặp; đa số kèm chương trình bạn tự chạy được.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-16-1-cau-hoi">câu phỏng vấn hệ điều hành (16.6)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">câu hỏi Java, OOP, Spring Boot (4.5)</a>: trả lời theo nhịp ngắn (định nghĩa, cơ chế, con số, đánh đổi), và nắm nền OOP, collections, Spring. Bài này không hỏi lại các câu đó.</p></div>
<h3>Cách dùng ngân hàng câu hỏi này</h3>
<p>Hãy nghĩ tới bác sĩ. Sinh viên năm nhất gọi được tên bệnh. Bác sĩ nhiều năm nói được nên xét nghiệm gì trước, kết quả nào làm đổi chẩn đoán, và cách chữa bắt người bệnh trả giá gì. Phỏng vấn mức 3–4 năm cũng vậy. Bạn đang là sinh viên, nên đừng nhận kinh nghiệm mình chưa có: hãy nói “em đã tái hiện bằng chương trình thử”, vừa trung thực vừa vẫn mạnh.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Nhịp 1</span><span class="lz-t">Hỏi lại</span><span class="lz-d">Tải bao nhiêu, độ trễ mục tiêu, mấy bản chạy song song?</span></div><div class="lz-step"><span class="lz-k">Nhịp 2</span><span class="lz-t">Chọn</span><span class="lz-d">Nói một lựa chọn trong một câu.</span></div><div class="lz-step"><span class="lz-k">Nhịp 3</span><span class="lz-t">Chứng minh</span><span class="lz-d">Cơ chế cộng với thứ bạn sẽ đo.</span></div><div class="lz-step"><span class="lz-k">Nhịp 4</span><span class="lz-t">Nói cái giá</span><span class="lz-d">Cái gì xấu đi, khi nào bạn đổi ý.</span></div></div>
<table><thead><tr><th>Nhóm</th><th>Câu</th><th>Thật ra đang kiểm gì</th></tr></thead><tbody><tr><td>A. Happens-before, công bố an toàn</td><td>1–5</td><td>Lý luận được về chuyện “nhìn thấy”</td></tr><tr><td>B. Cấu hình, định cỡ pool</td><td>6–10</td><td>Sức chứa và quá tải</td></tr><tr><td>C. CompletableFuture trong hệ thống thật</td><td>11–14</td><td>Hỏng một phần</td></tr><tr><td>D. Chọn GC và đọc log</td><td>15–18</td><td>Bằng chứng trước, cờ sau</td></tr><tr><td>E. Sự cố production</td><td>19–21</td><td>Phương pháp khi bị ép</td></tr><tr><td>F. Nâng cấp Java</td><td>22–23</td><td>Kiểm soát rủi ro</td></tr><tr><td>G. Đánh đổi mở</td><td>24–25</td><td>Khả năng phán đoán</td></tr></tbody></table>
<h3>0. Chạy thử từng bước</h3>
<p>Mọi output dưới đây lấy trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi. Máy bạn sẽ ra số khác, và mọi thứ dính tới luồng hay thời gian là kết quả của một lần chạy. Gõ từng chương trình vào tệp rồi chạy bằng chế độ tệp đơn (không cần <code>javac</code>):</p>
<pre><code class="language-bash">java 01-snapshot.java
java -Xms64m -Xmx64m -XX:+UseG1GC -Xlog:gc 09-gclog.java
java -Djdk.virtualThreadScheduler.parallelism=2 13-pinning.java</code></pre>
<h3>A. Happens-before và công bố an toàn (câu 1–5)</h3>
<p><strong>Happens-before</strong> (xảy-ra-trước) là luật: “nếu A happens-before B thì B chắc chắn nhìn thấy những gì A đã làm”. Hãy hình dung bảng thông báo chung: thứ bạn ghim lên chỉ được hứa với đồng nghiệp đọc bảng <em>sau khi</em> bạn ghim. Ghi chú trong túi riêng thì không hứa với ai cả.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Luồng A</span><span class="lz-t">Ghi thường</span><span class="lz-d">Điền dữ liệu vào đối tượng cấu hình mới.</span></div><div class="lz-step"><span class="lz-k">Luồng A</span><span class="lz-t">Ghi volatile</span><span class="lz-d">current = newConfig</span></div><div class="lz-step"><span class="lz-k">Luồng B</span><span class="lz-t">Đọc volatile</span><span class="lz-d">Đọc current và nhận tham chiếu mới.</span></div><div class="lz-step"><span class="lz-k">Luồng B</span><span class="lz-t">Được bảo đảm thấy</span><span class="lz-d">Mọi lệnh ghi thường trước lần ghi volatile đều nhìn thấy được.</span></div></div>
<h4>Câu 1. Cấu hình được nạp lại khi đang chạy. Hai trường đều volatile. Đủ chưa?</h4>
<p><strong>Trả lời mẫu:</strong> Chưa. Từng trường thì nhìn thấy được, nhưng người đọc có thể lấy <code>min</code> của bản cũ và <code>max</code> của bản mới. Hãy gói cả hai vào một đối tượng immutable (bất biến) rồi công bố qua <em>một</em> tham chiếu volatile.</p>
<pre><code class="language-java">record Range(int min, int max) {}

static volatile int min = 0, max = 10;               // hai trường volatile
static volatile Range range = new Range(0, 10);      // một tham chiếu volatile

// luồng ghi, lặp liên tục
min = lo;
max = lo + 10;
range = new Range(lo, lo + 10);

// luồng đọc, 20 triệu lần; điều luôn phải đúng là max - min == 10
int a = min, b = max;
if (b - a != 10) brokenPair++;
Range r = range;
if (r.max() - r.min() != 10) brokenRecord++;</code></pre>
<div class="out">two volatile fields, broken reads = 908447
volatile record,     broken reads = 0</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao volatile không chặn được lệch cặp?</em> volatile cho tính nhìn thấy và thứ tự của từng lần truy cập. Nó không biến hai lần đọc thành một bước atomic (nguyên tử, không bị chen ngang). Số lần đọc lệch đổi theo từng lần chạy; còn số 0 của record là do thiết kế bảo đảm.</p>
<p><strong>Lỗi hay gặp:</strong> “volatile làm đối tượng an toàn đa luồng”. Thêm nữa: đọc <code>range</code> hai lần (<code>range.max() - range.min()</code>) là lỗi quay lại — hãy đọc một lần vào biến cục bộ. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">bài 8.2</a>.</p>
<h4>Câu 2. Luồng A gửi việc vào pool; việc đó đọc một trường thường mà A ghi trước đó. An toàn không?</h4>
<p><strong>Trả lời mẫu:</strong> Có. Tài liệu gói <code>java.util.concurrent</code> hứa rằng việc làm trước khi nộp vào <code>Executor</code> happens-before lúc tác vụ bắt đầu, và việc làm trong tác vụ happens-before lúc luồng khác lấy kết quả qua <code>Future.get()</code>.</p>
<table><thead><tr><th>Cạnh</th><th>Từ</th><th>Tới</th></tr></thead><tbody><tr><td>Thứ tự trong một luồng</td><td>một lệnh</td><td>lệnh sau của chính luồng đó</td></tr><tr><td>Monitor</td><td>mở khoá</td><td>lần khoá sau của cùng monitor (khoá gắn với đối tượng)</td></tr><tr><td>volatile</td><td>ghi</td><td>lần đọc sau của cùng biến</td></tr><tr><td>Thread.start</td><td>người gọi</td><td>các lệnh của luồng mới</td></tr><tr><td>join</td><td>các lệnh của luồng</td><td>luồng trở về từ join</td></tr></tbody></table>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao ghép chuỗi các cạnh này được?</em> Happens-before có tính bắc cầu: A → B và B → C thì A → C. Nhờ vậy một lệnh ghi thường được “đi nhờ” (piggybacking) theo lần ghi volatile hay lần mở khoá phía sau.</p>
<p><strong>Lỗi hay gặp:</strong> “Thêm Thread.sleep cho luồng kia kịp thấy”. sleep không tạo cạnh happens-before nào. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">bài 8.2</a>.</p>
<h4>Câu 3. Trường final bảo đảm gì, và khi nào mất bảo đảm đó?</h4>
<p><strong>Trả lời mẫu:</strong> Khi constructor chạy xong bình thường, luồng nào thấy được tham chiếu cũng thấy đúng giá trị các trường final (JLS §17.5), kể cả không khoá. Mất bảo đảm nếu <code>this</code> bị “lọt ra ngoài” khi đang dựng, ví dụ đăng ký listener (bộ lắng nghe) ngay trong constructor.</p>
<pre><code class="language-java">class PriceListener {
    private final int vat;
    PriceListener(EventBus bus) {
        bus.register(this);   // SAI: luồng khác có thể gọi ta ngay lúc này
        this.vat = 10;        // ...và đọc vat trước khi dòng này chạy
    }
}</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>final có bảo đảm luôn cả chuyện tham chiếu được nhìn thấy không?</em> Không. Luồng khác vẫn có thể thấy <code>null</code> hay đối tượng cũ. final bảo vệ phần ruột <em>khi đã thấy đối tượng</em>; còn muốn tham chiếu mới tới nơi thì cần volatile, khoá hoặc collection đồng thời.</p>
<p><strong>Lỗi hay gặp:</strong> “final thì danh sách bên trong không đổi được”. Chỉ tham chiếu bị cố định; muốn cố định nội dung dùng <code>List.copyOf</code>. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">bài 8.2</a>.</p>
<h4>Câu 4. Bạn put một đối tượng vào ConcurrentHashMap, rồi sửa một trường của nó. Người đọc có thấy thay đổi không?</h4>
<p><strong>Trả lời mẫu:</strong> Không được bảo đảm. Map chỉ hứa nhìn thấy những gì làm trước <code>put</code>. Sửa đối tượng sau đó không tạo cạnh mới nào. Hãy thay giá trị bằng một đối tượng bất biến mới, ví dụ qua <code>compute</code>.</p>
<p>Lời hứa nằm ngay trong chú thích lớp của <code>ConcurrentHashMap.java</code> (JDK 21):</p>
<pre><code class="language-text"> * (More formally, an update operation for a given key bears a
 * &lt;em&gt;happens-before&lt;/em&gt; relation with any (non-null) retrieval for
 * that key reporting the updated value.)</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao cụm “trả về giá trị đã cập nhật” lại quan trọng?</em> Cạnh chỉ tồn tại giữa một lần cập nhật cụ thể và lần đọc thật sự trả về nó. Nó không nói khi nào người đọc chạy, và không bao gồm việc bạn sửa đối tượng về sau.</p>
<p><strong>Lỗi hay gặp:</strong> “Map đồng thời nên mọi thứ bên trong đều an toàn”. Map bảo vệ cái bảng của nó, không bảo vệ giá trị của bạn. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">bài 3.4</a>.</p>
<h4>Câu 5. <code>volatile int[] plain</code>: phần tử có volatile không? <code>plain[0]++</code> có an toàn không?</h4>
<p><strong>Trả lời mẫu:</strong> Chỉ tham chiếu tới mảng là volatile. Còn <code>++</code> là đọc, cộng, ghi: ba bước. Dùng <code>AtomicIntegerArray</code>, <code>VarHandle</code> hoặc khoá.</p>
<pre><code class="language-java">static volatile int[] plain = new int[1];
static final AtomicIntegerArray atomic = new AtomicIntegerArray(1);
// hai luồng, mỗi luồng một triệu lần
plain[0]++;
atomic.incrementAndGet(0);</code></pre>
<div class="out">volatile int[]     : 1596915
AtomicIntegerArray : 2000000</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Nếu chỉ có một luồng ghi thì còn cần AtomicIntegerArray không?</em> Hết mất cập nhật, nhưng người đọc vẫn cần bảo đảm nhìn thấy cho từng phần tử; mảng atomic cho ngữ nghĩa volatile theo từng phần tử.</p>
<p><strong>Lỗi hay gặp:</strong> Lẫn lộn “nhìn thấy” với “nguyên tử”. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-5-atomic-cas">bài 8.5</a>.</p>
<h3>B. Cấu hình và định cỡ thread pool (câu 6–10)</h3>
<p>Pool giống quầy giao dịch: một số nhân viên (luồng) và một hàng ghế chờ (hàng đợi). Trước khi chọn con số, hãy hỏi nhân viên đang phải đợi cái gì.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Luồng nhận request</span><span class="lz-v">Spring Boot với Tomcat: server.tomcat.threads.max, mặc định 200</span></div><div class="lz-layer"><span class="lz-k">Executor của bạn</span><span class="lz-v">Hàng đợi có giới hạn và chính sách từ chối</span></div><div class="lz-layer"><span class="lz-k">Pool kết nối</span><span class="lz-v">HikariCP maximumPoolSize, mặc định 10</span></div><div class="lz-layer"><span class="lz-k">Cơ sở dữ liệu</span><span class="lz-v">Giới hạn thật thường nằm ở đây</span></div></div>
<h4>Câu 6. Một endpoint nhận 200 request mỗi giây, mỗi cái mất khoảng 150 ms, chủ yếu chờ API đối tác. Cần bao nhiêu luồng?</h4>
<p><strong>Trả lời mẫu:</strong> Bắt đầu bằng định luật Little, L = λ × W: 200 × 0,15 = trung bình 30 request đang xử lý cùng lúc. Vậy khoảng 30 luồng bận là mức sàn, cộng thêm khoảng dư cho đỉnh tải, rồi đo tải. Các con số này là giả định của đề, không phải số đo.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Sao không bấm công thức số lõi × (1 + thời gian chờ / thời gian tính) là xong?</em> Công thức đó ước lượng bao nhiêu luồng để CPU không rảnh. Nó không biết gì về hạn mức của đối tác, pool kết nối hay bộ nhớ. Hãy lấy giới hạn nhỏ nhất trong tất cả.</p>
<p><strong>Lỗi hay gặp:</strong> Đọc “số lõi + 1” cho việc I/O-bound (chủ yếu chờ); quy tắc đó dành cho việc CPU-bound (chủ yếu tính). Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>.</p>
<h4>Câu 7. Dịch vụ có 200 luồng nhưng chỉ 10 kết nối database. Thêm luồng có giúp không?</h4>
<p><strong>Trả lời mẫu:</strong> Không, với request phụ thuộc database. Thông lượng bị chặn ở số kết nối; luồng dư chỉ đứng xếp hàng ở cửa khác. Đo thử:</p>
<pre><code class="language-java">Semaphore db = new Semaphore(10);                 // 10 kết nối database
ExecutorService pool = Executors.newFixedThreadPool(threads);   // 5, 10, 50, 200
// mỗi request trong 400 request:
db.acquire();
try { Thread.sleep(20); }                         // một câu truy vấn 20 ms
finally { db.release(); }</code></pre>
<div class="out">threads=  5  400 requests in 2202 ms
threads= 10  400 requests in 1090 ms
threads= 50  400 requests in 1087 ms
threads=200  400 requests in 1136 ms</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao 5 → 10 có ích mà 10 → 200 thì không?</em> Với 5 luồng, kết nối còn bị bỏ rảnh. Từ 10 luồng trở đi kết nối nào cũng bận, nên nút thắt đã chuyển sang database.</p>
<p><strong>Lỗi hay gặp:</strong> Chữa lỗi “hết hạn chờ kết nối” bằng cách tăng cả hai pool mà không hỏi vì sao truy vấn giữ kết nối lâu thế. Xem <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">định cỡ pool HikariCP (16.1)</a>.</p>
<h4>Câu 8. Hàng đợi đầy. Dịch vụ web nên chọn chính sách từ chối nào?</h4>
<p><strong>Trả lời mẫu:</strong> Tuỳ ai có thể chậm lại. Thường dùng: <code>AbortPolicy</code>, bắt <code>RejectedExecutionException</code>, trả HTTP 429 hoặc 503 thật nhanh. <code>CallerRunsPolicy</code> tạo backpressure (đẩy áp lực ngược về người gửi) rất hợp cho job chạy lô, nhưng trong luồng request thì request đó chậm hẳn, còn nếu người gửi là một luồng event loop duy nhất thì ai cũng đứng.</p>
<table><thead><tr><th>Hàng đợi</th><th>Khi quá tải</th><th>Hợp với</th></tr></thead><tbody><tr><td>ArrayBlockingQueue(n)</td><td>đủ core, rồi hàng đợi đầy, rồi tạo thêm tới max, rồi từ chối</td><td>việc đến từ request</td></tr><tr><td>SynchronousQueue</td><td>đủ core, rồi (không có ghế chờ) tạo thêm tới max, rồi từ chối</td><td>giao tận tay, phải đặt max hợp lý</td></tr><tr><td>LinkedBlockingQueue()</td><td>đủ core, rồi hàng đợi phình không giới hạn; <code>maximumPoolSize</code> không bao giờ có tác dụng</td><td>chỉ khi người gửi đã bị giới hạn sẵn</td></tr></tbody></table>
<p>Thứ tự <code>ThreadPoolExecutor</code> xử lý mỗi việc mới là: <strong>core → hàng đợi → max → từ chối</strong>. Luồng vượt core chỉ được tạo khi hàng đợi không nhận việc, mà hàng đợi không giới hạn thì luôn nhận. Vì vậy “core 10, max 100” đi với <code>new LinkedBlockingQueue&lt;&gt;()</code> vẫn chỉ có 10 luồng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “hàng đợi không giới hạn thì không bao giờ từ chối, nên an toàn hơn”.</strong> Nó đổi một lỗi rõ ràng, trả nhanh lấy độ trễ phình dần rồi OutOfMemoryError. Kẻ xấu gửi được nhiều request chậm là có thể làm sập dịch vụ (denial of service — tấn công từ chối dịch vụ). Luôn giới hạn hàng đợi, giới hạn tốc độ ở cửa vào và đếm số lần từ chối.</p></div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao từ chối sớm lại tử tế hơn xếp hàng?</em> Request đợi lâu hơn hạn chờ của client thì xử lý xong chẳng còn ai nhận, mà vẫn tốn một luồng.</p>
<p><strong>Lỗi hay gặp:</strong> Dùng <code>DiscardPolicy</code> mà không ghi log: việc biến mất trong im lặng. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">bài 9.1</a>.</p>
<h4>Câu 9. Bạn giám sát những gì trên một thread pool?</h4>
<p><strong>Trả lời mẫu:</strong> Số luồng đang bận, độ dài hàng đợi, cỡ pool lớn nhất từng đạt, số việc hoàn thành và bị từ chối, và quan trọng nhất là <strong>thời gian chờ trong hàng đợi</strong>, đo tách khỏi thời gian chạy.</p>
<pre><code class="language-java">var pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(100));
for (int i = 0; i &lt; 40; i++) {
    long submitted = System.nanoTime();
    pool.execute(() -&gt; {
        long begun = System.nanoTime();
        waits.add((begun - submitted) / 1_000_000);   // thời gian nằm trong hàng đợi
        try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        runs.add((System.nanoTime() - begun) / 1_000_000);
    });
}</code></pre>
<div class="out">active=4 queued=36 largest=4
completed=40
max run  ms = 61
max wait ms = 528</div>
<p><code>ThreadPoolExecutor</code> cho biết số việc hoàn thành (<code>getCompletedTaskCount()</code>, giá trị xấp xỉ) nhưng <strong>không có phương thức nào đếm số việc bị từ chối</strong>, và chương trình trên cũng không đếm. Bạn phải tự làm: tăng một bộ đếm, ví dụ <code>LongAdder</code>, trong <code>RejectedExecutionHandler</code> của mình, rồi vẫn ném <code>RejectedExecutionException</code> để người gửi biết.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Việc chỉ chạy khoảng 50 ms, sao người dùng lại kêu mất hơn nửa giây?</em> Những việc cuối phải đợi chín lượt phía trước. Log chỉ đo phần thân việc sẽ khăng khăng mọi thứ đều nhanh.</p>
<p><strong>Lỗi hay gặp:</strong> Chỉ nhìn CPU. Pool I/O nghẽn cứng vẫn có thể để CPU thấp. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>.</p>
<h4>Câu 10. Bạn chạy trong Docker. <code>docker stop</code> thì các việc đang xếp hàng ra sao, tắt thế nào cho đúng?</h4>
<p><strong>Trả lời mẫu:</strong> Docker gửi SIGTERM, hết thời gian ân hạn (mặc định 10 giây) thì SIGKILL. Trong shutdown hook (đoạn mã chạy khi JVM sắp tắt) hoặc vòng đời của Spring: <code>shutdown()</code>, <code>awaitTermination</code> với hạn ngắn hơn thời gian ân hạn, rồi <code>shutdownNow()</code>. Việc nào bắt buộc không được mất thì phải nằm ở nơi lưu bền, không phải hàng đợi trong RAM.</p>
<pre><code class="language-java">pool.shutdown();                                  // bước 1: ngừng nhận việc
boolean finished = pool.awaitTermination(500, TimeUnit.MILLISECONDS);
if (!finished) {
    List&lt;Runnable&gt; never = pool.shutdownNow();    // bước 2: ngắt luồng, vét hàng đợi
}</code></pre>
<p>Hai luồng, năm việc, mỗi việc 2 giây:</p>
<div class="out">finished in time = false
job 1 interrupted
job 2 interrupted
never started = 3</div>
<p>Trong <code>ThreadPoolExecutor.java</code>, ba bước chính của <code>shutdownNow()</code> là (trước đó còn gọi <code>checkShutdownAccess()</code>, sau đó gọi <code>tryTerminate()</code>):</p>
<pre><code class="language-java">advanceRunState(STOP);
interruptWorkers();
tasks = drainQueue();</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao có việc phớt lờ được shutdownNow()?</em> Interrupt (ngắt) chỉ là lời đề nghị. Vòng lặp không kiểm cờ, hay mã nuốt <code>InterruptedException</code>, sẽ chạy tiếp tới khi tiến trình bị giết.</p>
<p><strong>Lỗi hay gặp:</strong> Gọi <code>System.exit</code> từ luồng thợ, hoặc tưởng các việc được trả về đã chạy rồi. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">bài 9.1</a>.</p>
<p>So với Node.js bạn quen: một event loop (vòng lặp sự kiện) không đứng chờ I/O nên hiếm khi phải định cỡ gì; Java kiểu cổ điển thì mỗi lời gọi chặn giữ một luồng, nên cỡ pool chính là giới hạn đồng thời. Thói quen Express “cứ await” đổi thành câu hỏi “ai đang giữ luồng trong lúc chờ?”.</p>
<h3>C. CompletableFuture trong hệ thống thật (câu 11–14)</h3>
<p>Hãy nghĩ tới đặt đồ ăn qua ứng dụng. Bạn thôi chờ trên màn hình không có nghĩa bếp đã ngừng nấu. Phần lớn bất ngờ khi dùng future ở production đến từ khoảng cách này.</p>
<h4>Câu 11. Bạn đã thêm <code>orTimeout(100, ms)</code>. Quá tải đã được giải quyết chưa?</h4>
<p><strong>Trả lời mẫu:</strong> Chỉ cho người đang chờ. Công việc vẫn chạy và vẫn giữ luồng của pool. Phải đặt hạn chờ ngay ở lời gọi I/O (HTTP client, truy vấn JDBC) nữa.</p>
<pre><code class="language-java">var pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(1);
var slow = CompletableFuture.supplyAsync(() -&gt; { sleep(600); return "late"; }, pool)
        .orTimeout(100, TimeUnit.MILLISECONDS);
// slow.join() ném lỗi; sau đó gửi thêm một việc tức thì vào cùng pool</code></pre>
<div class="out">caller got TimeoutException
pool active after timeout = 1
next request waited ~493 ms</div>
<p>Đọc dòng cuối là ≈ 600 − 100: việc chậm ngủ 600 ms, người gọi bỏ cuộc ở khoảng 100 ms, nên việc kế tiếp phải chờ phần còn lại, khoảng 500 ms. Con số chính xác xê dịch chút ít giữa các lần chạy.</p>
<p>Mã nguồn (<code>CompletableFuture.java</code>, lớp trong <code>Timeout</code>) cho thấy lý do: đồng hồ hẹn giờ chỉ hoàn tất cái future.</p>
<pre><code class="language-java">public void run() {
    if (f != null &amp;&amp; !f.isDone())
        f.completeExceptionally(new TimeoutException());
}</code></pre>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao client gửi lại (retry) làm tình hình tệ hơn?</em> Việc bị bỏ rơi vẫn chiếm luồng trong khi lần gửi lại thêm việc mới. Giới hạn số lần thử, chờ giãn dần, và cấp cho mỗi request một ngân sách thời gian tổng.</p>
<p><strong>Lỗi hay gặp:</strong> “orTimeout huỷ tác vụ”. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>.</p>
<p><strong>Đào sâu:</strong> <em><code>cancel(true)</code> trên <code>CompletableFuture</code> có dừng được việc không?</em> Không. Nó chỉ hoàn tất future bằng <code>CancellationException</code>; tham số <code>mayInterruptIfRunning</code> bị bỏ qua, không luồng nào bị ngắt. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>.</p>
<h4>Câu 12. Bạn gọi giá và tồn kho song song bằng <code>allOf</code>. Tồn kho lỗi ngay. Người dùng nhận gì, lúc nào?</h4>
<p><strong>Trả lời mẫu:</strong> <code>allOf</code> đợi đủ mọi nhánh rồi mới báo lỗi. Nếu trang vẫn dùng được khi thiếu tồn kho, hãy cho nhánh đó giá trị dự phòng riêng trước khi ghép.</p>
<pre><code class="language-java">var safeStock = stock.exceptionally(ex -&gt; "stock=unknown");
System.out.println(price.thenCombine(safeStock, (p, s) -&gt; p + ", " + s).join());</code></pre>
<div class="out">allOf failed: stock down, waited for slow branch = true
price=100, stock=unknown</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Toả ra</span><span class="lz-t">Hai lời gọi</span><span class="lz-d">giá (chậm), tồn kho (lỗi)</span></div><div class="lz-step"><span class="lz-k">Từng nhánh</span><span class="lz-t">Hạn chờ và dự phòng</span><span class="lz-d">Chỉ cho dữ liệu không bắt buộc.</span></div><div class="lz-step"><span class="lz-k">Gộp</span><span class="lz-t">thenCombine</span><span class="lz-d">Dữ liệu bắt buộc lỗi thì request vẫn phải lỗi.</span></div></div>
<p><strong>Đào sâu — vì sao:</strong> <em>Sao không gắn exceptionally cho mọi nhánh?</em> Vì bịa ra giá hay kết quả thanh toán là che mất lỗi thật. Dự phòng là quyết định nghiệp vụ.</p>
<p><strong>Lỗi hay gặp:</strong> Tưởng nó “hỏng là trả ngay” giống <code>Promise.all</code> của Node.js. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>.</p>
<h4>Câu 13. Chuyển việc sang <code>runAsync</code> xong, mã request biến mất khỏi log. Vì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Mã nằm trong <code>ThreadLocal</code> (ngăn kéo riêng của một luồng); tác vụ lại chạy ở luồng khác. Hãy chụp giá trị lúc nộp việc, đặt vào luồng thợ, rồi trả lại như cũ.</p>
<pre><code class="language-java">static Executor carrying(Executor target) {
    return task -&gt; {
        String id = REQUEST_ID.get();                 // đọc ở luồng đang gọi execute
        target.execute(() -&gt; {
            String old = REQUEST_ID.get();
            REQUEST_ID.set(id);
            try { task.run(); }
            finally {
                if (old == null) REQUEST_ID.remove(); else REQUEST_ID.set(old);
            }
        });
    };
}</code></pre>
<div class="out">plain pool:    null
carrying pool: req-42
after task:    null</div>
<div class="callout warn"><p>Mã request được đọc bởi đúng luồng gọi <code>execute</code>. Nộp trực tiếp như <code>runAsync</code> ở trên thì đó là luồng của bạn. Còn với <code>thenApplyAsync(fn, carrying(pool))</code>, <code>execute</code> có thể do luồng vừa hoàn tất bước trước gọi, nên ngữ cảnh bị mất hoặc là của request khác. Khi đó hãy chụp giá trị vào biến cục bộ ngay lúc dựng chuỗi. Log thật thường để mã request trong MDC (Mapped Diagnostic Context — ngữ cảnh chẩn đoán đi kèm log), thứ này cũng gắn theo luồng nên phải cẩn thận y như vậy.</p></div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao khối finally là chuyện bảo mật?</em> Luồng trong pool được dùng lại. Danh tính người dùng còn sót có thể bị request kế tiếp, của người khác, đọc phải.</p>
<p><strong>Lỗi hay gặp:</strong> Dùng <code>InheritableThreadLocal</code>: nó chép lúc tạo luồng, không phải mỗi lần nộp việc. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>.</p>
<h4>Câu 14. Đối tác thanh toán chậm, giờ cả trang danh sách sản phẩm cũng chậm. Vì sao, sửa gì?</h4>
<p><strong>Trả lời mẫu:</strong> Cả hai dùng chung một pool nên việc chậm chiếm hết luồng. Hãy cho mỗi phụ thuộc một pool có giới hạn riêng (hoặc một semaphore). Mẫu này gọi là bulkhead (vách ngăn), như các khoang kín nước của con tàu.</p>
<pre><code class="language-java">for (int i = 0; i &lt; 4; i++) CompletableFuture.runAsync(() -&gt; sleep(500), payment);  // đối tác chậm
long start = System.nanoTime();
CompletableFuture.runAsync(() -&gt; sleep(10), catalog).get();                          // lời gọi khoẻ mạnh</code></pre>
<div class="out">one shared pool:     fast call took 515 ms
pool per dependency: fast call took 11 ms</div>
<div class="callout warn"><p>Demo này rút gọn: <code>newFixedThreadPool</code> có hàng đợi <strong>không giới hạn</strong>, đúng cái bẫy ở câu 8. Nó chỉ minh hoạ sự cách ly. Làm thật thì mỗi phụ thuộc dùng một <code>ThreadPoolExecutor</code> với <code>ArrayBlockingQueue</code> và quyết định rõ khi bị từ chối thì làm gì.</p></div>
<p><strong>Đào sâu — vì sao:</strong> <em>Bulkhead phải trả giá gì?</em> Thêm pool phải định cỡ và giám sát, và luồng rảnh của pool này không giúp được pool kia. Lỗi kéo dài thì thêm circuit breaker (cầu dao: tạm ngừng gọi đối tác đang hỏng).</p>
<p><strong>Lỗi hay gặp:</strong> Chạy lời gọi chặn trên common pool bằng các hàm <code>Async</code> không truyền executor. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>.</p>
<h3>D. Chọn GC và đọc log (câu 15–18)</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">bộ nhớ JVM và GC (2.6)</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>: heap chia thế hệ trẻ và già vì đa số đối tượng chết sớm — giống dọn bàn học hằng ngày và tổng vệ sinh cuối tháng.</p></div>
<h4>Câu 15. Chọn giữa Serial, Parallel, G1 và ZGC thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> Bắt đầu từ mục tiêu và cỡ máy. Job chạy lô, cần thông lượng: Parallel. Dịch vụ thông thường: G1, mặc định hay gặp. Yêu cầu thời gian dừng gắt và còn dư CPU, bộ nhớ: ZGC (trên JDK 21 dùng <code>-XX:+UseZGC -XX:+ZGenerational</code>). Container rất nhỏ: có thể bạn đang chạy Serial mà không biết. Hãy kiểm, đừng đoán:</p>
<pre><code class="language-bash">java -XX:ActiveProcessorCount=1 -Xlog:gc -version
java -XX:ActiveProcessorCount=2 -Xlog:gc -version</code></pre>
<div class="out">[0.005s][info][gc] Using Serial</div>
<div class="out">[0.006s][info][gc] Using G1</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao cùng một tệp jar mà trên laptop và trên VPS chạy khác nhau?</em> JVM chọn bộ thu gom và trần heap theo số CPU, bộ nhớ nó phát hiện được, kể cả giới hạn của container. JDK 27 đưa G1 thành mặc định ở mọi môi trường (JEP 523).</p>
<p><strong>Lỗi hay gặp:</strong> “ZGC mới hơn nên lúc nào cũng nhanh hơn”. Dừng ngắn được trả bằng CPU và bộ nhớ dư. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>.</p>
<h4>Câu 16. Đọc log này. Bạn nói được gì, chưa nói được gì?</h4>
<p><strong>Trả lời mẫu:</strong> Mỗi dòng gồm: số thứ tự lần thu gom, loại, nguyên nhân, heap trước → sau (cỡ heap hiện tại), thời gian dừng. Tốc độ cấp phát = lượng tăng từ một số “sau” tới số “trước” kế tiếp, chia cho thời gian trôi qua. Ở đây số “sau” bò từ 6M lên 9M: chương trình cố ý giữ lại vài mảng. Chín lần thu gom trong một lần chạy ngắn chưa chứng minh được rò rỉ.</p>
<pre><code class="language-java">var keep = new ArrayList&lt;byte[]&gt;();
for (int i = 0; i &lt; 3_000; i++) {
    byte[] temp = new byte[100 * 1024];       // chết ngay
    if (i % 100 == 0) keep.add(temp);         // một ít sống sót
}</code></pre>
<div class="out">[0.005s][info][gc] Using G1
[0.285s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M-&gt;6M(64M) 5.008ms
[0.301s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 34M-&gt;7M(64M) 3.203ms
[0.303s][info][gc] GC(2) Pause Young (Normal) (G1 Evacuation Pause) 41M-&gt;7M(64M) 0.556ms
[0.304s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 44M-&gt;7M(64M) 0.505ms
[0.305s][info][gc] GC(4) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;7M(64M) 0.434ms
[0.306s][info][gc] GC(5) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;8M(64M) 0.453ms
[0.307s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;8M(64M) 0.396ms
[0.308s][info][gc] GC(7) Pause Young (Normal) (G1 Evacuation Pause) 43M-&gt;9M(64M) 0.404ms
[0.309s][info][gc] GC(8) Pause Young (Normal) (G1 Evacuation Pause) 44M-&gt;9M(64M) 0.398ms
kept 30 arrays</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GC(1)</div><div class="lz-nsub">lần thu gom thứ mấy</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pause Young (Normal)</div><div class="lz-nsub">dừng mọi luồng, dọn thế hệ trẻ</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">(G1 Evacuation Pause)</div><div class="lz-nsub">nhãn nguyên nhân: đợt dọn thông thường của G1, thường do vùng Eden đã đầy khi đang cấp phát; cách dọn là chép (evacuate) đối tượng còn sống sang region khác</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">34M-&gt;7M(64M)</div><div class="lz-nsub">trước → sau (cỡ heap)</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">3.203ms</div><div class="lz-nsub">thời gian dừng</div></div></div></div>
<p><strong>Đào sâu — vì sao:</strong> <em>Mẫu hình nào khiến bạn lo?</em> Số “sau” tăng đều suốt nhiều giờ, xuất hiện Full GC, hoặc thu gom dày tới mức ứng dụng hầu như không chạy được.</p>
<p><strong>Lỗi hay gặp:</strong> Nhìn số “trước” rồi gọi đó là lượng bộ nhớ đang dùng. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>.</p>
<p><strong>Đào sâu:</strong> <em>G1 dừng lâu quá, bạn tinh chỉnh thế nào?</em> Đặt mục tiêu thời gian dừng bằng <code>-XX:MaxGCPauseMillis</code> (mặc định 200 ms). Đó chỉ là mục tiêu G1 cố đạt, không phải cam kết. Ghi log GC với cùng mức tải trước và sau, mỗi lần đổi một cờ. Hạ mục tiêu thường khiến mỗi đợt dọn nhỏ hơn nhưng dày hơn. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a>.</p>
<p>Ba thứ cần tìm trong log G1:</p>
<table><thead><tr><th>Trong log</th><th>Nghĩa là gì</th><th>Kiểm gì</th></tr></thead><tbody><tr><td><code>Pause Young (Mixed)</code></td><td>mixed collection: dọn vùng trẻ cùng một số region già nhiều rác; bình thường sau một chu kỳ đánh dấu</td><td>sau đó thế hệ già có giảm không</td></tr><tr><td><code>Pause Full</code></td><td>G1 không giải phóng kịp chỗ (hoặc có người yêu cầu full GC); thường dừng lâu</td><td>nhãn nguyên nhân, lượng dữ liệu sống, tốc độ cấp phát, cỡ heap</td></tr><tr><td><code>G1 Humongous Allocation</code></td><td>đối tượng từ nửa region trở lên (humongous — khổng lồ) được cấp region riêng</td><td>mảng, buffer lớn; chia nhỏ để đọc</td></tr></tbody></table>
<h4>Câu 17. Container bị giết (mã 137) mà log không có OutOfMemoryError. Heap vẫn ổn. Sao vậy?</h4>
<p><strong>Trả lời mẫu:</strong> Nhân hệ điều hành tính cả tiến trình: heap cộng Metaspace, ngăn xếp của luồng, mã JIT, cấu trúc của GC và direct buffer (bộ nhớ ngoài heap). Hãy chừa chỗ trên mức <code>-Xmx</code>. Native Memory Tracking (NMT — theo dõi bộ nhớ gốc) cho thấy từng phần.</p>
<pre><code class="language-java">for (int i = 0; i &lt; 100; i++) keep.add(ByteBuffer.allocateDirect(1024 * 1024));</code></pre>
<pre><code class="language-bash">java -Xmx64m -XX:MaxDirectMemorySize=128m -XX:+UnlockDiagnosticVMOptions -XX:NativeMemoryTracking=summary -XX:+PrintNMTStatistics 10-offheap.java</code></pre>
<div class="out">direct buffers held = 100 MB
heap used &lt; 30 MB = true
…
Total: reserved=1702062989, committed=313813901
…
-                 Java Heap (reserved=75497472, committed=67108864)
…
-                    Thread (reserved=38030120, committed=38030120)
…
-                     Other (reserved=104857600, committed=104857600)
                            (malloc=104857600 #100) (peak=104867840 #102)</div>
<p>100 MB nằm ở mục <code>Other</code>, không nằm trong heap. Bỏ <code>MaxDirectMemorySize</code> thì chính chương trình này với <code>-Xmx64m</code> bị lỗi, vì ở lần chạy này trần direct bằng đúng heap tối đa:</p>
<div class="out">Exception in thread "main" java.lang.OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (allocated: 66068480, limit: 67108864)</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao đặt -Xmx bằng giới hạn container là dại?</em> Khi đó mọi thứ ngoài heap không còn chỗ. <code>-XX:MaxRAMPercentage</code> (mặc định 25) đặt heap theo phần trăm của container; đo rồi mới tăng.</p>
<p><strong>Lỗi hay gặp:</strong> Nói mã 137 chứng tỏ rò rỉ heap Java. Nó chỉ nói tiến trình nhận SIGKILL. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>.</p>
<h4>Câu 18. Độ trễ p99 (mức mà 99% request nhanh hơn) có gai. Làm sao biết có phải do GC?</h4>
<p><strong>Trả lời mẫu:</strong> Đặt mốc giờ của gai cạnh mốc giờ các lần dừng. Ghi cả safepoint: đó là lúc mọi luồng ứng dụng bị dừng để JVM làm việc, và không phải lần nào cũng là GC.</p>
<pre><code class="language-bash">java -Xlog:safepoint 09-gclog.java</code></pre>
<div class="out">[0.282s][info][safepoint] Safepoint "G1CollectForAllocation", Time since last: 19779500 ns, Reaching safepoint: 2042 ns, Cleanup: 85583 ns, At safepoint: 3255750 ns, Leaving safepoint: 4542 ns, Total: 3347917 ns</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Mục “Reaching safepoint” cho biết gì?</em> Mất bao lâu để dừng được mọi luồng. Nếu phần này dài mà “At safepoint” ngắn thì chỉnh bộ thu gom không giúp; hãy tìm thứ làm luồng chậm dừng.</p>
<p><strong>Lỗi hay gặp:</strong> Đổi năm cờ GC một lúc khi chưa xem dòng log nào. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>.</p>
<h3>E. Sự cố production (câu 19–21)</h3>
<h4>Câu 19. “Kể một sự cố production bạn đã xử lý.”</h4>
<p><strong>Trả lời mẫu:</strong> Kể theo dòng thời gian: triệu chứng và ảnh hưởng, bằng chứng đầu tiên, giả thuyết, hành động chặn thiệt hại, nguyên nhân gốc, cách phòng. Nếu chưa gặp thì nói thật, rồi xin kể một ca trong lab hoặc đồ án, nói rõ đó là ca gì.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Triệu chứng</span><span class="lz-d">Ai bị ảnh hưởng, từ lúc nào.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Số đo, log, dump.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cầm máu</span><span class="lz-d">Quay bản cũ, giảm tải, khởi động lại sau khi đã giữ bằng chứng.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nguyên nhân gốc</span><span class="lz-d">Cơ chế, tái hiện được.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Phòng</span><span class="lz-d">Kiểm thử, cảnh báo, hạn chờ.</span></div></div>
<p>Một ví dụ bạn dựng được từ câu 20: “Trong thí nghiệm tải của em, toàn bộ luồng xử lý đơn đứng yên, 12 việc xếp hàng. Thread dump (ảnh chụp mọi luồng) cho thấy cả tám luồng cùng chờ ở một hàm gọi đối tác không có hạn chờ. Em sẽ thêm hạn chờ, giới hạn hàng đợi và cảnh báo theo thời gian chờ.” Chỉ kể sau khi bạn đã tự chạy thật. Chỉ nói “em đã thêm” với thay đổi bạn tự làm và chạy lại; chương trình demo không có cả ba thứ đó.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Làm lại thì bạn làm khác gì?</em> Nêu một lỗ hổng cụ thể: thiếu cảnh báo, thiếu hạn chờ, chưa từng tập quay bản cũ.</p>
<p><strong>Lỗi hay gặp:</strong> Đổ lỗi cho đồng nghiệp, hoặc câu chuyện không có bước bằng chứng. Xem <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">câu chuyện STAR (2.2)</a>.</p>
<h4>Câu 20. Dịch vụ không trả lời nữa mà CPU thấp. Năm phút đầu làm gì?</h4>
<p><strong>Trả lời mẫu:</strong> Giữ bằng chứng trước khi khởi động lại: trước hết là vài thread dump cách nhau vài giây và log GC, rồi bản ghi JFR nếu đang bật, histogram lớp để sau cùng. Rồi gom luồng theo trạng thái và khung trên cùng.</p>
<pre><code class="language-bash">jcmd &lt;pid&gt; Thread.print &gt; dump-1.txt
jcmd &lt;pid&gt; Thread.dump_to_file -format=json vthreads.json
jcmd &lt;pid&gt; GC.class_histogram &gt; histo.txt</code></pre>
<div class="callout warn"><p>Mặc định <code>GC.class_histogram</code> chạy một lần <strong>full GC</strong> trước: ứng dụng bị dừng và trạng thái heap bị thay đổi. Hãy lấy thread dump và chép log GC trước, rồi mới chạy histogram.</p></div>
<pre><code class="language-java">var neverReturns = new CountDownLatch(1);               // một phụ thuộc bị treo
// 8 luồng tên order-worker, 20 việc gọi đối tác
Map&lt;String, Long&gt; groups = Thread.getAllStackTraces().entrySet().stream()
        .filter(e -&gt; e.getKey().getName().startsWith("order-"))
        .collect(Collectors.groupingBy(e -&gt; e.getKey().getState() + " at " + firstOwnFrame(e.getValue()),
                TreeMap::new, Collectors.counting()));</code></pre>
<div class="out">8 threads WAITING at Stuck.callPartner
queued = 12</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Không có dòng “Found one Java-level deadlock”. Vậy không phải lỗi đồng thời à?</em> Vẫn có thể. Pool bị chết đói và chờ một phản hồi không bao giờ tới không phải vòng tròn khoá, nên bộ dò deadlock không có gì để báo.</p>
<p><strong>Lỗi hay gặp:</strong> Khởi động lại trước, điều tra sau, khi bằng chứng đã mất. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">bài 12.3</a>.</p>
<h4>Câu 21. Cứ sau mỗi lần deploy là độ trễ cao một lúc rồi mới ổn. Vì sao?</h4>
<p><strong>Trả lời mẫu:</strong> Do warm-up (khởi động nóng): lớp mới nạp, cache và pool còn trống, trình biên dịch JIT chưa tối ưu mã hay chạy. Cho chạy tải mồi giống thật trước khi báo sẵn sàng, và triển khai dần từng phần.</p>
<pre><code class="language-java">for (int batch = 1; batch &lt;= 8; batch++) {
    long start = System.nanoTime();
    for (int r = 0; r &lt; 200; r++) sink += work(1_000);   // lượt nào cũng đúng một khối việc
    System.out.printf("batch %d: %5.1f ms%n", batch, (System.nanoTime() - start) / 1e6);
}</code></pre>
<div class="out">batch 1:   7.3 ms
batch 2:   3.5 ms
batch 3:   1.8 ms
batch 4:   1.4 ms
batch 5:   1.5 ms
batch 6:   1.6 ms
batch 7:   2.7 ms
batch 8:   1.4 ms</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Vòng lặp này có phải benchmark (phép đo hiệu năng) đúng chuẩn không?</em> Không. Nó chỉ minh hoạ xu hướng và dao động giữa các lần chạy. Muốn so sánh phải dùng JMH (không chạy ở đây).</p>
<p><strong>Lỗi hay gặp:</strong> Chậm lúc đầu là đổ cho GC. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">bài 1.5</a>.</p>
<h3>F. Nâng cấp Java (câu 22–23)</h3>
<h4>Câu 22. Bạn đưa dịch vụ Java 8 lên 21 thế nào để còn đường lui?</h4>
<p><strong>Trả lời mẫu:</strong> Cập nhật công cụ build và thư viện khi còn ở 8; quét bằng <code>jdeps</code> và <code>jdeprscan</code>; chạy kiểm thử trên 21 trong khi vẫn biên dịch cho đích cũ; đổi runtime (môi trường chạy) cho một phần nhỏ lưu lượng; sau cùng mới nâng đích biên dịch. Còn đường lui chừng nào bản build vẫn chạy được trên 8.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thư viện</span><span class="lz-d">Vẫn ở Java 8.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Quét và test trên 21</span><span class="lz-d">jdeps, jdeprscan, CI</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đổi runtime</span><span class="lz-d">Canary: vài bản trước; so GC và độ trễ.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nâng đích</span><span class="lz-d">Bắt đầu dùng cú pháp mới.</span></div></div>
<p>Tệp class chạy được trên Java nào được ghi ngay trong phần đầu tệp. Biên dịch với <code>--release</code> rồi kiểm:</p>
<pre><code class="language-bash">javac --release 17 -d build 15-volatile-array.java
javap -v build/VolatileArray.class | grep -E "major|minor"</code></pre>
<div class="out">  minor version: 0
  major version: 61</div>
<p>Số major cho biết đích biên dịch: <strong>52 = Java 8, 61 = Java 17, 65 = Java 21</strong>. Lần chạy trên nhắm 17 chỉ để chỉ cách đọc. Muốn còn đường lui về 8 thì artifact (tệp build ra, kể cả thư viện đi kèm) phải chạy được trên 8: lớp của bạn ở 52, build bằng <code>--release 8</code>. Lớp phiên bản 61 hoặc 65 nạp trên Java 8 sẽ ném <code>UnsupportedClassVersionError</code>.</p>
<p>Đường từ 8 lên 21 còn đổi hai mặc định. Từ JDK 18 (JEP 400), charset (bảng mã) mặc định là UTF-8, nên mã đọc/ghi tệp mà không chỉ rõ charset có thể làm hỏng chữ tiếng Việt trong tệp tạo bằng bảng mã cũ của hệ điều hành: luôn truyền đúng charset tệp đang dùng. Từ JDK 9, bộ thu gom mặc định trên máy hạng server đổi từ Parallel sang G1, nên phải so lại thông lượng, thời gian dừng và bộ nhớ. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>.</p>
<p><strong>Đào sâu — vì sao:</strong> <em>Vì sao cập nhật thư viện là chuyện bảo mật chứ không chỉ chuyện nâng cấp?</em> Log4Shell (CVE-2021-44228, 12/2021) cho phép một chuỗi được ghi log kích hoạt tra cứu từ xa và chạy mã của kẻ tấn công. Đội nâng được thư viện nhanh thì ứng cứu được nhanh.</p>
<p><strong>Lỗi hay gặp:</strong> Nhảy một phát không canary; quên rằng các module Java EE bị gỡ khỏi JDK từ 11 và phần nội bộ bị đóng gói mạnh từ 16–17. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>.</p>
<h4>Câu 23. Lên 21 rồi, bạn có bật virtual thread (luồng ảo) không?</h4>
<p><strong>Trả lời mẫu:</strong> Không bật mù. Nó có ích khi rất nhiều việc chủ yếu ngồi chờ. Trước hết kiểm pinning (luồng ảo bị ghim vào carrier — luồng hệ điều hành đang cõng nó — nên không nhường chỗ được), giới hạn ở phía sau và cache ThreadLocal nặng. Trên JDK 21, chặn bên trong <code>synchronized</code> là bị ghim.</p>
<pre><code class="language-java">// 20 luồng ảo, mỗi luồng một khoá RIÊNG nên không tranh nhau
if (useSync) synchronized (monitor) { sleep(); }          // ngủ 50 ms
else { lock.lock(); try { sleep(); } finally { lock.unlock(); } }</code></pre>
<p>Chạy với chỉ 2 carrier:</p>
<pre><code class="language-bash">java -Djdk.virtualThreadScheduler.parallelism=2 13-pinning.java</code></pre>
<div class="out">synchronized:  585 ms
ReentrantLock: 55 ms</div>
<p>Trên JDK 21, thêm <code>-Djdk.tracePinnedThreads=short</code> để tìm ra dòng gây ghim:</p>
<div class="out">VirtualThread[#30]/runnable@ForkJoinPool-1-worker-2 reason:MONITOR
    Pinning.lambda$run$0(13-pinning.java:15) &lt;== monitors:1</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Lên 24 trở đi thì hết vấn đề chưa?</em> JEP 491 bỏ việc ghim do <code>synchronized</code>. Các kiểu ghim khác, như khung mã native, và giới hạn của database vẫn còn.</p>
<p><strong>Lỗi hay gặp:</strong> Nhét luồng ảo vào pool cố định. Hãy tạo mỗi việc một luồng, và giới hạn tài nguyên khan hiếm bằng semaphore. Xem <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">virtual thread trong Spring Boot (16.2)</a>.</p>
<p>Cơ chế gắn, tháo và carrier xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>.</p>
<h3>G. Câu hỏi mở về đánh đổi (câu 24–25)</h3>
<h4>Câu 24. Cache đang nằm trong tiến trình. Dịch vụ sắp chạy 3 bản. Giữ tại chỗ hay chuyển sang Redis?</h4>
<p><strong>Trả lời mẫu:</strong> Hỏi trước: dữ liệu cũ tới mức nào còn chấp nhận được. Tại chỗ: không qua mạng, đơn giản, nhưng ba bản mỗi nơi một khác. Dùng chung: một góc nhìn, còn nguyên khi ứng dụng khởi động lại, nhưng thêm lời gọi mạng, đóng gói dữ liệu và thêm một thứ có thể hỏng. Dữ liệu tra cứu với TTL (thời gian sống) ngắn có thể để tại chỗ; phiên đăng nhập hay bộ đếm thường phải dùng chung.</p>
<table><thead><tr><th>Tiêu chí</th><th>Trong tiến trình</th><th>Kho dùng chung</th></tr></thead><tbody><tr><td>Độ trễ</td><td>đọc bộ nhớ</td><td>một vòng mạng</td></tr><tr><td>Nhất quán giữa các bản</td><td>mặc định không có</td><td>một nguồn</td></tr><tr><td>Bộ nhớ và GC</td><td>nằm trong heap của bạn</td><td>ngoài heap của bạn</td></tr><tr><td>Khi hỏng</td><td>mất theo tiến trình</td><td>cần phương án khi không gọi được</td></tr></tbody></table>
<p><strong>Đào sâu — vì sao:</strong> <em>Khi nào bạn đổi câu trả lời?</em> Một bản là đủ và độ trễ là chính thì giữ tại chỗ; cần đúng trên nhiều bản thì dùng chung. Nói được điều gì làm mình đổi ý mới là cái họ chấm.</p>
<p><strong>Lỗi hay gặp:</strong> “Dùng Redis vì công ty lớn dùng”. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">bài 3.4</a>.</p>
<h4>Câu 25. Hàm mua hàng đã <code>synchronized</code>. Chạy hai bản thì còn bán quá số lượng được không?</h4>
<p><strong>Trả lời mẫu:</strong> Được. Monitor thuộc về một đối tượng trong một JVM. Hãy đưa luật về chỗ dữ liệu dùng chung: <code>UPDATE … SET stock = stock - 1 WHERE id = ? AND stock &gt; 0</code> có điều kiện rồi kiểm số dòng bị ảnh hưởng; hoặc cột version, hoặc khoá dòng.</p>
<pre><code class="language-java">synchronized boolean buy(AtomicInteger dbStock, CyclicBarrier bothRead) throws Exception {
    int seen = dbStock.get();                          // SELECT stock
    bothRead.await(2, TimeUnit.SECONDS);               // ép đúng thời điểm xấu
    if (seen &lt;= 0) return false;
    dbStock.set(seen - 1);                             // UPDATE stock = ?
    return true;
}
static boolean buyConditional(AtomicInteger dbStock) {     // UPDATE ... WHERE stock &gt; 0
    return dbStock.getAndUpdate(s -&gt; s &gt; 0 ? s - 1 : s) &gt; 0;
}</code></pre>
<p>Hai đối tượng đóng vai hai bản dịch vụ, <code>AtomicInteger</code> đóng vai dòng dữ liệu. Đây là mô hình, không phải database thật:</p>
<div class="out">synchronized per instance: sold 2 of 1 item
conditional update:        sold 1 of 1 item</div>
<p><strong>Đào sâu — vì sao:</strong> <em>Sao không dùng khoá phân tán?</em> Nó thêm một hệ thống nữa, thêm chuyện khoá hết hạn và các ca hỏng. Nếu một database sở hữu dữ liệu thì điều kiện và ràng buộc của chính nó đơn giản hơn, khó sai hơn.</p>
<p><strong>Lỗi hay gặp:</strong> “Đổi thành static synchronized”. Vẫn chỉ trong một JVM. Xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">bài 8.3</a>.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Pool khai báo trong cấu hình, có tên, hàng đợi giới hạn và bộ đếm từ chối; tên luồng mang tên pool để đọc dump cho dễ.</li><li>Mọi lời gọi ra ngoài có connect timeout (hạn kết nối) và read timeout (hạn đọc); review code trả lại lời gọi thiếu hạn.</li><li>Luôn bật log GC (<code>"-Xlog:gc*:file=gc.log"</code>) và <code>-XX:+HeapDumpOnOutOfMemoryError</code>, ghi vào thư mục được bảo vệ: heap dump chứa cả bí mật và dữ liệu cá nhân.</li><li>Sự cố được viết lại không đổ lỗi cá nhân: dòng thời gian, nguyên nhân, việc cần làm kèm người nhận.</li><li>Nâng JDK là một pull request riêng, không trộn với tính năng.</li></ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Đây là các câu xoáy vào cách bạn trả lời, nằm ngoài 25 câu trên.</p>
<p><strong>[Fresher] “Bạn chưa làm production, sao biết chuyện này?”</strong> “Em viết chương trình nhỏ tái hiện; đây là thứ nó in ra và điều nó chưa chứng minh được.” <em>Vì sao? — sao lại nói điều chưa chứng minh được?</em> Cho thấy bạn hiểu lab nhỏ hơn hệ thống thật nhiều. <strong>Trả lời yếu:</strong> Bịa một sự cố chưa từng xảy ra.</p>
<p><strong>[1–2 năm] “Bạn xem con số nào đầu tiên?”</strong> Con số người dùng cảm thấy được: độ trễ hoặc tỉ lệ lỗi; rồi tới tài nguyên đang đầy. <em>Vì sao? — sao không xem CPU trước?</em> Hệ thống đang chờ có thể hỏng khi CPU thấp, như câu 20. <strong>Trả lời yếu:</strong> Liệt kê mười công cụ không có thứ tự.</p>
<p><strong>[3–4 năm] “Sửa xong thì hết lỗi. Sao biết là nhờ bản sửa?”</strong> Tái hiện trước và sau với cùng mức tải, mỗi lần đổi một thứ. <em>Vì sao? — sao khởi động lại dễ đánh lừa?</em> Nó cũng xoá sạch hàng đợi và bộ nhớ, nên triệu chứng biến mất dù nguyên nhân là gì. <strong>Trả lời yếu:</strong> “Từ đó tới nay chưa thấy bị lại.”</p>
<p><strong>[3–4 năm] “Hãy phản biện chính thiết kế của bạn.”</strong> Chọn giả định yếu nhất và nói tải hay sự cố nào làm nó gãy. <em>Vì sao? — sao họ hỏi vậy?</em> Xem bạn có biết đổi ý khi có bằng chứng không. <strong>Trả lời yếu:</strong> “Thiết kế này không có nhược điểm.”</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>02-dbpool.java</code>. Đổi semaphore từ 10 lên 20 kết nối, đoán bảng mới trước khi chạy.</li><li>Trong <code>05-timeout.java</code> đổi cỡ pool từ 1 lên 2, đoán dòng “next request waited”, rồi chạy.</li><li>Trong <code>11-stuck.java</code> thêm <code>Thread.sleep(60_000)</code> trước khi hết <code>main</code>, chạy, tìm tiến trình bằng <code>jcmd -l</code>, lấy <code>jcmd &lt;pid&gt; Thread.print</code> và tìm tám luồng <code>order-worker</code>. Dừng bằng Ctrl+C.</li><li>Chọn câu 7, 14 và 24, mỗi câu tự ghi âm hai phút và soát đủ bốn nhịp.</li></ol><p><strong>Đạt khi:</strong> với 20 kết nối, 10 luồng và 50 luồng không còn mất thời gian như nhau; dump cho thấy 8 luồng <code>order-worker</code> đang chờ dưới <code>Stuck.callPartner</code>; bản ghi nào cũng nêu một lựa chọn và một cái giá.</p></div>
<p>Tiếp theo: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">bài 13.4</a> (code trực tiếp) và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">bài 13.5</a> (phỏng vấn thử). Mảng 1–2 năm còn yếu thì quay lại <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">bài 13.2</a>.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Happens-before (xảy-ra-trước)</span><span class="v">Bảo đảm kết quả của lệnh này được lệnh kia nhìn thấy.</span></div><div class="kv"><span class="k">Safe publication (công bố an toàn)</span><span class="v">Trao đối tượng cho luồng khác sao cho họ thấy nó đã dựng xong.</span></div><div class="kv"><span class="k">Backpressure (áp lực ngược)</span><span class="v">Bắt người gửi chậm lại khi người nhận đã đầy.</span></div><div class="kv"><span class="k">Bulkhead (vách ngăn)</span><span class="v">Giới hạn tài nguyên riêng cho từng phụ thuộc.</span></div><div class="kv"><span class="k">Safepoint (điểm dừng an toàn)</span><span class="v">Lúc các luồng ứng dụng dừng để JVM làm việc.</span></div><div class="kv"><span class="k">Pinning (ghim)</span><span class="v">Luồng ảo bị chặn mà không rời được carrier.</span></div><div class="kv"><span class="k">Canary (thả chim thử)</span><span class="v">Phát hành cho một phần nhỏ lưu lượng trước.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Một tham chiếu volatile tới đối tượng bất biến công bố được ảnh chụp nhất quán; nhiều trường volatile thì không.</li><li>Định cỡ pool theo tải và giới hạn hẹp nhất phía sau, chặn trên hàng đợi và đo thời gian chờ.</li><li>Future hết hạn không làm công việc dừng; cách ly từng phụ thuộc và cho nhánh không bắt buộc giá trị dự phòng riêng.</li><li>Đọc bằng chứng rồi mới đụng cờ GC, và nhớ bộ nhớ tiến trình lớn hơn heap.</li><li>Gặp sự cố: giữ bằng chứng, cầm máu, rồi mới tìm cơ chế.</li><li>Câu trả lời thiết kế nào cũng cần một lựa chọn, một cái giá và điều kiện làm bạn đổi ý.</li></ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS 21 — Chapter 17: Threads and Locks</span><span class="lc-sub">Bản gốc các luật happens-before và trường final.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — ThreadPoolExecutor</span><span class="lc-sub">Chiến lược hàng đợi, chính sách từ chối và cách tắt.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/gctuning/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">HotSpot GC Tuning Guide (JDK 21)</span><span class="lc-sub">Cách chọn bộ thu gom và đặt mục tiêu.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/491" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JEP 491 — Synchronize Virtual Threads without Pinning</span><span class="lc-sub">Chuyện ghim đổi thế nào ở JDK 24.</span></span></a>
</div>
`,
    },
    {
      title: "13.4 — Java-specific live coding: LRU cache, bounded blocking queue, odd/even printer, token bucket, mini HashMap|||13.4 — Bài code trực tiếp đặc trưng Java: LRU cache, hàng đợi chặn có giới hạn, in chẵn lẻ hai luồng, token bucket, mini HashMap",
      slug: "jvc-13-4-coding-dac-trung-java",
      type: "LESSON",
      isFreePreview: true,
      description: "Năm bài live coding đặc trưng Java và đa luồng, chạy thật trên JDK 21: tái hiện lỗi kinh điển, kiểm thử đối chiếu và cách nói thành tiếng khi code.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.4 — Java live coding: LRU, bounded queue, odd/even, token bucket, mini HashMap|||13.4 — Code trực tiếp Java: LRU, hàng đợi chặn, chẵn lẻ, token bucket, HashMap
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.4 · Live coding</span>
<h2>Five classic Java coding tasks are hard in only a few lines — know exactly those lines and why they are there</h2>
<p class="lead">Live coding for Java backend roles often revolves around an LRU cache, a blocking queue, two threads printing in turn, a token bucket and a mini HashMap. This lesson walks through each with programs actually run on JDK 21, shows the classic mistake in real output, and shows how to think aloud while typing.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Write an LRU (least recently used) cache two ways, and explain why <code>get</code> needs the lock too.</li>
<li>Write a bounded blocking queue with <code>ReentrantLock</code> + <code>Condition</code>, and defend <code>while</code> and the two wait sets.</li>
<li>Make two (or N) threads print in turn without hanging.</li>
<li>Write a thread-safe token bucket (a rate limiter) that can be tested without <code>sleep</code>.</li>
<li>Write a resizing mini HashMap and check it against <code>java.util.HashMap</code>.</li>
</ul>
<div class="callout ok"><p>↪ Covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-7-1-coding">interview-prep 7.1 — The coding round</a>: the six steps understand → examples → brute force → optimise → code → test, and Big-O. This lesson does not repeat them; it covers only the <strong>Java-specific and concurrency</strong> part. For pure algorithm practice: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">dsa-interview 3.3 — Linked lists and LRU cache</a>.</p></div>

<h3>0. Setup and step-by-step run</h3>
<p>You need JDK 21. Each task is one file, run directly with <code>java Name.java</code>, no <code>javac</code> needed:</p>
<pre><code class="language-bash">java -version
# run inside the folder that holds the files
java 01-lru-linkedhashmap.java
java 02-lru-tu-cai.java
java 03-hang-doi-gioi-han.java
java 04-chan-le.java
java 05-token-bucket.java
java 06-mini-hashmap.java</code></pre>
<p>How to practise: read the task, <strong>close the lesson</strong>, type it into an empty file, then compare. Feeling that you understand a solution is very different from writing it while someone watches.</p>

<h3>1. Thinking aloud while you code</h3>
<p>Everyday picture: a driving instructor says "I check the mirror, I signal, I change lane" while driving. The person beside you cannot read your mind; they can only grade what they hear and see. This matters even more for concurrent code, because one correct run <em>proves nothing</em>. You have to state the <strong>invariant</strong> (what is always true whenever the lock is released).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">First minute</span><span class="lz-t">Agree the contract</span><span class="lz-d">"What does get return on a miss? Is null allowed? Many callers? When full: block, drop or throw?"</span></div>
<div class="lz-step"><span class="lz-k">Before typing</span><span class="lz-t">State structure and invariant</span><span class="lz-d">"I use a map plus a doubly linked list. Invariant: both always hold the same set of keys."</span></div>
<div class="lz-step"><span class="lz-k">While typing</span><span class="lz-t">Give the reason on risky lines</span><span class="lz-d">"I use while because waking up does not mean the condition holds. unlock goes in finally."</span></div>
<div class="lz-step"><span class="lz-k">After typing</span><span class="lz-t">Dry-run and criticise yourself</span><span class="lz-d">"What if capacity is 1? Two threads at once? Which library would I use in production?"</span></div>
</div>
<p>Three sentences worth memorising: "I will write the simple correct version first, one lock for the whole object, then discuss optimising." · "This is check-then-act, so both steps must sit under the same lock." · "I am not sure of this method name, I will leave a comment and move on." If the interviewer hints, restate the hint in your own words and then fix — see <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">interview-prep 7.2 — Live coding and pair programming</a>.</p>
<div class="callout warn"><p>What if the task says nothing about threads? <strong>Ask.</strong> Do not sprinkle locks everywhere, and do not silently assume a single thread.</p></div>

<h3>2. LRU with LinkedHashMap</h3>
<p>Picture: your desk holds only 2 books. The one you just touched goes on top; when you need room you put away the bottom one. That is LRU: the least recently used entry is dropped.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3 — LinkedHashMap, TreeMap</a>: <code>accessOrder = true</code> + <code>removeEldestEntry</code> gives LRU, and <code>LinkedHashMap</code> is not thread-safe. Here we only add what interviewers poke at.</p></div>
<p>In live coding, <strong>wrap</strong> the map (composition) instead of <code>extends LinkedHashMap</code>. Inheritance exposes <code>entrySet()</code>, <code>merge()</code> and so on, so callers can go around your lock.</p>
<pre><code class="language-java">static final class LruCache&lt;K, V&gt; {
    private final LinkedHashMap&lt;K, V&gt; map;

    LruCache(int capacity) {
        if (capacity &lt;= 0) throw new IllegalArgumentException("capacity must be &gt; 0");
        map = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {   // true = access order
            @Override protected boolean removeEldestEntry(Map.Entry&lt;K, V&gt; eldest) {
                return size() &gt; capacity;
            }
        };
    }
    synchronized V get(K key)             { return map.get(key); }   // get MUTATES the list
    synchronized void put(K key, V value) { map.put(key, value); }
    synchronized List&lt;K&gt; keys()           { return List.copyOf(map.keySet()); }
}</code></pre>
<p>The trap is in <code>get</code>. In access-order mode, reading is also a <strong>structural modification</strong>. Real code from <code>LinkedHashMap.java</code> (JDK 21), method <code>get</code>:</p>
<pre><code class="language-java">public V get(Object key) {
    Node&lt;K,V&gt; e;
    if ((e = getNode(key)) == null)
        return null;
    if (accessOrder)
        afterNodeAccess(e);
    return e.value;
}
</code></pre>
<p><code>afterNodeAccess</code> unlinks the node, relinks it at the end and increments <code>modCount</code> (the structural-change counter). Eviction lives in <code>afterNodeInsertion</code>:</p>
<pre><code class="language-java">void afterNodeInsertion(boolean evict) { // possibly remove eldest
    LinkedHashMap.Entry&lt;K,V&gt; first;
    if (evict &amp;&amp; (first = head) != null &amp;&amp; removeEldestEntry(first)) {
        K key = first.key;
        removeNode(hash(key), key, null, false, true);
    }
}</code></pre>
<p>You can see the consequence without a second thread: calling <code>get</code> inside a for-each already blows up.</p>
<pre><code class="language-java">var raw = new LinkedHashMap&lt;String, Integer&gt;(16, 0.75f, true);
raw.put("a", 1); raw.put("b", 2); raw.put("c", 3);
try {
    for (String k : raw.keySet()) raw.get(k);      // only reading... or is it?
    System.out.println("loop finished");
} catch (ConcurrentModificationException e) {
    System.out.println("get() inside for-each -&gt; " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">get(1) = one   keys = [2, 1]
put(3)         keys = [1, 3]   get(2) = null
get() inside for-each -&gt; ConcurrentModificationException</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "get only reads, so I use a ReadWriteLock and let many gets run together".</strong> With an access-order LRU, <code>get</code> rewrites list pointers. Under a read lock, several threads would edit one list at once. Use one exclusive lock for both <code>get</code> and <code>put</code>; if you need more speed, shard the cache or use a cache library.</p></div>

<h3>3. LRU by hand: HashMap + doubly linked list</h3>
<p>The next question is almost certain: "and without LinkedHashMap?". You need two things at once: O(1) lookup by key (time independent of the size, on average) and O(1) reordering.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HashMap: key → Node</div><div class="lz-nsub">Answers "where is this key's node?" without scanning.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">head (sentinel) ⇄ most recently used</div><div class="lz-nsub">Every get/put moves the node right after head.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">… entries in between …</div><div class="lz-nsub">Each node knows prev and next, so it can unlink itself.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">least recently used ⇄ tail (sentinel)</div><div class="lz-nsub">When full, evict tail.prev and remove its key from the HashMap.</div></div></div>
</div>
<p><strong>Sentinel nodes</strong> are two dummy nodes at both ends. Thanks to them you never write <code>if (prev == null)</code>.</p>
<pre><code class="language-java">synchronized int get(int key) {
    Node n = index.get(key);
    if (n == null) return -1;
    unlink(n); addFirst(n);
    return n.value;
}
synchronized void put(int key, int value) {
    Node n = index.get(key);
    if (n != null) { n.value = value; unlink(n); addFirst(n); return; }
    if (index.size() == capacity) {
        Node victim = tail.prev;
        unlink(victim);
        index.remove(victim.key);        // this is why a node stores its key
    }
    n = new Node(key, value);
    index.put(key, n);
    addFirst(n);
}</code></pre>
<pre><code class="language-java">private void unlink(Node n)   { n.prev.next = n.next; n.next.prev = n.prev; }
private void addFirst(Node n) {
    n.next = head.next; n.prev = head;
    head.next.prev = n; head.next = n;
}</code></pre>
<p>Do not stop at three or four calls. Write a <strong>differential test</strong>: run the same random operations on your version and on the JDK's, and count disagreements. A fixed seed makes failures reproducible.</p>
<pre><code class="language-java">var rnd = new Random(42);
for (int i = 0; i &lt; ops; i++) {
    int k = rnd.nextInt(120);
    if (rnd.nextBoolean()) { mine.put(k, i); ref.put(k, i); }
    else if (mine.get(k) != ref.getOrDefault(k, -1)) mismatches++;
}
System.out.println("random test: ops=" + ops + " seed=42 mismatches=" + mismatches);</code></pre>
<div class="out">put(1,10)  [1=10]
put(2,20)  [2=20, 1=10]
get(1)     [1=10, 2=20]
put(3,30)  [3=30, 1=10]
put(1,11)  [1=11, 3=30]
get(2) = -1
random test: ops=200000 seed=42 mismatches=0</div>
<p>What if you drop <code>index.remove(victim.key)</code>? The node leaves the list but the map keeps it: <code>get</code> returns a value that should be gone and the map grows forever — a memory leak. A cache built on a hand-written hash table is in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">3.5 — Lab 3 + Milestone 3</a>.</p>

<h3>4. Bounded blocking queue with Lock + Condition</h3>
<p>Picture: a milk-tea counter has room for N cups. No room and the barista waits; no cup and the courier waits. The two groups should sit on <strong>two different benches</strong>, so a new cup calls a courier.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">8.4 — Locks, Condition and AQS</a> (two-Condition bounded buffer) and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">9.4 — BlockingQueue</a>. New here: <strong>reliably reproducing</strong> the two bugs the interviewer wants you to explain.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ReentrantLock</span><span class="lz-v">One door: only one thread at a time may inspect and change the queue.</span></div>
<div class="lz-layer"><span class="lz-k">notFull</span><span class="lz-v">Producers' waiting room. take() signals it when done.</span></div>
<div class="lz-layer"><span class="lz-k">notEmpty</span><span class="lz-v">Consumers' waiting room. put() signals it when done.</span></div>
<div class="lz-layer"><span class="lz-k">ArrayDeque</span><span class="lz-v">Holds the data; size() versus capacity decides who waits.</span></div>
</div>
<pre><code class="language-java">void put(E e) throws InterruptedException {
    lock.lockInterruptibly();
    try {
        while (items.size() == capacity) notFull.await();
        items.addLast(e);
        notEmpty.signal();
    } finally { lock.unlock(); }
}
E take() throws InterruptedException {
    lock.lockInterruptibly();
    try {
        if (useIf) { if (items.isEmpty()) notEmpty.await(); }
        else       { while (items.isEmpty()) notEmpty.await(); }
        E e = items.pollFirst();
        notFull.signal();
        return e;
    } finally { lock.unlock(); }
}</code></pre>
<p>(<code>useIf</code> is only a switch to turn the bug on for the experiment; your submission keeps the <code>while</code> branch.) The JDK uses the same shape — <code>put</code> in <code>ArrayBlockingQueue.java</code>:</p>
<pre><code class="language-java">public void put(E e) throws InterruptedException {
    Objects.requireNonNull(e);
    final ReentrantLock lock = this.lock;
    lock.lockInterruptibly();
    try {
        while (count == items.length)
            notFull.await();
        enqueue(e);
    } finally {
        lock.unlock();
    }
}</code></pre>
<p><strong>Bug A — <code>if</code> instead of <code>while</code>.</strong> Two consumers sleep, there is only 1 job, wake both:</p>
<pre><code class="language-java">var q = new BoundedQueue&lt;String&gt;(1, false, true);
var c1 = consumer("c1", q); untilWaiting(q, q.notEmpty, 1);
var c2 = consumer("c2", q); untilWaiting(q, q.notEmpty, 2);
q.lock.lock();
try { q.put("job-1"); q.notEmpty.signalAll(); }
finally { q.lock.unlock(); }
c1.join(1000); c2.join(1000);</code></pre>
<div class="out">A) 'if' instead of 'while': 1 item, 2 sleeping consumers, signalAll()
  c2 took null
  c1 took job-1</div>
<p>One consumer receives <code>null</code> from a "blocking queue", which must never happen. The second thread woke, reacquired the lock and carried on without looking again. The order of the two printed lines may change between runs because printing is outside the lock. Besides, the <code>Condition</code> Javadoc permits <em>spurious wakeups</em> (waking with nobody calling).</p>
<p><strong>Bug B — one shared Condition + <code>signal()</code>.</strong> Capacity 1, two consumers already asleep, one producer holds the lock and calls <code>put</code> twice:</p>
<pre><code class="language-java">var p = new Thread(() -&gt; {
    q.lock.lock();                          // hold the lock across both puts
    try { q.put("job-1"); q.put("job-2"); }
    catch (InterruptedException e) { return; }
    finally { q.lock.unlock(); }
}, "producer");</code></pre>
<div class="out">B) ONE shared condition + signal()
  c1 took job-1
  after 500 ms: producer=WAITING c1=TERMINATED c2=WAITING size=0
  c2 interrupted, leaving
B) TWO conditions + signal()
  c1 took job-1
  c2 took job-2
  after 500 ms: producer=TERMINATED c1=TERMINATED c2=TERMINATED size=0
C) stress: 4 producers, 4 consumers, capacity 3</div>
<p>(Output of one run on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores.) Step by step: <code>put("job-1")</code> wakes c1; <code>put("job-2")</code> finds the queue full, so the producer joins the same wait set, <em>behind</em> c2. c1 takes the job and calls <code>signal()</code> meaning "there is room" — but the one woken is c2, a consumer. c2 finds it empty and sleeps again. Nobody will call the producer: <code>size=0</code> while the producer is still <code>WAITING</code>. This is a <strong>lost wakeup</strong>. Two fixes: two Conditions (better), or <code>signalAll()</code>.</p>
<p>Part C runs 4 producers and 4 consumers on the correct version: the sum received equals the sum sent. One green stress run is not proof — proof is the argument about invariants; see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3 — Testing concurrent code</a>.</p>
<p>What if you forget to restore the interrupt? For <code>put</code>/<code>take</code>, let <code>InterruptedException</code> <strong>propagate</strong>. If you must catch it (inside a <code>Runnable</code>), call <code>Thread.currentThread().interrupt()</code> — see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">8.1 — Thread life cycle</a>.</p>

<h3>5. Two threads printing in turn</h3>
<p>Task: thread "odd" prints odd numbers, thread "even" prints even ones, giving 1, 2, 3, 4… Picture: two relay runners sharing one baton; only the holder runs. The order of <code>start()</code> calls guarantees nothing — you need a <strong>turn variable</strong> or a baton.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">odd</span><span class="lz-t">My turn?</span><span class="lz-d">If not, wait() — release the monitor and sleep.</span></div>
<div class="lz-step"><span class="lz-k">odd</span><span class="lz-t">Print, advance next</span><span class="lz-d">Then notifyAll(). The monitor is still held here.</span></div>
<div class="lz-step"><span class="lz-k">even</span><span class="lz-t">Wake, reacquire</span><span class="lz-d">Can proceed only after odd releases (by waiting on its next round).</span></div>
<div class="lz-step"><span class="lz-k">even</span><span class="lz-t">Recheck in while</span><span class="lz-d">Print if it is the turn; leave if past max.</span></div>
</div>
<p><strong>Way 1 — a monitor</strong> (the built-in lock of every object, used via <code>synchronized</code>). Written with a remainder, so it extends to N threads:</p>
<pre><code class="language-java">synchronized void run(int remainder, int threads) throws InterruptedException {
    while (true) {
        while (next &lt;= max &amp;&amp; next % threads != remainder) wait();
        if (next &gt; max) return;
        System.out.println("  " + Thread.currentThread().getName() + ": " + next);
        next++;
        notifyAll();
    }
}</code></pre>
<p><strong>Way 2 — two <code>Semaphore</code>s</strong> (permit counters). Each thread waits for its own permit and then hands one to the other; there is no shared variable to guard:</p>
<pre><code class="language-java">static void semaphores(int max) throws InterruptedException {
    var oddTurn = new Semaphore(1);
    var evenTurn = new Semaphore(0);
    Thread odd = new Thread(() -&gt; loop(1, max, oddTurn, evenTurn), "odd");
    Thread even = new Thread(() -&gt; loop(2, max, evenTurn, oddTurn), "even");
    even.start(); odd.start();                 // start order does not matter
    odd.join(); even.join();
}
static void loop(int first, int max, Semaphore mine, Semaphore other) {
    for (int n = first; n &lt;= max; n += 2) {
        mine.acquireUninterruptibly();
        System.out.println("  " + Thread.currentThread().getName() + ": " + n);
        other.release();
    }
}</code></pre>
<div class="out">monitor, 2 threads:
  odd: 1
  even: 2
  odd: 3
  even: 4
  odd: 5
  even: 6
semaphores:
  odd: 1
  even: 2
  odd: 3
  even: 4
  odd: 5
  even: 6
monitor, 3 threads:
  T1: 1
  T2: 2
  T3: 3
  T1: 4
  T2: 5
  T3: 6
  T1: 7</div>
<p>Why does it exit cleanly? The thread printing the last number calls <code>notifyAll()</code>; the sleeper wakes, the inner loop sees <code>next &gt; max</code>, stops waiting and returns. Without <code>next &lt;= max</code> in the <code>while</code>, a thread may sleep forever and <code>join()</code> hangs. With 3 or more threads and <code>notify()</code>, you cannot choose who wakes; if it is not their turn they sleep again and there may be nobody left to call.</p>
<p><strong>Inside the JVM.</strong> Compile and look at the bytecode:</p>
<pre><code class="language-bash">javac -d build 04-chan-le.java
javap -c -p -cp build 'OddEven$MonitorPrinter'</code></pre>
<div class="out">      22: invokevirtual #16                 // Method java/lang/Object.wait:()V
…
      25: goto          0
…
      72: invokevirtual #45                 // Method java/lang/Object.notifyAll:()V</div>
<p><code>goto 0</code> is the recheck loop. A <code>synchronized</code> method has no <code>monitorenter</code> instruction; add <code>-v</code> and you see it only carries a flag:</p>
<div class="out">  synchronized void run(int, int) throws java.lang.InterruptedException;
    descriptor: (II)V
    flags: (0x0020) ACC_SYNCHRONIZED
    Code:</div>
<p><code>Condition.await()</code>, in contrast, is plain Java: <code>await</code> in <code>AbstractQueuedSynchronizer.java</code> — note that <code>enableWait</code> releases the lock and returns the hold count so exactly that count is reacquired later:</p>
<pre><code class="language-java">public final void await() throws InterruptedException {
    if (Thread.interrupted())
        throw new InterruptedException();
    ConditionNode node = newConditionNode();
    if (node == null)
        return;
    int savedState = enableWait(node);
    // ...</code></pre>
<p>Monitor details: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3 — synchronized from the inside</a>. Compared with Node.js: JavaScript on one event loop (a single thread runs your code) does not have this problem; two <code>async</code> functions can pass turns with Promises. Java threads really run in parallel over shared memory, so you must say who may go and whose writes are visible to whom.</p>

<h3>6. A thread-safe token bucket</h3>
<p>Picture: a bucket holds at most 3 tickets; a machine drips in 2 tickets per second; each request takes 1, and with none left it is refused (HTTP 429 Too Many Requests). Thanks to the bucket, a burst passes up to the capacity while the long-term rate is capped at the refill rate.</p>
<p>No background thread is needed. <strong>Lazy refill</strong>: whenever someone asks, compute how much has been earned since last time.</p>
<pre><code class="language-java">private final long capacity;
private final double perNano;
private final LongSupplier clock;          // injected, so tests control time
private final ReentrantLock lock = new ReentrantLock();
private double tokens;
private long last;

TokenBucket(long capacity, double perSecond, LongSupplier clock) {
    if (capacity &lt;= 0 || perSecond &lt;= 0) throw new IllegalArgumentException();
    this.capacity = capacity;
    this.perNano = perSecond / 1e9;
    this.clock = clock;
    this.tokens = capacity;
    this.last = clock.getAsLong();
}</code></pre>
<pre><code class="language-java">boolean tryAcquire() {
    lock.lock();
    try {
        long now = clock.getAsLong();
        tokens = Math.min(capacity, tokens + (now - last) * perNano);   // lazy refill
        last = now;
        if (tokens &lt; 1) return false;
        tokens -= 1;
        return true;
    } finally { lock.unlock(); }
}</code></pre>
<p>Do not skip the constructor when typing from an empty file: it settles three things.</p>
<table><thead><tr><th>Line</th><th>Meaning</th><th>If you get it wrong</th></tr></thead><tbody>
<tr><td><code>perNano = perSecond / 1e9</code></td><td>The clock counts nanoseconds, so the rate must be tokens per nanosecond. With 2 tokens/s, 500 ms is 500,000,000 ns, which earns exactly 1 token</td><td>Using <code>perSecond</code> directly refills a billion times too fast</td></tr>
<tr><td><code>tokens = capacity</code></td><td>The bucket starts full, so a first burst is accepted</td><td>Starting at 0 refuses the very first requests</td></tr>
<tr><td><code>last = clock.getAsLong()</code></td><td>Time is counted from the moment the bucket is created</td><td>Leaving <code>last = 0</code> is wrong with <code>System::nanoTime</code>: its origin is arbitrary and the value may even be negative. A large positive value hides the bug (the bucket just fills up); a negative one drives <code>tokens</code> far below zero and every request is refused for a very long time</td></tr>
</tbody></table>
<p>The check at the top rejects a <code>capacity</code> or <code>perSecond</code> that is zero or negative. In the real application you create it as <code>new TokenBucket(3, 2, System::nanoTime)</code>.</p>
<p>Say three decisions aloud: (1) measure elapsed time with <code>System::nanoTime</code> (it only moves forward), not wall-clock time which can be set back; (2) the clock is an injected <code>LongSupplier</code>, so "10 seconds later" is tested instantly; (3) read, refill, check and subtract sit under <em>one</em> lock. With a fake clock:</p>
<div class="out">correct bucket (capacity 3, 2/s, fake clock):
  t=0ms -&gt; OK
  t=0ms -&gt; OK
  t=0ms -&gt; OK
  t=0ms -&gt; 429
  t=400ms -&gt; 429
  t=500ms -&gt; OK
  t=600ms -&gt; 429
  t=10000ms -&gt; OK
  t=10000ms -&gt; OK
  t=10000ms -&gt; OK
  t=10000ms -&gt; 429</div>
<p>Read the times: at 400 ms only 0.8 of a token has accumulated, so refused; at 500 ms there is 1. After a long idle period the bucket fills only to 3, not to almost 19 — that is <code>Math.min</code>.</p>
<p>Two common bugs. The first looks harmless — integer arithmetic:</p>
<pre><code class="language-java">static final class TruncatingBucket {
    long tokens = 0, lastMs = 0;
    boolean tryAcquire(long nowMs) {
        tokens = Math.min(5, tokens + (nowMs - lastMs) * 5 / 1000);   // 5 tokens per second
        lastMs = nowMs;
        if (tokens == 0) return false;
        tokens--;
        return true;
    }
}</code></pre>
<p>The second is no lock. The program uses a <code>CyclicBarrier</code> (nobody passes until all arrive) to <em>force</em> 8 threads past the <code>if</code> before anyone subtracts:</p>
<div class="out">truncating bucket, 1 call every 100 ms for 10 s: accepted=0
no lock, 8 threads, 1 token (forced interleaving):
  tokens left = -7
  accepted = 8
locked, 8 threads x 1000 calls, frozen clock: accepted=100</div>
<p>First line (this bucket starts empty): calling every 100 ms makes <code>100 * 5 / 1000</code> equal 0 (integer division) while <code>lastMs</code> still moves, so the bucket is <strong>never</strong> refilled — a client calling that often is refused forever. Middle: 1 token but 8 requests accepted. Last line: the locked version with a frozen clock, 8000 calls, exactly 100 accepted.</p>
<div class="callout danger"><p><strong>Attacker's view.</strong> A limiter usually keeps one bucket per key (IP, account). An attacker rotates keys (forged headers, junk accounts) to (a) always get a fresh full bucket and (b) grow the bucket <code>Map</code> until the heap is gone. These are two different problems and need different defences.</p></div>
<p><strong>Against (b), heap growth:</strong> cap the number of keys and evict. A cap does <em>nothing</em> against (a), and a plain LRU with a cap (section 2) even adds a hole: the attacker pumps junk keys until their own <em>drained</em> bucket is pushed out, and the next call with that key gets a new, full one.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Drain</span><span class="lz-d">Key A spends all its tokens and is now refused.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pump junk keys</span><span class="lz-d">Enough new keys arrive to fill the cap; LRU drops A.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Come back</span><span class="lz-d">A is unknown again, so it gets a full bucket.</span></div>
</div>
<p>The only safe bucket to evict is one that has been idle long enough to refill completely: idle time ≥ capacity / refill rate (here 3 / 2 per second = 1.5 s). A new bucket is then identical to the one you dropped. If the cap is reached and no bucket has been idle that long, do not evict a drained one: refuse the new key, or send all new keys to one shared bucket.</p>
<p><strong>Against (a), fresh buckets:</strong> use a key that is hard to fake (the authenticated account, or the IP written by your own proxy, never a header the client sent) <em>and</em> add a shared or global limit, one more bucket that every request must pass whatever its key. Accounts can be mass-registered and an attacker can own many IPs, so the global bucket is what still holds. Its cost: during an attack it can also refuse honest users.</p>
<p>What if 3 copies of the app run behind a load balancer? Each JVM has its own bucket, so the total allowance multiplies by the number of copies. You need a shared store, typically <a href="/courses/redis">Redis</a> with an atomic operation, or limit at the gateway. See also <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">spring-boot 10.5 — Rate limiting</a>.</p>

<h3>7. A mini HashMap with resize</h3>
<p>Picture: a row of numbered lockers. The hash tells which locker to open; two items in one locker are chained; when lockers get crowded, buy a row twice as long and redistribute.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2 — HashMap from the source</a> (hash spreading, index <code>(n − 1) &amp; hash</code>, lo/hi split, treeify) and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 7.4 — Load factor</a>. Here is the short version you can write in an interview: <code>get/put/remove/size/resize</code> and the <code>null</code> key, <em>without</em> treeification.</p></div>
<p>The spreading function follows the JDK (<code>HashMap.java</code>, method <code>hash</code>):</p>
<pre><code class="language-java">static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
}</code></pre>
<p>Lookup and read:</p>
<pre><code class="language-java">private static int hash(Object key) {
    int h;
    return key == null ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
}
private Node&lt;K, V&gt; find(Object key) {
    int h = hash(key);
    for (Node&lt;K, V&gt; n = table[h &amp; (table.length - 1)]; n != null; n = n.next)
        if (n.hash == h &amp;&amp; Objects.equals(n.key, key)) return n;
    return null;
}
V get(Object key) { Node&lt;K, V&gt; n = find(key); return n == null ? null : n.value; }
int size() { return size; }</code></pre>
<p><code>put</code> and <code>remove</code>:</p>
<pre><code class="language-java">V put(K key, V value) {
    Node&lt;K, V&gt; n = find(key);
    if (n != null) { V old = n.value; n.value = value; return old; }
    int h = hash(key), i = h &amp; (table.length - 1);
    table[i] = new Node&lt;&gt;(h, key, value, table[i]);
    if (++size &gt; table.length * 3 / 4) resize();
    return null;
}</code></pre>
<pre><code class="language-java">V remove(Object key) {
    int h = hash(key), i = h &amp; (table.length - 1);
    for (Node&lt;K, V&gt; n = table[i], prev = null; n != null; prev = n, n = n.next) {
        if (n.hash == h &amp;&amp; Objects.equals(n.key, key)) {
            if (prev == null) table[i] = n.next; else prev.next = n.next;
            size--;
            return n.value;
        }
    }
    return null;
}</code></pre>
<p><code>resize</code>: the capacity is a power of 2, so when it doubles, a key in bucket <code>i</code> can only stay at <code>i</code> or move to <code>i + oldCap</code>, decided by the single bit <code>hash &amp; oldCap</code>. <code>hashCode()</code> is not called again because the node stores <code>hash</code>.</p>
<pre><code class="language-java">private void resize() {
    Node&lt;K, V&gt;[] old = table;
    int oldCap = old.length;
    table = (Node&lt;K, V&gt;[]) new Node[oldCap * 2];
    for (int i = 0; i &lt; oldCap; i++) {
        for (Node&lt;K, V&gt; n = old[i], next; n != null; n = next) {
            next = n.next;                       // save before overwriting
            int j = (n.hash &amp; oldCap) == 0 ? i : i + oldCap;
            n.next = table[j];
            table[j] = n;
        }
    }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">4 buckets, keys 1, 5, 9 all in bucket 1</span><span class="lz-d">The 4th entry pushes size past the threshold of 3.</span></div>
<div class="lz-step"><span class="lz-k">Allocate</span><span class="lz-t">8 buckets</span><span class="lz-d">Walk each old chain, saving next before overwriting it.</span></div>
<div class="lz-step"><span class="lz-k">Split</span><span class="lz-t">bit 4 is 0 → bucket 1; is 1 → bucket 5</span><span class="lz-d">1 and 9 stay, 5 moves.</span></div>
</div>
<div class="out">before: cap=4 size=3  [1]=9&gt;5&gt;1
after:  cap=8 size=4  [1]=1&gt;9  [5]=5&gt;13
random test: ops=200000 seed=7 size=1561 mismatches=0</div>
<p>Note the chain order is reversed (<code>9&gt;5&gt;1</code> becomes <code>1&gt;9</code>) because the mini version inserts at the <em>head</em> to stay short. The JDK's <code>HashMap</code> appends at the tail and preserves order when splitting. It also lacks the JDK's maximum-capacity guard. Pointing these out earns credit. The last line is a differential test of 200,000 operations, including the <code>null</code> key: no mismatch.</p>
<p>The classic bug is on the index line — using <code>%</code> or <code>Math.abs</code>. There is a string whose hash is exactly the smallest <code>int</code>:</p>
<div class="out">hashCode = -2147483648
h % 16           = 0
Math.abs(h)      = -2147483648
Math.abs(h) % 10 = -8
h &amp; (16 - 1)     = 0</div>
<p><code>Math.abs</code> of the smallest value is still negative (<code>int</code> has no positive counterpart), so <code>Math.abs(h) % 10</code> gives <code>-8</code>: as an array index that is <code>ArrayIndexOutOfBoundsException</code>. <code>&amp; (n - 1)</code> is never negative. If the bucket count is not a power of 2, use <code>Math.floorMod(h, n)</code>.</p>
<p>What if a key field changes after <code>put</code>? The node keeps the old <code>hash</code>, <code>get</code> looks in another bucket and returns <code>null</code>. Use immutable keys. The mini version is also <em>not</em> thread-safe; for that, talk about <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">ConcurrentHashMap</a>.</p>

<h3>How it is done at work</h3>
<p>In the interview you write it yourself; in a project, <strong>do not</strong>. In code review, a home-made cache or queue usually gets "why not a library?".</p>
<table><thead><tr><th>Need</th><th>Usual choice</th><th>Decide when configuring</th></tr></thead><tbody>
<tr><td>In-memory cache</td><td>A cache library (for example Caffeine), Spring Cache</td><td>Size cap, time to live, hit rate</td></tr>
<tr><td>Work hand-off between threads</td><td><code>ArrayBlockingQueue</code>, the queue of a <code>ThreadPoolExecutor</code></td><td>Finite capacity, policy when full</td></tr>
<tr><td>Rate limiting</td><td>Gateway/nginx, Resilience4j, Bucket4j</td><td>Which key to limit, how copies share state</td></tr>
<tr><td>Hash table</td><td><code>HashMap</code>, <code>ConcurrentHashMap</code></td><td>Initial capacity when the count is known</td></tr>
</tbody></table>
<p>Conventions worth proposing: <code>unlock()</code> always in <code>finally</code>; <code>await</code>/<code>wait</code> always in <code>while</code>; every queue and cache has a cap; name your threads so a thread dump (a snapshot of all threads, from <code>jcmd &lt;pid&gt; Thread.print</code>) is readable. Internship scenario: a Spring Boot service in Docker "hangs" and the dump shows dozens of threads <code>WAITING (parking)</code> on one Condition. <strong>That alone is not a bug.</strong> Idle workers of a thread pool look exactly like this: they wait inside <code>take()</code> on the <code>notEmpty</code> Condition until a task arrives.</p>
<table><thead><tr><th>What you see</th><th>Idle pool (normal)</th><th>Suspect a lost signal</th></tr></thead><tbody>
<tr><td>The queue</td><td>Empty</td><td>Consumers wait although it holds work, or producers wait although it has free space</td></tr>
<tr><td>Requests</td><td>None waiting, or new ones are served</td><td>Waiting and making no progress</td></tr>
<tr><td>Several dumps a few seconds apart</td><td>May look unchanged when there is no traffic</td><td>The same threads stay at the same place while work is pending</td></tr>
<tr><td>Stack of the thread</td><td><code>take</code> called from <code>ThreadPoolExecutor.getTask</code>: a worker asking for its next task</td><td><code>put</code>, or <code>await</code> inside your own code, in the middle of handling work</td></tr>
</tbody></table>
<p>Read these signs together: a worker parked in <code>getTask</code> is still suspicious if that pool's queue holds tasks. A dump does not show the queue length, so check the pool's metrics or log its size. Only when the evidence points to the right-hand column, ask "who is responsible for signalling?".</p>

<h3>What the interviewer will ask</h3>
<p><strong>Q1 (fresher) — "Why must an LRU node store the key?"</strong> Model answer: on eviction I start from the list (<code>tail.prev</code>) and must delete the matching map entry, and a map removes by key. <em>Follow-up: "Why a doubly linked list, not a singly linked one?"</em> — unlinking a middle node needs its predecessor; a singly linked list would scan, O(n). <em>Common mistake:</em> keeping order in an <code>ArrayList</code> and calling <code>remove(key)</code>, which is O(n).</p>
<p><strong>Q2 (fresher) — "How does wait() differ from sleep() in the odd/even task?"</strong> Model answer: <code>wait()</code> releases the object's monitor and waits to be called; <code>sleep()</code> releases no lock. <em>Follow-up: "Why is sleep(100) still wrong even though the output looks right?"</em> — the order then relies on guessing time; nothing guarantees it. <em>Common mistake:</em> calling <code>wait()</code> outside <code>synchronized</code> (throws <code>IllegalMonitorStateException</code>).</p>
<p><strong>Q3 (1–2 years) — "With signalAll() available, why two Conditions?"</strong> Model answer: one Condition + <code>signalAll</code> is correct but wakes threads that will certainly sleep again; two Conditions let you call one thread of the right kind. <em>Follow-up: "When is signal() enough?"</em> — all waiters on that Condition wait for the same predicate, and one event lets only one of them proceed. <em>Common mistake:</em> "signal is faster" without stating when it is safe.</p>
<p><strong>Q4 (1–2 years) — "How do you test a rate limiter without slow or flaky tests?"</strong> Model answer: inject the clock, advance fake time, assert each result; for concurrency freeze the clock and require accepted calls to equal the capacity. <em>Follow-up: "Is a green concurrent test enough?"</em> — no, a race may not show up; you need the locking argument, or a tool such as jcstress. <em>Common mistake:</em> <code>Thread.sleep</code> then asserting an exact count.</p>
<p><strong>Q5 (3–4 years) — "The single-lock LRU is heavily contended. What do you do?"</strong> Model answer: measure first (JFR, lock-wait events). If the lock really is the problem, split into N shards by hash, each with its own LRU and lock; the cost is that LRU order holds only per shard and the global cap is approximate. Or use a cache library that has solved this. <em>Follow-up: "Why not just switch to ConcurrentHashMap?"</em> — that map is safe but keeps no usage order; pairing it with a separate list means keeping two structures consistent, which needs coordination again. <em>Common mistake:</em> promising "lock-free" without describing how the invariant is kept.</p>
<p>The theory question bank at this level is in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>; the 60-minute mock interview is in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a>. <strong>🛠 For CTCache:</strong> this LRU, token bucket and queue are three pieces you can talk about when asked about your project; the deliverable is in the <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">Chapter 13 lab</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Pick the LRU. Set a 20-minute timer, write it from an empty file and record yourself explaining. Paste the differential test (seed 42) from <code>02-lru-tu-cai.java</code> into your version.</li>
<li>In your version, deliberately delete <code>index.remove(victim.key)</code>. Predict whether <code>mismatches</code> will be non-zero, then run.</li>
<li>Run <code>03-hang-doi-gioi-han.java</code> and explain out loud why part B "ONE shared condition" ends with <code>producer=WAITING</code>.</li>
<li>In <code>05-token-bucket.java</code>, add <code>tryAcquire(int n)</code> (take n tokens or none), reject <code>n &lt;= 0</code>, and test it with the fake clock.</li>
<li>In <code>06-mini-hashmap.java</code>, add <code>containsKey</code> that is correct even when the value is <code>null</code>.</li>
</ol><p><strong>Done when:</strong> your LRU prints <code>mismatches=0</code>; on a full 3-token bucket <code>tryAcquire(4)</code> returns <code>false</code> and a following <code>tryAcquire(3)</code> returns <code>true</code>; <code>containsKey(k)</code> returns <code>true</code> after <code>put(k, null)</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LRU (least recently used)</span><span class="v">Eviction policy: when full, drop the entry whose last use is oldest.</span></div>
<div class="kv"><span class="k">Invariant</span><span class="v">What is always true whenever the lock is released.</span></div>
<div class="kv"><span class="k">Bounded blocking queue</span><span class="v">put waits when full, take waits when empty.</span></div>
<div class="kv"><span class="k">Condition</span><span class="v">A waiting room tied to a Lock, used with await/signal.</span></div>
<div class="kv"><span class="k">Lost wakeup</span><span class="v">A signal reaches the wrong thread or nobody, and the one that should wake sleeps forever.</span></div>
<div class="kv"><span class="k">Token bucket</span><span class="v">A rate limiter that allows bursts up to its capacity.</span></div>
<div class="kv"><span class="k">Differential test</span><span class="v">Compare your version with a reference on the same random input.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>State the contract and invariant first, then code; give the reason on every risky line.</li>
<li>Access-order LRU: <code>get</code> edits the list, so no read lock.</li>
<li>Always wait for a condition in <code>while</code>; two kinds of waiters need two Conditions.</li>
<li>Printing in turn needs a turn variable or a semaphore baton, never the order of <code>start()</code>.</li>
<li>Token bucket: lazy refill, an injectable monotonic clock, one lock for read–refill–subtract.</li>
<li>Mini HashMap: store <code>hash</code> in the node, index with <code>&amp;</code>, split lo/hi on resize, check differentially.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Condition.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — Condition</span><span class="lc-sub">Read the bounded-buffer example and the note on spurious wakeups.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — LinkedHashMap</span><span class="lc-sub">The official rules for access order, removeEldestEntry, and get being a structural change.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — Semaphore</span><span class="lc-sub">Permits, acquire/release, and why a different thread may release.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.4 · Live coding</span>
<h2>Năm bài code Java hay gặp chỉ khó ở vài dòng — hãy thuộc đúng những dòng đó và lý do của chúng</h2>
<p class="lead">Live coding (code trực tiếp trước mặt người phỏng vấn) cho vị trí Java backend hay xoay quanh: LRU cache, hàng đợi chặn, hai luồng in xen kẽ, token bucket và mini HashMap. Bài này đi qua từng bài bằng chương trình chạy thật trên JDK 21, cho bạn thấy chỗ sai kinh điển bằng output, và cách nói thành tiếng khi gõ.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Viết LRU cache (bộ nhớ đệm bỏ mục <em>lâu không dùng nhất</em>) bằng hai cách, và biết vì sao <code>get</code> cũng phải khoá.</li>
<li>Viết bounded blocking queue (hàng đợi chặn có sức chứa giới hạn) bằng <code>ReentrantLock</code> + <code>Condition</code>, giải thích <code>while</code> và hai hàng chờ.</li>
<li>Cho hai (hoặc N) luồng in xen kẽ mà không treo.</li>
<li>Viết token bucket (thùng thẻ — giới hạn tốc độ) an toàn đa luồng, test được không cần <code>sleep</code>.</li>
<li>Viết mini HashMap có resize và tự kiểm bằng cách so với <code>java.util.HashMap</code>.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-1-coding">interview-prep 7.1 — Vòng coding</a>: khung sáu bước hiểu đề → ví dụ → vét cạn (brute force) → tối ưu → code → test, và Big-O (cách ước chi phí). Bài này không giảng lại khung đó, chỉ lo phần <strong>đặc trưng Java và đa luồng</strong>. Luyện thuật toán thuần: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">dsa-interview 3.3 — Danh sách liên kết và LRU cache</a>.</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Cần JDK 21. Mỗi bài là một tệp, chạy thẳng bằng <code>java Ten.java</code>, không cần <code>javac</code>:</p>
<pre><code class="language-bash">java -version
# đứng trong thư mục chứa các tệp
java 01-lru-linkedhashmap.java
java 02-lru-tu-cai.java
java 03-hang-doi-gioi-han.java
java 04-chan-le.java
java 05-token-bucket.java
java 06-mini-hashmap.java</code></pre>
<p>Cách tập: đọc đề, <strong>đóng bài lại</strong>, tự gõ trong một tệp trắng, rồi mới so. Đọc lời giải thấy "hiểu rồi" khác xa với tự viết được khi có người nhìn.</p>

<h3>1. Cách nói thành tiếng khi code</h3>
<p>Liên tưởng đời thường: tài xế dạy lái vừa lái vừa nói "em nhìn gương, em xi-nhan, em chuyển làn". Người ngồi cạnh không đọc được suy nghĩ; họ chỉ chấm được cái họ nghe và thấy. Với bài đa luồng điều này càng đúng, vì mã chạy đúng một lần <em>không chứng minh</em> được là đúng. Bạn phải nói ra <strong>bất biến</strong> (invariant — điều luôn đúng mỗi khi khoá được nhả).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút đầu</span><span class="lz-t">Chốt hợp đồng</span><span class="lz-d">"get không thấy thì trả gì? Có cho null không? Nhiều luồng gọi không? Đầy thì chặn, bỏ hay ném lỗi?"</span></div>
<div class="lz-step"><span class="lz-k">Trước khi gõ</span><span class="lz-t">Nói cấu trúc và bất biến</span><span class="lz-d">"Em dùng map + danh sách đôi. Bất biến: hai bên luôn chứa cùng tập khoá."</span></div>
<div class="lz-step"><span class="lz-k">Khi gõ</span><span class="lz-t">Nói lý do ở dòng nguy hiểm</span><span class="lz-d">"Em dùng while vì thức dậy chưa chắc điều kiện đã đúng. unlock đặt trong finally."</span></div>
<div class="lz-step"><span class="lz-k">Gõ xong</span><span class="lz-t">Tự chạy tay và tự chê</span><span class="lz-d">"Sức chứa 1 thì sao? Hai luồng vào cùng lúc thì sao? Production em sẽ dùng thư viện nào?"</span></div>
</div>
<p>Ba câu mẫu nên thuộc: "Em viết bản đơn giản đúng trước, một khoá cho cả đối tượng, rồi mới bàn tối ưu." · "Chỗ này là kiểm-rồi-làm (check-then-act) nên hai bước phải nằm trong cùng một khoá." · "Em chưa nhớ chắc tên phương thức này, em ghi chú thích và đi tiếp." Nếu phỏng vấn viên gợi ý, hãy nhắc lại gợi ý bằng lời của mình rồi sửa — xem thêm <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">interview-prep 7.2 — Code trực tiếp và lập trình cặp</a>.</p>
<div class="callout warn"><p>Nếu đề không nói gì về đa luồng thì sao? <strong>Hỏi.</strong> Đừng tự thêm khoá vào mọi nơi, cũng đừng im lặng coi như đơn luồng.</p></div>

<h3>2. LRU bằng LinkedHashMap</h3>
<p>Liên tưởng: bàn học chỉ để được 2 cuốn sách. Cuốn nào vừa đụng thì đặt lên trên; cần chỗ thì cất cuốn nằm dưới cùng. Đó là LRU (Least Recently Used — lâu không dùng nhất thì bỏ).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3 — LinkedHashMap, TreeMap</a>: <code>accessOrder = true</code> + <code>removeEldestEntry</code> cho LRU, và <code>LinkedHashMap</code> không an toàn đa luồng. Ở đây chỉ thêm phần phỏng vấn viên hay bắt bẻ.</p></div>
<p>Khi live coding, hãy <strong>bao bọc</strong> map (composition) thay vì <code>extends LinkedHashMap</code>. Kế thừa làm lộ cả <code>entrySet()</code>, <code>merge()</code>… và bên gọi đi vòng qua khoá của bạn được.</p>
<pre><code class="language-java">static final class LruCache&lt;K, V&gt; {
    private final LinkedHashMap&lt;K, V&gt; map;

    LruCache(int capacity) {
        if (capacity &lt;= 0) throw new IllegalArgumentException("capacity must be &gt; 0");
        map = new LinkedHashMap&lt;&gt;(16, 0.75f, true) {   // true = thứ tự TRUY CẬP
            @Override protected boolean removeEldestEntry(Map.Entry&lt;K, V&gt; eldest) {
                return size() &gt; capacity;
            }
        };
    }
    synchronized V get(K key)             { return map.get(key); }   // get CÓ SỬA danh sách
    synchronized void put(K key, V value) { map.put(key, value); }
    synchronized List&lt;K&gt; keys()           { return List.copyOf(map.keySet()); }
}</code></pre>
<p>Điểm bẫy nằm ở <code>get</code>. Trong chế độ thứ tự truy cập, đọc cũng là <strong>sửa cấu trúc</strong>. Mã thật trong <code>LinkedHashMap.java</code> (JDK 21), hàm <code>get</code>:</p>
<pre><code class="language-java">public V get(Object key) {
    Node&lt;K,V&gt; e;
    if ((e = getNode(key)) == null)
        return null;
    if (accessOrder)
        afterNodeAccess(e);
    return e.value;
}
</code></pre>
<p><code>afterNodeAccess</code> tháo nút ra, nối về cuối và tăng <code>modCount</code> (bộ đếm số lần sửa cấu trúc). Còn việc đuổi mục cũ nằm ở <code>afterNodeInsertion</code>:</p>
<pre><code class="language-java">void afterNodeInsertion(boolean evict) { // possibly remove eldest
    LinkedHashMap.Entry&lt;K,V&gt; first;
    if (evict &amp;&amp; (first = head) != null &amp;&amp; removeEldestEntry(first)) {
        K key = first.key;
        removeNode(hash(key), key, null, false, true);
    }
}</code></pre>
<p>Hệ quả nhìn thấy được, không cần luồng thứ hai: chỉ gọi <code>get</code> trong vòng for-each đã nổ.</p>
<pre><code class="language-java">var raw = new LinkedHashMap&lt;String, Integer&gt;(16, 0.75f, true);
raw.put("a", 1); raw.put("b", 2); raw.put("c", 3);
try {
    for (String k : raw.keySet()) raw.get(k);      // chỉ đọc... đúng không?
    System.out.println("loop finished");
} catch (ConcurrentModificationException e) {
    System.out.println("get() inside for-each -&gt; " + e.getClass().getSimpleName());
}</code></pre>
<div class="out">get(1) = one   keys = [2, 1]
put(3)         keys = [1, 3]   get(2) = null
get() inside for-each -&gt; ConcurrentModificationException</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "get chỉ đọc nên em dùng ReadWriteLock, cho nhiều luồng get cùng lúc".</strong> Với LRU access-order, <code>get</code> sửa các con trỏ của danh sách. Đặt nó dưới khoá đọc nghĩa là nhiều luồng cùng sửa một danh sách. Dùng một khoá độc quyền cho cả <code>get</code> lẫn <code>put</code>; muốn nhanh hơn thì chia nhiều mảnh (shard) hoặc dùng thư viện cache.</p></div>

<h3>3. LRU tự cài: HashMap + danh sách liên kết đôi</h3>
<p>Câu kế tiếp gần như chắc chắn: "không dùng LinkedHashMap thì sao?". Cần hai thứ cùng lúc: tìm theo khoá O(1) (thời gian không phụ thuộc số phần tử, tính trung bình) và đổi thứ tự O(1).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HashMap: khoá → Node</div><div class="lz-nsub">Trả lời "nút của khoá này ở đâu?" mà không phải duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">head (lính canh) ⇄ mục mới dùng nhất</div><div class="lz-nsub">Mọi lần get/put đưa nút về ngay sau head.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">… các mục ở giữa …</div><div class="lz-nsub">Mỗi nút biết prev và next nên tự tháo mình ra được.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">mục lâu không dùng nhất ⇄ tail (lính canh)</div><div class="lz-nsub">Đầy thì đuổi tail.prev, và xoá khoá của nó khỏi HashMap.</div></div></div>
</div>
<p><strong>Nút lính canh</strong> (sentinel) là hai nút giả ở đầu và cuối. Nhờ chúng, không bao giờ phải viết <code>if (prev == null)</code>.</p>
<pre><code class="language-java">synchronized int get(int key) {
    Node n = index.get(key);
    if (n == null) return -1;
    unlink(n); addFirst(n);
    return n.value;
}
synchronized void put(int key, int value) {
    Node n = index.get(key);
    if (n != null) { n.value = value; unlink(n); addFirst(n); return; }
    if (index.size() == capacity) {
        Node victim = tail.prev;
        unlink(victim);
        index.remove(victim.key);        // vì thế nút phải giữ cả khoá
    }
    n = new Node(key, value);
    index.put(key, n);
    addFirst(n);
}</code></pre>
<pre><code class="language-java">private void unlink(Node n)   { n.prev.next = n.next; n.next.prev = n.prev; }
private void addFirst(Node n) {
    n.next = head.next; n.prev = head;
    head.next.prev = n; head.next = n;
}</code></pre>
<p>Đừng chỉ thử ba bốn dòng. Viết <strong>kiểm thử đối chiếu</strong> (differential test): chạy cùng một chuỗi thao tác ngẫu nhiên trên bản của mình và bản của JDK, đếm số lần lệch. Hạt giống (seed) cố định để lỗi tái hiện được.</p>
<pre><code class="language-java">var rnd = new Random(42);
for (int i = 0; i &lt; ops; i++) {
    int k = rnd.nextInt(120);
    if (rnd.nextBoolean()) { mine.put(k, i); ref.put(k, i); }
    else if (mine.get(k) != ref.getOrDefault(k, -1)) mismatches++;
}
System.out.println("random test: ops=" + ops + " seed=42 mismatches=" + mismatches);</code></pre>
<div class="out">put(1,10)  [1=10]
put(2,20)  [2=20, 1=10]
get(1)     [1=10, 2=20]
put(3,30)  [3=30, 1=10]
put(1,11)  [1=11, 3=30]
get(2) = -1
random test: ops=200000 seed=42 mismatches=0</div>
<p>Nếu bỏ dòng <code>index.remove(victim.key)</code> thì sao? Nút đã rời danh sách nhưng map vẫn giữ nó: <code>get</code> trả giá trị đáng lẽ đã bị đuổi và map phình mãi. Đây là rò rỉ bộ nhớ (memory leak). Bản cache dựng trên bảng băm tự viết nằm ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">3.5 — Lab 3 + Mốc 3</a>.</p>

<h3>4. Hàng đợi chặn có giới hạn bằng Lock + Condition</h3>
<p>Liên tưởng: quầy trà sữa chỉ có chỗ để N ly. Hết chỗ thì người pha đứng chờ; không có ly thì người giao đứng chờ. Hai nhóm nên ngồi ở <strong>hai ghế chờ khác nhau</strong>, để khi có ly mới bạn gọi đúng người giao.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">8.4 — Lock, Condition và AQS</a> (bộ đệm giới hạn hai Condition) và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-4-dong-bo-hoa">9.4 — BlockingQueue</a>. Phần mới ở đây: <strong>tái hiện chắc chắn</strong> hai lỗi mà người phỏng vấn muốn nghe bạn giải thích.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ReentrantLock</span><span class="lz-v">Một cửa vào: tại một thời điểm chỉ một luồng được xem và sửa hàng đợi.</span></div>
<div class="lz-layer"><span class="lz-k">notFull</span><span class="lz-v">Phòng chờ của producer (bên sản xuất). take() xong thì signal vào đây.</span></div>
<div class="lz-layer"><span class="lz-k">notEmpty</span><span class="lz-v">Phòng chờ của consumer (bên tiêu thụ). put() xong thì signal vào đây.</span></div>
<div class="lz-layer"><span class="lz-k">ArrayDeque</span><span class="lz-v">Chứa dữ liệu; size() so với capacity quyết định ai phải chờ.</span></div>
</div>
<pre><code class="language-java">void put(E e) throws InterruptedException {
    lock.lockInterruptibly();
    try {
        while (items.size() == capacity) notFull.await();
        items.addLast(e);
        notEmpty.signal();
    } finally { lock.unlock(); }
}
E take() throws InterruptedException {
    lock.lockInterruptibly();
    try {
        if (useIf) { if (items.isEmpty()) notEmpty.await(); }
        else       { while (items.isEmpty()) notEmpty.await(); }
        E e = items.pollFirst();
        notFull.signal();
        return e;
    } finally { lock.unlock(); }
}</code></pre>
<p>(<code>useIf</code> chỉ là công tắc để bật lỗi cho thí nghiệm; bản nộp chỉ giữ nhánh <code>while</code>.) JDK viết cùng một khuôn — hàm <code>put</code> trong <code>ArrayBlockingQueue.java</code>:</p>
<pre><code class="language-java">public void put(E e) throws InterruptedException {
    Objects.requireNonNull(e);
    final ReentrantLock lock = this.lock;
    lock.lockInterruptibly();
    try {
        while (count == items.length)
            notFull.await();
        enqueue(e);
    } finally {
        lock.unlock();
    }
}</code></pre>
<p><strong>Lỗi A — <code>if</code> thay cho <code>while</code>.</strong> Hai consumer ngủ, chỉ có 1 việc, đánh thức cả hai:</p>
<pre><code class="language-java">var q = new BoundedQueue&lt;String&gt;(1, false, true);
var c1 = consumer("c1", q); untilWaiting(q, q.notEmpty, 1);
var c2 = consumer("c2", q); untilWaiting(q, q.notEmpty, 2);
q.lock.lock();
try { q.put("job-1"); q.notEmpty.signalAll(); }
finally { q.lock.unlock(); }
c1.join(1000); c2.join(1000);</code></pre>
<div class="out">A) 'if' instead of 'while': 1 item, 2 sleeping consumers, signalAll()
  c2 took null
  c1 took job-1</div>
<p>Một consumer nhận <code>null</code> từ một "hàng đợi chặn" — thứ không bao giờ được xảy ra. Luồng thứ hai thức dậy, giành lại khoá, đi tiếp mà không nhìn lại hàng. Thứ tự hai dòng in có thể đổi giữa các lần chạy, vì lệnh in nằm ngoài khoá. Ngoài ra Javadoc của <code>Condition</code> cho phép <em>spurious wakeup</em> (thức dậy không vì ai gọi).</p>
<p><strong>Lỗi B — một Condition chung + <code>signal()</code>.</strong> Sức chứa 1, hai consumer đã ngủ, một producer giữ khoá và <code>put</code> hai lần liền:</p>
<pre><code class="language-java">var p = new Thread(() -&gt; {
    q.lock.lock();                          // giữ khoá suốt cả hai lần put
    try { q.put("job-1"); q.put("job-2"); }
    catch (InterruptedException e) { return; }
    finally { q.lock.unlock(); }
}, "producer");</code></pre>
<div class="out">B) ONE shared condition + signal()
  c1 took job-1
  after 500 ms: producer=WAITING c1=TERMINATED c2=WAITING size=0
  c2 interrupted, leaving
B) TWO conditions + signal()
  c1 took job-1
  c2 took job-2
  after 500 ms: producer=TERMINATED c1=TERMINATED c2=TERMINATED size=0
C) stress: 4 producers, 4 consumers, capacity 3</div>
<p>(Output của một lần chạy trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi.) Đọc theo từng bước: <code>put("job-1")</code> gọi dậy c1; <code>put("job-2")</code> thấy đầy nên producer vào cùng phòng chờ, <em>sau</em> c2. c1 lấy việc rồi <code>signal()</code> "còn chỗ" — nhưng người được gọi là c2, một consumer. c2 thấy rỗng, ngủ lại. Không còn ai gọi producer: hàng <code>size=0</code> mà producer vẫn <code>WAITING</code>. Đó là <strong>mất tín hiệu</strong> (lost wakeup). Hai cách sửa: hai Condition (tốt hơn), hoặc <code>signalAll()</code>.</p>
<p>Phần C của chương trình cho 4 producer và 4 consumer chạy trên bản đúng: tổng nhận được bằng tổng gửi. Một lần stress xanh không phải bằng chứng đúng — bằng chứng là lập luận về bất biến; xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">10.3 — Kiểm thử mã đồng thời</a>.</p>
<p>Nếu quên khôi phục interrupt thì sao? Với <code>put</code>/<code>take</code> hãy <strong>ném</strong> <code>InterruptedException</code> ra ngoài. Nếu buộc phải bắt (trong <code>Runnable</code>), gọi <code>Thread.currentThread().interrupt()</code> — xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">8.1 — Vòng đời Thread</a>.</p>

<h3>5. Hai luồng in xen kẽ</h3>
<p>Đề: luồng "odd" in số lẻ, luồng "even" in số chẵn, kết quả 1, 2, 3, 4… Liên tưởng: hai người chuyền một cây gậy tiếp sức; chỉ người cầm gậy được chạy. Gọi <code>start()</code> theo thứ tự không bảo đảm được gì — phải có <strong>biến lượt</strong> hoặc cây gậy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">odd</span><span class="lz-t">Đến lượt mình?</span><span class="lz-d">Chưa thì wait() — nhả monitor và ngủ.</span></div>
<div class="lz-step"><span class="lz-k">odd</span><span class="lz-t">In, tăng next</span><span class="lz-d">Rồi notifyAll(). Lúc này vẫn đang giữ monitor.</span></div>
<div class="lz-step"><span class="lz-k">even</span><span class="lz-t">Thức, giành lại monitor</span><span class="lz-d">Chỉ chạy tiếp được sau khi odd nhả (vào wait ở vòng sau).</span></div>
<div class="lz-step"><span class="lz-k">even</span><span class="lz-t">Kiểm lại trong while</span><span class="lz-d">Đúng lượt thì in; quá max thì thoát.</span></div>
</div>
<p><strong>Cách 1 — monitor</strong> (ổ khoá có sẵn trong mọi đối tượng, dùng qua <code>synchronized</code>). Viết theo "số dư" nên mở rộng được cho N luồng:</p>
<pre><code class="language-java">synchronized void run(int remainder, int threads) throws InterruptedException {
    while (true) {
        while (next &lt;= max &amp;&amp; next % threads != remainder) wait();
        if (next &gt; max) return;
        System.out.println("  " + Thread.currentThread().getName() + ": " + next);
        next++;
        notifyAll();
    }
}</code></pre>
<p><strong>Cách 2 — hai <code>Semaphore</code></strong> (bộ đếm giấy phép). Mỗi luồng chờ giấy phép của mình rồi trao giấy phép cho bên kia; không có biến dùng chung nào để canh:</p>
<pre><code class="language-java">static void semaphores(int max) throws InterruptedException {
    var oddTurn = new Semaphore(1);
    var evenTurn = new Semaphore(0);
    Thread odd = new Thread(() -&gt; loop(1, max, oddTurn, evenTurn), "odd");
    Thread even = new Thread(() -&gt; loop(2, max, evenTurn, oddTurn), "even");
    even.start(); odd.start();                 // start cái nào trước cũng được
    odd.join(); even.join();
}
static void loop(int first, int max, Semaphore mine, Semaphore other) {
    for (int n = first; n &lt;= max; n += 2) {
        mine.acquireUninterruptibly();
        System.out.println("  " + Thread.currentThread().getName() + ": " + n);
        other.release();
    }
}</code></pre>
<div class="out">monitor, 2 threads:
  odd: 1
  even: 2
  odd: 3
  even: 4
  odd: 5
  even: 6
semaphores:
  odd: 1
  even: 2
  odd: 3
  even: 4
  odd: 5
  even: 6
monitor, 3 threads:
  T1: 1
  T2: 2
  T3: 3
  T1: 4
  T2: 5
  T3: 6
  T1: 7</div>
<p>Vì sao thoát được sạch? Luồng in số cuối đã <code>notifyAll()</code>; luồng đang ngủ thức dậy, vòng trong thấy <code>next &gt; max</code> nên bỏ <code>wait</code>, rồi <code>return</code>. Thiếu điều kiện <code>next &lt;= max</code> trong vòng <code>while</code>, một luồng có thể ngủ mãi và <code>join()</code> treo. Với 3 luồng trở lên mà đổi sang <code>notify()</code>, bạn không chọn được ai thức; nếu người thức không đúng lượt, họ ngủ lại và có thể không còn ai gọi tiếp.</p>
<p><strong>Bên trong JVM.</strong> Biên dịch rồi soi bytecode:</p>
<pre><code class="language-bash">javac -d build 04-chan-le.java
javap -c -p -cp build 'OddEven$MonitorPrinter'</code></pre>
<div class="out">      22: invokevirtual #16                 // Method java/lang/Object.wait:()V
…
      25: goto          0
…
      72: invokevirtual #45                 // Method java/lang/Object.notifyAll:()V</div>
<p><code>goto 0</code> chính là vòng lặp kiểm lại. Phương thức <code>synchronized</code> không có lệnh <code>monitorenter</code>; thêm <code>-v</code> sẽ thấy nó chỉ mang một cờ:</p>
<div class="out">  synchronized void run(int, int) throws java.lang.InterruptedException;
    descriptor: (II)V
    flags: (0x0020) ACC_SYNCHRONIZED
    Code:</div>
<p>Còn <code>Condition.await()</code> thì nằm hẳn trong mã Java, hàm <code>await</code> của <code>AbstractQueuedSynchronizer.java</code> — chú ý <code>enableWait</code> nhả khoá và trả về số lần giữ để sau này lấy lại đúng số đó:</p>
<pre><code class="language-java">public final void await() throws InterruptedException {
    if (Thread.interrupted())
        throw new InterruptedException();
    ConditionNode node = newConditionNode();
    if (node == null)
        return;
    int savedState = enableWait(node);
    // ...</code></pre>
<p>Chi tiết monitor: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3 — synchronized từ bên trong</a>. So với Node.js: JavaScript trên một event loop (vòng sự kiện, một luồng chạy mã của bạn) không cần bài này, hai hàm <code>async</code> chuyền lượt bằng Promise là đủ. Java có nhiều luồng chạy thật song song trên cùng bộ nhớ, nên phải tự nói rõ ai được đi và ghi của ai được ai nhìn thấy.</p>

<h3>6. Token bucket an toàn đa luồng</h3>
<p>Liên tưởng: thùng chứa tối đa 3 vé; cứ đều đặn có 2 vé mới rơi vào mỗi giây; mỗi request lấy 1 vé, hết vé thì bị từ chối (HTTP 429 Too Many Requests — gửi quá nhiều). Nhờ có thùng, một cụm request dồn dập (burst) vẫn qua được tới mức sức chứa, còn tốc độ lâu dài bị chặn ở tốc độ nạp.</p>
<p>Không cần luồng nền đi nạp vé. <strong>Nạp lười</strong>: mỗi lần có người hỏi, tính xem từ lần trước tới giờ đáng được thêm bao nhiêu.</p>
<pre><code class="language-java">private final long capacity;
private final double perNano;
private final LongSupplier clock;          // tiêm từ ngoài, để test điều khiển được thời gian
private final ReentrantLock lock = new ReentrantLock();
private double tokens;
private long last;

TokenBucket(long capacity, double perSecond, LongSupplier clock) {
    if (capacity &lt;= 0 || perSecond &lt;= 0) throw new IllegalArgumentException();
    this.capacity = capacity;
    this.perNano = perSecond / 1e9;
    this.clock = clock;
    this.tokens = capacity;
    this.last = clock.getAsLong();
}</code></pre>
<pre><code class="language-java">boolean tryAcquire() {
    lock.lock();
    try {
        long now = clock.getAsLong();
        tokens = Math.min(capacity, tokens + (now - last) * perNano);   // nạp lười: chỉ tính khi có người hỏi
        last = now;
        if (tokens &lt; 1) return false;
        tokens -= 1;
        return true;
    } finally { lock.unlock(); }
}</code></pre>
<p>Gõ từ tệp trắng thì đừng bỏ qua constructor (hàm khởi tạo): nó quyết định ba việc.</p>
<table><thead><tr><th>Dòng</th><th>Ý nghĩa</th><th>Làm sai thì sao</th></tr></thead><tbody>
<tr><td><code>perNano = perSecond / 1e9</code></td><td>Đồng hồ đếm nano giây, nên tốc độ phải đổi ra số vé mỗi nano giây. Với 2 vé/giây, 500 ms là 500.000.000 ns, tích được đúng 1 vé</td><td>Dùng thẳng <code>perSecond</code> thì nạp nhanh gấp một tỉ lần</td></tr>
<tr><td><code>tokens = capacity</code></td><td>Thùng bắt đầu <em>đầy</em>, nên cụm request đầu tiên được nhận</td><td>Bắt đầu bằng 0 thì từ chối ngay những request đầu tiên</td></tr>
<tr><td><code>last = clock.getAsLong()</code></td><td>Thời gian được tính từ lúc tạo thùng</td><td>Để <code>last = 0</code> là sai khi dùng <code>System::nanoTime</code>: gốc của nó tuỳ ý, giá trị có thể âm. Giá trị dương lớn thì lỗi bị che (thùng chỉ đầy lên); giá trị âm thì <code>tokens</code> tụt sâu dưới 0 và mọi request bị từ chối rất lâu</td></tr>
</tbody></table>
<p>Câu kiểm ở đầu chặn <code>capacity</code> hoặc <code>perSecond</code> bằng 0 hay âm. Trong ứng dụng thật, bạn tạo bằng <code>new TokenBucket(3, 2, System::nanoTime)</code>.</p>
<p>Ba quyết định phải nói ra: (1) đo khoảng thời gian bằng <code>System::nanoTime</code> (đồng hồ chỉ tiến), không bằng giờ hệ thống vốn có thể bị chỉnh lùi; (2) đồng hồ là <code>LongSupplier</code> truyền từ ngoài, nên test "10 giây sau" chạy tức thì; (3) đọc, nạp, kiểm, trừ nằm trong <em>một</em> khoá. Chạy với đồng hồ giả:</p>
<div class="out">correct bucket (capacity 3, 2/s, fake clock):
  t=0ms -&gt; OK
  t=0ms -&gt; OK
  t=0ms -&gt; OK
  t=0ms -&gt; 429
  t=400ms -&gt; 429
  t=500ms -&gt; OK
  t=600ms -&gt; 429
  t=10000ms -&gt; OK
  t=10000ms -&gt; OK
  t=10000ms -&gt; OK
  t=10000ms -&gt; 429</div>
<p>Đọc các mốc: ở 400 ms mới tích được 0,8 vé nên vẫn từ chối; 500 ms đủ 1 vé. Sau khi nghỉ lâu, thùng chỉ đầy tới 3 chứ không dồn thành gần 19 vé — đó là việc của <code>Math.min</code>.</p>
<p>Hai lỗi hay gặp. Lỗi thứ nhất trông rất vô hại — dùng số nguyên:</p>
<pre><code class="language-java">static final class TruncatingBucket {
    long tokens = 0, lastMs = 0;
    boolean tryAcquire(long nowMs) {
        tokens = Math.min(5, tokens + (nowMs - lastMs) * 5 / 1000);   // 5 token mỗi giây
        lastMs = nowMs;
        if (tokens == 0) return false;
        tokens--;
        return true;
    }
}</code></pre>
<p>Lỗi thứ hai là không khoá. Chương trình dùng <code>CyclicBarrier</code> (rào chắn: đủ người mới cho đi) để <em>ép</em> 8 luồng cùng qua câu <code>if</code> trước khi ai kịp trừ:</p>
<div class="out">truncating bucket, 1 call every 100 ms for 10 s: accepted=0
no lock, 8 threads, 1 token (forced interleaving):
  tokens left = -7
  accepted = 8
locked, 8 threads x 1000 calls, frozen clock: accepted=100</div>
<p>Dòng đầu (thùng này bắt đầu rỗng): gọi mỗi 100 ms thì <code>100 * 5 / 1000</code> bằng 0 (chia số nguyên), mà <code>lastMs</code> vẫn bị dời, nên thùng <strong>không bao giờ</strong> được nạp — client nào gọi dày như vậy sẽ bị từ chối mãi mãi. Đoạn giữa: 1 vé nhưng 8 request được nhận. Dòng cuối: bản có khoá, đồng hồ đứng yên, 8000 lần gọi, đúng 100 lần được nhận.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Bộ giới hạn thường giữ một thùng cho mỗi khoá (IP, tài khoản). Kẻ tấn công đổi khoá liên tục (header giả mạo, tài khoản rác) để (a) luôn được thùng mới đầy và (b) làm <code>Map</code> các thùng phình tới hết heap. Đây là hai vấn đề khác nhau, cần cách phòng khác nhau.</p></div>
<p><strong>Chống (b), phình heap:</strong> đặt trần số khoá và đuổi bớt. Trần <em>không</em> chặn được (a), và LRU có trần kiểu đơn giản (mục 2) còn mở thêm một lỗ: kẻ tấn công bơm khoá rác cho tới khi thùng <em>đang cạn</em> của chính họ bị đẩy ra, lần gọi sau với khoá đó nhận một thùng mới đầy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Làm cạn</span><span class="lz-d">Khoá A tiêu hết vé và đang bị từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bơm khoá rác</span><span class="lz-d">Khoá mới ùa vào cho đầy trần; LRU bỏ A.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Quay lại</span><span class="lz-d">A lại là khoá lạ, nên được thùng đầy.</span></div>
</div>
<p>Chỉ đuổi an toàn thùng đã nhàn đủ lâu để nạp đầy lại: thời gian nhàn ≥ capacity / tốc độ nạp (ở đây 3 / 2 mỗi giây = 1,5 giây). Lúc đó thùng tạo mới giống hệt thùng vừa bỏ. Nếu đã chạm trần mà chưa thùng nào nhàn lâu như vậy, đừng đuổi một thùng đang cạn: hãy từ chối khoá mới, hoặc dồn mọi khoá mới vào một thùng chung.</p>
<p><strong>Chống (a), xin thùng mới:</strong> dùng khoá khó giả (tài khoản đã xác thực, hoặc IP do proxy của mình ghi, không bao giờ là header client tự gửi) <em>và</em> thêm một giới hạn chung/toàn cục, tức một thùng nữa mà mọi request đều phải qua, bất kể khoá. Tài khoản có thể bị đăng ký hàng loạt và kẻ tấn công có thể có nhiều IP, nên thùng toàn cục là lớp vẫn còn giữ được. Cái giá: lúc bị tấn công, nó có thể từ chối cả người dùng thật.</p>
<p>Nếu chạy 3 bản ứng dụng sau load balancer thì sao? Mỗi JVM có thùng riêng nên tổng hạn mức nhân lên theo số bản. Cần kho chung, thường là <a href="/courses/redis">Redis</a> với thao tác nguyên tử, hoặc chặn ở gateway. Xem thêm <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">spring-boot 10.5 — Giới hạn tần suất</a>.</p>

<h3>7. Mini HashMap có resize</h3>
<p>Liên tưởng: dãy tủ đồ đánh số. Mã băm cho biết mở tủ nào; hai món cùng tủ thì móc thành chuỗi; tủ chật quá thì mua dãy tủ gấp đôi và chia lại đồ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2 — HashMap từ mã nguồn</a> (trộn băm, chỉ số <code>(n − 1) &amp; hash</code>, tách lo/hi, cây hoá) và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-load-factor">CSD201 7.4 — Hệ số tải</a>. Ở đây là bản rút gọn viết được trong buổi phỏng vấn: đủ <code>get/put/remove/size/resize</code> và khoá <code>null</code>, <em>không</em> cây hoá.</p></div>
<p>Hàm trộn băm chép đúng ý của JDK (<code>HashMap.java</code>, hàm <code>hash</code>):</p>
<pre><code class="language-java">static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
}</code></pre>
<p>Phần tìm và đọc:</p>
<pre><code class="language-java">private static int hash(Object key) {
    int h;
    return key == null ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16);
}
private Node&lt;K, V&gt; find(Object key) {
    int h = hash(key);
    for (Node&lt;K, V&gt; n = table[h &amp; (table.length - 1)]; n != null; n = n.next)
        if (n.hash == h &amp;&amp; Objects.equals(n.key, key)) return n;
    return null;
}
V get(Object key) { Node&lt;K, V&gt; n = find(key); return n == null ? null : n.value; }
int size() { return size; }</code></pre>
<p><code>put</code> và <code>remove</code>:</p>
<pre><code class="language-java">V put(K key, V value) {
    Node&lt;K, V&gt; n = find(key);
    if (n != null) { V old = n.value; n.value = value; return old; }
    int h = hash(key), i = h &amp; (table.length - 1);
    table[i] = new Node&lt;&gt;(h, key, value, table[i]);
    if (++size &gt; table.length * 3 / 4) resize();
    return null;
}</code></pre>
<pre><code class="language-java">V remove(Object key) {
    int h = hash(key), i = h &amp; (table.length - 1);
    for (Node&lt;K, V&gt; n = table[i], prev = null; n != null; prev = n, n = n.next) {
        if (n.hash == h &amp;&amp; Objects.equals(n.key, key)) {
            if (prev == null) table[i] = n.next; else prev.next = n.next;
            size--;
            return n.value;
        }
    }
    return null;
}</code></pre>
<p><code>resize</code>: sức chứa là luỹ thừa của 2, nên khi nhân đôi, một khoá ở ngăn <code>i</code> chỉ có thể ở lại <code>i</code> hoặc sang <code>i + oldCap</code>, tuỳ một bit <code>hash &amp; oldCap</code>. Không gọi lại <code>hashCode()</code> vì nút đã lưu <code>hash</code>.</p>
<pre><code class="language-java">private void resize() {
    Node&lt;K, V&gt;[] old = table;
    int oldCap = old.length;
    table = (Node&lt;K, V&gt;[]) new Node[oldCap * 2];
    for (int i = 0; i &lt; oldCap; i++) {
        for (Node&lt;K, V&gt; n = old[i], next; n != null; n = next) {
            next = n.next;                       // cất lại trước khi ghi đè
            int j = (n.hash &amp; oldCap) == 0 ? i : i + oldCap;
            n.next = table[j];
            table[j] = n;
        }
    }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">4 ngăn, khoá 1, 5, 9 cùng ngăn 1</span><span class="lz-d">Mục thứ 4 làm size vượt ngưỡng 3.</span></div>
<div class="lz-step"><span class="lz-k">Cấp mảng mới</span><span class="lz-t">8 ngăn</span><span class="lz-d">Duyệt từng chuỗi cũ, cất next trước khi ghi đè.</span></div>
<div class="lz-step"><span class="lz-k">Chia</span><span class="lz-t">bit 4 bằng 0 → ngăn 1; bằng 1 → ngăn 5</span><span class="lz-d">1 và 9 ở lại, 5 chuyển đi.</span></div>
</div>
<div class="out">before: cap=4 size=3  [1]=9&gt;5&gt;1
after:  cap=8 size=4  [1]=1&gt;9  [5]=5&gt;13
random test: ops=200000 seed=7 size=1561 mismatches=0</div>
<p>Chú ý thứ tự trong chuỗi bị đảo (<code>9&gt;5&gt;1</code> thành <code>1&gt;9</code>) vì bản mini chèn vào <em>đầu</em> chuỗi cho ngắn. <code>HashMap</code> của JDK nối vào cuối và giữ nguyên thứ tự khi tách. Nó cũng chưa chặn sức chứa tối đa như JDK. Nói ra những khác biệt này là điểm cộng. Dòng cuối là kiểm thử đối chiếu 200.000 thao tác, có cả khoá <code>null</code>: không lệch lần nào.</p>
<p>Lỗi kinh điển ở dòng tính chỉ số — dùng <code>%</code> hoặc <code>Math.abs</code>. Có chuỗi mà mã băm đúng bằng số <code>int</code> nhỏ nhất:</p>
<div class="out">hashCode = -2147483648
h % 16           = 0
Math.abs(h)      = -2147483648
Math.abs(h) % 10 = -8
h &amp; (16 - 1)     = 0</div>
<p><code>Math.abs</code> của số nhỏ nhất vẫn âm (không có số dương tương ứng trong <code>int</code>), nên <code>Math.abs(h) % 10</code> ra <code>-8</code>: dùng làm chỉ số mảng là <code>ArrayIndexOutOfBoundsException</code>. Phép <code>&amp; (n - 1)</code> không bao giờ âm. Nếu cần số ngăn không phải luỹ thừa của 2, dùng <code>Math.floorMod(h, n)</code>.</p>
<p>Nếu đổi trường làm khoá sau khi <code>put</code> thì sao? Nút vẫn giữ <code>hash</code> cũ, <code>get</code> tìm ở ngăn khác và trả <code>null</code>. Dùng khoá bất biến (immutable — không đổi được sau khi tạo). Bản mini cũng <em>không</em> an toàn đa luồng; cần an toàn thì nói tới <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">ConcurrentHashMap</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong phỏng vấn bạn tự viết; trong dự án thì <strong>đừng</strong>. Khi review code (đọc soát mã), một bản cache hay hàng đợi tự chế thường bị hỏi "sao không dùng thư viện?".</p>
<table><thead><tr><th>Nhu cầu</th><th>Thường dùng</th><th>Phải chốt khi cấu hình</th></tr></thead><tbody>
<tr><td>Cache trong bộ nhớ</td><td>Thư viện cache (ví dụ Caffeine), Spring Cache</td><td>Trần kích thước, thời gian sống, tỉ lệ trúng (hit rate)</td></tr>
<tr><td>Hàng việc giữa các luồng</td><td><code>ArrayBlockingQueue</code>, hàng đợi của <code>ThreadPoolExecutor</code></td><td>Sức chứa hữu hạn, chính sách khi đầy</td></tr>
<tr><td>Giới hạn tốc độ</td><td>Gateway/nginx, Resilience4j, Bucket4j</td><td>Giới hạn theo khoá nào, nhiều bản chạy thì chia sẻ ra sao</td></tr>
<tr><td>Bảng băm</td><td><code>HashMap</code>, <code>ConcurrentHashMap</code></td><td>Sức chứa ban đầu khi biết trước số phần tử</td></tr>
</tbody></table>
<p>Quy ước nên đề xuất: <code>unlock()</code> luôn trong <code>finally</code>; <code>await</code>/<code>wait</code> luôn trong <code>while</code>; mọi hàng đợi và cache có trần; đặt tên luồng để thread dump (ảnh chụp mọi luồng, lấy bằng <code>jcmd &lt;pid&gt; Thread.print</code>) đọc được. Tình huống OJT: dịch vụ Spring Boot trong Docker "treo", dump cho thấy hàng chục luồng <code>WAITING (parking)</code> ở cùng một Condition. <strong>Riêng dấu hiệu này chưa phải lỗi.</strong> Worker đang rảnh của thread pool trông y hệt: chúng chờ trong <code>take()</code> trên Condition <code>notEmpty</code> cho tới khi có việc.</p>
<table><thead><tr><th>Bạn nhìn</th><th>Pool rảnh (bình thường)</th><th>Nghi mất tín hiệu</th></tr></thead><tbody>
<tr><td>Hàng đợi</td><td>Rỗng</td><td>Consumer chờ dù hàng đợi còn việc, hoặc producer chờ dù còn chỗ trống</td></tr>
<tr><td>Request</td><td>Không có cái nào đang đợi, hoặc cái mới vẫn được phục vụ</td><td>Đang đợi và không tiến</td></tr>
<tr><td>Nhiều dump cách nhau vài giây</td><td>Có thể không đổi khi không có tải</td><td>Vẫn các luồng đó đứng nguyên chỗ trong khi còn việc chờ</td></tr>
<tr><td>Stack của luồng</td><td><code>take</code> được gọi từ <code>ThreadPoolExecutor.getTask</code>: worker đang xin việc tiếp theo</td><td><code>put</code>, hoặc <code>await</code> trong mã của bạn, giữa lúc đang xử lý việc</td></tr>
</tbody></table>
<p>Đọc các dấu hiệu cùng nhau: worker đỗ ở <code>getTask</code> vẫn đáng nghi nếu hàng đợi của pool đó còn task. Dump không cho biết độ dài hàng đợi, nên hãy xem số đo (metrics) của pool hoặc ghi log kích thước. Chỉ khi bằng chứng nghiêng về cột phải mới hỏi "ai có trách nhiệm signal?".</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (fresher) — "Vì sao nút trong LRU phải lưu cả khoá?"</strong> Trả lời mẫu: lúc đuổi, tôi đi từ danh sách (<code>tail.prev</code>) và phải xoá đúng mục trong map; map chỉ xoá theo khoá. <em>Đào sâu: "Vì sao danh sách đôi mà không phải đơn?"</em> — tháo một nút ở giữa cần biết nút trước nó; danh sách đơn phải duyệt O(n). <em>Lỗi hay gặp:</em> dùng <code>ArrayList</code> lưu thứ tự rồi <code>remove(key)</code>, thành O(n).</p>
<p><strong>Câu 2 (fresher) — "wait() khác sleep() thế nào trong bài in chẵn lẻ?"</strong> Trả lời mẫu: <code>wait()</code> nhả monitor của đối tượng và chờ được gọi; <code>sleep()</code> không nhả khoá nào. <em>Đào sâu: "Vì sao thay bằng sleep(100) vẫn là sai dù chạy ra đúng?"</em> — thứ tự khi đó dựa vào đoán thời gian, không có gì bảo đảm. <em>Lỗi hay gặp:</em> gọi <code>wait()</code> ngoài <code>synchronized</code> (ném <code>IllegalMonitorStateException</code>).</p>
<p><strong>Câu 3 (1–2 năm) — "Có signalAll() rồi thì cần gì hai Condition?"</strong> Trả lời mẫu: một Condition + <code>signalAll</code> đúng nhưng đánh thức cả những luồng chắc chắn sẽ ngủ lại; hai Condition cho phép gọi đúng một người đúng loại. <em>Đào sâu: "Khi nào signal() là đủ?"</em> — mọi người chờ trên Condition đó chờ cùng một điều kiện, và một sự kiện chỉ đủ cho một người đi tiếp. <em>Lỗi hay gặp:</em> nói "signal nhanh hơn" mà không nêu điều kiện an toàn.</p>
<p><strong>Câu 4 (1–2 năm) — "Test bộ giới hạn tốc độ thế nào mà không chậm và không chập chờn?"</strong> Trả lời mẫu: tiêm đồng hồ, tăng giờ giả, so từng kết quả; test đồng thời thì đóng băng đồng hồ và đòi số lần nhận đúng bằng sức chứa. <em>Đào sâu: "Test đồng thời xanh đã đủ chưa?"</em> — chưa, race có thể không lộ; cần lập luận về khoá, hoặc công cụ như jcstress. <em>Lỗi hay gặp:</em> <code>Thread.sleep</code> rồi assert con số chính xác.</p>
<p><strong>Câu 5 (3–4 năm) — "LRU một khoá bị tranh chấp nặng, bạn làm gì?"</strong> Trả lời mẫu: đo trước (JFR, sự kiện chờ khoá). Nếu đúng là khoá, chia N mảnh theo mã băm, mỗi mảnh một LRU và một khoá; đổi lại thứ tự LRU chỉ đúng trong từng mảnh và trần toàn cục chỉ gần đúng. Hoặc dùng thư viện cache đã giải bài này. <em>Đào sâu: "Sao không thay bằng ConcurrentHashMap là xong?"</em> — map an toàn nhưng không giữ thứ tự dùng; ghép map đó với danh sách riêng thì phải giữ hai cấu trúc nhất quán, lại cần phối hợp. <em>Lỗi hay gặp:</em> hứa "lock-free" mà không mô tả được cách giữ bất biến.</p>
<p>Ngân hàng câu hỏi lý thuyết cùng mức nằm ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>; buổi phỏng vấn thử 60 phút ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a>. <strong>🛠 Với CTCache:</strong> LRU, token bucket và hàng đợi này là ba mảnh bạn kể được khi được hỏi về dự án; mốc nộp ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">Lab chương 13</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chọn LRU. Đặt hẹn giờ 20 phút, viết từ tệp trắng, vừa viết vừa ghi âm lời giải thích. Dán lại đoạn kiểm thử đối chiếu (seed 42) của <code>02-lru-tu-cai.java</code> vào bản của bạn.</li>
<li>Trong bản của bạn, cố ý xoá dòng <code>index.remove(victim.key)</code>. Đoán trước số <code>mismatches</code> có khác 0 không, rồi chạy.</li>
<li>Chạy <code>03-hang-doi-gioi-han.java</code> và giải thích bằng lời vì sao dòng B "ONE shared condition" kết thúc với <code>producer=WAITING</code>.</li>
<li>Trong <code>05-token-bucket.java</code>, thêm <code>tryAcquire(int n)</code> (lấy n vé hoặc không lấy gì), từ chối <code>n &lt;= 0</code>, test bằng đồng hồ giả.</li>
<li>Trong <code>06-mini-hashmap.java</code>, thêm <code>containsKey</code> đúng cả khi giá trị là <code>null</code>.</li>
</ol><p><strong>Đạt khi:</strong> bản LRU của bạn in <code>mismatches=0</code>; với thùng 3 vé đầy, <code>tryAcquire(4)</code> trả <code>false</code> và ngay sau đó <code>tryAcquire(3)</code> trả <code>true</code>; <code>containsKey(k)</code> trả <code>true</code> sau <code>put(k, null)</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LRU (bỏ mục lâu không dùng nhất)</span><span class="v">Chính sách đuổi: hết chỗ thì bỏ mục có lần dùng cuối cũ nhất.</span></div>
<div class="kv"><span class="k">Invariant (bất biến của cấu trúc)</span><span class="v">Điều luôn đúng mỗi khi khoá được nhả.</span></div>
<div class="kv"><span class="k">Bounded blocking queue (hàng đợi chặn có giới hạn)</span><span class="v">Đầy thì put chờ, rỗng thì take chờ.</span></div>
<div class="kv"><span class="k">Condition (hàng chờ có điều kiện)</span><span class="v">Phòng chờ gắn với một Lock, dùng await/signal.</span></div>
<div class="kv"><span class="k">Lost wakeup (mất tín hiệu)</span><span class="v">Tín hiệu tới nhầm người hoặc không ai nhận, người cần thức ngủ mãi.</span></div>
<div class="kv"><span class="k">Token bucket (thùng thẻ)</span><span class="v">Giới hạn tốc độ cho phép dồn cụm tới sức chứa.</span></div>
<div class="kv"><span class="k">Differential test (kiểm thử đối chiếu)</span><span class="v">So bản của mình với bản chuẩn trên cùng dữ liệu ngẫu nhiên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nói hợp đồng và bất biến trước, code sau; dòng nào nguy hiểm thì nói lý do.</li>
<li>LRU access-order: <code>get</code> sửa danh sách, nên không dùng khoá đọc.</li>
<li>Chờ điều kiện luôn trong <code>while</code>; hai loại người chờ thì hai Condition.</li>
<li>In xen kẽ cần biến lượt hoặc cây gậy semaphore, không dựa vào thứ tự <code>start()</code>.</li>
<li>Token bucket: nạp lười, đồng hồ đơn điệu tiêm được, một khoá cho cả đọc–nạp–trừ.</li>
<li>Mini HashMap: lưu <code>hash</code> trong nút, tính chỉ số bằng <code>&amp;</code>, tách lo/hi khi resize, kiểm bằng đối chiếu.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Condition.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — Condition</span><span class="lc-sub">Đọc phần ví dụ bộ đệm giới hạn và ghi chú về spurious wakeup.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — LinkedHashMap</span><span class="lc-sub">Quy định chính thức về access-order, removeEldestEntry và việc get là sửa cấu trúc.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — Semaphore</span><span class="lc-sub">Giấy phép, acquire/release, và vì sao luồng khác luồng lấy vẫn release được.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.5 — Mock interview: a 60-minute Java Core round with a script, a scoring sheet and self-recording|||13.5 — Phỏng vấn thử: vòng Java Core 60 phút có kịch bản, phiếu chấm và tự ghi hình",
      slug: "jvc-13-5-phong-van-thu",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy một vòng phỏng vấn thử Java Core 60 phút: kịch bản theo cấp độ, phiếu chấm từng câu, kể sự cố theo STAR, tự ghi hình và kế hoạch ôn 2 tuần.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.5 — Mock interview: 60-minute Java Core round, score sheet, self-recording|||13.5 — Phỏng vấn thử: vòng Java Core 60 phút có kịch bản, phiếu chấm và tự ghi hình
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.5 · Mock interview</span>
<h2>A mock interview only helps when it is timed, someone asks “why”, a score sheet exists and a recording lets you look back</h2>
<p class="lead">This lesson gives you a 60-minute Java Core round you can run today: scripts for three levels, a live-coding task, a per-question score sheet, a way to tell incidents, self-recording and a 14-day plan.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">STAR stories (2.2)</a>: tell it as Situation, Task, Action, Result, say “I” for your own work and use only numbers you can trace. The interview course also has a <a href="/courses/interview-prep/learn?lessonSlug=pv-4-6-lab-mock-backend">45-minute backend mock (4.6)</a> and a <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">45-minute backend/DevOps mock with self-recording (9.1)</a>. This lesson does only <strong>Java Core</strong>, down to the JVM and concurrency.</p></div>
<p>Think of a driving test. Reading the rules many times is not the same as sitting in the car with an examiner beside you and a clock running. Interviews are alike: knowing an answer is not the same as saying it in two minutes while nervous. A mock interview is that practice drive.</p>
<p>One warning first: the script, timings, scale and pass mark below are <strong>defined by this lesson for self-practice</strong>. They are no company’s standard. A real round may be shorter, longer, or have no coding.</p>

<h3>The 60-minute map</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">00–05 · Warm-up</div><div class="lz-nsub">A 90-second introduction and one project. No knowledge score.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">05–20 · A. JVM and collections</div><div class="lz-nsub">4 questions, each with at least one “why”. 30 points.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">20–32 · B. Concurrency</div><div class="lz-nsub">3 questions. 25 points.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">32–47 · C. Live coding</div><div class="lz-nsub">One 15-minute task, talking while coding. 25 points.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">47–55 · D. Incident or trade-off</div><div class="lz-nsub">One STAR story, then probing. 15 points.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">55–60 · E. Your turn</div><div class="lz-nsub">Your questions and the closing. 5 points.</div></div></div></div>
<p>You need two roles. The <strong>interviewer</strong> is a friend: they need not know Java well, only read questions, keep time, ask “why?” and take notes. The <strong>candidate</strong> is you. With no friend, play both: print the script, time yourself on your phone, and <em>never pause</em>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">Print the script</span><span class="lz-d">Run the question picker without looking at answers.</span></div><div class="lz-step"><span class="lz-k">During</span><span class="lz-t">Record and time</span><span class="lz-d">No Google, no AI, no pausing.</span></div><div class="lz-step"><span class="lz-k">Right after</span><span class="lz-t">Guess your score</span><span class="lz-d">Write your impression before rewatching.</span></div><div class="lz-step"><span class="lz-k">Next day</span><span class="lz-t">Rewatch and score</span><span class="lz-d">Compare with the model answers in 13.1–13.3 and run the sheet.</span></div></div>
<h3>Step by step: draw questions by level</h3>
<p>If you pick the questions, you pick the ones you like. So let the program draw. It selects randomly from banks <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>. The <code>seed</code> argument lets two people get the same paper. <code>13.2 q7</code> means lesson 13.2, question 7. Block A draws 2 JVM questions and then 2 collections questions (only the <code>junior</code> pool includes both generics and streams; <code>senior</code> includes generics but no streams; <code>fresher</code> is collections only), so every paper touches both areas.</p>

<pre><code class="language-java">import java.util.*;

class MockScript {
    record Draw(int pick, List&lt;String&gt; pool) {}
    record Block(int from, int to, String name, List&lt;Draw&gt; draws) {}

    public static void main(String[] args) {
        String level = args.length &gt; 0 ? args[0] : "junior";
        long seed = args.length &gt; 1 ? Long.parseLong(args[1]) : 1;
        // "13.2 q7" = lesson 13.2, question 7
        // block A draws 2 questions from each of these two pools
        List&lt;String&gt; jvm, coll, conc;
        switch (level) {
            case "fresher" -&gt; {
                jvm = ids("13.1", 1, 2, 4, 6, 7);
                coll = ids("13.1", 19, 21, 22);
                conc = ids("13.2", 18, 19, 21, 24);
            }
            case "junior" -&gt; {
                jvm = ids("13.1", 4, 6, 7);
                coll = ids("13.2", 1, 2, 4, 7, 8, 11, 14, 16);
                conc = ids("13.2", 19, 20, 21, 22, 23, 25);
            }
            case "senior" -&gt; {
                jvm = ids("13.3", 15, 16, 17, 18, 21, 22);
                coll = ids("13.2", 3, 4, 5, 8, 9, 13);
                conc = ids("13.3", 1, 4, 6, 8, 11, 14, 23);
            }
            default -&gt; throw new IllegalArgumentException("fresher | junior | senior");
        }
        var plan = List.of(
            new Block(0, 5, "Warm-up: introduce yourself, one project", List.of()),
            new Block(5, 20, "A. JVM and collections", List.of(new Draw(2, jvm), new Draw(2, coll))),
            new Block(20, 32, "B. Concurrency", List.of(new Draw(3, conc))),
            new Block(32, 47, "C. Live coding: hit counter with top-K", List.of()),
            new Block(47, 55, "D. One incident or trade-off (STAR)", List.of()),
            new Block(55, 60, "E. Your questions, closing", List.of()));

        var random = new Random(seed);
        System.out.println("level=" + level + " seed=" + seed);
        for (Block b : plan) {
            System.out.printf("%02d-%02d  %s%n", b.from(), b.to(), b.name());
            for (Draw d : b.draws()) {
                var copy = new ArrayList&lt;&gt;(d.pool());
                Collections.shuffle(copy, random);
                for (String q : copy.subList(0, d.pick())) System.out.println("         ask " + q);
            }
        }
    }

    static List&lt;String&gt; ids(String lesson, int... numbers) {
        return Arrays.stream(numbers).mapToObj(n -&gt; lesson + " q" + n).toList();
    }
}</code></pre>
<pre><code class="language-bash">java 01-script.java junior 7
java 01-script.java senior 2</code></pre>
<p>A 1–2 year paper (<code>junior 7</code>):</p>

<div class="out">level=junior seed=7
00-05  Warm-up: introduce yourself, one project
05-20  A. JVM and collections
         ask 13.1 q4
         ask 13.1 q7
         ask 13.2 q1
         ask 13.2 q2
20-32  B. Concurrency
         ask 13.2 q20
         ask 13.2 q21
         ask 13.2 q23
32-47  C. Live coding: hit counter with top-K
47-55  D. One incident or trade-off (STAR)
55-60  E. Your questions, closing</div>
<p>A 3–4 year paper (<code>senior 2</code>):</p>

<div class="out">level=senior seed=2
00-05  Warm-up: introduce yourself, one project
05-20  A. JVM and collections
         ask 13.3 q22
         ask 13.3 q15
         ask 13.2 q8
         ask 13.2 q5
20-32  B. Concurrency
         ask 13.3 q1
         ask 13.3 q23
         ask 13.3 q8
32-47  C. Live coding: hit counter with top-K
47-55  D. One incident or trade-off (STAR)
55-60  E. Your questions, closing</div>
<h3>Scripts by level: what the interviewer listens for</h3>
<table><thead><tr><th>Level</th><th>What parts A and B test</th><th>Typical follow-ups</th><th>Coding (part C)</th><th>Part D</th></tr></thead><tbody><tr><td>Fresher</td><td>A correct definition, one layer of mechanism</td><td>“Why?”, “Give a runnable example”</td><td><code>hit</code> and <code>top</code> correct on one thread</td><td>A hard bug in a school project</td></tr><tr><td>1–2 years</td><td>How it works inside, when it breaks</td><td>“What if two threads enter?”</td><td>Thread safe, with a multi-thread test</td><td>A bug you found through evidence (log, dump)</td></tr><tr><td>3–4 years</td><td>A decision, evidence and cost</td><td>“How did you measure?”, “When would you change your mind?”</td><td>Also: complexity, memory bound, reads are not a snapshot</td><td>A trade-off with at least two options</td></tr></tbody></table>
<p>Your goal is the 3–4 year level. Still, go in order: pass fresher first. And never claim experience you lack; “I reproduced it with a small program” is honest and still strong.</p>

<p>Each question in A and B climbs a ladder. The interviewer goes up until you cannot answer. Your score is the highest rung you stand on firmly.</p>

<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Rung 4 · trade-off</span><span class="lz-v">“When is this the wrong choice? What instead?”</span></div><div class="lz-layer"><span class="lz-k">Rung 3 · evidence</span><span class="lz-v">“How do you know? What would you run or read?”</span></div><div class="lz-layer"><span class="lz-k">Rung 2 · mechanism</span><span class="lz-v">“What does it do inside?”</span></div><div class="lz-layer"><span class="lz-k">Rung 1 · definition</span><span class="lz-v">“What is it?”</span></div></div>
<h3>Predict the output: three 3-minute puzzles</h3>
<p>Interviewers often show code and ask “what does it print?”. Use these when time is left over, or as homework. Rule: <strong>state the answer and the reason first, then run</strong>.</p>

<pre><code class="language-java">import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;

class Predict {
    public static void main(String[] args) throws Exception {
        // Puzzle 1: two ways of waiting for a lock
        Object monitor = new Object();
        var lock = new ReentrantLock();
        var a = new Thread(() -&gt; { synchronized (monitor) { } });
        var b = new Thread(() -&gt; { lock.lock(); lock.unlock(); });
        synchronized (monitor) {
            lock.lock();
            a.start();
            b.start();
            Thread.sleep(300);
            System.out.println("waits for synchronized  : " + a.getState());
            System.out.println("waits for ReentrantLock : " + b.getState());
            lock.unlock();
        }
        a.join();
        b.join();

        // Puzzle 2: the loader finds nothing
        var cache = new ConcurrentHashMap&lt;String, String&gt;();
        int[] loads = {0};
        for (int i = 0; i &lt; 3; i++) {
            cache.computeIfAbsent("user:404", k -&gt; { loads[0]++; return null; });
        }
        System.out.println("loader calls = " + loads[0] + ", size = " + cache.size());

        // Puzzle 3: null into two queues
        Queue&lt;String&gt; linked = new LinkedList&lt;&gt;();
        System.out.println("LinkedList.offer(null) = " + linked.offer(null));
        try {
            new ArrayDeque&lt;String&gt;().offer(null);
        } catch (NullPointerException e) {
            System.out.println("ArrayDeque.offer(null) -&gt; NullPointerException");
        }
    }
}</code></pre>
<pre><code class="language-bash">java 02-predict.java</code></pre>
<div class="out">waits for synchronized  : BLOCKED
waits for ReentrantLock : WAITING
loader calls = 3, size = 0
LinkedList.offer(null) = true
ArrayDeque.offer(null) -&gt; NullPointerException</div>
<p><strong>Puzzle 1.</strong> A thread waiting for <code>synchronized</code> is <code>BLOCKED</code>. One waiting in <code>ReentrantLock.lock()</code> is <code>WAITING</code>. Like two patients: one stands in the doorway, the other takes a ticket and dozes until called. Inside the JDK, when <code>ReentrantLock.lock()</code> cannot take the lock it calls <code>acquire(1)</code> of AQS (AbstractQueuedSynchronizer, the queueing framework for locks), which puts the thread to sleep with <code>LockSupport.park</code>:</p>

<pre><code class="language-java">// AbstractQueuedSynchronizer.java (JDK 21) — acquire(int)
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}

// ... inside the long acquire(...) method
if (!timed)
    LockSupport.park(this);</code></pre>
<p>In a thread dump (a snapshot of all threads), searching only for <code>BLOCKED</code> misses every thread stuck on a <code>ReentrantLock</code>. Review <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">lesson 8.4</a>.</p>

<p><strong>Puzzle 2.</strong> When the loader returns <code>null</code>, nothing is stored, so it runs again next time. The source shows why:</p>

<pre><code class="language-java">// ConcurrentHashMap.java (JDK 21) — computeIfAbsent, empty bin
if ((val = mappingFunction.apply(key)) != null)
    node = new Node&lt;K,V&gt;(h, key, val);</code></pre>
<p>What if that loader queries the database for a user who does not exist? Every request hits the database. An attacker can send many non-existent IDs on purpose. Common defences: store a “not found” marker (such as <code>Optional.empty()</code>) with a short lifetime, and rate limit.</p>

<p><strong>Puzzle 3.</strong> <code>LinkedList</code> accepts <code>null</code>, <code>ArrayDeque</code> refuses. <code>poll()</code> returns <code>null</code> to mean “empty”, and a <code>null</code> element would blur the two.</p>

<h3>Part C: a 15-minute task — hit counter with top-K</h3>
<p>Read to the candidate: “CTCache (the course’s cache server) needs a command returning the K most-read keys. Write <code>hit(key)</code>, called from many threads, and <code>top(k)</code>”. It differs from the five tasks in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Minute 0–2</span><span class="lz-t">Clarify</span><span class="lz-d">How many threads? How many keys? How to break ties? Must top be exact?</span></div><div class="lz-step"><span class="lz-k">Minute 2–4</span><span class="lz-t">State the design</span><span class="lz-d">ConcurrentHashMap + LongAdder to count; a priority queue of size K for the top.</span></div><div class="lz-step"><span class="lz-k">Minute 4–12</span><span class="lz-t">Code</span><span class="lz-d">Say each decision aloud.</span></div><div class="lz-step"><span class="lz-k">Minute 12–15</span><span class="lz-t">Test</span><span class="lz-d">Many threads; k = 0; k above the key count; ties.</span></div></div>
<p>Picture <code>LongAdder</code> as several piggy banks: each person uses one to avoid queueing, and for the total you open them all. A size-K <code>PriorityQueue</code> is a podium with K places: when someone climbs on, the weakest steps down. Below is a reference solution — <strong>hide it before you try</strong>.</p>

<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.LongAdder;

class Hits {
    static final class HitCounter {
        private final ConcurrentHashMap&lt;String, LongAdder&gt; counts = new ConcurrentHashMap&lt;&gt;();

        void hit(String key) {
            counts.computeIfAbsent(key, k -&gt; new LongAdder()).increment();
        }

        record Entry(String key, long hits) {}

        List&lt;Entry&gt; top(int k) {
            if (k &lt;= 0) return List.of();
            // "worst first": fewer hits, or same hits and later name
            Comparator&lt;Entry&gt; worstFirst = Comparator.&lt;Entry&gt;comparingLong(Entry::hits)
                    .thenComparing(Entry::key, Comparator.reverseOrder());
            var heap = new PriorityQueue&lt;Entry&gt;(worstFirst);
            counts.forEach((key, adder) -&gt; {
                heap.add(new Entry(key, adder.sum()));   // read the number once
                if (heap.size() &gt; k) heap.poll();        // drop the worst
            });
            var result = new ArrayList&lt;&gt;(heap);
            result.sort(worstFirst.reversed());
            return result;
        }
    }

    public static void main(String[] args) throws Exception {
        var counter = new HitCounter();
        var pool = Executors.newFixedThreadPool(8);
        var jobs = new ArrayList&lt;Callable&lt;Void&gt;&gt;();
        for (int t = 0; t &lt; 8; t++) {
            jobs.add(() -&gt; {
                for (int i = 0; i &lt; 10_000; i++) {
                    counter.hit("home");
                    if (i % 2 == 0) counter.hit("cart");
                    if (i % 10 == 0) counter.hit("about");
                    if (i % 10 == 0) counter.hit("blog");
                }
                return null;
            });
        }
        for (var f : pool.invokeAll(jobs)) f.get();
        pool.shutdown();

        System.out.println("top(3)  = " + counter.top(3));
        System.out.println("top(0)  = " + counter.top(0));
        System.out.println("top(99) size = " + counter.top(99).size());
    }
}</code></pre>
<pre><code class="language-bash">java 03-hits.java</code></pre>
<div class="out">top(3)  = [Entry[key=home, hits=80000], Entry[key=cart, hits=40000], Entry[key=about, hits=8000]]
top(0)  = []
top(99) size = 4</div>
<p>Check by hand: 8 threads × 10,000 calls for <code>home</code> = 80,000. <code>about</code> and <code>blog</code> both have 8,000; <code>about</code> sorts first and wins. With n keys, <code>top</code> costs about n × log K time and K slots for the queue, cheaper than sorting all n keys when K is small.</p>

<table><thead><tr><th>Probe</th><th>The answer must contain</th></tr></thead><tbody><tr><td>Why not <code>HashMap&lt;String, Integer&gt;</code>?</td><td>HashMap is not thread safe; read–add–write is not atomic, so counts are lost.</td></tr><tr><td>Why <code>LongAdder</code> and not <code>AtomicLong</code>?</td><td>Under heavy write contention LongAdder spreads over cells; in exchange <code>sum()</code> adds them and is not an atomic snapshot.</td></tr><tr><td>Why copy into <code>Entry</code> before the queue?</td><td>Comparing live numbers can corrupt heap order. Read once and freeze.</td></tr><tr><td>Is the result exact at one instant?</td><td>Not guaranteed while writers run; fine for statistics, not for billing.</td></tr><tr><td>What if someone sends only random keys?</td><td>The map grows without limit. Cap or evict, and count only real keys.</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — coding silently for 12 minutes.</strong> The interviewer cannot score what they do not hear, nor pull you off a wrong path. Before each block say “now I will… because…”. Every long silence in the recording is something to practise.</p></div>
<h3>Part D: incidents and trade-offs with STAR</h3>
<p>STAR is not taught again here. A Java Core round needs extra items: <strong>evidence</strong> (what you saw), <strong>mechanism</strong> (why), <strong>options weighed</strong> and <strong>what would change your mind</strong>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">S + T</span><span class="lz-t">Context and goal</span><span class="lz-d">Two or three sentences. Say whether it is an experiment, a project or a live system.</span></div><div class="lz-step"><span class="lz-k">A1</span><span class="lz-t">Evidence</span><span class="lz-d">A measurable symptom, then the mechanism.</span></div><div class="lz-step"><span class="lz-k">A2</span><span class="lz-t">Options</span><span class="lz-d">At least two, each with a cost.</span></div><div class="lz-step"><span class="lz-k">R</span><span class="lz-t">Result</span><span class="lz-d">Rerun the same test.</span></div><div class="lz-step"><span class="lz-k">Change of mind</span><span class="lz-t">When to choose otherwise</span><span class="lz-d">Which load, client type or requirement flips the decision.</span></div></div>
<p>No job yet? Create a small real incident. CTCache serves each connection with a thread from a pool of 2. Two clients connect and send nothing, like two customers occupying both bank counters in silence. What happens to the third?</p>

<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

class IdleClients {
    static void run(String name, ExecutorService workers, int readTimeoutMs) throws Exception {
        var loopback = InetAddress.getByName("127.0.0.1");
        var server = new ServerSocket(18853, 50, loopback);
        var acceptor = new Thread(() -&gt; {
            try {
                while (true) {
                    Socket s = server.accept();
                    workers.execute(() -&gt; handle(s, readTimeoutMs));
                }
            } catch (IOException closed) { /* server.close() ends the loop */ }
        });
        acceptor.start();

        var idle = new ArrayList&lt;Socket&gt;();
        for (int i = 0; i &lt; 2; i++) idle.add(new Socket(loopback, 18853)); // never send a byte

        try (var client = new Socket(loopback, 18853)) {
            client.setSoTimeout(1500);
            client.getOutputStream().write("PING&#92;n".getBytes());
            var in = new BufferedReader(new InputStreamReader(client.getInputStream()));
            System.out.println(name + " -&gt; " + in.readLine());
        } catch (SocketTimeoutException e) {
            System.out.println(name + " -&gt; no reply within 1500 ms");
        }

        for (Socket s : idle) s.close();
        server.close();
        acceptor.join();
        workers.shutdown();
        workers.awaitTermination(5, TimeUnit.SECONDS);
    }

    static void handle(Socket socket, int readTimeoutMs) {
        try (socket) {
            socket.setSoTimeout(readTimeoutMs);          // 0 = wait forever
            var in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            if ("PING".equals(in.readLine())) socket.getOutputStream().write("PONG&#92;n".getBytes());
        } catch (IOException e) {
            // timeout or client gone: try-with-resources closes the socket
        }
    }

    public static void main(String[] args) throws Exception {
        run("2 workers, no read timeout   ", Executors.newFixedThreadPool(2), 0);
        run("2 workers, 300 ms read timeout", Executors.newFixedThreadPool(2), 300);
        run("virtual threads, no timeout  ", Executors.newVirtualThreadPerTaskExecutor(), 0);
    }
}</code></pre>
<pre><code class="language-bash">java 04-idle.java</code></pre>
<div class="out">2 workers, no read timeout    -&gt; no reply within 1500 ms
2 workers, 300 ms read timeout -&gt; PONG
virtual threads, no timeout   -&gt; PONG</div>
<p>Line one: both threads sit in <code>readLine()</code>, and the third client’s task waits in the pool queue. Line two: <code>setSoTimeout(300)</code> makes the read throw <code>SocketTimeoutException</code>, freeing the thread. Line three: each task has its own virtual thread, so silent clients do not block others.</p>

<table><thead><tr><th>Option</th><th>Gain</th><th>Cost</th><th>Change when</th></tr></thead><tbody><tr><td>Read timeout</td><td>Small fix, keeps the thread cap</td><td>Legitimate slow clients are cut; threads stay taken until expiry</td><td>Clients must stay connected while mostly quiet</td></tr><tr><td>Virtual threads</td><td>Blocking style code, waiting connections hold no platform thread</td><td>Each connection still costs a socket and memory; timeouts and a connection cap are still needed</td><td>You must run on a JDK older than 21</td></tr><tr><td>NIO Selector (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">lesson 5.3</a>)</td><td>Few threads watch many connections</td><td>Complex code, you reassemble partial reads</td><td>The team cannot maintain it</td></tr></tbody></table>
<p><strong>Sample story</strong> (tell it only after running it yourself): “In an experiment for my CTCache project, a silent client had to not take the service down. With a pool of 2, two silent connections left a third client without a reply for 1500 ms. Both threads were waiting in a read with no limit. I weighed three fixes, tried a 300 ms read timeout and the third client got PONG. If my clients had to stay connected for long, I would move to virtual threads and cap connections.”</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking a read timeout stops every slow client.</strong> <code>setSoTimeout</code> applies to <em>each</em> blocking <code>read()</code>, not to the whole line. An attacker who drips one byte before each expiry keeps <code>readLine()</code> waiting (the “slowloris” style of attack). You also need a total deadline per request, a line length limit and a connection limit.</p></div>
<h3>The per-question score sheet</h3>
<p>Score each question 0–4. Every hint you needed costs 1 point, never below 0.</p>

<table><thead><tr><th>Score</th><th>What is heard</th><th>Example: “what is volatile?”</th></tr></thead><tbody><tr><td>0</td><td>No answer or wrong at the core</td><td>“volatile locks the variable.”</td></tr><tr><td>1</td><td>Correct definition, stops there</td><td>“Other threads see the new value.”</td></tr><tr><td>2</td><td>Adds the mechanism</td><td>Names happens-before between a write and a later read.</td></tr><tr><td>3</td><td>Adds evidence and limits</td><td><code>count++</code> still loses updates; tells how to reproduce.</td></tr><tr><td>4</td><td>Adds trade-offs</td><td>When to use an atomic or a lock instead, and why.</td></tr></tbody></table>
<p>Coding (part C) has four items worth 1 point each: clarifies before coding · correct and thread safe · tests edge cases · states complexity and limits. Part E: asks something concrete about the work, see <a href="/courses/interview-prep/learn?lessonSlug=pv-2-4-cau-hoi-lai">questions to ask back (2.4)</a>.</p>

<p>One flag lives outside the score: <strong>confidently wrong</strong>. “I am not sure, I guess… and I would check it by…” is far safer than a false claim. When you do not understand a question, see <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">asking for a repeat (8.4)</a>.</p>

<p>Block score = points earned / (4 × number of questions) × block weight. Put your sheet in <code>scores.txt</code>, six columns per line, then run <code>java 05-score.java scores.txt</code>. Without a file it uses sample data <strong>made up for illustration</strong>.</p>

<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

class ScoreSheet {
    // block;question;score 0-4;hints used;seconds spoken;confidently wrong (y/n)
    static final String SAMPLE = """
        A;13.1 q4;3;0;95;n
        A;13.1 q7;2;1;60;n
        A;13.2 q1;4;0;110;n
        A;13.2 q2;1;1;15;y
        B;13.2 q20;3;0;80;n
        B;13.2 q21;2;0;200;n
        B;13.2 q23;1;2;70;n
        C;hit counter;3;1;900;n
        D;incident story;2;0;230;n
        E;my questions;3;0;120;n
        """;
    static final Map&lt;String, Integer&gt; WEIGHT =
            new TreeMap&lt;&gt;(Map.of("A", 30, "B", 25, "C", 25, "D", 15, "E", 5));

    public static void main(String[] args) throws Exception {
        String text = args.length &gt; 0 ? Files.readString(Path.of(args[0])) : SAMPLE;
        var sums = new HashMap&lt;String, int[]&gt;();           // block -&gt; {points, count}
        var redo = new ArrayList&lt;String&gt;();
        for (String line : text.strip().split("&#92;&#92;R")) {
            String[] f = line.split(";");
            int score = Math.max(0, Integer.parseInt(f[2]) - Integer.parseInt(f[3]));
            int seconds = Integer.parseInt(f[4]);
            var s = sums.computeIfAbsent(f[0], k -&gt; new int[2]);
            s[0] += score;
            s[1]++;
            var why = new ArrayList&lt;String&gt;();
            if (score &lt;= 1) why.add("score " + score);
            if (f[5].equals("y")) why.add("CONFIDENTLY WRONG");
            boolean talk = f[0].equals("A") || f[0].equals("B") || f[0].equals("D");
            if (talk &amp;&amp; seconds &gt; 150) why.add("too long " + seconds + "s");
            if (talk &amp;&amp; seconds &lt; 20) why.add("too short " + seconds + "s");
            if (!why.isEmpty()) redo.add(f[1] + ": " + String.join(", ", why));
        }
        double total = 0;
        for (var w : WEIGHT.entrySet()) {
            int[] s = sums.getOrDefault(w.getKey(), new int[] {0, 1});
            double points = (double) w.getValue() * s[0] / (4 * s[1]);
            total += points;
            System.out.printf(Locale.ROOT, "block %s: %4.1f / %d%n", w.getKey(), points, w.getValue());
        }
        System.out.printf(Locale.ROOT, "total : %4.1f / 100%n", total);
        System.out.println("redo:");
        redo.forEach(r -&gt; System.out.println("  " + r));
    }
}</code></pre>
<pre><code class="language-bash">java 05-score.java</code></pre>
<div class="out">block A: 15.0 / 30
block B: 10.4 / 25
block C: 12.5 / 25
block D:  7.5 / 15
block E:  3.8 / 5
total : 49.2 / 100
redo:
  13.1 q7: score 1
  13.2 q2: score 0, CONFIDENTLY WRONG, too short 15s
  13.2 q21: too long 200s
  13.2 q23: score 0
  incident story: too long 230s</div>
<p>Reading it: block A is (3 + 1 + 4 + 0) / 16 × 30 = 15 points; <code>13.1 q7</code> earned 2 but took one hint, leaving 1. The <code>redo</code> list is next week’s work. A self-set bar before the real thing: total 70 or more, no block under half its weight, no “confidently wrong” left.</p>

<h3>Record yourself and score it</h3>
<p>On macOS: open QuickTime Player, choose File then New Movie Recording for your face; or press Shift + Command + 5 to record the screen while coding, and pick the microphone under Options. On Windows: record your face with the Camera app; record the screen with microphone using Snipping Tool (Windows 11, choose video recording mode and turn the microphone on) or OBS Studio. On any system, record a 20-second test first to confirm sound.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Pass 1</span><span class="lz-t">Listen only</span><span class="lz-d">Which answers start in circles? Which have no conclusion?</span></div><div class="lz-step"><span class="lz-k">Pass 2</span><span class="lz-t">Score content</span><span class="lz-d">Open the 13.1–13.3 model answers, give 0–4, mark wrong claims.</span></div><div class="lz-step"><span class="lz-k">Pass 3</span><span class="lz-t">Watch</span><span class="lz-d">Where your eyes go, silences while coding, reading from notes.</span></div><div class="lz-step"><span class="lz-k">Close</span><span class="lz-t">Pick 3 faults</span><span class="lz-d">Fix only the three biggest before the next round.</span></div></div>
<p>Note the start and end time of each answer; the seconds go in column five. The program flags answers over 150 seconds (rambling) or under 20 (cut short). Both limits are this lesson’s convention.</p>

<div class="callout warn"><p>A recording is personal data. Close windows with passwords, <code>.env</code> files or an SSH session to your VPS before screen recording. Do not publish it. Ask before recording a friend. Never secretly record a real interview. If a “recruiter” asks you to run an unknown repository, see <a href="/courses/interview-prep/learn?lessonSlug=pv-7-4-take-home">running strangers’ code safely (7.4)</a>.</p></div>
<h3>The two-week plan before the real round</h3>
<table><thead><tr><th>Day</th><th>Work</th><th>Required output</th></tr></thead><tbody><tr><td>1</td><td>Mock 1, fresher level</td><td>Baseline score and redo list</td></tr><tr><td>2</td><td>JVM, memory, GC: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a></td><td>2 minutes of speech without notes</td></tr><tr><td>3</td><td>Wrappers, String, equals/hashCode: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>Rerun one demo</td></tr><tr><td>4</td><td>HashMap, ConcurrentHashMap: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4</a></td><td>Draw the path of put</td></tr><tr><td>5</td><td>happens-before, locks: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td><td>Explain one race yourself</td></tr><tr><td>6</td><td>Pools, CompletableFuture: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">9.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3</a></td><td>Draw core, queue, max, reject</td></tr><tr><td>7</td><td>Mock 2, 1–2 year level</td><td>Compare with day 1</td></tr><tr><td>8</td><td>Code: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a> and the hit counter; generics, streams: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td><td>Two tasks rewritten from a blank page; explain erasure and stream laziness</td></tr><tr><td>9</td><td>Diagnostics: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a></td><td>Take and read one thread dump</td></tr><tr><td>10</td><td>Two STAR stories</td><td>Each under 150 seconds</td></tr><tr><td>11</td><td>Remaining redo questions</td><td>Each scores 3 or more</td></tr><tr><td>12</td><td>Mock 3, at the level of the job</td><td>Compare with the self-set bar</td></tr><tr><td>13</td><td>Fix exactly the 3 biggest faults</td><td>Re-record those 3 answers</td></tr><tr><td>14</td><td>Light day, read your summary sheet</td><td>Check microphone, network, JDK; sleep</td></tr></tbody></table>
<p>End every day with 10 minutes re-answering questions from the previous two days. Only 3 days left? One mock, fix the redo list, one more mock. Learn no brand-new topic on the last night. For the day itself see the <a href="/courses/interview-prep/learn?lessonSlug=pv-9-4-tong-ket">readiness checklist (9.4)</a>.</p>

<h3>How it is done at a company</h3>
<ul><li>Many teams use a <strong>criteria-based score sheet</strong> instead of a general feeling; when you interview others later, write the anchors before meeting them.</li><li>A code review of such a counter asks: is the map bounded, do metric names come from users? Real services usually use an existing metrics library.</li><li>Every network call and socket read needs a time limit; review rejects code without one. Name threads after their pool to read dumps.</li><li>Observe with <code>jcmd &lt;pid&gt; Thread.print</code> to see who waits for what; use JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">lesson 12.2</a>) for data over time.</li><li>Mind virtual threads: in JDK 21, <code>Thread.print</code> does not list virtual threads that are unmounted from their carrier (the platform thread that runs them). A client waiting in a read therefore “vanishes” from the dump. Use <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json &lt;file&gt;</code> and search that file.</li><li>Write incidents up without blaming people: timeline, cause, actions. That is also the best STAR material.</li></ul>
<h3>What interviewers will ask</h3>
<p><strong>[Fresher] “The thread dump has no BLOCKED thread. So nothing is stuck on a lock?”</strong> No. Waiting on a <code>ReentrantLock</code> shows <code>WAITING</code>; read the stack for <code>park</code> during lock acquisition. <em>Why the difference?</em> <code>BLOCKED</code> is only for waiting on a <code>synchronized</code> monitor. <strong>Common mistake:</strong> reading WAITING as “idle”.</p>
<p><strong>[1–2 years] “You know Node.js. How does Java serve many requests differently?”</strong> Node runs JavaScript on one main thread with an event loop, so CPU-heavy work stalls it unless moved to <code>worker_threads</code>. Java traditionally serves with many threads sharing one heap, so shared data needs synchronisation; JDK 21 adds virtual threads. <em>Why does Java worry more about locks?</em> Because threads can modify the same object. <strong>Common mistake:</strong> “Node is single threaded so it never races” — two requests interleaving across <code>await</code> still can.</p>
<p><strong>[1–2 years] “The cache says not found, yet the database is hit constantly. Why?”</strong> <code>computeIfAbsent</code> stores no <code>null</code>. <em>Why is storing “not found” also risky?</em> Newly created data stays hidden until expiry, and junk keys fill the cache. <strong>Common mistake:</strong> storing it forever.</p>
<p><strong>[3–4 years] “After moving to virtual threads, can we drop timeouts?”</strong> No. Threads are cheaper, but connections, memory and downstream resources are still limited. <em>Why did the old pool protect the system by accident?</em> The thread count was a hidden cap; without it you need an explicit one, for example a <code>Semaphore</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">lesson 10.2</a>). <strong>Common mistake:</strong> “virtual threads make everything faster”.</p>
<p><strong>[3–4 years] “How inaccurate is your top(k) under load?”</strong> No guaranteed number: each key is read at a different moment. <em>Why not lock the whole map?</em> Every <code>hit</code> would queue just to serve statistics. <strong>Common mistake:</strong> “iterating a ConcurrentHashMap is a snapshot”.</p>

<h3>When the real round leaves the script</h3>
<table><thead><tr><th>Situation</th><th>Do this</th></tr></thead><tbody><tr><td>You are interrupted</td><td>Stop and answer the new question. They are saving your time.</td></tr><tr><td>You do not know</td><td>Say what you are sure of, what you guess and how you would check.</td></tr><tr><td>Code does not compile</td><td>Read the error aloud and fix the first one first.</td></tr><tr><td>Time runs out mid-code</td><td>Say what is missing and which cases you would test.</td></tr><tr><td>You realise an earlier answer was wrong</td><td>Ask to correct it briefly. Better than leaving it.</td></tr></tbody></table>
<h3>🧪 Practice (15–20 min)</h3>
<p>This is the short version for today; the full 60 minutes is day 1 of the plan.</p>
<div class="callout ok"><ol><li>Run <code>java 01-script.java junior 7</code>, time and record answers to the first two questions of part A, at most 150 seconds each.</li><li>Before running <code>02-predict.java</code>, write down the five lines you expect.</li><li>In <code>04-idle.java</code> change <code>newFixedThreadPool(2)</code> on the first run to <code>newFixedThreadPool(3)</code>, predict, then run.</li><li>Create <code>scores.txt</code> for your two recorded answers (six columns separated by semicolons) and run <code>java 05-score.java scores.txt</code>.</li></ol><p><strong>Done when:</strong> the first line of <code>04-idle.java</code> changes from “no reply” to “PONG” and you can explain why this is not a fix (one more silent client jams it again); <code>05-score.java</code> prints a <code>total</code> from your own sheet.</p></div>
<p>Next: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">chapter 13 lab and project milestone (13.6)</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Mock interview</span><span class="v">A timed practice round with an interviewer and a score.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">A table describing what each score level looks like.</span></div><div class="kv"><span class="k">Follow-up</span><span class="v">The next question, built on your answer.</span></div><div class="kv"><span class="k">Trade-off</span><span class="v">Gaining one thing by giving up another.</span></div><div class="kv"><span class="k">Read timeout</span><span class="v">The longest one read may wait.</span></div><div class="kv"><span class="k">Thread dump</span><span class="v">All threads, their states and stacks at one moment.</span></div><div class="kv"><span class="k">Seed</span><span class="v">A number that makes a random generator repeat its sequence.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>The 60-minute round has a warm-up, JVM and collections, concurrency, coding, an incident and your questions.</li><li>Let a program draw the paper; no pausing and no lookups.</li><li>Score 0–4 from definition to mechanism, evidence and trade-off; hints cost points; “confidently wrong” is flagged.</li><li>An incident story needs evidence, options and cost, and only what you actually did.</li><li>Rewatch in three passes, then fix only the three biggest faults.</li><li>Two weeks hold three mocks, redo-driven review and a light last day.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.State.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — Thread.State</span><span class="lc-sub">The exact meaning of each thread state.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — ConcurrentHashMap</span><span class="lc-sub">The contract of computeIfAbsent and concurrent iteration.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — LongAdder</span><span class="lc-sub">Why sum() is not an atomic snapshot.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/Socket.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — Socket</span><span class="lc-sub">What setSoTimeout means.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.5 · Phỏng vấn thử</span>
<h2>Một buổi phỏng vấn thử chỉ có ích khi có giờ, có người hỏi “vì sao”, có phiếu chấm và có bản ghi để xem lại</h2>
<p class="lead">Bài này đưa cho bạn một vòng Java Core 60 phút chạy được ngay: kịch bản theo ba cấp độ, bài code trực tiếp, phiếu chấm từng câu, cách kể sự cố, cách tự ghi hình và kế hoạch ôn 14 ngày.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">câu chuyện STAR (2.2)</a>: kể theo Situation (tình huống), Task (nhiệm vụ), Action (hành động), Result (kết quả), nói “em” cho việc mình làm và chỉ dùng con số có nguồn. Khoá phỏng vấn cũng có <a href="/courses/interview-prep/learn?lessonSlug=pv-4-6-lab-mock-backend">buổi phỏng vấn thử backend 45 phút (4.6)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">buổi backend/DevOps 45 phút có tự quay (9.1)</a>. Bài này chỉ làm phần <strong>Java Core</strong>, đào sâu tới tầng JVM và đa luồng.</p></div>
<p>Hãy nghĩ tới thi sát hạch lái xe. Đọc luật nhiều lần không giống việc ngồi vào xe, có người chấm ngồi cạnh, đồng hồ chạy. Phỏng vấn cũng vậy: biết câu trả lời trong đầu chưa phải là nói được nó ra trong hai phút khi đang run. Mock interview (phỏng vấn thử) là buổi tập lái đó.</p>
<p>Một lời nói trước: kịch bản, thời lượng, thang điểm và ngưỡng đạt dưới đây là <strong>do bài này đặt ra để tự luyện</strong>. Không phải chuẩn của một công ty nào. Vòng thật có thể ngắn hơn, dài hơn, hoặc không có phần code.</p>

<h3>Bản đồ 60 phút</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">00–05 · Khởi động</div><div class="lz-nsub">Giới thiệu 90 giây và một dự án. Không chấm điểm kiến thức.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">05–20 · A. JVM và collections</div><div class="lz-nsub">4 câu, mỗi câu kèm ít nhất một câu “vì sao”. 30 điểm.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">20–32 · B. Đa luồng</div><div class="lz-nsub">3 câu. 25 điểm.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">32–47 · C. Code trực tiếp</div><div class="lz-nsub">Một bài 15 phút, vừa code vừa nói. 25 điểm.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">47–55 · D. Sự cố hoặc đánh đổi</div><div class="lz-nsub">Một câu chuyện theo STAR, bị hỏi xoáy. 15 điểm.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">55–60 · E. Bạn hỏi lại</div><div class="lz-nsub">Câu hỏi của bạn và lời kết. 5 điểm.</div></div></div></div>
<p>Cần hai vai. <strong>Interviewer</strong> (người hỏi) là một người bạn: họ không cần giỏi Java, chỉ cần đọc câu hỏi, bấm giờ, hỏi “vì sao?” và ghi lại. <strong>Candidate</strong> (ứng viên) là bạn. Không có bạn thì bạn tự đóng cả hai: in kịch bản, bấm giờ trên điện thoại, và <em>không được tạm dừng</em>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trước buổi</span><span class="lz-t">In kịch bản</span><span class="lz-d">Chạy chương trình bốc câu, không xem đáp án.</span></div><div class="lz-step"><span class="lz-k">Trong buổi</span><span class="lz-t">Ghi hình, bấm giờ</span><span class="lz-d">Không tra Google, không hỏi AI, không dừng.</span></div><div class="lz-step"><span class="lz-k">Ngay sau</span><span class="lz-t">Tự đoán điểm</span><span class="lz-d">Ghi cảm giác trước khi xem lại.</span></div><div class="lz-step"><span class="lz-k">Hôm sau</span><span class="lz-t">Xem lại và chấm</span><span class="lz-d">Đối chiếu đáp án mẫu trong 13.1–13.3, chạy phiếu chấm.</span></div></div>
<h3>Chạy thử từng bước: bốc đề theo cấp độ</h3>
<p>Nếu bạn tự chọn câu hỏi, bạn sẽ chọn câu mình thích. Vì vậy để máy bốc. Chương trình dưới chọn ngẫu nhiên từ ngân hàng <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>. Tham số <code>seed</code> (hạt giống ngẫu nhiên) giúp hai người chạy ra cùng một đề. Ghi <code>13.2 q7</code> nghĩa là bài 13.2, câu 7. Phần A bốc riêng 2 câu JVM rồi 2 câu collections (ngân hàng <code>junior</code> gồm cả generics và stream; ngân hàng <code>senior</code> có thêm generics nhưng không có stream; ngân hàng <code>fresher</code> chỉ có collections), nên đề nào cũng chạm cả hai mảng.</p>

<pre><code class="language-java">import java.util.*;

class MockScript {
    record Draw(int pick, List&lt;String&gt; pool) {}
    record Block(int from, int to, String name, List&lt;Draw&gt; draws) {}

    public static void main(String[] args) {
        String level = args.length &gt; 0 ? args[0] : "junior";
        long seed = args.length &gt; 1 ? Long.parseLong(args[1]) : 1;
        // "13.2 q7" = bài 13.2, câu 7
        // phần A bốc 2 câu từ mỗi ngân hàng trong hai ngân hàng này
        List&lt;String&gt; jvm, coll, conc;
        switch (level) {
            case "fresher" -&gt; {
                jvm = ids("13.1", 1, 2, 4, 6, 7);
                coll = ids("13.1", 19, 21, 22);
                conc = ids("13.2", 18, 19, 21, 24);
            }
            case "junior" -&gt; {
                jvm = ids("13.1", 4, 6, 7);
                coll = ids("13.2", 1, 2, 4, 7, 8, 11, 14, 16);
                conc = ids("13.2", 19, 20, 21, 22, 23, 25);
            }
            case "senior" -&gt; {
                jvm = ids("13.3", 15, 16, 17, 18, 21, 22);
                coll = ids("13.2", 3, 4, 5, 8, 9, 13);
                conc = ids("13.3", 1, 4, 6, 8, 11, 14, 23);
            }
            default -&gt; throw new IllegalArgumentException("fresher | junior | senior");
        }
        var plan = List.of(
            new Block(0, 5, "Warm-up: introduce yourself, one project", List.of()),
            new Block(5, 20, "A. JVM and collections", List.of(new Draw(2, jvm), new Draw(2, coll))),
            new Block(20, 32, "B. Concurrency", List.of(new Draw(3, conc))),
            new Block(32, 47, "C. Live coding: hit counter with top-K", List.of()),
            new Block(47, 55, "D. One incident or trade-off (STAR)", List.of()),
            new Block(55, 60, "E. Your questions, closing", List.of()));

        var random = new Random(seed);
        System.out.println("level=" + level + " seed=" + seed);
        for (Block b : plan) {
            System.out.printf("%02d-%02d  %s%n", b.from(), b.to(), b.name());
            for (Draw d : b.draws()) {
                var copy = new ArrayList&lt;&gt;(d.pool());
                Collections.shuffle(copy, random);
                for (String q : copy.subList(0, d.pick())) System.out.println("         ask " + q);
            }
        }
    }

    static List&lt;String&gt; ids(String lesson, int... numbers) {
        return Arrays.stream(numbers).mapToObj(n -&gt; lesson + " q" + n).toList();
    }
}</code></pre>
<pre><code class="language-bash">java 01-script.java junior 7
java 01-script.java senior 2</code></pre>
<p>Đề cấp 1–2 năm (<code>junior 7</code>):</p>

<div class="out">level=junior seed=7
00-05  Warm-up: introduce yourself, one project
05-20  A. JVM and collections
         ask 13.1 q4
         ask 13.1 q7
         ask 13.2 q1
         ask 13.2 q2
20-32  B. Concurrency
         ask 13.2 q20
         ask 13.2 q21
         ask 13.2 q23
32-47  C. Live coding: hit counter with top-K
47-55  D. One incident or trade-off (STAR)
55-60  E. Your questions, closing</div>
<p>Đề cấp 3–4 năm (<code>senior 2</code>):</p>

<div class="out">level=senior seed=2
00-05  Warm-up: introduce yourself, one project
05-20  A. JVM and collections
         ask 13.3 q22
         ask 13.3 q15
         ask 13.2 q8
         ask 13.2 q5
20-32  B. Concurrency
         ask 13.3 q1
         ask 13.3 q23
         ask 13.3 q8
32-47  C. Live coding: hit counter with top-K
47-55  D. One incident or trade-off (STAR)
55-60  E. Your questions, closing</div>
<h3>Kịch bản theo cấp độ: người hỏi nghe gì</h3>
<table><thead><tr><th>Cấp</th><th>Phần A, B kiểm gì</th><th>Câu đào sâu người hỏi dùng</th><th>Code (phần C)</th><th>Phần D</th></tr></thead><tbody><tr><td>Fresher (mới ra trường)</td><td>Định nghĩa đúng, cơ chế một tầng</td><td>“Vì sao lại thế?”, “Cho một ví dụ chạy được”</td><td><code>hit</code> và <code>top</code> chạy đúng một luồng</td><td>Một lỗi khó trong đồ án hoặc LAB211</td></tr><tr><td>1–2 năm</td><td>Bên trong chạy ra sao, hỏng khi nào</td><td>“Nếu hai luồng cùng vào thì sao?”</td><td>An toàn đa luồng, có test nhiều luồng</td><td>Một lỗi bạn tìm bằng bằng chứng (log, dump)</td></tr><tr><td>3–4 năm</td><td>Quyết định, bằng chứng, cái giá</td><td>“Em đo bằng gì?”, “Khi nào em đổi ý?”</td><td>Thêm: độ phức tạp, giới hạn bộ nhớ, số đọc không phải ảnh chụp</td><td>Một đánh đổi có ít nhất hai phương án</td></tr></tbody></table>
<p>Mục tiêu của bạn là trả lời được mức 3–4 năm. Nhưng hãy thử theo thứ tự: fresher trước, đạt rồi mới lên. Và đừng nhận kinh nghiệm mình chưa có; nói “em tái hiện bằng chương trình thử” là đủ trung thực và vẫn mạnh.</p>

<p>Mỗi câu ở phần A, B đi theo một cái thang. Người hỏi leo lên từng bậc cho tới khi bạn không trả lời được. Điểm số chính là bậc cao nhất bạn đứng vững.</p>

<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Bậc 4 · đánh đổi</span><span class="lz-v">“Khi nào cách này là lựa chọn sai? Em đổi sang gì?”</span></div><div class="lz-layer"><span class="lz-k">Bậc 3 · bằng chứng</span><span class="lz-v">“Làm sao em biết? Chạy gì, đọc gì?”</span></div><div class="lz-layer"><span class="lz-k">Bậc 2 · cơ chế</span><span class="lz-v">“Bên trong nó làm gì?”</span></div><div class="lz-layer"><span class="lz-k">Bậc 1 · định nghĩa</span><span class="lz-v">“Nó là gì?”</span></div></div>
<h3>Phần khởi động đoán output: ba câu đố 3 phút</h3>
<p>Người hỏi hay đưa một đoạn mã và bảo “in ra gì?”. Dùng ba câu đố này làm phần dự phòng khi còn dư giờ, hoặc làm bài tập trước buổi. Luật: <strong>nói đáp án và lý do trước, rồi mới chạy</strong>.</p>

<pre><code class="language-java">import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;

class Predict {
    public static void main(String[] args) throws Exception {
        // Câu đố 1: hai kiểu đứng chờ khoá
        Object monitor = new Object();
        var lock = new ReentrantLock();
        var a = new Thread(() -&gt; { synchronized (monitor) { } });
        var b = new Thread(() -&gt; { lock.lock(); lock.unlock(); });
        synchronized (monitor) {
            lock.lock();
            a.start();
            b.start();
            Thread.sleep(300);
            System.out.println("waits for synchronized  : " + a.getState());
            System.out.println("waits for ReentrantLock : " + b.getState());
            lock.unlock();
        }
        a.join();
        b.join();

        // Câu đố 2: hàm nạp không tìm thấy gì
        var cache = new ConcurrentHashMap&lt;String, String&gt;();
        int[] loads = {0};
        for (int i = 0; i &lt; 3; i++) {
            cache.computeIfAbsent("user:404", k -&gt; { loads[0]++; return null; });
        }
        System.out.println("loader calls = " + loads[0] + ", size = " + cache.size());

        // Câu đố 3: cho null vào hai hàng đợi
        Queue&lt;String&gt; linked = new LinkedList&lt;&gt;();
        System.out.println("LinkedList.offer(null) = " + linked.offer(null));
        try {
            new ArrayDeque&lt;String&gt;().offer(null);
        } catch (NullPointerException e) {
            System.out.println("ArrayDeque.offer(null) -&gt; NullPointerException");
        }
    }
}</code></pre>
<pre><code class="language-bash">java 02-predict.java</code></pre>
<div class="out">waits for synchronized  : BLOCKED
waits for ReentrantLock : WAITING
loader calls = 3, size = 0
LinkedList.offer(null) = true
ArrayDeque.offer(null) -&gt; NullPointerException</div>
<p><strong>Câu đố 1.</strong> Luồng chờ <code>synchronized</code> là <code>BLOCKED</code>. Luồng chờ <code>ReentrantLock.lock()</code> lại là <code>WAITING</code>. Giống hai kiểu chờ ở bệnh viện: một người đứng chắn ngay cửa phòng khám, một người lấy số rồi ngồi ngủ đợi gọi tên. Bên trong JDK: <code>ReentrantLock.lock()</code> không lấy được khoá thì gọi <code>acquire(1)</code> của AQS (AbstractQueuedSynchronizer, bộ khung xếp hàng chờ khoá), và AQS cho luồng “ngủ” bằng <code>LockSupport.park</code>:</p>

<pre><code class="language-java">// AbstractQueuedSynchronizer.java (JDK 21) — acquire(int)
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}

// ... inside the long acquire(...) method
if (!timed)
    LockSupport.park(this);</code></pre>
<p>Trong thread dump (ảnh chụp mọi luồng), nếu chỉ tìm chữ <code>BLOCKED</code> bạn sẽ bỏ sót mọi luồng đang kẹt vì <code>ReentrantLock</code>. Ôn lại ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">bài 8.4</a>.</p>

<p><strong>Câu đố 2.</strong> Hàm nạp trả <code>null</code> thì map không lưu gì, nên lần sau nó lại chạy. Đoạn mã nguồn cho thấy vì sao:</p>

<pre><code class="language-java">// ConcurrentHashMap.java (JDK 21) — computeIfAbsent, empty bin
if ((val = mappingFunction.apply(key)) != null)
    node = new Node&lt;K,V&gt;(h, key, val);</code></pre>
<p>Nếu hàm đó là truy vấn database cho một user không tồn tại thì sao? Mỗi request đều chạm database. Kẻ xấu có thể cố tình gửi hàng loạt ID không tồn tại. Cách phòng thường gặp: lưu một giá trị đánh dấu “không có” (ví dụ <code>Optional.empty()</code>) với thời hạn ngắn, và giới hạn tốc độ.</p>

<p><strong>Câu đố 3.</strong> <code>LinkedList</code> nhận <code>null</code>, <code>ArrayDeque</code> từ chối. Vì <code>poll()</code> trả <code>null</code> để báo “hàng đợi rỗng”, một phần tử <code>null</code> làm hai ý đó lẫn vào nhau.</p>

<h3>Phần C: bài code 15 phút — bộ đếm lượt truy cập và top-K</h3>
<p>Đề đọc cho ứng viên: “CTCache (máy chủ cache của khoá này) cần lệnh trả về K khoá được đọc nhiều nhất. Viết <code>hit(key)</code> được gọi từ nhiều luồng và <code>top(k)</code>”. Bài này khác năm bài ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Phút 0–2</span><span class="lz-t">Hỏi lại</span><span class="lz-d">Có mấy luồng? Có bao nhiêu khoá? Hoà điểm thì xếp thế nào? top cần chính xác tuyệt đối không?</span></div><div class="lz-step"><span class="lz-k">Phút 2–4</span><span class="lz-t">Nói thiết kế</span><span class="lz-d">ConcurrentHashMap + LongAdder để đếm; hàng đợi ưu tiên cỡ K để lấy top.</span></div><div class="lz-step"><span class="lz-k">Phút 4–12</span><span class="lz-t">Code</span><span class="lz-d">Nói thành tiếng từng quyết định.</span></div><div class="lz-step"><span class="lz-k">Phút 12–15</span><span class="lz-t">Kiểm thử</span><span class="lz-d">Nhiều luồng; k = 0; k lớn hơn số khoá; hoà điểm.</span></div></div>
<p>Hình dung <code>LongAdder</code> như nhiều ống heo: mỗi người bỏ xu vào một ống để khỏi chen nhau, cần tổng thì mở hết ra cộng. <code>PriorityQueue</code> cỡ K giống bục vinh danh K chỗ: người mới lên thì người yếu nhất bị mời xuống. Dưới đây là lời giải tham khảo — <strong>đóng nó lại trước khi tự làm</strong>.</p>

<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.LongAdder;

class Hits {
    static final class HitCounter {
        private final ConcurrentHashMap&lt;String, LongAdder&gt; counts = new ConcurrentHashMap&lt;&gt;();

        void hit(String key) {
            counts.computeIfAbsent(key, k -&gt; new LongAdder()).increment();
        }

        record Entry(String key, long hits) {}

        List&lt;Entry&gt; top(int k) {
            if (k &lt;= 0) return List.of();
            // "tệ nhất đứng đầu": ít lượt hơn, hoặc bằng lượt mà tên xếp sau
            Comparator&lt;Entry&gt; worstFirst = Comparator.&lt;Entry&gt;comparingLong(Entry::hits)
                    .thenComparing(Entry::key, Comparator.reverseOrder());
            var heap = new PriorityQueue&lt;Entry&gt;(worstFirst);
            counts.forEach((key, adder) -&gt; {
                heap.add(new Entry(key, adder.sum()));   // đọc con số đúng một lần
                if (heap.size() &gt; k) heap.poll();        // bỏ phần tử tệ nhất
            });
            var result = new ArrayList&lt;&gt;(heap);
            result.sort(worstFirst.reversed());
            return result;
        }
    }

    public static void main(String[] args) throws Exception {
        var counter = new HitCounter();
        var pool = Executors.newFixedThreadPool(8);
        var jobs = new ArrayList&lt;Callable&lt;Void&gt;&gt;();
        for (int t = 0; t &lt; 8; t++) {
            jobs.add(() -&gt; {
                for (int i = 0; i &lt; 10_000; i++) {
                    counter.hit("home");
                    if (i % 2 == 0) counter.hit("cart");
                    if (i % 10 == 0) counter.hit("about");
                    if (i % 10 == 0) counter.hit("blog");
                }
                return null;
            });
        }
        for (var f : pool.invokeAll(jobs)) f.get();
        pool.shutdown();

        System.out.println("top(3)  = " + counter.top(3));
        System.out.println("top(0)  = " + counter.top(0));
        System.out.println("top(99) size = " + counter.top(99).size());
    }
}</code></pre>
<pre><code class="language-bash">java 03-hits.java</code></pre>
<div class="out">top(3)  = [Entry[key=home, hits=80000], Entry[key=cart, hits=40000], Entry[key=about, hits=8000]]
top(0)  = []
top(99) size = 4</div>
<p>Con số kiểm được bằng tay: 8 luồng × 10 000 lần gọi <code>home</code> = 80 000. <code>about</code> và <code>blog</code> cùng 8 000, tên <code>about</code> đứng trước nên được chọn. Với n khoá, <code>top</code> tốn cỡ n × log K thời gian và K chỗ nhớ cho hàng đợi, rẻ hơn sắp xếp cả n khoá khi K nhỏ.</p>

<table><thead><tr><th>Câu xoáy</th><th>Ý phải có trong câu trả lời</th></tr></thead><tbody><tr><td>Vì sao không dùng <code>HashMap&lt;String, Integer&gt;</code>?</td><td>HashMap không an toàn đa luồng; đọc–cộng–ghi không nguyên tử nên mất lượt đếm.</td></tr><tr><td>Vì sao <code>LongAdder</code> mà không phải <code>AtomicLong</code>?</td><td>Ghi tranh chấp nhiều thì LongAdder chia ra nhiều ô; đổi lại <code>sum()</code> phải cộng các ô và không phải ảnh chụp nguyên tử.</td></tr><tr><td>Vì sao chép vào <code>Entry</code> trước khi đưa vào hàng đợi?</td><td>Nếu so sánh trên số đang thay đổi, thứ tự trong heap có thể sai. Đọc một lần rồi giữ cố định.</td></tr><tr><td>Kết quả có đúng tại một thời điểm không?</td><td>Không bảo đảm khi đang có luồng ghi; đủ cho thống kê, không đủ cho tính tiền.</td></tr><tr><td>Ai đó gửi toàn khoá ngẫu nhiên thì sao?</td><td>Map phình không giới hạn. Cần trần số khoá hoặc xoá định kỳ, và chỉ đếm khoá có thật.</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — im lặng code 12 phút rồi mới nói.</strong> Người hỏi không chấm được thứ họ không nghe thấy, và không kịp kéo bạn khỏi hướng sai. Cách tránh: trước mỗi khối mã nói một câu “bây giờ em làm… vì…”. Trong bản ghi, mọi quãng im lặng dài là chỗ cần tập lại.</p></div>
<h3>Phần D: kể sự cố và đánh đổi theo STAR</h3>
<p>Phần này không dạy lại STAR. Thứ cần thêm cho vòng Java Core là: <strong>bằng chứng</strong> (bạn thấy gì), <strong>cơ chế</strong> (vì sao), <strong>các phương án đã cân</strong> và <strong>điều kiện làm bạn đổi ý</strong>.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">S + T</span><span class="lz-t">Bối cảnh, mục tiêu</span><span class="lz-d">Hai ba câu. Nói rõ đây là thí nghiệm, đồ án hay hệ thống thật.</span></div><div class="lz-step"><span class="lz-k">A1</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Triệu chứng đo được, rồi cơ chế.</span></div><div class="lz-step"><span class="lz-k">A2</span><span class="lz-t">Phương án</span><span class="lz-d">Ít nhất hai, mỗi cái một cái giá.</span></div><div class="lz-step"><span class="lz-k">R</span><span class="lz-t">Kết quả</span><span class="lz-d">Chạy lại cùng một phép thử.</span></div><div class="lz-step"><span class="lz-k">Đổi ý</span><span class="lz-t">Khi nào chọn khác</span><span class="lz-d">Tải, loại client hoặc yêu cầu nào thay đổi quyết định.</span></div></div>
<p>Chưa đi làm thì lấy chuyện ở đâu? Tự tạo một sự cố nhỏ, thật. Ví dụ: CTCache phục vụ mỗi kết nối bằng một luồng trong pool 2 luồng. Hai client kết nối rồi không gửi gì, giống hai khách ngồi chiếm hai quầy giao dịch mà không nói gì. Client thứ ba sẽ ra sao?</p>

<pre><code class="language-java">import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

class IdleClients {
    static void run(String name, ExecutorService workers, int readTimeoutMs) throws Exception {
        var loopback = InetAddress.getByName("127.0.0.1");
        var server = new ServerSocket(18853, 50, loopback);
        var acceptor = new Thread(() -&gt; {
            try {
                while (true) {
                    Socket s = server.accept();
                    workers.execute(() -&gt; handle(s, readTimeoutMs));
                }
            } catch (IOException closed) { /* server.close() làm vòng lặp dừng */ }
        });
        acceptor.start();

        var idle = new ArrayList&lt;Socket&gt;();
        for (int i = 0; i &lt; 2; i++) idle.add(new Socket(loopback, 18853)); // không bao giờ gửi byte nào

        try (var client = new Socket(loopback, 18853)) {
            client.setSoTimeout(1500);
            client.getOutputStream().write("PING&#92;n".getBytes());
            var in = new BufferedReader(new InputStreamReader(client.getInputStream()));
            System.out.println(name + " -&gt; " + in.readLine());
        } catch (SocketTimeoutException e) {
            System.out.println(name + " -&gt; no reply within 1500 ms");
        }

        for (Socket s : idle) s.close();
        server.close();
        acceptor.join();
        workers.shutdown();
        workers.awaitTermination(5, TimeUnit.SECONDS);
    }

    static void handle(Socket socket, int readTimeoutMs) {
        try (socket) {
            socket.setSoTimeout(readTimeoutMs);          // 0 = chờ mãi
            var in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            if ("PING".equals(in.readLine())) socket.getOutputStream().write("PONG&#92;n".getBytes());
        } catch (IOException e) {
            // hết hạn hoặc client đã đi: try-with-resources đóng socket
        }
    }

    public static void main(String[] args) throws Exception {
        run("2 workers, no read timeout   ", Executors.newFixedThreadPool(2), 0);
        run("2 workers, 300 ms read timeout", Executors.newFixedThreadPool(2), 300);
        run("virtual threads, no timeout  ", Executors.newVirtualThreadPerTaskExecutor(), 0);
    }
}</code></pre>
<pre><code class="language-bash">java 04-idle.java</code></pre>
<div class="out">2 workers, no read timeout    -&gt; no reply within 1500 ms
2 workers, 300 ms read timeout -&gt; PONG
virtual threads, no timeout   -&gt; PONG</div>
<p>Dòng một: cả hai luồng nằm chờ trong <code>readLine()</code>, việc của client thứ ba xếp hàng trong pool. Dòng hai: <code>setSoTimeout(300)</code> làm lệnh đọc ném <code>SocketTimeoutException</code>, luồng được trả về. Dòng ba: mỗi việc có virtual thread (luồng ảo) riêng nên khách im lặng không chặn khách khác.</p>

<table><thead><tr><th>Phương án</th><th>Được</th><th>Cái giá</th><th>Đổi ý khi</th></tr></thead><tbody><tr><td>Read timeout (hạn đọc)</td><td>Sửa nhỏ, giữ được trần số luồng</td><td>Client chậm hợp lệ bị cắt; trong lúc chờ hết hạn, luồng vẫn bị chiếm</td><td>Client cần giữ kết nối lâu mà ít gửi</td></tr><tr><td>Virtual thread</td><td>Mã vẫn viết kiểu chặn, nhiều kết nối chờ không giữ luồng nền tảng</td><td>Mỗi kết nối vẫn tốn socket và bộ nhớ; vẫn cần timeout và giới hạn số kết nối</td><td>Phải chạy trên JDK cũ hơn 21</td></tr><tr><td>NIO Selector (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-3-nio-selector">bài 5.3</a>)</td><td>Ít luồng trông nhiều kết nối</td><td>Mã phức tạp, phải tự ghép dữ liệu đọc dở</td><td>Đội không đủ sức bảo trì</td></tr></tbody></table>
<p><strong>Câu chuyện mẫu</strong> (chỉ được kể sau khi chính bạn đã chạy): “Trong thí nghiệm em dựng cho đồ án CTCache, em cần một client im lặng không làm sập dịch vụ. Với pool 2 luồng, 2 kết nối im lặng khiến client thứ ba không có phản hồi trong 1500 ms. Nguyên nhân là hai luồng chờ trong lệnh đọc không có hạn. Em cân ba cách, thử read timeout 300 ms và client thứ ba nhận được PONG. Nếu client của em phải giữ kết nối lâu, em sẽ chuyển sang virtual thread và đặt trần số kết nối.”</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng read timeout chặn được mọi client rề rà.</strong> <code>setSoTimeout</code> tính cho <em>từng lần</em> <code>read()</code> bị chặn, không phải cho cả dòng lệnh. Kẻ tấn công cứ nhỏ giọt một byte trước khi hết hạn là <code>readLine()</code> chờ tiếp (kiểu tấn công “slowloris”). Muốn chặn phải có thêm hạn tổng cho mỗi request, giới hạn độ dài dòng và giới hạn số kết nối.</p></div>
<h3>Phiếu chấm từng câu</h3>
<p>Chấm mỗi câu 0–4. Mỗi gợi ý phải nhận trừ 1 điểm, không xuống dưới 0.</p>

<table><thead><tr><th>Điểm</th><th>Nghe thấy gì</th><th>Ví dụ với câu “volatile là gì?”</th></tr></thead><tbody><tr><td>0</td><td>Không trả lời được hoặc sai cốt lõi</td><td>“volatile khoá biến lại.”</td></tr><tr><td>1</td><td>Định nghĩa đúng, dừng ở đó</td><td>“Luồng khác thấy giá trị mới.”</td></tr><tr><td>2</td><td>Thêm cơ chế</td><td>Nói được happens-before giữa lần ghi và lần đọc sau.</td></tr><tr><td>3</td><td>Thêm bằng chứng và giới hạn</td><td><code>count++</code> vẫn mất lượt; kể cách tái hiện.</td></tr><tr><td>4</td><td>Thêm đánh đổi</td><td>Khi nào dùng atomic hoặc khoá thay vì volatile, và vì sao.</td></tr></tbody></table>
<p>Bài code (phần C) chấm bốn ý, mỗi ý 1 điểm: hỏi lại trước khi code · đúng và an toàn đa luồng · tự kiểm thử trường hợp biên · nói được độ phức tạp và giới hạn. Phần E: hỏi được câu cụ thể về công việc, xem <a href="/courses/interview-prep/learn?lessonSlug=pv-2-4-cau-hoi-lai">câu hỏi để hỏi lại (2.4)</a>.</p>

<p>Có một cờ riêng ngoài điểm số: <strong>nói sai mà chắc chắn</strong>. “Em không chắc, em đoán là… và em sẽ kiểm bằng…” an toàn hơn nhiều so với khẳng định sai. Khi không hiểu câu hỏi, xem <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">cách xin nhắc lại (8.4)</a>.</p>

<p>Điểm mỗi phần = tổng điểm các câu / (4 × số câu) × trọng số của phần. Chép phiếu vào tệp <code>scores.txt</code>, mỗi dòng sáu cột, rồi chạy <code>java 05-score.java scores.txt</code>. Không truyền tệp thì chương trình dùng dữ liệu mẫu <strong>bịa ra để minh hoạ</strong>.</p>

<pre><code class="language-java">import java.nio.file.*;
import java.util.*;

class ScoreSheet {
    // phần;câu;điểm 0-4;số gợi ý;số giây nói;nói sai mà chắc chắn (y/n)
    static final String SAMPLE = """
        A;13.1 q4;3;0;95;n
        A;13.1 q7;2;1;60;n
        A;13.2 q1;4;0;110;n
        A;13.2 q2;1;1;15;y
        B;13.2 q20;3;0;80;n
        B;13.2 q21;2;0;200;n
        B;13.2 q23;1;2;70;n
        C;hit counter;3;1;900;n
        D;incident story;2;0;230;n
        E;my questions;3;0;120;n
        """;
    static final Map&lt;String, Integer&gt; WEIGHT =
            new TreeMap&lt;&gt;(Map.of("A", 30, "B", 25, "C", 25, "D", 15, "E", 5));

    public static void main(String[] args) throws Exception {
        String text = args.length &gt; 0 ? Files.readString(Path.of(args[0])) : SAMPLE;
        var sums = new HashMap&lt;String, int[]&gt;();           // phần -&gt; {tổng điểm, số câu}
        var redo = new ArrayList&lt;String&gt;();
        for (String line : text.strip().split("&#92;&#92;R")) {
            String[] f = line.split(";");
            int score = Math.max(0, Integer.parseInt(f[2]) - Integer.parseInt(f[3]));
            int seconds = Integer.parseInt(f[4]);
            var s = sums.computeIfAbsent(f[0], k -&gt; new int[2]);
            s[0] += score;
            s[1]++;
            var why = new ArrayList&lt;String&gt;();
            if (score &lt;= 1) why.add("score " + score);
            if (f[5].equals("y")) why.add("CONFIDENTLY WRONG");
            boolean talk = f[0].equals("A") || f[0].equals("B") || f[0].equals("D");
            if (talk &amp;&amp; seconds &gt; 150) why.add("too long " + seconds + "s");
            if (talk &amp;&amp; seconds &lt; 20) why.add("too short " + seconds + "s");
            if (!why.isEmpty()) redo.add(f[1] + ": " + String.join(", ", why));
        }
        double total = 0;
        for (var w : WEIGHT.entrySet()) {
            int[] s = sums.getOrDefault(w.getKey(), new int[] {0, 1});
            double points = (double) w.getValue() * s[0] / (4 * s[1]);
            total += points;
            System.out.printf(Locale.ROOT, "block %s: %4.1f / %d%n", w.getKey(), points, w.getValue());
        }
        System.out.printf(Locale.ROOT, "total : %4.1f / 100%n", total);
        System.out.println("redo:");
        redo.forEach(r -&gt; System.out.println("  " + r));
    }
}</code></pre>
<pre><code class="language-bash">java 05-score.java</code></pre>
<div class="out">block A: 15.0 / 30
block B: 10.4 / 25
block C: 12.5 / 25
block D:  7.5 / 15
block E:  3.8 / 5
total : 49.2 / 100
redo:
  13.1 q7: score 1
  13.2 q2: score 0, CONFIDENTLY WRONG, too short 15s
  13.2 q21: too long 200s
  13.2 q23: score 0
  incident story: too long 230s</div>
<p>Đọc kết quả: phần A được (3 + 1 + 4 + 0) / 16 × 30 = 15 điểm; câu <code>13.1 q7</code> được 2 nhưng nhận một gợi ý nên còn 1. Danh sách <code>redo</code> chính là việc của tuần sau. Ngưỡng tự đặt để đi thi thật: tổng từ 70, không phần nào dưới nửa trọng số, không còn cờ “sai mà chắc chắn”.</p>

<h3>Tự ghi hình và tự chấm</h3>
<p>Trên macOS: mở QuickTime Player, chọn File rồi New Movie Recording để quay mặt; hoặc bấm Shift + Command + 5 để quay màn hình khi làm bài code, nhớ chọn micro trong mục Options. Trên Windows: quay mặt bằng app Camera; quay màn hình kèm micro bằng Snipping Tool (Windows 11, chọn chế độ quay video và bật micro) hoặc OBS Studio. Máy nào cũng quay thử 20 giây trước để chắc có tiếng.</p>

<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Chỉ nghe, không nhìn</span><span class="lz-d">Câu nào mở đầu vòng vo? Câu nào không có kết luận?</span></div><div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">Chấm nội dung</span><span class="lz-d">Mở đáp án mẫu 13.1–13.3, cho 0–4, đánh dấu câu sai.</span></div><div class="lz-step"><span class="lz-k">Lượt 3</span><span class="lz-t">Xem hình</span><span class="lz-d">Mắt nhìn đâu, quãng im lặng khi code, có đọc giấy không.</span></div><div class="lz-step"><span class="lz-k">Chốt</span><span class="lz-t">Chọn 3 lỗi</span><span class="lz-d">Chỉ sửa ba lỗi lớn nhất trước buổi sau.</span></div></div>
<p>Ghi mốc thời gian bắt đầu và kết thúc mỗi câu; số giây đó là cột thứ năm của phiếu. Chương trình đánh dấu câu nói trên 150 giây (lan man) hoặc dưới 20 giây (cụt). Hai mốc này cũng là quy ước của bài.</p>

<div class="callout warn"><p>Bản ghi là dữ liệu cá nhân. Đóng cửa sổ có mật khẩu, tệp <code>.env</code>, terminal đang SSH vào VPS trước khi quay màn hình. Không đăng công khai. Quay bạn bè thì hỏi trước. Không ghi lén buổi phỏng vấn thật. Nếu “nhà tuyển dụng” bảo chạy một kho mã lạ, xem <a href="/courses/interview-prep/learn?lessonSlug=pv-7-4-take-home">cách chạy mã của người lạ an toàn (7.4)</a>.</p></div>
<h3>Kế hoạch ôn 2 tuần trước buổi thật</h3>
<table><thead><tr><th>Ngày</th><th>Việc</th><th>Đầu ra phải có</th></tr></thead><tbody><tr><td>1</td><td>Mock số 1, cấp fresher</td><td>Điểm gốc và danh sách redo</td></tr><tr><td>2</td><td>JVM, bộ nhớ, GC: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a></td><td>Nói 2 phút không nhìn vở</td></tr><tr><td>3</td><td>Wrapper, String, equals/hashCode: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>Chạy lại một demo</td></tr><tr><td>4</td><td>HashMap, ConcurrentHashMap: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">3.4</a></td><td>Vẽ đường đi của put</td></tr><tr><td>5</td><td>happens-before, khoá: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td><td>Tự giải thích một race</td></tr><tr><td>6</td><td>Pool, CompletableFuture: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">9.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">9.3</a></td><td>Vẽ đường core, queue, max, reject</td></tr><tr><td>7</td><td>Mock số 2, cấp 1–2 năm</td><td>So điểm với ngày 1</td></tr><tr><td>8</td><td>Code: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a> và bài hit counter; generics, stream: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td><td>Hai bài viết lại từ trang trắng; nói được erasure và stream lười</td></tr><tr><td>9</td><td>Chẩn đoán: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">12.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a></td><td>Tự chụp và đọc một thread dump</td></tr><tr><td>10</td><td>Hai câu chuyện STAR</td><td>Mỗi chuyện dưới 150 giây</td></tr><tr><td>11</td><td>Câu redo còn lại</td><td>Mỗi câu đạt từ 3</td></tr><tr><td>12</td><td>Mock số 3, cấp đúng với vị trí ứng tuyển</td><td>Đối chiếu ngưỡng tự đặt</td></tr><tr><td>13</td><td>Sửa đúng 3 lỗi lớn nhất</td><td>Ghi âm lại riêng 3 câu đó</td></tr><tr><td>14</td><td>Nghỉ nhẹ, đọc phiếu tóm tắt</td><td>Kiểm micro, mạng, JDK; ngủ đủ</td></tr></tbody></table>
<p>Mỗi ngày kết thúc bằng 10 phút trả lời lại các câu của hai ngày trước. Nếu chỉ còn 3 ngày thì sao? Làm một mock, sửa danh sách redo, làm thêm một mock. Đừng học chủ đề hoàn toàn mới vào đêm cuối. Việc ngày hôm đó xem <a href="/courses/interview-prep/learn?lessonSlug=pv-9-4-tong-ket">checklist sẵn sàng (9.4)</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Nhiều đội dùng <strong>phiếu chấm theo tiêu chí</strong> thay vì cảm giác chung; khi bạn phỏng vấn người khác sau này, hãy viết mốc điểm trước khi gặp họ.</li><li>Review code của bộ đếm kiểu này sẽ hỏi: map có trần không, tên chỉ số có đến từ người dùng không. Dịch vụ thật thường dùng thư viện đo lường có sẵn thay vì tự viết.</li><li>Mọi lời gọi mạng và mọi lần đọc socket cần hạn chờ; review trả lại mã thiếu hạn. Tên luồng đặt theo pool để đọc thread dump.</li><li>Quan sát: <code>jcmd &lt;pid&gt; Thread.print</code> để xem ai đang chờ gì; JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>) khi cần số liệu theo thời gian.</li><li>Cẩn thận với virtual thread: ở JDK 21, <code>Thread.print</code> không liệt kê các virtual thread đã được tháo khỏi carrier (luồng nền tảng chở nó). Client đang chờ đọc vì thế “biến mất” khỏi dump. Hãy dùng <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json &lt;tệp&gt;</code> rồi tìm trong tệp đó.</li><li>Viết lại sự cố không đổ lỗi cá nhân: dòng thời gian, nguyên nhân, việc cần làm. Đó cũng là nguyên liệu STAR tốt nhất.</li></ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>[Fresher] “Thread dump không có luồng nào BLOCKED. Vậy chắc chắn không kẹt khoá?”</strong> Không. Chờ <code>ReentrantLock</code> hiện là <code>WAITING</code>; phải đọc stack xem có <code>park</code> trong lúc lấy khoá. <em>Vì sao khác?</em> <code>BLOCKED</code> chỉ dành cho việc chờ monitor của <code>synchronized</code>. <strong>Lỗi hay gặp:</strong> coi WAITING là “rảnh”.</p>
<p><strong>[1–2 năm] “Em học Node.js. Java phục vụ nhiều request khác Node ở đâu?”</strong> Node chạy JavaScript trên một luồng chính với event loop (vòng lặp sự kiện), việc nặng CPU làm nghẽn trừ khi đưa sang <code>worker_threads</code>. Java phục vụ kiểu truyền thống bằng nhiều luồng chung một heap, nên phải đồng bộ dữ liệu chia sẻ; từ JDK 21 có thêm virtual thread. <em>Vì sao Java phải lo khoá nhiều hơn?</em> Vì các luồng cùng sửa được một đối tượng. <strong>Lỗi hay gặp:</strong> “Node đơn luồng nên không bao giờ có race” — hai request xen nhau qua <code>await</code> vẫn đua được.</p>
<p><strong>[1–2 năm] “Cache trả về không tìm thấy, database vẫn bị gọi liên tục. Vì sao?”</strong> <code>computeIfAbsent</code> không lưu <code>null</code>. <em>Vì sao lưu “không có” cũng nguy hiểm?</em> Dữ liệu vừa được tạo sẽ bị che tới khi hết hạn, và khoá rác làm đầy cache. <strong>Lỗi hay gặp:</strong> lưu vĩnh viễn.</p>
<p><strong>[3–4 năm] “Chuyển sang virtual thread rồi thì bỏ timeout được chưa?”</strong> Chưa. Luồng rẻ hơn nhưng kết nối, bộ nhớ và tài nguyên phía sau vẫn có hạn. <em>Vì sao pool cũ từng “vô tình” bảo vệ hệ thống?</em> Số luồng là trần ngầm; bỏ nó thì phải đặt trần tường minh, ví dụ bằng <code>Semaphore</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">bài 10.2</a>). <strong>Lỗi hay gặp:</strong> “virtual thread làm mọi thứ nhanh hơn”.</p>
<p><strong>[3–4 năm] “top(k) của em sai số bao nhiêu khi đang tải?”</strong> Không đưa ra được một con số bảo đảm: mỗi khoá được đọc ở một thời điểm khác nhau. <em>Vì sao không khoá cả map?</em> Mọi <code>hit</code> sẽ phải xếp hàng chỉ để phục vụ thống kê. <strong>Lỗi hay gặp:</strong> “ConcurrentHashMap nên duyệt là ảnh chụp”.</p>

<h3>Nếu buổi thật đi lệch kịch bản</h3>
<table><thead><tr><th>Tình huống</th><th>Làm gì</th></tr></thead><tbody><tr><td>Bị cắt lời</td><td>Dừng, trả lời đúng câu mới. Họ đang giúp bạn tiết kiệm giờ.</td></tr><tr><td>Không biết</td><td>Nói phần chắc, phần đoán và cách kiểm.</td></tr><tr><td>Code không biên dịch</td><td>Đọc to thông báo lỗi, sửa từ lỗi đầu tiên.</td></tr><tr><td>Hết giờ khi code dở</td><td>Nói còn thiếu gì và sẽ kiểm trường hợp nào.</td></tr><tr><td>Phát hiện câu trước mình nói sai</td><td>Xin sửa ngắn gọn. Tự sửa tốt hơn để nguyên.</td></tr></tbody></table>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Đây là bản rút gọn để làm hôm nay; buổi đủ 60 phút xếp vào ngày 1 của kế hoạch.</p>
<div class="callout ok"><ol><li>Chạy <code>java 01-script.java junior 7</code>, bấm giờ và ghi âm câu trả lời cho hai câu đầu của phần A, mỗi câu tối đa 150 giây.</li><li>Trước khi chạy <code>02-predict.java</code>, viết ra giấy năm dòng bạn đoán.</li><li>Trong <code>04-idle.java</code> đổi <code>newFixedThreadPool(2)</code> ở dòng đầu thành <code>newFixedThreadPool(3)</code>, đoán kết quả rồi chạy.</li><li>Tạo <code>scores.txt</code> với hai câu vừa ghi âm (sáu cột, cách nhau bằng dấu chấm phẩy), chạy <code>java 05-score.java scores.txt</code>.</li></ol><p><strong>Đạt khi:</strong> dòng đầu của <code>04-idle.java</code> đổi từ “no reply” sang “PONG” và bạn giải thích được vì sao đó chưa phải cách sửa (thêm một client im lặng nữa là kẹt lại); <code>05-score.java</code> in <code>total</code> từ phiếu của chính bạn.</p></div>
<p>Tiếp theo: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-6-lab">lab chương 13 và mốc dự án (13.6)</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Mock interview (phỏng vấn thử)</span><span class="v">Buổi tập có giờ, có người hỏi và có chấm điểm.</span></div><div class="kv"><span class="k">Rubric (phiếu chấm theo tiêu chí)</span><span class="v">Bảng mô tả mỗi mức điểm trông như thế nào.</span></div><div class="kv"><span class="k">Follow-up (câu đào sâu)</span><span class="v">Câu hỏi tiếp dựa trên câu bạn vừa trả lời.</span></div><div class="kv"><span class="k">Trade-off (đánh đổi)</span><span class="v">Được cái này thì mất cái khác.</span></div><div class="kv"><span class="k">Read timeout (hạn đọc)</span><span class="v">Thời gian tối đa một lần đọc được chờ.</span></div><div class="kv"><span class="k">Thread dump (ảnh chụp luồng)</span><span class="v">Danh sách mọi luồng, trạng thái và stack tại một lúc.</span></div><div class="kv"><span class="k">Seed (hạt giống ngẫu nhiên)</span><span class="v">Con số làm bộ sinh ngẫu nhiên cho lại cùng dãy.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Vòng 60 phút gồm khởi động, JVM và collections, đa luồng, code, sự cố, và phần bạn hỏi.</li><li>Để máy bốc đề; không tạm dừng, không tra cứu trong buổi thử.</li><li>Chấm 0–4 theo thang định nghĩa, cơ chế, bằng chứng, đánh đổi; gợi ý bị trừ điểm; “sai mà chắc chắn” có cờ riêng.</li><li>Câu chuyện sự cố cần bằng chứng, phương án, cái giá, và chỉ kể điều bạn đã tự làm.</li><li>Xem lại bản ghi ba lượt rồi chỉ sửa ba lỗi lớn nhất.</li><li>Hai tuần gồm ba buổi mock, ôn xen kẽ theo danh sách redo, ngày cuối nghỉ nhẹ.</li></ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.State.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — Thread.State</span><span class="lc-sub">Đọc đúng nghĩa từng trạng thái luồng.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — ConcurrentHashMap</span><span class="lc-sub">Hợp đồng của computeIfAbsent và duyệt đồng thời.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — LongAdder</span><span class="lc-sub">Vì sao sum() không phải ảnh chụp nguyên tử.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/Socket.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc — Socket</span><span class="lc-sub">Ý nghĩa của setSoTimeout.</span></span></a>
</div>
`,
    },
    {
      title: "13.6 — 🧪 Lab 13: interview answers with evidence + Project milestone 13|||13.6 — 🧪 Lab 13: trả lời phỏng vấn bằng bằng chứng + 🛠 Mốc dự án 13",
      slug: "jvc-13-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Kiểm sáu khẳng định bằng mã, viết bộ chạy việc theo thứ tự từng khoá trong giờ, và biến dự án CTCache thành câu chuyện phỏng vấn mà mọi con số đều có bằng chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.6 · Lab and project milestone</span>
<h2>In an interview, only a claim with evidence survives the next “why”</h2>
<p class="lead">This lab turns Chapter 13 into three hands-on jobs: test six claims with code, solve a live-coding problem you have not seen, and write a project story in which every number has a source.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a> (question banks), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a> (Java-specific coding) and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a> (mock interview and scoring sheet). This lab does not re-teach them; it makes you use them.</p></div>

<h3>Context and task</h3>
<p>A made-up situation: you have a Java backend internship interview. The interviewer brings three challenges. First, a few sentences that sound right, and asks whether you agree. Second, a short coding problem. Third: “Tell me about your project.”</p>
<p>Think of a courtroom. “I remember it that way” is not enough; you need an exhibit. Here the exhibit is a program that runs, or a file of measurements.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ticket 1 · 20 min</span><span class="lz-t">Check claims</span><span class="lz-d">Guess true or false, write an experiment, then conclude.</span></div>
<div class="lz-step"><span class="lz-k">Ticket 2 · 30 min</span><span class="lz-t">Live coding</span><span class="lz-d">An executor that keeps order per key.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 13</span><span class="lz-t">Tell the project</span><span class="lz-d">A one-page story where every number has evidence.</span></div>
</div>
<p>You need JDK 21. Each program is one file, run with <code>java Name.java</code>. Measurements were taken on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores); each output block is a single run, and your machine will differ.</p>

<h3>Requirements</h3>
<p><strong>Ticket 1.</strong> A candidate says the six sentences below. For each one:</p>
<ol>
<li>Write your guess, true or false, <em>before</em> running anything.</li>
<li>Write a method <code>claimN()</code> that prints evidence.</li>
<li>Prepare a spoken answer under 60 seconds: verdict, mechanism, damage if you believe it wrongly.</li>
</ol>
<table><thead><tr><th>No.</th><th>Claim to test</th></tr></thead><tbody>
<tr><td>1</td><td>for-each over a <code>PriorityQueue</code> goes in priority order.</td></tr>
<tr><td>2</td><td><code>list.subList(0, 2)</code> is an independent copy.</td></tr>
<tr><td>3</td><td>With a <code>LinkedHashMap</code> in <code>accessOrder</code> mode, calling <code>get</code> during for-each is safe because it only reads.</td></tr>
<tr><td>4</td><td><code>new ReentrantLock()</code> is a fair lock by default (longest waiter first).</td></tr>
<tr><td>5</td><td><code>Thread.interrupted()</code> only reads the interrupt flag and changes nothing.</td></tr>
<tr><td>6</td><td>A <code>Semaphore</code> created with 2 permits never has more than 2.</td></tr>
</tbody></table>
<p><strong>Ticket 2.</strong> CTCache receives commands from many clients. Write <code>submit(key, task)</code> so that:</p>
<ol>
<li>Tasks of the <em>same key</em> run one after another, in submission order.</li>
<li>Tasks of <em>different keys</em> may run in parallel on a shared pool.</li>
<li>If a task throws, its sender gets the error, and later tasks of that key still run.</li>
<li>A key with no more work leaves no entry in the map.</li>
<li>No thread or pool per key.</li>
</ol>
<p>Picture a bank with a few shared counters. Transactions of one account must queue in order. Different accounts can be served at the same time.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Key acc-1</span><span class="lz-v">task 1 → task 2 → task 3 (chained)</span></div>
<div class="lz-layer"><span class="lz-k">Key acc-2</span><span class="lz-v">task 1 → task 2 (its own chain, no waiting for acc-1)</span></div>
<div class="lz-layer"><span class="lz-k">Shared pool</span><span class="lz-v">a few threads that pick up whichever task has reached its turn</span></div>
</div>
<p>What if order is not kept? Two balance <code>SET</code> commands arrive back to back, the older one runs after the newer one, and the old value wins. No exception tells you.</p>

<h3>Starter code</h3>
<p><code>01-claims-starter.java</code> already contains the experiment for claim 1:</p>
<pre><code class="language-java">import java.util.*;

class ClaimsStarter {
    // Claim 1: "for-each over a PriorityQueue visits elements in priority order"
    static void claim1() {
        PriorityQueue&lt;Integer&gt; q = new PriorityQueue&lt;&gt;(List.of(5, 1, 4, 2, 3));
        List&lt;Integer&gt; seen = new ArrayList&lt;&gt;();
        for (int x : q) seen.add(x);
        System.out.println("claim1 for-each = " + seen);
    }

    public static void main(String[] args) {
        claim1();
        // TODO claim2 .. claim6: one small experiment for each claim
    }
}</code></pre>
<pre><code class="language-bash">java 01-claims-starter.java</code></pre>
<div class="out">claim1 for-each = [1, 2, 4, 5, 3]</div>
<p>Is this one line enough to answer claim 1? Think about what you need to compare it with.</p>
<p><code>03-keyed-starter.java</code> is the broken version of Ticket 2. The first task sleeps 100 ms on purpose so the bug shows:</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedStarter {
    static final class KeyedExecutor {
        private final Executor pool;

        KeyedExecutor(Executor pool) { this.pool = pool; }

        // BUG: tasks of the same key can run at the same time and out of order
        CompletableFuture&lt;Void&gt; submit(String key, Runnable task) {
            return CompletableFuture.runAsync(task, pool);
        }
    }

    static void pause(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        KeyedExecutor keyed = new KeyedExecutor(pool);
        List&lt;String&gt; log = Collections.synchronizedList(new ArrayList&lt;&gt;());
        CompletableFuture&lt;Void&gt; a = keyed.submit("acc-1", () -&gt; { pause(100); log.add("SET balance=100"); });
        CompletableFuture&lt;Void&gt; b = keyed.submit("acc-1", () -&gt; log.add("SET balance=50"));
        CompletableFuture.allOf(a, b).join();
        System.out.println("sent     = [SET balance=100, SET balance=50]");
        System.out.println("executed = " + log);
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 03-keyed-starter.java</code></pre>
<div class="out">sent     = [SET balance=100, SET balance=50]
executed = [SET balance=50, SET balance=100]</div>
<p>The write of 50 ran before the write of 100. The final balance is 100 although the last command said 50. <code>Thread.sleep</code> only makes the bad schedule likely; in real life it could be a slow disk or a GC (garbage collection) pause.</p>

<h3>Three levels of hints</h3>
<p>Work for at least 10 minutes before reading the next level. In a real interview asking for a hint is fine, but say where you are stuck.</p>
<table><thead><tr><th>Level</th><th>Ticket 1</th><th>Ticket 2</th></tr></thead><tbody>
<tr><td>1 · Direction</td><td>Each claim promises something. What would break the promise?</td><td>A later task must hook onto the earlier one. Remember the tail of each key.</td></tr>
<tr><td>2 · Tools</td><td>Compare for-each with <code>poll</code>; write through the view, then change the source list; call <code>interrupted()</code> twice; <code>release()</code> without <code>acquire()</code>.</td><td><code>ConcurrentHashMap.compute</code> to read and replace the tail atomically; <code>CompletableFuture</code> to chain steps.</td></tr>
<tr><td>3 · Nearly there</td><td>Wrap the suspicious calls in <code>try/catch (ConcurrentModificationException e)</code> and print the exception name.</td><td>Use two futures: a chain link that never fails, and a result returned to the sender. Clean up with <code>tails.remove(key, next)</code>.</td></tr>
</tbody></table>

<h3>Scoring rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>Six correct verdicts, each with output</td><td>0.25 per claim</td><td>1.5</td></tr>
<tr><td>Spoken answers include mechanism and consequence</td><td>Record them, under 60 seconds each</td><td>1.5</td></tr>
<tr><td>Per-key order holds, other keys run in parallel</td><td>Put a slow task first; time one key against eight keys</td><td>2</td></tr>
<tr><td>A failure does not break the chain, sender gets it</td><td>Submit a throwing task, then a normal one</td><td>1</td></tr>
<tr><td>No leaked map entries</td><td>After completion the size is 0</td><td>1</td></tr>
<tr><td>Milestone 13: the story passes the checker</td><td><code>06-claim-check.java</code> exits with code 0</td><td>2</td></tr>
<tr><td>Milestone 13: three “why” questions answered</td><td>With a trade-off and a limit</td><td>1</td></tr>
</tbody></table>
<p>The pass mark set for this lab is 7. It is not any company's standard.</p>

<h3>How teams do it at work</h3>
<ul>
<li>A reviewer who sees a <code>subList</code> escaping a method often asks for <code>List.copyOf(list.subList(a, b))</code>, so the receiver is not tied to the source list.</li>
<li>Per-key ordering is often delegated to infrastructure when possible: Kafka, for example, keeps order within one partition, and records with the same key are normally sent to the same partition.</li>
<li>The pool has named threads and a bounded queue, and the number of keys with pending work is measured.</li>
<li>A number in a report travels with the command that was run, the machine setup and the result file. Never paste customer data or company secrets into an interview story.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>[Fresher] “Can you return a <code>subList</code> as a result page?”</strong> Sample: it is a view of the source list, so I copy it with <code>List.copyOf</code>. <em>Why does the view throw <code>ConcurrentModificationException</code>?</em> The source list changed structurally behind its back. Common mistake: believing this exception needs several threads.</p>
<p><strong>[1–2 years] “The test passed once. Is the order correct?”</strong> Sample: not yet, thread scheduling varies between runs; I force a bad schedule (slow first task) and argue with happens-before (what is done earlier is guaranteed visible later). <em>Why does <code>counters[k]++</code> in the solution not need to be atomic?</em> Tasks of one key form a chain, and a task is submitted only after the previous one finished. Order alone is not enough, the write must also be visible: the earlier task's writes happen-before the later task, because the future completes and only then is the later task handed to the <code>Executor</code>. When the old chain has been removed and the key starts a new one, this edge goes through <code>ConcurrentHashMap</code>'s <code>remove</code> → <code>compute</code>. Common mistake: “because it printed 2000”.</p>
<p><strong>[1–2 years] “Node.js is single-threaded. Would it need this?”</strong> Sample: it may. Two requests changing one account still interleave at <code>await</code> points; people chain Promises per key. <em>How does Java differ?</em> In one Node process, JavaScript between two <code>await</code>s is not interrupted by another main thread; Java threads really run at the same time. Common mistake: “single-threaded means no races”.</p>
<p><strong>[3–4 years] “The service runs as two copies. Is per-key order still kept?”</strong> Sample: no, the map lives in one JVM. Route the same key to the same place, or let the database reject stale writes with a version column. <em>Why is an in-JVM lock not enough?</em> Two processes share no memory. Common mistake: adding <code>synchronized</code>.</p>
<p><strong>[3–4 years] “What about one very hot key?”</strong> Sample: its chain keeps growing and every link holds memory; the pool's queue does not see tasks still waiting in the chain, so bounding that queue does not protect you. Count pending tasks per key or globally and reject above a limit. <em>Why do more threads not help?</em> One key runs one task at a time. Common mistake: “make the pool bigger”.</p>
<p>An attacker sees the same weak point: flooding one key to fill memory. A cap on pending tasks and a per-client rate limit are two layers of defence.</p>

<h3>🚀 Extra challenges</h3>
<ol>
<li>Call <code>pool.shutdown()</code> and only then <code>submit</code>. Check <code>result.isDone()</code>. Hint: read the <code>else</code> and <code>catch</code> branches of the <code>uniRunNow</code> excerpt in the solution and predict first; fix it so a sender never waits forever, including when the task is chained behind a running one.</li>
<li>Put a global cap of 1,000 pending tasks with a <code>Semaphore</code>. Return each permit exactly once, and use claim 6 to explain why.</li>
<li>Rewrite it with one virtual thread and one queue per active key, then compare how hard the cleanup is.</li>
</ol>

<h3>🛠 Project milestone 13 — turn CTCache into an interview story with evidence</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson 0.8</a>. Earlier milestones gave you code and measurements, especially <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">milestone 12</a>. Now you tell them. The full defence belongs to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-3-ctcache-bao-ve">lesson 14.3</a>.</p>
<p><strong>Deliverables</strong></p>
<ol>
<li><code>docs/interview-story.md</code> with five points: Problem, Decision, Result, Limit, Trade-off.</li>
<li>At least one measurement file you produced yourself, in the same folder.</li>
<li>After each sentence with a number, a tag <code>{file-name :: one whole line from the file}</code>.</li>
<li>Checker output with <code>failures = 0</code>, plus three “why” questions with answers.</li>
</ol>
<p>The checker is given. It finds every number in a sentence and demands that the number appears in a quoted line. Lines starting with <code>#</code> are skipped.</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;

class ClaimCheck {
    static final Pattern TAG = Pattern.compile("&#92;&#92;{([^{}:]+)::([^{}]+)&#92;&#92;}");
    static final Pattern NUMBER = Pattern.compile("&#92;&#92;d+");

    public static void main(String[] args) throws Exception {
        Path story = Path.of(args[0]);
        Path dir = story.toAbsolutePath().getParent();
        int failures = 0, checked = 0, lineNo = 0;
        for (String line : Files.readAllLines(story, StandardCharsets.UTF_8)) {
            lineNo++;
            if (line.isBlank() || line.startsWith("#")) continue;
            String claim = TAG.matcher(line).replaceAll("");
            List&lt;String&gt; numbers = NUMBER.matcher(claim).results().map(MatchResult::group).toList();
            if (numbers.isEmpty()) continue;           // no number, nothing to prove
            checked++;
            Set&lt;String&gt; proven = new HashSet&lt;&gt;();
            String problem = null;
            Matcher tag = TAG.matcher(line);
            while (tag.find()) {
                Path file = dir.resolve(tag.group(1).strip());
                String quote = tag.group(2).strip();
                // a whole line must match, so "_ms=12" does not pass on "_ms=120"
                if (!Files.exists(file)) problem = "missing file " + tag.group(1).strip();
                else if (Files.readAllLines(file).stream().noneMatch(l -&gt; l.strip().equals(quote)))
                    problem = "no line &#92;"" + quote + "&#92;"";
                else NUMBER.matcher(quote).results().forEach(m -&gt; proven.add(m.group()));
            }
            List&lt;String&gt; unproven = numbers.stream().filter(n -&gt; !proven.contains(n)).toList();
            if (problem == null &amp;&amp; !unproven.isEmpty()) problem = "no evidence for " + unproven;
            if (problem != null) failures++;
            System.out.println((problem == null ? "OK   " : "FAIL ") + "line " + lineNo
                    + (problem == null ? "" : ": " + problem));
        }
        System.out.println("claims with numbers = " + checked + ", failures = " + failures);
        System.exit(failures == 0 ? 0 : 1);
    }
}</code></pre>
<p>The sample measurement file <code>perf.txt</code> holds the last three lines of one run of the Ticket 2 solution. The draft <code>story-draft.md</code>:</p>
<pre><code class="language-text"># CTCache: commands of one key run in order
Problem: two SET commands on one key could finish in the wrong order.
Decision: one chain of tasks per key, on a shared pool of 8 threads. {perf.txt :: tasks=40 sleep_ms=20 pool=8}
Result: 40 tasks of 20 ms took 116 ms on 8 keys and 922 ms on one key. {perf.txt :: tasks=40 sleep_ms=20 pool=8} {perf.txt :: eight_keys_ms=116} {perf.txt :: one_key_ms=922}
My cache is 10 times faster now.
Trade-off: a hot key still runs one task at a time.</code></pre>
<pre><code class="language-bash">java 06-claim-check.java story-draft.md</code></pre>
<div class="out">OK   line 3
OK   line 4
FAIL line 5: no evidence for [10]
claims with numbers = 3, failures = 1</div>
<p>The rejected sentence says the cache is 10 times faster. That number is in no file, and it does not match the division either: 922 over 116 is close to 8. <code>story-final.md</code> replaces it with a sentence that states a limit. Here is the whole file; copy it and edit:</p>
<pre><code class="language-text"># CTCache: commands of one key run in order
Problem: two SET commands on one key could finish in the wrong order.
Decision: one chain of tasks per key, on a shared pool of 8 threads. {perf.txt :: tasks=40 sleep_ms=20 pool=8}
Result: 40 tasks of 20 ms took 116 ms on 8 keys and 922 ms on one key. {perf.txt :: tasks=40 sleep_ms=20 pool=8} {perf.txt :: eight_keys_ms=116} {perf.txt :: one_key_ms=922}
Limit: this is a simulation with sleep, not network or disk.
Trade-off: a hot key still runs one task at a time.</code></pre>
<pre><code class="language-bash">java 06-claim-check.java story-final.md</code></pre>
<div class="out">OK   line 3
OK   line 4
claims with numbers = 2, failures = 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing <code>failures = 0</code> and believing the story is true.</strong> The checker only looks for the number <em>being present</em> in the evidence. Swap 116 and 922 in the sentence and it still says OK. Numbers written as words slip through too. The machine catches invented numbers; the meaning is yours to re-read.</p></div>
<table><thead><tr><th>Topic</th><th>Build the story around</th><th>Minimum evidence</th></tr></thead><tbody>
<tr><td>CTCache (original)</td><td>One decision on concurrency, LRU or TTL</td><td>p99 before and after</td></tr>
<tr><td>Durable job queue</td><td>No lost jobs after a crash</td><td>Jobs sent and jobs recovered</td></tr>
<tr><td>Rate limiter</td><td>Correct counting under many threads</td><td>Requests allowed against the cap</td></tr>
<tr><td>Chat server</td><td>A slow-reading client</td><td>Broadcast time before and after</td></tr>
<tr><td>Log analyser</td><td>A file larger than the heap</td><td>File size, <code>-Xmx</code>, run time</td></tr>
<tr><td>Your own</td><td>The hardest thing you solved yourself</td><td>One repeatable measurement</td></tr>
</tbody></table>
<div class="callout warn"><p>Only tell what you did yourself. The checker opens whatever paths the tags name, so do not run it on a stranger's story file without reading it, especially if you will send the output to someone.</p></div>
<p><strong>Done when:</strong> the checker exits with code 0 on your file, at least one number points to your own measurement file, and you can tell the whole story in 90 seconds without notes.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<h4>Ticket 1</h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

class ClaimsSolution {
    static void claim1() {
        PriorityQueue&lt;Integer&gt; q = new PriorityQueue&lt;&gt;(List.of(5, 1, 4, 2, 3));
        List&lt;Integer&gt; seen = new ArrayList&lt;&gt;();
        for (int x : q) seen.add(x);
        List&lt;Integer&gt; polled = new ArrayList&lt;&gt;();
        while (!q.isEmpty()) polled.add(q.poll());
        System.out.println("claim1 for-each = " + seen);
        System.out.println("claim1 poll     = " + polled);
    }

    static void claim2() {
        List&lt;String&gt; all = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        List&lt;String&gt; page = all.subList(0, 2);
        page.set(0, "Z");
        System.out.println("claim2 after page.set: all = " + all);
        all.add("e");
        try {
            System.out.println(page.size());
        } catch (ConcurrentModificationException e) {
            System.out.println("claim2 after all.add: page.size() -&gt; " + e.getClass().getSimpleName());
        }
    }

    static void claim3() {
        Map&lt;String, Integer&gt; lru = new LinkedHashMap&lt;&gt;(16, 0.75f, true);
        lru.put("a", 1);
        lru.put("b", 2);
        lru.put("c", 3);
        try {
            for (String k : lru.keySet()) lru.get(k);
            System.out.println("claim3 no exception");
        } catch (ConcurrentModificationException e) {
            System.out.println("claim3 get() inside for-each -&gt; " + e.getClass().getSimpleName());
        }
    }

    static void claim4() {
        System.out.println("claim4 new ReentrantLock().isFair() = " + new ReentrantLock().isFair());
    }

    static void claim5() {
        Thread.currentThread().interrupt();
        boolean first = Thread.interrupted();
        boolean second = Thread.interrupted();
        System.out.println("claim5 Thread.interrupted(): first=" + first + ", second=" + second);
    }

    static void claim6() {
        Semaphore permits = new Semaphore(2);
        permits.release();
        System.out.println("claim6 Semaphore(2) after a stray release(): " + permits.availablePermits());
    }

    public static void main(String[] args) {
        claim1();
        claim2();
        claim3();
        claim4();
        claim5();
        claim6();
    }
}</code></pre>
<pre><code class="language-bash">java 02-claims-solution.java</code></pre>
<div class="out">claim1 for-each = [1, 2, 4, 5, 3]
claim1 poll     = [1, 2, 3, 4, 5]
claim2 after page.set: all = [Z, b, c, d]
claim2 after all.add: page.size() -&gt; ConcurrentModificationException
claim3 get() inside for-each -&gt; ConcurrentModificationException
claim4 new ReentrantLock().isFair() = false
claim5 Thread.interrupted(): first=true, second=false
claim6 Semaphore(2) after a stray release(): 3</div>
<table><thead><tr><th>No.</th><th>Verdict</th><th>Sample sentence</th></tr></thead><tbody>
<tr><td>1</td><td>False</td><td>Inside is a binary heap: only the top is guaranteed smallest. The Javadoc says the iterator has no particular order. Use <code>poll</code>, or sort a copy.</td></tr>
<tr><td>2</td><td>False</td><td>It is a view: <code>set</code> through it changes the source; adding to the source breaks the view.</td></tr>
<tr><td>3</td><td>False</td><td>In this mode <code>get</code> moves the entry to the end and bumps <code>modCount</code> (the structural change counter), so the iterator notices.</td></tr>
<tr><td>4</td><td>False</td><td>Non-fair by default; write <code>new ReentrantLock(true)</code> for fairness.</td></tr>
<tr><td>5</td><td>False</td><td>It reads and then clears the flag. <code>isInterrupted()</code> only reads.</td></tr>
<tr><td>6</td><td>False</td><td>Permits are just a number; an extra <code>release()</code> raises it. Returning twice destroys the cap.</td></tr>
</tbody></table>
<p>Inside the JDK, claim 3 lives in <code>afterNodeAccess</code> in <code>LinkedHashMap.java</code>: when <code>accessOrder</code> is on and the entry is not last, it relinks it to the tail and runs <code>++modCount</code>. That is also why an LRU (least recently used) cache shared between threads must lock even for reads.</p>
<h4>Ticket 2: why the “obvious” chaining breaks</h4>
<p>Many people write <code>tail.thenRunAsync(task, pool)</code> directly on the previous task:</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedTrap {
    static final ConcurrentHashMap&lt;String, CompletableFuture&lt;Void&gt;&gt; tails = new ConcurrentHashMap&lt;&gt;();

    static CompletableFuture&lt;Void&gt; submit(String key, Runnable task, Executor pool) {
        return tails.compute(key, (k, tail) -&gt; tail == null
                ? CompletableFuture.runAsync(task, pool)
                : tail.thenRunAsync(task, pool));   // looks correct, is not
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List&lt;String&gt; ran = Collections.synchronizedList(new ArrayList&lt;&gt;());
        submit("acc-1", () -&gt; { throw new IllegalStateException("disk full"); }, pool);
        CompletableFuture&lt;Void&gt; second = submit("acc-1", () -&gt; ran.add("second"), pool);
        CompletableFuture&lt;Void&gt; third = submit("acc-1", () -&gt; ran.add("third"), pool);
        second.handle((v, e) -&gt; null).join();
        third.handle((v, e) -&gt; null).join();
        System.out.println("tasks that ran after the failure = " + ran);
        System.out.println("third.isCompletedExceptionally() = " + third.isCompletedExceptionally());
        System.out.println("entries left in map = " + tails.size());
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 04-keyed-trap.java</code></pre>
<div class="out">tasks that ran after the failure = []
third.isCompletedExceptionally() = true
entries left in map = 1</div>
<p>The source shows why. When the previous step ended with an error, the new future simply takes that error and your function is never called. The excerpt below is the whole method used when the previous step is already done (look at the first <code>if</code> branch); a later completion goes through <code>UniRun.tryFire</code>, which also passes the error on with <code>completeThrowable</code>.</p>
<pre><code class="language-java">// CompletableFuture.java (JDK 21) — uniRunNow(...)
private CompletableFuture&lt;Void&gt; uniRunNow(Object r, Executor e, Runnable f) {
    Throwable x;
    CompletableFuture&lt;Void&gt; d = newIncompleteFuture();
    if (r instanceof AltResult &amp;&amp; (x = ((AltResult)r).ex) != null)
        d.result = encodeThrowable(x, r);
    else
        try {
            if (e != null) {
                e.execute(new UniRun&lt;T&gt;(null, d, this, f));
            } else {
                f.run();
                d.result = NIL;
            }
        } catch (Throwable ex) {
            d.result = encodeThrowable(ex);
        }
    return d;
}</code></pre>
<p>The <code>else</code> branch answers what happens when the pool refuses. If the previous step succeeded, the JDK calls <code>e.execute(...)</code>; if that call throws <code>RejectedExecutionException</code>, the <code>catch</code> block puts the error into the future <code>d</code> (the one <code>thenRunAsync</code> returns). Your lambda does not run, so in the solution below nobody completes <code>result</code>. When the task is chained behind one that is still running, <code>UniRun.tryFire</code> also hands over to the pool inside a <code>try</code> and puts the error into <code>d</code> in the same way.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">execute is rejected</span><span class="lz-d">The pool is shut down or full.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">d holds the error</span><span class="lz-d">The link fails; links chained after it are skipped too.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">result hangs</span><span class="lz-d">The lambda never runs, so the sender may wait forever.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — chaining new work onto a future that can fail.</strong> One “disk full” skips every later task of that key. This version never cleans the map, so the failed tail stays forever and every later task chained onto it is skipped. The line <code>entries left in map = 1</code> by itself only shows the missing cleanup: it would print 1 with no failure at all. Fix: the chain link catches everything, and the error goes to the sender through a separate future.</p></div>
<h4>Ticket 2: the correct version</h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedSolution {
    static final class KeyedExecutor {
        private final Executor pool;
        private final ConcurrentHashMap&lt;String, CompletableFuture&lt;Void&gt;&gt; tails = new ConcurrentHashMap&lt;&gt;();

        KeyedExecutor(Executor pool) { this.pool = pool; }

        CompletableFuture&lt;Void&gt; submit(String key, Runnable task) {
            CompletableFuture&lt;Void&gt; result = new CompletableFuture&lt;&gt;();
            CompletableFuture&lt;Void&gt; next = tails.compute(key, (k, tail) -&gt; {
                CompletableFuture&lt;Void&gt; previous =
                        tail == null ? CompletableFuture.completedFuture(null) : tail;
                // errors thrown by the task do not break the chain (a rejecting pool still does; see limits)
                return previous.thenRunAsync(() -&gt; {
                    try {
                        task.run();
                        result.complete(null);
                    } catch (Throwable t) {
                        result.completeExceptionally(t);
                    }
                }, pool);
            });
            // remove only if nobody has queued behind this task
            next.whenComplete((v, e) -&gt; tails.remove(key, next));
            return result;
        }

        int pendingKeys() { return tails.size(); }
    }

    static void pause(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static long timeIt(boolean oneKey, ExecutorService pool) {
        KeyedExecutor keyed = new KeyedExecutor(pool);
        List&lt;CompletableFuture&lt;Void&gt;&gt; all = new ArrayList&lt;&gt;();
        long start = System.nanoTime();
        for (int i = 0; i &lt; 40; i++) {
            String key = oneKey ? "same" : "acc-" + (i % 8);
            all.add(keyed.submit(key, () -&gt; pause(20)));
        }
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).join();
        return (System.nanoTime() - start) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        int poolSize = 8;
        ExecutorService pool = Executors.newFixedThreadPool(poolSize);
        KeyedExecutor keyed = new KeyedExecutor(pool);

        List&lt;String&gt; log = Collections.synchronizedList(new ArrayList&lt;&gt;());
        keyed.submit("acc-1", () -&gt; { pause(100); log.add("SET balance=100"); });
        keyed.submit("acc-1", () -&gt; log.add("SET balance=50")).join();
        System.out.println("executed = " + log);

        CompletableFuture&lt;Void&gt; bad = keyed.submit("acc-2", () -&gt; { throw new IllegalStateException("disk full"); });
        CompletableFuture&lt;Void&gt; good = keyed.submit("acc-2", () -&gt; log.add("after failure"));
        good.join();
        bad.handle((v, e) -&gt; {
            System.out.println("failed task -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
            return null;
        }).join();
        System.out.println("next task ran = " + log.contains("after failure"));

        // 2 000 tasks from 4 producer threads: never two tasks of one key at once
        int[] counters = new int[10];               // deliberately NOT atomic
        List&lt;CompletableFuture&lt;Void&gt;&gt; all = Collections.synchronizedList(new ArrayList&lt;&gt;());
        ExecutorService producers = Executors.newFixedThreadPool(4);
        for (int p = 0; p &lt; 4; p++) {
            producers.execute(() -&gt; {
                for (int i = 0; i &lt; 500; i++) {
                    int k = i % 10;
                    all.add(keyed.submit("k" + k, () -&gt; counters[k]++));
                }
            });
        }
        producers.shutdown();
        producers.awaitTermination(5, TimeUnit.SECONDS);
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).join();
        System.out.println("sum of counters = " + Arrays.stream(counters).sum());

        pause(100);                                  // give the cleanup callbacks time
        System.out.println("keys left in map = " + keyed.pendingKeys());

        System.out.println("tasks=40 sleep_ms=20 pool=" + poolSize);
        System.out.println("one_key_ms=" + timeIt(true, pool));
        System.out.println("eight_keys_ms=" + timeIt(false, pool));
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 05-keyed-solution.java</code></pre>
<div class="out">executed = [SET balance=100, SET balance=50]
failed task -&gt; IllegalStateException: disk full
next task ran = true
sum of counters = 2000
keys left in map = 0
tasks=40 sleep_ms=20 pool=8
one_key_ms=922
eight_keys_ms=116</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">compute per key</div><div class="lz-nsub">Read the old tail and write the new one in one atomic step.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">thenRunAsync on the tail</div><div class="lz-nsub">The task reaches the pool only after the previous link is done.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">try/catch inside the link</div><div class="lz-nsub">Errors go to <code>result</code>; the chain stays healthy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">remove(key, next)</div><div class="lz-nsub">Delete only if the tail is still mine.</div></div></div>
</div>
<p>Why is <code>whenComplete</code> outside <code>compute</code>? If <code>next</code> is already done, the callback runs at once on the current thread and calls <code>remove</code>. Modifying the map from inside its own <code>compute</code> function is forbidden by the Javadoc.</p>
<p>Two limits to say aloud. First, do not pass an executor that runs on the calling thread (such as <code>Runnable::run</code>): the task could run inside <code>compute</code>. A pool using <code>CallerRunsPolicy</code> when full does the same. Second, this version does not handle a pool that rejects work: the link fails, tasks already chained behind it are skipped, and their <code>result</code> may never complete (challenge 1).</p>
<p>In the run above, 40 tasks sleeping 20 ms took 922 ms on one key and 116 ms spread over eight keys. The solution does not make a hot key faster; it only stops other keys from waiting for it.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>02-claims-solution.java</code>, change <code>new Semaphore(2)</code> to <code>new Semaphore(0)</code>. Predict the claim6 line, then run.</li>
<li>In <code>05-keyed-solution.java</code>, change <code>int poolSize = 8;</code> to <code>2</code>. Predict how <code>one_key_ms</code> and <code>eight_keys_ms</code> change, then run (the measurement header must print <code>pool=2</code>).</li>
<li>Set <code>poolSize</code> back to 8 (or, if you keep 2, change the thread count in the story and its tags). Create <code>perf.txt</code> with <code>java 05-keyed-solution.java &gt; perf.txt</code>, put your numbers into <code>story-final.md</code>, run the checker.</li>
<li>Record a 60-second answer to claim 3.</li>
</ol><p><strong>Done when:</strong> claim6 prints 1; <code>eight_keys_ms</code> rises clearly while <code>one_key_ms</code> stays about the same, and you can explain why; the checker prints <code>failures = 0</code> with your machine's numbers.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">View</span><span class="v">An object without its own data that reads and writes the source structure.</span></div>
<div class="kv"><span class="k">Fail-fast</span><span class="v">An iterator that throws when it detects a structural change; best effort only.</span></div>
<div class="kv"><span class="k">Permit</span><span class="v">The unit a Semaphore counts.</span></div>
<div class="kv"><span class="k">Keyed serial executor</span><span class="v">Ordered within a key, parallel across keys.</span></div>
<div class="kv"><span class="k">Backpressure</span><span class="v">Slowing or rejecting senders under overload.</span></div>
<div class="kv"><span class="k">Evidence</span><span class="v">Output, a measurement file or code that someone else can re-check.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A plausible claim still needs testing: guess first, run, then explain the mechanism.</li>
<li>Per-key ordering is one chain of tasks per key on a shared pool.</li>
<li>Chaining straight onto a failed future skips everything behind it.</li>
<li>Every solution needs its limits stated: hot keys, rejecting pools, several service copies.</li>
<li>A project story has problem, decision, result, limit and trade-off, and every number has a source.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — CompletableFuture</span><span class="lc-sub">How exceptions propagate between chained steps.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — PriorityQueue</span><span class="lc-sub">Read what it says about iterator order.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — Semaphore</span><span class="lc-sub">Why release does not require a prior acquire.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.6 · Lab và mốc dự án</span>
<h2>Ở phòng phỏng vấn, câu nói có bằng chứng mới đứng được sau câu “vì sao”</h2>
<p class="lead">Lab này gộp cả chương 13 thành ba việc làm bằng tay: kiểm sáu khẳng định bằng mã, giải một bài code trực tiếp chưa gặp, và viết câu chuyện dự án mà con số nào cũng chỉ ra được nguồn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a> (ngân hàng câu hỏi), <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a> (bài code đặc trưng Java) và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a> (phỏng vấn thử, phiếu chấm). Lab này không giảng lại, mà bắt bạn dùng chúng.</p></div>

<h3>Bối cảnh và đề</h3>
<p>Tình huống giả định: bạn có buổi phỏng vấn thực tập Java backend. Người phỏng vấn đưa ba thử thách. Một là vài câu “nghe rất đúng” và hỏi bạn đồng ý không. Hai là một bài code ngắn. Ba là: “Kể về dự án của em.”</p>
<p>Hãy nghĩ tới phiên toà. Nói “tôi nhớ là vậy” chưa đủ, phải đưa ra được vật chứng. Ở đây vật chứng là một chương trình chạy được, hoặc một tệp số đo.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phiếu 1 · 20 phút</span><span class="lz-t">Kiểm khẳng định</span><span class="lz-d">Đoán đúng/sai, viết thí nghiệm, rồi mới kết luận.</span></div>
<div class="lz-step"><span class="lz-k">Phiếu 2 · 30 phút</span><span class="lz-t">Code trực tiếp</span><span class="lz-d">Bộ chạy việc giữ đúng thứ tự theo từng khoá.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 13</span><span class="lz-t">Kể dự án</span><span class="lz-d">Câu chuyện một trang, mọi con số có bằng chứng.</span></div>
</div>
<p>Cần JDK 21. Mỗi chương trình là một tệp, chạy bằng <code>java Tên.java</code>. Số đo trong bài lấy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi), mỗi khối output là một lần chạy; máy bạn sẽ khác.</p>

<h3>Yêu cầu</h3>
<p><strong>Phiếu 1.</strong> Một bạn ứng viên nói sáu câu dưới đây. Với mỗi câu:</p>
<ol>
<li>Ghi dự đoán “đúng” hoặc “sai” vào giấy <em>trước khi</em> chạy.</li>
<li>Viết một hàm <code>claimN()</code> in ra bằng chứng.</li>
<li>Viết một câu trả lời miệng dưới 60 giây: kết luận, cơ chế, hậu quả nếu tin nhầm.</li>
</ol>
<table><thead><tr><th>Số</th><th>Khẳng định cần kiểm</th></tr></thead><tbody>
<tr><td>1</td><td>for-each trên <code>PriorityQueue</code> (hàng đợi ưu tiên) đi theo thứ tự ưu tiên.</td></tr>
<tr><td>2</td><td><code>list.subList(0, 2)</code> là một bản sao độc lập.</td></tr>
<tr><td>3</td><td>Với <code>LinkedHashMap</code> bật <code>accessOrder</code> (xếp theo lần truy cập), gọi <code>get</code> trong lúc for-each là an toàn vì chỉ đọc.</td></tr>
<tr><td>4</td><td><code>new ReentrantLock()</code> mặc định là khoá công bằng (ai chờ lâu được trước).</td></tr>
<tr><td>5</td><td><code>Thread.interrupted()</code> chỉ đọc cờ ngắt (interrupt flag), không đổi gì.</td></tr>
<tr><td>6</td><td><code>Semaphore</code> (bộ đếm giấy phép) tạo với 2 giấy phép thì không bao giờ có quá 2.</td></tr>
</tbody></table>
<p><strong>Phiếu 2.</strong> CTCache nhận lệnh từ nhiều client. Viết <code>submit(key, task)</code> thoả:</p>
<ol>
<li>Việc <em>cùng khoá</em> chạy lần lượt, đúng thứ tự gửi.</li>
<li>Việc <em>khác khoá</em> được chạy song song trên một pool chung.</li>
<li>Một việc ném ngoại lệ thì người gửi nó nhận được lỗi, các việc sau cùng khoá vẫn chạy.</li>
<li>Khoá không còn việc thì không để lại mục nào trong map.</li>
<li>Không tạo một luồng hay một pool riêng cho mỗi khoá.</li>
</ol>
<p>Liên tưởng: ngân hàng có vài quầy giao dịch dùng chung. Giao dịch của cùng một tài khoản phải xếp hàng theo thứ tự. Tài khoản khác nhau thì phục vụ cùng lúc được.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Khoá acc-1</span><span class="lz-v">việc 1 → việc 2 → việc 3 (nối đuôi nhau)</span></div>
<div class="lz-layer"><span class="lz-k">Khoá acc-2</span><span class="lz-v">việc 1 → việc 2 (chuỗi riêng, không chờ acc-1)</span></div>
<div class="lz-layer"><span class="lz-k">Pool chung</span><span class="lz-v">vài luồng, nhặt việc đã tới lượt của bất kỳ chuỗi nào</span></div>
</div>
<p>Nếu không giữ thứ tự thì sao? Hai lệnh <code>SET</code> số dư gửi liền nhau, lệnh cũ chạy sau lệnh mới, và giá trị cũ thắng. Không có exception nào báo cho bạn.</p>

<h3>Mã khởi đầu</h3>
<p>Tệp <code>01-claims-starter.java</code> đã làm sẵn thí nghiệm của câu 1:</p>
<pre><code class="language-java">import java.util.*;

class ClaimsStarter {
    // Khẳng định 1: "for-each trên PriorityQueue duyệt theo thứ tự ưu tiên"
    static void claim1() {
        PriorityQueue&lt;Integer&gt; q = new PriorityQueue&lt;&gt;(List.of(5, 1, 4, 2, 3));
        List&lt;Integer&gt; seen = new ArrayList&lt;&gt;();
        for (int x : q) seen.add(x);
        System.out.println("claim1 for-each = " + seen);
    }

    public static void main(String[] args) {
        claim1();
        // TODO claim2 .. claim6: mỗi khẳng định một thí nghiệm nhỏ
    }
}</code></pre>
<pre><code class="language-bash">java 01-claims-starter.java</code></pre>
<div class="out">claim1 for-each = [1, 2, 4, 5, 3]</div>
<p>Một dòng này đã đủ để trả lời câu 1 chưa? Hãy tự nghĩ thêm: bạn cần so nó với cái gì?</p>
<p>Tệp <code>03-keyed-starter.java</code> là bản sai của Phiếu 2. Việc đầu cố ý ngủ 100 ms để lỗi lộ ra:</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedStarter {
    static final class KeyedExecutor {
        private final Executor pool;

        KeyedExecutor(Executor pool) { this.pool = pool; }

        // LỖI: việc cùng một khoá có thể chạy cùng lúc và sai thứ tự
        CompletableFuture&lt;Void&gt; submit(String key, Runnable task) {
            return CompletableFuture.runAsync(task, pool);
        }
    }

    static void pause(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        KeyedExecutor keyed = new KeyedExecutor(pool);
        List&lt;String&gt; log = Collections.synchronizedList(new ArrayList&lt;&gt;());
        CompletableFuture&lt;Void&gt; a = keyed.submit("acc-1", () -&gt; { pause(100); log.add("SET balance=100"); });
        CompletableFuture&lt;Void&gt; b = keyed.submit("acc-1", () -&gt; log.add("SET balance=50"));
        CompletableFuture.allOf(a, b).join();
        System.out.println("sent     = [SET balance=100, SET balance=50]");
        System.out.println("executed = " + log);
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 03-keyed-starter.java</code></pre>
<div class="out">sent     = [SET balance=100, SET balance=50]
executed = [SET balance=50, SET balance=100]</div>
<p>Lệnh ghi 50 chạy trước lệnh ghi 100. Số dư cuối là 100, trong khi lệnh gửi sau cùng bảo 50. <code>Thread.sleep</code> chỉ làm cho lịch xấu dễ xảy ra; ngoài đời đó có thể là đĩa chậm hoặc một lần GC (thu gom rác).</p>

<h3>Gợi ý ba bậc</h3>
<p>Làm ít nhất 10 phút rồi mới đọc bậc tiếp theo. Khi phỏng vấn thật, xin gợi ý là được, nhưng hãy nói bạn đang kẹt ở đâu.</p>
<table><thead><tr><th>Bậc</th><th>Phiếu 1</th><th>Phiếu 2</th></tr></thead><tbody>
<tr><td>1 · Hướng nghĩ</td><td>Mỗi khẳng định hứa một điều. Cách nào làm lời hứa đó vỡ?</td><td>Việc sau phải “móc” vào việc trước. Cần nhớ đuôi của từng khoá.</td></tr>
<tr><td>2 · Công cụ</td><td>So for-each với <code>poll</code>; sửa qua view rồi sửa list gốc; gọi <code>interrupted()</code> hai lần; <code>release()</code> khi chưa <code>acquire()</code>.</td><td><code>ConcurrentHashMap.compute</code> để đọc-và-thay đuôi một cách nguyên tử (không ai chen giữa); <code>CompletableFuture</code> để nối bước.</td></tr>
<tr><td>3 · Gần lời giải</td><td>Bọc các thao tác nghi ngờ trong <code>try/catch (ConcurrentModificationException e)</code> và in tên ngoại lệ.</td><td>Tách hai future: một mắt xích không bao giờ hỏng, và một kết quả trả cho người gửi. Dọn bằng <code>tails.remove(key, next)</code>.</td></tr>
</tbody></table>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Sáu kết luận đúng, mỗi câu có output</td><td>0,25 điểm mỗi khẳng định</td><td>1,5</td></tr>
<tr><td>Trả lời miệng có cơ chế và hậu quả</td><td>Ghi âm, mỗi câu dưới 60 giây</td><td>1,5</td></tr>
<tr><td>Thứ tự theo khoá đúng, khoá khác chạy song song</td><td>Thử việc chậm đứng trước; đo một khoá so với tám khoá</td><td>2</td></tr>
<tr><td>Lỗi không làm đứt chuỗi, người gửi nhận lỗi</td><td>Gửi một việc ném ngoại lệ rồi một việc thường</td><td>1</td></tr>
<tr><td>Không rò mục trong map</td><td>Sau khi xong, số mục bằng 0</td><td>1</td></tr>
<tr><td>Mốc 13: câu chuyện qua được bộ kiểm</td><td><code>06-claim-check.java</code> thoát mã 0</td><td>2</td></tr>
<tr><td>Mốc 13: trả lời ba câu “vì sao” về dự án</td><td>Có đánh đổi và giới hạn</td><td>1</td></tr>
</tbody></table>
<p>Ngưỡng tự đặt cho lab này: từ 7 điểm là đạt. Đây không phải chuẩn của công ty nào.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Review code gặp <code>subList</code> trả ra ngoài hàm thường đề nghị <code>List.copyOf(list.subList(a, b))</code> để người nhận không dính vào list gốc.</li>
<li>Thứ tự theo khoá thường được giao cho hạ tầng khi có thể: ví dụ Kafka giữ thứ tự trong một partition (phân vùng), và các bản ghi cùng khoá thường được đưa vào cùng partition.</li>
<li>Pool có tên luồng riêng, hàng đợi có giới hạn, và có số đo số khoá đang chờ.</li>
<li>Con số trong báo cáo đi kèm lệnh đã chạy, cấu hình máy và tệp kết quả. Đừng dán dữ liệu khách hàng hay bí mật của công ty vào câu chuyện phỏng vấn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>[Fresher] “Em trả <code>subList</code> làm trang kết quả được không?”</strong> Mẫu: đó là view (khung nhìn) trên list gốc, nên em sao ra bằng <code>List.copyOf</code>. <em>Vì sao view lại ném <code>ConcurrentModificationException</code>?</em> Vì list gốc đổi cấu trúc sau lưng view. Lỗi hay gặp: nghĩ ngoại lệ này chỉ xảy ra khi có nhiều luồng.</p>
<p><strong>[1–2 năm] “Test chạy xanh một lần, thứ tự đã đúng chưa?”</strong> Mẫu: chưa, lịch chạy của luồng đổi theo lần; em ép lịch xấu (cho việc đầu chậm) và lập luận bằng quan hệ happens-before (điều trước chắc chắn được điều sau nhìn thấy). <em>Vì sao <code>counters[k]++</code> trong lời giải không cần nguyên tử?</em> Vì các việc cùng khoá nối thành chuỗi, việc sau chỉ được gửi đi khi việc trước xong. Thứ tự thôi chưa đủ, còn phải nhìn thấy được: ghi của việc trước happens-before việc sau, nhờ future hoàn tất rồi việc sau mới được đưa vào <code>Executor</code>. Khi chuỗi cũ đã bị xoá và khoá bắt đầu chuỗi mới, cạnh này đi qua <code>remove</code> → <code>compute</code> của <code>ConcurrentHashMap</code>. Lỗi hay gặp: “vì chạy ra đúng 2000”.</p>
<p><strong>[1–2 năm] “Node.js một luồng thì có cần bộ này không?”</strong> Mẫu: có thể cần. Hai request cùng sửa một tài khoản vẫn xen nhau ở các điểm <code>await</code>; người ta nối chuỗi Promise theo khoá. <em>Khác Java chỗ nào?</em> Trong một tiến trình Node, mã JavaScript giữa hai <code>await</code> không bị luồng chính khác chen vào; Java thì nhiều luồng chạy thật sự cùng lúc. Lỗi hay gặp: “một luồng nên không có race (tranh chấp)”.</p>
<p><strong>[3–4 năm] “Dịch vụ chạy hai bản, thứ tự theo khoá còn không?”</strong> Mẫu: không, map nằm trong một JVM. Cần định tuyến cùng khoá về cùng một nơi, hoặc để database chặn ghi đè bằng cột phiên bản. <em>Vì sao khoá trong JVM không đủ?</em> Hai tiến trình không chung bộ nhớ. Lỗi hay gặp: thêm <code>synchronized</code>.</p>
<p><strong>[3–4 năm] “Một khoá cực nóng thì sao?”</strong> Mẫu: chuỗi của nó dài mãi, mỗi mắt xích giữ bộ nhớ; hàng đợi của pool không thấy các việc còn đang chờ trong chuỗi, nên giới hạn hàng đợi không bảo vệ được. Cần đếm số việc chờ theo khoá hoặc toàn cục và từ chối khi quá ngưỡng. <em>Vì sao thêm luồng không giúp?</em> Một khoá chỉ chạy một việc mỗi lúc. Lỗi hay gặp: “tăng pool”.</p>
<p>Kẻ xấu cũng thấy điểm này: gửi dồn dập vào một khoá để làm đầy bộ nhớ. Giới hạn số việc chờ và giới hạn tốc độ theo client là hai lớp phòng.</p>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li>Gọi <code>pool.shutdown()</code> rồi mới <code>submit</code>. Kiểm <code>result.isDone()</code>. Gợi ý: đọc nhánh <code>else</code> và <code>catch</code> của đoạn <code>uniRunNow</code> ở lời giải để đoán trước; sửa sao cho người gửi không bao giờ chờ vô hạn, kể cả khi việc được nối sau một việc đang chạy.</li>
<li>Đặt trần 1 000 việc chờ toàn cục bằng một <code>Semaphore</code>. Nhớ trả giấy phép đúng một lần, và dùng kết quả câu 6 để giải thích vì sao.</li>
<li>Viết lại bằng một virtual thread (luồng ảo) và một hàng đợi cho mỗi khoá đang hoạt động, rồi so độ phức tạp của phần dọn dẹp.</li>
</ol>

<h3>🛠 Mốc dự án 13 — biến CTCache thành câu chuyện phỏng vấn có bằng chứng</h3>
<p>Mốc này áp vào đề tài bạn đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>. Các mốc trước đã cho bạn mã và số đo, đặc biệt là <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-6-lab">mốc 12</a>. Giờ bạn kể chúng ra. Việc bảo vệ đầy đủ trước hội đồng thuộc <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-3-ctcache-bao-ve">bài 14.3</a>.</p>
<p><strong>Đầu ra phải nộp</strong></p>
<ol>
<li><code>docs/interview-story.md</code>: năm ý Problem (vấn đề), Decision (quyết định), Result (kết quả), Limit (giới hạn), Trade-off (đánh đổi).</li>
<li>Ít nhất một tệp số đo do chính bạn chạy, đặt cùng thư mục.</li>
<li>Sau mỗi câu có con số, thẻ <code>{tên-tệp :: nguyên một dòng trong tệp}</code>.</li>
<li>Output của bộ kiểm với <code>failures = 0</code>, và ba câu “vì sao” kèm câu trả lời.</li>
</ol>
<p>Bộ kiểm cho sẵn. Nó tìm mọi con số trong câu và đòi con số đó xuất hiện trong dòng được trích. Dòng bắt đầu bằng <code>#</code> được bỏ qua.</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;

class ClaimCheck {
    static final Pattern TAG = Pattern.compile("&#92;&#92;{([^{}:]+)::([^{}]+)&#92;&#92;}");
    static final Pattern NUMBER = Pattern.compile("&#92;&#92;d+");

    public static void main(String[] args) throws Exception {
        Path story = Path.of(args[0]);
        Path dir = story.toAbsolutePath().getParent();
        int failures = 0, checked = 0, lineNo = 0;
        for (String line : Files.readAllLines(story, StandardCharsets.UTF_8)) {
            lineNo++;
            if (line.isBlank() || line.startsWith("#")) continue;
            String claim = TAG.matcher(line).replaceAll("");
            List&lt;String&gt; numbers = NUMBER.matcher(claim).results().map(MatchResult::group).toList();
            if (numbers.isEmpty()) continue;           // không có số thì không cần chứng minh
            checked++;
            Set&lt;String&gt; proven = new HashSet&lt;&gt;();
            String problem = null;
            Matcher tag = TAG.matcher(line);
            while (tag.find()) {
                Path file = dir.resolve(tag.group(1).strip());
                String quote = tag.group(2).strip();
                // phải khớp trọn dòng, để "_ms=12" không lọt nhờ "_ms=120"
                if (!Files.exists(file)) problem = "missing file " + tag.group(1).strip();
                else if (Files.readAllLines(file).stream().noneMatch(l -&gt; l.strip().equals(quote)))
                    problem = "no line &#92;"" + quote + "&#92;"";
                else NUMBER.matcher(quote).results().forEach(m -&gt; proven.add(m.group()));
            }
            List&lt;String&gt; unproven = numbers.stream().filter(n -&gt; !proven.contains(n)).toList();
            if (problem == null &amp;&amp; !unproven.isEmpty()) problem = "no evidence for " + unproven;
            if (problem != null) failures++;
            System.out.println((problem == null ? "OK   " : "FAIL ") + "line " + lineNo
                    + (problem == null ? "" : ": " + problem));
        }
        System.out.println("claims with numbers = " + checked + ", failures = " + failures);
        System.exit(failures == 0 ? 0 : 1);
    }
}</code></pre>
<p>Tệp số đo mẫu <code>perf.txt</code> là ba dòng cuối của một lần chạy lời giải Phiếu 2. Bản nháp <code>story-draft.md</code> viết bằng tiếng Anh để tập nói:</p>
<pre><code class="language-text"># CTCache: commands of one key run in order
Problem: two SET commands on one key could finish in the wrong order.
Decision: one chain of tasks per key, on a shared pool of 8 threads. {perf.txt :: tasks=40 sleep_ms=20 pool=8}
Result: 40 tasks of 20 ms took 116 ms on 8 keys and 922 ms on one key. {perf.txt :: tasks=40 sleep_ms=20 pool=8} {perf.txt :: eight_keys_ms=116} {perf.txt :: one_key_ms=922}
My cache is 10 times faster now.
Trade-off: a hot key still runs one task at a time.</code></pre>
<pre><code class="language-bash">java 06-claim-check.java story-draft.md</code></pre>
<div class="out">OK   line 3
OK   line 4
FAIL line 5: no evidence for [10]
claims with numbers = 3, failures = 1</div>
<p>Nghĩa tiếng Việt của câu bị bắt: “Cache của tôi giờ nhanh hơn 10 lần.” Con số này không có trong tệp nào, và cũng không khớp phép chia: 922 chia 116 gần bằng 8. Bản <code>story-final.md</code> thay câu đó bằng một câu nói rõ giới hạn. Đây là toàn bộ tệp, hãy chép về để sửa:</p>
<pre><code class="language-text"># CTCache: commands of one key run in order
Problem: two SET commands on one key could finish in the wrong order.
Decision: one chain of tasks per key, on a shared pool of 8 threads. {perf.txt :: tasks=40 sleep_ms=20 pool=8}
Result: 40 tasks of 20 ms took 116 ms on 8 keys and 922 ms on one key. {perf.txt :: tasks=40 sleep_ms=20 pool=8} {perf.txt :: eight_keys_ms=116} {perf.txt :: one_key_ms=922}
Limit: this is a simulation with sleep, not network or disk.
Trade-off: a hot key still runs one task at a time.</code></pre>
<p>Nghĩa từng dòng: tiêu đề “lệnh cùng một khoá chạy đúng thứ tự”. Problem: hai lệnh SET trên một khoá có thể xong sai thứ tự. Decision: mỗi khoá một chuỗi việc, trên pool chung 8 luồng. Result: 40 việc, mỗi việc 20 ms, mất 116 ms khi chia 8 khoá và 922 ms khi dồn một khoá. Limit: đây là mô phỏng bằng <code>sleep</code>, không phải mạng hay đĩa. Trade-off: khoá nóng vẫn chỉ chạy một việc mỗi lúc.</p>
<pre><code class="language-bash">java 06-claim-check.java story-final.md</code></pre>
<div class="out">OK   line 3
OK   line 4
claims with numbers = 2, failures = 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy <code>failures = 0</code> rồi tin câu chuyện đã đúng.</strong> Bộ kiểm chỉ xem con số <em>có mặt</em> trong bằng chứng. Nếu bạn đảo 116 và 922 trong câu, nó vẫn báo OK. Số viết bằng chữ cũng lọt. Máy bắt được số bịa, còn ý nghĩa của số thì bạn phải tự đọc lại.</p></div>
<table><thead><tr><th>Đề tài</th><th>Câu chuyện nên xoay quanh</th><th>Bằng chứng tối thiểu</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td>Một quyết định về đồng thời, LRU hoặc TTL</td><td>p99 trước và sau</td></tr>
<tr><td>Hàng đợi việc bền</td><td>Không mất việc khi sập</td><td>Số việc gửi và số việc khôi phục</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>Đếm đúng khi nhiều luồng</td><td>Số lượt cho qua so với trần</td></tr>
<tr><td>Máy chủ chat</td><td>Client đọc chậm</td><td>Thời gian phát tin trước và sau</td></tr>
<tr><td>Công cụ phân tích log</td><td>Tệp lớn hơn heap</td><td>Cỡ tệp, <code>-Xmx</code>, thời gian chạy</td></tr>
<tr><td>Tự chọn</td><td>Chỗ khó nhất bạn đã tự giải</td><td>Một phép đo chạy lại được</td></tr>
</tbody></table>
<div class="callout warn"><p>Chỉ kể điều bạn đã tự làm. Bộ kiểm đọc tệp theo đường dẫn ghi trong thẻ, nên đừng chạy nó trên tệp câu chuyện của người lạ mà chưa đọc, nhất là khi output của bạn sẽ được gửi cho người khác.</p></div>
<p><strong>Đạt khi:</strong> bộ kiểm thoát mã 0 trên tệp của bạn, ít nhất một con số trỏ tới tệp đo của chính bạn, và bạn kể hết câu chuyện trong 90 giây mà không nhìn giấy.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Phiếu 1</h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

class ClaimsSolution {
    static void claim1() {
        PriorityQueue&lt;Integer&gt; q = new PriorityQueue&lt;&gt;(List.of(5, 1, 4, 2, 3));
        List&lt;Integer&gt; seen = new ArrayList&lt;&gt;();
        for (int x : q) seen.add(x);
        List&lt;Integer&gt; polled = new ArrayList&lt;&gt;();
        while (!q.isEmpty()) polled.add(q.poll());
        System.out.println("claim1 for-each = " + seen);
        System.out.println("claim1 poll     = " + polled);
    }

    static void claim2() {
        List&lt;String&gt; all = new ArrayList&lt;&gt;(List.of("a", "b", "c", "d"));
        List&lt;String&gt; page = all.subList(0, 2);
        page.set(0, "Z");
        System.out.println("claim2 after page.set: all = " + all);
        all.add("e");
        try {
            System.out.println(page.size());
        } catch (ConcurrentModificationException e) {
            System.out.println("claim2 after all.add: page.size() -&gt; " + e.getClass().getSimpleName());
        }
    }

    static void claim3() {
        Map&lt;String, Integer&gt; lru = new LinkedHashMap&lt;&gt;(16, 0.75f, true);
        lru.put("a", 1);
        lru.put("b", 2);
        lru.put("c", 3);
        try {
            for (String k : lru.keySet()) lru.get(k);
            System.out.println("claim3 no exception");
        } catch (ConcurrentModificationException e) {
            System.out.println("claim3 get() inside for-each -&gt; " + e.getClass().getSimpleName());
        }
    }

    static void claim4() {
        System.out.println("claim4 new ReentrantLock().isFair() = " + new ReentrantLock().isFair());
    }

    static void claim5() {
        Thread.currentThread().interrupt();
        boolean first = Thread.interrupted();
        boolean second = Thread.interrupted();
        System.out.println("claim5 Thread.interrupted(): first=" + first + ", second=" + second);
    }

    static void claim6() {
        Semaphore permits = new Semaphore(2);
        permits.release();
        System.out.println("claim6 Semaphore(2) after a stray release(): " + permits.availablePermits());
    }

    public static void main(String[] args) {
        claim1();
        claim2();
        claim3();
        claim4();
        claim5();
        claim6();
    }
}</code></pre>
<pre><code class="language-bash">java 02-claims-solution.java</code></pre>
<div class="out">claim1 for-each = [1, 2, 4, 5, 3]
claim1 poll     = [1, 2, 3, 4, 5]
claim2 after page.set: all = [Z, b, c, d]
claim2 after all.add: page.size() -&gt; ConcurrentModificationException
claim3 get() inside for-each -&gt; ConcurrentModificationException
claim4 new ReentrantLock().isFair() = false
claim5 Thread.interrupted(): first=true, second=false
claim6 Semaphore(2) after a stray release(): 3</div>
<table><thead><tr><th>Số</th><th>Kết luận</th><th>Câu nói mẫu</th></tr></thead><tbody>
<tr><td>1</td><td>Sai</td><td>Bên trong là heap (đống nhị phân): chỉ đỉnh chắc chắn nhỏ nhất. Javadoc ghi iterator không theo thứ tự nào. Muốn đúng thứ tự thì <code>poll</code>, hoặc sắp một bản sao.</td></tr>
<tr><td>2</td><td>Sai</td><td>Là view: <code>set</code> qua view đổi list gốc; thêm vào list gốc làm view hỏng.</td></tr>
<tr><td>3</td><td>Sai</td><td>Ở chế độ này <code>get</code> chuyển mục xuống cuối và tăng <code>modCount</code> (bộ đếm lần đổi cấu trúc), nên iterator phát hiện.</td></tr>
<tr><td>4</td><td>Sai</td><td>Mặc định không công bằng; muốn công bằng viết <code>new ReentrantLock(true)</code>.</td></tr>
<tr><td>5</td><td>Sai</td><td>Nó đọc rồi xoá cờ. <code>isInterrupted()</code> mới chỉ đọc.</td></tr>
<tr><td>6</td><td>Sai</td><td>Giấy phép chỉ là con số; <code>release()</code> thừa làm nó tăng. Trả hai lần là mất trần.</td></tr>
</tbody></table>
<p>Bên trong JDK, câu 3 nằm ở hàm <code>afterNodeAccess</code> của <code>LinkedHashMap.java</code>: khi <code>accessOrder</code> bật và mục chưa ở cuối, nó nối mục xuống đuôi rồi chạy <code>++modCount</code>. Đây cũng là lý do một LRU (bỏ mục lâu không dùng nhất) dùng chung giữa nhiều luồng phải khoá cả khi đọc.</p>
<h4>Phiếu 2: vì sao cách nối “hiển nhiên” hỏng</h4>
<p>Nhiều người viết <code>tail.thenRunAsync(task, pool)</code> thẳng trên việc trước:</p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedTrap {
    static final ConcurrentHashMap&lt;String, CompletableFuture&lt;Void&gt;&gt; tails = new ConcurrentHashMap&lt;&gt;();

    static CompletableFuture&lt;Void&gt; submit(String key, Runnable task, Executor pool) {
        return tails.compute(key, (k, tail) -&gt; tail == null
                ? CompletableFuture.runAsync(task, pool)
                : tail.thenRunAsync(task, pool));   // nhìn thì đúng, thực ra sai
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List&lt;String&gt; ran = Collections.synchronizedList(new ArrayList&lt;&gt;());
        submit("acc-1", () -&gt; { throw new IllegalStateException("disk full"); }, pool);
        CompletableFuture&lt;Void&gt; second = submit("acc-1", () -&gt; ran.add("second"), pool);
        CompletableFuture&lt;Void&gt; third = submit("acc-1", () -&gt; ran.add("third"), pool);
        second.handle((v, e) -&gt; null).join();
        third.handle((v, e) -&gt; null).join();
        System.out.println("tasks that ran after the failure = " + ran);
        System.out.println("third.isCompletedExceptionally() = " + third.isCompletedExceptionally());
        System.out.println("entries left in map = " + tails.size());
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 04-keyed-trap.java</code></pre>
<div class="out">tasks that ran after the failure = []
third.isCompletedExceptionally() = true
entries left in map = 1</div>
<p>Mã nguồn cho thấy lý do. Khi bước trước đã kết thúc bằng lỗi, future mới nhận luôn lỗi đó và hàm của bạn không được gọi. Đoạn dưới là cả hàm chạy khi bước trước đã xong (nhìn nhánh <code>if</code> đầu); trường hợp bước trước xong muộn đi qua <code>UniRun.tryFire</code>, cũng chuyển thẳng lỗi bằng <code>completeThrowable</code>.</p>
<pre><code class="language-java">// CompletableFuture.java (JDK 21) — uniRunNow(...)
private CompletableFuture&lt;Void&gt; uniRunNow(Object r, Executor e, Runnable f) {
    Throwable x;
    CompletableFuture&lt;Void&gt; d = newIncompleteFuture();
    if (r instanceof AltResult &amp;&amp; (x = ((AltResult)r).ex) != null)
        d.result = encodeThrowable(x, r);
    else
        try {
            if (e != null) {
                e.execute(new UniRun&lt;T&gt;(null, d, this, f));
            } else {
                f.run();
                d.result = NIL;
            }
        } catch (Throwable ex) {
            d.result = encodeThrowable(ex);
        }
    return d;
}</code></pre>
<p>Nhánh <code>else</code> trả lời chuyện pool từ chối. Bước trước lành thì JDK gọi <code>e.execute(...)</code>; nếu lệnh này ném <code>RejectedExecutionException</code>, khối <code>catch</code> nhét lỗi đó vào future <code>d</code> (future mà <code>thenRunAsync</code> trả về). Lambda của bạn không chạy, nên trong lời giải bên dưới <code>result</code> không được ai hoàn tất. Khi việc được nối sau một việc còn đang chạy, <code>UniRun.tryFire</code> cũng gửi sang pool bên trong <code>try</code> và đưa lỗi vào <code>d</code> theo cách tương tự.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">execute bị từ chối</span><span class="lz-d">Pool đã đóng hoặc đầy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">d mang lỗi</span><span class="lz-d">Mắt xích hỏng; việc nối sau nó cũng bị bỏ qua.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">result treo</span><span class="lz-d">Lambda không chạy, người gửi có thể chờ mãi.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối việc mới vào một future có thể hỏng.</strong> Một lần “disk full” làm mọi việc sau của khoá đó bị bỏ qua. Bản này không dọn map, nên đuôi đã hỏng nằm lại mãi và mọi việc gửi sau nối vào nó đều bị bỏ qua. Dòng <code>entries left in map = 1</code> tự nó chỉ cho thấy thiếu dọn dẹp: không có lỗi nào thì nó vẫn in 1. Cách tránh: mắt xích tự bắt mọi lỗi, còn lỗi được trả qua một future riêng cho người gửi.</p></div>
<h4>Phiếu 2: bản đúng</h4>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;

class KeyedSolution {
    static final class KeyedExecutor {
        private final Executor pool;
        private final ConcurrentHashMap&lt;String, CompletableFuture&lt;Void&gt;&gt; tails = new ConcurrentHashMap&lt;&gt;();

        KeyedExecutor(Executor pool) { this.pool = pool; }

        CompletableFuture&lt;Void&gt; submit(String key, Runnable task) {
            CompletableFuture&lt;Void&gt; result = new CompletableFuture&lt;&gt;();
            CompletableFuture&lt;Void&gt; next = tails.compute(key, (k, tail) -&gt; {
                CompletableFuture&lt;Void&gt; previous =
                        tail == null ? CompletableFuture.completedFuture(null) : tail;
                // lỗi do task ném ra không làm đứt chuỗi (pool từ chối thì vẫn đứt, xem giới hạn)
                return previous.thenRunAsync(() -&gt; {
                    try {
                        task.run();
                        result.complete(null);
                    } catch (Throwable t) {
                        result.completeExceptionally(t);
                    }
                }, pool);
            });
            // chỉ xoá khi chưa có ai xếp sau việc này
            next.whenComplete((v, e) -&gt; tails.remove(key, next));
            return result;
        }

        int pendingKeys() { return tails.size(); }
    }

    static void pause(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static long timeIt(boolean oneKey, ExecutorService pool) {
        KeyedExecutor keyed = new KeyedExecutor(pool);
        List&lt;CompletableFuture&lt;Void&gt;&gt; all = new ArrayList&lt;&gt;();
        long start = System.nanoTime();
        for (int i = 0; i &lt; 40; i++) {
            String key = oneKey ? "same" : "acc-" + (i % 8);
            all.add(keyed.submit(key, () -&gt; pause(20)));
        }
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).join();
        return (System.nanoTime() - start) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        int poolSize = 8;
        ExecutorService pool = Executors.newFixedThreadPool(poolSize);
        KeyedExecutor keyed = new KeyedExecutor(pool);

        List&lt;String&gt; log = Collections.synchronizedList(new ArrayList&lt;&gt;());
        keyed.submit("acc-1", () -&gt; { pause(100); log.add("SET balance=100"); });
        keyed.submit("acc-1", () -&gt; log.add("SET balance=50")).join();
        System.out.println("executed = " + log);

        CompletableFuture&lt;Void&gt; bad = keyed.submit("acc-2", () -&gt; { throw new IllegalStateException("disk full"); });
        CompletableFuture&lt;Void&gt; good = keyed.submit("acc-2", () -&gt; log.add("after failure"));
        good.join();
        bad.handle((v, e) -&gt; {
            System.out.println("failed task -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
            return null;
        }).join();
        System.out.println("next task ran = " + log.contains("after failure"));

        // 2 000 việc từ 4 luồng gửi: không bao giờ hai việc cùng khoá chạy một lúc
        int[] counters = new int[10];               // cố ý KHÔNG dùng kiểu nguyên tử
        List&lt;CompletableFuture&lt;Void&gt;&gt; all = Collections.synchronizedList(new ArrayList&lt;&gt;());
        ExecutorService producers = Executors.newFixedThreadPool(4);
        for (int p = 0; p &lt; 4; p++) {
            producers.execute(() -&gt; {
                for (int i = 0; i &lt; 500; i++) {
                    int k = i % 10;
                    all.add(keyed.submit("k" + k, () -&gt; counters[k]++));
                }
            });
        }
        producers.shutdown();
        producers.awaitTermination(5, TimeUnit.SECONDS);
        CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).join();
        System.out.println("sum of counters = " + Arrays.stream(counters).sum());

        pause(100);                                  // chờ các callback dọn dẹp chạy xong
        System.out.println("keys left in map = " + keyed.pendingKeys());

        System.out.println("tasks=40 sleep_ms=20 pool=" + poolSize);
        System.out.println("one_key_ms=" + timeIt(true, pool));
        System.out.println("eight_keys_ms=" + timeIt(false, pool));
        pool.shutdown();
    }
}</code></pre>
<pre><code class="language-bash">java 05-keyed-solution.java</code></pre>
<div class="out">executed = [SET balance=100, SET balance=50]
failed task -&gt; IllegalStateException: disk full
next task ran = true
sum of counters = 2000
keys left in map = 0
tasks=40 sleep_ms=20 pool=8
one_key_ms=922
eight_keys_ms=116</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">compute theo khoá</div><div class="lz-nsub">Đọc đuôi cũ và ghi đuôi mới trong một bước nguyên tử.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">thenRunAsync trên đuôi</div><div class="lz-nsub">Việc chỉ được đưa vào pool khi mắt xích trước xong.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">try/catch trong mắt xích</div><div class="lz-nsub">Lỗi đi sang <code>result</code>, chuỗi vẫn lành.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">remove(key, next)</div><div class="lz-nsub">Chỉ xoá khi đuôi vẫn là mình.</div></div></div>
</div>
<p>Vì sao <code>whenComplete</code> đặt ngoài <code>compute</code>? Nếu <code>next</code> đã xong, callback chạy ngay trên luồng hiện tại và gọi <code>remove</code>. Sửa chính map đang <code>compute</code> từ bên trong hàm của nó là điều Javadoc cấm.</p>
<p>Hai giới hạn phải nói ra. Thứ nhất, đừng đưa vào một executor chạy việc ngay trên luồng gọi (như <code>Runnable::run</code>): việc có thể chạy bên trong <code>compute</code>. Pool dùng <code>CallerRunsPolicy</code> khi đầy cũng vậy. Thứ hai, bản này chưa xử lý pool từ chối việc: mắt xích hỏng, các việc đã nối sau nó bị bỏ qua và <code>result</code> của chúng có thể không bao giờ xong (thử thách 1).</p>
<p>Trong lần chạy trên, 40 việc ngủ 20 ms mất 922 ms khi dồn vào một khoá và 116 ms khi chia tám khoá. Lời giải không làm một khoá nóng nhanh hơn; nó chỉ để các khoá khác khỏi phải chờ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>02-claims-solution.java</code>, đổi <code>new Semaphore(2)</code> thành <code>new Semaphore(0)</code>. Đoán dòng claim6 rồi chạy.</li>
<li>Trong <code>05-keyed-solution.java</code>, đổi <code>int poolSize = 8;</code> thành <code>2</code>. Đoán <code>one_key_ms</code> và <code>eight_keys_ms</code> đổi thế nào rồi chạy (dòng đầu số đo phải in <code>pool=2</code>).</li>
<li>Trả <code>poolSize</code> về 8 (hoặc giữ 2 thì phải sửa số luồng trong câu chuyện và thẻ bằng chứng). Tạo <code>perf.txt</code> bằng <code>java 05-keyed-solution.java &gt; perf.txt</code>, sửa các số trong <code>story-final.md</code> theo máy bạn, chạy bộ kiểm.</li>
<li>Ghi âm 60 giây trả lời câu 3 của Phiếu 1.</li>
</ol><p><strong>Đạt khi:</strong> claim6 in số 1; <code>eight_keys_ms</code> tăng rõ còn <code>one_key_ms</code> gần như giữ nguyên, và bạn giải thích được vì sao; bộ kiểm in <code>failures = 0</code> với số của máy bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">View (khung nhìn)</span><span class="v">Đối tượng không giữ dữ liệu riêng, đọc và ghi thẳng vào cấu trúc gốc.</span></div>
<div class="kv"><span class="k">Fail-fast (hỏng sớm)</span><span class="v">Iterator ném ngoại lệ khi nhận ra cấu trúc đã đổi; chỉ là cố gắng tốt nhất.</span></div>
<div class="kv"><span class="k">Permit (giấy phép)</span><span class="v">Đơn vị đếm của Semaphore.</span></div>
<div class="kv"><span class="k">Keyed serial executor (bộ chạy tuần tự theo khoá)</span><span class="v">Giữ thứ tự trong một khoá, song song giữa các khoá.</span></div>
<div class="kv"><span class="k">Backpressure (đẩy ngược áp lực)</span><span class="v">Cách bắt bên gửi chậm lại hoặc từ chối khi quá tải.</span></div>
<div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Output, tệp đo hoặc mã mà người khác kiểm lại được.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Khẳng định nghe hợp lý vẫn phải thử: đoán trước, chạy sau, rồi giải thích cơ chế.</li>
<li>Thứ tự theo khoá là một chuỗi việc cho mỗi khoá trên một pool chung.</li>
<li>Nối trực tiếp vào future đã lỗi sẽ bỏ qua mọi việc phía sau.</li>
<li>Lời giải nào cũng cần nói giới hạn: khoá nóng, pool từ chối, nhiều bản dịch vụ.</li>
<li>Câu chuyện dự án gồm vấn đề, quyết định, kết quả, giới hạn, đánh đổi, và mọi con số có nguồn.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — CompletableFuture</span><span class="lc-sub">Quy tắc truyền ngoại lệ giữa các bước nối nhau.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — PriorityQueue</span><span class="lc-sub">Đọc câu nói về thứ tự của iterator.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc — Semaphore</span><span class="lc-sub">Vì sao release không đòi phải acquire trước.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.7 — Chapter 13 quiz|||13.7 — Kiểm tra chương 13 (8 câu)",
      slug: "jvc-13-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống phỏng vấn Java Core: truyền tham số, try-with-resources, HashMap resize, thread pool, volatile, pool chết đói, token bucket và cache khi không có dữ liệu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.7 · Quiz</span>
<h2>A good interview answer predicts the behaviour first, then explains why</h2>
<p class="lead">Eight situations covering lessons 13.1–13.5, in lesson order. You have 12 minutes. For each one, say your prediction and your reason out loud before you look at the options. Aim for 7/8.</p>
<h3>Review the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">13.1</span><span class="lz-t">Fresher bank</span><span class="lz-d">Values and references, <code>String</code>, wrappers, collections, exceptions: what the code does and why.</span></div><div class="lz-step"><span class="lz-k">13.2</span><span class="lz-t">1–2 years bank</span><span class="lz-d">Inside <code>HashMap</code> and <code>ConcurrentHashMap</code>, generics, streams, locks and thread pools.</span></div><div class="lz-step"><span class="lz-k">13.3</span><span class="lz-t">3–4 years bank</span><span class="lz-d">The JMM (Java Memory Model, the rules for what one thread sees from another), pools under load, GC, diagnostics.</span></div><div class="lz-step"><span class="lz-k">13.4</span><span class="lz-t">Live coding (writing code in front of the interviewer)</span><span class="lz-d">LRU cache, bounded queue, alternating threads, token bucket (rate limiter that spends tokens), mini hash map.</span></div><div class="lz-step"><span class="lz-k">13.5 · 13.6</span><span class="lz-t">Mock round and lab</span><span class="lz-d">Timed answers, a scoring sheet, and a project story whose numbers have a source.</span></div></div>
<h3>How to attack each question</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1 · Predict</span><span class="lz-v">What happens: the output, the state, or the symptom.</span></div><div class="lz-layer"><span class="lz-k">2 · Mechanism</span><span class="lz-v">Which rule or which piece of the JDK makes it happen.</span></div><div class="lz-layer"><span class="lz-k">3 · Evidence</span><span class="lz-v">How you would check it: a small program, a thread dump, a metric.</span></div><div class="lz-layer"><span class="lz-k">4 · Limit</span><span class="lz-v">What your answer does not prove, and what would change it.</span></div></div>
<p>Think of a doctor: naming the illness is not enough. The patient wants to hear why, which test confirms it and what the test cannot show.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what a method can and cannot change through a parameter, and in what order resources are closed (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>).</li>
<li>I can compute a bucket index before and after a resize, and trace which tasks a pool runs, queues or rejects (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a>).</li>
<li>I can tell whether a write is guaranteed visible, and read a "nothing moves, CPU is low" symptom (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>).</li>
<li>I can follow a token bucket by hand with a fake clock (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a>).</li>
<li>I can answer a follow-up about a cache whose loader finds nothing (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I memorised the model answers, so I am ready".</strong> The interviewer changes one detail: a different queue size, the order of two lines, a missing record. A memorised sentence then answers the wrong question. Re-derive the result from the mechanism every time, and say "I am not sure, I would check it by…" when you cannot.</p></div>
<h3>After the quiz</h3>
<p>For each wrong answer, reopen the lesson named in the explanation, write the experiment yourself, and answer the same question aloud two days later without notes.</p>
<h3>Official references</h3>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chapter 17 — Threads and Locks (Java 21)</span><span class="lc-sub">The happens-before rules behind the memory model question.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Javadoc — ThreadPoolExecutor (Java 21)</span><span class="lc-sub">Core size, queueing, maximum size and rejection, in the official wording.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc — ConcurrentHashMap (Java 21)</span><span class="lc-sub">What computeIfAbsent does when the function returns null.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.7 · Kiểm tra</span>
<h2>Câu trả lời phỏng vấn tốt: đoán đúng hành vi trước, rồi giải thích vì sao</h2>
<p class="lead">Tám tình huống phủ các bài 13.1–13.5, theo đúng thứ tự bài. Bạn có 12 phút. Với mỗi câu, hãy nói thành tiếng dự đoán và lý do của mình trước khi đọc các phương án. Mục tiêu 7/8.</p>
<h3>Ôn cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">13.1</span><span class="lz-t">Ngân hàng fresher (mới ra trường)</span><span class="lz-d">Giá trị và tham chiếu, <code>String</code>, wrapper (lớp bọc kiểu nguyên thuỷ), collections, exception (ngoại lệ): mã làm gì và vì sao.</span></div><div class="lz-step"><span class="lz-k">13.2</span><span class="lz-t">Ngân hàng 1–2 năm</span><span class="lz-d">Bên trong <code>HashMap</code> và <code>ConcurrentHashMap</code>, generics (kiểu tổng quát), stream (dòng xử lý dữ liệu), khoá và thread pool (nhóm luồng dùng lại).</span></div><div class="lz-step"><span class="lz-k">13.3</span><span class="lz-t">Ngân hàng 3–4 năm</span><span class="lz-d">JMM (Java Memory Model — luật luồng này nhìn thấy gì của luồng kia), pool khi quá tải, GC (bộ gom rác), chẩn đoán.</span></div><div class="lz-step"><span class="lz-k">13.4</span><span class="lz-t">Live coding (code trực tiếp trước người phỏng vấn)</span><span class="lz-d">LRU cache (bộ đệm bỏ mục lâu không dùng nhất), hàng đợi có giới hạn, hai luồng in xen kẽ, token bucket (thùng thẻ giới hạn tốc độ), mini HashMap.</span></div><div class="lz-step"><span class="lz-k">13.5 · 13.6</span><span class="lz-t">Phỏng vấn thử và lab</span><span class="lz-d">Trả lời có tính giờ, có phiếu chấm, và câu chuyện dự án mà con số nào cũng có nguồn.</span></div></div>
<h3>Cách đánh mỗi câu</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1 · Đoán</span><span class="lz-v">Chuyện gì xảy ra: output (kết quả in ra), trạng thái, hay triệu chứng.</span></div><div class="lz-layer"><span class="lz-k">2 · Cơ chế</span><span class="lz-v">Luật nào hoặc đoạn nào của JDK làm nó xảy ra.</span></div><div class="lz-layer"><span class="lz-k">3 · Bằng chứng</span><span class="lz-v">Kiểm bằng cách nào: chương trình nhỏ, thread dump (ảnh chụp ngăn xếp mọi luồng), số đo.</span></div><div class="lz-layer"><span class="lz-k">4 · Giới hạn</span><span class="lz-v">Câu trả lời của bạn chưa chứng minh điều gì, và gì sẽ làm nó đổi.</span></div></div>
<p>Liên tưởng đi khám bệnh: bác sĩ chỉ gọi tên bệnh thì chưa đủ. Người bệnh cần nghe vì sao, xét nghiệm nào xác nhận, và xét nghiệm đó không cho biết điều gì.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi làm được: nói một phương thức đổi được gì và không đổi được gì qua tham số, và tài nguyên được đóng theo thứ tự nào (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-1-cau-hoi-fresher">13.1</a>).</li>
<li>Tôi làm được: tính chỉ số bucket (ngăn trong bảng băm) trước và sau khi resize (nới bảng), và lần theo việc nào được pool chạy, xếp hàng hay từ chối (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-2-cau-hoi-junior">13.2</a>).</li>
<li>Tôi làm được: nói một lần ghi có chắc được luồng khác thấy không, và đọc triệu chứng "đứng im mà CPU thấp" (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-3-cau-hoi-3-4-nam">13.3</a>).</li>
<li>Tôi làm được: tính tay một token bucket với đồng hồ giả (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-4-coding-dac-trung-java">13.4</a>).</li>
<li>Tôi làm được: trả lời câu hỏi đào sâu về cache khi hàm nạp không tìm thấy gì (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-13-5-phong-van-thu">13.5</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em thuộc hết câu trả lời mẫu rồi nên sẵn sàng".</strong> Người phỏng vấn chỉ cần đổi một chi tiết: cỡ hàng đợi khác, đảo thứ tự hai dòng, một bản ghi không tồn tại. Câu học thuộc lúc đó trả lời nhầm câu hỏi. Lần nào cũng suy lại kết quả từ cơ chế; không suy được thì nói "em không chắc, em sẽ kiểm bằng…".</p></div>
<h3>Làm xong thì sao</h3>
<p>Với mỗi câu sai, mở lại bài ghi trong phần giải thích, tự gõ thí nghiệm, rồi hai ngày sau trả lời lại câu đó thành tiếng mà không nhìn ghi chú.</p>
<h3>Tài liệu chính thức</h3>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chương 17 — Threads and Locks (Java 21)</span><span class="lc-sub">Đọc để nắm các luật happens-before đằng sau câu hỏi về mô hình bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Javadoc — ThreadPoolExecutor (Java 21)</span><span class="lc-sub">Core, xếp hàng, max và từ chối việc theo đúng lời tài liệu gốc.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc — ConcurrentHashMap (Java 21)</span><span class="lc-sub">computeIfAbsent làm gì khi hàm trả về null.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "static void change(List<String> list) { list.add(\"x\"); list = new ArrayList<>(); list.add(\"y\"); } The caller does: var names = new ArrayList<String>(); change(names); System.out.println(names); What is printed?|||static void change(List<String> list) { list.add(\"x\"); list = new ArrayList<>(); list.add(\"y\"); } Nơi gọi làm: var names = new ArrayList<String>(); change(names); System.out.println(names); In ra gì?",
            "options": [
              "[y]",
              "[x]",
              "[x, y]",
              "[]"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Java passes the value of the reference. add(\"x\") follows that copy to the caller's list, so the change is visible. list = new ArrayList<>() only re-points the local copy, so \"y\" goes into another list. The tempting answer [y] assumes Java passes the variable itself (pass by reference). Lesson 13.1.|||Java truyền BẢN SAO của tham chiếu. add(\"x\") đi theo bản sao đó tới đúng list của nơi gọi nên thay đổi nhìn thấy được. list = new ArrayList<>() chỉ trỏ bản sao cục bộ sang chỗ khác, nên \"y\" vào một list khác. Phương án hấp dẫn [y] giả định Java truyền chính cái biến (truyền tham chiếu). Bài 13.1."
          },
          {
            "question": "try (var a = res(\"A\"); var b = res(\"B\")) { throw new RuntimeException(\"body\"); } Each close() throws an exception named \"close A\" or \"close B\". What does catch (Exception e) receive?|||try (var a = res(\"A\"); var b = res(\"B\")) { throw new RuntimeException(\"body\"); } Mỗi close() ném ngoại lệ tên \"close A\" hoặc \"close B\". catch (Exception e) nhận được gì?",
            "options": [
              "`e` is \"close A\" from the last close, dropping both earlier errors|||`e` là \"close A\" từ lệnh đóng sau cùng, các lỗi trước bị mất",
              "`e` is \"body\", with \"close A\" followed by \"close B\" as suppressed|||`e` là \"body\", kèm mục suppressed gồm \"close A\" rồi \"close B\"",
              "`e` is \"close B\" from the first close, with \"body\" as suppressed|||`e` là \"close B\" từ lệnh đóng đầu tiên, \"body\" vào suppressed",
              "`e` is \"body\", with \"close B\" then \"close A\" as suppressed|||`e` là \"body\", kèm suppressed gồm \"close B\" rồi \"close A\""
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "`try-with-resources` closes resources in reverse declaration order, so `b` closes before `a`. The exception thrown in the `try` body remains the primary exception `e`, while exceptions from `close()` are attached in occurrence order and readable via `getSuppressed()`, giving \"close B\" then \"close A\". Putting \"close A\" before \"close B\" reverses the closing order. Having \"close A\" win and drop earlier errors describes a manual `finally` block, not `try-with-resources`. Having \"close B\" replace \"body\" also reverses which exception stays primary.|||`try-with-resources` đóng tài nguyên ngược thứ tự khai báo nên `b` đóng trước `a`. Ngoại lệ từ thân `try` giữ vai trò ngoại lệ chính `e`, còn lỗi từ `close()` được gắn vào danh sách suppressed theo thứ tự xảy ra và đọc qua `getSuppressed()`, tức \"close B\" rồi \"close A\". Xếp \"close A\" trước \"close B\" là nhầm thứ tự đóng tài nguyên. Để \"close A\" thắng và làm mất các lỗi trước là hành vi của khối `finally` viết tay, không phải `try-with-resources`. Để \"close B\" thay thế \"body\" cũng đảo ngược vai trò giữa lỗi chính và lỗi bị nén."
          },
          {
            "question": "A HashMap with a table of length 16 holds Integer keys 5, 21, 37 and 53, all in bucket 5. The table doubles to 32. Which keys move to bucket 21?|||Một HashMap có bảng dài 16 chứa các khoá Integer 5, 21, 37, 53, tất cả ở ngăn 5. Bảng nhân đôi thành 32. Những khoá nào chuyển sang ngăn 21?",
            "options": [
              "Keys `21` and `53` move up while `5` and `37` remain|||Khoá `21` và `53` chuyển đi, còn `5` và `37` giữ nguyên",
              "Entries `37` and `53` shift out as `5` and `21` remain|||Hai khoá `37` và `53` sang ngăn mới, còn `5` và `21` ở lại",
              "The keys `5` and `37` shift as `21` and `53` remain|||Hai khoá `5` và `37` chuyển đi, còn `21` và `53` ở lại",
              "Keys `21`, `37` and `53` relocate while `5` stays|||Ba khoá `21`, `37` và `53` chuyển đi, còn `5` ở lại"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "When a `HashMap` doubles from `16` to `32`, each node either stays at index `i` or moves to `i + 16`, decided by whether `hash & 16` is non-zero without calling `hashCode()` again. For these small `Integer` keys, `h ^ (h >>> 16)` equals the key value: `21` and `53` give `hash & 16 = 16` (moving to bucket `21`), while `5` and `37` give `0` (staying at bucket `5`). Picking `37` and `53` mistakes key magnitude for the bit test, picking `5` and `37` reverses that test, and picking `21`, `37` and `53` assumes any key above `16` moves.|||Khi `HashMap` nhân đôi bảng từ `16` lên `32`, mỗi nút ở lại chỉ số `i` hoặc chuyển sang `i + 16` tuỳ `hash & 16` khác `0` hay bằng `0`, không gọi lại `hashCode()`. Với các khoá `Integer` nhỏ này, `h ^ (h >>> 16)` bằng chính giá trị khoá: `21` và `53` cho `hash & 16 = 16` nên sang ngăn `21`, còn `5` và `37` cho kết quả `0` nên ở lại ngăn `5`. Chọn `37` và `53` là nhầm theo độ lớn của khoá, chọn `5` và `37` là đảo ngược kết quả kiểm bit, còn chọn `21`, `37` và `53` là tưởng mọi khoá lớn hơn `16` đều chuyển ngăn."
          },
          {
            "question": "A ThreadPoolExecutor has core 2, maximum 4, an ArrayBlockingQueue of capacity 3 and the default rejection policy. Tasks 1 to 9, all long-running, are submitted in order with execute. Which tasks are running right after that?|||Một ThreadPoolExecutor có core 2, max 4, hàng đợi ArrayBlockingQueue sức chứa 3, chính sách từ chối mặc định. Gửi lần lượt bằng execute các việc 1 đến 9, việc nào cũng chạy lâu. Ngay sau đó những việc nào ĐANG CHẠY?",
            "options": [
              "1, 2, 3, and 4 are running, 5 to 7 are queued, and 8 and 9 are rejected|||1, 2, 3, 4 đang chạy, việc 5 đến 7 chờ trong hàng đợi, 8 và 9 bị từ chối",
              "1 and 2 are running, 3 to 5 are queued, and 6 to 9 are rejected|||1 và 2 đang chạy, việc 3 đến 5 chờ ở hàng đợi, 6 đến 9 bị từ chối",
              "1, 2, 6 and 7 are running, 3 to 5 are queued, 8 and 9 are rejected|||1, 2, 6, 7 đang chạy, việc 3 đến 5 chờ ở hàng đợi, 8 và 9 bị từ chối",
              "1, 2, 8 and 9 run on workers, 3 to 5 wait in queue, 6, 7 are refused|||1, 2, 8, 9 chạy trên luồng, 3 đến 5 nằm ở hàng đợi, 6 và 7 bị từ chối"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "`ThreadPoolExecutor.execute` checks in a fixed order: below `corePoolSize` it starts a thread (tasks 1 and 2); otherwise it offers to the queue (tasks 3 to 5); if the queue is full and threads are below `maximumPoolSize`, it starts an extra thread that runs the newly submitted task directly (tasks 6 and 7); once both are full, the default `AbortPolicy` rejects tasks 8 and 9. Running tasks 1 to 4 assumes the pool expands to maximum before queueing. Running 1 and 2 alone forgets that extra threads up to 4 are created once the queue fills. Running 8 and 9 instead of 6 and 7 reverses which tasks arrive before the pool reaches maximum.|||`ThreadPoolExecutor.execute` xử lý theo đúng thứ tự: chưa đủ core thì tạo luồng (việc 1, 2); đủ core thì đưa vào hàng đợi (việc 3 đến 5); hàng đầy mà chưa tới max thì tạo luồng tăng cường và giao thẳng việc mới cho nó (việc 6, 7); đầy cả hai thì `AbortPolicy` mặc định từ chối việc 8, 9. Chạy việc 1 đến 4 là nhầm rằng pool nở tới max trước khi xếp hàng. Chạy mỗi 1 và 2 là quên pool vẫn tạo thêm luồng tới 4 khi hàng đợi đầy. Chạy 8, 9 thay vì 6, 7 là đảo thứ tự các việc tới trước và sau khi pool chạm ngưỡng max."
          },
          {
            "question": "Fields: int data; volatile boolean ready; The writer thread runs ready = true; data = 42; The reader runs if (ready) print(data); What can you guarantee?|||Hai trường: int data; volatile boolean ready; Luồng ghi chạy ready = true; data = 42; Luồng đọc chạy if (ready) print(data); Bạn bảo đảm được điều gì?",
            "options": [
              "The reader prints `42` once `ready` is true and cannot observe `0`|||Luồng đọc chắc chắn in `42` khi thấy `ready` là true, không thấy `0`",
              "The reader sees `0` once `ready` is true unless `data` is `volatile`|||Luồng đọc thấy `0` khi `ready` là true trừ khi `data` cũng `volatile`",
              "The reader skips `print` unless `ready` is read in `synchronized`|||Luồng đọc bỏ qua lệnh `print` trừ khi `ready` nằm trong `synchronized`",
              "The reader may observe stale or new `data` and print `0` or `42`|||Luồng đọc có thể thấy `data` cũ hoặc mới và in ra `0` hoặc `42`"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A `volatile` write creates a happens-before edge with a later read of that same field, publishing writes done before it. Because `data = 42` happens after `ready = true`, no happens-before edge covers `data`, creating a data race where the reader can see `0` or `42`; swapping the two writes fixes it. Expecting `42` forgets the direction of `volatile` piggybacking. Claiming the reader sees `0` unless `data` is `volatile` is wrong because plain writes can still become visible, and ordering `data = 42` first suffices. Requiring `synchronized` for `ready` ignores that `volatile` already gives visibility.|||Lệnh ghi `volatile` tạo cạnh happens-before với lần đọc sau đó của cùng biến, công bố các lệnh ghi đứng trước nó. Vì `data = 42` nằm sau `ready = true`, không có cạnh happens-before che cho `data` nên xảy ra data race và luồng đọc có thể thấy `0` hoặc `42`; đảo hai lệnh ghi sẽ bảo đảm thấy `42`. Tin rằng chắc chắn in `42` là quên chiều công bố của `volatile`. Cho rằng phải đặt `data` là `volatile` mới tránh thấy `0` là sai vì ghi thường vẫn có thể được thấy và đặt `data = 42` trước lệnh ghi `volatile` là đủ. Đòi `synchronized` cho `ready` là bỏ qua tính nhìn thấy của `volatile`."
          },
          {
            "question": "A fixed pool of 2 threads receives two tasks. Each one, already running, submits a child task to the SAME pool and calls get() on it. Requests hang, CPU is low, and findDeadlockedThreads() returns null. What is it?|||Một pool cố định 2 luồng nhận hai việc. Mỗi việc, khi đang chạy, gửi một việc con vào CHÍNH pool đó rồi gọi get() trên nó. Request treo, CPU thấp, findDeadlockedThreads() trả null. Đây là gì?",
            "options": [
              "Pool starvation where all workers wait on queued subtasks|||Pool chết đói khi các worker chờ tác vụ phụ trong hàng đợi",
              "A non-concurrency hang where the JVM reports no lock deadlock|||Sự cố ngoài đồng thời khi JVM không tìm thấy deadlock trong pool",
              "A livelock where the running tasks keep retrying in the pool|||Livelock khiến hai luồng trong pool liên tục phản ứng qua lại",
              "A long garbage collection pause halting the pool workers|||Đợt dừng gom rác kéo dài làm hai worker của pool đứng im"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Both worker threads are blocked in `get()`, while their child tasks sit in the queue waiting for a free worker that cannot become available; this is thread pool starvation. `findDeadlockedThreads()` returns `null` because it looks for lock cycles rather than tasks waiting on queued tasks, so no reported deadlock does not rule out a concurrency bug. It is not a livelock because the workers are parked with low CPU rather than actively retrying. A GC pause temporarily halts the JVM instead of leaving workers parked in `get()`. Fix it by using a separate pool for child tasks or composing without blocking.|||Cả hai worker đều bị chặn trong `get()`, trong khi tác vụ phụ nằm chờ trong hàng đợi một worker rảnh không thể xuất hiện; đây là tình trạng pool chết đói. `findDeadlockedThreads()` trả `null` vì bộ dò của JVM tìm vòng chờ khoá chứ không phát hiện việc chờ hàng đợi, nên không báo deadlock không có nghĩa là hết lỗi đồng thời. Đây không phải livelock vì các luồng đang đỗ với CPU thấp chứ không chạy lặp phản ứng qua lại. Đợt dừng gom rác chỉ tạm dừng JVM chứ không làm luồng kẹt ở `get()`. Cách sửa là tách pool riêng cho việc con hoặc ghép bước bất đồng bộ không chặn chờ."
          },
          {
            "question": "A token bucket has capacity 5, starts full and refills continuously at 2 tokens per second; one call costs one token. With a fake clock: 7 calls at t = 0 ms, then 3 calls at t = 1200 ms. How many calls are allowed in total?|||Một token bucket sức chứa 5, ban đầu đầy, nạp lại liên tục 2 thẻ mỗi giây; mỗi lời gọi tốn một thẻ. Dùng đồng hồ giả: 7 lời gọi tại t = 0 ms, rồi 3 lời gọi tại t = 1200 ms. Tổng cộng bao nhiêu lời gọi được cho qua?",
            "options": [
              "5",
              "8",
              "7",
              "10"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "At t = 0 the bucket holds 5, so 5 pass and 2 are refused. After 1.2 s it has refilled 1.2 × 2 = 2.4 tokens, so 2 more pass and the third finds only 0.4. Total 7. \"8\" is what you get by rounding 2.4 up. A refused call does not push the balance below zero. A fake clock lets a test check this without sleep. Lesson 13.4.|||Tại t = 0 thùng có 5 thẻ nên 5 lời gọi qua, 2 bị từ chối. Sau 1,2 giây nạp được 1,2 × 2 = 2,4 thẻ, nên thêm 2 lời gọi qua, lời thứ ba chỉ còn 0,4. Tổng 7. \"8\" là kết quả khi làm tròn 2,4 lên. Lời gọi bị từ chối không làm số dư âm. Đồng hồ giả cho phép test điều này mà không cần sleep. Bài 13.4."
          },
          {
            "question": "A cache does map.computeIfAbsent(id, this::findInDb) on a ConcurrentHashMap. findInDb returns null for an id that does not exist. The same missing id is requested 3 times in a row. How many database calls happen, and what is a reasonable fix?|||Một cache gọi map.computeIfAbsent(id, this::findInDb) trên ConcurrentHashMap. findInDb trả null cho id không tồn tại. Cùng một id không tồn tại được hỏi 3 lần liền. Có bao nhiêu lần gọi database, và cách sửa hợp lý là gì?",
            "options": [
              "1 call; nothing to fix, because the null result is remembered|||1 lần; không phải sửa, vì kết quả null đã được ghi nhớ",
              "3 calls; cache a short-lived \"not found\" marker and bound the cache size|||3 lần; lưu dấu \"không có\" với hạn ngắn và giới hạn cỡ cache",
              "3 calls; switch to HashMap, which stores the null from computeIfAbsent|||3 lần; đổi sang HashMap, vì nó lưu được null từ computeIfAbsent",
              "1 call; but you must still put null yourself to free the entry|||1 lần; nhưng vẫn phải tự put null để giải phóng mục đó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "When the function returns null, computeIfAbsent records no mapping, so every request reaches the database. In one run: plain dbCalls = 3, size = 0; with Optional values dbCalls = 1, size = 1. The marker needs an expiry (the record may be created later) and the cache needs a bound (an attacker can send random ids). HashMap does not store it either, and ConcurrentHashMap rejects put with null. Separately, a slow database call inside computeIfAbsent can block other updates to the same bin; production code usually loads outside the lock (for example by caching a CompletableFuture) or uses a cache library. Lesson 13.5.|||Khi hàm trả null, computeIfAbsent không ghi mục nào, nên request nào cũng chạm database. Một lần chạy: bản thường dbCalls = 3, size = 0; bản dùng giá trị Optional (hộp có thể rỗng) dbCalls = 1, size = 1. Dấu \"không có\" cần hạn dùng (bản ghi có thể được tạo sau đó) và cache cần trần (kẻ xấu có thể gửi id ngẫu nhiên). HashMap cũng không lưu null trong trường hợp này, còn ConcurrentHashMap từ chối put null. Ngoài ra, gọi database chậm ngay trong computeIfAbsent có thể chặn các cập nhật khác rơi vào cùng ngăn; mã thật thường nạp ngoài khoá (ví dụ cache một CompletableFuture) hoặc dùng thư viện cache. Bài 13.5."
          }
        ]
      },
    },
  ],
};
